# 🗓️ Metodologia de cálculo do Salve aí

Este documento mostra, por dentro, como o **🗓️ Salve aí na sua Agenda** transforma o que você digita em um evento: a conversão do horário local para UTC (com horário de verão), o fim de eventos de dia inteiro, a duração, a repetição (RRULE), o link do Google Agenda, o arquivo `.ics`, as notificações, o corpo da Google Calendar API, a contagem regressiva e as notas da folhinha (dia relativo, fase da lua e dias até o fim do ano).

Todos os exemplos foram gerados pelo próprio código do repositório (`docs/core.js` e as fórmulas de `docs/ui.js`).

---

# 🧱 Onde ficam os cálculos

| Arquivo | Papel | Toca na página? |
|---|---|---|
| `docs/core.js` | Datas, fusos, validação, RRULE, link do Google, `.ics` e corpo da API (`window.AgendaCore`) | Não |
| `docs/app.js` | Lê o formulário, converte as notificações em minutos, mantém a duração, faz o login e envia à API | Sim |
| `docs/ui.js` | Folhinha, relógio, contagem regressiva, dia relativo, fase da lua e dias até o fim do ano | Sim |

O `core.js` não depende do navegador além de `Intl` e `TextEncoder`, por isso roda igual no Node.js e é coberto por `tests/core.test.js`.

---

# 🕒 Do horário local ao UTC

O usuário digita uma data e uma hora “de parede” (ex.: `2026-12-15 14:00`) num fuso IANA (ex.: `America/Cuiaba`). O Google Agenda e o `.ics` precisam do **instante em UTC**. O Salve aí faz essa conversão sem biblioteca, só com `Intl.DateTimeFormat`.

**1. Deslocamento do fuso num instante** (`tzOffsetMs`): formata o instante no fuso escolhido, remonta os campos como se fossem UTC e subtrai o instante original:

```
deslocamento = Date.UTC(campos no fuso) − instante
```

**2. Conversão em duas passadas** (`zonedToUtc`):

```
palpite = Date.UTC(ano, mês, dia, hora, minuto)        // o horário de parede lido como UTC
d1      = deslocamento(fuso, palpite)
t       = palpite − d1
d2      = deslocamento(fuso, t)
se d2 ≠ d1:  t = palpite − d2                          // corrige quando a data cruza o horário de verão
```

A segunda passada é o que acerta datas perto da troca de horário de verão: o deslocamento é medido de novo no instante já convertido.

**Exemplos reais**

| Horário de parede | Fuso | Deslocamento | UTC |
|---|---|---|---|
| 15/12/2026 14:00 | `America/Cuiaba` | −4 h | `20261215T180000Z` |
| 01/12/2026 14:00 | `America/Sao_Paulo` | −3 h | `20261201T170000Z` |
| 01/07/2026 14:00 | `America/New_York` (verão, EDT) | −4 h | `20260701T180000Z` |
| 01/12/2026 14:00 | `America/New_York` (inverno, EST) | −5 h | `20261201T190000Z` |
| 01/12/2026 14:00 | `Asia/Tokyo` | +9 h | `20261201T050000Z` |

**Horário que não existiu.** Em 04/11/2018, São Paulo pulou de 00:00 direto para 01:00 (início do horário de verão). Para `00:30`, a conversão não lança erro: usa o deslocamento posterior à mudança (−2 h) e devolve `2018-11-04T02:30:00Z`, um instante válido. Esse caso está nos testes.

**Formato final** (`fmtUtc`): o ISO 8601 sem separadores nem milissegundos, `2026-12-15T18:00:00.000Z` → `20261215T180000Z`.

---

# 📅 Dia inteiro e vários dias

No Google Agenda e no iCalendar, o **fim de um evento de dia inteiro é exclusivo**: ele aponta para o dia seguinte ao último dia do evento. Por isso o Salve aí soma 1 dia ao término:

```
início = data inicial            (AAAAMMDD)
fim    = data final + 1 dia      (AAAAMMDD)
```

| Evento | Enviado |
|---|---|
| 15/12/2026, dia inteiro | `20261215/20261216` |
| 15/12/2026 a 31/12/2026, dia inteiro | `20261215/20270101` |

A soma de dias (`addDays`) usa aritmética de calendário em UTC, sem fuso, e acerta virada de mês, de ano e ano bissexto (`2024-02-28` + 1 = `2024-02-29`; `2025-02-28` + 1 = `2025-03-01`).

---

# ⏱️ Duração

A duração é calculada no horário “de parede”, sem fuso, porque é o que a pessoa vê no formulário:

