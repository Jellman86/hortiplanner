export const auth = {
  appName: "Hortiplanner",
  signIn: {
    heading: "Hortiplanner",
    whoIsSigningIn: "どなたがサインインしますか？",
    passwordLabel: "パスワード",
    signInButton: "サインイン",
    signInWithExternal: "{name}でサインイン",
    signInWithPasskey: "パスキーでサインイン",
    carryOnWithoutSigningIn: "サインインせずに続ける",
    loadFailed:
      "サインイン方法を読み込めませんでした。少し待ってからもう一度お試しください。",
    passkeyStartFailed:
      "パスキーでのサインインを開始できませんでした。もう一度お試しください。",
    passkeyNotRecognised: "そのパスキーは認識されませんでした。",
    nameSignInFailed:
      "サインインできませんでした。オーナーにアカウントを確認してもらってください。",
    tooManyPasswordTries:
      "入力ミスが多すぎます。15分ほど待つか、オーナーに新しいパスワードを依頼してください。",
    tooManyDeviceTries:
      "この端末で間違いが続きました。15分待ってからもう一度お試しください。",
    wrongPassword: "パスワードが正しくありません。",
    enterName: "お名前を入力してください。",
    wrongNameOrPassword: "名前またはパスワードが正しくありません。",
    signedOutAgain: "サインアウトされました。もう一度サインインしてください。",
    signedOutWaiting: {
      other:
        "サインアウトされました。記録した{count}件は保管されており、サインインすると送信されます。",
    },
    otherWaitingNamed: {
      other:
        "{name}さんの記録{count}件がこの端末に保管されています。{name}さんがサインインすると送信されます。",
    },
    otherWaitingAnonymous: {
      other:
        "以前の記録{count}件がこの端末に保管されています。記録した人がサインインすると送信されます。",
    },
    passwordFormHeading: "パスワードでサインイン",
    yourNameLabel: "お名前",
    tapNameFallbackHint:
      "普段は名前をタップしてサインインしている場合は、オーナーにこの端末で一度サインインしてもらうか、パスワードを発行してもらってください。",
  },
  bench: {
    whoIsWorking: "どなたが作業しますか？",
    digitsEntered: {
      other: "{count}桁入力済み",
    },
    deleteLastDigit: "最後の1桁を削除",
    signInButton: "サインイン",
    thatsNotMe: "自分ではありません",
    noBenchPins:
      "共用端末の PIN を持っている人がまだいません。オーナーが「スタッフ」で設定できます。",
    stopBeingStation: "共用端末としての使用をやめる",
    leaveFailed: "この共用端末を終了できませんでした。もう一度お試しください。",
    tooManyPinTries:
      "入力ミスが多すぎます。15分ほど待つか、オーナーに新しいPINを依頼してください。",
    wrongPin: "PINが正しくありません。もう一度お試しください。",
    signInFailed: "サインインできませんでした。もう一度お試しください。",
  },
  setup: {
    heading: "Hortiplanner の初期設定",
    intro:
      "Hortiplanner は、小さな苗圃の記録を残すためのものです。何をまいたか、どこにあるか、いくらかかったか、誰が買ったかがわかります。自分の苗圃用に設定しているので、あなたがオーナーになります。パスワードを決めるか、このスマートフォンやパソコンにパスキーを保存してください。",
    rulesNote:
      "Hortiplannerの植物衛生規則はイングランドとウェールズ（APHA）向けです。税と請求書の規則は英国のものです。",
    missingCode:
      "セットアップコードがまだ決まっていません。Hortiplannerを導入した人が、サーバーの設定にコードを追加して再起動する必要があります。方法は導入ガイドにあります。",
    openSetupGuide: "導入ガイドを開く",
    alreadySetUp:
      "Hortiplannerはすでにセットアップ済みです。ページを更新してサインインしてください。",
    setupCodeLabel: "初期設定コード",
    setupCodeHint:
      "Hortiplannerの導入時に決めたものです。わからないときは、導入した人に聞いてください。",
    yourNameLabel: "お名前",
    passwordLabel: "パスワード（12文字以上）",
    usePasswordButton: "このパスワードを使う",
    createPasskeyButton: "パスキーを作成",
    wrongSetupCode: "初期設定コードが正しくありません。",
    enterNameAndPassword: "名前と、12文字以上のパスワードを入力してください。",
    enterName: "お名前を入力してください。",
    didntFinish: "初期設定を完了できませんでした。もう一度お試しください。",
  },
  invite: {
    heading: "Hortiplanner へようこそ",
    intro: "スマートフォンにパスキーを保存するか、パスワードを選んでください。",
    introInviterNursery:
      "{inviter}さんが{nursery}の記録に招待しました。トレイに行った作業をここで記録します。まず、サインインの方法を選んでください。",
    introNursery:
      "{nursery}の記録に招待されました。トレイに行った作業をここで記録します。まず、サインインの方法を選んでください。",
    introInviter:
      "{inviter}さんが苗圃の記録に招待しました。トレイに行った作業をここで記録します。まず、サインインの方法を選んでください。",
    introGeneric:
      "苗圃の記録に招待されました。トレイに行った作業をここで記録します。まず、サインインの方法を選んでください。",
    setUpPasskeyButton: "パスキーを設定",
    passwordLabel: "パスワード（8文字以上）",
    usePasswordButton: "このパスワードを使う",
    expired:
      "この招待リンクは期限切れか使用済みです。オーナーに新しい招待を依頼してください。",
    passwordTooShort: "パスワードは8文字以上にしてください。",
    didntFinish: "完了できませんでした。もう一度お試しください。",
  },
  externalProblems: {
    unavailable:
      "現在スタッフログインを利用できません。別の方法でサインインしてください。",
    nameTaken:
      "その名前はすでに使われています。別の方法でサインインしてから、設定でスタッフログインを連携してください。",
    refused:
      "そのアカウントではサインインできません。オーナーに確認を依頼してください。",
    alreadyLinked:
      "そのスタッフログインはすでに別のアカウントに連携されています。",
    generic: "サインインできませんでした。もう一度お試しください。",
  },
  passkeyProblems: {
    cancelled:
      "キャンセルされたか、パスキーを利用できませんでした。もう一度お試しください。",
    generic: "パスキーの処理で問題が起きました。もう一度お試しください。",
  },
} as const;
