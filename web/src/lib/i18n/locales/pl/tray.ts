export const tray = {
  stages: {
    Sown: "Wysiano",
    Cuttings: "Sadzonki",
    BoughtIn: "Zakupione",
    Germinated: "Wykiełkowało",
    PrickedOut: "Przepikowano",
    PottedOn: "Przesadzono do doniczek",
    Ready: "Gotowe",
    notRecorded: "Nie zapisano",
  },
  timeAtStage: {
    today: "dzisiaj",
    days: {
      one: "{count} dzień",
      few: "{count} dni",
      many: "{count} dni",
      other: "{count} dni",
    },
  },
  chipTrays: {
    one: "{count} skrzynka",
    few: "{count} skrzynki",
    many: "{count} skrzynek",
    other: "{count} skrzynek",
  },
  purpose: {
    ForSale: {
      label: "Na sprzedaż",
      shortLabel: "Na sprzedaż",
      hint: "Rośliny ze szkółki uprawiane na sprzedaż bezpośrednią lub z fakturą sprzedaży.",
    },
    DisplayOrSeedSaving: {
      label: "Pokazowe / nasiona",
      shortLabel: "Pokazowe / nasiona",
      hint: "Zostają w szkółce na wystawę lub na nasiona. Podlegają kontrolom zdrowia roślin, ale nigdy nie są oznaczane jako gotowe ani sprzedawane.",
    },
    PersonalUse: {
      label: "Użytek własny",
      shortLabel: "Użytek własny",
      hint: "Prywatny ogród lub potrzeby domowe. Wyłączone ze sprzedaży, kosztów i list handlowych.",
    },
  },
  containerKinds: {
    Tray: "Skrzynka",
    PotGroup: "Grupa doniczek",
    BenchLot: "Luźna grupa na stole",
    GardenBed: "Rabata",
  },
  containerKindsPlural: {
    Tray: "skrzynki",
    PotGroup: "grupy doniczek",
    BenchLot: "luźne grupy na stole",
    GardenBed: "rabaty",
  },
  sowing: {
    choices: {
      Counted: "Policzone",
      About: "Około…",
      Grams: "Na wagę",
      Packet: "Torebka",
      Unknown: "Nie wiem",
    },
    packetShares: {
      Whole: "Cała torebka",
      Half: "Połowa",
      Part: "Część",
    },
    aboutSeeds: {
      one: "około {count} nasiona",
      few: "około {count} nasion",
      many: "około {count} nasion",
      other: "około {count} nasion",
    },
    grams: "{amount} g",
    wholePacket: "cała torebka",
    wholePackets: {
      one: "{count} cała torebka",
      few: "{count} całe torebki",
      many: "{count} całych torebek",
      other: "{count} całych torebek",
    },
    halfPacket: "pół torebki",
    partPacket: "część torebki",
    notKnown: "nieznane",
    notKnownCap: "Nieznane",
    amountNotKnown: "ilość nieznana",
    aboutSeedsOf: {
      one: "Około {count} nasiona:",
      few: "Około {count} nasion:",
      many: "Około {count} nasion:",
      other: "Około {count} nasion:",
    },
    gramsOf: "{amount} g:",
    aPacketOf: "Torebka:",
    packetsOf: {
      one: "{count} torebka:",
      few: "{count} torebki:",
      many: "{count} torebek:",
      other: "{count} torebek:",
    },
    halfPacketOf: "Pół torebki:",
    partPacketOf: "Część torebki:",
    someOf: "Trochę:",
    aboutLine: "Około {count}",
  },
  layout: {
    inLayout: "W: {layout}",
    inLayoutCells: "W {layout} komórkach",
    inLayoutLower: "w: {layout}",
    inLayoutCellsLower: "w {layout} komórkach",
    halfSeedTray: "Pół skrzynki wysiewnej",
    halfSeedTrayLower: "pół skrzynki wysiewnej",
    halfModuleTray: "Pół multiplatu {cells}-komórkowego",
    halfModuleTrayLower: "pół multiplatu ({cells} kom.)",
    seedTrays: {
      one: "{amount} skrzynka wysiewna",
      few: "{amount} skrzynki wysiewne",
      many: "{amount} skrzynek wysiewnych",
      other: "{amount} skrzynek wysiewnych",
    },
    moduleTrays: {
      one: "{amount} multiplat ({cells} kom.)",
      few: "{amount} multiplaty ({cells} kom.)",
      many: "{amount} multiplatów ({cells} kom.)",
      other: "{amount} multiplatów ({cells} kom.)",
    },
    cellsUsedIn: {
      one: "wykorzystano {count} komórkę w: {trays}",
      few: "wykorzystano {count} komórki w: {trays}",
      many: "wykorzystano {count} komórek w: {trays}",
      other: "wykorzystano {count} komórek w: {trays}",
    },
    halfATray: "pół skrzynki",
    traysCount: {
      one: "{amount} skrzynka",
      few: "{amount} skrzynki",
      many: "{amount} skrzynek",
      other: "{amount} skrzynek",
    },
    cellsUsedOutOf: {
      one: "Wykorzystano {count} z {capacity} komórek w: {trays}.",
      few: "Wykorzystano {count} z {capacity} komórek w: {trays}.",
      many: "Wykorzystano {count} z {capacity} komórek w: {trays}.",
      other: "Wykorzystano {count} z {capacity} komórek w: {trays}.",
    },
    plantsWontFit:
      "{plants} roślin nie zmieści się w {trays} po {cells} komórek. Dodaj skrzynek lub sprawdź liczbę.",
  },
  lossReasons: {
    FailedToGerminate: "Nie wykiełkowało",
    DampingOff: "Zgorzel siewek",
    Pest: "Szkodnik",
    Disease: "Choroba",
    Frost: "Mróz",
    Other: "Inne",
  },
  outcomes: {
    signedOut: "Zostałeś wylogowany. Zaloguj się ponownie.",
    belowZero: "Nie ma tu aż tylu roślin. Sprawdź liczbę albo policz stan.",
    belowZeroBeforeCount:
      "W tamtym czasie, przed późniejszym liczeniem, w skrzynce nie było tylu roślin. Sprawdź datę i liczbę albo otwórz historię skrzynki, aby sprawdzić wcześniejszą pracę i liczenie.",
    belowZeroBeforeCountCorrect:
      "Nie można zapisać tej zmiany, bo przed późniejszym liczeniem w skrzynce byłoby mniej niż zero roślin. Otwórz historię skrzynki, aby sprawdzić wcześniejszą pracę i liczenie.",
    notInContainer:
      "Tej rośliny nie ma na tej skrzynce. Zacznij jeszcze raz od etykiety.",
    idInUse:
      "Wpis nałożył się na inną zapisywaną akcję. Zapisz go jeszcze raz.",
    soldByInvoice:
      "Sprzedaży nie można tu cofnąć. Anuluj ją fakturą korygującą w Fakturach sprzedaży.",
    beforeStart:
      "Ten dzień wypada przed rozpoczęciem tej skrzynki. Wybierz późniejszą datę.",
    seedOnly:
      "Skrzynka zostałaby wtedy w magazynie lub pudełku z nasionami. Przenieś ją najpierw do szklarni, na stół lub rabatę.",
    onSite:
      "Skrzynka zostałaby bezpośrednio na całym obiekcie, gdzie skrzynki nie mogą stać. Przenieś ją najpierw do szklarni, na stół lub rabatę.",
    notCountedSold:
      "Ta skrzynka nie była jeszcze liczona. Policz ją przed zapisaniem sprzedaży.",
    notCounted:
      "Nikt jeszcze nie policzył tej skrzynki. Otwórz ją ponownie i podaj, ile zabrałeś i ile zostało.",
    nowCountedTransfer:
      "W międzyczasie ktoś policzył tę skrzynkę. Otwórz ją ponownie, aby przenieść z policzonego stanu.",
    nowCounted:
      "W międzyczasie ktoś policzył tę skrzynkę. Otwórz ją ponownie i podaj, ile roślin wypadło.",
    noLongerSown:
      "Ta skrzynka nie jest już w Produkcji na etapie Wysiano. Otwórz ją, aby zobaczyć zapisaną historię.",
    answered:
      "Ktoś już wpisał koszt tej partii, więc Twój wpis nie został zapisany. Właściciel może go zmienić, jeśli jest błędny.",
    suppliesUsed:
      "Cofnij najpierw materiały zużyte w tej partii w Produkcji, zanim cofniesz jej rozpoczęcie.",
    countedSince:
      "Nie można jeszcze tego cofnąć, bo rośliny zostały później policzone. Otwórz skrzynkę, do której trafiły, cofnij to liczenie w jej historii, a potem cofnij to.",
    examinedForPassport:
      "Ta kontrola jest powiązana z paszportem roślin i nie można jej cofnąć.",
    seedStockUnavailable:
      "Ta torebka jest już zużyta lub wyrzucona. Wybierz inną lub sprawdź Magazyn nasion.",
    exceedsRemainingSeed:
      "Ta partia nasion nie ma wystarczającego zapisanego zapasu na ten wysiew. Potwierdź stan albo zapisz wysiew bez pomiaru.",
    plantHealthHold:
      "Te rośliny są objęte blokadą fitosanitarną. Trzymaj je w izolacji i skontaktuj się z APHA przed przenoszeniem, sprzedażą lub zabiegami.",
    notForSaleSold:
      "Partii pokazowych, na nasiona i na użytek własny nie można sprzedać. Zmień najpierw przeznaczenie partii, jeśli chcesz je sprzedawać.",
    notForSaleReady:
      "Partii pokazowych, na nasiona i na użytek własny nie można oznaczyć jako gotowe do sprzedaży.",
    alreadyCorrected: "To już zostało poprawione.",
    storageFailed:
      "To urządzenie nie mogło zapisać pracy. Zostaw ten ekran otwarty i spróbuj ponownie przy połączeniu.",
    storageUncertain:
      "Pamięć tego urządzenia jest pełna, a odpowiedź zaginęła, więc ta praca mogła już zostać zapisana. Sprawdź „Ostatnie” w „Zapisz pracę” lub historię skrzynki albo spróbuj teraz ponownie.",
    serverError:
      "Hortiplanner napotkał problem przy zapisywaniu. Możesz spróbować ponownie.",
    rejected: "Wpis nie został przyjęty. Sprawdź dane i spróbuj ponownie.",
    undoDepends:
      "Nie można tego cofnąć, ponieważ zależy od tego późniejsza praca.",
    undoDependsFirst:
      "Nie można tego cofnąć, bo zależy od tego późniejsza praca. Najpierw cofnij późniejszą pracę.",
    undoBelowZeroBeforeCount:
      "Nie można tego cofnąć, bo przed późniejszym liczeniem w skrzynce byłoby mniej niż zero roślin. Otwórz historię skrzynki, aby sprawdzić wcześniejszą pracę i liczenie.",
    undoCountedHereFirst:
      "Nie można jeszcze tego cofnąć, bo rośliny zostały później policzone. Najpierw cofnij liczenie, a potem to.",
    countedSinceNote:
      " Skrzynkę później policzono, więc pozostaje policzona liczba.",
  },
  hardiness: {
    H1a: "H1a, trzymać powyżej 15°C",
    H1b: "H1b, trzymać powyżej 10°C",
    H1c: "H1c, trzymać powyżej 5°C",
    H2: "H2, wytrzymuje do 1°C",
    H3: "H3, wytrzymuje do -5°C",
    H4: "H4, wytrzymuje do -10°C",
    H5: "H5, wytrzymuje do -15°C",
    H6: "H6, wytrzymuje do -20°C",
    H7: "H7, wytrzymuje poniżej -20°C",
  },
  recent: {
    alreadyGrowingSeed:
      "Dodano rosnące już rośliny, z nasion (data początku nieznana): {quantity} {plant}{where}{inTrays}",
    alreadyGrowingBoughtIn:
      "Dodano rosnące już rośliny (kupione, data początku nieznana): {quantity} {plant}{where}{inTrays}",
    alreadyGrowingCuttings:
      "Dodano rosnące już rośliny, z sadzonek (data początku nieznana): {quantity} {plant}{where}{inTrays}",
    alreadyGrowingOther:
      "Dodano rosnące już rośliny (data początku nieznana): {quantity} {plant}{where}{inTrays}",
    sowedUncounted: "Wysiano {plant}{where}{inTrays}",
    sowedCounted: "Wysiano {quantity} {plant}{where}{inTrays}",
    received: "Przyjęto {quantity} {plant}{where}{inTrays}",
    cuttings: "Pobrano {quantity} sadzonek {plant}{where}{inTrays}",
    lostAll: "Utracono wszystkie {plant} ({reason})",
    lostSome: "Utracono część {plant} ({reason})",
    lostCount: "Utracono {quantity} {plant} ({reason})",
    moved: "Przeniesiono {code}{where}",
    pottedOn: "Przesadzono do doniczek {quantity} {plant}{inTrays}",
    prickedOut: "Przepikowano {quantity} {plant}{inTrays}",
    counted: "Policzono {code}",
    germinated: "{code} wykiełkowało",
    ready: "{code} oznaczone jako gotowe",
    treated: "Wykonano zabieg na {code}: {product}",
    examinedHold: "Założono blokadę fitosanitarną na {code}",
    examinedAphaReported: "Zapisano zgłoszenie do APHA dla {code}",
    examinedReleased: "Zdjęto blokadę fitosanitarną z {code}",
    examinedReleasedMistake:
      "Zakończono blokadę fitosanitarną {code}, zapisaną przez pomyłkę",
    examinedMinor: "Odnotowano drobny problem fitosanitarny na {code}",
    examinedPassport: "Skontrolowano {code} do paszportu roślin",
    examined: "Skontrolowano {code}",
    note: "Notatka na {code}",
    soldTray: "Sprzedano {quantity} {plant} z {code}",
    soldInvoice: "Sprzedano {quantity} {plant} na fakturze",
    creditReturnWithNumber: "Zwrócono {what} po anulowaniu faktury {number}",
    creditReturnGeneric: "Zwrócono {what} po anulowaniu faktury",
    group: {
      treatedWith: {
        one: "Wykonano zabieg na {count} skrzynce: {product}",
        few: "Wykonano zabieg na {count} skrzynkach: {product}",
        many: "Wykonano zabieg na {count} skrzynkach: {product}",
        other: "Wykonano zabieg na {count} skrzynkach: {product}",
      },
      treated: {
        one: "Wykonano zabieg na {count} skrzynce",
        few: "Wykonano zabieg na {count} skrzynkach",
        many: "Wykonano zabieg na {count} skrzynkach",
        other: "Wykonano zabieg na {count} skrzynkach",
      },
      movedTo: {
        one: "Przeniesiono {count} skrzynkę do {place}",
        few: "Przeniesiono {count} skrzynki do {place}",
        many: "Przeniesiono {count} skrzynek do {place}",
        other: "Przeniesiono {count} skrzynek do {place}",
      },
      moved: {
        one: "Przeniesiono {count} skrzynkę",
        few: "Przeniesiono {count} skrzynki",
        many: "Przeniesiono {count} skrzynek",
        other: "Przeniesiono {count} skrzynek",
      },
      ready: {
        one: "Oznaczono jako gotowe do sprzedaży: {count} skrzynka",
        few: "Oznaczono jako gotowe do sprzedaży: {count} skrzynki",
        many: "Oznaczono jako gotowe do sprzedaży: {count} skrzynek",
        other: "Oznaczono jako gotowe do sprzedaży: {count} skrzynek",
      },
      germinated: {
        one: "Zapisano kiełkowanie w {count} skrzynce",
        few: "Zapisano kiełkowanie w {count} skrzynkach",
        many: "Zapisano kiełkowanie w {count} skrzynkach",
        other: "Zapisano kiełkowanie w {count} skrzynkach",
      },
      note: {
        one: "Dodano notatkę do {count} skrzynki",
        few: "Dodano notatkę do {count} skrzynek",
        many: "Dodano notatkę do {count} skrzynek",
        other: "Dodano notatkę do {count} skrzynek",
      },
      lostAll: {
        one: "Zapisano stratę wszystkich roślin w {count} skrzynce",
        few: "Zapisano stratę wszystkich roślin w {count} skrzynkach",
        many: "Zapisano stratę wszystkich roślin w {count} skrzynkach",
        other: "Zapisano stratę wszystkich roślin w {count} skrzynkach",
      },
      other: {
        one: "{count} czynność",
        few: "{count} czynności",
        many: "{count} czynności",
        other: "{count} czynności",
      },
    },
  },
  actions: {
    lost: "Strata",
    move: "Przenieś",
    potOn: "Przesadź do doniczek",
    prickOut: "Pikuj",
    count: "Policz",
    treat: "Zabieg",
    note: "Notatka",
    passports: "Paszporty roślin",
    plantHealth: "Kontrola zdrowia roślin",
    germinated: "Wykiełkowało",
    ready: "Gotowe",
    sold: "Sprzedano",
  },
  when: {
    today: "dzisiaj",
    yesterday: "wczoraj",
    daysAgo: {
      one: "{count} dzień temu",
      few: "{count} dni temu",
      many: "{count} dni temu",
      other: "{count} dni temu",
    },
  },
  history: {
    alreadyGrowingSeed:
      "Dodano już rosnące, z nasion: {quantity} (data początku nieznana)",
    alreadyGrowingBoughtIn:
      "Dodano już rosnące (kupione): {quantity} (data początku nieznana)",
    alreadyGrowingCuttings:
      "Dodano już rosnące, z sadzonek: {quantity} (data początku nieznana)",
    alreadyGrowingOther:
      "Dodano już rosnące: {quantity} (data początku nieznana)",
    sownMeasure: "Wysiano: {measure}",
    sownBare: "Wysiano",
    sownCount: "Wysiano: {quantity}",
    arrived: "Przyjęto: {quantity}",
    cuttingsTaken: "Pobrano sadzonki: {quantity}",
    germinated: "Wykiełkowało",
    prickedOutUncounted: "Przepikowano: {quantity} (reszta niepoliczona)",
    prickedOutHere: "Przepikowano tutaj: {quantity}{into}",
    prickedOut: "Przepikowano: {quantity}",
    pottedOnUncounted: "Przesadzono: {quantity} (reszta niepoliczona)",
    pottedOnHere: "Przesadzono tutaj: {quantity}{into}",
    pottedOn: "Przesadzono: {quantity}",
    intoPot: " do {pot}",
    movedTo: "Przeniesiono do {place}",
    movedToWithInstruction:
      "Przeniesiono do: {place} (polecenie APHA: {instruction})",
    anotherPlace: "inne miejsce",
    lostAll: "wszystkie",
    lostSome: "część",
    lostWithReason: "Strata: {how} ({reason})",
    lostBare: "Strata: {how}",
    treatedWith: "Zabieg: {product}",
    treatedWithInstruction: "Zabieg: {product} (polecenie APHA: {instruction})",
    aProduct: "środek",
    countedNoValue: "Policzono{change}",
    roughCount: "Szacunek: około {counted}{change}",
    countedExact: "Policzono: {counted}{change}",
    asExpected: ", zgodnie z oczekiwaniami",
    note: "Notatka: {text}",
    markedReady: "Oznaczono jako gotowe",
    soldFromTray: "Sprzedano {quantity} z tej skrzynki",
    soldOnInvoice: "Sprzedano {quantity} na fakturze",
    holdRecorded: "Zapisano blokadę fitosanitarną. {findings}",
    holdRecordedBare: "Zapisano blokadę fitosanitarną.",
    reportedToApha: "Zgłoszono do APHA. {findings}",
    reportedToAphaBare: "Zgłoszono do APHA.",
    holdEndedMistake:
      "Zakończono blokadę fitosanitarną, zapisaną przez pomyłkę. {findings}",
    holdEndedMistakeBare:
      "Zakończono blokadę fitosanitarną, zapisaną przez pomyłkę.",
    holdReleased: "Zdjęto blokadę fitosanitarną. {findings}",
    holdReleasedBare: "Zdjęto blokadę fitosanitarną.",
    examinedPassport: "Kontrola do paszportu roślin: {findings}",
    noPestsSeen: "nie stwierdzono szkodników ani chorób",
    examinedWithFindings: "Kontrola: {findings}",
    examinedBare: "Skontrolowano",
  },
  presets: {
    half: "Połowa ({count})",
    all: "Wszystkie ({count})",
  },
  view: {
    checkFailedGeneric:
      "Nie udało się sprawdzić tej skrzynki. Spróbuj ponownie za chwilę.",
    checkFailed:
      "Nie udało się sprawdzić: {label}. Spróbuj ponownie za chwilę.",
    opening: "Otwieranie: {label}…",
    trayCrumb: "Skrzynka {code}",
    previousPlant: "Poprzednia roślina",
    tabOverview: "Przegląd",
    tabPlant: "O tej roślinie",
    tabPlantShort: "Roślina",
    tabEdit: "Edytuj partię",
    tabCosting: "Koszty i wpływy",
    tabCostsShort: "Koszty",
    tabAddCost: "Ile to kosztowało?",
    tabHistory: "Historia",
    tabHistoryCount: "Historia ({count})",
    backToPlant: "Wróć do rośliny",
    backToTray: "Wróć do skrzynki",
    forTime: "{time}",
    chooseBatchAria: "Wybierz partię na tej skrzynce",
    traySectionsAria: "Sekcje skrzynki",
    whatsHappened: "Co się wydarzyło",
    historyLoadFailed:
      "Nie udało się wczytać historii tej skrzynki. Spróbuj ponownie za chwilę.",
    recentActivityLoadFailed:
      "Nie udało się wczytać ostatnich działań w tej skrzynce. Spróbuj ponownie za chwilę.",
    undoneTag: "cofnięto",
    offlineNotice:
      "Brak połączenia. Widzisz skrzynkę w ostatnim stanie zapisanym na tym urządzeniu.",
    fromDeviceServer:
      "Hortiplanner nie mógł wczytać tej skrzynki, więc widać ostatnią kopię zapisaną na tym urządzeniu.",
    waitingNotice: {
      one: "{count} wpis dla tej skrzynki wciąż czeka na wysłanie, więc podana liczba może go jeszcze nie uwzględniać.",
      few: "{count} wpisy dla tej skrzynki wciąż czekają na wysłanie, więc podana liczba może ich jeszcze nie uwzględniać.",
      many: "{count} wpisów dla tej skrzynki wciąż czeka na wysłanie, więc podana liczba może ich jeszcze nie uwzględniać.",
      other:
        "{count} wpisów dla tej skrzynki wciąż czeka na wysłanie, więc podana liczba może ich jeszcze nie uwzględniać.",
    },
    failedNotice: {
      one: "Nie udało się potwierdzić {count} wpisu dla tej skrzynki i trzeba go sprawdzić w „Zapisz pracę”, więc podana liczba może go nie uwzględniać.",
      few: "Nie udało się potwierdzić {count} wpisów dla tej skrzynki i trzeba je sprawdzić w „Zapisz pracę”, więc podana liczba może ich nie uwzględniać.",
      many: "Nie udało się potwierdzić {count} wpisów dla tej skrzynki i trzeba je sprawdzić w „Zapisz pracę”, więc podana liczba może ich nie uwzględniać.",
      other:
        "Nie udało się potwierdzić {count} wpisów dla tej skrzynki i trzeba je sprawdzić w „Zapisz pracę”, więc podana liczba może ich nie uwzględniać.",
    },
    holdNotice:
      "Te rośliny są objęte blokadą fitosanitarną. Trzymaj je w izolacji i skontaktuj się z APHA przed przenoszeniem, sprzedażą lub zabiegami.",
    holdBannerOrigin:
      "Zablokowano z powodu podejrzenia problemu: {code}. Trzymaj te rośliny w izolacji i nie przenoś ich, nie sprzedawaj ani nie wykonuj zabiegów bez polecenia APHA.",
    holdBanner:
      "Te rośliny są objęte blokadą fitosanitarną. Trzymaj je w izolacji i przed przeniesieniem, sprzedażą lub zabiegiem wykonaj kroki w sekcji Zdrowie roślin.",
    openPlantHealth: "Otwórz Zdrowie roślin",
    healthLoadFailed:
      "Nie udało się sprawdzić blokad fitosanitarnych. Nadal możesz zapisywać pracę albo spróbować ponownie.",
    missingPassportBanner:
      "Kupione rośliny w tej skrzynce nie mają jeszcze zapisanego paszportu roślin od dostawcy.",
    openPlantPassports: "Otwórz Paszporty roślin",
    aboutQuantity: "około {count}",
    batchCode: "Partia {code}",
    originallySown: "Pierwotnie wysiano: {measure}",
    emptyTray: "Ta skrzynka jest pusta.",
    recordingFor: "Zapisywanie na dzień {day}",
    whenDoneLabel: "Kiedy wykonano tę pracę?",
    recordingForHint:
      "Wszystko zapisane na tej skrzynce otrzyma tę datę przez najbliższe pół godziny albo do zmiany z powrotem na dzisiaj.",
    likelyNextStep: "Kolejny prawdopodobny krok",
    hideMoreActions: "Ukryj więcej akcji",
    moreActionsCount: "Więcej akcji ({count})",
    growAndMove: "Uprawa i przenoszenie",
    careAndRecords: "Pielęgnacja i ewidencja",
    traceBatch: "Prześledź tę partię",
    printLabel: "Drukuj etykietę",
    costMissingPlants: "Nikt jeszcze nie wpisał kosztu roślin tej partii.",
    costMissingSeed: "Nikt jeszcze nie wpisał kosztu nasion tej partii.",
    addWhatItCost: "Dodaj koszt",
    recentActivity: "Ostatnia aktywność",
    seeAllCount: "Zobacz wszystko ({count})",
    siteScanError: "{name} to cały obiekt. Zeskanuj stół lub rabatę w środku.",
    alreadyOnPlace: "{code} już stoi w: {place}.",
    notFound: "Żadna skrzynka ani doniczka nie ma etykiety {label}.",
    movedToDone: "Przeniesiono {code} do {place}",
    germinatedDone: "{code} wykiełkowało",
    readyDone: "{code} oznaczone jako gotowe",
    undoHistoryConfirm:
      "Cofnąć „{description}”? Wpis pozostanie w historii jako cofnięty.",
    undoDescription: "Cofnij: {entry}",
    undoQueued: "Cofnięto, na razie zapisane na tym urządzeniu.",
  },
  stepper: {
    howMany: "Ile",
    invalidRange: "Wpisz liczbę całkowitą od {min} do {max}.",
    typeInstead: "Wpisz liczbę ręcznie",
  },
  batchChoice: {
    whichPlants: "Które rośliny?",
  },
  germinate: {
    title: "Wykiełkowało",
    prompt:
      "Ile wzeszło? Policz je albo podaj najlepszy szacunek. Ta liczba będzie stanem skrzynki do czasu policzenia.",
    useGuess:
      "Użyj około {estimate}: wcześniejsze wysiewy dawały {perGram} na gram",
    roughCheckbox:
      "To tylko przybliżony szacunek. Zapytaj o liczbę przy pikowaniu",
    saveNumber: "Zapisz tę liczbę",
    notSureYet: "Jeszcze nie wiem",
    doneWithCount: "{code} wykiełkowało: {count} szt. {plant}",
    doneWithRoughCount: "{code} wykiełkowało: około {count} szt. {plant}",
    doneWithoutCount: "{code} wykiełkowało",
  },
  lose: {
    title: "Strata",
    uncountedPrompt:
      "Nikt jeszcze ich nie policzył. Przepadły wszystkie czy część?",
    allOfThem: "Wszystkie",
    someOfThem: "Część",
    chooseAllOrSome: "Wybierz wszystkie lub część, a potem przyczynę.",
    howMany: "Ile roślin stracono?",
    howManyLabel: "Ile roślin stracono",
    overMax:
      "Tutaj jest tylko {max}. Wpisz liczbę od 1 do {max} albo policz skrzynkę.",
    why: "Wybierz powód. Strata zapisze się od razu.",
    plantHealthHint:
      "Jeśli szkodnik lub choroba wygląda nietypowo albo może wymagać zgłoszenia do APHA, zapisz to w sekcji Zdrowie roślin, żeby zablokować rośliny i powiadomić właściciela.",
    openPlantHealthInstead: "Otwórz zamiast tego Zdrowie roślin",
    doneAll: "Utracono wszystkie {plant} ({reason}).{note}",
    doneSome: "Utracono część {plant} ({reason}).{note}",
    doneCount: "Utracono {count} {plant} ({reason}).{note}",
  },
  move: {
    title: "Przenieś",
    confirmInspectorFirst:
      "Potwierdź polecenie inspektora APHA: kto je wydał, kiedy i co trzeba zrobić.",
    holdLead: "Blokada fitosanitarna:",
    holdNotice:
      "{lead} przenoś zablokowane rośliny tylko na polecenie inspektora APHA, na przykład do strefy izolacji.",
    inspectorOrderedCheckbox:
      "Inspektor zdrowia roślin polecił nam przenieść te rośliny.",
    inspectorNameLabel: "Nazwisko inspektora",
    inspectorNamePlaceholder: "np. inspektor Jones",
    inspectorDateLabel: "Data polecenia",
    inspectorNoteLabel: "Treść polecenia",
    inspectorNotePlaceholder: "np. przenieść do nawy izolacyjnej",
    scanLabel: "Zeskanuj etykietę miejsca",
    placeCodePlaceholder: "Kod miejsca",
    moveHereButton: "Przenieś tutaj",
    placesLoadFailed:
      "Nie udało się wczytać miejsc. Spróbuj ponownie za chwilę.",
    placesFromDevice:
      "Nie udało się odświeżyć miejsc, więc widać te ostatnio zapisane na tym urządzeniu.",
    inspectorPendingHint:
      "Zaznacz pole powyżej i wpisz nazwisko inspektora, datę i polecenie, zanim przeniesiesz te rośliny.",
    useCamera: "Użyj aparatu",
    orChoose: "Lub wybierz:",
    notAPlace: "To nie jest etykieta miejsca.",
    done: "Przeniesiono {code} do {place}",
  },
  moveMany: {
    heading: "Przenieś skrzynki",
    placesLoadFailed:
      "Nie udało się wczytać miejsc. Spróbuj ponownie za chwilę.",
    loadingPlaces: "Wczytywanie miejsc…",
    noPlacesOwner:
      "Nie masz jeszcze miejsc na skrzynki. Najpierw dodaj w Miejscach szklarnię, stół lub rabatę, a potem wróć, aby przenieść skrzynki.",
    noPlacesStaff:
      "Nie ma jeszcze miejsc na skrzynki. Poproś właściciela, aby najpierw dodał w Miejscach szklarnię, stół lub rabatę.",
    fromDeviceNotice:
      "Nie można połączyć się z Hortiplannerem, więc widać miejsca zapisane na tym urządzeniu.",
    goingTo: "Docelowo",
    choosePlaceholder: "Wybierz lub zeskanuj etykietę miejsca…",
    scanEachTray: "Zeskanuj każdą skrzynkę przenoszoną do: {place}",
    scanPlaceOrTray: "Zeskanuj etykietę miejsca lub skrzynki",
    trayOrPlacePlaceholder: "Kod skrzynki lub miejsca",
    scanLabel: "Zeskanuj etykietę",
    moveIt: "Przenieś",
    choosePlaceFirst: "Najpierw wybierz lub zeskanuj miejsce docelowe.",
    couldntCheck:
      "Nie udało się sprawdzić: {label}. Spróbuj ponownie za chwilę.",
    noTrayLabel:
      "Nie ma skrzynki z kodem {code}. Kod jest na etykiecie i wygląda jak C000015.",
    alreadyAt: "{code} już stoi w: {place}.",
    movedToSummary: {
      one: "Przeniesiono {count} skrzynkę do {place}",
      few: "Przeniesiono {count} skrzynki do {place}",
      many: "Przeniesiono {count} skrzynek do {place}",
      other: "Przeniesiono {count} skrzynek do {place}",
    },
    movedSummary: {
      one: "Przeniesiono {count} skrzynkę",
      few: "Przeniesiono {count} skrzynki",
      many: "Przeniesiono {count} skrzynek",
      other: "Przeniesiono {count} skrzynek",
    },
    movedCountToSentence: {
      one: "Przeniesiono {count} skrzynkę do: {place}.",
      few: "Przeniesiono {count} skrzynki do: {place}.",
      many: "Przeniesiono {count} skrzynek do: {place}.",
      other: "Przeniesiono {count} skrzynek do: {place}.",
    },
    movedCountSentence: {
      one: "Przeniesiono {count} skrzynkę.",
      few: "Przeniesiono {count} skrzynki.",
      many: "Przeniesiono {count} skrzynek.",
      other: "Przeniesiono {count} skrzynek.",
    },
    queuedItem: "Do: {place} · na razie zapisano na urządzeniu",
    movedItem: "Przeniesiono do {place}",
    undoDescription: "Cofanie przeniesienia {code} do: {place}",
    undidMove: "Cofnięto przeniesienie {code} do {place}.",
    finishedMoving: "Zakończ przenoszenie",
  },
  count: {
    title: "Policz",
    uncountedMeasured:
      "Wysiano {measure} i nikt jeszcze nie policzył wschodów. Ile jest ich teraz?",
    uncountedUnknown: "Nikt ich jeszcze nie policzył. Ile jest ich teraz?",
    howMany: "Ile ich jest?",
    enterHowManyHint:
      "Wpisz liczbę. Jeśli nic nie wzeszło, użyj Strata i „Wszystkie”.",
    done: "Policzono: {count} {plant}",
  },
  note: {
    title: "Notatka",
    fieldLabel: "Notatka",
    privacyHint:
      "Notatki są przechowywane na stałe. Nie wpisuj czyichś imion ani danych kontaktowych.",
    done: "Dodano notatkę do {code}",
  },
  treat: {
    title: "Zabieg",
    onlyBeforeHoldError:
      "Można tu zapisać tylko zabiegi wykonane przed rozpoczęciem blokady fitosanitarnej.",
    onlyBeforeHoldStatus:
      "Można tu zapisać tylko zabiegi wykonane przed rozpoczęciem blokady fitosanitarnej.",
    confirmInspectorError:
      "Potwierdź polecenie inspektora APHA albo zmień datę, aby zapisać zabieg sprzed blokady.",
    staffHoldNotice:
      "{lead} można tu dodać tylko zabiegi wykonane przed jej rozpoczęciem. Poproś właściciela o zapisanie zabiegu nakazanego przez inspektora APHA.",
    whenAppliedLabel: "Kiedy wykonano ten zabieg?",
    heldOnStartDay:
      "Ta skrzynka trafiła pod blokadę fitosanitarną w dniu założenia, więc nie można zapisać wcześniejszego zabiegu.",
    datedBeforeHoldOk:
      "Ten zabieg ma datę sprzed blokady fitosanitarnej, więc można go zapisać normalnie.",
    ownerHoldNotice:
      "{lead} wykonuj zabiegi na zablokowanych roślinach tylko na polecenie inspektora APHA. Aby wpisać zabieg sprzed blokady, zmień datę poniżej.",
    inspectorOrderedCheckbox:
      "Inspektor zdrowia roślin polecił nam wykonać ten zabieg.",
    inspectorNotePlaceholder: "np. oprysk na wezwanie APHA",
    inspectorPendingHint:
      "Zaznacz pole powyżej i wpisz nazwisko inspektora, datę i polecenie, zanim zapiszesz ten zabieg.",
    productLabel: "Środek",
    productsUsedAria: "Wcześniej używane środki",
    mappNumberLabel: "Numer MAPP (opcjonalnie)",
    mappNumberPlaceholder: "np. MAPP 19999",
    doseLabel: "Dawka",
    dosesUsedAria: "Wcześniej używane dawki",
    areaLabel: "Powierzchnia objęta zabiegiem",
    plantsRecordedAutomatically:
      "Rośliny w tej skrzynce zapisują się automatycznie.",
    areasUsedAria: "Wcześniej wpisane powierzchnie",
    done: "Wykonano zabieg na {code}: {product}",
  },
  sell: {
    title: "Sprzedano",
    noneForSale:
      "Żadna partia w tym pojemniku nie jest przeznaczona na sprzedaż.",
    notCountedPrompt:
      "Ta skrzynka nie była jeszcze liczona. Policz ją przed zapisaniem sprzedaży.",
    countThisTray: "Policz tę skrzynkę",
    howManySold: "Ile sztuk sprzedano z tej skrzynki?",
    priceEachLabel: "Cena za sztukę (£)",
    priceProblem: "Wpisz cenę w funtach i pensach, np. 4.50.",
    noPotSizeHelp:
      "Ta skrzynka nie ma rozmiaru doniczki, więc nie ma ceny z katalogu roślin. Wpisz cenę za sztukę albo zostaw puste, jeśli nie wiesz.",
    offlinePriceHelp:
      "Nie udało się teraz wczytać listy roślin. Wpisz, za ile sprzedano każdą, albo zostaw puste, jeśli nie wiesz.",
    noListedPriceHelp:
      "Na liście roślin nie ma ceny dla tego rozmiaru doniczki. Wpisz cenę za sztukę albo zostaw puste, jeśli nie wiesz.",
    listedPriceHelp:
      "To cena z katalogu dla {potSize}. Zmień ją, jeśli sprzedano po innej cenie.",
    whoBoughtLegend: "Kto je kupił?",
    buyerGarden: "Ktoś, kto kupuje osobiście do własnego ogrodu",
    buyerBusiness: "Firma albo zamówienie przez internet, telefon lub list",
    businessPassportNote:
      "Rośliny sprzedawane firmie ogrodniczej, ogrodnikowi, sklepowi, gminie lub organizacji charytatywnej albo zamówione przez internet, telefonicznie lub listownie potrzebują przed wydaniem brytyjskiego paszportu roślin, nawet jeśli dostarczasz je osobiście.",
    ownerMoneyNote:
      "To zdejmuje rośliny ze stanu skrzynki. Dzienny utarg z kasy nadal wpisuje się w Finansach.",
    continueToPassportButton: "Dalej do paszportu roślin",
    recordSaleButton: "Zapisz sprzedaż",
    waitingDescription: "Sprzedano {what} z {code}",
    done: "Zapisano sprzedaż: {what}.{note}",
  },
  plantHealth: {
    title: "Kontrola zdrowia roślin",
    theOwner: "właściciel",
    callSheetTray: "Skrzynka: {tray}",
    callSheetPlants: "Rośliny: {plants}",
    callSheetEmpty: "Pusta",
    callSheetFindings: "Co zauważono: {findings}",
    callSheetRelated: "Powiązane zablokowane skrzynki: {trays}",
    callSheetOnward: "Rośliny już wysłane do: {recipients}",
    callSheetRecipientItem: "{recipient} ({quantity}, {day}, {reference})",
    aphaWhoRequired: "Podaj, kto kontaktował się z APHA.",
    aphaSaved:
      "Dane zgłoszenia do APHA są zapisane. Blokada obowiązuje do czasu zdjęcia.",
    aphaAlreadySaved:
      "To zgłoszenie było już zapisane, bez ostatnich zmian. Aby je dodać, zapisz kolejną aktualizację.",
    aphaHoldChanged:
      "Blokada tej skrzynki się zmieniła. Wróć i sprawdź skrzynkę, zanim zapiszesz rozmowę z APHA.",
    aphaSaveFailed:
      "Nie udało się zapisać zgłoszenia do APHA. Sprawdź datę i osobę, która dzwoniła.",
    mistakeFindingsRequired:
      "Wyjaśnij, dlaczego tę blokadę zapisano przez pomyłkę.",
    holdStepsHeading: "Kroki blokady fitosanitarnej",
    heldBecauseOrigin:
      "Ta skrzynka jest zablokowana z powodu podejrzenia problemu zapisanego przy {code}.",
    openTrayButton: "Otwórz {code}",
    step1Heading: "1. Trzymaj te rośliny osobno",
    step1Body:
      "Trzymaj rośliny w izolacji. Nie przenoś ich, nie sprzedawaj, nie przesadzaj ani nie wykonuj zabiegów, chyba że poleci to inspektor APHA.",
    whatWasSeenLabel: "Co zauważono:",
    relatedTraysHeading: "Skrzynki zablokowane razem ({count}):",
    holdStartedHere: " (blokada zaczęła się tutaj)",
    alreadySentHeading: "Już wysłane klientom z tych partii:",
    onwardRecipientLine: {
      one: "{day} · {recipient} · {count} roślina ({reference})",
      few: "{day} · {recipient} · {count} rośliny ({reference})",
      many: "{day} · {recipient} · {count} roślin ({reference})",
      other: "{day} · {recipient} · {count} roślin ({reference})",
    },
    billedTo: "Fakturę wystawiono na: {name}.",
    step2Heading: "2. Musi o tym wiedzieć {owner}",
    step2OwnerBody:
      "Zadbaj, aby wszyscy pracujący w szkółce wiedzieli, że te skrzynki są zablokowane i nie wolno ich przenosić, przesadzać, sprzedawać ani wykonywać na nich zabiegów.",
    step2StaffBody:
      "Od razu musi o tym wiedzieć {owner}, żeby sprawdzić rośliny, zadzwonić do APHA i wykonać polecenia inspektora.",
    step3Heading: "3. Zgłoś do APHA",
    step3Body:
      "Od razu zadzwoń do działu zdrowia roślin APHA pod numer {phone} (Anglia i Walia), jeśli podejrzewasz szkodnika lub chorobę podlegające obowiązkowi zgłoszenia.",
    aphaGuidanceShort: "Wskazówki APHA dotyczące zgłaszania",
    callNotesCopied: "Skopiowano notatki do rozmowy",
    copyCallNotes: "Kopiuj notatki do rozmowy",
    printButton: "Drukuj",
    aphaReportedLead: "Zgłoszono do APHA",
    aphaReported: "{lead}: {day}, {by}.",
    aphaReportedWithRef: "{lead}: {day}, {by}. Numer sprawy: {reference}.",
    noAphaReportYet:
      "Nie zapisano jeszcze rozmowy z APHA w sprawie tej blokady.",
    recordAnotherAphaUpdate: "Zapisz kolejną wiadomość od APHA",
    recordAphaContacted: "Zapisz kontakt z APHA",
    aphaFormHeading: "Zapisz zgłoszenie do APHA",
    aphaWhoLabel: "Kto kontaktował się z APHA",
    aphaWhoPlaceholder: "np. Sam Fielding",
    aphaDateLabel: "Data zgłoszenia",
    aphaReferenceLabel: "Numer sprawy w APHA (opcjonalnie)",
    aphaReferencePlaceholder: "Numer sprawy lub rozmowy",
    aphaNotesLabel: "Co powiedziała APHA (opcjonalnie)",
    saveAphaReportButton: "Zapisz zgłoszenie do APHA",
    step4Heading: "4. Co powiedział inspektor",
    step4OwnerOrigin:
      "Użyj formularza poniżej, gdy inspektor zdejmie blokadę, albo aby zaznaczyć, że zapisano ją przez pomyłkę. Jeśli w czasie blokady inspektor poleci przenieść te rośliny lub wykonać na nich zabieg, otwórz „Przenieś” lub „Zabieg” dla tej skrzynki.",
    step4FromOrigin:
      "Tylko właściciel może zdjąć tę blokadę, z poziomu {code}.",
    step4Staff:
      "Tylko {owner} może zakończyć tę blokadę, gdy APHA zwolni rośliny albo potwierdzi pomyłkę.",
    whatFoundLegend: "Jaki jest wynik kontroli?",
    clearOption: "Nie stwierdziłem zagrożeń fitosanitarnych.",
    minorOption:
      "Stwierdziłem drobny problem, np. mszyce lub mączniaka, niewymagający zgłoszenia.",
    suspectedOption: "Podejrzewam agrofaga lub chorobę wymagającą zgłoszenia.",
    releasedOption: "Inspektor fitosanitarny zdjął blokadę.",
    mistakeOption: "Tę blokadę zapisano przez pomyłkę (fałszywy alarm).",
    suspectedGuidance:
      "Trzymaj rośliny w izolacji. Nie przenoś ich, nie sprzedawaj ani nie rób zabiegów bez instrukcji APHA. Od razu zgłoś APHA to, co widać, pod numerem 0300 1000 313.",
    suspectedNoticeStaff:
      "Trzymaj rośliny w izolacji. Nie przenoś ich, nie sprzedawaj ani nie wykonuj zabiegów. Od razu musi o tym wiedzieć {owner}, żeby sprawdzić rośliny i zgłosić je do APHA pod numerem 0300 1000 313.",
    mistakeCaution:
      "Użyj tego tylko wtedy, gdy blokadę założono przez pomyłkę, na przykład na złą skrzynkę albo przy wyraźnym uszkodzeniu od mrozu lub wiatru. Twoje wyjaśnienie zostaje na stałe w rejestrze fitosanitarnym.",
    aphaGuidanceLink: "Przejdź do wytycznych zgłaszania APHA",
    holdStaysNotice:
      "Blokada pozostaje aktywna, dopóki inspektor jej nie zniesie, a właściciel nie zapisze zwolnienia.",
    mistakeLabel: "Dlaczego tę blokadę zapisano przez pomyłkę?",
    clearedPrompt: "Kto zdjął blokadę i co przekazał?",
    sawPrompt: "Co widać?",
    saveHold: "Zapisz i załóż blokadę na rośliny",
    submitMistake: "Zakończ blokadę zapisaną przez pomyłkę",
    saveClearance: "Zapisz zwolnienie",
    saveExamination: "Zapisz kontrolę",
    findingsRequired: "Opisz, co stwierdziłeś lub kto zdjął blokadę.",
    savedSuspected:
      "Badanie jest zapisane, a rośliny są zablokowane. Zgłoś to APHA pod numerem 0300 1000 313.",
    savedSuspectedStaff:
      "Kontrola jest zapisana, a rośliny są zablokowane. Od razu musi o tym wiedzieć {owner}.",
    savedMinor: "Kontrola i zauważony problem zostały zapisane.",
    savedMistake:
      "Blokada zapisana przez pomyłkę została zakończona. Powód zostaje w rejestrze fitosanitarnym.",
    savedReleased:
      "Zgoda jest zapisana, a blokada tej skrzynki się zakończyła.",
    savedClear: "Kontrola została zapisana.",
    holdChanged:
      "Status blokady tej skrzynki uległ zmianie. Cofnij się i sprawdź ostatnią kontrolę przed zdjęciem blokady.",
    saveFailed:
      "Nie udało się zapisać badania. Sprawdź notatki i spróbuj ponownie.",
    offline:
      "Brak połączenia. Zostaw tę stronę otwartą i spróbuj ponownie, gdy będzie zasięg.",
  },
  passportCard: {
    missing: "brak",
    botanicalName: "Nazwa botaniczna",
    traceabilityCode: "Kod identyfikacyjny",
    origin: "Pochodzenie",
    legend:
      "A to nazwa botaniczna, B to nasz numer rejestracji, C to nasz kod partii, a D to kraj, w którym uprawiano rośliny. E zostaje puste.",
  },
  production: {
    heading: "Skrzynki i praca zbiorcza",
    treatmentHeading: "Zapisz zabieg",
    loadingTrays: "Wczytywanie skrzynek i pracy zbiorczej…",
    loadFailed:
      "Nie udało się wczytać tego, co rośnie. Spróbuj ponownie za chwilę.",
    backToProduction: "Wróć do Produkcji",
    backToRecordWork: "Wróć do Zapisz pracę",
    backToPlace: "Wróć do: {place}",
    thePlace: "miejsce",
    startNewBatch: "Rozpocznij nową partię",
    stopChoosing: "Zakończ wybieranie",
    chooseSeveral: "Wybierz kilka",
    chooseAllShown: "Zaznacz wszystkie {count} widoczne",
    undoWorkOn: "Cofnij pracę przy {code}",
    undidBulkAll: {
      one: "Cofnięto tę pracę w {count} skrzynce.",
      few: "Cofnięto tę pracę we wszystkich {count} skrzynkach.",
      many: "Cofnięto tę pracę we wszystkich {count} skrzynkach.",
      other: "Cofnięto tę pracę we wszystkich {count} skrzynkach.",
    },
    someCouldntUndo: "Części z nich nie udało się cofnąć.",
    undoLeftSummary: {
      one: "{reason} Została do cofnięcia {count} skrzynka.",
      few: "{reason} Zostały do cofnięcia {count} skrzynki.",
      many: "{reason} Zostało do cofnięcia {count} skrzynek.",
      other: "{reason} Zostało do cofnięcia {count} skrzynek.",
    },
    undidBulkPartial: {
      one: "Cofnięto tę pracę w {count} skrzynce.",
      few: "Cofnięto tę pracę w {count} skrzynkach.",
      many: "Cofnięto tę pracę w {count} skrzynkach.",
      other: "Cofnięto tę pracę w {count} skrzynkach.",
    },
    undoBulkButton: {
      one: "Cofnij",
      few: "Cofnij we wszystkich {count} skrzynkach",
      many: "Cofnij we wszystkich {count} skrzynkach",
      other: "Cofnij we wszystkich {count} skrzynkach",
    },
    placesLoadProblem:
      "Nie udało się wczytać miejsc, więc widok dla wybranego miejsca może być niepełny. Spróbuj ponownie.",
    unavailablePlace:
      "To miejsce nie jest już używane, więc pokazano wszystkie miejsca.",
    treatmentHint:
      "Zeskanuj etykietę skrzynki lub stołu, wybierz stół poniżej albo zaznacz skrzynki z listy, a potem podaj, czego użyto.",
    treatmentScanLabel: "Zeskanuj etykietę skrzynki lub stołu",
    treatmentScanPlaceholder: "Kod skrzynki lub miejsca",
    treatmentScanAdd: "Dodaj do wyboru",
    treatmentByPlaceHeading: "Albo wybierz według stołu lub miejsca",
    treatmentPlaceChip: "{place} ({count})",
    treatmentShowAllPlaces: "Pokaż wszystkie miejsca ({count})",
    treatmentShowFewerPlaces: "Pokaż mniej miejsc",
    treatmentAddedTray: "Dodano {code}.",
    treatmentTrayAlreadyChosen: "{code} jest już na liście wyboru.",
    treatmentTrayNotFound: "Żadna aktywna skrzynka nie ma etykiety {code}.",
    treatmentAddedPlace: {
      one: "Dodano 1 skrzynkę w miejscu {place}.",
      few: "Dodano {count} skrzynki w miejscu {place}.",
      many: "Dodano {count} skrzynek w miejscu {place}.",
      other: "Dodano {count} skrzynek w miejscu {place}.",
    },
    treatmentPlaceAlreadyChosen: {
      one: "Skrzynka w miejscu {place} jest już wybrana.",
      few: "Wszystkie {count} skrzynki w miejscu {place} są już wybrane.",
      many: "Wszystkie {count} skrzynek w miejscu {place} jest już wybranych.",
      other: "Wszystkie {count} skrzynek w miejscu {place} jest już wybranych.",
    },
    treatmentPlaceEmpty: "W miejscu {place} nie ma aktywnych skrzynek.",
    treatmentPlaceNotFound: "Żadne miejsce nie ma etykiety {code}.",
    choosingHint:
      "Dotknij lub kliknij skrzynki, aby je zaznaczyć, a następnie wybierz poniżej wspólną akcję.",
    findTrayLabel: "Znajdź skrzynkę",
    findTrayPlaceholder: "Roślina, etykieta…",
    orderTraysLabel: "Sortuj skrzynki",
    sortOldest: "Najdłużej na etapie",
    sortNewest: "Najkrócej na etapie",
    sortPlant: "Roślina od A do Z",
    sortMost: "Najwięcej roślin",
    traysNoun: "skrzynki",
    stageGroupAria: "Etap",
    allStages: "Wszystkie",
    findLabel: "Szukaj",
    findPlaceholder: "Roślina, etykieta…",
    placeLabel: "Miejsce",
    allPlaces: "Wszystkie miejsca",
    here: "Tutaj",
    supplierLabel: "Dostawca",
    allSuppliers: "Każdy dostawca",
    purposeLabel: "Przeznaczenie",
    allPurposes: "Każdy cel",
    emptyNothingGrowing:
      "Nic jeszcze nie rośnie. Rozpocznij nową partię, aby zobaczyć ją tutaj.",
    emptyNoMatch: "Nic nie pasuje.",
    tableCaption: "Wszystko w uprawie",
    columns: {
      label: "Etykieta",
      plant: "Roślina",
      plants: "Rośliny",
      stage: "Etap",
      purpose: "Przeznaczenie",
      days: "Dni",
      place: "Miejsce",
      pot: "Doniczka",
      supplier: "Dostawca",
    },
  },
  photos: {
    kinds: {
      Growing: "Rośliny",
      Packet: "Torebka nasion",
      Label: "Etykieta",
      Packaging: "Opakowanie",
    },
    day: "Dzień {day}",
    photoFallback: "Zdjęcie",
    thisBatch: "ta partia",
    loadFailed: "Nie udało się wczytać zdjęć tej partii.",
    signedOutSave:
      "Nastąpiło wylogowanie. Zaloguj się ponownie, aby jeszcze raz zapisać to zdjęcie.",
    smallerFile: "Wybierz mniejsze zdjęcie JPEG, PNG lub WebP.",
    saveOfflineKeepOpen:
      "Nie udało się zapisać zdjęcia. Zostaw Hortiplanner otwarty i spróbuj ponownie, gdy będzie zasięg.",
    saveRetry: "Nie udało się zapisać zdjęcia. Spróbuj ponownie.",
    readFailed:
      "Nie udało się odczytać zdjęcia. Zrób je jeszcze raz albo wybierz zdjęcie JPEG, PNG lub WebP.",
    discardPhoto: "Odrzuć zdjęcie",
    stripAria: "Zdjęcia tej partii",
    dialogAria: "Zdjęcie",
    addLegend: "Dodaj zdjęcie",
    saving: "Zapisywanie zdjęcia…",
    saveFailed: "Nie udało się zapisać tego zdjęcia.",
    saveOffline: "Nie udało się zapisać tego zdjęcia. Sprawdź połączenie.",
    removeConfirm: "Usunąć to zdjęcie? Nie będzie można go przywrócić.",
    removeButton: "Usuń to zdjęcie",
    removeFailed: "Nie udało się usunąć tego zdjęcia.",
    removeOffline: "Nie udało się usunąć tego zdjęcia. Sprawdź połączenie.",
    pending: {
      Growing: "To zdjęcie roślin nie jest jeszcze zapisane.",
      Packet: "To zdjęcie torebki nasion nie jest jeszcze zapisane.",
      Label: "To zdjęcie etykiety nie jest jeszcze zapisane.",
      Packaging: "To zdjęcie opakowania nie jest jeszcze zapisane.",
    },
  },
} as const;