```
duração (min) = (Date.UTC(fim) − Date.UTC(início)) / 60 000        // diffMinutes
novo término  = início + duração                                    // addMinutes
```

- Padrão: **60 minutos**. Botões rápidos: 15, 30, 60, 90, 120 e 240 minutos.
- Ao mudar o início, a **duração é mantida** e o término acompanha. Ao mudar o término, a duração é recalculada (se for positiva).
- `?duracao=` no endereço aceita de 1 a 1440 minutos (24 h).
- A soma atravessa a meia-noite e o ano: `31/12/2026 23:30` + 60 min = `01/01/2027 00:30`.
- Um evento com horário só é válido se o término for **depois** do início (duração > 0).

---

# 🔁 Repetição (RRULE)

A regra segue a RFC 5545 e é montada nesta ordem:

```
FREQ=<DAILY|WEEKLY|MONTHLY|YEARLY>
INTERVAL=<n>          só se n > 1            (1 a 99)
BYDAY=<SU,MO,…>       só em WEEKLY e se houver dias marcados
COUNT=<n>             se termina “depois de algumas vezes”   (1 a 730)
UNTIL=<…>             se termina “em uma data”
```

**O tipo do `UNTIL` acompanha o do início** (RFC 5545, §3.3.10):

| Evento | `UNTIL` | Exemplo (até 01/03/2027, Cuiabá) |
|---|---|---|
| Dia inteiro | Data `AAAAMMDD` | `UNTIL=20270301` |
| Com horário | Instante UTC de **23:59** do último dia, no fuso do evento | `UNTIL=20270302T035900Z` |

Exemplos completos:

```
Toda semana às terças, 4 vezes          → FREQ=WEEKLY;BYDAY=TU;COUNT=4
A cada 2 semanas, seg e qua, até 1/3    → FREQ=WEEKLY;INTERVAL=2;BYDAY=MO,WE;UNTIL=20270302T035900Z
```

---

# 🔗 Link do Google Agenda

O modo **Abrir no Google Agenda** monta um link `action=TEMPLATE`, sem login:

```
https://calendar.google.com/calendar/render
  ?action=TEMPLATE
  &text=<título>
  &dates=<início>/<fim>
  &ctz=<fuso IANA>
  &details=<descrição>        (se houver)
  &location=<local>           (se houver)
  &add=<e-mail1,e-mail2>      (se houver convidados)
  &recur=RRULE:<regra>        (se repetir)
  &authuser=<conta>           (se informada)
```

- Cada valor passa por `encodeURIComponent`, mas a barra `/` volta a ser literal (`%2F` → `/`), para que `dates` chegue como `início/fim`.
- `ctz` informa o fuso, para a tela do Google mostrar o horário certo mesmo que o navegador esteja em outro fuso.
- Acima de **2.000 caracteres**, o app avisa que o link pode ser cortado e sugere o `.ics`.
- As **notificações não vão no link**: o Google não aceita esse parâmetro (veja *Corpo da Calendar API*).

---

# 📄 Arquivo `.ics` (RFC 5545)

**Estrutura**

```
BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//gerivan.me//Salve ai na sua Agenda//PT-BR
CALSCALE:GREGORIAN
METHOD:PUBLISH
BEGIN:VEVENT
UID:<uuid>@salveai.gerivan.me
DTSTAMP:<agora em UTC>
DTSTART:<início UTC>            ou  DTSTART;VALUE=DATE:<AAAAMMDD>  no dia inteiro
DTEND:<fim UTC>                 ou  DTEND;VALUE=DATE:<AAAAMMDD+1>
SUMMARY / LOCATION / DESCRIPTION
RRULE:<regra>                   (se repetir)
BEGIN:VALARM … END:VALARM       (um por notificação)
END:VEVENT
END:VCALENDAR
```

**Regras aplicadas**

