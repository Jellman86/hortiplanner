export const auth = {
  appName: "Hortiplanner",
  signIn: {
    heading: "Hortiplanner",
    whoIsSigningIn: "Chi accede?",
    passwordLabel: "Password",
    signInButton: "Accedi",
    signInWithExternal: "Accedi con {name}",
    signInWithPasskey: "Accedi con passkey",
    carryOnWithoutSigningIn: "Continua senza accedere",
    loadFailed:
      "Non è stato possibile caricare le opzioni di accesso. Riprova tra un momento.",
    passkeyStartFailed:
      "Non è stato possibile avviare l'accesso con passkey. Riprova.",
    passkeyNotRecognised: "Questa passkey non è stata riconosciuta.",
    nameSignInFailed:
      "Accesso non riuscito. Chiedi al titolare di controllare il tuo account.",
    tooManyPasswordTries:
      "Troppi tentativi errati. Attendi 15 minuti oppure chiedi al titolare una nuova password.",
    tooManyDeviceTries:
      "Troppi tentativi sbagliati da questo dispositivo. Aspetta 15 minuti e riprova.",
    wrongPassword: "La password non è corretta.",
    enterName: "Inserisci il tuo nome.",
    wrongNameOrPassword: "Il nome o la password non sono corretti.",
    signedOutAgain: "Sei stato disconnesso. Accedi di nuovo.",
    signedOutWaiting: {
      one: "La sessione è stata chiusa. 1 tua registrazione è conservata e sarà inviata quando accedi.",
      other:
        "La sessione è stata chiusa. {count} tue registrazioni sono conservate e saranno inviate quando accedi.",
    },
    otherWaitingNamed: {
      one: "1 registrazione di {name} è conservata su questo dispositivo e sarà inviata quando {name} accede.",
      other:
        "{count} registrazioni di {name} sono conservate su questo dispositivo e saranno inviate quando {name} accede.",
    },
    otherWaitingAnonymous: {
      one: "1 registrazione precedente è conservata su questo dispositivo e sarà inviata quando accede la persona che l'ha fatta.",
      other:
        "{count} registrazioni precedenti sono conservate su questo dispositivo e saranno inviate quando accede la persona che le ha fatte.",
    },
    passwordFormHeading: "Accedi con la tua password",
    yourNameLabel: "Il tuo nome",
    tapNameFallbackHint:
      "Se di solito accedi toccando il tuo nome, chiedi al proprietario di accedere una volta su questo dispositivo o di darti una password.",
  },
  bench: {
    whoIsWorking: "Chi sta lavorando?",
    digitsEntered: {
      one: "{count} cifra inserita",
      other: "{count} cifre inserite",
    },
    deleteLastDigit: "Cancella l'ultima cifra",
    signInButton: "Accedi",
    thatsNotMe: "Non sono io",
    noBenchPins:
      "Nessuno ha ancora un PIN per i dispositivi condivisi. Il titolare può assegnarli in Personale.",
    stopBeingStation: "Non usare più come dispositivo condiviso",
    leaveFailed:
      "Non è stato possibile lasciare questo dispositivo condiviso. Riprova.",
    tooManyPinTries:
      "Troppi tentativi errati. Attendi 15 minuti oppure chiedi al titolare un nuovo PIN.",
    wrongPin: "Questo PIN non è corretto. Riprova.",
    signInFailed: "Accesso non riuscito. Riprova.",
  },
  setup: {
    heading: "Configura Hortiplanner",
    intro:
      "Hortiplanner tiene i registri di un piccolo vivaio: cosa semini, dove si trova, quanto è costato e chi l'ha comprato. Lo stai configurando per il tuo vivaio, quindi il titolare sarai tu. Scegli una password o salva una passkey su questo telefono o computer.",
    rulesNote:
      "Le regole fitosanitarie di Hortiplanner sono quelle di Inghilterra e Galles (APHA). Le regole su tasse e fatture sono quelle del Regno Unito.",
    missingCode:
      "Non è ancora stato scelto un codice di installazione. Chi ha installato Hortiplanner deve aggiungerlo alle impostazioni del server e riavviarlo. La guida all'installazione spiega come.",
    openSetupGuide: "Apri la guida all'installazione",
    alreadySetUp:
      "Hortiplanner è già configurato. Aggiorna la pagina per accedere.",
    setupCodeLabel: "Codice di configurazione",
    setupCodeHint:
      "È stato scelto quando Hortiplanner è stato installato. Se non lo conosci, chiedi a chi l'ha installato.",
    yourNameLabel: "Il tuo nome",
    passwordLabel: "Password (almeno 12 caratteri)",
    usePasswordButton: "Usa questa password",
    createPasskeyButton: "Crea la mia passkey",
    wrongSetupCode: "Questo codice di configurazione non è corretto.",
    enterNameAndPassword:
      "Inserisci il tuo nome e una password di almeno 12 caratteri.",
    enterName: "Inserisci il tuo nome.",
    didntFinish: "La configurazione non è terminata. Riprova.",
  },
  invite: {
    heading: "Benvenuto su Hortiplanner",
    intro: "Salva una passkey sul telefono oppure scegli una password.",
    introInviterNursery:
      "{inviter} ti ha invitato nei registri di {nursery}. Qui annoterai cosa hai fatto a un vassoio. Prima scegli come accedere.",
    introNursery:
      "Hai ricevuto un invito ai registri di {nursery}. Qui annoterai cosa hai fatto a un vassoio. Prima scegli come accedere.",
    introInviter:
      "{inviter} ti ha invitato nei registri del vivaio. Qui annoterai cosa hai fatto a un vassoio. Prima scegli come accedere.",
    introGeneric:
      "Hai ricevuto un invito ai registri del vivaio. Qui annoterai cosa hai fatto a un vassoio. Prima scegli come accedere.",
    setUpPasskeyButton: "Configura la mia passkey",
    passwordLabel: "Password (almeno 8 caratteri)",
    usePasswordButton: "Usa questa password",
    expired:
      "Questo invito è scaduto o è già stato usato. Chiedine uno nuovo al titolare.",
    passwordTooShort: "La password deve contenere almeno 8 caratteri.",
    didntFinish: "Operazione non completata. Riprova.",
  },
  externalProblems: {
    unavailable:
      "L'accesso del personale non è disponibile al momento. Usa un altro modo per accedere.",
    nameTaken:
      "Qui c'è già qualcuno con questo nome. Accedi in un altro modo, poi collega il tuo accesso del personale nelle impostazioni.",
    refused:
      "Questo account non può accedere. Chiedi al titolare di verificarlo.",
    alreadyLinked:
      "Questo accesso del personale è già collegato all'account di qualcun altro.",
    generic: "Accesso non riuscito. Riprova.",
  },
  passkeyProblems: {
    cancelled:
      "L'operazione è stata annullata oppure la passkey non era disponibile. Riprova.",
    generic: "Qualcosa è andato storto con la passkey. Riprova.",
  },
} as const;
