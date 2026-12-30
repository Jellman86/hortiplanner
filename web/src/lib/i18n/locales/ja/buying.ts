export const buying = {
  purchases: {
    runningTotal: {
      other: "累計（VAT込み）：{count}品目で{total}",
    },
    supplierAndDetails: "仕入先と詳細",
    itemsAndCosts: "品目と費用",
    checkAndSave: "確認して保存",
    invoiceAndDetails: "請求書と詳細",
    uploadedInvoice: "アップロードした請求書",
    savedInvoice: "保存した請求書",
    pleaseAddAtLeastOneItem: "続ける前に、品目を1つ以上追加してください。",
    pleaseEnterADescriptionForEach: "各品目の説明を入力してください。",
    pleaseEnterAWholeNumberGreater:
      "数量は1以上の整数で入力するか、空欄にしてください。",
    pleaseEnterACostBeforeVat:
      "各品目のVAT抜きの費用を小数点以下2桁までで入力してください。",
    pleaseEnterVatWithUpTo:
      "各品目のVATを小数点以下2桁までで入力してください。",
    pleaseChooseASupplierBeforeContinuing: "続ける前に仕入先を選んでください。",
    changeSupplierInvoice: "仕入請求書を変更",
    addASupplierInvoice: "仕入請求書を追加",
    addedAsASupplierAndSelected:
      "{name}を仕入先に追加し、この請求書に設定しました。",
    someLinesOnThisSupplierInvoice:
      "この仕入請求書には、すでにロットを開始した明細があります。保存する前にその行をよく確認してください。",
    supplierInvoicesCouldntBeLoadedJust:
      "仕入請求書を読み込めませんでした。少し待ってからもう一度お試しください。",
    suppliersCouldntBeLoadedJustNow:
      "仕入先を読み込めませんでした。少し待ってからもう一度お試しください。",
    plantsCouldntBeLoadedJustNow:
      "植物を読み込めませんでした。少し待ってからもう一度お試しください。",
    theChangesWereSavedButThe:
      "変更は保存しましたが、新しい請求書を領収書として添付できませんでした。「請求書」タブから追加できます。",
    changesToThisSupplierInvoiceFrom:
      "{savedSupplier}のこの仕入請求書の変更を保存しました。",
    changesToThisSupplierInvoiceHave: "この仕入請求書の変更を保存しました。",
    theSupplierInvoiceWasSavedBut:
      "仕入請求書は保存しましたが、ファイルを領収書として添付できませんでした。下から追加できます。",
    thisSupplierInvoiceFromHasBeen:
      "{savedSupplier}のこの仕入請求書を保存しました。",
    thisSupplierInvoiceHasBeenSaved: "この仕入請求書を保存しました。",
    pleaseCheckTheSupplierDateAnd: "仕入先、日付、金額を確認してください。",
    thatPaymentChangeCouldntBeSaved:
      "支払いの変更を保存できませんでした。もう一度お試しください。",
    thatFileIsBiggerThan10:
      "ファイルが10 MBを超えています。小さいものを選んでください。",
    pleaseChooseAPhotoJpegPng:
      "写真（JPEG、PNG、WebP）またはPDFを選んでください。",
    thisSupplierInvoiceChangedBeforeThe:
      "領収書を保存する前に、この仕入請求書が変更されました。更新してもう一度お試しください。",
    thatReceiptCouldntBeSavedJust:
      "領収書を保存できませんでした。もう一度お試しください。",
    removeThisInvoiceOrReceiptFrom:
      "この請求書または領収書を仕入請求書から外しますか？",
    thatReceiptCouldntBeRemovedJust: "領収書を外せませんでした。",
    thatInvoiceCouldntBeVoidedJust:
      "請求書を無効にできませんでした。もう一度お試しください。",
    newestFirst: "新しい順",
    oldestFirst: "古い順",
    supplierAToZ: "仕入先 A→Z",
    supplierZToA: "仕入先 Z→A",
    highestTotalFirst: "合計の高い順",
    lowestTotalFirst: "合計の低い順",
    backToSupplierInvoice: "仕入請求書に戻る",
    backToSupplierInvoices: "仕入請求書の一覧に戻る",
    changeThisSupplierInvoice: "この仕入請求書を変更",
    supplierInvoiceSteps: "仕入請求書の手順",
    yourUnfinishedSupplierInvoiceWasBrought:
      "作成途中の仕入請求書を復元しました。",
    startAgain: "最初からやり直す",
    goToTheNextItemTo: {
      other: "次の確認する品目へ",
    },
    addAsASupplier: "{unmatchedSupplierName}を仕入先に追加",
    whatWasFilledIn: "入力された内容",
    tryReadingWithAiInstead: "代わりにAIで読み取る",
    restoreOriginalSupplierInvoice: "元の仕入請求書に戻す",
    clearTheForm: "フォームを空にする",
    whetherItsBeenPaidAndAny:
      "支払い状況と領収書は、変更を保存してもこの仕入請求書に残ります。",
    fillInFromAnInvoice: "請求書から入力",
    readAnInvoiceOrEnterDetails: "請求書を読み取るか、手で入力",
    readingAnInvoice: "請求書の読み取り",
    readASavedReceiptOrUpload:
      "保存済みの領収書を読み取るか、新しいPDF、スキャン、写真をアップロードすると、品目が更新されます。内容を確認してください。",
    thisWorksWithADigitalPdf:
      "請求書のPDF、スキャン、写真が使えます。内容を自動で入力するので確認してください。ファイルは領収書として添付されます。",
    readSavedReceipt: {
      other: "保存した領収書{idx}を読み取る",
    },
    readReceiptWithAi: {
      other: "領収書{idx}をAIで読み取る",
    },
    uploadAndReadAnotherInvoice: "別の請求書をアップロードして読み取る",
    readAnInvoiceWithAi: "AIで請求書を読み取る",
    willBeSavedAsTheReceipt: "{name}は領収書として保存されます。",
    fillInFromAnInvoiceReads:
      "「請求書から入力」は、ファイルを苗圃の外に送らず、このサーバーで読み取ります。AIでの読み取りは任意です。設定で選んだAIサービスにこの請求書だけを送り（データ収集はオフ、スキャンページはMistralを使用）、結果を確認するまで何も保存しません。",
    supplier: "仕入先",
    choose: "選択…",
    addANewSupplier: "新しい仕入先を追加…",
    addANewSupplier2: "新しい仕入先を追加",
    date: "日付",
    invoiceReference: "請求書番号",
    batchesHaveAlreadyBeenStartedFrom: {
      other:
        "この仕入請求書からすでにロットを開始しているため、仕入先と日付は変更できません。",
    },
    enterEachItemWithItsCost:
      "各品目をVAT抜きの費用で入力し、種子・植物・資材のどれかを選んでください。ロットになるのは植物と種子だけです。",
    itemOf: "品目 {index} / {count}",
    thisItemIsRight: "この品目は正しい",
    item: "品目",
    whatItIs: "種類",
    lineCategories: "明細の種類",
    notForTheNursery: "苗圃用ではない",
    theNotForTheNurseryTick: "「苗圃用ではない」のチェック",
    aBatchWasStartedFromThis:
      "この品目からロットを開始しているため、苗圃の在庫のままになります。",
    suggestedAsSeedSeedsPkt: "種子の可能性 · {seedsPerPacket}粒/袋",
    suggestedAsSeed: "種子の可能性",
    sowBy: "播種期限 {sowBy}",
    lot: "· ロット {sourceReference}",
    seedStoreName: "種子庫での名前",
    cleanNameForSeedStore: "種子庫用の見やすい名前",
    matchToPlantOptional: "植物と紐づけ（任意）",
    matchLaterInSeedStore: "後で種子庫で紐づける",
    suggestedMatches: "候補",
    allNurseryPlants: "苗圃の植物すべて",
    createNewPlant: "新しい植物を作成",
    savedToSeedStoreCode: "種子庫に保存済み · コード {supplierCode}",
    savedToSeedStore: "種子庫に保存済み",
    origin: "· 原産 {originCountry}",
    quantity: "数量",
    costBeforeVatColumn: "VAT抜きの費用（£）",
    costOfAllOfTheseBefore: "全部の費用、VAT抜き（£）",
    thatsEachBeforeVat: "VAT抜きで1つ{net}です。",
    vatRate: "VAT率",
    vat: "VAT（£）",
    removeThisItem: "この品目を外す",
    batchesWereStartedFromThisItem: {
      other:
        "この品目から{count}件のロットを開始しているため、種子または植物のままとなり、外せません。",
    },
    theVatRatesCouldntBeFetched:
      "VAT率を取得できませんでした。各品目のVATを入力してください。",
    addAnotherItem: "品目を追加",
    markAllPlantsAsSeed: "植物をすべて種子にする",
    checkTheSupplierItemsAndVat:
      "保存する前に、仕入先、品目、VATの内訳を請求書と照合してください。",
    notChosen: "未選択",
    items: "品目",
    untitledItem: "名前のない品目",
    altogetherWhichIsEach: "{description} {qty}、合計{netVal}、1つ{netVal2}",
    notForTheNurserySoIt: "苗圃用ではないため、在庫には入りません。",
    seedStore: "種子庫：{seedStockDescription}",
    vat2: "{netVal} + VAT {vatVal}",
    costBeforeVat: "VAT抜きの費用：{net}",
    vat3: "VAT: {totalVat}",
    vatAt: "VAT {rate}%: {vat}",
    totalWithVat: "VAT込みの合計：{total}",
    theVatOnEachItemIs:
      "各品目のVATは税率から計算し、多くの請求書と同じく、足すと合計のVATになるようにしています。請求書と合わない数字があれば、品目の手順に戻って正しい金額を入力してください。",
    saveChanges: "変更を保存",
    saveSupplierInvoice: "仕入請求書を保存",
    skipToTotals: "合計へ進む",
    openPdf: "PDFを開く",
    previewOfInvoice: "請求書のプレビュー",
    supplierInvoices: "仕入請求書",
    loadingSupplierInvoices: "仕入請求書を読み込んでいます…",
    weOweSuppliers: "仕入先への未払いは{owed}です。",
    nothingIsOwedToSuppliers: "仕入先への未払いはありません。",
    addASupplierInvoiceToTrack:
      "仕入請求書を追加すると、費用を管理し、ロットを開始できます。",
    supplierInvoicesRecorded: {
      other: "仕入請求書 {count}件を記録済み。",
    },
    filterSupplierInvoices: "仕入請求書を絞り込む",
    supplierRefOrItem: "仕入先、番号、品目",
    sortSupplierInvoices: "仕入請求書を並べ替え",
    notPaid: "未払い（{unpaidCount}）",
    notPaid2: "未払い",
    hasSeed: "種子あり（{seedPurchaseCount}）",
    hasSeed2: "種子あり",
    voided: "無効（{count}）",
    noVoidedInvoicesMatchTheseFilters:
      "この条件に合う無効な請求書はありません。",
    noSupplierInvoicesHaveBeenRecorded: "仕入請求書はまだ記録されていません。",
    noSupplierInvoicesMatchTheseFilters:
      "この条件に合う仕入請求書はありません。",
    voided2: "無効",
    paid: "支払い済み {paidOn}",
    total: "合計",
    paid2: "支払済",
    open: "開く",
    andMore: "ほか{count}件…",
    netVat: "税抜 {netTotal} + VAT {vatTotal}",
    supplierInvoices2: "仕入請求書",
    items2: {
      other: "{count}品目",
    },
    plantLines: {
      other: "植物{count}行",
    },
    sundries: {
      other: "資材{count}点",
    },
    notForTheNursery2: " · 苗圃用以外 {personal}",
    itemWords: {
      seed: "種子",
      plants: "植物",
      sundries: "資材",
      seedLines: {
        other: "種子{count}点",
      },
    },
  },
  invoices: {
    missingDetails: {
      name: "名前",
      address: "住所",
      vatNumber: "VAT番号",
      one: "苗圃の{details}がまだ入力されていません。請求書に必要で、発行後は変更できないため、先に入力してください。",
      several:
        "苗圃の{details}がまだ入力されていません。請求書に必要で、発行後は変更できないため、先に入力してください。",
    },
    nurseryDetails: "苗圃の情報",
    vatRates: "VAT率",
    couldntBeLoadedJustNowSo:
      "{list}を読み込めませんでした。もう一度試すまで、新しい請求書は作成できません。",
    thePlantList: "植物の一覧",
    couldntBeLoadedJustNowYou:
      "{list}を読み込めませんでした。明細を手で入力するか、もう一度お試しください。",
    newTradeInvoice: "新しい売上請求書",
    all: "すべて",
    notPaid: "未入金",
    paid: "支払済",
    credited: "取消済み",
    date: "日付",
    customer: "取引先",
    total: "合計",
    standing: "有効",
    invoicesCouldntBeLoadedJustNow:
      "請求書を読み込めませんでした。少し待ってからもう一度お試しください。",
    theVatSettingsCouldntBeReloaded:
      "VAT設定を読み込み直せませんでした。この請求書を発行する前に、もう一度お試しください。",
    theVatRatesChangedWhileYou:
      "請求書の作成中にVAT率が変わりました。各行のVATを確認して、もう一度発行してください。",
    theNurseryIsNoLongerRegistered:
      "苗圃はVAT登録をしていないため、各行からVATを外しました。請求書を確認して、もう一度発行してください。",
    issueThisInvoiceFor: "{customer}宛てに{total}の請求書を発行しますか？",
    comeOffTray: { other: "トレイ{tray}から{count}株が引かれます。" },
    comeOffTrays: "トレイ{trays}から合わせて{count}株が引かれます。",
    noTrayCountChanges: "トレイの株数は変わりません。",
    cantBeChangedOnceIssued:
      "発行後は変更できず、クレジットノートでの取り消しだけができます。",
    passportCantBeMadeYet:
      "必要な情報が足りないため、この植物の植物パスポートはまだ作成できません。",
    seeMissingPassportDetails: "パスポートの不足情報を見る",
    goBack: "戻る",
    thesePlantsAreOnAPlant:
      "これらの植物は植物検疫保留中です。隔離を保ち、移動・販売・防除の前に APHA へ連絡してください。",
    displaySeedSavingAndPersonalUse:
      "展示用、採種用、個人用のロットは売上請求書に追加できません。",
    addTheNurserysNameAddressAnd:
      "VAT請求書を発行する前に、「設定」の「苗圃の情報」で苗圃の名前、住所、VAT番号を入力してください。",
    oneOfTheTraysDoesntHave:
      "それだけの植物がないトレイがあります。各トレイから取る数を確認してください。",
    pleaseCheckEveryLineHasA:
      "すべての行に説明、数量、価格があるか確認してください。",
    thisInvoiceMayAlreadyHaveBeen:
      "この請求書はすでに発行されている可能性があります。いったんキャンセルし、作り直す前に請求書の一覧を確認してください。",
    invoiceWasAlreadyIssuedTheFirst:
      "請求書{number}は、最後の変更より前の最初の操作ですでに発行されていたため、その変更は入っていません。開いて確認してください。間違いがあれば取り消して、新しく作成してください。",
    invoiceCouldntBeMarkedPaidJust:
      "請求書{number}を入金済みにできませんでした。もう一度お試しください。",
    invoiceCouldntBeMarkedUnpaidJust:
      "請求書{number}を未入金にできませんでした。もう一度お試しください。",
    cancelInvoiceWithACreditNote:
      "クレジットノートで請求書{number}を取り消しますか？使った植物は元のトレイに戻ります。",
    thatInvoiceAlreadyHasACredit:
      "この請求書にはすでにクレジットノートがあります。",
    thePlantsWouldGoBackTo:
      "植物の戻り先のトレイが種子庫または種子ボックスにあります。先にトレイを温室、ベンチ、床に移動してください。",
    itsPlantsWouldGoBackTo:
      "植物の戻り先のトレイが敷地に直接置かれています。敷地にはトレイを置けないため、先に温室、ベンチ、床に移動してください。",
    thePlantsCouldntGoBackIn:
      "植物をトレイに戻せなかったため、クレジットノートは作成されませんでした。",
    chooseACustomerBeforeIssuingThis:
      "この請求書を発行する前に顧客を選んでください。",
    openThePdf: "PDFを開く",
    markAsNotPaid: "未入金にする",
    markPaid: "入金済みにする",
    moreOptionsForInvoice: "請求書{number}のその他の操作",
    cancelInvoice: "請求書{number}を取り消す",
    cancelTheInvoice: "請求書を取り消す",
    yesCancelInvoice: "はい、請求書{number}を取り消す",
    keepThisInvoice: "この請求書を残す",
    tradeInvoices: "売上請求書",
    invoiceHasBeenIssued: "請求書{number}を発行しました。",
    openTheCreditNote: "クレジットノートを開く",
    thesePlantsNeedAPlantPassport:
      "この植物は、出荷前に植物パスポートが必要です。",
    makeThePassportNow: "今すぐパスポートを作成",
    invoiceDetailsCouldntBeLoadedJust:
      "請求書の詳細を読み込めませんでした。少し待ってからもう一度お試しください。",
    whatYouveWrittenIsKeptFor:
      "入力した内容は残ります。苗圃の情報を保存すると、そのままここへ戻ります。",
    goToNurseryDetails: "苗圃の情報へ",
    openNurseryDetails: "苗圃の情報を開く",
    youNeedACustomerBeforeYou:
      "請求書を作成するには顧客が必要ですが、まだ登録がありません。顧客を追加してから売上請求書に戻って作成してください。",
    addACustomer: "顧客を追加",
    chooseACustomer: "顧客を選択…",
    doesntHaveAnAddressSavedYet:
      "{name}の住所がまだ保存されていません。正式なVAT請求書には顧客の住所が必要です。",
    openCustomersToAddAnAddress: "顧客を開いて住所を追加",
    line: "{index}行目",
    fromThePlantListOptional: "植物の一覧から（任意）",
    somethingElse: "その他",
    whichTrayAreTheseFrom: "どのトレイのものですか？",
    dontChangeAnyTraysCount: "トレイの数を変えない",
    inTheTray: "トレイに{quantity} · {locationName}",
    inTheTray2: "トレイに{quantity}",
    chooseATray: "トレイを選ぶ",
    plantsComeOffThisTray:
      "請求書を発行すると、選んだトレイから株数が引かれます。",
    description: "説明",
    quantity: "数量",
    priceEach: "単価（£）",
    vat: "VAT",
    removeThisLine: "この行を外す",
    addAnotherLine: "行を追加",
    plantsSuppliedOnIfDifferentFrom: "納品日（請求日と違う場合）",
    sameAsInvoiceDate: "請求日と同じ",
    setADifferentSupplyDateOptional: "別の納品日を設定（任意）",
    onlyNeededIfThePlantsWere:
      "今日の請求日と違う日に納品した場合だけ必要です。",
    notesOnTheInvoiceOptional: "請求書の備考（任意）",
    goodsAtNoVat: "{rate}%の品目：{net}、VATなし",
    goodsAtVat: "{rate}%の品目：{net}、VAT {vat}",
    net: "税抜 {net}",
    totalVat: "VAT合計 {vat}",
    noVatIsChargedBecauseThe:
      "苗圃はVAT登録をしていないため、VATはかかりません。",
    changeVatSettingsInNurseryDetails: "苗圃の情報でVAT設定を変更",
    total2: "合計 {total}",
    thesePlantsNeedAUkPlant:
      "この植物は出荷前に英国の植物パスポートが必要ですが、情報が足りません：",
    yourAphaPlantHealthRegistrationNumber:
      "APHAの植物衛生登録番号がまだ設定されていないため、この請求書を発行してもパスポートを作成できません。",
    addRegistrationInNurseryDetails: "苗圃の情報に登録番号を追加",
    needsAFullBotanicalNameGenus:
      "{commonName}は、パスポートのパートAに正式な学名（属と種）が必要です。",
    addBotanicalNameFor: "{commonName}の学名を追加",
    issueInvoice: "請求書を発行",
    loadingInvoices: "請求書を読み込んでいます…",
    findInvoices: "請求書を探す",
    numberOrCustomer: "番号または顧客",
    invoiceStanding: "請求書の状態",
    invoicesAndCreditNotes: "請求書とクレジットノート",
    creditNote: "クレジットノート{number}：{total}",
    invoice: "請求書{number}：{total}",
    invoices: "請求書",
    noInvoicesMatchWhatYoureLooking: "条件に合う請求書はありません。",
    showAll: "すべて表示",
    emptyTitle: "売上請求書はまだありません。",
    emptyBody: "後払いの取引先に植物を販売したときに作成します。",
    writeFirstInvoice: "最初の請求書を作成",
    standard: "標準 {standard}%",
    reduced: "軽減 {reduced}%",
    creditNote2: "クレジットノート",
    creditNoteForInvoice: "請求書{cancels}のクレジットノート",
    creditNoteCancelsInvoiceAnyPlants:
      "クレジットノート{creditNote}で請求書{invoice}を取り消しました。トレイから取った植物は元に戻りました。",
    unloaded: {
      customers: "取引先",
      potSizes: "鉢サイズ",
      trayStock: "トレイの在庫",
    },
    numberColumn: "番号",
    standingWords: {
      none: "なし 0%",
      cancelled: "取消済",
      paid: "入金済",
      overdue: "期限切れ",
    },
    addTheNurserysNameAndAddressUnder:
      "請求書を発行する前に、「設定」の「苗圃の情報」で苗圃の名前と住所を入力してください。",
  },
  purchaseDetail: {
    thatItemCouldntBeChangedJust:
      "品目を変更できませんでした。もう一度お試しください。",
    pleaseSayWhyThisInvoiceIs: "この請求書を無効にする理由を入力してください。",
    seedStore: "種子庫",
    couldntBeLoadedForThisSupplier:
      "この仕入請求書の{listText}を読み込めませんでした。もう一度お試しください。",
    oneOfTheSeedEntriesCouldnt:
      "種子の記録を1件更新できませんでした。もう一度お試しください。",
    seedStoreDetailsUpdated: "種子庫の情報を更新しました。",
    theSeedDetailsCouldntBeSaved:
      "播種の前に種子の情報を保存できませんでした。もう一度お試しください。",
    addedToSeedStore: "種子庫に追加しました。",
    thisLineCouldntBeMovedInto:
      "この行から直接ロットを開始しているため、種子庫に移せませんでした。",
    voided: "無効",
    paid: "支払い済み {paidOn}",
    notPaid: "未払い",
    totalWithVat: "VAT込みの合計",
    costBeforeVat: "VAT抜きの費用",
    vat: "VAT",
    notes: "メモ",
    thisInvoiceWasVoidedOnBy:
      "この請求書は{isoDay}に{voidedByName}さんが無効にしました。",
    thisInvoiceWasVoidedOn: "この請求書は{isoDay}に無効になりました。",
    thisInvoiceWasVoided: "この請求書は無効になりました。",
    theReasonGivenWas: "理由：{voidReason}",
    itNoLongerCountsTowardsSpending: "支出や費用には含まれません。",
    markPaid: "支払い済みにする",
    openSupplier: "仕入先を開く",
    supplierInvoiceSections: "仕入請求書の項目",
    overview: "概要",
    invoice: "請求書（{count}）",
    invoice2: "請求書",
    newSeed: "新しい種子（{count}）",
    checkYourNewSeed: "新しい種子を確認",
    itemsAndCosts: "品目と費用",
    checkAndSave: "確認して保存",
    putNewSeedInSeedStore: "新しい種子を種子庫へ",
    seedLinesAddedToSeedStore: {
      other: "種子{count}行を種子庫に追加しました",
    },
    chooseWhereThesePacketsAreKept:
      "種袋の保管場所を選び、それぞれを植物に紐づけると、誰でも種子庫からそのまま播種できます。省略して、後で種子庫で済ませることもできます。",
    whereAreTheseKept: "どこに保管していますか？",
    chooseAStoragePlace: "保管場所を選択…",
    applyToAll: "すべてに適用",
    seedsPkt: "{seedsPerPacket}粒/袋",
    sowBy: "播種期限 {sowBy}",
    lot: "ロット {sourceReference}",
    plant: "植物",
    notLinkedYet: "未紐づけ",
    storedIn: "保管場所",
    notSet: "未設定",
    sowNow: "今すぐ播種",
    saveSeedDetails: "種子の情報を保存",
    skipForNow: "今は省略",
    originalInvoice: "元の請求書",
    addAReceipt: "領収書を追加",
    readThisInvoice: "この請求書を読み取る",
    readWithAi: "AIで読み取る",
    downloadTheInvoice: "請求書をダウンロード",
    openFullScreen: "全画面で開く",
    removeReceipt: "領収書を外す",
    readThisInvoiceReadsTheFile:
      "「この請求書を読み取る」は、このサーバーでファイルを読み取ります。「AIで読み取る」は任意です。設定で選んだAIサービスにこの請求書だけを送り（データ収集はオフ、スキャンページはMistralを使用）、結果を確認するまで何も保存しません。",
    savedReceipts: "保存した領収書",
    receipt: "領収書 {index}",
    savedInvoiceOrReceiptFor: "{supplierName}の保存した請求書または領収書",
    openPdf: "PDFを開く",
    originalInvoiceFor: "{supplierName}の元の請求書",
    noInvoiceOrReceiptHasBeen:
      "この仕入請求書には、請求書も領収書もまだ保存されていません。",
    itemsBought: "購入した品目",
    items: "品目（{count}）",
    qtyVat: "数量 {quantity} ·  {netCost} + VAT {vat}",
    vat2: " {netCost} + VAT {vat}",
    countForTheNursery: "苗圃用として数える",
    received: "{stockPotSizeName} · {potsReceived}個受領",
    linked: "{stockPotSizeName} · 紐づけ済み",
    removePotLink: "鉢との紐づけを外す",
    inConsumables: "資材に登録済み",
    addToConsumables: "資材に追加",
    addToPotSizes: "鉢サイズに追加",
    sowFromThis: "これを播種",
    seeHistory: "履歴を見る",
    batchesStarted: {
      other: "ロット{count}件を開始済み",
    },
    addToSeedStore: "種子庫に追加",
    startABatch: "ロットを開始",
    voidADuplicate: "重複を無効にする",
    voidThisInvoice: "この請求書を無効にする",
    whyIsItBeingVoided: "無効にする理由は？",
    forExampleItWasEnteredTwice: "例：二重に入力した",
    keepIt: "残す",
  },
  quickSupplierCreateModal: {
    pleaseEnterTheSuppliersName: "仕入先の名前を入力してください。",
    aSupplierWithThatNameIs:
      "同じ名前の仕入先がすでに一覧にあります。この画面を閉じて、一覧から選んでください。",
    thatSupplierCouldNotBeAdded:
      "仕入先を追加できませんでした。名前を確認して、もう一度お試しください。",
    addThisSupplierWithoutLosingAnything:
      "請求書の内容を失わずに、この仕入先を追加できます。連絡先の詳細は後で「仕入先」で入力できます。",
    supplierName: "仕入先の名前",
    eGHillsideSeeds: "例：Hillside Seeds",
    whatTheySupplyOptional: "取扱品（任意）",
    eGSeedYoungPlantsPots: "例：種子、苗、鉢",
    plantPassportRegistrationNumberOptional: "植物パスポート登録番号（任意）",
    eGGb123456: "例：GB 123456",
    notesOptional: "メモ（任意）",
    addingSupplier: "仕入先を追加しています…",
    add: "{name}を追加",
    addSupplier: "仕入先を追加",
  },
  supplierDetail: {
    supplierInvoicesForThisSupplierCouldnt:
      "この仕入先の請求書を読み込めませんでした。もう一度お試しください。",
    backToSuppliers: "仕入先の一覧に戻る",
    totalSpend: "支出合計",
    supplierInvoices: "仕入請求書",
    lastInvoice: "最近の請求書",
    noneYet: "まだありません",
    typicalLeadTime: "通常の納期",
    days: {
      other: "{count}日",
    },
    contactDetailsAndRegistrations: "連絡先と登録番号",
    details: "詳細",
    contact: "連絡先",
    phone: "電話",
    email: "メール",
    address: "住所",
    accountReference: "取引先番号",
    passportRegistration: "パスポート登録",
    supplierPassportRegistration: "仕入先のパスポート登録",
    otherRegistrationNumbers: "その他の登録番号",
    supplierOtherRegistrationNumbers: "仕入先のその他の登録番号",
    notes: "メモ",
    noContactDetailsOrRegistrationNumbers:
      "連絡先や登録番号はまだ追加されていません。",
    supplierInvoicesFromThisSupplier: "この仕入先の請求書",
    noSupplierInvoicesHaveBeenRecorded:
      "この仕入先の請求書はまだ記録されていません。",
    paid: "支払い済み {paidOn}",
    notPaid: "未払い",
    archiveSupplier: "仕入先をアーカイブ",
    noLongerBuyingFrom: "{name}からの仕入れは終わりましたか？",
    stoppingUseHidesThemFromNew:
      "使用を終了すると、新しい仕入請求書には表示されなくなります。過去の請求書と記録はそのまま残ります。",
    stopUsing: "{name}の使用をやめる",
    stopUsing2: "使用をやめる",
    registrationNumbers: "登録番号",
  },
  supplierWizard: {
    nameAndLogo: "名前とロゴ",
    contactDetailsAndAddress: "連絡先と住所",
    registrations: "登録番号",
    whatTheySupplyAndNotes: "取扱品とメモ",
    thatLogoIsBiggerThan2:
      "ロゴが2 MBを超えています。小さいPNG、JPEG、WebP画像を選んでください。",
    pleaseEnterTheSuppliersNameFirst: "先に仕入先の名前を入力してください。",
    pleaseEnterTheSuppliersName: "仕入先の名前を入力してください。",
    thatSupplierIsAlreadyOnThe: "その仕入先はすでに一覧にあります。",
    pleaseCheckTheSuppliersDetailsAnd:
      "仕入先の情報を確認して、もう一度お試しください。",
    pleaseEnterAName: "名前を入力してください。",
    theSupplierWasSavedButThe:
      "仕入先は保存しましたが、ロゴが2 MBを超えていました。小さいロゴを選んで保存し直すか、ロゴなしで続けてください。",
    theSupplierWasSavedButThe2:
      "仕入先は保存しましたが、ロゴをアップロードできませんでした。PNG、JPEG、WebP画像を選んでもう一度試すか、ロゴなしで続けてください。",
    theSupplierWasSavedButThe3:
      "仕入先は保存しましたが、古いロゴを削除できませんでした。もう一度お試しください。",
    backToSupplier: "仕入先に戻る",
    change: "{name}を変更",
    addASupplier: "仕入先を追加",
    supplierSteps: "仕入先の手順",
    continueWithoutLogo: "ロゴなしで続ける",
    name: "名前",
    supplierLogoOptional: "仕入先のロゴ（任意）",
    uploadAPngJpegOrWebp:
      "2 MBまでのPNG、JPEG、WebP画像をアップロードすると、仕入請求書や仕入先の一覧で見つけやすくなります。",
    selectedSupplierLogoPreview: "選択した仕入先ロゴのプレビュー",
    chooseADifferentLogo: "別のロゴを選ぶ",
    uploadALogo: "ロゴをアップロード",
    removeLogo: "ロゴを削除",
    contactName: "担当者名",
    phone: "電話",
    email: "メール",
    address: "住所",
    passportRegistrationNumber: "パスポート登録番号",
    forExampleGb12345: "例：GB 12345",
    usedAutomaticallyWhenRecordingReceivedUk:
      "この仕入先の種子や購入苗について、受け取った英国の植物パスポートを記録するときに自動で入ります。",
    seedMarketingOrganicOrAphaNumbers: "種子販売、有機、APHAの番号",
    seedOnlySuppliersOftenHaveAn:
      "種子だけを扱う仕入先は、UK Plant Passport番号ではなく、Seed Marketing Regulationsに基づくAPHAの種子包装業者または販売業者の番号を持っていることがよくあります。植物パスポートのパートBの番号ではないため、「パスポート登録番号」ではなくここに入力してください。",
    whatTheySupply: "取扱品",
    forExampleVegetableSeedPlugsCompost: "例：野菜の種子、セル苗、培土、鉢",
    typicalLeadTimeDays: "通常の納期（日）",
    notes: "メモ",
    saveChanges: "変更を保存",
    addThisSupplier: "この仕入先を追加",
    suchAsAnOrganicCertificateNumber: "有機認証番号など",
  },
  suppliers: {
    change: "{name}を変更",
    addASupplier: "仕入先を追加",
    savedChangesTo: "{name}の変更を保存しました。",
    added: "{name}を追加しました。",
    supplierSaved: "仕入先を保存しました。",
    suppliers: "仕入先",
    supplierPassportRegistrationNumbers: "仕入先の登録番号",
    loadingSuppliers: "仕入先を読み込んでいます…",
    filterSuppliers: "仕入先を絞り込む",
    supplierOrPassport: "名前または登録番号",
    noSuppliersHaveBeenAddedYet: "仕入先はまだ追加されていません。",
    noSuppliersMatchThatSearch: "検索に合う仕入先はありません。",
    passport: "パスポート {passportRegistrationNumber}",
    lastBought: "前回の仕入れ {lastPurchaseOn}",
    purchased: "仕入れ額",
    supplierInvoices: {
      other: "仕入請求書 {count}件",
    },
    noSupplierInvoicesYet: "仕入請求書はまだありません",
    suppliers2: "仕入先",
  },
  supplyForm: {
    weCouldntAddThisItemCheck:
      "品目を追加できませんでした。内容を確認して、もう一度お試しください。",
    addAConsumable: "資材を追加",
    chooseTheUnitYoullUseWhen:
      "栽培で使う単位を選んでください。50リットルの袋が2つなら、100リットルと入力します。",
    itemName: "品目名",
    seedCompost: "播種用培土",
    unit: "単位",
    litresKgOrSheets: "リットル、kg、枚",
    amountInStockOptional: "在庫量（任意）",
    addToStock: "在庫に追加",
    enterAnItemNameAndUnit: "先に品目名と単位を入力してください。",
  },
  customers: {
    theCustomerListCouldntBeLoaded:
      "顧客の一覧を読み込めませんでした。少し待ってからもう一度お試しください。",
    savedChangesTo: "{customerName}の変更を保存しました。",
    added: "{customerName}を追加しました。",
    theresAlreadyACustomerWithThat: "同じ名前の顧客がすでにいます。",
    pleaseGiveTheCustomerAName: "顧客の名前を入力してください。",
    forgetSAddressEmailAndPhone:
      "{name}の住所、メール、電話番号を消去しますか？発行済みの請求書は、法律に従って発行時の内容のまま残ります。",
    thoseContactDetailsCouldntBeForgotten:
      "連絡先を消去できませんでした。もう一度お試しください。",
    forgotSContactDetails: "{name}の連絡先を消去しました。",
    deletePermanentlyTheyHaveNoInvoices:
      "{name}を完全に削除しますか？請求書、出荷、植物パスポートはありません。",
    thisCustomerHasInvoicesConsignmentsOr:
      "この顧客には請求書、出荷、植物パスポートがあるため、削除できません。代わりに「連絡先を消去」を使ってください。",
    thatCustomerCouldntBeDeletedJust:
      "顧客を削除できませんでした。もう一度お試しください。",
    deleted: "{name}を削除しました。",
    customer: "取引先",
    address: "住所",
    email: "メール",
    phone: "電話",
    vatNumber: "VAT番号",
    change: "{name}を変更",
    customers: "取引先",
    addACustomer: "顧客を追加",
    loadingCustomers: "顧客を読み込んでいます…",
    changeTheCustomer: "顧客を変更",
    name: "名前",
    saveChanges: "変更を保存",
    addThisCustomer: "この顧客を追加",
    privacyAndRemoval: "プライバシーと削除",
    forgettingClearsThisCustomersAddressEmail:
      "消去すると、この顧客の住所、メール、電話番号が消えます。請求書や植物パスポートに印刷済みの内容は残ります。",
    forgetContactDetails: "連絡先を消去",
    deleteCustomer: "顧客を削除",
    findACustomer: "顧客を探す",
    namePhoneOrEmail: "名前、電話、メール",
    emptyTitle: "取引先はまだありません。",
    emptyBody: "請求書やUK Plant Passportを発行する取引先を追加してください。",
    addFirstCustomer: "最初の取引先を追加",
    noCustomersMatchThatSearch: "検索に合う顧客はいません。",
    vat: "VAT {vatNumber}",
    customers2: "顧客",
  },
  purchaseCorrection: {
    thisSupplierInvoiceHasBeenChanged:
      "この仕入請求書は、開いた後に変更または無効にされたため、変更は保存されませんでした。まだ直す必要があれば、一覧で探してもう一度「変更」を選んでください。",
    keepSuppliesThatAreInUse:
      "使用中の資材は、この仕入請求書に残してください。",
    aBatchHasJustBeenStarted:
      "外した品目からロットが開始されたため、変更は保存されませんでした。「キャンセル」を選び、もう一度「変更」を選ぶと、ロットのある品目を確認できます。",
    aBatchHasJustBeenStarted2:
      "資材に変えた品目からロットが開始されたため、変更は保存されませんでした。種子または植物に戻して、もう一度保存してください。",
    aBatchHasJustBeenStarted3:
      "この仕入請求書からロットが開始されたため、仕入先と日付は変更できません。元に戻して、もう一度保存してください。",
    seedFromAnItemYouRemoved:
      "外した品目の種子はすでに播種されているため、変更は保存されませんでした。その品目を請求書に残して、もう一度保存してください。",
    seedFromAnItemYouChanged:
      "種子以外に変えた品目の種子はすでに播種されているため、変更は保存されませんでした。種子に戻して、もう一度保存してください。",
    seedFromThisSupplierInvoiceHas:
      "この仕入請求書の種子はすでに播種されているため、仕入先と日付は変更できません。元に戻して、もう一度保存してください。",
    seedFromAnItemOnThis:
      "この仕入請求書の品目の種子はすでに播種されているため、使用済みの袋数より少ない数量にはできません。",
    theseChangesSeemToHaveBeen:
      "この変更は、すでに別の内容で送信されているようなので、再保存しませんでした。まだ直す必要があれば、一覧で探してもう一度「変更」を選んでください。",
    thisSupplierInvoiceCouldntBeChanged:
      "仕入請求書の内容が途中で変わったため、変更できませんでした。一覧で探して、もう一度お試しください。",
  },
  invoiceDraft: {
    unsure: "不確か",
    theItemsAddUpToBefore:
      "品目の合計はVAT抜きで{found}ですが、請求書では{printed}です。確認してください。",
    theVatOnTheItemsComes:
      "品目のVATは{found}ですが、請求書では{printed}です。各品目のVAT率を確認してください。",
    theItemsComeToWithVat:
      "品目の合計はVAT込みで{found}ですが、請求書の合計は{printed}です。確認してください。",
    aDiscountOfOnTheInvoice:
      "請求書の値引き{found}を、各品目に割り振って差し引きました。",
    theInvoiceShowsADiscountOf:
      "請求書の値引き{found}は品目の費用より多いため、差し引いていません。費用を確認してください。",
    theDiscountsOnTheItemsAdd:
      "品目の値引きの合計は{found}ですが、請求書では{printed}です。各品目の費用を確認してください。",
    theTableOfItemsCouldntBe:
      "請求書に品目の表が見つからなかったため、1行ずつ拾い出しました。よく確認してください。",
    scannedPagesOfThisInvoiceCouldnt: {
      other:
        "この請求書のスキャンページ{count}枚を読み取れなかったため、その品目は含まれていません。請求書を見て追加してください。",
    },
    onlyTheFirstPartOfThis:
      "とても長いPDFのため、最初の部分だけをAIモデルに送りました。請求書の最後に抜けている品目がないか確認してください。",
    somethingOnTheInvoiceDidntAdd:
      "請求書の数字が合わないところがありました。品目をよく確認してください。",
    theQuantityAndPriceOnThe:
      "請求書の数量と価格がこの費用と合いません。確認してください。",
    theCostOfThisItemCouldnt:
      "この品目の費用を読み取れませんでした。請求書を見て入力してください。",
    theVatForThisItemCouldnt:
      "この品目のVATをはっきり読み取れませんでした。VAT率を確認してください。",
    pleaseCheckThisItemAgainstThe: "この品目を請求書と照合してください。",
    itemsNeedChecking: {
      other: "{count}品目の確認が必要です。",
    },
    thisMatchesTheInvoicesTotal: "請求書の合計と一致しています。",
    theInvoicesTotalIsWithOf: "請求書の合計は{total}、うちVATは{vat}です。",
    theInvoicesTotalIs: "請求書の合計は{total}です。",
    noItemsCouldBeFoundIn:
      "請求書に品目が見つかりませんでした。手で入力してください。",
    itemsHaveBeenFilledInFrom: {
      other:
        "請求書から{count}品目を入力しました。保存する前に請求書と照合してください。変更、追加、削除は自由にできます。",
    },
    eachItemsVatRateIsThe: {
      other: "各品目のVAT率は、請求書のVATに合うものです。",
    },
    eachItemsVatIsAtThe: {
      other:
        "各品目のVATは標準税率です。請求書で別の税率になっている品目は変更してください。",
    },
    n1ItemIsMarkedAsSundries:
      "1品目が種子や植物ではなく資材になっているため、ロットは開始されません。",
    itemsAreMarkedAsSundriesRather:
      "{sundries}品目が種子や植物ではなく資材になっているため、ロットは開始されません。",
    theSupplierIsSetToFrom:
      "請求書の名前から、仕入先を{supplierChosen}に設定しました。",
    theInvoiceLooksAsIfIts:
      "請求書は{supplierName}のもののようですが、仕入先にまだ登録がありません。ここで追加するか、別の仕入先を選んでください。",
  },
  vatRates: {
    standard: {
      set: "{who}さんが{day}に標準税率を{to}%に設定しました。",
      again: "{who}さんが{day}に標準税率を{from}%から{to}%へ再び変更しました。",
      changed:
        "標準税率は{until}まで{from}%でした。{who}さんが{day}に{to}%へ変更しました。",
    },
    reduced: {
      set: "{who}さんが{day}に軽減税率を{to}%に設定しました。",
      again: "{who}さんが{day}に軽減税率を{from}%から{to}%へ再び変更しました。",
      changed:
        "軽減税率は{until}まで{from}%でした。{who}さんが{day}に{to}%へ変更しました。",
    },
  },
  groupedLineWarning: {
    thisLooksLikeAGroupedLine:
      "1つの植物や品種ではなく、まとめ書きの行のようです。播種、ロス、UK Plant Passportを正しく管理できるように、品種ごとに1行ずつ入力してください。",
  },
} as const;
