export const ask = {
  heading: "Ask Hortiplanner",
  conversationAria: "Conversation",
  newConversation: "New conversation",
  newShort: "New",
  yourConversations: "Your conversations",
  conversationsShort: "Conversations",
  startAgain: "Start again",
  openFullPage: "Open full page",
  fullPageShort: "Full page",
  closePanel: "Close Ask Hortiplanner",
  backToAsking: "Back to asking",
  rename: "Rename",
  renameLabel: "Name of this conversation",
  saveName: "Save the name",
  deleteConversation: "Delete this conversation",
  deleteAllConversations: "Delete all your conversations",
  whatIsSentAndKept: "What is sent and what is kept",
  whatItLookedAt: "What it looked at",
  tryAsking: "Try asking",
  introWithClimate:
    "Ask about plants, or about the nursery's own trays, losses, treatments, climate and jobs. It reads the records but never changes them, and it can be wrong, so check before acting on it.",
  introWithoutClimate:
    "Ask about plants, or about the nursery's own trays, losses, treatments and jobs. It reads the records but never changes them, and it can be wrong, so check before acting on it.",
  spendCompact:
    "Your questions have cost {month} this month, and the nursery pays for them.",
  spendHeading: "What your questions cost",
  spendFull: "They have cost {month} this month and {total} in all.",
  spendNote:
    "The nursery pays for every question, and the owner can see this total too. Photos, long conversations and questions that need a lot looked up cost more.",
  underOneCent: "under 1 cent",
  privacyBase:
    "Your question goes to the model the owner chose through OpenRouter, asking for providers that keep nothing. With it go the name of the screen you asked from, any filters and search words on that screen, plants, places, trays, seed store, lifecycles, mother plants, work, losses, treatments, climate, plant health checks, notes as they were typed, and the photos you add or ask about.",
  privacyBusinessOn:
    "For this owner session, financial sharing is turned on, so Money ledgers, supplier invoices, trade invoice summaries, batch costs, supplier contact details and issued passports can also go with your question. Staff names, map coordinates, and customer emails, phone numbers or postal addresses are never sent.",
  privacyBusinessOff:
    "It is never sent customers, money, supplier invoices, trade invoices, batch costs, where places are on the map, or who recorded the work.",
  privacyCarryOn:
    "When you carry on a conversation, its earlier questions and answers go too, and if you mention something from before, Ask Hortiplanner can look through your own earlier conversations for it.",
  privacySaved:
    "Hortiplanner keeps your conversations so you can come back to them. Only you can open them: nobody else who uses Hortiplanner can, the owner included. They are stored with the nursery's information and are in its backups, so whoever looks after the server could reach them, and it's best not to put anything private in a question. Photos you send aren't kept. You can keep up to 100 conversations. After that, starting a new one removes the one you added to longest ago. A conversation goes when you delete it, or a year after you last added to it. The owner sees what your questions cost and when you asked, but never what you asked.",
  privacyNotSaved:
    "Hortiplanner's server keeps what each question cost, who asked and when, but not what was asked. Your conversations aren't kept here, because other people can sign in this way on this device.",
  privacyPacketPhoto:
    'When you read a seed packet in New batch, only that photo is sent to the model, with nothing from your records. It isn\'t kept in your conversations. Hortiplanner keeps it with the batch unless you untick "Keep this photo with the batch".',
  keptNoticeBody:
    "Hortiplanner now keeps your conversations so you can come back to them. Only you can open them, and you can delete them whenever you like.",
  keptNoticeUnderstand: "I understand",
  subjectPhotoSent:
    "Hortiplanner sends this photo, and what it knows about {subject}, with your question.",
  subjectSent:
    "Hortiplanner sends what it knows about {title} with your question.",
  financesOffNotice:
    "Sharing nursery finances and buying records with Ask Hortiplanner is turned off by default. Turn it on in settings to ask about Money ledgers, supplier invoices, trade invoices, or batch costs.",
  openSettingsButton: "Open Ask Hortiplanner settings",
  conversationsLoading: "Your conversations are loading.",
  conversationsEmpty:
    "You haven't any conversations yet. When you ask something, it is kept here so you can come back to it.",
  aboutPill: "About {label}",
  lastAddedOn: "You last added to it on {date}.",
  composer: {
    sentWithQuestionAlt: "Sent with your question",
    toSendAlt: "To send with the question",
    stopAskingAboutAria: "Stop asking about {title}",
    removePhotoAria: "Remove this photo",
    addPhoto: "Add a photo",
    yourQuestion: "Your question",
    photoPlaceholder: "What would you like to know about the photo?",
    defaultPlaceholder: "Ask about plants or the nursery…",
    askButtonAria: "Ask",
  },
  lines: {
    askedFrom: "Asked from {page}.",
    sentPhotos: {
      one: "You sent a photo with this question. Hortiplanner doesn't keep photos.",
      other:
        "You sent {count} photos with this question. Hortiplanner doesn't keep photos.",
    },
    sentPhotoAlt: "Sent with the question",
    itLookedAt: "It looked at",
    answerCost: "This answer cost {cost}.",
    lookingThroughRecords: "Looking through the records…",
  },
  aboutButtons: {
    photo: "Ask about this photo",
    place: "Ask about this place",
    tray: "Ask about this tray",
    money: "Ask Hortiplanner about finances",
    figures: "Ask Hortiplanner about figures",
    seedStock: "Ask Hortiplanner about this seed",
    lifecycle: "Ask Hortiplanner about this lifecycle",
    batch: "Ask Hortiplanner about this batch",
    purchase: "Ask Hortiplanner about this supplier invoice",
    supplier: "Ask Hortiplanner about this supplier",
    plant: "Ask about this plant",
    compact: "Ask",
  },
  aboutTitles: {
    tray: "tray {label}",
    batch: "batch {code}",
    money: "the Money ledger",
    figures: "Figures",
    photoOf: "a photo of {subject}",
  },
  confirmDeleteOne: "Delete this conversation? It can't be brought back.",
  confirmDeleteAll: {
    one: "Delete your conversation? It can't be brought back.",
    other:
      "Delete all your conversations? There are {count}, and they can't be brought back.",
  },
  errors: {
    couldntDelete:
      "That couldn't be deleted. Please check the connection and try again.",
    conversationGone:
      "That conversation isn't here any more. It may have been deleted.",
    conversationGoneKeepQuestion:
      "That conversation isn't here any more. It may have been deleted. Your question is still in the box, so you can ask it in a new conversation.",
    renameFailed: "That name couldn't be saved. Please try again.",
    renameOffline:
      "That name couldn't be saved. Please check the connection and try again.",
    staffForbidden: "The owner hasn't let staff use Ask Hortiplanner.",
    genericFailed: "That couldn't be asked. Please try again.",
  },
  refusals: {
    NotSetUp:
      "Ask Hortiplanner isn't set up yet. The owner adds an OpenRouter key and chooses a model under Settings, AI assistant.",
    TooMany:
      "That's a lot of questions this hour. Please wait a while before asking more.",
    KeyRefused:
      "OpenRouter turned the key away: it may be out of credit or past its limit. The owner can check it at openrouter.ai.",
    ModelUnavailable:
      "The chosen AI model can't answer questions here. The owner can choose another under Settings, AI assistant.",
    Unavailable: "The AI service didn't answer. Please try again in a minute.",
    ConversationFull:
      "This conversation is as long as it can be. Please start a new one to carry on.",
    CantReadPhotos:
      "The chosen AI model can't read photos. The owner can choose one that can under Settings, AI assistant.",
  },
  suggestions: {
    tray1: "How is this tray doing?",
    tray2: "What should I do with this tray next?",
    plant1: "How do I look after this plant?",
    plant2: "When and how should I propagate this plant?",
    place1: "What needs doing here this week?",
    place2: "Has anything here been waiting too long?",
    placeClimate: "Has it been too cold or too hot here?",
    seed1: "Should we sow or check this seed soon?",
    seed2: "Which batches have already been sown from this seed lot?",
    lifecycle1: "Summarise this crop's progress and any gaps.",
    lifecycle2: "What should happen next in this lifecycle?",
    batch1: "Trace where this batch came from and what is growing now.",
    batch2: "Have any losses or treatments been recorded on this batch?",
    supplier1: "What seed packets and trays do we have from this supplier?",
    supplier2:
      "Summarise recent supplier invoices and totals for this supplier.",
    purchase1:
      "Summarise this supplier invoice and whether its lines are linked to Seed store or batches.",
    purchase2:
      "Are any items on this supplier invoice still not linked to a batch or seed packet?",
    money1: "Summarise sales, spending and outstanding balances.",
    money2: "When was the running total lowest, and when did it recover?",
    figures1:
      "Which plants have the best margin and which batches still lack costs?",
    figures2:
      "Which plants have the highest germination and propagation survival rates?",
    photoPlace: "What can you see in this photo?",
    photoPlant: "What can you see in this photo, and is anything wrong?",
    default1: "What needs attention this week?",
    default2: "Which sown trays have waited longest without germinating?",
    default3: "What did we lose in the last month, and why?",
    defaultClimate: "How cold did the greenhouses get this week?",
    defaultBusiness:
      "Summarise income, spending and supplier invoices not paid yet for the last 12 months.",
    defaultGeneral: "How do I take lavender cuttings, and when?",
  },
  search: {
    buttonLabel: "Search",
    dialogAria: "Search Hortiplanner",
    inputPlaceholder: "Search for a tray, plant, seed lot, place or page",
    escKey: "Esc",
    closeAria: "Close search",
    unavailable:
      "Hortiplanner can't get to the trays, plants and places just now, so only pages are shown. Close Search and open it again to try once more.",
    partlyOffline:
      "Hortiplanner couldn't be reached just now, so some of these may be out of date and some may be missing.",
    resultsAria: "Search results",
    suggestionsAria: "Suggestions",
    loading: "Looking through the trays, plants and places…",
    emptyTitle: "Nothing matches “{query}”.",
    emptyHint:
      "Try part of a plant's name, a place, or the code on a label, such as C000123.",
    keyboardHints:
      "Press {up} or {down} to choose a result and {enter} to go to it. {shortcut} opens Search from any screen.",
    goToHeading: "Go to",
    headings: {
      label: "Label",
      trays: "Trays",
      batches: "Batches",
      plants: "Plants",
      seedStock: "Seed store",
      places: "Places",
      suppliers: "Suppliers",
      purchases: "Supplier invoices",
      customers: "Customers",
      invoices: "Trade invoices",
      pages: "Pages",
    },
    moreMatch: {
      label: {
        one: "1 more label matches. Type a little more to narrow it down.",
        other:
          "{count} more labels match. Type a little more to narrow them down.",
      },
      trays: {
        one: "1 more tray matches. Type a little more to narrow it down.",
        other:
          "{count} more trays match. Type a little more to narrow them down.",
      },
      batches: {
        one: "1 more batch matches. Type a little more to narrow it down.",
        other:
          "{count} more batches match. Type a little more to narrow them down.",
      },
      plants: {
        one: "1 more plant matches. Type a little more to narrow it down.",
        other:
          "{count} more plants match. Type a little more to narrow them down.",
      },
      seedStock: {
        one: "1 more seed lot matches. Type a little more to narrow it down.",
        other:
          "{count} more seed lots match. Type a little more to narrow them down.",
      },
      places: {
        one: "1 more place matches. Type a little more to narrow it down.",
        other:
          "{count} more places match. Type a little more to narrow them down.",
      },
      suppliers: {
        one: "1 more supplier matches. Type a little more to narrow it down.",
        other:
          "{count} more suppliers match. Type a little more to narrow them down.",
      },
      purchases: {
        one: "1 more purchase matches. Type a little more to narrow it down.",
        other:
          "{count} more purchases match. Type a little more to narrow them down.",
      },
      customers: {
        one: "1 more customer matches. Type a little more to narrow it down.",
        other:
          "{count} more customers match. Type a little more to narrow them down.",
      },
      invoices: {
        one: "1 more invoice matches. Type a little more to narrow it down.",
        other:
          "{count} more invoices match. Type a little more to narrow them down.",
      },
      pages: {
        one: "1 more page matches. Type a little more to narrow it down.",
        other:
          "{count} more pages match. Type a little more to narrow them down.",
      },
    },
    resultsSaidNone: "Nothing matches that.",
    resultsSaidAll: {
      one: "There is 1 match.",
      other: "There are {count} matches.",
    },
    resultsSaidPartial: {
      one: "There is 1 match, and the best {shown} are shown.",
      other: "There are {count} matches, and the best {shown} are shown.",
    },
    actions: {
      recordWorkTitle: "Record work",
      recordWorkDetail: "Scan a label, find a tray, or undo recent work.",
      startBatchTitle: "Start a new batch",
      startBatchDetail: "Sow seed, take cuttings or bring plants in.",
      treatTitle: "Record a treatment",
      treatDetail: "Spray or feed several trays at once.",
      moveManyTitle: "Move trays",
      moveManyDetail: "Move a lot of trays to one place in one go.",
      labelSheetsTitle: "Print labels on A4",
      labelSheetsDetail:
        "Print labels for trays, places or plants on sticker sheets.",
      needsTitle: "Needs a look",
      needsDetail: "See what's waiting for someone to deal with it.",
      askDetail: "Ask a question about the nursery and its plants.",
      inSidebar: "It's in the sidebar.",
      underHubInSidebar: "It's under {hub} in the sidebar.",
      inBottomBar: "It's in the bar at the bottom.",
      underHubInBottomBar: "It's under {hub} in the bar at the bottom.",
      underMore: "It's under More.",
      underMoreThenHub: "It's under More, then {hub}.",
      settingsDetail: "It's at the bottom of the sidebar.",
      inSettingsUnder: "It's in Settings, under {group}.",
      openLabelTitle: "Open the label {code}",
      openOldTrayDetail:
        "It isn't one of the trays growing now, but it may be an old one.",
      openOldPlaceDetail:
        "It isn't one of the places in use now, but it may be an old one.",
    },
    resultDetails: {
      containerKind: {
        Tray: "Tray",
        PotGroup: "Pots",
        BenchLot: "Loose group on a bench",
        GardenBed: "Garden bed",
      },
      emptyContainer: {
        Tray: "Empty tray",
        PotGroup: "Empty pots",
        BenchLot: "Empty loose group on a bench",
        GardenBed: "Empty garden bed",
      },
      listPair: "{first} and {last}",
      noPlaceRecorded: "No place recorded",
      fromBatch: "From batch {code}",
      batchDetail: {
        one: "It's in 1 tray now, and this opens its trace report.",
        other: "It's in {count} trays now, and this opens its trace report.",
      },
      growingIn: {
        one: "Growing in 1 tray",
        other: "Growing in {count} trays",
      },
      noneGrowingNow: "None growing now",
      listedUnder: "Listed under {category}",
      placeIn: "{kind} in {within}",
      registration: "Registration {registration}",
      supplier: "Supplier",
      paid: "Paid",
      unpaid: "Not paid",
      customer: "Customer",
      creditNote: "Credit note",
      invoice: "Invoice",
      cancelled: "Cancelled",
    },
    pageWords: {
      lifecycles:
        "production lifecycles growing stock trays stages ready provenance seeds loss lost dead died photo picture",
      production:
        "trays bulk work growing stock stages ready choose several treatment spray feed loss lost dead died",
      seedStock: "seed stock store packets grams lots",
      trace: "traceability report history batch",
      whereWeStand:
        "inspector authorised pesticide report pest supplier document compliance apha plant health",
      register:
        "plant health register apha passports issued received examinations inspection inspector audit",
      treatments: "pesticide spray mapp treatment records",
      plants: "catalogue species varieties",
      mothers: "cuttings stock plants",
      places: "locations greenhouses benches polytunnels map",
      climate: "temperature humidity sensors weather",
      jobs: "rota watering feeding spraying tasks",
      invoices: "sales selling bills credit notes owed owe unpaid customer",
      customers: "buyers clients",
      consignments: "passports dispatch deliveries",
      purchases: "buying receipts orders owed owe unpaid supplier bills",
      suppliers: "seed companies vendors",
      money: "takings income spending accounts owed owe unpaid due",
      figures: "statistics survival reports charts",
      costs: "missing costs prices",
      account:
        "profile password passkey picture tune me sign out appearance dark light theme",
      privacy:
        "your data and privacy personal details erasure retention gdpr how long kept",
      nursery: "name address logo vat registration authorisation",
      email: "smtp mail alerts digest checklist inspection",
      features: "switches turn on off",
      map: "satellite picture key esri",
      potSizes: "pots containers sizes potting allowances",
      consumables: "compost labels sundries supplies purchases",
      assistant: "ai openrouter model",
      apiAccess: "api token mcp agent bearer key",
      sensors: "thermometers climate",
      printers: "label printer zebra calibrate alignment darkness adjust test",
      labelRolls: "label stock rolls ribbon stickers tags",
      labels: "label designs sizes",
      staff: "people team invite",
      signingIn: "sign in login oidc authentik",
      stations: "shared devices bench tablets pin",
      data: "backups export import example data starting afresh",
      about: "version licence",
    },
    actionWords: {
      home: "home scan record undo mistake photo picture loss lost dead",
      start: "new batch sow seed cuttings bought",
      treat: "treatment spray feed drench fungicide pesticide",
      moveMany: "move several trays",
      labelSheets: "print labels sheets stickers a4",
      needs: "bell alerts notifications",
      ask: "assistant ai question chat help",
      settings: "settings preferences setup",
    },
  },
  page: {
    traceability: "Traceability",
    searching: "Searching '{search}'",
    filteredTo: "Filtered to {filters}",
    filteredToSearching: "Filtered to {filters}, searching '{search}'",
  },
  askSession: {
    pastConversationsCouldntBeLoadedJust:
      "Past conversations couldn't be loaded just now. Please try again.",
    thatConversationCouldntBeLoadedJust:
      "That conversation couldn't be loaded just now. Please try again.",
  },
  pageShowing: {
    inTheSeedStore: "in the seed store",
    sown: "sown",
    germinated: "germinated",
    growing: "growing",
    readyToSell: "ready to sell",
    sold: "sold",
    growingInAndThePlacesInside: "growing in {place} and the places inside it",
    withGapsInTheirRecords: "with gaps in their records",
    includingFinishedCrops: "including finished crops",
    needsChecking: "needs checking",
    finishedSeed: "finished seed",
    in: "in {location}",
    from: "from {supplier}",
    for: "for {purposeLabel}",
    buying: "Buying",
    unpaidSupplierInvoices: "unpaid supplier invoices",
    seedSupplierInvoices: "seed supplier invoices",
    includingVoidedSupplierInvoices: "including voided supplier invoices",
  },
} as const;
