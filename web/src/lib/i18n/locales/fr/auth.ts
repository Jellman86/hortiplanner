export const auth = {
  appName: "Hortiplanner",
  signIn: {
    heading: "Hortiplanner",
    whoIsSigningIn: "Qui se connecte ?",
    passwordLabel: "Mot de passe",
    signInButton: "Se connecter",
    signInWithExternal: "Se connecter avec {name}",
    signInWithPasskey: "Se connecter avec une clé d'accès",
    carryOnWithoutSigningIn: "Continuer sans se connecter",
    loadFailed:
      "Les options de connexion n'ont pas pu être chargées. Veuillez réessayer dans un instant.",
    passkeyStartFailed:
      "La connexion par clé d'accès n'a pas pu démarrer. Veuillez réessayer.",
    passkeyNotRecognised: "Cette clé d'accès n'a pas été reconnue.",
    nameSignInFailed:
      "La connexion a échoué. Demandez au propriétaire de vérifier votre compte.",
    tooManyPasswordTries:
      "Trop de tentatives erronées. Veuillez patienter 15 minutes ou demander un nouveau mot de passe au propriétaire.",
    tooManyDeviceTries:
      "Trop d'essais incorrects depuis cet appareil. Attendez 15 minutes, puis réessayez.",
    wrongPassword: "Ce mot de passe n'est pas correct.",
    enterName: "Veuillez saisir votre nom.",
    wrongNameOrPassword: "Ce nom ou ce mot de passe est incorrect.",
    signedOutAgain: "Vous avez été déconnecté. Veuillez vous reconnecter.",
    signedOutWaiting: {
      one: "Vous avez été déconnecté. {count} saisie est gardée et sera envoyée à votre prochaine connexion.",
      other:
        "Vous avez été déconnecté. {count} saisies sont gardées et seront envoyées à votre prochaine connexion.",
    },
    otherWaitingNamed: {
      one: "{count} saisie de {name} est gardée sur cet appareil et sera envoyée quand {name} se connectera.",
      other:
        "{count} saisies de {name} sont gardées sur cet appareil et seront envoyées quand {name} se connectera.",
    },
    otherWaitingAnonymous: {
      one: "{count} saisie antérieure est gardée sur cet appareil et sera envoyée quand son auteur se connectera.",
      other:
        "{count} saisies antérieures sont gardées sur cet appareil et seront envoyées quand leur auteur se connectera.",
    },
    passwordFormHeading: "Se connecter avec votre mot de passe",
    yourNameLabel: "Votre nom",
    tapNameFallbackHint:
      "Si vous vous connectez d'habitude en touchant votre nom, demandez au propriétaire de se connecter une fois sur cet appareil ou de vous donner un mot de passe.",
  },
  bench: {
    whoIsWorking: "Qui travaille ici ?",
    digitsEntered: {
      one: "{count} chiffre saisi",
      other: "{count} chiffres saisis",
    },
    deleteLastDigit: "Effacer le dernier chiffre",
    signInButton: "Se connecter",
    thatsNotMe: "Ce n'est pas moi",
    noBenchPins:
      "Personne n'a encore de code PIN pour appareil partagé. Le propriétaire peut en attribuer dans Équipe.",
    stopBeingStation: "Ne plus utiliser comme appareil partagé",
    leaveFailed:
      "Impossible de quitter cet appareil partagé pour le moment. Veuillez réessayer.",
    tooManyPinTries:
      "Trop de tentatives erronées. Veuillez patienter 15 minutes ou demander un nouveau code PIN au propriétaire.",
    wrongPin: "Ce code PIN n'est pas correct. Veuillez réessayer.",
    signInFailed: "Cela n'a pas fonctionné. Veuillez réessayer.",
  },
  setup: {
    heading: "Configurer Hortiplanner",
    intro:
      "Hortiplanner tient les registres d'une petite pépinière : ce que vous semez, où ça se trouve, ce que ça a coûté et qui l'a acheté. Vous l'installez pour votre pépinière, vous en serez donc propriétaire. Choisissez un mot de passe ou enregistrez une clé d'accès sur ce téléphone ou cet ordinateur.",
    rulesNote:
      "Les règles phytosanitaires d'Hortiplanner sont celles d'Angleterre et du pays de Galles (APHA). Les règles de taxe et de facturation sont celles du Royaume-Uni.",
    missingCode:
      "Aucun code d'installation n'a encore été choisi. La personne qui a installé Hortiplanner doit en ajouter un aux réglages du serveur, puis le redémarrer. Le guide d'installation explique comment faire.",
    openSetupGuide: "Ouvrir le guide d'installation",
    alreadySetUp:
      "Hortiplanner est déjà configuré. Actualisez la page pour vous connecter.",
    setupCodeLabel: "Code de configuration",
    setupCodeHint:
      "Il a été choisi lors de l'installation d'Hortiplanner. Si vous ne le connaissez pas, demandez à la personne qui l'a installé.",
    yourNameLabel: "Votre nom",
    passwordLabel: "Mot de passe (au moins 12 caractères)",
    usePasswordButton: "Utiliser ce mot de passe",
    createPasskeyButton: "Créer ma clé d'accès",
    wrongSetupCode: "Ce code de configuration n'est pas correct.",
    enterNameAndPassword:
      "Veuillez saisir votre nom et un mot de passe d'au moins 12 caractères.",
    enterName: "Veuillez saisir votre nom.",
    didntFinish: "La configuration ne s'est pas terminée. Veuillez réessayer.",
  },
  invite: {
    heading: "Bienvenue sur Hortiplanner",
    intro:
      "Enregistrez une clé d'accès sur votre téléphone ou choisissez un mot de passe.",
    introInviterNursery:
      "{inviter} vous invite à rejoindre les données de {nursery}. Vous y noterez ce que vous avez fait sur une plaque. Choisissez d'abord comment vous connecter.",
    introNursery:
      "Vous êtes invité à rejoindre les données de {nursery}. Vous y noterez ce que vous avez fait sur une plaque. Choisissez d'abord comment vous connecter.",
    introInviter:
      "{inviter} vous invite à rejoindre les données de la pépinière. Vous y noterez ce que vous avez fait sur une plaque. Choisissez d'abord comment vous connecter.",
    introGeneric:
      "Vous êtes invité à rejoindre les données de la pépinière. Vous y noterez ce que vous avez fait sur une plaque. Choisissez d'abord comment vous connecter.",
    setUpPasskeyButton: "Configurer ma clé d'accès",
    passwordLabel: "Mot de passe (au moins 8 caractères)",
    usePasswordButton: "Utiliser ce mot de passe",
    expired:
      "Cette invitation a expiré ou a déjà été utilisée. Demandez-en une nouvelle au propriétaire.",
    passwordTooShort: "Le mot de passe doit contenir au moins 8 caractères.",
    didntFinish: "L'opération ne s'est pas terminée. Veuillez réessayer.",
  },
  externalProblems: {
    unavailable:
      "La connexion d'équipe est indisponible pour le moment. Utilisez un autre moyen de connexion.",
    nameTaken:
      "Quelqu'un porte déjà ce nom ici. Connectez-vous autrement, puis associez votre connexion d'équipe dans vos paramètres.",
    refused:
      "Ce compte ne peut pas se connecter. Demandez au propriétaire de le vérifier.",
    alreadyLinked:
      "Cette connexion d'équipe est déjà associée au compte d'une autre personne.",
    generic: "La connexion a échoué. Veuillez réessayer.",
  },
  passkeyProblems: {
    cancelled:
      "L'opération a été annulée ou la clé d'accès n'était pas disponible. Veuillez réessayer.",
    generic: "Un problème est survenu avec la clé d'accès. Veuillez réessayer.",
  },
} as const;
