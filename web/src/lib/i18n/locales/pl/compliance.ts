export const compliance = {
  countries: {
    grownInNetherlands: "Wyhodowano w Holandii",
    grownIn: "Kraj uprawy: {country}",
  },
  inspection: {
    overallReady: "Kontrole Hortiplannera są w porządku",
    thingsToLookAt: {
      one: "1 rzecz do obejrzenia",
      few: "{count} rzeczy do obejrzenia",
      many: "{count} rzeczy do obejrzenia",
      other: "{count} rzeczy do obejrzenia",
    },
    status: {
      pass: "Bez zastrzeżeń",
      warn: "Warto sprawdzić",
      fail: "Trzeba działać",
    },
    basis: {
      law: "Prawo",
      suggestion: "Nasza sugestia",
      goodPractice: "Dobra praktyka",
    },
    where: {
      nursery: "Dane szkółki",
      plants: "Rośliny",
      seedStock: "Magazyn nasion",
      lifecycles: "Produkcja",
      purchases: "Faktury od dostawców",
      consignments: "Wysyłki",
      register: "Kontrole roślin",
      fallback: "Otwórz sekcję",
    },
    deliveryKind: {
      test: "Próbny e-mail",
      inspectionReadiness: "Lista kontrolna do inspekcji",
      alertDigest: "Podsumowanie alertów",
      plantHealthHold: "Alert o blokadzie fitosanitarnej",
    },
    loadError:
      "Nie udało się teraz sprawdzić gotowości do inspekcji. Spróbuj ponownie za minutę.",
    emailSettingsError:
      "Nie udało się wczytać ustawień e-maila. Spróbuj ponownie.",
    noEmails: "Wpisz co najmniej jeden adres e-mail współpracownika.",
    sendError:
      "Nie udało się wysłać listy kontrolnej. Sprawdź ustawienia e-maila i spróbuj ponownie.",
    sentNotice: "Listę kontrolną wysłano do: {recipients} ({sentAt}).",
    heading: "Gotowość do inspekcji",
    helpTopic: "Gotowość do inspekcji APHA",
    emailChecklist: "Wyślij tę listę e-mailem",
    composerHeading: "Wyślij listę przed inspekcją",
    composerHelpTopic: "Wysyłanie listy kontrolnej do inspekcji",
    checkingMail: "Sprawdzanie ustawień poczty…",
    mailDisabled:
      "Wysyłanie e-maili jest wyłączone na tym serwerze, więc nie można stąd wysłać listy kontrolnej.",
    mailNotConfigured:
      "Poczta wychodząca nie jest jeszcze skonfigurowana. Najpierw skonfiguruj serwer SMTP, aby Hortiplanner mógł pisać do współpracowników.",
    setUpEmail: "Skonfiguruj e-mail w Ustawieniach",
    recipientName: "Imię odbiorcy (opcjonalnie)",
    emailAddresses: "Adresy e-mail",
    emailAddressesPlaceholder: "kolega@example.com",
    teamEmailsAria: "Adresy e-mail zespołu",
    personalNote: "Osobista notatka (opcjonalnie)",
    personalNotePlaceholder: "Proszę załatwić te sprawy przed wizytą APHA.",
    includeOptional:
      "Dołącz opcjonalne porządki (brakujące pliki PDF faktur i stany opakowań)",
    previewSummary: "Podgląd tego, co zostanie wysłane",
    sendButton: "Wyślij listę kontrolną",
    startHealthCheck: "Sprawdź zdrowie roślin",
  },
  whereWeStand: {
    title: "Jak stoimy",
    loadError:
      "Nie udało się sprawdzić, jak stoimy. Spróbuj ponownie za chwilę.",
    refresh: "Odśwież",
    scopeNote: "Te kontrole dotyczą szkółek w Anglii i Walii.",
    loading: "Sprawdzanie Twoich zapisów…",
    savedForYear: "Zapisano na ten rok.",
    declSaveError: "Nie udało się teraz tego zapisać. Spróbuj ponownie.",
    authorised: "Upoważnienie",
    nothingConfirmedYet: "Jeszcze nic nie potwierdzono",
    checkingMail: "Sprawdzanie ustawień poczty…",
    sending: "Wysyłanie…",
    previewNeedsDoingLabel: "Do zrobienia:",
    blockedMailDisabled: "E-mail jest wyłączony na tym serwerze.",
    blockedMailUnconfigured:
      "Przed wysłaniem skonfiguruj pocztę wychodzącą w Ustawieniach.",
    blockedInvalidEmail: "Przed wysłaniem popraw adres e-mail powyżej.",
    blockedNoEmail: "Wpisz powyżej co najmniej jeden adres e-mail.",
    heroClear:
      "Żaden ze sprawdzanych przez nas obowiązków prawnych nie wymaga dziś działania. Ostatnie sprawdzenie: {time}.",
    heroActionSub:
      "Ostatnie sprawdzenie: {time}. To obowiązki prawne wynikające z zapisów szkółki. Przypomnienia o dobrej praktyce są osobno poniżej.",
    heroClearSub:
      "Dotyczy tylko tego, co Hortiplanner widzi w Twoich zapisach, i nie jest poradą prawną. Zobacz niżej „Czego nie sprawdzamy”.",
    whyButton: "Dlaczego?",
    readOfficialRule: "Przeczytaj oficjalną zasadę",
    comingUp: "Wkrótce",
    nurseryDetails: "Dane szkółki",
    openJobs: "Otwórz Zadania",
    goodPractice: "Dobra praktyka",
    nothingToLookAt: "Nic do obejrzenia",
    toLookAtCount: "Do obejrzenia: {count}",
    goodPracticeIntro:
      "To pomocne kontrole i porządki. Nigdy nie liczą się do obowiązków prawnych powyżej.",
    goodPracticeClear: "Wszystkie kontrole dobrej praktyki są aktualne.",
    whatYouToldUs: "Co od Ciebie wiemy",
    theNursery: "szkółka",
    regMissing: "Nie zapisano jeszcze numeru rejestracyjnego APHA.",
    authYesUntil:
      "Według Twoich danych APHA upoważnia szkółkę do wystawiania brytyjskich paszportów roślin do {day}.",
    authYesBare:
      "Według Twoich danych APHA upoważnia szkółkę do wystawiania brytyjskich paszportów roślin.",
    authNotConfirmed:
      "Nie potwierdzono jeszcze upoważnienia APHA do wystawiania brytyjskich paszportów roślin.",
    updateInNurseryDetails: "Zaktualizuj w Danych szkółki",
    confirmedBadge: "Potwierdzono",
    needsConfirmingBadge: "Do potwierdzenia",
    declConfirmedPlain: "Potwierdzono, że to było załatwione: {day}.",
    declConfirmedBy: "Potwierdzono, że to było załatwione: {day} ({by}).",
    declConfirmedNote: "Potwierdzono, że to było załatwione: {day}. {note}",
    declConfirmedByNote:
      "Potwierdzono, że to było załatwione: {day} ({by}). {note}",
    declNoteAria: "Notatka: {title}",
    declNotePlaceholder: "Opcjonalna notatka (np. osoba kontaktowa)",
    confirmAgain: "Potwierdź ponownie",
    confirmForYear: "Potwierdź na ten rok",
    pastGaps: "Dawne braki",
    pastGapsIntro:
      "Wysyłki, które wyjechały bez paszportu roślin, zostają tu na stałe wraz z tym, co w tej sprawie zrobiono.",
    pastGapHeading: "Wysyłka {number} do {sentTo} (wysłano {sentOn})",
    pastGapActionPlain: "Działanie zapisane {date}: {note}",
    pastGapActionBy: "Działanie zapisane {date} ({by}): {note}",
    whatWeDontCheck: "Czego nie sprawdzamy",
    whatWeDontCheckSummary:
      "Szkocja, Irlandia Północna, uprawnienia do oprysków, odpady…",
    whatWeDontCheckBody:
      "Hortiplanner sprawdza zapisy zdrowia roślin i faktur dla Anglii i Walii (zasady APHA i Defra oraz brytyjski VAT). Nie obejmuje Szkocji (SASA), Irlandii Północnej (DAERA), eksportu roślin, bezpośredniego importu poza numerem świadectwa fitosanitarnego, rejestracji zawodowych użytkowników środków ochrony roślin, uprawnień do oprysków, przechowywania chemikaliów, kart przekazania odpadów, pozwoleń na pobór wody, ubezpieczenia odpowiedzialności pracodawcy, zakazu roślin inwazyjnych ani składania deklaracji VAT lub Making Tax Digital. Nic w Hortiplannerze nie jest poradą prawną.",
    externalRules: {
      scotland: "Zdrowie roślin w Szkocji (SASA)",
      northernIreland: "Zdrowie roślin w Irlandii Północnej (DAERA)",
      pesticideUser:
        "Rejestracja zawodowego użytkownika środków ochrony roślin (GOV.UK)",
      waste: "Odpady firmowe i karty przekazania (GOV.UK)",
      water: "Pozwolenia na pobór wody (GOV.UK)",
      insurance: "Ubezpieczenie odpowiedzialności pracodawcy (GOV.UK)",
      invasive: "Rośliny inwazyjne, których nie wolno sprzedawać (GOV.UK)",
      alignment:
        "Dostosowanie zdrowia roślin UK/UE planowane na 1 marca 2028 (GOV.UK)",
    },
    inspectorButton: "Jest u nas inspektor",
    worryingButton: "Widzę coś niepokojącego",
    inspectorSectionAria: "Narzędzia na inspekcję APHA",
    inspectorIntro:
      "Otwórz każdy zapis, o który poprosi inspektor, lub wydrukuj plan na wypadek podejrzenia szkodnika lub choroby.",
    traceBatch: "Prześledź partię",
    plantHealthRegister: "Rejestr fitosanitarny",
    treatmentsList: "Lista zabiegów",
    printPestPlan: "Drukuj plan na wypadek szkodnika",
    pestPlanHeading: "Plan na wypadek podejrzenia szkodnika lub choroby",
    pestPlanNurseryLabel: "Szkółka:",
    pestPlanRegLabel: "Rejestracja APHA:",
    notRecorded: "Nie zapisano",
    pestPlanStep1Lead: "Nie przenoś i nie sprzedawaj tych roślin.",
    pestPlanStep1Body:
      "Od razu włącz w Hortiplannerze blokadę fitosanitarną skrzynki. Trzymaj osobno tę skrzynkę i powiązane z nią.",
    pestPlanStep2: "Nie opryskuj ich i nie niszcz bez poleceń APHA.",
    pestPlanStep3Lead: "Od razu zgłoś do APHA",
    pestPlanStep4Lead: "Sprawdź, gdzie są powiązane rośliny i kto je dostał",
    worryingSectionAria: "Podejrzenie szkodnika lub choroby",
    activeHoldsHeading: "Aktywne blokady fitosanitarne",
    openHoldSteps: "Otwórz kroki blokady",
    aphaGuidance: "Wskazówki APHA dotyczące zgłaszania",
    theLaw: "Prawo",
    ourSuggestion: "Nasza sugestia",
    theseEmailAddressesDoNotLook:
      "Te adresy e-mail wyglądają na błędne: {invalid}.",
    eGSam: "np. Sam",
    quickPick: "Szybki wybór:",
    hi: "Cześć {recipientName},",
    hello: "Dzień dobry,",
    note: "Notatka: {note}",
    legalChecks: {
      one: "{count} kontrola prawna.",
      few: "{count} kontrole prawne.",
      many: "{count} kontroli prawnych.",
      other: "{count} kontroli prawnych.",
    },
    n1ThingNeedsDoingToday: "1 rzecz do zrobienia dzisiaj",
    thingsNeedDoingToday: "Do zrobienia dzisiaj: {count}",
    youToldUsHasAphaRegistration:
      "Według Twoich danych {nurseryName} ma numer rejestracyjny APHA {registrationNumber}.",
    records: {
      one: "{count} zapis",
      few: "{count} zapisy",
      many: "{count} zapisów",
      other: "{count} zapisów",
    },
    onOrViaTheDefraPlant:
      "{reportToAphaStraight}: {n03001000313} lub przez Defra Plant Health Portal.",
    recordWhoContactedAphaAndAny:
      "Zapisz na ekranie Zdrowie roślin tej skrzynki, kto kontaktował się z APHA, i numer sprawy.",
    usingTraceABatchAndThe:
      "{checkWhereRelatedPla}, używając opcji Prześledź partię i karty blokady.",
    ifYouSuspectANotifiableOr:
      "Jeśli podejrzewasz szkodnika lub chorobę kwarantannową albo podlegającą zgłoszeniu (poważną, którą prawo każe zgłosić), trzymaj rośliny w izolacji.",
    doNotMoveSellOrTreat:
      "Nie przenoś, nie sprzedawaj i nie poddawaj ich zabiegom bez poleceń APHA.",
    contactAphaOn: "Zadzwoń do APHA: {n03001000313}.",
  },
  register: {
    helpTopic: "rejestr fitosanitarny",
    helpText:
      "To rejestr fitosanitarny szkółki na inspekcje APHA w Anglii i Walii. Zbiera wystawione paszporty roślin, otrzymane paszporty i zapisane badania, przechowywane co najmniej trzy lata.",
    printShort: "Drukuj",
    printWideSuffix: "rejestr",
    loadError: "Nie udało się pobrać rejestru. Spróbuj ponownie za minutę.",
    dateOrderError: "Pierwszy dzień nie może być późniejszy niż ostatni.",
    loading: "Wczytywanie rejestru fitosanitarnego…",
    activeGrowthConfirmed: "{rule} Potwierdzono aktywny wzrost.",
    operatorAria: "Rejestracja podmiotu",
    operatorKicker: "Podmiot profesjonalny (APHA)",
    operatorHelpTopic: "Rejestracja podmiotu w APHA",
    regNumberNotRecorded: "Nie zapisano numeru rejestracyjnego",
    status: {
      regMissing: "Brak numeru rejestracyjnego",
      authUnconfirmed: "Upoważnienie niepotwierdzone",
      renewalNotRecorded: "Nie zapisano daty odnowienia",
      renewalOverdue: "Odnowienie upoważnienia po terminie",
      renewalDueSoon: "Zbliża się odnowienie",
      authorised: "Upoważnienie zapisane",
    },
    presets: {
      threeYears: "Ostatnie 3 lata",
      thisYear: "Ten rok",
      ninetyDays: "Ostatnie 90 dni",
    },
    operatorSentences: {
      theNursery: "Szkółka",
      registered:
        "Według Twoich danych {who} jest zarejestrowanym podmiotem profesjonalnym zdrowia roślin z numerem {number}.",
      regMissing:
        "Nie zapisano jeszcze numeru rejestracyjnego zdrowia roślin: {who}. Dodaj go w Ustawieniach, Dane szkółki.",
      authUnconfirmed:
        "Nie potwierdzono jeszcze upoważnienia APHA do wystawiania brytyjskich paszportów roślin. Potwierdź je w Ustawieniach, Dane szkółki, gdy APHA je wyda.",
      renewsOn:
        "Według Twoich danych upoważnienie do wystawiania paszportów odnawia się {day}.",
      renewalMissing:
        "Nie zapisano jeszcze daty odnowienia upoważnienia do wystawiania paszportów. Dodaj ją w Ustawieniach, Dane szkółki.",
    },
    examinationKind: {
      passport: "Przed wystawieniem paszportu",
      holdPlaced: "Blokada fitosanitarna",
      holdCleared: "Blokada fitosanitarna zdjęta",
      holdMistake: "Blokada zapisana przez pomyłkę",
      aphaReported: "Zgłoszono do APHA",
      healthCheck: "Kontrola zdrowia roślin",
    },
    spanSentence:
      "Pokazuje, co wystawiono, otrzymano i zbadano od {from} do {to}. Wystawione i otrzymane paszporty trzeba przechowywać trzy lata i tyle obejmuje ten widok, jeśli nie zmienisz dat.",
    receivedStatus: {
      Held: "W dokumentach",
      UsedUp: "Zużyty",
      NoLongerValid: "Już nieważny",
    },
    counts: {
      passports: {
        zero: "brak paszportów",
        one: "1 paszport",
        few: "{count} paszporty",
        many: "{count} paszportów",
        other: "{count} paszportów",
      },
      passportsInDates: {
        zero: "brak paszportów w tych dniach",
        one: "1 paszport w tych dniach",
        few: "{count} paszporty w tych dniach",
        many: "{count} paszportów w tych dniach",
        other: "{count} paszportów w tych dniach",
      },
      examinations: {
        zero: "brak badań",
        one: "1 badanie",
        few: "{count} badania",
        many: "{count} badań",
        other: "{count} badań",
      },
      examinationsInDates: {
        zero: "brak badań w tych dniach",
        one: "1 badanie w tych dniach",
        few: "{count} badania w tych dniach",
        many: "{count} badań w tych dniach",
        other: "{count} badań w tych dniach",
      },
      certificates: {
        zero: "brak świadectw",
        one: "1 świadectwo",
        few: "{count} świadectwa",
        many: "{count} świadectw",
        other: "{count} świadectw",
      },
    },
    quickDateRangesAria: "Szybkie zakresy dat",
    traceBatch: "Prześledź partię",
    treatmentsList: "Lista zabiegów",
    hideDates: "Ukryj daty",
    chooseOtherDates: "Wybierz inne daty",
    from: "Od",
    to: "Do",
    showDates: "Pokaż te daty",
    summaryAria: "Podsumowanie rejestru",
    passportsIssued: "Wystawione paszporty",
    passportsReceived: "Otrzymane paszporty",
    examinations: "Kontrole roślin",
    issuedHelpTopic: "wystawione paszporty roślin",
    receivedHelpTopic: "otrzymane paszporty roślin",
    downloadCsv: "Pobierz jako arkusz (CSV)",
    noIssuedTitle: "W tych dniach nie wystawiono paszportów.",
    noIssuedBody:
      "Paszporty wystawione dla skrzynki lub wysyłki pojawią się tutaj.",
    openConsignments: "Otwórz wysyłki",
    issuedCardHead: "{qty}, odbiorca: {to}",
    notUsedBadge: "Nieużyty",
    markedNotUsedPlain: "Oznaczono jako nieużyty {day}: {reason}",
    markedNotUsedBy: "Oznaczono jako nieużyty {day} ({by}): {reason}",
    notUsedShort: "Nieużyty ({day}): {reason}",
    sentDay: "Wysłano {day}",
    consignmentPackage: "Wysyłka {consignment}, paczka {pack}",
    examinedBy: "Zbadano {at} ({by}): {findings}",
    boughtFromPlain: "Zakupiono u: {supplier}",
    boughtFromWithCodes: "Kupiono od {supplier}, paszport {codes}",
    passportCodes: "Paszport {codes}",
    traceBatchCode: "Prześledź partię {code}",
    inSeedStore: "W Magazynie nasion",
    seedStore: "Magazyn nasion",
    noReceivedTitle: "W tych dniach nie otrzymano paszportów.",
    noReceivedBody:
      "Zapisz paszport roślin dostawcy przy skrzynce lub w Magazynie nasion, gdy przyjdą kupione rośliny lub nasiona objęte przepisami.",
    receivedCardHead: "Od {supplier}",
    receivedStatusBy: "{status}. Zapis: {by}.",
    recordedBy: "Zapis: {by}",
    registrationNumber: "Rejestracja {number}",
    phytoHeading: "Świadectwa fitosanitarne (import bezpośredni)",
    phytoNote:
      "Świadectwa fitosanitarne z importu bezpośredniego, przechowywane razem z otrzymanymi paszportami na inspekcje APHA. To świadectwa, a nie brytyjskie paszporty roślin.",
    phytoCardHead: "Świadectwo fitosanitarne {number}",
    phytoFromOrigin: "Od {supplier} · Pochodzenie {origin}",
    phytoOrigin: "Pochodzenie {origin}",
    holdsLabel: "Blokady fitosanitarne",
    holdsHelpTopic: "blokady fitosanitarne",
    noExamsTitle: "W tych dniach nie zapisano badań.",
    noExamsBody:
      "Możesz sprawdzić razem cały stół lub obszar uprawy albo zapisać badanie na stronie dowolnej skrzynki.",
    examCardHeadTray: "{at}, skrzynka {code}",
    by: "Badanie: {examinedBy}",
    batchesInTheTray: "{kind}. Partie w skrzynce: {batchCodes}.",
  },
  treatments: {
    title: "Lista zabiegów",
    helpTopic: "zapisy środków ochrony roślin",
    helpText:
      "W Wielkiej Brytanii zapisy o środkach ochrony roślin trzeba przechowywać co najmniej trzy lata (rozporządzenie 1107/2009, artykuł 67). Rośliny w każdej opryskanej skrzynce są zapisywane automatycznie. Hortiplanner nie sprawdza dopuszczenia środków, uprawnień do oprysków ani przechowywania chemikaliów.",
    loadError: "Nie udało się wczytać zabiegów. Spróbuj ponownie za chwilę.",
    print: "Drukuj",
    loading: "Wczytywanie zabiegów…",
    showing: {
      zero: "Brak zabiegów.",
      one: "1 zabieg.",
      few: "{count} zabiegi.",
      many: "{count} zabiegów.",
      other: "{count} zabiegów.",
    },
    empty: "W tych dniach nie zapisano zabiegów.",
    noCropRecorded: "Nie zapisano uprawy",
    dose: "Dawka: {dose}",
    area: "Powierzchnia: {area}",
    mapp: "MAPP: {mapp}",
    inspectorInstruction: "Polecenie inspektora: {summary}",
    columns: {
      dateAndTime: "Data i godzina",
      tray: "Skrzynka",
      crop: "Uprawa",
      product: "Środek",
      mappNumber: "Numer MAPP",
      dose: "Dawka",
      areaTreated: "Powierzchnia objęta zabiegiem",
      recordedBy: "Zapis",
      inspectorInstruction: "Polecenie inspektora",
    },
    hideTheDates: "Ukryj daty",
    from: "Od",
    to: "Do",
  },
  consignments: {
    title: "Wysyłki",
    helpTopic: "wysyłki",
    helpText:
      "Wysyłka to rośliny wyjeżdżające razem w jednej lub kilku paczkach. Paczka dla firmy albo z zamówienia złożonego przez internet, telefonicznie lub listownie dostaje jeden paszport roślin na całą zawartość.",
    sendPlants: "Wyślij rośliny",
    loadError: "Nie udało się wczytać wysyłek. Spróbuj ponownie za chwilę.",
    loading: "Wczytywanie wysyłek…",
    crumbDetail: "Wysyłka {number}",
    crumbNew: "Nowa wysyłka",
    kinds: {
      TradeSale: {
        label: "Do firmy",
        why: "Rośliny jadące do innej firmy potrzebują brytyjskiego paszportu roślin.",
      },
      DistanceSale: {
        label: "Zamówienie przez internet, telefon lub list",
        why: "Rośliny sprzedawane przez internet, telefonicznie lub listownie wymagają brytyjskiego paszportu roślin, nawet gdy dowozisz je osobiście do ogrodnika amatora.",
      },
      InPerson: {
        label: "Osobiście ogrodnikowi amatorowi",
        why: "Rośliny sprzedane osobiście ogrodnikowi amatorowi nie potrzebują paszportu. Architekt krajobrazu, ogrodnik, sklep, gmina czy organizacja charytatywna liczy się jako firma, nawet przy odbiorze osobistym.",
      },
      OwnSite: {
        label: "Na nasz drugi teren",
        why: "Między własnymi terenami do 10 mil (16 km) pod tą samą rejestracją paszport nie jest potrzebny. Powyżej 10 mil potrzebny jest brytyjski paszport roślin.",
        whyOver:
          "Rośliny przewożone ponad 10 mil (16 km) między własnymi terenami lub do innego zarejestrowanego podmiotu potrzebują brytyjskiego paszportu roślin.",
        whyWithin:
          "Między własnymi terenami do 10 mil (16 km) pod tą samą rejestracją paszport nie jest potrzebny.",
        whyChoose:
          "Wybierz, czy tereny są do 10 mil (16 km) od siebie pod tą samą rejestracją, czy dalej.",
      },
    },
    problems: {
      invoiceCancelled:
        "Ta faktura została anulowana, więc te rośliny nie mogą już jej użyć do paszportu.",
      idInUse: "Tym formularzem zapisano już coś innego. Zacznij nowy.",
      tooMany: "W jednej ze skrzynek nie ma już tylu roślin. Sprawdź liczby.",
      plantHealthHold:
        "Co najmniej jedna skrzynka w tej wysyłce ma blokadę fitosanitarną. Trzymaj ją w izolacji i skontaktuj się z APHA przed przeniesieniem lub sprzedażą.",
      authorisationUnconfirmed:
        "Przed wystawieniem tego paszportu potwierdź, że Twoje upoważnienie jest dziś aktualne.",
      missingReceivedPassportUnconfirmed:
        "Dla tych roślin nie zapisano paszportu dostawcy. Zaznacz pole, aby to potwierdzić przed wystawieniem.",
      noActivePassport:
        "Na tej paczce nie ma już aktywnego paszportu, który można oznaczyć jako nieużyty.",
      notExamined: "Najpierw zbadaj rośliny w tej paczce i zaznacz to.",
      sentInPast:
        "Paszport roślin musi jechać z roślinami, więc nie można go zrobić po ich wyjeździe. Zapytaj inspektora zdrowia roślin, co zrobić, albo popraw datę wysłania, jeśli była błędna.",
      notLate:
        "Późniejsze notatki są tylko dla wysyłek, które wyjechały w przeszłości bez paszportu roślin.",
      notSent:
        "Te rośliny oznaczono już jako nigdy niewysłane, więc tej wysyłki nie można zmienić ani dać jej paszportu.",
      alreadyNotSent: "Ta wysyłka jest już oznaczona jako nigdy niewysłana.",
      issued:
        "Dla tej wysyłki wystawiono paszport, więc nie można jej usunąć. Musi zostać w Twoich danych.",
      dateWithPassport:
        "Te rośliny mają paszport, więc wybierz dzień od daty jego wystawienia do dzisiaj.",
      alreadySent:
        "Dzień wysłania tych roślin już minął, więc ich paszportu nie można oznaczyć jako nieużyty. Jeśli nie wyjechały, otwórz wysyłkę i naciśnij „Te rośliny nie wyjechały”.",
      reasonNeeded:
        "Napisz, dlaczego rośliny nie wyjechały. Ich paszport zostanie zachowany z tym powodem.",
      previewChanged:
        "Dane paszportu się zmieniły. Obejrzyj podgląd jeszcze raz przed wystawieniem.",
      cannotIssue:
        "Jedna ze skrzynek w tej paczce nie może jeszcze mieć paszportu. Otwórz paszport roślin skrzynki, aby zobaczyć, czego brakuje, na przykład numeru rejestracyjnego szkółki.",
      badRequest:
        "Podaj, do kogo jadą rośliny, i włóż do każdej paczki co najmniej jedną skrzynkę.",
      generic: "Nie udało się tego zapisać. Spróbuj ponownie.",
    },
    recipientMismatchOne:
      "Faktura {invoices} jest wystawiona na {customers}, a nie na {recipient}. Sprawdź odbiorcę, jeśli to nie dostawa do osoby trzeciej.",
    recipientMismatchMany:
      "Faktury {invoices} są wystawione na {customers}, a nie na {recipient}. Sprawdź odbiorcę, jeśli to nie dostawa do osoby trzeciej.",
    chosenRecipientFallback: "wybranego odbiorcę",
    multipleCustomersWarning:
      "Te pozycje z faktur należą do różnych klientów ({customers}). Sprawdź przed zapisaniem, czy powinny jechać w jednej wysyłce.",
    latePassportNotice:
      "Te rośliny wyjechały {date}. Paszport roślin musi jechać z nimi, więc nie można go już zrobić. Zapytaj inspektora zdrowia roślin, co zrobić.",
    blocked: {
      ownSiteDistance:
        "Najpierw wybierz, czy tereny są do 10 mil (16 km) od siebie, czy dalej.",
      homeGardener:
        "Zaznacz pole powyżej, aby potwierdzić, że ten klient z numerem VAT kupuje do własnego ogrodu, albo wybierz „Do firmy”.",
      recipient: "Najpierw wybierz klienta lub wpisz, do kogo jadą rośliny.",
      overdrawn: "Najpierw zmniejsz ilości większe niż stan skrzynek.",
      packages:
        "Najpierw wybierz do każdej paczki skrzynkę i co najmniej 1 roślinę.",
    },
    notFound: "Nie znaleziono tej wysyłki.",
    detailLoadError: "Nie udało się wczytać tej wysyłki. Spróbuj ponownie.",
    previewLoadError:
      "Nie udało się wczytać podglądu paszportu. Spróbuj ponownie.",
    sentOnSaveError: "Nie udało się zmienić daty wysłania. Spróbuj ponownie.",
    notSentSaveError: "Nie udało się tego zapisać. Spróbuj ponownie za chwilę.",
    lateActionRequired:
      "Napisz, co zrobiono w sprawie tego brakującego paszportu.",
    lateActionSaveError: "Nie udało się zapisać notatki. Spróbuj ponownie.",
    confirmRemove:
      "Usunąć wysyłkę {number}? Zrób to tylko, jeśli zapisano ją przez pomyłkę.",
    trayWords: "{code} · {plant} · jest {qty}",
    trayWordsWithPlace: "{code} · {plant} · jest {qty} · {place}",
    packagesCount: {
      one: "1 paczka",
      few: "{count} paczki",
      many: "{count} paczek",
      other: "{count} paczek",
    },
    passportsToIssueCount: {
      one: "1 paszport do wystawienia",
      few: "{count} paszporty do wystawienia",
      many: "{count} paszportów do wystawienia",
      other: "{count} paszportów do wystawienia",
    },
    backToConsignments: "Wróć do wysyłek",
    detailSummary: "{kind}: {sentTo}, {day}",
    neverSentAria: "Rośliny nie wyjechały",
    neverSentHeading: "Te rośliny nie opuściły szkółki",
    lateNoteAria: "Zapisana notatka o spóźnionym paszporcie",
    lateNoteHeading: "Notatka o spóźnionym paszporcie z dnia {day}",
    pastGapAria: "Brak paszportu roślin",
    pastGapRecordedOn: "Dawny brak zapisano {day}",
    recordedByAt: "Zapis: {by}, {at}.",
    recordedByOnly: "Zapis: {by}.",
    recordedAtOnly: "Zapisano {at}.",
    hideDateChange: "Ukryj zmianę daty",
    correctDateSent: "Popraw datę wysłania",
    changeDateSent: "Zmień datę wysłania",
    updateWhatWasDone: "Zaktualizuj, co zrobiono",
    recordWhatWasDone: "Zapisz, co zrobiono",
    correctDateSentHint:
      "Wybierz dzień, w którym rośliny naprawdę wyjeżdżają. Stara data zostaje w Twoich danych.",
    dateWithPassportHint:
      "Paszport wystawiono {day}, więc wybierz dzień od tej daty do dzisiaj. Stara data zostaje w Twoich danych.",
    dateReasonLabel: "Dlaczego ją zmieniasz? (opcjonalnie)",
    dateReasonPlaceholder: "Kurier przyjechał dzień później",
    dateChangesHeading: "Zmiany daty wysłania",
    dateChanged: "{by}: zmiana z {before} na {after}, {at}.",
    changeReason: "Powód: {reason}",
    saveDateSent: "Zapisz datę wysłania",
    actionDateLabel: "Data działania",
    whatWasDoneLabel: "Co zrobiono?",
    whatWasDonePlaceholder:
      "Rozmowa z inspektorem APHA, sprawdzenie śladu partii i powiadomienie klienta.",
    saveWhatWasDone: "Zapisz, co zrobiono",
    packageHeading: "Paczka {number}",
    lineDetailPlain: "partia {code}, z {tray}",
    lineDetailInvoice:
      "partia {code}, z {tray}, sprzedana na fakturze {invoice}",
    lineDetailInvoiceCustomer:
      "partia {code}, z {tray}, sprzedana na fakturze {invoice} ({customer})",
    propagatingWarningDetail:
      "Materiał rozmnożeniowy roślin ozdobnych (także nasiona, sadzonki w multiplatach, sadzonki pędowe i młode rośliny) oraz niektóry materiał owocowy i warzywny musi też jechać z osobnym dokumentem dostawcy. Paszport roślin go nie zastępuje.",
    passportCaption: "Paszport paczki {number}",
    passportPreviewCaption: "Podgląd paszportu paczki {number}",
    issuedOn: "Wystawiono {day}",
    printPassport: "Drukuj paszport",
    markNotUsed: "Oznacz jako nieużyty",
    voidReasonLabel: "Dlaczego nie użyto tego paszportu?",
    voidReasonPlaceholder: "Zły klient wybrany przed wysyłką",
    voidDateLabel: "Data",
    voidKeepNote:
      "Paszport zostaje w rejestrze jako Nieużyty i zwalnia te rośliny, aby można było wystawić nowy.",
    saveAsNotUsed: "Zapisz jako nieużyty",
    voidReasonRequired:
      "Przed zapisaniem wpisz, dlaczego nie użyto tego paszportu.",
    activeGrowthCheck:
      "Te rośliny rosną tu bez przerwy od co najmniej dwóch tygodni pod osłonami lub czterech tygodni na zewnątrz. W razie wątpliwości zostaw to puste, a paszport pokaże kraj, z którego przyjechały.",
    loadingPreview: "Wczytywanie podglądu paszportu…",
    refreshPreview: "Odśwież podgląd paszportu",
    previewPassport: "Zobacz podgląd paszportu",
    confirmMissingReceivedPassport:
      "Rozumiem, że nie zapisano paszportu od dostawcy, i mimo to chcę wydać ten paszport.",
    confirmAuthorisation:
      "Potwierdzam, że nasze upoważnienie fitosanitarne jest dziś ważne.",
    confirmExamined:
      "Rośliny w tej paczce zostały właśnie zbadane i nadają się do wysyłki",
    findingsLabel: "Uwagi (opcjonalnie)",
    findingsPlaceholder: "Nie widać szkodników ani chorób",
    checkPreviewFirst:
      "Najpierw sprawdź podgląd. Wydanego paszportu nie da się zmienić.",
    issueBlockedPreview:
      "Najpierw usuń powyższe problemy z paszportem i odśwież podgląd.",
    issueBlockedAuth:
      "Zaznacz pole powyżej, aby potwierdzić, że wasze upoważnienie fitosanitarne jest ważne.",
    issueBlockedMissingReceived:
      "Zaznacz pole powyżej, aby potwierdzić wydanie bez otrzymanego paszportu dostawcy.",
    issueBlockedExamined:
      "Zaznacz pole powyżej, aby potwierdzić zbadanie roślin w tej paczce.",
    issuePassportButton: "Wydaj paszport",
    onePassportFootnote:
      "Jeden paszport obejmuje każdą paczkę: raz część B, a potem razem nazwa botaniczna, kod i pochodzenie każdej partii. Badanie jest zapisywane przy każdej skrzynce z Twoim imieniem i nazwiskiem.",
    plantsNeverWentButton: "Te rośliny nie wyjechały",
    removeConsignment: "Usuń tę wysyłkę",
    dateSentLabel: "Data wysłania",
    notSentConfirmBody:
      "Oznacz tę wysyłkę jako niewysłaną, aby nie liczyła się jako wysłana ani jako bez paszportu. Paszporty oznaczone jako niewykorzystane zostają w rejestrze fitosanitarnym.",
    notSentWithPassportBody:
      "Ta wysyłka przestanie się liczyć jako wysłana. Jej paszporty zostaną oznaczone jako nieużyte, z dzisiejszą datą i podanym powodem, i zostaną w rejestrze fitosanitarnym.",
    notSentReasonLabel: "Dlaczego nie wyjechały? (opcjonalnie)",
    notSentReasonNeededLabel: "Dlaczego nie wyjechały?",
    notSentReasonPlaceholder: "Klient anulował zamówienie przed wysyłką",
    confirmPlantsNeverWent: "Potwierdź, że rośliny nie wyjechały",
    propagatingWarningNew:
      "Jeśli to materiał rozmnożeniowy roślin ozdobnych (także nasiona, rozsada w multiplatach, sadzonki lub młode rośliny) albo określony materiał rozmnożeniowy roślin owocowych lub warzyw, przygotuj osobny dokument dostawcy, który pojedzie z roślinami. Paszport go nie zastępuje.",
    howAreTheyGoing: "Jak będą transportowane?",
    withinTenMiles: "Do 10 mil (16 km, ta sama rejestracja)",
    overTenMiles: "Ponad 10 mil (16 km, lub inna rejestracja)",
    passportNeededLead: "Potrzebny jest paszport.",
    noPassportNeededLead: "Paszport nie jest potrzebny.",
    customersLoadError:
      "Nie udało się wczytać listy klientów. Nadal możesz wpisać, do kogo jadą rośliny, albo spróbować ponownie.",
    goingTo: "Odbiorca",
    notOnCustomerList: "Ktoś spoza listy klientów",
    recipientNameLabel: "Nazwa",
    recipientNamePlaceholder: "Do kogo jadą rośliny",
    vatCustomerNotice:
      "{name} ma numer VAT ({vat}), więc wygląda na firmę. Rośliny dla firmy potrzebują brytyjskiego paszportu roślin, nawet przy odbiorze osobistym.",
    confirmHomeGardener:
      "Potwierdzam, że te rośliny są do własnego ogrodu osoby prywatnej, a nie dla firmy, ogrodnika urządzającego tereny, sklepu, gminy ani organizacji charytatywnej.",
    goingOn: "Data wyjazdu",
    notesOptional: "Notatki (opcjonalnie)",
    notesPlaceholder: "Kurier, numer zamówienia…",
    bothStockAndInvoicedFailed:
      "Nie udało się wczytać skrzynek ani roślin już zafakturowanych, więc nie można jeszcze wybrać roślin do wysłania. Spróbuj ponownie.",
    stockLoadFailed:
      "Nie udało się wczytać skrzynek, więc nie można jeszcze wybrać roślin do wysłania. Spróbuj ponownie.",
    invoicedLoadFailed:
      "Nie udało się wczytać roślin już zafakturowanych. Spróbuj ponownie, jeśli ich potrzebujesz.",
    doesntTakeOffTray:
      "Rośliny mogą pochodzić ze skrzynek albo z faktury sprzedaży, jeśli są już zafakturowane. Zapisanie wysyłki nie zdejmuje roślin ze skrzynki. Aby to zrobić, naciśnij „Sprzedane” przy skrzynce albo wybierz skrzynkę na fakturze sprzedaży.",
    noCountedTrays:
      "Nie ma policzonych skrzynek, z których można wysłać rośliny.",
    trayLabel: "Skrzynka",
    chooseOption: "Wybierz…",
    inTraysGroup: "W skrzynkach",
    alreadyInvoicedGroup: "Już zafakturowane",
    plantsLabel: "Rośliny",
    removeTray: "Usuń tę skrzynkę",
    overdrawnError:
      "W tej skrzynce jest {holds}, mniej niż potrzeba do wszystkich paczek.",
    addAnotherTray: "Dodaj kolejną skrzynkę",
    removePackage: "Usuń tę paczkę",
    addAnotherPackage: "Dodaj kolejną paczkę",
    recordConsignment: "Zapisz wysyłkę",
    searchLabel: "Szukaj wysyłek",
    searchPlaceholder: "Klient lub numer",
    pastGapsHeading: "Dawne braki",
    pastGapsIntro:
      "Wysyłki, które wyjechały bez paszportu roślin i mają zapisane dalsze działanie. Zostają w historii i nigdy nie są usuwane.",
    actionRecordedOn: "działanie zapisano {day}",
    notSentHeading: "Rośliny, które nie wyjechały",
    notSentIntro:
      "Wysyłki anulowane przed wyjazdem. Nie liczą się jako wysłane, a paszporty oznaczone jako niewykorzystane zostają w rejestrze fitosanitarnym.",
    plantsNeverWentTag: "rośliny nie wyjechały",
    emptyTitle: "Nie ma jeszcze wysyłek.",
    emptyBody:
      "Zapisz wysyłkę, gdy nadajesz rośliny do innej firmy lub pocztą, aby wystawić dla nich dokumenty UK Plant Passport.",
    recordFirstConsignment: "Zapisz pierwszą wysyłkę",
    noSearchMatches: "Żadna wysyłka nie pasuje do tego wyszukiwania.",
    recordedOnByThisConsignmentNo:
      "Zapisano {notSentAt}, zapisujący: {notSentBy}. Powód: {notSentReason} Ta wysyłka nie liczy się już jako wysłana ani jako bez paszportu.",
    recordedOnByThisConsignmentNo2:
      "Zapisano {notSentAt}, zapisujący: {notSentBy}. Ta wysyłka nie liczy się już jako wysłana ani jako bez paszportu.",
    recordedOnThisConsignmentNoLonger:
      "Zapisano {notSentAt}: {notSentReason} Ta wysyłka nie liczy się już jako wysłana ani jako bez paszportu.",
    recordedOnThisConsignmentNoLonger2:
      "Zapisano {notSentAt}. Ta wysyłka nie liczy się już jako wysłana ani jako bez paszportu.",
    anyPassportsMarkedNotUsedStay:
      "Paszporty oznaczone jako niewykorzystane zostają w rejestrze fitosanitarnym.",
    recorded: "Zapisano.",
    notUsed: "Nieużyty",
    passportIssuedMarkedNotUsedOn:
      "{notUsed}: paszport wydany {issuedOn}, oznaczony jako niewykorzystany {voidedOn} ({voidReason}).",
    passportIssuedMarkedNotUsedOn2:
      "{notUsed}: paszport wydany {issuedOn}, oznaczony jako niewykorzystany {voidedOn}.",
    passportIssued: "{notUsed}: paszport wydany {issuedOn} ({voidReason}).",
    passportIssued2: "{notUsed}: paszport wydany {issuedOn}.",
    ukPlantPassportsCoverGreatBritain:
      "Brytyjskie paszporty roślin obowiązują tylko w Wielkiej Brytanii bez Irlandii Północnej.",
    sendingPlantsToNorthernIrelandNeeds:
      "Wysłanie roślin do Irlandii Północnej wymaga północnoirlandzkiej etykiety fitosanitarnej (NIPHL) lub świadectwa fitosanitarnego. Ten adres lub notatka wygląda na kod pocztowy z Irlandii Północnej (BT).",
    sendingPlantsToNorthernIrelandNeeds2:
      "Wysłanie roślin do Irlandii Północnej wymaga północnoirlandzkiej etykiety fitosanitarnej (NIPHL) lub świadectwa fitosanitarnego.",
    invoice: "Faktura {invoiceNumber}",
    wentWithoutAPassport: "Wysłano bez paszportu",
    passportsIssued: "Paszporty wydane",
  },
  passports: {
    problems: {
      notExamined: "Najpierw zbadaj rośliny i zaznacz to w polu.",
      authorisationUnconfirmed:
        "Przed wystawieniem tego paszportu potwierdź, że Twoje upoważnienie jest dziś aktualne.",
      missingReceivedPassportUnconfirmed:
        "Dla tych roślin nie zapisano paszportu dostawcy. Przed wydaniem zaznacz pole powyżej, aby to potwierdzić.",
      alreadyVoided: "Ten paszport jest już oznaczony jako niewykorzystany.",
      tooMany: "W tej skrzynce nie ma już tylu roślin. Sprawdź liczbę.",
      changed:
        "Część D zmieniła się od otwarcia, więc nic nie wydano. Sprawdź paszport powyżej, a potem go wydaj.",
      cannotIssue:
        "Coś uniemożliwia wydanie tego paszportu. Otwórz go ponownie, aby zobaczyć co.",
      badRequest: "Podaj, dokąd jadą rośliny, używając mniej niż 200 znaków.",
      generic: "Nie udało się wydać paszportu. Spróbuj ponownie.",
    },
    hints: {
      blocked: "Najpierw uzupełnij to, czego brakuje powyżej.",
      needIssuedTo: "podaj, dokąd jadą rośliny",
      needExamined: "zaznacz, że zostały zbadane",
      needAuthorisation: "potwierdź, że wasze upoważnienie jest ważne",
      needMissingReceived:
        "potwierdź, że chcesz wydać paszport bez otrzymanego paszportu",
      toIssue: "Aby go wydać, {steps}.",
      range: "Może obejmować od 1 do {available} roślin.",
    },
    issueHeading: "Paszporty wydane tutaj",
    draftLoadError: "Nie udało się wczytać danych paszportu. Spróbuj ponownie.",
    saleFailedAfterPassport:
      "Paszport został wydany, ale nie udało się zapisać sprzedaży ze skrzynki. Zapisz sprzedaż osobno.",
    issueNetworkError:
      "Nie udało się wydać paszportu. Sprawdź połączenie i spróbuj ponownie.",
    previewCaption: "Paszport, który zostanie wydany",
    confirmActiveGrowth:
      "Potwierdzam, że te rośliny aktywnie rosły przez czas opisany powyżej. Zostaw puste, aby zachować pierwotny kraj.",
    xylellaUncheckedCaution:
      "Nikt nie podał, czy ta roślina jest żywicielem Xylella, więc jest tak traktowana. Sprawdź to w Roślinach.",
    howManyLabel: "Ile roślin obejmuje",
    overMaxMessage:
      "Jest tu tylko {available}. Wpisz liczbę od 1 do {available} albo policz skrzynkę.",
    trayHas: "W tej skrzynce jest {available}.",
    goingTo: "Odbiorca",
    goingToPlaceholder: "Firma, do której jadą rośliny",
    confirmExamined:
      "Te rośliny zostały właśnie zbadane i nadają się do wysyłki",
    previewFootnote:
      "Najpierw sprawdź podgląd powyżej. Wydanego paszportu nie da się zmienić, a badanie jest zapisywane przy skrzynce z Twoim imieniem i nazwiskiem.",
    loadBothError:
      "Nie udało się wczytać danych paszportu roślin. Spróbuj ponownie za chwilę.",
    loadDraftError:
      "Nie udało się sprawdzić danych nowego paszportu, więc nie można go jeszcze wydać. Spróbuj ponownie.",
    loadIssuedError:
      "Nie udało się wczytać wydanych paszportów. Spróbuj ponownie.",
    issueStartButton: "Wydaj paszport",
    checkingCanIssue: "Sprawdzanie, czy można wydać paszport…",
    voidReasonPlaceholder: "Zły klient lub rośliny nie wyjechały",
    voidKeepNote:
      "Paszport zostaje w Twoim rejestrze oznaczony jako „Niewykorzystany” i nigdy nie jest usuwany.",
    noneIssuedYet: "Dla tych roślin nie wydano jeszcze żadnych paszportów.",
    screenTitle: "Paszporty roślin",
    receivedHeading: "Otrzymane z roślinami",
    receivedLoadError:
      "Nie udało się wczytać otrzymanych paszportów. Spróbuj ponownie.",
    prefillError:
      "Nie udało się wstępnie uzupełnić danych paszportu. Nadal możesz przepisać je z etykiety.",
    savedAskedNote:
      "Zapisano datę zapytania do dostawcy. Gdy paszport nadejdzie, zapisz go tutaj.",
    savedPhytoNote: "Zapisano świadectwo fitosanitarne {number}.",
    certificate: {
      correct: "Popraw to świadectwo",
      reasonLabel: "Dlaczego je zmieniasz?",
      reasonPlaceholder: "Numer został źle przepisany",
      keptNote:
        "Stare świadectwo zostaje w rejestrze fitosanitarnym z podanym powodem.",
      save: "Zapisz poprawkę",
      remove: "Usuń to świadectwo",
      removeConfirm:
        "Usunąć to świadectwo? Dopóki nie dodasz innego, nie będzie tu żadnego świadectwa.",
      reasonNeeded: "Napisz, dlaczego zmieniasz lub usuwasz to świadectwo.",
      alreadyRecorded:
        "Świadectwo jest już tu zapisane. Aby je zmienić, prześledź partię lub otwórz torebkę nasion i naciśnij „Popraw to świadectwo”.",
      gone: "To świadectwo zostało już usunięte.",
      changesHeading: "Zmienione lub usunięte świadectwa",
      replaced:
        "{by}: świadectwo {before} zastąpiono świadectwem {after}, {at}.",
      removed: "{by}: usunięto świadectwo {before}, {at}.",
    },
    askedValidationError: "Sprawdź datę zapytania do dostawcy.",
    phytoValidationError: "Podaj numer i datę świadectwa fitosanitarnego.",
    copiedConfirmError:
      "Zaznacz pole, aby potwierdzić, że te dane są przepisane z etykiety paszportu roślin dostawcy.",
    receivedSaveError: "Sprawdź datę oraz części A, B i D.",
    statusUpdateError:
      "Nie udało się zaktualizować tego paszportu. Spróbuj ponownie.",
    receivedQuestion: "Czy z tymi roślinami przyszedł paszport roślin?",
    modeYes: "Tak, przepisz go z etykiety dostawcy",
    modeAsked: "Nie, wysłano zapytanie do dostawcy",
    modePhyto: "Przyszły ze świadectwem fitosanitarnym (import bezpośredni)",
    dateAsked: "Data zapytania",
    noteOptional: "Notatka (opcjonalnie)",
    askedPlaceholder: "Wysłano e-mail do dostawcy o paszport",
    phytoNumberLabel: "Numer świadectwa fitosanitarnego",
    phytoDateLabel: "Data świadectwa",
    copyDirectlyNote:
      "Przepisz te dane bezpośrednio z etykiety paszportu roślin dostawcy. Części B i D nie są uzupełniane z Twoich danych.",
    suppliersLoadError:
      "Nie udało się wczytać listy dostawców. Wróć i otwórz ponownie Paszporty roślin.",
    supplierLabel: "Dostawca",
    chooseSupplier: "Wybierz…",
    dateReceived: "Data otrzymania",
    partALabel: "A: Nazwa botaniczna",
    partBLabel: "B: Numer rejestracyjny (z etykiety)",
    supplierHint: "Zapisane dane dostawcy podają {partB} (sprawdź etykietę).",
    partCLabel: "C: Kod identyfikowalności",
    partDLabel: "D: Pochodzenie (z etykiety)",
    batchHint: "Zapisane dane partii podają {partD} (sprawdź etykietę).",
    partELabel: "E (jeśli jest)",
    copiedConfirmTick:
      "Dane są przepisane z etykiety paszportu roślin dostawcy",
    saveDateAsked: "Zapisz datę zapytania",
    saveCertificate: "Zapisz świadectwo",
    savePassport: "Zapisz paszport",
    copiedBlockedStatus:
      "Przed zapisaniem zaznacz pole powyżej, aby potwierdzić, że dane są przepisane z etykiety paszportu roślin dostawcy.",
    addReceivedButton: "Dodaj otrzymany paszport",
    receivedCaption: "Paszport otrzymany od: {supplier}",
    receivedSummaryTail: "od: {supplier}, {day}",
    plantsChangedCaution:
      "Od tego czasu te rośliny przesadzono, więc ten paszport już ich nie obejmuje. Wydaj powyżej nowy, zanim sprzedasz je tam, gdzie jest potrzebny.",
    noneReceivedYet: "Dla tych roślin nie zapisano otrzymanych paszportów.",
    seedFields: {
      boughtInAria: "Otrzymany paszport roślin",
      seedAria: "Paszport roślin dla nasion",
      boughtInIntro:
        "Poszukaj UK Plant Passport na etykiecie lub dowodzie dostawy. Kupione rośliny do sadzenia potrzebują paszportu dostawcy przy przewozie po Wielkiej Brytanii.",
      seedIntro:
        "Poszukaj UK Plant Passport na torebce nasion lub w dokumentach dostawcy. Nasiona objęte przepisami (na przykład pomidora, papryki, chili, słonecznika jednorocznego, cebuli, pora, grochu i fasoli) potrzebują paszportu dostawcy, gdy są przewożone do siewu po Wielkiej Brytanii.",
      boughtInNeedSupplier:
        "Wybierz dostawcę w „Pochodzenie”, aby można było powiązać z nim paszport.",
      seedNeedSupplier:
        "Jeśli te nasiona są kupione, wybierz dostawcę w „Pochodzenie”, aby można było powiązać z nim paszport.",
      addPlantsPassport: "Dodaj paszport roślin",
      addSeedPassport: "Dodaj paszport nasion",
      addLaterHint:
        "Jeśli nie masz pod ręką paszportu dostawcy, możesz dodać go później w paszportach roślin przy skrzynce albo w Brakujących danych.",
      legend: "Co jest napisane w paszporcie?",
      plantsArrivedLabel: "Kiedy przyjechały rośliny?",
      seedArrivedLabel: "Kiedy przyszły nasiona?",
      partA: "Część A, nazwa botaniczna",
      partB: "Część B, numer rejestracyjny",
      partCBoughtIn: "Część C, kod identyfikowalności (jeśli jest)",
      partCSeed: "Część C, kod identyfikowalności",
      partD: "Część D, dwuliterowy kod pochodzenia",
      partE: "Część E, jeśli jest w paszporcie",
      addLaterButton: "Dodaj paszport później",
      checkPlantsLink: "Sprawdź, które rośliny potrzebują paszportu",
      checkSeedsLink: "Sprawdź, które nasiona potrzebują paszportu",
    },
  },
  resolve: {
    categories: {
      SeedBalanceUncertain: {
        label: "Stan torebek nasion",
        shortLabel: "Stan torebek nasion",
        help: "Część torebki wysiano bez mierzenia, ile zużyto. Potwierdź, ile jeszcze zostało w torebce.",
      },
      SeedPlantUnmatched: {
        label: "Nasiona bez rośliny",
        shortLabel: "Nasiona bez rośliny",
        help: "Te wysiane torebki nasion nie są jeszcze dopasowane do rośliny z Twojej listy.",
      },
      SeedPassportMissing: {
        label: "Brakujące paszporty",
        shortLabel: "Paszporty",
        help: "Dla tych kupionych roślin i nasion objętych przepisami trzeba zapisać otrzymany UK Plant Passport, aby APHA mogła prześledzić pochodzenie.",
      },
      TrayUncounted: {
        label: "Niepoliczone skrzynki",
        shortLabel: "Niepoliczone skrzynki",
        help: "Te siewki rosną od ponad trzech tygodni i nikt ich nie policzył.",
      },
      BatchProvenanceGap: {
        label: "Skąd pochodzą partie",
        shortLabel: "Pochodzenie",
        help: "Tym partiom brakuje powiązania z magazynem nasion, dostawcą lub fakturą od dostawcy.",
      },
      BatchCostMissing: {
        label: "Brakujące koszty partii",
        shortLabel: "Koszty partii",
        help: "Te partie nie mają jeszcze zapisanego kosztu nasion ani roślin.",
      },
      PlantBotanicalMissing: {
        label: "Nazwy botaniczne",
        shortLabel: "Nazwy botaniczne",
        help: "Te rosnące rośliny potrzebują pełnej nazwy botanicznej (rodzaj i gatunek albo rodzaj z dopiskiem sp.) do części A UK Plant Passport.",
      },
      PlantXylellaUnchecked: {
        label: "Kontrole Xylella",
        shortLabel: "Kontrole Xylella",
        help: "Potwierdź dla każdej aktywnej rośliny, czy może przenosić Xylella fastidiosa. Wymagają tego kontrole APHA i zasady pochodzenia w paszporcie roślin.",
      },
    },
    presets: {
      halfFixed: "Została połowa (0,5)",
      threeQuartersFixed: "Zostały trzy czwarte (0,75)",
      quarterFixed: "Została jedna czwarta (0,25)",
      half: "Została połowa ({amount})",
      amountLeft: "Zostało: {amount}",
    },
    validation: {
      enterRemaining: "Wpisz, ile zostało w torebce.",
      enterPositive: "Wpisz zero lub liczbę dodatnią.",
      enterMinimum:
        "Wpisz zero, jeśli torebka jest pusta, albo co najmniej 0,001.",
      mustBeLess: "Pozostała ilość musi być mniejsza niż przed siewem.",
      minUsedEach:
        "Po odjęciu zużytej ilości musi zostać co najmniej 0,001 na każdy niezmierzony siew.",
      seedsPerPacket:
        "Wpisz całkowitą liczbę nasion w torebce albo zostaw puste.",
    },
    provenanceGap: {
      missingSeedStock:
        "Partia z nasion bez powiązania z torebką nasion ani fakturą.",
      missingSupplier:
        "Kupionym roślinom brakuje powiązania z dostawcą lub fakturą.",
      missingInvoiceBoughtIn:
        "Kupione rośliny nie są jeszcze powiązane z fakturą od dostawcy.",
      missingInvoiceOther: "Jeszcze bez powiązania z fakturą od dostawcy.",
      missingOrigin: "Brakuje kraju pochodzenia do UK Plant Passport.",
      fallback: "Brakuje dostawcy lub źródła.",
    },
    stages: {
      Sown: "Wysiano",
      Germinated: "Wykiełkowało",
      PrickedOut: "Przepikowano",
      PottedOn: "Przesadzono do doniczek",
      Ready: "Gotowe",
      Cuttings: "Sadzonki",
      BoughtIn: "Zakupione",
      Growing: "Uprawa",
    },
    batchDetail: {
      noStartNoTray: "Nie jest teraz w żadnej skrzynce.",
      noStartOneTray: "Jest w skrzynce {trays}.",
      noStartManyTrays: "Jest w skrzynkach {trays}.",
      boughtInNoTray: "Przyjechała {day} i nie jest teraz w żadnej skrzynce.",
      boughtInOneTray: "Przyjechała {day} i jest w skrzynce {trays}.",
      boughtInManyTrays: "Przyjechała {day} i jest w skrzynkach {trays}.",
      cuttingsNoTray:
        "Sadzonki pobrano {day} i nie ma ich teraz w żadnej skrzynce.",
      cuttingsOneTray: "Sadzonki pobrano {day} i są w skrzynce {trays}.",
      cuttingsManyTrays: "Sadzonki pobrano {day} i są w skrzynkach {trays}.",
      sownNoTray: "Wysiano ją {day} i nie jest teraz w żadnej skrzynce.",
      sownOneTray: "Wysiano ją {day} i jest w skrzynce {trays}.",
      sownManyTrays: "Wysiano ją {day} i jest w skrzynkach {trays}.",
    },
    bulkEmptyError:
      "Nie udało się zaktualizować jednej z torebek nasion. Odświeżanie listy.",
    loadError:
      "Nie udało się pobrać brakujących danych. Spróbuj ponownie za minutę.",
    fallbacks: {
      unmatchedSeedPacket: "Torebka nasion bez rośliny",
    },
    unmeasuredFallback: "Z tej torebki wysiano nasiona bez mierzenia ilości.",
    alreadyUpdated:
      "Ta torebka nasion jest już zaktualizowana, więc nie ma jej na tej liście.",
    balanceBadRequest:
      "Sprawdź pozostałą ilość i liczbę nasion w torebce, a potem spróbuj ponownie.",
    balanceSaveError:
      "Nie udało się zapisać tej ilości. Spróbuj ponownie za minutę.",
    markedEmptyDone: "{label}: oznaczono jako puste i zużyte.",
    confirmDiscard:
      "Oznaczyć tę torebkę nasion jako wyrzuconą? Nie będzie już liczona jako nasiona do siewu.",
    discardError:
      "Nie udało się oznaczyć tej torebki jako wyrzuconej. Spróbuj ponownie.",
    choosePlantFirst: "Najpierw wybierz roślinę z listy.",
    plantMatchBadRequest:
      "Nie udało się powiązać tej rośliny. Wybierz aktywną roślinę i spróbuj ponownie.",
    plantMatchError:
      "Nie udało się zapisać tego dopasowania. Spróbuj ponownie.",
    copyFallback: "Zaznacz i skopiuj powyższą wiadomość.",
    phytoRequired: "Podaj numer i datę świadectwa fitosanitarnego.",
    passportFieldsRequired:
      "Sprawdź dostawcę, datę otrzymania oraz części A, B i D paszportu.",
    passportSaveError:
      "Sprawdź dostawcę, datę otrzymania i części paszportu (A, B i D są wymagane).",
    countInvalid:
      "Wpisz liczbę całkowitą, co najmniej 1 roślinę, albo otwórz skrzynkę, aby zapisać utratę wszystkich roślin.",
    confirmNotKnown:
      "Zapisać, że nikt nie wie, ile kosztowała ta partia? Nie będzie uwzględniana w kosztach i zysku, a ponieważ nie jest teraz w żadnej skrzynce, nie da się tego później zmienić.",
    enrichError:
      "Nie udało się uzupełnić nazw botanicznych. Spróbuj ponownie za minutę.",
    enrichNoneFound: {
      one: "Nie znaleziono automatycznie gatunku dla tej rośliny. Wybierz go z list roślin albo wpisz poniżej rodzaj i gatunek.",
      few: "Nie znaleziono automatycznie gatunku dla tych {count} roślin. Wybierz go z list roślin albo wpisz poniżej rodzaj i gatunek.",
      many: "Nie znaleziono automatycznie gatunku dla tych {count} roślin. Wybierz go z list roślin albo wpisz poniżej rodzaj i gatunek.",
      other:
        "Nie znaleziono automatycznie gatunku dla tych {count} roślin. Wybierz go z list roślin albo wpisz poniżej rodzaj i gatunek.",
    },
    botanicalValidation:
      "Wpisz rodzaj i gatunek albo rodzaj z dopiskiem „sp.”.",
    botanicalSaveError:
      "Nie udało się zapisać tej nazwy botanicznej. Spróbuj ponownie.",
    speciesLinkError: "Nie udało się powiązać tego gatunku. Spróbuj ponownie.",
    xylellaSaveError:
      "Nie udało się zapisać tej kontroli Xylella. Spróbuj ponownie.",
    xylellaBulkError:
      "Nie udało się zapisać kontroli Xylella. Spróbuj ponownie.",
    xylellaAutoError:
      "Nie udało się przeprowadzić automatycznych kontroli Xylella. Spróbuj ponownie za minutę.",
    xylellaAutoAlreadyDone:
      "Dla każdej aktywnej rośliny podano już, czy jest żywicielem Xylella.",
    xylellaAutoNoneFound: {
      one: "Dla tej rośliny nie dało się automatycznie ustalić żywicielstwa Xylella. Oznacz każdą poniżej.",
      few: "Dla tych {count} roślin nie dało się automatycznie ustalić żywicielstwa Xylella. Oznacz każdą poniżej.",
      many: "Dla tych {count} roślin nie dało się automatycznie ustalić żywicielstwa Xylella. Oznacz każdą poniżej.",
      other:
        "Dla tych {count} roślin nie dało się automatycznie ustalić żywicielstwa Xylella. Oznacz każdą poniżej.",
    },
    checkingMissing: "Szukanie brakujących danych…",
    emptyOwner: "Wszystko jest uzupełnione. Teraz niczego nie brakuje.",
    emptyStaff: "Nie ma teraz danych, które trzeba uzupełnić.",
    intro: "Uzupełnij tutaj to, czego brakuje, bez opuszczania listy.",
    filterAria: "Filtruj brakujące dane według rodzaju",
    confirmAllEmpty: "Potwierdź, że puste ({count})",
    markAllSingleEmpty: "Oznacz pojedyncze torebki jako puste ({count})",
    enrichingBotanical: "Uzupełnianie nazw botanicznych…",
    autoFillBotanical: "Uzupełnij nazwy botaniczne",
    checkingXylella: "Sprawdzanie żywicieli Xylella…",
    autoCheckXylella: "Sprawdź żywicieli Xylella",
    confirmAllNotXylella: "Potwierdź, że nie są żywicielami Xylella ({count})",
    markNonHighRiskNotHosts:
      "Oznacz rośliny bez wysokiego ryzyka jako nieżywicielskie ({count})",
    supplierNotSet: "Nie podano dostawcy",
    botanicalNone: "Nie zapisano jeszcze nazwy botanicznej.",
    botanicalNoneInTrays: {
      one: "Nie zapisano jeszcze nazwy botanicznej. Rośnie w skrzynce {trays}.",
      few: "Nie zapisano jeszcze nazwy botanicznej. Rośnie w skrzynkach {trays}.",
      many: "Nie zapisano jeszcze nazwy botanicznej. Rośnie w skrzynkach {trays}.",
      other:
        "Nie zapisano jeszcze nazwy botanicznej. Rośnie w skrzynkach {trays}.",
    },
    growingInTrays: {
      one: "Rośnie w skrzynce {trays}",
      few: "Rośnie w skrzynkach {trays}",
      many: "Rośnie w skrzynkach {trays}",
      other: "Rośnie w skrzynkach {trays}",
    },
    inYourPlantList: "Na Twojej liście roślin",
    highRiskNote:
      "Żywiciel wysokiego ryzyka Xylella fastidiosa w Wielkiej Brytanii. Sprawdź i potwierdź przed wydaniem UK Plant Passport.",
    emptyMarkFinished: "Pusta, oznacz jako zużytą",
    otherAmountLeft: "Zostało inaczej",
    openSeedDetails: "Otwórz dane nasion",
    amountLeftUnit: "Pozostała ilość ({unit})",
    approxSeedsPerPacket: "Nasion w torebce, około (opcjonalnie)",
    searchForDescription: "Szukaj „{description}”",
    matchToPlantLabel: "Dopasuj do rośliny",
    matchToPlantSearch:
      "Przeszukaj swoje rośliny lub dodaj jedną z list roślin",
    supplierMessageIntro: "Wiadomość, którą możesz wysłać dostawcy:",
    askedNotePlaceholder: "E-mail wysłany do działu sprzedaży",
    staysOpenUntilArrives:
      "To pozostaje otwarte, dopóki paszport nie nadejdzie i nie zostanie zapisany.",
    phytoPlaceholder: "np. NL-PHYTO-2026-88",
    copyPartBDNote:
      "Przepisz części B i D bezpośrednio z etykiety paszportu roślin dostawcy. Nie są uzupełniane z danych dostawcy ani partii.",
    chooseSupplierOption: "Wybierz dostawcę…",
    partALabel: "Część A (nazwa botaniczna)",
    partAPlaceholder: "Solanum lycopersicum",
    partBLabel: "Część B (rejestracja dostawcy z etykiety)",
    partCLabel: "Część C (kod identyfikowalności)",
    partDLabel: "Część D (kraj pochodzenia z etykiety)",
    partELabel: "Część E (opcjonalnie, jeśli jest)",
    recordReceivedPassport: "Zapisz otrzymany paszport",
    howManyPlantsLabel: "Ile jest roślin?",
    sayWhereFrom: "Podaj, skąd pochodzi",
    matchFromPlantLists: "Wybierz z list roślin",
    chooseSpeciesLabel: "Wybierz gatunek tej rośliny",
    botanicalInputLabel: "Nazwa botaniczna (rodzaj i gatunek)",
    botanicalInputPlaceholder: "np. Rudbeckia hirta lub Primula sp.",
    saveBotanicalName: "Zapisz nazwę botaniczną",
    yesXylellaHost: "Tak, żywiciel Xylella",
  },
  resolveGuideUi: {
    whyThisMatters: "Dlaczego to ważne",
    whatToLookOutFor: "Na co zwrócić uwagę",
    officialGuidance: "Oficjalne wskazówki i dalsza lektura",
  },
  resolveGuides: {
    SeedBalanceUncertain: {
      title: "Potwierdzanie stanu wysianych torebek nasion",
      summary:
        "Sprawdź torebki, z których siano bez liczenia nasion lub ważenia, aby Magazyn nasion był dokładny.",
      whyItMatters:
        "Gdy sieje się całymi torebkami lub bez liczenia, Hortiplanner czeka, aż sprawdzisz torebkę, zanim oznaczy ją jako pustą lub podzieli jej koszt między wysiane partie.",
      step1:
        "Obejrzyj torebkę w magazynie nasion i sprawdź, czy zostało w niej coś do użycia.",
      step2:
        "Naciśnij „Pusta, oznacz jako zużytą”, jeśli nie zostało nic do wysiewu, albo naciśnij „Zostało inaczej” i wpisz, ile opakowań, nasion lub gramów zostało.",
      step3:
        "Jeśli kilka pojedynczych torebek wysiano w całości, użyj paska na górze tej listy, aby oznaczyć je wszystkie jako puste.",
    },
    SeedPlantUnmatched: {
      title: "Dopasowanie wysianych torebek nasion do listy roślin",
      summary:
        "Powiąż każde wysiane opakowanie nasion z rośliną z Twojej listy, aby jej nazwa botaniczna, wskazówki uprawowe i zasady paszportowe szły w parze z uprawą.",
      whyItMatters:
        "Na fakturach od dostawców często widnieją kody produktów obok skróconych nazw. Powiązanie opakowania z rośliną z Twojej listy dodaje jej nazwę botaniczną i pozwala Hortiplannerowi sprawdzić, czy obowiązują zasady UK Plant Passport lub Xylella.",
      step1:
        "Wyszukaj w każdym wierszu pasującą roślinę z Twojej listy roślin.",
      step2:
        "Jeśli rośliny nie ma jeszcze na Twojej liście, dodaj ją prosto z wyszukiwarki wraz z nazwą botaniczną i stawką VAT.",
      step3:
        "Gdy w tekście faktury są dodatkowe kody opakowań, dokładnie sprawdź gatunek i odmianę w opisie.",
    },
    SeedPassportMissing: {
      title: "Zapisywanie otrzymanych UK Plant Passports",
      summary:
        "Przepisz części od A do D z etykiety, torebki nasion lub dowodu dostawy, aby można było ustalić, skąd przyjechały rośliny.",
      whyItMatters:
        "Kupione rośliny do sadzenia i niektóre nasiona objęte przepisami (na przykład pomidora, papryki, chili, słonecznika jednorocznego, cebuli, pora, grochu, fasoli, rzepy, brukwi i rzepaku) wymagają UK Plant Passport w handlu w Wielkiej Brytanii. Hortiplanner sprawdza to, co zapisujesz, aby szkółka była gotowa na wizytę APHA.",
      step1:
        "Poszukaj ramki UK Plant Passport (części A, B, C i D) na etykiecie, torebce nasion lub dokumentach dostawy.",
      step2:
        "Wpisz nazwę botaniczną (część A), numer rejestracyjny APHA dostawcy bez przedrostka GB (część B), kod partii lub identyfikowalności (część C, jeśli jest) i dwuliterowy kod kraju (część D). Potem zaznacz, że dane zostały przepisane z etykiety dostawcy.",
      step3:
        "Jeśli paszport nie przyszedł, wybierz „Nie, wysłano zapytanie do dostawcy”, aby zapisać datę zapytania i skopiować wiadomość z przypomnieniem (sprawa zostaje otwarta, dopóki paszport nie nadejdzie). Przy imporcie bezpośrednim wybierz „Przyszły ze świadectwem fitosanitarnym (import bezpośredni)” i wpisz numer oraz datę świadectwa.",
      link1:
        "GOV.UK: Wydawanie paszportów roślin w handlu w Wielkiej Brytanii (po angielsku)",
      link2:
        "GOV.UK: Lista roślin i nasion wymagających UK Plant Passport (po angielsku)",
    },
    TrayUncounted: {
      title: "Liczenie skrzynek po wschodach",
      summary:
        "Policz skrzynki po wschodach, gdy siewki są już dość duże, aby stany były wiarygodne.",
      whyItMatters:
        "Skrzynki obsiane na wagę, całymi torebkami lub bez liczenia nie mają liczby roślin, dopóki ktoś ich nie policzy. Liczenie aktualizuje liczbę żywych roślin, wschody i koszt jednej rośliny w partii.",
      step1:
        "Wpisz, ile roślin jest w skrzynce, i naciśnij „Zapisz liczbę”, albo naciśnij „Otwórz skrzynkę”, aby ją sprawdzić lub przepikować siewki.",
      step2:
        "Jeśli pikujesz część skrzynki w „Zapisz pracę”, policz to, co przenosisz, i wybierz „Zostaw niepoliczone”, jeśli na liczenie reszty jest za wcześnie.",
      step3:
        "Jeśli nic nie wzeszło, naciśnij „Otwórz skrzynkę” i oznacz rośliny jako utracone, aby skrzynka zamknęła się czysto.",
    },
    BatchProvenanceGap: {
      title: "Zapisywanie, skąd pochodzi każda partia",
      summary:
        "Powiąż każdą partię z dostawcą, fakturą od dostawcy lub własnymi nasionami, aby pochodzenie dało się prześledzić bez przerw.",
      whyItMatters:
        "Kontrole APHA i zasady kraju pochodzenia w UK Plant Passport wymagają wiedzy, skąd pochodził materiał wyjściowy i kiedy trafił do szkółki.",
      step1:
        "Przy nasionach lub kupionej rozsadzie powiąż partię z torebką w Magazynie nasion lub z pozycją zapisanej faktury od dostawcy.",
      step2:
        "Jeśli partia jest z własnych nasion lub z resztek bez faktury, zapisz to wprost razem z krajem pochodzenia (zwykle GB).",
      step3:
        "Po powiązaniu sprawdź, czy wpisano kraj pochodzenia do części D, aby kolejne paszporty dobrze liczyły czas pobytu.",
    },
    BatchCostMissing: {
      title: "Uzupełnianie kosztów partii",
      summary:
        "Zapisz, ile kosztowały nasiona lub kupione rośliny, aby koszty i marże były dokładne.",
      whyItMatters:
        "Hortiplanner liczy koszt jednej rośliny i zysk z partii na podstawie wydatku na nasiona lub rozsadę oraz doniczek, podłoża i etykiet. Partie bez kosztu sprawiają, że dane finansowe są niepełne.",
      step1:
        "Wpisz całą kwotę (z VAT, jeśli był doliczony) za nasiona lub kupione rośliny, od których zaczęła się ta partia.",
      step2:
        "Jeśli były z własnych zapasów i nic nie kosztowały albo faktura zaginęła, zaznacz brak kosztu lub koszt nieznany, a partia zniknie z tej listy.",
      step3:
        "Jeśli faktura jest już w Zakupach, powiąż z nią partię zamiast wpisywać koszt drugi raz.",
    },
    PlantBotanicalMissing: {
      title: "Dodawanie nazw botanicznych do UK Plant Passports",
      summary:
        "Zapisz rodzaj i gatunek każdej aktywnej uprawy, aby paszporty miały poprawną część A.",
      whyItMatters:
        "Każdy UK Plant Passport musi mieć w części A nazwę botaniczną (rodzaj i gatunek albo rodzaj z dopiskiem „sp.”, gdy gatunek jest mieszany lub nieznany). Dzięki nazwom botanicznym Hortiplanner sam rozpoznaje też żywicieli Xylella i nasiona objęte przepisami.",
      step1:
        "Naciśnij „Uzupełnij nazwy botaniczne”, aby wyszukać nazwy botaniczne na podstawie opisów opakowań i list roślin.",
      step2:
        "Jeśli brakuje dopasowania lub jest niejasne, naciśnij „Wybierz z list roślin” w tym wierszu i wyszukaj po nazwie zwyczajowej lub botanicznej.",
      step3:
        "Sprawdź, czy pisownia zawiera rodzaj i gatunek, na przykład Solanum lycopersicum lub Lavandula angustifolia.",
      link1:
        "GOV.UK: Wydawanie paszportów roślin w handlu w Wielkiej Brytanii (po angielsku)",
      link2:
        "GOV.UK: Lista roślin wymagających UK Plant Passport (po angielsku)",
    },
    PlantXylellaUnchecked: {
      title: "Sprawdzanie, czy rośliny mogą przenosić Xylella fastidiosa",
      summary:
        "Potwierdź dla każdej aktywnej rośliny, czy jest żywicielem objętym przepisami, aby Hortiplanner stosował właściwe zasady pochodzenia w UK Plant Passport.",
      whyItMatters:
        "Xylella fastidiosa to groźna bakteryjna choroba roślin, która nie występuje w Zjednoczonym Królestwie. Zatyka przewody doprowadzające wodę w łodygach i liściach, powodując przypalenie liści, więdnięcie i zamieranie setek roślin, ziół i drzew. Przenosi się między roślinami przez owady wysysające soki, takie jak pienik ślinianka (Philaenus spumarius). Według zasad GB Plant Passport żywiciele wysokiego ryzyka ({genera}) muszą rosnąć w Wielkiej Brytanii przez pełny rok, zanim będzie można podać GB jako kraj pochodzenia.",
      step1:
        "Hortiplanner sam porównuje jednoznaczne nazwy botaniczne z listą GB żywicieli wysokiego ryzyka. Naciśnij „Sprawdź żywicieli Xylella”, jeśli starsze, niesprawdzone rośliny mają już nazwy botaniczne.",
      step2:
        "Ręczne sprawdzenie jest potrzebne tylko wtedy, gdy brakuje nazwy botanicznej lub jest niejednoznaczna (na przykład Salvia sp. lub Prunus sp.).",
      step3:
        "Jeśli roślina należy do rodzaju lub gatunku wysokiego ryzyka, wybierz „Tak, żywiciel Xylella”, a Hortiplanner sprawdzi rok wzrostu w GB przy wydawaniu paszportów. W innym razie naciśnij „Nie, to nie żywiciel” albo użyj paska dla roślin bez wysokiego ryzyka.",
      urgentNote:
        "Jeśli na gatunku żywicielskim zobaczysz niewyjaśnione przypalenia liści, brązowe brzegi, więdnięcie lub zamieranie pędów, natychmiast odizoluj partię, nie przenoś jej, nie sprzedawaj i nie opryskuj, i zgłoś to do APHA pod numerem 0300 1000 313 lub przez Defra Plant Health Portal.",
      photo1Alt:
        "Liście oleandra (Nerium oleander) z brązowymi przypaleniami idącymi od końców i brzegów do środka, wywołanymi przez Xylella fastidiosa.",
      photo1Caption:
        "Przypalenie liści Nerium oleander: zatkane przewody wodne odcinają wodę od brzegów liści, zostawiając wyraźne brązowe pasy.",
      photo1Credit: "Zdjęcie: Pompilid (CC BY-SA 3.0)",
      photo2Alt:
        "Drzewa oliwne z suchymi, zwiędłymi liśćmi i ogołoconymi pędami, zamierające przez Xylella fastidiosa.",
      photo2Caption:
        "Zamierające pędy i suche liście drzew oliwnych (Olea europaea), jednego z gatunków wysokiego ryzyka w GB.",
      photo2Credit: "Zdjęcie: Sjor (CC BY-SA 4.0)",
      photo3Alt:
        "Zbliżenie pienika ślinianki (Philaenus spumarius), pospolitego owada ssącego sok, który przenosi Xylella fastidiosa.",
      photo3Caption:
        "Pienik ślinianka (Philaenus spumarius), pospolity w Zjednoczonym Królestwie owad wysysający soki roślinne, który może przenosić Xylella między roślinami żywicielskimi.",
      photo3Credit: "Zdjęcie: Charles J. Sharp (CC BY-SA 4.0)",
      link1:
        "GOV.UK: Wydawanie paszportów roślin w handlu w Wielkiej Brytanii (po angielsku)",
      link2:
        "GOV.UK: Rośliny objęte przepisami wymagające UK Plant Passport (po angielsku)",
      link3: "Defra Plant Health Portal: Xylella fastidiosa",
      link4:
        "Defra Plant Health Portal: Zgłoś podejrzenie szkodnika lub choroby (po angielsku)",
      link5: "Wikipedia: Xylella fastidiosa",
    },
  },
  resolveQueue: {
    bulkConfirmedEmptyInMissingDetails:
      "Potwierdzono zbiorczo jako puste w Brakujących danych",
    markedSinglePacketLotsAsEmpty: {
      one: "Oznaczono {count} pojedynczą torebkę jako pustą i zużytą.",
      few: "Oznaczono {count} pojedyncze torebki jako puste i zużyte.",
      many: "Oznaczono {count} pojedynczych torebek jako puste i zużyte.",
      other: "Oznaczono {count} pojedynczych torebek jako puste i zużyte.",
    },
    seedPacket: "Torebka nasion",
    seedLot: "Partia nasion",
    seedlings: "Siewki",
    tray: "{plantName}, skrzynka {containerLabel}",
    batch: "Partia",
    batch2: "{plantName}, partia {traceabilityCode}",
    plant: "Roślina",
    unmeasuredSowings: {
      one: "Niezmierzony siew: {part}.",
      few: "Niezmierzone siewy: {parts}.",
      many: "Niezmierzone siewy: {parts}.",
      other: "Niezmierzone siewy: {parts}.",
    },
    updatedToLeft: "Zaktualizowano: {label}, zostało {parsedAmount}.",
    discardedFromMissingDetails: "Wyrzucono w Brakujących danych",
    isMarkedAsDiscarded: "{item}: oznaczono jako wyrzucone.",
    isNowMatchedToAPlant: "{item}: dopasowano do rośliny.",
    messageCopied: "Skopiowano wiadomość.",
    recordedThatYouAskedTheSupplier:
      "Zapisano zapytanie do dostawcy o {item}. To pozostaje otwarte, dopóki paszport nie nadejdzie.",
    recordedPhytosanitaryCertificateFor:
      "Zapisano świadectwo fitosanitarne {ppCertNumber}: {item}.",
    recordedTheReceivedPlantPassportFor:
      "Zapisano otrzymany paszport roślin: {item}.",
    countedPlantsIn: {
      one: "Policzono {count} roślinę w {label}",
      few: "Policzono {count} rośliny w {label}",
      many: "Policzono {count} roślin w {label}",
      other: "Policzono {count} roślin w {label}",
    },
    savedPlantsInTrayOnThis: {
      one: "Zapisano {count} roślinę w skrzynce {label} na tym urządzeniu.",
      few: "Zapisano {count} rośliny w skrzynce {label} na tym urządzeniu.",
      many: "Zapisano {count} roślin w skrzynce {label} na tym urządzeniu.",
      other: "Zapisano {count} roślin w skrzynce {label} na tym urządzeniu.",
    },
    savedPlantsInTray: {
      one: "Zapisano {count} roślinę w skrzynce {label}.",
      few: "Zapisano {count} rośliny w skrzynce {label}.",
      many: "Zapisano {count} roślin w skrzynce {label}.",
      other: "Zapisano {count} roślin w skrzynce {label}.",
    },
    someoneElseHasAlreadyAnsweredFor:
      "Ktoś już odpowiedział w sprawie partii {traceabilityCode}, więc nie ma jej na tej liście.",
    theCostForBatchCouldntBe:
      "Nie udało się zapisać kosztu partii {traceabilityCode}. Spróbuj ponownie za minutę.",
    batchIsSavedAsCostingNothing:
      "Zapisano, że partia {traceabilityCode} nic nie kosztowała.",
    theCostOfBatchIsSaved: "Koszt partii {traceabilityCode} jest zapisany.",
    youveSaidNobodyKnowsWhatBatch:
      "Zapisano, że nikt nie wie, ile kosztowała partia {traceabilityCode}.",
    filledInBotanicalNamesForAll: {
      one: "Uzupełniono nazwę botaniczną dla 1 rośliny.",
      few: "Uzupełniono nazwy botaniczne dla wszystkich {count} roślin.",
      many: "Uzupełniono nazwy botaniczne dla wszystkich {count} roślin.",
      other: "Uzupełniono nazwy botaniczne dla wszystkich {count} roślin.",
    },
    updatedPlants: {
      one: "Zaktualizowano {count} roślinę.",
      few: "Zaktualizowano {count} rośliny.",
      many: "Zaktualizowano {count} roślin.",
      other: "Zaktualizowano {count} roślin.",
    },
    stillNeedASpeciesCheck: {
      one: "{count} nadal wymaga sprawdzenia gatunku.",
      few: "{count} nadal wymagają sprawdzenia gatunku.",
      many: "{count} nadal wymaga sprawdzenia gatunku.",
      other: "{count} nadal wymaga sprawdzenia gatunku.",
    },
    botanicalNameSavedAs: "{item}: zapisano nazwę botaniczną {raw}.",
    matchedTo: "{item}: dopasowano do {scientificName}.",
    markedAsAXylellaHost: "{item}: oznaczono jako żywiciela Xylella.",
    markedAsNotAXylellaHost: "{item}: oznaczono, że to nie żywiciel Xylella.",
    confirmedNonHighRiskPlantsAs: {
      one: "Potwierdzono, że 1 roślina bez wysokiego ryzyka nie jest żywicielem Xylella.",
      few: "Potwierdzono, że {count} rośliny bez wysokiego ryzyka nie są żywicielami Xylella.",
      many: "Potwierdzono, że {count} roślin bez wysokiego ryzyka nie jest żywicielami Xylella.",
      other:
        "Potwierdzono, że {count} roślin bez wysokiego ryzyka nie jest żywicielami Xylella.",
    },
    markedWhether1PlantIsA:
      "Automatycznie oznaczono 1 roślinę: żywiciel Xylella lub nie.",
    markedWhetherAllPlantsAreXylella:
      "Automatycznie oznaczono wszystkie rośliny ({updated}): żywiciel Xylella lub nie.",
    markedWhetherPlantsAreXylellaHosts: {
      one: "Automatycznie oznaczono {count} roślinę: żywiciel Xylella lub nie.",
      few: "Automatycznie oznaczono {count} rośliny: żywiciel Xylella lub nie.",
      many: "Automatycznie oznaczono {count} roślin: żywiciel Xylella lub nie.",
      other:
        "Automatycznie oznaczono {count} roślin: żywiciel Xylella lub nie.",
    },
    missingDetails: "Brakujące dane",
    all: "Wszystko ({totalCount})",
    singlePacketSowingsNeedTheirEmpty:
      "Siewy z jednej torebki, przy których trzeba potwierdzić, że torebka jest pusta: {count}.",
    growingPlantsNeedAFullBotanical: {
      one: "{count} rosnąca roślina potrzebuje pełnej nazwy botanicznej do UK Plant Passport.",
      few: "{count} rosnące rośliny potrzebują pełnej nazwy botanicznej do UK Plant Passport.",
      many: "{count} rosnących roślin potrzebuje pełnej nazwy botanicznej do UK Plant Passport.",
      other:
        "{count} rosnących roślin potrzebuje pełnej nazwy botanicznej do UK Plant Passport.",
    },
    plantsHaveClearBotanicalNamesSo: {
      one: "{count} roślina ma jednoznaczną nazwę botaniczną, więc możemy automatycznie oznaczyć, czy jest żywicielem Xylella.",
      few: "{count} rośliny mają jednoznaczne nazwy botaniczne, więc możemy automatycznie oznaczyć, czy są żywicielami Xylella.",
      many: "{count} roślin ma jednoznaczne nazwy botaniczne, więc możemy automatycznie oznaczyć, czy są żywicielami Xylella.",
      other:
        "{count} roślin ma jednoznaczne nazwy botaniczne, więc możemy automatycznie oznaczyć, czy są żywicielami Xylella.",
    },
    unmarkedPlantsAreNotOnThe:
      "Nieoznaczone rośliny spoza listy GB żywicieli Xylella wysokiego ryzyka: {count}.",
    excludesHighRiskXylellaHosts:
      "Bez żywicieli Xylella wysokiego ryzyka: {GB_HIGH_RISK_XYLELLA_SUMMARY}.",
    startedWithAlreadyMeasured:
      "Na początku {initialAmount} · już zmierzono {usedAmount}.",
    startedWith: "Na początku {initialAmount}.",
    lot: "Partia {sourceReference}",
    sowBy: "Wysiać do {sowBy}",
    askedSupplierOn:
      "Zapytanie do dostawcy {supplierPassportAskedOn}: {supplierPassportAskedNote}.",
    askedSupplierOn2: "Zapytanie do dostawcy {supplierPassportAskedOn}.",
    sinceSownBatch:
      "{stage} od {stageSince} · Wysiano: {sownSummary} · {locationName} · Partia {traceabilityCode}",
    sinceSown:
      "{stage} od {stageSince} · Wysiano: {sownSummary} · {locationName}",
    sinceSownBatch2:
      "{stage} od {stageSince} · Wysiano: {sownSummary} · Partia {traceabilityCode}",
    sinceSown2: "{stage} od {stageSince} · Wysiano: {sownSummary}",
    sinceBatch:
      "{stage} od {stageSince} · {locationName} · Partia {traceabilityCode}",
    since: "{stage} od {stageSince} · {locationName}",
    sinceBatch2: "{stage} od {stageSince} · Partia {traceabilityCode}",
    since2: "{stage} od {stageSince}",
    sownBatch:
      "{stage} · Wysiano: {sownSummary} · {locationName} · Partia {traceabilityCode}",
    sown: "{stage} · Wysiano: {sownSummary} · {locationName}",
    sownBatch2: "{stage} · Wysiano: {sownSummary} · Partia {traceabilityCode}",
    sown2: "{stage} · Wysiano: {sownSummary}",
    batch3: "{stage} · {locationName} · Partia {traceabilityCode}",
    batch4: "{stage} · Partia {traceabilityCode}",
    supplier: "{startedAt} Dostawca: {supplierName}.",
    currentlyOnlyOneWordGrowingIn: {
      one: "Obecnie „{botanicalName}” (tylko jedno słowo). Rośnie w skrzynce {trays}.",
      few: "Obecnie „{botanicalName}” (tylko jedno słowo). Rośnie w skrzynkach {trays}.",
      many: "Obecnie „{botanicalName}” (tylko jedno słowo). Rośnie w skrzynkach {trays}.",
      other:
        "Obecnie „{botanicalName}” (tylko jedno słowo). Rośnie w skrzynkach {trays}.",
    },
    currentlyOnlyOneWord: "Obecnie „{botanicalName}” (tylko jedno słowo).",
    growingInTrays: {
      one: "{botanicalName} · Rośnie w skrzynce {trays}",
      few: "{botanicalName} · Rośnie w skrzynkach {trays}",
      many: "{botanicalName} · Rośnie w skrzynkach {trays}",
      other: "{botanicalName} · Rośnie w skrzynkach {trays}",
    },
    inYourPlantList: "{botanicalName} · Na Twojej liście roślin",
    confirmedEmptyInMissingDetails:
      "Potwierdzono jako puste w Brakujących danych",
    discardPacket: "Wyrzuć torebkę",
    saveBalance: "Zapisz ilość",
    savePlant: "Zapisz roślinę",
    openBatch: "Otwórz partię",
    copyMessage: "Skopiuj wiadomość",
    dateYouAsked: "Data zapytania",
    noteOptional: "Notatka (opcjonalnie)",
    supplier2: "Dostawca",
    dateReceived: "Data otrzymania",
    copyFromLabel: "Przepisz z etykiety",
    supplierRecordSaysCheckTheLabel:
      "Zapisane dane dostawcy podają {ppHintPartB} (sprawdź etykietę).",
    lotNumber: "Numer partii",
    eGGbOrNl: "np. GB lub NL",
    batchRecordSaysCheckTheLabel:
      "Zapisane dane partii podają {ppHintPartD} (sprawdź etykietę).",
    saveDateAsked: "Zapisz datę zapytania",
    savePassport: "Zapisz paszport",
    saveCount: "Zapisz liczbę",
    openTray: "Otwórz skrzynkę",
    whatTheCostWithVat: "Koszt z VAT (£): {source}",
    saveCost: "Zapisz koszt",
    itCostNothing: "Nic nie kosztowało",
    iDontKnow: "Nie wiem",
    use: "Użyj „{suggestedBotanicalName}”",
    noNotAHost: "Nie, to nie żywiciel",
  },
  resolveFilterGuide: {
    hideGuide: "Ukryj poradnik",
    showFullGuide: "Pokaż cały poradnik",
    whatToDoHere: "Co tu zrobić",
    imageDetails: "Informacje o zdjęciu",
  },
  issuePassport: {
    soldFrom: "Sprzedaż z {labelCode}: {what}",
    recordedAsSoldTo: "Zapisano sprzedaż do {issuedTo}: {what}.",
    goingTo: "Odbiorca",
    alsoTakeThesePlantsOffThe: {
      one: "Zdejmij też tę 1 roślinę ze skrzynki jako sprzedaną",
      few: "Zdejmij też te {count} rośliny ze skrzynki jako sprzedane",
      many: "Zdejmij też te {count} roślin ze skrzynki jako sprzedane",
      other: "Zdejmij też te {count} roślin ze skrzynki jako sprzedane",
    },
    issuePassport: "Wydaj paszport",
    thePassportHasBeenIssued: "Paszport został wydany.",
    printItToGoWithThe: "Wydrukuj go i dołącz do roślin. {saleNote}",
    printItToGoWithThe2: "Wydrukuj go i dołącz do roślin.",
    passportIssued: "Paszport wydany {issuedOn}",
    plantsTo: {
      one: "1 roślina dla {issuedTo}, {issuedOn}",
      few: "{count} rośliny dla {issuedTo}, {issuedOn}",
      many: "{count} roślin dla {issuedTo}, {issuedOn}",
      other: "{count} roślin dla {issuedTo}, {issuedOn}",
    },
    plants: {
      one: "1 roślina, {issuedOn}",
      few: "{count} rośliny, {issuedOn}",
      many: "{count} roślin, {issuedOn}",
      other: "{count} roślin, {issuedOn}",
    },
    fromIssuedBy: "Z {labelCode}, wydający: {issuedBy}",
    from: "Z {labelCode}",
    notUsed: "Nieużyty",
    markedNotUsedOn: "Oznaczono jako niewykorzystany {voidedOn}: {voidReason}",
    printPassport: "Drukuj paszport",
    markNotUsed: "Oznacz jako nieużyty",
    date: "Data",
  },
  inspectionReadiness: {
    refresh: "Odśwież",
    eGSam: "np. Sam",
    quickPick: "Szybki wybór:",
    hi: "Cześć {recipientName},",
    hello: "Dzień dobry,",
    note: "Notatka: {note}",
    sending: "Wysyłanie…",
    hideDetails: "Ukryj szczegóły",
    items: {
      one: "1 pozycja",
      few: "{count} pozycje",
      many: "{count} pozycji",
      other: "{count} pozycji",
    },
  },
} as const;
