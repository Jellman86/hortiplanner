export const buying = {
  purchases: {
    runningTotal: {
      one: "Totale progressivo con IVA: {total} per {count} articolo.",
      other: "Totale progressivo con IVA: {total} per {count} articoli.",
    },
    supplierAndDetails: "Fornitore e dettagli",
    itemsAndCosts: "Articoli e costi",
    checkAndSave: "Controlla e salva",
    invoiceAndDetails: "Fattura e dettagli",
    uploadedInvoice: "Fattura caricata",
    savedInvoice: "Fattura salvata",
    pleaseAddAtLeastOneItem: "Aggiungi almeno un articolo prima di continuare.",
    pleaseEnterADescriptionForEach:
      "Inserisci una descrizione per ogni articolo.",
    pleaseEnterAWholeNumberGreater:
      "Inserisci una quantità intera maggiore di zero o lascia vuoto.",
    pleaseEnterACostBeforeVat:
      "Inserisci per ogni articolo un costo senza IVA con al massimo due decimali.",
    pleaseEnterVatWithUpTo:
      "Inserisci per ogni articolo l'IVA con al massimo due decimali.",
    pleaseChooseASupplierBeforeContinuing:
      "Scegli un fornitore prima di continuare.",
    changeSupplierInvoice: "Modifica fattura fornitore",
    addASupplierInvoice: "Aggiungi una fattura fornitore",
    addedAsASupplierAndSelected:
      "{name} è stato aggiunto come fornitore e scelto per questa fattura.",
    someLinesOnThisSupplierInvoice:
      "Da alcune righe di questa fattura fornitore sono già stati avviati dei lotti. Controllale bene prima di salvare.",
    supplierInvoicesCouldntBeLoadedJust:
      "Non è stato possibile caricare le fatture fornitori. Riprova tra un momento.",
    suppliersCouldntBeLoadedJustNow:
      "Non è stato possibile caricare i fornitori. Riprova tra un momento.",
    plantsCouldntBeLoadedJustNow:
      "Non è stato possibile caricare le piante. Riprova tra un momento.",
    theChangesWereSavedButThe:
      "Le modifiche sono salvate, ma non è stato possibile allegare la nuova fattura come ricevuta. Puoi aggiungerla dalla scheda Fattura.",
    changesToThisSupplierInvoiceFrom:
      "Le modifiche a questa fattura di {savedSupplier} sono salvate.",
    changesToThisSupplierInvoiceHave:
      "Le modifiche a questa fattura fornitore sono salvate.",
    theSupplierInvoiceWasSavedBut:
      "La fattura fornitore è salvata, ma non è stato possibile allegare il file come ricevuta. Puoi aggiungerlo qui sotto.",
    thisSupplierInvoiceFromHasBeen:
      "Questa fattura di {savedSupplier} è salvata.",
    thisSupplierInvoiceHasBeenSaved: "Questa fattura fornitore è salvata.",
    pleaseCheckTheSupplierDateAnd: "Controlla fornitore, data e importi.",
    thatPaymentChangeCouldntBeSaved:
      "Non è stato possibile salvare la modifica del pagamento. Riprova.",
    thatFileIsBiggerThan10: "Il file supera i 10 MB. Scegline uno più piccolo.",
    pleaseChooseAPhotoJpegPng: "Scegli una foto (JPEG, PNG o WebP) o un PDF.",
    thisSupplierInvoiceChangedBeforeThe:
      "Questa fattura fornitore è cambiata prima che la ricevuta fosse salvata. Aggiorna e riprova.",
    thatReceiptCouldntBeSavedJust:
      "Non è stato possibile salvare la ricevuta. Riprova.",
    removeThisInvoiceOrReceiptFrom:
      "Rimuovere questa fattura o ricevuta dalla fattura fornitore?",
    thatReceiptCouldntBeRemovedJust:
      "Non è stato possibile rimuovere la ricevuta in questo momento.",
    thatInvoiceCouldntBeVoidedJust:
      "Non è stato possibile annullare la fattura. Riprova.",
    newestFirst: "Prima le più recenti",
    oldestFirst: "Prima le più vecchie",
    supplierAToZ: "Fornitore dalla A alla Z",
    supplierZToA: "Fornitore dalla Z alla A",
    highestTotalFirst: "Prima il totale più alto",
    lowestTotalFirst: "Prima il totale più basso",
    backToSupplierInvoice: "Torna alla fattura fornitore",
    backToSupplierInvoices: "Torna a Fatture fornitori",
    changeThisSupplierInvoice: "Modifica questa fattura fornitore",
    supplierInvoiceSteps: "Passaggi della fattura fornitore",
    yourUnfinishedSupplierInvoiceWasBrought:
      "La tua fattura fornitore non finita è stata recuperata.",
    startAgain: "Ricomincia",
    goToTheNextItemTo: {
      one: "Vai all'articolo da controllare",
      other: "Vai al prossimo articolo da controllare",
    },
    addAsASupplier: "Aggiungi {unmatchedSupplierName} come fornitore",
    whatWasFilledIn: "Cosa è stato compilato",
    tryReadingWithAiInstead: "Prova invece la lettura con IA",
    restoreOriginalSupplierInvoice: "Ripristina la fattura fornitore originale",
    clearTheForm: "Svuota il modulo",
    whetherItsBeenPaidAndAny:
      "Lo stato del pagamento e le ricevute restano con questa fattura fornitore quando salvi le modifiche.",
    fillInFromAnInvoice: "Compila da una fattura",
    readAnInvoiceOrEnterDetails: "Leggi una fattura o inserisci i dati a mano",
    readingAnInvoice: "la lettura di una fattura",
    readASavedReceiptOrUpload:
      "Leggi una ricevuta salvata o carica un nuovo PDF, una scansione o una foto per aggiornare questi articoli, che poi controllerai.",
    thisWorksWithADigitalPdf:
      "Funziona con un PDF digitale, una scansione o una foto della fattura. Noi compiliamo i dati, tu li controlli e il file resta allegato come ricevuta.",
    readSavedReceipt: {
      one: "Leggi la fattura salvata",
      other: "Leggi la ricevuta salvata {idx}",
    },
    readReceiptWithAi: {
      one: "Leggi la fattura salvata con IA",
      other: "Leggi la ricevuta {idx} con IA",
    },
    uploadAndReadAnotherInvoice: "Carica e leggi un'altra fattura",
    readAnInvoiceWithAi: "Leggi una fattura con IA",
    willBeSavedAsTheReceipt: "{name} sarà salvato come ricevuta.",
    fillInFromAnInvoiceReads:
      '"Compila da una fattura" legge il file su questo server senza mandarlo fuori dal vivaio. La lettura con IA è facoltativa: invia solo questa fattura al servizio di IA scelto nelle Impostazioni (senza raccolta dati e con Mistral per le pagine scansionate) e non salva nulla finché non controlli il risultato.',
    supplier: "Fornitore",
    choose: "Scegli…",
    addANewSupplier: "Aggiungi un nuovo fornitore…",
    addANewSupplier2: "Aggiungi un nuovo fornitore",
    date: "Data",
    invoiceReference: "Numero fattura",
    batchesHaveAlreadyBeenStartedFrom: {
      one: "Da questa fattura fornitore è già stato avviato un lotto, quindi fornitore e data non si possono cambiare.",
      other:
        "Da questa fattura fornitore sono già stati avviati dei lotti, quindi fornitore e data non si possono cambiare.",
    },
    enterEachItemWithItsCost:
      "Inserisci ogni articolo con il costo senza IVA e scegli se è semi, piante o materiale, così solo il materiale vivo può avviare lotti.",
    itemOf: "Articolo {index} di {count}",
    thisItemIsRight: "Questo articolo è giusto",
    item: "Articolo",
    whatItIs: "Che cos'è",
    lineCategories: "tipi di riga",
    notForTheNursery: "Non per il vivaio",
    theNotForTheNurseryTick: 'la casella "Non per il vivaio"',
    aBatchWasStartedFromThis:
      "Da questo articolo è stato avviato un lotto, quindi resta tra le scorte del vivaio.",
    suggestedAsSeedSeedsPkt: "Sembrano semi · {seedsPerPacket} semi/bustina",
    suggestedAsSeed: "Sembrano semi",
    sowBy: "Da seminare entro {sowBy}",
    lot: "· Lotto {sourceReference}.",
    seedStoreName: "Nome nel deposito semi",
    cleanNameForSeedStore: "Nome chiaro per il Deposito semi",
    matchToPlantOptional: "Abbina a una pianta (facoltativo)",
    matchLaterInSeedStore: "Abbina più tardi nel Deposito semi",
    suggestedMatches: "Abbinamenti suggeriti",
    allNurseryPlants: "Tutte le piante del vivaio",
    createNewPlant: "Crea nuova pianta",
    savedToSeedStoreCode: "Salvato nel Deposito semi · Codice {supplierCode}",
    savedToSeedStore: "Salvato nel Deposito semi",
    origin: "· Origine {originCountry}.",
    quantity: "Quantità",
    costBeforeVatColumn: "Costo senza IVA (£)",
    costOfAllOfTheseBefore: "Costo di tutti insieme, senza IVA (£)",
    thatsEachBeforeVat: "Sono {net} ciascuno senza IVA.",
    vatRate: "Aliquota IVA",
    vat: "IVA (£)",
    removeThisItem: "Rimuovi questo articolo",
    batchesWereStartedFromThisItem: {
      one: "Da questo articolo è stato avviato un lotto, quindi resta semi o piante e non si può rimuovere.",
      other:
        "Da questo articolo sono stati avviati {count} lotti, quindi resta semi o piante e non si può rimuovere.",
    },
    theVatRatesCouldntBeFetched:
      "Non è stato possibile recuperare le aliquote IVA: scrivi tu l'IVA di ogni articolo.",
    addAnotherItem: "Aggiungi un altro articolo",
    markAllPlantsAsSeed: "Segna tutte le piante come semi",
    checkTheSupplierItemsAndVat:
      "Confronta fornitore, articoli e dettaglio IVA con la fattura prima di salvarla.",
    notChosen: "Non scelto",
    items: "Articoli",
    untitledItem: "Articolo senza nome",
    altogetherWhichIsEach:
      "{qty} {description}, {netVal} in tutto, cioè {netVal2} ciascuno",
    notForTheNurserySoIt: "Non per il vivaio, quindi non entra nelle scorte.",
    seedStore: "Deposito semi: {seedStockDescription}",
    vat2: "{netVal} + {vatVal} IVA",
    costBeforeVat: "Costo senza IVA: {net}",
    vat3: "IVA: {totalVat}",
    vatAt: "IVA al {rate}%: {vat}",
    totalWithVat: "Totale con IVA: {total}",
    theVatOnEachItemIs:
      "L'IVA di ogni articolo è calcolata dalla sua aliquota, così la somma dà l'IVA del totale, come nella maggior parte delle fatture. Se una cifra non corrisponde alla fattura, torna al passaggio degli articoli e scrivi quella giusta.",
    saveChanges: "Salva modifiche",
    saveSupplierInvoice: "Salva fattura fornitore",
    skipToTotals: "Vai ai totali",
    openPdf: "Apri PDF",
    previewOfInvoice: "Anteprima della fattura",
    supplierInvoices: "Fatture fornitori",
    loadingSupplierInvoices: "Caricamento delle fatture fornitori…",
    weOweSuppliers: "Dobbiamo {owed} ai fornitori.",
    nothingIsOwedToSuppliers: "Non dobbiamo nulla ai fornitori.",
    addASupplierInvoiceToTrack:
      "Aggiungi una fattura fornitore per seguire i costi e avviare lotti.",
    supplierInvoicesRecorded: {
      one: "{count} fattura fornitore registrata.",
      other: "{count} fatture fornitori registrate.",
    },
    filterSupplierInvoices: "Filtra fatture fornitori",
    supplierRefOrItem: "Fornitore, numero…",
    sortSupplierInvoices: "Ordina fatture fornitori",
    notPaid: "Non pagate ({unpaidCount})",
    notPaid2: "Non pagata",
    hasSeed: "Con semi ({seedPurchaseCount})",
    hasSeed2: "Con semi",
    voided: "Annullate ({count})",
    noVoidedInvoicesMatchTheseFilters:
      "Nessuna fattura annullata corrisponde a questi filtri.",
    noSupplierInvoicesHaveBeenRecorded:
      "Non è ancora stata registrata nessuna fattura fornitore.",
    noSupplierInvoicesMatchTheseFilters:
      "Nessuna fattura fornitore corrisponde a questi filtri.",
    voided2: "Annullata",
    paid: "Pagata {paidOn}",
    total: "Totale",
    paid2: "Pagata",
    open: "Apri",
    andMore: "E altri {count}…",
    netVat: "Netto {netTotal} + IVA {vatTotal}",
    supplierInvoices2: "fatture fornitori",
    items2: {
      one: "1 articolo",
      other: "{count} articoli",
    },
    plantLines: {
      one: "1 riga di piante",
      other: "{count} righe di piante",
    },
    sundries: {
      one: "1 materiale",
      other: "{count} materiali",
    },
    notForTheNursery2: " · {personal} non per il vivaio",
    itemWords: {
      seed: "semi",
      plants: "piante",
      sundries: "materiali",
      seedLines: {
        one: "{count} di semi",
        other: "{count} di semi",
      },
    },
  },
  invoices: {
    missingDetails: {
      name: "nome",
      address: "indirizzo",
      vatNumber: "partita IVA",
      one: "Nei dati del vivaio manca ancora: {details}. Deve comparire in fattura e una fattura emessa non si può cambiare, quindi aggiungilo prima.",
      several:
        "Nei dati del vivaio mancano ancora: {details}. Devono comparire in fattura e una fattura emessa non si può cambiare, quindi aggiungili prima.",
    },
    nurseryDetails: "Dati del vivaio",
    vatRates: "Aliquote IVA",
    couldntBeLoadedJustNowSo:
      "Non è stato possibile caricare: {list}. Non puoi scrivere nuove fatture finché non riprovi.",
    thePlantList: "l'elenco delle piante",
    couldntBeLoadedJustNowYou:
      "Non è stato possibile caricare: {list}. Puoi comunque scrivere le righe a mano o riprovare.",
    newTradeInvoice: "Nuova fattura cliente",
    all: "Tutte",
    notPaid: "Non pagata",
    paid: "Pagata",
    credited: "Stornata",
    date: "Data",
    customer: "Cliente",
    total: "Totale",
    standing: "Valida",
    invoicesCouldntBeLoadedJustNow:
      "Non è stato possibile caricare le fatture. Riprova tra un momento.",
    theVatSettingsCouldntBeReloaded:
      "Non è stato possibile ricaricare le impostazioni IVA. Riprova prima di emettere questa fattura.",
    theVatRatesChangedWhileYou:
      "Le aliquote IVA sono cambiate mentre scrivevi questa fattura. Controlla l'IVA di ogni riga ed emettila di nuovo.",
    theNurseryIsNoLongerRegistered:
      "Il vivaio non è più registrato ai fini IVA, quindi l'IVA è stata tolta da ogni riga. Controlla la fattura ed emettila di nuovo.",
    issueThisInvoiceFor: "Emettere questa fattura di {total} a {customer}?",
    comeOffTray: {
      one: "{count} pianta verrà tolta dal vassoio {tray}.",
      other: "{count} piante verranno tolte dal vassoio {tray}.",
    },
    comeOffTrays: "{count} piante verranno tolte dai vassoi {trays}.",
    noTrayCountChanges: "Nessuna pianta verrà tolta dai tuoi vassoi.",
    cantBeChangedOnceIssued:
      "Una volta emessa non si può cambiare, solo annullare con una nota di credito.",
    passportCantBeMadeYet:
      "Non puoi ancora creare il passaporto delle piante per queste piante, perché mancano dei dati.",
    seeMissingPassportDetails: "Vedi i dati mancanti del passaporto",
    goBack: "Torna indietro",
    thesePlantsAreOnAPlant:
      "Queste piante sono in blocco fitosanitario. Tienile isolate e contatta l'APHA prima di spostarle, venderle o trattarle.",
    displaySeedSavingAndPersonalUse:
      "I lotti da esposizione, da seme o per uso personale non si possono aggiungere a una fattura cliente.",
    addTheNurserysNameAddressAnd:
      "Aggiungi nome, indirizzo e partita IVA del vivaio in Impostazioni, Dati del vivaio prima di emettere una fattura con IVA.",
    oneOfTheTraysDoesntHave:
      "Uno dei vassoi non ha così tante piante. Controlla quante ne prendi da ogni vassoio.",
    pleaseCheckEveryLineHasA:
      "Controlla che ogni riga abbia descrizione, quantità e prezzo.",
    thisInvoiceMayAlreadyHaveBeen:
      "Questa fattura potrebbe essere già stata emessa. Annulla e cercala nell'elenco delle fatture prima di riscriverla.",
    invoiceWasAlreadyIssuedTheFirst:
      "La fattura {number} era già stata emessa la prima volta, prima delle tue ultime modifiche, che quindi non ci sono. Aprila e controllala. Se è sbagliata, annullala e scrivine una nuova.",
    invoiceCouldntBeMarkedPaidJust:
      "Non è stato possibile segnare la fattura {number} come pagata. Riprova.",
    invoiceCouldntBeMarkedUnpaidJust:
      "Non è stato possibile segnare la fattura {number} come non pagata. Riprova.",
    cancelInvoiceWithACreditNote:
      "Annullare la fattura {number} con una nota di credito? Le piante prelevate tornano nei loro vassoi.",
    thatInvoiceAlreadyHasACredit: "Questa fattura ha già una nota di credito.",
    thePlantsWouldGoBackTo:
      "Le piante tornerebbero in un vassoio che si trova in un deposito o in una scatola semi. Sposta prima il vassoio in una serra, su un bancale o in un'aiuola.",
    itsPlantsWouldGoBackTo:
      "Le piante tornerebbero in un vassoio posto direttamente su una sede, dove i vassoi non possono stare. Sposta prima quel vassoio in una serra, su un bancale o in un'aiuola.",
    thePlantsCouldntGoBackIn:
      "Le piante non sono potute tornare nei loro vassoi, quindi non è stata creata nessuna nota di credito.",
    chooseACustomerBeforeIssuingThis:
      "Scegli un cliente prima di emettere questa fattura.",
    openThePdf: "Apri il PDF",
    markAsNotPaid: "Segna come non pagata",
    markPaid: "Segna come pagata",
    moreOptionsForInvoice: "Altre opzioni per la fattura {number}",
    cancelInvoice: "Annulla la fattura {number}",
    cancelTheInvoice: "Annulla la fattura",
    yesCancelInvoice: "Sì, annulla la fattura {number}",
    keepThisInvoice: "Mantieni questa fattura",
    tradeInvoices: "Fatture clienti",
    invoiceHasBeenIssued: "La fattura {number} è stata emessa.",
    openTheCreditNote: "Apri la nota di credito",
    thesePlantsNeedAPlantPassport:
      "Queste piante hanno bisogno di un passaporto delle piante prima di partire.",
    makeThePassportNow: "Crea subito il passaporto",
    invoiceDetailsCouldntBeLoadedJust:
      "Non è stato possibile caricare i dettagli della fattura. Riprova tra un momento.",
    whatYouveWrittenIsKeptFor:
      "Quello che hai scritto resta salvato e, quando salvi Dati del vivaio, torni subito qui.",
    goToNurseryDetails: "Vai a Dati del vivaio",
    openNurseryDetails: "Apri Dati del vivaio",
    youNeedACustomerBeforeYou:
      "Per scrivere una fattura serve un cliente e non ce n'è ancora nessuno. Aggiungine uno, poi torna a Fatture clienti per scriverla.",
    addACustomer: "Aggiungi un cliente",
    chooseACustomer: "Scegli un cliente…",
    doesntHaveAnAddressSavedYet:
      "Per {name} non è ancora salvato un indirizzo. Le fatture IVA complete richiedono l'indirizzo del cliente.",
    openCustomersToAddAnAddress: "Apri Clienti per aggiungere un indirizzo",
    line: "Riga {index}",
    fromThePlantListOptional: "Dall'elenco delle piante (facoltativo)",
    somethingElse: "Qualcos'altro",
    whichTrayAreTheseFrom: "Da quale vassoio vengono?",
    dontChangeAnyTraysCount: "Non cambiare il conteggio dei vassoi",
    inTheTray: "{quantity} nel vassoio · {locationName}",
    inTheTray2: "{quantity} nel vassoio",
    chooseATray: "Scegli un vassoio",
    plantsComeOffThisTray:
      "Quando emetti la fattura, le piante vengono tolte dal vassoio che scegli.",
    description: "Descrizione",
    quantity: "Quantità",
    priceEach: "Prezzo unitario (£)",
    vat: "IVA",
    removeThisLine: "Rimuovi questa riga",
    addAnotherLine: "Aggiungi un'altra riga",
    plantsSuppliedOnIfDifferentFrom:
      "Piante consegnate il (se diverso dalla data della fattura)",
    sameAsInvoiceDate: "Come la data della fattura",
    setADifferentSupplyDateOptional:
      "Imposta un'altra data di consegna (facoltativo)",
    onlyNeededIfThePlantsWere:
      "Serve solo se le piante sono state consegnate in una data diversa da quella della fattura di oggi.",
    notesOnTheInvoiceOptional: "Note sulla fattura (facoltativo)",
    goodsAtNoVat: "Merce al {rate}%: {net}, senza IVA",
    goodsAtVat: "Merce al {rate}%: {net}, IVA {vat}",
    net: "Netto {net}",
    totalVat: "IVA totale {vat}",
    noVatIsChargedBecauseThe:
      "Non si applica l'IVA perché il vivaio non è registrato ai fini IVA.",
    changeVatSettingsInNurseryDetails:
      "Cambia le impostazioni IVA in Dati del vivaio",
    total2: "Totale {total}",
    thesePlantsNeedAUkPlant:
      "Queste piante hanno bisogno di un passaporto delle piante britannico prima di partire e mancano dei dati:",
    yourAphaPlantHealthRegistrationNumber:
      "Il tuo numero di registrazione fitosanitaria APHA non è ancora impostato, quindi non si può creare un passaporto dopo aver emesso questa fattura.",
    addRegistrationInNurseryDetails:
      "Aggiungi la registrazione in Dati del vivaio",
    needsAFullBotanicalNameGenus:
      "{commonName} ha bisogno di un nome botanico completo (genere e specie) per la parte A del passaporto.",
    addBotanicalNameFor: "Aggiungi il nome botanico di {commonName}",
    issueInvoice: "Emetti fattura",
    loadingInvoices: "Caricamento delle fatture…",
    findInvoices: "Cerca fatture",
    numberOrCustomer: "Numero o cliente",
    invoiceStanding: "Stato della fattura",
    invoicesAndCreditNotes: "Fatture e note di credito",
    creditNote: "Nota di credito {number}: {total}",
    invoice: "Fattura {number}: {total}",
    invoices: "fatture",
    noInvoicesMatchWhatYoureLooking:
      "Nessuna fattura corrisponde a quello che cerchi.",
    showAll: "Mostra tutto",
    emptyTitle: "Non ci sono ancora fatture cliente.",
    emptyBody:
      "Scrivine una quando vendi piante a un'azienda che ti paga più tardi.",
    writeFirstInvoice: "Scrivi la tua prima fattura",
    standard: "Ordinaria, {standard}%",
    reduced: "Ridotta, {reduced}%",
    creditNote2: "Nota di credito",
    creditNoteForInvoice: "Nota di credito per la fattura {cancels}",
    creditNoteCancelsInvoiceAnyPlants:
      "La nota di credito {creditNote} annulla la fattura {invoice}. Le piante prelevate dai vassoi sono state rimesse al loro posto.",
    unloaded: {
      customers: "Clienti",
      potSizes: "misure dei vasi",
      trayStock: "scorte nei vassoi",
    },
    numberColumn: "N.",
    standingWords: {
      none: "Nessuna, 0%",
      cancelled: "Annullata",
      paid: "Pagata",
      overdue: "Scaduta",
    },
    addTheNurserysNameAndAddressUnder:
      "Aggiungi nome e indirizzo del vivaio in Impostazioni, Dati del vivaio prima di emettere una fattura.",
  },
  purchaseDetail: {
    thatItemCouldntBeChangedJust:
      "Non è stato possibile cambiare questo articolo. Riprova.",
    pleaseSayWhyThisInvoiceIs: "Indica perché questa fattura viene annullata.",
    seedStore: "Deposito semi",
    couldntBeLoadedForThisSupplier:
      "Non è stato possibile caricare per questa fattura fornitore: {listText}. Riprova.",
    oneOfTheSeedEntriesCouldnt:
      "Non è stato possibile aggiornare una delle voci di semi. Riprova.",
    seedStoreDetailsUpdated: "Dati del Deposito semi aggiornati.",
    theSeedDetailsCouldntBeSaved:
      "Non è stato possibile salvare i dati dei semi prima della semina. Riprova.",
    addedToSeedStore: "Aggiunto al Deposito semi.",
    thisLineCouldntBeMovedInto:
      "Questa riga non può passare nel Deposito semi perché da essa è già stato avviato direttamente un lotto.",
    voided: "Annullata",
    paid: "Pagata {paidOn}",
    notPaid: "Non pagata",
    totalWithVat: "Totale con IVA",
    costBeforeVat: "Costo senza IVA",
    vat: "IVA",
    notes: "Note",
    thisInvoiceWasVoidedOnBy:
      "Questa fattura è stata annullata il {isoDay} da {voidedByName}.",
    thisInvoiceWasVoidedOn: "Questa fattura è stata annullata il {isoDay}.",
    thisInvoiceWasVoided: "Questa fattura è stata annullata.",
    theReasonGivenWas: "Motivo indicato: {voidReason}",
    itNoLongerCountsTowardsSpending: "Non conta più nelle spese né nei costi.",
    markPaid: "Segna come pagata",
    openSupplier: "Apri fornitore",
    supplierInvoiceSections: "Sezioni della fattura fornitore",
    overview: "Panoramica",
    invoice: "Fattura ({count})",
    invoice2: "Fattura",
    newSeed: "Nuovi semi ({count})",
    checkYourNewSeed: "Controlla i nuovi semi",
    itemsAndCosts: "Articoli e costi",
    checkAndSave: "Controlla e salva",
    putNewSeedInSeedStore: "Metti i nuovi semi nel Deposito semi",
    seedLinesAddedToSeedStore: {
      one: "{count} riga di semi aggiunta al Deposito semi",
      other: "{count} righe di semi aggiunte al Deposito semi",
    },
    chooseWhereThesePacketsAreKept:
      "Scegli dove sono conservate queste bustine e collega ognuna a una pianta, così chiunque può seminare direttamente dal Deposito semi. Puoi saltare e finire più tardi nel Deposito semi.",
    whereAreTheseKept: "Dove sono conservate?",
    chooseAStoragePlace: "Scegli un posto di conservazione…",
    applyToAll: "Applica a tutte",
    seedsPkt: "{seedsPerPacket} semi/bustina",
    sowBy: "Da seminare entro {sowBy}",
    lot: "Lotto {sourceReference}",
    plant: "Pianta",
    notLinkedYet: "Non ancora collegato",
    storedIn: "Conservato in",
    notSet: "Non indicato",
    sowNow: "Semina ora",
    saveSeedDetails: "Salva i dati dei semi",
    skipForNow: "Salta per ora",
    originalInvoice: "Fattura originale",
    addAReceipt: "Aggiungi una ricevuta",
    readThisInvoice: "Leggi questa fattura",
    readWithAi: "Leggi con IA",
    downloadTheInvoice: "Scarica la fattura",
    openFullScreen: "Apri a schermo intero",
    removeReceipt: "Rimuovi ricevuta",
    readThisInvoiceReadsTheFile:
      '"Leggi questa fattura" legge il file su questo server. "Leggi con IA" è facoltativo: invia solo questa fattura al servizio di IA scelto nelle Impostazioni (senza raccolta dati e con Mistral per le pagine scansionate) e non salva nulla finché non controlli il risultato.',
    savedReceipts: "Ricevute salvate",
    receipt: "Ricevuta {index}",
    savedInvoiceOrReceiptFor: "Fattura o ricevuta salvata di {supplierName}",
    openPdf: "Apri PDF",
    originalInvoiceFor: "Fattura originale di {supplierName}",
    noInvoiceOrReceiptHasBeen:
      "Per questa fattura fornitore non è ancora salvata nessuna fattura o ricevuta.",
    itemsBought: "Articoli acquistati",
    items: "Articoli ({count})",
    qtyVat: "Qtà {quantity} ·  {netCost} + IVA {vat}",
    vat2: " {netCost} + IVA {vat}",
    countForTheNursery: "Conta per il vivaio",
    received: "{stockPotSizeName} · {potsReceived} ricevuti",
    linked: "{stockPotSizeName} · Collegato",
    removePotLink: "Rimuovi il collegamento al vaso",
    inConsumables: "Nei Materiali di consumo",
    addToConsumables: "Aggiungi ai Materiali di consumo",
    addToPotSizes: "Aggiungi a Misure dei vasi",
    sowFromThis: "Semina da qui",
    seeHistory: "Vedi cronologia",
    batchesStarted: {
      one: "Lotto avviato",
      other: "{count} lotti avviati",
    },
    addToSeedStore: "Aggiungi al Deposito semi",
    startABatch: "Avvia un lotto",
    voidADuplicate: "Annulla un doppione",
    voidThisInvoice: "Annulla questa fattura",
    whyIsItBeingVoided: "Perché viene annullata?",
    forExampleItWasEnteredTwice: "Per esempio, è stata inserita due volte",
    keepIt: "Tienila",
  },
  quickSupplierCreateModal: {
    pleaseEnterTheSuppliersName: "Inserisci il nome del fornitore.",
    aSupplierWithThatNameIs:
      "Un fornitore con questo nome è già nel tuo elenco. Chiudi questa finestra e sceglilo dall'elenco.",
    thatSupplierCouldNotBeAdded:
      "Non è stato possibile aggiungere il fornitore. Controlla il nome e riprova.",
    addThisSupplierWithoutLosingAnything:
      "Aggiungi questo fornitore senza perdere nulla della fattura. Potrai completare i contatti più tardi in Fornitori.",
    supplierName: "Nome del fornitore",
    eGHillsideSeeds: "es. Hillside Seeds",
    whatTheySupplyOptional: "Cosa fornisce (facoltativo)",
    eGSeedYoungPlantsPots: "es. semi, piantine, vasi",
    plantPassportRegistrationNumberOptional:
      "Numero di registrazione per il passaporto delle piante (facoltativo)",
    eGGb123456: "es. GB 123456",
    notesOptional: "Note (facoltativo)",
    addingSupplier: "Aggiunta del fornitore…",
    add: "Aggiungi {name}",
    addSupplier: "Aggiungi fornitore",
  },
  supplierDetail: {
    supplierInvoicesForThisSupplierCouldnt:
      "Non è stato possibile caricare le fatture di questo fornitore. Riprova.",
    backToSuppliers: "Torna ai fornitori",
    totalSpend: "Spesa totale",
    supplierInvoices: "Fatture fornitori",
    lastInvoice: "Ultima fattura",
    noneYet: "Ancora nessuna",
    typicalLeadTime: "Tempi di consegna abituali",
    days: {
      one: "{count} giorno",
      other: "{count} giorni",
    },
    contactDetailsAndRegistrations: "Contatti e registrazioni",
    details: "Dettagli",
    contact: "Contatto",
    phone: "Telefono",
    email: "Email",
    address: "Indirizzo",
    accountReference: "Codice cliente",
    passportRegistration: "Registrazione passaporto",
    supplierPassportRegistration: "registrazione passaporto del fornitore",
    otherRegistrationNumbers: "Altri numeri di registrazione",
    supplierOtherRegistrationNumbers:
      "altri numeri di registrazione del fornitore",
    notes: "Note",
    noContactDetailsOrRegistrationNumbers:
      "Non sono ancora stati aggiunti contatti o numeri di registrazione.",
    supplierInvoicesFromThisSupplier: "Fatture di questo fornitore",
    noSupplierInvoicesHaveBeenRecorded:
      "Non è ancora stata registrata nessuna fattura di questo fornitore.",
    paid: "Pagata {paidOn}",
    notPaid: "Non pagata",
    archiveSupplier: "Archivia fornitore",
    noLongerBuyingFrom: "Non compri più da {name}?",
    stoppingUseHidesThemFromNew:
      "Se smetti di usarlo, non compare più nelle nuove fatture fornitori. Le fatture e i dati precedenti restano come sono.",
    stopUsing: "Non usare più {name}",
    stopUsing2: "Non usare più",
    registrationNumbers: "Numeri di registrazione",
  },
  supplierWizard: {
    nameAndLogo: "Nome e logo",
    contactDetailsAndAddress: "Contatti e indirizzo",
    registrations: "Registrazioni",
    whatTheySupplyAndNotes: "Cosa fornisce e note",
    thatLogoIsBiggerThan2:
      "Il logo supera i 2 MB. Scegli un'immagine PNG, JPEG o WebP più piccola.",
    pleaseEnterTheSuppliersNameFirst: "Inserisci prima il nome del fornitore.",
    pleaseEnterTheSuppliersName: "Inserisci il nome del fornitore.",
    thatSupplierIsAlreadyOnThe: "Questo fornitore è già nell'elenco.",
    pleaseCheckTheSuppliersDetailsAnd:
      "Controlla i dati del fornitore e riprova.",
    pleaseEnterAName: "Inserisci un nome.",
    theSupplierWasSavedButThe:
      "Il fornitore è salvato, ma il logo superava i 2 MB. Scegline uno più piccolo e salva di nuovo, oppure continua senza logo.",
    theSupplierWasSavedButThe2:
      "Il fornitore è salvato, ma non è stato possibile caricare il logo. Scegli un'immagine PNG, JPEG o WebP e riprova, oppure continua senza logo.",
    theSupplierWasSavedButThe3:
      "Il fornitore è salvato, ma non è stato possibile rimuovere il vecchio logo. Riprova.",
    backToSupplier: "Torna al fornitore",
    change: "Modifica {name}",
    addASupplier: "Aggiungi un fornitore",
    supplierSteps: "Passaggi del fornitore",
    continueWithoutLogo: "Continua senza logo",
    name: "Nome",
    supplierLogoOptional: "Logo del fornitore (facoltativo)",
    uploadAPngJpegOrWebp:
      "Carica un'immagine PNG, JPEG o WebP fino a 2 MB per riconoscere subito questo fornitore nelle fatture e nell'elenco.",
    selectedSupplierLogoPreview: "Anteprima del logo scelto",
    chooseADifferentLogo: "Scegli un altro logo",
    uploadALogo: "Carica un logo",
    removeLogo: "Rimuovi logo",
    contactName: "Nome del contatto",
    phone: "Telefono",
    email: "Email",
    address: "Indirizzo",
    passportRegistrationNumber: "Numero di registrazione passaporto",
    forExampleGb12345: "Per esempio, GB 12345",
    usedAutomaticallyWhenRecordingReceivedUk:
      "Usato in automatico quando registri i passaporti delle piante britannici ricevuti per semi o piante comprati da questo fornitore.",
    seedMarketingOrganicOrAphaNumbers: "Numeri sementi, bio o APHA",
    seedOnlySuppliersOftenHaveAn:
      "I fornitori di soli semi hanno spesso un numero APHA di confezionatore o commerciante, secondo le Seed Marketing Regulations, invece di un numero UK Plant Passport. Scrivilo qui e non in Numero di registrazione passaporto, perché non è il numero della parte B di un passaporto.",
    whatTheySupply: "Cosa fornisce",
    forExampleVegetableSeedPlugsCompost:
      "Per esempio, semi di ortaggi, piantine in alveolo, terriccio e vasi",
    typicalLeadTimeDays: "Tempi di consegna abituali (giorni)",
    notes: "Note",
    saveChanges: "Salva modifiche",
    addThisSupplier: "Aggiungi questo fornitore",
    suchAsAnOrganicCertificateNumber:
      "Per esempio un numero di certificato biologico",
  },
  suppliers: {
    change: "Modifica {name}",
    addASupplier: "Aggiungi un fornitore",
    savedChangesTo: "Modifiche a {name} salvate.",
    added: "{name} aggiunto.",
    supplierSaved: "Fornitore salvato.",
    suppliers: "Fornitori",
    supplierPassportRegistrationNumbers:
      "numeri di registrazione dei fornitori",
    loadingSuppliers: "Caricamento dei fornitori…",
    filterSuppliers: "Filtra fornitori",
    supplierOrPassport: "Nome o registrazione",
    noSuppliersHaveBeenAddedYet:
      "Non è ancora stato aggiunto nessun fornitore.",
    noSuppliersMatchThatSearch: "Nessun fornitore corrisponde alla ricerca.",
    passport: "Passaporto {passportRegistrationNumber}",
    lastBought: "Ultimo acquisto {lastPurchaseOn}",
    purchased: "Acquistato",
    supplierInvoices: {
      one: "1 fattura fornitore",
      other: "{count} fatture fornitori",
    },
    noSupplierInvoicesYet: "Ancora nessuna fattura fornitore",
    suppliers2: "fornitori",
  },
  supplyForm: {
    weCouldntAddThisItemCheck:
      "Non è stato possibile aggiungere l'articolo. Controlla i dati e riprova.",
    addAConsumable: "Aggiungi un materiale",
    chooseTheUnitYoullUseWhen:
      "Scegli l'unità che userai in coltivazione. Per due sacchi da 50 litri inserisci 100 litri.",
    itemName: "Nome dell'articolo",
    seedCompost: "Terriccio da semina",
    unit: "Unità",
    litresKgOrSheets: "Litri, kg o fogli",
    amountInStockOptional: "Quantità in magazzino (facoltativo)",
    addToStock: "Aggiungi alle scorte",
    enterAnItemNameAndUnit: "Inserisci prima nome e unità.",
  },
  customers: {
    theCustomerListCouldntBeLoaded:
      "Non è stato possibile caricare l'elenco dei clienti. Riprova tra un momento.",
    savedChangesTo: "Modifiche a {customerName} salvate.",
    added: "{customerName} aggiunto.",
    theresAlreadyACustomerWithThat: "C'è già un cliente con questo nome.",
    pleaseGiveTheCustomerAName: "Dai un nome al cliente.",
    forgetSAddressEmailAndPhone:
      "Dimenticare indirizzo, email e telefono di {name}? Le fatture già emesse conservano i loro dati, come vuole la legge.",
    thoseContactDetailsCouldntBeForgotten:
      "Non è stato possibile dimenticare questi contatti. Riprova.",
    forgotSContactDetails: "Contatti di {name} dimenticati.",
    deletePermanentlyTheyHaveNoInvoices:
      "Eliminare {name} per sempre? Non ha fatture, spedizioni o passaporti delle piante.",
    thisCustomerHasInvoicesConsignmentsOr:
      "Questo cliente ha fatture, spedizioni o passaporti delle piante, quindi non si può eliminare. Usa invece Dimentica contatti.",
    thatCustomerCouldntBeDeletedJust:
      "Non è stato possibile eliminare il cliente. Riprova.",
    deleted: "{name} eliminato.",
    customer: "Cliente",
    address: "Indirizzo",
    email: "Email",
    phone: "Telefono",
    vatNumber: "partita IVA",
    change: "Modifica {name}",
    customers: "Clienti",
    addACustomer: "Aggiungi un cliente",
    loadingCustomers: "Caricamento dei clienti…",
    changeTheCustomer: "Modifica il cliente",
    name: "Nome",
    saveChanges: "Salva modifiche",
    addThisCustomer: "Aggiungi questo cliente",
    privacyAndRemoval: "Privacy e rimozione",
    forgettingClearsThisCustomersAddressEmail:
      "Dimenticare cancella indirizzo, email e telefono di questo cliente, ma conserva ciò che è già stampato su fatture e passaporti.",
    forgetContactDetails: "Dimentica contatti",
    deleteCustomer: "Elimina cliente",
    findACustomer: "Cerca un cliente",
    namePhoneOrEmail: "Nome, telefono o email",
    emptyTitle: "Non ci sono ancora clienti.",
    emptyBody:
      "Aggiungi le aziende a cui fai fattura o invii UK Plant Passport.",
    addFirstCustomer: "Aggiungi il tuo primo cliente",
    noCustomersMatchThatSearch: "Nessun cliente corrisponde alla ricerca.",
    vat: "P. IVA {vatNumber}",
    customers2: "clienti",
  },
  purchaseCorrection: {
    thisSupplierInvoiceHasBeenChanged:
      "Questa fattura fornitore è stata modificata o annullata da quando l'hai aperta, quindi le tue modifiche non sono state salvate. Cercala nell'elenco e scegli di nuovo Modifica se va ancora corretta.",
    keepSuppliesThatAreInUse:
      "Lascia su questa fattura fornitore i materiali in uso.",
    aBatchHasJustBeenStarted:
      "È appena stato avviato un lotto da un articolo che hai rimosso, quindi le tue modifiche non sono state salvate. Scegli Annulla, poi di nuovo Modifica per vedere quali articoli hanno lotti.",
    aBatchHasJustBeenStarted2:
      "È appena stato avviato un lotto da un articolo che hai cambiato in materiali, quindi le tue modifiche non sono state salvate. Rimettilo su semi o piante e salva di nuovo.",
    aBatchHasJustBeenStarted3:
      "È appena stato avviato un lotto da questa fattura fornitore, quindi fornitore e data non si possono cambiare. Rimettili com'erano e salva di nuovo.",
    seedFromAnItemYouRemoved:
      "I semi di un articolo che hai rimosso sono già stati seminati, quindi le tue modifiche non sono state salvate. Lascia l'articolo sulla fattura e salva di nuovo.",
    seedFromAnItemYouChanged:
      "I semi di un articolo che non è più segnato come semi sono già stati seminati, quindi le tue modifiche non sono state salvate. Rimettilo su semi e salva di nuovo.",
    seedFromThisSupplierInvoiceHas:
      "I semi di questa fattura fornitore sono già stati seminati, quindi fornitore e data non si possono cambiare. Rimettili com'erano e salva di nuovo.",
    seedFromAnItemOnThis:
      "I semi di un articolo di questa fattura fornitore sono già stati seminati, quindi la quantità non può essere inferiore alle bustine già usate.",
    theseChangesSeemToHaveBeen:
      "Queste modifiche sembrano già inviate con dati diversi, quindi non sono state salvate di nuovo. Cerca la fattura nell'elenco e scegli di nuovo Modifica se va ancora corretta.",
    thisSupplierInvoiceCouldntBeChanged:
      "Non è stato possibile cambiare questa fattura fornitore perché nel frattempo qualcosa è cambiato. Cercala nell'elenco e riprova.",
  },
  invoiceDraft: {
    unsure: "Incerto",
    theItemsAddUpToBefore:
      "Gli articoli fanno {found} senza IVA, ma la fattura dice {printed}. Controllali.",
    theVatOnTheItemsComes:
      "L'IVA degli articoli fa {found}, ma la fattura dice {printed}. Controlla l'aliquota IVA di ogni articolo.",
    theItemsComeToWithVat:
      "Gli articoli fanno {found} con IVA, ma il totale della fattura è {printed}. Controllali.",
    aDiscountOfOnTheInvoice:
      "Uno sconto di {found} in fattura è stato tolto dagli articoli in proporzione.",
    theInvoiceShowsADiscountOf:
      "La fattura mostra uno sconto di {found}, più del costo degli articoli, quindi non è stato tolto. Controlla i costi.",
    theDiscountsOnTheItemsAdd:
      "Gli sconti sugli articoli fanno {found}, ma la fattura dice {printed}. Controlla il costo di ogni articolo.",
    theTableOfItemsCouldntBe:
      "La tabella degli articoli non è stata trovata in fattura, quindi gli articoli sono stati presi riga per riga. Controllali con attenzione.",
    scannedPagesOfThisInvoiceCouldnt: {
      one: "Non è stato possibile leggere 1 pagina scansionata di questa fattura, quindi i suoi articoli mancano. Aggiungili dalla fattura.",
      other:
        "Non è stato possibile leggere {count} pagine scansionate di questa fattura, quindi i loro articoli mancano. Aggiungili dalla fattura.",
    },
    onlyTheFirstPartOfThis:
      "Solo la prima parte di questo PDF molto lungo è stata inviata al modello di IA. Controlla se mancano articoli alla fine della fattura.",
    somethingOnTheInvoiceDidntAdd:
      "Qualcosa in fattura non tornava. Controlla bene gli articoli.",
    theQuantityAndPriceOnThe:
      "Quantità e prezzo in fattura non danno questo costo. Controllalo.",
    theCostOfThisItemCouldnt:
      "Non è stato possibile leggere il costo di questo articolo. Scrivilo dalla fattura.",
    theVatForThisItemCouldnt:
      "Non è stato possibile leggere bene l'IVA di questo articolo. Controlla la sua aliquota.",
    pleaseCheckThisItemAgainstThe: "Confronta questo articolo con la fattura.",
    itemsNeedChecking: {
      one: "1 articolo da controllare.",
      other: "{count} articoli da controllare.",
    },
    thisMatchesTheInvoicesTotal: "Corrisponde al totale della fattura.",
    theInvoicesTotalIsWithOf:
      "Il totale della fattura è {total}, di cui {vat} di IVA.",
    theInvoicesTotalIs: "Il totale della fattura è {total}.",
    noItemsCouldBeFoundIn:
      "In questa fattura non sono stati trovati articoli. Scrivili tu.",
    itemsHaveBeenFilledInFrom: {
      one: "1 articolo è stato compilato dalla fattura. Confrontalo con la fattura prima di salvare. Puoi cambiare, aggiungere o rimuovere qualsiasi cosa.",
      other:
        "{count} articoli sono stati compilati dalla fattura. Confrontali con la fattura prima di salvare. Puoi cambiare, aggiungere o rimuovere qualsiasi cosa.",
    },
    eachItemsVatRateIsThe: {
      one: "La sua aliquota è quella che corrisponde all'IVA in fattura.",
      other:
        "L'aliquota di ogni articolo è quella che corrisponde all'IVA in fattura.",
    },
    eachItemsVatIsAtThe: {
      one: "La sua IVA è all'aliquota ordinaria: cambiala se in fattura ce n'è un'altra.",
      other:
        "L'IVA di ogni articolo è all'aliquota ordinaria: cambiala per gli articoli dove in fattura ce n'è un'altra.",
    },
    n1ItemIsMarkedAsSundries:
      "1 articolo è segnato come materiale e non come semi o piante, quindi non avvierà un lotto.",
    itemsAreMarkedAsSundriesRather:
      "{sundries} articoli sono segnati come materiali e non come semi o piante, quindi non avvieranno lotti.",
    theSupplierIsSetToFrom:
      "Il fornitore impostato è {supplierChosen}, dal nome in fattura.",
    theInvoiceLooksAsIfIts:
      "La fattura sembra di {supplierName}, che non è ancora tra i tuoi fornitori. Puoi aggiungerlo qui o scegliere un altro fornitore.",
  },
  vatRates: {
    standard: {
      set: "{who} ha impostato l'aliquota ordinaria al {to}% il {day}.",
      again:
        "{who} ha cambiato di nuovo l'aliquota ordinaria il {day}, dal {from}% al {to}%.",
      changed:
        "L'aliquota ordinaria era del {from}% fino al {until}. {who} l'ha cambiata al {to}% il {day}.",
    },
    reduced: {
      set: "{who} ha impostato l'aliquota ridotta al {to}% il {day}.",
      again:
        "{who} ha cambiato di nuovo l'aliquota ridotta il {day}, dal {from}% al {to}%.",
      changed:
        "L'aliquota ridotta era del {from}% fino al {until}. {who} l'ha cambiata al {to}% il {day}.",
    },
  },
  groupedLineWarning: {
    thisLooksLikeAGroupedLine:
      "Sembra una riga raggruppata e non una sola pianta o varietà di seme. Inserisci ogni varietà su una riga sua, così Hortiplanner può seguire bene semine, perdite e UK Plant Passport.",
  },
} as const;
