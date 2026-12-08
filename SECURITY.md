# Política de segurança · Salve aí na sua Agenda

Levamos a segurança a sério no **🗓️ Salve aí na sua Agenda**. Este documento explica como relatar vulnerabilidades, quais versões recebem correções e como o projeto protege quem usa o app.

---

## 🔒 Como relatar uma vulnerabilidade

Se você encontrou uma vulnerabilidade no **Salve aí na sua Agenda**, relate de forma privada, para uma divulgação responsável. **Não abra *issue* pública** para assuntos de segurança.

- **Como relatar**:
  - Abra um [relato privado de vulnerabilidade](https://github.com/gerivanc/salveai.gerivan.me/security/advisories/new) no GitHub (preferencial) ou escreva para [ask@gerivan.me](mailto:ask@gerivan.me).
  - No e-mail, use o assunto: `[Vulnerabilidade de Segurança] Salve aí na sua Agenda`.
  - Descreva o que acontece e o impacto (ex.: XSS, vazamento de token, *bypass* de CSP, service worker servindo conteúdo errado).
  - Inclua os passos para reproduzir, o navegador e a versão, e se o app estava instalado (PWA) ou aberto numa aba.
  - Se possível, envie uma prova de conceito mínima, **sem dados reais de terceiros** e sem tokens de acesso.

- **O que esperar**:
  - Confirmação de recebimento em até **48 horas**.
  - Atualizações sobre a investigação e a correção.
  - Se a falha for confirmada, a correção é publicada o quanto antes, com nova versão do cache do service worker para que o app instalado se atualize.
  - Crédito a quem relatou (se desejar) nas notas da versão e no [CHANGELOG.md](https://github.com/gerivanc/salveai.gerivan.me/blob/main/CHANGELOG.md).

---

## 🛡️ Versões suportadas

| Versão | Suportada          | Fim do suporte              |
|--------|--------------------|-----------------------------|
| 1.0.1  | :white_check_mark: | A definir (est. dezembro de 2027) |
| 1.0.0  | :warning:          | Atualize para 1.0.1 (correção do service worker offline) |
| < 1.0  | :x:                | Protótipos “Agenda Rápida”, nunca publicados |

O site em [salveai.gerivan.me](https://salveai.gerivan.me/) sempre serve a versão mais recente do ramo `main`. O app instalado (PWA) se atualiza sozinho na próxima vez em que é aberto com internet.

---

## 🎯 Escopo

**Dentro do escopo**
- `docs/` (o site publicado) e os workflows em `.github/`.
- Injeção de conteúdo, falhas na CSP, uso indevido do token OAuth, vazamento de dados para terceiros.
- Service worker servindo arquivo errado, conteúdo desatualizado de forma persistente ou cache que cresce sem limite.

**Fora do escopo**
- Ausência de cabeçalhos que o GitHub Pages não permite configurar (ex.: `frame-ancestors`, HSTS próprio).
- Ataques que exigem acesso físico ao aparelho ou um navegador já comprometido.
- O comportamento do próprio Google Agenda, da Google Calendar API e do login do Google.

---

## 🧭 Modelo de segurança, em resumo

| Tema | Como o projeto trata |
|---|---|
| **Servidor** | Não existe. Site estático no GitHub Pages; nada é gravado fora do seu navegador e do Google. |
| **Segredos** | Nenhum. O Client ID OAuth é público por natureza; *client secret*, API keys e tokens nunca entram no repositório (o CI bloqueia padrões conhecidos). |
| **Token OAuth** | Escopo mínimo `calendar.events`; fica só na memória da aba (nunca no `localStorage`), expira em cerca de 1 h e é revogado no botão “Desconectar Google”. |
| **CSP** | `default-src 'none'`, sem `unsafe-inline` nem `unsafe-eval`; terceiros apenas `accounts.google.com/gsi` (login) e `www.googleapis.com` (API). |
| **Código inline** | Zero. Nenhum `<script>` ou `<style>` inline, nenhum `style=""` ou `onclick=""`. |
| **Saída de dados** | Texto do usuário inserido com `textContent` (nunca `innerHTML`); abas externas com `noopener,noreferrer`; `Referrer-Policy: no-referrer`. |
| **Service worker** | Só mesma origem e só `GET`; nada do Google (API, login, tokens) é guardado; links com `?titulo=` não criam entradas novas; cache versionado (`CACHE_VERSION`). |
| **Armazenamento local** | Opcional e mínimo: tema e, se você marcar “Lembrar”, fuso, conta e notificações. |
| **Fontes** | Auto-hospedadas (SIL OFL 1.1): nenhuma requisição ao Google Fonts. |

---

## 📊 Boas práticas para quem usa

- Use o modo **“Abrir no Google Agenda”** se não quiser conectar a conta: ele não pede login nem permissão nenhuma.
- No modo **“Salvar com notificações”**, clique em **“Desconectar Google”** ao terminar, principalmente em computador compartilhado.
- Revise periodicamente os apps com acesso à sua conta em <https://myaccount.google.com/permissions>.
- Ative a verificação em duas etapas (2FA) na sua conta Google, de preferência com chave de segurança FIDO2/passkey.
- Ao receber um link de atalho (`?titulo=...`), confira o título e o local antes de salvar: o atalho só preenche o formulário, nunca salva sozinho.

---

## 🌐 Endurecimento da versão web

- **Content-Security-Policy estrita** em todas as páginas, em `<meta>` (o GitHub Pages não permite cabeçalhos próprios).
- **Sem rastreamento**: nenhum analytics, nenhum cookie, nenhuma CDN.
- **Arquivo de contato de segurança**: [`/.well-known/security.txt`](https://salveai.gerivan.me/.well-known/security.txt) (RFC 9116), apontando para esta política.
- **CI de segurança** a cada push: CSP sem código inline, nenhum segredo no `docs/config.js` e todos os arquivos do cache offline presentes.

---

## 📬 Contato

Dúvidas ou ajuda: [ask@gerivan.me](mailto:ask@gerivan.me).

Obrigado por ajudar a manter o **Salve aí na sua Agenda** seguro! 🗓️🔒

---

#### Copyright © 2026 Gerivan Costa dos Santos
