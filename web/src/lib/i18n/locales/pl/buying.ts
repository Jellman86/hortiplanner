export const buying = {
  purchases: {
    runningTotal: {
      one: "Suma narastająco z VAT: {total} za {count} pozycję.",
      few: "Suma narastająco z VAT: {total} za {count} pozycje.",
      many: "Suma narastająco z VAT: {total} za {count} pozycji.",
      other: "Suma narastająco z VAT: {total} za {count} pozycji.",
    },
    supplierAndDetails: "Dostawca i dane",
    itemsAndCosts: "Pozycje i koszty",
    checkAndSave: "Sprawdź i zapisz",
    invoiceAndDetails: "Faktura i dane",
    uploadedInvoice: "Przesłana faktura",
    savedInvoice: "Zapisana faktura",
    pleaseAddAtLeastOneItem:
      "Dodaj co najmniej jedną pozycję, zanim przejdziesz dalej.",
    pleaseEnterADescriptionForEach: "Wpisz opis każdej pozycji.",
    pleaseEnterAWholeNumberGreater:
      "Wpisz ilość jako liczbę całkowitą większą od zera lub zostaw puste pole.",
    pleaseEnterACostBeforeVat:
      "Wpisz koszt bez VAT każdej pozycji, najwyżej z dwoma miejscami po przecinku.",
    pleaseEnterVatWithUpTo:
      "Wpisz VAT każdej pozycji, najwyżej z dwoma miejscami po przecinku.",
    pleaseChooseASupplierBeforeContinuing:
      "Wybierz dostawcę, zanim przejdziesz dalej.",
    changeSupplierInvoice: "Zmień fakturę od dostawcy",
    addASupplierInvoice: "Dodaj fakturę od dostawcy",
    addedAsASupplierAndSelected:
      "Dodano dostawcę {name} i wybrano go dla tej faktury.",
    someLinesOnThisSupplierInvoice:
      "Z niektórych pozycji tej faktury od dostawcy rozpoczęto już partie. Sprawdź je dokładnie przed zapisaniem.",
    supplierInvoicesCouldntBeLoadedJust:
      "Nie udało się wczytać faktur od dostawców. Spróbuj ponownie za chwilę.",
    suppliersCouldntBeLoadedJustNow:
      "Nie udało się wczytać dostawców. Spróbuj ponownie za chwilę.",
    plantsCouldntBeLoadedJustNow:
      "Nie udało się wczytać roślin. Spróbuj ponownie za chwilę.",
    theChangesWereSavedButThe:
      "Zmiany zapisano, ale nie udało się dołączyć nowej faktury jako dowodu zakupu. Możesz ją dodać na karcie Faktura.",
    changesToThisSupplierInvoiceFrom:
      "Zapisano zmiany w tej fakturze od {savedSupplier}.",
    changesToThisSupplierInvoiceHave:
      "Zapisano zmiany w tej fakturze od dostawcy.",
    theSupplierInvoiceWasSavedBut:
      "Fakturę od dostawcy zapisano, ale nie udało się dołączyć pliku jako dowodu zakupu. Możesz go dodać poniżej.",
    thisSupplierInvoiceFromHasBeen: "Zapisano tę fakturę od {savedSupplier}.",
    thisSupplierInvoiceHasBeenSaved: "Zapisano tę fakturę od dostawcy.",
    pleaseCheckTheSupplierDateAnd: "Sprawdź dostawcę, datę i kwoty.",
    thatPaymentChangeCouldntBeSaved:
      "Nie udało się zapisać tej zmiany płatności. Spróbuj ponownie.",
    thatFileIsBiggerThan10: "Ten plik ma ponad 10 MB. Wybierz mniejszy.",
    pleaseChooseAPhotoJpegPng: "Wybierz zdjęcie (JPEG, PNG lub WebP) albo PDF.",
    thisSupplierInvoiceChangedBeforeThe:
      "Ta faktura od dostawcy zmieniła się, zanim zapisano dowód zakupu. Odśwież i spróbuj ponownie.",
    thatReceiptCouldntBeSavedJust:
      "Nie udało się zapisać tego dowodu zakupu. Spróbuj ponownie.",
    removeThisInvoiceOrReceiptFrom:
      "Usunąć tę fakturę lub dowód zakupu z faktury od dostawcy?",
    thatReceiptCouldntBeRemovedJust:
      "Nie udało się teraz usunąć tego dowodu zakupu.",
    thatInvoiceCouldntBeVoidedJust:
      "Nie udało się anulować tej faktury. Spróbuj ponownie.",
    newestFirst: "Od najnowszych",
    oldestFirst: "Od najstarszych",
    supplierAToZ: "Dostawca od A do Z",
    supplierZToA: "Dostawca od Z do A",
    highestTotalFirst: "Od najwyższej sumy",
    lowestTotalFirst: "Od najniższej sumy",
    backToSupplierInvoice: "Wróć do faktury od dostawcy",
    backToSupplierInvoices: "Wróć do Faktur od dostawców",
    changeThisSupplierInvoice: "Zmień tę fakturę od dostawcy",
    supplierInvoiceSteps: "Kroki faktury od dostawcy",
    yourUnfinishedSupplierInvoiceWasBrought:
      "Przywrócono Twoją niedokończoną fakturę od dostawcy.",
    startAgain: "Zacznij od nowa",
    goToTheNextItemTo: {
      one: "Przejdź do pozycji do sprawdzenia",
      few: "Przejdź do następnej pozycji do sprawdzenia",
      many: "Przejdź do następnej pozycji do sprawdzenia",
      other: "Przejdź do następnej pozycji do sprawdzenia",
    },
    addAsASupplier: "Dodaj dostawcę {unmatchedSupplierName}",
    whatWasFilledIn: "Co wypełniono",
    tryReadingWithAiInstead: "Spróbuj odczytać z pomocą AI",
    restoreOriginalSupplierInvoice: "Przywróć pierwotną fakturę od dostawcy",
    clearTheForm: "Wyczyść formularz",
    whetherItsBeenPaidAndAny:
      "Informacja o zapłacie i dowody zakupu pozostają przy tej fakturze od dostawcy po zapisaniu zmian.",
    fillInFromAnInvoice: "Wypełnij z faktury",
    readAnInvoiceOrEnterDetails: "Odczytaj fakturę lub wpisz dane ręcznie",
    readingAnInvoice: "odczytywanie faktury",
    readASavedReceiptOrUpload:
      "Odczytaj zapisany dowód zakupu albo prześlij nowy PDF, skan lub zdjęcie, aby zaktualizować te pozycje i je sprawdzić.",
    thisWorksWithADigitalPdf:
      "Działa z cyfrowym plikiem PDF, skanem lub zdjęciem faktury. Wypełnimy dane do sprawdzenia, a plik zostanie dołączony jako dowód zakupu.",
    readSavedReceipt: {
      one: "Odczytaj zapisaną fakturę",
      few: "Odczytaj zapisany dowód zakupu {idx}",
      many: "Odczytaj zapisany dowód zakupu {idx}",
      other: "Odczytaj zapisany dowód zakupu {idx}",
    },
    readReceiptWithAi: {
      one: "Odczytaj zapisaną fakturę z AI",
      few: "Odczytaj dowód zakupu {idx} z AI",
      many: "Odczytaj dowód zakupu {idx} z AI",
      other: "Odczytaj dowód zakupu {idx} z AI",
    },
    uploadAndReadAnotherInvoice: "Prześlij i odczytaj inną fakturę",
    readAnInvoiceWithAi: "Odczytaj fakturę z AI",
    willBeSavedAsTheReceipt: "{name} zostanie zapisany jako dowód zakupu.",
    fillInFromAnInvoiceReads:
      "„Wypełnij z faktury” odczytuje plik na tym serwerze i nie wysyła go poza szkółkę. Odczyt z AI jest opcjonalny: wysyła tylko tę fakturę do usługi AI wybranej w Ustawieniach (bez zbierania danych, a zeskanowane strony przez Mistral) i nic nie jest zapisywane, dopóki nie sprawdzisz wyniku.",
    supplier: "Dostawca",
    choose: "Wybierz…",
    addANewSupplier: "Dodaj nowego dostawcę…",
    addANewSupplier2: "Dodaj nowego dostawcę",
    date: "Data",
    invoiceReference: "Numer faktury",
    batchesHaveAlreadyBeenStartedFrom: {
      one: "Z tej faktury od dostawcy rozpoczęto już partię, więc nie można zmienić dostawcy ani daty.",
      few: "Z tej faktury od dostawcy rozpoczęto już partie, więc nie można zmienić dostawcy ani daty.",
      many: "Z tej faktury od dostawcy rozpoczęto już partie, więc nie można zmienić dostawcy ani daty.",
      other:
        "Z tej faktury od dostawcy rozpoczęto już partie, więc nie można zmienić dostawcy ani daty.",
    },
    enterEachItemWithItsCost:
      "Wpisz każdą pozycję z kosztem bez VAT i wybierz, czy to nasiona, rośliny czy materiały, aby partie powstawały tylko z żywego materiału.",
    itemOf: "Pozycja {index} z {count}",
    thisItemIsRight: "Ta pozycja się zgadza",
    item: "Pozycja",
    whatItIs: "Co to jest",
    lineCategories: "rodzaje pozycji",
    notForTheNursery: "Nie dla szkółki",
    theNotForTheNurseryTick: "pole „Nie dla szkółki”",
    aBatchWasStartedFromThis:
      "Z tej pozycji rozpoczęto partię, więc zostaje w zapasach szkółki.",
    suggestedAsSeedSeedsPkt:
      "Wygląda na nasiona · {seedsPerPacket} nasion/opak.",
    suggestedAsSeed: "Wygląda na nasiona",
    sowBy: "Wysiać do {sowBy}",
    lot: "· Partia {sourceReference}.",
    seedStoreName: "Nazwa w magazynie nasion",
    cleanNameForSeedStore: "Czytelna nazwa w Magazynie nasion",
    matchToPlantOptional: "Dopasuj do rośliny (opcjonalnie)",
    matchLaterInSeedStore: "Dopasuj później w Magazynie nasion",
    suggestedMatches: "Sugerowane dopasowania",
    allNurseryPlants: "Wszystkie rośliny szkółki",
    createNewPlant: "Utwórz nową roślinę",
    savedToSeedStoreCode: "Zapisano w Magazynie nasion · Kod {supplierCode}",
    savedToSeedStore: "Zapisano w Magazynie nasion",
    origin: "· Pochodzenie {originCountry}.",
    quantity: "Ilość",
    costBeforeVatColumn: "Koszt bez VAT (£)",
    costOfAllOfTheseBefore: "Koszt całości, bez VAT (£)",
    thatsEachBeforeVat: "To {net} za sztukę bez VAT.",
    vatRate: "Stawka VAT",
    vat: "VAT (£)",
    removeThisItem: "Usuń tę pozycję",
    batchesWereStartedFromThisItem: {
      one: "Z tej pozycji rozpoczęto partię, więc pozostaje nasionami lub roślinami i nie można jej usunąć.",
      few: "Z tej pozycji rozpoczęto {count} partie, więc pozostaje nasionami lub roślinami i nie można jej usunąć.",
      many: "Z tej pozycji rozpoczęto {count} partii, więc pozostaje nasionami lub roślinami i nie można jej usunąć.",
      other:
        "Z tej pozycji rozpoczęto {count} partii, więc pozostaje nasionami lub roślinami i nie można jej usunąć.",
    },
    theVatRatesCouldntBeFetched:
      "Nie udało się pobrać stawek VAT, więc wpisz VAT dla każdej pozycji.",
    addAnotherItem: "Dodaj kolejną pozycję",
    markAllPlantsAsSeed: "Oznacz wszystkie rośliny jako nasiona",
    checkTheSupplierItemsAndVat:
      "Porównaj dostawcę, pozycje i zestawienie VAT z fakturą, zanim ją zapiszesz.",
    notChosen: "Nie wybrano",
    items: "Pozycje",
    untitledItem: "Pozycja bez nazwy",
    altogetherWhichIsEach:
      "{qty} {description}, razem {netVal}, czyli {netVal2} za sztukę",
    notForTheNurserySoIt: "Nie dla szkółki, więc nie trafi do zapasów.",
    seedStore: "Magazyn nasion: {seedStockDescription}",
    vat2: "{netVal} + {vatVal} VAT",
    costBeforeVat: "Koszt bez VAT: {net}",
    vat3: "VAT: {totalVat}",
    vatAt: "VAT {rate}%: {vat}",
    totalWithVat: "Razem z VAT: {total}",
    theVatOnEachItemIs:
      "VAT każdej pozycji jest liczony z jej stawki, tak aby suma dawała VAT od całości, jak na większości faktur. Jeśli jakaś kwota nie zgadza się z fakturą, wróć do kroku z pozycjami i wpisz właściwą.",
    saveChanges: "Zapisz zmiany",
    saveSupplierInvoice: "Zapisz fakturę od dostawcy",
    skipToTotals: "Przejdź do sum",
    openPdf: "Otwórz PDF",
    previewOfInvoice: "Podgląd faktury",
    supplierInvoices: "Faktury od dostawców",
    loadingSupplierInvoices: "Wczytywanie faktur od dostawców…",
    weOweSuppliers: "Jesteśmy winni dostawcom {owed}.",
    nothingIsOwedToSuppliers: "Nic nie jesteśmy winni dostawcom.",
    addASupplierInvoiceToTrack:
      "Dodaj fakturę od dostawcy, aby śledzić koszty i rozpoczynać partie.",
    supplierInvoicesRecorded: {
      one: "{count} zapisana faktura od dostawcy.",
      few: "{count} zapisane faktury od dostawców.",
      many: "{count} zapisanych faktur od dostawców.",
      other: "{count} zapisanych faktur od dostawców.",
    },
    filterSupplierInvoices: "Filtruj faktury od dostawców",
    supplierRefOrItem: "Dostawca, numer…",
    sortSupplierInvoices: "Sortuj faktury od dostawców",
    notPaid: "Niezapłacone ({unpaidCount})",
    notPaid2: "Niezapłacone",
    hasSeed: "Z nasionami ({seedPurchaseCount})",
    hasSeed2: "Z nasionami",
    voided: "Anulowane ({count})",
    noVoidedInvoicesMatchTheseFilters:
      "Żadna anulowana faktura nie pasuje do tych filtrów.",
    noSupplierInvoicesHaveBeenRecorded:
      "Nie zapisano jeszcze żadnych faktur od dostawców.",
    noSupplierInvoicesMatchTheseFilters:
      "Żadna faktura od dostawcy nie pasuje do tych filtrów.",
    voided2: "Anulowana",
    paid: "Zapłacona {paidOn}",
    total: "Razem",
    paid2: "Opłacona",
    open: "Otwórz",
    andMore: "I jeszcze {count}…",
    netVat: "Netto {netTotal} + VAT {vatTotal}",
    supplierInvoices2: "faktury od dostawców",
    items2: {
      one: "1 pozycja",
      few: "{count} pozycje",
      many: "{count} pozycji",
      other: "{count} pozycji",
    },
    plantLines: {
      one: "1 pozycja roślin",
      few: "{count} pozycje roślin",
      many: "{count} pozycji roślin",
      other: "{count} pozycji roślin",
    },
    sundries: {
      one: "1 materiał",
      few: "{count} materiały",
      many: "{count} materiałów",
      other: "{count} materiałów",
    },
    notForTheNursery2: " · {personal} nie dla szkółki",
    itemWords: {
      seed: "nasiona",
      plants: "rośliny",
      sundries: "materiały",
      seedLines: {
        one: "{count} nasiona",
        few: "{count} nasiona",
        many: "{count} nasion",
        other: "{count} nasion",
      },
    },
  },
  invoices: {
    missingDetails: {
      name: "nazwa",
      address: "adres",
      vatNumber: "numer VAT",
      one: "W danych szkółki brakuje jeszcze: {details}. Faktura musi to zawierać, a wystawionej faktury nie można zmienić, więc najpierw to uzupełnij.",
      several:
        "W danych szkółki brakuje jeszcze: {details}. Faktura musi je zawierać, a wystawionej faktury nie można zmienić, więc najpierw je uzupełnij.",
    },
    nurseryDetails: "Dane szkółki",
    vatRates: "Stawki VAT",
    couldntBeLoadedJustNowSo:
      "Nie udało się teraz wczytać: {list}. Nowe faktury będzie można pisać po ponownej próbie.",
    thePlantList: "lista roślin",
    couldntBeLoadedJustNowYou:
      "Nie udało się teraz wczytać: {list}. Możesz wpisać pozycje ręcznie albo spróbować ponownie.",
    newTradeInvoice: "Nowa faktura sprzedaży",
    all: "Wszystkie",
    notPaid: "Niezapłacone",
    paid: "Opłacona",
    credited: "Skorygowana",
    date: "Data",
    customer: "Klient",
    total: "Razem",
    standing: "Ważna",
    invoicesCouldntBeLoadedJustNow:
      "Nie udało się wczytać faktur. Spróbuj ponownie za chwilę.",
    theVatSettingsCouldntBeReloaded:
      "Nie udało się ponownie wczytać ustawień VAT. Spróbuj jeszcze raz, zanim wystawisz tę fakturę.",
    theVatRatesChangedWhileYou:
      "Stawki VAT zmieniły się w trakcie pisania tej faktury. Sprawdź VAT w każdej pozycji i wystaw ją ponownie.",
    theNurseryIsNoLongerRegistered:
      "Szkółka nie jest już zarejestrowana jako płatnik VAT, więc VAT usunięto z każdej pozycji. Sprawdź fakturę i wystaw ją ponownie.",
    issueThisInvoiceFor: "Wystawić tę fakturę na {total}? Klient: {customer}.",
    comeOffTray: {
      one: "{count} roślina zostanie odjęta ze skrzynki {tray}.",
      few: "{count} rośliny zostaną odjęte ze skrzynki {tray}.",
      many: "{count} roślin zostanie odjętych ze skrzynki {tray}.",
      other: "{count} roślin zostanie odjętych ze skrzynki {tray}.",
    },
    comeOffTrays: "Liczba roślin odjętych ze skrzynek {trays}: {count}.",
    noTrayCountChanges: "Żadne rośliny nie zostaną odjęte z Twoich skrzynek.",
    cantBeChangedOnceIssued:
      "Po wystawieniu nie można jej zmienić, tylko anulować fakturą korygującą.",
    passportCantBeMadeYet:
      "Nie można jeszcze utworzyć paszportu tych roślin, bo brakuje danych.",
    seeMissingPassportDetails: "Zobacz, czego brakuje w paszporcie",
    goBack: "Wróć",
    thesePlantsAreOnAPlant:
      "Te rośliny są objęte blokadą fitosanitarną. Trzymaj je w izolacji i skontaktuj się z APHA przed przenoszeniem, sprzedażą lub zabiegami.",
    displaySeedSavingAndPersonalUse:
      "Partii pokazowych, nasiennych i na własny użytek nie można dodać do faktury sprzedaży.",
    addTheNurserysNameAddressAnd:
      "Dodaj nazwę, adres i numer VAT szkółki w Ustawieniach, Dane szkółki, zanim wystawisz fakturę VAT.",
    oneOfTheTraysDoesntHave:
      "W jednej ze skrzynek nie ma tylu roślin. Sprawdź, ile bierzesz z każdej skrzynki.",
    pleaseCheckEveryLineHasA:
      "Sprawdź, czy każda pozycja ma opis, ilość i cenę.",
    thisInvoiceMayAlreadyHaveBeen:
      "Ta faktura mogła już zostać wystawiona. Anuluj i poszukaj jej na liście faktur, zanim napiszesz ją jeszcze raz.",
    invoiceWasAlreadyIssuedTheFirst:
      "Faktura {number} została wystawiona już za pierwszym razem, przed ostatnimi zmianami, więc ich nie zawiera. Otwórz ją i sprawdź. Jeśli jest błędna, anuluj ją i napisz nową.",
    invoiceCouldntBeMarkedPaidJust:
      "Nie udało się oznaczyć faktury {number} jako zapłaconej. Spróbuj ponownie.",
    invoiceCouldntBeMarkedUnpaidJust:
      "Nie udało się oznaczyć faktury {number} jako niezapłaconej. Spróbuj ponownie.",
    cancelInvoiceWithACreditNote:
      "Anulować fakturę {number} fakturą korygującą? Pobrane rośliny wrócą do swoich skrzynek.",
    thatInvoiceAlreadyHasACredit: "Ta faktura ma już fakturę korygującą.",
    thePlantsWouldGoBackTo:
      "Rośliny wróciłyby do skrzynki, która jest w magazynie lub pudełku z nasionami. Najpierw przenieś skrzynkę do szklarni, na stół lub zagon.",
    itsPlantsWouldGoBackTo:
      "Rośliny wróciłyby do skrzynki stojącej bezpośrednio na terenie, a skrzynki nie mogą tam stać. Najpierw przenieś ją do szklarni, na stół lub zagon.",
    thePlantsCouldntGoBackIn:
      "Rośliny nie mogły wrócić do swoich skrzynek, więc nie wystawiono faktury korygującej.",
    chooseACustomerBeforeIssuingThis:
      "Wybierz klienta, zanim wystawisz tę fakturę.",
    openThePdf: "Otwórz PDF",
    markAsNotPaid: "Oznacz jako niezapłaconą",
    markPaid: "Oznacz jako zapłaconą",
    moreOptionsForInvoice: "Więcej opcji faktury {number}",
    cancelInvoice: "Anuluj fakturę {number}",
    cancelTheInvoice: "Anuluj fakturę",
    yesCancelInvoice: "Tak, anuluj fakturę {number}",
    keepThisInvoice: "Zostaw tę fakturę",
    tradeInvoices: "Faktury sprzedaży",
    invoiceHasBeenIssued: "Faktura {number} została wystawiona.",
    openTheCreditNote: "Otwórz fakturę korygującą",
    thesePlantsNeedAPlantPassport:
      "Te rośliny potrzebują paszportu roślin, zanim wyjadą.",
    makeThePassportNow: "Utwórz paszport teraz",
    invoiceDetailsCouldntBeLoadedJust:
      "Nie udało się wczytać szczegółów faktury. Spróbuj ponownie za chwilę.",
    whatYouveWrittenIsKeptFor:
      "To, co wpisano, zostanie zachowane, a zapisanie Danych szkółki przeniesie Cię prosto z powrotem tutaj.",
    goToNurseryDetails: "Przejdź do Danych szkółki",
    openNurseryDetails: "Otwórz Dane szkółki",
    youNeedACustomerBeforeYou:
      "Do napisania faktury potrzebny jest klient, a nie ma jeszcze żadnego. Dodaj klienta i wróć do Faktur sprzedaży.",
    addACustomer: "Dodaj klienta",
    chooseACustomer: "Wybierz klienta…",
    doesntHaveAnAddressSavedYet:
      "{name} nie ma jeszcze zapisanego adresu. Pełna faktura VAT wymaga adresu klienta.",
    openCustomersToAddAnAddress: "Otwórz Klientów, aby dodać adres",
    line: "Pozycja {index}",
    fromThePlantListOptional: "Z listy roślin (opcjonalnie)",
    somethingElse: "Coś innego",
    whichTrayAreTheseFrom: "Z której skrzynki pochodzą?",
    dontChangeAnyTraysCount: "Nie zmieniaj liczby w żadnej skrzynce",
    inTheTray: "{quantity} w skrzynce · {locationName}",
    inTheTray2: "{quantity} w skrzynce",
    chooseATray: "Wybierz skrzynkę",
    plantsComeOffThisTray:
      "Po wystawieniu faktury rośliny zostaną odjęte z wybranej skrzynki.",
    description: "Opis",
    quantity: "Ilość",
    priceEach: "Cena za sztukę (£)",
    vat: "VAT",
    removeThisLine: "Usuń tę pozycję",
    addAnotherLine: "Dodaj kolejną pozycję",
    plantsSuppliedOnIfDifferentFrom:
      "Rośliny dostarczone dnia (jeśli inaczej niż data faktury)",
    sameAsInvoiceDate: "Tak jak data faktury",
    setADifferentSupplyDateOptional: "Ustaw inną datę dostawy (opcjonalnie)",
    onlyNeededIfThePlantsWere:
      "Potrzebne tylko wtedy, gdy rośliny dostarczono innego dnia niż dzisiejsza data faktury.",
    notesOnTheInvoiceOptional: "Uwagi na fakturze (opcjonalnie)",
    goodsAtNoVat: "Towary ze stawką {rate}%: {net}, bez VAT",
    goodsAtVat: "Towary ze stawką {rate}%: {net}, VAT {vat}",
    net: "Netto {net}",
    totalVat: "VAT razem {vat}",
    noVatIsChargedBecauseThe:
      "VAT nie jest naliczany, bo szkółka nie jest zarejestrowana jako płatnik VAT.",
    changeVatSettingsInNurseryDetails: "Zmień ustawienia VAT w Danych szkółki",
    total2: "Razem {total}",
    thesePlantsNeedAUkPlant:
      "Te rośliny potrzebują brytyjskiego paszportu roślin, zanim wyjadą, a brakuje danych:",
    yourAphaPlantHealthRegistrationNumber:
      "Nie ustawiono jeszcze Twojego numeru rejestracyjnego APHA, więc po wystawieniu tej faktury nie będzie można utworzyć paszportu.",
    addRegistrationInNurseryDetails: "Dodaj numer w Danych szkółki",
    needsAFullBotanicalNameGenus:
      "{commonName} wymaga pełnej nazwy botanicznej (rodzaj i gatunek) w części A paszportu.",
    addBotanicalNameFor: "Dodaj nazwę botaniczną: {commonName}",
    issueInvoice: "Wystaw fakturę",
    loadingInvoices: "Wczytywanie faktur…",
    findInvoices: "Szukaj faktur",
    numberOrCustomer: "Numer lub klient",
    invoiceStanding: "Stan faktury",
    invoicesAndCreditNotes: "Faktury i korekty",
    creditNote: "Faktura korygująca {number}: {total}",
    invoice: "Faktura {number}: {total}",
    invoices: "faktury",
    noInvoicesMatchWhatYoureLooking:
      "Żadna faktura nie pasuje do wyszukiwania.",
    showAll: "Pokaż wszystko",
    emptyTitle: "Nie ma jeszcze faktur sprzedaży.",
    emptyBody:
      "Napisz pierwszą, gdy sprzedasz rośliny firmie, która zapłaci później.",
    writeFirstInvoice: "Wystaw pierwszą fakturę",
    standard: "Podstawowa, {standard}%",
    reduced: "Obniżona, {reduced}%",
    creditNote2: "Faktura korygująca",
    creditNoteForInvoice: "Korekta do faktury {cancels}",
    creditNoteCancelsInvoiceAnyPlants:
      "Faktura korygująca {creditNote} anuluje fakturę {invoice}. Rośliny pobrane ze skrzynek wróciły na miejsce.",
    unloaded: {
      customers: "Klienci",
      potSizes: "rozmiary doniczek",
      trayStock: "stan skrzynek",
    },
    numberColumn: "Nr",
    standingWords: {
      none: "Brak, 0%",
      cancelled: "Anulowana",
      paid: "Opłacona",
      overdue: "Po terminie",
    },
    addTheNurserysNameAndAddressUnder:
      "Dodaj nazwę i adres szkółki w Ustawieniach, Dane szkółki, zanim wystawisz fakturę.",
  },
  purchaseDetail: {
    thatItemCouldntBeChangedJust:
      "Nie udało się zmienić tej pozycji. Spróbuj ponownie.",
    pleaseSayWhyThisInvoiceIs: "Podaj powód anulowania tej faktury.",
    seedStore: "Magazyn nasion",
    couldntBeLoadedForThisSupplier:
      "Dla tej faktury od dostawcy nie udało się wczytać: {listText}. Spróbuj ponownie.",
    oneOfTheSeedEntriesCouldnt:
      "Nie udało się zaktualizować jednego z wpisów nasion. Spróbuj ponownie.",
    seedStoreDetailsUpdated: "Zaktualizowano dane w Magazynie nasion.",
    theSeedDetailsCouldntBeSaved:
      "Nie udało się zapisać danych nasion przed wysiewem. Spróbuj ponownie.",
    addedToSeedStore: "Dodano do Magazynu nasion.",
    thisLineCouldntBeMovedInto:
      "Tej pozycji nie można przenieść do Magazynu nasion, bo bezpośrednio z niej rozpoczęto już partię.",
    voided: "Anulowana",
    paid: "Zapłacona {paidOn}",
    notPaid: "Niezapłacone",
    totalWithVat: "Razem z VAT",
    costBeforeVat: "Koszt bez VAT",
    vat: "VAT",
    notes: "Notatki",
    thisInvoiceWasVoidedOnBy: "Tę fakturę anulowano {isoDay} ({voidedByName}).",
    thisInvoiceWasVoidedOn: "Tę fakturę anulowano {isoDay}.",
    thisInvoiceWasVoided: "Tę fakturę anulowano.",
    theReasonGivenWas: "Podany powód: {voidReason}",
    itNoLongerCountsTowardsSpending:
      "Nie liczy się już do wydatków ani kosztów.",
    markPaid: "Oznacz jako zapłaconą",
    openSupplier: "Otwórz dostawcę",
    supplierInvoiceSections: "Części faktury od dostawcy",
    overview: "Przegląd",
    invoice: "Faktura ({count})",
    invoice2: "Faktura",
    newSeed: "Nowe nasiona ({count})",
    checkYourNewSeed: "Sprawdź nowe nasiona",
    itemsAndCosts: "Pozycje i koszty",
    checkAndSave: "Sprawdź i zapisz",
    putNewSeedInSeedStore: "Dodaj nowe nasiona do Magazynu nasion",
    seedLinesAddedToSeedStore: {
      one: "{count} pozycja nasion dodana do Magazynu nasion",
      few: "{count} pozycje nasion dodane do Magazynu nasion",
      many: "{count} pozycji nasion dodanych do Magazynu nasion",
      other: "{count} pozycji nasion dodanych do Magazynu nasion",
    },
    chooseWhereThesePacketsAreKept:
      "Wybierz, gdzie leżą te torebki, i powiąż każdą z rośliną, aby każdy mógł siać prosto z Magazynu nasion. Możesz to pominąć i dokończyć później w Magazynie nasion.",
    whereAreTheseKept: "Gdzie są przechowywane?",
    chooseAStoragePlace: "Wybierz miejsce przechowywania…",
    applyToAll: "Zastosuj do wszystkich",
    seedsPkt: "{seedsPerPacket} nasion/opak.",
    sowBy: "Wysiać do {sowBy}",
    lot: "Partia {sourceReference}",
    plant: "Roślina",
    notLinkedYet: "Jeszcze niepowiązane",
    storedIn: "Przechowywane w",
    notSet: "Nie ustawiono",
    sowNow: "Wysiej teraz",
    saveSeedDetails: "Zapisz dane nasion",
    skipForNow: "Pomiń na razie",
    originalInvoice: "Oryginał faktury",
    addAReceipt: "Dodaj dowód zakupu",
    readThisInvoice: "Odczytaj tę fakturę",
    readWithAi: "Odczytaj z AI",
    downloadTheInvoice: "Pobierz fakturę",
    openFullScreen: "Otwórz na pełnym ekranie",
    removeReceipt: "Usuń dowód zakupu",
    readThisInvoiceReadsTheFile:
      "„Odczytaj tę fakturę” odczytuje plik na tym serwerze. „Odczytaj z AI” jest opcjonalne: wysyła tylko tę fakturę do usługi AI wybranej w Ustawieniach (bez zbierania danych, a zeskanowane strony przez Mistral) i nic nie jest zapisywane, dopóki nie sprawdzisz wyniku.",
    savedReceipts: "Zapisane dowody zakupu",
    receipt: "Dowód zakupu {index}",
    savedInvoiceOrReceiptFor:
      "Zapisana faktura lub dowód zakupu: {supplierName}",
    openPdf: "Otwórz PDF",
    originalInvoiceFor: "Oryginał faktury: {supplierName}",
    noInvoiceOrReceiptHasBeen:
      "Do tej faktury od dostawcy nie zapisano jeszcze żadnego dokumentu.",
    itemsBought: "Kupione pozycje",
    items: "Pozycje ({count})",
    qtyVat: "Ilość {quantity} ·  {netCost} + VAT {vat}",
    vat2: " {netCost} + VAT {vat}",
    countForTheNursery: "Licz dla szkółki",
    received: "{stockPotSizeName} · otrzymano {potsReceived}",
    linked: "{stockPotSizeName} · Powiązano",
    removePotLink: "Usuń powiązanie z doniczką",
    inConsumables: "W Materiałach",
    addToConsumables: "Dodaj do Materiałów",
    addToPotSizes: "Dodaj do Rozmiarów doniczek",
    sowFromThis: "Wysiej z tego",
    seeHistory: "Zobacz historię",
    batchesStarted: {
      one: "Rozpoczęto partię",
      few: "Rozpoczęto {count} partie",
      many: "Rozpoczęto {count} partii",
      other: "Rozpoczęto {count} partii",
    },
    addToSeedStore: "Dodaj do Magazynu nasion",
    startABatch: "Rozpocznij partię",
    voidADuplicate: "Anuluj duplikat",
    voidThisInvoice: "Anuluj tę fakturę",
    whyIsItBeingVoided: "Dlaczego ją anulować?",
    forExampleItWasEnteredTwice: "Na przykład wpisano ją dwa razy",
    keepIt: "Zostaw",
  },
  quickSupplierCreateModal: {
    pleaseEnterTheSuppliersName: "Wpisz nazwę dostawcy.",
    aSupplierWithThatNameIs:
      "Dostawca o tej nazwie jest już na liście. Zamknij to okno i wybierz go z listy.",
    thatSupplierCouldNotBeAdded:
      "Nie udało się dodać tego dostawcy. Sprawdź nazwę i spróbuj ponownie.",
    addThisSupplierWithoutLosingAnything:
      "Dodaj tego dostawcę, nie tracąc nic z faktury. Pełne dane kontaktowe możesz uzupełnić później w Dostawcach.",
    supplierName: "Nazwa dostawcy",
    eGHillsideSeeds: "np. Hillside Seeds",
    whatTheySupplyOptional: "Co dostarcza (opcjonalnie)",
    eGSeedYoungPlantsPots: "np. nasiona, młode rośliny, doniczki",
    plantPassportRegistrationNumberOptional:
      "Numer rejestracyjny do paszportów roślin (opcjonalnie)",
    eGGb123456: "np. GB 123456",
    notesOptional: "Notatki (opcjonalnie)",
    addingSupplier: "Dodawanie dostawcy…",
    add: "Dodaj: {name}",
    addSupplier: "Dodaj dostawcę",
  },
  supplierDetail: {
    supplierInvoicesForThisSupplierCouldnt:
      "Nie udało się wczytać faktur tego dostawcy. Spróbuj ponownie.",
    backToSuppliers: "Wróć do dostawców",
    totalSpend: "Wydatki razem",
    supplierInvoices: "Faktury od dostawców",
    lastInvoice: "Ostatnia faktura",
    noneYet: "Jeszcze brak",
    typicalLeadTime: "Zwykły czas dostawy",
    days: {
      one: "{count} dzień",
      few: "{count} dni",
      many: "{count} dni",
      other: "{count} dni",
    },
    contactDetailsAndRegistrations: "Dane kontaktowe i rejestracje",
    details: "Szczegóły",
    contact: "Kontakt",
    phone: "Telefon",
    email: "E-mail",
    address: "Adres",
    accountReference: "Numer klienta",
    passportRegistration: "Rejestracja paszportowa",
    supplierPassportRegistration: "rejestracja paszportowa dostawcy",
    otherRegistrationNumbers: "Inne numery rejestracyjne",
    supplierOtherRegistrationNumbers: "inne numery rejestracyjne dostawcy",
    notes: "Notatki",
    noContactDetailsOrRegistrationNumbers:
      "Nie dodano jeszcze danych kontaktowych ani numerów rejestracyjnych.",
    supplierInvoicesFromThisSupplier: "Faktury od tego dostawcy",
    noSupplierInvoicesHaveBeenRecorded:
      "Nie zapisano jeszcze żadnych faktur od tego dostawcy.",
    paid: "Zapłacona {paidOn}",
    notPaid: "Niezapłacone",
    archiveSupplier: "Archiwizuj dostawcę",
    noLongerBuyingFrom: "Nie kupujesz już od {name}?",
    stoppingUseHidesThemFromNew:
      "Gdy przestaniesz korzystać z dostawcy, nie pojawi się on na nowych fakturach od dostawców. Dawne faktury i zapisy zostaną bez zmian.",
    stopUsing: "Przestań używać: {name}",
    stopUsing2: "Przestań używać",
    registrationNumbers: "Numery rejestracyjne",
  },
  supplierWizard: {
    nameAndLogo: "Nazwa i logo",
    contactDetailsAndAddress: "Dane kontaktowe i adres",
    registrations: "Rejestracje",
    whatTheySupplyAndNotes: "Oferta i notatki",
    thatLogoIsBiggerThan2:
      "To logo ma ponad 2 MB. Wybierz mniejszy obraz PNG, JPEG lub WebP.",
    pleaseEnterTheSuppliersNameFirst: "Najpierw wpisz nazwę dostawcy.",
    pleaseEnterTheSuppliersName: "Wpisz nazwę dostawcy.",
    thatSupplierIsAlreadyOnThe: "Ten dostawca jest już na liście.",
    pleaseCheckTheSuppliersDetailsAnd:
      "Sprawdź dane dostawcy i spróbuj ponownie.",
    pleaseEnterAName: "Wpisz nazwę.",
    theSupplierWasSavedButThe:
      "Dostawcę zapisano, ale logo miało ponad 2 MB. Wybierz mniejsze i zapisz ponownie albo przejdź dalej bez logo.",
    theSupplierWasSavedButThe2:
      "Dostawcę zapisano, ale nie udało się przesłać logo. Wybierz obraz PNG, JPEG lub WebP i spróbuj ponownie albo przejdź dalej bez logo.",
    theSupplierWasSavedButThe3:
      "Dostawcę zapisano, ale nie udało się usunąć starego logo. Spróbuj ponownie.",
    backToSupplier: "Wróć do dostawcy",
    change: "Zmień: {name}",
    addASupplier: "Dodaj dostawcę",
    supplierSteps: "Kroki dostawcy",
    continueWithoutLogo: "Dalej bez logo",
    name: "Nazwa",
    supplierLogoOptional: "Logo dostawcy (opcjonalnie)",
    uploadAPngJpegOrWebp:
      "Prześlij obraz PNG, JPEG lub WebP do 2 MB, aby ten dostawca wyróżniał się na fakturach i liście dostawców.",
    selectedSupplierLogoPreview: "Podgląd wybranego logo dostawcy",
    chooseADifferentLogo: "Wybierz inne logo",
    uploadALogo: "Prześlij logo",
    removeLogo: "Usuń logo",
    contactName: "Osoba kontaktowa",
    phone: "Telefon",
    email: "E-mail",
    address: "Adres",
    passportRegistrationNumber: "Numer rejestracji paszportowej",
    forExampleGb12345: "Na przykład GB 12345",
    usedAutomaticallyWhenRecordingReceivedUk:
      "Używany automatycznie przy zapisywaniu otrzymanych brytyjskich paszportów roślin dla nasion lub roślin kupionych od tego dostawcy.",
    seedMarketingOrganicOrAphaNumbers: "Numery nasienne, ekologiczne lub APHA",
    seedOnlySuppliersOftenHaveAn:
      "Dostawcy samych nasion często mają numer APHA pakującego lub handlowca według Seed Marketing Regulations, a nie numer UK Plant Passport. Wpisz go tutaj, a nie w Numerze rejestracji paszportowej, bo to nie jest numer z części B paszportu roślin.",
    whatTheySupply: "Co dostarcza",
    forExampleVegetableSeedPlugsCompost:
      "Na przykład nasiona warzyw, sadzonki w multiplatach, podłoże i doniczki",
    typicalLeadTimeDays: "Zwykły czas dostawy (dni)",
    notes: "Notatki",
    saveChanges: "Zapisz zmiany",
    addThisSupplier: "Dodaj tego dostawcę",
    suchAsAnOrganicCertificateNumber:
      "Na przykład numer certyfikatu ekologicznego",
  },
  suppliers: {
    change: "Zmień: {name}",
    addASupplier: "Dodaj dostawcę",
    savedChangesTo: "Zapisano zmiany: {name}.",
    added: "Dodano: {name}.",
    supplierSaved: "Zapisano dostawcę.",
    suppliers: "Dostawcy",
    supplierPassportRegistrationNumbers: "numery rejestracyjne dostawców",
    loadingSuppliers: "Wczytywanie dostawców…",
    filterSuppliers: "Filtruj dostawców",
    supplierOrPassport: "Nazwa lub numer rejestracyjny",
    noSuppliersHaveBeenAddedYet: "Nie dodano jeszcze żadnych dostawców.",
    noSuppliersMatchThatSearch: "Żaden dostawca nie pasuje do wyszukiwania.",
    passport: "Paszport {passportRegistrationNumber}",
    lastBought: "Ostatni zakup {lastPurchaseOn}",
    purchased: "Kupiono",
    supplierInvoices: {
      one: "1 faktura od dostawcy",
      few: "{count} faktury od dostawcy",
      many: "{count} faktur od dostawcy",
      other: "{count} faktur od dostawcy",
    },
    noSupplierInvoicesYet: "Jeszcze brak faktur od dostawcy",
    suppliers2: "dostawcy",
  },
  supplyForm: {
    weCouldntAddThisItemCheck:
      "Nie udało się dodać tej pozycji. Sprawdź dane i spróbuj ponownie.",
    addAConsumable: "Dodaj materiał",
    chooseTheUnitYoullUseWhen:
      "Wybierz jednostkę, której używasz przy uprawie. Dla dwóch worków po 50 litrów wpisz 100 litrów.",
    itemName: "Nazwa pozycji",
    seedCompost: "Podłoże do wysiewu",
    unit: "Jednostka",
    litresKgOrSheets: "Litry, kg lub arkusze",
    amountInStockOptional: "Ilość w zapasie (opcjonalnie)",
    addToStock: "Dodaj do zapasu",
    enterAnItemNameAndUnit: "Najpierw wpisz nazwę i jednostkę.",
  },
  customers: {
    theCustomerListCouldntBeLoaded:
      "Nie udało się wczytać listy klientów. Spróbuj ponownie za chwilę.",
    savedChangesTo: "Zapisano zmiany: {customerName}.",
    added: "Dodano: {customerName}.",
    theresAlreadyACustomerWithThat: "Klient o tej nazwie już istnieje.",
    pleaseGiveTheCustomerAName: "Nadaj klientowi nazwę.",
    forgetSAddressEmailAndPhone:
      "Zapomnieć adres, e-mail i telefon klienta {name}? Wystawione faktury zachowują swoje dane, jak wymaga prawo.",
    thoseContactDetailsCouldntBeForgotten:
      "Nie udało się zapomnieć tych danych kontaktowych. Spróbuj ponownie.",
    forgotSContactDetails: "Zapomniano dane kontaktowe klienta {name}.",
    deletePermanentlyTheyHaveNoInvoices:
      "Usunąć klienta {name} na stałe? Nie ma żadnych faktur, wysyłek ani paszportów roślin.",
    thisCustomerHasInvoicesConsignmentsOr:
      "Ten klient ma faktury, wysyłki lub paszporty roślin, więc nie można go usunąć. Użyj opcji „Zapomnij dane kontaktowe”.",
    thatCustomerCouldntBeDeletedJust:
      "Nie udało się usunąć tego klienta. Spróbuj ponownie.",
    deleted: "Usunięto: {name}.",
    customer: "Klient",
    address: "Adres",
    email: "E-mail",
    phone: "Telefon",
    vatNumber: "numer VAT",
    change: "Zmień: {name}",
    customers: "Klienci",
    addACustomer: "Dodaj klienta",
    loadingCustomers: "Wczytywanie klientów…",
    changeTheCustomer: "Zmień klienta",
    name: "Nazwa",
    saveChanges: "Zapisz zmiany",
    addThisCustomer: "Dodaj tego klienta",
    privacyAndRemoval: "Prywatność i usuwanie",
    forgettingClearsThisCustomersAddressEmail:
      "Zapomnienie usuwa adres, e-mail i telefon klienta, ale zachowuje to, co już wydrukowano na fakturach i paszportach roślin.",
    forgetContactDetails: "Zapomnij dane kontaktowe",
    deleteCustomer: "Usuń klienta",
    findACustomer: "Szukaj klienta",
    namePhoneOrEmail: "Nazwa, telefon lub e-mail",
    emptyTitle: "Nie ma jeszcze klientów.",
    emptyBody:
      "Dodaj firmy, którym wystawiasz faktury lub wysyłasz dokumenty UK Plant Passport.",
    addFirstCustomer: "Dodaj pierwszego klienta",
    noCustomersMatchThatSearch: "Żaden klient nie pasuje do wyszukiwania.",
    vat: "VAT {vatNumber}",
    customers2: "klienci",
  },
  purchaseCorrection: {
    thisSupplierInvoiceHasBeenChanged:
      "Ta faktura od dostawcy została zmieniona lub anulowana po jej otwarciu, więc Twoje zmiany nie zostały zapisane. Znajdź ją na liście i ponownie wybierz Zmień, jeśli nadal wymaga poprawek.",
    keepSuppliesThatAreInUse:
      "Zostaw na tej fakturze od dostawcy materiały, które są w użyciu.",
    aBatchHasJustBeenStarted:
      "Z usuniętej pozycji właśnie rozpoczęto partię, więc Twoje zmiany nie zostały zapisane. Wybierz Anuluj, a potem ponownie Zmień, aby zobaczyć, które pozycje mają partie.",
    aBatchHasJustBeenStarted2:
      "Z pozycji zmienionej na materiały właśnie rozpoczęto partię, więc Twoje zmiany nie zostały zapisane. Ustaw ją z powrotem na nasiona lub rośliny i zapisz ponownie.",
    aBatchHasJustBeenStarted3:
      "Z tej faktury od dostawcy właśnie rozpoczęto partię, więc nie można zmienić dostawcy ani daty. Przywróć je i zapisz ponownie.",
    seedFromAnItemYouRemoved:
      "Nasiona z usuniętej pozycji zostały już wysiane, więc Twoje zmiany nie zostały zapisane. Zostaw tę pozycję na fakturze i zapisz ponownie.",
    seedFromAnItemYouChanged:
      "Nasiona z pozycji, która nie jest już oznaczona jako nasiona, zostały wysiane, więc Twoje zmiany nie zostały zapisane. Ustaw ją z powrotem na nasiona i zapisz ponownie.",
    seedFromThisSupplierInvoiceHas:
      "Nasiona z tej faktury od dostawcy zostały już wysiane, więc nie można zmienić dostawcy ani daty. Przywróć je i zapisz ponownie.",
    seedFromAnItemOnThis:
      "Nasiona z pozycji na tej fakturze zostały już wysiane, więc ilość nie może być mniejsza niż liczba zużytych opakowań.",
    theseChangesSeemToHaveBeen:
      "Te zmiany wyglądają na już wysłane z innymi danymi, więc nie zapisano ich drugi raz. Znajdź fakturę na liście i ponownie wybierz Zmień, jeśli nadal wymaga poprawek.",
    thisSupplierInvoiceCouldntBeChanged:
      "Nie udało się zmienić tej faktury od dostawcy, bo w międzyczasie coś się w niej zmieniło. Znajdź ją na liście i spróbuj ponownie.",
  },
  invoiceDraft: {
    unsure: "Niepewne",
    theItemsAddUpToBefore:
      "Pozycje dają razem {found} bez VAT, a na fakturze jest {printed}. Sprawdź je.",
    theVatOnTheItemsComes:
      "VAT pozycji to {found}, a na fakturze jest {printed}. Sprawdź stawkę VAT każdej pozycji.",
    theItemsComeToWithVat:
      "Pozycje dają razem {found} z VAT, a suma faktury to {printed}. Sprawdź je.",
    aDiscountOfOnTheInvoice:
      "Rabat {found} z faktury odjęto od pozycji proporcjonalnie.",
    theInvoiceShowsADiscountOf:
      "Na fakturze jest rabat {found}, większy niż koszt pozycji, więc go nie odjęto. Sprawdź koszty.",
    theDiscountsOnTheItemsAdd:
      "Rabaty na pozycjach dają razem {found}, a na fakturze jest {printed}. Sprawdź koszt każdej pozycji.",
    theTableOfItemsCouldntBe:
      "Nie znaleziono na fakturze tabeli z pozycjami, więc odczytano je wiersz po wierszu. Sprawdź je dokładnie.",
    scannedPagesOfThisInvoiceCouldnt: {
      one: "Nie udało się odczytać 1 zeskanowanej strony tej faktury, więc brakuje jej pozycji. Dodaj je z faktury.",
      few: "Nie udało się odczytać {count} zeskanowanych stron tej faktury, więc brakuje ich pozycji. Dodaj je z faktury.",
      many: "Nie udało się odczytać {count} zeskanowanych stron tej faktury, więc brakuje ich pozycji. Dodaj je z faktury.",
      other:
        "Nie udało się odczytać {count} zeskanowanych stron tej faktury, więc brakuje ich pozycji. Dodaj je z faktury.",
    },
    onlyTheFirstPartOfThis:
      "Do modelu AI wysłano tylko pierwszą część tego bardzo długiego pliku PDF. Sprawdź, czy nie brakuje pozycji z końca faktury.",
    somethingOnTheInvoiceDidntAdd:
      "Coś na fakturze się nie zgadzało. Sprawdź dokładnie pozycje.",
    theQuantityAndPriceOnThe:
      "Ilość i cena na fakturze nie dają tego kosztu. Sprawdź to.",
    theCostOfThisItemCouldnt:
      "Nie udało się odczytać kosztu tej pozycji. Wpisz go z faktury.",
    theVatForThisItemCouldnt:
      "Nie udało się wyraźnie odczytać VAT tej pozycji. Sprawdź jej stawkę VAT.",
    pleaseCheckThisItemAgainstThe: "Porównaj tę pozycję z fakturą.",
    itemsNeedChecking: {
      one: "1 pozycja do sprawdzenia.",
      few: "{count} pozycje do sprawdzenia.",
      many: "{count} pozycji do sprawdzenia.",
      other: "{count} pozycji do sprawdzenia.",
    },
    thisMatchesTheInvoicesTotal: "Zgadza się z sumą faktury.",
    theInvoicesTotalIsWithOf: "Suma faktury to {total}, w tym {vat} VAT.",
    theInvoicesTotalIs: "Suma faktury to {total}.",
    noItemsCouldBeFoundIn:
      "Na tej fakturze nie znaleziono pozycji. Wpisz je ręcznie.",
    itemsHaveBeenFilledInFrom: {
      one: "Wypełniono 1 pozycję z faktury. Porównaj ją z fakturą przed zapisaniem. Wszystko możesz zmienić, dodać lub usunąć.",
      few: "Wypełniono {count} pozycje z faktury. Porównaj je z fakturą przed zapisaniem. Wszystko możesz zmienić, dodać lub usunąć.",
      many: "Wypełniono {count} pozycji z faktury. Porównaj je z fakturą przed zapisaniem. Wszystko możesz zmienić, dodać lub usunąć.",
      other:
        "Wypełniono {count} pozycji z faktury. Porównaj je z fakturą przed zapisaniem. Wszystko możesz zmienić, dodać lub usunąć.",
    },
    eachItemsVatRateIsThe: {
      one: "Jej stawka VAT odpowiada kwocie VAT na fakturze.",
      few: "Stawka VAT każdej pozycji odpowiada kwocie VAT na fakturze.",
      many: "Stawka VAT każdej pozycji odpowiada kwocie VAT na fakturze.",
      other: "Stawka VAT każdej pozycji odpowiada kwocie VAT na fakturze.",
    },
    eachItemsVatIsAtThe: {
      one: "Ma stawkę podstawową VAT. Zmień ją, jeśli na fakturze jest inna.",
      few: "Każda pozycja ma stawkę podstawową VAT. Zmień ją tam, gdzie na fakturze jest inna.",
      many: "Każda pozycja ma stawkę podstawową VAT. Zmień ją tam, gdzie na fakturze jest inna.",
      other:
        "Każda pozycja ma stawkę podstawową VAT. Zmień ją tam, gdzie na fakturze jest inna.",
    },
    n1ItemIsMarkedAsSundries:
      "1 pozycja jest oznaczona jako materiały, a nie nasiona lub rośliny, więc nie rozpocznie partii.",
    itemsAreMarkedAsSundriesRather:
      "Pozycje oznaczone jako materiały, a nie nasiona lub rośliny: {sundries}. Nie rozpoczną partii.",
    theSupplierIsSetToFrom:
      "Wybrany dostawca to {supplierChosen}, według nazwy na fakturze.",
    theInvoiceLooksAsIfIts:
      "Faktura wygląda na wystawioną przez {supplierName}. Tej firmy nie ma jeszcze wśród dostawców. Możesz ją tu dodać albo wybrać innego dostawcę.",
  },
  vatRates: {
    standard: {
      set: "{day}: {who} ustawia stawkę podstawową na {to}%.",
      again:
        "{day}: {who} ponownie zmienia stawkę podstawową z {from}% na {to}%.",
      changed:
        "Stawka podstawowa wynosiła {from}% do {until}. {day}: {who} zmienia ją na {to}%.",
    },
    reduced: {
      set: "{day}: {who} ustawia stawkę obniżoną na {to}%.",
      again:
        "{day}: {who} ponownie zmienia stawkę obniżoną z {from}% na {to}%.",
      changed:
        "Stawka obniżona wynosiła {from}% do {until}. {day}: {who} zmienia ją na {to}%.",
    },
  },
  groupedLineWarning: {
    thisLooksLikeAGroupedLine:
      "To wygląda na pozycję zbiorczą, a nie jedną roślinę lub odmianę nasion. Wpisz każdą odmianę osobno, aby Hortiplanner poprawnie śledził wysiew, straty i UK Plant Passports.",
  },
} as const;
