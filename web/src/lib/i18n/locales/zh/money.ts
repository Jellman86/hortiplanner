export const money = {
  costs: {
    whatItCost: {
      seed: "种子的成本",
      plants: "植物的成本",
      cuttings: "插条的成本",
    },
    noVatEither: {
      seed: "此植物不含增值税，因此种子也视为不含。",
      plants: "此植物不含增值税，因此购入的植物也视为不含。",
      cuttings: "此植物不含增值税，因此插条也视为不含。",
      cost: "此植物不含增值税，因此成本也视为不含。",
    },
    addedCostOf: {
      seed: "{name} 于 {day} 添加了种子的成本。",
      plants: "{name} 于 {day} 添加了植物的成本。",
      cuttings: "{name} 于 {day} 添加了插条的成本。",
      cost: "{name} 于 {day} 添加了此项。",
    },
    saidItCostNothing: {
      seed: "{name} 于 {day} 说明种子没有花费。",
      plants: "{name} 于 {day} 说明植物没有花费。",
      cuttings: "{name} 于 {day} 说明插条没有花费。",
    },
    nobodyKnows: {
      seed: "您说明没有人知道种子的成本，因此此批次没有合计。",
      plants: "您说明没有人知道植物的成本，因此此批次没有合计。",
      cuttings: "您说明没有人知道插条的成本，因此此批次没有合计。",
    },
    fromSupplierInvoice: {
      seed: "种子来自 {supplier} {day} 的供应商发票，其中列明成本和增值税。",
      plants: "植物来自 {supplier} {day} 的供应商发票，其中列明成本和增值税。",
      cuttings:
        "插条来自 {supplier} {day} 的供应商发票，其中列明成本和增值税。",
    },
    nobodyHasSaid: {
      seed: "没有人说明此批次种子的成本，因此无法算出批次的成本。",
      plants: "没有人说明此批次植物的成本，因此无法算出批次的成本。",
      cuttings: "没有人说明此批次插条的成本，因此无法算出批次的成本。",
    },
    rowNames: {
      seed: "种子",
      plants: "植物",
      cuttings: "扦插",
    },
    nobodyHasSaidYet: {
      seed: "还没有人说明种子的成本，因此没有合计。您可以在“统计”下的“待补成本”中添加。",
      plants:
        "还没有人说明植物的成本，因此没有合计。您可以在“统计”下的“待补成本”中添加。",
      cuttings:
        "还没有人说明插条的成本，因此没有合计。您可以在“统计”下的“待补成本”中添加。",
    },
    saidNobodyKnows: {
      seed: "您已说明没有人知道种子的成本。",
      plants: "您已说明没有人知道植物的成本。",
      cuttings: "您已说明没有人知道插条的成本。",
    },
    whatCostWithVat: {
      seed: "种子的成本，含增值税 （£）",
      plants: "植物的成本，含增值税 （£）",
      cuttings: "插条的成本，含增值税 （£）",
    },
    whatWentIn: {
      seed: "成本是投入植物的花费：种子、花盆、基质，以及在此添加的其他项目。营业款是植物的售价。不含工资、取暖和租金。",
      plants:
        "成本是投入植物的花费：购入植物、花盆、基质，以及在此添加的其他项目。营业款是植物的售价。不含工资、取暖和租金。",
      cuttings:
        "成本是投入植物的花费：插条、花盆、基质，以及在此添加的其他项目。营业款是植物的售价。不含工资、取暖和租金。",
    },
    whatDidItCost: {
      seed: "这些种子花了多少钱？（£）",
      plants: "这些植物总共花了多少钱？（£）",
      cuttings: "这些插条花了多少钱？（£）",
    },
    batchCost: {
      seed: "批次 {code} 种子的成本",
      plants: "批次 {code} 植物的成本",
      cuttings: "批次 {code} 插条的成本",
    },
    replaced: {
      replacedAmount: "已替换：{amount}，{name} 于 {day} 添加。",
      replacedAmountFor: "已替换：{note} 的 {amount}，{name} 于 {day} 添加。",
      removedAmount: "已移除：{amount}，{name} 于 {day} 添加。",
      removedAmountFor: "已移除：{note} 的 {amount}，{name} 于 {day} 添加。",
      saidNothing: "已替换：{name} 于 {day} 说明没有花费。",
      saidNotKnown: "已替换：{name} 于 {day} 说明没有人知道成本。",
      removedCost: "已替换：{name} 于 {day} 移除了成本。",
    },
    pots: {
      oneSize: {
        other:
          "即 {count} 株上盆到 {size}，每株含税 {withVat}，不含税 {beforeVat}。",
      },
      size: {
        other:
          "{count} 株已上盆到 {size}，每株含税 {withVat}，不含税 {beforeVat}。",
      },
      oneSizeAbout: {
        other:
          "即 {count} 株上盆到 {size}，每株含税 {withVat}，不含税约 {beforeVat}。",
      },
      sizeAbout: {
        other:
          "{count} 株已上盆到 {size}，每株含税 {withVat}，不含税约 {beforeVat}。",
      },
    },
    altogether: {
      same: "总成本为 {withVat}，含税与不含税相同。",
      withVatFirst: "总成本含税 {withVat}，不含税 {beforeVat}。",
      beforeVatFirst: "总成本不含税 {beforeVat}，含税 {withVat}。",
    },
    allLost: {
      same: "此批次的植物全部损失，全部成本也随之损失：{withVat}，含税与不含税相同。",
      withVatFirst:
        "此批次的植物全部损失，全部成本也随之损失：含税 {withVat}，不含税 {beforeVat}。",
      beforeVatFirst:
        "此批次的植物全部损失，全部成本也随之损失：不含税 {beforeVat}，含税 {withVat}。",
    },
    eachPlant: {
      same: {
        other:
          "{count} 株仍在生长或已售出，因此每株成本约 {withVat}，含税与不含税相同。",
      },
      withVatFirst: {
        other:
          "{count} 株仍在生长或已售出，因此每株成本含税约 {withVat}，不含税约 {beforeVat}。",
      },
      beforeVatFirst: {
        other:
          "{count} 株仍在生长或已售出，因此每株成本不含税约 {beforeVat}，含税约 {withVat}。",
      },
    },
    lost: {
      same: {
        other: "损失了 {count} 株，成本共约 {withVat}，含税与不含税相同。",
      },
      withVatFirst: {
        other:
          "损失了 {count} 株，成本共含税约 {withVat}，不含税约 {beforeVat}。",
      },
      beforeVatFirst: {
        other:
          "损失了 {count} 株，成本共不含税约 {beforeVat}，含税约 {withVat}。",
      },
    },
    takings: {
      invoiced: {
        other: "{count} 株凭发票售出，共 {amount}。",
      },
      fromTrays: {
        other: "{count} 株从托盘售出，共 {amount}。",
      },
      invoicedBeforeVat: {
        other: "{count} 株凭发票售出，不含税共 {amount}。",
      },
      fromTraysBeforeVat: {
        other: "{count} 株从托盘售出，不含税共 {amount}。",
      },
      noPrice: {
        other: "{count} 株从托盘售出但没有记录价格，因此不计入营业款。",
      },
      moreWithNoPrice: {
        other: "另有 {count} 株从托盘售出但没有记录价格，因此不计入营业款。",
      },
    },
    soFar: {
      finishedCostNothing:
        "此批次已结束。收入 {taken}，没有花费，因此盈利 {made}。",
      takenOnly: {
        alone: "已收入 {taken}，没有花费，因此到目前盈利 {made}。",
        stillToSell: {
          other:
            "已收入 {taken}，没有花费，因此到目前盈利 {made}，还有 {count} 株待售。",
        },
      },
      beforeVat: {
        finishedMade:
          "此批次已结束。不含税收入 {taken}，成本 {cost}，因此盈利 {made}。",
        finishedLost:
          "此批次已结束。不含税收入 {taken}，成本 {cost}，因此亏损 {lost}。",
        finishedEven:
          "此批次已结束。不含税收入 {taken}，成本 {cost}，因此不盈不亏。",
        costOnly: {
          alone: "到目前不含税成本 {cost}。",
          stillToSell: {
            other: "到目前不含税成本 {cost}，还有 {count} 株待售。",
          },
        },
        made: {
          alone: "不含税收入 {taken}，成本 {cost}，因此到目前盈利 {made}。",
          stillToSell: {
            other:
              "不含税收入 {taken}，成本 {cost}，因此到目前盈利 {made}，还有 {count} 株待售。",
          },
        },
        notYet: {
          alone: "到目前不含税成本 {cost}，收入 {taken}。",
          stillToSell: {
            other:
              "到目前不含税成本 {cost}，收入 {taken}，还有 {count} 株待售。",
          },
        },
      },
      withVat: {
        finishedMade:
          "此批次已结束。收入 {taken}，含税成本 {cost}，因此盈利 {made}。",
        finishedLost:
          "此批次已结束。收入 {taken}，含税成本 {cost}，因此亏损 {lost}。",
        finishedEven:
          "此批次已结束。收入 {taken}，含税成本 {cost}，因此不盈不亏。",
        costOnly: {
          alone: "到目前含税成本 {cost}。",
          stillToSell: {
            other: "到目前含税成本 {cost}，还有 {count} 株待售。",
          },
        },
        made: {
          alone: "收入 {taken}，含税成本 {cost}，因此到目前盈利 {made}。",
          stillToSell: {
            other:
              "收入 {taken}，含税成本 {cost}，因此到目前盈利 {made}，还有 {count} 株待售。",
          },
        },
        notYet: {
          alone: "到目前含税成本 {cost}，收入 {taken}。",
          stillToSell: {
            other: "到目前含税成本 {cost}，收入 {taken}，还有 {count} 株待售。",
          },
        },
      },
    },
    about: "约 {money}",
    pleasePutTheCostInAs: "请以英镑和便士输入成本，例如 2.99。",
    nobodyHasSaidHowMuchOf:
      "没有人说明其中有多少增值税，因此视为含 {rate} 增值税。",
    youSaidThereWasNoVat: "您说明没有增值税，因此两个数字相同。",
    youSaidItIncludedVatAt: "您说明已含 {rate} 增值税。",
    youSaidWasThePriceBefore:
      "您说明 {amountPaid} 是不含税价，并已加上 {rate} 增值税。",
    theseWereCuttingsTakenHereSo: "这些是在本苗圃取的插条，因此没有购买成本。",
    someOfTheSeedIsStill:
      "{from} 部分种子仍在种子库中，因此这是此批次分摊的成本。",
    otherBatchesWereStartedFromThe:
      "{from} 其他批次也来自同一张供应商发票，且部分种子仍在种子库中，因此成本由它们分摊。",
    otherBatchesWereStartedFromThe2:
      "{from} 其他批次也来自同一张供应商发票，且部分种子仍在种子库中，因此这是此批次分摊的成本。",
    otherBatchesWereStartedFromThe3:
      "{from} 其他批次也来自同一张供应商发票，由于其中一个播种时没有清点，成本平均分摊。",
    otherBatchesWereStartedFromThe4:
      "{from} 其他批次也来自同一张供应商发票，因此这是按各批次起始株数计算的此批次分摊成本。",
    theSupplierInvoiceNowGivesThis:
      "供应商发票现已列出此批次的成本，因此 {addedAt} 所答的“没有花费”不再计入。",
    theSupplierInvoiceNowGivesThis2:
      "供应商发票现已列出此批次的成本，因此 {addedAt} 输入的 {amountPaid} 不再计入。",
    withNoVat: "{paid}，无增值税",
    includingVatAt: "{paid}，含 {rate} 增值税",
    beforeVatAt: "{paid}，另加 {rate} 增值税",
    somethingElse: "其他：{note}",
    theNurseryIsRegisteredForVat:
      "苗圃已登记增值税，可以收回采购的增值税。以不含税数字为准，含税数字供比较。",
    theNurseryIsntRegisteredForVat:
      "苗圃没有登记增值税，不能收回采购的增值税。以含税数字为准，不含税数字供比较。",
    thatMakesItWithVatAnd: "即含税 {withVat}，不含税 {beforeVat}。",
    batch: "{commonName}，批次 {traceabilityCode}",
    itIsntInATrayNow: "现在不在任何托盘中。",
    itsInTrays: {
      other: "在托盘 {trays} 中。",
    },
    itArrivedOnAndIsntIn: "{day} 到达，现在不在任何托盘中。",
    itArrivedOnAndIsIn: {
      other: "{day} 到达，在托盘 {trays} 中。",
    },
    itWasSownOnAndIsnt: "{day} 播种，现在不在任何托盘中。",
    itWasSownOnAndIs: {
      other: "{day} 播种，在托盘 {trays} 中。",
    },
    potsAndCompostForArentCounted: {
      other: "{missing} 的花盆和基质没有计入，因为该规格未设置上盆成本。",
    },
    plantsWerePottedWithNoPot: {
      other: "有 {count} 株上盆时没有记录花盆规格，因此花盆没有计入。",
    },
    thesePlantsHaventBeenCountedYet: "这些植物还没有清点，因此无法分摊成本。",
    nothingHasBeenSpentOnThis: "此批次没有任何支出，因此植物没有成本。",
    noneOfThisBatchsPlantsAre: "此批次已没有剩余植物，因此无从分摊成本。",
    n1FewerWasFoundAtA: "盘点时少了 1 株，不算作损失。",
    fewerWereFoundAtAStock: "盘点时少了 {value} 株，不算作损失。",
    moreWereFoundAtAStock: {
      other: "盘点时比记录多出 {count} 株，因此它们也分摊成本。",
    },
    nothingFromThisBatchHasBeen: "此批次还没有售出任何植物。",
    alreadyCounted: "这已计入每株植物的成本。",
  },
  moneyFigures: {
    till: {
      ThisYear: "今年收银共收入 {taken}。同期从托盘记录的销售为 {trays}。",
      LastYear: "去年收银共收入 {taken}。同期从托盘记录的销售为 {trays}。",
      All: "收银总共收入 {taken}，从托盘记录的销售为 {trays}。",
    },
    startedThisYear: "今年开始",
    startedLastYear: "去年开始",
    allOfThem: "全部",
    notKnownYet: "尚不清楚",
    withVat: "{pair}（含税）",
    beforeVat: "{pair}（不含税）",
    soFar: "到目前 {amount}",
    batchesHaveNoCostYetSo: {
      other: "有 {count} 个批次还没有成本，因此相关植物的数字不完整。",
    },
    whatWasSpentAndMadeSo: "到目前的支出和盈利只计算有成本的批次。",
    batchesAreLeftOutOfThe: {
      other:
        "有 {count} 个批次因没有人知道成本而不计入成本和利润，但其收入仍计入。",
    },
    noBatchesHaveBeenStartedThis: "今年还没有开始任何批次。",
    noBatchesWereStartedLastYear: "去年没有开始任何批次。",
    nothingHasACostOrA: "还没有记录任何成本或销售。",
    ofTheseTakingsIsFromPlants:
      "这些营业款中有 {unbatched} 来自未注明批次就售出的植物，因此计入植物的营业款，但不计入任何批次。",
    ofTheTakingsForIsFrom:
      "{commonName} 的营业款中有 {unbatched} 来自未注明批次就售出的植物，因此计入植物的营业款，但不计入任何批次。",
    takenFromPlants: "植物销售收入",
    spentOnWhatWentIntoThem: "培育支出",
    spentSoFarOnWhatWent: "到目前的培育支出",
    whatWasSpentOnWhatWent: "还不清楚培育花了多少。",
    whatWasMadeIsntKnownYet: "还不清楚盈利多少。",
    moreSpentThanTaken: "支出多于收入",
    moreSpentThanTakenSoFar: "到目前支出多于收入",
    madeSoFar: "到目前的盈利",
    countingOnlyBatchesWithAKnown: "只计算成本已知的批次",
    wentOnPlantsThatWereLost: "花在损失植物上",
    whatWentOnPlantsThatWere: "还不清楚损失的植物花了多少。",
    theCostAndProfitFiguresCouldnt: "暂时无法加载成本和利润数字。请稍后重试。",
    costWithVat: "含税成本",
    costBeforeVat: "不含税费用",
    plant: "植物",
    batches: "批次",
    sold: "售出",
    takings: "营业款",
    theFiguresThatCount: "以此为准的数字",
    profit: "利润",
    costForEachPlant: "每株成本",
    lostPlantsHadCost: "损失植物的成本",
    cost: "成本",
    byYearStarted: "按开始年份",
    takingsByYearStarted: "按开始年份的营业款",
    yearStarted: "开始年份",
    bySupplier: "按供应商",
    takingsBySupplier: "按供应商的营业款",
    supplier: "供应商",
    exVat: "不含税 {cost}",
    incVat: "含税 {cost}",
    whatThePlantsCostAndMade: "植物的成本与盈利",
    batchesToCount: "计入的批次",
    workingOutTheFigures: "正在计算数字…",
    lostPlantsValue: "损失植物的价值",
    goToCostsToFillIn: "前往“待补成本”",
    whatEachPlantCostAndMade: "每种植物的成本与盈利",
    seeTheNumbers: "查看数字",
    eachPlant: "每种植物",
    downloadTheseFiguresCsv: "下载这些数字 （CSV）",
  },
  money: {
    incomeLogged: {
      last12Months: "已记录收入（最近 12 个月）",
      taxYear: "已记录收入（本纳税年度）",
      calendarYear: "已记录收入（本公历年）",
      allTime: "已记录收入（所有已记录月份）",
    },
    spendingLogged: {
      last12Months: "已记录支出（最近 12 个月）",
      taxYear: "已记录支出（本纳税年度）",
      calendarYear: "已记录支出（本公历年）",
      allTime: "已记录支出（所有已记录月份）",
    },
    owedOnBills: {
      other: "我们欠供应商的金额，涉及 {count} 张未付款的供应商发票。",
    },
    owedOnInvoices: {
      other: "客户欠我们的金额，涉及 {count} 张未付款的销售发票。",
    },
    last12Months: "最近 12 个月",
    thisTaxYear: "本纳税年度",
    thisCalendarYear: "本公历年",
    allTime: "全部时间",
    allDates: "所有日期",
    thisTaxYear6AprTo: "本纳税年度（4 月 6 日至 4 月 5 日）",
    lastTaxYear6AprTo: "上一纳税年度（4 月 6 日至 4 月 5 日）",
    thisQuarter: "本季度",
    lastQuarter: "上季度",
    excludingVat: "不含增值税",
    includingVat: "含增值税",
    compostPotsAndSundries: "基质、花盆和杂项",
    seeds: "种子",
    boughtInPlants: "购入植物",
    inTheLast12Months: "最近 12 个月内",
    inThisTaxYear: "本纳税年度内",
    inThisCalendarYear: "本公历年内",
    acrossAllRecordedMonths: "所有已记录月份内",
    tradeInvoicesAndSupplierInvoicesExclude:
      "销售发票和供应商发票均不含增值税。收银营业款保持输入时的金额，因为不清楚其中的增值税。因此包含营业款的合计可能仍含增值税。",
    tradeInvoicesAndSupplierInvoicesInclude:
      "销售发票和供应商发票均含增值税。收银营业款按输入时的金额显示。",
    theNurseryIsntRegisteredForVat:
      "苗圃没有登记增值税，因此以下数字包含供应商发票上已付的增值税，因为无法收回。",
    youAreComparingSupplierInvoicesBefore:
      "您正在比较不含增值税的供应商发票。切换到“含增值税”可查看全部成本。",
    moneyFiguresCouldntBeLoadedJust: "暂时无法加载财务数字。请稍后重试。",
    takingsSaved: "已保存 {day} 的收入 {amount}。",
    takingsAreAlreadyEnteredForThat:
      "当天的营业款已输入。如需重新输入，请先作废。",
    pleaseCheckTheDateAndAmount: "请检查日期和金额。",
    day: "日期",
    taken: "收入金额",
    notes: "备注",
    month: "月份",
    income: "收入",
    spending: "支出",
    difference: "差额",
    runningTotal: "累计",
    voidTheTakingsFor: "作废 {takenOn} 的营业款？",
    thoseTakingsCouldntBeVoidedJust: "暂时无法作废这笔营业款。请重试。",
    voidTheTakingsFor2: "作废 {takenOn} 的营业款",
    void: "作废",
    money: "财务账本",
    moneyFigures: "财务数字",
    salesAndSpendingUseTheDates:
      "销售和支出按销售发票、供应商发票、贷记单和收银记录上的日期计算。付款日期可能不同。",
    addADaysTakings: "添加当天营业款",
    date: "日期",
    amountTaken: "收款金额 （£）",
    saveTakings: "保存营业款",
    ukVatRegistrationThreshold: "英国增值税登记门槛",
    loggedSalesOverTheLast12: "最近 12 个月记录的销售额已超过 £90,000",
    loggedSalesOverTheLast122: "最近 12 个月记录的销售额接近 £90,000",
    keepAnEyeOnThe90: "请留意英国 £90,000 的增值税门槛",
    salesLoggedInHortiplannerOverThe:
      "最近 12 个月在 Hortiplanner 中记录的销售额合计 {rolling12Income}。这里只计算在此输入的销售，不包括记在别处的现金或其他经营收入。请将全部营业额与英国 £90,000 的增值税登记门槛对照，如有需要请咨询会计。",
    fromApril2027SoleTradersWith:
      "自 2027 年 4 月起，符合条件的收入超过 £30,000 的个体经营者还必须使用 Making Tax Digital for Income Tax。请将税务和增值税记录至少保存 6 年。",
    govUkRegisterForVat: "GOV.UK：登记增值税（英文）",
    govUkMakingTaxDigital: "GOV.UK：Making Tax Digital（英文）",
    ledgerViewOptions: "月度账目显示选项",
    monthsToShow: "显示的月份",
    vatOnFigures: "数字中的增值税",
    balancesNotPaidYetIncludeVat:
      "{vatRegistered} 未付款的余额含增值税，并涵盖所有日期。",
    weOweSuppliersThis: "我们欠供应商的金额。",
    seeWhoWeOwe: "查看我们欠谁",
    youDontOweSuppliersAnything: "您不欠供应商任何款项。",
    customersOweUsThis: "客户欠我们的金额。",
    seeWhoOwesUs: "查看谁欠我们",
    customersDontOweYouAnything: "客户不欠您任何款项。",
    ofItemsMarkedAsNotFor:
      "标记为非苗圃用途的物品共 {notForNurseryLeftOutNet}，未计入支出。您可以在“苗圃资料”中设为计入。",
    whereTheMoneyWent: "钱花在哪里",
    spendingCategories: "支出类别",
    howSpendingInThisPeriodWas: "此期间的支出按所购物品的划分。",
    spendingByWhatWasBought: "按所购物品的支出",
    monthlyLedger: "月度账目",
    income2: "收入：{income}",
    spending2: "支出：{spending}",
    difference2: "差额：{difference}",
    runningTotal2: "累计：{runningNet}",
    showRecent6Months: "显示最近 6 个月",
    showAllMonths: "显示所有月份",
    recentTakings: "近期营业款",
    takings: "营业款",
    noTakingsHaveBeenEnteredYet: "还没有输入营业款。",
    exportForYourAccountant: "导出给会计",
    accountantExport: "会计导出",
    datesToExport: "要导出的日期",
    downloadForTheAccountantCsv: "下载给会计 （CSV）",
  },
  losses: {
    uncountedTrays: {
      other: "{plants} + {count} 个未清点托盘",
    },
    uncountedTrays2: {
      other: "{count} 个未清点托盘",
    },
  },
  costsToFillIn: {
    theListOfBatchesCouldntBe: "暂时无法获取批次列表。请一分钟后重试。",
    theBatchesWillShowWhenTheres: "有信号时会显示批次。",
    someoneElseHasAlreadyAnsweredFor:
      "已有其他人为批次 {traceabilityCode} 作答，因此您输入的内容没有保存，该批次也不再在此列表中。",
    theAnswerForBatchCouldntBe:
      "无法保存批次 {traceabilityCode} 的回答。请一分钟后重试。",
    batchIsSavedAsCostingNothing: "已保存：批次 {traceabilityCode} 没有花费。",
    theCostOfBatchIsSaved: "批次 {traceabilityCode} 的成本已保存。",
    sayThatNobodyKnowsWhatThis:
      "说明没有人知道此批次的成本？它将不计入成本和利润，而且由于现在不在任何托盘中，之后无法更改。",
    youveSaidNobodyKnowsWhatBatch:
      "您已说明没有人知道批次 {traceabilityCode} 的成本。",
    sayThatNobodyKnowsWhatAny: {
      other:
        "要说明没有人知道这 {count} 个批次的成本吗？它们将不计入成本和利润数字。仍在托盘中的批次，以后可以从该托盘添加成本。",
    },
    thoseAnswersCouldntBeSavedPlease: "无法保存这些回答。请一分钟后重试。",
    nothingWasChangedBecauseSomeoneHad:
      "没有任何更改，因为每个批次都已有人作答。",
    youveSaidNobodyKnowsWhatThose: {
      other: "您已说明没有人知道这 {count} 个批次的成本。",
    },
    backToFigures: "返回统计",
    costsToFillIn: "待补成本",
    everyBatchHasACostOr: "每个批次都已有成本，或您已说明成本未知。",
    theseBatchesHaveNoCostYet:
      "这些批次还没有成本。请为每个批次输入种子或植物的含税成本，或说明没有花费，或说明不知道。对于播种批次，后两种回答也表示确认这是自留或剩余的种子，没有供应商发票。成本未知的批次不计入成本和利润数字。",
    batchesHaveNoCostYet: {
      other: "有 {count} 个批次还没有成本。",
    },
    saveTheCost: "保存成本",
    sayWhereItCameFrom: "说明来源",
    itCostNothing: "没有花费",
    iDontKnow: "我不知道",
    iDontKnowWhatAnyOf: "这些批次的成本我都不知道",
  },
  seasonalCashChart: {
    backToZeroOrAbove: "回到零或以上：{month}",
    lowestPoint: "最低点：{runningNet}",
    incomeAndSpending: "收入和支出",
    incomeAndSpending2: "收入和支出",
    chartLegend: "图例",
    income: "收入",
    spending: "支出",
    runningTotal: "累计",
    noIncomeOrSpendingHasBeen:
      "还没有记录收入或支出。添加当天营业款或供应商发票，即可在此查看销售和支出。",
    nothingWasRecordedInThisPeriod:
      "此期间还没有记录。选择“全部时间”可查看更早的月份。",
    incomeAndSpendingByMonth: "按月的收入和支出",
    incomeSpendingRunningTotal:
      "{month}：收入 {income}，支出 {spending}，累计 {runningNet}",
    lowestPoint2: "最低点",
    backToZeroOrAbove2: "回到零或以上",
    previousMonth: "上个月",
    nextMonth: "下个月",
    monthDifference: "当月差额",
  },
  figures: {
    about: "约 {percent}",
    plant: "植物",
    started: "起始",
    germination: "发芽率",
    survival: "成活率",
    lost: "损耗",
    counted: "盘点 +/−",
    sold: "售出",
    growingNow: "正在生长",
    survivalBySupplier: "按供应商统计成活率",
    supplier: "供应商",
    survivalByPlace: "按位置统计成活率",
    place: "位置",
    arrived: "入库",
    lostThere: "在该处损失",
    survivalByPlace2: "按位置统计成活率",
    survivalByMonthStarted: "按开始月份统计成活率",
    month: "月份",
    growingFiguresCouldntBeLoadedJust: "暂时无法加载种植数字。请稍后重试。",
    figures: "经营统计",
    howThePlantsAreGrowing: "植物的生长情况",
    workingOutTheGrowingFigures: "正在计算种植数字…",
    thereAreNoGrowingFiguresYet:
      "还没有种植数字。开始批次并记录发芽、损失和销售后，此页会显示每种植物的成本、盈利和成活率。",
    startABatch: "开始新批次",
    germinationAndSurvivalForEachPlant: "每种植物的发芽率和成活率",
    lossesByReason: "按原因统计损失",
    plantsLostByReason: "按原因统计损失的植物",
    seeTheNumbers: "查看数字",
    eachPlant: "每种植物",
    stockCountAdjustments: "盘点调整",
  },
  traceCost: {
    whatThisBatchCostCouldntBe: "暂时无法获取此批次的成本。",
    whatThisBatchCostWillShow: "有信号时会显示此批次的成本。",
    whatItCostAndTook: "成本与收入",
    showWhatItCost: "显示成本与收入",
    hideWhatItCost: "隐藏成本与收入",
    nothingHasBeenSpentOnThis: "到目前此批次没有任何支出。",
  },
  batchCosting: {
    theCostsCouldntBeFetchedJust: "暂时无法获取成本。",
    costsAndTakingsWillShowWhen: "有信号时会显示成本和收入。",
    someoneChangedThatCostInThe: "期间有人更改了该成本。以下是当前情况。",
    thatCostCouldntBeSavedPlease: "无法保存该成本。请检查后重试。",
    saved: "已保存。",
    theCostIsChanged: "成本已更改。",
    theCostIsAdded: "成本已添加。",
    theCostIsSaved: "成本已保存。",
    theVatIsSaved: "增值税已保存。",
    removeForItStaysInThe:
      "移除 {note} 的 {amountPaid}？它会保留在以前的回答列表中。",
    theCostIsRemoved: "成本已移除。",
    changeTheCost: "更改成本",
    changeTheVat: "更改增值税",
    costsAndTakings: "成本与收益",
    batch: "批次 {traceabilityCode}",
    whatItCost: "成本",
    addWhatItCost: "填写成本",
    iDontKnowWhatItCost: "我不知道成本",
    whatBatchCost: "批次 {traceabilityCode} 的成本",
    what: "项目",
    theFiguresThatCount: "，以此数字为准",
    withVat: "含税{theFiguresThatCount}",
    beforeVat: "不含 VAT",
    beforeVat2: "不含税{theFiguresThatCount}",
    withVat2: "含 VAT",
    notKnown: "未知",
    noAnswerYet: "尚未回答",
    goToSupplierInvoices: "前往“供应商发票”",
    potsAndCompost: "花盆和基质",
    notCounted: "未计入",
    goToPotSizes: "前往“花盆规格”",
    altogether: "合计",
    addAnotherCost: "添加其他成本",
    howMuchVatWasInThis: "此成本中含多少增值税？",
    theStandardRate: "标准税率，{standardRate}%",
    theReducedRate: "优惠税率，{reducedRate}%",
    noneASellerWhoIsntRegistered: "没有。未登记增值税的卖家不收取增值税。",
    isThePriceWithTheVat: "{amountPaid} 是含增值税的价格吗？",
    yesItsWhatWasPaid: "是，这是实际支付的金额。",
    noItsThePriceBeforeVat: "不是，这是不含税价。",
    saveTheVat: "保存增值税",
    changeThisCost: "更改此成本",
    whatWasIt: "是什么？",
    whatDidItCostWithVat: "含增值税花了多少？（£）",
    theyCostNothingBecauseTheyWere: "没有花费，因为是别人送的。",
    itCostNothingBecauseItWas: "没有花费，因为是自留种子或别人送的。",
    addThisCost: "添加此成本",
    saveTheCost: "保存成本",
    whatEachPlantHasCost: "每株植物的成本",
    whatItHasTaken: "已有收入",
    earlierAnswers: "以前的回答",
  },
  addCost: {
    theCostIsKeptOnThis: "成本已保存在此设备上，有信号时会发送。",
    whatDidItCost: "成本是多少？",
    putInWhatWasPaidFor: "请输入全部植物支付的含税总额，而不是单株价格。",
    putInWhatWasPaidFor2:
      "请输入此批次所播种子的含税金额，以种子袋或收据上印的为准。如果只播了一部分，请大致输入相应比例的价格。",
    saveTheCost: "保存成本",
  },
} as const;
