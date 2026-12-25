// Hatırlatmalar, bildirim izni ve uygulama kurulumu.
(function (L) {
  const REMINDERS = {
    start: 'Günlük çalışma başlangıcı', review: 'Tekrar zamanı gelen konular', trial: 'Deneme hatırlatması',
    date: 'Önemli tarihler', backup: 'Haftalık yedek', tasks: 'Yaklaşan görevler', routine: 'Rutin hatırlatması',
  };
  // Akşam gönderilenler; diğerleri sabah.
  const EVENING = ['tasks', 'routine'];
  const DEFAULTS = { morning: '09:00', evening: '19:00', start: true, review: true, trial: true, date: true, backup: true, tasks: true, routine: true };

  // Saati gelmiş hatırlatmalar. Saf fonksiyon: ileride sunuculu push da bunu kullanabilir.
  function reminders({ tasks, events, topics, cards, lastBackup }, prefs, today, time) {
    const p = { ...DEFAULTS, ...prefs };
    const open = tasks.filter(L.open);
    const daily = open.filter(t => !t.weekly && t.date <= today && (t.endDate || t.date) >= today);
    const week = open.filter(t => (t.weekly || (t.topicId && !t.routineId)) && L.weekStart(t.date) === L.weekStart(today));
    const soon = events.filter(e => [0, 1, 7].includes(L.diffDays(today, e.date)));
    const when = e => ({ 0: 'bugün', 1: 'yarın', 7: '7 gün sonra' })[L.diffDays(today, e.date)];
    const names = list => list.slice(0, 3).map(x => x.title).join(', ') + (list.length > 3 ? ` +${list.length - 3}` : '');

    const due = topics.filter(t => !t.archived && t.nextReview && t.nextReview <= today).length;
    const dueCards = cards.filter(c => c.review && !c.archived && c.due <= today).length;
    const trials = [...soon.filter(e => e.type === 'trial' && L.diffDays(today, e.date) < 2),
      ...open.filter(t => t.kind === 'trial' && !t.weekly && [0, 1].includes(L.diffDays(today, t.date)))];
    const dates = soon.filter(e => e.type !== 'trial');
    // Haftanın son iki günü kalan haftalık görevler de "yaklaşan" sayılır.
    const ending = L.diffDays(today, L.addDays(L.weekStart(today), 6)) <= 1 ? week : [];
    const routine = daily.filter(t => t.routineId);
    const other = [...daily.filter(t => !t.routineId), ...ending];

    const make = {
      start: () => (daily.length || week.length) && [`Bugün ${daily.length} görev, bu hafta ${week.length} açık`, names(daily.length ? daily : week), 'dashboard'],
      review: () => (due || dueCards) && ['Tekrar zamanı', `${due} konu, ${dueCards} kart`, 'review'],
      trial: () => trials.length && ['Deneme', names(trials), 'calendar'],
      date: () => dates.length && ['Yaklaşan tarih', dates.map(e => `${e.title} (${when(e)})`).join(', '), 'calendar'],
      backup: () => lastBackup !== undefined && (!lastBackup || L.diffDays(lastBackup, today) >= 7) && ['Yedek al', 'Verilerin yalnız bu cihazda. Ayarlar’dan yedek indir.', 'settings'],
      tasks: () => other.length && [`${other.length} görev bekliyor`, names(other), 'tasks'],
      routine: () => routine.length && [`${routine.length} rutin tamamlanmadı`, names(routine), 'dashboard'],
    };
    return Object.keys(REMINDERS).filter(k => p[k] && time >= (EVENING.includes(k) ? p.evening : p.morning))
      .flatMap(k => { const r = make[k](); return r ? [{ type: k, key: `${today}-${k}`, title: r[0], body: r[1], page: r[2] }] : []; });
  }

  // Telefon takvimine aktarılan dosya: uygulama kapalıyken de telefon hatırlatır.
  function ics({ events, routines }, from, to, time) {
    const day = d => d.replace(/-/g, '');
    const text = s => String(s).replace(/[\\;,]/g, '\\$&').replace(/\n/g, '\\n');
    const item = (uid, date, title, extra = []) => ['BEGIN:VEVENT', `UID:${uid}@yks-planner`, `DTSTAMP:${day(from)}T000000Z`, `DTSTART:${day(date)}T${time.replace(':', '')}00`, 'DURATION:PT15M',
      `SUMMARY:${text(title)}`, ...extra, 'BEGIN:VALARM', 'TRIGGER:PT0M', 'ACTION:DISPLAY', `DESCRIPTION:${text(title)}`, 'END:VALARM', 'END:VEVENT'];
    const trials = routines.filter(r => r.kind === 'trial' && !r.paused)
      .flatMap(r => L.range(from, r.end && r.end < to ? r.end : to).filter(d => L.occurs(r, d)).flatMap(d => item(`${r.id}-${d}`, d, r.title)));
    return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//YKS Planner//TR', ...item('daily', from, 'YKS: bugünün görevlerine bak', [`RRULE:FREQ=DAILY;UNTIL=${day(to)}T235959`]),
      ...events.filter(e => e.date >= from).flatMap(e => item(e.id, e.date, e.title)), ...trials, 'END:VCALENDAR'].join('\r\n');
  }

  Object.assign(L, { ics, REMINDERS, REMINDER_DEFAULTS: DEFAULTS, reminders });
})(globalThis.L);

