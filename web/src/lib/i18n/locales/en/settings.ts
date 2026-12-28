export const settings = {
  assistantSettings: {
    usingFree: "You're using {model}, which is free. It can't read photos.",
    usingFreeReadsPhotos:
      "You're using {model}, which is free, and it reads photos.",
    usingUnder:
      "You're using {model}, which costs under 0.1¢ a question. It can't read photos.",
    usingUnderReadsPhotos:
      "You're using {model}, which costs under 0.1¢ a question, and it reads photos.",
    usingAbout:
      "You're using {model}, which costs about {cents}¢ a question. It can't read photos.",
    usingAboutReadsPhotos:
      "You're using {model}, which costs about {cents}¢ a question, and it reads photos.",
    thisMonth: "{amount} this month",
    thisMonthQuestions: {
      one: "{amount} this month, {count} question",
      other: "{amount} this month, {count} questions",
    },
    theAiAssistantSettingsCouldntBe:
      "The AI assistant settings couldn't be loaded.",
    openroutersListOfModelsCouldntBe:
      "OpenRouter's list of models couldn't be fetched. Try again later.",
    under01AQuestion: "under 0.1¢ a question",
    aboutAQuestion: "about {each}¢ a question",
    thatKeyDoesntLookRightOpenrouter:
      "That key doesn't look right. OpenRouter keys start sk-or-.",
    yourAiAssistantSettingsCouldntBe:
      "Your AI assistant settings couldn't be saved just now. Please try again.",
    theKeyHasBeenTakenAway:
      "The key has been taken away, so Ask Hortiplanner is off until you add another.",
    saved: "Saved.",
    aiAssistant: "AI assistant",
    askHortiplannerAnswersQuestionsAboutPlants:
      "Ask Hortiplanner answers questions about plants and the nursery's records, and looks at photos of plants, using an AI model you choose through OpenRouter. You pay OpenRouter for what it uses; Hortiplanner adds nothing.",
    loadingAiAssistantSettings: "Loading AI assistant settings…",
    openrouterKey: "OpenRouter key",
    aKeyIsSaved: "A key is saved.",
    noKeyHasBeenAddedYet: "No key has been added yet.",
    itHasSpentOfItsLimit: "It has spent ${spent} of its ${limit} limit.",
    itHasSpentWithNoLimit: "It has spent ${spent}, with no limit set.",
    gettingAKey: "Getting a key",
    signUpAtOpenrouterAndAdd: "Sign up at OpenRouter and add some credit.",
    goToOpenrouter: "Go to OpenRouter",
    createAKeyAndGiveIt:
      "Create a key, and give it a monthly limit you're happy with.",
    pasteItHereItsKeptEncrypted:
      "Paste it here. It's kept encrypted and never shown again.",
    key: "Key",
    savedLeaveBlankToKeepIt: "Saved. Leave blank to keep it.",
    skOr: "sk-or-…",
    takeTheKeyAway: "Take the key away",
    whoCanAsk: "Who can ask",
    staffCanAskTooNotOnly: "Staff can ask too, not only you",
    eachPersonCanAskUpTo:
      "Each person can ask up to 40 questions an hour. The real cap on spending is the limit you set on the key at openrouter.ai. By default, the AI never sees customers, money or who recorded the work, though notes are sent as typed. Hortiplanner shows you what each person's questions have cost, but never what was asked. When people sign in as themselves, their conversations are kept for them alone, and you can't open them. They are in the database and its backups.",
    allowAskHortiplannerToReadNursery:
      "Allow Ask Hortiplanner to read nursery finances and buying records (owner only)",
    offByDefaultWhenTurnedOn:
      "Off by default. When turned on, Ask Hortiplanner can answer your questions about Money ledgers, purchases, trade invoice summaries, batch costings, supplier contact details, and issued plant passports or consignments when you are signed in as the owner on your own device. Staff and shared-device PIN sessions never see this data, and customer email, phone, and postal address details are never sent.",
    model: "Model",
    youreUsing: "You're using {model}.",
    chooseOneThenPressSaveEvery:
      "Choose one, then press Save. Every model listed can look things up.",
    claudeGeminiGpt: "claude, gemini, gpt…",
    onlyOnesThatReadPhotos: "Only ones that read photos",
    readsPhotos: "{item} · reads photos",
    noModelsMatchThat: "No models match that.",
    spentByEachPerson: "Spent by each person",
    inAll: "{inAll} in all",
    nobodyHasAskedAnythingYet: "Nobody has asked anything yet.",
    theseAreInUsDollarsBecause:
      "These are in US dollars, because that's how OpenRouter charges. Everyone who can ask sees what their own questions have cost.",
  },
  importSpreadsheet: {
    fileHasRows: {
      one: "{file} has {count} row. Check which column each heading goes in.",
      other:
        "{file} has {count} rows. Check which column each heading goes in.",
    },
    rowsLeftOut: {
      one: "Row {rows} is being left out.",
      other: "Rows {rows} are being left out.",
    },
    broughtIn: {
      Plants: {
        one: "{count} plant was brought in from {file}.",
        other: "{count} plants were brought in from {file}.",
      },
      Suppliers: {
        one: "{count} supplier was brought in from {file}.",
        other: "{count} suppliers were brought in from {file}.",
      },
      Customers: {
        one: "{count} customer was brought in from {file}.",
        other: "{count} customers were brought in from {file}.",
      },
    },
    toBringIn: {
      Plants: {
        one: "{count} new plant to bring in.",
        other: "{count} new plants to bring in.",
      },
      Suppliers: {
        one: "{count} new supplier to bring in.",
        other: "{count} new suppliers to bring in.",
      },
      Customers: {
        one: "{count} new customer to bring in.",
        other: "{count} new customers to bring in.",
      },
    },
    notYet: {
      Plants: {
        one: "{count} new plant, but nothing will be saved until every row is right.",
        other:
          "{count} new plants, but nothing will be saved until every row is right.",
      },
      Suppliers: {
        one: "{count} new supplier, but nothing will be saved until every row is right.",
        other:
          "{count} new suppliers, but nothing will be saved until every row is right.",
      },
      Customers: {
        one: "{count} new customer, but nothing will be saved until every row is right.",
        other:
          "{count} new customers, but nothing will be saved until every row is right.",
      },
    },
    bringIn: {
      Plants: {
        one: "Bring in {count} plant",
        other: "Bring in {count} plants",
      },
      Suppliers: {
        one: "Bring in {count} supplier",
        other: "Bring in {count} suppliers",
      },
      Customers: {
        one: "Bring in {count} customer",
        other: "Bring in {count} customers",
      },
    },
    plants: "Plants",
    suppliers: "Suppliers",
    customers: "Customers",
    theSpreadsheetColumnsCouldntBeLoaded:
      "The spreadsheet columns couldn't be loaded just now. Please try again in a moment.",
    thatFileHasNoRowsUnder:
      "That file has no rows under its headings. Save the spreadsheet as CSV and try again.",
    someOfTheseWereAddedBy:
      "Some of these were added by someone else just now. Please check them again.",
    upTo2000RowsCan: "Up to 2,000 rows can be brought in at once.",
    thoseRowsCouldntBeCheckedPlease:
      "Those rows couldn't be checked. Please try again.",
    bringInFromASpreadsheet: "Bring in from a spreadsheet",
    saveTheSpreadsheetAsCsvFirst:
      "Save the spreadsheet as CSV first (in Excel, Numbers or Google Sheets: Export or Download, then CSV). The first row should be the column headings. Anything already recorded is left as it is.",
    whatsInIt: "What's in it?",
    chooseTheSpreadsheetCsv: "Choose the spreadsheet (CSV)",
    optional: "{field} (optional)",
    notInTheSpreadsheet: "Not in the spreadsheet",
    column: "Column {index}",
    matchMoreColumnsMore: "Match more columns ({count} more)",
    chooseTheColumnFor: "Choose the column for {missing}.",
    areAlreadyRecordedAndWillBe: {
      one: "1 is already recorded and will be left as it is.",
      other: "{count} are already recorded and will be left as they are.",
    },
    row: "Row {row}:",
    putThemRightInTheSpreadsheet:
      "Put them right in the spreadsheet and choose it again, or leave those rows out.",
    leaveOutThoseRows: "Leave out those rows",
    checkTheRows: "Check the rows",
  },
  staff: {
    signsInWith: {
      password: "They sign in with a password.",
      passkey: "They sign in with a passkey.",
      staffLogin: "They sign in with the staff login.",
      passwordOrPasskey: "They sign in with a password or a passkey.",
      passwordOrStaffLogin: "They sign in with a password or the staff login.",
      passkeyOrStaffLogin: "They sign in with a passkey or the staff login.",
      anyOfThem: "They sign in with a password, a passkey or the staff login.",
    },
    theStaffListCouldntBeLoaded: "The staff list couldn't be loaded.",
    nobodySignsInSoEveryDevice:
      "Nobody signs in, so every device goes straight in as the nursery team.",
    everyoneSignsInByTappingTheir: "Everyone signs in by tapping their name.",
    eachPersonSignsInTheWay:
      "Each person signs in the way you set for them here.",
    everyoneNeedsAPasswordPasskeyOr:
      "Everyone needs a password, passkey or staff login.",
    theQrCodeCouldntBeDrawn:
      "The QR code couldn't be drawn just now, so share or copy the link instead.",
    yourHortiplannerInvitation: "Your Hortiplanner invitation",
    aPinMustBe4To: "A PIN must be 4 to 6 digits.",
    aPasswordMustBeAtLeast: "A password must be at least 8 characters.",
    theyTapTheirName: "They tap their name.",
    theySignInByTappingTheir: "They sign in by tapping their name.",
    tappingTheirNameIsTurnedOff:
      "Tapping their name is turned off, so give them a password or a PIN.",
    theySignInWithAShared: "They sign in with a shared-device PIN only.",
    theyCantSignInYet: "They can't sign in yet.",
    someoneWithThatNameIsAlready:
      "Someone with that name is already on the list.",
    thatPersonCouldntBeAddedJust:
      "That person couldn't be added just now. Please try again.",
    hasBeenAdded: "{addedName} has been added.",
    thatInvitationCouldntBeMadeJust:
      "That invitation couldn't be made just now. Please try again.",
    theirNewPinHasBeenSaved: "Their new PIN has been saved.",
    thatPinCouldntBeSavedJust:
      "That PIN couldn't be saved just now. Please try again.",
    theirPasswordHasBeenSaved: "Their password has been saved.",
    thatPasswordCouldntBeSavedJust:
      "That password couldn't be saved just now. Please try again.",
    thatTuneIsTooBigUse: "That tune is too big. Use a clip under 4 MB.",
    thatFileCantBePlayedOn:
      "That file can't be played on a phone. Use an MP3, M4A or WAV.",
    theTuneCouldntBeSavedPlease:
      "The tune couldn't be saved. Please try again.",
    theSignInTuneHasBeen: "The sign-in tune has been saved.",
    thatPictureCouldntBeSavedPlease:
      "That picture couldn't be saved. Please use a photo.",
    theirPictureHasBeenSaved: "Their picture has been saved.",
    theirPictureHasBeenRemoved: "Their picture has been removed.",
    thePictureCouldntBeRemovedPlease:
      "The picture couldn't be removed. Please try again.",
    theirSignInTuneHasBeen: "Their sign-in tune has been removed.",
    theTuneCouldntBeRemovedPlease:
      "The tune couldn't be removed. Please try again.",
    nowSignsInByTappingTheir: "{name} now signs in by tapping their name.",
    thatCouldntBeChangedJustNow:
      "That couldn't be changed just now. Please try again.",
    willSignInByTappingTheir:
      "{name} will sign in by tapping their name, with no password. Anyone on the nursery network could do the same.",
    isBackOnTheListSend:
      "{name} is back on the list. Send a new invitation or set a password or shared-device PIN so they can sign in again.",
    thatPersonCouldntBeRestoredJust:
      "That person couldn't be restored just now. Please try again.",
    personalDetailsAndAskHortiplannerConversatio:
      "Personal details and Ask Hortiplanner conversations for {name} have been removed. Their name was kept because UK plant passport records refer to them.",
    theirPersonalDetailsAndAskHortiplanner:
      "Their personal details and Ask Hortiplanner conversations have been removed, and their name has been replaced.",
    thosePersonalDetailsCouldntBeRemoved:
      "Those personal details couldn't be removed just now. Please try again.",
    removeSAskHortiplannerConversationsAnd:
      "Remove {name}'s Ask Hortiplanner conversations and personal details? Because plant passport records refer to them, their name will be kept for statutory traceability.",
    removeSPersonalDetailsAndAsk:
      'Remove {name}\'s personal details and Ask Hortiplanner conversations, and replace their name on past work with "Former staff member"? This cannot be undone.',
    hasLeftTheirPasswordSharedDevice:
      "Has {name} left? Their password, shared-device PIN, passkeys, staff login, picture, tune and any API tokens will be cleared, and they won't be able to sign in.",
    thereMustAlwaysBeAtLeast: "There must always be at least one active owner.",
    youCantRemoveYourOwnAccount: "You can't remove your own account.",
    thatPersonCouldntBeMarkedAs:
      "That person couldn't be marked as left just now. Please try again.",
    nowHasOwnerAccess: "{name} now has owner access.",
    removedOwnerAccessFrom: "Removed owner access from {name}.",
    giveThisPersonAPasswordPasskey:
      "Give this person a password, passkey or staff login first before making them an owner.",
    theirOwnerAccessCouldntBeChanged: "Their owner access couldn't be changed.",
    theirOwnerAccessCouldntBeChanged2:
      "Their owner access couldn't be changed. Please try again.",
    staff: "Staff",
    addAPerson: "Add a person",
    loadingStaff: "Loading staff…",
    youCanChangeThisForThe:
      "{level} You can change this for the whole nursery under Signing in.",
    goToSigningIn: "Go to Signing in",
    name: "Name",
    howTheySignIn: "How they sign in",
    justTapTheirName: "Just tap their name",
    aPasswordYouGiveThem: "A password you give them",
    sendThemAnInvitation: "Send them an invitation",
    addAndInviteThem: "Add and invite them",
    passwordAtLeast8Characters: "Password (at least 8 characters)",
    pinForASharedPhoneOr:
      "PIN for a shared phone or tablet (4 to 6 digits, optional)",
    addThisPerson: "Add this person",
    letThemScanThisWithTheir:
      "Let them scan this with their phone, or send them the link. It works once, for 7 days.",
    qrCodeOfTheInvitationLink: "QR code of the invitation link",
    share: "Share",
    copied: "Copied",
    copyLink: "Copy link",
    owner: "Owner",
    newPin: "New PIN",
    savePin: "Save PIN",
    newPasswordAtLeastCharacters: "New password (at least {value} characters)",
    savePassword: "Save password",
    picture: "Picture",
    itsShownBesideTheirNameWhen:
      "It's shown beside their name when they sign in, on a shared device and here. They can change it themselves under My account.",
    changeThePicture: "Change the picture",
    chooseAPicture: "Choose a picture",
    removeThePicture: "Remove the picture",
    signInTune: "Sign-in tune",
    itPlaysOnSDeviceEach:
      "It plays on {name}'s device each time they sign in, and they can turn it off. It can be an MP3, M4A or WAV file of up to 4 MB.",
    changeTheTune: "Change the tune",
    chooseATune: "Choose a tune",
    savingTheTune: "Saving the tune…",
    playIt: "Play it",
    removeTheTune: "Remove the tune",
    invitationFor: "Invitation for {name}",
    inviteByPhone: "Invite by phone",
    setPassword: "Set password",
    signInByNameOnly: "Sign in by name only",
    pictureAndTune: "Picture and tune",
    aTuneIsSet: ", a tune is set",
    markAsLeft: "Mark as left",
    makeOwner: "Make owner",
    removeOwnerAccess: "Remove owner access",
    removeOwnerAccessFromTheyWill:
      "Remove owner access from {name}? They will still be able to record daily nursery work, but will lose access to finances, settings and changing lists.",
    makeAnOwnerTheyWillBe:
      "Make {name} an owner? They will be able to manage places, plants, finances, invoices, staff and settings.",
    confirmRemoval: "Confirm removal",
    confirmMakeOwner: "Confirm make owner",
    peopleWhoHaveLeft: "People who have left",
    welcomeBack: "Welcome back",
    removePersonalDetails: "Remove personal details",
    personalDetailsRemoved: "Personal details removed.",
    personalDetailsRemovedTheirNameIs:
      "Personal details removed. Their name is kept because plant passport records refer to it.",
  },
  printing: {
    inASentence: {
      PlantLabel: "plant labels",
      ContainerLabel: "tray labels",
      BenchCard: "bench cards",
      PlantPassport: "plant passports",
      PackagePassport: "package passports",
      PlaceLabel: "place labels",
      Invoice: "trade invoices",
    },
    zplZebraCitizenAndPrintersThat:
      "ZPL: Zebra, Citizen and printers that copy it",
    tsplTscAndPrintersThatCopy: "TSPL: TSC and printers that copy it",
    plantLabels: "Plant labels",
    plant: "Plant",
    trayLabels: "Tray labels",
    tray: "Tray",
    benchCards: "Bench cards",
    benchCard: "Bench card",
    plantPassports: "Plant passports",
    passport: "Passport",
    packagePassports: "Package passports",
    packagePassport: "Package passport",
    placeLabels: "Place labels",
    place: "Place",
    selfAdhesiveSticker: "Self-adhesive sticker",
    stickInSoilTag: "Stick-in soil tag",
    loopLockTieTag: "Loop-lock tie tag",
    benchCardOrTag: "Bench card or tag",
    gapOrNotchBetweenLabels: "Gap or notch between labels",
    blackMarkOnTheBacking: "Black mark on the backing",
    continuousRollNoGaps: "Continuous roll (no gaps)",
    thermalTransferResinRibbon: "Thermal transfer (resin ribbon)",
    directThermalNoRibbonIndoor: "Direct thermal (no ribbon, indoor)",
    zebraZt230203DpiEthernet: "Zebra ZT230 (203 dpi, Ethernet)",
    industrialMetalPrinterTakes76Mm:
      "Industrial metal printer. Takes 76 mm cores, 450 m resin ribbons and stiff stick-in soil tags.",
    zebraZt230: "Zebra ZT230",
    zebraZt230Zt410300DpiEthernet: "Zebra ZT230 / ZT410 (300 dpi, Ethernet)",
    highResolutionIndustrialZebraForFine:
      "High-resolution industrial Zebra for fine text, dense QR codes and large rolls.",
    zebraZt300Dpi: "Zebra ZT (300 dpi)",
    zebraGx430tZd421t300Dpi: "Zebra GX430t / ZD421t (300 dpi)",
    compactDesktopZebraForPotStickers:
      "Compact desktop Zebra for pot stickers and plant passports.",
    pottingBenchZebra: "Potting bench Zebra",
    tscTe310Ttp345300Dpi: "TSC TE310 / TTP-345 (300 dpi, TSPL)",
    aDesktopPrinterThatTakes300:
      "A desktop printer that takes 300 m resin ribbons and uses TSPL.",
    tscLabelPrinter: "TSC label printer",
    citizenClS631300DpiZpl: "Citizen CL-S631 (300 dpi, ZPL)",
    aMetalPrinterThatTakes360:
      "A metal printer that takes 360 m ribbons and thick stick-in tags. It speaks Zebra's language (ZPL).",
    citizenClS631: "Citizen CL-S631",
    usbPrinterViaRaspberryPiP910nd: "USB printer via Raspberry Pi (p910nd)",
    connectsAUsbLabelPrinterThrough:
      "Connects a USB label printer through a Raspberry Pi on port 9100, 9101 or 9102.",
    benchPrinterPi: "Bench printer (Pi)",
    otherNetworkLabelPrinter: "Other network label printer",
    chooseTheLanguageResolutionAndPort:
      "Choose the language, resolution and port yourself.",
    n200MicronPvcSoilTags76:
      "200 micron PVC soil tags, 76 mm core, 25 mm tip kept clear",
    bluepoint9825MmStickIn: "Bluepoint 98 × 25 mm stick-in tags",
    n110Mm300MFullResin: "110 mm × 300 m full resin (outside wound)",
    leavesThePointed25MmSoil:
      "Leaves the pointed 25 mm soil tip blank so names and prices stay above the compost.",
    polyTacWetWaterproofPotTray:
      "Poly-Tac Wet waterproof pot & tray stickers, 45 mm core",
    bluepoint5134MmPotStickers: "Bluepoint 51 × 34 mm pot stickers",
    waterproofGlossSyntheticLabelsMadeTo:
      "Waterproof gloss synthetic labels made to stick on damp pots.",
    standardWaterproofPolypropylenePotTrayAnd:
      "Standard waterproof polypropylene pot, tray and passport roll",
    n5025MmPolypropyleneLabels: "50 × 25 mm polypropylene labels",
    fullResinRibbonOutsideWound: "Full resin ribbon (outside wound)",
    wideWaterproofSyntheticStickersForBench:
      "Wide waterproof synthetic stickers for bench cards and packages",
    n100149MmBenchPackageLabels: "100 × 149 mm bench & package labels",
    slim19MmPvcStickIn:
      "Slim 19 mm PVC stick-in soil tags with 25 mm tip kept clear",
    n10019MmSlimStickIn: "100 × 19 mm slim stick-in tags",
    mm: "{widthMm} × {heightMm} mm",
    checkThatTheNameAndPrice:
      "Check that the name and price are crisp, then rub the ink with a wet thumb.",
    scanTheSquareCodeWithA:
      "Scan the square code with a phone or USB scanner to check that it reads.",
    checkThatThePricesAndCare:
      "Check that the prices and care notes can be read a step away.",
    checkThatEveryPartFromA:
      "Check that every part from A to D is clear and complete.",
    checkThatEveryPlantIsListed:
      "Check that every plant is listed with its own passport details.",
    scanTheSquareCodeFromAs:
      "Scan the square code from as far away as people will stand.",
    thisKindIsMadeForA:
      "This kind is made for a wider roll, such as 100 × 149 mm, so it may be too small to read here.",
    aPlaceLabelIsEasierTo:
      "A place label is easier to scan on a wider roll, such as 100 × 149 mm.",
    itsSwitchedOnAndAnsweringIt:
      "It's switched on and answering. It can't tell Hortiplanner about its labels or ribbon, so please check those by eye.",
    itHasRunOutOfLabels: "It has run out of labels.",
    itHasRunOutOfRibbon: "It has run out of ribbon.",
    itsPrintHeadIsOpen: "Its print head is open.",
    itsPaused: "It's paused.",
    itsPrintHeadIsTooHot: "Its print head is too hot.",
    itsPrintHeadIsTooCold: "Its print head is too cold.",
    itsMemoryIsFull: "Its memory is full.",
    labelsAreWaitingToPrint: {
      one: "1 label is waiting to print.",
      other: "{count} labels are waiting to print.",
    },
    itsReadyToPrintWithLabels:
      "It's ready to print, with labels and ribbon loaded.",
    itsReadyToPrintWithLabels2: "It's ready to print, with labels loaded.",
    prints: "Prints {here}.",
    noLabelsAreSentToThis: "No labels are sent to this printer yet.",
    printingHasntBeenMoved: "Printing hasn't been moved.",
    printingIsMovedMmRight: "Printing is moved {x} mm right.",
    printingIsMovedMmLeft: "Printing is moved {x} mm left.",
    printingIsMovedMmDown: "Printing is moved {y} mm down.",
    printingIsMovedMmUp: "Printing is moved {y} mm up.",
    printingIsMovedMmRightAnd:
      "Printing is moved {x} mm right and {y} mm down.",
    printingIsMovedMmRightAnd2: "Printing is moved {x} mm right and {y} mm up.",
    printingIsMovedMmLeftAnd: "Printing is moved {x} mm left and {y} mm down.",
    printingIsMovedMmLeftAnd2: "Printing is moved {x} mm left and {y} mm up.",
    mmTipSafeZone: "{deadZone} mm tip safe zone",
    mmSafeMargin: "{deadZone} mm safe margin",
    otherRollLoaded:
      "{printer} currently has {roll} ({rollWidth} × {rollHeight} mm) loaded, but this label is {width} × {height} mm. Change the roll under Settings > Printers > Adjust and test, or open the PDF instead.",
    tipKeptClear:
      "{printer} has {roll} loaded ({edge} mm safe zone). Hortiplanner will keep that tip clear automatically. You can choose this roll under Settings > Labels to see the blank tip in the preview.",
  },
  clearRecords: {
    typedWords: "clear everything",
    clearEveryRecordThisCantBe:
      "Clear every record? This can't be undone, apart from restoring a backup.",
    theRecordsCouldntBeCleared: "The records couldn't be cleared.",
    startAfresh: "Start afresh",
    thisClearsEveryPlantBatchTray:
      "This clears every plant, batch, tray, place, pot size, supplier, purchase, till taking, plant passport, customer and invoice, including example data.",
    itKeepsEveryonesSignInStaff:
      "It keeps everyone's sign-in, staff, shared devices, the nursery's details, logo and label designs. Plant passport records normally have to be kept for three years, so only do this before real records go in.",
    typeToConfirm: "Type {words} to confirm",
    clearAllRecords: "Clear all records",
  },
  labels: {
    plantName: "Plant name",
    latinName: "Latin name",
    careNotesSunWaterHardiness: "Care notes (sun, water, hardiness)",
    price: "Price",
    nurseryName: "Nursery name",
    plantLabel: "Plant label",
    sticksOnThePotOrPokes:
      "Sticks on the pot or pokes into the compost for customers to read, with the name and price.",
    bluepointPotSticker: "Bluepoint pot sticker",
    bluepointStickInTag: "Bluepoint stick-in tag",
    careSunWaterHardiness: "Care (sun, water, hardiness)",
    logo: "Logo",
    benchCard: "Bench card",
    standsOnTheSalesBenchTo:
      "Stands on the sales bench to be read from a step away, showing how to grow the plant and every pot price.",
    bluepointWideSticker: "Bluepoint wide sticker",
    prices: "Prices",
    trayLabel: "Tray label",
    goesOnATrayOrPot:
      "Goes on a tray or pot group so staff can scan it when recording work.",
    placeLabel: "Place label",
    goesOnABenchTunnelOr:
      "Goes on a bench, tunnel or bed so staff can scan it when moving trays.",
    plantPassport: "Plant passport",
    theSingleBatchUkPlantPassport:
      "The single-batch UK Plant Passport the nursery issues. Parts A to E sit in their own border.",
    theUkPlantPassportLayoutIs:
      "The UK Plant Passport layout is fixed by APHA rules, so Parts A to E stay clear and separate from marketing text.",
    printsOnAConsignmentBoxOr:
      "Prints on a consignment box or trolley as a multi-line UK Plant Passport.",
    thePackagePassportLayoutIsFixed:
      "The package passport layout is fixed by APHA rules. If a package needs several pages, Hortiplanner opens the full PDF so nothing is missed.",
    small: "Small",
    medium: "Medium",
    large: "Large",
    mm: "{width} × {height} mm",
    widthAndHeightMustEachBe:
      "Width and height must each be between {smallestSize} and {largestSize} mm.",
    theBlankEdgesMustLeaveAt:
      "The blank edges must leave at least {smallestPrintable} × {smallestPrintable} mm to print on.",
    most4InchLabelPrintersPrint:
      "Most 4-inch label printers print {widestPrint} mm wide at most, so the edges of a {width} mm label would be cut off.",
    mmOnTheLeft: "{left} mm on the left",
    mmOnTheRight: "{right} mm on the right",
    mmAtTheTop: "{top} mm at the top",
    mmAtTheBottom: "{bottom} mm at the bottom",
    leftBlank: "Left blank: {blank}.",
    noEdgesAreLeftBlank: "No edges are left blank.",
    mmIsTightForLinesLong:
      "{printableWidthMm} × {printableHeightMm} mm is tight for {enabledCount} lines. Long names shrink to fit, or you can hide a field or choose Small text for bolder print.",
    mmLeavesPlentyOfRoomFor: {
      one: "{printableWidthMm} × {printableHeightMm} mm leaves plenty of room for {count} line.",
      other:
        "{printableWidthMm} × {printableHeightMm} mm leaves plenty of room for {count} lines.",
    },
    labelStylesCouldntBeLoadedJust:
      "Label styles couldn't be loaded just now. Please try again in a moment.",
    theSampleLabelCouldntBeDrawn:
      "The sample label couldn't be drawn just now. Please try again in a moment.",
    theSampleLabelCouldntBeDrawn2:
      "The sample label couldn't be drawn just now. Please check the connection and try again.",
    yourLayoutIsSavedNewLabels:
      "Your {about} layout is saved. New labels use it now.",
    pleaseCheckTheSizeItCan:
      "Please check the size. It can be {smallestSize} to {largestSize} mm each way, with at least 15 × 15 mm left to print on.",
    sampleSentTo: "Sample {about} sent to {name}.",
    thatDidntPrint: "That didn't print.",
    couldNotReachTheServerTo:
      "Could not reach the server to test print. Check your connection and try again.",
    labels: "Labels",
    chooseTheSizeOfEachKind:
      "Choose the size of each kind of label and what's on it. Every label printed after you save uses the change.",
    goToPrinters: "Go to Printers",
    loadingLabelSettings: "Loading label settings…",
    labelRollsOrPrintersCouldntBe:
      "Label rolls or printers couldn't be loaded just now, so saved rolls and printers may not be shown.",
    whichLabel: "Which label",
    labelRoll: "Label roll",
    noRollChooseASizeInstead: "No roll, choose a size instead",
    theSizeComesFromTheRoll:
      "The size comes from the roll, so this label is {size}.",
    labelSize: "Label size",
    suggested: "{preset} ({note}, suggested)",
    suggested2: "{preset} (suggested)",
    anotherSize: "Another size…",
    widthMm: "Width (mm)",
    heightMm: "Height (mm)",
    measureOneLabelNotTheBacking:
      "Measure one label, not the backing paper. Width is across the roll.",
    margins: "Margins",
    leaveThePointedEndOfA:
      "Leave the pointed end of a stick-in tag blank, so nothing is printed on the part that goes in the compost. These are in millimetres.",
    left: "Left",
    right: "Right",
    top: "Top",
    bottom: "Bottom",
    textSize: "Text size",
    aLongNameShrinksAutomaticallySo:
      "A long name shrinks automatically so it never clips.",
    additionalItems: "Additional items",
    show: "Show",
    addALogoUnderNurseryDetails:
      "Add a logo under Nursery details for it to show on the label.",
    goToNurseryDetails: "Go to Nursery details",
    fillInTheNurserysNameUnder:
      "Fill in the nursery's name under Nursery details for it to show on the label.",
    save: "Save {about}",
    thisIsntSavedYetSoLabels:
      "This isn't saved yet, so labels print the old way until you save.",
    sending: "Sending…",
    saveAndTestOn: "Save and test on {name}",
    testOn: "Test on {name}",
    openTestPdf: "Open test PDF",
  },
  features: {
    sensorsAndClimate: "Sensors and climate",
    itsOnTurningItOffHides:
      "It's on. Turning it off hides Climate under Places and Sensors under Settings.",
    itsOffTurningItOnBrings:
      "It's off. Turning it on brings back Climate under Places and Sensors under Settings.",
    whileItsOffReadingsThatSensors:
      "While it's off, readings that sensors send in are turned away.",
    placesMap: "Places map",
    itsOnTurningItOffHides2:
      "It's on. Turning it off hides the map step when adding a place, the map on each place's page and Map under Settings with its satellite pictures.",
    itsOffTurningItOnBrings2:
      "It's off. Turning it on brings back the map step when adding a place, the map on each place's page and Map under Settings with its satellite pictures.",
    plantPassports: "UK plant passports",
    itsOnTurningItOffHides3:
      "It's on. Turning it off hides passports on trays, issuing them, received passports, Plant passports in the sidebar, the plant health check and consignments under + New, Xylella checks, suppliers' passport numbers and the authorisation renewal reminder.",
    itsOffTurningItOnBrings3:
      "It's off. Turning it on brings back passports on trays, issuing them, received passports, Plant passports in the sidebar, the plant health check and consignments under + New, Xylella checks, suppliers' passport numbers and the authorisation renewal reminder.",
    motherPlants: "Mother plants",
    itsOnTurningItOffHides4:
      "It's on. Turning it off hides Mother plants under Plants and choosing a mother for cuttings in New batch.",
    itsOffTurningItOnBrings4:
      "It's off. Turning it on brings back Mother plants under Plants and choosing a mother for cuttings in New batch.",
    mothersAlreadyRecordedStillShowOn:
      "Mothers already recorded still show on their batches.",
    jobs: "Jobs",
    itsOnTurningItOffHides5:
      "It's on. Turning it off hides the jobs due on Record work, the list of all the jobs and the late jobs reminder.",
    itsOffTurningItOnBrings5:
      "It's off. Turning it on brings back the jobs due on Record work, the list of all the jobs and the late jobs reminder.",
    tradeInvoices: "Trade invoices",
    itsOnTurningItOffHides6:
      "It's on. Turning it off hides Trade invoices under Selling, the overdue invoices reminder and invoiced plants in Consignments.",
    itsOffTurningItOnBrings6:
      "It's off. Turning it on brings back Trade invoices under Selling, the overdue invoices reminder and invoiced plants in Consignments.",
    supplierInvoices: "Supplier invoices",
    itsOnTurningItOffHides7:
      "It's on. Turning it off hides Supplier invoices under Buying and what's owed to suppliers.",
    itsOffTurningItOnBrings7:
      "It's off. Turning it on brings back Supplier invoices under Buying and what's owed to suppliers.",
    batchPhotos: "Batch photos",
    itsOnTurningItOffHides8:
      "It's on. Turning it off hides the strip of photos on trays, in Edit batch and on the trace report.",
    itsOffTurningItOnBrings8:
      "It's off. Turning it on brings back the strip of photos on trays, in Edit batch and on the trace report.",
    askHortiplannerAi: "Ask Hortiplanner (AI)",
    itsOnTurningItOffHides9:
      "It's on. Turning it off hides Ask Hortiplanner everywhere and AI assistant under Settings.",
    itsOffTurningItOnBrings9:
      "It's off. Turning it on brings back Ask Hortiplanner everywhere and AI assistant under Settings.",
    itAlsoNeedsAnOpenrouterKey:
      "It also needs an OpenRouter key there before anyone can ask.",
    costs: "Costs",
    itsOnTurningItOffHides10:
      "It's on. Turning it off hides Costs and takings on each tray, the question about what a batch's seed or plants cost on a tray and in New batch, Costs to fill in, what the plants cost and made under Figures, the cost of potting under Seed store, Pot sizes, and the reminder about batches with no cost.",
    itsOffTurningItOnBrings10:
      "It's off. Turning it on brings back Costs and takings on each tray, the question about what a batch's seed or plants cost on a tray and in New batch, Costs to fill in, what the plants cost and made under Figures, the cost of potting under Seed store, Pot sizes, and the reminder about batches with no cost.",
    whileItsOffACostAlready:
      "While it's off, a cost already waiting on a phone is still saved when it's sent.",
    salesFromTrays: "Sales from trays",
    itsOnTurningItOffHides11: "It's on. Turning it off hides Sold on a tray.",
    itsOffTurningItOnBrings11:
      "It's off. Turning it on brings back Sold on a tray.",
    salesAlreadyRecordedStillShowIn:
      "Sales already recorded still show in each tray's history and on the trace report, and a sale waiting on a phone is still saved when it's sent.",
    sharedDevices: "Shared devices",
    itsOnTurningItOffHides12:
      "It's on. Turning it off hides Shared devices under Settings and the shared device PINs in My account and Staff.",
    itsOffTurningItOnBrings12:
      "It's off. Turning it on brings back Shared devices under Settings and the shared device PINs in My account and Staff.",
    whileItsOffADeviceAlready:
      "While it's off, a device already set up as a shared device shows the ordinary sign-in instead.",
    thatCouldntBeChangedPleaseTry:
      "That couldn't be changed. Please try again.",
    features: "Features",
    turnOffWhatTheNurseryDoesnt:
      "Turn off what the nursery doesn't use, so nobody sees it. It's hidden everywhere, for everyone, until it's turned back on. Nothing recorded is lost.",
    theseRulesAreForNurseries:
      "These rules are for nurseries in England and Wales. Your spray records are always kept. While this is off, they're in Treatments list under Plants.",
    passportsHeldByPlantHealthHold:
      "Plant passports can't be turned off while plants are on a plant health hold. Open the Plant health register to see which ones. When the hold has ended, you can turn this off.",
  },
  about: {
    bsd2Clause: "BSD 2-clause",
  },
  apiAccess: {
    yourApiTokensCouldNotBe: "Your API tokens could not be loaded right now.",
    yourBrowserCouldNotCopyThat:
      "Your browser could not copy that automatically. Select the text and copy it instead.",
    pleaseGiveThisTokenAName:
      "Please give this token a name so you remember what uses it.",
    thatTokenCouldNotBeCreated:
      "That token could not be created. Choose a shorter name and try again.",
    thatTokenCouldNotBeCreated2:
      "That token could not be created right now. Please try again.",
    revokeAnythingUsingThisTokenWill:
      'Revoke "{name}"? Anything using this token will lose access straight away.',
    thatTokenCouldNotBeRevoked:
      "That token could not be revoked. Please try again.",
    hasBeenRevokedAndCanNo:
      '"{name}" has been revoked and can no longer be used.',
    apiAccess: "API access",
    apiTokensLetAiAgentsAnd:
      "API tokens let AI agents and scripts connect to Hortiplanner through the built-in MCP endpoint or REST API under your owner account. Every change they make is kept in the nursery's change history, and tokens can never access account credentials, staff, nursery settings, AI keys, sensor keys, map keys, shared devices or other tokens. Any token can read customers, trade invoices, supplier invoices, money figures and exports, so only share one with tools you trust.",
    mcpEndpoint: "MCP endpoint",
    authorizationBearer: "Authorization: Bearer",
    pointYourAiClientAtThis:
      "Point your AI client at this Streamable HTTP address and send your token in an {authorizationBearer} header.",
    copiedMcpAddress: "Copied MCP address",
    copyMcpAddress: "Copy MCP address",
    yourNewTokenFor: "Your new token for {name}",
    copyThisTokenNowBecauseIt:
      "Copy this token now because it will not be shown again once you close this box or leave the page. Keep it somewhere safe like a password.",
    copiedToken: "Copied token",
    copyToken: "Copy token",
    iHaveSavedIt: "I have saved it",
    loadingApiTokens: "Loading API tokens…",
    createAToken: "Create a token",
    name: "Name",
    aiAgent: "AI agent",
    accessLevel: "Access level",
    readOnly: "Read only",
    readAndWrite: "Read and write",
    aReadOnlyTokenCannotChange:
      "A read-only token cannot change anything, but it can read all nursery records under your owner account through MCP and REST API GET routes, including customers, trade invoices, supplier invoices, money figures and the full nursery export.",
    aReadAndWriteTokenCan:
      "A read and write token can read all nursery records (including customers, trade invoices, supplier invoices, money figures and the full nursery export), enrich suppliers, logos, plants, seed packets and supplier links through MCP, and update nursery records through the owner REST API.",
    createApiToken: "Create API token",
    activeTokens: "Active tokens",
    youHaveNoActiveApiTokens:
      "You have no active API tokens yet. Create one using the form when you want to connect an AI agent or script.",
    thisTokenStartsWith: "This token starts with {text}.",
    youCreatedItAndItWas:
      "You created it {createdAt}, and it was last used {lastUsedAt}.",
    youCreatedItAndItHas:
      "You created it {createdAt}, and it has not been used yet.",
    revokeToken: "Revoke token",
    revokedTokens: "Revoked tokens",
    revoked: "Revoked",
    thisTokenStartedWith: "This token started with {text}.",
    itHadReadAndWriteAccess:
      "It had read and write access, was created {createdAt} and was revoked {revokedAt}.",
    itHadReadOnlyAccessWas:
      "It had read-only access, was created {createdAt} and was revoked {revokedAt}.",
  },
  confirmSignIn: {
    pleaseEnterYourPassword: "Please enter your password.",
    tooManyWrongTriesWait15:
      "Too many wrong tries. Wait 15 minutes before trying again.",
    thatPasswordIsntRightPleaseTry:
      "That password isn't right. Please try again.",
    youSignedInByTappingYour:
      "You signed in by tapping your name or on a shared device, so this session can't confirm a password. Sign out and sign in with your password or passkey instead.",
    thisAccountDoesntHaveAPassword:
      "This account doesn't have a password set. Sign out and sign in again with your passkey or external sign-in instead.",
    thisSessionCantConfirmYourPassword:
      "This session can't confirm your password. Sign out and sign in again.",
    weCouldntConfirmYourPasswordJust:
      "We couldn't confirm your password just now. Please try again.",
    youSignedInByTappingYour2:
      "You signed in by tapping your name or on a shared device, so passwords, staff access and sensitive settings can't be changed from this session. Sign out and sign in with your password or passkey instead.",
    itsMoreThanTenMinutesSince:
      "It's more than ten minutes since you signed in, so we need to check it's you. Enter your password to carry on.",
    yourPassword: "Your password",
    checking: "Checking…",
    confirmAndCarryOn: "Confirm and carry on",
    itsMoreThanTenMinutesSince2:
      "It's more than ten minutes since you signed in, so we need to check it's you. Please sign out, sign in again, and then try this once more.",
  },
  dataAndBackups: {
    backupDetailsCouldntBeLoadedJust:
      "Backup details couldn't be loaded just now. Please try again in a moment.",
    theExampleDataCouldntBeLoaded: "The example data couldn't be loaded.",
    theExampleDataHasBeenLoaded:
      "The example data has been loaded. Have a look round, because every screen has something in it now.",
    dataAndBackups: "Data and backups",
    checkingBackupsAndData: "Checking backups and data…",
    backups: "Backups",
    checking: "Checking…",
    hortiplannerHasntHeardFromItsBackups:
      "Hortiplanner hasn't heard from its backups yet.",
    onANewServerThatsExpected:
      "On a new server that's expected until the first hourly backup has run. If it carries on, ask whoever looks after the server.",
    backupsAreRunning: "Backups are running.",
    backupsMayHaveStoppedRecordsArent:
      "Backups may have stopped. Records aren't being protected until this is fixed, so tell whoever looks after the server.",
    lastBackup: "Last backup",
    none: "None",
    lastCopiedAway: "Last copied away",
    theServerBacksHortiplannerUpAnd:
      "The server backs Hortiplanner up and copies the backup to another computer. If either is more than a couple of hours late, the home screen says so.",
    takeEverythingOut: "Take everything out",
    thisDownloadsEveryRecordAtOnce:
      "This downloads every record at once, as a spreadsheet file for each of plants, batches, trays, all the work done, supplier invoices, trade invoices, passports, consignments and more. Photos stay in the backups.",
    downloadEverything: "Download everything",
    exampleData: "Example data",
    thisAddsMadeUpPlantsBatches:
      "This adds made-up plants, batches, places, suppliers, purchases and invoices, so you can see every screen filled in before real records go in.",
    loadExampleData: "Load example data",
    hortiplannerAlreadyHasPlantsOrBatches:
      "Hortiplanner already has plants or batches in it, so example data can't be added. Start afresh below to empty it first.",
    hortiplannerIsKeepingRealRecordsSo:
      "Hortiplanner is keeping real records, so example data and starting afresh are switched off. Plant passport records have to be kept for three years.",
  },
  emailSettings: {
    theEmailSettingsCouldntBeLoaded: "The email settings couldn't be loaded.",
    weekly: "Weekly",
    theSmtpPortMustBeA:
      "The SMTP port must be a whole number between 1 and 65535.",
    theseDigestEmailAddressesDoNot:
      "These digest email addresses do not look right: {invalid}.",
    thoseEmailSettingsCouldNotBe: "Those email settings could not be saved.",
    theSavedSmtpPasswordHasBeen: "The saved SMTP password has been cleared.",
    yourEmailAndAlertSettingsHave:
      "Your email and alert settings have been saved.",
    yourOutgoingMailSettingsHaveBeen:
      "Your outgoing mail settings have been saved.",
    saveYourEmailSettingsFirstThen:
      "Save your email settings first, then send a test.",
    enterAnEmailAddressToSend:
      "Enter an email address to send the test message to.",
    couldNotSendTheTestEmail: "Could not send the test email.",
    testEmailSentTo: "Test email sent to {recipients} ({sentAt}).",
    couldNotSendTheAlertDigest: "Could not send the alert digest.",
    alertDigestSentTo: "Alert digest sent to {recipients} ({sentAt}).",
    emailAlerts: "Email & alerts",
    connectAnOutgoingMailServerSo:
      "Connect an outgoing mail server so Hortiplanner can email you a daily or weekly list of what needs doing, and send your plant health checklist to other people.",
    loadingEmailSettings: "Loading email settings…",
    emailDisabledTrue: "Email:Disabled=true",
    sendingEmailIsTurnedOffOn:
      "Sending email is turned off on this server by environment configuration ({emailDisabledTrue}), so outgoing messages are blocked until it is turned back on.",
    outgoingMailIsCurrentlyUsingThe:
      "Outgoing mail is currently using the server's environment settings. Saving settings below will store your nursery's own SMTP details instead.",
    outgoingMailSmtp: "Outgoing mail (SMTP)",
    smtpMailServer: "SMTP mail server",
    smtpHost: "SMTP host",
    smtpExampleCom: "smtp.example.com",
    port: "Port",
    security: "Security",
    smtpSecurity: "SMTP security",
    starttlsPort587: "StartTLS (port 587)",
    sslOnConnectPort465: "SSL on connect (port 465)",
    unencryptedLocalRelayOnly: "Unencrypted (local relay only)",
    usernameOptional: "Username (optional)",
    nurseryExampleCom: "nursery@example.com",
    password: "Password",
    enterThePasswordAgainOrClear:
      "Enter the password again, or clear the saved password.",
    leaveBlankToKeepIt: "Leave blank to keep it.",
    enterSmtpPassword: "Enter SMTP password",
    passwordSaved: "Password saved.",
    noPasswordSavedYet: "No password saved yet.",
    clearSavedPassword: "Clear saved password",
    fromAddress: "From address",
    fromNameOptional: "From name (optional)",
    yourNurseryName: "Your nursery name",
    saving: "Saving...",
    saveEmailSettings: "Save email settings",
    sendATestEmail: "Send a test email",
    sendAQuickTestMessageTo:
      "Send a quick test message to make sure your mail server settings work as expected.",
    testRecipient: "Test recipient",
    ownerExampleCom: "owner@example.com",
    sendingTest: "Sending test...",
    sendTestEmail: "Send test email",
    sendingEmailIsTurnedOffOn2: "Sending email is turned off on this server.",
    scheduledAlertInspectionDigests: "Scheduled alert & inspection digests",
    scheduledAlertDigests: "Scheduled alert digests",
    emailAutomaticAlertsAndInspectionSummaries:
      "Email automatic alerts and inspection summaries",
    howOften: "How often",
    digestFrequency: "Digest frequency",
    daily: "Daily",
    digestRecipients: "Digest recipients",
    ownerExampleComColleagueExampleCom:
      "owner@example.com, colleague@example.com",
    add: "Add {name}",
    lastDigestSent: "Last digest sent {lastDigestSentAt}.",
    yourScheduledDigestSettingsHaveBeen:
      "Your scheduled digest settings have been saved.",
    saveDigestSettings: "Save digest settings",
    sendingDigest: "Sending digest...",
    sendDigestNow: "Send digest now",
    recentEmailsSent: "Recent emails sent",
    noEmailsHaveBeenSentFrom: "No emails have been sent from Hortiplanner yet.",
    sent: "Sent",
    failed: "Failed",
    to: "To {recipients}",
    connectAMailServerForAlerts:
      "Connect an outgoing mail server so Hortiplanner can email you a daily or weekly list of what needs doing.",
  },
  externalSignIn: {
    enterAnHttpsAddressAClient:
      "Enter an https address, a client ID and a client secret.",
    hortiplannerCouldntReachThatProviderCheck:
      "Hortiplanner couldn't reach that provider. Check the address.",
    thatAddressAnsweredButAsA:
      "That address answered, but as a different provider. Use the exact issuer address.",
    giveAnOwnerAPasswordOr:
      "Give an owner a password or passkey first. Otherwise nobody with owner rights could get back in.",
    staffLoginSettingsCouldntBeLoaded:
      "Staff login settings couldn't be loaded just now. Please try again in a moment.",
    savedThisAppliesStraightAway: "Saved. This applies straight away.",
    thatDidntSavePleaseTryAgain: "That didn't save. Please try again.",
    everyoneWillNeedToConnectTheir:
      "Everyone will need to connect their staff login again, and anyone who only signs in that way may lose access. Carry on?",
    staffLogin: "Staff login",
    thisLetsStaffSignInWith:
      "This lets staff sign in with one shared login from an OpenID Connect provider, such as Authentik. Hortiplanner's own passkeys, passwords and shared-device PINs keep working alongside it.",
    loadingStaffLoginSettings: "Loading staff login settings…",
    offerThisOnTheSignIn: "Offer this on the sign-in page",
    providerAddress: "Provider address",
    httpsAuthExampleComApplicationO:
      "https://auth.example.com/application/o/hortiplanner/",
    clientId: "Client ID",
    clientSecret: "Client secret",
    enterTheClientSecret: "Enter the client secret",
    nameOnTheButton: "Name on the button",
    groupThatGetsOwnerRightsOptional: "Group that gets owner rights (optional)",
    redirectAddress: "Redirect address",
    addThisToTheApplicationAt: "Add this to the application at your provider.",
    theseComeFromTheServersSettings:
      "These come from the server's settings until you save here.",
  },
  labelCanvasEditor: {
    lavenderHidcote: "Lavender 'Hidcote'",
    lavandulaAngustifolia: "Lavandula angustifolia",
    fullSunLowWaterHardyH5: "Full sun · Low water · Hardy (H5)",
    min100MmRem: "min(100%, {width}mm, {value}rem)",
    preview: "Preview",
    dragLinesOnThisOrUse:
      "Drag lines on this {stockFormLabel}, or use the list underneath to show, hide and reorder them.",
    thisLayoutIsFixedByApha:
      "This layout is fixed by APHA rules, so Parts A to E stay clear and separate.",
    thisIsHowTheLabelWill: "This is how the label will look on the roll.",
    previewMode: "Preview mode",
    arrangeTheFields: "Arrange the fields",
    exactPrintPreview: "Exact print preview",
    chooseASizeAndBlankEdges:
      "Choose a size and blank edges that leave at least 15 × 15 mm to preview this label.",
    n0Mm: "0 mm",
    safeMm: "Safe ({top} mm)",
    soilTip: "Soil tip",
    safe: "Safe",
    header: "Header",
    logo: "[Logo]",
    previewLinesInside: "Preview lines inside {labelTitle}",
    prices: "Prices",
    n9Cm350: "9 cm £3.50",
    flipTipSideLeftToRight: "Flip tip side (left to right)",
    flipTipSideRightToLeft: "Flip tip side (right to left)",
    itemsOnThisLabelTopTo: "Items on this label, top to bottom",
    hidden: "Hidden",
    hide: "Hide {fieldLabel}",
    show: "Show {fieldLabel}",
    moveUp: "Move {fieldLabel} up",
    moveDown: "Move {fieldLabel} down",
    aSampleAsItWillPrint: "A sample {labelTitle} as it will print",
    tipSafeMm: "Tip safe ({right} mm)",
    sampleShownLargerThanActualSize:
      "Sample {labelTitle}, {size} (shown larger than actual size).",
    shadedEdgeStaysBlankForThe: "Shaded edge stays blank for the soil tip.",
    drawingASample: "Drawing a sample…",
  },
  labelRolls: {
    labelRollsCouldntBeLoadedJust:
      "Label rolls couldn't be loaded just now. Please try again in a moment.",
    theChangesToAreSaved: "The changes to {name} are saved.",
    isAddedChooseItOnThe:
      "{name} is added. Choose it on the printer's Adjust and test page when you load it.",
    youAlreadyHaveARollWith:
      "You already have a roll with that name. Please choose another.",
    pleaseCheckTheSizesWidthAnd:
      "Please check the sizes. Width and height can be 15 to 300 mm, and the blank edges must leave at least 15 × 15 mm to print on.",
    removeWillThenHaveNoRoll:
      "Remove {name}? {holders} will then have no roll chosen.",
    remove: "Remove {name}?",
    isRemoved: "{name} is removed.",
    couldntBeRemovedPleaseTryAgain:
      "{name} couldn't be removed. Please try again.",
    darkness: "Darkness {darkness}",
    speedInchesASecond: "Speed {speedIps} inches a second",
    mmCore: "{coreMm} mm core",
    change: "Change {name}",
    addARoll: "Add a roll",
    startFromARollWeAlready: "Start from a roll we already know",
    choosingOneFillsInTheForm:
      "Choosing one fills in the form below. You can change anything before you add it.",
    rollName: "Roll name",
    labelShape: "Label shape",
    widthAcrossTheRollMm: "Width across the roll (mm)",
    heightAlongTheRollMm: "Height along the roll (mm)",
    edgesToLeaveBlankMm: "Edges to leave blank (mm)",
    aStickInTagNeedsIts:
      "A stick-in tag needs its pointed end left blank, so the name and price stay above the compost. That's 25 mm on a Bluepoint 98 × 25 mm tag.",
    left: "Left",
    right: "Right",
    top: "Top",
    bottom: "Bottom",
    howThePrinterFindsEachLabel: "How the printer finds each label",
    gap: "Gap",
    gapOrMarkSizeMm: "Gap or mark size (mm)",
    printMethod: "Print method",
    moreAboutThisRollOptional: "More about this roll (optional)",
    darknessSpeedAndCoreSizeAre:
      "Darkness, speed and core size are optional, so you can leave them empty. Use a printer's Adjust and test page to find the right darkness.",
    ribbonToUseOptional: "Ribbon to use (optional)",
    resin110Mm300M: "Resin, 110 mm × 300 m",
    darkness0To30Optional: "Darkness, 0 to 30 (optional)",
    speedInInchesASecond1: "Speed in inches a second, 1 to 12 (optional)",
    n3Or4: "3 or 4",
    coreSizeInMmOptional: "Core size in mm (optional)",
    n76Or45: "76 or 45",
    notesOptional: "Notes (optional)",
    saveTheRoll: "Save the roll",
    addTheRoll: "Add the roll",
    labelRolls: "Label rolls",
    labelRolls2: "label rolls",
    keepTheRollsYouBuyHere:
      "Keep the rolls you buy here, so labels are drawn to fit them. When you load one, choose it on that printer's Adjust and test page.",
    goToPrinters: "Go to Printers",
    loadingLabelRolls: "Loading label rolls…",
    yourLabelRolls: "Your label rolls",
    loadedIn: "Loaded in {holders}",
    remove2: "Remove {name}",
    youHaventAddedAnyRollsYet:
      "You haven't added any rolls yet. Choose Add a roll to start from a roll we already know, or to type in the sizes of your own.",
  },
  mapSettings: {
    mapSettingsCouldntBeLoadedJust:
      "Map settings couldn't be loaded just now. Please try again in a moment.",
    replaceThePicturePlacesDrawnOn:
      "Replace the picture? Places drawn on it keep their outlines, so if the new one shows the nursery differently, redraw them.",
    thatPictureCouldntBeUsedUse:
      "That picture couldn't be used. Use a JPEG, PNG or WebP photo or plan.",
    thePictureHasBeenSavedAnd:
      "The picture has been saved, and places are drawn on it now.",
    thatChangeCouldntBeSavedJust:
      "That change couldn't be saved just now. Please try again.",
    placesAreDrawnOnYourPicture: "Places are drawn on your picture.",
    placesAreDrawnOnTheMap: "Places are drawn on the map.",
    removeThePicturePlacesDrawnOn:
      "Remove the picture? Places drawn on it stay recorded, and show again if a picture is added.",
    thePictureCouldntBeRemovedJust:
      "The picture couldn't be removed just now. Please try again.",
    thePictureHasBeenRemovedSo:
      "The picture has been removed, so places are drawn on the map.",
    theSatelliteKeyHasBeenSaved:
      "The satellite key has been saved, and the places map uses it now.",
    theSatelliteKeyHasBeenRemoved:
      "The satellite key has been removed, so the places map shows a street map.",
    thatDoesntLookLikeAnEsri: "That doesn't look like an Esri key.",
    map: "Map",
    thisSetsThePictureBehindThe:
      "This sets the picture behind the map under Places, where the nursery's places are drawn.",
    loadingMapSettings: "Loading map settings…",
    placesAreDrawnOnYourOwn: "Places are drawn on your own picture.",
    theMapIsShowingSatellitePictures:
      "The map is showing satellite pictures from Esri.",
    theMapIsShowingAStreet:
      "The map is showing a street map from OpenStreetMap. Add a satellite key or your own picture to draw around greenhouses.",
    satellitePictures: "Satellite pictures",
    theMapUnderPlacesShowsSatellite:
      "The map under Places shows satellite pictures from Esri with a free key. Without one it shows a street map.",
    gettingAKey: "Getting a key",
    signUpForAFreeArcgis:
      "Sign up for a free ArcGIS Location Platform account.",
    goToArcgis: "Go to ArcGIS",
    createAnApiKeyAndTick:
      "Create an API key and tick its basemap privileges, and geocoding to find places by address.",
    limitItToThisAddressSo:
      "Limit it to this address, {origin}, so it can't be used elsewhere.",
    pasteItHereTheFreeAllowance:
      "Paste it here. The free allowance is far more than a nursery uses.",
    esriApiKey: "Esri API key",
    saveKey: "Save key",
    removeKey: "Remove key",
    pasteAnEsriApiKeyAbove: "Paste an Esri API key above first.",
    yourOwnPicture: "Your own picture",
    noKeyUploadAnAerialPhoto:
      "No key? Upload an aerial photo, a drone shot or a plan of the nursery instead, and draw places on that. Places drawn on the picture and on the map are kept apart, as the two don't line up.",
    theNurseryFromAboveAsPlaces:
      "The nursery from above, as places are drawn on it",
    drawPlacesOn: "Draw places on",
    satelliteMap: "Satellite map",
    streetMap: "Street map",
    thisPicture: "This picture",
    replaceThePicture: "Replace the picture",
    uploadAPicture: "Upload a picture",
    removeThePicture: "Remove the picture",
  },
  nurseryDetails: {
    theNurserysDetailsCouldntBeLoaded:
      "The nursery's details couldn't be loaded.",
    theNurserysDetailsHaveBeenSaved: "The nursery's details have been saved.",
    aPlantHealthRegistrationNumberIs:
      "A plant health registration number is already saved, so it wasn't cleared. Reload the page to see it.",
    thoseDetailsCouldntBeSaved: "Those details couldn't be saved.",
    theLogoMustBeAPng: "The logo must be a PNG or JPEG picture under 2MB.",
    theNurserysLogoHasBeenUpdated: "The nursery's logo has been updated.",
    theLogoCouldntBeRemovedPlease:
      "The logo couldn't be removed. Please try again.",
    theNurserysLogoHasBeenRemoved: "The nursery's logo has been removed.",
    nurseryDetails: "Nursery details",
    theseAreShownOnInvoicesLabels:
      "These are shown on invoices, labels and plant passports.",
    loadingTheNurserysDetails: "Loading the nursery's details…",
    theNursery: "The nursery",
    name: "Name",
    soleTradersShouldIncludeTheirOwn:
      "Sole traders should include their own name as well as any trading name. Companies should use their registered company name.",
    address: "Address",
    phone: "Phone",
    email: "Email",
    website: "Website",
    plantHealthRegistrationNumber: "Plant health registration number",
    vatNumber: "VAT number",
    registeredForVatSoInvoicesCharge:
      "Registered for VAT, so invoices charge it",
    daysCustomersHaveToPay: "Days customers have to pay",
    howCustomersShouldPayYouOptional: "How customers should pay you (optional)",
    accountNameSortCodeAndAccount:
      "Account name, sort code and account number, or how you prefer to be paid",
    printedOnEveryInvoiceYouIssue:
      "Printed on every invoice you issue from now on.",
    countSpendingOnItemsThatArent:
      "Count spending on items that aren't for the nursery",
    doYouSellPlantsToBusinesses:
      "Do you sell plants to businesses, or online, by phone or by post?",
    yesToBusinessesByPostCourier:
      "Yes, or we move plants over 10 miles to another of our sites",
    noOnlyInPersonToHome: "No, only in person to home gardeners",
    areYouAuthorisedByAphaTo:
      "Are you authorised by APHA to issue UK plant passports?",
    inEnglandAndWalesThisIs:
      "In England and Wales this is two separate steps with APHA: first register as a professional operator, then apply for authorisation to issue plant passports. Registering online via eDomero is free (offline form AppAUTH costs £20.66). The annual inspection fee is £61.58 per 15 minutes (minimum £123.16).",
    yesAphaHasAuthorisedUsTo:
      "Yes, APHA has authorised us to issue UK plant passports",
    notYet: "Not yet",
    imNotSure: "I'm not sure",
    hortiplannerWontIssueUkPlantPassports:
      "Hortiplanner won't issue UK plant passports until you confirm APHA authorisation above.",
    registerAsAnOperatorGovUk: "Register as an operator (GOV.UK)",
    issuingPassportsGuideGovUk: "Issuing passports guide (GOV.UK)",
    plantHealthAuthorisationRenewsOn: "Plant health authorisation renews on",
    noRenewalDate: "No renewal date",
    hortiplannerRemindsYouSixWeeksBefore:
      "Hortiplanner reminds you six weeks before, so the inspection can be booked.",
    removeThePlantHealthRegistrationNumber:
      "Remove the plant health registration number ({savedRegistrationNumber})? Plant passports can't be issued without one.",
    removeItAndSave: "Remove it and save",
    keep: "Keep {savedRegistrationNumber}",
    saveDetails: "Save details",
    logo: "Logo",
    theNurserysLogo: "The nursery's logo",
    aOneColourLogoPrintsBest:
      "A one-colour logo prints best on a thermal label printer.",
    changeTheLogo: "Change the logo",
    addALogo: "Add a logo",
    removeTheLogo: "Remove the logo",
    shownOnInvoicesAndLabels: "These are shown on invoices and labels.",
    anOrderTakenOnlineCounts:
      "An order taken online, by phone or by post counts, even if you deliver it yourself.",
  },
  printerAdjust: {
    thisPrintersSettingsCouldntBeLoaded:
      "This printer's settings couldn't be loaded just now. Please try again in a moment.",
    thePrinterCouldntDoThatPlease:
      "The printer couldn't do that. Please check it and try again.",
    isLoadedAndThePrinterNow:
      "{name} is loaded, and the printer now uses its settings. Once the roll is fitted, calibrate the sensors.",
    noRollIsChosenNowSo:
      "No roll is chosen now, so test prints use the sizes saved under Labels.",
    theRollCouldntBeChangedPlease:
      "The roll couldn't be changed. Please try again.",
    thePrinterIsFeedingAFew:
      "The printer is feeding a few labels to find where each one starts. When it stops, print the alignment ruler.",
    theSensorsCouldntBeCalibratedPlease:
      "The sensors couldn't be calibrated. Please check the printer and try again.",
    thatDidntPrintPleaseCheckThe:
      "That didn't print. Please check the printer and try again.",
    printTheRulerAgainToCheck: "{x} Print the ruler again to check it.",
    thePrintPositionCouldntBeSaved:
      "The print position couldn't be saved. Please try again.",
    thePositionIsSavedPrintThe:
      "The position is saved. {x} Print the ruler again to check it.",
    pleaseCheckThoseNumbersPrintingCan:
      "Please check those numbers. Printing can move up to 25 mm left or right, and up to {mostDown} mm up or down.",
    theSpeedIsSaved: "The speed is saved",
    thePrintersOwn: "the printer's own",
    theDarknessIsNow: "The darkness is now {level}",
    andItsKeptFor: "{what}, and it's kept for {name}.",
    pleaseCheckThoseNumbersDarknessCan:
      "Please check those numbers. Darkness can be 0 to {darkest}, and speed 1 to 12 inches a second.",
    thePrinterSettingsAreSavedCalibrate:
      "The printer settings are saved. Calibrate the sensors again if you changed how it finds each label.",
    pleaseCheckTheGapItCan: "Please check the gap. It can be 0 to 25 mm.",
    removeItsLabelsWillOpenAs:
      "Remove {name}? Its labels will open as PDFs until another printer takes them.",
    thePrinterCouldntBeRemovedPlease:
      "The printer couldn't be removed. Please try again.",
    adjustAndTest: "Adjust and test {name}",
    adjustAndTest2: "Adjust and test",
    adjustingAndTestingAPrinter: "adjusting and testing a printer",
    loadingPrinterSettings: "Loading printer settings…",
    workThroughTheseInOrderWhen:
      "Work through these in order when the printer is new or you've changed its roll. After that, use whichever part you need.",
    isItReady: "Is it ready?",
    hortiplannerAsksThePrinterHowIt:
      "Hortiplanner asks the printer how it is, without using a label.",
    checking: "Checking…",
    checkThePrinter: "Check the printer",
    resumePrinting: "Resume printing",
    itsAPrintingDotsAnInch:
      "It's a {model} printing {dotsPerInch} dots an inch, with firmware {firmware}.",
    itsAPrintingDotsAnInch2:
      "It's a {model} printing {dotsPerInch} dots an inch.",
    itsAWithFirmware: "It's a {model}, with firmware {firmware}.",
    itsA: "It's a {model}.",
    itAnsweredFromInMs: "It answered from {resolvedAddress} in {latencyMs} ms.",
    roll: "Roll",
    rollLoadedInThisPrinter: "Roll loaded in this printer",
    noRollChosen: "No roll chosen",
    addTheRollsYouBuyFirst:
      "Add the rolls you buy first, so test prints are drawn to fit them.",
    goToLabelRolls: "Go to Label rolls",
    useThisRibbon: "{loadedStock}. Use this ribbon: {ribbonNote}.",
    calibrateAfterFittingARollSo:
      "Calibrate after fitting a roll, so the printer finds where each label starts. It feeds 2 to 4 labels.",
    sending: "Sending…",
    calibrateSensors: "Calibrate sensors",
    lineItUp: "Line it up",
    printTheRulerThenCheckThat:
      "Print the ruler, then check that all four outer lines are on the label and the shaded box sits over the pointed end.",
    printTheRulerThenCheckThat2:
      "Print the ruler, then check that all four outer lines are on the label.",
    ifNotMoveThePrintingAnd: "If not, move the printing and print it again.",
    theAlignmentRulerIsOnIts:
      "The alignment ruler is on its way to the printer.",
    printAlignmentRuler: "Print alignment ruler",
    moveThePrinting: "Move the printing",
    left05Mm: "Left 0.5 mm",
    right05Mm: "Right 0.5 mm",
    up05Mm: "Up 0.5 mm",
    down05Mm: "Down 0.5 mm",
    undoAllMoves: "Undo all moves",
    orTypeTheExactPosition: "Or type the exact position",
    rightMm: "Right (mm)",
    downMm: "Down (mm)",
    turnTheLabel: "Turn the label",
    notTurned: "Not turned",
    n90Clockwise: "90° clockwise",
    upsideDown: "Upside down",
    n270Clockwise: "270° clockwise",
    useAMinusNumberToMove: "Use a minus number to move it left or up.",
    saveThePosition: "Save the position",
    darknessAndSpeed: "Darkness and speed",
    thisPrinterIsUsingItsOwn: "This printer is using its own darkness.",
    theDarknessIsOnAScale:
      "The darkness is {darkness}, on a scale of 0 to {darkest}.",
    saveDarknessAndSpeedForThis: "Save darkness and speed for this roll",
    eachTimeYouLoadTheDarkness:
      "Each time you load {name}, the darkness and speed you save here come back.",
    thisChangesThePrinterForNow:
      "This changes the printer for now. Loading {name} again brings back the roll's own darkness and speed.",
    changeTheDarkness: "Change the darkness",
    lighter: "Lighter",
    darker: "Darker",
    notSureWhichIsBestA:
      "Not sure which is best? A darkness sweep prints 5 labels, each a little darker than the last, with its number on it.",
    fiveLabelsAreOnTheirWay:
      "Five labels are on their way. Rub each one with a wet thumb, then save the number that is sharpest without smudging.",
    printDarknessSweep: "Print darkness sweep",
    saveTheBestDarkness: "Save the best darkness",
    save: "Save {level}",
    speedInInchesASecond1: "Speed in inches a second, 1 to 12",
    thePrintersOwn2: "The printer's own",
    saveTheSpeed: "Save the speed",
    printASample: "Print a sample",
    samplesAreDrawnToFitThe:
      "Samples are drawn to fit {name}. The best fit is chosen for you.",
    samplesAreTheSizeSavedUnder:
      "Samples are the size saved under Labels, as no roll is chosen.",
    kindOfLabel: "Kind of label",
    theSampleIsOnItsWay: "The sample is on its way to the printer.",
    printSample: "Print sample",
    morePrinterControls: "More printer controls",
    printMethod: "Print method",
    leaveThePrintersOwnSetting: "Leave the printer's own setting",
    howItFindsEachLabel: "How it finds each label",
    savePrinterSettings: "Save printer settings",
    theLabelsWaitingInThePrinter:
      "The labels waiting in the printer have been cleared.",
    clearThePrintQueue: "Clear the print queue",
    thePrinterWillKeepTheseSettings:
      "The printer will keep these settings after it's switched off.",
    saveSettingsToThePrintersMemory: "Save settings to the printer's memory",
    thePrinterIsPrintingAList:
      "The printer is printing a list of its own settings.",
    printPrinterConfiguration: "Print printer configuration",
    removeThisPrinter: "Remove this printer",
    thisPrinterIsntHereAnyMore:
      "This printer isn't here any more. It may have been removed on another device.",
    goToPrinters: "Go to Printers",
  },
  printerWizard: {
    printerModel: "Printer model",
    networkAndTest: "Network and test",
    rollAndLabels: "Roll and labels",
    zebraZt230: "Zebra ZT230",
    enterThePrintersIpAddressOr:
      "Enter the printer's IP address or network name first.",
    hortiplannerReachedThePrinterAt:
      "Hortiplanner reached the printer at {resolvedAddress}.",
    itsA: "It's a {model}.",
    checkTheAddressForExample192:
      "Check the address (for example 192.168.110.50, without http://) and port (usually 9100).",
    couldNotReachTheServerTo:
      "Could not reach the server to test the printer. Check your connection and try again.",
    giveThisPrinterAClearName: "Give this printer a clear name first.",
    enterThePrintersIpAddressOr2:
      "Enter the printer's IP address or network name (without http://).",
    saved: "{name} saved.",
    theresAlreadyAPrinterWithThat: "There's already a printer with that name.",
    pleaseCheckThePrinterAddressPort:
      "Please check the printer address, port and calibration numbers.",
    edit: "Edit {name}",
    setUpALabelPrinter: "Set up a label printer",
    chooseAPrinterModelPreset: "Choose a printer model preset",
    printerName: "Printer name",
    pottingBenchZebraZt230: "Potting bench Zebra ZT230",
    printerLanguage: "Printer language",
    printHeadResolution: "Print head resolution",
    n203DotsAnInch: "203 dots an inch",
    n300DotsAnInch: "300 dots an inch",
    n600DotsAnInch: "600 dots an inch",
    printMethod: "Print method",
    maxPrintableWidthMm: "Max printable width (mm)",
    choosingAPresetAboveFillsIn:
      "Choosing a preset above fills in the printer language, dots an inch and maximum width for you. Check the printer's own spec sheet if you're using another model.",
    reserveAFixedIpAddressFor:
      "Reserve a fixed IP address for the printer on your router so it never changes. Most printers print their IP address when you hold the feed or cancel button.",
    ipAddressOrNetworkName: "IP address or network name",
    port: "Port",
    checking: "Checking…",
    checkThePrinterNoLabel: "Check the printer (no label)",
    useDotsAnInch: "Use {detectedDpi} dots an inch",
    leaveTheGapAt2Mm:
      "Leave the gap at 2 mm for most rolls, or leave it blank to use the printer's own setting.",
    rollCurrentlyLoadedInThisPrinter: "Roll currently loaded in this printer",
    noRollChosen: "No roll chosen",
    thePrinterTakesOnTheRolls:
      "The printer takes on the roll's own settings, such as darkness and speed. You can choose another roll later under Adjust and test.",
    whichLabelsPrintHere: "Which labels print here",
    darkness0To15LeaveBlank:
      "Darkness (0 to 15, leave blank for the printer's own)",
    darkness0To30LeaveBlank:
      "Darkness (0 to 30, leave blank for the printer's own)",
    n20ForResin: "20 for resin",
    n3Or4ForResin: "3 or 4 for resin",
    darknessAndSpeedAreOptionalSo:
      "Darkness and speed are optional, so you can leave them empty and fine-tune them later on the printer's Adjust and test page.",
    onTheFirstDay: "On the first day",
    reserveThePrintersAddressOnYour:
      "Reserve the printer's address on your router, so it never changes.",
    loadAFullResinRibbonInk:
      "Load a full resin ribbon, ink side out, so labels last outdoors.",
    onceItsSavedHereOpenAdjust:
      "Once it's saved here, open Adjust and test. Choose the roll, calibrate the sensors and print the alignment ruler.",
    printASampleAndRubIt:
      "Print a sample and rub it with a wet thumb. If the ink smudges, try a darkness sweep. Resin on a Zebra ZT230 is usually best at 18 to 22.",
    saveChanges: "Save changes",
    savePrinter: "Save printer",
  },
  printers: {
    printersCouldntBeLoadedJustNow:
      "Printers couldn't be loaded just now. Please try again in a moment.",
    savedTheseNowPrintOn: "Saved. These now print on {name}.",
    savedTheseNoLongerPrintOn: "Saved. These no longer print on {name}.",
    thatChangeCouldntBeSavedPlease:
      "That change couldn't be saved. Please try again.",
    printers: "Printers",
    labelsCanGoStraightToA:
      "Labels can go straight to a label printer on your network. Any label can still be opened as a PDF and printed from there.",
    setUpAPrinter: "Set up a printer",
    goToLabels: "Go to Labels",
    loadingPrinters: "Loading printers…",
    yourPrinters: "Your printers",
    port: "{address}, port {port}",
    loadedWith: "Loaded with {name}",
    noRollIsChosenForThis: "No roll is chosen for this printer yet.",
    adjustAndTest: "Adjust and test {name}",
    adjustAndTest2: "Adjust and test",
    edit: "Edit {name}",
    nextChooseAdjustAndTestTo:
      "{message} Next, choose Adjust and test to check it and line up the labels.",
    whichPrinterPrintsEachLabel: "Which printer prints each label",
    tickMoreThanOnePrinterTo:
      "Tick more than one printer to be asked which to use. A label with no ticks opens as a PDF.",
    label: "Label",
    opensAsAPdf: "Opens as a PDF",
    printOn: "Print {item} on {name}",
    youHaventSetUpALabel:
      "You haven't set up a label printer yet, so every label opens as a PDF. Choose Set up a printer to be taken through it in three steps.",
  },
  privacy: {
    yourDataAndPrivacy: "Your data and privacy",
    whatHortiplannerKeepsAboutPeopleWho:
      "What Hortiplanner keeps about people who work at the nursery, why it is kept, who can see it, and how long it stays.",
    whatHortiplannerKeepsAboutYou: "What Hortiplanner keeps about you",
    hortiplannerKeepsYourNameTheWay:
      "Hortiplanner keeps your name, the way you sign in (such as a password hash, passkey, shared-device PIN hash, or staff login link), and any picture or sign-in tune added for your account.",
    whenYouRecordDailyNurseryWork:
      "When you record daily nursery work, Hortiplanner saves who recorded each job, movement, count, treatment, plant health check, or passport record and when it happened.",
    ifYouUseAskHortiplannerWhile:
      "If you use Ask Hortiplanner while signed in as yourself, your conversations are kept for you alone so you can come back to them. The server also records what each question cost and when it was asked.",
    whyItIsKeptAndWho: "Why it is kept and who can see it",
    nurseryRecordsAreKeptSoThe:
      "Nursery records are kept so the team knows what happened to each crop, and so the nursery can trace its plants and meet plant health rules.",
    colleaguesSignedInOnRecognisedDevices:
      "Colleagues signed in on recognised devices and shared devices see your name and picture beside your work. Only the owner can manage staff accounts, see business figures, or look at total Ask Hortiplanner spend.",
    nobodyElseInHortiplannerCanRead:
      "Nobody else in Hortiplanner can read your saved Ask Hortiplanner conversations, including the owner. Hortiplanner does not add staff names itself when calling an outside AI provider, though anything someone types into a question or a work note may be sent.",
    howLongItIsKept: "How long it is kept",
    savedAskHortiplannerConversationsAreRemoved:
      "Saved Ask Hortiplanner conversations are removed automatically a year after you last added to them, and you can delete any or all of them sooner inside Ask Hortiplanner.",
    outgoingEmailDeliveryLogsAreRemoved:
      "Outgoing email delivery logs are removed automatically after 90 days.",
    nurseryWorkRecordsAndPlantHealth:
      "Nursery work records and plant health traceability logs stay part of the nursery's permanent history, and database backups may hold earlier copies for as long as the nursery keeps backups.",
    whenYouLeaveOrWantDetails: "When you leave or want details removed",
    whenTheOwnerMarksYouAs:
      "When the owner marks you as left, your password, shared-device PIN, passkeys, staff login link, picture, sign-in tune, and any API tokens are cleared straight away, and any open sessions end within a minute.",
    afterYouHaveLeftTheOwner:
      "After you have left, the owner can also remove your personal details under Staff, which deletes your saved Ask Hortiplanner conversations and replaces your name with a neutral label unless statutory plant health, treatment, consignment, or UK plant passport records require keeping it.",
    ifYouHaveAQuestionAbout:
      "If you have a question about your data, or would like a detail corrected or removed, please speak to the nursery owner.",
  },
  sensors: {
    sensorsCouldntBeLoadedJustNow:
      "Sensors couldn't be loaded just now. Please try again in a moment.",
    aPlaceNoLongerUsed: "A place no longer used",
    anotherSensorAlreadyHasThatName: "Another sensor already has that name.",
    giveTheSensorANameAnd: "Give the sensor a name and choose its place.",
    giveANewKeyTheOld:
      "Give {name} a new key? The old one stops working straight away.",
    aNewKeyCouldntBeCreated:
      "A new key couldn't be created just now. Please try again.",
    stopUsingItsKeyStopsWorking:
      "Stop using {name}? Its key stops working and its readings are kept.",
    thatSensorCouldntBeStoppedJust:
      "That sensor couldn't be stopped just now. Please try again.",
    temperature185Humidity72: '{"temperature": 18.5, "humidity": 72}',
    sensors: "Sensors",
    temperatureAndHumiditySensorsSendReadings:
      "Temperature and humidity sensors send readings to Hortiplanner, and Climate, under Places, charts them for each place. Home Assistant, or any small board that can send a web request, can send them.",
    loadingSensors: "Loading sensors…",
    theKeyFor: "The key for {name}",
    copyItNowItWontBe:
      "Copy it now: it won't be shown again. Anyone with it can send readings for this sensor, so keep it like a password.",
    copyTheKey: "Copy the key",
    forHomeAssistant: "For Home Assistant",
    putThisInConfigurationYamlChange:
      "Put this in configuration.yaml, change the two sensor names to your own, and restart Home Assistant. It sends a reading every five minutes.",
    copyThis: "Copy this",
    anythingElseSendsAPostTo:
      'Anything else sends a POST to /api/sensor-readings with the header "Authorization: Bearer" and the key, and a body such as {example}.',
    itCanSendUpToOne: "It can send up to one reading a minute.",
    changeTheSensor: "Change the sensor",
    addASensor: "Add a sensor",
    name: "Name",
    greenhouse1Sensor: "Greenhouse 1 sensor",
    place: "Place",
    choose: "Choose…",
    addThisSensor: "Add this sensor",
    lastHeard: "Last heard {age}",
    notHeardFromYet: "Not heard from yet",
    giveItANewKey: "Give it a new key",
    stopUsing: "Stop using",
    thereAreNoSensorsYet: "There are no sensors yet.",
  },
  signInLevel: {
    signInSettingsCouldntBeLoaded:
      "Sign-in settings couldn't be loaded just now. Please try again in a moment.",
    noSigningIn: "No signing in",
    devicesGoStraightInWorkIs:
      "Devices go straight in. Work is recorded as the nursery team, so you won't see who did what.",
    tapYourName: "Tap your name",
    everyoneTapsTheirNameWithNothing:
      "Everyone taps their name, with nothing to type, on a shared device too. Work shows who did it.",
    eachPersonsOwnWay: "Each person's own way",
    eachPersonSignsInTheWay:
      "Each person signs in the way you set for them under Staff. A shared device asks for a PIN.",
    strict: "Strict",
    everyoneNeedsAPasswordPasskeyOr:
      "Everyone needs a password, passkey or staff login, and a PIN on a shared device.",
    thatSignInSettingCouldntBe:
      "That sign-in setting couldn't be saved just now. Please try again.",
    letAnyDeviceOnTheNurserys:
      "Let any device on the nursery's network straight in, with no signing in? Only do this if Hortiplanner can't be reached from outside the nursery.",
    letStaffSignInByTapping:
      "Let staff sign in by tapping their name, with nothing to type? Only do this if Hortiplanner can't be reached from outside the nursery.",
    howMuchSigningIn: "How much signing in",
    loadingSignInSettings: "Loading sign-in settings…",
    yourOwnAccountAlwaysNeedsYour:
      "Your own account always needs your password or passkey, so the nursery's settings stay yours.",
  },
  signingIn: {
    signingIn: "Signing in",
    thisIsHowStaffGetInto:
      "This is how staff get into Hortiplanner. Each person's password, PIN and invitation are under Staff.",
  },
  stations: {
    sharedDevicesCouldntBeLoadedJust:
      "Shared devices couldn't be loaded just now. Please try again in a moment.",
    makeThisASharedDeviceYoull:
      "Make this a shared device? You'll be signed out of it.",
    giveAtLeastOnePersonA:
      "Give at least one person a PIN for a shared device under Staff first, or nobody could sign in on this device.",
    pleaseGiveThisDeviceAName: "Please give this device a name.",
    stopBeingASharedDevice: "Stop {name} being a shared device?",
    thatSharedDeviceCouldntBeRemoved:
      "That shared device couldn't be removed just now. Please try again.",
    sharedDevices: "Shared devices",
    aSharedDeviceIsAPhone:
      "A shared device is a phone, tablet or computer kept in the nursery. Staff tap their name and enter their PIN.",
    loadingSharedDevices: "Loading shared devices…",
    setUpThisDevice: "Set up this device",
    nameForThisDevice: "Name for this device",
    makeThisASharedDevice: "Make this a shared device",
  },
  vatRatesCard: {
    theVatRatesCouldntBeFetched:
      "The VAT rates couldn't be fetched just now. Please try again in a minute.",
    changeTheStandardRateFromTo:
      "Change the standard rate from {from}% to {to}% and the reduced rate from {from2}% to {to2}%? They will be used from today, and nothing already recorded changes.",
    changeTheStandardRateFromTo2:
      "Change the standard rate from {from}% to {to}%? It will be used from today, and nothing already recorded changes.",
    changeTheReducedRateFromTo:
      "Change the reduced rate from {from}% to {to}%? It will be used from today, and nothing already recorded changes.",
    pleasePutTheRateInAs:
      "Please put the rate in as a percentage between 0 and 100, such as 20 or 17.5.",
    theReducedRateCantBeHigher:
      "The reduced rate can't be higher than the standard rate.",
    thoseAreAlreadyTheRatesIn:
      "Those are already the rates in use, so nothing has changed.",
    theVatRatesCouldntBeSaved:
      "The VAT rates couldn't be saved. Please check them and try again.",
    theNewVatRatesAreUsed: "The new VAT rates are used from today.",
    theStandardRateIsFromToday: "The standard rate is {to}% from today.",
    theReducedRateIsFromToday: "The reduced rate is {to}% from today.",
    vatRates: "VAT rates",
    theseAreUsedToWorkOut: "These are used to work out the VAT on invoices.",
    theNurseryIsntRegisteredForVat:
      "The nursery isn't registered for VAT, so invoices don't charge it. These rates are kept ready for when it is.",
    standardRate: "Standard rate (%)",
    reducedRate: "Reduced rate (%)",
    theZeroRateIsAlways0:
      "The zero rate is always 0%, so there's nothing to set for it.",
    changeTheRates: {
      one: "Change the rate",
      other: "Change the rates",
    },
    keepTheRatesAsTheyAre: {
      one: "Keep it at {from}%",
      other: "Keep the rates as they are",
    },
    saveTheVatRates: "Save the VAT rates",
    aNewRateIsUsedFrom:
      "A new rate is used from today. Invoices already issued keep the rate they were worked out with.",
    earlierRates: "Earlier rates",
  },
  jobs: {
    everyWeeks: {
      one: "Every {count} week",
      other: "Every {count} weeks",
    },
    everyDays: {
      one: "Every {count} day",
      other: "Every {count} days",
    },
    aphaRegistrationCheck30April: "APHA registration check (30 April)",
    checkYourRegistrationDetailsWithApha:
      "Check your registration details with APHA",
    confirmYourRegistrationDetailsPlantTypes:
      "Confirm your registration details, plant types and sites with APHA each year by 30 April.",
    staffPlantHealthTraining1March: "Staff plant health training (1 March)",
    reviewStaffPlantHealthTraining: "Review staff plant health training",
    makeSureEveryoneHandlingPlantsKnows:
      "Make sure everyone handling plants knows how to spot pests and diseases and what to do if they suspect a notifiable problem (a serious pest or disease that must be reported to APHA).",
    pestAndDiseasePlan1March: "Pest and disease plan (1 March)",
    reviewSuspectedPestAndDiseasePlan: "Review suspected pest and disease plan",
    reviewWhoContactsApha03001000:
      "Review who contacts APHA (0300 1000 313) and how affected stock is isolated if a notifiable pest or disease (one that must be reported to APHA) is suspected.",
    jobsCouldntBeLoadedJustNow:
      "Jobs couldn't be loaded just now. Please try again in a moment.",
    saved: "{title} saved.",
    pleaseGiveTheJobAName:
      "Please give the job a name and say how often it comes round, from once a day to once a year.",
    stopItWontComeUpAgain:
      'Stop "{title}"? It won\'t come up again, but what was done stays recorded.',
    thatJobCouldntBeStoppedJust:
      "That job couldn't be stopped just now. Please try again.",
    everyYearOn: "Every year on {date}",
    everyWeek: "Every week",
    everyDay: "Every day",
    job: "Job",
    ownerOnly: "{title} (Owner only)",
    howOften: "How often",
    where: "Where",
    anywhere: "Anywhere",
    nextDue: "Next due",
    due: "{nextDue} (due)",
    lastDone: "Last done",
    notYet: "Not yet",
    change: "Change {title}",
    jobs: "Jobs",
    repeatingJobs: "repeating jobs",
    jobsThatComeRoundAgainSuch:
      "Jobs that come round again, such as watering, feeding or spraying. They show on Record work when they're due, and anyone can tick off ordinary jobs. Jobs marked Only for the owner stay hidden from staff and only owners can tick them off. The next date then moves on by itself.",
    addAJob: "Add a job",
    loadingJobs: "Loading jobs…",
    placesCouldntBeLoadedJustNow:
      "Places couldn't be loaded just now, so you can't pick a place for a job until they load.",
    changeTheJob: "Change the job",
    quickYearlyRemindersForTheOwner: "Quick yearly reminders for the owner:",
    what: "What",
    waterHouse1: "Water house 1",
    everyFewDaysOrWeeks: "Every few days or weeks",
    everyYearOnADate: "Every year on a date",
    day: "Day",
    month: "Month",
    n29FebruaryMovesTo28February:
      "29 February moves to 28 February in non-leap years.",
    every: "Every",
    daysOrWeeks: "Days or weeks",
    days: "days",
    weeks: "weeks",
    onlyForTheOwner: "Only for the owner",
    staffWontSeeThisJobOn:
      "Staff won't see this job on Record work or in alerts, and only the owner can tick it off.",
    whereOptional: "Where (optional)",
    pickAValidDayAndMonth: "Pick a valid day and month for this yearly job.",
    enterHowOftenThisJobComes:
      "Enter how often this job comes round, from 1 to 365 days.",
    addThisJob: "Add this job",
    stop: "Stop {title}",
    stopTheJob: "Stop the job",
    thereAreNoJobsYet:
      "There are no jobs yet. Add the things you do again and again, such as watering or feeding. Each one shows on Record work on the day it's due.",
    repeatingJobs2: "Repeating jobs",
    ownerOnly2: "Owner only",
    nextDue2: "next {nextDue} (due)",
    next: "next {nextDue}",
    lastDoneBy: "Last done {lastDoneOn} by {lastDoneBy}",
    lastDone2: "Last done {lastDoneOn}",
    jobs2: "jobs",
    dayByPerson: "{day} by {person}",
  },
} as const;
