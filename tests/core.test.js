const assert = require('assert');
require('../docs/core.js');
const C = globalThis.AgendaCore;

const base = { title:'Reunião; teste, com vírgula', allDay:false, startDate:'2026-12-01', startTime:'14:00',
  endDate:'2026-12-01', endTime:'15:30', tz:'America/Cuiaba', location:'Sala 2', details:'Linha 1\nLinha 2',
  guests:['a@b.com'], authuser:'', useDefaultReminders:false,
  reminders:[{method:'popup',minutes:30},{method:'email',minutes:1440}],
  recurrence:{freq:'',interval:1,byDay:[],end:'never'} };

// Cuiabá = UTC-4 -> 18:00Z
let d = C.computeDates(base); assert.equal(d.start,'20261201T180000Z'); assert.equal(d.end,'20261201T193000Z');
// São Paulo UTC-3
d = C.computeDates({...base, tz:'America/Sao_Paulo'}); assert.equal(d.start,'20261201T170000Z');
// DST: Nova York verão vs inverno
assert.equal(C.computeDates({...base,tz:'America/New_York',startDate:'2026-07-01',endDate:'2026-07-01'}).start,'20260701T180000Z');
assert.equal(C.computeDates({...base,tz:'America/New_York'}).start,'20261201T190000Z');
// Lisboa e Tóquio
assert.equal(C.computeDates({...base,tz:'Asia/Tokyo'}).start,'20261201T050000Z');
// Dia inteiro: fim exclusivo
d = C.computeDates({...base, allDay:true, endDate:'2026-12-31'}); assert.equal(d.end,'20270101');

// ---------- regressões ----------
// Virada de dia e de ano
assert.deepEqual(C.addMinutes('2026-12-31','23:30',60),['2027-01-01','00:30']);
assert.equal(C.addDays('2026-12-31',1),'2027-01-01');
assert.equal(C.addDays('2026-01-01',-1),'2025-12-31');
assert.equal(C.addDays('2024-02-28',1),'2024-02-29'); // bissexto
assert.equal(C.addDays('2025-02-28',1),'2025-03-01'); // não bissexto
assert.equal(C.addDays('2026-04-30',1),'2026-05-01');
assert.equal(C.addDays('2026-12-31',365),'2027-12-31');

// zonedToUtc em gap de DST (horário que não existiu em São Paulo em 2018-11-04 00:30)
// Não deve lançar; deve resolver para um instante consistente.
{
  const t = C.zonedToUtc('2018-11-04','00:30','America/Sao_Paulo');
  assert.ok(t instanceof Date && !isNaN(t.getTime()));
  // 00:30 não existiu; o resultado deve cair em 01:30 local (UTC-2) => 03:30Z.
  // Aceitamos 03:30Z ou 02:30Z (implementações variam), mas nunca algo absurdo.
  const iso = t.toISOString();
  assert.ok(iso === '2018-11-04T03:30:00.000Z' || iso === '2018-11-04T02:30:00.000Z', `inesperado: ${iso}`);
}

// parseGuests misto + normalização
assert.deepEqual(C.parseGuests('  A@B.com , c@d.com; e@f.com\nG@H.com '),
  ['a@b.com','c@d.com','e@f.com','g@h.com']);
assert.deepEqual(C.parseGuests(''), []);
assert.deepEqual(C.parseGuests(null), []);

// Validação
assert.equal(C.validate(base).length,0);
assert.ok(C.validate({...base,endTime:'13:00'}).length);
assert.ok(C.validate({...base,guests:['x@']}).length);
assert.ok(C.validate({...base,title:'  '}).length);

// NaN em reminders deve gerar erro claro (regressão)
{
  const ev = {...base, reminders:[{method:'popup',minutes:NaN}]};
  const errs = C.validate(ev);
  assert.ok(errs.length > 0);
  assert.ok(errs.some((e) => /Notificação 1: informe uma quantidade válida/.test(e)), JSON.stringify(errs));
}
// Fora de faixa
assert.ok(C.validate({...base,reminders:[{method:'popup',minutes:50000}]}).length);
assert.ok(C.validate({...base,reminders:[{method:'sms',minutes:10}]}).length);
assert.ok(C.validate({...base,reminders:Array(6).fill({method:'popup',minutes:10})}).length);
assert.equal(C.validate({...base,useDefaultReminders:true,reminders:[{method:'sms',minutes:-1}]}).length,0);

