export const places = {
  placeTotals: {
    containers: {
      Tray: {
        one: "{count} Schale",
        other: "{count} Schalen",
      },
      GardenBed: {
        one: "{count} Gartenbeet",
        other: "{count} Gartenbeete",
      },
      PotGroup: {
        one: "{count} Topfgruppe",
        other: "{count} Topfgruppen",
      },
      BenchLot: {
        one: "{count} lose Gruppe auf einem Tisch",
        other: "{count} lose Gruppen auf einem Tisch",
      },
    },
    traysAndPots: {
      one: "{count} Schalen und Töpfe",
      other: "{count} Schalen und Töpfe",
    },
    plants: {
      one: "{count} Pflanze",
      other: "{count} Pflanzen",
    },
    plantsIn: {
      one: "{count} Pflanze in {containers}",
      other: "{count} Pflanzen in {containers}",
    },
    plantsInSomeNotCounted: {
      one: "{count} Pflanze in {containers}, {uncounted} noch nicht gezählt",
      other: "{count} Pflanzen in {containers}, {uncounted} noch nicht gezählt",
    },
    tray: "Schale",
    traysAndPots2: {
      one: "{present}",
      other: "Schalen und Töpfe",
    },
    nothingGrowing: "Hier wächst nichts",
    notCountedYet: "{containers}, noch nicht gezählt",
    stageNotRecorded: "Stadium nicht erfasst",
    notCountedYet2: "Noch nicht gezählt",
    andSomeNotCountedYet: "{amount}, einige noch nicht gezählt",
  },
  climate: {
    minutesAgo: {
      one: "vor {count} Minute",
      other: "vor {count} Minuten",
    },
    hoursAgo: {
      one: "vor {count} Stunde",
      other: "vor {count} Stunden",
    },
    daysAgo: {
      one: "vor {count} Tag",
      other: "vor {count} Tagen",
    },
    justNow: "gerade eben",
    anHourAgo: "vor einer Stunde",
    today: "Heute",
    n7Days: "7 Tage",
    n31Days: "31 Tage",
    climateReadingsCouldntBeLoadedJust:
      "Die Klimawerte konnten gerade nicht geladen werden. Bitte versuche es gleich noch einmal.",
    climateHistoryCouldntBeLoadedJust:
      "Der Klimaverlauf konnte gerade nicht geladen werden. Bitte versuche es gleich noch einmal.",
    climate: "Klima",
    backToClimate: "Zurück zum Klima",
    howFarBack: "Zeitraum",
    loadingClimateHistory: "Klimaverlauf wird geladen…",
    temperature: "Temperatur",
    humidity: "Luftfeuchte",
    theLineIsEachHoursAverage:
      "Die Linie zeigt den Mittelwert jeder Stunde, die Fläche reicht vom niedrigsten bis zum höchsten Wert der Stunde. Bei einer Lücke kam nichts an.",
    dayByDay: "Tag für Tag",
    day: "Tag",
    lowest: "Niedrigster Wert",
    highest: "Höchster Wert",
    thisShowsHowWarmAndDamp:
      "Hier siehst du, wie warm und feucht es an jedem Standort ist, nach den Werten der Sensoren. Der Inhaber fügt Sensoren unter Einstellungen, Sensoren hinzu.",
    thisShowsHowWarmAndDampOwner:
      "Hier siehst du, wie warm und feucht es an jedem Standort ist, nach den Werten der Sensoren.",
    loadingClimateReadings: "Klimawerte werden geladen…",
    emptyTitle: "Es gibt noch keine Sensoren.",
    emptyBodyOwner:
      "Füge Sensoren für Temperatur und Luftfeuchte hinzu, um die Bedingungen in deinen Kulturflächen zu verfolgen.",
    emptyBodyStaff:
      "Sobald der Inhaber Sensoren eingerichtet hat, erscheinen hier Temperatur und Luftfeuchte für jede Kulturfläche.",
    setUpSensors: "Sensoren einrichten",
    manageSensors: "Sensoren verwalten",
    todayTo: "Heute {lowestTemperature} bis {highestTemperature}",
    theLastReadingWas: "Letzte Messung {age}",
    read: "Gemessen {age}",
    thereAreNoReadingsYet: "Es gibt noch keine Messwerte.",
  },
  places: {
    site: "Gelände",
    greenhouse: "Gewächshaus",
    polytunnel: "Folientunnel",
    bench: "Tisch",
    bay: "Abteil",
    standingBed: "Stellfläche",
    coldFrame: "Frühbeet",
    salesArea: "Verkaufsfläche",
    area: "Bereich",
    seedStore: "Saatgutlager",
    seedBox: "Saatgutbox",
  },
  addPlaces: {
    mainSite: "Hauptgelände",
    greenhouse: "Gewächshaus",
    greenhouse1: "Gewächshaus 1",
    polytunnel: "Folientunnel",
    polytunnel1: "Folientunnel 1",
    bench: "Tisch",
    bench1: "Tisch 1",
    bay: "Abteil",
    bay1: "Abteil 1",
    bed: "Beet",
    bed1: "Beet 1",
    coldFrame: "Frühbeet",
    coldFrame1: "Frühbeet 1",
    salesArea: "Verkaufsfläche",
    area: "Bereich",
    yard: "Hof",
    seedCupboard: "Saatgutschrank",
    box: "Box",
    box1: "Box 1",
    theresAlreadyAPlaceWithThat:
      "Dort gibt es schon einen Standort mit diesem Namen.",
    pleaseCheckTheNameAndThe:
      "Bitte prüfe den Namen und die Nummern (höchstens 50 auf einmal).",
    pleaseCheckTheNameAndWhere: "Bitte prüfe den Namen und wohin er gehört.",
    startWithTheSiteSuchAs: "Beginne mit dem Gelände, zum Beispiel dem Hof.",
    type: "Art",
    addASeedStoreFirstSo:
      "Füge zuerst ein Saatgutlager hinzu, damit die Box einen Platz hat.",
    inside: "Gehört zu",
    choose: "Auswählen…",
    nameBeforeTheNumber: "Name vor der Nummer",
    name: "Name",
    addSeveralNumbered: "Mehrere nummeriert hinzufügen",
    from: "Von",
    to: "Bis",
    thisAddsTo: "Hinzugefügt werden {name} {from} bis {name} {to}.",
    addThesePlaces: "Diese Standorte hinzufügen",
    addThisPlace: "Diesen Standort hinzufügen",
  },
  climateChart: {
    thereAreNoReadingsForThis: "Für diese Zeit gibt es keine Messwerte.",
    fromTo: "{title}: von {min} bis {max}",
    to: "{low} bis {high}",
  },
  locations: {
    onTheMap: "Auf der Karte",
    thePlacesCouldntBeLoadedJust:
      "Die Standorte konnten gerade nicht geladen werden. Bitte versuche es gleich noch einmal.",
    hasPhotos: {
      one: "{name} hat 1 Foto.",
      other: "{name} hat {count} Fotos.",
    },
    hasPhotosTheseAreThe4: {
      one: "{name} hat 1 Foto.",
      other: "{name} hat {count} Fotos. Das sind die 4 neuesten.",
    },
    places: "Standorte",
    skipTheMapForNow: "Karte vorerst überspringen",
    backToPlaces: "Zurück zu den Standorten",
    photos: {
      one: "{total} Foto",
      other: "{total} Fotos",
    },
    thereAreNoPlacesYetStart:
      "Es gibt noch keine Standorte. Beginne mit dem Gelände, zum Beispiel dem Hof.",
    thereAreNoPlacesYetThe:
      "Es gibt noch keine Standorte. Der Inhaber kann sie auf dieser Seite hinzufügen.",
    howPlacesAndBenchesFitTogether: "wie Standorte und Tische zusammengehören",
    addAPlace: "Standort hinzufügen",
    loadingPlaces: "Standorte werden geladen…",
    plantCountsForEachPlaceCouldnt:
      "Die Pflanzenzahlen der Standorte konnten gerade nicht geladen werden. Die Liste der Standorte steht trotzdem unten.",
    added: "{name} hinzugefügt.",
    addedTheNewPlaces: "Neue Standorte hinzugefügt.",
  },
  placeList: {
    theresAlreadyAPlaceWithThat:
      "Dort gibt es schon einen Standort mit diesem Namen.",
    thisPlaceCantGoThereChoose:
      "Dieser Standort kann nicht dorthin. Wähle einen anderen oder lade die Liste neu.",
    youMovedInto: "Du hast {name} nach {target} verschoben.",
    move: "{place} verschieben",
    dragToMoveOrChooseA: "Zum Verschieben ziehen oder ein Ziel wählen",
    thisMovesThePlaceItselfSo:
      "Verschoben wird der Standort selbst, mit seinen Schalen und allem, was darin ist. Um nur Schalen umzustellen, öffne den Standort und wähle „Schalen hierher umstellen“.",
    moveInto: "Verschieben nach",
    chooseAPlace: "Standort wählen",
    theresNowhereElseToMoveThis:
      "Für diesen Standort gibt es noch kein anderes Ziel.",
    moveThisPlace: "Diesen Standort verschieben",
  },
  placeMiniMap: {
    onTheMap: "{name} auf der Karte",
    changeItOnTheMap: "Auf der Karte ändern",
    reopenHortiplanner: "Hortiplanner neu öffnen",
    theMapCouldntBeLoadedJust: "Die Karte konnte gerade nicht geladen werden.",
    isntOnTheMapYet: "{name} ist noch nicht auf der Karte.",
    drawItOnTheMap: "Auf der Karte einzeichnen",
  },
  placeOnMap: {
    skipTheMap: "Karte überspringen",
    tapThePlacesCornersFirst: "Tippe zuerst auf die Ecken des Standorts.",
    thatOutlineCouldntBeSavedIt:
      "Dieser Umriss konnte nicht gespeichert werden. Er braucht mindestens drei Ecken.",
    weCouldntFindTryThePostcode:
      "„{wanted}“ wurde nicht gefunden. Versuche es mit der Postleitzahl oder verschiebe die Karte von Hand.",
    weCouldntFindTryAPostcode:
      "„{wanted}“ wurde nicht gefunden. Versuche es mit einer Postleitzahl oder verschiebe die Karte von Hand.",
    addACornerHere: "Hier eine Ecke hinzufügen",
    cornerOfTheOutline: "Ecke des Umrisses",
    theMapCouldntBeLoadedJust:
      "Die Karte konnte gerade nicht geladen werden. Bitte geh zurück und versuche es noch einmal.",
    thisDeviceDidntSayWhereIt:
      "Dieses Gerät hat seinen Standort nicht verraten. Erlaube die Ortung oder nutze die Suche.",
    mapForDrawing: "Karte zum Einzeichnen von {name}",
    whereIs: "Wo ist {name}?",
    thisIsTheNurserysOwnPicture: "Das ist das eigene Bild der Gärtnerei.",
    findTheAddressOrPostcode: "Adresse oder Postleitzahl suchen",
    findAPostcode: "Postleitzahl suchen",
    findIt: "Suchen",
    goToWhereIAm: "Zu meiner Position",
    zoomInThenTapEachCorner:
      "Zoome heran und tippe dann nacheinander auf jede Ecke von {name}. Tippe noch einmal auf die erste Ecke oder auf „Fertig“, um die Form zu schließen.",
    finish: "Fertig",
    undoLastCorner: "Letzte Ecke rückgängig machen",
    startAgain: "Neu beginnen",
    dragACornerToMoveIt:
      "Ziehe eine Ecke, um sie zu verschieben, oder den blassen Punkt in der Mitte einer Seite, um eine Ecke hinzuzufügen.",
    saveTheOutline: "Umriss speichern",
    isThatTheRightShape: "Stimmt die Form so?",
    adjustCorners: "Ecken anpassen",
    drawItAgain: "Neu zeichnen",
    thisIsAStreetMapFor:
      "Das ist eine Straßenkarte. Für Satellitenbilder füge unter Einstellungen, Karte einen Esri-Schlüssel hinzu oder lade dort ein eigenes Bild der Gärtnerei hoch.",
  },
  placeView: {
    theSeedHereCouldntBeLoaded:
      "Das Saatgut hier konnte nicht geladen werden. Bitte versuche es noch einmal.",
    pleaseEnterANameForThis: "Bitte gib einen Namen für diesen Standort ein.",
    renamedTo: "Umbenannt in {trimmed}.",
    onlyTheNurseryOwnerCanRename:
      "Nur der Inhaber der Gärtnerei kann Standorte umbenennen.",
    thePlaceCouldntBeRenamedPlease:
      "Der Standort konnte nicht umbenannt werden. Bitte versuche es noch einmal.",
    itCantGoThere: "Dorthin geht es nicht.",
    moveFromHereTo: "{growing} von hier nach {target} umstellen?",
    movedTo: "{labelCode} nach {target} umgestellt",
    movedTo2: "{count} nach {target} umgestellt.",
    theseDidntMove: "Diese wurden nicht umgestellt: {failedLabels}.",
    undoMoving: "Umstellen von {labelCode} rückgängig machen",
    undoSavedOnThisDeviceFor:
      "Rückgängigmachen vorerst auf diesem Gerät gespeichert: {undoneCount} werden zurückgestellt.",
    undoneMovedBack: "Rückgängig gemacht: {undoneCount} zurückgestellt.",
    undoSavedOnThisDeviceFor2: {
      one: "Rückgängigmachen für {count} Schale vorerst auf diesem Gerät gespeichert.",
      other:
        "Rückgängigmachen für {count} Schalen vorerst auf diesem Gerät gespeichert.",
    },
    undoneForTrays: {
      one: "Für {count} Schale rückgängig gemacht.",
      other: "Für {count} Schalen rückgängig gemacht.",
    },
    couldntUndoMoving:
      "Das Umstellen von {notUndone} konnte nicht rückgängig gemacht werden. {firstReason}",
    moveTheTraysOutFirstThey:
      "Stelle zuerst die Schalen um. Direkt auf dem Gelände oder im Saatgutlager können sie nicht stehen.",
    moveTheSeedBoxesToAnother:
      "Verschiebe zuerst die Saatgutboxen in ein anderes Lager.",
    onlySeedBoxesCanGoInside:
      "In ein Saatgutlager oder eine Box passen nur Saatgutboxen. Verschiebe zuerst die anderen Standorte.",
    moveTheSensorsOutOfThis:
      "Verschiebe zuerst die Sensoren von diesem Standort.",
    moveTheMotherPlantsOutOf:
      "Stelle zuerst die Mutterpflanzen von diesem Standort um.",
    moveTheRepeatingJobsToAnother:
      "Verschiebe zuerst die wiederkehrenden Aufgaben an einen anderen Standort.",
    chooseASeedStoreOrAnother:
      "Wähle ein Saatgutlager oder eine andere Saatgutbox.",
    onlySeedBoxesCanGoIn:
      "In ein Saatgutlager oder eine andere Saatgutbox passen nur Saatgutboxen.",
    thatDidntSavePleaseTryAgain:
      "Das wurde nicht gespeichert. Bitte versuche es noch einmal.",
    itHasPlacesInsideItPerhaps:
      "Darin gibt es weitere Standorte, vielleicht auch nicht mehr genutzte. Lösche diese zuerst.",
    workHasBeenRecordedThereSo:
      "Dort wurde Arbeit erfasst, deshalb bleibt der Standort für die Unterlagen erhalten. Kennzeichne ihn stattdessen als nicht mehr genutzt.",
    aSensorIsOrWasThere:
      "Dort ist oder war ein Sensor, deshalb bleibt der Standort für die Messwerte erhalten. Kennzeichne ihn stattdessen als nicht mehr genutzt.",
    motherPlantsOrJobsReferTo:
      "Mutterpflanzen oder Aufgaben beziehen sich darauf, deshalb bleibt er erhalten. Kennzeichne ihn stattdessen als nicht mehr genutzt.",
    somethingHasJustBeenRecordedThere:
      "Dort wurde gerade etwas erfasst, deshalb bleibt er erhalten.",
    deleteForGoodThisCantBe:
      "{name} endgültig löschen? Das lässt sich nicht rückgängig machen.",
    itCouldntBeDeletedPleaseTry:
      "Das Löschen hat nicht geklappt. Bitte versuche es noch einmal.",
    openingThisPlace: "Standort wird geöffnet…",
    theresNoConnectionAndThisPlace:
      "Es gibt keine Verbindung, und dieser Standort ist nicht auf diesem Gerät gespeichert.",
    thatPlaceCouldntBeFound: "Dieser Standort wurde nicht gefunden.",
    in: "{kind} in {path}",
    rename: "Umbenennen",
    showingWhatWasLastSavedOn:
      "Ohne Empfang siehst du hier, was zuletzt auf diesem Gerät gespeichert wurde.",
    name: "Name",
    undoThisMove: "Umstellen rückgängig machen",
    whatsGrowingHereIncludingInThe:
      "Was hier wächst, auch an den Standorten darin",
    plants: {
      one: "Pflanze",
      other: "Pflanzen",
    },
    crops: {
      one: "Kultur",
      other: "Kulturen",
    },
    placesInside: {
      one: "Standort darin",
      other: "Standorte darin",
    },
    plantsAtEachStage: "Pflanzen je Stadium",
    traysHaventBeenCountedYetSo: {
      one: "1 Schale ist noch nicht gezählt, ihre Pflanzen fehlen in diesen Zahlen.",
      other:
        "{count} Schalen sind noch nicht gezählt, ihre Pflanzen fehlen in diesen Zahlen.",
    },
    moveTraysHere: "Schalen hierher umstellen",
    checkPlantHealthHere: "Pflanzengesundheit hier prüfen",
    moveEverything: "Alles umstellen…",
    moveAllTo: {
      one: "{growing} umstellen nach",
      other: "Alles umstellen ({growing}) nach",
    },
    choose: "Auswählen…",
    moveThem: {
      one: "Umstellen",
      other: "Alle umstellen",
    },
    printPlaceLabel: "Standortetikett drucken",
    placesInside2: {
      one: "1 Standort darin",
      other: "{count} Standorte darin",
    },
    showFewerPlaces: "Weniger Standorte zeigen",
    showAllPlaces: "Alle {count} Standorte zeigen",
    seedKeptHere: "Hier gelagertes Saatgut",
    openInSeedStore: "Im Saatgutlager öffnen",
    thereIsNoSeedInStock: "Hier ist kein Saatgut auf Lager.",
    seedStoreNeedsAConnectionTo:
      "Das Saatgutlager braucht zum Laden eine Verbindung. Schau noch einmal nach, wenn du Empfang hast.",
    lookingForSeedHere: "Saatgut wird hier gesucht…",
    whatsHere: "Was hier ist",
    openInProduction: "In Produktion öffnen",
    showingAllCrops: "Alle {count} Kulturen werden gezeigt.",
    showingOfCrops: "{fewestCrops} von {count} Kulturen werden gezeigt.",
    showFewer: "Weniger zeigen",
    showAllHere: "Alles hier zeigen",
    nothingIsGrowingHereAtThe: "Hier wächst gerade nichts.",
    photos: "Fotos",
    changeThisPlace: "Diesen Standort ändern",
    moveInto: "Verschieben nach…",
    addInside: "Darin hinzufügen",
    changeType: "Art ändern",
    stopUsing: "Nicht mehr verwenden",
    type: "Art",
    thereIsNowhereSuitableForThis:
      "Für diesen Standort gibt es noch keinen passenden Platz. Füge für eine Box ein Saatgutlager hinzu oder für andere Standorte ein Gelände.",
    putItInside: "Gehört zu",
    aSiteStandsOnItsOwn:
      "Ein Gelände steht für sich und gehört dann nicht mehr zu einem anderen Standort. Was darin ist, bleibt, wo es ist.",
    itsLabelNumberStaysTheSame:
      "Die Etikettennummer bleibt gleich, schon gedruckte Etiketten funktionieren also weiter.",
    thisChangesWhetherTraysHereOr:
      "Damit ändert sich, ob Schalen hier und an Standorten darin für Pflanzenpässe als geschützt angebaut gelten.",
    moveIt: "Umstellen",
  },
} as const;
