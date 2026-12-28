export const settings = {
  assistantSettings: {
    usingFree:
      "Używasz modelu {model}, który jest darmowy. Nie odczytuje zdjęć.",
    usingFreeReadsPhotos:
      "Używasz modelu {model}, który jest darmowy i odczytuje zdjęcia.",
    usingUnder:
      "Używasz modelu {model}, który kosztuje mniej niż 0.1¢ za pytanie. Nie odczytuje zdjęć.",
    usingUnderReadsPhotos:
      "Używasz modelu {model}, który kosztuje mniej niż 0.1¢ za pytanie i odczytuje zdjęcia.",
    usingAbout:
      "Używasz modelu {model}, który kosztuje około {cents}¢ za pytanie. Nie odczytuje zdjęć.",
    usingAboutReadsPhotos:
      "Używasz modelu {model}, który kosztuje około {cents}¢ za pytanie i odczytuje zdjęcia.",
    thisMonth: "{amount} w tym miesiącu",
    thisMonthQuestions: {
      one: "{amount} w tym miesiącu, {count} pytanie",
      few: "{amount} w tym miesiącu, {count} pytania",
      many: "{amount} w tym miesiącu, {count} pytań",
      other: "{amount} w tym miesiącu, {count} pytań",
    },
    theAiAssistantSettingsCouldntBe:
      "Nie udało się wczytać ustawień asystenta AI.",
    openroutersListOfModelsCouldntBe:
      "Nie udało się pobrać listy modeli z OpenRouter. Spróbuj później.",
    under01AQuestion: "mniej niż 0.1¢ za pytanie",
    aboutAQuestion: "około {each}¢ za pytanie",
    thatKeyDoesntLookRightOpenrouter:
      "Ten klucz nie wygląda dobrze. Klucze OpenRouter zaczynają się od sk-or-.",
    yourAiAssistantSettingsCouldntBe:
      "Nie udało się zapisać ustawień asystenta AI. Spróbuj ponownie.",
    theKeyHasBeenTakenAway:
      "Klucz został usunięty, więc Zapytaj Hortiplanner jest wyłączone, dopóki nie dodasz innego.",
    saved: "Zapisano.",
    aiAssistant: "Asystent AI",
    askHortiplannerAnswersQuestionsAboutPlants:
      "Zapytaj Hortiplanner odpowiada na pytania o rośliny i zapisy szkółki oraz ogląda zdjęcia roślin. Korzysta z modelu AI, który wybierasz w OpenRouter. Za zużycie płacisz firmie OpenRouter. Hortiplanner niczego nie dolicza.",
    loadingAiAssistantSettings: "Wczytywanie ustawień asystenta AI…",
    openrouterKey: "Klucz OpenRouter",
    aKeyIsSaved: "Klucz jest zapisany.",
    noKeyHasBeenAddedYet: "Nie dodano jeszcze klucza.",
    itHasSpentOfItsLimit: "Wydano ${spent} z limitu ${limit}.",
    itHasSpentWithNoLimit: "Wydano ${spent}, bez ustawionego limitu.",
    gettingAKey: "Jak zdobyć klucz",
    signUpAtOpenrouterAndAdd: "Załóż konto w OpenRouter i doładuj je.",
    goToOpenrouter: "Przejdź do OpenRouter",
    createAKeyAndGiveIt:
      "Utwórz klucz i ustaw mu miesięczny limit, który Ci odpowiada.",
    pasteItHereItsKeptEncrypted:
      "Wklej go tutaj. Jest przechowywany w postaci zaszyfrowanej i nigdy więcej go nie pokażemy.",
    key: "Klucz",
    savedLeaveBlankToKeepIt: "Zapisany. Zostaw puste, aby go zachować.",
    skOr: "sk-or-…",
    takeTheKeyAway: "Usuń klucz",
    whoCanAsk: "Kto może pytać",
    staffCanAskTooNotOnly: "Pytać może też personel, nie tylko Ty",
    eachPersonCanAskUpTo:
      "Każda osoba może zadać do 40 pytań na godzinę. Prawdziwą granicą wydatków jest limit, który ustawisz dla klucza na openrouter.ai. Domyślnie AI nigdy nie widzi klientów, pieniędzy ani tego, kto zapisał pracę, ale notatki są wysyłane tak, jak je wpisano. Hortiplanner pokazuje Ci, ile kosztowały pytania każdej osoby, ale nigdy ich treści. Gdy ktoś loguje się na własne konto, rozmowy są przechowywane tylko dla tej osoby i nie możesz ich otworzyć. Znajdują się w bazie danych i jej kopiach zapasowych.",
    allowAskHortiplannerToReadNursery:
      "Pozwól funkcji Zapytaj Hortiplanner czytać finanse i zakupy szkółki (tylko właściciel)",
    offByDefaultWhenTurnedOn:
      "Domyślnie wyłączone. Po włączeniu Zapytaj Hortiplanner może odpowiadać na Twoje pytania o finanse, zakupy, faktury sprzedaży, koszty partii, dane kontaktowe dostawców oraz wydane paszporty roślin i wysyłki, gdy korzystasz z własnego urządzenia jako właściciel. Personel i osoby logujące się PIN-em na wspólnym urządzeniu nigdy nie widzą tych danych, a e-mail, telefon i adres klientów nigdy nie są wysyłane.",
    model: "Model",
    youreUsing: "Używasz modelu {model}.",
    chooseOneThenPressSaveEvery:
      "Wybierz jeden i naciśnij Zapisz. Każdy model z listy potrafi wyszukiwać informacje.",
    claudeGeminiGpt: "claude, gemini, gpt…",
    onlyOnesThatReadPhotos: "Tylko te, które odczytują zdjęcia",
    readsPhotos: "{item} · odczytuje zdjęcia",
    noModelsMatchThat: "Żaden model nie pasuje.",
    spentByEachPerson: "Wydatki każdej osoby",
    inAll: "Razem {inAll}",
    nobodyHasAskedAnythingYet: "Nikt jeszcze o nic nie pytał.",
    theseAreInUsDollarsBecause:
      "Kwoty są w dolarach amerykańskich, bo tak rozlicza OpenRouter. Każdy, kto może pytać, widzi koszt własnych pytań.",
  },
  importSpreadsheet: {
    fileHasRows: {
      one: "{file} ma {count} wiersz. Sprawdź, do czego pasuje każda kolumna.",
      few: "{file} ma {count} wiersze. Sprawdź, do czego pasuje każda kolumna.",
      many: "{file} ma {count} wierszy. Sprawdź, do czego pasuje każda kolumna.",
      other:
        "{file} ma {count} wierszy. Sprawdź, do czego pasuje każda kolumna.",
    },
    rowsLeftOut: {
      one: "Pominięty wiersz: {rows}.",
      few: "Pominięte wiersze: {rows}.",
      many: "Pominięte wiersze: {rows}.",
      other: "Pominięte wiersze: {rows}.",
    },
    broughtIn: {
      Plants: {
        one: "Z pliku {file} dodano {count} roślinę.",
        few: "Z pliku {file} dodano {count} rośliny.",
        many: "Z pliku {file} dodano {count} roślin.",
        other: "Z pliku {file} dodano {count} roślin.",
      },
      Suppliers: {
        one: "Z pliku {file} dodano {count} dostawcę.",
        few: "Z pliku {file} dodano {count} dostawców.",
        many: "Z pliku {file} dodano {count} dostawców.",
        other: "Z pliku {file} dodano {count} dostawców.",
      },
      Customers: {
        one: "Z pliku {file} dodano {count} klienta.",
        few: "Z pliku {file} dodano {count} klientów.",
        many: "Z pliku {file} dodano {count} klientów.",
        other: "Z pliku {file} dodano {count} klientów.",
      },
    },
    toBringIn: {
      Plants: {
        one: "{count} nowa roślina do dodania.",
        few: "{count} nowe rośliny do dodania.",
        many: "{count} nowych roślin do dodania.",
        other: "{count} nowych roślin do dodania.",
      },
      Suppliers: {
        one: "{count} nowy dostawca do dodania.",
        few: "{count} nowych dostawców do dodania.",
        many: "{count} nowych dostawców do dodania.",
        other: "{count} nowych dostawców do dodania.",
      },
      Customers: {
        one: "{count} nowy klient do dodania.",
        few: "{count} nowych klientów do dodania.",
        many: "{count} nowych klientów do dodania.",
        other: "{count} nowych klientów do dodania.",
      },
    },
    notYet: {
      Plants: {
        one: "{count} nowa roślina, ale nic nie zostanie zapisane, dopóki wszystkie wiersze nie będą poprawne.",
        few: "{count} nowe rośliny, ale nic nie zostanie zapisane, dopóki wszystkie wiersze nie będą poprawne.",
        many: "{count} nowych roślin, ale nic nie zostanie zapisane, dopóki wszystkie wiersze nie będą poprawne.",
        other:
          "{count} nowych roślin, ale nic nie zostanie zapisane, dopóki wszystkie wiersze nie będą poprawne.",
      },
      Suppliers: {
        one: "{count} nowy dostawca, ale nic nie zostanie zapisane, dopóki wszystkie wiersze nie będą poprawne.",
        few: "{count} nowych dostawców, ale nic nie zostanie zapisane, dopóki wszystkie wiersze nie będą poprawne.",
        many: "{count} nowych dostawców, ale nic nie zostanie zapisane, dopóki wszystkie wiersze nie będą poprawne.",
        other:
          "{count} nowych dostawców, ale nic nie zostanie zapisane, dopóki wszystkie wiersze nie będą poprawne.",
      },
      Customers: {
        one: "{count} nowy klient, ale nic nie zostanie zapisane, dopóki wszystkie wiersze nie będą poprawne.",
        few: "{count} nowych klientów, ale nic nie zostanie zapisane, dopóki wszystkie wiersze nie będą poprawne.",
        many: "{count} nowych klientów, ale nic nie zostanie zapisane, dopóki wszystkie wiersze nie będą poprawne.",
        other:
          "{count} nowych klientów, ale nic nie zostanie zapisane, dopóki wszystkie wiersze nie będą poprawne.",
      },
    },
    bringIn: {
      Plants: {
        one: "Dodaj {count} roślinę",
        few: "Dodaj {count} rośliny",
        many: "Dodaj {count} roślin",
        other: "Dodaj {count} roślin",
      },
      Suppliers: {
        one: "Dodaj {count} dostawcę",
        few: "Dodaj {count} dostawców",
        many: "Dodaj {count} dostawców",
        other: "Dodaj {count} dostawców",
      },
      Customers: {
        one: "Dodaj {count} klienta",
        few: "Dodaj {count} klientów",
        many: "Dodaj {count} klientów",
        other: "Dodaj {count} klientów",
      },
    },
    plants: "Rośliny",
    suppliers: "Dostawcy",
    customers: "Klienci",
    theSpreadsheetColumnsCouldntBeLoaded:
      "Nie udało się wczytać kolumn arkusza. Spróbuj ponownie za chwilę.",
    thatFileHasNoRowsUnder:
      "Ten plik nie ma wierszy pod nagłówkami. Zapisz arkusz jako CSV i spróbuj ponownie.",
    someOfTheseWereAddedBy:
      "Część z nich ktoś właśnie dodał. Sprawdź je jeszcze raz.",
    upTo2000RowsCan: "Naraz można dodać do 2,000 wierszy.",
    thoseRowsCouldntBeCheckedPlease:
      "Nie udało się sprawdzić tych wierszy. Spróbuj ponownie.",
    bringInFromASpreadsheet: "Dodaj z arkusza",
    saveTheSpreadsheetAsCsvFirst:
      "Najpierw zapisz arkusz jako CSV (w Excelu, Numbers lub Arkuszach Google: Eksportuj albo Pobierz, potem CSV). W pierwszym wierszu powinny być nagłówki kolumn. To, co już zapisano, zostanie bez zmian.",
    whatsInIt: "Co zawiera?",
    chooseTheSpreadsheetCsv: "Wybierz arkusz (CSV)",
    optional: "{field} (opcjonalnie)",
    notInTheSpreadsheet: "Brak w arkuszu",
    column: "Kolumna {index}",
    matchMoreColumnsMore: "Dopasuj więcej kolumn (jeszcze {count})",
    chooseTheColumnFor: "Wybierz kolumnę dla: {missing}.",
    areAlreadyRecordedAndWillBe: {
      one: "{count} pozycja jest już zapisana i zostanie bez zmian.",
      few: "{count} pozycje są już zapisane i zostaną bez zmian.",
      many: "{count} pozycji jest już zapisanych i zostanie bez zmian.",
      other: "{count} pozycji jest już zapisanych i zostanie bez zmian.",
    },
    row: "Wiersz {row}:",
    putThemRightInTheSpreadsheet:
      "Popraw je w arkuszu i wybierz go ponownie albo pomiń te wiersze.",
    leaveOutThoseRows: "Pomiń te wiersze",
    checkTheRows: "Sprawdź wiersze",
  },
  staff: {
    signsInWith: {
      password: "Logowanie hasłem.",
      passkey: "Logowanie kluczem dostępu.",
      staffLogin: "Logowanie pracownicze.",
      passwordOrPasskey: "Logowanie hasłem lub kluczem dostępu.",
      passwordOrStaffLogin: "Logowanie hasłem lub logowanie pracownicze.",
      passkeyOrStaffLogin:
        "Logowanie kluczem dostępu lub logowanie pracownicze.",
      anyOfThem: "Logowanie hasłem, kluczem dostępu lub logowanie pracownicze.",
    },
    theStaffListCouldntBeLoaded: "Nie udało się wczytać listy personelu.",
    nobodySignsInSoEveryDevice:
      "Nikt się nie loguje, więc każde urządzenie od razu działa jako zespół szkółki.",
    everyoneSignsInByTappingTheir: "Wszyscy logują się, klikając swoje imię.",
    eachPersonSignsInTheWay:
      "Każda osoba loguje się tak, jak ustawisz to tutaj.",
    everyoneNeedsAPasswordPasskeyOr:
      "Każdy potrzebuje hasła, klucza dostępu lub logowania pracowniczego.",
    theQrCodeCouldntBeDrawn:
      "Nie udało się utworzyć kodu QR, więc udostępnij lub skopiuj link.",
    yourHortiplannerInvitation: "Twoje zaproszenie do Hortiplanner",
    aPinMustBe4To: "PIN musi składać się z 4 do 6 cyfr.",
    aPasswordMustBeAtLeast: "Hasło musi mieć co najmniej 8 znaków.",
    theyTapTheirName: "Klika swoje imię.",
    theySignInByTappingTheir: "Loguje się, klikając swoje imię.",
    tappingTheirNameIsTurnedOff:
      "Klikanie imienia jest wyłączone, więc nadaj tej osobie hasło lub PIN.",
    theySignInWithAShared: "Loguje się tylko PIN-em na wspólnym urządzeniu.",
    theyCantSignInYet: "Nie może się jeszcze zalogować.",
    someoneWithThatNameIsAlready: "Ktoś o tym imieniu już jest na liście.",
    thatPersonCouldntBeAddedJust:
      "Nie udało się dodać tej osoby. Spróbuj ponownie.",
    hasBeenAdded: "Dodano: {addedName}.",
    thatInvitationCouldntBeMadeJust:
      "Nie udało się utworzyć zaproszenia. Spróbuj ponownie.",
    theirNewPinHasBeenSaved: "Nowy PIN został zapisany.",
    thatPinCouldntBeSavedJust: "Nie udało się zapisać PIN-u. Spróbuj ponownie.",
    theirPasswordHasBeenSaved: "Hasło zostało zapisane.",
    thatPasswordCouldntBeSavedJust:
      "Nie udało się zapisać hasła. Spróbuj ponownie.",
    thatTuneIsTooBigUse: "Ta melodia jest za duża. Użyj pliku poniżej 4 MB.",
    thatFileCantBePlayedOn:
      "Tego pliku nie da się odtworzyć na telefonie. Użyj MP3, M4A lub WAV.",
    theTuneCouldntBeSavedPlease:
      "Nie udało się zapisać melodii. Spróbuj ponownie.",
    theSignInTuneHasBeen: "Melodia logowania została zapisana.",
    thatPictureCouldntBeSavedPlease:
      "Nie udało się zapisać tego pliku. Użyj zdjęcia.",
    theirPictureHasBeenSaved: "Zdjęcie zostało zapisane.",
    theirPictureHasBeenRemoved: "Zdjęcie zostało usunięte.",
    thePictureCouldntBeRemovedPlease:
      "Nie udało się usunąć zdjęcia. Spróbuj ponownie.",
    theirSignInTuneHasBeen: "Melodia logowania została usunięta.",
    theTuneCouldntBeRemovedPlease:
      "Nie udało się usunąć melodii. Spróbuj ponownie.",
    nowSignsInByTappingTheir: "{name} loguje się teraz, klikając swoje imię.",
    thatCouldntBeChangedJustNow:
      "Nie udało się tego zmienić. Spróbuj ponownie.",
    willSignInByTappingTheir:
      "{name} będzie logować się, klikając swoje imię, bez hasła. Każdy w sieci szkółki może zrobić to samo.",
    isBackOnTheListSend:
      "{name} znów jest na liście. Wyślij nowe zaproszenie albo ustaw hasło lub PIN do wspólnego urządzenia, aby znów umożliwić logowanie.",
    thatPersonCouldntBeRestoredJust:
      "Nie udało się przywrócić tej osoby. Spróbuj ponownie.",
    personalDetailsAndAskHortiplannerConversatio:
      "Dane osobowe i rozmowy z Hortiplanner zostały usunięte: {name}. Imię pozostaje, bo występuje w zapisach brytyjskich paszportów roślin.",
    theirPersonalDetailsAndAskHortiplanner:
      "Dane osobowe i rozmowy z Hortiplanner zostały usunięte, a imię zastąpione.",
    thosePersonalDetailsCouldntBeRemoved:
      "Nie udało się usunąć tych danych osobowych. Spróbuj ponownie.",
    removeSAskHortiplannerConversationsAnd:
      "Usunąć rozmowy z Hortiplanner i dane osobowe: {name}? Imię występuje w zapisach paszportów roślin, więc zostanie zachowane ze względu na wymaganą prawem identyfikowalność.",
    removeSPersonalDetailsAndAsk:
      "Usunąć dane osobowe i rozmowy z Hortiplanner: {name}, a imię przy dawnych pracach zastąpić napisem „Former staff member”? Tego nie da się cofnąć.",
    hasLeftTheirPasswordSharedDevice:
      "{name} już tu nie pracuje? Hasło, PIN do wspólnego urządzenia, klucze dostępu, logowanie pracownicze, zdjęcie, melodia i tokeny API zostaną usunięte, a logowanie nie będzie możliwe.",
    thereMustAlwaysBeAtLeast:
      "Zawsze musi być co najmniej jeden aktywny właściciel.",
    youCantRemoveYourOwnAccount: "Nie możesz usunąć własnego konta.",
    thatPersonCouldntBeMarkedAs:
      "Nie udało się oznaczyć odejścia tej osoby. Spróbuj ponownie.",
    nowHasOwnerAccess: "{name} ma teraz uprawnienia właściciela.",
    removedOwnerAccessFrom: "{name} nie ma już uprawnień właściciela.",
    giveThisPersonAPasswordPasskey:
      "Zanim nadasz tej osobie uprawnienia właściciela, ustaw jej hasło, klucz dostępu lub logowanie pracownicze.",
    theirOwnerAccessCouldntBeChanged:
      "Nie udało się zmienić uprawnień właściciela.",
    theirOwnerAccessCouldntBeChanged2:
      "Nie udało się zmienić uprawnień właściciela. Spróbuj ponownie.",
    staff: "Personel",
    addAPerson: "Dodaj osobę",
    loadingStaff: "Wczytywanie personelu…",
    youCanChangeThisForThe:
      "{level} Dla całej szkółki zmienisz to w Logowaniu.",
    goToSigningIn: "Przejdź do Logowania",
    name: "Nazwa",
    howTheySignIn: "Sposób logowania",
    justTapTheirName: "Wystarczy kliknąć imię",
    aPasswordYouGiveThem: "Hasło, które ustalasz",
    sendThemAnInvitation: "Wyślij zaproszenie",
    addAndInviteThem: "Dodaj i zaproś",
    passwordAtLeast8Characters: "Hasło (co najmniej 8 znaków)",
    pinForASharedPhoneOr:
      "PIN do wspólnego telefonu lub tabletu (4 do 6 cyfr, opcjonalnie)",
    addThisPerson: "Dodaj tę osobę",
    letThemScanThisWithTheir:
      "Pozwól zeskanować ten kod telefonem albo wyślij link. Działa raz, przez 7 dni.",
    qrCodeOfTheInvitationLink: "Kod QR linku z zaproszeniem",
    share: "Udostępnij",
    copied: "Skopiowano",
    copyLink: "Kopiuj link",
    owner: "Właściciel",
    newPin: "Nowy PIN",
    savePin: "Zapisz PIN",
    newPasswordAtLeastCharacters: "Nowe hasło (co najmniej {value} znaków)",
    savePassword: "Zapisz hasło",
    picture: "Zdjęcie",
    itsShownBesideTheirNameWhen:
      "Widać je obok imienia przy logowaniu, na wspólnym urządzeniu i tutaj. Każdy może zmienić swoje w Moim koncie.",
    changeThePicture: "Zmień zdjęcie",
    chooseAPicture: "Wybierz zdjęcie",
    removeThePicture: "Usuń zdjęcie",
    signInTune: "Melodia logowania",
    itPlaysOnSDeviceEach:
      "{name} słyszy ją na swoim urządzeniu przy każdym logowaniu i może ją wyłączyć. Może to być plik MP3, M4A lub WAV do 4 MB.",
    changeTheTune: "Zmień melodię",
    chooseATune: "Wybierz melodię",
    savingTheTune: "Zapisywanie melodii…",
    playIt: "Odtwórz",
    removeTheTune: "Usuń melodię",
    invitationFor: "Zaproszenie dla: {name}",
    inviteByPhone: "Zaproś przez telefon",
    setPassword: "Ustaw hasło",
    signInByNameOnly: "Logowanie samym imieniem",
    pictureAndTune: "Zdjęcie i melodia",
    aTuneIsSet: ", melodia ustawiona",
    markAsLeft: "Oznacz odejście",
    makeOwner: "Nadaj prawa właściciela",
    removeOwnerAccess: "Odbierz prawa właściciela",
    removeOwnerAccessFromTheyWill:
      "Odebrać uprawnienia właściciela: {name}? Ta osoba nadal będzie zapisywać codzienną pracę, ale straci dostęp do finansów, ustawień i zmieniania list.",
    makeAnOwnerTheyWillBe:
      "Nadać uprawnienia właściciela: {name}? Ta osoba będzie zarządzać miejscami, roślinami, finansami, fakturami, personelem i ustawieniami.",
    confirmRemoval: "Potwierdź odebranie",
    confirmMakeOwner: "Potwierdź nadanie praw",
    peopleWhoHaveLeft: "Osoby, które odeszły",
    welcomeBack: "Przywróć na listę",
    removePersonalDetails: "Usuń dane osobowe",
    personalDetailsRemoved: "Dane osobowe usunięte.",
    personalDetailsRemovedTheirNameIs:
      "Dane osobowe usunięte. Imię pozostaje, bo występuje w zapisach paszportów roślin.",
  },
  printing: {
    inASentence: {
      PlantLabel: "etykiety roślin",
      ContainerLabel: "etykiety skrzynek",
      BenchCard: "karty na stół",
      PlantPassport: "paszporty roślin",
      PackagePassport: "paszporty paczek",
      PlaceLabel: "etykiety miejsc",
      Invoice: "faktury sprzedaży",
    },
    zplZebraCitizenAndPrintersThat: "ZPL: Zebra, Citizen i zgodne drukarki",
    tsplTscAndPrintersThatCopy: "TSPL: TSC i zgodne drukarki",
    plantLabels: "Etykiety roślin",
    plant: "Roślina",
    trayLabels: "Etykiety skrzynek",
    tray: "Skrzynka",
    benchCards: "Karty na stół",
    benchCard: "Karta na stół",
    plantPassports: "Paszporty roślin",
    passport: "Paszport",
    packagePassports: "Paszporty paczek",
    packagePassport: "Paszport paczki",
    placeLabels: "Etykiety miejsc",
    place: "Miejsce",
    selfAdhesiveSticker: "Naklejka samoprzylepna",
    stickInSoilTag: "Etykieta wbijana w podłoże",
    loopLockTieTag: "Etykieta pętelkowa",
    benchCardOrTag: "Karta lub etykieta na stół",
    gapOrNotchBetweenLabels: "Przerwa lub nacięcie między etykietami",
    blackMarkOnTheBacking: "Czarny znacznik na podkładzie",
    continuousRollNoGaps: "Rolka ciągła (bez przerw)",
    thermalTransferResinRibbon: "Termotransfer (taśma żywiczna)",
    directThermalNoRibbonIndoor:
      "Druk termiczny bezpośredni (bez taśmy, do wnętrz)",
    zebraZt230203DpiEthernet: "Zebra ZT230 (203 dpi, Ethernet)",
    industrialMetalPrinterTakes76Mm:
      "Metalowa drukarka przemysłowa. Przyjmuje gilzy 76 mm, taśmy żywiczne 450 m i sztywne etykiety wbijane.",
    zebraZt230: "Zebra ZT230",
    zebraZt230Zt410300DpiEthernet: "Zebra ZT230 / ZT410 (300 dpi, Ethernet)",
    highResolutionIndustrialZebraForFine:
      "Przemysłowa Zebra o wysokiej rozdzielczości do drobnego tekstu, gęstych kodów QR i dużych rolek.",
    zebraZt300Dpi: "Zebra ZT (300 dpi)",
    zebraGx430tZd421t300Dpi: "Zebra GX430t / ZD421t (300 dpi)",
    compactDesktopZebraForPotStickers:
      "Mała biurkowa Zebra do naklejek na doniczki i paszportów roślin.",
    pottingBenchZebra: "Zebra przy stole do przesadzania",
    tscTe310Ttp345300Dpi: "TSC TE310 / TTP-345 (300 dpi, TSPL)",
    aDesktopPrinterThatTakes300:
      "Drukarka biurkowa, która przyjmuje taśmy żywiczne 300 m i używa TSPL.",
    tscLabelPrinter: "Drukarka etykiet TSC",
    citizenClS631300DpiZpl: "Citizen CL-S631 (300 dpi, ZPL)",
    aMetalPrinterThatTakes360:
      "Metalowa drukarka, która przyjmuje taśmy 360 m i grube etykiety wbijane. Zna język Zebry (ZPL).",
    citizenClS631: "Citizen CL-S631",
    usbPrinterViaRaspberryPiP910nd: "Drukarka USB przez Raspberry Pi (p910nd)",
    connectsAUsbLabelPrinterThrough:
      "Łączy drukarkę etykiet USB przez Raspberry Pi na porcie 9100, 9101 lub 9102.",
    benchPrinterPi: "Drukarka na stole (Pi)",
    otherNetworkLabelPrinter: "Inna sieciowa drukarka etykiet",
    chooseTheLanguageResolutionAndPort:
      "Samodzielnie wybierz język, rozdzielczość i port.",
    n200MicronPvcSoilTags76:
      "Etykiety wbijane z PVC 200 mikronów, gilza 76 mm, końcówka 25 mm pozostaje pusta",
    bluepoint9825MmStickIn: "Etykiety wbijane Bluepoint 98 × 25 mm",
    n110Mm300MFullResin: "110 mm × 300 m, czysta żywica (nawój zewnętrzny)",
    leavesThePointed25MmSoil:
      "Zostawia pustą ostrą końcówkę 25 mm, żeby nazwa i cena były nad podłożem.",
    polyTacWetWaterproofPotTray:
      "Wodoodporne naklejki Poly-Tac Wet na doniczki i skrzynki, gilza 45 mm",
    bluepoint5134MmPotStickers: "Naklejki na doniczki Bluepoint 51 × 34 mm",
    waterproofGlossSyntheticLabelsMadeTo:
      "Wodoodporne, błyszczące etykiety syntetyczne, które trzymają się wilgotnych doniczek.",
    standardWaterproofPolypropylenePotTrayAnd:
      "Standardowa wodoodporna rolka polipropylenowa na doniczki, skrzynki i paszporty",
    n5025MmPolypropyleneLabels: "Etykiety polipropylenowe 50 × 25 mm",
    fullResinRibbonOutsideWound: "Taśma z czystej żywicy (nawój zewnętrzny)",
    wideWaterproofSyntheticStickersForBench:
      "Szerokie wodoodporne naklejki syntetyczne na karty i paczki",
    n100149MmBenchPackageLabels: "Etykiety na stoły i paczki 100 × 149 mm",
    slim19MmPvcStickIn:
      "Wąskie etykiety wbijane z PVC 19 mm, końcówka 25 mm pozostaje pusta",
    n10019MmSlimStickIn: "Wąskie etykiety wbijane 100 × 19 mm",
    mm: "{widthMm} × {heightMm} mm",
    checkThatTheNameAndPrice:
      "Sprawdź, czy nazwa i cena są wyraźne, a potem potrzyj druk mokrym kciukiem.",
    scanTheSquareCodeWithA:
      "Zeskanuj kwadratowy kod telefonem lub czytnikiem USB i sprawdź, czy się odczytuje.",
    checkThatThePricesAndCare:
      "Sprawdź, czy ceny i wskazówki pielęgnacji da się odczytać z odległości kroku.",
    checkThatEveryPartFromA:
      "Sprawdź, czy wszystkie części od A do D są czytelne i pełne.",
    checkThatEveryPlantIsListed:
      "Sprawdź, czy każda roślina jest na liście z własnymi danymi paszportu.",
    scanTheSquareCodeFromAs:
      "Zeskanuj kwadratowy kod z największej odległości, z jakiej będzie używany.",
    thisKindIsMadeForA:
      "Ten rodzaj jest przewidziany na szerszą rolkę, np. 100 × 149 mm, więc tutaj może być za mały, by go odczytać.",
    aPlaceLabelIsEasierTo:
      "Etykietę miejsca łatwiej zeskanować na szerszej rolce, np. 100 × 149 mm.",
    itsSwitchedOnAndAnsweringIt:
      "Jest włączona i odpowiada. Nie potrafi przekazać informacji o etykietach ani taśmie, więc sprawdź je na oko.",
    itHasRunOutOfLabels: "Skończyły się etykiety.",
    itHasRunOutOfRibbon: "Skończyła się taśma.",
    itsPrintHeadIsOpen: "Głowica drukująca jest otwarta.",
    itsPaused: "Jest wstrzymana.",
    itsPrintHeadIsTooHot: "Głowica drukująca jest za gorąca.",
    itsPrintHeadIsTooCold: "Głowica drukująca jest za zimna.",
    itsMemoryIsFull: "Pamięć jest pełna.",
    labelsAreWaitingToPrint: {
      one: "{count} etykieta czeka na wydruk.",
      few: "{count} etykiety czekają na wydruk.",
      many: "{count} etykiet czeka na wydruk.",
      other: "{count} etykiet czeka na wydruk.",
    },
    itsReadyToPrintWithLabels:
      "Jest gotowa do druku, etykiety i taśma są założone.",
    itsReadyToPrintWithLabels2: "Jest gotowa do druku, etykiety są założone.",
    prints: "Drukuje: {here}.",
    noLabelsAreSentToThis:
      "Żadne etykiety nie są jeszcze wysyłane do tej drukarki.",
    printingHasntBeenMoved: "Wydruk nie jest przesunięty.",
    printingIsMovedMmRight: "Wydruk jest przesunięty o {x} mm w prawo.",
    printingIsMovedMmLeft: "Wydruk jest przesunięty o {x} mm w lewo.",
    printingIsMovedMmDown: "Wydruk jest przesunięty o {y} mm w dół.",
    printingIsMovedMmUp: "Wydruk jest przesunięty o {y} mm w górę.",
    printingIsMovedMmRightAnd:
      "Wydruk jest przesunięty o {x} mm w prawo i {y} mm w dół.",
    printingIsMovedMmRightAnd2:
      "Wydruk jest przesunięty o {x} mm w prawo i {y} mm w górę.",
    printingIsMovedMmLeftAnd:
      "Wydruk jest przesunięty o {x} mm w lewo i {y} mm w dół.",
    printingIsMovedMmLeftAnd2:
      "Wydruk jest przesunięty o {x} mm w lewo i {y} mm w górę.",
    mmTipSafeZone: "Końcówka {deadZone} mm pozostaje pusta",
    mmSafeMargin: "Margines {deadZone} mm pozostaje pusty",
    otherRollLoaded:
      "W drukarce {printer} jest teraz {roll} ({rollWidth} × {rollHeight} mm), a ta etykieta ma {width} × {height} mm. Zmień rolkę w Ustawienia > Drukarki > Dopasuj i przetestuj albo otwórz plik PDF.",
    tipKeptClear:
      "W drukarce {printer} jest {roll} ({edge} mm pozostaje puste). Hortiplanner sam zostawi tę końcówkę pustą. Możesz wybrać tę rolkę w Ustawienia > Etykiety, aby zobaczyć pustą końcówkę w podglądzie.",
  },
  clearRecords: {
    typedWords: "usuń wszystko",
    clearEveryRecordThisCantBe:
      "Usunąć wszystkie zapisy? Tego nie da się cofnąć inaczej niż przez przywrócenie kopii zapasowej.",
    theRecordsCouldntBeCleared: "Nie udało się usunąć zapisów.",
    startAfresh: "Zacznij od nowa",
    thisClearsEveryPlantBatchTray:
      "To usuwa wszystkie rośliny, partie, skrzynki, miejsca, rozmiary doniczek, dostawców, zakupy, wpływy z kasy, paszporty roślin, klientów i faktury, także dane przykładowe.",
    itKeepsEveryonesSignInStaff:
      "Pozostają logowania, personel, wspólne urządzenia, dane szkółki, logo i wzory etykiet. Zapisy paszportów roślin zwykle trzeba przechowywać trzy lata, więc zrób to tylko przed wprowadzeniem prawdziwych danych.",
    typeToConfirm: "Wpisz „{words}”, aby potwierdzić",
    clearAllRecords: "Usuń wszystkie zapisy",
  },
  labels: {
    plantName: "Nazwa rośliny",
    latinName: "Nazwa łacińska",
    careNotesSunWaterHardiness:
      "Wskazówki pielęgnacji (słońce, woda, mrozoodporność)",
    price: "Cena",
    nurseryName: "Nazwa szkółki",
    plantLabel: "Etykieta rośliny",
    sticksOnThePotOrPokes:
      "Przyklejana do doniczki lub wbijana w podłoże, żeby klienci widzieli nazwę i cenę.",
    bluepointPotSticker: "Naklejka na doniczkę Bluepoint",
    bluepointStickInTag: "Etykieta wbijana Bluepoint",
    careSunWaterHardiness: "Pielęgnacja (słońce, woda, mrozoodporność)",
    logo: "Logo",
    benchCard: "Karta na stół",
    standsOnTheSalesBenchTo:
      "Stoi na stole sprzedażowym i da się ją odczytać z odległości kroku. Pokazuje, jak uprawiać roślinę, i ceny wszystkich doniczek.",
    bluepointWideSticker: "Szeroka naklejka Bluepoint",
    prices: "Ceny",
    trayLabel: "Etykieta skrzynki",
    goesOnATrayOrPot:
      "Przyczepiana do skrzynki lub grupy doniczek, żeby personel mógł ją skanować przy zapisywaniu pracy.",
    placeLabel: "Etykieta miejsca",
    goesOnABenchTunnelOr:
      "Przyczepiana do stołu, tunelu lub rabaty, żeby personel mógł ją skanować przy przenoszeniu skrzynek.",
    plantPassport: "Paszport roślin",
    theSingleBatchUkPlantPassport:
      "UK Plant Passport dla jednej partii, wydawany przez szkółkę. Części od A do E są we własnej ramce.",
    theUkPlantPassportLayoutIs:
      "Układ UK Plant Passport określają zasady APHA, dlatego części od A do E są czytelne i oddzielone od tekstów reklamowych.",
    printsOnAConsignmentBoxOr:
      "Drukowany na pudełku lub wózku wysyłki jako wielowierszowy UK Plant Passport.",
    thePackagePassportLayoutIsFixed:
      "Układ paszportu paczki określają zasady APHA. Jeśli paczka wymaga kilku stron, Hortiplanner otwiera cały plik PDF, żeby nic nie umknęło.",
    small: "Mały",
    medium: "Średni",
    large: "Duży",
    mm: "{width} × {height} mm",
    widthAndHeightMustEachBe:
      "Szerokość i wysokość muszą mieć od {smallestSize} do {largestSize} mm.",
    theBlankEdgesMustLeaveAt:
      "Puste brzegi muszą zostawić co najmniej {smallestPrintable} × {smallestPrintable} mm do druku.",
    most4InchLabelPrintersPrint:
      "Większość 4-calowych drukarek etykiet drukuje najwyżej na szerokość {widestPrint} mm, więc brzegi etykiety {width} mm zostałyby ucięte.",
    mmOnTheLeft: "{left} mm z lewej",
    mmOnTheRight: "{right} mm z prawej",
    mmAtTheTop: "{top} mm u góry",
    mmAtTheBottom: "{bottom} mm u dołu",
    leftBlank: "Puste miejsce: {blank}.",
    noEdgesAreLeftBlank: "Żadne brzegi nie są puste.",
    mmIsTightForLinesLong:
      "{printableWidthMm} × {printableHeightMm} mm to mało miejsca (liczba wierszy: {enabledCount}). Długie nazwy się zmniejszą. Możesz też ukryć pole albo wybrać mały tekst, aby druk był wyraźniejszy.",
    mmLeavesPlentyOfRoomFor: {
      one: "{printableWidthMm} × {printableHeightMm} mm wystarczy z zapasem na {count} wiersz.",
      few: "{printableWidthMm} × {printableHeightMm} mm wystarczy z zapasem na {count} wiersze.",
      many: "{printableWidthMm} × {printableHeightMm} mm wystarczy z zapasem na {count} wierszy.",
      other:
        "{printableWidthMm} × {printableHeightMm} mm wystarczy z zapasem na {count} wierszy.",
    },
    labelStylesCouldntBeLoadedJust:
      "Nie udało się wczytać rodzajów etykiet. Spróbuj ponownie za chwilę.",
    theSampleLabelCouldntBeDrawn:
      "Nie udało się przygotować przykładowej etykiety. Spróbuj ponownie za chwilę.",
    theSampleLabelCouldntBeDrawn2:
      "Nie udało się przygotować przykładowej etykiety. Sprawdź połączenie i spróbuj ponownie.",
    yourLayoutIsSavedNewLabels:
      "Układ zapisany: {about}. Nowe etykiety już z niego korzystają.",
    pleaseCheckTheSizeItCan:
      "Sprawdź rozmiar. Każdy bok może mieć od {smallestSize} do {largestSize} mm, a do druku musi zostać co najmniej 15 × 15 mm.",
    sampleSentTo: "Próbka wysłana do {name}: {about}.",
    thatDidntPrint: "Nie wydrukowało się.",
    couldNotReachTheServerTo:
      "Brak połączenia z serwerem do wydruku próbnego. Sprawdź połączenie i spróbuj ponownie.",
    labels: "Etykiety",
    chooseTheSizeOfEachKind:
      "Wybierz rozmiar każdego rodzaju etykiety i to, co na niej jest. Zmiana obejmie wszystkie etykiety drukowane po zapisaniu.",
    goToPrinters: "Przejdź do Drukarek",
    loadingLabelSettings: "Wczytywanie ustawień etykiet…",
    labelRollsOrPrintersCouldntBe:
      "Nie udało się wczytać rolek lub drukarek, więc zapisane rolki i drukarki mogą być niewidoczne.",
    whichLabel: "Która etykieta",
    labelRoll: "Rolka etykiet",
    noRollChooseASizeInstead: "Bez rolki, wybierz rozmiar",
    theSizeComesFromTheRoll:
      "Rozmiar wynika z rolki, więc ta etykieta ma {size}.",
    labelSize: "Rozmiar etykiety",
    suggested: "{preset} ({note}, zalecane)",
    suggested2: "{preset} (zalecane)",
    anotherSize: "Inny rozmiar…",
    widthMm: "Szerokość (mm)",
    heightMm: "Wysokość (mm)",
    measureOneLabelNotTheBacking:
      "Zmierz jedną etykietę, a nie papier podkładowy. Szerokość mierzy się w poprzek rolki.",
    margins: "Marginesy",
    leaveThePointedEndOfA:
      "Zostaw pustą ostrą końcówkę etykiety wbijanej, żeby nic nie było drukowane na części, która trafia w podłoże. Wartości w milimetrach.",
    left: "Lewa",
    right: "Prawa",
    top: "Góra",
    bottom: "Dół",
    textSize: "Rozmiar tekstu",
    aLongNameShrinksAutomaticallySo:
      "Długa nazwa sama się zmniejsza, więc nigdy nie jest ucięta.",
    additionalItems: "Dodatkowe elementy",
    show: "Pokaż",
    addALogoUnderNurseryDetails:
      "Dodaj logo w Danych szkółki, aby pojawiło się na etykiecie.",
    goToNurseryDetails: "Przejdź do Danych szkółki",
    fillInTheNurserysNameUnder:
      "Wpisz nazwę szkółki w Danych szkółki, aby pojawiła się na etykiecie.",
    save: "Zapisz: {about}",
    thisIsntSavedYetSoLabels:
      "To jeszcze nie jest zapisane, więc do tego czasu etykiety drukują się po staremu.",
    sending: "Wysyłanie…",
    saveAndTestOn: "Zapisz i przetestuj na {name}",
    testOn: "Test na {name}",
    openTestPdf: "Otwórz próbny PDF",
  },
  features: {
    sensorsAndClimate: "Czujniki i klimat",
    itsOnTurningItOffHides:
      "Włączone. Wyłączenie ukryje Klimat w części Miejsca i Czujniki w Ustawieniach.",
    itsOffTurningItOnBrings:
      "Wyłączone. Włączenie przywróci Klimat w części Miejsca i Czujniki w Ustawieniach.",
    whileItsOffReadingsThatSensors:
      "Gdy funkcja jest wyłączona, odczyty wysyłane przez czujniki są odrzucane.",
    placesMap: "Mapa miejsc",
    itsOnTurningItOffHides2:
      "Włączone. Wyłączenie ukryje krok z mapą przy dodawaniu miejsca, mapę na stronie każdego miejsca oraz Mapę w Ustawieniach ze zdjęciami satelitarnymi.",
    itsOffTurningItOnBrings2:
      "Wyłączone. Włączenie przywróci krok z mapą przy dodawaniu miejsca, mapę na stronie każdego miejsca oraz Mapę w Ustawieniach ze zdjęciami satelitarnymi.",
    plantPassports: "Brytyjskie paszporty roślin",
    itsOnTurningItOffHides3:
      "Włączone. Wyłączenie ukryje paszporty na skrzynkach, ich wydawanie, otrzymane paszporty, Paszporty roślin na pasku bocznym, kontrolę zdrowia roślin i wysyłki pod + Nowe, kontrole Xylella, numery paszportów dostawców oraz przypomnienie o odnowieniu upoważnienia.",
    itsOffTurningItOnBrings3:
      "Wyłączone. Włączenie przywróci paszporty na skrzynkach, ich wydawanie, otrzymane paszporty, Paszporty roślin na pasku bocznym, kontrolę zdrowia roślin i wysyłki pod + Nowe, kontrole Xylella, numery paszportów dostawców oraz przypomnienie o odnowieniu upoważnienia.",
    motherPlants: "Rośliny mateczne",
    itsOnTurningItOffHides4:
      "Włączone. Wyłączenie ukryje Rośliny mateczne w części Rośliny i wybór rośliny matecznej dla sadzonek w Nowej partii.",
    itsOffTurningItOnBrings4:
      "Wyłączone. Włączenie przywróci Rośliny mateczne w części Rośliny i wybór rośliny matecznej dla sadzonek w Nowej partii.",
    mothersAlreadyRecordedStillShowOn:
      "Zapisane już rośliny mateczne nadal widać przy ich partiach.",
    jobs: "Zadania",
    itsOnTurningItOffHides5:
      "Włączone. Wyłączenie ukryje zadania do wykonania w Zapisz pracę, listę wszystkich zadań i przypomnienie o spóźnionych zadaniach.",
    itsOffTurningItOnBrings5:
      "Wyłączone. Włączenie przywróci zadania do wykonania w Zapisz pracę, listę wszystkich zadań i przypomnienie o spóźnionych zadaniach.",
    tradeInvoices: "Faktury sprzedaży",
    itsOnTurningItOffHides6:
      "Włączone. Wyłączenie ukryje Faktury sprzedaży w części Sprzedaż, przypomnienie o zaległych fakturach i zafakturowane rośliny w Wysyłkach.",
    itsOffTurningItOnBrings6:
      "Wyłączone. Włączenie przywróci Faktury sprzedaży w części Sprzedaż, przypomnienie o zaległych fakturach i zafakturowane rośliny w Wysyłkach.",
    supplierInvoices: "Faktury od dostawców",
    itsOnTurningItOffHides7:
      "Włączone. Wyłączenie ukryje Faktury od dostawców w części Zakupy i kwoty należne dostawcom.",
    itsOffTurningItOnBrings7:
      "Wyłączone. Włączenie przywróci Faktury od dostawców w części Zakupy i kwoty należne dostawcom.",
    batchPhotos: "Zdjęcia partii",
    itsOnTurningItOffHides8:
      "Włączone. Wyłączenie ukryje pasek zdjęć na skrzynkach, w Edytuj partię i w raporcie śledzenia.",
    itsOffTurningItOnBrings8:
      "Wyłączone. Włączenie przywróci pasek zdjęć na skrzynkach, w Edytuj partię i w raporcie śledzenia.",
    askHortiplannerAi: "Zapytaj Hortiplanner (AI)",
    itsOnTurningItOffHides9:
      "Włączone. Wyłączenie ukryje wszędzie Zapytaj Hortiplanner i Asystenta AI w Ustawieniach.",
    itsOffTurningItOnBrings9:
      "Wyłączone. Włączenie przywróci wszędzie Zapytaj Hortiplanner i Asystenta AI w Ustawieniach.",
    itAlsoNeedsAnOpenrouterKey:
      "Zanim ktokolwiek zada pytanie, potrzebny jest tam też klucz OpenRouter.",
    costs: "Koszty",
    itsOnTurningItOffHides10:
      "Włączone. Wyłączenie ukryje Koszty i wpływy na każdej skrzynce, pytanie o koszt nasion lub roślin partii na skrzynce i w Nowej partii, Koszty do uzupełnienia, koszt i dochód z roślin w Wynikach, koszt przesadzania w Magazynie nasion, Rozmiary doniczek oraz przypomnienie o partiach bez kosztu.",
    itsOffTurningItOnBrings10:
      "Wyłączone. Włączenie przywróci Koszty i wpływy na każdej skrzynce, pytanie o koszt nasion lub roślin partii na skrzynce i w Nowej partii, Koszty do uzupełnienia, koszt i dochód z roślin w Wynikach, koszt przesadzania w Magazynie nasion, Rozmiary doniczek oraz przypomnienie o partiach bez kosztu.",
    whileItsOffACostAlready:
      "Gdy funkcja jest wyłączona, koszt czekający już na telefonie i tak zapisze się po wysłaniu.",
    salesFromTrays: "Sprzedaż ze skrzynek",
    itsOnTurningItOffHides11:
      "Włączone. Wyłączenie ukryje Sprzedano na skrzynce.",
    itsOffTurningItOnBrings11:
      "Wyłączone. Włączenie przywróci Sprzedano na skrzynce.",
    salesAlreadyRecordedStillShowIn:
      "Zapisana już sprzedaż nadal jest widoczna w historii skrzynki i w raporcie śledzenia, a sprzedaż czekająca na telefonie i tak zapisze się po wysłaniu.",
    sharedDevices: "Wspólne urządzenia",
    itsOnTurningItOffHides12:
      "Włączone. Wyłączenie ukryje Wspólne urządzenia w Ustawieniach oraz PIN-y do wspólnych urządzeń w Moim koncie i Personelu.",
    itsOffTurningItOnBrings12:
      "Wyłączone. Włączenie przywróci Wspólne urządzenia w Ustawieniach oraz PIN-y do wspólnych urządzeń w Moim koncie i Personelu.",
    whileItsOffADeviceAlready:
      "Gdy funkcja jest wyłączona, urządzenie ustawione jako wspólne pokazuje zwykłe logowanie.",
    thatCouldntBeChangedPleaseTry:
      "Nie udało się tego zmienić. Spróbuj ponownie.",
    features: "Funkcje",
    turnOffWhatTheNurseryDoesnt:
      "Wyłącz to, z czego szkółka nie korzysta, żeby nikt tego nie widział. Jest wtedy ukryte wszędzie i dla wszystkich, dopóki nie włączysz tego ponownie. Żadne zapisy nie przepadną.",
    theseRulesAreForNurseries:
      "Te zasady dotyczą szkółek w Anglii i Walii. Twoje zapisy oprysków są zawsze przechowywane. Gdy ta funkcja jest wyłączona, znajdziesz je na Liście zabiegów w części Rośliny.",
    passportsHeldByPlantHealthHold:
      "Nie można wyłączyć paszportów roślin, dopóki jakieś rośliny są objęte blokadą fitosanitarną. Otwórz Rejestr fitosanitarny, aby sprawdzić które. Po zakończeniu blokady można je wyłączyć.",
  },
  about: {
    bsd2Clause: "BSD, 2 klauzule",
  },
  apiAccess: {
    yourApiTokensCouldNotBe: "Nie udało się wczytać Twoich tokenów API.",
    yourBrowserCouldNotCopyThat:
      "Przeglądarka nie skopiowała tego automatycznie. Zaznacz tekst i skopiuj go.",
    pleaseGiveThisTokenAName:
      "Nazwij ten token, aby pamiętać, co z niego korzysta.",
    thatTokenCouldNotBeCreated:
      "Nie udało się utworzyć tokenu. Wybierz krótszą nazwę i spróbuj ponownie.",
    thatTokenCouldNotBeCreated2:
      "Nie udało się utworzyć tokenu. Spróbuj ponownie.",
    revokeAnythingUsingThisTokenWill:
      "Unieważnić „{name}”? Wszystko, co używa tego tokenu, od razu straci dostęp.",
    thatTokenCouldNotBeRevoked:
      "Nie udało się unieważnić tokenu. Spróbuj ponownie.",
    hasBeenRevokedAndCanNo:
      "Token „{name}” został unieważniony i nie można go już używać.",
    apiAccess: "Dostęp API",
    apiTokensLetAiAgentsAnd:
      "Tokeny API pozwalają agentom AI i skryptom łączyć się z Hortiplanner przez wbudowany punkt końcowy MCP lub REST API na Twoim koncie właściciela. Każda zmiana zostaje w historii zmian szkółki. Tokeny nigdy nie mają dostępu do danych logowania, personelu, ustawień szkółki, kluczy AI, czujników i map, wspólnych urządzeń ani innych tokenów. Każdy token może odczytać klientów, faktury sprzedaży, faktury od dostawców, kwoty i eksporty, więc udostępniaj go tylko zaufanym narzędziom.",
    mcpEndpoint: "Punkt końcowy MCP",
    authorizationBearer: "Authorization: Bearer",
    pointYourAiClientAtThis:
      "Podaj ten adres Streamable HTTP w swoim kliencie AI i wysyłaj token w nagłówku {authorizationBearer}.",
    copiedMcpAddress: "Skopiowano adres MCP",
    copyMcpAddress: "Kopiuj adres MCP",
    yourNewTokenFor: "Twój nowy token dla: {name}",
    copyThisTokenNowBecauseIt:
      "Skopiuj ten token teraz, bo po zamknięciu tego pola lub opuszczeniu strony nie pokażemy go ponownie. Przechowuj go bezpiecznie, jak hasło.",
    copiedToken: "Skopiowano token",
    copyToken: "Kopiuj token",
    iHaveSavedIt: "Token jest zapisany",
    loadingApiTokens: "Wczytywanie tokenów API…",
    createAToken: "Utwórz token",
    name: "Nazwa",
    aiAgent: "Agent AI",
    accessLevel: "Poziom dostępu",
    readOnly: "Tylko odczyt",
    readAndWrite: "Odczyt i zapis",
    aReadOnlyTokenCannotChange:
      "Token tylko do odczytu nie może nic zmienić, ale może czytać wszystkie zapisy szkółki na Twoim koncie właściciela przez MCP i ścieżki GET w REST API, w tym klientów, faktury sprzedaży, faktury od dostawców, kwoty i pełny eksport.",
    aReadAndWriteTokenCan:
      "Token do odczytu i zapisu może czytać wszystkie zapisy szkółki (w tym klientów, faktury sprzedaży, faktury od dostawców, kwoty i pełny eksport), uzupełniać dostawców, logo, rośliny, torebki nasion i powiązania z dostawcami przez MCP oraz zmieniać zapisy przez REST API właściciela.",
    createApiToken: "Utwórz token API",
    activeTokens: "Aktywne tokeny",
    youHaveNoActiveApiTokens:
      "Nie masz jeszcze aktywnych tokenów API. Utwórz token w formularzu, gdy zechcesz połączyć agenta AI lub skrypt.",
    thisTokenStartsWith: "Ten token zaczyna się od {text}.",
    youCreatedItAndItWas: "Utworzony {createdAt}, ostatnio użyty {lastUsedAt}.",
    youCreatedItAndItHas: "Utworzony {createdAt}, jeszcze nieużyty.",
    revokeToken: "Unieważnij token",
    revokedTokens: "Unieważnione tokeny",
    revoked: "Unieważniony",
    thisTokenStartedWith: "Ten token zaczynał się od {text}.",
    itHadReadAndWriteAccess:
      "Miał dostęp do odczytu i zapisu, utworzony {createdAt}, unieważniony {revokedAt}.",
    itHadReadOnlyAccessWas:
      "Miał dostęp tylko do odczytu, utworzony {createdAt}, unieważniony {revokedAt}.",
  },
  confirmSignIn: {
    pleaseEnterYourPassword: "Wpisz swoje hasło.",
    tooManyWrongTriesWait15:
      "Za dużo błędnych prób. Odczekaj 15 minut, zanim spróbujesz ponownie.",
    thatPasswordIsntRightPleaseTry:
      "Hasło jest nieprawidłowe. Spróbuj ponownie.",
    youSignedInByTappingYour:
      "Zalogowano przez kliknięcie imienia lub na wspólnym urządzeniu, więc w tej sesji nie można potwierdzić hasła. Wyloguj się i zaloguj hasłem lub kluczem dostępu.",
    thisAccountDoesntHaveAPassword:
      "To konto nie ma hasła. Wyloguj się i zaloguj ponownie kluczem dostępu lub logowaniem zewnętrznym.",
    thisSessionCantConfirmYourPassword:
      "W tej sesji nie można potwierdzić hasła. Wyloguj się i zaloguj ponownie.",
    weCouldntConfirmYourPasswordJust:
      "Nie udało się potwierdzić hasła. Spróbuj ponownie.",
    youSignedInByTappingYour2:
      "Zalogowano przez kliknięcie imienia lub na wspólnym urządzeniu, więc w tej sesji nie można zmieniać haseł, dostępu personelu ani wrażliwych ustawień. Wyloguj się i zaloguj hasłem lub kluczem dostępu.",
    itsMoreThanTenMinutesSince:
      "Od zalogowania minęło ponad dziesięć minut, więc musimy sprawdzić, czy to Ty. Wpisz hasło, aby kontynuować.",
    yourPassword: "Twoje hasło",
    checking: "Sprawdzanie…",
    confirmAndCarryOn: "Potwierdź i kontynuuj",
    itsMoreThanTenMinutesSince2:
      "Od zalogowania minęło ponad dziesięć minut, więc musimy sprawdzić, czy to Ty. Wyloguj się, zaloguj ponownie i spróbuj jeszcze raz.",
  },
  dataAndBackups: {
    backupDetailsCouldntBeLoadedJust:
      "Nie udało się wczytać informacji o kopiach zapasowych. Spróbuj ponownie za chwilę.",
    theExampleDataCouldntBeLoaded:
      "Nie udało się wczytać danych przykładowych.",
    theExampleDataHasBeenLoaded:
      "Dane przykładowe zostały wczytane. Rozejrzyj się, teraz na każdym ekranie coś jest.",
    dataAndBackups: "Dane i kopie zapasowe",
    checkingBackupsAndData: "Sprawdzanie kopii zapasowych i danych…",
    backups: "Kopie zapasowe",
    checking: "Sprawdzanie…",
    hortiplannerHasntHeardFromItsBackups:
      "Hortiplanner nie ma jeszcze wiadomości o kopiach zapasowych.",
    onANewServerThatsExpected:
      "Na nowym serwerze to normalne, dopóki nie wykona się pierwsza cogodzinna kopia. Jeśli to się nie zmieni, zapytaj osobę, która opiekuje się serwerem.",
    backupsAreRunning: "Kopie zapasowe działają.",
    backupsMayHaveStoppedRecordsArent:
      "Kopie zapasowe mogły się zatrzymać. Do czasu naprawy zapisy nie są chronione, więc powiadom osobę, która opiekuje się serwerem.",
    lastBackup: "Ostatnia kopia zapasowa",
    none: "Brak",
    lastCopiedAway: "Ostatnia kopia poza serwerem",
    theServerBacksHortiplannerUpAnd:
      "Serwer tworzy kopię zapasową Hortiplanner i przesyła ją na inny komputer. Jeśli któraś z tych rzeczy spóźnia się o ponad parę godzin, ekran główny o tym informuje.",
    takeEverythingOut: "Pobierz wszystko",
    thisDownloadsEveryRecordAtOnce:
      "Pobiera wszystkie zapisy naraz, w osobnych arkuszach dla roślin, partii, skrzynek, całej wykonanej pracy, faktur od dostawców, faktur sprzedaży, paszportów, wysyłek i innych danych. Zdjęcia zostają w kopiach zapasowych.",
    downloadEverything: "Pobierz wszystko",
    exampleData: "Dane przykładowe",
    thisAddsMadeUpPlantsBatches:
      "Dodaje zmyślone rośliny, partie, miejsca, dostawców, zakupy i faktury, żeby było widać każdy ekran z danymi, zanim trafią tu prawdziwe zapisy.",
    loadExampleData: "Wczytaj dane przykładowe",
    hortiplannerAlreadyHasPlantsOrBatches:
      "W Hortiplannerze są już rośliny lub partie, więc nie można dodać danych przykładowych. Użyj poniżej „Zacznij od nowa”, aby najpierw wszystko wyczyścić.",
    hortiplannerIsKeepingRealRecordsSo:
      "W Hortiplannerze są prawdziwe zapisy, więc dane przykładowe i „Zacznij od nowa” są wyłączone. Zapisy paszportów roślin trzeba przechowywać trzy lata.",
  },
  emailSettings: {
    theEmailSettingsCouldntBeLoaded: "Nie udało się wczytać ustawień poczty.",
    weekly: "Co tydzień",
    theSmtpPortMustBeA: "Port SMTP musi być liczbą całkowitą od 1 do 65535.",
    theseDigestEmailAddressesDoNot:
      "Te adresy do podsumowania wyglądają na błędne: {invalid}.",
    thoseEmailSettingsCouldNotBe: "Nie udało się zapisać tych ustawień poczty.",
    theSavedSmtpPasswordHasBeen: "Zapisane hasło SMTP zostało usunięte.",
    yourEmailAndAlertSettingsHave:
      "Ustawienia poczty i powiadomień są zapisane.",
    yourOutgoingMailSettingsHaveBeen:
      "Ustawienia poczty wychodzącej są zapisane.",
    saveYourEmailSettingsFirstThen:
      "Najpierw zapisz ustawienia poczty, a potem wyślij test.",
    enterAnEmailAddressToSend:
      "Podaj adres e-mail, na który wysłać wiadomość testową.",
    couldNotSendTheTestEmail: "Nie udało się wysłać testowego e-maila.",
    testEmailSentTo: "Testowy e-mail wysłano na {recipients} ({sentAt}).",
    couldNotSendTheAlertDigest:
      "Nie udało się wysłać podsumowania powiadomień.",
    alertDigestSentTo:
      "Podsumowanie powiadomień wysłano na {recipients} ({sentAt}).",
    emailAlerts: "E-mail i powiadomienia",
    connectAnOutgoingMailServerSo:
      "Podłącz serwer poczty wychodzącej, aby Hortiplanner mógł codziennie lub co tydzień wysyłać Ci listę rzeczy do zrobienia oraz przesyłać Twoją listę kontrolną zdrowia roślin innym osobom.",
    loadingEmailSettings: "Wczytywanie ustawień poczty…",
    emailDisabledTrue: "Email:Disabled=true",
    sendingEmailIsTurnedOffOn:
      "Wysyłanie e-maili jest wyłączone na tym serwerze w konfiguracji środowiska ({emailDisabledTrue}). Wiadomości nie będą wysyłane do czasu ponownego włączenia.",
    outgoingMailIsCurrentlyUsingThe:
      "Poczta wychodząca korzysta teraz z ustawień środowiska serwera. Po zapisaniu poniżej będą używane własne dane SMTP Twojej szkółki.",
    outgoingMailSmtp: "Poczta wychodząca (SMTP)",
    smtpMailServer: "Serwer poczty SMTP",
    smtpHost: "Host SMTP",
    smtpExampleCom: "smtp.example.com",
    port: "Port",
    security: "Zabezpieczenia",
    smtpSecurity: "Zabezpieczenia SMTP",
    starttlsPort587: "StartTLS (port 587)",
    sslOnConnectPort465: "SSL przy połączeniu (port 465)",
    unencryptedLocalRelayOnly: "Bez szyfrowania (tylko lokalny przekaźnik)",
    usernameOptional: "Nazwa użytkownika (opcjonalnie)",
    nurseryExampleCom: "nursery@example.com",
    password: "Hasło",
    enterThePasswordAgainOrClear:
      "Wpisz hasło ponownie albo usuń zapisane hasło.",
    leaveBlankToKeepIt: "Zostaw puste, aby zachować obecne.",
    enterSmtpPassword: "Wpisz hasło SMTP",
    passwordSaved: "Hasło zapisane.",
    noPasswordSavedYet: "Nie zapisano jeszcze hasła.",
    clearSavedPassword: "Usuń zapisane hasło",
    fromAddress: "Adres nadawcy",
    fromNameOptional: "Nazwa nadawcy (opcjonalnie)",
    yourNurseryName: "Nazwa Twojej szkółki",
    saving: "Zapisywanie…",
    saveEmailSettings: "Zapisz ustawienia poczty",
    sendATestEmail: "Wyślij testowy e-mail",
    sendAQuickTestMessageTo:
      "Wyślij krótką wiadomość testową, aby sprawdzić, czy ustawienia serwera poczty działają.",
    testRecipient: "Odbiorca testu",
    ownerExampleCom: "owner@example.com",
    sendingTest: "Wysyłanie testu…",
    sendTestEmail: "Wyślij testowy e-mail",
    sendingEmailIsTurnedOffOn2:
      "Wysyłanie e-maili jest wyłączone na tym serwerze.",
    scheduledAlertInspectionDigests:
      "Zaplanowane podsumowania powiadomień i kontroli",
    scheduledAlertDigests: "Zaplanowane podsumowania powiadomień",
    emailAutomaticAlertsAndInspectionSummaries:
      "Wysyłaj e-mailem automatyczne powiadomienia i podsumowania kontroli",
    howOften: "Jak często",
    digestFrequency: "Częstotliwość podsumowań",
    daily: "Codziennie",
    digestRecipients: "Odbiorcy podsumowań",
    ownerExampleComColleagueExampleCom:
      "owner@example.com, colleague@example.com",
    add: "Dodaj: {name}",
    lastDigestSent: "Ostatnie podsumowanie wysłano {lastDigestSentAt}.",
    yourScheduledDigestSettingsHaveBeen:
      "Ustawienia zaplanowanych podsumowań są zapisane.",
    saveDigestSettings: "Zapisz ustawienia podsumowań",
    sendingDigest: "Wysyłanie podsumowania…",
    sendDigestNow: "Wyślij podsumowanie teraz",
    recentEmailsSent: "Ostatnio wysłane e-maile",
    noEmailsHaveBeenSentFrom:
      "Hortiplanner nie wysłał jeszcze żadnych e-maili.",
    sent: "Wysłano",
    failed: "Nie udało się",
    to: "Do {recipients}",
    connectAMailServerForAlerts:
      "Podłącz serwer poczty wychodzącej, aby Hortiplanner mógł codziennie lub co tydzień wysyłać Ci listę rzeczy do zrobienia.",
  },
  externalSignIn: {
    enterAnHttpsAddressAClient:
      "Podaj adres https, identyfikator klienta i sekret klienta.",
    hortiplannerCouldntReachThatProviderCheck:
      "Hortiplanner nie mógł połączyć się z tym dostawcą. Sprawdź adres.",
    thatAddressAnsweredButAsA:
      "Ten adres odpowiedział, ale jako inny dostawca. Użyj dokładnego adresu wystawcy (issuer).",
    giveAnOwnerAPasswordOr:
      "Najpierw nadaj któremuś właścicielowi hasło lub klucz dostępu. Inaczej nikt z prawami właściciela nie mógłby już wejść.",
    staffLoginSettingsCouldntBeLoaded:
      "Nie udało się wczytać ustawień logowania pracowniczego. Spróbuj ponownie za chwilę.",
    savedThisAppliesStraightAway: "Zapisano. Działa od razu.",
    thatDidntSavePleaseTryAgain: "Nie zapisano. Spróbuj ponownie.",
    everyoneWillNeedToConnectTheir:
      "Każdy będzie musiał ponownie połączyć swoje logowanie pracownicze, a osoby logujące się tylko w ten sposób mogą stracić dostęp. Kontynuować?",
    staffLogin: "Logowanie pracownicze",
    thisLetsStaffSignInWith:
      "Pozwala personelowi logować się jednym wspólnym kontem u dostawcy OpenID Connect, na przykład Authentik. Klucze dostępu, hasła i kody PIN wspólnych urządzeń w Hortiplannerze nadal działają.",
    loadingStaffLoginSettings: "Wczytywanie ustawień logowania pracowniczego…",
    offerThisOnTheSignIn: "Pokazuj na stronie logowania",
    providerAddress: "Adres dostawcy",
    httpsAuthExampleComApplicationO:
      "https://auth.example.com/application/o/hortiplanner/",
    clientId: "Identyfikator klienta",
    clientSecret: "Sekret klienta",
    enterTheClientSecret: "Wpisz sekret klienta",
    nameOnTheButton: "Nazwa na przycisku",
    groupThatGetsOwnerRightsOptional:
      "Grupa z prawami właściciela (opcjonalnie)",
    redirectAddress: "Adres przekierowania",
    addThisToTheApplicationAt: "Dodaj go do aplikacji u swojego dostawcy.",
    theseComeFromTheServersSettings:
      "Te wartości pochodzą z ustawień serwera, dopóki nie zapiszesz tutaj własnych.",
  },
  labelCanvasEditor: {
    lavenderHidcote: "Lawenda 'Hidcote'",
    lavandulaAngustifolia: "Lavandula angustifolia",
    fullSunLowWaterHardyH5: "Pełne słońce · Mało wody · Mrozoodporna (H5)",
    min100MmRem: "min(100%, {width}mm, {value}rem)",
    preview: "Podgląd",
    dragLinesOnThisOrUse:
      "Przeciągaj wiersze na etykiecie ({stockFormLabel}) albo użyj listy poniżej, aby je pokazywać, ukrywać i przestawiać.",
    thisLayoutIsFixedByApha:
      "Ten układ jest ustalony przepisami APHA, żeby części od A do E były czytelne i oddzielne.",
    thisIsHowTheLabelWill: "Tak etykieta będzie wyglądać na rolce.",
    previewMode: "Tryb podglądu",
    arrangeTheFields: "Ułóż pola",
    exactPrintPreview: "Dokładny podgląd wydruku",
    chooseASizeAndBlankEdges:
      "Wybierz rozmiar i puste brzegi, które zostawią co najmniej 15 × 15 mm, aby zobaczyć tę etykietę.",
    n0Mm: "0 mm",
    safeMm: "Wolne ({top} mm)",
    soilTip: "Końcówka",
    safe: "Wolne",
    header: "Nagłówek",
    logo: "[Logo]",
    previewLinesInside: "Wiersze w podglądzie: {labelTitle}",
    prices: "Ceny",
    n9Cm350: "9 cm £3.50",
    flipTipSideLeftToRight:
      "Przenieś końcówkę na drugą stronę (z lewej na prawą)",
    flipTipSideRightToLeft:
      "Przenieś końcówkę na drugą stronę (z prawej na lewą)",
    itemsOnThisLabelTopTo: "Dane na tej etykiecie, od góry do dołu",
    hidden: "Ukryte",
    hide: "Ukryj: {fieldLabel}",
    show: "Pokaż: {fieldLabel}",
    moveUp: "Przesuń w górę: {fieldLabel}",
    moveDown: "Przesuń w dół: {fieldLabel}",
    aSampleAsItWillPrint: "Próbka taka, jak na wydruku: {labelTitle}",
    tipSafeMm: "Końcówka wolna ({right} mm)",
    sampleShownLargerThanActualSize:
      "Próbka: {labelTitle}, {size} (większa niż w rzeczywistości).",
    shadedEdgeStaysBlankForThe:
      "Zacieniony brzeg zostaje pusty, bo wbija się go w podłoże.",
    drawingASample: "Tworzenie próbki…",
  },
  labelRolls: {
    labelRollsCouldntBeLoadedJust:
      "Nie udało się wczytać rolek etykiet. Spróbuj ponownie za chwilę.",
    theChangesToAreSaved: "Zapisano zmiany: {name}.",
    isAddedChooseItOnThe:
      "Dodano: {name}. Po założeniu tej rolki wybierz ją na stronie „Dopasuj i przetestuj” danej drukarki.",
    youAlreadyHaveARollWith: "Masz już rolkę o tej nazwie. Wybierz inną.",
    pleaseCheckTheSizesWidthAnd:
      "Sprawdź wymiary. Szerokość i wysokość mogą mieć od 15 do 300 mm, a puste brzegi muszą zostawić co najmniej 15 × 15 mm na druk.",
    removeWillThenHaveNoRoll:
      "Usunąć: {name}? Tutaj nie będzie już wybranej rolki: {holders}.",
    remove: "Usunąć: {name}?",
    isRemoved: "Usunięto: {name}.",
    couldntBeRemovedPleaseTryAgain:
      "Nie udało się usunąć: {name}. Spróbuj ponownie.",
    darkness: "Zaczernienie {darkness}",
    speedInchesASecond: "Prędkość (cale na sekundę): {speedIps}",
    mmCore: "Gilza {coreMm} mm",
    change: "Zmień: {name}",
    addARoll: "Dodaj rolkę",
    startFromARollWeAlready: "Zacznij od znanej rolki",
    choosingOneFillsInTheForm:
      "Wybór rolki wypełni formularz poniżej. Przed dodaniem możesz wszystko zmienić.",
    rollName: "Nazwa rolki",
    labelShape: "Kształt etykiety",
    widthAcrossTheRollMm: "Szerokość w poprzek rolki (mm)",
    heightAlongTheRollMm: "Wysokość wzdłuż rolki (mm)",
    edgesToLeaveBlankMm: "Brzegi do zostawienia pustych (mm)",
    aStickInTagNeedsIts:
      "W etykiecie wbijanej końcówka musi zostać pusta, żeby nazwa i cena były nad podłożem. W etykiecie Bluepoint 98 × 25 mm to 25 mm.",
    left: "Lewa",
    right: "Prawa",
    top: "Góra",
    bottom: "Dół",
    howThePrinterFindsEachLabel: "Jak drukarka znajduje każdą etykietę",
    gap: "Przerwa",
    gapOrMarkSizeMm: "Wielkość przerwy lub znacznika (mm)",
    printMethod: "Metoda druku",
    moreAboutThisRollOptional: "Więcej o tej rolce (opcjonalnie)",
    darknessSpeedAndCoreSizeAre:
      "Zaczernienie, prędkość i średnica gilzy są opcjonalne, więc możesz zostawić je puste. Właściwe zaczernienie znajdziesz na stronie „Dopasuj i przetestuj” drukarki.",
    ribbonToUseOptional: "Zalecana taśma (opcjonalnie)",
    resin110Mm300M: "Żywica, 110 mm × 300 m",
    darkness0To30Optional: "Zaczernienie, od 0 do 30 (opcjonalnie)",
    speedInInchesASecond1:
      "Prędkość w calach na sekundę, od 1 do 12 (opcjonalnie)",
    n3Or4: "3 lub 4",
    coreSizeInMmOptional: "Średnica gilzy w mm (opcjonalnie)",
    n76Or45: "76 lub 45",
    notesOptional: "Notatki (opcjonalnie)",
    saveTheRoll: "Zapisz rolkę",
    addTheRoll: "Dodaj rolkę",
    labelRolls: "Rolki etykiet",
    labelRolls2: "rolki etykiet",
    keepTheRollsYouBuyHere:
      "Zapisuj tu kupowane rolki, żeby etykiety były do nich dopasowane. Po założeniu rolki wybierz ją na stronie „Dopasuj i przetestuj” tej drukarki.",
    goToPrinters: "Przejdź do Drukarek",
    loadingLabelRolls: "Wczytywanie rolek etykiet…",
    yourLabelRolls: "Twoje rolki etykiet",
    loadedIn: "Założona w: {holders}",
    remove2: "Usuń: {name}",
    youHaventAddedAnyRollsYet:
      "Nie masz jeszcze żadnych rolek. Wybierz „Dodaj rolkę”, aby zacząć od znanej rolki albo wpisać własne wymiary.",
  },
  mapSettings: {
    mapSettingsCouldntBeLoadedJust:
      "Nie udało się wczytać ustawień mapy. Spróbuj ponownie za chwilę.",
    replaceThePicturePlacesDrawnOn:
      "Zmienić obraz? Narysowane na nim miejsca zachowają kontury. Jeśli nowe pokazuje szkółkę inaczej, narysuj je od nowa.",
    thatPictureCouldntBeUsedUse:
      "Nie można użyć tego obrazu. Wybierz zdjęcie lub plan w formacie JPEG, PNG albo WebP.",
    thePictureHasBeenSavedAnd:
      "Obraz jest zapisany i teraz to na nim rysuje się miejsca.",
    thatChangeCouldntBeSavedJust:
      "Nie udało się zapisać tej zmiany. Spróbuj ponownie.",
    placesAreDrawnOnYourPicture: "Miejsca rysuje się na Twoim obrazie.",
    placesAreDrawnOnTheMap: "Miejsca rysuje się na mapie.",
    removeThePicturePlacesDrawnOn:
      "Usunąć obraz? Narysowane na nim miejsca pozostaną zapisane i pojawią się znowu po dodaniu obrazu.",
    thePictureCouldntBeRemovedJust:
      "Nie udało się usunąć obrazu. Spróbuj ponownie.",
    thePictureHasBeenRemovedSo:
      "Obraz został usunięty, więc miejsca rysuje się na mapie.",
    theSatelliteKeyHasBeenSaved:
      "Klucz do zdjęć satelitarnych jest zapisany i mapa miejsc już z niego korzysta.",
    theSatelliteKeyHasBeenRemoved:
      "Klucz do zdjęć satelitarnych został usunięty, więc mapa miejsc pokazuje mapę ulic.",
    thatDoesntLookLikeAnEsri: "To nie wygląda na klucz Esri.",
    map: "Mapa",
    thisSetsThePictureBehindThe:
      "Tutaj wybierasz tło mapy w Miejscach, na której rysuje się miejsca w szkółce.",
    loadingMapSettings: "Wczytywanie ustawień mapy…",
    placesAreDrawnOnYourOwn: "Miejsca rysuje się na Twoim własnym obrazie.",
    theMapIsShowingSatellitePictures:
      "Mapa pokazuje zdjęcia satelitarne z Esri.",
    theMapIsShowingAStreet:
      "Mapa pokazuje ulice z OpenStreetMap. Dodaj klucz do zdjęć satelitarnych albo własny obraz, aby obrysować szklarnie.",
    satellitePictures: "Zdjęcia satelitarne",
    theMapUnderPlacesShowsSatellite:
      "Z darmowym kluczem mapa w Miejscach pokazuje zdjęcia satelitarne z Esri. Bez niego pokazuje mapę ulic.",
    gettingAKey: "Jak zdobyć klucz",
    signUpForAFreeArcgis: "Załóż darmowe konto ArcGIS Location Platform.",
    goToArcgis: "Przejdź do ArcGIS",
    createAnApiKeyAndTick:
      "Utwórz klucz API i zaznacz uprawnienia do map podkładowych oraz geokodowanie, aby szukać miejsc po adresie.",
    limitItToThisAddressSo:
      "Ogranicz go do tego adresu, {origin}, żeby nie dało się go użyć gdzie indziej.",
    pasteItHereTheFreeAllowance:
      "Wklej go tutaj. Darmowy limit znacznie przekracza potrzeby szkółki.",
    esriApiKey: "Klucz API Esri",
    saveKey: "Zapisz klucz",
    removeKey: "Usuń klucz",
    pasteAnEsriApiKeyAbove: "Najpierw wklej powyżej klucz API Esri.",
    yourOwnPicture: "Twój własny obraz",
    noKeyUploadAnAerialPhoto:
      "Nie masz klucza? Prześlij zdjęcie lotnicze, zdjęcie z drona albo plan szkółki i rysuj miejsca na nim. Miejsca narysowane na obrazie i na mapie są osobne, bo jedno nie pokrywa się z drugim.",
    theNurseryFromAboveAsPlaces:
      "Szkółka z góry, tak jak rysuje się na niej miejsca",
    drawPlacesOn: "Rysuj miejsca na",
    satelliteMap: "Mapa satelitarna",
    streetMap: "Mapa ulic",
    thisPicture: "Ten obraz",
    replaceThePicture: "Zmień obraz",
    uploadAPicture: "Prześlij obraz",
    removeThePicture: "Usuń zdjęcie",
  },
  nurseryDetails: {
    theNurserysDetailsCouldntBeLoaded: "Nie udało się wczytać danych szkółki.",
    theNurserysDetailsHaveBeenSaved: "Dane szkółki są zapisane.",
    aPlantHealthRegistrationNumberIs:
      "Numer rejestracji fitosanitarnej jest już zapisany, więc nie został usunięty. Odśwież stronę, aby go zobaczyć.",
    thoseDetailsCouldntBeSaved: "Nie udało się zapisać tych danych.",
    theLogoMustBeAPng: "Logo musi być obrazem PNG lub JPEG mniejszym niż 2 MB.",
    theNurserysLogoHasBeenUpdated: "Logo szkółki zostało zmienione.",
    theLogoCouldntBeRemovedPlease:
      "Nie udało się usunąć logo. Spróbuj ponownie.",
    theNurserysLogoHasBeenRemoved: "Logo szkółki zostało usunięte.",
    nurseryDetails: "Dane szkółki",
    theseAreShownOnInvoicesLabels:
      "Te dane widać na fakturach, etykietach i paszportach roślin.",
    loadingTheNurserysDetails: "Wczytywanie danych szkółki…",
    theNursery: "Szkółka",
    name: "Nazwa",
    soleTradersShouldIncludeTheirOwn:
      "Osoby prowadzące jednoosobową działalność powinny podać obok nazwy firmy także własne imię i nazwisko. Spółki powinny używać nazwy z rejestru.",
    address: "Adres",
    phone: "Telefon",
    email: "E-mail",
    website: "Strona internetowa",
    plantHealthRegistrationNumber: "Numer rejestracji fitosanitarnej",
    vatNumber: "numer VAT",
    registeredForVatSoInvoicesCharge:
      "Szkółka jest płatnikiem VAT, więc faktury go doliczają",
    daysCustomersHaveToPay: "Ile dni mają klienci na zapłatę",
    howCustomersShouldPayYouOptional: "Jak klienci mają płacić (opcjonalnie)",
    accountNameSortCodeAndAccount:
      "Właściciel konta, numer rozliczeniowy banku i numer konta albo inny wybrany sposób płatności",
    printedOnEveryInvoiceYouIssue:
      "Drukowane na każdej fakturze wystawionej od teraz.",
    countSpendingOnItemsThatArent:
      "Wliczaj wydatki na rzeczy, które nie są dla szkółki",
    doYouSellPlantsToBusinesses:
      "Czy sprzedajesz rośliny firmom albo przez internet, telefonicznie lub listownie?",
    yesToBusinessesByPostCourier:
      "Tak, albo przewozimy rośliny dalej niż 10 mil (16 km) na inny nasz teren",
    noOnlyInPersonToHome: "Nie, tylko osobiście, ogrodnikom amatorom",
    areYouAuthorisedByAphaTo:
      "Czy masz zgodę APHA na wydawanie brytyjskich paszportów roślin?",
    inEnglandAndWalesThisIs:
      "W Anglii i Walii to dwa osobne kroki w APHA: najpierw rejestracja jako podmiot profesjonalny, potem wniosek o zgodę na wydawanie paszportów roślin. Rejestracja przez internet w eDomero jest bezpłatna (papierowy formularz AppAUTH kosztuje £20.66). Coroczna kontrola kosztuje £61.58 za każde 15 minut (co najmniej £123.16).",
    yesAphaHasAuthorisedUsTo:
      "Tak, mamy zgodę APHA na wydawanie brytyjskich paszportów roślin",
    notYet: "Jeszcze nie",
    imNotSure: "Nie mam pewności",
    hortiplannerWontIssueUkPlantPassports:
      "Hortiplanner nie wyda brytyjskich paszportów roślin, dopóki nie potwierdzisz powyżej zgody APHA.",
    registerAsAnOperatorGovUk: "Rejestracja podmiotu (GOV.UK, po angielsku)",
    issuingPassportsGuideGovUk:
      "Poradnik o wydawaniu paszportów (GOV.UK, po angielsku)",
    plantHealthAuthorisationRenewsOn: "Zgoda fitosanitarna odnawia się",
    noRenewalDate: "Brak daty odnowienia",
    hortiplannerRemindsYouSixWeeksBefore:
      "Hortiplanner przypomni Ci sześć tygodni wcześniej, żeby można było umówić kontrolę.",
    removeThePlantHealthRegistrationNumber:
      "Usunąć numer rejestracji fitosanitarnej ({savedRegistrationNumber})? Bez niego nie można wydawać paszportów roślin.",
    removeItAndSave: "Usuń i zapisz",
    keep: "Zachowaj {savedRegistrationNumber}",
    saveDetails: "Zapisz dane",
    logo: "Logo",
    theNurserysLogo: "Logo szkółki",
    aOneColourLogoPrintsBest:
      "Na drukarce termicznej najlepiej wychodzi logo w jednym kolorze.",
    changeTheLogo: "Zmień logo",
    addALogo: "Dodaj logo",
    removeTheLogo: "Usuń logo",
    shownOnInvoicesAndLabels: "Widać je na fakturach i etykietach.",
    anOrderTakenOnlineCounts:
      "Zamówienie złożone przez internet, telefonicznie lub listownie też się liczy, nawet jeśli dostarczasz je osobiście.",
  },
  printerAdjust: {
    thisPrintersSettingsCouldntBeLoaded:
      "Nie udało się wczytać ustawień tej drukarki. Spróbuj ponownie za chwilę.",
    thePrinterCouldntDoThatPlease:
      "Drukarka nie mogła tego zrobić. Sprawdź ją i spróbuj ponownie.",
    isLoadedAndThePrinterNow:
      "Wybrana rolka: {name}. Drukarka używa teraz jej ustawień. Po założeniu rolki skalibruj czujniki.",
    noRollIsChosenNowSo:
      "Nie wybrano teraz rolki, więc wydruki testowe mają rozmiary zapisane w Etykietach.",
    theRollCouldntBeChangedPlease:
      "Nie udało się zmienić rolki. Spróbuj ponownie.",
    thePrinterIsFeedingAFew:
      "Drukarka przesuwa kilka etykiet, aby znaleźć początek każdej. Gdy się zatrzyma, wydrukuj linijkę do wyrównania.",
    theSensorsCouldntBeCalibratedPlease:
      "Nie udało się skalibrować czujników. Sprawdź drukarkę i spróbuj ponownie.",
    thatDidntPrintPleaseCheckThe:
      "Nie udało się wydrukować. Sprawdź drukarkę i spróbuj ponownie.",
    printTheRulerAgainToCheck:
      "{x} Wydrukuj linijkę jeszcze raz, aby to sprawdzić.",
    thePrintPositionCouldntBeSaved:
      "Nie udało się zapisać położenia druku. Spróbuj ponownie.",
    thePositionIsSavedPrintThe:
      "Położenie jest zapisane. {x} Wydrukuj linijkę jeszcze raz, aby to sprawdzić.",
    pleaseCheckThoseNumbersPrintingCan:
      "Sprawdź te liczby. Druk można przesunąć do 25 mm w lewo lub w prawo i do {mostDown} mm w górę lub w dół.",
    theSpeedIsSaved: "Prędkość jest zapisana",
    thePrintersOwn: "takie jak ustawiono w drukarce",
    theDarknessIsNow: "Zaczernienie jest teraz: {level}",
    andItsKeptFor:
      "{what}. To ustawienie zostanie zapamiętane dla rolki {name}.",
    pleaseCheckThoseNumbersDarknessCan:
      "Sprawdź te liczby. Zaczernienie może wynosić od 0 do {darkest}, a prędkość od 1 do 12 cali na sekundę.",
    thePrinterSettingsAreSavedCalibrate:
      "Ustawienia drukarki są zapisane. Skalibruj czujniki ponownie, jeśli zmienił się sposób znajdowania etykiet.",
    pleaseCheckTheGapItCan: "Sprawdź przerwę. Może mieć od 0 do 25 mm.",
    removeItsLabelsWillOpenAs:
      "Usunąć: {name}? Etykiety z tej drukarki będą otwierać się jako PDF, dopóki nie przejmie ich inna.",
    thePrinterCouldntBeRemovedPlease:
      "Nie udało się usunąć drukarki. Spróbuj ponownie.",
    adjustAndTest: "Dopasuj i przetestuj: {name}",
    adjustAndTest2: "Dopasuj i przetestuj",
    adjustingAndTestingAPrinter: "dopasowanie i test drukarki",
    loadingPrinterSettings: "Wczytywanie ustawień drukarki…",
    workThroughTheseInOrderWhen:
      "Przejdź te kroki po kolei, gdy drukarka jest nowa albo po zmianie rolki. Potem używaj tylko tego, co potrzebne.",
    isItReady: "Czy jest gotowa?",
    hortiplannerAsksThePrinterHowIt:
      "Hortiplanner pyta drukarkę o jej stan, nie zużywając etykiety.",
    checking: "Sprawdzanie…",
    checkThePrinter: "Sprawdź drukarkę",
    resumePrinting: "Wznów drukowanie",
    itsAPrintingDotsAnInch:
      "To {model}, drukuje {dotsPerInch} punktów na cal, oprogramowanie {firmware}.",
    itsAPrintingDotsAnInch2:
      "To {model}, drukuje {dotsPerInch} punktów na cal.",
    itsAWithFirmware: "To {model}, oprogramowanie {firmware}.",
    itsA: "To {model}.",
    itAnsweredFromInMs:
      "Odpowiedź przyszła z {resolvedAddress} w {latencyMs} ms.",
    roll: "Rolka",
    rollLoadedInThisPrinter: "Rolka założona w tej drukarce",
    noRollChosen: "Nie wybrano rolki",
    addTheRollsYouBuyFirst:
      "Najpierw dodaj rolki, które kupujesz, żeby wydruki testowe były do nich dopasowane.",
    goToLabelRolls: "Przejdź do rolek etykiet",
    useThisRibbon: "{loadedStock}. Użyj tej taśmy: {ribbonNote}.",
    calibrateAfterFittingARollSo:
      "Kalibruj po założeniu rolki, żeby drukarka znalazła początek każdej etykiety. Przesunie od 2 do 4 etykiet.",
    sending: "Wysyłanie…",
    calibrateSensors: "Skalibruj czujniki",
    lineItUp: "Wyrównaj",
    printTheRulerThenCheckThat:
      "Wydrukuj linijkę i sprawdź, czy wszystkie cztery zewnętrzne linie są na etykiecie, a zacieniona ramka wypada na końcówce.",
    printTheRulerThenCheckThat2:
      "Wydrukuj linijkę i sprawdź, czy wszystkie cztery zewnętrzne linie są na etykiecie.",
    ifNotMoveThePrintingAnd:
      "Jeśli nie, przesuń druk i wydrukuj ją jeszcze raz.",
    theAlignmentRulerIsOnIts:
      "Linijka do wyrównania jest w drodze do drukarki.",
    printAlignmentRuler: "Wydrukuj linijkę do wyrównania",
    moveThePrinting: "Przesuń druk",
    left05Mm: "W lewo 0.5 mm",
    right05Mm: "W prawo 0.5 mm",
    up05Mm: "W górę 0.5 mm",
    down05Mm: "W dół 0.5 mm",
    undoAllMoves: "Cofnij wszystkie przesunięcia",
    orTypeTheExactPosition: "Albo wpisz dokładne położenie",
    rightMm: "W prawo (mm)",
    downMm: "W dół (mm)",
    turnTheLabel: "Obróć etykietę",
    notTurned: "Bez obrotu",
    n90Clockwise: "90° w prawo",
    upsideDown: "Do góry nogami",
    n270Clockwise: "270° w prawo",
    useAMinusNumberToMove:
      "Wpisz liczbę ujemną, aby przesunąć w lewo lub w górę.",
    saveThePosition: "Zapisz położenie",
    darknessAndSpeed: "Zaczernienie i prędkość",
    thisPrinterIsUsingItsOwn: "Ta drukarka używa własnego zaczernienia.",
    theDarknessIsOnAScale:
      "Zaczernienie wynosi {darkness} w skali od 0 do {darkest}.",
    saveDarknessAndSpeedForThis: "Zapisz zaczernienie i prędkość dla tej rolki",
    eachTimeYouLoadTheDarkness:
      "Za każdym razem, gdy wybierzesz rolkę {name}, wrócą zapisane tu zaczernienie i prędkość.",
    thisChangesThePrinterForNow:
      "To zmienia drukarkę tylko na razie. Ponowny wybór rolki {name} przywróci jej własne zaczernienie i prędkość.",
    changeTheDarkness: "Zmień zaczernienie",
    lighter: "Jaśniej",
    darker: "Ciemniej",
    notSureWhichIsBestA:
      "Nie wiesz, które jest najlepsze? Test zaczernienia drukuje 5 etykiet, każdą trochę ciemniejszą od poprzedniej i z jej numerem.",
    fiveLabelsAreOnTheirWay:
      "Pięć etykiet jest w drodze. Potrzyj każdą mokrym kciukiem i zapisz numer, który jest najostrzejszy i się nie rozmazuje.",
    printDarknessSweep: "Wydrukuj test zaczernienia",
    saveTheBestDarkness: "Zapisz najlepsze zaczernienie",
    save: "Zapisz {level}",
    speedInInchesASecond1: "Prędkość w calach na sekundę, od 1 do 12",
    thePrintersOwn2: "Jak w drukarce",
    saveTheSpeed: "Zapisz prędkość",
    printASample: "Wydrukuj próbkę",
    samplesAreDrawnToFitThe:
      "Próbki są dopasowane do rolki {name}. Najlepszy rodzaj jest już wybrany.",
    samplesAreTheSizeSavedUnder:
      "Próbki mają rozmiar zapisany w Etykietach, bo nie wybrano rolki.",
    kindOfLabel: "Rodzaj etykiety",
    theSampleIsOnItsWay: "Próbka jest w drodze do drukarki.",
    printSample: "Wydrukuj próbkę",
    morePrinterControls: "Więcej funkcji drukarki",
    printMethod: "Metoda druku",
    leaveThePrintersOwnSetting: "Zostaw własne ustawienie drukarki",
    howItFindsEachLabel: "Jak znajduje każdą etykietę",
    savePrinterSettings: "Zapisz ustawienia drukarki",
    theLabelsWaitingInThePrinter:
      "Etykiety czekające w drukarce zostały usunięte.",
    clearThePrintQueue: "Wyczyść kolejkę druku",
    thePrinterWillKeepTheseSettings:
      "Drukarka zachowa te ustawienia po wyłączeniu.",
    saveSettingsToThePrintersMemory: "Zapisz ustawienia w pamięci drukarki",
    thePrinterIsPrintingAList: "Drukarka drukuje listę swoich ustawień.",
    printPrinterConfiguration: "Wydrukuj konfigurację drukarki",
    removeThisPrinter: "Usuń tę drukarkę",
    thisPrinterIsntHereAnyMore:
      "Tej drukarki już tu nie ma. Mogła zostać usunięta na innym urządzeniu.",
    goToPrinters: "Przejdź do Drukarek",
  },
  printerWizard: {
    printerModel: "Model drukarki",
    networkAndTest: "Sieć i test",
    rollAndLabels: "Rolka i etykiety",
    zebraZt230: "Zebra ZT230",
    enterThePrintersIpAddressOr:
      "Najpierw podaj adres IP lub nazwę sieciową drukarki.",
    hortiplannerReachedThePrinterAt:
      "Hortiplanner połączył się z drukarką pod adresem {resolvedAddress}.",
    itsA: "To {model}.",
    checkTheAddressForExample192:
      "Sprawdź adres (na przykład 192.168.110.50, bez http://) i port (zwykle 9100).",
    couldNotReachTheServerTo:
      "Nie można połączyć się z serwerem, aby przetestować drukarkę. Sprawdź połączenie i spróbuj ponownie.",
    giveThisPrinterAClearName: "Najpierw nadaj tej drukarce czytelną nazwę.",
    enterThePrintersIpAddressOr2:
      "Podaj adres IP lub nazwę sieciową drukarki (bez http://).",
    saved: "Zapisano: {name}.",
    theresAlreadyAPrinterWithThat: "Jest już drukarka o tej nazwie.",
    pleaseCheckThePrinterAddressPort:
      "Sprawdź adres, port i liczby kalibracji drukarki.",
    edit: "Edytuj: {name}",
    setUpALabelPrinter: "Skonfiguruj drukarkę etykiet",
    chooseAPrinterModelPreset: "Wybierz model drukarki",
    printerName: "Nazwa drukarki",
    pottingBenchZebraZt230: "Zebra ZT230 przy stole do przesadzania",
    printerLanguage: "Język drukarki",
    printHeadResolution: "Rozdzielczość głowicy",
    n203DotsAnInch: "203 punkty na cal",
    n300DotsAnInch: "300 punktów na cal",
    n600DotsAnInch: "600 punktów na cal",
    printMethod: "Metoda druku",
    maxPrintableWidthMm: "Największa szerokość druku (mm)",
    choosingAPresetAboveFillsIn:
      "Wybór modelu powyżej uzupełnia język drukarki, liczbę punktów na cal i największą szerokość. W przypadku innego modelu sprawdź kartę techniczną drukarki.",
    reserveAFixedIpAddressFor:
      "Zarezerwuj dla drukarki stały adres IP w routerze, żeby nigdy się nie zmieniał. Większość drukarek drukuje swój adres IP po przytrzymaniu przycisku wysuwu lub anulowania.",
    ipAddressOrNetworkName: "Adres IP lub nazwa sieciowa",
    port: "Port",
    checking: "Sprawdzanie…",
    checkThePrinterNoLabel: "Sprawdź drukarkę (bez etykiety)",
    useDotsAnInch: "Użyj {detectedDpi} punktów na cal",
    leaveTheGapAt2Mm:
      "Przy większości rolek zostaw przerwę 2 mm albo puste pole, aby użyć ustawienia drukarki.",
    rollCurrentlyLoadedInThisPrinter: "Rolka założona teraz w tej drukarce",
    noRollChosen: "Nie wybrano rolki",
    thePrinterTakesOnTheRolls:
      "Drukarka przejmuje ustawienia rolki, na przykład zaczernienie i prędkość. Inną rolkę możesz wybrać później w „Dopasuj i przetestuj”.",
    whichLabelsPrintHere: "Które etykiety drukują się tutaj",
    darkness0To15LeaveBlank:
      "Zaczernienie (od 0 do 15, puste oznacza ustawienie drukarki)",
    darkness0To30LeaveBlank:
      "Zaczernienie (od 0 do 30, puste oznacza ustawienie drukarki)",
    n20ForResin: "20 dla żywicy",
    n3Or4ForResin: "3 lub 4 dla żywicy",
    darknessAndSpeedAreOptionalSo:
      "Zaczernienie i prędkość są opcjonalne. Możesz zostawić je puste i dobrać później na stronie „Dopasuj i przetestuj” drukarki.",
    onTheFirstDay: "Pierwszego dnia",
    reserveThePrintersAddressOnYour:
      "Zarezerwuj adres drukarki w routerze, żeby nigdy się nie zmieniał.",
    loadAFullResinRibbonInk:
      "Załóż taśmę w pełni żywiczną, tuszem na zewnątrz, żeby etykiety przetrwały na dworze.",
    onceItsSavedHereOpenAdjust:
      "Po zapisaniu drukarki otwórz „Dopasuj i przetestuj”. Wybierz rolkę, skalibruj czujniki i wydrukuj linijkę do wyrównania.",
    printASampleAndRubIt:
      "Wydrukuj próbkę i potrzyj ją mokrym kciukiem. Jeśli tusz się rozmazuje, zrób test zaczernienia. Dla żywicy na Zebrze ZT230 zwykle najlepsze jest od 18 do 22.",
    saveChanges: "Zapisz zmiany",
    savePrinter: "Zapisz drukarkę",
  },
  printers: {
    printersCouldntBeLoadedJustNow:
      "Nie udało się wczytać drukarek. Spróbuj ponownie za chwilę.",
    savedTheseNowPrintOn: "Zapisano. Te etykiety drukują się teraz na: {name}.",
    savedTheseNoLongerPrintOn:
      "Zapisano. Te etykiety nie drukują się już na: {name}.",
    thatChangeCouldntBeSavedPlease:
      "Nie udało się zapisać tej zmiany. Spróbuj ponownie.",
    printers: "Drukarki",
    labelsCanGoStraightToA:
      "Etykiety mogą trafiać prosto do drukarki etykiet w Twojej sieci. Każdą etykietę można też otworzyć jako PDF i stamtąd wydrukować.",
    setUpAPrinter: "Skonfiguruj drukarkę",
    goToLabels: "Przejdź do Etykiet",
    loadingPrinters: "Wczytywanie drukarek…",
    yourPrinters: "Twoje drukarki",
    port: "{address}, port {port}",
    loadedWith: "Założona rolka: {name}",
    noRollIsChosenForThis: "Dla tej drukarki nie wybrano jeszcze rolki.",
    adjustAndTest: "Dopasuj i przetestuj: {name}",
    adjustAndTest2: "Dopasuj i przetestuj",
    edit: "Edytuj: {name}",
    nextChooseAdjustAndTestTo:
      "{message} Teraz wybierz „Dopasuj i przetestuj”, aby ją sprawdzić i wyrównać etykiety.",
    whichPrinterPrintsEachLabel: "Która drukarka drukuje daną etykietę",
    tickMoreThanOnePrinterTo:
      "Zaznacz więcej niż jedną drukarkę, aby za każdym razem wybierać. Etykieta bez zaznaczenia otwiera się jako PDF.",
    label: "Etykieta",
    opensAsAPdf: "Otwiera się jako PDF",
    printOn: "Drukuj na {name}: {item}",
    youHaventSetUpALabel:
      "Nie masz jeszcze skonfigurowanej drukarki etykiet, więc każda etykieta otwiera się jako PDF. Wybierz „Skonfiguruj drukarkę”, aby przejść przez to w trzech krokach.",
  },
  privacy: {
    yourDataAndPrivacy: "Twoje dane i prywatność",
    whatHortiplannerKeepsAboutPeopleWho:
      "Co Hortiplanner przechowuje o osobach pracujących w szkółce, dlaczego, kto to widzi i jak długo.",
    whatHortiplannerKeepsAboutYou: "Co Hortiplanner przechowuje o Tobie",
    hortiplannerKeepsYourNameTheWay:
      "Hortiplanner przechowuje Twoje imię i nazwisko, sposób logowania (na przykład skrót hasła, klucz dostępu, skrót kodu PIN wspólnych urządzeń lub powiązanie z logowaniem pracowniczym) oraz zdjęcie lub melodię logowania dodane do Twojego konta.",
    whenYouRecordDailyNurseryWork:
      "Gdy zapisujesz codzienną pracę, Hortiplanner zachowuje, kto i kiedy zapisał każdą pracę, przeniesienie, liczenie, zabieg, kontrolę zdrowia roślin lub paszport.",
    ifYouUseAskHortiplannerWhile:
      "Jeśli korzystasz z „Zapytaj Hortiplanner” na własnym koncie, rozmowy są zachowane tylko dla Ciebie, żeby można było do nich wrócić. Serwer zapisuje też, ile kosztowało każde pytanie i kiedy je zadano.",
    whyItIsKeptAndWho: "Dlaczego to jest przechowywane i kto to widzi",
    nurseryRecordsAreKeptSoThe:
      "Zapisy szkółki są przechowywane po to, by zespół wiedział, co działo się z każdą uprawą, a szkółka mogła prześledzić swoje rośliny i spełnić wymogi zdrowia roślin.",
    colleaguesSignedInOnRecognisedDevices:
      "Osoby zalogowane na rozpoznanych i wspólnych urządzeniach widzą Twoje imię i zdjęcie przy Twojej pracy. Tylko właściciel może zarządzać kontami personelu, widzieć wyniki firmy i łączny koszt „Zapytaj Hortiplanner”.",
    nobodyElseInHortiplannerCanRead:
      "Nikt inny w Hortiplannerze nie może czytać Twoich zapisanych rozmów, nawet właściciel. Hortiplanner sam nie dodaje nazwisk personelu, gdy korzysta z zewnętrznego dostawcy AI, ale to, co ktoś wpisze w pytaniu lub notatce z pracy, może zostać wysłane.",
    howLongItIsKept: "Jak długo jest przechowywane",
    savedAskHortiplannerConversationsAreRemoved:
      "Zapisane rozmowy są usuwane automatycznie rok po ostatnim wpisie. Możesz też wcześniej usunąć dowolną z nich lub wszystkie w „Zapytaj Hortiplanner”.",
    outgoingEmailDeliveryLogsAreRemoved:
      "Dzienniki wysyłki e-maili są usuwane automatycznie po 90 dniach.",
    nurseryWorkRecordsAndPlantHealth:
      "Zapisy pracy i śledzenia zdrowia roślin pozostają w stałej historii szkółki, a kopie zapasowe bazy danych mogą zawierać wcześniejsze wersje tak długo, jak szkółka je przechowuje.",
    whenYouLeaveOrWantDetails: "Gdy odchodzisz lub chcesz usunąć dane",
    whenTheOwnerMarksYouAs:
      "Gdy właściciel zaznaczy, że już tu nie pracujesz, Twoje hasło, kod PIN wspólnych urządzeń, klucze dostępu, powiązanie z logowaniem pracowniczym, zdjęcie, melodia logowania i tokeny API są od razu usuwane, a otwarte sesje kończą się w ciągu minuty.",
    afterYouHaveLeftTheOwner:
      "Po Twoim odejściu właściciel może też usunąć Twoje dane osobowe w sekcji Personel. Usuwa to zapisane rozmowy i zastępuje Twoje nazwisko neutralnym określeniem, chyba że przepisy wymagają zachowania go w zapisach zdrowia roślin, zabiegów, wysyłek lub brytyjskich paszportów roślin.",
    ifYouHaveAQuestionAbout:
      "Jeśli masz pytanie o swoje dane albo chcesz coś poprawić lub usunąć, porozmawiaj z właścicielem szkółki.",
  },
  sensors: {
    sensorsCouldntBeLoadedJustNow:
      "Nie udało się wczytać czujników. Spróbuj ponownie za chwilę.",
    aPlaceNoLongerUsed: "Miejsce już nieużywane",
    anotherSensorAlreadyHasThatName: "Inny czujnik ma już tę nazwę.",
    giveTheSensorANameAnd: "Nadaj czujnikowi nazwę i wybierz jego miejsce.",
    giveANewKeyTheOld:
      "Nadać nowy klucz czujnikowi {name}? Stary od razu przestanie działać.",
    aNewKeyCouldntBeCreated:
      "Nie udało się utworzyć nowego klucza. Spróbuj ponownie.",
    stopUsingItsKeyStopsWorking:
      "Zakończyć używanie: {name}? Klucz przestanie działać, a odczyty zostaną zachowane.",
    thatSensorCouldntBeStoppedJust:
      "Nie udało się wyłączyć tego czujnika. Spróbuj ponownie.",
    temperature185Humidity72: '{"temperature": 18.5, "humidity": 72}',
    sensors: "Czujniki",
    temperatureAndHumiditySensorsSendReadings:
      "Czujniki temperatury i wilgotności wysyłają odczyty do Hortiplannera, a „Klimat” w Miejscach pokazuje je na wykresach dla każdego miejsca. Może je wysyłać Home Assistant albo dowolna mała płytka, która potrafi wysłać żądanie sieciowe.",
    loadingSensors: "Wczytywanie czujników…",
    theKeyFor: "Klucz: {name}",
    copyItNowItWontBe:
      "Skopiuj go teraz, bo nie pojawi się ponownie. Każdy, kto go ma, może wysyłać odczyty tego czujnika, więc przechowuj go jak hasło.",
    copyTheKey: "Skopiuj klucz",
    forHomeAssistant: "Dla Home Assistant",
    putThisInConfigurationYamlChange:
      "Wstaw to do configuration.yaml, zmień dwie nazwy czujników na własne i uruchom ponownie Home Assistant. Odczyt jest wysyłany co pięć minut.",
    copyThis: "Skopiuj to",
    anythingElseSendsAPostTo:
      'Każde inne urządzenie wysyła POST na /api/sensor-readings z nagłówkiem "Authorization: Bearer" i kluczem oraz treścią taką jak {example}.',
    itCanSendUpToOne: "Może wysyłać najwyżej jeden odczyt na minutę.",
    changeTheSensor: "Zmień czujnik",
    addASensor: "Dodaj czujnik",
    name: "Nazwa",
    greenhouse1Sensor: "Czujnik w szklarni 1",
    place: "Miejsce",
    choose: "Wybierz…",
    addThisSensor: "Dodaj ten czujnik",
    lastHeard: "Ostatni sygnał {age}",
    notHeardFromYet: "Jeszcze brak sygnału",
    giveItANewKey: "Nadaj nowy klucz",
    stopUsing: "Przestań używać",
    thereAreNoSensorsYet: "Nie ma jeszcze czujników.",
  },
  signInLevel: {
    signInSettingsCouldntBeLoaded:
      "Nie udało się wczytać ustawień logowania. Spróbuj ponownie za chwilę.",
    noSigningIn: "Bez logowania",
    devicesGoStraightInWorkIs:
      "Urządzenia wchodzą od razu. Praca jest zapisywana jako zespół szkółki, więc nie widać, kto co zrobił.",
    tapYourName: "Dotknij swojego nazwiska",
    everyoneTapsTheirNameWithNothing:
      "Każdy dotyka swojego nazwiska i nic nie wpisuje, także na wspólnym urządzeniu. Przy pracy widać, kto ją wykonał.",
    eachPersonsOwnWay: "Każdy na swój sposób",
    eachPersonSignsInTheWay:
      "Każdy loguje się tak, jak ustawiono dla niego w sekcji Personel. Wspólne urządzenie prosi o kod PIN.",
    strict: "Ścisłe",
    everyoneNeedsAPasswordPasskeyOr:
      "Każdy potrzebuje hasła, klucza dostępu lub logowania pracowniczego, a na wspólnym urządzeniu kodu PIN.",
    thatSignInSettingCouldntBe:
      "Nie udało się zapisać tego ustawienia logowania. Spróbuj ponownie.",
    letAnyDeviceOnTheNurserys:
      "Wpuszczać każde urządzenie w sieci szkółki od razu, bez logowania? Zrób to tylko wtedy, gdy do Hortiplannera nie da się wejść spoza szkółki.",
    letStaffSignInByTapping:
      "Pozwolić personelowi logować się dotknięciem nazwiska, bez wpisywania czegokolwiek? Zrób to tylko wtedy, gdy do Hortiplannera nie da się wejść spoza szkółki.",
    howMuchSigningIn: "Jak ścisłe ma być logowanie",
    loadingSignInSettings: "Wczytywanie ustawień logowania…",
    yourOwnAccountAlwaysNeedsYour:
      "Twoje własne konto zawsze wymaga hasła lub klucza dostępu, żeby ustawienia szkółki pozostały w Twoich rękach.",
  },
  signingIn: {
    signingIn: "Logowanie",
    thisIsHowStaffGetInto:
      "Tak personel wchodzi do Hortiplannera. Hasło, kod PIN i zaproszenie każdej osoby są w sekcji Personel.",
  },
  stations: {
    sharedDevicesCouldntBeLoadedJust:
      "Nie udało się wczytać wspólnych urządzeń. Spróbuj ponownie za chwilę.",
    makeThisASharedDeviceYoull:
      "Zrobić z tego wspólne urządzenie? Nastąpi wylogowanie z Twojego konta.",
    giveAtLeastOnePersonA:
      "Najpierw nadaj co najmniej jednej osobie w sekcji Personel kod PIN do wspólnych urządzeń, bo inaczej nikt nie mógłby się tu zalogować.",
    pleaseGiveThisDeviceAName: "Nadaj nazwę temu urządzeniu.",
    stopBeingASharedDevice: "Czy {name} ma przestać być wspólnym urządzeniem?",
    thatSharedDeviceCouldntBeRemoved:
      "Nie udało się usunąć tego wspólnego urządzenia. Spróbuj ponownie.",
    sharedDevices: "Wspólne urządzenia",
    aSharedDeviceIsAPhone:
      "Wspólne urządzenie to telefon, tablet lub komputer, który zostaje w szkółce. Personel dotyka swojego nazwiska i wpisuje kod PIN.",
    loadingSharedDevices: "Wczytywanie wspólnych urządzeń…",
    setUpThisDevice: "Skonfiguruj to urządzenie",
    nameForThisDevice: "Nazwa tego urządzenia",
    makeThisASharedDevice: "Zrób z tego wspólne urządzenie",
  },
  vatRatesCard: {
    theVatRatesCouldntBeFetched:
      "Nie udało się pobrać stawek VAT. Spróbuj ponownie za minutę.",
    changeTheStandardRateFromTo:
      "Zmienić stawkę podstawową z {from}% na {to}% i obniżoną z {from2}% na {to2}%? Będą obowiązywać od dziś, a to, co już zapisano, się nie zmieni.",
    changeTheStandardRateFromTo2:
      "Zmienić stawkę podstawową z {from}% na {to}%? Będzie obowiązywać od dziś, a to, co już zapisano, się nie zmieni.",
    changeTheReducedRateFromTo:
      "Zmienić stawkę obniżoną z {from}% na {to}%? Będzie obowiązywać od dziś, a to, co już zapisano, się nie zmieni.",
    pleasePutTheRateInAs:
      "Podaj stawkę w procentach od 0 do 100, na przykład 20 lub 17.5.",
    theReducedRateCantBeHigher:
      "Stawka obniżona nie może być wyższa od podstawowej.",
    thoseAreAlreadyTheRatesIn:
      "Te stawki już obowiązują, więc nic się nie zmieniło.",
    theVatRatesCouldntBeSaved:
      "Nie udało się zapisać stawek VAT. Sprawdź je i spróbuj ponownie.",
    theNewVatRatesAreUsed: "Nowe stawki VAT obowiązują od dziś.",
    theStandardRateIsFromToday: "Stawka podstawowa wynosi od dziś {to}%.",
    theReducedRateIsFromToday: "Stawka obniżona wynosi od dziś {to}%.",
    vatRates: "Stawki VAT",
    theseAreUsedToWorkOut: "Służą do obliczania VAT na fakturach.",
    theNurseryIsntRegisteredForVat:
      "Szkółka nie jest płatnikiem VAT, więc faktury go nie doliczają. Te stawki czekają na później.",
    standardRate: "Stawka podstawowa (%)",
    reducedRate: "Stawka obniżona (%)",
    theZeroRateIsAlways0:
      "Stawka zerowa to zawsze 0%, więc nie ma tu nic do ustawienia.",
    changeTheRates: {
      one: "Zmień stawkę",
      few: "Zmień stawki",
      many: "Zmień stawki",
      other: "Zmień stawki",
    },
    keepTheRatesAsTheyAre: {
      one: "Zostaw {from}%",
      few: "Zostaw stawki bez zmian",
      many: "Zostaw stawki bez zmian",
      other: "Zostaw stawki bez zmian",
    },
    saveTheVatRates: "Zapisz stawki VAT",
    aNewRateIsUsedFrom:
      "Nowa stawka obowiązuje od dziś. Wystawione już faktury zachowują stawkę, z którą je obliczono.",
    earlierRates: "Wcześniejsze stawki",
  },
  jobs: {
    everyWeeks: {
      one: "Co {count} tydzień",
      few: "Co {count} tygodnie",
      many: "Co {count} tygodni",
      other: "Co {count} tygodni",
    },
    everyDays: {
      one: "Co {count} dzień",
      few: "Co {count} dni",
      many: "Co {count} dni",
      other: "Co {count} dni",
    },
    aphaRegistrationCheck30April: "Kontrola rejestracji w APHA (30 kwietnia)",
    checkYourRegistrationDetailsWithApha: "Sprawdź dane rejestracyjne w APHA",
    confirmYourRegistrationDetailsPlantTypes:
      "Co roku do 30 kwietnia potwierdź w APHA dane rejestracyjne, rodzaje roślin i tereny.",
    staffPlantHealthTraining1March:
      "Szkolenie personelu ze zdrowia roślin (1 marca)",
    reviewStaffPlantHealthTraining:
      "Odśwież szkolenie personelu ze zdrowia roślin",
    makeSureEveryoneHandlingPlantsKnows:
      "Upewnij się, że każdy, kto pracuje z roślinami, umie rozpoznać szkodniki i choroby i wie, co zrobić, gdy podejrzewa problem podlegający zgłoszeniu (groźnego szkodnika lub chorobę, które trzeba zgłosić do APHA).",
    pestAndDiseasePlan1March: "Plan na szkodniki i choroby (1 marca)",
    reviewSuspectedPestAndDiseasePlan:
      "Sprawdź plan na wypadek podejrzenia szkodników i chorób",
    reviewWhoContactsApha03001000:
      "Sprawdź, kto kontaktuje się z APHA (0300 1000 313) i jak izoluje się rośliny, gdy podejrzewa się szkodnika lub chorobę podlegające zgłoszeniu (które trzeba zgłosić do APHA).",
    jobsCouldntBeLoadedJustNow:
      "Nie udało się wczytać zadań. Spróbuj ponownie za chwilę.",
    saved: "Zapisano: {title}.",
    pleaseGiveTheJobAName:
      "Nadaj zadaniu nazwę i podaj, jak często wraca, od raz dziennie do raz w roku.",
    stopItWontComeUpAgain:
      "Zakończyć „{title}”? Zadanie już nie wróci, ale to, co zrobiono, pozostanie zapisane.",
    thatJobCouldntBeStoppedJust:
      "Nie udało się zakończyć tego zadania. Spróbuj ponownie.",
    everyYearOn: "Co roku {date}",
    everyWeek: "Co tydzień",
    everyDay: "Codziennie",
    job: "Zadanie",
    ownerOnly: "{title} (tylko właściciel)",
    howOften: "Jak często",
    where: "Gdzie",
    anywhere: "Gdziekolwiek",
    nextDue: "Następny termin",
    due: "{nextDue} (do zrobienia)",
    lastDone: "Ostatnio zrobione",
    notYet: "Jeszcze nie",
    change: "Zmień: {title}",
    jobs: "Zadania",
    repeatingJobs: "powtarzające się zadania",
    jobsThatComeRoundAgainSuch:
      "Zadania, które wracają, takie jak podlewanie, nawożenie czy opryski. Pojawiają się w „Zapisz pracę”, gdy nadejdzie termin, a zwykłe zadania może odhaczyć każdy. Zadania „Tylko dla właściciela” są ukryte przed personelem i tylko właściciele mogą je odhaczyć. Potem następny termin przesuwa się sam.",
    addAJob: "Dodaj zadanie",
    loadingJobs: "Wczytywanie zadań…",
    placesCouldntBeLoadedJustNow:
      "Nie udało się wczytać miejsc, więc na razie nie można wybrać miejsca dla zadania.",
    changeTheJob: "Zmień zadanie",
    quickYearlyRemindersForTheOwner:
      "Szybkie coroczne przypomnienia dla właściciela:",
    what: "Co",
    waterHouse1: "Podlać szklarnię 1",
    everyFewDaysOrWeeks: "Co kilka dni lub tygodni",
    everyYearOnADate: "Co roku w danym dniu",
    day: "Dzień",
    month: "Miesiąc",
    n29FebruaryMovesTo28February:
      "W latach nieprzestępnych 29 lutego zmienia się na 28 lutego.",
    every: "Co",
    daysOrWeeks: "Dni lub tygodnie",
    days: "dni",
    weeks: "tygodnie",
    onlyForTheOwner: "Tylko dla właściciela",
    staffWontSeeThisJobOn:
      "Personel nie zobaczy tego zadania w „Zapisz pracę” ani w powiadomieniach i tylko właściciel może je odhaczyć.",
    whereOptional: "Gdzie (opcjonalnie)",
    pickAValidDayAndMonth:
      "Wybierz prawidłowy dzień i miesiąc dla tego corocznego zadania.",
    enterHowOftenThisJobComes:
      "Podaj, jak często wraca to zadanie, od 1 do 365 dni.",
    addThisJob: "Dodaj to zadanie",
    stop: "Zakończ: {title}",
    stopTheJob: "Zakończ zadanie",
    thereAreNoJobsYet:
      "Nie ma jeszcze zadań. Dodaj to, co robisz regularnie, na przykład podlewanie lub nawożenie. Każde zadanie pojawi się w „Zapisz pracę” w dniu, w którym trzeba je wykonać.",
    repeatingJobs2: "Powtarzające się zadania",
    ownerOnly2: "Tylko właściciel",
    nextDue2: "następnie {nextDue} (do zrobienia)",
    next: "następnie {nextDue}",
    lastDoneBy: "Ostatnio {lastDoneOn}, {lastDoneBy}",
    lastDone2: "Ostatnio {lastDoneOn}",
    jobs2: "zadania",
    dayByPerson: "{day}, {person}",
  },
} as const;
