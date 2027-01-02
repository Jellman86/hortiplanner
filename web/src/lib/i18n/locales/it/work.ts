export const work = {
  scan: {
    label: "Scansiona un'etichetta o digita il codice",
    placeholder: "Codice vassoio o spazio",
    touchPlaceholder: "C000012",
    submitLabel: "Apri questa etichetta",
    cameraPrimaryLabel: "Scansiona con la fotocamera",
    cameraSecondaryLabel: "Usa la fotocamera",
    emptyHint:
      "Il campo è vuoto. Scansiona un'etichetta oppure digita il codice stampato, come C000012 per un vassoio o P0003 per uno spazio.",
  },
  gettingStarted: {
    heading: "Prepara il tuo vivaio",
    intro:
      "Puoi fermarti quando vuoi e tornare. Ogni passaggio si spunta da solo quando l'hai fatto.",
    progress: "{completed} di 6 fatti",
    areaKinds: {
      Greenhouse: "Serra",
      Polytunnel: "Tunnel",
      StandingBed: "Piazzola per vasi",
      ColdFrame: "Letto freddo",
      SalesArea: "Area vendita",
      Area: "Area o piazzale",
    },
    step1Title: "Indica nome e indirizzo del tuo vivaio",
    step1Intro: "Compaiono sulle fatture e sui passaporti delle piante.",
    nurseryNameLabel: "Nome del vivaio",
    nurseryNamePlaceholder: "Meadowbrook Nursery",
    addressLabel: "Indirizzo",
    addressPlaceholder: "1 Nursery Lane, Anytown, AB1 2CD",
    saveNameAndAddress: "Salva nome e indirizzo",
    step1Missing: "Inserisci il nome e l'indirizzo del tuo vivaio.",
    nurseryLoadFailed:
      "Non è stato possibile caricare i dati del tuo vivaio. Riprova.",
    nurserySaveFailed:
      "Non è stato possibile salvare i dati del tuo vivaio. Riprova.",
    step2Title: "Vendi ad aziende, oppure online, per telefono o per posta?",
    step2Intro:
      "Un ordine fatto online, per telefono o per posta conta, anche se lo consegni tu. Scegli sì anche se porti piante in un'altra tua sede a più di 10 miglia (16 km).",
    yesBusinessOrPost: "Sì, almeno una di queste cose",
    noFaceToFaceOnly: "No, solo di persona al pubblico",
    aphaGuidanceIntro:
      "In Inghilterra e Galles devi registrarti come operatore professionale presso l'APHA ed essere autorizzato a emettere passaporti delle piante. Se hai già il numero di registrazione, inseriscilo qui sotto.",
    govUkGuidanceLink: "Guida GOV.UK sui passaporti delle piante (in inglese)",
    aphaRegLabel: "Numero di registrazione APHA",
    aphaRegPlaceholder: "GB 123456",
    saveRegNumber: "Salva il numero di registrazione",
    addLater: "Lo aggiungo dopo",
    aphaRegMissing:
      'Inserisci il tuo numero di registrazione APHA, oppure scegli "Lo aggiungo dopo".',
    regSaveFailed:
      "Non è stato possibile salvare il numero di registrazione. Riprova.",
    answerSaveFailed: "Non è stato possibile salvare la risposta. Riprova.",
    noPassportsExplainer:
      "Se vendi soltanto di persona e direttamente al pubblico, non ti servono i passaporti delle piante. Disattivandoli si nascondono la stampa dei passaporti, i passaporti ricevuti, il registro fitosanitario, i controlli fitosanitari e le spedizioni. I registri dei trattamenti restano in Elenco trattamenti, sotto Piante. Puoi riattivare i passaporti quando vuoi in Impostazioni, Funzioni. Lasciali attivi se in seguito pensi di vendere ad aziende, oppure online, per telefono o per posta.",
    turnOffPassports: "Disattiva i passaporti delle piante",
    keepPassportsOn: "Tieni attivi i passaporti delle piante",
    step3Title: "Indica dove coltivi",
    step3Intro:
      "Inizia con un'area di coltivazione e i suoi bancali numerati. Più avanti puoi aggiungere altri spazi o disegnare una mappa in Spazi.",
    addingToSite: "Da aggiungere a {site}.",
    siteNameLabel: "Nome della sede",
    siteNameDefault: "Vivaio principale",
    areaTypeLabel: "Tipo di area",
    firstGrowingAreaLabel: "Prima area di coltivazione",
    firstGrowingAreaDefault: "Serra 1",
    benchCountLabel: "Numero di bancali al suo interno (facoltativo)",
    benchCountPlaceholder: "Vuoto se non ce ne sono",
    benchPrefix: "Bancale",
    addBenches: "Aggiungi bancali",
    savePlaces: "Salva gli spazi",
    siteMissing:
      "Inserisci un nome per la sede, per esempio Vivaio principale.",
    areaMissing:
      "Inserisci un nome per la prima area di coltivazione, per esempio Serra 1.",
    benchCountInvalid:
      "Inserisci un numero intero di bancali da 1 a 50, oppure lascia vuoto.",
    siteDuplicate: "C'è già una sede con questo nome. Prova un altro nome.",
    siteSaveFailed: "Non è stato possibile salvare la sede. Riprova.",
    areaDuplicate: "Lì c'è già uno spazio con quel nome.",
    areaSaveFailed:
      "Non è stato possibile salvare quell'area di coltivazione. Riprova.",
    benchesSaveFailed:
      'L\'area di coltivazione è salvata, ma non è stato possibile aggiungere i bancali. Premi "Aggiungi bancali" per riprovare.',
    benchesOffline:
      'L\'area di coltivazione è salvata, ma non è stato possibile aggiungere i bancali. Controlla la connessione e premi "Aggiungi bancali" per riprovare.',
    step4Title: "Scegli i vasi che usi",
    step4Intro:
      "Spunta le misure dei vasi che tieni nel vivaio. Costi e prezzi si possono aggiungere dopo.",
    anotherSizeLabel: "Altra misura (facoltativo)",
    anotherSizePlaceholder: "Per esempio 10.5cm o 7.5L",
    adding: "Aggiunta in corso…",
    addChosenPotSizes: "Aggiungi le misure scelte",
    potSizeNoneChosen: "Spunta almeno una misura di vaso, o scrivi la tua.",
    potSizePartialFailed:
      "Non è stato possibile salvare {name}. Le misure precedenti sono salvate, quindi riprova.",
    potSizeFailed: "Non è stato possibile salvare {name}. Riprova.",
    potSizePartialOffline:
      "Non è stato possibile salvare {name}. Le misure precedenti sono salvate, quindi controlla la connessione e riprova.",
    step5Title: "Inserisci quello che hai",
    step5Intro:
      "Inizia da quello che hai davanti. Non serve inserire tutto in una volta.",
    addSupplierInvoice: "Aggiungi una fattura fornitore",
    addSeedPacketByHand: "Aggiungi una bustina di semi a mano",
    addAlreadyGrowing: "Aggiungi piante già in coltura",
    importSpreadsheet: "Importa da un foglio di calcolo",
    step6Title:
      "Semina o fai entrare il tuo primo lotto e stampa la sua etichetta",
    step6Intro:
      "Inizia il tuo primo lotto di piante. Quando è salvato, puoi stampare la sua etichetta direttamente dalla conferma.",
    startFirstBatch: "Inizia il tuo primo lotto",
    canWaitLead: "Queste cose possono aspettare:",
    canWaitList:
      'account del personale, stampante di etichette, clienti (aggiungili alla prima vendita), il tuo logo, aliquote IVA, avvisi via e-mail, sensori del clima, la mappa e "Chiedi a Hortiplanner".',
    putAway: "Metti via",
    staffHeading: "Per iniziare",
    staffBody:
      'Scansiona l\'etichetta di un vassoio, o trovalo per pianta o per spazio. Poi premi quello che hai fatto. Se sbagli, premi "Annulla azione".',
    staffDismiss: "Ho capito, chiudi",
    step1IntroPlain: "Compaiono sulle tue fatture.",
    notInTheUk: "Il nostro vivaio non è nel Regno Unito",
    abroadExplainer:
      "Qui i passaporti delle piante seguono le regole britanniche, quindi non ti servono. Tutto il resto funziona lo stesso. Informati sulle regole del tuo paese per trasportare e vendere piante, perché Hortiplanner non le conosce.",
    turnOffUkPassports: "Disattiva i passaporti britannici",
  },
  complianceBar: {
    whereWeStandAria: "A che punto siamo",
    ownerLoadFailedTitle:
      "Non è stato possibile controllare a che punto siamo.",
    ownerLoadFailedBody:
      'Controlla la connessione e riprova, oppure apri "A che punto siamo".',
    openWhereWeStand: "Apri A che punto siamo",
    nothingNeedsDoing:
      "Oggi non c'è da sbrigare nessuno degli obblighi di legge che controlliamo. Ultimo controllo: {time}.",
    thingsNeedDoing: {
      one: "Oggi c'è 1 cosa da fare",
      other: "Oggi ci sono {count} cose da fare",
    },
    englandWalesMeta: "A che punto siamo · Regole per Inghilterra e Galles",
    staffLoadFailedAria: "Controlli fitosanitari",
    staffLoadFailedTitle:
      "Non è stato possibile verificare i blocchi e i controlli fitosanitari.",
    singleTrayOnHold: "{code} è in blocco fitosanitario",
    multipleTraysOnHold: {
      one: "1 vassoio è in blocco fitosanitario",
      other: "{count} vassoi sono in blocco fitosanitario",
    },
    doNotMoveList: "Non spostare, vendere o trattare: {list}.",
    openTray: "Apri {code}",
    benchesDueCheck: {
      one: "1 bancale attende un controllo fitosanitario",
      other: "{count} bancali attendono un controllo fitosanitario",
    },
    andMorePlaces: "{names} e {count} in più",
    checkPlantHealth: "Controlla sanità vegetale",
  },
  inlinePotSize: {
    emptyNotice:
      "Non hai ancora aggiunto misure di vasi. Aggiungine una qui, per esempio 9cm o 2L, o continua senza.",
    addNow: "Aggiungi ora una misura",
    commonAria: "Misure di vasi comuni",
    nameLabel: "Nome della misura",
    namePlaceholder: "Per esempio 9cm o 2L",
    nameRequired: "Inserisci un nome per la misura, per esempio 9cm o 2L.",
    duplicate: "C'è già una misura di vaso con questo nome.",
    saveFailed: "Non è stato possibile salvare quella misura. Riprova.",
    adding: "Aggiunta in corso…",
    addButton: "Aggiungi misura di vaso",
  },
  readLabel: {
    sectionAria: "Leggi una bustina di semi",
    button: "Leggi una foto della bustina di semi",
    onlineHint:
      'La foto va a "Chiedi a Hortiplanner", che legge la bustina e compila quello che può, così lo controlli. Dalle tue registrazioni non viene inviato nulla.',
    offlineHint:
      "Per leggere una foto serve campo. Puoi comunque compilare a mano.",
    photoAlt: "La bustina di semi",
    readingStatus: "Hortiplanner sta leggendo la bustina.",
    readingBody:
      "Hortiplanner sta leggendo la bustina. Di solito bastano pochi secondi.",
    stopReading: "Ferma la lettura",
    readCompleteStatus:
      "La bustina è stata letta. Confronta i dati con la foto.",
    heading: "Scritto sulla bustina",
    checkStockHint:
      "Confronta ogni dato con la foto. Non si salva nulla finché non salvi la bustina di semi.",
    checkBatchHint:
      "Confronta ogni dato con la foto. Non si salva nulla finché non inizi il lotto.",
    fields: {
      plant: "Pianta",
      variety: "Varietà",
      supplier: "Fornitore",
      supplierPassportNumber: "Numero di passaporto del fornitore",
      lotOrReference: "Lotto o riferimento",
      sowBy: "Da seminare entro",
      contentsAsPrinted: "Contenuto",
      seedCount: "Numero di semi",
      price: "Prezzo",
    },
    priceNotPoundsNote:
      "Non è stato possibile leggerlo come prezzo in sterline, quindi il costo lo inserisci tu.",
    unsureNote: "Nella foto non era chiaro. Controllalo bene.",
    notFound: "Sulla bustina non c'era.",
    keepWithStock: "Conserva questa foto con questa bustina di semi.",
    keepWithBatch: "Conserva questa foto con il lotto.",
    costUnderCent: "Leggere questa foto è costato meno di 1 centesimo.",
    costAbout: "Leggere questa foto è costato circa {amount}.",
    useDetails: "Usa questi dati",
    takeAnother: "Scatta un'altra foto",
    carryOnWithout: "Continua senza la foto",
    pictureUnusable:
      "Non è stato possibile usare quell'immagine. Scatta una nuova foto con la fotocamera.",
    notAPacket:
      "Non sembra una bustina di semi, quindi non è stato compilato nulla. Scatta un'altra foto con il lato stampato che riempie l'immagine, oppure compila a mano.",
    tooHardToRead:
      "La scritta nella foto era troppo difficile da leggere, quindi non è stato compilato nulla. Riprova più da vicino e con buona luce, oppure compila a mano.",
    tooManyThisHour:
      "\"Chiedi a Hortiplanner\" è stato usato molto in quest'ora e non può ancora leggere un'altra foto. Compila a mano, oppure riprova più tardi.",
    readFailed:
      "Non è stato possibile leggere la foto. Riprova, oppure compila a mano.",
    stopped:
      "Hai fermato la lettura, quindi non è stato compilato nulla. Scatta un'altra foto, oppure compila a mano.",
  },
  sowBy: {
    legend: "Da seminare o usare entro, dalla bustina",
    monthLabel: "Mese",
    noDate: "Nessuna data",
    yearLabel: "Anno",
    notSet: "Non indicato",
  },
  trayLayoutPicker: {
    whatSort: "Che tipo di vassoi?",
    helpTopic: "i semenzai e i vassoi alveolari",
    seedTrays: "Semenzai",
    moduleTrays: "Vassoi alveolari",
    howManyCells: "Quanti alveoli ha ogni vassoio?",
    cellsInEachTray: "Alveoli per vassoio",
    anotherSize: "Altra misura",
    cellsHintRange: "Inserisci un numero intero da 2 a 1,000.",
    cellsHintChoose: "Scegli quanti alveoli ha ogni vassoio.",
    howManyTrays: "Quanti vassoi?",
    adjustTraysAria: "Regola il numero di vassoi",
    halfTrayFewerAria: "−½, mezzo vassoio in meno",
    halfTrayMoreAria: "+½, mezzo vassoio in più",
    invalidCount:
      "Inserisci un numero intero di piante entro la quantità disponibile.",
    sayHowManyPlants: "Indica quante piante vanno in questi vassoi.",
  },
  cropCard: {
    sharedWithOtherPlants: "condiviso con altre piante",
    stageTotalsAria: "{name} per ogni fase",
    showFewer: "Mostra meno",
    showMore: "Mostra altri {count}",
  },
  article: {
    showLess: "Mostra meno",
    readMore: "Leggi tutto",
    fromCredit: "Da {credit}",
    fromLead: "Dal",
  },
  plantCard: {
    loadFailed:
      "Non è stato possibile caricare questa pianta. Riprova tra un momento.",
    opening: "Apertura di questa pianta…",
    lookupUnavailable:
      "I dati online sulle piante non sono raggiungibili, quindi potrebbe mancare qualcosa.",
    seedPassportRequired:
      "Le piante ne hanno bisogno se vengono vendute a un'azienda, ordinate online, per telefono o per posta, oppure portate a più di 10 miglia (16 km) in un'altra sede o in una registrata a parte. Anche i semi che compri devono arrivare con un passaporto, e ne serve un altro se li vendi a un'azienda, oppure online, per telefono o per posta.",
    seedPassportReview:
      "Le piante ne hanno bisogno se vengono vendute a un'azienda, ordinate online, per telefono o per posta, oppure portate a più di 10 miglia (16 km) in un'altra sede o in una registrata a parte. Controlla se i semi acquistati richiedono un passaporto del fornitore.",
    seedPassportNotSeed:
      "Le piante ne hanno bisogno se vengono vendute a un'azienda, ordinate online, per telefono o per posta, oppure portate a più di 10 miglia (16 km) in un'altra sede o in una registrata a parte. I semi no.",
    facts: {
      family: "Famiglia",
      nativeToUk: "Autoctona del Regno Unito",
      category: "Categoria",
      position: "Esposizione",
      watering: "Annaffiatura",
      hardiness: "Resistenza al freddo",
      xylellaHost: "Ospite di Xylella",
      ukPlantPassport: "UK Plant Passport",
      protectedVariety: "Varietà protetta",
    },
    helpTopics: {
      xylellaHost: "Ospite di Xylella",
      ukPlantPassport: "UK Plant Passport",
      protectedVariety: "varietà protetta",
    },
    nativeYes: "Sì",
    nativeNo: "No, introdotta",
    xylellaNotMarked: "Non ancora indicato",
    savingPhoto: "Salvataggio della foto…",
    changePhoto: "Cambia foto",
    addPhoto: "Aggiungi una foto",
    hidingPhoto: "Nascondo…",
    hideWrongPhoto: "Nascondi foto sbagliata",
    showingPhoto: "Mostro…",
    showOnlinePhoto: "Mostra foto online",
    photoNowMain: "La tua foto è ora l'immagine principale di questa pianta.",
    hideOnlineFailed:
      "Non è stato possibile nascondere la foto online. Riprova.",
    showOnlineFailed:
      "Non è stato possibile mostrare di nuovo la foto online. Riprova.",
    onlinePhotoHidden:
      "La foto online della specie è nascosta. Aggiungi la tua quando vuoi.",
    onlinePhotoShowing: "La foto online della specie è di nuovo visibile.",
    photoChangeOffline:
      "Non è stato possibile salvare la modifica. Controlla la connessione e riprova.",
    speciesUpdated:
      "Dati online della specie aggiornati. Il nome botanico e i dati di cura che hai salvato restano.",
    matchFailed: "Non è stato possibile abbinare quella pianta. Riprova.",
    productionLoadFailed:
      "Non è stato possibile caricare i vassoi con questa pianta. Riprova.",
    growingNowCount: {
      one: "In coltura ora (1 vassoio)",
      other: "In coltura ora ({count} vassoi)",
    },
    seedStockLoadFailed:
      "Non è stato possibile caricare i semi di questa pianta nel deposito. Riprova.",
    inSeedStore: "Nel Deposito semi",
    startBatch: "Avvia un lotto",
    growingNotesHeading: "Note di coltivazione",
    addGrowingNoteLabel: "Aggiungi una nota di coltivazione",
    addNoteButton: "Aggiungi nota",
    noteEmptyError: "Scrivi prima qualcosa.",
    noNotesYet:
      "Non ci sono ancora note. Aggiungi quello che hai imparato coltivandola.",
    aboutThisPlant: "Su questa pianta",
    growingIt: "Come si coltiva",
    matchSpecificSpecies: "Abbina a una specie precisa",
    findPlantDetails: "Trova i dati di questa pianta",
    genusUpgradeHint:
      "Questa pianta è collegata a un genere o a un nome botanico incompleto. Scegli qui sotto la specie esatta, così etichette e registri avranno il nome giusto.",
    searchForThisPlant: "Cerca questa pianta",
    wrongOnlineDetails: "Dati online o specie sbagliati?",
    rematchHint:
      "Se la descrizione, l'albero delle famiglie o la foto online sono di un'altra pianta, cerca qui sotto la specie giusta. Il nome botanico e i dati di cura che hai salvato restano come sono. Se serve, cambiali in \"Modifica i dati di questa pianta\".",
    updatingSpecies: "Aggiornamento dei dati online della specie…",
    searchRightSpecies: "Cerca la specie giusta",
    heroOnlinePhoto: "Foto online della specie",
    heroOnlinePhotoCredit: "Foto online della specie · {credit}",
  },
  plantPhotos: {
    kinds: {
      Flower: "Fiore",
      Foliage: "Fogliame",
      Habit: "Pianta intera",
      Label: "Etichetta",
      Other: "Qualcos'altro",
    },
    fallbackKind: "Foto",
    altCaption: "{plant}: {caption}",
    altKind: "{plant}: {kind}",
    problems: {
      maxReached:
        "Questa pianta ha già 30 foto, il massimo possibile. Rimuovine una che non ti serve prima di aggiungerne un'altra.",
      tooBig: "Quella foto è troppo grande. Provane una più piccola.",
      notAPhoto:
        "Non è stato possibile salvare perché non è una foto. Scegli una foto.",
      offline:
        "Non è stato possibile salvare la foto. Controlla la connessione e riprova.",
      generic: "Non è stato possibile salvare la foto. Riprova.",
    },
    heading: "Foto di questa pianta",
    loadError: "Non è stato possibile caricare le foto della pianta.",
    offlineNotice:
      "Senza connessione non si possono mostrare le foto. Il resto della pagina funziona.",
    emptyHidden:
      'La foto online della specie è nascosta per questa pianta. Aggiungi una foto qui sotto, oppure scegli "Mostra foto online" qui sopra per riaverla.',
    emptyUsingOnline:
      "Nessuno ha ancora aggiunto una foto di questa pianta, quindi l'immagine qui sopra viene da internet. Aggiungine una e verrà usata quella.",
    emptyNone:
      "Non ci sono ancora foto di questa pianta. Aggiungine una qui sotto, così tutti la riconoscono.",
    stripAria: "Foto di {plant}",
    mainPictureBadge: "{kind} · Immagine principale",
    addLegend: "Aggiungi una foto",
    saving: "Salvataggio foto…",
    fromBatchesHeading: "Foto dei suoi lotti",
    fromBatchesAria: "Foto dei lotti di {plant}",
    batchPhotoAlt: "{plant}, lotto {code}",
    batchLabel: "Lotto {code}",
    batchLabelWithStage: "Lotto {code} · {stage}",
    dialogAria: "Foto di {plant}",
    captionLabel: "Che cosa mostra questa foto? (Puoi lasciare vuoto.)",
    kindLabel: "Tipo di foto",
    saveCaptionButton: "Salva didascalia e tipo",
    captionSaved: "Didascalia e tipo sono salvati.",
    captionSaveFailed:
      "Non è stato possibile salvare la didascalia. Chiudi la foto e riprova.",
    captionSaveOffline:
      "Non è stato possibile salvare la didascalia. Controlla la connessione e riprova.",
    isMainNotice: "È l'immagine principale della pianta.",
    useAsMain: "Usa come immagine principale",
    makeMainFailed:
      "Non è stato possibile renderla l'immagine principale. Riprova.",
    makeMainOffline:
      "Non è stato possibile renderla l'immagine principale. Controlla la connessione e riprova.",
    removeOnlyConfirm:
      "Rimuovere questa foto? È l'unica foto di questa pianta e non si potrà recuperare.",
    removeMainConfirm:
      "Rimuovere questa foto? È l'immagine principale della pianta, quindi la più recente delle altre prenderà il suo posto. Non si potrà recuperare.",
    removeConfirm: "Rimuovere questa foto? Non può essere ripristinata.",
    removeButton: "Rimuovi questa foto",
    removeFailed: "Non è stato possibile rimuovere la foto. Riprova.",
    removeOffline:
      "Non è stato possibile rimuovere la foto. Controlla la connessione e riprova.",
  },
  plantSearch: {
    defaultLabel: "Che cosa pianti?",
    placeholder: "Lavanda, digitale…",
    searching: "Ricerca negli elenchi delle piante…",
    onlineUnavailable:
      "Gli elenchi online delle piante ora non sono raggiungibili, quindi vedi solo le piante salvate.",
    yourPlants: "Le tue piante",
    recentPlants: "Piante recenti",
    inYourSeedStore: "Nel tuo Deposito semi",
    unlinkedPacketBadge: "Non ancora collegata a una pianta",
    otherPlants: "Altre piante",
    genusOnly: "Solo il genere",
    nothingFound: 'Nessun risultato per "{query}".',
    addByHand: "Non c'è? Aggiungila a mano",
    commonNameLabel: "Nome comune",
    commonNameRequired: "Scrivi un nome comune per questa pianta.",
    varietyLabel: "Varietà (se c'è)",
    botanicalNameLabel: "Nome botanico (se lo sai)",
    addThisPlant: "Aggiungi questa pianta",
    searchInstead: "Cerca invece",
  },
  plantCreation: {
    conditionalHerbVatNote:
      "Lavanda, alloro, camomilla, issopo e melissa hanno aliquota zero solo quando sono coltivate e vendute come erbe da cucina in vasi singoli sotto i 2 litri; inoltre l'alloro non deve superare i 50 cm di altezza né essere potato o sagomato. Chiedi al commercialista se le vendi come ornamentali, in vasi più grandi o come alloro più alto o sagomato.",
  },
  familyTree: {
    ranks: {
      kingdom: "Regno",
      phylum: "Phylum",
      class: "Classe",
      order: "Ordine",
      family: "Famiglia",
      genus: "Genere",
      species: "Specie",
    },
    heading: "Albero delle famiglie",
    loading: "Ricerca dell'albero delle famiglie…",
    loadFailed:
      "Ora non è stato possibile caricare l'albero delle famiglie. Il resto della pagina funziona.",
    unlinkedManage:
      'Questa pianta non è ancora abbinata a una specie, quindi non possiamo mostrare il suo albero delle famiglie. Cercala qui sotto in "Trova i dati di questa pianta".',
    unlinkedStaff:
      "Questa pianta non è ancora abbinata a una specie, quindi non possiamo mostrare il suo albero delle famiglie. Il titolare può abbinarla da questa pagina.",
    unavailable:
      "I dati online delle piante ora non sono raggiungibili, quindi l'albero delle famiglie manca ancora. Torna a guardare più tardi.",
    noClassification:
      "Questa pianta non si trova nella classificazione online, quindi non c'è un albero delle famiglie da mostrare.",
    introWithRelatives:
      "Ecco il posto di questa pianta tra le altre. Sui rami ci sono le sue parenti nel vivaio.",
    introNoRelatives:
      "Ecco il posto di questa pianta tra le altre, dai gruppi più ampi fino alla pianta stessa.",
    thisPlant: "Questa pianta",
    hideBroader: "Nascondi i gruppi più ampi",
    showBroader: "Mostra i gruppi più ampi",
    broaderAria: "I gruppi più ampi, a partire da: {rank}",
    treeAria:
      "Albero delle famiglie a partire da: {rank}, fino a questa pianta e alle sue parenti nel vivaio",
    hidePlantsOfSpecies: {
      one: "Nascondi l'unica pianta di questa specie",
      other: "Nascondi le {count} piante di questa specie",
    },
    showPlantsOfSpecies: {
      one: "Mostra l'unica pianta di questa specie",
      other: "Mostra le {count} piante di questa specie",
    },
    hidePlantsInRank: {
      one: "Nascondi l'unica pianta di questo gruppo ({rank})",
      other: "Nascondi le {count} piante di questo gruppo ({rank})",
    },
    showPlantsInRank: {
      one: "Mostra l'unica pianta di questo gruppo ({rank})",
      other: "Mostra le {count} piante di questo gruppo ({rank})",
    },
    showFirstOfSpecies: "Mostra solo le prime {count} piante di questa specie",
    showAllOfSpecies: "Mostra tutte le {count} piante di questa specie",
    showFirstInRank:
      "Mostra solo le prime {count} piante di questo gruppo ({rank})",
    showAllInRank: "Mostra tutte le {count} piante di questo gruppo ({rank})",
    matchedToHigherRank:
      "Questa pianta non è abbinata a una sola specie, quindi il suo albero delle famiglie si ferma a questo livello: {rank}.",
    noRelativesAtNursery:
      "Nel vivaio non c'è ancora altro che sia parente di questa pianta.",
    noRelativesInFamily: "Nel vivaio non c'è ancora altro di questa famiglia.",
    hideDistant: "Nascondi le parenti più lontane",
    showDistant: {
      one: "Mostra una parente più lontana",
      other: "Mostra {count} parenti più lontane",
    },
    credits:
      "La classificazione viene dalla GBIF Backbone Taxonomy, condivisa con licenza CC BY 4.0. I nomi comuni vengono da iNaturalist.",
    seeGbif: "Vedi la GBIF Backbone Taxonomy",
    goToINaturalist: "Vai a iNaturalist",
  },
  batchWhere: {
    heading: "Dove si trova",
    noPlaceRecorded: "Nessuno spazio registrato",
    loadFailed:
      "Ora non è stato possibile caricare dove sono i vassoi di questo lotto. Riprova.",
    placesFromDevice:
      "Ora non è stato possibile caricare gli spazi più recenti, quindi vedi gli ultimi salvati su questo dispositivo.",
    chooseDestination: "Scegli dove va.",
    movedWaiting: "Spostato {code} in {place}",
    movedDone: "{code} spostato in {place}.",
    moveToLabel: "Sposta in",
    choosePlaceholder: "Scegli…",
    moveIt: "Sposta",
    move: "Sposta",
    savedStraightAway: "Lo spostamento si salva subito.",
  },
  healthCheck: {
    titles: {
      step1: "Dove fai il controllo?",
      step2: "Cosa hai riscontrato?",
      step3: "Controlla e salva",
    },
    helpTopic: "il controllo fitosanitario",
    choices: {
      Clear: "Nessun problema",
      MinorProblem: "Problema lieve",
      Suspected:
        "Sospetto un parassita o una malattia gravi soggetti a denuncia",
    },
    shortChoices: {
      Clear: "Nessun problema",
      MinorProblem: "Problema lieve",
      Suspected: "Sospetto parassita grave",
    },
    changeTrayAria: "Cambia {code}",
    needsNoteTag: "Serve una nota",
    everyTrayLegend: "Tutti i vassoi insieme",
    everyTrayCaption:
      "Dai la stessa risposta a tutti i vassoi, poi cambia quelli diversi.",
    sharedNoteLabel: "Una nota per ogni vassoio che non ne ha ancora",
    sharedNotePlaceholder: "Per esempio, afidi su tutto il bancale",
    useSharedNoteButton: {
      one: "Usa questa nota su 1 vassoio",
      other: "Usa questa nota su {count} vassoi",
    },
    typeNoteFirst: "Scrivi prima una nota qui sopra.",
    eachTrayLegend: "Che cosa hai trovato su ogni vassoio",
    trayGroupAria: "Che cosa hai trovato su {code}",
    whatDidYouSee: "Che cosa hai visto su {code}?",
    minorPlaceholder: "Per esempio, afidi sui nuovi germogli",
    suspectedPlaceholder:
      "Per esempio, margini delle foglie bruciati su più piante",
    scanNotFound:
      "Nessuno spazio con vassoi corrisponde a questa etichetta. Controlla l'etichetta o scegli uno spazio qui sotto.",
    missingNoteOnTray: "Scrivi che cosa hai trovato su questo vassoio.",
    missingNotesSummary: "Scrivi che cosa hai trovato su {trays}.",
    loadFailed:
      "Non è stato possibile caricare spazi e vassoi. Controlla il segnale e riprova.",
    loading: "Stiamo cercando spazi e vassoi.",
    noPlacesWithTrays:
      "Nessuno dei tuoi spazi contiene vassoi, quindi non c'è ancora nulla da controllare. Sposta un vassoio in uno spazio, poi ricomincia il controllo.",
    choosePlacesIntro:
      "Scegli gli spazi da controllare. Ognuno comprende i vassoi degli spazi al suo interno.",
    wholeSiteWarning:
      "Hai scelto una sede intera. Controllando una serra, un tunnel o un bancale alla volta è più facile guardare bene ogni vassoio.",
    scanPlaceLabel: "Scansiona l'etichetta di uno spazio",
    placeCodePlaceholder: "Codice spazio",
    addPlaceButton: "Aggiungi questo spazio",
    findPlaceLabel: "Niente etichetta? Trova uno spazio",
    placeNamePlaceholder: "Nome dello spazio",
    placesLegend: "Spazi con vassoi",
    dueHeading: "Da controllare",
    otherPlacesHeading: "Altri spazi",
    tickAllDue: "Seleziona tutti",
    untickAllDue: "Deseleziona tutti",
    traysDue: {
      one: "{count} vassoio da controllare",
      other: "{count} vassoi da controllare",
    },
    includedWithParent: "Compreso con {parent}.",
    inParent: "In {parent}",
    traysCount: {
      one: "{count} vassoio",
      other: "{count} vassoi",
    },
    noMatchingPlace: 'Nessuno spazio con vassoi corrisponde a "{query}".',
    checkingInPlaces: {
      one: "Controlli 1 vassoio in {places}.",
      other: "Controlli {count} vassoi in {places}.",
    },
    existingHoldNote:
      "Un vassoio già in blocco fitosanitario resta bloccato finché il titolare non registra il via libera dell'ispettore nella pagina di quel vassoio.",
    guideSummary: "Che cosa cercare in un controllo fitosanitario",
    guideBody:
      "Controlla la pagina inferiore delle foglie, gli steli e gli apici: appassimento, bruciature fogliari, disseccamento dei rami, galle, cocciniglie, mosca bianca, tripidi o macchie insolite. Sugli ospiti di Xylella ad alto rischio (come lavanda, rosmarino, olivo, oleandro e Polygala), osserva bruciature e disseccamento e cerca le sputacchine.",
    guideScorchAlt: "Bruciatura sui margini delle foglie di oleandro",
    guideScorchCaption: "Bruciatura fogliare",
    guideDiebackAlt: "Disseccamento dei rami di olivo",
    guideDiebackCaption: "Disseccamento dei rami",
    guideSpittlebugAlt: "Sputacchina dei prati su uno stelo",
    guideSpittlebugCaption: "Sputacchina (vettore)",
    noTraysInChosen: "Non ci sono vassoi da controllare negli spazi scelti.",
    reviewAria: "Che cosa hai trovato",
    suspectedLabel: "Sospetto parassita o malattia gravi soggetti a denuncia:",
    minorLabel: "Problema lieve:",
    lookedAtPlantsCheckbox: "Ho guardato le piante in questi spazi.",
    aphaOwnerNotice: {
      one: "Il vassoio che segnali andrà in blocco fitosanitario. Tieni isolate le piante. Non spostarle, venderle o trattarle senza istruzioni dell'APHA. Segnala subito all'APHA che cosa hai trovato, allo 0300 1000 313.",
      other:
        "I {count} vassoi che segnali andranno in blocco fitosanitario. Tieni isolate le piante. Non spostarle, venderle o trattarle senza istruzioni dell'APHA. Segnala subito all'APHA che cosa hai trovato, allo 0300 1000 313.",
    },
    aphaGuidanceLink: "Vai alla guida di segnalazione APHA",
    aphaStaffNotice: {
      one: "Il vassoio che segnali andrà in blocco fitosanitario. Tieni isolate le piante. Non spostarle, venderle o trattarle, e avvisa subito il titolare perché lo segnali all'APHA allo 0300 1000 313.",
      other:
        "I {count} vassoi che segnali andranno in blocco fitosanitario. Tieni isolate le piante. Non spostarle, venderle o trattarle, e avvisa subito il titolare perché lo segnali all'APHA allo 0300 1000 313.",
    },
    cancelWithFindings:
      "Se esci ora, quello che hai annotato non sarà salvato. Scartare questo controllo?",
    cancelEmpty:
      "Non è ancora stato salvato nulla. Uscire da questo controllo fitosanitario?",
    keepChecking: "Continua il controllo",
    discardCheck: "Scarta il controllo",
    saveCheckButton: {
      one: "Salva il controllo di 1 vassoio",
      other: "Salva il controllo di {count} vassoi",
    },
    savingCheckStatus: "Stiamo salvando il controllo.",
    checkingCountStatus: {
      one: "Controlli 1 vassoio.",
      other: "Controlli {count} vassoi.",
    },
    choosePlaceStatus: "Scegli almeno uno spazio per continuare.",
    confirmLookedStatus:
      "Spunta la casella qui sopra per confermare che hai guardato le piante prima di salvare.",
    trayNotFoundError:
      "Non è stato possibile trovare questo vassoio. Forse è stato svuotato o spostato dopo l'apertura dell'elenco.",
    traySaveFailedError:
      "Non è stato possibile salvare il controllo di questo vassoio. Controlla la nota e riprova.",
    trayOfflineError:
      "Non c'è connessione, quindi questo vassoio non è ancora salvato.",
    resultSaved: {
      one: "Il controllo fitosanitario è salvato per 1 vassoio.",
      other: "Il controllo fitosanitario è salvato per {count} vassoi.",
    },
    resultMinor: {
      one: "È stato annotato un problema lieve.",
      other: "Sono stati annotati {count} problemi lievi.",
    },
    resultHeldOwner: {
      one: "1 vassoio è ora in blocco fitosanitario, quindi segnalalo all'APHA allo 0300 1000 313.",
      other:
        "{count} vassoi sono ora in blocco fitosanitario, quindi segnalali all'APHA allo 0300 1000 313.",
    },
    resultHeldStaff: {
      one: "1 vassoio è ora in blocco fitosanitario, quindi avvisa subito il titolare perché lo segnali all'APHA.",
      other:
        "{count} vassoi sono ora in blocco fitosanitario, quindi avvisa subito il titolare perché li segnali all'APHA.",
    },
    resultLeft: {
      one: "Non è stato possibile salvare 1 vassoio, che resta in elenco. Riprova quando c'è campo.",
      other:
        "Non è stato possibile salvare {count} vassoi, che restano in elenco. Riprova quando c'è campo.",
    },
    summaryAllClear: {
      one: "1 vassoio controllato: nessun problema.",
      other: "{count} vassoi controllati: nessun problema.",
    },
    summaryWithFindings: {
      one: "1 vassoio controllato: {findings}.",
      other: "{count} vassoi controllati: {findings}.",
    },
    summaryClearPart: "{count} senza problemi",
    summaryMinorPart: {
      one: "1 problema lieve ({details})",
      other: "{count} problemi lievi ({details})",
    },
    summarySuspectedPart: {
      one: "1 sospetto parassita o malattia gravi soggetti a denuncia ({details})",
      other:
        "{count} sospetti parassiti o malattie gravi soggetti a denuncia ({details})",
    },
    findingOnTraysCount: {
      one: "{note} su 1 vassoio",
      other: "{note} su {count} vassoi",
    },
    findingOnLabels: "{note} su {labels}",
  },
  linkBatch: {
    steps: {
      chooseSource: "Scegli la provenienza",
      pickPacketOrInvoice: "Scegli bustina o fattura",
      chooseInvoiceLine: "Scegli la riga della fattura",
      chooseSeedPacket: "Scegli la bustina di semi",
      details: "Dettagli",
      amountAndDetails: "Quantità e dati",
      checkAndLink: "Controlla e collega",
    },
    sectionAria: "Collega la provenienza del lotto {code}",
    heading: "Collega il lotto {code}",
    intro:
      "{plant} · Collega questo lotto alla sua bustina in Deposito semi o alla sua fattura fornitore, così costi e dati del passaporto restano insieme.",
    stepsAria: "Passaggi per collegare il lotto",
    loading: "Caricamento di Deposito semi e fatture fornitori…",
    batchLoadFailed:
      "Ora non è stato possibile caricare i dati di questo lotto. Riprova.",
    step1Heading: "Da dove viene questo lotto?",
    seedStoreTitle: "Deposito semi",
    seedStoreDescription:
      "Collega questo vassoio a una bustina o a un lotto già in Deposito semi. Costo e quantità rimasta si aggiornano da soli.",
    invoiceLineTitle: "Riga della fattura fornitore",
    invoiceLineBoughtInDescription:
      "Collega queste piante acquistate direttamente alla riga della loro fattura fornitore.",
    invoiceLineSeedDescription:
      "Collega direttamente a una riga di una vecchia fattura di semi che non è in Deposito semi.",
    step2SeedHeading: "Scegli la bustina di semi",
    step2InvoiceHeading: "Scegli la riga della fattura fornitore",
    filterLabel: "Filtra",
    filterSeedPlaceholder: "Cerca per pianta, fornitore o lotto",
    filterInvoicePlaceholder: "Cerca per fornitore, riferimento o articolo",
    stockLoadFailed:
      "Ora non è stato possibile caricare Deposito semi. Riprova.",
    noMatchingStock:
      "In Deposito semi non ci sono bustine adatte per {plant}. Aggiungi prima la fattura fornitore o la bustina, poi torna qui.",
    stockBoughtMeta: "{remaining} · acquistato: {bought}",
    lotSuffix: "Lotto {reference}",
    purchasesLoadFailed:
      "Ora non è stato possibile caricare le fatture fornitori. Riprova.",
    noMatchingLines:
      "Nessuna riga di fattura fornitore corrisponde. Controlla che la fattura sia stata registrata con il tipo di articolo giusto.",
    netCostMeta: "{amount} IVA esclusa",
    step3InvoiceHeading: "Conferma i dati",
    step3SeedHeading: "Conferma quantità e dati",
    seedUsedLabel:
      "Quanti semi sono stati usati per questo lotto? (facoltativo, unità: {unit})",
    derivedFromSowing:
      "Calcolato da come è stato seminato questo lotto ({summary}). Cambialo se serve.",
    seedsCountFallback: {
      one: "1 seme",
      other: "{count} semi",
    },
    allLeftPreset: "Tutto il resto ({amount})",
    halfLeftPreset: "Resta metà ({amount})",
    notSure: "Non lo so",
    fillMissingDetailsLabel:
      "Completa in questo lotto fornitore, lotto/riferimento o termine di semina mancanti con i dati della provenienza collegata.",
    replaceSupplierLabel:
      "Sostituisci il fornitore attuale di questo lotto con {supplier}, come in questa fattura.",
    step4Heading: "Controlla prima di collegare",
    batchFact: "Lotto",
    seedPacketFact: "Bustina di semi",
    amountUsedFact: "Quantità usata",
    amountNotSpecified: "Non indicata (la quantità non cambia)",
    supplierInvoiceFact: "Fattura fornitore",
    invoiceLineFact: "Riga della fattura",
    fillMissingFact: "Completa i dati mancanti",
    keepBatchAsIs: "No, lascia il lotto com'è",
    historyNote:
      "Questo collegamento resta nella cronologia delle correzioni del lotto, così tracciabilità e dati del passaporto restano completi.",
    linking: "Collegamento…",
    linkThisBatch: "Collega questo lotto",
    onlySeedBatches:
      "Solo i lotti da seme si possono collegare a Deposito semi.",
    onlyOwnerInvoice:
      "Solo il titolare può collegare direttamente a una fattura fornitore.",
    chooseSeedPacketFirst: "Scegli una bustina di semi prima di continuare.",
    chooseInvoiceLineFirst:
      "Scegli una riga della fattura fornitore prima di continuare.",
    positiveAmountError:
      "Inserisci una quantità usata maggiore di zero (almeno 0.001), oppure lascia vuoto se non lo sai.",
    onlyAmountLeft: {
      one: "In quella voce di Deposito semi resta solo questo: {amount}.",
      other: "In quella voce di Deposito semi resta solo questo: {amount}.",
    },
    linkedSeedDone: "Il lotto {code} è ora collegato a Deposito semi.",
    linkedInvoiceDone:
      "Il lotto {code} è ora collegato alla fattura fornitore.",
    refusals: {
      AlreadyLinked: "Questo lotto è già collegato a una provenienza.",
      CuttingsCannotLink:
        "I lotti da talea vengono da una pianta madre e non si possono collegare a Deposito semi o a una fattura fornitore.",
      SeedProvenanceCycle:
        "Scegli semi raccolti da un altro lotto. Questi vengono da questo lotto o da uno nato da esso.",
      PlantMismatch:
        "Quella bustina di semi è di una pianta diversa da quella di questo lotto.",
      SeedStockDiscarded:
        "Quella bustina di semi è segnata come eliminata e non si può collegare.",
      ExceedsRemainingSeed:
        "È più di quanto resta in Deposito semi. Inserisci una quantità minore o lascia vuoto.",
      UseSeedStock:
        "Quella riga di fattura ha già una bustina in Deposito semi. Collega invece a Deposito semi.",
      SourceKindMismatch:
        "Quella provenienza non corrisponde a come è iniziato il lotto, da seme o acquistato.",
      SupplierMismatch:
        "Questo lotto ha ora un altro fornitore. Spunta la casella per usare quello della fattura, oppure scegli la fattura fornitore giusta.",
      generic: "Ora non è stato possibile collegare questo lotto. Riprova.",
    },
  },
  supplierRegistrations: {
    passportLabel: "Numero di passaporto delle piante di {supplier}",
    passportPlaceholder: "GB 123456",
    otherLabel: "Altri numeri di registrazione",
    otherPlaceholder: "Norme sementi: 12345",
    savedStraightAway: "Vengono salvati subito per {supplier}.",
    saveNumbers: "Salva i numeri",
    passportSummary: "Numero di passaporto {number}.",
    noneYet: "Non ci sono ancora numeri di registrazione per {supplier}.",
    changeNumbers: "Cambia i numeri",
    addNumbers: "Aggiungi numeri",
    saveFailed: "Non è stato possibile salvare i numeri. Accorciali.",
    saveOffline:
      "Non è stato possibile salvare i numeri. Controlla la connessione.",
  },
  seedPlantPicker: {
    defaultLabel: "Pianta",
    defaultSearchLabel:
      "Cerca tra le tue piante o aggiungine una dagli elenchi di piante",
    matchedPlantFallback: "Pianta abbinata",
    keepCurrentPlant: "Mantieni la pianta attuale",
    changePlant: "Modifica pianta",
    archivedHint:
      "Prima era collegato a {name}, che è archiviata. Scegli qui sotto una pianta attiva o lascia senza abbinamento.",
    addingToCatalogue: "Aggiunta della pianta al tuo catalogo…",
    confirmNewTitle: "Conferma i dati di questa nuova pianta",
    loadingSuggestions: "Ricerca di consigli di coltivazione…",
    suggestionsFound:
      "Ci sono consigli di coltivazione: saranno salvati con questa pianta.",
    commonNameLabel: "Nome comune",
    commonNameRequired: "Scrivi un nome comune per questa pianta.",
    varietyLabel: "Varietà (facoltativo)",
    varietyPlaceholder: "es. Mammoth Mixed",
    botanicalLabel: "Nome botanico (facoltativo)",
    botanicalPlaceholder: "es. Lathyrus odoratus",
    categoryLabel: "Categoria (facoltativa)",
    categoryPlaceholder: "es. annuale, perenne, ortaggio",
    vatRateLabel: "Aliquota IVA alla vendita",
    vatStandard: "Aliquota ordinaria",
    vatReduced: "Aliquota ridotta",
    vatZero: "Senza IVA (aliquota zero)",
    addAndSelect: "Aggiungi e scegli la pianta",
    backToSearch: "Torna alla ricerca",
    archivedConflict:
      "Quella pianta è archiviata nel tuo elenco. Chiedi al titolare di ripristinarla o scegline un'altra.",
    addSpeciesFailed:
      "Ora non è stato possibile aggiungere quella pianta. Riprova.",
    alreadyOnList:
      "Quella pianta è già nel tuo elenco. Torna alla ricerca e scegli quella.",
    saveManualFailed:
      "Non è stato possibile salvare quella pianta. Controlla il nome e riprova.",
  },
  editBatch: {
    title: "Modifica il lotto {code}",
    checkTitle: "Controlla le modifiche",
    stepsAria: "Passaggi per modificare il lotto",
    steps: {
      step1: "Dati principali del lotto",
      step2: "Data di inizio e numero",
      step3: "Fornitore, lotto e origine",
      step4: "Controlla le modifiche",
    },
    sources: {
      SeedLot: "Semi",
      BoughtIn: "Acquistato",
      Cuttings: "Talee",
    },
    whenAsked: {
      SeedLot: "Quando sono state seminate?",
      BoughtIn: "Quando sono arrivate?",
      Cuttings: "Quando sono state prese le talee?",
    },
    whenAskedRoughly: {
      SeedLot: "Più o meno quando sono state seminate?",
      BoughtIn: "Più o meno quando sono arrivate?",
      Cuttings: "Più o meno quando sono state prese le talee?",
    },
    changes: {
      plant: "Pianta",
      source: "Fonte",
      started: "Avviate",
      howMany: "Quante",
      supplier: "Fornitore",
      lotOrReference: "Lotto o riferimento",
      motherPlant: "Pianta madre",
      seedSown: "Semi seminati",
      sowBy: "Da seminare entro",
      originCountry: "Paese di origine",
      seedUsed: "Semi usati",
      purpose: "Destinazione",
      notKnown: "Non noto",
      notSet: "Non indicato",
    },
    thisBatchFallback: "questo lotto",
    notFound: "Lotto non trovato.",
    loadFailed: "Ora non è stato possibile caricare quel lotto. Riprova.",
    lookupFailedPlants:
      "Non è stato possibile caricare le piante di questo lotto, quindi la modifica è ferma finché non si caricano.",
    lookupFailedSuppliers:
      "Non è stato possibile caricare i fornitori di questo lotto, quindi la modifica è ferma finché non si caricano.",
    lookupFailedBoth:
      "Non è stato possibile caricare piante e fornitori di questo lotto, quindi la modifica è ferma finché non si caricano.",
    suppliersRefreshFailed:
      "Ora non è stato possibile aggiornare i fornitori. Riprova.",
    suppliersRefreshOffline:
      "Ora non è stato possibile aggiornare i fornitori. Controlla la connessione e riprova.",
    latestCheckFailed:
      "Ora non è stato possibile verificare gli ultimi dati del lotto. Riprova.",
    step1Intro:
      "Cambia la pianta o l'inizio di questo lotto, sposta i suoi vassoi o aggiungi foto di bustina ed etichetta. Foto e spostamenti si salvano subito.",
    photosSavedNote: "Le foto si salvano appena scattate.",
    plantLabel: "Pianta",
    otherWorkRecordedSource:
      "Da allora sono stati registrati altri lavori su queste piante, quindi non si può cambiare come sono iniziate.",
    motherPlantLockedSource:
      "Queste talee sono collegate a una pianta madre, quindi non si possono cambiare la pianta né come sono iniziate.",
    uncountedLockedSource:
      "Questi semi sono stati seminati senza contarli, quindi qui non si può cambiare come sono iniziati.",
    purposeLegend: "A che cosa servono queste piante?",
    step2Intro:
      "Correggi quando è iniziato questo lotto e con quanti semi o piante.",
    howMuchSeedLegend: "Quanti semi sono stati messi?",
    aboutHowManySeedsLabel: "Numero di semi, circa",
    gramsOfSeedLabel: "Grammi di semi",
    wholePacketsLabel: "Quante bustine intere? (facoltativo)",
    packetSaysLabel: "Che cosa dice la bustina? (facoltativo)",
    sownWithoutCountingNote:
      "Sono stati seminati senza contarli, quindi il numero verrà dal conteggio alla germinazione o al ripicchettamento.",
    quantityWillClearWarning:
      "La quantità del vassoio ({quantity}) sarà tolta e il vassoio risulterà non contato finché qualcuno non lo conta.",
    iDontKnow: "Non lo so",
    howManySeedsWentIn: "Quanti semi sono stati messi",
    howManyToStartWith: "Quante all'inizio",
    otherWorkUncountedHint:
      "Dalla semina sono stati registrati altri lavori su queste piante, quindi il giorno di semina si può solo anticipare. Puoi ancora correggere quanti semi sono stati messi e quanti sono usciti da Deposito semi.",
    otherWorkStartedWithHint:
      'Questo lotto è iniziato con {quantity}. Da allora sono stati registrati altri lavori, quindi il giorno si può solo anticipare, e inizio e numero restano come sono. Usa "Conta" per correggere il numero.',
    otherWorkUnknownDateHint:
      'Questo lotto è stato inserito con {quantity}. Da allora sono stati registrati altri lavori, quindi inizio e numero restano come sono. Usa "Conta" per correggere il numero.',
    noStartEventHint:
      "Questo lotto non è iniziato con una semina, un arrivo o delle talee, quindi qui non si possono cambiare inizio, giorno e numero.",
    usedFromSeedStoreLabel: "Usato da Deposito semi ({unit})",
    leaveBlankIfNotSure: "Lascia vuoto se non lo sai",
    currentSeedBalance: "Quantità rimasta ora in Deposito semi: {balance}.",
    wholePacketPreset: "Bustina intera ({amount})",
    halfPacketPreset: "Mezza bustina (0.5)",
    notSure: "Non lo so",
    step3CuttingsIntro:
      "Registra la pianta madre e il paese di origine per la tracciabilità di questo lotto.",
    step3OtherIntro:
      "Indica fornitore, lotto o riferimento, data limite di semina e paese di origine, così potrai tracciare questo lotto in seguito.",
    motherPlantLockedNote:
      "Queste talee vengono da {mother} e restano con quella pianta madre.",
    motherPlantLabel: "Pianta madre",
    supplierLabel: "Fornitore",
    notListed: "Non in elenco",
    lotOrReferenceLabel: "Lotto o riferimento",
    lotOrReferenceHint:
      "Copia il numero di lotto dalla bustina, così puoi rintracciare i semi se c'è un problema.",
    originCountryLabel: "Paese di origine",
    somewhereElse: "Altrove…",
    originCountryHint:
      "È il luogo dove sono stati prodotti i semi o le piante. Si trova sulla bustina o sull'etichetta del fornitore.",
    twoLetterCodeLabel: "Codice paese di due lettere, per esempio NL",
    boughtInNeedsSupplier:
      "Le piante acquistate devono avere il fornitore, così potrai tracciarle in seguito.",
    notLinkedHeading:
      "Non ancora collegato a Deposito semi o a una fattura fornitore",
    notLinkedBody:
      "Collega questo lotto alla sua bustina nel Deposito semi o alla sua fattura fornitore per completare costo e provenienza.",
    sayWhereItCameFrom: "Indica da dove viene",
    skipOptionalDetails: "Salta i dati facoltativi",
    checkTheChanges: "Controlla le modifiche",
    nothingChanged: "Non è cambiato nulla.",
    onlyPhotosChanged: {
      one: "La foto è salvata. Non è cambiato altro.",
      other: "Le foto sono salvate. Non è cambiato altro.",
    },
    backToBatch: "Torna al lotto",
    correctionsKeptNote:
      "Queste correzioni restano con il tuo nome e compaiono nel rapporto di tracciabilità del lotto.",
    keptReceivedPassports: {
      one: "Il passaporto ricevuto mantiene ciò che vi era stampato; aggiungine uno nuovo se le piante sono arrivate con un altro.",
      other:
        "I {count} passaporti ricevuti mantengono ciò che vi era stampato; aggiungine uno nuovo se le piante sono arrivate con un altro.",
    },
    keptSplitBatches: {
      one: "Il lotto separato da questo mantiene i propri dati.",
      other: "I {count} lotti separati da questo mantengono i propri dati.",
    },
    saveChanges: "Salva modifiche",
    changeSomethingElse: "Cambia qualcos'altro",
    savedDone: "Lotto {code} corretto",
    errors: {
      aboutRange:
        "Inserisci un numero intero di semi tra 1 e 1,000,000 prima di continuare.",
      gramsRange:
        "Inserisci il peso dei semi in grammi, maggiore di 0 e fino a 10,000.",
      packetSaysMax:
        "Quello che dice la bustina non può superare i 200 caratteri.",
      wholePacketsRange:
        "Inserisci un numero intero di bustine tra 1 e 1,000,000 prima di continuare.",
      seedUsedPositive:
        'Inserisci una quantità di semi usata maggiore di zero (almeno 0.001), oppure scegli "Non lo so".',
      quantityRange:
        "Inserisci un numero intero da 1 a 1,000,000 prima di continuare.",
      sayHowManySeedsContinue:
        "Indica quanti semi sono stati messi prima di continuare.",
      sayHowManySeedsSave: "Indica quanti semi sono stati messi.",
      twoLetterCountry:
        "Scrivi un codice paese di due lettere, per esempio NL.",
      motherMax: "Il nome della pianta madre non può superare i 200 caratteri.",
      referenceMax: "Il lotto o riferimento non può superare i 200 caratteri.",
      countInsteadSeed:
        'Dalla semina sono stati registrati altri lavori su questo vassoio, quindi non può passare da contato a non contato o viceversa. Usa "Conta" sul vassoio per dargli un numero.',
      countInsteadOther: "Indica quante ce n'erano all'inizio.",
      linkedSource:
        "Questo lotto è collegato a una bustina di semi o a una fattura fornitore, quindi pianta e tipo di provenienza devono restare compatibili.",
      seedOnly:
        "Così il vassoio resterebbe in un deposito o scatola semi. Spostalo prima in serra, su un bancale o in aiuola.",
      onSite:
        "Così il vassoio resterebbe direttamente sulla sede, e non è possibile. Spostalo prima in una serra, su un bancale o in un'aiuola.",
      exceedsRemainingSeed:
        "È più dei semi rimasti in Deposito semi. Controlla quanto resta nella bustina o inserisci una quantità minore.",
      seedStockClosed:
        "Questi semi sono segnati come finiti o eliminati, quindi non si può cambiare quanti ne sono stati usati.",
      batchHasSales:
        "Questo lotto ha già vendite registrate, quindi deve restare destinato alla vendita.",
      batchHasIssuedPassports:
        "Per questo lotto sono già stati emessi passaporti delle piante ai clienti, quindi deve restare destinato alla vendita.",
      batchIsReady:
        "Questo lotto è segnato come pronto per la vendita. Annulla quel passaggio sul vassoio prima di cambiarne lo scopo.",
      startLocked:
        'Da allora sono stati registrati altri lavori su queste piante, quindi non si possono cambiare inizio, giorno e numero. Usa "Conta" per correggere il numero.',
      badRequest:
        "Non è stato possibile salvare. Controlla la quantità seminata, il fornitore e il codice paese di due lettere.",
      batchMissing: "Quel lotto non esiste più.",
      saveGeneric: "Non è stato possibile salvare. Riprova.",
    },
  },
  labelSheets: {
    title: "Stampa etichette su A4",
    helpTopic: "stampare etichette su A4",
    helpText:
      "Si stampa su fogli A4 adesivi con una normale stampante, quindi non serve una stampante di etichette.",
    sentBanner:
      "Le etichette si aprono in una nuova scheda, pronte da stampare. Se non si è aperto nulla, consenti i popup per Hortiplanner e creale di nuovo.",
    tabs: {
      trays: "Vassoi",
      places: "Spazi",
      plants: "Piante",
    },
    findLabel: "Trova",
    findTraysPlaceholder: "Pianta, spazio o codice",
    findNamePlaceholder: "Nome",
    chooseAllShown: "Seleziona tutti i {count} mostrati",
    whatToPrintAria: "Che cosa stampare",
    nothingToShow: "Non c'è nulla da mostrare.",
    noPlaceRecorded: "Nessuno spazio registrato",
    stickerSheetLabel: "Foglio adesivo",
    priceForLabel: "Prezzo per",
    noPrice: "Nessun prezzo",
    startAtStickerLabel: "Inizia dall'etichetta",
    tapFirstFreeHint: "Oppure tocca la prima libera su un foglio già iniziato.",
    stickersGridAria: "Etichette del foglio",
    startAtStickerAria: "Inizia dall'etichetta {number}",
    copiesOfEachLabel: "Copie di ognuna",
    plainPaperOutlines: "Carta normale: traccia le linee di taglio",
    previewAlt: "Il primo foglio di etichette, come sarà stampato",
    makeLabels: "Crea le etichette",
    drawingSheet: "Disegno del foglio…",
    showFirstSheet: "Mostra il primo foglio",
    chooseSomethingToPrint: "Scegli qualcosa da stampare.",
    sheetSummary:
      '{labels} su {sheets}. Stampa a dimensione reale (100%), non "adatta alla pagina".',
    labelCount: {
      one: "1 etichetta",
      other: "{count} etichette",
    },
    sheetCount: {
      one: "1 foglio",
      other: "{count} fogli",
    },
    tooManyLabels:
      "Sono {count} etichette, e se ne possono creare al massimo 300 alla volta. Scegline meno, o meno copie di ognuna.",
    needsConnection: "Per i fogli di etichette serve la connessione.",
    signedOut:
      "La tua sessione è chiusa. Accedi di nuovo, poi crea le etichette.",
    missingTarget:
      "Uno di quelli scelti non esiste più. Torna indietro e scegli di nuovo.",
    makeFailed: "Non è stato possibile creare le etichette. Riprova.",
    failedItems: {
      sheetSizes: "formati dei fogli",
      trays: "vassoi",
      places: "spazi",
      plants: "piante",
      potSizes: "misure dei vasi",
    },
    failedLoadSummary: "Ora non è stato possibile caricare: {items}. Riprova.",
  },
  manyTrays: {
    sectionAria: "Lavora sui vassoi scelti",
    chosenCount: {
      one: "1 vassoio scelto",
      other: "{count} vassoi scelti",
    },
    hide: "Nascondi",
    actions: "Azioni",
    recording: "Registrazione…",
    germinatedPrompt: {
      one: "Registrare 1 vassoio come germinato senza conteggio? Ora non si conta nessuna pianta, quindi conta il vassoio più tardi, quando puoi.",
      other:
        "Registrare {count} vassoi come germinati senza conteggio? Ora non si conta nessuna pianta, quindi conta ogni vassoio più tardi, quando puoi.",
    },
    notAllSownWarning:
      'Alcuni dei vassoi scelti non sono più nella fase "Seminato", quindi per loro non si può registrare.',
    recordGermination: "Registra germinazione",
    germinatedWaiting: "{code} registrato come germinato senza conteggio",
    germinatedDone: {
      one: "1 vassoio registrato come germinato senza conteggio",
      other: "{count} vassoi registrati come germinati senza conteggio",
    },
    readyPrompt: {
      one: "Segnare 1 vassoio come pronto per la vendita?",
      other: "Segnare {count} vassoi come pronti per la vendita?",
    },
    markReady: "Segna come pronti",
    readyWaiting: "{code} segnato pronto",
    readyDone: {
      one: "1 vassoio segnato come pronto",
      other: "{count} vassoi segnati come pronti",
    },
    moveLabel: {
      one: "Sposta 1 vassoio in",
      other: "Sposta {count} vassoi in",
    },
    noPlacesSaved:
      "Su questo dispositivo non ci sono ancora spazi salvati. Riconnettiti per caricarli prima di spostare i vassoi.",
    placesFromDevice:
      "Ora non è stato possibile caricare gli spazi più recenti, quindi questo elenco è l'ultimo salvato su questo dispositivo.",
    moveThem: "Sposta",
    theNewPlace: "il nuovo spazio",
    movedWaiting: "Spostato {code} in {place}",
    movedDone: {
      one: "1 vassoio spostato, nuovo spazio: {place}",
      other: "{count} vassoi spostati, nuovo spazio: {place}",
    },
    productLabel: "Prodotto",
    mappLabel: "Numero MAPP (facoltativo)",
    mappPlaceholder: "es. MAPP 19999",
    doseLabel: "Dose",
    areaTreatedLabel: "Superficie trattata",
    plantsAutoRecorded:
      "Le piante di ogni vassoio vengono registrate in automatico.",
    recordTreatment: "Registra trattamento",
    fillTreatmentHint:
      "Inserisci prodotto, dose e che cosa hai trattato, poi potrai registrarlo.",
    treatedWaiting: "Trattato {code} con {product}",
    treatedDone: {
      one: "{product} registrato su 1 vassoio",
      other: "{product} registrato su {count} vassoi",
    },
    noteLabel: "Nota",
    notePrivacyHint:
      "Le note vengono conservate in modo permanente. Non inserire nomi né recapiti di persone.",
    recordNote: "Registra nota",
    typeNoteFirst: "Scrivi prima una nota qui sopra.",
    noteWaiting: "Nota su {code}",
    noteDone: {
      one: "Nota aggiunta a 1 vassoio",
      other: "Nota aggiunta a {count} vassoi",
    },
    lostPrompt: {
      one: "Segnare come perse tutte le piante di 1 vassoio? Il vassoio resterà vuoto.",
      other:
        "Segnare come perse tutte le piante di {count} vassoi? I vassoi resteranno vuoti.",
    },
    lostReasonLabel: "Perché sono andate perse?",
    lostNoteLabel: "Nota (facoltativa)",
    lostConfirmTitle: {
      one: "Registrare come perse tutte le piante di 1 vassoio ({reason})?",
      other:
        "Registrare come perse tutte le piante di {count} vassoi ({reason})?",
    },
    lostConfirmEmpty: {
      one: "Questo vassoio resterà vuoto.",
      other: "Tutti i vassoi scelti resteranno vuoti.",
    },
    lostConfirmWithNote: {
      one: "Ci sarà aggiunta anche la tua nota.",
      other: "A ognuno sarà aggiunta anche la tua nota.",
    },
    yesMarkLost: {
      one: "Sì, segna 1 vassoio come perso",
      other: "Sì, segna {count} vassoi come persi",
    },
    goBack: "Indietro",
    markLostButton: {
      one: "Segna 1 vassoio come perso",
      other: "Segna {count} vassoi come persi",
    },
    lostWaiting: "Perse tutte le piante di {code} ({reason})",
    lostDone: {
      one: "1 vassoio segnato come perso ({reason})",
      other: "{count} vassoi segnati come persi ({reason})",
    },
    actionButtons: {
      germinated: "Germinato",
      markReady: "Segna come pronti",
      move: "Sposta",
      treated: "Trattato",
      note: "Nota",
      lost: "Perse",
      printLabels: "Stampa etichette",
    },
    markReadyHiddenNote:
      '"Segna come pronti" è nascosto perché almeno un contenitore scelto ha piante da esposizione, da seme o per uso personale.',
    germinatedHiddenNote:
      '"Germinato" vale solo per i vassoi ancora nella fase "Seminato". Per registrarlo, togli la selezione, scegli "Seminato" qui sopra e parti da lì.',
    resultWaitingPartial: {
      one: "{count} di questi attende il segnale su questo dispositivo.",
      other: "{count} di questi attendono il segnale su questo dispositivo.",
    },
    resultWaitingAll: {
      one: "È in attesa di segnale su questo dispositivo.",
      other: "Sono tutti in attesa di segnale su questo dispositivo.",
    },
    resultFailed: {
      one: "Non è stato possibile per {labels}. Aprilo per vedere perché. Solo quello resta scelto.",
      other:
        "Non è stato possibile per {labels}. Aprili per vedere perché. Solo quelli restano scelti.",
    },
  },
  startBatch: {
    stages: {
      findPlant: "Trova la pianta",
      howMany: "Quante?",
      whereFrom: "Da dove?",
      photos: "Foto",
      whereGoing: "Dove va?",
      checkAndStart: "Controlla e inizia",
    },
    stepsAria: "Passaggi del nuovo lotto",
    containerKinds: {
      Tray: "Vassoio",
      PotGroup: "Gruppo di vasi",
      BenchLot: "Gruppo sfuso su un bancale",
      GardenBed: "Aiuola",
    },
    inContainerKind: {
      Tray: "in un vassoio",
      PotGroup: "in un gruppo di vasi",
      BenchLot: "in un gruppo sciolto su un bancale",
      GardenBed: "in un'aiuola",
    },
    photoChoices: {
      Packet: "Bustina di semi",
      Label: "Etichetta",
      Packaging: "Imballaggio",
      Plant: "La pianta stessa",
    },
    sources: {
      SeedLot: "Semi",
      BoughtIn: "Acquistato",
      Cuttings: "Talee",
    },
    existingStages: {
      Germinated: "Piantine",
      PottedOn: "In crescita",
      Ready: "Pronto per la vendita",
    },
    whenAsked: {
      SeedLot: "Quando sono state seminate?",
      BoughtIn: "Quando sono arrivate?",
      Cuttings: "Quando sono state prese le talee?",
    },
    whenAskedAlreadyGrowing: {
      SeedLot: "Più o meno quando sono state seminate?",
      BoughtIn: "Più o meno quando sono arrivate?",
      Cuttings: "Più o meno quando sono state prese le talee?",
    },
    startedLabel: {
      SeedLot: "Seminato",
      BoughtIn: "Arrivato",
      Cuttings: "Talee prese",
    },
    readFromPhotoTag: "Letto dalla foto",
    draftRestoredPlain:
      "Il tuo lotto non finito è tornato, da dove avevi lasciato.",
    draftRestoredWithWarnings: "Il tuo lotto non finito è tornato.",
    startAgain: "Ricomincia",
    draftLoadBlocked:
      "Ora non è stato possibile ripristinare il tuo lotto non finito, perché non si è caricato: {lookups}. La bozza è al sicuro, quindi riprova tra un momento.",
    draftLookupNames: {
      plants: "piante",
      potSizes: "misure dei vasi",
      places: "spazi",
      suppliers: "fornitori",
      supplierInvoices: "fatture fornitori",
      motherPlants: "piante madri",
      seedStore: "deposito semi",
    },
    draftWarnings: {
      potSizeUnavailable:
        "La misura di vaso scelta non è più disponibile. Se serve, scegline un'altra.",
      placeUnavailable:
        "Lo spazio scelto non è più disponibile. Scegline un altro se vuoi registrare dove vanno queste piante.",
      lessSeedLeft:
        "In quella bustina ora restano meno semi. Controlla la quantità prima di iniziare.",
      seedPacketGone:
        'La bustina "{description}" non è più disponibile in Deposito semi. Scegline un\'altra o continua senza; il resto dei dati è rimasto.',
      invoiceItemGone:
        'La voce di fattura "{description}" non si può più usare. Scegline un\'altra o continua senza; il resto dei dati è rimasto.',
      supplierGone:
        "Il fornitore scelto non è più nel tuo elenco. Scegline uno di nuovo.",
      plantGone:
        "La pianta scelta non è più nel tuo elenco di piante attive. Scegline un'altra; il resto dei dati è rimasto.",
      motherGone:
        "La pianta madre scelta non è più nel tuo elenco. Se serve, scegline una di nuovo.",
      photoNotKeptOne:
        'Non è stato possibile conservare questa foto: {label}. Aggiungila di nuovo nel passaggio "Foto".',
      photoNotKeptMany:
        'Non è stato possibile conservare queste foto: {labels}. Aggiungile di nuovo nel passaggio "Foto".',
    },
    alreadySavedWithCount: {
      one: "Questo lotto era già salvato con 1 pianta, prima della tua modifica. Aprilo per farla.",
      other:
        "Questo lotto era già salvato con {count} piante, prima della tua modifica. Aprilo per farla.",
    },
    alreadySavedPlain:
      "Questo lotto era già salvato prima della tua modifica. Aprilo per farla.",
    alreadySavedProduction:
      "Questo lotto era già salvato prima della tua modifica. Trovalo in Produzione e falla lì.",
    alreadySavedUncertain:
      'Questo lotto forse era già salvato prima della tua modifica. Guarda "Recenti" in "Registra lavoro" prima di riprovare.',
    earlierBatchSavedCode:
      "Il lotto precedente era già salvato come {code}. Ora inizia un nuovo lotto.",
    earlierBatchSavedPlain:
      "Il lotto precedente era già salvato. Ora inizia un nuovo lotto.",
    earlierBatchCheckFailed:
      'Hortiplanner non ha potuto verificare se il lotto precedente è stato salvato. Quando c\'è campo, guarda "Recenti" in "Registra lavoro" prima di scegliere un\'altra pianta.',
    startSeparateHint: "Se li volevi entrambi, inizia anche un lotto separato.",
    openLabelButton: "Apri {code}",
    startSeparateButton: "Inizia un lotto separato",
    fromSeedStoreBanner: "Da Deposito semi:",
    fromInvoiceBanner: "Dalla fattura:",
    fromSupplierInvoiceBanner: "Dalla fattura fornitore:",
    whereFromHeading: "Da dove viene questo lotto?",
    sowFromSeedStore: "Semina da Deposito semi",
    sowFromSeedStoreCount: "Semina da Deposito semi ({count})",
    fromSupplierInvoice: "Da una fattura fornitore",
    fromSupplierInvoiceCount: "Da una fattura fornitore ({count})",
    takeCuttings: "Prendi talee",
    alreadyGrowing: "Piante che sto già coltivando",
    nothingLoaded:
      "Non è stato possibile caricare ciò che serve per iniziare un lotto. Controlla il segnale e riprova.",
    seedStoreLoadFailed:
      "Non è stato possibile caricare le bustine di Deposito semi. Riprova tra un momento.",
    searchSeedPacketsAria: "Cerca bustine di semi",
    searchSeedPacketsPlaceholder:
      "Cerca bustine per pianta, fornitore o lotto…",
    loadingSeedStore: "Caricamento del deposito semi…",
    noActiveSeedPackets: "In Deposito semi non ci sono ancora bustine attive.",
    noMatchingSeedPackets: "Nessuna bustina attiva corrisponde alla ricerca.",
    seedPacketsListAria: "Bustine di Deposito semi",
    lotMeta: "Lotto {reference}",
    sowByMeta: "Da seminare entro il {date}",
    invoiceLoadFailed:
      "Non è stato possibile caricare le fatture fornitori. Riprova tra un momento.",
    searchInvoiceItemsAria: "Cerca voci delle fatture fornitori",
    searchInvoiceItemsPlaceholder:
      "Cerca per fornitore, numero di fattura, pianta o data…",
    showStartedPlantLines:
      "Mostra le righe di piante che hanno già un lotto ({count})",
    loadingInvoices: "Caricamento delle fatture fornitori…",
    noMatchingInvoiceItems: "Nessuna voce di fattura corrisponde alla ricerca.",
    noUnstartedInvoiceLines:
      "Nelle fatture registrate non ci sono ancora righe di piante o semi da iniziare.",
    invoiceItemsListAria: "Voci delle fatture fornitori",
    invoiceLinePlantsCount: {
      one: "1 pianta",
      other: "{count} piante",
    },
    invoiceLinePlantsStarted: {
      one: "1 pianta · iniziato",
      other: "{count} piante · iniziato",
    },
    seedStoreBadge: "Deposito semi",
    logNewInvoicePdf: "Registra una nuova fattura PDF",
    seedPacketCheckFailed:
      "Ora non è stato possibile controllare quella bustina. Riprova.",
    seedPacketNoLongerActive:
      "Quella bustina non è più attiva in Deposito semi. Scegli un'altra riga o guarda in Deposito semi.",
    cuttingsBanner:
      "Stai prendendo talee. Scegli qui sotto la pianta per indicare la sua pianta madre.",
    alreadyGrowingBanner:
      "Stai inserendo piante già in coltura. Scegli qui sotto la pianta, poi indica quante ne hai e in che fase sono.",
    packetSaysPlant:
      "La bustina dice che è {name}. Scegli qui sotto la pianta corrispondente.",
    unlinkedSeedStockHint:
      "Questa bustina di semi non è ancora collegata a una pianta. Scegli la sua pianta qui sotto o aggiungila a mano.",
    plantsLoadFailed:
      "Non è stato possibile caricare le piante del vivaio. Riprova tra un momento.",
    wikipediaSuggestions:
      'Questi dati vengono da Wikipedia e si salvano con la pianta: {details}. Puoi cambiarli in "Piante".',
    varietyLabel: "Varietà (se c'è)",
    chooseDifferentPlant: "Scegli un'altra pianta",
    matchingSeedSingle:
      "Di {plant} hai {remaining} in Deposito semi. Questi semi vengono da lì?",
    useThisPacket: "Sì, usa questa bustina",
    useThisSeed: "Sì, usa questi semi",
    useSeedElsewhere: "No, vengono da un'altra parte",
    matchingSeedMultiple: {
      one: "Di {plant} hai 1 lotto in Deposito semi. Questi semi vengono da lì?",
      other:
        "Di {plant} hai {count} lotti in Deposito semi. Questi semi vengono da uno di questi?",
    },
    useNamedLot: "Sì, usa {description} ({remaining})",
    stageQuestion: "In che fase sono?",
    onlyForSaleReady:
      "Solo le piante destinate alla vendita si possono segnare come pronte per la vendita.",
    packetHolds: "La bustina dice che contiene {contents}.",
    howMuchSeedLegend: "Quanti semi sono stati messi?",
    aboutSeedsHint:
      "Quanti semi, più o meno? Fai una stima, o scrivi quello che dice la bustina.",
    gramsLabel: "Grammi di semi",
    howManyWholePackets: "Quante bustine intere?",
    packetSaysLabel: "Che cosa dice la bustina? (facoltativo)",
    packetSaysPlaceholder: "circa 250 semi, o 1 g",
    overdrawLead: "La scorta registrata non basta:",
    overdrawMessage:
      "In Deposito semi restano solo {remaining}, meno di questa semina ({used}). Aggiorna prima il numero di bustine in Deposito semi, oppure spunta qui sotto per lasciare questa semina non misurata.",
    overdrawCheckbox:
      "Per ora lascia non misurati i semi usati (confermerò o correggerò il numero di bustine dopo)",
    stockUnmeasuredPreview:
      "Non sapremo quanto resta nella bustina. Conferma quanto resta in Deposito semi quando finisci di seminare.",
    stockUncertainPreview:
      "Usa {used}. Controlla poi la bustina per confermare quanto resta.",
    stockRemainderPreview: "Usa {used}, in Deposito semi restano {left}.",
    uncountedTrayNote:
      "Il vassoio mostra quanti semi sono stati messi finché qualcuno non conta quelli nati, alla germinazione o al ripicchettamento.",
    purposeLegend: "A che cosa servono queste piante?",
    goingIntoLabel: "Va in",
    potSizesLoadFailed:
      "Non è stato possibile caricare le misure dei vasi. Riprova tra un momento.",
    potSizesRefreshFailed:
      "Non è stato possibile aggiornare le misure dei vasi. Riprova tra un momento.",
    noPotSizesStaff:
      "Non ci sono ancora misure di vasi. Chiedi al titolare di aggiungerle.",
    potSizeLabel: "Misura del vaso",
    notSet: "Non indicato",
    noPotSizeCostWarning:
      "Non è scelta nessuna misura di vaso, quindi questi vasi non contano nel costo del lotto.",
    step2Blocked: {
      quantity:
        "Inserisci un numero intero di piante da 1 a 1,000,000 prima di continuare.",
      grams: "Inserisci il peso in grammi prima di continuare.",
      about: "Inserisci un numero approssimativo di semi prima di continuare.",
      packets:
        "Inserisci un numero intero di bustine da 1 a 1,000,000 prima di continuare.",
      overdraw:
        "Spunta la casella qui sopra per lasciare non misurati i semi usati, o riduci la quantità.",
      layout: "Scegli tipo e numero di vassoi prima di continuare.",
      generic: "Completa i dati qui sopra prima di continuare.",
    },
    alreadyGrowingStep3Hint:
      "Indica come sono iniziate queste piante e più o meno quando, se lo sai.",
    protectedVarietyWarning:
      "{plant} è segnata come varietà protetta (privativa per ritrovati vegetali). Per moltiplicare varietà protette a scopo di vendita di solito serve la licenza del costitutore.",
    invoiceLineStep3Note:
      "Fornitore, data di arrivo e costo vengono dalla riga di fattura scelta. Scegli qui sotto il paese di origine.",
    madeSeedNote:
      'Ora è impostato su "Semi", perché hai letto una bustina di semi.',
    iDontKnow: "Non lo so",
    mothersLoadFailed:
      "Non è stato possibile caricare le piante madri. Riprova tra un momento.",
    takenFromLabel: "Prese da",
    noMotherPlantRecorded: "Nessuna pianta madre registrata",
    newMotherLabel: "O una nuova pianta madre",
    newMotherPlaceholder: "Vicino alla porta",
    addMotherButton: "Aggiungi questa pianta madre",
    motherAddedListFailed:
      "La pianta madre è stata aggiunta, ma ora non è stato possibile caricare l'elenco aggiornato.",
    motherDuplicate: "Quella pianta ha già una pianta madre con quel nome.",
    motherNameRequired: "Dai un nome alla pianta madre.",
    suppliersLoadFailed:
      "Non è stato possibile caricare i fornitori. Riprova tra un momento.",
    suppliersRefreshFailed:
      "Non è stato possibile aggiornare i fornitori. Riprova tra un momento.",
    supplierLabel: "Fornitore",
    notListed: "Non in elenco",
    newSupplierLabel: "Nuovo fornitore",
    newSupplierPhotoHint:
      '{name} non è ancora nel tuo elenco fornitori. Premi "Aggiungi fornitore" per inserirlo.',
    newSupplierPassportLabel:
      "Il suo numero di passaporto delle piante (se lo sai)",
    newSupplierPassportPlaceholder: "GB 123456",
    newSupplierOtherLabel: "Altri numeri di registrazione",
    newSupplierOtherPlaceholder: "Norme sementi: 12345",
    addSupplierButton: "Aggiungi fornitore",
    supplierAlreadyListed: "Questo fornitore è già nell'elenco.",
    supplierNameRequired: "Inserisci un nome.",
    pressAddSupplierFirst:
      'Premi "Aggiungi fornitore" per aggiungere {name} ai tuoi fornitori, o cancella il nome per continuare senza.',
    lotOrReferenceLabel: "Lotto o riferimento",
    lotOrReferenceHint:
      "Copia il numero di lotto dalla bustina, così puoi rintracciare i semi se c'è un problema.",
    costLabelSeed: "Quanto sono costati questi semi? (£, facoltativo)",
    costLabelOnePlant: "Quanto è costata questa pianta? (£, facoltativo)",
    costLabelPlants:
      "Quanto sono costate in tutto queste piante? (£, facoltativo)",
    packetPriceWhole: "La bustina dice {price}.",
    packetPriceHalf:
      "La bustina dice {price} e ne è stata usata metà, quindi è stato inserito {half}. Cambialo se non è giusto.",
    packetPricePart:
      "La bustina dice {price} e ne è stata usata una parte, quindi inserisci più o meno quanto è costata quella parte.",
    packetPriceDefault:
      "La bustina dice {price}, quindi è stato inserito questo. Cambialo se è stata usata solo una parte della bustina.",
    costHelpSeed:
      "Inserisci quanto è stato pagato per i semi di questo lotto, IVA inclusa, come sulla bustina o sulla ricevuta. Se semini solo una parte della bustina, inserisci più o meno quella parte del prezzo. Puoi lasciare vuoto e aggiungerlo dopo.",
    costHelpOnePlant:
      "Inserisci quanto è stato pagato, IVA inclusa. Puoi lasciare vuoto e aggiungerlo dopo.",
    costHelpManyPlants:
      "Inserisci quanto è stato pagato per tutte ({quantity}), IVA inclusa, non il prezzo di una. Puoi lasciare vuoto e aggiungerlo dopo.",
    costNothingSeed:
      "Non è costato nulla, perché erano semi nostri o un regalo.",
    costNothingOnePlant: "Non è costato nulla, perché era un regalo.",
    costNothingManyPlants: "Non sono costate nulla, perché erano un regalo.",
    costFromInvoiceNote:
      "Il costo viene dalla fattura fornitore, quindi qui non c'è nulla da aggiungere.",
    originCountryLabel: "Paese di origine",
    choosePlaceholder: "Scegli…",
    somewhereElse: "Altrove…",
    originCountryHint:
      "È il luogo dove sono stati prodotti i semi o le piante. Si trova sulla bustina o sull'etichetta del fornitore.",
    twoLetterCodeLabel: "Codice paese di due lettere, per esempio NL",
    step3Blocked: {
      startDate:
        'Scegli più o meno quando sono iniziate, oppure premi "Non lo so".',
      supplierAndOrigin:
        "Scegli il fornitore e un paese di origine di due lettere prima di continuare.",
      supplier:
        "Le piante acquistate devono avere il fornitore, così potrai tracciarle in seguito.",
      boughtInOrigin:
        "Scegli il paese di origine. Si trova sull'etichetta del fornitore.",
      origin: "Scegli un paese di origine di due lettere prima di continuare.",
    },
    photosHint:
      "Fotografa quello che vale la pena conservare. Tutte le foto sono facoltative.",
    skipPhotos: "Salta le foto",
    placesLoadFailed:
      "Non è stato possibile caricare gli spazi. Riprova tra un momento.",
    placesRefreshFailed:
      "Non è stato possibile aggiornare gli spazi. Riprova tra un momento.",
    addedSitePrompt:
      "{site} è stata aggiunta. Ora aggiungi al suo interno una serra, un tunnel o un bancale, oppure continua e scegli uno spazio dopo.",
    siteWithoutAreasOwner:
      "Hai una sede, ma al suo interno non ci sono ancora serre, bancali o aiuole. Aggiungine una ora, oppure continua e scegli uno spazio dopo.",
    siteWithoutAreasStaff:
      "Non ci sono ancora spazi di coltivazione. Chiedi al titolare di aggiungerne uno, oppure continua e scegli uno spazio dopo.",
    noPlacesOwner:
      "Non hai ancora aggiunto spazi. Aggiungine uno ora, oppure continua e sceglilo dopo.",
    noPlacesStaff:
      "Non ci sono ancora spazi. Chiedi al titolare di aggiungerli, oppure continua e scegline uno dopo.",
    addPlaceNow: "Aggiungi uno spazio ora",
    placeLabel: "Spazio",
    findPlaceLabel: "Trova uno spazio",
    findPlacePlaceholder: "Serra, bancale o aiuola…",
    noMatchingPlaces: "Nessuno spazio corrisponde a questa ricerca.",
    placesOrderHint: "Gli spazi usati di recente compaiono per primi.",
    backToCheck: "Torna al controllo",
    checkIntro:
      "Controlla questi dati prima di iniziare. Vanno sull'etichetta e restano nella scheda del lotto.",
    summary: {
      plant: "Pianta",
      howMany: "Quante",
      seedSown: "Semi seminati",
      startDate: "Data di inizio",
      notKnownToday: "Non si sa (inserito oggi)",
      notChosenYet: "Non ancora scelto",
      stage: "Fase",
      purpose: "Destinazione",
      supplier: "Fornitore",
      invoice: "Fattura",
      lotOrReference: "Lotto o riferimento",
      sowBy: "Da seminare entro",
      takenFrom: "Prese da",
      motherPlantFallback: "Una pianta madre",
      seedCost: "Costo dei semi",
      onePlantCost: "Costo della pianta",
      manyPlantsCost: "Costo delle piante",
      costNothing: "Niente",
      costInvalidValue: '"{value}", che non è un importo',
      costNotAdded: "Non ancora aggiunto",
      originCountry: "Paese di origine",
      photos: "Foto",
      photosNone: "Nessuno",
      place: "Spazio",
      changeSr: "Cambia {field}",
    },
    whereFromIncompleteError:
      '"Da dove?" non è completo: le piante acquistate hanno bisogno del fornitore e ogni lotto del paese di origine.',
    costInvalidError:
      'Il costo in "Da dove?" non è un importo in sterline e pence. Cambialo, per esempio 2.99, o lascia vuoto.',
    startBlocked: {
      plant: "Scegli prima una pianta.",
      cost: "Correggi o cancella il costo prima di iniziare questo lotto.",
      passport:
        "Completa qui sopra i dati del passaporto delle piante, oppure togli il passaporto e aggiungilo dopo.",
    },
    startBatchButton: "Inizia il lotto",
    plantErrors: {
      archived:
        "Quella pianta è stata tolta dall'elenco. Chiedi al titolare di ripristinarla.",
      addSpeciesFailed:
        "Non è stato possibile aggiungere quella pianta. Riprova.",
      alreadyOnList: "Quella pianta è già in elenco. Torna indietro e cercala.",
      checkName: "Controlla il nome.",
    },
    photoErrors: {
      signedOut:
        "La tua sessione è chiusa. Accedi di nuovo per riprovare a salvare la foto.",
      offline:
        "Non è stato possibile salvare la foto. Tieni aperto Hortiplanner e riprova quando c'è campo.",
    },
    doneCounted: "Lotto iniziato: {quantity} {plant}. Etichetta: {code}",
    doneCountedPhotosFailed: {
      one: "Lotto iniziato: {quantity} {plant}. Etichetta: {code}. 1 foto non è ancora salvata.",
      other:
        "Lotto iniziato: {quantity} {plant}. Etichetta: {code}. {count} foto non sono ancora salvate.",
    },
    doneFromSowing: "Lotto iniziato: {plant}, da {sowing}. Etichetta: {code}",
    doneFromSowingPhotosFailed: {
      one: "Lotto iniziato: {plant}, da {sowing}. Etichetta: {code}. 1 foto non è ancora salvata.",
      other:
        "Lotto iniziato: {plant}, da {sowing}. Etichetta: {code}. {count} foto non sono ancora salvate.",
    },
    doneFromSeed: "Lotto iniziato: {plant}, da seme. Etichetta: {code}",
    doneFromSeedPhotosFailed: {
      one: "Lotto iniziato: {plant}, da seme. Etichetta: {code}. 1 foto non è ancora salvata.",
      other:
        "Lotto iniziato: {plant}, da seme. Etichetta: {code}. {count} foto non sono ancora salvate.",
    },
  },
  transfer: {
    potOnTitle: "Rinvasa",
    prickOutTitle: "Ripicchetta",
    allTakenPotOn: "Piante rinvasate in tutto",
    allTakenPrickOut: "Piante ripicchettate in tutto",
    howManyPotOn: "Quante ne hai rinvasate?",
    howManyPrickOut: "Quante ne hai ripicchettate?",
    howManyIntoThese: "Quante piante vanno qui?",
    theRestPreset: "Il resto ({count})",
    limitMillion:
      "Puoi spostare fino a 1,000,000 di piante alla volta. Controlla i numeri.",
    tooManyOverLimit:
      "Sono {over} in più delle {available} qui presenti. Togli alcune piante da una delle misure di vassoio.",
    everyPlantHasTray:
      "Tutte le piante hanno già un vassoio. Togline prima alcune da un'altra misura.",
    loadingPotSizes: "Stiamo caricando le misure dei vasi.",
    potSizesUnavailable:
      "Non è stato possibile caricare le misure dei vasi. Controlla la connessione e riprova.",
    potSizesRefreshFailed:
      "Non è stato possibile aggiornare le misure dei vasi. Riprova tra un momento.",
    potSizesFromDevice:
      "Ora non è stato possibile aggiornare le misure dei vasi, quindi vedi le ultime salvate su questo dispositivo.",
    placesFailed:
      "Ora non è stato possibile caricare gli spazi. Puoi lasciare il vassoio dov'è o riprovare.",
    placesFromDevice:
      "Non è stato possibile aggiornare gli spazi, quindi vedi gli ultimi salvati su questo dispositivo.",
    goingIntoLabel: "Va in",
    newPotSizeLabel: "Nuova misura di vaso",
    noPotSizesStaff:
      "Non ci sono ancora misure di vasi. Chiedi al titolare di aggiungerle.",
    placeLabel: "Spazio",
    keepCurrentPlace: "Lascia nello spazio attuale ({place})",
    sameAsCurrentTray: "Come il vassoio attuale",
    noPotSizeCostWarning:
      "Non è scelta nessuna misura di vaso, quindi questi vasi non contano nel costo del lotto.",
    roughCountIntro:
      "Qui ce n'erano circa {count}. Conta le piante che hai spostato.",
    uncountedIntro: "Conta le piante mentre le sposti.",
    traySizesAria: "Misure dei vassoi",
    traySizeHeading: "Misura di vassoio {number}",
    changeTraySizeAria: "Cambia la misura di vassoio {number}",
    removeTraySizeAria: "Rimuovi la misura di vassoio {number}",
    finishTraySize: "Fine con questa misura di vassoio",
    addAnotherTraySize: "Aggiungi un'altra misura di vassoio",
    maxTraySizesNote: "Puoi usare fino a sei misure di vassoio alla volta.",
    plantsCount: {
      one: "1 pianta",
      other: "{count} piante",
    },
    checkCountsBeforeContinue:
      "Controlla il numero di piante di ogni misura prima di continuare.",
    allSizesTooMany:
      "{quantity} in {sizes} misure di vassoio, {over} di troppo",
    allSizesNoneLeft:
      "{quantity} in {sizes} misure di vassoio, qui non ne resta nessuna",
    allSizesLeaving:
      "{quantity} in {sizes} misure di vassoio, qui ne restano {left}",
    allSizesPlain: "{quantity} in {sizes} misure di vassoio",
    newLabelsNote: {
      one: "Avrai 1 nuova etichetta, una per ogni misura di vassoio.",
      other: "Avrai {count} nuove etichette, una per ogni misura di vassoio.",
    },
    chooseTrayHint:
      'Se usi semenzai o vassoi alveolari, scegli "Vassoio" in "Va in".',
    anyLeftQuestion: "Ne resta qualcuna nel vassoio?",
    noneLeft: "Finito",
    leaveUncounted: "Lascia senza conteggio",
    roughlyHowMany: "Quante, più o meno",
    missingLeftAnswer:
      'Scegli una di queste risposte per dire che cosa resta nel vassoio, poi premi di nuovo "Fatto".',
    roughlyHowManyLeft: "Quante ne restano, più o meno?",
    nothingRecordedUntilDone: 'Non si registra nulla finché non premi "Fatto".',
    sameSizeAsLast: "È la stessa misura dell'ultimo vassoio.",
    staysInPlace: "Queste piante restano nello stesso spazio.",
    changeTraysAria: "Cambia la misura o il numero di vassoi",
    changePlaceAria: "Cambia dove vanno queste piante",
    madeTrayWords: {
      one: "1 pianta in {trays}",
      other: "{count} piante in {trays}",
    },
    queuedPotOn: "Rinvaso: {count} {plant}",
    queuedPrickOut: "Ripicchettamento: {count} {plant}",
    remainingCounted: {
      one: " 1 è ancora in {code}.",
      other: " {count} sono ancora in {code}.",
    },
    remainingRough: {
      one: " Circa 1 è ancora in {code}.",
      other: " Circa {count} sono ancora in {code}.",
    },
    remainingSome: " Alcune sono ancora in {code}.",
    donePotOnMultiStored:
      "Rinvaso: {count} {plant} in {sizes} misure di vassoio.{remaining}{countedNote}",
    donePrickOutMultiStored:
      "Ripicchettamento: {count} {plant} in {sizes} misure di vassoio.{remaining}{countedNote}",
    donePotOnSingleStored:
      "Rinvaso: {count} {plant}.{remaining} Nuova etichetta: {label}.{countedNote}",
    donePrickOutSingleStored:
      "Ripicchettamento: {count} {plant}.{remaining} Nuova etichetta: {label}.{countedNote}",
    donePotOnMultiQueued:
      "Rinvaso: {count} {plant} in {sizes} misure di vassoio.{remaining} Le nuove etichette saranno pronte dopo l'invio.",
    donePrickOutMultiQueued:
      "Ripicchettamento: {count} {plant} in {sizes} misure di vassoio.{remaining} Le nuove etichette saranno pronte dopo l'invio.",
    donePotOnSingleQueued:
      "Rinvaso: {count} {plant}.{remaining} La nuova etichetta sarà pronta dopo l'invio.",
    donePrickOutSingleQueued:
      "Ripicchettamento: {count} {plant}.{remaining} La nuova etichetta sarà pronta dopo l'invio.",
  },
  workDays: {
    datedSuffix: ", data: {day}",
    newLabelPrefix: "Nuova etichetta:",
    itsNewLabelPrefix: "La nuova etichetta",
    theNewLabelsPrefix: "Le nuove etichette",
  },
} as const;
