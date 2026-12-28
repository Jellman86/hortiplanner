export const home = {
  greeting: "Hallo, {name}",
  screenTitles: {
    home: "Arbeit erfassen",
    container: "Schale",
    start: "Neue Charge",
    healthCheck: "Pflanzengesundheitskontrolle",
    camera: "Scannen",
    settings: "Einstellungen",
    production: "Schalen & Sammelarbeiten",
    place: "Standort",
    moveMany: "Schalen umstellen",
    labelSheets: "Etiketten auf A4",
    plants: "Pflanzen",
    manage: "Verwalten",
    ask: "Hortiplanner fragen",
    needs: "Bitte prüfen",
  },
  crumbs: {
    recordWork: "Arbeit erfassen",
    production: "Produktion",
    scan: "Scannen",
    needsALook: "Bitte prüfen",
    plants: "Pflanzen",
    ask: "Hortiplanner fragen",
    settings: "Einstellungen",
  },
  topbar: {
    ask: "Hortiplanner fragen",
    recordedWorkRegionAria: "Erfasste Arbeit",
  },
  banners: {
    backupsStopped:
      "Die Backups laufen möglicherweise nicht mehr. Die Daten der Gärtnerei sind erst wieder geschützt, wenn das behoben ist.",
    backupsNeverReported:
      "Hortiplanner hat noch keine Rückmeldung von den Backups erhalten. Bitte prüfe, ob die Daten der Gärtnerei gesichert werden.",
    seeBackups: "Backups ansehen",
    sending: "Wird gesendet…",
    sendNow: "Jetzt senden",
    couldntBeSaved: "Konnte nicht gespeichert werden: {description}",
    forgetIt: "Verwerfen",
    othersWaiting: {
      one: "{count} Eintrag von {name} wartet auf diesem Gerät. Er wird gesendet, sobald {name} sich hier anmeldet.",
      other:
        "{count} Einträge von {name} warten auf diesem Gerät. Sie werden gesendet, sobald {name} sich hier anmeldet.",
    },
    queueUpdateFailed:
      "Dieses Gerät konnte seine wartende Arbeit nicht aktualisieren. Prüfe den Speicherplatz und versuche es erneut.",
    queueKeepOpenFailed:
      "Dieses Gerät konnte seine wartende Arbeit nicht aktualisieren. Lass Hortiplanner geöffnet und versuche es erneut.",
    noPlaceLabel: "Kein Standort hat das Etikett {code}.",
    againPrefix: "Nochmal: {description}",
    againWithLabel: "Nochmal: {description}{dot} Etikett: {code}",
    undonePrefix: "Rückgängig gemacht: {words}",
    trayNotUndone: "{code} wurde nicht rückgängig gemacht. {problem}",
    undoConfirm:
      '"{description}" rückgängig machen? Der Eintrag bleibt als rückgängig markiert im Verlauf der Schale.',
  },
  signal: {
    noSignal: "Es gibt keinen Empfang.",
    cantReach: "Dieses Gerät erreicht Hortiplanner gerade nicht.",
    carryOn:
      "Du kannst weiter Arbeit an Schalen erfassen. Sie wird auf diesem Gerät gespeichert und später gesendet.",
    waiting: {
      one: "{count} Eintrag wartet auf das Senden. Lass Hortiplanner geöffnet, dann wird er gesendet, sobald es geht.",
      other:
        "{count} Einträge warten auf das Senden. Lass Hortiplanner geöffnet, dann werden sie gesendet, sobald es geht.",
    },
    alertsNotChecked:
      "Hinweise und Aufgaben können gerade nicht geprüft werden.",
    see: "Wartendes ansehen",
    hide: "Wartendes ausblenden",
    listAria: "Arbeit, die auf das Senden wartet",
  },
  gettingStartedDismissFailed:
    "Die Einrichtungsliste ist auf diesem Gerät ausgeblendet, konnte aber gerade nicht auf dem Server gespeichert werden.",
  readyNotice:
    "Alles bereit. Wenn mit einer Schale etwas passiert, scanne ihr Etikett und tippe an, was passiert ist.",
  reloadButton: "Neu laden",
  laterButton: "Später",
  waitingBlockedAll: {
    one: "1 Eintrag wartet hinter Arbeit, die nicht gespeichert werden konnte. Mit „Erneut versuchen“ oder „Verwerfen“ unten kann er gesendet werden.",
    other:
      "{count} Einträge warten hinter Arbeit, die nicht gespeichert werden konnte. Mit „Erneut versuchen“ oder „Verwerfen“ unten können sie gesendet werden.",
  },
  waitingBlockedSome: {
    one: "1 Eintrag wartet auf das Senden ({blocked} hinter Arbeit, die unten nicht gespeichert werden konnte). Lass Hortiplanner offen, sobald du wieder Empfang hast, und nutze unten „Erneut versuchen“ oder „Verwerfen“ für alles, was nicht gespeichert werden konnte.",
    other:
      "{count} Einträge warten auf das Senden ({blocked} hinter Arbeit, die unten nicht gespeichert werden konnte). Lass Hortiplanner offen, sobald du wieder Empfang hast, und nutze unten „Erneut versuchen“ oder „Verwerfen“ für alles, was nicht gespeichert werden konnte.",
  },
  unsavedPhotosOneTray: {
    one: "1 Foto ist noch nicht gespeichert. Lass Hortiplanner offen und geh zurück zu seiner Schale, sobald du Empfang hast, um es noch einmal zu versuchen.",
    other:
      "{count} Fotos sind noch nicht gespeichert. Lass Hortiplanner offen und geh zurück zu ihrer Schale, sobald du Empfang hast, um es noch einmal zu versuchen.",
  },
  unsavedPhotosMultiTrays: {
    one: "1 Foto ist noch nicht gespeichert. Lass Hortiplanner offen und geh zurück zu seiner Schale, sobald du Empfang hast, um es noch einmal zu versuchen.",
    other:
      "{count} Fotos sind noch nicht gespeichert. Lass Hortiplanner offen und geh zurück zu ihren Schalen, sobald du Empfang hast, um es noch einmal zu versuchen.",
  },
  otherWaitingNamed: {
    one: "1 von {name} erfasster Eintrag wartet auf diesem Gerät. Er wird gesendet, wenn {name} sich hier anmeldet.",
    other:
      "{count} von {name} erfasste Einträge warten auf diesem Gerät. Sie werden gesendet, wenn {name} sich hier anmeldet.",
  },
  otherWaitingAnonymous: {
    one: "1 früher erfasster Eintrag wartet auf diesem Gerät. Er wird gesendet, wenn sich die Person hier anmeldet, die ihn erfasst hat.",
    other:
      "{count} früher erfasste Einträge warten auf diesem Gerät. Sie werden gesendet, wenn sich die Person hier anmeldet, die sie erfasst hat.",
  },
  signOutWaitingWorkSentence: {
    one: "1 von dir erfasster Eintrag wartet noch auf das Senden und geht raus, wenn du dich das nächste Mal auf diesem Gerät anmeldest.",
    other:
      "{count} von dir erfasste Einträge warten noch auf das Senden und gehen raus, wenn du dich das nächste Mal auf diesem Gerät anmeldest.",
  },
  signOutWaitingPhotosSentence: {
    one: "1 nicht gespeichertes Foto auf diesem Gerät geht verloren, wenn du dich abmeldest.",
    other:
      "{count} nicht gespeicherte Fotos auf diesem Gerät gehen verloren, wenn du dich abmeldest.",
  },
  signOutWaitingBoth: "{waiting} {photos} Trotzdem abmelden?",
  signOutWaitingOnlyWork: {
    one: "1 von dir erfasster Eintrag wartet noch auf das Senden und geht raus, wenn du dich das nächste Mal auf diesem Gerät anmeldest. Trotzdem abmelden?",
    other:
      "{count} von dir erfasste Einträge warten noch auf das Senden und gehen raus, wenn du dich das nächste Mal auf diesem Gerät anmeldest. Trotzdem abmelden?",
  },
  signOutWaitingOnlyPhotos: {
    one: "1 nicht gespeichertes Foto auf diesem Gerät geht verloren, wenn du dich abmeldest. Trotzdem abmelden?",
    other:
      "{count} nicht gespeicherte Fotos auf diesem Gerät gehen verloren, wenn du dich abmeldest. Trotzdem abmelden?",
  },
  signOutEverywhereBoth:
    "Auf diesem Gerät und allen anderen Handys und Computern abmelden, auf denen du angemeldet bist? {waiting} {photos}",
  signOutEverywhereWork: {
    one: "Auf diesem Gerät und allen anderen Handys und Computern abmelden, auf denen du angemeldet bist? 1 von dir erfasster Eintrag wartet noch auf das Senden und geht raus, wenn du dich das nächste Mal auf diesem Gerät anmeldest.",
    other:
      "Auf diesem Gerät und allen anderen Handys und Computern abmelden, auf denen du angemeldet bist? {count} von dir erfasste Einträge warten noch auf das Senden und gehen raus, wenn du dich das nächste Mal auf diesem Gerät anmeldest.",
  },
  signOutEverywherePhotos: {
    one: "Auf diesem Gerät und allen anderen Handys und Computern abmelden, auf denen du angemeldet bist? 1 nicht gespeichertes Foto auf diesem Gerät geht verloren, wenn du dich abmeldest.",
    other:
      "Auf diesem Gerät und allen anderen Handys und Computern abmelden, auf denen du angemeldet bist? {count} nicht gespeicherte Fotos auf diesem Gerät gehen verloren, wenn du dich abmeldest.",
  },
  signOutEverywhereFailed:
    "Andere Geräte konnten gerade nicht abgemeldet werden. Bitte versuche es noch einmal.",
  done: {
    savedOnDevice: "{message}. Vorerst auf diesem Gerät gespeichert.",
    seeTraysAt: "Schalen an {place} ansehen",
    undoQueuedFor:
      "Rückgängigmachen vorerst auf diesem Gerät gespeichert: {words}",
  },
  lookup: {
    heading: "Schale oder Standort finden",
    useCamera: "Kamera nutzen",
    codeLabel: "Etikett scannen oder Code eingeben",
    codePlaceholderShort: "C000012",
    codePlaceholderLong: "Schalen- oder Standortcode",
    codeEmptyAlert:
      "Das Feld ist leer. Scanne ein Etikett oder gib den aufgedruckten Code ein, z. B. C000012 für eine Schale oder P0003 für einen Standort.",
    openLabelButton: "Dieses Etikett öffnen",
    findTrayLabel: "Kein Etikett? Schale suchen",
    findTrayPlaceholder: "Pflanze, Standort oder Code",
    findTrayEmpty:
      "Dazu findet sich keine Schale. Versuche es mit dem Pflanzennamen oder tippe oben auf die Lupe.",
    fromDeviceNotice:
      "Die neuesten Schalen konnten gerade nicht geladen werden. Gesucht wird in den zuletzt auf diesem Gerät gespeicherten Schalen.",
    traysFoundAria: "Gefundene Schalen",
    emptyContainer: "Leer",
    noPlaceRecorded: "Kein Standort erfasst",
    showingFirst:
      "Es werden die ersten {shown} von {total} angezeigt. Tippe mehr ein, um einzugrenzen.",
  },
  startSomethingNew: {
    heading: "Etwas Neues beginnen",
    printLabelsA4: "Etiketten auf A4 drucken",
    printLabelsA4Hint:
      "Drucke Schalen-, Standort- oder Pflanzenetiketten auf Etikettenbögen.",
  },
  recent: {
    heading: "Zuletzt",
    doItAgain: "Nochmal machen",
    showFewer: "Weniger Einträge anzeigen",
    showAll: "Alle letzten Arbeiten anzeigen",
    showMore: "Mehr aktuelle Arbeiten zeigen",
    loadMore: "Mehr aktuelle Arbeiten laden",
    loadMoreFailed:
      "Ältere Arbeiten konnten gerade nicht geladen werden. Bitte versuche es gleich noch einmal.",
    olderWorkHint: "Ältere Arbeiten findest du im Verlauf der Schale.",
    undoAll: "Alle {count} rückgängig machen",
    hideTrays: "Schalen ausblenden",
    showTrays: {
      one: "1 Schale zeigen",
      other: "{count} Schalen zeigen",
    },
    confirmUndoGroup:
      "„{summary}“ rückgängig machen? Jeder Eintrag bleibt im Verlauf seiner Schale und wird als rückgängig gemacht gekennzeichnet.",
    empty:
      "Es wurde noch nichts erfasst. Scanne ein Etikett, suche eine Schale oder starte eine neue Charge.",
    printLabel: "Etikett drucken",
    printLabelCode: "Etikett {code} drucken",
  },
  benchBar: {
    regionAria: "Gärtnerei-Stufen",
    numbersFrom: "Diese Zahlen wurden {when} geladen.",
    numbersNotKnown: "Diese Zahlen können gerade nicht angezeigt werden.",
    buying: "Einkauf",
    seedStore: "Saatgutlager",
    growing: "Kulturführung",
    ready: "Verkaufsfertig",
    plantLinesWaiting: {
      one: "Pflanzenposten wartet",
      other: "Pflanzenposten warten",
    },
    invoicesLogged: {
      one: "Rechnung erfasst",
      other: "Rechnungen erfasst",
    },
    packetsToCheck: {
      one: "{count} Tüte · {uncertain} prüfen",
      other: "{count} Tüten · {uncertain} prüfen",
    },
    packetsReadyToSow: {
      one: "Tüte bereit zur Aussaat",
      other: "Tüten bereit zur Aussaat",
    },
    traysGrowing: {
      one: "Schale in Kultur",
      other: "Schalen in Kultur",
    },
    traysReadyToSell: {
      one: "Schale verkaufsfertig",
      other: "Schalen verkaufsfertig",
    },
  },
  jobsDue: {
    needsAttention: "Zuerst klären",
    needsALook: "Bitte prüfen",
    goTo: "{place} öffnen",
    alertsRefreshFailed:
      "Die Hinweise konnten nicht aktualisiert werden. Öffne die Glocke, um erneut zu prüfen.",
    jobsRefreshFailed:
      "Die Aufgaben konnten nicht aktualisiert werden. Prüfe deine Verbindung und versuche es erneut.",
    jobDoneStatus: "{title} ist erledigt.",
    markDoneFailed: "Das konnte nicht als erledigt markiert werden.",
    markDoneOffline: "Zum Abhaken einer Aufgabe brauchst du eine Verbindung.",
    undoTooLate:
      "Das kann nicht mehr rückgängig gemacht werden, weil eine Aufgabe nur eine Viertelstunde lang zurückgenommen werden kann.",
    undoOffline: "Zum Rückgängigmachen brauchst du eine Verbindung.",
    heading: "Fällige Aufgaben",
    noneDueToday: "Heute sind keine Aufgaben fällig.",
    daysLate: {
      one: "{count} Tag überfällig",
      other: "{count} Tage überfällig",
    },
    dueToday: "Heute fällig",
    lastDone: "zuletzt erledigt {day}",
    lastDoneBy: "zuletzt erledigt {day} von {by}",
    showFewerJobs: "Weniger Aufgaben anzeigen",
    showAllJobsDue: {
      one: "{count} fällige Aufgabe anzeigen",
      other: "Alle {count} fälligen Aufgaben anzeigen",
    },
    seeAllJobs: "Alle Aufgaben ansehen",
    todayHeading: "Heute",
    upToDate: "Alles erledigt. Hier wartet gerade nichts auf dich.",
    upToDateStaff: "Heute sind keine Aufgaben fällig.",
  },
  needs: {
    heading: "Bitte prüfen",
    viewAria: "Ansicht Bitte prüfen",
    alertsTab: "Hinweise",
    missingDetailsTab: "Fehlende Daten",
    checkFailed:
      "Diese Liste konnte gerade nicht geprüft werden. Bitte versuche es in einer Minute erneut.",
    offlineCheckedAt:
      "Diese Liste wurde zuletzt um {checked} geprüft, und es gibt kein Signal zum Aktualisieren.",
    offlineNeedsSignal: "Diese Liste braucht eine Verbindung.",
    needsAttention: "Zuerst klären",
    housekeeping: "Pflege & Ordnung",
    nothingNeedsALook: "Gerade braucht nichts deine Aufmerksamkeit.",
    nothingNeedsALookStaff:
      "Für dich gibt es gerade keine Erinnerungen. Die zu Pflanzengesundheit und Papieren bekommt der Inhaber.",
    openMissingDetails: "Fehlende Daten öffnen ({count})",
    placeNames: {
      record: "Arbeit erfassen",
      data: "Daten und Backups",
      nursery: "Gärtnereidaten",
      register: "Pflanzengesundheitsregister",
      plants: "Pflanzen",
      climate: "Klima",
      invoices: "Kundenrechnungen",
      production: "Produktion",
      "seed-stock": "Saatgutlager",
      jobs: "Aufgaben",
      costs: "Fehlende Kosten",
      resolve: "Fehlende Daten",
    },
    kickers: {
      syncIssue: "Synchronisierung",
      backups: "Backups",
      plantHealth: "Pflanzengesundheit",
      passports: "Pflanzenpässe",
      seedStore: "Saatgutlager",
      jobs: "Aufgaben",
      traceability: "Herkunft",
      costs: "Kosten",
      invoices: "Kundenrechnungen",
      production: "Produktion",
      climate: "Klima",
      other: "Sonstiges",
    },
    actions: {
      reviewUnsaved: "Ungespeicherte Arbeit prüfen",
      checkBackups: "Backups prüfen",
      viewHeldTrays: "Gesperrte Schalen ansehen",
      openConsignments: "Lieferungen öffnen",
      updateNurseryDetails: "Gärtnereidaten aktualisieren",
      updateRenewalDate: "Verlängerungsdatum aktualisieren",
      checkPlantHealth: "Pflanzengesundheit prüfen",
      recordPassports: "Pflanzenpässe erfassen",
      addBotanicalNames: "Botanische Namen ergänzen",
      checkXylella: "Xylella-Wirte prüfen",
      checkSeedStore: "Saatgutlager prüfen",
      viewLateJobs: "Überfällige Aufgaben ansehen",
      openRecordWork: "Arbeit erfassen öffnen",
      linkSeedAndInvoices: "Herkunft angeben",
      fillInCosts: "Kosten nachtragen",
      viewOverdueInvoices: "Überfällige Kundenrechnungen ansehen",
      countSeedlings: "Sämlinge zählen",
      reviewReadyTrays: "Verkaufsfertige Schalen prüfen",
      checkSeedPackets: "Samentüten prüfen",
      openClimate: "Klima öffnen",
    },
    refusedTitle: {
      one: "{count} erfasster Eintrag konnte nicht gespeichert werden",
      other: "{count} erfasste Einträge konnten nicht gespeichert werden",
    },
    refusedWhy: {
      one: "Er liegt noch auf diesem Gerät. Du kannst ihn unter Arbeit erfassen erneut senden oder verwerfen.",
      other:
        "Sie liegen noch auf diesem Gerät. Du kannst jeden Eintrag unter Arbeit erfassen erneut senden oder verwerfen.",
    },
    bellName: {
      zero: "Bitte prüfen, gerade nichts offen",
      one: "Bitte prüfen, {count} Eintrag",
      other: "Bitte prüfen, {count} Einträge",
    },
    announcementOne: "Etwas Neues braucht einen Blick: {title}.",
    announcementMany: {
      one: "{count} weiterer Punkt ist zu prüfen.",
      other: "{count} weitere Punkte sind zu prüfen.",
    },
  },
  camera: {
    scanHeading: "Etikett scannen",
    fallbackHeading: "Schale oder Standort finden",
    stopCamera: "Kamera stoppen",
    unavailable: "Die Kamera ist nicht verfügbar",
    stillUnavailable: "Die Kamera ist weiterhin nicht verfügbar",
    continuousUnavailable:
      "Die Kamera ist nicht verfügbar. Prüfe, ob Hortiplanner sie nutzen darf.",
    startingCamera: "Kamera wird gestartet…",
    tryCameraAgain: "Kamera erneut versuchen",
    typeInstead: "Code stattdessen eingeben",
    useTheCamera: "Kamera nutzen",
    instructions:
      "Halte den quadratischen Code auf dem Etikett vor die Kamera.",
    problems: {
      notAllowed:
        "Hortiplanner darf die Kamera nicht nutzen. Du kannst den Code unten eintippen oder die Schale suchen. Zum Scannen erlaube die Kamera in den Browsereinstellungen und versuche es erneut.",
      notFound:
        "Auf diesem Gerät wurde keine Kamera gefunden. Du kannst den Code unten eintippen oder die Schale suchen.",
      inUse:
        "Die Kamera ist nicht gestartet, eventuell nutzt eine andere App sie. Du kannst den Code unten eintippen, die Schale suchen oder die andere App schließen und es erneut versuchen.",
      generic:
        "Die Kamera ist nicht gestartet. Du kannst den Code unten eintippen, die Schale suchen oder die Kamera erneut versuchen.",
    },
  },
} as const;
