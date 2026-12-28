export const auth = {
  appName: "Hortiplanner",
  signIn: {
    heading: "Hortiplanner",
    whoIsSigningIn: "Wer meldet sich an?",
    passwordLabel: "Passwort",
    signInButton: "Anmelden",
    signInWithExternal: "Mit {name} anmelden",
    signInWithPasskey: "Mit Passkey anmelden",
    carryOnWithoutSigningIn: "Ohne Anmeldung fortfahren",
    loadFailed:
      "Die Anmeldemöglichkeiten konnten gerade nicht geladen werden. Bitte versuch es gleich noch einmal.",
    passkeyStartFailed:
      "Die Anmeldung mit Passkey konnte gerade nicht starten. Bitte versuch es noch einmal.",
    passkeyNotRecognised: "Dieser Passkey wurde nicht erkannt.",
    nameSignInFailed:
      "Das hat nicht geklappt. Bitte den Inhaber, dein Konto zu prüfen.",
    tooManyPasswordTries:
      "Es gab zu viele falsche Versuche. Bitte warte 15 Minuten oder bitte den Inhaber um ein neues Passwort.",
    tooManyDeviceTries:
      "Auf diesem Gerät gab es zu viele Fehlversuche. Bitte warte 15 Minuten und versuch es noch einmal.",
    wrongPassword: "Dieses Passwort stimmt nicht.",
    enterName: "Bitte gib deinen Namen ein.",
    wrongNameOrPassword: "Der Name oder das Passwort stimmt nicht.",
    signedOutAgain: "Du wurdest abgemeldet. Bitte melde dich erneut an.",
    signedOutWaiting: {
      one: "Du wurdest abgemeldet. 1 von dir erfasster Eintrag ist gespeichert und wird gesendet, wenn du dich anmeldest.",
      other:
        "Du wurdest abgemeldet. {count} von dir erfasste Einträge sind gespeichert und werden gesendet, wenn du dich anmeldest.",
    },
    otherWaitingNamed: {
      one: "1 Eintrag von {name} ist auf diesem Gerät gespeichert und wird gesendet, wenn {name} sich anmeldet.",
      other:
        "{count} Einträge von {name} sind auf diesem Gerät gespeichert und werden gesendet, wenn {name} sich anmeldet.",
    },
    otherWaitingAnonymous: {
      one: "1 früherer Eintrag ist auf diesem Gerät gespeichert und wird gesendet, wenn sich die Person anmeldet, die ihn erfasst hat.",
      other:
        "{count} frühere Einträge sind auf diesem Gerät gespeichert und werden gesendet, wenn sich die Person anmeldet, die sie erfasst hat.",
    },
    passwordFormHeading: "Mit Passwort anmelden",
    yourNameLabel: "Dein Name",
    tapNameFallbackHint:
      "Wenn du dich sonst durch Tippen auf deinen Namen anmeldest, bitte die Inhaberin oder den Inhaber, sich einmal auf diesem Gerät anzumelden oder dir ein Passwort zu geben.",
  },
  bench: {
    whoIsWorking: "Wer arbeitet gerade?",
    digitsEntered: {
      one: "{count} Ziffer eingegeben",
      other: "{count} Ziffern eingegeben",
    },
    deleteLastDigit: "Letzte Ziffer löschen",
    signInButton: "Anmelden",
    thatsNotMe: "Das bin ich nicht",
    noBenchPins:
      "Noch niemand hat eine PIN für gemeinsame Geräte. Der Inhaber kann sie unter Team vergeben.",
    stopBeingStation: "Nicht mehr als gemeinsames Gerät nutzen",
    leaveFailed:
      "Dieses gemeinsame Gerät konnte gerade nicht verlassen werden. Bitte versuch es noch einmal.",
    tooManyPinTries:
      "Es gab zu viele falsche Versuche. Bitte warte 15 Minuten oder bitte den Inhaber um eine neue PIN.",
    wrongPin: "Diese PIN stimmt nicht. Bitte versuche es erneut.",
    signInFailed: "Das hat nicht geklappt. Bitte versuche es erneut.",
  },
  setup: {
    heading: "Hortiplanner einrichten",
    intro:
      "Hortiplanner führt die Aufzeichnungen einer kleinen Gärtnerei: was du aussäst, wo es steht, was es gekostet hat und wer es gekauft hat. Du richtest es für deine Gärtnerei ein, also bist du der Inhaber. Wähle ein Passwort oder speichere einen Passkey auf diesem Handy oder Computer.",
    rulesNote:
      "Die Pflanzengesundheitsregeln in Hortiplanner gelten für England und Wales (APHA). Die Regeln für Steuer und Rechnungen gelten für das Vereinigte Königreich.",
    missingCode:
      "Es wurde noch kein Einrichtungscode festgelegt. Wer Hortiplanner installiert hat, muss ihn in die Einstellungen des Servers eintragen und den Server neu starten. Wie das geht, steht in der Installationsanleitung.",
    openSetupGuide: "Installationsanleitung öffnen",
    alreadySetUp:
      "Hortiplanner ist schon eingerichtet. Lade die Seite neu, um dich anzumelden.",
    setupCodeLabel: "Einrichtungscode",
    setupCodeHint:
      "Er wurde bei der Installation von Hortiplanner festgelegt. Wenn du ihn nicht kennst, frag die Person, die es installiert hat.",
    yourNameLabel: "Dein Name",
    passwordLabel: "Passwort (mindestens 12 Zeichen)",
    usePasswordButton: "Dieses Passwort verwenden",
    createPasskeyButton: "Meinen Passkey erstellen",
    wrongSetupCode: "Dieser Einrichtungscode stimmt nicht.",
    enterNameAndPassword:
      "Bitte gib deinen Namen und ein Passwort mit mindestens 12 Zeichen ein.",
    enterName: "Bitte gib deinen Namen ein.",
    didntFinish:
      "Die Einrichtung wurde nicht abgeschlossen. Bitte versuche es erneut.",
  },
  invite: {
    heading: "Willkommen bei Hortiplanner",
    intro:
      "Speichere einen Passkey auf deinem Smartphone oder wähle ein Passwort.",
    introInviterNursery:
      "{inviter} hat dich zu den Unterlagen von {nursery} eingeladen. Damit hältst du fest, was du mit einer Schale gemacht hast. Wähle zuerst, wie du dich anmelden willst.",
    introNursery:
      "Du wurdest zu den Unterlagen von {nursery} eingeladen. Damit hältst du fest, was du mit einer Schale gemacht hast. Wähle zuerst, wie du dich anmelden willst.",
    introInviter:
      "{inviter} hat dich zu den Unterlagen der Gärtnerei eingeladen. Damit hältst du fest, was du mit einer Schale gemacht hast. Wähle zuerst, wie du dich anmelden willst.",
    introGeneric:
      "Du wurdest zu den Unterlagen der Gärtnerei eingeladen. Damit hältst du fest, was du mit einer Schale gemacht hast. Wähle zuerst, wie du dich anmelden willst.",
    setUpPasskeyButton: "Meinen Passkey einrichten",
    passwordLabel: "Passwort (mindestens 8 Zeichen)",
    usePasswordButton: "Dieses Passwort verwenden",
    expired:
      "Diese Einladung ist abgelaufen oder wurde bereits verwendet. Bitte den Inhaber um eine neue.",
    passwordTooShort: "Ein Passwort muss mindestens 8 Zeichen lang sein.",
    didntFinish: "Das wurde nicht abgeschlossen. Bitte versuche es erneut.",
  },
  externalProblems: {
    unavailable:
      "Die Mitarbeiteranmeldung ist gerade nicht erreichbar. Nutze eine andere Anmeldeart.",
    nameTaken:
      "Jemand hier hat diesen Namen bereits. Melde dich anders an und verbinde deine Mitarbeiteranmeldung danach in deinen Einstellungen.",
    refused:
      "Dieses Konto kann sich nicht anmelden. Bitte den Inhaber, es zu prüfen.",
    alreadyLinked:
      "Diese Mitarbeiteranmeldung ist bereits mit einem anderen Konto verbunden.",
    generic: "Die Anmeldung hat nicht geklappt. Bitte versuche es erneut.",
  },
  passkeyProblems: {
    cancelled:
      "Das wurde abgebrochen oder der Passkey war nicht verfügbar. Bitte versuche es erneut.",
    generic:
      "Mit dem Passkey ist etwas schiefgelaufen. Bitte versuche es erneut.",
  },
} as const;
