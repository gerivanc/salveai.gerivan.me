/*
 * Salve aí na sua Agenda · núcleo (sem DOM)
 * Gera links "Adicionar ao Google Agenda" e arquivos .ics (RFC 5545).
 * Nada é enviado a servidor algum: tudo roda no navegador.
 */
(function (root) {
  'use strict';

  const GCAL_BASE = 'https://calendar.google.com/calendar/render';
  const URL_WARN_LENGTH = 2000;

  const MAX_REMINDERS = 5;          // limite da API do Google Agenda
  const MAX_REMINDER_MIN = 40320;   // 4 semanas, limite da API

  const pad = (n) => String(n).padStart(2, '0');

  function splitDate(str) {
    const [y, m, d] = str.split('-').map(Number);
    return { y, m, d };
  }

  function splitTime(str) {
    const [h, mi] = (str || '00:00').split(':').map(Number);
    return { h, mi };
  }

  function todayISO(d = new Date()) {
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  }

  function addDays(dateStr, n) {
    const { y, m, d } = splitDate(dateStr);
    return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
  }

  function addMinutes(dateStr, timeStr, mins) {
    const { y, m, d } = splitDate(dateStr);
    const { h, mi } = splitTime(timeStr);
    const iso = new Date(Date.UTC(y, m - 1, d, h, mi + mins)).toISOString();
    return [iso.slice(0, 10), iso.slice(11, 16)];
  }

  function diffMinutes(d1, t1, d2, t2) {
    const a = splitDate(d1), b = splitDate(d2), ta = splitTime(t1), tb = splitTime(t2);
    return (Date.UTC(b.y, b.m - 1, b.d, tb.h, tb.mi) - Date.UTC(a.y, a.m - 1, a.d, ta.h, ta.mi)) / 60000;
  }

  function tzOffsetMs(tz, instant) {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: tz, hourCycle: 'h23',
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit'
    }).formatToParts(instant);
    const v = {};
    for (const p of parts) v[p.type] = Number(p.value);
    const asUtc = Date.UTC(v.year, v.month - 1, v.day, v.hour, v.minute, v.second);
    return asUtc - Math.floor(instant.getTime() / 1000) * 1000;
  }

  function zonedToUtc(dateStr, timeStr, tz) {
    const { y, m, d } = splitDate(dateStr);
    const { h, mi } = splitTime(timeStr);
    const guess = Date.UTC(y, m - 1, d, h, mi);
    const off1 = tzOffsetMs(tz, new Date(guess));
    let t = guess - off1;
    const off2 = tzOffsetMs(tz, new Date(t));
    if (off2 !== off1) t = guess - off2;
    return new Date(t);
  }

  function fmtUtc(date) {
    return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  }

  const fmtDate = (s) => s.replace(/-/g, '');

  function isValidTimeZone(tz) {
    try { new Intl.DateTimeFormat('en-US', { timeZone: tz }); return true; } catch (_) { return false; }
  }

  const EMAIL_RE = /^[^\s@,;<>"]+@[^\s@,;<>"]+\.[^\s@,;<>"]{2,}$/;
  // authuser do Google: 0–9 (índice de conta) ou e-mail.
  const AUTHUSER_INDEX_RE = /^[0-9]$/;

  function parseGuests(text) {
    if (typeof text !== 'string') return []; // só texto: números/objetos não viram convidados
    return text
      .split(/[\s,;]+/)
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);
  }

  function validate(ev) {
    const errors = [];
    if (!ev.title || !ev.title.trim()) errors.push('Informe o título do evento.');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(ev.startDate || '')) errors.push('Informe a data de início.');
    if (!ev.allDay && !/^\d{2}:\d{2}$/.test(ev.startTime || '')) errors.push('Informe a hora de início.');
    if (!ev.allDay && !/^\d{2}:\d{2}$/.test(ev.endTime || '')) errors.push('Informe a hora de término.');
    if (!isValidTimeZone(ev.tz)) errors.push('Fuso horário inválido.');
    if (errors.length) return errors;

    const endDate = ev.endDate || ev.startDate;
    if (ev.allDay) {
      if (endDate < ev.startDate) errors.push('A data de término é anterior à de início.');
    } else if (diffMinutes(ev.startDate, ev.startTime, endDate, ev.endTime) <= 0) {
      errors.push('O término precisa ser depois do início.');
    }

    const bad = ev.guests.filter((g) => !EMAIL_RE.test(g));
    if (bad.length) errors.push(`E-mail(s) de convidado inválido(s): ${bad.join(', ')}`);
    if (ev.authuser && !EMAIL_RE.test(ev.authuser) && !AUTHUSER_INDEX_RE.test(ev.authuser)) {
      errors.push('Conta Google: use o e-mail da conta ou o índice (0–9).');
    }

    if (!ev.useDefaultReminders && Array.isArray(ev.reminders)) {
      if (ev.reminders.length > MAX_REMINDERS) {
        errors.push(`O Google aceita no máximo ${MAX_REMINDERS} notificações por evento.`);
      }
      ev.reminders.forEach((r, i) => {
        if (!['popup', 'email'].includes(r.method)) {
          errors.push(`Notificação ${i + 1}: tipo inválido.`);
        }
        if (!Number.isInteger(r.minutes)) {
          errors.push(`Notificação ${i + 1}: informe uma quantidade válida.`);
        } else if (r.minutes < 0 || r.minutes > MAX_REMINDER_MIN) {
          errors.push(`Notificação ${i + 1}: use de 0 minutos até 4 semanas antes.`);
        }
      });
    }

    const r = ev.recurrence;
    if (r && r.freq) {
      if (r.end === 'count' && !(r.count >= 1 && r.count <= 730)) errors.push('Repetições: use um número entre 1 e 730.');
      if (r.end === 'until') {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(r.until || '')) errors.push('Informe a data final da repetição.');
        else if (r.until < ev.startDate) errors.push('A data final da repetição é anterior ao início.');
      }
      if (!(r.interval >= 1 && r.interval <= 99)) errors.push('Intervalo de repetição inválido.');
    }
    return errors;
  }

  function computeDates(ev) {
    const endDate = ev.endDate || ev.startDate;
    if (ev.allDay) {
      return { allDay: true, start: fmtDate(ev.startDate), end: fmtDate(addDays(endDate, 1)) };
    }
    return {
      allDay: false,
      start: fmtUtc(zonedToUtc(ev.startDate, ev.startTime, ev.tz)),
      end: fmtUtc(zonedToUtc(endDate, ev.endTime, ev.tz))
    };
  }

  const WEEKDAYS = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];

  function buildRRule(ev) {
    const r = ev.recurrence;
    if (!r || !r.freq) return '';
    const parts = [`FREQ=${r.freq}`];
    if (r.interval > 1) parts.push(`INTERVAL=${r.interval}`);
    if (r.freq === 'WEEKLY' && r.byDay && r.byDay.length) {
      parts.push(`BYDAY=${r.byDay.filter((d) => WEEKDAYS.includes(d)).join(',')}`);
    }
    if (r.end === 'count') parts.push(`COUNT=${r.count}`);
    if (r.end === 'until') {
      parts.push(ev.allDay
        ? `UNTIL=${fmtDate(r.until)}`
        : `UNTIL=${fmtUtc(zonedToUtc(r.until, '23:59', ev.tz))}`);
    }
    return parts.join(';');
  }

  function buildGoogleUrl(ev) {
    const dt = computeDates(ev);
    const params = [
      ['action', 'TEMPLATE'],
      ['text', ev.title.trim()],
      ['dates', `${dt.start}/${dt.end}`],
      ['ctz', ev.tz]
    ];
    if (ev.details) params.push(['details', ev.details]);
    if (ev.location) params.push(['location', ev.location]);
    if (ev.guests.length) params.push(['add', ev.guests.join(',')]);
    const rrule = buildRRule(ev);
    if (rrule) params.push(['recur', `RRULE:${rrule}`]);
    if (ev.authuser) params.push(['authuser', ev.authuser]);
    const qs = params.map(([k, v]) => `${k}=${encodeURIComponent(v).replace(/%2F/g, '/')}`).join('&');
    return `${GCAL_BASE}?${qs}`;
  }

  function buildApiEvent(ev) {
    const endDate = ev.endDate || ev.startDate;
    const body = { summary: ev.title.trim() };
    if (ev.allDay) {
      body.start = { date: ev.startDate };
      body.end = { date: addDays(endDate, 1) };
    } else {
      body.start = { dateTime: `${ev.startDate}T${ev.startTime}:00`, timeZone: ev.tz };
      body.end = { dateTime: `${endDate}T${ev.endTime}:00`, timeZone: ev.tz };
    }
    if (ev.location) body.location = ev.location;
    if (ev.details) body.description = ev.details;
    const rrule = buildRRule(ev);
    if (rrule) body.recurrence = [`RRULE:${rrule}`];
    if (ev.guests.length) body.attendees = ev.guests.map((email) => ({ email }));
    body.reminders = ev.useDefaultReminders || !Array.isArray(ev.reminders)
      ? { useDefault: true }
      : { useDefault: false, overrides: ev.reminders.map((r) => ({ method: r.method, minutes: r.minutes })) };
    return body;
  }

  function describeMinutes(m) {
    if (m === 0) return 'no horário';
    if (m % 10080 === 0) return `${m / 10080} semana${m / 10080 > 1 ? 's' : ''}`;
    if (m % 1440 === 0) return `${m / 1440} dia${m / 1440 > 1 ? 's' : ''}`;
    if (m % 60 === 0) return `${m / 60} h`;
    return `${m} min`;
  }

  function icsEscape(s) {
    return String(s)
      .replace(/\\/g, '\\\\')
      .replace(/;/g, '\\;')
      .replace(/,/g, '\\,')
      .replace(/\r?\n/g, '\\n');
  }

  function icsFold(line) {
    const enc = new TextEncoder();
    if (enc.encode(line).length <= 75) return line;
    const out = [];
    let cur = '', bytes = 0;
    for (const ch of line) {
      const b = enc.encode(ch).length;
      if (bytes + b > 75) { out.push(cur); cur = ' ' + ch; bytes = 1 + b; }
      else { cur += ch; bytes += b; }
    }
    out.push(cur);
    return out.join('\r\n');
  }

  function uid() {
    if (root.crypto && root.crypto.randomUUID) return root.crypto.randomUUID();
    const a = new Uint8Array(16);
    root.crypto.getRandomValues(a);
    return Array.from(a, (b) => b.toString(16).padStart(2, '0')).join('');
  }

  function buildIcs(ev, now = new Date()) {
    const dt = computeDates(ev);
    const L = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//gerivan.me//Salve ai na sua Agenda//PT-BR',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      'BEGIN:VEVENT',
      `UID:${uid()}@salveai.gerivan.me`,
      `DTSTAMP:${fmtUtc(now)}`
    ];
    if (dt.allDay) {
      L.push(`DTSTART;VALUE=DATE:${dt.start}`, `DTEND;VALUE=DATE:${dt.end}`);
    } else {
      L.push(`DTSTART:${dt.start}`, `DTEND:${dt.end}`);
    }
    L.push(`SUMMARY:${icsEscape(ev.title.trim())}`);
    if (ev.location) L.push(`LOCATION:${icsEscape(ev.location)}`);
    if (ev.details) L.push(`DESCRIPTION:${icsEscape(ev.details)}`);
    const rrule = buildRRule(ev);
    if (rrule) L.push(`RRULE:${rrule}`);
    if (!ev.useDefaultReminders && Array.isArray(ev.reminders)) {
      for (const r of ev.reminders) {
        if (!Number.isInteger(r.minutes) || r.minutes < 0) continue;
        L.push('BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${icsEscape(ev.title.trim())}`,
          `TRIGGER:-PT${r.minutes}M`, 'END:VALARM');
      }
    }
    L.push('END:VEVENT', 'END:VCALENDAR');
    return L.map(icsFold).join('\r\n') + '\r\n';
  }

  function slugify(s) {
    return String(s || 'evento').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'evento';
  }

  root.AgendaCore = {
    GCAL_BASE, URL_WARN_LENGTH, WEEKDAYS, MAX_REMINDERS, MAX_REMINDER_MIN,
    EMAIL_RE, AUTHUSER_INDEX_RE,
    buildApiEvent, describeMinutes,
    pad, todayISO, addDays, addMinutes, diffMinutes,
    tzOffsetMs, zonedToUtc, fmtUtc, isValidTimeZone,
    parseGuests, validate, computeDates, buildRRule,
    buildGoogleUrl, buildIcs, icsEscape, icsFold, slugify
  };
})(typeof window !== 'undefined' ? window : globalThis);