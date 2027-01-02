export const compliance = {
  countries: {
    grownInNetherlands: "Cultivé aux Pays-Bas",
    grownIn: "Pays de culture : {country}",
  },
  inspection: {
    overallReady: "Les vérifications d'Hortiplanner sont bonnes",
    thingsToLookAt: {
      one: "{count} point à regarder",
      other: "{count} points à regarder",
    },
    status: {
      pass: "RAS",
      warn: "À vérifier de préférence",
      fail: "Action nécessaire",
    },
    basis: {
      law: "La loi",
      suggestion: "Notre suggestion",
      goodPractice: "Bonne pratique",
    },
    where: {
      nursery: "Coordonnées de la pépinière",
      plants: "Plantes",
      seedStock: "Réserve de graines",
      lifecycles: "Production",
      purchases: "Factures fournisseur",
      consignments: "Expéditions",
      register: "Examens",
      fallback: "Ouvrir la section",
    },
    deliveryKind: {
      test: "E-mail d'essai",
      inspectionReadiness: "Liste de contrôle d'inspection",
      alertDigest: "Récapitulatif des alertes",
      plantHealthHold: "Alerte de blocage phytosanitaire",
    },
    loadError:
      "La préparation à l'inspection n'a pas pu être vérifiée. Veuillez réessayer dans une minute.",
    emailSettingsError:
      "Les réglages d'e-mail n'ont pas pu être chargés. Veuillez réessayer.",
    noEmails: "Saisissez au moins l'adresse e-mail d'un collègue.",
    sendError:
      "La liste de contrôle n'a pas pu être envoyée. Vérifiez vos réglages d'e-mail et réessayez.",
    sentNotice: "Liste de contrôle envoyée à {recipients} ({sentAt}).",
    heading: "Préparation à l'inspection",
    helpTopic: "Préparation à l'inspection APHA",
    emailChecklist: "Envoyer cette liste par e-mail",
    composerHeading: "Envoyer la liste avant inspection",
    composerHelpTopic: "Envoi de la liste de contrôle d'inspection",
    checkingMail: "Vérification des réglages d'e-mail…",
    mailDisabled:
      "L'envoi d'e-mails est désactivé sur ce serveur : aucune liste de contrôle ne peut partir d'ici.",
    mailNotConfigured:
      "L'envoi d'e-mails n'est pas encore configuré. Configurez d'abord votre serveur SMTP pour qu'Hortiplanner puisse écrire à vos collègues.",
    setUpEmail: "Configurer l'e-mail dans les Paramètres",
    recipientName: "Nom du destinataire (facultatif)",
    emailAddresses: "Adresses e-mail",
    emailAddressesPlaceholder: "collegue@example.com",
    teamEmailsAria: "Adresses e-mail de l'équipe",
    personalNote: "Note personnelle (facultatif)",
    personalNotePlaceholder:
      "Merci de régler ces points avant la visite de l'APHA.",
    includeOptional:
      "Inclure les points facultatifs de rangement (PDF de factures et soldes de sachets manquants)",
    previewSummary: "Aperçu de l'envoi",
    sendButton: "Envoyer la liste",
    startHealthCheck: "Contrôler la santé des végétaux",
  },
  whereWeStand: {
    title: "Où nous en sommes",
    loadError:
      "Impossible de vérifier où nous en sommes. Veuillez réessayer dans un instant.",
    refresh: "Actualiser",
    scopeNote:
      "Ces vérifications concernent les pépinières d'Angleterre et du pays de Galles.",
    loading: "Vérification de vos données…",
    savedForYear: "Enregistré pour cette année.",
    declSaveError:
      "L'enregistrement n'a pas fonctionné pour le moment. Veuillez réessayer.",
    authorised: "Autorisé",
    nothingConfirmedYet: "Rien de confirmé pour l'instant",
    checkingMail: "Vérification des réglages d'e-mail…",
    sending: "Envoi…",
    previewNeedsDoingLabel: "À faire :",
    blockedMailDisabled: "L'e-mail est désactivé sur ce serveur.",
    blockedMailUnconfigured:
      "Configurez l'envoi d'e-mails dans les Paramètres avant d'envoyer.",
    blockedInvalidEmail: "Corrigez l'adresse e-mail ci-dessus avant d'envoyer.",
    blockedNoEmail: "Saisissez au moins une adresse e-mail ci-dessus.",
    heroClear:
      "Aucune des obligations légales que nous vérifions n'est à faire aujourd'hui. Dernière vérification : {time}.",
    heroActionSub:
      "Dernière vérification : {time}. Ce sont des obligations légales d'après vos données. Les rappels de bonne pratique figurent à part, plus bas.",
    heroClearSub:
      "Cela ne couvre que ce qu'Hortiplanner voit dans vos données et n'est pas un conseil juridique. Voir plus bas « Ce que nous ne vérifions pas ».",
    whyButton: "Pourquoi ?",
    readOfficialRule: "Lire la règle officielle",
    comingUp: "À venir",
    nurseryDetails: "Coordonnées de la pépinière",
    openJobs: "Ouvrir Tâches",
    goodPractice: "Bonne pratique",
    nothingToLookAt: "Rien à regarder",
    toLookAtCount: "{count} à regarder",
    goodPracticeIntro:
      "Ce sont des vérifications utiles et du rangement, jamais comptés avec les obligations légales ci-dessus.",
    goodPracticeClear:
      "Toutes les vérifications de bonne pratique sont à jour.",
    whatYouToldUs: "Ce que vous nous avez dit",
    theNursery: "la pépinière",
    regMissing: "Vous n'avez pas encore saisi de numéro d'enregistrement APHA.",
    authYesUntil:
      "Vous avez indiqué que l'APHA vous autorise à émettre des passeports phytosanitaires britanniques jusqu'au {day}.",
    authYesBare:
      "Vous avez indiqué que l'APHA vous autorise à émettre des passeports phytosanitaires britanniques.",
    authNotConfirmed:
      "Vous n'avez pas encore confirmé l'autorisation de l'APHA d'émettre des passeports phytosanitaires britanniques.",
    updateInNurseryDetails: "Mettre à jour dans Coordonnées de la pépinière",
    confirmedBadge: "Confirmé",
    needsConfirmingBadge: "À confirmer",
    declConfirmedPlain: "Vous avez indiqué le {day} que c'était en place.",
    declConfirmedBy: "Il a été indiqué le {day} que c'était en place ({by}).",
    declConfirmedNote:
      "Vous avez indiqué le {day} que c'était en place : {note}",
    declConfirmedByNote:
      "Il a été indiqué le {day} que c'était en place ({by}) : {note}",
    declNoteAria: "Note pour {title}",
    declNotePlaceholder: "Note facultative (p. ex. nom du contact)",
    confirmAgain: "Confirmer de nouveau",
    confirmForYear: "Confirmer pour cette année",
    pastGaps: "Lacunes passées",
    pastGapsIntro:
      "Les expéditions parties sans passeport phytosanitaire restent ici définitivement, avec ce que vous avez fait.",
    pastGapHeading: "Expédition {number} à {sentTo} (partie le {sentOn})",
    pastGapActionPlain: "Mesure saisie le {date} : {note}",
    pastGapActionBy: "Mesure saisie le {date} par {by} : {note}",
    whatWeDontCheck: "Ce que nous ne vérifions pas",
    whatWeDontCheckSummary:
      "Écosse, Irlande du Nord, certificats d'applicateur, déchets…",
    whatWeDontCheckBody:
      "Hortiplanner vérifie les données phytosanitaires et les factures pour l'Angleterre et le pays de Galles (règles APHA et Defra, TVA britannique). Il ne couvre pas l'Écosse (SASA), l'Irlande du Nord (DAERA), l'exportation de plantes, l'importation directe au-delà du numéro de certificat phytosanitaire, l'enregistrement des utilisateurs professionnels de pesticides, les certificats d'applicateur, le stockage de produits chimiques, les bordereaux de déchets, les licences de prélèvement d'eau, l'assurance responsabilité de l'employeur, l'interdiction des plantes envahissantes, ni les déclarations de TVA ou Making Tax Digital. Rien dans Hortiplanner n'est un conseil juridique.",
    externalRules: {
      scotland: "Santé des végétaux en Écosse (SASA)",
      northernIreland: "Santé des végétaux en Irlande du Nord (DAERA)",
      pesticideUser:
        "S'enregistrer comme utilisateur professionnel de pesticides (GOV.UK)",
      waste: "Gérer les déchets professionnels et leurs bordereaux (GOV.UK)",
      water: "Licences de prélèvement d'eau (GOV.UK)",
      insurance: "Assurance responsabilité de l'employeur (GOV.UK)",
      invasive: "Plantes envahissantes interdites à la vente (GOV.UK)",
      alignment:
        "Alignement phytosanitaire UK/UE prévu le 1er mars 2028 (GOV.UK)",
    },
    inspectorButton: "Un inspecteur est là",
    worryingButton: "J'ai vu quelque chose d'inquiétant",
    inspectorSectionAria: "Outils pour une inspection de l'APHA",
    inspectorIntro:
      "Ouvrez tout document que l'inspecteur demande, ou imprimez votre plan en cas de suspicion de ravageur ou de maladie.",
    traceBatch: "Suivre un lot",
    plantHealthRegister: "Registre phytosanitaire",
    treatmentsList: "Liste des traitements",
    printPestPlan: "Imprimer le plan en cas de suspicion",
    pestPlanHeading: "Plan en cas de suspicion de ravageur ou de maladie",
    pestPlanNurseryLabel: "Pépinière :",
    pestPlanRegLabel: "Enregistrement APHA :",
    notRecorded: "Non renseigné",
    pestPlanStep1Lead: "Ne déplacez plus et ne vendez plus les plantes.",
    pestPlanStep1Body:
      "Mettez tout de suite la plaque en blocage phytosanitaire dans Hortiplanner. Gardez isolées la plaque et celles qui y sont liées.",
    pestPlanStep2:
      "Ne les traitez pas et ne les détruisez pas sans instructions de l'APHA.",
    pestPlanStep3Lead: "Prévenez l'APHA sans attendre",
    pestPlanStep4Lead: "Vérifiez où sont les plantes liées et qui en a reçu",
    worryingSectionAria: "Suspicion de ravageur ou de maladie",
    activeHoldsHeading: "Blocages phytosanitaires en cours",
    openHoldSteps: "Voir les étapes du blocage",
    aphaGuidance: "Guide de signalement de l'APHA",
    theLaw: "La loi",
    ourSuggestion: "Notre suggestion",
    theseEmailAddressesDoNotLook:
      "Ces adresses e-mail semblent incorrectes : {invalid}.",
    eGSam: "p. ex. Sam",
    quickPick: "Choix rapide :",
    hi: "Bonjour {recipientName},",
    hello: "Bonjour,",
    note: "Note : {note}",
    legalChecks: {
      one: "{count} vérification légale.",
      other: "{count} vérifications légales.",
    },
    n1ThingNeedsDoingToday: "1 chose à faire aujourd'hui",
    thingsNeedDoingToday: "{count} choses à faire aujourd'hui",
    youToldUsHasAphaRegistration:
      "Vous avez indiqué que {nurseryName} a le numéro d'enregistrement APHA {registrationNumber}.",
    records: {
      one: "{count} entrée",
      other: "{count} entrées",
    },
    onOrViaTheDefraPlant:
      "{reportToAphaStraight} : {n03001000313} ou par le Defra Plant Health Portal.",
    recordWhoContactedAphaAndAny:
      "Notez sur l'écran Santé des végétaux de la plaque qui a contacté l'APHA et le numéro de référence.",
    usingTraceABatchAndThe:
      "{checkWhereRelatedPla} avec Suivre un lot et la fiche de blocage.",
    ifYouSuspectANotifiableOr:
      "Si vous soupçonnez un ravageur ou une maladie de quarantaine ou à déclaration obligatoire (grave, que la loi vous oblige à signaler), gardez les plantes isolées.",
    doNotMoveSellOrTreat:
      "Ne les déplacez pas, ne les vendez pas et ne les traitez pas sans instructions de l'APHA.",
    contactAphaOn: "Appelez l'APHA au {n03001000313}.",
  },
  register: {
    helpTopic: "le registre phytosanitaire",
    helpText:
      "Voici le registre phytosanitaire de la pépinière pour les inspections de l'APHA en Angleterre et au pays de Galles. Il réunit les passeports émis, les passeports reçus et les examens saisis, conservés au moins trois ans.",
    printShort: "Imprimer",
    printWideSuffix: "le registre",
    loadError:
      "Le registre n'a pas pu être récupéré. Veuillez réessayer dans une minute.",
    dateOrderError: "Le premier jour ne peut pas être après le dernier.",
    loading: "Chargement du registre phytosanitaire…",
    activeGrowthConfirmed: "{rule} La croissance active a été confirmée.",
    operatorAria: "Enregistrement d'opérateur",
    operatorKicker: "Opérateur professionnel (APHA)",
    operatorHelpTopic: "Enregistrement d'opérateur APHA",
    regNumberNotRecorded: "Numéro d'enregistrement non saisi",
    status: {
      regMissing: "Numéro d'enregistrement manquant",
      authUnconfirmed: "Autorisation non confirmée",
      renewalNotRecorded: "Date de renouvellement non saisie",
      renewalOverdue: "Renouvellement d'agrément en retard",
      renewalDueSoon: "Renouvellement proche",
      authorised: "Autorisation saisie",
    },
    presets: {
      threeYears: "3 dernières années",
      thisYear: "Cette année",
      ninetyDays: "90 derniers jours",
    },
    operatorSentences: {
      theNursery: "La pépinière",
      registered:
        "Vous avez indiqué que {who} est enregistré comme opérateur professionnel phytosanitaire sous le numéro {number}.",
      regMissing:
        "Le numéro d'enregistrement phytosanitaire de {who} n'est pas encore saisi. Ajoutez-le dans Paramètres, Coordonnées de la pépinière.",
      authUnconfirmed:
        "Vous n'avez pas encore confirmé l'autorisation de l'APHA d'émettre des passeports phytosanitaires britanniques. Confirmez-la dans Paramètres, Coordonnées de la pépinière une fois l'autorisation obtenue.",
      renewsOn:
        "Vous avez indiqué que l'autorisation d'émettre des passeports se renouvelle le {day}.",
      renewalMissing:
        "La date de renouvellement de l'autorisation d'émettre des passeports n'est pas encore saisie. Ajoutez-la dans Paramètres, Coordonnées de la pépinière.",
    },
    examinationKind: {
      passport: "Avant d'émettre un passeport",
      holdPlaced: "Blocage phytosanitaire",
      holdCleared: "Blocage phytosanitaire levé",
      holdMistake: "Blocage saisi par erreur",
      aphaReported: "Signalé à l'APHA",
      healthCheck: "Contrôle phytosanitaire",
    },
    spanSentence:
      "Ceci montre ce qui a été émis, reçu et examiné du {from} au {to}. Les passeports émis et reçus doivent être conservés trois ans, ce qui est la période affichée si vous ne changez pas les dates.",
    receivedStatus: {
      Held: "Conservé au dossier",
      UsedUp: "Épuisé",
      NoLongerValid: "Plus valable",
    },
    counts: {
      passports: {
        zero: "aucun passeport",
        one: "{count} passeport",
        other: "{count} passeports",
      },
      passportsInDates: {
        zero: "aucun passeport à ces dates",
        one: "{count} passeport à ces dates",
        other: "{count} passeports à ces dates",
      },
      examinations: {
        zero: "aucun examen",
        one: "{count} examen",
        other: "{count} examens",
      },
      examinationsInDates: {
        zero: "aucun examen à ces dates",
        one: "{count} examen à ces dates",
        other: "{count} examens à ces dates",
      },
      certificates: {
        zero: "aucun certificat",
        one: "{count} certificat",
        other: "{count} certificats",
      },
    },
    quickDateRangesAria: "Périodes rapides",
    traceBatch: "Suivre un lot",
    treatmentsList: "Liste des traitements",
    hideDates: "Masquer les dates",
    chooseOtherDates: "Choisir d'autres dates",
    from: "Du",
    to: "Au",
    showDates: "Afficher ces dates",
    summaryAria: "Résumé du registre",
    passportsIssued: "Passeports émis",
    passportsReceived: "Passeports reçus",
    examinations: "Examens",
    issuedHelpTopic: "passeports phytosanitaires émis",
    receivedHelpTopic: "passeports phytosanitaires reçus",
    downloadCsv: "Télécharger en tableur (CSV)",
    noIssuedTitle: "Aucun passeport n'a été émis à ces dates.",
    noIssuedBody:
      "Les passeports émis pour une plaque ou une expédition apparaîtront ici.",
    openConsignments: "Ouvrir Expéditions",
    issuedCardHead: "{qty} pour {to}",
    notUsedBadge: "Non utilisé",
    markedNotUsedPlain: "Marqué non utilisé le {day} : {reason}",
    markedNotUsedBy: "Marqué non utilisé le {day} par {by} : {reason}",
    notUsedShort: "Non utilisé ({day}) : {reason}",
    sentDay: "Envoyé {day}",
    consignmentPackage: "Expédition {consignment}, colis {pack}",
    examinedBy: "Examiné {at} par {by} : {findings}",
    boughtFromPlain: "Acheté chez {supplier}",
    boughtFromWithCodes: "Acheté à {supplier}, passeport {codes}",
    passportCodes: "Passeport {codes}",
    traceBatchCode: "Suivre le lot {code}",
    inSeedStore: "Dans la Réserve de graines",
    seedStore: "Réserve de graines",
    noReceivedTitle: "Aucun passeport n'a été reçu à ces dates.",
    noReceivedBody:
      "Saisissez le passeport phytosanitaire du fournisseur sur une plaque ou dans la Réserve de graines à l'arrivée de plantes achetées ou de graines réglementées.",
    receivedCardHead: "De {supplier}",
    receivedStatusBy: "{status}. Saisi par {by}.",
    recordedBy: "Saisi par {by}",
    registrationNumber: "Enregistrement {number}",
    phytoHeading: "Certificats phytosanitaires (importations directes)",
    phytoNote:
      "Certificats phytosanitaires d'importation directe, conservés avec les passeports reçus pour les inspections de l'APHA. Ce sont des certificats, pas des passeports phytosanitaires britanniques.",
    phytoCardHead: "Certificat phytosanitaire {number}",
    phytoFromOrigin: "De {supplier} · Origine {origin}",
    phytoOrigin: "Origine {origin}",
    holdsLabel: "Blocages phytosanitaires",
    holdsHelpTopic: "blocages phytosanitaires",
    noExamsTitle: "Aucun examen n'a été saisi à ces dates.",
    noExamsBody:
      "Vous pouvez contrôler toute une tablette ou une zone de culture, ou saisir un examen sur la page d'une plaque.",
    examCardHeadTray: "{at}, plaque {code}",
    by: "Par {examinedBy}",
    batchesInTheTray: "{kind}. Lots de la plaque : {batchCodes}.",
  },
  treatments: {
    title: "Liste des traitements",
    helpTopic: "registres de produits phytopharmaceutiques",
    helpText:
      "Au Royaume-Uni, les registres de produits phytopharmaceutiques doivent être conservés au moins trois ans (règlement 1107/2009, article 67). Les plantes de chaque plaque traitée sont enregistrées automatiquement. Hortiplanner ne vérifie ni l'autorisation des produits, ni les certificats d'applicateur, ni le stockage des produits chimiques.",
    loadError:
      "Les traitements n'ont pas pu être chargés. Veuillez réessayer dans un instant.",
    print: "Imprimer",
    loading: "Chargement des traitements…",
    showing: {
      zero: "Aucun traitement.",
      one: "{count} traitement.",
      other: "{count} traitements.",
    },
    empty: "Aucun traitement n'a été saisi à ces dates.",
    noCropRecorded: "Aucune culture saisie",
    dose: "Dose : {dose}",
    area: "Zone : {area}",
    mapp: "MAPP : {mapp}",
    inspectorInstruction: "Instruction de l'inspecteur : {summary}",
    columns: {
      dateAndTime: "Date et heure",
      tray: "Plaque",
      crop: "Culture",
      product: "Produit",
      mappNumber: "Numéro MAPP",
      dose: "Dose",
      areaTreated: "Surface traitée",
      recordedBy: "Saisi par",
      inspectorInstruction: "Instruction de l'inspecteur",
    },
    hideTheDates: "Masquer les dates",
    from: "Du",
    to: "Au",
  },
  consignments: {
    title: "Expéditions",
    helpTopic: "expéditions",
    helpText:
      "Une expédition est un ensemble de plantes qui partent ensemble, dans un ou plusieurs colis. Un colis destiné à une entreprise, ou commandé en ligne, par téléphone ou par courrier, reçoit un passeport phytosanitaire couvrant tout son contenu.",
    sendPlants: "Expédier des plantes",
    loadError:
      "Les expéditions n'ont pas pu être chargées. Veuillez réessayer dans un instant.",
    loading: "Chargement des expéditions…",
    crumbDetail: "Expédition {number}",
    crumbNew: "Nouvelle expédition",
    kinds: {
      TradeSale: {
        label: "À une entreprise",
        why: "Les plantes envoyées à une autre entreprise ont besoin d'un passeport phytosanitaire britannique.",
      },
      DistanceSale: {
        label: "Commande en ligne, par téléphone ou par courrier",
        why: "Les plantes vendues en ligne, par téléphone ou par courrier ont besoin d'un passeport phytosanitaire britannique, même si vous les livrez vous-même à un particulier.",
      },
      InPerson: {
        label: "À un particulier sur place",
        why: "Les plantes vendues sur place à un particulier n'ont pas besoin de passeport. Un paysagiste, un jardinier, un magasin, une mairie ou une association compte comme une entreprise, même s'il vient les chercher.",
      },
      OwnSite: {
        label: "Vers notre autre site",
        why: "Entre vos propres sites à moins de 10 miles (16 km) sous le même enregistrement, aucun passeport n'est nécessaire. Au-delà de 10 miles, il faut un passeport phytosanitaire britannique.",
        whyOver:
          "Les plantes déplacées de plus de 10 miles (16 km) entre vos propres sites, ou vers un autre opérateur enregistré, ont besoin d'un passeport phytosanitaire britannique.",
        whyWithin:
          "Entre vos propres sites à moins de 10 miles (16 km) sous le même enregistrement, aucun passeport n'est nécessaire.",
        whyChoose:
          "Indiquez si les sites sont à moins de 10 miles (16 km) sous le même enregistrement, ou plus éloignés.",
      },
    },
    problems: {
      invoiceCancelled:
        "Cette facture a été annulée : ces plantes ne peuvent plus l'utiliser pour un passeport.",
      idInUse:
        "Ce formulaire a déjà servi à saisir autre chose. Commencez-en un nouveau.",
      tooMany:
        "L'une des plaques ne contient plus autant de plantes. Vérifiez les quantités.",
      plantHealthHold:
        "Une ou plusieurs plaques de cette expédition sont en blocage phytosanitaire. Gardez-les isolées et contactez l'APHA avant de les déplacer ou de les vendre.",
      authorisationUnconfirmed:
        "Confirmez que votre autorisation phytosanitaire est valable aujourd'hui avant d'émettre ce passeport.",
      missingReceivedPassportUnconfirmed:
        "Aucun passeport de fournisseur n'est saisi pour ces plantes. Cochez pour confirmer avant d'émettre.",
      noActivePassport:
        "Il ne reste sur ce colis aucun passeport actif à marquer comme non utilisé.",
      notExamined:
        "Examinez d'abord les plantes de ce colis et cochez la case.",
      sentInPast:
        "Un passeport phytosanitaire doit accompagner les plantes : il ne peut pas être créé après leur départ. Demandez à votre inspecteur phytosanitaire quoi faire, ou corrigez la date de départ si elle était fausse.",
      notLate:
        "Les notes de suivi concernent seulement les expéditions déjà parties sans passeport phytosanitaire.",
      notSent:
        "Ces plantes sont déjà marquées comme jamais parties : cette expédition ne peut ni être modifiée ni recevoir de passeport.",
      alreadyNotSent: "Cette expédition est déjà marquée comme jamais partie.",
      issued:
        "Un passeport a été émis pour cette expédition : elle ne peut pas être supprimée. Elle doit rester dans vos données.",
      dateWithPassport:
        "Ces plantes ont un passeport : choisissez un jour entre celui de son émission et aujourd'hui.",
      alreadySent:
        "Le jour de départ de ces plantes est passé : leur passeport ne peut plus être marqué non utilisé. Si elles ne sont jamais parties, ouvrez l'expédition et touchez « Ces plantes ne sont jamais parties ».",
      reasonNeeded:
        "Indiquez pourquoi les plantes ne sont pas parties. Leur passeport est conservé avec cette raison.",
      previewChanged:
        "Les détails du passeport ont changé. Revoyez l'aperçu avant de l'émettre.",
      cannotIssue:
        "L'une des plaques de ce colis ne peut pas encore avoir de passeport. Ouvrez le passeport de la plaque pour voir ce qui manque, par exemple le numéro d'enregistrement de la pépinière.",
      badRequest:
        "Indiquez à qui vont les plantes et mettez au moins une plaque dans chaque colis.",
      generic: "La saisie n'a pas fonctionné. Veuillez réessayer.",
    },
    recipientMismatchOne:
      "La facture {invoices} est au nom de {customers} et non de {recipient}. Vérifiez le destinataire si ce n'est pas une livraison à un tiers.",
    recipientMismatchMany:
      "Les factures {invoices} sont au nom de {customers} et non de {recipient}. Vérifiez le destinataire si ce n'est pas une livraison à un tiers.",
    chosenRecipientFallback: "le destinataire choisi",
    multipleCustomersWarning:
      "Ces lignes facturées concernent des clients différents ({customers}). Vérifiez avant d'enregistrer si elles ne doivent pas partager la même expédition.",
    latePassportNotice:
      "Ces plantes sont parties le {date}. Un passeport phytosanitaire doit les accompagner : il ne peut plus être créé. Demandez à votre inspecteur phytosanitaire quoi faire.",
    blocked: {
      ownSiteDistance:
        "Indiquez d'abord si les sites sont à moins ou à plus de 10 miles (16 km).",
      homeGardener:
        "Cochez la case ci-dessus pour confirmer que ce client assujetti à la TVA achète pour son propre jardin, ou choisissez « À une entreprise ».",
      recipient:
        "Choisissez d'abord un client ou indiquez à qui vont les plantes.",
      overdrawn:
        "Réduisez d'abord les quantités supérieures au contenu des plaques.",
      packages:
        "Choisissez d'abord une plaque et au moins 1 plante pour chaque colis.",
    },
    notFound: "Cette expédition est introuvable.",
    detailLoadError:
      "Cette expédition n'a pas pu être chargée. Veuillez réessayer.",
    previewLoadError:
      "L'aperçu du passeport n'a pas pu être chargé. Veuillez réessayer.",
    sentOnSaveError:
      "La date de départ n'a pas pu être modifiée. Veuillez réessayer.",
    notSentSaveError:
      "L'enregistrement n'a pas fonctionné. Veuillez réessayer dans un instant.",
    lateActionRequired:
      "Indiquez ce qui a été fait au sujet de ce passeport manquant.",
    lateActionSaveError:
      "Votre note n'a pas pu être enregistrée. Veuillez réessayer.",
    confirmRemove:
      "Retirer l'expédition {number} ? Faites-le seulement si elle a été saisie par erreur.",
    trayWords: "{code} · {plant} · {qty} sur place",
    trayWordsWithPlace: "{code} · {plant} · {qty} sur place · {place}",
    packagesCount: {
      one: "{count} colis",
      other: "{count} colis",
    },
    passportsToIssueCount: {
      one: "{count} passeport à émettre",
      other: "{count} passeports à émettre",
    },
    backToConsignments: "Retour aux expéditions",
    detailSummary: "{kind} : {sentTo}, {day}",
    neverSentAria: "Plantes jamais parties",
    neverSentHeading: "Ces plantes n'ont pas quitté la pépinière",
    lateNoteAria: "Note saisie sur le passeport tardif",
    lateNoteHeading: "Note sur le passeport tardif saisie pour le {day}",
    pastGapAria: "Passeport phytosanitaire manquant",
    pastGapRecordedOn: "Lacune passée saisie le {day}",
    recordedByAt: "Saisi par {by}, {at}.",
    recordedByOnly: "Saisi par {by}.",
    recordedAtOnly: "Saisi {at}.",
    hideDateChange: "Masquer le changement de date",
    correctDateSent: "Corriger la date de départ",
    changeDateSent: "Modifier la date de départ",
    updateWhatWasDone: "Mettre à jour ce qui a été fait",
    recordWhatWasDone: "Saisir ce qui a été fait",
    correctDateSentHint:
      "Choisissez le jour où les plantes partent vraiment. L'ancienne date reste dans vos données.",
    dateWithPassportHint:
      "Le passeport a été émis le {day} : choisissez un jour entre cette date et aujourd'hui. L'ancienne date reste dans vos données.",
    dateReasonLabel: "Pourquoi la modifiez-vous ? (facultatif)",
    dateReasonPlaceholder: "Le transporteur est venu un jour plus tard",
    dateChangesHeading: "Modifications de la date de départ",
    dateChanged: "{by} l'a changée : {before} avant, {after} maintenant, {at}.",
    changeReason: "Raison : {reason}",
    saveDateSent: "Enregistrer la date de départ",
    actionDateLabel: "Date de la mesure",
    whatWasDoneLabel: "Qu'est-ce qui a été fait ?",
    whatWasDonePlaceholder:
      "Inspecteur APHA contacté, lot suivi et client prévenu.",
    saveWhatWasDone: "Enregistrer ce qui a été fait",
    packageHeading: "Colis {number}",
    lineDetailPlain: "lot {code}, de {tray}",
    lineDetailInvoice: "lot {code}, de {tray}, vendu sur la facture {invoice}",
    lineDetailInvoiceCustomer:
      "lot {code}, de {tray}, vendu sur la facture {invoice} ({customer})",
    propagatingWarningDetail:
      "Le matériel de multiplication ornemental (graines, mini-mottes, boutures et jeunes plants) et certains matériels de multiplication fruitiers ou légumiers doivent aussi voyager avec un document distinct du fournisseur. Un passeport phytosanitaire ne le remplace pas.",
    passportCaption: "Passeport du colis {number}",
    passportPreviewCaption: "Aperçu du passeport du colis {number}",
    issuedOn: "Émis {day}",
    printPassport: "Imprimer le passeport",
    markNotUsed: "Marquer non utilisé",
    voidReasonLabel: "Pourquoi ce passeport n'a-t-il pas été utilisé ?",
    voidReasonPlaceholder: "Mauvais client choisi avant l'envoi",
    voidDateLabel: "Date",
    voidKeepNote:
      "Le passeport reste dans votre registre avec la mention Non utilisé et libère ces plantes pour qu'un nouveau passeport puisse être émis.",
    saveAsNotUsed: "Enregistrer comme non utilisé",
    voidReasonRequired:
      "Indiquez pourquoi ce passeport n'a pas été utilisé avant d'enregistrer.",
    activeGrowthCheck:
      "Ces plantes poussent ici sans interruption depuis au moins deux semaines sous abri ou quatre semaines dehors. En cas de doute, laissez vide et le passeport indiquera leur pays de provenance.",
    loadingPreview: "Chargement de l'aperçu du passeport…",
    refreshPreview: "Actualiser l'aperçu du passeport",
    previewPassport: "Voir l'aperçu du passeport",
    confirmMissingReceivedPassport:
      "Je comprends qu'aucun passeport du fournisseur n'est enregistré et je veux quand même délivrer ce passeport.",
    confirmAuthorisation:
      "Je confirme que notre autorisation phytosanitaire est valable aujourd'hui.",
    confirmExamined:
      "Je viens d'examiner les plantes de ce colis et elles peuvent voyager",
    findingsLabel: "Remarques (facultatif)",
    findingsPlaceholder: "Aucun ravageur ni maladie constaté",
    checkPreviewFirst:
      "Vérifiez d'abord l'aperçu. Une fois délivré, un passeport ne peut plus être modifié.",
    issueBlockedPreview:
      "Corrigez d'abord les problèmes du passeport ci-dessus, puis actualisez l'aperçu.",
    issueBlockedAuth:
      "Cochez la case ci-dessus pour confirmer que votre autorisation phytosanitaire est valable.",
    issueBlockedMissingReceived:
      "Cochez la case ci-dessus pour confirmer la délivrance sans passeport reçu du fournisseur.",
    issueBlockedExamined:
      "Cochez la case ci-dessus pour confirmer que vous avez examiné les plantes de ce colis.",
    issuePassportButton: "Délivrer son passeport",
    onePassportFootnote:
      "Un passeport couvre chaque colis : la partie B une seule fois, puis le nom botanique, le code et l'origine de chaque lot ensemble. L'examen est enregistré sur chaque plaque avec votre nom.",
    plantsNeverWentButton: "Ces plantes ne sont jamais parties",
    removeConsignment: "Supprimer cette expédition",
    dateSentLabel: "Date d'envoi",
    notSentConfirmBody:
      "Indiquez que cette expédition n'est jamais partie : elle ne comptera plus comme envoyée ni comme sans passeport. Les passeports marqués non utilisés restent dans le registre phytosanitaire.",
    notSentWithPassportBody:
      "Cette expédition ne comptera plus comme envoyée. Ses passeports seront marqués non utilisés, avec la date du jour et la raison que vous donnez, et ils restent dans le registre phytosanitaire.",
    notSentReasonLabel: "Pourquoi ne sont-elles pas parties ? (facultatif)",
    notSentReasonNeededLabel: "Pourquoi ne sont-elles pas parties ?",
    notSentReasonPlaceholder: "Le client a annulé avant l'envoi",
    confirmPlantsNeverWent: "Confirmer que les plantes ne sont pas parties",
    propagatingWarningNew:
      "S'il s'agit de matériel de multiplication de plantes ornementales (graines, plants en mottes, boutures ou jeunes plants compris) ou de certains matériels de multiplication de fruits ou de légumes, préparez un document du fournisseur distinct qui voyagera avec les plantes. Un passeport ne le remplace pas.",
    howAreTheyGoing: "Comment partent-elles ?",
    withinTenMiles: "À 10 miles au plus (16 km, même enregistrement)",
    overTenMiles: "À plus de 10 miles (16 km, ou autre enregistrement)",
    passportNeededLead: "Un passeport est nécessaire.",
    noPassportNeededLead: "Aucun passeport n'est nécessaire.",
    customersLoadError:
      "La liste des clients n'a pas pu être chargée. Vous pouvez quand même saisir à qui vont les plantes, ou réessayer.",
    goingTo: "Destinataire",
    notOnCustomerList: "Quelqu'un qui n'est pas dans la liste des clients",
    recipientNameLabel: "Nom",
    recipientNamePlaceholder: "À qui vont les plantes",
    vatCustomerNotice:
      "{name} a un numéro de TVA ({vat}), il s'agit donc sans doute d'une entreprise. Les plantes destinées à une entreprise ont besoin d'un passeport phytosanitaire britannique, même retirées sur place.",
    confirmHomeGardener:
      "Je confirme que ces plantes sont destinées au jardin personnel d'un particulier, et non à une entreprise, un paysagiste, un magasin, une commune ou une association.",
    goingOn: "Départ le",
    notesOptional: "Notes (facultatif)",
    notesPlaceholder: "Transporteur, numéro de commande…",
    bothStockAndInvoicedFailed:
      "Les plaques et les plantes déjà facturées n'ont pas pu être chargées, vous ne pouvez donc pas encore choisir de plantes à envoyer. Veuillez réessayer.",
    stockLoadFailed:
      "Les plaques n'ont pas pu être chargées, vous ne pouvez donc pas encore choisir de plantes à envoyer. Veuillez réessayer.",
    invoicedLoadFailed:
      "Les plantes déjà facturées n'ont pas pu être chargées. Réessayez si vous en avez besoin.",
    doesntTakeOffTray:
      "Les plantes peuvent venir des plaques, ou d'une facture client si elles sont déjà facturées. Enregistrer une expédition ne retire pas de plantes d'une plaque. Pour cela, touchez « Vendu » sur la plaque, ou choisissez la plaque sur une facture client.",
    noCountedTrays: "Aucune plaque comptée d'où envoyer des plantes.",
    trayLabel: "Plaque",
    chooseOption: "Choisir…",
    inTraysGroup: "Dans les plaques",
    alreadyInvoicedGroup: "Déjà facturées",
    plantsLabel: "Plantes",
    removeTray: "Retirer cette plaque",
    overdrawnError:
      "Cette plaque contient {holds}, moins que le total demandé pour les colis.",
    addAnotherTray: "Ajouter une autre plaque",
    removePackage: "Retirer ce colis",
    addAnotherPackage: "Ajouter un autre colis",
    recordConsignment: "Enregistrer l'expédition",
    searchLabel: "Rechercher une expédition",
    searchPlaceholder: "Client ou numéro",
    pastGapsHeading: "Lacunes passées",
    pastGapsIntro:
      "Expéditions parties sans passeport phytosanitaire et pour lesquelles une mesure est enregistrée. Elles restent dans l'historique et ne sont jamais supprimées.",
    actionRecordedOn: "mesure enregistrée le {day}",
    notSentHeading: "Plantes jamais parties",
    notSentIntro:
      "Expéditions annulées avant le départ. Elles ne comptent pas comme envoyées, et les passeports marqués non utilisés restent dans le registre phytosanitaire.",
    plantsNeverWentTag: "plantes jamais parties",
    emptyTitle: "Il n'y a pas encore d'expéditions.",
    emptyBody:
      "Enregistrez-en une lorsque vous envoyez des plantes à une entreprise ou par la poste, afin de pouvoir délivrer leurs UK Plant Passports.",
    recordFirstConsignment: "Enregistrer votre première expédition",
    noSearchMatches: "Aucune expédition ne correspond à cette recherche.",
    recordedOnByThisConsignmentNo:
      "Enregistré le {notSentAt} par {notSentBy} : {notSentReason} Cette expédition ne compte plus comme envoyée ni comme sans passeport.",
    recordedOnByThisConsignmentNo2:
      "Enregistré le {notSentAt} par {notSentBy}. Cette expédition ne compte plus comme envoyée ni comme sans passeport.",
    recordedOnThisConsignmentNoLonger:
      "Enregistré le {notSentAt} : {notSentReason} Cette expédition ne compte plus comme envoyée ni comme sans passeport.",
    recordedOnThisConsignmentNoLonger2:
      "Enregistré le {notSentAt}. Cette expédition ne compte plus comme envoyée ni comme sans passeport.",
    anyPassportsMarkedNotUsedStay:
      "Les passeports marqués non utilisés restent dans le registre phytosanitaire.",
    recorded: "Enregistré.",
    notUsed: "Non utilisé",
    passportIssuedMarkedNotUsedOn:
      "{notUsed} : passeport délivré le {issuedOn}, marqué non utilisé le {voidedOn} ({voidReason}).",
    passportIssuedMarkedNotUsedOn2:
      "{notUsed} : passeport délivré le {issuedOn}, marqué non utilisé le {voidedOn}.",
    passportIssued:
      "{notUsed} : passeport délivré le {issuedOn} ({voidReason}).",
    passportIssued2: "{notUsed} : passeport délivré le {issuedOn}.",
    ukPlantPassportsCoverGreatBritain:
      "Les passeports phytosanitaires britanniques ne valent qu'en Grande-Bretagne.",
    sendingPlantsToNorthernIrelandNeeds:
      "Pour envoyer des plantes en Irlande du Nord, il faut une étiquette phytosanitaire d'Irlande du Nord (NIPHL) ou un certificat phytosanitaire. Cette adresse ou cette note semble contenir un code postal d'Irlande du Nord (BT).",
    sendingPlantsToNorthernIrelandNeeds2:
      "Pour envoyer des plantes en Irlande du Nord, il faut une étiquette phytosanitaire d'Irlande du Nord (NIPHL) ou un certificat phytosanitaire.",
    invoice: "Facture {invoiceNumber}",
    wentWithoutAPassport: "Partie sans passeport",
    passportsIssued: "Passeports délivrés",
  },
  passports: {
    problems: {
      notExamined:
        "Examinez d'abord les plantes, puis cochez la case pour l'indiquer.",
      authorisationUnconfirmed:
        "Confirmez que votre autorisation phytosanitaire est valable aujourd'hui avant d'émettre ce passeport.",
      missingReceivedPassportUnconfirmed:
        "Aucun passeport du fournisseur n'est enregistré pour ces plantes. Cochez la case ci-dessus pour confirmer avant de délivrer.",
      alreadyVoided: "Ce passeport est déjà marqué non utilisé.",
      tooMany: "Il n'y en a plus autant dans cette plaque. Vérifiez le nombre.",
      changed:
        "La partie D a changé depuis l'ouverture, rien n'a donc été délivré. Vérifiez le passeport ci-dessus, puis délivrez-le.",
      cannotIssue:
        "Quelque chose empêche de délivrer ce passeport. Rouvrez-le pour voir de quoi il s'agit.",
      badRequest: "Indiquez où vont les plantes, en moins de 200 lettres.",
      generic: "Le passeport n'a pas pu être délivré. Veuillez réessayer.",
    },
    hints: {
      blocked: "Complétez d'abord ce qui manque ci-dessus.",
      needIssuedTo: "indiquez où vont les plantes",
      needExamined: "cochez que vous les avez examinées",
      needAuthorisation: "confirmez que votre autorisation est valable",
      needMissingReceived:
        "confirmez que vous voulez délivrer sans passeport reçu",
      toIssue: "Pour le délivrer, {steps}.",
      range: "Il peut couvrir de 1 à {available} plantes.",
    },
    issueHeading: "Passeports délivrés ici",
    draftLoadError:
      "Les informations du passeport n'ont pas pu être chargées. Veuillez réessayer.",
    saleFailedAfterPassport:
      "Le passeport a été délivré, mais la vente de la plaque n'a pas pu être enregistrée. Enregistrez la vente séparément.",
    issueNetworkError:
      "Le passeport n'a pas pu être délivré. Vérifiez la connexion et réessayez.",
    previewCaption: "Le passeport qui sera délivré",
    confirmActiveGrowth:
      "Je confirme que ces plantes étaient en croissance active pendant la période décrite ci-dessus. Laissez décoché pour garder leur pays d'origine.",
    xylellaUncheckedCaution:
      "Personne n'a indiqué si cette plante est un hôte de Xylella, elle est donc traitée comme telle. Vérifiez-le dans Plantes.",
    howManyLabel: "Combien de plantes il couvre",
    overMaxMessage:
      "Il n'y en a que {available} ici. Saisissez un nombre de 1 à {available}, ou comptez la plaque.",
    trayHas: "Cette plaque en contient {available}.",
    goingTo: "Destinataire",
    goingToPlaceholder: "L'entreprise à qui vont les plantes",
    confirmExamined: "Je viens d'examiner ces plantes et elles peuvent voyager",
    previewFootnote:
      "Vérifiez d'abord l'aperçu ci-dessus. Une fois délivré, un passeport ne peut plus être modifié, et l'examen est enregistré sur la plaque avec votre nom.",
    loadBothError:
      "Les informations du passeport phytosanitaire n'ont pas pu être chargées. Veuillez réessayer dans un instant.",
    loadDraftError:
      "Les informations du nouveau passeport n'ont pas pu être vérifiées, il ne peut donc pas encore être délivré. Veuillez réessayer.",
    loadIssuedError:
      "Les passeports déjà délivrés n'ont pas pu être chargés. Veuillez réessayer.",
    issueStartButton: "Délivrer un passeport",
    checkingCanIssue:
      "Vérification en cours : un passeport peut-il être délivré…",
    voidReasonPlaceholder: "Mauvais client ou plantes non parties",
    voidKeepNote:
      "Le passeport reste dans votre registre avec la mention « Non utilisé » et n'est jamais supprimé.",
    noneIssuedYet: "Aucun passeport n'a encore été délivré pour ces plantes.",
    screenTitle: "Passeports phytosanitaires",
    receivedHeading: "Reçus avec les plantes",
    receivedLoadError:
      "Les passeports reçus n'ont pas pu être chargés. Veuillez réessayer.",
    prefillError:
      "Les informations du passeport n'ont pas pu être préremplies. Vous pouvez quand même les recopier depuis l'étiquette.",
    savedAskedNote:
      "La date de votre demande au fournisseur est enregistrée. Enregistrez le passeport ici quand il arrivera.",
    savedPhytoNote: "Certificat phytosanitaire {number} enregistré.",
    certificate: {
      correct: "Corriger ce certificat",
      reasonLabel: "Pourquoi le modifiez-vous ?",
      reasonPlaceholder: "Le numéro a été mal recopié",
      keptNote:
        "L'ancien certificat reste dans votre registre phytosanitaire avec votre raison.",
      save: "Enregistrer la correction",
      remove: "Supprimer ce certificat",
      removeConfirm:
        "Supprimer ce certificat ? Aucun ne sera enregistré ici tant que vous n'en ajoutez pas un autre.",
      reasonNeeded:
        "Indiquez pourquoi vous modifiez ou supprimez ce certificat.",
      alreadyRecorded:
        "Un certificat est déjà enregistré ici. Pour le modifier, suivez le lot ou ouvrez le sachet de graines, puis touchez « Corriger ce certificat ».",
      gone: "Ce certificat a déjà été supprimé.",
      changesHeading: "Certificats modifiés ou supprimés",
      replaced: "{by} a remplacé le certificat {before} par {after}, {at}.",
      removed: "{by} a supprimé le certificat {before}, {at}.",
    },
    askedValidationError: "Vérifiez la date de votre demande au fournisseur.",
    phytoValidationError:
      "Saisissez le numéro et la date du certificat phytosanitaire.",
    copiedConfirmError:
      "Cochez la case pour confirmer que vous avez recopié ces informations depuis l'étiquette du passeport phytosanitaire du fournisseur.",
    receivedSaveError: "Vérifiez la date et les parties A, B et D.",
    statusUpdateError:
      "Ce passeport n'a pas pu être mis à jour. Veuillez réessayer.",
    receivedQuestion:
      "Un passeport phytosanitaire accompagnait-il ces plantes ?",
    modeYes: "Oui, le recopier depuis l'étiquette du fournisseur",
    modeAsked: "Non, je l'ai demandé au fournisseur",
    modePhyto: "Reçues avec un certificat phytosanitaire (importation directe)",
    dateAsked: "Date de la demande",
    noteOptional: "Note (facultatif)",
    askedPlaceholder: "Passeport demandé au fournisseur par e-mail",
    phytoNumberLabel: "Numéro du certificat phytosanitaire",
    phytoDateLabel: "Date du certificat",
    copyDirectlyNote:
      "Recopiez ces informations directement depuis l'étiquette du passeport phytosanitaire du fournisseur. Les parties B et D ne sont pas préremplies à partir de vos données.",
    suppliersLoadError:
      "La liste des fournisseurs n'a pas pu être chargée. Revenez en arrière et rouvrez les passeports phytosanitaires.",
    supplierLabel: "Fournisseur",
    chooseSupplier: "Choisir…",
    dateReceived: "Date de réception",
    partALabel: "A : Nom botanique",
    partBLabel: "B : Numéro d'enregistrement (de l'étiquette)",
    supplierHint:
      "Les coordonnées enregistrées du fournisseur indiquent {partB} (vérifiez l'étiquette).",
    partCLabel: "C : Code de traçabilité",
    partDLabel: "D : Origine (de l'étiquette)",
    batchHint:
      "Les détails enregistrés du lot indiquent {partD} (vérifiez l'étiquette).",
    partELabel: "E (si imprimé)",
    copiedConfirmTick:
      "J'ai recopié ceci depuis l'étiquette du passeport phytosanitaire du fournisseur",
    saveDateAsked: "Enregistrer la date",
    saveCertificate: "Enregistrer le certificat",
    savePassport: "Enregistrer le passeport",
    copiedBlockedStatus:
      "Avant d'enregistrer, cochez la case ci-dessus pour confirmer que vous avez recopié ceci depuis l'étiquette du passeport phytosanitaire du fournisseur.",
    addReceivedButton: "Ajouter un passeport reçu",
    receivedCaption: "Passeport reçu de {supplier}",
    receivedSummaryTail: "de {supplier}, {day}",
    plantsChangedCaution:
      "Ces plantes ont été rempotées depuis, ce passeport ne les couvre donc plus. Délivrez-en un nouveau ci-dessus avant de les vendre là où il en faut un.",
    noneReceivedYet: "Aucun passeport reçu n'est enregistré pour ces plantes.",
    seedFields: {
      boughtInAria: "Passeport phytosanitaire reçu",
      seedAria: "Passeport phytosanitaire des graines",
      boughtInIntro:
        "Cherchez le UK Plant Passport sur l'étiquette ou le bon de livraison des plantes. Les plantes achetées pour être plantées ont besoin d'un passeport du fournisseur pour circuler en Grande-Bretagne.",
      seedIntro:
        "Cherchez le UK Plant Passport sur le sachet de graines ou dans les papiers du fournisseur. Les graines réglementées (par exemple tomate, poivron, piment, tournesol annuel, oignon, poireau, pois et haricot) ont besoin d'un passeport du fournisseur pour circuler en Grande-Bretagne en vue d'être semées.",
      boughtInNeedSupplier:
        "Choisissez le fournisseur sous « Provenance » pour que le passeport puisse lui être lié.",
      seedNeedSupplier:
        "Si vous avez acheté ces graines, choisissez leur fournisseur sous « Provenance » pour que le passeport puisse lui être lié.",
      addPlantsPassport: "Ajouter le passeport des plantes",
      addSeedPassport: "Ajouter le passeport des graines",
      addLaterHint:
        "Si vous n'avez pas le passeport du fournisseur sous la main, vous pourrez l'ajouter plus tard depuis les passeports phytosanitaires de la plaque ou depuis À compléter.",
      legend: "Que dit le passeport ?",
      plantsArrivedLabel: "Quand les plantes sont-elles arrivées ?",
      seedArrivedLabel: "Quand les graines sont-elles arrivées ?",
      partA: "Partie A, nom botanique",
      partB: "Partie B, numéro d'enregistrement",
      partCBoughtIn: "Partie C, code de traçabilité (s'il figure)",
      partCSeed: "Partie C, code de traçabilité",
      partD: "Partie D, code d'origine à deux lettres",
      partE: "Partie E, si elle figure sur le passeport",
      addLaterButton: "Ajouter le passeport plus tard",
      checkPlantsLink: "Voir quelles plantes ont besoin d'un passeport",
      checkSeedsLink: "Voir quelles graines ont besoin d'un passeport",
    },
  },
  resolve: {
    categories: {
      SeedBalanceUncertain: {
        label: "Quantités en sachet",
        shortLabel: "Quantités en sachet",
        help: "Une partie d'un sachet a été semée sans mesurer la quantité utilisée. Confirmez ce qui reste dans le sachet.",
      },
      SeedPlantUnmatched: {
        label: "Graines sans plante",
        shortLabel: "Graines sans plante",
        help: "Ces sachets de graines déjà semés ne sont pas encore associés à une plante de votre liste.",
      },
      SeedPassportMissing: {
        label: "Passeports manquants",
        shortLabel: "Passeports",
        help: "Pour ces plantes achetées et ces graines réglementées, il faut enregistrer un UK Plant Passport reçu, pour la traçabilité demandée par l'APHA.",
      },
      TrayUncounted: {
        label: "Plaques non comptées",
        shortLabel: "Plaques non comptées",
        help: "Ces semis poussent depuis plus de trois semaines sans avoir été comptés.",
      },
      BatchProvenanceGap: {
        label: "D'où viennent les lots",
        shortLabel: "Provenance",
        help: "Il manque à ces lots un lien vers la réserve de graines, un fournisseur ou une facture fournisseur.",
      },
      BatchCostMissing: {
        label: "Coûts de lots manquants",
        shortLabel: "Coûts des lots",
        help: "Aucun coût de graines ou de plantes n'est encore enregistré pour ces lots.",
      },
      PlantBotanicalMissing: {
        label: "Noms botaniques",
        shortLabel: "Noms botaniques",
        help: "Ces plantes en culture ont besoin d'un nom botanique complet (genre et espèce, ou genre suivi de sp.) pour la partie A d'un UK Plant Passport.",
      },
      PlantXylellaUnchecked: {
        label: "Vérifications Xylella",
        shortLabel: "Vérifications Xylella",
        help: "Confirmez si chaque plante active peut porter Xylella fastidiosa, pour les inspections phytosanitaires de l'APHA et les règles d'origine du passeport phytosanitaire.",
      },
    },
    presets: {
      halfFixed: "Il reste la moitié (0,5)",
      threeQuartersFixed: "Il reste les trois quarts (0,75)",
      quarterFixed: "Il reste un quart (0,25)",
      half: "Il reste la moitié ({amount})",
      amountLeft: "Il reste {amount}",
    },
    validation: {
      enterRemaining: "Saisissez ce qui reste dans le sachet.",
      enterPositive: "Saisissez zéro ou une quantité positive.",
      enterMinimum:
        "Saisissez zéro si le sachet est vide, sinon au moins 0,001.",
      mustBeLess:
        "La quantité restante doit être inférieure à celle d'avant le semis.",
      minUsedEach:
        "La quantité utilisée doit laisser au moins 0,001 pour chaque semis non mesuré.",
      seedsPerPacket:
        "Saisissez un nombre entier de graines par sachet, ou laissez vide.",
    },
    provenanceGap: {
      missingSeedStock:
        "Démarré à partir de graines sans lien vers un sachet ou une facture.",
      missingSupplier:
        "Il manque le lien vers le fournisseur ou la facture de ces plantes achetées.",
      missingInvoiceBoughtIn:
        "Ces plantes achetées ne sont pas encore liées à une facture fournisseur.",
      missingInvoiceOther: "Pas encore lié à une facture fournisseur.",
      missingOrigin: "Il manque le pays d'origine pour les UK Plant Passports.",
      fallback: "Il manque le fournisseur ou la provenance.",
    },
    stages: {
      Sown: "Semé",
      Germinated: "Levé",
      PrickedOut: "Repiqué",
      PottedOn: "Rempoté",
      Ready: "Prêt",
      Cuttings: "Boutures",
      BoughtIn: "Acheté",
      Growing: "Culture",
    },
    batchDetail: {
      noStartNoTray: "Il n'est plus dans aucune plaque.",
      noStartOneTray: "Il est dans la plaque {trays}.",
      noStartManyTrays: "Il est dans les plaques {trays}.",
      boughtInNoTray:
        "Il est arrivé le {day} et n'est plus dans aucune plaque.",
      boughtInOneTray:
        "Il est arrivé le {day} et se trouve dans la plaque {trays}.",
      boughtInManyTrays:
        "Il est arrivé le {day} et se trouve dans les plaques {trays}.",
      cuttingsNoTray:
        "Les boutures ont été prélevées le {day} et ne sont plus dans aucune plaque.",
      cuttingsOneTray:
        "Les boutures ont été prélevées le {day} et sont dans la plaque {trays}.",
      cuttingsManyTrays:
        "Les boutures ont été prélevées le {day} et sont dans les plaques {trays}.",
      sownNoTray: "Il a été semé le {day} et n'est plus dans aucune plaque.",
      sownOneTray:
        "Il a été semé le {day} et se trouve dans la plaque {trays}.",
      sownManyTrays:
        "Il a été semé le {day} et se trouve dans les plaques {trays}.",
    },
    bulkEmptyError:
      "L'un des sachets de graines n'a pas pu être mis à jour. La liste est actualisée.",
    loadError:
      "Les informations manquantes n'ont pas pu être chargées. Veuillez réessayer dans une minute.",
    fallbacks: {
      unmatchedSeedPacket: "Sachet de graines sans plante",
    },
    unmeasuredFallback: "Un semis non mesuré a été prélevé dans ce sachet.",
    alreadyUpdated:
      "Ce sachet de graines a déjà été mis à jour, il n'est donc plus dans la liste.",
    balanceBadRequest:
      "Vérifiez la quantité restante et le nombre de graines par sachet, puis réessayez.",
    balanceSaveError:
      "Cette quantité n'a pas pu être enregistrée. Veuillez réessayer dans une minute.",
    markedEmptyDone: "{label} est marqué vide et terminé.",
    confirmDiscard:
      "Marquer ce sachet de graines comme jeté ? Il ne comptera plus parmi les graines que vous pouvez semer.",
    discardError:
      "Ce sachet n'a pas pu être marqué comme jeté. Veuillez réessayer.",
    choosePlantFirst: "Choisissez d'abord une plante de votre liste.",
    plantMatchBadRequest:
      "Cette plante n'a pas pu être liée. Choisissez une plante active et réessayez.",
    plantMatchError:
      "Cette association n'a pas pu être enregistrée. Veuillez réessayer.",
    copyFallback: "Sélectionnez et copiez le message ci-dessus.",
    phytoRequired:
      "Saisissez le numéro et la date du certificat phytosanitaire.",
    passportFieldsRequired:
      "Vérifiez le fournisseur, la date de réception et les parties A, B et D du passeport.",
    passportSaveError:
      "Vérifiez le fournisseur, la date de réception et les parties du passeport (A, B et D sont obligatoires).",
    countInvalid:
      "Saisissez un nombre entier d'au moins 1 plante, ou ouvrez la plaque pour enregistrer toutes les plantes comme perdues.",
    confirmNotKnown:
      "Indiquer que personne ne sait combien ce lot a coûté ? Il sera exclu des chiffres de coûts et de bénéfice et, comme il n'est plus dans aucune plaque, ce choix sera définitif.",
    enrichError:
      "Les noms botaniques n'ont pas pu être complétés. Veuillez réessayer dans une minute.",
    enrichNoneFound: {
      one: "Aucune espèce n'a été trouvée automatiquement pour {count} plante. Cherchez-la dans les listes de plantes ou saisissez le genre et l'espèce ci-dessous.",
      other:
        "Aucune espèce n'a été trouvée automatiquement pour ces {count} plantes. Cherchez-les dans les listes de plantes ou saisissez le genre et l'espèce ci-dessous.",
    },
    botanicalValidation:
      "Saisissez le genre et l'espèce, ou le genre suivi de « sp. ».",
    botanicalSaveError:
      "Ce nom botanique n'a pas pu être enregistré. Veuillez réessayer.",
    speciesLinkError: "Cette espèce n'a pas pu être liée. Veuillez réessayer.",
    xylellaSaveError:
      "Cette vérification Xylella n'a pas pu être enregistrée. Veuillez réessayer.",
    xylellaBulkError:
      "Les vérifications Xylella n'ont pas pu être enregistrées. Veuillez réessayer.",
    xylellaAutoError:
      "Les vérifications Xylella automatiques n'ont pas pu être faites. Veuillez réessayer dans une minute.",
    xylellaAutoAlreadyDone:
      "Il est déjà indiqué pour chaque plante active si elle est un hôte de Xylella.",
    xylellaAutoNoneFound: {
      one: "Aucune décision automatique sur Xylella n'a été possible pour {count} plante. Indiquez-le pour chacune ci-dessous.",
      other:
        "Aucune décision automatique sur Xylella n'a été possible pour ces {count} plantes. Indiquez-le pour chacune ci-dessous.",
    },
    checkingMissing: "Recherche des informations manquantes…",
    emptyOwner: "Tout est rempli. Il ne manque rien pour le moment.",
    emptyStaff: "Il n'y a rien à compléter pour vous en ce moment.",
    intro: "Complétez ce qui manque ici même, sans quitter la liste.",
    filterAria: "Filtrer les informations manquantes par type",
    confirmAllEmpty: "Confirmer que les {count} sont vides",
    markAllSingleEmpty: "Marquer vides tous les sachets isolés ({count})",
    enrichingBotanical: "Recherche des noms botaniques…",
    autoFillBotanical: "Remplir les noms botaniques",
    checkingXylella: "Vérification des hôtes de Xylella…",
    autoCheckXylella: "Vérifier les hôtes de Xylella",
    confirmAllNotXylella:
      "Confirmer que les {count} ne sont pas hôtes de Xylella",
    markNonHighRiskNotHosts:
      "Marquer {count} plantes sans haut risque comme non hôtes",
    supplierNotSet: "Fournisseur non indiqué",
    botanicalNone: "Aucun nom botanique n'est encore enregistré.",
    botanicalNoneInTrays: {
      one: "Aucun nom botanique n'est encore enregistré. En culture dans la plaque {trays}.",
      other:
        "Aucun nom botanique n'est encore enregistré. En culture dans les plaques {trays}.",
    },
    growingInTrays: {
      one: "En culture dans la plaque {trays}",
      other: "En culture dans les plaques {trays}",
    },
    inYourPlantList: "Dans votre liste de plantes",
    highRiskNote:
      "Hôte à haut risque de Xylella fastidiosa en Grande-Bretagne. Vérifiez et confirmez avant de délivrer des UK Plant Passports.",
    emptyMarkFinished: "Vide, marquer terminé",
    otherAmountLeft: "Autre quantité restante",
    openSeedDetails: "Ouvrir la fiche des graines",
    amountLeftUnit: "Quantité restante ({unit})",
    approxSeedsPerPacket: "Graines par sachet, environ (facultatif)",
    searchForDescription: "Rechercher « {description} »",
    matchToPlantLabel: "Associer à une plante",
    matchToPlantSearch:
      "Cherchez parmi vos plantes ou ajoutez-en une depuis les listes de plantes",
    supplierMessageIntro: "Message à envoyer au fournisseur :",
    askedNotePlaceholder: "E-mail envoyé au service commercial",
    staysOpenUntilArrives:
      "Ceci reste ouvert jusqu'à ce que le passeport arrive et que vous l'enregistriez.",
    phytoPlaceholder: "p. ex. NL-PHYTO-2026-88",
    copyPartBDNote:
      "Recopiez les parties B et D directement depuis l'étiquette du passeport phytosanitaire du fournisseur. Elles ne sont pas préremplies à partir de vos fiches de fournisseur ou de lot.",
    chooseSupplierOption: "Choisissez un fournisseur…",
    partALabel: "Partie A (nom botanique)",
    partAPlaceholder: "Solanum lycopersicum",
    partBLabel: "Partie B (enregistrement du fournisseur, de l'étiquette)",
    partCLabel: "Partie C (code de traçabilité)",
    partDLabel: "Partie D (pays d'origine, de l'étiquette)",
    partELabel: "Partie E (facultatif, si elle figure)",
    recordReceivedPassport: "Enregistrer le passeport reçu",
    howManyPlantsLabel: "Combien de plantes y a-t-il ?",
    sayWhereFrom: "Indiquer d'où il vient",
    matchFromPlantLists: "Chercher dans les listes de plantes",
    chooseSpeciesLabel: "Choisissez l'espèce de cette plante",
    botanicalInputLabel: "Nom botanique (genre et espèce)",
    botanicalInputPlaceholder: "p. ex. Rudbeckia hirta ou Primula sp.",
    saveBotanicalName: "Enregistrer le nom botanique",
    yesXylellaHost: "Oui, hôte de Xylella",
  },
  resolveGuideUi: {
    whyThisMatters: "Pourquoi c'est important",
    whatToLookOutFor: "Ce qu'il faut surveiller",
    officialGuidance: "Textes officiels et pour en savoir plus",
  },
  resolveGuides: {
    SeedBalanceUncertain: {
      title: "Confirmer ce qui reste dans les sachets semés",
      summary:
        "Vérifiez les sachets semés sans compter les graines ni peser les grammes, pour que la réserve de graines reste juste.",
      whyItMatters:
        "Quand on sème au sachet ou sans compter, Hortiplanner attend que vous vérifiiez le sachet avant de le marquer vide ou de répartir son coût entre les lots semés.",
      step1:
        "Regardez le sachet dans la réserve de graines pour voir s'il reste quelque chose d'utilisable.",
      step2:
        "Appuyez sur « Vide, marquer terminé » s'il ne reste rien d'utilisable, ou sur « Autre quantité restante » et indiquez combien de sachets, de graines ou de grammes il reste.",
      step3:
        "Si plusieurs sachets isolés ont été entièrement semés, utilisez la barre en haut de cette liste pour les marquer tous vides en une fois.",
    },
    SeedPlantUnmatched: {
      title: "Associer les sachets semés à votre liste de plantes",
      summary:
        "Associez chaque sachet semé à une plante de votre liste pour que son nom botanique, les conseils de culture et les règles de passeport suivent la culture.",
      whyItMatters:
        "Les factures fournisseur indiquent souvent des codes produit à côté de noms abrégés. Associer le sachet à une plante de votre liste ajoute son nom botanique et permet à Hortiplanner de vérifier si un UK Plant Passport ou les règles Xylella s'appliquent.",
      step1:
        "Cherchez sur chaque ligne la plante correspondante dans votre liste de plantes.",
      step2:
        "Si la plante n'est pas encore dans votre liste, ajoutez-la directement depuis la recherche avec son nom botanique et son taux de TVA.",
      step3:
        "Lisez bien l'espèce et le cultivar dans la description quand la facture contient aussi des codes d'emballage.",
    },
    SeedPassportMissing: {
      title: "Enregistrer les UK Plant Passports reçus",
      summary:
        "Recopiez les parties A à D depuis l'étiquette, le sachet de graines ou le bon de livraison du fournisseur pour pouvoir retrouver d'où viennent les plantes reçues.",
      whyItMatters:
        "Les plantes achetées pour être plantées et certaines graines réglementées (par exemple tomate, poivron, piment, tournesol annuel, oignon, poireau, pois, haricot, navet, rutabaga et colza) ont besoin d'un UK Plant Passport pour être vendues en Grande-Bretagne. Hortiplanner vérifie ce que vous saisissez pour que vous soyez prêt lors d'une visite de l'APHA.",
      step1:
        "Cherchez le cadre UK Plant Passport (parties A, B, C et D) sur l'étiquette, le sachet de graines ou les papiers de livraison.",
      step2:
        "Saisissez le nom botanique (partie A), le numéro d'enregistrement APHA du fournisseur sans le préfixe GB (partie B), le code de lot ou de traçabilité (partie C, s'il figure) et le code pays à deux lettres (partie D). Cochez ensuite la case pour confirmer que vous les avez recopiés depuis l'étiquette du fournisseur.",
      step3:
        "Si aucun passeport n'est arrivé, choisissez « Non, je l'ai demandé au fournisseur » pour noter la date et copier un message de relance (le point reste ouvert jusqu'à son arrivée). Pour une importation directe, choisissez « Reçues avec un certificat phytosanitaire (importation directe) » et saisissez le numéro et la date du certificat.",
      link1:
        "GOV.UK : Délivrer des passeports phytosanitaires pour vendre des plantes en Grande-Bretagne (en anglais)",
      link2:
        "GOV.UK : Liste des plantes et graines qui ont besoin d'un UK Plant Passport (en anglais)",
    },
    TrayUncounted: {
      title: "Compter les plaques levées non comptées",
      summary:
        "Comptez les plaques levées dès que les plantules sont assez grandes, pour que les chiffres du stock restent fiables.",
      whyItMatters:
        "Les plaques semées au poids, par sachet ou sans compter n'ont pas de nombre de plantes tant que personne ne les a comptées. Le comptage met à jour les plantes en culture, le taux de levée et le coût par plante du lot.",
      step1:
        "Saisissez le nombre de plantes dans la plaque et appuyez sur « Enregistrer le comptage », ou appuyez sur « Ouvrir la plaque » pour la vérifier ou repiquer des plantules.",
      step2:
        "Si vous repiquez une partie d'une plaque depuis Saisir un travail, comptez ce que vous déplacez et choisissez « Laisser non comptée » s'il est trop tôt pour compter le reste.",
      step3:
        "Si rien n'a levé, appuyez sur « Ouvrir la plaque » et déclarez les plantes perdues pour clore la plaque proprement.",
    },
    BatchProvenanceGap: {
      title: "Indiquer d'où vient chaque lot",
      summary:
        "Reliez chaque lot à son fournisseur, à sa facture fournisseur ou à vos propres graines pour une traçabilité sans rupture.",
      whyItMatters:
        "Les inspections de l'APHA et les règles d'origine du UK Plant Passport exigent de savoir d'où vient le matériel de départ et quand il est entré dans la pépinière.",
      step1:
        "Pour des graines ou des mottes d'un fournisseur, liez le lot à son sachet dans la réserve de graines ou à la ligne de la facture enregistrée.",
      step2:
        "Si le lot vient de vos propres graines ou d'un reste sans facture, indiquez-le clairement avec le pays d'origine (en général GB).",
      step3:
        "Une fois le lien fait, vérifiez que le pays d'origine de la partie D est renseigné, pour que les futurs passeports calculent bien la durée de séjour.",
    },
    BatchCostMissing: {
      title: "Ajouter les coûts de lots manquants",
      summary:
        "Enregistrez ce qu'ont coûté les graines ou les plantes achetées pour que les coûts et les marges restent justes.",
      whyItMatters:
        "Hortiplanner calcule le coût par plante et la rentabilité du lot à partir des graines ou mottes de départ, plus les pots, le terreau et les étiquettes. Un lot sans coût laisse les chiffres incomplets.",
      step1:
        "Saisissez la dépense totale (TVA comprise si elle a été facturée) pour les graines ou les plantes achetées qui ont démarré ce lot.",
      step2:
        "Si elles venaient de votre stock sans rien coûter, ou si la facture est perdue, marquez le coût comme nul ou inconnu pour retirer le lot de cette liste.",
      step3:
        "Si une facture est déjà enregistrée dans Achats, liez directement le lot au lieu de saisir le coût une deuxième fois.",
    },
    PlantBotanicalMissing: {
      title: "Ajouter les noms botaniques pour les UK Plant Passports",
      summary:
        "Enregistrez le genre et l'espèce de chaque culture active pour que les passeports aient une partie A valable.",
      whyItMatters:
        "Tout UK Plant Passport doit porter le nom botanique en partie A (genre et espèce, ou genre suivi de « sp. » si l'espèce est mélangée ou inconnue). Les noms botaniques permettent aussi à Hortiplanner de repérer tout seul les hôtes de Xylella et les graines réglementées.",
      step1:
        "Appuyez sur « Remplir les noms botaniques » pour rechercher les noms botaniques à partir du texte de vos sachets et des listes de plantes.",
      step2:
        "Si une correspondance manque ou reste floue, appuyez sur « Chercher dans les listes de plantes » sur cette ligne et cherchez par nom courant ou botanique.",
      step3:
        "Vérifiez que l'orthographe indique bien le genre et l'espèce, par exemple Solanum lycopersicum ou Lavandula angustifolia.",
      link1:
        "GOV.UK : Délivrer des passeports phytosanitaires pour vendre des plantes en Grande-Bretagne (en anglais)",
      link2:
        "GOV.UK : Liste des plantes qui ont besoin d'un UK Plant Passport (en anglais)",
    },
    PlantXylellaUnchecked: {
      title: "Vérifier si les plantes peuvent porter Xylella fastidiosa",
      summary:
        "Confirmez si chaque plante active est un hôte réglementé pour qu'Hortiplanner applique les bonnes règles d'origine du UK Plant Passport.",
      whyItMatters:
        "Xylella fastidiosa est une maladie bactérienne grave, absente du Royaume-Uni. Elle bouche les vaisseaux qui transportent l'eau dans les tiges et les feuilles, provoquant brûlures foliaires, flétrissement et dépérissement chez des centaines de plantes, herbes aromatiques et arbres. Elle se propage d'une plante à l'autre par des insectes piqueurs-suceurs de sève, comme le cercope des prés (Philaenus spumarius). Selon les règles du GB Plant Passport, les plantes hôtes à haut risque ({genera}) doivent être cultivées en Grande-Bretagne pendant une année complète avant que GB puisse être indiqué comme pays d'origine.",
      step1:
        "Hortiplanner compare tout seul les noms botaniques clairs à la liste GB des hôtes à haut risque. Touchez « Vérifier les hôtes de Xylella » si d'anciennes plantes non vérifiées ont déjà un nom botanique.",
      step2:
        "Une vérification à la main n'est utile que si le nom botanique manque ou est ambigu (par exemple Salvia sp. ou Prunus sp.).",
      step3:
        "Si une plante appartient à un genre ou une espèce hôte à haut risque, confirmez « Oui, hôte de Xylella » pour qu'Hortiplanner exige l'année de culture en GB sur vos passeports. Sinon, touchez « Non, pas un hôte » ou utilisez la barre groupée pour les plantes sans haut risque.",
      urgentNote:
        "Si vous voyez un jour des brûlures, des bords bruns, un flétrissement ou des pousses mortes sans explication sur une espèce hôte, isolez aussitôt le lot, ne le déplacez pas, ne le vendez pas, ne le traitez pas, et signalez-le à l'APHA au 0300 1000 313 ou sur le Defra Plant Health Portal.",
      photo1Alt:
        "Feuilles de laurier-rose (Nerium oleander) avec des brûlures brunes qui avancent depuis la pointe et les bords, causées par Xylella fastidiosa.",
      photo1Caption:
        "Brûlure foliaire sur Nerium oleander : les vaisseaux d'eau bouchés privent le bord des feuilles d'eau, formant des bandes brunes nettes.",
      photo1Credit: "Photo : Pompilid (CC BY-SA 3.0)",
      photo2Alt:
        "Oliviers au feuillage sec et flétri et aux rameaux nus, dépérissant à cause de Xylella fastidiosa.",
      photo2Caption:
        "Rameaux morts et feuillage desséché sur des oliviers (Olea europaea), l'une des espèces hôtes à haut risque en GB.",
      photo2Credit: "Photo : Sjor (CC BY-SA 4.0)",
      photo3Alt:
        "Gros plan d'un cercope des prés (Philaenus spumarius), insecte suceur de sève courant qui propage Xylella fastidiosa.",
      photo3Caption:
        "Cercope des prés (Philaenus spumarius), courant au Royaume-Uni, qui se nourrit de sève végétale et peut propager Xylella entre plantes hôtes.",
      photo3Credit: "Photo : Charles J. Sharp (CC BY-SA 4.0)",
      link1:
        "GOV.UK : Délivrer des passeports phytosanitaires pour vendre des plantes en Grande-Bretagne (en anglais)",
      link2:
        "GOV.UK : Plantes réglementées qui ont besoin d'un UK Plant Passport (en anglais)",
      link3: "Defra Plant Health Portal : Xylella fastidiosa",
      link4:
        "Defra Plant Health Portal : Signaler un ravageur ou une maladie suspects (en anglais)",
      link5: "Wikipédia : Xylella fastidiosa",
    },
  },
  resolveQueue: {
    bulkConfirmedEmptyInMissingDetails:
      "Confirmés vides en une fois dans À compléter",
    markedSinglePacketLotsAsEmpty: {
      one: "{count} sachet isolé marqué vide et terminé.",
      other: "{count} sachets isolés marqués vides et terminés.",
    },
    seedPacket: "Sachet de graines",
    seedLot: "Lot de graines",
    seedlings: "Plantules",
    tray: "{plantName}, plaque {containerLabel}",
    batch: "Lot",
    batch2: "{plantName}, lot {traceabilityCode}",
    plant: "Plante",
    unmeasuredSowings: {
      one: "Semis non mesuré : {part}.",
      other: "Semis non mesurés : {parts}.",
    },
    updatedToLeft: "{label} mis à jour, il reste {parsedAmount}.",
    discardedFromMissingDetails: "Jeté depuis À compléter",
    isMarkedAsDiscarded: "{item} est marqué comme jeté.",
    isNowMatchedToAPlant: "{item} est maintenant associé à une plante.",
    messageCopied: "Message copié.",
    recordedThatYouAskedTheSupplier:
      "Votre demande au fournisseur pour {item} est enregistrée. Ceci reste ouvert jusqu'à l'arrivée du passeport.",
    recordedPhytosanitaryCertificateFor:
      "Certificat phytosanitaire {ppCertNumber} enregistré pour {item}.",
    recordedTheReceivedPlantPassportFor:
      "Passeport phytosanitaire reçu enregistré pour {item}.",
    countedPlantsIn: {
      one: "{count} plante comptée dans {label}",
      other: "{count} plantes comptées dans {label}",
    },
    savedPlantsInTrayOnThis: {
      one: "{count} plante enregistrée pour la plaque {label} sur cet appareil.",
      other:
        "{count} plantes enregistrées pour la plaque {label} sur cet appareil.",
    },
    savedPlantsInTray: {
      one: "{count} plante enregistrée pour la plaque {label}.",
      other: "{count} plantes enregistrées pour la plaque {label}.",
    },
    someoneElseHasAlreadyAnsweredFor:
      "Quelqu'un d'autre a déjà répondu pour le lot {traceabilityCode}, il n'est donc plus dans cette liste.",
    theCostForBatchCouldntBe:
      "Le coût du lot {traceabilityCode} n'a pas pu être enregistré. Veuillez réessayer dans une minute.",
    batchIsSavedAsCostingNothing:
      "Il est enregistré que le lot {traceabilityCode} n'a rien coûté.",
    theCostOfBatchIsSaved: "Le coût du lot {traceabilityCode} est enregistré.",
    youveSaidNobodyKnowsWhatBatch:
      "Vous avez indiqué que personne ne sait combien a coûté le lot {traceabilityCode}.",
    filledInBotanicalNamesForAll: {
      one: "Nom botanique rempli pour {count} plante.",
      other: "Noms botaniques remplis pour les {count} plantes.",
    },
    updatedPlants: {
      one: "{count} plante mise à jour.",
      other: "{count} plantes mises à jour.",
    },
    stillNeedASpeciesCheck: {
      one: "Il reste {count} espèce à vérifier.",
      other: "Il reste {count} espèces à vérifier.",
    },
    botanicalNameSavedAs: "Nom botanique de {item} enregistré : {raw}.",
    matchedTo: "{item} associé à {scientificName}.",
    markedAsAXylellaHost: "{item} marqué comme hôte de Xylella.",
    markedAsNotAXylellaHost: "{item} marqué comme non hôte de Xylella.",
    confirmedNonHighRiskPlantsAs: {
      one: "{count} plante sans haut risque confirmée non hôte de Xylella.",
      other:
        "{count} plantes sans haut risque confirmées non hôtes de Xylella.",
    },
    markedWhether1PlantIsA:
      "Il est maintenant indiqué si 1 plante est un hôte de Xylella (vérification automatique).",
    markedWhetherAllPlantsAreXylella:
      "Il est maintenant indiqué si les {updated} plantes sont des hôtes de Xylella (vérification automatique).",
    markedWhetherPlantsAreXylellaHosts: {
      one: "Il est maintenant indiqué si {count} plante est un hôte de Xylella (vérification automatique).",
      other:
        "Il est maintenant indiqué si {count} plantes sont des hôtes de Xylella (vérification automatique).",
    },
    missingDetails: "À compléter",
    all: "Tout ({totalCount})",
    singlePacketSowingsNeedTheirEmpty:
      "Il reste à confirmer que le sachet est vide pour {count} semis faits avec un seul sachet.",
    growingPlantsNeedAFullBotanical: {
      one: "{count} plante en culture a besoin d'un nom botanique complet pour les UK Plant Passports.",
      other:
        "{count} plantes en culture ont besoin d'un nom botanique complet pour les UK Plant Passports.",
    },
    plantsHaveClearBotanicalNamesSo: {
      one: "{count} plante a un nom botanique clair, nous pouvons donc indiquer automatiquement si elle est un hôte de Xylella.",
      other:
        "{count} plantes ont un nom botanique clair, nous pouvons donc indiquer automatiquement si elles sont des hôtes de Xylella.",
    },
    unmarkedPlantsAreNotOnThe:
      "{count} plantes non renseignées ne sont pas dans la liste GB des hôtes de Xylella à haut risque.",
    excludesHighRiskXylellaHosts:
      "Sans les hôtes de Xylella à haut risque : {GB_HIGH_RISK_XYLELLA_SUMMARY}.",
    startedWithAlreadyMeasured:
      "Au départ {initialAmount} · {usedAmount} déjà mesuré.",
    startedWith: "Au départ {initialAmount}.",
    lot: "Lot {sourceReference}",
    sowBy: "À semer avant le {sowBy}",
    askedSupplierOn:
      "Demandé au fournisseur le {supplierPassportAskedOn} : {supplierPassportAskedNote}.",
    askedSupplierOn2: "Demandé au fournisseur le {supplierPassportAskedOn}.",
    sinceSownBatch:
      "{stage} depuis le {stageSince} · Semé : {sownSummary} · {locationName} · Lot {traceabilityCode}",
    sinceSown:
      "{stage} depuis le {stageSince} · Semé : {sownSummary} · {locationName}",
    sinceSownBatch2:
      "{stage} depuis le {stageSince} · Semé : {sownSummary} · Lot {traceabilityCode}",
    sinceSown2: "{stage} depuis le {stageSince} · Semé : {sownSummary}",
    sinceBatch:
      "{stage} depuis le {stageSince} · {locationName} · Lot {traceabilityCode}",
    since: "{stage} depuis le {stageSince} · {locationName}",
    sinceBatch2: "{stage} depuis le {stageSince} · Lot {traceabilityCode}",
    since2: "{stage} depuis le {stageSince}",
    sownBatch:
      "{stage} · Semé : {sownSummary} · {locationName} · Lot {traceabilityCode}",
    sown: "{stage} · Semé : {sownSummary} · {locationName}",
    sownBatch2: "{stage} · Semé : {sownSummary} · Lot {traceabilityCode}",
    sown2: "{stage} · Semé : {sownSummary}",
    batch3: "{stage} · {locationName} · Lot {traceabilityCode}",
    batch4: "{stage} · Lot {traceabilityCode}",
    supplier: "{startedAt} Fournisseur : {supplierName}.",
    currentlyOnlyOneWordGrowingIn: {
      one: "Actuellement « {botanicalName} » (un seul mot). En culture dans la plaque {trays}.",
      other:
        "Actuellement « {botanicalName} » (un seul mot). En culture dans les plaques {trays}.",
    },
    currentlyOnlyOneWord: "Actuellement « {botanicalName} » (un seul mot).",
    growingInTrays: {
      one: "{botanicalName} · En culture dans la plaque {trays}",
      other: "{botanicalName} · En culture dans les plaques {trays}",
    },
    inYourPlantList: "{botanicalName} · Dans votre liste de plantes",
    confirmedEmptyInMissingDetails: "Confirmé vide dans À compléter",
    discardPacket: "Jeter le sachet",
    saveBalance: "Enregistrer la quantité",
    savePlant: "Enregistrer la plante",
    openBatch: "Ouvrir le lot",
    copyMessage: "Copier le message",
    dateYouAsked: "Date de la demande",
    noteOptional: "Note (facultatif)",
    supplier2: "Fournisseur",
    dateReceived: "Date de réception",
    copyFromLabel: "Recopier depuis l'étiquette",
    supplierRecordSaysCheckTheLabel:
      "Les coordonnées enregistrées du fournisseur indiquent {ppHintPartB} (vérifiez l'étiquette).",
    lotNumber: "Numéro de lot",
    eGGbOrNl: "p. ex. GB ou NL",
    batchRecordSaysCheckTheLabel:
      "Les détails enregistrés du lot indiquent {ppHintPartD} (vérifiez l'étiquette).",
    saveDateAsked: "Enregistrer la date",
    savePassport: "Enregistrer le passeport",
    saveCount: "Enregistrer le comptage",
    openTray: "Ouvrir la plaque",
    whatTheCostWithVat: "Coût TTC (£) : {source}",
    saveCost: "Enregistrer le coût",
    itCostNothing: "Cela n'a rien coûté",
    iDontKnow: "Je ne sais pas",
    use: "Utiliser « {suggestedBotanicalName} »",
    noNotAHost: "Non, pas un hôte",
  },
  resolveFilterGuide: {
    hideGuide: "Masquer le guide",
    showFullGuide: "Voir le guide complet",
    whatToDoHere: "Que faire ici",
    imageDetails: "Détails de l'image",
  },
  issuePassport: {
    soldFrom: "Vente depuis {labelCode} : {what}",
    recordedAsSoldTo: "{what} : vente à {issuedTo} enregistrée.",
    goingTo: "Destinataire",
    alsoTakeThesePlantsOffThe: {
      one: "Retirer aussi {count} plante de la plaque comme vendue",
      other: "Retirer aussi ces {count} plantes de la plaque comme vendues",
    },
    issuePassport: "Délivrer le passeport",
    thePassportHasBeenIssued: "Le passeport a été délivré.",
    printItToGoWithThe:
      "Imprimez-le pour qu'il accompagne les plantes. {saleNote}",
    printItToGoWithThe2: "Imprimez-le pour qu'il accompagne les plantes.",
    passportIssued: "Passeport délivré le {issuedOn}",
    plantsTo: {
      one: "{count} plante pour {issuedTo}, {issuedOn}",
      other: "{count} plantes pour {issuedTo}, {issuedOn}",
    },
    plants: {
      one: "{count} plante, {issuedOn}",
      other: "{count} plantes, {issuedOn}",
    },
    fromIssuedBy: "De {labelCode}, délivré par {issuedBy}",
    from: "De {labelCode}",
    notUsed: "Non utilisé",
    markedNotUsedOn: "Marqué non utilisé le {voidedOn} : {voidReason}",
    printPassport: "Imprimer le passeport",
    markNotUsed: "Marquer non utilisé",
    date: "Date",
  },
  inspectionReadiness: {
    refresh: "Actualiser",
    eGSam: "p. ex. Sam",
    quickPick: "Choix rapide :",
    hi: "Bonjour {recipientName},",
    hello: "Bonjour,",
    note: "Note : {note}",
    sending: "Envoi…",
    hideDetails: "Masquer les détails",
    items: {
      one: "{count} article",
      other: "{count} articles",
    },
  },
} as const;
