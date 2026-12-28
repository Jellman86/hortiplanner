export const auth = {
  appName: "Hortiplanner",
  signIn: {
    heading: "Hortiplanner",
    whoIsSigningIn: "Kto się loguje?",
    passwordLabel: "Hasło",
    signInButton: "Zaloguj się",
    signInWithExternal: "Zaloguj przez {name}",
    signInWithPasskey: "Zaloguj kluczem dostępu",
    carryOnWithoutSigningIn: "Kontynuuj bez logowania",
    loadFailed:
      "Nie udało się wczytać opcji logowania. Spróbuj ponownie za chwilę.",
    passkeyStartFailed:
      "Nie udało się rozpocząć logowania kluczem dostępu. Spróbuj ponownie.",
    passkeyNotRecognised: "Ten klucz dostępu nie został rozpoznany.",
    nameSignInFailed:
      "To nie zadziałało. Poproś właściciela o sprawdzenie konta.",
    tooManyPasswordTries:
      "Zbyt wiele błędnych prób. Poczekaj 15 minut albo poproś właściciela o nowe hasło.",
    tooManyDeviceTries:
      "Z tego urządzenia było za dużo błędnych prób. Odczekaj 15 minut i spróbuj ponownie.",
    wrongPassword: "To hasło jest nieprawidłowe.",
    enterName: "Wpisz swoje imię.",
    wrongNameOrPassword: "Ta nazwa lub hasło są nieprawidłowe.",
    signedOutAgain: "Zostałeś wylogowany. Zaloguj się ponownie.",
    signedOutWaiting: {
      one: "Sesja została zakończona. 1 Twój zapis jest zachowany i zostanie wysłany po zalogowaniu.",
      few: "Sesja została zakończona. {count} Twoje zapisy są zachowane i zostaną wysłane po zalogowaniu.",
      many: "Sesja została zakończona. {count} Twoich zapisów jest zachowanych i zostanie wysłanych po zalogowaniu.",
      other:
        "Sesja została zakończona. {count} Twoich zapisów jest zachowanych i zostanie wysłanych po zalogowaniu.",
    },
    otherWaitingNamed: {
      one: "1 zapis z konta {name} jest zachowany na tym urządzeniu i zostanie wysłany, gdy {name} się zaloguje.",
      few: "{count} zapisy z konta {name} są zachowane na tym urządzeniu i zostaną wysłane, gdy {name} się zaloguje.",
      many: "{count} zapisów z konta {name} jest zachowanych na tym urządzeniu i zostanie wysłanych, gdy {name} się zaloguje.",
      other:
        "{count} zapisów z konta {name} jest zachowanych na tym urządzeniu i zostanie wysłanych, gdy {name} się zaloguje.",
    },
    otherWaitingAnonymous: {
      one: "1 wcześniejszy zapis jest zachowany na tym urządzeniu i zostanie wysłany, gdy zaloguje się osoba, która go dodała.",
      few: "{count} wcześniejsze zapisy są zachowane na tym urządzeniu i zostaną wysłane, gdy zaloguje się osoba, która je dodała.",
      many: "{count} wcześniejszych zapisów jest zachowanych na tym urządzeniu i zostanie wysłanych, gdy zaloguje się osoba, która je dodała.",
      other:
        "{count} wcześniejszych zapisów jest zachowanych na tym urządzeniu i zostanie wysłanych, gdy zaloguje się osoba, która je dodała.",
    },
    passwordFormHeading: "Zaloguj się hasłem",
    yourNameLabel: "Twoje imię i nazwisko",
    tapNameFallbackHint:
      "Jeśli zwykle logujesz się, dotykając swojego imienia, poproś właściciela, aby raz zalogował się na tym urządzeniu lub dał Ci hasło.",
  },
  bench: {
    whoIsWorking: "Kto teraz pracuje?",
    digitsEntered: {
      one: "Wpisano {count} cyfrę",
      few: "Wpisano {count} cyfry",
      many: "Wpisano {count} cyfr",
      other: "Wpisano {count} cyfr",
    },
    deleteLastDigit: "Usuń ostatnią cyfrę",
    signInButton: "Zaloguj się",
    thatsNotMe: "To nie ja",
    noBenchPins:
      "Nikt nie ma jeszcze PIN-u do wspólnych urządzeń. Właściciel może je nadać w zakładce Personel.",
    stopBeingStation: "Przestań używać jako wspólnego urządzenia",
    leaveFailed:
      "Nie udało się opuścić tego wspólnego urządzenia. Spróbuj ponownie.",
    tooManyPinTries:
      "Zbyt wiele błędnych prób. Poczekaj 15 minut albo poproś właściciela o ustawienie nowego PIN-u.",
    wrongPin: "Ten PIN jest nieprawidłowy. Spróbuj ponownie.",
    signInFailed: "Nie udało się zalogować. Spróbuj ponownie.",
  },
  setup: {
    heading: "Konfiguracja Hortiplanner",
    intro:
      "Hortiplanner prowadzi zapisy małej szkółki: co siejesz, gdzie to jest, ile kosztowało i kto to kupił. Konfigurujesz go dla swojej szkółki, więc będziesz jej właścicielem. Wybierz hasło lub zapisz klucz dostępu na tym telefonie lub komputerze.",
    rulesNote:
      "Zasady zdrowia roślin w Hortiplannerze dotyczą Anglii i Walii (APHA). Zasady podatków i faktur dotyczą Wielkiej Brytanii.",
    missingCode:
      "Nie wybrano jeszcze kodu instalacji. Osoba, która zainstalowała Hortiplanner, musi dodać go do ustawień serwera i uruchomić serwer ponownie. Instrukcja instalacji pokazuje, jak to zrobić.",
    openSetupGuide: "Otwórz instrukcję instalacji",
    alreadySetUp:
      "Hortiplanner jest już skonfigurowany. Odśwież stronę, aby się zalogować.",
    setupCodeLabel: "Kod konfiguracji",
    setupCodeHint:
      "Kod wybrano podczas instalacji Hortiplannera. Jeśli go nie znasz, zapytaj osobę, która go instalowała.",
    yourNameLabel: "Twoje imię i nazwisko",
    passwordLabel: "Hasło (co najmniej 12 znaków)",
    usePasswordButton: "Użyj tego hasła",
    createPasskeyButton: "Utwórz klucz dostępu",
    wrongSetupCode: "Ten kod konfiguracji jest nieprawidłowy.",
    enterNameAndPassword: "Wpisz imię i hasło mające co najmniej 12 znaków.",
    enterName: "Wpisz swoje imię.",
    didntFinish: "Konfiguracja nie została ukończona. Spróbuj ponownie.",
  },
  invite: {
    heading: "Witaj w Hortiplanner",
    intro: "Zapisz klucz dostępu na telefonie albo wybierz hasło.",
    introInviterNursery:
      "{inviter} zaprasza Cię do zapisów szkółki {nursery}. Będziesz tu zaznaczać, co zrobiono ze skrzynką. Najpierw wybierz sposób logowania.",
    introNursery:
      "Masz zaproszenie do zapisów szkółki {nursery}. Będziesz tu zaznaczać, co zrobiono ze skrzynką. Najpierw wybierz sposób logowania.",
    introInviter:
      "{inviter} zaprasza Cię do zapisów szkółki. Będziesz tu zaznaczać, co zrobiono ze skrzynką. Najpierw wybierz sposób logowania.",
    introGeneric:
      "Masz zaproszenie do zapisów szkółki. Będziesz tu zaznaczać, co zrobiono ze skrzynką. Najpierw wybierz sposób logowania.",
    setUpPasskeyButton: "Skonfiguruj klucz dostępu",
    passwordLabel: "Hasło (co najmniej 8 znaków)",
    usePasswordButton: "Użyj tego hasła",
    expired:
      "To zaproszenie wygasło lub zostało już użyte. Poproś właściciela o nowe.",
    passwordTooShort: "Hasło musi mieć co najmniej 8 znaków.",
    didntFinish: "Nie udało się dokończyć. Spróbuj ponownie.",
  },
  externalProblems: {
    unavailable:
      "Logowanie pracownicze jest teraz niedostępne. Użyj innego sposobu logowania.",
    nameTaken:
      "Ktoś tutaj ma już taką nazwę. Zaloguj się w inny sposób, a potem połącz logowanie pracownicze w swoich ustawieniach.",
    refused:
      "To konto nie może się zalogować. Poproś właściciela o jego sprawdzenie.",
    alreadyLinked:
      "To logowanie pracownicze jest już połączone z kontem innej osoby.",
    generic: "Logowanie nie powiodło się. Spróbuj ponownie.",
  },
  passkeyProblems: {
    cancelled:
      "Anulowano albo klucz dostępu był niedostępny. Spróbuj ponownie.",
    generic: "Wystąpił problem z kluczem dostępu. Spróbuj ponownie.",
  },
} as const;
