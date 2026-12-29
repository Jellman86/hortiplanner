export const auth = {
  appName: "Hortiplanner",
  signIn: {
    heading: "Hortiplanner",
    whoIsSigningIn: "Who's signing in?",
    passwordLabel: "Password",
    signInButton: "Sign in",
    signInWithExternal: "Sign in with {name}",
    signInWithPasskey: "Sign in with passkey",
    carryOnWithoutSigningIn: "Carry on without signing in",
    loadFailed:
      "Sign-in options couldn't be loaded just now. Please try again in a moment.",
    passkeyStartFailed:
      "Passkey sign-in couldn't start just now. Please try again.",
    passkeyNotRecognised: "That passkey wasn't recognised.",
    nameSignInFailed: "That didn't work. Ask the owner to check your account.",
    tooManyPasswordTries:
      "There have been too many wrong tries. Please wait 15 minutes, or ask the owner for a new password.",
    tooManyDeviceTries:
      "There have been too many wrong tries from this device. Please wait 15 minutes and try again.",
    wrongPassword: "That password isn't right.",
    enterName: "Please enter your name.",
    wrongNameOrPassword: "That name or password isn't right.",
    signedOutAgain: "You've been signed out. Please sign in again.",
    signedOutWaiting: {
      one: "You've been signed out. 1 thing you recorded is kept and will send when you sign in.",
      other:
        "You've been signed out. {count} things you recorded are kept and will send when you sign in.",
    },
    otherWaitingNamed: {
      one: "1 thing recorded by {name} is kept on this device and will send when {name} signs in.",
      other:
        "{count} things recorded by {name} are kept on this device and will send when {name} signs in.",
    },
    otherWaitingAnonymous: {
      one: "1 thing recorded earlier is kept on this device and will send when the person who recorded it signs in.",
      other:
        "{count} things recorded earlier are kept on this device and will send when the person who recorded them signs in.",
    },
    passwordFormHeading: "Sign in with your password",
    yourNameLabel: "Your name",
    tapNameFallbackHint:
      "If you normally sign in by tapping your name, ask the owner to sign in once on this device or give you a password.",
  },
  bench: {
    whoIsWorking: "Who's working?",
    digitsEntered: {
      one: "{count} digit entered",
      other: "{count} digits entered",
    },
    deleteLastDigit: "Delete last digit",
    signInButton: "Sign in",
    thatsNotMe: "That's not me",
    noBenchPins:
      "Nobody has a PIN for a shared device yet. The owner can give people one under Staff.",
    stopBeingStation: "Stop being a shared device",
    leaveFailed:
      "This shared device couldn't be left just now. Please try again.",
    tooManyPinTries:
      "There have been too many wrong tries. Please wait 15 minutes, or ask the owner to set a new PIN.",
    wrongPin: "That PIN isn't right. Please try again.",
    signInFailed: "That didn't work. Please try again.",
  },
  setup: {
    heading: "Set up Hortiplanner",
    intro:
      "Hortiplanner keeps the records for a small plant nursery: what you sow, where it is, what it cost and who bought it. You're setting it up for your nursery, so you'll be the owner. Choose a password, or save a passkey on this phone or computer.",
    rulesNote:
      "Hortiplanner's plant health rules are written for England and Wales (APHA). Tax and invoice rules are for the UK.",
    missingCode:
      "No setup code has been chosen yet. Whoever installed Hortiplanner needs to add one to the server's settings and restart it. The setup guide shows how.",
    openSetupGuide: "Open the setup guide",
    alreadySetUp:
      "Hortiplanner has already been set up. Refresh the page to sign in.",
    setupCodeLabel: "Setup code",
    setupCodeHint:
      "This was chosen when Hortiplanner was installed. If you don't know it, ask the person who installed it.",
    yourNameLabel: "Your name",
    passwordLabel: "Password (at least 12 characters)",
    usePasswordButton: "Use this password",
    createPasskeyButton: "Create my passkey",
    wrongSetupCode: "That setup code isn't right.",
    enterNameAndPassword:
      "Please enter your name and a password of at least 12 characters.",
    enterName: "Please enter your name.",
    didntFinish: "Setup didn't finish. Please try again.",
  },
  invite: {
    heading: "Welcome to Hortiplanner",
    intro: "Save a passkey on your phone, or choose a password.",
    introInviterNursery:
      "{inviter} has invited you to {nursery}'s records. You'll use this to say what you've done to a tray. First, choose how you'll sign in.",
    introNursery:
      "You've been invited to {nursery}'s records. You'll use this to say what you've done to a tray. First, choose how you'll sign in.",
    introInviter:
      "{inviter} has invited you to the nursery's records. You'll use this to say what you've done to a tray. First, choose how you'll sign in.",
    introGeneric:
      "You've been invited to the nursery's records. You'll use this to say what you've done to a tray. First, choose how you'll sign in.",
    setUpPasskeyButton: "Set up my passkey",
    passwordLabel: "Password (at least 8 characters)",
    usePasswordButton: "Use this password",
    expired:
      "This invitation has expired or been used. Ask the owner for a new one.",
    passwordTooShort: "A password must be at least 8 characters.",
    didntFinish: "That didn't finish. Please try again.",
  },
  externalProblems: {
    unavailable:
      "The staff login isn't available just now. Use another way to sign in.",
    nameTaken:
      "Someone here already has that name. Sign in another way, then connect your staff login under your settings.",
    refused: "That account can't sign in. Ask the owner to check it.",
    alreadyLinked:
      "That staff login is already connected to someone else's account.",
    generic: "Signing in didn't work. Please try again.",
  },
  passkeyProblems: {
    cancelled:
      "That was cancelled, or the passkey wasn't available. Please try again.",
    generic: "Something went wrong with the passkey. Please try again.",
  },
} as const;
