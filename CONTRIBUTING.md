# Contribuindo com o Salve aí na sua Agenda

Obrigado pelo interesse em contribuir com o **🗓️ Salve aí na sua Agenda**! Este guia explica como colaborar, seja corrigindo um bug, sugerindo um recurso ou melhorando a documentação. Toda ajuda é bem-vinda.

---

## 📌 Primeiros passos

1. **Leia a documentação**:
   - O [README.md](https://github.com/gerivanc/salveai.gerivan.me/blob/main/README.md) traz a visão geral do projeto.
   - O [SALVEAICALCULATION.md](https://github.com/gerivanc/salveai.gerivan.me/blob/main/SALVEAICALCULATION.md) mostra, por dentro, todos os cálculos: fusos, horário de verão, repetição, link do Google, `.ics`, notificações, relógio e folhinha.
   - O [RELEASE.md](https://github.com/gerivanc/salveai.gerivan.me/blob/main/RELEASE.md) descreve a versão atual, e o [CHANGELOG.md](https://github.com/gerivanc/salveai.gerivan.me/blob/main/CHANGELOG.md), o histórico.

2. **Prepare o ambiente**:
   - Clone o repositório:
     ```bash
     git clone https://github.com/gerivanc/salveai.gerivan.me.git
     cd salveai.gerivan.me
     ```
   - Você só precisa de **Node.js 18+** (testes) e **Python 3** (servidor local e geração de ícones). O site não tem dependências npm nem pip.
   - Sirva o site localmente (o service worker e o login do Google exigem `localhost` ou HTTPS):
     ```bash
     python3 -m http.server 8765 -d docs
     # abra http://localhost:8765/
     ```
   - Rode os testes do núcleo:
     ```bash
     node tests/core.test.js
     ```

3. **Siga os padrões de código**:
   - **HTML, CSS e JavaScript puros**, sem framework, sem bundler e sem dependências de terceiros.
   - **CSP estrita em todas as páginas**: nada de `<script>` ou `<style>` inline, nada de `style=""` ou `onclick=""`, nada de requisição a terceiros além do login do Google (`accounts.google.com/gsi`) e da Calendar API (`www.googleapis.com`). Código vai em `docs/*.js`, estilos em `docs/style.css`, fontes e ícones ficam no próprio site.
   - **Texto do usuário sempre com `textContent`**, nunca `innerHTML`.
   - **`docs/core.js` não toca na página**: ele só recebe o evento e devolve datas, RRULE, link, `.ics` e o corpo da API. Toda regra de cálculo nova entra ali, com teste em `tests/core.test.js`.
   - **Nenhum segredo no repositório**: o `docs/config.js` aceita só o Client ID OAuth, que é público. *Client secret*, API key e tokens nunca (o CI bloqueia).
   - Comentários de código em português ou inglês, curtos e só onde explicam o “porquê”.

4. **Diretrizes da versão web** (`docs/`):
   - A identidade visual é a **folhinha de parede**: parede amarela `#FFCF3A` (à noite `#0F1747`), tinta azul `#1B2A8C`, vermelho de domingo `#E3242B`, *Big Shoulders Display* nos títulos e números e *Atkinson Hyperlegible* nos textos. Reaproveite as classes existentes (`.block`, `.field`, `.chip`, `.btn`, `.switch`, `.fold`) em vez de criar estilos novos.
   - A sombra vermelha deslocada (efeito “fora de registro”) é exclusiva do botão principal e da folhinha.
   - A folhinha (`docs/ui.js`) é decorativa para leitores de tela (`aria-hidden`); a informação acessível fica em `#summary` e `#urlInfo`. Mantenha assim.
   - Respeite `prefers-reduced-motion`: animações novas precisam de versão parada.
   - Ao mudar qualquer arquivo publicado, **aumente `CACHE_VERSION` em `docs/sw.js`** (ex.: `salveai-v1.0.2`), senão o app instalado continua com a versão antiga. Arquivo novo que o app precisa offline entra em `REQUIRED_ASSETS` ou `OPTIONAL_ASSETS`.
   - Mudou o ícone? Edite `src/icon.svg` e rode `python3 src/build-icons.py`.

---

## 🤝 Como contribuir

1. **Faça um fork do repositório**:
   - No GitHub: [salveai.gerivan.me](https://github.com/gerivanc/salveai.gerivan.me/).
   - Clone o seu fork:
     ```bash
     git clone https://github.com/<seu-usuario>/salveai.gerivan.me.git
     ```

2. **Crie um ramo**:
   ```bash
   git checkout -b feature/nome-da-melhoria
   ```

3. **Faça as alterações**:
   - Cálculos e formatos em `docs/core.js`; formulário, notificações e login em `docs/app.js`; folhinha, relógio, animação e tema em `docs/ui.js`; visual em `docs/style.css`.
   - Documentação na raiz (`README.md`, `SALVEAICALCULATION.md` etc.).

4. **Teste as alterações**:
   - Rode `node tests/core.test.js` e adicione casos novos quando mudar uma regra de cálculo.
   - Teste no navegador: tema dia e noite, uma janela do tamanho de celular, teclado (Tab e <kbd>Ctrl</kbd> + <kbd>Enter</kbd>) e o console (sem erros e sem violação de CSP).
   - Confira os três jeitos de salvar: **Abrir no Google Agenda**, **Baixar .ics** e, se tiver um Client ID de teste, **Salvar com notificações**.
   - Teste offline: abra o site uma vez, desligue a internet e recarregue.

5. **Faça commit e push**:
   ```bash
   git commit -m "Adiciona: descreva a mudança"
   git push origin feature/nome-da-melhoria
   ```

6. **Abra um Pull Request**:
   - Em [salveai.gerivan.me](https://github.com/gerivanc/salveai.gerivan.me/), crie o pull request a partir do seu ramo.
   - Cite a *issue* relacionada (ex.: “Corrige #12”) e descreva o que mudou.
   - O CI (`.github/workflows/ci.yml`) precisa passar: testes, sintaxe, manifest, cache offline, CSP e ausência de segredos.

---

## 🐛 Relatando bugs

- Use o modelo [Relato de bug](https://github.com/gerivanc/salveai.gerivan.me/blob/main/.github/ISSUE_TEMPLATE/bug_report.md).
- Informe os passos, o resultado esperado, o navegador, o aparelho, se o app estava instalado e qual dos três jeitos de salvar você usou.

---

## 💡 Sugerindo recursos

- Use o modelo [Sugestão ou melhoria](https://github.com/gerivanc/salveai.gerivan.me/blob/main/.github/ISSUE_TEMPLATE/issue_template.md).
- Explique o caso de uso: que compromisso você queria marcar e o que faltou.

---

## 🔒 Vulnerabilidades de segurança

- Siga o [SECURITY.md](https://github.com/gerivanc/salveai.gerivan.me/blob/main/SECURITY.md) e relate de forma privada.
- Não divulgue a falha publicamente antes da correção.

---

## 📬 Contato

Dúvidas ou ajuda: [ask@gerivan.me](mailto:ask@gerivan.me).

Obrigado por ajudar a melhorar o **Salve aí na sua Agenda**! 🗓️🚀

---

#### Copyright © 2026 Gerivan Costa dos Santos
