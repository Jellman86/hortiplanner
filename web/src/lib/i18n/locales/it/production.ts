export const production = {
  layouts: {
    list: "Elenco",
    cards: "Schede",
    table: "Tabella",
  },
  plantCategories: {
    Annual: "Annuale",
    Biennial: "Biennale",
    Perennial: "Perenne",
    Vegetable: "Ortaggio",
    Herb: "Aromatica",
    Fruit: "Pianta da frutto",
    Climber: "Rampicante",
    Shrub: "Arbusto",
    Tree: "Albero",
    Bulb: "Bulbosa",
    Grass: "Graminacea",
    Alpine: "Alpina",
  },
  purchaseLineKinds: {
    Seed: "Semi",
    Plants: "Piante",
    Sundries: "Materiali",
  },
  archive: {
    refusalHasPlaces: {
      one: "Contiene ancora uno spazio. Prima spostalo o smetti di usarlo.",
      other:
        "Contiene ancora {count} spazi. Prima spostali o smetti di usarli.",
    },
    refusalHasSeedStock: {
      one: "Contiene ancora dei semi. Prima spostali altrove in Deposito semi.",
      other:
        "Contiene ancora {count} bustine di semi. Prima spostale altrove in Deposito semi.",
    },
    refusalHasTrays: {
      one: "C'è ancora un vassoio. Prima spostalo altrove.",
      other: "Ci sono ancora {count} vassoi. Prima spostali altrove.",
    },
    confirmStopUsing:
      "Smettere di usare {name}? Non verrà più proposto, ma tutto quello che è registrato resta e puoi ripristinarlo.",
    cannotStopYet: "Non puoi ancora smettere di usare {name}. {reason}",
    failed: "Non ha funzionato. Riprova.",
    noLongerUsedHeading: "Non più usato",
    restoreConflict:
      "C'è già una voce attiva con quel nome. Rinominala o smetti di usarla prima di ripristinare questa.",
    restoreParentArchived:
      "Questo spazio è dentro un altro che non è più usato. Ripristina prima quello che lo contiene.",
    restoreFailed: "Non è stato possibile ripristinarlo. Riprova.",
    restoring: "Ripristino…",
    useAgain: "Usa di nuovo",
    nothingHere: "Al momento qui non c'è nulla.",
    hideThese: "Nascondi questi",
    showArchived: "Mostra quelli non più usati",
  },
  packetPhoto: {
    limitReached:
      "Forse ci sono già 30 foto. Rimuovine una prima di aggiungerne un'altra.",
    chooseSmaller: "Scegli una foto JPEG, PNG o WebP più piccola.",
    saveFailed: "Non è stato possibile salvare la foto. Riprova.",
  },
  entryPhotos: {
    saveFailed: "Non è stato possibile salvare. Scegli una foto.",
    confirmRemove: "Rimuovere questa foto?",
    removeFailed: "Non è stato possibile rimuovere quella foto.",
    altPot: "Il vaso",
    altPlace: "Lo spazio",
    removePhoto: "Rimuovi foto",
    askAboutPhoto: "Chiedi della foto {index} di {total}",
    addPhoto: "Aggiungi una foto",
  },
  timelinePlace: {
    photoFrom: "Foto di {name}",
    enlargePhoto: "Ingrandisci la foto di {path}",
    placePhotoAlt: "Foto dello spazio {path}",
    mapPositionAlt: "Posizione di {path} sulla mappa del vivaio",
    photoDialogLabel: "Foto di {path}",
    fullPhotoAlt: "Foto intera di {path}",
  },
  seedPacketVisual: {
    viewDetailsFor: "Vedi i dettagli di {title}",
    addPhoto: "Aggiungi una foto",
  },
  lifecycles: {
    title: "Produzione",
    helpTopic: "Produzione",
    helpText:
      "Queste sono tutte le piante che coltivi. Scegline una per vedere cosa è stato fatto e registrare altro.",
    addInvoiceOrSeed: "Aggiungi fattura o semi",
    addSeedOrBatch: "Aggiungi semi o lotto",
    placeArchivedNotice:
      "Quello spazio non è più in uso, quindi vengono mostrati tutti gli spazi.",
    loadFailed:
      "Non è stato possibile caricare i cicli colturali. Riprova tra un momento.",
    detailNotFound: "Quel ciclo colturale non è stato trovato.",
    detailLoadFailed:
      "Non è stato possibile caricare quel ciclo colturale. Riprova.",
    placesLoadFailed:
      "Non è stato possibile caricare gli spazi, quindi il filtro per spazio non è ancora disponibile.",
    loadingProduction: "Caricamento della produzione…",
    loadingTimeline: "Caricamento del ciclo colturale…",
    backToPlace: "Torna a {place}",
    thePlaceFallback: "lo spazio",
    toolsLabel: "Strumenti di produzione",
    toolTrays: "Vassoi e azioni multiple",
    toolSeedStore: "Deposito semi",
    toolTrace: "Traccia un lotto",
    toolRegister: "Registro fitosanitario",
    searchLabel:
      "Cerca per pianta, numero di fattura, lotto o numero di vassoio",
    searchPlaceholder: "Pianta, lotto…",
    placeFilterLabel: "Spazio",
    allPlaces: "Tutti gli spazi",
    missingDetailsCount: "Dati mancanti ({count})",
    missingDetailsHelpTopic: "Dati mancanti",
    showingFinished: "Con i finiti",
    includeFinished: "Includi i finiti",
    stageFilterGroupLabel: "Filtra per fase colturale",
    stageFilters: {
      all: "Tutti",
      seed: "Deposito semi",
      sown: "Seminato",
      germinated: "Germinato",
      growing: "Coltivazione",
      ready: "Pronto",
      sold: "Venduto",
    },
    stages: {
      SeedStore: "Deposito semi",
      Sown: "Seminato",
      Germinated: "Germinato",
      Growing: "Coltivazione",
      Ready: "Pronto per la vendita",
      Sold: "Venduto",
      Finished: "Esaurito",
    },
    badges: {
      onPlantHealthHold: "In blocco fitosanitario",
      ownSavedSeed: "Semi raccolti in vivaio",
      detailsCompletePassport: "Dati completi per un passaporto",
      knowWhereFrom: "Provenienza nota",
      seedPacketNotKnown: "Bustina di semi sconosciuta",
      noSupplierInvoiceYet: "Ancora nessuna fattura fornitore",
      originMissing: "Manca il paese di origine",
      needsReceivedPassport: "Manca il passaporto ricevuto",
      needsSeedPassport: "Manca il passaporto dei semi",
    },
    gaps: {
      addSupplierInvoice: "Aggiungi la fattura del fornitore",
      sayWhereFrom: "Indica da dove viene",
      sayWhichSeedPacket: "Indica da quale bustina di semi viene",
    },
    openSeeHistory: "Vedi cronologia",
    openBatch: "Apri lotto",
    openBatches: "Lotti aperti",
    notSownYet: "Non ancora seminato",
    notCountedYet: "Ancora da contare",
    noPlantsLeft: "Non restano piante",
    plantsCount: {
      one: "{count} pianta",
      other: "{count} piante",
    },
    atLeastPlants: {
      one: "Almeno {count} pianta",
      other: "Almeno {count} piante",
    },
    placeAndMore: {
      one: "{where} e 1 altro spazio",
      other: "{where} e altri {count} spazi",
    },
    andMorePlaces: {
      one: "E 1 altro spazio.",
      other: "E altri {count} spazi.",
    },
    traysCount: {
      one: "{count} vassoio",
      other: "{count} vassoi",
    },
    batchesCount: {
      one: "{count} lotto",
      other: "{count} lotti",
    },
    elapsedDay: "Giorno {days}",
    stops: {
      bought: "Acquistato",
      origin: "Origine",
      missing: "Manca",
      invoiceLinked: "Fattura collegata",
      recorded: "Registrato",
      seedStore: "Deposito semi",
      started: "Avviate",
      matchPlant: "Abbina pianta",
      addOrigin: "Aggiungi origine",
      inSeedStore: "Nel Deposito semi",
      checkPacket: "Controlla bustina",
      checkBalance: "Controlla saldo",
      sown: "Seminato",
      notYet: "Non ancora",
      germinated: "Germinato",
      growing: "Crescita",
      livePlus: "{count}+ vive",
      liveCount: {
        one: "{count} viva",
        other: "{count} vive",
      },
      notCounted: "Non contato",
      finished: "Esaurito",
      lostCount: {
        one: "{count} persa",
        other: "{count} perse",
      },
      noLivePlants: "Nessuna pianta viva",
      sold: "Venduto",
      soldCount: {
        one: "{count} venduta",
        other: "{count} vendute",
      },
      noneYet: "Ancora nessuna",
    },
    fewerColumns: "Meno colonne",
    moreColumns: "Più colonne",
    layoutGroupLabel: "Vista",
    layoutHelpTopic: "le viste di Produzione",
    placeScopeNote:
      "Sono mostrate le colture in {place} e negli spazi interni.",
    showEveryPlace: "Mostra tutti gli spazi",
    emptyFiltered: "Nulla corrisponde a questi filtri.",
    emptyNone:
      "Non cresce ancora nulla. Tutto quello che semini, propaghi per talea o acquisti comparirà qui.",
    clearFilters: "Togli i filtri",
    startBatch: "Avvia un lotto",
    tableCaption: "Tutte le colture, una per riga",
    columns: {
      plant: "Pianta",
      growingNow: "In coltura",
      stage: "Fase",
      where: "Dove",
      details: "Dettagli",
      detailsTooltip: "Ordina per primi i lotti da controllare.",
      seedLeft: "Semi rimasti",
      lastWork: "Ultimo lavoro",
      supplier: "Fornitore",
      germinated: "Germinato",
      sold: "Venduto",
      lost: "Perse",
      batches: "Lotti",
      trays: "Vassoi",
      invoice: "Fattura",
      unitCost: "Costo unitario",
      totalCost: "Costo totale",
      started: "Avviate",
      traysAndBatches: "Vassoi e lotti",
    },
    notCounted: "Non contato",
    noneYet: "Ancora nessuna",
    notKnown: "Non noto",
    whereGrowingDesktop: "Dove cresce {title}",
    whereGrowingPhone: "Tutti gli spazi dove cresce {title}",
    soldCountText: {
      one: "{count} venduta",
      other: "{count} vendute",
    },
    hideDetails: "Nascondi i dettagli",
    moreDetails: "Altri dettagli",
    invoiceRef: "Fattura {ref}",
    lotRef: "Lotto {ref}",
    seedPacketHeading: "Bustina di semi",
    linkedInvoice: "Fattura collegata",
    startedFallback: "Avviate",
    costHeading: "Costo",
    supplierAndInvoice: "Fornitore e fattura",
    supplierHeading: "Fornitore",
    invoiceHeading: "Fattura",
    originHeading: "Origine",
    lastWorkOn: "Ultimo lavoro {day}",
    needsPlantMatch: "Pianta da abbinare",
    sowByDate: "Da seminare entro il {date}",
    batchesHeading: "Lotti",
    germinatedHeading: "Germinato",
    growingNowHeading: "In coltivazione",
    seedStoreHeading: "Deposito semi",
    unitCostHeading: "Costo unitario",
    soldSlashLost: "Vendute / Perse",
    moreChips: "+{count} altri",
    soldAndLost: "{sold} vendute, {lost} perse",
    howFarLabel: "A che punto è",
    detailsMissingSr: ", dati mancanti",
    cropsNoun: "colture",
    showMoreLabel: "Mostra altro",
  },
  timeline: {
    lookups: {
      places: "spazi",
      suppliers: "fornitori",
      parentBatches: "lotti di origine",
      plants: "piante",
      loadFailed:
        "Non è stato possibile caricare {missing}, quindi potrebbero mancare alcune scelte. Riprova.",
    },
    archivedPlant: "Pianta archiviata",
    passportRequestFallback: "these plants",
    passportRequestLot: " (lot {ref})",
    passportRequestMessage:
      "Hello, please could you send the UK Plant Passport (Parts A to D) for {what}{ref}? We need it for our APHA plant health records.",
    copied: "Copiato.",
    copyFailed:
      "La copia automatica non è riuscita. Seleziona e copia il testo qui sopra.",
    passportAskedSaved:
      "Salvata la data in cui hai chiesto al fornitore. Registra qui il passaporto quando arriva.",
    passportPhytoSaved: "Certificato fitosanitario {number} salvato.",
    passportAskedError: "Controlla la data in cui hai chiesto al fornitore.",
    passportFieldsError:
      "Controlla il fornitore, la data di arrivo e le parti A, B e D del passaporto.",
    passportConfirmCopiedError:
      "Spunta la casella per confermare che hai copiato questi dati dall'etichetta del passaporto delle piante del fornitore.",
    passportRecorded: "Il passaporto ricevuto per i semi è stato registrato.",
    passportGenericError:
      "Controlla il fornitore, la data di arrivo e le parti del passaporto (A, B e D sono obbligatorie).",
    balanceAlreadyConfirmed:
      "La quantità rimasta in questa bustina di semi è già stata confermata.",
    balanceInvalid: "Controlla la quantità rimasta e i semi per bustina.",
    balanceSaveFailed:
      "Non è stato possibile salvare quella quantità. Riprova.",
    balanceEmptySaved: "Bustina di semi segnata come vuota e finita.",
    balanceConfirmedAs: "Quantità rimasta confermata: {amount}.",
    describeSeedError: "Descrivi i semi.",
    positiveStartingAmountError:
      "Inserisci una quantità iniziale maggiore di zero.",
    wholeNumberInvoiceSyncError:
      "Le quantità di una fattura collegata devono essere bustine intere. Inserisci un numero intero o togli la spunta all'aggiornamento della fattura.",
    seedSavedAndSynced:
      "Dati della bustina e quantità della fattura collegata salvati.",
    seedSaved: "Dati della bustina di semi salvati.",
    undoInputFailed:
      "Non è stato possibile annullare questo utilizzo. Riprova.",
    undoInputDone: "Questo utilizzo è stato annullato.",
    undidEvent: 'Annullato: "{headline}".',
    costAmountPositiveError: "Inserisci una quantità maggiore di zero.",
    seedSetAsideCostError:
      "Questi semi sono stati tolti dal magazzino quando la loro riga di fattura fornitore è stata cambiata, annullata o segnata come non per il vivaio, quindi non si può assegnare un costo.",
    checkAmountAndDateError: "Controlla l'importo e la data.",
    seedCostSaved: "Costo della bustina di semi salvato.",
    containerNoLivePlants:
      "Questo contenitore non ha più piante vive di quel lotto.",
    wholeNumberError: "Inserisci un numero intero valido.",
    countRecordFailed: "Non è stato possibile registrare quel conteggio.",
    countUpdated: "Conteggio di {container} aggiornato a {count}.",
    thisContainerFallback: "questo contenitore",
    lossRecordFailed:
      "Non è stato possibile registrare quella perdita. Controlla che la quantità non superi le piante nel contenitore.",
    lossRecordedUncountedAll:
      "Perdita registrata (tutte le piante) in {container}.",
    lossRecordedUncountedSome:
      "Perdita registrata (alcune piante) in {container}.",
    lossRecordedCounted: "Perdita di {count} registrata in {container}.",
    extraCostPositiveError: "Inserisci un costo maggiore di zero.",
    extraCostDescribeError: "Descrivi a cosa si riferisce questo costo.",
    extraCostRecordFailed: "Non è stato possibile registrare quel costo.",
    extraCostAdded: "Costo aggiunto a questo ciclo colturale.",
    inlineMissingPlant: "Non ancora abbinato a una pianta del tuo elenco.",
    inlineMissingOrigin: "Manca il paese di origine.",
    actionMatchPlant: "Abbina pianta",
    actionSetOrigin: "Indica l'origine",
    actionSayWhereFrom: "Indica da dove viene",
    actionSayWhichSeedPacket: "Indica da quale bustina di semi viene",
    ownSeedAlreadyRecorded:
      "La provenienza di questi semi era già registrata, quindi la pagina è stata aggiornata.",
    ownSeedFailed:
      "Non è stato possibile confermare che sono semi propri o avanzati. Riprova tra un minuto.",
    ownSeedConfirmed:
      "Confermati come semi propri o avanzati, senza fattura fornitore.",
    editOpenPurchase: "Apri fattura fornitore",
    editLinkSeedStock: "Aggiungi la fattura del fornitore",
    editAdjustStock: "Correggi scorte",
    editAddCost: "Aggiungi costo",
    editSeedPacket: "Modifica bustina di semi",
    editSowing: "Modifica semina",
    editBatch: "Modifica lotto",
    editDetails: "Modifica dati",
    stopCompleted: "Completato",
    stopCurrent: "Fase attuale",
    stopMissing: "Dati mancanti",
    stopUpcoming: "In arrivo",
    stopRecorded: "Registrato",
    backToProduction: "Torna a Produzione",
    summaryLabel: "Riepilogo del ciclo colturale",
    savedFromOwnPlants: "Raccolti dalle nostre piante",
    fromBatch: "Dal lotto {code}",
    currentlyInSeedStore: "Ora nel deposito semi",
    seedDiscarded: "Semi eliminati",
    packetBalanceNeedsChecking: "Quantità della bustina da controllare",
    seedBalanceNeedsChecking: "Quantità di semi da controllare",
    leftAmount: "Restano {amount}",
    leftInSeedStore: "{amount} rimasti nel deposito semi",
    seedPacketFinished: "Bustina di semi finita",
    seedFinished: "Semi finiti",
    statSaved: "Raccolti",
    statBought: "Acquistato",
    statInSeedStore: "Nel deposito semi",
    statBatches: "Lotti",
    statGrowingNow: "In coltivazione",
    statUnmeasured: "Non misurato",
    statLost: "Perse",
    statSold: "Venduto",
    statUnitCost: "Costo unitario",
    statTotalCost: "Costo totale",
    liveTraysLabel: "Vassoi con piante vive",
    workOnTrayUncounted: "Lavora su {code} (non contato)",
    workOnTrayAbout: "Lavora su {code} (circa {count})",
    workOnTrayExact: "Lavora su {code} ({count})",
    milestoneRailLabel: "Fasi del ciclo colturale",
    legendOffice: "Ufficio e amministrazione",
    legendGrowing: "Coltivazione e lavoro in vivaio",
    batchFilterLabel: "Filtra per lotto",
    allBatchesCount: "Tutti i lotti ({count})",
    batchGrowingOption: "{code} ({count} in coltivazione)",
    suppliesRecordedNotice: "I materiali usati sono stati registrati.",
    unmeasuredSownLead:
      "Questi semi sono stati seminati senza registrare la quantità usata.",
    howMuchIsLeft: "Quanto ne resta?",
    emptyMarkFinished: "Vuota, segna come finita",
    otherAmount: "Altra quantità",
    amountLeftUnit: "Quantità rimasta ({unit})",
    amountLeftPlaceholder: "es. 0.5",
    approxSeedsPerPacket: "Semi per bustina, circa (facoltativo)",
    saveBalance: "Salva la quantità",
    timelineLabel: "Cronologia della coltura",
    dateMissing: "Manca",
    dateOrigin: "Origine",
    viewReceipt: "Vedi ricevuta",
    recordedBy: "Registrato da {actor}",
    undoStepConfirm: "Annullare questo passaggio?",
    confirmUndo: "Conferma annullamento",
    actionNeededLead: "Questo passaggio richiede un'azione:",
    matchPlantHelpTopic: "abbinare una pianta",
    ownOrLeftoverSeed: "Semi propri o avanzati",
    descriptionLabel: "Descrizione",
    unitLabel: "Unità",
    units: {
      Packets: "Bustine",
      Seeds: "Semi",
      Grams: "Grammi",
    },
    startingAmountLabel: "Quantità iniziale",
    startingAmountConfirmedNote:
      "Dopo un controllo delle scorte la quantità iniziale non si può più cambiare. Usa invece Correggi scorte.",
    startingAmountClosedNote:
      "La quantità iniziale non si può cambiare dopo che i semi sono stati segnati come finiti o eliminati.",
    unitLockedNote:
      "L'unità resta fissa quando ci sono già semine, ma puoi ancora correggere la quantità iniziale qui sopra.",
    syncInvoiceCheckbox: "Aggiorna anche la quantità della fattura collegata",
    syncInvoiceWholeNumberNote:
      "Inserisci un numero intero di bustine per aggiornare anche la quantità della fattura collegata.",
    syncInvoiceExplainer:
      "Nella fattura collegata cambia solo il numero di bustine di quella riga. Il totale della riga e l'IVA restano come pagati.",
    linkedCannotOwnSave:
      "I semi collegati a una fattura fornitore non si possono segnare come raccolti in vivaio.",
    ownSavedPassportNote:
      "Per i semi raccolti in vivaio non serve un UK Plant Passport ricevuto dal fornitore.",
    parentBatchLabel: "Lotto da cui sono stati raccolti (facoltativo)",
    parentBatchNone: "Non collegato a un lotto specifico",
    storagePlaceLabel: "Luogo di conservazione",
    notSet: "Non indicato",
    notListed: "Non in elenco",
    lotOrReferenceLabel: "Lotto o riferimento",
    seedsPerPacketLabel: "Semi per bustina",
    packetSaysLabel: "Sulla bustina c'è scritto",
    countryOfOriginLabel: "Paese di origine",
    somewhereElse: "Altrove…",
    twoLetterCodeLabel: "Codice paese di due lettere",
    notesLabel: "Note",
    seedChangesFootNote:
      "Le modifiche vengono salvate su questa bustina di semi.",
    saveSeedDetails: "Salva i dati dei semi",
    setStockCount: "Inserisci conteggio",
    recordLoss: "Registra perdita",
    uncountedTray: "Vassoio non contato",
    someOfThem: "Alcune",
    allOfThem: "Tutte",
    currentLiveCount: "Vive ora",
    plantsLost: "Piante perse",
    reasonLabel: "Motivo",
    recordsAuditableEvent:
      "Registra una nuova voce verificabile per {container}.",
    saveCount: "Salva il conteggio",
    amountPoundsLabel: "Importo (£)",
    whatItWasForLabel: "A cosa è servito",
    extraCostPlaceholder: "es. vasi da 9 cm e terriccio senza torba",
    addsExtraBatchCost: "Aggiunge un altro costo del lotto al costo unitario.",
    saveCost: "Salva il costo",
    ownSeedConfirmNote:
      "Conferma che erano semi propri o avanzati, senza fattura fornitore. Con semi propri o avanzati il costo è £0.00; con costo non noto restano fuori dalle cifre di costi e guadagno.",
    savedOrLeftoverZero: "Semi propri o avanzati (£0)",
    noInvoiceCostUnknown: "Nessuna fattura (costo non noto)",
    nextRowLabel: "Avanti",
    liveRowLabel: "Vive",
    sowFromThisSeed: "Semina da questi semi",
    changeSeedCost: "Cambia il costo dei semi",
    setSeedCost: "Inserisci il costo dei semi",
    recordReceivedSeedPassport: "Registra il passaporto ricevuto per i semi",
    unsownNeedsPlantNote:
      "Ora nel deposito semi. Abbinali a una pianta del tuo elenco adesso, o quando li semini.",
    unsownReadyToSowNote:
      "Ora nel deposito semi, pronti da seminare quando ti servono.",
    costAnswerLabel: "Risposta sul costo",
    costAnswerAmount: "È stato pagato un importo",
    costAnswerFree: "Non è costato nulla (semi propri o regalo)",
    costAnswerNotKnown: "Non noto",
    dateAcquiredLabel: "Data di arrivo",
    amountPaidWithVatLabel: "Importo pagato (£, IVA compresa)",
    vatRateLabel: "Aliquota IVA",
    vatZero: "Senza IVA (0%)",
    vatStandard: "Aliquota ordinaria",
    vatReduced: "Aliquota ridotta",
    regulatedSeedNeedsPassport:
      "Per questi semi regolamentati serve un passaporto delle piante del fornitore in archivio.",
    didPassportComeLegend:
      "Con questi semi è arrivato un passaporto delle piante?",
    ppModeYes: "Sì, copialo dall'etichetta del fornitore",
    ppModeAsked: "No, l'ho chiesto al fornitore",
    ppModePhyto:
      "Arrivate con un certificato fitosanitario (importazione diretta)",
    messageToSupplierLabel: "Messaggio che puoi inviare al fornitore:",
    copyMessage: "Copia il messaggio",
    dateYouAskedLabel: "Data della richiesta",
    noteOptionalLabel: "Nota (facoltativa)",
    askedNotePlaceholder: "Email inviata all'ufficio vendite",
    askedStaysOpenNote:
      "Resta aperto finché il passaporto non arriva e lo registri.",
    phytoNumberLabel: "Numero del certificato fitosanitario",
    phytoNumberPlaceholder: "es. NL-PHYTO-2026-88",
    phytoDateLabel: "Data del certificato",
    chooseSupplier: "Scegli fornitore",
    dateReceivedLabel: "Data di arrivo",
    partALabel: "Nome botanico (Parte A)",
    partBLabel: "Registrazione del fornitore (Parte B)",
    partBHintNote:
      "I dati salvati del fornitore mostrano {hint} solo come riferimento. Copia ciò che è stampato sulla bustina o sul documento di consegna.",
    partCLabel: "Codice di tracciabilità / lotto (Parte C, facoltativo)",
    partDLabel: "Paese di origine (Parte D)",
    partDPlaceholder: "es. GB",
    partELabel: "Parte E (facoltativa, se c'è)",
    copiedFromLabelCheckbox:
      "Ho copiato questi dati dall'etichetta del passaporto delle piante del fornitore.",
    tickCopiedBeforeSaving:
      "Prima di salvare, spunta la casella sopra per confermare che hai copiato questi dati dall'etichetta del passaporto delle piante del fornitore.",
    saveDateAsked: "Salva la data",
    saveCertificate: "Salva il certificato",
    savePassport: "Salva il passaporto",
    matchPlantFootNote:
      "L'abbinamento collega questa bustina al tuo elenco delle piante, così puoi usarla per seminare.",
    savePlantMatch: "Salva abbinamento",
    batchLabel: "Lotto",
    quickCostPlaceholder: "es. terriccio, vasi o etichette",
    recordedOnBatch: "Registrato sul lotto {code}.",
    traceThisBatchCode: "Traccia questo lotto ({code})",
  },
  newWizard: {
    steps: {
      origin: "Provenienza",
      match: "Abbina le piante",
      sowOrStore: "Semina o conserva",
      batchPage: "Pagina del lotto",
    },
    lookups: {
      suppliers: "fornitori",
      plants: "piante",
      places: "spazi",
      supplierInvoices: "fatture fornitori",
      loadFailed: {
        one: "Non è stato possibile caricare {missing}, quindi quell'elenco potrebbe mancare. Riprova.",
        other:
          "Non è stato possibile caricare {missing}, quindi quegli elenchi potrebbero mancare. Riprova.",
      },
    },
    readFailedInitial:
      "Non è stato possibile leggere quella fattura in automatico. Inserisci i dati qui sotto, il file verrà comunque allegato.",
    readFailedReplacement:
      "Non è stato possibile leggere quel file sostitutivo. I dati precedenti della fattura sono stati conservati.",
    readFailedExceptionInitial:
      "Non è stato possibile leggere quel file di fattura. Puoi inserire i dati qui sotto.",
    archivedPlant: "Pianta archiviata",
    needOneLineError:
      "Aggiungi almeno una riga di fattura con una descrizione.",
    invalidQuantityError:
      'Inserisci una quantità maggiore di zero per "{description}", o lascia vuoto.',
    invalidNetError: 'Inserisci un costo senza IVA valido per "{description}".',
    invalidVatError: 'Inserisci un importo IVA valido per "{description}".',
    needSupplierError: "Scegli un fornitore o inserisci il nome di uno nuovo.",
    supplierAddFailed:
      "Non è stato possibile aggiungere quel fornitore. Controlla il nome e riprova.",
    invoiceSaveFailed:
      "Non è stato possibile salvare quella fattura fornitore. Controlla data, importi e righe.",
    receiptAttachFailed:
      "La fattura è stata salvata, ma non è stato possibile allegare il file della ricevuta. Puoi caricarlo più tardi da Acquisti.",
    loadStep2AfterReceiptWarn:
      "{warning} Non è stato possibile caricare le righe della fattura, quindi prova a continuare di nuovo.",
    loadStep2Failed:
      "La fattura è stata salvata, ma non è stato possibile caricare le sue bustine di semi e le righe. Prova a continuare di nuovo.",
    allPlantLinesStarted:
      "Tutte le righe di piante di quella fattura hanno già lotti avviati.",
    invoiceSavedNoLinesAfterWarn:
      "{warning} Aggiungi una riga di semi o piante per seguirla in Produzione.",
    invoiceSavedNoLines:
      "Fattura salvata. Aggiungi una riga di semi o piante per seguirla in Produzione.",
    seedReloadFailed:
      "Non è stato possibile caricare quella bustina di semi. Riprova.",
    describeSeedError: "Descrivi la bustina di semi o la varietà.",
    positiveAmountError: "Inserisci una quantità maggiore di zero.",
    seedSaveFailed: "Non è stato possibile salvare quella bustina di semi.",
    seedAddedNotice: "Bustina di semi aggiunta al Deposito semi.",
    commonNameRequired: "Inserisci un nome comune per la nuova pianta.",
    plantAddFailed:
      "Non è stato possibile aggiungere quella pianta (forse esiste già).",
    plantAddedAndMatched:
      "Nuova pianta aggiunta e abbinata a questa bustina di semi.",
    saveMatchFailed:
      "Non è stato possibile salvare {description}. Controlla i campi e riprova.",
    refreshMatchFailed:
      "Non è stato possibile aggiornare la bustina di semi salvata. Riprova.",
    savedMultipleSeedPackets: {
      one: "Salvata in Deposito semi.",
      other: "{count} bustine di semi salvate in Deposito semi.",
    },
    introOwner:
      "Parti da una fattura fornitore per avere dati completi, oppure registra direttamente talee e semi propri.",
    introStaff:
      "Aggiungi una bustina di semi al Deposito semi, o avvia subito delle talee o un lotto.",
    stepsLabelOwner: "Passaggi per aggiungere fattura o semi",
    stepsLabelStaff: "Passaggi per aggiungere semi o lotto",
    invoiceSavedHeading: "Fattura fornitore salvata",
    invoiceSavedRetryBody:
      "La fattura fornitore è già salvata, quindi i suoi dati sono bloccati per evitare un doppione. Ricarica le bustine di semi e le righe per proseguire al passaggio 2.",
    retryLoadingStep2: "Ricarica il passaggio 2",
    backToProduction: "Torna a Produzione",
    chooseHowToStartLabel: "Scegli come avviare questo lotto",
    uploadOptionTitle: "Carica fattura fornitore",
    uploadOptionBody:
      "Carica un PDF o una foto da leggere in automatico, oppure scrivi tu la fattura.",
    existingOptionTitle: "Scegli una fattura esistente",
    existingOptionBody:
      "Scegli una fattura fornitore già salvata in Acquisti e inizia a coltivare da lì.",
    noInvoiceOptionTitle: "Inizia senza fattura",
    noInvoiceOptionBody:
      "Registra talee tue, semi propri o una bustina più vecchia. Puoi collegare una fattura fornitore più tardi.",
    uploadDropzoneTitle: "Carica un PDF o una foto di una fattura fornitore",
    uploadDropzoneBody:
      "Legge fornitore, numero di fattura, data, importi, numero di bustine e dati del lotto, da controllare.",
    uploadDropzoneAiNote:
      "Con la lettura su questo server il file resta nel tuo vivaio. Con la lettura tramite IA solo questa fattura va al servizio di IA scelto in Impostazioni, e nulla viene salvato finché non controlli.",
    readWithAi: "Leggi con IA",
    readOnServer: "Leggi su questo server",
    uploadAndRead: "Carica e leggi fattura",
    typeYourself: "Scrivila tu",
    newSupplierOption: "Nuovo fornitore…",
    newSupplierNameLabel: "Nome del nuovo fornitore",
    newSupplierPlaceholder: "es. Simply Seed",
    invoiceDateLabel: "Data della fattura",
    invoiceReferenceLabel: "Numero fattura",
    invoiceReferencePlaceholder: "es. SS299422",
    invoiceLinesHeading: "Righe della fattura",
    addLine: "Aggiungi riga",
    lineDescriptionPlaceholder: "es. Salvia Piccolo, 100 semi",
    kindLabel: "Tipo",
    qtyLabel: "Qtà",
    netPoundsLabel: "Netto (£)",
    vatPoundsLabel: "IVA (£)",
    removeLine: "Rimuovi riga",
    saveAndContinue: "Salva e continua",
    totalFooter: "Totale: {total} (netto {net} + IVA {vat})",
    totalFooterWithCheck: "Totale: {total} (netto {net} + IVA {vat}) · {check}",
    findExistingLabel: "Cerca una fattura fornitore esistente",
    findExistingPlaceholder: "Fornitore, numero o articolo",
    noMatchingInvoices: "Nessuna fattura fornitore corrispondente.",
    invoiceLinesCount: {
      one: "1 riga",
      other: "{count} righe",
    },
    addSeedToStoreBtn: "Aggiungi semi al Deposito semi",
    startDirectlyBtn: "Avvia direttamente talee o un lotto",
    seedDescriptionLabel: "Descrizione dei semi",
    seedDescriptionPlaceholder: "Pisello odoroso 'Matucana', semi raccolti",
    plantOptionalLabel: "Pianta (facoltativo)",
    matchInStep2: "Abbina al passaggio 2",
    amountLabel: "Quantità",
    lotHelpNote:
      "Copia il numero di lotto dalla bustina, così puoi rintracciare i semi se c'è un problema.",
    originHelpNote:
      "È il luogo dove sono stati prodotti i semi o le piante. Si trova sulla bustina o sull'etichetta del fornitore.",
    canLinkLaterNote:
      "Puoi collegare una fattura fornitore a questa bustina di semi in qualsiasi momento.",
    willBeSavedInSeedStore:
      "Questa bustina di semi verrà salvata in Deposito semi.",
    ownCuttingsTitle: "Talee proprie da una pianta madre",
    ownCuttingsOwner: "Prelevate in vivaio. Non serve una fattura fornitore.",
    ownCuttingsStaff: "Prelevate in vivaio da una delle tue piante madri.",
    sowStraightAwayTitle: "Semina subito",
    sowStraightAwayOwner:
      "Avvia ora un lotto e collega più tardi una fattura fornitore, se ne hai una.",
    sowStraightAwayStaff: "Avvia subito un lotto.",
    boughtInTitle: "Piantine o piante acquistate",
    boughtInOwner:
      "Registra ora le piante acquistate e collega più tardi la fattura fornitore.",
    boughtInStaff: "Registra subito piantine o piante acquistate.",
    step2Intro:
      "Abbina ogni bustina di semi a una pianta del tuo elenco e controlla dove si trova, il lotto o riferimento e il paese di origine.",
    matched: "Abbinata",
    unmatched: "Non abbinata",
    notMatchedYet: "Non ancora abbinata",
    archivedSuffix: "{name} (archiviata)",
    sowByLabel: "Da seminare entro",
    addNewPlantBtn: "La pianta non c'è? Aggiungila",
    addNewPlantHeading: "Aggiungi una nuova pianta all'elenco",
    commonNameLabel: "Nome comune",
    varietyOptionalLabel: "Varietà (facoltativo)",
    botanicalForPassportsLabel: "Nome botanico (facoltativo)",
    botanicalPlaceholder: "es. Salvia splendens",
    saveAndMatchPlant: "Salva e abbina pianta",
    backToStep1: "Torna al passaggio 1",
    step2SavedSeedStatus:
      "La bustina di semi è salvata. Continua per conservarla o seminarla.",
    step2SavedInvoiceStatus:
      "La fattura e le bustine di semi sono salvate. Continua per conservarle o seminarle.",
    step3StartImmediately:
      "Avvia subito un lotto. Quando salvi, la sua pagina si apre da sola.",
    chooseAnotherOption: "Scegli un'altra opzione",
    chooseDifferentPlantLine: "Scegli un'altra riga di piante",
    storeOrGrowHeading: "Conservare o iniziare subito?",
    storeOrGrowBody:
      "Tieni queste bustine nel deposito semi per seminarle più avanti, o semina subito qui il primo vassoio.",
    seedLotSelectLabel: "Semi da seminare o aprire",
    seedLotOptionLeft: "{name} (restano {amount})",
    keepInSeedStoreTitle: "Tieni nel Deposito semi",
    keepInSeedStoreBody:
      "Salva questa bustina in Deposito semi per seminarla più avanti.",
    sowTrayNowTitle: "Semina un vassoio ora",
    sowTrayNowBody:
      "Registra quanti semi usi, il vassoio e dove va, poi apri la pagina del lotto.",
    sowTrayNoneLeftBody:
      "Questa bustina non ha più semi. Aprila invece in Deposito semi.",
    mixedInvoiceHeading: "Questa fattura comprende anche piante acquistate",
    plantLineToStartLabel: "Riga di piante da avviare",
    startBatchForLine: "Avvia un lotto per {description}",
    linkedForPassportsNote:
      "Collegato automaticamente alla fattura fornitore salvata.",
    choosePlantLineHeading: "Scegli una riga di piante da questa fattura",
    choosePlantLineBody:
      "Scegli quale riga di piante non ancora iniziata vuoi registrare ora come nuovo lotto.",
    quantityValue: "Quantità: {count}",
  },
  seedStock: {
    title: "Deposito semi",
    addSeedPacket: "Aggiungi bustina di semi",
    loadFailed:
      "Non è stato possibile caricare il deposito semi. Riprova tra un momento.",
    loading: "Caricamento del deposito semi…",
    notFound: "Questa bustina di semi non è stata trovata.",
    detailLoadFailed:
      "Non è stato possibile caricare quella bustina di semi. Riprova.",
    lookups: {
      plants: "piante",
      suppliers: "fornitori",
      places: "spazi",
      parentBatches: "lotti di origine",
      loadFailed:
        "Non è stato possibile caricare: {missing}. Alcune scelte potrebbero mancare.",
    },
    units: {
      packet: {
        one: "bustina",
        other: "bustine",
      },
      seed: {
        one: "seme",
        other: "semi",
      },
      grams: "g",
    },
    amount: {
      packets: {
        one: "{count} bustina",
        other: "{count} bustine",
      },
      seeds: {
        one: "{count} seme",
        other: "{count} semi",
      },
      grams: "{count} g",
      checkPacketSuffix: "{base} (controlla la bustina)",
    },
    remaining: {
      checkPacketUpTo: "Controlla la bustina (fino a {amount})",
      checkBalanceUpTo: "Controlla quanto resta (fino a {amount})",
      noneLeft: "Finito",
      left: "Restano {amount}",
      compactDiscarded: "Scartato",
      compactCheckPacket: "Controlla bustina",
      compactCheckBalance: "Controlla saldo",
      compactFinished: "Esaurito",
    },
    statuses: {
      Held: "In magazzino",
      PartlySown: "Seminata in parte",
      UsedUp: "Esaurito",
      Discarded: "Scartato",
    },
    checkingReasons: {
      noPlant: "Nessuna pianta abbinata",
      needsPassport: "Serve il passaporto",
      pastSowBy: "Termine di semina passato",
      sowBySoon: "Da seminare presto",
      uncertainBalance: "Controlla quanto resta",
    },
    linkedInvoiceSaysWithRef: "La fattura {ref} ora indica {amount}.",
    linkedInvoiceSaysBare:
      "La fattura fornitore collegata ora indica {amount}.",
    updateProblems: {
      ownerOnly:
        "Solo il titolare del vivaio può cambiare la quantità sulla fattura fornitore collegata.",
      belowUsedAmount:
        "La quantità iniziale non può essere inferiore ai semi già seminati ({used}).",
      lotClosed:
        "Non si può cambiare la quantità iniziale di una bustina finita o eliminata.",
      balanceConfirmed:
        "Dopo un controllo delle scorte la quantità iniziale non si può più cambiare. Usa invece Correggi scorte.",
      purchaseSyncRequiresPackets:
        "Solo i semi contati in bustine possono cambiare la quantità sulla fattura fornitore collegata.",
      purchaseQuantityMustBeWhole:
        "Le quantità di una fattura collegata devono essere bustine intere.",
      notLinkedToActivePurchase:
        "Questa bustina non è collegata a nessuna fattura fornitore attiva.",
      linkedToPurchase:
        "I semi collegati a una fattura fornitore non si possono segnare come raccolti in vivaio.",
      ownSavedSeed:
        "I semi raccolti in proprio non si possono collegare a una fattura fornitore.",
      provenanceCycle:
        "Scegli un lotto di origine che non venga da questa bustina né da un lotto seminato con questa bustina.",
      unitLocked:
        "L'unità non si può più cambiare dopo una semina o una correzione.",
      generic:
        "Controlla la descrizione, la quantità iniziale e il codice del paese.",
    },
    groups: {
      Box: "Scatola",
      "Type of plant": "Tipo di pianta",
      Supplier: "Fornitore",
      Nothing: "Niente",
      notInBox: "Non ancora in una scatola",
      typeNotKnown: "Tipo non noto",
      ownSavedSeed: "Semi raccolti in vivaio",
      supplierNotKnown: "Fornitore non noto",
    },
    movedNotice: {
      one: "I semi ora sono in {path}.",
      other: "{count} voci ora sono in {path}.",
    },
    movedReloadFailed:
      "I semi sono stati riposti. Riapri il deposito semi per vedere le modifiche.",
    saveBadRequest:
      "Controlla la descrizione, la quantità iniziale e il codice del paese.",
    saveFailed: "Non è stato possibile salvare questi semi. Riprova.",
    photoRetryOffline:
      "Non è stato possibile salvare la foto. Controlla la connessione e riprova.",
    detailReloadOffline:
      "Non è stato possibile caricare i dettagli. Controlla la connessione e riprova.",
    confirmSaveOffline:
      "Non è stato possibile confermare il salvataggio. Controlla la connessione e riprova.",
    addSteps: {
      whatSeed: "Che semi sono?",
      storageAndDetails: "Dove si trova e dati della bustina",
      originSowByCost: "Origine, termine di semina e costo",
      ariaLabel: "Passaggi per aggiungere una bustina di semi",
    },
    validateDescription:
      "Inserisci una descrizione per questa bustina di semi.",
    validateInitialAmount:
      "Inserisci una quantità iniziale tra 0.001 e 1,000,000.",
    validateSeedsPerPacket:
      "Inserisci un numero intero di semi per bustina o lascia vuoto.",
    validateOriginCountry:
      "Scegli il paese di origine o inserisci il codice di due lettere.",
    validateCost:
      "Inserisci un costo maggiore di zero con al massimo due decimali o lascia vuoto.",
    savedHeading: "La bustina di semi è stata salvata.",
    savingPhotoStatus: "Salvataggio della foto della bustina in corso.",
    checkingDetailsStatus: "Attendi mentre controlliamo i dettagli.",
    retryPhoto: "Riprova con la foto",
    openSavedPacket: "Apri la bustina salvata",
    retrySave: "Riprova a salvare",
    continueWithoutPhoto: "Continua senza la foto",
    backToSeedStore: "Torna al deposito semi",
    photoWillBeSaved: "Questa foto verrà salvata con la bustina di semi.",
    leaveOutPhoto: "Non includere la foto",
    descriptionPacketLabel: "Descrizione (come sulla bustina o in fattura)",
    descriptionPacketPlaceholder: "Pomodoro Moneymaker, 250 semi",
    plantPickerOptionalLabel: "Pianta (facoltativo, si può abbinare dopo)",
    ownSavedPassportExplainer:
      "Per i semi raccolti dalle tue piante non serve un UK Plant Passport del fornitore. Se ne coltivi piante da vendere, fai i soliti controlli fitosanitari ed emetti il tuo UK Plant Passport con paese di origine GB.",
    howMuchLabel: "Quanti?",
    step2OptionalHint:
      "Sono tutti facoltativi. Aggiungi quello che c'è scritto sulla bustina o passa direttamente all'ultimo passaggio.",
    storedInOptional: "Si trova in (facoltativo)",
    supplierOptional: "Fornitore (facoltativo)",
    seedsPerPacketOptional: "Semi per bustina (facoltativo)",
    packetSaysOptional: "Scritto sulla bustina (facoltativo)",
    packetSaysPlaceholder: "circa 250 semi",
    lotOptional: "Lotto o riferimento (facoltativo)",
    lotPlaceholder: "Il numero di lotto riportato sulla bustina",
    lotHelpNote:
      "Con il numero di lotto stampato sulla bustina puoi risalire ai semi in seguito.",
    originHelpNote:
      "Dove sono stati prodotti i semi. Guarda la bustina o l'etichetta del fornitore.",
    twoLetterPassportCode: "Codice paese di due lettere, per esempio NL",
    costPaidOptional: "Costo pagato (£, facoltativo)",
    costNothingCheckbox: "Non è costata niente (semi propri o regalo)",
    notesOptional: "Note (facoltativo)",
    saveSeedPacket: "Salva bustina di semi",
    skipDetailsAndSave: "Salta i dettagli e salva",
    consumablesNeedCount: {
      one: "1 materiale di consumo da contare",
      other: "{count} materiali di consumo da contare",
    },
    searchLabel: "Cerca nel deposito semi",
    searchPlaceholder: "Pianta, varietà…",
    filterGroupLabel: "Filtra il deposito semi",
    filterInStock: "In magazzino ({count})",
    filterNeedsChecking: "Da controllare ({count})",
    filterFinished: "Finite ({count})",
    filterPlaceLabel: "Filtra per posto",
    groupByLabel: "Raggruppa per",
    layoutHelpTopic: "l'elenco del deposito semi",
    putAwayCount: "Riponi ({count})",
    clearSelection: "Annulla la selezione",
    emptyNone:
      "Non ci sono ancora bustine nel deposito. Le righe di semi salvate in Acquisti compaiono qui da sole, oppure puoi aggiungere le bustine a mano.",
    emptyFiltered: "Nessuna bustina corrisponde a questi filtri.",
    entriesNoun: "voci di semi",
    rows: {
      groupEntriesCount: {
        one: "1 voce",
        other: "{count} voci",
      },
      selectItem: "Seleziona {title}",
      seedsPerPacket: {
        one: "{count} seme per bustina",
        other: "{count} semi per bustina",
      },
      lotPrefix: "Lotto {ref}",
      sowByPrefix: "Da seminare entro il {date}",
      ownSavedPill: "Semi raccolti in vivaio",
      passportKeptPill: "Passaporto archiviato",
      notMatchedCalmPill: "Non ancora abbinata a una pianta",
      usedOfTotalSown: "Seminato: {used} su {total}",
      sowFromThis: "Semina da qui",
      seeHistory: "Vedi cronologia",
      plantInfo: "Scheda pianta",
      openDetails: "Apri dettagli",
      putInBox: "Metti in una scatola",
      addPhoto: "Aggiungi una foto",
    },
    detail: {
      usageUnmeasured: "Uso non misurato",
      zeroLeftUsedUp: "0 rimasti (esaurito)",
      leftAmount: "Restano {amount}",
      twoLetterOriginError: "Inserisci il paese di origine con due lettere.",
      confirmFinishWithRemaining:
        "Segnare questa bustina come finita? Quello che resta ({remaining}) uscirà dal magazzino.",
      confirmFinishEmpty:
        "Segnare questa bustina come finita? Uscirà dal magazzino.",
      confirmDiscard:
        "Segnare questi semi come eliminati? Quello che resta verrà stornato e non comparirà più in magazzino.",
      markedFinished: "Segnata come finita.",
      markedDiscarded: "Segnata come eliminata.",
      saveFailed: "Non è stato possibile salvare in questo momento. Riprova.",
      markedEmptyFinished: "Segnata come vuota e finita.",
      passportDraftLoadFailed:
        "Non è stato possibile caricare i dati del passaporto ricevuto. Riprova.",
      receivedPassportRecorded: "Passaporto delle piante ricevuto registrato.",
      openPacketPhoto: "Apri la foto della bustina di {title}",
      goToPacketPhotos: "Vai alle foto della bustina di {title}",
      remainingHeading: "Resta",
      startedWith: "All'inizio: {amount}",
      setAsideVoided:
        "La fattura fornitore collegata è stata modificata o annullata, quindi questi semi non usati sono usciti dal magazzino.",
      setAsideNotForNursery:
        "Questa riga della fattura fornitore è segnata come non per il vivaio, quindi questi semi non usati sono usciti dal magazzino.",
      voidedClosed:
        "La fattura fornitore collegata è stata annullata. Se serve, il titolare può collegare un'altra fattura o inserire un costo sostitutivo.",
      voidedOpen:
        "La fattura fornitore collegata è stata annullata. I semi restano in magazzino e, se serve, il titolare può inserire un costo sostitutivo.",
      confirmHowMuchLeft: "Conferma quanto resta",
      editDetails: "Modifica dati",
      changeCost: "Cambia costo",
      setCost: "Inserisci costo",
      storedInLabel: "Conservato in",
      sourceLabel: "Fonte",
      parentBatchLabel: "Lotto di origine",
      noneValue: "Nessuno",
      costBreakdown: "{net} + IVA {vat}",
      costFree: "Niente (semi propri o regalo)",
      adjustBalanceHeading: "Correggi quanto resta nella bustina",
      setCostHeading: "Inserisci il costo della bustina",
      editDetailsHeading: "Modifica i dati della bustina",
      linkedCannotOwnSave:
        "Questa bustina è collegata a una fattura fornitore, quindi non si può segnare come semi raccolti in proprio.",
      unitLockedNote:
        "L'unità resta bloccata dopo una semina o una correzione, ma puoi ancora cambiare la quantità iniziale.",
      saveDetails: "Salva dettagli",
      plantPassportSectionLabel: "Passaporto delle piante",
      receivedPassportHeading: "Passaporto delle piante ricevuto",
      phytoCertificatePill: "Certificato fitosanitario",
      passportNeededPill: "Serve il passaporto",
      checkIfNeededPill: "Controlla se serve",
      notNormallyNeededPill: "Di solito non serve",
      phytoSummaryDated: "Certificato fitosanitario {number} (del {date}).",
      phytoSummaryBare: "Certificato fitosanitario {number}.",
      askedSupplierWithNote:
        "Il {date} è stato chiesto al fornitore il passaporto mancante: {note}.",
      askedSupplierBare:
        "Il {date} è stato chiesto al fornitore il passaporto mancante.",
      receivedLine: "Ricevuto il {date} · {parts}",
      ownSavedNoPassportNote:
        "I semi raccolti dalle tue piante non hanno bisogno di un passaporto ricevuto dal fornitore. Le piante che ne nascono richiedono comunque controlli fitosanitari regolari. Se le vendi a un'azienda, oppure online, per telefono o per posta, portano il tuo UK Plant Passport con paese di origine GB.",
      regulatedSeedNote:
        "Questa specie è nell'elenco GB dei semi regolamentati. Registra qui il passaporto delle piante del fornitore e ogni lotto seminato con questi semi lo erediterà da solo.",
      needsReviewSeedNote:
        "Non possiamo sapere se per questi semi serve un UK Plant Passport. Chiedi al fornitore.",
      notNormallyNeededNote:
        "Di solito per questi semi non serve un UK Plant Passport.",
      recordReceivedPassport: "Registra il passaporto ricevuto",
      chooseSupplierEllipsis: "Scegli un fornitore…",
      partALabel: "Parte A (nome botanico)",
      partAPlaceholder: "Solanum lycopersicum",
      partBLabel: "Parte B (registrazione del fornitore)",
      partBPlaceholder: "UK-12345",
      partCLabel: "Parte C (codice di tracciabilità)",
      partCPlaceholder: "Numero di lotto",
      partDLabel: "Parte D (paese di origine)",
      batchesSownSectionLabel: "Lotti seminati con questi semi",
      batchesSownHeading: "Lotti seminati ({count})",
      noBatchesSownYet:
        "Con questi semi non è ancora stato seminato nessun lotto.",
      amountNotMeasured: "Quantità non misurata",
      traceBatch: "Traccia lotto",
      stockHistoryHeading: "Storico del magazzino",
      adjMarkedFinished: "Segnata come finita",
      adjMarkedDiscarded: "Segnata come eliminata",
      adjConfirmedLeft: "Quantità rimasta confermata: {amount}",
      adjConfirmedGeneric: "Quantità rimasta confermata",
      adjAdjustedBy: "Correzione di {delta}",
      finishOrDiscardLabel: "Chiudi o elimina la bustina",
      finishedWithPacketHeading: "Hai finito questa bustina?",
      finishedWithPacketBody:
        "Togli questa bustina dal magazzino quando è vuota o non si può più usare.",
      markPacketFinished: "Segna bustina come finita",
      markAsDiscarded: "Segna come eliminata",
    },
    adjust: {
      reasons: {
        extra: "Trovata un'altra bustina",
        recount: "Correzione dopo il conteggio",
        spilt: "Semi caduti o rovinati",
        other: "Altro motivo",
      },
      belowZeroError: "Stai togliendo più semi di quanti ne restano.",
      lotClosedError: "Una bustina finita o eliminata non si può correggere.",
      saveFailed:
        "Non è stato possibile salvare la correzione. Controlla la quantità e riprova.",
      positiveAmountError: "Inserisci una quantità maggiore di zero.",
      addedNotice: "Aggiunto al deposito semi: {amount}.",
      removedNotice: "Tolto dal deposito semi: {amount}.",
      addStockBtn: "Aggiungi (+)",
      takeOffBtn: "Togli (-)",
      amountUnitLabel: "Quantità ({unit})",
      reasonLabel: "Motivo",
      noteOptionalLabel: "Nota (facoltativa)",
      notePlaceholder: "Altre note su questa modifica",
      newRemainingBalance: "Quanto resterà:",
      cannotGoBelowZero: "(non può scendere sotto 0)",
      confirmFinishText:
        "Segnare questi semi come finiti? Verranno chiusi e non si può annullare.",
      confirmDiscardText:
        "Segnare i semi rimasti come eliminati? Verranno chiusi e non si può annullare.",
      markedFinishedDone: "Semi segnati come finiti.",
      markedDiscardedDone: "Semi rimasti eliminati.",
      confirmFinishedBtn: "Sì, sono finiti",
      confirmDiscardBtn: "Sì, elimina",
      keepOpen: "Lascia aperto",
      markLotFinished: "Segna come finiti",
      saveAdjustment: "Salva correzione",
    },
    photos: {
      heading: "Foto della bustina",
      helpTopic: "le foto della bustina",
      fieldSowBy: "Da seminare entro",
      fieldPacketSays: "Scritto sulla bustina",
      savedReopen:
        "La modifica è stata salvata. Riapri la bustina per vederla.",
      confirmRemove:
        "Rimuovere questa foto della bustina? Non si può recuperare.",
      changeFailed:
        "Non è stato possibile modificare questa foto. Riapri la bustina e riprova.",
      prepareReadFailed:
        "Non è stato possibile preparare questa immagine per la lettura. Prova con un'altra foto.",
      readFailed:
        "Non è stato possibile leggere la bustina. Riprova più tardi o inserisci i dati a mano.",
      writingUnclear:
        "La scritta non era chiara. Fai una foto più da vicino del lato stampato.",
      fillFailed:
        "La foto è salvata, ma non è stato possibile aggiungere i dati. Riprova o modifica la bustina a mano.",
      filledDone: "I dati mancanti sono stati aggiunti.",
      alreadyFilledDone: "Questi dati sono già compilati.",
      chooseAnotherPhoto: "Scegli un'altra foto",
      galleryLabel: "Foto di questa bustina",
      photoNumber: "Foto {index}",
      mainPictureBadge: "· Immagine principale",
      showingSpeciesTitle: "Immagine della specie",
      showingNurseryPlantTitle: "Foto della pianta del vivaio",
      showingSpeciesBody:
        "Questa foto viene dalla raccolta delle specie e può essere diversa dalla tua varietà. Aggiungi una foto della tua bustina per vederla qui e nel deposito semi.",
      showingNurseryPlantBody:
        "Aggiungi una foto della bustina (davanti o dietro) per vederla qui o per leggere i dati mancanti.",
      noPhotosTitle: "Ancora nessuna foto della bustina",
      noPhotosBody:
        "Aggiungi una foto della bustina, davanti o dietro, così tutti la trovano subito nel deposito semi.",
      photoLimitNote:
        "Rimuovi una foto prima di aggiungerne un'altra. Ogni bustina può avere fino a 30 foto.",
      dialogLabel: "Foto della bustina",
      thisIsMainPicture: "Questa è l'immagine principale.",
      checkDetailsNote:
        "Confronta questi dati con la bustina. Verranno compilati solo i campi vuoti.",
      printUnclearWarning:
        "Controlla con attenzione. La stampa non era chiara.",
      fillMissingDetailsBtn: "Compila i dati mancanti",
      noNewDetails: "Da questa foto non c'era niente di nuovo da aggiungere.",
      askCanReadNote:
        "Chiedi a Hortiplanner può leggere questa foto e suggerire i dati mancanti. Viene inviata solo l'immagine. Puoi controllare i suggerimenti prima di salvare.",
      readThisPhoto: "Leggi questa foto",
      makeMainPicture: "Usa come immagine principale",
      removeThisPhoto: "Rimuovi questa foto",
      closePhoto: "Chiudi la foto",
    },
    putAway: {
      title: "Riponi",
      helpTopic: "come riporre i semi",
      entriesSelected: {
        one: "1 voce selezionata",
        other: "{count} voci selezionate",
      },
      placeConflict:
        "Questo nome o posto non è disponibile. Controlla dove va o scegli un altro nome.",
      placeAddFailed:
        "Non è stato possibile aggiungere il posto. Controlla il nome e dove va.",
      placeAddedReopen:
        "Il posto è stato aggiunto. Riapri il deposito semi per vederlo.",
      movePlaceUnavailable:
        "Non è stato spostato niente. Quel posto non è più disponibile. Scegline un altro.",
      moveFailed:
        "Non è stato spostato niente. Controlla che tutte le bustine siano ancora in magazzino e riprova.",
      chosenPlaceFallback: "il posto scelto",
      boxNameLabel: "Nome della scatola",
      seedStoreNameLabel: "Nome nel deposito semi",
      insideLabel: "Dentro",
      addThisBox: "Aggiungi questa scatola",
      addThisSeedStore: "Aggiungi questo deposito",
      putInLabel: "Metti in",
      chooseBoxOrPlace: "Scegli una scatola o un posto…",
      addBoxBtn: "Aggiungi una scatola",
      addSeedStoreBtn: "Aggiungi un deposito semi",
      addSiteFirst: "Prima aggiungi una sede in Spazi.",
      putAwayHere: "Riponi qui",
    },
    linkWizard: {
      steps: {
        pickInvoice: "Scegli fattura fornitore",
        pickLine: "Scegli riga di semi",
        checkAndLink: "Controlla e collega",
      },
      chooseInvoiceError: "Scegli una fattura fornitore prima di continuare.",
      chooseLineError:
        "Scegli la riga di semi corrispondente prima di continuare.",
      refusals: {
        AlreadyLinked:
          "Questa bustina è già collegata a una fattura fornitore.",
        SeedStockSetAside:
          "Questi semi sono usciti dal deposito quando la loro riga di fattura è stata modificata, annullata o segnata come non per il vivaio, quindi non si possono collegare a una fattura fornitore.",
        LineAlreadyUsed:
          "La bustina di quella riga di fattura è già stata seminata o corretta, quindi non si può unire.",
        LineHasDirectBatches:
          "A quella riga di fattura sono già collegati direttamente dei lotti.",
        PurchaseLineUnavailable: "Quella riga di fattura non è più attiva.",
        generic: "Non è stato possibile collegare questa bustina. Riprova.",
      },
      linkedMergedNotice:
        "Questa bustina ora è collegata alla fattura fornitore e la voce doppia non usata è stata unita.",
      linkedNotice: "Questa bustina ora è collegata alla fattura fornitore.",
      sectionLabel: "Collega la bustina a una fattura fornitore",
      title: "Collega a una fattura fornitore",
      subtitle:
        "{description} · Collega questa bustina alla sua riga della fattura fornitore, così conserva costo, fornitore e fattura salvata. I vassoi già seminati non cambiano.",
      stepsLabel: "Passaggi per collegare la bustina",
      loadingInvoices: "Caricamento delle fatture fornitori…",
      loadInvoicesFailed:
        "Non è stato possibile caricare le fatture fornitori. Riprova tra un momento.",
      step1Heading: "Scegli la fattura fornitore",
      filterInvoicesLabel: "Filtra fatture fornitori",
      filterInvoicesPlaceholder: "Fornitore, riferimento o semi",
      noEligibleInvoices:
        "Nessuna fattura fornitore con righe di semi. Aggiungi prima la fattura in Acquisti.",
      seedLinesCount: {
        one: "1 riga di semi",
        other: "{count} righe di semi",
      },
      step2Heading: "Scegli la riga di semi corrispondente",
      qtyPrefix: "Qtà {qty} · ",
      netPlusVat: "{net} netto + {vat} IVA",
      netZeroVat: "{net} netto (IVA 0%)",
      willMergeDuplicate: " · La voce doppia verrà unita se nessuno l'ha usata",
      step3Heading: "Controlla prima di collegare",
      factSeedPacket: "Bustina di semi",
      factSupplierInvoice: "Fattura fornitore",
      factSeedLine: "Riga di semi",
      seedLineSummary: "{description} ({net} netto)",
      fillMissingCheckbox:
        "Compila il fornitore e il riferimento fattura di questa bustina, se vuoti, con i dati della fattura fornitore.",
      linking: "Collegamento…",
      linkToThisInvoice: "Collega a questa fattura",
    },
  },
  potSizes: {
    title: "Misure dei vasi",
    loadFailed:
      "Non è stato possibile caricare le misure dei vasi. Riprova tra un momento.",
    loading: "Caricamento delle misure dei vasi…",
    alreadyOnList: "Questa misura di vaso è già nell'elenco.",
    enterName: "Inserisci un nome.",
    addedNotice: "{name} aggiunto.",
    savedAsNotice: "Salvato come {name}.",
    savedCountNotice: "Conteggio salvato.",
    enterWholeNumber: "Inserisci un numero intero.",
    addPotSize: "Aggiungi una misura di vaso",
    costsAndRatesFailed:
      "Non è stato possibile caricare i costi di invasatura e l'aliquota IVA di oggi. Riprova.",
    ratesFailed:
      "Non è stato possibile caricare l'aliquota IVA ordinaria di oggi, quindi il calcolo dell'IVA non compare. Riprova.",
    costsFailed:
      "Non è stato possibile caricare i costi di invasatura. Riprova.",
    newPotSizeLabel: "Nuova misura di vaso",
    howManyOptionalLabel: "Quanti ne abbiamo (facoltativo)",
    addThisPotSize: "Aggiungi questa misura",
    emptyNote:
      "Aggiungi i vasi che usi, per esempio 9cm o 2L. Servono per calcolare costi e prezzi.",
    nameLabel: "Nome",
    stopUsingLabel: "Non usare più {name}",
    stopUsingBtn: "Non usare più",
    needsRecount: "Conta di nuovo questi vasi.",
    aboutInStock: "Ce ne sono circa {count} in magazzino.",
    notCountedYet: "Questi non sono ancora stati contati.",
    exactInStock: "Ce ne sono {count} in magazzino.",
    howManyLabel: "Quanti ne abbiamo",
    saveCount: "Salva il conteggio",
    countAriaLabel: "Conta {name}",
    countBtn: "Conta",
    renameAriaLabel: "Rinomina {name}",
    renameBtn: "Rinomina",
    potSizesNoun: "misure dei vasi",
    allowance: {
      tooMuch:
        "È più di quanto Hortiplanner accetti per una pianta. Inserisci al massimo £999.99.",
      previewWithVat: "Sono {amount} con IVA al {rate}%.",
      previewBeforeVat: "Sono {amount} senza l'IVA al {rate}%.",
      saveFailed:
        "Non è stato possibile salvare il costo di invasatura. Riprova tra un minuto.",
      unchanged: "È già l'importo in uso, quindi non è cambiato niente.",
      clearedBack:
        "Per l'invasatura in {name} non si addebita niente, nemmeno per quella già registrata.",
      clearedFromToday:
        "Da oggi per l'invasatura in {name} non si addebita niente. Quella registrata prima di oggi conserva il suo importo.",
      firstAmount:
        "È il primo importo per {name}, quindi vale anche per l'invasatura già registrata.",
      reachesBack:
        "{name} non aveva un importo prima di oggi, quindi il nuovo vale anche per l'invasatura già registrata.",
      fromToday:
        "Il nuovo importo vale da oggi, compresa l'invasatura già registrata oggi. Quella precedente conserva il suo importo.",
      costInputLabel:
        "Quanto costa mettere una pianta in questa misura, IVA inclusa (£, facoltativo)",
      helpText:
        "Conta il vaso, il terriccio che lo riempie e l'etichetta. Ogni volta che si ripicchettano o rinvasano piante in questa misura, al loro lotto viene addebitato questo importo per ogni pianta. Lascia vuoto per i vassoi da semina.",
      beforeVatCheckbox: "Questo importo è senza IVA.",
      saveBtn: "Salva costo di invasatura",
      fetchFailed: "Non è stato possibile caricare il costo di invasatura.",
      summarySet:
        "Mettere una pianta in questa misura costa {withVat} con IVA, cioè {beforeVat} senza IVA.",
      summaryNothing:
        "Al momento per l'invasatura in questa misura non si addebita niente.",
      summaryUnset:
        "Nessuno ha ancora indicato quanto costa mettere una pianta in questa misura.",
      changeAriaLabel: "Cambia il costo di invasatura in {name}",
      setAriaLabel: "Inserisci il costo di invasatura in {name}",
      changeBtn: "Cambia costo di invasatura",
      setBtn: "Inserisci costo di invasatura",
    },
    delivery: {
      loadFailed:
        "Non è stato possibile caricare le misure dei vasi. Chiudi questo modulo e riprova.",
      removeLinkFailed:
        "Non è stato possibile rimuovere il collegamento. Aggiorna la fattura fornitore e riprova.",
      addSizeFailed:
        "Controlla il nome della misura. Se esiste già, sceglila dall'elenco o ripristinala nel deposito semi.",
      linkFailed:
        "Non è stato possibile collegare questi vasi. Controlla la fattura fornitore e la misura.",
      removeHeading: "Rimuovere il collegamento ai vasi?",
      addHeading: "Aggiungi a Misure dei vasi",
      removeExplainer:
        "Rimuove il collegamento a {name} e toglie i vasi aggiunti dopo l'ultimo inventario. I conteggi successivi e i lotti restano come sono.",
      potSizeLabel: "Misura del vaso",
      choosePotSize: "Scegli una misura di vaso",
      addNewSize: "Aggiungi una nuova misura",
      newSizePlaceholder: "9 cm",
      numberOfPotsLabel: "Numero di vasi da aggiungere (facoltativo)",
      numberOfPotsHint:
        "Inserisci i singoli vasi. Per due pile da 50, inserisci 100. Lascia vuoto per collegare la fattura senza cambiare il magazzino, per esempio se hai già contato i vasi.",
      afterDeliveryExact: {
        one: "Dopo la consegna avrai {count} vaso di questa misura.",
        other: "Dopo la consegna avrai {count} vasi di questa misura.",
      },
      afterDeliveryAbout: {
        one: "Dopo la consegna avrai circa {count} vaso di questa misura.",
        other: "Dopo la consegna avrai circa {count} vasi di questa misura.",
      },
      fromEmptyCheckbox:
        "Prima di questa consegna non avevamo vasi di questa misura.",
      recordDeliveryHint:
        "Registreremo la consegna. Conta tutti i vasi di questa misura nel deposito semi quando sai quanti ce ne sono.",
      removeLinkBtn: "Rimuovi collegamento",
      addPotsBtn: "Aggiungi vasi al magazzino",
      linkPotSizeBtn: "Collega misura di vaso",
    },
  },
  consumables: {
    title: "Materiali di consumo",
    helpTopic: "i materiali di consumo",
    helpText:
      'Registra in Produzione quello che usi per un lotto. Un nuovo conteggio qui sostituisce la stima. Per portare qui dei materiali da una fattura, scegli "Aggiungi ai Materiali di consumo" accanto a una riga di materiali in Fatture fornitori.',
    addConsumable: "Aggiungi un materiale",
    loadFailed: "Non è stato possibile caricare i materiali. Riprova.",
    loading: "Caricamento dei materiali…",
    confirmStopUsing:
      "Non usare più {name}? Potrai ripristinarlo più tardi tra gli articoli che non usi più.",
    saveFailed: "Non è stato possibile salvare la modifica. Riprova.",
    purchasesNote:
      'Per portare qui dei materiali da una fattura, scegli "Aggiungi ai Materiali di consumo" accanto a una riga di materiali.',
    openSupplierInvoices: "Apri Fatture fornitori",
    showStoppedCheckbox: "Mostra gli articoli non più usati",
    needsCount: "Da contare",
    aboutAmount: "Circa {amount} {unit}",
    exactAmount: "{amount} {unit}",
    amountInStockLabel: "Quantità in magazzino ({unit})",
    saveCount: "Salva il conteggio",
    useAgain: "Usa di nuovo",
    countAriaLabel: "Conta {name}",
    moreOptionsAriaLabel: "Altre opzioni per {name}",
    emptyArchived: "Non hai smesso di usare nessun materiale.",
    emptyActive: "Non hai ancora aggiunto nessun materiale.",
    consumablesNoun: "i materiali di consumo",
    batchInputs: {
      potsUnit: "vasi",
      loadFailed: "Non è stato possibile caricare tutti i materiali. Riprova.",
      saveFailed:
        "Non è stato possibile registrare. Controlla il lotto e i materiali e riprova.",
      recordSuppliesUsed: "Registra materiali usati",
      loadingSupplies: "Caricamento dei tuoi materiali.",
      batchLabel: "Lotto",
      chooseBatch: "Scegli un lotto",
      whatUsedLabel: "Che cosa hai usato?",
      chooseSupply: "Scegli un materiale",
      groupConsumables: "Materiali di consumo",
      groupPotSizes: "Misure dei vasi",
      amountLabelBare: "Quantità (facoltativa)",
      amountLabelWithUnit: "Quantità ({unit}) (facoltativa)",
      amountPlaceholder: "Lascia vuoto se non lo sai",
      exactCheckbox: "Ho misurato la quantità esatta.",
      roughHint:
        "Va bene anche una stima. Se lasci vuota la quantità, segnaleremo la scorta da contare.",
      ownerCanAddNote:
        "Il titolare può aggiungere materiali e vasi nel deposito semi.",
      recordUseBtn: "Registra il consumo",
      chooseBatchAndSupplyFirst: "Scegli prima un lotto e che cosa hai usato.",
      chooseSupplyFirst: "Scegli prima che cosa hai usato.",
    },
  },
  plants: {
    title: "Piante",
    plantFallback: "Pianta",
    backToPlant: "Torna a {name}",
    backToPlants: "Torna alle piante",
    changePlantCrumb: "Modifica pianta",
    addPlant: "Aggiungi una pianta",
    loadFailed:
      "Non è stato possibile caricare l'elenco delle piante. Riprova tra un momento.",
    loading: "Caricamento delle piante…",
    potSizesAndVatFailed:
      "Non è stato possibile caricare le misure dei vasi e le impostazioni IVA, quindi i prezzi per misura e le aliquote non sono visibili. Riprova.",
    potSizesFailed:
      "Non è stato possibile caricare le misure dei vasi, quindi i prezzi per misura non sono visibili. Riprova.",
    vatMetaFailed:
      "Non è stato possibile caricare le impostazioni IVA, quindi le aliquote non compaiono accanto alle opzioni. Riprova.",
    passportNoteRequired:
      "Seme regolamentato: i semi acquistati di questa pianta richiedono un UK Plant Passport ricevuto dal fornitore. Le piante vendute ad aziende, oppure online, per telefono o per posta, richiedono sempre un UK Plant Passport in uscita.",
    passportNoteReviewSpecies:
      "Controlla il passaporto del seme: verifica se i semi acquistati servono per la semina di ortaggi e richiedono un UK Plant Passport ricevuto dal fornitore. Le piante vendute ad aziende, oppure online, per telefono o per posta, richiedono sempre un UK Plant Passport in uscita.",
    passportNoteCheckFullName:
      "Controlla il passaporto del seme: aggiungi il nome botanico completo per verificare se i semi acquistati richiedono un UK Plant Passport ricevuto. Le piante vendute ad aziende, oppure online, per telefono o per posta, richiedono sempre un UK Plant Passport in uscita.",
    passportNoteExempt:
      "I semi acquistati di questa pianta non richiedono un UK Plant Passport ricevuto, ma le piante vendute ad aziende, oppure online, per telefono o per posta, richiedono comunque un UK Plant Passport in uscita.",
    vatStandardRate: "L'aliquota ordinaria, {rate}%",
    vatStandardPlain: "L'aliquota ordinaria",
    vatReducedRate: "L'aliquota ridotta, {rate}%",
    vatReducedPlain: "L'aliquota ridotta",
    vatZero: "Senza IVA (aliquota zero)",
    alreadyOnList: "Questa pianta è già nell'elenco.",
    checkNameAndPrices: "Controlla il nome e i prezzi.",
    printHeading: "Stampa",
    benchCardLabel: "Cartellino da bancale",
    potPlantLabel: "Etichetta pianta {size}",
    plantLabel: "Etichetta pianta",
    changeDetailsHeading: "Modifica i dati di questa pianta",
    noLongerGrown: "Non più coltivata",
    nativeToUk: "Autoctona del Regno Unito",
    introducedToUk: "Introdotta nel Regno Unito",
    aboutThisPlant: "Su questa pianta",
    growingIt: "Come si coltiva",
    legendThePlant: "La pianta",
    commonNameLabel: "Nome comune",
    varietyLabel: "Varietà",
    botanicalNameLabel: "Nome botanico",
    categoryLabel: "Categoria",
    legendGrowing: "Coltivazione",
    lookingUpGrowing: "Ricerca dei consigli di coltivazione…",
    onlineDetailsUnavailable:
      "I dati online sulle piante non sono raggiungibili in questo momento. Puoi aggiungerla comunque.",
    wikipediaSuggestionsHint:
      "Le caselle segnate sono state compilate da Wikipedia. Controllale prima di aggiungere la pianta.",
    nothingToSuggestHint:
      "Non c'era nulla da suggerire per questa pianta, quindi aggiungi quello che sai.",
    positionLabel: "Esposizione",
    wateringLabel: "Annaffiatura",
    hardinessLabel: "Resistenza al freddo",
    legendRules: "Regole da rispettare",
    xylellaHostLabel: "Ospite di Xylella",
    xylellaHelpTopic: "Ospite di Xylella",
    notMarkedYet: "Non ancora indicato",
    highRiskXylellaNote:
      "Questa pianta è nell'elenco GB degli ospiti ad alto rischio di Xylella fastidiosa.",
    protectedVarietyLabel: "Varietà protetta",
    protectedVarietyHelpTopic: "varietà protetta",
    legendVatWhenSold: "IVA alla vendita",
    vatHint:
      "La maggior parte delle piante si vende con l'aliquota ordinaria. Chiedi al tuo commercialista se non sai quale aliquota applicare.",
    vatUnregisteredNote:
      "Il vivaio non è registrato ai fini IVA, quindi non applica l'IVA a ciò che vende. Puoi comunque scegliere ora l'aliquota, che varrà se il vivaio si registrerà in seguito.",
    legendPrices: "Prezzi",
    priceForPotLabel: "Prezzo per {size} (£)",
    saveChanges: "Salva modifiche",
    addThisPlant: "Aggiungi questa pianta",
    findOrAddLabel: "Trova o aggiungi una pianta",
    allPlantsHeading: "Tutte le piante",
    emptyNone:
      "Non ci sono ancora piante. Cerca qui sopra per aggiungere la prima.",
    pillXylellaHost: "Ospite di Xylella",
    pillRegulatedSeed: "Seme regolamentato",
    pillCheckSeedPassport: "Controlla il passaporto del seme",
    quickCreate: {
      vatStandardRate: "Aliquota ordinaria ({rate}%)",
      vatStandardPlain: "Aliquota ordinaria",
      vatZero: "Senza IVA (aliquota zero: ortaggi, frutta ed erbe da cucina)",
      vatReducedRate: "Aliquota ridotta ({rate}%)",
      vatReducedPlain: "Aliquota ridotta",
      minThreeLettersError: "Scrivi almeno tre lettere per cercare una specie.",
      detailsWikipedia:
        "I dati di coltivazione sono suggeriti da Wikipedia. Controllali prima di salvare.",
      detailsUnavailable:
        "I dati di coltivazione online non sono raggiungibili in questo momento. Puoi creare comunque la pianta.",
      detailsSpeciesFilled:
        "Nome botanico preso dall'elenco delle specie. Aggiungi le note di cura che vuoi conservare.",
      commonNameRequired: "Scrivi un nome comune per questa pianta.",
      duplicatePlantError:
        "Nel tuo elenco c'è già una pianta con quel nome comune e quella varietà. Chiudi questa finestra e scegli la pianta dal menu.",
      createFailed:
        "Non è stato possibile creare la pianta. Controlla i campi e riprova.",
      title: "Crea nuova pianta",
      subtitle:
        "Aggiungi questa pianta al tuo elenco senza uscire dalla bozza della fattura fornitore.",
      lookupSectionLabel: "Ricerca della specie",
      lookupLabel: "Cerca il nome botanico e le note di cura",
      lookupPlaceholder: "Cerca per nome comune o botanico…",
      lookingUp: "Ricerca in corso…",
      lookUpSpecies: "Cerca la specie",
      linkedToPrefix: "Collegata a",
      clearSpeciesLink: "Togli il collegamento alla specie",
      loadingDetails: "Ricerca dei dati di coltivazione…",
      lookupOfflineNote:
        "Gli elenchi online delle piante non sono raggiungibili in questo momento, quindi vedi solo le specie salvate.",
      noSpeciesMatched:
        'Nessuna specie corrisponde a "{query}". Puoi salvare questa pianta a mano qui sotto.',
      varietyPlaceholder: "es. Mammoth Mixed",
      botanicalOptionalLabel: "Nome botanico (facoltativo)",
      botanicalPlaceholder: "es. Lathyrus odoratus",
      categoryOptionalLabel: "Categoria (facoltativa)",
      categoryPlaceholder: "es. annuale, perenne, ortaggio",
      vatWhenSoldLabel: "IVA alla vendita",
      positionOptional: "Esposizione (facoltativa)",
      wateringOptional: "Annaffiatura (facoltativa)",
      hardinessOptional: "Resistenza al freddo (facoltativa)",
      xylellaHighRiskAuto:
        "Questo nome botanico è nell'elenco GB degli ospiti di Xylella ad alto rischio, quindi segneremo automaticamente la pianta come ospite di Xylella.",
      xylellaNotHighRiskAuto:
        "Questo nome botanico non è un ospite di Xylella ad alto rischio in GB, quindi segneremo automaticamente la pianta come non ospite.",
      xylellaAutoHint:
        "Quando salvi un nome botanico chiaro, controlliamo automaticamente se la pianta è un ospite di Xylella.",
      creatingPlant: "Creazione della pianta…",
      createNamedPlant: "Crea {name}",
      createAndSelectPlant: "Crea e scegli la pianta",
    },
  },
  mothers: {
    title: "Piante madri",
    helpTopic: "piante madri",
    helpText:
      "Sono le piante tenute per fare talee. Ogni lotto di talee ha un numero progressivo e riporta alla sua pianta madre.",
    addMotherPlant: "Aggiungi una pianta madre",
    changeMotherPlant: "Modifica la pianta madre",
    loadFailed:
      "Non è stato possibile caricare le piante madri. Riprova tra un momento.",
    loading: "Caricamento delle piante madri…",
    notFound: "Pianta madre non trovata.",
    detailLoadFailed:
      "Non è stato possibile caricare questa pianta madre. Riprova.",
    plantsAndPlacesFailed:
      "Non è stato possibile caricare le piante e gli spazi. Riprova prima di aggiungere una pianta madre.",
    plantsFailed:
      "Non è stato possibile caricare le piante, quindi non puoi ancora sceglierne una per la pianta madre. Riprova.",
    placesFailed:
      "Non è stato possibile caricare gli spazi, quindi per ora non puoi scegliere dove sta la pianta madre.",
    noCuttingsYet: "Ancora nessuna talea presa",
    cuttingsSummaryBare: {
      one: "1 lotto di talee",
      other: "{count} lotti di talee",
    },
    cuttingsSummaryWithLast: {
      one: "1 lotto di talee, l'ultimo {day}",
      other: "{count} lotti di talee, l'ultimo {day}",
    },
    columns: {
      name: "Nome",
      plant: "Pianta",
      where: "Dove",
      cuttings: "Talee",
    },
    duplicateOrConflictError:
      "Questa pianta ha già una pianta madre con quel nome, oppure le sue talee sono di un'altra pianta.",
    choosePlantAndNameError:
      "Scegli la pianta e dai un nome alla pianta madre.",
    confirmStopUsing:
      "Non usare più {name}? Le talee già prese restano registrate.",
    archiveFailed: "Non è stato possibile smettere di usare {name}. Riprova.",
    cuttingsTakenAria: "Talee prese da {name}",
    cuttingsTakenBtn: "Talee prese",
    changeAria: "Modifica {name}",
    chooseOption: "Scegli…",
    namePlaceholder: "Vicino alla porta",
    whereOptionalLabel: "Dove si trova (facoltativo)",
    addThisMotherPlant: "Aggiungi questa pianta madre",
    cuttingsRoundBatch: "Talee {round}: lotto {code}",
    startDateNotKnown: "Data di inizio sconosciuta",
    traceBtn: "Traccia",
    noCuttingsRecorded: "Da questa pianta non sono ancora state prese talee.",
    emptyNone: "Non ci sono ancora piante madri.",
    emptyBody:
      "Aggiungi le piante madre da cui prelevi le talee, così ogni lotto di talee risale alla sua pianta madre.",
    addFirstMotherPlant: "Aggiungi la tua prima pianta madre",
    motherPlantsNoun: "piante madri",
  },
  trace: {
    title: "Traccia un lotto",
    helpTopic: "come tracciare un lotto",
    helpText:
      "Qui vedi da dove viene un lotto, i passaporti ricevuti con esso, che cosa gli è stato fatto e chi l'ha comprato: è quello che chiede di vedere un ispettore fitosanitario. Trova un lotto dal codice, da un vassoio o vaso in cui è stato, dalla pianta, dal numero di lotto sulla bustina, dal fornitore o da chi ha ricevuto le piante.",
    batchCrumb: "Lotto {code}",
    loadFailed:
      "Non è stato possibile caricare i lotti. Riprova tra un momento.",
    notFound: "Lotto non trovato.",
    reportLoadFailed:
      "Non è stato possibile caricare il rapporto di questo lotto. Riprova.",
    backToTrace: "Torna a Traccia un lotto",
    printReport: "Stampa questo rapporto",
    printAgain: "Stampa di nuovo",
    searchLabel: "Lotto, vassoio, pianta, seme, fornitore o cliente",
    searchPlaceholder: "Per esempio, B000012",
    searchHint:
      "Puoi cercare anche con uno qualsiasi dei numeri di registrazione di un fornitore.",
    loadingBatches: "Caricamento dei lotti…",
    newestBatchesHeading: "Lotti più recenti",
    noBatchMatches: "Nessun lotto corrisponde.",
    noBatchesYet: "Non ci sono ancora lotti.",
    sourceLabels: {
      SeedLot: "Da seme",
      BoughtIn: "Comprato come pianta",
      Cuttings: "Da talea",
    },
    startDateNotKnownLower: "data di inizio sconosciuta",
    batchesNoun: "lotti",
  },
} as const;
