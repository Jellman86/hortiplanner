export const home = {
  greeting: "こんにちは、{name}さん",
  screenTitles: {
    home: "作業を記録",
    container: "トレイ",
    start: "新規ロット",
    healthCheck: "植物衛生点検",
    camera: "スキャン",
    settings: "設定",
    production: "トレイと一括作業",
    place: "場所",
    moveMany: "トレイを移動",
    labelSheets: "A4ラベル印刷",
    plants: "植物",
    manage: "管理",
    ask: "Hortiplanner に質問",
    needs: "要確認",
  },
  crumbs: {
    recordWork: "作業を記録",
    production: "生産",
    scan: "スキャン",
    needsALook: "要確認",
    plants: "植物",
    ask: "Hortiplanner に質問",
    settings: "設定",
  },
  topbar: {
    ask: "Hortiplanner に質問",
    recordedWorkRegionAria: "記録された作業",
  },
  banners: {
    backupsStopped:
      "バックアップが停止している可能性があります。解消されるまで苗圃の記録は保護されません。",
    backupsNeverReported:
      "Hortiplanner はまだバックアップからの報告を受け取っていません。苗圃の記録がバックアップされているか確認してください。",
    seeBackups: "バックアップを見る",
    sending: "送信中…",
    sendNow: "今すぐ送信",
    couldntBeSaved: "保存できませんでした：{description}",
    forgetIt: "取り消す",
    othersWaiting: {
      other:
        "{name}さんが記録した{count}件がこの端末で送信待ちです。{name}さんがここでサインインすると送信されます。",
    },
    queueUpdateFailed:
      "この端末で送信待ち作業を更新できませんでした。空き容量を確認してもう一度お試しください。",
    queueKeepOpenFailed:
      "この端末で送信待ち作業を更新できませんでした。Hortiplanner を開いたままもう一度お試しください。",
    noPlaceLabel: "ラベル {code} に該当する場所はありません。",
    againPrefix: "再記録：{description}",
    againWithLabel: "再記録：{description}{dot} ラベル：{code}",
    undonePrefix: "取り消しました：{words}",
    trayNotUndone: "{code} は取り消されませんでした。{problem}",
    undoConfirm:
      "「{description}」を取り消しますか？トレイの履歴には取り消し済みとして残ります。",
  },
  signal: {
    noSignal: "電波がありません。",
    cantReach: "この端末は今、Hortiplannerに接続できません。",
    carryOn:
      "トレイの作業は引き続き記録できます。この端末に保存され、あとで送信されます。",
    waiting: {
      other:
        "{count}件の記録が送信待ちです。Hortiplannerを開いたままにしておくと、つながりしだい送信されます。",
    },
    alertsNotChecked: "通知と作業予定は今は確認できません。",
    see: "送信待ちを見る",
    hide: "送信待ちを隠す",
    listAria: "送信待ちの作業",
  },
  gettingStartedDismissFailed:
    "初期設定のチェックリストをこの端末で閉じましたが、サーバーに保存できませんでした。",
  readyNotice:
    "準備ができました。トレイに何かあったら、ラベルをスキャンして、起きたことを押してください。",
  reloadButton: "再読み込み",
  laterButton: "後で",
  waitingBlockedAll: {
    other:
      "{count}件が、保存できなかった作業の後ろで待っています。送信するには、下の「もう一度試す」または「取り消す」を使ってください。",
  },
  waitingBlockedSome: {
    other:
      "{count}件が送信待ちです（うち{blocked}件は、下の保存できなかった作業の後ろで待っています）。電波が戻ったらHortiplannerを開いたままにし、保存できなかったものには下の「もう一度試す」または「取り消す」を使ってください。",
  },
  unsavedPhotosOneTray: {
    other:
      "写真{count}枚がまだ保存されていません。Hortiplannerを開いたままにし、電波が戻ったらそのトレイに戻ってもう一度お試しください。",
  },
  unsavedPhotosMultiTrays: {
    other:
      "写真{count}枚がまだ保存されていません。Hortiplannerを開いたままにし、電波が戻ったらそれぞれのトレイに戻ってもう一度お試しください。",
  },
  otherWaitingNamed: {
    other:
      "{name}が記録した{count}件がこの端末で待っています。{name}がここでサインインすると送信されます。",
  },
  otherWaitingAnonymous: {
    other:
      "以前に記録された{count}件がこの端末で待っています。記録した人がここでサインインすると送信されます。",
  },
  signOutWaitingWorkSentence: {
    other:
      "あなたが記録した{count}件がまだ送信待ちです。次にこの端末でサインインしたときに送信されます。",
  },
  signOutWaitingPhotosSentence: {
    other: "サインアウトすると、この端末の未保存の写真{count}枚が失われます。",
  },
  signOutWaitingBoth: "{waiting} {photos} それでもサインアウトしますか？",
  signOutWaitingOnlyWork: {
    other:
      "あなたが記録した{count}件がまだ送信待ちです。次にこの端末でサインインしたときに送信されます。それでもサインアウトしますか？",
  },
  signOutWaitingOnlyPhotos: {
    other:
      "サインアウトすると、この端末の未保存の写真{count}枚が失われます。それでもサインアウトしますか？",
  },
  signOutEverywhereBoth:
    "この端末と、サインイン中のほかのすべての電話やパソコンからサインアウトしますか？ {waiting} {photos}",
  signOutEverywhereWork: {
    other:
      "この端末と、サインイン中のほかのすべての電話やパソコンからサインアウトしますか？ あなたが記録した{count}件がまだ送信待ちです。次にこの端末でサインインしたときに送信されます。",
  },
  signOutEverywherePhotos: {
    other:
      "この端末と、サインイン中のほかのすべての電話やパソコンからサインアウトしますか？ この端末の未保存の写真{count}枚が失われます。",
  },
  signOutEverywhereFailed:
    "ほかの端末からサインアウトできませんでした。もう一度お試しください。",
  done: {
    savedOnDevice: "{message}。今はこの端末に保存しています。",
    seeTraysAt: "{place}のトレイを見る",
    undoQueuedFor: "取り消しを今はこの端末に保存しています：{words}",
  },
  lookup: {
    heading: "トレイまたは場所を探す",
    useCamera: "カメラを使う",
    codeLabel: "ラベルをスキャンまたはコードを入力",
    codePlaceholderShort: "C000012",
    codePlaceholderLong: "トレイまたは場所のコード",
    codeEmptyAlert:
      "入力欄が空です。ラベルをスキャンするか、トレイなら C000012、場所なら P0003 のように印刷されたコードを入力してください。",
    openLabelButton: "このラベルを開く",
    findTrayLabel: "ラベルがない場合はトレイを検索",
    findTrayPlaceholder: "植物名、場所、またはコード",
    findTrayEmpty:
      "該当するトレイが見つかりません。植物の名前で試すか、上の虫めがねを押してください。",
    fromDeviceNotice:
      "最新のトレイを読み込めなかったため、この端末に最後に保存されたトレイから検索しています。",
    traysFoundAria: "見つかったトレイ",
    emptyContainer: "空",
    noPlaceRecorded: "場所未記録",
    showingFirst:
      "全{total}件のうち最初の{shown}件を表示しています。文字を追加して絞り込んでください。",
  },
  startSomethingNew: {
    heading: "新しく始める",
    printLabelsA4: "A4ラベルを印刷",
    printLabelsA4Hint: "トレイ、場所、植物のラベルをシール用紙に印刷します。",
  },
  recent: {
    heading: "最近の記録",
    doItAgain: "もう一度記録",
    showFewer: "表示件数を減らす",
    showAll: "最近の作業をすべて表示",
    showMore: "最近の作業をもっと表示",
    loadMore: "最近の作業をさらに読み込む",
    loadMoreFailed:
      "以前の作業を読み込めませんでした。少し待ってからもう一度お試しください。",
    olderWorkHint: "以前の作業はトレイの履歴にあります。",
    undoAll: "{count}件すべて元に戻す",
    hideTrays: "トレイを隠す",
    showTrays: {
      other: "{count}枚のトレイを表示",
    },
    confirmUndoGroup:
      "「{summary}」を元に戻しますか？各記録は、取り消し済みとしてトレイの履歴に残ります。",
    empty:
      "まだ何も記録されていません。ラベルをスキャンするか、トレイを探すか、新規ロットを始めてください。",
    printLabel: "ラベルを印刷",
    printLabelCode: "ラベル {code} を印刷",
  },
  benchBar: {
    regionAria: "苗圃の工程",
    numbersFrom: "この数字は{when}時点のものです。",
    numbersNotKnown: "この数字は今は表示できません。",
    buying: "仕入れ",
    seedStore: "種子庫",
    growing: "栽培",
    ready: "販売可",
    plantLinesWaiting: {
      other: "件の植物明細が待機中",
    },
    invoicesLogged: {
      other: "件の請求書を記録済み",
    },
    packetsToCheck: {
      other: "{count}袋 · 要確認 {uncertain}件",
    },
    packetsReadyToSow: {
      other: "袋が播種可能",
    },
    traysGrowing: {
      other: "トレイが生育中",
    },
    traysReadyToSell: {
      other: "トレイが販売可",
    },
  },
  jobsDue: {
    needsAttention: "先に対応",
    needsALook: "要確認",
    goTo: "{place}へ移動",
    alertsRefreshFailed:
      "通知を更新できませんでした。ベルを開いてもう一度確認してください。",
    jobsRefreshFailed:
      "作業予定を更新できませんでした。通信を確認してもう一度お試しください。",
    jobDoneStatus: "「{title}」を完了にしました。",
    markDoneFailed: "完了にできませんでした。",
    markDoneOffline: "作業を完了にするには通信が必要です。",
    undoTooLate: "作業の取り消しは15分以内のため、もう取り消せません。",
    undoOffline: "取り消すには通信が必要です。",
    heading: "期限の作業",
    noneDueToday: "今日の予定作業はありません。",
    daysLate: {
      other: "{count}日遅れ",
    },
    dueToday: "今日が期限",
    lastDone: "前回 {day}",
    lastDoneBy: "前回 {day}（{by}）",
    showFewerJobs: "表示件数を減らす",
    showAllJobsDue: {
      other: "予定の作業{count}件をすべて表示",
    },
    seeAllJobs: "すべての作業を見る",
    todayHeading: "今日",
    upToDate: "すべて片付いています。ここで待っている作業はありません。",
    upToDateStaff: "今日の作業予定はありません。",
  },
  needs: {
    heading: "要確認",
    viewAria: "要確認の表示切替",
    alertsTab: "通知",
    missingDetailsTab: "未入力項目",
    checkFailed:
      "今は一覧を確認できませんでした。少し待ってからもう一度お試しください。",
    offlineCheckedAt:
      "この一覧の最終確認は {checked} です。通信がないため再確認できません。",
    offlineNeedsSignal: "この一覧を見るには通信が必要です。",
    needsAttention: "先に対応",
    housekeeping: "整理・保守",
    nothingNeedsALook: "いま確認が必要な項目はありません。",
    nothingNeedsALookStaff:
      "今、あなたへのお知らせはありません。植物衛生と書類のお知らせはオーナーに届きます。",
    openMissingDetails: "未入力項目を開く（{count}件）",
    placeNames: {
      record: "作業を記録",
      data: "データとバックアップ",
      nursery: "苗圃の情報",
      register: "植物衛生台帳",
      plants: "植物",
      climate: "環境・温湿度",
      invoices: "売上請求書",
      production: "生産",
      "seed-stock": "種子庫",
      jobs: "作業予定",
      costs: "未入力の原価",
      resolve: "未入力項目",
    },
    kickers: {
      syncIssue: "同期エラー",
      backups: "バックアップ",
      plantHealth: "植物衛生",
      passports: "パスポート",
      seedStore: "種子庫",
      jobs: "作業予定",
      traceability: "入手元",
      costs: "原価",
      invoices: "売上請求書",
      production: "生産",
      climate: "環境・温湿度",
      other: "その他",
    },
    actions: {
      reviewUnsaved: "未送信の作業を確認",
      checkBackups: "バックアップを確認",
      viewHeldTrays: "保留中トレイを見る",
      openConsignments: "出荷を開く",
      updateNurseryDetails: "苗圃の情報を更新",
      updateRenewalDate: "更新日を更新",
      checkPlantHealth: "植物衛生を点検",
      recordPassports: "パスポートを登録",
      addBotanicalNames: "学名を追加",
      checkXylella: "Xylella 宿主を確認",
      checkSeedStore: "種子庫を確認",
      viewLateJobs: "遅れている作業を見る",
      openRecordWork: "作業を記録を開く",
      linkSeedAndInvoices: "入手元を記録",
      fillInCosts: "原価を入力",
      viewOverdueInvoices: "期限を過ぎた売上請求書を見る",
      countSeedlings: "苗を数える",
      reviewReadyTrays: "販売可トレイを確認",
      checkSeedPackets: "種袋を確認",
      openClimate: "環境・温湿度を開く",
    },
    refusedTitle: {
      other: "記録した{count}件を保存できませんでした",
    },
    refusedWhy: {
      other:
        "この端末に残っています。「作業を記録」から再送信するか取り消せます。",
    },
    bellName: {
      zero: "要確認、現在なし",
      other: "要確認、{count}件",
    },
    announcementOne: "新しい要確認項目があります：{title}。",
    announcementMany: {
      other: "ほかに{count}件、確認が必要です。",
    },
  },
  camera: {
    scanHeading: "ラベルをスキャン",
    fallbackHeading: "トレイまたは場所を探す",
    stopCamera: "カメラを停止",
    unavailable: "カメラを利用できません",
    stillUnavailable: "まだカメラを利用できません",
    continuousUnavailable:
      "カメラを利用できません。Hortiplanner へのカメラ許可を確認してください。",
    startingCamera: "カメラを起動中…",
    tryCameraAgain: "カメラをもう一度試す",
    typeInstead: "コードを入力する",
    useTheCamera: "カメラを使う",
    instructions: "ラベルの四角いコードをカメラに向けてください。",
    problems: {
      notAllowed:
        "Hortiplanner にカメラの使用が許可されていません。下でコードを入力するかトレイを検索できます。スキャンするにはブラウザ設定でカメラを許可してからもう一度お試しください。",
      notFound:
        "この端末にカメラが見つかりませんでした。下でコードを入力するかトレイを検索できます。",
      inUse:
        "カメラを起動できませんでした。他のアプリが使用中かもしれません。下で入力・検索するか、他のアプリを閉じてお試しください。",
      generic:
        "カメラを起動できませんでした。下でコードを入力・検索するか、もう一度カメラをお試しください。",
    },
  },
} as const;
