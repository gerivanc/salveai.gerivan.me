<div align="center">

<img src="docs/favicon.svg" alt="" width="72" height="72">

# Política de Privacidade e Termos de Uso

**Salve aí na sua Agenda** · Versão 1.0 · Última atualização: 11 de dezembro de 2026

[![Página no site](https://img.shields.io/badge/ler%20no%20site-salveai.gerivan.me%2Fprivacidade-FFCF3A?style=for-the-badge&labelColor=1B2A8C)](https://salveai.gerivan.me/privacidade.html)

</div>

---

> Este arquivo tem o mesmo texto da página [salveai.gerivan.me/privacidade.html](https://salveai.gerivan.me/privacidade.html) (arquivo [`docs/privacidade.html`](docs/privacidade.html)). Ao mudar um, atualize o outro.

## 📌 Em 30 segundos

- O que você digita **fica no seu navegador** e só vai para o **Google** quando você clica para salvar.
- **Não há cadastro, cookies, anúncios nem estatísticas de acesso.** O autor não recebe nada do que você digita.
- No aparelho ficam só o **tema** e, se você marcar “Lembrar”, o **fuso, a conta e as notificações**. Nunca o título, o local ou a descrição.
- O acesso à sua conta Google é **opcional**, serve só para criar o evento e pode ser revogado a qualquer momento.
- Use o Salve aí para organizar compromissos, nunca para spam ou convites indesejados.

## 📑 Nesta página

1. [Quem responde pelo Salve aí](#01-quem-responde-pelo-salve-aí)
2. [Leis que se aplicam](#02-leis-que-se-aplicam)
3. [O que acontece com o que você digita](#03-o-que-acontece-com-o-que-você-digita)
4. [O que o Salve aí não coleta](#04-o-que-o-salve-aí-não-coleta)
5. [Hospedagem, Google e outros serviços](#05-hospedagem-google-e-outros-serviços)
6. [Seus direitos (LGPD)](#06-seus-direitos-lgpd)
7. [Crianças e adolescentes](#07-crianças-e-adolescentes)
8. [Segurança](#08-segurança)
9. [Regras de uso](#09-regras-de-uso)
10. [Código aberto e marcas](#10-código-aberto-e-marcas)
11. [Garantias e responsabilidade](#11-garantias-e-responsabilidade)
12. [Mudanças, disponibilidade e encerramento](#12-mudanças-disponibilidade-e-encerramento)
13. [Contato](#13-contato)
14. [Legislação e foro](#14-legislação-e-foro)

---

## 01. Quem responde pelo Salve aí

O **Salve aí na sua Agenda** é um projeto independente e de código aberto, mantido por **Gerivan Costa dos Santos**, pessoa física, no Brasil. O site fica em [salveai.gerivan.me](https://salveai.gerivan.me/) e todo o código pode ser lido em [github.com/gerivanc/salveai.gerivan.me](https://github.com/gerivanc/salveai.gerivan.me).

Este documento reúne, num só lugar, a **Política de Privacidade** (o que acontece com as informações) e os **Termos de Uso** (as regras para usar o site). Ao usar o Salve aí, você declara que leu e aceita o que está aqui. Se não concordar, basta não usar o site.

## 02. Leis que se aplicam

Este documento segue a legislação brasileira, principalmente a **Lei Geral de Proteção de Dados** (LGPD, Lei nº 13.709/2018), o **Marco Civil da Internet** (Lei nº 12.965/2014) e, quando couber, o **Código de Defesa do Consumidor** (Lei nº 8.078/1990).

O Salve aí foi construído com a ideia de **privacidade desde a concepção**: não existe servidor do projeto, então não existe banco de dados para guardar o que você digita.

## 03. O que acontece com o que você digita

Para montar o evento, o Salve aí usa apenas o que você preenche no formulário:

- **O compromisso:** título, data, horário, fuso horário, local, descrição e repetição;
- **As notificações** que você escolher (no app ou por e-mail, e com quanta antecedência);
- **Os e-mails de convidados**, se você incluir algum;
- **A conta Google** (e-mail ou número da conta), só se você usar mais de uma no navegador.

Essas informações são processadas **dentro do seu próprio navegador**, pelo código da página, para montar a folhinha, o link do Google Agenda, o arquivo `.ics` ou o pedido à Google Calendar API. Elas ficam na memória da aba e desaparecem quando você fecha ou recarrega a página. **Nada é enviado ao autor do projeto** e não existe banco de dados do Salve aí.

### O que fica guardado no seu aparelho

| O quê | Quando | Como apagar |
|---|---|---|
| Tema escolhido (dia ou noite), na chave `salveai:theme` | Só quando você toca no botão de tema | Limpe os dados do site no navegador |
| Fuso horário, conta Google e notificações, na chave `salveai:prefs` | Só se você marcar “Lembrar fuso, conta e notificações neste navegador” | Desmarque a opção e salve um evento, ou limpe os dados do site |
| Arquivos do próprio site (página, estilos, scripts, fontes e ícones) | Para o app abrir sem internet | Desinstale o app ou limpe os dados do site |

Título, local, descrição e convidados **nunca** são guardados no aparelho. Esses dados ficam no `localStorage` do navegador, que não é cookie e não é enviado a lugar nenhum.

### Copiar link, baixar .ics e atalhos por endereço

O botão **Copiar link** apenas *coloca* o endereço do evento na área de transferência, quando você pede; o site nunca lê o que já estava lá. O botão **Baixar .ics** gera o arquivo no próprio navegador. Os atalhos por endereço (`?titulo=`, `?local=`…) só preenchem o formulário, nunca salvam sozinhos; como ficam no endereço da página, eles também aparecem no histórico do seu navegador.

## 04. O que o Salve aí não coleta

- ❌ Cadastro, login próprio, nome ou senha
- ❌ Cookies, ferramentas de estatística, rastreadores, pixels ou anúncios
- ❌ Os eventos que já estão na sua agenda: o Salve aí não lista nem lê seus compromissos
- ❌ Sua agenda de contatos, localização, câmera, microfone ou fotos
- ❌ O conteúdo que já estava na sua área de transferência
- ❌ Dados de pagamento: o Salve aí é gratuito

Essa promessa é reforçada por uma regra técnica: a política de segurança da página (CSP) só permite conexões com o próprio site e, quando você usa o modo de login, com os endereços de login e da API do Google. Qualquer outro destino é bloqueado pelo navegador.

## 05. Hospedagem, Google e outros serviços

### GitHub Pages (hospedagem)

O site é hospedado gratuitamente pelo **GitHub Pages**, da GitHub, Inc. Como acontece com qualquer site, ao abrir a página seu navegador se comunica com os servidores do GitHub, que podem registrar dados técnicos de acesso, como o endereço IP, por motivos de segurança e funcionamento. Esses registros ficam com o GitHub, seguem a [declaração de privacidade do GitHub](https://docs.github.com/pt/site-policy/privacy-policies/github-general-privacy-statement) e podem ser processados fora do Brasil. O mantenedor do Salve aí não tem acesso a eles.

### Google Agenda pelo link (sem login)

Ao tocar em **Abrir no Google Agenda** ou usar um link copiado, os dados do evento viajam dentro do endereço `calendar.google.com` até o Google, que abre a tela de criação do evento na sua conta. A partir daí, quem trata essas informações é o **Google**, segundo a [Política de Privacidade do Google](https://policies.google.com/privacy). O evento só é salvo quando você clica em **Salvar** na tela do Google.

### Login do Google e Google Calendar API (opcional)

Quando o modo **Salvar com notificações** está ativado, você pode entrar com a sua conta Google para que o evento seja criado já com as notificações. Nesse caso:

- o login acontece numa janela do próprio Google; o Salve aí nunca vê a sua senha;
- a permissão pedida é a de **eventos do Google Agenda** (`calendar.events`), usada **só para criar o evento que você mandou**;
- o código de acesso fica **apenas na memória da aba**, expira em cerca de 1 hora e nunca é gravado no aparelho;
- o botão **Desconectar Google** revoga o acesso na hora, e você também pode revogá-lo em [myaccount.google.com/permissions](https://myaccount.google.com/permissions);
- se o evento tiver convidados, o próprio Google envia o convite por e-mail a cada um.

> O uso e a transferência, pelo Salve aí, de informações recebidas das APIs do Google seguem a [Política de Dados do Usuário dos Serviços de API do Google](https://developers.google.com/terms/api-services-user-data-policy), incluindo os requisitos de Uso Limitado. Essas informações não são vendidas, não são usadas para publicidade e não saem do seu navegador para nenhum outro destino além do Google.

O Salve aí **não é um produto oficial** e não tem vínculo, parceria ou autorização do Google. “Google” e “Google Agenda” são marcas do Google LLC e aparecem aqui só para dizer com qual serviço o site funciona.

### Links externos

A página tem links para o GitHub, o Google e outros sites. Ao abri-los, você passa a seguir as regras de privacidade de cada um. Os links externos usam `noopener` e a página não envia o endereço de origem (`no-referrer`).

## 06. Seus direitos (LGPD)

A LGPD, no artigo 18, garante a você, entre outros, os direitos de confirmar se seus dados são tratados, acessá-los, corrigi-los, pedir a eliminação e saber com quem foram compartilhados. No Salve aí, eles funcionam assim:

- **Acesso e confirmação:** o mantenedor não guarda nenhum dado seu, então não há nada para consultar do lado dele.
- **Correção:** você corrige qualquer campo na própria tela, e o evento salvo pode ser editado no Google Agenda.
- **Eliminação:** feche a aba, desmarque “Lembrar” ou limpe os dados do site no navegador. Se instalou o Salve aí como aplicativo, basta desinstalar como qualquer app. Eventos já salvos ficam na sua agenda e são apagados por lá.
- **Compartilhamento:** as únicas empresas envolvidas são as da seção 5 (GitHub, na hospedagem, e Google, quando você decide salvar).
- **Revogação do consentimento:** use “Desconectar Google” ou a página de permissões da sua conta Google.

Para dados guardados pelo GitHub ou pelo Google, o pedido deve ser feito diretamente a eles. Para qualquer dúvida sobre o Salve aí, use o contato da seção 13.

## 07. Crianças e adolescentes

O Salve aí não é feito para crianças e não coleta, de forma intencional, dados de ninguém. O uso por menores de 18 anos deve ter o acompanhamento dos pais ou responsáveis, lembrando que o próprio Google define uma idade mínima para ter conta.

## 08. Segurança

O site usa conexão criptografada (HTTPS), uma política de segurança de conteúdo rígida, sem código embutido na página e sem scripts de terceiros além do login do Google, e fontes hospedadas no próprio site. Como o código é aberto, qualquer pessoa pode conferir o que ele faz.

A segurança do seu aparelho e da sua conta, porém, depende de você: mantenha o sistema e o navegador atualizados, use bloqueio de tela, ative a verificação em duas etapas na conta Google e clique em **Desconectar Google** ao usar um computador compartilhado. O mantenedor não tem como responder por problemas causados por aparelhos invadidos, extensões maliciosas do navegador ou acesso físico de outras pessoas ao seu dispositivo.

Encontrou uma falha? Siga a [política de segurança](https://github.com/gerivanc/salveai.gerivan.me/blob/main/SECURITY.md) ou o [security.txt](https://salveai.gerivan.me/.well-known/security.txt) e relate de forma privada.

## 09. Regras de uso

O Salve aí existe para organizar compromissos de verdade. Você é o único responsável pelo que escreve nos eventos, pelos convidados que inclui e por tudo o que fizer no Google Agenda a partir dele.

Ao usar o site, você se compromete a **não** usá-lo para:

- enviar convites em massa ou não solicitados (spam de agenda);
- incluir como convidado o e-mail de quem não espera ou não quer receber o convite;
- aplicar golpes, se passar por outra pessoa ou empresa, ou colocar nos eventos links enganosos;
- ameaçar, assediar, perseguir ou constranger alguém;
- violar a lei, os direitos de outras pessoas ou as regras de uso do Google;
- atrapalhar o funcionamento do site, por exemplo com acessos automatizados abusivos.

## 10. Código aberto e marcas

O código do Salve aí é distribuído sob a [Licença MIT](https://github.com/gerivanc/salveai.gerivan.me/blob/main/LICENSE): você pode usar, estudar, copiar, modificar e redistribuir, inclusive em projetos comerciais, desde que mantenha o aviso de copyright e a própria licença. As fontes do site seguem a SIL Open Font License 1.1.

A licença vale para o código. O nome “Salve aí na sua Agenda”, o ícone da folhinha e a identidade visual identificam este projeto; se você publicar uma versão modificada, use outro nome e outra identidade para que ninguém confunda as duas. Marcas de terceiros citadas aqui, como Google, Google Agenda e GitHub, pertencem aos seus titulares.

## 11. Garantias e responsabilidade

O Salve aí é oferecido de graça, **no estado em que se encontra** e conforme estiver disponível. Ele monta o evento com o que você digitou, mas não garante que você vá ser avisado: as notificações são enviadas pelo Google, conforme as configurações da sua conta e do seu aparelho.

Dentro do que a lei permite, o mantenedor não responde por:

- compromissos salvos com data, horário ou fuso errados por erro de digitação ou de escolha;
- notificações que não chegaram, atrasaram ou foram silenciadas no aparelho;
- mudanças, falhas ou bloqueios no Google Agenda, na Google Calendar API ou no GitHub Pages;
- períodos em que o site estiver fora do ar;
- o uso do site em desacordo com estas regras.

Confira sempre o evento na tela do Google antes de salvar. Nada neste documento afasta direitos que a lei garante a você e que não podem ser renunciados, como os previstos no Código de Defesa do Consumidor, quando ele se aplicar.

## 12. Mudanças, disponibilidade e encerramento

Este documento pode ser atualizado para acompanhar novos recursos ou mudanças na lei. A data no topo da página sempre mostra a versão em vigor, e todo o histórico de mudanças fica público no [repositório do projeto](https://github.com/gerivanc/salveai.gerivan.me/commits/main/docs/privacidade.html). Se uma mudança alterar a forma como seus dados são tratados, ela será destacada no topo desta página.

O Salve aí pode ser modificado, pausado ou encerrado a qualquer momento. Como ele não guarda nada seu fora do seu aparelho, um eventual encerramento não deixa dados para trás, e os eventos que você salvou continuam na sua agenda. E, por ser código aberto, qualquer pessoa pode continuar usando uma cópia própria.

## 13. Contato

- **Dúvidas sobre privacidade, estes termos ou o projeto:** [ask@gerivan.me](mailto:ask@gerivan.me)
- **Falhas de segurança (relato privado):** [GitHub Security Advisories](https://github.com/gerivanc/salveai.gerivan.me/security/advisories/new)
- **Bugs e sugestões:** [modelos de issue no GitHub](https://github.com/gerivanc/salveai.gerivan.me/issues/new/choose)

O e-mail acima também é o canal para pedidos relacionados à LGPD.

## 14. Legislação e foro

Este documento é regido pelas leis da República Federativa do Brasil. Qualquer conflito será resolvido no foro do domicílio do usuário, quando a lei assim garantir, ou, nos demais casos, no foro da comarca de Rondonópolis, Mato Grosso.

---

#### Copyright © 2026 Gerivan Costa dos Santos
