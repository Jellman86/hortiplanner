export const account = {
  heading: "マイアカウント",
  signedInAs: "{name} としてサインイン中。",
  loadFailed: "サインイン設定を読み込めませんでした。",
  loadingSignInSettings: "サインイン設定を読み込んでいます…",
  appearanceHeading: "外観",
  pictureHeading: "プロフィール写真",
  pictureHint:
    "サインインするとき、共用端末、「スタッフ」で、名前の横に表示されます。",
  changePicture: "写真を変更",
  choosePicture: "写真を選択",
  removePicture: "写真を削除",
  pictureSaved: "写真を保存しました。",
  pictureFailed:
    "その画像は保存できませんでした。写真ファイルを選んでください。",
  pictureRemoved: "写真を削除しました。",
  pictureRemoveFailed: "写真を削除できませんでした。もう一度お試しください。",
  tuneHeading: "サインイン音",
  playTuneLabel: "サインイン時に自分のメロディを鳴らす",
  tuneSaveFailed: "今は保存できませんでした。もう一度お試しください。",
  tuneOwnerHint: "「スタッフ」画面で変更できます。",
  tuneStaffHint: "オーナーが設定しました。",
  teamNote:
    "この端末は苗圃チームとしてサインインしています。自分のアカウントを使うには、自分のアカウントでサインインしてください。",
  signingInHeading: "サインイン設定",
  nameOnlyHint:
    "名前をタップしてサインインできます。パスワードやパスキーを設定すると、他の端末からもサインインできます。",
  currentPasswordLabel: "現在のパスワード",
  enterCurrentPassword: "現在のパスワードを入力してください。",
  newPasswordLabel: "新しいパスワード（{min}文字以上）",
  changePasswordButton: "パスワードを変更",
  setPasswordButton: "パスワードを設定",
  passwordSaved: "パスワードを保存しました。",
  tooManyWrongTries:
    "間違いが続いたため、15分待ってからもう一度お試しください。",
  currentPasswordWrong: "現在のパスワードが正しくありません。",
  passwordSessionDenied: "このセッションではパスワードを変更できません。",
  passwordTooShort: "新しいパスワードは{min}文字以上にしてください。",
  passwordRejected:
    "新しいパスワードは使用できません。{min}文字以上の別のパスワードを選んでください。",
  passwordSaveFailed:
    "パスワードを保存できませんでした。もう一度お試しください。",
  externalConnected: "{name} ログインと連携済みです。",
  externalConnect: "{name} ログインを連携",
  addPasskeyToo: "この端末にもパスキーを追加",
  addPasskey: "この端末にパスキーを追加",
  passkeyStartFailed: "開始できませんでした。もう一度お試しください。",
  passkeySaved: "この端末にパスキーを保存しました。",
  passkeyFailed: "完了できませんでした。もう一度お試しください。",
  newBenchPinLabel: "共用端末の新しい PIN（4〜6桁）",
  benchPinLabel: "共用端末の PIN（4〜6桁）",
  savePinButton: "PINを保存",
  pinSaved: "PINを保存しました。",
  pinInvalid: "PINは4〜6桁の数字にしてください。",
  pinSaveFailed: "PINを保存できませんでした。もう一度お試しください。",
  otherDevicesHeading: "その他の端末",
  otherDevicesHint:
    "この端末と、アカウントを開いているほかのスマートフォンやパソコンすべてでサインインを終了します。この端末で送信待ちの作業は、次にサインインするまで保管されます。",
  signingOut: "サインアウトしています…",
  signOutEverywhereButton: "すべての端末でサインアウト",
  signOutEverywhereConfirm:
    "この端末と、サインイン中のほかのスマートフォンやパソコンすべてでサインアウトしますか？",
  signOutEverywhereFailed:
    "ほかの端末をサインアウトできませんでした。接続を確認して、もう一度お試しください。",
  signOutEverywhereOffline:
    "この端末からHortiplannerに接続できません。ほかの端末をサインアウトできませんでした。",
  about: {
    heading: "Hortiplanner について",
    loadFailed:
      "バージョン情報を読み込めませんでした。少し待ってからもう一度お試しください。",
    intro:
      "小規模な植物苗圃向けのシンプルなオープンソース記録アプリです。ラベルをスキャンし、作業を押して、日々の仕事に集中できます。",
    version: "バージョン",
    builtFrom: "ビルド元",
    built: "ビルド日時",
    runsOn: "動作環境",
    rulesHeading: "規則の対象地域",
    rulesBody:
      "Hortiplannerは、イングランドとウェールズの小規模な苗圃向けに作られています（APHAとDefraの植物衛生規則、英国のVATと請求書の規則）。",
    rulesNote:
      "スコットランド（SASA）、北アイルランド（DAERA）、植物の輸出、植物検疫証明書番号の記録を超える直接輸入、農薬の登録、散布資格、薬品の保管、廃棄物、水、労働法は対象外です。画面の内容は法的助言ではありません。",
    freeSoftwareHeading: "フリーソフトウェア",
    freeSoftwareBody:
      "Hortiplanner はフリーソフトウェアです。GNU Affero General Public License バージョン3以降に基づき、利用・共有・改変できます。無保証で提供されます。",
    readLicence: "ライセンスを読む",
    sourceNote:
      "Hortiplanner を利用するどなたでも、このコピーへの変更を含めソースコードを入手できます。この厳密なバージョンのソースコードはこちらです。",
    sourceCode: "ソースコード",
    reportProblem: "不具合を報告",
    builtWithHeading: "利用している技術",
    builtWithIntro:
      "Hortiplanner は多くのオープンソースソフトウェアに支えられています。開発者の皆さまに感謝します。",
    creditDetail: "{use}（{licence} ライセンス）",
    credits: {
      dotnet: "サーバー",
      postgres: "データベース",
      npgsql: "データベース接続",
      svelte: "画面",
      typst: "ラベル・請求書PDF生成",
      qrcoder: "ラベルと招待用QRコード",
      jsqr: "カメラでの読み取り",
      pdfpig: "仕入請求書の読み取り",
      leaflet: "場所マップ",
      geoman: "マップ上での場所描画",
      lucide: "アイコン",
      skiaSharp: "一覧やカード用の写真の縮小",
      mailKit: "お知らせとチェックリストのメール送信",
      mimeKit: "メール本文の作成",
      marked: "「Hortiplanner に質問」の回答の書式設定",
      domPurify: "書式付きの回答の安全確保",
      openapiFetch: "Hortiplannerサーバーとの通信",
    },
    rulesElsewhere:
      "苗圃が英国以外にある場合、オーナーは「設定」の「機能」で英国の植物パスポートをオフにできます。ほかの機能はそのまま使えますが、金額はポンド表示で、自国の規則に従う必要があります。",
    readNotices: "第三者ライセンスの表示を読む",
  },
} as const;
