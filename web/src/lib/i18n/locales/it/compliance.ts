export const compliance = {
  countries: {
    grownInNetherlands: "Coltivato nei Paesi Bassi",
    grownIn: "Paese di coltivazione: {country}",
  },
  inspection: {
    overallReady: "I controlli di Hortiplanner sono a posto",
    thingsToLookAt: {
      one: "1 cosa da guardare",
      other: "{count} cose da guardare",
    },
    status: {
      pass: "Regolare",
      warn: "Meglio controllare",
      fail: "Serve un intervento",
    },
    basis: {
      law: "La legge",
      suggestion: "Il nostro consiglio",
      goodPractice: "Buona pratica",
    },
    where: {
      nursery: "Dati del vivaio",
      plants: "Piante",
      seedStock: "Deposito semi",
      lifecycles: "Produzione",
      purchases: "Fatture fornitori",
      consignments: "Spedizioni",
      register: "Esami",
      fallback: "Apri sezione",
    },
    deliveryKind: {
      test: "Email di prova",
      inspectionReadiness: "Lista di controllo per l'ispezione",
      alertDigest: "Riepilogo avvisi",
      plantHealthHold: "Avviso di blocco fitosanitario",
    },
    loadError:
      "Non è stato possibile verificare la preparazione all'ispezione. Riprova tra un minuto.",
    emailSettingsError:
      "Non è stato possibile caricare le impostazioni email. Riprova.",
    noEmails: "Inserisci l'email di almeno una persona del gruppo.",
    sendError:
      "Non è stato possibile inviare la lista di controllo. Controlla le impostazioni email e riprova.",
    sentNotice: "Lista di controllo inviata a {recipients} ({sentAt}).",
    heading: "Pronti per l'ispezione",
    helpTopic: "Pronti per l'ispezione APHA",
    emailChecklist: "Invia questa lista via email",
    composerHeading: "Invia la lista prima dell'ispezione",
    composerHelpTopic: "Invio della lista di controllo per l'ispezione",
    checkingMail: "Controllo delle impostazioni email…",
    mailDisabled:
      "L'invio di email è disattivato su questo server, quindi da qui non si possono inviare liste di controllo.",
    mailNotConfigured:
      "L'invio di email non è ancora configurato. Configura prima il server SMTP, così Hortiplanner può scrivere ai colleghi.",
    setUpEmail: "Configura l'email in Impostazioni",
    recipientName: "Nome del destinatario (facoltativo)",
    emailAddresses: "Indirizzi email",
    emailAddressesPlaceholder: "collega@example.com",
    teamEmailsAria: "Indirizzi email della squadra",
    personalNote: "Nota personale (facoltativo)",
    personalNotePlaceholder:
      "Sistema questi punti prima della visita dell'APHA, per favore.",
    includeOptional:
      "Includi le cose facoltative da sistemare (PDF delle fatture e saldi delle bustine mancanti)",
    previewSummary: "Anteprima di quello che sarà inviato",
    sendButton: "Invia lista di controllo",
    startHealthCheck: "Controlla sanità vegetale",
  },
  whereWeStand: {
    title: "A che punto siamo",
    loadError:
      "Non è stato possibile verificare a che punto siamo. Riprova tra un momento.",
    refresh: "Aggiorna",
    scopeNote: "Questi controlli valgono per i vivai in Inghilterra e Galles.",
    loading: "Controllo dei tuoi registri…",
    savedForYear: "Salvato per quest'anno.",
    declSaveError: "Non è stato possibile salvare in questo momento. Riprova.",
    authorised: "Autorizzato",
    nothingConfirmedYet: "Ancora niente di confermato",
    checkingMail: "Controllo delle impostazioni email…",
    sending: "Invio…",
    previewNeedsDoingLabel: "Da fare:",
    blockedMailDisabled: "L'email è disattivata su questo server.",
    blockedMailUnconfigured:
      "Configura l'invio di email in Impostazioni prima di inviare.",
    blockedInvalidEmail:
      "Correggi l'indirizzo email qui sopra prima di inviare.",
    blockedNoEmail: "Inserisci almeno un indirizzo email qui sopra.",
    heroClear:
      "Oggi non c'è da sbrigare nessuno degli obblighi di legge che controlliamo. Ultimo controllo: {time}.",
    heroActionSub:
      "Ultimo controllo: {time}. Sono obblighi di legge ricavati dai registri del vivaio. I promemoria di buona pratica sono a parte, più sotto.",
    heroClearSub:
      'Riguarda solo ciò che Hortiplanner vede nei tuoi registri e non è una consulenza legale. Vedi sotto "Cosa non controlliamo".',
    whyButton: "Perché?",
    readOfficialRule: "Leggi la regola ufficiale",
    comingUp: "In arrivo",
    nurseryDetails: "Dati del vivaio",
    openJobs: "Apri Lavori",
    goodPractice: "Buona pratica",
    nothingToLookAt: "Niente da guardare",
    toLookAtCount: "{count} da guardare",
    goodPracticeIntro:
      "Sono controlli utili e lavori di riordino, mai contati tra gli obblighi di legge qui sopra.",
    goodPracticeClear: "Tutti i controlli di buona pratica sono aggiornati.",
    whatYouToldUs: "Cosa ci hai detto",
    theNursery: "il vivaio",
    regMissing: "Non hai ancora registrato un numero di registrazione APHA.",
    authYesUntil:
      "Ci hai detto che l'APHA ti autorizza a emettere passaporti delle piante britannici fino al {day}.",
    authYesBare:
      "Ci hai detto che l'APHA ti autorizza a emettere passaporti delle piante britannici.",
    authNotConfirmed:
      "Non hai ancora confermato l'autorizzazione APHA a emettere passaporti delle piante britannici.",
    updateInNurseryDetails: "Aggiorna in Dati del vivaio",
    confirmedBadge: "Confermato",
    needsConfirmingBadge: "Da confermare",
    declConfirmedPlain: "Il {day} ci hai detto che è a posto.",
    declConfirmedBy: "Il {day} è stato indicato che è a posto ({by}).",
    declConfirmedNote: "Il {day} ci hai detto che è a posto: {note}",
    declConfirmedByNote:
      "Il {day} è stato indicato che è a posto ({by}): {note}",
    declNoteAria: "Nota per {title}",
    declNotePlaceholder: "Nota facoltativa (es. nome del contatto)",
    confirmAgain: "Conferma di nuovo",
    confirmForYear: "Conferma per quest'anno",
    pastGaps: "Mancanze passate",
    pastGapsIntro:
      "Le spedizioni partite senza passaporto delle piante restano qui per sempre, con quello che hai fatto.",
    pastGapHeading: "Spedizione {number} a {sentTo} (partita il {sentOn})",
    pastGapActionPlain: "Azione registrata il {date}: {note}",
    pastGapActionBy: "Azione registrata il {date} da {by}: {note}",
    whatWeDontCheck: "Cosa non controlliamo",
    whatWeDontCheckSummary: "Scozia, Irlanda del Nord, patentini, rifiuti…",
    whatWeDontCheckBody:
      "Hortiplanner controlla i registri fitosanitari e le fatture per Inghilterra e Galles (regole APHA e Defra, IVA britannica). Non copre Scozia (SASA), Irlanda del Nord (DAERA), esportazione di piante, importazioni dirette oltre al numero del certificato fitosanitario, registrazione come utilizzatore professionale di fitofarmaci, patentini per i trattamenti, stoccaggio di prodotti chimici, formulari dei rifiuti, licenze di prelievo dell'acqua, assicurazione di responsabilità del datore di lavoro, divieti sulle piante invasive, né dichiarazioni IVA o Making Tax Digital. Nulla in Hortiplanner è una consulenza legale.",
    externalRules: {
      scotland: "Salute delle piante in Scozia (SASA)",
      northernIreland: "Salute delle piante in Irlanda del Nord (DAERA)",
      pesticideUser:
        "Registrarsi come utilizzatore professionale di fitofarmaci (GOV.UK)",
      waste: "Gestione dei rifiuti aziendali e formulari (GOV.UK)",
      water: "Licenze di prelievo dell'acqua (GOV.UK)",
      insurance:
        "Assicurazione di responsabilità del datore di lavoro (GOV.UK)",
      invasive: "Piante invasive che non si possono vendere (GOV.UK)",
      alignment:
        "Allineamento fitosanitario UK/UE previsto per il 1° marzo 2028 (GOV.UK)",
    },
    inspectorButton: "C'è un ispettore",
    worryingButton: "Ho visto qualcosa di preoccupante",
    inspectorSectionAria: "Strumenti per un'ispezione APHA",
    inspectorIntro:
      "Apri qualsiasi registro chieda l'ispettore o stampa il piano per sospetti parassiti e malattie.",
    traceBatch: "Traccia un lotto",
    plantHealthRegister: "Registro fitosanitario",
    treatmentsList: "Elenco trattamenti",
    printPestPlan: "Stampa il piano per sospetto parassita",
    pestPlanHeading: "Piano per sospetto parassita o malattia",
    pestPlanNurseryLabel: "Vivaio:",
    pestPlanRegLabel: "Registrazione APHA:",
    notRecorded: "Non registrato",
    pestPlanStep1Lead: "Smetti di spostare e vendere le piante.",
    pestPlanStep1Body:
      "Metti subito il vassoio in blocco fitosanitario in Hortiplanner. Tieni isolati il vassoio e quelli collegati.",
    pestPlanStep2:
      "Non trattarle e non distruggerle senza istruzioni dell'APHA.",
    pestPlanStep3Lead: "Avvisa subito l'APHA",
    pestPlanStep4Lead:
      "Controlla dove sono le piante collegate e chi le ha ricevute",
    worryingSectionAria: "Sospetto parassita o malattia",
    activeHoldsHeading: "Blocchi fitosanitari attivi",
    openHoldSteps: "Apri i passaggi del blocco",
    aphaGuidance: "Guida APHA alla segnalazione",
    theLaw: "La legge",
    ourSuggestion: "Il nostro consiglio",
    theseEmailAddressesDoNotLook:
      "Questi indirizzi email non sembrano corretti: {invalid}.",
    eGSam: "es. Sam",
    quickPick: "Scelta rapida:",
    hi: "Ciao {recipientName},",
    hello: "Ciao,",
    note: "Nota: {note}",
    legalChecks: {
      one: "{count} controllo di legge.",
      other: "{count} controlli di legge.",
    },
    n1ThingNeedsDoingToday: "Oggi c'è 1 cosa da fare",
    thingsNeedDoingToday: "Oggi ci sono {count} cose da fare",
    youToldUsHasAphaRegistration:
      "Ci hai detto che {nurseryName} ha il numero di registrazione APHA {registrationNumber}.",
    records: {
      one: "{count} voce",
      other: "{count} voci",
    },
    onOrViaTheDefraPlant:
      "{reportToAphaStraight}: {n03001000313} o tramite il Defra Plant Health Portal.",
    recordWhoContactedAphaAndAny:
      "Annota nella schermata Salute delle piante del vassoio chi ha contattato l'APHA e l'eventuale numero di riferimento.",
    usingTraceABatchAndThe:
      "{checkWhereRelatedPla} con Traccia un lotto e la scheda del blocco.",
    ifYouSuspectANotifiableOr:
      "Se sospetti un parassita o una malattia da quarantena o a denuncia obbligatoria (grave, che la legge ti impone di segnalare), tieni isolate le piante.",
    doNotMoveSellOrTreat:
      "Non spostarle, venderle o trattarle senza istruzioni dell'APHA.",
    contactAphaOn: "Chiama l'APHA al {n03001000313}.",
  },
  register: {
    helpTopic: "il registro fitosanitario",
    helpText:
      "Questo è il registro fitosanitario del vivaio per le ispezioni APHA in Inghilterra e Galles. Raccoglie i passaporti emessi, quelli ricevuti e gli esami registrati, conservati per almeno tre anni.",
    printShort: "Stampa",
    printWideSuffix: "il registro",
    loadError:
      "Non è stato possibile recuperare il registro. Riprova tra un minuto.",
    dateOrderError: "Il primo giorno non può essere dopo l'ultimo.",
    loading: "Caricamento del registro fitosanitario…",
    activeGrowthConfirmed: "{rule} La crescita attiva è stata confermata.",
    operatorAria: "Registrazione operatore",
    operatorKicker: "Operatore professionale (APHA)",
    operatorHelpTopic: "Registrazione operatore APHA",
    regNumberNotRecorded: "Numero di registrazione non inserito",
    status: {
      regMissing: "Manca il numero di registrazione",
      authUnconfirmed: "Autorizzazione non confermata",
      renewalNotRecorded: "Data di rinnovo non inserita",
      renewalOverdue: "Rinnovo autorizzazione scaduto",
      renewalDueSoon: "Rinnovo in scadenza",
      authorised: "Autorizzazione registrata",
    },
    presets: {
      threeYears: "Ultimi 3 anni",
      thisYear: "Quest'anno",
      ninetyDays: "Ultimi 90 giorni",
    },
    operatorSentences: {
      theNursery: "Il vivaio",
      registered:
        "Ci hai detto che {who} è registrato come operatore professionale fitosanitario con il numero {number}.",
      regMissing:
        "Il numero di registrazione fitosanitaria di {who} non è ancora inserito. Aggiungilo in Impostazioni, Dati del vivaio.",
      authUnconfirmed:
        "Non hai ancora confermato l'autorizzazione APHA a emettere passaporti delle piante britannici. Confermala in Impostazioni, Dati del vivaio quando l'APHA ti avrà autorizzato.",
      renewsOn:
        "Ci hai detto che l'autorizzazione a emettere passaporti si rinnova il {day}.",
      renewalMissing:
        "La data di rinnovo dell'autorizzazione a emettere passaporti non è ancora inserita. Aggiungila in Impostazioni, Dati del vivaio.",
    },
    examinationKind: {
      passport: "Prima di emettere un passaporto",
      holdPlaced: "Blocco fitosanitario",
      holdCleared: "Blocco fitosanitario tolto",
      holdMistake: "Blocco registrato per errore",
      aphaReported: "Segnalato all'APHA",
      healthCheck: "Controllo fitosanitario",
    },
    spanSentence:
      "Mostra cosa è stato emesso, ricevuto ed esaminato dal {from} al {to}. I passaporti emessi e ricevuti vanno conservati tre anni, che è il periodo mostrato se non cambi le date.",
    receivedStatus: {
      Held: "In archivio",
      UsedUp: "Esaurito",
      NoLongerValid: "Non più valido",
    },
    counts: {
      passports: {
        zero: "nessun passaporto",
        one: "1 passaporto",
        other: "{count} passaporti",
      },
      passportsInDates: {
        zero: "nessun passaporto in queste date",
        one: "1 passaporto in queste date",
        other: "{count} passaporti in queste date",
      },
      examinations: {
        zero: "nessun esame",
        one: "1 esame",
        other: "{count} esami",
      },
      examinationsInDates: {
        zero: "nessun esame in queste date",
        one: "1 esame in queste date",
        other: "{count} esami in queste date",
      },
      certificates: {
        zero: "nessun certificato",
        one: "1 certificato",
        other: "{count} certificati",
      },
    },
    quickDateRangesAria: "Periodi rapidi",
    traceBatch: "Traccia un lotto",
    treatmentsList: "Elenco trattamenti",
    hideDates: "Nascondi le date",
    chooseOtherDates: "Scegli altre date",
    from: "Dal",
    to: "Al",
    showDates: "Mostra queste date",
    summaryAria: "Riepilogo del registro",
    passportsIssued: "Passaporti emessi",
    passportsReceived: "Passaporti ricevuti",
    examinations: "Esami",
    issuedHelpTopic: "passaporti delle piante emessi",
    receivedHelpTopic: "passaporti delle piante ricevuti",
    downloadCsv: "Scarica come foglio di calcolo (CSV)",
    noIssuedTitle: "In queste date non è stato emesso nessun passaporto.",
    noIssuedBody:
      "I passaporti emessi per un vassoio o una spedizione compariranno qui.",
    openConsignments: "Apri spedizioni",
    issuedCardHead: "{qty} a {to}",
    notUsedBadge: "Non usato",
    markedNotUsedPlain: "Segnato come non usato il {day}: {reason}",
    markedNotUsedBy: "Segnato come non usato il {day} da {by}: {reason}",
    notUsedShort: "Non usato ({day}): {reason}",
    sentDay: "Inviato {day}",
    consignmentPackage: "Spedizione {consignment}, collo {pack}",
    examinedBy: "Esaminato {at} da {by}: {findings}",
    boughtFromPlain: "Acquistato da {supplier}",
    boughtFromWithCodes: "Comprato da {supplier}, passaporto {codes}",
    passportCodes: "Passaporto {codes}",
    traceBatchCode: "Traccia il lotto {code}",
    inSeedStore: "Nel Deposito semi",
    seedStore: "Deposito semi",
    noReceivedTitle: "In queste date non è stato ricevuto nessun passaporto.",
    noReceivedBody:
      "Registra il passaporto delle piante del fornitore su un vassoio o nel Deposito semi quando arrivano piante comprate o semi regolamentati.",
    receivedCardHead: "Da {supplier}",
    receivedStatusBy: "{status}. Registrato da {by}.",
    recordedBy: "Registrato da {by}",
    registrationNumber: "Registrazione {number}",
    phytoHeading: "Certificati fitosanitari (importazioni dirette)",
    phytoNote:
      "Certificati fitosanitari di importazione diretta, conservati con i passaporti ricevuti per le ispezioni APHA. Sono certificati, non passaporti delle piante britannici.",
    phytoCardHead: "Certificato fitosanitario {number}",
    phytoFromOrigin: "Da {supplier} · Origine {origin}",
    phytoOrigin: "Origine {origin}",
    holdsLabel: "Blocchi fitosanitari",
    holdsHelpTopic: "blocchi fitosanitari",
    noExamsTitle: "In queste date non è stato registrato nessun esame.",
    noExamsBody:
      "Puoi controllare insieme un intero bancale o un'area di coltivazione, oppure registrare un esame nella pagina di un vassoio.",
    examCardHeadTray: "{at}, vassoio {code}",
    by: "Di {examinedBy}",
    batchesInTheTray: "{kind}. Lotti nel vassoio: {batchCodes}.",
  },
  treatments: {
    title: "Elenco trattamenti",
    helpTopic: "registri dei prodotti fitosanitari",
    helpText:
      "Nel Regno Unito i registri dei prodotti fitosanitari vanno conservati per almeno tre anni (Regolamento 1107/2009, articolo 67). Le piante di ogni vassoio trattato vengono registrate automaticamente. Hortiplanner non controlla le autorizzazioni dei prodotti, i patentini per i trattamenti o il deposito dei prodotti chimici.",
    loadError:
      "Non è stato possibile caricare i trattamenti. Riprova tra un momento.",
    print: "Stampa",
    loading: "Caricamento dei trattamenti…",
    showing: {
      zero: "Nessun trattamento.",
      one: "1 trattamento.",
      other: "{count} trattamenti.",
    },
    empty: "In queste date non è stato registrato nessun trattamento.",
    noCropRecorded: "Nessuna coltura registrata",
    dose: "Dose: {dose}",
    area: "Area: {area}",
    mapp: "MAPP: {mapp}",
    inspectorInstruction: "Istruzione dell'ispettore: {summary}",
    columns: {
      dateAndTime: "Data e ora",
      tray: "Vassoio",
      crop: "Coltura",
      product: "Prodotto",
      mappNumber: "Numero MAPP",
      dose: "Dose",
      areaTreated: "Superficie trattata",
      recordedBy: "Registrato da",
      inspectorInstruction: "Istruzione dell'ispettore",
    },
    hideTheDates: "Nascondi le date",
    from: "Dal",
    to: "Al",
  },
  consignments: {
    title: "Spedizioni",
    helpTopic: "spedizioni",
    helpText:
      "Una spedizione è un insieme di piante che partono insieme, in uno o più colli. Ogni collo per un'azienda, o per un ordine fatto online, per telefono o per posta, riceve un passaporto delle piante che copre tutto il contenuto.",
    sendPlants: "Spedisci piante",
    loadError:
      "Non è stato possibile caricare le spedizioni. Riprova tra un momento.",
    loading: "Caricamento delle spedizioni…",
    crumbDetail: "Spedizione {number}",
    crumbNew: "Nuova spedizione",
    kinds: {
      TradeSale: {
        label: "A un'azienda",
        why: "Le piante che vanno a un'altra azienda hanno bisogno di un passaporto delle piante britannico.",
      },
      DistanceSale: {
        label: "Ordinate online, per telefono o per posta",
        why: "Le piante vendute online, per telefono o per posta hanno bisogno di un passaporto delle piante britannico, anche se le consegni tu a casa di un privato.",
      },
      InPerson: {
        label: "A un privato di persona",
        why: "Le piante vendute di persona a un privato non hanno bisogno di passaporto. Paesaggisti, giardinieri, negozi, comuni ed enti benefici contano come aziende, anche se ritirano sul posto.",
      },
      OwnSite: {
        label: "All'altra nostra sede",
        why: "Tra sedi proprie entro 10 miglia (16 km) con la stessa registrazione non serve il passaporto. Oltre 10 miglia serve un passaporto delle piante britannico.",
        whyOver:
          "Le piante spostate di oltre 10 miglia (16 km) tra sedi proprie, o a un altro operatore registrato, hanno bisogno di un passaporto delle piante britannico.",
        whyWithin:
          "Tra sedi proprie entro 10 miglia (16 km) con la stessa registrazione non serve il passaporto.",
        whyChoose:
          "Scegli se le sedi sono entro 10 miglia (16 km) con la stessa registrazione, o più lontane.",
      },
    },
    problems: {
      invoiceCancelled:
        "Questa fattura è stata annullata, quindi queste piante non possono più usarla per un passaporto.",
      idInUse:
        "Questo modulo è già servito per registrare altro. Iniziane uno nuovo.",
      tooMany:
        "Uno dei vassoi non ha più così tante piante. Controlla i numeri.",
      plantHealthHold:
        "Uno o più vassoi di questa spedizione sono in blocco fitosanitario. Tienili isolati e contatta l'APHA prima di spostarli o venderli.",
      authorisationUnconfirmed:
        "Conferma che la tua autorizzazione fitosanitaria è valida oggi prima di emettere questo passaporto.",
      missingReceivedPassportUnconfirmed:
        "Per queste piante non è registrato nessun passaporto del fornitore. Spunta per confermare prima di emettere.",
      noActivePassport:
        "Su questo collo non resta nessun passaporto attivo da segnare come non usato.",
      notExamined:
        "Esamina prima le piante di questo collo e spunta la casella.",
      sentInPast:
        "Il passaporto delle piante deve viaggiare con le piante, quindi non si può creare dopo la partenza. Chiedi al tuo ispettore fitosanitario cosa fare, o correggi la data di partenza se era sbagliata.",
      notLate:
        "Le note successive servono solo per spedizioni partite in passato senza passaporto delle piante.",
      notSent:
        "Queste piante sono già segnate come mai partite, quindi la spedizione non si può cambiare né ricevere un passaporto.",
      alreadyNotSent: "Questa spedizione è già segnata come mai partita.",
      issued:
        "Per questa spedizione è stato emesso un passaporto, quindi non si può rimuovere. Deve restare nei tuoi dati.",
      dateWithPassport:
        "Queste piante hanno un passaporto, quindi scegli un giorno tra quello di emissione e oggi.",
      alreadySent:
        'Il giorno di partenza di queste piante è passato, quindi il passaporto non si può segnare come non usato. Se non sono mai partite, apri la spedizione e premi "Queste piante non sono mai partite".',
      reasonNeeded:
        "Scrivi perché le piante non sono partite. Il passaporto viene conservato con questo motivo.",
      previewChanged:
        "I dati del passaporto sono cambiati. Guarda di nuovo l'anteprima prima di emetterlo.",
      cannotIssue:
        "Uno dei vassoi di questo collo non può ancora avere un passaporto. Apri il passaporto del vassoio per vedere cosa manca, per esempio il numero di registrazione del vivaio.",
      badRequest:
        "Indica a chi vanno le piante e metti almeno un vassoio in ogni collo.",
      generic: "Non è stato possibile registrarlo. Riprova.",
    },
    recipientMismatchOne:
      "La fattura {invoices} è intestata a {customers} e non a {recipient}. Controlla il destinatario se non è una consegna a terzi.",
    recipientMismatchMany:
      "Le fatture {invoices} sono intestate a {customers} e non a {recipient}. Controlla il destinatario se non è una consegna a terzi.",
    chosenRecipientFallback: "il destinatario scelto",
    multipleCustomersWarning:
      "Queste righe fatturate sono di clienti diversi ({customers}). Controlla prima di registrare se non devono stare nella stessa spedizione.",
    latePassportNotice:
      "Queste piante sono partite il {date}. Il passaporto delle piante deve viaggiare con loro, quindi ora non si può più creare. Chiedi al tuo ispettore fitosanitario cosa fare.",
    blocked: {
      ownSiteDistance:
        "Scegli prima se le sedi sono entro o oltre 10 miglia (16 km).",
      homeGardener:
        'Spunta la casella qui sopra per confermare che questo cliente con partita IVA compra per il proprio giardino, oppure scegli "A un\'azienda".',
      recipient: "Scegli prima un cliente o scrivi a chi vanno le piante.",
      overdrawn: "Riduci prima le quantità superiori a quelle dei vassoi.",
      packages: "Scegli prima un vassoio e almeno 1 pianta per ogni collo.",
    },
    notFound: "Spedizione non trovata.",
    detailLoadError: "Non è stato possibile caricare la spedizione. Riprova.",
    previewLoadError:
      "Non è stato possibile caricare l'anteprima del passaporto. Riprova.",
    sentOnSaveError:
      "Non è stato possibile cambiare la data di partenza. Riprova.",
    notSentSaveError: "Non è stato possibile salvare. Riprova tra poco.",
    lateActionRequired:
      "Scrivi cosa è stato fatto per questo passaporto mancante.",
    lateActionSaveError: "Non è stato possibile salvare la nota. Riprova.",
    confirmRemove:
      "Rimuovere la spedizione {number}? Fallo solo se è stata registrata per errore.",
    trayWords: "{code} · {plant} · {qty} presenti",
    trayWordsWithPlace: "{code} · {plant} · {qty} presenti · {place}",
    packagesCount: {
      one: "1 collo",
      other: "{count} colli",
    },
    passportsToIssueCount: {
      one: "1 passaporto da emettere",
      other: "{count} passaporti da emettere",
    },
    backToConsignments: "Torna alle spedizioni",
    detailSummary: "{kind}: {sentTo}, {day}",
    neverSentAria: "Piante mai partite",
    neverSentHeading: "Queste piante non hanno lasciato il vivaio",
    lateNoteAria: "Nota registrata sul passaporto in ritardo",
    lateNoteHeading: "Nota sul passaporto in ritardo registrata per il {day}",
    pastGapAria: "Manca il passaporto delle piante",
    pastGapRecordedOn: "Mancanza passata registrata il {day}",
    recordedByAt: "Registrato da {by}, {at}.",
    recordedByOnly: "Registrato da {by}.",
    recordedAtOnly: "Registrato {at}.",
    hideDateChange: "Nascondi il cambio di data",
    correctDateSent: "Correggi la data di partenza",
    changeDateSent: "Cambia la data di partenza",
    updateWhatWasDone: "Aggiorna cosa è stato fatto",
    recordWhatWasDone: "Registra cosa è stato fatto",
    correctDateSentHint:
      "Scegli il giorno in cui le piante partono davvero. La vecchia data resta nei tuoi dati.",
    dateWithPassportHint:
      "Il passaporto è stato emesso il {day}, quindi scegli un giorno tra quello e oggi. La vecchia data resta nei tuoi dati.",
    dateReasonLabel: "Perché la cambi? (facoltativo)",
    dateReasonPlaceholder: "Il corriere è arrivato un giorno dopo",
    dateChangesHeading: "Modifiche alla data di partenza",
    dateChanged: "{by} l'ha cambiata da {before} a {after}, {at}.",
    changeReason: "Motivo: {reason}",
    saveDateSent: "Salva data di partenza",
    actionDateLabel: "Data dell'intervento",
    whatWasDoneLabel: "Cosa è stato fatto?",
    whatWasDonePlaceholder:
      "Sentito l'ispettore APHA, controllata la traccia del lotto e avvisato il cliente.",
    saveWhatWasDone: "Salva cosa è stato fatto",
    packageHeading: "Collo {number}",
    lineDetailPlain: "lotto {code}, da {tray}",
    lineDetailInvoice:
      "lotto {code}, da {tray}, venduto con la fattura {invoice}",
    lineDetailInvoiceCustomer:
      "lotto {code}, da {tray}, venduto con la fattura {invoice} ({customer})",
    propagatingWarningDetail:
      "Il materiale di moltiplicazione ornamentale (semi, piantine in alveolo, talee e giovani piante) e certo materiale di moltiplicazione di frutta e ortaggi deve viaggiare anche con un documento separato del fornitore. Il passaporto delle piante non lo sostituisce.",
    passportCaption: "Passaporto del collo {number}",
    passportPreviewCaption: "Anteprima del passaporto del collo {number}",
    issuedOn: "Emesso {day}",
    printPassport: "Stampa il passaporto",
    markNotUsed: "Segna come non usato",
    voidReasonLabel: "Perché questo passaporto non è stato usato?",
    voidReasonPlaceholder: "Cliente sbagliato prima della spedizione",
    voidDateLabel: "Data",
    voidKeepNote:
      "Il passaporto resta nel registro segnato come Non usato e libera queste piante, così se ne può emettere uno nuovo.",
    saveAsNotUsed: "Salva come non usato",
    voidReasonRequired:
      "Prima di salvare scrivi perché questo passaporto non è stato usato.",
    activeGrowthCheck:
      "Queste piante crescono qui senza interruzione da almeno due settimane al coperto o quattro settimane all'aperto. Se non ne hai la certezza, lascia vuoto e il passaporto mostrerà il paese da cui sono arrivate.",
    loadingPreview: "Caricamento dell'anteprima del passaporto…",
    refreshPreview: "Aggiorna l'anteprima",
    previewPassport: "Vedi l'anteprima del passaporto",
    confirmMissingReceivedPassport:
      "So che non è registrato nessun passaporto del fornitore e voglio comunque emettere questo passaporto.",
    confirmAuthorisation:
      "Confermo che la nostra autorizzazione fitosanitaria è valida oggi.",
    confirmExamined:
      "Ho appena esaminato le piante di questo collo e possono viaggiare",
    findingsLabel: "Cose notate (facoltativo)",
    findingsPlaceholder: "Nessun parassita o malattia visibile",
    checkPreviewFirst:
      "Controlla prima l'anteprima. Una volta emesso, un passaporto non si può più cambiare.",
    issueBlockedPreview:
      "Risolvi prima i problemi del passaporto indicati sopra e aggiorna l'anteprima.",
    issueBlockedAuth:
      "Spunta la casella sopra per confermare che la vostra autorizzazione fitosanitaria è valida.",
    issueBlockedMissingReceived:
      "Spunta la casella sopra per confermare l'emissione senza aver ricevuto un passaporto del fornitore.",
    issueBlockedExamined:
      "Spunta la casella sopra per confermare che hai esaminato le piante di questo collo.",
    issuePassportButton: "Emetti il passaporto",
    onePassportFootnote:
      "Un passaporto copre ogni collo: la parte B una volta sola, poi insieme il nome botanico, il codice e l'origine di ogni lotto. L'esame viene registrato su ogni vassoio con il tuo nome.",
    plantsNeverWentButton: "Queste piante non sono mai partite",
    removeConsignment: "Rimuovi questa spedizione",
    dateSentLabel: "Data di invio",
    notSentConfirmBody:
      "Segna questa spedizione come mai partita, così non conta più come inviata o senza passaporto. I passaporti segnati come non usati restano nel registro fitosanitario.",
    notSentWithPassportBody:
      "Questa spedizione non conterà più come inviata. I suoi passaporti verranno segnati come non usati, con la data di oggi e il motivo che scrivi, e restano nel registro fitosanitario.",
    notSentReasonLabel: "Perché non sono partite? (facoltativo)",
    notSentReasonNeededLabel: "Perché non sono partite?",
    notSentReasonPlaceholder: "Il cliente ha annullato prima della partenza",
    confirmPlantsNeverWent: "Conferma che le piante non sono partite",
    propagatingWarningNew:
      "Se si tratta di materiale di moltiplicazione di piante ornamentali (compresi semi, piantine in alveolo, talee o giovani piante) o di certi materiali di moltiplicazione di frutta o ortaggi, prepara un documento del fornitore separato che viaggi con le piante. Il passaporto non lo sostituisce.",
    howAreTheyGoing: "Come viaggiano?",
    withinTenMiles: "Entro 10 miglia (16 km, stessa registrazione)",
    overTenMiles: "Oltre 10 miglia (16 km, o registrazione diversa)",
    passportNeededLead: "Serve un passaporto.",
    noPassportNeededLead: "Non serve un passaporto.",
    customersLoadError:
      "Non è stato possibile caricare l'elenco dei clienti. Puoi comunque scrivere a chi vanno le piante, oppure riprovare.",
    goingTo: "Destinatario",
    notOnCustomerList: "Qualcuno che non è nell'elenco dei clienti",
    recipientNameLabel: "Nome",
    recipientNamePlaceholder: "A chi vanno le piante",
    vatCustomerNotice:
      "{name} ha una partita IVA ({vat}), quindi sembra un'azienda. Le piante per un'azienda hanno bisogno di un passaporto delle piante britannico anche se ritirate di persona.",
    confirmHomeGardener:
      "Confermo che queste piante sono per il giardino di un privato, non per un'azienda, un giardiniere professionista, un negozio, un comune o un ente benefico.",
    goingOn: "Partono il",
    notesOptional: "Note (facoltativo)",
    notesPlaceholder: "Corriere, numero d'ordine…",
    bothStockAndInvoicedFailed:
      "Non è stato possibile caricare i vassoi e le piante già fatturate, quindi non puoi ancora scegliere le piante da spedire. Riprova.",
    stockLoadFailed:
      "Non è stato possibile caricare i vassoi, quindi non puoi ancora scegliere le piante da spedire. Riprova.",
    invoicedLoadFailed:
      "Non è stato possibile caricare le piante già fatturate. Riprova se ti servono.",
    doesntTakeOffTray:
      'Le piante possono venire dai vassoi, o da una fattura cliente se sono già state fatturate. Registrare una spedizione non toglie piante da un vassoio. Per farlo, premi "Vendute" sul vassoio o scegli il vassoio in una fattura cliente.',
    noCountedTrays: "Non ci sono vassoi contati da cui spedire.",
    trayLabel: "Vassoio",
    chooseOption: "Scegli…",
    inTraysGroup: "Nei vassoi",
    alreadyInvoicedGroup: "Già fatturate",
    plantsLabel: "Piante",
    removeTray: "Togli questo vassoio",
    overdrawnError:
      "Quel vassoio contiene {holds}, meno di quante ne hai chieste per tutti i colli.",
    addAnotherTray: "Aggiungi un altro vassoio",
    removePackage: "Togli questo collo",
    addAnotherPackage: "Aggiungi un altro collo",
    recordConsignment: "Registra la spedizione",
    searchLabel: "Cerca spedizioni",
    searchPlaceholder: "Cliente o numero",
    pastGapsHeading: "Mancanze passate",
    pastGapsIntro:
      "Spedizioni partite senza passaporto delle piante per cui è stato registrato un provvedimento. Restano nello storico e non vengono mai eliminate.",
    actionRecordedOn: "provvedimento registrato il {day}",
    notSentHeading: "Piante mai partite",
    notSentIntro:
      "Spedizioni annullate prima della partenza. Non contano come inviate, e i passaporti segnati come non usati restano nel registro fitosanitario.",
    plantsNeverWentTag: "piante mai partite",
    emptyTitle: "Non ci sono ancora spedizioni.",
    emptyBody:
      "Registrane una quando spedisci piante a un'azienda o per posta, così potrai emettere i relativi UK Plant Passport.",
    recordFirstConsignment: "Registra la tua prima spedizione",
    noSearchMatches: "Nessuna spedizione corrisponde a questa ricerca.",
    recordedOnByThisConsignmentNo:
      "Registrato il {notSentAt} da {notSentBy}: {notSentReason} Questa spedizione non conta più come inviata o senza passaporto.",
    recordedOnByThisConsignmentNo2:
      "Registrato il {notSentAt} da {notSentBy}. Questa spedizione non conta più come inviata o senza passaporto.",
    recordedOnThisConsignmentNoLonger:
      "Registrato il {notSentAt}: {notSentReason} Questa spedizione non conta più come inviata o senza passaporto.",
    recordedOnThisConsignmentNoLonger2:
      "Registrato il {notSentAt}. Questa spedizione non conta più come inviata o senza passaporto.",
    anyPassportsMarkedNotUsedStay:
      "I passaporti segnati come non usati restano nel registro fitosanitario.",
    recorded: "Registrato.",
    notUsed: "Non usato",
    passportIssuedMarkedNotUsedOn:
      "{notUsed}: passaporto emesso il {issuedOn}, segnato come non usato il {voidedOn} ({voidReason}).",
    passportIssuedMarkedNotUsedOn2:
      "{notUsed}: passaporto emesso il {issuedOn}, segnato come non usato il {voidedOn}.",
    passportIssued:
      "{notUsed}: passaporto emesso il {issuedOn} ({voidReason}).",
    passportIssued2: "{notUsed}: passaporto emesso il {issuedOn}.",
    ukPlantPassportsCoverGreatBritain:
      "I passaporti delle piante britannici valgono solo in Gran Bretagna.",
    sendingPlantsToNorthernIrelandNeeds:
      "Per spedire piante in Irlanda del Nord serve un'etichetta fitosanitaria dell'Irlanda del Nord (NIPHL) o un certificato fitosanitario. Questo indirizzo o questa nota sembra contenere un codice postale dell'Irlanda del Nord (BT).",
    sendingPlantsToNorthernIrelandNeeds2:
      "Per spedire piante in Irlanda del Nord serve un'etichetta fitosanitaria dell'Irlanda del Nord (NIPHL) o un certificato fitosanitario.",
    invoice: "Fattura {invoiceNumber}",
    wentWithoutAPassport: "Partita senza passaporto",
    passportsIssued: "Passaporti emessi",
  },
  passports: {
    problems: {
      notExamined: "Esamina prima le piante, poi spunta la casella per dirlo.",
      authorisationUnconfirmed:
        "Conferma che la tua autorizzazione fitosanitaria è valida oggi prima di emettere questo passaporto.",
      missingReceivedPassportUnconfirmed:
        "Per queste piante non è registrato nessun passaporto del fornitore. Spunta la casella sopra per confermare prima di emettere.",
      alreadyVoided: "Questo passaporto è già segnato come non usato.",
      tooMany:
        "Ora in questo vassoio non ce ne sono così tante. Controlla il numero.",
      changed:
        "La parte D è cambiata da quando hai aperto questa pagina, quindi non è stato emesso nulla. Controlla il passaporto sopra, poi emettilo.",
      cannotIssue:
        "Qualcosa impedisce di emettere questo passaporto. Aprilo di nuovo per vedere cosa.",
      badRequest: "Scrivi dove vanno le piante, in meno di 200 lettere.",
      generic: "Non è stato possibile emetterlo. Riprova.",
    },
    hints: {
      blocked: "Completa prima quello che manca sopra.",
      needIssuedTo: "scrivi dove vanno le piante",
      needExamined: "spunta che le hai esaminate",
      needAuthorisation: "conferma che la vostra autorizzazione è valida",
      needMissingReceived:
        "conferma che vuoi emetterlo senza aver ricevuto un passaporto",
      toIssue: "Per emetterlo, {steps}.",
      range: "Può coprire da 1 a {available} piante.",
    },
    issueHeading: "Passaporti emessi qui",
    draftLoadError:
      "Non è stato possibile caricare i dati del passaporto. Riprova.",
    saleFailedAfterPassport:
      "Il passaporto è stato emesso, ma non è stato possibile registrare la vendita dal vassoio. Registra la vendita a parte.",
    issueNetworkError:
      "Non è stato possibile emetterlo. Controlla la connessione e riprova.",
    previewCaption: "Il passaporto che verrà emesso",
    confirmActiveGrowth:
      "Confermo che queste piante sono state in crescita attiva per il periodo descritto sopra. Lascia la casella vuota per mantenere il paese originale.",
    xylellaUncheckedCaution:
      "Nessuno ha indicato se questa pianta è un ospite di Xylella, quindi viene trattata come tale. Controllalo in Piante.",
    howManyLabel: "Quante piante copre",
    overMaxMessage:
      "Qui ce ne sono solo {available}. Scrivi un numero da 1 a {available}, oppure conta il vassoio.",
    trayHas: "Questo vassoio ne ha {available}.",
    goingTo: "Destinatario",
    goingToPlaceholder: "L'azienda a cui vanno le piante",
    confirmExamined: "Ho appena esaminato queste piante e possono viaggiare",
    previewFootnote:
      "Controlla prima l'anteprima sopra. Una volta emesso, un passaporto non si può più cambiare, e l'esame viene registrato sul vassoio con il tuo nome.",
    loadBothError:
      "Non è stato possibile caricare i dati del passaporto delle piante. Riprova tra un momento.",
    loadDraftError:
      "Non è stato possibile controllare i dati del nuovo passaporto, quindi non si può ancora emettere. Riprova.",
    loadIssuedError:
      "Non è stato possibile caricare i passaporti già emessi. Riprova.",
    issueStartButton: "Emetti un passaporto",
    checkingCanIssue: "Controllo se si può emettere un passaporto…",
    voidReasonPlaceholder: "Cliente sbagliato o piante non partite",
    voidKeepNote:
      'Il passaporto resta nel tuo registro segnato come "Non usato" e non viene mai eliminato.',
    noneIssuedYet:
      "Per queste piante non è ancora stato emesso nessun passaporto.",
    screenTitle: "Passaporti delle piante",
    receivedHeading: "Ricevuti con le piante",
    receivedLoadError:
      "Non è stato possibile caricare i passaporti ricevuti. Riprova.",
    prefillError:
      "Non è stato possibile precompilare i dati del passaporto. Puoi comunque copiarli dall'etichetta.",
    savedAskedNote:
      "Salvata la data in cui hai chiesto al fornitore. Registra qui il passaporto quando arriva.",
    savedPhytoNote: "Certificato fitosanitario {number} salvato.",
    certificate: {
      correct: "Correggi questo certificato",
      reasonLabel: "Perché lo cambi?",
      reasonPlaceholder: "Il numero è stato copiato male",
      keptNote:
        "Il vecchio certificato resta nel registro fitosanitario con il motivo che scrivi.",
      save: "Salva la correzione",
      remove: "Rimuovi questo certificato",
      removeConfirm:
        "Rimuovere questo certificato? Qui non ne risulterà nessuno finché non ne aggiungi un altro.",
      reasonNeeded: "Scrivi perché cambi o rimuovi questo certificato.",
      alreadyRecorded:
        'Qui è già registrato un certificato. Per cambiarlo, traccia il lotto o apri la bustina di semi, poi premi "Correggi questo certificato".',
      gone: "Questo certificato è già stato rimosso.",
      changesHeading: "Certificati cambiati o rimossi",
      replaced: "{by} ha sostituito il certificato {before} con {after}, {at}.",
      removed: "{by} ha rimosso il certificato {before}, {at}.",
    },
    askedValidationError: "Controlla la data in cui hai chiesto al fornitore.",
    phytoValidationError:
      "Inserisci il numero e la data del certificato fitosanitario.",
    copiedConfirmError:
      "Spunta la casella per confermare che hai copiato questi dati dall'etichetta del passaporto delle piante del fornitore.",
    receivedSaveError: "Controlla la data e le parti A, B e D.",
    statusUpdateError:
      "Non è stato possibile aggiornare quel passaporto. Riprova.",
    receivedQuestion:
      "Con queste piante è arrivato un passaporto delle piante?",
    modeYes: "Sì, copialo dall'etichetta del fornitore",
    modeAsked: "No, l'ho chiesto al fornitore",
    modePhyto:
      "Arrivate con un certificato fitosanitario (importazione diretta)",
    dateAsked: "Data della richiesta",
    noteOptional: "Nota (facoltativa)",
    askedPlaceholder: "Passaporto chiesto al fornitore via email",
    phytoNumberLabel: "Numero del certificato fitosanitario",
    phytoDateLabel: "Data del certificato",
    copyDirectlyNote:
      "Copia questi dati direttamente dall'etichetta del passaporto delle piante del fornitore. Le parti B e D non vengono precompilate dai tuoi dati.",
    suppliersLoadError:
      "Non è stato possibile caricare l'elenco dei fornitori. Torna indietro e riapri i passaporti delle piante.",
    supplierLabel: "Fornitore",
    chooseSupplier: "Scegli…",
    dateReceived: "Data di arrivo",
    partALabel: "A: Nome botanico",
    partBLabel: "B: Numero di registrazione (dall'etichetta)",
    supplierHint:
      "I dati salvati del fornitore indicano {partB} (controlla l'etichetta).",
    partCLabel: "C: Codice di tracciabilità",
    partDLabel: "D: Origine (dall'etichetta)",
    batchHint:
      "I dati salvati del lotto indicano {partD} (controlla l'etichetta).",
    partELabel: "E (se stampata)",
    copiedConfirmTick:
      "Ho copiato questi dati dall'etichetta del passaporto delle piante del fornitore",
    saveDateAsked: "Salva la data",
    saveCertificate: "Salva il certificato",
    savePassport: "Salva il passaporto",
    copiedBlockedStatus:
      "Prima di salvare, spunta la casella sopra per confermare che hai copiato questi dati dall'etichetta del passaporto delle piante del fornitore.",
    addReceivedButton: "Aggiungi un passaporto ricevuto",
    receivedCaption: "Passaporto ricevuto da {supplier}",
    receivedSummaryTail: "da {supplier}, {day}",
    plantsChangedCaution:
      "Da allora queste piante sono state rinvasate, quindi questo passaporto non le copre più. Emettine uno nuovo sopra prima di venderle dove serve.",
    noneReceivedYet:
      "Per queste piante non è registrato nessun passaporto ricevuto.",
    seedFields: {
      boughtInAria: "Passaporto delle piante ricevuto",
      seedAria: "Passaporto delle piante per i semi",
      boughtInIntro:
        "Cerca il UK Plant Passport sull'etichetta o sulla bolla di consegna delle piante. Le piante acquistate da piantare hanno bisogno di un passaporto del fornitore quando si spostano in Gran Bretagna.",
      seedIntro:
        "Cerca il UK Plant Passport sulla bustina di semi o nei documenti del fornitore. I semi regolamentati (come quelli di pomodoro, peperone, peperoncino, girasole annuale, cipolla, porro, pisello e fagiolo) hanno bisogno di un passaporto del fornitore quando si spostano in Gran Bretagna per essere seminati.",
      boughtInNeedSupplier:
        'Scegli il fornitore in "Provenienza" così il passaporto può essere collegato.',
      seedNeedSupplier:
        'Se hai comprato questi semi, scegli il fornitore in "Provenienza" così il passaporto può essere collegato.',
      addPlantsPassport: "Aggiungi il passaporto delle piante",
      addSeedPassport: "Aggiungi il passaporto dei semi",
      addLaterHint:
        "Se non hai sottomano il passaporto del fornitore, puoi aggiungerlo più tardi dai passaporti delle piante del vassoio o da Dati mancanti.",
      legend: "Cosa c'è scritto sul passaporto?",
      plantsArrivedLabel: "Quando sono arrivate le piante?",
      seedArrivedLabel: "Quando sono arrivati i semi?",
      partA: "Parte A, nome botanico",
      partB: "Parte B, numero di registrazione",
      partCBoughtIn: "Parte C, codice di tracciabilità (se c'è)",
      partCSeed: "Parte C, codice di tracciabilità",
      partD: "Parte D, codice di origine di due lettere",
      partE: "Parte E, se c'è sul passaporto",
      addLaterButton: "Aggiungi il passaporto più tardi",
      checkPlantsLink: "Vedi quali piante hanno bisogno di un passaporto",
      checkSeedsLink: "Vedi quali semi hanno bisogno di un passaporto",
    },
  },
  resolve: {
    categories: {
      SeedBalanceUncertain: {
        label: "Quantità in bustina",
        shortLabel: "Quantità in bustina",
        help: "Una parte di una bustina è stata seminata senza misurare quanto è stato usato. Conferma quello che resta nella bustina.",
      },
      SeedPlantUnmatched: {
        label: "Semi senza pianta",
        shortLabel: "Semi senza pianta",
        help: "Queste bustine di semi già seminate non sono ancora abbinate a una pianta del tuo elenco.",
      },
      SeedPassportMissing: {
        label: "Passaporti mancanti",
        shortLabel: "Passaporti",
        help: "Per queste piante acquistate e questi semi regolamentati va registrato il UK Plant Passport ricevuto, per la tracciabilità richiesta dall'APHA.",
      },
      TrayUncounted: {
        label: "Vassoi non contati",
        shortLabel: "Vassoi non contati",
        help: "Queste piantine crescono da più di tre settimane senza essere state contate.",
      },
      BatchProvenanceGap: {
        label: "Da dove vengono i lotti",
        shortLabel: "Provenienza",
        help: "A questi lotti manca un collegamento al deposito semi, a un fornitore o a una fattura fornitore.",
      },
      BatchCostMissing: {
        label: "Costi dei lotti mancanti",
        shortLabel: "Costi dei lotti",
        help: "Per questi lotti non è ancora registrato il costo dei semi o delle piante.",
      },
      PlantBotanicalMissing: {
        label: "Nomi botanici",
        shortLabel: "Nomi botanici",
        help: "Queste piante in coltivazione hanno bisogno di un nome botanico completo (genere e specie, o genere seguito da sp.) per la parte A di un UK Plant Passport.",
      },
      PlantXylellaUnchecked: {
        label: "Controlli Xylella",
        shortLabel: "Controlli Xylella",
        help: "Conferma se ogni pianta attiva può ospitare Xylella fastidiosa, per le ispezioni fitosanitarie dell'APHA e per le regole di origine del passaporto delle piante.",
      },
    },
    presets: {
      halfFixed: "Resta metà (0,5)",
      threeQuartersFixed: "Restano tre quarti (0,75)",
      quarterFixed: "Resta un quarto (0,25)",
      half: "Resta metà ({amount})",
      amountLeft: "Restano {amount}",
    },
    validation: {
      enterRemaining: "Inserisci quanto resta nella bustina.",
      enterPositive: "Inserisci zero o una quantità positiva.",
      enterMinimum:
        "Inserisci zero se la bustina è vuota, altrimenti almeno 0,001.",
      mustBeLess:
        "La quantità rimasta deve essere minore di quella prima della semina.",
      minUsedEach:
        "La quantità usata deve lasciare almeno 0,001 per ogni semina non misurata.",
      seedsPerPacket:
        "Inserisci un numero intero di semi per bustina, o lascia vuoto.",
    },
    provenanceGap: {
      missingSeedStock:
        "Avviato da semi senza collegare una bustina o una fattura.",
      missingSupplier:
        "Alle piante acquistate manca il collegamento al fornitore o alla fattura.",
      missingInvoiceBoughtIn:
        "Le piante acquistate non sono ancora collegate a una fattura fornitore.",
      missingInvoiceOther: "Non ancora collegato a una fattura fornitore.",
      missingOrigin: "Manca il paese di origine per i UK Plant Passport.",
      fallback: "Manca il fornitore o la provenienza.",
    },
    stages: {
      Sown: "Seminato",
      Germinated: "Germinato",
      PrickedOut: "Ripicchettato",
      PottedOn: "Rinvasato",
      Ready: "Pronto",
      Cuttings: "Talee",
      BoughtIn: "Acquistato",
      Growing: "Coltivazione",
    },
    batchDetail: {
      noStartNoTray: "Ora non è in nessun vassoio.",
      noStartOneTray: "È nel vassoio {trays}.",
      noStartManyTrays: "È nei vassoi {trays}.",
      boughtInNoTray: "È arrivato il {day} e ora non è in nessun vassoio.",
      boughtInOneTray: "È arrivato il {day} ed è nel vassoio {trays}.",
      boughtInManyTrays: "È arrivato il {day} ed è nei vassoi {trays}.",
      cuttingsNoTray:
        "Le talee sono state prelevate il {day} e ora non sono in nessun vassoio.",
      cuttingsOneTray:
        "Le talee sono state prelevate il {day} e sono nel vassoio {trays}.",
      cuttingsManyTrays:
        "Le talee sono state prelevate il {day} e sono nei vassoi {trays}.",
      sownNoTray: "È stato seminato il {day} e ora non è in nessun vassoio.",
      sownOneTray: "È stato seminato il {day} ed è nel vassoio {trays}.",
      sownManyTrays: "È stato seminato il {day} ed è nei vassoi {trays}.",
    },
    bulkEmptyError:
      "Non è stato possibile aggiornare una delle bustine di semi. Aggiorno l'elenco.",
    loadError:
      "Non è stato possibile caricare i dati mancanti. Riprova tra un minuto.",
    fallbacks: {
      unmatchedSeedPacket: "Bustina di semi senza pianta",
    },
    unmeasuredFallback:
      "Da questa bustina è stata fatta una semina non misurata.",
    alreadyUpdated:
      "Questa bustina di semi è già stata aggiornata, quindi non è più in questo elenco.",
    balanceBadRequest:
      "Controlla la quantità rimasta e i semi per bustina, poi riprova.",
    balanceSaveError:
      "Non è stato possibile salvare questa quantità. Riprova tra un minuto.",
    markedEmptyDone: "{label} è segnata come vuota e finita.",
    confirmDiscard:
      "Segnare questa bustina di semi come scartata? Non conterà più come seme che puoi seminare.",
    discardError:
      "Non è stato possibile segnare quella bustina come scartata. Riprova.",
    choosePlantFirst: "Scegli prima una pianta dal tuo elenco.",
    plantMatchBadRequest:
      "Non è stato possibile collegare quella pianta. Scegli una pianta attiva e riprova.",
    plantMatchError:
      "Non è stato possibile salvare questo abbinamento. Riprova.",
    copyFallback: "Seleziona e copia il messaggio sopra.",
    phytoRequired:
      "Inserisci il numero e la data del certificato fitosanitario.",
    passportFieldsRequired:
      "Controlla il fornitore, la data di arrivo e le parti A, B e D del passaporto.",
    passportSaveError:
      "Controlla il fornitore, la data di arrivo e le parti del passaporto (A, B e D sono obbligatorie).",
    countInvalid:
      "Inserisci un numero intero di almeno 1 pianta, oppure apri il vassoio per registrare tutte le piante come perse.",
    confirmNotKnown:
      "Indicare che nessuno sa quanto è costato questo lotto? Resterà fuori dalle cifre di costi e guadagno e, dato che ora non è in nessun vassoio, dopo non si potrà cambiare.",
    enrichError:
      "Non è stato possibile completare i nomi botanici. Riprova tra un minuto.",
    enrichNoneFound: {
      one: "Per questa pianta non è stata trovata automaticamente nessuna specie. Cercala negli elenchi di piante o inserisci sotto genere e specie.",
      other:
        "Per queste {count} piante non è stata trovata automaticamente nessuna specie. Cercale negli elenchi di piante o inserisci sotto genere e specie.",
    },
    botanicalValidation:
      'Inserisci genere e specie, o il genere seguito da "sp.".',
    botanicalSaveError:
      "Non è stato possibile salvare questo nome botanico. Riprova.",
    speciesLinkError: "Non è stato possibile collegare questa specie. Riprova.",
    xylellaSaveError:
      "Non è stato possibile salvare questo controllo Xylella. Riprova.",
    xylellaBulkError:
      "Non è stato possibile salvare i controlli Xylella. Riprova.",
    xylellaAutoError:
      "Non è stato possibile fare i controlli automatici Xylella. Riprova tra un minuto.",
    xylellaAutoAlreadyDone:
      "Per ogni pianta attiva è già indicato se è un ospite di Xylella.",
    xylellaAutoNoneFound: {
      one: "Per questa pianta non è stato possibile decidere automaticamente su Xylella. Segna ciascuna qui sotto.",
      other:
        "Per queste {count} piante non è stato possibile decidere automaticamente su Xylella. Segna ciascuna qui sotto.",
    },
    checkingMissing: "Ricerca dei dati mancanti…",
    emptyOwner: "È tutto compilato. Al momento non manca nessun dato.",
    emptyStaff: "Al momento non ci sono dati mancanti che tu possa completare.",
    intro: "Completa quello che manca proprio qui, senza lasciare l'elenco.",
    filterAria: "Filtra i dati mancanti per tipo",
    confirmAllEmpty: "Conferma tutte e {count} vuote",
    markAllSingleEmpty: "Segna vuote tutte le bustine singole ({count})",
    enrichingBotanical: "Completamento dei nomi botanici…",
    autoFillBotanical: "Completa i nomi botanici",
    checkingXylella: "Controllo degli ospiti di Xylella…",
    autoCheckXylella: "Controlla gli ospiti di Xylella",
    confirmAllNotXylella:
      "Conferma che tutte e {count} non sono ospiti di Xylella",
    markNonHighRiskNotHosts:
      "Segna {count} piante non ad alto rischio come non ospiti",
    supplierNotSet: "Fornitore non indicato",
    botanicalNone: "Nessun nome botanico ancora registrato.",
    botanicalNoneInTrays: {
      one: "Nessun nome botanico ancora registrato. Cresce nel vassoio {trays}.",
      other:
        "Nessun nome botanico ancora registrato. Cresce nei vassoi {trays}.",
    },
    growingInTrays: {
      one: "Cresce nel vassoio {trays}",
      other: "Cresce nei vassoi {trays}",
    },
    inYourPlantList: "Nel tuo elenco di piante",
    highRiskNote:
      "Ospite ad alto rischio di Xylella fastidiosa in Gran Bretagna. Controlla e conferma prima di emettere UK Plant Passport.",
    emptyMarkFinished: "Vuota, segna come finita",
    otherAmountLeft: "Resta un'altra quantità",
    openSeedDetails: "Apri la scheda dei semi",
    amountLeftUnit: "Quantità rimasta ({unit})",
    approxSeedsPerPacket: "Semi per bustina, circa (facoltativo)",
    searchForDescription: 'Cerca "{description}"',
    matchToPlantLabel: "Abbina a una pianta",
    matchToPlantSearch:
      "Cerca tra le tue piante o aggiungine una dagli elenchi di piante",
    supplierMessageIntro: "Messaggio che puoi inviare al fornitore:",
    askedNotePlaceholder: "Email inviata all'ufficio vendite",
    staysOpenUntilArrives:
      "Resta aperto finché il passaporto non arriva e lo registri.",
    phytoPlaceholder: "es. NL-PHYTO-2026-88",
    copyPartBDNote:
      "Copia le parti B e D direttamente dall'etichetta del passaporto delle piante del fornitore. Non vengono precompilate dalla scheda del fornitore o del lotto.",
    chooseSupplierOption: "Scegli un fornitore…",
    partALabel: "Parte A (nome botanico)",
    partAPlaceholder: "Solanum lycopersicum",
    partBLabel: "Parte B (registrazione del fornitore, dall'etichetta)",
    partCLabel: "Parte C (codice di tracciabilità)",
    partDLabel: "Parte D (paese di origine, dall'etichetta)",
    partELabel: "Parte E (facoltativa, se c'è)",
    recordReceivedPassport: "Registra il passaporto ricevuto",
    howManyPlantsLabel: "Quante piante ci sono?",
    sayWhereFrom: "Indica da dove viene",
    matchFromPlantLists: "Cerca negli elenchi di piante",
    chooseSpeciesLabel: "Scegli la specie di questa pianta",
    botanicalInputLabel: "Nome botanico (genere e specie)",
    botanicalInputPlaceholder: "es. Rudbeckia hirta o Primula sp.",
    saveBotanicalName: "Salva il nome botanico",
    yesXylellaHost: "Sì, ospite di Xylella",
  },
  resolveGuideUi: {
    whyThisMatters: "Perché è importante",
    whatToLookOutFor: "A cosa fare attenzione",
    officialGuidance: "Indicazioni ufficiali e approfondimenti",
  },
  resolveGuides: {
    SeedBalanceUncertain: {
      title: "Confermare quanto resta nelle bustine seminate",
      summary:
        "Controlla le bustine seminate senza contare i semi o pesare i grammi, così il deposito semi resta preciso.",
      whyItMatters:
        "Quando si semina a bustine o senza contare, Hortiplanner aspetta che tu controlli la bustina prima di segnarla come vuota o dividerne il costo tra i lotti seminati.",
      step1:
        "Guarda la bustina nel deposito semi per vedere se resta qualcosa di utilizzabile.",
      step2:
        'Premi "Vuota, segna come finita" se non rimane nulla di utilizzabile, oppure premi "Resta un\'altra quantità" e inserisci quante bustine, semi o grammi restano.',
      step3:
        "Se più bustine singole sono state seminate per intero, usa la barra in cima a questo elenco per segnarle tutte vuote insieme.",
    },
    SeedPlantUnmatched: {
      title: "Abbinare le bustine seminate al tuo elenco di piante",
      summary:
        "Collega ogni bustina seminata a una pianta del tuo elenco, così il suo nome botanico, i consigli di coltivazione e le regole sui passaporti seguono la coltura.",
      whyItMatters:
        "Le fatture fornitori riportano spesso codici prodotto accanto a nomi abbreviati. Collegare la bustina a una pianta del tuo elenco aggiunge il suo nome botanico e permette a Hortiplanner di verificare se servono un UK Plant Passport o le regole su Xylella.",
      step1:
        "Cerca su ogni riga per scegliere la pianta corrispondente dal tuo elenco piante.",
      step2:
        "Se la pianta non è ancora nel tuo elenco, aggiungila direttamente dalla ricerca con il suo nome botanico e l'aliquota IVA.",
      step3:
        "Leggi bene specie e cultivar nella descrizione quando la fattura riporta anche codici di confezione.",
    },
    SeedPassportMissing: {
      title: "Registrare i UK Plant Passport ricevuti",
      summary:
        "Copia le parti da A a D dall'etichetta, dalla bustina o dalla bolla di consegna del fornitore per poter risalire a dove vengono le piante in arrivo.",
      whyItMatters:
        "Le piante acquistate da piantare e certi semi regolamentati (come pomodoro, peperone, peperoncino, girasole annuale, cipolla, porro, pisello, fagiolo, rapa, rutabaga e colza) hanno bisogno di un UK Plant Passport per essere commerciati in Gran Bretagna. Hortiplanner controlla ciò che registri perché tu sia pronto a una visita dell'APHA.",
      step1:
        "Cerca il riquadro UK Plant Passport (parti A, B, C e D) sull'etichetta, sulla bustina di semi o nei documenti di consegna.",
      step2:
        "Inserisci il nome botanico (parte A), il numero di registrazione APHA del fornitore senza il prefisso GB (parte B), il codice di lotto o tracciabilità (parte C, se indicato) e il codice paese di due lettere (parte D). Poi spunta la casella per confermare che li hai copiati dall'etichetta del fornitore.",
      step3:
        'Se non è arrivato nessun passaporto, scegli "No, l\'ho chiesto al fornitore" per registrare la data della richiesta e copiare un messaggio di sollecito (la voce resta aperta finché non arriva). Per un\'importazione diretta, scegli "Arrivate con un certificato fitosanitario (importazione diretta)" e inserisci numero e data del certificato.',
      link1:
        "GOV.UK: Emettere passaporti delle piante per il commercio in Gran Bretagna (in inglese)",
      link2:
        "GOV.UK: Elenco di piante e semi che richiedono un UK Plant Passport (in inglese)",
    },
    TrayUncounted: {
      title: "Contare i vassoi germinati senza conteggio",
      summary:
        "Conta i vassoi germinati appena le piantine sono abbastanza grandi, così le scorte restano affidabili.",
      whyItMatters:
        "I vassoi seminati a peso, a bustine o senza contare non hanno un numero di piante finché qualcuno non le conta. Il conteggio aggiorna le piante vive, la germinazione e il costo per pianta del lotto.",
      step1:
        'Inserisci quante piante ci sono nel vassoio e premi "Salva il conteggio", oppure premi "Apri vassoio" per controllarlo o ripicchettare le piantine.',
      step2:
        'Se ripicchetti parte di un vassoio da Registra lavoro, conta quello che sposti e scegli "Lascia senza conteggio" se è presto per contare le piantine rimaste.',
      step3:
        'Se non è nato alcun seme, premi "Apri vassoio" e segna le piante come perse, così il vassoio si chiude in ordine.',
    },
    BatchProvenanceGap: {
      title: "Indicare da dove viene ogni lotto",
      summary:
        "Collega ogni lotto al fornitore, alla fattura fornitore o ai tuoi semi, così la tracciabilità non si interrompe.",
      whyItMatters:
        "Le ispezioni dell'APHA e le regole di origine del UK Plant Passport richiedono di sapere da dove viene il materiale di partenza e quando è entrato in vivaio.",
      step1:
        "Per semi o piantine in alveolo di un fornitore, collega il lotto alla sua bustina nel deposito semi o alla riga della fattura salvata.",
      step2:
        "Se il lotto viene da semi tuoi o avanzati senza fattura, registralo chiaramente con il paese di origine (di solito GB).",
      step3:
        "Fatto il collegamento, controlla che ci sia il paese di origine della parte D, così i prossimi passaporti calcolano bene il periodo di permanenza.",
    },
    BatchCostMissing: {
      title: "Aggiungere i costi dei lotti mancanti",
      summary:
        "Registra quanto sono costati i semi o le piante acquistate, così costi e margini restano precisi.",
      whyItMatters:
        "Hortiplanner calcola il costo per pianta e il guadagno del lotto dalla spesa per semi o piantine, più vasi, terriccio ed etichette. I lotti senza costo lasciano incomplete le cifre.",
      step1:
        "Inserisci la spesa totale (IVA compresa, se c'era) per i semi o le piante acquistate con cui è iniziato questo lotto.",
      step2:
        "Se venivano dalle tue scorte a costo zero, o la fattura è andata persa, segna il costo come nullo o sconosciuto, così il lotto esce da questo elenco.",
      step3:
        "Se la fattura è già in Acquisti, collega direttamente il lotto invece di scrivere il costo una seconda volta.",
    },
    PlantBotanicalMissing: {
      title: "Aggiungere i nomi botanici per i UK Plant Passport",
      summary:
        "Registra genere e specie di ogni coltura attiva, così i passaporti hanno una parte A valida.",
      whyItMatters:
        'Ogni UK Plant Passport deve riportare il nome botanico nella parte A (genere e specie, o genere seguito da "sp." se la specie è mista o sconosciuta). Con i nomi botanici Hortiplanner riconosce da solo anche gli ospiti di Xylella e i semi regolamentati.',
      step1:
        'Premi "Completa i nomi botanici" per cercare i nomi botanici a partire dal testo delle tue bustine e dagli elenchi di piante.',
      step2:
        'Se manca una corrispondenza o è dubbia, premi "Cerca negli elenchi di piante" su quella riga e cerca per nome comune o botanico.',
      step3:
        "Controlla che la grafia usi genere e specie, come Solanum lycopersicum o Lavandula angustifolia.",
      link1:
        "GOV.UK: Emettere passaporti delle piante per il commercio in Gran Bretagna (in inglese)",
      link2:
        "GOV.UK: Elenco delle piante che richiedono un UK Plant Passport (in inglese)",
    },
    PlantXylellaUnchecked: {
      title: "Controllare se le piante possono ospitare Xylella fastidiosa",
      summary:
        "Conferma se ogni pianta attiva è un ospite regolamentato, così Hortiplanner applica le regole di origine giuste per il UK Plant Passport.",
      whyItMatters:
        "Xylella fastidiosa è una grave malattia batterica delle piante, assente nel Regno Unito. Ostruisce i condotti che portano l'acqua attraverso fusti e foglie, causando bruciature fogliari, avvizzimento e disseccamento in centinaia di piante, erbe aromatiche e alberi. Si diffonde tra le piante attraverso insetti che si nutrono di linfa, come la sputacchina (Philaenus spumarius). Secondo le regole del GB Plant Passport, le piante ospiti ad alto rischio ({genera}) devono crescere in Gran Bretagna per un anno intero prima che GB possa figurare come paese di origine.",
      step1:
        'Hortiplanner confronta da solo i nomi botanici chiari con l\'elenco GB degli ospiti ad alto rischio. Tocca "Controlla gli ospiti di Xylella" se vecchie piante non controllate hanno già un nome botanico.',
      step2:
        "Serve un controllo a mano solo quando il nome botanico manca o è ambiguo (per esempio Salvia sp. o Prunus sp.).",
      step3:
        'Se una pianta appartiene a un genere o a una specie ad alto rischio, conferma "Sì, ospite di Xylella", così Hortiplanner richiede l\'anno di crescita in GB nei passaporti emessi. Altrimenti tocca "No, non è un ospite" o usa la barra per tutte le piante non ad alto rischio.',
      urgentNote:
        "Se noti bruciature, bordi marroni, avvizzimento o germogli secchi senza spiegazione su una specie ospite, isola subito il lotto, non spostarlo, non venderlo e non trattarlo, e segnalalo all'APHA allo 0300 1000 313 o sul Defra Plant Health Portal.",
      photo1Alt:
        "Foglie di oleandro (Nerium oleander) con bruciature marroni che avanzano da punte e bordi, causate da Xylella fastidiosa.",
      photo1Caption:
        "Bruciatura fogliare su Nerium oleander: i condotti dell'acqua ostruiti lasciano i bordi delle foglie senz'acqua, creando fasce brune ben definite.",
      photo1Credit: "Foto: Pompilid (CC BY-SA 3.0)",
      photo2Alt:
        "Olivi con foglie secche e avvizzite e rami spogli per il disseccamento causato da Xylella fastidiosa.",
      photo2Caption:
        "Rami secchi e foglie bruciate su olivi (Olea europaea), una delle specie ospiti ad alto rischio in GB.",
      photo2Credit: "Foto: Sjor (CC BY-SA 4.0)",
      photo3Alt:
        "Primo piano di una sputacchina (Philaenus spumarius), un comune insetto che succhia la linfa e diffonde Xylella fastidiosa.",
      photo3Caption:
        "Sputacchina (Philaenus spumarius), comune nel Regno Unito, che si nutre di linfa vegetale e può diffondere Xylella tra piante ospiti.",
      photo3Credit: "Foto: Charles J. Sharp (CC BY-SA 4.0)",
      link1:
        "GOV.UK: Emettere passaporti delle piante per il commercio in Gran Bretagna (in inglese)",
      link2:
        "GOV.UK: Piante regolamentate che richiedono un UK Plant Passport (in inglese)",
      link3: "Defra Plant Health Portal: Xylella fastidiosa",
      link4:
        "Defra Plant Health Portal: Segnalare un sospetto parassita o malattia (in inglese)",
      link5: "Wikipedia: Xylella fastidiosa",
    },
  },
  resolveQueue: {
    bulkConfirmedEmptyInMissingDetails:
      "Confermate vuote insieme in Dati mancanti",
    markedSinglePacketLotsAsEmpty: {
      one: "{count} bustina singola segnata come vuota e finita.",
      other: "{count} bustine singole segnate come vuote e finite.",
    },
    seedPacket: "Bustina di semi",
    seedLot: "Partita di semi",
    seedlings: "Piantine",
    tray: "{plantName}, vassoio {containerLabel}",
    batch: "Lotto",
    batch2: "{plantName}, lotto {traceabilityCode}",
    plant: "Pianta",
    unmeasuredSowings: {
      one: "Semina non misurata: {part}.",
      other: "Semine non misurate: {parts}.",
    },
    updatedToLeft: "{label} aggiornata, restano {parsedAmount}.",
    discardedFromMissingDetails: "Scartata da Dati mancanti",
    isMarkedAsDiscarded: "{item} è segnato come scartato.",
    isNowMatchedToAPlant: "{item} è ora abbinato a una pianta.",
    messageCopied: "Messaggio copiato.",
    recordedThatYouAskedTheSupplier:
      "Registrato che hai chiesto al fornitore per {item}. Resta aperto finché non arriva il passaporto.",
    recordedPhytosanitaryCertificateFor:
      "Certificato fitosanitario {ppCertNumber} registrato per {item}.",
    recordedTheReceivedPlantPassportFor:
      "Passaporto delle piante ricevuto registrato per {item}.",
    countedPlantsIn: {
      one: "{count} pianta contata in {label}",
      other: "{count} piante contate in {label}",
    },
    savedPlantsInTrayOnThis: {
      one: "{count} pianta salvata per il vassoio {label} su questo dispositivo.",
      other:
        "{count} piante salvate per il vassoio {label} su questo dispositivo.",
    },
    savedPlantsInTray: {
      one: "{count} pianta salvata per il vassoio {label}.",
      other: "{count} piante salvate per il vassoio {label}.",
    },
    someoneElseHasAlreadyAnsweredFor:
      "Qualcun altro ha già risposto per il lotto {traceabilityCode}, quindi non è più in questo elenco.",
    theCostForBatchCouldntBe:
      "Non è stato possibile salvare il costo del lotto {traceabilityCode}. Riprova tra un minuto.",
    batchIsSavedAsCostingNothing:
      "Salvato che il lotto {traceabilityCode} non è costato nulla.",
    theCostOfBatchIsSaved: "Il costo del lotto {traceabilityCode} è salvato.",
    youveSaidNobodyKnowsWhatBatch:
      "Hai indicato che nessuno sa quanto è costato il lotto {traceabilityCode}.",
    filledInBotanicalNamesForAll: {
      one: "Nome botanico completato per 1 pianta.",
      other: "Nomi botanici completati per tutte e {count} le piante.",
    },
    updatedPlants: {
      one: "{count} pianta aggiornata.",
      other: "{count} piante aggiornate.",
    },
    stillNeedASpeciesCheck: {
      one: "Resta da controllare la specie di {count}.",
      other: "Resta da controllare la specie di {count}.",
    },
    botanicalNameSavedAs: "Nome botanico di {item} salvato come {raw}.",
    matchedTo: "{item} abbinato a {scientificName}.",
    markedAsAXylellaHost: "{item} segnato come ospite di Xylella.",
    markedAsNotAXylellaHost: "{item} segnato come non ospite di Xylella.",
    confirmedNonHighRiskPlantsAs: {
      one: "1 pianta non ad alto rischio confermata come non ospite di Xylella.",
      other:
        "{count} piante non ad alto rischio confermate come non ospiti di Xylella.",
    },
    markedWhether1PlantIsA:
      "Indicato automaticamente se 1 pianta è un ospite di Xylella.",
    markedWhetherAllPlantsAreXylella:
      "Indicato automaticamente se tutte e {updated} le piante sono ospiti di Xylella.",
    markedWhetherPlantsAreXylellaHosts: {
      one: "Indicato automaticamente se {count} pianta è un ospite di Xylella.",
      other:
        "Indicato automaticamente se {count} piante sono ospiti di Xylella.",
    },
    missingDetails: "Dati mancanti",
    all: "Tutto ({totalCount})",
    singlePacketSowingsNeedTheirEmpty:
      "Per {count} semine da una sola bustina resta da confermare che la bustina è vuota.",
    growingPlantsNeedAFullBotanical: {
      one: "{count} pianta in coltivazione ha bisogno di un nome botanico completo per i UK Plant Passport.",
      other:
        "{count} piante in coltivazione hanno bisogno di un nome botanico completo per i UK Plant Passport.",
    },
    plantsHaveClearBotanicalNamesSo: {
      one: "{count} pianta ha un nome botanico chiaro, quindi possiamo indicare automaticamente se è un ospite di Xylella.",
      other:
        "{count} piante hanno nomi botanici chiari, quindi possiamo indicare automaticamente se sono ospiti di Xylella.",
    },
    unmarkedPlantsAreNotOnThe:
      "{count} piante non segnate non sono nell'elenco GB degli ospiti di Xylella ad alto rischio.",
    excludesHighRiskXylellaHosts:
      "Esclude gli ospiti di Xylella ad alto rischio: {GB_HIGH_RISK_XYLELLA_SUMMARY}.",
    startedWithAlreadyMeasured:
      "All'inizio {initialAmount} · {usedAmount} già misurato.",
    startedWith: "All'inizio {initialAmount}.",
    lot: "Lotto {sourceReference}",
    sowBy: "Da seminare entro {sowBy}",
    askedSupplierOn:
      "Chiesto al fornitore il {supplierPassportAskedOn}: {supplierPassportAskedNote}.",
    askedSupplierOn2: "Chiesto al fornitore il {supplierPassportAskedOn}.",
    sinceSownBatch:
      "{stage} dal {stageSince} · Seminato: {sownSummary} · {locationName} · Lotto {traceabilityCode}",
    sinceSown:
      "{stage} dal {stageSince} · Seminato: {sownSummary} · {locationName}",
    sinceSownBatch2:
      "{stage} dal {stageSince} · Seminato: {sownSummary} · Lotto {traceabilityCode}",
    sinceSown2: "{stage} dal {stageSince} · Seminato: {sownSummary}",
    sinceBatch:
      "{stage} dal {stageSince} · {locationName} · Lotto {traceabilityCode}",
    since: "{stage} dal {stageSince} · {locationName}",
    sinceBatch2: "{stage} dal {stageSince} · Lotto {traceabilityCode}",
    since2: "{stage} dal {stageSince}",
    sownBatch:
      "{stage} · Seminato: {sownSummary} · {locationName} · Lotto {traceabilityCode}",
    sown: "{stage} · Seminato: {sownSummary} · {locationName}",
    sownBatch2: "{stage} · Seminato: {sownSummary} · Lotto {traceabilityCode}",
    sown2: "{stage} · Seminato: {sownSummary}",
    batch3: "{stage} · {locationName} · Lotto {traceabilityCode}",
    batch4: "{stage} · Lotto {traceabilityCode}",
    supplier: "{startedAt} Fornitore: {supplierName}.",
    currentlyOnlyOneWordGrowingIn: {
      one: 'Ora "{botanicalName}" (una sola parola). Cresce nel vassoio {trays}.',
      other:
        'Ora "{botanicalName}" (una sola parola). Cresce nei vassoi {trays}.',
    },
    currentlyOnlyOneWord: 'Ora "{botanicalName}" (una sola parola).',
    growingInTrays: {
      one: "{botanicalName} · Cresce nel vassoio {trays}",
      other: "{botanicalName} · Cresce nei vassoi {trays}",
    },
    inYourPlantList: "{botanicalName} · Nel tuo elenco di piante",
    confirmedEmptyInMissingDetails: "Confermata vuota in Dati mancanti",
    discardPacket: "Scarta la bustina",
    saveBalance: "Salva la quantità",
    savePlant: "Salva la pianta",
    openBatch: "Apri lotto",
    copyMessage: "Copia il messaggio",
    dateYouAsked: "Data della richiesta",
    noteOptional: "Nota (facoltativa)",
    supplier2: "Fornitore",
    dateReceived: "Data di arrivo",
    copyFromLabel: "Copia dall'etichetta",
    supplierRecordSaysCheckTheLabel:
      "I dati salvati del fornitore indicano {ppHintPartB} (controlla l'etichetta).",
    lotNumber: "Numero di lotto",
    eGGbOrNl: "es. GB o NL",
    batchRecordSaysCheckTheLabel:
      "I dati salvati del lotto indicano {ppHintPartD} (controlla l'etichetta).",
    saveDateAsked: "Salva la data",
    savePassport: "Salva il passaporto",
    saveCount: "Salva il conteggio",
    openTray: "Apri vassoio",
    whatTheCostWithVat: "Costo con IVA (£): {source}",
    saveCost: "Salva il costo",
    itCostNothing: "Non è costato nulla",
    iDontKnow: "Non lo so",
    use: 'Usa "{suggestedBotanicalName}"',
    noNotAHost: "No, non è un ospite",
  },
  resolveFilterGuide: {
    hideGuide: "Nascondi la guida",
    showFullGuide: "Mostra la guida completa",
    whatToDoHere: "Cosa fare qui",
    imageDetails: "Dettagli dell'immagine",
  },
  issuePassport: {
    soldFrom: "Vendita da {labelCode}: {what}",
    recordedAsSoldTo: "{what}: vendita a {issuedTo} registrata.",
    goingTo: "Destinatario",
    alsoTakeThesePlantsOffThe: {
      one: "Togli anche questa 1 pianta dal vassoio come venduta",
      other: "Togli anche queste {count} piante dal vassoio come vendute",
    },
    issuePassport: "Emetti il passaporto",
    thePassportHasBeenIssued: "Il passaporto è stato emesso.",
    printItToGoWithThe: "Stampalo perché accompagni le piante. {saleNote}",
    printItToGoWithThe2: "Stampalo perché accompagni le piante.",
    passportIssued: "Passaporto emesso il {issuedOn}",
    plantsTo: {
      one: "1 pianta per {issuedTo}, {issuedOn}",
      other: "{count} piante per {issuedTo}, {issuedOn}",
    },
    plants: {
      one: "1 pianta, {issuedOn}",
      other: "{count} piante, {issuedOn}",
    },
    fromIssuedBy: "Da {labelCode}, emesso da {issuedBy}",
    from: "Da {labelCode}",
    notUsed: "Non usato",
    markedNotUsedOn: "Segnato come non usato il {voidedOn}: {voidReason}",
    printPassport: "Stampa il passaporto",
    markNotUsed: "Segna come non usato",
    date: "Data",
  },
  inspectionReadiness: {
    refresh: "Aggiorna",
    eGSam: "es. Sam",
    quickPick: "Scelta rapida:",
    hi: "Ciao {recipientName},",
    hello: "Ciao,",
    note: "Nota: {note}",
    sending: "Invio…",
    hideDetails: "Nascondi i dettagli",
    items: {
      one: "1 articolo",
      other: "{count} articoli",
    },
  },
} as const;
