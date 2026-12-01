# Política de segurança · Salve aí na sua Agenda

## Versões suportadas

Só a versão publicada em <https://salveai.gerivan.me> (ramo `main`) recebe correções.

## Como relatar uma vulnerabilidade

Use o **relato privado de vulnerabilidades** do GitHub:
<https://github.com/gerivanc/salveai.gerivan.me/security/advisories/new>

Não abra *issue* pública para falhas de segurança. Inclua, se possível:

- o que acontece e qual o impacto (ex.: XSS, vazamento de token, bypass de CSP);
- passos para reproduzir, navegador e versão;
- prova de conceito mínima, sem dados reais de terceiros.

Prazo de primeira resposta: até 7 dias. Correções críticas são priorizadas e creditadas a quem relatou, se desejar.

## O que está no escopo

- `docs/` (o site publicado) e os workflows em `.github/`.
- Injeção de conteúdo, falhas na CSP, uso indevido do token OAuth, service worker servindo conteúdo errado.

## Fora do escopo

- Ausência de cabeçalhos que o GitHub Pages não permite configurar (ex.: `frame-ancestors`, HSTS próprio).
- Ataques que exigem acesso físico ou um navegador já comprometido.
- O comportamento do próprio Google Agenda e do login do Google.

## Modelo de segurança, em resumo

| Tema | Como o projeto trata |
|---|---|
| Servidor | Não existe. Site estático no GitHub Pages; nada é gravado fora do seu navegador e do Google. |
| Segredos | Nenhum. O Client ID OAuth é público por natureza; *client secret* e API key nunca entram no repositório (o CI bloqueia). |
| Token OAuth | Escopo mínimo `calendar.events`; fica só na memória da aba, expira em ~1 h e pode ser revogado no botão “Desconectar Google”. |
| CSP | `default-src 'none'`, sem `unsafe-inline`/`unsafe-eval`, terceiros só `accounts.google.com/gsi` e `www.googleapis.com`. |
| Saída de dados | Texto do usuário inserido com `textContent` (nunca `innerHTML`); abas externas com `noopener,noreferrer`; `Referrer-Policy: no-referrer`. |
| Armazenamento local | Opcional e mínimo: tema e, se você marcar “Lembrar”, fuso, conta e notificações. |

Também publicado em [`/.well-known/security.txt`](https://salveai.gerivan.me/.well-known/security.txt) (RFC 9116).
