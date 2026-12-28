export const settings = {
  assistantSettings: {
    usingFree:
      "Du nutzt {model}, das ist kostenlos. Es kann keine Fotos lesen.",
    usingFreeReadsPhotos:
      "Du nutzt {model}, das ist kostenlos und kann Fotos lesen.",
    usingUnder:
      "Du nutzt {model}, das kostet weniger als 0.1¢ pro Frage. Es kann keine Fotos lesen.",
    usingUnderReadsPhotos:
      "Du nutzt {model}, das kostet weniger als 0.1¢ pro Frage und kann Fotos lesen.",
    usingAbout:
      "Du nutzt {model}, das kostet etwa {cents}¢ pro Frage. Es kann keine Fotos lesen.",
    usingAboutReadsPhotos:
      "Du nutzt {model}, das kostet etwa {cents}¢ pro Frage und kann Fotos lesen.",
    thisMonth: "{amount} diesen Monat",
    thisMonthQuestions: {
      one: "{amount} diesen Monat, {count} Frage",
      other: "{amount} diesen Monat, {count} Fragen",
    },
    theAiAssistantSettingsCouldntBe:
      "Die Einstellungen des KI-Assistenten konnten nicht geladen werden.",
    openroutersListOfModelsCouldntBe:
      "Die Modellliste von OpenRouter konnte nicht geladen werden. Versuche es später noch einmal.",
    under01AQuestion: "unter 0.1¢ pro Frage",
    aboutAQuestion: "etwa {each}¢ pro Frage",
    thatKeyDoesntLookRightOpenrouter:
      "Dieser Schlüssel sieht nicht richtig aus. OpenRouter-Schlüssel beginnen mit sk-or-.",
    yourAiAssistantSettingsCouldntBe:
      "Die Einstellungen des KI-Assistenten konnten gerade nicht gespeichert werden. Bitte versuche es noch einmal.",
    theKeyHasBeenTakenAway:
      "Der Schlüssel ist entfernt. „Hortiplanner fragen“ bleibt aus, bis du einen neuen hinzufügst.",
    saved: "Gespeichert.",
    aiAssistant: "KI-Assistent",
    askHortiplannerAnswersQuestionsAboutPlants:
      "„Hortiplanner fragen“ beantwortet Fragen zu Pflanzen und zu den Aufzeichnungen der Gärtnerei und sieht sich Pflanzenfotos an. Dafür nutzt es ein KI-Modell, das du über OpenRouter wählst. Du bezahlst den Verbrauch bei OpenRouter. Hortiplanner schlägt nichts auf.",
    loadingAiAssistantSettings:
      "Einstellungen des KI-Assistenten werden geladen…",
    openrouterKey: "OpenRouter-Schlüssel",
    aKeyIsSaved: "Ein Schlüssel ist gespeichert.",
    noKeyHasBeenAddedYet: "Es ist noch kein Schlüssel hinzugefügt.",
    itHasSpentOfItsLimit:
      "Damit wurden ${spent} von ${limit} Limit ausgegeben.",
    itHasSpentWithNoLimit:
      "Damit wurden ${spent} ausgegeben. Es ist kein Limit gesetzt.",
    gettingAKey: "Einen Schlüssel bekommen",
    signUpAtOpenrouterAndAdd:
      "Registriere dich bei OpenRouter und lade etwas Guthaben auf.",
    goToOpenrouter: "Zu OpenRouter",
    createAKeyAndGiveIt:
      "Erstelle einen Schlüssel und gib ihm ein Monatslimit, das für dich passt.",
    pasteItHereItsKeptEncrypted:
      "Füge ihn hier ein. Er wird verschlüsselt gespeichert und nie wieder angezeigt.",
    key: "Schlüssel",
    savedLeaveBlankToKeepIt: "Gespeichert. Leer lassen, um ihn zu behalten.",
    skOr: "sk-or-…",
    takeTheKeyAway: "Schlüssel entfernen",
    whoCanAsk: "Wer fragen darf",
    staffCanAskTooNotOnly: "Auch das Team darf fragen, nicht nur du",
    eachPersonCanAskUpTo:
      "Jede Person kann bis zu 40 Fragen pro Stunde stellen. Die eigentliche Ausgabengrenze ist das Limit, das du auf openrouter.ai für den Schlüssel setzt. Standardmäßig sieht die KI nie Kunden, Geld oder wer etwas erfasst hat. Notizen werden aber so gesendet, wie sie geschrieben wurden. Hortiplanner zeigt dir, was die Fragen jeder Person gekostet haben, aber nie, was gefragt wurde. Wer sich mit eigenem Konto anmeldet, dessen Gespräche werden nur für diese Person aufbewahrt, und du kannst sie nicht öffnen. Sie liegen in der Datenbank und ihren Sicherungen.",
    allowAskHortiplannerToReadNursery:
      "„Hortiplanner fragen“ darf Finanzen und Einkauf der Gärtnerei lesen (nur Inhaber)",
    offByDefaultWhenTurnedOn:
      "Standardmäßig aus. Ist es an, kann „Hortiplanner fragen“ deine Fragen zu Finanzen, Einkäufen, Kundenrechnungen, Chargenkosten, Kontaktdaten von Lieferanten und zu ausgestellten Pflanzenpässen oder Lieferungen beantworten, wenn du als Inhaber auf deinem eigenen Gerät angemeldet bist. Das Team und Anmeldungen mit PIN auf gemeinsamen Geräten sehen diese Daten nie. E-Mail, Telefon und Anschrift von Kunden werden nie gesendet.",
    model: "Modell",
    youreUsing: "Du nutzt {model}.",
    chooseOneThenPressSaveEvery:
      "Wähle eines und drücke dann auf „Speichern“. Alle Modelle in der Liste können Dinge nachschlagen.",
    claudeGeminiGpt: "claude, gemini, gpt…",
    onlyOnesThatReadPhotos: "Nur solche, die Fotos lesen",
    readsPhotos: "{item} · liest Fotos",
    noModelsMatchThat: "Dazu passt kein Modell.",
    spentByEachPerson: "Ausgaben pro Person",
    inAll: "{inAll} insgesamt",
    nobodyHasAskedAnythingYet: "Bisher hat niemand etwas gefragt.",
    theseAreInUsDollarsBecause:
      "Die Beträge sind in US-Dollar, weil OpenRouter so abrechnet. Alle, die fragen dürfen, sehen die Kosten ihrer eigenen Fragen.",
  },
  importSpreadsheet: {
    fileHasRows: {
      one: "{file} hat {count} Zeile. Prüfe, in welches Feld jede Spalte gehört.",
      other:
        "{file} hat {count} Zeilen. Prüfe, in welches Feld jede Spalte gehört.",
    },
    rowsLeftOut: {
      one: "Zeile {rows} wird ausgelassen.",
      other: "Die Zeilen {rows} werden ausgelassen.",
    },
    broughtIn: {
      Plants: {
        one: "{count} Pflanze wurde aus {file} übernommen.",
        other: "{count} Pflanzen wurden aus {file} übernommen.",
      },
      Suppliers: {
        one: "{count} Lieferant wurde aus {file} übernommen.",
        other: "{count} Lieferanten wurden aus {file} übernommen.",
      },
      Customers: {
        one: "{count} Kunde wurde aus {file} übernommen.",
        other: "{count} Kunden wurden aus {file} übernommen.",
      },
    },
    toBringIn: {
      Plants: {
        one: "{count} neue Pflanze zu übernehmen.",
        other: "{count} neue Pflanzen zu übernehmen.",
      },
      Suppliers: {
        one: "{count} neuer Lieferant zu übernehmen.",
        other: "{count} neue Lieferanten zu übernehmen.",
      },
      Customers: {
        one: "{count} neuer Kunde zu übernehmen.",
        other: "{count} neue Kunden zu übernehmen.",
      },
    },
    notYet: {
      Plants: {
        one: "{count} neue Pflanze, aber gespeichert wird erst, wenn alle Zeilen stimmen.",
        other:
          "{count} neue Pflanzen, aber gespeichert wird erst, wenn alle Zeilen stimmen.",
      },
      Suppliers: {
        one: "{count} neuer Lieferant, aber gespeichert wird erst, wenn alle Zeilen stimmen.",
        other:
          "{count} neue Lieferanten, aber gespeichert wird erst, wenn alle Zeilen stimmen.",
      },
      Customers: {
        one: "{count} neuer Kunde, aber gespeichert wird erst, wenn alle Zeilen stimmen.",
        other:
          "{count} neue Kunden, aber gespeichert wird erst, wenn alle Zeilen stimmen.",
      },
    },
    bringIn: {
      Plants: {
        one: "{count} Pflanze übernehmen",
        other: "{count} Pflanzen übernehmen",
      },
      Suppliers: {
        one: "{count} Lieferanten übernehmen",
        other: "{count} Lieferanten übernehmen",
      },
      Customers: {
        one: "{count} Kunden übernehmen",
        other: "{count} Kunden übernehmen",
      },
    },
    plants: "Pflanzen",
    suppliers: "Lieferanten",
    customers: "Kunden",
    theSpreadsheetColumnsCouldntBeLoaded:
      "Die Spalten der Tabelle konnten gerade nicht geladen werden. Bitte versuche es gleich noch einmal.",
    thatFileHasNoRowsUnder:
      "Unter den Überschriften dieser Datei stehen keine Zeilen. Speichere die Tabelle als CSV und versuche es noch einmal.",
    someOfTheseWereAddedBy:
      "Einige davon hat gerade jemand anderes hinzugefügt. Bitte prüfe sie noch einmal.",
    upTo2000RowsCan:
      "Es lassen sich höchstens 2,000 Zeilen auf einmal übernehmen.",
    thoseRowsCouldntBeCheckedPlease:
      "Diese Zeilen konnten nicht geprüft werden. Bitte versuche es noch einmal.",
    bringInFromASpreadsheet: "Aus einer Tabelle übernehmen",
    saveTheSpreadsheetAsCsvFirst:
      "Speichere die Tabelle zuerst als CSV (in Excel, Numbers oder Google Sheets: Exportieren oder Herunterladen, dann CSV). In der ersten Zeile sollten die Spaltenüberschriften stehen. Was schon erfasst ist, bleibt unverändert.",
    whatsInIt: "Was steht darin?",
    chooseTheSpreadsheetCsv: "Tabelle wählen (CSV)",
    optional: "{field} (freiwillig)",
    notInTheSpreadsheet: "Nicht in der Tabelle",
    column: "Spalte {index}",
    matchMoreColumnsMore: "Weitere Spalten zuordnen (noch {count})",
    chooseTheColumnFor: "Wähle die Spalte für: {missing}.",
    areAlreadyRecordedAndWillBe: {
      one: "1 Eintrag ist schon erfasst und bleibt unverändert.",
      other: "{count} Einträge sind schon erfasst und bleiben unverändert.",
    },
    row: "Zeile {row}:",
    putThemRightInTheSpreadsheet:
      "Korrigiere sie in der Tabelle und wähle sie erneut, oder lass diese Zeilen aus.",
    leaveOutThoseRows: "Diese Zeilen auslassen",
    checkTheRows: "Zeilen prüfen",
  },
  staff: {
    signsInWith: {
      password: "Anmeldung mit Passwort.",
      passkey: "Anmeldung mit Passkey.",
      staffLogin: "Anmeldung mit dem Team-Login.",
      passwordOrPasskey: "Anmeldung mit Passwort oder Passkey.",
      passwordOrStaffLogin: "Anmeldung mit Passwort oder Team-Login.",
      passkeyOrStaffLogin: "Anmeldung mit Passkey oder Team-Login.",
      anyOfThem: "Anmeldung mit Passwort, Passkey oder Team-Login.",
    },
    theStaffListCouldntBeLoaded: "Die Teamliste konnte nicht geladen werden.",
    nobodySignsInSoEveryDevice:
      "Niemand meldet sich an, jedes Gerät startet direkt als Gärtnerei-Team.",
    everyoneSignsInByTappingTheir:
      "Alle melden sich an, indem sie auf ihren Namen tippen.",
    eachPersonSignsInTheWay:
      "Jede Person meldet sich so an, wie du es hier für sie festlegst.",
    everyoneNeedsAPasswordPasskeyOr:
      "Alle brauchen ein Passwort, einen Passkey oder den Team-Login.",
    theQrCodeCouldntBeDrawn:
      "Der QR-Code konnte gerade nicht erstellt werden. Teile oder kopiere stattdessen den Link.",
    yourHortiplannerInvitation: "Deine Einladung zu Hortiplanner",
    aPinMustBe4To: "Eine PIN muss aus 4 bis 6 Ziffern bestehen.",
    aPasswordMustBeAtLeast: "Ein Passwort muss mindestens 8 Zeichen lang sein.",
    theyTapTheirName: "Tippt auf den eigenen Namen.",
    theySignInByTappingTheir: "Anmeldung durch Tippen auf den eigenen Namen.",
    tappingTheirNameIsTurnedOff:
      "Das Tippen auf den Namen ist ausgeschaltet. Lege deshalb ein Passwort oder eine PIN fest.",
    theySignInWithAShared: "Anmeldung nur mit PIN auf einem gemeinsamen Gerät.",
    theyCantSignInYet: "Kann sich noch nicht anmelden.",
    someoneWithThatNameIsAlready:
      "Jemand mit diesem Namen steht schon in der Liste.",
    thatPersonCouldntBeAddedJust:
      "Die Person konnte gerade nicht hinzugefügt werden. Bitte versuche es noch einmal.",
    hasBeenAdded: "{addedName} ist hinzugefügt.",
    thatInvitationCouldntBeMadeJust:
      "Die Einladung konnte gerade nicht erstellt werden. Bitte versuche es noch einmal.",
    theirNewPinHasBeenSaved: "Die neue PIN ist gespeichert.",
    thatPinCouldntBeSavedJust:
      "Die PIN konnte gerade nicht gespeichert werden. Bitte versuche es noch einmal.",
    theirPasswordHasBeenSaved: "Das Passwort ist gespeichert.",
    thatPasswordCouldntBeSavedJust:
      "Das Passwort konnte gerade nicht gespeichert werden. Bitte versuche es noch einmal.",
    thatTuneIsTooBigUse:
      "Diese Melodie ist zu groß. Nimm eine Datei unter 4 MB.",
    thatFileCantBePlayedOn:
      "Diese Datei lässt sich auf einem Handy nicht abspielen. Nimm MP3, M4A oder WAV.",
    theTuneCouldntBeSavedPlease:
      "Die Melodie konnte nicht gespeichert werden. Bitte versuche es noch einmal.",
    theSignInTuneHasBeen: "Die Anmeldemelodie ist gespeichert.",
    thatPictureCouldntBeSavedPlease:
      "Dieses Bild konnte nicht gespeichert werden. Bitte verwende ein Foto.",
    theirPictureHasBeenSaved: "Das Bild ist gespeichert.",
    theirPictureHasBeenRemoved: "Das Bild ist entfernt.",
    thePictureCouldntBeRemovedPlease:
      "Das Bild konnte nicht entfernt werden. Bitte versuche es noch einmal.",
    theirSignInTuneHasBeen: "Die Anmeldemelodie ist entfernt.",
    theTuneCouldntBeRemovedPlease:
      "Die Melodie konnte nicht entfernt werden. Bitte versuche es noch einmal.",
    nowSignsInByTappingTheir:
      "{name} meldet sich jetzt durch Tippen auf den Namen an.",
    thatCouldntBeChangedJustNow:
      "Das konnte gerade nicht geändert werden. Bitte versuche es noch einmal.",
    willSignInByTappingTheir:
      "{name} meldet sich dann durch Tippen auf den Namen an, ohne Passwort. Das könnten auch alle anderen im Netzwerk der Gärtnerei tun.",
    isBackOnTheListSend:
      "{name} steht wieder in der Liste. Schicke eine neue Einladung oder lege ein Passwort oder eine PIN für gemeinsame Geräte fest, damit die Anmeldung wieder klappt.",
    thatPersonCouldntBeRestoredJust:
      "Die Person konnte gerade nicht zurückgeholt werden. Bitte versuche es noch einmal.",
    personalDetailsAndAskHortiplannerConversatio:
      "Die persönlichen Angaben und Gespräche mit Hortiplanner von {name} sind entfernt. Der Name bleibt, weil Aufzeichnungen zu britischen Pflanzenpässen darauf verweisen.",
    theirPersonalDetailsAndAskHortiplanner:
      "Die persönlichen Angaben und Gespräche mit Hortiplanner sind entfernt, und der Name ist ersetzt.",
    thosePersonalDetailsCouldntBeRemoved:
      "Die persönlichen Angaben konnten gerade nicht entfernt werden. Bitte versuche es noch einmal.",
    removeSAskHortiplannerConversationsAnd:
      "Gespräche mit Hortiplanner und persönliche Angaben von {name} entfernen? Weil Aufzeichnungen zu Pflanzenpässen darauf verweisen, bleibt der Name für die gesetzliche Rückverfolgbarkeit erhalten.",
    removeSPersonalDetailsAndAsk:
      "Persönliche Angaben und Gespräche mit Hortiplanner von {name} entfernen und den Namen bei früheren Arbeiten durch „Former staff member“ ersetzen? Das lässt sich nicht rückgängig machen.",
    hasLeftTheirPasswordSharedDevice:
      "Ist {name} nicht mehr dabei? Passwort, PIN für gemeinsame Geräte, Passkeys, Team-Login, Bild, Melodie und alle API-Tokens werden gelöscht, und eine Anmeldung ist nicht mehr möglich.",
    thereMustAlwaysBeAtLeast:
      "Es muss immer mindestens einen aktiven Inhaber geben.",
    youCantRemoveYourOwnAccount:
      "Du kannst dein eigenes Konto nicht entfernen.",
    thatPersonCouldntBeMarkedAs:
      "Das Ausscheiden konnte gerade nicht gespeichert werden. Bitte versuche es noch einmal.",
    nowHasOwnerAccess: "{name} hat jetzt Inhaberrechte.",
    removedOwnerAccessFrom: "{name} hat keine Inhaberrechte mehr.",
    giveThisPersonAPasswordPasskey:
      "Lege zuerst ein Passwort, einen Passkey oder den Team-Login fest, bevor du dieser Person Inhaberrechte gibst.",
    theirOwnerAccessCouldntBeChanged:
      "Die Inhaberrechte konnten nicht geändert werden.",
    theirOwnerAccessCouldntBeChanged2:
      "Die Inhaberrechte konnten nicht geändert werden. Bitte versuche es noch einmal.",
    staff: "Team",
    addAPerson: "Person hinzufügen",
    loadingStaff: "Team wird geladen…",
    youCanChangeThisForThe:
      "{level} Das kannst du unter „Anmeldung“ für die ganze Gärtnerei ändern.",
    goToSigningIn: "Zu „Anmeldung“",
    name: "Name",
    howTheySignIn: "Art der Anmeldung",
    justTapTheirName: "Nur auf den Namen tippen",
    aPasswordYouGiveThem: "Ein Passwort, das du festlegst",
    sendThemAnInvitation: "Eine Einladung schicken",
    addAndInviteThem: "Hinzufügen und einladen",
    passwordAtLeast8Characters: "Passwort (mindestens 8 Zeichen)",
    pinForASharedPhoneOr:
      "PIN für ein gemeinsames Handy oder Tablet (4 bis 6 Ziffern, freiwillig)",
    addThisPerson: "Diese Person hinzufügen",
    letThemScanThisWithTheir:
      "Lass den Code mit dem Handy scannen oder schicke den Link. Er gilt einmal und 7 Tage lang.",
    qrCodeOfTheInvitationLink: "QR-Code des Einladungslinks",
    share: "Teilen",
    copied: "Kopiert",
    copyLink: "Link kopieren",
    owner: "Inhaber",
    newPin: "Neue PIN",
    savePin: "PIN speichern",
    newPasswordAtLeastCharacters: "Neues Passwort (mindestens {value} Zeichen)",
    savePassword: "Passwort speichern",
    picture: "Bild",
    itsShownBesideTheirNameWhen:
      "Es erscheint neben dem Namen bei der Anmeldung, auf gemeinsamen Geräten und hier. Unter „Mein Konto“ kann es jede Person selbst ändern.",
    changeThePicture: "Bild ändern",
    chooseAPicture: "Ein Bild wählen",
    removeThePicture: "Bild entfernen",
    signInTune: "Anmeldemelodie",
    itPlaysOnSDeviceEach:
      "Sie erklingt auf dem Gerät von {name} bei jeder Anmeldung und lässt sich dort ausschalten. Möglich sind MP3, M4A oder WAV bis 4 MB.",
    changeTheTune: "Melodie ändern",
    chooseATune: "Melodie wählen",
    savingTheTune: "Melodie wird gespeichert…",
    playIt: "Abspielen",
    removeTheTune: "Melodie entfernen",
    invitationFor: "Einladung für {name}",
    inviteByPhone: "Per Handy einladen",
    setPassword: "Passwort festlegen",
    signInByNameOnly: "Anmeldung nur mit Namen",
    pictureAndTune: "Bild und Melodie",
    aTuneIsSet: ", eine Melodie ist festgelegt",
    markAsLeft: "Als ausgeschieden markieren",
    makeOwner: "Zum Inhaber machen",
    removeOwnerAccess: "Inhaberrechte entziehen",
    removeOwnerAccessFromTheyWill:
      "{name} die Inhaberrechte entziehen? Die tägliche Arbeit lässt sich weiter erfassen, aber Finanzen, Einstellungen und das Ändern von Listen sind dann gesperrt.",
    makeAnOwnerTheyWillBe:
      "{name} Inhaberrechte geben? Damit lassen sich Standorte, Pflanzen, Finanzen, Rechnungen, Team und Einstellungen verwalten.",
    confirmRemoval: "Entziehen bestätigen",
    confirmMakeOwner: "Inhaberrechte bestätigen",
    peopleWhoHaveLeft: "Ausgeschiedene Personen",
    welcomeBack: "Wieder aufnehmen",
    removePersonalDetails: "Persönliche Angaben entfernen",
    personalDetailsRemoved: "Persönliche Angaben entfernt.",
    personalDetailsRemovedTheirNameIs:
      "Persönliche Angaben entfernt. Der Name bleibt, weil Aufzeichnungen zu Pflanzenpässen darauf verweisen.",
  },
  printing: {
    inASentence: {
      PlantLabel: "Pflanzenetiketten",
      ContainerLabel: "Schalenetiketten",
      BenchCard: "Tischkarten",
      PlantPassport: "Pflanzenpässe",
      PackagePassport: "Paketpässe",
      PlaceLabel: "Standortetiketten",
      Invoice: "Kundenrechnungen",
    },
    zplZebraCitizenAndPrintersThat:
      "ZPL: Zebra, Citizen und kompatible Drucker",
    tsplTscAndPrintersThatCopy: "TSPL: TSC und kompatible Drucker",
    plantLabels: "Pflanzenetiketten",
    plant: "Pflanze",
    trayLabels: "Schalenetiketten",
    tray: "Schale",
    benchCards: "Tischkarten",
    benchCard: "Tischkarte",
    plantPassports: "Pflanzenpässe",
    passport: "Pass",
    packagePassports: "Paketpässe",
    packagePassport: "Paketpass",
    placeLabels: "Standortetiketten",
    place: "Standort",
    selfAdhesiveSticker: "Aufkleber",
    stickInSoilTag: "Steckschild für die Erde",
    loopLockTieTag: "Schlaufenetikett",
    benchCardOrTag: "Tischkarte oder Schild",
    gapOrNotchBetweenLabels: "Lücke oder Kerbe zwischen den Etiketten",
    blackMarkOnTheBacking: "Schwarze Marke auf dem Trägerpapier",
    continuousRollNoGaps: "Endlosrolle (ohne Lücken)",
    thermalTransferResinRibbon: "Thermotransfer (Harzfarbband)",
    directThermalNoRibbonIndoor: "Thermodirekt (ohne Farbband, für innen)",
    zebraZt230203DpiEthernet: "Zebra ZT230 (203 dpi, Ethernet)",
    industrialMetalPrinterTakes76Mm:
      "Industriedrucker aus Metall. Nimmt Rollen mit 76 mm Kern, 450 m Harzfarbband und feste Steckschilder.",
    zebraZt230: "Zebra ZT230",
    zebraZt230Zt410300DpiEthernet: "Zebra ZT230 / ZT410 (300 dpi, Ethernet)",
    highResolutionIndustrialZebraForFine:
      "Hochauflösender Industrie-Zebra für kleine Schrift, dichte QR-Codes und große Rollen.",
    zebraZt300Dpi: "Zebra ZT (300 dpi)",
    zebraGx430tZd421t300Dpi: "Zebra GX430t / ZD421t (300 dpi)",
    compactDesktopZebraForPotStickers:
      "Kompakter Tisch-Zebra für Topfaufkleber und Pflanzenpässe.",
    pottingBenchZebra: "Zebra am Topftisch",
    tscTe310Ttp345300Dpi: "TSC TE310 / TTP-345 (300 dpi, TSPL)",
    aDesktopPrinterThatTakes300:
      "Ein Tischdrucker für 300 m Harzfarbband, der TSPL nutzt.",
    tscLabelPrinter: "TSC-Etikettendrucker",
    citizenClS631300DpiZpl: "Citizen CL-S631 (300 dpi, ZPL)",
    aMetalPrinterThatTakes360:
      "Ein Drucker aus Metall für 360 m Farbband und dicke Steckschilder. Er versteht die Zebra-Sprache (ZPL).",
    citizenClS631: "Citizen CL-S631",
    usbPrinterViaRaspberryPiP910nd: "USB-Drucker über Raspberry Pi (p910nd)",
    connectsAUsbLabelPrinterThrough:
      "Verbindet einen USB-Etikettendrucker über einen Raspberry Pi an Port 9100, 9101 oder 9102.",
    benchPrinterPi: "Tischdrucker (Pi)",
    otherNetworkLabelPrinter: "Anderer Etikettendrucker im Netzwerk",
    chooseTheLanguageResolutionAndPort:
      "Wähle Sprache, Auflösung und Port selbst.",
    n200MicronPvcSoilTags76:
      "Steckschilder aus 200-Mikrometer-PVC, 76 mm Kern, 25 mm Spitze bleibt frei",
    bluepoint9825MmStickIn: "Bluepoint Steckschilder 98 × 25 mm",
    n110Mm300MFullResin: "110 mm × 300 m Vollharz (außen gewickelt)",
    leavesThePointed25MmSoil:
      "Lässt die 25 mm lange Spitze frei, damit Name und Preis über der Erde bleiben.",
    polyTacWetWaterproofPotTray:
      "Poly-Tac Wet, wasserfeste Topf- und Schalenaufkleber, 45 mm Kern",
    bluepoint5134MmPotStickers: "Bluepoint Topfaufkleber 51 × 34 mm",
    waterproofGlossSyntheticLabelsMadeTo:
      "Wasserfeste, glänzende Kunststoffetiketten, die auf feuchten Töpfen haften.",
    standardWaterproofPolypropylenePotTrayAnd:
      "Wasserfeste Standardrolle aus Polypropylen für Töpfe, Schalen und Pässe",
    n5025MmPolypropyleneLabels: "Polypropylen-Etiketten 50 × 25 mm",
    fullResinRibbonOutsideWound: "Vollharz-Farbband (außen gewickelt)",
    wideWaterproofSyntheticStickersForBench:
      "Breite, wasserfeste Kunststoffaufkleber für Tischkarten und Pakete",
    n100149MmBenchPackageLabels: "Tisch- und Paketetiketten 100 × 149 mm",
    slim19MmPvcStickIn:
      "Schmale Steckschilder aus PVC, 19 mm, 25 mm Spitze bleibt frei",
    n10019MmSlimStickIn: "Schmale Steckschilder 100 × 19 mm",
    mm: "{widthMm} × {heightMm} mm",
    checkThatTheNameAndPrice:
      "Prüfe, ob Name und Preis scharf sind, und reibe dann mit nassem Daumen über die Farbe.",
    scanTheSquareCodeWithA:
      "Scanne den quadratischen Code mit Handy oder USB-Scanner, um zu prüfen, ob er lesbar ist.",
    checkThatThePricesAndCare:
      "Prüfe, ob Preise und Pflegehinweise aus einem Schritt Abstand lesbar sind.",
    checkThatEveryPartFromA:
      "Prüfe, ob alle Teile von A bis D klar und vollständig sind.",
    checkThatEveryPlantIsListed:
      "Prüfe, ob jede Pflanze mit ihren eigenen Passangaben aufgeführt ist.",
    scanTheSquareCodeFromAs:
      "Scanne den quadratischen Code aus der größten Entfernung, aus der er genutzt wird.",
    thisKindIsMadeForA:
      "Diese Art ist für eine breitere Rolle gedacht, etwa 100 × 149 mm, und könnte hier zu klein zum Lesen sein.",
    aPlaceLabelIsEasierTo:
      "Ein Standortetikett lässt sich auf einer breiteren Rolle leichter scannen, etwa 100 × 149 mm.",
    itsSwitchedOnAndAnsweringIt:
      "Er ist eingeschaltet und antwortet. Über Etiketten und Farbband kann er Hortiplanner nichts mitteilen, schau also bitte selbst nach.",
    itHasRunOutOfLabels: "Die Etiketten sind aus.",
    itHasRunOutOfRibbon: "Das Farbband ist aus.",
    itsPrintHeadIsOpen: "Der Druckkopf ist offen.",
    itsPaused: "Er ist angehalten.",
    itsPrintHeadIsTooHot: "Der Druckkopf ist zu heiß.",
    itsPrintHeadIsTooCold: "Der Druckkopf ist zu kalt.",
    itsMemoryIsFull: "Der Speicher ist voll.",
    labelsAreWaitingToPrint: {
      one: "1 Etikett wartet auf den Druck.",
      other: "{count} Etiketten warten auf den Druck.",
    },
    itsReadyToPrintWithLabels:
      "Er ist druckbereit, Etiketten und Farbband sind eingelegt.",
    itsReadyToPrintWithLabels2: "Er ist druckbereit, Etiketten sind eingelegt.",
    prints: "Druckt {here}.",
    noLabelsAreSentToThis:
      "An diesen Drucker werden noch keine Etiketten geschickt.",
    printingHasntBeenMoved: "Der Druck ist nicht verschoben.",
    printingIsMovedMmRight: "Der Druck ist {x} mm nach rechts verschoben.",
    printingIsMovedMmLeft: "Der Druck ist {x} mm nach links verschoben.",
    printingIsMovedMmDown: "Der Druck ist {y} mm nach unten verschoben.",
    printingIsMovedMmUp: "Der Druck ist {y} mm nach oben verschoben.",
    printingIsMovedMmRightAnd:
      "Der Druck ist {x} mm nach rechts und {y} mm nach unten verschoben.",
    printingIsMovedMmRightAnd2:
      "Der Druck ist {x} mm nach rechts und {y} mm nach oben verschoben.",
    printingIsMovedMmLeftAnd:
      "Der Druck ist {x} mm nach links und {y} mm nach unten verschoben.",
    printingIsMovedMmLeftAnd2:
      "Der Druck ist {x} mm nach links und {y} mm nach oben verschoben.",
    mmTipSafeZone: "{deadZone} mm Spitze bleibt frei",
    mmSafeMargin: "{deadZone} mm Rand bleibt frei",
    otherRollLoaded:
      "In {printer} liegt gerade {roll} ({rollWidth} × {rollHeight} mm), aber dieses Etikett ist {width} × {height} mm groß. Wechsle die Rolle unter Einstellungen > Drucker > Anpassen und testen oder öffne stattdessen das PDF.",
    tipKeptClear:
      "In {printer} liegt {roll} ({edge} mm bleiben frei). Hortiplanner hält diese Spitze automatisch frei. Unter Einstellungen > Etiketten kannst du diese Rolle wählen, um die freie Spitze in der Vorschau zu sehen.",
  },
  clearRecords: {
    typedWords: "alles löschen",
    clearEveryRecordThisCantBe:
      "Alle Aufzeichnungen löschen? Das lässt sich nur durch Einspielen einer Sicherung rückgängig machen.",
    theRecordsCouldntBeCleared:
      "Die Aufzeichnungen konnten nicht gelöscht werden.",
    startAfresh: "Neu anfangen",
    thisClearsEveryPlantBatchTray:
      "Damit werden alle Pflanzen, Chargen, Schalen, Standorte, Topfgrößen, Lieferanten, Einkäufe, Kasseneinnahmen, Pflanzenpässe, Kunden und Rechnungen gelöscht, auch die Beispieldaten.",
    itKeepsEveryonesSignInStaff:
      "Anmeldungen, Team, gemeinsame Geräte, Gärtnereidaten, Logo und Etikettenlayouts bleiben. Aufzeichnungen zu Pflanzenpässen müssen normalerweise drei Jahre aufbewahrt werden, mach das also nur, bevor echte Daten erfasst werden.",
    typeToConfirm: "Gib zur Bestätigung „{words}“ ein",
    clearAllRecords: "Alle Aufzeichnungen löschen",
  },
  labels: {
    plantName: "Pflanzenname",
    latinName: "Lateinischer Name",
    careNotesSunWaterHardiness: "Pflegehinweise (Sonne, Wasser, Winterhärte)",
    price: "Preis",
    nurseryName: "Name der Gärtnerei",
    plantLabel: "Pflanzenetikett",
    sticksOnThePotOrPokes:
      "Klebt am Topf oder steckt in der Erde, mit Name und Preis für die Kundschaft.",
    bluepointPotSticker: "Bluepoint Topfaufkleber",
    bluepointStickInTag: "Bluepoint Steckschild",
    careSunWaterHardiness: "Pflege (Sonne, Wasser, Winterhärte)",
    logo: "Logo",
    benchCard: "Tischkarte",
    standsOnTheSalesBenchTo:
      "Steht auf dem Verkaufstisch, ist aus einem Schritt Abstand lesbar und zeigt Kulturhinweise und alle Topfpreise.",
    bluepointWideSticker: "Bluepoint breiter Aufkleber",
    prices: "Preise",
    trayLabel: "Schalenetikett",
    goesOnATrayOrPot:
      "Kommt an eine Schale oder Topfgruppe, damit das Team sie beim Erfassen scannen kann.",
    placeLabel: "Standortetikett",
    goesOnABenchTunnelOr:
      "Kommt an einen Tisch, Tunnel oder ein Beet, damit das Team es beim Umstellen von Schalen scannen kann.",
    plantPassport: "Pflanzenpass",
    theSingleBatchUkPlantPassport:
      "Der UK Plant Passport für eine einzelne Charge, den die Gärtnerei ausstellt. Teil A bis E stehen in einem eigenen Rahmen.",
    theUkPlantPassportLayoutIs:
      "Das Layout des UK Plant Passport ist durch die APHA-Regeln festgelegt, damit Teil A bis E klar und von Werbetext getrennt bleiben.",
    printsOnAConsignmentBoxOr:
      "Wird als mehrzeiliger UK Plant Passport auf Karton oder Wagen einer Lieferung gedruckt.",
    thePackagePassportLayoutIsFixed:
      "Das Layout des Paketpasses ist durch die APHA-Regeln festgelegt. Braucht ein Paket mehrere Seiten, öffnet Hortiplanner das ganze PDF, damit nichts fehlt.",
    small: "Klein",
    medium: "Mittel",
    large: "Groß",
    mm: "{width} × {height} mm",
    widthAndHeightMustEachBe:
      "Breite und Höhe müssen jeweils zwischen {smallestSize} und {largestSize} mm liegen.",
    theBlankEdgesMustLeaveAt:
      "Die leeren Ränder müssen mindestens {smallestPrintable} × {smallestPrintable} mm zum Bedrucken übrig lassen.",
    most4InchLabelPrintersPrint:
      "Die meisten 4-Zoll-Etikettendrucker drucken höchstens {widestPrint} mm breit. Bei einem {width} mm breiten Etikett würden die Ränder abgeschnitten.",
    mmOnTheLeft: "{left} mm links",
    mmOnTheRight: "{right} mm rechts",
    mmAtTheTop: "{top} mm oben",
    mmAtTheBottom: "{bottom} mm unten",
    leftBlank: "Frei gelassen: {blank}.",
    noEdgesAreLeftBlank: "Es bleiben keine Ränder frei.",
    mmIsTightForLinesLong:
      "{printableWidthMm} × {printableHeightMm} mm sind knapp für {enabledCount} Zeilen. Lange Namen werden verkleinert. Du kannst auch ein Feld ausblenden oder kleinen Text wählen, damit der Druck kräftiger wird.",
    mmLeavesPlentyOfRoomFor: {
      one: "{printableWidthMm} × {printableHeightMm} mm bieten reichlich Platz für {count} Zeile.",
      other:
        "{printableWidthMm} × {printableHeightMm} mm bieten reichlich Platz für {count} Zeilen.",
    },
    labelStylesCouldntBeLoadedJust:
      "Die Etikettenarten konnten gerade nicht geladen werden. Bitte versuche es gleich noch einmal.",
    theSampleLabelCouldntBeDrawn:
      "Das Musteretikett konnte gerade nicht erstellt werden. Bitte versuche es gleich noch einmal.",
    theSampleLabelCouldntBeDrawn2:
      "Das Musteretikett konnte gerade nicht erstellt werden. Bitte prüfe die Verbindung und versuche es noch einmal.",
    yourLayoutIsSavedNewLabels:
      "Das Layout für {about} ist gespeichert. Neue Etiketten nutzen es ab jetzt.",
    pleaseCheckTheSizeItCan:
      "Bitte prüfe die Größe. Jede Seite kann {smallestSize} bis {largestSize} mm lang sein, und mindestens 15 × 15 mm müssen zum Bedrucken übrig bleiben.",
    sampleSentTo: "Muster für {about} an {name} geschickt.",
    thatDidntPrint: "Das wurde nicht gedruckt.",
    couldNotReachTheServerTo:
      "Der Server ist für den Testdruck nicht erreichbar. Prüfe deine Verbindung und versuche es noch einmal.",
    labels: "Etiketten",
    chooseTheSizeOfEachKind:
      "Wähle für jede Etikettenart die Größe und was darauf steht. Alle Etiketten, die du nach dem Speichern druckst, nutzen die Änderung.",
    goToPrinters: "Zu den Druckern",
    loadingLabelSettings: "Etiketteneinstellungen werden geladen…",
    labelRollsOrPrintersCouldntBe:
      "Etikettenrollen oder Drucker konnten gerade nicht geladen werden, deshalb fehlen vielleicht gespeicherte Rollen und Drucker.",
    whichLabel: "Welches Etikett",
    labelRoll: "Etikettenrolle",
    noRollChooseASizeInstead: "Keine Rolle, Größe selbst wählen",
    theSizeComesFromTheRoll:
      "Die Größe kommt von der Rolle, dieses Etikett ist also {size} groß.",
    labelSize: "Etikettengröße",
    suggested: "{preset} ({note}, empfohlen)",
    suggested2: "{preset} (empfohlen)",
    anotherSize: "Andere Größe…",
    widthMm: "Breite (mm)",
    heightMm: "Höhe (mm)",
    measureOneLabelNotTheBacking:
      "Miss ein Etikett, nicht das Trägerpapier. Die Breite geht quer über die Rolle.",
    margins: "Ränder",
    leaveThePointedEndOfA:
      "Lass die Spitze eines Steckschilds frei, damit nichts auf den Teil gedruckt wird, der in die Erde kommt. Angaben in Millimetern.",
    left: "Links",
    right: "Rechts",
    top: "Oben",
    bottom: "Unten",
    textSize: "Schriftgröße",
    aLongNameShrinksAutomaticallySo:
      "Lange Namen werden automatisch verkleinert, damit nichts abgeschnitten wird.",
    additionalItems: "Weitere Angaben",
    show: "Zeigen",
    addALogoUnderNurseryDetails:
      "Füge unter Gärtnereidaten ein Logo hinzu, damit es auf dem Etikett erscheint.",
    goToNurseryDetails: "Zu den Gärtnereidaten",
    fillInTheNurserysNameUnder:
      "Trag unter Gärtnereidaten den Namen der Gärtnerei ein, damit er auf dem Etikett erscheint.",
    save: "{about} speichern",
    thisIsntSavedYetSoLabels:
      "Das ist noch nicht gespeichert. Bis dahin werden Etiketten wie bisher gedruckt.",
    sending: "Wird gesendet…",
    saveAndTestOn: "Speichern und auf {name} testen",
    testOn: "Auf {name} testen",
    openTestPdf: "Test-PDF öffnen",
  },
  features: {
    sensorsAndClimate: "Sensoren und Klima",
    itsOnTurningItOffHides:
      "Eingeschaltet. Ausschalten blendet Klima unter Standorte und Sensoren unter Einstellungen aus.",
    itsOffTurningItOnBrings:
      "Ausgeschaltet. Einschalten bringt Klima unter Standorte und Sensoren unter Einstellungen zurück.",
    whileItsOffReadingsThatSensors:
      "Solange es aus ist, werden Messwerte von Sensoren abgewiesen.",
    placesMap: "Standortkarte",
    itsOnTurningItOffHides2:
      "Eingeschaltet. Ausschalten blendet den Kartenschritt beim Anlegen eines Standorts, die Karte auf jeder Standortseite und Karte unter Einstellungen mit den Satellitenbildern aus.",
    itsOffTurningItOnBrings2:
      "Ausgeschaltet. Einschalten bringt den Kartenschritt beim Anlegen eines Standorts, die Karte auf jeder Standortseite und Karte unter Einstellungen mit den Satellitenbildern zurück.",
    plantPassports: "Britische Pflanzenpässe",
    itsOnTurningItOffHides3:
      "Eingeschaltet. Ausschalten blendet aus: Pässe auf Schalen, das Ausstellen von Pässen, eingegangene Pässe, „Pflanzenpässe“ in der Seitenleiste, Pflanzengesundheitskontrolle und Lieferungen unter „+ Neu“, Xylella-Prüfungen, Passnummern von Lieferanten und die Erinnerung an die Verlängerung der Zulassung.",
    itsOffTurningItOnBrings3:
      "Ausgeschaltet. Einschalten bringt zurück: Pässe auf Schalen, das Ausstellen von Pässen, eingegangene Pässe, „Pflanzenpässe“ in der Seitenleiste, Pflanzengesundheitskontrolle und Lieferungen unter „+ Neu“, Xylella-Prüfungen, Passnummern von Lieferanten und die Erinnerung an die Verlängerung der Zulassung.",
    motherPlants: "Mutterpflanzen",
    itsOnTurningItOffHides4:
      "Eingeschaltet. Ausschalten blendet Mutterpflanzen unter Pflanzen und die Wahl einer Mutterpflanze für Stecklinge unter Neue Charge aus.",
    itsOffTurningItOnBrings4:
      "Ausgeschaltet. Einschalten bringt Mutterpflanzen unter Pflanzen und die Wahl einer Mutterpflanze für Stecklinge unter Neue Charge zurück.",
    mothersAlreadyRecordedStillShowOn:
      "Bereits erfasste Mutterpflanzen werden bei ihren Chargen weiter angezeigt.",
    jobs: "Aufgaben",
    itsOnTurningItOffHides5:
      "Eingeschaltet. Ausschalten blendet die fälligen Aufgaben unter Arbeit erfassen, die Liste aller Aufgaben und die Erinnerung an überfällige Aufgaben aus.",
    itsOffTurningItOnBrings5:
      "Ausgeschaltet. Einschalten bringt die fälligen Aufgaben unter Arbeit erfassen, die Liste aller Aufgaben und die Erinnerung an überfällige Aufgaben zurück.",
    tradeInvoices: "Kundenrechnungen",
    itsOnTurningItOffHides6:
      "Eingeschaltet. Ausschalten blendet Kundenrechnungen unter Verkauf, die Erinnerung an überfällige Rechnungen und berechnete Pflanzen unter Lieferungen aus.",
    itsOffTurningItOnBrings6:
      "Ausgeschaltet. Einschalten bringt Kundenrechnungen unter Verkauf, die Erinnerung an überfällige Rechnungen und berechnete Pflanzen unter Lieferungen zurück.",
    supplierInvoices: "Lieferantenrechnungen",
    itsOnTurningItOffHides7:
      "Eingeschaltet. Ausschalten blendet Lieferantenrechnungen unter Einkauf und offene Beträge bei Lieferanten aus.",
    itsOffTurningItOnBrings7:
      "Ausgeschaltet. Einschalten bringt Lieferantenrechnungen unter Einkauf und offene Beträge bei Lieferanten zurück.",
    batchPhotos: "Chargenfotos",
    itsOnTurningItOffHides8:
      "Eingeschaltet. Ausschalten blendet die Fotoleiste auf Schalen, unter Charge bearbeiten und im Verfolgungsbericht aus.",
    itsOffTurningItOnBrings8:
      "Ausgeschaltet. Einschalten bringt die Fotoleiste auf Schalen, unter Charge bearbeiten und im Verfolgungsbericht zurück.",
    askHortiplannerAi: "Hortiplanner fragen (KI)",
    itsOnTurningItOffHides9:
      "Eingeschaltet. Ausschalten blendet „Hortiplanner fragen“ überall und KI-Assistent unter Einstellungen aus.",
    itsOffTurningItOnBrings9:
      "Ausgeschaltet. Einschalten bringt „Hortiplanner fragen“ überall und KI-Assistent unter Einstellungen zurück.",
    itAlsoNeedsAnOpenrouterKey:
      "Dort muss außerdem ein OpenRouter-Schlüssel eingetragen sein, bevor jemand fragen kann.",
    costs: "Kosten",
    itsOnTurningItOffHides10:
      "Eingeschaltet. Ausschalten blendet aus: Kosten und Erlöse auf jeder Schale, die Frage nach den Kosten für Saatgut oder Pflanzen auf der Schale und unter Neue Charge, Fehlende Kosten, was die Pflanzen gekostet und eingebracht haben unter Zahlen, die Topfkosten unter Saatgutlager, Topfgrößen und die Erinnerung an Chargen ohne Kosten.",
    itsOffTurningItOnBrings10:
      "Ausgeschaltet. Einschalten bringt zurück: Kosten und Erlöse auf jeder Schale, die Frage nach den Kosten für Saatgut oder Pflanzen auf der Schale und unter Neue Charge, Fehlende Kosten, was die Pflanzen gekostet und eingebracht haben unter Zahlen, die Topfkosten unter Saatgutlager, Topfgrößen und die Erinnerung an Chargen ohne Kosten.",
    whileItsOffACostAlready:
      "Kosten, die schon auf einem Handy warten, werden beim Senden trotzdem gespeichert, auch wenn dies aus ist.",
    salesFromTrays: "Verkauf aus Schalen",
    itsOnTurningItOffHides11:
      "Eingeschaltet. Ausschalten blendet „Verkauft“ auf der Schale aus.",
    itsOffTurningItOnBrings11:
      "Ausgeschaltet. Einschalten bringt „Verkauft“ auf der Schale zurück.",
    salesAlreadyRecordedStillShowIn:
      "Bereits erfasste Verkäufe bleiben im Verlauf der Schale und im Verfolgungsbericht sichtbar. Ein Verkauf, der auf einem Handy wartet, wird beim Senden trotzdem gespeichert.",
    sharedDevices: "Gemeinsame Geräte",
    itsOnTurningItOffHides12:
      "Eingeschaltet. Ausschalten blendet Gemeinsame Geräte unter Einstellungen und die PINs für gemeinsame Geräte unter Mein Konto und Team aus.",
    itsOffTurningItOnBrings12:
      "Ausgeschaltet. Einschalten bringt Gemeinsame Geräte unter Einstellungen und die PINs für gemeinsame Geräte unter Mein Konto und Team zurück.",
    whileItsOffADeviceAlready:
      "Solange es aus ist, zeigt ein schon eingerichtetes gemeinsames Gerät die normale Anmeldung.",
    thatCouldntBeChangedPleaseTry:
      "Das konnte nicht geändert werden. Bitte versuche es noch einmal.",
    features: "Funktionen",
    turnOffWhatTheNurseryDoesnt:
      "Schalte aus, was die Gärtnerei nicht nutzt. Es ist dann überall und für alle ausgeblendet, bis du es wieder einschaltest. Erfasste Daten gehen nicht verloren.",
    theseRulesAreForNurseries:
      "Diese Regeln gelten für Gärtnereien in England und Wales. Deine Spritzaufzeichnungen bleiben immer erhalten. Solange dies aus ist, stehen sie unter Pflanzen in der Behandlungsliste.",
    passportsHeldByPlantHealthHold:
      "Pflanzenpässe lassen sich nicht ausschalten, solange Pflanzen gesperrt sind. Im Pflanzengesundheitsregister siehst du, welche es sind. Ist die Sperre aufgehoben, kannst du dies ausschalten.",
  },
  about: {
    bsd2Clause: "BSD 2-Klausel",
  },
  apiAccess: {
    yourApiTokensCouldNotBe:
      "Deine API-Tokens konnten gerade nicht geladen werden.",
    yourBrowserCouldNotCopyThat:
      "Dein Browser konnte das nicht automatisch kopieren. Markiere den Text und kopiere ihn von Hand.",
    pleaseGiveThisTokenAName:
      "Gib diesem Token einen Namen, damit du weißt, wofür er da ist.",
    thatTokenCouldNotBeCreated:
      "Dieser Token konnte nicht erstellt werden. Wähle einen kürzeren Namen und versuche es noch einmal.",
    thatTokenCouldNotBeCreated2:
      "Dieser Token konnte gerade nicht erstellt werden. Bitte versuche es noch einmal.",
    revokeAnythingUsingThisTokenWill:
      "„{name}“ widerrufen? Alles, was diesen Token nutzt, verliert sofort den Zugriff.",
    thatTokenCouldNotBeRevoked:
      "Dieser Token konnte nicht widerrufen werden. Bitte versuche es noch einmal.",
    hasBeenRevokedAndCanNo:
      "„{name}“ ist widerrufen und kann nicht mehr genutzt werden.",
    apiAccess: "API-Zugang",
    apiTokensLetAiAgentsAnd:
      "Mit API-Tokens verbinden sich KI-Agenten und Skripte über den eingebauten MCP-Endpunkt oder die REST-API unter deinem Inhaberkonto mit Hortiplanner. Jede Änderung wird im Änderungsverlauf der Gärtnerei festgehalten. Auf Anmeldedaten, Team, Gärtnereieinstellungen, KI-, Sensor- und Kartenschlüssel, gemeinsame Geräte oder andere Tokens haben sie nie Zugriff. Jeder Token kann Kunden, Kundenrechnungen, Lieferantenrechnungen, Geldbeträge und Exporte lesen, gib ihn also nur an Werkzeuge, denen du vertraust.",
    mcpEndpoint: "MCP-Endpunkt",
    authorizationBearer: "Authorization: Bearer",
    pointYourAiClientAtThis:
      "Trag diese Streamable-HTTP-Adresse in deinem KI-Programm ein und sende deinen Token in einem Header {authorizationBearer}.",
    copiedMcpAddress: "MCP-Adresse kopiert",
    copyMcpAddress: "MCP-Adresse kopieren",
    yourNewTokenFor: "Dein neuer Token für {name}",
    copyThisTokenNowBecauseIt:
      "Kopiere diesen Token jetzt, denn er wird nicht noch einmal angezeigt, sobald du dieses Feld schließt oder die Seite verlässt. Bewahre ihn so sicher auf wie ein Passwort.",
    copiedToken: "Token kopiert",
    copyToken: "Token kopieren",
    iHaveSavedIt: "Ich habe ihn gespeichert",
    loadingApiTokens: "API-Tokens werden geladen…",
    createAToken: "Token erstellen",
    name: "Name",
    aiAgent: "KI-Agent",
    accessLevel: "Zugriff",
    readOnly: "Nur lesen",
    readAndWrite: "Lesen und schreiben",
    aReadOnlyTokenCannotChange:
      "Ein Token nur zum Lesen kann nichts ändern, aber über MCP und die GET-Routen der REST-API alle Aufzeichnungen unter deinem Inhaberkonto lesen, auch Kunden, Kundenrechnungen, Lieferantenrechnungen, Geldbeträge und den vollständigen Export.",
    aReadAndWriteTokenCan:
      "Ein Token zum Lesen und Schreiben kann alle Aufzeichnungen lesen (auch Kunden, Kundenrechnungen, Lieferantenrechnungen, Geldbeträge und den vollständigen Export), über MCP Lieferanten, Logos, Pflanzen, Samentüten und Lieferantenverknüpfungen ergänzen und über die REST-API des Inhabers Aufzeichnungen ändern.",
    createApiToken: "API-Token erstellen",
    activeTokens: "Aktive Tokens",
    youHaveNoActiveApiTokens:
      "Du hast noch keine aktiven API-Tokens. Erstelle mit dem Formular einen, wenn du einen KI-Agenten oder ein Skript verbinden willst.",
    thisTokenStartsWith: "Dieser Token beginnt mit {text}.",
    youCreatedItAndItWas:
      "Von dir erstellt {createdAt}, zuletzt genutzt {lastUsedAt}.",
    youCreatedItAndItHas: "Von dir erstellt {createdAt}, noch nicht genutzt.",
    revokeToken: "Token widerrufen",
    revokedTokens: "Widerrufene Tokens",
    revoked: "Widerrufen",
    thisTokenStartedWith: "Dieser Token begann mit {text}.",
    itHadReadAndWriteAccess:
      "Er konnte lesen und schreiben, wurde {createdAt} erstellt und {revokedAt} widerrufen.",
    itHadReadOnlyAccessWas:
      "Er konnte nur lesen, wurde {createdAt} erstellt und {revokedAt} widerrufen.",
  },
  confirmSignIn: {
    pleaseEnterYourPassword: "Bitte gib dein Passwort ein.",
    tooManyWrongTriesWait15:
      "Zu viele Fehlversuche. Warte 15 Minuten, bevor du es noch einmal versuchst.",
    thatPasswordIsntRightPleaseTry:
      "Das Passwort stimmt nicht. Bitte versuche es noch einmal.",
    youSignedInByTappingYour:
      "Du hast dich durch Tippen auf deinen Namen oder auf einem gemeinsamen Gerät angemeldet, deshalb kann hier kein Passwort bestätigt werden. Melde dich ab und mit Passwort oder Passkey wieder an.",
    thisAccountDoesntHaveAPassword:
      "Für dieses Konto ist kein Passwort festgelegt. Melde dich ab und mit deinem Passkey oder der externen Anmeldung wieder an.",
    thisSessionCantConfirmYourPassword:
      "In dieser Sitzung kann dein Passwort nicht bestätigt werden. Melde dich ab und wieder an.",
    weCouldntConfirmYourPasswordJust:
      "Dein Passwort konnte gerade nicht bestätigt werden. Bitte versuche es noch einmal.",
    youSignedInByTappingYour2:
      "Du hast dich durch Tippen auf deinen Namen oder auf einem gemeinsamen Gerät angemeldet. Passwörter, Teamzugänge und vertrauliche Einstellungen lassen sich so nicht ändern. Melde dich ab und mit Passwort oder Passkey wieder an.",
    itsMoreThanTenMinutesSince:
      "Deine Anmeldung ist über zehn Minuten her, deshalb prüfen wir, ob du es bist. Gib dein Passwort ein, um weiterzumachen.",
    yourPassword: "Dein Passwort",
    checking: "Wird geprüft…",
    confirmAndCarryOn: "Bestätigen und weiter",
    itsMoreThanTenMinutesSince2:
      "Deine Anmeldung ist über zehn Minuten her, deshalb prüfen wir, ob du es bist. Melde dich bitte ab und wieder an und versuche es dann noch einmal.",
  },
  dataAndBackups: {
    backupDetailsCouldntBeLoadedJust:
      "Die Angaben zur Sicherung konnten gerade nicht geladen werden. Bitte versuche es gleich noch einmal.",
    theExampleDataCouldntBeLoaded:
      "Die Beispieldaten konnten nicht geladen werden.",
    theExampleDataHasBeenLoaded:
      "Die Beispieldaten sind geladen. Schau dich um, jetzt ist auf jeder Seite etwas zu sehen.",
    dataAndBackups: "Daten und Backups",
    checkingBackupsAndData: "Sicherungen und Daten werden geprüft…",
    backups: "Backups",
    checking: "Wird geprüft…",
    hortiplannerHasntHeardFromItsBackups:
      "Hortiplanner hat noch keine Meldung von den Sicherungen.",
    onANewServerThatsExpected:
      "Auf einem neuen Server ist das normal, bis die erste stündliche Sicherung gelaufen ist. Bleibt es dabei, frage die Person, die den Server betreut.",
    backupsAreRunning: "Die Sicherungen laufen.",
    backupsMayHaveStoppedRecordsArent:
      "Die Sicherungen laufen vielleicht nicht mehr. Bis das behoben ist, sind die Aufzeichnungen nicht geschützt. Sag der Person Bescheid, die den Server betreut.",
    lastBackup: "Letzte Sicherung",
    none: "Keine",
    lastCopiedAway: "Zuletzt ausgelagert",
    theServerBacksHortiplannerUpAnd:
      "Der Server sichert Hortiplanner und kopiert die Sicherung auf einen anderen Computer. Ist eines davon mehr als ein paar Stunden überfällig, steht das auf der Startseite.",
    takeEverythingOut: "Alles herunterladen",
    thisDownloadsEveryRecordAtOnce:
      "Damit lädst du alle Aufzeichnungen auf einmal herunter, je eine Tabellendatei für Pflanzen, Chargen, Schalen, alle Arbeiten, Lieferantenrechnungen, Kundenrechnungen, Pässe, Lieferungen und mehr. Fotos bleiben in den Sicherungen.",
    downloadEverything: "Alles herunterladen",
    exampleData: "Beispieldaten",
    thisAddsMadeUpPlantsBatches:
      "Damit kommen erfundene Pflanzen, Chargen, Standorte, Lieferanten, Einkäufe und Rechnungen dazu, damit du jede Seite gefüllt siehst, bevor echte Daten erfasst werden.",
    loadExampleData: "Beispieldaten laden",
    hortiplannerAlreadyHasPlantsOrBatches:
      "In Hortiplanner gibt es schon Pflanzen oder Chargen, deshalb lassen sich keine Beispieldaten hinzufügen. Nutze unten „Neu anfangen“, um zuerst alles zu leeren.",
    hortiplannerIsKeepingRealRecordsSo:
      "Hortiplanner enthält echte Aufzeichnungen, deshalb sind Beispieldaten und „Neu anfangen“ ausgeschaltet. Aufzeichnungen zu Pflanzenpässen müssen drei Jahre aufbewahrt werden.",
  },
  emailSettings: {
    theEmailSettingsCouldntBeLoaded:
      "Die E-Mail-Einstellungen konnten nicht geladen werden.",
    weekly: "Wöchentlich",
    theSmtpPortMustBeA:
      "Der SMTP-Port muss eine ganze Zahl zwischen 1 und 65535 sein.",
    theseDigestEmailAddressesDoNot:
      "Diese E-Mail-Adressen für die Übersicht sehen nicht richtig aus: {invalid}.",
    thoseEmailSettingsCouldNotBe:
      "Diese E-Mail-Einstellungen konnten nicht gespeichert werden.",
    theSavedSmtpPasswordHasBeen: "Das gespeicherte SMTP-Passwort ist gelöscht.",
    yourEmailAndAlertSettingsHave:
      "Deine E-Mail- und Hinweiseinstellungen sind gespeichert.",
    yourOutgoingMailSettingsHaveBeen:
      "Deine Einstellungen für ausgehende E-Mails sind gespeichert.",
    saveYourEmailSettingsFirstThen:
      "Speichere zuerst deine E-Mail-Einstellungen und schicke dann einen Test.",
    enterAnEmailAddressToSend:
      "Gib eine E-Mail-Adresse für die Testnachricht ein.",
    couldNotSendTheTestEmail: "Die Test-E-Mail konnte nicht gesendet werden.",
    testEmailSentTo: "Test-E-Mail an {recipients} gesendet ({sentAt}).",
    couldNotSendTheAlertDigest: "Die Übersicht konnte nicht gesendet werden.",
    alertDigestSentTo: "Übersicht an {recipients} gesendet ({sentAt}).",
    emailAlerts: "E-Mail & Hinweise",
    connectAnOutgoingMailServerSo:
      "Verbinde einen Postausgangsserver, damit Hortiplanner dir täglich oder wöchentlich eine Liste mit allem Anstehenden schicken und deine Pflanzengesundheits-Checkliste an andere senden kann.",
    loadingEmailSettings: "E-Mail-Einstellungen werden geladen…",
    emailDisabledTrue: "Email:Disabled=true",
    sendingEmailIsTurnedOffOn:
      "Der E-Mail-Versand ist auf diesem Server durch die Umgebungskonfiguration ausgeschaltet ({emailDisabledTrue}). Ausgehende Nachrichten sind gesperrt, bis er wieder eingeschaltet wird.",
    outgoingMailIsCurrentlyUsingThe:
      "Ausgehende E-Mails nutzen derzeit die Umgebungseinstellungen des Servers. Wenn du unten speicherst, gelten stattdessen die eigenen SMTP-Daten deiner Gärtnerei.",
    outgoingMailSmtp: "Ausgehende E-Mails (SMTP)",
    smtpMailServer: "SMTP-Mailserver",
    smtpHost: "SMTP-Host",
    smtpExampleCom: "smtp.example.com",
    port: "Port",
    security: "Sicherheit",
    smtpSecurity: "SMTP-Sicherheit",
    starttlsPort587: "StartTLS (Port 587)",
    sslOnConnectPort465: "SSL beim Verbinden (Port 465)",
    unencryptedLocalRelayOnly: "Unverschlüsselt (nur lokales Relay)",
    usernameOptional: "Benutzername (freiwillig)",
    nurseryExampleCom: "nursery@example.com",
    password: "Passwort",
    enterThePasswordAgainOrClear:
      "Gib das Passwort erneut ein oder lösche das gespeicherte Passwort.",
    leaveBlankToKeepIt: "Leer lassen, um es zu behalten.",
    enterSmtpPassword: "SMTP-Passwort eingeben",
    passwordSaved: "Passwort gespeichert.",
    noPasswordSavedYet: "Noch kein Passwort gespeichert.",
    clearSavedPassword: "Gespeichertes Passwort löschen",
    fromAddress: "Absenderadresse",
    fromNameOptional: "Absendername (freiwillig)",
    yourNurseryName: "Name deiner Gärtnerei",
    saving: "Wird gespeichert…",
    saveEmailSettings: "E-Mail-Einstellungen speichern",
    sendATestEmail: "Test-E-Mail senden",
    sendAQuickTestMessageTo:
      "Schicke eine kurze Testnachricht, um zu prüfen, ob die Mailserver-Einstellungen funktionieren.",
    testRecipient: "Empfänger für den Test",
    ownerExampleCom: "owner@example.com",
    sendingTest: "Test wird gesendet…",
    sendTestEmail: "Test-E-Mail senden",
    sendingEmailIsTurnedOffOn2:
      "Der E-Mail-Versand ist auf diesem Server ausgeschaltet.",
    scheduledAlertInspectionDigests:
      "Geplante Übersichten zu Hinweisen und Kontrollen",
    scheduledAlertDigests: "Geplante Hinweisübersichten",
    emailAutomaticAlertsAndInspectionSummaries:
      "Hinweise und Kontrollübersichten automatisch per E-Mail senden",
    howOften: "Wie oft",
    digestFrequency: "Häufigkeit der Übersicht",
    daily: "Täglich",
    digestRecipients: "Empfänger der Übersicht",
    ownerExampleComColleagueExampleCom:
      "owner@example.com, colleague@example.com",
    add: "{name} hinzufügen",
    lastDigestSent: "Letzte Übersicht gesendet {lastDigestSentAt}.",
    yourScheduledDigestSettingsHaveBeen:
      "Deine Einstellungen für die Übersicht sind gespeichert.",
    saveDigestSettings: "Einstellungen für die Übersicht speichern",
    sendingDigest: "Übersicht wird gesendet…",
    sendDigestNow: "Übersicht jetzt senden",
    recentEmailsSent: "Zuletzt gesendete E-Mails",
    noEmailsHaveBeenSentFrom:
      "Von Hortiplanner wurden noch keine E-Mails gesendet.",
    sent: "Gesendet",
    failed: "Fehlgeschlagen",
    to: "An {recipients}",
    connectAMailServerForAlerts:
      "Verbinde einen Postausgangsserver, damit Hortiplanner dir täglich oder wöchentlich eine Liste mit allem Anstehenden schicken kann.",
  },
  externalSignIn: {
    enterAnHttpsAddressAClient:
      "Gib eine https-Adresse, eine Client-ID und ein Client-Geheimnis ein.",
    hortiplannerCouldntReachThatProviderCheck:
      "Hortiplanner konnte diesen Anbieter nicht erreichen. Prüfe die Adresse.",
    thatAddressAnsweredButAsA:
      "Unter dieser Adresse meldet sich ein anderer Anbieter. Nutze die genaue Adresse des Ausstellers (Issuer).",
    giveAnOwnerAPasswordOr:
      "Gib zuerst einem Inhaber ein Passwort oder einen Passkey. Sonst käme niemand mit Inhaberrechten mehr hinein.",
    staffLoginSettingsCouldntBeLoaded:
      "Die Einstellungen für das Team-Login konnten gerade nicht geladen werden. Bitte versuche es gleich noch einmal.",
    savedThisAppliesStraightAway: "Gespeichert. Das gilt ab sofort.",
    thatDidntSavePleaseTryAgain:
      "Das wurde nicht gespeichert. Bitte versuche es noch einmal.",
    everyoneWillNeedToConnectTheir:
      "Alle müssen ihr Team-Login neu verbinden, und wer sich nur so anmeldet, verliert vielleicht den Zugang. Fortfahren?",
    staffLogin: "Team-Login",
    thisLetsStaffSignInWith:
      "Damit meldet sich das Team mit einem gemeinsamen Login eines OpenID-Connect-Anbieters an, zum Beispiel Authentik. Passkeys, Passwörter und PINs für gemeinsame Geräte von Hortiplanner funktionieren daneben weiter.",
    loadingStaffLoginSettings:
      "Einstellungen für das Team-Login werden geladen…",
    offerThisOnTheSignIn: "Auf der Anmeldeseite anbieten",
    providerAddress: "Adresse des Anbieters",
    httpsAuthExampleComApplicationO:
      "https://auth.example.com/application/o/hortiplanner/",
    clientId: "Client-ID",
    clientSecret: "Client-Geheimnis",
    enterTheClientSecret: "Client-Geheimnis eingeben",
    nameOnTheButton: "Name auf der Schaltfläche",
    groupThatGetsOwnerRightsOptional: "Gruppe mit Inhaberrechten (freiwillig)",
    redirectAddress: "Weiterleitungsadresse",
    addThisToTheApplicationAt:
      "Trag sie in der Anwendung bei deinem Anbieter ein.",
    theseComeFromTheServersSettings:
      "Diese Werte kommen aus den Servereinstellungen, bis du hier speicherst.",
  },
  labelCanvasEditor: {
    lavenderHidcote: "Lavendel 'Hidcote'",
    lavandulaAngustifolia: "Lavandula angustifolia",
    fullSunLowWaterHardyH5: "Volle Sonne · Wenig Wasser · Winterhart (H5)",
    min100MmRem: "min(100%, {width}mm, {value}rem)",
    preview: "Vorschau",
    dragLinesOnThisOrUse:
      "Ziehe die Zeilen auf diesem Etikett ({stockFormLabel}) oder nutze die Liste darunter, um sie zu zeigen, auszublenden und umzuordnen.",
    thisLayoutIsFixedByApha:
      "Dieses Layout ist durch die APHA-Regeln festgelegt, damit Teil A bis E klar und getrennt bleiben.",
    thisIsHowTheLabelWill: "So wird das Etikett auf der Rolle aussehen.",
    previewMode: "Ansicht",
    arrangeTheFields: "Felder anordnen",
    exactPrintPreview: "Genaue Druckvorschau",
    chooseASizeAndBlankEdges:
      "Wähle eine Größe und freie Ränder, die mindestens 15 × 15 mm übrig lassen, um dieses Etikett zu sehen.",
    n0Mm: "0 mm",
    safeMm: "Frei ({top} mm)",
    soilTip: "Spitze",
    safe: "Frei",
    header: "Kopfzeile",
    logo: "[Logo]",
    previewLinesInside: "Zeilen in der Vorschau: {labelTitle}",
    prices: "Preise",
    n9Cm350: "9 cm £3.50",
    flipTipSideLeftToRight:
      "Spitze auf die andere Seite (von links nach rechts)",
    flipTipSideRightToLeft:
      "Spitze auf die andere Seite (von rechts nach links)",
    itemsOnThisLabelTopTo: "Angaben auf diesem Etikett, von oben nach unten",
    hidden: "Ausgeblendet",
    hide: "{fieldLabel} ausblenden",
    show: "{fieldLabel} zeigen",
    moveUp: "{fieldLabel} nach oben",
    moveDown: "{fieldLabel} nach unten",
    aSampleAsItWillPrint: "Muster im Druckbild: {labelTitle}",
    tipSafeMm: "Spitze frei ({right} mm)",
    sampleShownLargerThanActualSize:
      "Muster: {labelTitle}, {size} (größer dargestellt als in Wirklichkeit).",
    shadedEdgeStaysBlankForThe:
      "Der schattierte Rand bleibt für die Spitze frei.",
    drawingASample: "Muster wird erstellt…",
  },
  labelRolls: {
    labelRollsCouldntBeLoadedJust:
      "Die Etikettenrollen konnten gerade nicht geladen werden. Bitte versuche es gleich noch einmal.",
    theChangesToAreSaved: "Die Änderungen an {name} sind gespeichert.",
    isAddedChooseItOnThe:
      "{name} ist hinzugefügt. Wähle die Rolle auf der Seite „Anpassen und testen“ des Druckers, wenn du sie einlegst.",
    youAlreadyHaveARollWith:
      "Du hast schon eine Rolle mit diesem Namen. Bitte wähle einen anderen.",
    pleaseCheckTheSizesWidthAnd:
      "Bitte prüfe die Maße. Breite und Höhe können 15 bis 300 mm betragen, und die freien Ränder müssen mindestens 15 × 15 mm zum Bedrucken übrig lassen.",
    removeWillThenHaveNoRoll:
      "{name} entfernen? Danach ist hier keine Rolle mehr gewählt: {holders}.",
    remove: "{name} entfernen?",
    isRemoved: "{name} ist entfernt.",
    couldntBeRemovedPleaseTryAgain:
      "{name} konnte nicht entfernt werden. Bitte versuche es noch einmal.",
    darkness: "Schwärzung {darkness}",
    speedInchesASecond: "Geschwindigkeit {speedIps} Zoll pro Sekunde",
    mmCore: "Kern {coreMm} mm",
    change: "{name} ändern",
    addARoll: "Rolle hinzufügen",
    startFromARollWeAlready: "Mit einer bekannten Rolle beginnen",
    choosingOneFillsInTheForm:
      "Wenn du eine wählst, wird das Formular unten ausgefüllt. Du kannst vor dem Hinzufügen alles ändern.",
    rollName: "Name der Rolle",
    labelShape: "Etikettenform",
    widthAcrossTheRollMm: "Breite quer zur Rolle (mm)",
    heightAlongTheRollMm: "Höhe längs der Rolle (mm)",
    edgesToLeaveBlankMm: "Freie Ränder (mm)",
    aStickInTagNeedsIts:
      "Bei einem Steckschild muss die Spitze frei bleiben, damit Name und Preis über der Erde stehen. Bei Bluepoint Steckschildern 98 × 25 mm sind das 25 mm.",
    left: "Links",
    right: "Rechts",
    top: "Oben",
    bottom: "Unten",
    howThePrinterFindsEachLabel: "Wie der Drucker jedes Etikett findet",
    gap: "Lücke",
    gapOrMarkSizeMm: "Größe der Lücke oder Marke (mm)",
    printMethod: "Druckverfahren",
    moreAboutThisRollOptional: "Mehr zu dieser Rolle (freiwillig)",
    darknessSpeedAndCoreSizeAre:
      "Schwärzung, Geschwindigkeit und Kerngröße sind freiwillig, du kannst sie also leer lassen. Die richtige Schwärzung findest du auf der Seite „Anpassen und testen“ des Druckers.",
    ribbonToUseOptional: "Passendes Farbband (freiwillig)",
    resin110Mm300M: "Harz, 110 mm × 300 m",
    darkness0To30Optional: "Schwärzung, 0 bis 30 (freiwillig)",
    speedInInchesASecond1:
      "Geschwindigkeit in Zoll pro Sekunde, 1 bis 12 (freiwillig)",
    n3Or4: "3 oder 4",
    coreSizeInMmOptional: "Kerngröße in mm (freiwillig)",
    n76Or45: "76 oder 45",
    notesOptional: "Notizen (freiwillig)",
    saveTheRoll: "Rolle speichern",
    addTheRoll: "Rolle hinzufügen",
    labelRolls: "Etikettenrollen",
    labelRolls2: "Etikettenrollen",
    keepTheRollsYouBuyHere:
      "Trag hier die Rollen ein, die du kaufst, damit die Etiketten dazu passen. Wenn du eine einlegst, wähle sie auf der Seite „Anpassen und testen“ des Druckers.",
    goToPrinters: "Zu den Druckern",
    loadingLabelRolls: "Etikettenrollen werden geladen…",
    yourLabelRolls: "Deine Etikettenrollen",
    loadedIn: "Eingelegt in {holders}",
    remove2: "{name} entfernen",
    youHaventAddedAnyRollsYet:
      "Du hast noch keine Rollen hinzugefügt. Wähle „Rolle hinzufügen“, um mit einer bekannten Rolle zu beginnen oder eigene Maße einzugeben.",
  },
  mapSettings: {
    mapSettingsCouldntBeLoadedJust:
      "Die Karteneinstellungen konnten gerade nicht geladen werden. Bitte versuche es gleich noch einmal.",
    replaceThePicturePlacesDrawnOn:
      "Bild ersetzen? Darauf gezeichnete Standorte behalten ihre Umrisse. Zeigt das neue Bild die Gärtnerei anders, zeichne sie neu.",
    thatPictureCouldntBeUsedUse:
      "Dieses Bild konnte nicht verwendet werden. Nimm ein Foto oder einen Plan als JPEG, PNG oder WebP.",
    thePictureHasBeenSavedAnd:
      "Das Bild ist gespeichert, und Standorte werden jetzt darauf gezeichnet.",
    thatChangeCouldntBeSavedJust:
      "Diese Änderung konnte gerade nicht gespeichert werden. Bitte versuche es noch einmal.",
    placesAreDrawnOnYourPicture: "Standorte werden auf deinem Bild gezeichnet.",
    placesAreDrawnOnTheMap: "Standorte werden auf der Karte gezeichnet.",
    removeThePicturePlacesDrawnOn:
      "Bild entfernen? Darauf gezeichnete Standorte bleiben gespeichert und erscheinen wieder, wenn ein Bild hinzugefügt wird.",
    thePictureCouldntBeRemovedJust:
      "Das Bild konnte gerade nicht entfernt werden. Bitte versuche es noch einmal.",
    thePictureHasBeenRemovedSo:
      "Das Bild ist entfernt, Standorte werden jetzt auf der Karte gezeichnet.",
    theSatelliteKeyHasBeenSaved:
      "Der Satellitenschlüssel ist gespeichert, und die Standortkarte nutzt ihn jetzt.",
    theSatelliteKeyHasBeenRemoved:
      "Der Satellitenschlüssel ist entfernt, die Standortkarte zeigt jetzt eine Straßenkarte.",
    thatDoesntLookLikeAnEsri: "Das sieht nicht nach einem Esri-Schlüssel aus.",
    map: "Karte",
    thisSetsThePictureBehindThe:
      "Hier legst du das Bild hinter der Karte unter Standorte fest, auf der die Standorte der Gärtnerei gezeichnet werden.",
    loadingMapSettings: "Karteneinstellungen werden geladen…",
    placesAreDrawnOnYourOwn:
      "Standorte werden auf deinem eigenen Bild gezeichnet.",
    theMapIsShowingSatellitePictures:
      "Die Karte zeigt Satellitenbilder von Esri.",
    theMapIsShowingAStreet:
      "Die Karte zeigt eine Straßenkarte von OpenStreetMap. Füge einen Satellitenschlüssel oder ein eigenes Bild hinzu, um Gewächshäuser zu umzeichnen.",
    satellitePictures: "Satellitenbilder",
    theMapUnderPlacesShowsSatellite:
      "Die Karte unter Standorte zeigt mit einem kostenlosen Schlüssel Satellitenbilder von Esri. Ohne Schlüssel zeigt sie eine Straßenkarte.",
    gettingAKey: "Einen Schlüssel bekommen",
    signUpForAFreeArcgis:
      "Registriere dich kostenlos bei ArcGIS Location Platform.",
    goToArcgis: "Zu ArcGIS",
    createAnApiKeyAndTick:
      "Erstelle einen API-Schlüssel und hake die Rechte für Grundkarten an, dazu Geocoding, um Orte nach Adresse zu finden.",
    limitItToThisAddressSo:
      "Beschränke ihn auf diese Adresse, {origin}, damit er nirgends sonst genutzt werden kann.",
    pasteItHereTheFreeAllowance:
      "Füge ihn hier ein. Das kostenlose Kontingent reicht für eine Gärtnerei bei Weitem.",
    esriApiKey: "Esri-API-Schlüssel",
    saveKey: "Schlüssel speichern",
    removeKey: "Schlüssel entfernen",
    pasteAnEsriApiKeyAbove: "Füge zuerst oben einen Esri-API-Schlüssel ein.",
    yourOwnPicture: "Dein eigenes Bild",
    noKeyUploadAnAerialPhoto:
      "Kein Schlüssel? Lade stattdessen ein Luftbild, eine Drohnenaufnahme oder einen Plan der Gärtnerei hoch und zeichne die Standorte darauf. Auf dem Bild und auf der Karte gezeichnete Standorte bleiben getrennt, weil beides nicht deckungsgleich ist.",
    theNurseryFromAboveAsPlaces:
      "Die Gärtnerei von oben, so wie Standorte darauf gezeichnet werden",
    drawPlacesOn: "Standorte zeichnen auf",
    satelliteMap: "Satellitenkarte",
    streetMap: "Straßenkarte",
    thisPicture: "Dieses Bild",
    replaceThePicture: "Bild ersetzen",
    uploadAPicture: "Bild hochladen",
    removeThePicture: "Bild entfernen",
  },
  nurseryDetails: {
    theNurserysDetailsCouldntBeLoaded:
      "Die Gärtnereidaten konnten nicht geladen werden.",
    theNurserysDetailsHaveBeenSaved: "Die Gärtnereidaten sind gespeichert.",
    aPlantHealthRegistrationNumberIs:
      "Es ist schon eine Registriernummer für Pflanzengesundheit gespeichert, deshalb wurde sie nicht gelöscht. Lade die Seite neu, um sie zu sehen.",
    thoseDetailsCouldntBeSaved:
      "Diese Angaben konnten nicht gespeichert werden.",
    theLogoMustBeAPng: "Das Logo muss ein PNG- oder JPEG-Bild unter 2 MB sein.",
    theNurserysLogoHasBeenUpdated: "Das Logo der Gärtnerei ist aktualisiert.",
    theLogoCouldntBeRemovedPlease:
      "Das Logo konnte nicht entfernt werden. Bitte versuche es noch einmal.",
    theNurserysLogoHasBeenRemoved: "Das Logo der Gärtnerei ist entfernt.",
    nurseryDetails: "Gärtnereidaten",
    theseAreShownOnInvoicesLabels:
      "Diese Angaben stehen auf Rechnungen, Etiketten und Pflanzenpässen.",
    loadingTheNurserysDetails: "Gärtnereidaten werden geladen…",
    theNursery: "Die Gärtnerei",
    name: "Name",
    soleTradersShouldIncludeTheirOwn:
      "Einzelunternehmer sollten neben dem Geschäftsnamen auch ihren eigenen Namen angeben. Firmen sollten ihren eingetragenen Firmennamen nutzen.",
    address: "Adresse",
    phone: "Telefon",
    email: "E-Mail",
    website: "Website",
    plantHealthRegistrationNumber: "Registriernummer für Pflanzengesundheit",
    vatNumber: "USt-IdNr.",
    registeredForVatSoInvoicesCharge:
      "Für die MwSt. registriert, Rechnungen weisen sie also aus",
    daysCustomersHaveToPay: "Zahlungsfrist für Kunden in Tagen",
    howCustomersShouldPayYouOptional:
      "Wie Kunden dich bezahlen sollen (freiwillig)",
    accountNameSortCodeAndAccount:
      "Kontoinhaber, Sort Code und Kontonummer oder deine bevorzugte Zahlungsart",
    printedOnEveryInvoiceYouIssue:
      "Steht ab jetzt auf jeder Rechnung, die du ausstellst.",
    countSpendingOnItemsThatArent:
      "Ausgaben für Dinge mitzählen, die nicht für die Gärtnerei sind",
    doYouSellPlantsToBusinesses:
      "Verkaufst du Pflanzen an Betriebe oder online, telefonisch oder per Post?",
    yesToBusinessesByPostCourier:
      "Ja, oder wir bringen Pflanzen über 10 Meilen (16 km) weit an einen anderen eigenen Standort",
    noOnlyInPersonToHome: "Nein, nur persönlich an Hobbygärtner",
    areYouAuthorisedByAphaTo:
      "Hat dich die APHA zugelassen, britische Pflanzenpässe auszustellen?",
    inEnglandAndWalesThisIs:
      "In England und Wales sind das zwei getrennte Schritte bei der APHA: erst die Registrierung als Unternehmer, dann der Antrag auf Zulassung zum Ausstellen von Pflanzenpässen. Die Online-Registrierung über eDomero ist kostenlos (das Papierformular AppAUTH kostet £20.66). Die jährliche Kontrollgebühr beträgt £61.58 pro 15 Minuten (mindestens £123.16).",
    yesAphaHasAuthorisedUsTo:
      "Ja, die APHA hat uns zugelassen, britische Pflanzenpässe auszustellen",
    notYet: "Noch nicht",
    imNotSure: "Ich bin nicht sicher",
    hortiplannerWontIssueUkPlantPassports:
      "Hortiplanner stellt keine britischen Pflanzenpässe aus, bis du oben die APHA-Zulassung bestätigst.",
    registerAsAnOperatorGovUk:
      "Als Unternehmer registrieren (GOV.UK, Englisch)",
    issuingPassportsGuideGovUk:
      "Leitfaden zum Ausstellen von Pässen (GOV.UK, Englisch)",
    plantHealthAuthorisationRenewsOn: "Zulassung wird verlängert am",
    noRenewalDate: "Kein Verlängerungsdatum",
    hortiplannerRemindsYouSixWeeksBefore:
      "Hortiplanner erinnert dich sechs Wochen vorher, damit die Kontrolle vereinbart werden kann.",
    removeThePlantHealthRegistrationNumber:
      "Registriernummer für Pflanzengesundheit ({savedRegistrationNumber}) entfernen? Ohne sie lassen sich keine Pflanzenpässe ausstellen.",
    removeItAndSave: "Entfernen und speichern",
    keep: "{savedRegistrationNumber} behalten",
    saveDetails: "Angaben speichern",
    logo: "Logo",
    theNurserysLogo: "Das Logo der Gärtnerei",
    aOneColourLogoPrintsBest:
      "Ein einfarbiges Logo druckt auf einem Thermodrucker am besten.",
    changeTheLogo: "Logo ändern",
    addALogo: "Logo hinzufügen",
    removeTheLogo: "Logo entfernen",
    shownOnInvoicesAndLabels:
      "Diese Angaben stehen auf Rechnungen und Etiketten.",
    anOrderTakenOnlineCounts:
      "Eine Bestellung, die online, telefonisch oder per Post kam, zählt mit, auch wenn du sie selbst auslieferst.",
  },
  printerAdjust: {
    thisPrintersSettingsCouldntBeLoaded:
      "Die Einstellungen dieses Druckers konnten gerade nicht geladen werden. Bitte versuche es gleich noch einmal.",
    thePrinterCouldntDoThatPlease:
      "Der Drucker konnte das nicht ausführen. Bitte prüfe ihn und versuche es noch einmal.",
    isLoadedAndThePrinterNow:
      "{name} ist gewählt, und der Drucker nutzt jetzt die passenden Einstellungen. Kalibriere die Sensoren, sobald die Rolle eingelegt ist.",
    noRollIsChosenNowSo:
      "Jetzt ist keine Rolle gewählt, Testdrucke nutzen also die unter Etiketten gespeicherten Größen.",
    theRollCouldntBeChangedPlease:
      "Die Rolle konnte nicht gewechselt werden. Bitte versuche es noch einmal.",
    thePrinterIsFeedingAFew:
      "Der Drucker schiebt ein paar Etiketten vor, um den Anfang jedes Etiketts zu finden. Wenn er stehen bleibt, drucke das Lineal.",
    theSensorsCouldntBeCalibratedPlease:
      "Die Sensoren konnten nicht kalibriert werden. Bitte prüfe den Drucker und versuche es noch einmal.",
    thatDidntPrintPleaseCheckThe:
      "Das wurde nicht gedruckt. Bitte prüfe den Drucker und versuche es noch einmal.",
    printTheRulerAgainToCheck:
      "{x} Drucke das Lineal zur Kontrolle noch einmal.",
    thePrintPositionCouldntBeSaved:
      "Die Druckposition konnte nicht gespeichert werden. Bitte versuche es noch einmal.",
    thePositionIsSavedPrintThe:
      "Die Position ist gespeichert. {x} Drucke das Lineal zur Kontrolle noch einmal.",
    pleaseCheckThoseNumbersPrintingCan:
      "Bitte prüfe diese Zahlen. Der Druck lässt sich bis zu 25 mm nach links oder rechts und bis zu {mostDown} mm nach oben oder unten verschieben.",
    theSpeedIsSaved: "Die Geschwindigkeit ist gespeichert",
    thePrintersOwn: "die Einstellung des Druckers",
    theDarknessIsNow: "Die Schwärzung ist jetzt {level}",
    andItsKeptFor: "{what} und wird für {name} gemerkt.",
    pleaseCheckThoseNumbersDarknessCan:
      "Bitte prüfe diese Zahlen. Die Schwärzung kann 0 bis {darkest} sein, die Geschwindigkeit 1 bis 12 Zoll pro Sekunde.",
    thePrinterSettingsAreSavedCalibrate:
      "Die Druckereinstellungen sind gespeichert. Kalibriere die Sensoren neu, wenn du geändert hast, wie er jedes Etikett findet.",
    pleaseCheckTheGapItCan:
      "Bitte prüfe die Lücke. Sie kann 0 bis 25 mm groß sein.",
    removeItsLabelsWillOpenAs:
      "{name} entfernen? Die Etiketten öffnen sich dann als PDF, bis ein anderer Drucker sie übernimmt.",
    thePrinterCouldntBeRemovedPlease:
      "Der Drucker konnte nicht entfernt werden. Bitte versuche es noch einmal.",
    adjustAndTest: "{name} anpassen und testen",
    adjustAndTest2: "Anpassen und testen",
    adjustingAndTestingAPrinter: "Drucker anpassen und testen",
    loadingPrinterSettings: "Druckereinstellungen werden geladen…",
    workThroughTheseInOrderWhen:
      "Geh diese Schritte der Reihe nach durch, wenn der Drucker neu ist oder du die Rolle gewechselt hast. Danach nutzt du nur, was du brauchst.",
    isItReady: "Ist er bereit?",
    hortiplannerAsksThePrinterHowIt:
      "Hortiplanner fragt den Drucker nach seinem Zustand, ohne ein Etikett zu verbrauchen.",
    checking: "Wird geprüft…",
    checkThePrinter: "Drucker prüfen",
    resumePrinting: "Druck fortsetzen",
    itsAPrintingDotsAnInch:
      "Das ist ein {model} mit {dotsPerInch} Punkten pro Zoll und Firmware {firmware}.",
    itsAPrintingDotsAnInch2:
      "Das ist ein {model} mit {dotsPerInch} Punkten pro Zoll.",
    itsAWithFirmware: "Das ist ein {model} mit Firmware {firmware}.",
    itsA: "Das ist ein {model}.",
    itAnsweredFromInMs:
      "Er hat von {resolvedAddress} in {latencyMs} ms geantwortet.",
    roll: "Rolle",
    rollLoadedInThisPrinter: "Eingelegte Rolle",
    noRollChosen: "Keine Rolle gewählt",
    addTheRollsYouBuyFirst:
      "Füge zuerst die Rollen hinzu, die du kaufst, damit Testdrucke dazu passen.",
    goToLabelRolls: "Zu den Etikettenrollen",
    useThisRibbon: "{loadedStock}. Nimm dieses Farbband: {ribbonNote}.",
    calibrateAfterFittingARollSo:
      "Kalibriere nach dem Einlegen einer Rolle, damit der Drucker den Anfang jedes Etiketts findet. Er schiebt 2 bis 4 Etiketten vor.",
    sending: "Wird gesendet…",
    calibrateSensors: "Sensoren kalibrieren",
    lineItUp: "Ausrichten",
    printTheRulerThenCheckThat:
      "Drucke das Lineal und prüfe, ob alle vier Außenlinien auf dem Etikett sind und das schattierte Feld auf der Spitze liegt.",
    printTheRulerThenCheckThat2:
      "Drucke das Lineal und prüfe, ob alle vier Außenlinien auf dem Etikett sind.",
    ifNotMoveThePrintingAnd:
      "Wenn nicht, verschiebe den Druck und drucke es noch einmal.",
    theAlignmentRulerIsOnIts: "Das Lineal ist unterwegs zum Drucker.",
    printAlignmentRuler: "Lineal drucken",
    moveThePrinting: "Druck verschieben",
    left05Mm: "Links 0.5 mm",
    right05Mm: "Rechts 0.5 mm",
    up05Mm: "Hoch 0.5 mm",
    down05Mm: "Runter 0.5 mm",
    undoAllMoves: "Alles zurücksetzen",
    orTypeTheExactPosition: "Oder die genaue Position eingeben",
    rightMm: "Rechts (mm)",
    downMm: "Unten (mm)",
    turnTheLabel: "Etikett drehen",
    notTurned: "Nicht gedreht",
    n90Clockwise: "90° im Uhrzeigersinn",
    upsideDown: "Auf dem Kopf",
    n270Clockwise: "270° im Uhrzeigersinn",
    useAMinusNumberToMove:
      "Mit einer negativen Zahl verschiebst du nach links oder oben.",
    saveThePosition: "Position speichern",
    darknessAndSpeed: "Schwärzung und Geschwindigkeit",
    thisPrinterIsUsingItsOwn: "Dieser Drucker nutzt seine eigene Schwärzung.",
    theDarknessIsOnAScale:
      "Die Schwärzung ist {darkness} auf einer Skala von 0 bis {darkest}.",
    saveDarknessAndSpeedForThis:
      "Schwärzung und Geschwindigkeit für diese Rolle merken",
    eachTimeYouLoadTheDarkness:
      "Jedes Mal, wenn du {name} einlegst, gelten Schwärzung und Geschwindigkeit, die du hier speicherst.",
    thisChangesThePrinterForNow:
      "Das ändert den Drucker nur vorerst. Wenn du {name} neu einlegst, gelten wieder die Werte der Rolle.",
    changeTheDarkness: "Schwärzung ändern",
    lighter: "Heller",
    darker: "Dunkler",
    notSureWhichIsBestA:
      "Nicht sicher, was am besten ist? Die Testreihe druckt 5 Etiketten, jedes etwas dunkler als das vorige, mit der Zahl darauf.",
    fiveLabelsAreOnTheirWay:
      "Fünf Etiketten sind unterwegs. Reibe mit nassem Daumen über jedes und speichere die Zahl, die am schärfsten ist und nicht verwischt.",
    printDarknessSweep: "Testreihe zur Schwärzung drucken",
    saveTheBestDarkness: "Beste Schwärzung speichern",
    save: "{level} speichern",
    speedInInchesASecond1: "Geschwindigkeit in Zoll pro Sekunde, 1 bis 12",
    thePrintersOwn2: "Einstellung des Druckers",
    saveTheSpeed: "Geschwindigkeit speichern",
    printASample: "Muster drucken",
    samplesAreDrawnToFitThe:
      "Muster werden passend zu {name} erstellt. Die beste Art ist schon gewählt.",
    samplesAreTheSizeSavedUnder:
      "Muster haben die unter Etiketten gespeicherte Größe, weil keine Rolle gewählt ist.",
    kindOfLabel: "Etikettenart",
    theSampleIsOnItsWay: "Das Muster ist unterwegs zum Drucker.",
    printSample: "Muster drucken",
    morePrinterControls: "Weitere Druckerfunktionen",
    printMethod: "Druckverfahren",
    leaveThePrintersOwnSetting: "Einstellung des Druckers beibehalten",
    howItFindsEachLabel: "Wie er jedes Etikett findet",
    savePrinterSettings: "Druckereinstellungen speichern",
    theLabelsWaitingInThePrinter:
      "Die wartenden Etiketten im Drucker sind gelöscht.",
    clearThePrintQueue: "Druckwarteschlange leeren",
    thePrinterWillKeepTheseSettings:
      "Der Drucker behält diese Einstellungen auch nach dem Ausschalten.",
    saveSettingsToThePrintersMemory: "Einstellungen im Drucker speichern",
    thePrinterIsPrintingAList:
      "Der Drucker druckt eine Liste seiner Einstellungen.",
    printPrinterConfiguration: "Druckerkonfiguration drucken",
    removeThisPrinter: "Diesen Drucker entfernen",
    thisPrinterIsntHereAnyMore:
      "Dieser Drucker ist nicht mehr da. Vielleicht wurde er auf einem anderen Gerät entfernt.",
    goToPrinters: "Zu den Druckern",
  },
  printerWizard: {
    printerModel: "Druckermodell",
    networkAndTest: "Netzwerk und Test",
    rollAndLabels: "Rolle und Etiketten",
    zebraZt230: "Zebra ZT230",
    enterThePrintersIpAddressOr:
      "Gib zuerst die IP-Adresse oder den Netzwerknamen des Druckers ein.",
    hortiplannerReachedThePrinterAt:
      "Hortiplanner hat den Drucker unter {resolvedAddress} erreicht.",
    itsA: "Das ist ein {model}.",
    checkTheAddressForExample192:
      "Prüfe Adresse (zum Beispiel 192.168.110.50, ohne http://) und Port (meist 9100).",
    couldNotReachTheServerTo:
      "Der Server ist für den Druckertest nicht erreichbar. Prüfe deine Verbindung und versuche es noch einmal.",
    giveThisPrinterAClearName: "Gib diesem Drucker zuerst einen klaren Namen.",
    enterThePrintersIpAddressOr2:
      "Gib die IP-Adresse oder den Netzwerknamen des Druckers ein (ohne http://).",
    saved: "{name} gespeichert.",
    theresAlreadyAPrinterWithThat:
      "Es gibt schon einen Drucker mit diesem Namen.",
    pleaseCheckThePrinterAddressPort:
      "Bitte prüfe Adresse, Port und Kalibrierungswerte des Druckers.",
    edit: "{name} bearbeiten",
    setUpALabelPrinter: "Etikettendrucker einrichten",
    chooseAPrinterModelPreset: "Druckermodell wählen",
    printerName: "Name des Druckers",
    pottingBenchZebraZt230: "Zebra ZT230 am Topftisch",
    printerLanguage: "Druckersprache",
    printHeadResolution: "Auflösung des Druckkopfs",
    n203DotsAnInch: "203 Punkte pro Zoll",
    n300DotsAnInch: "300 Punkte pro Zoll",
    n600DotsAnInch: "600 Punkte pro Zoll",
    printMethod: "Druckverfahren",
    maxPrintableWidthMm: "Größte Druckbreite (mm)",
    choosingAPresetAboveFillsIn:
      "Wenn du oben ein Modell wählst, werden Druckersprache, Punkte pro Zoll und größte Breite ausgefüllt. Bei einem anderen Modell schau ins Datenblatt des Druckers.",
    reserveAFixedIpAddressFor:
      "Reserviere dem Drucker im Router eine feste IP-Adresse, damit sie sich nie ändert. Die meisten Drucker drucken ihre IP-Adresse aus, wenn du die Vorschub- oder Abbruchtaste gedrückt hältst.",
    ipAddressOrNetworkName: "IP-Adresse oder Netzwerkname",
    port: "Port",
    checking: "Wird geprüft…",
    checkThePrinterNoLabel: "Drucker prüfen (ohne Etikett)",
    useDotsAnInch: "{detectedDpi} Punkte pro Zoll übernehmen",
    leaveTheGapAt2Mm:
      "Bei den meisten Rollen passen 2 mm Lücke. Lass das Feld leer, wenn die Einstellung des Druckers gelten soll.",
    rollCurrentlyLoadedInThisPrinter:
      "Rolle, die gerade in diesem Drucker liegt",
    noRollChosen: "Keine Rolle gewählt",
    thePrinterTakesOnTheRolls:
      "Der Drucker übernimmt die Einstellungen der Rolle, zum Beispiel Schwärzung und Geschwindigkeit. Eine andere Rolle kannst du später unter „Anpassen und testen“ wählen.",
    whichLabelsPrintHere: "Welche Etiketten hier gedruckt werden",
    darkness0To15LeaveBlank:
      "Schwärzung (0 bis 15, leer für die Einstellung des Druckers)",
    darkness0To30LeaveBlank:
      "Schwärzung (0 bis 30, leer für die Einstellung des Druckers)",
    n20ForResin: "20 bei Harz",
    n3Or4ForResin: "3 oder 4 bei Harz",
    darknessAndSpeedAreOptionalSo:
      "Schwärzung und Geschwindigkeit sind freiwillig. Du kannst sie leer lassen und später auf der Seite „Anpassen und testen“ des Druckers fein einstellen.",
    onTheFirstDay: "Am ersten Tag",
    reserveThePrintersAddressOnYour:
      "Reserviere die Adresse des Druckers im Router, damit sie sich nie ändert.",
    loadAFullResinRibbonInk:
      "Lege ein reines Harzfarbband mit der Farbe nach außen ein, damit Etiketten draußen halten.",
    onceItsSavedHereOpenAdjust:
      "Wenn der Drucker hier gespeichert ist, öffne „Anpassen und testen“. Wähle die Rolle, kalibriere die Sensoren und drucke das Lineal.",
    printASampleAndRubIt:
      "Drucke ein Muster und reibe mit nassem Daumen darüber. Verwischt die Farbe, drucke die Testreihe zur Schwärzung. Bei Harz auf einem Zebra ZT230 sind meist 18 bis 22 am besten.",
    saveChanges: "Änderungen speichern",
    savePrinter: "Drucker speichern",
  },
  printers: {
    printersCouldntBeLoadedJustNow:
      "Die Drucker konnten gerade nicht geladen werden. Bitte versuche es gleich noch einmal.",
    savedTheseNowPrintOn:
      "Gespeichert. Diese werden jetzt auf {name} gedruckt.",
    savedTheseNoLongerPrintOn:
      "Gespeichert. Diese werden nicht mehr auf {name} gedruckt.",
    thatChangeCouldntBeSavedPlease:
      "Diese Änderung konnte nicht gespeichert werden. Bitte versuche es noch einmal.",
    printers: "Drucker",
    labelsCanGoStraightToA:
      "Etiketten können direkt an einen Etikettendrucker in deinem Netzwerk gehen. Jedes Etikett lässt sich weiterhin als PDF öffnen und von dort drucken.",
    setUpAPrinter: "Drucker einrichten",
    goToLabels: "Zu den Etiketten",
    loadingPrinters: "Drucker werden geladen…",
    yourPrinters: "Deine Drucker",
    port: "{address}, Port {port}",
    loadedWith: "Eingelegt: {name}",
    noRollIsChosenForThis: "Für diesen Drucker ist noch keine Rolle gewählt.",
    adjustAndTest: "{name} anpassen und testen",
    adjustAndTest2: "Anpassen und testen",
    edit: "{name} bearbeiten",
    nextChooseAdjustAndTestTo:
      "{message} Wähle als Nächstes „Anpassen und testen“, um ihn zu prüfen und die Etiketten auszurichten.",
    whichPrinterPrintsEachLabel: "Welcher Drucker welches Etikett druckt",
    tickMoreThanOnePrinterTo:
      "Hake mehrere Drucker an, wenn du jedes Mal gefragt werden willst. Ein Etikett ohne Haken öffnet sich als PDF.",
    label: "Etikett",
    opensAsAPdf: "Öffnet sich als PDF",
    printOn: "{item} auf {name} drucken",
    youHaventSetUpALabel:
      "Du hast noch keinen Etikettendrucker eingerichtet, deshalb öffnet sich jedes Etikett als PDF. Wähle „Drucker einrichten“, dann wirst du in drei Schritten hindurchgeführt.",
  },
  privacy: {
    yourDataAndPrivacy: "Deine Daten und Datenschutz",
    whatHortiplannerKeepsAboutPeopleWho:
      "Was Hortiplanner über Menschen speichert, die in der Gärtnerei arbeiten, warum, wer es sehen kann und wie lange es bleibt.",
    whatHortiplannerKeepsAboutYou: "Was Hortiplanner über dich speichert",
    hortiplannerKeepsYourNameTheWay:
      "Hortiplanner speichert deinen Namen, wie du dich anmeldest (zum Beispiel Passwort-Hash, Passkey, PIN-Hash für gemeinsame Geräte oder die Verbindung zum Team-Login) und ein Bild oder eine Anmeldemelodie, falls für dein Konto eines hinzugefügt wurde.",
    whenYouRecordDailyNurseryWork:
      "Wenn du die tägliche Arbeit erfasst, speichert Hortiplanner, wer jede Arbeit, Umstellung, Zählung, Behandlung, Pflanzengesundheitskontrolle oder Passaufzeichnung eingetragen hat und wann.",
    ifYouUseAskHortiplannerWhile:
      "Wenn du unter deinem eigenen Namen angemeldet bist und „Hortiplanner fragen“ nutzt, werden deine Gespräche nur für dich gespeichert, damit du darauf zurückkommen kannst. Der Server hält auch fest, was jede Frage gekostet hat und wann sie gestellt wurde.",
    whyItIsKeptAndWho: "Warum es gespeichert wird und wer es sehen kann",
    nurseryRecordsAreKeptSoThe:
      "Die Aufzeichnungen werden aufbewahrt, damit das Team weiß, was mit jeder Kultur passiert ist, und damit die Gärtnerei ihre Pflanzen zurückverfolgen und die Pflanzengesundheitsregeln einhalten kann.",
    colleaguesSignedInOnRecognisedDevices:
      "Kollegen, die auf erkannten und gemeinsamen Geräten angemeldet sind, sehen deinen Namen und dein Bild neben deiner Arbeit. Nur der Inhaber kann Teamkonten verwalten, Geschäftszahlen sehen oder die Gesamtkosten von „Hortiplanner fragen“ einsehen.",
    nobodyElseInHortiplannerCanRead:
      "Niemand sonst kann in Hortiplanner deine gespeicherten Gespräche lesen, auch der Inhaber nicht. Hortiplanner selbst fügt keine Namen aus dem Team hinzu, wenn es einen externen KI-Anbieter anspricht. Was jemand in eine Frage oder Arbeitsnotiz schreibt, kann aber mitgesendet werden.",
    howLongItIsKept: "Wie lange es gespeichert wird",
    savedAskHortiplannerConversationsAreRemoved:
      "Gespeicherte Gespräche werden automatisch ein Jahr nach deiner letzten Nachricht darin gelöscht. Du kannst einzelne oder alle schon früher in „Hortiplanner fragen“ löschen.",
    outgoingEmailDeliveryLogsAreRemoved:
      "Protokolle über gesendete E-Mails werden nach 90 Tagen automatisch gelöscht.",
    nurseryWorkRecordsAndPlantHealth:
      "Arbeitsaufzeichnungen und Protokolle zur Rückverfolgung der Pflanzengesundheit bleiben dauerhaft Teil der Geschichte der Gärtnerei. Datenbanksicherungen können ältere Kopien enthalten, solange die Gärtnerei die Sicherungen aufbewahrt.",
    whenYouLeaveOrWantDetails:
      "Wenn du gehst oder Angaben gelöscht haben möchtest",
    whenTheOwnerMarksYouAs:
      "Wenn der Inhaber einträgt, dass du gegangen bist, werden Passwort, PIN für gemeinsame Geräte, Passkeys, Verbindung zum Team-Login, Bild, Anmeldemelodie und alle API-Token sofort gelöscht. Offene Sitzungen enden innerhalb einer Minute.",
    afterYouHaveLeftTheOwner:
      "Danach kann der Inhaber unter Team auch deine persönlichen Angaben entfernen. Dabei werden deine gespeicherten Gespräche gelöscht und dein Name durch eine neutrale Bezeichnung ersetzt, außer gesetzlich vorgeschriebene Aufzeichnungen zu Pflanzengesundheit, Behandlungen, Lieferungen oder britischen Pflanzenpässen verlangen, dass er bleibt.",
    ifYouHaveAQuestionAbout:
      "Wenn du eine Frage zu deinen Daten hast oder etwas berichtigt oder gelöscht haben möchtest, sprich bitte mit dem Inhaber der Gärtnerei.",
  },
  sensors: {
    sensorsCouldntBeLoadedJustNow:
      "Die Sensoren konnten gerade nicht geladen werden. Bitte versuche es gleich noch einmal.",
    aPlaceNoLongerUsed: "Ein nicht mehr genutzter Standort",
    anotherSensorAlreadyHasThatName:
      "Ein anderer Sensor hat schon diesen Namen.",
    giveTheSensorANameAnd:
      "Gib dem Sensor einen Namen und wähle seinen Standort.",
    giveANewKeyTheOld:
      "{name} einen neuen Schlüssel geben? Der alte funktioniert dann sofort nicht mehr.",
    aNewKeyCouldntBeCreated:
      "Gerade konnte kein neuer Schlüssel erstellt werden. Bitte versuche es noch einmal.",
    stopUsingItsKeyStopsWorking:
      "{name} nicht mehr nutzen? Der Schlüssel funktioniert dann nicht mehr, die Messwerte bleiben erhalten.",
    thatSensorCouldntBeStoppedJust:
      "Dieser Sensor konnte gerade nicht stillgelegt werden. Bitte versuche es noch einmal.",
    temperature185Humidity72: '{"temperature": 18.5, "humidity": 72}',
    sensors: "Sensoren",
    temperatureAndHumiditySensorsSendReadings:
      "Sensoren für Temperatur und Luftfeuchte schicken Messwerte an Hortiplanner. Unter Standorte zeigt „Klima“ sie für jeden Standort als Diagramm. Schicken kann sie Home Assistant oder jede kleine Platine, die eine Webanfrage senden kann.",
    loadingSensors: "Sensoren werden geladen…",
    theKeyFor: "Der Schlüssel für {name}",
    copyItNowItWontBe:
      "Kopiere ihn jetzt, er wird nicht noch einmal gezeigt. Wer ihn hat, kann Messwerte für diesen Sensor senden, also bewahre ihn auf wie ein Passwort.",
    copyTheKey: "Schlüssel kopieren",
    forHomeAssistant: "Für Home Assistant",
    putThisInConfigurationYamlChange:
      "Trag das in configuration.yaml ein, ersetze die beiden Sensornamen durch deine eigenen und starte Home Assistant neu. Dann kommt alle fünf Minuten ein Messwert.",
    copyThis: "Das hier kopieren",
    anythingElseSendsAPostTo:
      'Alles andere sendet einen POST an /api/sensor-readings mit dem Header "Authorization: Bearer" und dem Schlüssel und einem Inhalt wie {example}.',
    itCanSendUpToOne: "Höchstens ein Messwert pro Minute ist möglich.",
    changeTheSensor: "Sensor ändern",
    addASensor: "Sensor hinzufügen",
    name: "Name",
    greenhouse1Sensor: "Sensor Gewächshaus 1",
    place: "Standort",
    choose: "Auswählen…",
    addThisSensor: "Diesen Sensor hinzufügen",
    lastHeard: "Zuletzt gemeldet {age}",
    notHeardFromYet: "Noch nichts empfangen",
    giveItANewKey: "Neuen Schlüssel geben",
    stopUsing: "Nicht mehr verwenden",
    thereAreNoSensorsYet: "Es gibt noch keine Sensoren.",
  },
  signInLevel: {
    signInSettingsCouldntBeLoaded:
      "Die Anmeldeeinstellungen konnten gerade nicht geladen werden. Bitte versuche es gleich noch einmal.",
    noSigningIn: "Keine Anmeldung",
    devicesGoStraightInWorkIs:
      "Geräte kommen direkt hinein. Arbeit wird unter „Gärtnerei-Team“ erfasst, du siehst also nicht, wer was getan hat.",
    tapYourName: "Auf den Namen tippen",
    everyoneTapsTheirNameWithNothing:
      "Alle tippen auf ihren Namen und müssen nichts eingeben, auch auf einem gemeinsamen Gerät. Bei der Arbeit steht, wer sie gemacht hat.",
    eachPersonsOwnWay: "Für jede Person einzeln",
    eachPersonSignsInTheWay:
      "Jede Person meldet sich so an, wie du es unter Team festgelegt hast. Ein gemeinsames Gerät fragt nach einer PIN.",
    strict: "Streng",
    everyoneNeedsAPasswordPasskeyOr:
      "Alle brauchen ein Passwort, einen Passkey oder das Team-Login und auf einem gemeinsamen Gerät eine PIN.",
    thatSignInSettingCouldntBe:
      "Diese Anmeldeeinstellung konnte gerade nicht gespeichert werden. Bitte versuche es noch einmal.",
    letAnyDeviceOnTheNurserys:
      "Jedes Gerät im Netzwerk der Gärtnerei ohne Anmeldung hineinlassen? Mach das nur, wenn Hortiplanner von außerhalb der Gärtnerei nicht erreichbar ist.",
    letStaffSignInByTapping:
      "Das Team nur durch Tippen auf den Namen anmelden lassen, ohne Eingabe? Mach das nur, wenn Hortiplanner von außerhalb der Gärtnerei nicht erreichbar ist.",
    howMuchSigningIn: "Wie streng die Anmeldung ist",
    loadingSignInSettings: "Anmeldeeinstellungen werden geladen…",
    yourOwnAccountAlwaysNeedsYour:
      "Dein eigenes Konto braucht immer dein Passwort oder deinen Passkey, damit die Einstellungen der Gärtnerei in deiner Hand bleiben.",
  },
  signingIn: {
    signingIn: "Anmeldung",
    thisIsHowStaffGetInto:
      "So kommt das Team in Hortiplanner hinein. Passwort, PIN und Einladung jeder Person findest du unter Team.",
  },
  stations: {
    sharedDevicesCouldntBeLoadedJust:
      "Die gemeinsamen Geräte konnten gerade nicht geladen werden. Bitte versuche es gleich noch einmal.",
    makeThisASharedDeviceYoull:
      "Dieses Gerät zum gemeinsamen Gerät machen? Du wirst dabei abgemeldet.",
    giveAtLeastOnePersonA:
      "Gib unter Team zuerst mindestens einer Person eine PIN für gemeinsame Geräte. Sonst könnte sich an diesem Gerät niemand anmelden.",
    pleaseGiveThisDeviceAName: "Bitte gib diesem Gerät einen Namen.",
    stopBeingASharedDevice: "{name} nicht mehr als gemeinsames Gerät nutzen?",
    thatSharedDeviceCouldntBeRemoved:
      "Dieses gemeinsame Gerät konnte gerade nicht entfernt werden. Bitte versuche es noch einmal.",
    sharedDevices: "Gemeinsame Geräte",
    aSharedDeviceIsAPhone:
      "Ein gemeinsames Gerät ist ein Handy, Tablet oder Computer, der in der Gärtnerei bleibt. Das Team tippt auf den eigenen Namen und gibt die PIN ein.",
    loadingSharedDevices: "Gemeinsame Geräte werden geladen…",
    setUpThisDevice: "Dieses Gerät einrichten",
    nameForThisDevice: "Name für dieses Gerät",
    makeThisASharedDevice: "Zum gemeinsamen Gerät machen",
  },
  vatRatesCard: {
    theVatRatesCouldntBeFetched:
      "Die MwSt.-Sätze konnten gerade nicht abgerufen werden. Bitte versuche es in einer Minute noch einmal.",
    changeTheStandardRateFromTo:
      "Normalsatz von {from} % auf {to} % und ermäßigten Satz von {from2} % auf {to2} % ändern? Sie gelten ab heute, und bereits Erfasstes ändert sich nicht.",
    changeTheStandardRateFromTo2:
      "Normalsatz von {from} % auf {to} % ändern? Er gilt ab heute, und bereits Erfasstes ändert sich nicht.",
    changeTheReducedRateFromTo:
      "Ermäßigten Satz von {from} % auf {to} % ändern? Er gilt ab heute, und bereits Erfasstes ändert sich nicht.",
    pleasePutTheRateInAs:
      "Bitte gib den Satz als Prozentzahl zwischen 0 und 100 ein, zum Beispiel 20 oder 17.5.",
    theReducedRateCantBeHigher:
      "Der ermäßigte Satz kann nicht höher sein als der Normalsatz.",
    thoseAreAlreadyTheRatesIn:
      "Diese Sätze gelten schon, es hat sich also nichts geändert.",
    theVatRatesCouldntBeSaved:
      "Die MwSt.-Sätze konnten nicht gespeichert werden. Bitte prüfe sie und versuche es noch einmal.",
    theNewVatRatesAreUsed: "Die neuen MwSt.-Sätze gelten ab heute.",
    theStandardRateIsFromToday: "Der Normalsatz beträgt ab heute {to} %.",
    theReducedRateIsFromToday: "Der ermäßigte Satz beträgt ab heute {to} %.",
    vatRates: "MwSt.-Sätze",
    theseAreUsedToWorkOut: "Damit wird die MwSt. auf Rechnungen berechnet.",
    theNurseryIsntRegisteredForVat:
      "Die Gärtnerei ist nicht für die MwSt. registriert, deshalb weisen Rechnungen keine aus. Diese Sätze stehen für später bereit.",
    standardRate: "Normalsatz (%)",
    reducedRate: "Ermäßigter Satz (%)",
    theZeroRateIsAlways0:
      "Der Nullsatz ist immer 0 %, dafür ist nichts einzustellen.",
    changeTheRates: {
      one: "Satz ändern",
      other: "Sätze ändern",
    },
    keepTheRatesAsTheyAre: {
      one: "Bei {from} % bleiben",
      other: "Sätze so lassen",
    },
    saveTheVatRates: "MwSt.-Sätze speichern",
    aNewRateIsUsedFrom:
      "Ein neuer Satz gilt ab heute. Bereits ausgestellte Rechnungen behalten den Satz, mit dem sie berechnet wurden.",
    earlierRates: "Frühere Sätze",
  },
  jobs: {
    everyWeeks: {
      one: "Alle {count} Woche",
      other: "Alle {count} Wochen",
    },
    everyDays: {
      one: "Alle {count} Tag",
      other: "Alle {count} Tage",
    },
    aphaRegistrationCheck30April: "Prüfung der APHA-Registrierung (30. April)",
    checkYourRegistrationDetailsWithApha:
      "Registrierungsdaten bei der APHA prüfen",
    confirmYourRegistrationDetailsPlantTypes:
      "Bestätige der APHA jedes Jahr bis zum 30. April deine Registrierungsdaten, Pflanzenarten und Gelände.",
    staffPlantHealthTraining1March:
      "Team-Schulung zur Pflanzengesundheit (1. März)",
    reviewStaffPlantHealthTraining:
      "Team-Schulung zur Pflanzengesundheit auffrischen",
    makeSureEveryoneHandlingPlantsKnows:
      "Sorge dafür, dass alle, die mit Pflanzen umgehen, Schädlinge und Krankheiten erkennen und wissen, was bei Verdacht auf ein meldepflichtiges Problem zu tun ist (ein ernster Schädling oder eine ernste Krankheit, die der APHA gemeldet werden muss).",
    pestAndDiseasePlan1March: "Plan für Schädlinge und Krankheiten (1. März)",
    reviewSuspectedPestAndDiseasePlan:
      "Plan für Verdachtsfälle bei Schädlingen und Krankheiten prüfen",
    reviewWhoContactsApha03001000:
      "Prüfe, wer die APHA anruft (0300 1000 313) und wie betroffene Pflanzen isoliert werden, wenn Verdacht auf einen meldepflichtigen Schädling oder eine meldepflichtige Krankheit besteht (also der APHA gemeldet werden muss).",
    jobsCouldntBeLoadedJustNow:
      "Die Aufgaben konnten gerade nicht geladen werden. Bitte versuche es gleich noch einmal.",
    saved: "{title} gespeichert.",
    pleaseGiveTheJobAName:
      "Bitte gib der Aufgabe einen Namen und sag, wie oft sie wiederkommt, von einmal am Tag bis einmal im Jahr.",
    stopItWontComeUpAgain:
      "„{title}“ beenden? Die Aufgabe kommt nicht wieder, aber was schon erledigt wurde, bleibt erfasst.",
    thatJobCouldntBeStoppedJust:
      "Diese Aufgabe konnte gerade nicht beendet werden. Bitte versuche es noch einmal.",
    everyYearOn: "Jedes Jahr am {date}",
    everyWeek: "Jede Woche",
    everyDay: "Jeden Tag",
    job: "Aufgabe",
    ownerOnly: "{title} (nur Inhaber)",
    howOften: "Wie oft",
    where: "Wo",
    anywhere: "Überall",
    nextDue: "Als Nächstes fällig",
    due: "{nextDue} (fällig)",
    lastDone: "Zuletzt erledigt",
    notYet: "Noch nicht",
    change: "{title} ändern",
    jobs: "Aufgaben",
    repeatingJobs: "wiederkehrende Aufgaben",
    jobsThatComeRoundAgainSuch:
      "Aufgaben, die immer wiederkommen, zum Beispiel Gießen, Düngen oder Spritzen. Sie erscheinen unter „Arbeit erfassen“, wenn sie fällig sind, und gewöhnliche Aufgaben können alle abhaken. Aufgaben mit „Nur für den Inhaber“ sieht das Team nicht, und nur Inhaber können sie abhaken. Danach rückt der nächste Termin von selbst weiter.",
    addAJob: "Aufgabe hinzufügen",
    loadingJobs: "Aufgaben werden geladen…",
    placesCouldntBeLoadedJustNow:
      "Die Standorte konnten gerade nicht geladen werden. Bis dahin kannst du für eine Aufgabe keinen Standort wählen.",
    changeTheJob: "Aufgabe ändern",
    quickYearlyRemindersForTheOwner:
      "Schnelle jährliche Erinnerungen für den Inhaber:",
    what: "Was",
    waterHouse1: "Gewächshaus 1 gießen",
    everyFewDaysOrWeeks: "Alle paar Tage oder Wochen",
    everyYearOnADate: "Jedes Jahr an einem Datum",
    day: "Tag",
    month: "Monat",
    n29FebruaryMovesTo28February:
      "Der 29. Februar wird außerhalb von Schaltjahren zum 28. Februar.",
    every: "Alle",
    daysOrWeeks: "Tage oder Wochen",
    days: "Tage",
    weeks: "Wochen",
    onlyForTheOwner: "Nur für den Inhaber",
    staffWontSeeThisJobOn:
      "Das Team sieht diese Aufgabe weder unter „Arbeit erfassen“ noch in Hinweisen, und nur der Inhaber kann sie abhaken.",
    whereOptional: "Wo (freiwillig)",
    pickAValidDayAndMonth:
      "Wähle für diese jährliche Aufgabe einen gültigen Tag und Monat.",
    enterHowOftenThisJobComes:
      "Gib ein, wie oft diese Aufgabe wiederkommt, von 1 bis 365 Tagen.",
    addThisJob: "Diese Aufgabe hinzufügen",
    stop: "{title} beenden",
    stopTheJob: "Aufgabe beenden",
    thereAreNoJobsYet:
      "Es gibt noch keine Aufgaben. Füge hinzu, was du immer wieder tust, zum Beispiel Gießen oder Düngen. Jede Aufgabe erscheint am Tag, an dem sie fällig ist, unter „Arbeit erfassen“.",
    repeatingJobs2: "Wiederkehrende Aufgaben",
    ownerOnly2: "Nur Inhaber",
    nextDue2: "nächstes Mal {nextDue} (fällig)",
    next: "nächstes Mal {nextDue}",
    lastDoneBy: "Zuletzt erledigt {lastDoneOn} von {lastDoneBy}",
    lastDone2: "Zuletzt erledigt {lastDoneOn}",
    jobs2: "Aufgaben",
    dayByPerson: "{day} von {person}",
  },
} as const;
