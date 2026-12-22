<div align="center">

<img src="docs/favicon.svg" alt="" width="96" height="96">

# Salve aí na sua Agenda

### *Do “marca aí” ao Google Agenda em segundos, numa folhinha de parede que mostra o compromisso enquanto você digita.*

[![Site](https://img.shields.io/badge/site-salveai.gerivan.me-FFCF3A?style=for-the-badge&labelColor=1B2A8C)](https://salveai.gerivan.me/)
[![CI](https://img.shields.io/github/actions/workflow/status/gerivanc/salveai.gerivan.me/ci.yml?branch=main&style=for-the-badge&label=CI&labelColor=1B2A8C)](https://github.com/gerivanc/salveai.gerivan.me/actions/workflows/ci.yml)
[![Hospedagem](https://img.shields.io/badge/hospedagem-GitHub%20Pages-E3242B?style=for-the-badge&logo=github&labelColor=1B2A8C)](https://pages.github.com/)
[![Servidor](https://img.shields.io/badge/servidor-nenhum-FFCF3A?style=for-the-badge&labelColor=1B2A8C)](#️-segurança-e-privacidade)
[![CSP](https://img.shields.io/badge/CSP-sem%20inline-E3242B?style=for-the-badge&labelColor=1B2A8C)](#️-segurança-e-privacidade)
[![PWA](https://img.shields.io/badge/PWA-instalável%20e%20offline-FFCF3A?style=for-the-badge&labelColor=1B2A8C)](#-instalar-como-aplicativo)
[![Licença MIT](https://img.shields.io/badge/licença-MIT-E3242B?style=for-the-badge&labelColor=1B2A8C)](LICENSE)

**🌐 Usar agora:** [**salveai.gerivan.me**](https://salveai.gerivan.me/)

<img src="docs/og-image.png" alt="Folhinha de calendário amarela e vermelha ao lado do título Salve aí na sua Agenda" width="720">

</div>

---

## 📑 Sumário

1. [O que é](#-o-que-é)
2. [O problema que ele resolve](#-o-problema-que-ele-resolve)
3. [Como funciona](#️-como-funciona)
4. [A folhinha: o conceito visual](#️-a-folhinha-o-conceito-visual)
5. [Recursos](#-recursos)
6. [Três jeitos de salvar](#-três-jeitos-de-salvar)
7. [Notificações no app e por e-mail](#-notificações-no-app-e-por-e-mail)
8. [Ativar o “Salvar com notificações”](#-ativar-o-salvar-com-notificações)
9. [Atalhos por endereço](#-atalhos-por-endereço)
10. [Instalar como aplicativo](#-instalar-como-aplicativo)
11. [Segurança e privacidade](#️-segurança-e-privacidade)
12. [Estrutura do repositório](#️-estrutura-do-repositório)
13. [Publicação: GitHub Pages + domínio próprio](#-publicação-github-pages--domínio-próprio)
14. [Desenvolvimento local e testes](#-desenvolvimento-local-e-testes)
15. [Integração contínua](#-integração-contínua)
16. [Limitações conhecidas](#️-limitações-conhecidas)
17. [Próximos passos](#️-próximos-passos)
18. [Documentação do projeto](#-documentação-do-projeto)
19. [Créditos e licença](#-créditos-e-licença)

---

## 📌 O que é

**Salve aí na sua Agenda** é um aplicativo web gratuito para criar eventos no **Google Agenda** sem
abrir o Google Agenda primeiro. Você preenche o que, quando, onde e como quer ser avisado; uma
**folhinha de parede** mostra o compromisso ao vivo; e um clique leva tudo para a sua agenda.

- **Sem cadastro.** Não existe conta no Salve aí.
- **Sem servidor.** É um site estático no GitHub Pages: HTML, CSS e JavaScript puros, sem framework e sem dependências.
- **Sem rastreamento.** Nenhum analytics, nenhum cookie, nenhuma fonte ou script de terceiros além do login do Google (e só se você ativar).
- **Funciona offline** e pode ser **instalado** no celular e no computador.

## 🎯 O problema que ele resolve

No Brasil, compromisso nasce falado: *“marca aí pra quinta, às duas”*. Entre a conversa e a agenda
há um caminho cheio de toques: abrir o app, achar o dia, acertar a hora, digitar o título,
lembrar do local, configurar o aviso. No meio do caminho, o compromisso se perde.

O Salve aí encurta esse caminho:

- um formulário único, com **durações rápidas** (15 min a 4 h) e **atalhos de notificação**;
- **pré-visualização instantânea**, para conferir o dia da semana antes de salvar (adeus, reunião marcada no sábado por engano);
- **atalhos por endereço**, para compromissos que se repetem com o mesmo título, local e duração.

## ⚙️ Como funciona

```mermaid
flowchart LR
    A["Você preenche<br/>o formulário"] --> B["A folhinha mostra<br/>o evento ao vivo"]
    B --> C{"Como salvar?"}
    C -->|"Abrir no Google Agenda"| D["Link com o evento<br/>pré-preenchido"]
    D --> E["Você revisa e clica<br/>em Salvar no Google"]
    C -->|"Salvar com notificações"| F["Login Google (OAuth)<br/>+ Calendar API"]
    F --> G["Evento criado já com<br/>as suas notificações"]
    C -->|"Baixar .ics"| H["Arquivo iCalendar<br/>para qualquer agenda"]
```

Por dentro, o núcleo (`docs/core.js`) não toca na página. Ele recebe o evento e devolve:

| Saída | Padrão | Detalhe |
|---|---|---|
| Link do Google Agenda | `calendar.google.com/calendar/render?action=TEMPLATE` | Datas convertidas para UTC no fuso escolhido, com tratamento de horário de verão |
| Corpo da Calendar API | `events.insert` (v3) | Fuso explícito, recorrência e `reminders.overrides` |
| Arquivo `.ics` | RFC 5545 | Escape de texto, linhas dobradas em 75 octetos UTF-8, `VALARM` para cada aviso |
| Repetição | RRULE | `FREQ`, `INTERVAL`, `BYDAY`, `COUNT` ou `UNTIL` no tipo certo (data ou UTC) |

## 🗓️ A folhinha: o conceito visual

A identidade visual vem da **folhinha de parede**, o calendário de destacar folhas que padaria,
farmácia e loja de material de construção dão no fim do ano.

| Elemento | De onde vem | No app |
|---|---|---|
| Parede amarela `#FFCF3A` | A cozinha ou o balcão onde a folhinha fica pendurada | Fundo da página (à noite, azul-marinho `#0F1747`) |
| Cartão vermelho com furo | A propaganda do comércio, presa no prego | Topo da folhinha, com “Salve aí”, a **data de hoje**, um **relógio ao vivo** e a **contagem regressiva** até o compromisso |
| Número gigante | Os dígitos condensados da gráfica | *Big Shoulders Display*, vermelho aos domingos |
| Lua e contagem do ano | As notas que toda folhinha traz | Fase da lua e “faltam N dias para o fim do ano” |
| Folha arrancada | O gesto de virar o dia | Animação ao salvar, com o carimbo “Salvo aí!” |
| Tinta azul `#1B2A8C` e vermelho `#E3242B` | Impressão em duas cores, com o vermelho um pouco “fora de registro” | O botão principal, com sombra vermelha deslocada |

O texto dos formulários usa **Atkinson Hyperlegible**, fonte criada pelo Braille Institute para
leitores com baixa visão. As duas fontes ficam hospedadas no próprio site (nenhuma chamada ao Google Fonts).

Acessibilidade: contraste AA, foco visível em todos os controles, alvos de toque com 44 px ou mais,
navegação por teclado, textos para leitores de tela e respeito a `prefers-reduced-motion`
(sem a animação da folha; o carimbo aparece parado).

## ✨ Recursos

- **Evento com horário ou de dia inteiro**, inclusive de vários dias.
- **Relógio ao vivo** no topo da folhinha, com a data de hoje e a contagem regressiva até o evento (“Começa em 1 dia e 18:42:00”, “Acontecendo agora”, “Esse horário já passou”).
- **Durações rápidas** de 15 min a 4 h; ao mudar o início, a duração é mantida.
- **Fuso horário** com busca, já vindo com o fuso do aparelho.
- **Repetição** diária, semanal (com dias da semana), mensal ou anual, terminando por número de vezes ou por data.
- **Notificações**: até 5 por evento, no app ou por e-mail, de 0 min a 4 semanas antes, com atalhos prontos.
- **Convidados** por e-mail e escolha da **conta Google** (para quem usa mais de uma).
- **Copiar link**, **baixar .ics** e atalho <kbd>Ctrl</kbd> + <kbd>Enter</kbd>.
- **Lembrar preferências** (fuso, conta e notificações) neste navegador, se você quiser.
- **Tema dia e noite**, automático pelo sistema ou escolhido no botão.
- **PWA**: instalável, abre offline e tem atalhos no ícone.

## 💾 Três jeitos de salvar

| Botão | Precisa de login? | Notificações escolhidas | Quando usar |
|---|---|---|---|
| **Abrir no Google Agenda** | Não | O Google usa o padrão da agenda; ajuste na tela do Google antes de salvar | O dia a dia, sem configurar nada |
| **Salvar com notificações** | Sim (OAuth, uma vez por sessão) | Aplicadas automaticamente | Quando os avisos importam e você não quer ajustar à mão |
| **Baixar .ics** | Não | Vão como alarmes no arquivo | Outlook, Apple Calendar, Thunderbird ou para enviar a alguém |

## 🔔 Notificações no app e por e-mail

O link de modelo do Google **não aceita** notificações: elas só entram pela Calendar API.
Por isso o quadro **“Me avisa quando?”** funciona assim:

- **sem configurar nada:** os avisos vão no `.ics`. Pelo link, ajuste na tela do Google antes de salvar;
- **com o Client ID configurado:** o botão **Salvar com notificações** grava o evento já com os avisos.

> 💡 **Dica sem código:** em **Google Agenda → Configurações → (sua agenda) → Notificações de eventos**,
> defina o padrão que você mais usa (por exemplo, app 10 min e e-mail 1 dia). Ele passa a valer
> também para os eventos criados pelo link.

## 🔐 Ativar o “Salvar com notificações”

Gratuito, cerca de 10 minutos, sem servidor, sem *client secret* e sem API key.

1. Em <https://console.cloud.google.com/>, crie um projeto (ex.: `salveai`).
2. **APIs e serviços → Biblioteca →** ative a **Google Calendar API**.
3. **Google Auth Platform (tela de consentimento OAuth):**
   - público **Externo**, nome **Salve aí na sua Agenda**, seu e-mail de suporte;
   - em **Público → Usuários de teste**, adicione o seu Gmail (e de quem mais for usar);
   - em **Acesso a dados**, adicione o escopo `https://www.googleapis.com/auth/calendar.events`.
4. **Clientes → Criar cliente → Aplicativo da Web.** Em **Origens JavaScript autorizadas**, coloque só a origem, sem caminho:
   - `https://salveai.gerivan.me`
   - `http://localhost:8765` (opcional, para testes locais)

   Não é preciso preencher “URIs de redirecionamento autorizados”.
5. Copie o **Client ID** para [`docs/config.js`](docs/config.js):
   ```js
   window.AGENDA_CONFIG = {
     googleClientId: '1234567890-abc123.apps.googleusercontent.com'
   };
   ```
6. Aumente `CACHE_VERSION` em [`docs/sw.js`](docs/sw.js) (ex.: `salveai-v1.0.2`), faça commit e push.

No primeiro login, o Google mostra **“O Google não verificou este app”**. É o normal para um app em
modo de teste: clique em **Avançado → Acessar Salve aí na sua Agenda**. Para liberar ao público sem esse
aviso, é preciso pedir a verificação do app ao Google (o escopo `calendar.events` é classificado como sensível).

## 🔗 Atalhos por endereço

Qualquer campo principal pode vir pronto no endereço. Salve como favorito ou atalho na tela inicial:

```
https://salveai.gerivan.me/?titulo=Plantão&local=Biblioteca&hora=14:00&duracao=120
```

| Parâmetro | Exemplo | Efeito |
|---|---|---|
| `titulo` | `Reunião de equipe` | Título do evento |
| `local` | `Sala 2` | Local ou link da chamada |
| `descricao` | `Pauta: orçamento` | Descrição |
| `hora` | `14:00` | Hora de início (HH:MM) |
| `duracao` | `90` | Duração em minutos (até 1440) |

O ícone instalado já traz dois atalhos: **Novo evento** e **Reunião de 1 hora**.

## 📲 Instalar como aplicativo

- **Android (Chrome):** menu ⋮ → **Instalar app** ou **Adicionar à tela inicial**.
- **iPhone/iPad (Safari):** Compartilhar → **Adicionar à Tela de Início**.
- **Windows, macOS, Linux (Chrome/Edge):** ícone de instalar na barra de endereço.

No Chrome e no Edge, a janela de instalação mostra capturas do app (computador e celular).

Depois de aberto uma vez, o app funciona **sem internet**. Para enviar ao Google, a conexão volta a ser necessária.

## 🛡️ Segurança e privacidade

| Tema | Como o projeto trata |
|---|---|
| **Servidor** | Não existe. Nada é gravado fora do seu navegador e do Google. |
| **Segredos** | Nenhum no repositório. O Client ID é público por natureza; o CI bloqueia *client secret* e API key. |
| **Token OAuth** | Escopo mínimo `calendar.events`, só na memória da aba (nunca no `localStorage`), expira em cerca de 1 h; **Desconectar Google** revoga na hora. |
| **CSP** | `default-src 'none'`; scripts e estilos só do próprio site; terceiros apenas `accounts.google.com/gsi` e `www.googleapis.com`; `base-uri 'none'`, `form-action 'none'`, `object-src 'none'`, `upgrade-insecure-requests`. |
| **Código inline** | Zero. Nenhum `<script>` ou `<style>` inline, nenhum `style=""` ou `onclick=""`. O tema é aplicado antes da pintura por um arquivo externo (`theme.js`). |
| **Injeção** | Todo texto do usuário entra com `textContent`, nunca `innerHTML`. |
| **Links externos** | `noopener,noreferrer` e `Referrer-Policy: no-referrer`. |
| **Fontes** | Auto-hospedadas (SIL OFL 1.1): nenhuma requisição ao Google Fonts. |
| **Service worker** | Só mesma origem e só `GET`; nada do Google (API, login, tokens) é guardado; páginas, CSS e JavaScript pela rede primeiro e demais arquivos *stale-while-revalidate*; links com `?titulo=` não criam entradas novas; a 404 nunca substitui o app; cache versionado (`CACHE_VERSION`). |
| **Divulgação responsável** | [`SECURITY.md`](SECURITY.md) e [`/.well-known/security.txt`](https://salveai.gerivan.me/.well-known/security.txt) (RFC 9116). |
| **Privacidade (LGPD)** | [Política de Privacidade e Termos de Uso](https://salveai.gerivan.me/privacidade.html), com link no menu do site, e o mesmo texto em [`PRIVACIDADE-E-TERMOS.md`](PRIVACIDADE-E-TERMOS.md). |

> 🔏 **Política de Privacidade e Termos de Uso:** explica o que fica no seu navegador (tema e, se você pedir, fuso, conta e notificações), o que vai para o Google e quando, o uso opcional da Google Calendar API (escopo `calendar.events`, conforme a Política de Dados do Usuário dos Serviços de API do Google e seus requisitos de Uso Limitado), os seus direitos pela LGPD e as regras de uso. Leia em [salveai.gerivan.me/privacidade.html](https://salveai.gerivan.me/privacidade.html). Esse endereço também serve como link da política de privacidade na tela de consentimento OAuth do Google Cloud.

> ℹ️ O GitHub Pages não permite cabeçalhos HTTP próprios, por isso a CSP vai em `<meta>`.
> Diretivas que só funcionam como cabeçalho (`frame-ancestors`, por exemplo) exigiriam um proxy como o Cloudflare.

## 🗂️ Estrutura do repositório

```
salveai.gerivan.me/
├── .github/
│   ├── ISSUE_TEMPLATE/           # modelos de bug e de sugestão + config.yml
│   ├── dependabot.yml            # mantém as Actions atualizadas
│   └── workflows/
│       ├── ci.yml                # testes e verificações a cada push/PR
│       └── manual.yml            # “Verificar site no ar” (HTTPS, 404, TLS)
├── docs/                         # ← pasta publicada pelo GitHub Pages
│   ├── .well-known/
│   │   └── security.txt          # contato de segurança (RFC 9116)
│   ├── fonts/                    # Big Shoulders Display + Atkinson Hyperlegible (OFL)
│   ├── .nojekyll                 # publica sem Jekyll (necessário para .well-known)
│   ├── CNAME                     # salveai.gerivan.me
│   ├── index.html                # a página
│   ├── 404.html                  # “Essa folha já foi arrancada”
│   ├── privacidade.html          # Política de Privacidade e Termos de Uso (link no menu do site)
│   ├── privacidade.css           # estilos próprios da página de privacidade
│   ├── style.css                 # identidade visual (dia e noite)
│   ├── secoes.css                # seções abertas pelo menu (Como funciona, Recursos, Formatos...)
│   ├── theme.js                  # aplica o tema antes da primeira pintura
│   ├── config.js                 # Client ID opcional (modo API)
│   ├── core.js                   # lógica pura: fusos, RRULE, link, .ics, API
│   ├── app.js                    # formulário, notificações, login e envio
│   ├── ui.js                     # folhinha ao vivo, relógio, contagem regressiva, animação e tema
│   ├── sw.js                     # service worker (offline)
│   ├── site.webmanifest          # PWA: nome, ícones e atalhos
│   ├── favicon.svg / favicon.ico / favicon-96x96.png
│   ├── apple-touch-icon.png
│   ├── web-app-manifest-192x192.png / web-app-manifest-512x512.png
│   ├── og-image.png              # prévia para redes sociais (1200x630)
│   ├── screenshots/              # capturas usadas na janela de instalação do PWA
│   ├── robots.txt
│   └── sitemap.xml
├── src/
│   ├── icon.svg                  # arte-mestre do ícone
│   ├── build-icons.py            # gera todos os ícones a partir do icon.svg
│   └── og.html                   # arte da prévia social
├── tests/
│   └── core.test.js              # testes do núcleo (Node, sem dependências)
├── CHANGELOG.md
├── CONTRIBUTING.md
├── LICENSE
├── PRIVACIDADE-E-TERMOS.md      # Política de Privacidade e Termos de Uso (mesmo texto da página)
├── README.md
├── RELEASE.md
├── SECURITY.md
└── SALVEAICALCULATION.md
```

## 🚀 Publicação: GitHub Pages + domínio próprio

1. **Pages:** em **Settings → Pages → Build and deployment**, escolha **Deploy from a branch**, ramo **`main`**, pasta **`/docs`**.
2. **DNS (Porkbun):** crie um registro **CNAME** com host **`salveai`** apontando para **`gerivanc.github.io`**.
3. **Domínio:** em **Settings → Pages → Custom domain**, informe `salveai.gerivan.me`. Quando o certificado ficar pronto, marque **Enforce HTTPS**.
4. **Verificar:** em **Actions → Verificar site no ar → Run workflow**.

> Recomendado: verifique o domínio `gerivan.me` em **Settings (do perfil) → Pages → Verified domains**.
> Isso impede que outro repositório do GitHub assuma o subdomínio.

## 🧪 Desenvolvimento local e testes

```bash
# servir o site (o service worker e o login exigem http://localhost ou HTTPS)
python3 -m http.server 8765 -d docs
# abra http://localhost:8765

# testes do núcleo
node tests/core.test.js

# regerar ícones depois de editar src/icon.svg
python3 src/build-icons.py
```

Os testes cobrem: conversão de fuso com horário de verão (incluindo o “buraco” de 2018 em São Paulo),
virada de dia, mês, ano e bissexto, RRULE, dobra de linhas do `.ics`, corpo da API, validação de
convidados, conta Google e notificações.

## 🤖 Integração contínua

O workflow [`ci.yml`](.github/workflows/ci.yml) roda a cada push e pull request:

1. testes do núcleo;
2. sintaxe de todos os scripts;
3. `site.webmanifest` é JSON válido;
4. todo arquivo listado no cache offline existe;
5. a CSP está presente e não há `unsafe-inline`, `unsafe-eval` nem código inline;
6. o `config.js` não contém segredo.

## ⚠️ Limitações conhecidas

- O link de modelo do Google não define **notificações, cor, agenda de destino nem anexos**: ajuste na tela do Google ou use o modo API.
- Links com mais de cerca de **2.000 caracteres** podem ser cortados; o app avisa, e o `.ics` resolve.
- O link `action=TEMPLATE` é amplamente usado, mas **não é uma API documentada** pelo Google.
- No modo API em teste, só **usuários de teste** cadastrados conseguem entrar.

## 🗺️ Próximos passos

- [ ] Videochamada do Google Meet automática no modo API (`conferenceData`).
- [ ] Escolher a agenda de destino (além da principal) no modo API.
- [ ] Modelos salvos (“Plantão”, “Aula”, “Consulta”) além dos atalhos por endereço.
- [ ] Feriados nacionais em vermelho na folhinha, como nas folhinhas de verdade.
- [ ] Verificação do app no Google para uso público sem aviso.

## 📚 Documentação do projeto

| Arquivo | O que tem |
|---|---|
| [`RELEASE.md`](RELEASE.md) | Notas da versão atual, instalação local, uso e como publicar uma nova versão |
| [`CHANGELOG.md`](CHANGELOG.md) | Histórico de mudanças (Keep a Changelog + SemVer) |
| [`SALVEAICALCULATION.md`](SALVEAICALCULATION.md) | Metodologia de cálculo: fusos e horário de verão, RRULE, link do Google, `.ics`, notificações, API, relógio e folhinha |
| [`CONTRIBUTING.md`](CONTRIBUTING.md) | Como contribuir: ambiente, padrões de código, CSP, visual e testes |
| [`SECURITY.md`](SECURITY.md) | Como relatar vulnerabilidades e o modelo de segurança |
| [`PRIVACIDADE-E-TERMOS.md`](PRIVACIDADE-E-TERMOS.md) | Política de Privacidade e Termos de Uso (LGPD), também publicada em [salveai.gerivan.me/privacidade.html](https://salveai.gerivan.me/privacidade.html) |
| [Modelos de *issue*](https://github.com/gerivanc/salveai.gerivan.me/issues/new/choose) | Relato de bug e sugestão ou melhoria |

## 📝 Créditos e licença

- Código: [MIT](LICENSE) © 2026 **Gerivan Costa dos Santos**, [gerivan.me](https://gerivan.me).
- [Big Shoulders Display](https://fonts.google.com/specimen/Big+Shoulders+Display) e [Atkinson Hyperlegible](https://www.brailleinstitute.org/freefont/): SIL Open Font License 1.1 (licenças em [`docs/fonts/`](docs/fonts/)).
- Google Agenda e Google Calendar são marcas do Google LLC. Este projeto é independente e não tem vínculo com o Google.

<div align="center">

**Marcou? Salve aí.** 🗓️

</div>
