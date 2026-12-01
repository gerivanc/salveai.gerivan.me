/*
 * Salve aí na sua Agenda · configuração opcional do modo "Salvar com notificações" (API do Google Agenda).
 *
 * O Client ID OAuth é PÚBLICO por natureza (aparece em qualquer app web que use
 * login do Google): não é segredo. NUNCA coloque aqui um "client secret" ou API key.
 * A segurança vem das "Origens JavaScript autorizadas" configuradas no Google Cloud.
 *
 * Deixe vazio para usar só o modo por link (sem login).
 * Passo a passo no README, seção "Ativar o Salvar com notificações".
 */
window.AGENDA_CONFIG = {
  googleClientId: '' // ex.: '1234567890-abc123.apps.googleusercontent.com'
};
