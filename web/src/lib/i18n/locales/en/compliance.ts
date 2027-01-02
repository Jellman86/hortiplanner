export const compliance = {
  countries: {
    grownInNetherlands: "Grown in the Netherlands",
    grownIn: "Grown in {country}",
  },
  inspection: {
    overallReady: "Hortiplanner's checks are clear",
    thingsToLookAt: {
      one: "1 thing to look at",
      other: "{count} things to look at",
    },
    status: {
      pass: "Clear",
      warn: "Worth checking",
      fail: "Action needed",
    },
    basis: {
      law: "The law",
      suggestion: "Our suggestion",
      goodPractice: "Good practice",
    },
    where: {
      nursery: "Nursery details",
      plants: "Plants",
      seedStock: "Seed store",
      lifecycles: "Production",
      purchases: "Supplier invoices",
      consignments: "Consignments",
      register: "Examinations",
      fallback: "Open section",
    },
    deliveryKind: {
      test: "Test email",
      inspectionReadiness: "Inspection checklist",
      alertDigest: "Alert digest",
      plantHealthHold: "Plant health hold alert",
    },
    loadError:
      "Inspection readiness could not be checked right now. Please try again in a minute.",
    emailSettingsError:
      "Email settings couldn't be loaded just now. Please try again.",
    noEmails: "Enter at least one colleague's email address.",
    sendError:
      "The checklist email could not be sent right now. Check your email settings and try again.",
    sentNotice: "Inspection checklist emailed to {recipients} ({sentAt}).",
    heading: "Inspection readiness",
    helpTopic: "APHA inspection readiness",
    emailChecklist: "Email this checklist",
    composerHeading: "Email pre-inspection checklist",
    composerHelpTopic: "Emailing the inspection checklist",
    checkingMail: "Checking outgoing mail settings...",
    mailDisabled:
      "Sending email is turned off on this server, so checklist emails cannot go out from here.",
    mailNotConfigured:
      "Outgoing mail is not set up yet. Configure your SMTP server first so Hortiplanner can email colleagues.",
    setUpEmail: "Set up email in Settings",
    recipientName: "Recipient name (optional)",
    emailAddresses: "Email addresses",
    emailAddressesPlaceholder: "colleague@example.com",
    teamEmailsAria: "Team email addresses",
    personalNote: "Personal note (optional)",
    personalNotePlaceholder: "Please sort these items before the APHA visit.",
    includeOptional:
      "Include optional tidy-up items (missing invoice PDFs and packet balances)",
    previewSummary: "Preview what will be sent",
    sendButton: "Send checklist email",
    startHealthCheck: "Check plant health",
  },
  whereWeStand: {
    title: "Where we stand",
    loadError:
      "We couldn't check where we stand just now. Please try again in a moment.",
    refresh: "Refresh",
    scopeNote: "These checks are for nurseries in England and Wales.",
    loading: "Checking your records…",
    savedForYear: "Saved for this year.",
    declSaveError: "That couldn't be saved just now. Please try again.",
    authorised: "Authorised",
    nothingConfirmedYet: "Nothing confirmed yet",
    checkingMail: "Checking outgoing mail settings…",
    sending: "Sending…",
    previewNeedsDoingLabel: "Needs doing:",
    blockedMailDisabled: "Email is turned off on this server.",
    blockedMailUnconfigured: "Set up outgoing mail in Settings before sending.",
    blockedInvalidEmail: "Fix the email address above before sending.",
    blockedNoEmail: "Enter at least one email address above to send.",
    heroClear:
      "None of the legal duties we check need doing today. We last looked at {time}.",
    heroActionSub:
      "We last looked at {time}. These are legal duties from your nursery records. Good practice reminders sit separately below.",
    heroClearSub:
      "This only covers what Hortiplanner can see in your records, not legal advice. See What we don't check below.",
    whyButton: "Why?",
    readOfficialRule: "Read the official rule",
    comingUp: "Coming up",
    nurseryDetails: "Nursery details",
    openJobs: "Open Jobs",
    goodPractice: "Good practice",
    nothingToLookAt: "Nothing to look at",
    toLookAtCount: "{count} to look at",
    goodPracticeIntro:
      "These are helpful nursery checks and tidying-up jobs, never counted with the legal duties above.",
    goodPracticeClear: "All good-practice checks are up to date.",
    whatYouToldUs: "What you've told us",
    theNursery: "the nursery",
    regMissing: "You haven't recorded an APHA registration number yet.",
    authYesUntil:
      "You told us APHA has authorised you to issue UK plant passports until {day}.",
    authYesBare:
      "You told us APHA has authorised you to issue UK plant passports.",
    authNotConfirmed:
      "You haven't confirmed APHA authorisation to issue UK plant passports yet.",
    updateInNurseryDetails: "Update in Nursery details",
    confirmedBadge: "Confirmed",
    needsConfirmingBadge: "Needs confirming",
    declConfirmedPlain: "You told us this was in place on {day}.",
    declConfirmedBy: "You told us this was in place on {day} ({by}).",
    declConfirmedNote: "You told us this was in place on {day}: {note}",
    declConfirmedByNote:
      "You told us this was in place on {day} ({by}): {note}",
    declNoteAria: "Note for {title}",
    declNotePlaceholder: "Optional note (e.g. contact name)",
    confirmAgain: "Confirm again",
    confirmForYear: "Confirm for this year",
    pastGaps: "Past gaps",
    pastGapsIntro:
      "Consignments that left without a plant passport stay here permanently with what you did about them.",
    pastGapHeading: "Consignment {number} to {sentTo} (sent {sentOn})",
    pastGapActionPlain: "Action recorded on {date}: {note}",
    pastGapActionBy: "Action recorded on {date} by {by}: {note}",
    whatWeDontCheck: "What we don't check",
    whatWeDontCheckSummary:
      "Scotland, Northern Ireland, pesticide certificates, waste…",
    whatWeDontCheckBody:
      "Hortiplanner checks plant health and invoice records for England and Wales (APHA / Defra and UK VAT rules). It does not cover Scotland (SASA), Northern Ireland (DAERA), plant exports, direct imports beyond recording a phytosanitary certificate number, professional pesticide user registration, spraying certificates or chemical storage, waste transfer notes, water abstraction licences, employers' liability insurance, invasive non-native plant bans, or filing VAT or Making Tax Digital returns. Nothing in Hortiplanner is legal advice.",
    externalRules: {
      scotland: "Scotland plant health (SASA)",
      northernIreland: "Northern Ireland plant health (DAERA)",
      pesticideUser: "Register as a professional pesticide user (GOV.UK)",
      waste: "Managing business waste and transfer notes (GOV.UK)",
      water: "Water abstraction licences (GOV.UK)",
      insurance: "Employers' liability insurance (GOV.UK)",
      invasive: "Invasive non-native plants you must not sell (GOV.UK)",
      alignment:
        "UK/EU plant health alignment planned for 1 March 2028 (GOV.UK)",
    },
    inspectorButton: "An inspector is here",
    worryingButton: "I've seen something worrying",
    inspectorSectionAria: "Tools for an APHA inspection",
    inspectorIntro:
      "Open any record the inspector asks to see, or print your suspected pest and disease plan.",
    traceBatch: "Trace a batch",
    plantHealthRegister: "Plant health register",
    treatmentsList: "Treatments list",
    printPestPlan: "Print suspected pest plan",
    pestPlanHeading: "Suspected pest and disease plan",
    pestPlanNurseryLabel: "Nursery:",
    pestPlanRegLabel: "APHA registration:",
    notRecorded: "Not recorded",
    pestPlanStep1Lead: "Stop moving and selling the plants.",
    pestPlanStep1Body:
      "Put the tray on a plant health hold in Hortiplanner straight away. Keep the tray and any related trays isolated.",
    pestPlanStep2: "Do not spray or destroy them without APHA instructions.",
    pestPlanStep3Lead: "Report to APHA straight away",
    pestPlanStep4Lead: "Check where related plants are and who has had them",
    worryingSectionAria: "Suspected pest or disease",
    activeHoldsHeading: "Active plant health holds",
    openHoldSteps: "Open hold steps",
    aphaGuidance: "APHA reporting guidance",
    theLaw: "The law",
    ourSuggestion: "Our suggestion",
    theseEmailAddressesDoNotLook:
      "These email addresses do not look right: {invalid}.",
    eGSam: "e.g. Sam",
    quickPick: "Quick pick:",
    hi: "Hi {recipientName},",
    hello: "Hello,",
    note: "Note: {note}",
    legalChecks: {
      one: "{count} legal check.",
      other: "{count} legal checks.",
    },
    n1ThingNeedsDoingToday: "1 thing needs doing today",
    thingsNeedDoingToday: "{count} things need doing today",
    youToldUsHasAphaRegistration:
      "You told us {nurseryName} has APHA registration number {registrationNumber}.",
    records: {
      one: "{count} record",
      other: "{count} records",
    },
    onOrViaTheDefraPlant:
      "{reportToAphaStraight} on {n03001000313} or via the Defra Plant Health Portal.",
    recordWhoContactedAphaAndAny:
      "Record who contacted APHA and any reference number on the tray's Plant health screen.",
    usingTraceABatchAndThe:
      "{checkWhereRelatedPla} using Trace a batch and the hold card.",
    ifYouSuspectANotifiableOr:
      "If you suspect a notifiable or quarantine pest or disease (a serious one you are legally required to report), keep the plants isolated.",
    doNotMoveSellOrTreat:
      "Do not move, sell or treat them without instructions from APHA.",
    contactAphaOn: "Contact APHA on {n03001000313}.",
  },
  register: {
    helpTopic: "the plant health register",
    helpText:
      "This is the nursery's plant health register for APHA inspections in England and Wales. It brings together the plant passports you have issued, the passports you have received and the examinations you have recorded, kept for at least three years.",
    printShort: "Print",
    printWideSuffix: "the register",
    loadError:
      "The register couldn't be fetched just now. Please try again in a minute.",
    dateOrderError: "The first day must be on or before the last day.",
    loading: "Loading the plant health register…",
    activeGrowthConfirmed: "{rule} Active growth was confirmed.",
    operatorAria: "Operator registration",
    operatorKicker: "APHA professional operator",
    operatorHelpTopic: "APHA operator registration",
    regNumberNotRecorded: "Registration number not recorded",
    status: {
      regMissing: "Registration number missing",
      authUnconfirmed: "Authorisation not confirmed",
      renewalNotRecorded: "Renewal date not recorded",
      renewalOverdue: "Authorisation renewal overdue",
      renewalDueSoon: "Renewal due soon",
      authorised: "Authorisation recorded",
    },
    presets: {
      threeYears: "Last 3 years",
      thisYear: "This year",
      ninetyDays: "Last 90 days",
    },
    operatorSentences: {
      theNursery: "The nursery",
      registered:
        "You told us {who} is registered as a plant health professional operator with the number {number}.",
      regMissing:
        "{who}'s plant health registration number isn't recorded yet. Please add it under Settings, Nursery details.",
      authUnconfirmed:
        "You haven't confirmed APHA authorisation to issue UK plant passports yet. Confirm it under Settings, Nursery details once APHA has authorised you.",
      renewsOn:
        "You told us its authorisation to issue plant passports renews on {day}.",
      renewalMissing:
        "The date its authorisation to issue plant passports renews isn't recorded yet. Please add it under Settings, Nursery details.",
    },
    examinationKind: {
      passport: "Before issuing a passport",
      holdPlaced: "Plant health hold",
      holdCleared: "Plant health hold cleared",
      holdMistake: "Hold recorded by mistake",
      aphaReported: "Reported to APHA",
      healthCheck: "Plant health check",
    },
    spanSentence:
      "This shows what was issued, received and examined from {from} to {to}. Issued and received passports must be kept for three years, which is how far back it looks unless you change the dates.",
    receivedStatus: {
      Held: "Kept on file",
      UsedUp: "Used up",
      NoLongerValid: "No longer valid",
    },
    counts: {
      passports: {
        zero: "no passports",
        one: "1 passport",
        other: "{count} passports",
      },
      passportsInDates: {
        zero: "no passports in these dates",
        one: "1 passport in these dates",
        other: "{count} passports in these dates",
      },
      examinations: {
        zero: "no examinations",
        one: "1 examination",
        other: "{count} examinations",
      },
      examinationsInDates: {
        zero: "no examinations in these dates",
        one: "1 examination in these dates",
        other: "{count} examinations in these dates",
      },
      certificates: {
        zero: "no certificates",
        one: "1 certificate",
        other: "{count} certificates",
      },
    },
    quickDateRangesAria: "Quick date ranges",
    traceBatch: "Trace a batch",
    treatmentsList: "Treatments list",
    hideDates: "Hide the dates",
    chooseOtherDates: "Choose other dates",
    from: "From",
    to: "To",
    showDates: "Show these dates",
    summaryAria: "Register summary",
    passportsIssued: "Passports issued",
    passportsReceived: "Passports received",
    examinations: "Examinations",
    issuedHelpTopic: "issued plant passports",
    receivedHelpTopic: "received plant passports",
    downloadCsv: "Download as a spreadsheet (CSV)",
    noIssuedTitle: "No passports were issued in these dates.",
    noIssuedBody:
      "Passports you issue from a tray or for a consignment will appear here.",
    openConsignments: "Open consignments",
    issuedCardHead: "{qty} to {to}",
    notUsedBadge: "Not used",
    markedNotUsedPlain: "Marked not used on {day}: {reason}",
    markedNotUsedBy: "Marked not used on {day} by {by}: {reason}",
    notUsedShort: "Not used ({day}): {reason}",
    sentDay: "Sent {day}",
    consignmentPackage: "Consignment {consignment}, package {pack}",
    examinedBy: "Examined {at} by {by}: {findings}",
    boughtFromPlain: "Bought from {supplier}",
    boughtFromWithCodes: "Bought from {supplier}, passport {codes}",
    passportCodes: "Passport {codes}",
    traceBatchCode: "Trace batch {code}",
    inSeedStore: "In Seed store",
    seedStore: "Seed store",
    noReceivedTitle: "No passports were received in these dates.",
    noReceivedBody:
      "Record a supplier's plant passport on a tray or in Seed store when bought-in plants or regulated seed arrive.",
    receivedCardHead: "From {supplier}",
    receivedStatusBy: "{status}. Recorded by {by}.",
    recordedBy: "Recorded by {by}",
    registrationNumber: "Registration {number}",
    phytoHeading: "Phytosanitary certificates (direct imports)",
    phytoNote:
      "Direct-import phytosanitary certificates kept alongside received passports for APHA inspections. These are certificates, not UK plant passports.",
    phytoCardHead: "Phytosanitary certificate {number}",
    phytoFromOrigin: "From {supplier} · Origin {origin}",
    phytoOrigin: "Origin {origin}",
    holdsLabel: "Plant health holds",
    holdsHelpTopic: "plant health holds",
    noExamsTitle: "No examinations were recorded in these dates.",
    noExamsBody:
      "You can check a whole bench or growing area together, or record an examination on any tray's page.",
    examCardHeadTray: "{at}, tray {code}",
    by: "By {examinedBy}",
    batchesInTheTray: "{kind}. Batches in the tray: {batchCodes}.",
  },
  treatments: {
    title: "Treatments list",
    helpTopic: "plant protection product records",
    helpText:
      "In the UK, plant protection product records must be kept for at least three years (Regulation 1107/2009, Article 67). The plants in each treated tray are recorded automatically. Hortiplanner does not check product approvals, spraying certificates or chemical storage.",
    loadError:
      "Treatments couldn't be loaded just now. Please try again in a moment.",
    print: "Print",
    loading: "Loading treatments…",
    showing: {
      zero: "Showing no treatments.",
      one: "Showing 1 treatment.",
      other: "Showing {count} treatments.",
    },
    empty: "No treatments were recorded in these dates.",
    noCropRecorded: "No crop recorded",
    dose: "Dose: {dose}",
    area: "Area: {area}",
    mapp: "MAPP: {mapp}",
    inspectorInstruction: "Inspector instruction: {summary}",
    columns: {
      dateAndTime: "Date and time",
      tray: "Tray",
      crop: "Crop",
      product: "Product",
      mappNumber: "MAPP number",
      dose: "Dose",
      areaTreated: "Area treated",
      recordedBy: "Recorded by",
      inspectorInstruction: "Inspector instruction",
    },
    hideTheDates: "Hide the dates",
    from: "From",
    to: "To",
  },
  consignments: {
    title: "Consignments",
    helpTopic: "consignments",
    helpText:
      "A consignment is a set of plants going out together, packed in one or more packages. A package going to a business, or ordered online, by phone or by post, gets one plant passport covering everything in it.",
    sendPlants: "Send plants",
    loadError:
      "Consignments couldn't be loaded just now. Please try again in a moment.",
    loading: "Loading consignments…",
    crumbDetail: "Consignment {number}",
    crumbNew: "New consignment",
    kinds: {
      TradeSale: {
        label: "To a business",
        why: "Plants moved to another business need a UK plant passport.",
      },
      DistanceSale: {
        label: "Ordered online, by phone or by post",
        why: "Plants sold online, by phone or by post need a UK plant passport, even when you deliver them to a home gardener yourself.",
      },
      InPerson: {
        label: "To a home gardener in person",
        why: "Plants sold in person to a home gardener need no passport. A landscaper, gardener, shop, council or charity counts as a business, even if they collect.",
      },
      OwnSite: {
        label: "To our other site",
        why: "Moving plants between your own sites within 10 miles under the same registration needs no passport. Moves over 10 miles need a UK plant passport.",
        whyOver:
          "Plants moved more than 10 miles between your own sites, or to another registered operator, need a UK plant passport.",
        whyWithin:
          "Moving plants between your own sites within 10 miles under the same registration needs no passport.",
        whyChoose:
          "Choose whether the sites are within 10 miles under the same registration, or further apart.",
      },
    },
    problems: {
      invoiceCancelled:
        "That invoice has been cancelled, so these plants can't use it for a passport any more.",
      idInUse:
        "This form has already been used to record something else. Please start a new one.",
      tooMany:
        "One of the trays doesn't hold that many plants now. Please check the numbers.",
      plantHealthHold:
        "One or more trays in this consignment are on a plant health hold. Keep them isolated and contact APHA before moving or selling them.",
      authorisationUnconfirmed:
        "Confirm that your plant health authorisation is current today before issuing this passport.",
      missingReceivedPassportUnconfirmed:
        "No supplier's passport is recorded for these plants. Tick to confirm before issuing.",
      noActivePassport:
        "There is no active passport left on this package to mark as not used.",
      notExamined:
        "Examine the plants in this package first, and tick to say so.",
      sentInPast:
        "A plant passport has to go with the plants, so it can't be made after the date they left. Contact your plant health inspector about what to do, or correct the date sent if it was wrong.",
      notLate:
        "Follow-up notes are only for consignments that went in the past without a plant passport.",
      notSent:
        "These plants were already marked as never sent, so this consignment cannot be changed or given a passport.",
      alreadyNotSent: "This consignment is already marked as never sent.",
      issued:
        "This consignment has had a passport, so it can't be removed. It has to stay in your records.",
      dateWithPassport:
        "These plants have a passport, so choose a day from when it was issued up to today.",
      alreadySent:
        "The day these plants were sent has passed, so their passport can't be marked as not used. If they never left, open the consignment and press These plants never went.",
      reasonNeeded:
        "Say why the plants didn't go. Their passport is kept with that reason.",
      previewChanged:
        "The passport details have changed. Preview the passport again before issuing it.",
      cannotIssue:
        "One of the trays in this package can't have a passport yet. Open the tray's plant passport to see what's missing, such as the nursery's registration number.",
      badRequest:
        "Say who the plants are going to, and put at least one tray in each package.",
      generic: "That couldn't be recorded. Please try again.",
    },
    recipientMismatchOne:
      "Invoice {invoices} is billed to {customers} rather than {recipient}. Check the recipient if this isn't a third-party delivery.",
    recipientMismatchMany:
      "Invoices {invoices} are billed to {customers} rather than {recipient}. Check the recipient if this isn't a third-party delivery.",
    chosenRecipientFallback: "the chosen recipient",
    multipleCustomersWarning:
      "These invoiced lines belong to different customers ({customers}). Check before recording if they shouldn't share one consignment.",
    latePassportNotice:
      "These plants went on {date}. A plant passport has to go with them, so it can't be made now. Contact your plant health inspector about what to do.",
    blocked: {
      ownSiteDistance:
        "Choose whether the sites are within 10 miles or over 10 miles first.",
      homeGardener:
        "Tick the box above to confirm this VAT-registered customer is buying for their own home garden, or choose To a business.",
      recipient:
        "Choose a customer or enter who the plants are going to first.",
      overdrawn:
        "Lower the quantities that are more than the trays hold first.",
      packages: "Choose a tray and at least 1 plant for each package first.",
    },
    notFound: "That consignment could not be found.",
    detailLoadError:
      "That consignment couldn't be loaded just now. Please try again.",
    previewLoadError:
      "The passport preview couldn’t be loaded. Please try again.",
    sentOnSaveError: "The date sent couldn't be updated. Please try again.",
    notSentSaveError:
      "That couldn't be saved just now. Please try again shortly.",
    lateActionRequired:
      "Please write down what was done about this missing passport.",
    lateActionSaveError:
      "Your note couldn't be saved just now. Please try again.",
    confirmRemove:
      "Remove consignment {number}? Do this only if it was recorded by mistake.",
    trayWords: "{code} · {plant} · {qty} there",
    trayWordsWithPlace: "{code} · {plant} · {qty} there · {place}",
    packagesCount: {
      one: "1 package",
      other: "{count} packages",
    },
    passportsToIssueCount: {
      one: "1 passport to issue",
      other: "{count} passports to issue",
    },
    backToConsignments: "Back to consignments",
    detailSummary: "{kind} to {sentTo}, {day}",
    neverSentAria: "Plants never went",
    neverSentHeading: "These plants did not leave the nursery",
    lateNoteAria: "Recorded late-passport note",
    lateNoteHeading: "Late-passport note recorded for {day}",
    pastGapAria: "Missing plant passport",
    pastGapRecordedOn: "Past gap recorded on {day}",
    recordedByAt: "Recorded by {by}, {at}.",
    recordedByOnly: "Recorded by {by}.",
    recordedAtOnly: "Recorded {at}.",
    hideDateChange: "Hide date change",
    correctDateSent: "Correct the date sent",
    changeDateSent: "Change the date sent",
    updateWhatWasDone: "Update what was done",
    recordWhatWasDone: "Record what was done",
    correctDateSentHint:
      "Choose the day the plants really go. The old date stays in your records.",
    dateWithPassportHint:
      "The passport was issued on {day}, so choose a day from then up to today. The old date stays in your records.",
    dateReasonLabel: "Why are you changing it? (optional)",
    dateReasonPlaceholder: "The courier came a day late",
    dateChangesHeading: "Changes to the date sent",
    dateChanged: "{by} changed it from {before} to {after}, {at}.",
    changeReason: "Reason: {reason}",
    saveDateSent: "Save date sent",
    actionDateLabel: "Date action was taken",
    whatWasDoneLabel: "What was done?",
    whatWasDonePlaceholder:
      "Spoke to APHA inspector, checked batch trace and notified the customer.",
    saveWhatWasDone: "Save what was done",
    packageHeading: "Package {number}",
    lineDetailPlain: "batch {code}, from {tray}",
    lineDetailInvoice: "batch {code}, from {tray}, sold on invoice {invoice}",
    lineDetailInvoiceCustomer:
      "batch {code}, from {tray}, sold on invoice {invoice} ({customer})",
    propagatingWarningDetail:
      "Ornamental propagating material (including seeds, plugs, cuttings and liners) and specified fruit or vegetable propagating material must also travel with a separate supplier document. A plant passport does not replace it.",
    passportCaption: "Passport for package {number}",
    passportPreviewCaption: "Preview of the passport for package {number}",
    issuedOn: "Issued {day}",
    printPassport: "Print the passport",
    markNotUsed: "Mark not used",
    voidReasonLabel: "Why wasn't this passport used?",
    voidReasonPlaceholder: "Wrong customer chosen before dispatch",
    voidDateLabel: "Date",
    voidKeepNote:
      "The passport stays on your register marked Not used and releases these plants so a fresh passport can be issued.",
    saveAsNotUsed: "Save as not used",
    voidReasonRequired: "Enter why this passport wasn't used before saving.",
    activeGrowthCheck:
      "These plants have been growing here without a break for at least two weeks under cover, or four weeks outside. If you're not sure, leave this empty and the passport will show the country they came from.",
    loadingPreview: "Loading the passport preview…",
    refreshPreview: "Refresh the passport preview",
    previewPassport: "Preview the passport",
    confirmMissingReceivedPassport:
      "I understand no supplier's passport is recorded and still want to issue this passport.",
    confirmAuthorisation:
      "I confirm our plant health authorisation is current today.",
    confirmExamined:
      "I've examined the plants in this package just now and they're fit to move",
    findingsLabel: "Anything noticed (optional)",
    findingsPlaceholder: "No pests or diseases seen",
    checkPreviewFirst:
      "Check the preview first. Once a passport is issued it can't be changed.",
    issueBlockedPreview:
      "Fix the passport problems above and refresh the preview first.",
    issueBlockedAuth:
      "Tick the box above to confirm your plant health authorisation is current.",
    issueBlockedMissingReceived:
      "Tick the box above to confirm issuing without a received supplier passport.",
    issueBlockedExamined:
      "Tick the box above to confirm you've examined the plants in this package.",
    issuePassportButton: "Issue its passport",
    onePassportFootnote:
      "One passport covers each package: part B once, then each batch's botanical name, code and origin together. The examination is recorded on each tray with your name.",
    plantsNeverWentButton: "These plants never went",
    removeConsignment: "Remove this consignment",
    dateSentLabel: "Date sent",
    notSentConfirmBody:
      "Mark this consignment as never sent so it stops counting as sent or missing a passport. Any passports marked not used stay in the plant health register.",
    notSentWithPassportBody:
      "This consignment will stop counting as sent. Its passports will be marked as not used, with today's date and the reason you give, and they stay in the plant health register.",
    notSentReasonLabel: "Why didn't they go? (optional)",
    notSentReasonNeededLabel: "Why didn't they go?",
    notSentReasonPlaceholder: "Customer cancelled order before dispatch",
    confirmPlantsNeverWent: "Confirm plants never went",
    propagatingWarningNew:
      "If these are ornamental propagating material (including seeds, plugs, cuttings or liners) or specified fruit or vegetable propagating material, prepare a separate supplier document to travel with them. A passport does not replace it.",
    howAreTheyGoing: "How are they going?",
    withinTenMiles: "Within 10 miles (same registration)",
    overTenMiles: "Over 10 miles (or different registration)",
    passportNeededLead: "A passport is needed.",
    noPassportNeededLead: "No passport is needed.",
    customersLoadError:
      "The customer list couldn't be loaded just now. You can still type who the plants are going to, or try again.",
    goingTo: "Going to",
    notOnCustomerList: "Someone not on the customer list",
    recipientNameLabel: "Name",
    recipientNamePlaceholder: "Who the plants go to",
    vatCustomerNotice:
      "{name} has a VAT number ({vat}), so they look like a business. Plants for a business need a UK plant passport even if collected in person.",
    confirmHomeGardener:
      "I confirm these plants are for a home gardener's own garden, not a business, landscaper, shop, council or charity.",
    goingOn: "Going on",
    notesOptional: "Notes (optional)",
    notesPlaceholder: "Courier, order number…",
    bothStockAndInvoicedFailed:
      "Trays and already-invoiced plants couldn't be loaded just now, so you can't choose plants to send yet. Please try again.",
    stockLoadFailed:
      "Trays couldn't be loaded just now, so you can't choose plants to send yet. Please try again.",
    invoicedLoadFailed:
      "Already-invoiced plants couldn't be loaded just now. Please try again if you need them.",
    doesntTakeOffTray:
      "Plants can come from the trays, or from a trade invoice if they've been invoiced already. Recording a consignment doesn't take plants off a tray. To do that, press Sold on the tray, or choose the tray on a trade invoice.",
    noCountedTrays: "There are no counted trays to send from.",
    trayLabel: "Tray",
    chooseOption: "Choose…",
    inTraysGroup: "In the trays",
    alreadyInvoicedGroup: "Already invoiced",
    plantsLabel: "Plants",
    removeTray: "Remove this tray",
    overdrawnError:
      "That tray holds {holds}, fewer than asked for across the packages.",
    addAnotherTray: "Add another tray",
    removePackage: "Remove this package",
    addAnotherPackage: "Add another package",
    recordConsignment: "Record the consignment",
    searchLabel: "Search consignments",
    searchPlaceholder: "Customer or number",
    pastGapsHeading: "Past gaps",
    pastGapsIntro:
      "Consignments that left without a plant passport and have follow-up action recorded. They stay on the record and are never deleted.",
    actionRecordedOn: "action recorded {day}",
    notSentHeading: "Plants that never went",
    notSentIntro:
      "Consignments cancelled before dispatch. They do not count as sent, and any passports marked not used stay in the plant health register.",
    plantsNeverWentTag: "plants never went",
    emptyTitle: "There are no consignments yet.",
    emptyBody:
      "Record one when you send plants to another business or by post, so you can issue their plant passports.",
    recordFirstConsignment: "Record your first consignment",
    noSearchMatches: "No consignments match that search.",
    recordedOnByThisConsignmentNo:
      "Recorded on {notSentAt} by {notSentBy}: {notSentReason} This consignment no longer counts as sent or missing a passport.",
    recordedOnByThisConsignmentNo2:
      "Recorded on {notSentAt} by {notSentBy}. This consignment no longer counts as sent or missing a passport.",
    recordedOnThisConsignmentNoLonger:
      "Recorded on {notSentAt}: {notSentReason} This consignment no longer counts as sent or missing a passport.",
    recordedOnThisConsignmentNoLonger2:
      "Recorded on {notSentAt}. This consignment no longer counts as sent or missing a passport.",
    anyPassportsMarkedNotUsedStay:
      "Any passports marked not used stay in the plant health register.",
    recorded: "Recorded.",
    notUsed: "Not used",
    passportIssuedMarkedNotUsedOn:
      "{notUsed}: passport issued {issuedOn}, marked not used on {voidedOn} ({voidReason}).",
    passportIssuedMarkedNotUsedOn2:
      "{notUsed}: passport issued {issuedOn}, marked not used on {voidedOn}.",
    passportIssued: "{notUsed}: passport issued {issuedOn} ({voidReason}).",
    passportIssued2: "{notUsed}: passport issued {issuedOn}.",
    ukPlantPassportsCoverGreatBritain:
      "UK plant passports cover Great Britain only.",
    sendingPlantsToNorthernIrelandNeeds:
      "Sending plants to Northern Ireland needs a Northern Ireland Plant Health Label (NIPHL) or phytosanitary certificate. This address or note looks like a Northern Ireland (BT) postcode.",
    sendingPlantsToNorthernIrelandNeeds2:
      "Sending plants to Northern Ireland needs a Northern Ireland Plant Health Label (NIPHL) or phytosanitary certificate.",
    invoice: "Invoice {invoiceNumber}",
    wentWithoutAPassport: "Went without a passport",
    passportsIssued: "Passports issued",
  },
  passports: {
    problems: {
      notExamined: "Examine the plants first, and tick to say so.",
      authorisationUnconfirmed:
        "Confirm that your plant health authorisation is current today before issuing this passport.",
      missingReceivedPassportUnconfirmed:
        "No supplier's passport is recorded for these plants. Tick the box above to confirm before issuing.",
      alreadyVoided: "This passport has already been marked as not used.",
      tooMany: "There aren't that many in this tray now. Check the number.",
      changed:
        "Part D has changed since this was opened, so nothing was issued. Check the passport above, then issue it.",
      cannotIssue:
        "Something is stopping this passport being issued. Open it again to see what it is.",
      badRequest:
        "Please say where the plants are going, in under 200 letters.",
      generic: "That couldn't be issued. Please try again.",
    },
    hints: {
      blocked: "Sort out what's missing above first.",
      needIssuedTo: "say where the plants are going",
      needExamined: "tick that you've examined them",
      needAuthorisation: "confirm your authorisation is current",
      needMissingReceived:
        "confirm you want to issue without a received passport",
      toIssue: "To issue it, {steps}.",
      range: "It can cover between 1 and {available} plants.",
    },
    issueHeading: "Passports issued here",
    draftLoadError:
      "The passport details couldn't be loaded just now. Please try again.",
    saleFailedAfterPassport:
      "The passport was issued, but the tray sale couldn't be recorded. Please record the sale separately.",
    issueNetworkError:
      "That couldn't be issued. Check the connection and try again.",
    previewCaption: "The passport that will be issued",
    confirmActiveGrowth:
      "I confirm these plants were in active growth for the time described above. Leave unticked to keep their original country.",
    xylellaUncheckedCaution:
      "Nobody has said whether this plant is a Xylella host, so it is treated as one. Check it under Plants.",
    howManyLabel: "How many plants it covers",
    overMaxMessage:
      "There are only {available} here. Type a number from 1 to {available}, or count the tray.",
    trayHas: "This tray has {available}.",
    goingTo: "Going to",
    goingToPlaceholder: "The business the plants go to",
    confirmExamined:
      "I've examined these plants just now and they're fit to move",
    previewFootnote:
      "Check the preview above first. Once a passport is issued it can't be changed, and the examination is recorded on the tray with your name.",
    loadBothError:
      "Plant passport details couldn't be loaded just now. Please try again in a moment.",
    loadDraftError:
      "New passport details couldn't be checked just now, so a passport can't be issued yet. Please try again.",
    loadIssuedError:
      "Already-issued passports couldn't be loaded just now. Please try again.",
    issueStartButton: "Issue a passport",
    checkingCanIssue: "Checking whether a passport can be issued…",
    voidReasonPlaceholder: "Wrong customer or plants didn't leave",
    voidKeepNote:
      "The passport stays in your register marked Not used and is never deleted.",
    noneIssuedYet: "No passports have been issued for these plants yet.",
    screenTitle: "Plant passports",
    receivedHeading: "Received with the plants",
    receivedLoadError:
      "Received passports couldn't be loaded just now. Please try again.",
    prefillError:
      "Passport details couldn't be pre-filled just now. You can still type them from the label.",
    savedAskedNote:
      "Saved the date you asked the supplier. Record the passport here once it arrives.",
    savedPhytoNote: "Saved phytosanitary certificate {number}.",
    certificate: {
      correct: "Correct this certificate",
      reasonLabel: "Why are you changing it?",
      reasonPlaceholder: "The number was copied wrongly",
      keptNote:
        "The old certificate stays in your plant health register with your reason.",
      save: "Save the correction",
      remove: "Remove this certificate",
      removeConfirm:
        "Remove this certificate? There won't be one on record here until you add another.",
      reasonNeeded: "Say why you're changing or removing this certificate.",
      alreadyRecorded:
        "A certificate is already recorded here. To change it, trace the batch or open the seed packet, then press Correct this certificate.",
      gone: "This certificate has already been removed.",
      changesHeading: "Certificates changed or removed",
      replaced: "{by} replaced certificate {before} with {after}, {at}.",
      removed: "{by} removed certificate {before}, {at}.",
    },
    askedValidationError: "Please check the date you asked the supplier.",
    phytoValidationError:
      "Please enter the phytosanitary certificate number and date.",
    copiedConfirmError:
      "Tick the box to confirm you copied these details from the supplier's plant passport label.",
    receivedSaveError: "Please check the date and parts A, B and D.",
    statusUpdateError:
      "That passport couldn't be updated just now. Please try again.",
    receivedQuestion: "Did a plant passport come with these plants?",
    modeYes: "Yes, copy it from the supplier's label",
    modeAsked: "No, I've asked the supplier for it",
    modePhyto: "Came with a phytosanitary certificate (direct import)",
    dateAsked: "Date you asked",
    noteOptional: "Note (optional)",
    askedPlaceholder: "Emailed supplier for passport",
    phytoNumberLabel: "Phytosanitary certificate number",
    phytoDateLabel: "Certificate date",
    copyDirectlyNote:
      "Copy these directly from the supplier's plant passport label. Part B and Part D aren't pre-filled from your records.",
    suppliersLoadError:
      "The supplier list couldn't be loaded just now. Go back and reopen Plant passports to try again.",
    supplierLabel: "Supplier",
    chooseSupplier: "Choose…",
    dateReceived: "Date received",
    partALabel: "A: Botanical name",
    partBLabel: "B: Registration number (from label)",
    supplierHint: "Saved supplier details say {partB} (check the label).",
    partCLabel: "C: Traceability code",
    partDLabel: "D: Origin (from label)",
    batchHint: "Saved batch details say {partD} (check the label).",
    partELabel: "E (if printed)",
    copiedConfirmTick: "I copied this from the supplier's plant passport label",
    saveDateAsked: "Save date asked",
    saveCertificate: "Save certificate",
    savePassport: "Save passport",
    copiedBlockedStatus:
      "Tick the box above to confirm you copied this from the supplier's plant passport label before saving.",
    addReceivedButton: "Add a received passport",
    receivedCaption: "Passport received from {supplier}",
    receivedSummaryTail: "from {supplier}, {day}",
    plantsChangedCaution:
      "These plants have been potted on since, so this passport no longer covers them. Issue a new one above before selling them where one is needed.",
    noneReceivedYet:
      "No received passports have been recorded for these plants.",
    seedFields: {
      boughtInAria: "Received plant passport",
      seedAria: "Seed plant passport",
      boughtInIntro:
        "Check the plants’ label or delivery note for their UK Plant Passport. Bought-in plants for planting need a supplier passport when moved in Great Britain.",
      seedIntro:
        "Check the seed packet or supplier's paperwork for its UK Plant Passport. Regulated seeds (such as tomato, pepper, chilli, annual sunflower, onion, leek, pea and bean seed) need a supplier passport when moved for planting in Great Britain.",
      boughtInNeedSupplier:
        "Choose the supplier under “Where from?” so the passport can be linked to them.",
      seedNeedSupplier:
        "If you bought this seed, choose its supplier under “Where from?” so the passport can be linked to them.",
      addPlantsPassport: "Add the plants’ passport",
      addSeedPassport: "Add the seed’s passport",
      addLaterHint:
        "If you don’t have the supplier’s passport to hand, you can add it later from the tray’s plant passports or Missing details.",
      legend: "What does the passport say?",
      plantsArrivedLabel: "When did the plants arrive?",
      seedArrivedLabel: "When did the seed arrive?",
      partA: "Part A, botanical name",
      partB: "Part B, registration number",
      partCBoughtIn: "Part C, traceability code (if shown)",
      partCSeed: "Part C, traceability code",
      partD: "Part D, two-letter origin code",
      partE: "Part E, if the passport shows one",
      addLaterButton: "Add the passport later",
      checkPlantsLink: "Check which plants need a passport",
      checkSeedsLink: "Check which seeds need a passport",
    },
  },
  resolve: {
    categories: {
      SeedBalanceUncertain: {
        label: "Packet balances",
        shortLabel: "Packet balances",
        help: "Part of a packet was sown without measuring how much was used. Confirm what is still in the packet.",
      },
      SeedPlantUnmatched: {
        label: "Unmatched seed",
        shortLabel: "Unmatched seed",
        help: "These sown seed packets have not been matched to a plant on your nursery list yet.",
      },
      SeedPassportMissing: {
        label: "Missing passports",
        shortLabel: "Passports",
        help: "These bought-in plants and regulated seeds need a received UK Plant Passport recorded for APHA traceability.",
      },
      TrayUncounted: {
        label: "Uncounted trays",
        shortLabel: "Uncounted trays",
        help: "These seedlings have been growing for over three weeks without a plant count.",
      },
      BatchProvenanceGap: {
        label: "Where batches came from",
        shortLabel: "Where from",
        help: "These batches are missing a link to Seed store, a supplier or a supplier invoice.",
      },
      BatchCostMissing: {
        label: "Missing batch costs",
        shortLabel: "Batch costs",
        help: "These batches do not have a seed or plant cost recorded yet.",
      },
      PlantBotanicalMissing: {
        label: "Botanical names",
        shortLabel: "Botanical names",
        help: "These active growing plants need a full botanical name (genus and species, or genus followed by sp.) for Part A of a UK Plant Passport.",
      },
      PlantXylellaUnchecked: {
        label: "Xylella checks",
        shortLabel: "Xylella checks",
        help: "Confirm whether each active plant can carry Xylella fastidiosa for APHA plant health inspections and Plant Passport origin rules.",
      },
    },
    presets: {
      halfFixed: "Half left (0.5)",
      threeQuartersFixed: "Three quarters left (0.75)",
      quarterFixed: "Quarter left (0.25)",
      half: "Half left ({amount})",
      amountLeft: "{amount} left",
    },
    validation: {
      enterRemaining: "Enter how much is left in the packet.",
      enterPositive: "Enter zero or a positive amount.",
      enterMinimum: "Enter zero if the packet is empty, or at least 0.001.",
      mustBeLess:
        "The amount left must be less than what was there before sowing.",
      minUsedEach:
        "The amount used must leave at least 0.001 for each unmeasured sowing.",
      seedsPerPacket:
        "Enter a whole number of seeds per packet, or leave it blank.",
    },
    provenanceGap: {
      missingSeedStock:
        "Started from seed without linking a seed packet or invoice.",
      missingSupplier:
        "Bought-in plants are missing their supplier or invoice link.",
      missingInvoiceBoughtIn:
        "Bought-in plants are not linked to a supplier invoice yet.",
      missingInvoiceOther: "Not linked to a supplier invoice yet.",
      missingOrigin: "Country of origin is missing for UK Plant Passports.",
      fallback: "Missing supplier or source link.",
    },
    stages: {
      Sown: "Sown",
      Germinated: "Germinated",
      PrickedOut: "Pricked out",
      PottedOn: "Potted on",
      Ready: "Ready",
      Cuttings: "Cuttings",
      BoughtIn: "Bought in",
      Growing: "Growing",
    },
    batchDetail: {
      noStartNoTray: "It isn't in a tray now.",
      noStartOneTray: "It's in tray {trays}.",
      noStartManyTrays: "It's in trays {trays}.",
      boughtInNoTray: "It arrived on {day} and isn't in a tray now.",
      boughtInOneTray: "It arrived on {day} and is in tray {trays}.",
      boughtInManyTrays: "It arrived on {day} and is in trays {trays}.",
      cuttingsNoTray: "Cuttings were taken on {day} and aren't in a tray now.",
      cuttingsOneTray: "Cuttings were taken on {day} and are in tray {trays}.",
      cuttingsManyTrays:
        "Cuttings were taken on {day} and are in trays {trays}.",
      sownNoTray: "It was sown on {day} and isn't in a tray now.",
      sownOneTray: "It was sown on {day} and is in tray {trays}.",
      sownManyTrays: "It was sown on {day} and is in trays {trays}.",
    },
    bulkEmptyError:
      "One of the seed packets couldn't be updated just now. Refreshing the list.",
    loadError:
      "Missing details couldn't be fetched just now. Please try again in a minute.",
    fallbacks: {
      unmatchedSeedPacket: "Unmatched seed packet",
    },
    unmeasuredFallback: "An unmeasured sowing was taken from this packet.",
    alreadyUpdated:
      "This seed packet was already updated, so it is no longer on this list.",
    balanceBadRequest:
      "Check the amount left and seeds per packet, then try again.",
    balanceSaveError:
      "That seed balance couldn't be saved just now. Please try again in a minute.",
    markedEmptyDone: "{label} is marked empty and finished.",
    confirmDiscard:
      "Mark this seed packet as discarded? It will no longer count as seed you can sow.",
    discardError:
      "That packet couldn't be marked discarded just now. Please try again.",
    choosePlantFirst: "Choose a plant from your list first.",
    plantMatchBadRequest:
      "That plant couldn't be linked. Choose an active plant and try again.",
    plantMatchError:
      "That plant match couldn't be saved just now. Please try again.",
    copyFallback: "Select and copy the message above.",
    phytoRequired: "Enter the phytosanitary certificate number and date.",
    passportFieldsRequired:
      "Please check the supplier, received date and passport parts A, B and D.",
    passportSaveError:
      "Please check the supplier, received date and passport parts (A, B and D are required).",
    countInvalid:
      "Enter a whole number of at least 1 plant, or open the tray to record all plants lost.",
    confirmNotKnown:
      "Say that nobody knows what this batch cost? It'll be left out of the cost and profit figures, and as it isn't in a tray now, this can't be changed afterwards.",
    enrichError:
      "Botanical names couldn't be enriched just now. Please try again in a minute.",
    enrichNoneFound: {
      one: "No automatic species match was found for this plant. Match from the plant lists or enter genus and species below.",
      other:
        "No automatic species match was found for these {count} plants. Match from the plant lists or enter genus and species below.",
    },
    botanicalValidation: 'Enter genus and species, or genus followed by "sp.".',
    botanicalSaveError:
      "That botanical name couldn't be saved just now. Please try again.",
    speciesLinkError:
      "That species couldn't be linked just now. Please try again.",
    xylellaSaveError:
      "That Xylella check couldn't be saved just now. Please try again.",
    xylellaBulkError:
      "Xylella checks couldn't be saved just now. Please try again.",
    xylellaAutoError:
      "Automatic Xylella checks couldn't run just now. Please try again in a minute.",
    xylellaAutoAlreadyDone:
      "Every active plant is already marked as a Xylella host or not.",
    xylellaAutoNoneFound: {
      one: "No automatic Xylella decision was available for this plant. Please mark each one below.",
      other:
        "No automatic Xylella decision was available for these {count} plants. Please mark each one below.",
    },
    checkingMissing: "Checking for missing details…",
    emptyOwner:
      "Everything is filled in. There are no missing details just now.",
    emptyStaff: "There are no missing details for you to fill in just now.",
    intro: "Fill in what's missing right here without leaving the list.",
    filterAria: "Filter missing details by kind",
    confirmAllEmpty: "Confirm all {count} empty",
    markAllSingleEmpty: "Mark all single packets empty ({count})",
    enrichingBotanical: "Enriching botanical names…",
    autoFillBotanical: "Auto-fill botanical names",
    checkingXylella: "Checking Xylella hosts…",
    autoCheckXylella: "Auto-check Xylella hosts",
    confirmAllNotXylella: "Confirm all {count} not Xylella hosts",
    markNonHighRiskNotHosts: "Mark {count} non-high-risk plants as not hosts",
    supplierNotSet: "Supplier not set",
    botanicalNone: "No botanical name recorded yet.",
    botanicalNoneInTrays: {
      one: "No botanical name recorded yet. Growing in tray {trays}.",
      other: "No botanical name recorded yet. Growing in trays {trays}.",
    },
    growingInTrays: {
      one: "Growing in tray {trays}",
      other: "Growing in trays {trays}",
    },
    inYourPlantList: "In your plant list",
    highRiskNote:
      "GB high-risk Xylella fastidiosa host. Check and confirm before issuing UK Plant Passports.",
    emptyMarkFinished: "Empty, mark finished",
    otherAmountLeft: "Other amount left",
    openSeedDetails: "Open seed details",
    amountLeftUnit: "Amount left ({unit})",
    approxSeedsPerPacket: "Approx. seeds per packet (optional)",
    searchForDescription: 'Search for "{description}"',
    matchToPlantLabel: "Match to a plant",
    matchToPlantSearch: "Search your plants or add one from the plant lists",
    supplierMessageIntro: "Message you can send to the supplier:",
    askedNotePlaceholder: "Emailed sales desk",
    staysOpenUntilArrives:
      "This stays open until the passport arrives and you record it.",
    phytoPlaceholder: "e.g. NL-PHYTO-2026-88",
    copyPartBDNote:
      "Copy Part B and Part D directly from the supplier's plant passport label. They aren't pre-filled from your supplier or batch records.",
    chooseSupplierOption: "Choose a supplier…",
    partALabel: "Part A (botanical name)",
    partAPlaceholder: "Solanum lycopersicum",
    partBLabel: "Part B (supplier registration from label)",
    partCLabel: "Part C (traceability code)",
    partDLabel: "Part D (country of origin from label)",
    partELabel: "Part E (optional, if shown)",
    recordReceivedPassport: "Record received passport",
    howManyPlantsLabel: "How many plants are there?",
    sayWhereFrom: "Say where it came from",
    matchFromPlantLists: "Match from plant lists",
    chooseSpeciesLabel: "Choose the species for this plant",
    botanicalInputLabel: "Botanical name (genus and species)",
    botanicalInputPlaceholder: "e.g. Rudbeckia hirta or Primula sp.",
    saveBotanicalName: "Save botanical name",
    yesXylellaHost: "Yes, Xylella host",
  },
  resolveGuideUi: {
    whyThisMatters: "Why this matters",
    whatToLookOutFor: "What to look out for",
    officialGuidance: "Official guidance and further reading",
  },
  resolveGuides: {
    SeedBalanceUncertain: {
      title: "Confirming sown seed packet balances",
      summary:
        "Check packets that were sown without measuring out seeds or grams so Seed store stays accurate.",
      whyItMatters:
        "When seeds are sown by the packet or without counting, Hortiplanner waits for you to check the packet before marking it empty or sharing its cost across sown batches.",
      step1:
        "Look at the physical seed packet in the seed store to see whether anything usable is left.",
      step2:
        'Press "Empty, mark finished" if nothing usable is left, or press "Other amount left" and enter how many packets, seeds or grams remain.',
      step3:
        "Where several single packets were completely sown, use the bulk confirmation bar at the top of this list to mark them all empty together.",
    },
    SeedPlantUnmatched: {
      title: "Matching sown seed packets to your plant list",
      summary:
        "Link each sown seed packet to a plant on your list so its botanical name, care tips and passport rules follow the crop.",
      whyItMatters:
        "Supplier invoices often print product codes beside shortened names. Linking the packet to a plant on your list adds its botanical name and lets Hortiplanner check whether UK Plant Passport or Xylella rules apply.",
      step1:
        "Search on each row to pick the matching plant from your plant list.",
      step2:
        "If the plant isn't on your list yet, add it straight from the search with its botanical name and VAT band.",
      step3:
        "Check the description carefully for species and cultivar names when supplier invoice text includes extra packaging codes.",
    },
    SeedPassportMissing: {
      title: "Recording received UK Plant Passports",
      summary:
        "Copy parts A to D from the supplier's plant label, seed packet or delivery note so you can trace where incoming plants came from.",
      whyItMatters:
        "Bought-in plants for planting and certain regulated seeds (such as tomato, pepper, chilli, annual sunflower, onion, leek, pea, bean, turnip, swede and oilseed rape) need a UK Plant Passport when traded in Great Britain. Hortiplanner checks what you record so you're ready for an APHA visit.",
      step1:
        "Check the plant label, seed packet or supplier delivery paperwork for the UK Plant Passport box (parts A, B, C and D).",
      step2:
        "Enter the botanical name (Part A), the supplier's APHA registration number without a GB prefix (Part B), the lot or traceability code (Part C, if shown), and the two-letter country code (Part D), then tick to confirm you copied them from the supplier's label.",
      step3:
        'If no passport arrived, choose "No, I\'ve asked the supplier for it" to record the date you asked and copy a chasing message (the gap stays open until it arrives). For a direct import, choose "Came with a phytosanitary certificate (direct import)" and enter the certificate number and date.',
      link1: "GOV.UK: Issuing plant passports to trade plants in Great Britain",
      link2: "GOV.UK: List of plants and seeds needing a UK Plant Passport",
    },
    TrayUncounted: {
      title: "Counting uncounted germinated trays",
      summary:
        "Give germinated seed trays a count once seedlings are big enough to assess so stock figures stay reliable.",
      whyItMatters:
        "Trays sown by weight, by packet or without counting have no plant count until someone counts them. Giving a count updates live crop totals, germination rates and batch unit costs.",
      step1:
        'Enter how many plants are in the tray and press "Save count", or press "Open tray" to check it or prick seedlings out.',
      step2:
        "If you are pricking out part of a tray from Record work, count what you move and choose Leave uncounted if it is too soon to count the seedlings left behind.",
      step3:
        'If no seeds came up, press "Open tray" and mark them as lost so the tray closes cleanly.',
    },
    BatchProvenanceGap: {
      title: "Saying where each batch came from",
      summary:
        "Connect each batch to its supplier, supplier invoice or own-seed confirmation so traceability is unbroken.",
      whyItMatters:
        "APHA plant health inspections and UK Plant Passport country-of-origin rules rely on knowing where starting material came from and when it entered the nursery.",
      step1:
        "For seed or bought-in plugs from a supplier, link the batch to its Seed store packet or saved supplier invoice line.",
      step2:
        "If the batch came from home-saved or leftover uninvoiced seed on the nursery, record that explicitly with its country of origin (usually GB).",
      step3:
        "Once linked, check that Part D country of origin is set so future plant passports calculate residence periods accurately.",
    },
    BatchCostMissing: {
      title: "Adding missing batch costs",
      summary:
        "Record what the seed or bought-in plants cost so propagation costings and margins stay accurate.",
      whyItMatters:
        "Hortiplanner calculates unit growing cost and batch profitability from starting seed or plug spend plus pots, compost and labels. Uncosted batches leave money figures incomplete.",
      step1:
        "Enter the total spend (including VAT where charged) for the seed or bought-in plants that started this batch.",
      step2:
        "If the seed or plants came from your own stock at zero cost, or the original invoice is lost, mark it free or unknown so it clears from this queue.",
      step3:
        "Where an invoice is already logged under Buying, link the batch directly instead of typing a duplicate cost.",
    },
    PlantBotanicalMissing: {
      title: "Adding botanical names for UK Plant Passports",
      summary:
        "Record the scientific genus and species for each active crop so passports print a valid Part A.",
      whyItMatters:
        "Every UK Plant Passport must state the botanical name in Part A (genus and species, or genus followed by 'sp.' if the species is mixed or unknown). Botanical names also allow Hortiplanner to flag Xylella host genera and regulated seed crops automatically.",
      step1:
        'Press "Auto-fill botanical names" to look up botanical names from your seed packet wording and the plant lists.',
      step2:
        'If a match is missing or unclear, press "Match from plant lists" on that row and search by common or botanical name.',
      step3:
        "Check the spelling uses the genus and species, such as Solanum lycopersicum or Lavandula angustifolia.",
      link1: "GOV.UK: Issuing plant passports to trade plants in Great Britain",
      link2: "GOV.UK: List of plants needing a UK Plant Passport",
    },
    PlantXylellaUnchecked: {
      title: "Checking whether plants carry Xylella fastidiosa",
      summary:
        "Confirm whether each active plant is a regulated host so Hortiplanner applies the correct UK Plant Passport origin rules.",
      whyItMatters:
        "Xylella fastidiosa is a serious bacterial plant disease not found in the UK. It blocks the tubes that carry water through stems and leaves, causing leaf scorch, wilting and dieback across hundreds of plants, herbs and trees. It spreads between plants through sap-feeding insects such as the meadow froghopper (Philaenus spumarius). Under GB Plant Passport rules, high-risk hosts ({genera}) must be grown in Great Britain for a full year before GB can be shown as their country of origin.",
      step1:
        "Hortiplanner checks clear botanical names automatically against the GB high-risk host list; tap Auto-check Xylella hosts if older unchecked plants already have botanical names.",
      step2:
        "Manual review is only needed when a plant's botanical name is missing or ambiguous (for example Salvia sp. or Prunus sp.).",
      step3:
        "If a plant belongs to a high-risk host genus or species, confirm Yes, Xylella host so Hortiplanner enforces the one-year GB growth check on outgoing passports; otherwise tap No, not a host or use the bulk confirmation bar for non-high-risk entries.",
      urgentNote:
        "If you ever spot unexplained leaf scorch, marginal browning, wilting or shoot dieback on a host species, isolate the batch immediately, do not move, sell or spray it, and report it to APHA on 0300 1000 313 or through the Defra Plant Health Portal.",
      photo1Alt:
        "Nerium oleander leaves showing brown scorching advancing inward from tips and margins caused by Xylella fastidiosa.",
      photo1Caption:
        "Leaf scorch on Nerium oleander: blocked water-carrying tubes starve the leaf edges of water, leaving sharp brown bands.",
      photo1Credit: "Photo: Pompilid (CC BY-SA 3.0)",
      photo2Alt:
        "Olive trees with dry, withered foliage and bare shoots caused by Xylella fastidiosa dieback.",
      photo2Caption:
        "Shoot dieback and dry scorched foliage on olive trees (Olea europaea), one of the GB high-risk host species.",
      photo2Credit: "Photo: Sjor (CC BY-SA 4.0)",
      photo3Alt:
        "Close-up of a meadow froghopper (Philaenus spumarius), a common sap-feeding insect that spreads Xylella fastidiosa.",
      photo3Caption:
        "Meadow froghopper (Philaenus spumarius), a common UK spittlebug that feeds on plant sap and can spread Xylella between host plants.",
      photo3Credit: "Photo: Charles J. Sharp (CC BY-SA 4.0)",
      link1: "GOV.UK: Issuing plant passports to trade plants in Great Britain",
      link2: "GOV.UK: Regulated plants needing a UK Plant Passport",
      link3: "Defra Plant Health Portal: Xylella fastidiosa",
      link4: "Defra Plant Health Portal: Report a suspect pest or disease",
      link5: "Wikipedia: Xylella fastidiosa",
    },
  },
  resolveQueue: {
    bulkConfirmedEmptyInMissingDetails:
      "Bulk confirmed empty in Missing details",
    markedSinglePacketLotsAsEmpty: {
      one: "Marked {count} single-packet lot as empty and finished.",
      other: "Marked {count} single-packet lots as empty and finished.",
    },
    seedPacket: "Seed packet",
    seedLot: "Seed lot",
    seedlings: "Seedlings",
    tray: "{plantName}, tray {containerLabel}",
    batch: "Batch",
    batch2: "{plantName}, batch {traceabilityCode}",
    plant: "Plant",
    unmeasuredSowings: {
      one: "Unmeasured sowing: {part}.",
      other: "Unmeasured sowings: {parts}.",
    },
    updatedToLeft: "Updated {label} to {parsedAmount} left.",
    discardedFromMissingDetails: "Discarded from Missing details",
    isMarkedAsDiscarded: "{item} is marked as discarded.",
    isNowMatchedToAPlant: "{item} is now matched to a plant.",
    messageCopied: "Message copied.",
    recordedThatYouAskedTheSupplier:
      "Recorded that you asked the supplier for {item}. This stays open until the passport arrives.",
    recordedPhytosanitaryCertificateFor:
      "Recorded phytosanitary certificate {ppCertNumber} for {item}.",
    recordedTheReceivedPlantPassportFor:
      "Recorded the received plant passport for {item}.",
    countedPlantsIn: {
      one: "Counted {count} plant in {label}",
      other: "Counted {count} plants in {label}",
    },
    savedPlantsInTrayOnThis: {
      one: "Saved {count} plant in tray {label} on this device.",
      other: "Saved {count} plants in tray {label} on this device.",
    },
    savedPlantsInTray: {
      one: "Saved {count} plant in tray {label}.",
      other: "Saved {count} plants in tray {label}.",
    },
    someoneElseHasAlreadyAnsweredFor:
      "Someone else has already answered for batch {traceabilityCode}, so it is no longer on this list.",
    theCostForBatchCouldntBe:
      "The cost for batch {traceabilityCode} couldn't be saved. Please try again in a minute.",
    batchIsSavedAsCostingNothing:
      "Batch {traceabilityCode} is saved as costing nothing.",
    theCostOfBatchIsSaved: "The cost of batch {traceabilityCode} is saved.",
    youveSaidNobodyKnowsWhatBatch:
      "You've said nobody knows what batch {traceabilityCode} cost.",
    filledInBotanicalNamesForAll: {
      one: "Filled in the botanical name for 1 plant.",
      other: "Filled in botanical names for all {count} plants.",
    },
    updatedPlants: {
      one: "Updated {count} plant.",
      other: "Updated {count} plants.",
    },
    stillNeedASpeciesCheck: {
      one: "{count} still needs a species check.",
      other: "{count} still need a species check.",
    },
    botanicalNameSavedAs: "{item} botanical name saved as {raw}.",
    matchedTo: "Matched {item} to {scientificName}.",
    markedAsAXylellaHost: "{item} marked as a Xylella host.",
    markedAsNotAXylellaHost: "{item} marked as not a Xylella host.",
    confirmedNonHighRiskPlantsAs: {
      one: "Confirmed 1 non-high-risk plant as not a Xylella host.",
      other: "Confirmed {count} non-high-risk plants as not Xylella hosts.",
    },
    markedWhether1PlantIsA:
      "Marked whether 1 plant is a Xylella host automatically.",
    markedWhetherAllPlantsAreXylella:
      "Marked whether all {updated} plants are Xylella hosts automatically.",
    markedWhetherPlantsAreXylellaHosts: {
      one: "Marked whether {count} plant is a Xylella host automatically.",
      other: "Marked whether {count} plants are Xylella hosts automatically.",
    },
    missingDetails: "Missing details",
    all: "All ({totalCount})",
    singlePacketSowingsNeedTheirEmpty:
      "{count} single-packet sowings need their empty packet confirming.",
    growingPlantsNeedAFullBotanical: {
      one: "{count} growing plant needs a full botanical name for UK Plant Passports.",
      other:
        "{count} growing plants need a full botanical name for UK Plant Passports.",
    },
    plantsHaveClearBotanicalNamesSo: {
      one: "{count} plant has a clear botanical name so we can mark whether it's a Xylella host automatically.",
      other:
        "{count} plants have clear botanical names so we can mark whether they're Xylella hosts automatically.",
    },
    unmarkedPlantsAreNotOnThe:
      "{count} unmarked plants are not on the GB high-risk Xylella host list.",
    excludesHighRiskXylellaHosts:
      "Excludes high-risk Xylella hosts: {GB_HIGH_RISK_XYLELLA_SUMMARY}.",
    startedWithAlreadyMeasured:
      "Started with {initialAmount} · {usedAmount} already measured.",
    startedWith: "Started with {initialAmount}.",
    lot: "Lot {sourceReference}",
    sowBy: "Sow by {sowBy}",
    askedSupplierOn:
      "Asked supplier on {supplierPassportAskedOn}: {supplierPassportAskedNote}.",
    askedSupplierOn2: "Asked supplier on {supplierPassportAskedOn}.",
    sinceSownBatch:
      "{stage} since {stageSince} · Sown: {sownSummary} · {locationName} · Batch {traceabilityCode}",
    sinceSown:
      "{stage} since {stageSince} · Sown: {sownSummary} · {locationName}",
    sinceSownBatch2:
      "{stage} since {stageSince} · Sown: {sownSummary} · Batch {traceabilityCode}",
    sinceSown2: "{stage} since {stageSince} · Sown: {sownSummary}",
    sinceBatch:
      "{stage} since {stageSince} · {locationName} · Batch {traceabilityCode}",
    since: "{stage} since {stageSince} · {locationName}",
    sinceBatch2: "{stage} since {stageSince} · Batch {traceabilityCode}",
    since2: "{stage} since {stageSince}",
    sownBatch:
      "{stage} · Sown: {sownSummary} · {locationName} · Batch {traceabilityCode}",
    sown: "{stage} · Sown: {sownSummary} · {locationName}",
    sownBatch2: "{stage} · Sown: {sownSummary} · Batch {traceabilityCode}",
    sown2: "{stage} · Sown: {sownSummary}",
    batch3: "{stage} · {locationName} · Batch {traceabilityCode}",
    batch4: "{stage} · Batch {traceabilityCode}",
    supplier: "{startedAt} Supplier: {supplierName}.",
    currentlyOnlyOneWordGrowingIn: {
      one: 'Currently "{botanicalName}" (only one word). Growing in tray {trays}.',
      other:
        'Currently "{botanicalName}" (only one word). Growing in trays {trays}.',
    },
    currentlyOnlyOneWord: 'Currently "{botanicalName}" (only one word).',
    growingInTrays: {
      one: "{botanicalName} · Growing in tray {trays}",
      other: "{botanicalName} · Growing in trays {trays}",
    },
    inYourPlantList: "{botanicalName} · In your plant list",
    confirmedEmptyInMissingDetails: "Confirmed empty in Missing details",
    discardPacket: "Discard packet",
    saveBalance: "Save balance",
    savePlant: "Save plant",
    openBatch: "Open batch",
    copyMessage: "Copy message",
    dateYouAsked: "Date you asked",
    noteOptional: "Note (optional)",
    supplier2: "Supplier",
    dateReceived: "Date received",
    copyFromLabel: "Copy from label",
    supplierRecordSaysCheckTheLabel:
      "Saved supplier details say {ppHintPartB} (check the label).",
    lotNumber: "Lot number",
    eGGbOrNl: "e.g. GB or NL",
    batchRecordSaysCheckTheLabel:
      "Saved batch details say {ppHintPartD} (check the label).",
    saveDateAsked: "Save date asked",
    savePassport: "Save passport",
    saveCount: "Save count",
    openTray: "Open tray",
    whatTheCostWithVat: "What the {source} cost, with VAT (£)",
    saveCost: "Save cost",
    itCostNothing: "It cost nothing",
    iDontKnow: "I don't know",
    use: 'Use "{suggestedBotanicalName}"',
    noNotAHost: "No, not a host",
  },
  resolveFilterGuide: {
    hideGuide: "Hide guide",
    showFullGuide: "Show full guide",
    whatToDoHere: "What to do here",
    imageDetails: "Image details",
  },
  issuePassport: {
    soldFrom: "Sold {what} from {labelCode}",
    recordedAsSoldTo: "Recorded {what} as sold to {issuedTo}.",
    goingTo: "Going to",
    alsoTakeThesePlantsOffThe: {
      one: "Also take this 1 plant off the tray as sold",
      other: "Also take these {count} plants off the tray as sold",
    },
    issuePassport: "Issue passport",
    thePassportHasBeenIssued: "The passport has been issued.",
    printItToGoWithThe: "Print it to go with the plants. {saleNote}",
    printItToGoWithThe2: "Print it to go with the plants.",
    passportIssued: "Passport issued {issuedOn}",
    plantsTo: {
      one: "1 plant to {issuedTo}, {issuedOn}",
      other: "{count} plants to {issuedTo}, {issuedOn}",
    },
    plants: {
      one: "1 plant, {issuedOn}",
      other: "{count} plants, {issuedOn}",
    },
    fromIssuedBy: "From {labelCode}, issued by {issuedBy}",
    from: "From {labelCode}",
    notUsed: "Not used",
    markedNotUsedOn: "Marked not used on {voidedOn}: {voidReason}",
    printPassport: "Print passport",
    markNotUsed: "Mark not used",
    date: "Date",
  },
  inspectionReadiness: {
    refresh: "Refresh",
    eGSam: "e.g. Sam",
    quickPick: "Quick pick:",
    hi: "Hi {recipientName},",
    hello: "Hello,",
    note: "Note: {note}",
    sending: "Sending...",
    hideDetails: "Hide details",
    items: {
      one: "1 item",
      other: "{count} items",
    },
  },
} as const;
