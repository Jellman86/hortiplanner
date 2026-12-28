export const money = {
  costs: {
    whatItCost: {
      seed: "What the seed cost",
      plants: "What the plants cost",
      cuttings: "What the cuttings cost",
    },
    noVatEither: {
      seed: "This plant has no VAT on it, so the seed is taken as having none either.",
      plants:
        "This plant has no VAT on it, so the plants are taken as having none either.",
      cuttings:
        "This plant has no VAT on it, so the cuttings are taken as having none either.",
      cost: "This plant has no VAT on it, so the cost is taken as having none either.",
    },
    addedCostOf: {
      seed: "{name} added the cost of the seed on {day}.",
      plants: "{name} added the cost of the plants on {day}.",
      cuttings: "{name} added the cost of the cuttings on {day}.",
      cost: "{name} added this on {day}.",
    },
    saidItCostNothing: {
      seed: "{name} said on {day} that the seed cost nothing.",
      plants: "{name} said on {day} that the plants cost nothing.",
      cuttings: "{name} said on {day} that the cuttings cost nothing.",
    },
    nobodyKnows: {
      seed: "You said nobody knows what the seed cost, so this batch has no total.",
      plants:
        "You said nobody knows what the plants cost, so this batch has no total.",
      cuttings:
        "You said nobody knows what the cuttings cost, so this batch has no total.",
    },
    fromSupplierInvoice: {
      seed: "The seed is from the supplier invoice from {supplier} on {day}, which gives the cost and its VAT.",
      plants:
        "The plants are from the supplier invoice from {supplier} on {day}, which gives the cost and its VAT.",
      cuttings:
        "The cuttings are from the supplier invoice from {supplier} on {day}, which gives the cost and its VAT.",
    },
    nobodyHasSaid: {
      seed: "Nobody has said what the seed for this batch cost, so we can't work out what the batch has cost.",
      plants:
        "Nobody has said what the plants for this batch cost, so we can't work out what the batch has cost.",
      cuttings:
        "Nobody has said what the cuttings for this batch cost, so we can't work out what the batch has cost.",
    },
    rowNames: {
      seed: "Seed",
      plants: "Plants",
      cuttings: "Cuttings",
    },
    nobodyHasSaidYet: {
      seed: "Nobody has said what the seed cost yet, so there's no total. You can add it in Costs to fill in, which you'll find under Figures.",
      plants:
        "Nobody has said what the plants cost yet, so there's no total. You can add it in Costs to fill in, which you'll find under Figures.",
      cuttings:
        "Nobody has said what the cuttings cost yet, so there's no total. You can add it in Costs to fill in, which you'll find under Figures.",
    },
    saidNobodyKnows: {
      seed: "You've said nobody knows what the seed cost.",
      plants: "You've said nobody knows what the plants cost.",
      cuttings: "You've said nobody knows what the cuttings cost.",
    },
    whatCostWithVat: {
      seed: "What the seed cost, with VAT (£)",
      plants: "What the plants cost, with VAT (£)",
      cuttings: "What the cuttings cost, with VAT (£)",
    },
    whatWentIn: {
      seed: "The costs are what went into the plants: the seed, pots and compost, and anything else added here. The takings are what the plants were sold for. Wages, heating and rent are left out.",
      plants:
        "The costs are what went into the plants: the plants, pots and compost, and anything else added here. The takings are what the plants were sold for. Wages, heating and rent are left out.",
      cuttings:
        "The costs are what went into the plants: the cuttings, pots and compost, and anything else added here. The takings are what the plants were sold for. Wages, heating and rent are left out.",
    },
    whatDidItCost: {
      seed: "What did this seed cost? (£)",
      plants: "What did these plants cost altogether? (£)",
      cuttings: "What did these cuttings cost? (£)",
    },
    batchCost: {
      seed: "What batch {code}'s seed cost",
      plants: "What batch {code}'s plants cost",
      cuttings: "What batch {code}'s cuttings cost",
    },
    replaced: {
      replacedAmount: "Replaced: {amount}, added by {name} on {day}.",
      replacedAmountFor:
        "Replaced: {amount} for {note}, added by {name} on {day}.",
      removedAmount: "Removed: {amount}, added by {name} on {day}.",
      removedAmountFor:
        "Removed: {amount} for {note}, added by {name} on {day}.",
      saidNothing: "Replaced: {name} said on {day} that it cost nothing.",
      saidNotKnown:
        "Replaced: {name} said on {day} that nobody knows what it cost.",
      removedCost: "Replaced: {name} removed the cost on {day}.",
    },
    pots: {
      oneSize: {
        one: "That's {count} plant potted into {size} at {withVat} with VAT, which is {beforeVat} before VAT.",
        other:
          "That's {count} plants potted into {size} at {withVat} each with VAT, which is {beforeVat} before VAT.",
      },
      size: {
        one: "{count} plant was potted into {size} at {withVat} with VAT, which is {beforeVat} before VAT.",
        other:
          "{count} plants were potted into {size} at {withVat} each with VAT, which is {beforeVat} before VAT.",
      },
      oneSizeAbout: {
        one: "That's {count} plant potted into {size} at {withVat} with VAT, which is about {beforeVat} before VAT.",
        other:
          "That's {count} plants potted into {size} at {withVat} each with VAT, which is about {beforeVat} before VAT.",
      },
      sizeAbout: {
        one: "{count} plant was potted into {size} at {withVat} with VAT, which is about {beforeVat} before VAT.",
        other:
          "{count} plants were potted into {size} at {withVat} each with VAT, which is about {beforeVat} before VAT.",
      },
    },
    altogether: {
      same: "Altogether it has cost {withVat}, the same with VAT and before VAT.",
      withVatFirst:
        "Altogether it has cost {withVat} with VAT, or {beforeVat} before VAT.",
      beforeVatFirst:
        "Altogether it has cost {beforeVat} before VAT, or {withVat} with VAT.",
    },
    allLost: {
      same: "Every plant in this batch was lost, so the whole cost was lost with them: {withVat}, the same with VAT and before VAT.",
      withVatFirst:
        "Every plant in this batch was lost, so the whole cost was lost with them: {withVat} with VAT, or {beforeVat} before VAT.",
      beforeVatFirst:
        "Every plant in this batch was lost, so the whole cost was lost with them: {beforeVat} before VAT, or {withVat} with VAT.",
    },
    eachPlant: {
      same: {
        one: "{count} plant is still growing or has been sold, so it has cost about {withVat}, the same with VAT and before VAT.",
        other:
          "{count} plants are still growing or have been sold, so each one has cost about {withVat}, the same with VAT and before VAT.",
      },
      withVatFirst: {
        one: "{count} plant is still growing or has been sold, so it has cost about {withVat} with VAT, or about {beforeVat} before VAT.",
        other:
          "{count} plants are still growing or have been sold, so each one has cost about {withVat} with VAT, or about {beforeVat} before VAT.",
      },
      beforeVatFirst: {
        one: "{count} plant is still growing or has been sold, so it has cost about {beforeVat} before VAT, or about {withVat} with VAT.",
        other:
          "{count} plants are still growing or have been sold, so each one has cost about {beforeVat} before VAT, or about {withVat} with VAT.",
      },
    },
    lost: {
      same: {
        one: "{count} was lost. It had cost about {withVat}, the same with VAT and before VAT.",
        other:
          "{count} were lost. Between them they had cost about {withVat}, the same with VAT and before VAT.",
      },
      withVatFirst: {
        one: "{count} was lost. It had cost about {withVat} with VAT, or about {beforeVat} before VAT.",
        other:
          "{count} were lost. Between them they had cost about {withVat} with VAT, or about {beforeVat} before VAT.",
      },
      beforeVatFirst: {
        one: "{count} was lost. It had cost about {beforeVat} before VAT, or about {withVat} with VAT.",
        other:
          "{count} were lost. Between them they had cost about {beforeVat} before VAT, or about {withVat} with VAT.",
      },
    },
    takings: {
      invoiced: {
        one: "{count} was sold on an invoice for {amount}.",
        other: "{count} were sold on invoices for {amount}.",
      },
      fromTrays: {
        one: "{count} was sold from the tray for {amount}.",
        other: "{count} were sold from the tray for {amount}.",
      },
      invoicedBeforeVat: {
        one: "{count} was sold on an invoice for {amount} before VAT.",
        other: "{count} were sold on invoices for {amount} before VAT.",
      },
      fromTraysBeforeVat: {
        one: "{count} was sold from the tray for {amount} before VAT.",
        other: "{count} were sold from the tray for {amount} before VAT.",
      },
      noPrice: {
        one: "{count} was sold from the tray with no price recorded, so it isn't in the takings.",
        other:
          "{count} were sold from the tray with no price recorded, so they aren't in the takings.",
      },
      moreWithNoPrice: {
        one: "{count} more was sold from the tray with no price recorded, so it isn't in the takings.",
        other:
          "{count} more were sold from the tray with no price recorded, so they aren't in the takings.",
      },
    },
    soFar: {
      finishedCostNothing:
        "This batch has finished. It took {taken} and cost nothing, so it made {made}.",
      takenOnly: {
        alone:
          "It has taken {taken} and cost nothing, so it has made {made} so far.",
        stillToSell: {
          one: "It has taken {taken} and cost nothing, so it has made {made} so far, with {count} plant still to sell.",
          other:
            "It has taken {taken} and cost nothing, so it has made {made} so far, with {count} plants still to sell.",
        },
      },
      beforeVat: {
        finishedMade:
          "This batch has finished. It took {taken} and cost {cost}, both before VAT, so it made {made}.",
        finishedLost:
          "This batch has finished. It took {taken} and cost {cost}, both before VAT, so it lost {lost}.",
        finishedEven:
          "This batch has finished. It took {taken} and cost {cost}, both before VAT, so it broke even.",
        costOnly: {
          alone: "It has cost {cost} before VAT so far.",
          stillToSell: {
            one: "It has cost {cost} before VAT so far, with {count} plant still to sell.",
            other:
              "It has cost {cost} before VAT so far, with {count} plants still to sell.",
          },
        },
        made: {
          alone:
            "It has taken {taken} and cost {cost}, both before VAT, so it has made {made} so far.",
          stillToSell: {
            one: "It has taken {taken} and cost {cost}, both before VAT, so it has made {made} so far, with {count} plant still to sell.",
            other:
              "It has taken {taken} and cost {cost}, both before VAT, so it has made {made} so far, with {count} plants still to sell.",
          },
        },
        notYet: {
          alone:
            "So far it has cost {cost} and taken {taken}, both before VAT.",
          stillToSell: {
            one: "So far it has cost {cost} and taken {taken}, both before VAT, with {count} plant still to sell.",
            other:
              "So far it has cost {cost} and taken {taken}, both before VAT, with {count} plants still to sell.",
          },
        },
      },
      withVat: {
        finishedMade:
          "This batch has finished. It took {taken} and cost {cost} with VAT, so it made {made}.",
        finishedLost:
          "This batch has finished. It took {taken} and cost {cost} with VAT, so it lost {lost}.",
        finishedEven:
          "This batch has finished. It took {taken} and cost {cost} with VAT, so it broke even.",
        costOnly: {
          alone: "It has cost {cost} with VAT so far.",
          stillToSell: {
            one: "It has cost {cost} with VAT so far, with {count} plant still to sell.",
            other:
              "It has cost {cost} with VAT so far, with {count} plants still to sell.",
          },
        },
        made: {
          alone:
            "It has taken {taken} and cost {cost} with VAT, so it has made {made} so far.",
          stillToSell: {
            one: "It has taken {taken} and cost {cost} with VAT, so it has made {made} so far, with {count} plant still to sell.",
            other:
              "It has taken {taken} and cost {cost} with VAT, so it has made {made} so far, with {count} plants still to sell.",
          },
        },
        notYet: {
          alone: "So far it has cost {cost} with VAT and taken {taken}.",
          stillToSell: {
            one: "So far it has cost {cost} with VAT and taken {taken}, with {count} plant still to sell.",
            other:
              "So far it has cost {cost} with VAT and taken {taken}, with {count} plants still to sell.",
          },
        },
      },
    },
    about: "about {money}",
    pleasePutTheCostInAs:
      "Please put the cost in as pounds and pence, such as 2.99.",
    nobodyHasSaidHowMuchOf:
      "Nobody has said how much of it was VAT, so it's taken as including VAT at {rate}.",
    youSaidThereWasNoVat:
      "You said there was no VAT on it, so both figures are the same.",
    youSaidItIncludedVatAt: "You said it included VAT at {rate}.",
    youSaidWasThePriceBefore:
      "You said {amountPaid} was the price before VAT, and VAT at {rate} was added.",
    theseWereCuttingsTakenHereSo:
      "These were cuttings taken here, so they cost nothing to buy.",
    someOfTheSeedIsStill:
      "{from} Some of the seed is still left in Seed store, so this is this batch's share of the cost.",
    otherBatchesWereStartedFromThe:
      "{from} Other batches were started from the same supplier invoice and some seed is still left in Seed store, so the cost is shared between them.",
    otherBatchesWereStartedFromThe2:
      "{from} Other batches were started from the same supplier invoice and some seed is still left in Seed store, so this is this batch's share of the cost.",
    otherBatchesWereStartedFromThe3:
      "{from} Other batches were started from the same supplier invoice, so the cost is shared equally between them, because one was sown without a count.",
    otherBatchesWereStartedFromThe4:
      "{from} Other batches were started from the same supplier invoice, so this is this batch's share of the cost, by how many plants each one started with.",
    theSupplierInvoiceNowGivesThis:
      "The supplier invoice now gives this batch's cost, so the answer that it cost nothing, given on {addedAt}, is no longer counted.",
    theSupplierInvoiceNowGivesThis2:
      "The supplier invoice now gives this batch's cost, so the {amountPaid} typed in on {addedAt} is no longer counted.",
    withNoVat: "{paid} with no VAT",
    includingVatAt: "{paid} including VAT at {rate}",
    beforeVatAt: "{paid} before VAT at {rate}",
    somethingElse: "Something else: {note}",
    theNurseryIsRegisteredForVat:
      "The nursery is registered for VAT, so the VAT on what it buys can be claimed back. The figures before VAT are the ones that count, and the figures with VAT are there to compare.",
    theNurseryIsntRegisteredForVat:
      "The nursery isn't registered for VAT, so the VAT on what it buys can't be claimed back. The figures with VAT are the ones that count, and the figures before VAT are there to compare.",
    thatMakesItWithVatAnd:
      "That makes it {withVat} with VAT and {beforeVat} before VAT.",
    batch: "{commonName}, batch {traceabilityCode}",
    itIsntInATrayNow: "It isn't in a tray now.",
    itsInTrays: {
      one: "It's in tray {trays}.",
      other: "It's in trays {trays}.",
    },
    itArrivedOnAndIsntIn: "It arrived on {day} and isn't in a tray now.",
    itArrivedOnAndIsIn: {
      one: "It arrived on {day} and is in tray {trays}.",
      other: "It arrived on {day} and is in trays {trays}.",
    },
    itWasSownOnAndIsnt: "It was sown on {day} and isn't in a tray now.",
    itWasSownOnAndIs: {
      one: "It was sown on {day} and is in tray {trays}.",
      other: "It was sown on {day} and is in trays {trays}.",
    },
    potsAndCompostForArentCounted: {
      one: "Pots and compost for {missing} aren't counted, because no cost of potting is set for that size.",
      other:
        "Pots and compost for {missing} aren't counted, because no cost of potting is set for those sizes.",
    },
    plantsWerePottedWithNoPot: {
      one: "1 plant was potted with no pot size recorded, so its pot isn't counted.",
      other:
        "{count} plants were potted with no pot size recorded, so their pots aren't counted.",
    },
    thesePlantsHaventBeenCountedYet:
      "These plants haven't been counted yet, so the cost can't be shared out between them.",
    nothingHasBeenSpentOnThis:
      "Nothing has been spent on this batch, so its plants have cost nothing.",
    noneOfThisBatchsPlantsAre:
      "None of this batch's plants are left, so there are none to share the cost between.",
    n1FewerWasFoundAtA:
      "1 fewer was found at a stock count. It isn't counted as lost.",
    fewerWereFoundAtAStock:
      "{value} fewer were found at a stock count. They aren't counted as lost.",
    moreWereFoundAtAStock: {
      one: "1 more was found at a stock count than had been recorded, so it shares the cost too.",
      other:
        "{count} more were found at a stock count than had been recorded, so they share the cost too.",
    },
    nothingFromThisBatchHasBeen: "Nothing from this batch has been sold yet.",
    alreadyCounted: "That's already counted in what each plant has cost.",
  },
  moneyFigures: {
    till: {
      ThisYear:
        "The till took {taken} this year. Sales recorded from trays came to {trays} in the same time.",
      LastYear:
        "The till took {taken} last year. Sales recorded from trays came to {trays} in the same time.",
      All: "The till has taken {taken} altogether, and sales recorded from trays have come to {trays}.",
    },
    startedThisYear: "Started this year",
    startedLastYear: "Started last year",
    allOfThem: "All of them",
    notKnownYet: "Not known yet",
    withVat: "{pair} with VAT",
    beforeVat: "{pair} before VAT",
    soFar: "{amount} so far",
    batchesHaveNoCostYetSo: {
      one: "1 batch has no cost yet, so the figures for its plant are incomplete.",
      other:
        "{count} batches have no cost yet, so the figures for their plants are incomplete.",
    },
    whatWasSpentAndMadeSo:
      "What was spent and made so far counts only the batches that have a cost.",
    batchesAreLeftOutOfThe: {
      one: "1 batch is left out of the cost and profit because nobody knows what it cost. What it took is still counted.",
      other:
        "{count} batches are left out of the cost and profit because nobody knows what they cost. What they took is still counted.",
    },
    noBatchesHaveBeenStartedThis: "No batches have been started this year yet.",
    noBatchesWereStartedLastYear: "No batches were started last year.",
    nothingHasACostOrA: "Nothing has a cost or a sale recorded yet.",
    ofTheseTakingsIsFromPlants:
      "{unbatched} of these takings is from plants sold without saying which batch, so it's in the plant's takings but not in any batch's.",
    ofTheTakingsForIsFrom:
      "{unbatched} of the takings for {commonName} is from plants sold without saying which batch, so it's in the plant's takings but not in any batch's.",
    takenFromPlants: "taken from plants",
    spentOnWhatWentIntoThem: "spent on what went into them",
    spentSoFarOnWhatWent: "spent so far on what went into them",
    whatWasSpentOnWhatWent:
      "What was spent on what went into them isn't known yet.",
    whatWasMadeIsntKnownYet: "What was made isn't known yet.",
    moreSpentThanTaken: "more spent than taken",
    moreSpentThanTakenSoFar: "more spent than taken so far",
    madeSoFar: "made so far",
    countingOnlyBatchesWithAKnown: "counting only batches with a known cost",
    wentOnPlantsThatWereLost: "went on plants that were lost",
    whatWentOnPlantsThatWere:
      "What went on plants that were lost isn't known yet.",
    theCostAndProfitFiguresCouldnt:
      "The cost and profit figures couldn't be loaded just now. Please try again in a moment.",
    costWithVat: "Cost with VAT",
    costBeforeVat: "Cost before VAT",
    plant: "Plant",
    batches: "Batches",
    sold: "Sold",
    takings: "Takings",
    theFiguresThatCount: "the figures that count",
    profit: "Profit",
    costForEachPlant: "Cost for each plant",
    lostPlantsHadCost: "Lost plants had cost",
    cost: "Cost",
    byYearStarted: "By year started",
    takingsByYearStarted: "Takings, by year started",
    yearStarted: "Year started",
    bySupplier: "By supplier",
    takingsBySupplier: "Takings, by supplier",
    supplier: "Supplier",
    exVat: "ex VAT {cost}",
    incVat: "inc VAT {cost}",
    whatThePlantsCostAndMade: "What the plants cost and made",
    batchesToCount: "Batches to count",
    workingOutTheFigures: "Working out the figures…",
    lostPlantsValue: "lost plants value",
    goToCostsToFillIn: "Go to Costs to fill in",
    whatEachPlantCostAndMade: "What each plant cost and made",
    seeTheNumbers: "See the numbers",
    eachPlant: "Each plant",
    downloadTheseFiguresCsv: "Download these figures (CSV)",
  },
  money: {
    incomeLogged: {
      last12Months: "Income logged (in the last 12 months)",
      taxYear: "Income logged (in this tax year)",
      calendarYear: "Income logged (in this calendar year)",
      allTime: "Income logged (across all recorded months)",
    },
    spendingLogged: {
      last12Months: "Spending logged (in the last 12 months)",
      taxYear: "Spending logged (in this tax year)",
      calendarYear: "Spending logged (in this calendar year)",
      allTime: "Spending logged (across all recorded months)",
    },
    owedOnBills: {
      one: "We owe suppliers this, on {count} supplier invoice not paid.",
      other: "We owe suppliers this, on {count} supplier invoices not paid.",
    },
    owedOnInvoices: {
      one: "Customers owe us this, on {count} trade invoice not paid.",
      other: "Customers owe us this, on {count} trade invoices not paid.",
    },
    last12Months: "Last 12 months",
    thisTaxYear: "This tax year",
    thisCalendarYear: "This calendar year",
    allTime: "All time",
    allDates: "All dates",
    thisTaxYear6AprTo: "This tax year (6 Apr to 5 Apr)",
    lastTaxYear6AprTo: "Last tax year (6 Apr to 5 Apr)",
    thisQuarter: "This quarter",
    lastQuarter: "Last quarter",
    excludingVat: "Excluding VAT",
    includingVat: "Including VAT",
    compostPotsAndSundries: "Compost, pots and sundries",
    seeds: "Seeds",
    boughtInPlants: "Bought-in plants",
    inTheLast12Months: "In the last 12 months",
    inThisTaxYear: "In this tax year",
    inThisCalendarYear: "In this calendar year",
    acrossAllRecordedMonths: "Across all recorded months",
    tradeInvoicesAndSupplierInvoicesExclude:
      "Trade invoices and supplier invoices exclude VAT. Till takings stay as entered because their VAT split is unknown. Totals that include them may still contain VAT.",
    tradeInvoicesAndSupplierInvoicesInclude:
      "Trade invoices and supplier invoices include VAT. Till takings are shown as entered.",
    theNurseryIsntRegisteredForVat:
      "The nursery isn't registered for VAT, so the figures below include any VAT paid on supplier invoices because it can't be claimed back.",
    youAreComparingSupplierInvoicesBefore:
      "You are comparing supplier invoices before VAT. Switch to Including VAT for their full cost.",
    moneyFiguresCouldntBeLoadedJust:
      "Money figures couldn't be loaded just now. Please try again in a moment.",
    takingsSaved: "{amount} saved for {day}.",
    takingsAreAlreadyEnteredForThat:
      "Takings are already entered for that day. Void them first if you need to enter them again.",
    pleaseCheckTheDateAndAmount: "Please check the date and amount.",
    day: "Day",
    taken: "Taken",
    notes: "Notes",
    month: "Month",
    income: "Income",
    spending: "Spending",
    difference: "Difference",
    runningTotal: "Running total",
    voidTheTakingsFor: "Void the takings for {takenOn}?",
    thoseTakingsCouldntBeVoidedJust:
      "Those takings couldn't be voided just now. Please try again.",
    voidTheTakingsFor2: "Void the takings for {takenOn}",
    void: "Void",
    money: "Money",
    moneyFigures: "money figures",
    salesAndSpendingUseTheDates:
      "Sales and spending use the dates on trade invoices, supplier invoices, credit notes and till records. Payment dates can differ.",
    addADaysTakings: "Add a day's takings",
    date: "Date",
    amountTaken: "Amount taken (£)",
    saveTakings: "Save takings",
    ukVatRegistrationThreshold: "UK VAT registration threshold",
    loggedSalesOverTheLast12:
      "Logged sales over the last 12 months are over £90,000",
    loggedSalesOverTheLast122:
      "Logged sales over the last 12 months are close to £90,000",
    keepAnEyeOnThe90: "Keep an eye on the £90,000 UK VAT threshold",
    salesLoggedInHortiplannerOverThe:
      "Sales logged in Hortiplanner over the last 12 months total {rolling12Income}. Remember this only counts sales entered here, not cash or other business income kept elsewhere. Check your full business turnover against the £90,000 UK VAT registration threshold and speak to your accountant if needed.",
    fromApril2027SoleTradersWith:
      "From April 2027, sole traders with qualifying income over £30,000 must also use Making Tax Digital for Income Tax. Keep tax and VAT records for at least 6 years.",
    govUkRegisterForVat: "GOV.UK: Register for VAT",
    govUkMakingTaxDigital: "GOV.UK: Making Tax Digital",
    ledgerViewOptions: "Ledger view options",
    monthsToShow: "Months to show",
    vatOnFigures: "VAT on figures",
    balancesNotPaidYetIncludeVat:
      "{vatRegistered} Balances not paid yet include VAT and cover all dates.",
    weOweSuppliersThis: "We owe suppliers this.",
    seeWhoWeOwe: "See who we owe",
    youDontOweSuppliersAnything: "You don't owe suppliers anything.",
    customersOweUsThis: "Customers owe us this.",
    seeWhoOwesUs: "See who owes us",
    customersDontOweYouAnything: "Customers don't owe you anything.",
    ofItemsMarkedAsNotFor:
      "{notForNurseryLeftOutNet} of items marked as not for the nursery is left out of spending. You can count it in Nursery details.",
    whereTheMoneyWent: "Where the money went",
    spendingCategories: "spending categories",
    howSpendingInThisPeriodWas:
      "How spending in this period was split across what you bought.",
    spendingByWhatWasBought: "Spending by what was bought",
    monthlyLedger: "Monthly ledger",
    income2: "Income: {income}",
    spending2: "Spending: {spending}",
    difference2: "Difference: {difference}",
    runningTotal2: "Running total: {runningNet}",
    showRecent6Months: "Show recent 6 months",
    showAllMonths: "Show all months",
    recentTakings: "Recent takings",
    takings: "takings",
    noTakingsHaveBeenEnteredYet: "No takings have been entered yet.",
    exportForYourAccountant: "Export for your accountant",
    accountantExport: "Accountant export",
    datesToExport: "Dates to export",
    downloadForTheAccountantCsv: "Download for the accountant (CSV)",
  },
  losses: {
    uncountedTrays: {
      one: "{plants} + {count} uncounted tray",
      other: "{plants} + {count} uncounted trays",
    },
    uncountedTrays2: {
      one: "{count} uncounted tray",
      other: "{count} uncounted trays",
    },
  },
  costsToFillIn: {
    theListOfBatchesCouldntBe:
      "The list of batches couldn't be fetched just now. Please try again in a minute.",
    theBatchesWillShowWhenTheres:
      "The batches will show when there's a signal.",
    someoneElseHasAlreadyAnsweredFor:
      "Someone else has already answered for batch {traceabilityCode}, so what you put in wasn't saved and it's no longer on this list.",
    theAnswerForBatchCouldntBe:
      "The answer for batch {traceabilityCode} couldn't be saved. Please try again in a minute.",
    batchIsSavedAsCostingNothing:
      "Batch {traceabilityCode} is saved as costing nothing.",
    theCostOfBatchIsSaved: "The cost of batch {traceabilityCode} is saved.",
    sayThatNobodyKnowsWhatThis:
      "Say that nobody knows what this batch cost? It'll be left out of the cost and profit figures, and as it isn't in a tray now, this can't be changed afterwards.",
    youveSaidNobodyKnowsWhatBatch:
      "You've said nobody knows what batch {traceabilityCode} cost.",
    sayThatNobodyKnowsWhatAny: {
      one: "Say that nobody knows what this batch cost? It'll be left out of the cost and profit figures. If it's still in a tray, you can add its cost later from that tray.",
      other:
        "Say that nobody knows what any of these {count} batches cost? They'll be left out of the cost and profit figures. You can add a cost later to any that's still in a tray, from that tray.",
    },
    thoseAnswersCouldntBeSavedPlease:
      "Those answers couldn't be saved. Please try again in a minute.",
    nothingWasChangedBecauseSomeoneHad:
      "Nothing was changed, because someone had already answered for every one of them.",
    youveSaidNobodyKnowsWhatThose: {
      one: "You've said nobody knows what that batch cost.",
      other: "You've said nobody knows what those {count} batches cost.",
    },
    backToFigures: "Back to figures",
    costsToFillIn: "Costs to fill in",
    everyBatchHasACostOr:
      "Every batch has a cost, or you've said it isn't known.",
    theseBatchesHaveNoCostYet:
      "These batches have no cost yet. For each one, put in what the seed or plants cost with any VAT included, or say it cost nothing, or say you don't know. On a seed batch, saying it cost nothing or that you don't know also confirms it was own or leftover seed with no supplier invoice. A batch you don't know the cost of is left out of the cost and profit figures.",
    batchesHaveNoCostYet: {
      one: "1 batch has no cost yet.",
      other: "{count} batches have no cost yet.",
    },
    saveTheCost: "Save the cost",
    sayWhereItCameFrom: "Say where it came from",
    itCostNothing: "It cost nothing",
    iDontKnow: "I don't know",
    iDontKnowWhatAnyOf: "I don't know what any of these cost",
  },
  seasonalCashChart: {
    backToZeroOrAbove: "Back to zero or above: {month}",
    lowestPoint: "Lowest point: {runningNet}",
    incomeAndSpending: "Income and spending",
    incomeAndSpending2: "income and spending",
    chartLegend: "Chart legend",
    income: "Income",
    spending: "Spending",
    runningTotal: "Running total",
    noIncomeOrSpendingHasBeen:
      "No income or spending has been recorded yet. Add a day's takings or add a supplier invoice to see your sales and spending here.",
    nothingWasRecordedInThisPeriod:
      "Nothing was recorded in this period yet. Choose All time to see earlier months.",
    incomeAndSpendingByMonth: "Income and spending by month",
    incomeSpendingRunningTotal:
      "{month}: income {income}, spending {spending}, running total {runningNet}",
    lowestPoint2: "Lowest point",
    backToZeroOrAbove2: "Back to zero or above",
    previousMonth: "Previous month",
    nextMonth: "Next month",
    monthDifference: "Month difference",
  },
  figures: {
    about: "about {percent}",
    plant: "Plant",
    started: "Started",
    germination: "Germination",
    survival: "Survival",
    lost: "Lost",
    counted: "Counted +/−",
    sold: "Sold",
    growingNow: "Growing now",
    survivalBySupplier: "Survival by supplier",
    supplier: "Supplier",
    survivalByPlace: "Survival by place",
    place: "Place",
    arrived: "Arrived",
    lostThere: "Lost there",
    survivalByPlace2: "survival by place",
    survivalByMonthStarted: "Survival by month started",
    month: "Month",
    growingFiguresCouldntBeLoadedJust:
      "Growing figures couldn't be loaded just now. Please try again in a moment.",
    figures: "Figures",
    howThePlantsAreGrowing: "How the plants are growing",
    workingOutTheGrowingFigures: "Working out the growing figures…",
    thereAreNoGrowingFiguresYet:
      "There are no growing figures yet. Once you start batches and record germination, losses and sales, this page shows what each plant cost, what it made and how well it survived.",
    startABatch: "Start a batch",
    germinationAndSurvivalForEachPlant:
      "Germination and survival for each plant",
    lossesByReason: "Losses by reason",
    plantsLostByReason: "Plants lost, by reason",
    seeTheNumbers: "See the numbers",
    eachPlant: "Each plant",
    stockCountAdjustments: "Stock count adjustments",
  },
  traceCost: {
    whatThisBatchCostCouldntBe:
      "What this batch cost couldn't be fetched just now.",
    whatThisBatchCostWillShow:
      "What this batch cost will show when there's a signal.",
    whatItCostAndTook: "What it cost and took",
    showWhatItCost: "Show what it cost and took",
    hideWhatItCost: "Hide what it cost and took",
    nothingHasBeenSpentOnThis: "Nothing has been spent on this batch so far.",
  },
  batchCosting: {
    theCostsCouldntBeFetchedJust: "The costs couldn't be fetched just now.",
    costsAndTakingsWillShowWhen:
      "Costs and takings will show when there's a signal.",
    someoneChangedThatCostInThe:
      "Someone changed that cost in the meantime. Here is how it stands now.",
    thatCostCouldntBeSavedPlease:
      "That cost couldn't be saved. Please check it and try again.",
    saved: "Saved.",
    theCostIsChanged: "The cost is changed.",
    theCostIsAdded: "The cost is added.",
    theCostIsSaved: "The cost is saved.",
    theVatIsSaved: "The VAT is saved.",
    removeForItStaysInThe:
      "Remove {amountPaid} for {note}? It stays in the list of earlier answers.",
    theCostIsRemoved: "The cost is removed.",
    changeTheCost: "Change the cost",
    changeTheVat: "Change the VAT",
    costsAndTakings: "Costs and takings",
    batch: "Batch {traceabilityCode}",
    whatItCost: "What it cost",
    addWhatItCost: "Add what it cost",
    iDontKnowWhatItCost: "I don't know what it cost",
    whatBatchCost: "What batch {traceabilityCode} cost",
    what: "What",
    theFiguresThatCount: ", the figures that count",
    withVat: "With VAT{theFiguresThatCount}",
    beforeVat: "Before VAT",
    beforeVat2: "Before VAT{theFiguresThatCount}",
    withVat2: "With VAT",
    notKnown: "Not known",
    noAnswerYet: "No answer yet",
    goToSupplierInvoices: "Go to Supplier invoices",
    potsAndCompost: "Pots and compost",
    notCounted: "Not counted",
    goToPotSizes: "Go to Pot sizes",
    altogether: "Altogether",
    addAnotherCost: "Add another cost",
    howMuchVatWasInThis: "How much VAT was in this cost?",
    theStandardRate: "The standard rate, {standardRate}%",
    theReducedRate: "The reduced rate, {reducedRate}%",
    noneASellerWhoIsntRegistered:
      "None. A seller who isn't registered for VAT doesn't charge any.",
    isThePriceWithTheVat: "Is {amountPaid} the price with the VAT in it?",
    yesItsWhatWasPaid: "Yes, it's what was paid.",
    noItsThePriceBeforeVat: "No, it's the price before VAT.",
    saveTheVat: "Save the VAT",
    changeThisCost: "Change this cost",
    whatWasIt: "What was it?",
    whatDidItCostWithVat: "What did it cost, with VAT? (£)",
    theyCostNothingBecauseTheyWere:
      "They cost nothing, because they were a gift.",
    itCostNothingBecauseItWas:
      "It cost nothing, because it was our own seed or a gift.",
    addThisCost: "Add this cost",
    saveTheCost: "Save the cost",
    whatEachPlantHasCost: "What each plant has cost",
    whatItHasTaken: "What it has taken",
    earlierAnswers: "Earlier answers",
  },
  addCost: {
    theCostIsKeptOnThis:
      "The cost is kept on this device, and it will be sent when there's a signal.",
    whatDidItCost: "What did it cost?",
    putInWhatWasPaidFor:
      "Put in what was paid for all of them, with any VAT included, and not the price of one.",
    putInWhatWasPaidFor2:
      "Put in what was paid for the seed this batch was sown from, with any VAT included, as it's printed on the packet or the receipt. If only part of a packet was sown, put in roughly that part of its price.",
    saveTheCost: "Save the cost",
  },
} as const;
