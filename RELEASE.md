# Salve aí na sua Agenda v1.0.3

**Data da versão:** 22 de dezembro de 2026

Publicado em 	2026/12/01

Última atualização 	2026/12/22

App web 	[Salve aí na sua Agenda](https://salveai.gerivan.me/)

Publicado por 	[gerivanc](https://github.com/gerivanc/)

Contato 	[ask@gerivan.me](mailto:ask@gerivan.me)

Changelog 	[CHANGELOG.md](https://github.com/gerivanc/salveai.gerivan.me/blob/main/CHANGELOG.md)

Notas da versão 	[RELEASE.md](https://github.com/gerivanc/salveai.gerivan.me/blob/main/RELEASE.md)

Cálculos 	[SALVEAICALCULATION.md](https://github.com/gerivanc/salveai.gerivan.me/blob/main/SALVEAICALCULATION.md)

Relatar problemas 	[Abrir uma *issue*](https://github.com/gerivanc/salveai.gerivan.me/issues/new/choose)

---

## 📋 Visão geral

O **🗓️ Salve aí na sua Agenda** v1.0.3 está no ar! Esta versão traz o menu do topo com as informações do projeto, um rodapé mais enxuto e a Política de Privacidade e Termos de Uso, sobre a base da v1.0.0, a primeira versão pública de um app web gratuito que leva o compromisso do “marca aí” ao **Google Agenda** em segundos. Você preenche o que, quando, onde e como quer ser avisado; uma **folhinha de parede** mostra o evento ao vivo, com relógio e contagem regressiva; e um clique leva tudo para a sua agenda.

Sem cadastro, sem servidor e sem rastreamento: HTML, CSS e JavaScript puros no GitHub Pages, com CSP estrita, funcionando offline e instalável no celular e no computador.

---

## 🆕 Nesta versão (1.0.3)

- **Menu no topo**, em desktop e mobile: Demonstração, Como funciona, Recursos, Formatos, Documentação, Dúvidas, Privacidade e Termos e Ver no GitHub. Em telas de até 1200 px, os itens ficam no botão ☰.
- **Seções novas** na página principal, abaixo do formulário: Como funciona, Recursos, Formatos, Documentação e Dúvidas.
- **Rodapé enxuto**, igual na página principal e na de privacidade.
- **[Política de Privacidade e Termos de Uso](https://salveai.gerivan.me/privacidade.html)**: o que fica no navegador, o que vai para o Google, os direitos pela LGPD e as regras de uso.
- **Correção na atualização**: o CSS e o JavaScript agora vêm da rede primeiro, para uma página nova não abrir com estilo antigo. Sem internet, o app continua abrindo pelo cache.
- **Correção na página de privacidade**: fim da rolagem lateral em telas de 320 px ou com zoom alto.

---

## 🩹 Na versão anterior (1.0.1)

- **Correção offline**: quando um script, estilo ou imagem não está no cache, o service worker agora devolve erro de rede em vez de entregar a página `index.html` no lugar do arquivo.
- **Correção no `CLEAR_CACHE`**: limpa só os caches do Salve aí (`salveai-`), sem tocar nos de outros projetos do mesmo domínio.
- **CI** volta a conferir o formato de `CACHE_VERSION`.
- **Documentação**: `SECURITY.md` reescrito, `CONTRIBUTING.md`, `CHANGELOG.md`, `RELEASE.md`, `SALVEAICALCULATION.md` e modelos de *issue*.

---

## ✨ Recursos (desde a 1.0.0)

- **Folhinha de parede ao vivo**: dia gigante (vermelho aos domingos), mês, dia da semana, aviso relativo (“hoje”, “amanhã”, “daqui a 6 dias”), horário, título, local, etiquetas de notificação, fase da lua e dias até o fim do ano.
- **Cartão ao vivo**: data de hoje, relógio segundo a segundo e contagem regressiva até o compromisso.
- **Folha arrancada** com o carimbo “Salvo aí!” ao salvar (parada para quem prefere menos movimento).
- **Três jeitos de salvar**: **Abrir no Google Agenda** (sem login), **Salvar com notificações** (Google Calendar API, opcional) e **Baixar .ics** (qualquer agenda).
- **Notificações no app e por e-mail**: até 5 por evento, de 0 minutos a 4 semanas antes, com atalhos prontos.
- **Repetição** diária, semanal (com dias da semana), mensal ou anual, terminando por número de vezes ou por data.
- **Fuso horário** com busca e conversão correta para UTC, inclusive com horário de verão.
- **Atalhos por endereço** (`?titulo=`, `?local=`, `?descricao=`, `?hora=`, `?duracao=`) para compromissos que se repetem.
- **Tema dia e noite**, **PWA** instalável com capturas de tela, atalhos no ícone e funcionamento offline.
- **Segurança**: CSP estrita sem código inline, token OAuth só na memória da aba, fontes auto-hospedadas, `security.txt` e CI que bloqueia segredos.

- **Service worker** no padrão do DOMAIN X-RAY (arquivos obrigatórios e opcionais, *network-first* para páginas, CSS e JavaScript e *stale-while-revalidate* para os demais), com CI, verificação do site no ar e Dependabot reforçados.

---

# 📋 Requisitos

**Para usar:** só um navegador atualizado (Chrome, Edge, Firefox, Safari ou Samsung Internet), no computador ou no celular. Para o modo **Salvar com notificações**, uma conta Google.

**Para desenvolver:** Git, Python 3 e Node.js 18 ou mais recente. Não há dependências npm nem pip.

```bash
sudo apt update
sudo apt install git python3 nodejs
```

Depois de instalar, confira as versões:

```bash
git --version
python3 --version
node --version
```

---

# 💾 Instalação local

Clone o repositório e sirva a pasta `docs/`:

```bash
git clone https://github.com/gerivanc/salveai.gerivan.me.git
cd salveai.gerivan.me
python3 -m http.server 8765 -d docs
```

Abra <http://localhost:8765/>. O service worker e o login do Google só funcionam em `localhost` ou HTTPS.

Rode os testes do núcleo:

```bash
node tests/core.test.js
```

Saída esperada (última linha):

```
✅ Todos os testes passaram
```

---

# 🛠 Como usar

### Jeito 1. Abrir no Google Agenda (sem login)

1. Acesse [salveai.gerivan.me](https://salveai.gerivan.me/).
2. Preencha **O que vai ser?**, **Quando?** e, se quiser, local, descrição e repetição.
3. Confira na folhinha o dia da semana e o horário.
4. Clique em **Abrir no Google Agenda** (ou <kbd>Ctrl</kbd> + <kbd>Enter</kbd>).
5. Na tela do Google, ajuste as notificações se precisar e clique em **Salvar**.

### Jeito 2. Salvar com notificações (Google Calendar API)

Disponível quando o Client ID OAuth está configurado em `docs/config.js` (passo a passo no [README](https://github.com/gerivanc/salveai.gerivan.me#-ativar-o-salvar-com-notificações)).

1. Escolha as notificações em **Me avisa quando?** (ex.: app 10 min e e-mail 1 dia).
2. Clique em **Salvar com notificações** e autorize a conta Google na janela do Google.
3. O evento é criado já com as notificações e o app mostra o link para abri-lo.
4. Ao terminar, clique em **Desconectar Google**.

### Jeito 3. Baixar .ics

Clique em **Baixar .ics** para levar o evento, com os alarmes, para Outlook, Apple Calendar, Thunderbird ou para enviar a alguém.

### Atalhos por endereço

Salve como favorito ou atalho na tela inicial:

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

> 🔐 **Dica**: o atalho só preenche o formulário, nunca salva sozinho. Confira o título e o local antes de salvar um link recebido de outra pessoa.

### Instalar como app

- **Android (Chrome):** menu ⋮ → **Instalar app** ou **Adicionar à tela inicial**.
- **iPhone/iPad (Safari):** Compartilhar → **Adicionar à Tela de Início**.
- **Windows, macOS, Linux (Chrome/Edge):** ícone de instalar na barra de endereço.

O app instalado se atualiza sozinho na próxima vez em que é aberto com internet.

---

# 🚀 Publicando uma nova versão

1. Registre as mudanças no [CHANGELOG.md](https://github.com/gerivanc/salveai.gerivan.me/blob/main/CHANGELOG.md), movendo o bloco `[Unreleased]` para a nova versão com a data.
2. Aumente `CACHE_VERSION` em `docs/sw.js` (ex.: `salveai-v1.0.4`).
3. Atualize este `RELEASE.md` e, se mudar algum cálculo, o [SALVEAICALCULATION.md](https://github.com/gerivanc/salveai.gerivan.me/blob/main/SALVEAICALCULATION.md).
4. Rode `node tests/core.test.js`, envie para `main` e confira as Actions (CI e *pages-build-deployment*) verdes.
5. Crie a Release no GitHub com a tag `vX.Y.Z` e rode **Actions → Verificar site no ar**.

---

## 📬 Feedback

Ajude a melhorar o projeto abrindo uma *issue* pelos [modelos disponíveis](https://github.com/gerivanc/salveai.gerivan.me/issues/new/choose) ou escrevendo para [ask@gerivan.me](mailto:ask@gerivan.me).

Obrigado por usar o **Salve aí na sua Agenda**! Marcou? Salve aí. 🗓️

---

#### Copyright © 2026 Gerivan Costa dos Santos
