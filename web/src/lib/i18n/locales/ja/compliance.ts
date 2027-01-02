export const compliance = {
  countries: {
    grownInNetherlands: "オランダで栽培",
    grownIn: "{country}で栽培",
  },
  inspection: {
    overallReady: "Hortiplannerの確認では問題ありません",
    thingsToLookAt: {
      other: "見ておく項目 {count}件",
    },
    status: {
      pass: "異常なし",
      warn: "確認がおすすめ",
      fail: "対応が必要",
    },
    basis: {
      law: "法律",
      suggestion: "Hortiplannerの提案",
      goodPractice: "よい習慣",
    },
    where: {
      nursery: "苗圃の情報",
      plants: "植物",
      seedStock: "種子庫",
      lifecycles: "生産",
      purchases: "仕入請求書",
      consignments: "出荷",
      register: "点検",
      fallback: "項目を開く",
    },
    deliveryKind: {
      test: "テストメール",
      inspectionReadiness: "検査チェックリスト",
      alertDigest: "通知のまとめ",
      plantHealthHold: "植物検疫保留の通知",
    },
    loadError:
      "検査の準備状況を確認できませんでした。1分ほど待ってからもう一度お試しください。",
    emailSettingsError:
      "メール設定を読み込めませんでした。もう一度お試しください。",
    noEmails: "同僚のメールアドレスを1つ以上入力してください。",
    sendError:
      "チェックリストを送信できませんでした。メール設定を確認して、もう一度お試しください。",
    sentNotice: "検査チェックリストを{recipients}に送信しました（{sentAt}）。",
    heading: "検査の準備",
    helpTopic: "APHA検査の準備",
    emailChecklist: "このチェックリストをメール",
    composerHeading: "検査前チェックリストをメール",
    composerHelpTopic: "検査チェックリストのメール送信",
    checkingMail: "メール送信の設定を確認しています…",
    mailDisabled:
      "このサーバーではメール送信がオフになっているため、ここからチェックリストを送れません。",
    mailNotConfigured:
      "メール送信がまだ設定されていません。Hortiplannerから同僚に送れるように、先にSMTPサーバーを設定してください。",
    setUpEmail: "設定でメールを設定する",
    recipientName: "宛先の名前（任意）",
    emailAddresses: "メールアドレス",
    emailAddressesPlaceholder: "colleague@example.com",
    teamEmailsAria: "チームのメールアドレス",
    personalNote: "ひとこと（任意）",
    personalNotePlaceholder:
      "APHAの検査までに、これらを済ませておいてください。",
    includeOptional: "任意の整理項目も含める（請求書PDFや種袋の残量の不足）",
    previewSummary: "送信内容をプレビュー",
    sendButton: "チェックリストを送信",
    startHealthCheck: "植物衛生を点検",
  },
  whereWeStand: {
    title: "現在の状況",
    loadError:
      "現在の状況を確認できませんでした。少し待ってからもう一度お試しください。",
    refresh: "更新",
    scopeNote: "これはイングランドとウェールズの苗圃向けの確認項目です。",
    loading: "記録を確認しています…",
    savedForYear: "今年分を保存しました。",
    declSaveError: "今は保存できませんでした。もう一度お試しください。",
    authorised: "認可済み",
    nothingConfirmedYet: "まだ確認されていません",
    checkingMail: "メール送信の設定を確認しています…",
    sending: "送信中…",
    previewNeedsDoingLabel: "必要なこと：",
    blockedMailDisabled: "このサーバーではメールがオフです。",
    blockedMailUnconfigured:
      "送信する前に、設定でメール送信を設定してください。",
    blockedInvalidEmail: "送信する前に、上のメールアドレスを直してください。",
    blockedNoEmail: "上にメールアドレスを1つ以上入力してください。",
    heroClear:
      "確認している法律上の義務のうち、今日行うものはありません。最終確認：{time}。",
    heroActionSub:
      "最終確認：{time}。苗圃の記録に基づく法律上の義務です。よい習慣のお知らせは、下に分けて表示しています。",
    heroClearSub:
      "Hortiplannerの記録で分かる範囲だけの確認で、法的助言ではありません。下の「確認していないこと」をご覧ください。",
    whyButton: "理由",
    readOfficialRule: "公式の規則を読む",
    comingUp: "今後の予定",
    nurseryDetails: "苗圃の情報",
    openJobs: "作業を開く",
    goodPractice: "よい習慣",
    nothingToLookAt: "見ておく項目なし",
    toLookAtCount: "見ておく項目 {count}件",
    goodPracticeIntro:
      "役に立つ確認や整理の作業です。上の法律上の義務には含まれません。",
    goodPracticeClear: "よい習慣の確認はすべて最新です。",
    whatYouToldUs: "教えていただいたこと",
    theNursery: "苗圃",
    regMissing: "APHA登録番号がまだ記録されていません。",
    authYesUntil:
      "{day}まで英国の植物パスポートの発行をAPHAから認可されている、と記録されています。",
    authYesBare:
      "英国の植物パスポートの発行をAPHAから認可されている、と記録されています。",
    authNotConfirmed:
      "英国の植物パスポートの発行に関するAPHAの認可が、まだ確認されていません。",
    updateInNurseryDetails: "苗圃の情報で更新",
    confirmedBadge: "確認済み",
    needsConfirmingBadge: "確認が必要",
    declConfirmedPlain: "{day}に対応済みと記録されました。",
    declConfirmedBy: "{day}に対応済みと記録されました（{by}さん）。",
    declConfirmedNote: "{day}に対応済みと記録されました：{note}",
    declConfirmedByNote: "{day}に対応済みと記録されました（{by}さん）：{note}",
    declNoteAria: "{title}のメモ",
    declNotePlaceholder: "任意のメモ（例：担当者名）",
    confirmAgain: "もう一度確認",
    confirmForYear: "今年分を確認",
    pastGaps: "過去の抜け",
    pastGapsIntro:
      "植物パスポートなしで出た出荷は、対応内容とともにここにずっと残ります。",
    pastGapHeading: "出荷{number}、{sentTo}宛（{sentOn}発送）",
    pastGapActionPlain: "{date}に対応を記録：{note}",
    pastGapActionBy: "{date}に{by}さんが対応を記録：{note}",
    whatWeDontCheck: "確認していないこと",
    whatWeDontCheckSummary:
      "スコットランド、北アイルランド、農薬の資格、廃棄物…",
    whatWeDontCheckBody:
      "Hortiplannerは、イングランドとウェールズの植物衛生と請求書の記録を確認します（APHAとDefraの規則、英国のVAT規則）。スコットランド（SASA）、北アイルランド（DAERA）、植物の輸出、植物検疫証明書番号の記録を超える直接輸入、農薬の業務使用者登録、散布資格、薬品の保管、廃棄物の引渡票、取水許可、雇用者賠償責任保険、侵略的外来植物の禁止、VATやMaking Tax Digitalの申告は対象外です。Hortiplannerの内容は法的助言ではありません。",
    externalRules: {
      scotland: "スコットランドの植物衛生（SASA）",
      northernIreland: "北アイルランドの植物衛生（DAERA）",
      pesticideUser: "農薬の業務使用者として登録（GOV.UK）",
      waste: "事業廃棄物の管理と引渡票（GOV.UK）",
      water: "取水許可（GOV.UK）",
      insurance: "雇用者賠償責任保険（GOV.UK）",
      invasive: "販売できない侵略的外来植物（GOV.UK）",
      alignment: "英国とEUの植物衛生規則の整合（2028年3月1日予定、GOV.UK）",
    },
    inspectorButton: "検査官が来ています",
    worryingButton: "気になるものを見つけました",
    inspectorSectionAria: "APHAの検査で使うもの",
    inspectorIntro:
      "検査官が求める記録を開くか、病害虫が疑われるときの対応計画を印刷します。",
    traceBatch: "ロットを追跡",
    plantHealthRegister: "植物衛生台帳",
    treatmentsList: "防除・施肥の一覧",
    printPestPlan: "病害虫の対応計画を印刷",
    pestPlanHeading: "病害虫が疑われるときの対応計画",
    pestPlanNurseryLabel: "苗圃：",
    pestPlanRegLabel: "APHA登録：",
    notRecorded: "未記録",
    pestPlanStep1Lead: "植物の移動と販売を止める。",
    pestPlanStep1Body:
      "すぐにHortiplannerでトレイを植物検疫保留にする。そのトレイと関連するトレイを隔離しておく。",
    pestPlanStep2: "APHAの指示なしに散布や処分をしない。",
    pestPlanStep3Lead: "すぐにAPHAへ連絡",
    pestPlanStep4Lead: "関連する植物の場所と、受け取った相手を確認",
    worryingSectionAria: "病害虫の疑い",
    activeHoldsHeading: "実施中の植物検疫保留",
    openHoldSteps: "保留の手順を開く",
    aphaGuidance: "APHAへの報告の案内",
    theLaw: "法律",
    ourSuggestion: "Hortiplannerの提案",
    theseEmailAddressesDoNotLook:
      "次のメールアドレスは正しくないようです：{invalid}",
    eGSam: "例：サム",
    quickPick: "すぐ選ぶ：",
    hi: "{recipientName}さん",
    hello: "こんにちは",
    note: "メモ：{note}",
    legalChecks: {
      other: "法律に基づく確認 {count}件。",
    },
    n1ThingNeedsDoingToday: "今日必要なこと 1件",
    thingsNeedDoingToday: "今日必要なこと {count}件",
    youToldUsHasAphaRegistration:
      "{nurseryName}のAPHA登録番号は{registrationNumber}と記録されています。",
    records: {
      other: "記録 {count}件",
    },
    onOrViaTheDefraPlant:
      "{reportToAphaStraight}：{n03001000313}、またはDefra Plant Health Portalから。",
    recordWhoContactedAphaAndAny:
      "APHAに連絡した人と受付番号を、トレイの植物衛生の画面に記録してください。",
    usingTraceABatchAndThe:
      "{checkWhereRelatedPla}（「ロットを追跡」と保留カードを使います）。",
    ifYouSuspectANotifiableOr:
      "届出が必要な、または検疫対象の病害虫（法律で報告が義務づけられている重大なもの）が疑われるときは、植物を隔離してください。",
    doNotMoveSellOrTreat:
      "APHAの指示なしに、移動、販売、防除をしないでください。",
    contactAphaOn: "APHAに電話してください：{n03001000313}",
  },
  register: {
    helpTopic: "植物衛生台帳",
    helpText:
      "イングランドとウェールズのAPHA検査用の植物衛生台帳です。発行したパスポート、受け取ったパスポート、記録した点検をまとめ、3年以上保管します。",
    printShort: "印刷",
    printWideSuffix: "台帳",
    loadError:
      "台帳を取得できませんでした。1分ほど待ってからもう一度お試しください。",
    dateOrderError: "開始日は終了日以前にしてください。",
    loading: "植物衛生台帳を読み込んでいます…",
    activeGrowthConfirmed: "{rule} 生育していることを確認済みです。",
    operatorAria: "事業者登録",
    operatorKicker: "専門事業者（APHA）",
    operatorHelpTopic: "APHAの事業者登録",
    regNumberNotRecorded: "登録番号は未記録",
    status: {
      regMissing: "登録番号がありません",
      authUnconfirmed: "認可が未確認",
      renewalNotRecorded: "更新日が未記録",
      renewalOverdue: "認可更新の期限切れ",
      renewalDueSoon: "まもなく更新",
      authorised: "認可を記録済み",
    },
    presets: {
      threeYears: "過去3年",
      thisYear: "今年",
      ninetyDays: "過去90日",
    },
    operatorSentences: {
      theNursery: "苗圃",
      registered:
        "{who}は植物衛生の専門事業者として番号{number}で登録されている、と記録されています。",
      regMissing:
        "{who}の植物衛生登録番号がまだ記録されていません。「設定」の「苗圃の情報」で追加してください。",
      authUnconfirmed:
        "英国の植物パスポートの発行に関するAPHAの認可が、まだ確認されていません。認可を受けたら、「設定」の「苗圃の情報」で確認してください。",
      renewsOn: "植物パスポート発行の認可は{day}に更新、と記録されています。",
      renewalMissing:
        "植物パスポート発行の認可の更新日がまだ記録されていません。「設定」の「苗圃の情報」で追加してください。",
    },
    examinationKind: {
      passport: "パスポート発行前",
      holdPlaced: "植物検疫保留",
      holdCleared: "植物検疫保留を解除",
      holdMistake: "保留の誤記録",
      aphaReported: "APHAに報告済み",
      healthCheck: "植物衛生点検",
    },
    spanSentence:
      "{from}から{to}までに発行、受領、点検したものです。発行したパスポートと受け取ったパスポートは3年間の保管が必要です。日付を変えなければ、その期間を表示します。",
    receivedStatus: {
      Held: "保管済み",
      UsedUp: "使用済み",
      NoLongerValid: "無効",
    },
    counts: {
      passports: {
        zero: "パスポートなし",
        other: "パスポート{count}件",
      },
      passportsInDates: {
        zero: "この期間のパスポートなし",
        other: "この期間のパスポート{count}件",
      },
      examinations: {
        zero: "点検なし",
        other: "点検{count}件",
      },
      examinationsInDates: {
        zero: "この期間の点検なし",
        other: "この期間の点検{count}件",
      },
      certificates: {
        zero: "証明書なし",
        other: "証明書{count}件",
      },
    },
    quickDateRangesAria: "期間をすぐ選ぶ",
    traceBatch: "ロットを追跡",
    treatmentsList: "防除・施肥の一覧",
    hideDates: "日付を隠す",
    chooseOtherDates: "別の期間を選ぶ",
    from: "開始日",
    to: "終了日",
    showDates: "この期間を表示",
    summaryAria: "台帳の概要",
    passportsIssued: "発行したパスポート",
    passportsReceived: "受け取ったパスポート",
    examinations: "点検",
    issuedHelpTopic: "発行した植物パスポート",
    receivedHelpTopic: "受け取った植物パスポート",
    downloadCsv: "表計算用にダウンロード（CSV）",
    noIssuedTitle: "この期間に発行したパスポートはありません。",
    noIssuedBody:
      "トレイや出荷のために発行したパスポートがここに表示されます。",
    openConsignments: "出荷を開く",
    issuedCardHead: "{to}宛 {qty}",
    notUsedBadge: "未使用",
    markedNotUsedPlain: "{day}に未使用とした：{reason}",
    markedNotUsedBy: "{day}に{by}さんが未使用とした：{reason}",
    notUsedShort: "未使用（{day}）：{reason}",
    sentDay: "発送 {day}",
    consignmentPackage: "出荷{consignment}、梱包{pack}",
    examinedBy: "{at}に{by}さんが点検：{findings}",
    boughtFromPlain: "{supplier} から購入",
    boughtFromWithCodes: "{supplier}から購入、パスポート{codes}",
    passportCodes: "パスポート {codes}",
    traceBatchCode: "ロット{code}を追跡",
    inSeedStore: "種子庫にあり",
    seedStore: "種子庫",
    noReceivedTitle: "この期間に受け取ったパスポートはありません。",
    noReceivedBody:
      "購入した植物や規制対象の種子が届いたら、仕入先の植物パスポートをトレイまたは種子庫に記録してください。",
    receivedCardHead: "{supplier}から",
    receivedStatusBy: "{status}。記録：{by}さん",
    recordedBy: "記録：{by}さん",
    registrationNumber: "登録 {number}",
    phytoHeading: "植物検疫証明書（直接輸入）",
    phytoNote:
      "直接輸入の植物検疫証明書です。APHAの検査用に、受け取ったパスポートと一緒に保管します。証明書であり、英国の植物パスポートではありません。",
    phytoCardHead: "植物検疫証明書{number}",
    phytoFromOrigin: "{supplier}から · 原産 {origin}",
    phytoOrigin: "原産 {origin}",
    holdsLabel: "植物検疫保留",
    holdsHelpTopic: "植物検疫保留",
    noExamsTitle: "この期間に記録した点検はありません。",
    noExamsBody:
      "ベンチや栽培エリアをまとめて点検することも、各トレイの画面で点検を記録することもできます。",
    examCardHeadTray: "{at}、トレイ{code}",
    by: "点検：{examinedBy}さん",
    batchesInTheTray: "{kind}。トレイ内のロット：{batchCodes}",
  },
  treatments: {
    title: "防除・施肥の一覧",
    helpTopic: "農薬の使用記録",
    helpText:
      "英国では、農薬などの植物保護製品の記録を3年以上保管する必要があります（規則1107/2009、第67条）。処理したトレイの植物は自動的に記録されます。製品の認可、散布の資格、薬品の保管については、Hortiplannerは確認しません。",
    loadError:
      "防除・施肥の記録を読み込めませんでした。少し待ってからもう一度お試しください。",
    print: "印刷",
    loading: "防除・施肥の記録を読み込んでいます…",
    showing: {
      zero: "記録はありません。",
      other: "{count}件を表示しています。",
    },
    empty: "この期間に記録した防除・施肥はありません。",
    noCropRecorded: "作物の記録なし",
    dose: "使用量：{dose}",
    area: "面積：{area}",
    mapp: "MAPP: {mapp}",
    inspectorInstruction: "検査官の指示：{summary}",
    columns: {
      dateAndTime: "日時",
      tray: "トレイ",
      crop: "作物",
      product: "薬剤・資材名",
      mappNumber: "MAPP番号",
      dose: "使用量・希釈倍率",
      areaTreated: "処理面積",
      recordedBy: "記録者",
      inspectorInstruction: "検査官の指示",
    },
    hideTheDates: "日付を隠す",
    from: "開始日",
    to: "終了日",
  },
  consignments: {
    title: "出荷",
    helpTopic: "出荷",
    helpText:
      "出荷とは、1つ以上の梱包で一緒に出る植物のまとまりです。事業者宛ての梱包と、インターネット、電話、郵便で注文を受けた梱包には、中身すべてをまとめた植物パスポートが1枚付きます。",
    sendPlants: "植物を発送",
    loadError:
      "出荷を読み込めませんでした。少し待ってからもう一度お試しください。",
    loading: "出荷を読み込んでいます…",
    crumbDetail: "出荷{number}",
    crumbNew: "新しい出荷",
    kinds: {
      TradeSale: {
        label: "事業者へ",
        why: "ほかの事業者へ移動する植物には、英国の植物パスポートが必要です。",
      },
      DistanceSale: {
        label: "ネット、電話、郵便での注文",
        why: "インターネット、電話、郵便で注文を受けた植物には、自分で個人の庭まで届ける場合でも、英国の植物パスポートが必要です。",
      },
      InPerson: {
        label: "家庭の園芸愛好家に手渡し",
        why: "家庭の園芸愛好家に手渡しで販売する植物にパスポートは不要です。造園業者、庭師、店舗、自治体、慈善団体は、引き取りに来る場合も事業者として扱います。",
      },
      OwnSite: {
        label: "自社の別の敷地へ",
        why: "同じ登録で10マイル（16 km）以内の自社敷地間の移動にパスポートは不要です。10マイルを超える場合は英国の植物パスポートが必要です。",
        whyOver:
          "10マイル（16 km）を超える自社敷地間の移動、またはほかの登録事業者への移動には、英国の植物パスポートが必要です。",
        whyWithin:
          "同じ登録で10マイル（16 km）以内の自社敷地間の移動にパスポートは不要です。",
        whyChoose:
          "敷地どうしが同じ登録で10マイル（16 km）以内か、それより離れているかを選んでください。",
      },
    },
    problems: {
      invoiceCancelled:
        "その請求書は取り消されたため、この植物のパスポートには使えません。",
      idInUse:
        "この入力画面はすでに別の記録に使われています。新しく始めてください。",
      tooMany:
        "トレイの1つに、それだけの植物がもうありません。数を確認してください。",
      plantHealthHold:
        "この出荷には植物検疫保留中のトレイがあります。隔離しておき、移動や販売の前にAPHAへ連絡してください。",
      authorisationUnconfirmed:
        "このパスポートを発行する前に、植物衛生の認可が本日有効であることを確認してください。",
      missingReceivedPassportUnconfirmed:
        "この植物には仕入先のパスポートの記録がありません。発行する前に、チェックを入れて確認してください。",
      noActivePassport:
        "この梱包には、未使用にできる有効なパスポートが残っていません。",
      notExamined: "先にこの梱包の植物を点検し、チェックを入れてください。",
      sentInPast:
        "植物パスポートは植物と一緒に送る必要があるため、出荷日の後には作成できません。対応を植物衛生検査官に相談するか、発送日が間違っていた場合は直してください。",
      notLate:
        "事後のメモは、過去に植物パスポートなしで出た出荷だけに使います。",
      notSent:
        "この植物はすでに「発送していない」とされているため、出荷の変更もパスポートの発行もできません。",
      alreadyNotSent: "この出荷はすでに「発送していない」とされています。",
      issued:
        "この出荷にはパスポートが発行されたことがあるため、取り除けません。記録に残しておく必要があります。",
      dateWithPassport:
        "この植物にはパスポートがあるため、発行日から今日までの日を選んでください。",
      alreadySent:
        "この植物の発送日は過ぎているため、パスポートを未使用にできません。出荷されなかった場合は、出荷を開いて「この植物は出荷されなかった」を押してください。",
      reasonNeeded:
        "植物が出荷されなかった理由を書いてください。パスポートはその理由とともに残ります。",
      previewChanged:
        "パスポートの内容が変わりました。発行する前に、もう一度プレビューしてください。",
      cannotIssue:
        "この梱包のトレイの1つは、まだパスポートを発行できません。トレイの植物パスポートを開いて、苗圃の登録番号など不足しているものを確認してください。",
      badRequest:
        "植物の届け先を入力し、各梱包にトレイを1つ以上入れてください。",
      generic: "記録できませんでした。もう一度お試しください。",
    },
    recipientMismatchOne:
      "請求書{invoices}の宛先は{recipient}ではなく{customers}です。第三者への納品でなければ、届け先を確認してください。",
    recipientMismatchMany:
      "請求書{invoices}の宛先は{recipient}ではなく{customers}です。第三者への納品でなければ、届け先を確認してください。",
    chosenRecipientFallback: "選択した届け先",
    multipleCustomersWarning:
      "これらの請求明細は別々の顧客（{customers}）のものです。同じ出荷にまとめないものがあれば、記録する前に確認してください。",
    latePassportNotice:
      "この植物は{date}に出ました。植物パスポートは植物と一緒に送る必要があるため、今からは作成できません。対応を植物衛生検査官に相談してください。",
    blocked: {
      ownSiteDistance:
        "先に、敷地どうしが10マイル（16 km）以内か、それを超えるかを選んでください。",
      homeGardener:
        "このVAT登録のある顧客が自宅の庭用に購入することを上でチェックするか、「事業者へ」を選んでください。",
      recipient: "先に顧客を選ぶか、植物の届け先を入力してください。",
      overdrawn: "先に、トレイの数より多い数量を減らしてください。",
      packages: "先に、各梱包にトレイと1株以上の植物を選んでください。",
    },
    notFound: "その出荷は見つかりませんでした。",
    detailLoadError: "その出荷を読み込めませんでした。もう一度お試しください。",
    previewLoadError:
      "パスポートのプレビューを読み込めませんでした。もう一度お試しください。",
    sentOnSaveError: "発送日を変更できませんでした。もう一度お試しください。",
    notSentSaveError:
      "今は保存できませんでした。少し待ってからもう一度お試しください。",
    lateActionRequired:
      "パスポートがなかったことについて、どう対応したかを書いてください。",
    lateActionSaveError: "メモを保存できませんでした。もう一度お試しください。",
    confirmRemove:
      "出荷{number}を削除しますか？誤って記録した場合だけにしてください。",
    trayWords: "{code} · {plant} · 在庫{qty}",
    trayWordsWithPlace: "{code} · {plant} · 在庫{qty} · {place}",
    packagesCount: {
      other: "{count}梱包",
    },
    passportsToIssueCount: {
      other: "発行するパスポート {count}件",
    },
    backToConsignments: "出荷の一覧に戻る",
    detailSummary: "{kind}: {sentTo}、{day}",
    neverSentAria: "植物は発送していない",
    neverSentHeading: "この植物は苗圃から出ていません",
    lateNoteAria: "パスポートの遅れについてのメモ",
    lateNoteHeading: "{day}のパスポートの遅れについてのメモ",
    pastGapAria: "植物パスポートなし",
    pastGapRecordedOn: "過去の抜けを{day}に記録",
    recordedByAt: "記録：{by}さん、{at}",
    recordedByOnly: "記録：{by}さん",
    recordedAtOnly: "記録：{at}",
    hideDateChange: "日付の変更を閉じる",
    correctDateSent: "発送日を直す",
    changeDateSent: "発送日を変更",
    updateWhatWasDone: "対応内容を更新",
    recordWhatWasDone: "対応内容を記録",
    correctDateSentHint:
      "植物が実際に出る日を選んでください。前の日付は記録に残ります。",
    dateWithPassportHint:
      "パスポートの発行日は{day}です。その日から今日までの日を選んでください。前の日付は記録に残ります。",
    dateReasonLabel: "変更する理由（任意）",
    dateReasonPlaceholder: "配送業者が1日遅れて来た",
    dateChangesHeading: "発送日の変更",
    dateChanged: "{before}から{after}に変更（{by}、{at}）。",
    changeReason: "理由：{reason}",
    saveDateSent: "発送日を保存",
    actionDateLabel: "対応した日",
    whatWasDoneLabel: "どう対応しましたか？",
    whatWasDonePlaceholder:
      "APHAの検査官に相談し、ロットの追跡を確認して、顧客に連絡した。",
    saveWhatWasDone: "対応内容を保存",
    packageHeading: "梱包{number}",
    lineDetailPlain: "ロット{code}、{tray}から",
    lineDetailInvoice: "ロット{code}、{tray}から、請求書{invoice}で販売",
    lineDetailInvoiceCustomer:
      "ロット{code}、{tray}から、請求書{invoice}で販売（{customer}）",
    propagatingWarningDetail:
      "観賞植物の繁殖用材料（種子、セル苗、挿し穂、若苗を含む）と、指定された果樹・野菜の繁殖用材料には、別に仕入先の書類も必要です。植物パスポートでは代わりになりません。",
    passportCaption: "梱包{number}のパスポート",
    passportPreviewCaption: "梱包{number}のパスポートのプレビュー",
    issuedOn: "発行 {day}",
    printPassport: "パスポートを印刷",
    markNotUsed: "未使用にする",
    voidReasonLabel: "このパスポートを使わなかった理由は？",
    voidReasonPlaceholder: "発送前に顧客の選択を間違えた",
    voidDateLabel: "日付",
    voidKeepNote:
      "パスポートは「未使用」として台帳に残り、この植物には新しいパスポートを発行できるようになります。",
    saveAsNotUsed: "未使用として保存",
    voidReasonRequired:
      "保存する前に、このパスポートを使わなかった理由を入力してください。",
    activeGrowthCheck:
      "この植物は、施設内で2週間以上、または屋外で4週間以上、ここで途切れずに育っています。分からない場合は空欄のままにすると、パスポートには入手元の国が表示されます。",
    loadingPreview: "パスポートのプレビューを読み込んでいます…",
    refreshPreview: "プレビューを更新",
    previewPassport: "パスポートをプレビュー",
    confirmMissingReceivedPassport:
      "仕入先のパスポートが記録されていないことを理解したうえで、このパスポートを発行します。",
    confirmAuthorisation:
      "当苗圃の植物検疫の認可が本日有効であることを確認しました。",
    confirmExamined:
      "この梱包の植物を今点検し、出荷できる状態であることを確認しました",
    findingsLabel: "気づいたこと（任意）",
    findingsPlaceholder: "病害虫は見られませんでした",
    checkPreviewFirst:
      "先にプレビューを確認してください。発行したパスポートは変更できません。",
    issueBlockedPreview:
      "先に上のパスポートの問題を直し、プレビューを更新してください。",
    issueBlockedAuth:
      "植物検疫の認可が有効であることを確認し、上のボックスにチェックを入れてください。",
    issueBlockedMissingReceived:
      "仕入先のパスポートを受け取らずに発行することを確認し、上のボックスにチェックを入れてください。",
    issueBlockedExamined:
      "この梱包の植物を点検したことを確認し、上のボックスにチェックを入れてください。",
    issuePassportButton: "パスポートを発行",
    onePassportFootnote:
      "梱包ごとに1枚のパスポートを発行します。Bは1回だけ、続いてロットごとに学名、コード、原産地をまとめて記載します。点検はあなたの名前で各トレイに記録されます。",
    plantsNeverWentButton: "この植物は出荷されなかった",
    removeConsignment: "この出荷を取り除く",
    dateSentLabel: "出荷日",
    notSentConfirmBody:
      "この出荷を「出荷されなかった」にすると、出荷済みやパスポートなしとして数えられなくなります。不使用にしたパスポートは植物衛生台帳に残ります。",
    notSentWithPassportBody:
      "この出荷は出荷済みとして数えられなくなります。パスポートは今日の日付と入力した理由で未使用になり、植物衛生台帳に残ります。",
    notSentReasonLabel: "出荷されなかった理由（任意）",
    notSentReasonNeededLabel: "出荷されなかった理由",
    notSentReasonPlaceholder: "出荷前にお客様がキャンセルした",
    confirmPlantsNeverWent: "出荷されなかったことを確認",
    propagatingWarningNew:
      "観賞用植物の増殖用資材（種子、プラグ苗、挿し穂、幼苗を含む）や、指定された果樹・野菜の増殖用資材の場合は、植物に添える仕入先書類を別に用意してください。パスポートはその代わりにはなりません。",
    howAreTheyGoing: "どのように運びますか？",
    withinTenMiles: "10マイル（16 km）以内で同じ登録",
    overTenMiles: "10マイル（16 km）超、または別の登録",
    passportNeededLead: "パスポートが必要です。",
    noPassportNeededLead: "パスポートは不要です。",
    customersLoadError:
      "顧客リストを読み込めませんでした。植物の届け先はそのまま入力できます。もう一度試すこともできます。",
    goingTo: "出荷先",
    notOnCustomerList: "顧客リストにない相手",
    recipientNameLabel: "名前",
    recipientNamePlaceholder: "植物の届け先",
    vatCustomerNotice:
      "{name}にはVAT番号（{vat}）があるため、事業者と思われます。事業者向けの植物は、直接引き取りの場合でも英国の植物パスポートが必要です。",
    confirmHomeGardener:
      "この植物は個人が自宅の庭で使うためのもので、事業者、造園業者、店舗、自治体、慈善団体向けではないことを確認しました。",
    goingOn: "出荷予定日",
    notesOptional: "メモ（任意）",
    notesPlaceholder: "運送業者、注文番号など",
    bothStockAndInvoicedFailed:
      "トレイと請求済みの植物を読み込めなかったため、まだ送る植物を選べません。もう一度お試しください。",
    stockLoadFailed:
      "トレイを読み込めなかったため、まだ送る植物を選べません。もう一度お試しください。",
    invoicedLoadFailed:
      "請求済みの植物を読み込めませんでした。必要な場合はもう一度お試しください。",
    doesntTakeOffTray:
      "植物はトレイから、または請求済みなら売上請求書から選べます。出荷を記録しても、トレイの植物は減りません。減らすには、トレイで「販売」を押すか、売上請求書でトレイを選んでください。",
    noCountedTrays: "出荷に使える、数を記録済みのトレイがありません。",
    trayLabel: "トレイ",
    chooseOption: "選択…",
    inTraysGroup: "トレイの中",
    alreadyInvoicedGroup: "請求済み",
    plantsLabel: "株数",
    removeTray: "このトレイを外す",
    overdrawnError: "そのトレイには{holds}しかなく、全梱包の合計に足りません。",
    addAnotherTray: "トレイを追加",
    removePackage: "この梱包を外す",
    addAnotherPackage: "梱包を追加",
    recordConsignment: "出荷を記録",
    searchLabel: "出荷を検索",
    searchPlaceholder: "顧客名または番号",
    pastGapsHeading: "過去の抜け",
    pastGapsIntro:
      "植物パスポートなしで出荷され、その後の対応が記録されている出荷です。記録に残り、削除されることはありません。",
    actionRecordedOn: "{day}に対応を記録",
    notSentHeading: "出荷されなかった植物",
    notSentIntro:
      "出荷前に取りやめた出荷です。出荷済みとしては数えません。不使用にしたパスポートは植物衛生台帳に残ります。",
    plantsNeverWentTag: "出荷されなかった",
    emptyTitle: "出荷はまだありません。",
    emptyBody:
      "他社への販売や郵送で植物を出荷するときに記録すると、UK Plant Passportを発行できます。",
    recordFirstConsignment: "最初の出荷を記録",
    noSearchMatches: "検索に合う出荷はありません。",
    recordedOnByThisConsignmentNo:
      "{notSentAt}に{notSentBy}が記録：{notSentReason} この出荷は、出荷済みやパスポートなしとして数えられなくなりました。",
    recordedOnByThisConsignmentNo2:
      "{notSentAt}に{notSentBy}が記録しました。この出荷は、出荷済みやパスポートなしとして数えられなくなりました。",
    recordedOnThisConsignmentNoLonger:
      "{notSentAt}に記録：{notSentReason} この出荷は、出荷済みやパスポートなしとして数えられなくなりました。",
    recordedOnThisConsignmentNoLonger2:
      "{notSentAt}に記録しました。この出荷は、出荷済みやパスポートなしとして数えられなくなりました。",
    anyPassportsMarkedNotUsedStay:
      "不使用にしたパスポートは植物衛生台帳に残ります。",
    recorded: "記録しました。",
    notUsed: "未使用",
    passportIssuedMarkedNotUsedOn:
      "{notUsed}：{issuedOn}にパスポートを発行、{voidedOn}に不使用にしました（{voidReason}）。",
    passportIssuedMarkedNotUsedOn2:
      "{notUsed}：{issuedOn}にパスポートを発行、{voidedOn}に不使用にしました。",
    passportIssued: "{notUsed}：{issuedOn}にパスポートを発行（{voidReason}）。",
    passportIssued2: "{notUsed}：{issuedOn}にパスポートを発行。",
    ukPlantPassportsCoverGreatBritain:
      "英国の植物パスポートが有効なのはグレートブリテンのみです。",
    sendingPlantsToNorthernIrelandNeeds:
      "北アイルランドへ植物を送るには、北アイルランド植物衛生ラベル（NIPHL）または植物検疫証明書が必要です。この住所またはメモには、北アイルランドの郵便番号（BT）が含まれているようです。",
    sendingPlantsToNorthernIrelandNeeds2:
      "北アイルランドへ植物を送るには、北アイルランド植物衛生ラベル（NIPHL）または植物検疫証明書が必要です。",
    invoice: "請求書 {invoiceNumber}",
    wentWithoutAPassport: "パスポートなしで出荷",
    passportsIssued: "パスポート発行済み",
  },
  passports: {
    problems: {
      notExamined: "先に植物を点検し、チェックを入れてください。",
      authorisationUnconfirmed:
        "このパスポートを発行する前に、植物衛生の認可が本日有効であることを確認してください。",
      missingReceivedPassportUnconfirmed:
        "この植物には仕入先のパスポートが記録されていません。発行する前に、上のボックスにチェックを入れて確認してください。",
      alreadyVoided: "このパスポートはすでに不使用になっています。",
      tooMany:
        "このトレイには今それだけの数がありません。数を確認してください。",
      changed:
        "開いた後にDが変わったため、何も発行されていません。上のパスポートを確認してから発行してください。",
      cannotIssue:
        "このパスポートを発行できない理由があります。もう一度開いて確認してください。",
      badRequest: "植物の届け先を200文字未満で入力してください。",
      generic: "発行できませんでした。もう一度お試しください。",
    },
    hints: {
      blocked: "先に上の足りない項目を入力してください。",
      needIssuedTo: "植物の届け先を入力",
      needExamined: "点検したことにチェック",
      needAuthorisation: "認可が有効であることを確認",
      needMissingReceived: "受領パスポートなしで発行することを確認",
      toIssue: "発行するには、次のことが必要です：{steps}。",
      range: "1～{available}株に使えます。",
    },
    issueHeading: "ここで発行したパスポート",
    draftLoadError:
      "パスポートの情報を読み込めませんでした。もう一度お試しください。",
    saleFailedAfterPassport:
      "パスポートは発行されましたが、トレイの販売を記録できませんでした。販売は別に記録してください。",
    issueNetworkError:
      "発行できませんでした。接続を確認して、もう一度お試しください。",
    previewCaption: "発行されるパスポート",
    confirmActiveGrowth:
      "この植物が上記の期間、活発に生育していたことを確認しました。元の国のままにする場合はチェックを入れないでください。",
    xylellaUncheckedCaution:
      "この植物がXylellaの宿主かどうか記録されていないため、宿主として扱われます。「植物」で確認してください。",
    howManyLabel: "対象となる株数",
    overMaxMessage:
      "ここには{available}しかありません。1～{available}の数を入力するか、トレイを数えてください。",
    trayHas: "このトレイには{available}あります。",
    goingTo: "出荷先",
    goingToPlaceholder: "植物の届け先の事業者",
    confirmExamined:
      "この植物を今点検し、出荷できる状態であることを確認しました",
    previewFootnote:
      "先に上のプレビューを確認してください。発行したパスポートは変更できず、点検はあなたの名前でトレイに記録されます。",
    loadBothError:
      "植物パスポートの情報を読み込めませんでした。少し待ってからもう一度お試しください。",
    loadDraftError:
      "新しいパスポートの内容を確認できなかったため、まだ発行できません。もう一度お試しください。",
    loadIssuedError:
      "発行済みのパスポートを読み込めませんでした。もう一度お試しください。",
    issueStartButton: "パスポートを発行",
    checkingCanIssue: "パスポートを発行できるか確認しています…",
    voidReasonPlaceholder: "顧客の間違い、または出荷されなかった",
    voidKeepNote:
      "パスポートは「不使用」として台帳に残り、削除されることはありません。",
    noneIssuedYet: "この植物のパスポートはまだ発行されていません。",
    screenTitle: "植物パスポート",
    receivedHeading: "植物と一緒に受領",
    receivedLoadError:
      "受領したパスポートを読み込めませんでした。もう一度お試しください。",
    prefillError:
      "パスポートの内容を自動入力できませんでした。ラベルを見ながら入力できます。",
    savedAskedNote:
      "仕入先に依頼した日を保存しました。パスポートが届いたら、ここに記録してください。",
    savedPhytoNote: "植物検疫証明書 {number} を保存しました。",
    certificate: {
      correct: "この証明書を直す",
      reasonLabel: "変更する理由",
      reasonPlaceholder: "番号を書き間違えた",
      keptNote: "前の証明書は、入力した理由とともに植物衛生台帳に残ります。",
      save: "訂正を保存",
      remove: "この証明書を取り除く",
      removeConfirm:
        "この証明書を取り除きますか？別の証明書を追加するまで、ここには証明書の記録がなくなります。",
      reasonNeeded:
        "この証明書を変更する、または取り除く理由を書いてください。",
      alreadyRecorded:
        "証明書はすでに記録されています。変更するには、ロットを追跡するか種袋を開いて、「この証明書を直す」を押してください。",
      gone: "この証明書はすでに取り除かれています。",
      changesHeading: "変更または取り除いた証明書",
      replaced: "証明書{before}を{after}に差し替え（{by}、{at}）。",
      removed: "証明書{before}を取り除いた（{by}、{at}）。",
    },
    askedValidationError: "仕入先に依頼した日を確認してください。",
    phytoValidationError: "植物検疫証明書の番号と日付を入力してください。",
    copiedConfirmError:
      "仕入先の植物パスポートのラベルから書き写したことを確認し、ボックスにチェックを入れてください。",
    receivedSaveError: "日付とA、B、Dを確認してください。",
    statusUpdateError:
      "そのパスポートを更新できませんでした。もう一度お試しください。",
    receivedQuestion: "この植物に植物パスポートは付いていましたか？",
    modeYes: "はい、仕入先のラベルから書き写す",
    modeAsked: "いいえ、仕入先に依頼済み",
    modePhyto: "植物検疫証明書が付いていた（直接輸入）",
    dateAsked: "依頼した日",
    noteOptional: "メモ（任意）",
    askedPlaceholder: "仕入先にパスポートをメールで依頼",
    phytoNumberLabel: "植物検疫証明書の番号",
    phytoDateLabel: "証明書の日付",
    copyDirectlyNote:
      "仕入先の植物パスポートのラベルからそのまま書き写してください。BとDは記録から自動入力されません。",
    suppliersLoadError:
      "仕入先リストを読み込めませんでした。前に戻り、植物パスポートを開き直してください。",
    supplierLabel: "仕入先",
    chooseSupplier: "選択…",
    dateReceived: "受領日",
    partALabel: "A：学名",
    partBLabel: "B：登録番号（ラベルから）",
    supplierHint:
      "保存済みの仕入先情報では {partB} です（ラベルを確認してください）。",
    partCLabel: "C：トレーサビリティコード",
    partDLabel: "D：原産地（ラベルから）",
    batchHint:
      "保存済みのロット情報では {partD} です（ラベルを確認してください）。",
    partELabel: "E（印字されている場合）",
    copiedConfirmTick: "仕入先の植物パスポートのラベルから書き写しました",
    saveDateAsked: "依頼日を保存",
    saveCertificate: "証明書を保存",
    savePassport: "パスポートを保存",
    copiedBlockedStatus:
      "保存する前に、仕入先の植物パスポートのラベルから書き写したことを確認し、上のボックスにチェックを入れてください。",
    addReceivedButton: "受領したパスポートを追加",
    receivedCaption: "{supplier}から受領したパスポート",
    receivedSummaryTail: "{supplier}から、{day}",
    plantsChangedCaution:
      "この植物はその後鉢上げされたため、このパスポートの対象ではなくなりました。必要な相手に販売する前に、上で新しいパスポートを発行してください。",
    noneReceivedYet: "この植物の受領パスポートは記録されていません。",
    seedFields: {
      boughtInAria: "受領した植物パスポート",
      seedAria: "種子の植物パスポート",
      boughtInIntro:
        "植物のラベルまたは納品書でUK Plant Passportを確認してください。植え付け用に購入した植物をグレートブリテン内で移動するときは、仕入先のパスポートが必要です。",
      seedIntro:
        "種袋または仕入先の書類でUK Plant Passportを確認してください。規制対象の種子（トマト、ピーマン、トウガラシ、一年草のヒマワリ、タマネギ、リーキ、エンドウ、インゲンなど）を植え付け用にグレートブリテン内で移動するときは、仕入先のパスポートが必要です。",
      boughtInNeedSupplier:
        "パスポートを結び付けられるよう、「入手元」で仕入先を選んでください。",
      seedNeedSupplier:
        "この種子を購入した場合は、パスポートを結び付けられるよう、「入手元」で仕入先を選んでください。",
      addPlantsPassport: "植物のパスポートを追加",
      addSeedPassport: "種子のパスポートを追加",
      addLaterHint:
        "仕入先のパスポートが手元にない場合は、後でトレイの植物パスポートまたは「未入力項目」から追加できます。",
      legend: "パスポートには何と書いてありますか？",
      plantsArrivedLabel: "植物はいつ届きましたか？",
      seedArrivedLabel: "種子はいつ届きましたか？",
      partA: "A：学名",
      partB: "B：登録番号",
      partCBoughtIn: "C：トレーサビリティコード（記載がある場合）",
      partCSeed: "C：トレーサビリティコード",
      partD: "D：2文字の原産地コード",
      partE: "E：パスポートに記載がある場合",
      addLaterButton: "パスポートを後で追加",
      checkPlantsLink: "パスポートが必要な植物を確認",
      checkSeedsLink: "パスポートが必要な種子を確認",
    },
  },
  resolve: {
    categories: {
      SeedBalanceUncertain: {
        label: "種袋の残量",
        shortLabel: "種袋の残量",
        help: "使った量を測らずに種袋の一部をまきました。袋に残っている量を確認してください。",
      },
      SeedPlantUnmatched: {
        label: "植物が未設定の種子",
        shortLabel: "植物が未設定の種子",
        help: "まき終えたこれらの種袋は、まだ植物リストの植物に結び付けられていません。",
      },
      SeedPassportMissing: {
        label: "未記録のパスポート",
        shortLabel: "パスポート",
        help: "APHAのトレーサビリティのため、購入した植物と規制対象の種子には、受領したUK Plant Passportの記録が必要です。",
      },
      TrayUncounted: {
        label: "数えていないトレイ",
        shortLabel: "数えていないトレイ",
        help: "これらの苗は、株数を数えないまま3週間以上育っています。",
      },
      BatchProvenanceGap: {
        label: "ロットの入手元",
        shortLabel: "入手元",
        help: "これらのロットには、種子庫、仕入先、仕入請求書のいずれとの結び付きもありません。",
      },
      BatchCostMissing: {
        label: "未記録のロットの費用",
        shortLabel: "ロットの費用",
        help: "これらのロットには、種子や植物の費用がまだ記録されていません。",
      },
      PlantBotanicalMissing: {
        label: "学名",
        shortLabel: "学名",
        help: "UK Plant PassportのAには、栽培中のこれらの植物の完全な学名（属名と種名、または属名のあとにsp.）が必要です。",
      },
      PlantXylellaUnchecked: {
        label: "Xylellaの確認",
        shortLabel: "Xylellaの確認",
        help: "APHAの植物検疫検査と植物パスポートの原産地ルールのため、栽培中の各植物がXylella fastidiosaの宿主になりうるかを確認してください。",
      },
    },
    presets: {
      halfFixed: "残り半分（0.5）",
      threeQuartersFixed: "残り4分の3（0.75）",
      quarterFixed: "残り4分の1（0.25）",
      half: "残り半分（{amount}）",
      amountLeft: "残り{amount}",
    },
    validation: {
      enterRemaining: "袋に残っている量を入力してください。",
      enterPositive: "0以上の量を入力してください。",
      enterMinimum: "袋が空なら0、そうでなければ0.001以上を入力してください。",
      mustBeLess: "残量は、種まき前の量より少なくなければなりません。",
      minUsedEach:
        "使用量は、測っていない種まき1回につき0.001以上残るようにしてください。",
      seedsPerPacket:
        "1袋あたりの種子数を整数で入力するか、空欄のままにしてください。",
    },
    provenanceGap: {
      missingSeedStock: "種袋や請求書に結び付けずに、種子から始めました。",
      missingSupplier:
        "購入した植物に、仕入先または請求書との結び付きがありません。",
      missingInvoiceBoughtIn:
        "購入した植物が、まだ仕入請求書に結び付けられていません。",
      missingInvoiceOther: "まだ仕入請求書に結び付けられていません。",
      missingOrigin: "UK Plant Passportに必要な原産国がありません。",
      fallback: "仕入先または入手元がありません。",
    },
    stages: {
      Sown: "播種",
      Germinated: "発芽",
      PrickedOut: "仮植え",
      PottedOn: "鉢上げ",
      Ready: "販売可",
      Cuttings: "挿し木",
      BoughtIn: "仕入れ苗",
      Growing: "栽培",
    },
    batchDetail: {
      noStartNoTray: "今はどのトレイにもありません。",
      noStartOneTray: "トレイ {trays} にあります。",
      noStartManyTrays: "トレイ {trays} にあります。",
      boughtInNoTray: "{day}に届き、今はどのトレイにもありません。",
      boughtInOneTray: "{day}に届き、トレイ {trays} にあります。",
      boughtInManyTrays: "{day}に届き、トレイ {trays} にあります。",
      cuttingsNoTray: "{day}に挿し穂を取り、今はどのトレイにもありません。",
      cuttingsOneTray: "{day}に挿し穂を取り、トレイ {trays} にあります。",
      cuttingsManyTrays: "{day}に挿し穂を取り、トレイ {trays} にあります。",
      sownNoTray: "{day}に種をまき、今はどのトレイにもありません。",
      sownOneTray: "{day}に種をまき、トレイ {trays} にあります。",
      sownManyTrays: "{day}に種をまき、トレイ {trays} にあります。",
    },
    bulkEmptyError: "種袋の1つを更新できませんでした。リストを更新しています。",
    loadError:
      "未入力項目を読み込めませんでした。1分ほど待ってからもう一度お試しください。",
    fallbacks: {
      unmatchedSeedPacket: "植物が未設定の種袋",
    },
    unmeasuredFallback: "この袋から、量を測らずに種をまきました。",
    alreadyUpdated: "この種袋はすでに更新されたため、リストから外れました。",
    balanceBadRequest:
      "残量と1袋あたりの種子数を確認して、もう一度お試しください。",
    balanceSaveError:
      "種子の残量を保存できませんでした。1分ほど待ってからもう一度お試しください。",
    markedEmptyDone: "{label}を空（使い切り）にしました。",
    confirmDiscard:
      "この種袋を廃棄済みにしますか？まける種子として数えられなくなります。",
    discardError:
      "その袋を廃棄済みにできませんでした。もう一度お試しください。",
    choosePlantFirst: "先にリストから植物を選んでください。",
    plantMatchBadRequest:
      "その植物を結び付けられませんでした。使用中の植物を選んで、もう一度お試しください。",
    plantMatchError:
      "植物との結び付けを保存できませんでした。もう一度お試しください。",
    copyFallback: "上のメッセージを選択してコピーしてください。",
    phytoRequired: "植物検疫証明書の番号と日付を入力してください。",
    passportFieldsRequired:
      "仕入先、受領日、パスポートのA、B、Dを確認してください。",
    passportSaveError:
      "仕入先、受領日、パスポートの各項目を確認してください（A、B、Dは必須です）。",
    countInvalid:
      "1株以上の整数を入力するか、トレイを開いて全株を枯死として記録してください。",
    confirmNotKnown:
      "このロットの費用は誰にも分からないことにしますか？費用と利益の数字から除かれます。今はどのトレイにもないため、後から変更できません。",
    enrichError:
      "学名を補えませんでした。1分ほど待ってからもう一度お試しください。",
    enrichNoneFound: {
      other:
        "この{count}種類の植物の種は自動では見つかりませんでした。植物一覧から選ぶか、下に属名と種名を入力してください。",
    },
    botanicalValidation:
      "属名と種名、または属名のあとに「sp.」を付けて入力してください。",
    botanicalSaveError: "学名を保存できませんでした。もう一度お試しください。",
    speciesLinkError:
      "その種を結び付けられませんでした。もう一度お試しください。",
    xylellaSaveError:
      "Xylellaの確認を保存できませんでした。もう一度お試しください。",
    xylellaBulkError:
      "Xylellaの確認を保存できませんでした。もう一度お試しください。",
    xylellaAutoError:
      "Xylellaの自動確認を実行できませんでした。1分ほど待ってからもう一度お試しください。",
    xylellaAutoAlreadyDone:
      "栽培中のすべての植物で、Xylellaの宿主かどうかがすでに記録されています。",
    xylellaAutoNoneFound: {
      other:
        "この{count}種類の植物は、Xylellaの宿主かどうかを自動で判断できませんでした。下で1つずつ記録してください。",
    },
    checkingMissing: "未入力項目を確認しています…",
    emptyOwner: "すべて入力済みです。今、未入力項目はありません。",
    emptyStaff: "今、あなたが入力する項目はありません。",
    intro: "リストを離れずに、足りない項目をここで入力できます。",
    filterAria: "未入力項目を種類で絞り込む",
    confirmAllEmpty: "{count}件すべて空と確認",
    markAllSingleEmpty: "1袋だけの種袋をすべて空にする（{count}）",
    enrichingBotanical: "学名を補っています…",
    autoFillBotanical: "学名を自動入力",
    checkingXylella: "Xylellaの宿主を確認しています…",
    autoCheckXylella: "Xylellaの宿主を自動確認",
    confirmAllNotXylella: "{count}件すべてXylellaの宿主でないと確認",
    markNonHighRiskNotHosts: "高リスクでない{count}件を宿主でないと記録",
    supplierNotSet: "仕入先が未設定",
    botanicalNone: "学名はまだ記録されていません。",
    botanicalNoneInTrays: {
      other: "学名はまだ記録されていません。トレイ {trays} で栽培中です。",
    },
    growingInTrays: {
      other: "トレイ {trays} で栽培中",
    },
    inYourPlantList: "あなたの植物リストにあり",
    highRiskNote:
      "グレートブリテンでXylella fastidiosaの高リスク宿主です。UK Plant Passportを発行する前に確認してください。",
    emptyMarkFinished: "空、使い切りにする",
    otherAmountLeft: "その他の残量",
    openSeedDetails: "種子の詳細を開く",
    amountLeftUnit: "残量（{unit}）",
    approxSeedsPerPacket: "1袋あたりのおよその種子数（任意）",
    searchForDescription: "「{description}」を検索",
    matchToPlantLabel: "植物に結び付ける",
    matchToPlantSearch: "植物を検索するか、植物一覧から追加",
    supplierMessageIntro: "仕入先に送れるメッセージ：",
    askedNotePlaceholder: "営業窓口にメール済み",
    staysOpenUntilArrives:
      "パスポートが届いて記録するまで、未完了のまま残ります。",
    phytoPlaceholder: "例：NL-PHYTO-2026-88",
    copyPartBDNote:
      "BとDは、仕入先の植物パスポートのラベルからそのまま書き写してください。仕入先やロットの記録からは自動入力されません。",
    chooseSupplierOption: "仕入先を選択…",
    partALabel: "A（学名）",
    partAPlaceholder: "Solanum lycopersicum",
    partBLabel: "B（ラベルにある仕入先の登録番号）",
    partCLabel: "C（トレーサビリティコード）",
    partDLabel: "D（ラベルにある原産国）",
    partELabel: "E（任意、記載がある場合）",
    recordReceivedPassport: "受領したパスポートを記録",
    howManyPlantsLabel: "何株ありますか？",
    sayWhereFrom: "入手元を記録",
    matchFromPlantLists: "植物一覧から選ぶ",
    chooseSpeciesLabel: "この植物の種を選ぶ",
    botanicalInputLabel: "学名（属名と種名）",
    botanicalInputPlaceholder: "例：Rudbeckia hirta または Primula sp.",
    saveBotanicalName: "学名を保存",
    yesXylellaHost: "はい、Xylellaの宿主です",
  },
  resolveGuideUi: {
    whyThisMatters: "これが大切な理由",
    whatToLookOutFor: "気をつけること",
    officialGuidance: "公式の案内と参考資料",
  },
  resolveGuides: {
    SeedBalanceUncertain: {
      title: "種まき済みの種袋の残量を確認する",
      summary:
        "種の数や重さを量らずにまいた種袋を確認し、種子庫の数字を正しく保ちましょう。",
      whyItMatters:
        "袋単位で、または数えずに種をまいた場合、Hortiplannerはあなたが種袋を確認するのを待ってから、空として印を付けたり費用をロットに分けたりします。",
      step1:
        "種子庫にある実際の種袋を見て、使える種が残っているか確かめてください。",
      step2:
        "使える種が残っていなければ「空、使い切りにする」を押し、残っている場合は「その他の残量」を押して残りの袋数、粒数、またはグラム数を入力してください。",
      step3:
        "1袋だけの種袋をいくつも使い切った場合は、リストの上にあるバーでまとめて空にできます。",
    },
    SeedPlantUnmatched: {
      title: "種まき済みの種袋を植物リストに結び付ける",
      summary:
        "まいた種袋を一覧の植物に結び付けると、学名、栽培のヒント、パスポートのルールが作物を追い続けます。",
      whyItMatters:
        "仕入請求書には、略した名前の横に商品番号がよく書かれています。種袋を一覧の植物に結び付けると学名が付き、UK Plant PassportやXylellaのルールが当てはまるかHortiplannerが確認できます。",
      step1: "各行で検索し、植物一覧から該当する植物を選んでください。",
      step2:
        "まだ一覧にない植物は、検索画面からそのまま学名とVAT区分を付けて追加できます。",
      step3:
        "請求書の文面に包装コードなどが入っているときは、種名と品種名をよく確かめてください。",
    },
    SeedPassportMissing: {
      title: "受領したUK Plant Passportを記録する",
      summary:
        "仕入先のラベル、種袋、納品書からA～Dを書き写しておくと、届いた植物がどこから来たかをたどれます。",
      whyItMatters:
        "植え付け用に購入した植物と一部の規制対象の種子（トマト、ピーマン、トウガラシ、一年草のヒマワリ、タマネギ、リーキ、エンドウ、インゲン、カブ、ルタバガ、ナタネなど）は、グレートブリテン内で取引するときに UK Plant Passport が必要です。Hortiplannerはあなたが記録した内容を確認し、APHAの検査に備えられるようにします。",
      step1:
        "植物のラベル、種袋、納品書類でUK Plant Passportの枠（A、B、C、D）を探してください。",
      step2:
        "学名（A）、先頭のGBを除いた仕入先のAPHA登録番号（B）、ロットまたはトレーサビリティコード（C、記載がある場合）、2文字の国コード（D）を入力し、仕入先のラベルから書き写したことを確認してチェックを入れてください。",
      step3:
        "パスポートが届いていない場合は「いいえ、仕入先に依頼済み」を選び、依頼日を記録して催促用のメッセージをコピーできます（届くまで未完了のままです）。直接輸入の場合は「植物検疫証明書が付いていた（直接輸入）」を選び、証明書番号と日付を入力してください。",
      link1:
        "GOV.UK：グレートブリテンで植物を取引するための植物パスポートの発行（英語）",
      link2: "GOV.UK：UK Plant Passportが必要な植物と種子の一覧（英語）",
    },
    TrayUncounted: {
      title: "発芽したのに数えていないトレイを数える",
      summary:
        "苗が見分けられる大きさになったら、発芽したトレイの株数を記録し、在庫の数字を確かなものにしましょう。",
      whyItMatters:
        "重さや袋単位で、または数えずにまいたトレイには、誰かが数えるまで株数がありません。数えると、栽培中の株数、発芽率、ロットの1株あたりの費用が更新されます。",
      step1:
        "トレイの株数を入力して「数を保存」を押すか、「トレイを開く」を押して状態の確認や苗の仮植えを行ってください。",
      step2:
        "「作業を記録」からトレイの一部を仮植えするときは、移す分を数え、残りを数えるにはまだ早い場合は「数えずにおく」を選んでください。",
      step3:
        "まったく発芽しなかった場合は、「トレイを開く」を押して枯死として記録するとトレイをきれいに閉じられます。",
    },
    BatchProvenanceGap: {
      title: "各ロットの入手元を記録する",
      summary:
        "各ロットを仕入先、仕入請求書、または自家採種の種子に結び付け、追跡が途切れないようにします。",
      whyItMatters:
        "APHAの植物検疫検査とUK Plant Passportの原産国ルールでは、元の材料がどこから来て、いつ苗圃に入ったかが重要です。",
      step1:
        "仕入先の種子やプラグ苗の場合は、ロットを種子庫の種袋または保存済みの仕入請求書の明細に結び付けてください。",
      step2:
        "自家採種の種子や請求書のない残りの種子から始めたロットは、原産国（通常はGB）とともにそのことを記録してください。",
      step3:
        "結び付けたら、今後の植物パスポートで在国期間が正しく計算されるよう、Dの原産国が入っているか確認してください。",
    },
    BatchCostMissing: {
      title: "未記録のロットの費用を追加する",
      summary:
        "種子や購入した植物の費用を記録し、栽培原価と利益の数字を正しく保ちましょう。",
      whyItMatters:
        "Hortiplannerは、最初の種子やプラグ苗の費用に鉢、用土、ラベルを加えて、1株あたりの費用とロットの利益を計算します。費用のないロットがあると、会計の数字が不完全になります。",
      step1:
        "このロットの元になった種子または購入した植物の合計金額（VATが請求された場合はVAT込み）を入力してください。",
      step2:
        "手持ちの在庫で費用がかかっていない場合や、請求書をなくした場合は、無料または不明と記録すると、このリストから外れます。",
      step3:
        "請求書がすでに「仕入れ」に記録されている場合は、費用を入力し直さず、ロットをその請求書に結び付けてください。",
    },
    PlantBotanicalMissing: {
      title: "UK Plant Passport用に学名を追加する",
      summary:
        "パスポートに有効なAが印刷されるよう、栽培中の各作物の属名と種名を記録してください。",
      whyItMatters:
        "UK Plant PassportのAには必ず学名（属名と種名、種が混ざっているか不明の場合は属名のあとに「sp.」）が必要です。学名があれば、HortiplannerがXylellaの宿主の属や規制対象の種子を自動で見分けることもできます。",
      step1:
        "「学名を自動入力」を押すと、種袋の表記と植物一覧から学名を探せます。",
      step2:
        "候補が見つからないか不明確な場合は、その行で「植物一覧から選ぶ」を押し、一般名または学名で検索してください。",
      step3:
        "Solanum lycopersicum や Lavandula angustifolia のように、属名と種小名のつづりを確認してください。",
      link1:
        "GOV.UK：グレートブリテンで植物を取引するための植物パスポートの発行（英語）",
      link2: "GOV.UK：UK Plant Passportが必要な植物の一覧（英語）",
    },
    PlantXylellaUnchecked: {
      title: "植物がXylella fastidiosaの宿主か確認する",
      summary:
        "栽培中の各植物が規制対象の宿主かどうかを確認すると、HortiplannerがUK Plant Passportの正しい原産地ルールを適用します。",
      whyItMatters:
        "Xylella fastidiosaは、英国には見つかっていない深刻な細菌性の植物病害です。茎や葉で水を運ぶ管を詰まらせ、数百種の植物、ハーブ、樹木に葉焼け、しおれ、枝枯れを起こします。アワフキムシ（Philaenus spumarius）など、樹液を吸う昆虫が植物から植物へ広げます。GB Plant Passportのルールでは、高リスクの宿主植物（{genera}）は、原産国をGBと表示する前にグレートブリテンで丸1年間育てる必要があります。",
      step1:
        "Hortiplannerは、はっきりした学名をGBの高リスク宿主リストと自動で照合します。以前からある未確認の植物に学名が入っている場合は、「Xylellaの宿主を自動確認」を押してください。",
      step2:
        "手作業での確認が必要なのは、学名がないか、あいまいな場合だけです（例：Salvia sp.、Prunus sp.）。",
      step3:
        "高リスク宿主の属または種なら「はい、Xylellaの宿主です」を選ぶと、発行するパスポートでGBでの1年間の栽培が確認されます。そうでない場合は「いいえ、宿主ではない」を押すか、高リスクでない植物をまとめて確認するバーを使ってください。",
      urgentNote:
        "宿主となる種に、原因の分からない葉焼け、葉の縁の褐変、しおれ、枝枯れを見つけたら、すぐにロットを隔離し、移動、販売、散布をせず、APHA（0300 1000 313）またはDefra Plant Health Portalに報告してください。",
      photo1Alt:
        "Xylella fastidiosaにより、先端と縁から内側へ褐色の葉焼けが広がったセイヨウキョウチクトウ（Nerium oleander）の葉。",
      photo1Caption:
        "Nerium oleanderの葉焼け：水を運ぶ管が詰まって葉の縁に水が届かず、はっきりした茶色の帯ができます。",
      photo1Credit: "写真：Pompilid （CC BY-SA 3.0）",
      photo2Alt:
        "Xylella fastidiosaによる枝枯れで葉が枯れ、枝が裸になったオリーブの木。",
      photo2Caption:
        "オリーブ（Olea europaea）の枝枯れと枯れた葉。GBの高リスク宿主の1つです。",
      photo2Credit: "写真：Sjor （CC BY-SA 4.0）",
      photo3Alt:
        "アワフキムシ（Philaenus spumarius）の拡大写真。Xylella fastidiosaを広げる、よく見られる吸汁昆虫です。",
      photo3Caption:
        "アワフキムシ（Philaenus spumarius）。英国でよく見られ、植物の汁を吸い、宿主植物の間でXylellaを広げることがあります。",
      photo3Credit: "写真：Charles J. Sharp （CC BY-SA 4.0）",
      link1:
        "GOV.UK：グレートブリテンで植物を取引するための植物パスポートの発行（英語）",
      link2: "GOV.UK：UK Plant Passportが必要な規制対象植物（英語）",
      link3: "Defra Plant Health Portal：Xylella fastidiosa",
      link4: "Defra Plant Health Portal：疑わしい病害虫の報告（英語）",
      link5: "Wikipedia：Xylella fastidiosa",
    },
  },
  resolveQueue: {
    bulkConfirmedEmptyInMissingDetails: "「未入力項目」でまとめて空と確認",
    markedSinglePacketLotsAsEmpty: {
      other: "1袋だけの種袋{count}件を空（使い切り）にしました。",
    },
    seedPacket: "種袋",
    seedLot: "種子ロット",
    seedlings: "苗",
    tray: "{plantName}、トレイ {containerLabel}",
    batch: "ロット",
    batch2: "{plantName}、ロット {traceabilityCode}",
    plant: "植物",
    unmeasuredSowings: {
      other: "量を測っていない種まき：{parts}。",
    },
    updatedToLeft: "{label}を更新しました。残り{parsedAmount}です。",
    discardedFromMissingDetails: "「未入力項目」から廃棄",
    isMarkedAsDiscarded: "{item}を廃棄済みにしました。",
    isNowMatchedToAPlant: "{item}を植物に結び付けました。",
    messageCopied: "メッセージをコピーしました。",
    recordedThatYouAskedTheSupplier:
      "{item}について仕入先に依頼したことを記録しました。パスポートが届くまで未完了のままです。",
    recordedPhytosanitaryCertificateFor:
      "{item}の植物検疫証明書 {ppCertNumber} を記録しました。",
    recordedTheReceivedPlantPassportFor:
      "{item}の受領した植物パスポートを記録しました。",
    countedPlantsIn: {
      other: "{label}で{count}株を確認",
    },
    savedPlantsInTrayOnThis: {
      other: "トレイ {label} の{count}株をこの端末に保存しました。",
    },
    savedPlantsInTray: {
      other: "トレイ {label} の{count}株を保存しました。",
    },
    someoneElseHasAlreadyAnsweredFor:
      "ロット {traceabilityCode} はほかの人がすでに回答したため、このリストから外れました。",
    theCostForBatchCouldntBe:
      "ロット {traceabilityCode} の費用を保存できませんでした。1分ほど待ってからもう一度お試しください。",
    batchIsSavedAsCostingNothing:
      "ロット {traceabilityCode} は費用なしとして保存しました。",
    theCostOfBatchIsSaved: "ロット {traceabilityCode} の費用を保存しました。",
    youveSaidNobodyKnowsWhatBatch:
      "ロット {traceabilityCode} の費用は誰にも分からないと記録しました。",
    filledInBotanicalNamesForAll: {
      other: "{count}種類の植物に学名を入力しました。",
    },
    updatedPlants: {
      other: "{count}種類の植物を更新しました。",
    },
    stillNeedASpeciesCheck: {
      other: "{count}件はまだ種の確認が必要です。",
    },
    botanicalNameSavedAs: "{item}の学名を{raw}として保存しました。",
    matchedTo: "{item}を{scientificName}に結び付けました。",
    markedAsAXylellaHost: "{item}をXylellaの宿主と記録しました。",
    markedAsNotAXylellaHost: "{item}をXylellaの宿主でないと記録しました。",
    confirmedNonHighRiskPlantsAs: {
      other:
        "高リスクでない{count}種類の植物を、Xylellaの宿主でないと確認しました。",
    },
    markedWhether1PlantIsA:
      "1種類の植物がXylellaの宿主かどうかを自動で記録しました。",
    markedWhetherAllPlantsAreXylella:
      "{updated}種類の植物すべてについて、Xylellaの宿主かどうかを自動で記録しました。",
    markedWhetherPlantsAreXylellaHosts: {
      other: "{count}種類の植物がXylellaの宿主かどうかを自動で記録しました。",
    },
    missingDetails: "未入力項目",
    all: "すべて（{totalCount}）",
    singlePacketSowingsNeedTheirEmpty:
      "1袋だけを使った種まき{count}件で、袋が空になったかどうかの確認が必要です。",
    growingPlantsNeedAFullBotanical: {
      other:
        "栽培中の{count}種類の植物に、UK Plant Passport用の完全な学名が必要です。",
    },
    plantsHaveClearBotanicalNamesSo: {
      other:
        "{count}種類の植物は学名がはっきりしているため、Xylellaの宿主かどうかを自動で記録できます。",
    },
    unmarkedPlantsAreNotOnThe:
      "未記録の{count}種類の植物は、GBのXylella高リスク宿主リストにありません。",
    excludesHighRiskXylellaHosts:
      "Xylellaの高リスク宿主を除く：{GB_HIGH_RISK_XYLELLA_SUMMARY}。",
    startedWithAlreadyMeasured:
      "最初は{initialAmount} · {usedAmount}は計量済み。",
    startedWith: "最初は{initialAmount}。",
    lot: "ロット {sourceReference}",
    sowBy: "播種期限 {sowBy}",
    askedSupplierOn:
      "{supplierPassportAskedOn}に仕入先へ依頼：{supplierPassportAskedNote}。",
    askedSupplierOn2: "{supplierPassportAskedOn}に仕入先へ依頼。",
    sinceSownBatch:
      "{stageSince}から{stage} · 播種：{sownSummary} · {locationName} · ロット {traceabilityCode}",
    sinceSown: "{stageSince}から{stage} · 播種：{sownSummary} · {locationName}",
    sinceSownBatch2:
      "{stageSince}から{stage} · 播種：{sownSummary} · ロット {traceabilityCode}",
    sinceSown2: "{stageSince}から{stage} · 播種：{sownSummary}",
    sinceBatch:
      "{stageSince}から{stage} · {locationName} · ロット {traceabilityCode}",
    since: "{stageSince}から{stage} · {locationName}",
    sinceBatch2: "{stageSince}から{stage} · ロット {traceabilityCode}",
    since2: "{stageSince}から{stage}",
    sownBatch:
      "{stage} · 播種：{sownSummary} · {locationName} · ロット {traceabilityCode}",
    sown: "{stage} · 播種：{sownSummary} · {locationName}",
    sownBatch2: "{stage} · 播種：{sownSummary} · ロット {traceabilityCode}",
    sown2: "{stage} · 播種：{sownSummary}",
    batch3: "{stage} · {locationName} · ロット {traceabilityCode}",
    batch4: "{stage} · ロット {traceabilityCode}",
    supplier: "{startedAt} 仕入先：{supplierName}。",
    currentlyOnlyOneWordGrowingIn: {
      other:
        "現在は「{botanicalName}」（1語のみ）。トレイ {trays} で栽培中です。",
    },
    currentlyOnlyOneWord: "現在は「{botanicalName}」（1語のみ）。",
    growingInTrays: {
      other: "{botanicalName} · トレイ {trays} で栽培中",
    },
    inYourPlantList: "{botanicalName} · あなたの植物リストにあり",
    confirmedEmptyInMissingDetails: "「未入力項目」で空と確認",
    discardPacket: "種袋を廃棄",
    saveBalance: "残量を保存",
    savePlant: "植物を保存",
    openBatch: "ロットを開く",
    copyMessage: "メッセージをコピー",
    dateYouAsked: "依頼した日",
    noteOptional: "メモ（任意）",
    supplier2: "仕入先",
    dateReceived: "受領日",
    copyFromLabel: "ラベルから書き写す",
    supplierRecordSaysCheckTheLabel:
      "保存済みの仕入先情報では {ppHintPartB} です（ラベルを確認してください）。",
    lotNumber: "ロット番号",
    eGGbOrNl: "例：GB または NL",
    batchRecordSaysCheckTheLabel:
      "保存済みのロット情報では {ppHintPartD} です（ラベルを確認してください）。",
    saveDateAsked: "依頼日を保存",
    savePassport: "パスポートを保存",
    saveCount: "数を保存",
    openTray: "トレイを開く",
    whatTheCostWithVat: "{source}の費用、VAT込み（£）",
    saveCost: "費用を保存",
    itCostNothing: "費用はかからなかった",
    iDontKnow: "分からない",
    use: "「{suggestedBotanicalName}」を使う",
    noNotAHost: "いいえ、宿主ではない",
  },
  resolveFilterGuide: {
    hideGuide: "ガイドを隠す",
    showFullGuide: "ガイドをすべて表示",
    whatToDoHere: "ここですること",
    imageDetails: "画像の情報",
  },
  issuePassport: {
    soldFrom: "{labelCode}から{what}を販売",
    recordedAsSoldTo: "{what}を{issuedTo}への販売として記録しました。",
    goingTo: "出荷先",
    alsoTakeThesePlantsOffThe: {
      other: "この{count}株を販売済みとしてトレイからも減らす",
    },
    issuePassport: "パスポートを発行",
    thePassportHasBeenIssued: "パスポートを発行しました。",
    printItToGoWithThe: "印刷して植物に添えてください。{saleNote}",
    printItToGoWithThe2: "印刷して植物に添えてください。",
    passportIssued: "{issuedOn}にパスポートを発行",
    plantsTo: {
      other: "{issuedTo}へ{count}株、{issuedOn}",
    },
    plants: {
      other: "{count}株、{issuedOn}",
    },
    fromIssuedBy: "{labelCode}から、発行者：{issuedBy}",
    from: "{labelCode}から",
    notUsed: "未使用",
    markedNotUsedOn: "{voidedOn}に不使用に変更：{voidReason}",
    printPassport: "パスポートを印刷",
    markNotUsed: "未使用にする",
    date: "日付",
  },
  inspectionReadiness: {
    refresh: "更新",
    eGSam: "例：サム",
    quickPick: "すぐ選ぶ：",
    hi: "{recipientName}さん",
    hello: "こんにちは",
    note: "メモ：{note}",
    sending: "送信中…",
    hideDetails: "詳細を隠す",
    items: {
      other: "{count}品目",
    },
  },
} as const;
