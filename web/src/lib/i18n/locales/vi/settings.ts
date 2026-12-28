export const settings = {
  assistantSettings: {
    usingFree:
      "Bạn đang dùng {model}, miễn phí. Mô hình này không đọc được ảnh.",
    usingFreeReadsPhotos: "Bạn đang dùng {model}, miễn phí và đọc được ảnh.",
    usingUnder:
      "Bạn đang dùng {model}, dưới 0.1¢ mỗi câu hỏi. Mô hình này không đọc được ảnh.",
    usingUnderReadsPhotos:
      "Bạn đang dùng {model}, dưới 0.1¢ mỗi câu hỏi và đọc được ảnh.",
    usingAbout:
      "Bạn đang dùng {model}, khoảng {cents}¢ mỗi câu hỏi. Mô hình này không đọc được ảnh.",
    usingAboutReadsPhotos:
      "Bạn đang dùng {model}, khoảng {cents}¢ mỗi câu hỏi và đọc được ảnh.",
    thisMonth: "{amount} trong tháng này",
    thisMonthQuestions: {
      other: "{amount} trong tháng này, {count} câu hỏi",
    },
    theAiAssistantSettingsCouldntBe: "Không tải được cài đặt trợ lý AI.",
    openroutersListOfModelsCouldntBe:
      "Không lấy được danh sách mô hình của OpenRouter. Hãy thử lại sau.",
    under01AQuestion: "dưới 0.1¢ mỗi câu hỏi",
    aboutAQuestion: "khoảng {each}¢ mỗi câu hỏi",
    thatKeyDoesntLookRightOpenrouter:
      "Khóa này có vẻ không đúng. Khóa OpenRouter bắt đầu bằng sk-or-.",
    yourAiAssistantSettingsCouldntBe:
      "Không lưu được cài đặt trợ lý AI. Hãy thử lại.",
    theKeyHasBeenTakenAway:
      "Đã gỡ khóa, nên Hỏi Hortiplanner sẽ tắt cho đến khi bạn thêm khóa khác.",
    saved: "Đã lưu.",
    aiAssistant: "Trợ lý AI",
    askHortiplannerAnswersQuestionsAboutPlants:
      "Hỏi Hortiplanner trả lời câu hỏi về cây và sổ sách của vườn ươm, và xem ảnh cây, bằng mô hình AI bạn chọn qua OpenRouter. Bạn trả tiền cho OpenRouter theo mức sử dụng. Hortiplanner không thu thêm gì.",
    loadingAiAssistantSettings: "Đang tải cài đặt trợ lý AI…",
    openrouterKey: "Khóa OpenRouter",
    aKeyIsSaved: "Đã lưu một khóa.",
    noKeyHasBeenAddedYet: "Chưa thêm khóa nào.",
    itHasSpentOfItsLimit: "Đã tiêu ${spent} trong hạn mức ${limit}.",
    itHasSpentWithNoLimit: "Đã tiêu ${spent}, không đặt hạn mức.",
    gettingAKey: "Cách lấy khóa",
    signUpAtOpenrouterAndAdd: "Đăng ký tại OpenRouter và nạp một ít tiền.",
    goToOpenrouter: "Đến OpenRouter",
    createAKeyAndGiveIt: "Tạo khóa và đặt hạn mức hằng tháng mà bạn thấy ổn.",
    pasteItHereItsKeptEncrypted:
      "Dán khóa vào đây. Khóa được mã hóa và không bao giờ hiện lại.",
    key: "Khóa",
    savedLeaveBlankToKeepIt: "Đã lưu. Để trống để giữ nguyên.",
    skOr: "sk-or-…",
    takeTheKeyAway: "Gỡ khóa",
    whoCanAsk: "Ai được hỏi",
    staffCanAskTooNotOnly: "Nhân sự cũng được hỏi, không chỉ mình bạn",
    eachPersonCanAskUpTo:
      "Mỗi người được hỏi tối đa 40 câu mỗi giờ. Giới hạn chi tiêu thực sự là hạn mức bạn đặt cho khóa tại openrouter.ai. Mặc định, AI không bao giờ thấy khách hàng, tiền bạc hay ai đã ghi công việc, nhưng ghi chú được gửi đúng như đã viết. Hortiplanner cho bạn biết câu hỏi của mỗi người tốn bao nhiêu, nhưng không bao giờ cho biết họ hỏi gì. Khi ai đó đăng nhập bằng tài khoản riêng, cuộc trò chuyện chỉ được giữ cho người đó và bạn không mở được. Chúng nằm trong cơ sở dữ liệu và các bản sao lưu.",
    allowAskHortiplannerToReadNursery:
      "Cho phép Hỏi Hortiplanner đọc tài chính và hồ sơ mua hàng của vườn (chỉ chủ vườn)",
    offByDefaultWhenTurnedOn:
      "Mặc định tắt. Khi bật, Hỏi Hortiplanner có thể trả lời câu hỏi của bạn về tài chính, mua hàng, hóa đơn bán hàng, chi phí từng lô, thông tin liên hệ nhà cung cấp, hộ chiếu thực vật và lô giao hàng đã cấp, khi bạn đăng nhập với tư cách chủ vườn trên thiết bị của mình. Nhân sự và người đăng nhập bằng PIN trên thiết bị dùng chung không bao giờ thấy dữ liệu này, còn email, điện thoại và địa chỉ của khách hàng không bao giờ được gửi đi.",
    model: "Mô hình",
    youreUsing: "Bạn đang dùng {model}.",
    chooseOneThenPressSaveEvery:
      "Chọn một mô hình rồi nhấn Lưu. Mọi mô hình trong danh sách đều tra cứu được.",
    claudeGeminiGpt: "claude, gemini, gpt…",
    onlyOnesThatReadPhotos: "Chỉ mô hình đọc được ảnh",
    readsPhotos: "{item} · đọc được ảnh",
    noModelsMatchThat: "Không có mô hình nào khớp.",
    spentByEachPerson: "Chi tiêu theo từng người",
    inAll: "Tổng cộng {inAll}",
    nobodyHasAskedAnythingYet: "Chưa ai hỏi gì.",
    theseAreInUsDollarsBecause:
      "Số tiền tính bằng đô la Mỹ vì OpenRouter tính như vậy. Ai được hỏi đều thấy câu hỏi của mình tốn bao nhiêu.",
  },
  importSpreadsheet: {
    fileHasRows: {
      other: "{file} có {count} dòng. Hãy kiểm tra mỗi cột ứng với mục nào.",
    },
    rowsLeftOut: {
      other: "Dòng {rows} sẽ được bỏ qua.",
    },
    broughtIn: {
      Plants: {
        other: "Đã nhập {count} cây từ {file}.",
      },
      Suppliers: {
        other: "Đã nhập {count} nhà cung cấp từ {file}.",
      },
      Customers: {
        other: "Đã nhập {count} khách hàng từ {file}.",
      },
    },
    toBringIn: {
      Plants: {
        other: "{count} cây mới sẽ được nhập.",
      },
      Suppliers: {
        other: "{count} nhà cung cấp mới sẽ được nhập.",
      },
      Customers: {
        other: "{count} khách hàng mới sẽ được nhập.",
      },
    },
    notYet: {
      Plants: {
        other:
          "{count} cây mới, nhưng chưa lưu gì cho đến khi mọi dòng đều đúng.",
      },
      Suppliers: {
        other:
          "{count} nhà cung cấp mới, nhưng chưa lưu gì cho đến khi mọi dòng đều đúng.",
      },
      Customers: {
        other:
          "{count} khách hàng mới, nhưng chưa lưu gì cho đến khi mọi dòng đều đúng.",
      },
    },
    bringIn: {
      Plants: {
        other: "Nhập {count} cây",
      },
      Suppliers: {
        other: "Nhập {count} nhà cung cấp",
      },
      Customers: {
        other: "Nhập {count} khách hàng",
      },
    },
    plants: "Cây",
    suppliers: "Nhà cung cấp",
    customers: "Khách hàng",
    theSpreadsheetColumnsCouldntBeLoaded:
      "Không tải được các cột của bảng tính. Hãy thử lại sau giây lát.",
    thatFileHasNoRowsUnder:
      "Tệp này không có dòng nào dưới tiêu đề. Hãy lưu bảng tính dạng CSV rồi thử lại.",
    someOfTheseWereAddedBy:
      "Người khác vừa thêm một số mục này. Hãy kiểm tra lại.",
    upTo2000RowsCan: "Mỗi lần nhập được tối đa 2,000 dòng.",
    thoseRowsCouldntBeCheckedPlease:
      "Không kiểm tra được các dòng này. Hãy thử lại.",
    bringInFromASpreadsheet: "Nhập từ bảng tính",
    saveTheSpreadsheetAsCsvFirst:
      "Trước tiên hãy lưu bảng tính dạng CSV (trong Excel, Numbers hoặc Google Trang tính: Xuất hoặc Tải xuống, rồi chọn CSV). Dòng đầu tiên phải là tiêu đề cột. Những gì đã có trong sổ được giữ nguyên.",
    whatsInIt: "Trong đó có gì?",
    chooseTheSpreadsheetCsv: "Chọn bảng tính (CSV)",
    optional: "{field} (không bắt buộc)",
    notInTheSpreadsheet: "Không có trong bảng tính",
    column: "Cột {index}",
    matchMoreColumnsMore: "Ghép thêm cột (còn {count})",
    chooseTheColumnFor: "Hãy chọn cột cho: {missing}.",
    areAlreadyRecordedAndWillBe: {
      other: "{count} mục đã có trong sổ và được giữ nguyên.",
    },
    row: "Dòng {row}:",
    putThemRightInTheSpreadsheet:
      "Hãy sửa trong bảng tính rồi chọn lại, hoặc bỏ qua các dòng đó.",
    leaveOutThoseRows: "Bỏ qua các dòng đó",
    checkTheRows: "Kiểm tra các dòng",
  },
  staff: {
    signsInWith: {
      password: "Đăng nhập bằng mật khẩu.",
      passkey: "Đăng nhập bằng khóa truy cập.",
      staffLogin: "Đăng nhập bằng đăng nhập nhân viên.",
      passwordOrPasskey: "Đăng nhập bằng mật khẩu hoặc khóa truy cập.",
      passwordOrStaffLogin: "Đăng nhập bằng mật khẩu hoặc đăng nhập nhân viên.",
      passkeyOrStaffLogin:
        "Đăng nhập bằng khóa truy cập hoặc đăng nhập nhân viên.",
      anyOfThem:
        "Đăng nhập bằng mật khẩu, khóa truy cập hoặc đăng nhập nhân viên.",
    },
    theStaffListCouldntBeLoaded: "Không tải được danh sách nhân sự.",
    nobodySignsInSoEveryDevice:
      "Không ai phải đăng nhập, nên mọi thiết bị vào thẳng với tên nhóm vườn ươm.",
    everyoneSignsInByTappingTheir:
      "Mọi người đăng nhập bằng cách chạm vào tên mình.",
    eachPersonSignsInTheWay: "Mỗi người đăng nhập theo cách bạn đặt ở đây.",
    everyoneNeedsAPasswordPasskeyOr:
      "Ai cũng cần mật khẩu, khóa truy cập hoặc đăng nhập nhân viên.",
    theQrCodeCouldntBeDrawn:
      "Không tạo được mã QR, hãy chia sẻ hoặc sao chép liên kết.",
    yourHortiplannerInvitation: "Lời mời dùng Hortiplanner của bạn",
    aPinMustBe4To: "Mã PIN phải gồm 4 đến 6 chữ số.",
    aPasswordMustBeAtLeast: "Mật khẩu phải có ít nhất 8 ký tự.",
    theyTapTheirName: "Chạm vào tên mình.",
    theySignInByTappingTheir: "Đăng nhập bằng cách chạm vào tên mình.",
    tappingTheirNameIsTurnedOff:
      "Cách chạm vào tên đang tắt, hãy đặt mật khẩu hoặc PIN cho người này.",
    theySignInWithAShared: "Chỉ đăng nhập bằng PIN trên thiết bị dùng chung.",
    theyCantSignInYet: "Chưa đăng nhập được.",
    someoneWithThatNameIsAlready: "Đã có người mang tên này trong danh sách.",
    thatPersonCouldntBeAddedJust: "Không thêm được người này. Hãy thử lại.",
    hasBeenAdded: "Đã thêm {addedName}.",
    thatInvitationCouldntBeMadeJust: "Không tạo được lời mời. Hãy thử lại.",
    theirNewPinHasBeenSaved: "Đã lưu PIN mới.",
    thatPinCouldntBeSavedJust: "Không lưu được PIN. Hãy thử lại.",
    theirPasswordHasBeenSaved: "Đã lưu mật khẩu.",
    thatPasswordCouldntBeSavedJust: "Không lưu được mật khẩu. Hãy thử lại.",
    thatTuneIsTooBigUse: "Tệp nhạc này quá lớn. Hãy dùng tệp dưới 4 MB.",
    thatFileCantBePlayedOn:
      "Điện thoại không phát được tệp này. Hãy dùng MP3, M4A hoặc WAV.",
    theTuneCouldntBeSavedPlease: "Không lưu được nhạc chuông. Hãy thử lại.",
    theSignInTuneHasBeen: "Đã lưu nhạc chuông đăng nhập.",
    thatPictureCouldntBeSavedPlease:
      "Không lưu được tệp đó. Vui lòng chọn một tệp ảnh.",
    theirPictureHasBeenSaved: "Đã lưu ảnh.",
    theirPictureHasBeenRemoved: "Đã bỏ ảnh.",
    thePictureCouldntBeRemovedPlease: "Không bỏ được ảnh. Hãy thử lại.",
    theirSignInTuneHasBeen: "Đã bỏ nhạc chuông đăng nhập.",
    theTuneCouldntBeRemovedPlease: "Không bỏ được nhạc chuông. Hãy thử lại.",
    nowSignsInByTappingTheir: "{name} giờ đăng nhập bằng cách chạm vào tên.",
    thatCouldntBeChangedJustNow: "Không thay đổi được. Hãy thử lại.",
    willSignInByTappingTheir:
      "{name} sẽ đăng nhập bằng cách chạm vào tên, không cần mật khẩu. Bất kỳ ai trong mạng của vườn ươm cũng làm được như vậy.",
    isBackOnTheListSend:
      "{name} đã trở lại danh sách. Hãy gửi lời mời mới, hoặc đặt mật khẩu hay PIN thiết bị dùng chung để người này đăng nhập lại được.",
    thatPersonCouldntBeRestoredJust:
      "Không khôi phục được người này. Hãy thử lại.",
    personalDetailsAndAskHortiplannerConversatio:
      "Đã xóa thông tin cá nhân và cuộc trò chuyện với Hortiplanner của {name}. Tên được giữ lại vì có trong hồ sơ hộ chiếu thực vật Vương quốc Anh.",
    theirPersonalDetailsAndAskHortiplanner:
      "Đã xóa thông tin cá nhân và cuộc trò chuyện với Hortiplanner, và đã thay tên.",
    thosePersonalDetailsCouldntBeRemoved:
      "Không xóa được thông tin cá nhân này. Hãy thử lại.",
    removeSAskHortiplannerConversationsAnd:
      "Xóa cuộc trò chuyện với Hortiplanner và thông tin cá nhân của {name}? Tên này có trong hồ sơ hộ chiếu thực vật nên sẽ được giữ lại để truy xuất theo luật.",
    removeSPersonalDetailsAndAsk:
      "Xóa thông tin cá nhân và cuộc trò chuyện với Hortiplanner của {name}, và thay tên trong công việc trước đây bằng “Former staff member”? Không thể hoàn tác.",
    hasLeftTheirPasswordSharedDevice:
      "{name} đã nghỉ việc? Mật khẩu, PIN thiết bị dùng chung, khóa truy cập, đăng nhập nhân viên, ảnh, nhạc chuông và mọi token API sẽ bị xóa, và người này không đăng nhập được nữa.",
    thereMustAlwaysBeAtLeast:
      "Phải luôn có ít nhất một chủ vườn đang hoạt động.",
    youCantRemoveYourOwnAccount: "Bạn không thể xóa tài khoản của chính mình.",
    thatPersonCouldntBeMarkedAs:
      "Không đánh dấu được người này đã nghỉ việc. Hãy thử lại.",
    nowHasOwnerAccess: "{name} giờ có quyền chủ vườn.",
    removedOwnerAccessFrom: "{name} không còn quyền chủ vườn.",
    giveThisPersonAPasswordPasskey:
      "Hãy đặt mật khẩu, khóa truy cập hoặc đăng nhập nhân viên cho người này trước khi trao quyền chủ vườn.",
    theirOwnerAccessCouldntBeChanged: "Không thay đổi được quyền chủ vườn.",
    theirOwnerAccessCouldntBeChanged2:
      "Không thay đổi được quyền chủ vườn. Hãy thử lại.",
    staff: "Nhân sự",
    addAPerson: "Thêm người",
    loadingStaff: "Đang tải nhân sự…",
    youCanChangeThisForThe:
      "{level} Bạn có thể đổi cho cả vườn ươm trong mục Đăng nhập.",
    goToSigningIn: "Đến mục Đăng nhập",
    name: "Tên",
    howTheySignIn: "Cách đăng nhập",
    justTapTheirName: "Chỉ cần chạm vào tên",
    aPasswordYouGiveThem: "Mật khẩu do bạn đặt",
    sendThemAnInvitation: "Gửi lời mời",
    addAndInviteThem: "Thêm và mời",
    passwordAtLeast8Characters: "Mật khẩu (ít nhất 8 ký tự)",
    pinForASharedPhoneOr:
      "PIN cho điện thoại hoặc máy tính bảng dùng chung (4 đến 6 chữ số, không bắt buộc)",
    addThisPerson: "Thêm người này",
    letThemScanThisWithTheir:
      "Để người đó quét mã này bằng điện thoại, hoặc gửi liên kết. Mã dùng được một lần, trong 7 ngày.",
    qrCodeOfTheInvitationLink: "Mã QR của liên kết mời",
    share: "Chia sẻ",
    copied: "Đã sao chép",
    copyLink: "Sao chép liên kết",
    owner: "Chủ vườn",
    newPin: "PIN mới",
    savePin: "Lưu mã PIN",
    newPasswordAtLeastCharacters: "Mật khẩu mới (ít nhất {value} ký tự)",
    savePassword: "Lưu mật khẩu",
    picture: "Ảnh",
    itsShownBesideTheirNameWhen:
      "Ảnh hiện cạnh tên khi đăng nhập, trên thiết bị dùng chung và ở đây. Mỗi người tự đổi được trong Tài khoản của tôi.",
    changeThePicture: "Đổi ảnh",
    chooseAPicture: "Chọn ảnh",
    removeThePicture: "Bỏ ảnh",
    signInTune: "Nhạc chuông đăng nhập",
    itPlaysOnSDeviceEach:
      "Nhạc phát trên thiết bị của {name} mỗi lần đăng nhập và người đó có thể tắt. Có thể dùng tệp MP3, M4A hoặc WAV tối đa 4 MB.",
    changeTheTune: "Đổi nhạc chuông",
    chooseATune: "Chọn nhạc chuông",
    savingTheTune: "Đang lưu nhạc chuông…",
    playIt: "Nghe thử",
    removeTheTune: "Bỏ nhạc chuông",
    invitationFor: "Lời mời cho {name}",
    inviteByPhone: "Mời qua điện thoại",
    setPassword: "Đặt mật khẩu",
    signInByNameOnly: "Chỉ đăng nhập bằng tên",
    pictureAndTune: "Ảnh và nhạc chuông",
    aTuneIsSet: ", đã đặt nhạc chuông",
    markAsLeft: "Đánh dấu đã nghỉ việc",
    makeOwner: "Trao quyền chủ vườn",
    removeOwnerAccess: "Bỏ quyền chủ vườn",
    removeOwnerAccessFromTheyWill:
      "Bỏ quyền chủ vườn của {name}? Người này vẫn ghi được công việc hằng ngày, nhưng không còn xem tài chính, cài đặt hay sửa danh sách.",
    makeAnOwnerTheyWillBe:
      "Trao quyền chủ vườn cho {name}? Người này sẽ quản lý được vị trí, cây, tài chính, hóa đơn, nhân sự và cài đặt.",
    confirmRemoval: "Xác nhận bỏ quyền",
    confirmMakeOwner: "Xác nhận trao quyền",
    peopleWhoHaveLeft: "Người đã nghỉ việc",
    welcomeBack: "Đưa lại vào danh sách",
    removePersonalDetails: "Xóa thông tin cá nhân",
    personalDetailsRemoved: "Đã xóa thông tin cá nhân.",
    personalDetailsRemovedTheirNameIs:
      "Đã xóa thông tin cá nhân. Tên được giữ lại vì có trong hồ sơ hộ chiếu thực vật.",
  },
  printing: {
    inASentence: {
      PlantLabel: "nhãn cây",
      ContainerLabel: "nhãn khay",
      BenchCard: "thẻ giàn",
      PlantPassport: "hộ chiếu thực vật",
      PackagePassport: "hộ chiếu kiện hàng",
      PlaceLabel: "nhãn vị trí",
      Invoice: "hóa đơn bán hàng",
    },
    zplZebraCitizenAndPrintersThat: "ZPL: Zebra, Citizen và máy in tương thích",
    tsplTscAndPrintersThatCopy: "TSPL: TSC và máy in tương thích",
    plantLabels: "Nhãn cây",
    plant: "Cây trồng",
    trayLabels: "Nhãn khay",
    tray: "Khay",
    benchCards: "Thẻ giàn",
    benchCard: "Thẻ giàn",
    plantPassports: "Hộ chiếu thực vật",
    passport: "Hộ chiếu",
    packagePassports: "Hộ chiếu kiện hàng",
    packagePassport: "Hộ chiếu kiện hàng",
    placeLabels: "Nhãn vị trí",
    place: "Vị trí",
    selfAdhesiveSticker: "Nhãn dán",
    stickInSoilTag: "Thẻ cắm vào đất",
    loopLockTieTag: "Thẻ vòng khóa",
    benchCardOrTag: "Thẻ hoặc nhãn giàn",
    gapOrNotchBetweenLabels: "Khe hoặc rãnh giữa các nhãn",
    blackMarkOnTheBacking: "Vạch đen trên giấy đế",
    continuousRollNoGaps: "Cuộn liền (không có khe)",
    thermalTransferResinRibbon: "In truyền nhiệt (ruy băng resin)",
    directThermalNoRibbonIndoor:
      "In nhiệt trực tiếp (không ruy băng, trong nhà)",
    zebraZt230203DpiEthernet: "Zebra ZT230 (203 dpi, Ethernet)",
    industrialMetalPrinterTakes76Mm:
      "Máy in công nghiệp vỏ kim loại. Dùng lõi 76 mm, ruy băng resin 450 m và thẻ cắm cứng.",
    zebraZt230: "Zebra ZT230",
    zebraZt230Zt410300DpiEthernet: "Zebra ZT230 / ZT410 (300 dpi, Ethernet)",
    highResolutionIndustrialZebraForFine:
      "Máy Zebra công nghiệp độ phân giải cao cho chữ nhỏ, mã QR dày và cuộn lớn.",
    zebraZt300Dpi: "Zebra ZT (300 dpi)",
    zebraGx430tZd421t300Dpi: "Zebra GX430t / ZD421t (300 dpi)",
    compactDesktopZebraForPotStickers:
      "Máy Zebra để bàn nhỏ gọn cho nhãn chậu và hộ chiếu thực vật.",
    pottingBenchZebra: "Máy Zebra ở bàn sang chậu",
    tscTe310Ttp345300Dpi: "TSC TE310 / TTP-345 (300 dpi, TSPL)",
    aDesktopPrinterThatTakes300:
      "Máy in để bàn dùng ruy băng resin 300 m và ngôn ngữ TSPL.",
    tscLabelPrinter: "Máy in nhãn TSC",
    citizenClS631300DpiZpl: "Citizen CL-S631 (300 dpi, ZPL)",
    aMetalPrinterThatTakes360:
      "Máy in kim loại dùng ruy băng 360 m và thẻ cắm dày. Hiểu ngôn ngữ của Zebra (ZPL).",
    citizenClS631: "Citizen CL-S631",
    usbPrinterViaRaspberryPiP910nd: "Máy in USB qua Raspberry Pi (p910nd)",
    connectsAUsbLabelPrinterThrough:
      "Kết nối máy in nhãn USB qua Raspberry Pi ở cổng 9100, 9101 hoặc 9102.",
    benchPrinterPi: "Máy in tại bàn (Pi)",
    otherNetworkLabelPrinter: "Máy in nhãn mạng khác",
    chooseTheLanguageResolutionAndPort:
      "Tự chọn ngôn ngữ, độ phân giải và cổng.",
    n200MicronPvcSoilTags76:
      "Thẻ cắm PVC 200 micron, lõi 76 mm, chừa trống đầu nhọn 25 mm",
    bluepoint9825MmStickIn: "Thẻ cắm Bluepoint 98 × 25 mm",
    n110Mm300MFullResin: "110 mm × 300 m resin nguyên chất (cuộn mực ngoài)",
    leavesThePointed25MmSoil:
      "Chừa trống đầu nhọn 25 mm để tên và giá nằm trên mặt giá thể.",
    polyTacWetWaterproofPotTray:
      "Nhãn dán chống nước Poly-Tac Wet cho chậu và khay, lõi 45 mm",
    bluepoint5134MmPotStickers: "Nhãn dán chậu Bluepoint 51 × 34 mm",
    waterproofGlossSyntheticLabelsMadeTo:
      "Nhãn tổng hợp bóng, chống nước, dán được lên chậu ẩm.",
    standardWaterproofPolypropylenePotTrayAnd:
      "Cuộn polypropylene chống nước tiêu chuẩn cho chậu, khay và hộ chiếu",
    n5025MmPolypropyleneLabels: "Nhãn polypropylene 50 × 25 mm",
    fullResinRibbonOutsideWound: "Ruy băng resin nguyên chất (cuộn mực ngoài)",
    wideWaterproofSyntheticStickersForBench:
      "Nhãn tổng hợp khổ rộng, chống nước cho thẻ giàn và kiện hàng",
    n100149MmBenchPackageLabels: "Nhãn giàn và kiện hàng 100 × 149 mm",
    slim19MmPvcStickIn: "Thẻ cắm PVC hẹp 19 mm, chừa trống đầu nhọn 25 mm",
    n10019MmSlimStickIn: "Thẻ cắm hẹp 100 × 19 mm",
    mm: "{widthMm} × {heightMm} mm",
    checkThatTheNameAndPrice:
      "Kiểm tra tên và giá có rõ nét không, rồi lấy ngón tay ướt chà thử lên mực.",
    scanTheSquareCodeWithA:
      "Quét mã vuông bằng điện thoại hoặc máy quét USB để kiểm tra có đọc được không.",
    checkThatThePricesAndCare:
      "Kiểm tra giá và ghi chú chăm sóc có đọc được từ một bước chân không.",
    checkThatEveryPartFromA:
      "Kiểm tra mọi phần từ A đến D có rõ và đầy đủ không.",
    checkThatEveryPlantIsListed:
      "Kiểm tra mỗi cây có được liệt kê cùng thông tin hộ chiếu của nó không.",
    scanTheSquareCodeFromAs:
      "Quét mã vuông từ khoảng cách xa nhất mà mọi người sẽ đứng.",
    thisKindIsMadeForA:
      "Loại này dành cho cuộn rộng hơn, như 100 × 149 mm, nên ở đây có thể quá nhỏ để đọc.",
    aPlaceLabelIsEasierTo:
      "Nhãn vị trí dễ quét hơn khi in trên cuộn rộng, như 100 × 149 mm.",
    itsSwitchedOnAndAnsweringIt:
      "Máy đang bật và có phản hồi. Máy không báo được về nhãn hay ruy băng, hãy tự kiểm tra bằng mắt.",
    itHasRunOutOfLabels: "Máy đã hết nhãn.",
    itHasRunOutOfRibbon: "Máy đã hết ruy băng.",
    itsPrintHeadIsOpen: "Đầu in đang mở.",
    itsPaused: "Máy đang tạm dừng.",
    itsPrintHeadIsTooHot: "Đầu in quá nóng.",
    itsPrintHeadIsTooCold: "Đầu in quá lạnh.",
    itsMemoryIsFull: "Bộ nhớ của máy đã đầy.",
    labelsAreWaitingToPrint: {
      other: "{count} nhãn đang chờ in.",
    },
    itsReadyToPrintWithLabels: "Máy sẵn sàng in, đã lắp nhãn và ruy băng.",
    itsReadyToPrintWithLabels2: "Máy sẵn sàng in, đã lắp nhãn.",
    prints: "In {here}.",
    noLabelsAreSentToThis: "Chưa có nhãn nào được gửi đến máy in này.",
    printingHasntBeenMoved: "Vị trí in chưa bị dịch.",
    printingIsMovedMmRight: "Vị trí in dịch {x} mm sang phải.",
    printingIsMovedMmLeft: "Vị trí in dịch {x} mm sang trái.",
    printingIsMovedMmDown: "Vị trí in dịch {y} mm xuống dưới.",
    printingIsMovedMmUp: "Vị trí in dịch {y} mm lên trên.",
    printingIsMovedMmRightAnd:
      "Vị trí in dịch {x} mm sang phải và {y} mm xuống dưới.",
    printingIsMovedMmRightAnd2:
      "Vị trí in dịch {x} mm sang phải và {y} mm lên trên.",
    printingIsMovedMmLeftAnd:
      "Vị trí in dịch {x} mm sang trái và {y} mm xuống dưới.",
    printingIsMovedMmLeftAnd2:
      "Vị trí in dịch {x} mm sang trái và {y} mm lên trên.",
    mmTipSafeZone: "Chừa trống đầu nhọn {deadZone} mm",
    mmSafeMargin: "Chừa lề trống {deadZone} mm",
    otherRollLoaded:
      "{printer} đang lắp {roll} ({rollWidth} × {rollHeight} mm), nhưng nhãn này có cỡ {width} × {height} mm. Hãy đổi cuộn trong Cài đặt > Máy in > Chỉnh và thử, hoặc mở PDF.",
    tipKeptClear:
      "{printer} đang lắp {roll} (chừa trống {edge} mm). Hortiplanner sẽ tự chừa đầu nhọn đó. Bạn có thể chọn cuộn này trong Cài đặt > Tem nhãn để thấy phần trống khi xem trước.",
  },
  clearRecords: {
    typedWords: "xóa tất cả",
    clearEveryRecordThisCantBe:
      "Xóa toàn bộ hồ sơ? Không thể hoàn tác, trừ khi khôi phục từ bản sao lưu.",
    theRecordsCouldntBeCleared: "Không xóa được hồ sơ.",
    startAfresh: "Bắt đầu lại từ đầu",
    thisClearsEveryPlantBatchTray:
      "Thao tác này xóa mọi cây, lô cây, khay, vị trí, cỡ chậu, nhà cung cấp, lần mua, tiền thu, hộ chiếu thực vật, khách hàng và hóa đơn, kể cả dữ liệu mẫu.",
    itKeepsEveryonesSignInStaff:
      "Tài khoản đăng nhập, nhân sự, thiết bị dùng chung, thông tin vườn ươm, logo và mẫu nhãn được giữ lại. Hồ sơ hộ chiếu thực vật thường phải giữ ba năm, nên chỉ làm việc này trước khi nhập hồ sơ thật.",
    typeToConfirm: "Gõ “{words}” để xác nhận",
    clearAllRecords: "Xóa toàn bộ hồ sơ",
  },
  labels: {
    plantName: "Tên cây",
    latinName: "Tên Latinh",
    careNotesSunWaterHardiness: "Ghi chú chăm sóc (nắng, nước, chịu lạnh)",
    price: "Giá",
    nurseryName: "Tên vườn ươm",
    plantLabel: "Nhãn cây",
    sticksOnThePotOrPokes:
      "Dán lên chậu hoặc cắm vào giá thể để khách đọc được tên và giá.",
    bluepointPotSticker: "Nhãn dán chậu Bluepoint",
    bluepointStickInTag: "Thẻ cắm Bluepoint",
    careSunWaterHardiness: "Chăm sóc (nắng, nước, chịu lạnh)",
    logo: "Logo",
    benchCard: "Thẻ giàn",
    standsOnTheSalesBenchTo:
      "Đặt trên giàn bán hàng, đọc được từ một bước chân, cho biết cách trồng cây và giá từng cỡ chậu.",
    bluepointWideSticker: "Nhãn dán rộng Bluepoint",
    prices: "Giá",
    trayLabel: "Nhãn khay",
    goesOnATrayOrPot:
      "Gắn lên khay hoặc nhóm chậu để nhân sự quét khi ghi công việc.",
    placeLabel: "Nhãn vị trí",
    goesOnABenchTunnelOr:
      "Gắn lên giàn, nhà màng hoặc luống để nhân sự quét khi chuyển khay.",
    plantPassport: "Hộ chiếu thực vật",
    theSingleBatchUkPlantPassport:
      "UK Plant Passport cho một lô cây do vườn ươm cấp. Phần A đến E nằm trong khung riêng.",
    theUkPlantPassportLayoutIs:
      "Bố cục UK Plant Passport do quy định của APHA đặt ra, để phần A đến E luôn rõ và tách khỏi nội dung quảng cáo.",
    printsOnAConsignmentBoxOr:
      "In lên thùng hoặc xe đẩy của lô giao hàng dưới dạng UK Plant Passport nhiều dòng.",
    thePackagePassportLayoutIsFixed:
      "Bố cục hộ chiếu kiện hàng do quy định của APHA đặt ra. Nếu một kiện cần nhiều trang, Hortiplanner mở toàn bộ PDF để không sót gì.",
    small: "Nhỏ",
    medium: "Vừa",
    large: "Lớn",
    mm: "{width} × {height} mm",
    widthAndHeightMustEachBe:
      "Chiều rộng và chiều cao phải từ {smallestSize} đến {largestSize} mm.",
    theBlankEdgesMustLeaveAt:
      "Phần lề trống phải chừa lại ít nhất {smallestPrintable} × {smallestPrintable} mm để in.",
    most4InchLabelPrintersPrint:
      "Phần lớn máy in nhãn 4 inch chỉ in rộng tối đa {widestPrint} mm, nên mép nhãn {width} mm sẽ bị cắt.",
    mmOnTheLeft: "{left} mm bên trái",
    mmOnTheRight: "{right} mm bên phải",
    mmAtTheTop: "{top} mm phía trên",
    mmAtTheBottom: "{bottom} mm phía dưới",
    leftBlank: "Chừa trống: {blank}.",
    noEdgesAreLeftBlank: "Không chừa trống mép nào.",
    mmIsTightForLinesLong:
      "{printableWidthMm} × {printableHeightMm} mm hơi chật cho {enabledCount} dòng. Tên dài sẽ tự thu nhỏ, hoặc bạn có thể ẩn bớt một mục hay chọn chữ Nhỏ để in đậm nét hơn.",
    mmLeavesPlentyOfRoomFor: {
      other:
        "{printableWidthMm} × {printableHeightMm} mm đủ rộng rãi cho {count} dòng.",
    },
    labelStylesCouldntBeLoadedJust:
      "Không tải được các loại nhãn. Hãy thử lại sau giây lát.",
    theSampleLabelCouldntBeDrawn:
      "Không tạo được nhãn mẫu. Hãy thử lại sau giây lát.",
    theSampleLabelCouldntBeDrawn2:
      "Không tạo được nhãn mẫu. Hãy kiểm tra kết nối rồi thử lại.",
    yourLayoutIsSavedNewLabels: "Đã lưu mẫu {about}. Nhãn mới sẽ dùng mẫu này.",
    pleaseCheckTheSizeItCan:
      "Hãy kiểm tra cỡ nhãn. Mỗi chiều có thể từ {smallestSize} đến {largestSize} mm, và phải còn ít nhất 15 × 15 mm để in.",
    sampleSentTo: "Đã gửi bản in thử {about} đến {name}.",
    thatDidntPrint: "Chưa in được.",
    couldNotReachTheServerTo:
      "Không kết nối được máy chủ để in thử. Hãy kiểm tra kết nối rồi thử lại.",
    labels: "Tem nhãn",
    chooseTheSizeOfEachKind:
      "Chọn cỡ của từng loại nhãn và nội dung trên đó. Mọi nhãn in sau khi lưu sẽ theo thay đổi này.",
    goToPrinters: "Đến mục Máy in",
    loadingLabelSettings: "Đang tải cài đặt nhãn…",
    labelRollsOrPrintersCouldntBe:
      "Không tải được cuộn nhãn hoặc máy in nên những mục đã lưu có thể chưa hiện.",
    whichLabel: "Loại nhãn",
    labelRoll: "Cuộn nhãn",
    noRollChooseASizeInstead: "Không dùng cuộn, tự chọn cỡ",
    theSizeComesFromTheRoll: "Cỡ nhãn lấy theo cuộn, nên nhãn này là {size}.",
    labelSize: "Cỡ nhãn",
    suggested: "{preset} ({note}, nên dùng)",
    suggested2: "{preset} (nên dùng)",
    anotherSize: "Cỡ khác…",
    widthMm: "Chiều rộng (mm)",
    heightMm: "Chiều cao (mm)",
    measureOneLabelNotTheBacking:
      "Hãy đo một chiếc nhãn, không đo giấy đế. Chiều rộng là chiều ngang của cuộn.",
    margins: "Lề",
    leaveThePointedEndOfA:
      "Chừa trống đầu nhọn của thẻ cắm để không in gì lên phần cắm vào giá thể. Tính bằng milimét.",
    left: "Trái",
    right: "Phải",
    top: "Trên",
    bottom: "Dưới",
    textSize: "Cỡ chữ",
    aLongNameShrinksAutomaticallySo:
      "Tên dài tự thu nhỏ để không bao giờ bị cắt.",
    additionalItems: "Mục bổ sung",
    show: "Hiện",
    addALogoUnderNurseryDetails:
      "Hãy thêm logo trong Thông tin vườn ươm để logo hiện trên nhãn.",
    goToNurseryDetails: "Đến Thông tin vườn ươm",
    fillInTheNurserysNameUnder:
      "Hãy điền tên vườn ươm trong Thông tin vườn ươm để tên hiện trên nhãn.",
    save: "Lưu {about}",
    thisIsntSavedYetSoLabels:
      "Mục này chưa được lưu, nên nhãn vẫn in như cũ cho đến khi bạn lưu.",
    sending: "Đang gửi…",
    saveAndTestOn: "Lưu và in thử trên {name}",
    testOn: "In thử trên {name}",
    openTestPdf: "Mở PDF in thử",
  },
  features: {
    sensorsAndClimate: "Cảm biến và khí hậu",
    itsOnTurningItOffHides:
      "Đang bật. Khi tắt, mục Khí hậu trong Vị trí và Cảm biến trong Cài đặt sẽ ẩn đi.",
    itsOffTurningItOnBrings:
      "Đang tắt. Khi bật, mục Khí hậu trong Vị trí và Cảm biến trong Cài đặt sẽ hiện lại.",
    whileItsOffReadingsThatSensors:
      "Khi tắt, số đo do cảm biến gửi đến sẽ bị từ chối.",
    placesMap: "Bản đồ vị trí",
    itsOnTurningItOffHides2:
      "Đang bật. Khi tắt, bước bản đồ khi thêm vị trí, bản đồ trên trang từng vị trí và mục Bản đồ trong Cài đặt cùng ảnh vệ tinh sẽ ẩn đi.",
    itsOffTurningItOnBrings2:
      "Đang tắt. Khi bật, bước bản đồ khi thêm vị trí, bản đồ trên trang từng vị trí và mục Bản đồ trong Cài đặt cùng ảnh vệ tinh sẽ hiện lại.",
    plantPassports: "Hộ chiếu thực vật Vương quốc Anh",
    itsOnTurningItOffHides3:
      "Đang bật. Khi tắt, những phần sau sẽ ẩn đi: hộ chiếu trên khay, việc cấp hộ chiếu, hộ chiếu nhận được, mục Hộ chiếu thực vật ở thanh bên, kiểm tra sức khỏe cây và lô giao hàng trong + Mới, kiểm tra Xylella, số hộ chiếu của nhà cung cấp và lời nhắc gia hạn ủy quyền.",
    itsOffTurningItOnBrings3:
      "Đang tắt. Khi bật, những phần sau sẽ hiện lại: hộ chiếu trên khay, việc cấp hộ chiếu, hộ chiếu nhận được, mục Hộ chiếu thực vật ở thanh bên, kiểm tra sức khỏe cây và lô giao hàng trong + Mới, kiểm tra Xylella, số hộ chiếu của nhà cung cấp và lời nhắc gia hạn ủy quyền.",
    motherPlants: "Cây mẹ",
    itsOnTurningItOffHides4:
      "Đang bật. Khi tắt, mục Cây mẹ trong Cây và phần chọn cây mẹ cho cành giâm trong Lô cây mới sẽ ẩn đi.",
    itsOffTurningItOnBrings4:
      "Đang tắt. Khi bật, mục Cây mẹ trong Cây và phần chọn cây mẹ cho cành giâm trong Lô cây mới sẽ hiện lại.",
    mothersAlreadyRecordedStillShowOn:
      "Cây mẹ đã ghi vẫn hiện ở các lô của nó.",
    jobs: "Công việc",
    itsOnTurningItOffHides5:
      "Đang bật. Khi tắt, công việc đến hạn trong Ghi nhận công việc, danh sách mọi công việc và lời nhắc việc trễ sẽ ẩn đi.",
    itsOffTurningItOnBrings5:
      "Đang tắt. Khi bật, công việc đến hạn trong Ghi nhận công việc, danh sách mọi công việc và lời nhắc việc trễ sẽ hiện lại.",
    tradeInvoices: "Hóa đơn bán hàng",
    itsOnTurningItOffHides6:
      "Đang bật. Khi tắt, mục Hóa đơn bán hàng trong Bán hàng, lời nhắc hóa đơn quá hạn và cây đã xuất hóa đơn trong Lô giao hàng sẽ ẩn đi.",
    itsOffTurningItOnBrings6:
      "Đang tắt. Khi bật, mục Hóa đơn bán hàng trong Bán hàng, lời nhắc hóa đơn quá hạn và cây đã xuất hóa đơn trong Lô giao hàng sẽ hiện lại.",
    supplierInvoices: "Hóa đơn nhà cung cấp",
    itsOnTurningItOffHides7:
      "Đang bật. Khi tắt, mục Hóa đơn nhà cung cấp trong Mua hàng và số tiền còn nợ nhà cung cấp sẽ ẩn đi.",
    itsOffTurningItOnBrings7:
      "Đang tắt. Khi bật, mục Hóa đơn nhà cung cấp trong Mua hàng và số tiền còn nợ nhà cung cấp sẽ hiện lại.",
    batchPhotos: "Ảnh lô cây",
    itsOnTurningItOffHides8:
      "Đang bật. Khi tắt, dải ảnh trên khay, trong Sửa lô cây và trên báo cáo truy xuất sẽ ẩn đi.",
    itsOffTurningItOnBrings8:
      "Đang tắt. Khi bật, dải ảnh trên khay, trong Sửa lô cây và trên báo cáo truy xuất sẽ hiện lại.",
    askHortiplannerAi: "Hỏi Hortiplanner (AI)",
    itsOnTurningItOffHides9:
      "Đang bật. Khi tắt, Hỏi Hortiplanner ở mọi nơi và Trợ lý AI trong Cài đặt sẽ ẩn đi.",
    itsOffTurningItOnBrings9:
      "Đang tắt. Khi bật, Hỏi Hortiplanner ở mọi nơi và Trợ lý AI trong Cài đặt sẽ hiện lại.",
    itAlsoNeedsAnOpenrouterKey:
      "Ở đó cũng cần có khóa OpenRouter thì mới hỏi được.",
    costs: "Chi phí",
    itsOnTurningItOffHides10:
      "Đang bật. Khi tắt, những phần sau sẽ ẩn đi: Chi phí và doanh thu trên từng khay, câu hỏi về giá hạt hoặc cây của lô trên khay và trong Lô cây mới, Chi phí cần bổ sung, chi phí và tiền thu từ cây trong Số liệu, chi phí sang chậu trong Kho hạt giống, Cỡ chậu và lời nhắc lô chưa có chi phí.",
    itsOffTurningItOnBrings10:
      "Đang tắt. Khi bật, những phần sau sẽ hiện lại: Chi phí và doanh thu trên từng khay, câu hỏi về giá hạt hoặc cây của lô trên khay và trong Lô cây mới, Chi phí cần bổ sung, chi phí và tiền thu từ cây trong Số liệu, chi phí sang chậu trong Kho hạt giống, Cỡ chậu và lời nhắc lô chưa có chi phí.",
    whileItsOffACostAlready:
      "Khi tắt, chi phí đang chờ sẵn trên điện thoại vẫn được lưu khi gửi đi.",
    salesFromTrays: "Bán từ khay",
    itsOnTurningItOffHides11:
      "Đang bật. Khi tắt, nút Đã bán trên khay sẽ ẩn đi.",
    itsOffTurningItOnBrings11:
      "Đang tắt. Khi bật, nút Đã bán trên khay sẽ hiện lại.",
    salesAlreadyRecordedStillShowIn:
      "Các lần bán đã ghi vẫn hiện trong lịch sử từng khay và trên báo cáo truy xuất, còn lần bán đang chờ trên điện thoại vẫn được lưu khi gửi đi.",
    sharedDevices: "Thiết bị dùng chung",
    itsOnTurningItOffHides12:
      "Đang bật. Khi tắt, Thiết bị dùng chung trong Cài đặt và PIN thiết bị dùng chung trong Tài khoản của tôi và Nhân sự sẽ ẩn đi.",
    itsOffTurningItOnBrings12:
      "Đang tắt. Khi bật, Thiết bị dùng chung trong Cài đặt và PIN thiết bị dùng chung trong Tài khoản của tôi và Nhân sự sẽ hiện lại.",
    whileItsOffADeviceAlready:
      "Khi tắt, thiết bị đã đặt làm thiết bị dùng chung sẽ hiện màn hình đăng nhập thông thường.",
    thatCouldntBeChangedPleaseTry: "Không thay đổi được. Hãy thử lại.",
    features: "Tính năng",
    turnOffWhatTheNurseryDoesnt:
      "Hãy tắt những gì vườn ươm không dùng để không ai thấy. Chúng được ẩn ở mọi nơi, với mọi người, cho đến khi bật lại. Không hồ sơ nào bị mất.",
    theseRulesAreForNurseries:
      "Các quy định này dành cho vườn ươm ở Anh và xứ Wales. Hồ sơ phun thuốc của bạn luôn được giữ. Khi mục này tắt, bạn xem chúng ở Danh sách xử lý trong mục Cây.",
    passportsHeldByPlantHealthHold:
      "Không thể tắt hộ chiếu thực vật khi còn cây đang bị tạm giữ kiểm dịch. Hãy mở Sổ kiểm dịch thực vật để xem cây nào. Khi hết tạm giữ, bạn có thể tắt.",
  },
  about: {
    bsd2Clause: "BSD 2 điều khoản",
  },
  apiAccess: {
    yourApiTokensCouldNotBe: "Không tải được các token API của bạn.",
    yourBrowserCouldNotCopyThat:
      "Trình duyệt không tự sao chép được. Hãy chọn đoạn chữ rồi sao chép.",
    pleaseGiveThisTokenAName:
      "Hãy đặt tên cho token này để nhớ nó dùng cho việc gì.",
    thatTokenCouldNotBeCreated:
      "Không tạo được token. Hãy chọn tên ngắn hơn rồi thử lại.",
    thatTokenCouldNotBeCreated2: "Không tạo được token. Hãy thử lại.",
    revokeAnythingUsingThisTokenWill:
      "Thu hồi “{name}”? Mọi thứ đang dùng token này sẽ mất quyền truy cập ngay.",
    thatTokenCouldNotBeRevoked: "Không thu hồi được token. Hãy thử lại.",
    hasBeenRevokedAndCanNo: "“{name}” đã bị thu hồi và không dùng được nữa.",
    apiAccess: "Quyền truy cập API",
    apiTokensLetAiAgentsAnd:
      "Token API cho phép tác nhân AI và tập lệnh kết nối với Hortiplanner qua điểm cuối MCP có sẵn hoặc REST API bằng tài khoản chủ vườn của bạn. Mọi thay đổi đều được giữ trong lịch sử thay đổi của vườn. Token không bao giờ truy cập được thông tin đăng nhập, nhân sự, cài đặt vườn ươm, khóa AI, khóa cảm biến, khóa bản đồ, thiết bị dùng chung hay token khác. Mọi token đều đọc được khách hàng, hóa đơn bán hàng, hóa đơn nhà cung cấp, số tiền và dữ liệu xuất, nên chỉ đưa cho công cụ bạn tin cậy.",
    mcpEndpoint: "Điểm cuối MCP",
    authorizationBearer: "Authorization: Bearer",
    pointYourAiClientAtThis:
      "Đặt địa chỉ Streamable HTTP này trong ứng dụng AI của bạn và gửi token trong tiêu đề {authorizationBearer}.",
    copiedMcpAddress: "Đã sao chép địa chỉ MCP",
    copyMcpAddress: "Sao chép địa chỉ MCP",
    yourNewTokenFor: "Token mới của bạn cho {name}",
    copyThisTokenNowBecauseIt:
      "Hãy sao chép token này ngay, vì nó sẽ không hiện lại khi bạn đóng khung này hoặc rời trang. Giữ token an toàn như mật khẩu.",
    copiedToken: "Đã sao chép token",
    copyToken: "Sao chép token",
    iHaveSavedIt: "Tôi đã lưu",
    loadingApiTokens: "Đang tải token API…",
    createAToken: "Tạo token",
    name: "Tên",
    aiAgent: "Tác nhân AI",
    accessLevel: "Quyền truy cập",
    readOnly: "Chỉ đọc",
    readAndWrite: "Đọc và ghi",
    aReadOnlyTokenCannotChange:
      "Token chỉ đọc không thay đổi được gì, nhưng đọc được toàn bộ hồ sơ vườn ươm bằng tài khoản chủ vườn của bạn qua MCP và các đường dẫn GET của REST API, gồm khách hàng, hóa đơn bán hàng, hóa đơn nhà cung cấp, số tiền và bản xuất đầy đủ.",
    aReadAndWriteTokenCan:
      "Token đọc và ghi đọc được toàn bộ hồ sơ vườn ươm (gồm khách hàng, hóa đơn bán hàng, hóa đơn nhà cung cấp, số tiền và bản xuất đầy đủ), bổ sung nhà cung cấp, logo, cây, gói hạt và liên kết nhà cung cấp qua MCP, và cập nhật hồ sơ qua REST API của chủ vườn.",
    createApiToken: "Tạo token API",
    activeTokens: "Token đang hoạt động",
    youHaveNoActiveApiTokens:
      "Bạn chưa có token API nào đang hoạt động. Hãy tạo bằng biểu mẫu khi muốn kết nối tác nhân AI hoặc tập lệnh.",
    thisTokenStartsWith: "Token này bắt đầu bằng {text}.",
    youCreatedItAndItWas: "Bạn tạo {createdAt}, dùng lần cuối {lastUsedAt}.",
    youCreatedItAndItHas: "Bạn tạo {createdAt}, chưa được dùng.",
    revokeToken: "Thu hồi token",
    revokedTokens: "Token đã thu hồi",
    revoked: "Đã thu hồi",
    thisTokenStartedWith: "Token này bắt đầu bằng {text}.",
    itHadReadAndWriteAccess:
      "Có quyền đọc và ghi, tạo {createdAt}, thu hồi {revokedAt}.",
    itHadReadOnlyAccessWas:
      "Chỉ có quyền đọc, tạo {createdAt}, thu hồi {revokedAt}.",
  },
  confirmSignIn: {
    pleaseEnterYourPassword: "Hãy nhập mật khẩu của bạn.",
    tooManyWrongTriesWait15:
      "Nhập sai quá nhiều lần. Hãy đợi 15 phút rồi thử lại.",
    thatPasswordIsntRightPleaseTry: "Mật khẩu không đúng. Hãy thử lại.",
    youSignedInByTappingYour:
      "Bạn đã đăng nhập bằng cách chạm vào tên hoặc trên thiết bị dùng chung nên phiên này không xác nhận được mật khẩu. Hãy đăng xuất rồi đăng nhập bằng mật khẩu hoặc khóa truy cập.",
    thisAccountDoesntHaveAPassword:
      "Tài khoản này chưa đặt mật khẩu. Hãy đăng xuất rồi đăng nhập lại bằng khóa truy cập hoặc đăng nhập bên ngoài.",
    thisSessionCantConfirmYourPassword:
      "Phiên này không xác nhận được mật khẩu. Hãy đăng xuất rồi đăng nhập lại.",
    weCouldntConfirmYourPasswordJust:
      "Không xác nhận được mật khẩu. Hãy thử lại.",
    youSignedInByTappingYour2:
      "Bạn đã đăng nhập bằng cách chạm vào tên hoặc trên thiết bị dùng chung nên không đổi được mật khẩu, quyền của nhân sự và cài đặt nhạy cảm từ phiên này. Hãy đăng xuất rồi đăng nhập bằng mật khẩu hoặc khóa truy cập.",
    itsMoreThanTenMinutesSince:
      "Bạn đã đăng nhập hơn mười phút trước nên chúng tôi cần kiểm tra có đúng là bạn không. Hãy nhập mật khẩu để tiếp tục.",
    yourPassword: "Mật khẩu của bạn",
    checking: "Đang kiểm tra…",
    confirmAndCarryOn: "Xác nhận và tiếp tục",
    itsMoreThanTenMinutesSince2:
      "Bạn đã đăng nhập hơn mười phút trước nên chúng tôi cần kiểm tra có đúng là bạn không. Hãy đăng xuất, đăng nhập lại rồi thử thêm lần nữa.",
  },
  dataAndBackups: {
    backupDetailsCouldntBeLoadedJust:
      "Không tải được thông tin sao lưu. Hãy thử lại sau giây lát.",
    theExampleDataCouldntBeLoaded: "Không tải được dữ liệu mẫu.",
    theExampleDataHasBeenLoaded:
      "Đã tải dữ liệu mẫu. Hãy xem thử, giờ màn hình nào cũng có nội dung.",
    dataAndBackups: "Dữ liệu và sao lưu",
    checkingBackupsAndData: "Đang kiểm tra bản sao lưu và dữ liệu…",
    backups: "Sao lưu",
    checking: "Đang kiểm tra…",
    hortiplannerHasntHeardFromItsBackups:
      "Hortiplanner chưa nhận được tin gì về bản sao lưu.",
    onANewServerThatsExpected:
      "Trên máy chủ mới, điều này là bình thường cho đến khi bản sao lưu hằng giờ đầu tiên chạy xong. Nếu vẫn vậy, hãy hỏi người phụ trách máy chủ.",
    backupsAreRunning: "Sao lưu đang hoạt động.",
    backupsMayHaveStoppedRecordsArent:
      "Sao lưu có thể đã ngừng. Hồ sơ chưa được bảo vệ cho đến khi khắc phục xong, hãy báo người phụ trách máy chủ.",
    lastBackup: "Lần sao lưu gần nhất",
    none: "Không có",
    lastCopiedAway: "Lần sao chép ra ngoài gần nhất",
    theServerBacksHortiplannerUpAnd:
      "Máy chủ sao lưu Hortiplanner và chép bản sao sang máy tính khác. Nếu một trong hai việc trễ hơn vài giờ, màn hình chính sẽ báo.",
    takeEverythingOut: "Lấy toàn bộ dữ liệu ra",
    thisDownloadsEveryRecordAtOnce:
      "Tải tất cả bản ghi cùng lúc, mỗi loại một tệp bảng tính: cây, lô cây, khay, mọi công việc đã làm, hóa đơn nhà cung cấp, hóa đơn bán hàng, hộ chiếu, lô giao hàng và nhiều loại khác. Ảnh vẫn nằm trong bản sao lưu.",
    downloadEverything: "Tải xuống tất cả",
    exampleData: "Dữ liệu mẫu",
    thisAddsMadeUpPlantsBatches:
      "Thêm cây, lô cây, vị trí, nhà cung cấp, đơn mua và hóa đơn được tạo ra làm ví dụ, để bạn xem mọi màn hình có dữ liệu trước khi nhập dữ liệu thật.",
    loadExampleData: "Nạp dữ liệu mẫu",
    hortiplannerAlreadyHasPlantsOrBatches:
      "Hortiplanner đã có cây hoặc lô cây nên không thể thêm dữ liệu mẫu. Hãy dùng “Bắt đầu lại từ đầu” ở dưới để xóa hết trước.",
    hortiplannerIsKeepingRealRecordsSo:
      "Hortiplanner đang lưu dữ liệu thật nên dữ liệu mẫu và “Bắt đầu lại từ đầu” đã tắt. Hồ sơ hộ chiếu thực vật phải được giữ ba năm.",
  },
  emailSettings: {
    theEmailSettingsCouldntBeLoaded: "Không tải được cài đặt email.",
    weekly: "Hằng tuần",
    theSmtpPortMustBeA: "Cổng SMTP phải là số nguyên từ 1 đến 65535.",
    theseDigestEmailAddressesDoNot:
      "Các địa chỉ nhận bản tổng hợp này có vẻ chưa đúng: {invalid}.",
    thoseEmailSettingsCouldNotBe: "Không lưu được cài đặt email.",
    theSavedSmtpPasswordHasBeen: "Đã xóa mật khẩu SMTP đã lưu.",
    yourEmailAndAlertSettingsHave: "Đã lưu cài đặt email và cảnh báo.",
    yourOutgoingMailSettingsHaveBeen: "Đã lưu cài đặt thư gửi đi.",
    saveYourEmailSettingsFirstThen: "Hãy lưu cài đặt email trước, rồi gửi thử.",
    enterAnEmailAddressToSend: "Hãy nhập địa chỉ email để nhận thư thử.",
    couldNotSendTheTestEmail: "Không gửi được email thử.",
    testEmailSentTo: "Đã gửi email thử tới {recipients} ({sentAt}).",
    couldNotSendTheAlertDigest: "Không gửi được bản tổng hợp cảnh báo.",
    alertDigestSentTo:
      "Đã gửi bản tổng hợp cảnh báo tới {recipients} ({sentAt}).",
    emailAlerts: "Email và cảnh báo",
    connectAnOutgoingMailServerSo:
      "Kết nối máy chủ gửi thư để Hortiplanner gửi cho bạn danh sách việc cần làm hằng ngày hoặc hằng tuần, và gửi danh sách kiểm tra sức khỏe cây cho người khác.",
    loadingEmailSettings: "Đang tải cài đặt email…",
    emailDisabledTrue: "Email:Disabled=true",
    sendingEmailIsTurnedOffOn:
      "Việc gửi email đã bị tắt trên máy chủ này qua cấu hình môi trường ({emailDisabledTrue}). Thư sẽ không được gửi cho đến khi bật lại.",
    outgoingMailIsCurrentlyUsingThe:
      "Thư gửi đi hiện dùng cài đặt môi trường của máy chủ. Nếu bạn lưu ở dưới, thông tin SMTP riêng của vườn ươm sẽ được dùng thay.",
    outgoingMailSmtp: "Thư gửi đi (SMTP)",
    smtpMailServer: "Máy chủ thư SMTP",
    smtpHost: "Địa chỉ máy chủ SMTP",
    smtpExampleCom: "smtp.example.com",
    port: "Cổng",
    security: "Bảo mật",
    smtpSecurity: "Bảo mật SMTP",
    starttlsPort587: "StartTLS (cổng 587)",
    sslOnConnectPort465: "SSL khi kết nối (cổng 465)",
    unencryptedLocalRelayOnly: "Không mã hóa (chỉ máy chuyển tiếp nội bộ)",
    usernameOptional: "Tên người dùng (không bắt buộc)",
    nurseryExampleCom: "nursery@example.com",
    password: "Mật khẩu",
    enterThePasswordAgainOrClear:
      "Hãy nhập lại mật khẩu, hoặc xóa mật khẩu đã lưu.",
    leaveBlankToKeepIt: "Để trống nếu muốn giữ nguyên.",
    enterSmtpPassword: "Nhập mật khẩu SMTP",
    passwordSaved: "Đã lưu mật khẩu.",
    noPasswordSavedYet: "Chưa lưu mật khẩu nào.",
    clearSavedPassword: "Xóa mật khẩu đã lưu",
    fromAddress: "Địa chỉ người gửi",
    fromNameOptional: "Tên người gửi (không bắt buộc)",
    yourNurseryName: "Tên vườn ươm của bạn",
    saving: "Đang lưu…",
    saveEmailSettings: "Lưu cài đặt email",
    sendATestEmail: "Gửi email thử",
    sendAQuickTestMessageTo:
      "Gửi một thư ngắn để kiểm tra cài đặt máy chủ thư có hoạt động không.",
    testRecipient: "Người nhận thư thử",
    ownerExampleCom: "owner@example.com",
    sendingTest: "Đang gửi thư thử…",
    sendTestEmail: "Gửi email thử",
    sendingEmailIsTurnedOffOn2: "Việc gửi email đã bị tắt trên máy chủ này.",
    scheduledAlertInspectionDigests:
      "Bản tổng hợp cảnh báo và kiểm tra theo lịch",
    scheduledAlertDigests: "Bản tổng hợp cảnh báo theo lịch",
    emailAutomaticAlertsAndInspectionSummaries:
      "Gửi email cảnh báo tự động và tóm tắt kiểm tra",
    howOften: "Bao lâu một lần",
    digestFrequency: "Tần suất bản tổng hợp",
    daily: "Hằng ngày",
    digestRecipients: "Người nhận bản tổng hợp",
    ownerExampleComColleagueExampleCom:
      "owner@example.com, colleague@example.com",
    add: "Thêm {name}",
    lastDigestSent: "Bản tổng hợp gần nhất được gửi {lastDigestSentAt}.",
    yourScheduledDigestSettingsHaveBeen:
      "Đã lưu cài đặt bản tổng hợp theo lịch.",
    saveDigestSettings: "Lưu cài đặt bản tổng hợp",
    sendingDigest: "Đang gửi bản tổng hợp…",
    sendDigestNow: "Gửi bản tổng hợp ngay",
    recentEmailsSent: "Email đã gửi gần đây",
    noEmailsHaveBeenSentFrom: "Hortiplanner chưa gửi email nào.",
    sent: "Đã gửi",
    failed: "Không gửi được",
    to: "Tới {recipients}",
    connectAMailServerForAlerts:
      "Kết nối máy chủ gửi thư để Hortiplanner gửi cho bạn danh sách việc cần làm hằng ngày hoặc hằng tuần.",
  },
  externalSignIn: {
    enterAnHttpsAddressAClient:
      "Hãy nhập địa chỉ https, mã ứng dụng khách và khóa bí mật.",
    hortiplannerCouldntReachThatProviderCheck:
      "Hortiplanner không kết nối được với nhà cung cấp đó. Hãy kiểm tra địa chỉ.",
    thatAddressAnsweredButAsA:
      "Địa chỉ đó có trả lời, nhưng là của nhà cung cấp khác. Hãy dùng đúng địa chỉ của bên phát hành (issuer).",
    giveAnOwnerAPasswordOr:
      "Trước tiên hãy đặt mật khẩu hoặc khóa truy cập cho một chủ vườn. Nếu không, sẽ không còn ai có quyền chủ vườn vào được.",
    staffLoginSettingsCouldntBeLoaded:
      "Không tải được cài đặt đăng nhập nhân viên. Hãy thử lại sau giây lát.",
    savedThisAppliesStraightAway: "Đã lưu. Có hiệu lực ngay.",
    thatDidntSavePleaseTryAgain: "Chưa lưu được. Hãy thử lại.",
    everyoneWillNeedToConnectTheir:
      "Mọi người sẽ phải kết nối lại đăng nhập nhân viên, và ai chỉ đăng nhập bằng cách đó có thể mất quyền truy cập. Tiếp tục?",
    staffLogin: "Đăng nhập nhân viên",
    thisLetsStaffSignInWith:
      "Cho phép nhân viên đăng nhập bằng một tài khoản chung từ nhà cung cấp OpenID Connect, chẳng hạn Authentik. Khóa truy cập, mật khẩu và mã PIN thiết bị dùng chung của Hortiplanner vẫn dùng được.",
    loadingStaffLoginSettings: "Đang tải cài đặt đăng nhập nhân viên…",
    offerThisOnTheSignIn: "Hiện trên trang đăng nhập",
    providerAddress: "Địa chỉ nhà cung cấp",
    httpsAuthExampleComApplicationO:
      "https://auth.example.com/application/o/hortiplanner/",
    clientId: "Mã ứng dụng khách",
    clientSecret: "Khóa bí mật",
    enterTheClientSecret: "Nhập khóa bí mật",
    nameOnTheButton: "Tên trên nút",
    groupThatGetsOwnerRightsOptional: "Nhóm có quyền chủ vườn (không bắt buộc)",
    redirectAddress: "Địa chỉ chuyển hướng",
    addThisToTheApplicationAt:
      "Hãy thêm địa chỉ này vào ứng dụng ở nhà cung cấp của bạn.",
    theseComeFromTheServersSettings:
      "Các giá trị này lấy từ cài đặt máy chủ cho đến khi bạn lưu ở đây.",
  },
  labelCanvasEditor: {
    lavenderHidcote: "Oải hương 'Hidcote'",
    lavandulaAngustifolia: "Lavandula angustifolia",
    fullSunLowWaterHardyH5: "Nắng đầy đủ · Ít nước · Chịu lạnh (H5)",
    min100MmRem: "min(100%, {width}mm, {value}rem)",
    preview: "Xem trước",
    dragLinesOnThisOrUse:
      "Kéo các dòng trên {stockFormLabel}, hoặc dùng danh sách bên dưới để hiện, ẩn và sắp xếp lại.",
    thisLayoutIsFixedByApha:
      "Bố cục này do quy định của APHA đặt ra, để các phần từ A đến E luôn rõ ràng và tách biệt.",
    thisIsHowTheLabelWill: "Nhãn trên cuộn sẽ trông như thế này.",
    previewMode: "Chế độ xem trước",
    arrangeTheFields: "Sắp xếp các mục",
    exactPrintPreview: "Xem trước đúng như bản in",
    chooseASizeAndBlankEdges:
      "Để xem trước nhãn này, hãy chọn kích thước và lề trống sao cho còn lại ít nhất 15 × 15 mm.",
    n0Mm: "0 mm",
    safeMm: "Để trống ({top} mm)",
    soilTip: "Đầu nhọn",
    safe: "Để trống",
    header: "Tiêu đề",
    logo: "[Logo]",
    previewLinesInside: "Các dòng xem trước trong {labelTitle}",
    prices: "Giá",
    n9Cm350: "9 cm £3.50",
    flipTipSideLeftToRight: "Đổi bên đầu nhọn (từ trái sang phải)",
    flipTipSideRightToLeft: "Đổi bên đầu nhọn (từ phải sang trái)",
    itemsOnThisLabelTopTo: "Các mục trên nhãn này, từ trên xuống",
    hidden: "Đang ẩn",
    hide: "Ẩn {fieldLabel}",
    show: "Hiện {fieldLabel}",
    moveUp: "Chuyển {fieldLabel} lên",
    moveDown: "Chuyển {fieldLabel} xuống",
    aSampleAsItWillPrint: "Bản mẫu đúng như khi in: {labelTitle}",
    tipSafeMm: "Đầu nhọn để trống ({right} mm)",
    sampleShownLargerThanActualSize:
      "Bản mẫu: {labelTitle}, {size} (hiển thị lớn hơn thực tế).",
    shadedEdgeStaysBlankForThe:
      "Phần tô mờ để trống cho đầu nhọn cắm xuống giá thể.",
    drawingASample: "Đang tạo bản mẫu…",
  },
  labelRolls: {
    labelRollsCouldntBeLoadedJust:
      "Không tải được các cuộn nhãn. Hãy thử lại sau giây lát.",
    theChangesToAreSaved: "Đã lưu thay đổi cho {name}.",
    isAddedChooseItOnThe:
      "Đã thêm {name}. Khi lắp cuộn này, hãy chọn nó ở trang “Chỉnh và thử” của máy in.",
    youAlreadyHaveARollWith: "Bạn đã có cuộn mang tên này. Hãy chọn tên khác.",
    pleaseCheckTheSizesWidthAnd:
      "Hãy kiểm tra kích thước. Chiều rộng và chiều cao từ 15 đến 300 mm, và lề trống phải chừa lại ít nhất 15 × 15 mm để in.",
    removeWillThenHaveNoRoll:
      "Bỏ {name}? Các máy in này sẽ không còn cuộn nào được chọn: {holders}.",
    remove: "Bỏ {name}?",
    isRemoved: "Đã bỏ {name}.",
    couldntBeRemovedPleaseTryAgain: "Không bỏ được {name}. Hãy thử lại.",
    darkness: "Độ đậm {darkness}",
    speedInchesASecond: "Tốc độ {speedIps} inch mỗi giây",
    mmCore: "Lõi {coreMm} mm",
    change: "Sửa {name}",
    addARoll: "Thêm cuộn",
    startFromARollWeAlready: "Bắt đầu từ một cuộn có sẵn",
    choosingOneFillsInTheForm:
      "Khi chọn, biểu mẫu bên dưới sẽ được điền sẵn. Bạn có thể sửa mọi thứ trước khi thêm.",
    rollName: "Tên cuộn",
    labelShape: "Hình dạng nhãn",
    widthAcrossTheRollMm: "Chiều rộng ngang cuộn (mm)",
    heightAlongTheRollMm: "Chiều cao dọc cuộn (mm)",
    edgesToLeaveBlankMm: "Lề để trống (mm)",
    aStickInTagNeedsIts:
      "Thẻ cắm cần để trống đầu nhọn để tên và giá nằm trên mặt giá thể. Với thẻ Bluepoint 98 × 25 mm thì phần đó là 25 mm.",
    left: "Trái",
    right: "Phải",
    top: "Trên",
    bottom: "Dưới",
    howThePrinterFindsEachLabel: "Cách máy in tìm từng nhãn",
    gap: "Khe hở",
    gapOrMarkSizeMm: "Kích thước khe hở hoặc vạch (mm)",
    printMethod: "Cách in",
    moreAboutThisRollOptional: "Thêm về cuộn này (không bắt buộc)",
    darknessSpeedAndCoreSizeAre:
      "Độ đậm, tốc độ và cỡ lõi không bắt buộc nên bạn có thể để trống. Hãy dùng trang “Chỉnh và thử” của máy in để tìm độ đậm phù hợp.",
    ribbonToUseOptional: "Ruy băng nên dùng (không bắt buộc)",
    resin110Mm300M: "Resin, 110 mm × 300 m",
    darkness0To30Optional: "Độ đậm, từ 0 đến 30 (không bắt buộc)",
    speedInInchesASecond1:
      "Tốc độ tính bằng inch mỗi giây, từ 1 đến 12 (không bắt buộc)",
    n3Or4: "3 hoặc 4",
    coreSizeInMmOptional: "Cỡ lõi tính bằng mm (không bắt buộc)",
    n76Or45: "76 hoặc 45",
    notesOptional: "Ghi chú (tùy chọn)",
    saveTheRoll: "Lưu cuộn",
    addTheRoll: "Thêm cuộn",
    labelRolls: "Cuộn tem nhãn",
    labelRolls2: "cuộn nhãn",
    keepTheRollsYouBuyHere:
      "Ghi các cuộn bạn mua ở đây để nhãn được vẽ vừa khổ. Khi lắp một cuộn, hãy chọn nó ở trang “Chỉnh và thử” của máy in đó.",
    goToPrinters: "Đến mục Máy in",
    loadingLabelRolls: "Đang tải các cuộn nhãn…",
    yourLabelRolls: "Các cuộn nhãn của bạn",
    loadedIn: "Đang lắp trong {holders}",
    remove2: "Bỏ {name}",
    youHaventAddedAnyRollsYet:
      "Bạn chưa thêm cuộn nào. Chọn “Thêm cuộn” để bắt đầu từ một cuộn có sẵn hoặc nhập kích thước của riêng bạn.",
  },
  mapSettings: {
    mapSettingsCouldntBeLoadedJust:
      "Không tải được cài đặt bản đồ. Hãy thử lại sau giây lát.",
    replaceThePicturePlacesDrawnOn:
      "Thay ảnh? Các vị trí đã vẽ trên ảnh vẫn giữ đường viền. Nếu ảnh mới cho thấy vườn ươm khác đi, hãy vẽ lại.",
    thatPictureCouldntBeUsedUse:
      "Không dùng được ảnh đó. Hãy dùng ảnh chụp hoặc sơ đồ dạng JPEG, PNG hoặc WebP.",
    thePictureHasBeenSavedAnd:
      "Đã lưu ảnh, và từ giờ các vị trí được vẽ trên ảnh này.",
    thatChangeCouldntBeSavedJust: "Không lưu được thay đổi đó. Hãy thử lại.",
    placesAreDrawnOnYourPicture: "Các vị trí được vẽ trên ảnh của bạn.",
    placesAreDrawnOnTheMap: "Các vị trí được vẽ trên bản đồ.",
    removeThePicturePlacesDrawnOn:
      "Bỏ ảnh? Các vị trí đã vẽ trên ảnh vẫn được lưu và sẽ hiện lại khi có ảnh được thêm.",
    thePictureCouldntBeRemovedJust: "Không bỏ được ảnh. Hãy thử lại.",
    thePictureHasBeenRemovedSo:
      "Đã bỏ ảnh, nên các vị trí được vẽ trên bản đồ.",
    theSatelliteKeyHasBeenSaved:
      "Đã lưu khóa ảnh vệ tinh, và bản đồ vị trí đang dùng khóa này.",
    theSatelliteKeyHasBeenRemoved:
      "Đã bỏ khóa ảnh vệ tinh, nên bản đồ vị trí hiện bản đồ đường phố.",
    thatDoesntLookLikeAnEsri: "Đó có vẻ không phải khóa Esri.",
    map: "Bản đồ",
    thisSetsThePictureBehindThe:
      "Chọn ảnh nền cho bản đồ trong mục Vị trí, nơi vẽ các vị trí của vườn ươm.",
    loadingMapSettings: "Đang tải cài đặt bản đồ…",
    placesAreDrawnOnYourOwn: "Các vị trí được vẽ trên ảnh riêng của bạn.",
    theMapIsShowingSatellitePictures: "Bản đồ đang hiện ảnh vệ tinh từ Esri.",
    theMapIsShowingAStreet:
      "Bản đồ đang hiện bản đồ đường phố từ OpenStreetMap. Hãy thêm khóa ảnh vệ tinh hoặc ảnh riêng của bạn để vẽ theo nhà kính.",
    satellitePictures: "Ảnh vệ tinh",
    theMapUnderPlacesShowsSatellite:
      "Với khóa miễn phí, bản đồ trong mục Vị trí hiện ảnh vệ tinh từ Esri. Không có khóa thì hiện bản đồ đường phố.",
    gettingAKey: "Cách lấy khóa",
    signUpForAFreeArcgis:
      "Đăng ký tài khoản ArcGIS Location Platform miễn phí.",
    goToArcgis: "Mở ArcGIS",
    createAnApiKeyAndTick:
      "Tạo khóa API và đánh dấu các quyền bản đồ nền, cùng quyền mã hóa địa lý để tìm nơi theo địa chỉ.",
    limitItToThisAddressSo:
      "Giới hạn khóa cho địa chỉ này, {origin}, để không dùng được ở nơi khác.",
    pasteItHereTheFreeAllowance:
      "Dán khóa vào đây. Mức miễn phí nhiều hơn hẳn nhu cầu của một vườn ươm.",
    esriApiKey: "Khóa API Esri",
    saveKey: "Lưu khóa",
    removeKey: "Bỏ khóa",
    pasteAnEsriApiKeyAbove: "Trước tiên hãy dán khóa API Esri ở trên.",
    yourOwnPicture: "Ảnh riêng của bạn",
    noKeyUploadAnAerialPhoto:
      "Không có khóa? Hãy tải lên ảnh chụp từ trên cao, ảnh drone hoặc sơ đồ vườn ươm rồi vẽ vị trí lên đó. Vị trí vẽ trên ảnh và trên bản đồ được lưu riêng, vì hai bên không khớp nhau.",
    theNurseryFromAboveAsPlaces: "Vườn ươm nhìn từ trên cao, nơi vẽ các vị trí",
    drawPlacesOn: "Vẽ vị trí trên",
    satelliteMap: "Bản đồ vệ tinh",
    streetMap: "Bản đồ đường phố",
    thisPicture: "Ảnh này",
    replaceThePicture: "Thay ảnh",
    uploadAPicture: "Tải ảnh lên",
    removeThePicture: "Bỏ ảnh",
  },
  nurseryDetails: {
    theNurserysDetailsCouldntBeLoaded: "Không tải được thông tin vườn ươm.",
    theNurserysDetailsHaveBeenSaved: "Đã lưu thông tin vườn ươm.",
    aPlantHealthRegistrationNumberIs:
      "Đã có số đăng ký kiểm dịch thực vật được lưu nên số đó không bị xóa. Hãy tải lại trang để xem.",
    thoseDetailsCouldntBeSaved: "Không lưu được thông tin đó.",
    theLogoMustBeAPng: "Logo phải là ảnh PNG hoặc JPEG dưới 2 MB.",
    theNurserysLogoHasBeenUpdated: "Đã cập nhật logo vườn ươm.",
    theLogoCouldntBeRemovedPlease: "Không bỏ được logo. Hãy thử lại.",
    theNurserysLogoHasBeenRemoved: "Đã bỏ logo vườn ươm.",
    nurseryDetails: "Thông tin vườn ươm",
    theseAreShownOnInvoicesLabels:
      "Những thông tin này có trên hóa đơn, nhãn và hộ chiếu thực vật.",
    loadingTheNurserysDetails: "Đang tải thông tin vườn ươm…",
    theNursery: "Vườn ươm",
    name: "Tên",
    soleTradersShouldIncludeTheirOwn:
      "Hộ kinh doanh cá thể nên ghi tên riêng của mình cùng với tên kinh doanh. Công ty nên dùng tên công ty đã đăng ký.",
    address: "Địa chỉ",
    phone: "Điện thoại",
    email: "Email",
    website: "Trang web",
    plantHealthRegistrationNumber: "Số đăng ký kiểm dịch thực vật",
    vatNumber: "mã số VAT",
    registeredForVatSoInvoicesCharge: "Đã đăng ký VAT, nên hóa đơn có tính VAT",
    daysCustomersHaveToPay: "Số ngày khách phải thanh toán",
    howCustomersShouldPayYouOptional:
      "Khách hàng nên thanh toán thế nào (không bắt buộc)",
    accountNameSortCodeAndAccount:
      "Tên tài khoản, mã ngân hàng và số tài khoản, hoặc cách nhận tiền bạn muốn",
    printedOnEveryInvoiceYouIssue:
      "Được in trên mọi hóa đơn bạn phát hành từ nay.",
    countSpendingOnItemsThatArent:
      "Tính cả chi tiêu cho những thứ không dành cho vườn ươm",
    doYouSellPlantsToBusinesses:
      "Bạn có bán cây cho doanh nghiệp, hoặc qua mạng, điện thoại hay thư không?",
    yesToBusinessesByPostCourier:
      "Có, hoặc chúng tôi chuyển cây trên 10 dặm (16 km) đến khu khác của mình",
    noOnlyInPersonToHome: "Không, chỉ bán trực tiếp cho người làm vườn tại nhà",
    areYouAuthorisedByAphaTo:
      "APHA đã cho phép bạn cấp hộ chiếu thực vật Vương quốc Anh chưa?",
    inEnglandAndWalesThisIs:
      "Ở Anh và xứ Wales, đây là hai bước riêng với APHA: trước hết đăng ký là đơn vị kinh doanh chuyên nghiệp, sau đó xin phép cấp hộ chiếu thực vật. Đăng ký qua mạng trên eDomero là miễn phí (mẫu giấy AppAUTH tốn £20.66). Phí kiểm tra hằng năm là £61.58 cho mỗi 15 phút (tối thiểu £123.16).",
    yesAphaHasAuthorisedUsTo:
      "Rồi, APHA đã cho phép chúng tôi cấp hộ chiếu thực vật Vương quốc Anh",
    notYet: "Chưa",
    imNotSure: "Tôi không chắc",
    hortiplannerWontIssueUkPlantPassports:
      "Hortiplanner sẽ không cấp hộ chiếu thực vật Vương quốc Anh cho đến khi bạn xác nhận giấy phép của APHA ở trên.",
    registerAsAnOperatorGovUk: "Đăng ký đơn vị kinh doanh (GOV.UK, tiếng Anh)",
    issuingPassportsGuideGovUk: "Hướng dẫn cấp hộ chiếu (GOV.UK, tiếng Anh)",
    plantHealthAuthorisationRenewsOn:
      "Ngày gia hạn giấy phép kiểm dịch thực vật",
    noRenewalDate: "Không có ngày gia hạn",
    hortiplannerRemindsYouSixWeeksBefore:
      "Hortiplanner nhắc bạn trước sáu tuần để kịp hẹn lịch kiểm tra.",
    removeThePlantHealthRegistrationNumber:
      "Bỏ số đăng ký kiểm dịch thực vật ({savedRegistrationNumber})? Không có số này thì không cấp được hộ chiếu thực vật.",
    removeItAndSave: "Bỏ và lưu",
    keep: "Giữ {savedRegistrationNumber}",
    saveDetails: "Lưu thông tin",
    logo: "Logo",
    theNurserysLogo: "Logo của vườn ươm",
    aOneColourLogoPrintsBest:
      "Logo một màu in đẹp nhất trên máy in nhãn nhiệt.",
    changeTheLogo: "Đổi logo",
    addALogo: "Thêm logo",
    removeTheLogo: "Bỏ logo",
    shownOnInvoicesAndLabels: "Thông tin này hiện trên hóa đơn và nhãn.",
    anOrderTakenOnlineCounts:
      "Đơn đặt qua mạng, điện thoại hoặc thư cũng tính, kể cả khi bạn tự giao.",
  },
  printerAdjust: {
    thisPrintersSettingsCouldntBeLoaded:
      "Không tải được cài đặt của máy in này. Hãy thử lại sau giây lát.",
    thePrinterCouldntDoThatPlease:
      "Máy in không làm được việc đó. Hãy kiểm tra máy in rồi thử lại.",
    isLoadedAndThePrinterNow:
      "Đã chọn {name}, và máy in đang dùng cài đặt của cuộn này. Khi lắp cuộn xong, hãy hiệu chỉnh cảm biến.",
    noRollIsChosenNowSo:
      "Hiện chưa chọn cuộn nào nên bản in thử dùng kích thước đã lưu trong mục Tem nhãn.",
    theRollCouldntBeChangedPlease: "Không đổi được cuộn. Hãy thử lại.",
    thePrinterIsFeedingAFew:
      "Máy in đang đẩy vài nhãn để tìm điểm bắt đầu của từng nhãn. Khi máy dừng, hãy in thước căn chỉnh.",
    theSensorsCouldntBeCalibratedPlease:
      "Không hiệu chỉnh được cảm biến. Hãy kiểm tra máy in rồi thử lại.",
    thatDidntPrintPleaseCheckThe:
      "Không in được. Hãy kiểm tra máy in rồi thử lại.",
    printTheRulerAgainToCheck: "{x} In lại thước để kiểm tra.",
    thePrintPositionCouldntBeSaved: "Không lưu được vị trí in. Hãy thử lại.",
    thePositionIsSavedPrintThe: "Đã lưu vị trí. {x} In lại thước để kiểm tra.",
    pleaseCheckThoseNumbersPrintingCan:
      "Hãy kiểm tra các số này. Bản in có thể dịch tối đa 25 mm sang trái hoặc phải, và tối đa {mostDown} mm lên hoặc xuống.",
    theSpeedIsSaved: "Đã lưu tốc độ",
    thePrintersOwn: "theo máy in",
    theDarknessIsNow: "Độ đậm hiện là {level}",
    andItsKeptFor: "{what}, và được ghi nhớ cho {name}.",
    pleaseCheckThoseNumbersDarknessCan:
      "Hãy kiểm tra các số này. Độ đậm từ 0 đến {darkest}, tốc độ từ 1 đến 12 inch mỗi giây.",
    thePrinterSettingsAreSavedCalibrate:
      "Đã lưu cài đặt máy in. Hãy hiệu chỉnh lại cảm biến nếu bạn đã đổi cách máy tìm nhãn.",
    pleaseCheckTheGapItCan: "Hãy kiểm tra khe hở. Giá trị từ 0 đến 25 mm.",
    removeItsLabelsWillOpenAs:
      "Bỏ {name}? Nhãn của máy này sẽ mở dưới dạng PDF cho đến khi máy in khác nhận.",
    thePrinterCouldntBeRemovedPlease: "Không bỏ được máy in. Hãy thử lại.",
    adjustAndTest: "Chỉnh và thử {name}",
    adjustAndTest2: "Chỉnh và thử",
    adjustingAndTestingAPrinter: "cách chỉnh và thử máy in",
    loadingPrinterSettings: "Đang tải cài đặt máy in…",
    workThroughTheseInOrderWhen:
      "Làm lần lượt các bước này khi máy in mới hoặc khi vừa đổi cuộn. Sau đó chỉ dùng phần bạn cần.",
    isItReady: "Máy đã sẵn sàng chưa?",
    hortiplannerAsksThePrinterHowIt:
      "Hortiplanner hỏi tình trạng máy in mà không tốn nhãn nào.",
    checking: "Đang kiểm tra…",
    checkThePrinter: "Kiểm tra máy in",
    resumePrinting: "In tiếp",
    itsAPrintingDotsAnInch:
      "Đây là {model}, in {dotsPerInch} điểm mỗi inch, firmware {firmware}.",
    itsAPrintingDotsAnInch2: "Đây là {model}, in {dotsPerInch} điểm mỗi inch.",
    itsAWithFirmware: "Đây là {model}, firmware {firmware}.",
    itsA: "Đây là {model}.",
    itAnsweredFromInMs: "Máy trả lời từ {resolvedAddress} sau {latencyMs} ms.",
    roll: "Cuộn",
    rollLoadedInThisPrinter: "Cuộn đang lắp trong máy này",
    noRollChosen: "Chưa chọn cuộn",
    addTheRollsYouBuyFirst:
      "Hãy thêm các cuộn bạn mua trước, để bản in thử vừa khổ.",
    goToLabelRolls: "Mở cuộn nhãn",
    useThisRibbon: "{loadedStock}. Dùng ruy băng này: {ribbonNote}.",
    calibrateAfterFittingARollSo:
      "Hãy hiệu chỉnh sau khi lắp cuộn để máy in tìm được điểm bắt đầu của từng nhãn. Máy sẽ đẩy 2 đến 4 nhãn.",
    sending: "Đang gửi…",
    calibrateSensors: "Hiệu chỉnh cảm biến",
    lineItUp: "Căn chỉnh",
    printTheRulerThenCheckThat:
      "In thước, rồi kiểm tra cả bốn đường ngoài đều nằm trên nhãn và ô tô mờ nằm đúng đầu nhọn.",
    printTheRulerThenCheckThat2:
      "In thước, rồi kiểm tra cả bốn đường ngoài đều nằm trên nhãn.",
    ifNotMoveThePrintingAnd: "Nếu chưa đúng, hãy dịch bản in rồi in lại thước.",
    theAlignmentRulerIsOnIts: "Thước căn chỉnh đang được gửi tới máy in.",
    printAlignmentRuler: "In thước căn chỉnh",
    moveThePrinting: "Dịch bản in",
    left05Mm: "Trái 0.5 mm",
    right05Mm: "Phải 0.5 mm",
    up05Mm: "Lên 0.5 mm",
    down05Mm: "Xuống 0.5 mm",
    undoAllMoves: "Hoàn tác mọi dịch chuyển",
    orTypeTheExactPosition: "Hoặc nhập vị trí chính xác",
    rightMm: "Phải (mm)",
    downMm: "Xuống (mm)",
    turnTheLabel: "Xoay nhãn",
    notTurned: "Không xoay",
    n90Clockwise: "90° theo chiều kim đồng hồ",
    upsideDown: "Lộn ngược",
    n270Clockwise: "270° theo chiều kim đồng hồ",
    useAMinusNumberToMove: "Dùng số âm để dịch sang trái hoặc lên trên.",
    saveThePosition: "Lưu vị trí",
    darknessAndSpeed: "Độ đậm và tốc độ",
    thisPrinterIsUsingItsOwn: "Máy in này đang dùng độ đậm riêng của máy.",
    theDarknessIsOnAScale:
      "Độ đậm là {darkness}, trên thang từ 0 đến {darkest}.",
    saveDarknessAndSpeedForThis: "Lưu độ đậm và tốc độ cho cuộn này",
    eachTimeYouLoadTheDarkness:
      "Mỗi lần bạn chọn {name}, độ đậm và tốc độ lưu ở đây sẽ được dùng lại.",
    thisChangesThePrinterForNow:
      "Chỉ thay đổi máy in lúc này. Chọn lại {name} sẽ trở về độ đậm và tốc độ của cuộn.",
    changeTheDarkness: "Đổi độ đậm",
    lighter: "Nhạt hơn",
    darker: "Đậm hơn",
    notSureWhichIsBestA:
      "Chưa rõ mức nào tốt nhất? Bản thử độ đậm in 5 nhãn, mỗi nhãn đậm hơn nhãn trước một chút và có ghi số.",
    fiveLabelsAreOnTheirWay:
      "Năm nhãn đang được in. Hãy lấy ngón tay ướt chà lên từng nhãn, rồi lưu số nào rõ nét nhất mà không lem.",
    printDarknessSweep: "In bản thử độ đậm",
    saveTheBestDarkness: "Lưu độ đậm tốt nhất",
    save: "Lưu {level}",
    speedInInchesASecond1: "Tốc độ tính bằng inch mỗi giây, từ 1 đến 12",
    thePrintersOwn2: "Theo máy in",
    saveTheSpeed: "Lưu tốc độ",
    printASample: "In bản mẫu",
    samplesAreDrawnToFitThe:
      "Bản mẫu được vẽ vừa với {name}. Loại phù hợp nhất đã được chọn sẵn.",
    samplesAreTheSizeSavedUnder:
      "Bản mẫu có kích thước đã lưu trong mục Tem nhãn, vì chưa chọn cuộn nào.",
    kindOfLabel: "Loại nhãn",
    theSampleIsOnItsWay: "Bản mẫu đang được gửi tới máy in.",
    printSample: "In bản mẫu",
    morePrinterControls: "Các điều khiển máy in khác",
    printMethod: "Cách in",
    leaveThePrintersOwnSetting: "Giữ nguyên cài đặt của máy in",
    howItFindsEachLabel: "Cách máy tìm từng nhãn",
    savePrinterSettings: "Lưu cài đặt máy in",
    theLabelsWaitingInThePrinter: "Đã xóa các nhãn đang chờ trong máy in.",
    clearThePrintQueue: "Xóa hàng đợi in",
    thePrinterWillKeepTheseSettings:
      "Máy in sẽ giữ các cài đặt này sau khi tắt.",
    saveSettingsToThePrintersMemory: "Lưu cài đặt vào bộ nhớ máy in",
    thePrinterIsPrintingAList: "Máy in đang in danh sách cài đặt của chính nó.",
    printPrinterConfiguration: "In cấu hình máy in",
    removeThisPrinter: "Bỏ máy in này",
    thisPrinterIsntHereAnyMore:
      "Máy in này không còn ở đây. Có thể đã bị bỏ trên thiết bị khác.",
    goToPrinters: "Đến mục Máy in",
  },
  printerWizard: {
    printerModel: "Kiểu máy in",
    networkAndTest: "Mạng và in thử",
    rollAndLabels: "Cuộn và nhãn",
    zebraZt230: "Zebra ZT230",
    enterThePrintersIpAddressOr:
      "Trước tiên hãy nhập địa chỉ IP hoặc tên mạng của máy in.",
    hortiplannerReachedThePrinterAt:
      "Hortiplanner đã kết nối với máy in tại {resolvedAddress}.",
    itsA: "Đây là {model}.",
    checkTheAddressForExample192:
      "Hãy kiểm tra địa chỉ (ví dụ 192.168.110.50, không có http://) và cổng (thường là 9100).",
    couldNotReachTheServerTo:
      "Không kết nối được với máy chủ để thử máy in. Hãy kiểm tra kết nối rồi thử lại.",
    giveThisPrinterAClearName:
      "Trước tiên hãy đặt tên dễ nhận biết cho máy in này.",
    enterThePrintersIpAddressOr2:
      "Hãy nhập địa chỉ IP hoặc tên mạng của máy in (không có http://).",
    saved: "Đã lưu {name}.",
    theresAlreadyAPrinterWithThat: "Đã có máy in mang tên này.",
    pleaseCheckThePrinterAddressPort:
      "Hãy kiểm tra địa chỉ, cổng và các số hiệu chỉnh của máy in.",
    edit: "Sửa {name}",
    setUpALabelPrinter: "Cài đặt máy in nhãn",
    chooseAPrinterModelPreset: "Chọn kiểu máy in có sẵn",
    printerName: "Tên máy in",
    pottingBenchZebraZt230: "Zebra ZT230 ở bàn sang chậu",
    printerLanguage: "Ngôn ngữ máy in",
    printHeadResolution: "Độ phân giải đầu in",
    n203DotsAnInch: "203 điểm mỗi inch",
    n300DotsAnInch: "300 điểm mỗi inch",
    n600DotsAnInch: "600 điểm mỗi inch",
    printMethod: "Cách in",
    maxPrintableWidthMm: "Chiều rộng in tối đa (mm)",
    choosingAPresetAboveFillsIn:
      "Khi chọn kiểu máy có sẵn ở trên, ngôn ngữ máy in, số điểm mỗi inch và chiều rộng tối đa sẽ được điền sẵn. Nếu dùng kiểu khác, hãy xem bảng thông số của máy in.",
    reserveAFixedIpAddressFor:
      "Hãy đặt một địa chỉ IP cố định cho máy in trên bộ định tuyến để địa chỉ không bao giờ đổi. Hầu hết máy in sẽ in địa chỉ IP khi bạn giữ nút đẩy giấy hoặc nút hủy.",
    ipAddressOrNetworkName: "Địa chỉ IP hoặc tên mạng",
    port: "Cổng",
    checking: "Đang kiểm tra…",
    checkThePrinterNoLabel: "Kiểm tra máy in (không tốn nhãn)",
    useDotsAnInch: "Dùng {detectedDpi} điểm mỗi inch",
    leaveTheGapAt2Mm:
      "Để khe hở 2 mm với hầu hết các cuộn, hoặc để trống để dùng cài đặt của máy in.",
    rollCurrentlyLoadedInThisPrinter: "Cuộn đang lắp trong máy in này",
    noRollChosen: "Chưa chọn cuộn",
    thePrinterTakesOnTheRolls:
      "Máy in sẽ dùng cài đặt của cuộn, như độ đậm và tốc độ. Bạn có thể chọn cuộn khác sau ở “Chỉnh và thử”.",
    whichLabelsPrintHere: "Những nhãn được in ở đây",
    darkness0To15LeaveBlank: "Độ đậm (0 đến 15, để trống để theo máy in)",
    darkness0To30LeaveBlank: "Độ đậm (0 đến 30, để trống để theo máy in)",
    n20ForResin: "20 cho resin",
    n3Or4ForResin: "3 hoặc 4 cho resin",
    darknessAndSpeedAreOptionalSo:
      "Độ đậm và tốc độ không bắt buộc. Bạn có thể để trống rồi tinh chỉnh sau ở trang “Chỉnh và thử” của máy in.",
    onTheFirstDay: "Ngày đầu tiên",
    reserveThePrintersAddressOnYour:
      "Đặt địa chỉ cố định cho máy in trên bộ định tuyến để không bao giờ đổi.",
    loadAFullResinRibbonInk:
      "Lắp ruy băng resin hoàn toàn, mặt mực quay ra ngoài, để nhãn bền ngoài trời.",
    onceItsSavedHereOpenAdjust:
      "Sau khi lưu ở đây, hãy mở “Chỉnh và thử”. Chọn cuộn, hiệu chỉnh cảm biến và in thước căn chỉnh.",
    printASampleAndRubIt:
      "In một bản mẫu rồi lấy ngón tay ướt chà lên. Nếu mực lem, hãy in bản thử độ đậm. Với resin trên Zebra ZT230, thường tốt nhất là 18 đến 22.",
    saveChanges: "Lưu thay đổi",
    savePrinter: "Lưu máy in",
  },
  printers: {
    printersCouldntBeLoadedJustNow:
      "Không tải được danh sách máy in. Hãy thử lại sau giây lát.",
    savedTheseNowPrintOn: "Đã lưu. Các nhãn này giờ được in trên {name}.",
    savedTheseNoLongerPrintOn: "Đã lưu. Các nhãn này không còn in trên {name}.",
    thatChangeCouldntBeSavedPlease: "Không lưu được thay đổi đó. Hãy thử lại.",
    printers: "Máy in",
    labelsCanGoStraightToA:
      "Nhãn có thể được gửi thẳng tới máy in nhãn trong mạng của bạn. Nhãn nào cũng vẫn có thể mở dưới dạng PDF rồi in từ đó.",
    setUpAPrinter: "Cài đặt máy in",
    goToLabels: "Mở Tem nhãn",
    loadingPrinters: "Đang tải danh sách máy in…",
    yourPrinters: "Máy in của bạn",
    port: "{address}, cổng {port}",
    loadedWith: "Đang lắp {name}",
    noRollIsChosenForThis: "Chưa chọn cuộn cho máy in này.",
    adjustAndTest: "Chỉnh và thử {name}",
    adjustAndTest2: "Chỉnh và thử",
    edit: "Sửa {name}",
    nextChooseAdjustAndTestTo:
      "{message} Tiếp theo, hãy chọn “Chỉnh và thử” để kiểm tra và căn nhãn.",
    whichPrinterPrintsEachLabel: "Máy in nào in từng loại nhãn",
    tickMoreThanOnePrinterTo:
      "Đánh dấu nhiều máy in để được hỏi dùng máy nào. Nhãn không được đánh dấu sẽ mở dưới dạng PDF.",
    label: "Nhãn",
    opensAsAPdf: "Mở dưới dạng PDF",
    printOn: "In {item} trên {name}",
    youHaventSetUpALabel:
      "Bạn chưa cài đặt máy in nhãn nào nên mọi nhãn đều mở dưới dạng PDF. Hãy chọn “Cài đặt máy in” để được hướng dẫn qua ba bước.",
  },
  privacy: {
    yourDataAndPrivacy: "Dữ liệu và quyền riêng tư của bạn",
    whatHortiplannerKeepsAboutPeopleWho:
      "Hortiplanner lưu gì về những người làm việc ở vườn ươm, vì sao lưu, ai xem được và lưu trong bao lâu.",
    whatHortiplannerKeepsAboutYou: "Hortiplanner lưu gì về bạn",
    hortiplannerKeepsYourNameTheWay:
      "Hortiplanner lưu tên của bạn, cách bạn đăng nhập (như mã băm mật khẩu, khóa truy cập, mã băm PIN thiết bị dùng chung hoặc liên kết đăng nhập nhân viên), và ảnh hoặc nhạc chuông đăng nhập được thêm cho tài khoản.",
    whenYouRecordDailyNurseryWork:
      "Khi bạn ghi công việc hằng ngày, Hortiplanner lưu ai đã ghi từng công việc, lần di chuyển, lần đếm, lần xử lý, lần kiểm tra sức khỏe cây hoặc hộ chiếu, và vào lúc nào.",
    ifYouUseAskHortiplannerWhile:
      "Nếu bạn dùng “Hỏi Hortiplanner” khi đăng nhập bằng tài khoản của mình, các cuộc trò chuyện chỉ được giữ cho riêng bạn để bạn có thể xem lại. Máy chủ cũng ghi chi phí và thời điểm của từng câu hỏi.",
    whyItIsKeptAndWho: "Vì sao lưu và ai xem được",
    nurseryRecordsAreKeptSoThe:
      "Hồ sơ vườn ươm được giữ để cả nhóm biết đã làm gì với từng loại cây, và để vườn truy xuất được cây của mình và tuân thủ quy định kiểm dịch thực vật.",
    colleaguesSignedInOnRecognisedDevices:
      "Đồng nghiệp đăng nhập trên thiết bị đã được nhận biết và thiết bị dùng chung sẽ thấy tên và ảnh của bạn bên cạnh công việc của bạn. Chỉ chủ vườn mới quản lý được tài khoản nhân sự, xem số liệu kinh doanh hoặc tổng chi phí của “Hỏi Hortiplanner”.",
    nobodyElseInHortiplannerCanRead:
      "Không ai khác trong Hortiplanner đọc được các cuộc trò chuyện đã lưu của bạn, kể cả chủ vườn. Hortiplanner không tự thêm tên nhân viên khi gọi nhà cung cấp AI bên ngoài, nhưng những gì ai đó gõ vào câu hỏi hoặc ghi chú công việc có thể được gửi đi.",
    howLongItIsKept: "Lưu trong bao lâu",
    savedAskHortiplannerConversationsAreRemoved:
      "Các cuộc trò chuyện đã lưu tự động bị xóa một năm sau lần cuối bạn viết thêm, và bạn có thể xóa bất kỳ hoặc tất cả sớm hơn trong “Hỏi Hortiplanner”.",
    outgoingEmailDeliveryLogsAreRemoved:
      "Nhật ký gửi email tự động bị xóa sau 90 ngày.",
    nurseryWorkRecordsAndPlantHealth:
      "Hồ sơ công việc và truy xuất kiểm dịch thực vật là một phần lịch sử lâu dài của vườn ươm, và bản sao lưu cơ sở dữ liệu có thể chứa các bản cũ chừng nào vườn ươm còn giữ chúng.",
    whenYouLeaveOrWantDetails: "Khi bạn nghỉ việc hoặc muốn xóa thông tin",
    whenTheOwnerMarksYouAs:
      "Khi chủ vườn đánh dấu bạn đã nghỉ, mật khẩu, PIN thiết bị dùng chung, khóa truy cập, liên kết đăng nhập nhân viên, ảnh, nhạc chuông đăng nhập và mọi token API đều bị xóa ngay, còn các phiên đang mở sẽ kết thúc trong vòng một phút.",
    afterYouHaveLeftTheOwner:
      "Sau khi bạn nghỉ, chủ vườn cũng có thể xóa thông tin cá nhân của bạn trong mục Nhân sự. Khi đó các cuộc trò chuyện đã lưu bị xóa và tên bạn được thay bằng một nhãn trung tính, trừ khi luật yêu cầu giữ lại trong hồ sơ kiểm dịch, xử lý, giao hàng hoặc hộ chiếu thực vật Vương quốc Anh.",
    ifYouHaveAQuestionAbout:
      "Nếu bạn có câu hỏi về dữ liệu của mình, hoặc muốn sửa hay xóa thông tin nào, hãy trao đổi với chủ vườn.",
  },
  sensors: {
    sensorsCouldntBeLoadedJustNow:
      "Không tải được danh sách cảm biến. Hãy thử lại sau giây lát.",
    aPlaceNoLongerUsed: "Một vị trí không còn dùng",
    anotherSensorAlreadyHasThatName: "Đã có cảm biến khác mang tên này.",
    giveTheSensorANameAnd: "Hãy đặt tên cho cảm biến và chọn vị trí.",
    giveANewKeyTheOld:
      "Cấp khóa mới cho {name}? Khóa cũ sẽ ngừng hoạt động ngay.",
    aNewKeyCouldntBeCreated: "Không tạo được khóa mới. Hãy thử lại.",
    stopUsingItsKeyStopsWorking:
      "Ngừng dùng {name}? Khóa sẽ ngừng hoạt động còn số đo vẫn được giữ.",
    thatSensorCouldntBeStoppedJust:
      "Không ngừng được cảm biến đó. Hãy thử lại.",
    temperature185Humidity72: '{"temperature": 18.5, "humidity": 72}',
    sensors: "Cảm biến",
    temperatureAndHumiditySensorsSendReadings:
      "Cảm biến nhiệt độ và độ ẩm gửi số đo tới Hortiplanner, và “Khí hậu” trong mục Vị trí vẽ biểu đồ cho từng nơi. Home Assistant, hoặc bất kỳ bo mạch nhỏ nào gửi được yêu cầu web, đều có thể gửi số đo.",
    loadingSensors: "Đang tải danh sách cảm biến…",
    theKeyFor: "Khóa của {name}",
    copyItNowItWontBe:
      "Hãy sao chép ngay, vì khóa sẽ không hiện lại. Ai có khóa này đều gửi được số đo cho cảm biến, nên hãy giữ nó như mật khẩu.",
    copyTheKey: "Sao chép khóa",
    forHomeAssistant: "Dành cho Home Assistant",
    putThisInConfigurationYamlChange:
      "Đặt đoạn này vào configuration.yaml, đổi hai tên cảm biến thành tên của bạn, rồi khởi động lại Home Assistant. Cứ năm phút sẽ gửi một số đo.",
    copyThis: "Sao chép đoạn này",
    anythingElseSendsAPostTo:
      'Thiết bị khác gửi POST tới /api/sensor-readings với tiêu đề "Authorization: Bearer" kèm khóa, và nội dung như {example}.',
    itCanSendUpToOne: "Mỗi phút gửi được tối đa một số đo.",
    changeTheSensor: "Đổi cảm biến",
    addASensor: "Thêm cảm biến",
    name: "Tên",
    greenhouse1Sensor: "Cảm biến nhà kính 1",
    place: "Vị trí",
    choose: "Chọn…",
    addThisSensor: "Thêm cảm biến này",
    lastHeard: "Tín hiệu gần nhất {age}",
    notHeardFromYet: "Chưa nhận được tín hiệu",
    giveItANewKey: "Cấp khóa mới",
    stopUsing: "Ngừng dùng",
    thereAreNoSensorsYet: "Chưa có cảm biến nào.",
  },
  signInLevel: {
    signInSettingsCouldntBeLoaded:
      "Không tải được cài đặt đăng nhập. Hãy thử lại sau giây lát.",
    noSigningIn: "Không cần đăng nhập",
    devicesGoStraightInWorkIs:
      "Thiết bị vào thẳng ứng dụng. Công việc được ghi cho nhóm vườn ươm, nên bạn sẽ không biết ai đã làm gì.",
    tapYourName: "Chạm vào tên",
    everyoneTapsTheirNameWithNothing:
      "Mỗi người chạm vào tên mình, không phải gõ gì, kể cả trên thiết bị dùng chung. Công việc cho biết ai đã làm.",
    eachPersonsOwnWay: "Mỗi người một cách",
    eachPersonSignsInTheWay:
      "Mỗi người đăng nhập theo cách bạn đặt cho họ trong mục Nhân sự. Thiết bị dùng chung sẽ hỏi mã PIN.",
    strict: "Nghiêm ngặt",
    everyoneNeedsAPasswordPasskeyOr:
      "Ai cũng cần mật khẩu, khóa truy cập hoặc đăng nhập nhân viên, và mã PIN trên thiết bị dùng chung.",
    thatSignInSettingCouldntBe:
      "Không lưu được cài đặt đăng nhập đó. Hãy thử lại.",
    letAnyDeviceOnTheNurserys:
      "Cho mọi thiết bị trong mạng vườn ươm vào thẳng mà không cần đăng nhập? Chỉ làm vậy nếu không thể truy cập Hortiplanner từ bên ngoài vườn ươm.",
    letStaffSignInByTapping:
      "Cho nhân viên đăng nhập bằng cách chạm vào tên mà không gõ gì? Chỉ làm vậy nếu không thể truy cập Hortiplanner từ bên ngoài vườn ươm.",
    howMuchSigningIn: "Mức độ đăng nhập",
    loadingSignInSettings: "Đang tải cài đặt đăng nhập…",
    yourOwnAccountAlwaysNeedsYour:
      "Tài khoản của chính bạn luôn cần mật khẩu hoặc khóa truy cập, để cài đặt của vườn ươm luôn trong tay bạn.",
  },
  signingIn: {
    signingIn: "Đăng nhập",
    thisIsHowStaffGetInto:
      "Đây là cách nhân viên vào Hortiplanner. Mật khẩu, mã PIN và lời mời của từng người nằm trong mục Nhân sự.",
  },
  stations: {
    sharedDevicesCouldntBeLoadedJust:
      "Không tải được thiết bị dùng chung. Hãy thử lại sau giây lát.",
    makeThisASharedDeviceYoull:
      "Đặt máy này làm thiết bị dùng chung? Bạn sẽ được đăng xuất khỏi máy.",
    giveAtLeastOnePersonA:
      "Trước tiên hãy cấp mã PIN thiết bị dùng chung cho ít nhất một người trong mục Nhân sự, nếu không sẽ không ai đăng nhập được trên máy này.",
    pleaseGiveThisDeviceAName: "Hãy đặt tên cho thiết bị này.",
    stopBeingASharedDevice: "Không dùng {name} làm thiết bị dùng chung nữa?",
    thatSharedDeviceCouldntBeRemoved:
      "Không bỏ được thiết bị dùng chung đó. Hãy thử lại.",
    sharedDevices: "Thiết bị dùng chung",
    aSharedDeviceIsAPhone:
      "Thiết bị dùng chung là điện thoại, máy tính bảng hoặc máy tính để tại vườn ươm. Nhân viên chạm vào tên mình rồi nhập mã PIN.",
    loadingSharedDevices: "Đang tải thiết bị dùng chung…",
    setUpThisDevice: "Cài đặt thiết bị này",
    nameForThisDevice: "Tên cho thiết bị này",
    makeThisASharedDevice: "Đặt làm thiết bị dùng chung",
  },
  vatRatesCard: {
    theVatRatesCouldntBeFetched:
      "Không lấy được các thuế suất VAT. Hãy thử lại sau một phút.",
    changeTheStandardRateFromTo:
      "Đổi thuế suất tiêu chuẩn từ {from}% thành {to}% và thuế suất giảm từ {from2}% thành {to2}%? Mức mới dùng từ hôm nay, những gì đã ghi không thay đổi.",
    changeTheStandardRateFromTo2:
      "Đổi thuế suất tiêu chuẩn từ {from}% thành {to}%? Mức mới dùng từ hôm nay, những gì đã ghi không thay đổi.",
    changeTheReducedRateFromTo:
      "Đổi thuế suất giảm từ {from}% thành {to}%? Mức mới dùng từ hôm nay, những gì đã ghi không thay đổi.",
    pleasePutTheRateInAs:
      "Hãy nhập thuế suất dưới dạng phần trăm từ 0 đến 100, ví dụ 20 hoặc 17.5.",
    theReducedRateCantBeHigher:
      "Thuế suất giảm không thể cao hơn thuế suất tiêu chuẩn.",
    thoseAreAlreadyTheRatesIn:
      "Các mức đó đang được dùng rồi nên không có gì thay đổi.",
    theVatRatesCouldntBeSaved:
      "Không lưu được các thuế suất VAT. Hãy kiểm tra rồi thử lại.",
    theNewVatRatesAreUsed: "Các thuế suất VAT mới áp dụng từ hôm nay.",
    theStandardRateIsFromToday: "Thuế suất tiêu chuẩn là {to}% từ hôm nay.",
    theReducedRateIsFromToday: "Thuế suất giảm là {to}% từ hôm nay.",
    vatRates: "Thuế suất VAT",
    theseAreUsedToWorkOut: "Dùng để tính VAT trên hóa đơn.",
    theNurseryIsntRegisteredForVat:
      "Vườn ươm chưa đăng ký VAT nên hóa đơn không tính VAT. Các mức này để sẵn cho khi cần.",
    standardRate: "Thuế suất tiêu chuẩn (%)",
    reducedRate: "Thuế suất giảm (%)",
    theZeroRateIsAlways0: "Thuế suất 0 luôn là 0% nên không cần cài đặt.",
    changeTheRates: {
      other: "Đổi các thuế suất",
    },
    keepTheRatesAsTheyAre: {
      other: "Giữ nguyên thuế suất hiện tại",
    },
    saveTheVatRates: "Lưu thuế suất VAT",
    aNewRateIsUsedFrom:
      "Thuế suất mới được dùng từ hôm nay. Hóa đơn đã phát hành vẫn giữ mức đã dùng để tính.",
    earlierRates: "Các mức trước đây",
  },
  jobs: {
    everyWeeks: {
      other: "Mỗi {count} tuần",
    },
    everyDays: {
      other: "Mỗi {count} ngày",
    },
    aphaRegistrationCheck30April: "Kiểm tra đăng ký với APHA (30 tháng 4)",
    checkYourRegistrationDetailsWithApha: "Kiểm tra thông tin đăng ký với APHA",
    confirmYourRegistrationDetailsPlantTypes:
      "Mỗi năm, trước ngày 30 tháng 4, hãy xác nhận với APHA thông tin đăng ký, loại cây và khu đất.",
    staffPlantHealthTraining1March:
      "Tập huấn sức khỏe cây cho nhân viên (1 tháng 3)",
    reviewStaffPlantHealthTraining:
      "Xem lại việc tập huấn sức khỏe cây cho nhân viên",
    makeSureEveryoneHandlingPlantsKnows:
      "Hãy bảo đảm mọi người làm việc với cây đều biết nhận ra sâu bệnh và biết phải làm gì khi nghi có vấn đề bắt buộc khai báo (sâu bệnh nghiêm trọng phải báo cho APHA).",
    pestAndDiseasePlan1March: "Kế hoạch sâu bệnh (1 tháng 3)",
    reviewSuspectedPestAndDiseasePlan: "Xem lại kế hoạch khi nghi có sâu bệnh",
    reviewWhoContactsApha03001000:
      "Xem lại ai sẽ liên hệ APHA (0300 1000 313) và cách ly cây bị ảnh hưởng thế nào nếu nghi có sâu bệnh bắt buộc khai báo (phải báo cho APHA).",
    jobsCouldntBeLoadedJustNow:
      "Không tải được danh sách công việc. Hãy thử lại sau giây lát.",
    saved: "Đã lưu {title}.",
    pleaseGiveTheJobAName:
      "Hãy đặt tên cho công việc và cho biết bao lâu lặp lại, từ mỗi ngày một lần đến mỗi năm một lần.",
    stopItWontComeUpAgain:
      "Dừng “{title}”? Việc này sẽ không hiện lại, nhưng những gì đã làm vẫn được lưu.",
    thatJobCouldntBeStoppedJust: "Không dừng được công việc đó. Hãy thử lại.",
    everyYearOn: "Mỗi năm vào {date}",
    everyWeek: "Mỗi tuần",
    everyDay: "Mỗi ngày",
    job: "Công việc",
    ownerOnly: "{title} (chỉ chủ vườn)",
    howOften: "Bao lâu một lần",
    where: "Ở đâu",
    anywhere: "Bất cứ đâu",
    nextDue: "Lần tới",
    due: "{nextDue} (đến hạn)",
    lastDone: "Lần gần nhất",
    notYet: "Chưa",
    change: "Đổi {title}",
    jobs: "Công việc",
    repeatingJobs: "các công việc lặp lại",
    jobsThatComeRoundAgainSuch:
      "Những việc lặp đi lặp lại như tưới nước, bón phân hoặc phun thuốc. Chúng hiện trong “Ghi nhận công việc” khi đến hạn, và ai cũng có thể đánh dấu xong các việc thường. Việc “Chỉ dành cho chủ vườn” không hiện với nhân viên và chỉ chủ vườn đánh dấu được. Sau đó ngày tiếp theo tự chuyển.",
    addAJob: "Thêm công việc",
    loadingJobs: "Đang tải công việc…",
    placesCouldntBeLoadedJustNow:
      "Không tải được các vị trí nên tạm thời bạn chưa chọn được vị trí cho công việc.",
    changeTheJob: "Đổi công việc",
    quickYearlyRemindersForTheOwner: "Lời nhắc hằng năm nhanh cho chủ vườn:",
    what: "Khoản",
    waterHouse1: "Tưới nhà kính 1",
    everyFewDaysOrWeeks: "Vài ngày hoặc vài tuần một lần",
    everyYearOnADate: "Mỗi năm vào một ngày",
    day: "Ngày",
    month: "Tháng",
    n29FebruaryMovesTo28February:
      "Ngày 29 tháng 2 sẽ thành 28 tháng 2 vào năm không nhuận.",
    every: "Mỗi",
    daysOrWeeks: "Ngày hoặc tuần",
    days: "ngày",
    weeks: "tuần",
    onlyForTheOwner: "Chỉ dành cho chủ vườn",
    staffWontSeeThisJobOn:
      "Nhân viên sẽ không thấy việc này trong “Ghi nhận công việc” hay trong cảnh báo, và chỉ chủ vườn đánh dấu xong được.",
    whereOptional: "Ở đâu (không bắt buộc)",
    pickAValidDayAndMonth:
      "Hãy chọn ngày và tháng hợp lệ cho công việc hằng năm này.",
    enterHowOftenThisJobComes:
      "Hãy nhập bao lâu việc này lặp lại, từ 1 đến 365 ngày.",
    addThisJob: "Thêm công việc này",
    stop: "Dừng {title}",
    stopTheJob: "Dừng công việc",
    thereAreNoJobsYet:
      "Chưa có công việc nào. Hãy thêm những việc bạn làm lặp đi lặp lại, như tưới nước hoặc bón phân. Mỗi việc sẽ hiện ở “Ghi nhận công việc” vào ngày đến hạn.",
    repeatingJobs2: "Các công việc lặp lại",
    ownerOnly2: "Chỉ chủ vườn",
    nextDue2: "lần tới {nextDue} (đến hạn)",
    next: "lần tới {nextDue}",
    lastDoneBy: "Lần gần nhất {lastDoneOn}, {lastDoneBy} làm",
    lastDone2: "Lần gần nhất {lastDoneOn}",
    jobs2: "công việc",
    dayByPerson: "{day}, {person} làm",
  },
} as const;
