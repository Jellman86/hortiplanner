export const home = {
  greeting: "Hello, {name}",
  screenTitles: {
    home: "Record work",
    container: "Tray",
    start: "New batch",
    healthCheck: "Plant health check",
    camera: "Scan",
    settings: "Settings",
    production: "Trays & bulk work",
    place: "Place",
    moveMany: "Move trays",
    labelSheets: "Labels on A4",
    plants: "Plants",
    manage: "Manage",
    ask: "Ask Hortiplanner",
    needs: "Needs a look",
  },
  crumbs: {
    recordWork: "Record work",
    production: "Production",
    scan: "Scan",
    needsALook: "Needs a look",
    plants: "Plants",
    ask: "Ask Hortiplanner",
    settings: "Settings",
  },
  topbar: {
    ask: "Ask Hortiplanner",
    recordedWorkRegionAria: "Recorded work",
  },
  banners: {
    backupsStopped:
      "The backups may have stopped. The nursery's records aren't being protected until this is put right.",
    backupsNeverReported:
      "Hortiplanner has never heard from the backups. Please check that the nursery's records are being backed up.",
    seeBackups: "See backups",
    sending: "Sending…",
    sendNow: "Send now",
    couldntBeSaved: "This couldn't be saved: {description}",
    forgetIt: "Forget it",
    othersWaiting: {
      one: "{count} thing recorded by {name} is waiting on this device. They'll send when {name} signs in here.",
      other:
        "{count} things recorded by {name} are waiting on this device. They'll send when {name} signs in here.",
    },
    queueUpdateFailed:
      "This device could not update its waiting work. Check its storage and try again.",
    queueKeepOpenFailed:
      "This device could not update its waiting work. Keep Hortiplanner open and try again.",
    noPlaceLabel: "No place has the label {code}.",
    againPrefix: "Again: {description}",
    againWithLabel: "Again: {description}{dot} Label: {code}",
    undonePrefix: "Undone: {words}",
    trayNotUndone: "{code} hasn't been undone. {problem}",
    undoConfirm:
      'Undo "{description}"? It stays in the tray\'s history, marked as undone.',
  },
  signal: {
    noSignal: "There's no signal.",
    cantReach: "This device can't reach Hortiplanner just now.",
    carryOn:
      "You can still record work on trays. It's saved on this device and sent later.",
    waiting: {
      one: "{count} thing is waiting to send. Keep Hortiplanner open and it'll go when it can.",
      other:
        "{count} things are waiting to send. Keep Hortiplanner open and they'll go when they can.",
    },
    alertsNotChecked: "Alerts and jobs can't be checked just now.",
    see: "See what's waiting",
    hide: "Hide what's waiting",
    listAria: "Work waiting to send",
  },
  gettingStartedDismissFailed:
    "The setup checklist was put away on this device, but couldn't be saved to the server just now.",
  readyNotice:
    "You're ready. When something happens to a tray, scan its label and press what happened.",
  reloadButton: "Reload",
  laterButton: "Later",
  waitingBlockedAll: {
    one: "1 thing is waiting behind work that couldn't be saved. Use Try again or Forget it below to let it send.",
    other:
      "{count} things are waiting behind work that couldn't be saved. Use Try again or Forget it below to let them send.",
  },
  waitingBlockedSome: {
    one: "1 thing is waiting to send ({blocked} waiting behind work that couldn't be saved below). Keep Hortiplanner open once you're back in signal, and use Try again or Forget it below for anything that couldn't be saved.",
    other:
      "{count} things are waiting to send ({blocked} waiting behind work that couldn't be saved below). Keep Hortiplanner open once you're back in signal, and use Try again or Forget it below for anything that couldn't be saved.",
  },
  unsavedPhotosOneTray: {
    one: "1 photo hasn't been saved yet. Keep Hortiplanner open and go back to its tray once you have a signal to try again.",
    other:
      "{count} photos haven't been saved yet. Keep Hortiplanner open and go back to their tray once you have a signal to try again.",
  },
  unsavedPhotosMultiTrays: {
    one: "1 photo hasn't been saved yet. Keep Hortiplanner open and go back to its tray once you have a signal to try again.",
    other:
      "{count} photos haven't been saved yet. Keep Hortiplanner open and go back to their trays once you have a signal to try again.",
  },
  otherWaitingNamed: {
    one: "1 thing recorded by {name} is waiting on this device. It'll send when {name} signs in here.",
    other:
      "{count} things recorded by {name} are waiting on this device. They'll send when {name} signs in here.",
  },
  otherWaitingAnonymous: {
    one: "1 thing recorded earlier is waiting on this device. It'll send when the person who recorded it signs in here.",
    other:
      "{count} things recorded earlier are waiting on this device. They'll send when the person who recorded them signs in here.",
  },
  signOutWaitingWorkSentence: {
    one: "1 thing you recorded is still waiting to send and will go next time you sign in on this device.",
    other:
      "{count} things you recorded are still waiting to send and will go next time you sign in on this device.",
  },
  signOutWaitingPhotosSentence: {
    one: "1 unsaved photo on this device will be lost if you sign out.",
    other:
      "{count} unsaved photos on this device will be lost if you sign out.",
  },
  signOutWaitingBoth: "{waiting} {photos} Sign out anyway?",
  signOutWaitingOnlyWork: {
    one: "1 thing you recorded is still waiting to send and will go next time you sign in on this device. Sign out anyway?",
    other:
      "{count} things you recorded are still waiting to send and will go next time you sign in on this device. Sign out anyway?",
  },
  signOutWaitingOnlyPhotos: {
    one: "1 unsaved photo on this device will be lost if you sign out. Sign out anyway?",
    other:
      "{count} unsaved photos on this device will be lost if you sign out. Sign out anyway?",
  },
  signOutEverywhereBoth:
    "Sign out on this device and every other phone or computer where you're signed in? {waiting} {photos}",
  signOutEverywhereWork: {
    one: "Sign out on this device and every other phone or computer where you're signed in? 1 thing you recorded is still waiting to send and will go next time you sign in on this device.",
    other:
      "Sign out on this device and every other phone or computer where you're signed in? {count} things you recorded are still waiting to send and will go next time you sign in on this device.",
  },
  signOutEverywherePhotos: {
    one: "Sign out on this device and every other phone or computer where you're signed in? 1 unsaved photo on this device will be lost if you sign out.",
    other:
      "Sign out on this device and every other phone or computer where you're signed in? {count} unsaved photos on this device will be lost if you sign out.",
  },
  signOutEverywhereFailed:
    "Other devices couldn't be signed out right now. Please try again.",
  done: {
    savedOnDevice: "{message}. Saved on this device for now.",
    seeTraysAt: "See the trays at {place}",
    undoQueuedFor: "Undo saved on this device for now: {words}",
  },
  lookup: {
    heading: "Find a tray or place",
    useCamera: "Use the camera",
    codeLabel: "Scan a label or type its code",
    codePlaceholderShort: "C000012",
    codePlaceholderLong: "Tray or place code",
    codeEmptyAlert:
      "The box is empty. Scan a label, or type the code printed on it, such as C000012 for a tray or P0003 for a place.",
    openLabelButton: "Open this label",
    findTrayLabel: "No label? Find a tray",
    findTrayPlaceholder: "Plant, place or code",
    findTrayEmpty:
      "We can't find a tray for that. Try the plant's name, or press the magnifying glass at the top.",
    fromDeviceNotice:
      "The latest trays couldn't be loaded just now, so this is searching trays last saved on this device.",
    traysFoundAria: "Trays found",
    emptyContainer: "Empty",
    noPlaceRecorded: "No place recorded",
    showingFirst:
      "Showing the first {shown} of {total}. Type more to narrow it down.",
  },
  startSomethingNew: {
    heading: "Start something new",
    printLabelsA4: "Print labels on A4",
    printLabelsA4Hint: "Print tray, place or plant labels on sticker sheets.",
  },
  recent: {
    heading: "Recent",
    doItAgain: "Do it again",
    showFewer: "Show fewer entries",
    showAll: "Show all recent work",
    showMore: "Show more recent work",
    loadMore: "Load more recent work",
    loadMoreFailed:
      "Older work couldn't be loaded just now. Please try again in a moment.",
    olderWorkHint: "Find older work on the tray's History.",
    undoAll: "Undo all {count}",
    hideTrays: "Hide trays",
    showTrays: {
      one: "Show 1 tray",
      other: "Show {count} trays",
    },
    confirmUndoGroup:
      'Undo "{summary}"? Each entry stays in its tray\'s history, marked as undone.',
    empty:
      "Nothing has been recorded yet. Scan a label, find a tray, or start a new batch.",
    printLabel: "Print label",
    printLabelCode: "Print label {code}",
  },
  benchBar: {
    regionAria: "Nursery stages",
    numbersFrom: "These numbers are from {when}.",
    numbersNotKnown: "These numbers can't be shown just now.",
    buying: "Buying",
    seedStore: "Seed store",
    growing: "Growing",
    ready: "Ready",
    plantLinesWaiting: {
      one: "plant line waiting",
      other: "plant lines waiting",
    },
    invoicesLogged: {
      one: "invoice logged",
      other: "invoices logged",
    },
    packetsToCheck: {
      one: "1 packet · {uncertain} to check",
      other: "{count} packets · {uncertain} to check",
    },
    packetsReadyToSow: {
      one: "packet ready to sow",
      other: "packets ready to sow",
    },
    traysGrowing: {
      one: "tray growing",
      other: "trays growing",
    },
    traysReadyToSell: {
      one: "tray ready to sell",
      other: "trays ready to sell",
    },
  },
  jobsDue: {
    needsAttention: "Sort first",
    needsALook: "Needs a look",
    goTo: "Go to {place}",
    alertsRefreshFailed:
      "We couldn’t refresh the alerts. Open the bell to check again.",
    jobsRefreshFailed:
      "We couldn’t refresh the jobs. Check your connection and try again.",
    jobDoneStatus: "{title} is done.",
    markDoneFailed: "That couldn't be marked done.",
    markDoneOffline: "Marking a job done needs a signal.",
    undoTooLate:
      "That can't be undone any more, because a job can only be undone for a quarter of an hour.",
    undoOffline: "Undoing needs a signal.",
    heading: "Jobs due",
    noneDueToday: "No jobs are due today.",
    daysLate: {
      one: "{count} day late",
      other: "{count} days late",
    },
    dueToday: "Due today",
    lastDone: "last done {day}",
    lastDoneBy: "last done {day} by {by}",
    showFewerJobs: "Show fewer jobs",
    showAllJobsDue: {
      one: "Show the {count} job due",
      other: "Show all {count} jobs due",
    },
    seeAllJobs: "See all the jobs",
    todayHeading: "Today",
    upToDate: "You’re up to date. There’s nothing waiting for you here.",
    upToDateStaff: "There are no jobs due today.",
  },
  needs: {
    heading: "Needs a look",
    viewAria: "Needs a look view",
    alertsTab: "Alerts",
    missingDetailsTab: "Missing details",
    checkFailed:
      "This list couldn't be checked just now. Please try again in a minute.",
    offlineCheckedAt:
      "This list was last checked at {checked}, and there's no signal to check it again.",
    offlineNeedsSignal: "This list needs a signal.",
    needsAttention: "Sort first",
    housekeeping: "Housekeeping",
    nothingNeedsALook: "Nothing needs a look just now.",
    nothingNeedsALookStaff:
      "There are no reminders for you just now. The owner gets the ones about plant health and paperwork.",
    openMissingDetails: "Open Missing details ({count})",
    placeNames: {
      record: "Record work",
      data: "Data and backups",
      nursery: "Nursery details",
      register: "Plant health register",
      plants: "Plants",
      climate: "Climate",
      invoices: "Trade invoices",
      production: "Production",
      "seed-stock": "Seed store",
      jobs: "Jobs",
      costs: "Costs to fill in",
      resolve: "Missing details",
    },
    kickers: {
      syncIssue: "Sync issue",
      backups: "Backups",
      plantHealth: "Plant health",
      passports: "Passports",
      seedStore: "Seed store",
      jobs: "Jobs",
      traceability: "Where from",
      costs: "Costs",
      invoices: "Trade invoices",
      production: "Production",
      climate: "Climate",
      other: "Other",
    },
    actions: {
      reviewUnsaved: "Review unsaved work",
      checkBackups: "Check backups",
      viewHeldTrays: "View held trays",
      openConsignments: "Open consignments",
      updateNurseryDetails: "Update nursery details",
      updateRenewalDate: "Update renewal date",
      checkPlantHealth: "Check plant health",
      recordPassports: "Record passports",
      addBotanicalNames: "Add botanical names",
      checkXylella: "Check Xylella hosts",
      checkSeedStore: "Check seed store",
      viewLateJobs: "View late jobs",
      openRecordWork: "Open Record work",
      linkSeedAndInvoices: "Say where they came from",
      fillInCosts: "Fill in costs",
      viewOverdueInvoices: "View overdue trade invoices",
      countSeedlings: "Count seedlings",
      reviewReadyTrays: "Review ready trays",
      checkSeedPackets: "Check seed packets",
      openClimate: "Open Climate",
    },
    refusedTitle: {
      one: "1 thing you recorded couldn't be saved",
      other: "{count} things you recorded couldn't be saved",
    },
    refusedWhy: {
      one: "It's still on this device. You can try it again, or forget it, from Record work.",
      other:
        "They're still on this device. You can try each one again, or forget it, from Record work.",
    },
    bellName: {
      zero: "Needs a look, nothing just now",
      one: "Needs a look, 1 thing",
      other: "Needs a look, {count} things",
    },
    announcementOne: "Something new needs a look: {title}.",
    announcementMany: {
      one: "{count} more thing needs a look.",
      other: "{count} more things need a look.",
    },
  },
  camera: {
    scanHeading: "Scan a label",
    fallbackHeading: "Find a tray or place",
    stopCamera: "Stop the camera",
    unavailable: "The camera isn't available",
    stillUnavailable: "The camera still isn't available",
    continuousUnavailable:
      "The camera isn't available. Check Hortiplanner is allowed to use it.",
    startingCamera: "Starting the camera…",
    tryCameraAgain: "Try the camera again",
    typeInstead: "Type the code instead",
    useTheCamera: "Use the camera",
    instructions: "Hold the square code on the label in front of the camera.",
    problems: {
      notAllowed:
        "Hortiplanner isn't allowed to use the camera. You can type the code or search for the tray below. To scan instead, allow the camera in your browser's settings, then try again.",
      notFound:
        "We couldn't find a camera on this device. You can type the code or search for the tray below.",
      inUse:
        "The camera didn't start, and another app may be using it. You can type the code or search for the tray below, or close the other app and try again.",
      generic:
        "The camera didn't start. You can type the code or search for the tray below, or try the camera again.",
    },
  },
} as const;
