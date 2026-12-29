export const auth = {
  appName: "Hortiplanner",
  signIn: {
    heading: "Hortiplanner",
    whoIsSigningIn: "¿Quién inicia sesión?",
    passwordLabel: "Contraseña",
    signInButton: "Iniciar sesión",
    signInWithExternal: "Iniciar sesión con {name}",
    signInWithPasskey: "Iniciar sesión con clave de acceso",
    carryOnWithoutSigningIn: "Seguir sin iniciar sesión",
    loadFailed:
      "No se han podido cargar las opciones para entrar. Inténtalo de nuevo en un momento.",
    passkeyStartFailed:
      "No se ha podido iniciar la entrada con clave de acceso. Inténtalo de nuevo.",
    passkeyNotRecognised: "No se ha reconocido esa clave de acceso.",
    nameSignInFailed:
      "No ha funcionado. Pide al propietario que revise tu cuenta.",
    tooManyPasswordTries:
      "Ha habido demasiados intentos fallidos. Espera 15 minutos o pide una contraseña nueva al propietario.",
    tooManyDeviceTries:
      "Ha habido demasiados intentos fallidos desde este dispositivo. Espera 15 minutos e inténtalo de nuevo.",
    wrongPassword: "Esa contraseña no es correcta.",
    enterName: "Introduce tu nombre.",
    wrongNameOrPassword: "El nombre o la contraseña no son correctos.",
    signedOutAgain: "Se ha cerrado tu sesión. Inicia sesión de nuevo.",
    signedOutWaiting: {
      one: "Se ha cerrado tu sesión. Se conserva 1 registro tuyo, que se enviará cuando entres.",
      other:
        "Se ha cerrado tu sesión. Se conservan {count} registros tuyos, que se enviarán cuando entres.",
    },
    otherWaitingNamed: {
      one: "En este dispositivo se conserva 1 registro de {name}, que se enviará cuando {name} entre.",
      other:
        "En este dispositivo se conservan {count} registros de {name}, que se enviarán cuando {name} entre.",
    },
    otherWaitingAnonymous: {
      one: "En este dispositivo se conserva 1 registro anterior, que se enviará cuando entre la persona que lo hizo.",
      other:
        "En este dispositivo se conservan {count} registros anteriores, que se enviarán cuando entre la persona que los hizo.",
    },
    passwordFormHeading: "Entrar con tu contraseña",
    yourNameLabel: "Tu nombre",
    tapNameFallbackHint:
      "Si sueles entrar tocando tu nombre, pide a la persona propietaria que entre una vez en este dispositivo o que te dé una contraseña.",
  },
  bench: {
    whoIsWorking: "¿Quién está trabajando?",
    digitsEntered: {
      one: "{count} dígito introducido",
      other: "{count} dígitos introducidos",
    },
    deleteLastDigit: "Borrar último dígito",
    signInButton: "Iniciar sesión",
    thatsNotMe: "No soy yo",
    noBenchPins:
      "Nadie tiene todavía un PIN para dispositivos compartidos. El propietario puede asignarlos en Personal.",
    stopBeingStation: "Dejar de ser un dispositivo compartido",
    leaveFailed:
      "No se ha podido salir de este dispositivo compartido. Inténtalo de nuevo.",
    tooManyPinTries:
      "Ha habido demasiados intentos fallidos. Espera 15 minutos o pide al propietario un PIN nuevo.",
    wrongPin: "Ese PIN no es correcto. Inténtalo de nuevo.",
    signInFailed: "No ha funcionado. Inténtalo de nuevo.",
  },
  setup: {
    heading: "Configurar Hortiplanner",
    intro:
      "Hortiplanner lleva los registros de un vivero pequeño: qué siembras, dónde está, cuánto costó y quién lo compró. Lo estás configurando para tu vivero, así que tú serás el propietario. Elige una contraseña o guarda una clave de acceso en este móvil u ordenador.",
    rulesNote:
      "Las normas fitosanitarias de Hortiplanner son para Inglaterra y Gales (APHA). Las de impuestos y facturas son para el Reino Unido.",
    missingCode:
      "Aún no se ha elegido un código de instalación. Quien instaló Hortiplanner tiene que añadirlo a la configuración del servidor y reiniciarlo. La guía de instalación explica cómo.",
    openSetupGuide: "Abrir la guía de instalación",
    alreadySetUp:
      "Hortiplanner ya está configurado. Actualiza la página para entrar.",
    setupCodeLabel: "Código de configuración",
    setupCodeHint:
      "Se eligió al instalar Hortiplanner. Si no lo sabes, pregunta a quien lo instaló.",
    yourNameLabel: "Tu nombre",
    passwordLabel: "Contraseña (al menos 12 caracteres)",
    usePasswordButton: "Usar esta contraseña",
    createPasskeyButton: "Crear mi clave de acceso",
    wrongSetupCode: "Ese código de configuración no es correcto.",
    enterNameAndPassword:
      "Escribe tu nombre y una contraseña de al menos 12 caracteres.",
    enterName: "Introduce tu nombre.",
    didntFinish: "La configuración no terminó. Inténtalo de nuevo.",
  },
  invite: {
    heading: "Te damos la bienvenida a Hortiplanner",
    intro: "Guarda una clave de acceso en tu teléfono o elige una contraseña.",
    introInviterNursery:
      "{inviter} te ha invitado a los registros de {nursery}. Aquí anotarás lo que has hecho con cada bandeja. Primero, elige cómo vas a entrar.",
    introNursery:
      "Te han invitado a los registros de {nursery}. Aquí anotarás lo que has hecho con cada bandeja. Primero, elige cómo vas a entrar.",
    introInviter:
      "{inviter} te ha invitado a los registros del vivero. Aquí anotarás lo que has hecho con cada bandeja. Primero, elige cómo vas a entrar.",
    introGeneric:
      "Te han invitado a los registros del vivero. Aquí anotarás lo que has hecho con cada bandeja. Primero, elige cómo vas a entrar.",
    setUpPasskeyButton: "Configurar mi clave de acceso",
    passwordLabel: "Contraseña (al menos 8 caracteres)",
    usePasswordButton: "Usar esta contraseña",
    expired:
      "Esta invitación ha caducado o ya se ha usado. Pide una nueva al propietario.",
    passwordTooShort: "La contraseña debe tener al menos 8 caracteres.",
    didntFinish: "No se pudo completar. Inténtalo de nuevo.",
  },
  externalProblems: {
    unavailable:
      "El inicio de sesión del personal no está disponible ahora mismo. Usa otra forma de entrar.",
    nameTaken:
      "Aquí ya hay alguien con ese nombre. Inicia sesión de otra forma y vincula tu acceso del personal en tus ajustes.",
    refused:
      "Esa cuenta no puede iniciar sesión. Pide al propietario que la revise.",
    alreadyLinked:
      "Ese acceso del personal ya está vinculado a la cuenta de otra persona.",
    generic: "No se pudo iniciar sesión. Inténtalo de nuevo.",
  },
  passkeyProblems: {
    cancelled:
      "Se canceló o la clave de acceso no estaba disponible. Inténtalo de nuevo.",
    generic: "Algo salió mal con la clave de acceso. Inténtalo de nuevo.",
  },
} as const;
