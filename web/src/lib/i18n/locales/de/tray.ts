export const tray = {
  stages: {
    Sown: "Ausgesät",
    Cuttings: "Stecklinge",
    BoughtIn: "Zugekauft",
    Germinated: "Gekeimt",
    PrickedOut: "Pikiert",
    PottedOn: "Umgetopft",
    Ready: "Verkaufsfertig",
    notRecorded: "Nicht erfasst",
  },
  timeAtStage: {
    today: "heute",
    days: {
      one: "{count} Tag",
      other: "{count} Tage",
    },
  },
  chipTrays: {
    one: "{count} Schale",
    other: "{count} Schalen",
  },
  purpose: {
    ForSale: {
      label: "Zum Verkauf",
      shortLabel: "Zum Verkauf",
      hint: "Pflanzen, die für den Direktverkauf oder auf Kundenrechnungen gezogen werden.",
    },
    DisplayOrSeedSaving: {
      label: "Schau / Saatgut",
      shortLabel: "Schau / Saatgut",
      hint: "Bleibt für Schaubeete oder zur Saatgutgewinnung in der Gärtnerei. Wird weiter kontrolliert, aber nie als fertig markiert oder verkauft.",
    },
    PersonalUse: {
      label: "Eigenbedarf",
      shortLabel: "Eigenbedarf",
      hint: "Privater Garten oder Familie. Bleibt außerhalb von Verkauf, Kosten und gewerblichen Prüflisten.",
    },
  },
  containerKinds: {
    Tray: "Schale",
    PotGroup: "Topfgruppe",
    BenchLot: "Lose Gruppe auf einem Tisch",
    GardenBed: "Gartenbeet",
  },
  containerKindsPlural: {
    Tray: "Schalen",
    PotGroup: "Topfgruppen",
    BenchLot: "lose Gruppen auf einem Tisch",
    GardenBed: "Gartenbeete",
  },
  sowing: {
    choices: {
      Counted: "Ich habe sie gezählt",
      About: "Ungefähr…",
      Grams: "Nach Gewicht",
      Packet: "Eine Tüte",
      Unknown: "Weiß nicht",
    },
    packetShares: {
      Whole: "Ganze Tüte",
      Half: "Hälfte",
      Part: "Teil",
    },
    aboutSeeds: {
      one: "etwa {count} Samen",
      other: "etwa {count} Samen",
    },
    grams: "{amount} g",
    wholePacket: "eine ganze Tüte",
    wholePackets: {
      one: "{count} ganze Tüte",
      other: "{count} ganze Tüten",
    },
    halfPacket: "eine halbe Tüte",
    partPacket: "ein Teil einer Tüte",
    notKnown: "unbekannt",
    notKnownCap: "Unbekannt",
    amountNotKnown: "Menge unbekannt",
    aboutSeedsOf: {
      one: "Etwa {count} Samen",
      other: "Etwa {count} Samen",
    },
    gramsOf: "{amount} g von",
    aPacketOf: "Eine Tüte",
    packetsOf: {
      one: "{count} Tüte",
      other: "{count} Tüten",
    },
    halfPacketOf: "Eine halbe Tüte",
    partPacketOf: "Ein Teil einer Tüte",
    someOf: "Etwas",
    aboutLine: "Etwa {count}",
  },
  layout: {
    inLayout: "In {layout}",
    inLayoutCells: "In {layout} Zellen",
    inLayoutLower: "in {layout}",
    inLayoutCellsLower: "in {layout} Zellen",
    halfSeedTray: "Eine halbe Saatschale",
    halfSeedTrayLower: "eine halbe Saatschale",
    halfModuleTray: "Eine halbe Multitopfplatte mit {cells}",
    halfModuleTrayLower: "eine halbe Multitopfplatte mit {cells} Zellen",
    seedTrays: {
      one: "{amount} Saatschale",
      other: "{amount} Saatschalen",
    },
    moduleTrays: {
      one: "{amount} Multitopfplatte mit {cells} Zellen",
      other: "{amount} Multitopfplatten mit {cells} Zellen",
    },
    cellsUsedIn: {
      one: "{count} Zelle genutzt in {trays}",
      other: "{count} Zellen genutzt in {trays}",
    },
    halfATray: "einer halben Schale",
    traysCount: {
      one: "{amount} Schale",
      other: "{amount} Schalen",
    },
    cellsUsedOutOf: {
      one: "{count} Zelle von {capacity} genutzt in {trays}.",
      other: "{count} Zellen von {capacity} genutzt in {trays}.",
    },
    plantsWontFit:
      "{plants} Pflanzen passen nicht in {trays} mit je {cells} Zellen. Füge Schalen hinzu oder prüfe die Anzahl.",
  },
  lossReasons: {
    FailedToGerminate: "Nicht gekeimt",
    DampingOff: "Umfallkrankheit",
    Pest: "Schädling",
    Disease: "Krankheit",
    Frost: "Frost",
    Other: "Sonstiges",
  },
  outcomes: {
    signedOut: "Du wurdest abgemeldet. Bitte melde dich erneut an.",
    belowZero:
      "So viele sind hier nicht vorhanden. Prüfe die Zahl oder zähle den Bestand.",
    belowZeroBeforeCount:
      "So viele Pflanzen waren zu diesem früheren Zeitpunkt, vor einer späteren Zählung, nicht in der Schale. Prüfe Datum und Zahl oder öffne den Verlauf der Schale, um frühere Arbeit und Zählung zu prüfen.",
    belowZeroBeforeCountCorrect:
      "Diese Änderung lässt sich nicht speichern, weil dann vor einer späteren Zählung weniger als null Pflanzen in der Schale wären. Öffne den Verlauf der Schale, um frühere Arbeit und Zählung zu prüfen.",
    notInContainer:
      "Diese Pflanze ist nicht in dieser Schale. Bitte starte neu beim Etikett.",
    idInUse:
      "Das kam mit einem anderen Eintrag durcheinander. Bitte erfasse es noch einmal.",
    soldByInvoice:
      "Ein Verkauf lässt sich hier nicht rückgängig machen. Hebe ihn unter Kundenrechnungen mit einer Gutschrift auf.",
    beforeStart:
      "Dieser Tag liegt vor dem Start dieser Schale. Wähle einen späteren Tag.",
    seedOnly:
      "Dann stünde eine Schale in einem Saatgutlager oder einer Saatgutbox. Stelle sie zuerst in ein Gewächshaus, auf einen Tisch oder ein Beet.",
    onSite:
      "Dann stünde eine Schale direkt auf einem Gesamtstandort, was nicht möglich ist. Stelle sie zuerst in ein Gewächshaus, auf einen Tisch oder ein Beet.",
    notCountedSold:
      "Diese Schale wurde noch nicht gezählt. Bitte zähle sie zuerst, bevor du einen Verkauf erfasst.",
    notCounted:
      "Diese Schale hat noch niemand gezählt. Öffne sie erneut und gib an, wie viele du entnommen hast und wie viele noch da sind.",
    nowCountedTransfer:
      "Jemand hat diese Schale inzwischen gezählt. Öffne sie erneut, um vom gezählten Bestand zu entnehmen.",
    nowCounted:
      "Jemand hat diese Schale inzwischen gezählt. Öffne sie erneut und gib an, wie viele verloren gingen.",
    noLongerSown:
      "Diese Schale ist in der Produktion nicht mehr im Stadium Ausgesät. Öffne die Schale, um zu sehen, was erfasst wurde.",
    answered:
      "Jemand hat bereits angegeben, was diese Charge gekostet hat, daher wurde deine Angabe nicht gespeichert. Der Inhaber kann sie bei Bedarf ändern.",
    suppliesUsed:
      "Mache zuerst das für diese Charge verwendete Material in Produktion rückgängig, bevor du den Start rückgängig machst.",
    countedSince:
      "Das lässt sich noch nicht rückgängig machen, weil die Pflanzen seitdem gezählt wurden. Öffne die Schale, in die sie kamen, mach die Zählung im Verlauf rückgängig und dann das hier.",
    examinedForPassport:
      "Diese Kontrolle gehört zu einem Pflanzenpass und kann nicht rückgängig gemacht werden.",
    seedStockUnavailable:
      "Diese Samentüte ist schon aufgebraucht oder entsorgt. Wähle eine andere oder sieh im Saatgutlager nach.",
    exceedsRemainingSeed:
      "Für diesen Saatgutposten ist nicht genug Restmenge für diese Aussaat vermerkt. Bestätige den Bestand oder erfasse die Aussaat ohne Mengenabzug.",
    plantHealthHold:
      "Für diese Pflanzen gilt eine Pflanzengesundheitssperre. Halte sie isoliert und kontaktiere die APHA, bevor du sie umstellst, verkaufst oder behandelst.",
    notForSaleSold:
      "Chargen für Schau, Saatgutgewinnung oder Eigenbedarf können nicht verkauft werden. Ändere zuerst den Zweck der Charge, wenn sie verkauft werden soll.",
    notForSaleReady:
      "Chargen für Schau, Saatgutgewinnung oder Eigenbedarf können nicht als verkaufsfertig markiert werden.",
    alreadyCorrected: "Das wurde bereits korrigiert.",
    storageFailed:
      "Dieses Gerät konnte die Arbeit nicht speichern. Lass diesen Bildschirm offen und versuche es mit Verbindung erneut.",
    storageUncertain:
      "Der Speicher dieses Geräts ist voll und die Antwort ging verloren, vielleicht ist diese Arbeit also schon gespeichert. Sieh unter „Arbeit erfassen“ bei „Zuletzt“ oder im Verlauf der Schale nach oder versuche es jetzt noch einmal.",
    serverError:
      "Beim Speichern ist in Hortiplanner ein Problem aufgetreten. Du kannst es noch einmal versuchen.",
    rejected:
      "Das wurde nicht angenommen. Bitte prüfe die Eingabe und versuche es erneut.",
    undoDepends:
      "Das kann nicht rückgängig gemacht werden, weil spätere Arbeit darauf aufbaut.",
    undoDependsFirst:
      "Das lässt sich nicht rückgängig machen, weil spätere Arbeit darauf aufbaut. Mach zuerst die spätere Arbeit rückgängig.",
    undoBelowZeroBeforeCount:
      "Das lässt sich nicht rückgängig machen, weil dann vor einer späteren Zählung weniger als null Pflanzen in der Schale wären. Öffne den Verlauf der Schale, um frühere Arbeit und Zählung zu prüfen.",
    undoCountedHereFirst:
      "Das lässt sich noch nicht rückgängig machen, weil die Pflanzen seitdem gezählt wurden. Mach zuerst die Zählung rückgängig und dann das hier.",
    countedSinceNote:
      " Die Schale wurde danach gezählt, daher bleibt ihre gezählte Stückzahl bestehen.",
  },
  hardiness: {
    H1a: "H1a, über 15 °C halten",
    H1b: "H1b, über 10 °C halten",
    H1c: "H1c, über 5 °C halten",
    H2: "H2, verträgt bis 1 °C",
    H3: "H3, winterhart bis -5 °C",
    H4: "H4, winterhart bis -10 °C",
    H5: "H5, winterhart bis -15 °C",
    H6: "H6, winterhart bis -20 °C",
    H7: "H7, winterhart unter -20 °C",
  },
  recent: {
    alreadyGrowingSeed:
      "{quantity} {plant} eingetragen, schon im Wachstum, aus Samen (Startdatum unbekannt){where}{inTrays}",
    alreadyGrowingBoughtIn:
      "{quantity} {plant} eingetragen, schon im Wachstum (zugekauft, Startdatum unbekannt){where}{inTrays}",
    alreadyGrowingCuttings:
      "{quantity} {plant} eingetragen, schon im Wachstum, aus Stecklingen (Startdatum unbekannt){where}{inTrays}",
    alreadyGrowingOther:
      "{quantity} {plant} eingetragen, schon im Wachstum (Startdatum unbekannt){where}{inTrays}",
    sowedUncounted: "{plant}{where}{inTrays} ausgesät",
    sowedCounted: "{quantity} {plant}{where}{inTrays} ausgesät",
    received: "{quantity} {plant}{where}{inTrays} eingebucht",
    cuttings: "{quantity} Stecklinge von {plant}{where}{inTrays} genommen",
    lostAll: "Alle {plant} verloren ({reason})",
    lostSome: "Einige {plant} verloren ({reason})",
    lostCount: "{quantity} {plant} verloren ({reason})",
    moved: "{code}{where} umgestellt",
    pottedOn: "{quantity} {plant}{inTrays} umgetopft",
    prickedOut: "{quantity} {plant}{inTrays} pikiert",
    counted: "{code} gezählt",
    germinated: "{code} gekeimt",
    ready: "{code} als verkaufsfertig markiert",
    treated: "{code} mit {product} behandelt",
    examinedHold: "{code} unter Pflanzengesundheitssperre gestellt",
    examinedAphaReported: "Meldung an die APHA für {code} eingetragen",
    examinedReleased: "Pflanzengesundheitssperre für {code} aufgehoben",
    examinedReleasedMistake:
      "Pflanzengesundheitssperre für {code} beendet, weil irrtümlich eingetragen",
    examinedMinor: "Kleines Pflanzengesundheitsproblem bei {code} vermerkt",
    examinedPassport: "{code} für einen Pflanzenpass kontrolliert",
    examined: "{code} kontrolliert",
    note: "Notiz zu {code}",
    soldTray: "{quantity} {plant} aus {code} verkauft",
    soldInvoice: "{quantity} {plant} auf Rechnung verkauft",
    creditReturnWithNumber:
      "{what} nach Stornierung von Rechnung {number} zurückgebucht",
    creditReturnGeneric: "{what} nach Rechnungsstornierung zurückgebucht",
    group: {
      treatedWith: {
        one: "1 Schale mit {product} behandelt",
        other: "{count} Schalen mit {product} behandelt",
      },
      treated: {
        one: "1 Schale behandelt",
        other: "{count} Schalen behandelt",
      },
      movedTo: {
        one: "{count} Schale nach {place} umgestellt",
        other: "{count} Schalen nach {place} umgestellt",
      },
      moved: {
        one: "{count} Schale umgestellt",
        other: "{count} Schalen umgestellt",
      },
      ready: {
        one: "1 Schale als verkaufsfertig eingetragen",
        other: "{count} Schalen als verkaufsfertig eingetragen",
      },
      germinated: {
        one: "1 Schale als gekeimt eingetragen",
        other: "{count} Schalen als gekeimt eingetragen",
      },
      note: {
        one: "Notiz zu 1 Schale hinzugefügt",
        other: "Notiz zu {count} Schalen hinzugefügt",
      },
      lostAll: {
        one: "Alle Pflanzen in 1 Schale als verloren eingetragen",
        other: "Alle Pflanzen in {count} Schalen als verloren eingetragen",
      },
      other: {
        one: "1 Arbeit",
        other: "{count} Arbeiten",
      },
    },
  },
  actions: {
    lost: "Verlust",
    move: "Umstellen",
    potOn: "Umtopfen",
    prickOut: "Pikieren",
    count: "Zählen",
    treat: "Behandelt",
    note: "Notiz",
    passports: "Pflanzenpässe",
    plantHealth: "Pflanzengesundheitskontrolle",
    germinated: "Gekeimt",
    ready: "Verkaufsfertig",
    sold: "Verkauft",
  },
  when: {
    today: "heute",
    yesterday: "gestern",
    daysAgo: {
      one: "vor {count} Tag",
      other: "vor {count} Tagen",
    },
  },
  history: {
    alreadyGrowingSeed:
      "Schon im Wachstum eingetragen, aus Samen: {quantity} (Startdatum unbekannt)",
    alreadyGrowingBoughtIn:
      "Schon im Wachstum eingetragen (zugekauft): {quantity} (Startdatum unbekannt)",
    alreadyGrowingCuttings:
      "Schon im Wachstum eingetragen, aus Stecklingen: {quantity} (Startdatum unbekannt)",
    alreadyGrowingOther:
      "Schon im Wachstum eingetragen: {quantity} (Startdatum unbekannt)",
    sownMeasure: "Ausgesät: {measure}",
    sownBare: "Ausgesät",
    sownCount: "Ausgesät: {quantity}",
    arrived: "Eingetroffen: {quantity}",
    cuttingsTaken: "Stecklinge genommen: {quantity}",
    germinated: "Gekeimt",
    prickedOutUncounted: "Pikiert: {quantity} (Rest ungezählt gelassen)",
    prickedOutHere: "Hierher pikiert: {quantity}{into}",
    prickedOut: "Pikiert: {quantity}",
    pottedOnUncounted: "Umgetopft: {quantity} (Rest ungezählt gelassen)",
    pottedOnHere: "Hierher umgetopft: {quantity}{into}",
    pottedOn: "Umgetopft: {quantity}",
    intoPot: " in {pot}",
    movedTo: "Umgestellt nach {place}",
    movedToWithInstruction:
      "Umgestellt nach {place} (Anweisung der APHA: {instruction})",
    anotherPlace: "einen anderen Standort",
    lostAll: "alle",
    lostSome: "einige",
    lostWithReason: "Verloren: {how} ({reason})",
    lostBare: "Verloren: {how}",
    treatedWith: "Behandelt mit {product}",
    treatedWithInstruction:
      "Mit {product} behandelt (Anweisung der APHA: {instruction})",
    aProduct: "einem Mittel",
    countedNoValue: "Gezählt{change}",
    roughCount: "Grobe Schätzung: etwa {counted}{change}",
    countedExact: "{counted} gezählt{change}",
    asExpected: ", wie erwartet",
    note: "Notiz: {text}",
    markedReady: "Als verkaufsfertig markiert",
    soldFromTray: "{quantity} aus dieser Schale verkauft",
    soldOnInvoice: "{quantity} auf Rechnung verkauft",
    holdRecorded: "Pflanzengesundheitssperre erfasst. {findings}",
    holdRecordedBare: "Pflanzengesundheitssperre erfasst.",
    reportedToApha: "Der APHA gemeldet. {findings}",
    reportedToAphaBare: "Der APHA gemeldet.",
    holdEndedMistake:
      "Pflanzengesundheitssperre beendet, weil irrtümlich eingetragen. {findings}",
    holdEndedMistakeBare:
      "Pflanzengesundheitssperre beendet, weil irrtümlich eingetragen.",
    holdReleased: "Pflanzengesundheitssperre aufgehoben. {findings}",
    holdReleasedBare: "Pflanzengesundheitssperre aufgehoben.",
    examinedPassport: "Für einen Pflanzenpass kontrolliert: {findings}",
    noPestsSeen: "keine Schädlinge oder Krankheiten gesehen",
    examinedWithFindings: "Kontrolliert: {findings}",
    examinedBare: "Kontrolliert",
  },
  presets: {
    half: "Hälfte ({count})",
    all: "Alle ({count})",
  },
  view: {
    checkFailedGeneric:
      "Diese Schale konnte gerade nicht geprüft werden. Bitte versuche es gleich noch einmal.",
    checkFailed:
      "{label} konnte gerade nicht geprüft werden. Bitte versuche es gleich noch einmal.",
    opening: "{label} wird geöffnet…",
    trayCrumb: "Schale {code}",
    previousPlant: "Vorige Pflanze",
    tabOverview: "Übersicht",
    tabPlant: "Über diese Pflanze",
    tabPlantShort: "Pflanze",
    tabEdit: "Charge bearbeiten",
    tabCosting: "Kosten und Erlöse",
    tabCostsShort: "Kosten",
    tabAddCost: "Was hat es gekostet?",
    tabHistory: "Verlauf",
    tabHistoryCount: "Verlauf ({count})",
    backToPlant: "Zurück zur Pflanze",
    backToTray: "Zurück zur Schale",
    forTime: "{time}",
    chooseBatchAria: "Charge in dieser Schale wählen",
    traySectionsAria: "Schalenbereiche",
    whatsHappened: "Was passiert ist",
    historyLoadFailed:
      "Der Verlauf dieser Schale konnte gerade nicht geladen werden. Bitte versuche es gleich noch einmal.",
    recentActivityLoadFailed:
      "Die letzten Arbeiten an dieser Schale konnten gerade nicht geladen werden. Bitte versuche es gleich noch einmal.",
    undoneTag: "rückgängig",
    offlineNotice:
      "Es besteht keine Verbindung, daher siehst du die Schale auf dem letzten Stand dieses Geräts.",
    fromDeviceServer:
      "Hortiplanner konnte diese Schale gerade nicht laden. Das hier ist die Kopie, die zuletzt auf diesem Gerät gespeichert wurde.",
    waitingNotice: {
      one: "1 Eintrag zu dieser Schale wartet noch aufs Senden, vielleicht fehlt er also in der Zahl hier.",
      other:
        "{count} Einträge zu dieser Schale warten noch aufs Senden, vielleicht fehlen sie also in der Zahl hier.",
    },
    failedNotice: {
      one: "1 Eintrag zu dieser Schale konnte nicht bestätigt werden und braucht dich unter „Arbeit erfassen“, vielleicht fehlt er also in der Zahl hier.",
      other:
        "{count} Einträge zu dieser Schale konnten nicht bestätigt werden und brauchen dich unter „Arbeit erfassen“, vielleicht fehlen sie also in der Zahl hier.",
    },
    holdNotice:
      "Für diese Pflanzen gilt eine Pflanzengesundheitssperre. Halte sie isoliert und kontaktiere die APHA, bevor du sie umstellst, verkaufst oder behandelst.",
    holdBannerOrigin:
      "Gesperrt wegen eines Verdachts bei {code}. Halte diese Pflanzen isoliert. Ohne Anweisung der APHA dürfen sie nicht umgestellt, verkauft oder behandelt werden.",
    holdBanner:
      "Für diese Pflanzen gilt eine Pflanzengesundheitssperre. Halte sie isoliert und folge den Schritten unter Pflanzengesundheit, bevor du sie umstellst, verkaufst oder behandelst.",
    openPlantHealth: "Pflanzengesundheit öffnen",
    healthLoadFailed:
      "Sperren konnten gerade nicht geprüft werden. Du kannst trotzdem Arbeit erfassen oder es noch einmal versuchen.",
    missingPassportBanner:
      "Für zugekaufte Pflanzen in dieser Schale ist noch kein Pflanzenpass des Lieferanten erfasst.",
    openPlantPassports: "Pflanzenpässe öffnen",
    aboutQuantity: "etwa {count}",
    batchCode: "Charge {code}",
    originallySown: "Ursprünglich ausgesät: {measure}",
    emptyTray: "Diese Schale ist leer.",
    recordingFor: "Erfassung für {day}",
    whenDoneLabel: "Wann wurde diese Arbeit erledigt?",
    recordingForHint:
      "Alles, was du für diese Schale erfasst, wird die nächste halbe Stunde auf diesen Tag datiert, oder bis du es wieder auf heute änderst.",
    likelyNextStep: "Wahrscheinlicher nächster Schritt",
    hideMoreActions: "Weitere Aktionen ausblenden",
    moreActionsCount: "Weitere Aktionen ({count})",
    growAndMove: "Kultur und Umstellen",
    careAndRecords: "Pflege und Nachweise",
    traceBatch: "Diese Charge verfolgen",
    printLabel: "Etikett drucken",
    costMissingPlants:
      "Noch niemand hat angegeben, was die Pflanzen dieser Charge gekostet haben.",
    costMissingSeed:
      "Noch niemand hat angegeben, was das Saatgut dieser Charge gekostet hat.",
    addWhatItCost: "Kosten nachtragen",
    recentActivity: "Letzte Aktivitäten",
    seeAllCount: "Alle ansehen ({count})",
    siteScanError:
      "{name} ist ein ganzer Standort. Scanne einen Tisch oder ein Beet darin.",
    alreadyOnPlace: "{code} steht bereits auf {place}.",
    notFound: "Keine Schale und kein Topf hat das Etikett {label}.",
    movedToDone: "{code} umgestellt nach {place}",
    germinatedDone: "{code} gekeimt",
    readyDone: "{code} als verkaufsfertig markiert",
    undoHistoryConfirm:
      '"{description}" rückgängig machen? Der Eintrag bleibt als rückgängig markiert im Verlauf.',
    undoDescription: "Rückgängig: {entry}",
    undoQueued: "Rückgängig gemacht, vorerst nur auf diesem Gerät gespeichert.",
  },
  stepper: {
    howMany: "Wie viele",
    invalidRange: "Gib eine ganze Zahl von {min} bis {max} ein.",
    typeInstead: "Stattdessen Zahl eintippen",
  },
  batchChoice: {
    whichPlants: "Welche Pflanzen?",
  },
  germinate: {
    title: "Gekeimt",
    prompt:
      "Wie viele sind aufgelaufen? Zähle sie oder schätze so gut wie möglich. Das wird der Bestand der Schale bis zur Zählung.",
    useGuess:
      "Etwa {estimate} übernehmen: frühere Aussaaten ergaben {perGram} pro Gramm",
    roughCheckbox:
      "Das ist nur eine grobe Schätzung, beim Pikieren also nochmal nach der Anzahl fragen",
    saveNumber: "Diese Zahl speichern",
    notSureYet: "Noch nicht sicher",
    doneWithCount: "{code} gekeimt: {count} {plant} aufgelaufen",
    doneWithRoughCount: "{code} gekeimt: etwa {count} {plant} aufgelaufen",
    doneWithoutCount: "{code} gekeimt",
  },
  lose: {
    title: "Verlust",
    uncountedPrompt:
      "Diese wurden noch nicht gezählt. Sind alle verloren gegangen oder nur einige?",
    allOfThem: "Alle",
    someOfThem: "Einige",
    chooseAllOrSome: "Wähle erst alle oder einige, dann den Grund.",
    howMany: "Wie viele sind verloren?",
    howManyLabel: "Wie viele verloren gingen",
    overMax:
      "Hier sind nur {max}. Gib eine Zahl von 1 bis {max} ein oder zähle die Schale.",
    why: "Wähle den Grund. Der Verlust wird sofort erfasst.",
    plantHealthHint:
      "Wenn ein Schädling oder eine Krankheit ungewöhnlich aussieht oder vielleicht der APHA gemeldet werden muss, erfasse das stattdessen unter Pflanzengesundheit. Dann werden die Pflanzen gesperrt und der Inhaber bekommt Bescheid.",
    openPlantHealthInstead: "Stattdessen Pflanzengesundheit öffnen",
    doneAll: "Alle {plant} verloren ({reason}).{note}",
    doneSome: "Einige {plant} verloren ({reason}).{note}",
    doneCount: "{count} {plant} verloren ({reason}).{note}",
  },
  move: {
    title: "Umstellen",
    confirmInspectorFirst:
      "Bestätige die Anweisung des APHA-Prüfers: wer sie gegeben hat, wann, und was zu tun ist.",
    holdLead: "Pflanzengesundheitssperre:",
    holdNotice:
      "{lead} Stelle gesperrte Pflanzen nur um, wenn ein APHA-Prüfer es angewiesen hat, zum Beispiel in einen Isolierbereich.",
    inspectorOrderedCheckbox:
      "Der Prüfer für Pflanzengesundheit hat uns angewiesen, diese Pflanzen umzustellen.",
    inspectorNameLabel: "Name des Prüfers",
    inspectorNamePlaceholder: "z. B. Prüfer Jones",
    inspectorDateLabel: "Datum der Anweisung",
    inspectorNoteLabel: "Was angewiesen wurde",
    inspectorNotePlaceholder: "z. B. in das Isolierabteil umstellen",
    scanLabel: "Standort-Etikett scannen",
    placeCodePlaceholder: "Standortcode",
    moveHereButton: "Hierher umstellen",
    placesLoadFailed:
      "Die Standorte konnten gerade nicht geladen werden. Bitte versuche es gleich noch einmal.",
    placesFromDevice:
      "Die Standorte konnten gerade nicht aktualisiert werden. Hier siehst du die, die zuletzt auf diesem Gerät gespeichert wurden.",
    inspectorPendingHint:
      "Hake das Feld oben an und gib Name des Prüfers, Datum und Anweisung ein, bevor du diese Pflanzen umstellst.",
    useCamera: "Kamera nutzen",
    orChoose: "Oder auswählen:",
    notAPlace: "Das ist kein Standort-Etikett.",
    done: "{code} umgestellt nach {place}",
  },
  moveMany: {
    heading: "Schalen umstellen",
    placesLoadFailed:
      "Die Standorte konnten gerade nicht geladen werden. Bitte versuche es gleich noch einmal.",
    loadingPlaces: "Standorte werden geladen…",
    noPlacesOwner:
      "Du hast noch keine Standorte für Schalen angelegt. Füge zuerst unter Standorte ein Gewächshaus, einen Tisch oder ein Beet hinzu und komm dann zum Umstellen zurück.",
    noPlacesStaff:
      "Es gibt noch keine Standorte für Schalen. Bitte den Inhaber, zuerst unter Standorte ein Gewächshaus, einen Tisch oder ein Beet hinzuzufügen.",
    fromDeviceNotice:
      "Hortiplanner ist gerade nicht erreichbar. Hier siehst du die auf diesem Gerät gespeicherten Standorte.",
    goingTo: "Zielort",
    choosePlaceholder: "Auswählen oder Standort-Etikett scannen…",
    scanEachTray: "Scanne jede Schale für {place}",
    scanPlaceOrTray: "Standort- oder Schalenetikett scannen",
    trayOrPlacePlaceholder: "Schalen- oder Standortcode",
    scanLabel: "Etikett scannen",
    moveIt: "Umstellen",
    choosePlaceFirst: "Wähle oder scanne zuerst den Zielort.",
    couldntCheck:
      "{label} konnte gerade nicht geprüft werden. Bitte versuche es gleich noch einmal.",
    noTrayLabel:
      "Es gibt keine Schale mit dem Code {code}. Der Code steht auf dem Etikett und sieht so aus: C000015.",
    alreadyAt: "{code} steht bereits bei {place}.",
    movedToSummary: {
      one: "{count} Schale nach {place} umgestellt",
      other: "{count} Schalen nach {place} umgestellt",
    },
    movedSummary: {
      one: "{count} Schale umgestellt",
      other: "{count} Schalen umgestellt",
    },
    movedCountToSentence: {
      one: "1 Schale nach {place} umgestellt.",
      other: "{count} Schalen nach {place} umgestellt.",
    },
    movedCountSentence: {
      one: "1 Schale umgestellt.",
      other: "{count} Schalen umgestellt.",
    },
    queuedItem: "Ziel: {place} · vorerst auf diesem Gerät gespeichert",
    movedItem: "Umgestellt nach {place}",
    undoDescription:
      "Umstellen von {code} nach {place} wird rückgängig gemacht",
    undidMove: "Umstellen von {code} nach {place} rückgängig gemacht.",
    finishedMoving: "Umstellen beenden",
  },
  count: {
    title: "Zählen",
    uncountedMeasured:
      "{measure} wurden ausgesät, und noch niemand hat gezählt, was aufgelaufen ist. Wie viele sind es jetzt?",
    uncountedUnknown:
      "Diese wurden noch nicht gezählt. Wie viele sind es jetzt?",
    howMany: "Wie viele sind es?",
    enterHowManyHint:
      "Gib die Anzahl ein. Wenn nichts aufgelaufen ist, nutze stattdessen Verlust und „Alle“.",
    done: "{count} {plant} gezählt",
  },
  note: {
    title: "Notiz",
    fieldLabel: "Notiz",
    privacyHint:
      "Notizen bleiben dauerhaft gespeichert. Bitte schreibe keine Namen oder Kontaktdaten von Personen hinein.",
    done: "Notiz zu {code} hinzugefügt",
  },
  treat: {
    title: "Behandelt",
    onlyBeforeHoldError:
      "Hier lassen sich nur Behandlungen erfassen, die vor Beginn der Pflanzengesundheitssperre erfolgt sind.",
    onlyBeforeHoldStatus:
      "Hier lassen sich nur Behandlungen speichern, die vor Beginn der Pflanzengesundheitssperre erfolgt sind.",
    confirmInspectorError:
      "Bestätige die Anweisung des APHA-Prüfers oder ändere das Datum, um eine Behandlung vor der Sperre zu erfassen.",
    staffHoldNotice:
      "{lead} Hier lassen sich nur Behandlungen eintragen, die vor Beginn der Sperre erfolgt sind. Eine vom APHA-Prüfer angeordnete Behandlung muss der Inhaber erfassen.",
    whenAppliedLabel: "Wann war diese Behandlung?",
    heldOnStartDay:
      "Diese Schale wurde schon am ersten Tag gesperrt, deshalb lässt sich keine frühere Behandlung erfassen.",
    datedBeforeHoldOk:
      "Diese Behandlung liegt vor dem Beginn der Pflanzengesundheitssperre und lässt sich deshalb normal erfassen.",
    ownerHoldNotice:
      "{lead} Behandle gesperrte Pflanzen nur, wenn ein APHA-Prüfer es angewiesen hat. Um eine Behandlung vor der Sperre nachzutragen, ändere unten das Datum.",
    inspectorOrderedCheckbox:
      "Der Prüfer für Pflanzengesundheit hat uns zu dieser Behandlung angewiesen.",
    inspectorNotePlaceholder: "z. B. laut APHA-Bescheid spritzen",
    inspectorPendingHint:
      "Hake das Feld oben an und gib Name des Prüfers, Datum und Anweisung ein, bevor du diese Behandlung speicherst.",
    productLabel: "Mittel",
    productsUsedAria: "Bisher verwendete Mittel",
    mappNumberLabel: "MAPP-Nummer (freiwillig)",
    mappNumberPlaceholder: "z. B. MAPP 19999",
    doseLabel: "Aufwandmenge",
    dosesUsedAria: "Bisher verwendete Aufwandmengen",
    areaLabel: "Behandelte Fläche",
    plantsRecordedAutomatically:
      "Die Pflanzen in dieser Schale werden automatisch mit erfasst.",
    areasUsedAria: "Bisher behandelte Flächen",
    done: "{code} mit {product} behandelt",
  },
  sell: {
    title: "Verkauft",
    noneForSale:
      "Keine der Chargen in diesem Behälter ist zum Verkauf markiert.",
    notCountedPrompt:
      "Diese Schale wurde noch nicht gezählt. Bitte zähle sie zuerst, bevor du einen Verkauf erfasst.",
    countThisTray: "Diese Schale zählen",
    howManySold: "Wie viele wurden aus dieser Schale verkauft?",
    priceEachLabel: "Stückpreis (£)",
    priceProblem: "Bitte gib den Preis in Pfund und Pence ein, z. B. 4.50.",
    noPotSizeHelp:
      "Diese Schale hat keine Topfgröße, daher gibt es keinen Preis aus der Pflanzenliste. Gib den Stückpreis ein oder lass das Feld leer, wenn du ihn nicht weißt.",
    offlinePriceHelp:
      "Die Pflanzenliste konnte gerade nicht geladen werden. Gib an, was jede Pflanze eingebracht hat, oder lass das Feld leer, wenn du es nicht weißt.",
    noListedPriceHelp:
      "In der Pflanzenliste steht kein Preis für diese Topfgröße. Gib den Stückpreis ein oder lass das Feld leer, wenn du ihn nicht weißt.",
    listedPriceHelp:
      "Das ist der Listenpreis für {potSize}. Ändere ihn, falls sie zu einem anderen Preis verkauft wurden.",
    whoBoughtLegend: "Wer hat sie gekauft?",
    buyerGarden: "Jemand, der persönlich für den eigenen Garten kauft",
    buyerBusiness:
      "Ein Betrieb oder eine Bestellung online, telefonisch oder per Post",
    businessPassportNote:
      "Pflanzen, die an einen Landschaftsgärtner, Gärtner, Laden, eine Gemeinde oder eine gemeinnützige Organisation verkauft oder online, telefonisch oder per Post bestellt werden, brauchen vor der Abgabe einen britischen Pflanzenpass, auch wenn du sie selbst auslieferst.",
    ownerMoneyNote:
      "Dadurch werden die Pflanzen aus der Schale ausgebucht. Die Tageskasse wird weiterhin unter Finanzen eingetragen.",
    continueToPassportButton: "Weiter zum Pflanzenpass",
    recordSaleButton: "Verkauf erfassen",
    waitingDescription: "{what} aus {code} verkauft",
    done: "{what} als verkauft erfasst.{note}",
  },
  plantHealth: {
    title: "Pflanzengesundheitskontrolle",
    theOwner: "der Inhaber",
    callSheetTray: "Schale: {tray}",
    callSheetPlants: "Pflanzen: {plants}",
    callSheetEmpty: "Leer",
    callSheetFindings: "Was auffiel: {findings}",
    callSheetRelated: "Mitgesperrte Schalen: {trays}",
    callSheetOnward: "Pflanzen schon verschickt an: {recipients}",
    callSheetRecipientItem: "{recipient} ({quantity} am {day}, {reference})",
    aphaWhoRequired: "Bitte gib ein, wer mit der APHA gesprochen hat.",
    aphaSaved:
      "Die Angaben zur Meldung an die APHA sind gespeichert. Die Sperre bleibt, bis sie aufgehoben wird.",
    aphaAlreadySaved:
      "Dieser Bericht war schon gespeichert, ohne deine letzten Änderungen. Um sie zu ergänzen, erfasse ein weiteres Update.",
    aphaHoldChanged:
      "Die Sperre dieser Schale hat sich geändert. Geh zurück und prüfe die Schale, bevor du den Anruf bei der APHA erfasst.",
    aphaSaveFailed:
      "Die Meldung an die APHA konnte nicht gespeichert werden. Bitte prüfe das Datum und wer angerufen hat.",
    mistakeFindingsRequired:
      "Bitte erkläre, warum diese Sperre ein Irrtum war.",
    holdStepsHeading: "Schritte bei einer Pflanzengesundheitssperre",
    heldBecauseOrigin:
      "Diese Schale ist wegen eines Verdachts gesperrt, der bei {code} erfasst wurde.",
    openTrayButton: "{code} öffnen",
    step1Heading: "1. Diese Pflanzen getrennt halten",
    step1Body:
      "Halte die Pflanzen isoliert. Sie dürfen nicht umgestellt, verkauft, umgetopft oder behandelt werden, außer ein APHA-Prüfer weist es an.",
    whatWasSeenLabel: "Was auffiel:",
    relatedTraysHeading: "Gemeinsam gesperrte Schalen ({count}):",
    holdStartedHere: " (Beginn der Sperre hier)",
    alreadySentHeading: "Aus diesen Chargen schon an Kunden verschickt:",
    onwardRecipientLine: {
      one: "{day} · {recipient} · 1 Pflanze ({reference})",
      other: "{day} · {recipient} · {count} Pflanzen ({reference})",
    },
    billedTo: "Die Rechnung ging an {name}.",
    step2Heading: "2. Das muss {owner} wissen",
    step2OwnerBody:
      "Sorge dafür, dass alle in der Gärtnerei wissen, dass diese Schalen gesperrt sind und nicht umgestellt, umgetopft, behandelt oder verkauft werden dürfen.",
    step2StaffBody:
      "Sag sofort Bescheid: {owner} muss die Pflanzen prüfen, die APHA anrufen und den Anweisungen des Prüfers folgen.",
    step3Heading: "3. Der APHA melden",
    step3Body:
      "Ruf sofort die Pflanzengesundheit der APHA unter {phone} an (England und Wales), wenn du einen meldepflichtigen Schädling oder eine meldepflichtige Krankheit vermutest.",
    aphaGuidanceShort: "Hinweise der APHA zur Meldung",
    callNotesCopied: "Notizen für den Anruf kopiert",
    copyCallNotes: "Notizen für den Anruf kopieren",
    printButton: "Drucken",
    aphaReportedLead: "Der APHA gemeldet",
    aphaReported: "{lead} am {day} von {by}.",
    aphaReportedWithRef: "{lead} am {day} von {by}. Aktenzeichen: {reference}.",
    noAphaReportYet:
      "Für diese Sperre ist noch kein Anruf bei der APHA erfasst.",
    recordAnotherAphaUpdate: "Weitere Rückmeldung der APHA erfassen",
    recordAphaContacted: "Kontakt mit der APHA erfassen",
    aphaFormHeading: "Meldung an die APHA erfassen",
    aphaWhoLabel: "Wer mit der APHA gesprochen hat",
    aphaWhoPlaceholder: "z. B. Sam Fielding",
    aphaDateLabel: "Datum der Meldung",
    aphaReferenceLabel: "Aktenzeichen der APHA (freiwillig)",
    aphaReferencePlaceholder: "Akten- oder Anrufnummer",
    aphaNotesLabel: "Was die APHA gesagt hat (freiwillig)",
    saveAphaReportButton: "Meldung an die APHA speichern",
    step4Heading: "4. Was der Prüfer gesagt hat",
    step4OwnerOrigin:
      "Nutze das Formular unten, sobald der Prüfer die Sperre aufgehoben hat, oder um einzutragen, dass die Sperre ein Irrtum war. Wenn der Prüfer dich während der Sperre anweist, diese Pflanzen umzustellen oder zu behandeln, öffne bei dieser Schale „Umstellen“ oder „Behandelt“.",
    step4FromOrigin:
      "Nur der Inhaber kann diese Sperre aufheben, und zwar bei {code}.",
    step4Staff:
      "Nur {owner} kann diese Sperre beenden, sobald die APHA die Pflanzen freigegeben oder einen Irrtum bestätigt hat.",
    whatFoundLegend: "Was hast du festgestellt?",
    clearOption: "Keine Auffälligkeiten zur Pflanzengesundheit gefunden.",
    minorOption:
      "Ich habe ein kleines Problem gefunden, z. B. Blattläuse oder Mehltau, das nicht meldepflichtig ist.",
    suspectedOption:
      "Ich vermute einen meldepflichtigen Schädling oder eine meldepflichtige Krankheit.",
    releasedOption: "Der APHA-Prüfer hat die Sperre aufgehoben.",
    mistakeOption: "Diese Sperre wurde irrtümlich erfasst (falscher Alarm).",
    suspectedGuidance:
      "Halte die Pflanzen isoliert. Ohne Anweisung der APHA dürfen sie nicht umgestellt, verkauft oder behandelt werden. Melde deinen Fund sofort der APHA unter 0300 1000 313.",
    suspectedNoticeStaff:
      "Halte die Pflanzen isoliert. Sie dürfen nicht umgestellt, verkauft oder behandelt werden. Sag sofort Bescheid: {owner} muss die Pflanzen prüfen und sie der APHA unter 0300 1000 313 melden.",
    mistakeCaution:
      "Nutze das nur, wenn die Sperre ein Irrtum war, zum Beispiel falsche Schale oder eindeutig Frost- oder Windschaden. Deine Erklärung bleibt dauerhaft im Pflanzengesundheitsregister.",
    aphaGuidanceLink: "Zu den APHA-Meldehinweisen",
    holdStaysNotice:
      "Die Sperre bleibt bestehen, bis der Prüfer sie aufhebt und der Inhaber die Freigabe erfasst.",
    mistakeLabel: "Warum war diese Sperre ein Irrtum?",
    clearedPrompt: "Wer hat die Sperre aufgehoben, und was wurde gesagt?",
    sawPrompt: "Was hast du gesehen?",
    saveHold: "Speichern und Pflanzen sperren",
    submitMistake: "Sperre als Irrtum beenden",
    saveClearance: "Freigabe speichern",
    saveExamination: "Kontrolle speichern",
    findingsRequired:
      "Bitte schreibe auf, was du gefunden hast oder wer die Sperre aufgehoben hat.",
    savedSuspected:
      "Die Untersuchung ist gespeichert und die Pflanzen sind gesperrt. Melde das der APHA unter 0300 1000 313.",
    savedSuspectedStaff:
      "Die Kontrolle ist gespeichert und die Pflanzen sind gesperrt. Sofort muss {owner} Bescheid wissen.",
    savedMinor: "Die Kontrolle und das vermerkte Problem wurden gespeichert.",
    savedMistake:
      "Die Sperre ist als Irrtum beendet. Der Grund bleibt im Pflanzengesundheitsregister.",
    savedReleased:
      "Die Freigabe ist gespeichert und die Sperre dieser Schale beendet.",
    savedClear: "Die Kontrolle wurde gespeichert.",
    holdChanged:
      "Die Sperre dieser Schale hat sich geändert. Geh zurück und prüfe die letzte Kontrolle vor der Freigabe.",
    saveFailed:
      "Die Untersuchung konnte nicht gespeichert werden. Bitte prüfe deine Notizen und versuche es erneut.",
    offline:
      "Keine Verbindung. Lass diese Seite offen und versuche es erneut, sobald du Empfang hast.",
  },
  passportCard: {
    missing: "fehlt",
    botanicalName: "Botanischer Name",
    traceabilityCode: "Rückverfolgbarkeitscode",
    origin: "Herkunft",
    legend:
      "A ist der botanische Name, B unsere Registriernummer, C unser Chargencode und D das Land, in dem die Pflanzen gezogen wurden. E bleibt leer.",
  },
  production: {
    heading: "Schalen & Sammelarbeiten",
    treatmentHeading: "Behandlung erfassen",
    loadingTrays: "Schalen und Sammelarbeiten werden geladen…",
    loadFailed:
      "Was gerade wächst, konnte nicht geladen werden. Bitte versuche es gleich noch einmal.",
    backToProduction: "Zurück zu Produktion",
    backToRecordWork: "Zurück zu Arbeit erfassen",
    backToPlace: "Zurück zu {place}",
    thePlace: "dem Standort",
    startNewBatch: "Neue Charge beginnen",
    stopChoosing: "Auswahl beenden",
    chooseSeveral: "Mehrere auswählen",
    chooseAllShown: "Alle {count} angezeigten wählen",
    undoWorkOn: "Arbeit an {code} rückgängig machen",
    undidBulkAll: {
      one: "Diese Arbeit ist rückgängig gemacht.",
      other: "Diese Arbeit ist bei allen {count} Schalen rückgängig gemacht.",
    },
    someCouldntUndo: "Manches davon ließ sich gerade nicht rückgängig machen.",
    undoLeftSummary: {
      one: "{reason} 1 Schale ist noch übrig.",
      other: "{reason} {count} Schalen sind noch übrig.",
    },
    undidBulkPartial: {
      one: "Arbeit an 1 Schale rückgängig gemacht.",
      other: "Arbeit an {count} Schalen rückgängig gemacht.",
    },
    undoBulkButton: {
      one: "Rückgängig",
      other: "Bei allen {count} Schalen rückgängig",
    },
    placesLoadProblem:
      "Die Standorte konnten nicht geladen werden, daher wird eventuell nicht alles an diesem Standort angezeigt. Bitte versuche es erneut.",
    unavailablePlace:
      "Dieser Standort wird nicht mehr genutzt, daher werden alle Standorte angezeigt.",
    treatmentHint:
      "Scanne ein Schalen- oder Tischetikett, wähle unten einen Tisch oder suche Schalen aus der Liste aus, und gib dann an, was du verwendet hast.",
    treatmentScanLabel: "Schalen- oder Tischetikett scannen",
    treatmentScanPlaceholder: "Schalen- oder Standortcode",
    treatmentScanAdd: "Zur Auswahl hinzufügen",
    treatmentByPlaceHeading: "Oder nach Tisch oder Standort auswählen",
    treatmentPlaceChip: "{place} ({count})",
    treatmentShowAllPlaces: "Alle {count} Standorte anzeigen",
    treatmentShowFewerPlaces: "Weniger Standorte anzeigen",
    treatmentAddedTray: "{code} hinzugefügt.",
    treatmentTrayAlreadyChosen: "{code} ist bereits ausgewählt.",
    treatmentTrayNotFound: "Keine aktive Schale hat das Etikett {code}.",
    treatmentAddedPlace: {
      one: "1 Schale an {place} hinzugefügt.",
      other: "{count} Schalen an {place} hinzugefügt.",
    },
    treatmentPlaceAlreadyChosen: {
      one: "Die Schale an {place} ist bereits ausgewählt.",
      other: "Alle {count} Schalen an {place} sind bereits ausgewählt.",
    },
    treatmentPlaceEmpty: "An {place} gibt es keine aktiven Schalen.",
    treatmentPlaceNotFound: "Kein Standort hat das Etikett {code}.",
    choosingHint:
      "Tippe oder klicke auf Schalen, um sie auszuwählen, und wähle dann unten die gewünschte Sammelaktion.",
    findTrayLabel: "Schale suchen",
    findTrayPlaceholder: "Pflanze, Etikett…",
    orderTraysLabel: "Schalen sortieren",
    sortOldest: "Am längsten im Stadium",
    sortNewest: "Neu im Stadium",
    sortPlant: "Pflanze A bis Z",
    sortMost: "Meiste Pflanzen",
    traysNoun: "Schalen",
    stageGroupAria: "Stadium",
    allStages: "Alle",
    findLabel: "Suchen",
    findPlaceholder: "Pflanze, Etikett…",
    placeLabel: "Standort",
    allPlaces: "Alle Standorte",
    here: "Hier",
    supplierLabel: "Lieferant",
    allSuppliers: "Alle Lieferanten",
    purposeLabel: "Zweck",
    allPurposes: "Alle Zwecke",
    emptyNothingGrowing:
      "Es wächst noch nichts. Starte eine neue Charge, um sie hier zu sehen.",
    emptyNoMatch: "Dazu passt nichts.",
    tableCaption: "Alles in Kultur",
    columns: {
      label: "Etikett",
      plant: "Pflanze",
      plants: "Pflanzen",
      stage: "Stadium",
      purpose: "Zweck",
      days: "Tage",
      place: "Standort",
      pot: "Topf",
      supplier: "Lieferant",
    },
  },
  photos: {
    kinds: {
      Growing: "Die Pflanzen",
      Packet: "Samentüte",
      Label: "Etikett",
      Packaging: "Verpackung",
    },
    day: "Tag {day}",
    photoFallback: "Foto",
    thisBatch: "diese Charge",
    loadFailed: "Die Fotos dieser Charge konnten gerade nicht geladen werden.",
    signedOutSave:
      "Du wurdest abgemeldet. Melde dich wieder an, um das Foto noch einmal zu speichern.",
    smallerFile: "Wähle ein kleineres Foto in JPEG, PNG oder WebP.",
    saveOfflineKeepOpen:
      "Das Foto konnte nicht gespeichert werden. Lass Hortiplanner offen und versuche es noch einmal, sobald du wieder Empfang hast.",
    saveRetry:
      "Das Foto konnte nicht gespeichert werden. Bitte versuche es noch einmal.",
    readFailed:
      "Das Foto konnte nicht gelesen werden. Mach ein neues oder wähle ein JPEG-, PNG- oder WebP-Foto.",
    discardPhoto: "Foto verwerfen",
    stripAria: "Fotos dieser Charge",
    dialogAria: "Foto",
    addLegend: "Foto hinzufügen",
    saving: "Foto wird gespeichert…",
    saveFailed: "Dieses Foto konnte nicht gespeichert werden.",
    saveOffline:
      "Dieses Foto konnte nicht gespeichert werden. Prüfe die Verbindung.",
    removeConfirm:
      "Dieses Foto entfernen? Es kann nicht wiederhergestellt werden.",
    removeButton: "Dieses Foto entfernen",
    removeFailed: "Dieses Foto konnte nicht entfernt werden.",
    removeOffline:
      "Dieses Foto konnte nicht entfernt werden. Prüfe die Verbindung.",
    pending: {
      Growing: "Dieses Foto der Pflanzen ist noch nicht gespeichert.",
      Packet: "Dieses Foto der Samentüte ist noch nicht gespeichert.",
      Label: "Dieses Foto des Etiketts ist noch nicht gespeichert.",
      Packaging: "Dieses Foto der Verpackung ist noch nicht gespeichert.",
    },
  },
} as const;
