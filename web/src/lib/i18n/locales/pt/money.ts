export const money = {
  costs: {
    whatItCost: {
      seed: "Custo da semente",
      plants: "Custo das plantas",
      cuttings: "Custo das estacas",
    },
    noVatEither: {
      seed: "Esta planta não tem IVA, por isso considera-se que a semente também não.",
      plants:
        "Esta planta não tem IVA, por isso considera-se que as plantas compradas também não.",
      cuttings:
        "Esta planta não tem IVA, por isso considera-se que as estacas também não.",
      cost: "Esta planta não tem IVA, por isso considera-se que o custo também não.",
    },
    addedCostOf: {
      seed: "{name} adicionou o custo da semente a {day}.",
      plants: "{name} adicionou o custo das plantas a {day}.",
      cuttings: "{name} adicionou o custo das estacas a {day}.",
      cost: "{name} adicionou isto a {day}.",
    },
    saidItCostNothing: {
      seed: "{name} indicou a {day} que a semente não custou nada.",
      plants: "{name} indicou a {day} que as plantas não custaram nada.",
      cuttings: "{name} indicou a {day} que as estacas não custaram nada.",
    },
    nobodyKnows: {
      seed: "Indicou que ninguém sabe quanto custou a semente, por isso este lote não tem total.",
      plants:
        "Indicou que ninguém sabe quanto custaram as plantas, por isso este lote não tem total.",
      cuttings:
        "Indicou que ninguém sabe quanto custaram as estacas, por isso este lote não tem total.",
    },
    fromSupplierInvoice: {
      seed: "A semente vem da fatura de {supplier} de {day}, que indica o custo e o IVA.",
      plants:
        "As plantas vêm da fatura de {supplier} de {day}, que indica o custo e o IVA.",
      cuttings:
        "As estacas vêm da fatura de {supplier} de {day}, que indica o custo e o IVA.",
    },
    nobodyHasSaid: {
      seed: "Ninguém indicou quanto custou a semente deste lote, por isso não é possível calcular quanto custou o lote.",
      plants:
        "Ninguém indicou quanto custaram as plantas deste lote, por isso não é possível calcular quanto custou o lote.",
      cuttings:
        "Ninguém indicou quanto custaram as estacas deste lote, por isso não é possível calcular quanto custou o lote.",
    },
    rowNames: {
      seed: "Semente",
      plants: "Plantas",
      cuttings: "Estacas",
    },
    nobodyHasSaidYet: {
      seed: "Ainda ninguém indicou quanto custou a semente, por isso não há total. Pode adicioná-lo em Custos por preencher, dentro de Números.",
      plants:
        "Ainda ninguém indicou quanto custaram as plantas, por isso não há total. Pode adicioná-lo em Custos por preencher, dentro de Números.",
      cuttings:
        "Ainda ninguém indicou quanto custaram as estacas, por isso não há total. Pode adicioná-lo em Custos por preencher, dentro de Números.",
    },
    saidNobodyKnows: {
      seed: "Indicou que ninguém sabe quanto custou a semente.",
      plants: "Indicou que ninguém sabe quanto custaram as plantas.",
      cuttings: "Indicou que ninguém sabe quanto custaram as estacas.",
    },
    whatCostWithVat: {
      seed: "Custo da semente com IVA (£)",
      plants: "Custo das plantas com IVA (£)",
      cuttings: "Custo das estacas com IVA (£)",
    },
    whatWentIn: {
      seed: "Os custos são o que se gastou nas plantas: a semente, os vasos, o substrato e o que mais for adicionado aqui. As receitas são o valor por que foram vendidas. Salários, aquecimento e renda ficam de fora.",
      plants:
        "Os custos são o que se gastou nas plantas: a compra das plantas, os vasos, o substrato e o que mais for adicionado aqui. As receitas são o valor por que foram vendidas. Salários, aquecimento e renda ficam de fora.",
      cuttings:
        "Os custos são o que se gastou nas plantas: as estacas, os vasos, o substrato e o que mais for adicionado aqui. As receitas são o valor por que foram vendidas. Salários, aquecimento e renda ficam de fora.",
    },
    whatDidItCost: {
      seed: "Quanto custou esta semente? (£)",
      plants: "Quanto custaram estas plantas ao todo? (£)",
      cuttings: "Quanto custaram estas estacas? (£)",
    },
    batchCost: {
      seed: "Custo da semente do lote {code}",
      plants: "Custo das plantas do lote {code}",
      cuttings: "Custo das estacas do lote {code}",
    },
    replaced: {
      replacedAmount: "Substituído: {amount}, adicionado por {name} a {day}.",
      replacedAmountFor:
        "Substituído: {amount} de {note}, adicionado por {name} a {day}.",
      removedAmount: "Removido: {amount}, adicionado por {name} a {day}.",
      removedAmountFor:
        "Removido: {amount} de {note}, adicionado por {name} a {day}.",
      saidNothing: "Substituído: {name} indicou a {day} que não custou nada.",
      saidNotKnown:
        "Substituído: {name} indicou a {day} que ninguém sabe quanto custou.",
      removedCost: "Substituído: {name} removeu o custo a {day}.",
    },
    pots: {
      oneSize: {
        one: "É {count} planta em {size} a {withVat} com IVA, ou seja, {beforeVat} sem IVA.",
        other:
          "São {count} plantas em {size} a {withVat} cada com IVA, ou seja, {beforeVat} sem IVA.",
      },
      size: {
        one: "{count} planta foi envasada em {size} a {withVat} com IVA, ou seja, {beforeVat} sem IVA.",
        other:
          "{count} plantas foram envasadas em {size} a {withVat} cada com IVA, ou seja, {beforeVat} sem IVA.",
      },
      oneSizeAbout: {
        one: "É {count} planta em {size} a {withVat} com IVA, ou seja, cerca de {beforeVat} sem IVA.",
        other:
          "São {count} plantas em {size} a {withVat} cada com IVA, ou seja, cerca de {beforeVat} sem IVA.",
      },
      sizeAbout: {
        one: "{count} planta foi envasada em {size} a {withVat} com IVA, ou seja, cerca de {beforeVat} sem IVA.",
        other:
          "{count} plantas foram envasadas em {size} a {withVat} cada com IVA, ou seja, cerca de {beforeVat} sem IVA.",
      },
    },
    altogether: {
      same: "Ao todo custou {withVat}, o mesmo com e sem IVA.",
      withVatFirst: "Ao todo custou {withVat} com IVA, ou {beforeVat} sem IVA.",
      beforeVatFirst:
        "Ao todo custou {beforeVat} sem IVA, ou {withVat} com IVA.",
    },
    allLost: {
      same: "Perderam-se todas as plantas deste lote, e com elas todo o custo: {withVat}, o mesmo com e sem IVA.",
      withVatFirst:
        "Perderam-se todas as plantas deste lote, e com elas todo o custo: {withVat} com IVA, ou {beforeVat} sem IVA.",
      beforeVatFirst:
        "Perderam-se todas as plantas deste lote, e com elas todo o custo: {beforeVat} sem IVA, ou {withVat} com IVA.",
    },
    eachPlant: {
      same: {
        one: "{count} planta ainda cresce ou foi vendida, por isso custou cerca de {withVat}, o mesmo com e sem IVA.",
        other:
          "{count} plantas ainda crescem ou foram vendidas, por isso cada uma custou cerca de {withVat}, o mesmo com e sem IVA.",
      },
      withVatFirst: {
        one: "{count} planta ainda cresce ou foi vendida, por isso custou cerca de {withVat} com IVA, ou cerca de {beforeVat} sem IVA.",
        other:
          "{count} plantas ainda crescem ou foram vendidas, por isso cada uma custou cerca de {withVat} com IVA, ou cerca de {beforeVat} sem IVA.",
      },
      beforeVatFirst: {
        one: "{count} planta ainda cresce ou foi vendida, por isso custou cerca de {beforeVat} sem IVA, ou cerca de {withVat} com IVA.",
        other:
          "{count} plantas ainda crescem ou foram vendidas, por isso cada uma custou cerca de {beforeVat} sem IVA, ou cerca de {withVat} com IVA.",
      },
    },
    lost: {
      same: {
        one: "Perdeu-se {count}. Tinha custado cerca de {withVat}, o mesmo com e sem IVA.",
        other:
          "Perderam-se {count}. Ao todo tinham custado cerca de {withVat}, o mesmo com e sem IVA.",
      },
      withVatFirst: {
        one: "Perdeu-se {count}. Tinha custado cerca de {withVat} com IVA, ou cerca de {beforeVat} sem IVA.",
        other:
          "Perderam-se {count}. Ao todo tinham custado cerca de {withVat} com IVA, ou cerca de {beforeVat} sem IVA.",
      },
      beforeVatFirst: {
        one: "Perdeu-se {count}. Tinha custado cerca de {beforeVat} sem IVA, ou cerca de {withVat} com IVA.",
        other:
          "Perderam-se {count}. Ao todo tinham custado cerca de {beforeVat} sem IVA, ou cerca de {withVat} com IVA.",
      },
    },
    takings: {
      invoiced: {
        one: "Vendeu-se {count} com fatura por {amount}.",
        other: "Venderam-se {count} com fatura por {amount}.",
      },
      fromTrays: {
        one: "Vendeu-se {count} do tabuleiro por {amount}.",
        other: "Venderam-se {count} do tabuleiro por {amount}.",
      },
      invoicedBeforeVat: {
        one: "Vendeu-se {count} com fatura por {amount} sem IVA.",
        other: "Venderam-se {count} com fatura por {amount} sem IVA.",
      },
      fromTraysBeforeVat: {
        one: "Vendeu-se {count} do tabuleiro por {amount} sem IVA.",
        other: "Venderam-se {count} do tabuleiro por {amount} sem IVA.",
      },
      noPrice: {
        one: "Vendeu-se {count} do tabuleiro sem registar o preço, por isso não está nas receitas.",
        other:
          "Venderam-se {count} do tabuleiro sem registar o preço, por isso não estão nas receitas.",
      },
      moreWithNoPrice: {
        one: "Vendeu-se mais {count} do tabuleiro sem registar o preço, por isso não está nas receitas.",
        other:
          "Venderam-se mais {count} do tabuleiro sem registar o preço, por isso não estão nas receitas.",
      },
    },
    soFar: {
      finishedCostNothing:
        "Este lote terminou. Rendeu {taken} e não custou nada, por isso deu {made} de lucro.",
      takenOnly: {
        alone:
          "Rendeu {taken} e não custou nada, por isso já deu {made} de lucro.",
        stillToSell: {
          one: "Rendeu {taken} e não custou nada, por isso já deu {made} de lucro, com {count} planta por vender.",
          other:
            "Rendeu {taken} e não custou nada, por isso já deu {made} de lucro, com {count} plantas por vender.",
        },
      },
      beforeVat: {
        finishedMade:
          "Este lote terminou. Rendeu {taken} e custou {cost}, ambos sem IVA, por isso deu {made} de lucro.",
        finishedLost:
          "Este lote terminou. Rendeu {taken} e custou {cost}, ambos sem IVA, por isso deu {lost} de prejuízo.",
        finishedEven:
          "Este lote terminou. Rendeu {taken} e custou {cost}, ambos sem IVA, por isso não deu lucro nem prejuízo.",
        costOnly: {
          alone: "Até agora custou {cost} sem IVA.",
          stillToSell: {
            one: "Até agora custou {cost} sem IVA, com {count} planta por vender.",
            other:
              "Até agora custou {cost} sem IVA, com {count} plantas por vender.",
          },
        },
        made: {
          alone:
            "Rendeu {taken} e custou {cost}, ambos sem IVA, por isso já deu {made} de lucro.",
          stillToSell: {
            one: "Rendeu {taken} e custou {cost}, ambos sem IVA, por isso já deu {made} de lucro, com {count} planta por vender.",
            other:
              "Rendeu {taken} e custou {cost}, ambos sem IVA, por isso já deu {made} de lucro, com {count} plantas por vender.",
          },
        },
        notYet: {
          alone: "Até agora custou {cost} e rendeu {taken}, ambos sem IVA.",
          stillToSell: {
            one: "Até agora custou {cost} e rendeu {taken}, ambos sem IVA, com {count} planta por vender.",
            other:
              "Até agora custou {cost} e rendeu {taken}, ambos sem IVA, com {count} plantas por vender.",
          },
        },
      },
      withVat: {
        finishedMade:
          "Este lote terminou. Rendeu {taken} e custou {cost} com IVA, por isso deu {made} de lucro.",
        finishedLost:
          "Este lote terminou. Rendeu {taken} e custou {cost} com IVA, por isso deu {lost} de prejuízo.",
        finishedEven:
          "Este lote terminou. Rendeu {taken} e custou {cost} com IVA, por isso não deu lucro nem prejuízo.",
        costOnly: {
          alone: "Até agora custou {cost} com IVA.",
          stillToSell: {
            one: "Até agora custou {cost} com IVA, com {count} planta por vender.",
            other:
              "Até agora custou {cost} com IVA, com {count} plantas por vender.",
          },
        },
        made: {
          alone:
            "Rendeu {taken} e custou {cost} com IVA, por isso já deu {made} de lucro.",
          stillToSell: {
            one: "Rendeu {taken} e custou {cost} com IVA, por isso já deu {made} de lucro, com {count} planta por vender.",
            other:
              "Rendeu {taken} e custou {cost} com IVA, por isso já deu {made} de lucro, com {count} plantas por vender.",
          },
        },
        notYet: {
          alone: "Até agora custou {cost} com IVA e rendeu {taken}.",
          stillToSell: {
            one: "Até agora custou {cost} com IVA e rendeu {taken}, com {count} planta por vender.",
            other:
              "Até agora custou {cost} com IVA e rendeu {taken}, com {count} plantas por vender.",
          },
        },
      },
    },
    about: "cerca de {money}",
    pleasePutTheCostInAs:
      "Escreva o custo em libras e pence, por exemplo 2.99.",
    nobodyHasSaidHowMuchOf:
      "Ninguém indicou quanto era IVA, por isso considera-se que inclui IVA a {rate}.",
    youSaidThereWasNoVat:
      "Indicou que não tinha IVA, por isso os dois valores são iguais.",
    youSaidItIncludedVatAt: "Indicou que incluía IVA a {rate}.",
    youSaidWasThePriceBefore:
      "Indicou que {amountPaid} era o preço sem IVA, e foi acrescentado IVA a {rate}.",
    theseWereCuttingsTakenHereSo:
      "São estacas colhidas aqui, por isso a compra não custou nada.",
    someOfTheSeedIsStill:
      "{from} Ainda há semente no armazém de sementes, por isso esta é a parte do custo deste lote.",
    otherBatchesWereStartedFromThe:
      "{from} Outros lotes vieram da mesma fatura de fornecedor e ainda há semente no armazém de sementes, por isso o custo é repartido por todos.",
    otherBatchesWereStartedFromThe2:
      "{from} Outros lotes vieram da mesma fatura de fornecedor e ainda há semente no armazém de sementes, por isso esta é a parte do custo deste lote.",
    otherBatchesWereStartedFromThe3:
      "{from} Outros lotes vieram da mesma fatura de fornecedor, por isso o custo é repartido em partes iguais, porque um foi semeado sem contar.",
    otherBatchesWereStartedFromThe4:
      "{from} Outros lotes vieram da mesma fatura de fornecedor, por isso esta é a parte do custo deste lote, conforme as plantas com que cada um começou.",
    theSupplierInvoiceNowGivesThis:
      "A fatura de fornecedor já indica o custo deste lote, por isso a resposta de {addedAt}, de que não custou nada, deixou de contar.",
    theSupplierInvoiceNowGivesThis2:
      "A fatura de fornecedor já indica o custo deste lote, por isso o valor de {amountPaid} escrito a {addedAt} deixou de contar.",
    withNoVat: "{paid} sem IVA",
    includingVatAt: "{paid} com IVA a {rate} incluído",
    beforeVatAt: "{paid} mais IVA a {rate}",
    somethingElse: "Outra coisa: {note}",
    theNurseryIsRegisteredForVat:
      "O viveiro está registado para efeitos de IVA, por isso pode recuperar o IVA das compras. Contam os valores sem IVA; os valores com IVA servem para comparar.",
    theNurseryIsntRegisteredForVat:
      "O viveiro não está registado para efeitos de IVA, por isso não pode recuperar o IVA das compras. Contam os valores com IVA; os valores sem IVA servem para comparar.",
    thatMakesItWithVatAnd: "Dá {withVat} com IVA e {beforeVat} sem IVA.",
    batch: "{commonName}, lote {traceabilityCode}",
    itIsntInATrayNow: "Agora não está em nenhum tabuleiro.",
    itsInTrays: {
      one: "Está no tabuleiro {trays}.",
      other: "Está nos tabuleiros {trays}.",
    },
    itArrivedOnAndIsntIn:
      "Chegou a {day} e agora não está em nenhum tabuleiro.",
    itArrivedOnAndIsIn: {
      one: "Chegou a {day} e está no tabuleiro {trays}.",
      other: "Chegou a {day} e está nos tabuleiros {trays}.",
    },
    itWasSownOnAndIsnt:
      "Foi semeado a {day} e agora não está em nenhum tabuleiro.",
    itWasSownOnAndIs: {
      one: "Foi semeado a {day} e está no tabuleiro {trays}.",
      other: "Foi semeado a {day} e está nos tabuleiros {trays}.",
    },
    potsAndCompostForArentCounted: {
      one: "Os vasos e o substrato de {missing} não são contados, porque esse tamanho não tem custo de envasamento definido.",
      other:
        "Os vasos e o substrato de {missing} não são contados, porque esses tamanhos não têm custo de envasamento definido.",
    },
    plantsWerePottedWithNoPot: {
      one: "1 planta foi envasada sem registar o tamanho do vaso, por isso o vaso não é contado.",
      other:
        "{count} plantas foram envasadas sem registar o tamanho do vaso, por isso os vasos não são contados.",
    },
    thesePlantsHaventBeenCountedYet:
      "Estas plantas ainda não foram contadas, por isso não é possível repartir o custo por elas.",
    nothingHasBeenSpentOnThis:
      "Não se gastou nada neste lote, por isso as plantas não custaram nada.",
    noneOfThisBatchsPlantsAre:
      "Já não há plantas deste lote por quem repartir o custo.",
    n1FewerWasFoundAtA:
      "Numa contagem encontrou-se 1 a menos. Não conta como perdida.",
    fewerWereFoundAtAStock:
      "Numa contagem encontraram-se {value} a menos. Não contam como perdidas.",
    moreWereFoundAtAStock: {
      one: "Numa contagem encontrou-se 1 a mais do que o registado, por isso também partilha o custo.",
      other:
        "Numa contagem encontraram-se {count} a mais do que o registado, por isso também partilham o custo.",
    },
    nothingFromThisBatchHasBeen: "Ainda não se vendeu nada deste lote.",
    alreadyCounted: "Isso já está contado no custo de cada planta.",
  },
  moneyFigures: {
    till: {
      ThisYear:
        "A caixa recebeu {taken} este ano. As vendas registadas nos tabuleiros somaram {trays} no mesmo período.",
      LastYear:
        "A caixa recebeu {taken} no ano passado. As vendas registadas nos tabuleiros somaram {trays} no mesmo período.",
      All: "A caixa recebeu {taken} ao todo, e as vendas registadas nos tabuleiros somaram {trays}.",
    },
    startedThisYear: "Começados este ano",
    startedLastYear: "Começados no ano passado",
    allOfThem: "Todas",
    notKnownYet: "Ainda não se sabe",
    withVat: "{pair} com IVA",
    beforeVat: "{pair} sem IVA",
    soFar: "{amount} até agora",
    batchesHaveNoCostYetSo: {
      one: "1 lote ainda não tem custo, por isso os números da sua planta estão incompletos.",
      other:
        "{count} lotes ainda não têm custo, por isso os números das suas plantas estão incompletos.",
    },
    whatWasSpentAndMadeSo:
      "O gasto e o lucro até agora contam só os lotes que têm custo.",
    batchesAreLeftOutOfThe: {
      one: "1 lote fica fora dos custos e do lucro porque ninguém sabe quanto custou. O que rendeu continua a contar.",
      other:
        "{count} lotes ficam fora dos custos e do lucro porque ninguém sabe quanto custaram. O que renderam continua a contar.",
    },
    noBatchesHaveBeenStartedThis:
      "Ainda não foi começado nenhum lote este ano.",
    noBatchesWereStartedLastYear:
      "Não foi começado nenhum lote no ano passado.",
    nothingHasACostOrA: "Ainda não há custos nem vendas registados.",
    ofTheseTakingsIsFromPlants:
      "{unbatched} destas receitas vêm de plantas vendidas sem dizer de que lote, por isso contam para a planta mas não para nenhum lote.",
    ofTheTakingsForIsFrom:
      "{unbatched} das receitas de {commonName} vêm de plantas vendidas sem dizer de que lote, por isso contam para a planta mas não para nenhum lote.",
    takenFromPlants: "recebido com plantas",
    spentOnWhatWentIntoThem: "gasto a produzi-las",
    spentSoFarOnWhatWent: "gasto até agora a produzi-las",
    whatWasSpentOnWhatWent: "Ainda não se sabe quanto se gastou a produzi-las.",
    whatWasMadeIsntKnownYet: "Ainda não se sabe qual foi o lucro.",
    moreSpentThanTaken: "gasto a mais do que recebido",
    moreSpentThanTakenSoFar: "gasto a mais do que recebido até agora",
    madeSoFar: "de lucro até agora",
    countingOnlyBatchesWithAKnown: "só os lotes com custo conhecido",
    wentOnPlantsThatWereLost: "gasto em plantas perdidas",
    whatWentOnPlantsThatWere:
      "Ainda não se sabe quanto se gastou em plantas perdidas.",
    theCostAndProfitFiguresCouldnt:
      "Não foi possível carregar os valores de custos e lucro. Tente de novo daqui a pouco.",
    costWithVat: "Custo com IVA",
    costBeforeVat: "Custo sem IVA",
    plant: "Planta",
    batches: "Lotes",
    sold: "Vendido",
    takings: "Receitas",
    theFiguresThatCount: "os valores que contam",
    profit: "Lucro",
    costForEachPlant: "Custo por planta",
    lostPlantsHadCost: "Custo das plantas perdidas",
    cost: "Custo",
    byYearStarted: "Por ano de início",
    takingsByYearStarted: "Receitas por ano de início",
    yearStarted: "Ano de início",
    bySupplier: "Por fornecedor",
    takingsBySupplier: "Receitas por fornecedor",
    supplier: "Fornecedor",
    exVat: "sem IVA {cost}",
    incVat: "com IVA {cost}",
    whatThePlantsCostAndMade: "Quanto custaram e renderam as plantas",
    batchesToCount: "Lotes a contar",
    workingOutTheFigures: "A calcular os valores…",
    lostPlantsValue: "valor das plantas perdidas",
    goToCostsToFillIn: "Ir para Custos por preencher",
    whatEachPlantCostAndMade: "Quanto custou e rendeu cada planta",
    seeTheNumbers: "Ver os números",
    eachPlant: "Cada planta",
    downloadTheseFiguresCsv: "Descarregar estes valores (CSV)",
  },
  money: {
    incomeLogged: {
      last12Months: "Entradas registadas (últimos 12 meses)",
      taxYear: "Entradas registadas (este ano fiscal)",
      calendarYear: "Entradas registadas (este ano civil)",
      allTime: "Entradas registadas (todos os meses registados)",
    },
    spendingLogged: {
      last12Months: "Despesas registadas (últimos 12 meses)",
      taxYear: "Despesas registadas (este ano fiscal)",
      calendarYear: "Despesas registadas (este ano civil)",
      allTime: "Despesas registadas (todos os meses registados)",
    },
    owedOnBills: {
      one: "Devemos isto a fornecedores, por {count} fatura de fornecedor por pagar.",
      other:
        "Devemos isto a fornecedores, por {count} faturas de fornecedor por pagar.",
    },
    owedOnInvoices: {
      one: "Os clientes devem-nos isto, por {count} fatura de venda por pagar.",
      other:
        "Os clientes devem-nos isto, por {count} faturas de venda por pagar.",
    },
    last12Months: "Últimos 12 meses",
    thisTaxYear: "Este ano fiscal",
    thisCalendarYear: "Este ano civil",
    allTime: "Desde o início",
    allDates: "Todas as datas",
    thisTaxYear6AprTo: "Este ano fiscal (6 abr a 5 abr)",
    lastTaxYear6AprTo: "O ano fiscal passado (6 abr a 5 abr)",
    thisQuarter: "Este trimestre",
    lastQuarter: "O trimestre passado",
    excludingVat: "Sem IVA",
    includingVat: "Com IVA",
    compostPotsAndSundries: "Substrato, vasos e material diverso",
    seeds: "Sementes",
    boughtInPlants: "Plantas compradas",
    inTheLast12Months: "Nos últimos 12 meses",
    inThisTaxYear: "Neste ano fiscal",
    inThisCalendarYear: "Neste ano civil",
    acrossAllRecordedMonths: "Em todos os meses registados",
    tradeInvoicesAndSupplierInvoicesExclude:
      "As faturas de venda e de fornecedor estão sem IVA. As receitas de caixa ficam como foram escritas, porque não se sabe que parte é IVA. Os totais que as incluem podem ainda conter IVA.",
    tradeInvoicesAndSupplierInvoicesInclude:
      "As faturas de venda e de fornecedor estão com IVA. As receitas de caixa aparecem como foram escritas.",
    theNurseryIsntRegisteredForVat:
      "O viveiro não está registado para efeitos de IVA, por isso os valores abaixo incluem o IVA pago nas faturas de fornecedor, porque não pode ser recuperado.",
    youAreComparingSupplierInvoicesBefore:
      "Está a comparar faturas de fornecedor sem IVA. Mude para Com IVA para ver o custo total.",
    moneyFiguresCouldntBeLoadedJust:
      "Não foi possível carregar os valores das finanças. Tente de novo daqui a pouco.",
    takingsSaved: "{amount} guardado para {day}.",
    takingsAreAlreadyEnteredForThat:
      "Já há receitas registadas para esse dia. Anule-as primeiro se precisar de as escrever de novo.",
    pleaseCheckTheDateAndAmount: "Verifique a data e o valor.",
    day: "Dia",
    taken: "Recebido",
    notes: "Notas",
    month: "Mês",
    income: "Entradas",
    spending: "Despesas",
    difference: "Diferença",
    runningTotal: "Total acumulado",
    voidTheTakingsFor: "Anular as receitas de {takenOn}?",
    thoseTakingsCouldntBeVoidedJust:
      "Não foi possível anular essas receitas. Tente de novo.",
    voidTheTakingsFor2: "Anular as receitas de {takenOn}",
    void: "Anular",
    money: "Finanças",
    moneyFigures: "valores das finanças",
    salesAndSpendingUseTheDates:
      "As vendas e as despesas usam as datas das faturas de venda, das faturas de fornecedor, das notas de crédito e dos registos de caixa. As datas de pagamento podem ser outras.",
    addADaysTakings: "Adicionar as receitas de um dia",
    date: "Data",
    amountTaken: "Valor recebido (£)",
    saveTakings: "Guardar receitas",
    ukVatRegistrationThreshold: "Limite de registo do IVA no Reino Unido",
    loggedSalesOverTheLast12:
      "As vendas registadas nos últimos 12 meses passam de £90,000",
    loggedSalesOverTheLast122:
      "As vendas registadas nos últimos 12 meses estão perto de £90,000",
    keepAnEyeOnThe90: "Esteja atento ao limite britânico do IVA de £90,000",
    salesLoggedInHortiplannerOverThe:
      "As vendas registadas no Hortiplanner nos últimos 12 meses somam {rolling12Income}. Só conta o que foi escrito aqui, não o dinheiro vivo nem outras receitas do negócio guardadas noutro lado. Compare a faturação total do negócio com o limite britânico de registo do IVA de £90,000 e fale com o contabilista se for preciso.",
    fromApril2027SoleTradersWith:
      "A partir de abril de 2027, os empresários em nome individual com rendimentos abrangidos acima de £30,000 também têm de usar o Making Tax Digital for Income Tax. Guarde os registos de impostos e IVA pelo menos 6 anos.",
    govUkRegisterForVat: "GOV.UK: registar-se para o IVA (em inglês)",
    govUkMakingTaxDigital: "GOV.UK: Making Tax Digital (em inglês)",
    ledgerViewOptions: "Opções do livro mensal",
    monthsToShow: "Meses a mostrar",
    vatOnFigures: "IVA nos valores",
    balancesNotPaidYetIncludeVat:
      "{vatRegistered} Os saldos por pagar incluem IVA e abrangem todas as datas.",
    weOweSuppliersThis: "Devemos isto a fornecedores.",
    seeWhoWeOwe: "Ver a quem devemos",
    youDontOweSuppliersAnything: "Não deve nada a fornecedores.",
    customersOweUsThis: "Os clientes devem-nos isto.",
    seeWhoOwesUs: "Ver quem nos deve",
    customersDontOweYouAnything: "Os clientes não lhe devem nada.",
    ofItemsMarkedAsNotFor:
      "{notForNurseryLeftOutNet} de artigos marcados como não sendo para o viveiro ficam fora das despesas. Pode contá-los em Dados do viveiro.",
    whereTheMoneyWent: "Para onde foi o dinheiro",
    spendingCategories: "tipos de despesa",
    howSpendingInThisPeriodWas:
      "Como as despesas deste período se dividiram pelo que comprou.",
    spendingByWhatWasBought: "Despesas por tipo de compra",
    monthlyLedger: "Livro mensal",
    income2: "Entradas: {income}",
    spending2: "Despesas: {spending}",
    difference2: "Diferença: {difference}",
    runningTotal2: "Total acumulado: {runningNet}",
    showRecent6Months: "Mostrar os últimos 6 meses",
    showAllMonths: "Mostrar todos os meses",
    recentTakings: "Receitas recentes",
    takings: "receitas",
    noTakingsHaveBeenEnteredYet: "Ainda não foram registadas receitas.",
    exportForYourAccountant: "Exportar para o contabilista",
    accountantExport: "Exportação para o contabilista",
    datesToExport: "Datas a exportar",
    downloadForTheAccountantCsv: "Descarregar para o contabilista (CSV)",
  },
  losses: {
    uncountedTrays: {
      one: "{plants} + {count} tabuleiro por contar",
      other: "{plants} + {count} tabuleiros por contar",
    },
    uncountedTrays2: {
      one: "{count} tabuleiro por contar",
      other: "{count} tabuleiros por contar",
    },
  },
  costsToFillIn: {
    theListOfBatchesCouldntBe:
      "Não foi possível carregar a lista de lotes. Tente de novo dentro de um minuto.",
    theBatchesWillShowWhenTheres: "Os lotes aparecem quando houver rede.",
    someoneElseHasAlreadyAnsweredFor:
      "Outra pessoa já respondeu pelo lote {traceabilityCode}, por isso o que escreveu não foi guardado e o lote já não está nesta lista.",
    theAnswerForBatchCouldntBe:
      "Não foi possível guardar a resposta do lote {traceabilityCode}. Tente de novo dentro de um minuto.",
    batchIsSavedAsCostingNothing:
      "Ficou guardado que o lote {traceabilityCode} não custou nada.",
    theCostOfBatchIsSaved: "O custo do lote {traceabilityCode} está guardado.",
    sayThatNobodyKnowsWhatThis:
      "Indicar que ninguém sabe quanto custou este lote? Fica fora dos valores de custos e lucro e, como agora não está em nenhum tabuleiro, depois não pode ser alterado.",
    youveSaidNobodyKnowsWhatBatch:
      "Indicou que ninguém sabe quanto custou o lote {traceabilityCode}.",
    sayThatNobodyKnowsWhatAny: {
      one: "Indicar que ninguém sabe quanto custou este lote? Fica fora dos valores de custos e lucro. Se ainda estiver num tabuleiro, pode adicionar o custo mais tarde a partir dele.",
      other:
        "Indicar que ninguém sabe quanto custaram estes {count} lotes? Ficam fora dos valores de custos e lucro. Aos que ainda estiverem num tabuleiro pode adicionar o custo mais tarde a partir dele.",
    },
    thoseAnswersCouldntBeSavedPlease:
      "Não foi possível guardar essas respostas. Tente de novo dentro de um minuto.",
    nothingWasChangedBecauseSomeoneHad:
      "Nada mudou, porque alguém já tinha respondido por todos.",
    youveSaidNobodyKnowsWhatThose: {
      one: "Indicou que ninguém sabe quanto custou esse lote.",
      other: "Indicou que ninguém sabe quanto custaram esses {count} lotes.",
    },
    backToFigures: "Voltar aos números",
    costsToFillIn: "Custos por preencher",
    everyBatchHasACostOr:
      "Todos os lotes têm custo, ou indicou que não se sabe.",
    theseBatchesHaveNoCostYet:
      "Estes lotes ainda não têm custo. Em cada um, escreva quanto custaram a semente ou as plantas com IVA, ou indique que não custou nada ou que não sabe. Num lote de semente, estas duas últimas respostas confirmam também que era semente própria ou de sobra, sem fatura de fornecedor. Um lote cujo custo não sabe fica fora dos valores de custos e lucro.",
    batchesHaveNoCostYet: {
      one: "1 lote ainda não tem custo.",
      other: "{count} lotes ainda não têm custo.",
    },
    saveTheCost: "Guardar o custo",
    sayWhereItCameFrom: "Indicar de onde veio",
    itCostNothing: "Não custou nada",
    iDontKnow: "Não sei",
    iDontKnowWhatAnyOf: "Não sei quanto custou nenhum destes",
  },
  seasonalCashChart: {
    backToZeroOrAbove: "De novo em zero ou acima: {month}",
    lowestPoint: "Ponto mais baixo: {runningNet}",
    incomeAndSpending: "Entradas e despesas",
    incomeAndSpending2: "entradas e despesas",
    chartLegend: "Legenda do gráfico",
    income: "Entradas",
    spending: "Despesas",
    runningTotal: "Total acumulado",
    noIncomeOrSpendingHasBeen:
      "Ainda não há entradas nem despesas registadas. Adicione as receitas de um dia ou uma fatura de fornecedor para ver aqui as suas vendas e despesas.",
    nothingWasRecordedInThisPeriod:
      "Ainda não há nada registado neste período. Escolha Desde o início para ver meses anteriores.",
    incomeAndSpendingByMonth: "Entradas e despesas por mês",
    incomeSpendingRunningTotal:
      "{month}: entradas {income}, despesas {spending}, total acumulado {runningNet}",
    lowestPoint2: "Ponto mais baixo",
    backToZeroOrAbove2: "De novo em zero ou acima",
    previousMonth: "Mês anterior",
    nextMonth: "Mês seguinte",
    monthDifference: "Diferença do mês",
  },
  figures: {
    about: "cerca de {percent}",
    plant: "Planta",
    started: "Começadas",
    germination: "Germinação",
    survival: "Sobrevivência",
    lost: "Perda",
    counted: "Contagem +/−",
    sold: "Vendido",
    growingNow: "Em cultivo agora",
    survivalBySupplier: "Sobrevivência por fornecedor",
    supplier: "Fornecedor",
    survivalByPlace: "Sobrevivência por local",
    place: "Local",
    arrived: "Recebido",
    lostThere: "Perdidas ali",
    survivalByPlace2: "sobrevivência por local",
    survivalByMonthStarted: "Sobrevivência por mês de início",
    month: "Mês",
    growingFiguresCouldntBeLoadedJust:
      "Não foi possível carregar os números de cultivo. Tente de novo daqui a pouco.",
    figures: "Números",
    howThePlantsAreGrowing: "Como estão a crescer as plantas",
    workingOutTheGrowingFigures: "A calcular os números de cultivo…",
    thereAreNoGrowingFiguresYet:
      "Ainda não há números de cultivo. Quando começar lotes e registar germinação, perdas e vendas, esta página mostra quanto custou e rendeu cada planta e como sobreviveu.",
    startABatch: "Começar um lote",
    germinationAndSurvivalForEachPlant:
      "Germinação e sobrevivência de cada planta",
    lossesByReason: "Perdas por motivo",
    plantsLostByReason: "Plantas perdidas, por motivo",
    seeTheNumbers: "Ver os números",
    eachPlant: "Cada planta",
    stockCountAdjustments: "Acertos de contagem",
  },
  traceCost: {
    whatThisBatchCostCouldntBe: "Não foi possível carregar o custo deste lote.",
    whatThisBatchCostWillShow: "O custo deste lote aparece quando houver rede.",
    whatItCostAndTook: "Quanto custou e rendeu",
    showWhatItCost: "Mostrar quanto custou e rendeu",
    hideWhatItCost: "Ocultar quanto custou e rendeu",
    nothingHasBeenSpentOnThis: "Até agora não se gastou nada neste lote.",
  },
  batchCosting: {
    theCostsCouldntBeFetchedJust: "Não foi possível carregar os custos.",
    costsAndTakingsWillShowWhen:
      "Os custos e as receitas aparecem quando houver rede.",
    someoneChangedThatCostInThe:
      "Entretanto, alguém alterou esse custo. É assim que está agora.",
    thatCostCouldntBeSavedPlease:
      "Não foi possível guardar esse custo. Verifique-o e tente de novo.",
    saved: "Guardado.",
    theCostIsChanged: "O custo foi alterado.",
    theCostIsAdded: "O custo foi adicionado.",
    theCostIsSaved: "O custo foi guardado.",
    theVatIsSaved: "O IVA foi guardado.",
    removeForItStaysInThe:
      "Remover {amountPaid} de {note}? Fica na lista de respostas anteriores.",
    theCostIsRemoved: "O custo foi removido.",
    changeTheCost: "Alterar o custo",
    changeTheVat: "Alterar o IVA",
    costsAndTakings: "Custos e receitas",
    batch: "Lote {traceabilityCode}",
    whatItCost: "Quanto custou",
    addWhatItCost: "Adicionar custo",
    iDontKnowWhatItCost: "Não sei quanto custou",
    whatBatchCost: "Custo do lote {traceabilityCode}",
    what: "O quê",
    theFiguresThatCount: ", os valores que contam",
    withVat: "Com IVA{theFiguresThatCount}",
    beforeVat: "Sem IVA",
    beforeVat2: "Sem IVA{theFiguresThatCount}",
    withVat2: "Com IVA",
    notKnown: "Desconhecido",
    noAnswerYet: "Ainda sem resposta",
    goToSupplierInvoices: "Ir para Faturas de fornecedor",
    potsAndCompost: "Vasos e substrato",
    notCounted: "Não contado",
    goToPotSizes: "Ir para Tamanhos de vaso",
    altogether: "Ao todo",
    addAnotherCost: "Adicionar outro custo",
    howMuchVatWasInThis: "Quanto IVA tinha este custo?",
    theStandardRate: "A taxa normal, {standardRate}%",
    theReducedRate: "A taxa reduzida, {reducedRate}%",
    noneASellerWhoIsntRegistered:
      "Nenhum. Um vendedor que não está registado para efeitos de IVA não o cobra.",
    isThePriceWithTheVat: "{amountPaid} é o preço com IVA?",
    yesItsWhatWasPaid: "Sim, foi o que se pagou.",
    noItsThePriceBeforeVat: "Não, é o preço sem IVA.",
    saveTheVat: "Guardar o IVA",
    changeThisCost: "Alterar este custo",
    whatWasIt: "O que era?",
    whatDidItCostWithVat: "Quanto custou, com IVA? (£)",
    theyCostNothingBecauseTheyWere:
      "Não custaram nada, porque foram oferecidas.",
    itCostNothingBecauseItWas:
      "Não custou nada, porque era semente nossa ou foi oferecida.",
    addThisCost: "Adicionar este custo",
    saveTheCost: "Guardar o custo",
    whatEachPlantHasCost: "Quanto custou cada planta",
    whatItHasTaken: "Quanto rendeu",
    earlierAnswers: "Respostas anteriores",
  },
  addCost: {
    theCostIsKeptOnThis:
      "O custo fica guardado neste dispositivo e é enviado quando houver rede.",
    whatDidItCost: "Quanto custou?",
    putInWhatWasPaidFor:
      "Escreva quanto se pagou por todas, com IVA, e não o preço de uma.",
    putInWhatWasPaidFor2:
      "Escreva quanto se pagou pela semente deste lote, com IVA, como está no pacote ou no recibo. Se só foi semeada parte de um pacote, escreva mais ou menos essa parte do preço.",
    saveTheCost: "Guardar o custo",
  },
} as const;
