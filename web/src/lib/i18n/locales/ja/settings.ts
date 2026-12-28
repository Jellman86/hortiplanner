export const settings = {
  assistantSettings: {
    usingFree: "{model} を使っています。無料です。写真は読み取れません。",
    usingFreeReadsPhotos:
      "{model} を使っています。無料で、写真も読み取れます。",
    usingUnder:
      "{model} を使っています。質問1回あたり0.1¢未満です。写真は読み取れません。",
    usingUnderReadsPhotos:
      "{model} を使っています。質問1回あたり0.1¢未満で、写真も読み取れます。",
    usingAbout:
      "{model} を使っています。質問1回あたり約{cents}¢です。写真は読み取れません。",
    usingAboutReadsPhotos:
      "{model} を使っています。質問1回あたり約{cents}¢で、写真も読み取れます。",
    thisMonth: "今月 {amount}",
    thisMonthQuestions: {
      other: "今月 {amount}、質問 {count} 件",
    },
    theAiAssistantSettingsCouldntBe:
      "AIアシスタントの設定を読み込めませんでした。",
    openroutersListOfModelsCouldntBe:
      "OpenRouterのモデル一覧を取得できませんでした。あとでもう一度お試しください。",
    under01AQuestion: "質問1回あたり0.1¢未満",
    aboutAQuestion: "質問1回あたり約{each}¢",
    thatKeyDoesntLookRightOpenrouter:
      "キーが正しくないようです。OpenRouterのキーは sk-or- で始まります。",
    yourAiAssistantSettingsCouldntBe:
      "AIアシスタントの設定を保存できませんでした。もう一度お試しください。",
    theKeyHasBeenTakenAway:
      "キーを削除しました。別のキーを追加するまで「Hortiplanner に質問」はオフになります。",
    saved: "保存しました。",
    aiAssistant: "AIアシスタント",
    askHortiplannerAnswersQuestionsAboutPlants:
      "「Hortiplanner に質問」は、OpenRouterで選んだAIモデルを使って、植物や苗圃の記録についての質問に答え、植物の写真も見ます。使った分の料金はOpenRouterに支払います。Hortiplannerが料金を上乗せすることはありません。",
    loadingAiAssistantSettings: "AIアシスタントの設定を読み込んでいます…",
    openrouterKey: "OpenRouterのキー",
    aKeyIsSaved: "キーは保存されています。",
    noKeyHasBeenAddedYet: "まだキーがありません。",
    itHasSpentOfItsLimit: "上限 ${limit} のうち ${spent} を使いました。",
    itHasSpentWithNoLimit: "${spent} を使いました。上限はありません。",
    gettingAKey: "キーの取得方法",
    signUpAtOpenrouterAndAdd: "OpenRouterに登録し、クレジットを追加します。",
    goToOpenrouter: "OpenRouterへ",
    createAKeyAndGiveIt: "キーを作成し、無理のない月の上限額を設定します。",
    pasteItHereItsKeptEncrypted:
      "ここに貼り付けます。暗号化して保存し、二度と表示しません。",
    key: "キー",
    savedLeaveBlankToKeepIt: "保存済み。変えない場合は空欄のままにします。",
    skOr: "sk-or-…",
    takeTheKeyAway: "キーを削除",
    whoCanAsk: "質問できる人",
    staffCanAskTooNotOnly: "自分だけでなく、スタッフも質問できる",
    eachPersonCanAskUpTo:
      "質問は1人1時間に40回までです。実際の支出の上限は、openrouter.aiでキーに設定した上限額です。初期設定では、AIが顧客、お金、作業の記録者を見ることはありませんが、メモは書かれたまま送信されます。各自の質問にかかった費用は表示しますが、質問の内容は表示しません。自分のアカウントでサインインした人の会話は本人のためだけに保存され、あなたも開けません。会話はデータベースとそのバックアップに入っています。",
    allowAskHortiplannerToReadNursery:
      "「Hortiplanner に質問」に会計と仕入れの記録を読ませる（オーナーのみ）",
    offByDefaultWhenTurnedOn:
      "初期設定はオフです。オンにすると、オーナーが自分の端末でサインインしているとき、会計、仕入れ、売上請求書、ロットの原価、仕入先の連絡先、発行済みの植物パスポートや出荷についての質問に答えられます。スタッフや、共用端末にPINでサインインした人がこの情報を見ることはありません。顧客のメール、電話番号、住所を送信することもありません。",
    model: "モデル",
    youreUsing: "{model} を使っています。",
    chooseOneThenPressSaveEvery:
      "1つ選んで「保存」を押してください。一覧のモデルはすべて記録を調べられます。",
    claudeGeminiGpt: "claude, gemini, gpt…",
    onlyOnesThatReadPhotos: "写真を読み取れるものだけ",
    readsPhotos: "{item} · 写真に対応",
    noModelsMatchThat: "合うモデルがありません。",
    spentByEachPerson: "1人ごとの支出",
    inAll: "合計 {inAll}",
    nobodyHasAskedAnythingYet: "まだ誰も質問していません。",
    theseAreInUsDollarsBecause:
      "OpenRouterの請求に合わせて米ドルで表示しています。質問できる人は、自分の質問にかかった費用を見られます。",
  },
  importSpreadsheet: {
    fileHasRows: {
      other:
        "{file} には {count} 行あります。各列がどの項目に入るか確認してください。",
    },
    rowsLeftOut: {
      other: "{rows} 行目は取り込みません。",
    },
    broughtIn: {
      Plants: {
        other: "{file} から植物を {count} 件取り込みました。",
      },
      Suppliers: {
        other: "{file} から仕入先を {count} 件取り込みました。",
      },
      Customers: {
        other: "{file} から顧客を {count} 件取り込みました。",
      },
    },
    toBringIn: {
      Plants: {
        other: "取り込む新しい植物：{count} 件。",
      },
      Suppliers: {
        other: "取り込む新しい仕入先：{count} 件。",
      },
      Customers: {
        other: "取り込む新しい顧客：{count} 件。",
      },
    },
    notYet: {
      Plants: {
        other:
          "新しい植物が {count} 件ありますが、すべての行が正しくなるまで何も保存しません。",
      },
      Suppliers: {
        other:
          "新しい仕入先が {count} 件ありますが、すべての行が正しくなるまで何も保存しません。",
      },
      Customers: {
        other:
          "新しい顧客が {count} 件ありますが、すべての行が正しくなるまで何も保存しません。",
      },
    },
    bringIn: {
      Plants: {
        other: "植物を {count} 件取り込む",
      },
      Suppliers: {
        other: "仕入先を {count} 件取り込む",
      },
      Customers: {
        other: "顧客を {count} 件取り込む",
      },
    },
    plants: "植物",
    suppliers: "仕入先",
    customers: "取引先",
    theSpreadsheetColumnsCouldntBeLoaded:
      "表計算ファイルの列を読み込めませんでした。少し待ってからもう一度お試しください。",
    thatFileHasNoRowsUnder:
      "そのファイルには見出しの下に行がありません。CSVで保存してもう一度お試しください。",
    someOfTheseWereAddedBy:
      "一部はほかの人がたった今追加しました。もう一度確認してください。",
    upTo2000RowsCan: "一度に取り込めるのは2,000行までです。",
    thoseRowsCouldntBeCheckedPlease:
      "行を確認できませんでした。もう一度お試しください。",
    bringInFromASpreadsheet: "表計算ファイルから取り込む",
    saveTheSpreadsheetAsCsvFirst:
      "先に表計算ファイルをCSVで保存してください（Excel、Numbers、Google スプレッドシートで「書き出し」か「ダウンロード」、次に「CSV」）。1行目は列の見出しにします。すでに記録されているものは変わりません。",
    whatsInIt: "何のデータですか？",
    chooseTheSpreadsheetCsv: "表計算ファイルを選ぶ（CSV）",
    optional: "{field}（任意）",
    notInTheSpreadsheet: "ファイルにない",
    column: "列 {index}",
    matchMoreColumnsMore: "ほかの列も紐づける（あと {count} 件）",
    chooseTheColumnFor: "{missing} の列を選んでください。",
    areAlreadyRecordedAndWillBe: {
      other: "{count} 件はすでに記録されているため、そのまま残します。",
    },
    row: "{row} 行目：",
    putThemRightInTheSpreadsheet:
      "表計算ファイルで直してもう一度選ぶか、その行を除いてください。",
    leaveOutThoseRows: "その行を除く",
    checkTheRows: "行を確認",
  },
  staff: {
    signsInWith: {
      password: "パスワードでサインインします。",
      passkey: "パスキーでサインインします。",
      staffLogin: "スタッフ用ログインでサインインします。",
      passwordOrPasskey: "パスワードかパスキーでサインインします。",
      passwordOrStaffLogin:
        "パスワードかスタッフ用ログインでサインインします。",
      passkeyOrStaffLogin: "パスキーかスタッフ用ログインでサインインします。",
      anyOfThem:
        "パスワード、パスキー、スタッフ用ログインのどれかでサインインします。",
    },
    theStaffListCouldntBeLoaded: "スタッフの一覧を読み込めませんでした。",
    nobodySignsInSoEveryDevice:
      "サインインは不要です。どの端末も苗圃チームとしてそのまま使えます。",
    everyoneSignsInByTappingTheir: "全員が名前をタップしてサインインします。",
    eachPersonSignsInTheWay: "サインイン方法は、ここで1人ずつ設定します。",
    everyoneNeedsAPasswordPasskeyOr:
      "全員にパスワード、パスキー、スタッフ用ログインのどれかが必要です。",
    theQrCodeCouldntBeDrawn:
      "QRコードを作成できませんでした。リンクを共有するかコピーしてください。",
    yourHortiplannerInvitation: "Hortiplannerへの招待",
    aPinMustBe4To: "PINは4〜6桁の数字にしてください。",
    aPasswordMustBeAtLeast: "パスワードは8文字以上にしてください。",
    theyTapTheirName: "名前をタップします。",
    theySignInByTappingTheir: "名前をタップしてサインインします。",
    tappingTheirNameIsTurnedOff:
      "名前のタップはオフになっています。パスワードかPINを設定してください。",
    theySignInWithAShared: "共用端末のPINだけでサインインします。",
    theyCantSignInYet: "まだサインインできません。",
    someoneWithThatNameIsAlready: "その名前の人はすでに一覧にいます。",
    thatPersonCouldntBeAddedJust:
      "追加できませんでした。もう一度お試しください。",
    hasBeenAdded: "{addedName} さんを追加しました。",
    thatInvitationCouldntBeMadeJust:
      "招待を作成できませんでした。もう一度お試しください。",
    theirNewPinHasBeenSaved: "新しいPINを保存しました。",
    thatPinCouldntBeSavedJust:
      "PINを保存できませんでした。もう一度お試しください。",
    theirPasswordHasBeenSaved: "パスワードを保存しました。",
    thatPasswordCouldntBeSavedJust:
      "パスワードを保存できませんでした。もう一度お試しください。",
    thatTuneIsTooBigUse:
      "ファイルが大きすぎます。4 MB未満の音を使ってください。",
    thatFileCantBePlayedOn:
      "そのファイルはスマートフォンで再生できません。MP3、M4A、WAVを使ってください。",
    theTuneCouldntBeSavedPlease:
      "サインイン音を保存できませんでした。もう一度お試しください。",
    theSignInTuneHasBeen: "サインイン音を保存しました。",
    thatPictureCouldntBeSavedPlease:
      "その画像は保存できませんでした。写真ファイルを選んでください。",
    theirPictureHasBeenSaved: "写真を保存しました。",
    theirPictureHasBeenRemoved: "写真を外しました。",
    thePictureCouldntBeRemovedPlease:
      "写真を外せませんでした。もう一度お試しください。",
    theirSignInTuneHasBeen: "サインイン音を外しました。",
    theTuneCouldntBeRemovedPlease:
      "サインイン音を外せませんでした。もう一度お試しください。",
    nowSignsInByTappingTheir:
      "{name} さんは、名前をタップしてサインインするようになりました。",
    thatCouldntBeChangedJustNow:
      "変更できませんでした。もう一度お試しください。",
    willSignInByTappingTheir:
      "{name} さんは、パスワードなしで名前をタップしてサインインします。苗圃のネットワークにいる人なら誰でも同じことができます。",
    isBackOnTheListSend:
      "{name} さんを一覧に戻しました。もう一度サインインできるように、新しい招待を送るか、パスワードか共用端末のPINを設定してください。",
    thatPersonCouldntBeRestoredJust:
      "元に戻せませんでした。もう一度お試しください。",
    personalDetailsAndAskHortiplannerConversatio:
      "{name} さんの個人情報とHortiplannerとの会話を削除しました。英国の植物パスポートの記録に載っているため、名前は残しました。",
    theirPersonalDetailsAndAskHortiplanner:
      "個人情報とHortiplannerとの会話を削除し、名前を置き換えました。",
    thosePersonalDetailsCouldntBeRemoved:
      "個人情報を削除できませんでした。もう一度お試しください。",
    removeSAskHortiplannerConversationsAnd:
      "{name} さんのHortiplannerとの会話と個人情報を削除しますか？植物パスポートの記録に載っているため、法律で必要な追跡のために名前は残ります。",
    removeSPersonalDetailsAndAsk:
      "{name} さんの個人情報とHortiplannerとの会話を削除し、過去の作業の名前を「Former staff member」に置き換えますか？元に戻せません。",
    hasLeftTheirPasswordSharedDevice:
      "{name} さんは退職しましたか？パスワード、共用端末のPIN、パスキー、スタッフ用ログイン、写真、サインイン音、APIトークンを消去し、サインインできなくなります。",
    thereMustAlwaysBeAtLeast: "有効なオーナーが少なくとも1人必要です。",
    youCantRemoveYourOwnAccount: "自分のアカウントは削除できません。",
    thatPersonCouldntBeMarkedAs:
      "退職として記録できませんでした。もう一度お試しください。",
    nowHasOwnerAccess: "{name} さんがオーナー権限を持ちました。",
    removedOwnerAccessFrom: "{name} さんのオーナー権限を外しました。",
    giveThisPersonAPasswordPasskey:
      "オーナーにする前に、パスワード、パスキー、スタッフ用ログインのどれかを設定してください。",
    theirOwnerAccessCouldntBeChanged: "オーナー権限を変更できませんでした。",
    theirOwnerAccessCouldntBeChanged2:
      "オーナー権限を変更できませんでした。もう一度お試しください。",
    staff: "スタッフ",
    addAPerson: "人を追加",
    loadingStaff: "スタッフを読み込んでいます…",
    youCanChangeThisForThe:
      "{level} 苗圃全体の設定は「サインイン設定」で変えられます。",
    goToSigningIn: "サインイン設定へ",
    name: "名前",
    howTheySignIn: "サインイン方法",
    justTapTheirName: "名前をタップするだけ",
    aPasswordYouGiveThem: "あなたが決めるパスワード",
    sendThemAnInvitation: "招待を送る",
    addAndInviteThem: "追加して招待",
    passwordAtLeast8Characters: "パスワード（8文字以上）",
    pinForASharedPhoneOr:
      "共用のスマートフォンやタブレット用PIN（4〜6桁、任意）",
    addThisPerson: "この人を追加",
    letThemScanThisWithTheir:
      "スマートフォンで読み取ってもらうか、リンクを送ってください。7日以内に1回だけ使えます。",
    qrCodeOfTheInvitationLink: "招待リンクのQRコード",
    share: "共有",
    copied: "コピーしました",
    copyLink: "リンクをコピー",
    owner: "オーナー",
    newPin: "新しいPIN",
    savePin: "PINを保存",
    newPasswordAtLeastCharacters: "新しいパスワード（{value} 文字以上）",
    savePassword: "パスワードを保存",
    picture: "写真",
    itsShownBesideTheirNameWhen:
      "サインイン時、共用端末、この画面で名前の横に表示されます。本人が「マイアカウント」で変えられます。",
    changeThePicture: "写真を変更",
    chooseAPicture: "写真を選択",
    removeThePicture: "写真を外す",
    signInTune: "サインイン音",
    itPlaysOnSDeviceEach:
      "{name} さんがサインインするたびに本人の端末で鳴り、本人がオフにできます。4 MBまでのMP3、M4A、WAVを使えます。",
    changeTheTune: "サインイン音を変更",
    chooseATune: "サインイン音を選ぶ",
    savingTheTune: "サインイン音を保存しています…",
    playIt: "再生",
    removeTheTune: "サインイン音を外す",
    invitationFor: "{name}さんへの招待",
    inviteByPhone: "スマートフォンで招待",
    setPassword: "パスワードを設定",
    signInByNameOnly: "名前だけでサインイン",
    pictureAndTune: "写真とサインイン音",
    aTuneIsSet: "、サインイン音あり",
    markAsLeft: "退職として記録",
    makeOwner: "オーナーにする",
    removeOwnerAccess: "オーナー権限を外す",
    removeOwnerAccessFromTheyWill:
      "{name} さんのオーナー権限を外しますか？日々の作業は引き続き記録できますが、会計、設定、一覧の変更はできなくなります。",
    makeAnOwnerTheyWillBe:
      "{name} さんをオーナーにしますか？場所、植物、会計、請求書、スタッフ、設定を管理できるようになります。",
    confirmRemoval: "外すことを確定",
    confirmMakeOwner: "オーナーにすることを確定",
    peopleWhoHaveLeft: "退職した人",
    welcomeBack: "一覧に戻す",
    removePersonalDetails: "個人情報を削除",
    personalDetailsRemoved: "個人情報は削除済みです。",
    personalDetailsRemovedTheirNameIs:
      "個人情報は削除済みです。植物パスポートの記録に載っているため、名前は残しています。",
  },
  printing: {
    inASentence: {
      PlantLabel: "植物ラベル",
      ContainerLabel: "トレイラベル",
      BenchCard: "ベンチカード",
      PlantPassport: "植物パスポート",
      PackagePassport: "梱包パスポート",
      PlaceLabel: "場所ラベル",
      Invoice: "売上請求書",
    },
    zplZebraCitizenAndPrintersThat: "ZPL：Zebra、Citizen と互換プリンター",
    tsplTscAndPrintersThatCopy: "TSPL：TSC と互換プリンター",
    plantLabels: "植物ラベル",
    plant: "植物",
    trayLabels: "トレイラベル",
    tray: "トレイ",
    benchCards: "ベンチカード",
    benchCard: "ベンチカード",
    plantPassports: "植物パスポート",
    passport: "パスポート",
    packagePassports: "梱包パスポート",
    packagePassport: "梱包パスポート",
    placeLabels: "場所ラベル",
    place: "場所",
    selfAdhesiveSticker: "粘着シール",
    stickInSoilTag: "挿しラベル",
    loopLockTieTag: "ループ式タグ",
    benchCardOrTag: "ベンチカードまたはタグ",
    gapOrNotchBetweenLabels: "ラベルの間にすき間か切り欠き",
    blackMarkOnTheBacking: "台紙に黒いマーク",
    continuousRollNoGaps: "連続ロール（すき間なし）",
    thermalTransferResinRibbon: "熱転写（レジンリボン）",
    directThermalNoRibbonIndoor: "感熱（リボンなし、屋内用）",
    zebraZt230203DpiEthernet: "Zebra ZT230（203 dpi、Ethernet）",
    industrialMetalPrinterTakes76Mm:
      "金属製の業務用プリンター。76 mm の紙管、450 m のレジンリボン、硬い挿しラベルに対応します。",
    zebraZt230: "Zebra ZT230",
    zebraZt230Zt410300DpiEthernet: "Zebra ZT230 / ZT410（300 dpi、Ethernet）",
    highResolutionIndustrialZebraForFine:
      "細かい文字、密度の高いQRコード、大きなロールに向く高解像度の業務用Zebra。",
    zebraZt300Dpi: "Zebra ZT（300 dpi）",
    zebraGx430tZd421t300Dpi: "Zebra GX430t / ZD421t（300 dpi）",
    compactDesktopZebraForPotStickers:
      "鉢用シールと植物パスポートに向く小型の卓上Zebra。",
    pottingBenchZebra: "鉢上げ台のZebra",
    tscTe310Ttp345300Dpi: "TSC TE310 / TTP-345（300 dpi、TSPL）",
    aDesktopPrinterThatTakes300:
      "300 m のレジンリボンに対応し、TSPLを使う卓上プリンター。",
    tscLabelPrinter: "TSCラベルプリンター",
    citizenClS631300DpiZpl: "Citizen CL-S631（300 dpi、ZPL）",
    aMetalPrinterThatTakes360:
      "360 m のリボンと厚い挿しラベルに対応する金属製プリンター。Zebraの言語（ZPL）を使えます。",
    citizenClS631: "Citizen CL-S631",
    usbPrinterViaRaspberryPiP910nd: "Raspberry Pi経由のUSBプリンター（p910nd）",
    connectsAUsbLabelPrinterThrough:
      "USBラベルプリンターをRaspberry Pi経由でポート9100、9101、9102のどれかに接続します。",
    benchPrinterPi: "作業台のプリンター（Pi）",
    otherNetworkLabelPrinter: "そのほかのネットワークラベルプリンター",
    chooseTheLanguageResolutionAndPort:
      "言語、解像度、ポートを自分で選びます。",
    n200MicronPvcSoilTags76:
      "200ミクロンPVCの挿しラベル、76 mm 紙管、先端 25 mm は空白",
    bluepoint9825MmStickIn: "Bluepoint 98 × 25 mm 挿しラベル",
    n110Mm300MFullResin: "110 mm × 300 m フルレジン（外巻き）",
    leavesThePointed25MmSoil:
      "土に挿す先端 25 mm を空白にするので、名前と価格が用土の上に出ます。",
    polyTacWetWaterproofPotTray:
      "Poly-Tac Wet 耐水の鉢・トレイ用シール、45 mm 紙管",
    bluepoint5134MmPotStickers: "Bluepoint 51 × 34 mm 鉢用シール",
    waterproofGlossSyntheticLabelsMadeTo:
      "ぬれた鉢にも貼り付く、光沢のある耐水の合成ラベル。",
    standardWaterproofPolypropylenePotTrayAnd:
      "鉢、トレイ、パスポート用の標準的な耐水ポリプロピレンロール",
    n5025MmPolypropyleneLabels: "50 × 25 mm ポリプロピレンラベル",
    fullResinRibbonOutsideWound: "フルレジンリボン（外巻き）",
    wideWaterproofSyntheticStickersForBench:
      "ベンチカードと梱包用の幅広い耐水合成シール",
    n100149MmBenchPackageLabels: "100 × 149 mm ベンチ・梱包ラベル",
    slim19MmPvcStickIn: "細い 19 mm のPVC挿しラベル、先端 25 mm は空白",
    n10019MmSlimStickIn: "100 × 19 mm 細型の挿しラベル",
    mm: "{widthMm} × {heightMm} mm",
    checkThatTheNameAndPrice:
      "名前と価格がくっきりしているか確認し、ぬれた親指でインクをこすってみてください。",
    scanTheSquareCodeWithA:
      "四角いコードをスマートフォンかUSBスキャナーで読み取れるか確認してください。",
    checkThatThePricesAndCare:
      "価格と管理メモが一歩離れて読めるか確認してください。",
    checkThatEveryPartFromA:
      "AからDまでのすべての部分がはっきりそろっているか確認してください。",
    checkThatEveryPlantIsListed:
      "すべての植物が、それぞれのパスポートの内容とともに載っているか確認してください。",
    scanTheSquareCodeFromAs:
      "実際に使ういちばん遠い位置から、四角いコードを読み取ってみてください。",
    thisKindIsMadeForA:
      "この種類は 100 × 149 mm など幅の広いロール向けなので、ここでは小さくて読めないことがあります。",
    aPlaceLabelIsEasierTo:
      "場所ラベルは、100 × 149 mm など幅の広いロールのほうが読み取りやすくなります。",
    itsSwitchedOnAndAnsweringIt:
      "電源が入っていて応答します。ラベルやリボンの状態は取得できないので、目で確認してください。",
    itHasRunOutOfLabels: "ラベルがなくなりました。",
    itHasRunOutOfRibbon: "リボンがなくなりました。",
    itsPrintHeadIsOpen: "印字ヘッドが開いています。",
    itsPaused: "一時停止中です。",
    itsPrintHeadIsTooHot: "印字ヘッドの温度が高すぎます。",
    itsPrintHeadIsTooCold: "印字ヘッドの温度が低すぎます。",
    itsMemoryIsFull: "メモリがいっぱいです。",
    labelsAreWaitingToPrint: {
      other: "印刷待ちのラベルが {count} 枚あります。",
    },
    itsReadyToPrintWithLabels: "ラベルとリボンが入っていて、印刷できます。",
    itsReadyToPrintWithLabels2: "ラベルが入っていて、印刷できます。",
    prints: "印刷するもの：{here}。",
    noLabelsAreSentToThis: "このプリンターに送るラベルはまだありません。",
    printingHasntBeenMoved: "印刷位置は動かしていません。",
    printingIsMovedMmRight: "印刷位置を右に {x} mm 動かしています。",
    printingIsMovedMmLeft: "印刷位置を左に {x} mm 動かしています。",
    printingIsMovedMmDown: "印刷位置を下に {y} mm 動かしています。",
    printingIsMovedMmUp: "印刷位置を上に {y} mm 動かしています。",
    printingIsMovedMmRightAnd:
      "印刷位置を右に {x} mm、下に {y} mm 動かしています。",
    printingIsMovedMmRightAnd2:
      "印刷位置を右に {x} mm、上に {y} mm 動かしています。",
    printingIsMovedMmLeftAnd:
      "印刷位置を左に {x} mm、下に {y} mm 動かしています。",
    printingIsMovedMmLeftAnd2:
      "印刷位置を左に {x} mm、上に {y} mm 動かしています。",
    mmTipSafeZone: "先端 {deadZone} mm は空白",
    mmSafeMargin: "余白 {deadZone} mm は空白",
    otherRollLoaded:
      "{printer} には {roll}（{rollWidth} × {rollHeight} mm）が入っていますが、このラベルは {width} × {height} mm です。「設定」＞「プリンター」＞「調整とテスト」でロールを変えるか、代わりにPDFを開いてください。",
    tipKeptClear:
      "{printer} には {roll} が入っています（{edge} mm は空白）。Hortiplannerがその先端を自動的に空けます。「設定」＞「ラベル」でこのロールを選ぶと、空白の先端をプレビューで見られます。",
  },
  clearRecords: {
    typedWords: "すべて消去",
    clearEveryRecordThisCantBe:
      "すべての記録を消去しますか？バックアップから復元する以外に元に戻す方法はありません。",
    theRecordsCouldntBeCleared: "記録を消去できませんでした。",
    startAfresh: "最初からやり直す",
    thisClearsEveryPlantBatchTray:
      "サンプルデータを含む、すべての植物、ロット、トレイ、場所、鉢サイズ、仕入先、仕入れ、レジの売上、植物パスポート、顧客、請求書を消去します。",
    itKeepsEveryonesSignInStaff:
      "サインイン、スタッフ、共用端末、苗圃の情報、ロゴ、ラベルのデザインは残ります。植物パスポートの記録は通常3年間の保管が必要なので、本番の記録を入れる前にだけ行ってください。",
    typeToConfirm: "確認のため「{words}」と入力してください",
    clearAllRecords: "すべての記録を消去",
  },
  labels: {
    plantName: "植物名",
    latinName: "学名",
    careNotesSunWaterHardiness: "管理メモ（日当たり、水やり、耐寒性）",
    price: "価格",
    nurseryName: "苗圃の名前",
    plantLabel: "植物ラベル",
    sticksOnThePotOrPokes:
      "鉢に貼るか用土に挿して、お客さまに名前と価格を見せます。",
    bluepointPotSticker: "Bluepoint 鉢用シール",
    bluepointStickInTag: "Bluepoint 挿しラベル",
    careSunWaterHardiness: "管理（日当たり、水やり、耐寒性）",
    logo: "ロゴ",
    benchCard: "ベンチカード",
    standsOnTheSalesBenchTo:
      "販売用のベンチに置き、一歩離れて読めます。育て方とすべての鉢の価格を載せます。",
    bluepointWideSticker: "Bluepoint 幅広シール",
    prices: "価格",
    trayLabel: "トレイラベル",
    goesOnATrayOrPot:
      "トレイや鉢グループに付け、作業を記録するときにスタッフが読み取ります。",
    placeLabel: "場所ラベル",
    goesOnABenchTunnelOr:
      "ベンチ、ハウス、花壇に付け、トレイを動かすときにスタッフが読み取ります。",
    plantPassport: "植物パスポート",
    theSingleBatchUkPlantPassport:
      "苗圃が発行する1ロット用のUK Plant Passportです。AからEは専用の枠に入ります。",
    theUkPlantPassportLayoutIs:
      "UK Plant Passportの体裁はAPHAの規則で決まっています。AからEがはっきり見え、宣伝文と分かれるようにするためです。",
    printsOnAConsignmentBoxOr:
      "出荷の箱や台車に、複数行のUK Plant Passportとして印刷します。",
    thePackagePassportLayoutIsFixed:
      "梱包パスポートの体裁はAPHAの規則で決まっています。複数ページになる場合は、漏れがないようにPDF全体を開きます。",
    small: "小",
    medium: "中",
    large: "大",
    mm: "{width} × {height} mm",
    widthAndHeightMustEachBe:
      "幅と高さは、それぞれ {smallestSize} mm から {largestSize} mm の間にしてください。",
    theBlankEdgesMustLeaveAt:
      "余白を除いて、印刷部分を {smallestPrintable} × {smallestPrintable} mm 以上残してください。",
    most4InchLabelPrintersPrint:
      "4インチのラベルプリンターの多くは印刷幅が最大 {widestPrint} mm なので、{width} mm のラベルは端が切れます。",
    mmOnTheLeft: "左 {left} mm",
    mmOnTheRight: "右 {right} mm",
    mmAtTheTop: "上 {top} mm",
    mmAtTheBottom: "下 {bottom} mm",
    leftBlank: "空白：{blank}。",
    noEdgesAreLeftBlank: "空白にする端はありません。",
    mmIsTightForLinesLong:
      "{printableWidthMm} × {printableHeightMm} mm に {enabledCount} 行はぎりぎりです。長い名前は縮小されます。項目を隠すか、文字を「小」にすると、くっきり印刷できます。",
    mmLeavesPlentyOfRoomFor: {
      other:
        "{printableWidthMm} × {printableHeightMm} mm なら {count} 行に十分な広さです。",
    },
    labelStylesCouldntBeLoadedJust:
      "ラベルの種類を読み込めませんでした。少し待ってからもう一度お試しください。",
    theSampleLabelCouldntBeDrawn:
      "見本のラベルを作成できませんでした。少し待ってからもう一度お試しください。",
    theSampleLabelCouldntBeDrawn2:
      "見本のラベルを作成できませんでした。接続を確認してもう一度お試しください。",
    yourLayoutIsSavedNewLabels:
      "{about}のレイアウトを保存しました。新しいラベルから使われます。",
    pleaseCheckTheSizeItCan:
      "サイズを確認してください。縦横それぞれ {smallestSize} mm から {largestSize} mm で、印刷部分を 15 × 15 mm 以上残します。",
    sampleSentTo: "{about}の見本を {name} に送りました。",
    thatDidntPrint: "印刷できませんでした。",
    couldNotReachTheServerTo:
      "テスト印刷のサーバーにつながりません。接続を確認してもう一度お試しください。",
    labels: "ラベル",
    chooseTheSizeOfEachKind:
      "ラベルの種類ごとに、サイズと載せる内容を選びます。保存したあとに印刷するすべてのラベルに反映されます。",
    goToPrinters: "プリンターへ",
    loadingLabelSettings: "ラベルの設定を読み込んでいます…",
    labelRollsOrPrintersCouldntBe:
      "ラベルロールかプリンターを読み込めなかったため、保存済みのものが表示されないことがあります。",
    whichLabel: "ラベルの種類",
    labelRoll: "ラベルロール",
    noRollChooseASizeInstead: "ロールを使わず、サイズを選ぶ",
    theSizeComesFromTheRoll:
      "サイズはロールで決まるので、このラベルは {size} です。",
    labelSize: "ラベルサイズ",
    suggested: "{preset}（{note}、おすすめ）",
    suggested2: "{preset}（おすすめ）",
    anotherSize: "ほかのサイズ…",
    widthMm: "幅（mm）",
    heightMm: "高さ（mm）",
    measureOneLabelNotTheBacking:
      "台紙ではなく、ラベル1枚を測ってください。幅はロールの横方向です。",
    margins: "余白",
    leaveThePointedEndOfA:
      "挿しラベルのとがった先端は空白にして、用土に入る部分に印刷されないようにします。単位はミリメートルです。",
    left: "左",
    right: "右",
    top: "上",
    bottom: "下",
    textSize: "文字サイズ",
    aLongNameShrinksAutomaticallySo:
      "長い名前は切れないように自動で縮小します。",
    additionalItems: "追加の項目",
    show: "表示",
    addALogoUnderNurseryDetails:
      "ラベルに表示するには、「苗圃の情報」でロゴを追加してください。",
    goToNurseryDetails: "苗圃の情報へ",
    fillInTheNurserysNameUnder:
      "ラベルに表示するには、「苗圃の情報」で苗圃の名前を入力してください。",
    save: "{about}を保存",
    thisIsntSavedYetSoLabels:
      "まだ保存していません。保存するまで、ラベルは今までどおり印刷されます。",
    sending: "送信中…",
    saveAndTestOn: "保存して {name} でテスト",
    testOn: "{name} でテスト",
    openTestPdf: "テスト用PDFを開く",
  },
  features: {
    sensorsAndClimate: "センサーと環境",
    itsOnTurningItOffHides:
      "オンです。オフにすると、「場所」の「環境・温湿度」と「設定」の「センサー」が表示されなくなります。",
    itsOffTurningItOnBrings:
      "オフです。オンにすると、「場所」の「環境・温湿度」と「設定」の「センサー」がまた表示されます。",
    whileItsOffReadingsThatSensors:
      "オフの間、センサーから送られた測定値は受け付けません。",
    placesMap: "場所のマップ",
    itsOnTurningItOffHides2:
      "オンです。オフにすると、場所を追加するときのマップの手順、各場所のページのマップ、「設定」の「マップ」と衛星写真が表示されなくなります。",
    itsOffTurningItOnBrings2:
      "オフです。オンにすると、場所を追加するときのマップの手順、各場所のページのマップ、「設定」の「マップ」と衛星写真がまた表示されます。",
    plantPassports: "英国の植物パスポート",
    itsOnTurningItOffHides3:
      "オンです。オフにすると、トレイのパスポート、パスポートの発行、受領パスポート、サイドバーの「植物パスポート」、「+ 新規」の植物衛生点検と出荷、Xylellaの確認、仕入先のパスポート番号、認可更新のお知らせが表示されなくなります。",
    itsOffTurningItOnBrings3:
      "オフです。オンにすると、トレイのパスポート、パスポートの発行、受領パスポート、サイドバーの「植物パスポート」、「+ 新規」の植物衛生点検と出荷、Xylellaの確認、仕入先のパスポート番号、認可更新のお知らせがまた表示されます。",
    motherPlants: "親株",
    itsOnTurningItOffHides4:
      "オンです。オフにすると、「植物」の「親株」と、「新規ロット」で挿し木の親株を選ぶ欄が表示されなくなります。",
    itsOffTurningItOnBrings4:
      "オフです。オンにすると、「植物」の「親株」と、「新規ロット」で挿し木の親株を選ぶ欄がまた表示されます。",
    mothersAlreadyRecordedStillShowOn:
      "記録済みの親株は、ロットにそのまま表示されます。",
    jobs: "作業予定",
    itsOnTurningItOffHides5:
      "オンです。オフにすると、「作業を記録」の予定作業、すべての作業の一覧、遅れている作業のお知らせが表示されなくなります。",
    itsOffTurningItOnBrings5:
      "オフです。オンにすると、「作業を記録」の予定作業、すべての作業の一覧、遅れている作業のお知らせがまた表示されます。",
    tradeInvoices: "売上請求書",
    itsOnTurningItOffHides6:
      "オンです。オフにすると、「販売」の「売上請求書」、期限を過ぎた請求書のお知らせ、「出荷」の請求済みの植物が表示されなくなります。",
    itsOffTurningItOnBrings6:
      "オフです。オンにすると、「販売」の「売上請求書」、期限を過ぎた請求書のお知らせ、「出荷」の請求済みの植物がまた表示されます。",
    supplierInvoices: "仕入請求書",
    itsOnTurningItOffHides7:
      "オンです。オフにすると、「仕入れ」の「仕入請求書」と仕入先への未払い額が表示されなくなります。",
    itsOffTurningItOnBrings7:
      "オフです。オンにすると、「仕入れ」の「仕入請求書」と仕入先への未払い額がまた表示されます。",
    batchPhotos: "ロットの写真",
    itsOnTurningItOffHides8:
      "オンです。オフにすると、トレイ、「ロット編集」、追跡レポートの写真が表示されなくなります。",
    itsOffTurningItOnBrings8:
      "オフです。オンにすると、トレイ、「ロット編集」、追跡レポートの写真がまた表示されます。",
    askHortiplannerAi: "Hortiplanner に質問（AI）",
    itsOnTurningItOffHides9:
      "オンです。オフにすると、すべての「Hortiplanner に質問」と「設定」の「AIアシスタント」が表示されなくなります。",
    itsOffTurningItOnBrings9:
      "オフです。オンにすると、すべての「Hortiplanner に質問」と「設定」の「AIアシスタント」がまた表示されます。",
    itAlsoNeedsAnOpenrouterKey:
      "質問するには、そこにOpenRouterのキーも必要です。",
    costs: "原価",
    itsOnTurningItOffHides10:
      "オンです。オフにすると、各トレイの「原価と売上」、トレイと「新規ロット」で種子や植物の費用を尋ねる欄、「未入力の原価」、「経営数値」の植物の原価と売上、「種子庫」の鉢上げ費用、「鉢サイズ」、原価のないロットのお知らせが表示されなくなります。",
    itsOffTurningItOnBrings10:
      "オフです。オンにすると、各トレイの「原価と売上」、トレイと「新規ロット」で種子や植物の費用を尋ねる欄、「未入力の原価」、「経営数値」の植物の原価と売上、「種子庫」の鉢上げ費用、「鉢サイズ」、原価のないロットのお知らせがまた表示されます。",
    whileItsOffACostAlready:
      "オフの間も、スマートフォンで送信待ちの費用は、送信すると保存されます。",
    salesFromTrays: "トレイからの販売",
    itsOnTurningItOffHides11:
      "オンです。オフにすると、トレイの「販売」が表示されなくなります。",
    itsOffTurningItOnBrings11:
      "オフです。オンにすると、トレイの「販売」がまた表示されます。",
    salesAlreadyRecordedStillShowIn:
      "記録済みの販売は、各トレイの履歴と追跡レポートに引き続き表示されます。スマートフォンで送信待ちの販売も、送信すると保存されます。",
    sharedDevices: "共用端末",
    itsOnTurningItOffHides12:
      "オンです。オフにすると、「設定」の「共用端末」と、「マイアカウント」と「スタッフ」の共用端末のPINが表示されなくなります。",
    itsOffTurningItOnBrings12:
      "オフです。オンにすると、「設定」の「共用端末」と、「マイアカウント」と「スタッフ」の共用端末のPINがまた表示されます。",
    whileItsOffADeviceAlready:
      "オフの間、共用端末として設定済みの端末には通常のサインイン画面が表示されます。",
    thatCouldntBeChangedPleaseTry:
      "変更できませんでした。もう一度お試しください。",
    features: "機能",
    turnOffWhatTheNurseryDoesnt:
      "苗圃で使わないものをオフにすると、誰にも表示されません。オンに戻すまで、すべての画面で全員に表示されません。記録が消えることはありません。",
    theseRulesAreForNurseries:
      "これはイングランドとウェールズの苗圃向けの規則です。散布の記録は常に残ります。オフの間は、「植物」の「防除・施肥の一覧」で見られます。",
    passportsHeldByPlantHealthHold:
      "植物検疫保留の植物がある間は、植物パスポートをオフにできません。対象は「植物衛生台帳」で確認できます。保留が終わればオフにできます。",
  },
  about: {
    bsd2Clause: "BSD 2条項",
  },
  apiAccess: {
    yourApiTokensCouldNotBe: "APIトークンを読み込めませんでした。",
    yourBrowserCouldNotCopyThat:
      "自動でコピーできませんでした。文字を選んでコピーしてください。",
    pleaseGiveThisTokenAName:
      "何に使うトークンかわかるように名前を付けてください。",
    thatTokenCouldNotBeCreated:
      "トークンを作成できませんでした。もっと短い名前にして、もう一度お試しください。",
    thatTokenCouldNotBeCreated2:
      "トークンを作成できませんでした。もう一度お試しください。",
    revokeAnythingUsingThisTokenWill:
      "「{name}」を無効にしますか？このトークンを使っているものは、すぐに接続できなくなります。",
    thatTokenCouldNotBeRevoked:
      "トークンを無効にできませんでした。もう一度お試しください。",
    hasBeenRevokedAndCanNo: "「{name}」を無効にしました。もう使えません。",
    apiAccess: "APIアクセス",
    apiTokensLetAiAgentsAnd:
      "APIトークンを使うと、AIエージェントやスクリプトが、内蔵のMCPエンドポイントかREST APIを通じて、オーナーのアカウントでHortiplannerに接続できます。変更はすべて苗圃の変更履歴に残ります。サインイン情報、スタッフ、苗圃の設定、AI・センサー・地図のキー、共用端末、ほかのトークンには接続できません。どのトークンでも顧客、売上請求書、仕入請求書、金額、書き出しデータを読めるので、信頼できるツールにだけ渡してください。",
    mcpEndpoint: "MCPエンドポイント",
    authorizationBearer: "Authorization: Bearer",
    pointYourAiClientAtThis:
      "AIクライアントにこのStreamable HTTPのアドレスを設定し、トークンを {authorizationBearer} ヘッダーで送ってください。",
    copiedMcpAddress: "MCPアドレスをコピーしました",
    copyMcpAddress: "MCPアドレスをコピー",
    yourNewTokenFor: "{name} の新しいトークン",
    copyThisTokenNowBecauseIt:
      "この欄を閉じるかページを離れると、トークンは二度と表示されません。今コピーして、パスワードと同じように安全な場所に保管してください。",
    copiedToken: "トークンをコピーしました",
    copyToken: "トークンをコピー",
    iHaveSavedIt: "保存しました",
    loadingApiTokens: "APIトークンを読み込んでいます…",
    createAToken: "トークンを作成",
    name: "名前",
    aiAgent: "AIエージェント",
    accessLevel: "アクセス権",
    readOnly: "読み取りのみ",
    readAndWrite: "読み取りと書き込み",
    aReadOnlyTokenCannotChange:
      "読み取りのみのトークンは何も変更できませんが、MCPとREST APIのGETを通じて、オーナーのアカウントで苗圃のすべての記録を読めます。顧客、売上請求書、仕入請求書、金額、全データの書き出しも含みます。",
    aReadAndWriteTokenCan:
      "読み取りと書き込みのトークンは、苗圃のすべての記録（顧客、売上請求書、仕入請求書、金額、全データの書き出しを含む）を読み、MCPで仕入先、ロゴ、植物、種袋、仕入先の紐づけを補い、オーナーのREST APIで記録を更新できます。",
    createApiToken: "APIトークンを作成",
    activeTokens: "有効なトークン",
    youHaveNoActiveApiTokens:
      "有効なAPIトークンはまだありません。AIエージェントやスクリプトをつなぐときに、フォームで作成してください。",
    thisTokenStartsWith: "このトークンの先頭は {text} です。",
    youCreatedItAndItWas: "作成日時：{createdAt}、最後の使用：{lastUsedAt}。",
    youCreatedItAndItHas: "作成日時：{createdAt}、まだ使われていません。",
    revokeToken: "トークンを無効にする",
    revokedTokens: "無効にしたトークン",
    revoked: "無効",
    thisTokenStartedWith: "このトークンの先頭は {text} でした。",
    itHadReadAndWriteAccess:
      "読み取りと書き込みができました。作成日時：{createdAt}、無効にした日時：{revokedAt}。",
    itHadReadOnlyAccessWas:
      "読み取りのみでした。作成日時：{createdAt}、無効にした日時：{revokedAt}。",
  },
  confirmSignIn: {
    pleaseEnterYourPassword: "パスワードを入力してください。",
    tooManyWrongTriesWait15:
      "間違いが続いたため、15分待ってからもう一度お試しください。",
    thatPasswordIsntRightPleaseTry:
      "パスワードが違います。もう一度お試しください。",
    youSignedInByTappingYour:
      "名前のタップか共用端末でサインインしたため、ここではパスワードを確認できません。サインアウトして、パスワードかパスキーでサインインしてください。",
    thisAccountDoesntHaveAPassword:
      "このアカウントにはパスワードがありません。サインアウトして、パスキーか外部サインインでサインインし直してください。",
    thisSessionCantConfirmYourPassword:
      "ここではパスワードを確認できません。サインアウトしてサインインし直してください。",
    weCouldntConfirmYourPasswordJust:
      "パスワードを確認できませんでした。もう一度お試しください。",
    youSignedInByTappingYour2:
      "名前のタップか共用端末でサインインしたため、パスワード、スタッフの権限、重要な設定は変更できません。サインアウトして、パスワードかパスキーでサインインしてください。",
    itsMoreThanTenMinutesSince:
      "サインインから10分以上たったため、本人確認が必要です。続けるにはパスワードを入力してください。",
    yourPassword: "パスワード",
    checking: "確認しています…",
    confirmAndCarryOn: "確認して続ける",
    itsMoreThanTenMinutesSince2:
      "サインインから10分以上たったため、本人確認が必要です。サインアウトしてサインインし直し、もう一度お試しください。",
  },
  dataAndBackups: {
    backupDetailsCouldntBeLoadedJust:
      "バックアップの情報を読み込めませんでした。少し待ってからもう一度お試しください。",
    theExampleDataCouldntBeLoaded: "サンプルデータを読み込めませんでした。",
    theExampleDataHasBeenLoaded:
      "サンプルデータを読み込みました。どの画面にも内容が入ったので、見て回ってください。",
    dataAndBackups: "データとバックアップ",
    checkingBackupsAndData: "バックアップとデータを確認しています…",
    backups: "バックアップ",
    checking: "確認しています…",
    hortiplannerHasntHeardFromItsBackups:
      "バックアップからの連絡がまだありません。",
    onANewServerThatsExpected:
      "新しいサーバーでは、最初の1時間ごとのバックアップが終わるまでは正常です。続く場合は、サーバーの管理者に確認してください。",
    backupsAreRunning: "バックアップは動いています。",
    backupsMayHaveStoppedRecordsArent:
      "バックアップが止まっているかもしれません。直るまで記録は保護されないため、サーバーの管理者に知らせてください。",
    lastBackup: "最後のバックアップ",
    none: "なし",
    lastCopiedAway: "最後の外部コピー",
    theServerBacksHortiplannerUpAnd:
      "サーバーはHortiplannerをバックアップし、別のコンピューターにコピーします。どちらかが2時間以上遅れると、ホーム画面に表示します。",
    takeEverythingOut: "すべて取り出す",
    thisDownloadsEveryRecordAtOnce:
      "植物、ロット、トレイ、行った作業、仕入請求書、売上請求書、パスポート、出荷などの記録を、それぞれ表計算ファイルにしてまとめてダウンロードします。写真はバックアップに残ります。",
    downloadEverything: "すべてダウンロード",
    exampleData: "サンプルデータ",
    thisAddsMadeUpPlantsBatches:
      "架空の植物、ロット、場所、仕入先、仕入れ、請求書を追加します。本物の記録を入れる前に、どの画面も入力済みの状態で確認できます。",
    loadExampleData: "サンプルデータを読み込む",
    hortiplannerAlreadyHasPlantsOrBatches:
      "Hortiplanner にはすでに植物またはロットがあるため、サンプルデータは追加できません。先に下の「最初からやり直す」で空にしてください。",
    hortiplannerIsKeepingRealRecordsSo:
      "Hortiplanner に実際の記録があるため、サンプルデータと「最初からやり直す」はオフになっています。植物パスポートの記録は3年間の保存が必要です。",
  },
  emailSettings: {
    theEmailSettingsCouldntBeLoaded: "メール設定を読み込めませんでした。",
    weekly: "毎週",
    theSmtpPortMustBeA: "SMTPポートは1から65535までの整数にしてください。",
    theseDigestEmailAddressesDoNot:
      "次のまとめメールの宛先が正しくないようです：{invalid}",
    thoseEmailSettingsCouldNotBe: "メール設定を保存できませんでした。",
    theSavedSmtpPasswordHasBeen: "保存済みのSMTPパスワードを消去しました。",
    yourEmailAndAlertSettingsHave: "メールとお知らせの設定を保存しました。",
    yourOutgoingMailSettingsHaveBeen: "送信メールの設定を保存しました。",
    saveYourEmailSettingsFirstThen:
      "先にメール設定を保存してから、テストを送ってください。",
    enterAnEmailAddressToSend: "テストメールの送り先を入力してください。",
    couldNotSendTheTestEmail: "テストメールを送信できませんでした。",
    testEmailSentTo: "{recipients} にテストメールを送信しました（{sentAt}）。",
    couldNotSendTheAlertDigest: "お知らせのまとめを送信できませんでした。",
    alertDigestSentTo:
      "{recipients} にお知らせのまとめを送信しました（{sentAt}）。",
    emailAlerts: "メールと通知",
    connectAnOutgoingMailServerSo:
      "送信メールサーバーを接続すると、やることの一覧を毎日または毎週メールで受け取り、植物衛生のチェックリストをほかの人に送れます。",
    loadingEmailSettings: "メール設定を読み込んでいます…",
    emailDisabledTrue: "Email:Disabled=true",
    sendingEmailIsTurnedOffOn:
      "このサーバーでは、環境設定（{emailDisabledTrue}）によりメール送信がオフになっています。オンに戻すまでメールは送られません。",
    outgoingMailIsCurrentlyUsingThe:
      "送信メールは現在、サーバーの環境設定を使っています。下で保存すると、代わりに苗圃のSMTP情報を使います。",
    outgoingMailSmtp: "送信メール（SMTP）",
    smtpMailServer: "SMTPメールサーバー",
    smtpHost: "SMTPホスト",
    smtpExampleCom: "smtp.example.com",
    port: "ポート",
    security: "セキュリティ",
    smtpSecurity: "SMTPのセキュリティ",
    starttlsPort587: "StartTLS（ポート587）",
    sslOnConnectPort465: "接続時にSSL（ポート465）",
    unencryptedLocalRelayOnly: "暗号化なし（ローカル中継のみ）",
    usernameOptional: "ユーザー名（任意）",
    nurseryExampleCom: "nursery@example.com",
    password: "パスワード",
    enterThePasswordAgainOrClear:
      "パスワードを入力し直すか、保存済みのパスワードを消去してください。",
    leaveBlankToKeepIt: "変更しない場合は空欄のままにします。",
    enterSmtpPassword: "SMTPパスワードを入力",
    passwordSaved: "パスワードは保存済みです。",
    noPasswordSavedYet: "パスワードはまだ保存されていません。",
    clearSavedPassword: "保存済みのパスワードを消去",
    fromAddress: "差出人アドレス",
    fromNameOptional: "差出人名（任意）",
    yourNurseryName: "苗圃の名前",
    saving: "保存中…",
    saveEmailSettings: "メール設定を保存",
    sendATestEmail: "テストメールを送る",
    sendAQuickTestMessageTo:
      "メールサーバーの設定が正しいか、短いテストメールを送って確認します。",
    testRecipient: "テストの送り先",
    ownerExampleCom: "owner@example.com",
    sendingTest: "テストを送信中…",
    sendTestEmail: "テストメールを送信",
    sendingEmailIsTurnedOffOn2:
      "このサーバーではメール送信がオフになっています。",
    scheduledAlertInspectionDigests: "お知らせと点検のまとめの定期送信",
    scheduledAlertDigests: "お知らせのまとめの定期送信",
    emailAutomaticAlertsAndInspectionSummaries:
      "自動のお知らせと点検のまとめをメールで送る",
    howOften: "頻度",
    digestFrequency: "まとめの頻度",
    daily: "毎日",
    digestRecipients: "まとめの宛先",
    ownerExampleComColleagueExampleCom:
      "owner@example.com, colleague@example.com",
    add: "{name}を追加",
    lastDigestSent: "前回のまとめは {lastDigestSentAt} に送信しました。",
    yourScheduledDigestSettingsHaveBeen:
      "まとめの定期送信の設定を保存しました。",
    saveDigestSettings: "まとめの設定を保存",
    sendingDigest: "まとめを送信中…",
    sendDigestNow: "まとめを今すぐ送信",
    recentEmailsSent: "最近送信したメール",
    noEmailsHaveBeenSentFrom: "Hortiplanner からはまだメールを送っていません。",
    sent: "送信済み",
    failed: "失敗",
    to: "宛先：{recipients}",
    connectAMailServerForAlerts:
      "送信メールサーバーを接続すると、やることの一覧を毎日または毎週メールで受け取れます。",
  },
  externalSignIn: {
    enterAnHttpsAddressAClient:
      "httpsアドレス、クライアントID、クライアントシークレットを入力してください。",
    hortiplannerCouldntReachThatProviderCheck:
      "そのプロバイダーに接続できませんでした。アドレスを確認してください。",
    thatAddressAnsweredButAsA:
      "そのアドレスからは別のプロバイダーとして応答がありました。発行者（issuer）の正確なアドレスを使ってください。",
    giveAnOwnerAPasswordOr:
      "先にオーナーの誰かにパスワードかパスキーを設定してください。そうしないと、オーナー権限のある人が誰も入れなくなります。",
    staffLoginSettingsCouldntBeLoaded:
      "スタッフ用ログインの設定を読み込めませんでした。少し待ってからもう一度お試しください。",
    savedThisAppliesStraightAway: "保存しました。すぐに反映されます。",
    thatDidntSavePleaseTryAgain:
      "保存できませんでした。もう一度お試しください。",
    everyoneWillNeedToConnectTheir:
      "全員がスタッフ用ログインをつなぎ直す必要があります。この方法だけでサインインしている人は入れなくなるかもしれません。続けますか？",
    staffLogin: "スタッフ用ログイン",
    thisLetsStaffSignInWith:
      "Authentik などの OpenID Connect プロバイダーの共通ログインで、スタッフがサインインできるようにします。Hortiplanner のパスキー、パスワード、共用端末のPINもこれまでどおり使えます。",
    loadingStaffLoginSettings: "スタッフ用ログインの設定を読み込んでいます…",
    offerThisOnTheSignIn: "サインイン画面に表示する",
    providerAddress: "プロバイダーのアドレス",
    httpsAuthExampleComApplicationO:
      "https://auth.example.com/application/o/hortiplanner/",
    clientId: "クライアントID",
    clientSecret: "クライアントシークレット",
    enterTheClientSecret: "クライアントシークレットを入力",
    nameOnTheButton: "ボタンに表示する名前",
    groupThatGetsOwnerRightsOptional: "オーナー権限を持つグループ（任意）",
    redirectAddress: "リダイレクト先アドレス",
    addThisToTheApplicationAt:
      "プロバイダー側のアプリケーションにこのアドレスを追加してください。",
    theseComeFromTheServersSettings:
      "ここで保存するまでは、サーバーの設定の値を使います。",
  },
  labelCanvasEditor: {
    lavenderHidcote: "ラベンダー 'Hidcote'",
    lavandulaAngustifolia: "Lavandula angustifolia",
    fullSunLowWaterHardyH5: "日なた · 水やり少なめ · 耐寒性あり（H5）",
    min100MmRem: "min(100%, {width}mm, {value}rem)",
    preview: "プレビュー",
    dragLinesOnThisOrUse:
      "{stockFormLabel}の行をドラッグするか、下の一覧で表示、非表示、並べ替えができます。",
    thisLayoutIsFixedByApha:
      "A欄からE欄がはっきり分かれるよう、このレイアウトはAPHAの規則で決まっています。",
    thisIsHowTheLabelWill: "ロールに印刷するとこのように見えます。",
    previewMode: "プレビューの種類",
    arrangeTheFields: "項目を並べる",
    exactPrintPreview: "印刷どおりのプレビュー",
    chooseASizeAndBlankEdges:
      "このラベルを表示するには、15 × 15 mm 以上残るようにサイズと余白を選んでください。",
    n0Mm: "0 mm",
    safeMm: "余白（{top} mm）",
    soilTip: "先端",
    safe: "余白",
    header: "見出し",
    logo: "[ロゴ]",
    previewLinesInside: "プレビューの行：{labelTitle}",
    prices: "価格",
    n9Cm350: "9 cm £3.50",
    flipTipSideLeftToRight: "先端の向きを変える（左から右へ）",
    flipTipSideRightToLeft: "先端の向きを変える（右から左へ）",
    itemsOnThisLabelTopTo: "このラベルの項目（上から順）",
    hidden: "非表示",
    hide: "{fieldLabel}を隠す",
    show: "{fieldLabel}を表示",
    moveUp: "{fieldLabel}を上へ",
    moveDown: "{fieldLabel}を下へ",
    aSampleAsItWillPrint: "印刷どおりの見本：{labelTitle}",
    tipSafeMm: "先端の余白（{right} mm）",
    sampleShownLargerThanActualSize:
      "見本：{labelTitle}、{size}（実物より大きく表示）",
    shadedEdgeStaysBlankForThe:
      "網かけの部分は土に挿す先端なので、何も印刷しません。",
    drawingASample: "見本を作成中…",
  },
  labelRolls: {
    labelRollsCouldntBeLoadedJust:
      "ラベルロールを読み込めませんでした。少し待ってからもう一度お試しください。",
    theChangesToAreSaved: "{name} の変更を保存しました。",
    isAddedChooseItOnThe:
      "{name} を追加しました。取り付けたら、プリンターの「調整とテスト」で選んでください。",
    youAlreadyHaveARollWith:
      "同じ名前のロールがすでにあります。別の名前にしてください。",
    pleaseCheckTheSizesWidthAnd:
      "サイズを確認してください。幅と高さは15〜300 mm、余白を除いて15 × 15 mm 以上の印刷面が必要です。",
    removeWillThenHaveNoRoll:
      "{name} を削除しますか？次のプリンターはロール未選択になります：{holders}",
    remove: "{name} を削除しますか？",
    isRemoved: "{name} を削除しました。",
    couldntBeRemovedPleaseTryAgain:
      "{name} を削除できませんでした。もう一度お試しください。",
    darkness: "濃さ {darkness}",
    speedInchesASecond: "速度 毎秒 {speedIps} インチ",
    mmCore: "紙管 {coreMm} mm",
    change: "{name}を変更",
    addARoll: "ロールを追加",
    startFromARollWeAlready: "登録済みの市販ロールから始める",
    choosingOneFillsInTheForm:
      "選ぶと下のフォームに入力されます。追加する前に自由に変更できます。",
    rollName: "ロール名",
    labelShape: "ラベルの形",
    widthAcrossTheRollMm: "ロールの横方向の幅（mm）",
    heightAlongTheRollMm: "ロールの送り方向の高さ（mm）",
    edgesToLeaveBlankMm: "空けておく余白（mm）",
    aStickInTagNeedsIts:
      "挿しラベルは、名前と価格が用土の上に出るよう、とがった先端を空けておく必要があります。Bluepoint の 98 × 25 mm のラベルでは 25 mm です。",
    left: "左",
    right: "右",
    top: "上",
    bottom: "下",
    howThePrinterFindsEachLabel: "ラベルの位置の見つけ方",
    gap: "すき間",
    gapOrMarkSizeMm: "すき間またはマークの大きさ（mm）",
    printMethod: "印刷方式",
    moreAboutThisRollOptional: "このロールの詳細（任意）",
    darknessSpeedAndCoreSizeAre:
      "濃さ、速度、紙管のサイズは任意なので、空欄でもかまいません。ちょうどよい濃さは、プリンターの「調整とテスト」で見つけられます。",
    ribbonToUseOptional: "使用するリボン（任意）",
    resin110Mm300M: "レジン、110 mm × 300 m",
    darkness0To30Optional: "濃さ、0〜30（任意）",
    speedInInchesASecond1: "速度（毎秒インチ）、1〜12（任意）",
    n3Or4: "3 または 4",
    coreSizeInMmOptional: "紙管のサイズ（mm、任意）",
    n76Or45: "76 または 45",
    notesOptional: "メモ（任意）",
    saveTheRoll: "ロールを保存",
    addTheRoll: "ロールを追加",
    labelRolls: "ラベルロール",
    labelRolls2: "ラベルロール",
    keepTheRollsYouBuyHere:
      "購入するロールをここに登録すると、ラベルがそのサイズに合わせて作られます。取り付けたら、そのプリンターの「調整とテスト」で選んでください。",
    goToPrinters: "プリンターへ",
    loadingLabelRolls: "ラベルロールを読み込んでいます…",
    yourLabelRolls: "登録したラベルロール",
    loadedIn: "取り付け先：{holders}",
    remove2: "{name} を削除",
    youHaventAddedAnyRollsYet:
      "ロールはまだありません。「ロールを追加」を選ぶと、登録済みの市販ロールから始めるか、自分でサイズを入力できます。",
  },
  mapSettings: {
    mapSettingsCouldntBeLoadedJust:
      "マップ設定を読み込めませんでした。少し待ってからもう一度お試しください。",
    replaceThePicturePlacesDrawnOn:
      "画像を差し替えますか？描いた場所の輪郭はそのまま残ります。新しい画像で苗圃の写り方が違う場合は、描き直してください。",
    thatPictureCouldntBeUsedUse:
      "その画像は使えませんでした。JPEG、PNG、WebP の写真か図面を使ってください。",
    thePictureHasBeenSavedAnd:
      "画像を保存しました。場所はこの画像の上に描かれます。",
    thatChangeCouldntBeSavedJust:
      "変更を保存できませんでした。もう一度お試しください。",
    placesAreDrawnOnYourPicture: "場所はあなたの画像の上に描かれます。",
    placesAreDrawnOnTheMap: "場所は地図の上に描かれます。",
    removeThePicturePlacesDrawnOn:
      "画像を削除しますか？描いた場所の記録は残り、画像を追加するとまた表示されます。",
    thePictureCouldntBeRemovedJust:
      "画像を削除できませんでした。もう一度お試しください。",
    thePictureHasBeenRemovedSo:
      "画像を削除しました。場所は地図の上に描かれます。",
    theSatelliteKeyHasBeenSaved:
      "衛星画像のキーを保存しました。場所のマップで使われます。",
    theSatelliteKeyHasBeenRemoved:
      "衛星画像のキーを削除しました。場所のマップには道路地図が表示されます。",
    thatDoesntLookLikeAnEsri: "Esri のキーではないようです。",
    map: "マップ",
    thisSetsThePictureBehindThe:
      "「場所」のマップで、苗圃の場所を描くときの背景画像を設定します。",
    loadingMapSettings: "マップ設定を読み込んでいます…",
    placesAreDrawnOnYourOwn: "場所はあなたの画像の上に描かれています。",
    theMapIsShowingSatellitePictures:
      "マップには Esri の衛星画像が表示されています。",
    theMapIsShowingAStreet:
      "マップには OpenStreetMap の道路地図が表示されています。温室の形に沿って描くには、衛星画像のキーか自分の画像を追加してください。",
    satellitePictures: "衛星画像",
    theMapUnderPlacesShowsSatellite:
      "無料のキーがあれば、「場所」のマップに Esri の衛星画像が表示されます。ない場合は道路地図が表示されます。",
    gettingAKey: "キーの取得方法",
    signUpForAFreeArcgis:
      "ArcGIS Location Platform の無料アカウントを作ります。",
    goToArcgis: "ArcGIS を開く",
    createAnApiKeyAndTick:
      "APIキーを作り、ベースマップの権限と、住所で場所を探すためのジオコーディングにチェックを入れます。",
    limitItToThisAddressSo:
      "ほかで使われないよう、このアドレス（{origin}）だけに制限します。",
    pasteItHereTheFreeAllowance:
      "ここに貼り付けます。無料枠は苗圃で使う量よりずっと多いです。",
    esriApiKey: "Esri APIキー",
    saveKey: "キーを保存",
    removeKey: "キーを削除",
    pasteAnEsriApiKeyAbove: "先に上に Esri APIキーを貼り付けてください。",
    yourOwnPicture: "自分の画像",
    noKeyUploadAnAerialPhoto:
      "キーがない場合は、航空写真、ドローン写真、苗圃の図面をアップロードして、その上に場所を描けます。画像と地図は位置が合わないため、それぞれに描いた場所は別々に保存されます。",
    theNurseryFromAboveAsPlaces: "場所を描くための、上から見た苗圃",
    drawPlacesOn: "場所を描く背景",
    satelliteMap: "衛星地図",
    streetMap: "道路地図",
    thisPicture: "この画像",
    replaceThePicture: "画像を差し替える",
    uploadAPicture: "画像をアップロード",
    removeThePicture: "写真を外す",
  },
  nurseryDetails: {
    theNurserysDetailsCouldntBeLoaded: "苗圃の情報を読み込めませんでした。",
    theNurserysDetailsHaveBeenSaved: "苗圃の情報を保存しました。",
    aPlantHealthRegistrationNumberIs:
      "植物検疫登録番号がすでに保存されているため、消去しませんでした。ページを再読み込みすると確認できます。",
    thoseDetailsCouldntBeSaved: "情報を保存できませんでした。",
    theLogoMustBeAPng: "ロゴは2 MB未満のPNGかJPEGの画像にしてください。",
    theNurserysLogoHasBeenUpdated: "苗圃のロゴを更新しました。",
    theLogoCouldntBeRemovedPlease:
      "ロゴを削除できませんでした。もう一度お試しください。",
    theNurserysLogoHasBeenRemoved: "苗圃のロゴを削除しました。",
    nurseryDetails: "苗圃の情報",
    theseAreShownOnInvoicesLabels:
      "請求書、ラベル、植物パスポートに表示されます。",
    loadingTheNurserysDetails: "苗圃の情報を読み込んでいます…",
    theNursery: "苗圃",
    name: "名前",
    soleTradersShouldIncludeTheirOwn:
      "個人事業主は屋号に加えて本人の名前も入れてください。会社は登記上の会社名を使ってください。",
    address: "住所",
    phone: "電話",
    email: "メール",
    website: "ウェブサイト",
    plantHealthRegistrationNumber: "植物検疫登録番号",
    vatNumber: "VAT番号",
    registeredForVatSoInvoicesCharge: "VAT登録済み（請求書にVATを加算）",
    daysCustomersHaveToPay: "お客様の支払期限（日数）",
    howCustomersShouldPayYouOptional: "お客様の支払い方法（任意）",
    accountNameSortCodeAndAccount:
      "口座名義、銀行コード、口座番号、または希望する支払い方法",
    printedOnEveryInvoiceYouIssue: "今後発行するすべての請求書に印刷されます。",
    countSpendingOnItemsThatArent: "苗圃用ではない品物の支出も数える",
    doYouSellPlantsToBusinesses:
      "植物を事業者へ、またはインターネット、電話、郵便で販売しますか？",
    yesToBusinessesByPostCourier:
      "はい、または10マイル（16 km）を超える自社の別の敷地へ植物を運びます",
    noOnlyInPersonToHome: "いいえ、趣味の園芸家に対面で売るだけです",
    areYouAuthorisedByAphaTo:
      "英国の植物パスポートを発行する許可を APHA から受けていますか？",
    inEnglandAndWalesThisIs:
      "イングランドとウェールズでは、APHA での手続きが2つに分かれています。まず事業者として登録し、次に植物パスポートを発行する許可を申請します。eDomero でのオンライン登録は無料です（紙の申請書 AppAUTH は £20.66）。年次検査の料金は15分ごとに £61.58（最低 £123.16）です。",
    yesAphaHasAuthorisedUsTo:
      "はい、英国の植物パスポートを発行する許可を APHA から受けています",
    notYet: "まだです",
    imNotSure: "わかりません",
    hortiplannerWontIssueUkPlantPassports:
      "上で APHA の許可を確認するまで、Hortiplanner は英国の植物パスポートを発行しません。",
    registerAsAnOperatorGovUk: "事業者として登録する（GOV.UK、英語）",
    issuingPassportsGuideGovUk: "パスポート発行の手引き（GOV.UK、英語）",
    plantHealthAuthorisationRenewsOn: "植物検疫の許可の更新日",
    noRenewalDate: "更新日なし",
    hortiplannerRemindsYouSixWeeksBefore:
      "検査の予約が間に合うよう、6週間前にお知らせします。",
    removeThePlantHealthRegistrationNumber:
      "植物検疫登録番号（{savedRegistrationNumber}）を削除しますか？番号がないと植物パスポートを発行できません。",
    removeItAndSave: "削除して保存",
    keep: "{savedRegistrationNumber} を残す",
    saveDetails: "詳細を保存",
    logo: "ロゴ",
    theNurserysLogo: "苗圃のロゴ",
    aOneColourLogoPrintsBest:
      "感熱式のラベルプリンターでは、1色のロゴが最もきれいに印刷されます。",
    changeTheLogo: "ロゴを変更",
    addALogo: "ロゴを追加",
    removeTheLogo: "ロゴを削除",
    shownOnInvoicesAndLabels: "請求書とラベルに表示されます。",
    anOrderTakenOnlineCounts:
      "インターネット、電話、郵便で受けた注文は、自分で届ける場合も含みます。",
  },
  printerAdjust: {
    thisPrintersSettingsCouldntBeLoaded:
      "このプリンターの設定を読み込めませんでした。少し待ってからもう一度お試しください。",
    thePrinterCouldntDoThatPlease:
      "プリンターで実行できませんでした。プリンターを確認して、もう一度お試しください。",
    isLoadedAndThePrinterNow:
      "{name} を選びました。プリンターはこのロールの設定を使います。ロールを取り付けたら、センサーを調整してください。",
    noRollIsChosenNowSo:
      "ロールが選ばれていないため、テスト印刷には「ラベル」に保存したサイズを使います。",
    theRollCouldntBeChangedPlease:
      "ロールを変更できませんでした。もう一度お試しください。",
    thePrinterIsFeedingAFew:
      "ラベルの先頭を見つけるため、プリンターが数枚送っています。止まったら、位置合わせ用の目盛りを印刷してください。",
    theSensorsCouldntBeCalibratedPlease:
      "センサーを調整できませんでした。プリンターを確認して、もう一度お試しください。",
    thatDidntPrintPleaseCheckThe:
      "印刷できませんでした。プリンターを確認して、もう一度お試しください。",
    printTheRulerAgainToCheck: "{x}もう一度目盛りを印刷して確認してください。",
    thePrintPositionCouldntBeSaved:
      "印刷位置を保存できませんでした。もう一度お試しください。",
    thePositionIsSavedPrintThe:
      "位置を保存しました。{x}もう一度目盛りを印刷して確認してください。",
    pleaseCheckThoseNumbersPrintingCan:
      "数値を確認してください。印刷位置は左右に25 mm、上下に {mostDown} mm まで動かせます。",
    theSpeedIsSaved: "速度を保存しました",
    thePrintersOwn: "プリンター本体の設定",
    theDarknessIsNow: "濃さは {level} になりました",
    andItsKeptFor: "{what}。{name} の設定として残ります。",
    pleaseCheckThoseNumbersDarknessCan:
      "数値を確認してください。濃さは0〜{darkest}、速度は毎秒1〜12インチです。",
    thePrinterSettingsAreSavedCalibrate:
      "プリンターの設定を保存しました。ラベルの見つけ方を変えた場合は、センサーを調整し直してください。",
    pleaseCheckTheGapItCan: "すき間を確認してください。0〜25 mm にできます。",
    removeItsLabelsWillOpenAs:
      "{name} を削除しますか？別のプリンターに割り当てるまで、このプリンターのラベルはPDFで開きます。",
    thePrinterCouldntBeRemovedPlease:
      "プリンターを削除できませんでした。もう一度お試しください。",
    adjustAndTest: "{name} の調整とテスト",
    adjustAndTest2: "調整とテスト",
    adjustingAndTestingAPrinter: "プリンターの調整とテスト",
    loadingPrinterSettings: "プリンターの設定を読み込んでいます…",
    workThroughTheseInOrderWhen:
      "プリンターが新しいときやロールを替えたときは、順番に進めてください。その後は必要なところだけ使えます。",
    isItReady: "準備はできていますか？",
    hortiplannerAsksThePrinterHowIt:
      "ラベルを使わずに、プリンターの状態を確認します。",
    checking: "確認しています…",
    checkThePrinter: "プリンターを確認",
    resumePrinting: "印刷を再開",
    itsAPrintingDotsAnInch:
      "機種は {model}、1インチあたり {dotsPerInch} ドット、ファームウェアは {firmware} です。",
    itsAPrintingDotsAnInch2:
      "機種は {model}、1インチあたり {dotsPerInch} ドットです。",
    itsAWithFirmware: "機種は {model}、ファームウェアは {firmware} です。",
    itsA: "機種は {model} です。",
    itAnsweredFromInMs:
      "{resolvedAddress} から {latencyMs} ms で応答がありました。",
    roll: "ロール",
    rollLoadedInThisPrinter: "このプリンターのロール",
    noRollChosen: "ロール未選択",
    addTheRollsYouBuyFirst:
      "先に購入するロールを追加すると、テスト印刷がそのサイズに合います。",
    goToLabelRolls: "ラベルロールを開く",
    useThisRibbon: "{loadedStock}。使用するリボン：{ribbonNote}。",
    calibrateAfterFittingARollSo:
      "ロールを取り付けたら、ラベルの先頭が見つかるようにセンサーを調整します。ラベルが2〜4枚送られます。",
    sending: "送信中…",
    calibrateSensors: "センサーを調整",
    lineItUp: "位置を合わせる",
    printTheRulerThenCheckThat:
      "目盛りを印刷し、外側の4本の線がすべてラベルに収まり、網かけの枠が先端にかかっているか確認します。",
    printTheRulerThenCheckThat2:
      "目盛りを印刷し、外側の4本の線がすべてラベルに収まっているか確認します。",
    ifNotMoveThePrintingAnd:
      "ずれていたら、印刷位置を動かしてもう一度印刷します。",
    theAlignmentRulerIsOnIts: "位置合わせ用の目盛りをプリンターに送りました。",
    printAlignmentRuler: "位置合わせの目盛りを印刷",
    moveThePrinting: "印刷位置を動かす",
    left05Mm: "左へ 0.5 mm",
    right05Mm: "右へ 0.5 mm",
    up05Mm: "上へ 0.5 mm",
    down05Mm: "下へ 0.5 mm",
    undoAllMoves: "移動をすべて元に戻す",
    orTypeTheExactPosition: "または正確な位置を入力",
    rightMm: "右（mm）",
    downMm: "下（mm）",
    turnTheLabel: "ラベルの向き",
    notTurned: "回転なし",
    n90Clockwise: "右に90°",
    upsideDown: "上下逆",
    n270Clockwise: "右に270°",
    useAMinusNumberToMove: "左や上に動かすときはマイナスの数を入れます。",
    saveThePosition: "位置を保存",
    darknessAndSpeed: "濃さと速度",
    thisPrinterIsUsingItsOwn: "このプリンターは本体の濃さ設定を使っています。",
    theDarknessIsOnAScale: "濃さは {darkness} です（0〜{darkest}）。",
    saveDarknessAndSpeedForThis: "このロールの濃さと速度として保存する",
    eachTimeYouLoadTheDarkness:
      "{name} を選ぶたびに、ここで保存した濃さと速度に戻ります。",
    thisChangesThePrinterForNow:
      "今だけプリンターの設定を変えます。{name} を選び直すと、ロールの濃さと速度に戻ります。",
    changeTheDarkness: "濃さを変える",
    lighter: "薄く",
    darker: "濃く",
    notSureWhichIsBestA:
      "どれがよいかわからないときは、濃さテストを使います。少しずつ濃くした5枚のラベルに番号を付けて印刷します。",
    fiveLabelsAreOnTheirWay:
      "5枚のラベルを印刷しています。ぬれた親指でこすり、にじまずいちばんくっきりしたものの番号を保存してください。",
    printDarknessSweep: "濃さテストを印刷",
    saveTheBestDarkness: "最適な濃さを保存",
    save: "{level} を保存",
    speedInInchesASecond1: "速度（毎秒インチ）、1〜12",
    thePrintersOwn2: "プリンター本体の設定",
    saveTheSpeed: "速度を保存",
    printASample: "見本を印刷",
    samplesAreDrawnToFitThe:
      "見本は {name} に合わせて作られます。最も合う種類が選ばれています。",
    samplesAreTheSizeSavedUnder:
      "ロールが選ばれていないため、見本は「ラベル」に保存したサイズになります。",
    kindOfLabel: "ラベルの種類",
    theSampleIsOnItsWay: "見本をプリンターに送りました。",
    printSample: "見本を印刷",
    morePrinterControls: "その他のプリンター操作",
    printMethod: "印刷方式",
    leaveThePrintersOwnSetting: "プリンター本体の設定のまま",
    howItFindsEachLabel: "ラベルの見つけ方",
    savePrinterSettings: "プリンターの設定を保存",
    theLabelsWaitingInThePrinter:
      "プリンターで待っていたラベルを消去しました。",
    clearThePrintQueue: "印刷待ちを消去",
    thePrinterWillKeepTheseSettings:
      "電源を切っても、この設定はプリンターに残ります。",
    saveSettingsToThePrintersMemory: "設定をプリンター本体に保存",
    thePrinterIsPrintingAList: "プリンターが本体の設定一覧を印刷しています。",
    printPrinterConfiguration: "プリンターの設定一覧を印刷",
    removeThisPrinter: "このプリンターを削除",
    thisPrinterIsntHereAnyMore:
      "このプリンターはもうありません。ほかの端末で削除された可能性があります。",
    goToPrinters: "プリンターへ",
  },
  printerWizard: {
    printerModel: "プリンターの機種",
    networkAndTest: "ネットワークとテスト",
    rollAndLabels: "ロールとラベル",
    zebraZt230: "Zebra ZT230",
    enterThePrintersIpAddressOr:
      "先にプリンターのIPアドレスかネットワーク名を入力してください。",
    hortiplannerReachedThePrinterAt:
      "{resolvedAddress} のプリンターに接続できました。",
    itsA: "機種は {model} です。",
    checkTheAddressForExample192:
      "アドレス（例：192.168.110.50、http:// は不要）とポート（通常は 9100）を確認してください。",
    couldNotReachTheServerTo:
      "サーバーに接続できず、プリンターをテストできませんでした。接続を確認して、もう一度お試しください。",
    giveThisPrinterAClearName:
      "先に、このプリンターにわかりやすい名前を付けてください。",
    enterThePrintersIpAddressOr2:
      "プリンターのIPアドレスかネットワーク名を入力してください（http:// は不要）。",
    saved: "{name} を保存しました。",
    theresAlreadyAPrinterWithThat: "同じ名前のプリンターがすでにあります。",
    pleaseCheckThePrinterAddressPort:
      "プリンターのアドレス、ポート、調整の数値を確認してください。",
    edit: "{name} を編集",
    setUpALabelPrinter: "ラベルプリンターを設定",
    chooseAPrinterModelPreset: "プリンターの機種を選ぶ",
    printerName: "プリンター名",
    pottingBenchZebraZt230: "鉢上げ台の Zebra ZT230",
    printerLanguage: "プリンター言語",
    printHeadResolution: "印字ヘッドの解像度",
    n203DotsAnInch: "1インチあたり203ドット",
    n300DotsAnInch: "1インチあたり300ドット",
    n600DotsAnInch: "1インチあたり600ドット",
    printMethod: "印刷方式",
    maxPrintableWidthMm: "最大印刷幅（mm）",
    choosingAPresetAboveFillsIn:
      "上で機種を選ぶと、プリンター言語、1インチあたりのドット数、最大幅が入力されます。ほかの機種の場合は、プリンターの仕様書を確認してください。",
    reserveAFixedIpAddressFor:
      "アドレスが変わらないよう、ルーターでプリンターに固定のIPアドレスを割り当ててください。多くのプリンターは、送りボタンかキャンセルボタンを長押しするとIPアドレスを印刷します。",
    ipAddressOrNetworkName: "IPアドレスまたはネットワーク名",
    port: "ポート",
    checking: "確認しています…",
    checkThePrinterNoLabel: "プリンターを確認（ラベル不使用）",
    useDotsAnInch: "1インチあたり {detectedDpi} ドットを使う",
    leaveTheGapAt2Mm:
      "ほとんどのロールは2 mmのすき間で使えます。空欄にするとプリンター本体の設定を使います。",
    rollCurrentlyLoadedInThisPrinter: "このプリンターに今入っているロール",
    noRollChosen: "ロール未選択",
    thePrinterTakesOnTheRolls:
      "濃さや速度など、ロールの設定がプリンターに反映されます。あとで「調整とテスト」から別のロールを選べます。",
    whichLabelsPrintHere: "ここで印刷するラベル",
    darkness0To15LeaveBlank: "濃さ（0〜15、空欄なら本体の設定）",
    darkness0To30LeaveBlank: "濃さ（0〜30、空欄なら本体の設定）",
    n20ForResin: "レジンは20",
    n3Or4ForResin: "レジンは3または4",
    darknessAndSpeedAreOptionalSo:
      "濃さと速度は任意です。空欄にしておき、あとでプリンターの「調整とテスト」で細かく調整できます。",
    onTheFirstDay: "最初の日に",
    reserveThePrintersAddressOnYour:
      "アドレスが変わらないよう、ルーターでプリンターのアドレスを固定します。",
    loadAFullResinRibbonInk:
      "屋外でも長持ちするよう、フルレジンのリボンをインク面を外側にして取り付けます。",
    onceItsSavedHereOpenAdjust:
      "ここで保存したら「調整とテスト」を開きます。ロールを選び、センサーを調整し、位置合わせの目盛りを印刷します。",
    printASampleAndRubIt:
      "見本を印刷し、ぬれた親指でこすります。インクがにじむ場合は濃さテストをしてください。Zebra ZT230 でレジンを使う場合は、たいてい18〜22が最適です。",
    saveChanges: "変更を保存",
    savePrinter: "プリンターを保存",
  },
  printers: {
    printersCouldntBeLoadedJustNow:
      "プリンターを読み込めませんでした。少し待ってからもう一度お試しください。",
    savedTheseNowPrintOn: "保存しました。これらは {name} で印刷します。",
    savedTheseNoLongerPrintOn:
      "保存しました。これらは {name} では印刷しません。",
    thatChangeCouldntBeSavedPlease:
      "変更を保存できませんでした。もう一度お試しください。",
    printers: "プリンター",
    labelsCanGoStraightToA:
      "ラベルは、ネットワーク上のラベルプリンターへ直接送れます。どのラベルも、PDFで開いて印刷することもできます。",
    setUpAPrinter: "プリンターを設定",
    goToLabels: "ラベルを開く",
    loadingPrinters: "プリンターを読み込んでいます…",
    yourPrinters: "登録したプリンター",
    port: "{address}、ポート {port}",
    loadedWith: "{name} を装着中",
    noRollIsChosenForThis: "このプリンターのロールはまだ選ばれていません。",
    adjustAndTest: "{name} の調整とテスト",
    adjustAndTest2: "調整とテスト",
    edit: "{name} を編集",
    nextChooseAdjustAndTestTo:
      "{message}次に「調整とテスト」を選んで、確認と位置合わせをしてください。",
    whichPrinterPrintsEachLabel: "どのラベルをどのプリンターで印刷するか",
    tickMoreThanOnePrinterTo:
      "複数のプリンターにチェックを入れると、印刷のたびに選べます。チェックがないラベルはPDFで開きます。",
    label: "ラベル",
    opensAsAPdf: "PDFで開く",
    printOn: "{item}を {name} で印刷",
    youHaventSetUpALabel:
      "ラベルプリンターがまだ設定されていないため、すべてのラベルがPDFで開きます。「プリンターを設定」を選ぶと、3つの手順で設定できます。",
  },
  privacy: {
    yourDataAndPrivacy: "あなたのデータとプライバシー",
    whatHortiplannerKeepsAboutPeopleWho:
      "苗圃で働く人について Hortiplanner が保存する内容、その理由、見られる人、保存期間について。",
    whatHortiplannerKeepsAboutYou: "あなたについて保存する内容",
    hortiplannerKeepsYourNameTheWay:
      "名前、サインイン方法（パスワードのハッシュ、パスキー、共用端末のPINのハッシュ、スタッフ用ログインとの連携など）、アカウントに追加した写真やサインイン音を保存します。",
    whenYouRecordDailyNurseryWork:
      "日々の作業を記録すると、作業、移動、数の確認、処理、植物衛生点検、パスポートの記録を誰がいつ入力したかが保存されます。",
    ifYouUseAskHortiplannerWhile:
      "自分の名前でサインインして「Hortiplanner に質問」を使うと、会話はあなただけのために保存され、あとで見返せます。サーバーには、質問ごとの費用と日時も記録されます。",
    whyItIsKeptAndWho: "保存する理由と見られる人",
    nurseryRecordsAreKeptSoThe:
      "苗圃の記録は、作物ごとに何をしたかをチームが把握し、植物をたどって植物衛生の規則を守れるように保管しています。",
    colleaguesSignedInOnRecognisedDevices:
      "認識済みの端末や共用端末でサインインしている同僚には、作業の横にあなたの名前と写真が表示されます。スタッフのアカウント管理、経営数値、「Hortiplanner に質問」の合計費用を扱えるのはオーナーだけです。",
    nobodyElseInHortiplannerCanRead:
      "保存した会話は、オーナーを含め、ほかの誰も Hortiplanner で読めません。外部のAIサービスを使うとき、Hortiplanner がスタッフの名前を加えることはありませんが、質問や作業メモに書かれた内容は送られることがあります。",
    howLongItIsKept: "保存期間",
    savedAskHortiplannerConversationsAreRemoved:
      "保存した会話は、最後に書き込んでから1年後に自動で削除されます。「Hortiplanner に質問」の中で、それより早く個別に、またはすべて削除することもできます。",
    outgoingEmailDeliveryLogsAreRemoved:
      "送信メールの記録は90日後に自動で削除されます。",
    nurseryWorkRecordsAndPlantHealth:
      "作業の記録と植物衛生の追跡記録は苗圃の永久の履歴として残ります。データベースのバックアップには、苗圃がバックアップを保管している間、以前の内容が残ることがあります。",
    whenYouLeaveOrWantDetails: "退職するとき、情報を削除したいとき",
    whenTheOwnerMarksYouAs:
      "オーナーが退職の設定をすると、パスワード、共用端末のPIN、パスキー、スタッフ用ログインとの連携、写真、サインイン音、APIトークンがすぐに消去され、開いているセッションも1分以内に終了します。",
    afterYouHaveLeftTheOwner:
      "退職後、オーナーは「スタッフ」であなたの個人情報を削除することもできます。保存した会話は削除され、名前は中立的な表示に置き換わります。ただし、植物衛生、処理、出荷、英国の植物パスポートの記録で法律により保存が必要な場合は残ります。",
    ifYouHaveAQuestionAbout:
      "自分のデータについての質問や、訂正・削除の希望は、苗圃のオーナーに相談してください。",
  },
  sensors: {
    sensorsCouldntBeLoadedJustNow:
      "センサーを読み込めませんでした。少し待ってからもう一度お試しください。",
    aPlaceNoLongerUsed: "使用を終了した場所",
    anotherSensorAlreadyHasThatName: "同じ名前のセンサーがすでにあります。",
    giveTheSensorANameAnd: "センサーに名前を付けて、場所を選んでください。",
    giveANewKeyTheOld:
      "{name} に新しいキーを発行しますか？古いキーはすぐに使えなくなります。",
    aNewKeyCouldntBeCreated:
      "新しいキーを作成できませんでした。もう一度お試しください。",
    stopUsingItsKeyStopsWorking:
      "{name} の使用を終了しますか？キーは使えなくなりますが、測定値は残ります。",
    thatSensorCouldntBeStoppedJust:
      "そのセンサーの使用を終了できませんでした。もう一度お試しください。",
    temperature185Humidity72: '{"temperature": 18.5, "humidity": 72}',
    sensors: "センサー",
    temperatureAndHumiditySensorsSendReadings:
      "温度と湿度のセンサーが測定値を Hortiplanner に送り、「場所」の「環境・温湿度」で場所ごとのグラフになります。Home Assistant や、ウェブリクエストを送れる小型の基板から送信できます。",
    loadingSensors: "センサーを読み込んでいます…",
    theKeyFor: "{name} のキー",
    copyItNowItWontBe:
      "今すぐコピーしてください。二度と表示されません。このキーがあれば誰でもこのセンサーの測定値を送れるため、パスワードと同じように保管してください。",
    copyTheKey: "キーをコピー",
    forHomeAssistant: "Home Assistant の場合",
    putThisInConfigurationYamlChange:
      "これを configuration.yaml に入れ、2つのセンサー名を自分のものに変えて、Home Assistant を再起動してください。5分ごとに測定値を送ります。",
    copyThis: "これをコピー",
    anythingElseSendsAPostTo:
      'そのほかの機器は、ヘッダー "Authorization: Bearer" にキーを付け、{example} のような内容で /api/sensor-readings に POST を送ります。',
    itCanSendUpToOne: "送信は1分に1回までです。",
    changeTheSensor: "センサーを変更",
    addASensor: "センサーを追加",
    name: "名前",
    greenhouse1Sensor: "温室1のセンサー",
    place: "場所",
    choose: "選択…",
    addThisSensor: "このセンサーを追加",
    lastHeard: "最終受信 {age}",
    notHeardFromYet: "まだ受信なし",
    giveItANewKey: "新しいキーを発行",
    stopUsing: "使用をやめる",
    thereAreNoSensorsYet: "センサーはまだありません。",
  },
  signInLevel: {
    signInSettingsCouldntBeLoaded:
      "サインイン設定を読み込めませんでした。少し待ってからもう一度お試しください。",
    noSigningIn: "サインインなし",
    devicesGoStraightInWorkIs:
      "端末からそのまま入れます。作業は苗圃チームとして記録されるため、誰がしたかはわかりません。",
    tapYourName: "名前をタップ",
    everyoneTapsTheirNameWithNothing:
      "共用端末でも、自分の名前をタップするだけで入力は不要です。作業には誰がしたかが表示されます。",
    eachPersonsOwnWay: "人ごとの方法",
    eachPersonSignsInTheWay:
      "「スタッフ」で決めた方法で各自がサインインします。共用端末ではPINが必要です。",
    strict: "厳格",
    everyoneNeedsAPasswordPasskeyOr:
      "全員にパスワード、パスキー、スタッフ用ログインのどれかが必要で、共用端末ではPINも必要です。",
    thatSignInSettingCouldntBe:
      "サインイン設定を保存できませんでした。もう一度お試しください。",
    letAnyDeviceOnTheNurserys:
      "苗圃のネットワークにある端末なら、サインインなしで入れるようにしますか？苗圃の外から Hortiplanner に接続できない場合だけにしてください。",
    letStaffSignInByTapping:
      "スタッフが名前をタップするだけでサインインできるようにしますか？苗圃の外から Hortiplanner に接続できない場合だけにしてください。",
    howMuchSigningIn: "サインインの厳しさ",
    loadingSignInSettings: "サインイン設定を読み込んでいます…",
    yourOwnAccountAlwaysNeedsYour:
      "苗圃の設定を守るため、あなた自身のアカウントには常にパスワードかパスキーが必要です。",
  },
  signingIn: {
    signingIn: "サインイン設定",
    thisIsHowStaffGetInto:
      "スタッフが Hortiplanner に入る方法です。各自のパスワード、PIN、招待は「スタッフ」にあります。",
  },
  stations: {
    sharedDevicesCouldntBeLoadedJust:
      "共用端末を読み込めませんでした。少し待ってからもう一度お試しください。",
    makeThisASharedDeviceYoull:
      "この端末を共用端末にしますか？この端末からサインアウトされます。",
    giveAtLeastOnePersonA:
      "先に「スタッフ」で少なくとも1人に共用端末のPINを設定してください。そうしないと、この端末では誰もサインインできません。",
    pleaseGiveThisDeviceAName: "この端末に名前を付けてください。",
    stopBeingASharedDevice: "{name} を共用端末から外しますか？",
    thatSharedDeviceCouldntBeRemoved:
      "その共用端末を外せませんでした。もう一度お試しください。",
    sharedDevices: "共用端末",
    aSharedDeviceIsAPhone:
      "共用端末は、苗圃に置いておくスマートフォン、タブレット、パソコンです。スタッフは名前をタップしてPINを入力します。",
    loadingSharedDevices: "共用端末を読み込んでいます…",
    setUpThisDevice: "この端末を設定",
    nameForThisDevice: "この端末の名前",
    makeThisASharedDevice: "共用端末にする",
  },
  vatRatesCard: {
    theVatRatesCouldntBeFetched:
      "VAT税率を取得できませんでした。1分ほど待ってからもう一度お試しください。",
    changeTheStandardRateFromTo:
      "標準税率を {from}% から {to}% に、軽減税率を {from2}% から {to2}% に変えますか？今日から使われ、記録済みの内容は変わりません。",
    changeTheStandardRateFromTo2:
      "標準税率を {from}% から {to}% に変えますか？今日から使われ、記録済みの内容は変わりません。",
    changeTheReducedRateFromTo:
      "軽減税率を {from}% から {to}% に変えますか？今日から使われ、記録済みの内容は変わりません。",
    pleasePutTheRateInAs:
      "税率は 20 や 17.5 のように、0から100までのパーセントで入力してください。",
    theReducedRateCantBeHigher:
      "軽減税率を標準税率より高くすることはできません。",
    thoseAreAlreadyTheRatesIn: "すでに使っている税率なので、変更はありません。",
    theVatRatesCouldntBeSaved:
      "VAT税率を保存できませんでした。確認して、もう一度お試しください。",
    theNewVatRatesAreUsed: "新しい VAT 率は今日から使われます。",
    theStandardRateIsFromToday: "標準税率は今日から{to}%です。",
    theReducedRateIsFromToday: "軽減税率は今日から{to}%です。",
    vatRates: "VAT率",
    theseAreUsedToWorkOut: "請求書のVATの計算に使います。",
    theNurseryIsntRegisteredForVat:
      "苗圃はVAT登録をしていないため、請求書にVATは加算されません。登録したときのために税率を残しています。",
    standardRate: "標準税率（%）",
    reducedRate: "軽減税率（%）",
    theZeroRateIsAlways0: "ゼロ税率は常に 0% なので、設定は不要です。",
    changeTheRates: {
      other: "税率を変更",
    },
    keepTheRatesAsTheyAre: {
      other: "今の税率のままにする",
    },
    saveTheVatRates: "VAT税率を保存",
    aNewRateIsUsedFrom:
      "新しい税率は今日から使われます。発行済みの請求書は、計算したときの税率のままです。",
    earlierRates: "以前の税率",
  },
  jobs: {
    everyWeeks: {
      other: "{count}週間ごと",
    },
    everyDays: {
      other: "{count}日ごと",
    },
    aphaRegistrationCheck30April: "APHA 登録の確認（4月30日）",
    checkYourRegistrationDetailsWithApha: "APHA の登録内容を確認する",
    confirmYourRegistrationDetailsPlantTypes:
      "登録内容、植物の種類、敷地を、毎年4月30日までに APHA に確認します。",
    staffPlantHealthTraining1March: "スタッフの植物衛生研修（3月1日）",
    reviewStaffPlantHealthTraining: "スタッフの植物衛生研修を見直す",
    makeSureEveryoneHandlingPlantsKnows:
      "植物を扱う全員が、病害虫の見分け方と、届出が必要な問題（APHA への報告が義務付けられた重大な病害虫）が疑われるときの対応を知っているようにします。",
    pestAndDiseasePlan1March: "病害虫の対応計画（3月1日）",
    reviewSuspectedPestAndDiseasePlan: "病害虫が疑われるときの計画を見直す",
    reviewWhoContactsApha03001000:
      "届出が必要な病害虫（APHA への報告が義務）が疑われるとき、誰が APHA（0300 1000 313）に連絡し、該当する植物をどう隔離するかを見直します。",
    jobsCouldntBeLoadedJustNow:
      "作業予定を読み込めませんでした。少し待ってからもう一度お試しください。",
    saved: "{title} を保存しました。",
    pleaseGiveTheJobAName:
      "作業に名前を付け、1日1回から1年に1回までの間で頻度を指定してください。",
    stopItWontComeUpAgain:
      "「{title}」を終了しますか？今後は表示されませんが、済んだ記録は残ります。",
    thatJobCouldntBeStoppedJust:
      "その作業を終了できませんでした。もう一度お試しください。",
    everyYearOn: "毎年 {date}",
    everyWeek: "毎週",
    everyDay: "毎日",
    job: "作業予定",
    ownerOnly: "{title}（オーナーのみ）",
    howOften: "頻度",
    where: "場所",
    anywhere: "どこでも",
    nextDue: "次の予定日",
    due: "{nextDue}（予定日）",
    lastDone: "前回の実施",
    notYet: "まだです",
    change: "{title} を変更",
    jobs: "作業予定",
    repeatingJobs: "くり返しの作業",
    jobsThatComeRoundAgainSuch:
      "水やり、施肥、薬剤散布など、くり返し行う作業です。予定日になると「作業を記録」に表示され、通常の作業は誰でも完了にできます。「オーナーのみ」の作業はスタッフには表示されず、オーナーだけが完了にできます。完了すると、次の予定日へ自動で進みます。",
    addAJob: "作業を追加",
    loadingJobs: "作業予定を読み込んでいます…",
    placesCouldntBeLoadedJustNow:
      "場所を読み込めなかったため、読み込めるまで作業の場所は選べません。",
    changeTheJob: "作業を変更",
    quickYearlyRemindersForTheOwner: "オーナー向けの年1回のお知らせ：",
    what: "内容",
    waterHouse1: "温室1の水やり",
    everyFewDaysOrWeeks: "数日または数週間ごと",
    everyYearOnADate: "毎年決まった日",
    day: "日",
    month: "月",
    n29FebruaryMovesTo28February:
      "うるう年以外は、2月29日を2月28日に読み替えます。",
    every: "間隔",
    daysOrWeeks: "日または週",
    days: "日ごと",
    weeks: "週ごと",
    onlyForTheOwner: "オーナーのみ",
    staffWontSeeThisJobOn:
      "この作業はスタッフの「作業を記録」やお知らせには表示されず、オーナーだけが完了にできます。",
    whereOptional: "場所（任意）",
    pickAValidDayAndMonth: "年1回の作業には、正しい月と日を選んでください。",
    enterHowOftenThisJobComes: "くり返す間隔を1〜365日で入力してください。",
    addThisJob: "この作業を追加",
    stop: "{title} を終了",
    stopTheJob: "作業を終了",
    thereAreNoJobsYet:
      "作業予定はまだありません。水やりや施肥など、くり返し行うことを追加してください。それぞれ、予定の日に「作業を記録」に表示されます。",
    repeatingJobs2: "くり返しの作業",
    ownerOnly2: "オーナーのみ",
    nextDue2: "次回 {nextDue}（予定日）",
    next: "次回 {nextDue}",
    lastDoneBy: "前回 {lastDoneOn}、{lastDoneBy}",
    lastDone2: "前回 {lastDoneOn}",
    jobs2: "作業",
    dayByPerson: "{day}、{person}",
  },
} as const;
