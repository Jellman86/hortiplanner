export const settings = {
  assistantSettings: {
    usingFree:
      "Vous utilisez {model}, qui est gratuit. Il ne lit pas les photos.",
    usingFreeReadsPhotos:
      "Vous utilisez {model}, qui est gratuit et lit les photos.",
    usingUnder:
      "Vous utilisez {model}, qui coûte moins de 0.1¢ par question. Il ne lit pas les photos.",
    usingUnderReadsPhotos:
      "Vous utilisez {model}, qui coûte moins de 0.1¢ par question et lit les photos.",
    usingAbout:
      "Vous utilisez {model}, qui coûte environ {cents}¢ par question. Il ne lit pas les photos.",
    usingAboutReadsPhotos:
      "Vous utilisez {model}, qui coûte environ {cents}¢ par question et lit les photos.",
    thisMonth: "{amount} ce mois-ci",
    thisMonthQuestions: {
      one: "{amount} ce mois-ci, {count} question",
      other: "{amount} ce mois-ci, {count} questions",
    },
    theAiAssistantSettingsCouldntBe:
      "Les paramètres de l'assistant IA n'ont pas pu être chargés.",
    openroutersListOfModelsCouldntBe:
      "La liste des modèles d'OpenRouter n'a pas pu être chargée. Réessayez plus tard.",
    under01AQuestion: "moins de 0.1¢ par question",
    aboutAQuestion: "environ {each}¢ par question",
    thatKeyDoesntLookRightOpenrouter:
      "Cette clé ne semble pas correcte. Les clés OpenRouter commencent par sk-or-.",
    yourAiAssistantSettingsCouldntBe:
      "Les paramètres de l'assistant IA n'ont pas pu être enregistrés. Veuillez réessayer.",
    theKeyHasBeenTakenAway:
      "La clé a été retirée. Demander à Hortiplanner est donc désactivé jusqu'à ce que vous en ajoutiez une autre.",
    saved: "Enregistré.",
    aiAssistant: "Assistant IA",
    askHortiplannerAnswersQuestionsAboutPlants:
      "Demander à Hortiplanner répond aux questions sur les plantes et sur les données de la pépinière, et regarde des photos de plantes, avec un modèle d'IA que vous choisissez sur OpenRouter. Vous payez à OpenRouter ce qui est consommé. Hortiplanner n'ajoute rien.",
    loadingAiAssistantSettings: "Chargement des paramètres de l'assistant IA…",
    openrouterKey: "Clé OpenRouter",
    aKeyIsSaved: "Une clé est enregistrée.",
    noKeyHasBeenAddedYet: "Aucune clé n'a encore été ajoutée.",
    itHasSpentOfItsLimit: "Elle a dépensé ${spent} sur sa limite de ${limit}.",
    itHasSpentWithNoLimit: "Elle a dépensé ${spent}, sans limite fixée.",
    gettingAKey: "Obtenir une clé",
    signUpAtOpenrouterAndAdd:
      "Inscrivez-vous sur OpenRouter et ajoutez un peu de crédit.",
    goToOpenrouter: "Aller sur OpenRouter",
    createAKeyAndGiveIt:
      "Créez une clé et fixez-lui la limite mensuelle qui vous convient.",
    pasteItHereItsKeptEncrypted:
      "Collez-la ici. Elle est chiffrée et ne sera plus jamais affichée.",
    key: "Clé",
    savedLeaveBlankToKeepIt: "Enregistrée. Laissez vide pour la garder.",
    skOr: "sk-or-…",
    takeTheKeyAway: "Retirer la clé",
    whoCanAsk: "Qui peut poser des questions",
    staffCanAskTooNotOnly:
      "L'équipe peut aussi poser des questions, pas seulement vous",
    eachPersonCanAskUpTo:
      "Chaque personne peut poser jusqu'à 40 questions par heure. Le vrai plafond de dépenses est la limite que vous fixez pour la clé sur openrouter.ai. Par défaut, l'IA ne voit jamais les clients, l'argent ni qui a enregistré le travail, mais les notes sont envoyées telles qu'elles ont été écrites. Hortiplanner vous montre ce qu'ont coûté les questions de chaque personne, jamais ce qui a été demandé. Quand une personne se connecte avec son propre compte, ses conversations sont gardées pour elle seule et vous ne pouvez pas les ouvrir. Elles se trouvent dans la base de données et ses sauvegardes.",
    allowAskHortiplannerToReadNursery:
      "Autoriser Demander à Hortiplanner à lire les finances et les achats de la pépinière (propriétaire seulement)",
    offByDefaultWhenTurnedOn:
      "Désactivé par défaut. Une fois activé, Demander à Hortiplanner peut répondre à vos questions sur les finances, les achats, les factures client, les coûts des lots, les coordonnées des fournisseurs et les passeports phytosanitaires ou expéditions délivrés, quand vous êtes connecté comme propriétaire sur votre propre appareil. L'équipe et les sessions avec PIN sur un appareil partagé ne voient jamais ces données, et l'e-mail, le téléphone et l'adresse des clients ne sont jamais envoyés.",
    model: "Modèle",
    youreUsing: "Vous utilisez {model}.",
    chooseOneThenPressSaveEvery:
      "Choisissez-en un, puis appuyez sur Enregistrer. Tous les modèles de la liste savent faire des recherches.",
    claudeGeminiGpt: "claude, gemini, gpt…",
    onlyOnesThatReadPhotos: "Seulement ceux qui lisent les photos",
    readsPhotos: "{item} · lit les photos",
    noModelsMatchThat: "Aucun modèle ne correspond.",
    spentByEachPerson: "Dépenses par personne",
    inAll: "{inAll} au total",
    nobodyHasAskedAnythingYet: "Personne n'a encore posé de question.",
    theseAreInUsDollarsBecause:
      "Les montants sont en dollars américains, car c'est ainsi qu'OpenRouter facture. Chaque personne autorisée voit ce qu'ont coûté ses propres questions.",
  },
  importSpreadsheet: {
    fileHasRows: {
      one: "{file} contient {count} ligne. Vérifiez à quoi correspond chaque colonne.",
      other:
        "{file} contient {count} lignes. Vérifiez à quoi correspond chaque colonne.",
    },
    rowsLeftOut: {
      one: "La ligne {rows} est laissée de côté.",
      other: "Les lignes {rows} sont laissées de côté.",
    },
    broughtIn: {
      Plants: {
        one: "{count} plante a été importée depuis {file}.",
        other: "{count} plantes ont été importées depuis {file}.",
      },
      Suppliers: {
        one: "{count} fournisseur a été importé depuis {file}.",
        other: "{count} fournisseurs ont été importés depuis {file}.",
      },
      Customers: {
        one: "{count} client a été importé depuis {file}.",
        other: "{count} clients ont été importés depuis {file}.",
      },
    },
    toBringIn: {
      Plants: {
        one: "{count} nouvelle plante à importer.",
        other: "{count} nouvelles plantes à importer.",
      },
      Suppliers: {
        one: "{count} nouveau fournisseur à importer.",
        other: "{count} nouveaux fournisseurs à importer.",
      },
      Customers: {
        one: "{count} nouveau client à importer.",
        other: "{count} nouveaux clients à importer.",
      },
    },
    notYet: {
      Plants: {
        one: "{count} nouvelle plante, mais rien ne sera enregistré tant que toutes les lignes ne sont pas correctes.",
        other:
          "{count} nouvelles plantes, mais rien ne sera enregistré tant que toutes les lignes ne sont pas correctes.",
      },
      Suppliers: {
        one: "{count} nouveau fournisseur, mais rien ne sera enregistré tant que toutes les lignes ne sont pas correctes.",
        other:
          "{count} nouveaux fournisseurs, mais rien ne sera enregistré tant que toutes les lignes ne sont pas correctes.",
      },
      Customers: {
        one: "{count} nouveau client, mais rien ne sera enregistré tant que toutes les lignes ne sont pas correctes.",
        other:
          "{count} nouveaux clients, mais rien ne sera enregistré tant que toutes les lignes ne sont pas correctes.",
      },
    },
    bringIn: {
      Plants: {
        one: "Importer {count} plante",
        other: "Importer {count} plantes",
      },
      Suppliers: {
        one: "Importer {count} fournisseur",
        other: "Importer {count} fournisseurs",
      },
      Customers: {
        one: "Importer {count} client",
        other: "Importer {count} clients",
      },
    },
    plants: "Plantes",
    suppliers: "Fournisseurs",
    customers: "Clients",
    theSpreadsheetColumnsCouldntBeLoaded:
      "Les colonnes du tableur n'ont pas pu être chargées. Veuillez réessayer dans un instant.",
    thatFileHasNoRowsUnder:
      "Ce fichier n'a aucune ligne sous ses en-têtes. Enregistrez le tableur en CSV et réessayez.",
    someOfTheseWereAddedBy:
      "Quelqu'un vient d'ajouter certaines de ces lignes. Veuillez les vérifier à nouveau.",
    upTo2000RowsCan: "Vous pouvez importer jusqu'à 2,000 lignes à la fois.",
    thoseRowsCouldntBeCheckedPlease:
      "Ces lignes n'ont pas pu être vérifiées. Veuillez réessayer.",
    bringInFromASpreadsheet: "Importer depuis un tableur",
    saveTheSpreadsheetAsCsvFirst:
      "Enregistrez d'abord le tableur en CSV (dans Excel, Numbers ou Google Sheets : Exporter ou Télécharger, puis CSV). La première ligne doit contenir les en-têtes des colonnes. Ce qui est déjà enregistré ne change pas.",
    whatsInIt: "Que contient-il ?",
    chooseTheSpreadsheetCsv: "Choisir le tableur (CSV)",
    optional: "{field} (facultatif)",
    notInTheSpreadsheet: "Absent du tableur",
    column: "Colonne {index}",
    matchMoreColumnsMore: "Associer d'autres colonnes (encore {count})",
    chooseTheColumnFor: "Choisissez la colonne pour : {missing}.",
    areAlreadyRecordedAndWillBe: {
      one: "{count} est déjà enregistré et ne changera pas.",
      other: "{count} sont déjà enregistrés et ne changeront pas.",
    },
    row: "Ligne {row} :",
    putThemRightInTheSpreadsheet:
      "Corrigez-les dans le tableur et choisissez-le à nouveau, ou laissez ces lignes de côté.",
    leaveOutThoseRows: "Laisser ces lignes de côté",
    checkTheRows: "Vérifier les lignes",
  },
  staff: {
    signsInWith: {
      password: "Connexion avec un mot de passe.",
      passkey: "Connexion avec une clé d'accès.",
      staffLogin: "Connexion avec l'identifiant d'équipe.",
      passwordOrPasskey: "Connexion avec un mot de passe ou une clé d'accès.",
      passwordOrStaffLogin:
        "Connexion avec un mot de passe ou l'identifiant d'équipe.",
      passkeyOrStaffLogin:
        "Connexion avec une clé d'accès ou l'identifiant d'équipe.",
      anyOfThem:
        "Connexion avec un mot de passe, une clé d'accès ou l'identifiant d'équipe.",
    },
    theStaffListCouldntBeLoaded:
      "La liste de l'équipe n'a pas pu être chargée.",
    nobodySignsInSoEveryDevice:
      "Personne ne se connecte, chaque appareil entre donc directement comme équipe de la pépinière.",
    everyoneSignsInByTappingTheir:
      "Tout le monde se connecte en touchant son nom.",
    eachPersonSignsInTheWay:
      "Chaque personne se connecte de la façon que vous choisissez ici.",
    everyoneNeedsAPasswordPasskeyOr:
      "Tout le monde a besoin d'un mot de passe, d'une clé d'accès ou de l'identifiant d'équipe.",
    theQrCodeCouldntBeDrawn:
      "Le code QR n'a pas pu être créé. Partagez ou copiez plutôt le lien.",
    yourHortiplannerInvitation: "Votre invitation à rejoindre Hortiplanner",
    aPinMustBe4To: "Un code PIN doit contenir entre 4 et 6 chiffres.",
    aPasswordMustBeAtLeast:
      "Le mot de passe doit contenir au moins 8 caractères.",
    theyTapTheirName: "Touche son nom.",
    theySignInByTappingTheir: "Connexion en touchant son nom.",
    tappingTheirNameIsTurnedOff:
      "Toucher son nom est désactivé, donnez donc un mot de passe ou un PIN à cette personne.",
    theySignInWithAShared:
      "Connexion uniquement avec un PIN sur un appareil partagé.",
    theyCantSignInYet: "Ne peut pas encore se connecter.",
    someoneWithThatNameIsAlready: "Quelqu'un porte déjà ce nom dans la liste.",
    thatPersonCouldntBeAddedJust:
      "Cette personne n'a pas pu être ajoutée. Veuillez réessayer.",
    hasBeenAdded: "{addedName} a rejoint la liste.",
    thatInvitationCouldntBeMadeJust:
      "L'invitation n'a pas pu être créée. Veuillez réessayer.",
    theirNewPinHasBeenSaved: "Son nouveau PIN est enregistré.",
    thatPinCouldntBeSavedJust:
      "Ce PIN n'a pas pu être enregistré. Veuillez réessayer.",
    theirPasswordHasBeenSaved: "Son mot de passe est enregistré.",
    thatPasswordCouldntBeSavedJust:
      "Ce mot de passe n'a pas pu être enregistré. Veuillez réessayer.",
    thatTuneIsTooBigUse:
      "Cette mélodie est trop lourde. Prenez un fichier de moins de 4 Mo.",
    thatFileCantBePlayedOn:
      "Ce fichier ne peut pas être lu sur un téléphone. Prenez un MP3, M4A ou WAV.",
    theTuneCouldntBeSavedPlease:
      "La mélodie n'a pas pu être enregistrée. Veuillez réessayer.",
    theSignInTuneHasBeen: "La mélodie de connexion est enregistrée.",
    thatPictureCouldntBeSavedPlease:
      "Cette image n'a pas pu être enregistrée. Veuillez choisir une photo.",
    theirPictureHasBeenSaved: "Sa photo est enregistrée.",
    theirPictureHasBeenRemoved: "Sa photo a été supprimée.",
    thePictureCouldntBeRemovedPlease:
      "La photo n'a pas pu être supprimée. Veuillez réessayer.",
    theirSignInTuneHasBeen: "Sa mélodie de connexion a été supprimée.",
    theTuneCouldntBeRemovedPlease:
      "La mélodie n'a pas pu être supprimée. Veuillez réessayer.",
    nowSignsInByTappingTheir:
      "{name} se connecte maintenant en touchant son nom.",
    thatCouldntBeChangedJustNow:
      "Ce changement n'a pas pu être fait. Veuillez réessayer.",
    willSignInByTappingTheir:
      "{name} se connectera en touchant son nom, sans mot de passe. Toute personne sur le réseau de la pépinière pourrait faire de même.",
    isBackOnTheListSend:
      "{name} est de retour dans la liste. Envoyez une nouvelle invitation ou fixez un mot de passe ou un PIN d'appareil partagé pour rétablir sa connexion.",
    thatPersonCouldntBeRestoredJust:
      "Cette personne n'a pas pu être rétablie. Veuillez réessayer.",
    personalDetailsAndAskHortiplannerConversatio:
      "Les informations personnelles et les conversations avec Hortiplanner de {name} ont été supprimées. Son nom est conservé, car des registres de passeports phytosanitaires britanniques le mentionnent.",
    theirPersonalDetailsAndAskHortiplanner:
      "Ses informations personnelles et ses conversations avec Hortiplanner ont été supprimées, et son nom a été remplacé.",
    thosePersonalDetailsCouldntBeRemoved:
      "Ces informations personnelles n'ont pas pu être supprimées. Veuillez réessayer.",
    removeSAskHortiplannerConversationsAnd:
      "Supprimer les conversations avec Hortiplanner et les informations personnelles de {name} ? Comme des registres de passeports phytosanitaires le mentionnent, son nom sera conservé pour la traçabilité légale.",
    removeSPersonalDetailsAndAsk:
      "Supprimer les informations personnelles et les conversations avec Hortiplanner de {name}, et remplacer son nom sur les travaux passés par « Former staff member » ? Vous ne pourrez pas revenir en arrière.",
    hasLeftTheirPasswordSharedDevice:
      "{name} ne travaille plus ici ? Son mot de passe, son PIN d'appareil partagé, ses clés d'accès, son identifiant d'équipe, sa photo, sa mélodie et ses jetons d'API seront effacés, et cette personne ne pourra plus se connecter.",
    thereMustAlwaysBeAtLeast:
      "Il doit toujours y avoir au moins un propriétaire actif.",
    youCantRemoveYourOwnAccount:
      "Vous ne pouvez pas supprimer votre propre compte.",
    thatPersonCouldntBeMarkedAs:
      "Ce départ n'a pas pu être enregistré. Veuillez réessayer.",
    nowHasOwnerAccess: "{name} a maintenant l'accès propriétaire.",
    removedOwnerAccessFrom: "{name} n'a plus l'accès propriétaire.",
    giveThisPersonAPasswordPasskey:
      "Donnez d'abord à cette personne un mot de passe, une clé d'accès ou l'identifiant d'équipe avant de lui donner l'accès propriétaire.",
    theirOwnerAccessCouldntBeChanged:
      "Son accès propriétaire n'a pas pu être modifié.",
    theirOwnerAccessCouldntBeChanged2:
      "Son accès propriétaire n'a pas pu être modifié. Veuillez réessayer.",
    staff: "Équipe",
    addAPerson: "Ajouter une personne",
    loadingStaff: "Chargement de l'équipe…",
    youCanChangeThisForThe:
      "{level} Vous pouvez changer cela pour toute la pépinière dans Connexion.",
    goToSigningIn: "Aller à Connexion",
    name: "Nom",
    howTheySignIn: "Mode de connexion",
    justTapTheirName: "Toucher simplement son nom",
    aPasswordYouGiveThem: "Un mot de passe que vous donnez",
    sendThemAnInvitation: "Envoyer une invitation",
    addAndInviteThem: "Ajouter et inviter",
    passwordAtLeast8Characters: "Mot de passe (au moins 8 caractères)",
    pinForASharedPhoneOr:
      "PIN pour un téléphone ou une tablette partagés (4 à 6 chiffres, facultatif)",
    addThisPerson: "Ajouter cette personne",
    letThemScanThisWithTheir:
      "Faites-lui scanner ce code avec son téléphone ou envoyez-lui le lien. Il sert une fois, pendant 7 jours.",
    qrCodeOfTheInvitationLink: "Code QR du lien d'invitation",
    share: "Partager",
    copied: "Copié",
    copyLink: "Copier le lien",
    owner: "Propriétaire",
    newPin: "Nouveau PIN",
    savePin: "Enregistrer le PIN",
    newPasswordAtLeastCharacters:
      "Nouveau mot de passe (au moins {value} caractères)",
    savePassword: "Enregistrer le mot de passe",
    picture: "Photo",
    itsShownBesideTheirNameWhen:
      "Elle apparaît à côté de son nom à la connexion, sur les appareils partagés et ici. Chacun peut changer la sienne dans Mon compte.",
    changeThePicture: "Changer la photo",
    chooseAPicture: "Choisir une photo",
    removeThePicture: "Supprimer la photo",
    signInTune: "Mélodie de connexion",
    itPlaysOnSDeviceEach:
      "Elle joue sur l'appareil de {name} à chaque connexion et peut y être désactivée. Fichier MP3, M4A ou WAV de 4 Mo au plus.",
    changeTheTune: "Changer la mélodie",
    chooseATune: "Choisir une mélodie",
    savingTheTune: "Enregistrement de la mélodie…",
    playIt: "L'écouter",
    removeTheTune: "Supprimer la mélodie",
    invitationFor: "Invitation pour {name}",
    inviteByPhone: "Inviter par téléphone",
    setPassword: "Définir un mot de passe",
    signInByNameOnly: "Connexion par le nom seul",
    pictureAndTune: "Photo et mélodie",
    aTuneIsSet: ", avec une mélodie",
    markAsLeft: "Marquer comme parti",
    makeOwner: "Rendre propriétaire",
    removeOwnerAccess: "Retirer l'accès propriétaire",
    removeOwnerAccessFromTheyWill:
      "Retirer l'accès propriétaire à {name} ? Cette personne pourra toujours enregistrer le travail quotidien, mais n'aura plus accès aux finances, aux paramètres ni à la modification des listes.",
    makeAnOwnerTheyWillBe:
      "Donner l'accès propriétaire à {name} ? Cette personne pourra gérer les emplacements, les plantes, les finances, les factures, l'équipe et les paramètres.",
    confirmRemoval: "Confirmer le retrait",
    confirmMakeOwner: "Confirmer l'accès",
    peopleWhoHaveLeft: "Personnes parties",
    welcomeBack: "Réintégrer",
    removePersonalDetails: "Supprimer les informations personnelles",
    personalDetailsRemoved: "Informations personnelles supprimées.",
    personalDetailsRemovedTheirNameIs:
      "Informations personnelles supprimées. Le nom est conservé, car des registres de passeports phytosanitaires le mentionnent.",
  },
  printing: {
    inASentence: {
      PlantLabel: "étiquettes de plante",
      ContainerLabel: "étiquettes de plaque",
      BenchCard: "cartes de tablette",
      PlantPassport: "passeports phytosanitaires",
      PackagePassport: "passeports de colis",
      PlaceLabel: "étiquettes d'emplacement",
      Invoice: "factures client",
    },
    zplZebraCitizenAndPrintersThat:
      "ZPL : Zebra, Citizen et imprimantes compatibles",
    tsplTscAndPrintersThatCopy: "TSPL : TSC et imprimantes compatibles",
    plantLabels: "Étiquettes de plante",
    plant: "Plante",
    trayLabels: "Étiquettes de plaque",
    tray: "Plaque",
    benchCards: "Cartes de tablette",
    benchCard: "Carte de tablette",
    plantPassports: "Passeports phytosanitaires",
    passport: "Passeport",
    packagePassports: "Passeports de colis",
    packagePassport: "Passeport de colis",
    placeLabels: "Étiquettes d'emplacement",
    place: "Emplacement",
    selfAdhesiveSticker: "Étiquette autocollante",
    stickInSoilTag: "Étiquette à piquer",
    loopLockTieTag: "Étiquette à boucle",
    benchCardOrTag: "Carte ou étiquette de tablette",
    gapOrNotchBetweenLabels: "Espace ou encoche entre les étiquettes",
    blackMarkOnTheBacking: "Repère noir au dos du support",
    continuousRollNoGaps: "Rouleau continu (sans espace)",
    thermalTransferResinRibbon: "Transfert thermique (ruban résine)",
    directThermalNoRibbonIndoor: "Thermique direct (sans ruban, intérieur)",
    zebraZt230203DpiEthernet: "Zebra ZT230 (203 dpi, Ethernet)",
    industrialMetalPrinterTakes76Mm:
      "Imprimante industrielle en métal. Accepte les mandrins de 76 mm, les rubans résine de 450 m et les étiquettes à piquer rigides.",
    zebraZt230: "Zebra ZT230",
    zebraZt230Zt410300DpiEthernet: "Zebra ZT230 / ZT410 (300 dpi, Ethernet)",
    highResolutionIndustrialZebraForFine:
      "Zebra industrielle haute résolution pour les petits textes, les QR codes denses et les grands rouleaux.",
    zebraZt300Dpi: "Zebra ZT (300 dpi)",
    zebraGx430tZd421t300Dpi: "Zebra GX430t / ZD421t (300 dpi)",
    compactDesktopZebraForPotStickers:
      "Zebra de bureau compacte pour les autocollants de pots et les passeports phytosanitaires.",
    pottingBenchZebra: "Zebra de la table de rempotage",
    tscTe310Ttp345300Dpi: "TSC TE310 / TTP-345 (300 dpi, TSPL)",
    aDesktopPrinterThatTakes300:
      "Imprimante de bureau qui accepte les rubans résine de 300 m et utilise TSPL.",
    tscLabelPrinter: "Imprimante d'étiquettes TSC",
    citizenClS631300DpiZpl: "Citizen CL-S631 (300 dpi, ZPL)",
    aMetalPrinterThatTakes360:
      "Imprimante en métal qui accepte les rubans de 360 m et les étiquettes à piquer épaisses. Elle parle le langage de Zebra (ZPL).",
    citizenClS631: "Citizen CL-S631",
    usbPrinterViaRaspberryPiP910nd: "Imprimante USB via Raspberry Pi (p910nd)",
    connectsAUsbLabelPrinterThrough:
      "Relie une imprimante d'étiquettes USB par un Raspberry Pi sur le port 9100, 9101 ou 9102.",
    benchPrinterPi: "Imprimante d'atelier (Pi)",
    otherNetworkLabelPrinter: "Autre imprimante d'étiquettes en réseau",
    chooseTheLanguageResolutionAndPort:
      "Choisissez vous-même le langage, la résolution et le port.",
    n200MicronPvcSoilTags76:
      "Étiquettes à piquer en PVC de 200 microns, mandrin de 76 mm, pointe de 25 mm laissée vide",
    bluepoint9825MmStickIn: "Étiquettes à piquer Bluepoint 98 × 25 mm",
    n110Mm300MFullResin: "110 mm × 300 m résine pure (encrage extérieur)",
    leavesThePointed25MmSoil:
      "Laisse vide la pointe de 25 mm pour que le nom et le prix restent au-dessus du terreau.",
    polyTacWetWaterproofPotTray:
      "Autocollants étanches Poly-Tac Wet pour pots et plaques, mandrin de 45 mm",
    bluepoint5134MmPotStickers: "Autocollants de pot Bluepoint 51 × 34 mm",
    waterproofGlossSyntheticLabelsMadeTo:
      "Étiquettes synthétiques brillantes et étanches, faites pour tenir sur des pots humides.",
    standardWaterproofPolypropylenePotTrayAnd:
      "Rouleau standard étanche en polypropylène pour pots, plaques et passeports",
    n5025MmPolypropyleneLabels: "Étiquettes en polypropylène 50 × 25 mm",
    fullResinRibbonOutsideWound: "Ruban résine pure (encrage extérieur)",
    wideWaterproofSyntheticStickersForBench:
      "Autocollants synthétiques larges et étanches pour cartes de tablette et colis",
    n100149MmBenchPackageLabels:
      "Étiquettes de tablette et de colis 100 × 149 mm",
    slim19MmPvcStickIn:
      "Étiquettes à piquer fines en PVC de 19 mm, pointe de 25 mm laissée vide",
    n10019MmSlimStickIn: "Étiquettes à piquer fines 100 × 19 mm",
    mm: "{widthMm} × {heightMm} mm",
    checkThatTheNameAndPrice:
      "Vérifiez que le nom et le prix sont nets, puis frottez l'encre avec un pouce mouillé.",
    scanTheSquareCodeWithA:
      "Scannez le code carré avec un téléphone ou un lecteur USB pour vérifier qu'il se lit.",
    checkThatThePricesAndCare:
      "Vérifiez que les prix et les conseils d'entretien se lisent à un pas de distance.",
    checkThatEveryPartFromA:
      "Vérifiez que toutes les parties, de A à D, sont claires et complètes.",
    checkThatEveryPlantIsListed:
      "Vérifiez que chaque plante figure avec ses propres informations de passeport.",
    scanTheSquareCodeFromAs:
      "Scannez le code carré depuis la plus grande distance à laquelle il servira.",
    thisKindIsMadeForA:
      "Ce type est prévu pour un rouleau plus large, comme 100 × 149 mm. Il risque donc d'être trop petit pour être lu ici.",
    aPlaceLabelIsEasierTo:
      "Une étiquette d'emplacement se scanne mieux sur un rouleau plus large, comme 100 × 149 mm.",
    itsSwitchedOnAndAnsweringIt:
      "Elle est allumée et répond. Elle ne peut rien dire à Hortiplanner sur les étiquettes ou le ruban, vérifiez-les donc vous-même.",
    itHasRunOutOfLabels: "Elle n'a plus d'étiquettes.",
    itHasRunOutOfRibbon: "Elle n'a plus de ruban.",
    itsPrintHeadIsOpen: "Sa tête d'impression est ouverte.",
    itsPaused: "Elle est en pause.",
    itsPrintHeadIsTooHot: "Sa tête d'impression est trop chaude.",
    itsPrintHeadIsTooCold: "Sa tête d'impression est trop froide.",
    itsMemoryIsFull: "Sa mémoire est pleine.",
    labelsAreWaitingToPrint: {
      one: "{count} étiquette attend l'impression.",
      other: "{count} étiquettes attendent l'impression.",
    },
    itsReadyToPrintWithLabels:
      "Elle est prête à imprimer, étiquettes et ruban en place.",
    itsReadyToPrintWithLabels2:
      "Elle est prête à imprimer, étiquettes en place.",
    prints: "Imprime {here}.",
    noLabelsAreSentToThis:
      "Aucune étiquette n'est encore envoyée à cette imprimante.",
    printingHasntBeenMoved: "L'impression n'est pas décalée.",
    printingIsMovedMmRight:
      "L'impression est décalée de {x} mm vers la droite.",
    printingIsMovedMmLeft: "L'impression est décalée de {x} mm vers la gauche.",
    printingIsMovedMmDown: "L'impression est décalée de {y} mm vers le bas.",
    printingIsMovedMmUp: "L'impression est décalée de {y} mm vers le haut.",
    printingIsMovedMmRightAnd:
      "L'impression est décalée de {x} mm vers la droite et de {y} mm vers le bas.",
    printingIsMovedMmRightAnd2:
      "L'impression est décalée de {x} mm vers la droite et de {y} mm vers le haut.",
    printingIsMovedMmLeftAnd:
      "L'impression est décalée de {x} mm vers la gauche et de {y} mm vers le bas.",
    printingIsMovedMmLeftAnd2:
      "L'impression est décalée de {x} mm vers la gauche et de {y} mm vers le haut.",
    mmTipSafeZone: "Pointe de {deadZone} mm laissée vide",
    mmSafeMargin: "Marge de {deadZone} mm laissée vide",
    otherRollLoaded:
      "{printer} contient {roll} ({rollWidth} × {rollHeight} mm), mais cette étiquette mesure {width} × {height} mm. Changez le rouleau dans Paramètres > Imprimantes > Régler et tester, ou ouvrez plutôt le PDF.",
    tipKeptClear:
      "{printer} contient {roll} ({edge} mm laissés vides). Hortiplanner gardera cette pointe vide automatiquement. Choisissez ce rouleau dans Paramètres > Étiquettes pour voir la pointe vide dans l'aperçu.",
  },
  clearRecords: {
    typedWords: "tout effacer",
    clearEveryRecordThisCantBe:
      "Effacer toutes les données ? Vous ne pourrez pas revenir en arrière, sauf en restaurant une sauvegarde.",
    theRecordsCouldntBeCleared: "Les données n'ont pas pu être effacées.",
    startAfresh: "Repartir de zéro",
    thisClearsEveryPlantBatchTray:
      "Ceci efface toutes les plantes, lots, plaques, emplacements, tailles de pots, fournisseurs, achats, recettes de caisse, passeports phytosanitaires, clients et factures, y compris les données d'exemple.",
    itKeepsEveryonesSignInStaff:
      "Les connexions, l'équipe, les appareils partagés, les coordonnées de la pépinière, le logo et les modèles d'étiquettes sont conservés. Les registres de passeports phytosanitaires doivent normalement être gardés trois ans, ne faites donc ceci qu'avant de saisir de vraies données.",
    typeToConfirm: "Saisissez « {words} » pour confirmer",
    clearAllRecords: "Effacer toutes les données",
  },
  labels: {
    plantName: "Nom de la plante",
    latinName: "Nom latin",
    careNotesSunWaterHardiness: "Conseils d'entretien (soleil, eau, rusticité)",
    price: "Prix",
    nurseryName: "Nom de la pépinière",
    plantLabel: "Étiquette de plante",
    sticksOnThePotOrPokes:
      "Se colle sur le pot ou se pique dans le terreau pour que les clients lisent le nom et le prix.",
    bluepointPotSticker: "Autocollant de pot Bluepoint",
    bluepointStickInTag: "Étiquette à piquer Bluepoint",
    careSunWaterHardiness: "Entretien (soleil, eau, rusticité)",
    logo: "Logo",
    benchCard: "Carte de tablette",
    standsOnTheSalesBenchTo:
      "Se pose sur la table de vente et se lit à un pas de distance : comment cultiver la plante et le prix de chaque pot.",
    bluepointWideSticker: "Autocollant large Bluepoint",
    prices: "Prix",
    trayLabel: "Étiquette de plaque",
    goesOnATrayOrPot:
      "Se place sur une plaque ou un lot de pots pour que l'équipe la scanne en enregistrant le travail.",
    placeLabel: "Étiquette d'emplacement",
    goesOnABenchTunnelOr:
      "Se place sur une tablette, un tunnel ou une planche pour que l'équipe la scanne en déplaçant des plaques.",
    plantPassport: "Passeport phytosanitaire",
    theSingleBatchUkPlantPassport:
      "Le UK Plant Passport d'un seul lot délivré par la pépinière. Les parties A à E figurent dans leur propre cadre.",
    theUkPlantPassportLayoutIs:
      "La présentation du UK Plant Passport est fixée par les règles de l'APHA, pour que les parties A à E restent claires et séparées du texte commercial.",
    printsOnAConsignmentBoxOr:
      "S'imprime sur le carton ou le chariot d'une expédition comme UK Plant Passport à plusieurs lignes.",
    thePackagePassportLayoutIsFixed:
      "La présentation du passeport de colis est fixée par les règles de l'APHA. Si un colis demande plusieurs pages, Hortiplanner ouvre le PDF complet pour que rien ne manque.",
    small: "Petit",
    medium: "Moyen",
    large: "Grand",
    mm: "{width} × {height} mm",
    widthAndHeightMustEachBe:
      "La largeur et la hauteur doivent chacune être comprises entre {smallestSize} et {largestSize} mm.",
    theBlankEdgesMustLeaveAt:
      "Les bords vides doivent laisser au moins {smallestPrintable} × {smallestPrintable} mm à imprimer.",
    most4InchLabelPrintersPrint:
      "La plupart des imprimantes d'étiquettes 4 pouces impriment sur {widestPrint} mm de large au plus. Les bords d'une étiquette de {width} mm seraient donc coupés.",
    mmOnTheLeft: "{left} mm à gauche",
    mmOnTheRight: "{right} mm à droite",
    mmAtTheTop: "{top} mm en haut",
    mmAtTheBottom: "{bottom} mm en bas",
    leftBlank: "Laissé vide : {blank}.",
    noEdgesAreLeftBlank: "Aucun bord n'est laissé vide.",
    mmIsTightForLinesLong:
      "{printableWidthMm} × {printableHeightMm} mm, c'est juste pour {enabledCount} lignes. Les noms longs rétrécissent pour tenir, ou vous pouvez masquer un champ ou choisir le petit texte pour une impression plus nette.",
    mmLeavesPlentyOfRoomFor: {
      one: "{printableWidthMm} × {printableHeightMm} mm laisse largement la place pour {count} ligne.",
      other:
        "{printableWidthMm} × {printableHeightMm} mm laisse largement la place pour {count} lignes.",
    },
    labelStylesCouldntBeLoadedJust:
      "Les types d'étiquettes n'ont pas pu être chargés. Veuillez réessayer dans un instant.",
    theSampleLabelCouldntBeDrawn:
      "L'étiquette d'exemple n'a pas pu être créée. Veuillez réessayer dans un instant.",
    theSampleLabelCouldntBeDrawn2:
      "L'étiquette d'exemple n'a pas pu être créée. Vérifiez la connexion et réessayez.",
    yourLayoutIsSavedNewLabels:
      "La présentation est enregistrée : {about}. Les nouvelles étiquettes l'utilisent déjà.",
    pleaseCheckTheSizeItCan:
      "Vérifiez la taille. Chaque côté peut mesurer de {smallestSize} à {largestSize} mm, avec au moins 15 × 15 mm à imprimer.",
    sampleSentTo: "Exemple envoyé à {name} : {about}.",
    thatDidntPrint: "L'impression n'a pas eu lieu.",
    couldNotReachTheServerTo:
      "Le serveur est inaccessible pour l'impression de test. Vérifiez votre connexion et réessayez.",
    labels: "Étiquettes",
    chooseTheSizeOfEachKind:
      "Choisissez la taille de chaque type d'étiquette et ce qui y figure. Toutes les étiquettes imprimées après l'enregistrement utilisent le changement.",
    goToPrinters: "Aller aux imprimantes",
    loadingLabelSettings: "Chargement des paramètres d'étiquettes…",
    labelRollsOrPrintersCouldntBe:
      "Les rouleaux ou les imprimantes n'ont pas pu être chargés, ceux que vous avez enregistrés n'apparaissent donc peut-être pas.",
    whichLabel: "Quelle étiquette",
    labelRoll: "Rouleau d'étiquettes",
    noRollChooseASizeInstead: "Pas de rouleau, choisir une taille",
    theSizeComesFromTheRoll:
      "La taille vient du rouleau, cette étiquette mesure donc {size}.",
    labelSize: "Taille d'étiquette",
    suggested: "{preset} ({note}, conseillé)",
    suggested2: "{preset} (conseillé)",
    anotherSize: "Autre taille…",
    widthMm: "Largeur (mm)",
    heightMm: "Hauteur (mm)",
    measureOneLabelNotTheBacking:
      "Mesurez une étiquette, pas le papier support. La largeur se prend en travers du rouleau.",
    margins: "Marges",
    leaveThePointedEndOfA:
      "Laissez vide la pointe d'une étiquette à piquer, pour que rien ne soit imprimé sur la partie enfoncée dans le terreau. En millimètres.",
    left: "Gauche",
    right: "Droite",
    top: "Haut",
    bottom: "Bas",
    textSize: "Taille du texte",
    aLongNameShrinksAutomaticallySo:
      "Un nom long rétrécit automatiquement pour ne jamais être coupé.",
    additionalItems: "Autres éléments",
    show: "Afficher",
    addALogoUnderNurseryDetails:
      "Ajoutez un logo dans Coordonnées de la pépinière pour qu'il figure sur l'étiquette.",
    goToNurseryDetails: "Aller aux Coordonnées de la pépinière",
    fillInTheNurserysNameUnder:
      "Indiquez le nom de la pépinière dans Coordonnées de la pépinière pour qu'il figure sur l'étiquette.",
    save: "Enregistrer : {about}",
    thisIsntSavedYetSoLabels:
      "Ce n'est pas encore enregistré, les étiquettes s'impriment donc comme avant jusqu'à l'enregistrement.",
    sending: "Envoi…",
    saveAndTestOn: "Enregistrer et tester sur {name}",
    testOn: "Tester sur {name}",
    openTestPdf: "Ouvrir le PDF de test",
  },
  features: {
    sensorsAndClimate: "Capteurs et climat",
    itsOnTurningItOffHides:
      "Activé. Le désactiver masque Climat sous Emplacements et Capteurs sous Paramètres.",
    itsOffTurningItOnBrings:
      "Désactivé. L'activer fait revenir Climat sous Emplacements et Capteurs sous Paramètres.",
    whileItsOffReadingsThatSensors:
      "Tant que c'est désactivé, les mesures envoyées par les capteurs sont refusées.",
    placesMap: "Plan des emplacements",
    itsOnTurningItOffHides2:
      "Activé. Le désactiver masque l'étape du plan à l'ajout d'un emplacement, le plan sur la page de chaque emplacement et Plan sous Paramètres avec ses images satellite.",
    itsOffTurningItOnBrings2:
      "Désactivé. L'activer fait revenir l'étape du plan à l'ajout d'un emplacement, le plan sur la page de chaque emplacement et Plan sous Paramètres avec ses images satellite.",
    plantPassports: "Passeports phytosanitaires britanniques",
    itsOnTurningItOffHides3:
      "Activé. Le désactiver masque les passeports sur les plaques, leur délivrance, les passeports reçus, Passeports phytosanitaires dans la barre latérale, le contrôle phytosanitaire et les expéditions sous + Nouveau, les vérifications Xylella, les numéros de passeport des fournisseurs et le rappel de renouvellement de l'autorisation.",
    itsOffTurningItOnBrings3:
      "Désactivé. L'activer fait revenir les passeports sur les plaques, leur délivrance, les passeports reçus, Passeports phytosanitaires dans la barre latérale, le contrôle phytosanitaire et les expéditions sous + Nouveau, les vérifications Xylella, les numéros de passeport des fournisseurs et le rappel de renouvellement de l'autorisation.",
    motherPlants: "Pieds-mères",
    itsOnTurningItOffHides4:
      "Activé. Le désactiver masque Pieds-mères sous Plantes et le choix d'un pied-mère pour les boutures dans Nouveau lot.",
    itsOffTurningItOnBrings4:
      "Désactivé. L'activer fait revenir Pieds-mères sous Plantes et le choix d'un pied-mère pour les boutures dans Nouveau lot.",
    mothersAlreadyRecordedStillShowOn:
      "Les pieds-mères déjà enregistrés restent visibles sur leurs lots.",
    jobs: "Tâches",
    itsOnTurningItOffHides5:
      "Activé. Le désactiver masque les tâches à faire dans Saisir un travail, la liste de toutes les tâches et le rappel des tâches en retard.",
    itsOffTurningItOnBrings5:
      "Désactivé. L'activer fait revenir les tâches à faire dans Saisir un travail, la liste de toutes les tâches et le rappel des tâches en retard.",
    tradeInvoices: "Factures client",
    itsOnTurningItOffHides6:
      "Activé. Le désactiver masque Factures client sous Ventes, le rappel des factures en retard et les plantes facturées dans Expéditions.",
    itsOffTurningItOnBrings6:
      "Désactivé. L'activer fait revenir Factures client sous Ventes, le rappel des factures en retard et les plantes facturées dans Expéditions.",
    supplierInvoices: "Factures fournisseur",
    itsOnTurningItOffHides7:
      "Activé. Le désactiver masque Factures fournisseur sous Achats et ce qui est dû aux fournisseurs.",
    itsOffTurningItOnBrings7:
      "Désactivé. L'activer fait revenir Factures fournisseur sous Achats et ce qui est dû aux fournisseurs.",
    batchPhotos: "Photos des lots",
    itsOnTurningItOffHides8:
      "Activé. Le désactiver masque la bande de photos sur les plaques, dans Modifier le lot et sur le rapport de suivi.",
    itsOffTurningItOnBrings8:
      "Désactivé. L'activer fait revenir la bande de photos sur les plaques, dans Modifier le lot et sur le rapport de suivi.",
    askHortiplannerAi: "Demander à Hortiplanner (IA)",
    itsOnTurningItOffHides9:
      "Activé. Le désactiver masque Demander à Hortiplanner partout et Assistant IA sous Paramètres.",
    itsOffTurningItOnBrings9:
      "Désactivé. L'activer fait revenir Demander à Hortiplanner partout et Assistant IA sous Paramètres.",
    itAlsoNeedsAnOpenrouterKey:
      "Il faut aussi y ajouter une clé OpenRouter avant que quelqu'un puisse poser une question.",
    costs: "Coûts",
    itsOnTurningItOffHides10:
      "Activé. Le désactiver masque Coûts et recettes sur chaque plaque, la question sur le coût des graines ou des plantes d'un lot sur la plaque et dans Nouveau lot, Coûts à compléter, ce que les plantes ont coûté et rapporté dans Chiffres, le coût de mise en pot dans Réserve de graines, Tailles de pots et le rappel des lots sans coût.",
    itsOffTurningItOnBrings10:
      "Désactivé. L'activer fait revenir Coûts et recettes sur chaque plaque, la question sur le coût des graines ou des plantes d'un lot sur la plaque et dans Nouveau lot, Coûts à compléter, ce que les plantes ont coûté et rapporté dans Chiffres, le coût de mise en pot dans Réserve de graines, Tailles de pots et le rappel des lots sans coût.",
    whileItsOffACostAlready:
      "Tant que c'est désactivé, un coût déjà en attente sur un téléphone est quand même enregistré à l'envoi.",
    salesFromTrays: "Ventes depuis les plaques",
    itsOnTurningItOffHides11:
      "Activé. Le désactiver masque Vendu sur les plaques.",
    itsOffTurningItOnBrings11:
      "Désactivé. L'activer fait revenir Vendu sur les plaques.",
    salesAlreadyRecordedStillShowIn:
      "Les ventes déjà enregistrées restent visibles dans l'historique de chaque plaque et sur le rapport de suivi, et une vente en attente sur un téléphone est quand même enregistrée à l'envoi.",
    sharedDevices: "Appareils partagés",
    itsOnTurningItOffHides12:
      "Activé. Le désactiver masque Appareils partagés sous Paramètres et les PIN d'appareil partagé dans Mon compte et Équipe.",
    itsOffTurningItOnBrings12:
      "Désactivé. L'activer fait revenir Appareils partagés sous Paramètres et les PIN d'appareil partagé dans Mon compte et Équipe.",
    whileItsOffADeviceAlready:
      "Tant que c'est désactivé, un appareil déjà configuré comme appareil partagé affiche la connexion habituelle.",
    thatCouldntBeChangedPleaseTry:
      "Le changement n'a pas pu être fait. Veuillez réessayer.",
    features: "Fonctionnalités",
    turnOffWhatTheNurseryDoesnt:
      "Désactivez ce que la pépinière n'utilise pas, pour que personne ne le voie. C'est masqué partout et pour tous jusqu'à la réactivation. Rien de ce qui est enregistré n'est perdu.",
    theseRulesAreForNurseries:
      "Ces règles concernent les pépinières d'Angleterre et du pays de Galles. Vos registres de traitements sont toujours conservés. Tant que ceci est désactivé, ils se trouvent dans Liste des traitements, sous Plantes.",
    passportsHeldByPlantHealthHold:
      "Impossible de désactiver les passeports phytosanitaires tant que des plantes sont sous blocage phytosanitaire. Ouvrez le Registre phytosanitaire pour voir lesquelles. Une fois le blocage terminé, vous pourrez les désactiver.",
  },
  about: {
    bsd2Clause: "BSD à 2 clauses",
  },
  apiAccess: {
    yourApiTokensCouldNotBe: "Vos jetons d'API n'ont pas pu être chargés.",
    yourBrowserCouldNotCopyThat:
      "Votre navigateur n'a pas pu copier ce texte automatiquement. Sélectionnez-le et copiez-le.",
    pleaseGiveThisTokenAName:
      "Donnez un nom à ce jeton pour vous rappeler à quoi il sert.",
    thatTokenCouldNotBeCreated:
      "Ce jeton n'a pas pu être créé. Choisissez un nom plus court et réessayez.",
    thatTokenCouldNotBeCreated2:
      "Ce jeton n'a pas pu être créé. Veuillez réessayer.",
    revokeAnythingUsingThisTokenWill:
      "Révoquer « {name} » ? Tout ce qui utilise ce jeton perdra l'accès immédiatement.",
    thatTokenCouldNotBeRevoked:
      "Ce jeton n'a pas pu être révoqué. Veuillez réessayer.",
    hasBeenRevokedAndCanNo:
      "« {name} » a été révoqué et ne peut plus être utilisé.",
    apiAccess: "Accès API",
    apiTokensLetAiAgentsAnd:
      "Les jetons d'API permettent à des agents IA et à des scripts de se connecter à Hortiplanner par le point d'accès MCP intégré ou l'API REST, sous votre compte propriétaire. Chaque changement reste dans l'historique de la pépinière, et les jetons n'ont jamais accès aux identifiants, à l'équipe, aux paramètres de la pépinière, aux clés d'IA, de capteurs ou de cartes, aux appareils partagés ni aux autres jetons. Tout jeton peut lire les clients, les factures client, les factures fournisseur, les montants et les exports : ne le confiez qu'à des outils sûrs.",
    mcpEndpoint: "Point d'accès MCP",
    authorizationBearer: "Authorization: Bearer",
    pointYourAiClientAtThis:
      "Indiquez cette adresse Streamable HTTP à votre client IA et envoyez votre jeton dans un en-tête {authorizationBearer}.",
    copiedMcpAddress: "Adresse MCP copiée",
    copyMcpAddress: "Copier l'adresse MCP",
    yourNewTokenFor: "Votre nouveau jeton pour {name}",
    copyThisTokenNowBecauseIt:
      "Copiez ce jeton maintenant, car il ne sera plus affiché une fois ce cadre fermé ou la page quittée. Gardez-le en lieu sûr, comme un mot de passe.",
    copiedToken: "Jeton copié",
    copyToken: "Copier le jeton",
    iHaveSavedIt: "Je l'ai enregistré",
    loadingApiTokens: "Chargement des jetons d'API…",
    createAToken: "Créer un jeton",
    name: "Nom",
    aiAgent: "Agent IA",
    accessLevel: "Niveau d'accès",
    readOnly: "Lecture seule",
    readAndWrite: "Lecture et écriture",
    aReadOnlyTokenCannotChange:
      "Un jeton en lecture seule ne peut rien changer, mais il peut lire toutes les données de la pépinière sous votre compte propriétaire, par MCP et les routes GET de l'API REST, y compris les clients, les factures client, les factures fournisseur, les montants et l'export complet.",
    aReadAndWriteTokenCan:
      "Un jeton en lecture et écriture peut lire toutes les données de la pépinière (y compris les clients, les factures client, les factures fournisseur, les montants et l'export complet), compléter les fournisseurs, logos, plantes, sachets de graines et liens fournisseur par MCP, et modifier des données par l'API REST du propriétaire.",
    createApiToken: "Créer un jeton d'API",
    activeTokens: "Jetons actifs",
    youHaveNoActiveApiTokens:
      "Vous n'avez pas encore de jeton d'API actif. Créez-en un avec le formulaire quand vous voulez connecter un agent IA ou un script.",
    thisTokenStartsWith: "Ce jeton commence par {text}.",
    youCreatedItAndItWas:
      "Vous l'avez créé {createdAt}, dernière utilisation {lastUsedAt}.",
    youCreatedItAndItHas:
      "Vous l'avez créé {createdAt}, et il n'a pas encore servi.",
    revokeToken: "Révoquer le jeton",
    revokedTokens: "Jetons révoqués",
    revoked: "Révoqué",
    thisTokenStartedWith: "Ce jeton commençait par {text}.",
    itHadReadAndWriteAccess:
      "Il avait un accès en lecture et écriture, a été créé {createdAt} et révoqué {revokedAt}.",
    itHadReadOnlyAccessWas:
      "Il avait un accès en lecture seule, a été créé {createdAt} et révoqué {revokedAt}.",
  },
  confirmSignIn: {
    pleaseEnterYourPassword: "Saisissez votre mot de passe.",
    tooManyWrongTriesWait15:
      "Trop d'essais incorrects. Attendez 15 minutes avant de réessayer.",
    thatPasswordIsntRightPleaseTry:
      "Ce mot de passe est incorrect. Veuillez réessayer.",
    youSignedInByTappingYour:
      "La connexion s'est faite en touchant votre nom ou sur un appareil partagé, cette session ne peut donc pas confirmer un mot de passe. Déconnectez-vous et reconnectez-vous avec votre mot de passe ou votre clé d'accès.",
    thisAccountDoesntHaveAPassword:
      "Ce compte n'a pas de mot de passe. Déconnectez-vous et reconnectez-vous avec votre clé d'accès ou la connexion externe.",
    thisSessionCantConfirmYourPassword:
      "Cette session ne peut pas confirmer votre mot de passe. Déconnectez-vous et reconnectez-vous.",
    weCouldntConfirmYourPasswordJust:
      "Votre mot de passe n'a pas pu être confirmé. Veuillez réessayer.",
    youSignedInByTappingYour2:
      "La connexion s'est faite en touchant votre nom ou sur un appareil partagé. Les mots de passe, les accès de l'équipe et les paramètres sensibles ne peuvent donc pas être modifiés ici. Déconnectez-vous et reconnectez-vous avec votre mot de passe ou votre clé d'accès.",
    itsMoreThanTenMinutesSince:
      "Votre connexion date de plus de dix minutes, nous devons donc vérifier que c'est bien vous. Saisissez votre mot de passe pour continuer.",
    yourPassword: "Votre mot de passe",
    checking: "Vérification…",
    confirmAndCarryOn: "Confirmer et continuer",
    itsMoreThanTenMinutesSince2:
      "Votre connexion date de plus de dix minutes, nous devons donc vérifier que c'est bien vous. Déconnectez-vous, reconnectez-vous, puis réessayez.",
  },
  dataAndBackups: {
    backupDetailsCouldntBeLoadedJust:
      "Les informations de sauvegarde n'ont pas pu être chargées. Veuillez réessayer dans un instant.",
    theExampleDataCouldntBeLoaded:
      "Les données d'exemple n'ont pas pu être chargées.",
    theExampleDataHasBeenLoaded:
      "Les données d'exemple sont chargées. Faites un tour, il y a maintenant quelque chose sur chaque écran.",
    dataAndBackups: "Données et sauvegardes",
    checkingBackupsAndData: "Vérification des sauvegardes et des données…",
    backups: "Sauvegardes",
    checking: "Vérification…",
    hortiplannerHasntHeardFromItsBackups:
      "Hortiplanner n'a pas encore de nouvelles de ses sauvegardes.",
    onANewServerThatsExpected:
      "Sur un nouveau serveur, c'est normal jusqu'à la première sauvegarde horaire. Si cela dure, demandez à la personne qui s'occupe du serveur.",
    backupsAreRunning: "Les sauvegardes fonctionnent.",
    backupsMayHaveStoppedRecordsArent:
      "Les sauvegardes se sont peut-être arrêtées. Les données ne sont pas protégées tant que ce n'est pas réparé, prévenez donc la personne qui s'occupe du serveur.",
    lastBackup: "Dernière sauvegarde",
    none: "Aucun",
    lastCopiedAway: "Dernière copie externe",
    theServerBacksHortiplannerUpAnd:
      "Le serveur sauvegarde Hortiplanner et copie la sauvegarde sur un autre ordinateur. Si l'une des deux a plus de quelques heures de retard, l'écran d'accueil le signale.",
    takeEverythingOut: "Tout récupérer",
    thisDownloadsEveryRecordAtOnce:
      "Ceci télécharge toutes les données d'un coup, avec un tableur pour les plantes, les lots, les plaques, tout le travail fait, les factures fournisseur, les factures client, les passeports, les expéditions, etc. Les photos restent dans les sauvegardes.",
    downloadEverything: "Tout télécharger",
    exampleData: "Données d'exemple",
    thisAddsMadeUpPlantsBatches:
      "Ceci ajoute des plantes, lots, emplacements, fournisseurs, achats et factures inventés, pour voir chaque écran rempli avant d'y mettre vos vraies données.",
    loadExampleData: "Charger les données d'exemple",
    hortiplannerAlreadyHasPlantsOrBatches:
      "Hortiplanner contient déjà des plantes ou des lots, on ne peut donc pas ajouter de données d'exemple. Utilisez « Repartir de zéro » ci-dessous pour tout vider d'abord.",
    hortiplannerIsKeepingRealRecordsSo:
      "Hortiplanner contient de vraies données, les données d'exemple et « Repartir de zéro » sont donc désactivés. Les données de passeports phytosanitaires doivent être gardées trois ans.",
  },
  emailSettings: {
    theEmailSettingsCouldntBeLoaded:
      "Les paramètres d'e-mail n'ont pas pu être chargés.",
    weekly: "Chaque semaine",
    theSmtpPortMustBeA:
      "Le port SMTP doit être un nombre entier entre 1 et 65535.",
    theseDigestEmailAddressesDoNot:
      "Ces adresses pour le récapitulatif semblent incorrectes : {invalid}.",
    thoseEmailSettingsCouldNotBe:
      "Ces paramètres d'e-mail n'ont pas pu être enregistrés.",
    theSavedSmtpPasswordHasBeen:
      "Le mot de passe SMTP enregistré a été effacé.",
    yourEmailAndAlertSettingsHave:
      "Vos paramètres d'e-mail et d'alertes ont été enregistrés.",
    yourOutgoingMailSettingsHaveBeen:
      "Vos paramètres d'envoi d'e-mails ont été enregistrés.",
    saveYourEmailSettingsFirstThen:
      "Enregistrez d'abord vos paramètres d'e-mail, puis envoyez un test.",
    enterAnEmailAddressToSend:
      "Saisissez l'adresse e-mail à laquelle envoyer le message de test.",
    couldNotSendTheTestEmail: "L'e-mail de test n'a pas pu être envoyé.",
    testEmailSentTo: "E-mail de test envoyé à {recipients} ({sentAt}).",
    couldNotSendTheAlertDigest:
      "Le récapitulatif des alertes n'a pas pu être envoyé.",
    alertDigestSentTo:
      "Récapitulatif des alertes envoyé à {recipients} ({sentAt}).",
    emailAlerts: "E-mail et alertes",
    connectAnOutgoingMailServerSo:
      "Connectez un serveur d'envoi d'e-mails pour que Hortiplanner vous envoie chaque jour ou chaque semaine la liste de ce qui est à faire, et transmette votre liste de contrôle phytosanitaire à d'autres personnes.",
    loadingEmailSettings: "Chargement des paramètres d'e-mail…",
    emailDisabledTrue: "Email:Disabled=true",
    sendingEmailIsTurnedOffOn:
      "L'envoi d'e-mails est désactivé sur ce serveur par la configuration de l'environnement ({emailDisabledTrue}). Aucun message ne partira tant qu'il ne sera pas réactivé.",
    outgoingMailIsCurrentlyUsingThe:
      "L'envoi d'e-mails utilise actuellement les paramètres d'environnement du serveur. Si vous enregistrez ci-dessous, ce sont les informations SMTP de votre pépinière qui serviront.",
    outgoingMailSmtp: "Envoi d'e-mails (SMTP)",
    smtpMailServer: "Serveur de messagerie SMTP",
    smtpHost: "Hôte SMTP",
    smtpExampleCom: "smtp.example.com",
    port: "Port",
    security: "Sécurité",
    smtpSecurity: "Sécurité SMTP",
    starttlsPort587: "StartTLS (port 587)",
    sslOnConnectPort465: "SSL à la connexion (port 465)",
    unencryptedLocalRelayOnly: "Non chiffré (relais local uniquement)",
    usernameOptional: "Nom d'utilisateur (facultatif)",
    nurseryExampleCom: "nursery@example.com",
    password: "Mot de passe",
    enterThePasswordAgainOrClear:
      "Saisissez à nouveau le mot de passe, ou effacez celui qui est enregistré.",
    leaveBlankToKeepIt: "Laissez vide pour le garder.",
    enterSmtpPassword: "Saisissez le mot de passe SMTP",
    passwordSaved: "Mot de passe enregistré.",
    noPasswordSavedYet: "Aucun mot de passe enregistré.",
    clearSavedPassword: "Effacer le mot de passe enregistré",
    fromAddress: "Adresse d'expédition",
    fromNameOptional: "Nom de l'expéditeur (facultatif)",
    yourNurseryName: "Le nom de votre pépinière",
    saving: "Enregistrement…",
    saveEmailSettings: "Enregistrer les paramètres d'e-mail",
    sendATestEmail: "Envoyer un e-mail de test",
    sendAQuickTestMessageTo:
      "Envoyez un petit message de test pour vérifier que les paramètres du serveur de messagerie fonctionnent.",
    testRecipient: "Destinataire du test",
    ownerExampleCom: "owner@example.com",
    sendingTest: "Envoi du test…",
    sendTestEmail: "Envoyer l'e-mail de test",
    sendingEmailIsTurnedOffOn2:
      "L'envoi d'e-mails est désactivé sur ce serveur.",
    scheduledAlertInspectionDigests:
      "Récapitulatifs programmés des alertes et des contrôles",
    scheduledAlertDigests: "Récapitulatifs d'alertes programmés",
    emailAutomaticAlertsAndInspectionSummaries:
      "Envoyer par e-mail les alertes automatiques et les résumés de contrôles",
    howOften: "À quelle fréquence",
    digestFrequency: "Fréquence du récapitulatif",
    daily: "Chaque jour",
    digestRecipients: "Destinataires du récapitulatif",
    ownerExampleComColleagueExampleCom:
      "owner@example.com, colleague@example.com",
    add: "Ajouter {name}",
    lastDigestSent: "Dernier récapitulatif envoyé : {lastDigestSentAt}.",
    yourScheduledDigestSettingsHaveBeen:
      "Vos paramètres de récapitulatif ont été enregistrés.",
    saveDigestSettings: "Enregistrer les paramètres du récapitulatif",
    sendingDigest: "Envoi du récapitulatif…",
    sendDigestNow: "Envoyer le récapitulatif maintenant",
    recentEmailsSent: "Derniers e-mails envoyés",
    noEmailsHaveBeenSentFrom:
      "Aucun e-mail n'a encore été envoyé depuis Hortiplanner.",
    sent: "Envoyé",
    failed: "Échec",
    to: "À {recipients}",
    connectAMailServerForAlerts:
      "Connectez un serveur d'envoi d'e-mails pour que Hortiplanner vous envoie chaque jour ou chaque semaine la liste de ce qui est à faire.",
  },
  externalSignIn: {
    enterAnHttpsAddressAClient:
      "Saisissez une adresse https, un ID client et un secret client.",
    hortiplannerCouldntReachThatProviderCheck:
      "Hortiplanner n'a pas pu joindre ce fournisseur. Vérifiez l'adresse.",
    thatAddressAnsweredButAsA:
      "Cette adresse a répondu, mais au nom d'un autre fournisseur. Utilisez l'adresse exacte de l'émetteur.",
    giveAnOwnerAPasswordOr:
      "Donnez d'abord un mot de passe ou une clé d'accès à un propriétaire. Sinon, plus personne n'aurait accès avec les droits de propriétaire.",
    staffLoginSettingsCouldntBeLoaded:
      "Les paramètres de l'identifiant d'équipe n'ont pas pu être chargés. Veuillez réessayer dans un instant.",
    savedThisAppliesStraightAway: "Enregistré. C'est valable tout de suite.",
    thatDidntSavePleaseTryAgain:
      "Cela n'a pas été enregistré. Veuillez réessayer.",
    everyoneWillNeedToConnectTheir:
      "Chacun devra reconnecter son identifiant d'équipe, et ceux qui n'ont que ce moyen de se connecter risquent de perdre l'accès. Continuer ?",
    staffLogin: "Identifiant d'équipe",
    thisLetsStaffSignInWith:
      "Ceci permet à l'équipe de se connecter avec un identifiant commun d'un fournisseur OpenID Connect, comme Authentik. Les clés d'accès, mots de passe et codes PIN d'appareils partagés de Hortiplanner continuent de fonctionner.",
    loadingStaffLoginSettings:
      "Chargement des paramètres de l'identifiant d'équipe…",
    offerThisOnTheSignIn: "Le proposer sur la page de connexion",
    providerAddress: "Adresse du fournisseur",
    httpsAuthExampleComApplicationO:
      "https://auth.example.com/application/o/hortiplanner/",
    clientId: "ID client",
    clientSecret: "Secret client",
    enterTheClientSecret: "Saisissez le secret client",
    nameOnTheButton: "Nom sur le bouton",
    groupThatGetsOwnerRightsOptional:
      "Groupe qui a les droits de propriétaire (facultatif)",
    redirectAddress: "Adresse de redirection",
    addThisToTheApplicationAt:
      "Ajoutez-la à l'application chez votre fournisseur.",
    theseComeFromTheServersSettings:
      "Ces valeurs viennent des paramètres du serveur tant que vous n'enregistrez pas ici.",
  },
  labelCanvasEditor: {
    lavenderHidcote: "Lavande 'Hidcote'",
    lavandulaAngustifolia: "Lavandula angustifolia",
    fullSunLowWaterHardyH5: "Plein soleil · Peu d'eau · Rustique (H5)",
    min100MmRem: "min(100%, {width}mm, {value}rem)",
    preview: "Aperçu",
    dragLinesOnThisOrUse:
      "Faites glisser les lignes sur l'étiquette ({stockFormLabel}), ou utilisez la liste en dessous pour les afficher, les masquer et les réordonner.",
    thisLayoutIsFixedByApha:
      "Cette mise en page est fixée par les règles de l'APHA, pour que les parties A à E restent claires et séparées.",
    thisIsHowTheLabelWill:
      "Voici l'étiquette telle qu'elle sera sur le rouleau.",
    previewMode: "Mode d'aperçu",
    arrangeTheFields: "Placer les champs",
    exactPrintPreview: "Aperçu exact de l'impression",
    chooseASizeAndBlankEdges:
      "Choisissez une taille et des bords vides qui laissent au moins 15 × 15 mm pour voir cette étiquette.",
    n0Mm: "0 mm",
    safeMm: "Libre ({top} mm)",
    soilTip: "Pointe",
    safe: "Libre",
    header: "En-tête",
    logo: "[Logo]",
    previewLinesInside: "Lignes de l'aperçu : {labelTitle}",
    prices: "Prix",
    n9Cm350: "9 cm £3.50",
    flipTipSideLeftToRight: "Changer la pointe de côté (de gauche à droite)",
    flipTipSideRightToLeft: "Changer la pointe de côté (de droite à gauche)",
    itemsOnThisLabelTopTo: "Éléments de cette étiquette, de haut en bas",
    hidden: "Masqué",
    hide: "Masquer {fieldLabel}",
    show: "Afficher {fieldLabel}",
    moveUp: "Monter {fieldLabel}",
    moveDown: "Descendre {fieldLabel}",
    aSampleAsItWillPrint: "Exemple tel qu'il sera imprimé : {labelTitle}",
    tipSafeMm: "Pointe libre ({right} mm)",
    sampleShownLargerThanActualSize:
      "Exemple : {labelTitle}, {size} (affiché plus grand qu'en réalité).",
    shadedEdgeStaysBlankForThe:
      "Le bord grisé reste vide pour la pointe à piquer.",
    drawingASample: "Création d'un exemple…",
  },
  labelRolls: {
    labelRollsCouldntBeLoadedJust:
      "Les rouleaux d'étiquettes n'ont pas pu être chargés. Veuillez réessayer dans un instant.",
    theChangesToAreSaved: "Les modifications de {name} sont enregistrées.",
    isAddedChooseItOnThe:
      "{name} est dans la liste. Choisissez ce rouleau sur la page « Régler et tester » de l'imprimante quand vous le posez.",
    youAlreadyHaveARollWith:
      "Vous avez déjà un rouleau de ce nom. Veuillez en choisir un autre.",
    pleaseCheckTheSizesWidthAnd:
      "Vérifiez les dimensions. La largeur et la hauteur vont de 15 à 300 mm, et les bords vides doivent laisser au moins 15 × 15 mm à imprimer.",
    removeWillThenHaveNoRoll:
      "Supprimer {name} ? Plus aucun rouleau ne sera choisi ici : {holders}.",
    remove: "Supprimer {name} ?",
    isRemoved: "{name} n'est plus dans la liste.",
    couldntBeRemovedPleaseTryAgain:
      "{name} n'a pas pu être supprimé. Veuillez réessayer.",
    darkness: "Intensité {darkness}",
    speedInchesASecond: "Vitesse : {speedIps} pouces par seconde",
    mmCore: "Mandrin de {coreMm} mm",
    change: "Modifier {name}",
    addARoll: "Ajouter un rouleau",
    startFromARollWeAlready: "Partir d'un rouleau déjà connu",
    choosingOneFillsInTheForm:
      "En choisir un remplit le formulaire ci-dessous. Vous pouvez tout modifier avant de l'ajouter.",
    rollName: "Nom du rouleau",
    labelShape: "Forme de l'étiquette",
    widthAcrossTheRollMm: "Largeur en travers du rouleau (mm)",
    heightAlongTheRollMm: "Hauteur dans le sens du rouleau (mm)",
    edgesToLeaveBlankMm: "Bords à laisser vides (mm)",
    aStickInTagNeedsIts:
      "Sur une étiquette à piquer, la pointe doit rester vide pour que le nom et le prix soient au-dessus du terreau. Cela fait 25 mm sur une étiquette Bluepoint de 98 × 25 mm.",
    left: "Gauche",
    right: "Droite",
    top: "Haut",
    bottom: "Bas",
    howThePrinterFindsEachLabel: "Comment l'imprimante repère chaque étiquette",
    gap: "Espace",
    gapOrMarkSizeMm: "Taille de l'espace ou de la marque (mm)",
    printMethod: "Mode d'impression",
    moreAboutThisRollOptional: "En savoir plus sur ce rouleau (facultatif)",
    darknessSpeedAndCoreSizeAre:
      "L'intensité, la vitesse et le mandrin sont facultatifs, vous pouvez donc les laisser vides. La page « Régler et tester » d'une imprimante aide à trouver la bonne intensité.",
    ribbonToUseOptional: "Ruban à utiliser (facultatif)",
    resin110Mm300M: "Résine, 110 mm × 300 m",
    darkness0To30Optional: "Intensité, de 0 à 30 (facultatif)",
    speedInInchesASecond1:
      "Vitesse en pouces par seconde, de 1 à 12 (facultatif)",
    n3Or4: "3 ou 4",
    coreSizeInMmOptional: "Taille du mandrin en mm (facultatif)",
    n76Or45: "76 ou 45",
    notesOptional: "Notes (facultatif)",
    saveTheRoll: "Enregistrer le rouleau",
    addTheRoll: "Ajouter le rouleau",
    labelRolls: "Rouleaux d'étiquettes",
    labelRolls2: "les rouleaux d'étiquettes",
    keepTheRollsYouBuyHere:
      "Notez ici les rouleaux que vous achetez, pour que les étiquettes soient à la bonne taille. Quand vous en posez un, choisissez-le sur la page « Régler et tester » de l'imprimante.",
    goToPrinters: "Aller aux imprimantes",
    loadingLabelRolls: "Chargement des rouleaux d'étiquettes…",
    yourLabelRolls: "Vos rouleaux d'étiquettes",
    loadedIn: "Posé dans {holders}",
    remove2: "Supprimer {name}",
    youHaventAddedAnyRollsYet:
      "Vous n'avez pas encore ajouté de rouleau. Choisissez « Ajouter un rouleau » pour partir d'un rouleau déjà connu ou saisir vos propres dimensions.",
  },
  mapSettings: {
    mapSettingsCouldntBeLoadedJust:
      "Les paramètres du plan n'ont pas pu être chargés. Veuillez réessayer dans un instant.",
    replaceThePicturePlacesDrawnOn:
      "Remplacer l'image ? Les emplacements dessinés dessus gardent leurs contours. Si la nouvelle montre la pépinière autrement, redessinez-les.",
    thatPictureCouldntBeUsedUse:
      "Cette image n'a pas pu être utilisée. Prenez une photo ou un plan en JPEG, PNG ou WebP.",
    thePictureHasBeenSavedAnd:
      "L'image est enregistrée, et les emplacements se dessinent maintenant dessus.",
    thatChangeCouldntBeSavedJust:
      "Cette modification n'a pas pu être enregistrée. Veuillez réessayer.",
    placesAreDrawnOnYourPicture:
      "Les emplacements se dessinent sur votre image.",
    placesAreDrawnOnTheMap: "Les emplacements se dessinent sur la carte.",
    removeThePicturePlacesDrawnOn:
      "Supprimer l'image ? Les emplacements dessinés dessus restent enregistrés et réapparaîtront si une image est ajoutée.",
    thePictureCouldntBeRemovedJust:
      "L'image n'a pas pu être supprimée. Veuillez réessayer.",
    thePictureHasBeenRemovedSo:
      "L'image a été supprimée, les emplacements se dessinent donc sur la carte.",
    theSatelliteKeyHasBeenSaved:
      "La clé satellite est enregistrée, et le plan des emplacements l'utilise maintenant.",
    theSatelliteKeyHasBeenRemoved:
      "La clé satellite a été supprimée, le plan des emplacements affiche donc une carte des rues.",
    thatDoesntLookLikeAnEsri: "Cela ne ressemble pas à une clé Esri.",
    map: "Plan",
    thisSetsThePictureBehindThe:
      "Ceci choisit l'image de fond du plan dans Emplacements, sur laquelle les emplacements de la pépinière sont dessinés.",
    loadingMapSettings: "Chargement des paramètres du plan…",
    placesAreDrawnOnYourOwn:
      "Les emplacements se dessinent sur votre propre image.",
    theMapIsShowingSatellitePictures:
      "La carte affiche des images satellite d'Esri.",
    theMapIsShowingAStreet:
      "La carte affiche une carte des rues d'OpenStreetMap. Ajoutez une clé satellite ou votre propre image pour dessiner le contour des serres.",
    satellitePictures: "Images satellite",
    theMapUnderPlacesShowsSatellite:
      "Avec une clé gratuite, le plan dans Emplacements affiche des images satellite d'Esri. Sans clé, il affiche une carte des rues.",
    gettingAKey: "Obtenir une clé",
    signUpForAFreeArcgis: "Créez un compte ArcGIS Location Platform gratuit.",
    goToArcgis: "Aller sur ArcGIS",
    createAnApiKeyAndTick:
      "Créez une clé API et cochez ses droits sur les fonds de carte, ainsi que le géocodage pour trouver des lieux par adresse.",
    limitItToThisAddressSo:
      "Limitez-la à cette adresse, {origin}, pour qu'elle ne puisse pas servir ailleurs.",
    pasteItHereTheFreeAllowance:
      "Collez-la ici. L'usage gratuit dépasse largement les besoins d'une pépinière.",
    esriApiKey: "Clé API Esri",
    saveKey: "Enregistrer la clé",
    removeKey: "Supprimer la clé",
    pasteAnEsriApiKeyAbove: "Collez d'abord une clé API Esri ci-dessus.",
    yourOwnPicture: "Votre propre image",
    noKeyUploadAnAerialPhoto:
      "Pas de clé ? Importez une photo aérienne, une prise de vue par drone ou un plan de la pépinière, et dessinez les emplacements dessus. Les emplacements dessinés sur l'image et sur la carte restent séparés, car les deux ne se superposent pas.",
    theNurseryFromAboveAsPlaces:
      "La pépinière vue de dessus, telle que les emplacements y sont dessinés",
    drawPlacesOn: "Dessiner les emplacements sur",
    satelliteMap: "Carte satellite",
    streetMap: "Carte des rues",
    thisPicture: "Cette image",
    replaceThePicture: "Remplacer l'image",
    uploadAPicture: "Importer une image",
    removeThePicture: "Supprimer la photo",
  },
  nurseryDetails: {
    theNurserysDetailsCouldntBeLoaded:
      "Les coordonnées de la pépinière n'ont pas pu être chargées.",
    theNurserysDetailsHaveBeenSaved:
      "Les coordonnées de la pépinière ont été enregistrées.",
    aPlantHealthRegistrationNumberIs:
      "Un numéro d'enregistrement phytosanitaire est déjà enregistré, il n'a donc pas été effacé. Rechargez la page pour le voir.",
    thoseDetailsCouldntBeSaved:
      "Ces informations n'ont pas pu être enregistrées.",
    theLogoMustBeAPng:
      "Le logo doit être une image PNG ou JPEG de moins de 2 Mo.",
    theNurserysLogoHasBeenUpdated: "Le logo de la pépinière a été mis à jour.",
    theLogoCouldntBeRemovedPlease:
      "Le logo n'a pas pu être supprimé. Veuillez réessayer.",
    theNurserysLogoHasBeenRemoved: "Le logo de la pépinière a été supprimé.",
    nurseryDetails: "Coordonnées de la pépinière",
    theseAreShownOnInvoicesLabels:
      "Ces informations figurent sur les factures, les étiquettes et les passeports phytosanitaires.",
    loadingTheNurserysDetails: "Chargement des coordonnées de la pépinière…",
    theNursery: "La pépinière",
    name: "Nom",
    soleTradersShouldIncludeTheirOwn:
      "Les entrepreneurs individuels doivent indiquer leur propre nom en plus du nom commercial. Les sociétés doivent utiliser leur dénomination sociale.",
    address: "Adresse",
    phone: "Téléphone",
    email: "E-mail",
    website: "Site web",
    plantHealthRegistrationNumber: "Numéro d'enregistrement phytosanitaire",
    vatNumber: "numéro de TVA",
    registeredForVatSoInvoicesCharge:
      "Assujettie à la TVA, les factures la comptent donc",
    daysCustomersHaveToPay: "Délai de paiement des clients, en jours",
    howCustomersShouldPayYouOptional:
      "Comment vos clients doivent vous payer (facultatif)",
    accountNameSortCodeAndAccount:
      "Nom du compte, code banque et numéro de compte, ou votre moyen de paiement préféré",
    printedOnEveryInvoiceYouIssue:
      "Imprimé sur chaque facture émise à partir de maintenant.",
    countSpendingOnItemsThatArent:
      "Compter les dépenses qui ne sont pas pour la pépinière",
    doYouSellPlantsToBusinesses:
      "Vendez-vous des plantes à des entreprises, ou en ligne, par téléphone ou par courrier ?",
    yesToBusinessesByPostCourier:
      "Oui, ou nous déplaçons des plantes à plus de 10 miles (16 km) vers un autre de nos sites",
    noOnlyInPersonToHome:
      "Non, seulement en personne à des jardiniers amateurs",
    areYouAuthorisedByAphaTo:
      "L'APHA vous autorise-t-elle à délivrer des passeports phytosanitaires britanniques ?",
    inEnglandAndWalesThisIs:
      "En Angleterre et au pays de Galles, il y a deux étapes distinctes auprès de l'APHA : d'abord s'enregistrer comme opérateur professionnel, puis demander l'autorisation de délivrer des passeports phytosanitaires. L'enregistrement en ligne sur eDomero est gratuit (le formulaire papier AppAUTH coûte £20.66). L'inspection annuelle coûte £61.58 par tranche de 15 minutes (minimum £123.16).",
    yesAphaHasAuthorisedUsTo:
      "Oui, l'APHA nous autorise à délivrer des passeports phytosanitaires britanniques",
    notYet: "Pas encore",
    imNotSure: "Je ne sais pas",
    hortiplannerWontIssueUkPlantPassports:
      "Hortiplanner ne délivrera pas de passeports phytosanitaires britanniques tant que vous n'aurez pas confirmé l'autorisation de l'APHA ci-dessus.",
    registerAsAnOperatorGovUk:
      "S'enregistrer comme opérateur (GOV.UK, en anglais)",
    issuingPassportsGuideGovUk:
      "Guide pour délivrer des passeports (GOV.UK, en anglais)",
    plantHealthAuthorisationRenewsOn:
      "Renouvellement de l'autorisation phytosanitaire le",
    noRenewalDate: "Aucune date de renouvellement",
    hortiplannerRemindsYouSixWeeksBefore:
      "Hortiplanner vous le rappelle six semaines avant, pour que l'inspection puisse être réservée.",
    removeThePlantHealthRegistrationNumber:
      "Supprimer le numéro d'enregistrement phytosanitaire ({savedRegistrationNumber}) ? Sans lui, on ne peut pas délivrer de passeports phytosanitaires.",
    removeItAndSave: "Supprimer et enregistrer",
    keep: "Garder {savedRegistrationNumber}",
    saveDetails: "Enregistrer",
    logo: "Logo",
    theNurserysLogo: "Le logo de la pépinière",
    aOneColourLogoPrintsBest:
      "Un logo d'une seule couleur s'imprime le mieux sur une imprimante thermique.",
    changeTheLogo: "Changer le logo",
    addALogo: "Ajouter un logo",
    removeTheLogo: "Supprimer le logo",
    shownOnInvoicesAndLabels:
      "Ces informations figurent sur les factures et les étiquettes.",
    anOrderTakenOnlineCounts:
      "Une commande passée en ligne, par téléphone ou par courrier compte, même si vous la livrez vous-même.",
  },
  printerAdjust: {
    thisPrintersSettingsCouldntBeLoaded:
      "Les paramètres de cette imprimante n'ont pas pu être chargés. Veuillez réessayer dans un instant.",
    thePrinterCouldntDoThatPlease:
      "L'imprimante n'a pas pu le faire. Vérifiez-la et réessayez.",
    isLoadedAndThePrinterNow:
      "{name} est maintenant le rouleau choisi, et l'imprimante utilise ses réglages. Une fois le rouleau posé, calibrez les capteurs.",
    noRollIsChosenNowSo:
      "Aucun rouleau n'est choisi, les tests utilisent donc les tailles enregistrées dans Étiquettes.",
    theRollCouldntBeChangedPlease:
      "Le rouleau n'a pas pu être changé. Veuillez réessayer.",
    thePrinterIsFeedingAFew:
      "L'imprimante fait avancer quelques étiquettes pour trouver où chacune commence. Quand elle s'arrête, imprimez la règle d'alignement.",
    theSensorsCouldntBeCalibratedPlease:
      "Les capteurs n'ont pas pu être calibrés. Vérifiez l'imprimante et réessayez.",
    thatDidntPrintPleaseCheckThe:
      "L'impression n'a pas marché. Vérifiez l'imprimante et réessayez.",
    printTheRulerAgainToCheck: "{x} Imprimez à nouveau la règle pour vérifier.",
    thePrintPositionCouldntBeSaved:
      "La position d'impression n'a pas pu être enregistrée. Veuillez réessayer.",
    thePositionIsSavedPrintThe:
      "La position est enregistrée. {x} Imprimez à nouveau la règle pour vérifier.",
    pleaseCheckThoseNumbersPrintingCan:
      "Vérifiez ces nombres. L'impression peut se déplacer jusqu'à 25 mm à gauche ou à droite, et jusqu'à {mostDown} mm vers le haut ou le bas.",
    theSpeedIsSaved: "La vitesse est enregistrée",
    thePrintersOwn: "celle de l'imprimante",
    theDarknessIsNow: "L'intensité est maintenant {level}",
    andItsKeptFor: "{what}, et ce réglage est gardé pour {name}.",
    pleaseCheckThoseNumbersDarknessCan:
      "Vérifiez ces nombres. L'intensité va de 0 à {darkest}, et la vitesse de 1 à 12 pouces par seconde.",
    thePrinterSettingsAreSavedCalibrate:
      "Les réglages de l'imprimante sont enregistrés. Calibrez à nouveau les capteurs si vous avez changé sa façon de repérer les étiquettes.",
    pleaseCheckTheGapItCan: "Vérifiez l'espace. Il peut aller de 0 à 25 mm.",
    removeItsLabelsWillOpenAs:
      "Supprimer {name} ? Ses étiquettes s'ouvriront en PDF jusqu'à ce qu'une autre imprimante les prenne en charge.",
    thePrinterCouldntBeRemovedPlease:
      "L'imprimante n'a pas pu être supprimée. Veuillez réessayer.",
    adjustAndTest: "Régler et tester {name}",
    adjustAndTest2: "Régler et tester",
    adjustingAndTestingAPrinter: "le réglage et le test d'une imprimante",
    loadingPrinterSettings: "Chargement des réglages de l'imprimante…",
    workThroughTheseInOrderWhen:
      "Suivez ces étapes dans l'ordre quand l'imprimante est neuve ou que vous avez changé de rouleau. Ensuite, n'utilisez que ce qu'il vous faut.",
    isItReady: "Est-elle prête ?",
    hortiplannerAsksThePrinterHowIt:
      "Hortiplanner demande son état à l'imprimante, sans utiliser d'étiquette.",
    checking: "Vérification…",
    checkThePrinter: "Vérifier l'imprimante",
    resumePrinting: "Reprendre l'impression",
    itsAPrintingDotsAnInch:
      "C'est une {model} qui imprime {dotsPerInch} points par pouce, avec le micrologiciel {firmware}.",
    itsAPrintingDotsAnInch2:
      "C'est une {model} qui imprime {dotsPerInch} points par pouce.",
    itsAWithFirmware: "C'est une {model}, avec le micrologiciel {firmware}.",
    itsA: "C'est une {model}.",
    itAnsweredFromInMs:
      "Elle a répondu depuis {resolvedAddress} en {latencyMs} ms.",
    roll: "Rouleau",
    rollLoadedInThisPrinter: "Rouleau posé dans cette imprimante",
    noRollChosen: "Aucun rouleau choisi",
    addTheRollsYouBuyFirst:
      "Ajoutez d'abord les rouleaux que vous achetez, pour que les tests soient à la bonne taille.",
    goToLabelRolls: "Aller aux rouleaux d'étiquettes",
    useThisRibbon: "{loadedStock}. Utilisez ce ruban : {ribbonNote}.",
    calibrateAfterFittingARollSo:
      "Calibrez après avoir posé un rouleau, pour que l'imprimante trouve où commence chaque étiquette. Elle fait avancer 2 à 4 étiquettes.",
    sending: "Envoi…",
    calibrateSensors: "Calibrer les capteurs",
    lineItUp: "Aligner",
    printTheRulerThenCheckThat:
      "Imprimez la règle, puis vérifiez que les quatre lignes extérieures sont sur l'étiquette et que le cadre grisé tombe sur la pointe.",
    printTheRulerThenCheckThat2:
      "Imprimez la règle, puis vérifiez que les quatre lignes extérieures sont sur l'étiquette.",
    ifNotMoveThePrintingAnd:
      "Sinon, déplacez l'impression et imprimez-la à nouveau.",
    theAlignmentRulerIsOnIts:
      "La règle d'alignement est en route vers l'imprimante.",
    printAlignmentRuler: "Imprimer la règle d'alignement",
    moveThePrinting: "Déplacer l'impression",
    left05Mm: "Gauche 0.5 mm",
    right05Mm: "Droite 0.5 mm",
    up05Mm: "Haut 0.5 mm",
    down05Mm: "Bas 0.5 mm",
    undoAllMoves: "Annuler tous les déplacements",
    orTypeTheExactPosition: "Ou saisissez la position exacte",
    rightMm: "Droite (mm)",
    downMm: "Bas (mm)",
    turnTheLabel: "Tourner l'étiquette",
    notTurned: "Non tournée",
    n90Clockwise: "90° à droite",
    upsideDown: "À l'envers",
    n270Clockwise: "270° à droite",
    useAMinusNumberToMove:
      "Utilisez un nombre négatif pour aller vers la gauche ou vers le haut.",
    saveThePosition: "Enregistrer la position",
    darknessAndSpeed: "Intensité et vitesse",
    thisPrinterIsUsingItsOwn: "Cette imprimante utilise sa propre intensité.",
    theDarknessIsOnAScale:
      "L'intensité est de {darkness}, sur une échelle de 0 à {darkest}.",
    saveDarknessAndSpeedForThis:
      "Garder l'intensité et la vitesse pour ce rouleau",
    eachTimeYouLoadTheDarkness:
      "Chaque fois que vous choisissez {name}, l'intensité et la vitesse enregistrées ici reviennent.",
    thisChangesThePrinterForNow:
      "Ceci règle l'imprimante pour l'instant. Choisir à nouveau {name} rétablit l'intensité et la vitesse du rouleau.",
    changeTheDarkness: "Changer l'intensité",
    lighter: "Plus clair",
    darker: "Plus foncé",
    notSureWhichIsBestA:
      "Vous ne savez pas laquelle choisir ? Le test d'intensité imprime 5 étiquettes, chacune un peu plus foncée que la précédente, avec son numéro.",
    fiveLabelsAreOnTheirWay:
      "Cinq étiquettes sont en route. Frottez chacune avec le pouce mouillé, puis enregistrez le numéro le plus net qui ne bave pas.",
    printDarknessSweep: "Imprimer le test d'intensité",
    saveTheBestDarkness: "Enregistrer la meilleure intensité",
    save: "Enregistrer {level}",
    speedInInchesASecond1: "Vitesse en pouces par seconde, de 1 à 12",
    thePrintersOwn2: "Celle de l'imprimante",
    saveTheSpeed: "Enregistrer la vitesse",
    printASample: "Imprimer un exemple",
    samplesAreDrawnToFitThe:
      "Les exemples sont faits à la taille de {name}. Le type qui convient le mieux est déjà choisi.",
    samplesAreTheSizeSavedUnder:
      "Les exemples ont la taille enregistrée dans Étiquettes, car aucun rouleau n'est choisi.",
    kindOfLabel: "Type d'étiquette",
    theSampleIsOnItsWay: "L'exemple est en route vers l'imprimante.",
    printSample: "Imprimer un exemple",
    morePrinterControls: "Autres commandes de l'imprimante",
    printMethod: "Mode d'impression",
    leaveThePrintersOwnSetting: "Laisser le réglage de l'imprimante",
    howItFindsEachLabel: "Comment elle repère chaque étiquette",
    savePrinterSettings: "Enregistrer les réglages de l'imprimante",
    theLabelsWaitingInThePrinter:
      "Les étiquettes en attente dans l'imprimante ont été effacées.",
    clearThePrintQueue: "Vider la file d'impression",
    thePrinterWillKeepTheseSettings:
      "L'imprimante gardera ces réglages même une fois éteinte.",
    saveSettingsToThePrintersMemory:
      "Enregistrer les réglages dans la mémoire de l'imprimante",
    thePrinterIsPrintingAList:
      "L'imprimante imprime la liste de ses propres réglages.",
    printPrinterConfiguration: "Imprimer la configuration de l'imprimante",
    removeThisPrinter: "Supprimer cette imprimante",
    thisPrinterIsntHereAnyMore:
      "Cette imprimante n'est plus là. Elle a peut-être été supprimée sur un autre appareil.",
    goToPrinters: "Aller aux imprimantes",
  },
  printerWizard: {
    printerModel: "Modèle d'imprimante",
    networkAndTest: "Réseau et test",
    rollAndLabels: "Rouleau et étiquettes",
    zebraZt230: "Zebra ZT230",
    enterThePrintersIpAddressOr:
      "Saisissez d'abord l'adresse IP ou le nom réseau de l'imprimante.",
    hortiplannerReachedThePrinterAt:
      "Hortiplanner a joint l'imprimante à l'adresse {resolvedAddress}.",
    itsA: "C'est une {model}.",
    checkTheAddressForExample192:
      "Vérifiez l'adresse (par exemple 192.168.110.50, sans http://) et le port (en général 9100).",
    couldNotReachTheServerTo:
      "Impossible de joindre le serveur pour tester l'imprimante. Vérifiez votre connexion et réessayez.",
    giveThisPrinterAClearName:
      "Donnez d'abord un nom clair à cette imprimante.",
    enterThePrintersIpAddressOr2:
      "Saisissez l'adresse IP ou le nom réseau de l'imprimante (sans http://).",
    saved: "{name} : c'est enregistré.",
    theresAlreadyAPrinterWithThat: "Il y a déjà une imprimante de ce nom.",
    pleaseCheckThePrinterAddressPort:
      "Vérifiez l'adresse, le port et les valeurs de calibrage de l'imprimante.",
    edit: "Modifier {name}",
    setUpALabelPrinter: "Installer une imprimante d'étiquettes",
    chooseAPrinterModelPreset: "Choisir un modèle d'imprimante",
    printerName: "Nom de l'imprimante",
    pottingBenchZebraZt230: "Zebra ZT230 du poste de rempotage",
    printerLanguage: "Langage de l'imprimante",
    printHeadResolution: "Résolution de la tête d'impression",
    n203DotsAnInch: "203 points par pouce",
    n300DotsAnInch: "300 points par pouce",
    n600DotsAnInch: "600 points par pouce",
    printMethod: "Mode d'impression",
    maxPrintableWidthMm: "Largeur d'impression maximale (mm)",
    choosingAPresetAboveFillsIn:
      "Choisir un modèle ci-dessus remplit le langage, les points par pouce et la largeur maximale. Pour un autre modèle, consultez la fiche technique de l'imprimante.",
    reserveAFixedIpAddressFor:
      "Réservez une adresse IP fixe pour l'imprimante sur votre box ou routeur, pour qu'elle ne change jamais. La plupart des imprimantes impriment leur adresse IP si vous maintenez le bouton d'avance ou d'annulation.",
    ipAddressOrNetworkName: "Adresse IP ou nom réseau",
    port: "Port",
    checking: "Vérification…",
    checkThePrinterNoLabel: "Vérifier l'imprimante (sans étiquette)",
    useDotsAnInch: "Utiliser {detectedDpi} points par pouce",
    leaveTheGapAt2Mm:
      "Laissez l'espace à 2 mm pour la plupart des rouleaux, ou vide pour garder le réglage de l'imprimante.",
    rollCurrentlyLoadedInThisPrinter:
      "Rouleau posé en ce moment dans cette imprimante",
    noRollChosen: "Aucun rouleau choisi",
    thePrinterTakesOnTheRolls:
      "L'imprimante prend les réglages du rouleau, comme l'intensité et la vitesse. Vous pourrez choisir un autre rouleau plus tard dans « Régler et tester ».",
    whichLabelsPrintHere: "Quelles étiquettes s'impriment ici",
    darkness0To15LeaveBlank:
      "Intensité (de 0 à 15, vide pour celle de l'imprimante)",
    darkness0To30LeaveBlank:
      "Intensité (de 0 à 30, vide pour celle de l'imprimante)",
    n20ForResin: "20 pour la résine",
    n3Or4ForResin: "3 ou 4 pour la résine",
    darknessAndSpeedAreOptionalSo:
      "L'intensité et la vitesse sont facultatives. Vous pouvez les laisser vides et les affiner plus tard sur la page « Régler et tester » de l'imprimante.",
    onTheFirstDay: "Le premier jour",
    reserveThePrintersAddressOnYour:
      "Réservez l'adresse de l'imprimante sur votre box ou routeur, pour qu'elle ne change jamais.",
    loadAFullResinRibbonInk:
      "Posez un ruban tout résine, encre vers l'extérieur, pour que les étiquettes tiennent dehors.",
    onceItsSavedHereOpenAdjust:
      "Une fois l'imprimante enregistrée ici, ouvrez « Régler et tester ». Choisissez le rouleau, calibrez les capteurs et imprimez la règle d'alignement.",
    printASampleAndRubIt:
      "Imprimez un exemple et frottez-le avec le pouce mouillé. Si l'encre bave, faites un test d'intensité. Avec de la résine sur une Zebra ZT230, 18 à 22 convient en général le mieux.",
    saveChanges: "Enregistrer les modifications",
    savePrinter: "Enregistrer l'imprimante",
  },
  printers: {
    printersCouldntBeLoadedJustNow:
      "Les imprimantes n'ont pas pu être chargées. Veuillez réessayer dans un instant.",
    savedTheseNowPrintOn:
      "Enregistré. Ces étiquettes s'impriment maintenant sur {name}.",
    savedTheseNoLongerPrintOn:
      "Enregistré. Ces étiquettes ne s'impriment plus sur {name}.",
    thatChangeCouldntBeSavedPlease:
      "Cette modification n'a pas pu être enregistrée. Veuillez réessayer.",
    printers: "Imprimantes",
    labelsCanGoStraightToA:
      "Les étiquettes peuvent aller directement à une imprimante d'étiquettes de votre réseau. Toute étiquette peut aussi s'ouvrir en PDF et être imprimée de là.",
    setUpAPrinter: "Installer une imprimante",
    goToLabels: "Aller aux étiquettes",
    loadingPrinters: "Chargement des imprimantes…",
    yourPrinters: "Vos imprimantes",
    port: "{address}, port {port}",
    loadedWith: "Rouleau posé : {name}",
    noRollIsChosenForThis:
      "Aucun rouleau n'est encore choisi pour cette imprimante.",
    adjustAndTest: "Régler et tester {name}",
    adjustAndTest2: "Régler et tester",
    edit: "Modifier {name}",
    nextChooseAdjustAndTestTo:
      "{message} Choisissez ensuite « Régler et tester » pour la vérifier et aligner les étiquettes.",
    whichPrinterPrintsEachLabel: "Quelle imprimante imprime chaque étiquette",
    tickMoreThanOnePrinterTo:
      "Cochez plusieurs imprimantes pour que l'on vous demande laquelle utiliser. Une étiquette sans coche s'ouvre en PDF.",
    label: "Étiquette",
    opensAsAPdf: "S'ouvre en PDF",
    printOn: "Imprimer {item} sur {name}",
    youHaventSetUpALabel:
      "Vous n'avez pas encore installé d'imprimante d'étiquettes, toutes les étiquettes s'ouvrent donc en PDF. Choisissez « Installer une imprimante » pour être guidé en trois étapes.",
  },
  privacy: {
    yourDataAndPrivacy: "Vos données et votre vie privée",
    whatHortiplannerKeepsAboutPeopleWho:
      "Ce que Hortiplanner garde sur les personnes qui travaillent à la pépinière, pourquoi, qui peut le voir et combien de temps.",
    whatHortiplannerKeepsAboutYou: "Ce que Hortiplanner garde sur vous",
    hortiplannerKeepsYourNameTheWay:
      "Hortiplanner garde votre nom, votre façon de vous connecter (empreinte du mot de passe, clé d'accès, empreinte du code PIN des appareils partagés ou lien avec l'identifiant d'équipe), ainsi que la photo ou la mélodie de connexion ajoutée à votre compte.",
    whenYouRecordDailyNurseryWork:
      "Quand vous saisissez le travail quotidien, Hortiplanner garde qui a saisi chaque travail, déplacement, comptage, traitement, contrôle phytosanitaire ou passeport, et quand.",
    ifYouUseAskHortiplannerWhile:
      "Si vous utilisez « Demander à Hortiplanner » en étant connecté à votre nom, vos conversations sont gardées pour vous seul, pour que vous puissiez y revenir. Le serveur note aussi le coût de chaque question et le moment où elle a été posée.",
    whyItIsKeptAndWho: "Pourquoi c'est gardé et qui peut le voir",
    nurseryRecordsAreKeptSoThe:
      "Les données de la pépinière sont conservées pour que l'équipe sache ce qui est arrivé à chaque culture, et pour que la pépinière puisse retracer ses plantes et respecter les règles phytosanitaires.",
    colleaguesSignedInOnRecognisedDevices:
      "Les collègues connectés sur des appareils reconnus ou partagés voient votre nom et votre photo à côté de votre travail. Seul le propriétaire peut gérer les comptes de l'équipe, voir les chiffres de l'entreprise ou le coût total de « Demander à Hortiplanner ».",
    nobodyElseInHortiplannerCanRead:
      "Personne d'autre dans Hortiplanner ne peut lire vos conversations enregistrées, pas même le propriétaire. Hortiplanner n'ajoute pas de lui-même les noms de l'équipe quand il interroge un fournisseur d'IA extérieur, mais ce que quelqu'un écrit dans une question ou une note de travail peut être envoyé.",
    howLongItIsKept: "Combien de temps c'est gardé",
    savedAskHortiplannerConversationsAreRemoved:
      "Les conversations enregistrées sont supprimées automatiquement un an après votre dernier message, et vous pouvez en supprimer une ou toutes plus tôt dans « Demander à Hortiplanner ».",
    outgoingEmailDeliveryLogsAreRemoved:
      "Les journaux d'envoi des e-mails sont supprimés automatiquement après 90 jours.",
    nurseryWorkRecordsAndPlantHealth:
      "Les travaux saisis et les données de traçabilité phytosanitaire restent dans l'historique permanent de la pépinière, et les sauvegardes de la base de données peuvent contenir d'anciennes copies tant que la pépinière les garde.",
    whenYouLeaveOrWantDetails:
      "Quand vous partez ou voulez faire supprimer des informations",
    whenTheOwnerMarksYouAs:
      "Quand le propriétaire indique que vous êtes parti, votre mot de passe, votre code PIN des appareils partagés, vos clés d'accès, le lien avec l'identifiant d'équipe, votre photo, votre mélodie et vos jetons d'API sont effacés tout de suite, et les sessions ouvertes se ferment en moins d'une minute.",
    afterYouHaveLeftTheOwner:
      "Ensuite, le propriétaire peut aussi supprimer vos informations personnelles dans Équipe. Cela supprime vos conversations enregistrées et remplace votre nom par une mention neutre, sauf si la loi impose de le garder dans les registres phytosanitaires, de traitements, d'expéditions ou de passeports phytosanitaires britanniques.",
    ifYouHaveAQuestionAbout:
      "Si vous avez une question sur vos données, ou voulez faire corriger ou supprimer une information, parlez-en au propriétaire de la pépinière.",
  },
  sensors: {
    sensorsCouldntBeLoadedJustNow:
      "Les capteurs n'ont pas pu être chargés. Veuillez réessayer dans un instant.",
    aPlaceNoLongerUsed: "Un emplacement qui ne sert plus",
    anotherSensorAlreadyHasThatName: "Un autre capteur porte déjà ce nom.",
    giveTheSensorANameAnd:
      "Donnez un nom au capteur et choisissez son emplacement.",
    giveANewKeyTheOld:
      "Donner une nouvelle clé à {name} ? L'ancienne cesse de fonctionner tout de suite.",
    aNewKeyCouldntBeCreated:
      "La nouvelle clé n'a pas pu être créée. Veuillez réessayer.",
    stopUsingItsKeyStopsWorking:
      "Ne plus utiliser {name} ? Sa clé cesse de fonctionner et ses relevés sont gardés.",
    thatSensorCouldntBeStoppedJust:
      "Ce capteur n'a pas pu être arrêté. Veuillez réessayer.",
    temperature185Humidity72: '{"temperature": 18.5, "humidity": 72}',
    sensors: "Capteurs",
    temperatureAndHumiditySensorsSendReadings:
      "Les capteurs de température et d'humidité envoient des relevés à Hortiplanner, et « Climat », dans Emplacements, en fait des graphiques pour chaque emplacement. Home Assistant, ou toute petite carte capable d'envoyer une requête web, peut les envoyer.",
    loadingSensors: "Chargement des capteurs…",
    theKeyFor: "La clé de {name}",
    copyItNowItWontBe:
      "Copiez-la maintenant, elle ne sera plus affichée. Quiconque l'a peut envoyer des relevés pour ce capteur, gardez-la donc comme un mot de passe.",
    copyTheKey: "Copier la clé",
    forHomeAssistant: "Pour Home Assistant",
    putThisInConfigurationYamlChange:
      "Mettez ceci dans configuration.yaml, remplacez les deux noms de capteurs par les vôtres et redémarrez Home Assistant. Un relevé part toutes les cinq minutes.",
    copyThis: "Copier ceci",
    anythingElseSendsAPostTo:
      'Tout autre appareil envoie un POST à /api/sensor-readings avec l\'en-tête "Authorization: Bearer" et la clé, et un contenu comme {example}.',
    itCanSendUpToOne: "Il peut envoyer au plus un relevé par minute.",
    changeTheSensor: "Modifier le capteur",
    addASensor: "Ajouter un capteur",
    name: "Nom",
    greenhouse1Sensor: "Capteur de la serre 1",
    place: "Emplacement",
    choose: "Choisir…",
    addThisSensor: "Ajouter ce capteur",
    lastHeard: "Dernier signal {age}",
    notHeardFromYet: "Aucun signal pour l'instant",
    giveItANewKey: "Lui donner une nouvelle clé",
    stopUsing: "Ne plus utiliser",
    thereAreNoSensorsYet: "Il n'y a pas encore de capteurs.",
  },
  signInLevel: {
    signInSettingsCouldntBeLoaded:
      "Les paramètres de connexion n'ont pas pu être chargés. Veuillez réessayer dans un instant.",
    noSigningIn: "Sans connexion",
    devicesGoStraightInWorkIs:
      "Les appareils entrent directement. Le travail est noté au nom de l'équipe de la pépinière, vous ne verrez donc pas qui a fait quoi.",
    tapYourName: "Toucher son nom",
    everyoneTapsTheirNameWithNothing:
      "Chacun touche son nom, sans rien saisir, même sur un appareil partagé. Le travail montre qui l'a fait.",
    eachPersonsOwnWay: "Chacun à sa façon",
    eachPersonSignsInTheWay:
      "Chaque personne se connecte comme vous l'avez choisi pour elle dans Équipe. Un appareil partagé demande un code PIN.",
    strict: "Strict",
    everyoneNeedsAPasswordPasskeyOr:
      "Tout le monde a besoin d'un mot de passe, d'une clé d'accès ou de l'identifiant d'équipe, et d'un code PIN sur un appareil partagé.",
    thatSignInSettingCouldntBe:
      "Ce paramètre de connexion n'a pas pu être enregistré. Veuillez réessayer.",
    letAnyDeviceOnTheNurserys:
      "Laisser entrer directement tout appareil du réseau de la pépinière, sans connexion ? Ne le faites que si Hortiplanner n'est pas accessible de l'extérieur.",
    letStaffSignInByTapping:
      "Laisser l'équipe se connecter en touchant son nom, sans rien saisir ? Ne le faites que si Hortiplanner n'est pas accessible de l'extérieur.",
    howMuchSigningIn: "Niveau de connexion demandé",
    loadingSignInSettings: "Chargement des paramètres de connexion…",
    yourOwnAccountAlwaysNeedsYour:
      "Votre propre compte demande toujours votre mot de passe ou votre clé d'accès, pour que les paramètres de la pépinière restent entre vos mains.",
  },
  signingIn: {
    signingIn: "Connexion",
    thisIsHowStaffGetInto:
      "Voici comment l'équipe entre dans Hortiplanner. Le mot de passe, le code PIN et l'invitation de chacun sont dans Équipe.",
  },
  stations: {
    sharedDevicesCouldntBeLoadedJust:
      "Les appareils partagés n'ont pas pu être chargés. Veuillez réessayer dans un instant.",
    makeThisASharedDeviceYoull:
      "En faire un appareil partagé ? Vous y serez déconnecté.",
    giveAtLeastOnePersonA:
      "Donnez d'abord un code PIN pour appareil partagé à au moins une personne dans Équipe, sinon personne ne pourrait se connecter sur cet appareil.",
    pleaseGiveThisDeviceAName: "Donnez un nom à cet appareil.",
    stopBeingASharedDevice: "Ne plus utiliser {name} comme appareil partagé ?",
    thatSharedDeviceCouldntBeRemoved:
      "Cet appareil partagé n'a pas pu être supprimé. Veuillez réessayer.",
    sharedDevices: "Appareils partagés",
    aSharedDeviceIsAPhone:
      "Un appareil partagé est un téléphone, une tablette ou un ordinateur qui reste à la pépinière. Chacun touche son nom et saisit son code PIN.",
    loadingSharedDevices: "Chargement des appareils partagés…",
    setUpThisDevice: "Configurer cet appareil",
    nameForThisDevice: "Nom de cet appareil",
    makeThisASharedDevice: "En faire un appareil partagé",
  },
  vatRatesCard: {
    theVatRatesCouldntBeFetched:
      "Les taux de TVA n'ont pas pu être récupérés. Veuillez réessayer dans une minute.",
    changeTheStandardRateFromTo:
      "Passer le taux normal de {from} % à {to} % et le taux réduit de {from2} % à {to2} % ? Ils serviront dès aujourd'hui, et rien de ce qui est déjà saisi ne change.",
    changeTheStandardRateFromTo2:
      "Passer le taux normal de {from} % à {to} % ? Il servira dès aujourd'hui, et rien de ce qui est déjà saisi ne change.",
    changeTheReducedRateFromTo:
      "Passer le taux réduit de {from} % à {to} % ? Il servira dès aujourd'hui, et rien de ce qui est déjà saisi ne change.",
    pleasePutTheRateInAs:
      "Indiquez le taux en pourcentage entre 0 et 100, par exemple 20 ou 17.5.",
    theReducedRateCantBeHigher:
      "Le taux réduit ne peut pas dépasser le taux normal.",
    thoseAreAlreadyTheRatesIn:
      "Ces taux sont déjà en vigueur, rien n'a donc changé.",
    theVatRatesCouldntBeSaved:
      "Les taux de TVA n'ont pas pu être enregistrés. Vérifiez-les et réessayez.",
    theNewVatRatesAreUsed:
      "Les nouveaux taux de TVA s'appliquent dès aujourd'hui.",
    theStandardRateIsFromToday:
      "Le taux normal est de {to} % à partir d'aujourd'hui.",
    theReducedRateIsFromToday:
      "Le taux réduit est de {to} % à partir d'aujourd'hui.",
    vatRates: "Taux de TVA",
    theseAreUsedToWorkOut: "Ils servent à calculer la TVA des factures.",
    theNurseryIsntRegisteredForVat:
      "La pépinière n'est pas assujettie à la TVA, les factures ne la comptent donc pas. Ces taux sont prêts pour le jour où elle le sera.",
    standardRate: "Taux normal (%)",
    reducedRate: "Taux réduit (%)",
    theZeroRateIsAlways0:
      "Le taux zéro est toujours de 0 %, il n'y a donc rien à régler.",
    changeTheRates: {
      one: "Changer le taux",
      other: "Changer les taux",
    },
    keepTheRatesAsTheyAre: {
      one: "Rester à {from} %",
      other: "Garder les taux actuels",
    },
    saveTheVatRates: "Enregistrer les taux de TVA",
    aNewRateIsUsedFrom:
      "Un nouveau taux s'applique dès aujourd'hui. Les factures déjà émises gardent le taux avec lequel elles ont été calculées.",
    earlierRates: "Taux précédents",
  },
  jobs: {
    everyWeeks: {
      one: "Toutes les {count} semaine",
      other: "Toutes les {count} semaines",
    },
    everyDays: {
      one: "Tous les {count} jour",
      other: "Tous les {count} jours",
    },
    aphaRegistrationCheck30April:
      "Vérifier l'enregistrement auprès de l'APHA (30 avril)",
    checkYourRegistrationDetailsWithApha:
      "Vérifier vos données d'enregistrement auprès de l'APHA",
    confirmYourRegistrationDetailsPlantTypes:
      "Confirmez chaque année à l'APHA vos données d'enregistrement, types de plantes et sites avant le 30 avril.",
    staffPlantHealthTraining1March:
      "Formation phytosanitaire de l'équipe (1er mars)",
    reviewStaffPlantHealthTraining:
      "Revoir la formation phytosanitaire de l'équipe",
    makeSureEveryoneHandlingPlantsKnows:
      "Assurez-vous que tous ceux qui manipulent des plantes savent repérer les ravageurs et les maladies, et quoi faire en cas de soupçon d'un problème à déclaration obligatoire (un ravageur ou une maladie grave à signaler à l'APHA).",
    pestAndDiseasePlan1March: "Plan ravageurs et maladies (1er mars)",
    reviewSuspectedPestAndDiseasePlan:
      "Revoir le plan en cas de soupçon de ravageur ou de maladie",
    reviewWhoContactsApha03001000:
      "Revoyez qui contacte l'APHA (0300 1000 313) et comment isoler les plantes touchées si l'on soupçonne un ravageur ou une maladie à déclaration obligatoire (à signaler à l'APHA).",
    jobsCouldntBeLoadedJustNow:
      "Les tâches n'ont pas pu être chargées. Veuillez réessayer dans un instant.",
    saved: "{title} : c'est enregistré.",
    pleaseGiveTheJobAName:
      "Donnez un nom à la tâche et dites à quelle fréquence elle revient, d'une fois par jour à une fois par an.",
    stopItWontComeUpAgain:
      "Arrêter « {title} » ? Elle ne reviendra plus, mais ce qui a été fait reste enregistré.",
    thatJobCouldntBeStoppedJust:
      "Cette tâche n'a pas pu être arrêtée. Veuillez réessayer.",
    everyYearOn: "Chaque année le {date}",
    everyWeek: "Chaque semaine",
    everyDay: "Chaque jour",
    job: "Tâche",
    ownerOnly: "{title} (propriétaire seulement)",
    howOften: "À quelle fréquence",
    where: "Où",
    anywhere: "Partout",
    nextDue: "Prochaine échéance",
    due: "{nextDue} (à faire)",
    lastDone: "Dernière fois",
    notYet: "Pas encore",
    change: "Modifier {title}",
    jobs: "Tâches",
    repeatingJobs: "les tâches qui reviennent",
    jobsThatComeRoundAgainSuch:
      "Des tâches qui reviennent, comme arroser, fertiliser ou pulvériser. Elles apparaissent dans « Saisir un travail » quand il faut les faire, et tout le monde peut cocher les tâches ordinaires. Les tâches « Réservé au propriétaire » sont cachées à l'équipe, et seuls les propriétaires peuvent les cocher. La date suivante avance ensuite toute seule.",
    addAJob: "Ajouter une tâche",
    loadingJobs: "Chargement des tâches…",
    placesCouldntBeLoadedJustNow:
      "Les emplacements n'ont pas pu être chargés, vous ne pouvez donc pas en choisir un pour une tâche pour l'instant.",
    changeTheJob: "Modifier la tâche",
    quickYearlyRemindersForTheOwner:
      "Rappels annuels rapides pour le propriétaire :",
    what: "Quoi",
    waterHouse1: "Arroser la serre 1",
    everyFewDaysOrWeeks: "Tous les quelques jours ou semaines",
    everyYearOnADate: "Chaque année à une date",
    day: "Jour",
    month: "Mois",
    n29FebruaryMovesTo28February:
      "Le 29 février devient le 28 février les années non bissextiles.",
    every: "Tous les",
    daysOrWeeks: "Jours ou semaines",
    days: "jours",
    weeks: "semaines",
    onlyForTheOwner: "Réservé au propriétaire",
    staffWontSeeThisJobOn:
      "L'équipe ne verra cette tâche ni dans « Saisir un travail » ni dans les alertes, et seul le propriétaire peut la cocher.",
    whereOptional: "Où (facultatif)",
    pickAValidDayAndMonth:
      "Choisissez un jour et un mois valables pour cette tâche annuelle.",
    enterHowOftenThisJobComes:
      "Indiquez à quelle fréquence cette tâche revient, de 1 à 365 jours.",
    addThisJob: "Ajouter cette tâche",
    stop: "Arrêter {title}",
    stopTheJob: "Arrêter la tâche",
    thereAreNoJobsYet:
      "Il n'y a pas encore de tâches. Ajoutez ce que vous faites régulièrement, comme l'arrosage ou l'engrais. Chacune s'affiche dans « Saisir un travail » le jour où elle est à faire.",
    repeatingJobs2: "Tâches qui reviennent",
    ownerOnly2: "Propriétaire seulement",
    nextDue2: "prochaine fois {nextDue} (à faire)",
    next: "prochaine fois {nextDue}",
    lastDoneBy: "Dernière fois {lastDoneOn} par {lastDoneBy}",
    lastDone2: "Dernière fois {lastDoneOn}",
    jobs2: "tâches",
    dayByPerson: "{day} par {person}",
  },
} as const;