| Regra | Como | Exemplo |
|---|---|---|
| Escape de texto | `\` → `\\`, `;` → `\;`, `,` → `\,`, quebra de linha → `\n` | `a; b, c` → `a\; b\, c` |
| Dobra de linhas | Máximo de **75 octetos UTF-8** por linha; a continuação começa com um espaço e nunca parte um caractere ao meio | `ç` (2 bytes) passa inteiro para a linha seguinte |
| Fim de linha | `CRLF` (`\r\n`) | — |
| UID | `crypto.randomUUID()` (ou 16 bytes de `crypto.getRandomValues`) + `@salveai.gerivan.me` | `90f65622-…@salveai.gerivan.me` |
| Alarme | `ACTION:DISPLAY` com `TRIGGER:-PT<minutos>M` | 1 dia antes → `TRIGGER:-PT1440M` |

---

# 🔔 Notificações

Cada linha do quadro **Me avisa quando?** tem tipo, quantidade e unidade. O app converte tudo para minutos:

```
minutos = arredondar(quantidade × fator)
fator   = 1 (minutos) | 60 (horas) | 1440 (dias) | 10080 (semanas)
```

Ao mostrar uma notificação salva, escolhe a maior unidade exata (semanas, dias, horas ou minutos): 1440 vira “1 dia”, 90 continua “90 min”.

| Limite | Valor | Origem |
|---|---|---|
| Notificações por evento | até **5** | limite da Google Calendar API |
| Antecedência | de **0** a **40 320** minutos (4 semanas) | limite da Google Calendar API |
| Tipos | `popup` (app) e `email` | Google Calendar API |

Com **“Usar as notificações padrão da minha agenda”** marcado, nada disso é enviado e vale o padrão da conta (`reminders.useDefault = true`).

---

# 🌐 Corpo da Google Calendar API

No modo **Salvar com notificações**, o app envia `POST https://www.googleapis.com/calendar/v3/calendars/primary/events`:

| Campo | Com horário | Dia inteiro |
|---|---|---|
| `start` | `{ dateTime: "AAAA-MM-DDTHH:MM:00", timeZone: "<fuso>" }` | `{ date: "AAAA-MM-DD" }` |
| `end` | `{ dateTime: "...", timeZone: "<fuso>" }` | `{ date: "<data final + 1 dia>" }` |
| `recurrence` | `["RRULE:<regra>"]` | igual |
| `attendees` | `[{ email }]` | igual |
| `reminders` | `{ useDefault: false, overrides: [{ method, minutes }] }` | igual |

- O `dateTime` vai **sem deslocamento**: a API usa o `timeZone` informado, que é obrigatório em eventos com repetição.
- `sendUpdates=all` quando há convidados (eles recebem o convite por e-mail), `none` quando não há.
- O token de acesso dura o `expires_in` informado pelo Google (padrão de **3.600 s**); o app pede um novo 60 s antes de vencer.

---

# ✉️ Validação dos campos

| Campo | Regra |
|---|---|
| Título | Obrigatório, até 200 caracteres |
| Datas e horas | `AAAA-MM-DD` e `HH:MM`; término depois do início |
| Fuso | Precisa existir no `Intl` do navegador |
| Convidados | Separados por espaço, vírgula ou ponto e vírgula; convertidos para minúsculas; cada um precisa casar com `nome@domínio.tld` |
| Conta Google | Um e-mail ou um índice de conta de **0 a 9** (`authuser`) |
| Repetição | Intervalo 1 a 99; ocorrências 1 a 730; data final não anterior ao início |

---

# ⏳ Relógio e contagem regressiva

**Relógio.** Atualiza na virada de cada segundo: o próximo tique é agendado para `1000 − (agora mod 1000) + 5` ms. Com a aba em segundo plano, o relógio para e volta ao reabrir.

**Limites do evento** (no fuso escolhido):

```
com horário:  início = zonedToUtc(data, hora)    fim = zonedToUtc(data final, hora final)
dia inteiro:  início = zonedToUtc(data, 00:00)   fim = zonedToUtc(data final + 1 dia, 00:00)
```

**Estado mostrado**

| Condição | Texto |
|---|---|
| agora < início | `Começa em <D dias e> HH:MM:SS` |
| início ≤ agora < fim | `Acontecendo agora` |
| agora ≥ fim | `Esse horário já passou` |

```
s     = piso(restante_ms / 1000)
dias  = piso(s / 86 400)
HH    = piso((s mod 86 400) / 3 600)
MM    = piso((s mod 3 600) / 60)
SS    = s mod 60
```

Ex.: faltando 1 dia, 18 h, 42 min e 0 s → `Começa em 1 dia e 18:42:00`.

---

# 🗓️ Notas da folhinha

**Dia relativo** (diferença em dias de calendário entre a data do evento e hoje):

| Diferença | Texto |
|---|---|
| 0 | `hoje` |
| 1 | `amanhã` |
| 2 | `depois de amanhã` |
| 3 a 60 | `daqui a N dias` |
| −1 | `foi ontem` |
| < −1 | `já passou` |
| > 60 | sem etiqueta |

**Domingo** em vermelho: o dia da semana é calculado em UTC a partir da data (`getUTCDay() = 0`).

