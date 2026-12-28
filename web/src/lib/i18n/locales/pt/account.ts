export const account = {
  heading: "A minha conta",
  signedInAs: "Sessão iniciada como {name}.",
  loadFailed:
    "Não foi possível carregar as suas definições de início de sessão.",
  loadingSignInSettings: "A carregar as suas definições de início de sessão…",
  appearanceHeading: "Aspeto",
  pictureHeading: "A sua foto",
  pictureHint:
    "Aparece ao lado do seu nome ao iniciar sessão, nos dispositivos partilhados e em Equipa.",
  changePicture: "Alterar foto",
  choosePicture: "Escolher uma foto",
  removePicture: "Remover foto",
  pictureSaved: "A sua fotografia foi guardada.",
  pictureFailed:
    "Não foi possível guardar essa imagem. Utilize uma fotografia.",
  pictureRemoved: "A sua fotografia foi removida.",
  pictureRemoveFailed:
    "Não foi possível remover a sua fotografia. Tente novamente.",
  tuneHeading: "Som de início de sessão",
  playTuneLabel: "Tocar a minha melodia quando inicio sessão",
  tuneSaveFailed: "Não foi possível guardar neste momento. Tente novamente.",
  tuneOwnerHint: "Pode alterá-la em Equipa.",
  tuneStaffHint: "Foi escolhida pelo proprietário para si.",
  teamNote:
    "Este dispositivo tem sessão iniciada como equipa do viveiro. Para usar a sua própria conta, inicie sessão com a sua conta.",
  signingInHeading: "Início de sessão",
  nameOnlyHint:
    "Inicia sessão tocando no seu nome. Uma palavra-passe ou chave de acesso permite-lhe entrar também noutros dispositivos.",
  currentPasswordLabel: "Palavra-passe atual",
  enterCurrentPassword: "Introduza a sua palavra-passe atual.",
  newPasswordLabel: "Nova palavra-passe (pelo menos {min} caracteres)",
  changePasswordButton: "Alterar palavra-passe",
  setPasswordButton: "Definir palavra-passe",
  passwordSaved: "A sua palavra-passe foi guardada.",
  tooManyWrongTries:
    "Demasiadas tentativas erradas. Espere 15 minutos antes de tentar novamente.",
  currentPasswordWrong: "A sua palavra-passe atual não está correta.",
  passwordSessionDenied:
    "Não é possível alterar a sua palavra-passe nesta sessão.",
  passwordTooShort:
    "A nova palavra-passe tem de ter pelo menos {min} caracteres.",
  passwordRejected:
    "A nova palavra-passe não foi aceite. Escolha outra com pelo menos {min} caracteres.",
  passwordSaveFailed:
    "Não foi possível guardar a sua palavra-passe neste momento. Tente novamente.",
  externalConnected: "Associado ao seu acesso {name}.",
  externalConnect: "Associar o meu acesso {name}",
  addPasskeyToo: "Adicionar também uma chave de acesso neste dispositivo",
  addPasskey: "Adicionar uma chave de acesso neste dispositivo",
  passkeyStartFailed: "Não começou. Tente novamente.",
  passkeySaved: "Foi guardada uma chave de acesso neste dispositivo.",
  passkeyFailed: "Não foi possível concluir. Tente novamente.",
  newBenchPinLabel: "Novo PIN para dispositivos partilhados (4 a 6 algarismos)",
  benchPinLabel: "PIN para dispositivos partilhados (4 a 6 algarismos)",
  savePinButton: "Guardar PIN",
  pinSaved: "O seu PIN foi guardado.",
  pinInvalid: "Um PIN tem de ter entre 4 e 6 dígitos.",
  pinSaveFailed:
    "Não foi possível guardar o seu PIN neste momento. Tente novamente.",
  otherDevicesHeading: "Outros dispositivos",
  otherDevicesHint:
    "Termina a sua sessão neste dispositivo e em qualquer outro telemóvel ou computador onde a sua conta esteja aberta. O trabalho por enviar neste dispositivo fica guardado até voltar a iniciar sessão.",
  signingOut: "A terminar sessão…",
  signOutEverywhereButton: "Terminar sessão em todo o lado",
  signOutEverywhereConfirm:
    "Terminar sessão neste dispositivo e em todos os outros telemóveis ou computadores onde tem sessão iniciada?",
  signOutEverywhereFailed:
    "Não foi possível terminar sessão nos outros dispositivos. Verifique a ligação e tente novamente.",
  signOutEverywhereOffline:
    "Este dispositivo não consegue ligar-se ao Hortiplanner. Não foi possível terminar sessão nos outros dispositivos.",
  about: {
    heading: "Sobre o Hortiplanner",
    loadFailed:
      "Não foi possível carregar os dados da versão. Tente novamente daqui a pouco.",
    intro:
      "Registo simples e de código aberto para pequenos viveiros de plantas. Leia uma etiqueta, toque no que aconteceu e siga com o dia.",
    version: "Versão",
    builtFrom: "Compilado a partir de",
    built: "Compilação",
    runsOn: "A correr em",
    rulesHeading: "Onde se aplicam as regras",
    rulesBody:
      "O Hortiplanner foi feito para pequenos viveiros em Inglaterra e no País de Gales (regras fitossanitárias da APHA e do Defra e regras britânicas de IVA e faturas).",
    rulesNote:
      "Não abrange a Escócia (SASA), a Irlanda do Norte (DAERA), a exportação de plantas, a importação direta além do registo do número de um certificado fitossanitário, autorizações de pesticidas, certificados de aplicador, armazenamento de produtos químicos, resíduos, água ou direito do trabalho. Nada do que aparece no ecrã é aconselhamento jurídico.",
    freeSoftwareHeading: "Software livre",
    freeSoftwareBody:
      "O Hortiplanner é software livre. Pode usá-lo, partilhá-lo e modificá-lo ao abrigo da GNU Affero General Public License, versão 3 ou posterior. Não inclui qualquer garantia.",
    readLicence: "Ler a licença",
    sourceNote:
      "Qualquer pessoa que utilize o Hortiplanner tem direito ao seu código-fonte, incluindo eventuais alterações feitas nesta cópia. O código-fonte desta versão exata encontra-se aqui.",
    sourceCode: "Código-fonte",
    reportProblem: "Comunicar um problema",
    builtWithHeading: "Construído com",
    builtWithIntro:
      "O Hortiplanner apoia-se no trabalho de código aberto de outras pessoas. Obrigado a todos os envolvidos.",
    creditDetail: "{use}, licença {licence}",
    credits: {
      dotnet: "o servidor",
      postgres: "a base de dados",
      npgsql: "ligação à base de dados",
      svelte: "os ecrãs",
      typst: "PDF de etiquetas e faturas",
      qrcoder: "códigos QR em etiquetas e convites",
      jsqr: "leitura com a câmara",
      pdfpig: "leitura de faturas de fornecedor",
      leaflet: "o mapa de locais",
      geoman: "desenho de locais no mapa",
      lucide: "ícones",
      skiaSharp: "cópias mais pequenas das fotografias para listas e cartões",
      mailKit: "envio de avisos e listas de verificação por e-mail",
      mimeKit: "criação das mensagens de e-mail",
      marked: "formatação das respostas de Perguntar ao Hortiplanner",
      domPurify: "segurança das respostas formatadas",
      openapiFetch: "comunicação com o servidor do Hortiplanner",
    },
    rulesElsewhere:
      "Se o seu viveiro fica noutro país, o proprietário pode desligar os passaportes fitossanitários britânicos em Definições, Funcionalidades. O resto continua a funcionar, mas os valores são em libras e terá de seguir as regras do seu país.",
    readNotices: "Ler os avisos de licenças de terceiros",
  },
} as const;
