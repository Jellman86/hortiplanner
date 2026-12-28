export const home = {
  greeting: "Bonjour, {name}",
  screenTitles: {
    home: "Saisir un travail",
    container: "Plaque",
    start: "Nouveau lot",
    healthCheck: "Contrôle phytosanitaire",
    camera: "Scanner",
    settings: "Paramètres",
    production: "Plaques et actions groupées",
    place: "Emplacement",
    moveMany: "Déplacer des plaques",
    labelSheets: "Étiquettes sur A4",
    plants: "Plantes",
    manage: "Gérer",
    ask: "Demander à Hortiplanner",
    needs: "À vérifier",
  },
  crumbs: {
    recordWork: "Saisir un travail",
    production: "Production",
    scan: "Scanner",
    needsALook: "À vérifier",
    plants: "Plantes",
    ask: "Demander à Hortiplanner",
    settings: "Paramètres",
  },
  topbar: {
    ask: "Demander à Hortiplanner",
    recordedWorkRegionAria: "Travail enregistré",
  },
  banners: {
    backupsStopped:
      "Les sauvegardes se sont peut-être arrêtées. Les données de la pépinière ne sont plus protégées tant que ce n'est pas rétabli.",
    backupsNeverReported:
      "Hortiplanner n'a encore reçu aucune nouvelle des sauvegardes. Vérifiez que les données de la pépinière sont bien sauvegardées.",
    seeBackups: "Voir les sauvegardes",
    sending: "Envoi…",
    sendNow: "Envoyer maintenant",
    couldntBeSaved: "Impossible d'enregistrer : {description}",
    forgetIt: "Abandonner",
    othersWaiting: {
      one: "{count} action saisie par {name} attend sur cet appareil. Elle partira quand {name} se connectera ici.",
      other:
        "{count} actions saisies par {name} attendent sur cet appareil. Elles partiront quand {name} se connectera ici.",
    },
    queueUpdateFailed:
      "Cet appareil n'a pas pu mettre à jour la file d'attente. Vérifiez l'espace disponible et réessayez.",
    queueKeepOpenFailed:
      "Cet appareil n'a pas pu mettre à jour la file d'attente. Gardez Hortiplanner ouvert et réessayez.",
    noPlaceLabel: "Aucun emplacement ne porte l'étiquette {code}.",
    againPrefix: "Encore : {description}",
    againWithLabel: "Encore : {description}{dot} Étiquette : {code}",
    undonePrefix: "Annulé : {words}",
    trayNotUndone: "{code} n'a pas été annulé. {problem}",
    undoConfirm:
      "Revenir sur « {description} » ? Touchez OK pour confirmer. L'entrée reste dans l'historique de la plaque, marquée comme annulée.",
  },
  signal: {
    noSignal: "Il n'y a pas de réseau.",
    cantReach:
      "Cet appareil n'arrive pas à joindre Hortiplanner pour le moment.",
    carryOn:
      "Vous pouvez continuer à saisir le travail sur les plaques. Il est enregistré sur cet appareil et envoyé plus tard.",
    waiting: {
      one: "{count} action attend d'être envoyée. Gardez Hortiplanner ouvert et elle partira dès que possible.",
      other:
        "{count} actions attendent d'être envoyées. Gardez Hortiplanner ouvert et elles partiront dès que possible.",
    },
    alertsNotChecked:
      "Les alertes et les tâches ne peuvent pas être vérifiées pour le moment.",
    see: "Voir ce qui attend",
    hide: "Masquer ce qui attend",
    listAria: "Travail en attente d'envoi",
  },
  gettingStartedDismissFailed:
    "La liste de mise en route a été masquée sur cet appareil, mais n'a pas pu être enregistrée sur le serveur.",
  readyNotice:
    "Tout est prêt. Quand il se passe quelque chose sur une plaque, scannez son étiquette et touchez ce qui s'est passé.",
  reloadButton: "Recharger",
  laterButton: "Plus tard",
  waitingBlockedAll: {
    one: "{count} saisie attend derrière un travail qui n'a pas pu être enregistré. Utilisez « Réessayer » ou « Abandonner » ci-dessous pour qu'elle parte.",
    other:
      "{count} saisies attendent derrière un travail qui n'a pas pu être enregistré. Utilisez « Réessayer » ou « Abandonner » ci-dessous pour qu'elles partent.",
  },
  waitingBlockedSome: {
    one: "{count} saisie attend d'être envoyée ({blocked} derrière le travail ci-dessous qui n'a pas pu être enregistré). Gardez Hortiplanner ouvert quand vous retrouvez du réseau, et utilisez « Réessayer » ou « Abandonner » ci-dessous pour ce qui n'a pas pu être enregistré.",
    other:
      "{count} saisies attendent d'être envoyées ({blocked} derrière le travail ci-dessous qui n'a pas pu être enregistré). Gardez Hortiplanner ouvert quand vous retrouvez du réseau, et utilisez « Réessayer » ou « Abandonner » ci-dessous pour ce qui n'a pas pu être enregistré.",
  },
  unsavedPhotosOneTray: {
    one: "{count} photo n'est pas encore enregistrée. Gardez Hortiplanner ouvert et revenez à sa plaque quand vous avez du réseau pour réessayer.",
    other:
      "{count} photos ne sont pas encore enregistrées. Gardez Hortiplanner ouvert et revenez à leur plaque quand vous avez du réseau pour réessayer.",
  },
  unsavedPhotosMultiTrays: {
    one: "{count} photo n'est pas encore enregistrée. Gardez Hortiplanner ouvert et revenez à sa plaque quand vous avez du réseau pour réessayer.",
    other:
      "{count} photos ne sont pas encore enregistrées. Gardez Hortiplanner ouvert et revenez à leurs plaques quand vous avez du réseau pour réessayer.",
  },
  otherWaitingNamed: {
    one: "{count} saisie de {name} attend sur cet appareil. Elle partira quand {name} se connectera ici.",
    other:
      "{count} saisies de {name} attendent sur cet appareil. Elles partiront quand {name} se connectera ici.",
  },
  otherWaitingAnonymous: {
    one: "{count} saisie précédente attend sur cet appareil. Elle partira quand la personne qui l'a faite se connectera ici.",
    other:
      "{count} saisies précédentes attendent sur cet appareil. Elles partiront quand la personne qui les a faites se connectera ici.",
  },
  signOutWaitingWorkSentence: {
    one: "{count} saisie de votre part attend encore d'être envoyée et partira à votre prochaine connexion sur cet appareil.",
    other:
      "{count} saisies de votre part attendent encore d'être envoyées et partiront à votre prochaine connexion sur cet appareil.",
  },
  signOutWaitingPhotosSentence: {
    one: "{count} photo non enregistrée sur cet appareil sera perdue si vous vous déconnectez.",
    other:
      "{count} photos non enregistrées sur cet appareil seront perdues si vous vous déconnectez.",
  },
  signOutWaitingBoth: "{waiting} {photos} Se déconnecter quand même ?",
  signOutWaitingOnlyWork: {
    one: "{count} saisie de votre part attend encore d'être envoyée et partira à votre prochaine connexion sur cet appareil. Se déconnecter quand même ?",
    other:
      "{count} saisies de votre part attendent encore d'être envoyées et partiront à votre prochaine connexion sur cet appareil. Se déconnecter quand même ?",
  },
  signOutWaitingOnlyPhotos: {
    one: "{count} photo non enregistrée sur cet appareil sera perdue si vous vous déconnectez. Se déconnecter quand même ?",
    other:
      "{count} photos non enregistrées sur cet appareil seront perdues si vous vous déconnectez. Se déconnecter quand même ?",
  },
  signOutEverywhereBoth:
    "Se déconnecter sur cet appareil et sur tous les autres téléphones et ordinateurs où vous êtes connecté ? {waiting} {photos}",
  signOutEverywhereWork: {
    one: "Se déconnecter sur cet appareil et sur tous les autres téléphones et ordinateurs où vous êtes connecté ? {count} saisie de votre part attend encore d'être envoyée et partira à votre prochaine connexion sur cet appareil.",
    other:
      "Se déconnecter sur cet appareil et sur tous les autres téléphones et ordinateurs où vous êtes connecté ? {count} saisies de votre part attendent encore d'être envoyées et partiront à votre prochaine connexion sur cet appareil.",
  },
  signOutEverywherePhotos: {
    one: "Se déconnecter sur cet appareil et sur tous les autres téléphones et ordinateurs où vous êtes connecté ? {count} photo non enregistrée sur cet appareil sera perdue.",
    other:
      "Se déconnecter sur cet appareil et sur tous les autres téléphones et ordinateurs où vous êtes connecté ? {count} photos non enregistrées sur cet appareil seront perdues.",
  },
  signOutEverywhereFailed:
    "Les autres appareils n'ont pas pu être déconnectés. Veuillez réessayer.",
  done: {
    savedOnDevice: "{message}. Enregistré sur cet appareil pour l'instant.",
    seeTraysAt: "Voir les plaques à {place}",
    undoQueuedFor:
      "Annulation enregistrée sur cet appareil pour l'instant : {words}",
  },
  lookup: {
    heading: "Trouver une plaque ou un emplacement",
    useCamera: "Utiliser la caméra",
    codeLabel: "Scannez une étiquette ou saisissez son code",
    codePlaceholderShort: "C000012",
    codePlaceholderLong: "Code de plaque ou d'emplacement",
    codeEmptyAlert:
      "Le champ est vide. Scannez une étiquette ou saisissez le code imprimé, par exemple C000012 pour une plaque ou P0003 pour un emplacement.",
    openLabelButton: "Ouvrir cette étiquette",
    findTrayLabel: "Pas d'étiquette ? Trouver une plaque",
    findTrayPlaceholder: "Plante, emplacement ou code",
    findTrayEmpty:
      "Aucune plaque ne correspond. Essayez le nom de la plante ou appuyez sur la loupe en haut.",
    fromDeviceNotice:
      "Les dernières plaques n'ont pas pu être chargées, la recherche porte donc sur celles enregistrées en dernier sur cet appareil.",
    traysFoundAria: "Plaques trouvées",
    emptyContainer: "Vide",
    noPlaceRecorded: "Aucun emplacement enregistré",
    showingFirst:
      "Affichage des {shown} premiers sur {total}. Tapez davantage pour affiner.",
  },
  startSomethingNew: {
    heading: "Commencer autre chose",
    printLabelsA4: "Imprimer des étiquettes sur A4",
    printLabelsA4Hint:
      "Imprimez des étiquettes de plaques, d'emplacements ou de plantes sur des planches autocollantes.",
  },
  recent: {
    heading: "Récent",
    doItAgain: "Recommencer",
    showFewer: "Afficher moins d'entrées",
    showAll: "Afficher tout le travail récent",
    showMore: "Voir plus de travaux récents",
    loadMore: "Charger plus de travaux récents",
    loadMoreFailed:
      "Les travaux plus anciens n'ont pas pu être chargés. Veuillez réessayer dans un instant.",
    olderWorkHint:
      "Les travaux plus anciens se trouvent dans l'historique de la plaque.",
    undoAll: "Tout annuler ({count})",
    hideTrays: "Masquer les plaques",
    showTrays: {
      one: "Voir {count} plaque",
      other: "Voir {count} plaques",
    },
    confirmUndoGroup:
      "Revenir sur « {summary} » ? Touchez OK pour confirmer. Chaque saisie reste dans l'historique de sa plaque, marquée comme annulée.",
    empty:
      "Rien n'a encore été enregistré. Scannez une étiquette, trouvez une plaque ou démarrez un nouveau lot.",
    printLabel: "Imprimer l'étiquette",
    printLabelCode: "Imprimer l'étiquette {code}",
  },
  benchBar: {
    regionAria: "Stades de la pépinière",
    numbersFrom: "Ces chiffres ont été relevés {when}.",
    numbersNotKnown:
      "Ces chiffres ne peuvent pas être affichés pour le moment.",
    buying: "Achats",
    seedStore: "Réserve de graines",
    growing: "Culture",
    ready: "Prêt",
    plantLinesWaiting: {
      one: "ligne de plantes en attente",
      other: "lignes de plantes en attente",
    },
    invoicesLogged: {
      one: "facture enregistrée",
      other: "factures enregistrées",
    },
    packetsToCheck: {
      one: "{count} sachet · {uncertain} à vérifier",
      other: "{count} sachets · {uncertain} à vérifier",
    },
    packetsReadyToSow: {
      one: "sachet prêt à semer",
      other: "sachets prêts à semer",
    },
    traysGrowing: {
      one: "plaque en culture",
      other: "plaques en culture",
    },
    traysReadyToSell: {
      one: "plaque prête à la vente",
      other: "plaques prêtes à la vente",
    },
  },
  jobsDue: {
    needsAttention: "À régler d'abord",
    needsALook: "À vérifier",
    goTo: "Aller à {place}",
    alertsRefreshFailed:
      "Impossible d'actualiser les alertes. Ouvrez la cloche pour réessayer.",
    jobsRefreshFailed:
      "Impossible d'actualiser les tâches. Vérifiez la connexion et réessayez.",
    jobDoneStatus: "{title} est terminée.",
    markDoneFailed: "Impossible de marquer cette tâche comme terminée.",
    markDoneOffline: "Une connexion est nécessaire pour valider une tâche.",
    undoTooLate:
      "Impossible d'annuler : une tâche ne peut être annulée que pendant un quart d'heure.",
    undoOffline: "Une connexion est nécessaire pour annuler.",
    heading: "Tâches à faire",
    noneDueToday: "Aucune tâche prévue aujourd'hui.",
    daysLate: {
      one: "{count} jour de retard",
      other: "{count} jours de retard",
    },
    dueToday: "Pour aujourd'hui",
    lastDone: "fait {day}",
    lastDoneBy: "fait {day} par {by}",
    showFewerJobs: "Afficher moins de tâches",
    showAllJobsDue: {
      one: "Afficher la tâche à faire ({count})",
      other: "Afficher les {count} tâches à faire",
    },
    seeAllJobs: "Voir toutes les tâches",
    todayHeading: "Aujourd'hui",
    upToDate: "Vous êtes à jour. Rien ne vous attend ici.",
    upToDateStaff: "Aucune tâche n'est prévue aujourd'hui.",
  },
  needs: {
    heading: "À vérifier",
    viewAria: "Vue À vérifier",
    alertsTab: "Alertes",
    missingDetailsTab: "À compléter",
    checkFailed:
      "Impossible de vérifier cette liste pour le moment. Réessayez dans une minute.",
    offlineCheckedAt:
      "Dernière vérification de cette liste à {checked}, et pas de réseau pour la relancer.",
    offlineNeedsSignal: "Cette liste nécessite une connexion.",
    needsAttention: "À régler d'abord",
    housekeeping: "Entretien",
    nothingNeedsALook: "Rien n'est à vérifier pour le moment.",
    nothingNeedsALookStaff:
      "Aucun rappel pour vous en ce moment. Ceux sur la santé des végétaux et les papiers vont au propriétaire.",
    openMissingDetails: "Ouvrir À compléter ({count})",
    placeNames: {
      record: "Saisir un travail",
      data: "Données et sauvegardes",
      nursery: "Coordonnées de la pépinière",
      register: "Registre phytosanitaire",
      plants: "Plantes",
      climate: "Climat",
      invoices: "Factures client",
      production: "Production",
      "seed-stock": "Réserve de graines",
      jobs: "Tâches",
      costs: "Coûts à compléter",
      resolve: "À compléter",
    },
    kickers: {
      syncIssue: "Problème de synchro",
      backups: "Sauvegardes",
      plantHealth: "Santé des végétaux",
      passports: "Passeports",
      seedStore: "Réserve de graines",
      jobs: "Tâches",
      traceability: "Provenance",
      costs: "Coûts",
      invoices: "Factures client",
      production: "Production",
      climate: "Climat",
      other: "Autre",
    },
    actions: {
      reviewUnsaved: "Vérifier le travail non envoyé",
      checkBackups: "Vérifier les sauvegardes",
      viewHeldTrays: "Voir les plaques bloquées",
      openConsignments: "Ouvrir Expéditions",
      updateNurseryDetails: "Mettre à jour les coordonnées",
      updateRenewalDate: "Mettre à jour la date de renouvellement",
      checkPlantHealth: "Contrôler la santé des végétaux",
      recordPassports: "Enregistrer les passeports",
      addBotanicalNames: "Ajouter les noms botaniques",
      checkXylella: "Vérifier les hôtes Xylella",
      checkSeedStore: "Vérifier la réserve de graines",
      viewLateJobs: "Voir les tâches en retard",
      openRecordWork: "Ouvrir Saisir un travail",
      linkSeedAndInvoices: "Indiquer leur provenance",
      fillInCosts: "Compléter les coûts",
      viewOverdueInvoices: "Voir les factures client en retard",
      countSeedlings: "Compter les plantules",
      reviewReadyTrays: "Revoir les plaques prêtes",
      checkSeedPackets: "Vérifier les sachets de graines",
      openClimate: "Ouvrir Climat",
    },
    refusedTitle: {
      one: "{count} action saisie n'a pas pu être enregistrée",
      other: "{count} actions saisies n'ont pas pu être enregistrées",
    },
    refusedWhy: {
      one: "Elle reste sur cet appareil. Vous pouvez la renvoyer ou l'abandonner depuis Saisir un travail.",
      other:
        "Elles restent sur cet appareil. Vous pouvez les renvoyer ou les abandonner depuis Saisir un travail.",
    },
    bellName: {
      zero: "À vérifier, rien pour le moment",
      one: "À vérifier, {count} point",
      other: "À vérifier, {count} points",
    },
    announcementOne: "Quelque chose de nouveau est à vérifier : {title}.",
    announcementMany: {
      one: "{count} autre point est à vérifier.",
      other: "{count} autres points sont à vérifier.",
    },
  },
  camera: {
    scanHeading: "Scanner une étiquette",
    fallbackHeading: "Trouver une plaque ou un emplacement",
    stopCamera: "Arrêter la caméra",
    unavailable: "La caméra n'est pas disponible",
    stillUnavailable: "La caméra n'est toujours pas disponible",
    continuousUnavailable:
      "La caméra n'est pas disponible. Vérifiez qu'Hortiplanner est autorisé à l'utiliser.",
    startingCamera: "Démarrage de la caméra…",
    tryCameraAgain: "Réessayer la caméra",
    typeInstead: "Saisir plutôt le code",
    useTheCamera: "Utiliser la caméra",
    instructions: "Placez le code carré de l'étiquette face à la caméra.",
    problems: {
      notAllowed:
        "Hortiplanner n'est pas autorisé à utiliser la caméra. Vous pouvez saisir le code ou chercher la plaque ci-dessous. Pour scanner, autorisez la caméra dans les réglages du navigateur puis réessayez.",
      notFound:
        "Aucune caméra n'a été détectée sur cet appareil. Vous pouvez saisir le code ou chercher la plaque ci-dessous.",
      inUse:
        "La caméra n'a pas démarré : une autre application l'utilise peut-être. Saisissez le code, cherchez la plaque ci-dessous, ou fermez l'autre application et réessayez.",
      generic:
        "La caméra n'a pas démarré. Vous pouvez saisir le code, chercher la plaque ci-dessous ou réessayer la caméra.",
    },
  },
} as const;
