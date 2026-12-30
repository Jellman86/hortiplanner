export const buying = {
  purchases: {
    runningTotal: {
      one: "Laufende Summe mit MwSt.: {total} für {count} Posten.",
      other: "Laufende Summe mit MwSt.: {total} für {count} Posten.",
    },
    supplierAndDetails: "Lieferant und Angaben",
    itemsAndCosts: "Posten und Kosten",
    checkAndSave: "Prüfen und speichern",
    invoiceAndDetails: "Rechnung und Angaben",
    uploadedInvoice: "Hochgeladene Rechnung",
    savedInvoice: "Gespeicherte Rechnung",
    pleaseAddAtLeastOneItem:
      "Bitte füge mindestens einen Posten hinzu, bevor du weitermachst.",
    pleaseEnterADescriptionForEach:
      "Bitte gib für jeden Posten eine Beschreibung ein.",
    pleaseEnterAWholeNumberGreater:
      "Bitte gib als Menge eine ganze Zahl größer als null ein oder lass das Feld leer.",
    pleaseEnterACostBeforeVat:
      "Bitte gib für jeden Posten Kosten vor MwSt. mit höchstens zwei Nachkommastellen ein.",
    pleaseEnterVatWithUpTo:
      "Bitte gib für jeden Posten die MwSt. mit höchstens zwei Nachkommastellen ein.",
    pleaseChooseASupplierBeforeContinuing:
      "Bitte wähle einen Lieferanten, bevor du weitermachst.",
    changeSupplierInvoice: "Lieferantenrechnung ändern",
    addASupplierInvoice: "Lieferantenrechnung hinzufügen",
    addedAsASupplierAndSelected:
      "{name} wurde als Lieferant hinzugefügt und für diese Rechnung ausgewählt.",
    someLinesOnThisSupplierInvoice:
      "Aus einigen Posten dieser Lieferantenrechnung sind schon Chargen angelegt. Bitte prüfe diese Zeilen genau, bevor du speicherst.",
    supplierInvoicesCouldntBeLoadedJust:
      "Die Lieferantenrechnungen konnten gerade nicht geladen werden. Bitte versuch es gleich noch einmal.",
    suppliersCouldntBeLoadedJustNow:
      "Die Lieferanten konnten gerade nicht geladen werden. Bitte versuch es gleich noch einmal.",
    plantsCouldntBeLoadedJustNow:
      "Die Pflanzen konnten gerade nicht geladen werden. Bitte versuch es gleich noch einmal.",
    theChangesWereSavedButThe:
      "Die Änderungen sind gespeichert, aber die neue Rechnung konnte nicht als Beleg angehängt werden. Du kannst sie im Tab Rechnung hinzufügen.",
    changesToThisSupplierInvoiceFrom:
      "Die Änderungen an dieser Lieferantenrechnung von {savedSupplier} sind gespeichert.",
    changesToThisSupplierInvoiceHave:
      "Die Änderungen an dieser Lieferantenrechnung sind gespeichert.",
    theSupplierInvoiceWasSavedBut:
      "Die Lieferantenrechnung ist gespeichert, aber die Datei konnte nicht als Beleg angehängt werden. Du kannst sie unten hinzufügen.",
    thisSupplierInvoiceFromHasBeen:
      "Diese Lieferantenrechnung von {savedSupplier} ist gespeichert.",
    thisSupplierInvoiceHasBeenSaved:
      "Diese Lieferantenrechnung ist gespeichert.",
    pleaseCheckTheSupplierDateAnd: "Bitte prüfe Lieferant, Datum und Beträge.",
    thatPaymentChangeCouldntBeSaved:
      "Diese Zahlungsänderung konnte gerade nicht gespeichert werden. Bitte versuch es noch einmal.",
    thatFileIsBiggerThan10:
      "Die Datei ist größer als 10 MB. Bitte wähle eine kleinere.",
    pleaseChooseAPhotoJpegPng:
      "Bitte wähle ein Foto (JPEG, PNG oder WebP) oder ein PDF.",
    thisSupplierInvoiceChangedBeforeThe:
      "Diese Lieferantenrechnung wurde geändert, bevor der Beleg gespeichert werden konnte. Bitte lade neu und versuch es noch einmal.",
    thatReceiptCouldntBeSavedJust:
      "Dieser Beleg konnte gerade nicht gespeichert werden. Bitte versuch es noch einmal.",
    removeThisInvoiceOrReceiptFrom:
      "Diese Rechnung oder diesen Beleg von der Lieferantenrechnung entfernen?",
    thatReceiptCouldntBeRemovedJust:
      "Dieser Beleg konnte gerade nicht entfernt werden.",
    thatInvoiceCouldntBeVoidedJust:
      "Diese Rechnung konnte gerade nicht storniert werden. Bitte versuch es noch einmal.",
    newestFirst: "Neueste zuerst",
    oldestFirst: "Älteste zuerst",
    supplierAToZ: "Lieferant A bis Z",
    supplierZToA: "Lieferant Z bis A",
    highestTotalFirst: "Höchste Summe zuerst",
    lowestTotalFirst: "Niedrigste Summe zuerst",
    backToSupplierInvoice: "Zurück zur Lieferantenrechnung",
    backToSupplierInvoices: "Zurück zu Lieferantenrechnungen",
    changeThisSupplierInvoice: "Diese Lieferantenrechnung ändern",
    supplierInvoiceSteps: "Schritte der Lieferantenrechnung",
    yourUnfinishedSupplierInvoiceWasBrought:
      "Deine angefangene Lieferantenrechnung ist wieder da.",
    startAgain: "Neu beginnen",
    goToTheNextItemTo: {
      one: "Zum Posten, der zu prüfen ist",
      other: "Zum nächsten Posten, der zu prüfen ist",
    },
    addAsASupplier: "{unmatchedSupplierName} als Lieferant hinzufügen",
    whatWasFilledIn: "Was ausgefüllt wurde",
    tryReadingWithAiInstead: "Stattdessen mit KI lesen",
    restoreOriginalSupplierInvoice:
      "Ursprüngliche Lieferantenrechnung wiederherstellen",
    clearTheForm: "Formular leeren",
    whetherItsBeenPaidAndAny:
      "Ob sie bezahlt ist und welche Belege dazugehören, bleibt bei dieser Lieferantenrechnung, wenn du deine Änderungen speicherst.",
    fillInFromAnInvoice: "Aus einer Rechnung ausfüllen",
    readAnInvoiceOrEnterDetails:
      "Rechnung einlesen oder Angaben von Hand eingeben",
    readingAnInvoice: "Einlesen einer Rechnung",
    readASavedReceiptOrUpload:
      "Lies einen gespeicherten Beleg ein oder lade ein neues PDF, einen Scan oder ein Foto hoch. Die Posten werden dann aktualisiert, damit du sie prüfen kannst.",
    thisWorksWithADigitalPdf:
      "Das geht mit einem digitalen PDF, einem Scan oder einem Foto der Rechnung. Wir füllen die Angaben aus, du prüfst sie, und die Datei bleibt als Beleg angehängt.",
    readSavedReceipt: {
      one: "Gespeicherte Rechnung einlesen",
      other: "Gespeicherten Beleg {idx} einlesen",
    },
    readReceiptWithAi: {
      one: "Gespeicherte Rechnung mit KI einlesen",
      other: "Beleg {idx} mit KI einlesen",
    },
    uploadAndReadAnotherInvoice: "Weitere Rechnung hochladen und einlesen",
    readAnInvoiceWithAi: "Rechnung mit KI einlesen",
    willBeSavedAsTheReceipt: "{name} wird als Beleg gespeichert.",
    fillInFromAnInvoiceReads:
      "„Aus einer Rechnung ausfüllen“ liest die Datei auf diesem Server, ohne sie aus der Gärtnerei zu schicken. Das Lesen mit KI ist freiwillig: Dabei geht nur diese Rechnung an den KI-Dienst, den du in den Einstellungen gewählt hast (ohne Datensammlung, gescannte Seiten über Mistral). Gespeichert wird erst, wenn du das Ergebnis geprüft hast.",
    supplier: "Lieferant",
    choose: "Auswählen…",
    addANewSupplier: "Neuen Lieferanten hinzufügen…",
    addANewSupplier2: "Neuen Lieferanten hinzufügen",
    date: "Datum",
    invoiceReference: "Rechnungsnummer",
    batchesHaveAlreadyBeenStartedFrom: {
      one: "Aus dieser Lieferantenrechnung wurde schon eine Charge angelegt, deshalb lassen sich Lieferant und Datum nicht ändern.",
      other:
        "Aus dieser Lieferantenrechnung wurden schon Chargen angelegt, deshalb lassen sich Lieferant und Datum nicht ändern.",
    },
    enterEachItemWithItsCost:
      "Gib jeden Posten mit seinen Kosten vor MwSt. ein und wähle, ob es Saatgut, Pflanzen oder Kleinmaterial ist. So werden nur aus Pflanzen und Saatgut Chargen.",
    itemOf: "Posten {index} von {count}",
    thisItemIsRight: "Dieser Posten stimmt",
    item: "Posten",
    whatItIs: "Was es ist",
    lineCategories: "Arten von Posten",
    notForTheNursery: "Nicht für die Gärtnerei",
    theNotForTheNurseryTick: "das Häkchen „Nicht für die Gärtnerei“",
    aBatchWasStartedFromThis:
      "Aus diesem Posten wurde eine Charge angelegt, deshalb bleibt er im Bestand der Gärtnerei.",
    suggestedAsSeedSeedsPkt: "Vorschlag: Saatgut · {seedsPerPacket} Korn/Tüte",
    suggestedAsSeed: "Vorschlag: Saatgut",
    sowBy: "Aussaat bis {sowBy}",
    lot: "· Partie {sourceReference}.",
    seedStoreName: "Name im Saatgutlager",
    cleanNameForSeedStore: "Sauberer Name für das Saatgutlager",
    matchToPlantOptional: "Pflanze zuordnen (freiwillig)",
    matchLaterInSeedStore: "Später im Saatgutlager zuordnen",
    suggestedMatches: "Vorgeschlagene Treffer",
    allNurseryPlants: "Alle Pflanzen der Gärtnerei",
    createNewPlant: "Neue Pflanze anlegen",
    savedToSeedStoreCode: "Ins Saatgutlager aufgenommen · Code {supplierCode}",
    savedToSeedStore: "Ins Saatgutlager aufgenommen",
    origin: "· Herkunft {originCountry}.",
    quantity: "Menge",
    costBeforeVatColumn: "Kosten vor MwSt. (£)",
    costOfAllOfTheseBefore: "Kosten für alle zusammen, vor MwSt. (£)",
    thatsEachBeforeVat: "Das sind {net} pro Stück vor MwSt.",
    vatRate: "MwSt.-Satz",
    vat: "MwSt. (£)",
    removeThisItem: "Diesen Posten entfernen",
    batchesWereStartedFromThisItem: {
      one: "Aus diesem Posten wurde eine Charge angelegt, deshalb bleibt er Saatgut oder Pflanzen und kann nicht entfernt werden.",
      other:
        "Aus diesem Posten wurden {count} Chargen angelegt, deshalb bleibt er Saatgut oder Pflanzen und kann nicht entfernt werden.",
    },
    theVatRatesCouldntBeFetched:
      "Die MwSt.-Sätze konnten gerade nicht geholt werden. Bitte gib die MwSt. für jeden Posten selbst ein.",
    addAnotherItem: "Weiteren Posten hinzufügen",
    markAllPlantsAsSeed: "Alle Pflanzen als Saatgut markieren",
    checkTheSupplierItemsAndVat:
      "Vergleiche Lieferant, Posten und MwSt.-Aufstellung mit der Rechnung, bevor du diese Lieferantenrechnung speicherst.",
    notChosen: "Nicht gewählt",
    items: "Posten",
    untitledItem: "Posten ohne Namen",
    altogetherWhichIsEach:
      "{qty} {description}, zusammen {netVal}, also {netVal2} pro Stück",
    notForTheNurserySoIt:
      "Nicht für die Gärtnerei, kommt also nicht in den Bestand.",
    seedStore: "Saatgutlager: {seedStockDescription}",
    vat2: "{netVal} + {vatVal} MwSt.",
    costBeforeVat: "Kosten vor MwSt.: {net}",
    vat3: "MwSt.: {totalVat}",
    vatAt: "MwSt. zu {rate} %: {vat}",
    totalWithVat: "Summe mit MwSt.: {total}",
    theVatOnEachItemIs:
      "Die MwSt. jedes Postens wird aus seinem Satz berechnet und ergibt zusammen die MwSt. auf die Gesamtsumme, wie es auf den meisten Rechnungen steht. Wenn eine Zahl nicht zur Rechnung passt, geh zurück zum Schritt mit den Posten und gib die richtige ein.",
    saveChanges: "Änderungen speichern",
    saveSupplierInvoice: "Lieferantenrechnung speichern",
    skipToTotals: "Direkt zu den Summen",
    openPdf: "PDF öffnen",
    previewOfInvoice: "Vorschau der Rechnung",
    supplierInvoices: "Lieferantenrechnungen",
    loadingSupplierInvoices: "Lieferantenrechnungen werden geladen…",
    weOweSuppliers: "Wir schulden Lieferanten {owed}.",
    nothingIsOwedToSuppliers: "Den Lieferanten ist nichts geschuldet.",
    addASupplierInvoiceToTrack:
      "Füge eine Lieferantenrechnung hinzu, um Kosten festzuhalten und Chargen anzulegen.",
    supplierInvoicesRecorded: {
      one: "{count} Lieferantenrechnung erfasst.",
      other: "{count} Lieferantenrechnungen erfasst.",
    },
    filterSupplierInvoices: "Lieferantenrechnungen filtern",
    supplierRefOrItem: "Lieferant, Nummer…",
    sortSupplierInvoices: "Lieferantenrechnungen sortieren",
    notPaid: "Nicht bezahlt ({unpaidCount})",
    notPaid2: "Nicht bezahlt",
    hasSeed: "Mit Saatgut ({seedPurchaseCount})",
    hasSeed2: "Mit Saatgut",
    voided: "Storniert ({count})",
    noVoidedInvoicesMatchTheseFilters:
      "Keine stornierte Rechnung passt zu diesen Filtern.",
    noSupplierInvoicesHaveBeenRecorded:
      "Es wurden noch keine Lieferantenrechnungen erfasst.",
    noSupplierInvoicesMatchTheseFilters:
      "Keine Lieferantenrechnung passt zu diesen Filtern.",
    voided2: "Storniert",
    paid: "Bezahlt {paidOn}",
    total: "Summe",
    paid2: "Bezahlt",
    open: "Öffnen",
    andMore: "Und {count} weitere…",
    netVat: "Netto {netTotal} + MwSt. {vatTotal}",
    supplierInvoices2: "Lieferantenrechnungen",
    items2: {
      one: "1 Posten",
      other: "{count} Posten",
    },
    plantLines: {
      one: "1 Pflanzenposten",
      other: "{count} Pflanzenposten",
    },
    sundries: {
      one: "1 Kleinmaterial",
      other: "{count} Kleinmaterialien",
    },
    notForTheNursery2: " · {personal} nicht für die Gärtnerei",
    itemWords: {
      seed: "Saatgut",
      plants: "Pflanzen",
      sundries: "Kleinmaterial",
      seedLines: {
        one: "{count} Saatgut",
        other: "{count} Saatgut",
      },
    },
  },
  invoices: {
    missingDetails: {
      name: "Name",
      address: "Adresse",
      vatNumber: "USt-IdNr.",
      one: "Von der Gärtnerei fehlt noch: {details}. Das muss auf der Rechnung stehen, und eine ausgestellte Rechnung lässt sich nicht mehr ändern. Bitte trag es zuerst ein.",
      several:
        "Von der Gärtnerei fehlen noch: {details}. Das muss auf der Rechnung stehen, und eine ausgestellte Rechnung lässt sich nicht mehr ändern. Bitte trag es zuerst ein.",
    },
    nurseryDetails: "Gärtnereidaten",
    vatRates: "MwSt.-Sätze",
    couldntBeLoadedJustNowSo:
      "Konnte gerade nicht geladen werden: {list}. Neue Rechnungen kannst du erst schreiben, wenn du es noch einmal versucht hast.",
    thePlantList: "die Pflanzenliste",
    couldntBeLoadedJustNowYou:
      "Konnte gerade nicht geladen werden: {list}. Du kannst die Zeilen trotzdem von Hand eingeben oder es noch einmal versuchen.",
    newTradeInvoice: "Neue Kundenrechnung",
    all: "Alle",
    notPaid: "Nicht bezahlt",
    paid: "Bezahlt",
    credited: "Gutgeschrieben",
    date: "Datum",
    customer: "Kunde",
    total: "Summe",
    standing: "Gültig",
    invoicesCouldntBeLoadedJustNow:
      "Die Rechnungen konnten gerade nicht geladen werden. Bitte versuch es gleich noch einmal.",
    theVatSettingsCouldntBeReloaded:
      "Die MwSt.-Einstellungen konnten gerade nicht neu geladen werden. Bitte versuch es noch einmal, bevor du diese Rechnung ausstellst.",
    theVatRatesChangedWhileYou:
      "Die MwSt.-Sätze haben sich geändert, während du diese Rechnung geschrieben hast. Bitte prüfe die MwSt. in jeder Zeile und stell sie noch einmal aus.",
    theNurseryIsNoLongerRegistered:
      "Die Gärtnerei ist nicht mehr für die MwSt. registriert, deshalb wurde die MwSt. in jeder Zeile entfernt. Bitte prüfe die Rechnung und stell sie noch einmal aus.",
    issueThisInvoiceFor:
      "Diese Rechnung über {total} an {customer} ausstellen?",
    comeOffTray: {
      one: "{count} Pflanze wird aus Schale {tray} abgezogen.",
      other: "{count} Pflanzen werden aus Schale {tray} abgezogen.",
    },
    comeOffTrays: "{count} Pflanzen werden aus den Schalen {trays} abgezogen.",
    noTrayCountChanges: "Aus deinen Schalen werden keine Pflanzen abgezogen.",
    cantBeChangedOnceIssued:
      "Nach dem Ausstellen lässt sie sich nicht mehr ändern, nur noch mit einer Gutschrift stornieren.",
    passportCantBeMadeYet:
      "Für diese Pflanzen lässt sich noch kein Pflanzenpass erstellen, weil Angaben fehlen.",
    seeMissingPassportDetails: "Fehlende Passangaben ansehen",
    goBack: "Zurück",
    thesePlantsAreOnAPlant:
      "Für diese Pflanzen gilt eine Pflanzengesundheitssperre. Halte sie isoliert und kontaktiere die APHA, bevor du sie umstellst, verkaufst oder behandelst.",
    displaySeedSavingAndPersonalUse:
      "Chargen für Ausstellung, Saatgutgewinnung oder den Eigenbedarf können nicht auf eine Kundenrechnung.",
    addTheNurserysNameAddressAnd:
      "Trag unter Einstellungen, Gärtnereidaten Name, Adresse und USt-IdNr. der Gärtnerei ein, bevor du eine Rechnung mit MwSt. ausstellst.",
    oneOfTheTraysDoesntHave:
      "In einer der Schalen sind nicht so viele Pflanzen. Bitte prüfe, wie viele du aus jeder Schale nimmst.",
    pleaseCheckEveryLineHasA:
      "Bitte prüfe, dass jede Zeile eine Beschreibung, eine Menge und einen Preis hat.",
    thisInvoiceMayAlreadyHaveBeen:
      "Diese Rechnung wurde vielleicht schon ausgestellt. Bitte brich ab und such sie in der Rechnungsliste, bevor du sie noch einmal schreibst.",
    invoiceWasAlreadyIssuedTheFirst:
      "Rechnung {number} wurde schon beim ersten Mal ausgestellt, vor deinen letzten Änderungen. Die stehen also nicht darauf. Bitte öffne und prüfe sie. Wenn sie falsch ist, storniere sie und schreib eine neue.",
    invoiceCouldntBeMarkedPaidJust:
      "Rechnung {number} konnte gerade nicht als bezahlt markiert werden. Bitte versuch es noch einmal.",
    invoiceCouldntBeMarkedUnpaidJust:
      "Rechnung {number} konnte gerade nicht als unbezahlt markiert werden. Bitte versuch es noch einmal.",
    cancelInvoiceWithACreditNote:
      "Rechnung {number} mit einer Gutschrift stornieren? Entnommene Pflanzen kommen zurück in ihre Schalen.",
    thatInvoiceAlreadyHasACredit:
      "Zu dieser Rechnung gibt es schon eine Gutschrift.",
    thePlantsWouldGoBackTo:
      "Die Pflanzen kämen zurück in eine Schale im Saatgutlager oder in einer Saatgutbox. Stell die Schale zuerst in ein Gewächshaus, auf einen Tisch oder ein Beet.",
    itsPlantsWouldGoBackTo:
      "Die Pflanzen kämen zurück in eine Schale direkt auf einem Betriebsgelände, und dort können keine Schalen stehen. Stell sie zuerst in ein Gewächshaus, auf einen Tisch oder ein Beet.",
    thePlantsCouldntGoBackIn:
      "Die Pflanzen konnten nicht in ihre Schalen zurück, deshalb wurde keine Gutschrift erstellt.",
    chooseACustomerBeforeIssuingThis:
      "Wähle einen Kunden, bevor du diese Rechnung ausstellst.",
    openThePdf: "PDF öffnen",
    markAsNotPaid: "Als nicht bezahlt markieren",
    markPaid: "Als bezahlt markieren",
    moreOptionsForInvoice: "Mehr zu Rechnung {number}",
    cancelInvoice: "Rechnung {number} stornieren",
    cancelTheInvoice: "Rechnung stornieren",
    yesCancelInvoice: "Ja, Rechnung {number} stornieren",
    keepThisInvoice: "Diese Rechnung behalten",
    tradeInvoices: "Kundenrechnungen",
    invoiceHasBeenIssued: "Rechnung {number} wurde ausgestellt.",
    openTheCreditNote: "Gutschrift öffnen",
    thesePlantsNeedAPlantPassport:
      "Diese Pflanzen brauchen einen Pflanzenpass, bevor sie rausgehen.",
    makeThePassportNow: "Pass jetzt erstellen",
    invoiceDetailsCouldntBeLoadedJust:
      "Die Rechnungsangaben konnten gerade nicht geladen werden. Bitte versuch es gleich noch einmal.",
    whatYouveWrittenIsKeptFor:
      "Was du geschrieben hast, bleibt erhalten, und nach dem Speichern der Gärtnereidaten kommst du direkt hierher zurück.",
    goToNurseryDetails: "Zu den Gärtnereidaten",
    openNurseryDetails: "Gärtnereidaten öffnen",
    youNeedACustomerBeforeYou:
      "Für eine Rechnung brauchst du einen Kunden, und es gibt noch keinen. Füge einen hinzu und komm dann zu den Kundenrechnungen zurück.",
    addACustomer: "Kunden hinzufügen",
    chooseACustomer: "Kunden wählen…",
    doesntHaveAnAddressSavedYet:
      "Für {name} ist noch keine Adresse gespeichert. Vollständige Rechnungen mit MwSt. brauchen die Adresse des Kunden.",
    openCustomersToAddAnAddress: "Kunden öffnen, um eine Adresse einzutragen",
    line: "Zeile {index}",
    fromThePlantListOptional: "Aus der Pflanzenliste (freiwillig)",
    somethingElse: "Etwas anderes",
    whichTrayAreTheseFrom: "Aus welcher Schale kommen sie?",
    dontChangeAnyTraysCount: "Anzahl in den Schalen nicht ändern",
    inTheTray: "{quantity} in der Schale · {locationName}",
    inTheTray2: "{quantity} in der Schale",
    chooseATray: "Schale wählen",
    plantsComeOffThisTray:
      "Wenn du die Rechnung ausstellst, werden die Pflanzen aus der gewählten Schale abgezogen.",
    description: "Beschreibung",
    quantity: "Menge",
    priceEach: "Stückpreis (£)",
    vat: "MwSt.",
    removeThisLine: "Diese Zeile entfernen",
    addAnotherLine: "Weitere Zeile hinzufügen",
    plantsSuppliedOnIfDifferentFrom:
      "Pflanzen geliefert am (falls anders als das Rechnungsdatum)",
    sameAsInvoiceDate: "Wie Rechnungsdatum",
    setADifferentSupplyDateOptional: "Anderes Lieferdatum angeben (freiwillig)",
    onlyNeededIfThePlantsWere:
      "Nur nötig, wenn die Pflanzen an einem anderen Tag als dem heutigen Rechnungsdatum geliefert wurden.",
    notesOnTheInvoiceOptional: "Hinweise auf der Rechnung (freiwillig)",
    goodsAtNoVat: "Ware zu {rate} %: {net}, keine MwSt.",
    goodsAtVat: "Ware zu {rate} %: {net}, MwSt. {vat}",
    net: "Netto {net}",
    totalVat: "MwSt. gesamt {vat}",
    noVatIsChargedBecauseThe:
      "Es wird keine MwSt. berechnet, weil die Gärtnerei nicht für die MwSt. registriert ist.",
    changeVatSettingsInNurseryDetails:
      "MwSt.-Einstellungen in den Gärtnereidaten ändern",
    total2: "Summe {total}",
    thesePlantsNeedAUkPlant:
      "Diese Pflanzen brauchen einen britischen Pflanzenpass, bevor sie rausgehen, und es fehlen Angaben:",
    yourAphaPlantHealthRegistrationNumber:
      "Deine APHA-Registriernummer für Pflanzengesundheit ist noch nicht eingetragen. Deshalb kann nach dem Ausstellen dieser Rechnung kein Pass erstellt werden.",
    addRegistrationInNurseryDetails:
      "Registriernummer in den Gärtnereidaten eintragen",
    needsAFullBotanicalNameGenus:
      "{commonName} braucht für Teil A des Passes einen vollständigen botanischen Namen (Gattung und Art).",
    addBotanicalNameFor: "Botanischen Namen für {commonName} eintragen",
    issueInvoice: "Rechnung ausstellen",
    loadingInvoices: "Rechnungen werden geladen…",
    findInvoices: "Rechnungen suchen",
    numberOrCustomer: "Nummer oder Kunde",
    invoiceStanding: "Stand der Rechnung",
    invoicesAndCreditNotes: "Rechnungen und Gutschriften",
    creditNote: "Gutschrift {number}: {total}",
    invoice: "Rechnung {number}: {total}",
    invoices: "Rechnungen",
    noInvoicesMatchWhatYoureLooking: "Keine Rechnung passt zu deiner Suche.",
    showAll: "Alle anzeigen",
    emptyTitle: "Es gibt noch keine Kundenrechnungen.",
    emptyBody:
      "Schreib eine, wenn du Pflanzen an einen Betrieb verkaufst, der später bezahlt.",
    writeFirstInvoice: "Erste Rechnung schreiben",
    standard: "Normal, {standard} %",
    reduced: "Ermäßigt, {reduced} %",
    creditNote2: "Gutschrift",
    creditNoteForInvoice: "Gutschrift zu Rechnung {cancels}",
    creditNoteCancelsInvoiceAnyPlants:
      "Gutschrift {creditNote} storniert Rechnung {invoice}. Aus Schalen entnommene Pflanzen sind wieder zurückgebucht.",
    unloaded: {
      customers: "Kunden",
      potSizes: "Topfgrößen",
      trayStock: "Schalenbestand",
    },
    numberColumn: "Nr.",
    standingWords: {
      none: "Keine, 0 %",
      cancelled: "Storniert",
      paid: "Bezahlt",
      overdue: "Überfällig",
    },
    addTheNurserysNameAndAddressUnder:
      "Trag Name und Adresse der Gärtnerei unter Einstellungen, Gärtnereidaten ein, bevor du eine Rechnung ausstellst.",
  },
  purchaseDetail: {
    thatItemCouldntBeChangedJust:
      "Dieser Posten konnte gerade nicht geändert werden. Bitte versuch es noch einmal.",
    pleaseSayWhyThisInvoiceIs:
      "Bitte gib an, warum diese Rechnung storniert wird.",
    seedStore: "Saatgutlager",
    couldntBeLoadedForThisSupplier:
      "Für diese Lieferantenrechnung konnte gerade nicht geladen werden: {listText}. Bitte versuch es noch einmal.",
    oneOfTheSeedEntriesCouldnt:
      "Einer der Saatguteinträge konnte nicht aktualisiert werden. Bitte versuch es noch einmal.",
    seedStoreDetailsUpdated: "Angaben im Saatgutlager aktualisiert.",
    theSeedDetailsCouldntBeSaved:
      "Die Saatgutangaben konnten vor der Aussaat nicht gespeichert werden. Bitte versuch es noch einmal.",
    addedToSeedStore: "Ins Saatgutlager aufgenommen.",
    thisLineCouldntBeMovedInto:
      "Dieser Posten konnte nicht ins Saatgutlager, weil direkt daraus schon eine Charge angelegt wurde.",
    voided: "Storniert",
    paid: "Bezahlt {paidOn}",
    notPaid: "Nicht bezahlt",
    totalWithVat: "Summe mit MwSt.",
    costBeforeVat: "Kosten vor MwSt.",
    vat: "MwSt.",
    notes: "Notizen",
    thisInvoiceWasVoidedOnBy:
      "Diese Rechnung wurde am {isoDay} von {voidedByName} storniert.",
    thisInvoiceWasVoidedOn: "Diese Rechnung wurde am {isoDay} storniert.",
    thisInvoiceWasVoided: "Diese Rechnung wurde storniert.",
    theReasonGivenWas: "Angegebener Grund: {voidReason}",
    itNoLongerCountsTowardsSpending:
      "Sie zählt nicht mehr zu Ausgaben oder Kosten.",
    markPaid: "Als bezahlt markieren",
    openSupplier: "Lieferanten öffnen",
    supplierInvoiceSections: "Abschnitte der Lieferantenrechnung",
    overview: "Übersicht",
    invoice: "Rechnung ({count})",
    invoice2: "Rechnung",
    newSeed: "Neues Saatgut ({count})",
    checkYourNewSeed: "Neues Saatgut prüfen",
    itemsAndCosts: "Posten und Kosten",
    checkAndSave: "Prüfen und speichern",
    putNewSeedInSeedStore: "Neues Saatgut ins Saatgutlager",
    seedLinesAddedToSeedStore: {
      one: "{count} Saatgutposten ins Saatgutlager aufgenommen",
      other: "{count} Saatgutposten ins Saatgutlager aufgenommen",
    },
    chooseWhereThesePacketsAreKept:
      "Wähle, wo diese Tüten liegen, und verknüpfe jede mit einer Pflanze, damit alle direkt aus dem Saatgutlager säen können. Du kannst das überspringen und später im Saatgutlager erledigen.",
    whereAreTheseKept: "Wo liegen sie?",
    chooseAStoragePlace: "Lagerplatz wählen…",
    applyToAll: "Für alle übernehmen",
    seedsPkt: "{seedsPerPacket} Korn/Tüte",
    sowBy: "Aussaat bis {sowBy}",
    lot: "Partie {sourceReference}",
    plant: "Pflanze",
    notLinkedYet: "Noch nicht verknüpft",
    storedIn: "Gelagert in",
    notSet: "Nicht angegeben",
    sowNow: "Jetzt säen",
    saveSeedDetails: "Saatgutangaben speichern",
    skipForNow: "Vorerst überspringen",
    originalInvoice: "Originalrechnung",
    addAReceipt: "Beleg hinzufügen",
    readThisInvoice: "Diese Rechnung einlesen",
    readWithAi: "Mit KI einlesen",
    downloadTheInvoice: "Rechnung herunterladen",
    openFullScreen: "Im Vollbild öffnen",
    removeReceipt: "Beleg entfernen",
    readThisInvoiceReadsTheFile:
      "„Diese Rechnung einlesen“ liest die Datei auf diesem Server. „Mit KI einlesen“ ist freiwillig: Dabei geht nur diese Rechnung an den KI-Dienst, den du in den Einstellungen gewählt hast (ohne Datensammlung, gescannte Seiten über Mistral). Gespeichert wird erst, wenn du das Ergebnis geprüft hast.",
    savedReceipts: "Gespeicherte Belege",
    receipt: "Beleg {index}",
    savedInvoiceOrReceiptFor:
      "Gespeicherte Rechnung oder Beleg von {supplierName}",
    openPdf: "PDF öffnen",
    originalInvoiceFor: "Originalrechnung von {supplierName}",
    noInvoiceOrReceiptHasBeen:
      "Zu dieser Lieferantenrechnung ist noch keine Rechnung und kein Beleg gespeichert.",
    itemsBought: "Gekaufte Posten",
    items: "Posten ({count})",
    qtyVat: "Menge {quantity} ·  {netCost} + MwSt. {vat}",
    vat2: " {netCost} + MwSt. {vat}",
    countForTheNursery: "Zur Gärtnerei zählen",
    received: "{stockPotSizeName} · {potsReceived} erhalten",
    linked: "{stockPotSizeName} · Verknüpft",
    removePotLink: "Topfverknüpfung entfernen",
    inConsumables: "Im Verbrauchsmaterial",
    addToConsumables: "Zum Verbrauchsmaterial",
    addToPotSizes: "Zu Topfgrößen hinzufügen",
    sowFromThis: "Hieraus säen",
    seeHistory: "Verlauf ansehen",
    batchesStarted: {
      one: "Charge angelegt",
      other: "{count} Chargen angelegt",
    },
    addToSeedStore: "Ins Saatgutlager",
    startABatch: "Charge anlegen",
    voidADuplicate: "Doppelte Rechnung stornieren",
    voidThisInvoice: "Diese Rechnung stornieren",
    whyIsItBeingVoided: "Warum wird sie storniert?",
    forExampleItWasEnteredTwice: "Zum Beispiel: doppelt eingegeben",
    keepIt: "Behalten",
  },
  quickSupplierCreateModal: {
    pleaseEnterTheSuppliersName: "Bitte gib den Namen des Lieferanten ein.",
    aSupplierWithThatNameIs:
      "Ein Lieferant mit diesem Namen steht schon auf deiner Liste. Schließ dieses Fenster und wähle ihn aus der Liste.",
    thatSupplierCouldNotBeAdded:
      "Der Lieferant konnte nicht hinzugefügt werden. Bitte prüfe den Namen und versuch es noch einmal.",
    addThisSupplierWithoutLosingAnything:
      "Füge diesen Lieferanten hinzu, ohne etwas auf deiner Rechnung zu verlieren. Die vollständigen Kontaktdaten kannst du später unter Lieferanten eintragen.",
    supplierName: "Name des Lieferanten",
    eGHillsideSeeds: "z. B. Hillside Seeds",
    whatTheySupplyOptional: "Was sie liefern (freiwillig)",
    eGSeedYoungPlantsPots: "z. B. Saatgut, Jungpflanzen, Töpfe",
    plantPassportRegistrationNumberOptional:
      "Registriernummer für Pflanzenpässe (freiwillig)",
    eGGb123456: "z. B. GB 123456",
    notesOptional: "Notizen (freiwillig)",
    addingSupplier: "Lieferant wird hinzugefügt…",
    add: "{name} hinzufügen",
    addSupplier: "Lieferanten hinzufügen",
  },
  supplierDetail: {
    supplierInvoicesForThisSupplierCouldnt:
      "Die Rechnungen dieses Lieferanten konnten gerade nicht geladen werden. Bitte versuch es noch einmal.",
    backToSuppliers: "Zurück zu den Lieferanten",
    totalSpend: "Ausgaben gesamt",
    supplierInvoices: "Lieferantenrechnungen",
    lastInvoice: "Letzte Rechnung",
    noneYet: "Noch keine",
    typicalLeadTime: "Übliche Lieferzeit",
    days: {
      one: "{count} Tag",
      other: "{count} Tage",
    },
    contactDetailsAndRegistrations: "Kontaktdaten und Registrierungen",
    details: "Angaben",
    contact: "Kontakt",
    phone: "Telefon",
    email: "E-Mail",
    address: "Adresse",
    accountReference: "Kundennummer",
    passportRegistration: "Passregistrierung",
    supplierPassportRegistration: "Passregistrierung des Lieferanten",
    otherRegistrationNumbers: "Andere Registriernummern",
    supplierOtherRegistrationNumbers:
      "andere Registriernummern des Lieferanten",
    notes: "Notizen",
    noContactDetailsOrRegistrationNumbers:
      "Es wurden noch keine Kontaktdaten oder Registriernummern eingetragen.",
    supplierInvoicesFromThisSupplier: "Rechnungen dieses Lieferanten",
    noSupplierInvoicesHaveBeenRecorded:
      "Von diesem Lieferanten wurden noch keine Rechnungen erfasst.",
    paid: "Bezahlt {paidOn}",
    notPaid: "Nicht bezahlt",
    archiveSupplier: "Lieferanten archivieren",
    noLongerBuyingFrom: "Kaufst du nicht mehr bei {name}?",
    stoppingUseHidesThemFromNew:
      "Wird der Lieferant nicht mehr genutzt, erscheint er bei neuen Lieferantenrechnungen nicht mehr. Frühere Rechnungen und Aufzeichnungen bleiben, wie sie sind.",
    stopUsing: "{name} nicht mehr verwenden",
    stopUsing2: "Nicht mehr verwenden",
    registrationNumbers: "Registriernummern",
  },
  supplierWizard: {
    nameAndLogo: "Name und Logo",
    contactDetailsAndAddress: "Kontaktdaten und Adresse",
    registrations: "Registrierungen",
    whatTheySupplyAndNotes: "Sortiment und Notizen",
    thatLogoIsBiggerThan2:
      "Das Logo ist größer als 2 MB. Bitte wähle ein kleineres Bild (PNG, JPEG oder WebP).",
    pleaseEnterTheSuppliersNameFirst:
      "Bitte gib zuerst den Namen des Lieferanten ein.",
    pleaseEnterTheSuppliersName: "Bitte gib den Namen des Lieferanten ein.",
    thatSupplierIsAlreadyOnThe: "Dieser Lieferant steht schon auf der Liste.",
    pleaseCheckTheSuppliersDetailsAnd:
      "Bitte prüfe die Angaben zum Lieferanten und versuch es noch einmal.",
    pleaseEnterAName: "Bitte gib einen Namen ein.",
    theSupplierWasSavedButThe:
      "Der Lieferant ist gespeichert, aber das Logo war größer als 2 MB. Wähle ein kleineres und speichere noch einmal, oder mach ohne Logo weiter.",
    theSupplierWasSavedButThe2:
      "Der Lieferant ist gespeichert, aber das Logo konnte nicht hochgeladen werden. Wähle ein Bild (PNG, JPEG oder WebP) und versuch es noch einmal, oder mach ohne Logo weiter.",
    theSupplierWasSavedButThe3:
      "Der Lieferant ist gespeichert, aber das alte Logo konnte nicht entfernt werden. Bitte versuch es noch einmal.",
    backToSupplier: "Zurück zum Lieferanten",
    change: "{name} ändern",
    addASupplier: "Lieferanten hinzufügen",
    supplierSteps: "Schritte zum Lieferanten",
    continueWithoutLogo: "Ohne Logo weiter",
    name: "Name",
    supplierLogoOptional: "Logo des Lieferanten (freiwillig)",
    uploadAPngJpegOrWebp:
      "Lade ein Bild (PNG, JPEG oder WebP, bis 2 MB) hoch, damit dieser Lieferant auf Rechnungen und in der Lieferantenliste auffällt.",
    selectedSupplierLogoPreview: "Vorschau des gewählten Lieferantenlogos",
    chooseADifferentLogo: "Anderes Logo wählen",
    uploadALogo: "Logo hochladen",
    removeLogo: "Logo entfernen",
    contactName: "Name des Kontakts",
    phone: "Telefon",
    email: "E-Mail",
    address: "Adresse",
    passportRegistrationNumber: "Registriernummer für Pässe",
    forExampleGb12345: "Zum Beispiel GB 12345",
    usedAutomaticallyWhenRecordingReceivedUk:
      "Wird automatisch übernommen, wenn du erhaltene britische Pflanzenpässe für Saatgut oder zugekaufte Pflanzen dieses Lieferanten erfasst.",
    seedMarketingOrganicOrAphaNumbers: "Saatgut-, Bio- oder APHA-Nummern",
    seedOnlySuppliersOftenHaveAn:
      "Reine Saatgutlieferanten haben oft eine APHA-Nummer als Abpacker oder Händler nach den Seed Marketing Regulations statt einer Nummer für UK Plant Passports. Trag sie hier ein und nicht unter „Registriernummer für Pässe“, denn es ist nicht die Nummer aus Teil B eines Pflanzenpasses.",
    whatTheySupply: "Was sie liefern",
    forExampleVegetableSeedPlugsCompost:
      "Zum Beispiel Gemüsesaatgut, Jungpflanzen, Substrat und Töpfe",
    typicalLeadTimeDays: "Übliche Lieferzeit (Tage)",
    notes: "Notizen",
    saveChanges: "Änderungen speichern",
    addThisSupplier: "Diesen Lieferanten hinzufügen",
    suchAsAnOrganicCertificateNumber: "Zum Beispiel eine Öko-Zertifikatsnummer",
  },
  suppliers: {
    change: "{name} ändern",
    addASupplier: "Lieferanten hinzufügen",
    savedChangesTo: "Änderungen an {name} gespeichert.",
    added: "{name} hinzugefügt.",
    supplierSaved: "Lieferant gespeichert.",
    suppliers: "Lieferanten",
    supplierPassportRegistrationNumbers: "Registriernummern von Lieferanten",
    loadingSuppliers: "Lieferanten werden geladen…",
    filterSuppliers: "Lieferanten filtern",
    supplierOrPassport: "Name oder Registriernummer",
    noSuppliersHaveBeenAddedYet:
      "Es wurden noch keine Lieferanten hinzugefügt.",
    noSuppliersMatchThatSearch: "Kein Lieferant passt zu dieser Suche.",
    passport: "Pass {passportRegistrationNumber}",
    lastBought: "Zuletzt gekauft {lastPurchaseOn}",
    purchased: "Gekauft",
    supplierInvoices: {
      one: "1 Lieferantenrechnung",
      other: "{count} Lieferantenrechnungen",
    },
    noSupplierInvoicesYet: "Noch keine Lieferantenrechnungen",
    suppliers2: "Lieferanten",
  },
  supplyForm: {
    weCouldntAddThisItemCheck:
      "Dieser Posten konnte nicht hinzugefügt werden. Prüfe die Angaben und versuch es noch einmal.",
    addAConsumable: "Kleinmaterial hinzufügen",
    chooseTheUnitYoullUseWhen:
      "Wähle die Einheit, in der du es beim Anbau verwendest. Für zwei Säcke mit je 50 Litern gib 100 Liter ein.",
    itemName: "Bezeichnung",
    seedCompost: "Aussaaterde",
    unit: "Einheit",
    litresKgOrSheets: "Liter, kg oder Bogen",
    amountInStockOptional: "Vorrat (freiwillig)",
    addToStock: "In den Vorrat",
    enterAnItemNameAndUnit: "Gib zuerst Bezeichnung und Einheit ein.",
  },
  customers: {
    theCustomerListCouldntBeLoaded:
      "Die Kundenliste konnte gerade nicht geladen werden. Bitte versuch es gleich noch einmal.",
    savedChangesTo: "Änderungen an {customerName} gespeichert.",
    added: "{customerName} hinzugefügt.",
    theresAlreadyACustomerWithThat:
      "Einen Kunden mit diesem Namen gibt es schon.",
    pleaseGiveTheCustomerAName: "Bitte gib dem Kunden einen Namen.",
    forgetSAddressEmailAndPhone:
      "Adresse, E-Mail und Telefon von {name} vergessen? Schon ausgestellte Rechnungen behalten ihre Angaben, wie es das Gesetz verlangt.",
    thoseContactDetailsCouldntBeForgotten:
      "Diese Kontaktdaten konnten gerade nicht vergessen werden. Bitte versuch es noch einmal.",
    forgotSContactDetails: "Kontaktdaten von {name} vergessen.",
    deletePermanentlyTheyHaveNoInvoices:
      "{name} endgültig löschen? Es gibt dazu keine Rechnungen, Lieferungen oder Pflanzenpässe.",
    thisCustomerHasInvoicesConsignmentsOr:
      "Zu diesem Kunden gibt es Rechnungen, Lieferungen oder Pflanzenpässe, deshalb lässt er sich nicht löschen. Nutze stattdessen „Kontaktdaten vergessen“.",
    thatCustomerCouldntBeDeletedJust:
      "Dieser Kunde konnte gerade nicht gelöscht werden. Bitte versuch es noch einmal.",
    deleted: "{name} gelöscht.",
    customer: "Kunde",
    address: "Adresse",
    email: "E-Mail",
    phone: "Telefon",
    vatNumber: "USt-IdNr.",
    change: "{name} ändern",
    customers: "Kunden",
    addACustomer: "Kunden hinzufügen",
    loadingCustomers: "Kunden werden geladen…",
    changeTheCustomer: "Kunden ändern",
    name: "Name",
    saveChanges: "Änderungen speichern",
    addThisCustomer: "Diesen Kunden hinzufügen",
    privacyAndRemoval: "Datenschutz und Entfernen",
    forgettingClearsThisCustomersAddressEmail:
      "Beim Vergessen werden Adresse, E-Mail und Telefon dieses Kunden gelöscht. Was schon auf Rechnungen und Pflanzenpässen gedruckt ist, bleibt.",
    forgetContactDetails: "Kontaktdaten vergessen",
    deleteCustomer: "Kunden löschen",
    findACustomer: "Kunden suchen",
    namePhoneOrEmail: "Name, Telefon oder E-Mail",
    emptyTitle: "Es gibt noch keine Kunden.",
    emptyBody:
      "Füge die Betriebe hinzu, denen du Rechnungen schreibst oder UK Plant Passports ausstellst.",
    addFirstCustomer: "Ersten Kunden hinzufügen",
    noCustomersMatchThatSearch: "Kein Kunde passt zu dieser Suche.",
    vat: "USt-IdNr. {vatNumber}",
    customers2: "Kunden",
  },
  purchaseCorrection: {
    thisSupplierInvoiceHasBeenChanged:
      "Diese Lieferantenrechnung wurde geändert oder storniert, seit du sie geöffnet hast. Deine Änderungen wurden deshalb nicht gespeichert. Such sie bitte in der Liste und wähle noch einmal „Ändern“, falls sie noch berichtigt werden muss.",
    keepSuppliesThatAreInUse:
      "Behalte das Material, das schon verwendet wird, auf dieser Lieferantenrechnung.",
    aBatchHasJustBeenStarted:
      "Aus einem Posten, den du entfernt hast, wurde gerade eine Charge angelegt. Deine Änderungen wurden deshalb nicht gespeichert. Wähle bitte „Abbrechen“ und dann noch einmal „Ändern“, um zu sehen, welche Posten Chargen haben.",
    aBatchHasJustBeenStarted2:
      "Aus einem Posten, den du zu Kleinmaterial gemacht hast, wurde gerade eine Charge angelegt. Deine Änderungen wurden deshalb nicht gespeichert. Stell ihn bitte auf Saatgut oder Pflanzen zurück und speichere noch einmal.",
    aBatchHasJustBeenStarted3:
      "Aus dieser Lieferantenrechnung wurde gerade eine Charge angelegt, deshalb lassen sich Lieferant und Datum nicht ändern. Bitte stell beides wieder zurück und speichere noch einmal.",
    seedFromAnItemYouRemoved:
      "Saatgut aus einem Posten, den du entfernt hast, ist schon ausgesät. Deine Änderungen wurden deshalb nicht gespeichert. Lass den Posten auf der Lieferantenrechnung und speichere noch einmal.",
    seedFromAnItemYouChanged:
      "Saatgut aus einem Posten, der jetzt nicht mehr als Saatgut gilt, ist schon ausgesät. Deine Änderungen wurden deshalb nicht gespeichert. Stell ihn auf Saatgut zurück und speichere noch einmal.",
    seedFromThisSupplierInvoiceHas:
      "Saatgut von dieser Lieferantenrechnung ist schon ausgesät, deshalb lassen sich Lieferant und Datum nicht ändern. Bitte stell beides wieder zurück und speichere noch einmal.",
    seedFromAnItemOnThis:
      "Saatgut aus einem Posten dieser Lieferantenrechnung ist schon ausgesät. Die Menge kann deshalb nicht kleiner sein als die schon verbrauchten Tüten.",
    theseChangesSeemToHaveBeen:
      "Diese Änderungen wurden offenbar schon mit anderen Angaben gesendet und deshalb nicht noch einmal gespeichert. Such die Lieferantenrechnung bitte in der Liste und wähle noch einmal „Ändern“, falls sie noch berichtigt werden muss.",
    thisSupplierInvoiceCouldntBeChanged:
      "Diese Lieferantenrechnung konnte gerade nicht geändert werden, weil sich daran inzwischen etwas geändert hat. Such sie bitte in der Liste und versuch es noch einmal.",
  },
  invoiceDraft: {
    unsure: "Unsicher",
    theItemsAddUpToBefore:
      "Die Posten ergeben vor MwSt. {found}, auf der Rechnung steht aber {printed}. Bitte prüfe sie.",
    theVatOnTheItemsComes:
      "Die MwSt. der Posten ergibt {found}, auf der Rechnung steht aber {printed}. Bitte prüfe den MwSt.-Satz jedes Postens.",
    theItemsComeToWithVat:
      "Die Posten ergeben mit MwSt. {found}, die Rechnungssumme ist aber {printed}. Bitte prüfe sie.",
    aDiscountOfOnTheInvoice:
      "Ein Rabatt von {found} auf der Rechnung wurde anteilig von den Posten abgezogen.",
    theInvoiceShowsADiscountOf:
      "Die Rechnung zeigt einen Rabatt von {found}. Das ist mehr, als die Posten kosten, deshalb wurde er nicht abgezogen. Bitte prüfe die Kosten.",
    theDiscountsOnTheItemsAdd:
      "Die Rabatte der Posten ergeben {found}, auf der Rechnung steht aber {printed}. Bitte prüfe die Kosten jedes Postens.",
    theTableOfItemsCouldntBe:
      "Die Tabelle mit den Posten wurde auf der Rechnung nicht gefunden. Die Posten wurden deshalb Zeile für Zeile herausgesucht. Bitte prüfe sie genau.",
    scannedPagesOfThisInvoiceCouldnt: {
      one: "1 gescannte Seite dieser Rechnung konnte gerade nicht gelesen werden, deshalb fehlen ihre Posten hier. Bitte trag sie aus der Rechnung nach.",
      other:
        "{count} gescannte Seiten dieser Rechnung konnten gerade nicht gelesen werden, deshalb fehlen ihre Posten hier. Bitte trag sie aus der Rechnung nach.",
    },
    onlyTheFirstPartOfThis:
      "Nur der erste Teil dieses sehr langen PDFs ging an das KI-Modell. Bitte prüfe, ob am Ende der Rechnung Posten fehlen.",
    somethingOnTheInvoiceDidntAdd:
      "Etwas auf der Rechnung ging nicht auf. Bitte prüfe die Posten genau.",
    theQuantityAndPriceOnThe:
      "Menge und Preis auf der Rechnung ergeben nicht diese Kosten. Bitte prüfe das.",
    theCostOfThisItemCouldnt:
      "Die Kosten dieses Postens konnten nicht gelesen werden. Bitte trag sie aus der Rechnung ein.",
    theVatForThisItemCouldnt:
      "Die MwSt. für diesen Posten war nicht klar zu lesen. Bitte prüfe den MwSt.-Satz.",
    pleaseCheckThisItemAgainstThe:
      "Bitte vergleiche diesen Posten mit der Rechnung.",
    itemsNeedChecking: {
      one: "1 Posten ist zu prüfen.",
      other: "{count} Posten sind zu prüfen.",
    },
    thisMatchesTheInvoicesTotal: "Das stimmt mit der Rechnungssumme überein.",
    theInvoicesTotalIsWithOf:
      "Die Rechnungssumme ist {total}, davon {vat} MwSt.",
    theInvoicesTotalIs: "Die Rechnungssumme ist {total}.",
    noItemsCouldBeFoundIn:
      "Auf dieser Rechnung wurden keine Posten gefunden. Bitte gib sie selbst ein.",
    itemsHaveBeenFilledInFrom: {
      one: "1 Posten wurde aus der Rechnung ausgefüllt. Bitte vergleiche ihn vor dem Speichern mit der Rechnung. Du kannst alles ändern, hinzufügen oder entfernen.",
      other:
        "{count} Posten wurden aus der Rechnung ausgefüllt. Bitte vergleiche sie vor dem Speichern mit der Rechnung. Du kannst alles ändern, hinzufügen oder entfernen.",
    },
    eachItemsVatRateIsThe: {
      one: "Der MwSt.-Satz passt zur MwSt. auf der Rechnung.",
      other: "Der MwSt.-Satz jedes Postens passt zur MwSt. auf der Rechnung.",
    },
    eachItemsVatIsAtThe: {
      one: "Die MwSt. steht auf dem Normalsatz. Bitte ändere den Satz, wenn auf der Rechnung ein anderer steht.",
      other:
        "Die MwSt. jedes Postens steht auf dem Normalsatz. Bitte ändere den Satz bei Posten, für die auf der Rechnung ein anderer steht.",
    },
    n1ItemIsMarkedAsSundries:
      "1 Posten gilt als Kleinmaterial statt als Saatgut oder Pflanzen, daraus wird also keine Charge.",
    itemsAreMarkedAsSundriesRather:
      "{sundries} Posten gelten als Kleinmaterial statt als Saatgut oder Pflanzen, daraus werden also keine Chargen.",
    theSupplierIsSetToFrom:
      "Als Lieferant ist {supplierChosen} eingestellt, nach dem Namen auf der Rechnung.",
    theInvoiceLooksAsIfIts:
      "Die Rechnung scheint von {supplierName} zu sein. Dieser Name steht noch nicht unter deinen Lieferanten. Du kannst ihn gleich hier hinzufügen oder einen anderen Lieferanten wählen.",
  },
  vatRates: {
    standard: {
      set: "{who} hat den Normalsatz am {day} auf {to} % gesetzt.",
      again:
        "{who} hat den Normalsatz am {day} erneut geändert, von {from} % auf {to} %.",
      changed:
        "Der Normalsatz war bis {until} {from} %. {who} hat ihn am {day} auf {to} % geändert.",
    },
    reduced: {
      set: "{who} hat den ermäßigten Satz am {day} auf {to} % gesetzt.",
      again:
        "{who} hat den ermäßigten Satz am {day} erneut geändert, von {from} % auf {to} %.",
      changed:
        "Der ermäßigte Satz war bis {until} {from} %. {who} hat ihn am {day} auf {to} % geändert.",
    },
  },
  groupedLineWarning: {
    thisLooksLikeAGroupedLine:
      "Das sieht nach einem Sammelposten aus und nicht nach einer einzelnen Pflanze oder Saatgutsorte. Gib jede Sorte als eigenen Posten ein, damit Hortiplanner Aussaat, Verluste und UK Plant Passports richtig verfolgen kann.",
  },
} as const;
