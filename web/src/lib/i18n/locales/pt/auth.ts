export const auth = {
  appName: "Hortiplanner",
  signIn: {
    heading: "Hortiplanner",
    whoIsSigningIn: "Quem está a iniciar sessão?",
    passwordLabel: "Palavra-passe",
    signInButton: "Iniciar sessão",
    signInWithExternal: "Iniciar sessão com {name}",
    signInWithPasskey: "Iniciar sessão com chave de acesso",
    carryOnWithoutSigningIn: "Continuar sem iniciar sessão",
    loadFailed:
      "Não foi possível carregar as opções de início de sessão. Tente novamente daqui a pouco.",
    passkeyStartFailed:
      "Não foi possível começar o início de sessão com chave de acesso. Tente novamente.",
    passkeyNotRecognised: "Essa chave de acesso não foi reconhecida.",
    nameSignInFailed:
      "Não funcionou. Peça ao proprietário para verificar a sua conta.",
    tooManyPasswordTries:
      "Houve demasiadas tentativas erradas. Aguarde 15 minutos ou peça uma nova palavra-passe ao proprietário.",
    tooManyDeviceTries:
      "Houve demasiadas tentativas erradas neste dispositivo. Espere 15 minutos e tente novamente.",
    wrongPassword: "Essa palavra-passe não está correta.",
    enterName: "Introduza o seu nome.",
    wrongNameOrPassword: "O nome ou a palavra-passe não estão certos.",
    signedOutAgain: "A sua sessão terminou. Inicie sessão novamente.",
    signedOutWaiting: {
      one: "A sua sessão foi terminada. 1 registo seu fica guardado e será enviado quando iniciar sessão.",
      other:
        "A sua sessão foi terminada. {count} registos seus ficam guardados e serão enviados quando iniciar sessão.",
    },
    otherWaitingNamed: {
      one: "1 registo de {name} está guardado neste dispositivo e será enviado quando {name} iniciar sessão.",
      other:
        "{count} registos de {name} estão guardados neste dispositivo e serão enviados quando {name} iniciar sessão.",
    },
    otherWaitingAnonymous: {
      one: "1 registo anterior está guardado neste dispositivo e será enviado quando a pessoa que o fez iniciar sessão.",
      other:
        "{count} registos anteriores estão guardados neste dispositivo e serão enviados quando a pessoa que os fez iniciar sessão.",
    },
    passwordFormHeading: "Iniciar sessão com a palavra-passe",
    yourNameLabel: "O seu nome",
    tapNameFallbackHint:
      "Se costuma entrar tocando no seu nome, peça ao proprietário que inicie sessão uma vez neste dispositivo ou que lhe dê uma palavra-passe.",
  },
  bench: {
    whoIsWorking: "Quem está a trabalhar?",
    digitsEntered: {
      one: "{count} dígito introduzido",
      other: "{count} dígitos introduzidos",
    },
    deleteLastDigit: "Apagar último dígito",
    signInButton: "Iniciar sessão",
    thatsNotMe: "Não sou eu",
    noBenchPins:
      "Ainda ninguém tem um PIN para dispositivos partilhados. O proprietário pode atribuí-lo em Equipa.",
    stopBeingStation: "Deixar de ser um dispositivo partilhado",
    leaveFailed:
      "Não foi possível sair deste dispositivo partilhado. Tente novamente.",
    tooManyPinTries:
      "Houve demasiadas tentativas erradas. Aguarde 15 minutos ou peça ao proprietário um novo PIN.",
    wrongPin: "Esse PIN não está correto. Tente novamente.",
    signInFailed: "Não funcionou. Tente novamente.",
  },
  setup: {
    heading: "Configurar o Hortiplanner",
    intro:
      "O Hortiplanner guarda os registos de um pequeno viveiro: o que semeia, onde está, quanto custou e quem comprou. Está a configurá-lo para o seu viveiro, por isso será o proprietário. Escolha uma palavra-passe ou guarde uma chave de acesso neste telemóvel ou computador.",
    rulesNote:
      "As regras fitossanitárias do Hortiplanner são as de Inglaterra e do País de Gales (APHA). As regras de impostos e faturas são as do Reino Unido.",
    missingCode:
      "Ainda não foi escolhido um código de instalação. Quem instalou o Hortiplanner tem de adicionar um às definições do servidor e reiniciá-lo. O guia de instalação explica como.",
    openSetupGuide: "Abrir o guia de instalação",
    alreadySetUp:
      "O Hortiplanner já está configurado. Atualize a página para iniciar sessão.",
    setupCodeLabel: "Código de configuração",
    setupCodeHint:
      "Foi escolhido quando o Hortiplanner foi instalado. Se não o souber, pergunte a quem o instalou.",
    yourNameLabel: "O seu nome",
    passwordLabel: "Palavra-passe (pelo menos 12 caracteres)",
    usePasswordButton: "Usar esta palavra-passe",
    createPasskeyButton: "Criar a minha chave de acesso",
    wrongSetupCode: "Esse código de configuração não está correto.",
    enterNameAndPassword:
      "Introduza o seu nome e uma palavra-passe com pelo menos 12 caracteres.",
    enterName: "Introduza o seu nome.",
    didntFinish: "A configuração não terminou. Tente novamente.",
  },
  invite: {
    heading: "Bem-vindo ao Hortiplanner",
    intro:
      "Guarde uma chave de acesso no telemóvel ou escolha uma palavra-passe.",
    introInviterNursery:
      "{inviter} enviou-lhe um convite para os registos de {nursery}. Vai servir para dizer o que fez a um tabuleiro. Primeiro, escolha como quer entrar.",
    introNursery:
      "Recebeu um convite para os registos de {nursery}. Vai servir para dizer o que fez a um tabuleiro. Primeiro, escolha como quer entrar.",
    introInviter:
      "{inviter} enviou-lhe um convite para os registos do viveiro. Vai servir para dizer o que fez a um tabuleiro. Primeiro, escolha como quer entrar.",
    introGeneric:
      "Recebeu um convite para os registos do viveiro. Vai servir para dizer o que fez a um tabuleiro. Primeiro, escolha como quer entrar.",
    setUpPasskeyButton: "Configurar chave de acesso",
    passwordLabel: "Palavra-passe (pelo menos 8 caracteres)",
    usePasswordButton: "Usar esta palavra-passe",
    expired:
      "Este convite expirou ou já foi utilizado. Peça um novo ao proprietário.",
    passwordTooShort: "A palavra-passe tem de ter pelo menos 8 caracteres.",
    didntFinish: "Não foi possível concluir. Tente novamente.",
  },
  externalProblems: {
    unavailable:
      "O início de sessão da equipa não está disponível neste momento. Use outra forma de entrar.",
    nameTaken:
      "Já existe alguém com esse nome. Inicie sessão de outra forma e associe o seu acesso da equipa nas definições.",
    refused:
      "Essa conta não pode iniciar sessão. Peça ao proprietário para a verificar.",
    alreadyLinked:
      "Esse acesso da equipa já está associado à conta de outra pessoa.",
    generic: "Não foi possível iniciar sessão. Tente novamente.",
  },
  passkeyProblems: {
    cancelled:
      "Foi cancelado ou a chave de acesso não estava disponível. Tente novamente.",
    generic: "Algo correu mal com a chave de acesso. Tente novamente.",
  },
} as const;
