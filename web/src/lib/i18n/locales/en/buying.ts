export const buying = {
  purchases: {
    runningTotal: {
      one: "Running total with VAT: {total} across {count} item.",
      other: "Running total with VAT: {total} across {count} items.",
    },
    supplierAndDetails: "Supplier and details",
    itemsAndCosts: "Items and costs",
    checkAndSave: "Check and save",
    invoiceAndDetails: "Invoice and details",
    uploadedInvoice: "Uploaded invoice",
    savedInvoice: "Saved invoice",
    pleaseAddAtLeastOneItem: "Please add at least one item before continuing.",
    pleaseEnterADescriptionForEach: "Please enter a description for each item.",
    pleaseEnterAWholeNumberGreater:
      "Please enter a whole number greater than zero for quantity, or leave it blank.",
    pleaseEnterACostBeforeVat:
      "Please enter a cost before VAT with up to two decimal places for each item.",
    pleaseEnterVatWithUpTo:
      "Please enter VAT with up to two decimal places for each item.",
    pleaseChooseASupplierBeforeContinuing:
      "Please choose a supplier before continuing.",
    changeSupplierInvoice: "Change supplier invoice",
    addASupplierInvoice: "Add a supplier invoice",
    addedAsASupplierAndSelected:
      "Added {name} as a supplier and selected them for this invoice.",
    someLinesOnThisSupplierInvoice:
      "Some lines on this supplier invoice already have batches started from them, so please check those rows carefully before saving.",
    supplierInvoicesCouldntBeLoadedJust:
      "Supplier invoices couldn't be loaded just now. Please try again in a moment.",
    suppliersCouldntBeLoadedJustNow:
      "Suppliers couldn't be loaded just now. Please try again in a moment.",
    plantsCouldntBeLoadedJustNow:
      "Plants couldn't be loaded just now. Please try again in a moment.",
    theChangesWereSavedButThe:
      "The changes were saved, but the new invoice couldn't be attached as a receipt. You can add it from the Invoice tab.",
    changesToThisSupplierInvoiceFrom:
      "Changes to this supplier invoice from {savedSupplier} have been saved.",
    changesToThisSupplierInvoiceHave:
      "Changes to this supplier invoice have been saved.",
    theSupplierInvoiceWasSavedBut:
      "The supplier invoice was saved, but its file couldn't be attached as a receipt. You can add it below.",
    thisSupplierInvoiceFromHasBeen:
      "This supplier invoice from {savedSupplier} has been saved.",
    thisSupplierInvoiceHasBeenSaved: "This supplier invoice has been saved.",
    pleaseCheckTheSupplierDateAnd:
      "Please check the supplier, date and amounts.",
    thatPaymentChangeCouldntBeSaved:
      "That payment change couldn't be saved just now. Please try again.",
    thatFileIsBiggerThan10:
      "That file is bigger than 10 MB. Please choose a smaller one.",
    pleaseChooseAPhotoJpegPng:
      "Please choose a photo (JPEG, PNG or WebP) or a PDF.",
    thisSupplierInvoiceChangedBeforeThe:
      "This supplier invoice changed before the receipt could be saved. Please refresh and try again.",
    thatReceiptCouldntBeSavedJust:
      "That receipt couldn't be saved just now. Please try again.",
    removeThisInvoiceOrReceiptFrom:
      "Remove this invoice or receipt from the supplier invoice?",
    thatReceiptCouldntBeRemovedJust:
      "That receipt couldn't be removed just now.",
    thatInvoiceCouldntBeVoidedJust:
      "That invoice couldn't be voided just now. Please try again.",
    newestFirst: "Newest first",
    oldestFirst: "Oldest first",
    supplierAToZ: "Supplier A to Z",
    supplierZToA: "Supplier Z to A",
    highestTotalFirst: "Highest total first",
    lowestTotalFirst: "Lowest total first",
    backToSupplierInvoice: "Back to supplier invoice",
    backToSupplierInvoices: "Back to Supplier invoices",
    changeThisSupplierInvoice: "Change this supplier invoice",
    supplierInvoiceSteps: "Supplier invoice steps",
    yourUnfinishedSupplierInvoiceWasBrought:
      "Your unfinished supplier invoice was brought back.",
    startAgain: "Start again",
    goToTheNextItemTo: {
      one: "Go to the item to check",
      other: "Go to the next item to check",
    },
    addAsASupplier: "Add {unmatchedSupplierName} as a supplier",
    whatWasFilledIn: "What was filled in",
    tryReadingWithAiInstead: "Try reading with AI instead",
    restoreOriginalSupplierInvoice: "Restore original supplier invoice",
    clearTheForm: "Clear the form",
    whetherItsBeenPaidAndAny:
      "Whether it's been paid, and any receipts, stay with this supplier invoice when you save your changes.",
    fillInFromAnInvoice: "Fill in from an invoice",
    readAnInvoiceOrEnterDetails: "Read an invoice, or enter details by hand",
    readingAnInvoice: "reading an invoice",
    readASavedReceiptOrUpload:
      "Read a saved receipt or upload a new PDF, scan or photo to update these items for you to check.",
    thisWorksWithADigitalPdf:
      "This works with a digital PDF, a scan or a photo of the invoice. We'll fill in the details for you to check, and keep the file attached as the receipt.",
    readSavedReceipt: {
      one: "Read saved invoice",
      other: "Read saved receipt {idx}",
    },
    readReceiptWithAi: {
      one: "Read saved invoice with AI",
      other: "Read receipt {idx} with AI",
    },
    uploadAndReadAnotherInvoice: "Upload and read another invoice",
    readAnInvoiceWithAi: "Read an invoice with AI",
    willBeSavedAsTheReceipt: "{name} will be saved as the receipt.",
    fillInFromAnInvoiceReads:
      "Fill in from an invoice reads the file on this server without sending it outside your nursery. Reading with AI is optional: it sends only this invoice to the AI service you chose in Settings (with data collection turned off, using Mistral for scanned pages), and nothing is saved until you check the result.",
    supplier: "Supplier",
    choose: "Choose…",
    addANewSupplier: "Add a new supplier…",
    addANewSupplier2: "Add a new supplier",
    date: "Date",
    invoiceReference: "Invoice reference",
    batchesHaveAlreadyBeenStartedFrom: {
      one: "A batch has already been started from this supplier invoice, so the supplier and date can't be changed.",
      other:
        "Batches have already been started from this supplier invoice, so the supplier and date can't be changed.",
    },
    enterEachItemWithItsCost:
      "Enter each item with its cost before VAT, and choose whether it is seed, plants or sundries so only growing stock starts batches.",
    itemOf: "Item {index} of {count}",
    thisItemIsRight: "This item is right",
    item: "Item",
    whatItIs: "What it is",
    lineCategories: "line categories",
    notForTheNursery: "Not for the nursery",
    theNotForTheNurseryTick: "the Not for the nursery tick",
    aBatchWasStartedFromThis:
      "A batch was started from this item, so it stays as nursery stock.",
    suggestedAsSeedSeedsPkt: "Suggested as seed· {seedsPerPacket} seeds/pkt",
    suggestedAsSeed: "Suggested as seed",
    sowBy: "Sow by {sowBy}",
    lot: "· Lot {sourceReference}.",
    seedStoreName: "Seed store name",
    cleanNameForSeedStore: "Clean name for Seed store",
    matchToPlantOptional: "Match to plant (optional)",
    matchLaterInSeedStore: "Match later in Seed store",
    suggestedMatches: "Suggested matches",
    allNurseryPlants: "All nursery plants",
    createNewPlant: "Create new plant",
    savedToSeedStoreCode: "Saved to Seed store· Code {supplierCode}",
    savedToSeedStore: "Saved to Seed store",
    origin: "· Origin {originCountry}.",
    quantity: "Quantity",
    costBeforeVatColumn: "Cost before VAT (£)",
    costOfAllOfTheseBefore: "Cost of all of these, before VAT (£)",
    thatsEachBeforeVat: "That's {net} each before VAT.",
    vatRate: "VAT rate",
    vat: "VAT (£)",
    removeThisItem: "Remove this item",
    batchesWereStartedFromThisItem: {
      one: "A batch was started from this item, so it stays as seed or plants and can't be removed.",
      other:
        "{count} batches were started from this item, so it stays as seed or plants and can't be removed.",
    },
    theVatRatesCouldntBeFetched:
      "The VAT rates couldn't be fetched just now, so please type in the VAT for each item.",
    addAnotherItem: "Add another item",
    markAllPlantsAsSeed: "Mark all plants as seed",
    checkTheSupplierItemsAndVat:
      "Check the supplier, items and VAT breakdown against the invoice before you save this supplier invoice.",
    notChosen: "Not chosen",
    items: "Items",
    untitledItem: "Untitled item",
    altogetherWhichIsEach:
      "{qty} {description}, {netVal} altogether, which is {netVal2} each",
    notForTheNurserySoIt: "Not for the nursery, so it won't go into stock.",
    seedStore: "Seed store: {seedStockDescription}",
    vat2: "{netVal} + {vatVal} VAT",
    costBeforeVat: "Cost before VAT: {net}",
    vat3: "VAT: {totalVat}",
    vatAt: "VAT at {rate}%: {vat}",
    totalWithVat: "Total with VAT: {total}",
    theVatOnEachItemIs:
      "The VAT on each item is worked out from its rate, so that it adds up to the VAT on the total, as most invoices show it. If a figure doesn't match the invoice, go back to the items step to type the right one in.",
    saveChanges: "Save changes",
    saveSupplierInvoice: "Save supplier invoice",
    skipToTotals: "Skip to totals",
    openPdf: "Open PDF",
    previewOfInvoice: "Preview of invoice",
    supplierInvoices: "Supplier invoices",
    loadingSupplierInvoices: "Loading supplier invoices…",
    weOweSuppliers: "We owe suppliers {owed}.",
    nothingIsOwedToSuppliers: "Nothing is owed to suppliers.",
    addASupplierInvoiceToTrack:
      "Add a supplier invoice to track costs and start batches.",
    supplierInvoicesRecorded: {
      one: "{count} supplier invoice recorded.",
      other: "{count} supplier invoices recorded.",
    },
    filterSupplierInvoices: "Filter supplier invoices",
    supplierRefOrItem: "Supplier, ref or item",
    sortSupplierInvoices: "Sort supplier invoices",
    notPaid: "Not paid ({unpaidCount})",
    notPaid2: "Not paid",
    hasSeed: "Has seed ({seedPurchaseCount})",
    hasSeed2: "Has seed",
    voided: "Voided ({count})",
    noVoidedInvoicesMatchTheseFilters:
      "No voided invoices match these filters.",
    noSupplierInvoicesHaveBeenRecorded:
      "No supplier invoices have been recorded yet.",
    noSupplierInvoicesMatchTheseFilters:
      "No supplier invoices match these filters.",
    voided2: "Voided",
    paid: "Paid {paidOn}",
    total: "Total",
    paid2: "Paid",
    open: "Open",
    andMore: "And {count} more…",
    netVat: "Net {netTotal} + VAT {vatTotal}",
    supplierInvoices2: "supplier invoices",
    items2: {
      one: "1 item",
      other: "{count} items",
    },
    plantLines: {
      one: "1 plant line",
      other: "{count} plant lines",
    },
    sundries: {
      one: "1 sundry",
      other: "{count} sundries",
    },
    notForTheNursery2: " · {personal} not for the nursery",
    itemWords: {
      seed: "seed",
      plants: "plants",
      sundries: "sundries",
      seedLines: {
        one: "{count} seed",
        other: "{count} seed",
      },
    },
  },
  invoices: {
    missingDetails: {
      name: "name",
      address: "address",
      vatNumber: "VAT number",
      one: "The nursery's {details} isn't filled in yet. An invoice has to show it, and an issued invoice can't be changed, so please add it first.",
      several:
        "The nursery's {details} aren't filled in yet. An invoice has to show them, and an issued invoice can't be changed, so please add them first.",
    },
    nurseryDetails: "Nursery details",
    vatRates: "VAT rates",
    couldntBeLoadedJustNowSo:
      "{list} couldn't be loaded just now, so new invoices can't be written until you try again.",
    thePlantList: "the plant list",
    couldntBeLoadedJustNowYou:
      "{list} couldn't be loaded just now. You can still type lines by hand or try again.",
    newTradeInvoice: "New trade invoice",
    all: "All",
    notPaid: "Not paid",
    paid: "Paid",
    credited: "Credited",
    date: "Date",
    customer: "Customer",
    total: "Total",
    standing: "Standing",
    invoicesCouldntBeLoadedJustNow:
      "Invoices couldn't be loaded just now. Please try again in a moment.",
    theVatSettingsCouldntBeReloaded:
      "The VAT settings couldn't be reloaded just now. Please try again before issuing this invoice.",
    theVatRatesChangedWhileYou:
      "The VAT rates changed while you were writing this invoice. Please check the VAT on each line and issue it again.",
    theNurseryIsNoLongerRegistered:
      "The nursery is no longer registered for VAT, so the VAT has been taken off each line. Please check the invoice and issue it again.",
    issueThisInvoiceFor: "Issue this invoice for {total} to {customer}?",
    comeOffTray: {
      one: "{count} plant will come off tray {tray}.",
      other: "{count} plants will come off tray {tray}.",
    },
    comeOffTrays: "{count} plants will come off trays {trays}.",
    noTrayCountChanges: "No plants will come off your trays.",
    cantBeChangedOnceIssued:
      "You can't change it once it's issued, only cancel it with a credit note.",
    passportCantBeMadeYet:
      "You can't make the plant passport for these plants yet, because some details are missing.",
    seeMissingPassportDetails: "See the missing passport details",
    goBack: "Go back",
    thesePlantsAreOnAPlant:
      "These plants are on a plant health hold. Keep them isolated and contact APHA before moving, selling or treating them.",
    displaySeedSavingAndPersonalUse:
      "Display, seed saving and personal use batches cannot be added to a trade invoice.",
    addTheNurserysNameAddressAnd:
      "Add the nursery's name, address and VAT number under Settings, Nursery details before issuing a VAT invoice.",
    oneOfTheTraysDoesntHave:
      "One of the trays doesn't have that many plants. Please check how many you are taking from each tray.",
    pleaseCheckEveryLineHasA:
      "Please check every line has a description, a quantity and a price.",
    thisInvoiceMayAlreadyHaveBeen:
      "This invoice may already have been issued. Please cancel, and look for it in the list of invoices before writing it again.",
    invoiceWasAlreadyIssuedTheFirst:
      "Invoice {number} was already issued the first time, before your latest changes, so they aren't on it. Please open it and check it. If it's wrong, cancel it and write a new one.",
    invoiceCouldntBeMarkedPaidJust:
      "Invoice {number} couldn't be marked paid just now. Please try again.",
    invoiceCouldntBeMarkedUnpaidJust:
      "Invoice {number} couldn't be marked unpaid just now. Please try again.",
    cancelInvoiceWithACreditNote:
      "Cancel invoice {number} with a credit note? Any plants it took go back in their trays.",
    thatInvoiceAlreadyHasACredit: "That invoice already has a credit note.",
    thePlantsWouldGoBackTo:
      "The plants would go back to a tray in a seed store or box. Move the tray to a greenhouse, bench or bed first.",
    itsPlantsWouldGoBackTo:
      "Its plants would go back to a tray on a site, and trays can't stand on a site. Move that tray to a greenhouse, bench or bed first.",
    thePlantsCouldntGoBackIn:
      "The plants couldn't go back in their trays, so no credit note was made.",
    chooseACustomerBeforeIssuingThis:
      "Choose a customer before issuing this invoice.",
    openThePdf: "Open the PDF",
    markAsNotPaid: "Mark as not paid",
    markPaid: "Mark paid",
    moreOptionsForInvoice: "More options for invoice {number}",
    cancelInvoice: "Cancel invoice {number}",
    cancelTheInvoice: "Cancel the invoice",
    yesCancelInvoice: "Yes, cancel invoice {number}",
    keepThisInvoice: "Keep this invoice",
    tradeInvoices: "Trade invoices",
    invoiceHasBeenIssued: "Invoice {number} has been issued.",
    openTheCreditNote: "Open the credit note",
    thesePlantsNeedAPlantPassport:
      "These plants need a plant passport before they go.",
    makeThePassportNow: "Make the passport now",
    invoiceDetailsCouldntBeLoadedJust:
      "Invoice details couldn't be loaded just now. Please try again in a moment.",
    whatYouveWrittenIsKeptFor:
      "What you've written is kept, and saving Nursery details brings you straight back here.",
    goToNurseryDetails: "Go to Nursery details",
    openNurseryDetails: "Open Nursery details",
    youNeedACustomerBeforeYou:
      "You need a customer before you can write an invoice, and there are none yet. Add one, then come back to Trade invoices to write it.",
    addACustomer: "Add a customer",
    chooseACustomer: "Choose a customer…",
    doesntHaveAnAddressSavedYet:
      "{name} doesn't have an address saved yet. Full VAT invoices need the customer's address.",
    openCustomersToAddAnAddress: "Open Customers to add an address",
    line: "Line {index}",
    fromThePlantListOptional: "From the plant list (optional)",
    somethingElse: "Something else",
    whichTrayAreTheseFrom: "Which tray are these from?",
    dontChangeAnyTraysCount: "Don't change any tray's count",
    inTheTray: "{quantity} in the tray · {locationName}",
    inTheTray2: "{quantity} in the tray",
    chooseATray: "Choose a tray",
    plantsComeOffThisTray:
      "When you issue the invoice, the plants come off the tray you choose.",
    description: "Description",
    quantity: "Quantity",
    priceEach: "Price each (£)",
    vat: "VAT",
    removeThisLine: "Remove this line",
    addAnotherLine: "Add another line",
    plantsSuppliedOnIfDifferentFrom:
      "Plants supplied on (if different from invoice date)",
    sameAsInvoiceDate: "Same as invoice date",
    setADifferentSupplyDateOptional: "Set a different supply date (optional)",
    onlyNeededIfThePlantsWere:
      "Only needed if the plants were supplied on a different date from today's invoice.",
    notesOnTheInvoiceOptional: "Notes on the invoice (optional)",
    goodsAtNoVat: "Goods at {rate}%: {net}, no VAT",
    goodsAtVat: "Goods at {rate}%: {net}, VAT {vat}",
    net: "Net {net}",
    totalVat: "Total VAT {vat}",
    noVatIsChargedBecauseThe:
      "No VAT is charged, because the nursery isn't registered for VAT.",
    changeVatSettingsInNurseryDetails: "Change VAT settings in Nursery details",
    total2: "Total {total}",
    thesePlantsNeedAUkPlant:
      "These plants need a UK plant passport before they leave, and details are missing:",
    yourAphaPlantHealthRegistrationNumber:
      "Your APHA plant health registration number isn't set yet, so a passport can't be made after issuing this invoice.",
    addRegistrationInNurseryDetails: "Add registration in Nursery details",
    needsAFullBotanicalNameGenus:
      "{commonName} needs a full botanical name (genus and species) for Part A of its passport.",
    addBotanicalNameFor: "Add botanical name for {commonName}",
    issueInvoice: "Issue invoice",
    loadingInvoices: "Loading invoices…",
    findInvoices: "Find invoices",
    numberOrCustomer: "Number or customer",
    invoiceStanding: "Invoice standing",
    invoicesAndCreditNotes: "Invoices and credit notes",
    creditNote: "Credit note {number}: {total}",
    invoice: "Invoice {number}: {total}",
    invoices: "invoices",
    noInvoicesMatchWhatYoureLooking:
      "No invoices match what you're looking for.",
    showAll: "Show all",
    emptyTitle: "There are no trade invoices yet.",
    emptyBody:
      "Write one when you sell plants to a business that pays you later.",
    writeFirstInvoice: "Write your first invoice",
    standard: "Standard, {standard}%",
    reduced: "Reduced, {reduced}%",
    creditNote2: "Credit note",
    creditNoteForInvoice: "Credit note for invoice {cancels}",
    creditNoteCancelsInvoiceAnyPlants:
      "Credit note {creditNote} cancels invoice {invoice}. Any plants it took from trays have been put back.",
    unloaded: {
      customers: "Customers",
      potSizes: "pot sizes",
      trayStock: "tray stock",
    },
    numberColumn: "No.",
    standingWords: {
      none: "None, 0%",
      cancelled: "Cancelled",
      paid: "Paid",
      overdue: "Overdue",
    },
    addTheNurserysNameAndAddressUnder:
      "Add the nursery's name and address under Settings, Nursery details before issuing an invoice.",
  },
  purchaseDetail: {
    thatItemCouldntBeChangedJust:
      "That item couldn't be changed just now. Please try again.",
    pleaseSayWhyThisInvoiceIs: "Please say why this invoice is being voided.",
    seedStore: "Seed store",
    couldntBeLoadedForThisSupplier:
      "{listText} couldn't be loaded for this supplier invoice just now. Please try again.",
    oneOfTheSeedEntriesCouldnt:
      "One of the seed entries couldn't be updated. Please try again.",
    seedStoreDetailsUpdated: "Seed store details updated.",
    theSeedDetailsCouldntBeSaved:
      "The seed details couldn't be saved before sowing. Please try again.",
    addedToSeedStore: "Added to Seed store.",
    thisLineCouldntBeMovedInto:
      "This line couldn't be moved into Seed store because a batch was already started directly from it.",
    voided: "Voided",
    paid: "Paid {paidOn}",
    notPaid: "Not paid",
    totalWithVat: "Total with VAT",
    costBeforeVat: "Cost before VAT",
    vat: "VAT",
    notes: "Notes",
    thisInvoiceWasVoidedOnBy:
      "This invoice was voided on {isoDay} by {voidedByName}.",
    thisInvoiceWasVoidedOn: "This invoice was voided on {isoDay}.",
    thisInvoiceWasVoided: "This invoice was voided.",
    theReasonGivenWas: "The reason given was: {voidReason}",
    itNoLongerCountsTowardsSpending:
      "It no longer counts towards spending or costs.",
    markPaid: "Mark paid",
    openSupplier: "Open supplier",
    supplierInvoiceSections: "Supplier invoice sections",
    overview: "Overview",
    invoice: "Invoice ({count})",
    invoice2: "Invoice",
    newSeed: "New seed ({count})",
    checkYourNewSeed: "Check your new seed",
    itemsAndCosts: "Items and costs",
    checkAndSave: "Check and save",
    putNewSeedInSeedStore: "Put new seed in Seed store",
    seedLinesAddedToSeedStore: {
      one: "{count} seed line added to Seed store",
      other: "{count} seed lines added to Seed store",
    },
    chooseWhereThesePacketsAreKept:
      "Choose where these packets are kept and link each one to a plant so anyone can sow straight from Seed store. You can skip this and finish it later in Seed store.",
    whereAreTheseKept: "Where are these kept?",
    chooseAStoragePlace: "Choose a storage place…",
    applyToAll: "Apply to all",
    seedsPkt: "{seedsPerPacket} seeds/pkt",
    sowBy: "Sow by {sowBy}",
    lot: "Lot {sourceReference}",
    plant: "Plant",
    notLinkedYet: "Not linked yet",
    storedIn: "Stored in",
    notSet: "Not set",
    sowNow: "Sow now",
    saveSeedDetails: "Save seed details",
    skipForNow: "Skip for now",
    originalInvoice: "Original invoice",
    addAReceipt: "Add a receipt",
    readThisInvoice: "Read this invoice",
    readWithAi: "Read with AI",
    downloadTheInvoice: "Download the invoice",
    openFullScreen: "Open full screen",
    removeReceipt: "Remove receipt",
    readThisInvoiceReadsTheFile:
      "Read this invoice reads the file on this server. Read with AI is optional: it sends only this invoice to the AI service you chose in Settings (with data collection turned off, using Mistral for scanned pages), and nothing is saved until you check the result.",
    savedReceipts: "Saved receipts",
    receipt: "Receipt {index}",
    savedInvoiceOrReceiptFor: "Saved invoice or receipt for {supplierName}",
    openPdf: "Open PDF",
    originalInvoiceFor: "Original invoice for {supplierName}",
    noInvoiceOrReceiptHasBeen:
      "No invoice or receipt has been saved for this supplier invoice yet.",
    itemsBought: "Items bought",
    items: "Items ({count})",
    qtyVat: "Qty {quantity} ·  {netCost} + VAT {vat}",
    vat2: " {netCost} + VAT {vat}",
    countForTheNursery: "Count for the nursery",
    received: "{stockPotSizeName} · {potsReceived} received",
    linked: "{stockPotSizeName} · Linked",
    removePotLink: "Remove pot link",
    inConsumables: "In Consumables",
    addToConsumables: "Add to Consumables",
    addToPotSizes: "Add to Pot sizes",
    sowFromThis: "Sow from this",
    seeHistory: "See history",
    batchesStarted: {
      one: "Batch started",
      other: "{count} batches started",
    },
    addToSeedStore: "Add to Seed store",
    startABatch: "Start a batch",
    voidADuplicate: "Void a duplicate",
    voidThisInvoice: "Void this invoice",
    whyIsItBeingVoided: "Why is it being voided?",
    forExampleItWasEnteredTwice: "For example, it was entered twice",
    keepIt: "Keep it",
  },
  quickSupplierCreateModal: {
    pleaseEnterTheSuppliersName: "Please enter the supplier's name.",
    aSupplierWithThatNameIs:
      "A supplier with that name is already on your list. Close this window and choose them from the list instead.",
    thatSupplierCouldNotBeAdded:
      "That supplier could not be added. Please check the name and try again.",
    addThisSupplierWithoutLosingAnything:
      "Add this supplier without losing anything on your invoice. You can fill in their full contact details later under Suppliers.",
    supplierName: "Supplier name",
    eGHillsideSeeds: "e.g. Hillside Seeds",
    whatTheySupplyOptional: "What they supply (optional)",
    eGSeedYoungPlantsPots: "e.g. Seed, young plants, pots",
    plantPassportRegistrationNumberOptional:
      "Plant passport registration number (optional)",
    eGGb123456: "e.g. GB 123456",
    notesOptional: "Notes (optional)",
    addingSupplier: "Adding supplier…",
    add: "Add {name}",
    addSupplier: "Add supplier",
  },
  supplierDetail: {
    supplierInvoicesForThisSupplierCouldnt:
      "Supplier invoices for this supplier couldn't be loaded just now. Please try again.",
    backToSuppliers: "Back to suppliers",
    totalSpend: "Total spend",
    supplierInvoices: "Supplier invoices",
    lastInvoice: "Last invoice",
    noneYet: "None yet",
    typicalLeadTime: "Typical lead time",
    days: {
      one: "1 day",
      other: "{count} days",
    },
    contactDetailsAndRegistrations: "Contact details and registrations",
    details: "Details",
    contact: "Contact",
    phone: "Phone",
    email: "Email",
    address: "Address",
    accountReference: "Account reference",
    passportRegistration: "Passport registration",
    supplierPassportRegistration: "supplier passport registration",
    otherRegistrationNumbers: "Other registration numbers",
    supplierOtherRegistrationNumbers: "supplier other registration numbers",
    notes: "Notes",
    noContactDetailsOrRegistrationNumbers:
      "No contact details or registration numbers have been added yet.",
    supplierInvoicesFromThisSupplier: "Supplier invoices from this supplier",
    noSupplierInvoicesHaveBeenRecorded:
      "No supplier invoices have been recorded from this supplier yet.",
    paid: "Paid {paidOn}",
    notPaid: "Not paid",
    archiveSupplier: "Archive supplier",
    noLongerBuyingFrom: "No longer buying from {name}?",
    stoppingUseHidesThemFromNew:
      "Stopping use hides them from new supplier invoices while keeping past invoices and records as they are.",
    stopUsing: "Stop using {name}",
    stopUsing2: "Stop using",
    registrationNumbers: "Registration numbers",
  },
  supplierWizard: {
    nameAndLogo: "Name and logo",
    contactDetailsAndAddress: "Contact details and address",
    registrations: "Registrations",
    whatTheySupplyAndNotes: "What they supply and notes",
    thatLogoIsBiggerThan2:
      "That logo is bigger than 2 MB. Please choose a smaller PNG, JPEG or WebP image.",
    pleaseEnterTheSuppliersNameFirst: "Please enter the supplier's name first.",
    pleaseEnterTheSuppliersName: "Please enter the supplier's name.",
    thatSupplierIsAlreadyOnThe: "That supplier is already on the list.",
    pleaseCheckTheSuppliersDetailsAnd:
      "Please check the supplier's details and try again.",
    pleaseEnterAName: "Please enter a name.",
    theSupplierWasSavedButThe:
      "The supplier was saved, but the logo was larger than 2 MB. Choose a smaller logo and save again, or continue without a logo.",
    theSupplierWasSavedButThe2:
      "The supplier was saved, but the logo couldn't be uploaded. Choose a PNG, JPEG or WebP image and try again, or continue without a logo.",
    theSupplierWasSavedButThe3:
      "The supplier was saved, but the old logo couldn't be removed. Please try again.",
    backToSupplier: "Back to supplier",
    change: "Change {name}",
    addASupplier: "Add a supplier",
    supplierSteps: "Supplier steps",
    continueWithoutLogo: "Continue without logo",
    name: "Name",
    supplierLogoOptional: "Supplier logo (optional)",
    uploadAPngJpegOrWebp:
      "Upload a PNG, JPEG or WebP image up to 2 MB so this supplier stands out on your supplier invoices and supplier list.",
    selectedSupplierLogoPreview: "Selected supplier logo preview",
    chooseADifferentLogo: "Choose a different logo",
    uploadALogo: "Upload a logo",
    removeLogo: "Remove logo",
    contactName: "Contact name",
    phone: "Phone",
    email: "Email",
    address: "Address",
    passportRegistrationNumber: "Passport registration number",
    forExampleGb12345: "For example, GB 12345",
    usedAutomaticallyWhenRecordingReceivedUk:
      "Used automatically when recording received UK plant passports for seed or bought-in plants from this supplier.",
    seedMarketingOrganicOrAphaNumbers:
      "Seed marketing, organic or APHA numbers",
    seedOnlySuppliersOftenHaveAn:
      "Seed-only suppliers often have an APHA seed packer or merchant number, under the Seed Marketing Regulations, rather than a UK Plant Passport number. Put that number here, not in Passport registration number, because it isn't the Part B number on a plant passport.",
    whatTheySupply: "What they supply",
    forExampleVegetableSeedPlugsCompost:
      "For example, vegetable seed, plugs, compost and pots",
    typicalLeadTimeDays: "Typical lead time (days)",
    notes: "Notes",
    saveChanges: "Save changes",
    addThisSupplier: "Add this supplier",
    suchAsAnOrganicCertificateNumber: "Such as an organic certificate number",
  },
  suppliers: {
    change: "Change {name}",
    addASupplier: "Add a supplier",
    savedChangesTo: "Saved changes to {name}.",
    added: "Added {name}.",
    supplierSaved: "Supplier saved.",
    suppliers: "Suppliers",
    supplierPassportRegistrationNumbers: "supplier registration numbers",
    loadingSuppliers: "Loading suppliers…",
    filterSuppliers: "Filter suppliers",
    supplierOrPassport: "Name or registration",
    noSuppliersHaveBeenAddedYet: "No suppliers have been added yet.",
    noSuppliersMatchThatSearch: "No suppliers match that search.",
    passport: "Passport {passportRegistrationNumber}",
    lastBought: "Last bought {lastPurchaseOn}",
    purchased: "Purchased",
    supplierInvoices: {
      one: "1 supplier invoice",
      other: "{count} supplier invoices",
    },
    noSupplierInvoicesYet: "No supplier invoices yet",
    suppliers2: "suppliers",
  },
  supplyForm: {
    weCouldntAddThisItemCheck:
      "We couldn’t add this item. Check the details and try again.",
    addAConsumable: "Add a consumable",
    chooseTheUnitYoullUseWhen:
      "Choose the unit you’ll use when growing. For two 50 litre bags, enter 100 litres.",
    itemName: "Item name",
    seedCompost: "Seed compost",
    unit: "Unit",
    litresKgOrSheets: "Litres, kg or sheets",
    amountInStockOptional: "Amount in stock (optional)",
    addToStock: "Add to stock",
    enterAnItemNameAndUnit: "Enter an item name and unit first.",
  },
  customers: {
    theCustomerListCouldntBeLoaded:
      "The customer list couldn't be loaded just now. Please try again in a moment.",
    savedChangesTo: "Saved changes to {customerName}.",
    added: "Added {customerName}.",
    theresAlreadyACustomerWithThat:
      "There's already a customer with that name.",
    pleaseGiveTheCustomerAName: "Please give the customer a name.",
    forgetSAddressEmailAndPhone:
      "Forget {name}'s address, email and phone? Invoices already issued keep what they were issued with, as the law requires.",
    thoseContactDetailsCouldntBeForgotten:
      "Those contact details couldn't be forgotten just now. Please try again.",
    forgotSContactDetails: "Forgot {name}'s contact details.",
    deletePermanentlyTheyHaveNoInvoices:
      "Delete {name} permanently? They have no invoices, consignments or plant passports.",
    thisCustomerHasInvoicesConsignmentsOr:
      "This customer has invoices, consignments or plant passports, so they can't be deleted. Use Forget contact details instead.",
    thatCustomerCouldntBeDeletedJust:
      "That customer couldn't be deleted just now. Please try again.",
    deleted: "Deleted {name}.",
    customer: "Customer",
    address: "Address",
    email: "Email",
    phone: "Phone",
    vatNumber: "VAT number",
    change: "Change {name}",
    customers: "Customers",
    addACustomer: "Add a customer",
    loadingCustomers: "Loading customers…",
    changeTheCustomer: "Change the customer",
    name: "Name",
    saveChanges: "Save changes",
    addThisCustomer: "Add this customer",
    privacyAndRemoval: "Privacy and removal",
    forgettingClearsThisCustomersAddressEmail:
      "Forgetting clears this customer's address, email and phone while keeping what was already printed on invoices and plant passports.",
    forgetContactDetails: "Forget contact details",
    deleteCustomer: "Delete customer",
    findACustomer: "Find a customer",
    namePhoneOrEmail: "Name, phone or email",
    emptyTitle: "There are no customers yet.",
    emptyBody: "Add the businesses you invoice or send plant passports to.",
    addFirstCustomer: "Add your first customer",
    noCustomersMatchThatSearch: "No customers match that search.",
    vat: "VAT {vatNumber}",
    customers2: "customers",
  },
  purchaseCorrection: {
    thisSupplierInvoiceHasBeenChanged:
      "This supplier invoice has been changed or voided since you opened it, so your changes weren't saved. Please find it in the list and choose Change again if it still needs correcting.",
    keepSuppliesThatAreInUse:
      "Keep supplies that are in use on this supplier invoice.",
    aBatchHasJustBeenStarted:
      "A batch has just been started from an item you removed, so your changes weren't saved. Please choose Cancel, then Change again to see which items have batches.",
    aBatchHasJustBeenStarted2:
      "A batch has just been started from an item you changed to sundries, so your changes weren't saved. Please set that item back to seed or plants and save again.",
    aBatchHasJustBeenStarted3:
      "A batch has just been started from this supplier invoice, so its supplier and date can't be changed. Please put them back as they were and save again.",
    seedFromAnItemYouRemoved:
      "Seed from an item you removed has already been sown, so your changes weren't saved. Keep that item on the supplier invoice and save again.",
    seedFromAnItemYouChanged:
      "Seed from an item you changed away from seed has already been sown, so your changes weren't saved. Set that item back to seed and save again.",
    seedFromThisSupplierInvoiceHas:
      "Seed from this supplier invoice has already been sown, so its supplier and date can't be changed. Please put them back as they were and save again.",
    seedFromAnItemOnThis:
      "Seed from an item on this supplier invoice has already been sown, so the quantity cannot be lower than the packets already used.",
    theseChangesSeemToHaveBeen:
      "These changes seem to have been sent already with different details, so they weren't saved again. Please find the supplier invoice in the list and choose Change again if it still needs correcting.",
    thisSupplierInvoiceCouldntBeChanged:
      "This supplier invoice couldn't be changed just now, because something about it changed meanwhile. Please find it in the list and try again.",
  },
  invoiceDraft: {
    unsure: "Unsure",
    theItemsAddUpToBefore:
      "The items add up to {found} before VAT, but the invoice says {printed}, so please check them.",
    theVatOnTheItemsComes:
      "The VAT on the items comes to {found}, but the invoice says {printed}, so please check the VAT rate on each item.",
    theItemsComeToWithVat:
      "The items come to {found} with VAT, but the invoice's total is {printed}, so please check them.",
    aDiscountOfOnTheInvoice:
      "A discount of {found} on the invoice has been taken off the items in proportion.",
    theInvoiceShowsADiscountOf:
      "The invoice shows a discount of {found}, which is more than the items cost, so it hasn't been taken off. Please check the costs.",
    theDiscountsOnTheItemsAdd:
      "The discounts on the items add up to {found}, but the invoice says {printed}, so please check each item's cost.",
    theTableOfItemsCouldntBe:
      "The table of items couldn't be found on the invoice, so the items were picked out one line at a time. Please check them carefully.",
    scannedPagesOfThisInvoiceCouldnt: {
      one: "1 scanned page of this invoice couldn't be read just now, so its items aren't here. Please add them from the invoice.",
      other:
        "{count} scanned pages of this invoice couldn't be read just now, so their items aren't here. Please add them from the invoice.",
    },
    onlyTheFirstPartOfThis:
      "Only the first part of this very long PDF was sent to the AI model, so please check the end of the invoice for any missing items.",
    somethingOnTheInvoiceDidntAdd:
      "Something on the invoice didn't add up, so please check the items carefully.",
    theQuantityAndPriceOnThe:
      "The quantity and price on the invoice don't come to this cost, so please check it.",
    theCostOfThisItemCouldnt:
      "The cost of this item couldn't be read, so please type it in from the invoice.",
    theVatForThisItemCouldnt:
      "The VAT for this item couldn't be read clearly, so please check its VAT rate.",
    pleaseCheckThisItemAgainstThe:
      "Please check this item against the invoice.",
    itemsNeedChecking: {
      one: "1 item needs checking.",
      other: "{count} items need checking.",
    },
    thisMatchesTheInvoicesTotal: "This matches the invoice's total.",
    theInvoicesTotalIsWithOf:
      "The invoice's total is {total}, with {vat} of VAT.",
    theInvoicesTotalIs: "The invoice's total is {total}.",
    noItemsCouldBeFoundIn:
      "No items could be found in that invoice, so please type them in yourself.",
    itemsHaveBeenFilledInFrom: {
      one: "1 item has been filled in from the invoice. Please check it against the invoice before you save. You can change, add or remove anything.",
      other:
        "{count} items have been filled in from the invoice. Please check them against the invoice before you save. You can change, add or remove anything.",
    },
    eachItemsVatRateIsThe: {
      one: "Its VAT rate is the one that matches the VAT on the invoice.",
      other:
        "Each item's VAT rate is the one that matches the VAT on the invoice.",
    },
    eachItemsVatIsAtThe: {
      one: "Its VAT is at the standard rate, so please change the rate if the invoice shows a different one.",
      other:
        "Each item's VAT is at the standard rate, so please change the rate on any item where the invoice shows a different one.",
    },
    n1ItemIsMarkedAsSundries:
      "1 item is marked as sundries rather than seed or plants, so it won't start a batch.",
    itemsAreMarkedAsSundriesRather:
      "{sundries} items are marked as sundries rather than seed or plants, so they won't start batches.",
    theSupplierIsSetToFrom:
      "The supplier is set to {supplierChosen}, from the name on the invoice.",
    theInvoiceLooksAsIfIts:
      "The invoice looks as if it's from {supplierName}, which isn't in your suppliers yet. You can add them right here or choose another supplier.",
  },
  vatRates: {
    standard: {
      set: "{who} set the standard rate to {to}% on {day}.",
      again:
        "{who} changed the standard rate again on {day}, from {from}% to {to}%.",
      changed:
        "The standard rate was {from}% until {until}. {who} changed it to {to}% on {day}.",
    },
    reduced: {
      set: "{who} set the reduced rate to {to}% on {day}.",
      again:
        "{who} changed the reduced rate again on {day}, from {from}% to {to}%.",
      changed:
        "The reduced rate was {from}% until {until}. {who} changed it to {to}% on {day}.",
    },
  },
  groupedLineWarning: {
    thisLooksLikeAGroupedLine:
      "This looks like a grouped line rather than a single plant or seed variety. Enter each variety on its own line so Hortiplanner can track sowing, losses and UK Plant Passports properly.",
  },
} as const;
