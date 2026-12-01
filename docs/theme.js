/* Salve aí — aplica o tema (dia/noite) antes da primeira pintura, sem piscar.
   Arquivo externo porque a CSP não permite script inline. */
(function () {
  'use strict';
  var t = null;
  try { t = localStorage.getItem('salveai:theme'); } catch (e) { /* sem armazenamento */ }
  if (t !== 'dia' && t !== 'noite') {
    t = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'noite' : 'dia';
  }
  document.documentElement.setAttribute('data-theme', t);
})();
