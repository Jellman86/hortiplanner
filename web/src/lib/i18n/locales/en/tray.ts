export const tray = {
  stages: {
    Sown: "Sown",
    Cuttings: "Cuttings",
    BoughtIn: "Bought in",
    Germinated: "Germinated",
    PrickedOut: "Pricked out",
    PottedOn: "Potted on",
    Ready: "Ready",
    notRecorded: "Not recorded",
  },
  timeAtStage: {
    today: "today",
    days: {
      one: "1 day",
      other: "{count} days",
    },
  },
  chipTrays: {
    one: "{count} tray",
    other: "{count} trays",
  },
  purpose: {
    ForSale: {
      label: "For sale",
      shortLabel: "For sale",
      hint: "Nursery stock grown to sell directly or on trade invoices.",
    },
    DisplayOrSeedSaving: {
      label: "Display or seed saving",
      shortLabel: "Display or seed saving",
      hint: "Kept on the nursery for display beds or saving seed. Stays in plant health checks, never marked ready or sold.",
    },
    PersonalUse: {
      label: "Personal use",
      shortLabel: "Personal use",
      hint: "Private garden or family produce. Kept out of sales, costs and commercial compliance lists.",
    },
  },
  containerKinds: {
    Tray: "Tray",
    PotGroup: "Group of pots",
    BenchLot: "Loose group on a bench",
    GardenBed: "Garden bed",
  },
  containerKindsPlural: {
    Tray: "trays",
    PotGroup: "groups of pots",
    BenchLot: "loose groups on a bench",
    GardenBed: "garden beds",
  },
  sowing: {
    choices: {
      Counted: "I counted them",
      About: "About…",
      Grams: "By weight",
      Packet: "A packet",
      Unknown: "Don't know",
    },
    packetShares: {
      Whole: "Whole packet",
      Half: "Half",
      Part: "Part",
    },
    aboutSeeds: {
      one: "about {count} seed",
      other: "about {count} seeds",
    },
    grams: "{amount} g",
    wholePacket: "a whole packet",
    wholePackets: {
      one: "{count} whole packet",
      other: "{count} whole packets",
    },
    halfPacket: "half a packet",
    partPacket: "part of a packet",
    notKnown: "not known",
    notKnownCap: "Not known",
    amountNotKnown: "amount not known",
    aboutSeedsOf: {
      one: "About {count} seed of",
      other: "About {count} seeds of",
    },
    gramsOf: "{amount} g of",
    aPacketOf: "A packet of",
    packetsOf: {
      one: "{count} packet of",
      other: "{count} packets of",
    },
    halfPacketOf: "Half a packet of",
    partPacketOf: "Part of a packet of",
    someOf: "Some",
    aboutLine: "About {count}",
  },
  layout: {
    inLayout: "In {layout}",
    inLayoutCells: "In {layout} cells",
    inLayoutLower: "in {layout}",
    inLayoutCellsLower: "in {layout} cells",
    halfSeedTray: "Half a seed tray",
    halfSeedTrayLower: "half a seed tray",
    halfModuleTray: "Half a module tray of {cells}",
    halfModuleTrayLower: "half a module tray of {cells}",
    seedTrays: {
      one: "{amount} seed tray",
      other: "{amount} seed trays",
    },
    moduleTrays: {
      one: "{amount} module tray of {cells}",
      other: "{amount} module trays of {cells}",
    },
    cellsUsedIn: {
      one: "{count} cell used in {trays}",
      other: "{count} cells used in {trays}",
    },
    halfATray: "half a tray",
    traysCount: {
      one: "{amount} tray",
      other: "{amount} trays",
    },
    cellsUsedOutOf: {
      one: "{count} cell used out of {capacity} in {trays}.",
      other: "{count} cells used out of {capacity} in {trays}.",
    },
    plantsWontFit:
      "{plants} plants won't fit in {trays} of {cells} cells. Add trays, or check the count.",
  },
  lossReasons: {
    FailedToGerminate: "Didn't germinate",
    DampingOff: "Damping off",
    Pest: "Pest",
    Disease: "Disease",
    Frost: "Frost",
    Other: "Other",
  },
  outcomes: {
    signedOut: "You've been signed out. Please sign in again.",
    belowZero:
      "There aren't that many here. Check the number, or count the stock.",
    belowZeroBeforeCount:
      "The tray did not hold that many plants at that earlier time, before a later stock count. Check the date and number, or open the tray's history to check the earlier work and count.",
    belowZeroBeforeCountCorrect:
      "That change cannot be saved, because it would leave fewer than zero plants in the tray before a later stock count. Open the tray's history to check the earlier work and count.",
    notInContainer:
      "That plant isn't in this tray. Please start again from the label.",
    idInUse:
      "That got mixed up with something else being recorded. Please record it again.",
    soldByInvoice:
      "A sale can't be undone here. Cancel it with a credit note, under Trade invoices.",
    beforeStart:
      "That day is before this tray was started. Choose a later day.",
    seedOnly:
      "That would leave a tray in a seed store or box. Move it to a greenhouse, bench or bed first.",
    onSite:
      "That would leave a tray on a site, and trays can't stand on a site. Move it to a greenhouse, bench or bed first.",
    notCountedSold:
      "This tray hasn't been counted yet, so please count it before recording a sale.",
    notCounted:
      "Nobody has counted this tray yet. Open it again and say how many you took and how many are left.",
    nowCountedTransfer:
      "Someone has counted this tray since. Open it again to transfer from the counted total.",
    nowCounted:
      "Someone has counted this tray since. Open it again and say how many were lost.",
    noLongerSown:
      "This tray is no longer in Production at the Sown stage. Open the tray to see what's been recorded.",
    answered:
      "Someone has already said what this batch cost, so yours wasn't saved. The owner can change it if it's wrong.",
    suppliesUsed:
      "Undo the supplies used on this batch in Production before undoing its start.",
    countedSince:
      "This can't be undone yet, because the plants have been counted since. Open the tray they went into, undo that count in its history, then undo this.",
    examinedForPassport:
      "That examination belongs to a plant passport, so it can't be undone.",
    seedStockUnavailable:
      "That seed packet is already finished or discarded. Choose another packet or check Seed store.",
    exceedsRemainingSeed:
      "That seed lot doesn't have enough remaining seed recorded for that sowing. Confirm the balance or record it as unmeasured.",
    plantHealthHold:
      "These plants are on a plant health hold. Keep them isolated and contact APHA before moving, selling or treating them.",
    notForSaleSold:
      "Display, seed saving and personal use batches cannot be sold. Edit the batch purpose first if you want to offer these plants for sale.",
    notForSaleReady:
      "Display, seed saving and personal use batches cannot be marked ready for sale.",
    alreadyCorrected: "That has already been corrected.",
    storageFailed:
      "This device could not save the work. Keep this screen open and try again with a connection.",
    storageUncertain:
      "This device's storage is full and the reply was lost, so this work may already have been saved. Check Recent on Record work or the tray's history, or try again now.",
    serverError:
      "Hortiplanner ran into a problem saving this. You can try again.",
    rejected: "That wasn't accepted. Please check it and try again.",
    undoDepends: "This can't be undone, because later work depends on it.",
    undoDependsFirst:
      "This can't be undone, because later work depends on it. Undo the later work first.",
    undoBelowZeroBeforeCount:
      "This can't be undone, because it would leave fewer than zero plants in the tray before a later stock count. Open the tray's history to check the earlier work and count.",
    undoCountedHereFirst:
      "This can't be undone yet, because the plants have been counted since. Undo the count first, then undo this.",
    countedSinceNote:
      " The tray was counted after then, so its number stays as counted.",
  },
  hardiness: {
    H1a: "H1a, keep above 15°C",
    H1b: "H1b, keep above 10°C",
    H1c: "H1c, keep above 5°C",
    H2: "H2, hardy down to 1°C",
    H3: "H3, hardy down to -5°C",
    H4: "H4, hardy down to -10°C",
    H5: "H5, hardy down to -15°C",
    H6: "H6, hardy down to -20°C",
    H7: "H7, hardy below -20°C",
  },
  recent: {
    alreadyGrowingSeed:
      "Put in {quantity} {plant} already growing from seed (start date not known){where}{inTrays}",
    alreadyGrowingBoughtIn:
      "Put in {quantity} {plant} already growing (bought in, start date not known){where}{inTrays}",
    alreadyGrowingCuttings:
      "Put in {quantity} {plant} already growing from cuttings (start date not known){where}{inTrays}",
    alreadyGrowingOther:
      "Put in {quantity} {plant} already growing (start date not known){where}{inTrays}",
    sowedUncounted: "Sowed {plant}{where}{inTrays}",
    sowedCounted: "Sowed {quantity} {plant}{where}{inTrays}",
    received: "Received {quantity} {plant}{where}{inTrays}",
    cuttings: "Took {quantity} cuttings of {plant}{where}{inTrays}",
    lostAll: "Lost all the {plant} ({reason})",
    lostSome: "Lost some {plant} ({reason})",
    lostCount: "Lost {quantity} {plant} ({reason})",
    moved: "Moved {code}{where}",
    pottedOn: "Potted on {quantity} {plant}{inTrays}",
    prickedOut: "Pricked out {quantity} {plant}{inTrays}",
    counted: "Counted {code}",
    germinated: "{code} germinated",
    ready: "{code} marked ready",
    treated: "Treated {code} with {product}",
    examinedHold: "Put {code} on a plant health hold",
    examinedAphaReported: "Recorded APHA report for {code}",
    examinedReleased: "Released the plant health hold on {code}",
    examinedReleasedMistake:
      "Ended plant health hold on {code} as recorded by mistake",
    examinedMinor: "Noted a minor plant health problem on {code}",
    examinedPassport: "Examined {code} for a plant passport",
    examined: "Examined {code}",
    note: "Note on {code}",
    soldTray: "Sold {quantity} {plant} from {code}",
    soldInvoice: "Sold {quantity} {plant} on an invoice",
    creditReturnWithNumber:
      "Returned {what} when invoice {number} was cancelled",
    creditReturnGeneric: "Returned {what} when an invoice was cancelled",
    group: {
      treatedWith: {
        one: "Treated 1 tray with {product}",
        other: "Treated {count} trays with {product}",
      },
      treated: {
        one: "Treated 1 tray",
        other: "Treated {count} trays",
      },
      movedTo: {
        one: "Moved 1 tray to {place}",
        other: "Moved {count} trays to {place}",
      },
      moved: {
        one: "Moved 1 tray",
        other: "Moved {count} trays",
      },
      ready: {
        one: "Marked 1 tray ready for sale",
        other: "Marked {count} trays ready for sale",
      },
      germinated: {
        one: "Recorded 1 tray as germinated",
        other: "Recorded {count} trays as germinated",
      },
      note: {
        one: "Added a note to 1 tray",
        other: "Added a note to {count} trays",
      },
      lostAll: {
        one: "Marked all plants lost in 1 tray",
        other: "Marked all plants lost in {count} trays",
      },
      other: {
        one: "1 action",
        other: "{count} actions",
      },
    },
  },
  actions: {
    lost: "Lost",
    move: "Move",
    potOn: "Pot on",
    prickOut: "Prick out",
    count: "Count",
    treat: "Treated",
    note: "Note",
    passports: "Plant passports",
    plantHealth: "Plant health check",
    germinated: "Germinated",
    ready: "Ready",
    sold: "Sold",
  },
  when: {
    today: "today",
    yesterday: "yesterday",
    daysAgo: {
      one: "{count} day ago",
      other: "{count} days ago",
    },
  },
  history: {
    alreadyGrowingSeed:
      "Put in already growing from seed: {quantity} (start date not known)",
    alreadyGrowingBoughtIn:
      "Put in already growing (bought in): {quantity} (start date not known)",
    alreadyGrowingCuttings:
      "Put in already growing from cuttings: {quantity} (start date not known)",
    alreadyGrowingOther:
      "Put in already growing: {quantity} (start date not known)",
    sownMeasure: "Sown: {measure}",
    sownBare: "Sown",
    sownCount: "Sown: {quantity}",
    arrived: "Arrived: {quantity}",
    cuttingsTaken: "Cuttings taken: {quantity}",
    germinated: "Germinated",
    prickedOutUncounted: "Pricked out: {quantity} (rest left uncounted)",
    prickedOutHere: "Pricked out here: {quantity}{into}",
    prickedOut: "Pricked out: {quantity}",
    pottedOnUncounted: "Potted on: {quantity} (rest left uncounted)",
    pottedOnHere: "Potted on here: {quantity}{into}",
    pottedOn: "Potted on: {quantity}",
    intoPot: " into {pot}",
    movedTo: "Moved to {place}",
    movedToWithInstruction:
      "Moved to {place} (APHA instruction: {instruction})",
    anotherPlace: "another place",
    lostAll: "all of them",
    lostSome: "some",
    lostWithReason: "Lost {how} ({reason})",
    lostBare: "Lost {how}",
    treatedWith: "Treated with {product}",
    treatedWithInstruction:
      "Treated with {product} (APHA instruction: {instruction})",
    aProduct: "a product",
    countedNoValue: "Counted{change}",
    roughCount: "Rough count: about {counted}{change}",
    countedExact: "Counted {counted}{change}",
    asExpected: ", as expected",
    note: "Note: {text}",
    markedReady: "Marked ready",
    soldFromTray: "Sold {quantity} from this tray",
    soldOnInvoice: "Sold {quantity} on an invoice",
    holdRecorded: "Plant health hold recorded. {findings}",
    holdRecordedBare: "Plant health hold recorded.",
    reportedToApha: "Reported to APHA. {findings}",
    reportedToAphaBare: "Reported to APHA.",
    holdEndedMistake:
      "Plant health hold ended as recorded by mistake. {findings}",
    holdEndedMistakeBare: "Plant health hold ended as recorded by mistake.",
    holdReleased: "Plant health hold released. {findings}",
    holdReleasedBare: "Plant health hold released.",
    examinedPassport: "Examined for a plant passport: {findings}",
    noPestsSeen: "no pests or diseases seen",
    examinedWithFindings: "Examined: {findings}",
    examinedBare: "Examined",
  },
  presets: {
    half: "Half ({count})",
    all: "All ({count})",
  },
  view: {
    checkFailedGeneric:
      "This tray couldn't be checked just now. Please try again in a moment.",
    checkFailed:
      "Couldn't check {label} just now. Please try again in a moment.",
    opening: "Opening {label}…",
    trayCrumb: "Tray {code}",
    previousPlant: "Previous plant",
    tabOverview: "Overview",
    tabPlant: "About this plant",
    tabPlantShort: "Plant",
    tabEdit: "Edit batch",
    tabCosting: "Costs and takings",
    tabCostsShort: "Costs",
    tabAddCost: "What did it cost?",
    tabHistory: "History",
    tabHistoryCount: "History ({count})",
    backToPlant: "Back to plant",
    backToTray: "Back to tray",
    forTime: "for {time}",
    chooseBatchAria: "Choose a batch in this tray",
    traySectionsAria: "Tray sections",
    whatsHappened: "What's happened",
    historyLoadFailed:
      "This tray's history couldn't be loaded just now. Please try again in a moment.",
    recentActivityLoadFailed:
      "This tray's recent activity couldn't be loaded just now. Please try again in a moment.",
    undoneTag: "undone",
    offlineNotice:
      "There's no connection, so this is the tray as this device last saw it.",
    fromDeviceServer:
      "Hortiplanner couldn't load this tray just now, so this is the copy last saved on this device.",
    waitingNotice: {
      one: "1 thing recorded for this tray is still waiting to send, so the number here may not include it yet.",
      other:
        "{count} things recorded for this tray are still waiting to send, so the number here may not include them yet.",
    },
    failedNotice: {
      one: "1 thing recorded for this tray couldn't be confirmed and needs your attention on Record work, so the number here may not include it.",
      other:
        "{count} things recorded for this tray couldn't be confirmed and need your attention on Record work, so the number here may not include them.",
    },
    holdNotice:
      "These plants are on a plant health hold. Keep them isolated and contact APHA before moving, selling or treating them.",
    holdBannerOrigin:
      "Held because of a suspected problem on {code}. Keep these plants isolated and do not move, sell or treat them without APHA instructions.",
    holdBanner:
      "These plants are on a plant health hold. Keep them isolated and follow the steps under Plant health before moving, selling or treating them.",
    openPlantHealth: "Open Plant health",
    healthLoadFailed:
      "Plant health holds couldn't be checked just now. You can still record work, or try again.",
    missingPassportBanner:
      "Bought-in plants in this tray don't have a supplier's plant passport recorded yet.",
    openPlantPassports: "Open Plant passports",
    aboutQuantity: "about {count}",
    batchCode: "Batch {code}",
    originallySown: "Originally sown: {measure}",
    emptyTray: "This tray is empty.",
    recordingFor: "Recording for {day}",
    whenDoneLabel: "When was this work done?",
    recordingForHint:
      "Everything recorded on this tray is dated that day for the next half hour, or until you change it back to today.",
    likelyNextStep: "Likely next step",
    hideMoreActions: "Hide more actions",
    moreActionsCount: "More actions ({count})",
    growAndMove: "Grow and move",
    careAndRecords: "Care and records",
    traceBatch: "Trace this batch",
    printLabel: "Print label",
    costMissingPlants: "Nobody has said what this batch's plants cost yet.",
    costMissingSeed: "Nobody has said what this batch's seed cost yet.",
    addWhatItCost: "Add what it cost",
    recentActivity: "Recent activity",
    seeAllCount: "See all ({count})",
    siteScanError: "{name} is a whole site. Scan a bench or bed in it.",
    alreadyOnPlace: "{code} is already on {place}.",
    notFound: "No tray or pot has the label {label}.",
    movedToDone: "{code} moved to {place}",
    germinatedDone: "{code} germinated",
    readyDone: "{code} marked ready",
    undoHistoryConfirm:
      'Undo "{description}"? It stays in the history, marked as undone.',
    undoDescription: "Undo: {entry}",
    undoQueued: "Undo saved on this device for now.",
  },
  stepper: {
    howMany: "How many",
    invalidRange: "Enter a whole number from {min} to {max}.",
    typeInstead: "Type a number instead",
  },
  batchChoice: {
    whichPlants: "Which plants?",
  },
  germinate: {
    title: "Germinated",
    prompt:
      "How many are up? Count them, or give your best guess. It becomes the number in the tray until they're counted.",
    useGuess: "Use about {estimate}: earlier sowings gave {perGram} a gram",
    roughCheckbox:
      "This is just a rough guess, so ask how many when they're pricked out",
    saveNumber: "Save this number",
    notSureYet: "Not sure yet",
    doneWithCount: "{code} germinated: {count} {plant} up",
    doneWithRoughCount: "{code} germinated: about {count} {plant} up",
    doneWithoutCount: "{code} germinated",
  },
  lose: {
    title: "Lost",
    uncountedPrompt:
      "Nobody has counted these yet. Were they all lost, or some?",
    allOfThem: "All of them",
    someOfThem: "Some of them",
    chooseAllOrSome: "Choose all or some, then why.",
    howMany: "How many were lost?",
    howManyLabel: "How many were lost",
    overMax:
      "There are only {max} here. Type a number from 1 to {max}, or count the tray.",
    why: "Choose why. This records the loss straight away.",
    plantHealthHint:
      "If a pest or disease looks unusual or might need reporting to APHA, record it under Plant health instead so the plants are held and the owner is alerted.",
    openPlantHealthInstead: "Open Plant health instead",
    doneAll: "Lost all the {plant} ({reason}).{note}",
    doneSome: "Lost some {plant} ({reason}).{note}",
    doneCount: "Lost {count} {plant} ({reason}).{note}",
  },
  move: {
    title: "Move",
    confirmInspectorFirst:
      "Confirm the APHA inspector's instruction, including who instructed you, when and what they asked you to do.",
    holdLead: "Plant health hold:",
    holdNotice:
      "{lead} only move held plants if an APHA inspector has instructed you to, such as moving them to an isolation area.",
    inspectorOrderedCheckbox:
      "The plant health inspector told us to move these plants.",
    inspectorNameLabel: "Inspector's name",
    inspectorNamePlaceholder: "e.g. Inspector Jones",
    inspectorDateLabel: "Date instructed",
    inspectorNoteLabel: "What they instructed",
    inspectorNotePlaceholder: "e.g. Move to isolation bay",
    scanLabel: "Scan the place's label",
    placeCodePlaceholder: "Place code",
    moveHereButton: "Move here",
    placesLoadFailed:
      "Places couldn't be loaded just now. Please try again in a moment.",
    placesFromDevice:
      "Places couldn't be refreshed just now, so this shows the places last saved on this device.",
    inspectorPendingHint:
      "Tick the box above and enter the inspector's name, date and instruction before moving these plants.",
    useCamera: "Use camera",
    orChoose: "Or choose:",
    notAPlace: "That isn't the label of a place.",
    done: "Moved {code} to {place}",
  },
  moveMany: {
    heading: "Move trays",
    placesLoadFailed:
      "The places couldn't be loaded just now. Please try again in a moment.",
    loadingPlaces: "Loading places…",
    noPlacesOwner:
      "You haven't added any places to put trays in yet. Add a greenhouse, bench or bed under Places first, then come back to move trays.",
    noPlacesStaff:
      "There are no places to put trays in yet. Ask the owner to add a greenhouse, bench or bed under Places first.",
    fromDeviceNotice:
      "Hortiplanner couldn't be reached just now, so this is showing the places saved on this device.",
    goingTo: "Going to",
    choosePlaceholder: "Choose, or scan the place's label…",
    scanEachTray: "Scan each tray going to {place}",
    scanPlaceOrTray: "Scan a place or tray label",
    trayOrPlacePlaceholder: "Tray or place code",
    scanLabel: "Scan a label",
    moveIt: "Move it",
    choosePlaceFirst: "Choose or scan where they're going first.",
    couldntCheck:
      "Couldn't check {label} just now. Please try again in a moment.",
    noTrayLabel:
      "We can't find a tray labelled {code}. The code is on the label and looks like C000015.",
    alreadyAt: "{code} is already at {place}.",
    movedToSummary: {
      one: "Moved 1 tray to {place}",
      other: "Moved {count} trays to {place}",
    },
    movedSummary: {
      one: "Moved 1 tray",
      other: "Moved {count} trays",
    },
    movedCountToSentence: {
      one: "Moved 1 tray to {place}.",
      other: "Moved {count} trays to {place}.",
    },
    movedCountSentence: {
      one: "Moved 1 tray.",
      other: "Moved {count} trays.",
    },
    queuedItem: "Going to {place} · saved on this device for now",
    movedItem: "Moved to {place}",
    undoDescription: "Undo moving {code} to {place}",
    undidMove: "Undid moving {code} to {place}.",
    finishedMoving: "Finished moving",
  },
  count: {
    title: "Count",
    uncountedMeasured:
      "{measure} went in, and nobody has counted what's come up yet. How many are there now?",
    uncountedUnknown: "Nobody has counted these yet. How many are there now?",
    howMany: "How many are there?",
    enterHowManyHint:
      'Enter how many. If none came up, use Lost and "All of them" instead.',
    done: "Counted {count} {plant}",
  },
  note: {
    title: "Note",
    fieldLabel: "Note",
    privacyHint:
      "Notes are kept permanently. Please don't include anyone's name or contact details.",
    done: "Note added to {code}",
  },
  treat: {
    title: "Treated",
    onlyBeforeHoldError:
      "Only treatments applied before the plant health hold started can be recorded here.",
    onlyBeforeHoldStatus:
      "Only treatments applied before the plant health hold started can be saved here.",
    confirmInspectorError:
      "Confirm the APHA inspector's instruction, or change the date to record a treatment applied before the hold.",
    staffHoldNotice:
      "{lead} only treatments applied before the hold started can be added here. Ask the owner to record a treatment ordered by an APHA inspector.",
    whenAppliedLabel: "When was this treatment applied?",
    heldOnStartDay:
      "This tray was put on a plant health hold on the day it started, so no earlier treatment can be recorded.",
    datedBeforeHoldOk:
      "This treatment is dated before the plant health hold started, so it can be recorded normally.",
    ownerHoldNotice:
      "{lead} only treat held plants if an APHA inspector has instructed you to. To write up a treatment applied before the hold, change the date below.",
    inspectorOrderedCheckbox:
      "The plant health inspector told us to apply this treatment.",
    inspectorNotePlaceholder: "e.g. Spray under APHA notice",
    inspectorPendingHint:
      "Tick the box above and enter the inspector's name, date and instruction before saving this treatment.",
    productLabel: "Product",
    productsUsedAria: "Products used before",
    mappNumberLabel: "MAPP number (optional)",
    mappNumberPlaceholder: "e.g. MAPP 19999",
    doseLabel: "Dose",
    dosesUsedAria: "Doses used before",
    areaLabel: "Area treated",
    plantsRecordedAutomatically:
      "The plants in this tray are recorded automatically.",
    areasUsedAria: "Areas used before",
    done: "Treated {code} with {product}",
  },
  sell: {
    title: "Sold",
    noneForSale: "None of the batches in this container are marked for sale.",
    notCountedPrompt:
      "This tray hasn't been counted yet, so please count it before recording a sale.",
    countThisTray: "Count this tray",
    howManySold: "How many were sold from this tray?",
    priceEachLabel: "Price for each one (£)",
    priceProblem: "Please put the price in as pounds and pence, such as 4.50.",
    noPotSizeHelp:
      "This tray has no pot size, so there's no price to fill in from the plant list. Put in what each one sold for, or leave it empty if you don't know.",
    offlinePriceHelp:
      "The plant list couldn't be read just now. Put in what each one sold for, or leave it empty if you don't know.",
    noListedPriceHelp:
      "There's no price on the plant list for this pot size. Put in what each one sold for, or leave it empty if you don't know.",
    listedPriceHelp:
      "This is the price on the plant list for {potSize}. Change it if they went for something different.",
    whoBoughtLegend: "Who bought them?",
    buyerGarden: "Someone buying in person for their own garden",
    buyerBusiness: "A business, or an order taken online, by phone or by post",
    businessPassportNote:
      "Plants sold to a landscaper, gardener, shop, council or charity, or ordered online, by phone or by post, need a UK plant passport before they go, even if you deliver them yourself.",
    ownerMoneyNote:
      "This takes the plants off the tray. The day's till total still goes in under Money.",
    continueToPassportButton: "Continue to plant passport",
    recordSaleButton: "Record the sale",
    waitingDescription: "Sold {what} from {code}",
    done: "Recorded {what} as sold.{note}",
  },
  plantHealth: {
    title: "Plant health check",
    theOwner: "the owner",
    callSheetTray: "Tray: {tray}",
    callSheetPlants: "Plants: {plants}",
    callSheetEmpty: "Empty",
    callSheetFindings: "What was seen: {findings}",
    callSheetRelated: "Related trays held: {trays}",
    callSheetOnward: "Plants already sent to: {recipients}",
    callSheetRecipientItem: "{recipient} ({quantity} on {day}, {reference})",
    aphaWhoRequired: "Please enter who contacted APHA.",
    aphaSaved:
      "The APHA report details are saved. The hold stays in place until cleared.",
    aphaAlreadySaved:
      "This report was already saved, without your last changes. To add them, record another update.",
    aphaHoldChanged:
      "The hold on this tray has changed. Go back and check the tray before recording the APHA call.",
    aphaSaveFailed:
      "The APHA report couldn't be saved. Please check the date and who called.",
    mistakeFindingsRequired:
      "Please explain why this hold was recorded by mistake.",
    holdStepsHeading: "Plant health hold steps",
    heldBecauseOrigin:
      "This tray is held because of a suspected problem recorded on {code}.",
    openTrayButton: "Open {code}",
    step1Heading: "1. Keep these plants apart",
    step1Body:
      "Keep the plants isolated. Do not move, sell, pot on or treat them unless an APHA inspector instructs you to.",
    whatWasSeenLabel: "What was seen:",
    relatedTraysHeading: "Trays held together ({count}):",
    holdStartedHere: " (hold started here)",
    alreadySentHeading: "Already sent to customers from these batches:",
    onwardRecipientLine: {
      one: "{day} · {recipient} · 1 plant ({reference})",
      other: "{day} · {recipient} · {count} plants ({reference})",
    },
    billedTo: "Billed to {name}.",
    step2Heading: "2. Tell {owner}",
    step2OwnerBody:
      "Make sure everyone working in the nursery knows these trays are on hold and must not be moved, potted on, treated or sold.",
    step2StaffBody:
      "Tell {owner} straight away so they can check the plants, call APHA and follow the inspector's instructions.",
    step3Heading: "3. Report to APHA",
    step3Body:
      "Call APHA Plant Health on {phone} (England and Wales) straight away if a notifiable pest or disease (one you are legally required to report) is suspected.",
    aphaGuidanceShort: "APHA reporting guidance",
    callNotesCopied: "Call notes copied",
    copyCallNotes: "Copy call notes",
    printButton: "Print",
    aphaReportedLead: "Reported to APHA",
    aphaReported: "{lead} on {day} by {by}.",
    aphaReportedWithRef: "{lead} on {day} by {by}. Reference: {reference}.",
    noAphaReportYet: "No APHA call has been recorded for this hold yet.",
    recordAnotherAphaUpdate: "Record another APHA update",
    recordAphaContacted: "Record that APHA was contacted",
    aphaFormHeading: "Record APHA report",
    aphaWhoLabel: "Who contacted APHA",
    aphaWhoPlaceholder: "e.g. Sam Fielding",
    aphaDateLabel: "Date reported",
    aphaReferenceLabel: "APHA reference (optional)",
    aphaReferencePlaceholder: "Case or call reference",
    aphaNotesLabel: "What APHA said (optional)",
    saveAphaReportButton: "Save APHA report",
    step4Heading: "4. What the inspector said",
    step4OwnerOrigin:
      "Use the form below once the plant health inspector has cleared the hold, or to mark that the hold was recorded by mistake. If the inspector instructs you to move or treat these plants while the hold stands, open Move or Treated on this tray.",
    step4FromOrigin: "Only the owner can clear this hold, from {code}.",
    step4Staff:
      "Only {owner} can end this hold once APHA has cleared the plants or confirmed a mistake.",
    whatFoundLegend: "What did you find?",
    clearOption: "I found no plant health concerns.",
    minorOption:
      "I found a minor problem, such as aphids or mildew, that doesn't need reporting.",
    suspectedOption: "I suspect a pest or disease that must be reported.",
    releasedOption: "The plant health inspector has cleared the hold.",
    mistakeOption: "This hold was recorded by mistake (false alarm).",
    suspectedGuidance:
      "Keep the plants isolated. Do not move, sell or treat them without instructions from APHA. Report what you found to APHA straight away on 0300 1000 313.",
    suspectedNoticeStaff:
      "Keep the plants isolated. Do not move, sell or treat them. Tell {owner} straight away so they can inspect the plants and report to APHA on 0300 1000 313.",
    mistakeCaution:
      "Only use this if the hold was started by mistake, such as a wrong tray or clear frost or wind scorch. Your explanation stays permanently in the plant health register.",
    aphaGuidanceLink: "Go to APHA reporting guidance",
    holdStaysNotice:
      "The hold stays in place until the inspector clears it and the owner records the clearance.",
    mistakeLabel: "Why was this hold recorded by mistake?",
    clearedPrompt: "Who cleared the hold, and what did they say?",
    sawPrompt: "What did you see?",
    saveHold: "Save and put the plants on hold",
    submitMistake: "End hold as recorded by mistake",
    saveClearance: "Save the clearance",
    saveExamination: "Save the examination",
    findingsRequired:
      "Please write down what you found or who cleared the hold.",
    savedSuspected:
      "The examination is saved and the plants are on hold. Report this to APHA on 0300 1000 313.",
    savedSuspectedStaff:
      "The examination is saved and the plants are on hold. Tell {owner} straight away.",
    savedMinor: "The examination and the problem you noted are saved.",
    savedMistake:
      "The hold has been ended as recorded by mistake. The reason is kept in the plant health register.",
    savedReleased: "The clearance is saved and this tray's hold has ended.",
    savedClear: "The examination is saved.",
    holdChanged:
      "The hold on this tray has changed. Go back and check the latest examination before releasing it.",
    saveFailed:
      "The examination couldn't be saved. Please check your notes and try again.",
    offline:
      "There's no connection. Keep this page open and try again when you have a signal.",
  },
  passportCard: {
    missing: "missing",
    botanicalName: "Botanical name",
    traceabilityCode: "Traceability code",
    origin: "Origin",
    legend:
      "A is the botanical name, B is our registration number, C is our batch code and D is the country the plants were grown in. E is left empty.",
  },
  production: {
    heading: "Trays & bulk work",
    treatmentHeading: "Record a treatment",
    loadingTrays: "Loading trays and bulk work…",
    loadFailed:
      "What's growing couldn't be loaded just now. Please try again in a moment.",
    backToProduction: "Back to Production",
    backToRecordWork: "Back to Record work",
    backToPlace: "Back to {place}",
    thePlace: "the place",
    startNewBatch: "Start a new batch",
    stopChoosing: "Stop choosing",
    chooseSeveral: "Choose several",
    chooseAllShown: "Choose all {count} shown",
    undoWorkOn: "Undo work on {code}",
    undidBulkAll: {
      one: "Undid that work.",
      other: "Undid that work on all {count} trays.",
    },
    someCouldntUndo: "Some of those couldn't be undone just now.",
    undoLeftSummary: {
      one: "{reason} 1 tray is still left to undo.",
      other: "{reason} {count} trays are still left to undo.",
    },
    undidBulkPartial: {
      one: "Undid that work on 1 tray.",
      other: "Undid that work on {count} trays.",
    },
    undoBulkButton: {
      one: "Undo",
      other: "Undo on all {count} trays",
    },
    placesLoadProblem:
      "The places couldn't be loaded, so this may not show everything in the chosen place. Please try again.",
    unavailablePlace:
      "That place is no longer in use, so all places are shown.",
    treatmentHint:
      "Scan a tray or bench label, pick a bench below, or choose trays from the list, then say what you used.",
    treatmentScanLabel: "Scan a tray or bench label",
    treatmentScanPlaceholder: "Tray or place code",
    treatmentScanAdd: "Add to selection",
    treatmentByPlaceHeading: "Or choose by bench or place",
    treatmentPlaceChip: "{place} ({count})",
    treatmentShowAllPlaces: "Show all {count} places",
    treatmentShowFewerPlaces: "Show fewer places",
    treatmentAddedTray: "Added {code}.",
    treatmentTrayAlreadyChosen: "{code} is already chosen.",
    treatmentTrayNotFound: "No active tray has the label {code}.",
    treatmentAddedPlace: {
      one: "Added 1 tray in {place}.",
      other: "Added {count} trays in {place}.",
    },
    treatmentPlaceAlreadyChosen: {
      one: "The tray in {place} is already chosen.",
      other: "All {count} trays in {place} are already chosen.",
    },
    treatmentPlaceEmpty: "There are no active trays in {place}.",
    treatmentPlaceNotFound: "No place has the label {code}.",
    choosingHint:
      "Tap or click trays to choose them, then pick what to do with them all below.",
    findTrayLabel: "Find a tray",
    findTrayPlaceholder: "Plant, label or batch",
    orderTraysLabel: "Order trays",
    sortOldest: "Longest at stage",
    sortNewest: "Newest at stage",
    sortPlant: "Plant A to Z",
    sortMost: "Most plants",
    traysNoun: "trays",
    stageGroupAria: "Stage",
    allStages: "All",
    findLabel: "Find",
    findPlaceholder: "Plant, label or batch",
    placeLabel: "Place",
    allPlaces: "All places",
    here: "Here",
    supplierLabel: "Supplier",
    allSuppliers: "All suppliers",
    purposeLabel: "Purpose",
    allPurposes: "All purposes",
    emptyNothingGrowing:
      "Nothing is growing yet. Start a new batch to see it here.",
    emptyNoMatch: "Nothing matches that.",
    tableCaption: "Everything growing",
    columns: {
      label: "Label",
      plant: "Plant",
      plants: "Plants",
      stage: "Stage",
      purpose: "Purpose",
      days: "Days",
      place: "Place",
      pot: "Pot",
      supplier: "Supplier",
    },
  },
  photos: {
    kinds: {
      Growing: "The plants",
      Packet: "Seed packet",
      Label: "Label",
      Packaging: "Packaging",
    },
    day: "Day {day}",
    photoFallback: "Photo",
    thisBatch: "this batch",
    loadFailed: "Photos for this batch couldn't be loaded just now.",
    signedOutSave:
      "You've been signed out. Sign in again to try saving this photo.",
    smallerFile: "Choose a smaller JPEG, PNG or WebP photo.",
    saveOfflineKeepOpen:
      "That photo couldn't be saved. Keep Hortiplanner open and try again once you have a signal.",
    saveRetry: "That photo couldn't be saved. Please try again.",
    readFailed:
      "That photo couldn't be read. Try taking it again or choose a JPEG, PNG or WebP photo.",
    discardPhoto: "Discard photo",
    stripAria: "Photos of this batch",
    dialogAria: "Photo",
    addLegend: "Add a photo",
    saving: "Saving the photo…",
    saveFailed: "That photo couldn't be saved.",
    saveOffline: "That photo couldn't be saved. Check the connection.",
    removeConfirm: "Remove this photo? It can't be brought back.",
    removeButton: "Remove this photo",
    removeFailed: "That photo couldn't be removed.",
    removeOffline: "That photo couldn't be removed. Check the connection.",
    pending: {
      Growing: "This photo of the plants hasn't been saved yet.",
      Packet: "This seed packet photo hasn't been saved yet.",
      Label: "This label photo hasn't been saved yet.",
      Packaging: "This packaging photo hasn't been saved yet.",
    },
  },
} as const;
