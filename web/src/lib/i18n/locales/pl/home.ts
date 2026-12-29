export const home = {
  greeting: "Cześć, {name}",
  screenTitles: {
    home: "Zapisz pracę",
    container: "Skrzynka",
    start: "Nowa partia",
    healthCheck: "Kontrola zdrowia roślin",
    camera: "Skanuj",
    settings: "Ustawienia",
    production: "Skrzynki i praca zbiorcza",
    place: "Miejsce",
    moveMany: "Przenieś skrzynki",
    labelSheets: "Etykiety na A4",
    plants: "Rośliny",
    manage: "Zarządzaj",
    ask: "Zapytaj Hortiplanner",
    needs: "Do sprawdzenia",
  },
  crumbs: {
    recordWork: "Zapisz pracę",
    production: "Produkcja",
    scan: "Skanuj",
    needsALook: "Do sprawdzenia",
    plants: "Rośliny",
    ask: "Zapytaj Hortiplanner",
    settings: "Ustawienia",
  },
  topbar: {
    ask: "Zapytaj Hortiplanner",
    recordedWorkRegionAria: "Zapisana praca",
  },
  banners: {
    backupsStopped:
      "Kopie zapasowe mogły przestać działać. Dane szkółki nie są chronione, dopóki to nie zostanie naprawione.",
    backupsNeverReported:
      "Hortiplanner nie otrzymał jeszcze żadnego potwierdzenia z kopii zapasowych. Sprawdź, czy dane szkółki są zabezpieczane.",
    seeBackups: "Zobacz kopie zapasowe",
    sending: "Wysyłanie…",
    sendNow: "Wyślij teraz",
    couldntBeSaved: "Nie udało się zapisać: {description}",
    forgetIt: "Odrzuć",
    othersWaiting: {
      one: "{count} wpis zapisany przez {name} czeka na tym urządzeniu. Zostanie wysłany, gdy {name} się tu zaloguje.",
      few: "{count} wpisy zapisane przez {name} czekają na tym urządzeniu. Zostaną wysłane, gdy {name} się tu zaloguje.",
      many: "{count} wpisów zapisanych przez {name} czeka na tym urządzeniu. Zostaną wysłane, gdy {name} się tu zaloguje.",
      other:
        "{count} wpisów zapisanych przez {name} czeka na tym urządzeniu. Zostaną wysłane, gdy {name} się tu zaloguje.",
    },
    queueUpdateFailed:
      "To urządzenie nie mogło zaktualizować oczekującej pracy. Sprawdź pamięć i spróbuj ponownie.",
    queueKeepOpenFailed:
      "To urządzenie nie mogło zaktualizować oczekującej pracy. Zostaw otwarty Hortiplanner i spróbuj ponownie.",
    noPlaceLabel: "Żadne miejsce nie ma etykiety {code}.",
    againPrefix: "Ponownie: {description}",
    againWithLabel: "Ponownie: {description}{dot} Etykieta: {code}",
    undonePrefix: "Cofnięto: {words}",
    trayNotUndone: "Nie cofnięto dla {code}. {problem}",
    undoConfirm:
      "Cofnąć „{description}”? Wpis pozostanie w historii skrzynki jako cofnięty.",
  },
  signal: {
    noSignal: "Nie ma zasięgu.",
    cantReach: "To urządzenie nie może teraz połączyć się z Hortiplannerem.",
    carryOn:
      "Nadal możesz zapisywać pracę przy skrzynkach. Zostaje na tym urządzeniu i zostanie wysłana później.",
    waiting: {
      one: "{count} wpis czeka na wysłanie. Zostaw Hortiplanner otwarty, a zostanie wysłany, gdy tylko się da.",
      few: "{count} wpisy czekają na wysłanie. Zostaw Hortiplanner otwarty, a zostaną wysłane, gdy tylko się da.",
      many: "{count} wpisów czeka na wysłanie. Zostaw Hortiplanner otwarty, a zostaną wysłane, gdy tylko się da.",
      other:
        "{count} wpisów czeka na wysłanie. Zostaw Hortiplanner otwarty, a zostaną wysłane, gdy tylko się da.",
    },
    alertsNotChecked: "Alertów i zadań nie można teraz sprawdzić.",
    see: "Zobacz, co czeka",
    hide: "Ukryj, co czeka",
    listAria: "Praca czekająca na wysłanie",
  },
  gettingStartedDismissFailed:
    "Lista pierwszych kroków jest ukryta na tym urządzeniu, ale nie udało się tego zapisać na serwerze.",
  readyNotice:
    "Wszystko gotowe. Gdy coś stanie się ze skrzynką, zeskanuj jej etykietę i naciśnij, co się stało.",
  reloadButton: "Wczytaj ponownie",
  laterButton: "Później",
  waitingBlockedAll: {
    one: "1 wpis czeka za pracą, której nie udało się zapisać. Użyj poniżej „Spróbuj ponownie” lub „Odrzuć”, aby mógł zostać wysłany.",
    few: "{count} wpisy czekają za pracą, której nie udało się zapisać. Użyj poniżej „Spróbuj ponownie” lub „Odrzuć”, aby mogły zostać wysłane.",
    many: "{count} wpisów czeka za pracą, której nie udało się zapisać. Użyj poniżej „Spróbuj ponownie” lub „Odrzuć”, aby mogły zostać wysłane.",
    other:
      "{count} wpisów czeka za pracą, której nie udało się zapisać. Użyj poniżej „Spróbuj ponownie” lub „Odrzuć”, aby mogły zostać wysłane.",
  },
  waitingBlockedSome: {
    one: "1 wpis czeka na wysłanie (za niezapisaną pracą poniżej: {blocked}). Gdy wróci zasięg, zostaw Hortiplanner otwarty i użyj poniżej „Spróbuj ponownie” lub „Odrzuć” przy tym, czego nie udało się zapisać.",
    few: "{count} wpisy czekają na wysłanie (za niezapisaną pracą poniżej: {blocked}). Gdy wróci zasięg, zostaw Hortiplanner otwarty i użyj poniżej „Spróbuj ponownie” lub „Odrzuć” przy tym, czego nie udało się zapisać.",
    many: "{count} wpisów czeka na wysłanie (za niezapisaną pracą poniżej: {blocked}). Gdy wróci zasięg, zostaw Hortiplanner otwarty i użyj poniżej „Spróbuj ponownie” lub „Odrzuć” przy tym, czego nie udało się zapisać.",
    other:
      "{count} wpisów czeka na wysłanie (za niezapisaną pracą poniżej: {blocked}). Gdy wróci zasięg, zostaw Hortiplanner otwarty i użyj poniżej „Spróbuj ponownie” lub „Odrzuć” przy tym, czego nie udało się zapisać.",
  },
  unsavedPhotosOneTray: {
    one: "1 zdjęcie nie jest jeszcze zapisane. Zostaw Hortiplanner otwarty i wróć do jego skrzynki, gdy będzie zasięg, aby spróbować ponownie.",
    few: "{count} zdjęcia nie są jeszcze zapisane. Zostaw Hortiplanner otwarty i wróć do ich skrzynki, gdy będzie zasięg, aby spróbować ponownie.",
    many: "{count} zdjęć nie jest jeszcze zapisanych. Zostaw Hortiplanner otwarty i wróć do ich skrzynki, gdy będzie zasięg, aby spróbować ponownie.",
    other:
      "{count} zdjęć nie jest jeszcze zapisanych. Zostaw Hortiplanner otwarty i wróć do ich skrzynki, gdy będzie zasięg, aby spróbować ponownie.",
  },
  unsavedPhotosMultiTrays: {
    one: "1 zdjęcie nie jest jeszcze zapisane. Zostaw Hortiplanner otwarty i wróć do jego skrzynki, gdy będzie zasięg, aby spróbować ponownie.",
    few: "{count} zdjęcia nie są jeszcze zapisane. Zostaw Hortiplanner otwarty i wróć do ich skrzynek, gdy będzie zasięg, aby spróbować ponownie.",
    many: "{count} zdjęć nie jest jeszcze zapisanych. Zostaw Hortiplanner otwarty i wróć do ich skrzynek, gdy będzie zasięg, aby spróbować ponownie.",
    other:
      "{count} zdjęć nie jest jeszcze zapisanych. Zostaw Hortiplanner otwarty i wróć do ich skrzynek, gdy będzie zasięg, aby spróbować ponownie.",
  },
  otherWaitingNamed: {
    one: "1 wpis czeka na tym urządzeniu (autor: {name}). Zostanie wysłany, gdy {name} zaloguje się tutaj.",
    few: "{count} wpisy czekają na tym urządzeniu (autor: {name}). Zostaną wysłane, gdy {name} zaloguje się tutaj.",
    many: "{count} wpisów czeka na tym urządzeniu (autor: {name}). Zostaną wysłane, gdy {name} zaloguje się tutaj.",
    other:
      "{count} wpisów czeka na tym urządzeniu (autor: {name}). Zostaną wysłane, gdy {name} zaloguje się tutaj.",
  },
  otherWaitingAnonymous: {
    one: "1 wcześniejszy wpis czeka na tym urządzeniu. Zostanie wysłany, gdy zaloguje się tutaj jego autor.",
    few: "{count} wcześniejsze wpisy czekają na tym urządzeniu. Zostaną wysłane, gdy zaloguje się tutaj ich autor.",
    many: "{count} wcześniejszych wpisów czeka na tym urządzeniu. Zostaną wysłane, gdy zaloguje się tutaj ich autor.",
    other:
      "{count} wcześniejszych wpisów czeka na tym urządzeniu. Zostaną wysłane, gdy zaloguje się tutaj ich autor.",
  },
  signOutWaitingWorkSentence: {
    one: "1 Twój wpis nadal czeka na wysłanie i zostanie wysłany przy następnym logowaniu na tym urządzeniu.",
    few: "{count} Twoje wpisy nadal czekają na wysłanie i zostaną wysłane przy następnym logowaniu na tym urządzeniu.",
    many: "{count} Twoich wpisów nadal czeka na wysłanie i zostanie wysłanych przy następnym logowaniu na tym urządzeniu.",
    other:
      "{count} Twoich wpisów nadal czeka na wysłanie i zostanie wysłanych przy następnym logowaniu na tym urządzeniu.",
  },
  signOutWaitingPhotosSentence: {
    one: "1 niezapisane zdjęcie na tym urządzeniu przepadnie po wylogowaniu.",
    few: "{count} niezapisane zdjęcia na tym urządzeniu przepadną po wylogowaniu.",
    many: "{count} niezapisanych zdjęć na tym urządzeniu przepadnie po wylogowaniu.",
    other:
      "{count} niezapisanych zdjęć na tym urządzeniu przepadnie po wylogowaniu.",
  },
  signOutWaitingBoth: "{waiting} {photos} Wylogować mimo to?",
  signOutWaitingOnlyWork: {
    one: "1 Twój wpis nadal czeka na wysłanie i zostanie wysłany przy następnym logowaniu na tym urządzeniu. Wylogować mimo to?",
    few: "{count} Twoje wpisy nadal czekają na wysłanie i zostaną wysłane przy następnym logowaniu na tym urządzeniu. Wylogować mimo to?",
    many: "{count} Twoich wpisów nadal czeka na wysłanie i zostanie wysłanych przy następnym logowaniu na tym urządzeniu. Wylogować mimo to?",
    other:
      "{count} Twoich wpisów nadal czeka na wysłanie i zostanie wysłanych przy następnym logowaniu na tym urządzeniu. Wylogować mimo to?",
  },
  signOutWaitingOnlyPhotos: {
    one: "1 niezapisane zdjęcie na tym urządzeniu przepadnie po wylogowaniu. Wylogować mimo to?",
    few: "{count} niezapisane zdjęcia na tym urządzeniu przepadną po wylogowaniu. Wylogować mimo to?",
    many: "{count} niezapisanych zdjęć na tym urządzeniu przepadnie po wylogowaniu. Wylogować mimo to?",
    other:
      "{count} niezapisanych zdjęć na tym urządzeniu przepadnie po wylogowaniu. Wylogować mimo to?",
  },
  signOutEverywhereBoth:
    "Wylogować na tym urządzeniu i na wszystkich innych telefonach i komputerach? {waiting} {photos}",
  signOutEverywhereWork: {
    one: "Wylogować na tym urządzeniu i na wszystkich innych telefonach i komputerach? 1 Twój wpis nadal czeka na wysłanie i zostanie wysłany przy następnym logowaniu na tym urządzeniu.",
    few: "Wylogować na tym urządzeniu i na wszystkich innych telefonach i komputerach? {count} Twoje wpisy nadal czekają na wysłanie i zostaną wysłane przy następnym logowaniu na tym urządzeniu.",
    many: "Wylogować na tym urządzeniu i na wszystkich innych telefonach i komputerach? {count} Twoich wpisów nadal czeka na wysłanie i zostanie wysłanych przy następnym logowaniu na tym urządzeniu.",
    other:
      "Wylogować na tym urządzeniu i na wszystkich innych telefonach i komputerach? {count} Twoich wpisów nadal czeka na wysłanie i zostanie wysłanych przy następnym logowaniu na tym urządzeniu.",
  },
  signOutEverywherePhotos: {
    one: "Wylogować na tym urządzeniu i na wszystkich innych telefonach i komputerach? 1 niezapisane zdjęcie na tym urządzeniu przepadnie.",
    few: "Wylogować na tym urządzeniu i na wszystkich innych telefonach i komputerach? {count} niezapisane zdjęcia na tym urządzeniu przepadną.",
    many: "Wylogować na tym urządzeniu i na wszystkich innych telefonach i komputerach? {count} niezapisanych zdjęć na tym urządzeniu przepadnie.",
    other:
      "Wylogować na tym urządzeniu i na wszystkich innych telefonach i komputerach? {count} niezapisanych zdjęć na tym urządzeniu przepadnie.",
  },
  signOutEverywhereFailed:
    "Nie udało się wylogować na innych urządzeniach. Spróbuj ponownie.",
  done: {
    savedOnDevice: "{message}. Na razie zapisano na tym urządzeniu.",
    seeTraysAt: "Zobacz skrzynki: {place}",
    undoQueuedFor: "Cofnięcie na razie zapisano na tym urządzeniu: {words}",
  },
  lookup: {
    heading: "Znajdź skrzynkę lub miejsce",
    useCamera: "Użyj aparatu",
    codeLabel: "Zeskanuj etykietę lub wpisz jej kod",
    codePlaceholderShort: "C000012",
    codePlaceholderLong: "Kod skrzynki lub miejsca",
    codeEmptyAlert:
      "Pole jest puste. Zeskanuj etykietę lub wpisz wydrukowany kod, np. C000012 dla skrzynki albo P0003 dla miejsca.",
    openLabelButton: "Otwórz tę etykietę",
    findTrayLabel: "Brak etykiety? Znajdź skrzynkę",
    findTrayPlaceholder: "Roślina, miejsce lub kod",
    findTrayEmpty:
      "Nie ma takiej skrzynki. Spróbuj nazwy rośliny lub naciśnij lupę u góry.",
    fromDeviceNotice:
      "Nie udało się wczytać najnowszych skrzynek, więc wyszukiwanie obejmuje te ostatnio zapisane na tym urządzeniu.",
    traysFoundAria: "Znalezione skrzynki",
    emptyContainer: "Pusta",
    noPlaceRecorded: "Brak zapisanego miejsca",
    showingFirst:
      "Pokazano pierwsze {shown} z {total}. Wpisz więcej, aby zawęzić.",
  },
  startSomethingNew: {
    heading: "Zacznij coś nowego",
    printLabelsA4: "Drukuj etykiety na A4",
    printLabelsA4Hint:
      "Drukuj etykiety skrzynek, miejsc lub roślin na arkuszach naklejek.",
  },
  recent: {
    heading: "Ostatnie",
    doItAgain: "Powtórz",
    showFewer: "Pokaż mniej wpisów",
    showAll: "Pokaż całą ostatnią pracę",
    showMore: "Pokaż więcej ostatnich prac",
    loadMore: "Wczytaj więcej ostatnich prac",
    loadMoreFailed:
      "Nie udało się wczytać starszych prac. Spróbuj ponownie za chwilę.",
    olderWorkHint: "Starsze prace znajdziesz w historii skrzynki.",
    undoAll: "Cofnij wszystkie ({count})",
    hideTrays: "Ukryj skrzynki",
    showTrays: {
      one: "Pokaż 1 skrzynkę",
      few: "Pokaż {count} skrzynki",
      many: "Pokaż {count} skrzynek",
      other: "Pokaż {count} skrzynek",
    },
    confirmUndoGroup:
      "Cofnąć „{summary}”? Każdy wpis zostaje w historii swojej skrzynki, oznaczony jako cofnięty.",
    empty:
      "Nic jeszcze nie zapisano. Zeskanuj etykietę, znajdź skrzynkę albo rozpocznij nową partię.",
    printLabel: "Drukuj etykietę",
    printLabelCode: "Drukuj etykietę {code}",
  },
  benchBar: {
    regionAria: "Etapy w szkółce",
    numbersFrom: "Te liczby pobrano {when}.",
    numbersNotKnown: "Tych liczb nie można teraz pokazać.",
    buying: "Zakupy",
    seedStore: "Magazyn nasion",
    growing: "Uprawa",
    ready: "Gotowe",
    plantLinesWaiting: {
      one: "pozycja roślin czeka",
      few: "pozycje roślin czekają",
      many: "pozycji roślin czeka",
      other: "pozycji roślin czeka",
    },
    invoicesLogged: {
      one: "zapisana faktura",
      few: "zapisane faktury",
      many: "zapisanych faktur",
      other: "zapisanych faktur",
    },
    packetsToCheck: {
      one: "{count} torebka · {uncertain} do sprawdzenia",
      few: "{count} torebki · {uncertain} do sprawdzenia",
      many: "{count} torebek · {uncertain} do sprawdzenia",
      other: "{count} torebek · {uncertain} do sprawdzenia",
    },
    packetsReadyToSow: {
      one: "torebka gotowa do wysiewu",
      few: "torebki gotowe do wysiewu",
      many: "torebek gotowych do wysiewu",
      other: "torebek gotowych do wysiewu",
    },
    traysGrowing: {
      one: "skrzynka w uprawie",
      few: "skrzynki w uprawie",
      many: "skrzynek w uprawie",
      other: "skrzynek w uprawie",
    },
    traysReadyToSell: {
      one: "skrzynka gotowa do sprzedaży",
      few: "skrzynki gotowe do sprzedaży",
      many: "skrzynek gotowych do sprzedaży",
      other: "skrzynek gotowych do sprzedaży",
    },
  },
  jobsDue: {
    needsAttention: "Najpierw załatw",
    needsALook: "Do sprawdzenia",
    goTo: "Otwórz: {place}",
    alertsRefreshFailed:
      "Nie udało się odświeżyć alertów. Otwórz dzwonek, aby sprawdzić ponownie.",
    jobsRefreshFailed:
      "Nie udało się odświeżyć zadań. Sprawdź połączenie i spróbuj ponownie.",
    jobDoneStatus: "Zadanie „{title}” wykonano.",
    markDoneFailed: "Nie udało się oznaczyć jako wykonane.",
    markDoneOffline: "Oznaczenie zadania jako wykonane wymaga połączenia.",
    undoTooLate:
      "Nie można już tego cofnąć, bo zadanie można cofnąć tylko przez kwadrans.",
    undoOffline: "Cofnięcie wymaga połączenia.",
    heading: "Zadania do zrobienia",
    noneDueToday: "Na dziś nie ma żadnych zadań.",
    daysLate: {
      one: "{count} dzień po terminie",
      few: "{count} dni po terminie",
      many: "{count} dni po terminie",
      other: "{count} dni po terminie",
    },
    dueToday: "Na dzisiaj",
    lastDone: "ostatnio {day}",
    lastDoneBy: "ostatnio {day} ({by})",
    showFewerJobs: "Pokaż mniej zadań",
    showAllJobsDue: {
      one: "Pokaż {count} zadanie do zrobienia",
      few: "Pokaż wszystkie {count} zadania do zrobienia",
      many: "Pokaż wszystkie zadania do zrobienia ({count})",
      other: "Pokaż wszystkie zadania do zrobienia ({count})",
    },
    seeAllJobs: "Zobacz wszystkie zadania",
    todayHeading: "Dzisiaj",
    upToDate: "Wszystko na bieżąco. Nic tu na Ciebie nie czeka.",
    upToDateStaff: "Na dziś nie ma zadań.",
  },
  needs: {
    heading: "Do sprawdzenia",
    viewAria: "Widok Do sprawdzenia",
    alertsTab: "Alerty",
    missingDetailsTab: "Brakujące dane",
    checkFailed:
      "Nie udało się teraz sprawdzić tej listy. Spróbuj ponownie za minutę.",
    offlineCheckedAt:
      "Ta lista była ostatnio sprawdzana o {checked}, a teraz brak zasięgu.",
    offlineNeedsSignal: "Ta lista wymaga połączenia.",
    needsAttention: "Najpierw załatw",
    housekeeping: "Porządki",
    nothingNeedsALook: "Na razie nic nie wymaga sprawdzenia.",
    nothingNeedsALookStaff:
      "Nie ma teraz dla Ciebie przypomnień. Te o zdrowiu roślin i dokumentach dostaje właściciel.",
    openMissingDetails: "Otwórz Brakujące dane ({count})",
    placeNames: {
      record: "Zapisz pracę",
      data: "Dane i kopie zapasowe",
      nursery: "Dane szkółki",
      register: "Rejestr fitosanitarny",
      plants: "Rośliny",
      climate: "Klimat",
      invoices: "Faktury sprzedaży",
      production: "Produkcja",
      "seed-stock": "Magazyn nasion",
      jobs: "Zadania",
      costs: "Koszty do uzupełnienia",
      resolve: "Brakujące dane",
    },
    kickers: {
      syncIssue: "Problem synchronizacji",
      backups: "Kopie zapasowe",
      plantHealth: "Zdrowie roślin",
      passports: "Paszporty",
      seedStore: "Magazyn nasion",
      jobs: "Zadania",
      traceability: "Pochodzenie",
      costs: "Koszty",
      invoices: "Faktury sprzedaży",
      production: "Produkcja",
      climate: "Klimat",
      other: "Inne",
    },
    actions: {
      reviewUnsaved: "Przejrzyj niezapisaną pracę",
      checkBackups: "Sprawdź kopie zapasowe",
      viewHeldTrays: "Zobacz zablokowane skrzynki",
      openConsignments: "Otwórz wysyłki",
      updateNurseryDetails: "Zaktualizuj dane szkółki",
      updateRenewalDate: "Zaktualizuj datę odnowienia",
      checkPlantHealth: "Sprawdź zdrowie roślin",
      recordPassports: "Zapisz paszporty",
      addBotanicalNames: "Dodaj nazwy botaniczne",
      checkXylella: "Sprawdź żywicieli Xylella",
      checkSeedStore: "Sprawdź magazyn nasion",
      viewLateJobs: "Zobacz zaległe zadania",
      openRecordWork: "Otwórz Zapisz pracę",
      linkSeedAndInvoices: "Podaj, skąd pochodzą",
      fillInCosts: "Uzupełnij koszty",
      viewOverdueInvoices: "Zobacz zaległe faktury sprzedaży",
      countSeedlings: "Policz siewki",
      reviewReadyTrays: "Przejrzyj gotowe skrzynki",
      checkSeedPackets: "Sprawdź torebki nasion",
      openClimate: "Otwórz Klimat",
    },
    refusedTitle: {
      one: "Nie udało się zapisać {count} zapisanego wpisu",
      few: "Nie udało się zapisać {count} zapisanych wpisów",
      many: "Nie udało się zapisać {count} zapisanych wpisów",
      other: "Nie udało się zapisać {count} zapisanych wpisów",
    },
    refusedWhy: {
      one: "Nadal jest na tym urządzeniu. Możesz spróbować ponownie lub odrzucić go w Zapisz pracę.",
      few: "Nadal są na tym urządzeniu. Możesz spróbować ponownie lub odrzucić każdy w Zapisz pracę.",
      many: "Nadal są na tym urządzeniu. Możesz spróbować ponownie lub odrzucić każdy w Zapisz pracę.",
      other:
        "Nadal są na tym urządzeniu. Możesz spróbować ponownie lub odrzucić każdy w Zapisz pracę.",
    },
    bellName: {
      zero: "Do sprawdzenia, na razie nic",
      one: "Do sprawdzenia, {count} sprawa",
      few: "Do sprawdzenia, {count} sprawy",
      many: "Do sprawdzenia, {count} spraw",
      other: "Do sprawdzenia, {count} spraw",
    },
    announcementOne: "Pojawiło się coś nowego do sprawdzenia: {title}.",
    announcementMany: {
      one: "Jeszcze {count} rzecz do sprawdzenia.",
      few: "Jeszcze {count} rzeczy do sprawdzenia.",
      many: "Jeszcze {count} rzeczy do sprawdzenia.",
      other: "Jeszcze {count} rzeczy do sprawdzenia.",
    },
  },
  camera: {
    scanHeading: "Zeskanuj etykietę",
    fallbackHeading: "Znajdź skrzynkę lub miejsce",
    stopCamera: "Zatrzymaj aparat",
    unavailable: "Aparat jest niedostępny",
    stillUnavailable: "Aparat nadal jest niedostępny",
    continuousUnavailable:
      "Aparat jest niedostępny. Sprawdź, czy Hortiplanner ma zgodę na jego używanie.",
    startingCamera: "Uruchamianie aparatu…",
    tryCameraAgain: "Spróbuj uruchomić aparat ponownie",
    typeInstead: "Wpisz kod",
    useTheCamera: "Użyj aparatu",
    instructions: "Skieruj aparat na kwadratowy kod na etykiecie.",
    problems: {
      notAllowed:
        "Hortiplanner nie ma dostępu do aparatu. Możesz wpisać kod lub wyszukać skrzynkę poniżej. Aby skanować, zezwól na dostęp do aparatu w ustawieniach przeglądarki i spróbuj ponownie.",
      notFound:
        "Nie znaleziono aparatu na tym urządzeniu. Możesz wpisać kod lub wyszukać skrzynkę poniżej.",
      inUse:
        "Aparat się nie uruchomił. Być może używa go inna aplikacja. Wpisz kod, wyszukaj skrzynkę poniżej albo zamknij drugą aplikację i spróbuj ponownie.",
      generic:
        "Aparat nie uruchomił się. Wpisz kod, wyszukaj skrzynkę poniżej albo spróbuj uruchomić aparat ponownie.",
    },
  },
} as const;