// RRULE
const rec = {...base, recurrence:{freq:'WEEKLY',interval:2,byDay:['MO','WE'],end:'until',until:'2027-03-01'}};
assert.equal(C.buildRRule(rec),'FREQ=WEEKLY;INTERVAL=2;BYDAY=MO,WE;UNTIL=20270302T035900Z');
assert.equal(C.buildRRule({...rec,allDay:true}),'FREQ=WEEKLY;INTERVAL=2;BYDAY=MO,WE;UNTIL=20270301');
assert.equal(C.buildRRule({...base,recurrence:{freq:'DAILY',interval:1,end:'count',count:5}}),'FREQ=DAILY;COUNT=5');
// WEEKLY sem byDay: não deve incluir BYDAY
assert.equal(C.buildRRule({...base,recurrence:{freq:'WEEKLY',interval:1,byDay:[],end:'never'}}),'FREQ=WEEKLY');

// URL
const url = C.buildGoogleUrl(rec); console.log(url);
const u = new URL(url); assert.ok(url.includes('dates=20261201T180000Z/'));
assert.equal(u.searchParams.get('text'), base.title);
assert.equal(u.searchParams.get('dates'),'20261201T180000Z/20261201T193000Z');
assert.equal(u.searchParams.get('recur'),'RRULE:FREQ=WEEKLY;INTERVAL=2;BYDAY=MO,WE;UNTIL=20270302T035900Z');
assert.equal(u.searchParams.get('details'),'Linha 1\nLinha 2');

// ICS
const ics = C.buildIcs({...base, details:'x'.repeat(200)+' ção'}, new Date('2026-11-30T14:00:00Z'));
for (const line of ics.split('\r\n')) assert.ok(Buffer.byteLength(line)<=75, 'linha longa: '+line);
assert.ok(ics.includes('SUMMARY:Reunião\\; teste\\, com vírgula'));
assert.ok(ics.includes('TRIGGER:-PT30M'));
assert.ok(ics.includes('TRIGGER:-PT1440M'));

// ICS sem lembretes (useDefault=true)
const icsDefault = C.buildIcs({...base, useDefaultReminders:true});
assert.ok(!icsDefault.includes('BEGIN:VALARM'));

// API
const api = C.buildApiEvent(rec);
assert.deepEqual(api.start,{dateTime:'2026-12-01T14:00:00',timeZone:'America/Cuiaba'});
assert.deepEqual(api.reminders,{useDefault:false,overrides:[{method:'popup',minutes:30},{method:'email',minutes:1440}]});
assert.deepEqual(api.recurrence,['RRULE:FREQ=WEEKLY;INTERVAL=2;BYDAY=MO,WE;UNTIL=20270302T035900Z']);
assert.deepEqual(api.attendees,[{email:'a@b.com'}]);
assert.deepEqual(C.buildApiEvent({...base,useDefaultReminders:true}).reminders,{useDefault:true});
assert.deepEqual(C.buildApiEvent({...base,allDay:true}).end,{date:'2026-12-02'});

assert.equal(C.describeMinutes(1440),'1 dia'); assert.equal(C.describeMinutes(90),'90 min');


// ---------- endurecimento extra ----------
// authuser: índice 0–9 válido; 10+ inválido
assert.equal(C.validate({...base, authuser:'0'}).length, 0);
assert.equal(C.validate({...base, authuser:'9'}).length, 0);
assert.ok(C.validate({...base, authuser:'10'}).length > 0);
assert.ok(C.validate({...base, authuser:'99'}).length > 0);
assert.ok(C.validate({...base, authuser:'abc'}).length > 0);
// e-mail em authuser continua válido
assert.equal(C.validate({...base, authuser:'user@example.com'}).length, 0);

// EMAIL_RE exportado
assert.ok(C.EMAIL_RE instanceof RegExp);
assert.ok(C.EMAIL_RE.test('a@b.co'));
assert.ok(!C.EMAIL_RE.test('a@b'));

// parseGuests com não-string
assert.deepEqual(C.parseGuests(undefined), []);
assert.deepEqual(C.parseGuests(123), []);

// slugify com entrada vazia/nula e acentos
assert.equal(C.slugify(''), 'evento');
assert.equal(C.slugify(null), 'evento');
assert.equal(C.slugify('Ação Rápida!'), 'acao-rapida');
assert.equal(C.slugify('  ---  '), 'evento');

// URL: authuser numérico
{
  const u2 = new URL(C.buildGoogleUrl({...base, authuser:'1'}));
  assert.equal(u2.searchParams.get('authuser'), '1');
}

console.log('OK — todos os testes passaram');