**Fase da lua**, como nas folhinhas de papel. A referência é a lua nova de **06/01/2000, 18:14 UTC**, e o mês sinódico tem **29,530588853 dias**. A idade da lua é medida ao meio-dia (UTC) do dia do evento:

```
idade = ((meio-dia do evento − referência) / 1 dia)  mod 29,530588853
```

| Idade (dias) | Fase |
|---|---|
| < 1,85 ou ≥ 27,68 | 🌑 Lua nova |
| 1,85 a 12,92 | 🌓 Lua crescente |
| 12,92 a 16,61 | 🌕 Lua cheia |
| 16,61 a 27,68 | 🌗 Lua minguante |

É uma aproximação de calendário (pode errar a troca de fase por cerca de um dia), suficiente para a folhinha; não é efeméride astronômica.

**Dias até o fim do ano**: `31/12 do ano do evento − data do evento`, em dias. Em 31/12 aparece “último dia do ano”.

---

# 🧪 Exemplo completo

Reunião com a coordenação, terça-feira, 15/12/2026, das 14:00 às 15:30, em Cuiabá, na Biblioteca Central, repetindo toda terça por 4 semanas, com aviso no app 10 minutos antes e por e-mail 1 dia antes.

**1. Horário em UTC** (Cuiabá, −4 h): `20261215T180000Z` a `20261215T193000Z` (duração de 90 min).

**2. Repetição**: `FREQ=WEEKLY;BYDAY=TU;COUNT=4`.

**3. Link do Google Agenda** (295 caracteres, abaixo do limite de 2.000):

```
https://calendar.google.com/calendar/render?action=TEMPLATE&text=Reuni%C3%A3o%20com%20a%20coordena%C3%A7%C3%A3o&dates=20261215T180000Z/20261215T193000Z&ctz=America/Cuiaba&details=Pauta%3A%20calend%C3%A1rio%202027&location=Biblioteca%20Central&recur=RRULE%3AFREQ%3DWEEKLY%3BBYDAY%3DTU%3BCOUNT%3D4
```

**4. Arquivo `.ics`** (trecho do `VEVENT`):

```
DTSTART:20261215T180000Z
DTEND:20261215T193000Z
SUMMARY:Reunião com a coordenação
LOCATION:Biblioteca Central
DESCRIPTION:Pauta: calendário 2027
RRULE:FREQ=WEEKLY;BYDAY=TU;COUNT=4
BEGIN:VALARM
ACTION:DISPLAY
DESCRIPTION:Reunião com a coordenação
TRIGGER:-PT10M
END:VALARM
BEGIN:VALARM
ACTION:DISPLAY
DESCRIPTION:Reunião com a coordenação
TRIGGER:-PT1440M
END:VALARM
```

**5. Corpo da Calendar API**:

```json
{
  "summary": "Reunião com a coordenação",
  "start": { "dateTime": "2026-12-15T14:00:00", "timeZone": "America/Cuiaba" },
  "end":   { "dateTime": "2026-12-15T15:30:00", "timeZone": "America/Cuiaba" },
  "location": "Biblioteca Central",
  "description": "Pauta: calendário 2027",
  "recurrence": ["RRULE:FREQ=WEEKLY;BYDAY=TU;COUNT=4"],
  "reminders": {
    "useDefault": false,
    "overrides": [
      { "method": "popup", "minutes": 10 },
      { "method": "email", "minutes": 1440 }
    ]
  }
}
```

**6. Folhinha**: dia **15**, terça-feira (azul, não é domingo), idade da lua de 6,05 dias (🌓 Lua crescente) e “faltam 16 dias para o fim do ano”. Vista em 08/12/2026, a etiqueta mostra “daqui a 7 dias”.

---

# 🛡️ Notas de segurança

- Todos os cálculos rodam **no seu navegador**. Nada é enviado a lugar nenhum até você clicar num dos botões de salvar.
- O único dado aleatório é o `UID` do `.ics`, gerado com a Web Crypto API (`crypto.randomUUID` ou `crypto.getRandomValues`); `Math.random()` não é usado.
- O texto que você digita nunca vira HTML: entra na página com `textContent` e no `.ics` com o escape da RFC 5545.
- No modo API, o token fica só na memória da aba e o service worker nunca guarda nada que venha do Google.

Experimente em [salveai.gerivan.me](https://salveai.gerivan.me/).

Mais detalhes no [README.md](https://github.com/gerivanc/salveai.gerivan.me/blob/main/README.md) e no [CONTRIBUTING.md](https://github.com/gerivanc/salveai.gerivan.me/blob/main/CONTRIBUTING.md).

#### Copyright © 2026 Gerivan Costa dos Santos
