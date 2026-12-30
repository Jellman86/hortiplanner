export const tray = {
  stages: {
    Sown: "Seminato",
    Cuttings: "Talee",
    BoughtIn: "Acquistato",
    Germinated: "Germinato",
    PrickedOut: "Ripicchettato",
    PottedOn: "Rinvasato",
    Ready: "Pronto",
    notRecorded: "Non registrato",
  },
  timeAtStage: {
    today: "oggi",
    days: {
      one: "{count} giorno",
      other: "{count} giorni",
    },
  },
  chipTrays: {
    one: "{count} vassoio",
    other: "{count} vassoi",
  },
  purpose: {
    ForSale: {
      label: "In vendita",
      shortLabel: "In vendita",
      hint: "Piante del vivaio coltivate per la vendita diretta o con fattura cliente.",
    },
    DisplayOrSeedSaving: {
      label: "Esposizione o semi",
      shortLabel: "Esposizione o semi",
      hint: "Restano in vivaio per l'esposizione o per raccogliere semi. Rientrano nei controlli fitosanitari, ma non vengono mai segnate come pronte né vendute.",
    },
    PersonalUse: {
      label: "Uso personale",
      shortLabel: "Uso personale",
      hint: "Orto privato o uso familiare. Escluso da vendite, costi ed elenchi commerciali.",
    },
  },
  containerKinds: {
    Tray: "Vassoio",
    PotGroup: "Gruppo di vasi",
    BenchLot: "Gruppo sfuso su un bancale",
    GardenBed: "Aiuola",
  },
  containerKindsPlural: {
    Tray: "vassoi",
    PotGroup: "gruppi di vasi",
    BenchLot: "gruppi sfusi su un bancale",
    GardenBed: "aiuole",
  },
  sowing: {
    choices: {
      Counted: "Li ho contati",
      About: "Circa…",
      Grams: "A peso",
      Packet: "Una bustina",
      Unknown: "Non lo so",
    },
    packetShares: {
      Whole: "Bustina intera",
      Half: "Metà",
      Part: "Parte",
    },
    aboutSeeds: {
      one: "circa {count} seme",
      other: "circa {count} semi",
    },
    grams: "{amount} g",
    wholePacket: "una bustina intera",
    wholePackets: {
      one: "{count} bustina intera",
      other: "{count} bustine intere",
    },
    halfPacket: "mezza bustina",
    partPacket: "parte di una bustina",
    notKnown: "non noto",
    notKnownCap: "Non noto",
    amountNotKnown: "quantità non nota",
    aboutSeedsOf: {
      one: "Circa {count} seme di",
      other: "Circa {count} semi di",
    },
    gramsOf: "{amount} g di",
    aPacketOf: "Una bustina di",
    packetsOf: {
      one: "{count} bustina di",
      other: "{count} bustine di",
    },
    halfPacketOf: "Mezza bustina di",
    partPacketOf: "Parte di una bustina di",
    someOf: "Un po' di",
    aboutLine: "Circa {count}",
  },
  layout: {
    inLayout: "In {layout}",
    inLayoutCells: "In {layout} alveoli",
    inLayoutLower: "in {layout}",
    inLayoutCellsLower: "in {layout} alveoli",
    halfSeedTray: "Mezzo vassoio da semina",
    halfSeedTrayLower: "mezzo vassoio da semina",
    halfModuleTray: "Mezzo vassoio alveolare da {cells}",
    halfModuleTrayLower: "mezzo vassoio alveolare da {cells}",
    seedTrays: {
      one: "{amount} vassoio da semina",
      other: "{amount} vassoi da semina",
    },
    moduleTrays: {
      one: "{amount} vassoio alveolare da {cells}",
      other: "{amount} vassoi alveolari da {cells}",
    },
    cellsUsedIn: {
      one: "{count} alveolo usato in {trays}",
      other: "{count} alveoli usati in {trays}",
    },
    halfATray: "mezzo vassoio",
    traysCount: {
      one: "{amount} vassoio",
      other: "{amount} vassoi",
    },
    cellsUsedOutOf: {
      one: "{count} alveolo usato su {capacity} in {trays}.",
      other: "{count} alveoli usati su {capacity} in {trays}.",
    },
    plantsWontFit:
      "{plants} piante non entrano in {trays} da {cells} alveoli. Aggiungi vassoi o controlla il numero.",
  },
  lossReasons: {
    FailedToGerminate: "Non germinato",
    DampingOff: "Marciume del colletto",
    Pest: "Parassita",
    Disease: "Malattia",
    Frost: "Gelo",
    Other: "Altro",
  },
  outcomes: {
    signedOut: "Sei stato disconnesso. Accedi di nuovo.",
    belowZero:
      "Non ce ne sono così tante qui. Controlla il numero oppure conta le piante.",
    belowZeroBeforeCount:
      "Il vassoio non conteneva così tante piante in quel momento, prima di un conteggio successivo. Controlla data e numero, oppure apri lo storico del vassoio per rivedere il lavoro e il conteggio precedenti.",
    belowZeroBeforeCountCorrect:
      "Non è possibile salvare questa modifica, perché lascerebbe meno di zero piante nel vassoio prima di un conteggio successivo. Apri lo storico del vassoio per rivedere il lavoro e il conteggio precedenti.",
    notInContainer:
      "Quella pianta non si trova in questo vassoio. Riparti dall'etichetta.",
    idInUse: "Si è sovrapposto a un'altra registrazione. Riprova a registrare.",
    soldByInvoice:
      "Qui non si può annullare una vendita. Annullala con una nota di credito, in Fatture clienti.",
    beforeStart:
      "Quel giorno è precedente all'avvio di questo vassoio. Scegli una data successiva.",
    seedOnly:
      "Così il vassoio resterebbe in un deposito o scatola semi. Spostalo prima in serra, su un bancale o in aiuola.",
    onSite:
      "Così il vassoio resterebbe direttamente su una sede, dove i vassoi non possono stare. Spostalo prima in serra, su un bancale o in aiuola.",
    notCountedSold:
      "Questo vassoio non è ancora stato contato; contalo prima di registrare una vendita.",
    notCounted:
      "Nessuno ha ancora contato questo vassoio. Riaprilo e indica quante ne hai prese e quante ne restano.",
    nowCountedTransfer:
      "Nel frattempo qualcuno ha contato questo vassoio. Riaprilo per trasferire dal totale contato.",
    nowCounted:
      "Nel frattempo qualcuno ha contato questo vassoio. Riaprilo e indica quante sono andate perse.",
    noLongerSown:
      "Questo vassoio non è più nella fase Seminato in Produzione. Apri il vassoio per vedere cosa è stato registrato.",
    answered:
      "Qualcuno ha già indicato il costo di questo lotto, quindi la tua voce non è stata salvata. Il titolare può cambiarlo se errato.",
    suppliesUsed:
      "Annulla prima i materiali usati su questo lotto in Produzione prima di annullarne l'avvio.",
    countedSince:
      "Non si può ancora annullare, perché le piante sono state contate in seguito. Apri il vassoio in cui sono andate, annulla quel conteggio nello storico, poi annulla questo.",
    examinedForPassport:
      "Quel controllo è collegato a un passaporto delle piante e non può essere annullato.",
    seedStockUnavailable:
      "Questa bustina è già finita o eliminata. Scegline un'altra o controlla il deposito semi.",
    exceedsRemainingSeed:
      "Quel lotto di semi non ha abbastanza seme residuo registrato per questa semina. Conferma il saldo o registra la semina senza misura.",
    plantHealthHold:
      "Queste piante sono in blocco fitosanitario. Tienile isolate e contatta l'APHA prima di spostarle, venderle o trattarle.",
    notForSaleSold:
      "I lotti da esposizione, raccolta semi e uso personale non possono essere venduti. Cambia prima la destinazione del lotto se vuoi metterli in vendita.",
    notForSaleReady:
      "I lotti da esposizione, raccolta semi e uso personale non possono essere segnati come pronti per la vendita.",
    alreadyCorrected: "È già stato corretto.",
    storageFailed:
      "Questo dispositivo non ha potuto salvare il lavoro. Tieni aperta questa schermata e riprova con connessione.",
    storageUncertain:
      'La memoria di questo dispositivo è piena e la risposta è andata persa, quindi questo lavoro potrebbe essere già salvato. Guarda "Recenti" in "Registra lavoro" o lo storico del vassoio, oppure riprova ora.',
    serverError:
      "Hortiplanner ha avuto un problema nel salvare. Puoi riprovare.",
    rejected: "Non è stato accettato. Controlla e riprova.",
    undoDepends:
      "Non può essere annullato perché un lavoro successivo dipende da questa azione.",
    undoDependsFirst:
      "Non si può annullare, perché un lavoro successivo dipende da questo. Annulla prima il lavoro successivo.",
    undoBelowZeroBeforeCount:
      "Non si può annullare, perché lascerebbe meno di zero piante nel vassoio prima di un conteggio successivo. Apri lo storico del vassoio per rivedere il lavoro e il conteggio precedenti.",
    undoCountedHereFirst:
      "Non si può ancora annullare, perché le piante sono state contate in seguito. Annulla prima il conteggio, poi questo.",
    countedSinceNote:
      " Il vassoio è stato contato in seguito, quindi resta il numero contato.",
  },
  hardiness: {
    H1a: "H1a, tenere sopra 15 °C",
    H1b: "H1b, tenere sopra 10 °C",
    H1c: "H1c, tenere sopra 5 °C",
    H2: "H2, resiste fino a 1 °C",
    H3: "H3, resiste fino a -5 °C",
    H4: "H4, resiste fino a -10 °C",
    H5: "H5, resiste fino a -15 °C",
    H6: "H6, resiste fino a -20 °C",
    H7: "H7, resiste sotto -20 °C",
  },
  recent: {
    alreadyGrowingSeed:
      "Inserite {quantity} {plant} già in coltura, da seme (data di inizio sconosciuta){where}{inTrays}",
    alreadyGrowingBoughtIn:
      "Inserite {quantity} {plant} già in coltura (acquistate, data di inizio sconosciuta){where}{inTrays}",
    alreadyGrowingCuttings:
      "Inserite {quantity} {plant} già in coltura, da talea (data di inizio sconosciuta){where}{inTrays}",
    alreadyGrowingOther:
      "Inserite {quantity} {plant} già in coltura (data di inizio sconosciuta){where}{inTrays}",
    sowedUncounted: "Seminato {plant}{where}{inTrays}",
    sowedCounted: "Seminato {quantity} {plant}{where}{inTrays}",
    received: "Ricevute {quantity} {plant}{where}{inTrays}",
    cuttings: "Fatte {quantity} talee di {plant}{where}{inTrays}",
    lostAll: "Perse tutte le {plant} ({reason})",
    lostSome: "Perse alcune {plant} ({reason})",
    lostCount: "Perse {quantity} {plant} ({reason})",
    moved: "Spostato {code}{where}",
    pottedOn: "Rinvasate {quantity} {plant}{inTrays}",
    prickedOut: "Ripicchettate {quantity} {plant}{inTrays}",
    counted: "Contato {code}",
    germinated: "{code} germinato",
    ready: "{code} segnato pronto",
    treated: "Trattato {code} con {product}",
    examinedHold: "Messo {code} in blocco fitosanitario",
    examinedAphaReported: "Registrata la segnalazione all'APHA per {code}",
    examinedReleased: "Tolto il blocco fitosanitario su {code}",
    examinedReleasedMistake:
      "Tolto il blocco fitosanitario su {code}, registrato per errore",
    examinedMinor: "Segnalato un problema fitosanitario lieve su {code}",
    examinedPassport: "Controllato {code} per passaporto delle piante",
    examined: "Controllato {code}",
    note: "Nota su {code}",
    soldTray: "Vendute {quantity} {plant} da {code}",
    soldInvoice: "Vendute {quantity} {plant} in fattura",
    creditReturnWithNumber:
      "Rientrate {what} all'annullamento della fattura {number}",
    creditReturnGeneric: "Rientrate {what} all'annullamento di una fattura",
    group: {
      treatedWith: {
        one: "Trattato 1 vassoio con {product}",
        other: "Trattati {count} vassoi con {product}",
      },
      treated: {
        one: "Trattato 1 vassoio",
        other: "Trattati {count} vassoi",
      },
      movedTo: {
        one: "Spostato {count} vassoio in {place}",
        other: "Spostati {count} vassoi in {place}",
      },
      moved: {
        one: "Spostato {count} vassoio",
        other: "Spostati {count} vassoi",
      },
      ready: {
        one: "Segnato 1 vassoio come pronto per la vendita",
        other: "Segnati {count} vassoi come pronti per la vendita",
      },
      germinated: {
        one: "Registrato 1 vassoio come germinato",
        other: "Registrati {count} vassoi come germinati",
      },
      note: {
        one: "Aggiunta una nota a 1 vassoio",
        other: "Aggiunta una nota a {count} vassoi",
      },
      lostAll: {
        one: "Segnate come perse tutte le piante in 1 vassoio",
        other: "Segnate come perse tutte le piante in {count} vassoi",
      },
      other: {
        one: "1 azione",
        other: "{count} azioni",
      },
    },
  },
  actions: {
    lost: "Perse",
    move: "Sposta",
    potOn: "Rinvasa",
    prickOut: "Ripicchetta",
    count: "Conta",
    treat: "Trattato",
    note: "Nota",
    passports: "Passaporti delle piante",
    plantHealth: "Controllo fitosanitario",
    germinated: "Germinato",
    ready: "Pronto",
    sold: "Venduto",
  },
  when: {
    today: "oggi",
    yesterday: "ieri",
    daysAgo: {
      one: "{count} giorno fa",
      other: "{count} giorni fa",
    },
  },
  history: {
    alreadyGrowingSeed:
      "Inserite già in coltura, da seme: {quantity} (data di inizio sconosciuta)",
    alreadyGrowingBoughtIn:
      "Inserite già in coltura (acquistate): {quantity} (data di inizio sconosciuta)",
    alreadyGrowingCuttings:
      "Inserite già in coltura, da talea: {quantity} (data di inizio sconosciuta)",
    alreadyGrowingOther:
      "Inserite già in coltura: {quantity} (data di inizio sconosciuta)",
    sownMeasure: "Seminato: {measure}",
    sownBare: "Seminato",
    sownCount: "Seminato: {quantity}",
    arrived: "Arrivate: {quantity}",
    cuttingsTaken: "Talee fatte: {quantity}",
    germinated: "Germinato",
    prickedOutUncounted: "Ripicchettate: {quantity} (resto non contato)",
    prickedOutHere: "Ripicchettate qui: {quantity}{into}",
    prickedOut: "Ripicchettate: {quantity}",
    pottedOnUncounted: "Rinvasate: {quantity} (resto non contato)",
    pottedOnHere: "Rinvasate qui: {quantity}{into}",
    pottedOn: "Rinvasate: {quantity}",
    intoPot: " in {pot}",
    movedTo: "Spostato in {place}",
    movedToWithInstruction:
      "Spostato in {place} (istruzione dell'APHA: {instruction})",
    anotherPlace: "un altro spazio",
    lostAll: "tutte",
    lostSome: "alcune",
    lostWithReason: "Perse {how} ({reason})",
    lostBare: "Perse {how}",
    treatedWith: "Trattato con {product}",
    treatedWithInstruction:
      "Trattato con {product} (istruzione dell'APHA: {instruction})",
    aProduct: "un prodotto",
    countedNoValue: "Contato{change}",
    roughCount: "Stima approssimativa: circa {counted}{change}",
    countedExact: "Contate {counted}{change}",
    asExpected: ", come previsto",
    note: "Nota: {text}",
    markedReady: "Segnato pronto",
    soldFromTray: "Vendute {quantity} da questo vassoio",
    soldOnInvoice: "Vendute {quantity} in fattura",
    holdRecorded: "Blocco fitosanitario registrato. {findings}",
    holdRecordedBare: "Blocco fitosanitario registrato.",
    reportedToApha: "Segnalato all'APHA. {findings}",
    reportedToAphaBare: "Segnalato all'APHA.",
    holdEndedMistake:
      "Tolto il blocco fitosanitario, registrato per errore. {findings}",
    holdEndedMistakeBare:
      "Tolto il blocco fitosanitario, registrato per errore.",
    holdReleased: "Blocco fitosanitario revocato. {findings}",
    holdReleasedBare: "Blocco fitosanitario revocato.",
    examinedPassport: "Controllato per passaporto delle piante: {findings}",
    noPestsSeen: "nessun parassita o malattia riscontrati",
    examinedWithFindings: "Controllato: {findings}",
    examinedBare: "Controllato",
  },
  presets: {
    half: "Metà ({count})",
    all: "Tutte ({count})",
  },
  view: {
    checkFailedGeneric:
      "Non è stato possibile controllare questo vassoio. Riprova tra un momento.",
    checkFailed:
      "Non è stato possibile controllare {label}. Riprova tra un momento.",
    opening: "Apertura di {label}…",
    trayCrumb: "Vassoio {code}",
    previousPlant: "Pianta precedente",
    tabOverview: "Panoramica",
    tabPlant: "Su questa pianta",
    tabPlantShort: "Pianta",
    tabEdit: "Modifica lotto",
    tabCosting: "Costi e incassi",
    tabCostsShort: "Costi",
    tabAddCost: "Quanto è costato?",
    tabHistory: "Storico",
    tabHistoryCount: "Storico ({count})",
    backToPlant: "Torna alla pianta",
    backToTray: "Torna al vassoio",
    forTime: "da {time}",
    chooseBatchAria: "Scegli un lotto in questo vassoio",
    traySectionsAria: "Sezioni del vassoio",
    whatsHappened: "Cos'è successo",
    historyLoadFailed:
      "Non è stato possibile caricare lo storico di questo vassoio. Riprova tra un momento.",
    recentActivityLoadFailed:
      "Non è stato possibile caricare le attività recenti di questo vassoio. Riprova tra un momento.",
    undoneTag: "annullato",
    offlineNotice:
      "Non c'è connessione: vedi il vassoio come questo dispositivo l'ha salvato l'ultima volta.",
    fromDeviceServer:
      "Hortiplanner non è riuscito a caricare questo vassoio, quindi vedi l'ultima copia salvata su questo dispositivo.",
    waitingNotice: {
      one: "1 registrazione di questo vassoio aspetta ancora l'invio, quindi il numero qui potrebbe non comprenderla.",
      other:
        "{count} registrazioni di questo vassoio aspettano ancora l'invio, quindi il numero qui potrebbe non comprenderle.",
    },
    failedNotice: {
      one: '1 registrazione di questo vassoio non è stata confermata e richiede attenzione in "Registra lavoro", quindi il numero qui potrebbe non comprenderla.',
      other:
        '{count} registrazioni di questo vassoio non sono state confermate e richiedono attenzione in "Registra lavoro", quindi il numero qui potrebbe non comprenderle.',
    },
    holdNotice:
      "Queste piante sono in blocco fitosanitario. Tienile isolate e contatta l'APHA prima di spostarle, venderle o trattarle.",
    holdBannerOrigin:
      "In blocco per un problema sospetto su {code}. Tieni isolate queste piante e non spostarle, venderle o trattarle senza istruzioni dell'APHA.",
    holdBanner:
      "Queste piante sono in blocco fitosanitario. Tienile isolate e segui i passaggi in Sanità vegetale prima di spostarle, venderle o trattarle.",
    openPlantHealth: "Apri Sanità vegetale",
    healthLoadFailed:
      "Non è stato possibile controllare i blocchi fitosanitari. Puoi comunque registrare il lavoro, oppure riprovare.",
    missingPassportBanner:
      "Le piante acquistate in questo vassoio non hanno ancora un passaporto delle piante del fornitore registrato.",
    openPlantPassports: "Apri Passaporti delle piante",
    aboutQuantity: "circa {count}",
    batchCode: "Lotto {code}",
    originallySown: "Seminato in origine: {measure}",
    emptyTray: "Questo vassoio è vuoto.",
    recordingFor: "Registrazione per {day}",
    whenDoneLabel: "Quando è stato fatto questo lavoro?",
    recordingForHint:
      "Tutto ciò che registri su questo vassoio prende quella data per la prossima mezz'ora, o finché non torni a oggi.",
    likelyNextStep: "Prossimo passo probabile",
    hideMoreActions: "Nascondi altre azioni",
    moreActionsCount: "Altre azioni ({count})",
    growAndMove: "Coltivazione e spostamenti",
    careAndRecords: "Cure e registrazioni",
    traceBatch: "Traccia questo lotto",
    printLabel: "Stampa etichetta",
    costMissingPlants:
      "Nessuno ha ancora indicato quanto sono costate le piante di questo lotto.",
    costMissingSeed:
      "Nessuno ha ancora indicato quanto sono costati i semi di questo lotto.",
    addWhatItCost: "Aggiungi il costo",
    recentActivity: "Attività recente",
    seeAllCount: "Vedi tutto ({count})",
    siteScanError:
      "{name} è un'intera sede. Scansiona un bancale o un'aiuola al suo interno.",
    alreadyOnPlace: "{code} è già in {place}.",
    notFound: "Nessun vassoio o vaso ha l'etichetta {label}.",
    movedToDone: "{code} spostato in {place}",
    germinatedDone: "{code} germinato",
    readyDone: "{code} segnato pronto",
    undoHistoryConfirm:
      'Vuoi tornare indietro su "{description}"? Tocca OK per confermare. Resta nello storico segnato come annullato.',
    undoDescription: "Annulla: {entry}",
    undoQueued: "Annullato, per ora salvato su questo dispositivo.",
  },
  stepper: {
    howMany: "Quante",
    invalidRange: "Inserisci un numero intero tra {min} e {max}.",
    typeInstead: "Digita invece un numero",
  },
  batchChoice: {
    whichPlants: "Quali piante?",
  },
  germinate: {
    title: "Germinato",
    prompt:
      "Quante sono spuntate? Contale o dai una stima. Rimarrà il numero del vassoio finché non verranno contate.",
    useGuess:
      "Usa circa {estimate}: semine precedenti hanno dato {perGram} per grammo",
    roughCheckbox:
      "È solo una stima approssimativa: chiedi quante sono al momento del ripicchettaggio",
    saveNumber: "Salva questo numero",
    notSureYet: "Non sono ancora sicuro",
    doneWithCount: "{code} germinato: {count} {plant} spuntate",
    doneWithRoughCount: "{code} germinato: circa {count} {plant} spuntate",
    doneWithoutCount: "{code} germinato",
  },
  lose: {
    title: "Perse",
    uncountedPrompt:
      "Nessuno ha ancora contato queste piante. Sono andate perse tutte o solo alcune?",
    allOfThem: "Tutte",
    someOfThem: "Alcune",
    chooseAllOrSome: "Scegli tutte o alcune, poi il motivo.",
    howMany: "Quante sono andate perse?",
    howManyLabel: "Quante sono andate perse",
    overMax:
      "Qui ce ne sono solo {max}. Inserisci un numero da 1 a {max}, oppure conta il vassoio.",
    why: "Scegli il motivo. La perdita viene registrata subito.",
    plantHealthHint:
      "Se un parassita o una malattia sembra insolito o potrebbe essere da segnalare all'APHA, registralo invece in Sanità vegetale, così le piante vengono bloccate e il titolare avvisato.",
    openPlantHealthInstead: "Apri invece Sanità vegetale",
    doneAll: "Perse tutte le {plant} ({reason}).{note}",
    doneSome: "Perse alcune {plant} ({reason}).{note}",
    doneCount: "Perse {count} {plant} ({reason}).{note}",
  },
  move: {
    title: "Sposta",
    confirmInspectorFirst:
      "Conferma l'istruzione dell'ispettore APHA: chi l'ha data, quando e che cosa ha chiesto di fare.",
    holdLead: "Blocco fitosanitario:",
    holdNotice:
      "{lead} sposta le piante bloccate solo se un ispettore APHA lo ha indicato, per esempio in una zona di isolamento.",
    inspectorOrderedCheckbox:
      "L'ispettore fitosanitario ci ha detto di spostare queste piante.",
    inspectorNameLabel: "Nome dell'ispettore",
    inspectorNamePlaceholder: "es. ispettore Jones",
    inspectorDateLabel: "Data dell'istruzione",
    inspectorNoteLabel: "Che cosa ha indicato",
    inspectorNotePlaceholder: "es. sposta nella campata di isolamento",
    scanLabel: "Scansiona l'etichetta dello spazio",
    placeCodePlaceholder: "Codice spazio",
    moveHereButton: "Sposta qui",
    placesLoadFailed:
      "Non è stato possibile caricare gli spazi. Riprova tra un momento.",
    placesFromDevice:
      "Non è stato possibile aggiornare gli spazi, quindi vedi gli ultimi salvati su questo dispositivo.",
    inspectorPendingHint:
      "Spunta la casella qui sopra e inserisci nome dell'ispettore, data e istruzione prima di spostare queste piante.",
    useCamera: "Usa fotocamera",
    orChoose: "Oppure scegli:",
    notAPlace: "Questa non è l'etichetta di uno spazio.",
    done: "Spostato {code} in {place}",
  },
  moveMany: {
    heading: "Sposta vassoi",
    placesLoadFailed:
      "Non è stato possibile caricare gli spazi. Riprova tra un momento.",
    loadingPlaces: "Caricamento degli spazi…",
    noPlacesOwner:
      "Non hai ancora aggiunto spazi per i vassoi. Aggiungi prima una serra, un bancale o un'aiuola in Spazi, poi torna a spostare i vassoi.",
    noPlacesStaff:
      "Non ci sono ancora spazi per i vassoi. Chiedi al titolare di aggiungere prima una serra, un bancale o un'aiuola in Spazi.",
    fromDeviceNotice:
      "Hortiplanner non è raggiungibile, quindi vedi gli spazi salvati su questo dispositivo.",
    goingTo: "Destinazione",
    choosePlaceholder: "Scegli o scansiona l'etichetta dello spazio…",
    scanEachTray: "Scansiona ogni vassoio diretto a {place}",
    scanPlaceOrTray: "Scansiona l'etichetta di uno spazio o di un vassoio",
    trayOrPlacePlaceholder: "Codice vassoio o spazio",
    scanLabel: "Scansiona un'etichetta",
    moveIt: "Sposta",
    choosePlaceFirst: "Scegli o scansiona prima la destinazione.",
    couldntCheck:
      "Non è stato possibile controllare {label}. Riprova tra un momento.",
    noTrayLabel:
      "Non c'è nessun vassoio con il codice {code}. Il codice è sull'etichetta ed è simile a C000015.",
    alreadyAt: "{code} è già in {place}.",
    movedToSummary: {
      one: "Spostato {count} vassoio in {place}",
      other: "Spostati {count} vassoi in {place}",
    },
    movedSummary: {
      one: "Spostato {count} vassoio",
      other: "Spostati {count} vassoi",
    },
    movedCountToSentence: {
      one: "1 vassoio spostato in {place}.",
      other: "{count} vassoi spostati in {place}.",
    },
    movedCountSentence: {
      one: "1 vassoio spostato.",
      other: "{count} vassoi spostati.",
    },
    queuedItem: "Verso {place} · salvato su questo dispositivo per ora",
    movedItem: "Spostato in {place}",
    undoDescription: "Annullamento dello spostamento di {code} in {place}",
    undidMove: "Annullato lo spostamento di {code} in {place}.",
    finishedMoving: "Fine spostamenti",
  },
  count: {
    title: "Conta",
    uncountedMeasured:
      "Sono stati seminati {measure} e nessuno ha ancora contato cos'è nato. Quante sono ora?",
    uncountedUnknown: "Nessuno le ha ancora contate. Quante ce ne sono ora?",
    howMany: "Quante sono?",
    enterHowManyHint:
      'Inserisci quante sono. Se non è nato nulla, usa Perse e "Tutte".',
    done: "Contate {count} {plant}",
  },
  note: {
    title: "Nota",
    fieldLabel: "Nota",
    privacyHint:
      "Le note vengono conservate in modo permanente. Non inserire nomi né recapiti di persone.",
    done: "Nota aggiunta a {code}",
  },
  treat: {
    title: "Trattato",
    onlyBeforeHoldError:
      "Qui si possono registrare solo i trattamenti fatti prima dell'inizio del blocco fitosanitario.",
    onlyBeforeHoldStatus:
      "Qui si possono salvare solo i trattamenti fatti prima dell'inizio del blocco fitosanitario.",
    confirmInspectorError:
      "Conferma l'istruzione dell'ispettore APHA, oppure cambia la data per registrare un trattamento fatto prima del blocco.",
    staffHoldNotice:
      "{lead} qui si possono aggiungere solo i trattamenti fatti prima dell'inizio del blocco. Chiedi al titolare di registrare un trattamento ordinato da un ispettore APHA.",
    whenAppliedLabel: "Quando è stato fatto questo trattamento?",
    heldOnStartDay:
      "Questo vassoio è stato messo in blocco fitosanitario il giorno stesso in cui è iniziato, quindi non si può registrare un trattamento precedente.",
    datedBeforeHoldOk:
      "Questo trattamento è precedente all'inizio del blocco fitosanitario, quindi si può registrare normalmente.",
    ownerHoldNotice:
      "{lead} tratta le piante bloccate solo se un ispettore APHA lo ha indicato. Per annotare un trattamento fatto prima del blocco, cambia la data qui sotto.",
    inspectorOrderedCheckbox:
      "L'ispettore fitosanitario ci ha detto di fare questo trattamento.",
    inspectorNotePlaceholder: "es. irrorazione su avviso APHA",
    inspectorPendingHint:
      "Spunta la casella qui sopra e inserisci nome dell'ispettore, data e istruzione prima di salvare questo trattamento.",
    productLabel: "Prodotto",
    productsUsedAria: "Prodotti usati in precedenza",
    mappNumberLabel: "Numero MAPP (facoltativo)",
    mappNumberPlaceholder: "es. MAPP 19999",
    doseLabel: "Dose",
    dosesUsedAria: "Dosi usate in precedenza",
    areaLabel: "Superficie trattata",
    plantsRecordedAutomatically:
      "Le piante di questo vassoio vengono registrate in automatico.",
    areasUsedAria: "Aree usate in precedenza",
    done: "Trattato {code} con {product}",
  },
  sell: {
    title: "Venduto",
    noneForSale: "Nessun lotto in questo contenitore è segnato in vendita.",
    notCountedPrompt:
      "Questo vassoio non è ancora stato contato; contalo prima di registrare una vendita.",
    countThisTray: "Conta questo vassoio",
    howManySold: "Quante sono state vendute da questo vassoio?",
    priceEachLabel: "Prezzo unitario (£)",
    priceProblem: "Inserisci il prezzo in sterline e penny, ad esempio 4.50.",
    noPotSizeHelp:
      "Questo vassoio non ha una misura di vaso, quindi nessun prezzo dal catalogo piante. Inserisci a quanto è stata venduta ciascuna o lascia vuoto se non lo sai.",
    offlinePriceHelp:
      "Non è stato possibile leggere l'elenco delle piante. Scrivi a quanto è stata venduta ciascuna, o lascia vuoto se non lo sai.",
    noListedPriceHelp:
      "Non c'è un prezzo nel catalogo piante per questa misura di vaso. Inserisci il prezzo unitario o lascia vuoto se non lo sai.",
    listedPriceHelp:
      "Questo è il prezzo in catalogo per {potSize}. Cambialo se sono state vendute a un prezzo diverso.",
    whoBoughtLegend: "Chi le ha comprate?",
    buyerGarden: "Chi compra di persona per il proprio giardino",
    buyerBusiness: "Un'azienda, o un ordine online, per telefono o per posta",
    businessPassportNote:
      "Le piante vendute a un paesaggista, giardiniere, negozio, comune o ente benefico, oppure ordinate online, per telefono o per posta, hanno bisogno di un passaporto delle piante britannico prima di partire, anche se le consegni tu.",
    ownerMoneyNote:
      "Questo scarica le piante dal vassoio. Il totale di cassa della giornata va comunque inserito in Finanze.",
    continueToPassportButton: "Continua con il passaporto delle piante",
    recordSaleButton: "Registra la vendita",
    waitingDescription: "Vendute {what} da {code}",
    done: "Registrata vendita di {what}.{note}",
  },
  plantHealth: {
    title: "Controllo fitosanitario",
    theOwner: "il titolare",
    callSheetTray: "Vassoio: {tray}",
    callSheetPlants: "Piante: {plants}",
    callSheetEmpty: "Vuoto",
    callSheetFindings: "Che cosa si è visto: {findings}",
    callSheetRelated: "Vassoi collegati in blocco: {trays}",
    callSheetOnward: "Piante già inviate a: {recipients}",
    callSheetRecipientItem: "{recipient} ({quantity} il {day}, {reference})",
    aphaWhoRequired: "Inserisci chi ha contattato l'APHA.",
    aphaSaved:
      "I dati della segnalazione all'APHA sono salvati. Il blocco resta finché non viene tolto.",
    aphaAlreadySaved:
      "Questa segnalazione era già salvata, senza le tue ultime modifiche. Per aggiungerle, registra un altro aggiornamento.",
    aphaHoldChanged:
      "Il blocco di questo vassoio è cambiato. Torna indietro e controlla il vassoio prima di registrare la chiamata all'APHA.",
    aphaSaveFailed:
      "Non è stato possibile salvare la segnalazione all'APHA. Controlla la data e chi ha chiamato.",
    mistakeFindingsRequired:
      "Spiega perché questo blocco è stato registrato per errore.",
    holdStepsHeading: "Passaggi del blocco fitosanitario",
    heldBecauseOrigin:
      "Questo vassoio è bloccato per un problema sospetto registrato su {code}.",
    openTrayButton: "Apri {code}",
    step1Heading: "1. Tieni separate queste piante",
    step1Body:
      "Tieni isolate le piante. Non spostarle, venderle, rinvasarle o trattarle, a meno che un ispettore APHA non lo indichi.",
    whatWasSeenLabel: "Che cosa si è visto:",
    relatedTraysHeading: "Vassoi bloccati insieme ({count}):",
    holdStartedHere: " (il blocco è iniziato qui)",
    alreadySentHeading: "Già inviato a clienti da questi lotti:",
    onwardRecipientLine: {
      one: "{day} · {recipient} · 1 pianta ({reference})",
      other: "{day} · {recipient} · {count} piante ({reference})",
    },
    billedTo: "Fatturato a {name}.",
    step2Heading: "2. Avvisa {owner}",
    step2OwnerBody:
      "Assicurati che tutti nel vivaio sappiano che questi vassoi sono bloccati e non vanno spostati, rinvasati, trattati o venduti.",
    step2StaffBody:
      "Avvisa subito {owner}, per controllare le piante, chiamare l'APHA e seguire le istruzioni dell'ispettore.",
    step3Heading: "3. Segnala all'APHA",
    step3Body:
      "Chiama subito il servizio fitosanitario dell'APHA al {phone} (Inghilterra e Galles) se sospetti un parassita o una malattia soggetti a denuncia.",
    aphaGuidanceShort: "Guida APHA alla segnalazione",
    callNotesCopied: "Appunti per la chiamata copiati",
    copyCallNotes: "Copia appunti per la chiamata",
    printButton: "Stampa",
    aphaReportedLead: "Segnalato all'APHA",
    aphaReported: "{lead} il {day} da {by}.",
    aphaReportedWithRef: "{lead} il {day} da {by}. Riferimento: {reference}.",
    noAphaReportYet:
      "Per questo blocco non è ancora registrata nessuna chiamata all'APHA.",
    recordAnotherAphaUpdate: "Registra un altro aggiornamento dell'APHA",
    recordAphaContacted: "Registra che l'APHA è stata contattata",
    aphaFormHeading: "Registra la segnalazione all'APHA",
    aphaWhoLabel: "Chi ha contattato l'APHA",
    aphaWhoPlaceholder: "es. Sam Fielding",
    aphaDateLabel: "Data della segnalazione",
    aphaReferenceLabel: "Riferimento APHA (facoltativo)",
    aphaReferencePlaceholder: "Riferimento del caso o della chiamata",
    aphaNotesLabel: "Che cosa ha detto l'APHA (facoltativo)",
    saveAphaReportButton: "Salva la segnalazione all'APHA",
    step4Heading: "4. Che cosa ha detto l'ispettore",
    step4OwnerOrigin:
      'Usa il modulo qui sotto quando l\'ispettore ha tolto il blocco, o per indicare che è stato registrato per errore. Se durante il blocco l\'ispettore ti dice di spostare o trattare queste piante, apri "Sposta" o "Trattato" su questo vassoio.',
    step4FromOrigin: "Solo il titolare può togliere questo blocco, da {code}.",
    step4Staff:
      "Solo {owner} può terminare questo blocco, quando l'APHA ha liberato le piante o confermato un errore.",
    whatFoundLegend: "Cosa hai riscontrato?",
    clearOption: "Non ho riscontrato problemi fitosanitari.",
    minorOption:
      "Ho riscontrato un problema lieve, come afidi o oidio, che non va segnalato.",
    suspectedOption:
      "Sospetto un parassita o una malattia soggetta a segnalazione obbligatoria.",
    releasedOption: "L'ispettore fitosanitario ha revocato il blocco.",
    mistakeOption:
      "Questo blocco è stato registrato per errore (falso allarme).",
    suspectedGuidance:
      "Tieni isolate le piante. Non spostarle, venderle o trattarle senza istruzioni dell'APHA. Segnala subito ciò che hai trovato all'APHA al numero 0300 1000 313.",
    suspectedNoticeStaff:
      "Tieni isolate le piante. Non spostarle, venderle o trattarle. Avvisa subito {owner}, per controllare le piante e segnalarle all'APHA allo 0300 1000 313.",
    mistakeCaution:
      "Usalo solo se il blocco è partito per errore, per esempio sul vassoio sbagliato o per un danno evidente da gelo o vento. La tua spiegazione resta per sempre nel registro fitosanitario.",
    aphaGuidanceLink: "Vai alla guida di segnalazione APHA",
    holdStaysNotice:
      "Il blocco resta attivo finché l'ispettore non lo revoca e il titolare non registra la revoca.",
    mistakeLabel: "Perché questo blocco è stato registrato per errore?",
    clearedPrompt: "Chi ha revocato il blocco e cosa ha indicato?",
    sawPrompt: "Cosa hai osservato?",
    saveHold: "Salva e metti le piante in blocco",
    submitMistake: "Termina il blocco registrato per errore",
    saveClearance: "Salva la revoca",
    saveExamination: "Salva il controllo",
    findingsRequired:
      "Scrivi cosa hai riscontrato o chi ha revocato il blocco.",
    savedSuspected:
      "L'esame è salvato e le piante sono bloccate. Segnalalo all'APHA al numero 0300 1000 313.",
    savedSuspectedStaff:
      "Il controllo è salvato e le piante sono bloccate. Avvisa subito {owner}.",
    savedMinor: "Il controllo e il problema annotato sono stati salvati.",
    savedMistake:
      "Il blocco registrato per errore è terminato. Il motivo resta nel registro fitosanitario.",
    savedReleased:
      "Il via libera è salvato e il blocco di questo vassoio è terminato.",
    savedClear: "Il controllo è stato salvato.",
    holdChanged:
      "Il blocco su questo vassoio è cambiato. Torna indietro e controlla l'ultimo esame prima di revocarlo.",
    saveFailed:
      "Non è stato possibile salvare l'esame. Controlla le note e riprova.",
    offline:
      "Non c'è connessione. Tieni aperta questa pagina e riprova quando c'è campo.",
  },
  passportCard: {
    missing: "mancante",
    botanicalName: "Nome botanico",
    traceabilityCode: "Codice di tracciabilità",
    origin: "Origine",
    legend:
      "A è il nome botanico, B il nostro numero di registrazione, C il nostro codice lotto e D il paese in cui le piante sono state coltivate. E resta vuoto.",
  },
  production: {
    heading: "Vassoi e azioni multiple",
    treatmentHeading: "Registra un trattamento",
    loadingTrays: "Caricamento di vassoi e lavori di gruppo…",
    loadFailed:
      "Non è stato possibile caricare ciò che sta crescendo. Riprova tra un momento.",
    backToProduction: "Torna a Produzione",
    backToRecordWork: "Torna a Registra lavoro",
    backToPlace: "Torna a {place}",
    thePlace: "lo spazio",
    startNewBatch: "Inizia un nuovo lotto",
    stopChoosing: "Termina selezione",
    chooseSeveral: "Seleziona più vassoi",
    chooseAllShown: "Seleziona tutti i {count} mostrati",
    undoWorkOn: "Annulla il lavoro su {code}",
    undidBulkAll: {
      one: "Il lavoro è stato annullato.",
      other: "Il lavoro è stato annullato su tutti e {count} i vassoi.",
    },
    someCouldntUndo: "Non è stato possibile annullarne alcuni.",
    undoLeftSummary: {
      one: "{reason} Resta 1 vassoio da annullare.",
      other: "{reason} Restano {count} vassoi da annullare.",
    },
    undidBulkPartial: {
      one: "Lavoro annullato su 1 vassoio.",
      other: "Lavoro annullato su {count} vassoi.",
    },
    undoBulkButton: {
      one: "Annulla",
      other: "Annulla su tutti e {count} i vassoi",
    },
    placesLoadProblem:
      "Impossibile caricare gli spazi, quindi l'elenco per lo spazio scelto potrebbe essere incompleto. Riprova.",
    unavailablePlace:
      "Quello spazio non è più in uso, quindi vengono mostrati tutti gli spazi.",
    treatmentHint:
      "Scansiona l'etichetta di un vassoio o di un bancale, scegli un bancale qui sotto oppure seleziona i vassoi dall'elenco, poi indica che cosa hai usato.",
    treatmentScanLabel: "Scansiona l'etichetta di un vassoio o bancale",
    treatmentScanPlaceholder: "Codice vassoio o spazio",
    treatmentScanAdd: "Aggiungi alla selezione",
    treatmentByPlaceHeading: "Oppure scegli per bancale o spazio",
    treatmentPlaceChip: "{place} ({count})",
    treatmentShowAllPlaces: "Mostra tutti i {count} spazi",
    treatmentShowFewerPlaces: "Mostra meno spazi",
    treatmentAddedTray: "Aggiunto {code}.",
    treatmentTrayAlreadyChosen: "{code} è già selezionato.",
    treatmentTrayNotFound: "Nessun vassoio attivo ha l'etichetta {code}.",
    treatmentAddedPlace: {
      one: "Aggiunto 1 vassoio in {place}.",
      other: "Aggiunti {count} vassoi in {place}.",
    },
    treatmentPlaceAlreadyChosen: {
      one: "Il vassoio in {place} è già selezionato.",
      other: "Tutti i {count} vassoi in {place} sono già selezionati.",
    },
    treatmentPlaceEmpty: "Non ci sono vassoi attivi in {place}.",
    treatmentPlaceNotFound: "Nessuno spazio ha l'etichetta {code}.",
    choosingHint:
      "Tocca o fai clic sui vassoi per selezionarli, poi scegli sotto cosa fare con tutti.",
    findTrayLabel: "Trova un vassoio",
    findTrayPlaceholder: "Pianta, etichetta…",
    orderTraysLabel: "Ordina i vassoi",
    sortOldest: "Da più tempo nella fase",
    sortNewest: "Da meno tempo nella fase",
    sortPlant: "Pianta dalla A alla Z",
    sortMost: "Più piante",
    traysNoun: "vassoi",
    stageGroupAria: "Fase",
    allStages: "Tutte",
    findLabel: "Trova",
    findPlaceholder: "Pianta, etichetta…",
    placeLabel: "Spazio",
    allPlaces: "Tutti gli spazi",
    here: "Qui",
    supplierLabel: "Fornitore",
    allSuppliers: "Tutti i fornitori",
    purposeLabel: "Destinazione",
    allPurposes: "Ogni uso",
    emptyNothingGrowing:
      "Non sta ancora crescendo nulla. Avvia un nuovo lotto per vederlo qui.",
    emptyNoMatch: "Nessuna corrispondenza.",
    tableCaption: "Tutto ciò che è in coltivazione",
    columns: {
      label: "Etichetta",
      plant: "Pianta",
      plants: "Piante",
      stage: "Fase",
      purpose: "Destinazione",
      days: "Giorni",
      place: "Spazio",
      pot: "Vaso",
      supplier: "Fornitore",
    },
  },
  photos: {
    kinds: {
      Growing: "Le piante",
      Packet: "Bustina di semi",
      Label: "Etichetta",
      Packaging: "Imballaggio",
    },
    day: "Giorno {day}",
    photoFallback: "Foto",
    thisBatch: "questo lotto",
    loadFailed: "Non è stato possibile caricare le foto di questo lotto.",
    signedOutSave:
      "La tua sessione è chiusa. Accedi di nuovo per riprovare a salvare la foto.",
    smallerFile: "Scegli una foto JPEG, PNG o WebP più piccola.",
    saveOfflineKeepOpen:
      "Non è stato possibile salvare la foto. Tieni aperto Hortiplanner e riprova quando c'è campo.",
    saveRetry: "Non è stato possibile salvare la foto. Riprova.",
    readFailed:
      "Non è stato possibile leggere la foto. Scattala di nuovo o scegline una in JPEG, PNG o WebP.",
    discardPhoto: "Scarta la foto",
    stripAria: "Foto di questo lotto",
    dialogAria: "Foto",
    addLegend: "Aggiungi una foto",
    saving: "Salvataggio foto…",
    saveFailed: "Non è stato possibile salvare quella foto.",
    saveOffline:
      "Non è stato possibile salvare quella foto. Controlla la connessione.",
    removeConfirm: "Rimuovere questa foto? Non può essere ripristinata.",
    removeButton: "Rimuovi questa foto",
    removeFailed: "Non è stato possibile rimuovere quella foto.",
    removeOffline:
      "Non è stato possibile rimuovere quella foto. Controlla la connessione.",
    pending: {
      Growing: "Questa foto delle piante non è ancora salvata.",
      Packet: "Questa foto della bustina di semi non è ancora salvata.",
      Label: "Questa foto dell'etichetta non è ancora salvata.",
      Packaging: "Questa foto dell'imballaggio non è ancora salvata.",
    },
  },
} as const;
