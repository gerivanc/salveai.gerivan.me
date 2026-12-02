'use strict';

const assert = require('assert');

// Validação inicial: garante que core.js expõe via globalThis
require('../docs/core.js');
assert.ok(globalThis.AgendaCore, 'AgendaCore não exportado — core.js deve expor via globalThis');
const C = globalThis.AgendaCore;

// Contador simples de testes (substitui framework pesado)
let passed = 0;
let failed = 0;
const test = (name, fn) => {
  try {
    fn();
    passed++;
  } catch (err) {
    failed++;
    console.error(`❌ ${name}: ${err.message}`);
  }
};

const base = {
  title: 'Reunião; teste, com vírgula',
  allDay: false,
  startDate: '2026-12-01',
  startTime: '14:00',
  endDate: '2026-12-01',
  endTime: '15:30',
  tz: 'America/Cuiaba',
  location: 'Sala 2',
  details: 'Linha 1\nLinha 2',
  guests: ['a@b.com'],
  authuser: '',
  useDefaultReminders: false,
  reminders: [{ method: 'popup', minutes: 30 }, { method: 'email', minutes: 1440 }],
  recurrence: { freq: '', interval: 1, byDay: [], end: 'never' }
};

// ---------- computeDates ----------
test('computeDates: Cuiabá UTC-4', () => {
  const d = C.computeDates(base);
  assert.equal(d.start, '20261201T180000Z');
  assert.equal(d.end, '20261201T193000Z');
});

test('computeDates: São Paulo UTC-3', () => {
  const d = C.computeDates({ ...base, tz: 'America/Sao_Paulo' });
  assert.equal(d.start, '20261201T170000Z');
});

test('computeDates: Nova York verão (DST)', () => {
  const d = C.computeDates({ ...base, tz: 'America/New_York', startDate: '2026-07-01', endDate: '2026-07-01' });
  assert.equal(d.start, '20260701T180000Z');
});

test('computeDates: Nova York inverno (sem DST)', () => {
  const d = C.computeDates({ ...base, tz: 'America/New_York' });
  assert.equal(d.start, '20261201T190000Z');
});

test('computeDates: Tóquio UTC+9', () => {
  const d = C.computeDates({ ...base, tz: 'Asia/Tokyo' });
  assert.equal(d.start, '20261201T050000Z');
});

test('computeDates: dia inteiro com fim exclusivo', () => {
  const d = C.computeDates({ ...base, allDay: true, endDate: '2026-12-31' });
  assert.equal(d.end, '20270101');
});

// ---------- addMinutes / addDays (regressões) ----------
test('addMinutes: virada de ano', () => {
  assert.deepEqual(C.addMinutes('2026-12-31', '23:30', 60), ['2027-01-01', '00:30']);
});

test('addDays: virada de ano', () => {
  assert.equal(C.addDays('2026-12-31', 1), '2027-01-01');
});

test('addDays: virada de ano negativa', () => {
  assert.equal(C.addDays('2026-01-01', -1), '2025-12-31');
});

test('addDays: ano bissexto 2024', () => {
  assert.equal(C.addDays('2024-02-28', 1), '2024-02-29');
});

test('addDays: ano não-bissexto 2025', () => {
  assert.equal(C.addDays('2025-02-28', 1), '2025-03-01');
});

test('addDays: fim de abril', () => {
  assert.equal(C.addDays('2026-04-30', 1), '2026-05-01');
});

test('addDays: 365 dias exatos', () => {
  assert.equal(C.addDays('2026-12-31', 365), '2027-12-31');
});

// ---------- zonedToUtc (gap de DST) ----------
test('zonedToUtc: gap de DST São Paulo 2018-11-04', () => {
  const t = C.zonedToUtc('2018-11-04', '00:30', 'America/Sao_Paulo');
  assert.ok(t instanceof Date && !isNaN(t.getTime()));
  const iso = t.toISOString();
  assert.ok(
    iso === '2018-11-04T03:30:00.000Z' || iso === '2018-11-04T02:30:00.000Z',
    `inesperado: ${iso}`
  );
});

// ---------- parseGuests ----------
test('parseGuests: mistura de separadores e normalização', () => {
  assert.deepEqual(
    C.parseGuests('  A@B.com , c@d.com; e@f.com\nG@H.com '),
    ['a@b.com', 'c@d.com', 'e@f.com', 'g@h.com']
  );
});

test('parseGuests: string vazia', () => {
  assert.deepEqual(C.parseGuests(''), []);
});

test('parseGuests: null', () => {
  assert.deepEqual(C.parseGuests(null), []);
});

