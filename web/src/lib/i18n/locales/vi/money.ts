export const money = {
  costs: {
    whatItCost: {
      seed: "Chi phí hạt giống",
      plants: "Chi phí cây",
      cuttings: "Chi phí cành giâm",
    },
    noVatEither: {
      seed: "Cây này không có VAT nên hạt giống cũng được coi là không có VAT.",
      plants:
        "Cây này không có VAT nên cây mua về cũng được coi là không có VAT.",
      cuttings:
        "Cây này không có VAT nên cành giâm cũng được coi là không có VAT.",
      cost: "Cây này không có VAT nên chi phí cũng được coi là không có VAT.",
    },
    addedCostOf: {
      seed: "{name} đã thêm chi phí hạt giống ngày {day}.",
      plants: "{name} đã thêm chi phí cây ngày {day}.",
      cuttings: "{name} đã thêm chi phí cành giâm ngày {day}.",
      cost: "{name} đã thêm mục này ngày {day}.",
    },
    saidItCostNothing: {
      seed: "{name} cho biết ngày {day} là hạt giống không tốn chi phí.",
      plants: "{name} cho biết ngày {day} là cây không tốn chi phí.",
      cuttings: "{name} cho biết ngày {day} là cành giâm không tốn chi phí.",
    },
    nobodyKnows: {
      seed: "Bạn đã ghi là không ai biết hạt giống tốn bao nhiêu nên lô cây này không có tổng.",
      plants:
        "Bạn đã ghi là không ai biết cây tốn bao nhiêu nên lô cây này không có tổng.",
      cuttings:
        "Bạn đã ghi là không ai biết cành giâm tốn bao nhiêu nên lô cây này không có tổng.",
    },
    fromSupplierInvoice: {
      seed: "Hạt giống lấy từ hóa đơn của {supplier} ngày {day}, có ghi chi phí và VAT.",
      plants:
        "Cây lấy từ hóa đơn của {supplier} ngày {day}, có ghi chi phí và VAT.",
      cuttings:
        "Cành giâm lấy từ hóa đơn của {supplier} ngày {day}, có ghi chi phí và VAT.",
    },
    nobodyHasSaid: {
      seed: "Chưa ai cho biết hạt giống của lô này tốn bao nhiêu nên không tính được chi phí của lô.",
      plants:
        "Chưa ai cho biết cây của lô này tốn bao nhiêu nên không tính được chi phí của lô.",
      cuttings:
        "Chưa ai cho biết cành giâm của lô này tốn bao nhiêu nên không tính được chi phí của lô.",
    },
    rowNames: {
      seed: "Hạt giống",
      plants: "Cây",
      cuttings: "Cành giâm",
    },
    nobodyHasSaidYet: {
      seed: "Chưa ai cho biết hạt giống tốn bao nhiêu nên chưa có tổng. Bạn có thể thêm trong Chi phí cần bổ sung, ở mục Số liệu.",
      plants:
        "Chưa ai cho biết cây tốn bao nhiêu nên chưa có tổng. Bạn có thể thêm trong Chi phí cần bổ sung, ở mục Số liệu.",
      cuttings:
        "Chưa ai cho biết cành giâm tốn bao nhiêu nên chưa có tổng. Bạn có thể thêm trong Chi phí cần bổ sung, ở mục Số liệu.",
    },
    saidNobodyKnows: {
      seed: "Bạn đã ghi là không ai biết hạt giống tốn bao nhiêu.",
      plants: "Bạn đã ghi là không ai biết cây tốn bao nhiêu.",
      cuttings: "Bạn đã ghi là không ai biết cành giâm tốn bao nhiêu.",
    },
    whatCostWithVat: {
      seed: "Chi phí hạt giống, gồm VAT (£)",
      plants: "Chi phí cây, gồm VAT (£)",
      cuttings: "Chi phí cành giâm, gồm VAT (£)",
    },
    whatWentIn: {
      seed: "Chi phí là những gì đã bỏ vào cây: hạt giống, chậu, giá thể và mọi thứ thêm ở đây. Tiền thu là số tiền bán cây. Không gồm tiền công, sưởi và tiền thuê.",
      plants:
        "Chi phí là những gì đã bỏ vào cây: tiền mua cây, chậu, giá thể và mọi thứ thêm ở đây. Tiền thu là số tiền bán cây. Không gồm tiền công, sưởi và tiền thuê.",
      cuttings:
        "Chi phí là những gì đã bỏ vào cây: cành giâm, chậu, giá thể và mọi thứ thêm ở đây. Tiền thu là số tiền bán cây. Không gồm tiền công, sưởi và tiền thuê.",
    },
    whatDidItCost: {
      seed: "Hạt giống này tốn bao nhiêu? (£)",
      plants: "Tổng cộng số cây này tốn bao nhiêu? (£)",
      cuttings: "Số cành giâm này tốn bao nhiêu? (£)",
    },
    batchCost: {
      seed: "Chi phí hạt giống của lô {code}",
      plants: "Chi phí cây của lô {code}",
      cuttings: "Chi phí cành giâm của lô {code}",
    },
    replaced: {
      replacedAmount: "Đã thay: {amount}, do {name} thêm ngày {day}.",
      replacedAmountFor:
        "Đã thay: {amount} cho {note}, do {name} thêm ngày {day}.",
      removedAmount: "Đã bỏ: {amount}, do {name} thêm ngày {day}.",
      removedAmountFor:
        "Đã bỏ: {amount} cho {note}, do {name} thêm ngày {day}.",
      saidNothing: "Đã thay: {name} cho biết ngày {day} là không tốn chi phí.",
      saidNotKnown:
        "Đã thay: {name} cho biết ngày {day} là không ai biết chi phí.",
      removedCost: "Đã thay: {name} đã bỏ chi phí ngày {day}.",
    },
    pots: {
      oneSize: {
        other:
          "Đó là {count} cây sang {size}, mỗi cây {withVat} gồm VAT, tức {beforeVat} chưa VAT.",
      },
      size: {
        other:
          "{count} cây đã sang {size}, mỗi cây {withVat} gồm VAT, tức {beforeVat} chưa VAT.",
      },
      oneSizeAbout: {
        other:
          "Đó là {count} cây sang {size}, mỗi cây {withVat} gồm VAT, tức khoảng {beforeVat} chưa VAT.",
      },
      sizeAbout: {
        other:
          "{count} cây đã sang {size}, mỗi cây {withVat} gồm VAT, tức khoảng {beforeVat} chưa VAT.",
      },
    },
    altogether: {
      same: "Tổng cộng tốn {withVat}, có hay không có VAT đều như nhau.",
      withVatFirst:
        "Tổng cộng tốn {withVat} gồm VAT, hoặc {beforeVat} chưa VAT.",
      beforeVatFirst:
        "Tổng cộng tốn {beforeVat} chưa VAT, hoặc {withVat} gồm VAT.",
    },
    allLost: {
      same: "Toàn bộ cây của lô này đã mất, nên mất luôn toàn bộ chi phí: {withVat}, có hay không có VAT đều như nhau.",
      withVatFirst:
        "Toàn bộ cây của lô này đã mất, nên mất luôn toàn bộ chi phí: {withVat} gồm VAT, hoặc {beforeVat} chưa VAT.",
      beforeVatFirst:
        "Toàn bộ cây của lô này đã mất, nên mất luôn toàn bộ chi phí: {beforeVat} chưa VAT, hoặc {withVat} gồm VAT.",
    },
    eachPlant: {
      same: {
        other:
          "{count} cây vẫn đang lớn hoặc đã bán nên mỗi cây tốn khoảng {withVat}, có hay không có VAT đều như nhau.",
      },
      withVatFirst: {
        other:
          "{count} cây vẫn đang lớn hoặc đã bán nên mỗi cây tốn khoảng {withVat} gồm VAT, hoặc khoảng {beforeVat} chưa VAT.",
      },
      beforeVatFirst: {
        other:
          "{count} cây vẫn đang lớn hoặc đã bán nên mỗi cây tốn khoảng {beforeVat} chưa VAT, hoặc khoảng {withVat} gồm VAT.",
      },
    },
    lost: {
      same: {
        other:
          "{count} cây đã mất. Tổng chi phí khoảng {withVat}, có hay không có VAT đều như nhau.",
      },
      withVatFirst: {
        other:
          "{count} cây đã mất. Tổng chi phí khoảng {withVat} gồm VAT, hoặc khoảng {beforeVat} chưa VAT.",
      },
      beforeVatFirst: {
        other:
          "{count} cây đã mất. Tổng chi phí khoảng {beforeVat} chưa VAT, hoặc khoảng {withVat} gồm VAT.",
      },
    },
    takings: {
      invoiced: {
        other: "{count} cây đã bán theo hóa đơn với giá {amount}.",
      },
      fromTrays: {
        other: "{count} cây đã bán từ khay với giá {amount}.",
      },
      invoicedBeforeVat: {
        other: "{count} cây đã bán theo hóa đơn với giá {amount} chưa VAT.",
      },
      fromTraysBeforeVat: {
        other: "{count} cây đã bán từ khay với giá {amount} chưa VAT.",
      },
      noPrice: {
        other:
          "{count} cây đã bán từ khay mà không ghi giá nên không nằm trong tiền thu.",
      },
      moreWithNoPrice: {
        other:
          "Thêm {count} cây đã bán từ khay mà không ghi giá nên không nằm trong tiền thu.",
      },
    },
    soFar: {
      finishedCostNothing:
        "Lô này đã xong. Thu {taken}, không tốn chi phí, nên lãi {made}.",
      takenOnly: {
        alone: "Đã thu {taken}, không tốn chi phí, nên đến nay lãi {made}.",
        stillToSell: {
          other:
            "Đã thu {taken}, không tốn chi phí, nên đến nay lãi {made}, còn {count} cây để bán.",
        },
      },
      beforeVat: {
        finishedMade:
          "Lô này đã xong. Thu {taken}, chi {cost}, đều chưa VAT, nên lãi {made}.",
        finishedLost:
          "Lô này đã xong. Thu {taken}, chi {cost}, đều chưa VAT, nên lỗ {lost}.",
        finishedEven:
          "Lô này đã xong. Thu {taken}, chi {cost}, đều chưa VAT, nên hòa vốn.",
        costOnly: {
          alone: "Đến nay tốn {cost} chưa VAT.",
          stillToSell: {
            other: "Đến nay tốn {cost} chưa VAT, còn {count} cây để bán.",
          },
        },
        made: {
          alone:
            "Đã thu {taken}, chi {cost}, đều chưa VAT, nên đến nay lãi {made}.",
          stillToSell: {
            other:
              "Đã thu {taken}, chi {cost}, đều chưa VAT, nên đến nay lãi {made}, còn {count} cây để bán.",
          },
        },
        notYet: {
          alone: "Đến nay tốn {cost} và thu {taken}, đều chưa VAT.",
          stillToSell: {
            other:
              "Đến nay tốn {cost} và thu {taken}, đều chưa VAT, còn {count} cây để bán.",
          },
        },
      },
      withVat: {
        finishedMade:
          "Lô này đã xong. Thu {taken}, chi {cost} gồm VAT, nên lãi {made}.",
        finishedLost:
          "Lô này đã xong. Thu {taken}, chi {cost} gồm VAT, nên lỗ {lost}.",
        finishedEven:
          "Lô này đã xong. Thu {taken}, chi {cost} gồm VAT, nên hòa vốn.",
        costOnly: {
          alone: "Đến nay tốn {cost} gồm VAT.",
          stillToSell: {
            other: "Đến nay tốn {cost} gồm VAT, còn {count} cây để bán.",
          },
        },
        made: {
          alone: "Đã thu {taken}, chi {cost} gồm VAT, nên đến nay lãi {made}.",
          stillToSell: {
            other:
              "Đã thu {taken}, chi {cost} gồm VAT, nên đến nay lãi {made}, còn {count} cây để bán.",
          },
        },
        notYet: {
          alone: "Đến nay tốn {cost} gồm VAT và thu {taken}.",
          stillToSell: {
            other:
              "Đến nay tốn {cost} gồm VAT và thu {taken}, còn {count} cây để bán.",
          },
        },
      },
    },
    about: "khoảng {money}",
    pleasePutTheCostInAs: "Hãy nhập chi phí theo bảng và penny, ví dụ 2.99.",
    nobodyHasSaidHowMuchOf:
      "Chưa ai cho biết trong đó có bao nhiêu VAT nên coi như đã gồm VAT {rate}.",
    youSaidThereWasNoVat: "Bạn đã ghi là không có VAT nên hai con số như nhau.",
    youSaidItIncludedVatAt: "Bạn đã ghi là đã gồm VAT {rate}.",
    youSaidWasThePriceBefore:
      "Bạn đã ghi {amountPaid} là giá chưa VAT, và đã cộng thêm VAT {rate}.",
    theseWereCuttingsTakenHereSo:
      "Đây là cành giâm cắt tại vườn nên không tốn tiền mua.",
    someOfTheSeedIsStill:
      "{from} Một phần hạt vẫn còn trong Kho hạt giống nên đây là phần chi phí của lô này.",
    otherBatchesWereStartedFromThe:
      "{from} Các lô khác cũng bắt đầu từ cùng hóa đơn và vẫn còn hạt trong Kho hạt giống nên chi phí được chia cho các lô.",
    otherBatchesWereStartedFromThe2:
      "{from} Các lô khác cũng bắt đầu từ cùng hóa đơn và vẫn còn hạt trong Kho hạt giống nên đây là phần chi phí của lô này.",
    otherBatchesWereStartedFromThe3:
      "{from} Các lô khác cũng bắt đầu từ cùng hóa đơn nên chi phí được chia đều, vì có một lô gieo mà không đếm.",
    otherBatchesWereStartedFromThe4:
      "{from} Các lô khác cũng bắt đầu từ cùng hóa đơn nên đây là phần chi phí của lô này, tính theo số cây ban đầu của mỗi lô.",
    theSupplierInvoiceNowGivesThis:
      "Hóa đơn nhà cung cấp nay đã có chi phí của lô này nên câu trả lời ngày {addedAt} là không tốn chi phí không còn được tính.",
    theSupplierInvoiceNowGivesThis2:
      "Hóa đơn nhà cung cấp nay đã có chi phí của lô này nên số {amountPaid} nhập ngày {addedAt} không còn được tính.",
    withNoVat: "{paid} không có VAT",
    includingVatAt: "{paid} gồm VAT {rate}",
    beforeVatAt: "{paid} chưa gồm VAT {rate}",
    somethingElse: "Khoản khác: {note}",
    theNurseryIsRegisteredForVat:
      "Vườn ươm đã đăng ký VAT nên được hoàn VAT khi mua hàng. Con số chính là số chưa VAT, số gồm VAT để so sánh.",
    theNurseryIsntRegisteredForVat:
      "Vườn ươm chưa đăng ký VAT nên không được hoàn VAT khi mua hàng. Con số chính là số gồm VAT, số chưa VAT để so sánh.",
    thatMakesItWithVatAnd: "Vậy là {withVat} gồm VAT và {beforeVat} chưa VAT.",
    batch: "{commonName}, lô {traceabilityCode}",
    itIsntInATrayNow: "Lô cây hiện không ở khay nào.",
    itsInTrays: {
      other: "Đang ở khay {trays}.",
    },
    itArrivedOnAndIsntIn: "Đến ngày {day} và hiện không ở khay nào.",
    itArrivedOnAndIsIn: {
      other: "Đến ngày {day} và đang ở khay {trays}.",
    },
    itWasSownOnAndIsnt: "Gieo ngày {day} và hiện không ở khay nào.",
    itWasSownOnAndIs: {
      other: "Gieo ngày {day} và đang ở khay {trays}.",
    },
    potsAndCompostForArentCounted: {
      other:
        "Chưa tính chậu và giá thể cho {missing} vì cỡ đó chưa đặt chi phí sang chậu.",
    },
    plantsWerePottedWithNoPot: {
      other:
        "{count} cây được sang chậu mà không ghi cỡ chậu nên chậu của chúng chưa được tính.",
    },
    thesePlantsHaventBeenCountedYet:
      "Số cây này chưa được đếm nên chưa chia được chi phí.",
    nothingHasBeenSpentOnThis:
      "Chưa chi gì cho lô này nên cây của lô không tốn chi phí.",
    noneOfThisBatchsPlantsAre: "Lô này không còn cây nào để chia chi phí.",
    n1FewerWasFoundAtA: "Khi kiểm đếm thiếu 1 cây. Không tính là cây mất.",
    fewerWereFoundAtAStock:
      "Khi kiểm đếm thiếu {value} cây. Không tính là cây mất.",
    moreWereFoundAtAStock: {
      other:
        "Khi kiểm đếm có thêm {count} cây so với đã ghi nên chúng cũng chia chi phí.",
    },
    nothingFromThisBatchHasBeen: "Chưa bán được gì từ lô này.",
    alreadyCounted: "Khoản đó đã được tính trong chi phí mỗi cây.",
  },
  moneyFigures: {
    till: {
      ThisYear:
        "Năm nay quầy thu {taken}. Doanh số ghi từ khay trong cùng thời gian là {trays}.",
      LastYear:
        "Năm ngoái quầy thu {taken}. Doanh số ghi từ khay trong cùng thời gian là {trays}.",
      All: "Tổng cộng quầy thu {taken}, còn doanh số ghi từ khay là {trays}.",
    },
    startedThisYear: "Bắt đầu năm nay",
    startedLastYear: "Bắt đầu năm ngoái",
    allOfThem: "Toàn bộ",
    notKnownYet: "Chưa biết",
    withVat: "{pair} gồm VAT",
    beforeVat: "{pair} chưa VAT",
    soFar: "{amount} đến nay",
    batchesHaveNoCostYetSo: {
      other:
        "{count} lô chưa có chi phí nên số liệu của các cây đó chưa đầy đủ.",
    },
    whatWasSpentAndMadeSo:
      "Chi phí và lãi đến nay chỉ tính các lô đã có chi phí.",
    batchesAreLeftOutOfThe: {
      other:
        "{count} lô không được tính vào chi phí và lợi nhuận vì không ai biết chi phí. Tiền thu của chúng vẫn được tính.",
    },
    noBatchesHaveBeenStartedThis: "Năm nay chưa bắt đầu lô nào.",
    noBatchesWereStartedLastYear: "Năm ngoái không bắt đầu lô nào.",
    nothingHasACostOrA: "Chưa ghi chi phí hay lần bán nào.",
    ofTheseTakingsIsFromPlants:
      "{unbatched} trong số tiền thu này là từ cây bán mà không ghi lô nên được tính cho loại cây chứ không tính cho lô nào.",
    ofTheTakingsForIsFrom:
      "{unbatched} trong tiền thu của {commonName} là từ cây bán mà không ghi lô nên được tính cho loại cây chứ không tính cho lô nào.",
    takenFromPlants: "thu từ bán cây",
    spentOnWhatWentIntoThem: "chi để trồng",
    spentSoFarOnWhatWent: "chi để trồng đến nay",
    whatWasSpentOnWhatWent: "Chưa biết đã chi bao nhiêu để trồng.",
    whatWasMadeIsntKnownYet: "Chưa biết lãi bao nhiêu.",
    moreSpentThanTaken: "chi nhiều hơn thu",
    moreSpentThanTakenSoFar: "chi nhiều hơn thu đến nay",
    madeSoFar: "lãi đến nay",
    countingOnlyBatchesWithAKnown: "chỉ tính các lô đã biết chi phí",
    wentOnPlantsThatWereLost: "chi cho cây đã mất",
    whatWentOnPlantsThatWere: "Chưa biết đã chi bao nhiêu cho cây đã mất.",
    theCostAndProfitFiguresCouldnt:
      "Không tải được số liệu chi phí và lợi nhuận. Hãy thử lại sau giây lát.",
    costWithVat: "Chi phí gồm VAT",
    costBeforeVat: "Chi phí chưa VAT",
    plant: "Cây trồng",
    batches: "Lô cây",
    sold: "Đã bán",
    takings: "Tiền thu",
    theFiguresThatCount: "các con số chính",
    profit: "Lợi nhuận",
    costForEachPlant: "Chi phí mỗi cây",
    lostPlantsHadCost: "Chi phí cây đã mất",
    cost: "Chi phí",
    byYearStarted: "Theo năm bắt đầu",
    takingsByYearStarted: "Tiền thu theo năm bắt đầu",
    yearStarted: "Năm bắt đầu",
    bySupplier: "Theo nhà cung cấp",
    takingsBySupplier: "Tiền thu theo nhà cung cấp",
    supplier: "Nhà cung cấp",
    exVat: "chưa VAT {cost}",
    incVat: "gồm VAT {cost}",
    whatThePlantsCostAndMade: "Chi phí và lãi của cây",
    batchesToCount: "Các lô được tính",
    workingOutTheFigures: "Đang tính số liệu…",
    lostPlantsValue: "giá trị cây đã mất",
    goToCostsToFillIn: "Đến Chi phí cần bổ sung",
    whatEachPlantCostAndMade: "Chi phí và lãi của từng cây",
    seeTheNumbers: "Xem các con số",
    eachPlant: "Từng loại cây",
    downloadTheseFiguresCsv: "Tải các số liệu này (CSV)",
  },
  money: {
    incomeLogged: {
      last12Months: "Thu nhập đã ghi (12 tháng qua)",
      taxYear: "Thu nhập đã ghi (năm thuế này)",
      calendarYear: "Thu nhập đã ghi (năm dương lịch này)",
      allTime: "Thu nhập đã ghi (mọi tháng đã ghi)",
    },
    spendingLogged: {
      last12Months: "Chi tiêu đã ghi (12 tháng qua)",
      taxYear: "Chi tiêu đã ghi (năm thuế này)",
      calendarYear: "Chi tiêu đã ghi (năm dương lịch này)",
      allTime: "Chi tiêu đã ghi (mọi tháng đã ghi)",
    },
    owedOnBills: {
      other:
        "Số tiền mình nợ nhà cung cấp, theo {count} hóa đơn chưa thanh toán.",
    },
    owedOnInvoices: {
      other:
        "Số tiền khách hàng nợ mình, theo {count} hóa đơn bán hàng chưa thanh toán.",
    },
    last12Months: "12 tháng qua",
    thisTaxYear: "Năm thuế này",
    thisCalendarYear: "Năm dương lịch này",
    allTime: "Từ trước đến nay",
    allDates: "Mọi ngày",
    thisTaxYear6AprTo: "Năm thuế này (6/4 đến 5/4)",
    lastTaxYear6AprTo: "Năm thuế trước (6/4 đến 5/4)",
    thisQuarter: "Quý này",
    lastQuarter: "Quý trước",
    excludingVat: "Chưa VAT",
    includingVat: "Gồm VAT",
    compostPotsAndSundries: "Giá thể, chậu và đồ lặt vặt",
    seeds: "Hạt giống",
    boughtInPlants: "Cây mua về",
    inTheLast12Months: "Trong 12 tháng qua",
    inThisTaxYear: "Trong năm thuế này",
    inThisCalendarYear: "Trong năm dương lịch này",
    acrossAllRecordedMonths: "Trong mọi tháng đã ghi",
    tradeInvoicesAndSupplierInvoicesExclude:
      "Hóa đơn bán hàng và hóa đơn nhà cung cấp đều chưa gồm VAT. Tiền thu tại quầy giữ nguyên như đã nhập vì không biết phần VAT. Vì vậy tổng có tiền thu tại quầy có thể vẫn gồm VAT.",
    tradeInvoicesAndSupplierInvoicesInclude:
      "Hóa đơn bán hàng và hóa đơn nhà cung cấp đều gồm VAT. Tiền thu tại quầy hiện như đã nhập.",
    theNurseryIsntRegisteredForVat:
      "Vườn ươm chưa đăng ký VAT nên số liệu bên dưới gồm cả VAT đã trả trên hóa đơn nhà cung cấp, vì không được hoàn lại.",
    youAreComparingSupplierInvoicesBefore:
      "Bạn đang so sánh hóa đơn nhà cung cấp chưa VAT. Chuyển sang Gồm VAT để xem chi phí đầy đủ.",
    moneyFiguresCouldntBeLoadedJust:
      "Không tải được số liệu tài chính. Hãy thử lại sau giây lát.",
    takingsSaved: "Đã lưu {amount} cho {day}.",
    takingsAreAlreadyEnteredForThat:
      "Tiền thu của ngày đó đã được nhập. Hãy hủy trước nếu cần nhập lại.",
    pleaseCheckTheDateAndAmount: "Hãy kiểm tra ngày và số tiền.",
    day: "Ngày",
    taken: "Đã thu",
    notes: "Ghi chú",
    month: "Tháng",
    income: "Thu nhập",
    spending: "Chi tiêu",
    difference: "Chênh lệch",
    runningTotal: "Tổng lũy kế",
    voidTheTakingsFor: "Hủy tiền thu ngày {takenOn}?",
    thoseTakingsCouldntBeVoidedJust:
      "Không hủy được khoản thu này. Hãy thử lại.",
    voidTheTakingsFor2: "Hủy tiền thu ngày {takenOn}",
    void: "Hủy",
    money: "Tài chính",
    moneyFigures: "số liệu tài chính",
    salesAndSpendingUseTheDates:
      "Doanh số và chi tiêu tính theo ngày trên hóa đơn bán hàng, hóa đơn nhà cung cấp, phiếu ghi có và ghi chép tại quầy. Ngày thanh toán có thể khác.",
    addADaysTakings: "Thêm tiền thu trong ngày",
    date: "Ngày",
    amountTaken: "Số tiền thu (£)",
    saveTakings: "Lưu tiền thu",
    ukVatRegistrationThreshold: "Ngưỡng đăng ký VAT của Vương quốc Anh",
    loggedSalesOverTheLast12: "Doanh số đã ghi trong 12 tháng qua vượt £90,000",
    loggedSalesOverTheLast122:
      "Doanh số đã ghi trong 12 tháng qua gần chạm £90,000",
    keepAnEyeOnThe90: "Hãy theo dõi ngưỡng VAT £90,000 của Vương quốc Anh",
    salesLoggedInHortiplannerOverThe:
      "Doanh số ghi trong Hortiplanner 12 tháng qua là {rolling12Income}. Con số này chỉ tính doanh số nhập ở đây, không tính tiền mặt hay thu nhập khác theo dõi ở nơi khác. Hãy so toàn bộ doanh thu của cơ sở với ngưỡng đăng ký VAT £90,000 của Vương quốc Anh và hỏi kế toán nếu cần.",
    fromApril2027SoleTradersWith:
      "Từ tháng 4/2027, người kinh doanh cá thể có thu nhập thuộc diện trên £30,000 cũng phải dùng Making Tax Digital for Income Tax. Hãy giữ hồ sơ thuế và VAT ít nhất 6 năm.",
    govUkRegisterForVat: "GOV.UK: Đăng ký VAT (bằng tiếng Anh)",
    govUkMakingTaxDigital: "GOV.UK: Making Tax Digital (bằng tiếng Anh)",
    ledgerViewOptions: "Tùy chọn xem sổ theo tháng",
    monthsToShow: "Số tháng hiển thị",
    vatOnFigures: "VAT trong số liệu",
    balancesNotPaidYetIncludeVat:
      "{vatRegistered} Số dư chưa thanh toán đã gồm VAT và tính cho mọi ngày.",
    weOweSuppliersThis: "Số tiền mình nợ nhà cung cấp.",
    seeWhoWeOwe: "Xem mình nợ ai",
    youDontOweSuppliersAnything: "Bạn không nợ nhà cung cấp khoản nào.",
    customersOweUsThis: "Số tiền khách hàng nợ mình.",
    seeWhoOwesUs: "Xem ai nợ mình",
    customersDontOweYouAnything: "Khách hàng không nợ bạn khoản nào.",
    ofItemsMarkedAsNotFor:
      "{notForNurseryLeftOutNet} của các mặt hàng được đánh dấu không dùng cho vườn ươm không tính vào chi tiêu. Bạn có thể cho tính trong Thông tin vườn ươm.",
    whereTheMoneyWent: "Tiền đã chi vào đâu",
    spendingCategories: "loại chi tiêu",
    howSpendingInThisPeriodWas:
      "Chi tiêu trong kỳ này chia theo những gì đã mua.",
    spendingByWhatWasBought: "Chi tiêu theo loại hàng mua",
    monthlyLedger: "Sổ theo tháng",
    income2: "Thu nhập: {income}",
    spending2: "Chi tiêu: {spending}",
    difference2: "Chênh lệch: {difference}",
    runningTotal2: "Tổng lũy kế: {runningNet}",
    showRecent6Months: "Hiện 6 tháng gần đây",
    showAllMonths: "Hiện mọi tháng",
    recentTakings: "Tiền thu gần đây",
    takings: "tiền thu",
    noTakingsHaveBeenEnteredYet: "Chưa nhập khoản tiền thu nào.",
    exportForYourAccountant: "Xuất cho kế toán",
    accountantExport: "Bản xuất cho kế toán",
    datesToExport: "Ngày cần xuất",
    downloadForTheAccountantCsv: "Tải về cho kế toán (CSV)",
  },
  losses: {
    uncountedTrays: {
      other: "{plants} + {count} khay chưa đếm",
    },
    uncountedTrays2: {
      other: "{count} khay chưa đếm",
    },
  },
  costsToFillIn: {
    theListOfBatchesCouldntBe:
      "Không tải được danh sách lô. Hãy thử lại sau một phút.",
    theBatchesWillShowWhenTheres: "Các lô sẽ hiện khi có sóng.",
    someoneElseHasAlreadyAnsweredFor:
      "Người khác đã trả lời cho lô {traceabilityCode} nên phần bạn nhập không được lưu và lô không còn trong danh sách này.",
    theAnswerForBatchCouldntBe:
      "Không lưu được câu trả lời cho lô {traceabilityCode}. Hãy thử lại sau một phút.",
    batchIsSavedAsCostingNothing:
      "Đã lưu lô {traceabilityCode} là không tốn chi phí.",
    theCostOfBatchIsSaved: "Đã lưu chi phí của lô {traceabilityCode}.",
    sayThatNobodyKnowsWhatThis:
      "Ghi là không ai biết lô cây này tốn bao nhiêu? Lô sẽ không được tính vào chi phí và lợi nhuận, và vì hiện không ở khay nào nên sau này không thể thay đổi.",
    youveSaidNobodyKnowsWhatBatch:
      "Bạn đã ghi là không ai biết lô {traceabilityCode} tốn bao nhiêu.",
    sayThatNobodyKnowsWhatAny: {
      other:
        "Ghi là không ai biết chi phí của {count} lô này? Lô sẽ không được tính vào chi phí và lợi nhuận. Lô nào còn trong khay thì sau này vẫn thêm được chi phí từ khay đó.",
    },
    thoseAnswersCouldntBeSavedPlease:
      "Không lưu được các câu trả lời đó. Hãy thử lại sau một phút.",
    nothingWasChangedBecauseSomeoneHad:
      "Không có gì thay đổi vì đã có người trả lời cho tất cả các lô.",
    youveSaidNobodyKnowsWhatThose: {
      other: "Bạn đã ghi là không ai biết chi phí của {count} lô đó.",
    },
    backToFigures: "Quay lại Số liệu",
    costsToFillIn: "Chi phí cần bổ sung",
    everyBatchHasACostOr:
      "Mọi lô đều đã có chi phí, hoặc bạn đã ghi là không biết.",
    theseBatchesHaveNoCostYet:
      "Các lô này chưa có chi phí. Với mỗi lô, hãy nhập số tiền mua hạt giống hoặc cây, gồm VAT, hoặc ghi là không tốn chi phí, hoặc không biết. Với lô gieo hạt, hai câu trả lời sau cũng xác nhận đó là hạt tự có hoặc còn thừa, không có hóa đơn nhà cung cấp. Lô không biết chi phí sẽ không được tính vào chi phí và lợi nhuận.",
    batchesHaveNoCostYet: {
      other: "{count} lô chưa có chi phí.",
    },
    saveTheCost: "Lưu chi phí",
    sayWhereItCameFrom: "Cho biết lô cây đến từ đâu",
    itCostNothing: "Không tốn chi phí",
    iDontKnow: "Tôi không biết",
    iDontKnowWhatAnyOf: "Tôi không biết chi phí của lô nào",
  },
  seasonalCashChart: {
    backToZeroOrAbove: "Trở lại từ 0 trở lên: {month}",
    lowestPoint: "Điểm thấp nhất: {runningNet}",
    incomeAndSpending: "Thu nhập và chi tiêu",
    incomeAndSpending2: "thu nhập và chi tiêu",
    chartLegend: "Chú giải biểu đồ",
    income: "Thu nhập",
    spending: "Chi tiêu",
    runningTotal: "Tổng lũy kế",
    noIncomeOrSpendingHasBeen:
      "Chưa ghi thu nhập hay chi tiêu nào. Hãy thêm tiền thu trong ngày hoặc hóa đơn nhà cung cấp để xem doanh số và chi tiêu ở đây.",
    nothingWasRecordedInThisPeriod:
      "Kỳ này chưa ghi gì. Chọn Từ trước đến nay để xem các tháng trước.",
    incomeAndSpendingByMonth: "Thu nhập và chi tiêu theo tháng",
    incomeSpendingRunningTotal:
      "{month}: thu nhập {income}, chi tiêu {spending}, tổng lũy kế {runningNet}",
    lowestPoint2: "Điểm thấp nhất",
    backToZeroOrAbove2: "Trở lại từ 0 trở lên",
    previousMonth: "Tháng trước",
    nextMonth: "Tháng sau",
    monthDifference: "Chênh lệch trong tháng",
  },
  figures: {
    about: "khoảng {percent}",
    plant: "Cây trồng",
    started: "Ban đầu",
    germination: "Tỷ lệ nảy mầm",
    survival: "Tỷ lệ sống",
    lost: "Hao hụt",
    counted: "Kiểm đếm +/−",
    sold: "Đã bán",
    growingNow: "Đang trồng",
    survivalBySupplier: "Tỷ lệ sống theo nhà cung cấp",
    supplier: "Nhà cung cấp",
    survivalByPlace: "Tỷ lệ sống theo vị trí",
    place: "Vị trí",
    arrived: "Đã nhập",
    lostThere: "Mất tại đó",
    survivalByPlace2: "tỷ lệ sống theo vị trí",
    survivalByMonthStarted: "Tỷ lệ sống theo tháng bắt đầu",
    month: "Tháng",
    growingFiguresCouldntBeLoadedJust:
      "Không tải được số liệu trồng trọt. Hãy thử lại sau giây lát.",
    figures: "Số liệu",
    howThePlantsAreGrowing: "Cây đang phát triển thế nào",
    workingOutTheGrowingFigures: "Đang tính số liệu trồng trọt…",
    thereAreNoGrowingFiguresYet:
      "Chưa có số liệu trồng trọt. Khi bạn bắt đầu các lô và ghi nảy mầm, hao hụt và bán hàng, trang này sẽ cho biết mỗi loại cây tốn bao nhiêu, lãi bao nhiêu và tỷ lệ sống ra sao.",
    startABatch: "Bắt đầu lô cây",
    germinationAndSurvivalForEachPlant:
      "Tỷ lệ nảy mầm và tỷ lệ sống của từng loại cây",
    lossesByReason: "Hao hụt theo lý do",
    plantsLostByReason: "Cây đã mất, theo lý do",
    seeTheNumbers: "Xem các con số",
    eachPlant: "Từng loại cây",
    stockCountAdjustments: "Điều chỉnh khi kiểm đếm",
  },
  traceCost: {
    whatThisBatchCostCouldntBe: "Không tải được chi phí của lô này.",
    whatThisBatchCostWillShow: "Chi phí của lô này sẽ hiện khi có sóng.",
    whatItCostAndTook: "Chi phí và tiền thu",
    showWhatItCost: "Hiện chi phí và tiền thu",
    hideWhatItCost: "Ẩn chi phí và tiền thu",
    nothingHasBeenSpentOnThis: "Đến nay chưa chi gì cho lô này.",
  },
  batchCosting: {
    theCostsCouldntBeFetchedJust: "Không tải được chi phí.",
    costsAndTakingsWillShowWhen: "Chi phí và tiền thu sẽ hiện khi có sóng.",
    someoneChangedThatCostInThe:
      "Trong lúc đó có người đã đổi chi phí này. Hiện giờ như sau.",
    thatCostCouldntBeSavedPlease:
      "Không lưu được chi phí đó. Hãy kiểm tra và thử lại.",
    saved: "Đã lưu.",
    theCostIsChanged: "Đã đổi chi phí.",
    theCostIsAdded: "Đã thêm chi phí.",
    theCostIsSaved: "Đã lưu chi phí.",
    theVatIsSaved: "Đã lưu VAT.",
    removeForItStaysInThe:
      "Bỏ {amountPaid} cho {note}? Khoản này vẫn nằm trong danh sách câu trả lời trước.",
    theCostIsRemoved: "Đã bỏ chi phí.",
    changeTheCost: "Đổi chi phí",
    changeTheVat: "Đổi VAT",
    costsAndTakings: "Chi phí và doanh thu",
    batch: "Lô {traceabilityCode}",
    whatItCost: "Chi phí",
    addWhatItCost: "Nhập chi phí",
    iDontKnowWhatItCost: "Tôi không biết tốn bao nhiêu",
    whatBatchCost: "Chi phí của lô {traceabilityCode}",
    what: "Khoản",
    theFiguresThatCount: ", các con số chính",
    withVat: "Gồm VAT{theFiguresThatCount}",
    beforeVat: "Chưa VAT",
    beforeVat2: "Chưa VAT{theFiguresThatCount}",
    withVat2: "Có VAT",
    notKnown: "Không rõ",
    noAnswerYet: "Chưa có câu trả lời",
    goToSupplierInvoices: "Đến Hóa đơn nhà cung cấp",
    potsAndCompost: "Chậu và giá thể",
    notCounted: "Chưa tính",
    goToPotSizes: "Đến Cỡ chậu",
    altogether: "Tổng cộng",
    addAnotherCost: "Thêm chi phí khác",
    howMuchVatWasInThis: "Chi phí này gồm bao nhiêu VAT?",
    theStandardRate: "Thuế suất chuẩn, {standardRate}%",
    theReducedRate: "Thuế suất giảm, {reducedRate}%",
    noneASellerWhoIsntRegistered:
      "Không có. Người bán chưa đăng ký VAT thì không tính VAT.",
    isThePriceWithTheVat: "{amountPaid} là giá đã gồm VAT?",
    yesItsWhatWasPaid: "Đúng, đó là số tiền đã trả.",
    noItsThePriceBeforeVat: "Không, đó là giá chưa VAT.",
    saveTheVat: "Lưu VAT",
    changeThisCost: "Đổi chi phí này",
    whatWasIt: "Đó là khoản gì?",
    whatDidItCostWithVat: "Tốn bao nhiêu, gồm VAT? (£)",
    theyCostNothingBecauseTheyWere: "Không tốn chi phí vì được tặng.",
    itCostNothingBecauseItWas:
      "Không tốn chi phí vì là hạt nhà hoặc được tặng.",
    addThisCost: "Thêm chi phí này",
    saveTheCost: "Lưu chi phí",
    whatEachPlantHasCost: "Chi phí của mỗi cây",
    whatItHasTaken: "Tiền đã thu",
    earlierAnswers: "Các câu trả lời trước",
  },
  addCost: {
    theCostIsKeptOnThis:
      "Chi phí được lưu trên thiết bị này và sẽ được gửi khi có sóng.",
    whatDidItCost: "Chi phí bao nhiêu?",
    putInWhatWasPaidFor:
      "Hãy nhập tổng số tiền đã trả cho tất cả, gồm VAT, không phải giá của một cây.",
    putInWhatWasPaidFor2:
      "Hãy nhập số tiền đã trả cho hạt gieo lô này, gồm VAT, như in trên gói hoặc biên lai. Nếu chỉ gieo một phần gói, hãy nhập khoảng phần giá tương ứng.",
    saveTheCost: "Lưu chi phí",
  },
} as const;
