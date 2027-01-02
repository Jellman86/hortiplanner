export const production = {
  layouts: {
    list: "Liste",
    cards: "Cartes",
    table: "Tableau",
  },
  plantCategories: {
    Annual: "Annuelle",
    Biennial: "Bisannuelle",
    Perennial: "Vivace",
    Vegetable: "Légume",
    Herb: "Aromatique",
    Fruit: "Fruitier",
    Climber: "Grimpante",
    Shrub: "Arbuste",
    Tree: "Arbre",
    Bulb: "Bulbe",
    Grass: "Graminée",
    Alpine: "Alpine",
  },
  purchaseLineKinds: {
    Seed: "Graines",
    Plants: "Plantes",
    Sundries: "Fournitures",
  },
  archive: {
    refusalHasPlaces: {
      one: "Il contient encore {count} emplacement. Déplacez-le d'abord, ou cessez de l'utiliser.",
      other:
        "Il contient encore {count} emplacements. Déplacez-les d'abord, ou cessez de les utiliser.",
    },
    refusalHasSeedStock: {
      one: "Il contient encore {count} sachet de graines. Déplacez-le d'abord ailleurs dans Réserve de graines.",
      other:
        "Il contient encore {count} sachets de graines. Déplacez-les d'abord ailleurs dans Réserve de graines.",
    },
    refusalHasTrays: {
      one: "Il y a encore {count} plaque dessus. Déplacez-la d'abord ailleurs.",
      other:
        "Il y a encore {count} plaques dessus. Déplacez-les d'abord ailleurs.",
    },
    confirmStopUsing:
      "Ne plus utiliser {name} ? Il ne sera plus proposé, mais tout ce qui a été saisi est conservé et vous pourrez le rétablir.",
    cannotStopYet:
      "Vous ne pouvez pas encore cesser d'utiliser {name}. {reason}",
    failed: "Cela n'a pas fonctionné. Veuillez réessayer.",
    noLongerUsedHeading: "Plus utilisé",
    restoreConflict:
      "Il y a déjà une entrée active de ce nom. Renommez-la ou cessez de l'utiliser avant de rétablir celle-ci.",
    restoreParentArchived:
      "Cet emplacement est à l'intérieur d'un autre qui n'est plus utilisé. Rétablissez d'abord celui dont il fait partie.",
    restoreFailed: "Cela n'a pas pu être rétabli. Veuillez réessayer.",
    restoring: "Rétablissement…",
    useAgain: "Réutiliser",
    nothingHere: "Il n'y a rien ici pour le moment.",
    hideThese: "Les masquer",
    showArchived: "Voir ceux qui ne sont plus utilisés",
  },
  packetPhoto: {
    limitReached:
      "Il y a peut-être déjà 30 photos. Supprimez-en une avant d'en ajouter une autre.",
    chooseSmaller: "Choisissez une photo JPEG, PNG ou WebP plus petite.",
    saveFailed: "La photo n'a pas pu être enregistrée. Veuillez réessayer.",
  },
  entryPhotos: {
    saveFailed: "Cela n'a pas pu être enregistré. Veuillez choisir une photo.",
    confirmRemove: "Supprimer cette photo ?",
    removeFailed: "Cette photo n'a pas pu être supprimée.",
    altPot: "Le pot",
    altPlace: "L'emplacement",
    removePhoto: "Supprimer la photo",
    askAboutPhoto: "Poser une question sur la photo {index} sur {total}",
    addPhoto: "Ajouter une photo",
  },
  timelinePlace: {
    photoFrom: "Photo de {name}",
    enlargePhoto: "Agrandir la photo de {path}",
    placePhotoAlt: "Photo de l'emplacement {path}",
    mapPositionAlt: "Position de {path} sur le plan de la pépinière",
    photoDialogLabel: "Photo de {path}",
    fullPhotoAlt: "Photo entière de {path}",
  },
  seedPacketVisual: {
    viewDetailsFor: "Voir les détails de {title}",
    addPhoto: "Ajouter une photo",
  },
  lifecycles: {
    title: "Production",
    helpTopic: "Production",
    helpText:
      "Voici toutes les plantes que vous cultivez. Choisissez-en une pour voir ce qui a été fait et saisir la suite.",
    addInvoiceOrSeed: "Ajouter une facture ou des graines",
    addSeedOrBatch: "Ajouter des graines ou un lot",
    placeArchivedNotice:
      "Cet emplacement n'est plus utilisé ; tous les emplacements sont affichés.",
    loadFailed:
      "Les cycles de culture n'ont pas pu être chargés. Veuillez réessayer dans un instant.",
    detailNotFound: "Ce cycle de culture est introuvable.",
    detailLoadFailed:
      "Ce cycle de culture n'a pas pu être chargé. Veuillez réessayer.",
    placesLoadFailed:
      "Les emplacements n'ont pas pu être chargés, le filtre par emplacement n'est donc pas encore disponible.",
    loadingProduction: "Chargement de la production…",
    loadingTimeline: "Chargement du cycle de culture…",
    backToPlace: "Retour à {place}",
    thePlaceFallback: "l'emplacement",
    toolsLabel: "Outils de production",
    toolTrays: "Plaques et actions groupées",
    toolSeedStore: "Réserve de graines",
    toolTrace: "Suivre un lot",
    toolRegister: "Registre phytosanitaire",
    searchLabel:
      "Chercher par plante, référence de facture, lot ou numéro de plaque",
    searchPlaceholder: "Plante, lot ou plaque",
    placeFilterLabel: "Emplacement",
    allPlaces: "Tous les emplacements",
    missingDetailsCount: "À compléter ({count})",
    missingDetailsHelpTopic: "À compléter",
    showingFinished: "Avec les terminés",
    includeFinished: "Inclure les terminés",
    stageFilterGroupLabel: "Filtrer par stade de culture",
    stageFilters: {
      all: "Tous",
      seed: "Réserve de graines",
      sown: "Semé",
      germinated: "Levé",
      growing: "Culture",
      ready: "Prêt",
      sold: "Vendu",
    },
    stages: {
      SeedStore: "Réserve de graines",
      Sown: "Semé",
      Germinated: "Levé",
      Growing: "Culture",
      Ready: "Prêt à la vente",
      Sold: "Vendu",
      Finished: "Épuisé",
    },
    badges: {
      onPlantHealthHold: "Sous blocage phytosanitaire",
      ownSavedSeed: "Graines récoltées sur place",
      detailsCompletePassport: "Informations complètes pour un passeport",
      knowWhereFrom: "Provenance connue",
      seedPacketNotKnown: "Sachet de graines inconnu",
      noSupplierInvoiceYet: "Pas encore de facture fournisseur",
      originMissing: "Le pays d'origine manque",
      needsReceivedPassport: "Passeport reçu manquant",
      needsSeedPassport: "Passeport des graines manquant",
    },
    gaps: {
      addSupplierInvoice: "Ajoutez la facture du fournisseur",
      sayWhereFrom: "Indiquer d'où il vient",
      sayWhichSeedPacket: "Indiquez de quel sachet de graines il vient",
    },
    openSeeHistory: "Voir l'historique",
    openBatch: "Ouvrir le lot",
    openBatches: "Lots ouverts",
    notSownYet: "Pas encore semé",
    notCountedYet: "Pas encore compté",
    noPlantsLeft: "Plus aucune plante",
    plantsCount: {
      one: "{count} plante",
      other: "{count} plantes",
    },
    atLeastPlants: {
      one: "Au moins {count} plante",
      other: "Au moins {count} plantes",
    },
    placeAndMore: {
      one: "{where} et {count} autre emplacement",
      other: "{where} et {count} autres emplacements",
    },
    andMorePlaces: {
      one: "Et {count} autre emplacement.",
      other: "Et {count} autres emplacements.",
    },
    traysCount: {
      one: "{count} plaque",
      other: "{count} plaques",
    },
    batchesCount: {
      one: "{count} lot",
      other: "{count} lots",
    },
    elapsedDay: "Jour {days}",
    stops: {
      bought: "Acheté",
      origin: "Origine",
      missing: "Manquant",
      invoiceLinked: "Facture liée",
      recorded: "Saisi",
      seedStore: "Réserve de graines",
      started: "Début",
      matchPlant: "Associer la plante",
      addOrigin: "Ajouter l'origine",
      inSeedStore: "Dans la Réserve de graines",
      checkPacket: "Vérifier le sachet",
      checkBalance: "Vérifier le reste",
      sown: "Semé",
      notYet: "Pas encore",
      germinated: "Levé",
      growing: "Culture",
      livePlus: "{count}+ vivantes",
      liveCount: {
        one: "{count} vivante",
        other: "{count} vivantes",
      },
      notCounted: "Non compté",
      finished: "Épuisé",
      lostCount: {
        one: "{count} perdue",
        other: "{count} perdues",
      },
      noLivePlants: "Aucune plante vivante",
      sold: "Vendu",
      soldCount: {
        one: "{count} vendue",
        other: "{count} vendues",
      },
      noneYet: "Aucune pour l'instant",
    },
    fewerColumns: "Moins de colonnes",
    moreColumns: "Plus de colonnes",
    layoutGroupLabel: "Affichage",
    layoutHelpTopic: "les affichages de Production",
    placeScopeNote:
      "Cultures présentes à {place} et dans les emplacements à l'intérieur.",
    showEveryPlace: "Voir tous les emplacements",
    emptyFiltered: "Rien ne correspond à ces filtres.",
    emptyNone:
      "Rien ne pousse encore. Tout ce que vous semez, bouturez ou achetez apparaîtra ici.",
    clearFilters: "Effacer les filtres",
    startBatch: "Démarrer un lot",
    tableCaption: "Toutes les cultures, une par ligne",
    columns: {
      plant: "Plante",
      growingNow: "En culture",
      stage: "Stade",
      where: "Où",
      details: "Détails",
      detailsTooltip: "Classe en premier les lots à vérifier.",
      seedLeft: "Graines restantes",
      lastWork: "Dernier travail",
      supplier: "Fournisseur",
      germinated: "Levé",
      sold: "Vendu",
      lost: "Perte",
      batches: "Lots",
      trays: "Plaques",
      invoice: "Facture",
      unitCost: "Coût unitaire",
      totalCost: "Coût total",
      started: "Démarrées",
      traysAndBatches: "Plaques et lots",
    },
    notCounted: "Non compté",
    noneYet: "Aucune pour l'instant",
    notKnown: "Inconnu",
    whereGrowingDesktop: "Où pousse {title}",
    whereGrowingPhone: "Tous les emplacements où pousse {title}",
    soldCountText: {
      one: "{count} vendue",
      other: "{count} vendues",
    },
    hideDetails: "Masquer les détails",
    moreDetails: "Plus de détails",
    invoiceRef: "Facture {ref}",
    lotRef: "Lot {ref}",
    seedPacketHeading: "Sachet de graines",
    linkedInvoice: "Facture liée",
    startedFallback: "Démarrées",
    costHeading: "Coût",
    supplierAndInvoice: "Fournisseur et facture",
    supplierHeading: "Fournisseur",
    invoiceHeading: "Facture",
    originHeading: "Origine",
    lastWorkOn: "Dernier travail {day}",
    needsPlantMatch: "Plante à associer",
    sowByDate: "À semer avant le {date}",
    batchesHeading: "Lots",
    germinatedHeading: "Levé",
    growingNowHeading: "En culture",
    seedStoreHeading: "Réserve de graines",
    unitCostHeading: "Coût unitaire",
    soldSlashLost: "Vendues / Perdues",
    moreChips: "+{count} de plus",
    soldAndLost: "{sold} vendues, {lost} perdues",
    howFarLabel: "Où en est la culture",
    detailsMissingSr: ", informations manquantes",
    cropsNoun: "cultures",
    showMoreLabel: "Voir plus",
  },
  timeline: {
    lookups: {
      places: "emplacements",
      suppliers: "fournisseurs",
      parentBatches: "lots d'origine",
      plants: "plantes",
      loadFailed:
        "{missing} : le chargement a échoué, certains choix peuvent donc manquer. Veuillez réessayer.",
    },
    archivedPlant: "Plante archivée",
    passportRequestFallback: "these plants",
    passportRequestLot: " (lot {ref})",
    passportRequestMessage:
      "Hello, please could you send the UK Plant Passport (Parts A to D) for {what}{ref}? We need it for our APHA plant health records.",
    copied: "Copié.",
    copyFailed:
      "La copie automatique n'a pas fonctionné. Sélectionnez et copiez le texte ci-dessus.",
    passportAskedSaved:
      "La date de votre demande au fournisseur est enregistrée. Enregistrez le passeport ici quand il arrivera.",
    passportPhytoSaved: "Certificat phytosanitaire {number} enregistré.",
    passportAskedError: "Vérifiez la date de votre demande au fournisseur.",
    passportFieldsError:
      "Vérifiez le fournisseur, la date de réception et les parties A, B et D du passeport.",
    passportConfirmCopiedError:
      "Veuillez cocher la case pour confirmer que vous avez recopié ces informations de l'étiquette du passeport phytosanitaire du fournisseur.",
    passportRecorded: "Le passeport reçu pour les graines est saisi.",
    passportGenericError:
      "Vérifiez le fournisseur, la date de réception et les parties du passeport (A, B et D sont obligatoires).",
    balanceAlreadyConfirmed:
      "La quantité restante de ce sachet de graines a déjà été confirmée.",
    balanceInvalid:
      "Veuillez vérifier la quantité restante et le nombre de graines par sachet.",
    balanceSaveFailed:
      "Cette quantité n'a pas pu être enregistrée. Veuillez réessayer.",
    balanceEmptySaved: "Sachet de graines marqué comme vide et terminé.",
    balanceConfirmedAs: "Quantité restante confirmée : {amount}.",
    describeSeedError: "Veuillez décrire les graines.",
    positiveStartingAmountError:
      "Veuillez saisir une quantité de départ supérieure à zéro.",
    wholeNumberInvoiceSyncError:
      "Les quantités d'une facture liée doivent être des sachets entiers. Saisissez un nombre entier ou décochez la mise à jour de la facture.",
    seedSavedAndSynced:
      "Informations du sachet et quantité de la facture liée enregistrées.",
    seedSaved: "Informations du sachet de graines enregistrées.",
    undoInputFailed:
      "Cette utilisation n'a pas pu être annulée. Veuillez réessayer.",
    undoInputDone: "Cette utilisation est annulée.",
    undidEvent: "« {headline} » est annulé.",
    costAmountPositiveError: "Veuillez saisir une quantité supérieure à zéro.",
    seedSetAsideCostError:
      "Ces graines ont été sorties du stock quand leur ligne de facture fournisseur a été modifiée, annulée ou marquée comme non destinée à la pépinière. On ne peut donc pas leur donner de coût.",
    checkAmountAndDateError: "Veuillez vérifier le montant et la date.",
    seedCostSaved: "Coût du sachet de graines enregistré.",
    containerNoLivePlants:
      "Ce contenant n'a plus de plantes vivantes de ce lot.",
    wholeNumberError: "Veuillez saisir un nombre entier valide.",
    countRecordFailed: "Ce comptage n'a pas pu être saisi.",
    countUpdated: "Nombre de {container} mis à jour : {count}.",
    thisContainerFallback: "ce contenant",
    lossRecordFailed:
      "Cette perte n'a pas pu être saisie. Vérifiez que la quantité ne dépasse pas le nombre du contenant.",
    lossRecordedUncountedAll:
      "Perte saisie (toutes les plantes) : {container}.",
    lossRecordedUncountedSome:
      "Perte saisie (une partie des plantes) : {container}.",
    lossRecordedCounted: "Perte de {count} saisie : {container}.",
    extraCostPositiveError: "Veuillez saisir un coût supérieur à zéro.",
    extraCostDescribeError: "Veuillez décrire à quoi correspond ce coût.",
    extraCostRecordFailed: "Ce coût n'a pas pu être saisi.",
    extraCostAdded: "Coût ajouté à ce cycle de culture.",
    inlineMissingPlant: "Pas encore associé à une plante de votre liste.",
    inlineMissingOrigin: "Le pays d'origine manque.",
    actionMatchPlant: "Associer la plante",
    actionSetOrigin: "Indiquer l'origine",
    actionSayWhereFrom: "Indiquer d'où il vient",
    actionSayWhichSeedPacket: "Indiquez de quel sachet de graines il vient",
    ownSeedAlreadyRecorded:
      "La provenance de ces graines était déjà saisie, la page a donc été actualisée.",
    ownSeedFailed:
      "Impossible de confirmer pour l'instant que ces graines sont à vous ou des restes. Veuillez réessayer dans une minute.",
    ownSeedConfirmed:
      "Confirmé : graines à vous ou restes, sans facture fournisseur.",
    editOpenPurchase: "Ouvrir la facture fournisseur",
    editLinkSeedStock: "Ajoutez la facture du fournisseur",
    editAdjustStock: "Ajuster le stock",
    editAddCost: "Ajouter un coût",
    editSeedPacket: "Modifier le sachet de graines",
    editSowing: "Modifier le semis",
    editBatch: "Modifier le lot",
    editDetails: "Modifier les informations",
    stopCompleted: "Terminé",
    stopCurrent: "Stade actuel",
    stopMissing: "À compléter",
    stopUpcoming: "À venir",
    stopRecorded: "Saisi",
    backToProduction: "Retour à Production",
    summaryLabel: "Résumé du cycle de culture",
    savedFromOwnPlants: "Récoltées sur nos propres plantes",
    fromBatch: "Du lot {code}",
    currentlyInSeedStore: "Actuellement dans la réserve de graines",
    seedDiscarded: "Graines jetées",
    packetBalanceNeedsChecking: "Quantité du sachet à vérifier",
    seedBalanceNeedsChecking: "Quantité de graines à vérifier",
    leftAmount: "Il reste {amount}",
    leftInSeedStore: "Il reste {amount} dans la réserve de graines",
    seedPacketFinished: "Sachet de graines terminé",
    seedFinished: "Graines terminées",
    statSaved: "Récoltées",
    statBought: "Acheté",
    statInSeedStore: "Dans la réserve de graines",
    statBatches: "Lots",
    statGrowingNow: "En culture",
    statUnmeasured: "Non mesuré",
    statLost: "Perte",
    statSold: "Vendu",
    statUnitCost: "Coût unitaire",
    statTotalCost: "Coût total",
    liveTraysLabel: "Plaques en culture",
    workOnTrayUncounted: "Travailler sur {code} (non comptée)",
    workOnTrayAbout: "Travailler sur {code} (environ {count})",
    workOnTrayExact: "Travailler sur {code} ({count})",
    milestoneRailLabel: "Stades du cycle de culture",
    legendOffice: "Bureau et administration",
    legendGrowing: "Culture et travaux de pépinière",
    batchFilterLabel: "Filtrer par lot",
    allBatchesCount: "Tous les lots ({count})",
    batchGrowingOption: "{code} ({count} en culture)",
    suppliesRecordedNotice: "Les fournitures utilisées sont saisies.",
    unmeasuredSownLead:
      "Ces graines ont été semées sans saisir la quantité utilisée.",
    howMuchIsLeft: "Combien en reste-t-il ?",
    emptyMarkFinished: "Vide, marquer terminé",
    otherAmount: "Autre quantité",
    amountLeftUnit: "Quantité restante ({unit})",
    amountLeftPlaceholder: "ex. 0.5",
    approxSeedsPerPacket: "Graines par sachet, environ (facultatif)",
    saveBalance: "Enregistrer la quantité",
    timelineLabel: "Chronologie de la culture",
    dateMissing: "Manquant",
    dateOrigin: "Origine",
    viewReceipt: "Voir le reçu",
    recordedBy: "Saisi par {actor}",
    undoStepConfirm: "Annuler cette étape ?",
    confirmUndo: "Confirmer l'annulation",
    actionNeededLead: "Cette étape demande une action :",
    matchPlantHelpTopic: "l'association à une plante",
    ownOrLeftoverSeed: "Vos graines ou des restes",
    descriptionLabel: "Description",
    unitLabel: "Unité",
    units: {
      Packets: "Sachets",
      Seeds: "Graines",
      Grams: "Grammes",
    },
    startingAmountLabel: "Quantité de départ",
    startingAmountConfirmedNote:
      "La quantité de départ ne peut plus changer après une vérification du stock. Utilisez plutôt Ajuster le stock.",
    startingAmountClosedNote:
      "La quantité de départ ne peut plus changer une fois les graines marquées comme terminées ou jetées.",
    unitLockedNote:
      "L'unité est fixée dès qu'il y a des semis, mais vous pouvez encore corriger la quantité de départ ci-dessus.",
    syncInvoiceCheckbox: "Mettre aussi à jour la quantité de la facture liée",
    syncInvoiceWholeNumberNote:
      "Saisissez un nombre entier de sachets pour mettre aussi à jour la quantité de la facture liée.",
    syncInvoiceExplainer:
      "Sur la facture liée, seul le nombre de sachets de cette ligne change. Le total de la ligne et la TVA restent tels que payés.",
    linkedCannotOwnSave:
      "Des graines liées à une facture fournisseur ne peuvent pas être marquées comme récoltées sur place.",
    ownSavedPassportNote:
      "Aucun UK Plant Passport reçu du fournisseur n'est nécessaire pour des graines récoltées sur place.",
    parentBatchLabel: "Lot sur lequel elles ont été récoltées (facultatif)",
    parentBatchNone: "Pas lié à un lot précis",
    storagePlaceLabel: "Lieu de stockage",
    notSet: "Non renseigné",
    notListed: "Pas dans la liste",
    lotOrReferenceLabel: "Lot ou référence",
    seedsPerPacketLabel: "Graines par sachet",
    packetSaysLabel: "Le sachet indique",
    countryOfOriginLabel: "Pays d'origine",
    somewhereElse: "Ailleurs…",
    twoLetterCodeLabel: "Code pays à deux lettres",
    notesLabel: "Notes",
    seedChangesFootNote:
      "Les modifications sont enregistrées sur ce sachet de graines.",
    saveSeedDetails: "Enregistrer les détails des graines",
    setStockCount: "Saisir le comptage",
    recordLoss: "Saisir une perte",
    uncountedTray: "Plaque non comptée",
    someOfThem: "Une partie",
    allOfThem: "Toutes",
    currentLiveCount: "Vivantes actuellement",
    plantsLost: "Plantes perdues",
    reasonLabel: "Raison",
    recordsAuditableEvent:
      "Enregistre une nouvelle saisie vérifiable sur {container}.",
    saveCount: "Enregistrer le comptage",
    amountPoundsLabel: "Montant (£)",
    whatItWasForLabel: "À quoi cela a servi",
    extraCostPlaceholder: "ex. pots de 9 cm et terreau sans tourbe",
    addsExtraBatchCost:
      "Ajoute un coût de lot supplémentaire au coût unitaire.",
    saveCost: "Enregistrer le coût",
    ownSeedConfirmNote:
      "Confirmez que ces graines étaient à vous ou des restes, sans facture fournisseur. Avec vos graines ou des restes, le coût est de £0.00 ; avec un coût inconnu, elles sont exclues des coûts et du bénéfice.",
    savedOrLeftoverZero: "Vos graines ou des restes (£0)",
    noInvoiceCostUnknown: "Pas de facture (coût inconnu)",
    nextRowLabel: "Suivant",
    liveRowLabel: "Vivantes",
    sowFromThisSeed: "Semer avec ces graines",
    changeSeedCost: "Modifier le coût des graines",
    setSeedCost: "Saisir le coût des graines",
    recordReceivedSeedPassport: "Saisir le passeport reçu pour les graines",
    unsownNeedsPlantNote:
      "Actuellement dans la réserve de graines. Associez-les à une plante de votre liste maintenant, ou au moment de semer.",
    unsownReadyToSowNote:
      "Actuellement dans la réserve de graines, prêtes à semer quand vous en avez besoin.",
    costAnswerLabel: "Réponse sur le coût",
    costAnswerAmount: "Un montant a été payé",
    costAnswerFree: "N'a rien coûté (vos graines ou un cadeau)",
    costAnswerNotKnown: "Inconnu",
    dateAcquiredLabel: "Date d'arrivée",
    amountPaidWithVatLabel: "Montant payé (£, TVA comprise)",
    vatRateLabel: "Taux de TVA",
    vatZero: "Pas de TVA (0%)",
    vatStandard: "Taux normal",
    vatReduced: "Taux réduit",
    regulatedSeedNeedsPassport:
      "Ces graines réglementées demandent un passeport phytosanitaire du fournisseur au dossier.",
    didPassportComeLegend:
      "Un passeport phytosanitaire accompagnait-il ces graines ?",
    ppModeYes: "Oui, le recopier depuis l'étiquette du fournisseur",
    ppModeAsked: "Non, je l'ai demandé au fournisseur",
    ppModePhyto:
      "Reçues avec un certificat phytosanitaire (importation directe)",
    messageToSupplierLabel: "Message à envoyer au fournisseur :",
    copyMessage: "Copier le message",
    dateYouAskedLabel: "Date de la demande",
    noteOptionalLabel: "Note (facultatif)",
    askedNotePlaceholder: "E-mail envoyé au service commercial",
    askedStaysOpenNote:
      "Ceci reste ouvert jusqu'à ce que le passeport arrive et que vous l'enregistriez.",
    phytoNumberLabel: "Numéro du certificat phytosanitaire",
    phytoNumberPlaceholder: "p. ex. NL-PHYTO-2026-88",
    phytoDateLabel: "Date du certificat",
    chooseSupplier: "Choisir un fournisseur",
    dateReceivedLabel: "Date de réception",
    partALabel: "Nom botanique (Partie A)",
    partBLabel: "Numéro d'enregistrement du fournisseur (Partie B)",
    partBHintNote:
      "Les coordonnées enregistrées du fournisseur indiquent {hint} à titre de repère. Recopiez ce qui est imprimé sur le sachet ou le bon de livraison.",
    partCLabel: "Code de traçabilité / lot (Partie C, facultatif)",
    partDLabel: "Pays d'origine (Partie D)",
    partDPlaceholder: "ex. GB",
    partELabel: "Partie E (facultatif, si elle figure)",
    copiedFromLabelCheckbox:
      "J'ai recopié ceci de l'étiquette du passeport phytosanitaire du fournisseur.",
    tickCopiedBeforeSaving:
      "Avant d'enregistrer, cochez la case ci-dessus pour confirmer que vous avez recopié ceci depuis l'étiquette du passeport phytosanitaire du fournisseur.",
    saveDateAsked: "Enregistrer la date",
    saveCertificate: "Enregistrer le certificat",
    savePassport: "Enregistrer le passeport",
    matchPlantFootNote:
      "L'association relie ce sachet à votre liste de plantes, pour que vous puissiez y semer.",
    savePlantMatch: "Enregistrer l'association",
    batchLabel: "Lot",
    quickCostPlaceholder: "ex. terreau, pots ou étiquettes",
    recordedOnBatch: "Saisi sur le lot {code}.",
    traceThisBatchCode: "Suivre ce lot ({code})",
  },
  newWizard: {
    steps: {
      origin: "Provenance",
      match: "Associer les plantes",
      sowOrStore: "Semer ou stocker",
      batchPage: "Page du lot",
    },
    lookups: {
      suppliers: "fournisseurs",
      plants: "plantes",
      places: "emplacements",
      supplierInvoices: "factures fournisseur",
      loadFailed: {
        one: "{missing} : le chargement a échoué, cette liste peut donc manquer. Veuillez réessayer.",
        other:
          "{missing} : le chargement a échoué, ces listes peuvent donc manquer. Veuillez réessayer.",
      },
    },
    readFailedInitial:
      "Cette facture n'a pas pu être lue automatiquement. Saisissez les informations ci-dessous, le fichier sera quand même joint.",
    readFailedReplacement:
      "Ce fichier de remplacement n'a pas pu être lu. Les informations précédentes de la facture sont conservées.",
    readFailedExceptionInitial:
      "Ce fichier de facture n'a pas pu être lu. Vous pouvez saisir les informations ci-dessous.",
    archivedPlant: "Plante archivée",
    needOneLineError:
      "Veuillez ajouter au moins une ligne de facture avec une description.",
    invalidQuantityError:
      "Veuillez saisir une quantité supérieure à zéro pour « {description} », ou laisser vide.",
    invalidNetError:
      "Veuillez saisir un coût HT valide pour « {description} ».",
    invalidVatError:
      "Veuillez saisir un montant de TVA valide pour « {description} ».",
    needSupplierError:
      "Veuillez choisir un fournisseur ou saisir le nom d'un nouveau.",
    supplierAddFailed:
      "Ce fournisseur n'a pas pu être ajouté. Vérifiez le nom et réessayez.",
    invoiceSaveFailed:
      "Cette facture fournisseur n'a pas pu être enregistrée. Veuillez vérifier la date, les montants et les lignes.",
    receiptAttachFailed:
      "La facture est enregistrée, mais le fichier du reçu n'a pas pu être joint. Vous pourrez l'importer plus tard depuis Achats.",
    loadStep2AfterReceiptWarn:
      "{warning} Les lignes de la facture n'ont pas pu être chargées, essayez donc de continuer à nouveau.",
    loadStep2Failed:
      "La facture est enregistrée, mais ses sachets de graines et ses lignes n'ont pas pu être chargés. Essayez de continuer à nouveau.",
    allPlantLinesStarted:
      "Toutes les lignes de plantes de cette facture ont déjà des lots démarrés.",
    invoiceSavedNoLinesAfterWarn:
      "{warning} Ajoutez une ligne de graines ou de plantes pour la suivre dans Production.",
    invoiceSavedNoLines:
      "Facture enregistrée. Ajoutez une ligne de graines ou de plantes pour la suivre dans Production.",
    seedReloadFailed:
      "Ce sachet de graines n'a pas pu être chargé. Veuillez réessayer.",
    describeSeedError: "Veuillez décrire le sachet de graines ou la variété.",
    positiveAmountError: "Veuillez saisir une quantité supérieure à zéro.",
    seedSaveFailed: "Ce sachet de graines n'a pas pu être enregistré.",
    seedAddedNotice: "Sachet de graines ajouté à la Réserve de graines.",
    commonNameRequired:
      "Veuillez saisir un nom courant pour la nouvelle plante.",
    plantAddFailed:
      "Cette plante n'a pas pu être ajoutée (elle existe peut-être déjà).",
    plantAddedAndMatched:
      "Nouvelle plante ajoutée et associée à ce sachet de graines.",
    saveMatchFailed:
      "{description} n'a pas pu être enregistré. Vérifiez les champs et réessayez.",
    refreshMatchFailed:
      "Le sachet de graines enregistré n'a pas pu être actualisé. Veuillez réessayer.",
    savedMultipleSeedPackets: {
      one: "{count} sachet de graines enregistré dans Réserve de graines.",
      other: "{count} sachets de graines enregistrés dans Réserve de graines.",
    },
    introOwner:
      "Partez d'une facture fournisseur pour des données complètes, ou enregistrez directement des boutures et vos propres graines.",
    introStaff:
      "Ajoutez un sachet de graines à la Réserve de graines, ou démarrez tout de suite des boutures ou un lot.",
    stepsLabelOwner: "Étapes pour ajouter une facture ou des graines",
    stepsLabelStaff: "Étapes pour ajouter des graines ou un lot",
    invoiceSavedHeading: "Facture fournisseur enregistrée",
    invoiceSavedRetryBody:
      "Votre facture fournisseur est déjà enregistrée, ses informations sont donc verrouillées pour éviter un doublon. Rechargez ses sachets de graines et ses lignes pour passer à l'étape 2.",
    retryLoadingStep2: "Recharger l'étape 2",
    backToProduction: "Retour à Production",
    chooseHowToStartLabel: "Choisissez comment démarrer ce lot",
    uploadOptionTitle: "Importer une facture fournisseur",
    uploadOptionBody:
      "Importez un PDF ou une photo à lire automatiquement, ou saisissez la facture vous-même.",
    existingOptionTitle: "Choisir une facture existante",
    existingOptionBody:
      "Choisissez une facture fournisseur déjà enregistrée dans Achats et démarrez la culture à partir d'elle.",
    noInvoiceOptionTitle: "Commencer sans facture",
    noInvoiceOptionBody:
      "Saisissez vos boutures, vos propres graines ou un sachet plus ancien. Vous pourrez lier une facture fournisseur plus tard.",
    uploadDropzoneTitle: "Importer un PDF ou une photo de facture fournisseur",
    uploadDropzoneBody:
      "Lit le fournisseur, la référence, la date, les montants, le nombre de sachets et les numéros de lot, pour que vous les vérifiiez.",
    uploadDropzoneAiNote:
      "La lecture sur ce serveur garde le fichier dans votre pépinière. La lecture par IA envoie seulement cette facture au service d'IA choisi dans Paramètres, et rien n'est enregistré avant votre vérification.",
    readWithAi: "Lire par IA",
    readOnServer: "Lire sur ce serveur",
    uploadAndRead: "Importer et lire la facture",
    typeYourself: "La saisir soi-même",
    newSupplierOption: "Nouveau fournisseur…",
    newSupplierNameLabel: "Nom du nouveau fournisseur",
    newSupplierPlaceholder: "ex. Simply Seed",
    invoiceDateLabel: "Date de la facture",
    invoiceReferenceLabel: "Numéro de facture",
    invoiceReferencePlaceholder: "ex. SS299422",
    invoiceLinesHeading: "Lignes de la facture",
    addLine: "Ajouter une ligne",
    lineDescriptionPlaceholder: "ex. Salvia Piccolo, 100 graines",
    kindLabel: "Type",
    qtyLabel: "Qté",
    netPoundsLabel: "HT (£)",
    vatPoundsLabel: "TVA (£)",
    removeLine: "Supprimer la ligne",
    saveAndContinue: "Enregistrer et continuer",
    totalFooter: "Total : {total} (HT {net} + TVA {vat})",
    totalFooterWithCheck: "Total : {total} (HT {net} + TVA {vat}) · {check}",
    findExistingLabel: "Chercher une facture fournisseur existante",
    findExistingPlaceholder: "Fournisseur, numéro ou article",
    noMatchingInvoices: "Aucune facture fournisseur correspondante.",
    invoiceLinesCount: {
      one: "{count} ligne",
      other: "{count} lignes",
    },
    addSeedToStoreBtn: "Ajouter des graines à la Réserve de graines",
    startDirectlyBtn: "Démarrer directement des boutures ou un lot",
    seedDescriptionLabel: "Description des graines",
    seedDescriptionPlaceholder: "Pois de senteur 'Matucana', graines récoltées",
    plantOptionalLabel: "Plante (facultatif)",
    matchInStep2: "Associer à l'étape 2",
    amountLabel: "Quantité",
    lotHelpNote:
      "Recopiez le numéro de lot du sachet pour pouvoir retrouver l'origine des graines en cas de problème.",
    originHelpNote:
      "C'est là que les graines ou les plantes ont été produites. C'est indiqué sur le sachet ou l'étiquette du fournisseur.",
    canLinkLaterNote:
      "Vous pourrez lier une facture fournisseur à ce sachet de graines plus tard, à tout moment.",
    willBeSavedInSeedStore:
      "Ce sachet de graines sera enregistré dans Réserve de graines.",
    ownCuttingsTitle: "Vos boutures d'un pied-mère",
    ownCuttingsOwner:
      "Prélevées sur place. Aucune facture fournisseur n'est nécessaire.",
    ownCuttingsStaff: "Prélevées sur place, sur l'un de vos pieds-mères.",
    sowStraightAwayTitle: "Semer tout de suite",
    sowStraightAwayOwner:
      "Démarrez un lot maintenant et liez une facture fournisseur plus tard si vous en avez une.",
    sowStraightAwayStaff: "Démarrez un lot tout de suite.",
    boughtInTitle: "Jeunes plants ou plantes achetés",
    boughtInOwner:
      "Saisissez les plantes achetées maintenant et liez la facture fournisseur plus tard.",
    boughtInStaff:
      "Saisissez tout de suite des jeunes plants ou des plantes achetés.",
    step2Intro:
      "Associez chaque sachet de graines à une plante de votre liste et vérifiez son lieu de stockage, son lot ou sa référence et son pays d'origine.",
    matched: "Associé",
    unmatched: "Non associé",
    notMatchedYet: "Pas encore associé",
    archivedSuffix: "{name} (archivée)",
    sowByLabel: "À semer avant",
    addNewPlantBtn: "Plante absente ? En ajouter une",
    addNewPlantHeading: "Ajouter une plante à la liste",
    commonNameLabel: "Nom courant",
    varietyOptionalLabel: "Variété (facultatif)",
    botanicalForPassportsLabel: "Nom botanique (facultatif)",
    botanicalPlaceholder: "ex. Salvia splendens",
    saveAndMatchPlant: "Enregistrer et associer",
    backToStep1: "Retour à l'étape 1",
    step2SavedSeedStatus:
      "Votre sachet de graines est enregistré. Continuez pour le stocker ou le semer.",
    step2SavedInvoiceStatus:
      "Votre facture et vos sachets de graines sont enregistrés. Continuez pour les stocker ou les semer.",
    step3StartImmediately:
      "Démarrez un lot tout de suite. À l'enregistrement, sa page s'ouvre automatiquement.",
    chooseAnotherOption: "Choisir une autre option",
    chooseDifferentPlantLine: "Choisir une autre ligne de plantes",
    storeOrGrowHeading: "Stocker ou commencer la culture ?",
    storeOrGrowBody:
      "Gardez ces sachets dans la réserve de graines pour les semer plus tard, ou semez votre première plaque dès maintenant, ici même.",
    seedLotSelectLabel: "Graines à semer ou à ouvrir",
    seedLotOptionLeft: "{name} (reste {amount})",
    keepInSeedStoreTitle: "Garder dans la Réserve de graines",
    keepInSeedStoreBody:
      "Enregistrez ce sachet dans la Réserve de graines pour le semer plus tard.",
    sowTrayNowTitle: "Semer une plaque maintenant",
    sowTrayNowBody:
      "Saisissez la quantité semée, la plaque et sa destination, puis ouvrez la page du lot.",
    sowTrayNoneLeftBody:
      "Ce sachet n'a plus de graines à semer. Ouvrez-le plutôt dans la Réserve de graines.",
    mixedInvoiceHeading: "Cette facture comprend aussi des plantes achetées",
    plantLineToStartLabel: "Ligne de plantes à démarrer",
    startBatchForLine: "Démarrer un lot pour {description}",
    linkedForPassportsNote:
      "Lié automatiquement à votre facture fournisseur enregistrée.",
    choosePlantLineHeading: "Choisir une ligne de plantes de cette facture",
    choosePlantLineBody:
      "Choisissez la ligne de plantes pas encore commencée à enregistrer maintenant comme nouveau lot.",
    quantityValue: "Quantité : {count}",
  },
  seedStock: {
    title: "Réserve de graines",
    addSeedPacket: "Ajouter un sachet de graines",
    loadFailed:
      "La réserve de graines n'a pas pu être chargée. Veuillez réessayer dans un instant.",
    loading: "Chargement de la réserve de graines…",
    notFound: "Ce sachet de graines est introuvable.",
    detailLoadFailed:
      "Ce sachet de graines n'a pas pu être chargé. Veuillez réessayer.",
    lookups: {
      plants: "plantes",
      suppliers: "fournisseurs",
      places: "emplacements",
      parentBatches: "lots d'origine",
      loadFailed:
        "Impossible de charger : {missing}. Il manque peut-être des choix.",
    },
    units: {
      packet: {
        one: "sachet",
        other: "sachets",
      },
      seed: {
        one: "graine",
        other: "graines",
      },
      grams: "g",
    },
    amount: {
      packets: {
        one: "{count} sachet",
        other: "{count} sachets",
      },
      seeds: {
        one: "{count} graine",
        other: "{count} graines",
      },
      grams: "{count} g",
      checkPacketSuffix: "{base} (vérifier le sachet)",
    },
    remaining: {
      checkPacketUpTo: "Vérifier le sachet (jusqu'à {amount})",
      checkBalanceUpTo: "Vérifier le reste (jusqu'à {amount})",
      noneLeft: "Il n'en reste plus",
      left: "Il reste {amount}",
      compactDiscarded: "Jeté",
      compactCheckPacket: "Vérifier le sachet",
      compactCheckBalance: "Vérifier le reste",
      compactFinished: "Épuisé",
    },
    statuses: {
      Held: "En stock",
      PartlySown: "Semé en partie",
      UsedUp: "Épuisé",
      Discarded: "Jeté",
    },
    checkingReasons: {
      noPlant: "Aucune plante associée",
      needsPassport: "Passeport requis",
      pastSowBy: "Date de semis dépassée",
      sowBySoon: "À semer bientôt",
      uncertainBalance: "Vérifier ce qui reste",
    },
    linkedInvoiceSaysWithRef: "La facture {ref} indique actuellement {amount}.",
    linkedInvoiceSaysBare:
      "La facture fournisseur liée indique actuellement {amount}.",
    updateProblems: {
      ownerOnly:
        "Seul le propriétaire de la pépinière peut modifier la quantité sur la facture fournisseur liée.",
      belowUsedAmount:
        "La quantité de départ ne peut pas être inférieure aux graines déjà semées ({used}).",
      lotClosed:
        "La quantité de départ d'un sachet terminé ou jeté ne peut plus être modifiée.",
      balanceConfirmed:
        "La quantité de départ ne peut plus changer après une vérification du stock. Utilisez plutôt Ajuster le stock.",
      purchaseSyncRequiresPackets:
        "Seules les graines comptées en sachets peuvent modifier la quantité sur la facture fournisseur liée.",
      purchaseQuantityMustBeWhole:
        "Les quantités d'une facture liée doivent être des sachets entiers.",
      notLinkedToActivePurchase:
        "Ce sachet de graines n'est lié à aucune facture fournisseur active.",
      linkedToPurchase:
        "Des graines liées à une facture fournisseur ne peuvent pas être marquées comme récoltées sur place.",
      ownSavedSeed:
        "Des graines récoltées chez vous ne peuvent pas être liées à une facture fournisseur.",
      provenanceCycle:
        "Choisissez un lot d'origine qui ne vient ni de ce sachet, ni d'un lot semé avec celui-ci.",
      unitLocked:
        "L'unité ne peut plus être changée une fois que des graines ont été semées ou corrigées.",
      generic:
        "Vérifiez la description, la quantité de départ et le code pays.",
    },
    groups: {
      Box: "Boîte",
      "Type of plant": "Type de plante",
      Supplier: "Fournisseur",
      Nothing: "Rien",
      notInBox: "Pas encore dans une boîte",
      typeNotKnown: "Type inconnu",
      ownSavedSeed: "Graines récoltées sur place",
      supplierNotKnown: "Fournisseur inconnu",
    },
    movedNotice: {
      one: "{count} entrée est maintenant dans {path}.",
      other: "{count} entrées sont maintenant dans {path}.",
    },
    movedReloadFailed:
      "Les graines ont été rangées. Rouvrez la réserve de graines pour voir les changements.",
    saveBadRequest:
      "Vérifiez la description, la quantité de départ et le code pays.",
    saveFailed:
      "Ces graines n'ont pas pu être enregistrées. Veuillez réessayer.",
    photoRetryOffline:
      "La photo n'a pas pu être enregistrée. Vérifiez la connexion et réessayez.",
    detailReloadOffline:
      "Les informations n'ont pas pu être chargées. Vérifiez la connexion et réessayez.",
    confirmSaveOffline:
      "Nous n'avons pas pu confirmer l'enregistrement. Vérifiez la connexion et réessayez.",
    addSteps: {
      whatSeed: "Quelles graines ?",
      storageAndDetails: "Rangement et détails du sachet",
      originSowByCost: "Origine, date limite de semis et coût",
      ariaLabel: "Étapes pour ajouter un sachet de graines",
    },
    validateDescription: "Saisissez une description pour ce sachet de graines.",
    validateInitialAmount:
      "Saisissez une quantité de départ entre 0.001 et 1,000,000.",
    validateSeedsPerPacket:
      "Saisissez un nombre entier de graines par sachet ou laissez vide.",
    validateOriginCountry:
      "Choisissez le pays d'origine ou saisissez son code à deux lettres.",
    validateCost:
      "Saisissez un coût supérieur à zéro, avec deux décimales au plus, ou laissez vide.",
    savedHeading: "Votre sachet de graines est enregistré.",
    savingPhotoStatus: "La photo du sachet est en cours d'enregistrement.",
    checkingDetailsStatus:
      "Veuillez patienter pendant que nous vérifions les informations.",
    retryPhoto: "Réessayer la photo",
    openSavedPacket: "Ouvrir le sachet enregistré",
    retrySave: "Réessayer d'enregistrer",
    continueWithoutPhoto: "Continuer sans la photo",
    backToSeedStore: "Retour à la réserve de graines",
    photoWillBeSaved: "Cette photo sera enregistrée avec le sachet de graines.",
    leaveOutPhoto: "Ne pas mettre la photo",
    descriptionPacketLabel: "Description (comme sur le sachet ou la facture)",
    descriptionPacketPlaceholder: "Tomate Moneymaker, 250 graines",
    plantPickerOptionalLabel: "Plante (facultatif, possible plus tard)",
    ownSavedPassportExplainer:
      "Les graines récoltées sur vos propres plantes n'ont pas besoin d'un UK Plant Passport de fournisseur. Si vous en tirez des plantes à vendre, suivez les contrôles phytosanitaires habituels et délivrez votre propre UK Plant Passport avec GB comme pays d'origine.",
    howMuchLabel: "Combien ?",
    step2OptionalHint:
      "Tout cela est facultatif. Ajoutez ce qui est écrit sur le sachet ou passez directement à la dernière étape.",
    storedInOptional: "Rangé dans (facultatif)",
    supplierOptional: "Fournisseur (facultatif)",
    seedsPerPacketOptional: "Graines par sachet (facultatif)",
    packetSaysOptional: "Indiqué sur le sachet (facultatif)",
    packetSaysPlaceholder: "env. 250 graines",
    lotOptional: "Lot ou référence (facultatif)",
    lotPlaceholder: "Le numéro de lot inscrit sur le sachet",
    lotHelpNote:
      "Le numéro de lot imprimé sur le sachet permet de retrouver l'origine des graines plus tard.",
    originHelpNote:
      "Où les graines ont été produites. Regardez le sachet ou l'étiquette du fournisseur.",
    twoLetterPassportCode: "Code pays à deux lettres, par exemple NL",
    costPaidOptional: "Prix payé (£, facultatif)",
    costNothingCheckbox: "C'était gratuit (vos graines ou un cadeau)",
    notesOptional: "Notes (facultatif)",
    saveSeedPacket: "Enregistrer le sachet",
    skipDetailsAndSave: "Passer les détails et enregistrer",
    consumablesNeedCount: {
      one: "{count} consommable à compter",
      other: "{count} consommables à compter",
    },
    searchLabel: "Rechercher dans la réserve de graines",
    searchPlaceholder: "Plante, variété ou lot",
    filterGroupLabel: "Filtrer la réserve de graines",
    filterInStock: "En stock ({count})",
    filterNeedsChecking: "À vérifier ({count})",
    filterFinished: "Terminés ({count})",
    filterPlaceLabel: "Filtrer par lieu de rangement",
    groupByLabel: "Grouper par",
    layoutHelpTopic: "la liste de la réserve de graines",
    putAwayCount: "Ranger ({count})",
    clearSelection: "Effacer la sélection",
    emptyNone:
      "Il n'y a pas encore de sachet dans la réserve. Les lignes de graines enregistrées dans Achats apparaissent ici d'elles-mêmes, et vous pouvez aussi ajouter des sachets à la main.",
    emptyFiltered: "Aucun sachet ne correspond à ces filtres.",
    entriesNoun: "entrées de graines",
    rows: {
      groupEntriesCount: {
        one: "{count} entrée",
        other: "{count} entrées",
      },
      selectItem: "Sélectionner {title}",
      seedsPerPacket: {
        one: "{count} graine par sachet",
        other: "{count} graines par sachet",
      },
      lotPrefix: "Lot {ref}",
      sowByPrefix: "À semer avant le {date}",
      ownSavedPill: "Graines récoltées sur place",
      passportKeptPill: "Passeport conservé",
      notMatchedCalmPill: "Pas encore associé à une plante",
      usedOfTotalSown: "Semé : {used} sur {total}",
      sowFromThis: "Semer à partir d'ici",
      seeHistory: "Voir l'historique",
      plantInfo: "Fiche plante",
      openDetails: "Ouvrir le détail",
      putInBox: "Mettre dans une boîte",
      addPhoto: "Ajouter une photo",
    },
    detail: {
      usageUnmeasured: "Utilisation non mesurée",
      zeroLeftUsedUp: "0 restant (épuisé)",
      leftAmount: "Il reste {amount}",
      twoLetterOriginError: "Saisissez le pays d'origine en deux lettres.",
      confirmFinishWithRemaining:
        "Marquer ce sachet comme terminé ? Ce qui reste ({remaining}) sera retiré du stock.",
      confirmFinishEmpty:
        "Marquer ce sachet comme terminé ? Il sera retiré du stock.",
      confirmDiscard:
        "Marquer ces graines comme jetées ? Ce qui reste sera passé en perte et n'apparaîtra plus dans le stock.",
      markedFinished: "Marqué comme terminé.",
      markedDiscarded: "Marqué comme jeté.",
      saveFailed:
        "L'enregistrement n'a pas fonctionné pour le moment. Veuillez réessayer.",
      markedEmptyFinished: "Marqué comme vide et terminé.",
      passportDraftLoadFailed:
        "Les informations du passeport reçu n'ont pas pu être chargées. Veuillez réessayer.",
      receivedPassportRecorded: "Passeport phytosanitaire reçu enregistré.",
      openPacketPhoto: "Ouvrir la photo du sachet de {title}",
      goToPacketPhotos: "Aller aux photos du sachet de {title}",
      remainingHeading: "Reste",
      startedWith: "Au départ : {amount}",
      setAsideVoided:
        "La facture fournisseur liée a été modifiée ou annulée, donc ces graines non utilisées ont été retirées du stock.",
      setAsideNotForNursery:
        "Cette ligne de facture fournisseur est marquée comme ne concernant pas la pépinière, donc ces graines non utilisées ont été retirées du stock.",
      voidedClosed:
        "La facture fournisseur liée a été annulée. Le propriétaire peut encore lier une autre facture ou saisir un coût de remplacement.",
      voidedOpen:
        "La facture fournisseur liée a été annulée. Les graines restent en stock et le propriétaire peut saisir un coût de remplacement si besoin.",
      confirmHowMuchLeft: "Confirmer ce qui reste",
      editDetails: "Modifier les informations",
      changeCost: "Modifier le coût",
      setCost: "Saisir le coût",
      storedInLabel: "Rangé dans",
      sourceLabel: "Source",
      parentBatchLabel: "Lot d'origine",
      noneValue: "Aucun",
      costBreakdown: "{net} + TVA {vat}",
      costFree: "Rien (vos graines ou un cadeau)",
      adjustBalanceHeading: "Corriger ce qui reste dans le sachet",
      setCostHeading: "Saisir le coût du sachet de graines",
      editDetailsHeading: "Modifier les informations du sachet",
      linkedCannotOwnSave:
        "Ce sachet est lié à une facture fournisseur, il ne peut donc pas être marqué comme récolté chez vous.",
      unitLockedNote:
        "L'unité est fixée une fois que des graines ont été semées ou corrigées, mais vous pouvez encore modifier la quantité de départ.",
      saveDetails: "Enregistrer",
      plantPassportSectionLabel: "Passeport phytosanitaire",
      receivedPassportHeading: "Passeport phytosanitaire reçu",
      phytoCertificatePill: "Certificat phytosanitaire",
      passportNeededPill: "Passeport requis",
      checkIfNeededPill: "Vérifier s'il en faut un",
      notNormallyNeededPill: "En général pas nécessaire",
      phytoSummaryDated: "Certificat phytosanitaire {number} (daté du {date}).",
      phytoSummaryBare: "Certificat phytosanitaire {number}.",
      askedSupplierWithNote:
        "Passeport manquant demandé au fournisseur le {date} : {note}.",
      askedSupplierBare: "Passeport manquant demandé au fournisseur le {date}.",
      receivedLine: "Reçu le {date} · {parts}",
      ownSavedNoPassportNote:
        "Les graines récoltées sur vos propres plantes n'ont pas besoin d'un passeport reçu d'un fournisseur. Les plantes qui en sortent demandent quand même des contrôles phytosanitaires réguliers. Si vous les vendez à une entreprise, ou en ligne, par téléphone ou par courrier, elles portent votre propre UK Plant Passport avec GB comme pays d'origine.",
      regulatedSeedNote:
        "Cette espèce figure sur la liste GB des semences réglementées. Enregistrez ici le passeport phytosanitaire du fournisseur et chaque lot semé avec ces graines le reprendra automatiquement.",
      needsReviewSeedNote:
        "Nous ne savons pas si ces graines ont besoin d'un UK Plant Passport. Demandez au fournisseur.",
      notNormallyNeededNote:
        "Ces graines n'ont normalement pas besoin d'un UK Plant Passport.",
      recordReceivedPassport: "Enregistrer le passeport reçu",
      chooseSupplierEllipsis: "Choisissez un fournisseur…",
      partALabel: "Partie A (nom botanique)",
      partAPlaceholder: "Solanum lycopersicum",
      partBLabel: "Partie B (numéro d'enregistrement du fournisseur)",
      partBPlaceholder: "UK-12345",
      partCLabel: "Partie C (code de traçabilité)",
      partCPlaceholder: "Numéro de lot",
      partDLabel: "Partie D (pays d'origine)",
      batchesSownSectionLabel: "Lots semés avec ces graines",
      batchesSownHeading: "Lots semés ({count})",
      noBatchesSownYet: "Aucun lot n'a encore été semé avec ces graines.",
      amountNotMeasured: "Quantité non mesurée",
      traceBatch: "Suivre le lot",
      stockHistoryHeading: "Historique du stock",
      adjMarkedFinished: "Marqué comme terminé",
      adjMarkedDiscarded: "Marqué comme jeté",
      adjConfirmedLeft: "Reste confirmé : {amount}",
      adjConfirmedGeneric: "Quantité restante confirmée",
      adjAdjustedBy: "Correction de {delta}",
      finishOrDiscardLabel: "Terminer ou jeter le sachet",
      finishedWithPacketHeading: "Vous avez fini ce sachet ?",
      finishedWithPacketBody:
        "Retirez ce sachet du stock quand il est vide ou n'est plus utilisable.",
      markPacketFinished: "Marquer le sachet comme terminé",
      markAsDiscarded: "Marquer comme jeté",
    },
    adjust: {
      reasons: {
        extra: "Sachet retrouvé",
        recount: "Correction après comptage",
        spilt: "Graines renversées ou abîmées",
        other: "Autre raison",
      },
      belowZeroError:
        "Vous retirez plus de graines qu'il n'en reste dans ce sachet.",
      lotClosedError: "Un sachet terminé ou jeté ne peut pas être corrigé.",
      saveFailed:
        "Cette correction n'a pas pu être enregistrée. Vérifiez la quantité et réessayez.",
      positiveAmountError: "Saisissez une quantité supérieure à zéro.",
      addedNotice: "Ajouté à la réserve de graines : {amount}.",
      removedNotice: "Retiré de la réserve de graines : {amount}.",
      addStockBtn: "Ajouter (+)",
      takeOffBtn: "Retirer (-)",
      amountUnitLabel: "Quantité ({unit})",
      reasonLabel: "Raison",
      noteOptionalLabel: "Note (facultatif)",
      notePlaceholder: "Précisions sur ce changement",
      newRemainingBalance: "Il restera :",
      cannotGoBelowZero: "(pas moins de 0)",
      confirmFinishText:
        "Marquer ces graines comme terminées ? Elles seront closes et vous ne pourrez pas revenir en arrière.",
      confirmDiscardText:
        "Marquer les graines restantes comme jetées ? Elles seront closes et vous ne pourrez pas revenir en arrière.",
      markedFinishedDone: "Graines marquées comme terminées.",
      markedDiscardedDone: "Graines restantes jetées.",
      confirmFinishedBtn: "Oui, c'est terminé",
      confirmDiscardBtn: "Oui, jeter",
      keepOpen: "Garder ouvert",
      markLotFinished: "Marquer comme terminées",
      saveAdjustment: "Enregistrer la correction",
    },
    photos: {
      heading: "Photos du sachet",
      helpTopic: "les photos du sachet",
      fieldSowBy: "À semer avant",
      fieldPacketSays: "Ce que dit le sachet",
      savedReopen:
        "Votre changement est enregistré. Rouvrez le sachet pour le voir.",
      confirmRemove:
        "Supprimer cette photo du sachet ? Vous ne pourrez pas la récupérer.",
      changeFailed:
        "Cette photo n'a pas pu être modifiée. Rouvrez le sachet et réessayez.",
      prepareReadFailed:
        "Cette image n'a pas pu être préparée pour la lecture. Essayez une autre photo.",
      readFailed:
        "Le sachet n'a pas pu être lu. Réessayez plus tard ou saisissez les informations à la main.",
      writingUnclear:
        "Le texte n'était pas net. Prenez une photo plus rapprochée du côté imprimé.",
      fillFailed:
        "La photo est enregistrée, mais les informations n'ont pas pu être ajoutées. Réessayez ou modifiez le sachet à la main.",
      filledDone: "Les informations manquantes ont été ajoutées.",
      alreadyFilledDone: "Ces informations sont déjà remplies.",
      chooseAnotherPhoto: "Choisir une autre photo",
      galleryLabel: "Photos de ce sachet",
      photoNumber: "Photo {index}",
      mainPictureBadge: "· Image principale",
      showingSpeciesTitle: "Image de l'espèce",
      showingNurseryPlantTitle: "Photo de la plante de la pépinière",
      showingSpeciesBody:
        "Cette photo vient de la bibliothèque d'espèces et peut différer de votre variété. Ajoutez une photo de votre sachet pour l'afficher ici et dans la réserve de graines.",
      showingNurseryPlantBody:
        "Ajoutez une photo du sachet (recto ou verso) pour l'afficher ici ou pour lire les informations manquantes.",
      noPhotosTitle: "Pas encore de photo du sachet",
      noPhotosBody:
        "Ajoutez une photo du recto ou du verso pour que tout le monde repère vite ce sachet dans la réserve de graines.",
      photoLimitNote:
        "Supprimez une photo avant d'en ajouter une autre. Chaque sachet peut avoir jusqu'à 30 photos.",
      dialogLabel: "Photo du sachet",
      thisIsMainPicture: "C'est l'image principale.",
      checkDetailsNote:
        "Comparez ces informations avec le sachet. Seuls les champs vides seront remplis.",
      printUnclearWarning: "Vérifiez bien. Le texte n'était pas net.",
      fillMissingDetailsBtn: "Remplir les informations manquantes",
      noNewDetails:
        "Il n'y avait rien de nouveau à ajouter depuis cette photo.",
      askCanReadNote:
        "Demander à Hortiplanner peut lire cette photo et proposer les informations manquantes. Seule l'image est envoyée. Vous pouvez vérifier les propositions avant d'enregistrer.",
      readThisPhoto: "Lire cette photo",
      makeMainPicture: "En faire l'image principale",
      removeThisPhoto: "Supprimer cette photo",
      closePhoto: "Fermer la photo",
    },
    putAway: {
      title: "Ranger",
      helpTopic: "le rangement des graines",
      entriesSelected: {
        one: "{count} entrée sélectionnée",
        other: "{count} entrées sélectionnées",
      },
      placeConflict:
        "Ce nom ou cet emplacement n'est pas disponible. Vérifiez où il va ou choisissez un autre nom.",
      placeAddFailed:
        "L'emplacement n'a pas pu être ajouté. Vérifiez le nom et où il va.",
      placeAddedReopen:
        "L'emplacement a été ajouté. Rouvrez la réserve de graines pour le voir.",
      movePlaceUnavailable:
        "Rien n'a été déplacé. Cet emplacement n'est plus disponible. Choisissez-en un autre.",
      moveFailed:
        "Rien n'a été déplacé. Vérifiez que tous les sachets sont encore en stock et réessayez.",
      chosenPlaceFallback: "l'emplacement choisi",
      boxNameLabel: "Nom de la boîte",
      seedStoreNameLabel: "Nom dans la réserve de graines",
      insideLabel: "À l'intérieur de",
      addThisBox: "Ajouter cette boîte",
      addThisSeedStore: "Ajouter cette réserve",
      putInLabel: "Mettre dans",
      chooseBoxOrPlace: "Choisissez une boîte ou un emplacement…",
      addBoxBtn: "Ajouter une boîte",
      addSeedStoreBtn: "Ajouter une réserve de graines",
      addSiteFirst: "Ajoutez d'abord un site dans Emplacements.",
      putAwayHere: "Ranger ici",
    },
    linkWizard: {
      steps: {
        pickInvoice: "Choisir la facture fournisseur",
        pickLine: "Choisir la ligne de graines",
        checkAndLink: "Vérifier et lier",
      },
      chooseInvoiceError:
        "Choisissez une facture fournisseur avant de continuer.",
      chooseLineError:
        "Choisissez la ligne de graines correspondante avant de continuer.",
      refusals: {
        AlreadyLinked:
          "Ce sachet de graines est déjà lié à une facture fournisseur.",
        SeedStockSetAside:
          "Ces graines ont été retirées de la réserve quand leur ligne de facture a été modifiée, annulée ou marquée comme ne concernant pas la pépinière. Elles ne peuvent donc pas être liées à une facture fournisseur.",
        LineAlreadyUsed:
          "Le sachet de cette ligne de facture a déjà été semé ou corrigé, la fusion est donc impossible.",
        LineHasDirectBatches:
          "Des lots sont déjà liés directement à cette ligne de facture.",
        PurchaseLineUnavailable: "Cette ligne de facture n'est plus active.",
        generic: "Ce sachet n'a pas pu être lié. Veuillez réessayer.",
      },
      linkedMergedNotice:
        "Ce sachet est maintenant lié à la facture fournisseur, et le doublon non utilisé a été fusionné.",
      linkedNotice: "Ce sachet est maintenant lié à la facture fournisseur.",
      sectionLabel: "Lier le sachet à une facture fournisseur",
      title: "Lier à une facture fournisseur",
      subtitle:
        "{description} · Reliez ce sachet à sa ligne de facture fournisseur pour qu'il garde son coût, son fournisseur et sa facture. Les plaques déjà semées ne changent pas.",
      stepsLabel: "Étapes pour lier le sachet",
      loadingInvoices: "Chargement des factures fournisseur…",
      loadInvoicesFailed:
        "Les factures fournisseur n'ont pas pu être chargées. Veuillez réessayer dans un instant.",
      step1Heading: "Choisir la facture fournisseur",
      filterInvoicesLabel: "Filtrer les factures fournisseur",
      filterInvoicesPlaceholder: "Fournisseur, référence ou graines",
      noEligibleInvoices:
        "Aucune facture fournisseur avec des lignes de graines. Ajoutez d'abord la facture dans Achats.",
      seedLinesCount: {
        one: "{count} ligne de graines",
        other: "{count} lignes de graines",
      },
      step2Heading: "Choisir la ligne de graines correspondante",
      qtyPrefix: "Qté {qty} · ",
      netPlusVat: "{net} HT + {vat} de TVA",
      netZeroVat: "{net} HT (TVA 0%)",
      willMergeDuplicate:
        " · Le doublon sera fusionné s'il n'a pas été utilisé",
      step3Heading: "Vérifier avant de lier",
      factSeedPacket: "Sachet de graines",
      factSupplierInvoice: "Facture fournisseur",
      factSeedLine: "Ligne de graines",
      seedLineSummary: "{description} ({net} HT)",
      fillMissingCheckbox:
        "Remplir le fournisseur et la référence de facture de ce sachet, s'ils sont vides, d'après la facture fournisseur.",
      linking: "Liaison en cours…",
      linkToThisInvoice: "Lier à cette facture",
    },
  },
  potSizes: {
    title: "Tailles de pots",
    loadFailed:
      "Les tailles de pots n'ont pas pu être chargées. Veuillez réessayer dans un instant.",
    loading: "Chargement des tailles de pots…",
    alreadyOnList: "Cette taille de pot est déjà dans la liste.",
    enterName: "Saisissez un nom.",
    addedNotice: "{name} ajouté.",
    savedAsNotice: "Enregistré sous {name}.",
    savedCountNotice: "Comptage enregistré.",
    enterWholeNumber: "Saisissez un nombre entier.",
    addPotSize: "Ajouter une taille de pot",
    costsAndRatesFailed:
      "Les coûts de mise en pot et le taux de TVA du jour n'ont pas pu être chargés. Veuillez réessayer.",
    ratesFailed:
      "Le taux normal de TVA du jour n'a pas pu être chargé, donc le calcul TTC n'apparaît pas. Veuillez réessayer.",
    costsFailed:
      "Les coûts de mise en pot n'ont pas pu être chargés. Veuillez réessayer.",
    newPotSizeLabel: "Nouvelle taille de pot",
    howManyOptionalLabel: "Combien nous en avons (facultatif)",
    addThisPotSize: "Ajouter cette taille",
    emptyNote:
      "Ajoutez les pots que vous utilisez, par exemple 9cm ou 2L. Ils servent à calculer les coûts et les prix.",
    nameLabel: "Nom",
    stopUsingLabel: "Ne plus utiliser {name}",
    stopUsingBtn: "Ne plus utiliser",
    needsRecount: "Veuillez recompter ces pots.",
    aboutInStock: "Il y en a environ {count} en stock.",
    notCountedYet: "Ils n'ont pas encore été comptés.",
    exactInStock: "Il y en a {count} en stock.",
    howManyLabel: "Combien nous en avons",
    saveCount: "Enregistrer le comptage",
    countAriaLabel: "Compter {name}",
    countBtn: "Compter",
    renameAriaLabel: "Renommer {name}",
    renameBtn: "Renommer",
    potSizesNoun: "tailles de pot",
    allowance: {
      tooMuch:
        "C'est plus que ce que Hortiplanner accepte pour une plante. Saisissez £999.99 ou moins.",
      previewWithVat: "Cela fait {amount} avec la TVA à {rate}%.",
      previewBeforeVat: "Cela fait {amount} hors TVA à {rate}%.",
      saveFailed:
        "Le coût de mise en pot n'a pas pu être enregistré. Veuillez réessayer dans une minute.",
      unchanged: "C'est déjà le montant utilisé, donc rien n'a changé.",
      clearedBack:
        "Rien n'est compté pour la mise en pot en {name}, y compris ce qui est déjà enregistré.",
      clearedFromToday:
        "À partir d'aujourd'hui, rien n'est compté pour la mise en pot en {name}. Ce qui a été enregistré avant garde son montant.",
      firstAmount:
        "Comme c'est le premier montant pour {name}, il s'applique aussi à ce qui est déjà enregistré.",
      reachesBack:
        "Comme {name} n'avait pas de montant avant aujourd'hui, le nouveau s'applique aussi à ce qui est déjà enregistré.",
      fromToday:
        "Le nouveau montant s'applique à partir d'aujourd'hui, y compris à ce qui a été enregistré plus tôt dans la journée. Ce qui date d'avant garde son montant.",
      costInputLabel:
        "Ce que coûte la mise en pot d'une plante dans cette taille, TTC (£, facultatif)",
      helpText:
        "Comptez le pot, le terreau qui le remplit et l'étiquette. Chaque fois que des plantes sont repiquées ou rempotées dans cette taille, ce montant est compté à leur lot pour chaque plante. Laissez vide pour les plaques de semis.",
      beforeVatCheckbox: "Ce montant est hors TVA.",
      saveBtn: "Enregistrer le coût de mise en pot",
      fetchFailed: "Le coût de mise en pot n'a pas pu être chargé.",
      summarySet:
        "Mettre une plante dans cette taille coûte {withVat} TTC, soit {beforeVat} HT.",
      summaryNothing:
        "Rien n'est compté pour la mise en pot dans cette taille pour l'instant.",
      summaryUnset:
        "Personne n'a encore indiqué ce que coûte la mise en pot d'une plante dans cette taille.",
      changeAriaLabel: "Modifier le coût de mise en pot en {name}",
      setAriaLabel: "Saisir le coût de mise en pot en {name}",
      changeBtn: "Modifier le coût de mise en pot",
      setBtn: "Saisir le coût de mise en pot",
    },
    delivery: {
      loadFailed:
        "Nous n'avons pas pu charger les tailles de pots. Fermez ce formulaire et réessayez.",
      removeLinkFailed:
        "Nous n'avons pas pu retirer ce lien. Actualisez la facture fournisseur et réessayez.",
      addSizeFailed:
        "Vérifiez le nom de la taille. Si elle existe déjà, choisissez-la dans la liste ou rétablissez-la dans la réserve de graines.",
      linkFailed:
        "Nous n'avons pas pu lier ces pots. Vérifiez la facture fournisseur et la taille de pot.",
      removeHeading: "Retirer le lien avec les pots ?",
      addHeading: "Ajouter aux Tailles de pots",
      removeExplainer:
        "Cela retire le lien avec {name} et enlève les pots ajoutés depuis le dernier inventaire. Les comptages suivants et les lots ne changent pas.",
      potSizeLabel: "Taille de pot",
      choosePotSize: "Choisir une taille de pot",
      addNewSize: "Ajouter une nouvelle taille",
      newSizePlaceholder: "9 cm",
      numberOfPotsLabel: "Nombre de pots à ajouter (facultatif)",
      numberOfPotsHint:
        "Saisissez des pots à l'unité. Pour deux paquets de 50, saisissez 100. Laissez vide pour lier la facture sans changer le stock, par exemple si vous avez déjà compté les pots.",
      afterDeliveryExact: {
        one: "Après la livraison, vous aurez {count} pot de cette taille.",
        other: "Après la livraison, vous aurez {count} pots de cette taille.",
      },
      afterDeliveryAbout: {
        one: "Après la livraison, vous aurez environ {count} pot de cette taille.",
        other:
          "Après la livraison, vous aurez environ {count} pots de cette taille.",
      },
      fromEmptyCheckbox:
        "Nous n'avions aucun pot de cette taille avant cette livraison.",
      recordDeliveryHint:
        "La livraison sera enregistrée. Comptez tous les pots de cette taille dans la réserve de graines quand vous saurez combien il y en a.",
      removeLinkBtn: "Retirer le lien",
      addPotsBtn: "Ajouter les pots au stock",
      linkPotSizeBtn: "Lier la taille de pot",
    },
  },
  consumables: {
    title: "Consommables",
    helpTopic: "les consommables",
    helpText:
      "Enregistrez dans Production ce que vous utilisez pour un lot. Un nouveau comptage ici remplace l'estimation. Pour reprendre des fournitures d'une facture, choisissez « Ajouter aux Consommables » à côté d'une ligne de fournitures dans Factures fournisseur.",
    addConsumable: "Ajouter une fourniture",
    loadFailed:
      "Nous n'avons pas pu charger les consommables. Veuillez réessayer.",
    loading: "Chargement des consommables…",
    confirmStopUsing:
      "Ne plus utiliser {name} ? Vous pourrez le remettre plus tard depuis les articles que vous n'utilisez plus.",
    saveFailed:
      "Nous n'avons pas pu enregistrer ce changement. Veuillez réessayer.",
    purchasesNote:
      "Pour reprendre des fournitures d'une facture, choisissez « Ajouter aux Consommables » à côté d'une ligne de fournitures.",
    openSupplierInvoices: "Ouvrir Factures fournisseur",
    showStoppedCheckbox: "Afficher ce que nous n'utilisons plus",
    needsCount: "À compter",
    aboutAmount: "Environ {amount} {unit}",
    exactAmount: "{amount} {unit}",
    amountInStockLabel: "Quantité en stock ({unit})",
    saveCount: "Enregistrer le comptage",
    useAgain: "Réutiliser",
    countAriaLabel: "Compter {name}",
    moreOptionsAriaLabel: "Plus d'options pour {name}",
    emptyArchived: "Vous n'avez mis aucun consommable de côté.",
    emptyActive: "Vous n'avez pas encore ajouté de consommable.",
    consumablesNoun: "les consommables",
    batchInputs: {
      potsUnit: "pots",
      loadFailed:
        "Nous n'avons pas pu charger tous vos consommables. Veuillez réessayer.",
      saveFailed:
        "Nous n'avons pas pu enregistrer cela. Vérifiez le lot et les consommables et réessayez.",
      recordSuppliesUsed: "Enregistrer les consommables utilisés",
      loadingSupplies: "Chargement de vos consommables.",
      batchLabel: "Lot",
      chooseBatch: "Choisir un lot",
      whatUsedLabel: "Qu'avez-vous utilisé ?",
      chooseSupply: "Choisir un consommable",
      groupConsumables: "Consommables",
      groupPotSizes: "Tailles de pots",
      amountLabelBare: "Quantité (facultatif)",
      amountLabelWithUnit: "Quantité ({unit}) (facultatif)",
      amountPlaceholder: "Laissez vide si vous ne savez pas",
      exactCheckbox: "J'ai mesuré la quantité exacte.",
      roughHint:
        "Une estimation suffit. Si vous laissez la quantité vide, nous signalerons le stock à compter.",
      ownerCanAddNote:
        "Le propriétaire peut ajouter des consommables et des pots dans la réserve de graines.",
      recordUseBtn: "Enregistrer",
      chooseBatchAndSupplyFirst:
        "Choisissez d'abord un lot et ce que vous avez utilisé.",
      chooseSupplyFirst: "Choisissez d'abord ce que vous avez utilisé.",
    },
  },
  plants: {
    title: "Plantes",
    plantFallback: "Plante",
    backToPlant: "Retour à {name}",
    backToPlants: "Retour aux plantes",
    changePlantCrumb: "Modifier la plante",
    addPlant: "Ajouter une plante",
    loadFailed:
      "La liste des plantes n'a pas pu être chargée. Veuillez réessayer dans un instant.",
    loading: "Chargement des plantes…",
    potSizesAndVatFailed:
      "Les tailles de pots et les paramètres de TVA n'ont pas pu être chargés, donc les prix par taille et les taux de TVA n'apparaissent pas. Veuillez réessayer.",
    potSizesFailed:
      "Les tailles de pots n'ont pas pu être chargées, donc les prix par taille n'apparaissent pas. Veuillez réessayer.",
    vatMetaFailed:
      "Les paramètres de TVA n'ont pas pu être chargés, donc les taux n'apparaissent pas à côté des choix. Veuillez réessayer.",
    passportNoteRequired:
      "Semence réglementée : les graines achetées de cette plante ont besoin d'un UK Plant Passport reçu du fournisseur. Les plantes vendues à des entreprises, ou en ligne, par téléphone ou par courrier, ont toujours besoin d'un UK Plant Passport au départ.",
    passportNoteReviewSpecies:
      "Passeport des graines à vérifier : confirmez si les graines achetées sont destinées à des légumes et ont besoin d'un UK Plant Passport reçu du fournisseur. Les plantes vendues à des entreprises, ou en ligne, par téléphone ou par courrier, ont toujours besoin d'un UK Plant Passport au départ.",
    passportNoteCheckFullName:
      "Passeport des graines à vérifier : ajoutez le nom botanique complet pour savoir si les graines achetées ont besoin d'un UK Plant Passport reçu. Les plantes vendues à des entreprises, ou en ligne, par téléphone ou par courrier, ont toujours besoin d'un UK Plant Passport au départ.",
    passportNoteExempt:
      "Les graines achetées de cette plante n'ont pas besoin d'un UK Plant Passport reçu, mais les plantes vendues à des entreprises, ou en ligne, par téléphone ou par courrier, ont toujours besoin d'un UK Plant Passport au départ.",
    vatStandardRate: "Le taux normal, {rate}%",
    vatStandardPlain: "Le taux normal",
    vatReducedRate: "Le taux réduit, {rate}%",
    vatReducedPlain: "Le taux réduit",
    vatZero: "Pas de TVA (taux zéro)",
    alreadyOnList: "Cette plante est déjà dans la liste.",
    checkNameAndPrices: "Vérifiez le nom et les prix.",
    printHeading: "Imprimer",
    benchCardLabel: "Carte de tablette",
    potPlantLabel: "Étiquette de plante {size}",
    plantLabel: "Étiquette de plante",
    changeDetailsHeading: "Modifier les informations de cette plante",
    noLongerGrown: "N'est plus cultivée",
    nativeToUk: "Indigène au Royaume-Uni",
    introducedToUk: "Introduite au Royaume-Uni",
    aboutThisPlant: "À propos de cette plante",
    growingIt: "La culture",
    legendThePlant: "La plante",
    commonNameLabel: "Nom courant",
    varietyLabel: "Variété",
    botanicalNameLabel: "Nom botanique",
    categoryLabel: "Catégorie",
    legendGrowing: "Culture",
    lookingUpGrowing: "Recherche des conseils de culture…",
    onlineDetailsUnavailable:
      "Les informations en ligne sur les plantes sont inaccessibles pour l'instant. Vous pouvez quand même ajouter la plante.",
    wikipediaSuggestionsHint:
      "Les cases marquées ont été remplies d'après Wikipédia. Vérifiez-les avant d'ajouter la plante.",
    nothingToSuggestHint:
      "Il n'y avait rien à proposer pour celle-ci, ajoutez donc ce que vous savez.",
    positionLabel: "Exposition",
    wateringLabel: "Arrosage",
    hardinessLabel: "Rusticité",
    legendRules: "Règles applicables",
    xylellaHostLabel: "Hôte de Xylella",
    xylellaHelpTopic: "Hôte de Xylella",
    notMarkedYet: "Pas encore indiqué",
    highRiskXylellaNote:
      "Cette plante figure sur la liste GB des hôtes à haut risque de Xylella fastidiosa.",
    protectedVarietyLabel: "Variété protégée",
    protectedVarietyHelpTopic: "variété protégée",
    legendVatWhenSold: "TVA à la vente",
    vatHint:
      "La plupart des plantes se vendent au taux normal. Demandez à votre comptable si vous hésitez sur le taux d'une plante.",
    vatUnregisteredNote:
      "La pépinière n'est pas assujettie à la TVA, donc aucune TVA n'est appliquée à ses ventes. Vous pouvez quand même choisir le taux maintenant. Il servira si la pépinière s'enregistre plus tard.",
    legendPrices: "Prix",
    priceForPotLabel: "Prix pour {size} (£)",
    saveChanges: "Enregistrer les modifications",
    addThisPlant: "Ajouter cette plante",
    findOrAddLabel: "Trouver ou ajouter une plante",
    allPlantsHeading: "Toutes les plantes",
    emptyNone:
      "Il n'y a pas encore de plantes. Cherchez ci-dessus pour ajouter la première.",
    pillXylellaHost: "Hôte de Xylella",
    pillRegulatedSeed: "Semence réglementée",
    pillCheckSeedPassport: "Passeport des graines à vérifier",
    quickCreate: {
      vatStandardRate: "Taux normal ({rate}%)",
      vatStandardPlain: "Taux normal",
      vatZero: "Pas de TVA (taux zéro : légumes, fruits et herbes aromatiques)",
      vatReducedRate: "Taux réduit ({rate}%)",
      vatReducedPlain: "Taux réduit",
      minThreeLettersError:
        "Saisissez au moins trois lettres pour chercher une espèce.",
      detailsWikipedia:
        "Les conseils de culture sont proposés d'après Wikipédia. Vérifiez-les avant d'enregistrer.",
      detailsUnavailable:
        "Les conseils de culture en ligne étaient inaccessibles. Vous pouvez quand même créer cette plante.",
      detailsSpeciesFilled:
        "Nom botanique repris de la liste des espèces. Ajoutez les notes d'entretien que vous voulez garder.",
      commonNameRequired: "Saisissez un nom courant pour cette plante.",
      duplicatePlantError:
        "Une plante avec ce nom courant et cette variété est déjà dans votre liste. Fermez cette fenêtre et choisissez-la dans le menu des plantes.",
      createFailed:
        "La plante n'a pas pu être créée. Vérifiez les champs et réessayez.",
      title: "Créer une plante",
      subtitle:
        "Ajoutez cette plante à votre liste sans quitter votre brouillon de facture fournisseur.",
      lookupSectionLabel: "Recherche d'espèce",
      lookupLabel: "Chercher le nom botanique et les notes d'entretien",
      lookupPlaceholder: "Cherchez un nom courant ou botanique…",
      lookingUp: "Recherche…",
      lookUpSpecies: "Chercher l'espèce",
      linkedToPrefix: "Liée à",
      clearSpeciesLink: "Retirer le lien avec l'espèce",
      loadingDetails: "Recherche des conseils de culture…",
      lookupOfflineNote:
        "Les listes de plantes en ligne étaient inaccessibles, seules les espèces enregistrées sont donc affichées.",
      noSpeciesMatched:
        "Aucune espèce ne correspond à « {query} ». Vous pouvez enregistrer cette plante à la main ci-dessous.",
      varietyPlaceholder: "p. ex. Mammoth Mixed",
      botanicalOptionalLabel: "Nom botanique (facultatif)",
      botanicalPlaceholder: "p. ex. Lathyrus odoratus",
      categoryOptionalLabel: "Catégorie (facultatif)",
      categoryPlaceholder: "p. ex. annuelle, vivace, légume",
      vatWhenSoldLabel: "TVA à la vente",
      positionOptional: "Exposition (facultatif)",
      wateringOptional: "Arrosage (facultatif)",
      hardinessOptional: "Rusticité (facultatif)",
      xylellaHighRiskAuto:
        "Ce nom botanique figure sur la liste GB des hôtes de Xylella à haut risque, nous marquerons donc automatiquement la plante comme hôte de Xylella.",
      xylellaNotHighRiskAuto:
        "Ce nom botanique n'est pas un hôte de Xylella à haut risque en GB, nous marquerons donc automatiquement la plante comme non hôte.",
      xylellaAutoHint:
        "Dès qu'un nom botanique clair est enregistré, nous vérifions automatiquement si la plante est un hôte de Xylella.",
      creatingPlant: "Création de la plante…",
      createNamedPlant: "Créer {name}",
      createAndSelectPlant: "Créer et choisir la plante",
    },
  },
  mothers: {
    title: "Pieds-mères",
    helpTopic: "les pieds-mères",
    helpText:
      "Ce sont les plantes gardées pour faire des boutures. Chaque lot de boutures reçoit un numéro à la suite et renvoie à son pied-mère.",
    addMotherPlant: "Ajouter un pied-mère",
    changeMotherPlant: "Modifier le pied-mère",
    loadFailed:
      "Les pieds-mères n'ont pas pu être chargés. Veuillez réessayer dans un instant.",
    loading: "Chargement des pieds-mères…",
    notFound: "Ce pied-mère est introuvable.",
    detailLoadFailed:
      "Ce pied-mère n'a pas pu être chargé. Veuillez réessayer.",
    plantsAndPlacesFailed:
      "Les plantes et les emplacements n'ont pas pu être chargés. Veuillez réessayer avant d'ajouter un pied-mère.",
    plantsFailed:
      "Les plantes n'ont pas pu être chargées, vous ne pouvez donc pas encore en choisir une pour le pied-mère. Veuillez réessayer.",
    placesFailed:
      "Les emplacements n'ont pas pu être chargés, vous ne pouvez donc pas encore en choisir un pour le pied-mère.",
    noCuttingsYet: "Pas encore de boutures prélevées",
    cuttingsSummaryBare: {
      one: "{count} lot de boutures",
      other: "{count} lots de boutures",
    },
    cuttingsSummaryWithLast: {
      one: "{count} lot de boutures, le dernier {day}",
      other: "{count} lots de boutures, le dernier {day}",
    },
    columns: {
      name: "Nom",
      plant: "Plante",
      where: "Où",
      cuttings: "Boutures",
    },
    duplicateOrConflictError:
      "Cette plante a déjà un pied-mère de ce nom, ou ses boutures appartiennent à une autre plante.",
    choosePlantAndNameError:
      "Choisissez la plante et donnez un nom au pied-mère.",
    confirmStopUsing:
      "Ne plus utiliser {name} ? Les boutures déjà prélevées restent enregistrées.",
    archiveFailed:
      "Impossible d'arrêter d'utiliser {name} pour l'instant. Veuillez réessayer.",
    cuttingsTakenAria: "Boutures prélevées sur {name}",
    cuttingsTakenBtn: "Boutures prélevées",
    changeAria: "Modifier {name}",
    chooseOption: "Choisir…",
    namePlaceholder: "Près de la porte",
    whereOptionalLabel: "Où il se trouve (facultatif)",
    addThisMotherPlant: "Ajouter ce pied-mère",
    cuttingsRoundBatch: "Boutures {round} : lot {code}",
    startDateNotKnown: "Date de départ inconnue",
    traceBtn: "Suivre",
    noCuttingsRecorded: "Aucune bouture n'a encore été prélevée dessus.",
    emptyNone: "Il n'y a pas encore de pieds-mères.",
    emptyBody:
      "Ajoutez les pieds-mères sur lesquels vous prélevez des boutures, afin que chaque lot de boutures remonte jusqu'à son pied-mère.",
    addFirstMotherPlant: "Ajouter votre premier pied-mère",
    motherPlantsNoun: "pieds-mères",
  },
  trace: {
    title: "Suivre un lot",
    helpTopic: "le suivi d'un lot",
    helpText:
      "Vous voyez ici d'où vient un lot, tous les passeports reçus avec lui, ce qui lui a été fait et qui l'a acheté. C'est ce que demande à voir un inspecteur phytosanitaire. Cherchez un lot par son code, une plaque ou un pot où il a été, la plante, le numéro de lot du sachet, le fournisseur ou la personne qui a reçu les plantes.",
    batchCrumb: "Lot {code}",
    loadFailed:
      "Les lots n'ont pas pu être chargés. Veuillez réessayer dans un instant.",
    notFound: "Ce lot est introuvable.",
    reportLoadFailed:
      "Le rapport de ce lot n'a pas pu être chargé. Veuillez réessayer.",
    backToTrace: "Retour à Suivre un lot",
    printReport: "Imprimer ce rapport",
    printAgain: "Imprimer à nouveau",
    searchLabel: "Lot, plaque, plante, graines, fournisseur ou client",
    searchPlaceholder: "Par exemple, B000012",
    searchHint:
      "Vous pouvez aussi chercher par n'importe quel numéro d'enregistrement d'un fournisseur.",
    loadingBatches: "Chargement des lots…",
    newestBatchesHeading: "Lots les plus récents",
    noBatchMatches: "Aucun lot ne correspond.",
    noBatchesYet: "Il n'y a pas encore de lots.",
    sourceLabels: {
      SeedLot: "Issu de graines",
      BoughtIn: "Acheté en plantes",
      Cuttings: "Issu de boutures",
    },
    startDateNotKnownLower: "date de départ inconnue",
    batchesNoun: "lots",
  },
} as const;
