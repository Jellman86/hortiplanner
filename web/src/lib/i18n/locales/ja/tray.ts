export const tray = {
  stages: {
    Sown: "播種",
    Cuttings: "挿し木",
    BoughtIn: "仕入れ苗",
    Germinated: "発芽",
    PrickedOut: "仮植え",
    PottedOn: "鉢上げ",
    Ready: "販売可",
    notRecorded: "未記録",
  },
  timeAtStage: {
    today: "今日",
    days: {
      other: "{count}日",
    },
  },
  chipTrays: {
    other: "{count}トレイ",
  },
  purpose: {
    ForSale: {
      label: "販売用",
      shortLabel: "販売用",
      hint: "直接販売または売上請求書で売るために育てる苗圃の植物です。",
    },
    DisplayOrSeedSaving: {
      label: "展示・採種用",
      shortLabel: "展示・採種用",
      hint: "展示や採種のために苗圃に残します。植物衛生点検の対象ですが、販売可にしたり販売したりすることはありません。",
    },
    PersonalUse: {
      label: "個人利用",
      shortLabel: "個人利用",
      hint: "私的な庭や家庭用の作物です。販売・原価・業務向け法令一覧から除外されます。",
    },
  },
  containerKinds: {
    Tray: "トレイ",
    PotGroup: "鉢グループ",
    BenchLot: "ベンチに直置きの鉢",
    GardenBed: "花壇・露地床",
  },
  containerKindsPlural: {
    Tray: "トレイ",
    PotGroup: "鉢グループ",
    BenchLot: "ベンチに直置きの鉢",
    GardenBed: "花壇・露地床",
  },
  sowing: {
    choices: {
      Counted: "数えた",
      About: "おおよそ…",
      Grams: "重さで",
      Packet: "種袋単位",
      Unknown: "不明",
    },
    packetShares: {
      Whole: "1袋すべて",
      Half: "半分",
      Part: "一部",
    },
    aboutSeeds: {
      other: "約{count}粒",
    },
    grams: "{amount} g",
    wholePacket: "1袋すべて",
    wholePackets: {
      other: "{count}袋まるごと",
    },
    halfPacket: "半袋",
    partPacket: "袋の一部",
    notKnown: "不明",
    notKnownCap: "不明",
    amountNotKnown: "数量不明",
    aboutSeedsOf: {
      other: "約{count}粒の",
    },
    gramsOf: "{amount} gの",
    aPacketOf: "1袋の",
    packetsOf: {
      other: "{count}袋の",
    },
    halfPacketOf: "半袋の",
    partPacketOf: "一部袋の",
    someOf: "少量の",
    aboutLine: "約{count}",
  },
  layout: {
    inLayout: "{layout}に収容",
    inLayoutCells: "{layout}セルに収容",
    inLayoutLower: "{layout}に収容",
    inLayoutCellsLower: "{layout}セルに収容",
    halfSeedTray: "播種トレイ半分",
    halfSeedTrayLower: "播種トレイ半分",
    halfModuleTray: "{cells}穴セルトレイ 半分",
    halfModuleTrayLower: "{cells}穴セルトレイ半分",
    seedTrays: {
      other: "播種トレイ{amount}枚",
    },
    moduleTrays: {
      other: "{cells}穴セルトレイ{amount}枚",
    },
    cellsUsedIn: {
      other: "{trays}のうち{count}セル使用",
    },
    halfATray: "トレイ半分",
    traysCount: {
      other: "トレイ {amount}枚",
    },
    cellsUsedOutOf: {
      other: "{trays}の{capacity}セル中 {count}セルを使用します。",
    },
    plantsWontFit:
      "{plants}株は{cells}穴の{trays}に収まりません。トレイを増やすか株数を確認してください。",
  },
  lossReasons: {
    FailedToGerminate: "不発芽",
    DampingOff: "立ち枯れ病",
    Pest: "害虫",
    Disease: "病気",
    Frost: "霜害",
    Other: "その他",
  },
  outcomes: {
    signedOut: "サインアウトされました。もう一度サインインしてください。",
    belowZero:
      "ここにはそれほど残っていません。数字を確認するか、在庫を数え直してください。",
    belowZeroBeforeCount:
      "後の数の確認より前のその時点では、トレイにそれだけの植物はありませんでした。日付と数を確認するか、トレイの履歴を開いて以前の作業と数を確認してください。",
    belowZeroBeforeCountCorrect:
      "後の数の確認より前にトレイの植物がゼロ未満になるため、変更を保存できません。トレイの履歴を開いて、以前の作業と数を確認してください。",
    notInContainer:
      "その植物はこのトレイに入っていません。ラベルからやり直してください。",
    idInUse: "別の記録処理と重なってしまいました。もう一度記録してください。",
    soldByInvoice:
      "販売はここでは元に戻せません。「売上請求書」でクレジットノートを発行して取り消してください。",
    beforeStart:
      "その日付はこのトレイの開始日より前です。それ以降の日付を選んでください。",
    seedOnly:
      "種子庫や種子ボックスにトレイを置くことになります。先に温室・ベンチ・露地床へ移動してください。",
    onSite:
      "トレイを拠点直下に置くことはできません。先に温室・ベンチ・露地床へ移動してください。",
    notCountedSold:
      "このトレイはまだ数えられていません。販売を記録する前に数えてください。",
    notCounted:
      "このトレイはまだ数えられていません。もう一度開き、取り出した数と残数を入力してください。",
    nowCountedTransfer:
      "その後に誰かがこのトレイを数えました。もう一度開いて計数後の合計から移植してください。",
    nowCounted:
      "その後に誰かがこのトレイを数えました。もう一度開いて失われた株数を入力してください。",
    noLongerSown:
      "このトレイはすでに「播種済み」段階ではありません。トレイを開いて最新の記録を確認してください。",
    answered:
      "すでに誰かがこのロットの原価を入力済みのため、保存されませんでした。誤りがあればオーナーが修正できます。",
    suppliesUsed:
      "ロット開始を取り消す前に、「生産」画面でこのロットの使用資材を取り消してください。",
    countedSince:
      "その後に植物を数えているため、まだ元に戻せません。移した先のトレイを開き、履歴でその数の記録を元に戻してから、これを元に戻してください。",
    examinedForPassport:
      "その点検は植物パスポートに紐づいているため、取り消せません。",
    seedStockUnavailable:
      "その種袋は、すでに使い切ったか廃棄されています。別の種袋を選ぶか、種子庫を確認してください。",
    exceedsRemainingSeed:
      "この播種に対して種子ロットの残量が不足しています。残量を確認するか、量未計測で記録してください。",
    plantHealthHold:
      "これらの植物は植物検疫保留中です。隔離を保ち、移動・販売・防除の前に APHA へ連絡してください。",
    notForSaleSold:
      "展示用・自家採種用・個人利用のロットは販売できません。販売する場合は先にロット用途を変更してください。",
    notForSaleReady:
      "展示用・自家採種用・個人利用のロットは販売可にできません。",
    alreadyCorrected: "すでに修正されています。",
    storageFailed:
      "この端末に作業を保存できませんでした。この画面を開いたまま、通信がある状態で再試行してください。",
    storageUncertain:
      "端末の空き容量がなく、応答を受け取れませんでした。この作業はすでに保存されている可能性があります。「作業を記録」の「最近の記録」かトレイの履歴を確認するか、もう一度お試しください。",
    serverError: "保存中に問題が起きました。もう一度お試しください。",
    rejected:
      "受け付けられませんでした。内容を確認してもう一度お試しください。",
    undoDepends: "この後の作業が依存しているため取り消せません。",
    undoDependsFirst:
      "後の作業がこれに基づいているため、元に戻せません。先に後の作業を元に戻してください。",
    undoBelowZeroBeforeCount:
      "後の数の確認より前にトレイの植物がゼロ未満になるため、元に戻せません。トレイの履歴を開いて、以前の作業と数を確認してください。",
    undoCountedHereFirst:
      "その後に植物を数えているため、まだ元に戻せません。先に数の記録を元に戻してから、これを元に戻してください。",
    countedSinceNote:
      " その後トレイが数えられたため、株数は計数後のまま維持されます。",
  },
  hardiness: {
    H1a: "H1a、15°Cより上で管理",
    H1b: "H1b、10°Cより上で管理",
    H1c: "H1c、5°Cより上で管理",
    H2: "H2、1°Cまで耐える",
    H3: "H3、-5°Cまで耐える",
    H4: "H4、-10°Cまで耐える",
    H5: "H5、-15°Cまで耐える",
    H6: "H6、-20°Cまで耐える",
    H7: "H7、-20°C未満でも耐える",
  },
  recent: {
    alreadyGrowingSeed:
      "栽培中の{plant}を{quantity}登録（種から、開始日不明）{where}{inTrays}",
    alreadyGrowingBoughtIn:
      "栽培中の{plant}を{quantity}登録（購入苗、開始日不明）{where}{inTrays}",
    alreadyGrowingCuttings:
      "栽培中の{plant}を{quantity}登録（挿し木から、開始日不明）{where}{inTrays}",
    alreadyGrowingOther:
      "栽培中の{plant}を{quantity}登録（開始日不明）{where}{inTrays}",
    sowedUncounted: "{plant}を播種{where}{inTrays}",
    sowedCounted: "{plant}を{quantity}播種{where}{inTrays}",
    received: "{plant}を{quantity}受入{where}{inTrays}",
    cuttings: "{plant}を{quantity}本挿し木{where}{inTrays}",
    lostAll: "{plant}を全数廃棄（{reason}）",
    lostSome: "{plant}を一部廃棄（{reason}）",
    lostCount: "{plant}を{quantity}株損失（{reason}）",
    moved: "{code}を移動{where}",
    pottedOn: "{plant}を{quantity}株鉢上げ{inTrays}",
    prickedOut: "{plant}を{quantity}株仮植え{inTrays}",
    counted: "{code}を計数",
    germinated: "{code} が発芽しました",
    ready: "{code} を販売可にしました",
    treated: "{code} を {product} で処理しました",
    examinedHold: "{code}を植物検疫保留に設定",
    examinedAphaReported: "{code} の APHA への報告を記録しました",
    examinedReleased: "{code}の植物検疫保留を解除",
    examinedReleasedMistake:
      "誤って記録した {code} の植物検疫保留を終了しました",
    examinedMinor: "{code}に軽微な植物衛生上の問題を記録",
    examinedPassport: "{code}を植物パスポート用に点検",
    examined: "{code}を点検",
    note: "{code}にメモ",
    soldTray: "{code}から{plant}を{quantity}株販売",
    soldInvoice: "{plant}を{quantity}株請求書販売",
    creditReturnWithNumber: "請求書 {number} 取消により{what}を在庫戻し",
    creditReturnGeneric: "請求書取消により{what}を在庫戻し",
    group: {
      treatedWith: {
        other: "{count}トレイを {product} で処理しました",
      },
      treated: {
        other: "{count}トレイを処理しました",
      },
      movedTo: {
        other: "{count}トレイを {place} へ移動しました",
      },
      moved: {
        other: "{count}トレイを移動しました",
      },
      ready: {
        other: "{count}トレイを販売可にしました",
      },
      germinated: {
        other: "{count}トレイの発芽を記録しました",
      },
      note: {
        other: "{count}トレイにメモを追加しました",
      },
      lostAll: {
        other: "{count}トレイの植物をすべて枯死として記録しました",
      },
      other: {
        other: "{count}件の操作",
      },
    },
  },
  actions: {
    lost: "損失",
    move: "移動",
    potOn: "鉢上げ",
    prickOut: "仮植え",
    count: "数える",
    treat: "防除・施肥",
    note: "メモ",
    passports: "植物パスポート",
    plantHealth: "植物衛生点検",
    germinated: "発芽",
    ready: "販売可",
    sold: "販売",
  },
  when: {
    today: "今日",
    yesterday: "昨日",
    daysAgo: {
      other: "{count}日前",
    },
  },
  history: {
    alreadyGrowingSeed:
      "栽培中の植物を登録（種から）：{quantity}（開始日不明）",
    alreadyGrowingBoughtIn:
      "栽培中の植物を登録（購入苗）：{quantity}（開始日不明）",
    alreadyGrowingCuttings:
      "栽培中の植物を登録（挿し木から）：{quantity}（開始日不明）",
    alreadyGrowingOther: "栽培中の植物を登録：{quantity}（開始日不明）",
    sownMeasure: "播種：{measure}",
    sownBare: "播種",
    sownCount: "播種：{quantity}",
    arrived: "受入：{quantity}",
    cuttingsTaken: "挿し木：{quantity}",
    germinated: "発芽",
    prickedOutUncounted: "仮植え：{quantity}（残数未計数）",
    prickedOutHere: "ここへ仮植え：{quantity}{into}",
    prickedOut: "仮植え：{quantity}",
    pottedOnUncounted: "鉢上げ：{quantity}（残数未計数）",
    pottedOnHere: "ここへ鉢上げ：{quantity}{into}",
    pottedOn: "鉢上げ：{quantity}",
    intoPot: "（{pot}）",
    movedTo: "{place} へ移動済み",
    movedToWithInstruction: "{place} へ移動（APHA の指示：{instruction}）",
    anotherPlace: "別の場所",
    lostAll: "全数",
    lostSome: "一部",
    lostWithReason: "{how}損失（{reason}）",
    lostBare: "{how}損失",
    treatedWith: "{product}で処理",
    treatedWithInstruction: "{product} で処理（APHA の指示：{instruction}）",
    aProduct: "資材・薬剤",
    countedNoValue: "計数{change}",
    roughCount: "概算計数：約{counted}{change}",
    countedExact: "計数：{counted}{change}",
    asExpected: "（想定どおり）",
    note: "メモ：{text}",
    markedReady: "販売可に設定",
    soldFromTray: "このトレイから{quantity}株販売",
    soldOnInvoice: "請求書で{quantity}株販売",
    holdRecorded: "植物検疫保留を記録。{findings}",
    holdRecordedBare: "植物検疫保留を記録。",
    reportedToApha: "APHA に報告しました。{findings}",
    reportedToAphaBare: "APHA に報告しました。",
    holdEndedMistake: "誤って記録した植物検疫保留を終了しました。{findings}",
    holdEndedMistakeBare: "誤って記録した植物検疫保留を終了しました。",
    holdReleased: "植物検疫保留を解除。{findings}",
    holdReleasedBare: "植物検疫保留を解除。",
    examinedPassport: "植物パスポート点検：{findings}",
    noPestsSeen: "病害虫なし",
    examinedWithFindings: "点検結果：{findings}",
    examinedBare: "点検済み",
  },
  presets: {
    half: "半分（{count}）",
    all: "すべて（{count}）",
  },
  view: {
    checkFailedGeneric:
      "このトレイを確認できませんでした。少し待ってからもう一度お試しください。",
    checkFailed:
      "{label} を確認できませんでした。少し待ってからもう一度お試しください。",
    opening: "{label} を開いています…",
    trayCrumb: "トレイ {code}",
    previousPlant: "前の植物",
    tabOverview: "概要",
    tabPlant: "この植物について",
    tabPlantShort: "植物",
    tabEdit: "ロット編集",
    tabCosting: "原価と売上",
    tabCostsShort: "原価",
    tabAddCost: "原価はいくら？",
    tabHistory: "履歴",
    tabHistoryCount: "履歴（{count}）",
    backToPlant: "植物へ戻る",
    backToTray: "トレイへ戻る",
    forTime: "{time}",
    chooseBatchAria: "このトレイ内のロットを選択",
    traySectionsAria: "トレイの表示切替",
    whatsHappened: "これまでの記録",
    historyLoadFailed:
      "このトレイの履歴を読み込めませんでした。少し待ってからもう一度お試しください。",
    recentActivityLoadFailed:
      "このトレイの最近の記録を読み込めませんでした。少し待ってからもう一度お試しください。",
    undoneTag: "取消済",
    offlineNotice:
      "通信がないため、この端末が最後に受信した状態のトレイを表示しています。",
    fromDeviceServer:
      "このトレイを読み込めなかったため、この端末に最後に保存された内容を表示しています。",
    waitingNotice: {
      other:
        "このトレイの記録が{count}件まだ送信待ちのため、ここの数には含まれていない可能性があります。",
    },
    failedNotice: {
      other:
        "このトレイの記録が{count}件確認できませんでした。「作業を記録」で確認してください。ここの数には含まれていない可能性があります。",
    },
    holdNotice:
      "これらの植物は植物検疫保留中です。隔離を保ち、移動・販売・防除の前に APHA へ連絡してください。",
    holdBannerOrigin:
      "{code} に問題の疑いがあるため保留中です。これらの植物は隔離し、APHA の指示なしに移動、販売、防除・施肥をしないでください。",
    holdBanner:
      "これらの植物は植物検疫保留中です。移動、販売、防除・施肥をする前に、隔離したまま「植物衛生」の手順に従ってください。",
    openPlantHealth: "植物衛生を開く",
    healthLoadFailed:
      "植物検疫保留を確認できませんでした。作業の記録はできます。または、もう一度お試しください。",
    missingPassportBanner:
      "このトレイの購入苗には、仕入先の植物パスポートがまだ記録されていません。",
    openPlantPassports: "植物パスポートを開く",
    aboutQuantity: "約{count}",
    batchCode: "ロット {code}",
    originallySown: "当初の播種量：{measure}",
    emptyTray: "このトレイは空です。",
    recordingFor: "{day}の作業として記録中",
    whenDoneLabel: "この作業はいつ行いましたか？",
    recordingForHint:
      "このトレイでの記録は今後30分間、または今日に戻すまでその日付で登録されます。",
    likelyNextStep: "次の主な作業",
    hideMoreActions: "その他の作業を隠す",
    moreActionsCount: "その他の作業（{count}）",
    growAndMove: "育成・移動",
    careAndRecords: "管理・記録",
    traceBatch: "このロットを追跡",
    printLabel: "ラベルを印刷",
    costMissingPlants: "このロットの苗原価はまだ誰も入力していません。",
    costMissingSeed: "このロットの種子原価はまだ誰も入力していません。",
    addWhatItCost: "原価を入力",
    recentActivity: "最近の動き",
    seeAllCount: "すべて見る（{count}）",
    siteScanError:
      "{name} は拠点全体です。その中にあるベンチや露地床をスキャンしてください。",
    alreadyOnPlace: "{code} はすでに {place} にあります。",
    notFound: "ラベル {label} のトレイや鉢は見つかりません。",
    movedToDone: "{code} を {place} へ移動しました",
    germinatedDone: "{code} が発芽しました",
    readyDone: "{code} を販売可にしました",
    undoHistoryConfirm:
      "「{description}」を取り消しますか？履歴には取消済として残ります。",
    undoDescription: "元に戻す：{entry}",
    undoQueued: "元に戻しました。今はこの端末に保存されています。",
  },
  stepper: {
    howMany: "数量",
    invalidRange: "{min}から{max}までの整数を入力してください。",
    typeInstead: "数字を直接入力",
  },
  batchChoice: {
    whichPlants: "どの植物ですか？",
  },
  germinate: {
    title: "発芽",
    prompt:
      "何本発芽しましたか？数えるか概算を入力してください。次に計数するまでトレイの株数として使われます。",
    useGuess:
      "約{estimate}を使う（これまでの播種では1グラムあたり{perGram}本）",
    roughCheckbox: "これは概算なので、仮植え時にあらためて本数を確認する",
    saveNumber: "この本数を保存",
    notSureYet: "まだ分からない",
    doneWithCount: "{code} 発芽：{plant} {count}本",
    doneWithRoughCount: "{code} 発芽：{plant} 約{count}本",
    doneWithoutCount: "{code} が発芽しました",
  },
  lose: {
    title: "損失",
    uncountedPrompt: "まだ誰も数えていません。全数失われましたか、一部ですか？",
    allOfThem: "全数",
    someOfThem: "一部",
    chooseAllOrSome: "全数か一部を選び、理由を選択してください。",
    howMany: "何株枯れましたか？",
    howManyLabel: "枯死した数",
    overMax:
      "ここには{max}しかありません。1から{max}までの数を入力するか、トレイを数えてください。",
    why: "理由を選んでください。選ぶとすぐに記録されます。",
    plantHealthHint:
      "病害虫の様子がいつもと違う場合や、APHA への報告が必要かもしれない場合は、代わりに「植物衛生」に記録してください。植物が保留になり、オーナーに知らせが届きます。",
    openPlantHealthInstead: "代わりに植物衛生を開く",
    doneAll: "{plant}を全数損失として記録しました（{reason}）。{note}",
    doneSome: "{plant}を一部損失として記録しました（{reason}）。{note}",
    doneCount: "{plant}を{count}株損失として記録しました（{reason}）。{note}",
  },
  move: {
    title: "移動",
    confirmInspectorFirst:
      "APHA 検査官の指示について、誰が、いつ、何を指示したかを確認してください。",
    holdLead: "植物検疫保留：",
    holdNotice:
      "{lead}保留中の植物は、隔離場所への移動など、APHA 検査官の指示があるときだけ動かしてください。",
    inspectorOrderedCheckbox:
      "植物衛生の検査官から、これらの植物を移動するよう指示がありました。",
    inspectorNameLabel: "検査官の名前",
    inspectorNamePlaceholder: "例：Jones 検査官",
    inspectorDateLabel: "指示を受けた日",
    inspectorNoteLabel: "指示の内容",
    inspectorNotePlaceholder: "例：隔離区画へ移動",
    scanLabel: "移動先のラベルをスキャン",
    placeCodePlaceholder: "場所コード",
    moveHereButton: "ここへ移動",
    placesLoadFailed:
      "場所を読み込めませんでした。少し待ってからもう一度お試しください。",
    placesFromDevice:
      "場所を更新できなかったため、この端末に最後に保存された場所を表示しています。",
    inspectorPendingHint:
      "これらの植物を移動する前に、上のチェックを入れ、検査官の名前、日付、指示の内容を入力してください。",
    useCamera: "カメラを使う",
    orChoose: "または選択：",
    notAPlace: "場所のラベルではありません。",
    done: "{code} を {place} へ移動しました",
  },
  moveMany: {
    heading: "トレイを移動",
    placesLoadFailed:
      "場所を読み込めませんでした。少し待ってからもう一度お試しください。",
    loadingPlaces: "場所を読み込んでいます…",
    noPlacesOwner:
      "トレイを置く場所がまだありません。先に「場所」で温室、ベンチ、花壇などを追加してから、移動に戻ってください。",
    noPlacesStaff:
      "トレイを置く場所がまだありません。先に「場所」で温室、ベンチ、花壇などを追加するよう、オーナーに頼んでください。",
    fromDeviceNotice:
      "Hortiplanner に接続できないため、この端末に保存された場所を表示しています。",
    goingTo: "移動先",
    choosePlaceholder: "選択するか、場所のラベルをスキャン…",
    scanEachTray: "{place} へ移すトレイを順番にスキャン",
    scanPlaceOrTray: "場所かトレイのラベルをスキャン",
    trayOrPlacePlaceholder: "トレイまたは場所のコード",
    scanLabel: "ラベルをスキャン",
    moveIt: "移動する",
    choosePlaceFirst: "先に移動先を選ぶかスキャンしてください。",
    couldntCheck:
      "{label} を確認できませんでした。少し待ってからもう一度お試しください。",
    noTrayLabel:
      "{code} のラベルのトレイが見つかりません。コードはラベルにあり、C000015 のような形です。",
    alreadyAt: "{code} はすでに {place} にあります。",
    movedToSummary: {
      other: "{count}トレイを {place} へ移動しました",
    },
    movedSummary: {
      other: "{count}トレイを移動しました",
    },
    movedCountToSentence: {
      other: "{count}トレイを {place} へ移動しました。",
    },
    movedCountSentence: {
      other: "{count}トレイを移動しました。",
    },
    queuedItem: "{place} へ移動予定 · いったん端末に保存",
    movedItem: "{place} へ移動済み",
    undoDescription: "{code} の {place} への移動を元に戻しています",
    undidMove: "{code} の {place} への移動を取り消しました。",
    finishedMoving: "移動を終了",
  },
  count: {
    title: "数える",
    uncountedMeasured:
      "{measure}が播かれ、まだ発芽数が数えられていません。今何株ありますか？",
    uncountedUnknown: "まだ数えられていません。今何株ありますか？",
    howMany: "何株ありますか？",
    enterHowManyHint:
      "株数を入力してください。1本も出ていない場合は「損失」の「全数」を使ってください。",
    done: "{plant} を {count}株と計数しました",
  },
  note: {
    title: "メモ",
    fieldLabel: "メモ",
    privacyHint:
      "メモは永続保存されます。個人の氏名や連絡先は書かないでください。",
    done: "{code} にメモを追加しました",
  },
  treat: {
    title: "防除・施肥",
    onlyBeforeHoldError:
      "ここに記録できるのは、植物検疫保留が始まる前の処理だけです。",
    onlyBeforeHoldStatus:
      "ここに保存できるのは、植物検疫保留が始まる前の処理だけです。",
    confirmInspectorError:
      "APHA 検査官の指示を確認するか、日付を変えて保留前の処理を記録してください。",
    staffHoldNotice:
      "{lead}ここに追加できるのは、保留が始まる前の処理だけです。APHA 検査官が指示した処理は、オーナーに記録を頼んでください。",
    whenAppliedLabel: "この処理はいつ行いましたか？",
    heldOnStartDay:
      "このトレイは始めた日に植物検疫保留になったため、それより前の処理は記録できません。",
    datedBeforeHoldOk:
      "この処理は植物検疫保留が始まる前の日付なので、通常どおり記録できます。",
    ownerHoldNotice:
      "{lead}保留中の植物は、APHA 検査官の指示があるときだけ処理してください。保留前の処理を書き込むには、下の日付を変えてください。",
    inspectorOrderedCheckbox:
      "植物衛生の検査官から、この処理をするよう指示がありました。",
    inspectorNotePlaceholder: "例：APHA の通知による散布",
    inspectorPendingHint:
      "この処理を保存する前に、上のチェックを入れ、検査官の名前、日付、指示の内容を入力してください。",
    productLabel: "薬剤・資材名",
    productsUsedAria: "以前使用した薬剤・資材",
    mappNumberLabel: "MAPP番号（任意）",
    mappNumberPlaceholder: "例：MAPP 19999",
    doseLabel: "使用量・希釈倍率",
    dosesUsedAria: "以前使用した量",
    areaLabel: "処理面積",
    plantsRecordedAutomatically: "このトレイの植物は自動で記録されます。",
    areasUsedAria: "以前入力した面積",
    done: "{code} を {product} で処理しました",
  },
  sell: {
    title: "販売",
    noneForSale: "この容器内に販売用のロットはありません。",
    notCountedPrompt:
      "このトレイはまだ数えられていません。販売を記録する前に数えてください。",
    countThisTray: "このトレイを数える",
    howManySold: "このトレイから何株売れましたか？",
    priceEachLabel: "1株あたり価格（£）",
    priceProblem: "価格はポンドとペンス（例：4.50）で入力してください。",
    noPotSizeHelp:
      "このトレイには鉢サイズがないため、植物一覧の価格を自動入力できません。1株の販売価格を入力するか、不明なら空欄にしてください。",
    offlinePriceHelp:
      "植物の一覧を読み込めませんでした。それぞれの販売額を入力するか、わからない場合は空欄のままにしてください。",
    noListedPriceHelp:
      "この鉢サイズの価格が植物一覧に設定されていません。1株の販売価格を入力するか、不明なら空欄にしてください。",
    listedPriceHelp:
      "{potSize} の一覧価格です。別価格で売れた場合は変更してください。",
    whoBoughtLegend: "買った人",
    buyerGarden: "自宅の庭用に直接買う人",
    buyerBusiness: "事業者、またはネット、電話、郵便での注文",
    businessPassportNote:
      "造園業者、庭師、店舗、自治体、慈善団体に販売する植物と、インターネット、電話、郵便で注文を受けた植物は、自分で届ける場合でも、出す前に英国の植物パスポートが必要です。",
    ownerMoneyNote:
      "トレイから株数が引かれます。1日のレジ売上合計は別途「会計」から入力してください。",
    continueToPassportButton: "植物パスポートへ進む",
    recordSaleButton: "販売を記録",
    waitingDescription: "{code} から {what} を販売",
    done: "{what} の販売を記録しました。{note}",
  },
  plantHealth: {
    title: "植物衛生点検",
    theOwner: "オーナー",
    callSheetTray: "トレイ：{tray}",
    callSheetPlants: "植物：{plants}",
    callSheetEmpty: "空",
    callSheetFindings: "見つかったこと：{findings}",
    callSheetRelated: "関連して保留中のトレイ：{trays}",
    callSheetOnward: "すでに送った先：{recipients}",
    callSheetRecipientItem: "{recipient}({day}、{quantity}、{reference})",
    aphaWhoRequired: "APHA に連絡した人を入力してください。",
    aphaSaved: "APHA への報告を保存しました。保留は解除されるまで続きます。",
    aphaAlreadySaved:
      "この報告は、最後の変更を含まない内容ですでに保存されています。変更を加えるには、続報を記録してください。",
    aphaHoldChanged:
      "このトレイの保留が変わりました。APHA への電話を記録する前に、戻ってトレイを確認してください。",
    aphaSaveFailed:
      "APHA への報告を保存できませんでした。日付と電話した人を確認してください。",
    mistakeFindingsRequired: "この保留が誤って記録された理由を書いてください。",
    holdStepsHeading: "植物検疫保留の手順",
    heldBecauseOrigin:
      "{code} に記録された問題の疑いにより、このトレイは保留中です。",
    openTrayButton: "{code} を開く",
    step1Heading: "1. 植物を離しておく",
    step1Body:
      "植物を隔離してください。APHA 検査官の指示がない限り、移動、販売、鉢上げ、防除・施肥をしないでください。",
    whatWasSeenLabel: "見つかったこと：",
    relatedTraysHeading: "一緒に保留中のトレイ（{count}）：",
    holdStartedHere: " （保留はここから開始）",
    alreadySentHeading: "これらのロットからすでにお客様へ送ったもの：",
    onwardRecipientLine: {
      other: "{day} · {recipient} · {count}株（{reference}）",
    },
    billedTo: "請求先は{name}です。",
    step2Heading: "2. {owner}に知らせる",
    step2OwnerBody:
      "これらのトレイが保留中で、移動、鉢上げ、防除・施肥、販売をしてはいけないことを、苗圃の全員に伝えてください。",
    step2StaffBody:
      "植物を確認し、APHA に電話して検査官の指示に従えるよう、すぐに{owner}に知らせてください。",
    step3Heading: "3. APHA に報告する",
    step3Body:
      "届出が必要な病害虫（法律で報告が義務付けられたもの）が疑われる場合は、すぐに APHA の植物衛生部門 {phone}（イングランドとウェールズ）に電話してください。",
    aphaGuidanceShort: "APHAへの報告の案内",
    callNotesCopied: "電話用のメモをコピーしました",
    copyCallNotes: "電話用のメモをコピー",
    printButton: "印刷",
    aphaReportedLead: "APHAに報告済み",
    aphaReported: "{lead}: {day}、{by}",
    aphaReportedWithRef: "{lead}：{day}、{by}。参照番号：{reference}",
    noAphaReportYet:
      "この保留について、APHA への電話はまだ記録されていません。",
    recordAnotherAphaUpdate: "APHA からの新しい連絡を記録",
    recordAphaContacted: "APHA に連絡したことを記録",
    aphaFormHeading: "APHA への報告を記録",
    aphaWhoLabel: "APHA に連絡した人",
    aphaWhoPlaceholder: "例：Sam Fielding",
    aphaDateLabel: "報告した日",
    aphaReferenceLabel: "APHA の参照番号（任意）",
    aphaReferencePlaceholder: "案件または電話の番号",
    aphaNotesLabel: "APHA からの返答（任意）",
    saveAphaReportButton: "APHA への報告を保存",
    step4Heading: "4. 検査官の判断",
    step4OwnerOrigin:
      "検査官が保留を解除したら、または保留が誤って記録されたことを示すには、下のフォームを使います。保留中に検査官から移動や防除・施肥の指示があった場合は、このトレイの「移動」か「防除・施肥」を開いてください。",
    step4FromOrigin:
      "この保留を解除できるのはオーナーだけです。{code} から行います。",
    step4Staff:
      "APHA が植物を許可するか誤りを確認した後、この保留を終了できるのは{owner}だけです。",
    whatFoundLegend: "点検結果はいかがでしたか？",
    clearOption: "植物衛生上の問題は見つかりませんでした。",
    minorOption:
      "アブラムシやうどんこ病など、届出不要な軽微な問題がありました。",
    suspectedOption: "届出対象の病害虫が疑われます。",
    releasedOption: "植物検疫官により保留が解除されました。",
    mistakeOption: "この保留は誤って記録されました（誤報）。",
    suspectedGuidance:
      "植物を隔離したままにしてください。APHA の指示なしに移動、販売、防除・施肥をしないでください。見つけたことを、すぐに APHA（0300 1000 313）に報告してください。",
    suspectedNoticeStaff:
      "植物を隔離してください。移動、販売、防除・施肥はしないでください。植物を確認して APHA（0300 1000 313）に報告できるよう、すぐに{owner}に知らせてください。",
    mistakeCaution:
      "トレイの間違いや、明らかな霜・風の傷みなど、保留が誤りだった場合だけ使ってください。書いた理由は植物衛生台帳に永久に残ります。",
    aphaGuidanceLink: "APHA の報告ガイドを開く",
    holdStaysNotice:
      "検疫官が解除し、オーナーが解除を記録するまで保留は継続します。",
    mistakeLabel: "この保留が誤って記録されたのはなぜですか？",
    clearedPrompt: "誰が保留を解除し、何と言いましたか？",
    sawPrompt: "何を確認しましたか？",
    saveHold: "保存して植物を保留にする",
    submitMistake: "誤って記録した保留を終了",
    saveClearance: "解除を保存",
    saveExamination: "点検を保存",
    findingsRequired: "確認内容または解除者・指示内容を記入してください。",
    savedSuspected:
      "検査を保存し、植物を保留にしました。APHA（0300 1000 313）に報告してください。",
    savedSuspectedStaff:
      "点検を保存し、植物を保留にしました。すぐに{owner}に知らせてください。",
    savedMinor: "点検と確認された軽微な問題を保存しました。",
    savedMistake:
      "誤って記録した保留を終了しました。理由は植物衛生台帳に残ります。",
    savedReleased: "許可を保存し、このトレイの保留を解除しました。",
    savedClear: "点検を保存しました。",
    holdChanged:
      "このトレイの保留状態が変わっています。戻って最新の点検を確認してから解除してください。",
    saveFailed:
      "検査を保存できませんでした。メモを確認して、もう一度お試しください。",
    offline:
      "接続がありません。このページを開いたままにして、電波がつながったらもう一度お試しください。",
  },
  passportCard: {
    missing: "未設定",
    botanicalName: "学名",
    traceabilityCode: "追跡コード",
    origin: "原産国",
    legend:
      "A は学名、B は登録番号、C はロットコード、D は植物を栽培した国です。E は空欄のままです。",
  },
  production: {
    heading: "トレイと一括作業",
    treatmentHeading: "防除・施肥を記録",
    loadingTrays: "トレイとまとめ作業を読み込んでいます…",
    loadFailed:
      "栽培中のものを読み込めませんでした。少し待ってからもう一度お試しください。",
    backToProduction: "生産へ戻る",
    backToRecordWork: "作業を記録へ戻る",
    backToPlace: "{place} へ戻る",
    thePlace: "場所",
    startNewBatch: "新規ロットを開始",
    stopChoosing: "選択を終了",
    chooseSeveral: "複数選択",
    chooseAllShown: "表示中の{count}件をすべて選択",
    undoWorkOn: "{code} の作業を元に戻す",
    undidBulkAll: {
      other: "{count}トレイの作業を元に戻しました。",
    },
    someCouldntUndo: "一部は元に戻せませんでした。",
    undoLeftSummary: {
      other: "{reason}まだ{count}トレイ残っています。",
    },
    undidBulkPartial: {
      other: "{count}トレイの作業を元に戻しました。",
    },
    undoBulkButton: {
      other: "{count}トレイを元に戻す",
    },
    placesLoadProblem:
      "場所を読み込めなかったため、選択中の場所のすべてが表示されていない可能性があります。もう一度お試しください。",
    unavailablePlace:
      "その場所は現在使われていないため、すべての場所を表示しています。",
    treatmentHint:
      "トレイやベンチのラベルをスキャンするか、下のベンチを選ぶか、一覧からトレイを選んで、使ったものを入力してください。",
    treatmentScanLabel: "トレイやベンチのラベルをスキャン",
    treatmentScanPlaceholder: "トレイまたは場所コード",
    treatmentScanAdd: "選択に追加",
    treatmentByPlaceHeading: "またはベンチ・場所から選ぶ",
    treatmentPlaceChip: "{place}（{count}）",
    treatmentShowAllPlaces: "全{count}か所を表示",
    treatmentShowFewerPlaces: "表示を減らす",
    treatmentAddedTray: "{code} を追加しました。",
    treatmentTrayAlreadyChosen: "{code} はすでに選ばれています。",
    treatmentTrayNotFound: "ラベル {code} の稼働中トレイはありません。",
    treatmentAddedPlace: {
      other: "{place} の{count}トレイを追加しました。",
    },
    treatmentPlaceAlreadyChosen: {
      other: "{place} の{count}トレイはすべて選ばれています。",
    },
    treatmentPlaceEmpty: "{place} に稼働中のトレイはありません。",
    treatmentPlaceNotFound: "ラベル {code} の場所はありません。",
    choosingHint:
      "トレイをタップまたはクリックして選び、下から一括操作を選択してください。",
    findTrayLabel: "トレイを探す",
    findTrayPlaceholder: "植物名、ラベル、ロット",
    orderTraysLabel: "トレイの並べ替え",
    sortOldest: "段階の長い順",
    sortNewest: "段階の短い順",
    sortPlant: "植物名順",
    sortMost: "株数の多い順",
    traysNoun: "トレイ",
    stageGroupAria: "段階",
    allStages: "すべて",
    findLabel: "絞り込み",
    findPlaceholder: "植物名、ラベル、ロット",
    placeLabel: "場所",
    allPlaces: "すべての場所",
    here: "ここ",
    supplierLabel: "仕入先",
    allSuppliers: "すべての仕入先",
    purposeLabel: "用途",
    allPurposes: "すべての用途",
    emptyNothingGrowing:
      "まだ栽培中のものがありません。新規ロットを開始するとここに表示されます。",
    emptyNoMatch: "該当するものがありません。",
    tableCaption: "栽培中の一覧",
    columns: {
      label: "ラベル",
      plant: "植物",
      plants: "株数",
      stage: "段階",
      purpose: "用途",
      days: "日数",
      place: "場所",
      pot: "鉢",
      supplier: "仕入先",
    },
  },
  photos: {
    kinds: {
      Growing: "植物",
      Packet: "種袋",
      Label: "ラベル",
      Packaging: "包装",
    },
    day: "{day}日目",
    photoFallback: "写真",
    thisBatch: "このロット",
    loadFailed: "このロットの写真を読み込めませんでした。",
    signedOutSave:
      "サインアウトされました。この写真を保存し直すには、もう一度サインインしてください。",
    smallerFile: "もっと小さいJPEG、PNG、WebPの写真を選んでください。",
    saveOfflineKeepOpen:
      "写真を保存できませんでした。Hortiplanner を開いたまま、電波がつながったらもう一度お試しください。",
    saveRetry: "写真を保存できませんでした。もう一度お試しください。",
    readFailed:
      "写真を読み取れませんでした。撮り直すか、JPEG、PNG、WebP の写真を選んでください。",
    discardPhoto: "写真を破棄",
    stripAria: "このロットの写真",
    dialogAria: "写真",
    addLegend: "写真を追加",
    saving: "写真を保存中…",
    saveFailed: "写真を保存できませんでした。",
    saveOffline: "写真を保存できませんでした。通信を確認してください。",
    removeConfirm: "この写真を削除しますか？元に戻せません。",
    removeButton: "この写真を削除",
    removeFailed: "写真を削除できませんでした。",
    removeOffline: "写真を削除できませんでした。通信を確認してください。",
    pending: {
      Growing: "この植物の写真はまだ保存されていません。",
      Packet: "この種袋の写真はまだ保存されていません。",
      Label: "このラベルの写真はまだ保存されていません。",
      Packaging: "この包装の写真はまだ保存されていません。",
    },
  },
} as const;
