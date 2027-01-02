export const work = {
  scan: {
    label: "ラベルをスキャンまたはコードを入力",
    placeholder: "トレイまたは場所のコード",
    touchPlaceholder: "C000012",
    submitLabel: "このラベルを開く",
    cameraPrimaryLabel: "カメラでスキャン",
    cameraSecondaryLabel: "カメラを使う",
    emptyHint:
      "入力欄が空です。ラベルをスキャンするか、トレイなら C000012、場所なら P0003 のように印刷されたコードを入力してください。",
  },
  gettingStarted: {
    heading: "苗圃の準備をする",
    intro: "いつでも中断して戻れます。済んだ手順には自動でチェックが付きます。",
    progress: "6つのうち{completed}つ完了",
    areaKinds: {
      Greenhouse: "温室",
      Polytunnel: "ビニールハウス",
      StandingBed: "鉢置き場",
      ColdFrame: "冷床",
      SalesArea: "販売エリア",
      Area: "区域または作業場",
    },
    step1Title: "苗圃の名前と住所を入力",
    step1Intro: "請求書と植物パスポートに表示されます。",
    nurseryNameLabel: "苗圃の名前",
    nurseryNamePlaceholder: "Meadowbrook Nursery",
    addressLabel: "住所",
    addressPlaceholder: "1 Nursery Lane, Anytown, AB1 2CD",
    saveNameAndAddress: "名前と住所を保存",
    step1Missing: "苗圃の名前と住所の両方を入力してください。",
    nurseryLoadFailed:
      "苗圃の情報を読み込めませんでした。もう一度お試しください。",
    nurserySaveFailed:
      "苗圃の情報を保存できませんでした。もう一度お試しください。",
    step2Title: "事業者へ、またはインターネット、電話、郵便で販売しますか？",
    step2Intro:
      "インターネット、電話、郵便で受けた注文は、自分で届ける場合も含みます。10マイル（16 km）を超える自社の別の敷地へ植物を運ぶ場合も「はい」を選んでください。",
    yesBusinessOrPost: "はい、どれかに当てはまります",
    noFaceToFaceOnly: "いいえ、一般のお客様に対面で売るだけです",
    aphaGuidanceIntro:
      "イングランドとウェールズでは、APHA に事業者として登録し、植物パスポートを発行する許可を受ける必要があります。登録番号がすでにある場合は、下に入力してください。",
    govUkGuidanceLink: "GOV.UK の植物パスポートの案内（英語）",
    aphaRegLabel: "APHA 登録番号",
    aphaRegPlaceholder: "GB 123456",
    saveRegNumber: "登録番号を保存",
    addLater: "あとで追加する",
    aphaRegMissing:
      "APHA 登録番号を入力するか、「あとで追加する」を選んでください。",
    regSaveFailed: "登録番号を保存できませんでした。もう一度お試しください。",
    answerSaveFailed: "回答を保存できませんでした。もう一度お試しください。",
    noPassportsExplainer:
      "個人のお客さまに対面で直接販売するだけなら、植物パスポートは不要です。オフにすると、パスポートの印刷、受領パスポート、植物衛生台帳、植物衛生点検、出荷が表示されなくなります。散布の記録は「植物」の「防除・施肥の一覧」に残ります。植物パスポートは「設定」の「機能」でいつでもオンに戻せます。あとで事業者へ、またはインターネット、電話、郵便で販売する予定があるなら、オンのままにしてください。",
    turnOffPassports: "植物パスポートをオフにする",
    keepPassportsOn: "植物パスポートをオンのままにする",
    step3Title: "栽培している場所を入力",
    step3Intro:
      "まず栽培エリアを1つと、その中の番号付きベンチを登録します。あとから「場所」で場所を増やしたり、マップを描いたりできます。",
    addingToSite: "{site} に追加します。",
    siteNameLabel: "敷地の名前",
    siteNameDefault: "本苗圃",
    areaTypeLabel: "エリアの種類",
    firstGrowingAreaLabel: "最初の栽培エリア",
    firstGrowingAreaDefault: "温室1",
    benchCountLabel: "中にあるベンチの数（任意）",
    benchCountPlaceholder: "なければ空欄",
    benchPrefix: "ベンチ",
    addBenches: "ベンチを追加",
    savePlaces: "場所を保存",
    siteMissing: "「本苗圃」のように、敷地の名前を入力してください。",
    areaMissing:
      "「温室1」のように、最初の栽培エリアの名前を入力してください。",
    benchCountInvalid:
      "ベンチの数を1から50までの整数で入力するか、空欄にしてください。",
    siteDuplicate: "同じ名前の敷地がすでにあります。別の名前にしてください。",
    siteSaveFailed: "敷地を保存できませんでした。もう一度お試しください。",
    areaDuplicate: "そこには同じ名前の場所がすでにあります。",
    areaSaveFailed:
      "栽培エリアを保存できませんでした。もう一度お試しください。",
    benchesSaveFailed:
      "栽培エリアは保存しましたが、ベンチを追加できませんでした。「ベンチを追加」を押して、もう一度お試しください。",
    benchesOffline:
      "栽培エリアは保存しましたが、ベンチを追加できませんでした。接続を確認し、「ベンチを追加」を押してもう一度お試しください。",
    step4Title: "使っている鉢を選ぶ",
    step4Intro:
      "苗圃にある鉢サイズにチェックを入れます。費用と価格はあとで追加できます。",
    anotherSizeLabel: "その他のサイズ（任意）",
    anotherSizePlaceholder: "例：10.5cm、7.5L",
    adding: "追加中…",
    addChosenPotSizes: "選んだ鉢サイズを追加",
    potSizeNoneChosen: "鉢サイズを1つ以上選ぶか、自分で入力してください。",
    potSizePartialFailed:
      "{name} を保存できませんでした。その前のサイズは保存済みです。もう一度お試しください。",
    potSizeFailed: "{name} を保存できませんでした。もう一度お試しください。",
    potSizePartialOffline:
      "{name} を保存できませんでした。その前のサイズは保存済みです。接続を確認して、もう一度お試しください。",
    step5Title: "今あるものを入力",
    step5Intro:
      "手元にあるものから始めましょう。一度に全部入力する必要はありません。",
    addSupplierInvoice: "仕入請求書を追加",
    addSeedPacketByHand: "種袋を手入力で追加",
    addAlreadyGrowing: "栽培中の植物を追加",
    importSpreadsheet: "表計算ファイルから取り込む",
    step6Title: "最初のロットを播種または受け入れて、ラベルを印刷",
    step6Intro:
      "最初のロットを始めましょう。保存したら、確認の表示からそのままラベルを印刷できます。",
    startFirstBatch: "最初のロットを始める",
    canWaitLead: "あとでもよいこと：",
    canWaitList:
      "スタッフのアカウント、ラベルプリンター、お客様（最初の販売時に追加）、ロゴ、VAT税率、メールのお知らせ、環境センサー、マップ、「Hortiplanner に質問」。",
    putAway: "しまう",
    staffHeading: "はじめに",
    staffBody:
      "トレイのラベルをスキャンするか、植物や場所から探します。次に、行った作業を押します。間違えたら「元に戻す」を押してください。",
    staffDismiss: "わかりました（閉じる）",
    step1IntroPlain: "請求書に載ります。",
    notInTheUk: "苗圃は英国にありません",
    abroadExplainer:
      "ここの植物パスポートは英国の規則に沿ったものなので、必要ありません。ほかの機能はすべて使えます。Hortiplannerは各国の規則に対応していないため、植物の輸送と販売については自国の規則を確認してください。",
    turnOffUkPassports: "英国の植物パスポートをオフにする",
  },
  complianceBar: {
    whereWeStandAria: "現在の状況",
    ownerLoadFailedTitle: "現在の状況を確認できませんでした。",
    ownerLoadFailedBody:
      "接続を確認してもう一度試すか、「現在の状況」を開いてください。",
    openWhereWeStand: "現在の状況を開く",
    nothingNeedsDoing:
      "確認している法律上の義務のうち、今日行うものはありません。最終確認：{time}。",
    thingsNeedDoing: {
      other: "今日必要なこと {count}件",
    },
    englandWalesMeta: "現在の状況 · イングランドとウェールズの規則",
    staffLoadFailedAria: "植物衛生点検",
    staffLoadFailedTitle: "植物検疫保留と植物衛生点検を確認できませんでした。",
    singleTrayOnHold: "{code} は植物検疫保留中です",
    multipleTraysOnHold: {
      other: "{count}件のトレイが植物検疫保留中です",
    },
    doNotMoveList: "移動、販売、防除・施肥をしないでください：{list}",
    openTray: "{code} を開く",
    benchesDueCheck: {
      other: "{count}台のベンチに植物衛生点検が必要です",
    },
    andMorePlaces: "{names}、ほか{count}台",
    checkPlantHealth: "植物衛生を点検",
  },
  inlinePotSize: {
    emptyNotice:
      "鉢サイズがまだありません。9cm や 2L のようにここで追加するか、なしで続けてください。",
    addNow: "鉢サイズを今追加",
    commonAria: "よく使う鉢サイズ",
    nameLabel: "鉢サイズの名前",
    namePlaceholder: "例：9cm、2L",
    nameRequired: "9cm や 2L のように、鉢サイズの名前を入力してください。",
    duplicate: "同じ名前の鉢サイズがすでにあります。",
    saveFailed: "鉢サイズを保存できませんでした。もう一度お試しください。",
    adding: "追加中…",
    addButton: "鉢サイズを追加",
  },
  readLabel: {
    sectionAria: "種袋を読み取る",
    button: "種袋の写真を読み取る",
    onlineHint:
      "写真は「Hortiplanner に質問」に送られ、読み取れた内容が入力されるので、確認してください。あなたの記録は一緒に送られません。",
    offlineHint: "写真の読み取りには電波が必要です。手入力はいつでもできます。",
    photoAlt: "種袋",
    readingStatus: "種袋を読み取っています。",
    readingBody: "種袋を読み取っています。通常は数秒かかります。",
    stopReading: "読み取りを中止",
    readCompleteStatus:
      "種袋を読み取りました。写真と見比べて確認してください。",
    heading: "袋の表記",
    checkStockHint:
      "それぞれ写真と見比べてください。種袋を保存するまで、何も保存されません。",
    checkBatchHint:
      "それぞれ写真と見比べてください。ロットを始めるまで、何も保存されません。",
    fields: {
      plant: "植物",
      variety: "品種",
      supplier: "仕入先",
      supplierPassportNumber: "仕入先のパスポート番号",
      lotOrReference: "ロット番号または参照番号",
      sowBy: "播種期限",
      contentsAsPrinted: "内容量",
      seedCount: "種子の数",
      price: "価格",
    },
    priceNotPoundsNote:
      "ポンドの価格として読み取れなかったため、原価は自分で入力してください。",
    unsureNote: "写真でははっきり読めませんでした。よく確認してください。",
    notFound: "種袋には見つかりませんでした。",
    keepWithStock: "この写真を種袋と一緒に保存する。",
    keepWithBatch: "この写真をロットと一緒に保存する。",
    costUnderCent: "この写真の読み取り費用は1セント未満でした。",
    costAbout: "この写真の読み取り費用は約 {amount} でした。",
    useDetails: "この内容を使う",
    takeAnother: "撮り直す",
    carryOnWithout: "写真なしで続ける",
    pictureUnusable:
      "その画像は使えませんでした。カメラで新しく撮影してください。",
    notAPacket:
      "種袋ではないようなので、何も入力しませんでした。印刷面が画面いっぱいになるように撮り直すか、手で入力してください。",
    tooHardToRead:
      "写真の文字が読みにくかったため、何も入力しませんでした。明るい場所で近づいて撮り直すか、手で入力してください。",
    tooManyThisHour:
      "この1時間に「Hortiplanner に質問」が多く使われたため、まだ次の写真を読み取れません。手で入力するか、あとでもう一度お試しください。",
    readFailed:
      "写真を読み取れませんでした。もう一度試すか、手で入力してください。",
    stopped:
      "読み取りを中止したため、何も入力しませんでした。撮り直すか、手で入力してください。",
  },
  sowBy: {
    legend: "袋に書かれた播種・使用期限",
    monthLabel: "月",
    noDate: "日付なし",
    yearLabel: "年",
    notSet: "未設定",
  },
  trayLayoutPicker: {
    whatSort: "トレイの種類",
    helpTopic: "播種トレイとセルトレイ",
    seedTrays: "播種トレイ",
    moduleTrays: "セルトレイ",
    howManyCells: "1枚あたりのセル数は？",
    cellsInEachTray: "1枚あたりのセル数",
    anotherSize: "その他のサイズ",
    cellsHintRange: "2から1,000までの整数を入力してください。",
    cellsHintChoose: "1枚あたりのセル数を選んでください。",
    howManyTrays: "トレイの枚数は？",
    adjustTraysAria: "トレイの枚数を調整",
    halfTrayFewerAria: "−½、半トレイ減らす",
    halfTrayMoreAria: "+½、半トレイ増やす",
    invalidCount: "使える範囲内の整数で株数を入力してください。",
    sayHowManyPlants: "これらのトレイに入れる株数を入力してください。",
  },
  cropCard: {
    sharedWithOtherPlants: "ほかの植物と共有",
    stageTotalsAria: "{name} の段階別の数",
    showFewer: "表示を減らす",
    showMore: "さらに{count}件表示",
  },
  article: {
    showLess: "閉じる",
    readMore: "続きを読む",
    fromCredit: "出典：{credit}",
    fromLead: "開始日",
  },
  plantCard: {
    loadFailed:
      "この植物を読み込めませんでした。少し待ってからもう一度お試しください。",
    opening: "植物を開いています…",
    lookupUnavailable:
      "オンラインの植物情報に接続できないため、一部が表示されていない可能性があります。",
    seedPassportRequired:
      "植物を事業者に販売するとき、インターネット、電話、郵便で注文を受けたとき、10マイル（16 km）を超える別の敷地や別に登録された敷地へ運ぶときに必要です。購入する種子にもパスポートが付いている必要があり、事業者へ、またはインターネット、電話、郵便で販売するときは改めて必要です。",
    seedPassportReview:
      "植物を事業者に販売するとき、インターネット、電話、郵便で注文を受けたとき、10マイル（16 km）を超える別の敷地や別に登録された敷地へ運ぶときに必要です。購入した種子に仕入先のパスポートが必要か確認してください。",
    seedPassportNotSeed:
      "植物を事業者に販売するとき、インターネット、電話、郵便で注文を受けたとき、10マイル（16 km）を超える別の敷地や別に登録された敷地へ運ぶときに必要です。種子には不要です。",
    facts: {
      family: "科",
      nativeToUk: "英国の在来種",
      category: "分類",
      position: "置き場所",
      watering: "水やり",
      hardiness: "耐寒性",
      xylellaHost: "Xylellaの宿主",
      ukPlantPassport: "UK Plant Passport",
      protectedVariety: "登録品種",
    },
    helpTopics: {
      xylellaHost: "Xylellaの宿主",
      ukPlantPassport: "UK Plant Passport",
      protectedVariety: "登録品種",
    },
    nativeYes: "はい",
    nativeNo: "いいえ、外来",
    xylellaNotMarked: "まだ設定なし",
    savingPhoto: "写真を保存中…",
    changePhoto: "写真を変更",
    addPhoto: "写真を追加",
    hidingPhoto: "非表示にしています…",
    hideWrongPhoto: "間違った写真を隠す",
    showingPhoto: "表示しています…",
    showOnlinePhoto: "オンライン写真を表示",
    photoNowMain: "あなたの写真がこの植物のメイン画像になりました。",
    hideOnlineFailed:
      "オンライン写真を非表示にできませんでした。もう一度お試しください。",
    showOnlineFailed:
      "オンライン写真を再表示できませんでした。もう一度お試しください。",
    onlinePhotoHidden:
      "種のオンライン写真を非表示にしました。いつでも自分の写真を追加できます。",
    onlinePhotoShowing: "種のオンライン写真を再び表示しています。",
    photoChangeOffline:
      "変更を保存できませんでした。接続を確認して、もう一度お試しください。",
    speciesUpdated:
      "オンラインの種情報を更新しました。保存した学名と管理情報はそのままです。",
    matchFailed: "その植物を紐づけできませんでした。もう一度お試しください。",
    productionLoadFailed:
      "この植物を栽培中のトレイを読み込めませんでした。もう一度お試しください。",
    growingNowCount: {
      other: "栽培中（{count}トレイ）",
    },
    seedStockLoadFailed:
      "種子庫にあるこの植物の種子を読み込めませんでした。もう一度お試しください。",
    inSeedStore: "種子庫にあり",
    startBatch: "ロットを開始",
    growingNotesHeading: "栽培メモ",
    addGrowingNoteLabel: "栽培メモを追加",
    addNoteButton: "メモを追加",
    noteEmptyError: "先に何か書いてください。",
    noNotesYet:
      "メモはまだありません。育ててわかったことを書いておきましょう。",
    aboutThisPlant: "この植物について",
    growingIt: "育て方",
    matchSpecificSpecies: "特定の種に紐づける",
    findPlantDetails: "この植物の情報を探す",
    genusUpgradeHint:
      "この植物は、属だけ、または不完全な学名に紐づいています。ラベルと記録に正しい名前が入るように、下で正確な種を選んでください。",
    searchForThisPlant: "この植物を検索",
    wrongOnlineDetails: "オンライン情報や種が違いますか？",
    rematchHint:
      "オンラインの説明、分類、写真が別の植物のものなら、下で正しい種を検索してください。保存した学名と管理情報はそのまま残ります。必要なら「この植物の情報を変更」で直してください。",
    updatingSpecies: "オンラインの種情報を更新しています…",
    searchRightSpecies: "正しい種を検索",
    heroOnlinePhoto: "種のオンライン写真",
    heroOnlinePhotoCredit: "種のオンライン写真 · {credit}",
  },
  plantPhotos: {
    kinds: {
      Flower: "花",
      Foliage: "葉",
      Habit: "全体",
      Label: "ラベル",
      Other: "その他",
    },
    fallbackKind: "写真",
    altCaption: "{plant}: {caption}",
    altKind: "{plant}: {kind}",
    problems: {
      maxReached:
        "この植物にはすでに上限の30枚の写真があります。追加する前に、不要な写真を1枚外してください。",
      tooBig:
        "写真が大きすぎて保存できません。もっと小さい写真にしてください。",
      notAPhoto: "写真ではないため保存できませんでした。写真を選んでください。",
      offline:
        "写真を保存できませんでした。接続を確認して、もう一度お試しください。",
      generic: "写真を保存できませんでした。もう一度お試しください。",
    },
    heading: "この植物の写真",
    loadError: "植物の写真を読み込めませんでした。",
    offlineNotice:
      "接続がないため写真を表示できません。このページのほかの部分は使えます。",
    emptyHidden:
      "この植物では種のオンライン写真を非表示にしています。下で写真を追加するか、上の「オンライン写真を表示」で元に戻せます。",
    emptyUsingOnline:
      "この植物の写真はまだ誰も追加していないため、上の画像はオンラインの植物情報のものです。追加するとそちらが使われます。",
    emptyNone:
      "この植物の写真はまだありません。みんなが見分けられるよう、下で追加してください。",
    stripAria: "{plant} の写真",
    mainPictureBadge: "{kind} · メイン画像",
    addLegend: "写真を追加",
    saving: "写真を保存中…",
    fromBatchesHeading: "ロットの写真",
    fromBatchesAria: "{plant} のロットの写真",
    batchPhotoAlt: "{plant}、ロット {code}",
    batchLabel: "ロット {code}",
    batchLabelWithStage: "ロット {code} · {stage}",
    dialogAria: "{plant} の写真",
    captionLabel: "何の写真ですか？（空欄でもかまいません）",
    kindLabel: "写真の種類",
    saveCaptionButton: "説明と種類を保存",
    captionSaved: "説明と種類を保存しました。",
    captionSaveFailed:
      "説明を保存できませんでした。写真を閉じて、もう一度お試しください。",
    captionSaveOffline:
      "説明を保存できませんでした。接続を確認して、もう一度お試しください。",
    isMainNotice: "この植物のメイン画像です。",
    useAsMain: "メイン画像にする",
    makeMainFailed: "メイン画像にできませんでした。もう一度お試しください。",
    makeMainOffline:
      "メイン画像にできませんでした。接続を確認して、もう一度お試しください。",
    removeOnlyConfirm:
      "この写真を外しますか？この植物のただ1枚の写真で、元に戻せません。",
    removeMainConfirm:
      "この写真を外しますか？この植物のメイン画像なので、残りのうち最新の写真が代わりになります。元に戻せません。",
    removeConfirm: "この写真を削除しますか？元に戻せません。",
    removeButton: "この写真を削除",
    removeFailed: "写真を外せませんでした。もう一度お試しください。",
    removeOffline:
      "写真を外せませんでした。接続を確認して、もう一度お試しください。",
  },
  plantSearch: {
    defaultLabel: "何を育てますか？",
    placeholder: "ラベンダー、ジギタリス…",
    searching: "植物の一覧を検索しています…",
    onlineUnavailable:
      "オンラインの植物一覧に接続できないため、保存済みの植物だけを表示しています。",
    yourPlants: "登録済みの植物",
    recentPlants: "最近の植物",
    inYourSeedStore: "種子庫の中",
    unlinkedPacketBadge: "まだ植物に紐づいていません",
    otherPlants: "ほかの植物",
    genusOnly: "属名のみ",
    nothingFound: "「{query}」は見つかりませんでした。",
    addByHand: "見つからないときは手入力で追加",
    commonNameLabel: "一般名",
    commonNameRequired: "この植物の一般名を入力してください。",
    varietyLabel: "品種（あれば）",
    botanicalNameLabel: "学名（わかれば）",
    addThisPlant: "この植物を追加",
    searchInstead: "検索に戻る",
  },
  plantCreation: {
    conditionalHerbVatNote:
      "ラベンダー、月桂樹、カモミール、ヒソップ、レモンバームがゼロ税率になるのは、2リットル未満の個別の鉢で料理用ハーブとして栽培・販売する場合だけです。月桂樹はさらに高さ50 cm以下で、刈り込みや整形をしていないものに限られます。観賞用、大きい鉢、または高さ50 cm超・整形済みの月桂樹として売る場合は、会計士に確認してください。",
  },
  familyTree: {
    ranks: {
      kingdom: "界",
      phylum: "門",
      class: "綱",
      order: "目",
      family: "科",
      genus: "属",
      species: "種",
    },
    heading: "分類の系統",
    loading: "分類の系統を探しています…",
    loadFailed:
      "分類の系統を読み込めませんでした。このページのほかの部分は使えます。",
    unlinkedManage:
      "この植物はまだ種に紐づいていないため、分類の系統を表示できません。下の「この植物の情報を探す」で検索してください。",
    unlinkedStaff:
      "この植物はまだ種に紐づいていないため、分類の系統を表示できません。オーナーがこのページで紐づけられます。",
    unavailable:
      "オンラインの植物情報に接続できないため、分類の系統はまだ表示できません。あとでもう一度ご覧ください。",
    noClassification:
      "オンラインの分類にこの植物が見つからないため、表示できる系統がありません。",
    introWithRelatives:
      "植物全体の中でのこの植物の位置です。苗圃にある近縁の植物が枝に並びます。",
    introNoRelatives:
      "植物全体の中でのこの植物の位置を、大きな分類からこの植物まで示しています。",
    thisPlant: "この植物",
    hideBroader: "上位の分類を隠す",
    showBroader: "上位の分類を表示",
    broaderAria: "{rank}から下の上位分類",
    treeAria: "{rank}からこの植物と苗圃の近縁植物までの系統",
    hidePlantsOfSpecies: {
      other: "この種の植物{count}件を隠す",
    },
    showPlantsOfSpecies: {
      other: "この種の植物{count}件を表示",
    },
    hidePlantsInRank: {
      other: "この{rank}の植物{count}件を隠す",
    },
    showPlantsInRank: {
      other: "この{rank}の植物{count}件を表示",
    },
    showFirstOfSpecies: "この種の植物を最初の{count}件だけ表示",
    showAllOfSpecies: "この種の植物{count}件をすべて表示",
    showFirstInRank: "この{rank}の植物を最初の{count}件だけ表示",
    showAllInRank: "この{rank}の植物{count}件をすべて表示",
    matchedToHigherRank:
      "この植物は特定の種ではなく{rank}に紐づいているため、系統は{rank}までです。",
    noRelativesAtNursery: "苗圃には、この植物に近縁の植物はまだありません。",
    noRelativesInFamily: "苗圃には、この科の植物はほかにまだありません。",
    hideDistant: "遠縁の植物を隠す",
    showDistant: {
      other: "遠縁の植物をあと{count}件表示",
    },
    credits:
      "分類は、CC BY 4.0 で公開されている GBIF Backbone Taxonomy によるものです。一般名は iNaturalist によるものです。",
    seeGbif: "GBIF Backbone Taxonomy を見る",
    goToINaturalist: "iNaturalist へ",
  },
  batchWhere: {
    heading: "置き場所",
    noPlaceRecorded: "場所未記録",
    loadFailed:
      "このロットのトレイの場所を読み込めませんでした。もう一度お試しください。",
    placesFromDevice:
      "最新の場所を読み込めなかったため、この端末に最後に保存された場所を表示しています。",
    chooseDestination: "移動先を選んでください。",
    movedWaiting: "{code} を {place} へ移動しました",
    movedDone: "{code} を {place} へ移動しました。",
    moveToLabel: "移動先",
    choosePlaceholder: "選択…",
    moveIt: "移動する",
    move: "移動",
    savedStraightAway: "移動はすぐに保存されます。",
  },
  healthCheck: {
    titles: {
      step1: "どこを点検しますか？",
      step2: "点検結果はいかがでしたか？",
      step3: "確認して保存",
    },
    helpTopic: "植物衛生点検",
    choices: {
      Clear: "異常なし",
      MinorProblem: "軽微な問題",
      Suspected: "報告義務のある重大な病害虫の疑いがある",
    },
    shortChoices: {
      Clear: "問題なし",
      MinorProblem: "軽い問題",
      Suspected: "重大な病害虫の疑い",
    },
    changeTrayAria: "{code} を変更",
    needsNoteTag: "メモが必要",
    everyTrayLegend: "すべてのトレイをまとめて",
    everyTrayCaption:
      "すべてのトレイに同じ結果を付けてから、違うものだけ変えます。",
    sharedNoteLabel: "まだメモのないすべてのトレイに付けるメモ",
    sharedNotePlaceholder: "例：ベンチ全体にアブラムシ",
    useSharedNoteButton: {
      other: "このメモを{count}トレイに使う",
    },
    typeNoteFirst: "先に上にメモを入力してください。",
    eachTrayLegend: "各トレイで見つかったこと",
    trayGroupAria: "{code} で見つかったこと",
    whatDidYouSee: "{code} で何が見つかりましたか？",
    minorPlaceholder: "例：新芽にアブラムシ",
    suspectedPlaceholder: "例：数株で葉の縁が焼けている",
    scanNotFound:
      "そのラベルに合う、トレイのある場所が見つかりませんでした。ラベルを確認するか、下で場所を選んでください。",
    missingNoteOnTray: "このトレイで見つかったことを書いてください。",
    missingNotesSummary: "{trays} で見つかったことを書いてください。",
    loadFailed:
      "場所とトレイを読み込めませんでした。電波を確認して、もう一度お試しください。",
    loading: "場所とトレイを探しています。",
    noPlacesWithTrays:
      "どの場所にもトレイがないため、点検するものがまだありません。トレイを場所に移動してから、点検を始め直してください。",
    choosePlacesIntro:
      "点検する場所を選びます。その中にある場所のトレイも含まれます。",
    wholeSiteWarning:
      "敷地全体が選ばれています。温室、ハウス、ベンチを1つずつ点検すると、各トレイをしっかり見られます。",
    scanPlaceLabel: "場所のラベルをスキャン",
    placeCodePlaceholder: "場所コード",
    addPlaceButton: "この場所を追加",
    findPlaceLabel: "ラベルがないときは場所を探す",
    placeNamePlaceholder: "場所の名前",
    placesLegend: "トレイのある場所",
    dueHeading: "点検の時期",
    otherPlacesHeading: "ほかの場所",
    tickAllDue: "すべて選ぶ",
    untickAllDue: "すべて外す",
    traysDue: {
      other: "点検する{count}トレイ",
    },
    includedWithParent: "{parent} に含まれます。",
    inParent: "{parent} の中",
    traysCount: {
      other: "{count}トレイ",
    },
    noMatchingPlace: "「{query}」に合う、トレイのある場所はありません。",
    checkingInPlaces: {
      other: "{places} の{count}トレイを点検します。",
    },
    existingHoldNote:
      "すでに植物検疫保留中のトレイは、オーナーがそのトレイのページで検査官の許可を記録するまで保留のままです。",
    guideSummary: "植物衛生点検で見るところ",
    guideBody:
      "葉の裏、茎、生長点に、しおれ、葉焼け、枝枯れ、こぶ、カイガラムシ、コナジラミ、アザミウマ、見慣れない斑点がないか確認します。リスクの高い Xylella の宿主（ラベンダー、ローズマリー、オリーブ、キョウチクトウ、Polygala など）では、葉焼けと枝枯れに注意し、アワフキムシを探してください。",
    guideScorchAlt: "キョウチクトウの葉の縁の葉焼け",
    guideScorchCaption: "葉焼け",
    guideDiebackAlt: "オリーブの枝枯れ",
    guideDiebackCaption: "枝枯れ",
    guideSpittlebugAlt: "植物の茎にいるホソアワフキ",
    guideSpittlebugCaption: "アワフキムシ（媒介虫）",
    noTraysInChosen: "選んだ場所に点検するトレイがありません。",
    reviewAria: "見つかったこと",
    suspectedLabel: "報告義務のある重大な病害虫の疑い：",
    minorLabel: "軽微な問題：",
    lookedAtPlantsCheckbox: "これらの場所の植物を確認しました。",
    aphaOwnerNotice: {
      other:
        "報告する{count}トレイは植物検疫保留になります。植物を隔離してください。APHA の指示なしに移動、販売、防除・施肥をしないでください。見つかったことをすぐに APHA（0300 1000 313）に報告してください。",
    },
    aphaGuidanceLink: "APHA の報告ガイドを開く",
    aphaStaffNotice: {
      other:
        "報告する{count}トレイは植物検疫保留になります。植物を隔離してください。移動、販売、防除・施肥をせず、APHA（0300 1000 313）に報告できるよう、すぐにオーナーに知らせてください。",
    },
    cancelWithFindings:
      "今やめると、記入した内容は保存されません。この点検を破棄しますか？",
    cancelEmpty: "まだ何も保存されていません。この植物衛生点検をやめますか？",
    keepChecking: "点検を続ける",
    discardCheck: "点検を破棄",
    saveCheckButton: {
      other: "{count}トレイの点検を保存",
    },
    savingCheckStatus: "点検を保存しています。",
    checkingCountStatus: {
      other: "{count}トレイを点検します。",
    },
    choosePlaceStatus: "続けるには、場所を1つ以上選んでください。",
    confirmLookedStatus:
      "保存する前に、植物を確認したことを示す上のチェックを入れてください。",
    trayNotFoundError:
      "このトレイが見つかりませんでした。一覧を開いた後に、空にされたか移動された可能性があります。",
    traySaveFailedError:
      "このトレイの点検を保存できませんでした。メモを確認して、もう一度お試しください。",
    trayOfflineError: "接続がないため、このトレイはまだ保存されていません。",
    resultSaved: {
      other: "{count}トレイの植物衛生点検を保存しました。",
    },
    resultMinor: {
      other: "軽微な問題を{count}件記録しました。",
    },
    resultHeldOwner: {
      other:
        "{count}トレイが植物検疫保留になりました。APHA（0300 1000 313）に報告してください。",
    },
    resultHeldStaff: {
      other:
        "{count}トレイが植物検疫保留になりました。APHA に報告できるよう、すぐにオーナーに知らせてください。",
    },
    resultLeft: {
      other:
        "{count}トレイを保存できず、一覧に残っています。電波がつながったらもう一度お試しください。",
    },
    summaryAllClear: {
      other: "{count}トレイを点検：すべて異常なし。",
    },
    summaryWithFindings: {
      other: "{count}トレイを点検：{findings}。",
    },
    summaryClearPart: "異常なし{count}件",
    summaryMinorPart: {
      other: "軽微な問題{count}件（{details}）",
    },
    summarySuspectedPart: {
      other: "報告義務のある重大な病害虫の疑い{count}件（{details}）",
    },
    findingOnTraysCount: {
      other: "{note}（{count}トレイ）",
    },
    findingOnLabels: "{note}({labels})",
  },
  linkBatch: {
    steps: {
      chooseSource: "入手元を選ぶ",
      pickPacketOrInvoice: "種袋か請求書を選ぶ",
      chooseInvoiceLine: "請求書の行を選ぶ",
      chooseSeedPacket: "種袋を選ぶ",
      details: "詳細",
      amountAndDetails: "数量と内容",
      checkAndLink: "確認して紐づける",
    },
    sectionAria: "ロット {code} の入手元を紐づける",
    heading: "ロット {code} を紐づける",
    intro:
      "{plant} · このロットを種子庫の種袋か仕入請求書に紐づけると、原価とパスポートの記録がまとまります。",
    stepsAria: "ロットを紐づける手順",
    loading: "種子庫と仕入請求書を読み込んでいます…",
    batchLoadFailed:
      "このロットの情報を読み込めませんでした。もう一度お試しください。",
    step1Heading: "このロットの入手元は？",
    seedStoreTitle: "種子庫",
    seedStoreDescription:
      "このトレイを種子庫にある種袋やロットに紐づけます。原価と残量は自動で更新されます。",
    invoiceLineTitle: "仕入請求書の行",
    invoiceLineBoughtInDescription:
      "購入した植物を、仕入請求書の行に直接紐づけます。",
    invoiceLineSeedDescription:
      "種子庫にない古い種子の請求書の行に直接紐づけます。",
    step2SeedHeading: "種袋を選ぶ",
    step2InvoiceHeading: "仕入請求書の行を選ぶ",
    filterLabel: "絞り込み",
    filterSeedPlaceholder: "植物、仕入先、ロット番号で検索",
    filterInvoicePlaceholder: "仕入先、参照番号、品目で検索",
    stockLoadFailed: "種子庫を読み込めませんでした。もう一度お試しください。",
    noMatchingStock:
      "種子庫に {plant} に合う種袋がありません。先に仕入請求書か種袋を追加してから、ここに戻ってください。",
    stockBoughtMeta: "{remaining} · 購入 {bought}",
    lotSuffix: "ロット {reference}",
    purchasesLoadFailed:
      "仕入請求書を読み込めませんでした。もう一度お試しください。",
    noMatchingLines:
      "合う仕入請求書の行がありません。請求書が正しい品目の種類で記録されているか確認してください。",
    netCostMeta: "{amount}（税抜）",
    step3InvoiceHeading: "内容を確認",
    step3SeedHeading: "数量と内容を確認",
    seedUsedLabel: "このロットに使った種子の量（任意、単位：{unit}）",
    derivedFromSowing:
      "このロットの播種内容から計算しました（{summary}）。必要なら変えてください。",
    seedsCountFallback: {
      other: "種子{count}粒",
    },
    allLeftPreset: "残り全部（{amount}）",
    halfLeftPreset: "残り半分（{amount}）",
    notSure: "わからない",
    fillMissingDetailsLabel:
      "このロットで空欄の仕入先、ロット番号・参照番号、播種期限を、紐づけた入手元の内容で埋める。",
    replaceSupplierLabel:
      "このロットの仕入先を、請求書に合わせて {supplier} に変える。",
    step4Heading: "紐づける前の確認",
    batchFact: "ロット",
    seedPacketFact: "種袋",
    amountUsedFact: "使った量",
    amountNotSpecified: "指定なし（残量はそのまま）",
    supplierInvoiceFact: "仕入請求書",
    invoiceLineFact: "請求書の行",
    fillMissingFact: "空欄を埋める",
    keepBatchAsIs: "いいえ、ロットはそのまま",
    historyNote:
      "この紐づけはロットの訂正履歴に残るので、追跡と植物パスポートの記録が完全に保たれます。",
    linking: "紐づけています…",
    linkThisBatch: "このロットを紐づける",
    onlySeedBatches: "種子庫に紐づけられるのは、種子から始めたロットだけです。",
    onlyOwnerInvoice: "仕入請求書に直接紐づけられるのはオーナーだけです。",
    chooseSeedPacketFirst: "続ける前に種袋を選んでください。",
    chooseInvoiceLineFirst: "続ける前に仕入請求書の行を選んでください。",
    positiveAmountError:
      "使った量は0より大きい数（0.001以上）で入力するか、わからなければ空欄にしてください。",
    onlyAmountLeft: {
      other: "種子庫のその記録には {amount} しか残っていません。",
    },
    linkedSeedDone: "ロット {code} を種子庫に紐づけました。",
    linkedInvoiceDone: "ロット {code} を仕入請求書に紐づけました。",
    refusals: {
      AlreadyLinked: "このロットはすでに入手元に紐づいています。",
      CuttingsCannotLink:
        "挿し木のロットは親株から取ったものなので、種子庫や仕入請求書には紐づけられません。",
      SeedProvenanceCycle:
        "別のロットから採った種子を選んでください。この種子は、このロットかそこから育てたロットから採ったものです。",
      PlantMismatch: "その種袋は、このロットと違う植物のものです。",
      SeedStockDiscarded: "その種袋は廃棄済みのため、紐づけられません。",
      ExceedsRemainingSeed:
        "種子庫に記録された残量を超えています。少ない量を入力するか、空欄にしてください。",
      UseSeedStock:
        "その請求書の行には、すでに種子庫の種袋があります。種子庫に紐づけてください。",
      SourceKindMismatch:
        "その入手元は、このロットの始め方（播種または購入）と合いません。",
      SupplierMismatch:
        "このロットの仕入先は請求書と違います。チェックを入れて請求書の仕入先に変えるか、正しい仕入請求書を選んでください。",
      generic: "このロットを紐づけられませんでした。もう一度お試しください。",
    },
  },
  supplierRegistrations: {
    passportLabel: "{supplier} の植物パスポート番号",
    passportPlaceholder: "GB 123456",
    otherLabel: "その他の登録番号",
    otherPlaceholder: "種子基準：12345",
    savedStraightAway: "{supplier} の番号としてすぐに保存されます。",
    saveNumbers: "番号を保存",
    passportSummary: "パスポート番号 {number}。",
    noneYet: "{supplier} の登録番号はまだありません。",
    changeNumbers: "番号を変更",
    addNumbers: "番号を追加",
    saveFailed: "番号を保存できませんでした。短くしてください。",
    saveOffline: "番号を保存できませんでした。接続を確認してください。",
  },
  seedPlantPicker: {
    defaultLabel: "植物",
    defaultSearchLabel: "植物を検索するか、植物一覧から追加",
    matchedPlantFallback: "紐づいた植物",
    keepCurrentPlant: "今の植物のままにする",
    changePlant: "植物を変更",
    archivedHint:
      "以前は {name} に紐づいていましたが、保管済みです。下で使用中の植物を選ぶか、紐づけなしのままにしてください。",
    addingToCatalogue: "植物をカタログに追加しています…",
    confirmNewTitle: "新しい植物の内容を確認",
    loadingSuggestions: "栽培のヒントを探しています…",
    suggestionsFound:
      "栽培のヒントが見つかりました。この植物と一緒に保存されます。",
    commonNameLabel: "一般名",
    commonNameRequired: "この植物の一般名を入力してください。",
    varietyLabel: "品種（任意）",
    varietyPlaceholder: "例：Mammoth Mixed",
    botanicalLabel: "学名（任意）",
    botanicalPlaceholder: "例：Lathyrus odoratus",
    categoryLabel: "分類（任意）",
    categoryPlaceholder: "例：一年草、多年草、野菜",
    vatRateLabel: "販売時のVAT税率",
    vatStandard: "標準税率",
    vatReduced: "軽減税率",
    vatZero: "VATなし（ゼロ税率）",
    addAndSelect: "追加してこの植物を選ぶ",
    backToSearch: "検索に戻る",
    archivedConflict:
      "その植物は一覧で保管済みです。オーナーに復元を頼むか、別の植物を選んでください。",
    addSpeciesFailed:
      "その植物を追加できませんでした。もう一度お試しください。",
    alreadyOnList:
      "その植物はすでに一覧にあります。検索に戻って選んでください。",
    saveManualFailed:
      "その植物を保存できませんでした。名前を確認して、もう一度お試しください。",
  },
  editBatch: {
    title: "ロット {code} を編集",
    checkTitle: "変更内容を確認",
    stepsAria: "ロット編集の手順",
    steps: {
      step1: "ロットの基本情報",
      step2: "開始日と数",
      step3: "仕入先、ロット番号、原産地",
      step4: "変更を確認",
    },
    sources: {
      SeedLot: "種子",
      BoughtIn: "仕入れ苗",
      Cuttings: "挿し木",
    },
    whenAsked: {
      SeedLot: "いつ播種しましたか？",
      BoughtIn: "いつ届きましたか？",
      Cuttings: "いつ挿し穂を取りましたか？",
    },
    whenAskedRoughly: {
      SeedLot: "だいたいいつ播種しましたか？",
      BoughtIn: "だいたいいつ届きましたか？",
      Cuttings: "だいたいいつ挿し穂を取りましたか？",
    },
    changes: {
      plant: "植物",
      source: "入手元",
      started: "開始",
      howMany: "数量",
      supplier: "仕入先",
      lotOrReference: "ロット番号または参照番号",
      motherPlant: "親株",
      seedSown: "播種した種子",
      sowBy: "播種期限",
      originCountry: "原産国",
      seedUsed: "使った種子",
      purpose: "用途",
      notKnown: "不明",
      notSet: "未設定",
    },
    thisBatchFallback: "このロット",
    notFound: "そのロットは見つかりませんでした。",
    loadFailed: "そのロットを読み込めませんでした。もう一度お試しください。",
    lookupFailedPlants:
      "このロットの植物を読み込めないため、読み込めるまで編集できません。",
    lookupFailedSuppliers:
      "このロットの仕入先を読み込めないため、読み込めるまで編集できません。",
    lookupFailedBoth:
      "このロットの植物と仕入先を読み込めないため、読み込めるまで編集できません。",
    suppliersRefreshFailed:
      "仕入先を更新できませんでした。もう一度お試しください。",
    suppliersRefreshOffline:
      "仕入先を更新できませんでした。接続を確認して、もう一度お試しください。",
    latestCheckFailed:
      "ロットの最新情報を確認できませんでした。もう一度お試しください。",
    step1Intro:
      "植物やロットの始め方の変更、トレイの移動、種袋とラベルの写真の追加ができます。写真と移動はすぐに保存されます。",
    photosSavedNote: "写真は撮るとすぐに保存されます。",
    plantLabel: "植物",
    otherWorkRecordedSource:
      "その後ほかの作業が記録されているため、始め方は変えられません。",
    motherPlantLockedSource:
      "この挿し穂は親株に紐づいているため、植物と始め方は変えられません。",
    uncountedLockedSource:
      "数えずに播種した種子なので、ここでは始め方を変えられません。",
    purposeLegend: "この植物の用途は？",
    step2Intro: "ロットの開始日と、種子または植物の数を直します。",
    howMuchSeedLegend: "播種した種子の量は？",
    aboutHowManySeedsLabel: "種子のおよその数",
    gramsOfSeedLabel: "種子のグラム数",
    wholePacketsLabel: "種袋を丸ごと何袋？（任意）",
    packetSaysLabel: "種袋の表示は？（任意）",
    sownWithoutCountingNote:
      "数えずに播種したため、数は発芽後か仮植えのときに数えて決まります。",
    quantityWillClearWarning:
      "トレイの数（{quantity}）は消え、誰かが数えるまで「未計数」と表示されます。",
    iDontKnow: "分からない",
    howManySeedsWentIn: "播種した種子の数",
    howManyToStartWith: "開始時の数",
    otherWorkUncountedHint:
      "播種後にほかの作業が記録されているため、播種日は早い日付にだけ変えられます。播種した量と種子庫から使った量は直せます。",
    otherWorkStartedWithHint:
      "このロットは {quantity} で始まりました。その後ほかの作業が記録されているため、日付は早い日にだけ変えられ、始め方と数はそのままです。数を直すには「数える」を使ってください。",
    otherWorkUnknownDateHint:
      "このロットは {quantity} で登録されました。その後ほかの作業が記録されているため、始め方と数はそのままです。数を直すには「数える」を使ってください。",
    noStartEventHint:
      "このロットは播種、入荷、挿し木のどれでも始まっていないため、ここでは始め方、日付、数を変えられません。",
    usedFromSeedStoreLabel: "種子庫から使った量（{unit}）",
    leaveBlankIfNotSure: "わからなければ空欄",
    currentSeedBalance: "種子庫の現在の残量：{balance}",
    wholePacketPreset: "1袋すべて（{amount}）",
    halfPacketPreset: "半袋（0.5）",
    notSure: "わからない",
    step3CuttingsIntro:
      "このロットの追跡記録のために、親株と原産国を入力します。",
    step3OtherIntro:
      "あとでこのロットをたどれるように、仕入先、ロット番号または参照番号、播種期限、原産国を記録します。",
    motherPlantLockedNote:
      "この挿し穂は {mother} から取ったもので、その親株に紐づいたままです。",
    motherPlantLabel: "親株",
    supplierLabel: "仕入先",
    notListed: "一覧にありません",
    lotOrReferenceLabel: "ロット番号または参照番号",
    lotOrReferenceHint:
      "問題があったときに種子を追跡できるよう、種袋のロット番号を書き写してください。",
    originCountryLabel: "原産国",
    somewhereElse: "その他の場所…",
    originCountryHint:
      "種子や植物が育てられた国です。種袋か仕入先のラベルに書かれています。",
    twoLetterCodeLabel: "NL などの2文字の国コード",
    boughtInNeedsSupplier:
      "購入した植物は、あとでたどれるように仕入先が必要です。",
    notLinkedHeading: "種子庫にも仕入請求書にもまだ紐づいていません",
    notLinkedBody:
      "このロットを種子庫の種袋か仕入請求書に紐づけると、原価と入手元が入ります。",
    sayWhereItCameFrom: "入手元を記録",
    skipOptionalDetails: "任意の項目を飛ばす",
    checkTheChanges: "変更内容を確認",
    nothingChanged: "変更はありません。",
    onlyPhotosChanged: {
      other: "写真を保存しました。ほかに変更はありません。",
    },
    backToBatch: "ロットに戻る",
    correctionsKeptNote:
      "これらの訂正はあなたの名前とともに残り、ロットの追跡レポートに表示されます。",
    keptReceivedPassports: {
      other:
        "{count}件の受領パスポートは印刷された内容のまま残ります。植物に別のパスポートが付いてきた場合は、新しく追加してください。",
    },
    keptSplitBatches: {
      other: "そこから分けた{count}ロットは、それぞれの情報のままです。",
    },
    saveChanges: "変更を保存",
    changeSomethingElse: "ほかの内容を変更",
    savedDone: "ロット {code} を訂正しました",
    errors: {
      aboutRange:
        "続ける前に、種子の数を1から1,000,000までの整数で入力してください。",
      gramsRange:
        "種子の重さをグラムで入力してください。0より大きく10,000以下です。",
      packetSaysMax: "種袋の表示は200文字以内にしてください。",
      wholePacketsRange:
        "続ける前に、種袋の数を1から1,000,000までの整数で入力してください。",
      seedUsedPositive:
        "使った種子の量を0より大きい数（0.001以上）で入力するか、「わからない」を選んでください。",
      quantityRange: "続ける前に、1から1,000,000までの整数を入力してください。",
      sayHowManySeedsContinue:
        "続ける前に、播種した種子の数を入力してください。",
      sayHowManySeedsSave: "播種した種子の数を入力してください。",
      twoLetterCountry: "NL などの2文字の国コードを入力してください。",
      motherMax: "親株の名前は200文字以内にしてください。",
      referenceMax: "ロット番号または参照番号は200文字以内にしてください。",
      countInsteadSeed:
        "播種後にこのトレイにほかの作業が記録されているため、計数済みと未計数を切り替えられません。トレイの「数える」で数を入力してください。",
      countInsteadOther: "開始時の数を入力してください。",
      linkedSource:
        "このロットは種袋か仕入請求書に紐づいているため、植物と入手元の種類はそれに合っている必要があります。",
      seedOnly:
        "種子庫や種子ボックスにトレイを置くことになります。先に温室・ベンチ・露地床へ移動してください。",
      onSite:
        "それではトレイが敷地に直接置かれてしまいます。敷地には置けないので、先に温室、ベンチ、花壇へ移動してください。",
      exceedsRemainingSeed:
        "種子庫に残っている種子を超えています。種袋の残量を確認するか、少ない量を入力してください。",
      seedStockClosed:
        "この種子は使い切りまたは廃棄済みのため、使用量を変えられません。",
      batchHasSales:
        "このロットにはすでに販売記録があるため、販売用のままにする必要があります。",
      batchHasIssuedPassports:
        "このロットにはすでにお客様への植物パスポートが発行されているため、販売用のままにする必要があります。",
      batchIsReady:
        "このロットは販売可になっています。用途を変える前に、トレイでその作業を元に戻してください。",
      startLocked:
        "その後ほかの作業が記録されているため、始め方、日付、数は変えられません。数を直すには「数える」を使ってください。",
      badRequest:
        "保存できませんでした。播種量、仕入先、2文字の国コードを確認してください。",
      batchMissing: "そのロットはもうありません。",
      saveGeneric: "保存できませんでした。もう一度お試しください。",
    },
  },
  labelSheets: {
    title: "A4ラベルを印刷",
    helpTopic: "A4へのラベル印刷",
    helpText:
      "普通のプリンターでA4のシール用紙に印刷します。ラベルプリンターは要りません。",
    sentBanner:
      "ラベルは新しいタブに印刷できる状態で開きます。開かないときは、Hortiplanner のポップアップを許可してから作り直してください。",
    tabs: {
      trays: "トレイ",
      places: "場所",
      plants: "植物",
    },
    findLabel: "絞り込み",
    findTraysPlaceholder: "植物名、場所、またはコード",
    findNamePlaceholder: "名前",
    chooseAllShown: "表示中の{count}件をすべて選択",
    whatToPrintAria: "印刷するもの",
    nothingToShow: "表示するものがありません。",
    noPlaceRecorded: "場所未記録",
    stickerSheetLabel: "シール用紙",
    priceForLabel: "価格の種類",
    noPrice: "価格なし",
    startAtStickerLabel: "開始位置",
    tapFirstFreeHint: "使いかけの用紙なら、最初の空きを押してもかまいません。",
    stickersGridAria: "用紙のラベル位置",
    startAtStickerAria: "ラベル{number}から始める",
    copiesOfEachLabel: "それぞれの枚数",
    plainPaperOutlines: "普通紙：切り取り線を引く",
    previewAlt: "1枚目のラベル用紙（印刷イメージ）",
    makeLabels: "ラベルを作成",
    drawingSheet: "用紙を描いています…",
    showFirstSheet: "1枚目を表示",
    chooseSomethingToPrint: "印刷するものを選んでください。",
    sheetSummary:
      "{labels}、{sheets}。「用紙に合わせる」ではなく実際のサイズ（100%）で印刷してください。",
    labelCount: {
      other: "ラベル{count}枚",
    },
    sheetCount: {
      other: "用紙{count}枚",
    },
    tooManyLabels:
      "ラベルは{count}枚になりますが、一度に作れるのは300枚までです。選ぶ数か、それぞれの枚数を減らしてください。",
    needsConnection: "ラベル用紙の作成には接続が必要です。",
    signedOut:
      "サインアウトされました。もう一度サインインしてからラベルを作成してください。",
    missingTarget:
      "選んだもののうち1つがもうありません。戻って選び直してください。",
    makeFailed: "ラベルを作成できませんでした。もう一度お試しください。",
    failedItems: {
      sheetSizes: "用紙サイズ",
      trays: "トレイ",
      places: "場所",
      plants: "植物",
      potSizes: "鉢サイズ",
    },
    failedLoadSummary:
      "{items}を読み込めませんでした。もう一度お試しください。",
  },
  manyTrays: {
    sectionAria: "選んだトレイの作業",
    chosenCount: {
      other: "{count}トレイを選択中",
    },
    hide: "隠す",
    actions: "操作",
    recording: "記録中…",
    germinatedPrompt: {
      other:
        "{count}トレイを数えずに発芽済みとして記録しますか？今は株数を数えないので、あとでできるときに各トレイを数えてください。",
    },
    notAllSownWarning:
      "選んだトレイの一部はもう「播種」の段階ではないため、記録できません。",
    recordGermination: "発芽を記録",
    germinatedWaiting: "{code} を数えずに発芽済みとして記録しました",
    germinatedDone: {
      other: "{count}トレイを数えずに発芽済みとして記録しました",
    },
    readyPrompt: {
      other: "{count}トレイを販売可にしますか？",
    },
    markReady: "販売可にする",
    readyWaiting: "{code} を販売可にしました",
    readyDone: {
      other: "{count}トレイを販売可にしました",
    },
    moveLabel: {
      other: "{count}トレイの移動先",
    },
    noPlacesSaved:
      "この端末にはまだ場所が保存されていません。トレイを移動する前に、接続し直して場所を読み込んでください。",
    placesFromDevice:
      "最新の場所を読み込めなかったため、この端末に最後に保存された一覧を表示しています。",
    moveThem: "移動する",
    theNewPlace: "新しい場所",
    movedWaiting: "{code} を {place} へ移動しました",
    movedDone: {
      other: "{count}トレイを {place} へ移動しました",
    },
    productLabel: "薬剤・資材名",
    mappLabel: "MAPP番号（任意）",
    mappPlaceholder: "例：MAPP 19999",
    doseLabel: "使用量・希釈倍率",
    areaTreatedLabel: "処理面積",
    plantsAutoRecorded: "各トレイの植物は自動で記録されます。",
    recordTreatment: "処理を記録",
    fillTreatmentHint: "使ったもの、量、処理した対象を入力すると記録できます。",
    treatedWaiting: "{code} を {product} で処理しました",
    treatedDone: {
      other: "{product} を{count}トレイに記録しました",
    },
    noteLabel: "メモ",
    notePrivacyHint:
      "メモは永続保存されます。個人の氏名や連絡先は書かないでください。",
    recordNote: "メモを記録",
    typeNoteFirst: "先に上にメモを入力してください。",
    noteWaiting: "{code}にメモ",
    noteDone: {
      other: "{count}トレイにメモを追加しました",
    },
    lostPrompt: {
      other:
        "{count}トレイの植物をすべて枯死にしますか？トレイは空になります。",
    },
    lostReasonLabel: "枯死の理由は？",
    lostNoteLabel: "メモ（任意）",
    lostConfirmTitle: {
      other: "{count}トレイの植物をすべて枯死として記録しますか（{reason}）？",
    },
    lostConfirmEmpty: {
      other: "選んだトレイはすべて空になります。",
    },
    lostConfirmWithNote: {
      other: "それぞれにあなたのメモも追加されます。",
    },
    yesMarkLost: {
      other: "はい、{count}トレイを枯死にする",
    },
    goBack: "戻る",
    markLostButton: {
      other: "{count}トレイを枯死にする",
    },
    lostWaiting: "{code} の植物がすべて枯死（{reason}）",
    lostDone: {
      other: "{count}トレイを枯死として記録しました（{reason}）",
    },
    actionButtons: {
      germinated: "発芽",
      markReady: "販売可にする",
      move: "移動",
      treated: "防除・施肥",
      note: "メモ",
      lost: "損失",
      printLabels: "ラベルを印刷",
    },
    markReadyHiddenNote:
      "選んだ容器に展示用、採種用、自家用の植物が含まれるため、「販売可にする」は表示していません。",
    germinatedHiddenNote:
      "「発芽」は「播種」の段階のトレイだけに使えます。記録するには、選択を解除し、上で「播種」を選んでからトレイを選んでください。",
    resultWaitingPartial: {
      other: "そのうち{count}件は、この端末で電波を待っています。",
    },
    resultWaitingAll: {
      other: "すべてこの端末で電波を待っています。",
    },
    resultFailed: {
      other:
        "{labels} は記録できませんでした。開いて理由を確認してください。まだ選択中なのはこれだけです。",
    },
  },
  startBatch: {
    stages: {
      findPlant: "植物を探す",
      howMany: "数は？",
      whereFrom: "入手元は？",
      photos: "写真",
      whereGoing: "置き場所は？",
      checkAndStart: "確認して開始",
    },
    stepsAria: "新規ロットの手順",
    containerKinds: {
      Tray: "トレイ",
      PotGroup: "鉢グループ",
      BenchLot: "ベンチに直置きの鉢",
      GardenBed: "花壇・露地床",
    },
    inContainerKind: {
      Tray: "トレイ",
      PotGroup: "鉢グループ",
      BenchLot: "ベンチにばら置き",
      GardenBed: "花壇・露地床",
    },
    photoChoices: {
      Packet: "種袋",
      Label: "ラベル",
      Packaging: "包装",
      Plant: "植物そのもの",
    },
    sources: {
      SeedLot: "種子",
      BoughtIn: "仕入れ苗",
      Cuttings: "挿し木",
    },
    existingStages: {
      Germinated: "苗",
      PottedOn: "育成中",
      Ready: "販売可",
    },
    whenAsked: {
      SeedLot: "いつ播種しましたか？",
      BoughtIn: "いつ届きましたか？",
      Cuttings: "いつ挿し穂を取りましたか？",
    },
    whenAskedAlreadyGrowing: {
      SeedLot: "だいたいいつ播種しましたか？",
      BoughtIn: "だいたいいつ届きましたか？",
      Cuttings: "だいたいいつ挿し穂を取りましたか？",
    },
    startedLabel: {
      SeedLot: "播種",
      BoughtIn: "受入",
      Cuttings: "採った挿し木",
    },
    readFromPhotoTag: "写真から読み取り",
    draftRestoredPlain: "作成途中のロットを、中断したところから再開しました。",
    draftRestoredWithWarnings: "作成途中のロットを再開しました。",
    startAgain: "最初からやり直す",
    draftLoadBlocked:
      "{lookups}を読み込めなかったため、作成途中のロットを再開できませんでした。下書きは安全に保存されています。少し待ってからもう一度お試しください。",
    draftLookupNames: {
      plants: "植物",
      potSizes: "鉢サイズ",
      places: "場所",
      suppliers: "仕入先",
      supplierInvoices: "仕入請求書",
      motherPlants: "親株",
      seedStore: "種子庫",
    },
    draftWarnings: {
      potSizeUnavailable:
        "選んだ鉢サイズは使えなくなりました。必要なら選び直してください。",
      placeUnavailable:
        "選んだ場所は使えなくなりました。置き場所を記録するなら、別の場所を選んでください。",
      lessSeedLeft:
        "種袋の残りが減っています。始める前に量を確認してください。",
      seedPacketGone:
        "種袋「{description}」は種子庫にもうありません。別の種袋を選ぶか、なしで続けてください。ほかの内容は残っています。",
      invoiceItemGone:
        "仕入請求書の品目「{description}」は使えなくなりました。別の品目を選ぶか、なしで続けてください。ほかの内容は残っています。",
      supplierGone: "選んだ仕入先は一覧にもうありません。選び直してください。",
      plantGone:
        "選んだ植物は使用中の一覧にもうありません。別の植物を選んでください。ほかの内容は残っています。",
      motherGone:
        "選んだ親株は一覧にもうありません。必要なら選び直してください。",
      photoNotKeptOne:
        "{label}の写真を残せませんでした。「写真」の手順でもう一度追加してください。",
      photoNotKeptMany:
        "次の写真を残せませんでした：{labels}。「写真」の手順でもう一度追加してください。",
    },
    alreadySavedWithCount: {
      other:
        "変更する前に、このロットは{count}株ですでに保存されていました。開いて変更してください。",
    },
    alreadySavedPlain:
      "変更する前に、このロットはすでに保存されていました。開いて変更してください。",
    alreadySavedProduction:
      "変更する前に、このロットはすでに保存されていました。「生産」で探して、そこで変更してください。",
    alreadySavedUncertain:
      "変更する前に、このロットはすでに保存されていた可能性があります。やり直す前に「作業を記録」の「最近の記録」を確認してください。",
    earlierBatchSavedCode:
      "前のロットは {code} としてすでに保存されています。新しいロットを始めます。",
    earlierBatchSavedPlain:
      "前のロットはすでに保存されています。新しいロットを始めます。",
    earlierBatchCheckFailed:
      "前のロットが保存されたか確認できませんでした。別の植物を選ぶ前に、電波がつながったら「作業を記録」の「最近の記録」を確認してください。",
    startSeparateHint: "両方必要なら、別のロットも始めてください。",
    openLabelButton: "{code} を開く",
    startSeparateButton: "別のロットを始める",
    fromSeedStoreBanner: "種子庫から：",
    fromInvoiceBanner: "請求書から：",
    fromSupplierInvoiceBanner: "仕入請求書から：",
    whereFromHeading: "このロットの入手元は？",
    sowFromSeedStore: "種子庫から播種",
    sowFromSeedStoreCount: "種子庫から播種（{count}）",
    fromSupplierInvoice: "仕入請求書から",
    fromSupplierInvoiceCount: "仕入請求書から（{count}）",
    takeCuttings: "挿し穂を取る",
    alreadyGrowing: "すでに栽培中の植物",
    nothingLoaded:
      "ロットを始めるのに必要な情報を読み込めませんでした。電波を確認して、もう一度お試しください。",
    seedStoreLoadFailed:
      "種子庫の種袋を読み込めませんでした。少し待ってからもう一度お試しください。",
    searchSeedPacketsAria: "種袋を検索",
    searchSeedPacketsPlaceholder: "植物、仕入先、ロット番号で種袋を検索…",
    loadingSeedStore: "種子庫を読み込んでいます…",
    noActiveSeedPackets: "種子庫に使用中の種袋がまだありません。",
    noMatchingSeedPackets: "検索に合う使用中の種袋はありません。",
    seedPacketsListAria: "種子庫の種袋",
    lotMeta: "ロット {reference}",
    sowByMeta: "播種期限 {date}",
    invoiceLoadFailed:
      "仕入請求書を読み込めませんでした。少し待ってからもう一度お試しください。",
    searchInvoiceItemsAria: "仕入請求書の品目を検索",
    searchInvoiceItemsPlaceholder: "仕入先、請求書番号、植物、日付で検索…",
    showStartedPlantLines: "すでにロットのある植物の行を表示（{count}）",
    loadingInvoices: "仕入請求書を読み込んでいます…",
    noMatchingInvoiceItems: "検索に合う請求書の品目はありません。",
    noUnstartedInvoiceLines:
      "登録済みの請求書に、まだ始めていない植物や種子の行はありません。",
    invoiceItemsListAria: "仕入請求書の品目",
    invoiceLinePlantsCount: {
      other: "{count}株",
    },
    invoiceLinePlantsStarted: {
      other: "{count}株 · 開始済み",
    },
    seedStoreBadge: "種子庫",
    logNewInvoicePdf: "新しい請求書のPDFを登録",
    seedPacketCheckFailed:
      "種袋を確認できませんでした。もう一度お試しください。",
    seedPacketNoLongerActive:
      "その種袋は種子庫で使用中ではなくなりました。別の行を選ぶか、種子庫を確認してください。",
    cuttingsBanner:
      "挿し穂を取ります。下で植物を選び、親株を指定してください。",
    alreadyGrowingBanner:
      "すでに栽培中の植物を登録します。下で植物を選び、数と段階を入力してください。",
    packetSaysPlant: "種袋の表示は {name} です。下で合う植物を選んでください。",
    unlinkedSeedStockHint:
      "この種子袋はまだ植物に紐づいていません。下で植物を選ぶか、手入力で追加してください。",
    plantsLoadFailed:
      "苗圃の植物を読み込めませんでした。少し待ってからもう一度お試しください。",
    wikipediaSuggestions:
      "次の内容は Wikipedia から取得し、植物と一緒に保存します：{details}。「植物」で変更できます。",
    varietyLabel: "品種（あれば）",
    chooseDifferentPlant: "別の植物を選ぶ",
    matchingSeedSingle:
      "種子庫に {plant} が {remaining} あります。この種子はそこから出したものですか？",
    useThisPacket: "はい、この種袋を使う",
    useThisSeed: "はい、この種子を使う",
    useSeedElsewhere: "いいえ、別のところから",
    matchingSeedMultiple: {
      other:
        "種子庫に {plant} が{count}ロットあります。この種子はそこから出したものですか？",
    },
    useNamedLot: "はい、{description} を使う（{remaining}）",
    stageQuestion: "どの段階ですか？",
    onlyForSaleReady: "販売可にできるのは販売用の植物だけです。",
    packetHolds: "種袋の表示では {contents} 入りです。",
    howMuchSeedLegend: "播種した種子の量は？",
    aboutSeedsHint:
      "種子はおよそ何粒ですか？目安か、種袋の表示を入力してください。",
    gramsLabel: "種子のグラム数",
    howManyWholePackets: "丸ごと何袋？",
    packetSaysLabel: "種袋の表示は？（任意）",
    packetSaysPlaceholder: "約250粒、または1 g",
    overdrawLead: "記録上の在庫が足りません：",
    overdrawMessage:
      "種子庫の残りは {remaining} だけで、この播種（{used}）に足りません。先に種子庫の袋数を直すか、下にチェックを入れて、この播種の使用量を未計測にしてください。",
    overdrawCheckbox:
      "今は種子の使用量を未計測にする（あとで袋数を確認または修正します）",
    stockUnmeasuredPreview:
      "種袋の残りがわからなくなります。播種が終わったら、種子庫で残りを確認してください。",
    stockUncertainPreview:
      "{used} を使います。あとで種袋を見て、残りを確認してください。",
    stockRemainderPreview: "{used} を使い、種子庫の残りは {left} になります。",
    uncountedTrayNote:
      "発芽後か仮植えのときに誰かが数えるまで、トレイには播種した量が表示されます。",
    purposeLegend: "この植物の用途は？",
    goingIntoLabel: "植える容器",
    potSizesLoadFailed:
      "鉢サイズを読み込めませんでした。少し待ってからもう一度お試しください。",
    potSizesRefreshFailed:
      "鉢サイズを更新できませんでした。少し待ってからもう一度お試しください。",
    noPotSizesStaff:
      "鉢サイズがまだありません。オーナーに追加を頼んでください。",
    potSizeLabel: "鉢サイズ",
    notSet: "未設定",
    noPotSizeCostWarning:
      "鉢サイズが選ばれていないため、この鉢はロットの原価に含まれません。",
    step2Blocked: {
      quantity:
        "続ける前に、株数を1から1,000,000までの整数で入力してください。",
      grams: "続ける前に、重さをグラムで入力してください。",
      about: "続ける前に、種子のおよその数を入力してください。",
      packets: "続ける前に、袋数を1から1,000,000までの整数で入力してください。",
      overdraw:
        "上にチェックを入れて使用量を未計測にするか、量を減らしてください。",
      layout: "続ける前に、トレイの種類と枚数を選んでください。",
      generic: "続ける前に、上の内容を入力してください。",
    },
    alreadyGrowingStep3Hint:
      "わかれば、この植物の始まり方とおよその時期を入力してください。",
    protectedVarietyWarning:
      "{plant} は登録品種（育成者権）です。販売目的で登録品種を増やすには、通常、育成者の許諾が必要です。",
    invoiceLineStep3Note:
      "仕入先、入荷日、原価は選んだ請求書の行から入ります。下で原産国を選んでください。",
    madeSeedNote: "種袋を読み取ったので、「種子」に設定しました。",
    iDontKnow: "分からない",
    mothersLoadFailed:
      "親株を読み込めませんでした。少し待ってからもう一度お試しください。",
    takenFromLabel: "採った親株",
    noMotherPlantRecorded: "親株の記録なし",
    newMotherLabel: "または新しい親株",
    newMotherPlaceholder: "ドアのそば",
    addMotherButton: "この親株を追加",
    motherAddedListFailed:
      "親株を追加しましたが、更新した一覧を読み込めませんでした。",
    motherDuplicate: "その植物には同じ名前の親株がすでにあります。",
    motherNameRequired: "親株の名前を入力してください。",
    suppliersLoadFailed:
      "仕入先を読み込めませんでした。少し待ってからもう一度お試しください。",
    suppliersRefreshFailed:
      "仕入先を更新できませんでした。少し待ってからもう一度お試しください。",
    supplierLabel: "仕入先",
    notListed: "一覧にありません",
    newSupplierLabel: "新しい仕入先",
    newSupplierPhotoHint:
      "{name} はまだ仕入先の一覧にありません。「仕入先を追加」を押すと追加できます。",
    newSupplierPassportLabel: "仕入先の植物パスポート番号（わかれば）",
    newSupplierPassportPlaceholder: "GB 123456",
    newSupplierOtherLabel: "その他の登録番号",
    newSupplierOtherPlaceholder: "種子基準：12345",
    addSupplierButton: "仕入先を追加",
    supplierAlreadyListed: "その仕入先はすでに一覧にあります。",
    supplierNameRequired: "名前を入力してください。",
    pressAddSupplierFirst:
      "「仕入先を追加」を押して {name} を追加するか、名前を消して仕入先なしで続けてください。",
    lotOrReferenceLabel: "ロット番号または参照番号",
    lotOrReferenceHint:
      "問題があったときに種子を追跡できるよう、種袋のロット番号を書き写してください。",
    costLabelSeed: "この種子の値段は？（£、任意）",
    costLabelOnePlant: "この植物の値段は？（£、任意）",
    costLabelPlants: "これらの植物の合計金額は？（£、任意）",
    packetPriceWhole: "種袋の表示は {price} です。",
    packetPriceHalf:
      "種袋の表示は {price} で、半分を使ったため {half} を入れました。違う場合は直してください。",
    packetPricePart:
      "種袋の表示は {price} で、一部を使ったため、その分のおよその金額を入れてください。",
    packetPriceDefault:
      "種袋の表示は {price} なので、その金額を入れました。一部だけ使った場合は直してください。",
    costHelpSeed:
      "このロットに播いた種子に支払った金額を、種袋か領収書のとおりVAT込みで入力します。種袋の一部だけを播く場合は、そのおよその割合の金額にしてください。空欄にして、あとで追加することもできます。",
    costHelpOnePlant:
      "支払った金額をVAT込みで入力します。空欄にして、あとで追加することもできます。",
    costHelpManyPlants:
      "1株の値段ではなく、{quantity} 全部に支払った金額をVAT込みで入力します。空欄にして、あとで追加することもできます。",
    costNothingSeed:
      "自家採種の種子またはもらったものなので、費用はかかっていません。",
    costNothingOnePlant: "もらいものなので費用はかかっていません。",
    costNothingManyPlants: "もらったものなので、費用はかかっていません。",
    costFromInvoiceNote:
      "原価は仕入請求書から入るので、ここで入力するものはありません。",
    originCountryLabel: "原産国",
    choosePlaceholder: "選択…",
    somewhereElse: "その他の場所…",
    originCountryHint:
      "種子や植物が育てられた国です。種袋か仕入先のラベルに書かれています。",
    twoLetterCodeLabel: "NL などの2文字の国コード",
    step3Blocked: {
      startDate: "始めたおよその時期を選ぶか、「分からない」を押してください。",
      supplierAndOrigin: "続ける前に、仕入先と2文字の原産国を選んでください。",
      supplier: "購入した植物は、あとでたどれるように仕入先が必要です。",
      boughtInOrigin:
        "原産国を選んでください。仕入先のラベルに書かれています。",
      origin: "続ける前に、2文字の原産国を選んでください。",
    },
    photosHint: "残しておきたいものを撮影してください。写真はすべて任意です。",
    skipPhotos: "写真を飛ばす",
    placesLoadFailed:
      "場所を読み込めませんでした。少し待ってからもう一度お試しください。",
    placesRefreshFailed:
      "場所を更新できませんでした。少し待ってからもう一度お試しください。",
    addedSitePrompt:
      "{site} を追加しました。次にその中に温室、ハウス、ベンチを追加するか、このまま進んであとで場所を選んでください。",
    siteWithoutAreasOwner:
      "敷地はありますが、中に温室、ベンチ、花壇がまだありません。今追加するか、このまま進んであとで場所を選んでください。",
    siteWithoutAreasStaff:
      "栽培場所がまだありません。オーナーに追加を頼むか、このまま進んであとで場所を選んでください。",
    noPlacesOwner:
      "場所がまだありません。今追加するか、このまま進んであとで選んでください。",
    noPlacesStaff:
      "場所がまだありません。オーナーに追加を頼むか、このまま進んであとで選んでください。",
    addPlaceNow: "場所を今追加",
    placeLabel: "場所",
    findPlaceLabel: "場所を探す",
    findPlacePlaceholder: "温室、ベンチ、花壇など…",
    noMatchingPlaces: "一致する場所がありません。",
    placesOrderHint: "最近使った場所から順に表示しています。",
    backToCheck: "確認へ戻る",
    checkIntro:
      "始める前に確認してください。ラベルに印刷され、ロットの記録に残ります。",
    summary: {
      plant: "植物",
      howMany: "数量",
      seedSown: "播種した種子",
      startDate: "開始日",
      notKnownToday: "不明（今日登録）",
      notChosenYet: "まだ選んでいません",
      stage: "段階",
      purpose: "用途",
      supplier: "仕入先",
      invoice: "請求書",
      lotOrReference: "ロット番号または参照番号",
      sowBy: "播種期限",
      takenFrom: "採った親株",
      motherPlantFallback: "親株",
      seedCost: "種子の費用",
      onePlantCost: "植物の費用",
      manyPlantsCost: "植物の費用",
      costNothing: "なし",
      costInvalidValue: "「{value}」（金額ではありません）",
      costNotAdded: "まだ入力していません",
      originCountry: "原産国",
      photos: "写真",
      photosNone: "なし",
      place: "場所",
      changeSr: "{field}を変更",
    },
    whereFromIncompleteError:
      "「入手元は？」がまだ終わっていません。購入した植物には仕入先が、すべてのロットには原産国が必要です。",
    costInvalidError:
      "「入手元は？」の費用がポンドとペンスの金額ではありません。2.99 のような金額に直すか、空欄にしてください。",
    startBlocked: {
      plant: "先に植物を選んでください。",
      cost: "ロットを始める前に、費用を直すか消してください。",
      passport:
        "上の植物パスポートの内容を入力するか、パスポートを外してあとで追加してください。",
    },
    startBatchButton: "ロットを始める",
    plantErrors: {
      archived:
        "その植物は一覧から外されています。オーナーに復元を頼んでください。",
      addSpeciesFailed:
        "その植物を追加できませんでした。もう一度お試しください。",
      alreadyOnList: "その植物はすでに一覧にあります。戻って検索してください。",
      checkName: "名前を確認してください。",
    },
    photoErrors: {
      signedOut:
        "サインアウトされました。この写真を保存し直すには、もう一度サインインしてください。",
      offline:
        "写真を保存できませんでした。Hortiplanner を開いたまま、電波がつながったらもう一度お試しください。",
    },
    doneCounted: "{plant} {quantity} を始めました。ラベル：{code}",
    doneCountedPhotosFailed: {
      other:
        "{plant} {quantity} を始めました。ラベル：{code}。写真{count}枚がまだ保存されていません。",
    },
    doneFromSowing: "{plant} を {sowing} から始めました。ラベル：{code}",
    doneFromSowingPhotosFailed: {
      other:
        "{plant} を {sowing} から始めました。ラベル：{code}。写真{count}枚がまだ保存されていません。",
    },
    doneFromSeed: "{plant} を種子から始めました。ラベル：{code}",
    doneFromSeedPhotosFailed: {
      other:
        "{plant} を種子から始めました。ラベル：{code}。写真{count}枚がまだ保存されていません。",
    },
  },
  transfer: {
    potOnTitle: "鉢上げ",
    prickOutTitle: "仮植え",
    allTakenPotOn: "鉢上げした株数の合計",
    allTakenPrickOut: "仮植えした株数の合計",
    howManyPotOn: "何株を鉢上げしましたか？",
    howManyPrickOut: "何株を仮植えしましたか？",
    howManyIntoThese: "ここに何株入れますか？",
    theRestPreset: "残り（{count}）",
    limitMillion:
      "一度に動かせるのは1,000,000株までです。数を確認してください。",
    tooManyOverLimit:
      "ここにある{available}株より{over}株多くなっています。どれかのトレイサイズの株数を減らしてください。",
    everyPlantHasTray:
      "すべての株にトレイが決まっています。先に別のサイズから減らしてください。",
    loadingPotSizes: "鉢サイズを読み込んでいます。",
    potSizesUnavailable:
      "鉢サイズを読み込めませんでした。接続を確認して、もう一度お試しください。",
    potSizesRefreshFailed:
      "鉢サイズを更新できませんでした。少し待ってからもう一度お試しください。",
    potSizesFromDevice:
      "鉢サイズを更新できなかったため、この端末に最後に保存された鉢サイズを表示しています。",
    placesFailed:
      "場所を読み込めませんでした。トレイを今の場所のままにするか、もう一度お試しください。",
    placesFromDevice:
      "場所を更新できなかったため、この端末に最後に保存された場所を表示しています。",
    goingIntoLabel: "植える容器",
    newPotSizeLabel: "新しい鉢サイズ",
    noPotSizesStaff:
      "鉢サイズがまだありません。オーナーに追加を頼んでください。",
    placeLabel: "場所",
    keepCurrentPlace: "今の場所のまま（{place}）",
    sameAsCurrentTray: "今のトレイと同じ",
    noPotSizeCostWarning:
      "鉢サイズが選ばれていないため、この鉢はロットの原価に含まれません。",
    roughCountIntro:
      "ここにはおよそ{count}株ありました。移した株を数えてください。",
    uncountedIntro: "移しながら株数を数えてください。",
    traySizesAria: "トレイサイズ",
    traySizeHeading: "トレイサイズ{number}",
    changeTraySizeAria: "トレイサイズ{number}を変更",
    removeTraySizeAria: "トレイサイズ{number}を外す",
    finishTraySize: "このトレイサイズを完了",
    addAnotherTraySize: "別のトレイサイズを追加",
    maxTraySizesNote: "一度に使えるトレイサイズは6種類までです。",
    plantsCount: {
      other: "{count}株",
    },
    checkCountsBeforeContinue:
      "続ける前に、サイズごとの株数を確認してください。",
    allSizesTooMany: "{quantity}、トレイサイズ{sizes}種類、{over}株多すぎます",
    allSizesNoneLeft: "{quantity}、トレイサイズ{sizes}種類、ここには残りません",
    allSizesLeaving:
      "{quantity}、トレイサイズ{sizes}種類、ここに{left}株残ります",
    allSizesPlain: "{quantity}、トレイサイズ{sizes}種類",
    newLabelsNote: {
      other: "トレイサイズごとに1枚、合計{count}枚の新しいラベルができます。",
    },
    chooseTrayHint:
      "播種トレイやセルトレイを使う場合は、「植える容器」で「トレイ」を選んでください。",
    anyLeftQuestion: "トレイに残りはありますか？",
    noneLeft: "残りなし",
    leaveUncounted: "数えないままにする",
    roughlyHowMany: "およその数",
    missingLeftAnswer:
      "トレイに残っているものをこの中から選び、もう一度「完了」を押してください。",
    roughlyHowManyLeft: "およそ何株残っていますか？",
    nothingRecordedUntilDone: "「完了」を押すまで何も記録されません。",
    sameSizeAsLast: "前回のトレイと同じサイズです。",
    staysInPlace: "この植物は同じ場所に置いたままです。",
    changeTraysAria: "トレイのサイズや枚数を変更",
    changePlaceAria: "この植物の置き場所を変更",
    madeTrayWords: {
      other: "{count}株、{trays}",
    },
    queuedPotOn: "{plant} を{count}株鉢上げしました",
    queuedPrickOut: "{plant} を{count}株仮植えしました",
    remainingCounted: {
      other: " {code} にまだ{count}株あります。",
    },
    remainingRough: {
      other: " {code} にまだ約{count}株あります。",
    },
    remainingSome: " {code} にまだ一部残っています。",
    donePotOnMultiStored:
      "{plant} を{count}株、{sizes}種類のトレイサイズに鉢上げしました。{remaining}{countedNote}",
    donePrickOutMultiStored:
      "{plant} を{count}株、{sizes}種類のトレイサイズに仮植えしました。{remaining}{countedNote}",
    donePotOnSingleStored:
      "{plant} を{count}株鉢上げしました。{remaining}新しいラベル：{label}。{countedNote}",
    donePrickOutSingleStored:
      "{plant} を{count}株仮植えしました。{remaining}新しいラベル：{label}。{countedNote}",
    donePotOnMultiQueued:
      "{plant} を{count}株、{sizes}種類のトレイサイズに鉢上げしました。{remaining}新しいラベルはそれぞれ、送信が終わると使えます。",
    donePrickOutMultiQueued:
      "{plant} を{count}株、{sizes}種類のトレイサイズに仮植えしました。{remaining}新しいラベルはそれぞれ、送信が終わると使えます。",
    donePotOnSingleQueued:
      "{plant} を{count}株鉢上げしました。{remaining}新しいラベルは、送信が終わると使えます。",
    donePrickOutSingleQueued:
      "{plant} を{count}株仮植えしました。{remaining}新しいラベルは、送信が終わると使えます。",
  },
  workDays: {
    datedSuffix: "、日付：{day}",
    newLabelPrefix: "新しいラベル：",
    itsNewLabelPrefix: "新しいラベルは、",
    theNewLabelsPrefix: "新しいラベルはそれぞれ",
  },
} as const;
