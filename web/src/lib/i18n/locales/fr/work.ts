export const work = {
  scan: {
    label: "Scannez une étiquette ou saisissez son code",
    placeholder: "Code de plaque ou d'emplacement",
    touchPlaceholder: "C000012",
    submitLabel: "Ouvrir cette étiquette",
    cameraPrimaryLabel: "Scanner avec la caméra",
    cameraSecondaryLabel: "Utiliser la caméra",
    emptyHint:
      "Le champ est vide. Scannez une étiquette ou saisissez le code imprimé, par exemple C000012 pour une plaque ou P0003 pour un emplacement.",
  },
  gettingStarted: {
    heading: "Préparez votre pépinière",
    intro:
      "Vous pouvez vous arrêter à tout moment et revenir. Chaque étape se coche toute seule une fois faite.",
    progress: "{completed} sur 6 faites",
    areaKinds: {
      Greenhouse: "Serre",
      Polytunnel: "Tunnel plastique",
      StandingBed: "Aire de culture",
      ColdFrame: "Châssis froid",
      SalesArea: "Espace de vente",
      Area: "Zone ou cour",
    },
    step1Title: "Indiquez le nom et l'adresse de votre pépinière",
    step1Intro: "Ils figurent sur vos factures et passeports phytosanitaires.",
    nurseryNameLabel: "Nom de la pépinière",
    nurseryNamePlaceholder: "Meadowbrook Nursery",
    addressLabel: "Adresse",
    addressPlaceholder: "1 Nursery Lane, Anytown, AB1 2CD",
    saveNameAndAddress: "Enregistrer le nom et l'adresse",
    step1Missing: "Saisissez le nom et l'adresse de votre pépinière.",
    nurseryLoadFailed:
      "Les coordonnées de votre pépinière n'ont pas pu être chargées. Veuillez réessayer.",
    nurserySaveFailed:
      "Les coordonnées de votre pépinière n'ont pas pu être enregistrées. Veuillez réessayer.",
    step2Title:
      "Vendez-vous à des entreprises, ou en ligne, par téléphone ou par courrier ?",
    step2Intro:
      "Une commande passée en ligne, par téléphone ou par courrier compte, même si vous la livrez vous-même. Choisissez aussi oui si vous déplacez des plantes vers un autre de vos sites à plus de 10 miles (16 km).",
    yesBusinessOrPost: "Oui, au moins un de ces cas",
    noFaceToFaceOnly: "Non, seulement en face à face au public",
    aphaGuidanceIntro:
      "En Angleterre et au pays de Galles, vous devez vous enregistrer comme opérateur professionnel auprès de l'APHA et être autorisé à délivrer des passeports phytosanitaires. Si vous avez déjà votre numéro d'enregistrement, saisissez-le ci-dessous.",
    govUkGuidanceLink:
      "Guide GOV.UK des passeports phytosanitaires (en anglais)",
    aphaRegLabel: "Numéro d'enregistrement APHA",
    aphaRegPlaceholder: "GB 123456",
    saveRegNumber: "Enregistrer le numéro",
    addLater: "Je l'ajouterai plus tard",
    aphaRegMissing:
      "Saisissez votre numéro d'enregistrement APHA, ou choisissez « Je l'ajouterai plus tard ».",
    regSaveFailed:
      "Votre numéro d'enregistrement n'a pas pu être enregistré. Veuillez réessayer.",
    answerSaveFailed:
      "Votre réponse n'a pas pu être enregistrée. Veuillez réessayer.",
    noPassportsExplainer:
      "Si vous vendez seulement en personne et directement au public, vous n'avez pas besoin de passeports phytosanitaires. Les désactiver masque l'impression des passeports, les passeports reçus, le registre phytosanitaire, les contrôles phytosanitaires et les expéditions. Vos registres de traitements restent dans Liste des traitements, sous Plantes. Vous pouvez réactiver les passeports à tout moment dans Paramètres, Fonctionnalités. Gardez-les activés si vous comptez vendre plus tard à des entreprises, ou en ligne, par téléphone ou par courrier.",
    turnOffPassports: "Désactiver les passeports phytosanitaires",
    keepPassportsOn: "Garder les passeports phytosanitaires activés",
    step3Title: "Dites où vous cultivez",
    step3Intro:
      "Commencez par une zone de culture et ses tablettes numérotées. Vous pourrez ajouter d'autres emplacements ou dessiner un plan plus tard dans Emplacements.",
    addingToSite: "Ajout à {site}.",
    siteNameLabel: "Nom du site",
    siteNameDefault: "Pépinière principale",
    areaTypeLabel: "Type de zone",
    firstGrowingAreaLabel: "Première zone de culture",
    firstGrowingAreaDefault: "Serre 1",
    benchCountLabel: "Nombre de tablettes à l'intérieur (facultatif)",
    benchCountPlaceholder: "Vide s'il n'y en a pas",
    benchPrefix: "Tablette",
    addBenches: "Ajouter des tablettes",
    savePlaces: "Enregistrer les emplacements",
    siteMissing:
      "Saisissez un nom pour votre site, par exemple Pépinière principale.",
    areaMissing:
      "Saisissez un nom pour votre première zone de culture, par exemple Serre 1.",
    benchCountInvalid:
      "Saisissez un nombre entier de tablettes entre 1 et 50, ou laissez vide.",
    siteDuplicate: "Il y a déjà un site de ce nom. Essayez un autre nom.",
    siteSaveFailed: "Le site n'a pas pu être enregistré. Veuillez réessayer.",
    areaDuplicate: "Il y a déjà un emplacement de ce nom à cet endroit.",
    areaSaveFailed:
      "Cette zone de culture n'a pas pu être enregistrée. Veuillez réessayer.",
    benchesSaveFailed:
      "Votre zone de culture est enregistrée, mais les tablettes n'ont pas pu être ajoutées. Appuyez sur « Ajouter des tablettes » pour réessayer.",
    benchesOffline:
      "Votre zone de culture est enregistrée, mais les tablettes n'ont pas pu être ajoutées. Vérifiez la connexion et appuyez sur « Ajouter des tablettes » pour réessayer.",
    step4Title: "Choisissez les pots que vous utilisez",
    step4Intro:
      "Cochez les tailles de pots que vous avez à la pépinière. Vous pourrez ajouter les coûts et les prix plus tard.",
    anotherSizeLabel: "Autre taille (facultatif)",
    anotherSizePlaceholder: "Par exemple 10.5cm ou 7.5L",
    adding: "Ajout…",
    addChosenPotSizes: "Ajouter les tailles choisies",
    potSizeNoneChosen:
      "Cochez au moins une taille de pot, ou saisissez la vôtre.",
    potSizePartialFailed:
      "{name} n'a pas pu être enregistré. Les tailles précédentes le sont, veuillez donc réessayer.",
    potSizeFailed: "{name} n'a pas pu être enregistré. Veuillez réessayer.",
    potSizePartialOffline:
      "{name} n'a pas pu être enregistré. Les tailles précédentes le sont, vérifiez donc la connexion et réessayez.",
    step5Title: "Notez ce que vous avez",
    step5Intro:
      "Commencez par ce que vous avez sous la main. Inutile de tout saisir d'un coup.",
    addSupplierInvoice: "Ajouter une facture fournisseur",
    addSeedPacketByHand: "Ajouter un sachet de graines à la main",
    addAlreadyGrowing: "Ajouter des plantes déjà en culture",
    importSpreadsheet: "Importer depuis un tableur",
    step6Title:
      "Semez ou faites entrer votre premier lot, et imprimez son étiquette",
    step6Intro:
      "Commencez votre premier lot de plantes. Une fois enregistré, vous pouvez imprimer son étiquette directement depuis la confirmation.",
    startFirstBatch: "Commencer votre premier lot",
    canWaitLead: "Cela peut attendre :",
    canWaitList:
      "les comptes de l'équipe, une imprimante d'étiquettes, les clients (ajoutez-les à votre première vente), votre logo, les taux de TVA, les alertes par e-mail, les capteurs de climat, le plan et « Demander à Hortiplanner ».",
    putAway: "Ranger ceci",
    staffHeading: "Pour commencer",
    staffBody:
      "Scannez l'étiquette d'une plaque, ou trouvez-la par plante ou emplacement. Appuyez ensuite sur ce que vous avez fait. En cas d'erreur, appuyez sur « Annuler l'action ».",
    staffDismiss: "Compris, fermer",
    step1IntroPlain: "Ces informations figurent sur vos factures.",
    notInTheUk: "Notre pépinière n'est pas au Royaume-Uni",
    abroadExplainer:
      "Les passeports phytosanitaires suivent ici les règles britanniques, vous n'en aurez donc pas besoin. Tout le reste fonctionne. Renseignez-vous sur les règles de votre pays pour le transport et la vente de plantes, car Hortiplanner ne les connaît pas.",
    turnOffUkPassports: "Désactiver les passeports britanniques",
  },
  complianceBar: {
    whereWeStandAria: "Où nous en sommes",
    ownerLoadFailedTitle:
      "Impossible de vérifier où nous en sommes pour l'instant.",
    ownerLoadFailedBody:
      "Vérifiez votre connexion et réessayez, ou ouvrez « Où nous en sommes ».",
    openWhereWeStand: "Ouvrir Où nous en sommes",
    nothingNeedsDoing:
      "Aucune des obligations légales que nous vérifions n'est à faire aujourd'hui. Dernière vérification : {time}.",
    thingsNeedDoing: {
      one: "{count} chose à faire aujourd'hui",
      other: "{count} choses à faire aujourd'hui",
    },
    englandWalesMeta:
      "Où nous en sommes · Règles pour l'Angleterre et le pays de Galles",
    staffLoadFailedAria: "Contrôles phytosanitaires",
    staffLoadFailedTitle:
      "Les blocages et les contrôles phytosanitaires n'ont pas pu être vérifiés.",
    singleTrayOnHold: "{code} est sous blocage phytosanitaire",
    multipleTraysOnHold: {
      one: "{count} plaque est sous blocage phytosanitaire",
      other: "{count} plaques sont sous blocage phytosanitaire",
    },
    doNotMoveList: "Ne pas déplacer, vendre ni traiter : {list}.",
    openTray: "Ouvrir {code}",
    benchesDueCheck: {
      one: "{count} tablette attend un contrôle phytosanitaire",
      other: "{count} tablettes attendent un contrôle phytosanitaire",
    },
    andMorePlaces: "{names} et {count} de plus",
    checkPlantHealth: "Contrôler la santé des végétaux",
  },
  inlinePotSize: {
    emptyNotice:
      "Vous n'avez pas encore ajouté de tailles de pots. Ajoutez-en une ici, par exemple 9cm ou 2L, ou continuez sans.",
    addNow: "Ajouter une taille maintenant",
    commonAria: "Tailles de pots courantes",
    nameLabel: "Nom de la taille de pot",
    namePlaceholder: "Par exemple 9cm ou 2L",
    nameRequired: "Saisissez un nom de taille, par exemple 9cm ou 2L.",
    duplicate: "Il y a déjà une taille de pot de ce nom.",
    saveFailed:
      "Cette taille de pot n'a pas pu être enregistrée. Veuillez réessayer.",
    adding: "Ajout…",
    addButton: "Ajouter la taille de pot",
  },
  readLabel: {
    sectionAria: "Lire un sachet de graines",
    button: "Lire une photo du sachet de graines",
    onlineHint:
      "Votre photo part vers « Demander à Hortiplanner », qui lit le sachet et remplit ce qu'il peut pour que vous le vérifiiez. Rien de vos données n'est envoyé avec.",
    offlineHint:
      "Lire une photo demande du réseau. Vous pouvez quand même remplir ceci à la main.",
    photoAlt: "Le sachet de graines",
    readingStatus: "Hortiplanner lit le sachet.",
    readingBody:
      "Hortiplanner lit le sachet. Cela prend en général quelques secondes.",
    stopReading: "Arrêter la lecture",
    readCompleteStatus:
      "Le sachet a été lu. Comparez les informations avec la photo.",
    heading: "Ce que dit le sachet",
    checkStockHint:
      "Comparez chaque information avec la photo. Rien n'est enregistré tant que vous n'enregistrez pas le sachet de graines.",
    checkBatchHint:
      "Comparez chaque information avec la photo. Rien n'est enregistré tant que vous ne commencez pas le lot.",
    fields: {
      plant: "Plante",
      variety: "Variété",
      supplier: "Fournisseur",
      supplierPassportNumber: "Numéro de passeport du fournisseur",
      lotOrReference: "Lot ou référence",
      sowBy: "À semer avant",
      contentsAsPrinted: "Contenu",
      seedCount: "Nombre de graines",
      price: "Prix",
    },
    priceNotPoundsNote:
      "Ceci n'a pas pu être lu comme un prix en livres, le coût est donc à saisir vous-même.",
    unsureNote: "Ce n'était pas net sur la photo. Vérifiez bien.",
    notFound: "Ceci n'a pas été trouvé sur le sachet.",
    keepWithStock: "Garder cette photo avec ce sachet de graines.",
    keepWithBatch: "Garder cette photo avec le lot.",
    costUnderCent: "Lire cette photo a coûté moins de 1 centime.",
    costAbout: "Lire cette photo a coûté environ {amount}.",
    useDetails: "Utiliser ces informations",
    takeAnother: "Prendre une autre photo",
    carryOnWithout: "Continuer sans la photo",
    pictureUnusable:
      "Cette image n'a pas pu être utilisée. Prenez une nouvelle photo avec l'appareil photo.",
    notAPacket:
      "Cela ne ressemble pas à un sachet de graines, rien n'a donc été rempli. Prenez une autre photo où le côté imprimé remplit l'image, ou remplissez ceci à la main.",
    tooHardToRead:
      "Le texte de cette photo était trop difficile à lire, rien n'a donc été rempli. Réessayez de plus près et avec une bonne lumière, ou remplissez ceci à la main.",
    tooManyThisHour:
      "« Demander à Hortiplanner » a beaucoup servi cette heure-ci et ne peut pas encore lire une autre photo. Remplissez ceci à la main, ou réessayez plus tard.",
    readFailed:
      "La photo n'a pas pu être lue. Réessayez, ou remplissez ceci à la main.",
    stopped:
      "Vous avez arrêté la lecture, rien n'a donc été rempli. Prenez une autre photo, ou remplissez ceci à la main.",
  },
  sowBy: {
    legend: "Date limite de semis ou d'utilisation, sur le sachet",
    monthLabel: "Mois",
    noDate: "Pas de date",
    yearLabel: "Année",
    notSet: "Non renseigné",
  },
  trayLayoutPicker: {
    whatSort: "Quel type de plaques ?",
    helpTopic: "les terrines de semis et plaques alvéolées",
    seedTrays: "Terrines de semis",
    moduleTrays: "Plaques alvéolées",
    howManyCells: "Combien d'alvéoles par plaque ?",
    cellsInEachTray: "Alvéoles par plaque",
    anotherSize: "Autre taille",
    cellsHintRange: "Saisissez un nombre entier de 2 à 1,000.",
    cellsHintChoose: "Choisissez le nombre d'alvéoles par plaque.",
    howManyTrays: "Combien de plaques ?",
    adjustTraysAria: "Ajuster le nombre de plaques",
    halfTrayFewerAria: "−½, une demi-plaque de moins",
    halfTrayMoreAria: "+½, une demi-plaque de plus",
    invalidCount:
      "Saisissez un nombre entier de plantes dans la limite disponible.",
    sayHowManyPlants: "Indiquez combien de plantes vont dans ces plaques.",
  },
  cropCard: {
    sharedWithOtherPlants: "partagé avec d'autres plantes",
    stageTotalsAria: "{name} à chaque stade",
    showFewer: "Voir moins",
    showMore: "Afficher {count} de plus",
  },
  article: {
    showLess: "Voir moins",
    readMore: "Lire la suite",
    fromCredit: "De {credit}",
    fromLead: "Du",
  },
  plantCard: {
    loadFailed:
      "Cette plante n'a pas pu être chargée. Veuillez réessayer dans un instant.",
    opening: "Ouverture de cette plante…",
    lookupUnavailable:
      "Les informations en ligne sur les plantes ne sont pas joignables, il en manque donc peut-être.",
    seedPassportRequired:
      "Les plantes en ont besoin si elles sont vendues à une entreprise, commandées en ligne, par téléphone ou par courrier, ou déplacées à plus de 10 miles (16 km) vers un autre site ou un site enregistré séparément. Les graines que vous achetez doivent aussi arriver avec un passeport, et il en faut un autre si vous les vendez à une entreprise, ou en ligne, par téléphone ou par courrier.",
    seedPassportReview:
      "Les plantes en ont besoin si elles sont vendues à une entreprise, commandées en ligne, par téléphone ou par courrier, ou déplacées à plus de 10 miles (16 km) vers un autre site ou un site enregistré séparément. Vérifiez si les graines achetées ont besoin d'un passeport du fournisseur.",
    seedPassportNotSeed:
      "Les plantes en ont besoin si elles sont vendues à une entreprise, commandées en ligne, par téléphone ou par courrier, ou déplacées à plus de 10 miles (16 km) vers un autre site ou un site enregistré séparément. Les graines n'en ont pas besoin.",
    facts: {
      family: "Famille",
      nativeToUk: "Indigène au Royaume-Uni",
      category: "Catégorie",
      position: "Exposition",
      watering: "Arrosage",
      hardiness: "Rusticité",
      xylellaHost: "Hôte de Xylella",
      ukPlantPassport: "UK Plant Passport",
      protectedVariety: "Variété protégée",
    },
    helpTopics: {
      xylellaHost: "Hôte de Xylella",
      ukPlantPassport: "UK Plant Passport",
      protectedVariety: "variété protégée",
    },
    nativeYes: "Oui",
    nativeNo: "Non, introduite",
    xylellaNotMarked: "Pas encore indiqué",
    savingPhoto: "Enregistrement de la photo…",
    changePhoto: "Changer la photo",
    addPhoto: "Ajouter une photo",
    hidingPhoto: "Masquage…",
    hideWrongPhoto: "Masquer la mauvaise photo",
    showingPhoto: "Affichage…",
    showOnlinePhoto: "Afficher la photo en ligne",
    photoNowMain:
      "Votre photo est maintenant l'image principale de cette plante.",
    hideOnlineFailed:
      "La photo en ligne n'a pas pu être masquée. Veuillez réessayer.",
    showOnlineFailed:
      "La photo en ligne n'a pas pu être affichée de nouveau. Veuillez réessayer.",
    onlinePhotoHidden:
      "La photo en ligne de l'espèce est masquée. Ajoutez la vôtre quand vous voulez.",
    onlinePhotoShowing:
      "La photo en ligne de l'espèce est de nouveau affichée.",
    photoChangeOffline:
      "Cette modification n'a pas pu être enregistrée. Vérifiez la connexion et réessayez.",
    speciesUpdated:
      "Les informations en ligne sur l'espèce sont à jour. Votre nom botanique et vos conseils d'entretien sont gardés.",
    matchFailed: "Cette plante n'a pas pu être associée. Veuillez réessayer.",
    productionLoadFailed:
      "Les plaques qui contiennent cette plante n'ont pas pu être chargées. Veuillez réessayer.",
    growingNowCount: {
      one: "En culture ({count} plaque)",
      other: "En culture ({count} plaques)",
    },
    seedStockLoadFailed:
      "Les graines de cette plante dans la réserve n'ont pas pu être chargées. Veuillez réessayer.",
    inSeedStore: "Dans la Réserve de graines",
    startBatch: "Démarrer un lot",
    growingNotesHeading: "Notes de culture",
    addGrowingNoteLabel: "Ajouter une note de culture",
    addNoteButton: "Ajouter la note",
    noteEmptyError: "Écrivez d'abord quelque chose.",
    noNotesYet:
      "Il n'y a pas encore de notes. Ajoutez ce que vous avez appris en la cultivant.",
    aboutThisPlant: "À propos de cette plante",
    growingIt: "La culture",
    matchSpecificSpecies: "Associer à une espèce précise",
    findPlantDetails: "Trouver les informations de cette plante",
    genusUpgradeHint:
      "Cette plante est liée à un genre ou à un nom botanique incomplet. Choisissez l'espèce exacte ci-dessous pour que les étiquettes et les registres portent le bon nom.",
    searchForThisPlant: "Chercher cette plante",
    wrongOnlineDetails: "Mauvaises informations en ligne ou mauvaise espèce ?",
    rematchHint:
      "Si la description, l'arbre des familles ou la photo en ligne correspond à une autre plante, cherchez la bonne espèce ci-dessous. Votre nom botanique et vos conseils d'entretien ne changent pas. Au besoin, modifiez-les dans « Modifier les informations de cette plante ».",
    updatingSpecies: "Mise à jour des informations en ligne sur l'espèce…",
    searchRightSpecies: "Chercher la bonne espèce",
    heroOnlinePhoto: "Photo en ligne de l'espèce",
    heroOnlinePhotoCredit: "Photo en ligne de l'espèce · {credit}",
  },
  plantPhotos: {
    kinds: {
      Flower: "Fleur",
      Foliage: "Feuillage",
      Habit: "Plante entière",
      Label: "Étiquette",
      Other: "Autre chose",
    },
    fallbackKind: "Photo",
    altCaption: "{plant} : {caption}",
    altKind: "{plant} : {kind}",
    problems: {
      maxReached:
        "Cette plante a déjà 30 photos, c'est le maximum. Supprimez-en une dont vous n'avez plus besoin avant d'en ajouter une autre.",
      tooBig: "Cette photo est trop lourde. Essayez-en une plus petite.",
      notAPhoto:
        "Ceci n'a pas pu être enregistré, car ce n'est pas une photo. Choisissez une photo.",
      offline:
        "Cette photo n'a pas pu être enregistrée. Vérifiez la connexion et réessayez.",
      generic: "Cette photo n'a pas pu être enregistrée. Veuillez réessayer.",
    },
    heading: "Photos de cette plante",
    loadError: "Les photos de la plante n'ont pas pu être chargées.",
    offlineNotice:
      "Les photos ne peuvent pas s'afficher sans connexion. Tout le reste de cette page fonctionne.",
    emptyHidden:
      "La photo en ligne de l'espèce est masquée pour cette plante. Ajoutez une photo ci-dessous, ou choisissez « Afficher la photo en ligne » ci-dessus pour la retrouver.",
    emptyUsingOnline:
      "Personne n'a encore ajouté de photo de cette plante, l'image ci-dessus vient donc d'internet. Ajoutez-en une et elle la remplacera.",
    emptyNone:
      "Il n'y a pas encore de photos de cette plante. Ajoutez-en une ci-dessous pour que tout le monde la reconnaisse.",
    stripAria: "Photos de {plant}",
    mainPictureBadge: "{kind} · Image principale",
    addLegend: "Ajouter une photo",
    saving: "Enregistrement de la photo…",
    fromBatchesHeading: "Photos de ses lots",
    fromBatchesAria: "Photos des lots de {plant}",
    batchPhotoAlt: "{plant}, lot {code}",
    batchLabel: "Lot {code}",
    batchLabelWithStage: "Lot {code} · {stage}",
    dialogAria: "Photo de {plant}",
    captionLabel: "Que montre cette photo ? (Vous pouvez laisser vide.)",
    kindLabel: "Type de photo",
    saveCaptionButton: "Enregistrer la légende et le type",
    captionSaved: "La légende et le type sont enregistrés.",
    captionSaveFailed:
      "La légende n'a pas pu être enregistrée. Veuillez fermer la photo et réessayer.",
    captionSaveOffline:
      "La légende n'a pas pu être enregistrée. Veuillez vérifier la connexion et réessayer.",
    isMainNotice: "C'est l'image principale de la plante.",
    useAsMain: "Utiliser comme image principale",
    makeMainFailed:
      "Cette photo n'a pas pu devenir l'image principale. Veuillez réessayer.",
    makeMainOffline:
      "Cette photo n'a pas pu devenir l'image principale. Veuillez vérifier la connexion et réessayer.",
    removeOnlyConfirm:
      "Supprimer cette photo ? C'est la seule photo de cette plante, et elle ne pourra pas être récupérée.",
    removeMainConfirm:
      "Supprimer cette photo ? C'est l'image principale de la plante : la plus récente des autres photos la remplacera. Elle ne pourra pas être récupérée.",
    removeConfirm: "Supprimer cette photo ? Elle ne pourra pas être récupérée.",
    removeButton: "Supprimer cette photo",
    removeFailed: "La photo n'a pas pu être supprimée. Veuillez réessayer.",
    removeOffline:
      "La photo n'a pas pu être supprimée. Veuillez vérifier la connexion et réessayer.",
  },
  plantSearch: {
    defaultLabel: "Que plantez-vous ?",
    placeholder: "Lavande, digitale…",
    searching: "Recherche dans les listes de plantes…",
    onlineUnavailable:
      "Les listes de plantes en ligne sont injoignables pour l'instant, seules les plantes enregistrées sont affichées.",
    yourPlants: "Vos plantes",
    recentPlants: "Plantes récentes",
    inYourSeedStore: "Dans votre Réserve de graines",
    unlinkedPacketBadge: "Pas encore associé à une plante",
    otherPlants: "Autres plantes",
    genusOnly: "Genre seulement",
    nothingFound: "Aucun résultat pour « {query} ».",
    addByHand: "Pas dans la liste ? Ajoutez-la à la main",
    commonNameLabel: "Nom courant",
    commonNameRequired: "Saisissez un nom courant pour cette plante.",
    varietyLabel: "Variété (s'il y en a une)",
    botanicalNameLabel: "Nom botanique (si vous le connaissez)",
    addThisPlant: "Ajouter cette plante",
    searchInstead: "Chercher plutôt",
  },
  plantCreation: {
    conditionalHerbVatNote:
      "La lavande, le laurier, la camomille, l'hysope et la mélisse ne sont au taux zéro que cultivées et vendues comme herbes culinaires en pots individuels de moins de 2 litres ; le laurier ne doit pas non plus dépasser 50 cm de haut ni être taillé ou formé. Voyez avec votre comptable si vous les vendez comme plantes ornementales, en pots plus grands ou sous forme de laurier plus grand ou taillé.",
  },
  familyTree: {
    ranks: {
      kingdom: "Règne",
      phylum: "Embranchement",
      class: "Classe",
      order: "Ordre",
      family: "Famille",
      genus: "Genre",
      species: "Espèce",
    },
    heading: "Arbre de parenté",
    loading: "Recherche de l'arbre de parenté…",
    loadFailed:
      "L'arbre de parenté n'a pas pu être chargé pour l'instant. Tout le reste de la page fonctionne.",
    unlinkedManage:
      "Cette plante n'est pas encore associée à une espèce, donc son arbre de parenté ne peut pas être affiché. Cherchez-la plus bas dans « Trouver les informations de cette plante ».",
    unlinkedStaff:
      "Cette plante n'est pas encore associée à une espèce, donc son arbre de parenté ne peut pas être affiché. Le propriétaire peut l'associer depuis cette page.",
    unavailable:
      "Les informations en ligne sont injoignables pour l'instant, donc l'arbre de parenté n'est pas encore là. Revenez voir plus tard.",
    noClassification:
      "Cette plante est introuvable dans la classification en ligne, il n'y a donc pas d'arbre de parenté à afficher.",
    introWithRelatives:
      "Voici la place de cette plante parmi les autres. Ses parentes à la pépinière sont sur les branches.",
    introNoRelatives:
      "Voici la place de cette plante parmi les autres, des grands groupes jusqu'à la plante elle-même.",
    thisPlant: "Cette plante",
    hideBroader: "Masquer les groupes plus larges",
    showBroader: "Afficher les groupes plus larges",
    broaderAria: "Les groupes plus larges, à partir du niveau {rank}",
    treeAria:
      "Arbre de parenté, du niveau {rank} jusqu'à cette plante et ses parentes à la pépinière",
    hidePlantsOfSpecies: {
      one: "Masquer {count} plante de cette espèce",
      other: "Masquer les {count} plantes de cette espèce",
    },
    showPlantsOfSpecies: {
      one: "Afficher {count} plante de cette espèce",
      other: "Afficher les {count} plantes de cette espèce",
    },
    hidePlantsInRank: {
      one: "Masquer {count} plante de ce groupe ({rank})",
      other: "Masquer les {count} plantes de ce groupe ({rank})",
    },
    showPlantsInRank: {
      one: "Afficher {count} plante de ce groupe ({rank})",
      other: "Afficher les {count} plantes de ce groupe ({rank})",
    },
    showFirstOfSpecies:
      "N'afficher que les {count} premières plantes de cette espèce",
    showAllOfSpecies: "Afficher les {count} plantes de cette espèce",
    showFirstInRank:
      "N'afficher que les {count} premières plantes de ce groupe ({rank})",
    showAllInRank: "Afficher les {count} plantes de ce groupe ({rank})",
    matchedToHigherRank:
      "Cette plante n'est pas associée à une espèce précise, donc son arbre de parenté s'arrête au niveau {rank}.",
    noRelativesAtNursery:
      "Rien d'autre à la pépinière n'est encore apparenté à cette plante.",
    noRelativesInFamily:
      "Rien d'autre à la pépinière n'est encore dans cette famille.",
    hideDistant: "Masquer les parentes plus éloignées",
    showDistant: {
      one: "Afficher {count} parente plus éloignée",
      other: "Afficher {count} parentes plus éloignées",
    },
    credits:
      "La classification vient de la GBIF Backbone Taxonomy, partagée sous licence CC BY 4.0. Les noms courants viennent d'iNaturalist.",
    seeGbif: "Voir la GBIF Backbone Taxonomy",
    goToINaturalist: "Aller sur iNaturalist",
  },
  batchWhere: {
    heading: "Où il se trouve",
    noPlaceRecorded: "Aucun emplacement enregistré",
    loadFailed:
      "Les emplacements des plaques de ce lot n'ont pas pu être chargés. Veuillez réessayer.",
    placesFromDevice:
      "Les emplacements à jour n'ont pas pu être chargés, voici donc les derniers enregistrés sur cet appareil.",
    chooseDestination: "Choisissez où il va.",
    movedWaiting: "{code} déplacée vers {place}",
    movedDone: "{code} déplacé vers {place}.",
    moveToLabel: "Déplacer vers",
    choosePlaceholder: "Choisir…",
    moveIt: "Déplacer",
    move: "Déplacer",
    savedStraightAway: "Un déplacement est enregistré tout de suite.",
  },
  healthCheck: {
    titles: {
      step1: "Où faites-vous le contrôle ?",
      step2: "Qu'avez-vous observé ?",
      step3: "Vérifier et enregistrer",
    },
    helpTopic: "le contrôle phytosanitaire",
    choices: {
      Clear: "Rien à signaler",
      MinorProblem: "Problème mineur",
      Suspected:
        "Je soupçonne un ravageur ou une maladie grave à déclaration obligatoire",
    },
    shortChoices: {
      Clear: "Rien à signaler",
      MinorProblem: "Problème mineur",
      Suspected: "Soupçon de ravageur grave",
    },
    changeTrayAria: "Modifier {code}",
    needsNoteTag: "Note requise",
    everyTrayLegend: "Toutes les plaques à la fois",
    everyTrayCaption:
      "Donnez la même réponse à toutes les plaques, puis changez celles qui diffèrent.",
    sharedNoteLabel: "Une note pour chaque plaque qui n'en a pas encore",
    sharedNotePlaceholder: "Par exemple, pucerons sur toute la tablette",
    useSharedNoteButton: {
      one: "Mettre cette note sur {count} plaque",
      other: "Mettre cette note sur {count} plaques",
    },
    typeNoteFirst: "Écrivez d'abord une note ci-dessus.",
    eachTrayLegend: "Ce que vous avez trouvé sur chaque plaque",
    trayGroupAria: "Ce que vous avez trouvé sur {code}",
    whatDidYouSee: "Qu'avez-vous vu sur {code} ?",
    minorPlaceholder: "Par exemple, pucerons sur les jeunes pousses",
    suspectedPlaceholder:
      "Par exemple, bords de feuilles brûlés sur plusieurs plantes",
    scanNotFound:
      "Aucun emplacement avec des plaques ne correspond à cette étiquette. Vérifiez l'étiquette ou choisissez un emplacement ci-dessous.",
    missingNoteOnTray:
      "Veuillez noter ce que vous avez trouvé sur cette plaque.",
    missingNotesSummary: "Veuillez noter ce que vous avez trouvé sur {trays}.",
    loadFailed:
      "Les emplacements et les plaques n'ont pas pu être chargés. Vérifiez le réseau et réessayez.",
    loading: "Recherche des emplacements et des plaques.",
    noPlacesWithTrays:
      "Aucun de vos emplacements ne contient de plaque, il n'y a donc encore rien à contrôler. Déplacez une plaque vers un emplacement, puis recommencez le contrôle.",
    choosePlacesIntro:
      "Choisissez les emplacements à contrôler. Chacun comprend les plaques des emplacements qu'il contient.",
    wholeSiteWarning:
      "Vous avez choisi un site entier. En contrôlant une serre, un tunnel ou une tablette à la fois, il est plus facile de bien regarder chaque plaque.",
    scanPlaceLabel: "Scanner l'étiquette d'un emplacement",
    placeCodePlaceholder: "Code d'emplacement",
    addPlaceButton: "Ajouter cet emplacement",
    findPlaceLabel: "Pas d'étiquette ? Cherchez un emplacement",
    placeNamePlaceholder: "Nom de l'emplacement",
    placesLegend: "Emplacements avec des plaques",
    dueHeading: "À contrôler",
    otherPlacesHeading: "Autres emplacements",
    tickAllDue: "Tout cocher",
    untickAllDue: "Tout décocher",
    traysDue: {
      one: "{count} plaque à contrôler",
      other: "{count} plaques à contrôler",
    },
    includedWithParent: "Compris avec {parent}.",
    inParent: "Dans {parent}",
    traysCount: {
      one: "{count} plaque",
      other: "{count} plaques",
    },
    noMatchingPlace:
      "Aucun emplacement avec des plaques ne correspond à « {query} ».",
    checkingInPlaces: {
      one: "Vous contrôlez {count} plaque dans {places}.",
      other: "Vous contrôlez {count} plaques dans {places}.",
    },
    existingHoldNote:
      "Une plaque déjà sous blocage phytosanitaire reste bloquée jusqu'à ce que le propriétaire enregistre la levée par l'inspecteur sur la page de cette plaque.",
    guideSummary: "Que chercher lors d'un contrôle phytosanitaire",
    guideBody:
      "Regardez le dessous des feuilles, les tiges et les jeunes pousses : flétrissement, feuilles brûlées, rameaux desséchés, galles, cochenilles, aleurodes, thrips ou taches inhabituelles. Sur les hôtes de Xylella à haut risque (lavande, romarin, olivier, laurier-rose et Polygala par exemple), surveillez les brûlures et le dessèchement, et cherchez des cercopes.",
    guideScorchAlt: "Brûlure sur les bords de feuilles de laurier-rose",
    guideScorchCaption: "Feuilles brûlées",
    guideDiebackAlt: "Rameaux d'olivier desséchés",
    guideDiebackCaption: "Rameaux desséchés",
    guideSpittlebugAlt: "Cercope des prés sur une tige",
    guideSpittlebugCaption: "Cercope (insecte vecteur)",
    noTraysInChosen:
      "Il n'y a pas de plaque à contrôler dans les emplacements choisis.",
    reviewAria: "Ce que vous avez trouvé",
    suspectedLabel:
      "Soupçon de ravageur ou de maladie grave à déclaration obligatoire :",
    minorLabel: "Problème mineur :",
    lookedAtPlantsCheckbox: "J'ai regardé les plantes de ces emplacements.",
    aphaOwnerNotice: {
      one: "{count} plaque signalée passera sous blocage phytosanitaire. Isolez les plantes. Ne les déplacez pas, ne les vendez pas et ne les traitez pas sans instruction de l'APHA. Signalez tout de suite à l'APHA ce que vous avez trouvé, au 0300 1000 313.",
      other:
        "Les {count} plaques que vous signalez passeront sous blocage phytosanitaire. Isolez les plantes. Ne les déplacez pas, ne les vendez pas et ne les traitez pas sans instruction de l'APHA. Signalez tout de suite à l'APHA ce que vous avez trouvé, au 0300 1000 313.",
    },
    aphaGuidanceLink: "Consulter les consignes de signalement APHA",
    aphaStaffNotice: {
      one: "{count} plaque signalée passera sous blocage phytosanitaire. Isolez les plantes. Ne les déplacez pas, ne les vendez pas, ne les traitez pas, et prévenez tout de suite le propriétaire pour qu'il le signale à l'APHA au 0300 1000 313.",
      other:
        "Les {count} plaques que vous signalez passeront sous blocage phytosanitaire. Isolez les plantes. Ne les déplacez pas, ne les vendez pas, ne les traitez pas, et prévenez tout de suite le propriétaire pour qu'il le signale à l'APHA au 0300 1000 313.",
    },
    cancelWithFindings:
      "Si vous partez maintenant, ce que vous avez noté ne sera pas enregistré. Abandonner ce contrôle ?",
    cancelEmpty:
      "Rien n'est encore enregistré. Quitter ce contrôle phytosanitaire ?",
    keepChecking: "Continuer le contrôle",
    discardCheck: "Abandonner le contrôle",
    saveCheckButton: {
      one: "Enregistrer le contrôle de {count} plaque",
      other: "Enregistrer le contrôle de {count} plaques",
    },
    savingCheckStatus: "Enregistrement du contrôle en cours.",
    checkingCountStatus: {
      one: "Vous contrôlez {count} plaque.",
      other: "Vous contrôlez {count} plaques.",
    },
    choosePlaceStatus: "Choisissez au moins un emplacement pour continuer.",
    confirmLookedStatus:
      "Cochez la case ci-dessus pour confirmer que vous avez regardé les plantes avant d'enregistrer.",
    trayNotFoundError:
      "Cette plaque est introuvable. Elle a peut-être été vidée ou déplacée depuis l'ouverture de la liste.",
    traySaveFailedError:
      "Le contrôle de cette plaque n'a pas pu être enregistré. Veuillez vérifier la note et réessayer.",
    trayOfflineError:
      "Il n'y a pas de connexion, cette plaque n'est donc pas encore enregistrée.",
    resultSaved: {
      one: "Le contrôle phytosanitaire est enregistré pour {count} plaque.",
      other: "Le contrôle phytosanitaire est enregistré pour {count} plaques.",
    },
    resultMinor: {
      one: "{count} problème mineur a été noté.",
      other: "{count} problèmes mineurs ont été notés.",
    },
    resultHeldOwner: {
      one: "{count} plaque est maintenant sous blocage phytosanitaire : signalez-la à l'APHA au 0300 1000 313.",
      other:
        "{count} plaques sont maintenant sous blocage phytosanitaire : signalez-les à l'APHA au 0300 1000 313.",
    },
    resultHeldStaff: {
      one: "{count} plaque est maintenant sous blocage phytosanitaire : prévenez tout de suite le propriétaire pour qu'il le signale à l'APHA.",
      other:
        "{count} plaques sont maintenant sous blocage phytosanitaire : prévenez tout de suite le propriétaire pour qu'il le signale à l'APHA.",
    },
    resultLeft: {
      one: "{count} plaque n'a pas pu être enregistrée et reste dans la liste. Réessayez quand il y aura du réseau.",
      other:
        "{count} plaques n'ont pas pu être enregistrées et restent dans la liste. Réessayez quand il y aura du réseau.",
    },
    summaryAllClear: {
      one: "{count} plaque contrôlée : rien à signaler.",
      other: "{count} plaques contrôlées : rien à signaler sur aucune.",
    },
    summaryWithFindings: {
      one: "{count} plaque contrôlée : {findings}.",
      other: "{count} plaques contrôlées : {findings}.",
    },
    summaryClearPart: "{count} sans rien à signaler",
    summaryMinorPart: {
      one: "{count} problème mineur ({details})",
      other: "{count} problèmes mineurs ({details})",
    },
    summarySuspectedPart: {
      one: "{count} soupçon de ravageur ou de maladie grave à déclaration obligatoire ({details})",
      other:
        "{count} soupçons de ravageurs ou de maladies graves à déclaration obligatoire ({details})",
    },
    findingOnTraysCount: {
      one: "{note} sur {count} plaque",
      other: "{note} sur {count} plaques",
    },
    findingOnLabels: "{note} sur {labels}",
  },
  linkBatch: {
    steps: {
      chooseSource: "Choisir l'origine",
      pickPacketOrInvoice: "Choisir le sachet ou la facture",
      chooseInvoiceLine: "Choisir la ligne de facture",
      chooseSeedPacket: "Choisir le sachet de graines",
      details: "Détails",
      amountAndDetails: "Quantité et informations",
      checkAndLink: "Vérifier et lier",
    },
    sectionAria: "Lier l'origine du lot {code}",
    heading: "Lier le lot {code}",
    intro:
      "{plant} · Reliez ce lot à son sachet dans Réserve de graines ou à sa facture fournisseur, pour garder ensemble les coûts et les données de passeport.",
    stepsAria: "Étapes pour lier le lot",
    loading: "Chargement de Réserve de graines et des factures fournisseur…",
    batchLoadFailed:
      "Les informations de ce lot n'ont pas pu être chargées. Veuillez réessayer.",
    step1Heading: "D'où vient ce lot ?",
    seedStoreTitle: "Réserve de graines",
    seedStoreDescription:
      "Liez cette plaque à un sachet ou un lot déjà dans Réserve de graines. Son coût et la quantité restante seront mis à jour automatiquement.",
    invoiceLineTitle: "Ligne de facture fournisseur",
    invoiceLineBoughtInDescription:
      "Liez ces plantes achetées directement à leur ligne de facture fournisseur.",
    invoiceLineSeedDescription:
      "Liez directement à une ancienne ligne de facture de graines absente de Réserve de graines.",
    step2SeedHeading: "Choisissez le sachet de graines",
    step2InvoiceHeading: "Choisissez la ligne de facture fournisseur",
    filterLabel: "Filtrer",
    filterSeedPlaceholder: "Cherchez par plante, fournisseur ou lot",
    filterInvoicePlaceholder: "Cherchez par fournisseur, référence ou article",
    stockLoadFailed:
      "Réserve de graines n'a pas pu être chargée. Veuillez réessayer.",
    noMatchingStock:
      "Aucun sachet correspondant à {plant} dans Réserve de graines. Ajoutez d'abord la facture fournisseur ou le sachet, puis revenez ici.",
    stockBoughtMeta: "{remaining} · acheté : {bought}",
    lotSuffix: "Lot {reference}",
    purchasesLoadFailed:
      "Les factures fournisseur n'ont pas pu être chargées. Veuillez réessayer.",
    noMatchingLines:
      "Aucune ligne de facture fournisseur ne correspond. Vérifiez que la facture a été saisie avec le bon type d'article.",
    netCostMeta: "{amount} HT",
    step3InvoiceHeading: "Confirmer les informations",
    step3SeedHeading: "Confirmer la quantité et les informations",
    seedUsedLabel:
      "Quelle quantité de graines ce lot a-t-il utilisée ? (facultatif, unité : {unit})",
    derivedFromSowing:
      "Calculé d'après le semis de ce lot ({summary}). Modifiez si besoin.",
    seedsCountFallback: {
      one: "{count} graine",
      other: "{count} graines",
    },
    allLeftPreset: "Tout le reste ({amount})",
    halfLeftPreset: "Il reste la moitié ({amount})",
    notSure: "Je ne sais pas",
    fillMissingDetailsLabel:
      "Compléter sur ce lot le fournisseur, le lot/la référence ou la date limite de semis manquants, d'après l'origine liée.",
    replaceSupplierLabel:
      "Remplacer le fournisseur actuel de ce lot par {supplier}, comme sur cette facture.",
    step4Heading: "Vérifier avant de lier",
    batchFact: "Lot",
    seedPacketFact: "Sachet de graines",
    amountUsedFact: "Quantité utilisée",
    amountNotSpecified: "Non précisée (quantité inchangée)",
    supplierInvoiceFact: "Facture fournisseur",
    invoiceLineFact: "Ligne de facture",
    fillMissingFact: "Compléter ce qui manque",
    keepBatchAsIs: "Non, garder le lot tel quel",
    historyNote:
      "Ce lien reste dans l'historique des corrections du lot, pour un suivi et des données de passeport complets.",
    linking: "Liaison en cours…",
    linkThisBatch: "Lier ce lot",
    onlySeedBatches:
      "Seuls les lots de graines peuvent être liés à Réserve de graines.",
    onlyOwnerInvoice:
      "Seul le propriétaire peut lier directement à une facture fournisseur.",
    chooseSeedPacketFirst:
      "Veuillez choisir un sachet de graines avant de continuer.",
    chooseInvoiceLineFirst:
      "Veuillez choisir une ligne de facture fournisseur avant de continuer.",
    positiveAmountError:
      "Saisissez une quantité utilisée supérieure à zéro (au moins 0.001), ou laissez vide si vous ne savez pas.",
    onlyAmountLeft: {
      one: "Il ne reste que {amount} dans cette entrée de Réserve de graines.",
      other:
        "Il ne reste que {amount} dans cette entrée de Réserve de graines.",
    },
    linkedSeedDone: "Le lot {code} est maintenant lié à Réserve de graines.",
    linkedInvoiceDone:
      "Le lot {code} est maintenant lié à la facture fournisseur.",
    refusals: {
      AlreadyLinked: "Ce lot est déjà lié à une origine.",
      CuttingsCannotLink:
        "Les lots de boutures viennent d'un pied-mère et ne peuvent pas être liés à Réserve de graines ni à une facture fournisseur.",
      SeedProvenanceCycle:
        "Choisissez des graines récoltées sur un autre lot. Celles-ci viennent de ce lot ou d'un lot qui en est issu.",
      PlantMismatch:
        "Ce sachet de graines est enregistré pour une autre plante que ce lot.",
      SeedStockDiscarded:
        "Ce sachet de graines est marqué comme jeté et ne peut pas être lié.",
      ExceedsRemainingSeed:
        "C'est plus que ce qui reste dans Réserve de graines. Saisissez une quantité plus petite ou laissez vide.",
      UseSeedStock:
        "Cette ligne de facture a déjà un sachet dans Réserve de graines. Liez plutôt le lot à Réserve de graines.",
      SourceKindMismatch:
        "Cette origine ne correspond pas au départ de ce lot, semé ou acheté.",
      SupplierMismatch:
        "Ce lot a actuellement un autre fournisseur. Cochez la case pour prendre celui de la facture, ou choisissez la bonne facture fournisseur.",
      generic: "Ce lot n'a pas pu être lié pour l'instant. Veuillez réessayer.",
    },
  },
  supplierRegistrations: {
    passportLabel: "Numéro de passeport phytosanitaire de {supplier}",
    passportPlaceholder: "GB 123456",
    otherLabel: "Autres numéros d'enregistrement",
    otherPlaceholder: "Normes semences : 12345",
    savedStraightAway: "Ils sont enregistrés tout de suite pour {supplier}.",
    saveNumbers: "Enregistrer les numéros",
    passportSummary: "Numéro de passeport {number}.",
    noneYet: "Il n'y a pas encore de numéro d'enregistrement pour {supplier}.",
    changeNumbers: "Modifier les numéros",
    addNumbers: "Ajouter des numéros",
    saveFailed:
      "Ces numéros n'ont pas pu être enregistrés. Veuillez les raccourcir.",
    saveOffline:
      "Ces numéros n'ont pas pu être enregistrés. Veuillez vérifier la connexion.",
  },
  seedPlantPicker: {
    defaultLabel: "Plante",
    defaultSearchLabel:
      "Cherchez parmi vos plantes ou ajoutez-en une depuis les listes de plantes",
    matchedPlantFallback: "Plante associée",
    keepCurrentPlant: "Garder la plante actuelle",
    changePlant: "Modifier la plante",
    archivedHint:
      "Auparavant lié à {name}, qui est archivée. Choisissez une plante active ci-dessous ou laissez sans association.",
    addingToCatalogue: "Ajout de la plante à votre catalogue…",
    confirmNewTitle: "Confirmez les informations de cette nouvelle plante",
    loadingSuggestions: "Recherche de conseils de culture…",
    suggestionsFound:
      "Des conseils de culture ont été trouvés et seront enregistrés avec cette plante.",
    commonNameLabel: "Nom courant",
    commonNameRequired: "Saisissez un nom courant pour cette plante.",
    varietyLabel: "Variété (facultatif)",
    varietyPlaceholder: "p. ex. Mammoth Mixed",
    botanicalLabel: "Nom botanique (facultatif)",
    botanicalPlaceholder: "p. ex. Lathyrus odoratus",
    categoryLabel: "Catégorie (facultatif)",
    categoryPlaceholder: "p. ex. annuelle, vivace, légume",
    vatRateLabel: "Taux de TVA à la vente",
    vatStandard: "Taux normal",
    vatReduced: "Taux réduit",
    vatZero: "Sans TVA (taux zéro)",
    addAndSelect: "Ajouter et choisir la plante",
    backToSearch: "Retour à la recherche",
    archivedConflict:
      "Cette plante est archivée dans votre liste. Demandez au propriétaire de la restaurer, ou choisissez-en une autre.",
    addSpeciesFailed:
      "Cette plante n'a pas pu être ajoutée pour l'instant. Veuillez réessayer.",
    alreadyOnList:
      "Cette plante est déjà dans votre liste. Revenez à la recherche et choisissez-la.",
    saveManualFailed:
      "Cette plante n'a pas pu être enregistrée. Veuillez vérifier le nom et réessayer.",
  },
  editBatch: {
    title: "Modifier le lot {code}",
    checkTitle: "Vérifier les modifications",
    stepsAria: "Étapes pour modifier le lot",
    steps: {
      step1: "Informations de base du lot",
      step2: "Date de départ et nombre",
      step3: "Fournisseur, lot et origine",
      step4: "Vérifier les modifications",
    },
    sources: {
      SeedLot: "Graines",
      BoughtIn: "Acheté",
      Cuttings: "Boutures",
    },
    whenAsked: {
      SeedLot: "Quand ont-elles été semées ?",
      BoughtIn: "Quand sont-elles arrivées ?",
      Cuttings: "Quand les boutures ont-elles été prélevées ?",
    },
    whenAskedRoughly: {
      SeedLot: "Quand ont-elles été semées, à peu près ?",
      BoughtIn: "Quand sont-elles arrivées, à peu près ?",
      Cuttings: "Quand les boutures ont-elles été prélevées, à peu près ?",
    },
    changes: {
      plant: "Plante",
      source: "Source",
      started: "Démarrées",
      howMany: "Combien",
      supplier: "Fournisseur",
      lotOrReference: "Lot ou référence",
      motherPlant: "Pied-mère",
      seedSown: "Graines semées",
      sowBy: "À semer avant",
      originCountry: "Pays d'origine",
      seedUsed: "Graines utilisées",
      purpose: "Usage",
      notKnown: "Inconnu",
      notSet: "Non renseigné",
    },
    thisBatchFallback: "ce lot",
    notFound: "Ce lot est introuvable.",
    loadFailed: "Ce lot n'a pas pu être chargé. Veuillez réessayer.",
    lookupFailedPlants:
      "Les plantes de ce lot n'ont pas pu être chargées. La modification attend leur chargement.",
    lookupFailedSuppliers:
      "Les fournisseurs de ce lot n'ont pas pu être chargés. La modification attend leur chargement.",
    lookupFailedBoth:
      "Les plantes et les fournisseurs de ce lot n'ont pas pu être chargés. La modification attend leur chargement.",
    suppliersRefreshFailed:
      "Les fournisseurs n'ont pas pu être actualisés. Veuillez réessayer.",
    suppliersRefreshOffline:
      "Les fournisseurs n'ont pas pu être actualisés. Veuillez vérifier la connexion et réessayer.",
    latestCheckFailed:
      "Les dernières informations du lot n'ont pas pu être vérifiées. Veuillez réessayer.",
    step1Intro:
      "Modifiez la plante ou le départ de ce lot, déplacez ses plaques, ou ajoutez des photos du sachet et de l'étiquette. Les photos et les déplacements sont enregistrés tout de suite.",
    photosSavedNote: "Les photos sont enregistrées dès qu'elles sont prises.",
    plantLabel: "Plante",
    otherWorkRecordedSource:
      "D'autres travaux ont été saisis depuis sur ces plantes, leur départ ne peut donc plus être modifié.",
    motherPlantLockedSource:
      "Ces boutures sont liées à un pied-mère, donc la plante et leur départ ne peuvent pas être modifiés.",
    uncountedLockedSource:
      "Ces graines ont été semées sans être comptées, leur départ ne peut donc pas être modifié ici.",
    purposeLegend: "À quoi serviront ces plantes ?",
    step2Intro:
      "Corrigez la date de départ de ce lot et le nombre de graines ou de plantes.",
    howMuchSeedLegend: "Quelle quantité de graines ?",
    aboutHowManySeedsLabel: "Nombre approximatif de graines",
    gramsOfSeedLabel: "Grammes de graines",
    wholePacketsLabel: "Combien de sachets entiers ? (facultatif)",
    packetSaysLabel: "Que dit le sachet ? (facultatif)",
    sownWithoutCountingNote:
      "Elles ont été semées sans être comptées. Le nombre viendra du comptage à la levée ou au repiquage.",
    quantityWillClearWarning:
      "La quantité de la plaque ({quantity}) sera effacée, et la plaque apparaîtra comme non comptée jusqu'au prochain comptage.",
    iDontKnow: "Je ne sais pas",
    howManySeedsWentIn: "Combien de graines semées",
    howManyToStartWith: "Combien au départ",
    otherWorkUncountedHint:
      "D'autres travaux ont été saisis depuis le semis, donc le jour du semis ne peut être qu'avancé. Vous pouvez encore ajuster la quantité semée et celle prise dans Réserve de graines.",
    otherWorkStartedWithHint:
      "Ce lot a commencé avec {quantity}. D'autres travaux ont été saisis depuis, donc le jour ne peut être qu'avancé, et le départ et le nombre restent tels quels. Utilisez « Compter » pour corriger le nombre.",
    otherWorkUnknownDateHint:
      "Ce lot a été saisi avec {quantity}. D'autres travaux ont été saisis depuis, donc le départ et le nombre restent tels quels. Utilisez « Compter » pour corriger le nombre.",
    noStartEventHint:
      "Ce lot n'a pas commencé par un semis, une arrivée ou des boutures, donc le départ, le jour et le nombre ne peuvent pas être modifiés ici.",
    usedFromSeedStoreLabel: "Pris dans Réserve de graines ({unit})",
    leaveBlankIfNotSure: "Laissez vide si vous ne savez pas",
    currentSeedBalance:
      "Quantité restante dans Réserve de graines : {balance}.",
    wholePacketPreset: "Sachet entier ({amount})",
    halfPacketPreset: "Demi-sachet (0.5)",
    notSure: "Je ne sais pas",
    step3CuttingsIntro:
      "Indiquez le pied-mère et le pays d'origine pour le suivi de ce lot.",
    step3OtherIntro:
      "Indiquez le fournisseur, le lot ou la référence, la date limite de semis et le pays d'origine, pour pouvoir retracer ce lot plus tard.",
    motherPlantLockedNote:
      "Ces boutures viennent de {mother} et restent liées à ce pied-mère.",
    motherPlantLabel: "Pied-mère",
    supplierLabel: "Fournisseur",
    notListed: "Pas dans la liste",
    lotOrReferenceLabel: "Lot ou référence",
    lotOrReferenceHint:
      "Recopiez le numéro de lot du sachet pour pouvoir retrouver l'origine des graines en cas de problème.",
    originCountryLabel: "Pays d'origine",
    somewhereElse: "Ailleurs…",
    originCountryHint:
      "C'est là que les graines ou les plantes ont été produites. C'est indiqué sur le sachet ou l'étiquette du fournisseur.",
    twoLetterCodeLabel: "Code pays à deux lettres, par exemple NL",
    boughtInNeedsSupplier:
      "Les plantes achetées doivent avoir leur fournisseur, pour que vous puissiez les retracer plus tard.",
    notLinkedHeading:
      "Pas encore lié à Réserve de graines ni à une facture fournisseur",
    notLinkedBody:
      "Reliez ce lot à son sachet dans la Réserve de graines ou à sa facture fournisseur pour compléter son coût et sa provenance.",
    sayWhereItCameFrom: "Indiquer d'où il vient",
    skipOptionalDetails: "Passer les informations facultatives",
    checkTheChanges: "Vérifier les modifications",
    nothingChanged: "Rien n'a changé.",
    onlyPhotosChanged: {
      one: "La photo est enregistrée. Rien d'autre n'a changé.",
      other: "Les photos sont enregistrées. Rien d'autre n'a changé.",
    },
    backToBatch: "Retour au lot",
    correctionsKeptNote:
      "Ces corrections sont conservées avec votre nom et figurent sur le rapport de suivi du lot.",
    keptReceivedPassports: {
      one: "{count} passeport reçu garde ce qui y était imprimé ; ajoutez-en un nouveau si les plantes sont arrivées avec un autre.",
      other:
        "Ses {count} passeports reçus gardent ce qui y était imprimé ; ajoutez-en un nouveau si les plantes sont arrivées avec un autre.",
    },
    keptSplitBatches: {
      one: "{count} lot séparé de celui-ci garde ses propres informations.",
      other:
        "Les {count} lots qui en ont été séparés gardent leurs propres informations.",
    },
    saveChanges: "Enregistrer les modifications",
    changeSomethingElse: "Modifier autre chose",
    savedDone: "Lot {code} corrigé",
    errors: {
      aboutRange:
        "Veuillez saisir un nombre entier de graines entre 1 et 1,000,000 avant de continuer.",
      gramsRange:
        "Veuillez saisir le poids des graines en grammes, plus de 0 et jusqu'à 10,000.",
      packetSaysMax: "Limitez ce que dit le sachet à 200 caractères.",
      wholePacketsRange:
        "Veuillez saisir un nombre entier de sachets entre 1 et 1,000,000 avant de continuer.",
      seedUsedPositive:
        "Saisissez une quantité utilisée supérieure à zéro (au moins 0.001), ou choisissez « Je ne sais pas ».",
      quantityRange:
        "Saisissez un nombre entier de 1 à 1,000,000 avant de continuer.",
      sayHowManySeedsContinue:
        "Veuillez indiquer combien de graines ont été semées avant de continuer.",
      sayHowManySeedsSave: "Indiquez combien de graines ont été semées.",
      twoLetterCountry:
        "Saisissez un code pays à deux lettres, par exemple NL.",
      motherMax: "Limitez le nom du pied-mère à 200 caractères.",
      referenceMax: "Limitez le lot ou la référence à 200 caractères.",
      countInsteadSeed:
        "D'autres travaux ont été saisis sur cette plaque depuis le semis, elle ne peut donc plus passer de comptée à non comptée ou l'inverse. Utilisez « Compter » sur la plaque pour lui donner un nombre.",
      countInsteadOther: "Indiquez combien il y en avait au départ.",
      linkedSource:
        "Ce lot est lié à un sachet de graines ou à une facture fournisseur, donc sa plante et son type d'origine doivent rester compatibles.",
      seedOnly:
        "Cela laisserait une plaque dans une réserve ou boîte à graines. Déplacez-la d'abord vers une serre, tablette ou planche.",
      onSite:
        "La plaque se retrouverait directement sur le site, ce qui n'est pas possible. Déplacez-la d'abord vers une serre, une tablette ou une planche.",
      exceedsRemainingSeed:
        "C'est plus que les graines restantes dans Réserve de graines. Vérifiez la quantité restante du sachet ou saisissez une quantité plus petite.",
      seedStockClosed:
        "Ces graines sont marquées comme terminées ou jetées, la quantité utilisée ne peut donc pas être modifiée.",
      batchHasSales:
        "Ce lot a déjà des ventes enregistrées, il doit donc rester destiné à la vente.",
      batchHasIssuedPassports:
        "Des passeports phytosanitaires ont déjà été délivrés à des clients pour ce lot, il doit donc rester destiné à la vente.",
      batchIsReady:
        "Ce lot est marqué comme prêt à la vente. Annulez cette étape sur la plaque avant de changer sa destination.",
      startLocked:
        "D'autres travaux ont été saisis depuis sur ces plantes, donc leur départ, le jour et le nombre ne peuvent plus être modifiés. Utilisez « Compter » pour corriger le nombre.",
      badRequest:
        "L'enregistrement a échoué. Veuillez vérifier la quantité semée, le fournisseur et le code pays à deux lettres.",
      batchMissing: "Ce lot n'existe plus.",
      saveGeneric: "L'enregistrement a échoué. Veuillez réessayer.",
    },
  },
  labelSheets: {
    title: "Imprimer des étiquettes sur A4",
    helpTopic: "imprimer des étiquettes sur A4",
    helpText:
      "L'impression se fait sur des planches A4 autocollantes avec une imprimante ordinaire. Pas besoin d'imprimante à étiquettes.",
    sentBanner:
      "Les étiquettes s'ouvrent dans un nouvel onglet, prêtes à imprimer. Si rien ne s'est ouvert, autorisez les fenêtres surgissantes pour Hortiplanner et recommencez.",
    tabs: {
      trays: "Plaques",
      places: "Emplacements",
      plants: "Plantes",
    },
    findLabel: "Rechercher",
    findTraysPlaceholder: "Plante, emplacement ou code",
    findNamePlaceholder: "Nom",
    chooseAllShown: "Tout sélectionner ({count})",
    whatToPrintAria: "Que faut-il imprimer",
    nothingToShow: "Il n'y a rien à afficher.",
    noPlaceRecorded: "Aucun emplacement enregistré",
    stickerSheetLabel: "Planche d'étiquettes",
    priceForLabel: "Prix pour",
    noPrice: "Sans prix",
    startAtStickerLabel: "Commencer à l'étiquette",
    tapFirstFreeHint:
      "Ou touchez la première étiquette libre d'une planche entamée.",
    stickersGridAria: "Étiquettes de la planche",
    startAtStickerAria: "Commencer à l'étiquette {number}",
    copiesOfEachLabel: "Exemplaires de chacune",
    plainPaperOutlines: "Papier ordinaire : tracer des lignes de découpe",
    previewAlt: "La première planche d'étiquettes, telle qu'elle sera imprimée",
    makeLabels: "Créer les étiquettes",
    drawingSheet: "Dessin de la planche…",
    showFirstSheet: "Afficher la première planche",
    chooseSomethingToPrint: "Choisissez quelque chose à imprimer.",
    sheetSummary:
      "{labels} sur {sheets}. Imprimez en taille réelle (100 %), et non « ajuster à la page ».",
    labelCount: {
      one: "{count} étiquette",
      other: "{count} étiquettes",
    },
    sheetCount: {
      one: "{count} planche",
      other: "{count} planches",
    },
    tooManyLabels:
      "Cela fait {count} étiquettes, et 300 au plus peuvent être créées à la fois. Choisissez-en moins, ou moins d'exemplaires.",
    needsConnection: "Les planches d'étiquettes ont besoin d'une connexion.",
    signedOut:
      "Votre session est fermée. Reconnectez-vous, puis créez les étiquettes.",
    missingTarget:
      "L'un des éléments choisis n'existe plus. Revenez en arrière et choisissez à nouveau.",
    makeFailed: "Les étiquettes n'ont pas pu être créées. Veuillez réessayer.",
    failedItems: {
      sheetSizes: "formats de planche",
      trays: "plaques",
      places: "emplacements",
      plants: "plantes",
      potSizes: "tailles de pot",
    },
    failedLoadSummary:
      "Chargement impossible pour l'instant : {items}. Veuillez réessayer.",
  },
  manyTrays: {
    sectionAria: "Travailler sur les plaques choisies",
    chosenCount: {
      one: "{count} plaque choisie",
      other: "{count} plaques choisies",
    },
    hide: "Masquer",
    actions: "Actions",
    recording: "Enregistrement…",
    germinatedPrompt: {
      one: "Noter {count} plaque comme levée sans comptage ? Aucune plante n'est comptée maintenant, alors comptez-la plus tard, quand vous pourrez.",
      other:
        "Noter {count} plaques comme levées sans comptage ? Aucune plante n'est comptée maintenant, alors comptez chaque plaque plus tard, quand vous pourrez.",
    },
    notAllSownWarning:
      "Certaines plaques choisies ne sont plus au stade « Semé », cela ne peut donc pas être noté pour elles.",
    recordGermination: "Noter la levée",
    germinatedWaiting: "{code} notée comme levée sans comptage",
    germinatedDone: {
      one: "{count} plaque notée comme levée sans comptage",
      other: "{count} plaques notées comme levées sans comptage",
    },
    readyPrompt: {
      one: "Marquer {count} plaque comme prête à la vente ?",
      other: "Marquer {count} plaques comme prêtes à la vente ?",
    },
    markReady: "Marquer comme prêtes",
    readyWaiting: "{code} marquée prête",
    readyDone: {
      one: "{count} plaque marquée comme prête",
      other: "{count} plaques marquées comme prêtes",
    },
    moveLabel: {
      one: "Déplacer {count} plaque vers",
      other: "Déplacer {count} plaques vers",
    },
    noPlacesSaved:
      "Aucun emplacement n'est encore enregistré sur cet appareil. Reconnectez-vous pour les charger avant de déplacer des plaques.",
    placesFromDevice:
      "Les emplacements à jour n'ont pas pu être chargés, cette liste est donc la dernière enregistrée sur cet appareil.",
    moveThem: "Déplacer",
    theNewPlace: "le nouvel emplacement",
    movedWaiting: "{code} déplacée vers {place}",
    movedDone: {
      one: "{count} plaque déplacée vers {place}",
      other: "{count} plaques déplacées vers {place}",
    },
    productLabel: "Produit",
    mappLabel: "Numéro MAPP (facultatif)",
    mappPlaceholder: "p. ex. MAPP 19999",
    doseLabel: "Dose",
    areaTreatedLabel: "Surface traitée",
    plantsAutoRecorded:
      "Les plantes de chaque plaque sont enregistrées automatiquement.",
    recordTreatment: "Enregistrer le traitement",
    fillTreatmentHint:
      "Indiquez le produit, la dose et ce que vous avez traité, puis vous pourrez l'enregistrer.",
    treatedWaiting: "{code} traitée avec {product}",
    treatedDone: {
      one: "{product} enregistré sur {count} plaque",
      other: "{product} enregistré sur {count} plaques",
    },
    noteLabel: "Note",
    notePrivacyHint:
      "Les notes sont conservées durablement. N'y inscrivez aucun nom ni coordonnées de personne.",
    recordNote: "Enregistrer la note",
    typeNoteFirst: "Écrivez d'abord une note ci-dessus.",
    noteWaiting: "Note sur {code}",
    noteDone: {
      one: "Note ajoutée à {count} plaque",
      other: "Note ajoutée à {count} plaques",
    },
    lostPrompt: {
      one: "Marquer toutes les plantes de {count} plaque comme perdues ? La plaque sera vide.",
      other:
        "Marquer toutes les plantes de {count} plaques comme perdues ? Les plaques seront vides.",
    },
    lostReasonLabel: "Pourquoi ont-elles été perdues ?",
    lostNoteLabel: "Note (facultatif)",
    lostConfirmTitle: {
      one: "Noter toutes les plantes de {count} plaque comme perdues ({reason}) ?",
      other:
        "Noter toutes les plantes de {count} plaques comme perdues ({reason}) ?",
    },
    lostConfirmEmpty: {
      one: "Cette plaque sera vide.",
      other: "Toutes les plaques choisies seront vides.",
    },
    lostConfirmWithNote: {
      one: "Votre note y sera aussi ajoutée.",
      other: "Votre note sera aussi ajoutée à chacune.",
    },
    yesMarkLost: {
      one: "Oui, marquer {count} plaque comme perdue",
      other: "Oui, marquer {count} plaques comme perdues",
    },
    goBack: "Retour",
    markLostButton: {
      one: "Marquer {count} plaque comme perdue",
      other: "Marquer {count} plaques comme perdues",
    },
    lostWaiting: "Toutes les plantes de {code} perdues ({reason})",
    lostDone: {
      one: "{count} plaque marquée comme perdue ({reason})",
      other: "{count} plaques marquées comme perdues ({reason})",
    },
    actionButtons: {
      germinated: "Levé",
      markReady: "Marquer comme prêtes",
      move: "Déplacer",
      treated: "Traité",
      note: "Note",
      lost: "Perte",
      printLabels: "Imprimer les étiquettes",
    },
    markReadyHiddenNote:
      "« Marquer comme prêtes » est masqué car au moins un contenant choisi a des plantes d'exposition, à graines ou à usage personnel.",
    germinatedHiddenNote:
      "« Levé » ne concerne que les plaques encore au stade « Semé ». Pour le noter, effacez la sélection, choisissez « Semé » en haut, puis faites votre choix.",
    resultWaitingPartial: {
      one: "{count} d'entre elles attend du réseau sur cet appareil.",
      other: "{count} d'entre elles attendent du réseau sur cet appareil.",
    },
    resultWaitingAll: {
      one: "Elle attend du réseau sur cet appareil.",
      other: "Elles attendent toutes du réseau sur cet appareil.",
    },
    resultFailed: {
      one: "Impossible pour {labels}. Ouvrez la plaque pour voir pourquoi. Elle seule reste choisie.",
      other:
        "Impossible pour {labels}. Ouvrez ces plaques pour voir pourquoi. Elles seules restent choisies.",
    },
  },
  startBatch: {
    stages: {
      findPlant: "Trouver la plante",
      howMany: "Combien ?",
      whereFrom: "D'où ?",
      photos: "Photos",
      whereGoing: "Où va-t-il ?",
      checkAndStart: "Vérifier et commencer",
    },
    stepsAria: "Étapes du nouveau lot",
    containerKinds: {
      Tray: "Plaque",
      PotGroup: "Lot de pots",
      BenchLot: "Groupe libre sur une tablette",
      GardenBed: "Planche de culture",
    },
    inContainerKind: {
      Tray: "dans une plaque",
      PotGroup: "dans un lot de pots",
      BenchLot: "en groupe libre sur une tablette",
      GardenBed: "dans une planche de culture",
    },
    photoChoices: {
      Packet: "Sachet de graines",
      Label: "Étiquette",
      Packaging: "Emballage",
      Plant: "La plante elle-même",
    },
    sources: {
      SeedLot: "Graines",
      BoughtIn: "Acheté",
      Cuttings: "Boutures",
    },
    existingStages: {
      Germinated: "Plantules",
      PottedOn: "En croissance",
      Ready: "Prêt à la vente",
    },
    whenAsked: {
      SeedLot: "Quand ont-elles été semées ?",
      BoughtIn: "Quand sont-elles arrivées ?",
      Cuttings: "Quand les boutures ont-elles été prélevées ?",
    },
    whenAskedAlreadyGrowing: {
      SeedLot: "Quand ont-elles été semées, à peu près ?",
      BoughtIn: "Quand sont-elles arrivées, à peu près ?",
      Cuttings: "Quand les boutures ont-elles été prélevées, à peu près ?",
    },
    startedLabel: {
      SeedLot: "Semé",
      BoughtIn: "Arrivé",
      Cuttings: "Boutures prélevées",
    },
    readFromPhotoTag: "Lu sur la photo",
    draftRestoredPlain:
      "Votre lot inachevé est de retour, là où vous en étiez.",
    draftRestoredWithWarnings: "Votre lot inachevé est de retour.",
    startAgain: "Recommencer",
    draftLoadBlocked:
      "Votre lot inachevé n'a pas pu être rétabli, car ceci n'a pas pu être chargé : {lookups}. Votre brouillon est en sécurité, réessayez dans un instant.",
    draftLookupNames: {
      plants: "plantes",
      potSizes: "tailles de pot",
      places: "emplacements",
      suppliers: "fournisseurs",
      supplierInvoices: "factures fournisseur",
      motherPlants: "les pieds-mères",
      seedStore: "réserve de graines",
    },
    draftWarnings: {
      potSizeUnavailable:
        "La taille de pot choisie n'est plus disponible. Choisissez-en une autre si besoin.",
      placeUnavailable:
        "L'emplacement choisi n'est plus disponible. Choisissez-en un autre si vous voulez noter où vont ces plantes.",
      lessSeedLeft:
        "Il reste maintenant moins de graines dans ce sachet. Vérifiez la quantité avant de commencer.",
      seedPacketGone:
        "Le sachet « {description} » n'est plus disponible dans Réserve de graines. Choisissez-en un autre ou continuez sans ; le reste de vos informations est conservé.",
      invoiceItemGone:
        "L'article de facture « {description} » ne peut plus être utilisé. Choisissez-en un autre ou continuez sans ; le reste de vos informations est conservé.",
      supplierGone:
        "Le fournisseur choisi n'est plus dans votre liste. Veuillez en choisir un à nouveau.",
      plantGone:
        "La plante choisie n'est plus dans votre liste de plantes actives. Choisissez-en une autre ; le reste de vos informations est conservé.",
      motherGone:
        "Le pied-mère choisi n'est plus dans votre liste. Choisissez-en un à nouveau si besoin.",
      photoNotKeptOne:
        "Cette photo n'a pas pu être conservée : {label}. Ajoutez-la à nouveau à l'étape « Photos ».",
      photoNotKeptMany:
        "Ces photos n'ont pas pu être conservées : {labels}. Ajoutez-les à nouveau à l'étape « Photos ».",
    },
    alreadySavedWithCount: {
      one: "Ce lot était déjà enregistré avec {count} plante, avant votre modification. Ouvrez-le pour la faire.",
      other:
        "Ce lot était déjà enregistré avec {count} plantes, avant votre modification. Ouvrez-le pour la faire.",
    },
    alreadySavedPlain:
      "Ce lot était déjà enregistré avant votre modification. Ouvrez-le pour la faire.",
    alreadySavedProduction:
      "Ce lot était déjà enregistré avant votre modification. Retrouvez-le dans Production et faites-la là-bas.",
    alreadySavedUncertain:
      "Ce lot était peut-être déjà enregistré avant votre modification. Regardez « Récent » dans « Saisir un travail » avant de réessayer.",
    earlierBatchSavedCode:
      "Votre lot précédent était déjà enregistré sous {code}. Un nouveau lot commence maintenant.",
    earlierBatchSavedPlain:
      "Votre lot précédent était déjà enregistré. Un nouveau lot commence maintenant.",
    earlierBatchCheckFailed:
      "Hortiplanner n'a pas pu vérifier si votre lot précédent a été enregistré. Quand il y aura du réseau, regardez « Récent » dans « Saisir un travail » avant de choisir une autre plante.",
    startSeparateHint:
      "Si vous vouliez les deux, commencez aussi un lot séparé.",
    openLabelButton: "Ouvrir {code}",
    startSeparateButton: "Commencer un lot séparé",
    fromSeedStoreBanner: "De Réserve de graines :",
    fromInvoiceBanner: "De la facture :",
    fromSupplierInvoiceBanner: "De la facture fournisseur :",
    whereFromHeading: "D'où vient ce lot ?",
    sowFromSeedStore: "Semer depuis Réserve de graines",
    sowFromSeedStoreCount: "Semer depuis Réserve de graines ({count})",
    fromSupplierInvoice: "D'une facture fournisseur",
    fromSupplierInvoiceCount: "D'une facture fournisseur ({count})",
    takeCuttings: "Prélever des boutures",
    alreadyGrowing: "Plantes que je cultive déjà",
    nothingLoaded:
      "Les informations nécessaires pour commencer un lot n'ont pas pu être chargées. Vérifiez le réseau et réessayez.",
    seedStoreLoadFailed:
      "Les sachets de Réserve de graines n'ont pas pu être chargés. Veuillez réessayer dans un instant.",
    searchSeedPacketsAria: "Chercher des sachets de graines",
    searchSeedPacketsPlaceholder:
      "Chercher un sachet par plante, fournisseur ou lot…",
    loadingSeedStore: "Chargement de la réserve de graines…",
    noActiveSeedPackets:
      "Il n'y a pas encore de sachet actif dans Réserve de graines.",
    noMatchingSeedPackets:
      "Aucun sachet actif ne correspond à cette recherche.",
    seedPacketsListAria: "Sachets de Réserve de graines",
    lotMeta: "Lot {reference}",
    sowByMeta: "À semer avant le {date}",
    invoiceLoadFailed:
      "Les factures fournisseur n'ont pas pu être chargées. Veuillez réessayer dans un instant.",
    searchInvoiceItemsAria: "Chercher des articles de factures fournisseur",
    searchInvoiceItemsPlaceholder:
      "Chercher par fournisseur, numéro de facture, plante ou date…",
    showStartedPlantLines:
      "Afficher les lignes de plantes qui ont déjà un lot ({count})",
    loadingInvoices: "Chargement des factures fournisseur…",
    noMatchingInvoiceItems:
      "Aucun article de facture ne correspond à cette recherche.",
    noUnstartedInvoiceLines:
      "Il n'y a pas encore de ligne de plantes ou de graines à démarrer sur les factures saisies.",
    invoiceItemsListAria: "Articles de factures fournisseur",
    invoiceLinePlantsCount: {
      one: "{count} plante",
      other: "{count} plantes",
    },
    invoiceLinePlantsStarted: {
      one: "{count} plante · commencé",
      other: "{count} plantes · commencé",
    },
    seedStoreBadge: "Réserve de graines",
    logNewInvoicePdf: "Saisir une nouvelle facture PDF",
    seedPacketCheckFailed:
      "Ce sachet n'a pas pu être vérifié. Veuillez réessayer.",
    seedPacketNoLongerActive:
      "Ce sachet n'est plus actif dans Réserve de graines. Choisissez une autre ligne ou regardez dans Réserve de graines.",
    cuttingsBanner:
      "Vous prélevez des boutures. Choisissez la plante ci-dessous pour désigner son pied-mère.",
    alreadyGrowingBanner:
      "Vous saisissez des plantes déjà en culture. Choisissez la plante ci-dessous, puis indiquez combien vous en avez et leur stade.",
    packetSaysPlant:
      "D'après le sachet, c'est {name}. Choisissez la plante correspondante ci-dessous.",
    unlinkedSeedStockHint:
      "Ce sachet de graines n'est pas encore associé à une plante. Choisissez sa plante ci-dessous ou ajoutez-la à la main.",
    plantsLoadFailed:
      "Les plantes de votre pépinière n'ont pas pu être chargées. Veuillez réessayer dans un instant.",
    wikipediaSuggestions:
      "Ces informations viennent de Wikipédia et sont enregistrées avec la plante : {details}. Vous pouvez les modifier dans « Plantes ».",
    varietyLabel: "Variété (s'il y en a une)",
    chooseDifferentPlant: "Choisir une autre plante",
    matchingSeedSingle:
      "Pour {plant}, il reste {remaining} dans Réserve de graines. Ces graines viennent-elles de là ?",
    useThisPacket: "Oui, utiliser ce sachet",
    useThisSeed: "Oui, utiliser ces graines",
    useSeedElsewhere: "Non, elles viennent d'ailleurs",
    matchingSeedMultiple: {
      one: "Pour {plant}, vous avez {count} lot dans Réserve de graines. Ces graines viennent-elles de là ?",
      other:
        "Pour {plant}, vous avez {count} lots dans Réserve de graines. Ces graines viennent-elles de l'un d'eux ?",
    },
    useNamedLot: "Oui, utiliser {description} ({remaining})",
    stageQuestion: "À quel stade sont-elles ?",
    onlyForSaleReady:
      "Seules les plantes destinées à la vente peuvent être marquées comme prêtes à la vente.",
    packetHolds: "Contenu d'après le sachet : {contents}.",
    howMuchSeedLegend: "Quelle quantité de graines ?",
    aboutSeedsHint:
      "Combien de graines, à peu près ? Estimez, ou reprenez ce que dit le sachet.",
    gramsLabel: "Grammes de graines",
    howManyWholePackets: "Combien de sachets entiers ?",
    packetSaysLabel: "Que dit le sachet ? (facultatif)",
    packetSaysPlaceholder: "environ 250 graines, ou 1 g",
    overdrawLead: "Le stock enregistré ne suffit pas :",
    overdrawMessage:
      "Il ne reste que {remaining} dans Réserve de graines, moins que ce semis ({used}). Mettez d'abord à jour le nombre de sachets dans Réserve de graines, ou cochez ci-dessous pour ne pas mesurer ce semis.",
    overdrawCheckbox:
      "Ne pas mesurer les graines utilisées pour l'instant (je confirmerai ou corrigerai le nombre de sachets après)",
    stockUnmeasuredPreview:
      "Nous ne saurons pas combien il reste dans le sachet. Confirmez ce qui reste dans Réserve de graines une fois le semis fini.",
    stockUncertainPreview:
      "Utilise {used}. Vérifiez ensuite le sachet pour confirmer ce qui reste.",
    stockRemainderPreview:
      "Utilise {used}, il restera {left} dans Réserve de graines.",
    uncountedTrayNote:
      "La plaque affiche la quantité semée jusqu'à ce que quelqu'un compte ce qui a levé, à la levée ou au repiquage.",
    purposeLegend: "À quoi serviront ces plantes ?",
    goingIntoLabel: "Va dans",
    potSizesLoadFailed:
      "Les tailles de pots n'ont pas pu être chargées. Veuillez réessayer dans un instant.",
    potSizesRefreshFailed:
      "Les tailles de pots n'ont pas pu être actualisées. Veuillez réessayer dans un instant.",
    noPotSizesStaff:
      "Aucune taille de pot n'est encore définie. Demandez au propriétaire de les ajouter.",
    potSizeLabel: "Taille de pot",
    notSet: "Non renseigné",
    noPotSizeCostWarning:
      "Aucune taille de pot n'est choisie, ces pots ne compteront donc pas dans le coût du lot.",
    step2Blocked: {
      quantity:
        "Saisissez un nombre entier de plantes de 1 à 1,000,000 avant de continuer.",
      grams: "Saisissez le poids en grammes avant de continuer.",
      about: "Saisissez un nombre approximatif de graines avant de continuer.",
      packets:
        "Saisissez un nombre entier de sachets de 1 à 1,000,000 avant de continuer.",
      overdraw:
        "Cochez la case ci-dessus pour ne pas mesurer les graines utilisées, ou réduisez la quantité.",
      layout: "Choisissez le type et le nombre de plaques avant de continuer.",
      generic: "Complétez les informations ci-dessus avant de continuer.",
    },
    alreadyGrowingStep3Hint:
      "Indiquez comment ces plantes ont commencé et quand à peu près, si vous le savez.",
    protectedVarietyWarning:
      "{plant} est marquée comme variété protégée (droit d'obtention végétale). Multiplier des variétés protégées pour la vente demande en général la licence de l'obtenteur.",
    invoiceLineStep3Note:
      "Le fournisseur, la date d'arrivée et le coût viennent de la ligne de facture choisie. Choisissez le pays d'origine ci-dessous.",
    madeSeedNote:
      "Réglé maintenant sur « Graines », car vous avez lu un sachet de graines.",
    iDontKnow: "Je ne sais pas",
    mothersLoadFailed:
      "Les pieds-mères n'ont pas pu être chargés. Veuillez réessayer dans un instant.",
    takenFromLabel: "Prélevées sur",
    noMotherPlantRecorded: "Aucun pied-mère enregistré",
    newMotherLabel: "Ou un nouveau pied-mère",
    newMotherPlaceholder: "Près de la porte",
    addMotherButton: "Ajouter ce pied-mère",
    motherAddedListFailed:
      "Le pied-mère a été ajouté, mais la liste à jour n'a pas pu être chargée.",
    motherDuplicate: "Cette plante a déjà un pied-mère de ce nom.",
    motherNameRequired: "Veuillez donner un nom au pied-mère.",
    suppliersLoadFailed:
      "Les fournisseurs n'ont pas pu être chargés. Veuillez réessayer dans un instant.",
    suppliersRefreshFailed:
      "Les fournisseurs n'ont pas pu être actualisés. Veuillez réessayer dans un instant.",
    supplierLabel: "Fournisseur",
    notListed: "Pas dans la liste",
    newSupplierLabel: "Nouveau fournisseur",
    newSupplierPhotoHint:
      "{name} n'est pas encore dans votre liste de fournisseurs. Appuyez sur « Ajouter le fournisseur » pour l'ajouter.",
    newSupplierPassportLabel:
      "Son numéro de passeport phytosanitaire (si vous le connaissez)",
    newSupplierPassportPlaceholder: "GB 123456",
    newSupplierOtherLabel: "Autres numéros d'enregistrement",
    newSupplierOtherPlaceholder: "Normes semences : 12345",
    addSupplierButton: "Ajouter le fournisseur",
    supplierAlreadyListed: "Ce fournisseur est déjà dans la liste.",
    supplierNameRequired: "Saisissez un nom.",
    pressAddSupplierFirst:
      "Appuyez sur « Ajouter le fournisseur » pour ajouter {name} à vos fournisseurs, ou effacez le nom pour continuer sans.",
    lotOrReferenceLabel: "Lot ou référence",
    lotOrReferenceHint:
      "Recopiez le numéro de lot du sachet pour pouvoir retrouver l'origine des graines en cas de problème.",
    costLabelSeed: "Combien ces graines ont-elles coûté ? (£, facultatif)",
    costLabelOnePlant: "Combien cette plante a-t-elle coûté ? (£, facultatif)",
    costLabelPlants:
      "Combien ces plantes ont-elles coûté en tout ? (£, facultatif)",
    packetPriceWhole: "Prix indiqué sur le sachet : {price}.",
    packetPriceHalf:
      "Le sachet indique {price} et la moitié a été semée, donc {half} a été saisi. Modifiez-le si ce n'est pas juste.",
    packetPricePart:
      "Le sachet indique {price} et une partie a été semée. Saisissez à peu près ce que cette partie a coûté.",
    packetPriceDefault:
      "Le sachet indique {price}, ce montant a donc été saisi. Modifiez-le si seule une partie du sachet a été semée.",
    costHelpSeed:
      "Saisissez le prix payé pour les graines de ce lot, TVA comprise, tel qu'il figure sur le sachet ou le reçu. Si seule une partie du sachet est semée, saisissez à peu près cette part du prix. Vous pouvez laisser vide et l'ajouter plus tard.",
    costHelpOnePlant:
      "Saisissez le prix payé, TVA comprise. Vous pouvez laisser vide et l'ajouter plus tard.",
    costHelpManyPlants:
      "Saisissez le prix payé pour le tout ({quantity}), TVA comprise, et non le prix d'une seule. Vous pouvez laisser vide et l'ajouter plus tard.",
    costNothingSeed:
      "Elles n'ont rien coûté, c'étaient nos propres graines ou un cadeau.",
    costNothingOnePlant: "C'était un cadeau, cela n'a rien coûté.",
    costNothingManyPlants: "Elles n'ont rien coûté, c'était un cadeau.",
    costFromInvoiceNote:
      "Le coût vient de la facture fournisseur, il n'y a rien à ajouter ici.",
    originCountryLabel: "Pays d'origine",
    choosePlaceholder: "Choisir…",
    somewhereElse: "Ailleurs…",
    originCountryHint:
      "C'est là que les graines ou les plantes ont été produites. C'est indiqué sur le sachet ou l'étiquette du fournisseur.",
    twoLetterCodeLabel: "Code pays à deux lettres, par exemple NL",
    step3Blocked: {
      startDate:
        "Choisissez quand elles ont commencé, à peu près, ou appuyez sur « Je ne sais pas ».",
      supplierAndOrigin:
        "Choisissez le fournisseur et un pays d'origine à deux lettres avant de continuer.",
      supplier:
        "Les plantes achetées doivent avoir leur fournisseur, pour que vous puissiez les retracer plus tard.",
      boughtInOrigin:
        "Choisissez le pays d'origine. Il est indiqué sur l'étiquette du fournisseur.",
      origin: "Choisissez un pays d'origine à deux lettres avant de continuer.",
    },
    photosHint:
      "Photographiez ce qui mérite d'être gardé. Toutes les photos sont facultatives.",
    skipPhotos: "Passer les photos",
    placesLoadFailed:
      "Les emplacements n'ont pas pu être chargés. Veuillez réessayer dans un instant.",
    placesRefreshFailed:
      "Les emplacements n'ont pas pu être actualisés. Veuillez réessayer dans un instant.",
    addedSitePrompt:
      "{site} a été ajouté. Ajoutez maintenant une serre, un tunnel ou une tablette à l'intérieur, ou continuez et choisissez un emplacement plus tard.",
    siteWithoutAreasOwner:
      "Vous avez un site, mais encore aucune serre, tablette ou planche à l'intérieur. Ajoutez-en une maintenant, ou continuez et choisissez un emplacement plus tard.",
    siteWithoutAreasStaff:
      "Aucun emplacement de culture n'est encore défini. Demandez au propriétaire d'en ajouter un, ou continuez et choisissez plus tard.",
    noPlacesOwner:
      "Vous n'avez pas encore ajouté d'emplacement. Ajoutez-en un maintenant, ou continuez et choisissez-le plus tard.",
    noPlacesStaff:
      "Aucun emplacement n'est encore défini. Demandez au propriétaire d'en ajouter, ou continuez et choisissez-en un plus tard.",
    addPlaceNow: "Ajouter un emplacement maintenant",
    placeLabel: "Emplacement",
    findPlaceLabel: "Trouver un emplacement",
    findPlacePlaceholder: "Serre, tablette ou planche…",
    noMatchingPlaces: "Aucun emplacement ne correspond à cette recherche.",
    placesOrderHint:
      "Les emplacements utilisés récemment apparaissent en premier.",
    backToCheck: "Retour à la vérification",
    checkIntro:
      "Vérifiez ces informations avant de commencer. Elles figurent sur l'étiquette et restent dans le dossier du lot.",
    summary: {
      plant: "Plante",
      howMany: "Combien",
      seedSown: "Graines semées",
      startDate: "Date de départ",
      notKnownToday: "Inconnue (saisi aujourd'hui)",
      notChosenYet: "Pas encore choisi",
      stage: "Stade",
      purpose: "Usage",
      supplier: "Fournisseur",
      invoice: "Facture",
      lotOrReference: "Lot ou référence",
      sowBy: "À semer avant",
      takenFrom: "Prélevées sur",
      motherPlantFallback: "Un pied-mère",
      seedCost: "Coût des graines",
      onePlantCost: "Coût de la plante",
      manyPlantsCost: "Coût des plantes",
      costNothing: "Rien",
      costInvalidValue: "« {value} », qui n'est pas un montant",
      costNotAdded: "Pas encore ajouté",
      originCountry: "Pays d'origine",
      photos: "Photos",
      photosNone: "Aucun",
      place: "Emplacement",
      changeSr: "Modifier {field}",
    },
    whereFromIncompleteError:
      "« D'où ? » n'est pas terminé : les plantes achetées ont besoin d'un fournisseur, et chaque lot d'un pays d'origine.",
    costInvalidError:
      "Le coût dans « D'où ? » n'est pas un montant en livres et pence. Saisissez-en un, par exemple 2.99, ou laissez vide.",
    startBlocked: {
      plant: "Choisissez d'abord une plante.",
      cost: "Corrigez ou effacez le coût avant de commencer ce lot.",
      passport:
        "Terminez les informations du passeport phytosanitaire ci-dessus, ou retirez le passeport pour l'ajouter plus tard.",
    },
    startBatchButton: "Commencer le lot",
    plantErrors: {
      archived:
        "Cette plante a été retirée de la liste. Demandez au propriétaire de la restaurer.",
      addSpeciesFailed:
        "Cette plante n'a pas pu être ajoutée. Veuillez réessayer.",
      alreadyOnList:
        "Cette plante est déjà dans la liste. Revenez en arrière et cherchez-la.",
      checkName: "Veuillez vérifier le nom.",
    },
    photoErrors: {
      signedOut:
        "Votre session est fermée. Reconnectez-vous pour réessayer d'enregistrer cette photo.",
      offline:
        "Cette photo n'a pas pu être enregistrée. Laissez Hortiplanner ouvert et réessayez quand il y aura du réseau.",
    },
    doneCounted: "Lot commencé : {quantity} {plant}. Étiquette : {code}",
    doneCountedPhotosFailed: {
      one: "Lot commencé : {quantity} {plant}. Étiquette : {code}. {count} photo n'est pas encore enregistrée.",
      other:
        "Lot commencé : {quantity} {plant}. Étiquette : {code}. {count} photos ne sont pas encore enregistrées.",
    },
    doneFromSowing: "Lot commencé : {plant}, avec {sowing}. Étiquette : {code}",
    doneFromSowingPhotosFailed: {
      one: "Lot commencé : {plant}, avec {sowing}. Étiquette : {code}. {count} photo n'est pas encore enregistrée.",
      other:
        "Lot commencé : {plant}, avec {sowing}. Étiquette : {code}. {count} photos ne sont pas encore enregistrées.",
    },
    doneFromSeed:
      "Lot commencé : {plant}, à partir de graines. Étiquette : {code}",
    doneFromSeedPhotosFailed: {
      one: "Lot commencé : {plant}, à partir de graines. Étiquette : {code}. {count} photo n'est pas encore enregistrée.",
      other:
        "Lot commencé : {plant}, à partir de graines. Étiquette : {code}. {count} photos ne sont pas encore enregistrées.",
    },
  },
  transfer: {
    potOnTitle: "Rempoter",
    prickOutTitle: "Repiquer",
    allTakenPotOn: "Plantes rempotées au total",
    allTakenPrickOut: "Plantes repiquées au total",
    howManyPotOn: "Combien en avez-vous rempoté ?",
    howManyPrickOut: "Combien en avez-vous repiqué ?",
    howManyIntoThese: "Combien de plantes vont ici ?",
    theRestPreset: "Le reste ({count})",
    limitMillion:
      "Vous pouvez déplacer jusqu'à 1,000,000 de plantes à la fois. Vérifiez les nombres.",
    tooManyOverLimit:
      "C'est {over} de plus que les {available} présentes ici. Retirez des plantes de l'une des tailles de plaque.",
    everyPlantHasTray:
      "Toutes les plantes ont déjà une plaque. Retirez-en d'abord d'une autre taille.",
    loadingPotSizes: "Chargement des tailles de pots.",
    potSizesUnavailable:
      "Les tailles de pots n'ont pas pu être chargées. Vérifiez votre connexion et réessayez.",
    potSizesRefreshFailed:
      "Les tailles de pots n'ont pas pu être actualisées. Veuillez réessayer dans un instant.",
    potSizesFromDevice:
      "Les tailles de pots n'ont pas pu être actualisées, voici donc les dernières enregistrées sur cet appareil.",
    placesFailed:
      "Les emplacements n'ont pas pu être chargés. Vous pouvez garder l'emplacement actuel de la plaque ou réessayer.",
    placesFromDevice:
      "Les emplacements n'ont pas pu être actualisés, voici donc les derniers enregistrés sur cet appareil.",
    goingIntoLabel: "Va dans",
    newPotSizeLabel: "Nouvelle taille de pot",
    noPotSizesStaff:
      "Aucune taille de pot n'est encore définie. Demandez au propriétaire de les ajouter.",
    placeLabel: "Emplacement",
    keepCurrentPlace: "Garder l'emplacement actuel ({place})",
    sameAsCurrentTray: "Comme la plaque actuelle",
    noPotSizeCostWarning:
      "Aucune taille de pot n'est choisie, ces pots ne compteront donc pas dans le coût du lot.",
    roughCountIntro:
      "Il y en avait environ {count} ici. Comptez les plantes déplacées.",
    uncountedIntro: "Comptez les plantes au fur et à mesure.",
    traySizesAria: "Tailles de plaque",
    traySizeHeading: "Taille de plaque {number}",
    changeTraySizeAria: "Modifier la taille de plaque {number}",
    removeTraySizeAria: "Supprimer la taille de plaque {number}",
    finishTraySize: "Terminer cette taille de plaque",
    addAnotherTraySize: "Ajouter une autre taille de plaque",
    maxTraySizesNote:
      "Vous pouvez utiliser jusqu'à six tailles de plaque à la fois.",
    plantsCount: {
      one: "{count} plante",
      other: "{count} plantes",
    },
    checkCountsBeforeContinue:
      "Vérifiez le nombre de plantes de chaque taille avant de continuer.",
    allSizesTooMany:
      "{quantity} dans {sizes} tailles de plaque, soit {over} de trop",
    allSizesNoneLeft:
      "{quantity} dans {sizes} tailles de plaque, il n'en reste aucune ici",
    allSizesLeaving:
      "{quantity} dans {sizes} tailles de plaque, il en reste {left} ici",
    allSizesPlain: "{quantity} dans {sizes} tailles de plaque",
    newLabelsNote: {
      one: "Vous aurez {count} nouvelle étiquette, une par taille de plaque.",
      other:
        "Vous aurez {count} nouvelles étiquettes, une par taille de plaque.",
    },
    chooseTrayHint:
      "Pour des terrines de semis ou des plaques alvéolées, choisissez « Plaque » sous « Va dans ».",
    anyLeftQuestion: "En reste-t-il dans la plaque ?",
    noneLeft: "Il n'en reste plus",
    leaveUncounted: "Laisser sans comptage",
    roughlyHowMany: "Combien, à peu près",
    missingLeftAnswer:
      "Choisissez une de ces réponses pour dire ce qui reste dans la plaque, puis appuyez de nouveau sur « Terminé ».",
    roughlyHowManyLeft: "Combien en reste-t-il, à peu près ?",
    nothingRecordedUntilDone:
      "Rien n'est enregistré tant que vous n'appuyez pas sur « Terminé ».",
    sameSizeAsLast: "C'est la même taille que la dernière plaque.",
    staysInPlace: "Ces plantes restent au même emplacement.",
    changeTraysAria: "Changer la taille ou le nombre de plaques",
    changePlaceAria: "Changer l'endroit où vont ces plantes",
    madeTrayWords: {
      one: "{count} plante dans {trays}",
      other: "{count} plantes dans {trays}",
    },
    queuedPotOn: "Rempotage : {count} {plant}",
    queuedPrickOut: "Repiquage : {count} {plant}",
    remainingCounted: {
      one: " {count} est encore dans {code}.",
      other: " {count} sont encore dans {code}.",
    },
    remainingRough: {
      one: " Environ {count} est encore dans {code}.",
      other: " Environ {count} sont encore dans {code}.",
    },
    remainingSome: " Quelques-unes sont encore dans {code}.",
    donePotOnMultiStored:
      "Rempotage : {count} {plant} dans {sizes} tailles de plaque.{remaining}{countedNote}",
    donePrickOutMultiStored:
      "Repiquage : {count} {plant} dans {sizes} tailles de plaque.{remaining}{countedNote}",
    donePotOnSingleStored:
      "Rempotage : {count} {plant}.{remaining} Nouvelle étiquette : {label}.{countedNote}",
    donePrickOutSingleStored:
      "Repiquage : {count} {plant}.{remaining} Nouvelle étiquette : {label}.{countedNote}",
    donePotOnMultiQueued:
      "Rempotage : {count} {plant} dans {sizes} tailles de plaque.{remaining} Les nouvelles étiquettes seront prêtes après l'envoi.",
    donePrickOutMultiQueued:
      "Repiquage : {count} {plant} dans {sizes} tailles de plaque.{remaining} Les nouvelles étiquettes seront prêtes après l'envoi.",
    donePotOnSingleQueued:
      "Rempotage : {count} {plant}.{remaining} La nouvelle étiquette sera prête après l'envoi.",
    donePrickOutSingleQueued:
      "Repiquage : {count} {plant}.{remaining} La nouvelle étiquette sera prête après l'envoi.",
  },
  workDays: {
    datedSuffix: ", date : {day}",
    newLabelPrefix: "Nouvelle étiquette :",
    itsNewLabelPrefix: "La nouvelle étiquette",
    theNewLabelsPrefix: "Les nouvelles étiquettes",
  },
} as const;
