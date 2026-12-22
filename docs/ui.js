/* Salve aí na sua Agenda · camada visual
   - desenha a folhinha ao vivo a partir do evento (recebido de app.js)
   - arranca a folha e carimba "Salvo aí!" quando o evento é enviado
   - alterna o tema dia/noite
   - abre o menu no celular e marca nele a parte do formulário em uso
   Só lê dados; nunca usa innerHTML. */
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const root = document.documentElement;

  /* ---------- tema dia/noite ---------- */
  const btnTheme = $('btnTheme');
  function paintThemeButton() {
    const night = root.getAttribute('data-theme') === 'noite';
    btnTheme.setAttribute('aria-pressed', String(night));
    btnTheme.querySelector('.tool-icon').textContent = night ? '☀' : '☾';
    btnTheme.querySelector('.tool-text').textContent = night ? 'Dia' : 'Noite';
    btnTheme.setAttribute('aria-label', night ? 'Mudar para o tema dia' : 'Mudar para o tema noite');
  }
  btnTheme.addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'noite' ? 'dia' : 'noite';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('salveai:theme', next); } catch (_) { /* sem armazenamento */ }
    paintThemeButton();
  });
  paintThemeButton();

  /* ---------- menu ---------- */
  const navToggle = $('navToggle');
  const siteNav = $('siteNav');
  const isOpen = () => navToggle.getAttribute('aria-expanded') === 'true';

  function setMenu(open) {
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? 'Fechar menu de navegação' : 'Abrir menu de navegação');
    siteNav.classList.toggle('open', open);
  }
  function markCurrent(id) {
    siteNav.querySelectorAll('a[href^="#"]').forEach((a) => {
      if (a.hash === `#${id}`) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
  }
  navToggle.addEventListener('click', () => setMenu(!isOpen()));
  siteNav.addEventListener('click', (e) => {
    const link = e.target.closest('a');
    if (!link) return;
    setMenu(false);
    const target = link.getAttribute('href').startsWith('#') && $(link.hash.slice(1));
    if (!target) return;
    if (target.tagName === 'DETAILS') target.open = true;
    markCurrent(target.id);
  });
  document.addEventListener('click', (e) => {
    if (isOpen() && !e.target.closest('.masthead')) setMenu(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isOpen()) { setMenu(false); navToggle.focus(); }
  });
  window.matchMedia('(max-width: 1120px)').addEventListener('change', () => setMenu(false));

  function markFrom(el) {
    const part = el && el.closest && el.closest('#form > section[id], #form > details[id]');
    if (part) markCurrent(part.id);
  }
  document.addEventListener('focusin', (e) => markFrom(e.target));
  markFrom(document.activeElement);

  /* ---------- a folhinha ---------- */
  const f = {
    cal: $('calendar'), sheet: $('sheet'), month: $('fMonth'), year: $('fYear'),
    day: $('fDay'), weekday: $('fWeekday'), rel: $('fRel'), time: $('fTime'),
    title: $('fTitle'), place: $('fPlace'), tags: $('fTags'), moon: $('fMoon'), count: $('fCount')
  };

  const MONTHS = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho',
    'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  const WEEKDAYS = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira',
    'quinta-feira', 'sexta-feira', 'sábado'];

  function parseISO(iso) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
    if (!m) return null;
    return { y: +m[1], m: +m[2], d: +m[3], utc: Date.UTC(+m[1], +m[2] - 1, +m[3]) };
  }

  function todayUtc() {
    const n = new Date();
    return Date.UTC(n.getFullYear(), n.getMonth(), n.getDate());
  }

  function relative(dayUtc) {
    const diff = Math.round((dayUtc - todayUtc()) / 86400000);
    if (diff === 0) return 'hoje';
    if (diff === 1) return 'amanhã';
    if (diff === 2) return 'depois de amanhã';
    if (diff > 2 && diff <= 60) return `daqui a ${diff} dias`;
    if (diff === -1) return 'foi ontem';
    if (diff < -1) return 'já passou';
    return '';
  }

  /* Fase da lua, como nas folhinhas: referência de lua nova em 06/01/2000 18:14 UTC. */
  function moonPhase(dayUtc) {
    const SYNODIC = 29.530588853;
    const ref = Date.UTC(2000, 0, 6, 18, 14);
    const age = (((dayUtc + 12 * 3600000 - ref) / 86400000) % SYNODIC + SYNODIC) % SYNODIC;
    if (age < 1.85 || age >= 27.68) return '🌑 Lua nova';
    if (age < 12.92) return '🌓 Lua crescente';
    if (age < 16.61) return '🌕 Lua cheia';
    return '🌗 Lua minguante';
  }

  function daysLeftInYear(p) {
    const left = Math.round((Date.UTC(p.y, 11, 31) - p.utc) / 86400000);
    if (left === 0) return 'último dia do ano';
    return `faltam ${left} dia${left > 1 ? 's' : ''} para o fim do ano`;
  }

  function minutesText(m) {
    if (m === 0) return 'na hora';
    if (m % 10080 === 0) return `${m / 10080} sem`;
    if (m % 1440 === 0) return `${m / 1440} dia${m / 1440 > 1 ? 's' : ''}`;
    if (m % 60 === 0) return `${m / 60} h`;
    return `${m} min`;
  }

  function render(ev) {
    const p = parseISO(ev && ev.startDate);
    if (!p) return;
    const wd = new Date(p.utc).getUTCDay();
    f.month.textContent = MONTHS[p.m - 1];
    f.year.textContent = String(p.y);
    f.day.textContent = String(p.d);
    f.weekday.textContent = WEEKDAYS[wd];
    f.sheet.classList.toggle('is-sunday', wd === 0);

    const rel = relative(p.utc);
    f.rel.textContent = rel;
    f.rel.hidden = !rel;

    // horário
    const end = parseISO(ev.endDate) || p;
    const multi = end.utc > p.utc;
    if (ev.allDay) {
      f.time.textContent = multi ? `Dia inteiro, até ${end.d}/${String(end.m).padStart(2, '0')}` : 'Dia inteiro';
    } else if (ev.startTime && ev.endTime) {
      f.time.textContent = multi
        ? `${ev.startTime} até ${end.d}/${String(end.m).padStart(2, '0')} às ${ev.endTime}`
        : `${ev.startTime} às ${ev.endTime}`;
    } else {
      f.time.textContent = ev.startTime || '';
    }

    // título e local
    const title = (ev.title || '').trim();
    f.title.textContent = title || 'Seu compromisso aqui';
    f.title.classList.toggle('is-empty', !title);
    f.place.textContent = ev.location ? `📍 ${ev.location}` : '';
    f.place.hidden = !ev.location;

    // etiquetas: notificações, repetição, convidados
    f.tags.textContent = '';
    const tags = [];
    if (ev.useDefaultReminders) tags.push('🔔 avisos padrão');
    else (ev.reminders || []).forEach((r) => {
      if (Number.isInteger(r.minutes)) tags.push(`${r.method === 'email' ? '✉' : '🔔'} ${minutesText(r.minutes)}`);
    });
    if (ev.recurrence && ev.recurrence.freq) {
      const map = { DAILY: 'todo dia', WEEKLY: 'toda semana', MONTHLY: 'todo mês', YEARLY: 'todo ano' };
      tags.push(`↻ ${map[ev.recurrence.freq] || 'repete'}`);
    }
    if (ev.guests && ev.guests.length) tags.push(`👥 ${ev.guests.length}`);
    for (const t of tags) {
      const li = document.createElement('li');
      li.textContent = t;
      f.tags.appendChild(li);
    }

    f.moon.textContent = moonPhase(p.utc);
    f.count.textContent = daysLeftInYear(p);
  }

  let lastEv = null;
  document.addEventListener('salveai:preview', (e) => {
    lastEv = (e.detail && e.detail.ev) || null;
    render(lastEv);
    tick();
  });

  /* ---------- cartão ao vivo: hoje, relógio e contagem regressiva ---------- */
  const live = { today: $('tToday'), clock: $('tClock'), countdown: $('tCountdown') };
  const pad2 = (n) => String(n).padStart(2, '0');
  const C = window.AgendaCore;

  function eventBounds(ev) {
    if (!C || !ev || !/^\d{4}-\d{2}-\d{2}$/.test(ev.startDate || '') || !C.isValidTimeZone(ev.tz)) return null;
    const endDate = ev.endDate || ev.startDate;
    try {
      if (ev.allDay) {
        return {
          start: C.zonedToUtc(ev.startDate, '00:00', ev.tz).getTime(),
          end: C.zonedToUtc(C.addDays(endDate, 1), '00:00', ev.tz).getTime()
        };
      }
      if (!/^\d{2}:\d{2}$/.test(ev.startTime || '')) return null;
      const start = C.zonedToUtc(ev.startDate, ev.startTime, ev.tz).getTime();
      const end = /^\d{2}:\d{2}$/.test(ev.endTime || '') ? C.zonedToUtc(endDate, ev.endTime, ev.tz).getTime() : start;
      return { start, end };
    } catch (_) { return null; }
  }

  function countdownText(ms) {
    const s = Math.floor(ms / 1000);
    const d = Math.floor(s / 86400);
    const hms = `${pad2(Math.floor((s % 86400) / 3600))}:${pad2(Math.floor((s % 3600) / 60))}:${pad2(s % 60)}`;
    return d > 0 ? `${d} dia${d > 1 ? 's' : ''} e ${hms}` : hms;
  }

  function tick() {
    const now = new Date();
    live.today.textContent = now.toLocaleDateString('pt-BR',
      { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    live.clock.textContent = `${pad2(now.getHours())}:${pad2(now.getMinutes())}:${pad2(now.getSeconds())}`;

    const b = eventBounds(lastEv);
    const cd = live.countdown;
    cd.classList.remove('is-now', 'is-past');
    if (!b) { cd.hidden = true; return; }
    const t = now.getTime();
    if (t < b.start) cd.textContent = `Começa em ${countdownText(b.start - t)}`;
    else if (t < b.end) { cd.textContent = 'Acontecendo agora'; cd.classList.add('is-now'); }
    else { cd.textContent = 'Esse horário já passou'; cd.classList.add('is-past'); }
    cd.hidden = false;
  }

  // Relógio alinhado à virada do segundo; pausa quando a aba fica escondida.
  let timer = null;
  function startClock() {
    stopClock();
    tick();
    timer = setTimeout(function loop() {
      tick();
      timer = setTimeout(loop, 1000 - (Date.now() % 1000) + 5);
    }, 1000 - (Date.now() % 1000) + 5);
  }
  function stopClock() { if (timer) clearTimeout(timer); timer = null; }
  document.addEventListener('visibilitychange', () => (document.hidden ? stopClock() : startClock()));
  startClock();

  /* ---------- arrancar a folha e carimbar ---------- */
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
  const stampText = $('stampText');
  let busy = false;

  document.addEventListener('salveai:done', (e) => {
    if (busy) return;
    busy = true;
    const via = e.detail && e.detail.via;
    stampText.textContent = via === 'ics' ? 'Baixado!' : via === 'link' ? 'Só salvar lá!' : 'Salvo aí!';
    const cal = f.cal;
    const finish = () => {
      cal.classList.remove('is-tearing', 'is-returning', 'is-stamped');
      busy = false;
    };
    if (reduce && reduce.matches) {
      cal.classList.add('is-stamped');
      setTimeout(finish, 1900);
      return;
    }
    cal.classList.add('is-tearing');
    setTimeout(() => cal.classList.add('is-stamped'), 380);
    setTimeout(() => { cal.classList.remove('is-tearing'); cal.classList.add('is-returning'); }, 1700);
    setTimeout(finish, 2500);
  });

  // app.js roda antes deste arquivo: pede uma pré-visualização inicial.
  const form = $('form');
  if (form) form.dispatchEvent(new Event('input', { bubbles: true }));
})();