test('parseGuests: undefined', () => {
  assert.deepEqual(C.parseGuests(undefined), []);
});

test('parseGuests: não-string (número)', () => {
  assert.deepEqual(C.parseGuests(123), []);
});

// ---------- validate ----------
test('validate: evento válido', () => {
  assert.equal(C.validate(base).length, 0);
});

test('validate: endTime antes de startTime', () => {
  assert.ok(C.validate({ ...base, endTime: '13:00' }).length);
});

test('validate: e-mail inválido', () => {
  assert.ok(C.validate({ ...base, guests: ['x@'] }).length);
});

test('validate: título vazio/whitespace', () => {
  assert.ok(C.validate({ ...base, title: '  ' }).length);
});

test('validate: reminder com NaN', () => {
  const ev = { ...base, reminders: [{ method: 'popup', minutes: NaN }] };
  const errs = C.validate(ev);
  assert.ok(errs.length > 0);
  assert.ok(
    errs.some((e) => /Notificação 1: informe uma quantidade válida/.test(e)),
    JSON.stringify(errs)
  );
});

test('validate: reminder fora de faixa (50000 min)', () => {
  assert.ok(C.validate({ ...base, reminders: [{ method: 'popup', minutes: 50000 }] }).length);
});

test('validate: método inválido (sms)', () => {
  assert.ok(C.validate({ ...base, reminders: [{ method: 'sms', minutes: 10 }] }).length);
});

test('validate: excesso de reminders (6)', () => {
  assert.ok(C.validate({ ...base, reminders: Array(6).fill({ method: 'popup', minutes: 10 }) }).length);
});

test('validate: useDefaultReminders ignora validação de reminders', () => {
  assert.equal(C.validate({ ...base, useDefaultReminders: true, reminders: [{ method: 'sms', minutes: -1 }] }).length, 0);
});

test('validate: authuser numérico 0-9 válido', () => {
  assert.equal(C.validate({ ...base, authuser: '0' }).length, 0);
  assert.equal(C.validate({ ...base, authuser: '9' }).length, 0);
});

test('validate: authuser numérico 10+ inválido', () => {
  assert.ok(C.validate({ ...base, authuser: '10' }).length > 0);
  assert.ok(C.validate({ ...base, authuser: '99' }).length > 0);
});

test('validate: authuser não-numérico inválido', () => {
  assert.ok(C.validate({ ...base, authuser: 'abc' }).length > 0);
});

test('validate: authuser como e-mail válido', () => {
  assert.equal(C.validate({ ...base, authuser: 'user@example.com' }).length, 0);
});

// ---------- RRULE ----------
test('buildRRule: WEEKLY com BYDAY e UNTIL', () => {
  const rec = { ...base, recurrence: { freq: 'WEEKLY', interval: 2, byDay: ['MO', 'WE'], end: 'until', until: '2027-03-01' } };
  assert.equal(C.buildRRule(rec), 'FREQ=WEEKLY;INTERVAL=2;BYDAY=MO,WE;UNTIL=20270302T035900Z');
});

test('buildRRule: WEEKLY all-day (UNTIL date-only)', () => {
  const rec = { ...base, allDay: true, recurrence: { freq: 'WEEKLY', interval: 2, byDay: ['MO', 'WE'], end: 'until', until: '2027-03-01' } };
  assert.equal(C.buildRRule(rec), 'FREQ=WEEKLY;INTERVAL=2;BYDAY=MO,WE;UNTIL=20270301');
});

test('buildRRule: DAILY com COUNT', () => {
  assert.equal(
    C.buildRRule({ ...base, recurrence: { freq: 'DAILY', interval: 1, end: 'count', count: 5 } }),
    'FREQ=DAILY;COUNT=5'
  );
});

test('buildRRule: WEEKLY sem BYDAY não inclui BYDAY', () => {
  assert.equal(
    C.buildRRule({ ...base, recurrence: { freq: 'WEEKLY', interval: 1, byDay: [], end: 'never' } }),
    'FREQ=WEEKLY'
  );
});

// ---------- buildGoogleUrl ----------
test('buildGoogleUrl: estrutura e parâmetros', () => {
  const rec = { ...base, recurrence: { freq: 'WEEKLY', interval: 2, byDay: ['MO', 'WE'], end: 'until', until: '2027-03-01' } };
  const url = C.buildGoogleUrl(rec);
  const u = new URL(url);
  assert.ok(url.includes('dates=20261201T180000Z/'));
  assert.equal(u.searchParams.get('text'), base.title);
  assert.equal(u.searchParams.get('dates'), '20261201T180000Z/20261201T193000Z');
  assert.equal(u.searchParams.get('recur'), 'RRULE:FREQ=WEEKLY;INTERVAL=2;BYDAY=MO,WE;UNTIL=20270302T035900Z');
  assert.equal(u.searchParams.get('details'), 'Linha 1\nLinha 2');
});

