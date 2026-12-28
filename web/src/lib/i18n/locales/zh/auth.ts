export const auth = {
  appName: "Hortiplanner",
  signIn: {
    heading: "Hortiplanner",
    whoIsSigningIn: "谁正在登录？",
    passwordLabel: "密码",
    signInButton: "登录",
    signInWithExternal: "使用 {name} 登录",
    signInWithPasskey: "使用通行密钥登录",
    carryOnWithoutSigningIn: "不登录继续使用",
    loadFailed: "暂时无法加载登录方式。请稍后再试。",
    passkeyStartFailed: "暂时无法使用通行密钥登录。请重试。",
    passkeyNotRecognised: "未能识别该通行密钥。",
    nameSignInFailed: "登录失败。请让负责人检查您的账号。",
    tooManyPasswordTries:
      "错误次数过多。请等待 15 分钟，或请负责人设置新密码。",
    tooManyDeviceTries: "此设备错误次数过多。请等待 15 分钟后再试。",
    wrongPassword: "密码不正确。",
    enterName: "请输入您的姓名。",
    wrongNameOrPassword: "姓名或密码不正确。",
    signedOutAgain: "您已退出登录，请重新登录。",
    signedOutWaiting: {
      other: "您已退出登录。您记录的 {count} 项内容已保留，登录后会发送。",
    },
    otherWaitingNamed: {
      other:
        "{name} 记录的 {count} 项内容保留在此设备上，{name} 登录后会发送。",
    },
    otherWaitingAnonymous: {
      other: "此设备上保留了之前记录的 {count} 项内容，记录人登录后会发送。",
    },
    passwordFormHeading: "使用密码登录",
    yourNameLabel: "您的姓名",
    tapNameFallbackHint:
      "如果您平时通过点按姓名登录，请让负责人在此设备上登录一次，或为您提供密码。",
  },
  bench: {
    whoIsWorking: "谁正在作业？",
    digitsEntered: {
      other: "已输入 {count} 位数字",
    },
    deleteLastDigit: "删除最后一位数字",
    signInButton: "登录",
    thatsNotMe: "这不是我",
    noBenchPins: "还没有人拥有共用设备的 PIN 码。负责人可以在“员工”中分配。",
    stopBeingStation: "不再作为共用设备",
    leaveFailed: "暂时无法退出此共用设备。请重试。",
    tooManyPinTries: "错误次数过多。请等待 15 分钟，或请负责人设置新 PIN。",
    wrongPin: "PIN 不正确，请重试。",
    signInFailed: "登录失败，请重试。",
  },
  setup: {
    heading: "初始化 Hortiplanner",
    intro:
      "Hortiplanner 为小型苗圃保存记录：您播种了什么、放在哪里、花了多少钱、谁买走了。您正在为自己的苗圃进行设置，因此您将是负责人。请选择密码，或在此手机或电脑上保存通行密钥。",
    rulesNote:
      "Hortiplanner 的植物健康规则适用于英格兰和威尔士（APHA）。税务和发票规则适用于英国。",
    missingCode:
      "尚未设定安装码。安装 Hortiplanner 的人需要在服务器设置中添加安装码并重启服务器。安装指南中有说明。",
    openSetupGuide: "打开安装指南",
    alreadySetUp: "Hortiplanner 已完成设置。请刷新页面后登录。",
    setupCodeLabel: "初始化代码",
    setupCodeHint:
      "这是安装 Hortiplanner 时设定的。如果您不知道，请询问安装人员。",
    yourNameLabel: "您的姓名",
    passwordLabel: "密码（至少 12 个字符）",
    usePasswordButton: "使用此密码",
    createPasskeyButton: "创建我的通行密钥",
    wrongSetupCode: "初始化代码不正确。",
    enterNameAndPassword: "请输入您的姓名和至少 12 个字符的密码。",
    enterName: "请输入您的姓名。",
    didntFinish: "初始化未能完成，请重试。",
  },
  invite: {
    heading: "欢迎使用 Hortiplanner",
    intro: "在手机上保存通行密钥，或设置一个密码。",
    introInviterNursery:
      "{inviter} 邀请您使用 {nursery} 的记录。您将在这里记下对托盘做过的作业。首先，请选择登录方式。",
    introNursery:
      "您受邀使用 {nursery} 的记录。您将在这里记下对托盘做过的作业。首先，请选择登录方式。",
    introInviter:
      "{inviter} 邀请您使用苗圃的记录。您将在这里记下对托盘做过的作业。首先，请选择登录方式。",
    introGeneric:
      "您受邀使用苗圃的记录。您将在这里记下对托盘做过的作业。首先，请选择登录方式。",
    setUpPasskeyButton: "设置通行密钥",
    passwordLabel: "密码（至少 8 个字符）",
    usePasswordButton: "使用此密码",
    expired: "此邀请已过期或已被使用。请向负责人索取新邀请。",
    passwordTooShort: "密码至少需要 8 个字符。",
    didntFinish: "未能完成，请重试。",
  },
  externalProblems: {
    unavailable: "员工登录目前不可用，请使用其他方式登录。",
    nameTaken:
      "这里已有人使用该姓名。请先用其他方式登录，然后在个人设置中关联员工登录。",
    refused: "该账号无法登录，请让负责人检查。",
    alreadyLinked: "该员工登录已关联到其他人的账号。",
    generic: "登录失败，请重试。",
  },
  passkeyProblems: {
    cancelled: "已取消，或通行密钥不可用，请重试。",
    generic: "通行密钥出现问题，请重试。",
  },
} as const;
