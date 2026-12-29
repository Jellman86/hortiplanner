export const money = {
  costs: {
    whatItCost: {
      seed: "Costo dei semi",
      plants: "Costo delle piante",
      cuttings: "Costo delle talee",
    },
    noVatEither: {
      seed: "Questa pianta è senza IVA, quindi si considera che lo siano anche i semi.",
      plants:
        "Questa pianta è senza IVA, quindi si considera che lo siano anche le piante acquistate.",
      cuttings:
        "Questa pianta è senza IVA, quindi si considera che lo siano anche le talee.",
      cost: "Questa pianta è senza IVA, quindi si considera che lo sia anche il costo.",
    },
    addedCostOf: {
      seed: "{name} ha aggiunto il costo dei semi il {day}.",
      plants: "{name} ha aggiunto il costo delle piante il {day}.",
      cuttings: "{name} ha aggiunto il costo delle talee il {day}.",
      cost: "{name} ha aggiunto questo costo il {day}.",
    },
    saidItCostNothing: {
      seed: "{name} ha indicato il {day} che i semi non sono costati nulla.",
      plants:
        "{name} ha indicato il {day} che le piante non sono costate nulla.",
      cuttings:
        "{name} ha indicato il {day} che le talee non sono costate nulla.",
    },
    nobodyKnows: {
      seed: "Hai indicato che nessuno sa quanto sono costati i semi, quindi questo lotto non ha un totale.",
      plants:
        "Hai indicato che nessuno sa quanto sono costate le piante, quindi questo lotto non ha un totale.",
      cuttings:
        "Hai indicato che nessuno sa quanto sono costate le talee, quindi questo lotto non ha un totale.",
    },
    fromSupplierInvoice: {
      seed: "I semi vengono dalla fattura di {supplier} del {day}, che riporta il costo e l'IVA.",
      plants:
        "Le piante vengono dalla fattura di {supplier} del {day}, che riporta il costo e l'IVA.",
      cuttings:
        "Le talee vengono dalla fattura di {supplier} del {day}, che riporta il costo e l'IVA.",
    },
    nobodyHasSaid: {
      seed: "Nessuno ha indicato quanto sono costati i semi di questo lotto, quindi non si può calcolare quanto è costato il lotto.",
      plants:
        "Nessuno ha indicato quanto sono costate le piante di questo lotto, quindi non si può calcolare quanto è costato il lotto.",
      cuttings:
        "Nessuno ha indicato quanto sono costate le talee di questo lotto, quindi non si può calcolare quanto è costato il lotto.",
    },
    rowNames: {
      seed: "Semi",
      plants: "Piante",
      cuttings: "Talee",
    },
    nobodyHasSaidYet: {
      seed: "Nessuno ha ancora indicato quanto sono costati i semi, quindi non c'è un totale. Puoi aggiungerlo in Costi da inserire, sotto Dati e rese.",
      plants:
        "Nessuno ha ancora indicato quanto sono costate le piante, quindi non c'è un totale. Puoi aggiungerlo in Costi da inserire, sotto Dati e rese.",
      cuttings:
        "Nessuno ha ancora indicato quanto sono costate le talee, quindi non c'è un totale. Puoi aggiungerlo in Costi da inserire, sotto Dati e rese.",
    },
    saidNobodyKnows: {
      seed: "Hai indicato che nessuno sa quanto sono costati i semi.",
      plants: "Hai indicato che nessuno sa quanto sono costate le piante.",
      cuttings: "Hai indicato che nessuno sa quanto sono costate le talee.",
    },
    whatCostWithVat: {
      seed: "Costo dei semi, con IVA (£)",
      plants: "Costo delle piante, con IVA (£)",
      cuttings: "Costo delle talee, con IVA (£)",
    },
    whatWentIn: {
      seed: "I costi sono quello che è stato speso per le piante: semi, vasi, terriccio e tutto il resto aggiunto qui. Gli incassi sono il prezzo a cui sono state vendute. Stipendi, riscaldamento e affitto sono esclusi.",
      plants:
        "I costi sono quello che è stato speso per le piante: l'acquisto delle piante, vasi, terriccio e tutto il resto aggiunto qui. Gli incassi sono il prezzo a cui sono state vendute. Stipendi, riscaldamento e affitto sono esclusi.",
      cuttings:
        "I costi sono quello che è stato speso per le piante: talee, vasi, terriccio e tutto il resto aggiunto qui. Gli incassi sono il prezzo a cui sono state vendute. Stipendi, riscaldamento e affitto sono esclusi.",
    },
    whatDidItCost: {
      seed: "Quanto sono costati questi semi? (£)",
      plants: "Quanto sono costate in tutto queste piante? (£)",
      cuttings: "Quanto sono costate queste talee? (£)",
    },
    batchCost: {
      seed: "Costo dei semi del lotto {code}",
      plants: "Costo delle piante del lotto {code}",
      cuttings: "Costo delle talee del lotto {code}",
    },
    replaced: {
      replacedAmount: "Sostituito: {amount}, aggiunto da {name} il {day}.",
      replacedAmountFor:
        "Sostituito: {amount} per {note}, aggiunto da {name} il {day}.",
      removedAmount: "Rimosso: {amount}, aggiunto da {name} il {day}.",
      removedAmountFor:
        "Rimosso: {amount} per {note}, aggiunto da {name} il {day}.",
      saidNothing:
        "Sostituito: {name} ha indicato il {day} che non è costato nulla.",
      saidNotKnown:
        "Sostituito: {name} ha indicato il {day} che nessuno sa quanto è costato.",
      removedCost: "Sostituito: {name} ha rimosso il costo il {day}.",
    },
    pots: {
      oneSize: {
        one: "È {count} pianta in {size} a {withVat} con IVA, cioè {beforeVat} senza IVA.",
        other:
          "Sono {count} piante in {size} a {withVat} l'una con IVA, cioè {beforeVat} senza IVA.",
      },
      size: {
        one: "{count} pianta è stata messa in {size} a {withVat} con IVA, cioè {beforeVat} senza IVA.",
        other:
          "{count} piante sono state messe in {size} a {withVat} l'una con IVA, cioè {beforeVat} senza IVA.",
      },
      oneSizeAbout: {
        one: "È {count} pianta in {size} a {withVat} con IVA, cioè circa {beforeVat} senza IVA.",
        other:
          "Sono {count} piante in {size} a {withVat} l'una con IVA, cioè circa {beforeVat} senza IVA.",
      },
      sizeAbout: {
        one: "{count} pianta è stata messa in {size} a {withVat} con IVA, cioè circa {beforeVat} senza IVA.",
        other:
          "{count} piante sono state messe in {size} a {withVat} l'una con IVA, cioè circa {beforeVat} senza IVA.",
      },
    },
    altogether: {
      same: "In tutto è costato {withVat}, lo stesso con e senza IVA.",
      withVatFirst:
        "In tutto è costato {withVat} con IVA, o {beforeVat} senza IVA.",
      beforeVatFirst:
        "In tutto è costato {beforeVat} senza IVA, o {withVat} con IVA.",
    },
    allLost: {
      same: "Tutte le piante di questo lotto sono andate perse, e con loro tutto il costo: {withVat}, lo stesso con e senza IVA.",
      withVatFirst:
        "Tutte le piante di questo lotto sono andate perse, e con loro tutto il costo: {withVat} con IVA, o {beforeVat} senza IVA.",
      beforeVatFirst:
        "Tutte le piante di questo lotto sono andate perse, e con loro tutto il costo: {beforeVat} senza IVA, o {withVat} con IVA.",
    },
    eachPlant: {
      same: {
        one: "{count} pianta cresce ancora o è stata venduta, quindi è costata circa {withVat}, lo stesso con e senza IVA.",
        other:
          "{count} piante crescono ancora o sono state vendute, quindi ognuna è costata circa {withVat}, lo stesso con e senza IVA.",
      },
      withVatFirst: {
        one: "{count} pianta cresce ancora o è stata venduta, quindi è costata circa {withVat} con IVA, o circa {beforeVat} senza IVA.",
        other:
          "{count} piante crescono ancora o sono state vendute, quindi ognuna è costata circa {withVat} con IVA, o circa {beforeVat} senza IVA.",
      },
      beforeVatFirst: {
        one: "{count} pianta cresce ancora o è stata venduta, quindi è costata circa {beforeVat} senza IVA, o circa {withVat} con IVA.",
        other:
          "{count} piante crescono ancora o sono state vendute, quindi ognuna è costata circa {beforeVat} senza IVA, o circa {withVat} con IVA.",
      },
    },
    lost: {
      same: {
        one: "{count} è andata persa. Era costata circa {withVat}, lo stesso con e senza IVA.",
        other:
          "{count} sono andate perse. In tutto erano costate circa {withVat}, lo stesso con e senza IVA.",
      },
      withVatFirst: {
        one: "{count} è andata persa. Era costata circa {withVat} con IVA, o circa {beforeVat} senza IVA.",
        other:
          "{count} sono andate perse. In tutto erano costate circa {withVat} con IVA, o circa {beforeVat} senza IVA.",
      },
      beforeVatFirst: {
        one: "{count} è andata persa. Era costata circa {beforeVat} senza IVA, o circa {withVat} con IVA.",
        other:
          "{count} sono andate perse. In tutto erano costate circa {beforeVat} senza IVA, o circa {withVat} con IVA.",
      },
    },
    takings: {
      invoiced: {
        one: "{count} è stata venduta con fattura per {amount}.",
        other: "{count} sono state vendute con fattura per {amount}.",
      },
      fromTrays: {
        one: "{count} è stata venduta dal vassoio per {amount}.",
        other: "{count} sono state vendute dal vassoio per {amount}.",
      },
      invoicedBeforeVat: {
        one: "{count} è stata venduta con fattura per {amount} senza IVA.",
        other: "{count} sono state vendute con fattura per {amount} senza IVA.",
      },
      fromTraysBeforeVat: {
        one: "{count} è stata venduta dal vassoio per {amount} senza IVA.",
        other: "{count} sono state vendute dal vassoio per {amount} senza IVA.",
      },
      noPrice: {
        one: "{count} è stata venduta dal vassoio senza registrare il prezzo, quindi non è negli incassi.",
        other:
          "{count} sono state vendute dal vassoio senza registrare il prezzo, quindi non sono negli incassi.",
      },
      moreWithNoPrice: {
        one: "{count} altra è stata venduta dal vassoio senza registrare il prezzo, quindi non è negli incassi.",
        other:
          "{count} altre sono state vendute dal vassoio senza registrare il prezzo, quindi non sono negli incassi.",
      },
    },
    soFar: {
      finishedCostNothing:
        "Questo lotto è finito. Ha incassato {taken} e non è costato nulla, quindi ha guadagnato {made}.",
      takenOnly: {
        alone:
          "Ha incassato {taken} e non è costato nulla, quindi finora ha guadagnato {made}.",
        stillToSell: {
          one: "Ha incassato {taken} e non è costato nulla, quindi finora ha guadagnato {made}, con {count} pianta ancora da vendere.",
          other:
            "Ha incassato {taken} e non è costato nulla, quindi finora ha guadagnato {made}, con {count} piante ancora da vendere.",
        },
      },
      beforeVat: {
        finishedMade:
          "Questo lotto è finito. Ha incassato {taken} ed è costato {cost}, entrambi senza IVA, quindi ha guadagnato {made}.",
        finishedLost:
          "Questo lotto è finito. Ha incassato {taken} ed è costato {cost}, entrambi senza IVA, quindi ha perso {lost}.",
        finishedEven:
          "Questo lotto è finito. Ha incassato {taken} ed è costato {cost}, entrambi senza IVA, quindi è andato in pari.",
        costOnly: {
          alone: "Finora è costato {cost} senza IVA.",
          stillToSell: {
            one: "Finora è costato {cost} senza IVA, con {count} pianta ancora da vendere.",
            other:
              "Finora è costato {cost} senza IVA, con {count} piante ancora da vendere.",
          },
        },
        made: {
          alone:
            "Ha incassato {taken} ed è costato {cost}, entrambi senza IVA, quindi finora ha guadagnato {made}.",
          stillToSell: {
            one: "Ha incassato {taken} ed è costato {cost}, entrambi senza IVA, quindi finora ha guadagnato {made}, con {count} pianta ancora da vendere.",
            other:
              "Ha incassato {taken} ed è costato {cost}, entrambi senza IVA, quindi finora ha guadagnato {made}, con {count} piante ancora da vendere.",
          },
        },
        notYet: {
          alone:
            "Finora è costato {cost} e ha incassato {taken}, entrambi senza IVA.",
          stillToSell: {
            one: "Finora è costato {cost} e ha incassato {taken}, entrambi senza IVA, con {count} pianta ancora da vendere.",
            other:
              "Finora è costato {cost} e ha incassato {taken}, entrambi senza IVA, con {count} piante ancora da vendere.",
          },
        },
      },
      withVat: {
        finishedMade:
          "Questo lotto è finito. Ha incassato {taken} ed è costato {cost} con IVA, quindi ha guadagnato {made}.",
        finishedLost:
          "Questo lotto è finito. Ha incassato {taken} ed è costato {cost} con IVA, quindi ha perso {lost}.",
        finishedEven:
          "Questo lotto è finito. Ha incassato {taken} ed è costato {cost} con IVA, quindi è andato in pari.",
        costOnly: {
          alone: "Finora è costato {cost} con IVA.",
          stillToSell: {
            one: "Finora è costato {cost} con IVA, con {count} pianta ancora da vendere.",
            other:
              "Finora è costato {cost} con IVA, con {count} piante ancora da vendere.",
          },
        },
        made: {
          alone:
            "Ha incassato {taken} ed è costato {cost} con IVA, quindi finora ha guadagnato {made}.",
          stillToSell: {
            one: "Ha incassato {taken} ed è costato {cost} con IVA, quindi finora ha guadagnato {made}, con {count} pianta ancora da vendere.",
            other:
              "Ha incassato {taken} ed è costato {cost} con IVA, quindi finora ha guadagnato {made}, con {count} piante ancora da vendere.",
          },
        },
        notYet: {
          alone: "Finora è costato {cost} con IVA e ha incassato {taken}.",
          stillToSell: {
            one: "Finora è costato {cost} con IVA e ha incassato {taken}, con {count} pianta ancora da vendere.",
            other:
              "Finora è costato {cost} con IVA e ha incassato {taken}, con {count} piante ancora da vendere.",
          },
        },
      },
    },
    about: "circa {money}",
    pleasePutTheCostInAs:
      "Inserisci il costo in sterline e penny, per esempio 2.99.",
    nobodyHasSaidHowMuchOf:
      "Nessuno ha indicato quanto fosse IVA, quindi si considera compresa l'IVA al {rate}.",
    youSaidThereWasNoVat:
      "Hai indicato che non c'era IVA, quindi le due cifre sono uguali.",
    youSaidItIncludedVatAt: "Hai indicato che era compresa l'IVA al {rate}.",
    youSaidWasThePriceBefore:
      "Hai indicato che {amountPaid} era il prezzo senza IVA, ed è stata aggiunta l'IVA al {rate}.",
    theseWereCuttingsTakenHereSo:
      "Sono talee prelevate qui, quindi l'acquisto non è costato nulla.",
    someOfTheSeedIsStill:
      "{from} Una parte dei semi è ancora nel deposito semi, quindi questa è la quota di costo di questo lotto.",
    otherBatchesWereStartedFromThe:
      "{from} Dalla stessa fattura fornitore sono partiti altri lotti e restano semi nel deposito semi, quindi il costo è diviso tra tutti.",
    otherBatchesWereStartedFromThe2:
      "{from} Dalla stessa fattura fornitore sono partiti altri lotti e restano semi nel deposito semi, quindi questa è la quota di costo di questo lotto.",
    otherBatchesWereStartedFromThe3:
      "{from} Dalla stessa fattura fornitore sono partiti altri lotti, quindi il costo è diviso in parti uguali, perché uno è stato seminato senza contare.",
    otherBatchesWereStartedFromThe4:
      "{from} Dalla stessa fattura fornitore sono partiti altri lotti, quindi questa è la quota di costo di questo lotto, in base alle piante iniziali di ciascuno.",
    theSupplierInvoiceNowGivesThis:
      "Ora la fattura fornitore riporta il costo di questo lotto, quindi la risposta del {addedAt} che non è costato nulla non conta più.",
    theSupplierInvoiceNowGivesThis2:
      "Ora la fattura fornitore riporta il costo di questo lotto, quindi l'importo di {amountPaid} scritto il {addedAt} non conta più.",
    withNoVat: "{paid} senza IVA",
    includingVatAt: "{paid} compresa IVA al {rate}",
    beforeVatAt: "{paid} più IVA al {rate}",
    somethingElse: "Altro: {note}",
    theNurseryIsRegisteredForVat:
      "Il vivaio è registrato per l'IVA, quindi può recuperare l'IVA sugli acquisti. Contano le cifre senza IVA; quelle con IVA servono per confronto.",
    theNurseryIsntRegisteredForVat:
      "Il vivaio non è registrato per l'IVA, quindi non può recuperare l'IVA sugli acquisti. Contano le cifre con IVA; quelle senza IVA servono per confronto.",
    thatMakesItWithVatAnd: "Fa {withVat} con IVA e {beforeVat} senza IVA.",
    batch: "{commonName}, lotto {traceabilityCode}",
    itIsntInATrayNow: "Ora non è in nessun vassoio.",
    itsInTrays: {
      one: "È nel vassoio {trays}.",
      other: "È nei vassoi {trays}.",
    },
    itArrivedOnAndIsntIn: "È arrivato il {day} e ora non è in nessun vassoio.",
    itArrivedOnAndIsIn: {
      one: "È arrivato il {day} ed è nel vassoio {trays}.",
      other: "È arrivato il {day} ed è nei vassoi {trays}.",
    },
    itWasSownOnAndIsnt:
      "È stato seminato il {day} e ora non è in nessun vassoio.",
    itWasSownOnAndIs: {
      one: "È stato seminato il {day} ed è nel vassoio {trays}.",
      other: "È stato seminato il {day} ed è nei vassoi {trays}.",
    },
    potsAndCompostForArentCounted: {
      one: "Vasi e terriccio per {missing} non sono contati, perché per quella misura non è impostato un costo di rinvaso.",
      other:
        "Vasi e terriccio per {missing} non sono contati, perché per quelle misure non è impostato un costo di rinvaso.",
    },
    plantsWerePottedWithNoPot: {
      one: "1 pianta è stata rinvasata senza registrare la misura del vaso, quindi il suo vaso non è contato.",
      other:
        "{count} piante sono state rinvasate senza registrare la misura del vaso, quindi i loro vasi non sono contati.",
    },
    thesePlantsHaventBeenCountedYet:
      "Queste piante non sono ancora state contate, quindi il costo non si può dividere tra loro.",
    nothingHasBeenSpentOnThis:
      "Per questo lotto non è stato speso nulla, quindi le sue piante non sono costate nulla.",
    noneOfThisBatchsPlantsAre:
      "Di questo lotto non resta nessuna pianta tra cui dividere il costo.",
    n1FewerWasFoundAtA:
      "A un conteggio ne è stata trovata 1 in meno. Non conta come persa.",
    fewerWereFoundAtAStock:
      "A un conteggio ne sono state trovate {value} in meno. Non contano come perse.",
    moreWereFoundAtAStock: {
      one: "A un conteggio ne è stata trovata 1 in più del registrato, quindi anche lei divide il costo.",
      other:
        "A un conteggio ne sono state trovate {count} in più del registrato, quindi anche loro dividono il costo.",
    },
    nothingFromThisBatchHasBeen:
      "Di questo lotto non è ancora stato venduto nulla.",
    alreadyCounted: "È già contato nel costo di ogni pianta.",
  },
  moneyFigures: {
    till: {
      ThisYear:
        "Quest'anno la cassa ha incassato {taken}. Le vendite registrate dai vassoi sono state {trays} nello stesso periodo.",
      LastYear:
        "L'anno scorso la cassa ha incassato {taken}. Le vendite registrate dai vassoi sono state {trays} nello stesso periodo.",
      All: "In tutto la cassa ha incassato {taken}, e le vendite registrate dai vassoi sono state {trays}.",
    },
    startedThisYear: "Avviati quest'anno",
    startedLastYear: "Avviati l'anno scorso",
    allOfThem: "Tutte",
    notKnownYet: "Non ancora noto",
    withVat: "{pair} con IVA",
    beforeVat: "{pair} senza IVA",
    soFar: "{amount} finora",
    batchesHaveNoCostYetSo: {
      one: "1 lotto non ha ancora un costo, quindi le cifre della sua pianta sono incomplete.",
      other:
        "{count} lotti non hanno ancora un costo, quindi le cifre delle loro piante sono incomplete.",
    },
    whatWasSpentAndMadeSo:
      "Speso e guadagnato finora contano solo i lotti che hanno un costo.",
    batchesAreLeftOutOfThe: {
      one: "1 lotto è escluso da costi e guadagno perché nessuno sa quanto è costato. Il suo incasso conta lo stesso.",
      other:
        "{count} lotti sono esclusi da costi e guadagno perché nessuno sa quanto sono costati. I loro incassi contano lo stesso.",
    },
    noBatchesHaveBeenStartedThis:
      "Quest'anno non è ancora stato avviato nessun lotto.",
    noBatchesWereStartedLastYear:
      "L'anno scorso non è stato avviato nessun lotto.",
    nothingHasACostOrA:
      "Non è ancora registrato nessun costo e nessuna vendita.",
    ofTheseTakingsIsFromPlants:
      "{unbatched} di questi incassi vengono da piante vendute senza indicare il lotto, quindi contano per la pianta ma per nessun lotto.",
    ofTheTakingsForIsFrom:
      "{unbatched} degli incassi di {commonName} vengono da piante vendute senza indicare il lotto, quindi contano per la pianta ma per nessun lotto.",
    takenFromPlants: "incassato dalle piante",
    spentOnWhatWentIntoThem: "speso per produrle",
    spentSoFarOnWhatWent: "speso finora per produrle",
    whatWasSpentOnWhatWent:
      "Non si sa ancora quanto è stato speso per produrle.",
    whatWasMadeIsntKnownYet: "Non si sa ancora quanto è stato guadagnato.",
    moreSpentThanTaken: "speso più dell'incasso",
    moreSpentThanTakenSoFar: "speso finora più dell'incasso",
    madeSoFar: "guadagnato finora",
    countingOnlyBatchesWithAKnown: "solo i lotti con costo noto",
    wentOnPlantsThatWereLost: "speso per piante perse",
    whatWentOnPlantsThatWere:
      "Non si sa ancora quanto è stato speso per le piante perse.",
    theCostAndProfitFiguresCouldnt:
      "Non è stato possibile caricare le cifre di costi e guadagno. Riprova tra un momento.",
    costWithVat: "Costo con IVA",
    costBeforeVat: "Costo senza IVA",
    plant: "Pianta",
    batches: "Lotti",
    sold: "Venduto",
    takings: "Incassi",
    theFiguresThatCount: "le cifre che contano",
    profit: "Guadagno",
    costForEachPlant: "Costo per pianta",
    lostPlantsHadCost: "Costo delle piante perse",
    cost: "Costo",
    byYearStarted: "Per anno di avvio",
    takingsByYearStarted: "Incassi per anno di avvio",
    yearStarted: "Anno di avvio",
    bySupplier: "Per fornitore",
    takingsBySupplier: "Incassi per fornitore",
    supplier: "Fornitore",
    exVat: "senza IVA {cost}",
    incVat: "con IVA {cost}",
    whatThePlantsCostAndMade: "Quanto sono costate e hanno reso le piante",
    batchesToCount: "Lotti da contare",
    workingOutTheFigures: "Calcolo delle cifre…",
    lostPlantsValue: "valore delle piante perse",
    goToCostsToFillIn: "Vai a Costi da inserire",
    whatEachPlantCostAndMade: "Quanto è costata e ha reso ogni pianta",
    seeTheNumbers: "Vedi i numeri",
    eachPlant: "Ogni pianta",
    downloadTheseFiguresCsv: "Scarica queste cifre (CSV)",
  },
  money: {
    incomeLogged: {
      last12Months: "Entrate registrate (ultimi 12 mesi)",
      taxYear: "Entrate registrate (questo anno fiscale)",
      calendarYear: "Entrate registrate (questo anno solare)",
      allTime: "Entrate registrate (tutti i mesi registrati)",
    },
    spendingLogged: {
      last12Months: "Spese registrate (ultimi 12 mesi)",
      taxYear: "Spese registrate (questo anno fiscale)",
      calendarYear: "Spese registrate (questo anno solare)",
      allTime: "Spese registrate (tutti i mesi registrati)",
    },
    owedOnBills: {
      one: "Dobbiamo questo ai fornitori, per {count} fattura fornitore non pagata.",
      other:
        "Dobbiamo questo ai fornitori, per {count} fatture fornitori non pagate.",
    },
    owedOnInvoices: {
      one: "I clienti ci devono questo, per {count} fattura cliente non pagata.",
      other:
        "I clienti ci devono questo, per {count} fatture clienti non pagate.",
    },
    last12Months: "Ultimi 12 mesi",
    thisTaxYear: "Questo anno fiscale",
    thisCalendarYear: "Questo anno solare",
    allTime: "Dall'inizio",
    allDates: "Tutte le date",
    thisTaxYear6AprTo: "Questo anno fiscale (6 apr - 5 apr)",
    lastTaxYear6AprTo: "Scorso anno fiscale (6 apr - 5 apr)",
    thisQuarter: "Questo trimestre",
    lastQuarter: "Scorso trimestre",
    excludingVat: "Senza IVA",
    includingVat: "Con IVA",
    compostPotsAndSundries: "Terriccio, vasi e materiale vario",
    seeds: "Semi",
    boughtInPlants: "Piante acquistate",
    inTheLast12Months: "Negli ultimi 12 mesi",
    inThisTaxYear: "In questo anno fiscale",
    inThisCalendarYear: "In questo anno solare",
    acrossAllRecordedMonths: "In tutti i mesi registrati",
    tradeInvoicesAndSupplierInvoicesExclude:
      "Le fatture clienti e fornitori sono senza IVA. Gli incassi di cassa restano come inseriti, perché la quota di IVA non è nota. I totali che li comprendono possono quindi contenere IVA.",
    tradeInvoicesAndSupplierInvoicesInclude:
      "Le fatture clienti e fornitori sono con IVA. Gli incassi di cassa sono mostrati come inseriti.",
    theNurseryIsntRegisteredForVat:
      "Il vivaio non è registrato per l'IVA, quindi le cifre qui sotto comprendono l'IVA pagata sulle fatture fornitori, perché non si può recuperare.",
    youAreComparingSupplierInvoicesBefore:
      "Stai confrontando le fatture fornitori senza IVA. Passa a Con IVA per vedere il costo pieno.",
    moneyFiguresCouldntBeLoadedJust:
      "Non è stato possibile caricare le cifre delle finanze. Riprova tra un momento.",
    takingsSaved: "{amount} salvato per {day}.",
    takingsAreAlreadyEnteredForThat:
      "Per quel giorno ci sono già degli incassi. Annullali prima, se devi inserirli di nuovo.",
    pleaseCheckTheDateAndAmount: "Controlla la data e l'importo.",
    day: "Giorno",
    taken: "Incassato",
    notes: "Note",
    month: "Mese",
    income: "Entrate",
    spending: "Spese",
    difference: "Differenza",
    runningTotal: "Totale progressivo",
    voidTheTakingsFor:
      "Vuoi togliere dal totale gli incassi del {takenOn}? Tocca OK per confermare.",
    thoseTakingsCouldntBeVoidedJust:
      "Non è stato possibile annullare quegli incassi. Riprova.",
    voidTheTakingsFor2: "Annulla gli incassi del {takenOn}",
    void: "Annulla",
    money: "Finanze",
    moneyFigures: "cifre delle finanze",
    salesAndSpendingUseTheDates:
      "Vendite e spese seguono le date di fatture clienti, fatture fornitori, note di credito e registrazioni di cassa. Le date di pagamento possono essere diverse.",
    addADaysTakings: "Aggiungi gli incassi di un giorno",
    date: "Data",
    amountTaken: "Importo incassato (£)",
    saveTakings: "Salva incassi",
    ukVatRegistrationThreshold: "Soglia di registrazione IVA nel Regno Unito",
    loggedSalesOverTheLast12:
      "Le vendite registrate negli ultimi 12 mesi superano £90,000",
    loggedSalesOverTheLast122:
      "Le vendite registrate negli ultimi 12 mesi sono vicine a £90,000",
    keepAnEyeOnThe90: "Tieni d'occhio la soglia IVA britannica di £90,000",
    salesLoggedInHortiplannerOverThe:
      "Le vendite registrate in Hortiplanner negli ultimi 12 mesi ammontano a {rolling12Income}. Conta solo quello che è inserito qui, non i contanti o altre entrate dell'attività tenute altrove. Confronta il fatturato totale dell'attività con la soglia di registrazione IVA britannica di £90,000 e, se serve, parlane con il commercialista.",
    fromApril2027SoleTradersWith:
      "Da aprile 2027 i lavoratori autonomi con entrate rilevanti superiori a £30,000 dovranno usare anche Making Tax Digital for Income Tax. Conserva i documenti fiscali e IVA per almeno 6 anni.",
    govUkRegisterForVat: "GOV.UK: registrarsi per l'IVA (in inglese)",
    govUkMakingTaxDigital: "GOV.UK: Making Tax Digital (in inglese)",
    ledgerViewOptions: "Opzioni del registro mensile",
    monthsToShow: "Mesi da mostrare",
    vatOnFigures: "IVA nelle cifre",
    balancesNotPaidYetIncludeVat:
      "{vatRegistered} I saldi non ancora pagati sono con IVA e riguardano tutte le date.",
    weOweSuppliersThis: "Dobbiamo questo ai fornitori.",
    seeWhoWeOwe: "Vedi a chi dobbiamo",
    youDontOweSuppliersAnything: "Non devi nulla ai fornitori.",
    customersOweUsThis: "I clienti ci devono questo.",
    seeWhoOwesUs: "Vedi chi ci deve",
    customersDontOweYouAnything: "I clienti non ti devono nulla.",
    ofItemsMarkedAsNotFor:
      "{notForNurseryLeftOutNet} di articoli segnati come non per il vivaio sono esclusi dalle spese. Puoi conteggiarli in Dati del vivaio.",
    whereTheMoneyWent: "Dove sono andati i soldi",
    spendingCategories: "tipi di spesa",
    howSpendingInThisPeriodWas:
      "Come si dividono le spese di questo periodo tra le cose acquistate.",
    spendingByWhatWasBought: "Spese per tipo di acquisto",
    monthlyLedger: "Registro mensile",
    income2: "Entrate: {income}",
    spending2: "Spese: {spending}",
    difference2: "Differenza: {difference}",
    runningTotal2: "Totale progressivo: {runningNet}",
    showRecent6Months: "Mostra gli ultimi 6 mesi",
    showAllMonths: "Mostra tutti i mesi",
    recentTakings: "Incassi recenti",
    takings: "incassi",
    noTakingsHaveBeenEnteredYet: "Non sono ancora stati inseriti incassi.",
    exportForYourAccountant: "Esporta per il commercialista",
    accountantExport: "Esportazione per il commercialista",
    datesToExport: "Date da esportare",
    downloadForTheAccountantCsv: "Scarica per il commercialista (CSV)",
  },
  losses: {
    uncountedTrays: {
      one: "{plants} + {count} vassoio non contato",
      other: "{plants} + {count} vassoi non contati",
    },
    uncountedTrays2: {
      one: "{count} vassoio non contato",
      other: "{count} vassoi non contati",
    },
  },
  costsToFillIn: {
    theListOfBatchesCouldntBe:
      "Non è stato possibile caricare l'elenco dei lotti. Riprova tra un minuto.",
    theBatchesWillShowWhenTheres: "I lotti compariranno quando c'è campo.",
    someoneElseHasAlreadyAnsweredFor:
      "Qualcun altro ha già risposto per il lotto {traceabilityCode}, quindi quello che hai inserito non è stato salvato e il lotto non è più in questo elenco.",
    theAnswerForBatchCouldntBe:
      "Non è stato possibile salvare la risposta per il lotto {traceabilityCode}. Riprova tra un minuto.",
    batchIsSavedAsCostingNothing:
      "Salvato che il lotto {traceabilityCode} non è costato nulla.",
    theCostOfBatchIsSaved: "Il costo del lotto {traceabilityCode} è salvato.",
    sayThatNobodyKnowsWhatThis:
      "Indicare che nessuno sa quanto è costato questo lotto? Resterà fuori dalle cifre di costi e guadagno e, dato che ora non è in nessun vassoio, dopo non si potrà cambiare.",
    youveSaidNobodyKnowsWhatBatch:
      "Hai indicato che nessuno sa quanto è costato il lotto {traceabilityCode}.",
    sayThatNobodyKnowsWhatAny: {
      one: "Indicare che nessuno sa quanto è costato questo lotto? Sarà escluso dalle cifre di costi e guadagno. Se è ancora in un vassoio, potrai aggiungere il costo in seguito da lì.",
      other:
        "Indicare che nessuno sa quanto sono costati questi {count} lotti? Saranno esclusi dalle cifre di costi e guadagno. Per quelli ancora in un vassoio potrai aggiungere il costo in seguito da lì.",
    },
    thoseAnswersCouldntBeSavedPlease:
      "Non è stato possibile salvare quelle risposte. Riprova tra un minuto.",
    nothingWasChangedBecauseSomeoneHad:
      "Non è cambiato nulla, perché qualcuno aveva già risposto per tutti.",
    youveSaidNobodyKnowsWhatThose: {
      one: "Hai indicato che nessuno sa quanto è costato quel lotto.",
      other:
        "Hai indicato che nessuno sa quanto sono costati quei {count} lotti.",
    },
    backToFigures: "Torna a Dati e rese",
    costsToFillIn: "Costi da inserire",
    everyBatchHasACostOr:
      "Ogni lotto ha un costo, oppure hai indicato che non è noto.",
    theseBatchesHaveNoCostYet:
      "Questi lotti non hanno ancora un costo. Per ognuno inserisci quanto sono costati i semi o le piante, IVA compresa, oppure indica che non è costato nulla o che non lo sai. Per un lotto da seme, queste ultime due risposte confermano anche che erano semi propri o avanzati, senza fattura fornitore. Un lotto di cui non sai il costo è escluso dalle cifre di costi e guadagno.",
    batchesHaveNoCostYet: {
      one: "1 lotto non ha ancora un costo.",
      other: "{count} lotti non hanno ancora un costo.",
    },
    saveTheCost: "Salva il costo",
    sayWhereItCameFrom: "Indica da dove viene",
    itCostNothing: "Non è costato nulla",
    iDontKnow: "Non lo so",
    iDontKnowWhatAnyOf: "Non so quanto è costato nessuno di questi",
  },
  seasonalCashChart: {
    backToZeroOrAbove: "Di nuovo a zero o sopra: {month}",
    lowestPoint: "Punto più basso: {runningNet}",
    incomeAndSpending: "Entrate e spese",
    incomeAndSpending2: "entrate e spese",
    chartLegend: "Legenda del grafico",
    income: "Entrate",
    spending: "Spese",
    runningTotal: "Totale progressivo",
    noIncomeOrSpendingHasBeen:
      "Non sono ancora registrate entrate o spese. Aggiungi gli incassi di un giorno o una fattura fornitore per vedere qui vendite e spese.",
    nothingWasRecordedInThisPeriod:
      "In questo periodo non è ancora registrato nulla. Scegli Dall'inizio per vedere i mesi precedenti.",
    incomeAndSpendingByMonth: "Entrate e spese per mese",
    incomeSpendingRunningTotal:
      "{month}: entrate {income}, spese {spending}, totale progressivo {runningNet}",
    lowestPoint2: "Punto più basso",
    backToZeroOrAbove2: "Di nuovo a zero o sopra",
    previousMonth: "Mese precedente",
    nextMonth: "Mese successivo",
    monthDifference: "Differenza del mese",
  },
  figures: {
    about: "circa {percent}",
    plant: "Pianta",
    started: "Avviate",
    germination: "Germinazione",
    survival: "Sopravvivenza",
    lost: "Perse",
    counted: "Conteggio +/−",
    sold: "Venduto",
    growingNow: "In coltivazione",
    survivalBySupplier: "Sopravvivenza per fornitore",
    supplier: "Fornitore",
    survivalByPlace: "Sopravvivenza per spazio",
    place: "Spazio",
    arrived: "Arrivato",
    lostThere: "Perse lì",
    survivalByPlace2: "sopravvivenza per spazio",
    survivalByMonthStarted: "Sopravvivenza per mese di avvio",
    month: "Mese",
    growingFiguresCouldntBeLoadedJust:
      "Non è stato possibile caricare le cifre di coltivazione. Riprova tra un momento.",
    figures: "Dati e rese",
    howThePlantsAreGrowing: "Come crescono le piante",
    workingOutTheGrowingFigures: "Calcolo delle cifre di coltivazione…",
    thereAreNoGrowingFiguresYet:
      "Non ci sono ancora cifre di coltivazione. Quando avvii lotti e registri germinazione, perdite e vendite, questa pagina mostra quanto è costata e ha reso ogni pianta e quanto bene è sopravvissuta.",
    startABatch: "Avvia un lotto",
    germinationAndSurvivalForEachPlant:
      "Germinazione e sopravvivenza di ogni pianta",
    lossesByReason: "Perdite per motivo",
    plantsLostByReason: "Piante perse, per motivo",
    seeTheNumbers: "Vedi i numeri",
    eachPlant: "Ogni pianta",
    stockCountAdjustments: "Correzioni da conteggio",
  },
  traceCost: {
    whatThisBatchCostCouldntBe:
      "Non è stato possibile caricare il costo di questo lotto.",
    whatThisBatchCostWillShow:
      "Il costo di questo lotto comparirà quando c'è campo.",
    whatItCostAndTook: "Quanto è costato e ha incassato",
    showWhatItCost: "Mostra quanto è costato e ha incassato",
    hideWhatItCost: "Nascondi quanto è costato e ha incassato",
    nothingHasBeenSpentOnThis:
      "Finora per questo lotto non è stato speso nulla.",
  },
  batchCosting: {
    theCostsCouldntBeFetchedJust: "Non è stato possibile caricare i costi.",
    costsAndTakingsWillShowWhen:
      "Costi e incassi compariranno quando c'è campo.",
    someoneChangedThatCostInThe:
      "Nel frattempo qualcuno ha cambiato quel costo. Ecco come sta ora.",
    thatCostCouldntBeSavedPlease:
      "Non è stato possibile salvare quel costo. Controllalo e riprova.",
    saved: "Salvato.",
    theCostIsChanged: "Il costo è stato cambiato.",
    theCostIsAdded: "Il costo è stato aggiunto.",
    theCostIsSaved: "Il costo è stato salvato.",
    theVatIsSaved: "L'IVA è stata salvata.",
    removeForItStaysInThe:
      "Rimuovere {amountPaid} per {note}? Resta nell'elenco delle risposte precedenti.",
    theCostIsRemoved: "Il costo è stato rimosso.",
    changeTheCost: "Cambia il costo",
    changeTheVat: "Cambia l'IVA",
    costsAndTakings: "Costi e incassi",
    batch: "Lotto {traceabilityCode}",
    whatItCost: "Quanto è costato",
    addWhatItCost: "Aggiungi il costo",
    iDontKnowWhatItCost: "Non so quanto è costato",
    whatBatchCost: "Costo del lotto {traceabilityCode}",
    what: "Cosa",
    theFiguresThatCount: ", le cifre che contano",
    withVat: "Con IVA{theFiguresThatCount}",
    beforeVat: "Senza IVA",
    beforeVat2: "Senza IVA{theFiguresThatCount}",
    withVat2: "Con IVA",
    notKnown: "Non noto",
    noAnswerYet: "Ancora nessuna risposta",
    goToSupplierInvoices: "Vai a Fatture fornitori",
    potsAndCompost: "Vasi e terriccio",
    notCounted: "Non contato",
    goToPotSizes: "Vai a Misure dei vasi",
    altogether: "In tutto",
    addAnotherCost: "Aggiungi un altro costo",
    howMuchVatWasInThis: "Quanta IVA c'era in questo costo?",
    theStandardRate: "L'aliquota ordinaria, {standardRate}%",
    theReducedRate: "L'aliquota ridotta, {reducedRate}%",
    noneASellerWhoIsntRegistered:
      "Nessuna. Un venditore non registrato per l'IVA non la applica.",
    isThePriceWithTheVat: "{amountPaid} è il prezzo IVA compresa?",
    yesItsWhatWasPaid: "Sì, è quello che è stato pagato.",
    noItsThePriceBeforeVat: "No, è il prezzo senza IVA.",
    saveTheVat: "Salva l'IVA",
    changeThisCost: "Cambia questo costo",
    whatWasIt: "Che cos'era?",
    whatDidItCostWithVat: "Quanto è costato, con IVA? (£)",
    theyCostNothingBecauseTheyWere:
      "Non sono costate nulla, perché erano un regalo.",
    itCostNothingBecauseItWas:
      "Non è costato nulla, perché erano semi nostri o un regalo.",
    addThisCost: "Aggiungi questo costo",
    saveTheCost: "Salva il costo",
    whatEachPlantHasCost: "Quanto è costata ogni pianta",
    whatItHasTaken: "Quanto ha incassato",
    earlierAnswers: "Risposte precedenti",
  },
  addCost: {
    theCostIsKeptOnThis:
      "Il costo è salvato su questo dispositivo e sarà inviato quando c'è campo.",
    whatDidItCost: "Quanto è costato?",
    putInWhatWasPaidFor:
      "Inserisci quanto è stato pagato per tutte, IVA compresa, e non il prezzo di una.",
    putInWhatWasPaidFor2:
      "Inserisci quanto è stato pagato per i semi di questo lotto, IVA compresa, come stampato sulla bustina o sulla ricevuta. Se è stata seminata solo una parte della bustina, inserisci più o meno quella parte del prezzo.",
    saveTheCost: "Salva il costo",
  },
} as const;
