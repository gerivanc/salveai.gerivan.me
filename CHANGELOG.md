# Changelog

[![Keep a Changelog](https://img.shields.io/badge/Keep%20a%20Changelog-1.0.0-orange)](https://keepachangelog.com/pt-BR/1.0.0/)
[![Semantic Versioning](https://img.shields.io/badge/Semantic%20Versioning-2.0.0-blue)](https://semver.org/lang/pt-BR/spec/v2.0.0.html)

Todas as mudanças relevantes do 🗓️ **Salve aí na sua Agenda** ficam registradas neste arquivo. O projeto segue o padrão [Keep a Changelog](https://keepachangelog.com/pt-BR/1.0.0/), que organiza cada versão em blocos legíveis (o que foi adicionado, alterado, corrigido ou removido), e o [Versionamento Semântico](https://semver.org/lang/pt-BR/spec/v2.0.0.html) (SemVer), no formato MAJOR.MINOR.PATCH: versão maior para mudanças que quebram compatibilidade, menor para recursos novos e patch para correções. A versão do app é a mesma do cache do service worker (`CACHE_VERSION` em `docs/sw.js`, ex.: `salveai-v1.0.0`).

---

## [Unreleased]

Sem mudanças pendentes.

---

## [1.0.3] - 2026-12-22

Menu do topo no modelo do ZapDirect, seções com as informações do projeto, rodapé enxuto e a Política de Privacidade e Termos de Uso. O cache passa a ser `salveai-v1.0.3` (o `salveai-v1.0.2` foi uma etapa intermediária do mesmo dia), então o app instalado se atualiza sozinho na próxima abertura com internet.

### Added
- **Política de Privacidade e Termos de Uso** em [`docs/privacidade.html`](https://salveai.gerivan.me/privacidade.html), página própria na identidade visual da folhinha (tema dia e noite, resumo “Em 30 segundos” no cartão vermelho, sumário e 14 seções). Explica o que fica no navegador (`salveai:theme` e, só com “Lembrar”, `salveai:prefs`), o cache offline, o que vai para o Google pelo link e pela Calendar API, o escopo `calendar.events`, a conformidade com a Política de Dados do Usuário dos Serviços de API do Google (Uso Limitado), os direitos pela LGPD, as regras de uso e o foro.
- **`docs/privacidade.css`**: estilos da página nova, que reaproveita o `style.css` e o `theme.js`; CSP própria, sem código inline.
- **Menu no topo** da página principal, no mesmo modelo do ZapDirect e com as cores da folhinha: Demonstração, Como funciona, Recursos, Formatos, Documentação, Dúvidas, Privacidade e Termos e **Ver no GitHub**. Em telas de até 1200 px vira o botão ☰.
- **Seções novas** abaixo do formulário, abertas pelo menu: Como funciona, Recursos, Formatos, Documentação e Dúvidas (`docs/secoes.css`).
- **`PRIVACIDADE-E-TERMOS.md`** na raiz, com o mesmo texto da página.
- A página de privacidade no **`docs/sitemap.xml`**.
- No README, a linha **Privacidade (LGPD)** na tabela de segurança, um resumo da política, os arquivos novos na árvore e na tabela de documentação.

### Fixed
- **Página nova com estilo antigo**: o `docs/sw.js` entregava primeiro o CSS e o JavaScript guardados, então a primeira visita depois de uma atualização podia aparecer desalinhada. Agora esses arquivos vêm da rede primeiro, e o cache fica para quando não há internet.
- **Rolagem lateral na `docs/privacidade.html`** em telas de 320 px ou com zoom alto.

### Changed
- **Rodapé único**: `docs/index.html` usa o mesmo rodapé de três linhas de `docs/privacidade.html`. A Política de Privacidade passa a ter link no menu do topo; os canais de segurança e de relato de problemas continuam na seção Contato da política.
- Cabeçalho de `docs/privacidade.html` na mesma barra fixa, com o botão de voltar.
- Documento de metodologia de cálculo com o nome definitivo **`SALVEAICALCULATION.md`**, no mesmo padrão do `DNAPASSCALCULATION.md`, e título “Metodologia de cálculo do Salve aí”; README, `CONTRIBUTING.md`, `RELEASE.md` e o modelo de sugestão passam a apontar para ele.

---

## [1.0.1] - 2026-12-08

Versão de correção (*patch*): ajustes feitos depois do lançamento, correções no service worker e a documentação completa do projeto. O cache passa a ser `salveai-v1.0.1`, então o app instalado se atualiza sozinho na próxima abertura com internet.

### Added
- **`CONTRIBUTING.md`**: como preparar o ambiente (Node.js e Python, sem dependências), padrões de código, regras da CSP estrita, diretrizes visuais da folhinha, versionamento do cache offline, testes e fluxo de pull request.
- **`CHANGELOG.md`**: este histórico, incluindo as etapas de pré-lançamento.
- **`RELEASE.md`**: notas da versão 1.0.1, com requisitos, instalação local, uso, atalhos por endereço e instalação como app.
- **`SALVEAICALCULATION.md`**: a metodologia de todos os cálculos do app, com exemplos gerados pelo próprio `docs/core.js`: conversão de fuso para UTC com horário de verão, fim exclusivo de dia inteiro, duração, RRULE, link do Google Agenda, `.ics` (RFC 5545), notificações, corpo da Calendar API, contagem regressiva, dia relativo, fase da lua e dias até o fim do ano.
- **Modelos de *issue*** em `.github/ISSUE_TEMPLATE/`: `bug_report.md` (relato de bug), `issue_template.md` (sugestão ou melhoria) e `config.yml` (desativa *issue* em branco e aponta segurança para o relato privado).

### Fixed
- **Service worker servia HTML no lugar de script ou estilo**: offline, quando um arquivo `.js`, `.css` ou imagem não estava no cache, o `docs/sw.js` devolvia a `index.html` no lugar dele. Agora devolve um erro de rede, como esperado; só navegações (páginas) usam o app guardado como reserva.
- **`CLEAR_CACHE` apagava caches de outros projetos** do mesmo domínio: agora remove só os caches com o prefixo `salveai-` e mantém o service worker ativo até terminar (`event.waitUntil`).

### Changed
- **CI**: volta a conferir o formato de `CACHE_VERSION` (`salveai-vX.Y.Z`), além dos arquivos do cache offline.
- **`SECURITY.md`** reescrito no padrão dos demais projetos: contato [ask@gerivan.me](mailto:ask@gerivan.me) além do relato privado do GitHub, confirmação em até 48 horas, tabela de versões suportadas, escopo, modelo de segurança, boas práticas para quem usa e endurecimento da versão web.
- **Service worker reescrito** (`docs/sw.js`) no padrão do DOMAIN X-RAY: cabeçalho com versão e notas de segurança, `CACHE_VERSION` e `CACHE_PREFIX`, arquivos divididos em `REQUIRED_ASSETS` (a instalação falha sem eles) e `OPTIONAL_ASSETS` (guardados um a um), páginas pela rede primeiro (*network-first*) e demais arquivos *stale-while-revalidate*. O app fica guardado uma única vez em `./`: atalhos com `?titulo=` não criam entradas novas e a `404.html` nunca substitui o app. Registro no console das falhas de cache e mensagens `SKIP_WAITING` e `CLEAR_CACHE` vindas da página.
- **CI** (`.github/workflows/ci.yml`): `actions/checkout@v7`, tempo limite de 10 minutos, verificação de sintaxe que falha se não houver scripts, conferência das listas `REQUIRED_ASSETS` e `OPTIONAL_ASSETS` do service worker e detecção de mais padrões de segredo (AWS, GitHub, OpenAI) no `docs/config.js`.
- **Verificação do site no ar** (`.github/workflows/manual.yml`): valida que o endereço começa com `https://`, tempo limite por requisição, falha se algum arquivo vier vazio e falha quando o certificado TLS vence em menos de 15 dias.
- **Dependabot** (`.github/dependabot.yml`): verificação semanal às segundas, 9h (horário de Cuiabá), rótulos `dependencies` e `security`, revisão por `gerivanc` e agrupamento das atualizações menores das Actions.
- **Testes** (`tests/core.test.js`): `'use strict'`, verificação de que `core.js` expõe `AgendaCore` e organização em blocos mais legíveis.

---

## [1.0.0] - 2026-12-01

Primeira versão pública, no ar em [salveai.gerivan.me](https://salveai.gerivan.me/) (GitHub Pages a partir de `/docs`, domínio próprio com HTTPS).

### Added
- **Folhinha de parede ao vivo**: o dia gigante (vermelho aos domingos), o mês, o dia da semana, o aviso relativo (“hoje”, “amanhã”, “daqui a 6 dias”), o horário, o título, o local, as etiquetas de notificação, repetição e convidados, a fase da lua e quantos dias faltam para o fim do ano.
- **Cartão “ao vivo” no topo da folhinha**: a data de hoje por extenso, um relógio que avança segundo a segundo e a contagem regressiva até o compromisso (“Começa em …”, “Acontecendo agora”, “Esse horário já passou”). O relógio pausa com a aba em segundo plano.
- **Folha arrancada**: ao salvar, a folha cai e aparece o carimbo “Salvo aí!” (“Só salvar lá!” no modo link, “Baixado!” no `.ics`); com `prefers-reduced-motion`, só o carimbo, parado.
- **Três jeitos de salvar**: **Abrir no Google Agenda** (link `action=TEMPLATE`, sem login), **Salvar com notificações** (Google Calendar API com login OAuth no navegador, opcional via `docs/config.js`) e **Baixar .ics** (RFC 5545).
- **Quadro “Me avisa quando?”**: até 5 notificações por evento, no app ou por e-mail, de 0 minutos a 4 semanas antes, com atalhos prontos e a opção de usar o padrão da agenda.
- **Formulário completo**: dia inteiro ou com horário (inclusive vários dias), durações rápidas de 15 min a 4 h que se mantêm ao mudar o início, fuso horário com busca, local, descrição, repetição (diária, semanal com dias da semana, mensal, anual; termina por número de vezes ou por data), convidados e conta Google.
- **Atalhos por endereço**: `?titulo=`, `?local=`, `?descricao=`, `?hora=` e `?duracao=`.
- **Copiar link**, atalho <kbd>Ctrl</kbd> + <kbd>Enter</kbd> e opção de lembrar fuso, conta e notificações no navegador.
- **Tema dia e noite**, automático pelo sistema ou pelo botão, aplicado antes da primeira pintura (`docs/theme.js`).
- **PWA**: `site.webmanifest` com ícones, ícone *maskable*, 2 atalhos e capturas de tela (computador e celular) para a janela de instalação; service worker com cache offline.
- **Identidade visual** própria: ícone de folhinha com visto, prévia social `og-image.png` (1200×630), fontes *Big Shoulders Display* e *Atkinson Hyperlegible* auto-hospedadas (SIL OFL 1.1) e página `404.html` (“Essa folha já foi arrancada”).
- `robots.txt`, `sitemap.xml`, `.well-known/security.txt` (RFC 9116), `SECURITY.md` e `.gitignore`.
- **CI** com testes do núcleo, sintaxe, manifest, cache offline, CSP e segredos; workflow manual “Verificar site no ar”; Dependabot para as Actions.
- `src/icon.svg` e `src/build-icons.py` (gera todos os ícones) e `src/og.html` (arte da prévia social).

### Security
- Content-Security-Policy estrita em todas as páginas (`default-src 'none'`, sem código inline), terceiros apenas para o login do Google e a Calendar API.
- Token OAuth com escopo mínimo `calendar.events`, guardado só na memória da aba e revogável em “Desconectar Google”.
- Nenhum analytics, cookie ou CDN; texto do usuário sempre via `textContent`.

---

## Pré-lançamento (versões não publicadas) - 2026-11-30

Etapas de desenvolvimento antes da primeira versão pública. Nenhuma delas chegou a ser publicada.

### [0.4.0] - Relógio ao vivo e PWA completo
- Cartão vermelho ampliado com data de hoje, relógio e contagem regressiva.
- Capturas de tela no manifest, manifest e cor de tema na `404.html`, `404.html` no cache offline.

### [0.3.0] - Nasce o “Salve aí na sua Agenda”
- Projeto renomeado de “Agenda Rápida” para **Salve aí na sua Agenda** e reorganizado no modelo do repositório `mta-sts.gerivan.me` (site em `docs/`, `CNAME`, `.nojekyll`).
- Novo visual da folhinha de parede, fontes auto-hospedadas, novos ícones, `404.html`, `security.txt`, workflows e README completo.
- **Fixed**: o fuso escolhido na lista era ignorado (o evento ia sempre com o fuso do aparelho); o botão “Salvar com notificações” ficava travado depois de um login cancelado; `parseGuests()` aceitava valores que não eram texto.

### [0.2.0] - Notificações
- Quadro de notificações (app e e-mail) e modo **Salvar com notificações** pela Google Calendar API, com login OAuth no navegador.

### [0.1.0] - “Agenda Rápida”
- Formulário que abre o Google Agenda com o evento preenchido, arquivo `.ics`, copiar link, repetição, fuso horário, PWA instalável e CSP estrita.

---

#### Copyright © 2026 Gerivan Costa dos Santos
