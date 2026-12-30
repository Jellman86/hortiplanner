export const tray = {
  stages: {
    Sown: "Semé",
    Cuttings: "Boutures",
    BoughtIn: "Acheté",
    Germinated: "Levé",
    PrickedOut: "Repiqué",
    PottedOn: "Rempoté",
    Ready: "Prêt",
    notRecorded: "Non renseigné",
  },
  timeAtStage: {
    today: "aujourd'hui",
    days: {
      one: "{count} jour",
      other: "{count} jours",
    },
  },
  chipTrays: {
    one: "{count} plaque",
    other: "{count} plaques",
  },
  purpose: {
    ForSale: {
      label: "Pour la vente",
      shortLabel: "Pour la vente",
      hint: "Plantes de la pépinière cultivées pour la vente directe ou sur facture client.",
    },
    DisplayOrSeedSaving: {
      label: "Exposition / graines",
      shortLabel: "Exposition / graines",
      hint: "Gardées à la pépinière pour l'exposition ou la récolte de graines. Elles restent dans les contrôles phytosanitaires, mais ne sont jamais marquées prêtes ni vendues.",
    },
    PersonalUse: {
      label: "Usage personnel",
      shortLabel: "Usage personnel",
      hint: "Jardin privé ou production familiale. Exclu des ventes, coûts et listes réglementaires commerciales.",
    },
  },
  containerKinds: {
    Tray: "Plaque",
    PotGroup: "Lot de pots",
    BenchLot: "Groupe libre sur une tablette",
    GardenBed: "Planche de culture",
  },
  containerKindsPlural: {
    Tray: "plaques",
    PotGroup: "lots de pots",
    BenchLot: "groupes libres sur une tablette",
    GardenBed: "planches de culture",
  },
  sowing: {
    choices: {
      Counted: "Je les ai comptées",
      About: "Environ…",
      Grams: "Au poids",
      Packet: "Un sachet",
      Unknown: "Je ne sais pas",
    },
    packetShares: {
      Whole: "Sachet entier",
      Half: "Moitié",
      Part: "Partie",
    },
    aboutSeeds: {
      one: "environ {count} graine",
      other: "environ {count} graines",
    },
    grams: "{amount} g",
    wholePacket: "un sachet entier",
    wholePackets: {
      one: "{count} sachet entier",
      other: "{count} sachets entiers",
    },
    halfPacket: "un demi-sachet",
    partPacket: "une partie d'un sachet",
    notKnown: "inconnu",
    notKnownCap: "Inconnu",
    amountNotKnown: "quantité inconnue",
    aboutSeedsOf: {
      one: "Environ {count} graine de",
      other: "Environ {count} graines de",
    },
    gramsOf: "{amount} g de",
    aPacketOf: "Un sachet de",
    packetsOf: {
      one: "{count} sachet de",
      other: "{count} sachets de",
    },
    halfPacketOf: "Un demi-sachet de",
    partPacketOf: "Une partie de sachet de",
    someOf: "Un peu de",
    aboutLine: "Environ {count}",
  },
  layout: {
    inLayout: "Dans {layout}",
    inLayoutCells: "Dans {layout} alvéoles",
    inLayoutLower: "dans {layout}",
    inLayoutCellsLower: "dans {layout} alvéoles",
    halfSeedTray: "Une demi-terrine de semis",
    halfSeedTrayLower: "une demi-terrine de semis",
    halfModuleTray: "Une demi-plaque alvéolée de {cells}",
    halfModuleTrayLower: "une demi-plaque alvéolée de {cells}",
    seedTrays: {
      one: "{amount} terrine de semis",
      other: "{amount} terrines de semis",
    },
    moduleTrays: {
      one: "{amount} plaque alvéolée de {cells}",
      other: "{amount} plaques alvéolées de {cells}",
    },
    cellsUsedIn: {
      one: "{count} alvéole utilisée dans {trays}",
      other: "{count} alvéoles utilisées dans {trays}",
    },
    halfATray: "une demi-plaque",
    traysCount: {
      one: "{amount} plaque",
      other: "{amount} plaques",
    },
    cellsUsedOutOf: {
      one: "{count} alvéole utilisée sur {capacity} dans {trays}.",
      other: "{count} alvéoles utilisées sur {capacity} dans {trays}.",
    },
    plantsWontFit:
      "{plants} plantes ne tiennent pas dans {trays} de {cells} alvéoles. Ajoutez des plaques ou vérifiez le nombre.",
  },
  lossReasons: {
    FailedToGerminate: "N'a pas levé",
    DampingOff: "Fonte des semis",
    Pest: "Ravageur",
    Disease: "Maladie",
    Frost: "Gel",
    Other: "Autre",
  },
  outcomes: {
    signedOut: "Vous avez été déconnecté. Veuillez vous reconnecter.",
    belowZero:
      "Il n'y en a pas autant ici. Vérifiez le chiffre ou faites un comptage.",
    belowZeroBeforeCount:
      "La plaque ne contenait pas autant de plantes à ce moment, avant un comptage plus récent. Vérifiez la date et le nombre, ou ouvrez l'historique de la plaque pour revoir le travail et le comptage précédents.",
    belowZeroBeforeCountCorrect:
      "Cette modification ne peut pas être enregistrée, car il resterait moins de zéro plante dans la plaque avant un comptage plus récent. Ouvrez l'historique de la plaque pour revoir le travail et le comptage précédents.",
    notInContainer:
      "Cette plante n'est pas dans cette plaque. Recommencez à partir de l'étiquette.",
    idInUse:
      "Cela s'est télescopé avec une autre saisie. Veuillez enregistrer de nouveau.",
    soldByInvoice:
      "Une vente ne peut pas être annulée ici. Annulez-la avec un avoir, dans Factures client.",
    beforeStart:
      "Cette date est antérieure au démarrage de cette plaque. Choisissez un jour plus récent.",
    seedOnly:
      "Cela laisserait une plaque dans une réserve ou boîte à graines. Déplacez-la d'abord vers une serre, tablette ou planche.",
    onSite:
      "Cela laisserait une plaque directement sur un site, ce qui n'est pas possible. Déplacez-la d'abord vers une serre, tablette ou planche.",
    notCountedSold:
      "Cette plaque n'a pas encore été comptée : comptez-la avant d'enregistrer une vente.",
    notCounted:
      "Personne n'a encore compté cette plaque. Rouvrez-la pour indiquer combien vous en avez pris et combien il en reste.",
    nowCountedTransfer:
      "Quelqu'un a compté cette plaque entre-temps. Rouvrez-la pour transférer à partir du total compté.",
    nowCounted:
      "Quelqu'un a compté cette plaque entre-temps. Rouvrez-la pour indiquer combien ont été perdues.",
    noLongerSown:
      "Cette plaque n'est plus au stade Semé dans Production. Ouvrez-la pour voir ce qui a été enregistré.",
    answered:
      "Quelqu'un a déjà indiqué le coût de ce lot ; votre saisie n'a donc pas été enregistrée. Le propriétaire peut le corriger si besoin.",
    suppliesUsed:
      "Annulez d'abord les consommables utilisés sur ce lot dans Production avant d'annuler son démarrage.",
    countedSince:
      "Ceci ne peut pas encore être annulé, car les plantes ont été comptées depuis. Ouvrez la plaque où elles sont allées, annulez ce comptage dans son historique, puis annulez ceci.",
    examinedForPassport:
      "Ce contrôle est rattaché à un passeport phytosanitaire et ne peut pas être annulé.",
    seedStockUnavailable:
      "Ce sachet est déjà terminé ou jeté. Choisissez-en un autre ou vérifiez la réserve de graines.",
    exceedsRemainingSeed:
      "Il n'y a pas assez de graines restantes enregistrées sur ce lot pour ce semis. Confirmez le solde ou saisissez-le sans mesure.",
    plantHealthHold:
      "Ces plantes sont sous blocage phytosanitaire. Gardez-les isolées et contactez l'APHA avant de les déplacer, vendre ou traiter.",
    notForSaleSold:
      "Les lots d'exposition, de récolte de graines ou d'usage personnel ne peuvent pas être vendus. Changez d'abord la destination du lot pour les mettre en vente.",
    notForSaleReady:
      "Les lots d'exposition, de récolte de graines ou d'usage personnel ne peuvent pas être marqués prêts à la vente.",
    alreadyCorrected: "Cela a déjà été corrigé.",
    storageFailed:
      "Cet appareil n'a pas pu enregistrer l'action. Gardez cet écran ouvert et réessayez avec une connexion.",
    storageUncertain:
      "La mémoire de cet appareil est pleine et la réponse a été perdue, ce travail est donc peut-être déjà enregistré. Regardez « Récent » dans « Saisir un travail » ou l'historique de la plaque, ou réessayez maintenant.",
    serverError:
      "Hortiplanner a rencontré un problème en enregistrant ceci. Vous pouvez réessayer.",
    rejected: "Cela n'a pas été accepté. Vérifiez et réessayez.",
    undoDepends: "Impossible d'annuler, car un travail ultérieur en dépend.",
    undoDependsFirst:
      "Ceci ne peut pas être annulé, car un travail plus récent en dépend. Annulez d'abord le travail plus récent.",
    undoBelowZeroBeforeCount:
      "Ceci ne peut pas être annulé, car il resterait moins de zéro plante dans la plaque avant un comptage plus récent. Ouvrez l'historique de la plaque pour revoir le travail et le comptage précédents.",
    undoCountedHereFirst:
      "Ceci ne peut pas encore être annulé, car les plantes ont été comptées depuis. Annulez d'abord le comptage, puis ceci.",
    countedSinceNote:
      " La plaque a été comptée depuis : son effectif reste donc celui du comptage.",
  },
  hardiness: {
    H1a: "H1a, garder au-dessus de 15 °C",
    H1b: "H1b, garder au-dessus de 10 °C",
    H1c: "H1c, garder au-dessus de 5 °C",
    H2: "H2, résiste jusqu'à 1 °C",
    H3: "H3, résiste jusqu'à -5 °C",
    H4: "H4, résiste jusqu'à -10 °C",
    H5: "H5, résiste jusqu'à -15 °C",
    H6: "H6, résiste jusqu'à -20 °C",
    H7: "H7, résiste en dessous de -20 °C",
  },
  recent: {
    alreadyGrowingSeed:
      "Saisi : {quantity} {plant} déjà en culture, issus de semis (date de début inconnue){where}{inTrays}",
    alreadyGrowingBoughtIn:
      "Saisi : {quantity} {plant} déjà en culture (achat, date de début inconnue){where}{inTrays}",
    alreadyGrowingCuttings:
      "Saisi : {quantity} {plant} déjà en culture, issus de boutures (date de début inconnue){where}{inTrays}",
    alreadyGrowingOther:
      "Saisi : {quantity} {plant} déjà en culture (date de début inconnue){where}{inTrays}",
    sowedUncounted: "Semé {plant}{where}{inTrays}",
    sowedCounted: "Semé {quantity} {plant}{where}{inTrays}",
    received: "Reçu {quantity} {plant}{where}{inTrays}",
    cuttings: "Bouturé {quantity} {plant}{where}{inTrays}",
    lostAll: "Perdu tout le lot {plant} ({reason})",
    lostSome: "Perdu quelques {plant} ({reason})",
    lostCount: "Perdu {quantity} {plant} ({reason})",
    moved: "Déplacé {code}{where}",
    pottedOn: "Rempoté {quantity} {plant}{inTrays}",
    prickedOut: "Repiqué {quantity} {plant}{inTrays}",
    counted: "Compté {code}",
    germinated: "{code} a levé",
    ready: "{code} marquée prête",
    treated: "{code} traitée avec {product}",
    examinedHold: "Placé {code} sous blocage phytosanitaire",
    examinedAphaReported: "Signalement à l'APHA noté pour {code}",
    examinedReleased: "Levé le blocage phytosanitaire sur {code}",
    examinedReleasedMistake:
      "{code} : blocage phytosanitaire retiré, car saisi par erreur",
    examinedMinor: "Noté un problème phytosanitaire mineur sur {code}",
    examinedPassport: "Contrôlé {code} pour un passeport phytosanitaire",
    examined: "Contrôlé {code}",
    note: "Note sur {code}",
    soldTray: "Vendu {quantity} {plant} de {code}",
    soldInvoice: "Vendu {quantity} {plant} sur facture",
    creditReturnWithNumber:
      "Remis en stock {what} suite à l'annulation de la facture {number}",
    creditReturnGeneric:
      "Remis en stock {what} suite à l'annulation d'une facture",
    group: {
      treatedWith: {
        one: "{count} plaque traitée avec {product}",
        other: "{count} plaques traitées avec {product}",
      },
      treated: {
        one: "{count} plaque traitée",
        other: "{count} plaques traitées",
      },
      movedTo: {
        one: "{count} plaque déplacée vers {place}",
        other: "{count} plaques déplacées vers {place}",
      },
      moved: {
        one: "{count} plaque déplacée",
        other: "{count} plaques déplacées",
      },
      ready: {
        one: "{count} plaque marquée prête à la vente",
        other: "{count} plaques marquées prêtes à la vente",
      },
      germinated: {
        one: "{count} plaque notée comme levée",
        other: "{count} plaques notées comme levées",
      },
      note: {
        one: "Note ajoutée à {count} plaque",
        other: "Note ajoutée à {count} plaques",
      },
      lostAll: {
        one: "Toutes les plantes marquées perdues dans {count} plaque",
        other: "Toutes les plantes marquées perdues dans {count} plaques",
      },
      other: {
        one: "{count} action",
        other: "{count} actions",
      },
    },
  },
  actions: {
    lost: "Perte",
    move: "Déplacer",
    potOn: "Rempoter",
    prickOut: "Repiquer",
    count: "Compter",
    treat: "Traité",
    note: "Note",
    passports: "Passeports phytosanitaires",
    plantHealth: "Contrôle phytosanitaire",
    germinated: "Levé",
    ready: "Prêt",
    sold: "Vendu",
  },
  when: {
    today: "aujourd'hui",
    yesterday: "hier",
    daysAgo: {
      one: "il y a {count} jour",
      other: "il y a {count} jours",
    },
  },
  history: {
    alreadyGrowingSeed:
      "Saisi déjà en culture, issu de semis : {quantity} (date de début inconnue)",
    alreadyGrowingBoughtIn:
      "Saisi déjà en culture (achat) : {quantity} (date de début inconnue)",
    alreadyGrowingCuttings:
      "Saisi déjà en culture, issu de boutures : {quantity} (date de début inconnue)",
    alreadyGrowingOther:
      "Saisi déjà en culture : {quantity} (date de début inconnue)",
    sownMeasure: "Semé : {measure}",
    sownBare: "Semé",
    sownCount: "Semé : {quantity}",
    arrived: "Arrivé : {quantity}",
    cuttingsTaken: "Boutures faites : {quantity}",
    germinated: "Levé",
    prickedOutUncounted: "Repiqué : {quantity} (reste non compté)",
    prickedOutHere: "Repiqué ici : {quantity}{into}",
    prickedOut: "Repiqué : {quantity}",
    pottedOnUncounted: "Rempoté : {quantity} (reste non compté)",
    pottedOnHere: "Rempoté ici : {quantity}{into}",
    pottedOn: "Rempoté : {quantity}",
    intoPot: " en {pot}",
    movedTo: "Déplacée vers {place}",
    movedToWithInstruction:
      "Déplacé vers {place} (instruction de l'APHA : {instruction})",
    anotherPlace: "un autre emplacement",
    lostAll: "la totalité",
    lostSome: "une partie",
    lostWithReason: "Perte : {how} ({reason})",
    lostBare: "Perte : {how}",
    treatedWith: "Traité avec {product}",
    treatedWithInstruction:
      "Traité avec {product} (instruction de l'APHA : {instruction})",
    aProduct: "un produit",
    countedNoValue: "Compté{change}",
    roughCount: "Estimation : environ {counted}{change}",
    countedExact: "Compté : {counted}{change}",
    asExpected: ", conforme",
    note: "Note : {text}",
    markedReady: "Marqué prêt à la vente",
    soldFromTray: "{quantity} vendues depuis cette plaque",
    soldOnInvoice: "{quantity} vendues sur facture",
    holdRecorded: "Blocage phytosanitaire enregistré. {findings}",
    holdRecordedBare: "Blocage phytosanitaire enregistré.",
    reportedToApha: "Signalé à l'APHA. {findings}",
    reportedToAphaBare: "Signalé à l'APHA.",
    holdEndedMistake:
      "Blocage phytosanitaire retiré, car saisi par erreur. {findings}",
    holdEndedMistakeBare:
      "Blocage phytosanitaire retiré, car saisi par erreur.",
    holdReleased: "Blocage phytosanitaire levé. {findings}",
    holdReleasedBare: "Blocage phytosanitaire levé.",
    examinedPassport: "Contrôlé pour passeport phytosanitaire : {findings}",
    noPestsSeen: "aucun ravageur ni maladie observé",
    examinedWithFindings: "Contrôlé : {findings}",
    examinedBare: "Contrôlé",
  },
  presets: {
    half: "Moitié ({count})",
    all: "Tout ({count})",
  },
  view: {
    checkFailedGeneric:
      "Cette plaque n'a pas pu être vérifiée. Veuillez réessayer dans un instant.",
    checkFailed:
      "{label} n'a pas pu être vérifié. Veuillez réessayer dans un instant.",
    opening: "Ouverture de {label}…",
    trayCrumb: "Plaque {code}",
    previousPlant: "Plante précédente",
    tabOverview: "Aperçu",
    tabPlant: "À propos de cette plante",
    tabPlantShort: "Plante",
    tabEdit: "Modifier le lot",
    tabCosting: "Coûts et recettes",
    tabCostsShort: "Coûts",
    tabAddCost: "Combien cela a-t-il coûté ?",
    tabHistory: "Historique",
    tabHistoryCount: "Historique ({count})",
    backToPlant: "Retour à la plante",
    backToTray: "Retour à la plaque",
    forTime: "depuis {time}",
    chooseBatchAria: "Choisir un lot dans cette plaque",
    traySectionsAria: "Sections de la plaque",
    whatsHappened: "Historique des actions",
    historyLoadFailed:
      "L'historique de cette plaque n'a pas pu être chargé. Veuillez réessayer dans un instant.",
    recentActivityLoadFailed:
      "L'activité récente de cette plaque n'a pas pu être chargée. Veuillez réessayer dans un instant.",
    undoneTag: "annulé",
    offlineNotice:
      "Sans connexion, voici la plaque telle que cet appareil l'a vue pour la dernière fois.",
    fromDeviceServer:
      "Hortiplanner n'a pas pu charger cette plaque, voici donc la dernière copie enregistrée sur cet appareil.",
    waitingNotice: {
      one: "{count} saisie pour cette plaque attend encore d'être envoyée, le nombre affiché ne la compte donc peut-être pas.",
      other:
        "{count} saisies pour cette plaque attendent encore d'être envoyées, le nombre affiché ne les compte donc peut-être pas.",
    },
    failedNotice: {
      one: "{count} saisie pour cette plaque n'a pas pu être confirmée et demande votre attention dans « Saisir un travail », le nombre affiché ne la compte donc peut-être pas.",
      other:
        "{count} saisies pour cette plaque n'ont pas pu être confirmées et demandent votre attention dans « Saisir un travail », le nombre affiché ne les compte donc peut-être pas.",
    },
    holdNotice:
      "Ces plantes sont sous blocage phytosanitaire. Gardez-les isolées et contactez l'APHA avant de les déplacer, vendre ou traiter.",
    holdBannerOrigin:
      "Bloqué à cause d'un problème soupçonné sur {code}. Gardez ces plantes isolées et ne les déplacez pas, ne les vendez pas et ne les traitez pas sans instruction de l'APHA.",
    holdBanner:
      "Ces plantes sont sous blocage phytosanitaire. Gardez-les isolées et suivez les étapes de Santé des végétaux avant de les déplacer, de les vendre ou de les traiter.",
    openPlantHealth: "Ouvrir Santé des végétaux",
    healthLoadFailed:
      "Les blocages phytosanitaires n'ont pas pu être vérifiés. Vous pouvez quand même saisir du travail, ou réessayer.",
    missingPassportBanner:
      "Des plantes achetées dans cette plaque n'ont pas encore de passeport phytosanitaire du fournisseur enregistré.",
    openPlantPassports: "Ouvrir Passeports phytosanitaires",
    aboutQuantity: "environ {count}",
    batchCode: "Lot {code}",
    originallySown: "Semé à l'origine : {measure}",
    emptyTray: "Cette plaque est vide.",
    recordingFor: "Saisie datée du {day}",
    whenDoneLabel: "Quand ce travail a-t-il été fait ?",
    recordingForHint:
      "Tout ce que vous enregistrez sur cette plaque porte cette date pendant la prochaine demi-heure, ou jusqu'au retour à aujourd'hui.",
    likelyNextStep: "Prochaine étape probable",
    hideMoreActions: "Masquer les autres actions",
    moreActionsCount: "Plus d'actions ({count})",
    growAndMove: "Culture et déplacements",
    careAndRecords: "Soins et registres",
    traceBatch: "Suivre ce lot",
    printLabel: "Imprimer l'étiquette",
    costMissingPlants:
      "Personne n'a encore indiqué combien ont coûté les plantes de ce lot.",
    costMissingSeed:
      "Personne n'a encore indiqué combien ont coûté les graines de ce lot.",
    addWhatItCost: "Indiquer le coût",
    recentActivity: "Activité récente",
    seeAllCount: "Tout voir ({count})",
    siteScanError:
      "{name} est un site entier. Scannez une tablette ou une planche à l'intérieur.",
    alreadyOnPlace: "{code} est déjà dans {place}.",
    notFound: "Aucune plaque ni aucun pot ne porte l'étiquette {label}.",
    movedToDone: "{code} déplacée vers {place}",
    germinatedDone: "{code} a levé",
    readyDone: "{code} marquée prête",
    undoHistoryConfirm:
      "Revenir sur « {description} » ? Touchez OK pour confirmer. L'entrée reste dans l'historique, marquée comme annulée.",
    undoDescription: "Annuler : {entry}",
    undoQueued: "Annulé, et enregistré sur cet appareil pour l'instant.",
  },
  stepper: {
    howMany: "Combien",
    invalidRange: "Saisissez un nombre entier entre {min} et {max}.",
    typeInstead: "Saisir un nombre au clavier",
  },
  batchChoice: {
    whichPlants: "Quelles plantes ?",
  },
  germinate: {
    title: "Levé",
    prompt:
      "Combien ont levé ? Comptez-les ou donnez votre meilleure estimation. Ce nombre restera affiché sur la plaque jusqu'au comptage.",
    useGuess:
      "Utiliser environ {estimate} : les semis précédents ont donné {perGram} par gramme",
    roughCheckbox:
      "C'est juste une estimation approximative : redemander le nombre au repiquage",
    saveNumber: "Enregistrer ce nombre",
    notSureYet: "Pas encore sûr",
    doneWithCount: "{code} a levé : {count} {plant} levées",
    doneWithRoughCount: "{code} a levé : environ {count} {plant} levées",
    doneWithoutCount: "{code} a levé",
  },
  lose: {
    title: "Perte",
    uncountedPrompt:
      "Personne n'a encore compté ces plantes. Sont-elles toutes perdues, ou une partie ?",
    allOfThem: "Toutes",
    someOfThem: "Une partie",
    chooseAllOrSome: "Choisissez toutes ou une partie, puis la cause.",
    howMany: "Combien de perdues ?",
    howManyLabel: "Combien sont perdues",
    overMax:
      "Il n'y en a que {max} ici. Saisissez un nombre de 1 à {max}, ou comptez la plaque.",
    why: "Choisissez la raison. La perte est enregistrée aussitôt.",
    plantHealthHint:
      "Si un ravageur ou une maladie semble inhabituel ou pourrait devoir être signalé à l'APHA, notez-le plutôt dans Santé des végétaux, pour que les plantes soient bloquées et le propriétaire averti.",
    openPlantHealthInstead: "Ouvrir plutôt Santé des végétaux",
    doneAll: "Perdu toutes les {plant} ({reason}).{note}",
    doneSome: "Perdu une partie des {plant} ({reason}).{note}",
    doneCount: "Perdu {count} {plant} ({reason}).{note}",
  },
  move: {
    title: "Déplacer",
    confirmInspectorFirst:
      "Confirmez l'instruction de l'inspecteur de l'APHA : qui l'a donnée, quand, et ce qu'il faut faire.",
    holdLead: "Blocage phytosanitaire :",
    holdNotice:
      "{lead} ne déplacez des plantes bloquées que si un inspecteur de l'APHA l'a demandé, par exemple vers une zone d'isolement.",
    inspectorOrderedCheckbox:
      "L'inspecteur phytosanitaire nous a demandé de déplacer ces plantes.",
    inspectorNameLabel: "Nom de l'inspecteur",
    inspectorNamePlaceholder: "p. ex. inspecteur Jones",
    inspectorDateLabel: "Date de l'instruction",
    inspectorNoteLabel: "Ce qui a été demandé",
    inspectorNotePlaceholder: "p. ex. déplacer vers la travée d'isolement",
    scanLabel: "Scannez l'étiquette de l'emplacement",
    placeCodePlaceholder: "Code d'emplacement",
    moveHereButton: "Déplacer ici",
    placesLoadFailed:
      "Les emplacements n'ont pas pu être chargés. Veuillez réessayer dans un instant.",
    placesFromDevice:
      "Les emplacements n'ont pas pu être actualisés, voici donc les derniers enregistrés sur cet appareil.",
    inspectorPendingHint:
      "Cochez la case ci-dessus et saisissez le nom de l'inspecteur, la date et l'instruction avant de déplacer ces plantes.",
    useCamera: "Utiliser la caméra",
    orChoose: "Ou choisissez :",
    notAPlace: "Ce n'est pas l'étiquette d'un emplacement.",
    done: "{code} déplacée vers {place}",
  },
  moveMany: {
    heading: "Déplacer des plaques",
    placesLoadFailed:
      "Les emplacements n'ont pas pu être chargés. Veuillez réessayer dans un instant.",
    loadingPlaces: "Chargement des emplacements…",
    noPlacesOwner:
      "Vous n'avez pas encore ajouté d'emplacements pour les plaques. Ajoutez d'abord une serre, une tablette ou une planche dans Emplacements, puis revenez déplacer les plaques.",
    noPlacesStaff:
      "Il n'y a pas encore d'emplacements pour les plaques. Demandez au propriétaire d'ajouter d'abord une serre, une tablette ou une planche dans Emplacements.",
    fromDeviceNotice:
      "Hortiplanner n'est pas joignable, voici donc les emplacements enregistrés sur cet appareil.",
    goingTo: "Destination",
    choosePlaceholder: "Choisir ou scanner l'étiquette de l'emplacement…",
    scanEachTray: "Scannez chaque plaque allant vers {place}",
    scanPlaceOrTray: "Scanner une étiquette d'emplacement ou de plaque",
    trayOrPlacePlaceholder: "Code de plaque ou d'emplacement",
    scanLabel: "Scanner une étiquette",
    moveIt: "Déplacer",
    choosePlaceFirst: "Choisissez ou scannez d'abord la destination.",
    couldntCheck:
      "{label} n'a pas pu être vérifié. Veuillez réessayer dans un instant.",
    noTrayLabel:
      "Aucune plaque ne porte l'étiquette {code}. Le code est sur l'étiquette et ressemble à C000015.",
    alreadyAt: "{code} est déjà dans {place}.",
    movedToSummary: {
      one: "{count} plaque déplacée vers {place}",
      other: "{count} plaques déplacées vers {place}",
    },
    movedSummary: {
      one: "{count} plaque déplacée",
      other: "{count} plaques déplacées",
    },
    movedCountToSentence: {
      one: "{count} plaque déplacée vers {place}.",
      other: "{count} plaques déplacées vers {place}.",
    },
    movedCountSentence: {
      one: "{count} plaque déplacée.",
      other: "{count} plaques déplacées.",
    },
    queuedItem: "Vers {place} · enregistré sur cet appareil pour l'instant",
    movedItem: "Déplacée vers {place}",
    undoDescription: "Annulation du déplacement de {code} vers {place}",
    undidMove: "Déplacement de {code} vers {place} annulé.",
    finishedMoving: "Terminer les déplacements",
  },
  count: {
    title: "Compter",
    uncountedMeasured:
      "{measure} ont été semées et personne n'a encore compté ce qui a levé. Combien y en a-t-il maintenant ?",
    uncountedUnknown:
      "Personne n'a encore compté ces plantes. Combien y en a-t-il maintenant ?",
    howMany: "Combien y en a-t-il ?",
    enterHowManyHint:
      "Indiquez le nombre. Si rien n'a levé, utilisez plutôt Perte puis « Toutes ».",
    done: "Compté {count} {plant}",
  },
  note: {
    title: "Note",
    fieldLabel: "Note",
    privacyHint:
      "Les notes sont conservées durablement. N'y inscrivez aucun nom ni coordonnées de personne.",
    done: "Note ajoutée à {code}",
  },
  treat: {
    title: "Traité",
    onlyBeforeHoldError:
      "Seuls les traitements faits avant le début du blocage phytosanitaire peuvent être saisis ici.",
    onlyBeforeHoldStatus:
      "Seuls les traitements faits avant le début du blocage phytosanitaire peuvent être enregistrés ici.",
    confirmInspectorError:
      "Confirmez l'instruction de l'inspecteur de l'APHA, ou changez la date pour saisir un traitement fait avant le blocage.",
    staffHoldNotice:
      "{lead} seuls les traitements faits avant le début du blocage peuvent être ajoutés ici. Demandez au propriétaire de saisir un traitement ordonné par un inspecteur de l'APHA.",
    whenAppliedLabel: "Quand ce traitement a-t-il été fait ?",
    heldOnStartDay:
      "Cette plaque a été mise sous blocage phytosanitaire dès son premier jour, aucun traitement antérieur ne peut donc être saisi.",
    datedBeforeHoldOk:
      "Ce traitement date d'avant le début du blocage phytosanitaire, il peut donc être saisi normalement.",
    ownerHoldNotice:
      "{lead} ne traitez des plantes bloquées que si un inspecteur de l'APHA l'a demandé. Pour noter un traitement fait avant le blocage, changez la date ci-dessous.",
    inspectorOrderedCheckbox:
      "L'inspecteur phytosanitaire nous a demandé de faire ce traitement.",
    inspectorNotePlaceholder: "p. ex. pulvériser selon l'avis de l'APHA",
    inspectorPendingHint:
      "Cochez la case ci-dessus et saisissez le nom de l'inspecteur, la date et l'instruction avant d'enregistrer ce traitement.",
    productLabel: "Produit",
    productsUsedAria: "Produits déjà utilisés",
    mappNumberLabel: "Numéro MAPP (facultatif)",
    mappNumberPlaceholder: "p. ex. MAPP 19999",
    doseLabel: "Dose",
    dosesUsedAria: "Doses déjà utilisées",
    areaLabel: "Surface traitée",
    plantsRecordedAutomatically:
      "Les plantes de cette plaque sont notées automatiquement.",
    areasUsedAria: "Zones déjà utilisées",
    done: "{code} traitée avec {product}",
  },
  sell: {
    title: "Vendu",
    noneForSale: "Aucun lot de ce contenant n'est destiné à la vente.",
    notCountedPrompt:
      "Cette plaque n'a pas encore été comptée : comptez-la avant d'enregistrer une vente.",
    countThisTray: "Compter cette plaque",
    howManySold: "Combien ont été vendues depuis cette plaque ?",
    priceEachLabel: "Prix unitaire (£)",
    priceProblem: "Indiquez le prix en livres et pence, par exemple 4.50.",
    noPotSizeHelp:
      "Cette plaque n'a pas de taille de pot, donc aucun tarif catalogue à proposer. Indiquez le prix de vente unitaire ou laissez vide si vous ne le savez pas.",
    offlinePriceHelp:
      "La liste des plantes n'a pas pu être lue. Indiquez le prix de vente de chacune, ou laissez vide si vous ne savez pas.",
    noListedPriceHelp:
      "Aucun prix catalogue n'est défini pour cette taille de pot. Indiquez le prix unitaire ou laissez vide si vous ne le savez pas.",
    listedPriceHelp:
      "Voici le prix catalogue pour {potSize}. Modifiez-le si elles ont été vendues à un autre tarif.",
    whoBoughtLegend: "Qui les a achetées ?",
    buyerGarden: "Une personne qui achète sur place pour son jardin",
    buyerBusiness:
      "Une entreprise, ou une commande en ligne, par téléphone ou par courrier",
    businessPassportNote:
      "Les plantes vendues à un paysagiste, un jardinier, un magasin, une commune ou une association, ou commandées en ligne, par téléphone ou par courrier, ont besoin d'un passeport phytosanitaire britannique avant de partir, même si vous les livrez vous-même.",
    ownerMoneyNote:
      "Cela retire les plantes de la plaque. La recette de caisse du jour se saisit toujours dans Finances.",
    continueToPassportButton: "Continuer vers le passeport phytosanitaire",
    recordSaleButton: "Enregistrer la vente",
    waitingDescription: "Vendu {what} de {code}",
    done: "Vente de {what} enregistrée.{note}",
  },
  plantHealth: {
    title: "Contrôle phytosanitaire",
    theOwner: "le propriétaire",
    callSheetTray: "Plaque : {tray}",
    callSheetPlants: "Plantes : {plants}",
    callSheetEmpty: "Vide",
    callSheetFindings: "Ce qui a été vu : {findings}",
    callSheetRelated: "Plaques liées bloquées : {trays}",
    callSheetOnward: "Plantes déjà envoyées à : {recipients}",
    callSheetRecipientItem: "{recipient} ({quantity} le {day}, {reference})",
    aphaWhoRequired: "Indiquez qui a contacté l'APHA.",
    aphaSaved:
      "Les informations du signalement à l'APHA sont enregistrées. Le blocage reste en place jusqu'à sa levée.",
    aphaAlreadySaved:
      "Ce signalement était déjà enregistré, sans vos dernières modifications. Pour les ajouter, notez une autre mise à jour.",
    aphaHoldChanged:
      "Le blocage de cette plaque a changé. Revenez en arrière et vérifiez la plaque avant de noter l'appel à l'APHA.",
    aphaSaveFailed:
      "Le signalement à l'APHA n'a pas pu être enregistré. Vérifiez la date et la personne qui a appelé.",
    mistakeFindingsRequired:
      "Expliquez pourquoi ce blocage a été saisi par erreur.",
    holdStepsHeading: "Étapes du blocage phytosanitaire",
    heldBecauseOrigin:
      "Cette plaque est bloquée à cause d'un problème soupçonné, noté sur {code}.",
    openTrayButton: "Ouvrir {code}",
    step1Heading: "1. Gardez ces plantes à part",
    step1Body:
      "Gardez les plantes isolées. Ne les déplacez pas, ne les vendez pas, ne les rempotez pas et ne les traitez pas sans instruction d'un inspecteur de l'APHA.",
    whatWasSeenLabel: "Ce qui a été vu :",
    relatedTraysHeading: "Plaques bloquées ensemble ({count}) :",
    holdStartedHere: " (le blocage a commencé ici)",
    alreadySentHeading: "Déjà envoyé à des clients depuis ces lots :",
    onwardRecipientLine: {
      one: "{day} · {recipient} · {count} plante ({reference})",
      other: "{day} · {recipient} · {count} plantes ({reference})",
    },
    billedTo: "Facturé à {name}.",
    step2Heading: "2. Prévenez {owner}",
    step2OwnerBody:
      "Assurez-vous que tout le monde à la pépinière sait que ces plaques sont bloquées et ne doivent pas être déplacées, rempotées, traitées ou vendues.",
    step2StaffBody:
      "Prévenez tout de suite {owner} pour vérifier les plantes, appeler l'APHA et suivre les instructions de l'inspecteur.",
    step3Heading: "3. Signalez-le à l'APHA",
    step3Body:
      "Appelez tout de suite le service phytosanitaire de l'APHA au {phone} (Angleterre et pays de Galles) si vous soupçonnez un ravageur ou une maladie à déclaration obligatoire.",
    aphaGuidanceShort: "Guide de signalement de l'APHA",
    callNotesCopied: "Notes d'appel copiées",
    copyCallNotes: "Copier les notes d'appel",
    printButton: "Imprimer",
    aphaReportedLead: "Signalé à l'APHA",
    aphaReported: "{lead} le {day} par {by}.",
    aphaReportedWithRef: "{lead} le {day} par {by}. Référence : {reference}.",
    noAphaReportYet: "Aucun appel à l'APHA n'est encore noté pour ce blocage.",
    recordAnotherAphaUpdate: "Noter une autre nouvelle de l'APHA",
    recordAphaContacted: "Noter que l'APHA a été contactée",
    aphaFormHeading: "Noter le signalement à l'APHA",
    aphaWhoLabel: "Qui a contacté l'APHA",
    aphaWhoPlaceholder: "p. ex. Sam Fielding",
    aphaDateLabel: "Date du signalement",
    aphaReferenceLabel: "Référence de l'APHA (facultatif)",
    aphaReferencePlaceholder: "Référence du dossier ou de l'appel",
    aphaNotesLabel: "Ce qu'a dit l'APHA (facultatif)",
    saveAphaReportButton: "Enregistrer le signalement",
    step4Heading: "4. Ce qu'a dit l'inspecteur",
    step4OwnerOrigin:
      "Utilisez le formulaire ci-dessous quand l'inspecteur a levé le blocage, ou pour indiquer qu'il a été saisi par erreur. Si l'inspecteur vous demande de déplacer ou de traiter ces plantes pendant le blocage, ouvrez « Déplacer » ou « Traité » sur cette plaque.",
    step4FromOrigin:
      "Seul le propriétaire peut lever ce blocage, depuis {code}.",
    step4Staff:
      "Il faut que l'APHA ait libéré les plantes ou confirmé une erreur, et seule cette personne peut alors mettre fin au blocage : {owner}.",
    whatFoundLegend: "Qu'avez-vous observé ?",
    clearOption: "Aucun problème phytosanitaire constaté.",
    minorOption:
      "J'ai observé un problème mineur, comme des pucerons ou de l'oïdium, sans obligation de signalement.",
    suspectedOption:
      "Je suspecte un ravageur ou une maladie à déclaration obligatoire.",
    releasedOption: "L'inspecteur phytosanitaire a levé le blocage.",
    mistakeOption: "Ce blocage a été saisi par erreur (fausse alerte).",
    suspectedGuidance:
      "Gardez les plantes isolées. Ne les déplacez pas, ne les vendez pas et ne les traitez pas sans instructions de l'APHA. Signalez tout de suite ce que vous avez trouvé à l'APHA au 0300 1000 313.",
    suspectedNoticeStaff:
      "Gardez les plantes isolées. Ne les déplacez pas, ne les vendez pas et ne les traitez pas. Prévenez tout de suite {owner} pour inspecter les plantes et les signaler à l'APHA au 0300 1000 313.",
    mistakeCaution:
      "À n'utiliser que si le blocage a été posé par erreur, par exemple sur la mauvaise plaque ou pour une brûlure évidente due au gel ou au vent. Votre explication reste pour toujours dans le registre phytosanitaire.",
    aphaGuidanceLink: "Consulter les consignes de signalement APHA",
    holdStaysNotice:
      "Le blocage reste actif tant que l'inspecteur ne l'a pas levé et que le propriétaire n'a pas enregistré la levée.",
    mistakeLabel: "Pourquoi ce blocage a-t-il été saisi par erreur ?",
    clearedPrompt: "Qui a levé le blocage, et qu'a-t-il indiqué ?",
    sawPrompt: "Qu'avez-vous vu ?",
    saveHold: "Enregistrer et bloquer les plantes",
    submitMistake: "Mettre fin au blocage saisi par erreur",
    saveClearance: "Enregistrer la levée",
    saveExamination: "Enregistrer le contrôle",
    findingsRequired:
      "Veuillez noter vos observations ou qui a levé le blocage.",
    savedSuspected:
      "L'examen est enregistré et les plantes sont bloquées. Signalez-le à l'APHA au 0300 1000 313.",
    savedSuspectedStaff:
      "Le contrôle est enregistré et les plantes sont bloquées. Prévenez tout de suite {owner}.",
    savedMinor: "Le contrôle et le problème constaté sont enregistrés.",
    savedMistake:
      "Le blocage saisi par erreur a pris fin. Le motif est gardé dans le registre phytosanitaire.",
    savedReleased:
      "L'accord est enregistré et le blocage de cette plaque est terminé.",
    savedClear: "Le contrôle est enregistré.",
    holdChanged:
      "Le blocage de cette plaque a changé. Revenez en arrière et vérifiez le dernier contrôle avant de le lever.",
    saveFailed:
      "L'examen n'a pas pu être enregistré. Veuillez vérifier vos notes et réessayer.",
    offline:
      "Pas de connexion. Gardez cette page ouverte et réessayez quand il y aura du réseau.",
  },
  passportCard: {
    missing: "manquant",
    botanicalName: "Nom botanique",
    traceabilityCode: "Code de traçabilité",
    origin: "Origine",
    legend:
      "A est le nom botanique, B notre numéro d'enregistrement, C notre code de lot et D le pays où les plantes ont été cultivées. E reste vide.",
  },
  production: {
    heading: "Plaques et actions groupées",
    treatmentHeading: "Saisir un traitement",
    loadingTrays: "Chargement des plaques et du travail groupé…",
    loadFailed:
      "Ce qui est en culture n'a pas pu être chargé. Veuillez réessayer dans un instant.",
    backToProduction: "Retour à Production",
    backToRecordWork: "Retour à Saisir un travail",
    backToPlace: "Retour à {place}",
    thePlace: "l'emplacement",
    startNewBatch: "Commencer un nouveau lot",
    stopChoosing: "Arrêter la sélection",
    chooseSeveral: "En sélectionner plusieurs",
    chooseAllShown: "Tout sélectionner ({count})",
    undoWorkOn: "Annuler le travail sur {code}",
    undidBulkAll: {
      one: "Ce travail a été annulé sur {count} plaque.",
      other: "Ce travail a été annulé sur les {count} plaques.",
    },
    someCouldntUndo: "Certains n'ont pas pu être annulés.",
    undoLeftSummary: {
      one: "{reason} Il reste {count} plaque à annuler.",
      other: "{reason} Il reste {count} plaques à annuler.",
    },
    undidBulkPartial: {
      one: "Travail annulé sur {count} plaque.",
      other: "Travail annulé sur {count} plaques.",
    },
    undoBulkButton: {
      one: "Annuler sur {count} plaque",
      other: "Annuler sur les {count} plaques",
    },
    placesLoadProblem:
      "Les emplacements n'ont pas pu être chargés ; il peut manquer des éléments dans l'emplacement choisi. Veuillez réessayer.",
    unavailablePlace:
      "Cet emplacement n'est plus utilisé ; tous les emplacements sont affichés.",
    treatmentHint:
      "Scannez une étiquette de plaque ou de tablette, choisissez une tablette ci-dessous ou sélectionnez des plaques dans la liste, puis indiquez ce que vous avez utilisé.",
    treatmentScanLabel: "Scanner une étiquette de plaque ou de tablette",
    treatmentScanPlaceholder: "Code de plaque ou d'emplacement",
    treatmentScanAdd: "Ajouter à la sélection",
    treatmentByPlaceHeading: "Ou choisir par tablette ou emplacement",
    treatmentPlaceChip: "{place} ({count})",
    treatmentShowAllPlaces: "Afficher les {count} emplacements",
    treatmentShowFewerPlaces: "Afficher moins d'emplacements",
    treatmentAddedTray: "{code} ajoutée.",
    treatmentTrayAlreadyChosen: "{code} est déjà sélectionnée.",
    treatmentTrayNotFound: "Aucune plaque active ne porte l'étiquette {code}.",
    treatmentAddedPlace: {
      one: "{count} plaque ajoutée dans {place}.",
      other: "{count} plaques ajoutées dans {place}.",
    },
    treatmentPlaceAlreadyChosen: {
      one: "{count} plaque dans {place} est déjà sélectionnée.",
      other: "Les {count} plaques dans {place} sont déjà sélectionnées.",
    },
    treatmentPlaceEmpty: "Il n'y a aucune plaque active dans {place}.",
    treatmentPlaceNotFound: "Aucun emplacement ne porte l'étiquette {code}.",
    choosingHint:
      "Touchez ou cliquez sur les plaques à sélectionner, puis choisissez ci-dessous l'action à appliquer.",
    findTrayLabel: "Chercher une plaque",
    findTrayPlaceholder: "Plante, étiquette ou lot",
    orderTraysLabel: "Trier les plaques",
    sortOldest: "Au stade depuis le plus longtemps",
    sortNewest: "Au stade depuis peu",
    sortPlant: "Plante de A à Z",
    sortMost: "Le plus de plantes",
    traysNoun: "plaques",
    stageGroupAria: "Stade",
    allStages: "Tous",
    findLabel: "Rechercher",
    findPlaceholder: "Plante, étiquette ou lot",
    placeLabel: "Emplacement",
    allPlaces: "Tout lieu",
    here: "Ici",
    supplierLabel: "Fournisseur",
    allSuppliers: "Tout fournisseur",
    purposeLabel: "Usage",
    allPurposes: "Tous les usages",
    emptyNothingGrowing:
      "Rien n'est encore en culture. Démarrez un nouveau lot pour le voir ici.",
    emptyNoMatch: "Rien ne correspond.",
    tableCaption: "Tout ce qui est en culture",
    columns: {
      label: "Étiquette",
      plant: "Plante",
      plants: "Plantes",
      stage: "Stade",
      purpose: "Usage",
      days: "Jours",
      place: "Emplacement",
      pot: "Pot",
      supplier: "Fournisseur",
    },
  },
  photos: {
    kinds: {
      Growing: "Les plants",
      Packet: "Sachet de graines",
      Label: "Étiquette",
      Packaging: "Emballage",
    },
    day: "Jour {day}",
    photoFallback: "Photo",
    thisBatch: "ce lot",
    loadFailed: "Les photos de ce lot n'ont pas pu être chargées.",
    signedOutSave:
      "Votre session est fermée. Reconnectez-vous pour réessayer d'enregistrer cette photo.",
    smallerFile: "Choisissez une photo JPEG, PNG ou WebP plus petite.",
    saveOfflineKeepOpen:
      "Cette photo n'a pas pu être enregistrée. Laissez Hortiplanner ouvert et réessayez quand il y aura du réseau.",
    saveRetry: "Cette photo n'a pas pu être enregistrée. Veuillez réessayer.",
    readFailed:
      "Cette photo n'a pas pu être lue. Reprenez-la ou choisissez une photo JPEG, PNG ou WebP.",
    discardPhoto: "Abandonner la photo",
    stripAria: "Photos de ce lot",
    dialogAria: "Photo",
    addLegend: "Ajouter une photo",
    saving: "Enregistrement de la photo…",
    saveFailed: "Cette photo n'a pas pu être enregistrée.",
    saveOffline:
      "Cette photo n'a pas pu être enregistrée. Vérifiez la connexion.",
    removeConfirm: "Supprimer cette photo ? Elle ne pourra pas être récupérée.",
    removeButton: "Supprimer cette photo",
    removeFailed: "Cette photo n'a pas pu être supprimée.",
    removeOffline:
      "Cette photo n'a pas pu être supprimée. Vérifiez la connexion.",
    pending: {
      Growing: "Cette photo des plantes n'est pas encore enregistrée.",
      Packet: "Cette photo du sachet de graines n'est pas encore enregistrée.",
      Label: "Cette photo de l'étiquette n'est pas encore enregistrée.",
      Packaging: "Cette photo de l'emballage n'est pas encore enregistrée.",
    },
  },
} as const;