test('buildGoogleUrl: authuser numérico', () => {
  const u = new URL(C.buildGoogleUrl({ ...base, authuser: '1' }));
  assert.equal(u.searchParams.get('authuser'), '1');
});

// ---------- buildIcs ----------
test('buildIcs: folding RFC 5545 (75 octets)', () => {
  const ics = C.buildIcs({ ...base, details: 'x'.repeat(200) + ' ção' }, new Date('2026-11-30T14:00:00Z'));
  const lines = ics.replace(/\r\n/g, '\n').split('\n');
  for (const line of lines) {
    assert.ok(Buffer.byteLength(line) <= 75, 'linha longa: ' + line);
  }
});

test('buildIcs: SUMMARY com escape de caracteres', () => {
  const ics = C.buildIcs(base);
  assert.ok(ics.includes('SUMMARY:Reunião\\; teste\\, com vírgula'));
});

test('buildIcs: VALARM para reminders', () => {
  const ics = C.buildIcs(base);
  assert.ok(ics.includes('TRIGGER:-PT30M'));
  assert.ok(ics.includes('TRIGGER:-PT1440M'));
});

test('buildIcs: sem VALARM quando useDefaultReminders=true', () => {
  const ics = C.buildIcs({ ...base, useDefaultReminders: true });
  assert.ok(!ics.includes('BEGIN:VALARM'));
});

// ---------- buildApiEvent ----------
test('buildApiEvent: start/end com fuso', () => {
  const api = C.buildApiEvent({ ...base, recurrence: { freq: 'WEEKLY', interval: 2, byDay: ['MO', 'WE'], end: 'until', until: '2027-03-01' } });
  assert.deepEqual(api.start, { dateTime: '2026-12-01T14:00:00', timeZone: 'America/Cuiaba' });
});

test('buildApiEvent: reminders', () => {
  const api = C.buildApiEvent(base);
  assert.deepEqual(api.reminders, {
    useDefault: false,
    overrides: [{ method: 'popup', minutes: 30 }, { method: 'email', minutes: 1440 }]
  });
});

test('buildApiEvent: recurrence', () => {
  const rec = { ...base, recurrence: { freq: 'WEEKLY', interval: 2, byDay: ['MO', 'WE'], end: 'until', until: '2027-03-01' } };
  const api = C.buildApiEvent(rec);
  assert.deepEqual(api.recurrence, ['RRULE:FREQ=WEEKLY;INTERVAL=2;BYDAY=MO,WE;UNTIL=20270302T035900Z']);
});

test('buildApiEvent: attendees', () => {
  const api = C.buildApiEvent(base);
  assert.deepEqual(api.attendees, [{ email: 'a@b.com' }]);
});

test('buildApiEvent: useDefaultReminders=true', () => {
  const api = C.buildApiEvent({ ...base, useDefaultReminders: true });
  assert.deepEqual(api.reminders, { useDefault: true });
});

test('buildApiEvent: allDay usa date em vez de dateTime', () => {
  const api = C.buildApiEvent({ ...base, allDay: true });
  assert.deepEqual(api.end, { date: '2026-12-02' });
});

// ---------- describeMinutes ----------
test('describeMinutes: 1440 min = 1 dia', () => {
  assert.equal(C.describeMinutes(1440), '1 dia');
});

test('describeMinutes: 90 min', () => {
  assert.equal(C.describeMinutes(90), '90 min');
});

// ---------- EMAIL_RE ----------
test('EMAIL_RE: exportado e funcional', () => {
  assert.ok(C.EMAIL_RE instanceof RegExp);
  assert.ok(C.EMAIL_RE.test('a@b.co'));
  assert.ok(!C.EMAIL_RE.test('a@b'));
});

// ---------- slugify ----------
test('slugify: string vazia', () => {
  assert.equal(C.slugify(''), 'evento');
});

test('slugify: null', () => {
  assert.equal(C.slugify(null), 'evento');
});

test('slugify: acentos e caracteres especiais', () => {
  assert.equal(C.slugify('Ação Rápida!'), 'acao-rapida');
});

test('slugify: apenas separadores', () => {
  assert.equal(C.slugify('  ---  '), 'evento');
});

// ---------- Relatório final ----------
console.log(`\n${passed} testes passaram, ${failed} falharam`);
if (failed > 0) {
  process.exit(1);
} else {
  console.log('✅ Todos os testes passaram');
}
