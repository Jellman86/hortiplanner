export const production = {
  layouts: {
    list: "Liste",
    cards: "Karten",
    table: "Tabelle",
  },
  plantCategories: {
    Annual: "Einjährige",
    Biennial: "Zweijährige",
    Perennial: "Staude",
    Vegetable: "Gemüse",
    Herb: "Kräuter",
    Fruit: "Obst",
    Climber: "Kletterpflanze",
    Shrub: "Strauch",
    Tree: "Baum",
    Bulb: "Zwiebelpflanze",
    Grass: "Ziergras",
    Alpine: "Alpenpflanze",
  },
  purchaseLineKinds: {
    Seed: "Saatgut",
    Plants: "Pflanzen",
    Sundries: "Kleinmaterial",
  },
  archive: {
    refusalHasPlaces: {
      one: "Darin gibt es noch einen Standort. Verschiebe ihn zuerst oder nutze ihn nicht mehr.",
      other:
        "Darin gibt es noch {count} Standorte. Verschiebe sie zuerst oder nutze sie nicht mehr.",
    },
    refusalHasSeedStock: {
      one: "Dort lagert noch Saatgut. Lege es zuerst im Saatgutlager an einen anderen Ort.",
      other:
        "Dort lagern noch {count} Samentüten. Lege sie zuerst im Saatgutlager an einen anderen Ort.",
    },
    refusalHasTrays: {
      one: "Dort steht noch eine Schale. Stelle sie zuerst um.",
      other: "Dort stehen noch {count} Schalen. Stelle sie zuerst um.",
    },
    confirmStopUsing:
      "{name} nicht mehr nutzen? Es wird dann nicht mehr angeboten, aber alles Erfasste bleibt erhalten und du kannst es zurückholen.",
    cannotStopYet:
      "{name} lässt sich noch nicht aus der Nutzung nehmen. {reason}",
    failed: "Das hat nicht geklappt. Bitte versuche es erneut.",
    noLongerUsedHeading: "Nicht mehr genutzt",
    restoreConflict:
      "Es gibt schon einen aktiven Eintrag mit diesem Namen. Benenne ihn um oder nutze ihn nicht mehr, bevor du diesen zurückholst.",
    restoreParentArchived:
      "Dieser Standort gehört zu einem, der nicht mehr genutzt wird. Hole zuerst den übergeordneten zurück.",
    restoreFailed:
      "Das konnte nicht zurückgeholt werden. Bitte versuche es noch einmal.",
    restoring: "Wird zurückgeholt…",
    useAgain: "Wieder nutzen",
    nothingHere: "Hier ist gerade nichts.",
    hideThese: "Diese ausblenden",
    showArchived: "Nicht mehr genutzte zeigen",
  },
  packetPhoto: {
    limitReached:
      "Vielleicht gibt es schon 30 Fotos. Entferne eins, bevor du ein weiteres hinzufügst.",
    chooseSmaller: "Wähle ein kleineres Foto in JPEG, PNG oder WebP.",
    saveFailed:
      "Das Foto konnte nicht gespeichert werden. Bitte versuche es noch einmal.",
  },
  entryPhotos: {
    saveFailed: "Das konnte nicht gespeichert werden. Bitte wähle ein Foto.",
    confirmRemove: "Dieses Foto entfernen?",
    removeFailed: "Dieses Foto konnte nicht entfernt werden.",
    altPot: "Der Topf",
    altPlace: "Der Standort",
    removePhoto: "Foto entfernen",
    askAboutPhoto: "Nach Foto {index} von {total} fragen",
    addPhoto: "Foto hinzufügen",
  },
  timelinePlace: {
    photoFrom: "Foto von {name}",
    enlargePhoto: "Foto von {path} vergrößern",
    placePhotoAlt: "Standortfoto von {path}",
    mapPositionAlt: "Lage von {path} auf der Gärtnereikarte",
    photoDialogLabel: "Foto von {path}",
    fullPhotoAlt: "Ganzes Foto von {path}",
  },
  seedPacketVisual: {
    viewDetailsFor: "Details zu {title} ansehen",
    addPhoto: "Neues Foto",
  },
  lifecycles: {
    title: "Produktion",
    helpTopic: "Produktion",
    helpText:
      "Das sind alle Pflanzen, die du anbaust. Wähle eine aus, um zu sehen, was gemacht wurde, und um mehr zu erfassen.",
    addInvoiceOrSeed: "Rechnung oder Saatgut hinzufügen",
    addSeedOrBatch: "Saatgut oder Charge hinzufügen",
    placeArchivedNotice:
      "Dieser Standort wird nicht mehr genutzt, daher werden alle Standorte angezeigt.",
    loadFailed:
      "Die Kulturverläufe konnten gerade nicht geladen werden. Bitte versuche es gleich noch einmal.",
    detailNotFound: "Dieser Kulturverlauf wurde nicht gefunden.",
    detailLoadFailed:
      "Dieser Kulturverlauf konnte gerade nicht geladen werden. Bitte versuche es noch einmal.",
    placesLoadFailed:
      "Die Standorte konnten gerade nicht geladen werden, deshalb fehlt der Standortfilter noch.",
    loadingProduction: "Produktion wird geladen…",
    loadingTimeline: "Kulturverlauf wird geladen…",
    backToPlace: "Zurück zu {place}",
    thePlaceFallback: "dem Standort",
    toolsLabel: "Werkzeuge für die Produktion",
    toolTrays: "Schalen & Sammelarbeiten",
    toolSeedStore: "Saatgutlager",
    toolTrace: "Charge verfolgen",
    toolRegister: "Pflanzengesundheitsregister",
    searchLabel:
      "Nach Pflanze, Rechnungsnummer, Charge oder Schalennummer suchen",
    searchPlaceholder: "Pflanze, Charge…",
    placeFilterLabel: "Standort",
    allPlaces: "Alle Standorte",
    missingDetailsCount: "Fehlende Daten ({count})",
    missingDetailsHelpTopic: "Fehlende Daten",
    showingFinished: "Mit abgeschlossenen",
    includeFinished: "Abgeschlossene zeigen",
    stageFilterGroupLabel: "Nach Stadium filtern",
    stageFilters: {
      all: "Alle",
      seed: "Saatgutlager",
      sown: "Ausgesät",
      germinated: "Gekeimt",
      growing: "Kulturführung",
      ready: "Verkaufsfertig",
      sold: "Verkauft",
    },
    stages: {
      SeedStore: "Saatgutlager",
      Sown: "Ausgesät",
      Germinated: "Gekeimt",
      Growing: "Kulturführung",
      Ready: "Verkaufs­fertig",
      Sold: "Verkauft",
      Finished: "Aufgebraucht",
    },
    badges: {
      onPlantHealthHold: "Unter Pflanzengesundheitssperre",
      ownSavedSeed: "Selbst geerntetes Saatgut",
      detailsCompletePassport: "Angaben für einen Pass vollständig",
      knowWhereFrom: "Herkunft bekannt",
      seedPacketNotKnown: "Samentüte unbekannt",
      noSupplierInvoiceYet: "Noch keine Lieferantenrechnung",
      originMissing: "Das Ursprungsland fehlt",
      needsReceivedPassport: "Eingegangener Pass fehlt",
      needsSeedPassport: "Saatgutpass fehlt",
    },
    gaps: {
      addSupplierInvoice: "Rechnung des Lieferanten hinzufügen",
      sayWhereFrom: "Herkunft angeben",
      sayWhichSeedPacket: "Angeben, aus welcher Samentüte es stammt",
    },
    openSeeHistory: "Verlauf ansehen",
    openBatch: "Charge öffnen",
    openBatches: "Offene Chargen",
    notSownYet: "Noch nicht ausgesät",
    notCountedYet: "Noch nicht gezählt",
    noPlantsLeft: "Keine Pflanzen mehr da",
    plantsCount: {
      one: "{count} Pflanze",
      other: "{count} Pflanzen",
    },
    atLeastPlants: {
      one: "Mindestens {count} Pflanze",
      other: "Mindestens {count} Pflanzen",
    },
    placeAndMore: {
      one: "{where} und 1 weiterer Standort",
      other: "{where} und {count} weitere Standorte",
    },
    andMorePlaces: {
      one: "Und 1 weiterer Standort.",
      other: "Und {count} weitere Standorte.",
    },
    traysCount: {
      one: "{count} Schale",
      other: "{count} Schalen",
    },
    batchesCount: {
      one: "{count} Charge",
      other: "{count} Chargen",
    },
    elapsedDay: "Tag {days}",
    stops: {
      bought: "Gekauft",
      origin: "Herkunft",
      missing: "Fehlt",
      invoiceLinked: "Rechnung verknüpft",
      recorded: "Erfasst",
      seedStore: "Saatgutlager",
      started: "Gestartet",
      matchPlant: "Pflanze zuordnen",
      addOrigin: "Herkunft angeben",
      inSeedStore: "Im Saatgutlager",
      checkPacket: "Tüte prüfen",
      checkBalance: "Bestand prüfen",
      sown: "Ausgesät",
      notYet: "Noch nicht",
      germinated: "Gekeimt",
      growing: "Kultur",
      livePlus: "{count}+ lebend",
      liveCount: {
        one: "{count} lebend",
        other: "{count} lebend",
      },
      notCounted: "Nicht gezählt",
      finished: "Aufgebraucht",
      lostCount: {
        one: "{count} verloren",
        other: "{count} verloren",
      },
      noLivePlants: "Keine lebenden Pflanzen",
      sold: "Verkauft",
      soldCount: {
        one: "{count} verkauft",
        other: "{count} verkauft",
      },
      noneYet: "Noch keine",
    },
    fewerColumns: "Weniger Spalten",
    moreColumns: "Mehr Spalten",
    layoutGroupLabel: "Ansicht",
    layoutHelpTopic: "die Ansichten der Produktion",
    placeScopeNote:
      "Gezeigt werden Kulturen an {place} und den Standorten darin.",
    showEveryPlace: "Alle Standorte zeigen",
    emptyFiltered: "Zu diesen Filtern passt nichts.",
    emptyNone:
      "Noch wächst nichts. Alles, was du aussäst, als Steckling schneidest oder zukaufst, steht dann hier.",
    clearFilters: "Filter zurücksetzen",
    startBatch: "Charge anlegen",
    tableCaption: "Alle Kulturen, je eine Zeile",
    columns: {
      plant: "Pflanze",
      growingNow: "Wächst jetzt",
      stage: "Stadium",
      where: "Wo",
      details: "Angaben",
      detailsTooltip: "Sortiert Chargen nach vorn, die geprüft werden sollten.",
      seedLeft: "Saatgut übrig",
      lastWork: "Letzte Arbeit",
      supplier: "Lieferant",
      germinated: "Gekeimt",
      sold: "Verkauft",
      lost: "Verlust",
      batches: "Chargen",
      trays: "Schalen",
      invoice: "Rechnung",
      unitCost: "Stückkosten",
      totalCost: "Gesamtkosten",
      started: "Gestartet",
      traysAndBatches: "Schalen und Chargen",
    },
    notCounted: "Nicht gezählt",
    noneYet: "Noch keine",
    notKnown: "Unbekannt",
    whereGrowingDesktop: "Wo {title} wächst",
    whereGrowingPhone: "Alle Standorte, an denen {title} wächst",
    soldCountText: {
      one: "{count} verkauft",
      other: "{count} verkauft",
    },
    hideDetails: "Details ausblenden",
    moreDetails: "Mehr Details",
    invoiceRef: "Rechnung {ref}",
    lotRef: "Los {ref}",
    seedPacketHeading: "Samentüte",
    linkedInvoice: "Verknüpfte Rechnung",
    startedFallback: "Gestartet",
    costHeading: "Kosten",
    supplierAndInvoice: "Lieferant und Rechnung",
    supplierHeading: "Lieferant",
    invoiceHeading: "Rechnung",
    originHeading: "Herkunft",
    lastWorkOn: "Letzte Arbeit {day}",
    needsPlantMatch: "Pflanze noch zuordnen",
    sowByDate: "Aussaat bis {date}",
    batchesHeading: "Chargen",
    germinatedHeading: "Gekeimt",
    growingNowHeading: "Wächst jetzt",
    seedStoreHeading: "Saatgutlager",
    unitCostHeading: "Stückkosten",
    soldSlashLost: "Verkauft / Verloren",
    moreChips: "+{count} weitere",
    soldAndLost: "{sold} verkauft, {lost} verloren",
    howFarLabel: "Wie weit es ist",
    detailsMissingSr: ", Angaben fehlen",
    cropsNoun: "Kulturen",
    showMoreLabel: "Mehr zeigen",
  },
  timeline: {
    lookups: {
      places: "Standorte",
      suppliers: "Lieferanten",
      parentBatches: "Ausgangschargen",
      plants: "Pflanzen",
      loadFailed:
        "{missing} konnten gerade nicht geladen werden, deshalb fehlt vielleicht etwas in der Auswahl. Bitte versuche es noch einmal.",
    },
    archivedPlant: "Archivierte Pflanze",
    passportRequestFallback: "these plants",
    passportRequestLot: " (lot {ref})",
    passportRequestMessage:
      "Hello, please could you send the UK Plant Passport (Parts A to D) for {what}{ref}? We need it for our APHA plant health records.",
    copied: "Kopiert.",
    copyFailed:
      "Automatisch kopieren ging nicht. Markiere den Text oben und kopiere ihn.",
    passportAskedSaved:
      "Gespeichert, wann du beim Lieferanten nachgefragt hast. Erfasse den Pass hier, sobald er da ist.",
    passportPhytoSaved: "Pflanzengesundheitszeugnis {number} gespeichert.",
    passportAskedError:
      "Bitte prüfe das Datum, an dem du beim Lieferanten nachgefragt hast.",
    passportFieldsError:
      "Bitte prüfe Lieferant, Eingangsdatum und die Passteile A, B und D.",
    passportConfirmCopiedError:
      "Bitte setze das Häkchen, um zu bestätigen, dass du diese Angaben vom Pflanzenpass-Etikett des Lieferanten übernommen hast.",
    passportRecorded: "Eingegangenen Saatgutpass erfasst.",
    passportGenericError:
      "Bitte prüfe Lieferant, Eingangsdatum und Passteile (A, B und D sind Pflicht).",
    balanceAlreadyConfirmed:
      "Der Bestand dieser Samentüte ist schon bestätigt.",
    balanceInvalid: "Bitte prüfe die Restmenge und die Körner pro Tüte.",
    balanceSaveFailed:
      "Dieser Bestand konnte gerade nicht gespeichert werden. Bitte versuche es noch einmal.",
    balanceEmptySaved: "Samentüte als leer und aufgebraucht gekennzeichnet.",
    balanceConfirmedAs: "Restbestand bestätigt: {amount}.",
    describeSeedError: "Bitte beschreibe das Saatgut.",
    positiveStartingAmountError: "Bitte gib eine Anfangsmenge über null ein.",
    wholeNumberInvoiceSyncError:
      "Verknüpfte Rechnungsmengen müssen ganze Tüten sein. Gib eine ganze Zahl ein oder nimm das Häkchen beim Rechnungsabgleich heraus.",
    seedSavedAndSynced:
      "Angaben zur Samentüte und verknüpfte Rechnungsmenge gespeichert.",
    seedSaved: "Angaben zur Samentüte gespeichert.",
    undoInputFailed:
      "Dieser Verbrauch konnte nicht rückgängig gemacht werden. Bitte versuche es noch einmal.",
    undoInputDone: "Dieser Verbrauch ist rückgängig gemacht.",
    undidEvent: "„{headline}“ rückgängig gemacht.",
    costAmountPositiveError: "Bitte gib eine Menge über null ein.",
    seedSetAsideCostError:
      "Dieses Saatgut wurde aus dem Bestand genommen, als sein Posten auf der Lieferantenrechnung geändert, storniert oder als nicht für die Gärtnerei markiert wurde. Deshalb lassen sich keine Kosten eintragen.",
    checkAmountAndDateError: "Bitte prüfe Betrag und Datum.",
    seedCostSaved: "Kosten der Samentüte gespeichert.",
    containerNoLivePlants:
      "In diesem Behälter sind keine lebenden Pflanzen dieser Charge mehr.",
    wholeNumberError: "Bitte gib eine gültige ganze Zahl ein.",
    countRecordFailed: "Diese Bestandszählung konnte nicht erfasst werden.",
    countUpdated: "Zahl für {container} auf {count} geändert.",
    thisContainerFallback: "diesen Behälter",
    lossRecordFailed:
      "Dieser Verlust konnte nicht erfasst werden. Prüfe, ob die Menge nicht über der Zahl im Behälter liegt.",
    lossRecordedUncountedAll: "Verlust erfasst (alle Pflanzen): {container}.",
    lossRecordedUncountedSome:
      "Verlust erfasst (einige Pflanzen): {container}.",
    lossRecordedCounted: "Verlust von {count} erfasst: {container}.",
    extraCostPositiveError: "Bitte gib Kosten über null ein.",
    extraCostDescribeError: "Bitte beschreibe, wofür diese Kosten waren.",
    extraCostRecordFailed: "Diese Kosten konnten nicht erfasst werden.",
    extraCostAdded: "Kosten zu diesem Kulturverlauf hinzugefügt.",
    inlineMissingPlant: "Noch keiner Pflanze in deiner Liste zugeordnet.",
    inlineMissingOrigin: "Das Ursprungsland fehlt.",
    actionMatchPlant: "Pflanze zuordnen",
    actionSetOrigin: "Herkunft festlegen",
    actionSayWhereFrom: "Herkunft angeben",
    actionSayWhichSeedPacket: "Angeben, aus welcher Samentüte es stammt",
    ownSeedAlreadyRecorded:
      "Woher dieses Saatgut stammt, ist schon erfasst. Diese Seite wurde deshalb neu geladen.",
    ownSeedFailed:
      "Eigenes oder übriges Saatgut konnte gerade nicht bestätigt werden. Bitte versuche es in einer Minute noch einmal.",
    ownSeedConfirmed:
      "Als eigenes oder übriges Saatgut ohne Lieferantenrechnung bestätigt.",
    editOpenPurchase: "Lieferantenrechnung öffnen",
    editLinkSeedStock: "Rechnung des Lieferanten hinzufügen",
    editAdjustStock: "Bestand anpassen",
    editAddCost: "Kosten hinzufügen",
    editSeedPacket: "Samentüte bearbeiten",
    editSowing: "Aussaat bearbeiten",
    editBatch: "Charge bearbeiten",
    editDetails: "Angaben bearbeiten",
    stopCompleted: "Erledigt",
    stopCurrent: "Aktuelles Stadium",
    stopMissing: "Fehlende Daten",
    stopUpcoming: "Kommt noch",
    stopRecorded: "Erfasst",
    backToProduction: "Zurück zur Produktion",
    summaryLabel: "Kulturverlauf im Überblick",
    savedFromOwnPlants: "Von eigenen Pflanzen geerntet",
    fromBatch: "Aus Charge {code}",
    currentlyInSeedStore: "Zurzeit im Saatgutlager",
    seedDiscarded: "Saatgut entsorgt",
    packetBalanceNeedsChecking: "Tütenbestand muss geprüft werden",
    seedBalanceNeedsChecking: "Saatgutbestand muss geprüft werden",
    leftAmount: "{amount} übrig",
    leftInSeedStore: "{amount} noch im Saatgutlager",
    seedPacketFinished: "Samentüte aufgebraucht",
    seedFinished: "Saatgut aufgebraucht",
    statSaved: "Geerntet",
    statBought: "Gekauft",
    statInSeedStore: "Im Saatgutlager",
    statBatches: "Chargen",
    statGrowingNow: "Wächst jetzt",
    statUnmeasured: "Nicht abgemessen",
    statLost: "Verlust",
    statSold: "Verkauft",
    statUnitCost: "Stückkosten",
    statTotalCost: "Gesamtkosten",
    liveTraysLabel: "Schalen mit lebenden Pflanzen",
    workOnTrayUncounted: "Arbeit an {code} (nicht gezählt)",
    workOnTrayAbout: "Arbeit an {code} (etwa {count})",
    workOnTrayExact: "Arbeit an {code} ({count})",
    milestoneRailLabel: "Stadien des Kulturverlaufs",
    legendOffice: "Büro und Verwaltung",
    legendGrowing: "Anbau und Gärtnereiarbeit",
    batchFilterLabel: "Verlauf nach Charge filtern",
    allBatchesCount: "Alle Chargen ({count})",
    batchGrowingOption: "{code} ({count} im Anbau)",
    suppliesRecordedNotice: "Das verbrauchte Material ist erfasst.",
    unmeasuredSownLead: "Dieses Saatgut wurde ohne Angabe der Menge ausgesät.",
    howMuchIsLeft: "Wie viel ist übrig?",
    emptyMarkFinished: "Leer, als aufgebraucht kennzeichnen",
    otherAmount: "Andere Menge",
    amountLeftUnit: "Restmenge ({unit})",
    amountLeftPlaceholder: "z. B. 0.5",
    approxSeedsPerPacket: "Samen pro Tüte, ungefähr (optional)",
    saveBalance: "Restmenge speichern",
    timelineLabel: "Kulturverlauf",
    dateMissing: "Fehlt",
    dateOrigin: "Herkunft",
    viewReceipt: "Beleg ansehen",
    recordedBy: "Erfasst von {actor}",
    undoStepConfirm: "Diesen Schritt rückgängig machen?",
    confirmUndo: "Rückgängig machen",
    actionNeededLead: "Bei diesem Schritt ist etwas zu tun:",
    matchPlantHelpTopic: "eine Pflanze zuordnen",
    ownOrLeftoverSeed: "Eigenes oder übriges Saatgut",
    descriptionLabel: "Beschreibung",
    unitLabel: "Einheit",
    units: {
      Packets: "Tüten",
      Seeds: "Saatgut",
      Grams: "Gramm",
    },
    startingAmountLabel: "Anfangsmenge",
    startingAmountConfirmedNote:
      "Nach einer Bestandsprüfung lässt sich die Anfangsmenge nicht mehr ändern. Nutze stattdessen „Bestand anpassen“.",
    startingAmountClosedNote:
      "Die Anfangsmenge lässt sich nicht mehr ändern, wenn das Saatgut als aufgebraucht oder entsorgt gekennzeichnet ist.",
    unitLockedNote:
      "Die Einheit steht fest, sobald es Aussaaten gibt. Die Anfangsmenge oben kannst du noch korrigieren.",
    syncInvoiceCheckbox: "Auch die verknüpfte Rechnungsmenge ändern",
    syncInvoiceWholeNumberNote:
      "Gib eine ganze Zahl von Tüten ein, um auch die verknüpfte Rechnungsmenge zu ändern.",
    syncInvoiceExplainer:
      "An der verknüpften Rechnung ändert sich nur die Tütenzahl dieses Postens. Postenbetrag und MwSt. bleiben wie bezahlt.",
    linkedCannotOwnSave:
      "Saatgut aus einer Lieferantenrechnung kann nicht als selbst geerntet gekennzeichnet werden.",
    ownSavedPassportNote:
      "Für selbst geerntetes Saatgut ist kein eingegangener UK Plant Passport nötig.",
    parentBatchLabel: "Charge, von der es geerntet wurde (freiwillig)",
    parentBatchNone: "Keiner bestimmten Charge zugeordnet",
    storagePlaceLabel: "Lagerplatz",
    notSet: "Nicht angegeben",
    notListed: "Nicht in der Liste",
    lotOrReferenceLabel: "Los oder Referenz",
    seedsPerPacketLabel: "Körner pro Tüte",
    packetSaysLabel: "Angabe auf der Tüte",
    countryOfOriginLabel: "Herkunftsland",
    somewhereElse: "Woanders…",
    twoLetterCodeLabel: "Ländercode mit zwei Buchstaben",
    notesLabel: "Notizen",
    seedChangesFootNote: "Änderungen werden bei dieser Samentüte gespeichert.",
    saveSeedDetails: "Saatgutangaben speichern",
    setStockCount: "Bestand eintragen",
    recordLoss: "Verlust erfassen",
    uncountedTray: "Ungezählte Schale",
    someOfThem: "Einige",
    allOfThem: "Alle",
    currentLiveCount: "Zurzeit lebend",
    plantsLost: "Verlorene Pflanzen",
    reasonLabel: "Grund",
    recordsAuditableEvent:
      "Erfasst einen neuen, prüfbaren Eintrag für {container}.",
    saveCount: "Zählung speichern",
    amountPoundsLabel: "Betrag (£)",
    whatItWasForLabel: "Wofür es war",
    extraCostPlaceholder: "z. B. 9-cm-Töpfe und torffreie Erde",
    addsExtraBatchCost:
      "Rechnet zusätzliche Kosten der Charge in die Stückkosten ein.",
    saveCost: "Kosten speichern",
    ownSeedConfirmNote:
      "Bestätige, dass es eigenes oder übriges Saatgut ohne Lieferantenrechnung war. Bei geerntetem oder übrigem Saatgut werden £0.00 als Kosten erfasst. Bei unbekannten Kosten fehlt es bei Kosten und Gewinn.",
    savedOrLeftoverZero: "Geerntetes oder übriges Saatgut (£0)",
    noInvoiceCostUnknown: "Keine Rechnung (Kosten unbekannt)",
    nextRowLabel: "Weiter",
    liveRowLabel: "Lebend",
    sowFromThisSeed: "Von diesem Saatgut aussäen",
    changeSeedCost: "Saatgutkosten ändern",
    setSeedCost: "Saatgutkosten eintragen",
    recordReceivedSeedPassport: "Eingegangenen Saatgutpass erfassen",
    unsownNeedsPlantNote:
      "Zurzeit im Saatgutlager. Ordne es jetzt einer Pflanze aus deiner Pflanzenliste zu oder erst bei der Aussaat.",
    unsownReadyToSowNote:
      "Zurzeit im Saatgutlager und jederzeit bereit zur Aussaat.",
    costAnswerLabel: "Antwort zu den Kosten",
    costAnswerAmount: "Einen Betrag bezahlt",
    costAnswerFree: "Nichts bezahlt (eigenes Saatgut oder Geschenk)",
    costAnswerNotKnown: "Unbekannt",
    dateAcquiredLabel: "Erhalten am",
    amountPaidWithVatLabel: "Bezahlter Betrag (£, mit MwSt.)",
    vatRateLabel: "MwSt.-Satz",
    vatZero: "Keine MwSt. (0%)",
    vatStandard: "Normalsatz",
    vatReduced: "Ermäßigter Satz",
    regulatedSeedNeedsPassport:
      "Für dieses passpflichtige Saatgut muss ein Pflanzenpass des Lieferanten vorliegen.",
    didPassportComeLegend: "Kam ein Pflanzenpass mit diesem Saatgut?",
    ppModeYes: "Ja, vom Etikett des Lieferanten abschreiben",
    ppModeAsked: "Nein, ich habe beim Lieferanten nachgefragt",
    ppModePhyto: "Kam mit einem Pflanzengesundheitszeugnis (Direktimport)",
    messageToSupplierLabel:
      "Nachricht, die du dem Lieferanten schicken kannst:",
    copyMessage: "Nachricht kopieren",
    dateYouAskedLabel: "Nachgefragt am",
    noteOptionalLabel: "Notiz (optional)",
    askedNotePlaceholder: "Verkaufsabteilung angemailt",
    askedStaysOpenNote:
      "Das bleibt offen, bis der Pass da ist und du ihn erfasst.",
    phytoNumberLabel: "Nummer des Pflanzengesundheitszeugnisses",
    phytoNumberPlaceholder: "z. B. NL-PHYTO-2026-88",
    phytoDateLabel: "Datum des Zeugnisses",
    chooseSupplier: "Lieferant wählen",
    dateReceivedLabel: "Erhalten am",
    partALabel: "Botanischer Name (Teil A)",
    partBLabel: "Registriernummer des Lieferanten (Teil B)",
    partBHintNote:
      "In den gespeicherten Lieferantendaten steht {hint}, nur zum Vergleich. Übernimm, was auf der Tüte oder dem Lieferschein steht.",
    partCLabel: "Rückverfolgungscode / Los (Teil C, freiwillig)",
    partDLabel: "Herkunftsland (Teil D)",
    partDPlaceholder: "z. B. GB",
    partELabel: "Teil E (optional, falls angegeben)",
    copiedFromLabelCheckbox:
      "Ich habe das vom Pflanzenpass-Etikett des Lieferanten übernommen.",
    tickCopiedBeforeSaving:
      "Kreuze vor dem Speichern das Kästchen oben an, um zu bestätigen, dass du das vom Pflanzenpass-Etikett des Lieferanten abgeschrieben hast.",
    saveDateAsked: "Anfragedatum speichern",
    saveCertificate: "Zeugnis speichern",
    savePassport: "Pass speichern",
    matchPlantFootNote:
      "Mit der Zuordnung wird diese Samentüte mit deiner Pflanzenliste verknüpft, damit du daraus säen kannst.",
    savePlantMatch: "Zuordnung speichern",
    batchLabel: "Charge",
    quickCostPlaceholder: "z. B. Erde, Töpfe oder Etiketten",
    recordedOnBatch: "Bei Charge {code} erfasst.",
    traceThisBatchCode: "Diese Charge verfolgen ({code})",
  },
  newWizard: {
    steps: {
      origin: "Herkunft",
      match: "Pflanzen zuordnen",
      sowOrStore: "Aussäen oder lagern",
      batchPage: "Seite der Charge",
    },
    lookups: {
      suppliers: "Lieferanten",
      plants: "Pflanzen",
      places: "Standorte",
      supplierInvoices: "Lieferantenrechnungen",
      loadFailed: {
        one: "{missing} konnten gerade nicht geladen werden, deshalb fehlt diese Liste vielleicht. Bitte versuche es noch einmal.",
        other:
          "{missing} konnten gerade nicht geladen werden, deshalb fehlen diese Listen vielleicht. Bitte versuche es noch einmal.",
      },
    },
    readFailedInitial:
      "Diese Rechnung ließ sich nicht automatisch lesen. Gib die Angaben unten ein, die Datei wird trotzdem angehängt.",
    readFailedReplacement:
      "Diese Ersatzdatei ließ sich nicht lesen. Deine bisherigen Rechnungsangaben sind noch da.",
    readFailedExceptionInitial:
      "Diese Rechnungsdatei ließ sich nicht lesen. Du kannst die Angaben stattdessen unten eingeben.",
    archivedPlant: "Archivierte Pflanze",
    needOneLineError:
      "Bitte füge mindestens eine Rechnungszeile mit Beschreibung hinzu.",
    invalidQuantityError:
      "Bitte gib für „{description}“ eine Menge über null ein oder lass das Feld leer.",
    invalidNetError:
      "Bitte gib für „{description}“ gültige Kosten ohne MwSt. ein.",
    invalidVatError:
      "Bitte gib für „{description}“ einen gültigen MwSt.-Betrag ein.",
    needSupplierError:
      "Bitte wähle einen Lieferanten oder gib einen neuen Lieferantennamen ein.",
    supplierAddFailed:
      "Dieser Lieferant konnte nicht hinzugefügt werden. Prüfe den Namen und versuche es noch einmal.",
    invoiceSaveFailed:
      "Diese Lieferantenrechnung konnte nicht gespeichert werden. Bitte prüfe Datum, Beträge und Zeilen.",
    receiptAttachFailed:
      "Die Rechnung ist gespeichert, aber die Belegdatei konnte nicht angehängt werden. Du kannst sie später unter Einkauf hochladen.",
    loadStep2AfterReceiptWarn:
      "{warning} Die Zeilen der Rechnung konnten gerade nicht geladen werden. Bitte versuche es noch einmal.",
    loadStep2Failed:
      "Die Rechnung ist gespeichert, aber ihre Samentüten und Zeilen konnten gerade nicht geladen werden. Bitte versuche es noch einmal.",
    allPlantLinesStarted:
      "Für alle Pflanzenposten dieser Rechnung gibt es schon Chargen.",
    invoiceSavedNoLinesAfterWarn:
      "{warning} Füge eine Zeile für Saatgut oder Pflanzen hinzu, um sie in der Produktion zu verfolgen.",
    invoiceSavedNoLines:
      "Rechnung gespeichert. Füge eine Zeile für Saatgut oder Pflanzen hinzu, um sie in der Produktion zu verfolgen.",
    seedReloadFailed:
      "Diese Samentüte konnte gerade nicht geladen werden. Bitte versuche es noch einmal.",
    describeSeedError: "Bitte beschreibe die Samentüte oder Sorte.",
    positiveAmountError: "Bitte gib eine Menge über null ein.",
    seedSaveFailed: "Diese Samentüte konnte nicht gespeichert werden.",
    seedAddedNotice: "Samentüte ins Saatgutlager aufgenommen.",
    commonNameRequired:
      "Bitte gib einen gebräuchlichen Namen für die neue Pflanze ein.",
    plantAddFailed:
      "Diese Pflanze konnte nicht hinzugefügt werden (vielleicht gibt es sie schon).",
    plantAddedAndMatched:
      "Neue Pflanze hinzugefügt und dieser Samentüte zugeordnet.",
    saveMatchFailed:
      "{description} konnte nicht gespeichert werden. Prüfe die Felder und versuche es noch einmal.",
    refreshMatchFailed:
      "Die gespeicherte Samentüte konnte gerade nicht neu geladen werden. Bitte versuche es noch einmal.",
    savedMultipleSeedPackets: {
      one: "Im Saatgutlager gespeichert.",
      other: "{count} Samentüten im Saatgutlager gespeichert.",
    },
    introOwner:
      "Beginne mit einer Lieferantenrechnung, damit deine Aufzeichnungen vollständig sind, oder erfasse Stecklinge und eigenes Saatgut direkt.",
    introStaff:
      "Nimm eine Samentüte ins Saatgutlager auf oder lege gleich Stecklinge oder eine Charge an.",
    stepsLabelOwner: "Schritte: Rechnung oder Saatgut hinzufügen",
    stepsLabelStaff: "Schritte: Saatgut oder Charge hinzufügen",
    invoiceSavedHeading: "Lieferantenrechnung gespeichert",
    invoiceSavedRetryBody:
      "Deine Lieferantenrechnung ist schon gespeichert. Ihre Angaben sind gesperrt, damit sie nicht doppelt entsteht. Lade ihre Samentüten und Zeilen noch einmal, um mit Schritt 2 weiterzumachen.",
    retryLoadingStep2: "Schritt 2 erneut laden",
    backToProduction: "Zurück zu Produktion",
    chooseHowToStartLabel: "Wähle, wie du diese Charge beginnst",
    uploadOptionTitle: "Lieferantenrechnung hochladen",
    uploadOptionBody:
      "Lade ein PDF oder Foto zum automatischen Lesen hoch oder tippe die Rechnung selbst ein.",
    existingOptionTitle: "Vorhandene Rechnung wählen",
    existingOptionBody:
      "Wähle eine Lieferantenrechnung, die schon unter Einkauf gespeichert ist, und beginne damit.",
    noInvoiceOptionTitle: "Ohne Rechnung beginnen",
    noInvoiceOptionBody:
      "Erfasse eigene Stecklinge, eigenes Saatgut oder eine ältere Tüte. Eine Lieferantenrechnung kannst du später verknüpfen.",
    uploadDropzoneTitle: "PDF oder Foto einer Lieferantenrechnung hochladen",
    uploadDropzoneBody:
      "Liest Lieferant, Rechnungsnummer, Datum, Beträge, Tütenzahl und Losangaben, damit du sie prüfen kannst.",
    uploadDropzoneAiNote:
      "Beim Lesen auf diesem Server bleibt die Datei in deiner Gärtnerei. Beim Lesen mit KI geht nur diese Rechnung an den KI-Dienst aus den Einstellungen. Gespeichert wird erst, wenn du geprüft hast.",
    readWithAi: "Mit KI einlesen",
    readOnServer: "Auf diesem Server lesen",
    uploadAndRead: "Rechnung hochladen und lesen",
    typeYourself: "Selbst eintippen",
    newSupplierOption: "Neuer Lieferant…",
    newSupplierNameLabel: "Name des neuen Lieferanten",
    newSupplierPlaceholder: "z. B. Simply Seed",
    invoiceDateLabel: "Rechnungsdatum",
    invoiceReferenceLabel: "Rechnungsnummer",
    invoiceReferencePlaceholder: "z. B. SS299422",
    invoiceLinesHeading: "Rechnungszeilen",
    addLine: "Zeile hinzufügen",
    lineDescriptionPlaceholder: "z. B. Salvia Piccolo, 100 Korn",
    kindLabel: "Art",
    qtyLabel: "Menge",
    netPoundsLabel: "Netto (£)",
    vatPoundsLabel: "MwSt. (£)",
    removeLine: "Zeile entfernen",
    saveAndContinue: "Speichern und weiter",
    totalFooter: "Summe: {total} (netto {net} + MwSt. {vat})",
    totalFooterWithCheck:
      "Summe: {total} (netto {net} + MwSt. {vat}) · {check}",
    findExistingLabel: "Vorhandene Lieferantenrechnung suchen",
    findExistingPlaceholder: "Lieferant, Nummer oder Posten",
    noMatchingInvoices: "Keine passende Lieferantenrechnung gefunden.",
    invoiceLinesCount: {
      one: "1 Zeile",
      other: "{count} Zeilen",
    },
    addSeedToStoreBtn: "Saatgut ins Saatgutlager aufnehmen",
    startDirectlyBtn: "Stecklinge oder eine Charge direkt anlegen",
    seedDescriptionLabel: "Beschreibung des Saatguts",
    seedDescriptionPlaceholder: "Selbst geerntete Duftwicke 'Matucana'",
    plantOptionalLabel: "Pflanze (freiwillig)",
    matchInStep2: "In Schritt 2 zuordnen",
    amountLabel: "Menge",
    lotHelpNote:
      "Übernimm die Los- oder Chargennummer von der Tüte, damit du das Saatgut bei Problemen zurückverfolgen kannst.",
    originHelpNote:
      "Hier wurden das Saatgut oder die Pflanzen angezogen. Es steht auf der Tüte oder dem Etikett des Lieferanten.",
    canLinkLaterNote:
      "Du kannst diese Samentüte jederzeit später mit einer Lieferantenrechnung verknüpfen.",
    willBeSavedInSeedStore: "Diese Samentüte wird im Saatgutlager gespeichert.",
    ownCuttingsTitle: "Eigene Stecklinge von einer Mutterpflanze",
    ownCuttingsOwner: "Vor Ort geschnitten. Keine Lieferantenrechnung nötig.",
    ownCuttingsStaff: "Vor Ort von einer eigenen Mutterpflanze geschnitten.",
    sowStraightAwayTitle: "Gleich aussäen",
    sowStraightAwayOwner:
      "Lege jetzt eine Charge an und verknüpfe später eine Lieferantenrechnung, falls es eine gibt.",
    sowStraightAwayStaff: "Lege gleich eine Charge an.",
    boughtInTitle: "Zugekaufte Jungpflanzen oder Pflanzen",
    boughtInOwner:
      "Erfasse zugekaufte Pflanzen jetzt und verknüpfe die Lieferantenrechnung später.",
    boughtInStaff: "Erfasse zugekaufte Jungpflanzen oder Pflanzen gleich.",
    step2Intro:
      "Ordne jede Samentüte einer Pflanze aus deiner Pflanzenliste zu und prüfe Lagerplatz, Los oder Referenz und Herkunftsland.",
    matched: "Zugeordnet",
    unmatched: "Nicht zugeordnet",
    notMatchedYet: "Noch nicht zugeordnet",
    archivedSuffix: "{name} (archiviert)",
    sowByLabel: "Aussaat bis",
    addNewPlantBtn: "Pflanze nicht dabei? Neue hinzufügen",
    addNewPlantHeading: "Neue Pflanze in die Pflanzenliste aufnehmen",
    commonNameLabel: "Gebräuchlicher Name",
    varietyOptionalLabel: "Sorte (freiwillig)",
    botanicalForPassportsLabel: "Botanischer Name (freiwillig)",
    botanicalPlaceholder: "z. B. Salvia splendens",
    saveAndMatchPlant: "Speichern und zuordnen",
    backToStep1: "Zurück zu Schritt 1",
    step2SavedSeedStatus:
      "Deine Samentüte ist gespeichert. Mach weiter, um sie zu lagern oder auszusäen.",
    step2SavedInvoiceStatus:
      "Deine Rechnung und die Samentüten sind gespeichert. Mach weiter, um sie zu lagern oder auszusäen.",
    step3StartImmediately:
      "Lege gleich eine Charge an. Nach dem Speichern öffnet sich ihre Seite von selbst.",
    chooseAnotherOption: "Andere Möglichkeit wählen",
    chooseDifferentPlantLine: "Anderen Pflanzenposten wählen",
    storeOrGrowHeading: "Lagern oder gleich anbauen?",
    storeOrGrowBody:
      "Bewahre diese Tüten für später im Saatgutlager auf oder säe gleich hier deine erste Schale aus.",
    seedLotSelectLabel: "Saatgut zum Aussäen oder Öffnen",
    seedLotOptionLeft: "{name} (noch {amount})",
    keepInSeedStoreTitle: "Im Saatgutlager behalten",
    keepInSeedStoreBody:
      "Speichere diese Tüte im Saatgutlager, um später davon auszusäen.",
    sowTrayNowTitle: "Jetzt eine Schale aussäen",
    sowTrayNowBody:
      "Erfasse, wie viel du aussäst, in welche Schale und wohin sie kommt. Danach öffnet sich die Seite der Charge.",
    sowTrayNoneLeftBody:
      "Diese Samentüte ist leer. Öffne sie stattdessen im Saatgutlager.",
    mixedInvoiceHeading: "Auf dieser Rechnung stehen auch zugekaufte Pflanzen",
    plantLineToStartLabel: "Pflanzenposten zum Anlegen",
    startBatchForLine: "Charge für {description} anlegen",
    linkedForPassportsNote:
      "Automatisch mit deiner gespeicherten Lieferantenrechnung verknüpft.",
    choosePlantLineHeading: "Pflanzenposten aus dieser Rechnung wählen",
    choosePlantLineBody:
      "Wähle, für welchen Pflanzenposten du jetzt eine neue Charge anlegen willst.",
    quantityValue: "Menge {count}",
  },
  seedStock: {
    title: "Saatgutlager",
    addSeedPacket: "Samentüte hinzufügen",
    loadFailed:
      "Das Saatgutlager konnte gerade nicht geladen werden. Bitte versuche es gleich noch einmal.",
    loading: "Saatgutlager wird geladen…",
    notFound: "Diese Samentüte wurde nicht gefunden.",
    detailLoadFailed:
      "Diese Samentüte konnte gerade nicht geladen werden. Bitte versuche es noch einmal.",
    lookups: {
      plants: "Pflanzen",
      suppliers: "Lieferanten",
      places: "Standorte",
      parentBatches: "Ausgangschargen",
      loadFailed:
        "{missing} konnten gerade nicht geladen werden, deshalb fehlt vielleicht etwas in der Auswahl.",
    },
    units: {
      packet: {
        one: "Tüte",
        other: "Tüten",
      },
      seed: {
        one: "Samenkorn",
        other: "Samen",
      },
      grams: "g",
    },
    amount: {
      packets: {
        one: "{count} Tüte",
        other: "{count} Tüten",
      },
      seeds: {
        one: "{count} Korn",
        other: "{count} Körner",
      },
      grams: "{count} g",
      checkPacketSuffix: "{base} (Tüte prüfen)",
    },
    remaining: {
      checkPacketUpTo: "Tüte prüfen (höchstens {amount})",
      checkBalanceUpTo: "Bestand prüfen (höchstens {amount})",
      noneLeft: "Nichts mehr da",
      left: "{amount} übrig",
      compactDiscarded: "Entsorgt",
      compactCheckPacket: "Tüte prüfen",
      compactCheckBalance: "Bestand prüfen",
      compactFinished: "Aufgebraucht",
    },
    statuses: {
      Held: "Auf Lager",
      PartlySown: "Teilweise ausgesät",
      UsedUp: "Aufgebraucht",
      Discarded: "Entsorgt",
    },
    checkingReasons: {
      noPlant: "Keine Pflanze zugeordnet",
      needsPassport: "Pass nötig",
      pastSowBy: "Aussaatfrist vorbei",
      sowBySoon: "Bald aussäen",
      uncertainBalance: "Prüfen, wie viel übrig ist",
    },
    linkedInvoiceSaysWithRef: "Auf Rechnung {ref} stehen zurzeit {amount}.",
    linkedInvoiceSaysBare:
      "Auf der verknüpften Lieferantenrechnung stehen zurzeit {amount}.",
    updateProblems: {
      ownerOnly:
        "Nur der Inhaber der Gärtnerei kann die Menge auf der verknüpften Lieferantenrechnung ändern.",
      belowUsedAmount:
        "Die Anfangsmenge kann nicht kleiner sein als das schon ausgesäte Saatgut ({used}).",
      lotClosed:
        "Bei aufgebrauchten oder entsorgten Samentüten lässt sich die Anfangsmenge nicht ändern.",
      balanceConfirmed:
        "Nach einer Bestandsprüfung lässt sich die Anfangsmenge nicht mehr ändern. Nutze stattdessen „Bestand anpassen“.",
      purchaseSyncRequiresPackets:
        "Nur in Tüten gezähltes Saatgut kann die Menge auf der verknüpften Lieferantenrechnung ändern.",
      purchaseQuantityMustBeWhole:
        "Verknüpfte Rechnungsmengen müssen ganze Tüten sein.",
      notLinkedToActivePurchase:
        "Diese Samentüte ist mit keiner aktiven Lieferantenrechnung verknüpft.",
      linkedToPurchase:
        "Saatgut aus einer Lieferantenrechnung kann nicht als selbst geerntet gekennzeichnet werden.",
      ownSavedSeed:
        "Selbst geerntetes Saatgut kann nicht mit einer Lieferantenrechnung verknüpft werden.",
      provenanceCycle:
        "Wähle eine Ausgangscharge, die nicht aus dieser Samentüte oder einer daraus gesäten Charge stammt.",
      unitLocked:
        "Die Einheit lässt sich nicht mehr ändern, sobald Saatgut ausgesät oder angepasst wurde.",
      generic: "Bitte prüfe Beschreibung, Anfangsmenge und Ländercode.",
    },
    groups: {
      Box: "Box",
      "Type of plant": "Pflanzenart",
      Supplier: "Lieferant",
      Nothing: "Nichts",
      notInBox: "Noch in keiner Box",
      typeNotKnown: "Art nicht bekannt",
      ownSavedSeed: "Selbst geerntetes Saatgut",
      supplierNotKnown: "Lieferant nicht bekannt",
    },
    movedNotice: {
      one: "Das Saatgut liegt jetzt in {path}.",
      other: "{count} Einträge liegen jetzt in {path}.",
    },
    movedReloadFailed:
      "Das Saatgut ist weggeräumt. Öffne das Saatgutlager neu, um die Änderungen zu sehen.",
    saveBadRequest: "Bitte prüfe Beschreibung, Anfangsmenge und Ländercode.",
    saveFailed:
      "Dieses Saatgut konnte gerade nicht gespeichert werden. Bitte versuche es noch einmal.",
    photoRetryOffline:
      "Das Foto konnte nicht gespeichert werden. Prüfe die Verbindung und versuche es mit dem Foto noch einmal.",
    detailReloadOffline:
      "Die Angaben konnten nicht geladen werden. Prüfe die Verbindung und versuche es noch einmal.",
    confirmSaveOffline:
      "Es ließ sich nicht bestätigen, ob gespeichert wurde. Prüfe die Verbindung und versuche es noch einmal.",
    addSteps: {
      whatSeed: "Was für Saatgut ist das?",
      storageAndDetails: "Lagerung und Angaben auf der Tüte",
      originSowByCost: "Herkunft, Aussaatfrist und Kosten",
      ariaLabel: "Schritte: Samentüte hinzufügen",
    },
    validateDescription: "Bitte gib eine Beschreibung für diese Samentüte ein.",
    validateInitialAmount:
      "Bitte gib eine Anfangsmenge zwischen 0.001 und 1,000,000 ein.",
    validateSeedsPerPacket:
      "Bitte gib eine ganze Zahl für die Körner pro Tüte ein oder lass das Feld leer.",
    validateOriginCountry:
      "Bitte wähle ein Herkunftsland oder gib den Code mit zwei Buchstaben ein.",
    validateCost:
      "Bitte gib Kosten über null mit höchstens zwei Nachkommastellen ein oder lass das Feld leer.",
    savedHeading: "Deine Samentüte ist gespeichert.",
    savingPhotoStatus: "Das Tütenfoto wird gespeichert.",
    checkingDetailsStatus: "Bitte warte, während die Angaben geprüft werden.",
    retryPhoto: "Foto erneut speichern",
    openSavedPacket: "Gespeicherte Samentüte öffnen",
    retrySave: "Erneut speichern",
    continueWithoutPhoto: "Ohne das Foto weitermachen",
    backToSeedStore: "Zurück zum Saatgutlager",
    photoWillBeSaved: "Dieses Foto wird mit der Samentüte gespeichert.",
    leaveOutPhoto: "Foto weglassen",
    descriptionPacketLabel: "Beschreibung (wie auf Tüte oder Rechnung)",
    descriptionPacketPlaceholder: "Tomate Moneymaker, 250 Korn",
    plantPickerOptionalLabel: "Pflanze (freiwillig, geht auch später)",
    ownSavedPassportExplainer:
      "Für Saatgut von eigenen Pflanzen ist kein eingegangener UK Plant Passport nötig. Wenn du daraus Pflanzen zum Verkauf anbaust, mache die üblichen Pflanzengesundheitskontrollen und stelle einen eigenen UK Plant Passport mit Herkunftsland GB aus.",
    howMuchLabel: "Wie viel?",
    step2OptionalHint:
      "Das alles ist freiwillig. Trage ein, was auf der Tüte steht, oder geh direkt zum letzten Schritt.",
    storedInOptional: "Gelagert in (freiwillig)",
    supplierOptional: "Lieferant (freiwillig)",
    seedsPerPacketOptional: "Körner pro Tüte (freiwillig)",
    packetSaysOptional: "Angabe auf der Tüte (freiwillig)",
    packetSaysPlaceholder: "ca. 250 Korn",
    lotOptional: "Los oder Referenz (freiwillig)",
    lotPlaceholder: "Die Los- oder Chargennummer auf der Tüte",
    lotHelpNote:
      "Mit der Losnummer auf der Tüte kannst du das Saatgut später zurückverfolgen.",
    originHelpNote:
      "Wo das Saatgut erzeugt wurde. Schau auf die Tüte oder das Etikett des Lieferanten.",
    twoLetterPassportCode: "Ländercode aus zwei Buchstaben, z. B. NL",
    costPaidOptional: "Bezahlt (£, freiwillig)",
    costNothingCheckbox:
      "Es hat nichts gekostet (eigenes Saatgut oder Geschenk)",
    notesOptional: "Notizen (freiwillig)",
    saveSeedPacket: "Samentüte speichern",
    skipDetailsAndSave: "Angaben überspringen und speichern",
    consumablesNeedCount: {
      one: "1 Verbrauchsmaterial muss gezählt werden",
      other: "{count} Verbrauchsmaterialien müssen gezählt werden",
    },
    searchLabel: "Saatgutlager durchsuchen",
    searchPlaceholder: "Pflanze, Sorte…",
    filterGroupLabel: "Saatgutlager filtern",
    filterInStock: "Auf Lager ({count})",
    filterNeedsChecking: "Zu prüfen ({count})",
    filterFinished: "Aufgebraucht ({count})",
    filterPlaceLabel: "Nach Lagerplatz filtern",
    groupByLabel: "Gruppieren nach",
    layoutHelpTopic: "die Liste im Saatgutlager",
    putAwayCount: "Wegräumen ({count})",
    clearSelection: "Auswahl aufheben",
    emptyNone:
      "Es sind noch keine Samentüten auf Lager. Saatgutposten, die du im Einkauf speicherst, erscheinen hier von selbst. Du kannst Tüten auch von Hand hinzufügen.",
    emptyFiltered: "Keine Samentüte passt zu diesen Filtern.",
    entriesNoun: "Saatguteinträge",
    rows: {
      groupEntriesCount: {
        one: "1 Eintrag",
        other: "{count} Einträge",
      },
      selectItem: "{title} auswählen",
      seedsPerPacket: {
        one: "{count} Korn pro Tüte",
        other: "{count} Körner pro Tüte",
      },
      lotPrefix: "Los {ref}",
      sowByPrefix: "Aussaat bis {date}",
      ownSavedPill: "Selbst geerntetes Saatgut",
      passportKeptPill: "Pass liegt vor",
      notMatchedCalmPill: "Noch keiner Pflanze zugeordnet",
      usedOfTotalSown: "{used} von {total} ausgesät",
      sowFromThis: "Hieraus säen",
      seeHistory: "Verlauf ansehen",
      plantInfo: "Pflanzeninfo",
      openDetails: "Details öffnen",
      putInBox: "In eine Box legen",
      addPhoto: "Foto hinzufügen",
    },
    detail: {
      usageUnmeasured: "Verbrauch nicht gemessen",
      zeroLeftUsedUp: "0 übrig (aufgebraucht)",
      leftAmount: "{amount} übrig",
      twoLetterOriginError:
        "Bitte gib ein Herkunftsland mit zwei Buchstaben ein.",
      confirmFinishWithRemaining:
        "Diese Tüte als aufgebraucht kennzeichnen? Die restlichen {remaining} werden aus dem Bestand genommen.",
      confirmFinishEmpty:
        "Diese Tüte als aufgebraucht kennzeichnen? Sie wird aus dem Bestand genommen.",
      confirmDiscard:
        "Dieses Saatgut als entsorgt kennzeichnen? Der Rest wird abgeschrieben und erscheint nicht mehr im Bestand.",
      markedFinished: "Als aufgebraucht gekennzeichnet.",
      markedDiscarded: "Als entsorgt gekennzeichnet.",
      saveFailed:
        "Das konnte gerade nicht gespeichert werden. Bitte versuch es noch einmal.",
      markedEmptyFinished: "Als leer und aufgebraucht gekennzeichnet.",
      passportDraftLoadFailed:
        "Die Angaben zum eingegangenen Pass konnten gerade nicht geladen werden. Bitte versuche es noch einmal.",
      receivedPassportRecorded: "Eingegangenen Pflanzenpass erfasst.",
      openPacketPhoto: "Tütenfoto von {title} öffnen",
      goToPacketPhotos: "Zu den Tütenfotos von {title}",
      remainingHeading: "Übrig",
      startedWith: "Anfangs {amount}",
      setAsideVoided:
        "Die verknüpfte Lieferantenrechnung wurde geändert oder storniert, deshalb wurde dieses unbenutzte Saatgut aus dem Bestand genommen.",
      setAsideNotForNursery:
        "Dieser Posten der Lieferantenrechnung ist als nicht für die Gärtnerei markiert, deshalb wurde dieses unbenutzte Saatgut aus dem Bestand genommen.",
      voidedClosed:
        "Die verknüpfte Lieferantenrechnung wurde storniert. Der Inhaber kann bei Bedarf eine andere verknüpfen oder Ersatzkosten eintragen.",
      voidedOpen:
        "Die verknüpfte Lieferantenrechnung wurde storniert. Das Saatgut bleibt auf Lager, und der Inhaber kann bei Bedarf Ersatzkosten eintragen.",
      confirmHowMuchLeft: "Restmenge bestätigen",
      editDetails: "Angaben bearbeiten",
      changeCost: "Kosten ändern",
      setCost: "Kosten eintragen",
      storedInLabel: "Gelagert in",
      sourceLabel: "Quelle",
      parentBatchLabel: "Ausgangscharge",
      noneValue: "Keine",
      costBreakdown: "{net} + MwSt. {vat}",
      costFree: "Nichts (eigenes Saatgut oder Geschenk)",
      adjustBalanceHeading: "Bestand der Samentüte anpassen",
      setCostHeading: "Kosten der Samentüte eintragen",
      editDetailsHeading: "Angaben zur Samentüte bearbeiten",
      linkedCannotOwnSave:
        "Diese Samentüte ist mit einer Lieferantenrechnung verknüpft und kann nicht als selbst geerntet gekennzeichnet werden.",
      unitLockedNote:
        "Die Einheit steht fest, sobald Saatgut ausgesät oder angepasst wurde. Die Anfangsmenge kannst du noch ändern.",
      saveDetails: "Angaben speichern",
      plantPassportSectionLabel: "Pflanzenpass",
      receivedPassportHeading: "Erhaltener Pflanzenpass",
      phytoCertificatePill: "Pflanzengesundheitszeugnis",
      passportNeededPill: "Pass nötig",
      checkIfNeededPill: "Prüfen, ob nötig",
      notNormallyNeededPill: "Meist nicht nötig",
      phytoSummaryDated: "Pflanzengesundheitszeugnis {number} (vom {date}).",
      phytoSummaryBare: "Pflanzengesundheitszeugnis {number}.",
      askedSupplierWithNote:
        "Lieferant am {date} nach dem fehlenden Pass gefragt: {note}.",
      askedSupplierBare: "Lieferant am {date} nach dem fehlenden Pass gefragt.",
      receivedLine: "Eingegangen {date} · {parts}",
      ownSavedNoPassportNote:
        "Für Saatgut von deinen eigenen Pflanzen ist kein eingegangener Pass eines Lieferanten nötig. Die Pflanzen daraus brauchen trotzdem regelmäßige Pflanzengesundheitskontrollen. Verkaufst du sie an einen Betrieb oder online, telefonisch oder per Post, tragen sie deinen eigenen UK Plant Passport mit dem Ursprungsland GB.",
      regulatedSeedNote:
        "Diese Saatgutart steht auf der GB-Liste der geregelten Samen. Erfasse hier den Pflanzenpass des Lieferanten, dann übernimmt ihn jede daraus gesäte Charge automatisch.",
      needsReviewSeedNote:
        "Es ist nicht klar, ob dieses Saatgut einen UK Plant Passport braucht. Frage beim Lieferanten nach.",
      notNormallyNeededNote:
        "Dieses Saatgut braucht normalerweise keinen UK Plant Passport.",
      recordReceivedPassport: "Erhaltenen Pass erfassen",
      chooseSupplierEllipsis: "Lieferanten wählen…",
      partALabel: "Teil A (botanischer Name)",
      partAPlaceholder: "Solanum lycopersicum",
      partBLabel: "Teil B (Registriernummer des Lieferanten)",
      partBPlaceholder: "UK-12345",
      partCLabel: "Teil C (Rückverfolgungscode)",
      partCPlaceholder: "Losnummer",
      partDLabel: "Teil D (Herkunftsland)",
      batchesSownSectionLabel: "Aus diesem Saatgut gesäte Chargen",
      batchesSownHeading: "Gesäte Chargen ({count})",
      noBatchesSownYet: "Aus diesem Saatgut wurde noch keine Charge gesät.",
      amountNotMeasured: "Menge nicht abgemessen",
      traceBatch: "Charge verfolgen",
      stockHistoryHeading: "Bestandsverlauf",
      adjMarkedFinished: "Als aufgebraucht gekennzeichnet",
      adjMarkedDiscarded: "Als entsorgt gekennzeichnet",
      adjConfirmedLeft: "Noch {amount} bestätigt",
      adjConfirmedGeneric: "Restbestand bestätigt",
      adjAdjustedBy: "Um {delta} angepasst",
      finishOrDiscardLabel: "Tüte abschließen oder entsorgen",
      finishedWithPacketHeading: "Mit dieser Tüte fertig?",
      finishedWithPacketBody:
        "Nimm diese Tüte aus dem Bestand, wenn sie leer oder nicht mehr brauchbar ist.",
      markPacketFinished: "Als aufgebraucht kennzeichnen",
      markAsDiscarded: "Als entsorgt kennzeichnen",
    },
    adjust: {
      reasons: {
        extra: "Zusätzliche Tüte gefunden",
        recount: "Korrektur nach Zählung",
        spilt: "Verschüttetes oder beschädigtes Saatgut",
        other: "Anderer Grund",
      },
      belowZeroError: "So viel ist von diesem Saatgut nicht mehr auf Lager.",
      lotClosedError:
        "Eine aufgebrauchte oder entsorgte Samentüte lässt sich nicht anpassen.",
      saveFailed:
        "Diese Anpassung konnte nicht gespeichert werden. Prüfe die Menge und versuche es noch einmal.",
      positiveAmountError: "Bitte gib zum Anpassen eine Menge über null ein.",
      addedNotice: "{amount} ins Saatgutlager aufgenommen.",
      removedNotice: "{amount} aus dem Saatgutlager genommen.",
      addStockBtn: "Hinzufügen (+)",
      takeOffBtn: "Abziehen (-)",
      amountUnitLabel: "Menge ({unit})",
      reasonLabel: "Grund",
      noteOptionalLabel: "Notiz (optional)",
      notePlaceholder: "Weitere Angaben zu dieser Änderung",
      newRemainingBalance: "Neuer Restbestand:",
      cannotGoBelowZero: "(nicht unter 0 möglich)",
      confirmFinishText:
        "Dieses Saatgut als aufgebraucht kennzeichnen? Es ist damit abgeschlossen, und das lässt sich nicht rückgängig machen.",
      confirmDiscardText:
        "Das restliche Saatgut als entsorgt kennzeichnen? Es ist damit abgeschlossen, und das lässt sich nicht rückgängig machen.",
      markedFinishedDone: "Saatgut als aufgebraucht gekennzeichnet.",
      markedDiscardedDone: "Restliches Saatgut entsorgt.",
      confirmFinishedBtn: "Ja, aufgebraucht",
      confirmDiscardBtn: "Ja, entsorgt",
      keepOpen: "Offen lassen",
      markLotFinished: "Als aufgebraucht kennzeichnen",
      saveAdjustment: "Anpassung speichern",
    },
    photos: {
      heading: "Tütenfotos",
      helpTopic: "Tütenfotos",
      fieldSowBy: "Aussaat bis",
      fieldPacketSays: "Was auf der Tüte steht",
      savedReopen:
        "Deine Änderung ist gespeichert. Öffne die Tüte neu, um sie zu sehen.",
      confirmRemove:
        "Dieses Tütenfoto entfernen? Es lässt sich nicht zurückholen.",
      changeFailed:
        "Dieses Foto konnte nicht geändert werden. Öffne die Tüte neu und versuche es noch einmal.",
      prepareReadFailed:
        "Dieses Bild konnte nicht zum Lesen vorbereitet werden. Versuche es mit einem neuen Foto.",
      readFailed:
        "Die Tüte konnte nicht gelesen werden. Versuche es später noch einmal oder gib die Angaben von Hand ein.",
      writingUnclear:
        "Die Schrift war nicht deutlich. Fotografiere die bedruckte Seite näher.",
      fillFailed:
        "Das Foto ist gespeichert, aber die Angaben konnten nicht übernommen werden. Versuche es noch einmal oder bearbeite die Tüte von Hand.",
      filledDone: "Die fehlenden Angaben sind ergänzt.",
      alreadyFilledDone: "Diese Angaben sind schon ausgefüllt.",
      chooseAnotherPhoto: "Anderes Foto wählen",
      galleryLabel: "Fotos dieser Tüte",
      photoNumber: "Foto {index}",
      mainPictureBadge: "· Hauptbild",
      showingSpeciesTitle: "Bild der Pflanzenart",
      showingNurseryPlantTitle: "Pflanzenfoto der Gärtnerei",
      showingSpeciesBody:
        "Dieses Foto kommt aus der Artenbibliothek und kann von deiner Sorte abweichen. Füge ein Foto deiner Samentüte hinzu, damit es hier und im Saatgutlager erscheint.",
      showingNurseryPlantBody:
        "Füge ein Foto der Samentüte hinzu (Vorder- oder Rückseite), damit es hier erscheint oder fehlende Angaben daraus gelesen werden.",
      noPhotosTitle: "Noch keine Tütenfotos",
      noPhotosBody:
        "Füge ein Foto der Vorder- oder Rückseite hinzu, damit alle die Tüte im Saatgutlager schnell finden.",
      photoLimitNote:
        "Entferne ein Foto, bevor du ein weiteres hinzufügst. Jede Tüte kann bis zu 30 Fotos haben.",
      dialogLabel: "Tütenfoto",
      thisIsMainPicture: "Das ist das Hauptbild.",
      checkDetailsNote:
        "Vergleiche diese Angaben mit der Tüte. Nur leere Felder werden ausgefüllt.",
      printUnclearWarning: "Bitte genau prüfen. Der Druck war nicht deutlich.",
      fillMissingDetailsBtn: "Fehlende Daten ergänzen",
      noNewDetails: "Aus diesem Foto gab es nichts Neues zu ergänzen.",
      askCanReadNote:
        "Hortiplanner fragen kann dieses Foto lesen und fehlende Angaben vorschlagen. Gesendet wird nur das Bild. Du kannst die Vorschläge vor dem Speichern prüfen.",
      readThisPhoto: "Dieses Foto lesen",
      makeMainPicture: "Als Hauptbild nehmen",
      removeThisPhoto: "Dieses Foto entfernen",
      closePhoto: "Foto schließen",
    },
    putAway: {
      title: "Wegräumen",
      helpTopic: "Saatgut wegräumen",
      entriesSelected: {
        one: "1 Eintrag ausgewählt",
        other: "{count} Einträge ausgewählt",
      },
      placeConflict:
        "Dieser Name oder Platz geht nicht. Prüfe, wohin er gehört, oder wähle einen anderen Namen.",
      placeAddFailed:
        "Der Platz konnte nicht hinzugefügt werden. Prüfe den Namen und wohin er gehört.",
      placeAddedReopen:
        "Der Platz ist hinzugefügt. Öffne das Saatgutlager neu, um ihn zu sehen.",
      movePlaceUnavailable:
        "Es wurde nichts umgeräumt. Diesen Platz gibt es nicht mehr. Wähle einen anderen.",
      moveFailed:
        "Es wurde nichts umgeräumt. Prüfe, ob alle Tüten noch auf Lager sind, und versuche es noch einmal.",
      chosenPlaceFallback: "dem gewählten Platz",
      boxNameLabel: "Name der Box",
      seedStoreNameLabel: "Name im Saatgutlager",
      insideLabel: "Gehört zu",
      addThisBox: "Diese Box hinzufügen",
      addThisSeedStore: "Dieses Saatgutlager hinzufügen",
      putInLabel: "Legen in",
      chooseBoxOrPlace: "Box oder Platz wählen…",
      addBoxBtn: "Box hinzufügen",
      addSeedStoreBtn: "Saatgutlager hinzufügen",
      addSiteFirst: "Füge zuerst unter Standorte ein Gelände hinzu.",
      putAwayHere: "Hierher räumen",
    },
    linkWizard: {
      steps: {
        pickInvoice: "Lieferantenrechnung wählen",
        pickLine: "Saatgutposten wählen",
        checkAndLink: "Prüfen und verknüpfen",
      },
      chooseInvoiceError: "Bitte wähle zuerst eine Lieferantenrechnung.",
      chooseLineError: "Bitte wähle zuerst den passenden Saatgutposten.",
      refusals: {
        AlreadyLinked:
          "Diese Samentüte ist schon mit einer Lieferantenrechnung verknüpft.",
        SeedStockSetAside:
          "Dieses Saatgut wurde aus dem Saatgutlager genommen, als sein Rechnungsposten geändert, storniert oder als nicht für die Gärtnerei markiert wurde. Es lässt sich deshalb nicht verknüpfen.",
        LineAlreadyUsed:
          "Von der Samentüte dieses Rechnungspostens wurde schon gesät oder ihr Bestand angepasst, deshalb lässt sie sich nicht zusammenführen.",
        LineHasDirectBatches:
          "Mit diesem Rechnungsposten sind schon Chargen direkt verknüpft.",
        PurchaseLineUnavailable: "Dieser Rechnungsposten ist nicht mehr aktiv.",
        generic:
          "Diese Samentüte konnte gerade nicht verknüpft werden. Bitte versuche es noch einmal.",
      },
      linkedMergedNotice:
        "Diese Samentüte ist jetzt mit der Lieferantenrechnung verknüpft, der unbenutzte doppelte Eintrag wurde zusammengeführt.",
      linkedNotice:
        "Diese Samentüte ist jetzt mit der Lieferantenrechnung verknüpft.",
      sectionLabel: "Samentüte mit Lieferantenrechnung verknüpfen",
      title: "Mit Lieferantenrechnung verknüpfen",
      subtitle:
        "{description} · Verknüpfe diese Samentüte mit ihrem Posten auf der Lieferantenrechnung. Kosten, Lieferant und Rechnung bleiben so dabei, schon ausgesäte Schalen ändern sich nicht.",
      stepsLabel: "Schritte: Samentüte verknüpfen",
      loadingInvoices: "Lieferantenrechnungen werden geladen…",
      loadInvoicesFailed:
        "Die Lieferantenrechnungen konnten gerade nicht geladen werden. Bitte versuch es gleich noch einmal.",
      step1Heading: "Lieferantenrechnung wählen",
      filterInvoicesLabel: "Lieferantenrechnungen filtern",
      filterInvoicesPlaceholder: "Lieferant, Nummer oder Saatgut",
      noEligibleInvoices:
        "Keine Lieferantenrechnung mit Saatgutposten gefunden. Füge sie zuerst unter Einkauf hinzu.",
      seedLinesCount: {
        one: "1 Saatgutposten",
        other: "{count} Saatgutposten",
      },
      step2Heading: "Passenden Saatgutposten wählen",
      qtyPrefix: "Menge {qty} · ",
      netPlusVat: "{net} netto + {vat} MwSt.",
      netZeroVat: "{net} netto (0% MwSt.)",
      willMergeDuplicate:
        " · Doppelter Bestand wird zusammengeführt, wenn unbenutzt",
      step3Heading: "Vor dem Verknüpfen prüfen",
      factSeedPacket: "Samentüte",
      factSupplierInvoice: "Lieferantenrechnung",
      factSeedLine: "Saatgutposten",
      seedLineSummary: "{description} ({net} netto)",
      fillMissingCheckbox:
        "Leere Felder für Lieferant und Rechnungsnummer dieser Samentüte aus der Lieferantenrechnung ausfüllen.",
      linking: "Wird verknüpft…",
      linkToThisInvoice: "Mit dieser Rechnung verknüpfen",
    },
  },
  potSizes: {
    title: "Topfgrößen",
    loadFailed:
      "Die Topfgrößen konnten gerade nicht geladen werden. Bitte versuche es gleich noch einmal.",
    loading: "Topfgrößen werden geladen…",
    alreadyOnList: "Diese Topfgröße steht schon in der Liste.",
    enterName: "Bitte gib einen Namen ein.",
    addedNotice: "{name} hinzugefügt.",
    savedAsNotice: "Als {name} gespeichert.",
    savedCountNotice: "Zählung gespeichert.",
    enterWholeNumber: "Bitte gib eine ganze Zahl ein.",
    addPotSize: "Topfgröße hinzufügen",
    costsAndRatesFailed:
      "Topfkosten und der heutige MwSt.-Satz konnten gerade nicht geladen werden. Bitte versuche es noch einmal.",
    ratesFailed:
      "Der heutige Normalsatz der MwSt. konnte gerade nicht geladen werden, deshalb fehlt die MwSt.-Vorschau. Bitte versuche es noch einmal.",
    costsFailed:
      "Die Topfkosten konnten gerade nicht geladen werden. Bitte versuche es noch einmal.",
    newPotSizeLabel: "Neue Topfgröße",
    howManyOptionalLabel: "Wie viele da sind (freiwillig)",
    addThisPotSize: "Diese Topfgröße hinzufügen",
    emptyNote:
      "Füge die Töpfe hinzu, die du nutzt, zum Beispiel 9cm oder 2L. Damit werden Kosten und Preise berechnet.",
    nameLabel: "Name",
    stopUsingLabel: "{name} nicht mehr verwenden",
    stopUsingBtn: "Nicht mehr verwenden",
    needsRecount: "Bitte zähle diese Töpfe noch einmal.",
    aboutInStock: "Es sind etwa {count} auf Lager.",
    notCountedYet: "Diese sind noch nicht gezählt.",
    exactInStock: "Es sind {count} auf Lager.",
    howManyLabel: "Wie viele da sind",
    saveCount: "Zählung speichern",
    countAriaLabel: "{name} zählen",
    countBtn: "Zählen",
    renameAriaLabel: "{name} umbenennen",
    renameBtn: "Umbenennen",
    potSizesNoun: "Topfgrößen",
    allowance: {
      tooMuch:
        "Das ist mehr, als Hortiplanner für eine Pflanze annimmt. Bitte gib höchstens £999.99 ein.",
      previewWithVat: "Das sind {amount} mit {rate}% MwSt.",
      previewBeforeVat: "Das sind {amount} ohne MwSt. bei {rate}%.",
      saveFailed:
        "Die Topfkosten konnten nicht gespeichert werden. Bitte versuche es in einer Minute noch einmal.",
      unchanged: "Dieser Betrag gilt schon, es hat sich nichts geändert.",
      clearedBack:
        "Für das Topfen in {name} wird nichts berechnet, auch nicht für schon erfasstes.",
      clearedFromToday:
        "Für das Topfen in {name} wird ab heute nichts berechnet. Früher Erfasstes behält seinen Betrag.",
      firstAmount:
        "Das ist der erste Betrag für {name}, deshalb gilt er auch für schon erfasstes Topfen.",
      reachesBack:
        "Für {name} gab es bisher keinen Betrag, deshalb gilt der neue auch für schon erfasstes Topfen.",
      fromToday:
        "Der neue Betrag gilt für alles, was ab heute getopft wird, auch für heute schon Erfasstes. Früheres behält seinen Betrag.",
      costInputLabel:
        "Was es kostet, eine Pflanze in diese Größe zu topfen, mit MwSt. (£, freiwillig)",
      helpText:
        "Rechne den Topf, die Erde darin und das Etikett. Jedes Mal, wenn Pflanzen in diese Größe pikiert oder umgetopft werden, wird ihrer Charge dieser Betrag pro Pflanze berechnet. Für Saatschalen lass das Feld leer.",
      beforeVatCheckbox: "Dieser Betrag ist ohne MwSt.",
      saveBtn: "Topfkosten speichern",
      fetchFailed: "Die Topfkosten konnten gerade nicht geladen werden.",
      summarySet:
        "Eine Pflanze in diese Größe zu topfen kostet {withVat} mit MwSt., also {beforeVat} ohne MwSt.",
      summaryNothing:
        "Für das Topfen in diese Größe wird zurzeit nichts berechnet.",
      summaryUnset:
        "Noch hat niemand angegeben, was es kostet, eine Pflanze in diese Größe zu topfen.",
      changeAriaLabel: "Topfkosten für {name} ändern",
      setAriaLabel: "Topfkosten für {name} festlegen",
      changeBtn: "Topfkosten ändern",
      setBtn: "Topfkosten festlegen",
    },
    delivery: {
      loadFailed:
        "Die Topfgrößen konnten nicht geladen werden. Schließe dieses Formular und versuche es noch einmal.",
      removeLinkFailed:
        "Diese Verknüpfung konnte nicht entfernt werden. Lade die Lieferantenrechnung neu und versuche es noch einmal.",
      addSizeFailed:
        "Prüfe den Namen der Größe. Gibt es sie schon, wähle sie aus der Liste oder hole sie im Saatgutlager zurück.",
      linkFailed:
        "Diese Töpfe konnten nicht verknüpft werden. Prüfe Lieferantenrechnung und Topfgröße.",
      removeHeading: "Topfverknüpfung entfernen?",
      addHeading: "Zu Topfgrößen hinzufügen",
      removeExplainer:
        "Das entfernt die Verknüpfung mit {name} und nimmt die Töpfe zurück, die seit der letzten Bestandszählung dazukamen. Spätere Zählungen und Chargen bleiben, wie sie sind.",
      potSizeLabel: "Topfgröße",
      choosePotSize: "Topfgröße wählen",
      addNewSize: "Neue Größe hinzufügen",
      newSizePlaceholder: "9 cm",
      numberOfPotsLabel: "Anzahl neuer Töpfe (freiwillig)",
      numberOfPotsHint:
        "Gib einzelne Töpfe an, bei zwei Stangen zu 50 also 100. Lass das Feld leer, um die Rechnung ohne Bestandsänderung zu verknüpfen, zum Beispiel wenn du die Töpfe schon gezählt hast.",
      afterDeliveryExact: {
        one: "Nach der Lieferung hast du {count} Topf dieser Größe.",
        other: "Nach der Lieferung hast du {count} Töpfe dieser Größe.",
      },
      afterDeliveryAbout: {
        one: "Nach der Lieferung hast du etwa {count} Topf dieser Größe.",
        other: "Nach der Lieferung hast du etwa {count} Töpfe dieser Größe.",
      },
      fromEmptyCheckbox:
        "Vor dieser Lieferung gab es keine Töpfe dieser Größe.",
      recordDeliveryHint:
        "Die Lieferung wird erfasst. Zähle alle Töpfe dieser Größe im Saatgutlager, sobald du weißt, wie viele da sind.",
      removeLinkBtn: "Verknüpfung entfernen",
      addPotsBtn: "Töpfe in den Bestand",
      linkPotSizeBtn: "Topfgröße verknüpfen",
    },
  },
  consumables: {
    title: "Verbrauchsmaterial",
    helpTopic: "Verbrauchsmaterial",
    helpText:
      "Was du für eine Charge verbrauchst, erfasst du unter Produktion. Eine neue Zählung hier ersetzt die Schätzung. Um Material aus einer Rechnung zu übernehmen, wähle bei Lieferantenrechnungen neben einem Posten Kleinmaterial „Zum Verbrauchsmaterial“.",
    addConsumable: "Kleinmaterial hinzufügen",
    loadFailed:
      "Das Verbrauchsmaterial konnte nicht geladen werden. Bitte versuche es noch einmal.",
    loading: "Verbrauchsmaterial wird geladen…",
    confirmStopUsing:
      "{name} nicht mehr nutzen? Du kannst es später unter den nicht mehr genutzten Artikeln zurückholen.",
    saveFailed:
      "Diese Änderung konnte nicht gespeichert werden. Bitte versuche es noch einmal.",
    purchasesNote:
      "Um Material aus einer Rechnung zu übernehmen, wähle neben einem Posten Kleinmaterial „Zum Verbrauchsmaterial“.",
    openSupplierInvoices: "Lieferantenrechnungen öffnen",
    showStoppedCheckbox: "Nicht mehr genutzte zeigen",
    needsCount: "Bitte zählen",
    aboutAmount: "Etwa {amount} {unit}",
    exactAmount: "{amount} {unit}",
    amountInStockLabel: "Menge auf Lager ({unit})",
    saveCount: "Zählung speichern",
    useAgain: "Wieder nutzen",
    countAriaLabel: "{name} zählen",
    moreOptionsAriaLabel: "Weitere Möglichkeiten für {name}",
    emptyArchived: "Du hast noch kein Material aus der Nutzung genommen.",
    emptyActive: "Du hast noch kein Verbrauchsmaterial hinzugefügt.",
    consumablesNoun: "Verbrauchsmaterial",
    batchInputs: {
      potsUnit: "Töpfe",
      loadFailed:
        "Nicht alles Verbrauchsmaterial konnte geladen werden. Bitte versuche es noch einmal.",
      saveFailed:
        "Das konnte nicht erfasst werden. Prüfe Charge und Material und versuche es noch einmal.",
      recordSuppliesUsed: "Verbrauch erfassen",
      loadingSupplies: "Dein Verbrauchsmaterial wird geladen.",
      batchLabel: "Charge",
      chooseBatch: "Charge wählen",
      whatUsedLabel: "Was hast du verbraucht?",
      chooseSupply: "Material wählen",
      groupConsumables: "Verbrauchsmaterial",
      groupPotSizes: "Topfgrößen",
      amountLabelBare: "Menge (freiwillig)",
      amountLabelWithUnit: "Menge ({unit}) (freiwillig)",
      amountPlaceholder: "Leer lassen, wenn unbekannt",
      exactCheckbox: "Ich habe die genaue Menge gemessen.",
      roughHint:
        "Eine grobe Schätzung reicht. Wenn du die Menge leer lässt, merken wir den Bestand zum Zählen vor.",
      ownerCanAddNote:
        "Der Inhaber kann Material und Töpfe im Saatgutlager hinzufügen.",
      recordUseBtn: "Verbrauch erfassen",
      chooseBatchAndSupplyFirst:
        "Wähle zuerst eine Charge und was du verbraucht hast.",
      chooseSupplyFirst: "Wähle zuerst, was du verbraucht hast.",
    },
  },
  plants: {
    title: "Pflanzen",
    plantFallback: "Pflanze",
    backToPlant: "Zurück zu {name}",
    backToPlants: "Zurück zu den Pflanzen",
    changePlantCrumb: "Pflanze ändern",
    addPlant: "Pflanze hinzufügen",
    loadFailed:
      "Die Pflanzenliste konnte gerade nicht geladen werden. Bitte versuche es gleich noch einmal.",
    loading: "Pflanzen werden geladen…",
    potSizesAndVatFailed:
      "Topfgrößen und MwSt.-Einstellungen konnten gerade nicht geladen werden, deshalb fehlen die Preise nach Topfgröße und die MwSt.-Sätze. Bitte versuche es noch einmal.",
    potSizesFailed:
      "Die Topfgrößen konnten gerade nicht geladen werden, deshalb fehlen die Preise nach Topfgröße. Bitte versuche es noch einmal.",
    vatMetaFailed:
      "Die MwSt.-Einstellungen konnten gerade nicht geladen werden, deshalb fehlen die MwSt.-Sätze neben den Möglichkeiten. Bitte versuche es noch einmal.",
    passportNoteRequired:
      "Geregeltes Saatgut: Für gekauftes Saatgut dieser Pflanze brauchst du einen eingegangenen UK Plant Passport vom Lieferanten. Pflanzen, die an Betriebe oder online, telefonisch oder per Post verkauft werden, brauchen immer einen ausgehenden UK Plant Passport.",
    passportNoteReviewSpecies:
      "Saatgutpass prüfen: Kläre, ob das gekaufte Saatgut für den Gemüseanbau ist und einen eingegangenen UK Plant Passport vom Lieferanten braucht. Pflanzen, die an Betriebe oder online, telefonisch oder per Post verkauft werden, brauchen immer einen ausgehenden UK Plant Passport.",
    passportNoteCheckFullName:
      "Saatgutpass prüfen: Trag den vollständigen botanischen Namen ein, um zu klären, ob gekauftes Saatgut einen eingegangenen UK Plant Passport braucht. Pflanzen, die an Betriebe oder online, telefonisch oder per Post verkauft werden, brauchen immer einen ausgehenden UK Plant Passport.",
    passportNoteExempt:
      "Gekauftes Saatgut dieser Pflanze braucht keinen eingegangenen UK Plant Passport. Pflanzen, die an Betriebe oder online, telefonisch oder per Post verkauft werden, brauchen trotzdem einen ausgehenden UK Plant Passport.",
    vatStandardRate: "Der Normalsatz, {rate}%",
    vatStandardPlain: "Der Normalsatz",
    vatReducedRate: "Der ermäßigte Satz, {rate}%",
    vatReducedPlain: "Der ermäßigte Satz",
    vatZero: "Keine MwSt. (Nullsatz)",
    alreadyOnList: "Diese Pflanze steht schon in der Liste.",
    checkNameAndPrices: "Bitte prüfe Name und Preise.",
    printHeading: "Drucken",
    benchCardLabel: "Tischkarte",
    potPlantLabel: "Pflanzenetikett {size}",
    plantLabel: "Pflanzenetikett",
    changeDetailsHeading: "Angaben zu dieser Pflanze ändern",
    noLongerGrown: "Wird nicht mehr angebaut",
    nativeToUk: "Im Vereinigten Königreich heimisch",
    introducedToUk: "Im Vereinigten Königreich eingeführt",
    aboutThisPlant: "Über diese Pflanze",
    growingIt: "Kultur",
    legendThePlant: "Die Pflanze",
    commonNameLabel: "Gebräuchlicher Name",
    varietyLabel: "Sorte",
    botanicalNameLabel: "Botanischer Name",
    categoryLabel: "Kategorie",
    legendGrowing: "Kulturführung",
    lookingUpGrowing: "Kulturhinweise werden gesucht…",
    onlineDetailsUnavailable:
      "Die Pflanzenangaben im Internet sind gerade nicht erreichbar. Du kannst die Pflanze trotzdem hinzufügen.",
    wikipediaSuggestionsHint:
      "Die markierten Felder kommen aus Wikipedia. Bitte prüfe sie vor dem Hinzufügen.",
    nothingToSuggestHint:
      "Dazu gab es keine Vorschläge, trag also ein, was du weißt.",
    positionLabel: "Standort",
    wateringLabel: "Gießen",
    hardinessLabel: "Winterhärte",
    legendRules: "Geltende Regeln",
    xylellaHostLabel: "Xylella-Wirt",
    xylellaHelpTopic: "Xylella-Wirt",
    notMarkedYet: "Noch nicht angegeben",
    highRiskXylellaNote:
      "Diese Pflanze steht auf der GB-Liste der Hochrisiko-Wirte für Xylella fastidiosa.",
    protectedVarietyLabel: "Geschützte Sorte",
    protectedVarietyHelpTopic: "geschützte Sorte",
    legendVatWhenSold: "MwSt. beim Verkauf",
    vatHint:
      "Die meisten Pflanzen werden zum Normalsatz verkauft. Frage deine Steuerberatung, wenn du beim Satz für eine Pflanze unsicher bist.",
    vatUnregisteredNote:
      "Die Gärtnerei ist nicht für die MwSt. registriert, deshalb wird bei Verkäufen keine MwSt. berechnet. Du kannst den Satz trotzdem jetzt wählen. Er gilt, falls sich die Gärtnerei später registriert.",
    legendPrices: "Preise",
    priceForPotLabel: "Preis für {size} (£)",
    saveChanges: "Änderungen speichern",
    addThisPlant: "Diese Pflanze hinzufügen",
    findOrAddLabel: "Pflanze suchen oder hinzufügen",
    allPlantsHeading: "Alle Pflanzen",
    emptyNone:
      "Es gibt noch keine Pflanzen. Suche oben, um die erste hinzuzufügen.",
    pillXylellaHost: "Xylella-Wirt",
    pillRegulatedSeed: "Geregeltes Saatgut",
    pillCheckSeedPassport: "Saatgutpass prüfen",
    quickCreate: {
      vatStandardRate: "Normalsatz ({rate}%)",
      vatStandardPlain: "Normalsatz",
      vatZero:
        "Keine MwSt. (Nullsatz: essbares Gemüse, Obst und Küchenkräuter)",
      vatReducedRate: "Ermäßigter Satz ({rate}%)",
      vatReducedPlain: "Ermäßigter Satz",
      minThreeLettersError:
        "Bitte gib mindestens drei Buchstaben ein, um eine Art zu suchen.",
      detailsWikipedia:
        "Die Kulturhinweise sind Vorschläge aus Wikipedia. Bitte prüfe sie vor dem Speichern.",
      detailsUnavailable:
        "Die Kulturhinweise im Internet waren gerade nicht erreichbar. Du kannst die Pflanze trotzdem anlegen.",
      detailsSpeciesFilled:
        "Botanischer Name aus der Artenliste übernommen. Ergänze die Pflegehinweise, die du behalten willst.",
      commonNameRequired:
        "Bitte gib einen gebräuchlichen Namen für diese Pflanze ein.",
      duplicatePlantError:
        "Eine Pflanze mit diesem Namen und dieser Sorte steht schon in deiner Liste. Schließe dieses Fenster und wähle sie im Pflanzenmenü.",
      createFailed:
        "Die Pflanze konnte nicht angelegt werden. Bitte prüfe die Felder und versuche es noch einmal.",
      title: "Neue Pflanze anlegen",
      subtitle:
        "Füge diese Pflanze deiner Pflanzenliste hinzu, ohne den Rechnungsentwurf zu verlassen.",
      lookupSectionLabel: "Artensuche",
      lookupLabel: "Botanischen Namen und Pflegehinweise suchen",
      lookupPlaceholder: "Gebräuchlichen oder botanischen Namen suchen…",
      lookingUp: "Wird gesucht…",
      lookUpSpecies: "Art suchen",
      linkedToPrefix: "Verknüpft mit",
      clearSpeciesLink: "Artverknüpfung entfernen",
      loadingDetails: "Kulturhinweise werden gesucht…",
      lookupOfflineNote:
        "Die Pflanzenlisten im Internet waren gerade nicht erreichbar, deshalb siehst du nur gespeicherte Arten.",
      noSpeciesMatched:
        "Keine Art passt zu „{query}“. Du kannst die Pflanze unten von Hand speichern.",
      varietyPlaceholder: "z. B. Mammoth Mixed",
      botanicalOptionalLabel: "Botanischer Name (freiwillig)",
      botanicalPlaceholder: "z. B. Lathyrus odoratus",
      categoryOptionalLabel: "Kategorie (freiwillig)",
      categoryPlaceholder: "z. B. Einjährige, Staude, Gemüse",
      vatWhenSoldLabel: "MwSt. beim Verkauf",
      positionOptional: "Standort (freiwillig)",
      wateringOptional: "Gießen (freiwillig)",
      hardinessOptional: "Winterhärte (freiwillig)",
      xylellaHighRiskAuto:
        "Dieser botanische Name steht auf der GB-Liste der Hochrisiko-Wirte für Xylella, deshalb kennzeichnen wir die Pflanze automatisch als Xylella-Wirt.",
      xylellaNotHighRiskAuto:
        "Dieser botanische Name ist in GB kein Hochrisiko-Wirt für Xylella, deshalb kennzeichnen wir die Pflanze automatisch als Nicht-Wirt.",
      xylellaAutoHint:
        "Sobald ein eindeutiger botanischer Name gespeichert ist, prüfen wir automatisch, ob die Pflanze ein Xylella-Wirt ist.",
      creatingPlant: "Pflanze wird angelegt…",
      createNamedPlant: "{name} anlegen",
      createAndSelectPlant: "Pflanze anlegen und auswählen",
    },
  },
  mothers: {
    title: "Mutterpflanzen",
    helpTopic: "Mutterpflanzen",
    helpText:
      "Das sind die Pflanzen, von denen du Stecklinge nimmst. Jede Charge Stecklinge bekommt eine laufende Nummer und führt zu ihrer Mutterpflanze zurück.",
    addMotherPlant: "Mutterpflanze hinzufügen",
    changeMotherPlant: "Mutterpflanze ändern",
    loadFailed:
      "Die Mutterpflanzen konnten gerade nicht geladen werden. Bitte versuche es gleich noch einmal.",
    loading: "Mutterpflanzen werden geladen…",
    notFound: "Diese Mutterpflanze wurde nicht gefunden.",
    detailLoadFailed:
      "Diese Mutterpflanze konnte gerade nicht geladen werden. Bitte versuche es noch einmal.",
    plantsAndPlacesFailed:
      "Pflanzen und Standorte konnten gerade nicht geladen werden. Bitte versuche es noch einmal, bevor du eine Mutterpflanze hinzufügst.",
    plantsFailed:
      "Die Pflanzen konnten gerade nicht geladen werden, deshalb kannst du noch keine für die Mutterpflanze wählen. Bitte versuche es noch einmal.",
    placesFailed:
      "Die Standorte konnten gerade nicht geladen werden. Bis dahin kannst du keinen Platz für die Mutterpflanze wählen.",
    noCuttingsYet: "Noch keine Stecklinge genommen",
    cuttingsSummaryBare: {
      one: "1 Charge Stecklinge",
      other: "{count} Chargen Stecklinge",
    },
    cuttingsSummaryWithLast: {
      one: "1 Charge Stecklinge, zuletzt {day}",
      other: "{count} Chargen Stecklinge, zuletzt {day}",
    },
    columns: {
      name: "Name",
      plant: "Pflanze",
      where: "Wo",
      cuttings: "Stecklinge",
    },
    duplicateOrConflictError:
      "Für diese Pflanze gibt es schon eine Mutterpflanze mit diesem Namen, oder ihre Stecklinge gehören zu einer anderen Pflanze.",
    choosePlantAndNameError:
      "Wähle die Pflanze und gib der Mutterpflanze einen Namen.",
    confirmStopUsing:
      "{name} nicht mehr nutzen? Die davon genommenen Stecklinge bleiben erfasst.",
    archiveFailed:
      "{name} konnte gerade nicht aus der Nutzung genommen werden. Bitte versuche es noch einmal.",
    cuttingsTakenAria: "Stecklinge von {name}",
    cuttingsTakenBtn: "Genommene Stecklinge",
    changeAria: "{name} ändern",
    chooseOption: "Auswählen…",
    namePlaceholder: "Neben der Tür",
    whereOptionalLabel: "Wo sie steht (freiwillig)",
    addThisMotherPlant: "Diese Mutterpflanze hinzufügen",
    cuttingsRoundBatch: "Stecklinge {round}: Charge {code}",
    startDateNotKnown: "Startdatum unbekannt",
    traceBtn: "Verfolgen",
    noCuttingsRecorded: "Von ihr wurden noch keine Stecklinge genommen.",
    emptyNone: "Es gibt noch keine Mutterpflanzen.",
    emptyBody:
      "Füge die Mutterpflanzen hinzu, von denen du Stecklinge schneidest, damit jede Stecklingscharge auf ihre Mutterpflanze zurückgeführt werden kann.",
    addFirstMotherPlant: "Erste Mutterpflanze hinzufügen",
    motherPlantsNoun: "Mutterpflanzen",
  },
  trace: {
    title: "Charge verfolgen",
    helpTopic: "Chargen verfolgen",
    helpText:
      "Hier siehst du, woher eine Charge kam, welche Pässe dazu eingegangen sind, was damit gemacht wurde und wer sie gekauft hat. Genau das möchte die Pflanzengesundheitskontrolle sehen. Suche eine Charge nach ihrem Code, einer Schale oder einem Topf, in dem sie war, der Pflanze, der Losnummer auf der Tüte, dem Lieferanten oder danach, an wen die Pflanzen gingen.",
    batchCrumb: "Charge {code}",
    loadFailed:
      "Die Chargen konnten gerade nicht geladen werden. Bitte versuche es gleich noch einmal.",
    notFound: "Diese Charge wurde nicht gefunden.",
    reportLoadFailed:
      "Der Bericht zu dieser Charge konnte gerade nicht geladen werden. Bitte versuche es noch einmal.",
    backToTrace: "Zurück zu „Charge verfolgen“",
    printReport: "Bericht drucken",
    printAgain: "Noch einmal drucken",
    searchLabel: "Charge, Schale, Pflanze, Los, Lieferant oder Kunde",
    searchPlaceholder: "Zum Beispiel B000012",
    searchHint:
      "Du kannst auch nach jeder Registriernummer eines Lieferanten suchen.",
    loadingBatches: "Chargen werden geladen…",
    newestBatchesHeading: "Neueste Chargen",
    noBatchMatches: "Keine Charge passt dazu.",
    noBatchesYet: "Es gibt noch keine Chargen.",
    sourceLabels: {
      SeedLot: "Aus Saatgut",
      BoughtIn: "Als Pflanzen gekauft",
      Cuttings: "Aus Stecklingen",
    },
    startDateNotKnownLower: "Startdatum unbekannt",
    batchesNoun: "Chargen",
  },
} as const;
