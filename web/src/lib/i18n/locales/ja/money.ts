export const money = {
  costs: {
    whatItCost: {
      seed: "種子の費用",
      plants: "植物の費用",
      cuttings: "挿し穂の費用",
    },
    noVatEither: {
      seed: "この植物にはVATがかからないため、種子にもかからないものとしています。",
      plants:
        "この植物にはVATがかからないため、購入した植物にもかからないものとしています。",
      cuttings:
        "この植物にはVATがかからないため、挿し穂にもかからないものとしています。",
      cost: "この植物にはVATがかからないため、費用にもかからないものとしています。",
    },
    addedCostOf: {
      seed: "{day}に{name}が種子の費用を追加しました。",
      plants: "{day}に{name}が植物の費用を追加しました。",
      cuttings: "{day}に{name}が挿し穂の費用を追加しました。",
      cost: "{day}に{name}が追加しました。",
    },
    saidItCostNothing: {
      seed: "{day}に{name}が、種子の費用はかからなかったと記録しました。",
      plants: "{day}に{name}が、植物の費用はかからなかったと記録しました。",
      cuttings: "{day}に{name}が、挿し穂の費用はかからなかったと記録しました。",
    },
    nobodyKnows: {
      seed: "種子の費用は誰にも分からないと記録されているため、このロットには合計がありません。",
      plants:
        "植物の費用は誰にも分からないと記録されているため、このロットには合計がありません。",
      cuttings:
        "挿し穂の費用は誰にも分からないと記録されているため、このロットには合計がありません。",
    },
    fromSupplierInvoice: {
      seed: "種子は{day}の{supplier}の仕入請求書からで、費用とVATが記載されています。",
      plants:
        "植物は{day}の{supplier}の仕入請求書からで、費用とVATが記載されています。",
      cuttings:
        "挿し穂は{day}の{supplier}の仕入請求書からで、費用とVATが記載されています。",
    },
    nobodyHasSaid: {
      seed: "このロットの種子の費用が記録されていないため、ロットの費用を計算できません。",
      plants:
        "このロットの植物の費用が記録されていないため、ロットの費用を計算できません。",
      cuttings:
        "このロットの挿し穂の費用が記録されていないため、ロットの費用を計算できません。",
    },
    rowNames: {
      seed: "種子",
      plants: "植物",
      cuttings: "挿し木",
    },
    nobodyHasSaidYet: {
      seed: "種子の費用がまだ記録されていないため、合計がありません。「経営数値」の「未入力の原価」で追加できます。",
      plants:
        "植物の費用がまだ記録されていないため、合計がありません。「経営数値」の「未入力の原価」で追加できます。",
      cuttings:
        "挿し穂の費用がまだ記録されていないため、合計がありません。「経営数値」の「未入力の原価」で追加できます。",
    },
    saidNobodyKnows: {
      seed: "種子の費用は誰にも分からないと記録しました。",
      plants: "植物の費用は誰にも分からないと記録しました。",
      cuttings: "挿し穂の費用は誰にも分からないと記録しました。",
    },
    whatCostWithVat: {
      seed: "種子の費用、VAT込み（£）",
      plants: "植物の費用、VAT込み（£）",
      cuttings: "挿し穂の費用、VAT込み（£）",
    },
    whatWentIn: {
      seed: "費用は植物にかけたもの（種子、鉢、用土、ここに追加したもの）です。売上は植物を販売した金額です。賃金、暖房、家賃は含みません。",
      plants:
        "費用は植物にかけたもの（植物の購入、鉢、用土、ここに追加したもの）です。売上は植物を販売した金額です。賃金、暖房、家賃は含みません。",
      cuttings:
        "費用は植物にかけたもの（挿し穂、鉢、用土、ここに追加したもの）です。売上は植物を販売した金額です。賃金、暖房、家賃は含みません。",
    },
    whatDidItCost: {
      seed: "この種子の費用はいくらでしたか？（£）",
      plants: "この植物は全部でいくらでしたか？（£）",
      cuttings: "この挿し穂の費用はいくらでしたか？（£）",
    },
    batchCost: {
      seed: "ロット {code} の種子の費用",
      plants: "ロット {code} の植物の費用",
      cuttings: "ロット {code} の挿し穂の費用",
    },
    replaced: {
      replacedAmount: "置き換え済み：{amount}、{day}に{name}が追加。",
      replacedAmountFor:
        "置き換え済み：{note}の{amount}、{day}に{name}が追加。",
      removedAmount: "削除済み：{amount}、{day}に{name}が追加。",
      removedAmountFor: "削除済み：{note}の{amount}、{day}に{name}が追加。",
      saidNothing:
        "置き換え済み：{day}に{name}が、費用はかからなかったと記録。",
      saidNotKnown:
        "置き換え済み：{day}に{name}が、費用は誰にも分からないと記録。",
      removedCost: "置き換え済み：{day}に{name}が費用を削除。",
    },
    pots: {
      oneSize: {
        other:
          "{size}に鉢上げした{count}株分で、1株あたりVAT込み{withVat}、税抜{beforeVat}です。",
      },
      size: {
        other:
          "{count}株を{size}に鉢上げしました。1株あたりVAT込み{withVat}、税抜{beforeVat}です。",
      },
      oneSizeAbout: {
        other:
          "{size}に鉢上げした{count}株分で、1株あたりVAT込み{withVat}、税抜約{beforeVat}です。",
      },
      sizeAbout: {
        other:
          "{count}株を{size}に鉢上げしました。1株あたりVAT込み{withVat}、税抜約{beforeVat}です。",
      },
    },
    altogether: {
      same: "費用は全部で{withVat}です（VAT込みも税抜も同じ）。",
      withVatFirst: "費用は全部でVAT込み{withVat}、税抜{beforeVat}です。",
      beforeVatFirst: "費用は全部で税抜{beforeVat}、VAT込み{withVat}です。",
    },
    allLost: {
      same: "このロットの植物はすべて枯死し、費用もすべて失われました：{withVat}（VAT込みも税抜も同じ）。",
      withVatFirst:
        "このロットの植物はすべて枯死し、費用もすべて失われました：VAT込み{withVat}、税抜{beforeVat}。",
      beforeVatFirst:
        "このロットの植物はすべて枯死し、費用もすべて失われました：税抜{beforeVat}、VAT込み{withVat}。",
    },
    eachPlant: {
      same: {
        other:
          "{count}株が栽培中または販売済みのため、1株あたりの費用は約{withVat}です（VAT込みも税抜も同じ）。",
      },
      withVatFirst: {
        other:
          "{count}株が栽培中または販売済みのため、1株あたりの費用はVAT込み約{withVat}、税抜約{beforeVat}です。",
      },
      beforeVatFirst: {
        other:
          "{count}株が栽培中または販売済みのため、1株あたりの費用は税抜約{beforeVat}、VAT込み約{withVat}です。",
      },
    },
    lost: {
      same: {
        other:
          "{count}株が枯死しました。費用は合わせて約{withVat}でした（VAT込みも税抜も同じ）。",
      },
      withVatFirst: {
        other:
          "{count}株が枯死しました。費用は合わせてVAT込み約{withVat}、税抜約{beforeVat}でした。",
      },
      beforeVatFirst: {
        other:
          "{count}株が枯死しました。費用は合わせて税抜約{beforeVat}、VAT込み約{withVat}でした。",
      },
    },
    takings: {
      invoiced: {
        other: "{count}株を請求書で{amount}で販売しました。",
      },
      fromTrays: {
        other: "{count}株をトレイから{amount}で販売しました。",
      },
      invoicedBeforeVat: {
        other: "{count}株を請求書で税抜{amount}で販売しました。",
      },
      fromTraysBeforeVat: {
        other: "{count}株をトレイから税抜{amount}で販売しました。",
      },
      noPrice: {
        other:
          "{count}株は価格を記録せずにトレイから販売したため、売上に含まれていません。",
      },
      moreWithNoPrice: {
        other:
          "さらに{count}株は価格を記録せずにトレイから販売したため、売上に含まれていません。",
      },
    },
    soFar: {
      finishedCostNothing:
        "このロットは終了しました。売上は{taken}、費用はなく、利益は{made}でした。",
      takenOnly: {
        alone: "売上は{taken}、費用はなく、これまでの利益は{made}です。",
        stillToSell: {
          other:
            "売上は{taken}、費用はなく、これまでの利益は{made}です。まだ{count}株が残っています。",
        },
      },
      beforeVat: {
        finishedMade:
          "このロットは終了しました。税抜で売上{taken}、費用{cost}、利益は{made}でした。",
        finishedLost:
          "このロットは終了しました。税抜で売上{taken}、費用{cost}、損失は{lost}でした。",
        finishedEven:
          "このロットは終了しました。税抜で売上{taken}、費用{cost}、利益も損失もありませんでした。",
        costOnly: {
          alone: "これまでの費用は税抜{cost}です。",
          stillToSell: {
            other:
              "これまでの費用は税抜{cost}です。まだ{count}株が残っています。",
          },
        },
        made: {
          alone: "税抜で売上{taken}、費用{cost}、これまでの利益は{made}です。",
          stillToSell: {
            other:
              "税抜で売上{taken}、費用{cost}、これまでの利益は{made}です。まだ{count}株が残っています。",
          },
        },
        notYet: {
          alone: "これまで税抜で費用{cost}、売上{taken}です。",
          stillToSell: {
            other:
              "これまで税抜で費用{cost}、売上{taken}です。まだ{count}株が残っています。",
          },
        },
      },
      withVat: {
        finishedMade:
          "このロットは終了しました。売上{taken}、費用はVAT込み{cost}、利益は{made}でした。",
        finishedLost:
          "このロットは終了しました。売上{taken}、費用はVAT込み{cost}、損失は{lost}でした。",
        finishedEven:
          "このロットは終了しました。売上{taken}、費用はVAT込み{cost}、利益も損失もありませんでした。",
        costOnly: {
          alone: "これまでの費用はVAT込み{cost}です。",
          stillToSell: {
            other:
              "これまでの費用はVAT込み{cost}です。まだ{count}株が残っています。",
          },
        },
        made: {
          alone:
            "売上{taken}、費用はVAT込み{cost}、これまでの利益は{made}です。",
          stillToSell: {
            other:
              "売上{taken}、費用はVAT込み{cost}、これまでの利益は{made}です。まだ{count}株が残っています。",
          },
        },
        notYet: {
          alone: "これまで費用はVAT込み{cost}、売上は{taken}です。",
          stillToSell: {
            other:
              "これまで費用はVAT込み{cost}、売上は{taken}です。まだ{count}株が残っています。",
          },
        },
      },
    },
    about: "約{money}",
    pleasePutTheCostInAs:
      "費用は2.99のように、ポンドとペンスで入力してください。",
    nobodyHasSaidHowMuchOf:
      "VATの金額が記録されていないため、{rate}のVAT込みとしています。",
    youSaidThereWasNoVat: "VATなしと記録したため、2つの数字は同じです。",
    youSaidItIncludedVatAt: "{rate}のVAT込みと記録しました。",
    youSaidWasThePriceBefore:
      "{amountPaid}は税抜価格と記録し、{rate}のVATを加えました。",
    theseWereCuttingsTakenHereSo:
      "ここで採った挿し穂なので、購入費用はかかっていません。",
    someOfTheSeedIsStill:
      "{from} 種子の一部がまだ種子庫にあるため、これはこのロットの分担額です。",
    otherBatchesWereStartedFromThe:
      "{from} 同じ仕入請求書からほかのロットも始まり、種子の一部がまだ種子庫にあるため、費用を分け合っています。",
    otherBatchesWereStartedFromThe2:
      "{from} 同じ仕入請求書からほかのロットも始まり、種子の一部がまだ種子庫にあるため、これはこのロットの分担額です。",
    otherBatchesWereStartedFromThe3:
      "{from} 同じ仕入請求書からほかのロットも始まり、そのうち1つは数えずに種をまいたため、費用を等分しています。",
    otherBatchesWereStartedFromThe4:
      "{from} 同じ仕入請求書からほかのロットも始まったため、これは開始時の株数に応じたこのロットの分担額です。",
    theSupplierInvoiceNowGivesThis:
      "仕入請求書にこのロットの費用が入ったため、{addedAt}の「費用はかからなかった」という回答は数えられなくなりました。",
    theSupplierInvoiceNowGivesThis2:
      "仕入請求書にこのロットの費用が入ったため、{addedAt}に入力した{amountPaid}は数えられなくなりました。",
    withNoVat: "{paid}、VATなし",
    includingVatAt: "{paid}、{rate}のVAT込み",
    beforeVatAt: "{paid}、{rate}のVAT別",
    somethingElse: "その他：{note}",
    theNurseryIsRegisteredForVat:
      "この苗圃はVATに登録しているため、購入時のVATを取り戻せます。基準になるのは税抜の数字で、VAT込みの数字は比較用です。",
    theNurseryIsntRegisteredForVat:
      "この苗圃はVATに登録していないため、購入時のVATを取り戻せません。基準になるのはVAT込みの数字で、税抜の数字は比較用です。",
    thatMakesItWithVatAnd: "VAT込みで{withVat}、税抜で{beforeVat}になります。",
    batch: "{commonName}、ロット {traceabilityCode}",
    itIsntInATrayNow: "今はどのトレイにもありません。",
    itsInTrays: {
      other: "トレイ {trays} にあります。",
    },
    itArrivedOnAndIsntIn: "{day}に届き、今はどのトレイにもありません。",
    itArrivedOnAndIsIn: {
      other: "{day}に届き、トレイ {trays} にあります。",
    },
    itWasSownOnAndIsnt: "{day}に種をまき、今はどのトレイにもありません。",
    itWasSownOnAndIs: {
      other: "{day}に種をまき、トレイ {trays} にあります。",
    },
    potsAndCompostForArentCounted: {
      other:
        "{missing}の鉢と用土は、そのサイズの鉢上げ費用が設定されていないため、含まれていません。",
    },
    plantsWerePottedWithNoPot: {
      other:
        "鉢サイズを記録せずに{count}株を鉢上げしたため、その鉢は含まれていません。",
    },
    thesePlantsHaventBeenCountedYet:
      "この植物はまだ数えていないため、費用を割り振れません。",
    nothingHasBeenSpentOnThis:
      "このロットには何も使っていないため、植物の費用はかかっていません。",
    noneOfThisBatchsPlantsAre:
      "このロットの植物は残っていないため、費用を割り振る相手がありません。",
    n1FewerWasFoundAtA:
      "棚卸しで1株少ないことが分かりました。枯死には数えていません。",
    fewerWereFoundAtAStock:
      "棚卸しで{value}株少ないことが分かりました。枯死には数えていません。",
    moreWereFoundAtAStock: {
      other:
        "棚卸しで記録より{count}株多く見つかったため、その分も費用を分け合っています。",
    },
    nothingFromThisBatchHasBeen: "このロットからはまだ何も売れていません。",
    alreadyCounted: "それは1株あたりの費用にすでに含まれています。",
  },
  moneyFigures: {
    till: {
      ThisYear:
        "今年のレジの売上は{taken}でした。同じ期間にトレイから記録した販売は{trays}です。",
      LastYear:
        "昨年のレジの売上は{taken}でした。同じ期間にトレイから記録した販売は{trays}です。",
      All: "レジの売上は全部で{taken}、トレイから記録した販売は{trays}です。",
    },
    startedThisYear: "今年始めたもの",
    startedLastYear: "昨年始めたもの",
    allOfThem: "全数",
    notKnownYet: "まだ不明",
    withVat: "{pair}（VAT込み）",
    beforeVat: "{pair}（税抜）",
    soFar: "これまでに{amount}",
    batchesHaveNoCostYetSo: {
      other:
        "{count}件のロットにまだ費用がないため、その植物の数字は不完全です。",
    },
    whatWasSpentAndMadeSo:
      "これまでの支出と利益は、費用のあるロットだけを数えています。",
    batchesAreLeftOutOfThe: {
      other:
        "費用が誰にも分からないため、{count}件のロットを費用と利益から除いています。売上は数えています。",
    },
    noBatchesHaveBeenStartedThis: "今年始めたロットはまだありません。",
    noBatchesWereStartedLastYear: "昨年始めたロットはありません。",
    nothingHasACostOrA: "費用も販売もまだ記録されていません。",
    ofTheseTakingsIsFromPlants:
      "この売上のうち{unbatched}は、ロットを指定せずに販売した植物の分です。植物の売上には入りますが、どのロットにも入りません。",
    ofTheTakingsForIsFrom:
      "{commonName}の売上のうち{unbatched}は、ロットを指定せずに販売した植物の分です。植物の売上には入りますが、どのロットにも入りません。",
    takenFromPlants: "植物の売上",
    spentOnWhatWentIntoThem: "その栽培にかけた費用",
    spentSoFarOnWhatWent: "その栽培にこれまでかけた費用",
    whatWasSpentOnWhatWent: "栽培にかけた費用はまだ分かりません。",
    whatWasMadeIsntKnownYet: "利益はまだ分かりません。",
    moreSpentThanTaken: "売上より多く支出",
    moreSpentThanTakenSoFar: "これまで売上より多く支出",
    madeSoFar: "これまでの利益",
    countingOnlyBatchesWithAKnown: "費用が分かるロットのみ",
    wentOnPlantsThatWereLost: "枯死した植物の費用",
    whatWentOnPlantsThatWere: "枯死した植物の費用はまだ分かりません。",
    theCostAndProfitFiguresCouldnt:
      "費用と利益の数字を読み込めませんでした。少し待ってからもう一度お試しください。",
    costWithVat: "VAT込みの費用",
    costBeforeVat: "VAT抜きの費用",
    plant: "植物",
    batches: "ロット",
    sold: "販売",
    takings: "売上",
    theFiguresThatCount: "基準になる数字",
    profit: "利益",
    costForEachPlant: "1株あたりの費用",
    lostPlantsHadCost: "枯死した植物の費用",
    cost: "原価",
    byYearStarted: "開始年別",
    takingsByYearStarted: "開始年別の売上",
    yearStarted: "開始年",
    bySupplier: "仕入先別",
    takingsBySupplier: "仕入先別の売上",
    supplier: "仕入先",
    exVat: "税抜 {cost}",
    incVat: "VAT込み {cost}",
    whatThePlantsCostAndMade: "植物の費用と利益",
    batchesToCount: "対象のロット",
    workingOutTheFigures: "数字を計算しています…",
    lostPlantsValue: "枯死した植物の金額",
    goToCostsToFillIn: "「未入力の原価」へ",
    whatEachPlantCostAndMade: "植物ごとの費用と利益",
    seeTheNumbers: "数字を見る",
    eachPlant: "植物ごと",
    downloadTheseFiguresCsv: "この数字をダウンロード（CSV）",
  },
  money: {
    incomeLogged: {
      last12Months: "記録した収入（過去12か月）",
      taxYear: "記録した収入（今課税年度）",
      calendarYear: "記録した収入（今年）",
      allTime: "記録した収入（記録のある全期間）",
    },
    spendingLogged: {
      last12Months: "記録した支出（過去12か月）",
      taxYear: "記録した支出（今課税年度）",
      calendarYear: "記録した支出（今年）",
      allTime: "記録した支出（記録のある全期間）",
    },
    owedOnBills: {
      other: "仕入先への未払い額です（未払いの仕入請求書{count}件）。",
    },
    owedOnInvoices: {
      other: "顧客からの未入金額です（未入金の売上請求書{count}件）。",
    },
    last12Months: "過去12か月",
    thisTaxYear: "今課税年度",
    thisCalendarYear: "今年（1月から12月）",
    allTime: "全期間",
    allDates: "すべての日付",
    thisTaxYear6AprTo: "今課税年度（4月6日から4月5日）",
    lastTaxYear6AprTo: "前課税年度（4月6日から4月5日）",
    thisQuarter: "今四半期",
    lastQuarter: "前四半期",
    excludingVat: "税抜",
    includingVat: "VAT込み",
    compostPotsAndSundries: "用土、鉢、小物",
    seeds: "種子",
    boughtInPlants: "購入した植物",
    inTheLast12Months: "過去12か月",
    inThisTaxYear: "今課税年度",
    inThisCalendarYear: "今年",
    acrossAllRecordedMonths: "記録のある全期間",
    tradeInvoicesAndSupplierInvoicesExclude:
      "売上請求書と仕入請求書は税抜です。レジの売上はVATの内訳が分からないため、入力したままの金額です。レジの売上を含む合計には、VATが含まれている場合があります。",
    tradeInvoicesAndSupplierInvoicesInclude:
      "売上請求書と仕入請求書はVAT込みです。レジの売上は入力したままの金額です。",
    theNurseryIsntRegisteredForVat:
      "この苗圃はVATに登録していません。支払ったVATは取り戻せないため、下の数字には仕入請求書のVATが含まれています。",
    youAreComparingSupplierInvoicesBefore:
      "仕入請求書を税抜で比較しています。全額を見るには「VAT込み」に切り替えてください。",
    moneyFiguresCouldntBeLoadedJust:
      "会計の数字を読み込めませんでした。少し待ってからもう一度お試しください。",
    takingsSaved: "{day}の売上{amount}を保存しました。",
    takingsAreAlreadyEnteredForThat:
      "その日の売上はすでに入力されています。入力し直す場合は、先に無効にしてください。",
    pleaseCheckTheDateAndAmount: "日付と金額を確認してください。",
    day: "日",
    taken: "売上",
    notes: "メモ",
    month: "月",
    income: "収入",
    spending: "支出",
    difference: "差額",
    runningTotal: "累計",
    voidTheTakingsFor: "{takenOn}の売上を無効にしますか？",
    thoseTakingsCouldntBeVoidedJust:
      "この売上を無効にできませんでした。もう一度お試しください。",
    voidTheTakingsFor2: "{takenOn}の売上を無効にする",
    void: "無効にする",
    money: "会計",
    moneyFigures: "会計の数字",
    salesAndSpendingUseTheDates:
      "販売と支出は、売上請求書、仕入請求書、クレジットノート、レジの記録の日付で集計します。支払日とは異なる場合があります。",
    addADaysTakings: "1日の売上を追加",
    date: "日付",
    amountTaken: "売上金額（£）",
    saveTakings: "売上を保存",
    ukVatRegistrationThreshold: "英国のVAT登録基準額",
    loggedSalesOverTheLast12: "過去12か月に記録した販売が£90,000を超えています",
    loggedSalesOverTheLast122:
      "過去12か月に記録した販売が£90,000に近づいています",
    keepAnEyeOnThe90: "英国のVAT基準額£90,000に注意してください",
    salesLoggedInHortiplannerOverThe:
      "過去12か月にHortiplannerに記録した販売の合計は{rolling12Income}です。ここに入力した販売だけの合計で、ほかで管理している現金やその他の事業収入は含みません。事業全体の売上高を英国のVAT登録基準額£90,000と照らし合わせ、必要に応じて会計士に相談してください。",
    fromApril2027SoleTradersWith:
      "2027年4月から、対象収入が£30,000を超える個人事業主はMaking Tax Digital for Income Taxも利用する必要があります。税金とVATの記録は6年以上保管してください。",
    govUkRegisterForVat: "GOV.UK：VATの登録（英語）",
    govUkMakingTaxDigital: "GOV.UK：Making Tax Digital（英語）",
    ledgerViewOptions: "月別帳簿の表示設定",
    monthsToShow: "表示する月",
    vatOnFigures: "数字のVAT",
    balancesNotPaidYetIncludeVat:
      "{vatRegistered} 未払いと未入金の残高はVAT込みで、すべての日付が対象です。",
    weOweSuppliersThis: "仕入先への未払い額です。",
    seeWhoWeOwe: "支払先を見る",
    youDontOweSuppliersAnything: "仕入先への未払いはありません。",
    customersOweUsThis: "顧客からの未入金額です。",
    seeWhoOwesUs: "未入金の顧客を見る",
    customersDontOweYouAnything: "顧客からの未入金はありません。",
    ofItemsMarkedAsNotFor:
      "苗圃用ではないとした品目の{notForNurseryLeftOutNet}は、支出に含まれていません。「苗圃の情報」で含めるように変更できます。",
    whereTheMoneyWent: "お金の使い道",
    spendingCategories: "支出の種類",
    howSpendingInThisPeriodWas:
      "この期間の支出を、買ったもの別に分けたものです。",
    spendingByWhatWasBought: "買ったもの別の支出",
    monthlyLedger: "月別帳簿",
    income2: "収入：{income}",
    spending2: "支出：{spending}",
    difference2: "差額：{difference}",
    runningTotal2: "累計：{runningNet}",
    showRecent6Months: "直近6か月を表示",
    showAllMonths: "すべての月を表示",
    recentTakings: "最近の売上",
    takings: "売上",
    noTakingsHaveBeenEnteredYet: "売上はまだ入力されていません。",
    exportForYourAccountant: "会計士向けの書き出し",
    accountantExport: "会計士向け書き出し",
    datesToExport: "書き出す日付",
    downloadForTheAccountantCsv: "会計士用にダウンロード（CSV）",
  },
  losses: {
    uncountedTrays: {
      other: "{plants} + 数えていないトレイ{count}枚",
    },
    uncountedTrays2: {
      other: "数えていないトレイ{count}枚",
    },
  },
  costsToFillIn: {
    theListOfBatchesCouldntBe:
      "ロットの一覧を読み込めませんでした。1分ほど待ってからもう一度お試しください。",
    theBatchesWillShowWhenTheres: "ロットは電波がつながると表示されます。",
    someoneElseHasAlreadyAnsweredFor:
      "ロット {traceabilityCode} はほかの人がすでに回答したため、入力内容は保存されず、この一覧からも外れました。",
    theAnswerForBatchCouldntBe:
      "ロット {traceabilityCode} の回答を保存できませんでした。1分ほど待ってからもう一度お試しください。",
    batchIsSavedAsCostingNothing:
      "ロット {traceabilityCode} は費用なしとして保存しました。",
    theCostOfBatchIsSaved: "ロット {traceabilityCode} の費用を保存しました。",
    sayThatNobodyKnowsWhatThis:
      "このロットの費用は誰にも分からないことにしますか？費用と利益の数字から除かれます。今はどのトレイにもないため、後から変更できません。",
    youveSaidNobodyKnowsWhatBatch:
      "ロット {traceabilityCode} の費用は誰にも分からないと記録しました。",
    sayThatNobodyKnowsWhatAny: {
      other:
        "{count}件のロットの費用は誰にも分からないと記録しますか？費用と利益の数字から除かれます。まだトレイにあるロットは、後でそのトレイから費用を追加できます。",
    },
    thoseAnswersCouldntBeSavedPlease:
      "回答を保存できませんでした。1分ほど待ってからもう一度お試しください。",
    nothingWasChangedBecauseSomeoneHad:
      "すべてほかの人がすでに回答していたため、何も変更されていません。",
    youveSaidNobodyKnowsWhatThose: {
      other: "{count}件のロットの費用は誰にも分からないと記録しました。",
    },
    backToFigures: "「経営数値」に戻る",
    costsToFillIn: "未入力の原価",
    everyBatchHasACostOr:
      "すべてのロットに費用が入っているか、不明と記録されています。",
    theseBatchesHaveNoCostYet:
      "これらのロットにはまだ費用がありません。それぞれ、種子や植物の費用をVAT込みで入力するか、費用はかからなかった、または分からないと記録してください。種子のロットで「かからなかった」「分からない」とした場合は、仕入請求書のない自家採種または残りの種子だったことの確認にもなります。費用が分からないロットは、費用と利益の数字から除かれます。",
    batchesHaveNoCostYet: {
      other: "{count}件のロットにまだ費用がありません。",
    },
    saveTheCost: "費用を保存",
    sayWhereItCameFrom: "入手元を記録",
    itCostNothing: "費用はかからなかった",
    iDontKnow: "分からない",
    iDontKnowWhatAnyOf: "どれも費用が分からない",
  },
  seasonalCashChart: {
    backToZeroOrAbove: "ゼロ以上に回復：{month}",
    lowestPoint: "最低点：{runningNet}",
    incomeAndSpending: "収入と支出",
    incomeAndSpending2: "収入と支出",
    chartLegend: "グラフの凡例",
    income: "収入",
    spending: "支出",
    runningTotal: "累計",
    noIncomeOrSpendingHasBeen:
      "収入も支出もまだ記録されていません。1日の売上か仕入請求書を追加すると、販売と支出がここに表示されます。",
    nothingWasRecordedInThisPeriod:
      "この期間の記録はまだありません。「全期間」を選ぶと以前の月が見られます。",
    incomeAndSpendingByMonth: "月別の収入と支出",
    incomeSpendingRunningTotal:
      "{month}：収入 {income}、支出 {spending}、累計 {runningNet}",
    lowestPoint2: "最低点",
    backToZeroOrAbove2: "ゼロ以上に回復",
    previousMonth: "前の月",
    nextMonth: "次の月",
    monthDifference: "月の差額",
  },
  figures: {
    about: "約{percent}",
    plant: "植物",
    started: "開始",
    germination: "発芽率",
    survival: "生存率",
    lost: "損失",
    counted: "棚卸し +/−",
    sold: "販売",
    growingNow: "栽培中",
    survivalBySupplier: "仕入先別の生存率",
    supplier: "仕入先",
    survivalByPlace: "場所別の生存率",
    place: "場所",
    arrived: "受入",
    lostThere: "そこでの枯死",
    survivalByPlace2: "場所別の生存率",
    survivalByMonthStarted: "開始月別の生存率",
    month: "月",
    growingFiguresCouldntBeLoadedJust:
      "栽培の数字を読み込めませんでした。少し待ってからもう一度お試しください。",
    figures: "経営数値",
    howThePlantsAreGrowing: "植物の育ち具合",
    workingOutTheGrowingFigures: "栽培の数字を計算しています…",
    thereAreNoGrowingFiguresYet:
      "栽培の数字はまだありません。ロットを始めて発芽、枯死、販売を記録すると、植物ごとの費用と利益、生存率がこのページに表示されます。",
    startABatch: "ロットを開始",
    germinationAndSurvivalForEachPlant: "植物ごとの発芽率と生存率",
    lossesByReason: "理由別の枯死",
    plantsLostByReason: "枯死した植物、理由別",
    seeTheNumbers: "数字を見る",
    eachPlant: "植物ごと",
    stockCountAdjustments: "棚卸しの調整",
  },
  traceCost: {
    whatThisBatchCostCouldntBe: "このロットの費用を読み込めませんでした。",
    whatThisBatchCostWillShow:
      "このロットの費用は電波がつながると表示されます。",
    whatItCostAndTook: "費用と売上",
    showWhatItCost: "費用と売上を表示",
    hideWhatItCost: "費用と売上を隠す",
    nothingHasBeenSpentOnThis: "このロットにはまだ何も使っていません。",
  },
  batchCosting: {
    theCostsCouldntBeFetchedJust: "費用を読み込めませんでした。",
    costsAndTakingsWillShowWhen: "費用と売上は電波がつながると表示されます。",
    someoneChangedThatCostInThe:
      "その間にほかの人がこの費用を変更しました。現在の内容はこちらです。",
    thatCostCouldntBeSavedPlease:
      "この費用を保存できませんでした。確認してもう一度お試しください。",
    saved: "保存しました。",
    theCostIsChanged: "費用を変更しました。",
    theCostIsAdded: "費用を追加しました。",
    theCostIsSaved: "費用を保存しました。",
    theVatIsSaved: "VATを保存しました。",
    removeForItStaysInThe:
      "{note}の{amountPaid}を削除しますか？以前の回答の一覧には残ります。",
    theCostIsRemoved: "費用を削除しました。",
    changeTheCost: "費用を変更",
    changeTheVat: "VATを変更",
    costsAndTakings: "原価と売上",
    batch: "ロット {traceabilityCode}",
    whatItCost: "費用",
    addWhatItCost: "原価を入力",
    iDontKnowWhatItCost: "費用が分からない",
    whatBatchCost: "ロット {traceabilityCode} の費用",
    what: "内容",
    theFiguresThatCount: "、基準になる数字",
    withVat: "VAT込み{theFiguresThatCount}",
    beforeVat: "税抜",
    beforeVat2: "税抜{theFiguresThatCount}",
    withVat2: "税込",
    notKnown: "不明",
    noAnswerYet: "まだ回答がありません",
    goToSupplierInvoices: "「仕入請求書」へ",
    potsAndCompost: "鉢と用土",
    notCounted: "数えていません",
    goToPotSizes: "「鉢サイズ」へ",
    altogether: "合計",
    addAnotherCost: "別の費用を追加",
    howMuchVatWasInThis: "この費用にVATはいくら含まれていましたか？",
    theStandardRate: "標準税率、{standardRate}%",
    theReducedRate: "軽減税率、{reducedRate}%",
    noneASellerWhoIsntRegistered:
      "なし。VATに登録していない販売者はVATを請求しません。",
    isThePriceWithTheVat: "{amountPaid}はVAT込みの価格ですか？",
    yesItsWhatWasPaid: "はい、支払った金額です。",
    noItsThePriceBeforeVat: "いいえ、税抜価格です。",
    saveTheVat: "VATを保存",
    changeThisCost: "この費用を変更",
    whatWasIt: "何の費用ですか？",
    whatDidItCostWithVat: "VAT込みでいくらでしたか？（£）",
    theyCostNothingBecauseTheyWere:
      "もらったものなので、費用はかかっていません。",
    itCostNothingBecauseItWas:
      "自家採種の種子またはもらったものなので、費用はかかっていません。",
    addThisCost: "この費用を追加",
    saveTheCost: "費用を保存",
    whatEachPlantHasCost: "1株あたりの費用",
    whatItHasTaken: "これまでの売上",
    earlierAnswers: "以前の回答",
  },
  addCost: {
    theCostIsKeptOnThis:
      "費用はこの端末に保存され、電波がつながると送信されます。",
    whatDidItCost: "原価はいくら？",
    putInWhatWasPaidFor:
      "1株の価格ではなく、全部で支払った金額をVAT込みで入力してください。",
    putInWhatWasPaidFor2:
      "このロットでまいた種子に支払った金額を、種袋や領収書に書かれているとおりVAT込みで入力してください。種袋の一部だけをまいた場合は、その分のおおよその金額を入力してください。",
    saveTheCost: "費用を保存",
  },
} as const;
