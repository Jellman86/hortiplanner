export const work = {
  scan: {
    label: "Zeskanuj etykietę lub wpisz jej kod",
    placeholder: "Kod skrzynki lub miejsca",
    touchPlaceholder: "C000012",
    submitLabel: "Otwórz tę etykietę",
    cameraPrimaryLabel: "Skanuj aparatem",
    cameraSecondaryLabel: "Użyj aparatu",
    emptyHint:
      "Pole jest puste. Zeskanuj etykietę lub wpisz wydrukowany kod, np. C000012 dla skrzynki albo P0003 dla miejsca.",
  },
  gettingStarted: {
    heading: "Przygotuj swoją szkółkę",
    intro:
      "Możesz przerwać w dowolnej chwili i wrócić. Każdy krok odhaczy się sam po wykonaniu.",
    progress: "Zrobione: {completed} z 6",
    areaKinds: {
      Greenhouse: "Szklarnia",
      Polytunnel: "Tunel foliowy",
      StandingBed: "Kontenerownia",
      ColdFrame: "Inspekt",
      SalesArea: "Strefa sprzedaży",
      Area: "Obszar lub plac",
    },
    step1Title: "Podaj nazwę i adres swojej szkółki",
    step1Intro: "Pojawią się na fakturach i paszportach roślin.",
    nurseryNameLabel: "Nazwa szkółki",
    nurseryNamePlaceholder: "Meadowbrook Nursery",
    addressLabel: "Adres",
    addressPlaceholder: "1 Nursery Lane, Anytown, AB1 2CD",
    saveNameAndAddress: "Zapisz nazwę i adres",
    step1Missing: "Podaj nazwę i adres swojej szkółki.",
    nurseryLoadFailed:
      "Nie udało się wczytać danych szkółki. Spróbuj ponownie.",
    nurserySaveFailed:
      "Nie udało się zapisać danych szkółki. Spróbuj ponownie.",
    step2Title:
      "Czy sprzedajesz firmom albo przez internet, telefonicznie lub listownie?",
    step2Intro:
      "Zamówienie złożone przez internet, telefonicznie lub listownie też się liczy, nawet jeśli dostarczasz je osobiście. Wybierz „tak” również wtedy, gdy przewozisz rośliny na inny własny teren oddalony o ponad 10 mil (16 km).",
    yesBusinessOrPost: "Tak, przynajmniej jedno z nich",
    noFaceToFaceOnly: "Nie, tylko osobiście, klientom indywidualnym",
    aphaGuidanceIntro:
      "W Anglii i Walii trzeba zarejestrować się w APHA jako podmiot profesjonalny i mieć zgodę na wydawanie paszportów roślin. Jeśli masz już numer rejestracji, wpisz go poniżej.",
    govUkGuidanceLink: "Poradnik GOV.UK o paszportach roślin (po angielsku)",
    aphaRegLabel: "Numer rejestracji w APHA",
    aphaRegPlaceholder: "GB 123456",
    saveRegNumber: "Zapisz numer rejestracji",
    addLater: "Dodam później",
    aphaRegMissing:
      "Wpisz numer rejestracji w APHA albo wybierz „Dodam później”.",
    regSaveFailed:
      "Nie udało się zapisać numeru rejestracji. Spróbuj ponownie.",
    answerSaveFailed: "Nie udało się zapisać odpowiedzi. Spróbuj ponownie.",
    noPassportsExplainer:
      "Jeśli sprzedajesz wyłącznie osobiście i bezpośrednio klientom prywatnym, paszporty roślin nie są potrzebne. Ich wyłączenie ukryje drukowanie paszportów, otrzymane paszporty, rejestr fitosanitarny, kontrole zdrowia roślin i wysyłki. Zapisy oprysków pozostaną na Liście zabiegów w części Rośliny. Paszporty możesz w każdej chwili włączyć ponownie w Ustawieniach, Funkcje. Zostaw je włączone, jeśli planujesz później sprzedawać firmom albo przez internet, telefonicznie lub listownie.",
    turnOffPassports: "Wyłącz paszporty roślin",
    keepPassportsOn: "Zostaw paszporty roślin włączone",
    step3Title: "Powiedz, gdzie uprawiasz",
    step3Intro:
      "Zacznij od jednego miejsca uprawy i ponumerowanych stołów w nim. Później możesz dodać więcej miejsc albo narysować mapę w Miejscach.",
    addingToSite: "Dodawanie do: {site}.",
    siteNameLabel: "Nazwa terenu",
    siteNameDefault: "Główna szkółka",
    areaTypeLabel: "Rodzaj miejsca",
    firstGrowingAreaLabel: "Pierwsze miejsce uprawy",
    firstGrowingAreaDefault: "Szklarnia 1",
    benchCountLabel: "Liczba stołów w środku (opcjonalnie)",
    benchCountPlaceholder: "Zostaw puste, jeśli brak",
    benchPrefix: "Stół",
    addBenches: "Dodaj stoły",
    savePlaces: "Zapisz miejsca",
    siteMissing: "Wpisz nazwę terenu, na przykład Główna szkółka.",
    areaMissing:
      "Wpisz nazwę pierwszego miejsca uprawy, na przykład Szklarnia 1.",
    benchCountInvalid:
      "Wpisz całkowitą liczbę stołów od 1 do 50 albo zostaw puste.",
    siteDuplicate: "Teren o tej nazwie już istnieje. Spróbuj innej nazwy.",
    siteSaveFailed: "Nie udało się zapisać terenu. Spróbuj ponownie.",
    areaDuplicate: "Jest tam już miejsce o tej nazwie.",
    areaSaveFailed:
      "Nie udało się zapisać tego miejsca uprawy. Spróbuj ponownie.",
    benchesSaveFailed:
      "Miejsce uprawy jest zapisane, ale nie udało się dodać stołów. Naciśnij „Dodaj stoły”, aby spróbować ponownie.",
    benchesOffline:
      "Miejsce uprawy jest zapisane, ale nie udało się dodać stołów. Sprawdź połączenie i naciśnij „Dodaj stoły”, aby spróbować ponownie.",
    step4Title: "Wybierz doniczki, których używasz",
    step4Intro:
      "Zaznacz rozmiary doniczek, które masz w szkółce. Koszty i ceny możesz dodać później.",
    anotherSizeLabel: "Inny rozmiar (opcjonalnie)",
    anotherSizePlaceholder: "Na przykład 10.5cm lub 7.5L",
    adding: "Dodawanie…",
    addChosenPotSizes: "Dodaj wybrane rozmiary",
    potSizeNoneChosen:
      "Zaznacz co najmniej jeden rozmiar doniczki albo wpisz własny.",
    potSizePartialFailed:
      "Nie udało się zapisać: {name}. Wcześniejsze rozmiary są zapisane, więc spróbuj ponownie.",
    potSizeFailed: "Nie udało się zapisać: {name}. Spróbuj ponownie.",
    potSizePartialOffline:
      "Nie udało się zapisać: {name}. Wcześniejsze rozmiary są zapisane, więc sprawdź połączenie i spróbuj ponownie.",
    step5Title: "Wpisz, co masz",
    step5Intro:
      "Zacznij od tego, co masz pod ręką. Nie musisz wpisywać wszystkiego naraz.",
    addSupplierInvoice: "Dodaj fakturę od dostawcy",
    addSeedPacketByHand: "Dodaj torebkę nasion ręcznie",
    addAlreadyGrowing: "Dodaj rośliny, które już rosną",
    importSpreadsheet: "Dodaj z arkusza",
    step6Title: "Wysiej lub przyjmij pierwszą partię i wydrukuj jej etykietę",
    step6Intro:
      "Zacznij pierwszą partię roślin. Po zapisaniu możesz wydrukować jej etykietę prosto z potwierdzenia.",
    startFirstBatch: "Zacznij pierwszą partię",
    canWaitLead: "To może poczekać:",
    canWaitList:
      "konta personelu, drukarka etykiet, klienci (dodasz ich przy pierwszej sprzedaży), logo, stawki VAT, powiadomienia e-mail, czujniki klimatu, mapa i „Zapytaj Hortiplanner”.",
    putAway: "Schowaj to",
    staffHeading: "Pierwsze kroki",
    staffBody:
      "Zeskanuj etykietę skrzynki albo znajdź ją po roślinie lub miejscu. Potem naciśnij to, co zostało zrobione. W razie pomyłki naciśnij „Cofnij”.",
    staffDismiss: "Jasne, zamknij",
    step1IntroPlain: "Te dane trafiają na Twoje faktury.",
    notInTheUk: "Nasza szkółka nie jest w Wielkiej Brytanii",
    abroadExplainer:
      "Paszporty roślin działają tu według brytyjskich przepisów, więc nie będą Ci potrzebne. Wszystko inne działa. Sprawdź przepisy swojego kraju o przewozie i sprzedaży roślin, bo Hortiplanner ich nie zna.",
    turnOffUkPassports: "Wyłącz brytyjskie paszporty roślin",
  },
  complianceBar: {
    whereWeStandAria: "Jak stoimy",
    ownerLoadFailedTitle: "Nie udało się teraz sprawdzić, jak stoimy.",
    ownerLoadFailedBody:
      "Sprawdź połączenie i spróbuj ponownie albo otwórz „Jak stoimy”.",
    openWhereWeStand: "Otwórz Jak stoimy",
    nothingNeedsDoing:
      "Żaden ze sprawdzanych przez nas obowiązków prawnych nie wymaga dziś działania. Ostatnie sprawdzenie: {time}.",
    thingsNeedDoing: {
      one: "1 rzecz do zrobienia dzisiaj",
      few: "{count} rzeczy do zrobienia dzisiaj",
      many: "{count} rzeczy do zrobienia dzisiaj",
      other: "{count} rzeczy do zrobienia dzisiaj",
    },
    englandWalesMeta: "Jak stoimy · Przepisy dla Anglii i Walii",
    staffLoadFailedAria: "Kontrole zdrowia roślin",
    staffLoadFailedTitle:
      "Nie udało się sprawdzić blokad fitosanitarnych i kontroli zdrowia roślin.",
    singleTrayOnHold: "{code} ma blokadę fitosanitarną",
    multipleTraysOnHold: {
      one: "1 skrzynka jest objęta blokadą fitosanitarną",
      few: "{count} skrzynki są objęte blokadą fitosanitarną",
      many: "{count} skrzynek jest objętych blokadą fitosanitarną",
      other: "{count} skrzynek jest objętych blokadą fitosanitarną",
    },
    doNotMoveList:
      "Nie przenoś, nie sprzedawaj i nie wykonuj zabiegów: {list}.",
    openTray: "Otwórz {code}",
    benchesDueCheck: {
      one: "{count} stół wymaga kontroli zdrowia roślin",
      few: "{count} stoły wymagają kontroli zdrowia roślin",
      many: "{count} stołów wymaga kontroli zdrowia roślin",
      other: "{count} stołów wymaga kontroli zdrowia roślin",
    },
    andMorePlaces: "{names} i jeszcze {count}",
    checkPlantHealth: "Sprawdź zdrowie roślin",
  },
  inlinePotSize: {
    emptyNotice:
      "Nie masz jeszcze rozmiarów doniczek. Dodaj tutaj jeden, na przykład 9cm lub 2L, albo przejdź dalej bez niego.",
    addNow: "Dodaj rozmiar teraz",
    commonAria: "Popularne rozmiary doniczek",
    nameLabel: "Nazwa rozmiaru doniczki",
    namePlaceholder: "Na przykład 9cm lub 2L",
    nameRequired: "Wpisz nazwę rozmiaru, na przykład 9cm lub 2L.",
    duplicate: "Rozmiar doniczki o tej nazwie już istnieje.",
    saveFailed: "Nie udało się zapisać tego rozmiaru. Spróbuj ponownie.",
    adding: "Dodawanie…",
    addButton: "Dodaj rozmiar doniczki",
  },
  readLabel: {
    sectionAria: "Odczytaj torebkę nasion",
    button: "Odczytaj zdjęcie torebki nasion",
    onlineHint:
      "Zdjęcie trafia do „Zapytaj Hortiplanner”, które odczytuje torebkę i uzupełnia, co się da, a Ty to sprawdzasz. Nic z Twoich zapisów nie jest wysyłane razem z nim.",
    offlineHint:
      "Do odczytania zdjęcia potrzebny jest zasięg. Nadal możesz wypełnić to ręcznie.",
    photoAlt: "Torebka nasion",
    readingStatus: "Hortiplanner odczytuje torebkę.",
    readingBody: "Hortiplanner odczytuje torebkę. Zwykle trwa to kilka sekund.",
    stopReading: "Przerwij odczyt",
    readCompleteStatus: "Torebka została odczytana. Porównaj dane ze zdjęciem.",
    heading: "Napis na torebce",
    checkStockHint:
      "Porównaj każdą z tych danych ze zdjęciem. Nic się nie zapisze, dopóki nie zapiszesz torebki nasion.",
    checkBatchHint:
      "Porównaj każdą z tych danych ze zdjęciem. Nic się nie zapisze, dopóki nie zaczniesz partii.",
    fields: {
      plant: "Roślina",
      variety: "Odmiana",
      supplier: "Dostawca",
      supplierPassportNumber: "Numer paszportu dostawcy",
      lotOrReference: "Partia lub numer",
      sowBy: "Wysiać do",
      contentsAsPrinted: "Zawartość",
      seedCount: "Liczba nasion",
      price: "Cena",
    },
    priceNotPoundsNote:
      "Nie udało się odczytać tego jako ceny w funtach, więc koszt trzeba wpisać ręcznie.",
    unsureNote: "Na zdjęciu nie było to wyraźne. Sprawdź dokładnie.",
    notFound: "Nie znaleziono tego na torebce.",
    keepWithStock: "Zachowaj to zdjęcie przy tej torebce nasion.",
    keepWithBatch: "Zachowaj to zdjęcie przy partii.",
    costUnderCent: "Odczytanie tego zdjęcia kosztowało mniej niż 1 cent.",
    costAbout: "Odczytanie tego zdjęcia kosztowało około {amount}.",
    useDetails: "Użyj tych danych",
    takeAnother: "Zrób inne zdjęcie",
    carryOnWithout: "Dalej bez zdjęcia",
    pictureUnusable: "Nie można użyć tego obrazu. Zrób nowe zdjęcie aparatem.",
    notAPacket:
      "To nie wygląda na torebkę nasion, więc nic nie uzupełniono. Zrób inne zdjęcie, na którym zadrukowana strona wypełnia kadr, albo wypełnij to ręcznie.",
    tooHardToRead:
      "Napisy na zdjęciu były zbyt trudne do odczytania, więc nic nie uzupełniono. Spróbuj z bliższej odległości i w dobrym świetle albo wypełnij to ręcznie.",
    tooManyThisHour:
      "„Zapytaj Hortiplanner” dostało w tej godzinie dużo pytań i nie może na razie odczytać kolejnego zdjęcia. Wypełnij to ręcznie albo spróbuj później.",
    readFailed:
      "Nie udało się odczytać zdjęcia. Spróbuj ponownie albo wypełnij to ręcznie.",
    stopped:
      "Odczyt przerwano, więc nic nie uzupełniono. Zrób inne zdjęcie albo wypełnij to ręcznie.",
  },
  sowBy: {
    legend: "Termin siewu lub zużycia z torebki",
    monthLabel: "Miesiąc",
    noDate: "Brak daty",
    yearLabel: "Rok",
    notSet: "Nie ustawiono",
  },
  trayLayoutPicker: {
    whatSort: "Jakie skrzynki?",
    helpTopic: "skrzynki wysiewne i multiplaty",
    seedTrays: "Skrzynki wysiewne",
    moduleTrays: "Multiplaty",
    howManyCells: "Ile komórek ma każdy multiplat?",
    cellsInEachTray: "Komórki w multiplacie",
    anotherSize: "Inny rozmiar",
    cellsHintRange: "Wpisz liczbę całkowitą od 2 do 1,000.",
    cellsHintChoose: "Wybierz, ile komórek ma każdy multiplat.",
    howManyTrays: "Ile skrzynek?",
    adjustTraysAria: "Zmień liczbę skrzynek",
    halfTrayFewerAria: "−½, o pół skrzynki mniej",
    halfTrayMoreAria: "+½, o pół skrzynki więcej",
    invalidCount: "Wpisz całkowitą liczbę roślin w dostępnym zakresie.",
    sayHowManyPlants: "Podaj, ile roślin trafi do tych skrzynek.",
  },
  cropCard: {
    sharedWithOtherPlants: "wspólne z innymi roślinami",
    stageTotalsAria: "{name} na każdym etapie",
    showFewer: "Pokaż mniej",
    showMore: "Pokaż jeszcze {count}",
  },
  article: {
    showLess: "Pokaż mniej",
    readMore: "Czytaj więcej",
    fromCredit: "Źródło: {credit}",
    fromLead: "Od",
  },
  plantCard: {
    loadFailed:
      "Nie udało się wczytać tej rośliny. Spróbuj ponownie za chwilę.",
    opening: "Otwieranie rośliny…",
    lookupUnavailable:
      "Nie można teraz pobrać danych roślin z internetu, więc części może brakować.",
    seedPassportRequired:
      "Rośliny go potrzebują, gdy są sprzedawane firmie, zamawiane przez internet, telefonicznie lub listownie albo przewożone dalej niż 10 mil (16 km) na inny lub osobno zarejestrowany teren. Kupowane nasiona też muszą przyjść z paszportem i potrzebują kolejnego, jeśli sprzedajesz je firmie albo przez internet, telefonicznie lub listownie.",
    seedPassportReview:
      "Rośliny go potrzebują, gdy są sprzedawane firmie, zamawiane przez internet, telefonicznie lub listownie albo przewożone dalej niż 10 mil (16 km) na inny lub osobno zarejestrowany teren. Sprawdź, czy kupione nasiona wymagają paszportu od dostawcy.",
    seedPassportNotSeed:
      "Rośliny go potrzebują, gdy są sprzedawane firmie, zamawiane przez internet, telefonicznie lub listownie albo przewożone dalej niż 10 mil (16 km) na inny lub osobno zarejestrowany teren. Nasiona nie.",
    facts: {
      family: "Rodzina",
      nativeToUk: "Rodzima w Wielkiej Brytanii",
      category: "Kategoria",
      position: "Stanowisko",
      watering: "Podlewanie",
      hardiness: "Mrozoodporność",
      xylellaHost: "Żywiciel Xylella",
      ukPlantPassport: "UK Plant Passport",
      protectedVariety: "Odmiana chroniona",
    },
    helpTopics: {
      xylellaHost: "Żywiciel Xylella",
      ukPlantPassport: "UK Plant Passport",
      protectedVariety: "odmiana chroniona",
    },
    nativeYes: "Tak",
    nativeNo: "Nie, sprowadzona",
    xylellaNotMarked: "Jeszcze nie oznaczono",
    savingPhoto: "Zapisywanie zdjęcia…",
    changePhoto: "Zmień zdjęcie",
    addPhoto: "Dodaj zdjęcie",
    hidingPhoto: "Ukrywanie…",
    hideWrongPhoto: "Ukryj złe zdjęcie",
    showingPhoto: "Pokazywanie…",
    showOnlinePhoto: "Pokaż zdjęcie z internetu",
    photoNowMain: "Twoje zdjęcie jest teraz głównym zdjęciem tej rośliny.",
    hideOnlineFailed:
      "Nie udało się ukryć zdjęcia z internetu. Spróbuj ponownie.",
    showOnlineFailed:
      "Nie udało się znowu pokazać zdjęcia z internetu. Spróbuj ponownie.",
    onlinePhotoHidden:
      "Zdjęcie gatunku z internetu jest ukryte. Dodaj własne, kiedy zechcesz.",
    onlinePhotoShowing: "Zdjęcie gatunku z internetu znowu jest widoczne.",
    photoChangeOffline:
      "Nie udało się zapisać tej zmiany. Sprawdź połączenie i spróbuj ponownie.",
    speciesUpdated:
      "Zaktualizowano dane gatunku z internetu. Twoja nazwa botaniczna i zapisane informacje o pielęgnacji zostały zachowane.",
    matchFailed: "Nie udało się dopasować tej rośliny. Spróbuj ponownie.",
    productionLoadFailed:
      "Nie udało się wczytać skrzynek z tą rośliną. Spróbuj ponownie.",
    growingNowCount: {
      one: "Rośnie teraz ({count} skrzynka)",
      few: "Rośnie teraz ({count} skrzynki)",
      many: "Rośnie teraz ({count} skrzynek)",
      other: "Rośnie teraz ({count} skrzynek)",
    },
    seedStockLoadFailed:
      "Nie udało się wczytać nasion tej rośliny z magazynu. Spróbuj ponownie.",
    inSeedStore: "W Magazynie nasion",
    startBatch: "Rozpocznij partię",
    growingNotesHeading: "Notatki o uprawie",
    addGrowingNoteLabel: "Dodaj notatkę o uprawie",
    addNoteButton: "Dodaj notatkę",
    noteEmptyError: "Najpierw coś napisz.",
    noNotesYet:
      "Nie ma jeszcze notatek. Zapisz swoje doświadczenia z uprawy tej rośliny.",
    aboutThisPlant: "O tej roślinie",
    growingIt: "Uprawa",
    matchSpecificSpecies: "Dopasuj do konkretnego gatunku",
    findPlantDetails: "Znajdź dane tej rośliny",
    genusUpgradeHint:
      "Ta roślina jest powiązana z samym rodzajem lub niepełną nazwą botaniczną. Wybierz poniżej dokładny gatunek, aby etykiety i zapisy miały właściwą nazwę.",
    searchForThisPlant: "Szukaj tej rośliny",
    wrongOnlineDetails: "Złe dane z internetu lub zły gatunek?",
    rematchHint:
      "Jeśli opis, drzewo rodzin lub zdjęcie z internetu dotyczą innej rośliny, poszukaj poniżej właściwego gatunku. Zapisana nazwa botaniczna i informacje o pielęgnacji pozostaną bez zmian. W razie potrzeby zmienisz je w „Zmień dane tej rośliny”.",
    updatingSpecies: "Aktualizowanie danych gatunku z internetu…",
    searchRightSpecies: "Szukaj właściwego gatunku",
    heroOnlinePhoto: "Zdjęcie gatunku z internetu",
    heroOnlinePhotoCredit: "Zdjęcie gatunku z internetu · {credit}",
  },
  plantPhotos: {
    kinds: {
      Flower: "Kwiat",
      Foliage: "Liście",
      Habit: "Cała roślina",
      Label: "Etykieta",
      Other: "Coś innego",
    },
    fallbackKind: "Zdjęcie",
    altCaption: "{plant}: {caption}",
    altKind: "{plant}: {kind}",
    problems: {
      maxReached:
        "Ta roślina ma już 30 zdjęć, czyli najwięcej, ile może mieć. Usuń niepotrzebne, zanim dodasz kolejne.",
      tooBig: "To zdjęcie jest za duże. Spróbuj z mniejszym.",
      notAPhoto:
        "Nie udało się zapisać, bo to nie jest zdjęcie. Wybierz zdjęcie.",
      offline:
        "Nie udało się zapisać zdjęcia. Sprawdź połączenie i spróbuj ponownie.",
      generic: "Nie udało się zapisać zdjęcia. Spróbuj ponownie.",
    },
    heading: "Zdjęcia tej rośliny",
    loadError: "Nie udało się wczytać zdjęć rośliny.",
    offlineNotice:
      "Bez połączenia nie można pokazać zdjęć. Reszta strony nadal działa.",
    emptyHidden:
      "Zdjęcie gatunku z internetu jest ukryte dla tej rośliny. Dodaj zdjęcie poniżej albo wybierz powyżej „Pokaż zdjęcie z internetu”, aby je przywrócić.",
    emptyUsingOnline:
      "Nikt nie dodał jeszcze zdjęcia tej rośliny, więc zdjęcie powyżej pochodzi z internetu. Dodaj własne, a zostanie użyte zamiast niego.",
    emptyNone:
      "Nie ma jeszcze zdjęć tej rośliny. Dodaj poniżej, aby wszyscy mogli ją rozpoznać.",
    stripAria: "Zdjęcia: {plant}",
    mainPictureBadge: "{kind} · Zdjęcie główne",
    addLegend: "Dodaj zdjęcie",
    saving: "Zapisywanie zdjęcia…",
    fromBatchesHeading: "Zdjęcia z jej partii",
    fromBatchesAria: "Zdjęcia z partii: {plant}",
    batchPhotoAlt: "{plant}, partia {code}",
    batchLabel: "Partia {code}",
    batchLabelWithStage: "Partia {code} · {stage}",
    dialogAria: "Zdjęcie: {plant}",
    captionLabel: "Co przedstawia to zdjęcie? (Możesz zostawić puste).",
    kindLabel: "Rodzaj zdjęcia",
    saveCaptionButton: "Zapisz podpis i rodzaj",
    captionSaved: "Podpis i rodzaj są zapisane.",
    captionSaveFailed:
      "Nie udało się zapisać podpisu. Zamknij to zdjęcie i spróbuj ponownie.",
    captionSaveOffline:
      "Nie udało się zapisać podpisu. Sprawdź połączenie i spróbuj ponownie.",
    isMainNotice: "To główne zdjęcie tej rośliny.",
    useAsMain: "Ustaw jako główne zdjęcie",
    makeMainFailed: "Nie udało się ustawić głównego zdjęcia. Spróbuj ponownie.",
    makeMainOffline:
      "Nie udało się ustawić głównego zdjęcia. Sprawdź połączenie i spróbuj ponownie.",
    removeOnlyConfirm:
      "Usunąć to zdjęcie? To jedyne zdjęcie tej rośliny i nie da się go przywrócić.",
    removeMainConfirm:
      "Usunąć to zdjęcie? To główne zdjęcie rośliny, więc zastąpi je najnowsze z pozostałych. Nie da się go przywrócić.",
    removeConfirm: "Usunąć to zdjęcie? Nie będzie można go przywrócić.",
    removeButton: "Usuń to zdjęcie",
    removeFailed: "Nie udało się usunąć zdjęcia. Spróbuj ponownie.",
    removeOffline:
      "Nie udało się usunąć zdjęcia. Sprawdź połączenie i spróbuj ponownie.",
  },
  plantSearch: {
    defaultLabel: "Co sadzisz?",
    placeholder: "Lawenda, naparstnica…",
    searching: "Szukanie na listach roślin…",
    onlineUnavailable:
      "Listy roślin w internecie są teraz niedostępne, więc widać tylko zapisane rośliny.",
    yourPlants: "Twoje rośliny",
    recentPlants: "Ostatnie rośliny",
    inYourSeedStore: "W Twoim Magazynie nasion",
    unlinkedPacketBadge: "Jeszcze niepowiązane z rośliną",
    otherPlants: "Inne rośliny",
    genusOnly: "Tylko rodzaj",
    nothingFound: "Brak wyników dla „{query}”.",
    addByHand: "Nie ma na liście? Dodaj ręcznie",
    commonNameLabel: "Nazwa zwyczajowa",
    commonNameRequired: "Wpisz nazwę zwyczajową tej rośliny.",
    varietyLabel: "Odmiana (jeśli jest)",
    botanicalNameLabel: "Nazwa botaniczna (jeśli ją znasz)",
    addThisPlant: "Dodaj tę roślinę",
    searchInstead: "Wróć do szukania",
  },
  plantCreation: {
    conditionalHerbVatNote:
      "Lawenda, wawrzyn, rumianek, hyzop i melisa mają stawkę zerową tylko wtedy, gdy są uprawiane i sprzedawane jako zioła kuchenne w pojedynczych doniczkach poniżej 2 litrów, a wawrzyn nie może być wyższy niż 50 cm ani przycinany czy formowany. Zapytaj księgowego, jeśli sprzedajesz je jako ozdobne, w większych doniczkach albo jako wyższy lub formowany wawrzyn.",
  },
  familyTree: {
    ranks: {
      kingdom: "Królestwo",
      phylum: "Gromada",
      class: "Klasa",
      order: "Rząd",
      family: "Rodzina",
      genus: "Rodzaj",
      species: "Gatunek",
    },
    heading: "Drzewo rodzin",
    loading: "Szukanie drzewa rodzin…",
    loadFailed:
      "Nie udało się teraz wczytać drzewa rodzin. Reszta strony nadal działa.",
    unlinkedManage:
      "Ta roślina nie jest jeszcze dopasowana do gatunku, więc nie możemy pokazać drzewa rodzin. Poszukaj jej poniżej w „Znajdź dane tej rośliny”.",
    unlinkedStaff:
      "Ta roślina nie jest jeszcze dopasowana do gatunku, więc nie możemy pokazać drzewa rodzin. Właściciel może ją dopasować na tej stronie.",
    unavailable:
      "Dane roślin z internetu są teraz niedostępne, więc drzewa rodzin jeszcze nie ma. Zajrzyj tu później.",
    noClassification:
      "Nie znaleźliśmy tej rośliny w klasyfikacji internetowej, więc nie ma drzewa rodzin do pokazania.",
    introWithRelatives:
      "To miejsce tej rośliny wśród innych. Na gałęziach są jej krewne ze szkółki.",
    introNoRelatives:
      "To miejsce tej rośliny wśród innych, od szerszych grup aż do niej samej.",
    thisPlant: "Ta roślina",
    hideBroader: "Ukryj szersze grupy",
    showBroader: "Pokaż szersze grupy",
    broaderAria: "Szersze grupy, od poziomu: {rank}",
    treeAria:
      "Drzewo rodzin od poziomu: {rank}, aż do tej rośliny i jej krewnych w szkółce",
    hidePlantsOfSpecies: {
      one: "Ukryj {count} roślinę tego gatunku",
      few: "Ukryj {count} rośliny tego gatunku",
      many: "Ukryj {count} roślin tego gatunku",
      other: "Ukryj {count} roślin tego gatunku",
    },
    showPlantsOfSpecies: {
      one: "Pokaż {count} roślinę tego gatunku",
      few: "Pokaż {count} rośliny tego gatunku",
      many: "Pokaż {count} roślin tego gatunku",
      other: "Pokaż {count} roślin tego gatunku",
    },
    hidePlantsInRank: {
      one: "Ukryj {count} roślinę z tej grupy ({rank})",
      few: "Ukryj {count} rośliny z tej grupy ({rank})",
      many: "Ukryj {count} roślin z tej grupy ({rank})",
      other: "Ukryj {count} roślin z tej grupy ({rank})",
    },
    showPlantsInRank: {
      one: "Pokaż {count} roślinę z tej grupy ({rank})",
      few: "Pokaż {count} rośliny z tej grupy ({rank})",
      many: "Pokaż {count} roślin z tej grupy ({rank})",
      other: "Pokaż {count} roślin z tej grupy ({rank})",
    },
    showFirstOfSpecies:
      "Pokaż tylko początek listy roślin tego gatunku ({count})",
    showAllOfSpecies: "Pokaż wszystkie rośliny tego gatunku ({count})",
    showFirstInRank:
      "Pokaż tylko początek listy roślin z tej grupy ({rank}, {count})",
    showAllInRank: "Pokaż wszystkie rośliny z tej grupy ({rank}, {count})",
    matchedToHigherRank:
      "Ta roślina nie jest dopasowana do jednego gatunku, więc jej drzewo rodzin kończy się na poziomie: {rank}.",
    noRelativesAtNursery:
      "Nic innego w szkółce nie jest jeszcze spokrewnione z tą rośliną.",
    noRelativesInFamily:
      "Nic innego w szkółce nie należy jeszcze do tej rodziny.",
    hideDistant: "Ukryj dalsze krewne",
    showDistant: {
      one: "Pokaż {count} dalszą krewną",
      few: "Pokaż {count} dalsze krewne",
      many: "Pokaż {count} dalszych krewnych",
      other: "Pokaż {count} dalszych krewnych",
    },
    credits:
      "Klasyfikacja pochodzi z GBIF Backbone Taxonomy, udostępnianej na licencji CC BY 4.0. Nazwy zwyczajowe pochodzą z iNaturalist.",
    seeGbif: "Zobacz GBIF Backbone Taxonomy",
    goToINaturalist: "Przejdź do iNaturalist",
  },
  batchWhere: {
    heading: "Gdzie jest",
    noPlaceRecorded: "Brak zapisanego miejsca",
    loadFailed:
      "Nie udało się teraz wczytać miejsc skrzynek z tej partii. Spróbuj ponownie.",
    placesFromDevice:
      "Nie udało się teraz wczytać aktualnych miejsc, więc widać te ostatnio zapisane na tym urządzeniu.",
    chooseDestination: "Wybierz, dokąd ma trafić.",
    movedWaiting: "Przeniesiono {code} do {place}",
    movedDone: "Przeniesiono {code} do: {place}.",
    moveToLabel: "Przenieś do",
    choosePlaceholder: "Wybierz…",
    moveIt: "Przenieś",
    move: "Przenieś",
    savedStraightAway: "Przeniesienie zapisuje się od razu.",
  },
  healthCheck: {
    titles: {
      step1: "Gdzie robisz kontrolę?",
      step2: "Jaki jest wynik kontroli?",
      step3: "Sprawdź i zapisz",
    },
    helpTopic: "kontrola zdrowia roślin",
    choices: {
      Clear: "Bez zastrzeżeń",
      MinorProblem: "Drobny problem",
      Suspected:
        "Podejrzewam groźnego szkodnika lub chorobę podlegające zgłoszeniu",
    },
    shortChoices: {
      Clear: "Bez zastrzeżeń",
      MinorProblem: "Drobny problem",
      Suspected: "Podejrzenie groźnego szkodnika",
    },
    changeTrayAria: "Zmień {code}",
    needsNoteTag: "Potrzebna notatka",
    everyTrayLegend: "Wszystkie skrzynki naraz",
    everyTrayCaption:
      "Zaznacz tę samą odpowiedź dla każdej skrzynki, a potem zmień te, które się różnią.",
    sharedNoteLabel: "Notatka dla każdej skrzynki, która jej jeszcze nie ma",
    sharedNotePlaceholder: "Na przykład mszyce na całym stole",
    useSharedNoteButton: {
      one: "Użyj tej notatki dla {count} skrzynki",
      few: "Użyj tej notatki dla {count} skrzynek",
      many: "Użyj tej notatki dla {count} skrzynek",
      other: "Użyj tej notatki dla {count} skrzynek",
    },
    typeNoteFirst: "Najpierw wpisz notatkę powyżej.",
    eachTrayLegend: "Co widać w każdej skrzynce",
    trayGroupAria: "Co widać w {code}",
    whatDidYouSee: "Co widać w {code}?",
    minorPlaceholder: "Na przykład mszyce na młodych pędach",
    suspectedPlaceholder:
      "Na przykład przypalone brzegi liści na kilku roślinach",
    scanNotFound:
      "Nie znaleźliśmy miejsca ze skrzynkami dla tej etykiety. Sprawdź etykietę albo wybierz miejsce poniżej.",
    missingNoteOnTray: "Zapisz, co widać w tej skrzynce.",
    missingNotesSummary: "Zapisz, co widać w: {trays}.",
    loadFailed:
      "Nie udało się wczytać miejsc i skrzynek. Sprawdź zasięg i spróbuj ponownie.",
    loading: "Szukamy miejsc i skrzynek.",
    noPlacesWithTrays:
      "W żadnym z Twoich miejsc nie ma skrzynek, więc nie ma jeszcze czego kontrolować. Przenieś skrzynkę do jakiegoś miejsca, a potem zacznij kontrolę od nowa.",
    choosePlacesIntro:
      "Wybierz miejsca, które kontrolujesz. Każde obejmuje też skrzynki w miejscach, które są w nim.",
    wholeSiteWarning:
      "Wybrano cały teren. Kontrola jednej szklarni, tunelu lub stołu naraz ułatwia dokładne obejrzenie każdej skrzynki.",
    scanPlaceLabel: "Zeskanuj etykietę miejsca",
    placeCodePlaceholder: "Kod miejsca",
    addPlaceButton: "Dodaj to miejsce",
    findPlaceLabel: "Brak etykiety? Znajdź miejsce",
    placeNamePlaceholder: "Nazwa miejsca",
    placesLegend: "Miejsca ze skrzynkami",
    dueHeading: "Do sprawdzenia",
    otherPlacesHeading: "Inne miejsca",
    tickAllDue: "Zaznacz wszystkie",
    untickAllDue: "Odznacz wszystkie",
    traysDue: {
      one: "{count} skrzynka do sprawdzenia",
      few: "{count} skrzynki do sprawdzenia",
      many: "{count} skrzynek do sprawdzenia",
      other: "{count} skrzynek do sprawdzenia",
    },
    includedWithParent: "Objęte razem z: {parent}.",
    inParent: "W: {parent}",
    traysCount: {
      one: "{count} skrzynka",
      few: "{count} skrzynki",
      many: "{count} skrzynek",
      other: "{count} skrzynek",
    },
    noMatchingPlace: "Żadne miejsce ze skrzynkami nie pasuje do „{query}”.",
    checkingInPlaces: {
      one: "Kontrolujesz {count} skrzynkę. Gdzie: {places}.",
      few: "Kontrolujesz {count} skrzynki. Gdzie: {places}.",
      many: "Kontrolujesz {count} skrzynek. Gdzie: {places}.",
      other: "Kontrolujesz {count} skrzynek. Gdzie: {places}.",
    },
    existingHoldNote:
      "Skrzynka już objęta blokadą fitosanitarną pozostaje zablokowana, dopóki właściciel nie zapisze zgody inspektora na stronie tej skrzynki.",
    guideSummary: "Na co patrzeć podczas kontroli zdrowia roślin",
    guideBody:
      "Obejrzyj spód liści, łodygi i wierzchołki pędów: więdnięcie, przypalenia liści, zamieranie pędów, narośla, tarczniki, mączliki, wciornastki lub nietypowe plamy. Na żywicielach Xylella wysokiego ryzyka (takich jak lawenda, rozmaryn, oliwka, oleander i Polygala) zwracaj uwagę na przypalenia i zamieranie oraz szukaj pieników.",
    guideScorchAlt: "Przypalone brzegi liści oleandra",
    guideScorchCaption: "Przypalenie liści",
    guideDiebackAlt: "Zamieranie pędów na gałęziach oliwki",
    guideDiebackCaption: "Zamieranie pędów",
    guideSpittlebugAlt: "Pienik na łodydze rośliny",
    guideSpittlebugCaption: "Pienik (przenosi bakterię)",
    noTraysInChosen: "W wybranych miejscach nie ma skrzynek do kontroli.",
    reviewAria: "Co widać",
    suspectedLabel:
      "Podejrzenie groźnego szkodnika lub choroby podlegających zgłoszeniu:",
    minorLabel: "Drobny problem:",
    lookedAtPlantsCheckbox:
      "Rośliny w tych miejscach zostały przeze mnie obejrzane.",
    aphaOwnerNotice: {
      one: "{count} zgłaszana skrzynka zostanie objęta blokadą fitosanitarną. Trzymaj rośliny w izolacji. Nie przenoś ich, nie sprzedawaj ani nie wykonuj zabiegów bez polecenia APHA. Od razu zgłoś to do APHA pod numerem 0300 1000 313.",
      few: "{count} zgłaszane skrzynki zostaną objęte blokadą fitosanitarną. Trzymaj rośliny w izolacji. Nie przenoś ich, nie sprzedawaj ani nie wykonuj zabiegów bez polecenia APHA. Od razu zgłoś to do APHA pod numerem 0300 1000 313.",
      many: "{count} zgłaszanych skrzynek zostanie objętych blokadą fitosanitarną. Trzymaj rośliny w izolacji. Nie przenoś ich, nie sprzedawaj ani nie wykonuj zabiegów bez polecenia APHA. Od razu zgłoś to do APHA pod numerem 0300 1000 313.",
      other:
        "{count} zgłaszanych skrzynek zostanie objętych blokadą fitosanitarną. Trzymaj rośliny w izolacji. Nie przenoś ich, nie sprzedawaj ani nie wykonuj zabiegów bez polecenia APHA. Od razu zgłoś to do APHA pod numerem 0300 1000 313.",
    },
    aphaGuidanceLink: "Przejdź do wytycznych zgłaszania APHA",
    aphaStaffNotice: {
      one: "{count} zgłaszana skrzynka zostanie objęta blokadą fitosanitarną. Trzymaj rośliny w izolacji. Nie przenoś ich, nie sprzedawaj ani nie wykonuj zabiegów i od razu powiadom właściciela, aby zgłosił to do APHA pod numerem 0300 1000 313.",
      few: "{count} zgłaszane skrzynki zostaną objęte blokadą fitosanitarną. Trzymaj rośliny w izolacji. Nie przenoś ich, nie sprzedawaj ani nie wykonuj zabiegów i od razu powiadom właściciela, aby zgłosił to do APHA pod numerem 0300 1000 313.",
      many: "{count} zgłaszanych skrzynek zostanie objętych blokadą fitosanitarną. Trzymaj rośliny w izolacji. Nie przenoś ich, nie sprzedawaj ani nie wykonuj zabiegów i od razu powiadom właściciela, aby zgłosił to do APHA pod numerem 0300 1000 313.",
      other:
        "{count} zgłaszanych skrzynek zostanie objętych blokadą fitosanitarną. Trzymaj rośliny w izolacji. Nie przenoś ich, nie sprzedawaj ani nie wykonuj zabiegów i od razu powiadom właściciela, aby zgłosił to do APHA pod numerem 0300 1000 313.",
    },
    cancelWithFindings:
      "Jeśli teraz wyjdziesz, zapisane uwagi przepadną. Odrzucić tę kontrolę?",
    cancelEmpty:
      "Nic jeszcze nie zapisano. Wyjść z tej kontroli zdrowia roślin?",
    keepChecking: "Kontroluj dalej",
    discardCheck: "Odrzuć kontrolę",
    saveCheckButton: {
      one: "Zapisz kontrolę {count} skrzynki",
      few: "Zapisz kontrolę {count} skrzynek",
      many: "Zapisz kontrolę {count} skrzynek",
      other: "Zapisz kontrolę {count} skrzynek",
    },
    savingCheckStatus: "Zapisujemy kontrolę.",
    checkingCountStatus: {
      one: "Kontrolujesz {count} skrzynkę.",
      few: "Kontrolujesz {count} skrzynki.",
      many: "Kontrolujesz {count} skrzynek.",
      other: "Kontrolujesz {count} skrzynek.",
    },
    choosePlaceStatus: "Wybierz co najmniej jedno miejsce, aby przejść dalej.",
    confirmLookedStatus:
      "Przed zapisaniem zaznacz pole powyżej, aby potwierdzić obejrzenie roślin.",
    trayNotFoundError:
      "Nie znaleziono tej skrzynki. Mogła zostać opróżniona lub przeniesiona po otwarciu listy.",
    traySaveFailedError:
      "Nie udało się zapisać kontroli tej skrzynki. Sprawdź notatkę i spróbuj ponownie.",
    trayOfflineError:
      "Brak połączenia, więc ta skrzynka nie jest jeszcze zapisana.",
    resultSaved: {
      one: "Zapisano kontrolę zdrowia roślin dla {count} skrzynki.",
      few: "Zapisano kontrolę zdrowia roślin dla {count} skrzynek.",
      many: "Zapisano kontrolę zdrowia roślin dla {count} skrzynek.",
      other: "Zapisano kontrolę zdrowia roślin dla {count} skrzynek.",
    },
    resultMinor: {
      one: "Zapisano {count} drobny problem.",
      few: "Zapisano {count} drobne problemy.",
      many: "Zapisano {count} drobnych problemów.",
      other: "Zapisano {count} drobnych problemów.",
    },
    resultHeldOwner: {
      one: "{count} skrzynka ma teraz blokadę fitosanitarną, więc zgłoś ją do APHA pod numerem 0300 1000 313.",
      few: "{count} skrzynki mają teraz blokadę fitosanitarną, więc zgłoś je do APHA pod numerem 0300 1000 313.",
      many: "{count} skrzynek ma teraz blokadę fitosanitarną, więc zgłoś je do APHA pod numerem 0300 1000 313.",
      other:
        "{count} skrzynek ma teraz blokadę fitosanitarną, więc zgłoś je do APHA pod numerem 0300 1000 313.",
    },
    resultHeldStaff: {
      one: "{count} skrzynka ma teraz blokadę fitosanitarną, więc od razu powiadom właściciela, aby zgłosił ją do APHA.",
      few: "{count} skrzynki mają teraz blokadę fitosanitarną, więc od razu powiadom właściciela, aby zgłosił je do APHA.",
      many: "{count} skrzynek ma teraz blokadę fitosanitarną, więc od razu powiadom właściciela, aby zgłosił je do APHA.",
      other:
        "{count} skrzynek ma teraz blokadę fitosanitarną, więc od razu powiadom właściciela, aby zgłosił je do APHA.",
    },
    resultLeft: {
      one: "Nie udało się zapisać {count} skrzynki, która jest nadal na liście. Spróbuj ponownie, gdy będzie zasięg.",
      few: "Nie udało się zapisać {count} skrzynek, które są nadal na liście. Spróbuj ponownie, gdy będzie zasięg.",
      many: "Nie udało się zapisać {count} skrzynek, które są nadal na liście. Spróbuj ponownie, gdy będzie zasięg.",
      other:
        "Nie udało się zapisać {count} skrzynek, które są nadal na liście. Spróbuj ponownie, gdy będzie zasięg.",
    },
    summaryAllClear: {
      one: "Skontrolowano {count} skrzynkę: bez zastrzeżeń.",
      few: "Skontrolowano {count} skrzynki: wszystkie bez zastrzeżeń.",
      many: "Skontrolowano {count} skrzynek: wszystkie bez zastrzeżeń.",
      other: "Skontrolowano {count} skrzynek: wszystkie bez zastrzeżeń.",
    },
    summaryWithFindings: {
      one: "Skontrolowano {count} skrzynkę: {findings}.",
      few: "Skontrolowano {count} skrzynki: {findings}.",
      many: "Skontrolowano {count} skrzynek: {findings}.",
      other: "Skontrolowano {count} skrzynek: {findings}.",
    },
    summaryClearPart: "{count} bez zastrzeżeń",
    summaryMinorPart: {
      one: "{count} drobny problem ({details})",
      few: "{count} drobne problemy ({details})",
      many: "{count} drobnych problemów ({details})",
      other: "{count} drobnych problemów ({details})",
    },
    summarySuspectedPart: {
      one: "{count} podejrzenie groźnego szkodnika lub choroby podlegających zgłoszeniu ({details})",
      few: "{count} podejrzenia groźnych szkodników lub chorób podlegających zgłoszeniu ({details})",
      many: "{count} podejrzeń groźnych szkodników lub chorób podlegających zgłoszeniu ({details})",
      other:
        "{count} podejrzeń groźnych szkodników lub chorób podlegających zgłoszeniu ({details})",
    },
    findingOnTraysCount: {
      one: "{note} w {count} skrzynce",
      few: "{note} w {count} skrzynkach",
      many: "{note} w {count} skrzynkach",
      other: "{note} w {count} skrzynkach",
    },
    findingOnLabels: "{note}: {labels}",
  },
  linkBatch: {
    steps: {
      chooseSource: "Wybierz pochodzenie",
      pickPacketOrInvoice: "Wybierz torebkę lub fakturę",
      chooseInvoiceLine: "Wybierz pozycję faktury",
      chooseSeedPacket: "Wybierz torebkę nasion",
      details: "Szczegóły",
      amountAndDetails: "Ilość i dane",
      checkAndLink: "Sprawdź i powiąż",
    },
    sectionAria: "Powiąż pochodzenie partii {code}",
    heading: "Powiąż partię {code}",
    intro:
      "{plant} · Powiąż tę partię z jej torebką w Magazynie nasion albo z fakturą od dostawcy, aby koszty i dane paszportu były razem.",
    stepsAria: "Kroki powiązania partii",
    loading: "Wczytywanie Magazynu nasion i faktur od dostawców…",
    batchLoadFailed:
      "Nie udało się teraz wczytać danych tej partii. Spróbuj ponownie.",
    step1Heading: "Skąd pochodzi ta partia?",
    seedStoreTitle: "Magazyn nasion",
    seedStoreDescription:
      "Powiąż tę skrzynkę z torebką lub partią, która już jest w Magazynie nasion. Koszt i pozostała ilość zaktualizują się same.",
    invoiceLineTitle: "Pozycja faktury od dostawcy",
    invoiceLineBoughtInDescription:
      "Powiąż te kupione rośliny bezpośrednio z pozycją faktury od dostawcy.",
    invoiceLineSeedDescription:
      "Powiąż bezpośrednio z pozycją starszej faktury za nasiona, której nie ma w Magazynie nasion.",
    step2SeedHeading: "Wybierz torebkę nasion",
    step2InvoiceHeading: "Wybierz pozycję faktury od dostawcy",
    filterLabel: "Filtruj",
    filterSeedPlaceholder: "Szukaj według rośliny, dostawcy lub partii",
    filterInvoicePlaceholder: "Szukaj według dostawcy, numeru lub pozycji",
    stockLoadFailed:
      "Nie udało się teraz wczytać Magazynu nasion. Spróbuj ponownie.",
    noMatchingStock:
      "W Magazynie nasion nie ma pasującej torebki: {plant}. Najpierw dodaj fakturę od dostawcy lub torebkę nasion, a potem wróć tutaj.",
    stockBoughtMeta: "{remaining} · kupiono: {bought}",
    lotSuffix: "Partia {reference}",
    purchasesLoadFailed:
      "Nie udało się teraz wczytać faktur od dostawców. Spróbuj ponownie.",
    noMatchingLines:
      "Nie znaleziono pasujących pozycji faktur. Sprawdź, czy fakturę zapisano z właściwym rodzajem pozycji.",
    netCostMeta: "{amount} netto",
    step3InvoiceHeading: "Potwierdź dane",
    step3SeedHeading: "Potwierdź ilość i dane",
    seedUsedLabel:
      "Ile nasion zużyto na tę partię? (opcjonalnie, jednostka: {unit})",
    derivedFromSowing:
      "Obliczono na podstawie siewu tej partii ({summary}). Zmień, jeśli trzeba.",
    seedsCountFallback: {
      one: "{count} nasiono",
      few: "{count} nasiona",
      many: "{count} nasion",
      other: "{count} nasion",
    },
    allLeftPreset: "Cała reszta ({amount})",
    halfLeftPreset: "Została połowa ({amount})",
    notSure: "Nie wiem",
    fillMissingDetailsLabel:
      "Uzupełnij w tej partii brakującego dostawcę, partię/numer lub termin siewu danymi z powiązanego źródła.",
    replaceSupplierLabel:
      "Zmień obecnego dostawcę tej partii na zgodnego z fakturą: {supplier}.",
    step4Heading: "Sprawdź przed powiązaniem",
    batchFact: "Partia",
    seedPacketFact: "Torebka nasion",
    amountUsedFact: "Zużyta ilość",
    amountNotSpecified: "Nie podano (ilość bez zmian)",
    supplierInvoiceFact: "Faktura od dostawcy",
    invoiceLineFact: "Pozycja faktury",
    fillMissingFact: "Uzupełnij brakujące dane",
    keepBatchAsIs: "Nie, zostaw partię bez zmian",
    historyNote:
      "To powiązanie zostaje w historii poprawek partii, dzięki czemu śledzenie i dane paszportu są kompletne.",
    linking: "Wiązanie…",
    linkThisBatch: "Powiąż tę partię",
    onlySeedBatches: "Tylko partie z nasion można powiązać z Magazynem nasion.",
    onlyOwnerInvoice:
      "Tylko właściciel może powiązać partię bezpośrednio z fakturą od dostawcy.",
    chooseSeedPacketFirst: "Wybierz torebkę nasion, zanim przejdziesz dalej.",
    chooseInvoiceLineFirst:
      "Wybierz pozycję faktury od dostawcy, zanim przejdziesz dalej.",
    positiveAmountError:
      "Wpisz zużytą ilość większą od zera (co najmniej 0.001) albo zostaw puste, jeśli nie wiesz.",
    onlyAmountLeft: {
      one: "W tym wpisie Magazynu nasion zostało tylko: {amount}.",
      few: "W tym wpisie Magazynu nasion zostało tylko: {amount}.",
      many: "W tym wpisie Magazynu nasion zostało tylko: {amount}.",
      other: "W tym wpisie Magazynu nasion zostało tylko: {amount}.",
    },
    linkedSeedDone: "Partia {code} jest teraz powiązana z Magazynem nasion.",
    linkedInvoiceDone:
      "Partia {code} jest teraz powiązana z fakturą od dostawcy.",
    refusals: {
      AlreadyLinked: "Ta partia ma już powiązane pochodzenie.",
      CuttingsCannotLink:
        "Partie sadzonek pochodzą od rośliny matecznej i nie można ich powiązać z Magazynem nasion ani z fakturą od dostawcy.",
      SeedProvenanceCycle:
        "Wybierz nasiona zebrane z innej partii. Te zebrano z tej partii albo z takiej, która z niej wyrosła.",
      PlantMismatch:
        "Ta torebka nasion jest zapisana dla innej rośliny niż ta partia.",
      SeedStockDiscarded:
        "Ta torebka nasion jest oznaczona jako wyrzucona i nie można jej powiązać.",
      ExceedsRemainingSeed:
        "To więcej, niż zostało w Magazynie nasion. Wpisz mniejszą ilość albo zostaw puste.",
      UseSeedStock:
        "Ta pozycja faktury ma już torebkę w Magazynie nasion. Powiąż partię z Magazynem nasion.",
      SourceKindMismatch:
        "To pochodzenie nie pasuje do początku tej partii (siew albo zakup).",
      SupplierMismatch:
        "Ta partia ma teraz innego dostawcę. Zaznacz pole, aby zmienić go na zgodnego z fakturą, albo wybierz właściwą fakturę od dostawcy.",
      generic: "Nie udało się teraz powiązać tej partii. Spróbuj ponownie.",
    },
  },
  supplierRegistrations: {
    passportLabel: "Numer paszportu roślin: {supplier}",
    passportPlaceholder: "GB 123456",
    otherLabel: "Inne numery rejestracyjne",
    otherPlaceholder: "Normy nasienne: 12345",
    savedStraightAway: "Zapisują się od razu. Dostawca: {supplier}.",
    saveNumbers: "Zapisz numery",
    passportSummary: "Numer paszportu {number}.",
    noneYet: "Nie ma jeszcze numerów rejestracji. Dostawca: {supplier}.",
    changeNumbers: "Zmień numery",
    addNumbers: "Dodaj numery",
    saveFailed: "Nie udało się zapisać tych numerów. Skróć je.",
    saveOffline: "Nie udało się zapisać tych numerów. Sprawdź połączenie.",
  },
  seedPlantPicker: {
    defaultLabel: "Roślina",
    defaultSearchLabel:
      "Przeszukaj swoje rośliny lub dodaj jedną z list roślin",
    matchedPlantFallback: "Dopasowana roślina",
    keepCurrentPlant: "Zostaw obecną roślinę",
    changePlant: "Zmień roślinę",
    archivedHint:
      "Poprzednie powiązanie: {name}, ale ta roślina jest zarchiwizowana. Wybierz poniżej aktywną roślinę albo zostaw bez dopasowania.",
    addingToCatalogue: "Dodawanie rośliny do Twojego katalogu…",
    confirmNewTitle: "Potwierdź dane nowej rośliny",
    loadingSuggestions: "Szukanie wskazówek do uprawy…",
    suggestionsFound:
      "Znaleziono wskazówki do uprawy, które zapiszą się z tą rośliną.",
    commonNameLabel: "Nazwa zwyczajowa",
    commonNameRequired: "Wpisz nazwę zwyczajową tej rośliny.",
    varietyLabel: "Odmiana (opcjonalnie)",
    varietyPlaceholder: "np. Mammoth Mixed",
    botanicalLabel: "Nazwa botaniczna (opcjonalnie)",
    botanicalPlaceholder: "np. Lathyrus odoratus",
    categoryLabel: "Kategoria (opcjonalnie)",
    categoryPlaceholder: "np. jednoroczna, bylina, warzywo",
    vatRateLabel: "Stawka VAT przy sprzedaży",
    vatStandard: "Stawka podstawowa",
    vatReduced: "Stawka obniżona",
    vatZero: "Bez VAT (stawka zerowa)",
    addAndSelect: "Dodaj i wybierz roślinę",
    backToSearch: "Wróć do szukania",
    archivedConflict:
      "Ta roślina jest zarchiwizowana na Twojej liście. Poproś właściciela o przywrócenie albo wybierz inną.",
    addSpeciesFailed:
      "Nie udało się teraz dodać tej rośliny. Spróbuj ponownie.",
    alreadyOnList:
      "Ta roślina jest już na Twojej liście. Wróć do szukania i wybierz ją.",
    saveManualFailed:
      "Nie udało się zapisać tej rośliny. Sprawdź nazwę i spróbuj ponownie.",
  },
  editBatch: {
    title: "Edytuj partię {code}",
    checkTitle: "Sprawdź zmiany",
    stepsAria: "Kroki edycji partii",
    steps: {
      step1: "Główne dane partii",
      step2: "Data początku i liczba",
      step3: "Dostawca, partia i pochodzenie",
      step4: "Sprawdź zmiany",
    },
    sources: {
      SeedLot: "Nasiona",
      BoughtIn: "Zakupione",
      Cuttings: "Sadzonki",
    },
    whenAsked: {
      SeedLot: "Kiedy je wysiano?",
      BoughtIn: "Kiedy przyjechały?",
      Cuttings: "Kiedy pobrano sadzonki?",
    },
    whenAskedRoughly: {
      SeedLot: "Kiedy mniej więcej je wysiano?",
      BoughtIn: "Kiedy mniej więcej przyjechały?",
      Cuttings: "Kiedy mniej więcej pobrano sadzonki?",
    },
    changes: {
      plant: "Roślina",
      source: "Źródło",
      started: "Rozpoczęte",
      howMany: "Ile",
      supplier: "Dostawca",
      lotOrReference: "Partia lub numer",
      motherPlant: "Roślina mateczna",
      seedSown: "Wysiane nasiona",
      sowBy: "Wysiać do",
      originCountry: "Kraj pochodzenia",
      seedUsed: "Zużyte nasiona",
      purpose: "Przeznaczenie",
      notKnown: "Nieznane",
      notSet: "Nie ustawiono",
    },
    thisBatchFallback: "ta partia",
    notFound: "Nie znaleziono tej partii.",
    loadFailed: "Nie udało się teraz wczytać tej partii. Spróbuj ponownie.",
    lookupFailedPlants:
      "Nie udało się wczytać roślin dla tej partii. Edycja będzie możliwa, gdy się wczytają.",
    lookupFailedSuppliers:
      "Nie udało się wczytać dostawców dla tej partii. Edycja będzie możliwa, gdy się wczytają.",
    lookupFailedBoth:
      "Nie udało się wczytać roślin i dostawców dla tej partii. Edycja będzie możliwa, gdy się wczytają.",
    suppliersRefreshFailed:
      "Nie udało się teraz odświeżyć dostawców. Spróbuj ponownie.",
    suppliersRefreshOffline:
      "Nie udało się teraz odświeżyć dostawców. Sprawdź połączenie i spróbuj ponownie.",
    latestCheckFailed:
      "Nie udało się teraz sprawdzić najnowszych danych partii. Spróbuj ponownie.",
    step1Intro:
      "Zmień roślinę lub początek tej partii, przenieś jej skrzynki albo dodaj zdjęcia torebki i etykiety. Zdjęcia i przeniesienia zapisują się od razu.",
    photosSavedNote: "Zdjęcia zapisują się zaraz po zrobieniu.",
    plantLabel: "Roślina",
    otherWorkRecordedSource:
      "Od tego czasu zapisano inne prace przy tych roślinach, więc nie można zmienić, jak się zaczęły.",
    motherPlantLockedSource:
      "Te sadzonki są powiązane z rośliną mateczną, więc nie można zmienić rośliny ani tego, jak się zaczęły.",
    uncountedLockedSource:
      "Te nasiona wysiano bez liczenia, więc nie można tu zmienić, jak się zaczęły.",
    purposeLegend: "Do czego są te rośliny?",
    step2Intro:
      "Popraw datę początku tej partii oraz liczbę nasion lub roślin.",
    howMuchSeedLegend: "Ile nasion wysiano?",
    aboutHowManySeedsLabel: "Przybliżona liczba nasion",
    gramsOfSeedLabel: "Nasiona w gramach",
    wholePacketsLabel: "Ile całych torebek? (opcjonalnie)",
    packetSaysLabel: "Co jest napisane na torebce? (opcjonalnie)",
    sownWithoutCountingNote:
      "Wysiano je bez liczenia, więc liczba pojawi się po policzeniu, gdy wykiełkują lub przy pikowaniu.",
    quantityWillClearWarning:
      "Ilość w skrzynce ({quantity}) zniknie, a skrzynka będzie oznaczona jako niepoliczona, dopóki ktoś jej nie policzy.",
    iDontKnow: "Nie wiem",
    howManySeedsWentIn: "Ile nasion wysiano",
    howManyToStartWith: "Ile na początku",
    otherWorkUncountedHint:
      "Od siewu zapisano inne prace przy tych roślinach, więc dzień siewu można zmienić tylko na wcześniejszy. Nadal możesz poprawić, ile nasion wysiano i ile zużyto z Magazynu nasion.",
    otherWorkStartedWithHint:
      "Na początku tej partii było: {quantity}. Od tego czasu zapisano inne prace, więc dzień można zmienić tylko na wcześniejszy, a początek i liczba pozostają bez zmian. Liczbę poprawisz przez „Policz”.",
    otherWorkUnknownDateHint:
      "Tę partię wpisano z ilością: {quantity}. Od tego czasu zapisano inne prace, więc początek i liczba pozostają bez zmian. Liczbę poprawisz przez „Policz”.",
    noStartEventHint:
      "Ta partia nie zaczęła się od siewu, dostawy ani sadzonek, więc nie można tu zmienić początku, dnia ani liczby.",
    usedFromSeedStoreLabel: "Zużyto z Magazynu nasion ({unit})",
    leaveBlankIfNotSure: "Zostaw puste, jeśli nie wiesz",
    currentSeedBalance: "Teraz w Magazynie nasion: {balance}.",
    wholePacketPreset: "Cała torebka ({amount})",
    halfPacketPreset: "Pół torebki (0.5)",
    notSure: "Nie wiem",
    step3CuttingsIntro:
      "Zapisz roślinę mateczną i kraj pochodzenia do śledzenia tej partii.",
    step3OtherIntro:
      "Zapisz dostawcę, partię lub numer, termin siewu i kraj pochodzenia, aby móc później prześledzić tę partię.",
    motherPlantLockedNote:
      "Te sadzonki pochodzą od: {mother} i pozostają przy tej roślinie matecznej.",
    motherPlantLabel: "Roślina mateczna",
    supplierLabel: "Dostawca",
    notListed: "Nie ma na liście",
    lotOrReferenceLabel: "Partia lub numer",
    lotOrReferenceHint:
      "Przepisz numer partii z torebki, aby w razie problemu móc prześledzić nasiona.",
    originCountryLabel: "Kraj pochodzenia",
    somewhereElse: "Gdzie indziej…",
    originCountryHint:
      "To miejsce, gdzie wyhodowano nasiona lub rośliny. Znajdziesz je na torebce lub etykiecie dostawcy.",
    twoLetterCodeLabel: "Dwuliterowy kod kraju, np. NL",
    boughtInNeedsSupplier:
      "Kupione rośliny muszą mieć dostawcę, aby można je było później prześledzić.",
    notLinkedHeading:
      "Jeszcze niepowiązana z Magazynem nasion ani z fakturą od dostawcy",
    notLinkedBody:
      "Powiąż tę partię z torebką w Magazynie nasion lub fakturą od dostawcy, aby uzupełnić koszt i pochodzenie.",
    sayWhereItCameFrom: "Podaj, skąd pochodzi",
    skipOptionalDetails: "Pomiń opcjonalne dane",
    checkTheChanges: "Sprawdź zmiany",
    nothingChanged: "Nic się nie zmieniło.",
    onlyPhotosChanged: {
      one: "Zdjęcie jest zapisane. Nic więcej się nie zmieniło.",
      few: "Zdjęcia są zapisane. Nic więcej się nie zmieniło.",
      many: "Zdjęcia są zapisane. Nic więcej się nie zmieniło.",
      other: "Zdjęcia są zapisane. Nic więcej się nie zmieniło.",
    },
    backToBatch: "Wróć do partii",
    correctionsKeptNote:
      "Te poprawki są zapisane z Twoim nazwiskiem i widać je w raporcie śledzenia partii.",
    keptReceivedPassports: {
      one: "{count} otrzymany paszport zachowuje to, co na nim wydrukowano. Jeśli rośliny przyjechały z innym, dodaj nowy.",
      few: "{count} otrzymane paszporty zachowują to, co na nich wydrukowano. Jeśli rośliny przyjechały z innym, dodaj nowy.",
      many: "{count} otrzymanych paszportów zachowuje to, co na nich wydrukowano. Jeśli rośliny przyjechały z innym, dodaj nowy.",
      other:
        "{count} otrzymanych paszportów zachowuje to, co na nich wydrukowano. Jeśli rośliny przyjechały z innym, dodaj nowy.",
    },
    keptSplitBatches: {
      one: "{count} partia wydzielona z niej zachowuje własne dane.",
      few: "{count} partie wydzielone z niej zachowują własne dane.",
      many: "{count} partii wydzielonych z niej zachowuje własne dane.",
      other: "{count} partii wydzielonych z niej zachowuje własne dane.",
    },
    saveChanges: "Zapisz zmiany",
    changeSomethingElse: "Zmień coś jeszcze",
    savedDone: "Poprawiono partię {code}",
    errors: {
      aboutRange:
        "Wpisz całkowitą liczbę nasion od 1 do 1,000,000, zanim przejdziesz dalej.",
      gramsRange:
        "Wpisz masę nasion w gramach, większą od 0 i nie większą niż 10,000.",
      packetSaysMax: "Tekst z torebki może mieć najwyżej 200 znaków.",
      wholePacketsRange:
        "Wpisz całkowitą liczbę torebek od 1 do 1,000,000, zanim przejdziesz dalej.",
      seedUsedPositive:
        "Wpisz zużytą ilość nasion większą od zera (co najmniej 0.001) albo wybierz „Nie wiem”.",
      quantityRange:
        "Wpisz liczbę całkowitą od 1 do 1,000,000, zanim przejdziesz dalej.",
      sayHowManySeedsContinue:
        "Podaj, ile nasion wysiano, zanim przejdziesz dalej.",
      sayHowManySeedsSave: "Podaj, ile nasion wysiano.",
      twoLetterCountry: "Wpisz dwuliterowy kod kraju, np. NL.",
      motherMax: "Nazwa rośliny matecznej może mieć najwyżej 200 znaków.",
      referenceMax: "Partia lub numer może mieć najwyżej 200 znaków.",
      countInsteadSeed:
        "Od siewu zapisano inne prace przy tej skrzynce, więc nie można już zmieniać, czy była liczona. Użyj „Policz” przy skrzynce, aby podać liczbę.",
      countInsteadOther: "Podaj, ile było na początku.",
      linkedSource:
        "Ta partia jest powiązana z torebką nasion lub fakturą od dostawcy, więc roślina i rodzaj pochodzenia muszą do tego pasować.",
      seedOnly:
        "Skrzynka zostałaby wtedy w magazynie lub pudełku z nasionami. Przenieś ją najpierw do szklarni, na stół lub rabatę.",
      onSite:
        "Skrzynka zostałaby bezpośrednio na terenie, a tak nie można. Najpierw przenieś ją do szklarni, na stół lub na rabatę.",
      exceedsRemainingSeed:
        "To więcej nasion, niż zostało w Magazynie nasion. Sprawdź, ile zostało w torebce, albo wpisz mniejszą ilość.",
      seedStockClosed:
        "Te nasiona są oznaczone jako zużyte lub wyrzucone, więc nie można zmienić ich zużycia.",
      batchHasSales:
        "Ta partia ma już zapisaną sprzedaż, więc musi pozostać przeznaczona na sprzedaż.",
      batchHasIssuedPassports:
        "Dla tej partii wydano już paszporty roślin klientom, więc musi pozostać przeznaczona na sprzedaż.",
      batchIsReady:
        "Ta partia jest oznaczona jako gotowa do sprzedaży. Cofnij ten krok przy skrzynce, zanim zmienisz jej przeznaczenie.",
      startLocked:
        "Od tego czasu zapisano inne prace przy tych roślinach, więc nie można zmienić początku, dnia ani liczby. Liczbę poprawisz przez „Policz”.",
      badRequest:
        "Nie udało się zapisać. Sprawdź ilość siewu, dostawcę i dwuliterowy kod kraju.",
      batchMissing: "Tej partii już nie ma.",
      saveGeneric: "Nie udało się zapisać. Spróbuj ponownie.",
    },
  },
  labelSheets: {
    title: "Drukuj etykiety na A4",
    helpTopic: "drukowanie etykiet na A4",
    helpText:
      "Wydruk powstaje na arkuszach samoprzylepnych A4 w zwykłej drukarce, więc drukarka etykiet nie jest potrzebna.",
    sentBanner:
      "Etykiety otworzą się w nowej karcie, gotowe do druku. Jeśli nic się nie otworzyło, zezwól Hortiplannerowi na wyskakujące okna i utwórz je jeszcze raz.",
    tabs: {
      trays: "Skrzynki",
      places: "Miejsca",
      plants: "Rośliny",
    },
    findLabel: "Szukaj",
    findTraysPlaceholder: "Roślina, miejsce lub kod",
    findNamePlaceholder: "Nazwa",
    chooseAllShown: "Zaznacz wszystkie {count} widoczne",
    whatToPrintAria: "Co wydrukować",
    nothingToShow: "Nie ma nic do pokazania.",
    noPlaceRecorded: "Brak zapisanego miejsca",
    stickerSheetLabel: "Arkusz naklejek",
    priceForLabel: "Cena dla",
    noPrice: "Bez ceny",
    startAtStickerLabel: "Zacznij od naklejki",
    tapFirstFreeHint: "Albo dotknij pierwszej wolnej na napoczętym arkuszu.",
    stickersGridAria: "Naklejki na arkuszu",
    startAtStickerAria: "Zacznij od naklejki {number}",
    copiesOfEachLabel: "Kopie każdej",
    plainPaperOutlines: "Zwykły papier: rysuj linie cięcia",
    previewAlt: "Pierwszy arkusz etykiet, tak jak zostanie wydrukowany",
    makeLabels: "Utwórz etykiety",
    drawingSheet: "Rysowanie arkusza…",
    showFirstSheet: "Pokaż pierwszy arkusz",
    chooseSomethingToPrint: "Wybierz coś do wydrukowania.",
    sheetSummary:
      "{labels}, {sheets}. Drukuj w rzeczywistym rozmiarze (100%), nie „dopasuj do strony”.",
    labelCount: {
      one: "{count} etykieta",
      few: "{count} etykiety",
      many: "{count} etykiet",
      other: "{count} etykiet",
    },
    sheetCount: {
      one: "{count} arkusz",
      few: "{count} arkusze",
      many: "{count} arkuszy",
      other: "{count} arkuszy",
    },
    tooManyLabels:
      "Liczba etykiet: {count}. Naraz można utworzyć najwyżej 300. Wybierz mniej albo mniej kopii każdej.",
    needsConnection: "Arkusze etykiet wymagają połączenia.",
    signedOut:
      "Nastąpiło wylogowanie. Zaloguj się ponownie, a potem utwórz etykiety.",
    missingTarget:
      "Jednej z wybranych rzeczy już nie ma. Wróć i wybierz ponownie.",
    makeFailed: "Nie udało się utworzyć etykiet. Spróbuj ponownie.",
    failedItems: {
      sheetSizes: "rozmiary arkuszy",
      trays: "skrzynki",
      places: "miejsca",
      plants: "rośliny",
      potSizes: "rozmiary doniczek",
    },
    failedLoadSummary:
      "Nie udało się teraz wczytać: {items}. Spróbuj ponownie.",
  },
  manyTrays: {
    sectionAria: "Praca z wybranymi skrzynkami",
    chosenCount: {
      one: "Wybrano {count} skrzynkę",
      few: "Wybrano {count} skrzynki",
      many: "Wybrano {count} skrzynek",
      other: "Wybrano {count} skrzynek",
    },
    hide: "Ukryj",
    actions: "Akcje",
    recording: "Zapisywanie…",
    germinatedPrompt: {
      one: "Zapisać kiełkowanie {count} skrzynki bez liczenia? Rośliny nie są teraz liczone, więc policz skrzynkę później, gdy będzie można.",
      few: "Zapisać kiełkowanie {count} skrzynek bez liczenia? Rośliny nie są teraz liczone, więc policz każdą skrzynkę później, gdy będzie można.",
      many: "Zapisać kiełkowanie {count} skrzynek bez liczenia? Rośliny nie są teraz liczone, więc policz każdą skrzynkę później, gdy będzie można.",
      other:
        "Zapisać kiełkowanie {count} skrzynek bez liczenia? Rośliny nie są teraz liczone, więc policz każdą skrzynkę później, gdy będzie można.",
    },
    notAllSownWarning:
      "Niektóre z wybranych skrzynek nie są już na etapie „Wysiano”, więc nie można tego dla nich zapisać.",
    recordGermination: "Zapisz kiełkowanie",
    germinatedWaiting: "{code}: zapisano kiełkowanie bez liczenia",
    germinatedDone: {
      one: "Zapisano kiełkowanie {count} skrzynki bez liczenia",
      few: "Zapisano kiełkowanie {count} skrzynek bez liczenia",
      many: "Zapisano kiełkowanie {count} skrzynek bez liczenia",
      other: "Zapisano kiełkowanie {count} skrzynek bez liczenia",
    },
    readyPrompt: {
      one: "Oznaczyć {count} skrzynkę jako gotową do sprzedaży?",
      few: "Oznaczyć {count} skrzynki jako gotowe do sprzedaży?",
      many: "Oznaczyć {count} skrzynek jako gotowe do sprzedaży?",
      other: "Oznaczyć {count} skrzynek jako gotowe do sprzedaży?",
    },
    markReady: "Oznacz jako gotowe",
    readyWaiting: "{code} oznaczone jako gotowe",
    readyDone: {
      one: "Oznaczono {count} skrzynkę jako gotową",
      few: "Oznaczono {count} skrzynki jako gotowe",
      many: "Oznaczono {count} skrzynek jako gotowe",
      other: "Oznaczono {count} skrzynek jako gotowe",
    },
    moveLabel: {
      one: "Przenieś {count} skrzynkę do",
      few: "Przenieś {count} skrzynki do",
      many: "Przenieś {count} skrzynek do",
      other: "Przenieś {count} skrzynek do",
    },
    noPlacesSaved:
      "Na tym urządzeniu nie ma jeszcze zapisanych miejsc. Połącz się ponownie, aby je wczytać, zanim przeniesiesz skrzynki.",
    placesFromDevice:
      "Nie udało się teraz wczytać aktualnych miejsc, więc ta lista pokazuje to, co ostatnio zapisano na tym urządzeniu.",
    moveThem: "Przenieś",
    theNewPlace: "nowe miejsce",
    movedWaiting: "Przeniesiono {code} do {place}",
    movedDone: {
      one: "Przeniesiono {count} skrzynkę: {place}",
      few: "Przeniesiono {count} skrzynki: {place}",
      many: "Przeniesiono {count} skrzynek: {place}",
      other: "Przeniesiono {count} skrzynek: {place}",
    },
    productLabel: "Środek",
    mappLabel: "Numer MAPP (opcjonalnie)",
    mappPlaceholder: "np. MAPP 19999",
    doseLabel: "Dawka",
    areaTreatedLabel: "Powierzchnia objęta zabiegiem",
    plantsAutoRecorded: "Rośliny w każdej skrzynce zapisują się automatycznie.",
    recordTreatment: "Zapisz zabieg",
    fillTreatmentHint:
      "Podaj środek, dawkę i co objął zabieg, a potem go zapisz.",
    treatedWaiting: "Wykonano zabieg na {code}: {product}",
    treatedDone: {
      one: "{product}: zapisano dla {count} skrzynki",
      few: "{product}: zapisano dla {count} skrzynek",
      many: "{product}: zapisano dla {count} skrzynek",
      other: "{product}: zapisano dla {count} skrzynek",
    },
    noteLabel: "Notatka",
    notePrivacyHint:
      "Notatki są przechowywane na stałe. Nie wpisuj czyichś imion ani danych kontaktowych.",
    recordNote: "Zapisz notatkę",
    typeNoteFirst: "Najpierw wpisz notatkę powyżej.",
    noteWaiting: "Notatka na {code}",
    noteDone: {
      one: "Dodano notatkę do {count} skrzynki",
      few: "Dodano notatkę do {count} skrzynek",
      many: "Dodano notatkę do {count} skrzynek",
      other: "Dodano notatkę do {count} skrzynek",
    },
    lostPrompt: {
      one: "Zapisać wszystkie rośliny z {count} skrzynki jako stratę? Skrzynka będzie pusta.",
      few: "Zapisać wszystkie rośliny z {count} skrzynek jako stratę? Skrzynki będą puste.",
      many: "Zapisać wszystkie rośliny z {count} skrzynek jako stratę? Skrzynki będą puste.",
      other:
        "Zapisać wszystkie rośliny z {count} skrzynek jako stratę? Skrzynki będą puste.",
    },
    lostReasonLabel: "Dlaczego przepadły?",
    lostNoteLabel: "Notatka (opcjonalnie)",
    lostConfirmTitle: {
      one: "Zapisać wszystkie rośliny z {count} skrzynki jako stratę ({reason})?",
      few: "Zapisać wszystkie rośliny z {count} skrzynek jako stratę ({reason})?",
      many: "Zapisać wszystkie rośliny z {count} skrzynek jako stratę ({reason})?",
      other:
        "Zapisać wszystkie rośliny z {count} skrzynek jako stratę ({reason})?",
    },
    lostConfirmEmpty: {
      one: "Ta skrzynka będzie pusta.",
      few: "Wszystkie wybrane skrzynki będą puste.",
      many: "Wszystkie wybrane skrzynki będą puste.",
      other: "Wszystkie wybrane skrzynki będą puste.",
    },
    lostConfirmWithNote: {
      one: "Zostanie do niej dodana także Twoja notatka.",
      few: "Do każdej zostanie dodana także Twoja notatka.",
      many: "Do każdej zostanie dodana także Twoja notatka.",
      other: "Do każdej zostanie dodana także Twoja notatka.",
    },
    yesMarkLost: {
      one: "Tak, zapisz stratę {count} skrzynki",
      few: "Tak, zapisz stratę {count} skrzynek",
      many: "Tak, zapisz stratę {count} skrzynek",
      other: "Tak, zapisz stratę {count} skrzynek",
    },
    goBack: "Wróć",
    markLostButton: {
      one: "Zapisz stratę {count} skrzynki",
      few: "Zapisz stratę {count} skrzynek",
      many: "Zapisz stratę {count} skrzynek",
      other: "Zapisz stratę {count} skrzynek",
    },
    lostWaiting: "Strata wszystkich roślin w {code} ({reason})",
    lostDone: {
      one: "Zapisano stratę {count} skrzynki ({reason})",
      few: "Zapisano stratę {count} skrzynek ({reason})",
      many: "Zapisano stratę {count} skrzynek ({reason})",
      other: "Zapisano stratę {count} skrzynek ({reason})",
    },
    actionButtons: {
      germinated: "Wykiełkowało",
      markReady: "Oznacz jako gotowe",
      move: "Przenieś",
      treated: "Zabieg",
      note: "Notatka",
      lost: "Strata",
      printLabels: "Drukuj etykiety",
    },
    markReadyHiddenNote:
      "„Oznacz jako gotowe” jest ukryte, bo co najmniej jeden wybrany pojemnik zawiera rośliny na pokaz, na nasiona lub na własny użytek.",
    germinatedHiddenNote:
      "„Wykiełkowało” dotyczy tylko skrzynek na etapie „Wysiano”. Aby je zapisać, wyczyść wybór, wybierz powyżej „Wysiano” i stamtąd zaznacz skrzynki.",
    resultWaitingPartial: {
      one: "{count} z nich czeka na zasięg na tym urządzeniu.",
      few: "{count} z nich czekają na zasięg na tym urządzeniu.",
      many: "{count} z nich czeka na zasięg na tym urządzeniu.",
      other: "{count} z nich czeka na zasięg na tym urządzeniu.",
    },
    resultWaitingAll: {
      one: "Wpis czeka na zasięg na tym urządzeniu.",
      few: "Wszystkie wpisy czekają na zasięg na tym urządzeniu.",
      many: "Wszystkie wpisy czekają na zasięg na tym urządzeniu.",
      other: "Wszystkie wpisy czekają na zasięg na tym urządzeniu.",
    },
    resultFailed: {
      one: "Nie udało się dla {labels}. Otwórz skrzynkę, aby zobaczyć dlaczego. Tylko ona jest nadal wybrana.",
      few: "Nie udało się dla {labels}. Otwórz skrzynki, aby zobaczyć dlaczego. Tylko one są nadal wybrane.",
      many: "Nie udało się dla {labels}. Otwórz skrzynki, aby zobaczyć dlaczego. Tylko one są nadal wybrane.",
      other:
        "Nie udało się dla {labels}. Otwórz skrzynki, aby zobaczyć dlaczego. Tylko one są nadal wybrane.",
    },
  },
  startBatch: {
    stages: {
      findPlant: "Znajdź roślinę",
      howMany: "Ile?",
      whereFrom: "Skąd?",
      photos: "Zdjęcia",
      whereGoing: "Dokąd trafi?",
      checkAndStart: "Sprawdź i zacznij",
    },
    stepsAria: "Kroki nowej partii",
    containerKinds: {
      Tray: "Skrzynka",
      PotGroup: "Grupa doniczek",
      BenchLot: "Luźna grupa na stole",
      GardenBed: "Rabata",
    },
    inContainerKind: {
      Tray: "w skrzynce",
      PotGroup: "w grupie doniczek",
      BenchLot: "luźno na stole",
      GardenBed: "na rabacie",
    },
    photoChoices: {
      Packet: "Torebka nasion",
      Label: "Etykieta",
      Packaging: "Opakowanie",
      Plant: "Sama roślina",
    },
    sources: {
      SeedLot: "Nasiona",
      BoughtIn: "Zakupione",
      Cuttings: "Sadzonki",
    },
    existingStages: {
      Germinated: "Siewki",
      PottedOn: "W dalszej uprawie",
      Ready: "Gotowe do sprzedaży",
    },
    whenAsked: {
      SeedLot: "Kiedy je wysiano?",
      BoughtIn: "Kiedy przyjechały?",
      Cuttings: "Kiedy pobrano sadzonki?",
    },
    whenAskedAlreadyGrowing: {
      SeedLot: "Kiedy mniej więcej je wysiano?",
      BoughtIn: "Kiedy mniej więcej przyjechały?",
      Cuttings: "Kiedy mniej więcej pobrano sadzonki?",
    },
    startedLabel: {
      SeedLot: "Wysiano",
      BoughtIn: "Przyjęto",
      Cuttings: "Pobrane sadzonki",
    },
    readFromPhotoTag: "Odczytano ze zdjęcia",
    draftRestoredPlain:
      "Twoja niedokończona partia wróciła w miejscu, w którym została przerwana.",
    draftRestoredWithWarnings: "Twoja niedokończona partia wróciła.",
    startAgain: "Zacznij od nowa",
    draftLoadBlocked:
      "Nie udało się teraz przywrócić niedokończonej partii, bo nie można wczytać: {lookups}. Szkic jest bezpieczny, więc spróbuj ponownie za chwilę.",
    draftLookupNames: {
      plants: "rośliny",
      potSizes: "rozmiary doniczek",
      places: "miejsca",
      suppliers: "dostawcy",
      supplierInvoices: "faktury od dostawców",
      motherPlants: "rośliny mateczne",
      seedStore: "magazyn nasion",
    },
    draftWarnings: {
      potSizeUnavailable:
        "Wybrany rozmiar doniczki nie jest już dostępny. W razie potrzeby wybierz inny.",
      placeUnavailable:
        "Wybrane miejsce nie jest już dostępne. Wybierz inne, jeśli chcesz zapisać, dokąd trafią te rośliny.",
      lessSeedLeft:
        "W tej torebce jest teraz mniej nasion. Sprawdź ilość, zanim zaczniesz.",
      seedPacketGone:
        "Torebka „{description}” nie jest już dostępna w Magazynie nasion. Wybierz inną albo przejdź dalej bez niej. Pozostałe dane zostały zachowane.",
      invoiceItemGone:
        "Pozycji faktury „{description}” nie można już użyć. Wybierz inną albo przejdź dalej bez niej. Pozostałe dane zostały zachowane.",
      supplierGone:
        "Wybranego dostawcy nie ma już na Twojej liście. Wybierz ponownie.",
      plantGone:
        "Wybranej rośliny nie ma już na liście aktywnych roślin. Wybierz inną. Pozostałe dane zostały zachowane.",
      motherGone:
        "Wybranej rośliny matecznej nie ma już na Twojej liście. W razie potrzeby wybierz ponownie.",
      photoNotKeptOne:
        "Nie udało się zachować tego zdjęcia: {label}. Dodaj je ponownie w kroku „Zdjęcia”.",
      photoNotKeptMany:
        "Nie udało się zachować tych zdjęć: {labels}. Dodaj je ponownie w kroku „Zdjęcia”.",
    },
    alreadySavedWithCount: {
      one: "Przed Twoją zmianą zapisano już tę partię z {count} rośliną. Otwórz ją, aby wprowadzić zmianę.",
      few: "Przed Twoją zmianą zapisano już tę partię z {count} roślinami. Otwórz ją, aby wprowadzić zmianę.",
      many: "Przed Twoją zmianą zapisano już tę partię z {count} roślinami. Otwórz ją, aby wprowadzić zmianę.",
      other:
        "Przed Twoją zmianą zapisano już tę partię z {count} roślinami. Otwórz ją, aby wprowadzić zmianę.",
    },
    alreadySavedPlain:
      "Tę partię zapisano już przed Twoją zmianą. Otwórz ją, aby wprowadzić zmianę.",
    alreadySavedProduction:
      "Tę partię zapisano już przed Twoją zmianą. Znajdź ją w Produkcji i tam wprowadź zmianę.",
    alreadySavedUncertain:
      "Możliwe, że tę partię zapisano już przed Twoją zmianą. Zanim spróbujesz ponownie, zajrzyj do „Ostatnie” w „Zapisz pracę”.",
    earlierBatchSavedCode:
      "Poprzednią partię zapisano już jako {code}. Teraz zaczyna się nowa partia.",
    earlierBatchSavedPlain:
      "Poprzednią partię już zapisano. Teraz zaczyna się nowa partia.",
    earlierBatchCheckFailed:
      "Hortiplanner nie mógł sprawdzić, czy poprzednia partia została zapisana. Gdy będzie zasięg, zajrzyj do „Ostatnie” w „Zapisz pracę”, zanim wybierzesz inną roślinę.",
    startSeparateHint: "Jeśli mają być obie, zacznij też osobną partię.",
    openLabelButton: "Otwórz {code}",
    startSeparateButton: "Zacznij osobną partię",
    fromSeedStoreBanner: "Z Magazynu nasion:",
    fromInvoiceBanner: "Z faktury:",
    fromSupplierInvoiceBanner: "Z faktury od dostawcy:",
    whereFromHeading: "Skąd jest ta partia?",
    sowFromSeedStore: "Wysiej z Magazynu nasion",
    sowFromSeedStoreCount: "Wysiej z Magazynu nasion ({count})",
    fromSupplierInvoice: "Z faktury od dostawcy",
    fromSupplierInvoiceCount: "Z faktury od dostawcy ({count})",
    takeCuttings: "Pobierz sadzonki",
    alreadyGrowing: "Rośliny, które już uprawiam",
    nothingLoaded:
      "Nie udało się wczytać danych potrzebnych do rozpoczęcia partii. Sprawdź zasięg i spróbuj ponownie.",
    seedStoreLoadFailed:
      "Nie udało się wczytać torebek z Magazynu nasion. Spróbuj ponownie za chwilę.",
    searchSeedPacketsAria: "Szukaj torebek nasion",
    searchSeedPacketsPlaceholder:
      "Szukaj torebek według rośliny, dostawcy lub partii…",
    loadingSeedStore: "Wczytywanie magazynu nasion…",
    noActiveSeedPackets: "W Magazynie nasion nie ma jeszcze aktywnych torebek.",
    noMatchingSeedPackets: "Żadna aktywna torebka nie pasuje do wyszukiwania.",
    seedPacketsListAria: "Torebki w Magazynie nasion",
    lotMeta: "Partia {reference}",
    sowByMeta: "Wysiać do {date}",
    invoiceLoadFailed:
      "Nie udało się wczytać faktur od dostawców. Spróbuj ponownie za chwilę.",
    searchInvoiceItemsAria: "Szukaj pozycji faktur od dostawców",
    searchInvoiceItemsPlaceholder:
      "Szukaj według dostawcy, numeru faktury, rośliny lub daty…",
    showStartedPlantLines:
      "Pokaż pozycje roślin, które mają już partię ({count})",
    loadingInvoices: "Wczytywanie faktur od dostawców…",
    noMatchingInvoiceItems: "Żadna pozycja faktury nie pasuje do wyszukiwania.",
    noUnstartedInvoiceLines:
      "Na zapisanych fakturach nie ma jeszcze pozycji roślin ani nasion do rozpoczęcia.",
    invoiceItemsListAria: "Pozycje faktur od dostawców",
    invoiceLinePlantsCount: {
      one: "{count} roślina",
      few: "{count} rośliny",
      many: "{count} roślin",
      other: "{count} roślin",
    },
    invoiceLinePlantsStarted: {
      one: "{count} roślina · rozpoczęto",
      few: "{count} rośliny · rozpoczęto",
      many: "{count} roślin · rozpoczęto",
      other: "{count} roślin · rozpoczęto",
    },
    seedStoreBadge: "Magazyn nasion",
    logNewInvoicePdf: "Zapisz nową fakturę PDF",
    seedPacketCheckFailed:
      "Nie udało się teraz sprawdzić tej torebki. Spróbuj ponownie.",
    seedPacketNoLongerActive:
      "Ta torebka nie jest już aktywna w Magazynie nasion. Wybierz inną pozycję albo zajrzyj do Magazynu nasion.",
    cuttingsBanner:
      "Pobierasz sadzonki. Wybierz poniżej roślinę, aby wskazać jej roślinę mateczną.",
    alreadyGrowingBanner:
      "Wpisujesz rośliny, które już rosną. Wybierz poniżej roślinę, a potem podaj, ile ich jest i na jakim są etapie.",
    packetSaysPlant:
      "Według torebki to {name}. Wybierz poniżej pasującą roślinę.",
    unlinkedSeedStockHint:
      "To opakowanie nasion nie jest jeszcze powiązane z rośliną. Wybierz roślinę poniżej albo dodaj ją ręcznie.",
    plantsLoadFailed:
      "Nie udało się wczytać roślin szkółki. Spróbuj ponownie za chwilę.",
    wikipediaSuggestions:
      "Te dane pochodzą z Wikipedii i zapisują się z rośliną: {details}. Możesz je zmienić w „Rośliny”.",
    varietyLabel: "Odmiana (jeśli jest)",
    chooseDifferentPlant: "Wybierz inną roślinę",
    matchingSeedSingle:
      "{plant}: w Magazynie nasion jest {remaining}. Czy te nasiona są stamtąd?",
    useThisPacket: "Tak, użyj tej torebki",
    useThisSeed: "Tak, użyj tych nasion",
    useSeedElsewhere: "Nie, są skądinąd",
    matchingSeedMultiple: {
      one: "{plant}: w Magazynie nasion jest {count} partia. Czy te nasiona są z niej?",
      few: "{plant}: w Magazynie nasion są {count} partie. Czy te nasiona są z jednej z nich?",
      many: "{plant}: w Magazynie nasion jest {count} partii. Czy te nasiona są z jednej z nich?",
      other:
        "{plant}: w Magazynie nasion jest {count} partii. Czy te nasiona są z jednej z nich?",
    },
    useNamedLot: "Tak, użyj: {description} ({remaining})",
    stageQuestion: "Na jakim są etapie?",
    onlyForSaleReady:
      "Tylko rośliny na sprzedaż można oznaczyć jako gotowe do sprzedaży.",
    packetHolds: "Według torebki zawiera: {contents}.",
    howMuchSeedLegend: "Ile nasion wysiano?",
    aboutSeedsHint:
      "Ile mniej więcej nasion? Oszacuj albo wpisz to, co podaje torebka.",
    gramsLabel: "Nasiona w gramach",
    howManyWholePackets: "Ile całych torebek?",
    packetSaysLabel: "Co jest napisane na torebce? (opcjonalnie)",
    packetSaysPlaceholder: "ok. 250 nasion lub 1 g",
    overdrawLead: "Zapisany zapas jest za mały:",
    overdrawMessage:
      "W Magazynie nasion zostało tylko {remaining}, mniej niż na ten siew ({used}). Najpierw popraw liczbę torebek w Magazynie nasion albo zaznacz poniżej, aby zostawić ten siew bez pomiaru.",
    overdrawCheckbox:
      "Na razie zostaw zużycie nasion bez pomiaru (później sprawdzę lub poprawię liczbę torebek)",
    stockUnmeasuredPreview:
      "Nie będziemy wiedzieć, ile zostało w torebce. Po siewie potwierdź w Magazynie nasion, co zostało.",
    stockUncertainPreview:
      "Zużyje {used}. Potem sprawdź torebkę i potwierdź, co zostało.",
    stockRemainderPreview: "Zużyje {used}, w Magazynie nasion zostanie {left}.",
    uncountedTrayNote:
      "Skrzynka pokazuje ilość wysianych nasion, dopóki ktoś nie policzy tego, co wzeszło, po wykiełkowaniu lub przy pikowaniu.",
    purposeLegend: "Do czego są te rośliny?",
    goingIntoLabel: "Trafi do",
    potSizesLoadFailed:
      "Nie udało się wczytać rozmiarów doniczek. Spróbuj ponownie za chwilę.",
    potSizesRefreshFailed:
      "Nie udało się odświeżyć rozmiarów doniczek. Spróbuj ponownie za chwilę.",
    noPotSizesStaff:
      "Nie ma jeszcze rozmiarów doniczek. Poproś właściciela, aby je dodał.",
    potSizeLabel: "Rozmiar doniczki",
    notSet: "Nie ustawiono",
    noPotSizeCostWarning:
      "Nie wybrano rozmiaru doniczki, więc te doniczki nie wejdą do kosztu partii.",
    step2Blocked: {
      quantity:
        "Wpisz całkowitą liczbę roślin od 1 do 1,000,000, zanim przejdziesz dalej.",
      grams: "Wpisz masę w gramach, zanim przejdziesz dalej.",
      about: "Wpisz przybliżoną liczbę nasion, zanim przejdziesz dalej.",
      packets:
        "Wpisz całkowitą liczbę torebek od 1 do 1,000,000, zanim przejdziesz dalej.",
      overdraw:
        "Zaznacz pole powyżej, aby zostawić zużycie nasion bez pomiaru, albo zmniejsz ilość.",
      layout: "Wybierz rodzaj i liczbę skrzynek, zanim przejdziesz dalej.",
      generic: "Uzupełnij dane powyżej, zanim przejdziesz dalej.",
    },
    alreadyGrowingStep3Hint:
      "Podaj, jak zaczęły się te rośliny i mniej więcej kiedy, jeśli wiesz.",
    protectedVarietyWarning:
      "{plant} to odmiana chroniona (prawo hodowcy). Rozmnażanie odmian chronionych na sprzedaż zwykle wymaga licencji hodowcy.",
    invoiceLineStep3Note:
      "Dostawca, data dostawy i koszt pochodzą z wybranej pozycji faktury. Wybierz poniżej kraj pochodzenia.",
    madeSeedNote: "Ustawiono „Nasiona”, bo odczytano torebkę nasion.",
    iDontKnow: "Nie wiem",
    mothersLoadFailed:
      "Nie udało się wczytać roślin matecznych. Spróbuj ponownie za chwilę.",
    takenFromLabel: "Pobrano z",
    noMotherPlantRecorded: "Brak zapisanej rośliny matecznej",
    newMotherLabel: "Albo nowa roślina mateczna",
    newMotherPlaceholder: "Przy drzwiach",
    addMotherButton: "Dodaj tę roślinę mateczną",
    motherAddedListFailed:
      "Dodano roślinę mateczną, ale nie udało się teraz wczytać aktualnej listy.",
    motherDuplicate: "Ta roślina ma już roślinę mateczną o tej nazwie.",
    motherNameRequired: "Nadaj nazwę roślinie matecznej.",
    suppliersLoadFailed:
      "Nie udało się wczytać dostawców. Spróbuj ponownie za chwilę.",
    suppliersRefreshFailed:
      "Nie udało się odświeżyć dostawców. Spróbuj ponownie za chwilę.",
    supplierLabel: "Dostawca",
    notListed: "Nie ma na liście",
    newSupplierLabel: "Nowy dostawca",
    newSupplierPhotoHint:
      "{name}: jeszcze nie ma na Twojej liście dostawców. Naciśnij „Dodaj dostawcę”, aby dodać.",
    newSupplierPassportLabel: "Numer paszportu roślin dostawcy (jeśli znany)",
    newSupplierPassportPlaceholder: "GB 123456",
    newSupplierOtherLabel: "Inne numery rejestracyjne",
    newSupplierOtherPlaceholder: "Normy nasienne: 12345",
    addSupplierButton: "Dodaj dostawcę",
    supplierAlreadyListed: "Ten dostawca jest już na liście.",
    supplierNameRequired: "Wpisz nazwę.",
    pressAddSupplierFirst:
      "Naciśnij „Dodaj dostawcę”, aby dodać do listy: {name}, albo wyczyść nazwę, aby przejść dalej bez dostawcy.",
    lotOrReferenceLabel: "Partia lub numer",
    lotOrReferenceHint:
      "Przepisz numer partii z torebki, aby w razie problemu móc prześledzić nasiona.",
    costLabelSeed: "Ile kosztowały te nasiona? (£, opcjonalnie)",
    costLabelOnePlant: "Ile kosztowała ta roślina? (£, opcjonalnie)",
    costLabelPlants: "Ile kosztowały te rośliny razem? (£, opcjonalnie)",
    packetPriceWhole: "Cena na torebce: {price}.",
    packetPriceHalf:
      "Cena na torebce to {price}, a wysiano połowę, więc wpisano {half}. Zmień, jeśli to się nie zgadza.",
    packetPricePart:
      "Cena na torebce to {price}, a wysiano część, więc wpisz mniej więcej, ile kosztowała ta część.",
    packetPriceDefault:
      "Cena na torebce to {price}, więc tyle wpisano. Zmień, jeśli wysiano tylko część torebki.",
    costHelpSeed:
      "Wpisz, ile zapłacono za nasiona tej partii, razem z VAT, tak jak na torebce lub dowodzie zakupu. Jeśli wysiewasz tylko część torebki, wpisz mniej więcej tę część ceny. Możesz zostawić puste i dodać później.",
    costHelpOnePlant:
      "Wpisz, ile zapłacono, razem z VAT. Możesz zostawić puste i dodać później.",
    costHelpManyPlants:
      "Wpisz, ile zapłacono za wszystkie ({quantity}), razem z VAT, a nie cenę jednej. Możesz zostawić puste i dodać później.",
    costNothingSeed: "Nic nie kosztowało, bo to własne nasiona lub prezent.",
    costNothingOnePlant: "Nic nie kosztowało, bo to prezent.",
    costNothingManyPlants: "Nic nie kosztowały, bo to prezent.",
    costFromInvoiceNote:
      "Koszt pochodzi z faktury od dostawcy, więc nie trzeba tu nic dodawać.",
    originCountryLabel: "Kraj pochodzenia",
    choosePlaceholder: "Wybierz…",
    somewhereElse: "Gdzie indziej…",
    originCountryHint:
      "To miejsce, gdzie wyhodowano nasiona lub rośliny. Znajdziesz je na torebce lub etykiecie dostawcy.",
    twoLetterCodeLabel: "Dwuliterowy kod kraju, np. NL",
    step3Blocked: {
      startDate:
        "Wybierz, kiedy mniej więcej się zaczęły, albo naciśnij „Nie wiem”.",
      supplierAndOrigin:
        "Wybierz dostawcę i dwuliterowy kraj pochodzenia, zanim przejdziesz dalej.",
      supplier:
        "Kupione rośliny muszą mieć dostawcę, aby można je było później prześledzić.",
      boughtInOrigin: "Wybierz kraj pochodzenia. Jest na etykiecie dostawcy.",
      origin: "Wybierz dwuliterowy kraj pochodzenia, zanim przejdziesz dalej.",
    },
    photosHint:
      "Zrób zdjęcie wszystkiego, co warto zachować. Wszystkie są opcjonalne.",
    skipPhotos: "Pomiń zdjęcia",
    placesLoadFailed:
      "Nie udało się wczytać miejsc. Spróbuj ponownie za chwilę.",
    placesRefreshFailed:
      "Nie udało się odświeżyć miejsc. Spróbuj ponownie za chwilę.",
    addedSitePrompt:
      "Dodano: {site}. Teraz dodaj tam szklarnię, tunel foliowy lub stół albo przejdź dalej i wybierz miejsce później.",
    siteWithoutAreasOwner:
      "Masz już teren, ale nie ma na nim jeszcze szklarni, stołów ani rabat. Dodaj teraz albo przejdź dalej i wybierz miejsce później.",
    siteWithoutAreasStaff:
      "Nie ma jeszcze miejsc uprawy. Poproś właściciela, aby je dodał, albo przejdź dalej i wybierz miejsce później.",
    noPlacesOwner:
      "Nie masz jeszcze żadnych miejsc. Dodaj teraz albo przejdź dalej i wybierz później.",
    noPlacesStaff:
      "Nie ma jeszcze żadnych miejsc. Poproś właściciela, aby je dodał, albo przejdź dalej i wybierz później.",
    addPlaceNow: "Dodaj miejsce teraz",
    placeLabel: "Miejsce",
    findPlaceLabel: "Znajdź miejsce",
    findPlacePlaceholder: "Szklarnia, stół lub zagon…",
    noMatchingPlaces: "Żadne miejsce nie pasuje do tego wyszukiwania.",
    placesOrderHint: "Ostatnio używane miejsca są na początku.",
    backToCheck: "Wróć do sprawdzenia",
    checkIntro:
      "Sprawdź te dane przed rozpoczęciem. Trafią na etykietę i zostaną w zapisie partii.",
    summary: {
      plant: "Roślina",
      howMany: "Ile",
      seedSown: "Wysiane nasiona",
      startDate: "Data początku",
      notKnownToday: "Nieznana (wpisano dzisiaj)",
      notChosenYet: "Jeszcze nie wybrano",
      stage: "Etap",
      purpose: "Przeznaczenie",
      supplier: "Dostawca",
      invoice: "Faktura",
      lotOrReference: "Partia lub numer",
      sowBy: "Wysiać do",
      takenFrom: "Pobrano z",
      motherPlantFallback: "Roślina mateczna",
      seedCost: "Koszt nasion",
      onePlantCost: "Koszt rośliny",
      manyPlantsCost: "Koszt roślin",
      costNothing: "Nic",
      costInvalidValue: "„{value}”, a to nie jest kwota",
      costNotAdded: "Jeszcze nie dodano",
      originCountry: "Kraj pochodzenia",
      photos: "Zdjęcia",
      photosNone: "Brak",
      place: "Miejsce",
      changeSr: "Zmień: {field}",
    },
    whereFromIncompleteError:
      "Krok „Skąd?” nie jest gotowy: kupione rośliny wymagają dostawcy, a każda partia kraju pochodzenia.",
    costInvalidError:
      "Koszt w kroku „Skąd?” nie jest kwotą w funtach i pensach. Wpisz kwotę, na przykład 2.99, albo zostaw puste.",
    startBlocked: {
      plant: "Najpierw wybierz roślinę.",
      cost: "Popraw lub wyczyść koszt, zanim zaczniesz tę partię.",
      passport:
        "Uzupełnij powyżej dane paszportu roślin albo usuń paszport i dodaj go później.",
    },
    startBatchButton: "Zacznij partię",
    plantErrors: {
      archived:
        "Tę roślinę usunięto z listy. Poproś właściciela o przywrócenie.",
      addSpeciesFailed: "Nie udało się dodać tej rośliny. Spróbuj ponownie.",
      alreadyOnList: "Ta roślina jest już na liście. Wróć i wyszukaj ją.",
      checkName: "Sprawdź nazwę.",
    },
    photoErrors: {
      signedOut:
        "Nastąpiło wylogowanie. Zaloguj się ponownie, aby jeszcze raz zapisać to zdjęcie.",
      offline:
        "Nie udało się zapisać zdjęcia. Zostaw Hortiplanner otwarty i spróbuj ponownie, gdy będzie zasięg.",
    },
    doneCounted: "Nowa partia: {plant}, {quantity}. Etykieta: {code}",
    doneCountedPhotosFailed: {
      one: "Nowa partia: {plant}, {quantity}. Etykieta: {code}. {count} zdjęcie nie jest jeszcze zapisane.",
      few: "Nowa partia: {plant}, {quantity}. Etykieta: {code}. {count} zdjęcia nie są jeszcze zapisane.",
      many: "Nowa partia: {plant}, {quantity}. Etykieta: {code}. {count} zdjęć nie jest jeszcze zapisanych.",
      other:
        "Nowa partia: {plant}, {quantity}. Etykieta: {code}. {count} zdjęć nie jest jeszcze zapisanych.",
    },
    doneFromSowing: "Nowa partia: {plant}, siew: {sowing}. Etykieta: {code}",
    doneFromSowingPhotosFailed: {
      one: "Nowa partia: {plant}, siew: {sowing}. Etykieta: {code}. {count} zdjęcie nie jest jeszcze zapisane.",
      few: "Nowa partia: {plant}, siew: {sowing}. Etykieta: {code}. {count} zdjęcia nie są jeszcze zapisane.",
      many: "Nowa partia: {plant}, siew: {sowing}. Etykieta: {code}. {count} zdjęć nie jest jeszcze zapisanych.",
      other:
        "Nowa partia: {plant}, siew: {sowing}. Etykieta: {code}. {count} zdjęć nie jest jeszcze zapisanych.",
    },
    doneFromSeed: "Nowa partia z nasion: {plant}. Etykieta: {code}",
    doneFromSeedPhotosFailed: {
      one: "Nowa partia z nasion: {plant}. Etykieta: {code}. {count} zdjęcie nie jest jeszcze zapisane.",
      few: "Nowa partia z nasion: {plant}. Etykieta: {code}. {count} zdjęcia nie są jeszcze zapisane.",
      many: "Nowa partia z nasion: {plant}. Etykieta: {code}. {count} zdjęć nie jest jeszcze zapisanych.",
      other:
        "Nowa partia z nasion: {plant}. Etykieta: {code}. {count} zdjęć nie jest jeszcze zapisanych.",
    },
  },
  transfer: {
    potOnTitle: "Przesadź do doniczek",
    prickOutTitle: "Pikuj",
    allTakenPotOn: "Razem przesadzone rośliny",
    allTakenPrickOut: "Razem przepikowane rośliny",
    howManyPotOn: "Ile roślin przesadzono?",
    howManyPrickOut: "Ile roślin przepikowano?",
    howManyIntoThese: "Ile roślin tu trafi?",
    theRestPreset: "Reszta ({count})",
    limitMillion: "Naraz można przenieść do 1,000,000 roślin. Sprawdź liczby.",
    tooManyOverLimit:
      "Dostępnych roślin: {available}, a wpisano o {over} więcej. Odejmij trochę roślin od jednego z rozmiarów skrzynek.",
    everyPlantHasTray:
      "Każda roślina ma już skrzynkę. Najpierw odejmij trochę od innego rozmiaru.",
    loadingPotSizes: "Wczytujemy rozmiary doniczek.",
    potSizesUnavailable:
      "Nie udało się wczytać rozmiarów doniczek. Sprawdź połączenie i spróbuj ponownie.",
    potSizesRefreshFailed:
      "Nie udało się odświeżyć rozmiarów doniczek. Spróbuj ponownie za chwilę.",
    potSizesFromDevice:
      "Nie udało się teraz odświeżyć rozmiarów doniczek, więc widać te ostatnio zapisane na tym urządzeniu.",
    placesFailed:
      "Nie udało się teraz wczytać miejsc. Możesz zostawić skrzynkę na obecnym miejscu albo spróbować ponownie.",
    placesFromDevice:
      "Nie udało się odświeżyć miejsc, więc widać te ostatnio zapisane na tym urządzeniu.",
    goingIntoLabel: "Trafi do",
    newPotSizeLabel: "Nowy rozmiar doniczki",
    noPotSizesStaff:
      "Nie ma jeszcze rozmiarów doniczek. Poproś właściciela, aby je dodał.",
    placeLabel: "Miejsce",
    keepCurrentPlace: "Zostaw na obecnym miejscu ({place})",
    sameAsCurrentTray: "Tak samo jak obecna skrzynka",
    noPotSizeCostWarning:
      "Nie wybrano rozmiaru doniczki, więc te doniczki nie wejdą do kosztu partii.",
    roughCountIntro: "Było tu około {count}. Policz przeniesione rośliny.",
    uncountedIntro: "Licz rośliny w trakcie przenoszenia.",
    traySizesAria: "Rozmiary skrzynek",
    traySizeHeading: "Rozmiar skrzynki {number}",
    changeTraySizeAria: "Zmień rozmiar skrzynki {number}",
    removeTraySizeAria: "Usuń rozmiar skrzynki {number}",
    finishTraySize: "Zakończ z tym rozmiarem skrzynki",
    addAnotherTraySize: "Dodaj kolejny rozmiar skrzynki",
    maxTraySizesNote: "Naraz można użyć do sześciu rozmiarów skrzynek.",
    plantsCount: {
      one: "{count} roślina",
      few: "{count} rośliny",
      many: "{count} roślin",
      other: "{count} roślin",
    },
    checkCountsBeforeContinue:
      "Sprawdź liczbę roślin w każdym rozmiarze, zanim przejdziesz dalej.",
    allSizesTooMany: "{quantity}, rozmiary skrzynek: {sizes}, o {over} za dużo",
    allSizesNoneLeft:
      "{quantity}, rozmiary skrzynek: {sizes}, nic tu nie zostaje",
    allSizesLeaving:
      "{quantity}, rozmiary skrzynek: {sizes}, zostaje tu {left}",
    allSizesPlain: "{quantity}, rozmiary skrzynek: {sizes}",
    newLabelsNote: {
      one: "Powstanie {count} nowa etykieta, po jednej na każdy rozmiar skrzynki.",
      few: "Powstaną {count} nowe etykiety, po jednej na każdy rozmiar skrzynki.",
      many: "Powstanie {count} nowych etykiet, po jednej na każdy rozmiar skrzynki.",
      other:
        "Powstanie {count} nowych etykiet, po jednej na każdy rozmiar skrzynki.",
    },
    chooseTrayHint:
      "Przy skrzynkach wysiewnych lub multiplatach wybierz „Skrzynka” w polu „Trafi do”.",
    anyLeftQuestion: "Czy coś zostało w skrzynce?",
    noneLeft: "Nic nie zostało",
    leaveUncounted: "Zostaw bez liczenia",
    roughlyHowMany: "Mniej więcej ile",
    missingLeftAnswer:
      "Wybierz jedną z tych odpowiedzi, aby podać, co zostało w skrzynce, a potem jeszcze raz naciśnij „Gotowe”.",
    roughlyHowManyLeft: "Ile mniej więcej zostało?",
    nothingRecordedUntilDone:
      "Nic się nie zapisze, dopóki nie naciśniesz „Gotowe”.",
    sameSizeAsLast: "To ten sam rozmiar co ostatnia skrzynka.",
    staysInPlace: "Te rośliny zostają w tym samym miejscu.",
    changeTraysAria: "Zmień rozmiar lub liczbę skrzynek",
    changePlaceAria: "Zmień miejsce dla tych roślin",
    madeTrayWords: {
      one: "{count} roślina ({trays})",
      few: "{count} rośliny ({trays})",
      many: "{count} roślin ({trays})",
      other: "{count} roślin ({trays})",
    },
    queuedPotOn: "Przesadzono: {plant}, {count}",
    queuedPrickOut: "Przepikowano: {plant}, {count}",
    remainingCounted: {
      one: " {count} nadal jest w {code}.",
      few: " {count} nadal są w {code}.",
      many: " {count} nadal jest w {code}.",
      other: " {count} nadal jest w {code}.",
    },
    remainingRough: {
      one: " Około {count} nadal jest w {code}.",
      few: " Około {count} nadal jest w {code}.",
      many: " Około {count} nadal jest w {code}.",
      other: " Około {count} nadal jest w {code}.",
    },
    remainingSome: " Część nadal jest w {code}.",
    donePotOnMultiStored:
      "Przesadzono: {plant}, {count}, rozmiary skrzynek: {sizes}.{remaining}{countedNote}",
    donePrickOutMultiStored:
      "Przepikowano: {plant}, {count}, rozmiary skrzynek: {sizes}.{remaining}{countedNote}",
    donePotOnSingleStored:
      "Przesadzono: {plant}, {count}.{remaining} Nowa etykieta: {label}.{countedNote}",
    donePrickOutSingleStored:
      "Przepikowano: {plant}, {count}.{remaining} Nowa etykieta: {label}.{countedNote}",
    donePotOnMultiQueued:
      "Przesadzono: {plant}, {count}, rozmiary skrzynek: {sizes}.{remaining} Nowe etykiety będą gotowe po wysłaniu.",
    donePrickOutMultiQueued:
      "Przepikowano: {plant}, {count}, rozmiary skrzynek: {sizes}.{remaining} Nowe etykiety będą gotowe po wysłaniu.",
    donePotOnSingleQueued:
      "Przesadzono: {plant}, {count}.{remaining} Etykieta będzie gotowa po wysłaniu.",
    donePrickOutSingleQueued:
      "Przepikowano: {plant}, {count}.{remaining} Etykieta będzie gotowa po wysłaniu.",
  },
  workDays: {
    datedSuffix: ", data: {day}",
    newLabelPrefix: "Nowa etykieta:",
    itsNewLabelPrefix: "Etykieta będzie",
    theNewLabelsPrefix: "Nowe etykiety",
  },
} as const;
