export const auth = {
  appName: "Hortiplanner",
  signIn: {
    heading: "Hortiplanner",
    whoIsSigningIn: "Ai đang đăng nhập?",
    passwordLabel: "Mật khẩu",
    signInButton: "Đăng nhập",
    signInWithExternal: "Đăng nhập bằng {name}",
    signInWithPasskey: "Đăng nhập bằng khóa truy cập",
    carryOnWithoutSigningIn: "Tiếp tục không cần đăng nhập",
    loadFailed:
      "Không tải được các cách đăng nhập. Vui lòng thử lại sau ít phút.",
    passkeyStartFailed:
      "Chưa bắt đầu được đăng nhập bằng khóa truy cập. Vui lòng thử lại.",
    passkeyNotRecognised: "Khóa truy cập đó không được nhận diện.",
    nameSignInFailed:
      "Không đăng nhập được. Hãy nhờ chủ vườn kiểm tra tài khoản của bạn.",
    tooManyPasswordTries:
      "Đã nhập sai quá nhiều lần. Vui lòng đợi 15 phút hoặc nhờ chủ vườn cấp mật khẩu mới.",
    tooManyDeviceTries:
      "Thiết bị này đã nhập sai quá nhiều lần. Vui lòng đợi 15 phút rồi thử lại.",
    wrongPassword: "Mật khẩu chưa đúng.",
    enterName: "Vui lòng nhập tên của bạn.",
    wrongNameOrPassword: "Tên hoặc mật khẩu không đúng.",
    signedOutAgain: "Bạn đã bị đăng xuất. Vui lòng đăng nhập lại.",
    signedOutWaiting: {
      other:
        "Bạn đã bị đăng xuất. {count} mục bạn ghi nhận vẫn được giữ và sẽ gửi khi bạn đăng nhập.",
    },
    otherWaitingNamed: {
      other:
        "{count} mục do {name} ghi nhận được giữ trên thiết bị này và sẽ gửi khi {name} đăng nhập.",
    },
    otherWaitingAnonymous: {
      other:
        "{count} mục ghi nhận trước đó được giữ trên thiết bị này và sẽ gửi khi người ghi nhận đăng nhập.",
    },
    passwordFormHeading: "Đăng nhập bằng mật khẩu",
    yourNameLabel: "Tên của bạn",
    tapNameFallbackHint:
      "Nếu bạn thường đăng nhập bằng cách chạm vào tên, hãy nhờ chủ vườn đăng nhập một lần trên thiết bị này hoặc cấp mật khẩu cho bạn.",
  },
  bench: {
    whoIsWorking: "Ai đang làm việc?",
    digitsEntered: {
      other: "Đã nhập {count} chữ số",
    },
    deleteLastDigit: "Xóa chữ số cuối",
    signInButton: "Đăng nhập",
    thatsNotMe: "Không phải tôi",
    noBenchPins:
      "Chưa ai có mã PIN cho thiết bị dùng chung. Chủ vườn có thể cấp trong Nhân sự.",
    stopBeingStation: "Ngừng dùng làm thiết bị dùng chung",
    leaveFailed:
      "Hiện chưa rời được thiết bị dùng chung này. Vui lòng thử lại.",
    tooManyPinTries:
      "Đã nhập sai quá nhiều lần. Vui lòng đợi 15 phút hoặc nhờ chủ vườn đặt mã PIN mới.",
    wrongPin: "Mã PIN chưa đúng. Vui lòng thử lại.",
    signInFailed: "Không đăng nhập được. Vui lòng thử lại.",
  },
  setup: {
    heading: "Thiết lập Hortiplanner",
    intro:
      "Hortiplanner lưu sổ sách cho một vườn ươm nhỏ: bạn gieo gì, để ở đâu, tốn bao nhiêu và ai mua. Bạn đang thiết lập cho vườn của mình nên bạn sẽ là chủ vườn. Hãy chọn mật khẩu hoặc lưu khóa truy cập trên điện thoại hay máy tính này.",
    rulesNote:
      "Quy định sức khỏe thực vật trong Hortiplanner dành cho Anh và xứ Wales (APHA). Quy định thuế và hóa đơn dành cho Vương quốc Anh.",
    missingCode:
      "Chưa chọn mã thiết lập. Người đã cài Hortiplanner cần thêm mã vào cài đặt máy chủ rồi khởi động lại máy chủ. Hướng dẫn cài đặt có chỉ cách làm.",
    openSetupGuide: "Mở hướng dẫn cài đặt",
    alreadySetUp: "Hortiplanner đã được thiết lập. Tải lại trang để đăng nhập.",
    setupCodeLabel: "Mã thiết lập",
    setupCodeHint:
      "Mã này được chọn khi cài Hortiplanner. Nếu bạn không biết, hãy hỏi người đã cài.",
    yourNameLabel: "Tên của bạn",
    passwordLabel: "Mật khẩu (ít nhất 12 ký tự)",
    usePasswordButton: "Dùng mật khẩu này",
    createPasskeyButton: "Tạo khóa truy cập của tôi",
    wrongSetupCode: "Mã thiết lập chưa đúng.",
    enterNameAndPassword:
      "Hãy nhập tên của bạn và mật khẩu có ít nhất 12 ký tự.",
    enterName: "Vui lòng nhập tên của bạn.",
    didntFinish: "Thiết lập chưa hoàn tất. Vui lòng thử lại.",
  },
  invite: {
    heading: "Chào mừng đến với Hortiplanner",
    intro: "Lưu khóa truy cập trên điện thoại hoặc chọn một mật khẩu.",
    introInviterNursery:
      "{inviter} đã mời bạn vào sổ ghi chép của {nursery}. Bạn sẽ dùng để ghi những việc đã làm với khay. Trước hết, hãy chọn cách đăng nhập.",
    introNursery:
      "Bạn được mời vào sổ ghi chép của {nursery}. Bạn sẽ dùng để ghi những việc đã làm với khay. Trước hết, hãy chọn cách đăng nhập.",
    introInviter:
      "{inviter} đã mời bạn vào sổ ghi chép của vườn ươm. Bạn sẽ dùng để ghi những việc đã làm với khay. Trước hết, hãy chọn cách đăng nhập.",
    introGeneric:
      "Bạn được mời vào sổ ghi chép của vườn ươm. Bạn sẽ dùng để ghi những việc đã làm với khay. Trước hết, hãy chọn cách đăng nhập.",
    setUpPasskeyButton: "Thiết lập khóa truy cập",
    passwordLabel: "Mật khẩu (ít nhất 8 ký tự)",
    usePasswordButton: "Dùng mật khẩu này",
    expired:
      "Lời mời này đã hết hạn hoặc đã được sử dụng. Hãy nhờ chủ vườn gửi lời mời mới.",
    passwordTooShort: "Mật khẩu phải có ít nhất 8 ký tự.",
    didntFinish: "Chưa hoàn tất được. Vui lòng thử lại.",
  },
  externalProblems: {
    unavailable:
      "Tài khoản đăng nhập nhân sự hiện không khả dụng. Hãy dùng cách đăng nhập khác.",
    nameTaken:
      "Đã có người dùng tên đó tại đây. Hãy đăng nhập bằng cách khác rồi liên kết tài khoản nhân sự trong phần cài đặt.",
    refused: "Tài khoản đó không thể đăng nhập. Hãy nhờ chủ vườn kiểm tra lại.",
    alreadyLinked:
      "Tài khoản nhân sự đó đã được liên kết với tài khoản của người khác.",
    generic: "Đăng nhập không thành công. Vui lòng thử lại.",
  },
  passkeyProblems: {
    cancelled:
      "Thao tác đã bị hủy hoặc khóa truy cập không khả dụng. Vui lòng thử lại.",
    generic: "Đã xảy ra lỗi với khóa truy cập. Vui lòng thử lại.",
  },
} as const;
