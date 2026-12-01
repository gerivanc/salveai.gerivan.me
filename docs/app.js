/* Salve aí na sua Agenda · interface (formulário, notificações, modo API)
   Avisa a camada visual (ui.js) por eventos: 'salveai:preview' e 'salveai:done'. */
(function () {
  'use strict';
  const C = window.AgendaCore;
  const $ = (id) => document.getElementById(id);

  const el = {
    form: $('form'), errors: $('errors'), title: $('title'), allDay: $('allDay'),
    startDate: $('startDate'), startTime: $('startTime'), endDate: $('endDate'), endTime: $('endTime'),
    tz: $('tz'), tzInput: $('tzInput'), tzList: $('tzList'),
    location: $('location'), details: $('details'),
    freq: $('freq'), interval: $('interval'), weekdays: $('weekdays'), recEnd: $('recEnd'),
    count: $('count'), countWrap: $('countWrap'), until: $('until'), untilWrap: $('untilWrap'),
    guests: $('guests'), authuser: $('authuser'), remember: $('remember'),
    useDefault: $('useDefault'), notifList: $('notifList'), btnAddNotif: $('btnAddNotif'), notifHint: $('notifHint'),
    status: $('status'), btnApi: $('btnApi'), btnLogout: $('btnLogout'),
    summary: $('summary'), urlInfo: $('urlInfo'), btnIcs: $('btnIcs'), btnCopy: $('btnCopy')
  };

  const STORE_KEY = 'salveai:prefs';
  const detectedTz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'America/Sao_Paulo';
  let durationMin = 60;

  /* ---------- modo API: config e estado (movido para o topo) ---------- */
  const CFG = window.AGENDA_CONFIG || {};
  const CLIENT_ID = String(CFG.googleClientId || '').trim();
  const apiEnabled = /^[\w-]+\.apps\.googleusercontent\.com$/.test(CLIENT_ID);
  const SCOPE = 'https://www.googleapis.com/auth/calendar.events';
  const API_URL = 'https://www.googleapis.com/calendar/v3/calendars/primary/events';
  let tokenClient = null;
  let accessToken = null; // só em memória: nunca vai para localStorage
  let tokenExp = 0;
  let gisReady = null;    // Promise de carregamento do GIS (guardada)
  let pendingReject = null; // rejeição do login em andamento (o error_callback do GIS é fixo na criação)

  /* ---------- preferências locais (opcionais) ---------- */
  function loadPrefs() {
    try { return JSON.parse(localStorage.getItem(STORE_KEY)) || null; } catch (_) { return null; }
  }
  function savePrefs() {
    try {
      if (el.remember.checked) {
        localStorage.setItem(STORE_KEY, JSON.stringify({
          tz: isValidSelectedTz(getSelectedTz()), authuser: el.authuser.value.trim(),
          useDefault: el.useDefault.checked, reminders: readReminders()
        }));
      } else {
        localStorage.removeItem(STORE_KEY);
      }
    } catch (_) { /* armazenamento indisponível: ignora */ }
  }

  /* ---------- fuso horário (datalist + input, com fallback) ---------- */
  function fillTimeZones(selected) {
    let zones = [];
    try { zones = Intl.supportedValuesOf('timeZone'); } catch (_) { /* navegador antigo */ }
    const preferred = ['America/Cuiaba', 'America/Sao_Paulo', 'America/Manaus', 'America/Porto_Velho',
      'America/Rio_Branco', 'America/Belem', 'America/Fortaleza', 'America/Recife', 'America/Noronha', 'UTC'];
    const all = Array.from(new Set([selected, detectedTz, ...preferred, ...zones])).filter(C.isValidTimeZone);

    const chosen = C.isValidTimeZone(selected) ? selected : detectedTz;

    if (el.tzList && el.tzInput) {
      // Modo datalist: input com sugestões + validação.
      el.tzList.textContent = '';
      for (const z of all) {
        const o = document.createElement('option');
        o.value = z;
        o.label = z === detectedTz ? `${z} (este dispositivo)` : z;
        el.tzList.appendChild(o);
      }
      el.tzInput.value = chosen;
      el.tz.hidden = true;
    } else {
      // Fallback: <select> tradicional.
      el.tz.textContent = '';
      for (const z of all) {
        const o = document.createElement('option');
        o.value = z;
        o.textContent = z === detectedTz ? `${z} (este dispositivo)` : z;
        el.tz.appendChild(o);
      }
      el.tz.value = chosen;
      el.tz.hidden = false;
    }
  }

  function getSelectedTz() {
    // Modo datalist: o <select> fica escondido e o valor escolhido está no input.
    if (el.tzInput && el.tz.hidden) return el.tzInput.value.trim();
    return el.tz.value;
  }

  function isValidSelectedTz(v) {
    return C.isValidTimeZone(v) ? v : detectedTz;
  }

  /* ---------- valores padrão ---------- */
  function setDefaults() {
    const now = new Date();
    now.setMinutes(0, 0, 0);
    now.setHours(now.getHours() + 1);
    const date = C.todayISO(now);
    const time = `${C.pad(now.getHours())}:00`;
    el.startDate.value = date;
    el.startTime.value = time;
    durationMin = 60;
    syncEndFromDuration();

    // Pré-preenchimento por parâmetros na URL (útil para favoritos/atalhos):
    // ?titulo=Plantão&local=Biblioteca&duracao=120&descricao=...&hora=14:00
    const q = new URLSearchParams(location.search);
    if (q.get('titulo')) el.title.value = q.get('titulo').slice(0, 200);
    if (q.get('local')) el.location.value = q.get('local').slice(0, 300);
    if (q.get('descricao')) el.details.value = q.get('descricao').slice(0, 1500);
    const h = q.get('hora');
    if (/^([01]\d|2[0-3]):[0-5]\d$/.test(h || '')) el.startTime.value = h;
    const dur = parseInt(q.get('duracao'), 10);
    if (dur > 0 && dur <= 1440) durationMin = dur;
    syncEndFromDuration();
  }

  function syncEndFromDuration() {
    if (!el.startDate.value || !el.startTime.value) return;
    const [d, t] = C.addMinutes(el.startDate.value, el.startTime.value, durationMin);
    el.endDate.value = d;
    el.endTime.value = t;
  }

  /* ---------- quadro de notificações ---------- */
  const UNITS = [['1', 'minutos'], ['60', 'horas'], ['1440', 'dias'], ['10080', 'semanas']];
  const DEFAULT_REMINDERS = [{ method: 'popup', minutes: 30 }];

  function bestUnit(minutes) {
    for (const f of [10080, 1440, 60]) if (minutes > 0 && minutes % f === 0) return f;
    return 1;
  }

  function makeSelect(options, value, label) {
    const s = document.createElement('select');
    s.setAttribute('aria-label', label);
    for (const [v, t] of options) {
      const o = document.createElement('option');
      o.value = v; o.textContent = t;
      s.appendChild(o);
    }
    s.value = String(value);
    return s;
  }

  function addReminderRow(r) {
    if (el.notifList.children.length >= C.MAX_REMINDERS) return;
    const row = document.createElement('div');
    row.className = 'notif-row';
    const method = makeSelect([['popup', 'Notificação (app)'], ['email', 'E-mail']], r.method, 'Tipo de notificação');
    method.dataset.role = 'method';
    const unit = bestUnit(r.minutes);
    const qty = document.createElement('input');
    qty.type = 'number'; qty.min = '0'; qty.max = '40320'; qty.value = String(r.minutes / unit);
    qty.dataset.role = 'qty'; qty.setAttribute('aria-label', 'Quantidade');
    const unitSel = makeSelect(UNITS, unit, 'Unidade');
    unitSel.dataset.role = 'unit';
    const txt = document.createElement('span');
    txt.className = 'notif-before'; txt.textContent = 'antes';
    const del = document.createElement('button');
    del.type = 'button'; del.className = 'icon-btn'; del.textContent = '✕';
    del.setAttribute('aria-label', 'Remover notificação');
    del.addEventListener('click', () => { row.remove(); refreshNotifUi(); updatePreview(); });
    row.append(method, qty, unitSel, txt, del);
    el.notifList.appendChild(row);
    refreshNotifUi();
  }

  function setReminders(list) {
    el.notifList.textContent = '';
    (list || []).slice(0, C.MAX_REMINDERS).forEach(addReminderRow);
    refreshNotifUi();
  }

  function readReminders() {
    return Array.from(el.notifList.querySelectorAll('.notif-row')).map((row) => {
      const q = parseFloat(row.querySelector('[data-role="qty"]').value);
      const u = parseInt(row.querySelector('[data-role="unit"]').value, 10);
      const minutes = Number.isFinite(q) && Number.isFinite(u) ? Math.round(q * u) : NaN;
      return {
        method: row.querySelector('[data-role="method"]').value,
        minutes
      };
    });
  }

  function refreshNotifUi() {
    const off = el.useDefault.checked;
    el.notifList.classList.toggle('is-off', off);
    el.notifList.querySelectorAll('select, input, button').forEach((x) => { x.disabled = off; });
    el.btnAddNotif.disabled = off || el.notifList.children.length >= C.MAX_REMINDERS;
    document.querySelectorAll('[data-preset]').forEach((b) => { b.disabled = off; });

    let hint;
    if (off) {
      hint = 'Serão usadas as notificações padrão da sua agenda.';
    } else if (apiEnabled) {
      hint = 'Aplicadas automaticamente com “Salvar com notificações” (e no .ics). ' +
        'Pelo “Abrir no Google Agenda”, o Google usa o padrão da agenda; ajuste lá antes de salvar.';
    } else {
      hint = 'Pelo link, o Google não aceita notificações: ajuste-as na tela do Google antes de salvar. ' +
        'Elas já vão no arquivo .ics. Para aplicar automaticamente, configure o config.js (veja o README).';
    }
    el.notifHint.textContent = hint;
  }

  el.btnAddNotif.addEventListener('click', () => {
    addReminderRow({ method: 'popup', minutes: 30 });
    updatePreview();
  });
  el.useDefault.addEventListener('change', refreshNotifUi);
  document.querySelectorAll('[data-preset]').forEach((b) => {
    b.addEventListener('click', () => {
      setReminders(b.dataset.preset.split(',').map((p) => {
        const [method, minutes] = p.split(':');
        return { method, minutes: parseInt(minutes, 10) };
      }));
      updatePreview();
    });
  });

  /* ---------- status da gravação via API ---------- */
  function setStatus(kind, text, link) {
    el.status.textContent = '';
    el.status.className = `status ${kind}`;
    const p = document.createElement('span');
    p.textContent = text;
    el.status.appendChild(p);
    if (link) {
      const a = document.createElement('a');
      a.href = link; a.target = '_blank'; a.rel = 'noopener noreferrer';
      a.textContent = 'Abrir o evento no Google Agenda';
      el.status.appendChild(a);
    }
    el.status.hidden = false;
  }

  function loadGis() {
    if (window.google && google.accounts && google.accounts.oauth2) return Promise.resolve();
    if (gisReady) return gisReady;
    gisReady = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = 'https://accounts.google.com/gsi/client';
      s.async = true;
      s.onload = resolve;
      s.onerror = () => { gisReady = null; reject(new Error('Não foi possível carregar o login do Google.')); };
      document.head.appendChild(s);
    });
    return gisReady;
  }

  // Precisa ser chamado direto do clique (sem await antes), senão o pop-up é bloqueado.
  function getToken() {
    if (accessToken && Date.now() < tokenExp - 60000) return Promise.resolve(accessToken);
    if (!(window.google && google.accounts && google.accounts.oauth2)) {
      return Promise.reject(new Error('O login do Google ainda está carregando. Tente de novo em instantes.'));
    }
    return new Promise((resolve, reject) => {
      if (!tokenClient) {
        tokenClient = google.accounts.oauth2.initTokenClient({
          client_id: CLIENT_ID,
          scope: SCOPE,
          callback: () => {},
          // Fixado na criação: por isso repassa para a tentativa em andamento.
          error_callback: (err) => {
            if (pendingReject) pendingReject(new Error(
              err && err.type === 'popup_closed' ? 'Login cancelado.'
                : 'Falha no login do Google (pop-up bloqueado?).'));
            pendingReject = null;
          }
        });
      }
      pendingReject = reject;
      tokenClient.callback = (resp) => {
        if (resp.error) return reject(new Error(resp.error_description || resp.error));
        if (!google.accounts.oauth2.hasGrantedAllScopes(resp, SCOPE)) {
          return reject(new Error('Permissão para gerenciar eventos não foi concedida.'));
        }
        pendingReject = null;
        accessToken = resp.access_token;
        tokenExp = Date.now() + (Number(resp.expires_in) || 3600) * 1000;
        el.btnLogout.hidden = false;
        resolve(accessToken);
      };
      const hint = el.authuser.value.trim();
      tokenClient.requestAccessToken(hint.includes('@') ? { login_hint: hint } : {});
    });
  }

  async function saveViaApi() {
    const ev = getValidEvent();
    if (!ev) return;
    el.btnApi.disabled = true;
    setStatus('info', 'Conectando ao Google…');
    try {
      const token = await getToken();
      setStatus('info', 'Salvando evento…');
      const qs = `?sendUpdates=${ev.guests.length ? 'all' : 'none'}`;
      const res = await fetch(API_URL + qs, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(C.buildApiEvent(ev)),
        referrerPolicy: 'no-referrer',
        cache: 'no-store'
      });
      if (res.status === 401) { accessToken = null; throw new Error('Sessão expirada. Clique novamente.'); }
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error((data.error && data.error.message) || `Erro ${res.status} da API.`);
      const link = typeof data.htmlLink === 'string' && /^https:\/\/(www|calendar)\.google\.com\//.test(data.htmlLink)
        ? data.htmlLink : null;
      const n = ev.useDefaultReminders ? 'notificações padrão' :
        ev.reminders.map((r) => `${r.method === 'email' ? 'E-mail' : 'App'} ${C.describeMinutes(r.minutes)}`).join(', ') || 'sem notificações';
      setStatus('ok', `Salvo aí! Evento criado com ${n}.`, link);
      done('api');
    } catch (e) {
      setStatus('err', e.message || 'Falha ao salvar.');
    } finally {
      el.btnApi.disabled = false;
    }
  }

  function logout() {
    if (accessToken && window.google && google.accounts && google.accounts.oauth2) {
      google.accounts.oauth2.revoke(accessToken, () => {});
    }
    accessToken = null; tokenExp = 0; tokenClient = null;
    el.btnLogout.hidden = true;
    setStatus('info', 'Desconectado: o acesso do app à sua agenda foi revogado.');
  }

  if (apiEnabled) {
    el.btnApi.hidden = false;
    el.btnApi.addEventListener('click', saveViaApi);
    el.btnLogout.addEventListener('click', logout);
    const btnOpen = document.getElementById('btnOpen');
    btnOpen.classList.remove('btn-primary');
    btnOpen.classList.add('btn-secondary-big');
    // Pré-carrega o GIS e guarda a Promise para reutilizar.
    loadGis().catch(() => {});
  }

  /* ---------- leitura do formulário ---------- */
  function readForm() {
    const byDay = Array.from(el.weekdays.querySelectorAll('input:checked')).map((i) => i.value);
    const tz = isValidSelectedTz(getSelectedTz());
    return {
      title: el.title.value,
      allDay: el.allDay.checked,
      startDate: el.startDate.value,
      startTime: el.startTime.value,
      endDate: el.endDate.value,
      endTime: el.endTime.value,
      tz,
      location: el.location.value.trim(),
      details: el.details.value.trim(),
      guests: C.parseGuests(el.guests.value),
      authuser: el.authuser.value.trim(),
      useDefaultReminders: el.useDefault.checked,
      reminders: readReminders(),
      recurrence: {
        freq: el.freq.value,
        interval: parseInt(el.interval.value, 10) || 1,
        byDay,
        end: el.recEnd.value,
        count: parseInt(el.count.value, 10),
        until: el.until.value
      }
    };
  }

  function showErrors(list) {
    el.errors.textContent = '';
    if (!list.length) { el.errors.hidden = true; return; }
    const ul = document.createElement('ul');
    for (const msg of list) {
      const li = document.createElement('li');
      li.textContent = msg; // textContent: nunca interpreta HTML
      ul.appendChild(li);
    }
    el.errors.appendChild(ul);
    el.errors.hidden = false;
    // Foco para leitores de tela (tabindex="-1" definido no HTML).
    try { el.errors.focus(); } catch (_) {}
  }

  /* ---------- avisos para a camada visual (ui.js) ---------- */
  function emit(name, detail) {
    document.dispatchEvent(new CustomEvent(name, { detail }));
  }
  function done(via) { emit('salveai:done', { via }); }

  /* ---------- pré-visualização ---------- */
  const dateFmt = (iso) => {
    const [y, m, d] = iso.split('-').map(Number);
    return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('pt-BR',
      { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' });
  };

  function updatePreview() {
    const ev = readForm();
    const errs = C.validate(ev);

    if (errs.length) {
      el.summary.textContent = 'Preencha os campos obrigatórios para gerar o evento.';
      // Mostra o primeiro erro em #urlInfo para feedback em tempo real.
      el.urlInfo.textContent = errs[0];
      el.urlInfo.className = 'urlinfo warn';
      emit('salveai:preview', { ev, valid: false });
      return null;
    }

    const end = ev.endDate || ev.startDate;
    let when;
    if (ev.allDay) {
      when = end === ev.startDate ? `${dateFmt(ev.startDate)} (dia inteiro)`
        : `${dateFmt(ev.startDate)} → ${dateFmt(end)} (dia inteiro)`;
    } else {
      when = end === ev.startDate ? `${dateFmt(ev.startDate)}, ${ev.startTime}–${ev.endTime}`
        : `${dateFmt(ev.startDate)} ${ev.startTime} → ${dateFmt(end)} ${ev.endTime}`;
      when += ` (${ev.tz})`;
    }
    const rr = C.buildRRule(ev);
    el.summary.textContent = `“${ev.title.trim()}”, ${when}${rr ? ', com repetição' : ''}.`;

    const url = C.buildGoogleUrl(ev);
    const long = url.length > C.URL_WARN_LENGTH;
    el.urlInfo.textContent = long
      ? `Link com ${url.length} caracteres: pode ser cortado. Encurte a descrição ou use o .ics.`
      : `Link pronto (${url.length} caracteres).`;
    el.urlInfo.className = long ? 'urlinfo warn' : 'urlinfo ok';
    emit('salveai:preview', { ev, valid: true });
    return { ev, url };
  }

  function getValidEvent() {
    const ev = readForm();
    const errs = C.validate(ev);
    showErrors(errs);
    if (errs.length) {
      el.errors.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return null;
    }
    savePrefs();
    return ev;
  }

  /* ---------- ações ---------- */
  function openGoogle() {
    const ev = getValidEvent();
    if (!ev) return;
    const url = C.buildGoogleUrl(ev);
    // noopener/noreferrer: a aba do Google não ganha acesso a esta página.
    window.open(url, '_blank', 'noopener,noreferrer');
    done('link');
  }

  function downloadIcs() {
    const ev = getValidEvent();
    if (!ev) return;
    const blob = new Blob([C.buildIcs(ev)], { type: 'text/calendar;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${C.slugify(ev.title)}-${ev.startDate}.ics`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    done('ics');
  }

  async function copyLink() {
    const ev = getValidEvent();
    if (!ev) return;
    const url = C.buildGoogleUrl(ev);
    const original = el.btnCopy.textContent;
    try {
      await navigator.clipboard.writeText(url);
      el.btnCopy.textContent = 'Copiado ✓';
    } catch (_) {
      window.prompt('Copie o link:', url);
    }
    setTimeout(() => { el.btnCopy.textContent = original; }, 1800);
  }

  /* ---------- visibilidade condicional ---------- */
  function refreshVisibility() {
    document.body.classList.toggle('is-allday', el.allDay.checked);
    el.weekdays.hidden = el.freq.value !== 'WEEKLY';
    el.countWrap.hidden = el.recEnd.value !== 'count';
    el.untilWrap.hidden = el.recEnd.value !== 'until';
    el.recEnd.disabled = el.interval.disabled = !el.freq.value;
  }

  /* ---------- eventos ---------- */
  el.form.addEventListener('submit', (e) => { e.preventDefault(); openGoogle(); });
  el.btnIcs.addEventListener('click', downloadIcs);
  el.btnCopy.addEventListener('click', copyLink);

  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); openGoogle(); }
  });

  // Mantém a duração ao mudar o início; recalcula a duração ao mudar o fim.
  el.startDate.addEventListener('change', syncEndFromDuration);
  el.startTime.addEventListener('change', syncEndFromDuration);
  const onEndChange = () => {
    if (!el.startDate.value || !el.startTime.value || !el.endTime.value) return;
    const d = C.diffMinutes(el.startDate.value, el.startTime.value, el.endDate.value || el.startDate.value, el.endTime.value);
    if (d > 0) durationMin = d;
  };
  el.endDate.addEventListener('change', onEndChange);
  el.endTime.addEventListener('change', onEndChange);

  document.querySelectorAll('button[data-dur]').forEach((b) => {
    b.addEventListener('click', () => {
      durationMin = parseInt(b.dataset.dur, 10);
      syncEndFromDuration();
      updatePreview();
    });
  });

  el.allDay.addEventListener('change', () => {
    if (el.allDay.checked && el.endDate.value < el.startDate.value) el.endDate.value = el.startDate.value;
  });

  el.form.addEventListener('input', () => { refreshVisibility(); updatePreview(); });
  el.form.addEventListener('change', () => { refreshVisibility(); updatePreview(); });
  el.form.addEventListener('reset', () => {
    setTimeout(() => { init(true); }, 0);
  });

  // Se o usuário digitar um fuso inválido, avisa na pré-visualização.
  if (el.tzInput) {
    el.tzInput.addEventListener('blur', () => {
      if (!C.isValidTimeZone(el.tzInput.value.trim())) {
        el.urlInfo.textContent = 'Fuso horário inválido. Escolha uma opção da lista.';
        el.urlInfo.className = 'urlinfo warn';
      }
    });
  }

  function init(afterReset) {
    const prefs = loadPrefs();
    fillTimeZones((prefs && prefs.tz) || detectedTz);
    if (prefs) { el.remember.checked = true; el.authuser.value = prefs.authuser || ''; }
    el.useDefault.checked = !!(prefs && prefs.useDefault);
    setReminders(prefs && Array.isArray(prefs.reminders) ? prefs.reminders : DEFAULT_REMINDERS);
    el.status.hidden = true;
    if (!afterReset) setDefaults();
    else {
      durationMin = 60;
      const now = new Date(); now.setMinutes(0, 0, 0); now.setHours(now.getHours() + 1);
      el.startDate.value = C.todayISO(now);
      el.startTime.value = `${C.pad(now.getHours())}:00`;
      syncEndFromDuration();
    }
    showErrors([]);
    refreshVisibility();
    updatePreview();
    el.title.focus();
  }

  init(false);

  /* ---------- PWA: funciona offline e pode ser instalado ---------- */
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    navigator.serviceWorker.register('sw.js').catch(() => { /* opcional */ });
  }
})();