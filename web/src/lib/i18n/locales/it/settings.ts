export const settings = {
  assistantSettings: {
    usingFree: "Stai usando {model}, che è gratuito. Non legge le foto.",
    usingFreeReadsPhotos:
      "Stai usando {model}, che è gratuito e legge le foto.",
    usingUnder:
      "Stai usando {model}, che costa meno di 0.1¢ a domanda. Non legge le foto.",
    usingUnderReadsPhotos:
      "Stai usando {model}, che costa meno di 0.1¢ a domanda e legge le foto.",
    usingAbout:
      "Stai usando {model}, che costa circa {cents}¢ a domanda. Non legge le foto.",
    usingAboutReadsPhotos:
      "Stai usando {model}, che costa circa {cents}¢ a domanda e legge le foto.",
    thisMonth: "{amount} questo mese",
    thisMonthQuestions: {
      one: "{amount} questo mese, {count} domanda",
      other: "{amount} questo mese, {count} domande",
    },
    theAiAssistantSettingsCouldntBe:
      "Non è stato possibile caricare le impostazioni dell'assistente IA.",
    openroutersListOfModelsCouldntBe:
      "Non è stato possibile ottenere l'elenco dei modelli da OpenRouter. Riprova più tardi.",
    under01AQuestion: "meno di 0.1¢ a domanda",
    aboutAQuestion: "circa {each}¢ a domanda",
    thatKeyDoesntLookRightOpenrouter:
      "Questa chiave non sembra giusta. Le chiavi OpenRouter iniziano con sk-or-.",
    yourAiAssistantSettingsCouldntBe:
      "Non è stato possibile salvare le impostazioni dell'assistente IA. Riprova.",
    theKeyHasBeenTakenAway:
      "La chiave è stata tolta, quindi Chiedi a Hortiplanner resta spento finché non ne aggiungi un'altra.",
    saved: "Salvato.",
    aiAssistant: "Assistente IA",
    askHortiplannerAnswersQuestionsAboutPlants:
      "Chiedi a Hortiplanner risponde a domande sulle piante e sui dati del vivaio, e guarda le foto delle piante, con un modello di IA che scegli su OpenRouter. Paghi a OpenRouter quello che consumi. Hortiplanner non aggiunge nulla.",
    loadingAiAssistantSettings:
      "Caricamento delle impostazioni dell'assistente IA…",
    openrouterKey: "Chiave OpenRouter",
    aKeyIsSaved: "Una chiave è salvata.",
    noKeyHasBeenAddedYet: "Nessuna chiave ancora aggiunta.",
    itHasSpentOfItsLimit: "Ha speso ${spent} del suo limite di ${limit}.",
    itHasSpentWithNoLimit: "Ha speso ${spent}, senza alcun limite.",
    gettingAKey: "Ottenere una chiave",
    signUpAtOpenrouterAndAdd:
      "Iscriviti a OpenRouter e aggiungi un po' di credito.",
    goToOpenrouter: "Vai a OpenRouter",
    createAKeyAndGiveIt:
      "Crea una chiave e dalle il limite mensile che ti va bene.",
    pasteItHereItsKeptEncrypted:
      "Incollala qui. È conservata cifrata e non viene più mostrata.",
    key: "Chiave",
    savedLeaveBlankToKeepIt: "Salvata. Lascia vuoto per tenerla.",
    skOr: "sk-or-…",
    takeTheKeyAway: "Togli la chiave",
    whoCanAsk: "Chi può fare domande",
    staffCanAskTooNotOnly: "Può fare domande anche il personale, non solo tu",
    eachPersonCanAskUpTo:
      "Ogni persona può fare fino a 40 domande all'ora. Il vero tetto di spesa è il limite che imposti per la chiave su openrouter.ai. Di norma l'IA non vede mai i clienti, il denaro o chi ha registrato il lavoro, ma le note vengono inviate così come sono scritte. Hortiplanner ti mostra quanto sono costate le domande di ogni persona, mai che cosa è stato chiesto. Quando qualcuno accede con il proprio account, le sue conversazioni sono conservate solo per quella persona e tu non puoi aprirle. Si trovano nel database e nelle sue copie di backup.",
    allowAskHortiplannerToReadNursery:
      "Permetti a Chiedi a Hortiplanner di leggere finanze e acquisti del vivaio (solo titolare)",
    offByDefaultWhenTurnedOn:
      "Di norma è spento. Se lo accendi, Chiedi a Hortiplanner può rispondere alle tue domande su finanze, acquisti, fatture clienti, costi dei lotti, contatti dei fornitori e passaporti delle piante o spedizioni emessi, quando accedi come titolare dal tuo dispositivo. Il personale e chi accede con un PIN su un dispositivo condiviso non vedono mai questi dati, e l'e-mail, il telefono e l'indirizzo dei clienti non vengono mai inviati.",
    model: "Modello",
    youreUsing: "Stai usando {model}.",
    chooseOneThenPressSaveEvery:
      "Scegline uno, poi premi Salva. Tutti i modelli in elenco sanno cercare informazioni.",
    claudeGeminiGpt: "claude, gemini, gpt…",
    onlyOnesThatReadPhotos: "Solo quelli che leggono le foto",
    readsPhotos: "{item} · legge le foto",
    noModelsMatchThat: "Nessun modello corrisponde.",
    spentByEachPerson: "Spesa per persona",
    inAll: "{inAll} in tutto",
    nobodyHasAskedAnythingYet: "Nessuno ha ancora chiesto nulla.",
    theseAreInUsDollarsBecause:
      "Gli importi sono in dollari USA, perché è così che fattura OpenRouter. Chi può fare domande vede quanto sono costate le proprie.",
  },
  importSpreadsheet: {
    fileHasRows: {
      one: "{file} ha {count} riga. Controlla a che cosa corrisponde ogni colonna.",
      other:
        "{file} ha {count} righe. Controlla a che cosa corrisponde ogni colonna.",
    },
    rowsLeftOut: {
      one: "La riga {rows} viene esclusa.",
      other: "Le righe {rows} vengono escluse.",
    },
    broughtIn: {
      Plants: {
        one: "{count} pianta importata da {file}.",
        other: "{count} piante importate da {file}.",
      },
      Suppliers: {
        one: "{count} fornitore importato da {file}.",
        other: "{count} fornitori importati da {file}.",
      },
      Customers: {
        one: "{count} cliente importato da {file}.",
        other: "{count} clienti importati da {file}.",
      },
    },
    toBringIn: {
      Plants: {
        one: "{count} nuova pianta da importare.",
        other: "{count} nuove piante da importare.",
      },
      Suppliers: {
        one: "{count} nuovo fornitore da importare.",
        other: "{count} nuovi fornitori da importare.",
      },
      Customers: {
        one: "{count} nuovo cliente da importare.",
        other: "{count} nuovi clienti da importare.",
      },
    },
    notYet: {
      Plants: {
        one: "{count} nuova pianta, ma non verrà salvato nulla finché tutte le righe non sono corrette.",
        other:
          "{count} nuove piante, ma non verrà salvato nulla finché tutte le righe non sono corrette.",
      },
      Suppliers: {
        one: "{count} nuovo fornitore, ma non verrà salvato nulla finché tutte le righe non sono corrette.",
        other:
          "{count} nuovi fornitori, ma non verrà salvato nulla finché tutte le righe non sono corrette.",
      },
      Customers: {
        one: "{count} nuovo cliente, ma non verrà salvato nulla finché tutte le righe non sono corrette.",
        other:
          "{count} nuovi clienti, ma non verrà salvato nulla finché tutte le righe non sono corrette.",
      },
    },
    bringIn: {
      Plants: {
        one: "Importa {count} pianta",
        other: "Importa {count} piante",
      },
      Suppliers: {
        one: "Importa {count} fornitore",
        other: "Importa {count} fornitori",
      },
      Customers: {
        one: "Importa {count} cliente",
        other: "Importa {count} clienti",
      },
    },
    plants: "Piante",
    suppliers: "Fornitori",
    customers: "Clienti",
    theSpreadsheetColumnsCouldntBeLoaded:
      "Non è stato possibile caricare le colonne del foglio di calcolo. Riprova tra un momento.",
    thatFileHasNoRowsUnder:
      "Questo file non ha righe sotto le intestazioni. Salva il foglio di calcolo in CSV e riprova.",
    someOfTheseWereAddedBy:
      "Qualcun altro ha appena aggiunto alcune di queste voci. Controllale di nuovo.",
    upTo2000RowsCan: "Si possono importare fino a 2,000 righe alla volta.",
    thoseRowsCouldntBeCheckedPlease:
      "Non è stato possibile controllare queste righe. Riprova.",
    bringInFromASpreadsheet: "Importa da un foglio di calcolo",
    saveTheSpreadsheetAsCsvFirst:
      "Salva prima il foglio di calcolo in CSV (in Excel, Numbers o Google Sheets: Esporta o Scarica, poi CSV). La prima riga deve contenere le intestazioni delle colonne. Quello che è già registrato resta com'è.",
    whatsInIt: "Che cosa contiene?",
    chooseTheSpreadsheetCsv: "Scegli il foglio di calcolo (CSV)",
    optional: "{field} (facoltativo)",
    notInTheSpreadsheet: "Non c'è nel foglio di calcolo",
    column: "Colonna {index}",
    matchMoreColumnsMore: "Abbina altre colonne (ancora {count})",
    chooseTheColumnFor: "Scegli la colonna per: {missing}.",
    areAlreadyRecordedAndWillBe: {
      one: "1 voce è già registrata e resta com'è.",
      other: "{count} voci sono già registrate e restano come sono.",
    },
    row: "Riga {row}:",
    putThemRightInTheSpreadsheet:
      "Correggile nel foglio di calcolo e sceglilo di nuovo, oppure escludi quelle righe.",
    leaveOutThoseRows: "Escludi quelle righe",
    checkTheRows: "Controlla le righe",
  },
  staff: {
    signsInWith: {
      password: "Accede con una password.",
      passkey: "Accede con una passkey.",
      staffLogin: "Accede con l'accesso del personale.",
      passwordOrPasskey: "Accede con una password o una passkey.",
      passwordOrStaffLogin:
        "Accede con una password o l'accesso del personale.",
      passkeyOrStaffLogin: "Accede con una passkey o l'accesso del personale.",
      anyOfThem:
        "Accede con una password, una passkey o l'accesso del personale.",
    },
    theStaffListCouldntBeLoaded:
      "Non è stato possibile caricare l'elenco del personale.",
    nobodySignsInSoEveryDevice:
      "Nessuno fa l'accesso, quindi ogni dispositivo entra direttamente come squadra del vivaio.",
    everyoneSignsInByTappingTheir: "Tutti accedono toccando il proprio nome.",
    eachPersonSignsInTheWay: "Ogni persona accede nel modo che imposti qui.",
    everyoneNeedsAPasswordPasskeyOr:
      "A tutti serve una password, una passkey o l'accesso del personale.",
    theQrCodeCouldntBeDrawn:
      "Non è stato possibile creare il codice QR, quindi condividi o copia il link.",
    yourHortiplannerInvitation: "Il tuo invito a Hortiplanner",
    aPinMustBe4To: "Un PIN deve contenere da 4 a 6 cifre.",
    aPasswordMustBeAtLeast: "La password deve contenere almeno 8 caratteri.",
    theyTapTheirName: "Tocca il proprio nome.",
    theySignInByTappingTheir: "Accede toccando il proprio nome.",
    tappingTheirNameIsTurnedOff:
      "L'accesso toccando il nome è disattivato, quindi imposta una password o un PIN.",
    theySignInWithAShared:
      "Accede solo con un PIN su un dispositivo condiviso.",
    theyCantSignInYet: "Non può ancora accedere.",
    someoneWithThatNameIsAlready: "C'è già qualcuno con quel nome nell'elenco.",
    thatPersonCouldntBeAddedJust:
      "Non è stato possibile aggiungere questa persona. Riprova.",
    hasBeenAdded: "{addedName} è ora nell'elenco.",
    thatInvitationCouldntBeMadeJust:
      "Non è stato possibile creare l'invito. Riprova.",
    theirNewPinHasBeenSaved: "Il nuovo PIN è stato salvato.",
    thatPinCouldntBeSavedJust: "Non è stato possibile salvare il PIN. Riprova.",
    theirPasswordHasBeenSaved: "La password è stata salvata.",
    thatPasswordCouldntBeSavedJust:
      "Non è stato possibile salvare la password. Riprova.",
    thatTuneIsTooBigUse:
      "Questa melodia è troppo grande. Usa un file sotto i 4 MB.",
    thatFileCantBePlayedOn:
      "Questo file non si può riprodurre su un telefono. Usa MP3, M4A o WAV.",
    theTuneCouldntBeSavedPlease:
      "Non è stato possibile salvare la melodia. Riprova.",
    theSignInTuneHasBeen: "La melodia di accesso è stata salvata.",
    thatPictureCouldntBeSavedPlease:
      "Impossibile salvare questa immagine. Usa una fotografia.",
    theirPictureHasBeenSaved: "La foto è stata salvata.",
    theirPictureHasBeenRemoved: "La foto è stata rimossa.",
    thePictureCouldntBeRemovedPlease:
      "Non è stato possibile rimuovere la foto. Riprova.",
    theirSignInTuneHasBeen: "La melodia di accesso è stata rimossa.",
    theTuneCouldntBeRemovedPlease:
      "Non è stato possibile rimuovere la melodia. Riprova.",
    nowSignsInByTappingTheir: "{name} ora accede toccando il proprio nome.",
    thatCouldntBeChangedJustNow:
      "Non è stato possibile fare la modifica. Riprova.",
    willSignInByTappingTheir:
      "{name} accederà toccando il proprio nome, senza password. Chiunque sulla rete del vivaio potrebbe fare lo stesso.",
    isBackOnTheListSend:
      "{name} è di nuovo nell'elenco. Invia un nuovo invito oppure imposta una password o un PIN per dispositivo condiviso, così potrà accedere di nuovo.",
    thatPersonCouldntBeRestoredJust:
      "Non è stato possibile ripristinare questa persona. Riprova.",
    personalDetailsAndAskHortiplannerConversatio:
      "I dati personali e le conversazioni con Hortiplanner di {name} sono stati rimossi. Il nome resta, perché è citato nei registri dei passaporti delle piante britannici.",
    theirPersonalDetailsAndAskHortiplanner:
      "I dati personali e le conversazioni con Hortiplanner sono stati rimossi e il nome è stato sostituito.",
    thosePersonalDetailsCouldntBeRemoved:
      "Non è stato possibile rimuovere questi dati personali. Riprova.",
    removeSAskHortiplannerConversationsAnd:
      "Rimuovere le conversazioni con Hortiplanner e i dati personali di {name}? Poiché è citato nei registri dei passaporti delle piante, il nome resterà per la tracciabilità prevista dalla legge.",
    removeSPersonalDetailsAndAsk:
      'Rimuovere i dati personali e le conversazioni con Hortiplanner di {name}, e sostituire il nome nei lavori passati con "Former staff member"? Non si può annullare.',
    hasLeftTheirPasswordSharedDevice:
      "{name} non lavora più qui? Password, PIN per dispositivo condiviso, passkey, accesso del personale, foto, melodia e token API saranno cancellati e non potrà più accedere.",
    thereMustAlwaysBeAtLeast: "Deve esserci sempre almeno un titolare attivo.",
    youCantRemoveYourOwnAccount: "Non puoi rimuovere il tuo account.",
    thatPersonCouldntBeMarkedAs:
      "Non è stato possibile segnare che questa persona non lavora più qui. Riprova.",
    nowHasOwnerAccess: "{name} ha ora l'accesso da titolare.",
    removedOwnerAccessFrom: "{name} non ha più l'accesso da titolare.",
    giveThisPersonAPasswordPasskey:
      "Prima di dare a questa persona l'accesso da titolare, imposta una password, una passkey o l'accesso del personale.",
    theirOwnerAccessCouldntBeChanged:
      "Non è stato possibile cambiare l'accesso da titolare.",
    theirOwnerAccessCouldntBeChanged2:
      "Non è stato possibile cambiare l'accesso da titolare. Riprova.",
    staff: "Personale",
    addAPerson: "Aggiungi una persona",
    loadingStaff: "Caricamento del personale…",
    youCanChangeThisForThe:
      "{level} Puoi cambiarlo per tutto il vivaio in Accesso.",
    goToSigningIn: "Vai ad Accesso",
    name: "Nome",
    howTheySignIn: "Come accede",
    justTapTheirName: "Tocca solo il proprio nome",
    aPasswordYouGiveThem: "Una password che scegli tu",
    sendThemAnInvitation: "Manda un invito",
    addAndInviteThem: "Aggiungi e invita",
    passwordAtLeast8Characters: "Password (almeno 8 caratteri)",
    pinForASharedPhoneOr:
      "PIN per un telefono o tablet condiviso (da 4 a 6 cifre, facoltativo)",
    addThisPerson: "Aggiungi questa persona",
    letThemScanThisWithTheir:
      "Fai scansionare questo codice con il telefono, o manda il link. Vale una volta sola, per 7 giorni.",
    qrCodeOfTheInvitationLink: "Codice QR del link di invito",
    share: "Condividi",
    copied: "Copiato",
    copyLink: "Copia link",
    owner: "Titolare",
    newPin: "Nuovo PIN",
    savePin: "Salva PIN",
    newPasswordAtLeastCharacters: "Nuova password (almeno {value} caratteri)",
    savePassword: "Salva password",
    picture: "Foto",
    itsShownBesideTheirNameWhen:
      "Compare accanto al nome all'accesso, sui dispositivi condivisi e qui. Ognuno può cambiare la propria in Il mio account.",
    changeThePicture: "Cambia la foto",
    chooseAPicture: "Scegli una foto",
    removeThePicture: "Rimuovi la foto",
    signInTune: "Melodia di accesso",
    itPlaysOnSDeviceEach:
      "Suona sul dispositivo di {name} a ogni accesso, e lì si può spegnere. Può essere un file MP3, M4A o WAV fino a 4 MB.",
    changeTheTune: "Cambia la melodia",
    chooseATune: "Scegli una melodia",
    savingTheTune: "Salvataggio della melodia…",
    playIt: "Ascolta",
    removeTheTune: "Rimuovi la melodia",
    invitationFor: "Invito per {name}",
    inviteByPhone: "Invita tramite telefono",
    setPassword: "Imposta password",
    signInByNameOnly: "Accesso solo con il nome",
    pictureAndTune: "Foto e melodia",
    aTuneIsSet: ", melodia impostata",
    markAsLeft: "Segna che non lavora più qui",
    makeOwner: "Rendi titolare",
    removeOwnerAccess: "Togli l'accesso da titolare",
    removeOwnerAccessFromTheyWill:
      "Togliere a {name} l'accesso da titolare? Potrà ancora registrare il lavoro quotidiano, ma non vedrà più finanze e impostazioni né potrà modificare gli elenchi.",
    makeAnOwnerTheyWillBe:
      "Dare a {name} l'accesso da titolare? Potrà gestire spazi, piante, finanze, fatture, personale e impostazioni.",
    confirmRemoval: "Conferma la rimozione",
    confirmMakeOwner: "Conferma titolare",
    peopleWhoHaveLeft: "Chi non lavora più qui",
    welcomeBack: "Rimetti in elenco",
    removePersonalDetails: "Rimuovi i dati personali",
    personalDetailsRemoved: "Dati personali rimossi.",
    personalDetailsRemovedTheirNameIs:
      "Dati personali rimossi. Il nome resta perché è citato nei registri dei passaporti delle piante.",
  },
  printing: {
    inASentence: {
      PlantLabel: "etichette pianta",
      ContainerLabel: "etichette vassoio",
      BenchCard: "cartellini da bancale",
      PlantPassport: "passaporti delle piante",
      PackagePassport: "passaporti del collo",
      PlaceLabel: "etichette spazio",
      Invoice: "fatture clienti",
    },
    zplZebraCitizenAndPrintersThat:
      "ZPL: Zebra, Citizen e stampanti compatibili",
    tsplTscAndPrintersThatCopy: "TSPL: TSC e stampanti compatibili",
    plantLabels: "Etichette pianta",
    plant: "Pianta",
    trayLabels: "Etichette vassoio",
    tray: "Vassoio",
    benchCards: "Cartellini da bancale",
    benchCard: "Cartellino da bancale",
    plantPassports: "Passaporti delle piante",
    passport: "Passaporto",
    packagePassports: "Passaporti del collo",
    packagePassport: "Passaporto del collo",
    placeLabels: "Etichette spazio",
    place: "Spazio",
    selfAdhesiveSticker: "Etichetta adesiva",
    stickInSoilTag: "Cartellino da infilare nel terriccio",
    loopLockTieTag: "Etichetta ad anello",
    benchCardOrTag: "Cartellino o etichetta da bancale",
    gapOrNotchBetweenLabels: "Spazio o tacca tra le etichette",
    blackMarkOnTheBacking: "Segno nero sul supporto",
    continuousRollNoGaps: "Rotolo continuo (senza spazi)",
    thermalTransferResinRibbon: "Trasferimento termico (nastro in resina)",
    directThermalNoRibbonIndoor: "Termica diretta (senza nastro, per interni)",
    zebraZt230203DpiEthernet: "Zebra ZT230 (203 dpi, Ethernet)",
    industrialMetalPrinterTakes76Mm:
      "Stampante industriale in metallo. Accetta anime da 76 mm, nastri in resina da 450 m e cartellini rigidi da infilare.",
    zebraZt230: "Zebra ZT230",
    zebraZt230Zt410300DpiEthernet: "Zebra ZT230 / ZT410 (300 dpi, Ethernet)",
    highResolutionIndustrialZebraForFine:
      "Zebra industriale ad alta risoluzione per testo piccolo, codici QR fitti e rotoli grandi.",
    zebraZt300Dpi: "Zebra ZT (300 dpi)",
    zebraGx430tZd421t300Dpi: "Zebra GX430t / ZD421t (300 dpi)",
    compactDesktopZebraForPotStickers:
      "Zebra compatta da tavolo per adesivi da vaso e passaporti delle piante.",
    pottingBenchZebra: "Zebra del banco di invasatura",
    tscTe310Ttp345300Dpi: "TSC TE310 / TTP-345 (300 dpi, TSPL)",
    aDesktopPrinterThatTakes300:
      "Stampante da tavolo che accetta nastri in resina da 300 m e usa TSPL.",
    tscLabelPrinter: "Stampante di etichette TSC",
    citizenClS631300DpiZpl: "Citizen CL-S631 (300 dpi, ZPL)",
    aMetalPrinterThatTakes360:
      "Stampante in metallo che accetta nastri da 360 m e cartellini spessi da infilare. Parla il linguaggio di Zebra (ZPL).",
    citizenClS631: "Citizen CL-S631",
    usbPrinterViaRaspberryPiP910nd:
      "Stampante USB tramite Raspberry Pi (p910nd)",
    connectsAUsbLabelPrinterThrough:
      "Collega una stampante di etichette USB tramite un Raspberry Pi sulla porta 9100, 9101 o 9102.",
    benchPrinterPi: "Stampante da banco (Pi)",
    otherNetworkLabelPrinter: "Altra stampante di etichette in rete",
    chooseTheLanguageResolutionAndPort:
      "Scegli tu linguaggio, risoluzione e porta.",
    n200MicronPvcSoilTags76:
      "Cartellini da infilare in PVC da 200 micron, anima da 76 mm, punta di 25 mm lasciata libera",
    bluepoint9825MmStickIn: "Cartellini da infilare Bluepoint 98 × 25 mm",
    n110Mm300MFullResin: "110 mm × 300 m in resina pura (avvolgimento esterno)",
    leavesThePointed25MmSoil:
      "Lascia vuota la punta di 25 mm, così nome e prezzo restano sopra il terriccio.",
    polyTacWetWaterproofPotTray:
      "Adesivi impermeabili Poly-Tac Wet per vasi e vassoi, anima da 45 mm",
    bluepoint5134MmPotStickers: "Adesivi da vaso Bluepoint 51 × 34 mm",
    waterproofGlossSyntheticLabelsMadeTo:
      "Etichette sintetiche lucide e impermeabili, fatte per aderire ai vasi umidi.",
    standardWaterproofPolypropylenePotTrayAnd:
      "Rotolo standard impermeabile in polipropilene per vasi, vassoi e passaporti",
    n5025MmPolypropyleneLabels: "Etichette in polipropilene 50 × 25 mm",
    fullResinRibbonOutsideWound: "Nastro in resina pura (avvolgimento esterno)",
    wideWaterproofSyntheticStickersForBench:
      "Adesivi sintetici larghi e impermeabili per cartellini da bancale e colli",
    n100149MmBenchPackageLabels: "Etichette per bancali e colli 100 × 149 mm",
    slim19MmPvcStickIn:
      "Cartellini sottili da infilare in PVC da 19 mm, punta di 25 mm lasciata libera",
    n10019MmSlimStickIn: "Cartellini sottili da infilare 100 × 19 mm",
    mm: "{widthMm} × {heightMm} mm",
    checkThatTheNameAndPrice:
      "Controlla che nome e prezzo siano nitidi, poi strofina l'inchiostro con il pollice bagnato.",
    scanTheSquareCodeWithA:
      "Scansiona il codice quadrato con un telefono o un lettore USB per controllare che si legga.",
    checkThatThePricesAndCare:
      "Controlla che prezzi e note di cura si leggano a un passo di distanza.",
    checkThatEveryPartFromA:
      "Controlla che tutte le parti, da A a D, siano chiare e complete.",
    checkThatEveryPlantIsListed:
      "Controlla che ogni pianta sia elencata con i propri dati del passaporto.",
    scanTheSquareCodeFromAs:
      "Scansiona il codice quadrato dalla distanza massima a cui verrà usato.",
    thisKindIsMadeForA:
      "Questo tipo è pensato per un rotolo più largo, come 100 × 149 mm, quindi qui potrebbe essere troppo piccolo da leggere.",
    aPlaceLabelIsEasierTo:
      "Un'etichetta spazio si scansiona meglio su un rotolo più largo, come 100 × 149 mm.",
    itsSwitchedOnAndAnsweringIt:
      "È accesa e risponde. Non può dire nulla a Hortiplanner su etichette e nastro, quindi controllali tu.",
    itHasRunOutOfLabels: "Ha finito le etichette.",
    itHasRunOutOfRibbon: "Ha finito il nastro.",
    itsPrintHeadIsOpen: "La testina di stampa è aperta.",
    itsPaused: "È in pausa.",
    itsPrintHeadIsTooHot: "La testina di stampa è troppo calda.",
    itsPrintHeadIsTooCold: "La testina di stampa è troppo fredda.",
    itsMemoryIsFull: "La memoria è piena.",
    labelsAreWaitingToPrint: {
      one: "1 etichetta è in attesa di stampa.",
      other: "{count} etichette sono in attesa di stampa.",
    },
    itsReadyToPrintWithLabels:
      "È pronta per stampare, con etichette e nastro inseriti.",
    itsReadyToPrintWithLabels2:
      "È pronta per stampare, con le etichette inserite.",
    prints: "Stampa {here}.",
    noLabelsAreSentToThis:
      "Nessuna etichetta viene ancora inviata a questa stampante.",
    printingHasntBeenMoved: "La stampa non è stata spostata.",
    printingIsMovedMmRight: "La stampa è spostata di {x} mm a destra.",
    printingIsMovedMmLeft: "La stampa è spostata di {x} mm a sinistra.",
    printingIsMovedMmDown: "La stampa è spostata di {y} mm in basso.",
    printingIsMovedMmUp: "La stampa è spostata di {y} mm in alto.",
    printingIsMovedMmRightAnd:
      "La stampa è spostata di {x} mm a destra e {y} mm in basso.",
    printingIsMovedMmRightAnd2:
      "La stampa è spostata di {x} mm a destra e {y} mm in alto.",
    printingIsMovedMmLeftAnd:
      "La stampa è spostata di {x} mm a sinistra e {y} mm in basso.",
    printingIsMovedMmLeftAnd2:
      "La stampa è spostata di {x} mm a sinistra e {y} mm in alto.",
    mmTipSafeZone: "Punta libera di {deadZone} mm",
    mmSafeMargin: "Margine libero di {deadZone} mm",
    otherRollLoaded:
      "{printer} ha caricato {roll} ({rollWidth} × {rollHeight} mm), ma questa etichetta misura {width} × {height} mm. Cambia il rotolo in Impostazioni > Stampanti > Regola e prova, oppure apri il PDF.",
    tipKeptClear:
      "{printer} ha caricato {roll} ({edge} mm liberi). Hortiplanner terrà vuota quella punta automaticamente. Puoi scegliere questo rotolo in Impostazioni > Etichette per vedere la punta vuota nell'anteprima.",
  },
  clearRecords: {
    typedWords: "cancella tutto",
    clearEveryRecordThisCantBe:
      "Cancellare tutti i dati? Non si può annullare, se non ripristinando un backup.",
    theRecordsCouldntBeCleared: "Non è stato possibile cancellare i dati.",
    startAfresh: "Ricomincia da capo",
    thisClearsEveryPlantBatchTray:
      "Questo cancella tutte le piante, i lotti, i vassoi, gli spazi, le misure dei vasi, i fornitori, gli acquisti, gli incassi, i passaporti delle piante, i clienti e le fatture, compresi i dati di esempio.",
    itKeepsEveryonesSignInStaff:
      "Restano gli accessi di tutti, il personale, i dispositivi condivisi, i dati del vivaio, il logo e i modelli di etichetta. I registri dei passaporti delle piante vanno di solito conservati tre anni, quindi fallo solo prima di inserire dati veri.",
    typeToConfirm: "Scrivi {words} per confermare",
    clearAllRecords: "Cancella tutti i dati",
  },
  labels: {
    plantName: "Nome della pianta",
    latinName: "Nome latino",
    careNotesSunWaterHardiness:
      "Note di cura (sole, acqua, resistenza al freddo)",
    price: "Prezzo",
    nurseryName: "Nome del vivaio",
    plantLabel: "Etichetta pianta",
    sticksOnThePotOrPokes:
      "Si attacca al vaso o si infila nel terriccio, così i clienti leggono nome e prezzo.",
    bluepointPotSticker: "Adesivo da vaso Bluepoint",
    bluepointStickInTag: "Cartellino da infilare Bluepoint",
    careSunWaterHardiness: "Cura (sole, acqua, resistenza al freddo)",
    logo: "Logo",
    benchCard: "Cartellino da bancale",
    standsOnTheSalesBenchTo:
      "Sta sul banco di vendita e si legge a un passo di distanza: mostra come coltivare la pianta e il prezzo di ogni vaso.",
    bluepointWideSticker: "Adesivo largo Bluepoint",
    prices: "Prezzi",
    trayLabel: "Etichetta vassoio",
    goesOnATrayOrPot:
      "Va su un vassoio o gruppo di vasi, così il personale la scansiona quando registra il lavoro.",
    placeLabel: "Etichetta spazio",
    goesOnABenchTunnelOr:
      "Va su un bancale, un tunnel o un'aiuola, così il personale la scansiona quando sposta i vassoi.",
    plantPassport: "Passaporto delle piante",
    theSingleBatchUkPlantPassport:
      "Il UK Plant Passport di un solo lotto emesso dal vivaio. Le parti da A a E stanno in un riquadro proprio.",
    theUkPlantPassportLayoutIs:
      "L'aspetto del UK Plant Passport è fissato dalle regole APHA, così le parti da A a E restano chiare e separate dal testo pubblicitario.",
    printsOnAConsignmentBoxOr:
      "Si stampa sulla scatola o sul carrello di una spedizione come UK Plant Passport a più righe.",
    thePackagePassportLayoutIsFixed:
      "L'aspetto del passaporto del collo è fissato dalle regole APHA. Se un collo richiede più pagine, Hortiplanner apre il PDF completo, così non manca nulla.",
    small: "Piccolo",
    medium: "Medio",
    large: "Grande",
    mm: "{width} × {height} mm",
    widthAndHeightMustEachBe:
      "Larghezza e altezza devono essere entrambe tra {smallestSize} e {largestSize} mm.",
    theBlankEdgesMustLeaveAt:
      "I bordi vuoti devono lasciare almeno {smallestPrintable} × {smallestPrintable} mm per la stampa.",
    most4InchLabelPrintersPrint:
      "La maggior parte delle stampanti di etichette da 4 pollici stampa al massimo {widestPrint} mm in larghezza, quindi i bordi di un'etichetta di {width} mm verrebbero tagliati.",
    mmOnTheLeft: "{left} mm a sinistra",
    mmOnTheRight: "{right} mm a destra",
    mmAtTheTop: "{top} mm in alto",
    mmAtTheBottom: "{bottom} mm in basso",
    leftBlank: "Lasciato vuoto: {blank}.",
    noEdgesAreLeftBlank: "Nessun bordo è lasciato vuoto.",
    mmIsTightForLinesLong:
      "{printableWidthMm} × {printableHeightMm} mm sono pochi per {enabledCount} righe. I nomi lunghi si riducono per starci, oppure puoi nascondere un campo o scegliere il testo Piccolo per una stampa più marcata.",
    mmLeavesPlentyOfRoomFor: {
      one: "{printableWidthMm} × {printableHeightMm} mm lasciano molto spazio per {count} riga.",
      other:
        "{printableWidthMm} × {printableHeightMm} mm lasciano molto spazio per {count} righe.",
    },
    labelStylesCouldntBeLoadedJust:
      "Non è stato possibile caricare i tipi di etichetta. Riprova tra un momento.",
    theSampleLabelCouldntBeDrawn:
      "Non è stato possibile creare l'etichetta di prova. Riprova tra un momento.",
    theSampleLabelCouldntBeDrawn2:
      "Non è stato possibile creare l'etichetta di prova. Controlla la connessione e riprova.",
    yourLayoutIsSavedNewLabels:
      "Il modello è salvato: {about}. Le nuove etichette lo usano da ora.",
    pleaseCheckTheSizeItCan:
      "Controlla la misura. Ogni lato può andare da {smallestSize} a {largestSize} mm, con almeno 15 × 15 mm per la stampa.",
    sampleSentTo: "Prova inviata a {name}: {about}.",
    thatDidntPrint: "Non è stato stampato.",
    couldNotReachTheServerTo:
      "Non è stato possibile raggiungere il server per la prova di stampa. Controlla la connessione e riprova.",
    labels: "Etichette",
    chooseTheSizeOfEachKind:
      "Scegli la misura di ogni tipo di etichetta e che cosa contiene. Tutte le etichette stampate dopo il salvataggio useranno la modifica.",
    goToPrinters: "Vai a Stampanti",
    loadingLabelSettings: "Caricamento delle impostazioni delle etichette…",
    labelRollsOrPrintersCouldntBe:
      "Non è stato possibile caricare rotoli o stampanti, quindi quelli salvati potrebbero non comparire.",
    whichLabel: "Quale etichetta",
    labelRoll: "Rotolo di etichette",
    noRollChooseASizeInstead: "Nessun rotolo, scegli una misura",
    theSizeComesFromTheRoll:
      "La misura viene dal rotolo, quindi questa etichetta è {size}.",
    labelSize: "Misura dell'etichetta",
    suggested: "{preset} ({note}, consigliata)",
    suggested2: "{preset} (consigliata)",
    anotherSize: "Altra misura…",
    widthMm: "Larghezza (mm)",
    heightMm: "Altezza (mm)",
    measureOneLabelNotTheBacking:
      "Misura un'etichetta, non la carta di supporto. La larghezza si prende di traverso al rotolo.",
    margins: "Margini",
    leaveThePointedEndOfA:
      "Lascia vuota la punta di un cartellino da infilare, così non si stampa nulla sulla parte che va nel terriccio. In millimetri.",
    left: "Sinistra",
    right: "Destra",
    top: "In alto",
    bottom: "In basso",
    textSize: "Dimensione del testo",
    aLongNameShrinksAutomaticallySo:
      "Un nome lungo si riduce automaticamente, così non viene mai tagliato.",
    additionalItems: "Altri elementi",
    show: "Mostra",
    addALogoUnderNurseryDetails:
      "Aggiungi un logo in Dati del vivaio perché compaia sull'etichetta.",
    goToNurseryDetails: "Vai a Dati del vivaio",
    fillInTheNurserysNameUnder:
      "Inserisci il nome del vivaio in Dati del vivaio perché compaia sull'etichetta.",
    save: "Salva {about}",
    thisIsntSavedYetSoLabels:
      "Non è ancora salvato, quindi le etichette si stampano come prima finché non salvi.",
    sending: "Invio…",
    saveAndTestOn: "Salva e prova su {name}",
    testOn: "Prova su {name}",
    openTestPdf: "Apri PDF di prova",
  },
  features: {
    sensorsAndClimate: "Sensori e clima",
    itsOnTurningItOffHides:
      "È attivo. Disattivandolo si nascondono Clima in Spazi e Sensori in Impostazioni.",
    itsOffTurningItOnBrings:
      "È disattivato. Attivandolo tornano Clima in Spazi e Sensori in Impostazioni.",
    whileItsOffReadingsThatSensors:
      "Finché è disattivato, le letture inviate dai sensori vengono rifiutate.",
    placesMap: "Mappa degli spazi",
    itsOnTurningItOffHides2:
      "È attiva. Disattivandola si nascondono il passaggio della mappa quando aggiungi uno spazio, la mappa sulla pagina di ogni spazio e Mappa in Impostazioni con le immagini satellitari.",
    itsOffTurningItOnBrings2:
      "È disattivata. Attivandola tornano il passaggio della mappa quando aggiungi uno spazio, la mappa sulla pagina di ogni spazio e Mappa in Impostazioni con le immagini satellitari.",
    plantPassports: "Passaporti delle piante britannici",
    itsOnTurningItOffHides3:
      "È attivo. Disattivandolo si nascondono i passaporti sui vassoi, la loro emissione, i passaporti ricevuti, Passaporti delle piante nella barra laterale, il controllo fitosanitario e le spedizioni in + Nuovo, i controlli Xylella, i numeri di passaporto dei fornitori e il promemoria per il rinnovo dell'autorizzazione.",
    itsOffTurningItOnBrings3:
      "È disattivato. Attivandolo tornano i passaporti sui vassoi, la loro emissione, i passaporti ricevuti, Passaporti delle piante nella barra laterale, il controllo fitosanitario e le spedizioni in + Nuovo, i controlli Xylella, i numeri di passaporto dei fornitori e il promemoria per il rinnovo dell'autorizzazione.",
    motherPlants: "Piante madri",
    itsOnTurningItOffHides4:
      "È attivo. Disattivandolo si nascondono Piante madri in Piante e la scelta della pianta madre per le talee in Nuovo lotto.",
    itsOffTurningItOnBrings4:
      "È disattivato. Attivandolo tornano Piante madri in Piante e la scelta della pianta madre per le talee in Nuovo lotto.",
    mothersAlreadyRecordedStillShowOn:
      "Le piante madri già registrate restano visibili nei loro lotti.",
    jobs: "Attività",
    itsOnTurningItOffHides5:
      "È attivo. Disattivandolo si nascondono le attività da fare in Registra lavoro, l'elenco di tutte le attività e l'avviso per quelle in ritardo.",
    itsOffTurningItOnBrings5:
      "È disattivato. Attivandolo tornano le attività da fare in Registra lavoro, l'elenco di tutte le attività e l'avviso per quelle in ritardo.",
    tradeInvoices: "Fatture clienti",
    itsOnTurningItOffHides6:
      "È attivo. Disattivandolo si nascondono Fatture clienti in Vendite, l'avviso per le fatture scadute e le piante fatturate in Spedizioni.",
    itsOffTurningItOnBrings6:
      "È disattivato. Attivandolo tornano Fatture clienti in Vendite, l'avviso per le fatture scadute e le piante fatturate in Spedizioni.",
    supplierInvoices: "Fatture fornitori",
    itsOnTurningItOffHides7:
      "È attivo. Disattivandolo si nascondono Fatture fornitori in Acquisti e quanto è dovuto ai fornitori.",
    itsOffTurningItOnBrings7:
      "È disattivato. Attivandolo tornano Fatture fornitori in Acquisti e quanto è dovuto ai fornitori.",
    batchPhotos: "Foto dei lotti",
    itsOnTurningItOffHides8:
      "È attivo. Disattivandolo si nasconde la striscia di foto sui vassoi, in Modifica lotto e nel rapporto di tracciamento.",
    itsOffTurningItOnBrings8:
      "È disattivato. Attivandolo torna la striscia di foto sui vassoi, in Modifica lotto e nel rapporto di tracciamento.",
    askHortiplannerAi: "Chiedi a Hortiplanner (IA)",
    itsOnTurningItOffHides9:
      "È attivo. Disattivandolo si nascondono Chiedi a Hortiplanner ovunque e Assistente IA in Impostazioni.",
    itsOffTurningItOnBrings9:
      "È disattivato. Attivandolo tornano Chiedi a Hortiplanner ovunque e Assistente IA in Impostazioni.",
    itAlsoNeedsAnOpenrouterKey:
      "Lì serve anche una chiave OpenRouter prima che qualcuno possa fare domande.",
    costs: "Costi",
    itsOnTurningItOffHides10:
      "È attivo. Disattivandolo si nascondono Costi e incassi su ogni vassoio, la domanda su quanto sono costati i semi o le piante di un lotto sul vassoio e in Nuovo lotto, Costi da inserire, quanto sono costate e hanno reso le piante in Dati e rese, il costo di invasatura in Deposito semi, Misure dei vasi e l'avviso per i lotti senza costo.",
    itsOffTurningItOnBrings10:
      "È disattivato. Attivandolo tornano Costi e incassi su ogni vassoio, la domanda su quanto sono costati i semi o le piante di un lotto sul vassoio e in Nuovo lotto, Costi da inserire, quanto sono costate e hanno reso le piante in Dati e rese, il costo di invasatura in Deposito semi, Misure dei vasi e l'avviso per i lotti senza costo.",
    whileItsOffACostAlready:
      "Finché è disattivato, un costo già in attesa su un telefono viene comunque salvato quando è inviato.",
    salesFromTrays: "Vendite dai vassoi",
    itsOnTurningItOffHides11:
      "È attivo. Disattivandolo si nasconde Venduto sui vassoi.",
    itsOffTurningItOnBrings11:
      "È disattivato. Attivandolo torna Venduto sui vassoi.",
    salesAlreadyRecordedStillShowIn:
      "Le vendite già registrate restano nella cronologia di ogni vassoio e nel rapporto di tracciamento, e una vendita in attesa su un telefono viene comunque salvata quando è inviata.",
    sharedDevices: "Dispositivi condivisi",
    itsOnTurningItOffHides12:
      "È attivo. Disattivandolo si nascondono Dispositivi condivisi in Impostazioni e i PIN per dispositivo condiviso in Il mio account e Personale.",
    itsOffTurningItOnBrings12:
      "È disattivato. Attivandolo tornano Dispositivi condivisi in Impostazioni e i PIN per dispositivo condiviso in Il mio account e Personale.",
    whileItsOffADeviceAlready:
      "Finché è disattivato, un dispositivo già impostato come condiviso mostra l'accesso normale.",
    thatCouldntBeChangedPleaseTry:
      "Non è stato possibile fare la modifica. Riprova.",
    features: "Funzioni",
    turnOffWhatTheNurseryDoesnt:
      "Disattiva quello che il vivaio non usa, così nessuno lo vede. Resta nascosto ovunque e per tutti finché non lo riattivi. Nulla di ciò che è registrato va perso.",
    theseRulesAreForNurseries:
      "Queste regole valgono per i vivai in Inghilterra e Galles. I tuoi registri dei trattamenti si conservano sempre. Finché questo è disattivato, si trovano in Elenco trattamenti, sotto Piante.",
    passportsHeldByPlantHealthHold:
      "Non si possono disattivare i passaporti finché ci sono piante in blocco fitosanitario. Apri il Registro fitosanitario per vedere quali sono. Quando il blocco sarà finito, potrai disattivarli.",
  },
  about: {
    bsd2Clause: "BSD a 2 clausole",
  },
  apiAccess: {
    yourApiTokensCouldNotBe: "Non è stato possibile caricare i tuoi token API.",
    yourBrowserCouldNotCopyThat:
      "Il browser non è riuscito a copiare automaticamente. Seleziona il testo e copialo.",
    pleaseGiveThisTokenAName:
      "Dai un nome a questo token, così ricordi che cosa lo usa.",
    thatTokenCouldNotBeCreated:
      "Non è stato possibile creare il token. Scegli un nome più corto e riprova.",
    thatTokenCouldNotBeCreated2:
      "Non è stato possibile creare il token. Riprova.",
    revokeAnythingUsingThisTokenWill:
      'Revocare "{name}"? Tutto ciò che usa questo token perderà subito l\'accesso.',
    thatTokenCouldNotBeRevoked:
      "Non è stato possibile revocare il token. Riprova.",
    hasBeenRevokedAndCanNo: '"{name}" è stato revocato e non si può più usare.',
    apiAccess: "Accesso API",
    apiTokensLetAiAgentsAnd:
      "I token API permettono ad agenti IA e script di collegarsi a Hortiplanner tramite l'endpoint MCP integrato o l'API REST, con il tuo account da titolare. Ogni modifica resta nella cronologia del vivaio, e i token non possono mai accedere a credenziali, personale, impostazioni del vivaio, chiavi di IA, sensori o mappe, dispositivi condivisi o altri token. Qualsiasi token può leggere clienti, fatture clienti, fatture fornitori, importi ed esportazioni, quindi affidalo solo a strumenti sicuri.",
    mcpEndpoint: "Endpoint MCP",
    authorizationBearer: "Authorization: Bearer",
    pointYourAiClientAtThis:
      "Imposta questo indirizzo Streamable HTTP nel tuo client IA e invia il token in un'intestazione {authorizationBearer}.",
    copiedMcpAddress: "Indirizzo MCP copiato",
    copyMcpAddress: "Copia indirizzo MCP",
    yourNewTokenFor: "Il tuo nuovo token per {name}",
    copyThisTokenNowBecauseIt:
      "Copia ora questo token, perché non sarà più mostrato quando chiudi questo riquadro o lasci la pagina. Conservalo al sicuro come una password.",
    copiedToken: "Token copiato",
    copyToken: "Copia token",
    iHaveSavedIt: "L'ho salvato",
    loadingApiTokens: "Caricamento dei token API…",
    createAToken: "Crea un token",
    name: "Nome",
    aiAgent: "Agente IA",
    accessLevel: "Livello di accesso",
    readOnly: "Sola lettura",
    readAndWrite: "Lettura e scrittura",
    aReadOnlyTokenCannotChange:
      "Un token di sola lettura non può cambiare nulla, ma può leggere tutti i dati del vivaio con il tuo account da titolare tramite MCP e i percorsi GET dell'API REST, compresi clienti, fatture clienti, fatture fornitori, importi ed esportazione completa.",
    aReadAndWriteTokenCan:
      "Un token di lettura e scrittura può leggere tutti i dati del vivaio (compresi clienti, fatture clienti, fatture fornitori, importi ed esportazione completa), completare fornitori, loghi, piante, bustine di semi e collegamenti ai fornitori tramite MCP, e modificare i dati tramite l'API REST del titolare.",
    createApiToken: "Crea token API",
    activeTokens: "Token attivi",
    youHaveNoActiveApiTokens:
      "Non hai ancora token API attivi. Creane uno con il modulo quando vuoi collegare un agente IA o uno script.",
    thisTokenStartsWith: "Questo token inizia con {text}.",
    youCreatedItAndItWas: "L'hai creato {createdAt}, ultimo uso {lastUsedAt}.",
    youCreatedItAndItHas:
      "L'hai creato {createdAt} e non è ancora stato usato.",
    revokeToken: "Revoca token",
    revokedTokens: "Token revocati",
    revoked: "Revocato",
    thisTokenStartedWith: "Questo token iniziava con {text}.",
    itHadReadAndWriteAccess:
      "Aveva accesso in lettura e scrittura, creato {createdAt} e revocato {revokedAt}.",
    itHadReadOnlyAccessWas:
      "Aveva accesso in sola lettura, creato {createdAt} e revocato {revokedAt}.",
  },
  confirmSignIn: {
    pleaseEnterYourPassword: "Inserisci la tua password.",
    tooManyWrongTriesWait15:
      "Troppi tentativi sbagliati. Aspetta 15 minuti prima di riprovare.",
    thatPasswordIsntRightPleaseTry: "La password non è giusta. Riprova.",
    youSignedInByTappingYour:
      "L'accesso è avvenuto toccando il tuo nome o su un dispositivo condiviso, quindi questa sessione non può confermare una password. Esci e accedi con la tua password o passkey.",
    thisAccountDoesntHaveAPassword:
      "Questo account non ha una password. Esci e accedi di nuovo con la tua passkey o con l'accesso esterno.",
    thisSessionCantConfirmYourPassword:
      "Questa sessione non può confermare la tua password. Esci e accedi di nuovo.",
    weCouldntConfirmYourPasswordJust:
      "Non è stato possibile confermare la tua password. Riprova.",
    youSignedInByTappingYour2:
      "L'accesso è avvenuto toccando il tuo nome o su un dispositivo condiviso, quindi da questa sessione non si possono cambiare password, accessi del personale e impostazioni delicate. Esci e accedi con la tua password o passkey.",
    itsMoreThanTenMinutesSince:
      "Sono passati più di dieci minuti dall'accesso, quindi dobbiamo verificare che sia tu. Inserisci la password per continuare.",
    yourPassword: "La tua password",
    checking: "Controllo in corso…",
    confirmAndCarryOn: "Conferma e continua",
    itsMoreThanTenMinutesSince2:
      "Sono passati più di dieci minuti dall'accesso, quindi dobbiamo verificare che sia tu. Esci, accedi di nuovo e poi riprova.",
  },
  dataAndBackups: {
    backupDetailsCouldntBeLoadedJust:
      "Non è stato possibile caricare i dati dei backup. Riprova tra un momento.",
    theExampleDataCouldntBeLoaded:
      "Non è stato possibile caricare i dati di esempio.",
    theExampleDataHasBeenLoaded:
      "I dati di esempio sono stati caricati. Dai un'occhiata, ora c'è qualcosa in ogni schermata.",
    dataAndBackups: "Dati e backup",
    checkingBackupsAndData: "Controllo di backup e dati…",
    backups: "Backup",
    checking: "Controllo in corso…",
    hortiplannerHasntHeardFromItsBackups:
      "Hortiplanner non ha ancora notizie dai suoi backup.",
    onANewServerThatsExpected:
      "Su un server nuovo è normale finché non viene fatto il primo backup orario. Se continua, chiedi a chi si occupa del server.",
    backupsAreRunning: "I backup funzionano.",
    backupsMayHaveStoppedRecordsArent:
      "I backup potrebbero essersi fermati. I dati non sono protetti finché non si risolve, quindi avvisa chi si occupa del server.",
    lastBackup: "Ultimo backup",
    none: "Nessuno",
    lastCopiedAway: "Ultima copia esterna",
    theServerBacksHortiplannerUpAnd:
      "Il server fa il backup di Hortiplanner e lo copia su un altro computer. Se uno dei due è in ritardo di oltre un paio d'ore, la schermata iniziale lo segnala.",
    takeEverythingOut: "Porta via tutto",
    thisDownloadsEveryRecordAtOnce:
      "Scarica tutte le registrazioni in una volta, con un foglio di calcolo ciascuno per piante, lotti, vassoi, tutto il lavoro svolto, fatture fornitori, fatture clienti, passaporti, spedizioni e altro. Le foto restano nei backup.",
    downloadEverything: "Scarica tutto",
    exampleData: "Dati di esempio",
    thisAddsMadeUpPlantsBatches:
      "Aggiunge piante, lotti, spazi, fornitori, acquisti e fatture inventati, così vedi ogni schermata compilata prima di inserire i dati veri.",
    loadExampleData: "Carica dati di esempio",
    hortiplannerAlreadyHasPlantsOrBatches:
      'In Hortiplanner ci sono già piante o lotti, quindi non si possono aggiungere dati di esempio. Usa "Ricomincia da capo" qui sotto per svuotarlo prima.',
    hortiplannerIsKeepingRealRecordsSo:
      'Hortiplanner contiene registrazioni vere, quindi i dati di esempio e "Ricomincia da capo" sono disattivati. Le registrazioni dei passaporti delle piante vanno conservate per tre anni.',
  },
  emailSettings: {
    theEmailSettingsCouldntBeLoaded:
      "Non è stato possibile caricare le impostazioni e-mail.",
    weekly: "Ogni settimana",
    theSmtpPortMustBeA:
      "La porta SMTP deve essere un numero intero tra 1 e 65535.",
    theseDigestEmailAddressesDoNot:
      "Questi indirizzi per il riepilogo non sembrano corretti: {invalid}.",
    thoseEmailSettingsCouldNotBe:
      "Non è stato possibile salvare queste impostazioni e-mail.",
    theSavedSmtpPasswordHasBeen: "La password SMTP salvata è stata cancellata.",
    yourEmailAndAlertSettingsHave:
      "Le impostazioni di e-mail e avvisi sono salvate.",
    yourOutgoingMailSettingsHaveBeen:
      "Le impostazioni della posta in uscita sono salvate.",
    saveYourEmailSettingsFirstThen:
      "Salva prima le impostazioni e-mail, poi invia una prova.",
    enterAnEmailAddressToSend:
      "Inserisci l'indirizzo e-mail a cui inviare il messaggio di prova.",
    couldNotSendTheTestEmail:
      "Non è stato possibile inviare l'e-mail di prova.",
    testEmailSentTo: "E-mail di prova inviata a {recipients} ({sentAt}).",
    couldNotSendTheAlertDigest:
      "Non è stato possibile inviare il riepilogo degli avvisi.",
    alertDigestSentTo:
      "Riepilogo degli avvisi inviato a {recipients} ({sentAt}).",
    emailAlerts: "Email e avvisi",
    connectAnOutgoingMailServerSo:
      "Collega un server di posta in uscita, così Hortiplanner può mandarti ogni giorno o ogni settimana un elenco delle cose da fare e inviare la tua lista di controllo fitosanitario ad altre persone.",
    loadingEmailSettings: "Caricamento delle impostazioni e-mail…",
    emailDisabledTrue: "Email:Disabled=true",
    sendingEmailIsTurnedOffOn:
      "L'invio di e-mail è disattivato su questo server dalla configurazione dell'ambiente ({emailDisabledTrue}). I messaggi in uscita sono bloccati finché non viene riattivato.",
    outgoingMailIsCurrentlyUsingThe:
      "La posta in uscita usa ora le impostazioni d'ambiente del server. Se salvi qui sotto, verranno usati invece i dati SMTP del tuo vivaio.",
    outgoingMailSmtp: "Posta in uscita (SMTP)",
    smtpMailServer: "Server di posta SMTP",
    smtpHost: "Host SMTP",
    smtpExampleCom: "smtp.example.com",
    port: "Porta",
    security: "Sicurezza",
    smtpSecurity: "Sicurezza SMTP",
    starttlsPort587: "StartTLS (porta 587)",
    sslOnConnectPort465: "SSL alla connessione (porta 465)",
    unencryptedLocalRelayOnly: "Non cifrato (solo relay locale)",
    usernameOptional: "Nome utente (facoltativo)",
    nurseryExampleCom: "nursery@example.com",
    password: "Password",
    enterThePasswordAgainOrClear:
      "Inserisci di nuovo la password o cancella quella salvata.",
    leaveBlankToKeepIt: "Lascia vuoto per mantenerla.",
    enterSmtpPassword: "Inserisci la password SMTP",
    passwordSaved: "Password salvata.",
    noPasswordSavedYet: "Nessuna password salvata.",
    clearSavedPassword: "Cancella la password salvata",
    fromAddress: "Indirizzo del mittente",
    fromNameOptional: "Nome del mittente (facoltativo)",
    yourNurseryName: "Il nome del tuo vivaio",
    saving: "Salvataggio…",
    saveEmailSettings: "Salva impostazioni e-mail",
    sendATestEmail: "Invia un'e-mail di prova",
    sendAQuickTestMessageTo:
      "Invia un breve messaggio di prova per controllare che le impostazioni del server di posta funzionino.",
    testRecipient: "Destinatario della prova",
    ownerExampleCom: "owner@example.com",
    sendingTest: "Invio della prova…",
    sendTestEmail: "Invia e-mail di prova",
    sendingEmailIsTurnedOffOn2:
      "L'invio di e-mail è disattivato su questo server.",
    scheduledAlertInspectionDigests:
      "Riepiloghi programmati di avvisi e controlli",
    scheduledAlertDigests: "Riepiloghi programmati degli avvisi",
    emailAutomaticAlertsAndInspectionSummaries:
      "Invia per e-mail avvisi automatici e riepiloghi dei controlli",
    howOften: "Ogni quanto",
    digestFrequency: "Frequenza del riepilogo",
    daily: "Ogni giorno",
    digestRecipients: "Destinatari del riepilogo",
    ownerExampleComColleagueExampleCom:
      "owner@example.com, colleague@example.com",
    add: "Aggiungi {name}",
    lastDigestSent: "Ultimo riepilogo inviato: {lastDigestSentAt}.",
    yourScheduledDigestSettingsHaveBeen:
      "Le impostazioni del riepilogo programmato sono salvate.",
    saveDigestSettings: "Salva impostazioni riepilogo",
    sendingDigest: "Invio del riepilogo…",
    sendDigestNow: "Invia il riepilogo ora",
    recentEmailsSent: "Ultime e-mail inviate",
    noEmailsHaveBeenSentFrom: "Hortiplanner non ha ancora inviato e-mail.",
    sent: "Inviata",
    failed: "Non riuscita",
    to: "A {recipients}",
    connectAMailServerForAlerts:
      "Collega un server di posta in uscita, così Hortiplanner può mandarti ogni giorno o ogni settimana un elenco delle cose da fare.",
  },
  externalSignIn: {
    enterAnHttpsAddressAClient:
      "Inserisci un indirizzo https, un ID client e un segreto client.",
    hortiplannerCouldntReachThatProviderCheck:
      "Hortiplanner non è riuscito a raggiungere quel provider. Controlla l'indirizzo.",
    thatAddressAnsweredButAsA:
      "Quell'indirizzo ha risposto, ma come un altro provider. Usa l'indirizzo esatto dell'emittente.",
    giveAnOwnerAPasswordOr:
      "Dai prima a un titolare una password o una passkey. Altrimenti nessuno con i permessi di titolare potrebbe più entrare.",
    staffLoginSettingsCouldntBeLoaded:
      "Non è stato possibile caricare le impostazioni dell'accesso del personale. Riprova tra un momento.",
    savedThisAppliesStraightAway: "Salvato. Vale da subito.",
    thatDidntSavePleaseTryAgain: "Non è stato salvato. Riprova.",
    everyoneWillNeedToConnectTheir:
      "Tutti dovranno ricollegare il proprio accesso del personale, e chi entra solo in quel modo potrebbe restare fuori. Continuare?",
    staffLogin: "Accesso del personale",
    thisLetsStaffSignInWith:
      "Permette al personale di accedere con un unico account di un provider OpenID Connect, come Authentik. Passkey, password e PIN dei dispositivi condivisi di Hortiplanner continuano a funzionare.",
    loadingStaffLoginSettings:
      "Caricamento delle impostazioni dell'accesso del personale…",
    offerThisOnTheSignIn: "Proponilo nella pagina di accesso",
    providerAddress: "Indirizzo del provider",
    httpsAuthExampleComApplicationO:
      "https://auth.example.com/application/o/hortiplanner/",
    clientId: "ID client",
    clientSecret: "Segreto client",
    enterTheClientSecret: "Inserisci il segreto client",
    nameOnTheButton: "Nome sul pulsante",
    groupThatGetsOwnerRightsOptional:
      "Gruppo con i permessi di titolare (facoltativo)",
    redirectAddress: "Indirizzo di reindirizzamento",
    addThisToTheApplicationAt:
      "Aggiungilo all'applicazione presso il tuo provider.",
    theseComeFromTheServersSettings:
      "Questi valori vengono dalle impostazioni del server finché non salvi qui.",
  },
  labelCanvasEditor: {
    lavenderHidcote: "Lavanda 'Hidcote'",
    lavandulaAngustifolia: "Lavandula angustifolia",
    fullSunLowWaterHardyH5: "Pieno sole · Poca acqua · Rustica (H5)",
    min100MmRem: "min(100%, {width}mm, {value}rem)",
    preview: "Anteprima",
    dragLinesOnThisOrUse:
      "Trascina le righe sull'etichetta ({stockFormLabel}) o usa l'elenco sotto per mostrarle, nasconderle e riordinarle.",
    thisLayoutIsFixedByApha:
      "Questo layout è fissato dalle regole dell'APHA, così le parti da A a E restano chiare e separate.",
    thisIsHowTheLabelWill: "Ecco come sarà l'etichetta sul rotolo.",
    previewMode: "Modalità anteprima",
    arrangeTheFields: "Disponi i campi",
    exactPrintPreview: "Anteprima esatta di stampa",
    chooseASizeAndBlankEdges:
      "Scegli una misura e dei bordi vuoti che lascino almeno 15 × 15 mm per vedere questa etichetta.",
    n0Mm: "0 mm",
    safeMm: "Libero ({top} mm)",
    soilTip: "Punta",
    safe: "Libero",
    header: "Intestazione",
    logo: "[Logo]",
    previewLinesInside: "Righe dell'anteprima: {labelTitle}",
    prices: "Prezzi",
    n9Cm350: "9 cm £3.50",
    flipTipSideLeftToRight: "Cambia lato alla punta (da sinistra a destra)",
    flipTipSideRightToLeft: "Cambia lato alla punta (da destra a sinistra)",
    itemsOnThisLabelTopTo: "Voci di questa etichetta, dall'alto in basso",
    hidden: "Nascosto",
    hide: "Nascondi {fieldLabel}",
    show: "Mostra {fieldLabel}",
    moveUp: "Sposta su {fieldLabel}",
    moveDown: "Sposta giù {fieldLabel}",
    aSampleAsItWillPrint: "Prova come verrà stampata: {labelTitle}",
    tipSafeMm: "Punta libera ({right} mm)",
    sampleShownLargerThanActualSize:
      "Prova: {labelTitle}, {size} (mostrata più grande del vero).",
    shadedEdgeStaysBlankForThe:
      "Il bordo ombreggiato resta vuoto per la punta da infilare.",
    drawingASample: "Creazione di una prova…",
  },
  labelRolls: {
    labelRollsCouldntBeLoadedJust:
      "Non è stato possibile caricare i rotoli di etichette. Riprova tra un momento.",
    theChangesToAreSaved: "Le modifiche a {name} sono salvate.",
    isAddedChooseItOnThe:
      '{name} è nell\'elenco. Sceglilo nella pagina "Regola e prova" della stampante quando lo monti.',
    youAlreadyHaveARollWith:
      "Hai già un rotolo con questo nome. Scegline un altro.",
    pleaseCheckTheSizesWidthAnd:
      "Controlla le misure. Larghezza e altezza vanno da 15 a 300 mm, e i bordi vuoti devono lasciare almeno 15 × 15 mm per stampare.",
    removeWillThenHaveNoRoll:
      "Rimuovere {name}? Qui non ci sarà più un rotolo scelto: {holders}.",
    remove: "Rimuovere {name}?",
    isRemoved: "{name} non è più nell'elenco.",
    couldntBeRemovedPleaseTryAgain:
      "Non è stato possibile rimuovere {name}. Riprova.",
    darkness: "Intensità {darkness}",
    speedInchesASecond: "Velocità: {speedIps} pollici al secondo",
    mmCore: "Anima da {coreMm} mm",
    change: "Modifica {name}",
    addARoll: "Aggiungi un rotolo",
    startFromARollWeAlready: "Parti da un rotolo già noto",
    choosingOneFillsInTheForm:
      "Se ne scegli uno, il modulo qui sotto si compila. Puoi cambiare tutto prima di aggiungerlo.",
    rollName: "Nome del rotolo",
    labelShape: "Forma dell'etichetta",
    widthAcrossTheRollMm: "Larghezza di traverso al rotolo (mm)",
    heightAlongTheRollMm: "Altezza lungo il rotolo (mm)",
    edgesToLeaveBlankMm: "Bordi da lasciare vuoti (mm)",
    aStickInTagNeedsIts:
      "In un cartellino da infilare la punta deve restare vuota, così nome e prezzo stanno sopra il terriccio. Sono 25 mm in un cartellino Bluepoint da 98 × 25 mm.",
    left: "Sinistra",
    right: "Destra",
    top: "In alto",
    bottom: "In basso",
    howThePrinterFindsEachLabel: "Come la stampante trova ogni etichetta",
    gap: "Spazio",
    gapOrMarkSizeMm: "Misura dello spazio o del segno (mm)",
    printMethod: "Metodo di stampa",
    moreAboutThisRollOptional: "Altro su questo rotolo (facoltativo)",
    darknessSpeedAndCoreSizeAre:
      'Intensità, velocità e anima sono facoltative, quindi puoi lasciarle vuote. Usa la pagina "Regola e prova" di una stampante per trovare l\'intensità giusta.',
    ribbonToUseOptional: "Nastro da usare (facoltativo)",
    resin110Mm300M: "Resina, 110 mm × 300 m",
    darkness0To30Optional: "Intensità, da 0 a 30 (facoltativo)",
    speedInInchesASecond1:
      "Velocità in pollici al secondo, da 1 a 12 (facoltativo)",
    n3Or4: "3 o 4",
    coreSizeInMmOptional: "Misura dell'anima in mm (facoltativo)",
    n76Or45: "76 o 45",
    notesOptional: "Note (facoltativo)",
    saveTheRoll: "Salva il rotolo",
    addTheRoll: "Aggiungi il rotolo",
    labelRolls: "Rotoli di etichette",
    labelRolls2: "i rotoli di etichette",
    keepTheRollsYouBuyHere:
      'Annota qui i rotoli che compri, così le etichette vengono fatte su misura. Quando ne monti uno, sceglilo nella pagina "Regola e prova" di quella stampante.',
    goToPrinters: "Vai a Stampanti",
    loadingLabelRolls: "Caricamento dei rotoli di etichette…",
    yourLabelRolls: "I tuoi rotoli di etichette",
    loadedIn: "Montato in {holders}",
    remove2: "Rimuovi {name}",
    youHaventAddedAnyRollsYet:
      'Non hai ancora aggiunto rotoli. Scegli "Aggiungi un rotolo" per partire da uno già noto o per inserire le tue misure.',
  },
  mapSettings: {
    mapSettingsCouldntBeLoadedJust:
      "Non è stato possibile caricare le impostazioni della mappa. Riprova tra un momento.",
    replaceThePicturePlacesDrawnOn:
      "Sostituire l'immagine? Gli spazi disegnati sopra mantengono i contorni. Se la nuova mostra il vivaio in modo diverso, ridisegnali.",
    thatPictureCouldntBeUsedUse:
      "Non è stato possibile usare quell'immagine. Usa una foto o una pianta in JPEG, PNG o WebP.",
    thePictureHasBeenSavedAnd:
      "L'immagine è salvata e ora gli spazi si disegnano lì sopra.",
    thatChangeCouldntBeSavedJust:
      "Non è stato possibile salvare la modifica. Riprova.",
    placesAreDrawnOnYourPicture: "Gli spazi si disegnano sulla tua immagine.",
    placesAreDrawnOnTheMap: "Gli spazi si disegnano sulla mappa.",
    removeThePicturePlacesDrawnOn:
      "Rimuovere l'immagine? Gli spazi disegnati sopra restano registrati e ricompaiono se si aggiunge un'immagine.",
    thePictureCouldntBeRemovedJust:
      "Non è stato possibile rimuovere l'immagine. Riprova.",
    thePictureHasBeenRemovedSo:
      "L'immagine è stata rimossa, quindi gli spazi si disegnano sulla mappa.",
    theSatelliteKeyHasBeenSaved:
      "La chiave satellitare è salvata e la mappa degli spazi ora la usa.",
    theSatelliteKeyHasBeenRemoved:
      "La chiave satellitare è stata rimossa, quindi la mappa degli spazi mostra una mappa stradale.",
    thatDoesntLookLikeAnEsri: "Non sembra una chiave Esri.",
    map: "Mappa",
    thisSetsThePictureBehindThe:
      "Qui scegli l'immagine di sfondo della mappa in Spazi, dove si disegnano gli spazi del vivaio.",
    loadingMapSettings: "Caricamento delle impostazioni della mappa…",
    placesAreDrawnOnYourOwn: "Gli spazi si disegnano sulla tua immagine.",
    theMapIsShowingSatellitePictures:
      "La mappa mostra immagini satellitari di Esri.",
    theMapIsShowingAStreet:
      "La mappa mostra una mappa stradale di OpenStreetMap. Aggiungi una chiave satellitare o una tua immagine per disegnare il contorno delle serre.",
    satellitePictures: "Immagini satellitari",
    theMapUnderPlacesShowsSatellite:
      "Con una chiave gratuita la mappa in Spazi mostra immagini satellitari di Esri. Senza chiave mostra una mappa stradale.",
    gettingAKey: "Ottenere una chiave",
    signUpForAFreeArcgis: "Crea un account gratuito ArcGIS Location Platform.",
    goToArcgis: "Vai ad ArcGIS",
    createAnApiKeyAndTick:
      "Crea una chiave API e spunta i permessi per le mappe di base, più la geocodifica per trovare i luoghi dall'indirizzo.",
    limitItToThisAddressSo:
      "Limitala a questo indirizzo, {origin}, così non può essere usata altrove.",
    pasteItHereTheFreeAllowance:
      "Incollala qui. L'uso gratuito è molto più di quanto serve a un vivaio.",
    esriApiKey: "Chiave API Esri",
    saveKey: "Salva chiave",
    removeKey: "Rimuovi chiave",
    pasteAnEsriApiKeyAbove: "Incolla prima una chiave API Esri qui sopra.",
    yourOwnPicture: "La tua immagine",
    noKeyUploadAnAerialPhoto:
      "Niente chiave? Carica una foto aerea, una ripresa da drone o una pianta del vivaio e disegna gli spazi lì sopra. Gli spazi disegnati sull'immagine e sulla mappa restano separati, perché le due non combaciano.",
    theNurseryFromAboveAsPlaces:
      "Il vivaio visto dall'alto, come vi sono disegnati gli spazi",
    drawPlacesOn: "Disegna gli spazi su",
    satelliteMap: "Mappa satellitare",
    streetMap: "Mappa stradale",
    thisPicture: "Questa immagine",
    replaceThePicture: "Sostituisci l'immagine",
    uploadAPicture: "Carica un'immagine",
    removeThePicture: "Rimuovi la foto",
  },
  nurseryDetails: {
    theNurserysDetailsCouldntBeLoaded:
      "Non è stato possibile caricare i dati del vivaio.",
    theNurserysDetailsHaveBeenSaved: "I dati del vivaio sono salvati.",
    aPlantHealthRegistrationNumberIs:
      "C'è già un numero di registrazione fitosanitaria salvato, quindi non è stato cancellato. Ricarica la pagina per vederlo.",
    thoseDetailsCouldntBeSaved: "Non è stato possibile salvare questi dati.",
    theLogoMustBeAPng:
      "Il logo deve essere un'immagine PNG o JPEG sotto i 2 MB.",
    theNurserysLogoHasBeenUpdated: "Il logo del vivaio è stato aggiornato.",
    theLogoCouldntBeRemovedPlease:
      "Non è stato possibile rimuovere il logo. Riprova.",
    theNurserysLogoHasBeenRemoved: "Il logo del vivaio è stato rimosso.",
    nurseryDetails: "Dati del vivaio",
    theseAreShownOnInvoicesLabels:
      "Compaiono su fatture, etichette e passaporti delle piante.",
    loadingTheNurserysDetails: "Caricamento dei dati del vivaio…",
    theNursery: "Il vivaio",
    name: "Nome",
    soleTradersShouldIncludeTheirOwn:
      "Le ditte individuali devono indicare il nome della persona oltre al nome commerciale. Le società devono usare la ragione sociale registrata.",
    address: "Indirizzo",
    phone: "Telefono",
    email: "Email",
    website: "Sito web",
    plantHealthRegistrationNumber: "Numero di registrazione fitosanitaria",
    vatNumber: "partita IVA",
    registeredForVatSoInvoicesCharge:
      "Con partita IVA, quindi le fatture la applicano",
    daysCustomersHaveToPay: "Giorni che i clienti hanno per pagare",
    howCustomersShouldPayYouOptional:
      "Come devono pagarti i clienti (facoltativo)",
    accountNameSortCodeAndAccount:
      "Intestatario, codice banca e numero di conto, o il tuo metodo di pagamento preferito",
    printedOnEveryInvoiceYouIssue:
      "Stampato su ogni fattura che emetti da ora in poi.",
    countSpendingOnItemsThatArent:
      "Conta le spese per cose non destinate al vivaio",
    doYouSellPlantsToBusinesses:
      "Vendi piante ad aziende, oppure online, per telefono o per posta?",
    yesToBusinessesByPostCourier:
      "Sì, oppure portiamo piante a più di 10 miglia (16 km) in un'altra nostra sede",
    noOnlyInPersonToHome: "No, solo di persona a giardinieri amatoriali",
    areYouAuthorisedByAphaTo:
      "L'APHA ti ha autorizzato a emettere passaporti delle piante britannici?",
    inEnglandAndWalesThisIs:
      "In Inghilterra e Galles sono due passaggi distinti con l'APHA: prima registrarsi come operatore professionale, poi chiedere l'autorizzazione a emettere passaporti delle piante. La registrazione online su eDomero è gratuita (il modulo cartaceo AppAUTH costa £20.66). L'ispezione annuale costa £61.58 ogni 15 minuti (minimo £123.16).",
    yesAphaHasAuthorisedUsTo:
      "Sì, l'APHA ci ha autorizzati a emettere passaporti delle piante britannici",
    notYet: "Non ancora",
    imNotSure: "Non lo so di preciso",
    hortiplannerWontIssueUkPlantPassports:
      "Hortiplanner non emetterà passaporti delle piante britannici finché non confermi qui sopra l'autorizzazione dell'APHA.",
    registerAsAnOperatorGovUk:
      "Registrarsi come operatore (GOV.UK, in inglese)",
    issuingPassportsGuideGovUk:
      "Guida all'emissione dei passaporti (GOV.UK, in inglese)",
    plantHealthAuthorisationRenewsOn:
      "L'autorizzazione fitosanitaria si rinnova il",
    noRenewalDate: "Nessuna data di rinnovo",
    hortiplannerRemindsYouSixWeeksBefore:
      "Hortiplanner te lo ricorda sei settimane prima, così si può prenotare l'ispezione.",
    removeThePlantHealthRegistrationNumber:
      "Rimuovere il numero di registrazione fitosanitaria ({savedRegistrationNumber})? Senza, non si possono emettere passaporti delle piante.",
    removeItAndSave: "Rimuovi e salva",
    keep: "Mantieni {savedRegistrationNumber}",
    saveDetails: "Salva dettagli",
    logo: "Logo",
    theNurserysLogo: "Il logo del vivaio",
    aOneColourLogoPrintsBest:
      "Su una stampante termica viene meglio un logo di un solo colore.",
    changeTheLogo: "Cambia il logo",
    addALogo: "Aggiungi un logo",
    removeTheLogo: "Rimuovi il logo",
    shownOnInvoicesAndLabels: "Compaiono su fatture ed etichette.",
    anOrderTakenOnlineCounts:
      "Un ordine fatto online, per telefono o per posta conta, anche se lo consegni tu.",
  },
  printerAdjust: {
    thisPrintersSettingsCouldntBeLoaded:
      "Non è stato possibile caricare le impostazioni di questa stampante. Riprova tra un momento.",
    thePrinterCouldntDoThatPlease:
      "La stampante non è riuscita a farlo. Controllala e riprova.",
    isLoadedAndThePrinterNow:
      "{name} è il rotolo scelto e la stampante ora usa le sue impostazioni. Quando il rotolo è montato, calibra i sensori.",
    noRollIsChosenNowSo:
      "Ora non c'è nessun rotolo scelto, quindi le prove usano le misure salvate in Etichette.",
    theRollCouldntBeChangedPlease:
      "Non è stato possibile cambiare il rotolo. Riprova.",
    thePrinterIsFeedingAFew:
      "La stampante fa avanzare qualche etichetta per trovare dove inizia ognuna. Quando si ferma, stampa il righello di allineamento.",
    theSensorsCouldntBeCalibratedPlease:
      "Non è stato possibile calibrare i sensori. Controlla la stampante e riprova.",
    thatDidntPrintPleaseCheckThe:
      "La stampa non è riuscita. Controlla la stampante e riprova.",
    printTheRulerAgainToCheck:
      "{x} Stampa di nuovo il righello per controllare.",
    thePrintPositionCouldntBeSaved:
      "Non è stato possibile salvare la posizione di stampa. Riprova.",
    thePositionIsSavedPrintThe:
      "La posizione è salvata. {x} Stampa di nuovo il righello per controllare.",
    pleaseCheckThoseNumbersPrintingCan:
      "Controlla questi numeri. La stampa si può spostare fino a 25 mm a sinistra o a destra, e fino a {mostDown} mm in su o in giù.",
    theSpeedIsSaved: "La velocità è salvata",
    thePrintersOwn: "quella della stampante",
    theDarknessIsNow: "L'intensità ora è {level}",
    andItsKeptFor: "{what}, e resta memorizzata per {name}.",
    pleaseCheckThoseNumbersDarknessCan:
      "Controlla questi numeri. L'intensità va da 0 a {darkest}, la velocità da 1 a 12 pollici al secondo.",
    thePrinterSettingsAreSavedCalibrate:
      "Le impostazioni della stampante sono salvate. Calibra di nuovo i sensori se hai cambiato il modo in cui trova le etichette.",
    pleaseCheckTheGapItCan: "Controlla lo spazio. Può essere da 0 a 25 mm.",
    removeItsLabelsWillOpenAs:
      "Rimuovere {name}? Le sue etichette si apriranno come PDF finché non le prende un'altra stampante.",
    thePrinterCouldntBeRemovedPlease:
      "Non è stato possibile rimuovere la stampante. Riprova.",
    adjustAndTest: "Regola e prova {name}",
    adjustAndTest2: "Regola e prova",
    adjustingAndTestingAPrinter: "come regolare e provare una stampante",
    loadingPrinterSettings: "Caricamento delle impostazioni della stampante…",
    workThroughTheseInOrderWhen:
      "Segui questi passaggi in ordine quando la stampante è nuova o hai cambiato rotolo. Poi usa solo la parte che ti serve.",
    isItReady: "È pronta?",
    hortiplannerAsksThePrinterHowIt:
      "Hortiplanner chiede alla stampante come sta, senza usare etichette.",
    checking: "Controllo in corso…",
    checkThePrinter: "Controlla la stampante",
    resumePrinting: "Riprendi la stampa",
    itsAPrintingDotsAnInch:
      "È una {model} che stampa {dotsPerInch} punti per pollice, con firmware {firmware}.",
    itsAPrintingDotsAnInch2:
      "È una {model} che stampa {dotsPerInch} punti per pollice.",
    itsAWithFirmware: "È una {model}, con firmware {firmware}.",
    itsA: "È una {model}.",
    itAnsweredFromInMs: "Ha risposto da {resolvedAddress} in {latencyMs} ms.",
    roll: "Rotolo",
    rollLoadedInThisPrinter: "Rotolo montato in questa stampante",
    noRollChosen: "Nessun rotolo scelto",
    addTheRollsYouBuyFirst:
      "Aggiungi prima i rotoli che compri, così le prove vengono fatte su misura.",
    goToLabelRolls: "Vai ai rotoli di etichette",
    useThisRibbon: "{loadedStock}. Usa questo nastro: {ribbonNote}.",
    calibrateAfterFittingARollSo:
      "Calibra dopo aver montato un rotolo, così la stampante trova dove inizia ogni etichetta. Fa avanzare da 2 a 4 etichette.",
    sending: "Invio…",
    calibrateSensors: "Calibra i sensori",
    lineItUp: "Allinea",
    printTheRulerThenCheckThat:
      "Stampa il righello, poi controlla che le quattro linee esterne siano sull'etichetta e che il riquadro ombreggiato cada sulla punta.",
    printTheRulerThenCheckThat2:
      "Stampa il righello, poi controlla che le quattro linee esterne siano sull'etichetta.",
    ifNotMoveThePrintingAnd: "Altrimenti sposta la stampa e stampalo di nuovo.",
    theAlignmentRulerIsOnIts:
      "Il righello di allineamento sta arrivando alla stampante.",
    printAlignmentRuler: "Stampa righello di allineamento",
    moveThePrinting: "Sposta la stampa",
    left05Mm: "Sinistra 0.5 mm",
    right05Mm: "Destra 0.5 mm",
    up05Mm: "Su 0.5 mm",
    down05Mm: "Giù 0.5 mm",
    undoAllMoves: "Annulla tutti gli spostamenti",
    orTypeTheExactPosition: "Oppure inserisci la posizione esatta",
    rightMm: "Destra (mm)",
    downMm: "Giù (mm)",
    turnTheLabel: "Ruota l'etichetta",
    notTurned: "Non ruotata",
    n90Clockwise: "90° in senso orario",
    upsideDown: "Capovolta",
    n270Clockwise: "270° in senso orario",
    useAMinusNumberToMove:
      "Usa un numero negativo per spostarla a sinistra o in su.",
    saveThePosition: "Salva la posizione",
    darknessAndSpeed: "Intensità e velocità",
    thisPrinterIsUsingItsOwn: "Questa stampante usa la propria intensità.",
    theDarknessIsOnAScale:
      "L'intensità è {darkness}, su una scala da 0 a {darkest}.",
    saveDarknessAndSpeedForThis: "Salva intensità e velocità per questo rotolo",
    eachTimeYouLoadTheDarkness:
      "Ogni volta che scegli {name} tornano l'intensità e la velocità che salvi qui.",
    thisChangesThePrinterForNow:
      "Questo cambia la stampante solo per ora. Se scegli di nuovo {name}, tornano l'intensità e la velocità del rotolo.",
    changeTheDarkness: "Cambia l'intensità",
    lighter: "Più chiaro",
    darker: "Più scuro",
    notSureWhichIsBestA:
      "Non sai qual è la migliore? La prova di intensità stampa 5 etichette, ognuna un po' più scura della precedente e con il suo numero.",
    fiveLabelsAreOnTheirWay:
      "Cinque etichette sono in arrivo. Strofina ognuna con il pollice bagnato, poi salva il numero più nitido che non sbava.",
    printDarknessSweep: "Stampa prova di intensità",
    saveTheBestDarkness: "Salva l'intensità migliore",
    save: "Salva {level}",
    speedInInchesASecond1: "Velocità in pollici al secondo, da 1 a 12",
    thePrintersOwn2: "Quella della stampante",
    saveTheSpeed: "Salva la velocità",
    printASample: "Stampa una prova",
    samplesAreDrawnToFitThe:
      "Le prove sono fatte su misura per {name}. Il tipo più adatto è già scelto.",
    samplesAreTheSizeSavedUnder:
      "Le prove hanno la misura salvata in Etichette, perché non c'è nessun rotolo scelto.",
    kindOfLabel: "Tipo di etichetta",
    theSampleIsOnItsWay: "La prova sta arrivando alla stampante.",
    printSample: "Stampa prova",
    morePrinterControls: "Altri comandi della stampante",
    printMethod: "Metodo di stampa",
    leaveThePrintersOwnSetting: "Lascia l'impostazione della stampante",
    howItFindsEachLabel: "Come trova ogni etichetta",
    savePrinterSettings: "Salva impostazioni stampante",
    theLabelsWaitingInThePrinter:
      "Le etichette in attesa nella stampante sono state cancellate.",
    clearThePrintQueue: "Svuota la coda di stampa",
    thePrinterWillKeepTheseSettings:
      "La stampante manterrà queste impostazioni anche dopo lo spegnimento.",
    saveSettingsToThePrintersMemory:
      "Salva le impostazioni nella memoria della stampante",
    thePrinterIsPrintingAList:
      "La stampante sta stampando l'elenco delle proprie impostazioni.",
    printPrinterConfiguration: "Stampa la configurazione della stampante",
    removeThisPrinter: "Rimuovi questa stampante",
    thisPrinterIsntHereAnyMore:
      "Questa stampante non c'è più. Forse è stata rimossa da un altro dispositivo.",
    goToPrinters: "Vai a Stampanti",
  },
  printerWizard: {
    printerModel: "Modello di stampante",
    networkAndTest: "Rete e prova",
    rollAndLabels: "Rotolo ed etichette",
    zebraZt230: "Zebra ZT230",
    enterThePrintersIpAddressOr:
      "Inserisci prima l'indirizzo IP o il nome di rete della stampante.",
    hortiplannerReachedThePrinterAt:
      "Hortiplanner ha raggiunto la stampante all'indirizzo {resolvedAddress}.",
    itsA: "È una {model}.",
    checkTheAddressForExample192:
      "Controlla l'indirizzo (per esempio 192.168.110.50, senza http://) e la porta (di solito 9100).",
    couldNotReachTheServerTo:
      "Non è stato possibile raggiungere il server per provare la stampante. Controlla la connessione e riprova.",
    giveThisPrinterAClearName: "Dai prima un nome chiaro a questa stampante.",
    enterThePrintersIpAddressOr2:
      "Inserisci l'indirizzo IP o il nome di rete della stampante (senza http://).",
    saved: "{name}: salvataggio riuscito.",
    theresAlreadyAPrinterWithThat: "C'è già una stampante con questo nome.",
    pleaseCheckThePrinterAddressPort:
      "Controlla indirizzo, porta e valori di calibrazione della stampante.",
    edit: "Modifica {name}",
    setUpALabelPrinter: "Configura una stampante di etichette",
    chooseAPrinterModelPreset: "Scegli un modello di stampante",
    printerName: "Nome della stampante",
    pottingBenchZebraZt230: "Zebra ZT230 del banco rinvaso",
    printerLanguage: "Linguaggio della stampante",
    printHeadResolution: "Risoluzione della testina",
    n203DotsAnInch: "203 punti per pollice",
    n300DotsAnInch: "300 punti per pollice",
    n600DotsAnInch: "600 punti per pollice",
    printMethod: "Metodo di stampa",
    maxPrintableWidthMm: "Larghezza massima di stampa (mm)",
    choosingAPresetAboveFillsIn:
      "Se scegli un modello qui sopra, si compilano linguaggio, punti per pollice e larghezza massima. Per un altro modello guarda la scheda tecnica della stampante.",
    reserveAFixedIpAddressFor:
      "Riserva alla stampante un indirizzo IP fisso sul router, così non cambia mai. La maggior parte delle stampanti stampa il proprio indirizzo IP se tieni premuto il pulsante di avanzamento o di annullamento.",
    ipAddressOrNetworkName: "Indirizzo IP o nome di rete",
    port: "Porta",
    checking: "Controllo in corso…",
    checkThePrinterNoLabel: "Controlla la stampante (senza etichetta)",
    useDotsAnInch: "Usa {detectedDpi} punti per pollice",
    leaveTheGapAt2Mm:
      "Lascia lo spazio a 2 mm per la maggior parte dei rotoli, oppure vuoto per usare l'impostazione della stampante.",
    rollCurrentlyLoadedInThisPrinter: "Rotolo montato ora in questa stampante",
    noRollChosen: "Nessun rotolo scelto",
    thePrinterTakesOnTheRolls:
      'La stampante prende le impostazioni del rotolo, come intensità e velocità. Puoi scegliere un altro rotolo più avanti in "Regola e prova".',
    whichLabelsPrintHere: "Quali etichette si stampano qui",
    darkness0To15LeaveBlank:
      "Intensità (da 0 a 15, vuoto per quella della stampante)",
    darkness0To30LeaveBlank:
      "Intensità (da 0 a 30, vuoto per quella della stampante)",
    n20ForResin: "20 per la resina",
    n3Or4ForResin: "3 o 4 per la resina",
    darknessAndSpeedAreOptionalSo:
      'Intensità e velocità sono facoltative. Puoi lasciarle vuote e regolarle poi nella pagina "Regola e prova" della stampante.',
    onTheFirstDay: "Il primo giorno",
    reserveThePrintersAddressOnYour:
      "Riserva l'indirizzo della stampante sul router, così non cambia mai.",
    loadAFullResinRibbonInk:
      "Monta un nastro tutto in resina, con l'inchiostro verso l'esterno, così le etichette resistono all'aperto.",
    onceItsSavedHereOpenAdjust:
      'Quando è salvata qui, apri "Regola e prova". Scegli il rotolo, calibra i sensori e stampa il righello di allineamento.',
    printASampleAndRubIt:
      "Stampa una prova e strofinala con il pollice bagnato. Se l'inchiostro sbava, fai una prova di intensità. Con la resina su una Zebra ZT230 di solito va meglio tra 18 e 22.",
    saveChanges: "Salva modifiche",
    savePrinter: "Salva stampante",
  },
  printers: {
    printersCouldntBeLoadedJustNow:
      "Non è stato possibile caricare le stampanti. Riprova tra un momento.",
    savedTheseNowPrintOn: "Salvato. Ora queste si stampano su {name}.",
    savedTheseNoLongerPrintOn: "Salvato. Queste non si stampano più su {name}.",
    thatChangeCouldntBeSavedPlease:
      "Non è stato possibile salvare la modifica. Riprova.",
    printers: "Stampanti",
    labelsCanGoStraightToA:
      "Le etichette possono andare direttamente a una stampante di etichette sulla tua rete. Ogni etichetta si può comunque aprire come PDF e stampare da lì.",
    setUpAPrinter: "Configura una stampante",
    goToLabels: "Vai a Etichette",
    loadingPrinters: "Caricamento delle stampanti…",
    yourPrinters: "Le tue stampanti",
    port: "{address}, porta {port}",
    loadedWith: "Rotolo montato: {name}",
    noRollIsChosenForThis:
      "Per questa stampante non c'è ancora un rotolo scelto.",
    adjustAndTest: "Regola e prova {name}",
    adjustAndTest2: "Regola e prova",
    edit: "Modifica {name}",
    nextChooseAdjustAndTestTo:
      '{message} Ora scegli "Regola e prova" per controllarla e allineare le etichette.',
    whichPrinterPrintsEachLabel: "Quale stampante stampa ogni etichetta",
    tickMoreThanOnePrinterTo:
      "Spunta più di una stampante per scegliere ogni volta quale usare. Un'etichetta senza spunte si apre come PDF.",
    label: "Etichetta",
    opensAsAPdf: "Si apre come PDF",
    printOn: "Stampa {item} su {name}",
    youHaventSetUpALabel:
      'Non hai ancora configurato una stampante di etichette, quindi ogni etichetta si apre come PDF. Scegli "Configura una stampante" per farti guidare in tre passaggi.',
  },
  privacy: {
    yourDataAndPrivacy: "I tuoi dati e la privacy",
    whatHortiplannerKeepsAboutPeopleWho:
      "Che cosa conserva Hortiplanner su chi lavora nel vivaio, perché, chi può vederlo e per quanto tempo resta.",
    whatHortiplannerKeepsAboutYou: "Che cosa conserva Hortiplanner su di te",
    hortiplannerKeepsYourNameTheWay:
      "Hortiplanner conserva il tuo nome, il modo in cui accedi (come l'hash della password, la passkey, l'hash del PIN dei dispositivi condivisi o il collegamento all'accesso del personale) e la foto o la melodia di accesso aggiunta al tuo account.",
    whenYouRecordDailyNurseryWork:
      "Quando registri il lavoro quotidiano, Hortiplanner salva chi ha registrato ogni lavoro, spostamento, conteggio, trattamento, controllo fitosanitario o passaporto, e quando.",
    ifYouUseAskHortiplannerWhile:
      'Se usi "Chiedi a Hortiplanner" con il tuo account, le conversazioni sono conservate solo per te, così puoi riprenderle. Il server registra anche quanto è costata ogni domanda e quando è stata fatta.',
    whyItIsKeptAndWho: "Perché viene conservato e chi può vederlo",
    nurseryRecordsAreKeptSoThe:
      "I dati del vivaio si conservano perché la squadra sappia che cosa è successo a ogni coltura, e perché il vivaio possa tracciare le proprie piante e rispettare le regole fitosanitarie.",
    colleaguesSignedInOnRecognisedDevices:
      'I colleghi che accedono da dispositivi riconosciuti e condivisi vedono il tuo nome e la tua foto accanto al tuo lavoro. Solo il titolare può gestire gli account del personale, vedere i numeri dell\'azienda o la spesa totale di "Chiedi a Hortiplanner".',
    nobodyElseInHortiplannerCanRead:
      "Nessun altro in Hortiplanner può leggere le tue conversazioni salvate, nemmeno il titolare. Hortiplanner non aggiunge da sé i nomi del personale quando interroga un fornitore esterno di IA, ma quello che qualcuno scrive in una domanda o in una nota di lavoro può essere inviato.",
    howLongItIsKept: "Per quanto tempo viene conservato",
    savedAskHortiplannerConversationsAreRemoved:
      'Le conversazioni salvate si eliminano da sole un anno dopo il tuo ultimo messaggio, e puoi eliminarne una o tutte prima, in "Chiedi a Hortiplanner".',
    outgoingEmailDeliveryLogsAreRemoved:
      "I registri di invio delle e-mail si eliminano da soli dopo 90 giorni.",
    nurseryWorkRecordsAndPlantHealth:
      "Le registrazioni del lavoro e la tracciabilità fitosanitaria restano nella storia permanente del vivaio, e i backup del database possono contenere copie precedenti finché il vivaio li conserva.",
    whenYouLeaveOrWantDetails: "Quando te ne vai o vuoi far rimuovere dei dati",
    whenTheOwnerMarksYouAs:
      "Quando il titolare indica che non lavori più lì, password, PIN dei dispositivi condivisi, passkey, collegamento all'accesso del personale, foto, melodia di accesso e token API vengono cancellati subito, e le sessioni aperte si chiudono entro un minuto.",
    afterYouHaveLeftTheOwner:
      "Dopo, il titolare può anche rimuovere i tuoi dati personali in Personale. Così si eliminano le tue conversazioni salvate e il tuo nome viene sostituito da una dicitura neutra, a meno che la legge non imponga di conservarlo nelle registrazioni fitosanitarie, dei trattamenti, delle spedizioni o dei passaporti delle piante britannici.",
    ifYouHaveAQuestionAbout:
      "Se hai una domanda sui tuoi dati, o vuoi far correggere o rimuovere qualcosa, parlane con il titolare del vivaio.",
  },
  sensors: {
    sensorsCouldntBeLoadedJustNow:
      "Non è stato possibile caricare i sensori. Riprova tra un momento.",
    aPlaceNoLongerUsed: "Uno spazio non più usato",
    anotherSensorAlreadyHasThatName: "Un altro sensore ha già questo nome.",
    giveTheSensorANameAnd: "Dai un nome al sensore e scegli il suo spazio.",
    giveANewKeyTheOld:
      "Dare una nuova chiave a {name}? Quella vecchia smette subito di funzionare.",
    aNewKeyCouldntBeCreated:
      "Non è stato possibile creare una nuova chiave. Riprova.",
    stopUsingItsKeyStopsWorking:
      "Smettere di usare {name}? La sua chiave non funzionerà più e le letture restano.",
    thatSensorCouldntBeStoppedJust:
      "Non è stato possibile disattivare quel sensore. Riprova.",
    temperature185Humidity72: '{"temperature": 18.5, "humidity": 72}',
    sensors: "Sensori",
    temperatureAndHumiditySensorsSendReadings:
      'I sensori di temperatura e umidità inviano letture a Hortiplanner, e "Clima", in Spazi, le mostra in grafici per ogni spazio. Può inviarle Home Assistant o qualunque piccola scheda capace di fare una richiesta web.',
    loadingSensors: "Caricamento dei sensori…",
    theKeyFor: "La chiave di {name}",
    copyItNowItWontBe:
      "Copiala adesso, perché non verrà più mostrata. Chi ce l'ha può inviare letture per questo sensore, quindi custodiscila come una password.",
    copyTheKey: "Copia la chiave",
    forHomeAssistant: "Per Home Assistant",
    putThisInConfigurationYamlChange:
      "Metti questo in configuration.yaml, cambia i due nomi dei sensori con i tuoi e riavvia Home Assistant. Invia una lettura ogni cinque minuti.",
    copyThis: "Copia questo",
    anythingElseSendsAPostTo:
      'Qualunque altro dispositivo invia un POST a /api/sensor-readings con l\'intestazione "Authorization: Bearer" e la chiave, e un contenuto come {example}.',
    itCanSendUpToOne: "Può inviare al massimo una lettura al minuto.",
    changeTheSensor: "Modifica il sensore",
    addASensor: "Aggiungi un sensore",
    name: "Nome",
    greenhouse1Sensor: "Sensore serra 1",
    place: "Spazio",
    choose: "Scegli…",
    addThisSensor: "Aggiungi questo sensore",
    lastHeard: "Ultimo segnale {age}",
    notHeardFromYet: "Ancora nessun segnale",
    giveItANewKey: "Dagli una nuova chiave",
    stopUsing: "Non usare più",
    thereAreNoSensorsYet: "Non ci sono ancora sensori.",
  },
  signInLevel: {
    signInSettingsCouldntBeLoaded:
      "Non è stato possibile caricare le impostazioni di accesso. Riprova tra un momento.",
    noSigningIn: "Senza accesso",
    devicesGoStraightInWorkIs:
      "I dispositivi entrano direttamente. Il lavoro è registrato a nome della squadra del vivaio, quindi non vedi chi ha fatto cosa.",
    tapYourName: "Tocca il tuo nome",
    everyoneTapsTheirNameWithNothing:
      "Ognuno tocca il proprio nome, senza scrivere nulla, anche su un dispositivo condiviso. Il lavoro mostra chi l'ha fatto.",
    eachPersonsOwnWay: "Ognuno a modo suo",
    eachPersonSignsInTheWay:
      "Ogni persona accede nel modo che hai scelto per lei in Personale. Un dispositivo condiviso chiede un PIN.",
    strict: "Rigoroso",
    everyoneNeedsAPasswordPasskeyOr:
      "A tutti serve una password, una passkey o l'accesso del personale, e un PIN su un dispositivo condiviso.",
    thatSignInSettingCouldntBe:
      "Non è stato possibile salvare questa impostazione. Riprova.",
    letAnyDeviceOnTheNurserys:
      "Far entrare direttamente ogni dispositivo della rete del vivaio, senza accesso? Fallo solo se Hortiplanner non è raggiungibile da fuori.",
    letStaffSignInByTapping:
      "Far accedere il personale toccando il proprio nome, senza scrivere nulla? Fallo solo se Hortiplanner non è raggiungibile da fuori.",
    howMuchSigningIn: "Quanto controllo all'accesso",
    loadingSignInSettings: "Caricamento delle impostazioni di accesso…",
    yourOwnAccountAlwaysNeedsYour:
      "Il tuo account richiede sempre la tua password o la tua passkey, così le impostazioni del vivaio restano solo tue.",
  },
  signingIn: {
    signingIn: "Accesso",
    thisIsHowStaffGetInto:
      "Ecco come il personale entra in Hortiplanner. Password, PIN e invito di ognuno sono in Personale.",
  },
  stations: {
    sharedDevicesCouldntBeLoadedJust:
      "Non è stato possibile caricare i dispositivi condivisi. Riprova tra un momento.",
    makeThisASharedDeviceYoull:
      "Farne un dispositivo condiviso? Uscirai dal tuo account su questo dispositivo.",
    giveAtLeastOnePersonA:
      "Dai prima ad almeno una persona un PIN per i dispositivi condivisi, in Personale, altrimenti nessuno potrebbe accedere da questo dispositivo.",
    pleaseGiveThisDeviceAName: "Dai un nome a questo dispositivo.",
    stopBeingASharedDevice:
      "Smettere di usare {name} come dispositivo condiviso?",
    thatSharedDeviceCouldntBeRemoved:
      "Non è stato possibile rimuovere quel dispositivo condiviso. Riprova.",
    sharedDevices: "Dispositivi condivisi",
    aSharedDeviceIsAPhone:
      "Un dispositivo condiviso è un telefono, un tablet o un computer che resta nel vivaio. Il personale tocca il proprio nome e inserisce il PIN.",
    loadingSharedDevices: "Caricamento dei dispositivi condivisi…",
    setUpThisDevice: "Configura questo dispositivo",
    nameForThisDevice: "Nome per questo dispositivo",
    makeThisASharedDevice: "Fanne un dispositivo condiviso",
  },
  vatRatesCard: {
    theVatRatesCouldntBeFetched:
      "Non è stato possibile recuperare le aliquote IVA. Riprova tra un minuto.",
    changeTheStandardRateFromTo:
      "Cambiare l'aliquota ordinaria dal {from}% al {to}% e quella ridotta dal {from2}% al {to2}%? Varranno da oggi, e quanto già registrato non cambia.",
    changeTheStandardRateFromTo2:
      "Cambiare l'aliquota ordinaria dal {from}% al {to}%? Varrà da oggi, e quanto già registrato non cambia.",
    changeTheReducedRateFromTo:
      "Cambiare l'aliquota ridotta dal {from}% al {to}%? Varrà da oggi, e quanto già registrato non cambia.",
    pleasePutTheRateInAs:
      "Inserisci l'aliquota come percentuale tra 0 e 100, per esempio 20 o 17.5.",
    theReducedRateCantBeHigher:
      "L'aliquota ridotta non può essere più alta di quella ordinaria.",
    thoseAreAlreadyTheRatesIn:
      "Queste aliquote sono già in uso, quindi non è cambiato nulla.",
    theVatRatesCouldntBeSaved:
      "Non è stato possibile salvare le aliquote IVA. Controllale e riprova.",
    theNewVatRatesAreUsed: "Le nuove aliquote IVA valgono da oggi.",
    theStandardRateIsFromToday: "L'aliquota ordinaria è del {to}% da oggi.",
    theReducedRateIsFromToday: "L'aliquota ridotta è del {to}% da oggi.",
    vatRates: "Aliquote IVA",
    theseAreUsedToWorkOut: "Servono a calcolare l'IVA sulle fatture.",
    theNurseryIsntRegisteredForVat:
      "Il vivaio non ha partita IVA, quindi le fatture non la applicano. Queste aliquote restano pronte per quando servirà.",
    standardRate: "Aliquota ordinaria (%)",
    reducedRate: "Aliquota ridotta (%)",
    theZeroRateIsAlways0:
      "L'aliquota zero è sempre 0%, quindi non c'è nulla da impostare.",
    changeTheRates: {
      one: "Cambia l'aliquota",
      other: "Cambia le aliquote",
    },
    keepTheRatesAsTheyAre: {
      one: "Lascia il {from}%",
      other: "Lascia le aliquote come sono",
    },
    saveTheVatRates: "Salva le aliquote IVA",
    aNewRateIsUsedFrom:
      "Una nuova aliquota vale da oggi. Le fatture già emesse mantengono quella con cui sono state calcolate.",
    earlierRates: "Aliquote precedenti",
  },
  jobs: {
    everyWeeks: {
      one: "Ogni {count} settimana",
      other: "Ogni {count} settimane",
    },
    everyDays: {
      one: "Ogni {count} giorno",
      other: "Ogni {count} giorni",
    },
    aphaRegistrationCheck30April: "Controllo registrazione APHA (30 aprile)",
    checkYourRegistrationDetailsWithApha:
      "Controlla i dati di registrazione con l'APHA",
    confirmYourRegistrationDetailsPlantTypes:
      "Conferma all'APHA i dati di registrazione, i tipi di piante e le sedi ogni anno entro il 30 aprile.",
    staffPlantHealthTraining1March:
      "Formazione fitosanitaria del personale (1 marzo)",
    reviewStaffPlantHealthTraining:
      "Rivedi la formazione fitosanitaria del personale",
    makeSureEveryoneHandlingPlantsKnows:
      "Assicurati che chiunque tocchi le piante sappia riconoscere parassiti e malattie e cosa fare se sospetta un problema soggetto a denuncia (un parassita o una malattia grave da segnalare all'APHA).",
    pestAndDiseasePlan1March: "Piano parassiti e malattie (1 marzo)",
    reviewSuspectedPestAndDiseasePlan:
      "Rivedi il piano per i sospetti di parassiti e malattie",
    reviewWhoContactsApha03001000:
      "Rivedi chi contatta l'APHA (0300 1000 313) e come si isolano le piante colpite se si sospetta un parassita o una malattia soggetti a denuncia (da segnalare all'APHA).",
    jobsCouldntBeLoadedJustNow:
      "Non è stato possibile caricare le attività. Riprova tra un momento.",
    saved: "{title}: salvataggio riuscito.",
    pleaseGiveTheJobAName:
      "Dai un nome all'attività e indica ogni quanto torna, da una volta al giorno a una volta l'anno.",
    stopItWontComeUpAgain:
      'Terminare "{title}"? Non comparirà più, ma quanto fatto resta registrato.',
    thatJobCouldntBeStoppedJust:
      "Non è stato possibile terminare l'attività. Riprova.",
    everyYearOn: "Ogni anno il {date}",
    everyWeek: "Ogni settimana",
    everyDay: "Ogni giorno",
    job: "Attività",
    ownerOnly: "{title} (solo titolare)",
    howOften: "Ogni quanto",
    where: "Dove",
    anywhere: "Ovunque",
    nextDue: "Prossima volta",
    due: "{nextDue} (da fare)",
    lastDone: "Ultima volta",
    notYet: "Non ancora",
    change: "Modifica {title}",
    jobs: "Attività",
    repeatingJobs: "le attività che si ripetono",
    jobsThatComeRoundAgainSuch:
      'Attività che tornano, come annaffiare, concimare o trattare. Compaiono in "Registra lavoro" quando è il momento, e chiunque può spuntare quelle normali. Le attività "Solo per il titolare" restano nascoste al personale e solo i titolari possono spuntarle. Poi la data successiva avanza da sola.',
    addAJob: "Aggiungi un'attività",
    loadingJobs: "Caricamento delle attività…",
    placesCouldntBeLoadedJustNow:
      "Non è stato possibile caricare gli spazi, quindi per ora non puoi sceglierne uno per l'attività.",
    changeTheJob: "Modifica l'attività",
    quickYearlyRemindersForTheOwner:
      "Promemoria annuali rapidi per il titolare:",
    what: "Cosa",
    waterHouse1: "Annaffiare la serra 1",
    everyFewDaysOrWeeks: "Ogni pochi giorni o settimane",
    everyYearOnADate: "Ogni anno in una data",
    day: "Giorno",
    month: "Mese",
    n29FebruaryMovesTo28February:
      "Il 29 febbraio diventa il 28 febbraio negli anni non bisestili.",
    every: "Ogni",
    daysOrWeeks: "Giorni o settimane",
    days: "giorni",
    weeks: "settimane",
    onlyForTheOwner: "Solo per il titolare",
    staffWontSeeThisJobOn:
      'Il personale non vedrà questa attività in "Registra lavoro" né negli avvisi, e solo il titolare può spuntarla.',
    whereOptional: "Dove (facoltativo)",
    pickAValidDayAndMonth:
      "Scegli un giorno e un mese validi per questa attività annuale.",
    enterHowOftenThisJobComes:
      "Indica ogni quanto torna questa attività, da 1 a 365 giorni.",
    addThisJob: "Aggiungi questa attività",
    stop: "Termina {title}",
    stopTheJob: "Termina l'attività",
    thereAreNoJobsYet:
      'Non ci sono ancora attività. Aggiungi quello che fai di continuo, come annaffiare o concimare. Ognuna appare in "Registra lavoro" il giorno in cui va fatta.',
    repeatingJobs2: "Attività che si ripetono",
    ownerOnly2: "Solo titolare",
    nextDue2: "prossima volta {nextDue} (da fare)",
    next: "prossima volta {nextDue}",
    lastDoneBy: "Ultima volta {lastDoneOn}, da {lastDoneBy}",
    lastDone2: "Ultima volta {lastDoneOn}",
    jobs2: "attività",
    dayByPerson: "{day}, da {person}",
  },
} as const;
