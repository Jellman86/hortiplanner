export const places = {
  placeTotals: {
    containers: {
      Tray: {
        one: "{count} vassoio",
        other: "{count} vassoi",
      },
      GardenBed: {
        one: "{count} aiuola",
        other: "{count} aiuole",
      },
      PotGroup: {
        one: "{count} gruppo di vasi",
        other: "{count} gruppi di vasi",
      },
      BenchLot: {
        one: "{count} gruppo sfuso su un bancale",
        other: "{count} gruppi sfusi su un bancale",
      },
    },
    traysAndPots: {
      one: "{count} vassoi e vasi",
      other: "{count} vassoi e vasi",
    },
    plants: {
      one: "{count} pianta",
      other: "{count} piante",
    },
    plantsIn: {
      one: "{count} pianta in {containers}",
      other: "{count} piante in {containers}",
    },
    plantsInSomeNotCounted: {
      one: "{count} pianta in {containers}, {uncounted} ancora da contare",
      other: "{count} piante in {containers}, {uncounted} ancora da contare",
    },
    tray: "Vassoio",
    traysAndPots2: {
      one: "{present}",
      other: "vassoi e vasi",
    },
    nothingGrowing: "Niente in coltivazione",
    notCountedYet: "{containers}, ancora da contare",
    stageNotRecorded: "Fase non registrata",
    notCountedYet2: "Ancora da contare",
    andSomeNotCountedYet: "{amount}, e alcune ancora da contare",
  },
  climate: {
    minutesAgo: {
      one: "{count} minuto fa",
      other: "{count} minuti fa",
    },
    hoursAgo: {
      one: "{count} ora fa",
      other: "{count} ore fa",
    },
    daysAgo: {
      one: "{count} giorno fa",
      other: "{count} giorni fa",
    },
    justNow: "proprio ora",
    anHourAgo: "un'ora fa",
    today: "Oggi",
    n7Days: "7 giorni",
    n31Days: "31 giorni",
    climateReadingsCouldntBeLoadedJust:
      "Non è stato possibile caricare le letture del clima. Riprova tra un momento.",
    climateHistoryCouldntBeLoadedJust:
      "Non è stato possibile caricare la cronologia del clima. Riprova tra un momento.",
    climate: "Clima",
    backToClimate: "Torna al clima",
    howFarBack: "Periodo",
    loadingClimateHistory: "Caricamento della cronologia del clima…",
    temperature: "Temperatura",
    humidity: "Umidità",
    theLineIsEachHoursAverage:
      "La linea è la media di ogni ora; la fascia va dal valore più basso al più alto dell'ora. Uno spazio vuoto significa che non è arrivato nulla.",
    dayByDay: "Giorno per giorno",
    day: "Giorno",
    lowest: "Minima",
    highest: "Massima",
    thisShowsHowWarmAndDamp:
      "Mostra quanto è caldo e umido ogni spazio, in base alle letture dei sensori. Il titolare aggiunge i sensori in Impostazioni, Sensori.",
    thisShowsHowWarmAndDampOwner:
      "Mostra quanto è caldo e umido ogni spazio, in base alle letture dei sensori.",
    loadingClimateReadings: "Caricamento delle letture del clima…",
    emptyTitle: "Non ci sono ancora sensori.",
    emptyBodyOwner:
      "Aggiungi sensori di temperatura e umidità per seguire le condizioni nelle aree di coltivazione.",
    emptyBodyStaff:
      "Quando il titolare avrà configurato i sensori, qui compariranno le letture di temperatura e umidità di ogni area di coltivazione.",
    setUpSensors: "Configura i sensori",
    manageSensors: "Gestisci i sensori",
    todayTo: "Oggi da {lowestTemperature} a {highestTemperature}",
    theLastReadingWas: "Ultima lettura {age}",
    read: "Letto {age}",
    thereAreNoReadingsYet: "Non ci sono ancora letture.",
  },
  places: {
    site: "Sede",
    greenhouse: "Serra",
    polytunnel: "Tunnel",
    bench: "Bancale",
    bay: "Campata",
    standingBed: "Piazzola per vasi",
    coldFrame: "Letto freddo",
    salesArea: "Area vendita",
    area: "Area",
    seedStore: "Deposito semi",
    seedBox: "Scatola dei semi",
  },
  addPlaces: {
    mainSite: "Sede principale",
    greenhouse: "Serra",
    greenhouse1: "Serra 1",
    polytunnel: "Tunnel",
    polytunnel1: "Tunnel 1",
    bench: "Bancale",
    bench1: "Bancale 1",
    bay: "Campata",
    bay1: "Campata 1",
    bed: "Aiuola",
    bed1: "Aiuola 1",
    coldFrame: "Letto freddo",
    coldFrame1: "Letto freddo 1",
    salesArea: "Area vendita",
    area: "Area",
    yard: "Cortile",
    seedCupboard: "Armadio dei semi",
    box: "Scatola",
    box1: "Scatola 1",
    theresAlreadyAPlaceWithThat: "Lì c'è già uno spazio con quel nome.",
    pleaseCheckTheNameAndThe:
      "Controlla il nome e i numeri (fino a 50 alla volta).",
    pleaseCheckTheNameAndWhere: "Controlla il nome e dove si trova.",
    startWithTheSiteSuchAs: "Inizia dalla sede, per esempio l'azienda.",
    type: "Tipo",
    addASeedStoreFirstSo:
      "Aggiungi prima un deposito semi, così la scatola ha un posto dove stare.",
    inside: "Dentro",
    choose: "Scegli…",
    nameBeforeTheNumber: "Nome prima del numero",
    name: "Nome",
    addSeveralNumbered: "Aggiungine diversi, numerati",
    from: "Dal",
    to: "Al",
    thisAddsTo: "Verranno aggiunti da {name} {from} a {name} {to}.",
    addThesePlaces: "Aggiungi questi spazi",
    addThisPlace: "Aggiungi questo spazio",
  },
  climateChart: {
    thereAreNoReadingsForThis: "Non ci sono letture per questo periodo.",
    fromTo: "{title}: da {min} a {max}",
    to: "da {low} a {high}",
  },
  locations: {
    onTheMap: "Sulla mappa",
    thePlacesCouldntBeLoadedJust:
      "Non è stato possibile caricare gli spazi. Riprova tra un momento.",
    hasPhotos: {
      one: "{name} ha 1 foto.",
      other: "{name} ha {count} foto.",
    },
    hasPhotosTheseAreThe4: {
      one: "{name} ha 1 foto.",
      other: "{name} ha {count} foto. Queste sono le 4 più recenti.",
    },
    places: "Spazi",
    skipTheMapForNow: "Salta la mappa per ora",
    backToPlaces: "Torna agli spazi",
    photos: {
      one: "{total} foto",
      other: "{total} foto",
    },
    thereAreNoPlacesYetStart:
      "Non ci sono ancora spazi. Inizia dalla sede, per esempio l'azienda.",
    thereAreNoPlacesYetThe:
      "Non ci sono ancora spazi. Il titolare può aggiungerli in questa pagina.",
    howPlacesAndBenchesFitTogether: "come si combinano spazi e bancali",
    addAPlace: "Aggiungi uno spazio",
    loadingPlaces: "Caricamento degli spazi…",
    plantCountsForEachPlaceCouldnt:
      "Non è stato possibile caricare il numero di piante di ogni spazio. L'elenco degli spazi è comunque qui sotto.",
    added: "{name} aggiunto.",
    addedTheNewPlaces: "Nuovi spazi aggiunti.",
  },
  placeList: {
    theresAlreadyAPlaceWithThat: "Lì c'è già uno spazio con quel nome.",
    thisPlaceCantGoThereChoose:
      "Questo spazio non può andare lì. Scegline un altro o ricarica l'elenco.",
    youMovedInto: "Hai spostato {name} in {target}.",
    move: "Sposta {place}",
    dragToMoveOrChooseA: "Trascina per spostare, o scegli una destinazione",
    thisMovesThePlaceItselfSo:
      "Così si sposta lo spazio stesso, con i suoi vassoi e tutto quello che contiene. Per spostare solo i vassoi, apri lo spazio e scegli Sposta vassoi qui.",
    moveInto: "Sposta in",
    chooseAPlace: "Scegli uno spazio",
    theresNowhereElseToMoveThis:
      "Non c'è ancora un altro posto dove spostare questo spazio.",
    moveThisPlace: "Sposta questo spazio",
  },
  placeMiniMap: {
    onTheMap: "{name} sulla mappa",
    changeItOnTheMap: "Cambialo sulla mappa",
    reopenHortiplanner: "Riapri Hortiplanner",
    theMapCouldntBeLoadedJust: "Non è stato possibile caricare la mappa.",
    isntOnTheMapYet: "{name} non è ancora sulla mappa.",
    drawItOnTheMap: "Disegnalo sulla mappa",
  },
  placeOnMap: {
    skipTheMap: "Salta la mappa",
    tapThePlacesCornersFirst: "Tocca prima gli angoli dello spazio.",
    thatOutlineCouldntBeSavedIt:
      "Non è stato possibile salvare quel contorno. Servono almeno tre angoli.",
    weCouldntFindTryThePostcode:
      '"{wanted}" non è stato trovato. Prova con il codice postale o sposta la mappa a mano.',
    weCouldntFindTryAPostcode:
      '"{wanted}" non è stato trovato. Prova con un codice postale o sposta la mappa a mano.',
    addACornerHere: "Aggiungi un angolo qui",
    cornerOfTheOutline: "Angolo del contorno",
    theMapCouldntBeLoadedJust:
      "Non è stato possibile caricare la mappa. Torna indietro e riprova.",
    thisDeviceDidntSayWhereIt:
      "Questo dispositivo non ha comunicato la posizione. Consenti la posizione o usa la ricerca.",
    mapForDrawing: "Mappa per disegnare {name}",
    whereIs: "Dov'è {name}?",
    thisIsTheNurserysOwnPicture: "Questa è l'immagine caricata dal vivaio.",
    findTheAddressOrPostcode: "Cerca l'indirizzo o il codice postale",
    findAPostcode: "Cerca un codice postale",
    findIt: "Cerca",
    goToWhereIAm: "Vai alla mia posizione",
    zoomInThenTapEachCorner:
      "Ingrandisci, poi tocca uno dopo l'altro gli angoli di {name}. Tocca di nuovo il primo angolo, o premi Fine, per chiudere la forma.",
    finish: "Fine",
    undoLastCorner: "Annulla l'ultimo angolo",
    startAgain: "Ricomincia",
    dragACornerToMoveIt:
      "Trascina un angolo per spostarlo, o il punto tenue al centro di un lato per aggiungerne uno.",
    saveTheOutline: "Salva il contorno",
    isThatTheRightShape: "La forma è giusta?",
    adjustCorners: "Correggi gli angoli",
    drawItAgain: "Disegnalo di nuovo",
    thisIsAStreetMapFor:
      "Questa è una mappa stradale. Per le immagini satellitari aggiungi una chiave Esri in Impostazioni, Mappa, o carica lì una tua immagine del vivaio.",
  },
  placeView: {
    theSeedHereCouldntBeLoaded:
      "Non è stato possibile caricare i semi conservati qui. Riprova.",
    pleaseEnterANameForThis: "Inserisci un nome per questo spazio.",
    renamedTo: "Rinominato in {trimmed}.",
    onlyTheNurseryOwnerCanRename:
      "Solo il titolare del vivaio può rinominare gli spazi.",
    thePlaceCouldntBeRenamedPlease:
      "Non è stato possibile rinominare lo spazio. Riprova.",
    itCantGoThere: "Non può andare lì.",
    moveFromHereTo: "Spostare {growing} da qui a {target}?",
    movedTo: "{labelCode} spostato in {target}",
    movedTo2: "{count} spostati in {target}.",
    theseDidntMove: "Questi non sono stati spostati: {failedLabels}.",
    undoMoving: "Annulla lo spostamento di {labelCode}",
    undoSavedOnThisDeviceFor:
      "Annullamento per ora salvato su questo dispositivo: {undoneCount} tornano al loro posto.",
    undoneMovedBack: "Annullato: {undoneCount} tornati al loro posto.",
    undoSavedOnThisDeviceFor2: {
      one: "Annullamento per {count} vassoio per ora salvato su questo dispositivo.",
      other:
        "Annullamento per {count} vassoi per ora salvato su questo dispositivo.",
    },
    undoneForTrays: {
      one: "Annullato per {count} vassoio.",
      other: "Annullato per {count} vassoi.",
    },
    couldntUndoMoving:
      "Non è stato possibile annullare lo spostamento di {notUndone}. {firstReason}",
    moveTheTraysOutFirstThey:
      "Sposta prima i vassoi. Non possono stare direttamente in una sede o nel deposito semi.",
    moveTheSeedBoxesToAnother:
      "Sposta prima le scatole dei semi in un altro deposito.",
    onlySeedBoxesCanGoInside:
      "In un deposito semi o in una scatola possono stare solo scatole dei semi. Sposta prima gli altri spazi.",
    moveTheSensorsOutOfThis: "Togli prima i sensori da questo spazio.",
    moveTheMotherPlantsOutOf: "Sposta prima le piante madri da questo spazio.",
    moveTheRepeatingJobsToAnother:
      "Sposta prima le attività ripetute in un altro spazio.",
    chooseASeedStoreOrAnother:
      "Scegli un deposito semi o un'altra scatola dei semi.",
    onlySeedBoxesCanGoIn:
      "In un deposito semi o in un'altra scatola dei semi possono stare solo scatole dei semi.",
    thatDidntSavePleaseTryAgain: "Non è stato salvato. Riprova.",
    itHasPlacesInsideItPerhaps:
      "Contiene altri spazi, forse anche alcuni non più usati. Elimina prima quelli.",
    workHasBeenRecordedThereSo:
      "Lì è stato registrato del lavoro, quindi viene conservato per i registri. Segnalo invece come non più usato.",
    aSensorIsOrWasThere:
      "Lì c'è o c'era un sensore, quindi viene conservato per le letture. Segnalo invece come non più usato.",
    motherPlantsOrJobsReferTo:
      "Piante madri o attività vi fanno riferimento, quindi viene conservato. Segnalo invece come non più usato.",
    somethingHasJustBeenRecordedThere:
      "Lì è appena stato registrato qualcosa, quindi viene conservato.",
    deleteForGoodThisCantBe:
      "Eliminare {name} per sempre? Non si può annullare.",
    itCouldntBeDeletedPleaseTry: "Non è stato possibile eliminarlo. Riprova.",
    openingThisPlace: "Apertura dello spazio…",
    theresNoConnectionAndThisPlace:
      "Non c'è connessione, e questo spazio non è salvato su questo dispositivo.",
    thatPlaceCouldntBeFound: "Quello spazio non è stato trovato.",
    in: "{kind} in {path}",
    rename: "Rinomina",
    showingWhatWasLastSavedOn:
      "Senza campo vedi quello che è stato salvato per ultimo su questo dispositivo.",
    name: "Nome",
    undoThisMove: "Annulla questo spostamento",
    whatsGrowingHereIncludingInThe:
      "Cosa cresce qui, anche negli spazi interni",
    plants: {
      one: "Pianta",
      other: "Piante",
    },
    crops: {
      one: "Coltura",
      other: "Colture",
    },
    placesInside: {
      one: "Spazio interno",
      other: "Spazi interni",
    },
    plantsAtEachStage: "Piante per fase",
    traysHaventBeenCountedYetSo: {
      one: "1 vassoio non è ancora stato contato, quindi le sue piante non sono in queste cifre.",
      other:
        "{count} vassoi non sono ancora stati contati, quindi le loro piante non sono in queste cifre.",
    },
    moveTraysHere: "Sposta vassoi qui",
    checkPlantHealthHere: "Controlla la salute delle piante qui",
    moveEverything: "Sposta tutto…",
    moveAllTo: {
      one: "Sposta {growing} in",
      other: "Sposta tutto ({growing}) in",
    },
    choose: "Scegli…",
    moveThem: {
      one: "Sposta",
      other: "Sposta tutto",
    },
    printPlaceLabel: "Stampa etichetta dello spazio",
    placesInside2: {
      one: "1 spazio interno",
      other: "{count} spazi interni",
    },
    showFewerPlaces: "Mostra meno spazi",
    showAllPlaces: "Mostra tutti e {count} gli spazi",
    seedKeptHere: "Semi conservati qui",
    openInSeedStore: "Apri in Deposito semi",
    thereIsNoSeedInStock: "Qui non ci sono semi in magazzino.",
    seedStoreNeedsAConnectionTo:
      "Il deposito semi ha bisogno di una connessione per caricarsi. Ricontrolla quando hai campo.",
    lookingForSeedHere: "Ricerca dei semi qui…",
    whatsHere: "Cosa c'è qui",
    openInProduction: "Apri in Produzione",
    showingAllCrops: "Sono mostrate tutte e {count} le colture.",
    showingOfCrops: "Sono mostrate {fewestCrops} colture su {count}.",
    showFewer: "Mostra meno",
    showAllHere: "Mostra tutto qui",
    nothingIsGrowingHereAtThe: "Al momento qui non cresce nulla.",
    photos: "Foto",
    changeThisPlace: "Cambia questo spazio",
    moveInto: "Sposta in…",
    addInside: "Aggiungi all'interno",
    changeType: "Cambia tipo",
    stopUsing: "Non usare più",
    type: "Tipo",
    thereIsNowhereSuitableForThis:
      "Non c'è ancora un posto adatto per questo spazio. Aggiungi un deposito semi per una scatola o una sede per gli altri spazi.",
    putItInside: "Mettilo dentro",
    aSiteStandsOnItsOwn:
      "Una sede sta da sola, quindi non sarà più dentro un altro spazio. Quello che contiene resta dov'è.",
    itsLabelNumberStaysTheSame:
      "Il numero dell'etichetta resta lo stesso, quindi le etichette già stampate funzionano ancora.",
    thisChangesWhetherTraysHereOr:
      "Questo cambia se i vassoi qui, o negli spazi interni, contano come coltura protetta per i passaporti delle piante.",
    moveIt: "Sposta",
  },
} as const;
