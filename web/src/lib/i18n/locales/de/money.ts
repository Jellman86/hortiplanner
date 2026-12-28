export const money = {
  costs: {
    whatItCost: {
      seed: "Kosten des Saatguts",
      plants: "Kosten der Pflanzen",
      cuttings: "Kosten der Stecklinge",
    },
    noVatEither: {
      seed: "Auf dieser Pflanze liegt keine MwSt., deshalb gilt das auch für das Saatgut.",
      plants:
        "Auf dieser Pflanze liegt keine MwSt., deshalb gilt das auch für die gekauften Pflanzen.",
      cuttings:
        "Auf dieser Pflanze liegt keine MwSt., deshalb gilt das auch für die Stecklinge.",
      cost: "Auf dieser Pflanze liegt keine MwSt., deshalb gilt das auch für die Kosten.",
    },
    addedCostOf: {
      seed: "{name} hat die Kosten des Saatguts am {day} eingetragen.",
      plants: "{name} hat die Kosten der Pflanzen am {day} eingetragen.",
      cuttings: "{name} hat die Kosten der Stecklinge am {day} eingetragen.",
      cost: "{name} hat das am {day} eingetragen.",
    },
    saidItCostNothing: {
      seed: "{name} hat am {day} angegeben, dass das Saatgut nichts gekostet hat.",
      plants:
        "{name} hat am {day} angegeben, dass die Pflanzen nichts gekostet haben.",
      cuttings:
        "{name} hat am {day} angegeben, dass die Stecklinge nichts gekostet haben.",
    },
    nobodyKnows: {
      seed: "Du hast angegeben, dass niemand weiß, was das Saatgut gekostet hat. Diese Charge hat deshalb keine Summe.",
      plants:
        "Du hast angegeben, dass niemand weiß, was die Pflanzen gekostet haben. Diese Charge hat deshalb keine Summe.",
      cuttings:
        "Du hast angegeben, dass niemand weiß, was die Stecklinge gekostet haben. Diese Charge hat deshalb keine Summe.",
    },
    fromSupplierInvoice: {
      seed: "Das Saatgut stammt aus der Lieferantenrechnung von {supplier} vom {day}, darin stehen Kosten und MwSt.",
      plants:
        "Die Pflanzen stammen aus der Lieferantenrechnung von {supplier} vom {day}, darin stehen Kosten und MwSt.",
      cuttings:
        "Die Stecklinge stammen aus der Lieferantenrechnung von {supplier} vom {day}, darin stehen Kosten und MwSt.",
    },
    nobodyHasSaid: {
      seed: "Niemand hat angegeben, was das Saatgut dieser Charge gekostet hat. Deshalb lässt sich nicht ausrechnen, was die Charge gekostet hat.",
      plants:
        "Niemand hat angegeben, was die Pflanzen dieser Charge gekostet haben. Deshalb lässt sich nicht ausrechnen, was die Charge gekostet hat.",
      cuttings:
        "Niemand hat angegeben, was die Stecklinge dieser Charge gekostet haben. Deshalb lässt sich nicht ausrechnen, was die Charge gekostet hat.",
    },
    rowNames: {
      seed: "Saatgut",
      plants: "Pflanzen",
      cuttings: "Stecklinge",
    },
    nobodyHasSaidYet: {
      seed: "Noch hat niemand angegeben, was das Saatgut gekostet hat, deshalb gibt es keine Summe. Du kannst es unter „Fehlende Kosten“ bei den Zahlen eintragen.",
      plants:
        "Noch hat niemand angegeben, was die Pflanzen gekostet haben, deshalb gibt es keine Summe. Du kannst es unter „Fehlende Kosten“ bei den Zahlen eintragen.",
      cuttings:
        "Noch hat niemand angegeben, was die Stecklinge gekostet haben, deshalb gibt es keine Summe. Du kannst es unter „Fehlende Kosten“ bei den Zahlen eintragen.",
    },
    saidNobodyKnows: {
      seed: "Du hast angegeben, dass niemand weiß, was das Saatgut gekostet hat.",
      plants:
        "Du hast angegeben, dass niemand weiß, was die Pflanzen gekostet haben.",
      cuttings:
        "Du hast angegeben, dass niemand weiß, was die Stecklinge gekostet haben.",
    },
    whatCostWithVat: {
      seed: "Kosten des Saatguts mit MwSt. (£)",
      plants: "Kosten der Pflanzen mit MwSt. (£)",
      cuttings: "Kosten der Stecklinge mit MwSt. (£)",
    },
    whatWentIn: {
      seed: "Die Kosten sind, was in die Pflanzen gesteckt wurde: Saatgut, Töpfe, Erde und alles, was hier noch eingetragen ist. Die Einnahmen sind, wofür die Pflanzen verkauft wurden. Löhne, Heizung und Miete sind nicht dabei.",
      plants:
        "Die Kosten sind, was in die Pflanzen gesteckt wurde: Einkauf der Pflanzen, Töpfe, Erde und alles, was hier noch eingetragen ist. Die Einnahmen sind, wofür die Pflanzen verkauft wurden. Löhne, Heizung und Miete sind nicht dabei.",
      cuttings:
        "Die Kosten sind, was in die Pflanzen gesteckt wurde: Stecklinge, Töpfe, Erde und alles, was hier noch eingetragen ist. Die Einnahmen sind, wofür die Pflanzen verkauft wurden. Löhne, Heizung und Miete sind nicht dabei.",
    },
    whatDidItCost: {
      seed: "Was hat dieses Saatgut gekostet? (£)",
      plants: "Was haben diese Pflanzen zusammen gekostet? (£)",
      cuttings: "Was haben diese Stecklinge gekostet? (£)",
    },
    batchCost: {
      seed: "Kosten des Saatguts von Charge {code}",
      plants: "Kosten der Pflanzen von Charge {code}",
      cuttings: "Kosten der Stecklinge von Charge {code}",
    },
    replaced: {
      replacedAmount: "Ersetzt: {amount}, eingetragen von {name} am {day}.",
      replacedAmountFor:
        "Ersetzt: {amount} für {note}, eingetragen von {name} am {day}.",
      removedAmount: "Entfernt: {amount}, eingetragen von {name} am {day}.",
      removedAmountFor:
        "Entfernt: {amount} für {note}, eingetragen von {name} am {day}.",
      saidNothing:
        "Ersetzt: {name} hat am {day} angegeben, dass es nichts gekostet hat.",
      saidNotKnown:
        "Ersetzt: {name} hat am {day} angegeben, dass niemand die Kosten kennt.",
      removedCost: "Ersetzt: {name} hat die Kosten am {day} entfernt.",
    },
    pots: {
      oneSize: {
        one: "Das ist {count} Pflanze, getopft in {size} zu {withVat} mit MwSt., also {beforeVat} ohne MwSt.",
        other:
          "Das sind {count} Pflanzen, getopft in {size} zu je {withVat} mit MwSt., also {beforeVat} ohne MwSt.",
      },
      size: {
        one: "{count} Pflanze wurde in {size} getopft, zu {withVat} mit MwSt., also {beforeVat} ohne MwSt.",
        other:
          "{count} Pflanzen wurden in {size} getopft, zu je {withVat} mit MwSt., also {beforeVat} ohne MwSt.",
      },
      oneSizeAbout: {
        one: "Das ist {count} Pflanze, getopft in {size} zu {withVat} mit MwSt., also etwa {beforeVat} ohne MwSt.",
        other:
          "Das sind {count} Pflanzen, getopft in {size} zu je {withVat} mit MwSt., also etwa {beforeVat} ohne MwSt.",
      },
      sizeAbout: {
        one: "{count} Pflanze wurde in {size} getopft, zu {withVat} mit MwSt., also etwa {beforeVat} ohne MwSt.",
        other:
          "{count} Pflanzen wurden in {size} getopft, zu je {withVat} mit MwSt., also etwa {beforeVat} ohne MwSt.",
      },
    },
    altogether: {
      same: "Insgesamt hat sie {withVat} gekostet, mit und ohne MwSt. gleich.",
      withVatFirst:
        "Insgesamt hat sie {withVat} mit MwSt. oder {beforeVat} ohne MwSt. gekostet.",
      beforeVatFirst:
        "Insgesamt hat sie {beforeVat} ohne MwSt. oder {withVat} mit MwSt. gekostet.",
    },
    allLost: {
      same: "Alle Pflanzen dieser Charge sind verloren, damit auch die gesamten Kosten: {withVat}, mit und ohne MwSt. gleich.",
      withVatFirst:
        "Alle Pflanzen dieser Charge sind verloren, damit auch die gesamten Kosten: {withVat} mit MwSt. oder {beforeVat} ohne MwSt.",
      beforeVatFirst:
        "Alle Pflanzen dieser Charge sind verloren, damit auch die gesamten Kosten: {beforeVat} ohne MwSt. oder {withVat} mit MwSt.",
    },
    eachPlant: {
      same: {
        one: "{count} Pflanze wächst noch oder ist verkauft, sie hat also etwa {withVat} gekostet, mit und ohne MwSt. gleich.",
        other:
          "{count} Pflanzen wachsen noch oder sind verkauft, jede hat also etwa {withVat} gekostet, mit und ohne MwSt. gleich.",
      },
      withVatFirst: {
        one: "{count} Pflanze wächst noch oder ist verkauft, sie hat also etwa {withVat} mit MwSt. oder etwa {beforeVat} ohne MwSt. gekostet.",
        other:
          "{count} Pflanzen wachsen noch oder sind verkauft, jede hat also etwa {withVat} mit MwSt. oder etwa {beforeVat} ohne MwSt. gekostet.",
      },
      beforeVatFirst: {
        one: "{count} Pflanze wächst noch oder ist verkauft, sie hat also etwa {beforeVat} ohne MwSt. oder etwa {withVat} mit MwSt. gekostet.",
        other:
          "{count} Pflanzen wachsen noch oder sind verkauft, jede hat also etwa {beforeVat} ohne MwSt. oder etwa {withVat} mit MwSt. gekostet.",
      },
    },
    lost: {
      same: {
        one: "{count} ging verloren. Sie hatte etwa {withVat} gekostet, mit und ohne MwSt. gleich.",
        other:
          "{count} gingen verloren. Zusammen hatten sie etwa {withVat} gekostet, mit und ohne MwSt. gleich.",
      },
      withVatFirst: {
        one: "{count} ging verloren. Sie hatte etwa {withVat} mit MwSt. oder etwa {beforeVat} ohne MwSt. gekostet.",
        other:
          "{count} gingen verloren. Zusammen hatten sie etwa {withVat} mit MwSt. oder etwa {beforeVat} ohne MwSt. gekostet.",
      },
      beforeVatFirst: {
        one: "{count} ging verloren. Sie hatte etwa {beforeVat} ohne MwSt. oder etwa {withVat} mit MwSt. gekostet.",
        other:
          "{count} gingen verloren. Zusammen hatten sie etwa {beforeVat} ohne MwSt. oder etwa {withVat} mit MwSt. gekostet.",
      },
    },
    takings: {
      invoiced: {
        one: "{count} wurde auf Rechnung für {amount} verkauft.",
        other: "{count} wurden auf Rechnungen für {amount} verkauft.",
      },
      fromTrays: {
        one: "{count} wurde aus der Schale für {amount} verkauft.",
        other: "{count} wurden aus der Schale für {amount} verkauft.",
      },
      invoicedBeforeVat: {
        one: "{count} wurde auf Rechnung für {amount} ohne MwSt. verkauft.",
        other:
          "{count} wurden auf Rechnungen für {amount} ohne MwSt. verkauft.",
      },
      fromTraysBeforeVat: {
        one: "{count} wurde aus der Schale für {amount} ohne MwSt. verkauft.",
        other:
          "{count} wurden aus der Schale für {amount} ohne MwSt. verkauft.",
      },
      noPrice: {
        one: "{count} wurde aus der Schale ohne erfassten Preis verkauft und zählt nicht zu den Einnahmen.",
        other:
          "{count} wurden aus der Schale ohne erfassten Preis verkauft und zählen nicht zu den Einnahmen.",
      },
      moreWithNoPrice: {
        one: "{count} weitere wurde aus der Schale ohne erfassten Preis verkauft und zählt nicht zu den Einnahmen.",
        other:
          "{count} weitere wurden aus der Schale ohne erfassten Preis verkauft und zählen nicht zu den Einnahmen.",
      },
    },
    soFar: {
      finishedCostNothing:
        "Diese Charge ist abgeschlossen. Sie hat {taken} eingebracht und nichts gekostet, also {made} Gewinn.",
      takenOnly: {
        alone:
          "Sie hat {taken} eingebracht und nichts gekostet, also bisher {made} Gewinn.",
        stillToSell: {
          one: "Sie hat {taken} eingebracht und nichts gekostet, also bisher {made} Gewinn. {count} Pflanze ist noch zu verkaufen.",
          other:
            "Sie hat {taken} eingebracht und nichts gekostet, also bisher {made} Gewinn. {count} Pflanzen sind noch zu verkaufen.",
        },
      },
      beforeVat: {
        finishedMade:
          "Diese Charge ist abgeschlossen. Sie hat {taken} eingebracht und {cost} gekostet, beides ohne MwSt., also {made} Gewinn.",
        finishedLost:
          "Diese Charge ist abgeschlossen. Sie hat {taken} eingebracht und {cost} gekostet, beides ohne MwSt., also {lost} Verlust.",
        finishedEven:
          "Diese Charge ist abgeschlossen. Sie hat {taken} eingebracht und {cost} gekostet, beides ohne MwSt., also weder Gewinn noch Verlust.",
        costOnly: {
          alone: "Sie hat bisher {cost} ohne MwSt. gekostet.",
          stillToSell: {
            one: "Sie hat bisher {cost} ohne MwSt. gekostet. {count} Pflanze ist noch zu verkaufen.",
            other:
              "Sie hat bisher {cost} ohne MwSt. gekostet. {count} Pflanzen sind noch zu verkaufen.",
          },
        },
        made: {
          alone:
            "Sie hat {taken} eingebracht und {cost} gekostet, beides ohne MwSt., also bisher {made} Gewinn.",
          stillToSell: {
            one: "Sie hat {taken} eingebracht und {cost} gekostet, beides ohne MwSt., also bisher {made} Gewinn. {count} Pflanze ist noch zu verkaufen.",
            other:
              "Sie hat {taken} eingebracht und {cost} gekostet, beides ohne MwSt., also bisher {made} Gewinn. {count} Pflanzen sind noch zu verkaufen.",
          },
        },
        notYet: {
          alone:
            "Bisher hat sie {cost} gekostet und {taken} eingebracht, beides ohne MwSt.",
          stillToSell: {
            one: "Bisher hat sie {cost} gekostet und {taken} eingebracht, beides ohne MwSt. {count} Pflanze ist noch zu verkaufen.",
            other:
              "Bisher hat sie {cost} gekostet und {taken} eingebracht, beides ohne MwSt. {count} Pflanzen sind noch zu verkaufen.",
          },
        },
      },
      withVat: {
        finishedMade:
          "Diese Charge ist abgeschlossen. Sie hat {taken} eingebracht und {cost} mit MwSt. gekostet, also {made} Gewinn.",
        finishedLost:
          "Diese Charge ist abgeschlossen. Sie hat {taken} eingebracht und {cost} mit MwSt. gekostet, also {lost} Verlust.",
        finishedEven:
          "Diese Charge ist abgeschlossen. Sie hat {taken} eingebracht und {cost} mit MwSt. gekostet, also weder Gewinn noch Verlust.",
        costOnly: {
          alone: "Sie hat bisher {cost} mit MwSt. gekostet.",
          stillToSell: {
            one: "Sie hat bisher {cost} mit MwSt. gekostet. {count} Pflanze ist noch zu verkaufen.",
            other:
              "Sie hat bisher {cost} mit MwSt. gekostet. {count} Pflanzen sind noch zu verkaufen.",
          },
        },
        made: {
          alone:
            "Sie hat {taken} eingebracht und {cost} mit MwSt. gekostet, also bisher {made} Gewinn.",
          stillToSell: {
            one: "Sie hat {taken} eingebracht und {cost} mit MwSt. gekostet, also bisher {made} Gewinn. {count} Pflanze ist noch zu verkaufen.",
            other:
              "Sie hat {taken} eingebracht und {cost} mit MwSt. gekostet, also bisher {made} Gewinn. {count} Pflanzen sind noch zu verkaufen.",
          },
        },
        notYet: {
          alone:
            "Bisher hat sie {cost} mit MwSt. gekostet und {taken} eingebracht.",
          stillToSell: {
            one: "Bisher hat sie {cost} mit MwSt. gekostet und {taken} eingebracht. {count} Pflanze ist noch zu verkaufen.",
            other:
              "Bisher hat sie {cost} mit MwSt. gekostet und {taken} eingebracht. {count} Pflanzen sind noch zu verkaufen.",
          },
        },
      },
    },
    about: "etwa {money}",
    pleasePutTheCostInAs:
      "Bitte gib die Kosten in Pfund und Pence ein, zum Beispiel 2.99.",
    nobodyHasSaidHowMuchOf:
      "Niemand hat angegeben, wie viel davon MwSt. war. Deshalb gilt es als inklusive {rate} MwSt.",
    youSaidThereWasNoVat:
      "Du hast angegeben, dass keine MwSt. darauf lag, deshalb sind beide Zahlen gleich.",
    youSaidItIncludedVatAt:
      "Du hast angegeben, dass {rate} MwSt. enthalten waren.",
    youSaidWasThePriceBefore:
      "Du hast angegeben, dass {amountPaid} der Preis ohne MwSt. war und {rate} MwSt. dazukamen.",
    theseWereCuttingsTakenHereSo:
      "Diese Stecklinge wurden hier geschnitten, der Einkauf hat also nichts gekostet.",
    someOfTheSeedIsStill:
      "{from} Ein Teil des Saatguts ist noch im Saatgutlager, deshalb ist das der Anteil dieser Charge an den Kosten.",
    otherBatchesWereStartedFromThe:
      "{from} Aus derselben Lieferantenrechnung wurden weitere Chargen gestartet und ein Teil des Saatguts ist noch im Saatgutlager. Die Kosten werden deshalb auf sie aufgeteilt.",
    otherBatchesWereStartedFromThe2:
      "{from} Aus derselben Lieferantenrechnung wurden weitere Chargen gestartet und ein Teil des Saatguts ist noch im Saatgutlager. Das hier ist deshalb der Anteil dieser Charge.",
    otherBatchesWereStartedFromThe3:
      "{from} Aus derselben Lieferantenrechnung wurden weitere Chargen gestartet. Die Kosten werden gleichmäßig aufgeteilt, weil eine ohne Zählung ausgesät wurde.",
    otherBatchesWereStartedFromThe4:
      "{from} Aus derselben Lieferantenrechnung wurden weitere Chargen gestartet. Das hier ist der Anteil dieser Charge, berechnet nach der Pflanzenzahl beim Start.",
    theSupplierInvoiceNowGivesThis:
      "Die Kosten dieser Charge stehen jetzt in der Lieferantenrechnung. Die Angabe vom {addedAt}, dass sie nichts gekostet hat, zählt deshalb nicht mehr.",
    theSupplierInvoiceNowGivesThis2:
      "Die Kosten dieser Charge stehen jetzt in der Lieferantenrechnung. Die am {addedAt} eingetippten {amountPaid} zählen deshalb nicht mehr.",
    withNoVat: "{paid} ohne MwSt.",
    includingVatAt: "{paid} inklusive {rate} MwSt.",
    beforeVatAt: "{paid} zuzüglich {rate} MwSt.",
    somethingElse: "Etwas anderes: {note}",
    theNurseryIsRegisteredForVat:
      "Die Gärtnerei ist für die MwSt. registriert und bekommt die MwSt. auf Einkäufe zurück. Es zählen die Zahlen ohne MwSt., die mit MwSt. dienen dem Vergleich.",
    theNurseryIsntRegisteredForVat:
      "Die Gärtnerei ist nicht für die MwSt. registriert und bekommt die MwSt. auf Einkäufe nicht zurück. Es zählen die Zahlen mit MwSt., die ohne MwSt. dienen dem Vergleich.",
    thatMakesItWithVatAnd:
      "Das macht {withVat} mit MwSt. und {beforeVat} ohne MwSt.",
    batch: "{commonName}, Charge {traceabilityCode}",
    itIsntInATrayNow: "Sie ist jetzt in keiner Schale.",
    itsInTrays: {
      one: "Sie ist in Schale {trays}.",
      other: "Sie ist in den Schalen {trays}.",
    },
    itArrivedOnAndIsntIn: "Sie kam am {day} an und ist jetzt in keiner Schale.",
    itArrivedOnAndIsIn: {
      one: "Sie kam am {day} an und ist in Schale {trays}.",
      other: "Sie kam am {day} an und ist in den Schalen {trays}.",
    },
    itWasSownOnAndIsnt:
      "Sie wurde am {day} ausgesät und ist jetzt in keiner Schale.",
    itWasSownOnAndIs: {
      one: "Sie wurde am {day} ausgesät und ist in Schale {trays}.",
      other: "Sie wurde am {day} ausgesät und ist in den Schalen {trays}.",
    },
    potsAndCompostForArentCounted: {
      one: "Töpfe und Erde für {missing} sind nicht mitgezählt, weil für diese Größe keine Topfkosten festgelegt sind.",
      other:
        "Töpfe und Erde für {missing} sind nicht mitgezählt, weil für diese Größen keine Topfkosten festgelegt sind.",
    },
    plantsWerePottedWithNoPot: {
      one: "1 Pflanze wurde ohne erfasste Topfgröße getopft, ihr Topf ist nicht mitgezählt.",
      other:
        "{count} Pflanzen wurden ohne erfasste Topfgröße getopft, ihre Töpfe sind nicht mitgezählt.",
    },
    thesePlantsHaventBeenCountedYet:
      "Diese Pflanzen sind noch nicht gezählt, deshalb lassen sich die Kosten nicht auf sie aufteilen.",
    nothingHasBeenSpentOnThis:
      "Für diese Charge wurde nichts ausgegeben, ihre Pflanzen haben also nichts gekostet.",
    noneOfThisBatchsPlantsAre:
      "Von dieser Charge ist keine Pflanze mehr da, auf die sich die Kosten verteilen ließen.",
    n1FewerWasFoundAtA:
      "Bei einer Bestandszählung wurde 1 weniger gefunden. Sie zählt nicht als Verlust.",
    fewerWereFoundAtAStock:
      "Bei einer Bestandszählung wurden {value} weniger gefunden. Sie zählen nicht als Verlust.",
    moreWereFoundAtAStock: {
      one: "Bei einer Bestandszählung wurde 1 mehr gefunden, als erfasst war. Sie trägt die Kosten mit.",
      other:
        "Bei einer Bestandszählung wurden {count} mehr gefunden, als erfasst waren. Sie tragen die Kosten mit.",
    },
    nothingFromThisBatchHasBeen: "Aus dieser Charge ist noch nichts verkauft.",
    alreadyCounted: "Das steckt schon in den Kosten jeder Pflanze.",
  },
  moneyFigures: {
    till: {
      ThisYear:
        "Die Kasse hat dieses Jahr {taken} eingenommen. Aus Schalen erfasste Verkäufe ergaben in derselben Zeit {trays}.",
      LastYear:
        "Die Kasse hat letztes Jahr {taken} eingenommen. Aus Schalen erfasste Verkäufe ergaben in derselben Zeit {trays}.",
      All: "Die Kasse hat insgesamt {taken} eingenommen, aus Schalen erfasste Verkäufe ergaben {trays}.",
    },
    startedThisYear: "Dieses Jahr gestartet",
    startedLastYear: "Letztes Jahr gestartet",
    allOfThem: "Alle",
    notKnownYet: "Noch nicht bekannt",
    withVat: "{pair} mit MwSt.",
    beforeVat: "{pair} ohne MwSt.",
    soFar: "{amount} bisher",
    batchesHaveNoCostYetSo: {
      one: "1 Charge hat noch keine Kosten, die Zahlen für ihre Pflanze sind also unvollständig.",
      other:
        "{count} Chargen haben noch keine Kosten, die Zahlen für ihre Pflanzen sind also unvollständig.",
    },
    whatWasSpentAndMadeSo:
      "Ausgaben und Gewinn bisher zählen nur die Chargen mit erfassten Kosten.",
    batchesAreLeftOutOfThe: {
      one: "1 Charge fehlt bei Kosten und Gewinn, weil niemand weiß, was sie gekostet hat. Ihre Einnahmen zählen trotzdem.",
      other:
        "{count} Chargen fehlen bei Kosten und Gewinn, weil niemand weiß, was sie gekostet haben. Ihre Einnahmen zählen trotzdem.",
    },
    noBatchesHaveBeenStartedThis:
      "Dieses Jahr wurde noch keine Charge gestartet.",
    noBatchesWereStartedLastYear: "Letztes Jahr wurde keine Charge gestartet.",
    nothingHasACostOrA: "Es sind noch keine Kosten oder Verkäufe erfasst.",
    ofTheseTakingsIsFromPlants:
      "{unbatched} dieser Einnahmen stammen von Pflanzen, die ohne Angabe der Charge verkauft wurden. Sie zählen zur Pflanze, aber zu keiner Charge.",
    ofTheTakingsForIsFrom:
      "{unbatched} der Einnahmen für {commonName} stammen von Pflanzen, die ohne Angabe der Charge verkauft wurden. Sie zählen zur Pflanze, aber zu keiner Charge.",
    takenFromPlants: "mit Pflanzen eingenommen",
    spentOnWhatWentIntoThem: "dafür ausgegeben",
    spentSoFarOnWhatWent: "bisher dafür ausgegeben",
    whatWasSpentOnWhatWent:
      "Was dafür ausgegeben wurde, ist noch nicht bekannt.",
    whatWasMadeIsntKnownYet: "Der Gewinn ist noch nicht bekannt.",
    moreSpentThanTaken: "mehr ausgegeben als eingenommen",
    moreSpentThanTakenSoFar: "bisher mehr ausgegeben als eingenommen",
    madeSoFar: "bisher Gewinn",
    countingOnlyBatchesWithAKnown: "nur Chargen mit bekannten Kosten",
    wentOnPlantsThatWereLost: "für verlorene Pflanzen ausgegeben",
    whatWentOnPlantsThatWere:
      "Was für verlorene Pflanzen ausgegeben wurde, ist noch nicht bekannt.",
    theCostAndProfitFiguresCouldnt:
      "Kosten und Gewinn konnten gerade nicht geladen werden. Bitte versuche es gleich noch einmal.",
    costWithVat: "Kosten mit MwSt.",
    costBeforeVat: "Kosten vor MwSt.",
    plant: "Pflanze",
    batches: "Chargen",
    sold: "Verkauft",
    takings: "Einnahmen",
    theFiguresThatCount: "die Zahlen, die zählen",
    profit: "Gewinn",
    costForEachPlant: "Kosten pro Pflanze",
    lostPlantsHadCost: "Kosten verlorener Pflanzen",
    cost: "Kosten",
    byYearStarted: "Nach Startjahr",
    takingsByYearStarted: "Einnahmen nach Startjahr",
    yearStarted: "Startjahr",
    bySupplier: "Nach Lieferant",
    takingsBySupplier: "Einnahmen nach Lieferant",
    supplier: "Lieferant",
    exVat: "ohne MwSt. {cost}",
    incVat: "mit MwSt. {cost}",
    whatThePlantsCostAndMade: "Was die Pflanzen gekostet und gebracht haben",
    batchesToCount: "Diese Chargen zählen",
    workingOutTheFigures: "Zahlen werden berechnet…",
    lostPlantsValue: "Wert verlorener Pflanzen",
    goToCostsToFillIn: "Zu „Fehlende Kosten“",
    whatEachPlantCostAndMade: "Was jede Pflanze gekostet und gebracht hat",
    seeTheNumbers: "Zahlen ansehen",
    eachPlant: "Jede Pflanze",
    downloadTheseFiguresCsv: "Diese Zahlen herunterladen (CSV)",
  },
  money: {
    incomeLogged: {
      last12Months: "Erfasste Einnahmen (letzte 12 Monate)",
      taxYear: "Erfasste Einnahmen (dieses Steuerjahr)",
      calendarYear: "Erfasste Einnahmen (dieses Kalenderjahr)",
      allTime: "Erfasste Einnahmen (alle erfassten Monate)",
    },
    spendingLogged: {
      last12Months: "Erfasste Ausgaben (letzte 12 Monate)",
      taxYear: "Erfasste Ausgaben (dieses Steuerjahr)",
      calendarYear: "Erfasste Ausgaben (dieses Kalenderjahr)",
      allTime: "Erfasste Ausgaben (alle erfassten Monate)",
    },
    owedOnBills: {
      one: "So viel schulden wir Lieferanten aus {count} nicht bezahlten Lieferantenrechnung.",
      other:
        "So viel schulden wir Lieferanten aus {count} nicht bezahlten Lieferantenrechnungen.",
    },
    owedOnInvoices: {
      one: "So viel schulden uns Kunden aus {count} nicht bezahlten Kundenrechnung.",
      other:
        "So viel schulden uns Kunden aus {count} nicht bezahlten Kundenrechnungen.",
    },
    last12Months: "Letzte 12 Monate",
    thisTaxYear: "Dieses Steuerjahr",
    thisCalendarYear: "Dieses Kalenderjahr",
    allTime: "Gesamte Zeit",
    allDates: "Alle Daten",
    thisTaxYear6AprTo: "Dieses Steuerjahr (6. Apr. bis 5. Apr.)",
    lastTaxYear6AprTo: "Letztes Steuerjahr (6. Apr. bis 5. Apr.)",
    thisQuarter: "Dieses Quartal",
    lastQuarter: "Letztes Quartal",
    excludingVat: "Ohne MwSt.",
    includingVat: "Mit MwSt.",
    compostPotsAndSundries: "Erde, Töpfe und Kleinmaterial",
    seeds: "Saatgut",
    boughtInPlants: "Zugekaufte Pflanzen",
    inTheLast12Months: "In den letzten 12 Monaten",
    inThisTaxYear: "In diesem Steuerjahr",
    inThisCalendarYear: "In diesem Kalenderjahr",
    acrossAllRecordedMonths: "Über alle erfassten Monate",
    tradeInvoicesAndSupplierInvoicesExclude:
      "Kundenrechnungen und Lieferantenrechnungen sind ohne MwSt. Kasseneinnahmen bleiben wie eingegeben, weil ihr MwSt.-Anteil nicht bekannt ist. Summen mit Kasseneinnahmen können also noch MwSt. enthalten.",
    tradeInvoicesAndSupplierInvoicesInclude:
      "Kundenrechnungen und Lieferantenrechnungen sind mit MwSt. Kasseneinnahmen stehen da wie eingegeben.",
    theNurseryIsntRegisteredForVat:
      "Die Gärtnerei ist nicht für die MwSt. registriert. Die Zahlen unten enthalten deshalb die auf Lieferantenrechnungen gezahlte MwSt., weil sie nicht erstattet wird.",
    youAreComparingSupplierInvoicesBefore:
      "Du vergleichst Lieferantenrechnungen ohne MwSt. Wechsle zu „Mit MwSt.“, um die vollen Kosten zu sehen.",
    moneyFiguresCouldntBeLoadedJust:
      "Die Finanzzahlen konnten gerade nicht geladen werden. Bitte versuche es gleich noch einmal.",
    takingsSaved: "{amount} für {day} gespeichert.",
    takingsAreAlreadyEnteredForThat:
      "Für diesen Tag sind schon Einnahmen eingetragen. Storniere sie zuerst, wenn du sie neu eingeben musst.",
    pleaseCheckTheDateAndAmount: "Bitte prüfe Datum und Betrag.",
    day: "Tag",
    taken: "Eingenommen",
    notes: "Notizen",
    month: "Monat",
    income: "Einnahmen",
    spending: "Ausgaben",
    difference: "Differenz",
    runningTotal: "Laufende Summe",
    voidTheTakingsFor: "Einnahmen vom {takenOn} stornieren?",
    thoseTakingsCouldntBeVoidedJust:
      "Diese Einnahmen konnten gerade nicht storniert werden. Bitte versuche es noch einmal.",
    voidTheTakingsFor2: "Einnahmen vom {takenOn} stornieren",
    void: "Stornieren",
    money: "Finanzen",
    moneyFigures: "Finanzzahlen",
    salesAndSpendingUseTheDates:
      "Verkäufe und Ausgaben richten sich nach dem Datum auf Kundenrechnungen, Lieferantenrechnungen, Gutschriften und Kasseneinträgen. Bezahlt wird manchmal an einem anderen Tag.",
    addADaysTakings: "Tageseinnahmen eintragen",
    date: "Datum",
    amountTaken: "Eingenommener Betrag (£)",
    saveTakings: "Einnahmen speichern",
    ukVatRegistrationThreshold: "Britische MwSt.-Registrierungsgrenze",
    loggedSalesOverTheLast12:
      "Die erfassten Verkäufe der letzten 12 Monate liegen über £90,000",
    loggedSalesOverTheLast122:
      "Die erfassten Verkäufe der letzten 12 Monate liegen nahe an £90,000",
    keepAnEyeOnThe90: "Behalte die britische MwSt.-Grenze von £90,000 im Blick",
    salesLoggedInHortiplannerOverThe:
      "Die in Hortiplanner erfassten Verkäufe der letzten 12 Monate ergeben {rolling12Income}. Gezählt wird nur, was hier eingetragen ist, nicht Bargeld oder andere Einnahmen, die du woanders führst. Vergleiche deinen gesamten Umsatz mit der britischen MwSt.-Registrierungsgrenze von £90,000 und frage bei Bedarf dein Steuerbüro.",
    fromApril2027SoleTradersWith:
      "Ab April 2027 müssen Einzelunternehmer mit anrechenbaren Einnahmen über £30,000 auch Making Tax Digital for Income Tax nutzen. Bewahre Steuer- und MwSt.-Unterlagen mindestens 6 Jahre auf.",
    govUkRegisterForVat: "GOV.UK: Für die MwSt. registrieren (auf Englisch)",
    govUkMakingTaxDigital: "GOV.UK: Making Tax Digital (auf Englisch)",
    ledgerViewOptions: "Ansicht der Monatsübersicht",
    monthsToShow: "Gezeigte Monate",
    vatOnFigures: "MwSt. in den Zahlen",
    balancesNotPaidYetIncludeVat:
      "{vatRegistered} Noch nicht bezahlte Beträge sind mit MwSt. und über alle Daten gerechnet.",
    weOweSuppliersThis: "So viel schulden wir Lieferanten.",
    seeWhoWeOwe: "Zeigen, wem wir etwas schulden",
    youDontOweSuppliersAnything: "Du schuldest Lieferanten nichts.",
    customersOweUsThis: "So viel schulden uns Kunden.",
    seeWhoOwesUs: "Zeigen, wer uns etwas schuldet",
    customersDontOweYouAnything: "Kunden schulden dir nichts.",
    ofItemsMarkedAsNotFor:
      "{notForNurseryLeftOutNet} für Artikel, die als nicht für die Gärtnerei markiert sind, zählen nicht zu den Ausgaben. In den Gärtnereidaten kannst du sie mitzählen lassen.",
    whereTheMoneyWent: "Wofür das Geld ausgegeben wurde",
    spendingCategories: "Ausgabenarten",
    howSpendingInThisPeriodWas:
      "Wie sich die Ausgaben in diesem Zeitraum auf die Einkäufe verteilen.",
    spendingByWhatWasBought: "Ausgaben nach Einkaufsart",
    monthlyLedger: "Monatsübersicht",
    income2: "Einnahmen: {income}",
    spending2: "Ausgaben: {spending}",
    difference2: "Differenz: {difference}",
    runningTotal2: "Laufende Summe: {runningNet}",
    showRecent6Months: "Letzte 6 Monate zeigen",
    showAllMonths: "Alle Monate zeigen",
    recentTakings: "Letzte Einnahmen",
    takings: "Einnahmen",
    noTakingsHaveBeenEnteredYet: "Es sind noch keine Einnahmen eingetragen.",
    exportForYourAccountant: "Export für dein Steuerbüro",
    accountantExport: "Export fürs Steuerbüro",
    datesToExport: "Zeitraum für den Export",
    downloadForTheAccountantCsv: "Für das Steuerbüro herunterladen (CSV)",
  },
  losses: {
    uncountedTrays: {
      one: "{plants} + {count} ungezählte Schale",
      other: "{plants} + {count} ungezählte Schalen",
    },
    uncountedTrays2: {
      one: "{count} ungezählte Schale",
      other: "{count} ungezählte Schalen",
    },
  },
  costsToFillIn: {
    theListOfBatchesCouldntBe:
      "Die Liste der Chargen konnte gerade nicht geladen werden. Bitte versuche es in einer Minute noch einmal.",
    theBatchesWillShowWhenTheres:
      "Die Chargen erscheinen, sobald du wieder Empfang hast.",
    someoneElseHasAlreadyAnsweredFor:
      "Für Charge {traceabilityCode} hat schon jemand anderes geantwortet. Deine Eingabe wurde deshalb nicht gespeichert und die Charge steht nicht mehr in dieser Liste.",
    theAnswerForBatchCouldntBe:
      "Die Antwort für Charge {traceabilityCode} konnte nicht gespeichert werden. Bitte versuche es in einer Minute noch einmal.",
    batchIsSavedAsCostingNothing:
      "Für Charge {traceabilityCode} ist gespeichert, dass sie nichts gekostet hat.",
    theCostOfBatchIsSaved:
      "Die Kosten von Charge {traceabilityCode} sind gespeichert.",
    sayThatNobodyKnowsWhatThis:
      "Angeben, dass niemand weiß, was diese Charge gekostet hat? Sie wird dann bei Kosten und Gewinn weggelassen. Da sie jetzt in keiner Schale ist, lässt sich das danach nicht mehr ändern.",
    youveSaidNobodyKnowsWhatBatch:
      "Du hast angegeben, dass niemand weiß, was Charge {traceabilityCode} gekostet hat.",
    sayThatNobodyKnowsWhatAny: {
      one: "Angeben, dass niemand weiß, was diese Charge gekostet hat? Sie fehlt dann bei Kosten und Gewinn. Ist sie noch in einer Schale, kannst du die Kosten später dort eintragen.",
      other:
        "Angeben, dass niemand weiß, was diese {count} Chargen gekostet haben? Sie fehlen dann bei Kosten und Gewinn. Für jede, die noch in einer Schale ist, kannst du die Kosten später dort eintragen.",
    },
    thoseAnswersCouldntBeSavedPlease:
      "Diese Antworten konnten nicht gespeichert werden. Bitte versuche es in einer Minute noch einmal.",
    nothingWasChangedBecauseSomeoneHad:
      "Es wurde nichts geändert, weil für jede schon jemand geantwortet hatte.",
    youveSaidNobodyKnowsWhatThose: {
      one: "Du hast angegeben, dass niemand weiß, was diese Charge gekostet hat.",
      other:
        "Du hast angegeben, dass niemand weiß, was diese {count} Chargen gekostet haben.",
    },
    backToFigures: "Zurück zu den Zahlen",
    costsToFillIn: "Fehlende Kosten",
    everyBatchHasACostOr:
      "Jede Charge hat Kosten, oder du hast angegeben, dass sie nicht bekannt sind.",
    theseBatchesHaveNoCostYet:
      "Diese Chargen haben noch keine Kosten. Gib für jede ein, was Saatgut oder Pflanzen mit MwSt. gekostet haben, oder dass es nichts gekostet hat, oder dass du es nicht weißt. Bei einer Aussaat bestätigst du mit „nichts gekostet“ oder „weiß nicht“ auch, dass es eigenes oder übriges Saatgut ohne Lieferantenrechnung war. Eine Charge mit unbekannten Kosten fehlt bei Kosten und Gewinn.",
    batchesHaveNoCostYet: {
      one: "1 Charge hat noch keine Kosten.",
      other: "{count} Chargen haben noch keine Kosten.",
    },
    saveTheCost: "Kosten speichern",
    sayWhereItCameFrom: "Herkunft angeben",
    itCostNothing: "Es hat nichts gekostet",
    iDontKnow: "Weiß ich nicht",
    iDontKnowWhatAnyOf: "Ich kenne die Kosten bei keiner davon",
  },
  seasonalCashChart: {
    backToZeroOrAbove: "Wieder bei null oder darüber: {month}",
    lowestPoint: "Tiefster Stand: {runningNet}",
    incomeAndSpending: "Einnahmen und Ausgaben",
    incomeAndSpending2: "Einnahmen und Ausgaben",
    chartLegend: "Legende",
    income: "Einnahmen",
    spending: "Ausgaben",
    runningTotal: "Laufende Summe",
    noIncomeOrSpendingHasBeen:
      "Es sind noch keine Einnahmen oder Ausgaben erfasst. Trage Tageseinnahmen oder eine Lieferantenrechnung ein, um Verkäufe und Ausgaben hier zu sehen.",
    nothingWasRecordedInThisPeriod:
      "In diesem Zeitraum ist noch nichts erfasst. Wähle „Gesamte Zeit“, um frühere Monate zu sehen.",
    incomeAndSpendingByMonth: "Einnahmen und Ausgaben nach Monat",
    incomeSpendingRunningTotal:
      "{month}: Einnahmen {income}, Ausgaben {spending}, laufende Summe {runningNet}",
    lowestPoint2: "Tiefster Stand",
    backToZeroOrAbove2: "Wieder bei null oder darüber",
    previousMonth: "Vorheriger Monat",
    nextMonth: "Nächster Monat",
    monthDifference: "Differenz im Monat",
  },
  figures: {
    about: "etwa {percent}",
    plant: "Pflanze",
    started: "Gestartet",
    germination: "Keimung",
    survival: "Überleben",
    lost: "Verlust",
    counted: "Gezählt +/−",
    sold: "Verkauft",
    growingNow: "Wächst jetzt",
    survivalBySupplier: "Überleben nach Lieferant",
    supplier: "Lieferant",
    survivalByPlace: "Überleben nach Standort",
    place: "Standort",
    arrived: "Eingetroffen",
    lostThere: "Dort verloren",
    survivalByPlace2: "Überleben nach Standort",
    survivalByMonthStarted: "Überleben nach Startmonat",
    month: "Monat",
    growingFiguresCouldntBeLoadedJust:
      "Die Kulturzahlen konnten gerade nicht geladen werden. Bitte versuche es gleich noch einmal.",
    figures: "Zahlen",
    howThePlantsAreGrowing: "Wie die Pflanzen wachsen",
    workingOutTheGrowingFigures: "Kulturzahlen werden berechnet…",
    thereAreNoGrowingFiguresYet:
      "Es gibt noch keine Kulturzahlen. Sobald du Chargen startest und Keimung, Verluste und Verkäufe erfasst, zeigt diese Seite, was jede Pflanze gekostet und gebracht hat und wie gut sie überlebt hat.",
    startABatch: "Charge anlegen",
    germinationAndSurvivalForEachPlant: "Keimung und Überleben jeder Pflanze",
    lossesByReason: "Verluste nach Grund",
    plantsLostByReason: "Verlorene Pflanzen nach Grund",
    seeTheNumbers: "Zahlen ansehen",
    eachPlant: "Jede Pflanze",
    stockCountAdjustments: "Korrekturen aus Bestandszählungen",
  },
  traceCost: {
    whatThisBatchCostCouldntBe:
      "Was diese Charge gekostet hat, konnte gerade nicht geladen werden.",
    whatThisBatchCostWillShow:
      "Was diese Charge gekostet hat, erscheint, sobald du wieder Empfang hast.",
    whatItCostAndTook: "Kosten und Einnahmen",
    showWhatItCost: "Kosten und Einnahmen anzeigen",
    hideWhatItCost: "Kosten und Einnahmen ausblenden",
    nothingHasBeenSpentOnThis:
      "Für diese Charge wurde bisher nichts ausgegeben.",
  },
  batchCosting: {
    theCostsCouldntBeFetchedJust:
      "Die Kosten konnten gerade nicht geladen werden.",
    costsAndTakingsWillShowWhen:
      "Kosten und Einnahmen erscheinen, sobald du wieder Empfang hast.",
    someoneChangedThatCostInThe:
      "Jemand hat diese Kosten inzwischen geändert. So steht es jetzt.",
    thatCostCouldntBeSavedPlease:
      "Diese Kosten konnten nicht gespeichert werden. Bitte prüfe sie und versuche es noch einmal.",
    saved: "Gespeichert.",
    theCostIsChanged: "Die Kosten sind geändert.",
    theCostIsAdded: "Die Kosten sind hinzugefügt.",
    theCostIsSaved: "Die Kosten sind gespeichert.",
    theVatIsSaved: "Die MwSt. ist gespeichert.",
    removeForItStaysInThe:
      "{amountPaid} für {note} entfernen? Der Eintrag bleibt in der Liste der früheren Antworten.",
    theCostIsRemoved: "Die Kosten sind entfernt.",
    changeTheCost: "Kosten ändern",
    changeTheVat: "MwSt. ändern",
    costsAndTakings: "Kosten und Erlöse",
    batch: "Charge {traceabilityCode}",
    whatItCost: "Was sie gekostet hat",
    addWhatItCost: "Kosten nachtragen",
    iDontKnowWhatItCost: "Ich weiß nicht, was es gekostet hat",
    whatBatchCost: "Kosten von Charge {traceabilityCode}",
    what: "Was",
    theFiguresThatCount: ", die Zahlen, die zählen",
    withVat: "Mit MwSt.{theFiguresThatCount}",
    beforeVat: "Ohne MwSt.",
    beforeVat2: "Ohne MwSt.{theFiguresThatCount}",
    withVat2: "Mit MwSt.",
    notKnown: "Unbekannt",
    noAnswerYet: "Noch keine Antwort",
    goToSupplierInvoices: "Zu den Lieferantenrechnungen",
    potsAndCompost: "Töpfe und Erde",
    notCounted: "Nicht gezählt",
    goToPotSizes: "Zu den Topfgrößen",
    altogether: "Insgesamt",
    addAnotherCost: "Weitere Kosten hinzufügen",
    howMuchVatWasInThis: "Wie viel MwSt. war in diesen Kosten?",
    theStandardRate: "Der Normalsatz, {standardRate}%",
    theReducedRate: "Der ermäßigte Satz, {reducedRate}%",
    noneASellerWhoIsntRegistered:
      "Keine. Wer nicht für die MwSt. registriert ist, berechnet auch keine.",
    isThePriceWithTheVat: "Ist {amountPaid} der Preis mit MwSt.?",
    yesItsWhatWasPaid: "Ja, das wurde bezahlt.",
    noItsThePriceBeforeVat: "Nein, das ist der Preis ohne MwSt.",
    saveTheVat: "MwSt. speichern",
    changeThisCost: "Diese Kosten ändern",
    whatWasIt: "Was war es?",
    whatDidItCostWithVat: "Was hat es mit MwSt. gekostet? (£)",
    theyCostNothingBecauseTheyWere:
      "Sie haben nichts gekostet, sie waren ein Geschenk.",
    itCostNothingBecauseItWas:
      "Es hat nichts gekostet, es war eigenes Saatgut oder ein Geschenk.",
    addThisCost: "Diese Kosten hinzufügen",
    saveTheCost: "Kosten speichern",
    whatEachPlantHasCost: "Was jede Pflanze gekostet hat",
    whatItHasTaken: "Was sie eingebracht hat",
    earlierAnswers: "Frühere Antworten",
  },
  addCost: {
    theCostIsKeptOnThis:
      "Die Kosten sind auf diesem Gerät gespeichert und werden gesendet, sobald du wieder Empfang hast.",
    whatDidItCost: "Was hat es gekostet?",
    putInWhatWasPaidFor:
      "Gib ein, was für alle zusammen bezahlt wurde, mit MwSt., nicht den Preis für eine einzelne.",
    putInWhatWasPaidFor2:
      "Gib ein, was für das Saatgut dieser Charge bezahlt wurde, mit MwSt., so wie es auf der Tüte oder dem Beleg steht. Wurde nur ein Teil einer Tüte ausgesät, gib ungefähr diesen Teil des Preises ein.",
    saveTheCost: "Kosten speichern",
  },
} as const;
