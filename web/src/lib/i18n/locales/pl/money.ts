export const money = {
  costs: {
    whatItCost: {
      seed: "Koszt nasion",
      plants: "Koszt roślin",
      cuttings: "Koszt sadzonek",
    },
    noVatEither: {
      seed: "Ta roślina jest bez VAT, więc nasiona też liczymy bez VAT.",
      plants:
        "Ta roślina jest bez VAT, więc kupione rośliny też liczymy bez VAT.",
      cuttings: "Ta roślina jest bez VAT, więc sadzonki też liczymy bez VAT.",
      cost: "Ta roślina jest bez VAT, więc koszt też liczymy bez VAT.",
    },
    addedCostOf: {
      seed: "Koszt nasion dodano {day} ({name}).",
      plants: "Koszt roślin dodano {day} ({name}).",
      cuttings: "Koszt sadzonek dodano {day} ({name}).",
      cost: "Dodano {day} ({name}).",
    },
    saidItCostNothing: {
      seed: "Dnia {day} zapisano, że nasiona nic nie kosztowały ({name}).",
      plants: "Dnia {day} zapisano, że rośliny nic nie kosztowały ({name}).",
      cuttings: "Dnia {day} zapisano, że sadzonki nic nie kosztowały ({name}).",
    },
    nobodyKnows: {
      seed: "Zapisano, że nikt nie wie, ile kosztowały nasiona, więc ta partia nie ma sumy.",
      plants:
        "Zapisano, że nikt nie wie, ile kosztowały rośliny, więc ta partia nie ma sumy.",
      cuttings:
        "Zapisano, że nikt nie wie, ile kosztowały sadzonki, więc ta partia nie ma sumy.",
    },
    fromSupplierInvoice: {
      seed: "Nasiona są z faktury z {day}, dostawca {supplier}. Jest na niej koszt i VAT.",
      plants:
        "Rośliny są z faktury z {day}, dostawca {supplier}. Jest na niej koszt i VAT.",
      cuttings:
        "Sadzonki są z faktury z {day}, dostawca {supplier}. Jest na niej koszt i VAT.",
    },
    nobodyHasSaid: {
      seed: "Nikt nie podał, ile kosztowały nasiona tej partii, więc nie da się policzyć jej kosztu.",
      plants:
        "Nikt nie podał, ile kosztowały rośliny tej partii, więc nie da się policzyć jej kosztu.",
      cuttings:
        "Nikt nie podał, ile kosztowały sadzonki tej partii, więc nie da się policzyć jej kosztu.",
    },
    rowNames: {
      seed: "Nasiona",
      plants: "Rośliny",
      cuttings: "Sadzonki",
    },
    nobodyHasSaidYet: {
      seed: "Nikt jeszcze nie podał, ile kosztowały nasiona, więc nie ma sumy. Możesz to dodać w „Koszty do uzupełnienia” w Wynikach.",
      plants:
        "Nikt jeszcze nie podał, ile kosztowały rośliny, więc nie ma sumy. Możesz to dodać w „Koszty do uzupełnienia” w Wynikach.",
      cuttings:
        "Nikt jeszcze nie podał, ile kosztowały sadzonki, więc nie ma sumy. Możesz to dodać w „Koszty do uzupełnienia” w Wynikach.",
    },
    saidNobodyKnows: {
      seed: "Zapisano, że nikt nie wie, ile kosztowały nasiona.",
      plants: "Zapisano, że nikt nie wie, ile kosztowały rośliny.",
      cuttings: "Zapisano, że nikt nie wie, ile kosztowały sadzonki.",
    },
    whatCostWithVat: {
      seed: "Koszt nasion z VAT (£)",
      plants: "Koszt roślin z VAT (£)",
      cuttings: "Koszt sadzonek z VAT (£)",
    },
    whatWentIn: {
      seed: "Koszty to wszystko, co włożono w rośliny: nasiona, doniczki, podłoże i inne rzeczy dodane tutaj. Wpływy to kwota, za którą rośliny sprzedano. Płace, ogrzewanie i czynsz są pominięte.",
      plants:
        "Koszty to wszystko, co włożono w rośliny: zakup roślin, doniczki, podłoże i inne rzeczy dodane tutaj. Wpływy to kwota, za którą rośliny sprzedano. Płace, ogrzewanie i czynsz są pominięte.",
      cuttings:
        "Koszty to wszystko, co włożono w rośliny: sadzonki, doniczki, podłoże i inne rzeczy dodane tutaj. Wpływy to kwota, za którą rośliny sprzedano. Płace, ogrzewanie i czynsz są pominięte.",
    },
    whatDidItCost: {
      seed: "Ile kosztowały te nasiona? (£)",
      plants: "Ile łącznie kosztowały te rośliny? (£)",
      cuttings: "Ile kosztowały te sadzonki? (£)",
    },
    batchCost: {
      seed: "Koszt nasion partii {code}",
      plants: "Koszt roślin partii {code}",
      cuttings: "Koszt sadzonek partii {code}",
    },
    replaced: {
      replacedAmount: "Zastąpiono: {amount}, dodano {day} ({name}).",
      replacedAmountFor:
        "Zastąpiono: {amount} za {note}, dodano {day} ({name}).",
      removedAmount: "Usunięto: {amount}, dodano {day} ({name}).",
      removedAmountFor: "Usunięto: {amount} za {note}, dodano {day} ({name}).",
      saidNothing:
        "Zastąpiono: {day} zapisano, że nic nie kosztowało ({name}).",
      saidNotKnown:
        "Zastąpiono: {day} zapisano, że nikt nie zna kosztu ({name}).",
      removedCost: "Zastąpiono: {day} usunięto koszt ({name}).",
    },
    pots: {
      oneSize: {
        one: "To {count} roślina w {size}, po {withVat} z VAT, czyli {beforeVat} bez VAT.",
        few: "To {count} rośliny w {size}, po {withVat} z VAT, czyli {beforeVat} bez VAT.",
        many: "To {count} roślin w {size}, po {withVat} z VAT, czyli {beforeVat} bez VAT.",
        other:
          "To {count} roślin w {size}, po {withVat} z VAT, czyli {beforeVat} bez VAT.",
      },
      size: {
        one: "Przesadzono {count} roślinę do {size}, po {withVat} z VAT, czyli {beforeVat} bez VAT.",
        few: "Przesadzono {count} rośliny do {size}, po {withVat} z VAT, czyli {beforeVat} bez VAT.",
        many: "Przesadzono {count} roślin do {size}, po {withVat} z VAT, czyli {beforeVat} bez VAT.",
        other:
          "Przesadzono {count} roślin do {size}, po {withVat} z VAT, czyli {beforeVat} bez VAT.",
      },
      oneSizeAbout: {
        one: "To {count} roślina w {size}, po {withVat} z VAT, czyli około {beforeVat} bez VAT.",
        few: "To {count} rośliny w {size}, po {withVat} z VAT, czyli około {beforeVat} bez VAT.",
        many: "To {count} roślin w {size}, po {withVat} z VAT, czyli około {beforeVat} bez VAT.",
        other:
          "To {count} roślin w {size}, po {withVat} z VAT, czyli około {beforeVat} bez VAT.",
      },
      sizeAbout: {
        one: "Przesadzono {count} roślinę do {size}, po {withVat} z VAT, czyli około {beforeVat} bez VAT.",
        few: "Przesadzono {count} rośliny do {size}, po {withVat} z VAT, czyli około {beforeVat} bez VAT.",
        many: "Przesadzono {count} roślin do {size}, po {withVat} z VAT, czyli około {beforeVat} bez VAT.",
        other:
          "Przesadzono {count} roślin do {size}, po {withVat} z VAT, czyli około {beforeVat} bez VAT.",
      },
    },
    altogether: {
      same: "Łącznie kosztowała {withVat}, tyle samo z VAT i bez VAT.",
      withVatFirst:
        "Łącznie kosztowała {withVat} z VAT, czyli {beforeVat} bez VAT.",
      beforeVatFirst:
        "Łącznie kosztowała {beforeVat} bez VAT, czyli {withVat} z VAT.",
    },
    allLost: {
      same: "Wszystkie rośliny z tej partii przepadły, a z nimi cały koszt: {withVat}, tyle samo z VAT i bez VAT.",
      withVatFirst:
        "Wszystkie rośliny z tej partii przepadły, a z nimi cały koszt: {withVat} z VAT, czyli {beforeVat} bez VAT.",
      beforeVatFirst:
        "Wszystkie rośliny z tej partii przepadły, a z nimi cały koszt: {beforeVat} bez VAT, czyli {withVat} z VAT.",
    },
    eachPlant: {
      same: {
        one: "{count} roślina nadal rośnie lub jest sprzedana, więc kosztowała około {withVat}, tyle samo z VAT i bez VAT.",
        few: "{count} rośliny nadal rosną lub są sprzedane, więc każda kosztowała około {withVat}, tyle samo z VAT i bez VAT.",
        many: "{count} roślin nadal rośnie lub jest sprzedanych, więc każda kosztowała około {withVat}, tyle samo z VAT i bez VAT.",
        other:
          "{count} roślin nadal rośnie lub jest sprzedanych, więc każda kosztowała około {withVat}, tyle samo z VAT i bez VAT.",
      },
      withVatFirst: {
        one: "{count} roślina nadal rośnie lub jest sprzedana, więc kosztowała około {withVat} z VAT, czyli około {beforeVat} bez VAT.",
        few: "{count} rośliny nadal rosną lub są sprzedane, więc każda kosztowała około {withVat} z VAT, czyli około {beforeVat} bez VAT.",
        many: "{count} roślin nadal rośnie lub jest sprzedanych, więc każda kosztowała około {withVat} z VAT, czyli około {beforeVat} bez VAT.",
        other:
          "{count} roślin nadal rośnie lub jest sprzedanych, więc każda kosztowała około {withVat} z VAT, czyli około {beforeVat} bez VAT.",
      },
      beforeVatFirst: {
        one: "{count} roślina nadal rośnie lub jest sprzedana, więc kosztowała około {beforeVat} bez VAT, czyli około {withVat} z VAT.",
        few: "{count} rośliny nadal rosną lub są sprzedane, więc każda kosztowała około {beforeVat} bez VAT, czyli około {withVat} z VAT.",
        many: "{count} roślin nadal rośnie lub jest sprzedanych, więc każda kosztowała około {beforeVat} bez VAT, czyli około {withVat} z VAT.",
        other:
          "{count} roślin nadal rośnie lub jest sprzedanych, więc każda kosztowała około {beforeVat} bez VAT, czyli około {withVat} z VAT.",
      },
    },
    lost: {
      same: {
        one: "Przepadła {count}. Kosztowała około {withVat}, tyle samo z VAT i bez VAT.",
        few: "Przepadły {count}. Razem kosztowały około {withVat}, tyle samo z VAT i bez VAT.",
        many: "Przepadło {count}. Razem kosztowały około {withVat}, tyle samo z VAT i bez VAT.",
        other:
          "Przepadło {count}. Razem kosztowały około {withVat}, tyle samo z VAT i bez VAT.",
      },
      withVatFirst: {
        one: "Przepadła {count}. Kosztowała około {withVat} z VAT, czyli około {beforeVat} bez VAT.",
        few: "Przepadły {count}. Razem kosztowały około {withVat} z VAT, czyli około {beforeVat} bez VAT.",
        many: "Przepadło {count}. Razem kosztowały około {withVat} z VAT, czyli około {beforeVat} bez VAT.",
        other:
          "Przepadło {count}. Razem kosztowały około {withVat} z VAT, czyli około {beforeVat} bez VAT.",
      },
      beforeVatFirst: {
        one: "Przepadła {count}. Kosztowała około {beforeVat} bez VAT, czyli około {withVat} z VAT.",
        few: "Przepadły {count}. Razem kosztowały około {beforeVat} bez VAT, czyli około {withVat} z VAT.",
        many: "Przepadło {count}. Razem kosztowały około {beforeVat} bez VAT, czyli około {withVat} z VAT.",
        other:
          "Przepadło {count}. Razem kosztowały około {beforeVat} bez VAT, czyli około {withVat} z VAT.",
      },
    },
    takings: {
      invoiced: {
        one: "Na fakturę sprzedano {count} za {amount}.",
        few: "Na faktury sprzedano {count} za {amount}.",
        many: "Na faktury sprzedano {count} za {amount}.",
        other: "Na faktury sprzedano {count} za {amount}.",
      },
      fromTrays: {
        one: "Ze skrzynki sprzedano {count} za {amount}.",
        few: "Ze skrzynki sprzedano {count} za {amount}.",
        many: "Ze skrzynki sprzedano {count} za {amount}.",
        other: "Ze skrzynki sprzedano {count} za {amount}.",
      },
      invoicedBeforeVat: {
        one: "Na fakturę sprzedano {count} za {amount} bez VAT.",
        few: "Na faktury sprzedano {count} za {amount} bez VAT.",
        many: "Na faktury sprzedano {count} za {amount} bez VAT.",
        other: "Na faktury sprzedano {count} za {amount} bez VAT.",
      },
      fromTraysBeforeVat: {
        one: "Ze skrzynki sprzedano {count} za {amount} bez VAT.",
        few: "Ze skrzynki sprzedano {count} za {amount} bez VAT.",
        many: "Ze skrzynki sprzedano {count} za {amount} bez VAT.",
        other: "Ze skrzynki sprzedano {count} za {amount} bez VAT.",
      },
      noPrice: {
        one: "Ze skrzynki sprzedano {count} bez zapisania ceny, więc nie ma tego we wpływach.",
        few: "Ze skrzynki sprzedano {count} bez zapisania ceny, więc nie ma tego we wpływach.",
        many: "Ze skrzynki sprzedano {count} bez zapisania ceny, więc nie ma tego we wpływach.",
        other:
          "Ze skrzynki sprzedano {count} bez zapisania ceny, więc nie ma tego we wpływach.",
      },
      moreWithNoPrice: {
        one: "Ze skrzynki sprzedano jeszcze {count} bez zapisania ceny, więc nie ma tego we wpływach.",
        few: "Ze skrzynki sprzedano jeszcze {count} bez zapisania ceny, więc nie ma tego we wpływach.",
        many: "Ze skrzynki sprzedano jeszcze {count} bez zapisania ceny, więc nie ma tego we wpływach.",
        other:
          "Ze skrzynki sprzedano jeszcze {count} bez zapisania ceny, więc nie ma tego we wpływach.",
      },
    },
    soFar: {
      finishedCostNothing:
        "Ta partia jest zakończona. Przyniosła {taken} i nic nie kosztowała, więc zysk to {made}.",
      takenOnly: {
        alone:
          "Przyniosła {taken} i nic nie kosztowała, więc dotychczasowy zysk to {made}.",
        stillToSell: {
          one: "Przyniosła {taken} i nic nie kosztowała, więc dotychczasowy zysk to {made}. Do sprzedania została {count} roślina.",
          few: "Przyniosła {taken} i nic nie kosztowała, więc dotychczasowy zysk to {made}. Do sprzedania zostały {count} rośliny.",
          many: "Przyniosła {taken} i nic nie kosztowała, więc dotychczasowy zysk to {made}. Do sprzedania zostało {count} roślin.",
          other:
            "Przyniosła {taken} i nic nie kosztowała, więc dotychczasowy zysk to {made}. Do sprzedania zostało {count} roślin.",
        },
      },
      beforeVat: {
        finishedMade:
          "Ta partia jest zakończona. Przyniosła {taken} i kosztowała {cost}, obie kwoty bez VAT, więc zysk to {made}.",
        finishedLost:
          "Ta partia jest zakończona. Przyniosła {taken} i kosztowała {cost}, obie kwoty bez VAT, więc strata to {lost}.",
        finishedEven:
          "Ta partia jest zakończona. Przyniosła {taken} i kosztowała {cost}, obie kwoty bez VAT, więc wyszła na zero.",
        costOnly: {
          alone: "Dotąd kosztowała {cost} bez VAT.",
          stillToSell: {
            one: "Dotąd kosztowała {cost} bez VAT. Do sprzedania została {count} roślina.",
            few: "Dotąd kosztowała {cost} bez VAT. Do sprzedania zostały {count} rośliny.",
            many: "Dotąd kosztowała {cost} bez VAT. Do sprzedania zostało {count} roślin.",
            other:
              "Dotąd kosztowała {cost} bez VAT. Do sprzedania zostało {count} roślin.",
          },
        },
        made: {
          alone:
            "Przyniosła {taken} i kosztowała {cost}, obie kwoty bez VAT, więc dotychczasowy zysk to {made}.",
          stillToSell: {
            one: "Przyniosła {taken} i kosztowała {cost}, obie kwoty bez VAT, więc dotychczasowy zysk to {made}. Do sprzedania została {count} roślina.",
            few: "Przyniosła {taken} i kosztowała {cost}, obie kwoty bez VAT, więc dotychczasowy zysk to {made}. Do sprzedania zostały {count} rośliny.",
            many: "Przyniosła {taken} i kosztowała {cost}, obie kwoty bez VAT, więc dotychczasowy zysk to {made}. Do sprzedania zostało {count} roślin.",
            other:
              "Przyniosła {taken} i kosztowała {cost}, obie kwoty bez VAT, więc dotychczasowy zysk to {made}. Do sprzedania zostało {count} roślin.",
          },
        },
        notYet: {
          alone:
            "Dotąd kosztowała {cost} i przyniosła {taken}, obie kwoty bez VAT.",
          stillToSell: {
            one: "Dotąd kosztowała {cost} i przyniosła {taken}, obie kwoty bez VAT. Do sprzedania została {count} roślina.",
            few: "Dotąd kosztowała {cost} i przyniosła {taken}, obie kwoty bez VAT. Do sprzedania zostały {count} rośliny.",
            many: "Dotąd kosztowała {cost} i przyniosła {taken}, obie kwoty bez VAT. Do sprzedania zostało {count} roślin.",
            other:
              "Dotąd kosztowała {cost} i przyniosła {taken}, obie kwoty bez VAT. Do sprzedania zostało {count} roślin.",
          },
        },
      },
      withVat: {
        finishedMade:
          "Ta partia jest zakończona. Przyniosła {taken} i kosztowała {cost} z VAT, więc zysk to {made}.",
        finishedLost:
          "Ta partia jest zakończona. Przyniosła {taken} i kosztowała {cost} z VAT, więc strata to {lost}.",
        finishedEven:
          "Ta partia jest zakończona. Przyniosła {taken} i kosztowała {cost} z VAT, więc wyszła na zero.",
        costOnly: {
          alone: "Dotąd kosztowała {cost} z VAT.",
          stillToSell: {
            one: "Dotąd kosztowała {cost} z VAT. Do sprzedania została {count} roślina.",
            few: "Dotąd kosztowała {cost} z VAT. Do sprzedania zostały {count} rośliny.",
            many: "Dotąd kosztowała {cost} z VAT. Do sprzedania zostało {count} roślin.",
            other:
              "Dotąd kosztowała {cost} z VAT. Do sprzedania zostało {count} roślin.",
          },
        },
        made: {
          alone:
            "Przyniosła {taken} i kosztowała {cost} z VAT, więc dotychczasowy zysk to {made}.",
          stillToSell: {
            one: "Przyniosła {taken} i kosztowała {cost} z VAT, więc dotychczasowy zysk to {made}. Do sprzedania została {count} roślina.",
            few: "Przyniosła {taken} i kosztowała {cost} z VAT, więc dotychczasowy zysk to {made}. Do sprzedania zostały {count} rośliny.",
            many: "Przyniosła {taken} i kosztowała {cost} z VAT, więc dotychczasowy zysk to {made}. Do sprzedania zostało {count} roślin.",
            other:
              "Przyniosła {taken} i kosztowała {cost} z VAT, więc dotychczasowy zysk to {made}. Do sprzedania zostało {count} roślin.",
          },
        },
        notYet: {
          alone: "Dotąd kosztowała {cost} z VAT i przyniosła {taken}.",
          stillToSell: {
            one: "Dotąd kosztowała {cost} z VAT i przyniosła {taken}. Do sprzedania została {count} roślina.",
            few: "Dotąd kosztowała {cost} z VAT i przyniosła {taken}. Do sprzedania zostały {count} rośliny.",
            many: "Dotąd kosztowała {cost} z VAT i przyniosła {taken}. Do sprzedania zostało {count} roślin.",
            other:
              "Dotąd kosztowała {cost} z VAT i przyniosła {taken}. Do sprzedania zostało {count} roślin.",
          },
        },
      },
    },
    about: "około {money}",
    pleasePutTheCostInAs: "Wpisz koszt w funtach i pensach, na przykład 2.99.",
    nobodyHasSaidHowMuchOf:
      "Nikt nie podał, ile z tego to VAT, więc przyjmujemy, że zawiera VAT {rate}.",
    youSaidThereWasNoVat:
      "Zapisano, że nie było VAT, więc obie kwoty są takie same.",
    youSaidItIncludedVatAt: "Zapisano, że kwota zawierała VAT {rate}.",
    youSaidWasThePriceBefore:
      "Zapisano, że {amountPaid} to cena bez VAT, i doliczono VAT {rate}.",
    theseWereCuttingsTakenHereSo:
      "To sadzonki pobrane na miejscu, więc zakup nic nie kosztował.",
    someOfTheSeedIsStill:
      "{from} Część nasion jest nadal w Magazynie nasion, więc to udział tej partii w koszcie.",
    otherBatchesWereStartedFromThe:
      "{from} Z tej samej faktury od dostawcy rozpoczęto inne partie, a część nasion jest nadal w Magazynie nasion, więc koszt jest dzielony między nie.",
    otherBatchesWereStartedFromThe2:
      "{from} Z tej samej faktury od dostawcy rozpoczęto inne partie, a część nasion jest nadal w Magazynie nasion, więc to udział tej partii w koszcie.",
    otherBatchesWereStartedFromThe3:
      "{from} Z tej samej faktury od dostawcy rozpoczęto inne partie, więc koszt jest dzielony równo, bo jedną wysiano bez liczenia.",
    otherBatchesWereStartedFromThe4:
      "{from} Z tej samej faktury od dostawcy rozpoczęto inne partie, więc to udział tej partii w koszcie według liczby roślin na początku.",
    theSupplierInvoiceNowGivesThis:
      "Koszt tej partii jest teraz na fakturze od dostawcy, więc odpowiedź z {addedAt}, że nic nie kosztowała, już się nie liczy.",
    theSupplierInvoiceNowGivesThis2:
      "Koszt tej partii jest teraz na fakturze od dostawcy, więc wpisana {addedAt} kwota {amountPaid} już się nie liczy.",
    withNoVat: "{paid} bez VAT",
    includingVatAt: "{paid} w tym VAT {rate}",
    beforeVatAt: "{paid} plus VAT {rate}",
    somethingElse: "Coś innego: {note}",
    theNurseryIsRegisteredForVat:
      "Szkółka jest zarejestrowana do VAT, więc odzyskuje VAT od zakupów. Liczą się kwoty bez VAT, a kwoty z VAT służą do porównania.",
    theNurseryIsntRegisteredForVat:
      "Szkółka nie jest zarejestrowana do VAT, więc nie odzyskuje VAT od zakupów. Liczą się kwoty z VAT, a kwoty bez VAT służą do porównania.",
    thatMakesItWithVatAnd: "To daje {withVat} z VAT i {beforeVat} bez VAT.",
    batch: "{commonName}, partia {traceabilityCode}",
    itIsntInATrayNow: "Nie jest teraz w żadnej skrzynce.",
    itsInTrays: {
      one: "Jest w skrzynce {trays}.",
      few: "Jest w skrzynkach {trays}.",
      many: "Jest w skrzynkach {trays}.",
      other: "Jest w skrzynkach {trays}.",
    },
    itArrivedOnAndIsntIn:
      "Przyjechała {day} i nie jest teraz w żadnej skrzynce.",
    itArrivedOnAndIsIn: {
      one: "Przyjechała {day} i jest w skrzynce {trays}.",
      few: "Przyjechała {day} i jest w skrzynkach {trays}.",
      many: "Przyjechała {day} i jest w skrzynkach {trays}.",
      other: "Przyjechała {day} i jest w skrzynkach {trays}.",
    },
    itWasSownOnAndIsnt: "Wysiano ją {day} i nie jest teraz w żadnej skrzynce.",
    itWasSownOnAndIs: {
      one: "Wysiano ją {day} i jest w skrzynce {trays}.",
      few: "Wysiano ją {day} i jest w skrzynkach {trays}.",
      many: "Wysiano ją {day} i jest w skrzynkach {trays}.",
      other: "Wysiano ją {day} i jest w skrzynkach {trays}.",
    },
    potsAndCompostForArentCounted: {
      one: "Nie policzono doniczek i podłoża dla {missing}, bo dla tego rozmiaru nie ustawiono kosztu przesadzania.",
      few: "Nie policzono doniczek i podłoża dla {missing}, bo dla tych rozmiarów nie ustawiono kosztu przesadzania.",
      many: "Nie policzono doniczek i podłoża dla {missing}, bo dla tych rozmiarów nie ustawiono kosztu przesadzania.",
      other:
        "Nie policzono doniczek i podłoża dla {missing}, bo dla tych rozmiarów nie ustawiono kosztu przesadzania.",
    },
    plantsWerePottedWithNoPot: {
      one: "1 roślinę przesadzono bez zapisania rozmiaru doniczki, więc jej doniczki nie policzono.",
      few: "{count} rośliny przesadzono bez zapisania rozmiaru doniczki, więc ich doniczek nie policzono.",
      many: "{count} roślin przesadzono bez zapisania rozmiaru doniczki, więc ich doniczek nie policzono.",
      other:
        "{count} roślin przesadzono bez zapisania rozmiaru doniczki, więc ich doniczek nie policzono.",
    },
    thesePlantsHaventBeenCountedYet:
      "Tych roślin jeszcze nie policzono, więc nie da się rozdzielić na nie kosztu.",
    nothingHasBeenSpentOnThis:
      "Na tę partię nic nie wydano, więc jej rośliny nic nie kosztowały.",
    noneOfThisBatchsPlantsAre:
      "Z tej partii nie została żadna roślina, na którą można by rozdzielić koszt.",
    n1FewerWasFoundAtA:
      "Przy liczeniu znaleziono o 1 mniej. Nie liczy się jako strata.",
    fewerWereFoundAtAStock:
      "Przy liczeniu znaleziono o {value} mniej. Nie liczą się jako strata.",
    moreWereFoundAtAStock: {
      one: "Przy liczeniu znaleziono o 1 więcej, niż zapisano, więc ona też dzieli koszt.",
      few: "Przy liczeniu znaleziono o {count} więcej, niż zapisano, więc one też dzielą koszt.",
      many: "Przy liczeniu znaleziono o {count} więcej, niż zapisano, więc one też dzielą koszt.",
      other:
        "Przy liczeniu znaleziono o {count} więcej, niż zapisano, więc one też dzielą koszt.",
    },
    nothingFromThisBatchHasBeen: "Z tej partii nic jeszcze nie sprzedano.",
    alreadyCounted: "To już jest wliczone w koszt każdej rośliny.",
  },
  moneyFigures: {
    till: {
      ThisYear:
        "Kasa przyjęła w tym roku {taken}. Sprzedaż zapisana ze skrzynek w tym samym czasie to {trays}.",
      LastYear:
        "Kasa przyjęła w zeszłym roku {taken}. Sprzedaż zapisana ze skrzynek w tym samym czasie to {trays}.",
      All: "Kasa przyjęła łącznie {taken}, a sprzedaż zapisana ze skrzynek to {trays}.",
    },
    startedThisYear: "Rozpoczęte w tym roku",
    startedLastYear: "Rozpoczęte w zeszłym roku",
    allOfThem: "Wszystkie",
    notKnownYet: "Jeszcze nieznane",
    withVat: "{pair} z VAT",
    beforeVat: "{pair} bez VAT",
    soFar: "{amount} dotąd",
    batchesHaveNoCostYetSo: {
      one: "1 partia nie ma jeszcze kosztu, więc wyniki jej rośliny są niepełne.",
      few: "{count} partie nie mają jeszcze kosztu, więc wyniki ich roślin są niepełne.",
      many: "{count} partii nie ma jeszcze kosztu, więc wyniki ich roślin są niepełne.",
      other:
        "{count} partii nie ma jeszcze kosztu, więc wyniki ich roślin są niepełne.",
    },
    whatWasSpentAndMadeSo:
      "Dotychczasowe wydatki i zysk obejmują tylko partie, które mają koszt.",
    batchesAreLeftOutOfThe: {
      one: "1 partia jest pominięta w kosztach i zysku, bo nikt nie wie, ile kosztowała. Jej wpływy nadal się liczą.",
      few: "{count} partie są pominięte w kosztach i zysku, bo nikt nie wie, ile kosztowały. Ich wpływy nadal się liczą.",
      many: "{count} partii jest pominiętych w kosztach i zysku, bo nikt nie wie, ile kosztowały. Ich wpływy nadal się liczą.",
      other:
        "{count} partii jest pominiętych w kosztach i zysku, bo nikt nie wie, ile kosztowały. Ich wpływy nadal się liczą.",
    },
    noBatchesHaveBeenStartedThis:
      "W tym roku nie rozpoczęto jeszcze żadnej partii.",
    noBatchesWereStartedLastYear:
      "W zeszłym roku nie rozpoczęto żadnej partii.",
    nothingHasACostOrA: "Nie zapisano jeszcze żadnego kosztu ani sprzedaży.",
    ofTheseTakingsIsFromPlants:
      "{unbatched} z tych wpływów to rośliny sprzedane bez podania partii, więc liczą się do rośliny, ale do żadnej partii.",
    ofTheTakingsForIsFrom:
      "{unbatched} z wpływów za {commonName} to rośliny sprzedane bez podania partii, więc liczą się do rośliny, ale do żadnej partii.",
    takenFromPlants: "wpływy z roślin",
    spentOnWhatWentIntoThem: "wydano na ich produkcję",
    spentSoFarOnWhatWent: "dotąd wydano na ich produkcję",
    whatWasSpentOnWhatWent: "Nie wiadomo jeszcze, ile wydano na ich produkcję.",
    whatWasMadeIsntKnownYet: "Zysk nie jest jeszcze znany.",
    moreSpentThanTaken: "więcej wydano, niż wpłynęło",
    moreSpentThanTakenSoFar: "dotąd więcej wydano, niż wpłynęło",
    madeSoFar: "dotychczasowy zysk",
    countingOnlyBatchesWithAKnown: "tylko partie ze znanym kosztem",
    wentOnPlantsThatWereLost: "wydano na utracone rośliny",
    whatWentOnPlantsThatWere:
      "Nie wiadomo jeszcze, ile wydano na utracone rośliny.",
    theCostAndProfitFiguresCouldnt:
      "Nie udało się wczytać kosztów i zysku. Spróbuj ponownie za chwilę.",
    costWithVat: "Koszt z VAT",
    costBeforeVat: "Koszt bez VAT",
    plant: "Roślina",
    batches: "Partie",
    sold: "Sprzedano",
    takings: "Wpływy",
    theFiguresThatCount: "kwoty, które się liczą",
    profit: "Zysk",
    costForEachPlant: "Koszt jednej rośliny",
    lostPlantsHadCost: "Koszt utraconych roślin",
    cost: "Koszt",
    byYearStarted: "Według roku rozpoczęcia",
    takingsByYearStarted: "Wpływy według roku rozpoczęcia",
    yearStarted: "Rok rozpoczęcia",
    bySupplier: "Według dostawcy",
    takingsBySupplier: "Wpływy według dostawcy",
    supplier: "Dostawca",
    exVat: "bez VAT {cost}",
    incVat: "z VAT {cost}",
    whatThePlantsCostAndMade: "Ile rośliny kosztowały i przyniosły",
    batchesToCount: "Uwzględniane partie",
    workingOutTheFigures: "Obliczanie wyników…",
    lostPlantsValue: "wartość utraconych roślin",
    goToCostsToFillIn: "Przejdź do kosztów do uzupełnienia",
    whatEachPlantCostAndMade: "Ile każda roślina kosztowała i przyniosła",
    seeTheNumbers: "Zobacz liczby",
    eachPlant: "Każda roślina",
    downloadTheseFiguresCsv: "Pobierz te wyniki (CSV)",
  },
  money: {
    incomeLogged: {
      last12Months: "Zapisane przychody (ostatnie 12 miesięcy)",
      taxYear: "Zapisane przychody (ten rok podatkowy)",
      calendarYear: "Zapisane przychody (ten rok kalendarzowy)",
      allTime: "Zapisane przychody (wszystkie zapisane miesiące)",
    },
    spendingLogged: {
      last12Months: "Zapisane wydatki (ostatnie 12 miesięcy)",
      taxYear: "Zapisane wydatki (ten rok podatkowy)",
      calendarYear: "Zapisane wydatki (ten rok kalendarzowy)",
      allTime: "Zapisane wydatki (wszystkie zapisane miesiące)",
    },
    owedOnBills: {
      one: "Tyle jesteśmy winni dostawcom, na {count} niezapłaconej fakturze.",
      few: "Tyle jesteśmy winni dostawcom, na {count} niezapłaconych fakturach.",
      many: "Tyle jesteśmy winni dostawcom, na {count} niezapłaconych fakturach.",
      other:
        "Tyle jesteśmy winni dostawcom, na {count} niezapłaconych fakturach.",
    },
    owedOnInvoices: {
      one: "Tyle są nam winni klienci, na {count} niezapłaconej fakturze sprzedaży.",
      few: "Tyle są nam winni klienci, na {count} niezapłaconych fakturach sprzedaży.",
      many: "Tyle są nam winni klienci, na {count} niezapłaconych fakturach sprzedaży.",
      other:
        "Tyle są nam winni klienci, na {count} niezapłaconych fakturach sprzedaży.",
    },
    last12Months: "Ostatnie 12 miesięcy",
    thisTaxYear: "Ten rok podatkowy",
    thisCalendarYear: "Ten rok kalendarzowy",
    allTime: "Od początku",
    allDates: "Wszystkie daty",
    thisTaxYear6AprTo: "Ten rok podatkowy (6 kwi do 5 kwi)",
    lastTaxYear6AprTo: "Zeszły rok podatkowy (6 kwi do 5 kwi)",
    thisQuarter: "Ten kwartał",
    lastQuarter: "Zeszły kwartał",
    excludingVat: "Bez VAT",
    includingVat: "Z VAT",
    compostPotsAndSundries: "Podłoże, doniczki i drobne materiały",
    seeds: "Nasiona",
    boughtInPlants: "Kupione rośliny",
    inTheLast12Months: "W ostatnich 12 miesiącach",
    inThisTaxYear: "W tym roku podatkowym",
    inThisCalendarYear: "W tym roku kalendarzowym",
    acrossAllRecordedMonths: "We wszystkich zapisanych miesiącach",
    tradeInvoicesAndSupplierInvoicesExclude:
      "Faktury sprzedaży i faktury od dostawców są bez VAT. Wpływy z kasy zostają tak, jak je wpisano, bo nie wiadomo, ile w nich VAT. Sumy z tymi wpływami mogą więc zawierać VAT.",
    tradeInvoicesAndSupplierInvoicesInclude:
      "Faktury sprzedaży i faktury od dostawców są z VAT. Wpływy z kasy są pokazane tak, jak je wpisano.",
    theNurseryIsntRegisteredForVat:
      "Szkółka nie jest zarejestrowana do VAT, więc kwoty poniżej zawierają VAT zapłacony na fakturach od dostawców, bo nie można go odzyskać.",
    youAreComparingSupplierInvoicesBefore:
      "Porównujesz faktury od dostawców bez VAT. Przełącz na „Z VAT”, aby zobaczyć ich pełny koszt.",
    moneyFiguresCouldntBeLoadedJust:
      "Nie udało się wczytać danych o finansach. Spróbuj ponownie za chwilę.",
    takingsSaved: "Zapisano {amount} za dzień: {day}.",
    takingsAreAlreadyEnteredForThat:
      "Wpływy za ten dzień są już wpisane. Jeśli chcesz wpisać je na nowo, najpierw je anuluj.",
    pleaseCheckTheDateAndAmount: "Sprawdź datę i kwotę.",
    day: "Dzień",
    taken: "Wpłynęło",
    notes: "Notatki",
    month: "Miesiąc",
    income: "Przychody",
    spending: "Wydatki",
    difference: "Różnica",
    runningTotal: "Suma narastająco",
    voidTheTakingsFor: "Anulować wpływy z {takenOn}?",
    thoseTakingsCouldntBeVoidedJust:
      "Nie udało się anulować tych wpływów. Spróbuj ponownie.",
    voidTheTakingsFor2: "Anuluj wpływy z {takenOn}",
    void: "Anuluj",
    money: "Finanse",
    moneyFigures: "dane o finansach",
    salesAndSpendingUseTheDates:
      "Sprzedaż i wydatki liczą się według dat faktur sprzedaży, faktur od dostawców, faktur korygujących i wpisów z kasy. Daty płatności mogą być inne.",
    addADaysTakings: "Dodaj wpływy z dnia",
    date: "Data",
    amountTaken: "Kwota wpływów (£)",
    saveTakings: "Zapisz wpływy",
    ukVatRegistrationThreshold: "Próg rejestracji VAT w Wielkiej Brytanii",
    loggedSalesOverTheLast12:
      "Zapisana sprzedaż z ostatnich 12 miesięcy przekracza £90,000",
    loggedSalesOverTheLast122:
      "Zapisana sprzedaż z ostatnich 12 miesięcy zbliża się do £90,000",
    keepAnEyeOnThe90: "Pilnuj brytyjskiego progu VAT £90,000",
    salesLoggedInHortiplannerOverThe:
      "Sprzedaż zapisana w Hortiplannerze z ostatnich 12 miesięcy to {rolling12Income}. Liczy się tu tylko sprzedaż wpisana w aplikacji, bez gotówki i innych przychodów firmy prowadzonych gdzie indziej. Porównaj cały obrót firmy z brytyjskim progiem rejestracji VAT £90,000 i w razie potrzeby porozmawiaj z księgowym.",
    fromApril2027SoleTradersWith:
      "Od kwietnia 2027 przedsiębiorcy indywidualni z kwalifikującym się przychodem powyżej £30,000 muszą też korzystać z Making Tax Digital for Income Tax. Przechowuj dokumenty podatkowe i VAT co najmniej 6 lat.",
    govUkRegisterForVat: "GOV.UK: rejestracja VAT (po angielsku)",
    govUkMakingTaxDigital: "GOV.UK: Making Tax Digital (po angielsku)",
    ledgerViewOptions: "Opcje widoku zestawienia",
    monthsToShow: "Pokazywane miesiące",
    vatOnFigures: "VAT w kwotach",
    balancesNotPaidYetIncludeVat:
      "{vatRegistered} Niezapłacone salda są z VAT i obejmują wszystkie daty.",
    weOweSuppliersThis: "Tyle jesteśmy winni dostawcom.",
    seeWhoWeOwe: "Zobacz, komu jesteśmy winni",
    youDontOweSuppliersAnything: "Nic nie jesteś winien ani winna dostawcom.",
    customersOweUsThis: "Tyle są nam winni klienci.",
    seeWhoOwesUs: "Zobacz, kto jest nam winien",
    customersDontOweYouAnything: "Klienci nic Ci nie są winni.",
    ofItemsMarkedAsNotFor:
      "{notForNurseryLeftOutNet} za pozycje oznaczone jako nie dla szkółki nie wlicza się do wydatków. Możesz to zmienić w Danych szkółki.",
    whereTheMoneyWent: "Na co poszły pieniądze",
    spendingCategories: "rodzaje wydatków",
    howSpendingInThisPeriodWas:
      "Jak wydatki z tego okresu dzielą się na to, co kupiono.",
    spendingByWhatWasBought: "Wydatki według rodzaju zakupu",
    monthlyLedger: "Zestawienie miesięczne",
    income2: "Przychody: {income}",
    spending2: "Wydatki: {spending}",
    difference2: "Różnica: {difference}",
    runningTotal2: "Suma narastająco: {runningNet}",
    showRecent6Months: "Pokaż ostatnie 6 miesięcy",
    showAllMonths: "Pokaż wszystkie miesiące",
    recentTakings: "Ostatnie wpływy",
    takings: "wpływy",
    noTakingsHaveBeenEnteredYet: "Nie wpisano jeszcze żadnych wpływów.",
    exportForYourAccountant: "Eksport dla księgowego",
    accountantExport: "Eksport dla księgowego",
    datesToExport: "Daty do eksportu",
    downloadForTheAccountantCsv: "Pobierz dla księgowego (CSV)",
  },
  losses: {
    uncountedTrays: {
      one: "{plants} + {count} niepoliczona skrzynka",
      few: "{plants} + {count} niepoliczone skrzynki",
      many: "{plants} + {count} niepoliczonych skrzynek",
      other: "{plants} + {count} niepoliczonych skrzynek",
    },
    uncountedTrays2: {
      one: "{count} niepoliczona skrzynka",
      few: "{count} niepoliczone skrzynki",
      many: "{count} niepoliczonych skrzynek",
      other: "{count} niepoliczonych skrzynek",
    },
  },
  costsToFillIn: {
    theListOfBatchesCouldntBe:
      "Nie udało się wczytać listy partii. Spróbuj ponownie za minutę.",
    theBatchesWillShowWhenTheres: "Partie pojawią się, gdy będzie zasięg.",
    someoneElseHasAlreadyAnsweredFor:
      "Ktoś inny podał już odpowiedź dla partii {traceabilityCode}, więc Twój wpis nie został zapisany, a partii nie ma już na tej liście.",
    theAnswerForBatchCouldntBe:
      "Nie udało się zapisać odpowiedzi dla partii {traceabilityCode}. Spróbuj ponownie za minutę.",
    batchIsSavedAsCostingNothing:
      "Zapisano, że partia {traceabilityCode} nic nie kosztowała.",
    theCostOfBatchIsSaved: "Koszt partii {traceabilityCode} jest zapisany.",
    sayThatNobodyKnowsWhatThis:
      "Zapisać, że nikt nie wie, ile kosztowała ta partia? Nie będzie uwzględniana w kosztach i zysku, a ponieważ nie jest teraz w żadnej skrzynce, nie da się tego później zmienić.",
    youveSaidNobodyKnowsWhatBatch:
      "Zapisano, że nikt nie wie, ile kosztowała partia {traceabilityCode}.",
    sayThatNobodyKnowsWhatAny: {
      one: "Zapisać, że nikt nie wie, ile kosztowała ta partia? Zostanie pominięta w kosztach i zysku. Jeśli jest jeszcze w skrzynce, możesz później dodać koszt z tej skrzynki.",
      few: "Zapisać, że nikt nie wie, ile kosztowały te {count} partie? Zostaną pominięte w kosztach i zysku. Jeśli któraś jest jeszcze w skrzynce, możesz później dodać koszt z tej skrzynki.",
      many: "Zapisać, że nikt nie wie, ile kosztowało tych {count} partii? Zostaną pominięte w kosztach i zysku. Jeśli któraś jest jeszcze w skrzynce, możesz później dodać koszt z tej skrzynki.",
      other:
        "Zapisać, że nikt nie wie, ile kosztowało tych {count} partii? Zostaną pominięte w kosztach i zysku. Jeśli któraś jest jeszcze w skrzynce, możesz później dodać koszt z tej skrzynki.",
    },
    thoseAnswersCouldntBeSavedPlease:
      "Nie udało się zapisać tych odpowiedzi. Spróbuj ponownie za minutę.",
    nothingWasChangedBecauseSomeoneHad:
      "Nic się nie zmieniło, bo dla każdej z nich ktoś już podał odpowiedź.",
    youveSaidNobodyKnowsWhatThose: {
      one: "Zapisano, że nikt nie wie, ile kosztowała ta partia.",
      few: "Zapisano, że nikt nie wie, ile kosztowały te {count} partie.",
      many: "Zapisano, że nikt nie wie, ile kosztowało tych {count} partii.",
      other: "Zapisano, że nikt nie wie, ile kosztowało tych {count} partii.",
    },
    backToFigures: "Wróć do Wyników",
    costsToFillIn: "Koszty do uzupełnienia",
    everyBatchHasACostOr:
      "Każda partia ma koszt albo zapisano, że nie jest znany.",
    theseBatchesHaveNoCostYet:
      "Te partie nie mają jeszcze kosztu. Dla każdej wpisz, ile z VAT kosztowały nasiona lub rośliny, albo zapisz, że nic nie kosztowały lub że nie wiesz. Przy partii z nasion te dwie odpowiedzi potwierdzają też, że były to własne lub pozostałe nasiona bez faktury od dostawcy. Partia o nieznanym koszcie jest pominięta w kosztach i zysku.",
    batchesHaveNoCostYet: {
      one: "1 partia nie ma jeszcze kosztu.",
      few: "{count} partie nie mają jeszcze kosztu.",
      many: "{count} partii nie ma jeszcze kosztu.",
      other: "{count} partii nie ma jeszcze kosztu.",
    },
    saveTheCost: "Zapisz koszt",
    sayWhereItCameFrom: "Podaj, skąd pochodzi",
    itCostNothing: "Nic nie kosztowało",
    iDontKnow: "Nie wiem",
    iDontKnowWhatAnyOf: "Nie znam kosztu żadnej z nich",
  },
  seasonalCashChart: {
    backToZeroOrAbove: "Znów na zerze lub powyżej: {month}",
    lowestPoint: "Najniższy punkt: {runningNet}",
    incomeAndSpending: "Przychody i wydatki",
    incomeAndSpending2: "przychody i wydatki",
    chartLegend: "Legenda wykresu",
    income: "Przychody",
    spending: "Wydatki",
    runningTotal: "Suma narastająco",
    noIncomeOrSpendingHasBeen:
      "Nie zapisano jeszcze żadnych przychodów ani wydatków. Dodaj wpływy z dnia lub fakturę od dostawcy, aby zobaczyć tu sprzedaż i wydatki.",
    nothingWasRecordedInThisPeriod:
      "W tym okresie nic jeszcze nie zapisano. Wybierz „Od początku”, aby zobaczyć wcześniejsze miesiące.",
    incomeAndSpendingByMonth: "Przychody i wydatki według miesiąca",
    incomeSpendingRunningTotal:
      "{month}: przychody {income}, wydatki {spending}, suma narastająco {runningNet}",
    lowestPoint2: "Najniższy punkt",
    backToZeroOrAbove2: "Znów na zerze lub powyżej",
    previousMonth: "Poprzedni miesiąc",
    nextMonth: "Następny miesiąc",
    monthDifference: "Różnica w miesiącu",
  },
  figures: {
    about: "około {percent}",
    plant: "Roślina",
    started: "Rozpoczęte",
    germination: "Wschody",
    survival: "Przeżywalność",
    lost: "Strata",
    counted: "Liczenie +/−",
    sold: "Sprzedano",
    growingNow: "Teraz w uprawie",
    survivalBySupplier: "Przeżywalność według dostawcy",
    supplier: "Dostawca",
    survivalByPlace: "Przeżywalność według miejsca",
    place: "Miejsce",
    arrived: "Przyjęto",
    lostThere: "Straty w tym miejscu",
    survivalByPlace2: "przeżywalność według miejsca",
    survivalByMonthStarted: "Przeżywalność według miesiąca rozpoczęcia",
    month: "Miesiąc",
    growingFiguresCouldntBeLoadedJust:
      "Nie udało się wczytać wyników uprawy. Spróbuj ponownie za chwilę.",
    figures: "Wyniki",
    howThePlantsAreGrowing: "Jak rosną rośliny",
    workingOutTheGrowingFigures: "Obliczanie wyników uprawy…",
    thereAreNoGrowingFiguresYet:
      "Nie ma jeszcze wyników uprawy. Gdy zaczniesz partie i zapiszesz wschody, straty i sprzedaż, ta strona pokaże, ile każda roślina kosztowała i przyniosła oraz jak dobrze przeżyła.",
    startABatch: "Rozpocznij partię",
    germinationAndSurvivalForEachPlant:
      "Wschody i przeżywalność każdej rośliny",
    lossesByReason: "Straty według przyczyny",
    plantsLostByReason: "Utracone rośliny według przyczyny",
    seeTheNumbers: "Zobacz liczby",
    eachPlant: "Każda roślina",
    stockCountAdjustments: "Korekty po liczeniu",
  },
  traceCost: {
    whatThisBatchCostCouldntBe: "Nie udało się wczytać kosztu tej partii.",
    whatThisBatchCostWillShow:
      "Koszt tej partii pojawi się, gdy będzie zasięg.",
    whatItCostAndTook: "Ile kosztowała i przyniosła",
    showWhatItCost: "Pokaż, ile kosztowała i przyniosła",
    hideWhatItCost: "Ukryj, ile kosztowała i przyniosła",
    nothingHasBeenSpentOnThis: "Na tę partię nic jeszcze nie wydano.",
  },
  batchCosting: {
    theCostsCouldntBeFetchedJust: "Nie udało się wczytać kosztów.",
    costsAndTakingsWillShowWhen:
      "Koszty i wpływy pojawią się, gdy będzie zasięg.",
    someoneChangedThatCostInThe:
      "W międzyczasie ktoś zmienił ten koszt. Tak wygląda to teraz.",
    thatCostCouldntBeSavedPlease:
      "Nie udało się zapisać tego kosztu. Sprawdź go i spróbuj ponownie.",
    saved: "Zapisano.",
    theCostIsChanged: "Koszt został zmieniony.",
    theCostIsAdded: "Koszt został dodany.",
    theCostIsSaved: "Koszt został zapisany.",
    theVatIsSaved: "VAT został zapisany.",
    removeForItStaysInThe:
      "Usunąć {amountPaid} za {note}? Wpis zostanie na liście wcześniejszych odpowiedzi.",
    theCostIsRemoved: "Koszt został usunięty.",
    changeTheCost: "Zmień koszt",
    changeTheVat: "Zmień VAT",
    costsAndTakings: "Koszty i wpływy",
    batch: "Partia {traceabilityCode}",
    whatItCost: "Ile kosztowała",
    addWhatItCost: "Dodaj koszt",
    iDontKnowWhatItCost: "Nie wiem, ile kosztowało",
    whatBatchCost: "Koszt partii {traceabilityCode}",
    what: "Co",
    theFiguresThatCount: ", kwoty, które się liczą",
    withVat: "Z VAT{theFiguresThatCount}",
    beforeVat: "Netto",
    beforeVat2: "Bez VAT{theFiguresThatCount}",
    withVat2: "Brutto",
    notKnown: "Nieznane",
    noAnswerYet: "Brak odpowiedzi",
    goToSupplierInvoices: "Przejdź do Faktur od dostawców",
    potsAndCompost: "Doniczki i podłoże",
    notCounted: "Nie policzono",
    goToPotSizes: "Przejdź do Rozmiarów doniczek",
    altogether: "Łącznie",
    addAnotherCost: "Dodaj inny koszt",
    howMuchVatWasInThis: "Ile VAT było w tym koszcie?",
    theStandardRate: "Stawka podstawowa, {standardRate}%",
    theReducedRate: "Stawka obniżona, {reducedRate}%",
    noneASellerWhoIsntRegistered:
      "Wcale. Sprzedawca niezarejestrowany do VAT go nie nalicza.",
    isThePriceWithTheVat: "Czy {amountPaid} to cena z VAT?",
    yesItsWhatWasPaid: "Tak, tyle zapłacono.",
    noItsThePriceBeforeVat: "Nie, to cena bez VAT.",
    saveTheVat: "Zapisz VAT",
    changeThisCost: "Zmień ten koszt",
    whatWasIt: "Co to było?",
    whatDidItCostWithVat: "Ile to kosztowało z VAT? (£)",
    theyCostNothingBecauseTheyWere: "Nic nie kosztowały, bo to prezent.",
    itCostNothingBecauseItWas:
      "Nic nie kosztowało, bo to własne nasiona lub prezent.",
    addThisCost: "Dodaj ten koszt",
    saveTheCost: "Zapisz koszt",
    whatEachPlantHasCost: "Ile kosztowała każda roślina",
    whatItHasTaken: "Ile przyniosła",
    earlierAnswers: "Wcześniejsze odpowiedzi",
  },
  addCost: {
    theCostIsKeptOnThis:
      "Koszt jest zapisany na tym urządzeniu i zostanie wysłany, gdy będzie zasięg.",
    whatDidItCost: "Ile to kosztowało?",
    putInWhatWasPaidFor:
      "Wpisz, ile zapłacono za wszystkie razem z VAT, a nie cenę jednej.",
    putInWhatWasPaidFor2:
      "Wpisz, ile zapłacono za nasiona wysiane w tej partii, z VAT, tak jak podano na torebce lub paragonie. Jeśli wysiano tylko część torebki, wpisz mniej więcej tę część ceny.",
    saveTheCost: "Zapisz koszt",
  },
} as const;
