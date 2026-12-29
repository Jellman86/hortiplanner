export const money = {
  costs: {
    whatItCost: {
      seed: "Coût des graines",
      plants: "Coût des plantes",
      cuttings: "Coût des boutures",
    },
    noVatEither: {
      seed: "Cette plante est sans TVA, les graines sont donc considérées comme sans TVA aussi.",
      plants:
        "Cette plante est sans TVA, les plantes achetées sont donc considérées comme sans TVA aussi.",
      cuttings:
        "Cette plante est sans TVA, les boutures sont donc considérées comme sans TVA aussi.",
      cost: "Cette plante est sans TVA, le coût est donc considéré comme sans TVA aussi.",
    },
    addedCostOf: {
      seed: "{name} a ajouté le coût des graines le {day}.",
      plants: "{name} a ajouté le coût des plantes le {day}.",
      cuttings: "{name} a ajouté le coût des boutures le {day}.",
      cost: "{name} a ajouté ceci le {day}.",
    },
    saidItCostNothing: {
      seed: "{name} a indiqué le {day} que les graines n'ont rien coûté.",
      plants: "{name} a indiqué le {day} que les plantes n'ont rien coûté.",
      cuttings: "{name} a indiqué le {day} que les boutures n'ont rien coûté.",
    },
    nobodyKnows: {
      seed: "Vous avez indiqué que personne ne sait combien ont coûté les graines, ce lot n'a donc pas de total.",
      plants:
        "Vous avez indiqué que personne ne sait combien ont coûté les plantes, ce lot n'a donc pas de total.",
      cuttings:
        "Vous avez indiqué que personne ne sait combien ont coûté les boutures, ce lot n'a donc pas de total.",
    },
    fromSupplierInvoice: {
      seed: "Les graines viennent de la facture de {supplier} du {day}, qui donne le coût et sa TVA.",
      plants:
        "Les plantes viennent de la facture de {supplier} du {day}, qui donne le coût et sa TVA.",
      cuttings:
        "Les boutures viennent de la facture de {supplier} du {day}, qui donne le coût et sa TVA.",
    },
    nobodyHasSaid: {
      seed: "Personne n'a indiqué ce que les graines de ce lot ont coûté, on ne peut donc pas calculer le coût du lot.",
      plants:
        "Personne n'a indiqué ce que les plantes de ce lot ont coûté, on ne peut donc pas calculer le coût du lot.",
      cuttings:
        "Personne n'a indiqué ce que les boutures de ce lot ont coûté, on ne peut donc pas calculer le coût du lot.",
    },
    rowNames: {
      seed: "Graines",
      plants: "Plantes",
      cuttings: "Boutures",
    },
    nobodyHasSaidYet: {
      seed: "Personne n'a encore indiqué ce que les graines ont coûté, il n'y a donc pas de total. Vous pouvez l'ajouter dans Coûts à compléter, sous Chiffres.",
      plants:
        "Personne n'a encore indiqué ce que les plantes ont coûté, il n'y a donc pas de total. Vous pouvez l'ajouter dans Coûts à compléter, sous Chiffres.",
      cuttings:
        "Personne n'a encore indiqué ce que les boutures ont coûté, il n'y a donc pas de total. Vous pouvez l'ajouter dans Coûts à compléter, sous Chiffres.",
    },
    saidNobodyKnows: {
      seed: "Vous avez indiqué que personne ne sait combien ont coûté les graines.",
      plants:
        "Vous avez indiqué que personne ne sait combien ont coûté les plantes.",
      cuttings:
        "Vous avez indiqué que personne ne sait combien ont coûté les boutures.",
    },
    whatCostWithVat: {
      seed: "Coût des graines, TVA comprise (£)",
      plants: "Coût des plantes, TVA comprise (£)",
      cuttings: "Coût des boutures, TVA comprise (£)",
    },
    whatWentIn: {
      seed: "Les coûts sont ce qui a été mis dans les plantes : les graines, les pots, le terreau et tout ce qui est ajouté ici. Les recettes sont le prix de vente des plantes. Les salaires, le chauffage et le loyer ne sont pas comptés.",
      plants:
        "Les coûts sont ce qui a été mis dans les plantes : l'achat des plantes, les pots, le terreau et tout ce qui est ajouté ici. Les recettes sont le prix de vente des plantes. Les salaires, le chauffage et le loyer ne sont pas comptés.",
      cuttings:
        "Les coûts sont ce qui a été mis dans les plantes : les boutures, les pots, le terreau et tout ce qui est ajouté ici. Les recettes sont le prix de vente des plantes. Les salaires, le chauffage et le loyer ne sont pas comptés.",
    },
    whatDidItCost: {
      seed: "Combien ont coûté ces graines ? (£)",
      plants: "Combien ont coûté ces plantes en tout ? (£)",
      cuttings: "Combien ont coûté ces boutures ? (£)",
    },
    batchCost: {
      seed: "Coût des graines du lot {code}",
      plants: "Coût des plantes du lot {code}",
      cuttings: "Coût des boutures du lot {code}",
    },
    replaced: {
      replacedAmount: "Remplacé : {amount}, ajouté par {name} le {day}.",
      replacedAmountFor:
        "Remplacé : {amount} pour {note}, ajouté par {name} le {day}.",
      removedAmount: "Supprimé : {amount}, ajouté par {name} le {day}.",
      removedAmountFor:
        "Supprimé : {amount} pour {note}, ajouté par {name} le {day}.",
      saidNothing:
        "Remplacé : {name} a indiqué le {day} que cela n'a rien coûté.",
      saidNotKnown:
        "Remplacé : {name} a indiqué le {day} que personne ne connaît le coût.",
      removedCost: "Remplacé : {name} a supprimé le coût le {day}.",
    },
    pots: {
      oneSize: {
        one: "Cela fait {count} plante en {size} à {withVat} TTC, soit {beforeVat} HT.",
        other:
          "Cela fait {count} plantes en {size} à {withVat} TTC chacune, soit {beforeVat} HT.",
      },
      size: {
        one: "{count} plante a été mise en {size} à {withVat} TTC, soit {beforeVat} HT.",
        other:
          "{count} plantes ont été mises en {size} à {withVat} TTC chacune, soit {beforeVat} HT.",
      },
      oneSizeAbout: {
        one: "Cela fait {count} plante en {size} à {withVat} TTC, soit environ {beforeVat} HT.",
        other:
          "Cela fait {count} plantes en {size} à {withVat} TTC chacune, soit environ {beforeVat} HT.",
      },
      sizeAbout: {
        one: "{count} plante a été mise en {size} à {withVat} TTC, soit environ {beforeVat} HT.",
        other:
          "{count} plantes ont été mises en {size} à {withVat} TTC chacune, soit environ {beforeVat} HT.",
      },
    },
    altogether: {
      same: "En tout, il a coûté {withVat}, le même montant TTC et HT.",
      withVatFirst: "En tout, il a coûté {withVat} TTC, soit {beforeVat} HT.",
      beforeVatFirst: "En tout, il a coûté {beforeVat} HT, soit {withVat} TTC.",
    },
    allLost: {
      same: "Toutes les plantes de ce lot ont été perdues, et tout leur coût avec elles : {withVat}, le même montant TTC et HT.",
      withVatFirst:
        "Toutes les plantes de ce lot ont été perdues, et tout leur coût avec elles : {withVat} TTC, soit {beforeVat} HT.",
      beforeVatFirst:
        "Toutes les plantes de ce lot ont été perdues, et tout leur coût avec elles : {beforeVat} HT, soit {withVat} TTC.",
    },
    eachPlant: {
      same: {
        one: "{count} plante pousse encore ou a été vendue, elle a donc coûté environ {withVat}, le même montant TTC et HT.",
        other:
          "{count} plantes poussent encore ou ont été vendues, chacune a donc coûté environ {withVat}, le même montant TTC et HT.",
      },
      withVatFirst: {
        one: "{count} plante pousse encore ou a été vendue, elle a donc coûté environ {withVat} TTC, soit environ {beforeVat} HT.",
        other:
          "{count} plantes poussent encore ou ont été vendues, chacune a donc coûté environ {withVat} TTC, soit environ {beforeVat} HT.",
      },
      beforeVatFirst: {
        one: "{count} plante pousse encore ou a été vendue, elle a donc coûté environ {beforeVat} HT, soit environ {withVat} TTC.",
        other:
          "{count} plantes poussent encore ou ont été vendues, chacune a donc coûté environ {beforeVat} HT, soit environ {withVat} TTC.",
      },
    },
    lost: {
      same: {
        one: "{count} a été perdue. Elle avait coûté environ {withVat}, le même montant TTC et HT.",
        other:
          "{count} ont été perdues. Ensemble, elles avaient coûté environ {withVat}, le même montant TTC et HT.",
      },
      withVatFirst: {
        one: "{count} a été perdue. Elle avait coûté environ {withVat} TTC, soit environ {beforeVat} HT.",
        other:
          "{count} ont été perdues. Ensemble, elles avaient coûté environ {withVat} TTC, soit environ {beforeVat} HT.",
      },
      beforeVatFirst: {
        one: "{count} a été perdue. Elle avait coûté environ {beforeVat} HT, soit environ {withVat} TTC.",
        other:
          "{count} ont été perdues. Ensemble, elles avaient coûté environ {beforeVat} HT, soit environ {withVat} TTC.",
      },
    },
    takings: {
      invoiced: {
        one: "{count} a été vendue sur facture pour {amount}.",
        other: "{count} ont été vendues sur facture pour {amount}.",
      },
      fromTrays: {
        one: "{count} a été vendue depuis la plaque pour {amount}.",
        other: "{count} ont été vendues depuis la plaque pour {amount}.",
      },
      invoicedBeforeVat: {
        one: "{count} a été vendue sur facture pour {amount} HT.",
        other: "{count} ont été vendues sur facture pour {amount} HT.",
      },
      fromTraysBeforeVat: {
        one: "{count} a été vendue depuis la plaque pour {amount} HT.",
        other: "{count} ont été vendues depuis la plaque pour {amount} HT.",
      },
      noPrice: {
        one: "{count} a été vendue depuis la plaque sans prix enregistré, elle n'est donc pas dans les recettes.",
        other:
          "{count} ont été vendues depuis la plaque sans prix enregistré, elles ne sont donc pas dans les recettes.",
      },
      moreWithNoPrice: {
        one: "{count} de plus a été vendue depuis la plaque sans prix enregistré, elle n'est donc pas dans les recettes.",
        other:
          "{count} de plus ont été vendues depuis la plaque sans prix enregistré, elles ne sont donc pas dans les recettes.",
      },
    },
    soFar: {
      finishedCostNothing:
        "Ce lot est terminé. Il a rapporté {taken} et n'a rien coûté, soit un bénéfice de {made}.",
      takenOnly: {
        alone:
          "Il a rapporté {taken} et n'a rien coûté, soit un bénéfice de {made} jusqu'ici.",
        stillToSell: {
          one: "Il a rapporté {taken} et n'a rien coûté, soit un bénéfice de {made} jusqu'ici, avec {count} plante encore à vendre.",
          other:
            "Il a rapporté {taken} et n'a rien coûté, soit un bénéfice de {made} jusqu'ici, avec {count} plantes encore à vendre.",
        },
      },
      beforeVat: {
        finishedMade:
          "Ce lot est terminé. Il a rapporté {taken} et coûté {cost}, les deux HT, soit un bénéfice de {made}.",
        finishedLost:
          "Ce lot est terminé. Il a rapporté {taken} et coûté {cost}, les deux HT, soit une perte de {lost}.",
        finishedEven:
          "Ce lot est terminé. Il a rapporté {taken} et coûté {cost}, les deux HT, il est donc à l'équilibre.",
        costOnly: {
          alone: "Il a coûté {cost} HT jusqu'ici.",
          stillToSell: {
            one: "Il a coûté {cost} HT jusqu'ici, avec {count} plante encore à vendre.",
            other:
              "Il a coûté {cost} HT jusqu'ici, avec {count} plantes encore à vendre.",
          },
        },
        made: {
          alone:
            "Il a rapporté {taken} et coûté {cost}, les deux HT, soit un bénéfice de {made} jusqu'ici.",
          stillToSell: {
            one: "Il a rapporté {taken} et coûté {cost}, les deux HT, soit un bénéfice de {made} jusqu'ici, avec {count} plante encore à vendre.",
            other:
              "Il a rapporté {taken} et coûté {cost}, les deux HT, soit un bénéfice de {made} jusqu'ici, avec {count} plantes encore à vendre.",
          },
        },
        notYet: {
          alone:
            "Jusqu'ici, il a coûté {cost} et rapporté {taken}, les deux HT.",
          stillToSell: {
            one: "Jusqu'ici, il a coûté {cost} et rapporté {taken}, les deux HT, avec {count} plante encore à vendre.",
            other:
              "Jusqu'ici, il a coûté {cost} et rapporté {taken}, les deux HT, avec {count} plantes encore à vendre.",
          },
        },
      },
      withVat: {
        finishedMade:
          "Ce lot est terminé. Il a rapporté {taken} et coûté {cost} TTC, soit un bénéfice de {made}.",
        finishedLost:
          "Ce lot est terminé. Il a rapporté {taken} et coûté {cost} TTC, soit une perte de {lost}.",
        finishedEven:
          "Ce lot est terminé. Il a rapporté {taken} et coûté {cost} TTC, il est donc à l'équilibre.",
        costOnly: {
          alone: "Il a coûté {cost} TTC jusqu'ici.",
          stillToSell: {
            one: "Il a coûté {cost} TTC jusqu'ici, avec {count} plante encore à vendre.",
            other:
              "Il a coûté {cost} TTC jusqu'ici, avec {count} plantes encore à vendre.",
          },
        },
        made: {
          alone:
            "Il a rapporté {taken} et coûté {cost} TTC, soit un bénéfice de {made} jusqu'ici.",
          stillToSell: {
            one: "Il a rapporté {taken} et coûté {cost} TTC, soit un bénéfice de {made} jusqu'ici, avec {count} plante encore à vendre.",
            other:
              "Il a rapporté {taken} et coûté {cost} TTC, soit un bénéfice de {made} jusqu'ici, avec {count} plantes encore à vendre.",
          },
        },
        notYet: {
          alone: "Jusqu'ici, il a coûté {cost} TTC et rapporté {taken}.",
          stillToSell: {
            one: "Jusqu'ici, il a coûté {cost} TTC et rapporté {taken}, avec {count} plante encore à vendre.",
            other:
              "Jusqu'ici, il a coûté {cost} TTC et rapporté {taken}, avec {count} plantes encore à vendre.",
          },
        },
      },
    },
    about: "environ {money}",
    pleasePutTheCostInAs:
      "Saisissez le coût en livres et pence, par exemple 2.99.",
    nobodyHasSaidHowMuchOf:
      "Personne n'a indiqué la part de TVA, le montant est donc considéré comme comprenant la TVA à {rate}.",
    youSaidThereWasNoVat:
      "Vous avez indiqué qu'il n'y avait pas de TVA, les deux chiffres sont donc identiques.",
    youSaidItIncludedVatAt:
      "Vous avez indiqué que la TVA à {rate} était comprise.",
    youSaidWasThePriceBefore:
      "Vous avez indiqué que {amountPaid} était le prix HT, et la TVA à {rate} a été ajoutée.",
    theseWereCuttingsTakenHereSo:
      "Ces boutures ont été prélevées ici, leur achat n'a donc rien coûté.",
    someOfTheSeedIsStill:
      "{from} Il reste des graines dans la réserve de graines, ceci est donc la part du coût de ce lot.",
    otherBatchesWereStartedFromThe:
      "{from} D'autres lots viennent de la même facture fournisseur et il reste des graines dans la réserve de graines, le coût est donc partagé entre eux.",
    otherBatchesWereStartedFromThe2:
      "{from} D'autres lots viennent de la même facture fournisseur et il reste des graines dans la réserve de graines, ceci est donc la part du coût de ce lot.",
    otherBatchesWereStartedFromThe3:
      "{from} D'autres lots viennent de la même facture fournisseur, le coût est donc partagé à parts égales, car l'un d'eux a été semé sans comptage.",
    otherBatchesWereStartedFromThe4:
      "{from} D'autres lots viennent de la même facture fournisseur, ceci est donc la part du coût de ce lot, selon le nombre de plantes de départ de chacun.",
    theSupplierInvoiceNowGivesThis:
      "La facture fournisseur donne maintenant le coût de ce lot, la réponse du {addedAt} disant qu'il n'a rien coûté n'est donc plus comptée.",
    theSupplierInvoiceNowGivesThis2:
      "La facture fournisseur donne maintenant le coût de ce lot, les {amountPaid} saisis le {addedAt} ne sont donc plus comptés.",
    withNoVat: "{paid} sans TVA",
    includingVatAt: "{paid} TVA à {rate} comprise",
    beforeVatAt: "{paid} hors TVA à {rate}",
    somethingElse: "Autre chose : {note}",
    theNurseryIsRegisteredForVat:
      "La pépinière est assujettie à la TVA, elle peut donc récupérer la TVA sur ses achats. Ce sont les chiffres HT qui comptent, les chiffres TTC servent à comparer.",
    theNurseryIsntRegisteredForVat:
      "La pépinière n'est pas assujettie à la TVA, elle ne peut donc pas récupérer la TVA sur ses achats. Ce sont les chiffres TTC qui comptent, les chiffres HT servent à comparer.",
    thatMakesItWithVatAnd: "Cela fait {withVat} TTC et {beforeVat} HT.",
    batch: "{commonName}, lot {traceabilityCode}",
    itIsntInATrayNow: "Il n'est plus dans aucune plaque.",
    itsInTrays: {
      one: "Il est dans la plaque {trays}.",
      other: "Il est dans les plaques {trays}.",
    },
    itArrivedOnAndIsntIn:
      "Il est arrivé le {day} et n'est plus dans aucune plaque.",
    itArrivedOnAndIsIn: {
      one: "Il est arrivé le {day} et se trouve dans la plaque {trays}.",
      other: "Il est arrivé le {day} et se trouve dans les plaques {trays}.",
    },
    itWasSownOnAndIsnt:
      "Il a été semé le {day} et n'est plus dans aucune plaque.",
    itWasSownOnAndIs: {
      one: "Il a été semé le {day} et se trouve dans la plaque {trays}.",
      other: "Il a été semé le {day} et se trouve dans les plaques {trays}.",
    },
    potsAndCompostForArentCounted: {
      one: "Les pots et le terreau pour {missing} ne sont pas comptés, car aucun coût de rempotage n'est défini pour cette taille.",
      other:
        "Les pots et le terreau pour {missing} ne sont pas comptés, car aucun coût de rempotage n'est défini pour ces tailles.",
    },
    plantsWerePottedWithNoPot: {
      one: "{count} plante a été rempotée sans taille de pot enregistrée, son pot n'est donc pas compté.",
      other:
        "{count} plantes ont été rempotées sans taille de pot enregistrée, leurs pots ne sont donc pas comptés.",
    },
    thesePlantsHaventBeenCountedYet:
      "Ces plantes n'ont pas encore été comptées, le coût ne peut donc pas être réparti entre elles.",
    nothingHasBeenSpentOnThis:
      "Rien n'a été dépensé pour ce lot, ses plantes n'ont donc rien coûté.",
    noneOfThisBatchsPlantsAre:
      "Il ne reste aucune plante de ce lot entre lesquelles répartir le coût.",
    n1FewerWasFoundAtA:
      "Il en manquait 1 lors d'un comptage. Elle n'est pas comptée comme perdue.",
    fewerWereFoundAtAStock:
      "Il en manquait {value} lors d'un comptage. Elles ne sont pas comptées comme perdues.",
    moreWereFoundAtAStock: {
      one: "Un comptage en a trouvé {count} de plus que prévu, elle partage donc aussi le coût.",
      other:
        "Un comptage en a trouvé {count} de plus que prévu, elles partagent donc aussi le coût.",
    },
    nothingFromThisBatchHasBeen: "Rien de ce lot n'a encore été vendu.",
    alreadyCounted: "C'est déjà compté dans le coût de chaque plante.",
  },
  moneyFigures: {
    till: {
      ThisYear:
        "La caisse a encaissé {taken} cette année. Les ventes enregistrées depuis les plaques atteignent {trays} sur la même période.",
      LastYear:
        "La caisse a encaissé {taken} l'an dernier. Les ventes enregistrées depuis les plaques ont atteint {trays} sur la même période.",
      All: "La caisse a encaissé {taken} en tout, et les ventes enregistrées depuis les plaques atteignent {trays}.",
    },
    startedThisYear: "Démarrés cette année",
    startedLastYear: "Démarrés l'an dernier",
    allOfThem: "Toutes",
    notKnownYet: "Pas encore connu",
    withVat: "{pair} TTC",
    beforeVat: "{pair} HT",
    soFar: "{amount} jusqu'ici",
    batchesHaveNoCostYetSo: {
      one: "{count} lot n'a pas encore de coût, les chiffres de sa plante sont donc incomplets.",
      other:
        "{count} lots n'ont pas encore de coût, les chiffres de leurs plantes sont donc incomplets.",
    },
    whatWasSpentAndMadeSo:
      "Les dépenses et le bénéfice jusqu'ici ne comptent que les lots qui ont un coût.",
    batchesAreLeftOutOfThe: {
      one: "{count} lot est exclu des coûts et du bénéfice, car personne ne sait ce qu'il a coûté. Ses recettes sont quand même comptées.",
      other:
        "{count} lots sont exclus des coûts et du bénéfice, car personne ne sait ce qu'ils ont coûté. Leurs recettes sont quand même comptées.",
    },
    noBatchesHaveBeenStartedThis:
      "Aucun lot n'a encore été démarré cette année.",
    noBatchesWereStartedLastYear: "Aucun lot n'a été démarré l'an dernier.",
    nothingHasACostOrA: "Aucun coût ni aucune vente n'est encore enregistré.",
    ofTheseTakingsIsFromPlants:
      "{unbatched} de ces recettes viennent de plantes vendues sans préciser le lot : elles comptent pour la plante, mais pour aucun lot.",
    ofTheTakingsForIsFrom:
      "{unbatched} des recettes de {commonName} viennent de plantes vendues sans préciser le lot : elles comptent pour la plante, mais pour aucun lot.",
    takenFromPlants: "encaissé avec les plantes",
    spentOnWhatWentIntoThem: "dépensé pour les produire",
    spentSoFarOnWhatWent: "dépensé jusqu'ici pour les produire",
    whatWasSpentOnWhatWent:
      "Ce qui a été dépensé pour les produire n'est pas encore connu.",
    whatWasMadeIsntKnownYet: "Le bénéfice n'est pas encore connu.",
    moreSpentThanTaken: "dépensé de plus qu'encaissé",
    moreSpentThanTakenSoFar: "dépensé de plus qu'encaissé jusqu'ici",
    madeSoFar: "de bénéfice jusqu'ici",
    countingOnlyBatchesWithAKnown: "seulement les lots au coût connu",
    wentOnPlantsThatWereLost: "dépensé pour des plantes perdues",
    whatWentOnPlantsThatWere:
      "Ce qui a été dépensé pour des plantes perdues n'est pas encore connu.",
    theCostAndProfitFiguresCouldnt:
      "Les chiffres de coûts et de bénéfice n'ont pas pu être chargés. Veuillez réessayer dans un instant.",
    costWithVat: "Coût TTC",
    costBeforeVat: "Coût hors TVA",
    plant: "Plante",
    batches: "Lots",
    sold: "Vendu",
    takings: "Recettes",
    theFiguresThatCount: "les chiffres qui comptent",
    profit: "Bénéfice",
    costForEachPlant: "Coût par plante",
    lostPlantsHadCost: "Coût des plantes perdues",
    cost: "Coût",
    byYearStarted: "Par année de départ",
    takingsByYearStarted: "Recettes par année de départ",
    yearStarted: "Année de départ",
    bySupplier: "Par fournisseur",
    takingsBySupplier: "Recettes par fournisseur",
    supplier: "Fournisseur",
    exVat: "HT {cost}",
    incVat: "TTC {cost}",
    whatThePlantsCostAndMade: "Ce que les plantes ont coûté et rapporté",
    batchesToCount: "Lots à compter",
    workingOutTheFigures: "Calcul des chiffres…",
    lostPlantsValue: "valeur des plantes perdues",
    goToCostsToFillIn: "Aller à Coûts à compléter",
    whatEachPlantCostAndMade: "Ce que chaque plante a coûté et rapporté",
    seeTheNumbers: "Voir les nombres",
    eachPlant: "Chaque plante",
    downloadTheseFiguresCsv: "Télécharger ces chiffres (CSV)",
  },
  money: {
    incomeLogged: {
      last12Months: "Recettes saisies (12 derniers mois)",
      taxYear: "Recettes saisies (cette année fiscale)",
      calendarYear: "Recettes saisies (cette année civile)",
      allTime: "Recettes saisies (tous les mois saisis)",
    },
    spendingLogged: {
      last12Months: "Dépenses saisies (12 derniers mois)",
      taxYear: "Dépenses saisies (cette année fiscale)",
      calendarYear: "Dépenses saisies (cette année civile)",
      allTime: "Dépenses saisies (tous les mois saisis)",
    },
    owedOnBills: {
      one: "Nous devons cela aux fournisseurs, sur {count} facture fournisseur non payée.",
      other:
        "Nous devons cela aux fournisseurs, sur {count} factures fournisseurs non payées.",
    },
    owedOnInvoices: {
      one: "Les clients nous doivent cela, sur {count} facture client non payée.",
      other:
        "Les clients nous doivent cela, sur {count} factures clients non payées.",
    },
    last12Months: "12 derniers mois",
    thisTaxYear: "Cette année fiscale",
    thisCalendarYear: "Cette année civile",
    allTime: "Depuis le début",
    allDates: "Toutes les dates",
    thisTaxYear6AprTo: "Cette année fiscale (du 6 avr. au 5 avr.)",
    lastTaxYear6AprTo: "L'année fiscale dernière (du 6 avr. au 5 avr.)",
    thisQuarter: "Ce trimestre",
    lastQuarter: "Le trimestre dernier",
    excludingVat: "HT",
    includingVat: "TTC",
    compostPotsAndSundries: "Terreau, pots et petites fournitures",
    seeds: "Graines",
    boughtInPlants: "Plantes achetées",
    inTheLast12Months: "Sur les 12 derniers mois",
    inThisTaxYear: "Sur cette année fiscale",
    inThisCalendarYear: "Sur cette année civile",
    acrossAllRecordedMonths: "Sur tous les mois saisis",
    tradeInvoicesAndSupplierInvoicesExclude:
      "Les factures clients et fournisseurs sont HT. Les recettes de caisse restent comme elles ont été saisies, car leur part de TVA n'est pas connue. Les totaux qui les comprennent peuvent donc contenir de la TVA.",
    tradeInvoicesAndSupplierInvoicesInclude:
      "Les factures clients et fournisseurs sont TTC. Les recettes de caisse sont affichées comme elles ont été saisies.",
    theNurseryIsntRegisteredForVat:
      "La pépinière n'est pas assujettie à la TVA : les chiffres ci-dessous comprennent la TVA payée sur les factures fournisseurs, car elle ne peut pas être récupérée.",
    youAreComparingSupplierInvoicesBefore:
      "Vous comparez les factures fournisseurs HT. Passez à TTC pour voir leur coût complet.",
    moneyFiguresCouldntBeLoadedJust:
      "Les chiffres des finances n'ont pas pu être chargés. Veuillez réessayer dans un instant.",
    takingsSaved: "{amount} enregistrés pour le {day}.",
    takingsAreAlreadyEnteredForThat:
      "Des recettes sont déjà saisies pour ce jour. Annulez-les d'abord si vous devez les ressaisir.",
    pleaseCheckTheDateAndAmount: "Veuillez vérifier la date et le montant.",
    day: "Jour",
    taken: "Encaissé",
    notes: "Notes",
    month: "Mois",
    income: "Recettes",
    spending: "Dépenses",
    difference: "Différence",
    runningTotal: "Total cumulé",
    voidTheTakingsFor:
      "Supprimer du total les recettes du {takenOn} ? Touchez OK pour confirmer.",
    thoseTakingsCouldntBeVoidedJust:
      "Ces recettes n'ont pas pu être annulées. Veuillez réessayer.",
    voidTheTakingsFor2: "Annuler les recettes du {takenOn}",
    void: "Annuler",
    money: "Finances",
    moneyFigures: "chiffres des finances",
    salesAndSpendingUseTheDates:
      "Les ventes et les dépenses suivent les dates des factures clients, des factures fournisseurs, des avoirs et des saisies de caisse. Les dates de paiement peuvent différer.",
    addADaysTakings: "Ajouter les recettes d'un jour",
    date: "Date",
    amountTaken: "Montant encaissé (£)",
    saveTakings: "Enregistrer les recettes",
    ukVatRegistrationThreshold: "Seuil d'assujettissement à la TVA britannique",
    loggedSalesOverTheLast12:
      "Les ventes saisies sur les 12 derniers mois dépassent £90,000",
    loggedSalesOverTheLast122:
      "Les ventes saisies sur les 12 derniers mois approchent de £90,000",
    keepAnEyeOnThe90: "Surveillez le seuil de TVA britannique de £90,000",
    salesLoggedInHortiplannerOverThe:
      "Les ventes saisies dans Hortiplanner sur les 12 derniers mois totalisent {rolling12Income}. Seules les ventes saisies ici sont comptées, pas les espèces ni les autres recettes tenues ailleurs. Comparez le chiffre d'affaires complet de votre entreprise au seuil britannique de £90,000 et parlez-en à votre comptable si besoin.",
    fromApril2027SoleTradersWith:
      "À partir d'avril 2027, les entrepreneurs individuels dont les revenus concernés dépassent £30,000 devront aussi utiliser Making Tax Digital for Income Tax. Conservez les documents fiscaux et de TVA au moins 6 ans.",
    govUkRegisterForVat: "GOV.UK : s'enregistrer à la TVA (en anglais)",
    govUkMakingTaxDigital: "GOV.UK : Making Tax Digital (en anglais)",
    ledgerViewOptions: "Options d'affichage du livre",
    monthsToShow: "Mois à afficher",
    vatOnFigures: "TVA dans les chiffres",
    balancesNotPaidYetIncludeVat:
      "{vatRegistered} Les soldes non payés sont TTC et couvrent toutes les dates.",
    weOweSuppliersThis: "Nous devons cela aux fournisseurs.",
    seeWhoWeOwe: "Voir à qui nous devons",
    youDontOweSuppliersAnything: "Vous ne devez rien aux fournisseurs.",
    customersOweUsThis: "Les clients nous doivent cela.",
    seeWhoOwesUs: "Voir qui nous doit",
    customersDontOweYouAnything: "Les clients ne vous doivent rien.",
    ofItemsMarkedAsNotFor:
      "{notForNurseryLeftOutNet} d'articles marqués comme non destinés à la pépinière ne sont pas comptés dans les dépenses. Vous pouvez les compter dans Coordonnées de la pépinière.",
    whereTheMoneyWent: "Où est passé l'argent",
    spendingCategories: "types de dépenses",
    howSpendingInThisPeriodWas:
      "Comment les dépenses de cette période se répartissent entre vos achats.",
    spendingByWhatWasBought: "Dépenses par type d'achat",
    monthlyLedger: "Livre mensuel",
    income2: "Recettes : {income}",
    spending2: "Dépenses : {spending}",
    difference2: "Différence : {difference}",
    runningTotal2: "Total cumulé : {runningNet}",
    showRecent6Months: "Voir les 6 derniers mois",
    showAllMonths: "Voir tous les mois",
    recentTakings: "Recettes récentes",
    takings: "recettes",
    noTakingsHaveBeenEnteredYet: "Aucune recette n'a encore été saisie.",
    exportForYourAccountant: "Export pour votre comptable",
    accountantExport: "Export comptable",
    datesToExport: "Dates à exporter",
    downloadForTheAccountantCsv: "Télécharger pour le comptable (CSV)",
  },
  losses: {
    uncountedTrays: {
      one: "{plants} + {count} plaque non comptée",
      other: "{plants} + {count} plaques non comptées",
    },
    uncountedTrays2: {
      one: "{count} plaque non comptée",
      other: "{count} plaques non comptées",
    },
  },
  costsToFillIn: {
    theListOfBatchesCouldntBe:
      "La liste des lots n'a pas pu être chargée. Veuillez réessayer dans une minute.",
    theBatchesWillShowWhenTheres:
      "Les lots s'afficheront quand il y aura du réseau.",
    someoneElseHasAlreadyAnsweredFor:
      "Quelqu'un d'autre a déjà répondu pour le lot {traceabilityCode}, votre saisie n'a donc pas été enregistrée et le lot n'est plus dans cette liste.",
    theAnswerForBatchCouldntBe:
      "La réponse pour le lot {traceabilityCode} n'a pas pu être enregistrée. Veuillez réessayer dans une minute.",
    batchIsSavedAsCostingNothing:
      "Il est enregistré que le lot {traceabilityCode} n'a rien coûté.",
    theCostOfBatchIsSaved: "Le coût du lot {traceabilityCode} est enregistré.",
    sayThatNobodyKnowsWhatThis:
      "Indiquer que personne ne sait combien ce lot a coûté ? Il sera exclu des chiffres de coûts et de bénéfice et, comme il n'est plus dans aucune plaque, ce choix sera définitif.",
    youveSaidNobodyKnowsWhatBatch:
      "Vous avez indiqué que personne ne sait combien a coûté le lot {traceabilityCode}.",
    sayThatNobodyKnowsWhatAny: {
      one: "Indiquer que personne ne sait ce que {count} lot a coûté ? Il sera exclu des coûts et du bénéfice. S'il est encore dans une plaque, vous pourrez ajouter son coût plus tard depuis celle-ci.",
      other:
        "Indiquer que personne ne sait ce que ces {count} lots ont coûté ? Ils seront exclus des coûts et du bénéfice. Pour ceux qui sont encore dans une plaque, vous pourrez ajouter le coût plus tard depuis celle-ci.",
    },
    thoseAnswersCouldntBeSavedPlease:
      "Ces réponses n'ont pas pu être enregistrées. Veuillez réessayer dans une minute.",
    nothingWasChangedBecauseSomeoneHad:
      "Rien n'a été modifié, car quelqu'un avait déjà répondu pour chacun d'eux.",
    youveSaidNobodyKnowsWhatThose: {
      one: "Vous avez indiqué que personne ne sait ce que {count} lot a coûté.",
      other:
        "Vous avez indiqué que personne ne sait ce que ces {count} lots ont coûté.",
    },
    backToFigures: "Retour aux chiffres",
    costsToFillIn: "Coûts à compléter",
    everyBatchHasACostOr:
      "Chaque lot a un coût, ou vous avez indiqué qu'il n'est pas connu.",
    theseBatchesHaveNoCostYet:
      "Ces lots n'ont pas encore de coût. Pour chacun, saisissez ce que les graines ou les plantes ont coûté TTC, ou indiquez que cela n'a rien coûté ou que vous ne savez pas. Pour un lot de graines, ces deux dernières réponses confirment aussi qu'il s'agissait de vos propres graines ou de restes, sans facture fournisseur. Un lot dont vous ne connaissez pas le coût est exclu des coûts et du bénéfice.",
    batchesHaveNoCostYet: {
      one: "{count} lot n'a pas encore de coût.",
      other: "{count} lots n'ont pas encore de coût.",
    },
    saveTheCost: "Enregistrer le coût",
    sayWhereItCameFrom: "Indiquer d'où il vient",
    itCostNothing: "Cela n'a rien coûté",
    iDontKnow: "Je ne sais pas",
    iDontKnowWhatAnyOf: "Je ne connais le coût d'aucun d'eux",
  },
  seasonalCashChart: {
    backToZeroOrAbove: "Retour à zéro ou plus : {month}",
    lowestPoint: "Point le plus bas : {runningNet}",
    incomeAndSpending: "Recettes et dépenses",
    incomeAndSpending2: "recettes et dépenses",
    chartLegend: "Légende du graphique",
    income: "Recettes",
    spending: "Dépenses",
    runningTotal: "Total cumulé",
    noIncomeOrSpendingHasBeen:
      "Aucune recette ni dépense n'est encore enregistrée. Ajoutez les recettes d'un jour ou une facture fournisseur pour voir vos ventes et vos dépenses ici.",
    nothingWasRecordedInThisPeriod:
      "Rien n'est encore enregistré sur cette période. Choisissez Depuis le début pour voir les mois précédents.",
    incomeAndSpendingByMonth: "Recettes et dépenses par mois",
    incomeSpendingRunningTotal:
      "{month} : recettes {income}, dépenses {spending}, total cumulé {runningNet}",
    lowestPoint2: "Point le plus bas",
    backToZeroOrAbove2: "Retour à zéro ou plus",
    previousMonth: "Mois précédent",
    nextMonth: "Mois suivant",
    monthDifference: "Différence du mois",
  },
  figures: {
    about: "environ {percent}",
    plant: "Plante",
    started: "Démarrées",
    germination: "Germination",
    survival: "Survie",
    lost: "Perte",
    counted: "Comptage +/−",
    sold: "Vendu",
    growingNow: "En culture",
    survivalBySupplier: "Survie par fournisseur",
    supplier: "Fournisseur",
    survivalByPlace: "Survie par emplacement",
    place: "Emplacement",
    arrived: "Arrivé",
    lostThere: "Pertes sur place",
    survivalByPlace2: "survie par emplacement",
    survivalByMonthStarted: "Survie par mois de départ",
    month: "Mois",
    growingFiguresCouldntBeLoadedJust:
      "Les chiffres de culture n'ont pas pu être chargés. Veuillez réessayer dans un instant.",
    figures: "Chiffres",
    howThePlantsAreGrowing: "Comment poussent les plantes",
    workingOutTheGrowingFigures: "Calcul des chiffres de culture…",
    thereAreNoGrowingFiguresYet:
      "Il n'y a pas encore de chiffres de culture. Dès que vous démarrez des lots et saisissez germination, pertes et ventes, cette page montre ce que chaque plante a coûté et rapporté, et sa survie.",
    startABatch: "Démarrer un lot",
    germinationAndSurvivalForEachPlant:
      "Germination et survie de chaque plante",
    lossesByReason: "Pertes par cause",
    plantsLostByReason: "Plantes perdues, par cause",
    seeTheNumbers: "Voir les nombres",
    eachPlant: "Chaque plante",
    stockCountAdjustments: "Ajustements de comptage",
  },
  traceCost: {
    whatThisBatchCostCouldntBe: "Le coût de ce lot n'a pas pu être chargé.",
    whatThisBatchCostWillShow:
      "Le coût de ce lot s'affichera quand il y aura du réseau.",
    whatItCostAndTook: "Ce qu'il a coûté et rapporté",
    showWhatItCost: "Afficher ce qu'il a coûté et rapporté",
    hideWhatItCost: "Masquer ce qu'il a coûté et rapporté",
    nothingHasBeenSpentOnThis: "Rien n'a encore été dépensé pour ce lot.",
  },
  batchCosting: {
    theCostsCouldntBeFetchedJust: "Les coûts n'ont pas pu être chargés.",
    costsAndTakingsWillShowWhen:
      "Les coûts et les recettes s'afficheront quand il y aura du réseau.",
    someoneChangedThatCostInThe:
      "Quelqu'un a modifié ce coût entre-temps. Voici où il en est.",
    thatCostCouldntBeSavedPlease:
      "Ce coût n'a pas pu être enregistré. Veuillez le vérifier et réessayer.",
    saved: "Enregistré.",
    theCostIsChanged: "Le coût est modifié.",
    theCostIsAdded: "Le coût est ajouté.",
    theCostIsSaved: "Le coût est enregistré.",
    theVatIsSaved: "La TVA est enregistrée.",
    removeForItStaysInThe:
      "Supprimer {amountPaid} pour {note} ? La saisie reste dans la liste des réponses précédentes.",
    theCostIsRemoved: "Le coût est supprimé.",
    changeTheCost: "Modifier le coût",
    changeTheVat: "Modifier la TVA",
    costsAndTakings: "Coûts et recettes",
    batch: "Lot {traceabilityCode}",
    whatItCost: "Ce qu'il a coûté",
    addWhatItCost: "Indiquer le coût",
    iDontKnowWhatItCost: "Je ne sais pas combien il a coûté",
    whatBatchCost: "Coût du lot {traceabilityCode}",
    what: "Quoi",
    theFiguresThatCount: ", les chiffres qui comptent",
    withVat: "TTC{theFiguresThatCount}",
    beforeVat: "HT",
    beforeVat2: "HT{theFiguresThatCount}",
    withVat2: "TTC",
    notKnown: "Inconnu",
    noAnswerYet: "Pas encore de réponse",
    goToSupplierInvoices: "Aller à Factures fournisseurs",
    potsAndCompost: "Pots et terreau",
    notCounted: "Non compté",
    goToPotSizes: "Aller à Tailles de pots",
    altogether: "En tout",
    addAnotherCost: "Ajouter un autre coût",
    howMuchVatWasInThis: "Combien de TVA y avait-il dans ce coût ?",
    theStandardRate: "Le taux normal, {standardRate}%",
    theReducedRate: "Le taux réduit, {reducedRate}%",
    noneASellerWhoIsntRegistered:
      "Aucune. Un vendeur non assujetti à la TVA n'en facture pas.",
    isThePriceWithTheVat: "{amountPaid}, est-ce le prix TTC ?",
    yesItsWhatWasPaid: "Oui, c'est ce qui a été payé.",
    noItsThePriceBeforeVat: "Non, c'est le prix HT.",
    saveTheVat: "Enregistrer la TVA",
    changeThisCost: "Modifier ce coût",
    whatWasIt: "C'était quoi ?",
    whatDidItCostWithVat: "Combien cela a-t-il coûté, TTC ? (£)",
    theyCostNothingBecauseTheyWere:
      "Elles n'ont rien coûté, c'était un cadeau.",
    itCostNothingBecauseItWas:
      "Elles n'ont rien coûté, c'étaient nos propres graines ou un cadeau.",
    addThisCost: "Ajouter ce coût",
    saveTheCost: "Enregistrer le coût",
    whatEachPlantHasCost: "Ce que chaque plante a coûté",
    whatItHasTaken: "Ce qu'il a rapporté",
    earlierAnswers: "Réponses précédentes",
  },
  addCost: {
    theCostIsKeptOnThis:
      "Le coût est gardé sur cet appareil et sera envoyé quand il y aura du réseau.",
    whatDidItCost: "Combien cela a-t-il coûté ?",
    putInWhatWasPaidFor:
      "Saisissez ce qui a été payé pour l'ensemble, TVA comprise, et non le prix d'une seule.",
    putInWhatWasPaidFor2:
      "Saisissez ce qui a été payé pour les graines semées dans ce lot, TVA comprise, comme indiqué sur le sachet ou le reçu. Si une partie seulement du sachet a été semée, saisissez à peu près cette part du prix.",
    saveTheCost: "Enregistrer le coût",
  },
} as const;
