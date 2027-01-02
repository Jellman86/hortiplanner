export const compliance = {
  countries: {
    grownInNetherlands: "Trồng tại Hà Lan",
    grownIn: "Trồng tại {country}",
  },
  inspection: {
    overallReady: "Các mục Hortiplanner kiểm tra đều ổn",
    thingsToLookAt: {
      other: "{count} mục cần xem",
    },
    status: {
      pass: "Ổn định",
      warn: "Nên kiểm tra",
      fail: "Cần xử lý",
    },
    basis: {
      law: "Luật",
      suggestion: "Gợi ý của chúng tôi",
      goodPractice: "Thực hành tốt",
    },
    where: {
      nursery: "Thông tin vườn ươm",
      plants: "Cây",
      seedStock: "Kho hạt giống",
      lifecycles: "Sản xuất",
      purchases: "Hóa đơn nhà cung cấp",
      consignments: "Lô giao hàng",
      register: "Các lần kiểm tra",
      fallback: "Mở phần này",
    },
    deliveryKind: {
      test: "Email thử",
      inspectionReadiness: "Danh sách kiểm tra trước thanh tra",
      alertDigest: "Tóm tắt cảnh báo",
      plantHealthHold: "Cảnh báo tạm giữ kiểm dịch thực vật",
    },
    loadError:
      "Chưa kiểm tra được mức sẵn sàng cho thanh tra. Vui lòng thử lại sau một phút.",
    emailSettingsError: "Không tải được cài đặt email. Vui lòng thử lại.",
    noEmails: "Hãy nhập ít nhất một địa chỉ email của đồng nghiệp.",
    sendError:
      "Chưa gửi được danh sách kiểm tra. Hãy kiểm tra cài đặt email rồi thử lại.",
    sentNotice: "Đã gửi danh sách kiểm tra đến {recipients} ({sentAt}).",
    heading: "Sẵn sàng cho thanh tra",
    helpTopic: "Sẵn sàng cho thanh tra APHA",
    emailChecklist: "Gửi danh sách này qua email",
    composerHeading: "Gửi danh sách trước thanh tra",
    composerHelpTopic: "Gửi danh sách kiểm tra trước thanh tra",
    checkingMail: "Đang kiểm tra cài đặt email…",
    mailDisabled:
      "Máy chủ này đã tắt gửi email, nên không gửi được danh sách kiểm tra từ đây.",
    mailNotConfigured:
      "Chưa thiết lập email gửi đi. Hãy cấu hình máy chủ SMTP trước để Hortiplanner gửi được email cho đồng nghiệp.",
    setUpEmail: "Thiết lập email trong Cài đặt",
    recipientName: "Tên người nhận (tùy chọn)",
    emailAddresses: "Địa chỉ email",
    emailAddressesPlaceholder: "dongnghiep@example.com",
    teamEmailsAria: "Địa chỉ email của nhóm",
    personalNote: "Lời nhắn (tùy chọn)",
    personalNotePlaceholder: "Vui lòng xử lý các mục này trước khi APHA đến.",
    includeOptional:
      "Gồm cả các mục dọn dẹp tùy chọn (thiếu PDF hóa đơn và số dư gói hạt)",
    previewSummary: "Xem trước nội dung gửi",
    sendButton: "Gửi danh sách kiểm tra",
    startHealthCheck: "Kiểm tra sức khỏe cây trồng",
  },
  whereWeStand: {
    title: "Tình hình hiện tại",
    loadError:
      "Hiện chưa kiểm tra được tình hình. Vui lòng thử lại sau ít phút.",
    refresh: "Làm mới",
    scopeNote: "Các mục kiểm tra này dành cho vườn ươm ở Anh và xứ Wales.",
    loading: "Đang kiểm tra sổ ghi chép…",
    savedForYear: "Đã lưu cho năm nay.",
    declSaveError: "Hiện chưa lưu được. Vui lòng thử lại.",
    authorised: "Được ủy quyền",
    nothingConfirmedYet: "Chưa xác nhận gì",
    checkingMail: "Đang kiểm tra cài đặt email…",
    sending: "Đang gửi…",
    previewNeedsDoingLabel: "Cần làm:",
    blockedMailDisabled: "Email đã tắt trên máy chủ này.",
    blockedMailUnconfigured:
      "Hãy thiết lập email gửi đi trong Cài đặt trước khi gửi.",
    blockedInvalidEmail: "Hãy sửa địa chỉ email ở trên trước khi gửi.",
    blockedNoEmail: "Hãy nhập ít nhất một địa chỉ email ở trên.",
    heroClear:
      "Hôm nay không có nghĩa vụ pháp lý nào mà chúng tôi theo dõi cần thực hiện. Lần kiểm tra gần nhất: {time}.",
    heroActionSub:
      "Kiểm tra lần cuối: {time}. Đây là nghĩa vụ theo luật dựa trên sổ ghi chép của vườn ươm. Các nhắc nhở thực hành tốt nằm riêng bên dưới.",
    heroClearSub:
      'Chỉ gồm những gì Hortiplanner thấy trong sổ ghi chép, không phải tư vấn pháp lý. Xem "Những gì không kiểm tra" bên dưới.',
    whyButton: "Vì sao?",
    readOfficialRule: "Đọc quy định chính thức",
    comingUp: "Sắp tới",
    nurseryDetails: "Thông tin vườn ươm",
    openJobs: "Mở Công việc",
    goodPractice: "Thực hành tốt",
    nothingToLookAt: "Không có gì cần xem",
    toLookAtCount: "{count} mục cần xem",
    goodPracticeIntro:
      "Đây là các kiểm tra hữu ích và việc dọn dẹp, không bao giờ tính vào nghĩa vụ theo luật ở trên.",
    goodPracticeClear: "Mọi kiểm tra thực hành tốt đều đã cập nhật.",
    whatYouToldUs: "Những gì bạn đã cho biết",
    theNursery: "vườn ươm",
    regMissing: "Bạn chưa ghi số đăng ký APHA.",
    authYesUntil:
      "Bạn cho biết APHA đã ủy quyền cấp hộ chiếu thực vật Vương quốc Anh đến {day}.",
    authYesBare:
      "Bạn cho biết APHA đã ủy quyền cấp hộ chiếu thực vật Vương quốc Anh.",
    authNotConfirmed:
      "Bạn chưa xác nhận việc APHA ủy quyền cấp hộ chiếu thực vật Vương quốc Anh.",
    updateInNurseryDetails: "Cập nhật trong Thông tin vườn ươm",
    confirmedBadge: "Đã xác nhận",
    needsConfirmingBadge: "Cần xác nhận",
    declConfirmedPlain: "Bạn đã xác nhận mục này vào {day}.",
    declConfirmedBy: "Mục này đã được xác nhận vào {day} ({by}).",
    declConfirmedNote: "Bạn đã xác nhận mục này vào {day}: {note}",
    declConfirmedByNote: "Mục này đã được xác nhận vào {day} ({by}): {note}",
    declNoteAria: "Ghi chú cho {title}",
    declNotePlaceholder: "Ghi chú tùy chọn (vd. tên người liên hệ)",
    confirmAgain: "Xác nhận lại",
    confirmForYear: "Xác nhận cho năm nay",
    pastGaps: "Thiếu sót trước đây",
    pastGapsIntro:
      "Lô giao hàng đã đi mà không có hộ chiếu thực vật được lưu ở đây vĩnh viễn, cùng những gì bạn đã xử lý.",
    pastGapHeading: "Lô giao hàng {number} đến {sentTo} (gửi {sentOn})",
    pastGapActionPlain: "Đã ghi nhận xử lý ngày {date}: {note}",
    pastGapActionBy: "{by} ghi nhận xử lý ngày {date}: {note}",
    whatWeDontCheck: "Những gì không kiểm tra",
    whatWeDontCheckSummary:
      "Scotland, Bắc Ireland, chứng chỉ thuốc trừ sâu, chất thải…",
    whatWeDontCheckBody:
      "Hortiplanner kiểm tra sổ sách sức khỏe thực vật và hóa đơn cho Anh và xứ Wales (quy định APHA, Defra và VAT của Vương quốc Anh). Phần mềm không bao gồm Scotland (SASA), Bắc Ireland (DAERA), xuất khẩu cây, nhập khẩu trực tiếp ngoài số giấy chứng nhận kiểm dịch thực vật, đăng ký người dùng thuốc bảo vệ thực vật chuyên nghiệp, chứng chỉ phun thuốc, lưu trữ hóa chất, phiếu chuyển giao chất thải, giấy phép lấy nước, bảo hiểm trách nhiệm chủ lao động, lệnh cấm cây xâm lấn, hay khai VAT hoặc Making Tax Digital. Nội dung trong Hortiplanner không phải là tư vấn pháp lý.",
    externalRules: {
      scotland: "Sức khỏe thực vật Scotland (SASA)",
      northernIreland: "Sức khỏe thực vật Bắc Ireland (DAERA)",
      pesticideUser:
        "Đăng ký người dùng thuốc bảo vệ thực vật chuyên nghiệp (GOV.UK)",
      waste: "Quản lý chất thải kinh doanh và phiếu chuyển giao (GOV.UK)",
      water: "Giấy phép lấy nước (GOV.UK)",
      insurance: "Bảo hiểm trách nhiệm chủ lao động (GOV.UK)",
      invasive: "Cây xâm lấn không được bán (GOV.UK)",
      alignment:
        "Hài hòa quy định sức khỏe thực vật UK/EU dự kiến ngày 1/3/2028 (GOV.UK)",
    },
    inspectorButton: "Có thanh tra viên đến",
    worryingButton: "Tôi thấy điều đáng lo",
    inspectorSectionAria: "Công cụ cho buổi thanh tra APHA",
    inspectorIntro:
      "Mở bất kỳ ghi chép nào thanh tra viên muốn xem, hoặc in kế hoạch xử lý khi nghi có sâu bệnh.",
    traceBatch: "Truy xuất lô cây",
    plantHealthRegister: "Sổ kiểm dịch thực vật",
    treatmentsList: "Danh sách xử lý",
    printPestPlan: "In kế hoạch khi nghi có sâu bệnh",
    pestPlanHeading: "Kế hoạch khi nghi có sâu bệnh",
    pestPlanNurseryLabel: "Vườn ươm:",
    pestPlanRegLabel: "Đăng ký APHA:",
    notRecorded: "Chưa ghi nhận",
    pestPlanStep1Lead: "Ngừng di chuyển và bán các cây này.",
    pestPlanStep1Body:
      "Đặt khay vào diện tạm giữ kiểm dịch trong Hortiplanner ngay. Cách ly khay này và các khay liên quan.",
    pestPlanStep2: "Không phun hay tiêu hủy khi chưa có hướng dẫn của APHA.",
    pestPlanStep3Lead: "Báo ngay cho APHA",
    pestPlanStep4Lead: "Kiểm tra cây liên quan đang ở đâu và ai đã nhận",
    worryingSectionAria: "Nghi có sâu bệnh",
    activeHoldsHeading: "Tạm giữ kiểm dịch đang áp dụng",
    openHoldSteps: "Mở các bước tạm giữ",
    aphaGuidance: "Hướng dẫn báo cáo của APHA",
    theLaw: "Luật",
    ourSuggestion: "Gợi ý của chúng tôi",
    theseEmailAddressesDoNotLook:
      "Các địa chỉ email này có vẻ không đúng: {invalid}.",
    eGSam: "vd. Sam",
    quickPick: "Chọn nhanh:",
    hi: "Chào {recipientName},",
    hello: "Xin chào,",
    note: "Ghi chú: {note}",
    legalChecks: {
      other: "{count} mục kiểm tra theo luật.",
    },
    n1ThingNeedsDoingToday: "Hôm nay có 1 việc cần làm",
    thingsNeedDoingToday: "Hôm nay có {count} việc cần làm",
    youToldUsHasAphaRegistration:
      "Bạn cho biết {nurseryName} có số đăng ký APHA {registrationNumber}.",
    records: {
      other: "{count} ghi chép",
    },
    onOrViaTheDefraPlant:
      "{reportToAphaStraight}: {n03001000313} hoặc qua Defra Plant Health Portal.",
    recordWhoContactedAphaAndAny:
      "Ghi lại ai đã liên hệ APHA và số tham chiếu trên màn hình Sức khỏe cây của khay.",
    usingTraceABatchAndThe:
      "{checkWhereRelatedPla} bằng Truy xuất lô cây và thẻ tạm giữ.",
    ifYouSuspectANotifiableOr:
      "Nếu nghi có sâu bệnh phải khai báo hoặc kiểm dịch (loại nghiêm trọng mà luật buộc phải báo), hãy cách ly cây.",
    doNotMoveSellOrTreat:
      "Không di chuyển, bán hay phun thuốc, bón phân cho cây khi chưa có hướng dẫn của APHA.",
    contactAphaOn: "Gọi APHA: {n03001000313}.",
  },
  register: {
    helpTopic: "sổ kiểm dịch thực vật",
    helpText:
      "Đây là sổ kiểm dịch thực vật của vườn ươm cho các buổi thanh tra APHA ở Anh và xứ Wales. Sổ gom các hộ chiếu đã cấp, đã nhận và các lần kiểm tra đã ghi, lưu ít nhất ba năm.",
    printShort: "In",
    printWideSuffix: "sổ kiểm dịch",
    loadError: "Hiện không lấy được sổ. Vui lòng thử lại sau một phút.",
    dateOrderError: "Ngày đầu không được sau ngày cuối.",
    loading: "Đang tải sổ kiểm dịch thực vật…",
    activeGrowthConfirmed: "{rule} Đã xác nhận cây đang sinh trưởng.",
    operatorAria: "Đăng ký nhà sản xuất",
    operatorKicker: "Đơn vị chuyên nghiệp (APHA)",
    operatorHelpTopic: "Đăng ký đơn vị với APHA",
    regNumberNotRecorded: "Chưa ghi số đăng ký",
    status: {
      regMissing: "Thiếu số đăng ký",
      authUnconfirmed: "Chưa xác nhận ủy quyền",
      renewalNotRecorded: "Chưa ghi ngày gia hạn",
      renewalOverdue: "Quá hạn gia hạn ủy quyền",
      renewalDueSoon: "Sắp đến hạn gia hạn",
      authorised: "Đã ghi ủy quyền",
    },
    presets: {
      threeYears: "3 năm qua",
      thisYear: "Năm nay",
      ninetyDays: "90 ngày qua",
    },
    operatorSentences: {
      theNursery: "Vườn ươm",
      registered:
        "Bạn cho biết {who} đã đăng ký là đơn vị chuyên nghiệp về sức khỏe thực vật với số {number}.",
      regMissing:
        "Chưa ghi số đăng ký sức khỏe thực vật của {who}. Vui lòng thêm trong Cài đặt, Thông tin vườn ươm.",
      authUnconfirmed:
        "Bạn chưa xác nhận việc APHA ủy quyền cấp hộ chiếu thực vật Vương quốc Anh. Hãy xác nhận trong Cài đặt, Thông tin vườn ươm khi APHA đã ủy quyền.",
      renewsOn:
        "Bạn cho biết ủy quyền cấp hộ chiếu thực vật gia hạn vào {day}.",
      renewalMissing:
        "Chưa ghi ngày gia hạn ủy quyền cấp hộ chiếu thực vật. Vui lòng thêm trong Cài đặt, Thông tin vườn ươm.",
    },
    examinationKind: {
      passport: "Trước khi cấp hộ chiếu",
      holdPlaced: "Tạm giữ kiểm dịch thực vật",
      holdCleared: "Đã gỡ tạm giữ kiểm dịch",
      holdMistake: "Ghi nhầm tạm giữ",
      aphaReported: "Đã báo APHA",
      healthCheck: "Kiểm tra sức khỏe cây",
    },
    spanSentence:
      "Hiển thị những gì đã cấp, nhận và kiểm tra từ {from} đến {to}. Hộ chiếu đã cấp và đã nhận phải lưu ba năm, cũng là khoảng thời gian hiển thị nếu bạn không đổi ngày.",
    receivedStatus: {
      Held: "Đã lưu hồ sơ",
      UsedUp: "Đã dùng hết",
      NoLongerValid: "Không còn hiệu lực",
    },
    counts: {
      passports: {
        zero: "không có hộ chiếu",
        other: "{count} hộ chiếu",
      },
      passportsInDates: {
        zero: "không có hộ chiếu trong thời gian này",
        other: "{count} hộ chiếu trong thời gian này",
      },
      examinations: {
        zero: "không có lần kiểm tra",
        other: "{count} lần kiểm tra",
      },
      examinationsInDates: {
        zero: "không có lần kiểm tra trong thời gian này",
        other: "{count} lần kiểm tra trong thời gian này",
      },
      certificates: {
        zero: "không có giấy chứng nhận",
        other: "{count} giấy chứng nhận",
      },
    },
    quickDateRangesAria: "Chọn nhanh khoảng ngày",
    traceBatch: "Truy xuất lô cây",
    treatmentsList: "Danh sách xử lý",
    hideDates: "Ẩn ngày",
    chooseOtherDates: "Chọn ngày khác",
    from: "Từ",
    to: "Đến",
    showDates: "Hiện các ngày này",
    summaryAria: "Tóm tắt sổ",
    passportsIssued: "Hộ chiếu đã cấp",
    passportsReceived: "Hộ chiếu đã nhận",
    examinations: "Các lần kiểm tra",
    issuedHelpTopic: "hộ chiếu thực vật đã cấp",
    receivedHelpTopic: "hộ chiếu thực vật đã nhận",
    downloadCsv: "Tải xuống dạng bảng tính (CSV)",
    noIssuedTitle: "Không cấp hộ chiếu nào trong thời gian này.",
    noIssuedBody: "Hộ chiếu bạn cấp cho khay hoặc lô giao hàng sẽ hiện ở đây.",
    openConsignments: "Mở lô giao hàng",
    issuedCardHead: "{qty} đến {to}",
    notUsedBadge: "Không dùng",
    markedNotUsedPlain: "Đánh dấu không dùng ngày {day}: {reason}",
    markedNotUsedBy: "{by} đánh dấu không dùng ngày {day}: {reason}",
    notUsedShort: "Không dùng ({day}): {reason}",
    sentDay: "Đã gửi {day}",
    consignmentPackage: "Lô giao hàng {consignment}, kiện {pack}",
    examinedBy: "{by} kiểm tra {at}: {findings}",
    boughtFromPlain: "Mua từ {supplier}",
    boughtFromWithCodes: "Mua từ {supplier}, hộ chiếu {codes}",
    passportCodes: "Hộ chiếu {codes}",
    traceBatchCode: "Truy xuất lô cây {code}",
    inSeedStore: "Trong Kho hạt giống",
    seedStore: "Kho hạt giống",
    noReceivedTitle: "Không nhận hộ chiếu nào trong thời gian này.",
    noReceivedBody:
      "Hãy ghi hộ chiếu thực vật của nhà cung cấp vào khay hoặc Kho hạt giống khi nhận cây mua về hoặc hạt giống thuộc diện quản lý.",
    receivedCardHead: "Từ {supplier}",
    receivedStatusBy: "{status}. {by} ghi nhận.",
    recordedBy: "{by} ghi nhận",
    registrationNumber: "Đăng ký {number}",
    phytoHeading: "Giấy chứng nhận kiểm dịch thực vật (nhập khẩu trực tiếp)",
    phytoNote:
      "Giấy chứng nhận kiểm dịch thực vật của hàng nhập khẩu trực tiếp, lưu cùng hộ chiếu đã nhận cho thanh tra APHA. Đây là giấy chứng nhận, không phải hộ chiếu thực vật Vương quốc Anh.",
    phytoCardHead: "Giấy chứng nhận kiểm dịch thực vật {number}",
    phytoFromOrigin: "Từ {supplier} · Xuất xứ {origin}",
    phytoOrigin: "Xuất xứ {origin}",
    holdsLabel: "Tạm giữ kiểm dịch thực vật",
    holdsHelpTopic: "tạm giữ kiểm dịch thực vật",
    noExamsTitle: "Không ghi lần kiểm tra nào trong thời gian này.",
    noExamsBody:
      "Bạn có thể kiểm tra cả giàn hoặc khu trồng cùng lúc, hoặc ghi lần kiểm tra trên trang của từng khay.",
    examCardHeadTray: "{at}, khay {code}",
    by: "Bởi {examinedBy}",
    batchesInTheTray: "{kind}. Lô cây trong khay: {batchCodes}.",
  },
  treatments: {
    title: "Danh sách xử lý",
    helpTopic: "ghi chép thuốc bảo vệ thực vật",
    helpText:
      "Tại Vương quốc Anh, hồ sơ thuốc bảo vệ thực vật phải được giữ ít nhất ba năm (Quy định 1107/2009, Điều 67). Cây trong mỗi khay đã xử lý được ghi tự động. Hortiplanner không kiểm tra giấy phép của thuốc, chứng chỉ phun thuốc hay việc bảo quản hóa chất.",
    loadError: "Không tải được các lần xử lý. Vui lòng thử lại sau ít phút.",
    print: "In",
    loading: "Đang tải các lần xử lý…",
    showing: {
      zero: "Không có lần xử lý nào.",
      other: "{count} lần xử lý.",
    },
    empty: "Không ghi lần xử lý nào trong thời gian này.",
    noCropRecorded: "Chưa ghi cây trồng",
    dose: "Liều: {dose}",
    area: "Diện tích: {area}",
    mapp: "MAPP: {mapp}",
    inspectorInstruction: "Hướng dẫn của thanh tra viên: {summary}",
    columns: {
      dateAndTime: "Ngày và giờ",
      tray: "Khay",
      crop: "Cây trồng",
      product: "Chế phẩm / Phân thuốc",
      mappNumber: "Số MAPP",
      dose: "Liều lượng",
      areaTreated: "Diện tích đã xử lý",
      recordedBy: "Người ghi",
      inspectorInstruction: "Hướng dẫn của thanh tra viên",
    },
    hideTheDates: "Ẩn ngày",
    from: "Từ",
    to: "Đến",
  },
  consignments: {
    title: "Lô giao hàng",
    helpTopic: "lô giao hàng",
    helpText:
      "Lô giao hàng là nhóm cây đi cùng nhau, đóng trong một hoặc nhiều kiện. Kiện gửi cho doanh nghiệp, hoặc theo đơn đặt qua mạng, điện thoại hay thư, có một hộ chiếu thực vật cho mọi thứ bên trong.",
    sendPlants: "Gửi cây",
    loadError: "Không tải được lô giao hàng. Vui lòng thử lại sau ít phút.",
    loading: "Đang tải lô giao hàng…",
    crumbDetail: "Lô giao hàng {number}",
    crumbNew: "Lô giao hàng mới",
    kinds: {
      TradeSale: {
        label: "Cho doanh nghiệp",
        why: "Cây chuyển đến doanh nghiệp khác cần hộ chiếu thực vật Vương quốc Anh.",
      },
      DistanceSale: {
        label: "Đặt qua mạng, điện thoại hoặc thư",
        why: "Cây bán qua mạng, điện thoại hoặc thư cần hộ chiếu thực vật Vương quốc Anh, kể cả khi bạn tự giao đến nhà người làm vườn.",
      },
      InPerson: {
        label: "Trao tận tay người làm vườn tại nhà",
        why: "Cây bán tận tay cho người làm vườn tại nhà không cần hộ chiếu. Đơn vị cảnh quan, thợ làm vườn, cửa hàng, chính quyền địa phương hay tổ chức từ thiện được tính là doanh nghiệp, dù họ tự đến lấy.",
      },
      OwnSite: {
        label: "Đến khu khác của chúng ta",
        why: "Chuyển cây giữa các khu của mình trong vòng 10 dặm (16 km) với cùng số đăng ký thì không cần hộ chiếu. Trên 10 dặm thì cần hộ chiếu thực vật Vương quốc Anh.",
        whyOver:
          "Cây chuyển hơn 10 dặm (16 km) giữa các khu của mình, hoặc đến đơn vị đã đăng ký khác, cần hộ chiếu thực vật Vương quốc Anh.",
        whyWithin:
          "Chuyển cây giữa các khu của mình trong vòng 10 dặm (16 km) với cùng số đăng ký thì không cần hộ chiếu.",
        whyChoose:
          "Chọn xem các khu cách nhau trong vòng 10 dặm (16 km) với cùng số đăng ký, hay xa hơn.",
      },
    },
    problems: {
      invoiceCancelled:
        "Hóa đơn đó đã bị hủy, nên các cây này không dùng nó để lập hộ chiếu được nữa.",
      idInUse:
        "Biểu mẫu này đã dùng để ghi việc khác. Vui lòng bắt đầu biểu mẫu mới.",
      tooMany:
        "Một trong các khay không còn đủ số cây đó. Vui lòng kiểm tra số lượng.",
      plantHealthHold:
        "Có khay trong lô giao hàng này đang bị tạm giữ kiểm dịch. Hãy cách ly và liên hệ APHA trước khi di chuyển hoặc bán.",
      authorisationUnconfirmed:
        "Hãy xác nhận ủy quyền sức khỏe thực vật của bạn còn hiệu lực hôm nay trước khi cấp hộ chiếu này.",
      missingReceivedPassportUnconfirmed:
        "Chưa ghi hộ chiếu của nhà cung cấp cho các cây này. Hãy đánh dấu để xác nhận trước khi cấp.",
      noActivePassport:
        "Kiện này không còn hộ chiếu đang dùng nào để đánh dấu là không dùng.",
      notExamined: "Hãy kiểm tra cây trong kiện này trước rồi đánh dấu.",
      sentInPast:
        "Hộ chiếu thực vật phải đi cùng cây, nên không lập được sau ngày cây rời đi. Hãy hỏi thanh tra viên sức khỏe thực vật cách xử lý, hoặc sửa ngày gửi nếu ghi sai.",
      notLate:
        "Ghi chú bổ sung chỉ dành cho lô đã giao trước đây mà không có hộ chiếu thực vật.",
      notSent:
        "Các cây này đã được đánh dấu là chưa từng gửi, nên không sửa được lô giao hàng này hay cấp hộ chiếu.",
      alreadyNotSent: "Lô giao hàng này đã được đánh dấu là chưa từng gửi.",
      issued:
        "Lô giao hàng này đã từng có hộ chiếu nên không bỏ được. Lô này phải được giữ trong hồ sơ của bạn.",
      dateWithPassport:
        "Số cây này đã có hộ chiếu, nên hãy chọn một ngày từ ngày cấp hộ chiếu đến hôm nay.",
      alreadySent:
        "Ngày gửi số cây này đã qua, nên không thể đánh dấu hộ chiếu là không dùng. Nếu cây chưa từng đi, hãy mở lô giao hàng và nhấn “Số cây này chưa từng đi”.",
      reasonNeeded:
        "Hãy ghi lý do cây không đi. Hộ chiếu được giữ lại kèm lý do đó.",
      previewChanged:
        "Thông tin hộ chiếu đã thay đổi. Hãy xem trước lại rồi mới cấp.",
      cannotIssue:
        "Một khay trong kiện này chưa thể có hộ chiếu. Hãy mở hộ chiếu thực vật của khay để xem còn thiếu gì, ví dụ số đăng ký của vườn ươm.",
      badRequest:
        "Hãy cho biết cây gửi cho ai và xếp ít nhất một khay vào mỗi kiện.",
      generic: "Chưa ghi nhận được. Vui lòng thử lại.",
    },
    recipientMismatchOne:
      "Hóa đơn {invoices} xuất cho {customers} chứ không phải {recipient}. Hãy kiểm tra người nhận nếu đây không phải giao cho bên thứ ba.",
    recipientMismatchMany:
      "Các hóa đơn {invoices} xuất cho {customers} chứ không phải {recipient}. Hãy kiểm tra người nhận nếu đây không phải giao cho bên thứ ba.",
    chosenRecipientFallback: "người nhận đã chọn",
    multipleCustomersWarning:
      "Các dòng hóa đơn này thuộc nhiều khách hàng ({customers}). Hãy kiểm tra trước khi ghi nhận nếu không nên đi chung một lô.",
    latePassportNotice:
      "Các cây này đã đi ngày {date}. Hộ chiếu thực vật phải đi cùng cây nên giờ không lập được nữa. Hãy hỏi thanh tra viên sức khỏe thực vật cách xử lý.",
    blocked: {
      ownSiteDistance:
        "Trước hết hãy chọn các khu cách nhau trong hay trên 10 dặm (16 km).",
      homeGardener:
        'Hãy đánh dấu ô ở trên để xác nhận khách hàng có mã số VAT này mua cho vườn nhà, hoặc chọn "Cho doanh nghiệp".',
      recipient: "Trước hết hãy chọn khách hàng hoặc nhập người nhận cây.",
      overdrawn: "Trước hết hãy giảm các số lượng lớn hơn số cây trong khay.",
      packages: "Trước hết hãy chọn khay và ít nhất 1 cây cho mỗi kiện.",
    },
    notFound: "Không tìm thấy lô giao hàng đó.",
    detailLoadError: "Không tải được lô giao hàng đó. Vui lòng thử lại.",
    previewLoadError:
      "Không tải được bản xem trước hộ chiếu. Vui lòng thử lại.",
    sentOnSaveError: "Không đổi được ngày gửi. Vui lòng thử lại.",
    notSentSaveError: "Hiện chưa lưu được. Vui lòng thử lại sau ít phút.",
    lateActionRequired:
      "Vui lòng ghi lại đã xử lý thế nào với hộ chiếu còn thiếu này.",
    lateActionSaveError: "Chưa lưu được ghi chú. Vui lòng thử lại.",
    confirmRemove: "Bỏ lô giao hàng {number}? Chỉ làm vậy nếu đã ghi nhầm.",
    trayWords: "{code} · {plant} · có {qty}",
    trayWordsWithPlace: "{code} · {plant} · có {qty} · {place}",
    packagesCount: {
      other: "{count} kiện",
    },
    passportsToIssueCount: {
      other: "{count} hộ chiếu cần cấp",
    },
    backToConsignments: "Quay lại lô giao hàng",
    detailSummary: "{kind}: {sentTo}, {day}",
    neverSentAria: "Cây chưa từng đi",
    neverSentHeading: "Các cây này chưa rời vườn ươm",
    lateNoteAria: "Đã ghi chú về hộ chiếu trễ",
    lateNoteHeading: "Ghi chú về hộ chiếu trễ cho {day}",
    pastGapAria: "Thiếu hộ chiếu thực vật",
    pastGapRecordedOn: "Thiếu sót trước đây ghi ngày {day}",
    recordedByAt: "{by} ghi nhận, {at}.",
    recordedByOnly: "{by} ghi nhận.",
    recordedAtOnly: "Ghi nhận {at}.",
    hideDateChange: "Ẩn phần đổi ngày",
    correctDateSent: "Sửa ngày gửi",
    changeDateSent: "Đổi ngày gửi",
    updateWhatWasDone: "Cập nhật việc đã làm",
    recordWhatWasDone: "Ghi việc đã làm",
    correctDateSentHint:
      "Hãy chọn ngày cây thật sự đi. Ngày cũ vẫn được giữ trong hồ sơ của bạn.",
    dateWithPassportHint:
      "Hộ chiếu được cấp ngày {day}, nên hãy chọn một ngày từ hôm đó đến hôm nay. Ngày cũ vẫn được giữ trong hồ sơ của bạn.",
    dateReasonLabel: "Vì sao bạn đổi? (không bắt buộc)",
    dateReasonPlaceholder: "Bên vận chuyển đến trễ một ngày",
    dateChangesHeading: "Các lần đổi ngày gửi",
    dateChanged: "{by} đã đổi từ {before} sang {after}, {at}.",
    changeReason: "Lý do: {reason}",
    saveDateSent: "Lưu ngày gửi",
    actionDateLabel: "Ngày xử lý",
    whatWasDoneLabel: "Đã làm gì?",
    whatWasDonePlaceholder:
      "Đã nói chuyện với thanh tra viên APHA, kiểm tra truy xuất lô cây và báo khách hàng.",
    saveWhatWasDone: "Lưu việc đã làm",
    packageHeading: "Kiện {number}",
    lineDetailPlain: "lô cây {code}, từ {tray}",
    lineDetailInvoice: "lô cây {code}, từ {tray}, bán trên hóa đơn {invoice}",
    lineDetailInvoiceCustomer:
      "lô cây {code}, từ {tray}, bán trên hóa đơn {invoice} ({customer})",
    propagatingWarningDetail:
      "Vật liệu nhân giống cây cảnh (gồm hạt, cây con bầu, cành giâm và cây non) và một số vật liệu nhân giống cây ăn quả, rau phải đi kèm thêm một chứng từ riêng của nhà cung cấp. Hộ chiếu thực vật không thay thế được.",
    passportCaption: "Hộ chiếu của kiện {number}",
    passportPreviewCaption: "Xem trước hộ chiếu của kiện {number}",
    issuedOn: "Đã cấp {day}",
    printPassport: "In hộ chiếu",
    markNotUsed: "Đánh dấu không dùng",
    voidReasonLabel: "Vì sao không dùng hộ chiếu này?",
    voidReasonPlaceholder: "Chọn nhầm khách hàng trước khi gửi",
    voidDateLabel: "Ngày",
    voidKeepNote:
      "Hộ chiếu vẫn nằm trong sổ với dấu Không dùng, và các cây này có thể được cấp hộ chiếu mới.",
    saveAsNotUsed: "Lưu là không dùng",
    voidReasonRequired: "Hãy nhập lý do không dùng hộ chiếu này trước khi lưu.",
    activeGrowthCheck:
      "Các cây này đã sinh trưởng liên tục ở đây ít nhất hai tuần trong nhà có mái che, hoặc bốn tuần ngoài trời. Nếu không chắc, hãy để trống và hộ chiếu sẽ ghi nước xuất xứ của cây.",
    loadingPreview: "Đang tải bản xem trước hộ chiếu…",
    refreshPreview: "Làm mới bản xem trước",
    previewPassport: "Xem trước hộ chiếu",
    confirmMissingReceivedPassport:
      "Tôi hiểu rằng chưa ghi hộ chiếu của nhà cung cấp và vẫn muốn cấp hộ chiếu này.",
    confirmAuthorisation:
      "Tôi xác nhận giấy phép kiểm dịch thực vật của chúng tôi hôm nay còn hiệu lực.",
    confirmExamined:
      "Tôi vừa kiểm tra cây trong kiện này và cây đủ điều kiện vận chuyển",
    findingsLabel: "Điều nhận thấy (không bắt buộc)",
    findingsPlaceholder: "Không thấy sâu bệnh",
    checkPreviewFirst:
      "Hãy kiểm tra bản xem trước đã. Hộ chiếu đã cấp thì không thể thay đổi.",
    issueBlockedPreview:
      "Hãy khắc phục các vấn đề của hộ chiếu ở trên rồi làm mới bản xem trước.",
    issueBlockedAuth:
      "Đánh dấu vào ô ở trên để xác nhận giấy phép kiểm dịch thực vật còn hiệu lực.",
    issueBlockedMissingReceived:
      "Đánh dấu vào ô ở trên để xác nhận cấp khi chưa nhận hộ chiếu của nhà cung cấp.",
    issueBlockedExamined:
      "Đánh dấu vào ô ở trên để xác nhận bạn đã kiểm tra cây trong kiện này.",
    issuePassportButton: "Cấp hộ chiếu",
    onePassportFootnote:
      "Mỗi kiện có một hộ chiếu: phần B ghi một lần, rồi đến tên khoa học, mã và nguồn gốc của từng lô cây. Lần kiểm tra được ghi trên từng khay cùng tên bạn.",
    plantsNeverWentButton: "Số cây này chưa từng đi",
    removeConsignment: "Bỏ lô giao hàng này",
    dateSentLabel: "Ngày gửi",
    notSentConfirmBody:
      "Đánh dấu lô giao hàng này là chưa từng gửi để không còn tính là đã gửi hoặc thiếu hộ chiếu. Hộ chiếu được đánh dấu không dùng vẫn nằm trong sổ kiểm dịch thực vật.",
    notSentWithPassportBody:
      "Lô giao hàng này sẽ không còn tính là đã gửi. Hộ chiếu của lô sẽ được đánh dấu không dùng, kèm ngày hôm nay và lý do bạn ghi, và vẫn nằm trong sổ kiểm dịch thực vật.",
    notSentReasonLabel: "Vì sao cây không đi? (không bắt buộc)",
    notSentReasonNeededLabel: "Vì sao cây không đi?",
    notSentReasonPlaceholder: "Khách hủy đơn trước khi gửi",
    confirmPlantsNeverWent: "Xác nhận cây chưa từng đi",
    propagatingWarningNew:
      "Nếu đây là vật liệu nhân giống cây cảnh (gồm hạt giống, cây con trong khay ô, cành giâm hoặc cây non) hoặc một số vật liệu nhân giống cây ăn quả hay rau, hãy chuẩn bị riêng một giấy tờ của nhà cung cấp đi kèm cây. Hộ chiếu không thay thế được giấy tờ đó.",
    howAreTheyGoing: "Cây được chuyển đi thế nào?",
    withinTenMiles: "Trong vòng 10 dặm (16 km, cùng đăng ký)",
    overTenMiles: "Hơn 10 dặm (16 km, hoặc khác đăng ký)",
    passportNeededLead: "Cần có hộ chiếu.",
    noPassportNeededLead: "Không cần hộ chiếu.",
    customersLoadError:
      "Không tải được danh sách khách hàng. Bạn vẫn có thể nhập nơi nhận cây, hoặc thử lại.",
    goingTo: "Giao cho",
    notOnCustomerList: "Người không có trong danh sách khách hàng",
    recipientNameLabel: "Tên",
    recipientNamePlaceholder: "Cây được gửi cho ai",
    vatCustomerNotice:
      "{name} có mã số VAT ({vat}) nên có vẻ là doanh nghiệp. Cây bán cho doanh nghiệp cần hộ chiếu thực vật Vương quốc Anh, kể cả khi đến lấy trực tiếp.",
    confirmHomeGardener:
      "Tôi xác nhận số cây này dành cho vườn riêng của cá nhân, không phải cho doanh nghiệp, người làm cảnh quan, cửa hàng, chính quyền địa phương hay tổ chức từ thiện.",
    goingOn: "Ngày đi",
    notesOptional: "Ghi chú (tùy chọn)",
    notesPlaceholder: "Đơn vị vận chuyển, số đơn hàng…",
    bothStockAndInvoicedFailed:
      "Không tải được các khay và cây đã lập hóa đơn nên bạn chưa thể chọn cây để gửi. Hãy thử lại.",
    stockLoadFailed:
      "Không tải được các khay nên bạn chưa thể chọn cây để gửi. Hãy thử lại.",
    invoicedLoadFailed:
      "Không tải được cây đã lập hóa đơn. Hãy thử lại nếu bạn cần.",
    doesntTakeOffTray:
      "Cây có thể lấy từ khay, hoặc từ hóa đơn bán hàng nếu đã lập hóa đơn. Ghi lô giao hàng không trừ cây khỏi khay. Để trừ cây, hãy nhấn “Đã bán” trên khay, hoặc chọn khay trong hóa đơn bán hàng.",
    noCountedTrays: "Không có khay nào đã đếm để gửi cây.",
    trayLabel: "Khay",
    chooseOption: "Chọn…",
    inTraysGroup: "Trong khay",
    alreadyInvoicedGroup: "Đã lập hóa đơn",
    plantsLabel: "Số cây",
    removeTray: "Bỏ khay này",
    overdrawnError: "Khay đó có {holds}, ít hơn tổng số cần cho các kiện.",
    addAnotherTray: "Thêm khay khác",
    removePackage: "Bỏ kiện này",
    addAnotherPackage: "Thêm kiện khác",
    recordConsignment: "Ghi lô giao hàng",
    searchLabel: "Tìm lô giao hàng",
    searchPlaceholder: "Khách hàng hoặc số",
    pastGapsHeading: "Thiếu sót trước đây",
    pastGapsIntro:
      "Các lô giao hàng đã đi mà không có hộ chiếu thực vật và đã ghi cách xử lý. Chúng nằm trong lịch sử và không bao giờ bị xóa.",
    actionRecordedOn: "đã ghi cách xử lý ngày {day}",
    notSentHeading: "Cây chưa từng đi",
    notSentIntro:
      "Các lô giao hàng bị hủy trước khi gửi. Chúng không tính là đã gửi, và hộ chiếu được đánh dấu không dùng vẫn nằm trong sổ kiểm dịch thực vật.",
    plantsNeverWentTag: "cây chưa từng đi",
    emptyTitle: "Chưa có lô giao hàng nào.",
    emptyBody:
      "Hãy ghi một lô giao hàng khi gửi cây cho doanh nghiệp khác hoặc qua bưu điện để cấp UK Plant Passport.",
    recordFirstConsignment: "Ghi lô giao hàng đầu tiên",
    noSearchMatches: "Không có lô giao hàng nào khớp.",
    recordedOnByThisConsignmentNo:
      "{notSentBy} ghi ngày {notSentAt}: {notSentReason} Lô giao hàng này không còn tính là đã gửi hoặc thiếu hộ chiếu.",
    recordedOnByThisConsignmentNo2:
      "{notSentBy} ghi ngày {notSentAt}. Lô giao hàng này không còn tính là đã gửi hoặc thiếu hộ chiếu.",
    recordedOnThisConsignmentNoLonger:
      "Ghi ngày {notSentAt}: {notSentReason} Lô giao hàng này không còn tính là đã gửi hoặc thiếu hộ chiếu.",
    recordedOnThisConsignmentNoLonger2:
      "Ghi ngày {notSentAt}. Lô giao hàng này không còn tính là đã gửi hoặc thiếu hộ chiếu.",
    anyPassportsMarkedNotUsedStay:
      "Hộ chiếu được đánh dấu không dùng vẫn nằm trong sổ kiểm dịch thực vật.",
    recorded: "Đã ghi.",
    notUsed: "Không dùng",
    passportIssuedMarkedNotUsedOn:
      "{notUsed}: hộ chiếu cấp ngày {issuedOn}, đánh dấu không dùng ngày {voidedOn} ({voidReason}).",
    passportIssuedMarkedNotUsedOn2:
      "{notUsed}: hộ chiếu cấp ngày {issuedOn}, đánh dấu không dùng ngày {voidedOn}.",
    passportIssued: "{notUsed}: hộ chiếu cấp ngày {issuedOn} ({voidReason}).",
    passportIssued2: "{notUsed}: hộ chiếu cấp ngày {issuedOn}.",
    ukPlantPassportsCoverGreatBritain:
      "Hộ chiếu thực vật Vương quốc Anh chỉ có giá trị tại Đảo Anh.",
    sendingPlantsToNorthernIrelandNeeds:
      "Gửi cây đến Bắc Ireland cần nhãn kiểm dịch thực vật Bắc Ireland (NIPHL) hoặc giấy chứng nhận kiểm dịch thực vật. Địa chỉ hoặc ghi chú này có vẻ chứa mã bưu chính Bắc Ireland (BT).",
    sendingPlantsToNorthernIrelandNeeds2:
      "Gửi cây đến Bắc Ireland cần nhãn kiểm dịch thực vật Bắc Ireland (NIPHL) hoặc giấy chứng nhận kiểm dịch thực vật.",
    invoice: "Hóa đơn {invoiceNumber}",
    wentWithoutAPassport: "Đã đi không có hộ chiếu",
    passportsIssued: "Đã cấp hộ chiếu",
  },
  passports: {
    problems: {
      notExamined: "Hãy kiểm tra cây trước, rồi đánh dấu vào ô.",
      authorisationUnconfirmed:
        "Hãy xác nhận ủy quyền sức khỏe thực vật của bạn còn hiệu lực hôm nay trước khi cấp hộ chiếu này.",
      missingReceivedPassportUnconfirmed:
        "Chưa ghi hộ chiếu của nhà cung cấp cho số cây này. Đánh dấu vào ô ở trên để xác nhận trước khi cấp.",
      alreadyVoided: "Hộ chiếu này đã được đánh dấu không dùng.",
      tooMany:
        "Khay này không còn nhiều cây như vậy. Hãy kiểm tra lại số lượng.",
      changed:
        "Phần D đã thay đổi từ khi mở nên chưa cấp gì. Hãy kiểm tra hộ chiếu ở trên rồi cấp.",
      cannotIssue:
        "Có điều gì đó khiến chưa thể cấp hộ chiếu này. Hãy mở lại để xem là gì.",
      badRequest: "Hãy cho biết cây được gửi đến đâu, dưới 200 ký tự.",
      generic: "Không cấp được. Hãy thử lại.",
    },
    hints: {
      blocked: "Hãy bổ sung phần còn thiếu ở trên trước.",
      needIssuedTo: "cho biết cây được gửi đến đâu",
      needExamined: "đánh dấu là đã kiểm tra cây",
      needAuthorisation: "xác nhận giấy phép còn hiệu lực",
      needMissingReceived: "xác nhận muốn cấp khi chưa nhận hộ chiếu",
      toIssue: "Để cấp, hãy {steps}.",
      range: "Có thể áp dụng cho từ 1 đến {available} cây.",
    },
    issueHeading: "Hộ chiếu cấp tại đây",
    draftLoadError: "Không tải được thông tin hộ chiếu. Hãy thử lại.",
    saleFailedAfterPassport:
      "Đã cấp hộ chiếu nhưng không ghi được việc bán từ khay. Hãy ghi việc bán riêng.",
    issueNetworkError: "Không cấp được. Hãy kiểm tra kết nối rồi thử lại.",
    previewCaption: "Hộ chiếu sẽ được cấp",
    confirmActiveGrowth:
      "Tôi xác nhận số cây này đã sinh trưởng tích cực trong thời gian nêu trên. Để trống nếu muốn giữ nước ban đầu.",
    xylellaUncheckedCaution:
      "Chưa ai cho biết cây này có phải ký chủ Xylella không, nên cây được coi là ký chủ. Hãy kiểm tra trong mục Cây.",
    howManyLabel: "Áp dụng cho bao nhiêu cây",
    overMaxMessage:
      "Ở đây chỉ có {available}. Nhập số từ 1 đến {available}, hoặc đếm khay.",
    trayHas: "Khay này có {available}.",
    goingTo: "Giao cho",
    goingToPlaceholder: "Doanh nghiệp nhận cây",
    confirmExamined:
      "Tôi vừa kiểm tra số cây này và cây đủ điều kiện vận chuyển",
    previewFootnote:
      "Hãy kiểm tra bản xem trước ở trên đã. Hộ chiếu đã cấp thì không thể thay đổi, và lần kiểm tra được ghi trên khay cùng tên bạn.",
    loadBothError:
      "Không tải được thông tin hộ chiếu thực vật. Hãy thử lại sau giây lát.",
    loadDraftError:
      "Không kiểm tra được thông tin hộ chiếu mới nên chưa thể cấp. Hãy thử lại.",
    loadIssuedError: "Không tải được các hộ chiếu đã cấp. Hãy thử lại.",
    issueStartButton: "Cấp hộ chiếu",
    checkingCanIssue: "Đang kiểm tra xem có thể cấp hộ chiếu không…",
    voidReasonPlaceholder: "Sai khách hàng hoặc cây không đi",
    voidKeepNote:
      "Hộ chiếu vẫn nằm trong sổ của bạn với dấu “Không dùng” và không bao giờ bị xóa.",
    noneIssuedYet: "Chưa cấp hộ chiếu nào cho số cây này.",
    screenTitle: "Hộ chiếu thực vật",
    receivedHeading: "Nhận cùng với cây",
    receivedLoadError: "Không tải được các hộ chiếu đã nhận. Hãy thử lại.",
    prefillError:
      "Không điền sẵn được thông tin hộ chiếu. Bạn vẫn có thể chép từ nhãn.",
    savedAskedNote:
      "Đã lưu ngày bạn hỏi nhà cung cấp. Khi hộ chiếu đến, hãy ghi vào đây.",
    savedPhytoNote: "Đã lưu giấy chứng nhận kiểm dịch thực vật {number}.",
    certificate: {
      correct: "Sửa giấy chứng nhận này",
      reasonLabel: "Vì sao bạn đổi?",
      reasonPlaceholder: "Chép sai số",
      keptNote:
        "Giấy chứng nhận cũ vẫn nằm trong sổ kiểm dịch thực vật kèm lý do của bạn.",
      save: "Lưu phần sửa",
      remove: "Bỏ giấy chứng nhận này",
      removeConfirm:
        "Bỏ giấy chứng nhận này? Ở đây sẽ không còn giấy chứng nhận nào cho đến khi bạn thêm giấy khác.",
      reasonNeeded: "Hãy ghi lý do bạn đổi hoặc bỏ giấy chứng nhận này.",
      alreadyRecorded:
        "Ở đây đã có giấy chứng nhận. Để đổi, hãy truy xuất lô cây hoặc mở gói hạt giống, rồi nhấn “Sửa giấy chứng nhận này”.",
      gone: "Giấy chứng nhận này đã được bỏ rồi.",
      changesHeading: "Giấy chứng nhận đã đổi hoặc bỏ",
      replaced: "{by} đã thay giấy chứng nhận {before} bằng {after}, {at}.",
      removed: "{by} đã bỏ giấy chứng nhận {before}, {at}.",
    },
    askedValidationError: "Hãy kiểm tra ngày bạn hỏi nhà cung cấp.",
    phytoValidationError:
      "Hãy nhập số và ngày của giấy chứng nhận kiểm dịch thực vật.",
    copiedConfirmError:
      "Đánh dấu vào ô để xác nhận bạn đã chép thông tin này từ nhãn hộ chiếu thực vật của nhà cung cấp.",
    receivedSaveError: "Hãy kiểm tra ngày và các phần A, B và D.",
    statusUpdateError: "Không cập nhật được hộ chiếu đó. Hãy thử lại.",
    receivedQuestion: "Số cây này có kèm hộ chiếu thực vật không?",
    modeYes: "Có, chép từ nhãn của nhà cung cấp",
    modeAsked: "Không, tôi đã hỏi nhà cung cấp",
    modePhyto:
      "Có kèm giấy chứng nhận kiểm dịch thực vật (nhập khẩu trực tiếp)",
    dateAsked: "Ngày hỏi",
    noteOptional: "Ghi chú (không bắt buộc)",
    askedPlaceholder: "Đã gửi email hỏi nhà cung cấp về hộ chiếu",
    phytoNumberLabel: "Số giấy chứng nhận kiểm dịch thực vật",
    phytoDateLabel: "Ngày cấp giấy chứng nhận",
    copyDirectlyNote:
      "Hãy chép trực tiếp từ nhãn hộ chiếu thực vật của nhà cung cấp. Phần B và phần D không được điền sẵn từ dữ liệu của bạn.",
    suppliersLoadError:
      "Không tải được danh sách nhà cung cấp. Hãy quay lại và mở lại Hộ chiếu thực vật.",
    supplierLabel: "Nhà cung cấp",
    chooseSupplier: "Chọn…",
    dateReceived: "Ngày nhận",
    partALabel: "A: Tên khoa học",
    partBLabel: "B: Số đăng ký (từ nhãn)",
    supplierHint:
      "Thông tin nhà cung cấp đã lưu ghi {partB} (hãy kiểm tra nhãn).",
    partCLabel: "C: Mã truy xuất",
    partDLabel: "D: Nguồn gốc (từ nhãn)",
    batchHint: "Thông tin lô cây đã lưu ghi {partD} (hãy kiểm tra nhãn).",
    partELabel: "E (nếu có in)",
    copiedConfirmTick:
      "Tôi đã chép phần này từ nhãn hộ chiếu thực vật của nhà cung cấp",
    saveDateAsked: "Lưu ngày hỏi",
    saveCertificate: "Lưu giấy chứng nhận",
    savePassport: "Lưu hộ chiếu",
    copiedBlockedStatus:
      "Trước khi lưu, hãy đánh dấu vào ô ở trên để xác nhận bạn đã chép phần này từ nhãn hộ chiếu thực vật của nhà cung cấp.",
    addReceivedButton: "Thêm hộ chiếu đã nhận",
    receivedCaption: "Hộ chiếu nhận từ {supplier}",
    receivedSummaryTail: "từ {supplier}, {day}",
    plantsChangedCaution:
      "Số cây này đã được sang chậu sau đó nên hộ chiếu này không còn áp dụng. Hãy cấp hộ chiếu mới ở trên trước khi bán cho nơi cần có hộ chiếu.",
    noneReceivedYet: "Chưa ghi hộ chiếu đã nhận nào cho số cây này.",
    seedFields: {
      boughtInAria: "Hộ chiếu thực vật đã nhận",
      seedAria: "Hộ chiếu thực vật của hạt giống",
      boughtInIntro:
        "Hãy tìm UK Plant Passport trên nhãn hoặc phiếu giao hàng của cây. Cây mua về để trồng cần hộ chiếu của nhà cung cấp khi vận chuyển trong Đảo Anh.",
      seedIntro:
        "Hãy tìm UK Plant Passport trên gói hạt giống hoặc giấy tờ của nhà cung cấp. Hạt giống thuộc diện quản lý (như cà chua, ớt chuông, ớt cay, hướng dương hằng năm, hành tây, tỏi tây, đậu Hà Lan và đậu cô ve) cần hộ chiếu của nhà cung cấp khi vận chuyển để gieo trồng trong Đảo Anh.",
      boughtInNeedSupplier:
        "Chọn nhà cung cấp ở mục “Nguồn gốc” để liên kết hộ chiếu với họ.",
      seedNeedSupplier:
        "Nếu bạn mua hạt giống này, hãy chọn nhà cung cấp ở mục “Nguồn gốc” để liên kết hộ chiếu với họ.",
      addPlantsPassport: "Thêm hộ chiếu của cây",
      addSeedPassport: "Thêm hộ chiếu của hạt giống",
      addLaterHint:
        "Nếu chưa có sẵn hộ chiếu của nhà cung cấp, bạn có thể thêm sau ở mục hộ chiếu thực vật của khay hoặc ở Thông tin thiếu.",
      legend: "Hộ chiếu ghi gì?",
      plantsArrivedLabel: "Cây đến khi nào?",
      seedArrivedLabel: "Hạt giống đến khi nào?",
      partA: "Phần A, tên khoa học",
      partB: "Phần B, số đăng ký",
      partCBoughtIn: "Phần C, mã truy xuất (nếu có)",
      partCSeed: "Phần C, mã truy xuất",
      partD: "Phần D, mã nguồn gốc hai chữ cái",
      partE: "Phần E, nếu hộ chiếu có ghi",
      addLaterButton: "Thêm hộ chiếu sau",
      checkPlantsLink: "Xem cây nào cần hộ chiếu",
      checkSeedsLink: "Xem hạt giống nào cần hộ chiếu",
    },
  },
  resolve: {
    categories: {
      SeedBalanceUncertain: {
        label: "Lượng hạt còn lại",
        shortLabel: "Lượng hạt còn lại",
        help: "Một phần gói hạt đã được gieo mà không đo lượng dùng. Hãy xác nhận còn bao nhiêu trong gói.",
      },
      SeedPlantUnmatched: {
        label: "Hạt chưa gắn với cây",
        shortLabel: "Hạt chưa gắn với cây",
        help: "Các gói hạt đã gieo này chưa được gắn với cây nào trong danh sách của bạn.",
      },
      SeedPassportMissing: {
        label: "Hộ chiếu còn thiếu",
        shortLabel: "Hộ chiếu",
        help: "Số cây mua về và hạt giống thuộc diện quản lý này cần ghi UK Plant Passport đã nhận, để APHA truy xuất được nguồn gốc.",
      },
      TrayUncounted: {
        label: "Khay chưa đếm",
        shortLabel: "Khay chưa đếm",
        help: "Số cây con này đã lớn hơn ba tuần mà chưa được đếm.",
      },
      BatchProvenanceGap: {
        label: "Lô cây đến từ đâu",
        shortLabel: "Nguồn gốc",
        help: "Các lô cây này thiếu liên kết với Kho hạt giống, nhà cung cấp hoặc hóa đơn nhà cung cấp.",
      },
      BatchCostMissing: {
        label: "Chi phí lô cây còn thiếu",
        shortLabel: "Chi phí lô cây",
        help: "Các lô cây này chưa ghi chi phí hạt giống hoặc cây.",
      },
      PlantBotanicalMissing: {
        label: "Tên khoa học",
        shortLabel: "Tên khoa học",
        help: "Các cây đang trồng này cần tên khoa học đầy đủ (chi và loài, hoặc chi kèm sp.) cho phần A của UK Plant Passport.",
      },
      PlantXylellaUnchecked: {
        label: "Kiểm tra Xylella",
        shortLabel: "Kiểm tra Xylella",
        help: "Xác nhận từng cây đang dùng có thể mang Xylella fastidiosa hay không, để phục vụ các đợt kiểm tra của APHA và quy định nguồn gốc của hộ chiếu thực vật.",
      },
    },
    presets: {
      halfFixed: "Còn một nửa (0,5)",
      threeQuartersFixed: "Còn ba phần tư (0,75)",
      quarterFixed: "Còn một phần tư (0,25)",
      half: "Còn một nửa ({amount})",
      amountLeft: "Còn {amount}",
    },
    validation: {
      enterRemaining: "Nhập lượng còn lại trong gói.",
      enterPositive: "Nhập số không hoặc số dương.",
      enterMinimum: "Nhập số không nếu gói đã hết, hoặc ít nhất 0,001.",
      mustBeLess: "Lượng còn lại phải ít hơn lượng trước khi gieo.",
      minUsedEach:
        "Lượng đã dùng phải để lại ít nhất 0,001 cho mỗi lần gieo chưa đo.",
      seedsPerPacket: "Nhập số nguyên hạt mỗi gói, hoặc để trống.",
    },
    provenanceGap: {
      missingSeedStock: "Bắt đầu từ hạt mà không liên kết gói hạt hay hóa đơn.",
      missingSupplier:
        "Cây mua về thiếu liên kết với nhà cung cấp hoặc hóa đơn.",
      missingInvoiceBoughtIn:
        "Cây mua về chưa được liên kết với hóa đơn nhà cung cấp.",
      missingInvoiceOther: "Chưa liên kết với hóa đơn nhà cung cấp.",
      missingOrigin: "Thiếu nước xuất xứ cho UK Plant Passport.",
      fallback: "Thiếu nhà cung cấp hoặc nguồn.",
    },
    stages: {
      Sown: "Đã gieo",
      Germinated: "Đã nảy mầm",
      PrickedOut: "Đã tách cấy",
      PottedOn: "Đã sang chậu",
      Ready: "Sẵn sàng",
      Cuttings: "Cành giâm",
      BoughtIn: "Cây mua vào",
      Growing: "Ươm trồng",
    },
    batchDetail: {
      noStartNoTray: "Lô cây hiện không ở khay nào.",
      noStartOneTray: "Lô cây ở khay {trays}.",
      noStartManyTrays: "Lô cây ở các khay {trays}.",
      boughtInNoTray: "Đến ngày {day} và hiện không ở khay nào.",
      boughtInOneTray: "Đến ngày {day} và đang ở khay {trays}.",
      boughtInManyTrays: "Đến ngày {day} và đang ở các khay {trays}.",
      cuttingsNoTray: "Cành giâm được cắt ngày {day} và hiện không ở khay nào.",
      cuttingsOneTray: "Cành giâm được cắt ngày {day} và đang ở khay {trays}.",
      cuttingsManyTrays:
        "Cành giâm được cắt ngày {day} và đang ở các khay {trays}.",
      sownNoTray: "Gieo ngày {day} và hiện không ở khay nào.",
      sownOneTray: "Gieo ngày {day} và đang ở khay {trays}.",
      sownManyTrays: "Gieo ngày {day} và đang ở các khay {trays}.",
    },
    bulkEmptyError:
      "Không cập nhật được một gói hạt giống. Đang làm mới danh sách.",
    loadError: "Không tải được thông tin còn thiếu. Hãy thử lại sau một phút.",
    fallbacks: {
      unmatchedSeedPacket: "Gói hạt chưa gắn với cây",
    },
    unmeasuredFallback: "Đã gieo từ gói này mà không đo lượng.",
    alreadyUpdated:
      "Gói hạt này đã được cập nhật nên không còn trong danh sách.",
    balanceBadRequest:
      "Hãy kiểm tra lượng còn lại và số hạt mỗi gói rồi thử lại.",
    balanceSaveError: "Không lưu được lượng hạt đó. Hãy thử lại sau một phút.",
    markedEmptyDone: "{label} đã được đánh dấu là hết.",
    confirmDiscard:
      "Đánh dấu gói hạt này là đã bỏ? Gói sẽ không còn tính là hạt có thể gieo.",
    discardError: "Không đánh dấu được gói đó là đã bỏ. Hãy thử lại.",
    choosePlantFirst: "Hãy chọn một cây trong danh sách trước.",
    plantMatchBadRequest:
      "Không liên kết được cây đó. Hãy chọn cây đang dùng rồi thử lại.",
    plantMatchError: "Không lưu được liên kết đó. Hãy thử lại.",
    copyFallback: "Chọn và sao chép tin nhắn ở trên.",
    phytoRequired:
      "Hãy nhập số và ngày của giấy chứng nhận kiểm dịch thực vật.",
    passportFieldsRequired:
      "Hãy kiểm tra nhà cung cấp, ngày nhận và các phần A, B và D của hộ chiếu.",
    passportSaveError:
      "Hãy kiểm tra nhà cung cấp, ngày nhận và các phần của hộ chiếu (A, B và D là bắt buộc).",
    countInvalid:
      "Nhập số nguyên ít nhất 1 cây, hoặc mở khay để ghi mất toàn bộ cây.",
    confirmNotKnown:
      "Ghi là không ai biết lô cây này tốn bao nhiêu? Lô sẽ không được tính vào chi phí và lợi nhuận, và vì hiện không ở khay nào nên sau này không thể thay đổi.",
    enrichError: "Không bổ sung được tên khoa học. Hãy thử lại sau một phút.",
    enrichNoneFound: {
      other:
        "Không tự động tìm thấy loài cho {count} cây này. Hãy chọn từ danh mục cây hoặc nhập chi và loài bên dưới.",
    },
    botanicalValidation: "Nhập chi và loài, hoặc chi kèm “sp.”.",
    botanicalSaveError: "Không lưu được tên khoa học đó. Hãy thử lại.",
    speciesLinkError: "Không liên kết được loài đó. Hãy thử lại.",
    xylellaSaveError: "Không lưu được kiểm tra Xylella đó. Hãy thử lại.",
    xylellaBulkError: "Không lưu được các kiểm tra Xylella. Hãy thử lại.",
    xylellaAutoError:
      "Không chạy được kiểm tra Xylella tự động. Hãy thử lại sau một phút.",
    xylellaAutoAlreadyDone:
      "Mọi cây đang dùng đều đã ghi rõ có phải ký chủ Xylella hay không.",
    xylellaAutoNoneFound: {
      other:
        "Không tự động xác định được Xylella cho {count} cây này. Hãy đánh dấu từng cây bên dưới.",
    },
    checkingMissing: "Đang tìm thông tin còn thiếu…",
    emptyOwner: "Đã điền đủ. Hiện không thiếu thông tin nào.",
    emptyStaff: "Hiện không có thông tin nào bạn cần bổ sung.",
    intro: "Điền phần còn thiếu ngay tại đây mà không cần rời danh sách.",
    filterAria: "Lọc thông tin còn thiếu theo loại",
    confirmAllEmpty: "Xác nhận cả {count} đều hết",
    markAllSingleEmpty: "Đánh dấu hết cho mọi gói lẻ ({count})",
    enrichingBotanical: "Đang bổ sung tên khoa học…",
    autoFillBotanical: "Tự điền tên khoa học",
    checkingXylella: "Đang kiểm tra ký chủ Xylella…",
    autoCheckXylella: "Tự kiểm tra ký chủ Xylella",
    confirmAllNotXylella: "Xác nhận cả {count} không phải ký chủ Xylella",
    markNonHighRiskNotHosts:
      "Đánh dấu {count} cây không có nguy cơ cao là không phải ký chủ",
    supplierNotSet: "Chưa có nhà cung cấp",
    botanicalNone: "Chưa ghi tên khoa học.",
    botanicalNoneInTrays: {
      other: "Chưa ghi tên khoa học. Đang trồng ở khay {trays}.",
    },
    growingInTrays: {
      other: "Đang trồng ở khay {trays}",
    },
    inYourPlantList: "Trong danh sách cây của bạn",
    highRiskNote:
      "Ký chủ nguy cơ cao của Xylella fastidiosa tại Đảo Anh. Hãy kiểm tra và xác nhận trước khi cấp UK Plant Passport.",
    emptyMarkFinished: "Đã hết, đánh dấu xong",
    otherAmountLeft: "Còn lượng khác",
    openSeedDetails: "Mở thông tin hạt giống",
    amountLeftUnit: "Lượng còn lại ({unit})",
    approxSeedsPerPacket: "Số hạt mỗi gói, ước chừng (không bắt buộc)",
    searchForDescription: "Tìm “{description}”",
    matchToPlantLabel: "Gắn với một cây",
    matchToPlantSearch: "Tìm trong cây của bạn hoặc thêm từ danh mục cây",
    supplierMessageIntro: "Tin nhắn bạn có thể gửi nhà cung cấp:",
    askedNotePlaceholder: "Đã gửi email cho bộ phận bán hàng",
    staysOpenUntilArrives:
      "Mục này vẫn mở cho đến khi hộ chiếu đến và bạn ghi lại.",
    phytoPlaceholder: "vd. NL-PHYTO-2026-88",
    copyPartBDNote:
      "Hãy chép phần B và phần D trực tiếp từ nhãn hộ chiếu thực vật của nhà cung cấp. Chúng không được điền sẵn từ hồ sơ nhà cung cấp hay lô cây.",
    chooseSupplierOption: "Chọn nhà cung cấp…",
    partALabel: "Phần A (tên khoa học)",
    partAPlaceholder: "Solanum lycopersicum",
    partBLabel: "Phần B (số đăng ký của nhà cung cấp từ nhãn)",
    partCLabel: "Phần C (mã truy xuất)",
    partDLabel: "Phần D (nước xuất xứ từ nhãn)",
    partELabel: "Phần E (không bắt buộc, nếu có)",
    recordReceivedPassport: "Ghi hộ chiếu đã nhận",
    howManyPlantsLabel: "Có bao nhiêu cây?",
    sayWhereFrom: "Cho biết lô cây đến từ đâu",
    matchFromPlantLists: "Chọn từ danh mục cây",
    chooseSpeciesLabel: "Chọn loài cho cây này",
    botanicalInputLabel: "Tên khoa học (chi và loài)",
    botanicalInputPlaceholder: "vd. Rudbeckia hirta hoặc Primula sp.",
    saveBotanicalName: "Lưu tên khoa học",
    yesXylellaHost: "Có, là ký chủ Xylella",
  },
  resolveGuideUi: {
    whyThisMatters: "Vì sao điều này quan trọng",
    whatToLookOutFor: "Những điều cần chú ý",
    officialGuidance: "Hướng dẫn chính thức và tài liệu đọc thêm",
  },
  resolveGuides: {
    SeedBalanceUncertain: {
      title: "Xác nhận lượng còn lại trong các gói đã gieo",
      summary:
        "Hãy kiểm tra các gói đã gieo mà không đếm hạt hay cân gam để Kho hạt giống luôn chính xác.",
      whyItMatters:
        "Khi gieo theo gói hoặc không đếm, Hortiplanner chờ bạn kiểm tra gói hạt trước khi đánh dấu gói đã hết hoặc chia chi phí cho các lô đã gieo.",
      step1: "Hãy xem gói hạt trong kho để biết còn hạt nào dùng được không.",
      step2:
        "Nhấn “Đã hết, đánh dấu xong” nếu không còn hạt dùng được, hoặc nhấn “Còn lượng khác” và nhập số gói, số hạt hay số gam còn lại.",
      step3:
        "Nếu nhiều gói lẻ đã gieo hết, hãy dùng thanh ở đầu danh sách để đánh dấu hết cho tất cả cùng lúc.",
    },
    SeedPlantUnmatched: {
      title: "Gắn các gói đã gieo với danh sách cây của bạn",
      summary:
        "Liên kết mỗi gói hạt đã gieo với một cây trong danh sách để tên khoa học, mẹo chăm sóc và quy định hộ chiếu đi theo cây trồng.",
      whyItMatters:
        "Hóa đơn nhà cung cấp thường ghi mã sản phẩm cạnh tên viết tắt. Liên kết gói hạt với cây trong danh sách sẽ thêm tên khoa học và giúp Hortiplanner kiểm tra xem quy định UK Plant Passport hay Xylella có áp dụng không.",
      step1: "Tìm trên từng dòng để chọn đúng cây trong danh sách cây của bạn.",
      step2:
        "Nếu cây chưa có trong danh sách, hãy thêm ngay từ ô tìm kèm tên khoa học và mức VAT.",
      step3:
        "Hãy xem kỹ tên loài và giống trong phần mô tả khi hóa đơn có thêm mã đóng gói.",
    },
    SeedPassportMissing: {
      title: "Ghi UK Plant Passport đã nhận",
      summary:
        "Chép phần A đến D từ nhãn, gói hạt hoặc phiếu giao hàng của nhà cung cấp để truy được cây nhập về đến từ đâu.",
      whyItMatters:
        "Cây mua về để trồng và một số hạt giống thuộc diện quản lý (như cà chua, ớt chuông, ớt cay, hướng dương hằng năm, hành tây, tỏi tây, đậu Hà Lan, đậu cô ve, củ cải turnip, củ cải Thụy Điển và cải dầu) cần UK Plant Passport khi mua bán tại Đảo Anh. Hortiplanner kiểm tra những gì bạn ghi lại để sẵn sàng cho đợt kiểm tra của APHA.",
      step1:
        "Tìm khung UK Plant Passport (phần A, B, C và D) trên nhãn cây, gói hạt hoặc giấy tờ giao hàng.",
      step2:
        "Nhập tên khoa học (phần A), số đăng ký APHA của nhà cung cấp không kèm tiền tố GB (phần B), mã lô hoặc mã truy xuất (phần C, nếu có) và mã quốc gia hai chữ cái (phần D), rồi đánh dấu để xác nhận bạn đã chép từ nhãn của nhà cung cấp.",
      step3:
        "Nếu không có hộ chiếu, chọn “Không, tôi đã hỏi nhà cung cấp” để ghi ngày hỏi và sao chép tin nhắn nhắc họ (mục này vẫn mở cho đến khi hộ chiếu đến). Với hàng nhập khẩu trực tiếp, chọn “Có kèm giấy chứng nhận kiểm dịch thực vật (nhập khẩu trực tiếp)” và nhập số cùng ngày cấp giấy chứng nhận.",
      link1:
        "GOV.UK: Cấp hộ chiếu thực vật để mua bán cây tại Đảo Anh (tiếng Anh)",
      link2:
        "GOV.UK: Danh sách cây và hạt giống cần UK Plant Passport (tiếng Anh)",
    },
    TrayUncounted: {
      title: "Đếm các khay đã nảy mầm mà chưa đếm",
      summary:
        "Hãy đếm các khay đã nảy mầm khi cây con đủ lớn để số lượng tồn luôn đáng tin.",
      whyItMatters:
        "Khay gieo theo trọng lượng, theo gói hoặc không đếm sẽ chưa có số cây cho đến khi có người đếm. Việc đếm cập nhật số cây đang trồng, tỷ lệ nảy mầm và chi phí mỗi cây của lô.",
      step1:
        "Nhập số cây trong khay rồi nhấn “Lưu số đếm”, hoặc nhấn “Mở khay” để kiểm tra hay tách cấy cây con.",
      step2:
        "Nếu bạn tách cấy một phần khay trong Ghi nhận công việc, hãy đếm số cây chuyển đi và chọn “Để chưa đếm” nếu còn quá sớm để đếm số ở lại.",
      step3:
        "Nếu không có hạt nào nảy mầm, nhấn “Mở khay” và đánh dấu là mất để khay đóng lại gọn gàng.",
    },
    BatchProvenanceGap: {
      title: "Cho biết từng lô cây đến từ đâu",
      summary:
        "Gắn mỗi lô cây với nhà cung cấp, hóa đơn nhà cung cấp hoặc hạt giống tự có để việc truy xuất không bị đứt quãng.",
      whyItMatters:
        "Các đợt kiểm tra của APHA và quy định nước xuất xứ của UK Plant Passport cần biết vật liệu ban đầu đến từ đâu và vào vườn ươm khi nào.",
      step1:
        "Với hạt giống hoặc cây con mua từ nhà cung cấp, hãy liên kết lô cây với gói trong Kho hạt giống hoặc dòng trong hóa đơn đã lưu.",
      step2:
        "Nếu lô cây từ hạt tự thu hái hoặc hạt còn thừa không có hóa đơn, hãy ghi rõ điều đó cùng nước xuất xứ (thường là GB).",
      step3:
        "Sau khi liên kết, hãy kiểm tra nước xuất xứ ở phần D đã có để các hộ chiếu sau này tính đúng thời gian lưu trú.",
    },
    BatchCostMissing: {
      title: "Bổ sung chi phí lô cây còn thiếu",
      summary:
        "Ghi chi phí hạt giống hoặc cây mua về để giá thành và lợi nhuận luôn chính xác.",
      whyItMatters:
        "Hortiplanner tính chi phí mỗi cây và lợi nhuận của lô từ tiền hạt giống hoặc cây con ban đầu cộng với chậu, giá thể và nhãn. Lô chưa có chi phí làm số liệu tài chính chưa đầy đủ.",
      step1:
        "Nhập tổng số tiền (gồm VAT nếu có) cho hạt giống hoặc cây mua về đã tạo nên lô cây này.",
      step2:
        "Nếu chúng là của bạn và không tốn chi phí, hoặc hóa đơn gốc đã mất, hãy đánh dấu là miễn phí hoặc không rõ để lô rời khỏi danh sách này.",
      step3:
        "Nếu hóa đơn đã có trong Mua hàng, hãy liên kết lô cây trực tiếp thay vì nhập lại chi phí.",
    },
    PlantBotanicalMissing: {
      title: "Thêm tên khoa học cho UK Plant Passport",
      summary:
        "Ghi chi và loài của từng cây đang trồng để hộ chiếu có phần A hợp lệ.",
      whyItMatters:
        "Mỗi UK Plant Passport phải ghi tên khoa học ở phần A (chi và loài, hoặc chi kèm “sp.” nếu loài lẫn lộn hoặc không rõ). Tên khoa học cũng giúp Hortiplanner tự nhận ra ký chủ Xylella và hạt giống thuộc diện quản lý.",
      step1:
        "Nhấn “Tự điền tên khoa học” để tra tên khoa học từ chữ trên gói hạt và các danh mục cây.",
      step2:
        "Nếu chưa có kết quả phù hợp hoặc chưa rõ, nhấn “Chọn từ danh mục cây” ở dòng đó và tìm theo tên thường gọi hoặc tên khoa học.",
      step3:
        "Kiểm tra chính tả có đủ tên chi và tên loài, như Solanum lycopersicum hoặc Lavandula angustifolia.",
      link1:
        "GOV.UK: Cấp hộ chiếu thực vật để mua bán cây tại Đảo Anh (tiếng Anh)",
      link2: "GOV.UK: Danh sách cây cần UK Plant Passport (tiếng Anh)",
    },
    PlantXylellaUnchecked: {
      title: "Kiểm tra cây có thể mang Xylella fastidiosa không",
      summary:
        "Xác nhận từng cây đang dùng có phải ký chủ thuộc diện quản lý không để Hortiplanner áp dụng đúng quy định nguồn gốc của UK Plant Passport.",
      whyItMatters:
        "Xylella fastidiosa là bệnh vi khuẩn nghiêm trọng ở cây, chưa phát hiện tại Vương quốc Anh. Bệnh làm tắc các ống dẫn nước trong thân và lá, gây cháy lá, héo và chết cành trên hàng trăm loài cây, rau thơm và cây thân gỗ. Bệnh lây giữa các cây qua côn trùng hút nhựa như ve sầu bọt (Philaenus spumarius). Theo quy định GB Plant Passport, các cây ký chủ nguy cơ cao ({genera}) phải được trồng tại Đảo Anh trọn một năm trước khi có thể ghi xuất xứ GB.",
      step1:
        "Hortiplanner tự đối chiếu các tên khoa học rõ ràng với danh sách ký chủ nguy cơ cao của GB. Nhấn “Tự kiểm tra ký chủ Xylella” nếu các cây cũ chưa kiểm tra đã có tên khoa học.",
      step2:
        "Chỉ cần xem thủ công khi thiếu tên khoa học hoặc tên chưa rõ (ví dụ Salvia sp. hoặc Prunus sp.).",
      step3:
        "Nếu cây thuộc chi hoặc loài ký chủ nguy cơ cao, hãy chọn “Có, là ký chủ Xylella” để Hortiplanner kiểm tra một năm sinh trưởng tại GB khi cấp hộ chiếu. Nếu không, nhấn “Không, không phải ký chủ” hoặc dùng thanh xác nhận chung cho các cây không có nguy cơ cao.",
      urgentNote:
        "Nếu thấy cháy lá, mép lá nâu, héo hoặc chết ngọn không rõ nguyên nhân trên loài ký chủ, hãy cách ly lô cây ngay, không di chuyển, bán hay phun thuốc, và báo APHA theo số 0300 1000 313 hoặc qua Defra Plant Health Portal.",
      photo1Alt:
        "Lá trúc đào (Nerium oleander) bị cháy nâu lan từ đầu và mép lá vào trong do Xylella fastidiosa.",
      photo1Caption:
        "Cháy lá trên Nerium oleander: các ống dẫn nước bị tắc khiến mép lá thiếu nước, tạo thành các dải nâu rõ nét.",
      photo1Credit: "Ảnh: Pompilid (CC BY-SA 3.0)",
      photo2Alt:
        "Cây ô liu có lá khô héo và cành trơ do Xylella fastidiosa gây chết cành.",
      photo2Caption:
        "Cành chết và lá khô cháy ở cây ô liu (Olea europaea), một trong các loài ký chủ nguy cơ cao tại GB.",
      photo2Credit: "Ảnh: Sjor (CC BY-SA 4.0)",
      photo3Alt:
        "Cận cảnh ve sầu bọt (Philaenus spumarius), loài côn trùng hút nhựa phổ biến làm lây lan Xylella fastidiosa.",
      photo3Caption:
        "Ve sầu bọt (Philaenus spumarius), loài phổ biến tại Vương quốc Anh, hút nhựa cây và có thể lây Xylella giữa các cây ký chủ.",
      photo3Credit: "Ảnh: Charles J. Sharp (CC BY-SA 4.0)",
      link1:
        "GOV.UK: Cấp hộ chiếu thực vật để mua bán cây tại Đảo Anh (tiếng Anh)",
      link2: "GOV.UK: Cây thuộc diện quản lý cần UK Plant Passport (tiếng Anh)",
      link3: "Defra Plant Health Portal: Xylella fastidiosa",
      link4: "Defra Plant Health Portal: Báo sâu bệnh đáng ngờ (tiếng Anh)",
      link5: "Wikipedia: Xylella fastidiosa",
    },
  },
  resolveQueue: {
    bulkConfirmedEmptyInMissingDetails:
      "Xác nhận hết hàng loạt trong Thông tin thiếu",
    markedSinglePacketLotsAsEmpty: {
      other: "Đã đánh dấu {count} gói lẻ là hết.",
    },
    seedPacket: "Gói hạt giống",
    seedLot: "Lô hạt giống",
    seedlings: "Cây con",
    tray: "{plantName}, khay {containerLabel}",
    batch: "Lô cây",
    batch2: "{plantName}, lô {traceabilityCode}",
    plant: "Cây trồng",
    unmeasuredSowings: {
      other: "Lần gieo chưa đo: {parts}.",
    },
    updatedToLeft: "Đã cập nhật {label}, còn {parsedAmount}.",
    discardedFromMissingDetails: "Đã bỏ trong Thông tin thiếu",
    isMarkedAsDiscarded: "{item} đã được đánh dấu là đã bỏ.",
    isNowMatchedToAPlant: "{item} đã được gắn với một cây.",
    messageCopied: "Đã sao chép tin nhắn.",
    recordedThatYouAskedTheSupplier:
      "Đã ghi việc bạn hỏi nhà cung cấp về {item}. Mục này vẫn mở cho đến khi hộ chiếu đến.",
    recordedPhytosanitaryCertificateFor:
      "Đã ghi giấy chứng nhận kiểm dịch thực vật {ppCertNumber} cho {item}.",
    recordedTheReceivedPlantPassportFor:
      "Đã ghi hộ chiếu thực vật nhận được cho {item}.",
    countedPlantsIn: {
      other: "Đã đếm {count} cây trong {label}",
    },
    savedPlantsInTrayOnThis: {
      other: "Đã lưu {count} cây trong khay {label} trên thiết bị này.",
    },
    savedPlantsInTray: {
      other: "Đã lưu {count} cây trong khay {label}.",
    },
    someoneElseHasAlreadyAnsweredFor:
      "Người khác đã trả lời cho lô {traceabilityCode} nên lô không còn trong danh sách này.",
    theCostForBatchCouldntBe:
      "Không lưu được chi phí của lô {traceabilityCode}. Hãy thử lại sau một phút.",
    batchIsSavedAsCostingNothing:
      "Đã lưu lô {traceabilityCode} là không tốn chi phí.",
    theCostOfBatchIsSaved: "Đã lưu chi phí của lô {traceabilityCode}.",
    youveSaidNobodyKnowsWhatBatch:
      "Bạn đã ghi là không ai biết lô {traceabilityCode} tốn bao nhiêu.",
    filledInBotanicalNamesForAll: {
      other: "Đã điền tên khoa học cho {count} cây.",
    },
    updatedPlants: {
      other: "Đã cập nhật {count} cây.",
    },
    stillNeedASpeciesCheck: {
      other: "{count} cây vẫn cần kiểm tra loài.",
    },
    botanicalNameSavedAs: "Đã lưu tên khoa học của {item} là {raw}.",
    matchedTo: "Đã gắn {item} với {scientificName}.",
    markedAsAXylellaHost: "{item} được đánh dấu là ký chủ Xylella.",
    markedAsNotAXylellaHost:
      "{item} được đánh dấu là không phải ký chủ Xylella.",
    confirmedNonHighRiskPlantsAs: {
      other:
        "Đã xác nhận {count} cây không có nguy cơ cao không phải ký chủ Xylella.",
    },
    markedWhether1PlantIsA:
      "Đã tự động ghi 1 cây có phải ký chủ Xylella hay không.",
    markedWhetherAllPlantsAreXylella:
      "Đã tự động ghi cả {updated} cây có phải ký chủ Xylella hay không.",
    markedWhetherPlantsAreXylellaHosts: {
      other: "Đã tự động ghi {count} cây có phải ký chủ Xylella hay không.",
    },
    missingDetails: "Thông tin thiếu",
    all: "Tất cả ({totalCount})",
    singlePacketSowingsNeedTheirEmpty:
      "{count} lần gieo từ một gói cần xác nhận gói đã hết.",
    growingPlantsNeedAFullBotanical: {
      other:
        "{count} cây đang trồng cần tên khoa học đầy đủ cho UK Plant Passport.",
    },
    plantsHaveClearBotanicalNamesSo: {
      other:
        "{count} cây có tên khoa học rõ ràng nên có thể tự động ghi có phải ký chủ Xylella hay không.",
    },
    unmarkedPlantsAreNotOnThe:
      "{count} cây chưa đánh dấu không có trong danh sách ký chủ Xylella nguy cơ cao của GB.",
    excludesHighRiskXylellaHosts:
      "Không gồm các ký chủ Xylella nguy cơ cao: {GB_HIGH_RISK_XYLELLA_SUMMARY}.",
    startedWithAlreadyMeasured: "Ban đầu {initialAmount} · đã đo {usedAmount}.",
    startedWith: "Ban đầu {initialAmount}.",
    lot: "Lô {sourceReference}",
    sowBy: "Gieo trước {sowBy}",
    askedSupplierOn:
      "Đã hỏi nhà cung cấp ngày {supplierPassportAskedOn}: {supplierPassportAskedNote}.",
    askedSupplierOn2: "Đã hỏi nhà cung cấp ngày {supplierPassportAskedOn}.",
    sinceSownBatch:
      "{stage} từ {stageSince} · Đã gieo: {sownSummary} · {locationName} · Lô {traceabilityCode}",
    sinceSown:
      "{stage} từ {stageSince} · Đã gieo: {sownSummary} · {locationName}",
    sinceSownBatch2:
      "{stage} từ {stageSince} · Đã gieo: {sownSummary} · Lô {traceabilityCode}",
    sinceSown2: "{stage} từ {stageSince} · Đã gieo: {sownSummary}",
    sinceBatch:
      "{stage} từ {stageSince} · {locationName} · Lô {traceabilityCode}",
    since: "{stage} từ {stageSince} · {locationName}",
    sinceBatch2: "{stage} từ {stageSince} · Lô {traceabilityCode}",
    since2: "{stage} từ {stageSince}",
    sownBatch:
      "{stage} · Đã gieo: {sownSummary} · {locationName} · Lô {traceabilityCode}",
    sown: "{stage} · Đã gieo: {sownSummary} · {locationName}",
    sownBatch2: "{stage} · Đã gieo: {sownSummary} · Lô {traceabilityCode}",
    sown2: "{stage} · Đã gieo: {sownSummary}",
    batch3: "{stage} · {locationName} · Lô {traceabilityCode}",
    batch4: "{stage} · Lô {traceabilityCode}",
    supplier: "{startedAt} Nhà cung cấp: {supplierName}.",
    currentlyOnlyOneWordGrowingIn: {
      other:
        "Hiện là “{botanicalName}” (chỉ một từ). Đang trồng ở khay {trays}.",
    },
    currentlyOnlyOneWord: "Hiện là “{botanicalName}” (chỉ một từ).",
    growingInTrays: {
      other: "{botanicalName} · Đang trồng ở khay {trays}",
    },
    inYourPlantList: "{botanicalName} · Trong danh sách cây của bạn",
    confirmedEmptyInMissingDetails: "Xác nhận đã hết trong Thông tin thiếu",
    discardPacket: "Bỏ gói hạt",
    saveBalance: "Lưu lượng còn lại",
    savePlant: "Lưu cây",
    openBatch: "Mở lô cây",
    copyMessage: "Sao chép tin nhắn",
    dateYouAsked: "Ngày hỏi",
    noteOptional: "Ghi chú (không bắt buộc)",
    supplier2: "Nhà cung cấp",
    dateReceived: "Ngày nhận",
    copyFromLabel: "Chép từ nhãn",
    supplierRecordSaysCheckTheLabel:
      "Thông tin nhà cung cấp đã lưu ghi {ppHintPartB} (hãy kiểm tra nhãn).",
    lotNumber: "Số lô",
    eGGbOrNl: "vd. GB hoặc NL",
    batchRecordSaysCheckTheLabel:
      "Thông tin lô cây đã lưu ghi {ppHintPartD} (hãy kiểm tra nhãn).",
    saveDateAsked: "Lưu ngày hỏi",
    savePassport: "Lưu hộ chiếu",
    saveCount: "Lưu số đếm",
    openTray: "Mở khay",
    whatTheCostWithVat: "Chi phí gồm VAT (£): {source}",
    saveCost: "Lưu chi phí",
    itCostNothing: "Không tốn chi phí",
    iDontKnow: "Tôi không biết",
    use: "Dùng “{suggestedBotanicalName}”",
    noNotAHost: "Không, không phải ký chủ",
  },
  resolveFilterGuide: {
    hideGuide: "Ẩn hướng dẫn",
    showFullGuide: "Xem hướng dẫn đầy đủ",
    whatToDoHere: "Cần làm gì ở đây",
    imageDetails: "Thông tin ảnh",
  },
  issuePassport: {
    soldFrom: "Bán từ {labelCode}: {what}",
    recordedAsSoldTo: "Đã ghi {what} là bán cho {issuedTo}.",
    goingTo: "Giao cho",
    alsoTakeThesePlantsOffThe: {
      other: "Trừ luôn {count} cây này khỏi khay vì đã bán",
    },
    issuePassport: "Cấp hộ chiếu",
    thePassportHasBeenIssued: "Đã cấp hộ chiếu.",
    printItToGoWithThe: "Hãy in và gửi kèm cây. {saleNote}",
    printItToGoWithThe2: "Hãy in và gửi kèm cây.",
    passportIssued: "Hộ chiếu cấp ngày {issuedOn}",
    plantsTo: {
      other: "{count} cây cho {issuedTo}, {issuedOn}",
    },
    plants: {
      other: "{count} cây, {issuedOn}",
    },
    fromIssuedBy: "Từ {labelCode}, người cấp: {issuedBy}",
    from: "Từ {labelCode}",
    notUsed: "Không dùng",
    markedNotUsedOn: "Đánh dấu không dùng ngày {voidedOn}: {voidReason}",
    printPassport: "In hộ chiếu",
    markNotUsed: "Đánh dấu không dùng",
    date: "Ngày",
  },
  inspectionReadiness: {
    refresh: "Làm mới",
    eGSam: "vd. Sam",
    quickPick: "Chọn nhanh:",
    hi: "Chào {recipientName},",
    hello: "Xin chào,",
    note: "Ghi chú: {note}",
    sending: "Đang gửi…",
    hideDetails: "Ẩn chi tiết",
    items: {
      other: "{count} mặt hàng",
    },
  },
} as const;
