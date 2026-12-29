export const home = {
  greeting: "Ciao, {name}",
  screenTitles: {
    home: "Registra lavoro",
    container: "Vassoio",
    start: "Nuovo lotto",
    healthCheck: "Controllo fitosanitario",
    camera: "Scansiona",
    settings: "Impostazioni",
    production: "Vassoi e azioni multiple",
    place: "Spazio",
    moveMany: "Sposta vassoi",
    labelSheets: "Etichette su A4",
    plants: "Piante",
    manage: "Gestisci",
    ask: "Chiedi a Hortiplanner",
    needs: "Da controllare",
  },
  crumbs: {
    recordWork: "Registra lavoro",
    production: "Produzione",
    scan: "Scansiona",
    needsALook: "Da controllare",
    plants: "Piante",
    ask: "Chiedi a Hortiplanner",
    settings: "Impostazioni",
  },
  topbar: {
    ask: "Chiedi a Hortiplanner",
    recordedWorkRegionAria: "Lavoro registrato",
  },
  banners: {
    backupsStopped:
      "I backup potrebbero essersi fermati. I dati del vivaio non sono protetti finché il problema non viene risolto.",
    backupsNeverReported:
      "Hortiplanner non ha mai ricevuto conferme dai backup. Controlla che i dati del vivaio vengano salvati.",
    seeBackups: "Vedi backup",
    sending: "Invio…",
    sendNow: "Invia ora",
    couldntBeSaved: "Impossibile salvare: {description}",
    forgetIt: "Scarta",
    othersWaiting: {
      one: "{count} operazione registrata da {name} è in attesa su questo dispositivo. Verrà inviata quando {name} accederà qui.",
      other:
        "{count} operazioni registrate da {name} sono in attesa su questo dispositivo. Verranno inviate quando {name} accederà qui.",
    },
    queueUpdateFailed:
      "Questo dispositivo non ha potuto aggiornare il lavoro in attesa. Controlla lo spazio disponibile e riprova.",
    queueKeepOpenFailed:
      "Questo dispositivo non ha potuto aggiornare il lavoro in attesa. Tieni aperto Hortiplanner e riprova.",
    noPlaceLabel: "Nessuno spazio ha l'etichetta {code}.",
    againPrefix: "Di nuovo: {description}",
    againWithLabel: "Di nuovo: {description}{dot} Etichetta: {code}",
    undonePrefix: "Annullato: {words}",
    trayNotUndone: "{code} non è stato annullato. {problem}",
    undoConfirm:
      'Vuoi tornare indietro su "{description}"? Tocca OK per confermare. Resta nello storico del vassoio segnato come annullato.',
  },
  signal: {
    noSignal: "Non c'è segnale.",
    cantReach:
      "Questo dispositivo non riesce a raggiungere Hortiplanner al momento.",
    carryOn:
      "Puoi continuare a registrare il lavoro sui vassoi. Viene salvato su questo dispositivo e inviato più tardi.",
    waiting: {
      one: "{count} operazione è in attesa di invio. Tieni aperto Hortiplanner e verrà inviata appena possibile.",
      other:
        "{count} operazioni sono in attesa di invio. Tieni aperto Hortiplanner e verranno inviate appena possibile.",
    },
    alertsNotChecked:
      "Avvisi e attività non si possono controllare al momento.",
    see: "Vedi cosa è in attesa",
    hide: "Nascondi cosa è in attesa",
    listAria: "Lavoro in attesa di invio",
  },
  gettingStartedDismissFailed:
    "L'elenco dei primi passi è stato nascosto su questo dispositivo, ma non è stato possibile salvarlo sul server.",
  readyNotice:
    "È tutto pronto. Quando succede qualcosa a un vassoio, scansiona la sua etichetta e tocca quello che è successo.",
  reloadButton: "Ricarica",
  laterButton: "Più tardi",
  waitingBlockedAll: {
    one: '1 registrazione aspetta dietro a un lavoro che non è stato possibile salvare. Usa "Riprova" o "Ignora" qui sotto per farla partire.',
    other:
      '{count} registrazioni aspettano dietro a un lavoro che non è stato possibile salvare. Usa "Riprova" o "Ignora" qui sotto per farle partire.',
  },
  waitingBlockedSome: {
    one: '1 registrazione aspetta di essere inviata ({blocked} dietro al lavoro qui sotto che non è stato possibile salvare). Tieni aperto Hortiplanner quando torna il segnale e usa "Riprova" o "Ignora" qui sotto per quello che non è stato salvato.',
    other:
      '{count} registrazioni aspettano di essere inviate ({blocked} dietro al lavoro qui sotto che non è stato possibile salvare). Tieni aperto Hortiplanner quando torna il segnale e usa "Riprova" o "Ignora" qui sotto per quello che non è stato salvato.',
  },
  unsavedPhotosOneTray: {
    one: "1 foto non è ancora stata salvata. Tieni aperto Hortiplanner e torna al suo vassoio quando hai segnale per riprovare.",
    other:
      "{count} foto non sono ancora state salvate. Tieni aperto Hortiplanner e torna al loro vassoio quando hai segnale per riprovare.",
  },
  unsavedPhotosMultiTrays: {
    one: "1 foto non è ancora stata salvata. Tieni aperto Hortiplanner e torna al suo vassoio quando hai segnale per riprovare.",
    other:
      "{count} foto non sono ancora state salvate. Tieni aperto Hortiplanner e torna ai loro vassoi quando hai segnale per riprovare.",
  },
  otherWaitingNamed: {
    one: "1 registrazione di {name} aspetta su questo dispositivo. Partirà quando {name} accede da qui.",
    other:
      "{count} registrazioni di {name} aspettano su questo dispositivo. Partiranno quando {name} accede da qui.",
  },
  otherWaitingAnonymous: {
    one: "1 registrazione precedente aspetta su questo dispositivo. Partirà quando accede da qui chi l'ha fatta.",
    other:
      "{count} registrazioni precedenti aspettano su questo dispositivo. Partiranno quando accede da qui chi le ha fatte.",
  },
  signOutWaitingWorkSentence: {
    one: "1 tua registrazione aspetta ancora di essere inviata e partirà al prossimo accesso su questo dispositivo.",
    other:
      "{count} tue registrazioni aspettano ancora di essere inviate e partiranno al prossimo accesso su questo dispositivo.",
  },
  signOutWaitingPhotosSentence: {
    one: "Se esci, 1 foto non salvata su questo dispositivo andrà persa.",
    other:
      "Se esci, {count} foto non salvate su questo dispositivo andranno perse.",
  },
  signOutWaitingBoth: "{waiting} {photos} Uscire lo stesso?",
  signOutWaitingOnlyWork: {
    one: "1 tua registrazione aspetta ancora di essere inviata e partirà al prossimo accesso su questo dispositivo. Uscire lo stesso?",
    other:
      "{count} tue registrazioni aspettano ancora di essere inviate e partiranno al prossimo accesso su questo dispositivo. Uscire lo stesso?",
  },
  signOutWaitingOnlyPhotos: {
    one: "Se esci, 1 foto non salvata su questo dispositivo andrà persa. Uscire lo stesso?",
    other:
      "Se esci, {count} foto non salvate su questo dispositivo andranno perse. Uscire lo stesso?",
  },
  signOutEverywhereBoth:
    "Uscire da questo dispositivo e da tutti gli altri telefoni e computer in cui hai effettuato l'accesso? {waiting} {photos}",
  signOutEverywhereWork: {
    one: "Uscire da questo dispositivo e da tutti gli altri telefoni e computer in cui hai effettuato l'accesso? 1 tua registrazione aspetta ancora di essere inviata e partirà al prossimo accesso su questo dispositivo.",
    other:
      "Uscire da questo dispositivo e da tutti gli altri telefoni e computer in cui hai effettuato l'accesso? {count} tue registrazioni aspettano ancora di essere inviate e partiranno al prossimo accesso su questo dispositivo.",
  },
  signOutEverywherePhotos: {
    one: "Uscire da questo dispositivo e da tutti gli altri telefoni e computer in cui hai effettuato l'accesso? 1 foto non salvata su questo dispositivo andrà persa.",
    other:
      "Uscire da questo dispositivo e da tutti gli altri telefoni e computer in cui hai effettuato l'accesso? {count} foto non salvate su questo dispositivo andranno perse.",
  },
  signOutEverywhereFailed:
    "Non è stato possibile uscire dagli altri dispositivi. Riprova.",
  done: {
    savedOnDevice: "{message}. Per ora salvato su questo dispositivo.",
    seeTraysAt: "Vedi i vassoi in {place}",
    undoQueuedFor:
      "Annullamento per ora salvato su questo dispositivo: {words}",
  },
  lookup: {
    heading: "Trova un vassoio o uno spazio",
    useCamera: "Usa la fotocamera",
    codeLabel: "Scansiona un'etichetta o digita il codice",
    codePlaceholderShort: "C000012",
    codePlaceholderLong: "Codice vassoio o spazio",
    codeEmptyAlert:
      "Il campo è vuoto. Scansiona un'etichetta oppure digita il codice stampato, come C000012 per un vassoio o P0003 per uno spazio.",
    openLabelButton: "Apri questa etichetta",
    findTrayLabel: "Niente etichetta? Trova un vassoio",
    findTrayPlaceholder: "Pianta, spazio o codice",
    findTrayEmpty:
      "Non c'è nessun vassoio così. Prova con il nome della pianta o premi la lente in alto.",
    fromDeviceNotice:
      "Non è stato possibile caricare gli ultimi vassoi, quindi la ricerca riguarda quelli salvati per ultimi su questo dispositivo.",
    traysFoundAria: "Vassoi trovati",
    emptyContainer: "Vuoto",
    noPlaceRecorded: "Nessuno spazio registrato",
    showingFirst:
      "Mostrati i primi {shown} di {total}. Scrivi di più per restringere.",
  },
  startSomethingNew: {
    heading: "Inizia qualcosa di nuovo",
    printLabelsA4: "Stampa etichette su A4",
    printLabelsA4Hint:
      "Stampa etichette per vassoi, spazi o piante su fogli adesivi.",
  },
  recent: {
    heading: "Recenti",
    doItAgain: "Ripeti",
    showFewer: "Mostra meno voci",
    showAll: "Mostra tutto il lavoro recente",
    showMore: "Mostra altro lavoro recente",
    loadMore: "Carica altro lavoro recente",
    loadMoreFailed:
      "Non è stato possibile caricare il lavoro precedente. Riprova tra un momento.",
    olderWorkHint: "Trovi il lavoro precedente nella cronologia del vassoio.",
    undoAll: "Annulla tutte e {count}",
    hideTrays: "Nascondi vassoi",
    showTrays: {
      one: "Mostra 1 vassoio",
      other: "Mostra {count} vassoi",
    },
    confirmUndoGroup:
      'Vuoi tornare indietro su "{summary}"? Tocca OK per confermare. Ogni registrazione resta nella cronologia del suo vassoio, segnata come annullata.',
    empty:
      "Non è ancora stato registrato nulla. Scansiona un'etichetta, trova un vassoio o avvia un nuovo lotto.",
    printLabel: "Stampa etichetta",
    printLabelCode: "Stampa etichetta {code}",
  },
  benchBar: {
    regionAria: "Fasi del vivaio",
    numbersFrom: "Questi numeri sono stati aggiornati {when}.",
    numbersNotKnown: "Questi numeri non si possono mostrare al momento.",
    buying: "Acquisti",
    seedStore: "Deposito semi",
    growing: "Coltivazione",
    ready: "Pronto",
    plantLinesWaiting: {
      one: "riga di piante in attesa",
      other: "righe di piante in attesa",
    },
    invoicesLogged: {
      one: "fattura registrata",
      other: "fatture registrate",
    },
    packetsToCheck: {
      one: "{count} bustina · {uncertain} da controllare",
      other: "{count} bustine · {uncertain} da controllare",
    },
    packetsReadyToSow: {
      one: "bustina pronta da seminare",
      other: "bustine pronte da seminare",
    },
    traysGrowing: {
      one: "vassoio in crescita",
      other: "vassoi in crescita",
    },
    traysReadyToSell: {
      one: "vassoio pronto per la vendita",
      other: "vassoi pronti per la vendita",
    },
  },
  jobsDue: {
    needsAttention: "Da sistemare prima",
    needsALook: "Da controllare",
    goTo: "Vai a {place}",
    alertsRefreshFailed:
      "Impossibile aggiornare gli avvisi. Apri la campanella per riprovare.",
    jobsRefreshFailed:
      "Impossibile aggiornare le attività. Controlla la connessione e riprova.",
    jobDoneStatus: "{title} è completata.",
    markDoneFailed: "Impossibile segnarla come completata.",
    markDoneOffline: "Serve segnale per segnare un'attività come completata.",
    undoTooLate:
      "Non è più possibile annullare: un'attività può essere annullata solo entro un quarto d'ora.",
    undoOffline: "Serve segnale per annullare.",
    heading: "Attività in scadenza",
    noneDueToday: "Nessuna attività prevista per oggi.",
    daysLate: {
      one: "{count} giorno di ritardo",
      other: "{count} giorni di ritardo",
    },
    dueToday: "Prevista oggi",
    lastDone: "ultima volta {day}",
    lastDoneBy: "ultima volta {day} da {by}",
    showFewerJobs: "Mostra meno attività",
    showAllJobsDue: {
      one: "Mostra l'attività da fare ({count})",
      other: "Mostra tutte le {count} attività da fare",
    },
    seeAllJobs: "Vedi tutte le attività",
    todayHeading: "Oggi",
    upToDate: "Sei in pari. Qui non c'è nulla in attesa.",
    upToDateStaff: "Oggi non ci sono attività in scadenza.",
  },
  needs: {
    heading: "Da controllare",
    viewAria: "Vista Da controllare",
    alertsTab: "Avvisi",
    missingDetailsTab: "Dati mancanti",
    checkFailed:
      "Impossibile verificare questo elenco adesso. Riprova tra un minuto.",
    offlineCheckedAt:
      "Questo elenco è stato controllato l'ultima volta alle {checked}, e non c'è segnale per ricontrollarlo.",
    offlineNeedsSignal: "Questo elenco richiede connessione.",
    needsAttention: "Da sistemare prima",
    housekeeping: "Manutenzione",
    nothingNeedsALook: "Non c'è nulla da controllare al momento.",
    nothingNeedsALookStaff:
      "Al momento non ci sono promemoria per te. Quelli su salute delle piante e documenti vanno al titolare.",
    openMissingDetails: "Apri Dati mancanti ({count})",
    placeNames: {
      record: "Registra lavoro",
      data: "Dati e backup",
      nursery: "Dati del vivaio",
      register: "Registro fitosanitario",
      plants: "Piante",
      climate: "Clima",
      invoices: "Fatture clienti",
      production: "Produzione",
      "seed-stock": "Deposito semi",
      jobs: "Attività",
      costs: "Costi da inserire",
      resolve: "Dati mancanti",
    },
    kickers: {
      syncIssue: "Problema di sincronizzazione",
      backups: "Backup",
      plantHealth: "Sanità vegetale",
      passports: "Passaporti",
      seedStore: "Deposito semi",
      jobs: "Attività",
      traceability: "Provenienza",
      costs: "Costi",
      invoices: "Fatture clienti",
      production: "Produzione",
      climate: "Clima",
      other: "Altro",
    },
    actions: {
      reviewUnsaved: "Controlla lavoro non inviato",
      checkBackups: "Controlla backup",
      viewHeldTrays: "Vedi vassoi bloccati",
      openConsignments: "Apri spedizioni",
      updateNurseryDetails: "Aggiorna dati del vivaio",
      updateRenewalDate: "Aggiorna data di rinnovo",
      checkPlantHealth: "Controlla sanità vegetale",
      recordPassports: "Registra passaporti",
      addBotanicalNames: "Aggiungi nomi botanici",
      checkXylella: "Controlla ospiti Xylella",
      checkSeedStore: "Controlla deposito semi",
      viewLateJobs: "Vedi attività in ritardo",
      openRecordWork: "Apri Registra lavoro",
      linkSeedAndInvoices: "Indica la provenienza",
      fillInCosts: "Inserisci costi",
      viewOverdueInvoices: "Vedi le fatture clienti scadute",
      countSeedlings: "Conta piantine",
      reviewReadyTrays: "Controlla vassoi pronti",
      checkSeedPackets: "Controlla bustine di semi",
      openClimate: "Apri Clima",
    },
    refusedTitle: {
      one: "{count} operazione registrata non è stata salvata",
      other: "{count} operazioni registrate non sono state salvate",
    },
    refusedWhy: {
      one: "È ancora su questo dispositivo. Puoi riprovare a inviarla o ignorarla da Registra lavoro.",
      other:
        "Sono ancora su questo dispositivo. Puoi riprovare a inviarle o ignorarle da Registra lavoro.",
    },
    bellName: {
      zero: "Da controllare, nulla al momento",
      one: "Da controllare, {count} elemento",
      other: "Da controllare, {count} elementi",
    },
    announcementOne: "C'è una novità da controllare: {title}.",
    announcementMany: {
      one: "C'è {count} altra cosa da controllare.",
      other: "Ci sono altre {count} cose da controllare.",
    },
  },
  camera: {
    scanHeading: "Scansiona un'etichetta",
    fallbackHeading: "Trova un vassoio o uno spazio",
    stopCamera: "Ferma la fotocamera",
    unavailable: "La fotocamera non è disponibile",
    stillUnavailable: "La fotocamera continua a non essere disponibile",
    continuousUnavailable:
      "La fotocamera non è disponibile. Verifica che Hortiplanner abbia il permesso di usarla.",
    startingCamera: "Avvio fotocamera…",
    tryCameraAgain: "Riprova con la fotocamera",
    typeInstead: "Digita il codice",
    useTheCamera: "Usa la fotocamera",
    instructions:
      "Inquadra il codice quadrato sull'etichetta davanti alla fotocamera.",
    problems: {
      notAllowed:
        "Hortiplanner non ha il permesso di usare la fotocamera. Puoi digitare il codice o cercare il vassoio qui sotto. Per scansionare, consenti la fotocamera nelle impostazioni del browser e riprova.",
      notFound:
        "Non è stata trovata alcuna fotocamera su questo dispositivo. Puoi digitare il codice o cercare il vassoio qui sotto.",
      inUse:
        "La fotocamera non si è avviata; potrebbe essere in uso in un'altra app. Puoi digitare il codice o cercare il vassoio sotto, oppure chiudere l'altra app e riprovare.",
      generic:
        "La fotocamera non si è avviata. Puoi digitare il codice, cercare il vassoio sotto oppure riprovare.",
    },
  },
} as const;
