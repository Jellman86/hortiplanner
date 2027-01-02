export const nav = {
  brand: "Hortiplanner",
  brandAria: "Hortiplanner、作業を記録へ移動",
  mainNavAria: "メインナビゲーション",
  phoneNavAria: "スマートフォン用メニュー",
  breadcrumbAria: "パンくずリスト",
  backToAria: "{label}に戻る",
  settingsNavAria: "設定",
  groups: {
    dailyWork: "日々の作業",
    growing: "栽培",
    office: "事務",
  },
  bottom: {
    record: "記録",
    newLabel: "新規",
    production: "生産",
    more: "その他",
    settings: "設定",
  },
  sidebar: {
    recordWork: "作業を記録",
    settings: "設定",
    collapse: "折りたたむ",
    collapseAria: "サイドバーを折りたたむ",
    expandAria: "サイドバーを展開",
  },
  hubs: {
    home: "作業を記録",
    jobs: "作業予定",
    production: "生産",
    seedStock: "種子庫",
    plants: "植物",
    places: "場所",
    selling: "販売",
    buying: "仕入れ",
    passports: "植物パスポート",
    money: "会計と数値",
  },
  pages: {
    jobs: "作業予定",
    lifecycles: "生産",
    production: "トレイと一括作業",
    trace: "ロットを追跡",
    seedStock: "種子庫",
    potSizes: "鉢サイズ",
    consumables: "資材",
    plants: "植物",
    mothers: "親株",
    places: "場所",
    climate: "環境・温湿度",
    invoices: "売上請求書",
    customers: "取引先",
    purchases: "仕入請求書",
    suppliers: "仕入先",
    whereWeStand: "現在の状況",
    register: "植物衛生台帳",
    consignments: "出荷",
    treatments: "防除・施肥の一覧",
    money: "会計",
    figures: "経営数値",
    costs: "未入力の原価",
  },
  settingsGroups: {
    you: "自分",
    nursery: "苗圃",
    printing: "印刷",
    people: "メンバー",
  },
  settingsPages: {
    account: "マイアカウント",
    privacy: "あなたのデータとプライバシー",
    about: "Hortiplanner について",
    nursery: "苗圃の情報",
    email: "メールと通知",
    features: "機能",
    map: "マップ",
    assistant: "AIアシスタント",
    sensors: "センサー",
    apiAccess: "APIアクセス",
    data: "データとバックアップ",
    printers: "プリンター",
    labelRolls: "ラベルロール",
    labels: "ラベル",
    staff: "スタッフ",
    signingIn: "サインイン設定",
    stations: "共用端末",
  },
  accountMenu: {
    triggerAria: "アカウント（{name}としてサインイン中）",
    panelAria: "アカウント",
    signedInAs: "{name} としてサインインしています。",
    goToAccount: "マイアカウントへ",
    appearance: "外観",
    signInAsYourself: "自分のアカウントでサインイン",
    signOut: "サインアウト",
  },
  themes: {
    system: "端末に合わせる",
    light: "ライト",
    dark: "ダーク",
  },
  newMenu: {
    triggerAria: "+ 新規",
    barLabel: "新規",
    dockLabel: "新規",
    heading: "新しく始める",
    closeAria: "メニューを閉じる",
    groups: {
      Growing: "栽培",
      Office: "事務",
      Lists: "マスタ登録",
    },
    items: {
      batch: {
        label: "ロット",
        hint: "播種、挿し木、仕入れ苗の受入を記録します。",
      },
      healthCheck: {
        label: "植物衛生点検",
        hint: "ベンチやエリア内の全トレイを点検します。",
      },
      treatment: {
        label: "防除・施肥",
        hint: "複数トレイへの散布や施肥を記録します。",
      },
      moveTrays: {
        label: "トレイを移動",
        hint: "移動先を選び、トレイをスキャンします。",
      },
      supplierInvoice: {
        label: "仕入請求書",
        hint: "請求書をアップロードまたは撮影します。",
      },
      sale: {
        label: "売上請求書",
        hint: "顧客に植物の請求書を作ります。",
      },
      consignment: {
        label: "出荷",
        hint: "顧客に送る植物を梱包し、植物パスポートを作ります。",
      },
      takings: { label: "1日の売上", hint: "直売や市場での売上を記録します。" },
      plant: "植物",
      place: "場所",
      supplier: "仕入先",
      customer: "取引先",
      seedPacket: "種袋",
      potSize: "鉢サイズ",
      job: "作業予定",
    },
  },
  more: {
    heading: "その他",
    intro: "下のバーに収まらない Hortiplanner の各画面です。",
  },
  settings: {
    heading: "設定",
    signedInAs: "{name} としてサインイン中。",
    signInAsYourself: "自分のアカウントでサインイン",
    signOut: "サインアウト",
  },
  overview: {
    regionAria: "苗圃の概況",
    heading: "苗圃の概況",
    loadFailed:
      "苗圃の概況を読み込めませんでした。少し待ってからもう一度お試しください。",
    unreachable:
      "苗圃の概要を読み込めませんでした。記録した作業は、この端末に保存されています。",
    plantsGrowing: {
      other: "株を栽培中",
    },
    traysActive: {
      other: "件のトレイ・鉢グループ",
    },
    ready: "販売可",
    owedToSuppliers: "仕入先への未払額",
    plantsAtEachStage: "生育段階ごとの株数",
    slowToGerminate: "発芽が遅いトレイ",
    slowTrays: {
      other:
        "{days}日経っても発芽していない播種済みトレイが{count}件あります。",
    },
    slowTraysShown: "最も長く待っている上位{shown}件です。",
    openTrayAria: "トレイ {code} を開く",
    todayAcrossNursery: "今日の苗圃全体の記録",
    nothingRecordedToday: "今日はまだ何も記録されていません。",
    showFewerEntries: "表示件数を減らす",
    showAllToday: "今日の作業をすべて表示",
  },
  dayPicker: {
    anotherDay: "別の日",
    chooseDate: "日付を選ぶ",
    previousMonth: "前の月",
    nextMonth: "次の月",
    monthAria: "月",
    yearAria: "年",
  },
  dataTable: {
    chosen: "選択済み",
    actions: "操作",
    chooseRow: "{label} を選択",
  },
  formPanel: {
    hideForm: "フォームを閉じる",
  },
  helpTip: {
    explainAria: "{topic} の説明を表示",
  },
  wizardSteps: {
    defaultLabel: "手順",
    stepAria: "手順 {id}：{title}",
    stepCompletedAria: "手順 {id}：{title}（完了）",
    caption: "手順 {current} / {total}",
  },
  printButton: {
    copiesAria: "{label} の印刷枚数",
    copiesAriaBare: "{label}の部数",
    copiesAriaGeneric: "部数",
    copiesOption: {
      other: "{count}枚",
    },
    onPrinter: "出力先",
    willPrintOn: "{name} で印刷します。",
    willPrintOnWithStock: "{name}（{stock}）で印刷します。",
    openPdfInstead: "代わりにPDFを開く",
    sentCopies: {
      other: "{name} へ{count}枚送信しました。",
    },
    attention: {
      HeadOpen: "印字ヘッドが開いています。閉じるまでラベルは出てきません。",
      Jammed:
        "ラベルが詰まっています。詰まりを取り除くまでラベルは出てきません。",
      OutOfLabels:
        "ラベルがなくなりました。新しいラベルを入れるまで出てきません。",
      OutOfRibbon:
        "リボンがなくなりました。新しいリボンを取り付けるまでラベルは出てきません。",
      Paused:
        "一時停止中です。プリンターの一時停止ボタンを押すまでラベルは出てきません。",
    },
    printFailed: "印刷できませんでした。代わりにPDFをお試しください。",
    noConnection:
      "通信がないため送信できませんでした。少し待ってからもう一度お試しください。",
    problems: {
      PassportNotUsed:
        "この植物パスポートは不使用とされているため、印刷できません。この植物をまだ出荷する場合は、新しい植物パスポートを発行してください。",
      MultiPagePassport:
        "このパスポートは複数ページになります。代わりにPDFを開いて全ページ印刷してください。プリンターには送信されていません。",
      LabelTooSmall:
        "このロールはこのパスポートには小さすぎます。大きいロールを選んでください。",
      "not-found": "そのアドレスにプリンターが見つかりませんでした。",
      "not-allowed":
        "そのアドレスはサーバー自身のものなのでプリンターに指定できません。",
      unreachable:
        "プリンターから応答がありません。電源、ネットワーク接続、アドレスを確認してください。",
    },
  },
  readingProgress: {
    progressAria: "請求書を読み取り中",
    stopButton: "読み取りを中止",
    sending: "請求書を送信中…",
    sendingPercent: "請求書を送信中… {percent}%",
    reading: "請求書を読み取り中…",
    readingPage: "{pages}ページ中 {page}ページ目を読み取り中…",
    checking: "明細と合計の整合性を確認中…",
    done: "請求書の読み取りが完了しました。",
    cancelled: "読み取りを中止したため、何も入力されませんでした。",
    failed: {
      TooLarge:
        "ファイルが10 MBを超えています。小さいファイルを選ぶか、請求書を手で入力してください。",
      Unsupported:
        "読み取れる PDF や写真ではありません。PDF か、JPEG、PNG、WebP の写真を選ぶか、請求書を手で入力してください。",
      OcrUnavailable:
        "今は写真やスキャンを読み取れません。デジタルの PDF 請求書を使うか、請求書を手で入力してください。",
      AiNotSetUp:
        "AIによる請求書の読み取りが設定されていません。「設定」の「AIアシスタント」で OpenRouter のキーとモデルを追加するか、このサーバーで読み取ってください。",
      CantReadPhotos:
        "選んだAIモデルは写真を読み取れません。「設定」の「AIアシスタント」で画像を読めるモデルを選ぶか、このサーバーで読み取ってください。",
      TooMany:
        "この1時間のAIへのリクエストが多すぎます。しばらく待つか、このサーバーで読み取ってください。",
      KeyRefused:
        "OpenRouter が API キーを受け付けませんでした。OpenRouter の残高や上限を確認するか、このサーバーで読み取ってください。",
      ModelUnavailable:
        "選んだAIモデルは現在使えません。「設定」の「AIアシスタント」で別のモデルを選ぶか、このサーバーで読み取ってください。",
      AiTruncated:
        "この請求書は長すぎて、AIモデルが一度に読み取れませんでした。このサーバーで読み取るか、請求書を手で入力してください。",
      AiUnavailable:
        "AIサービスから時間内に応答がありませんでした。もう一度試すか、このサーバーで読み取ってください。",
      generic: "請求書を読み取れなかったため、手で入力してください。",
    },
  },
} as const;