if (typeof document !== 'undefined') {
  let installPrompt = null;
  const notifyPrefs = () => ({ ...L.REMINDER_DEFAULTS, ...S.meta.get('notify') });
  const clock = () => new Date().toTimeString().slice(0, 5);
  const dueReminders = () => L.reminders({ tasks: [...S.tasks.values()], events: [...S.events.values()], topics: topics(), cards: [...S.cards.values()], lastBackup: S.meta.get('backup')?.date || '' },
    notifyPrefs(), today(), clock());
  const permission = () => 'Notification' in window ? Notification.permission : 'unsupported';

  const web = location.protocol.startsWith('http');
  // Gönderilemezse false döner. Telefonda yalnız service worker (web adresi) bildirim gösterebilir.
  const showSystem = async (title, body, page) => {
    try {
      if (web && 'serviceWorker' in navigator && await navigator.serviceWorker.getRegistration()) {
        const reg = await navigator.serviceWorker.ready;
        await reg.showNotification(title, { body, icon: 'icons/icon-192.png', tag: title, data: { page } });
      } else new Notification(title, { body, icon: 'icons/icon-192.png' });
      return true;
    } catch (e) {
      console.warn('Bildirim gösterilemedi', e);
      return false;
    }
  };

  // Her hatırlatma günde bir kez bildirilir (açık sekmeler arasında da).
  let checking = false;
  async function checkReminders() {
    if (checking) return;
    checking = true;
    try {
      const sent = S.meta.get('notified');
      const keys = sent?.date === today() ? sent.keys : [];
      const fresh = dueReminders().filter(r => !keys.includes(r.key));
      if (!fresh.length) return;
      await DB.put('meta', { id: 'notified', date: today(), keys: [...keys, ...fresh.map(r => r.key)] });
      toast(fresh.length === 1 ? `${fresh[0].title}: ${fresh[0].body}` : `${fresh.length} hatırlatma var (Dashboard).`);
      if (permission() === 'granted') for (const r of fresh) await showSystem(r.title, r.body, r.page);
      if (UI.page === 'dashboard' && !$('#dialog').open && !document.activeElement?.matches('input, textarea, select')) render();
    } catch (e) {
      console.error(e);
    } finally {
      checking = false;
    }
  }

  globalThis.startApp = () => {
    globalThis.pushWidgets?.();
    // Android uygulamasında dosyalar zaten APK içinde.
    if (!window.AndroidBridge && 'serviceWorker' in navigator && location.protocol.startsWith('http') && document.querySelector('link[rel=manifest]')) {
      navigator.serviceWorker.register('sw.js').catch(e => console.error('Service worker kaydedilemedi', e));
    }
    checkReminders();
    setInterval(async () => { await refreshIfNewDay(); await checkReminders(); }, 60000);
  };

  // Uygulama gece açık kalırsa yeni günün rutinleri üretilsin.
  let day = L.iso(new Date());
  async function refreshIfNewDay() {
    if (day === today() || $('#dialog').open) return;
    day = today();
    await refresh();
  }

  globalThis.reminderSection = () => {
    const list = dueReminders();
    return list.length ? `<section><h2>Hatırlatmalar</h2>${list.map(r => `<div class="leaf"><button class="link" data-act="go" data-page="${r.page}">${esc(r.title)}</button><span class="muted small">${esc(r.body)}</span></div>`).join('')}</section>` : '';
  };

  globalThis.appSettings = () => {
    const p = notifyPrefs(), perm = permission();
    const installed = matchMedia('(display-mode: standalone)').matches;
    const status = { granted: 'Bildirim izni verildi.', denied: 'Bildirim izni reddedilmiş; adres çubuğundaki site ayarlarından açabilirsin.', default: 'Bildirim izni henüz istenmedi.', unsupported: 'Bu tarayıcı bildirim desteklemiyor.' }[perm];
    if (window.AndroidBridge) return `<section><h2>Uygulama</h2><p class="muted">Android uygulaması. Bilgisayarla veri aktarımı aşağıdaki yedek alma / geri yükleme ile yapılır. Telefon bildirimi henüz yok; hatırlatmalar Dashboard’da görünür.</p></section>`;
    return `<section><h2>Bildirimler</h2><p class="muted small">${status} ${web ? '' : '<b>Dosyadan açtın: telefonda bildirim gelmez; aşağıdaki takvim aktarımını kullan.</b> '}Hatırlatmalar yalnız uygulama açıkken (sekme veya kurulu pencere) gönderilir; kapalıyken göndermek için sunuculu Web Push gerekir, henüz yok.</p>
        <div class="row">${perm === 'default' ? '<button class="primary" data-act="askNotify">Bildirime izin ver</button>' : ''}${perm === 'granted' ? '<button data-act="testNotify">Deneme bildirimi gönder</button>' : ''}</div>
        <div class="row">${[['morning', 'Sabah saati'], ['evening', 'Akşam saati']].map(([k, l]) => `<label class="inline">${l} <input type="time" data-act="notifyPref" data-key="${k}" value="${esc(p[k])}"></label>`).join('')}</div>
        <div class="checks">${Object.entries(L.REMINDERS).map(([k, l]) => `<label class="checkbox"><input type="checkbox" data-act="notifyPref" data-key="${k}" ${p[k] ? 'checked' : ''}><span>${l}</span></label>`).join('')}</div></section>
      <section><h2>Telefon takvimine aktar</h2><p class="muted small">Sınav tarihleri, denemeler ve günlük hatırlatma (sabah saatinde). Dosyayı telefonda açıp takvime ekle; uygulama kapalıyken de telefonun hatırlatır. Planı değiştirirsen yeniden aktar.</p><button data-act="exportIcs">Takvim dosyası indir (.ics)</button></section>
      <section><h2>Uygulama</h2>${installed ? '<p class="muted">Kurulu uygulama olarak çalışıyor.</p>'
    : installPrompt ? '<button class="primary" data-act="install">Uygulamayı kur</button>'
      : '<p class="muted small">Chrome’da kurmak için adres çubuğundaki kur simgesine veya ⋮ menüsündeki “Yayınla, kaydet ve paylaş → Sayfayı uygulama olarak yükle” seçeneğine tıkla.</p>'}</section>`;
  };

  addEventListener('beforeinstallprompt', e => { e.preventDefault(); installPrompt = e; if (UI.page === 'settings') render(); });
  addEventListener('appinstalled', () => { installPrompt = null; });

  Object.assign(Actions, {
    exportIcs: () => {
      const data = L.ics({ events: events(), routines: [...S.routines.values()] }, today(), L.addDays(L.YKS, 1), notifyPrefs().morning);
      if (window.AndroidBridge) return AndroidBridge.save('yks.ics', 'text/calendar', data, false);
      const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([data], { type: 'text/calendar' })), download: 'yks.ics' });
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    },
    askNotify: () => Notification.requestPermission(),
    testNotify: async () => {
      if (!await showSystem('YKS Planner', 'Bildirimler çalışıyor.', 'settings')) toast('Bu açılışta bildirim gösterilemiyor. Telefonda uygulamanın bir web adresinden açılması gerekir.');
    },
    notifyPref: (d, el) => DB.put('meta', { ...notifyPrefs(), id: 'notify', [d.key]: el.type === 'checkbox' ? el.checked : el.value || L.REMINDER_DEFAULTS[d.key] }),
    install: async () => { await installPrompt?.prompt(); installPrompt = null; },
  });
}
