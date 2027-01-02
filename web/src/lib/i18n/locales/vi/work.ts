export const work = {
  scan: {
    label: "Quét nhãn hoặc nhập mã",
    placeholder: "Mã khay hoặc vị trí",
    touchPlaceholder: "C000012",
    submitLabel: "Mở nhãn này",
    cameraPrimaryLabel: "Quét bằng camera",
    cameraSecondaryLabel: "Dùng camera",
    emptyHint:
      "Ô nhập đang trống. Hãy quét nhãn hoặc gõ mã in trên nhãn, ví dụ C000012 cho khay hay P0003 cho vị trí.",
  },
  gettingStarted: {
    heading: "Chuẩn bị vườn ươm của bạn",
    intro:
      "Bạn có thể dừng bất cứ lúc nào rồi quay lại. Mỗi bước tự được đánh dấu khi bạn làm xong.",
    progress: "Đã xong {completed}/6",
    areaKinds: {
      Greenhouse: "Nhà kính",
      Polytunnel: "Nhà màng",
      StandingBed: "Bãi đặt chậu",
      ColdFrame: "Khung ươm nguội",
      SalesArea: "Khu bán hàng",
      Area: "Khu vực hoặc sân",
    },
    step1Title: "Cho biết tên và địa chỉ vườn ươm của bạn",
    step1Intro: "Thông tin này có trên hóa đơn và hộ chiếu thực vật.",
    nurseryNameLabel: "Tên vườn ươm",
    nurseryNamePlaceholder: "Meadowbrook Nursery",
    addressLabel: "Địa chỉ",
    addressPlaceholder: "1 Nursery Lane, Anytown, AB1 2CD",
    saveNameAndAddress: "Lưu tên và địa chỉ",
    step1Missing: "Hãy nhập cả tên và địa chỉ vườn ươm.",
    nurseryLoadFailed:
      "Không tải được thông tin vườn ươm của bạn. Hãy thử lại.",
    nurserySaveFailed:
      "Không lưu được thông tin vườn ươm của bạn. Hãy thử lại.",
    step2Title:
      "Bạn có bán cho doanh nghiệp, hoặc qua mạng, điện thoại hay thư không?",
    step2Intro:
      "Đơn đặt qua mạng, điện thoại hoặc thư cũng tính, kể cả khi bạn tự giao. Cũng hãy chọn có nếu bạn chuyển cây đến khu khác của mình cách trên 10 dặm (16 km).",
    yesBusinessOrPost: "Có, ít nhất một trong số này",
    noFaceToFaceOnly: "Không, chỉ bán trực tiếp cho người dân",
    aphaGuidanceIntro:
      "Ở Anh và xứ Wales, bạn cần đăng ký với APHA là đơn vị kinh doanh chuyên nghiệp và được phép cấp hộ chiếu thực vật. Nếu đã có số đăng ký, hãy nhập bên dưới.",
    govUkGuidanceLink: "Hướng dẫn về hộ chiếu thực vật của GOV.UK (tiếng Anh)",
    aphaRegLabel: "Số đăng ký APHA",
    aphaRegPlaceholder: "GB 123456",
    saveRegNumber: "Lưu số đăng ký",
    addLater: "Tôi sẽ thêm sau",
    aphaRegMissing: "Hãy nhập số đăng ký APHA, hoặc chọn “Tôi sẽ thêm sau”.",
    regSaveFailed: "Không lưu được số đăng ký. Hãy thử lại.",
    answerSaveFailed: "Không lưu được câu trả lời. Hãy thử lại.",
    noPassportsExplainer:
      "Nếu chỉ bán trực tiếp, gặp mặt cho khách lẻ, bạn không cần hộ chiếu thực vật. Khi tắt, việc in hộ chiếu, hộ chiếu nhận được, sổ kiểm dịch thực vật, kiểm tra sức khỏe cây và lô giao hàng sẽ ẩn đi. Hồ sơ phun thuốc vẫn ở Danh sách xử lý trong mục Cây. Bạn có thể bật lại hộ chiếu bất cứ lúc nào trong Cài đặt, Tính năng. Hãy để bật nếu sau này bạn định bán cho doanh nghiệp, hoặc qua mạng, điện thoại hay thư.",
    turnOffPassports: "Tắt hộ chiếu thực vật",
    keepPassportsOn: "Vẫn bật hộ chiếu thực vật",
    step3Title: "Cho biết bạn trồng ở đâu",
    step3Intro:
      "Hãy bắt đầu với một khu trồng và các giàn đánh số bên trong. Sau này bạn có thể thêm vị trí hoặc vẽ bản đồ trong mục Vị trí.",
    addingToSite: "Thêm vào {site}.",
    siteNameLabel: "Tên khu đất",
    siteNameDefault: "Vườn ươm chính",
    areaTypeLabel: "Loại khu",
    firstGrowingAreaLabel: "Khu trồng đầu tiên",
    firstGrowingAreaDefault: "Nhà kính 1",
    benchCountLabel: "Số giàn bên trong (không bắt buộc)",
    benchCountPlaceholder: "Để trống nếu không có",
    benchPrefix: "Giàn",
    addBenches: "Thêm giàn",
    savePlaces: "Lưu vị trí",
    siteMissing: "Hãy nhập tên khu đất, ví dụ Vườn ươm chính.",
    areaMissing: "Hãy nhập tên khu trồng đầu tiên, ví dụ Nhà kính 1.",
    benchCountInvalid: "Hãy nhập số giàn nguyên từ 1 đến 50, hoặc để trống.",
    siteDuplicate: "Đã có khu đất mang tên này. Hãy thử tên khác.",
    siteSaveFailed: "Không lưu được khu đất. Hãy thử lại.",
    areaDuplicate: "Ở đó đã có vị trí mang tên này.",
    areaSaveFailed: "Không lưu được khu trồng đó. Hãy thử lại.",
    benchesSaveFailed:
      "Đã lưu khu trồng, nhưng chưa thêm được giàn. Hãy bấm “Thêm giàn” để thử lại.",
    benchesOffline:
      "Đã lưu khu trồng, nhưng chưa thêm được giàn. Hãy kiểm tra kết nối rồi bấm “Thêm giàn” để thử lại.",
    step4Title: "Chọn loại chậu bạn dùng",
    step4Intro:
      "Đánh dấu các cỡ chậu có trong vườn ươm. Bạn có thể thêm chi phí và giá sau.",
    anotherSizeLabel: "Cỡ khác (không bắt buộc)",
    anotherSizePlaceholder: "Ví dụ 10.5cm hoặc 7.5L",
    adding: "Đang thêm…",
    addChosenPotSizes: "Thêm các cỡ chậu đã chọn",
    potSizeNoneChosen:
      "Hãy đánh dấu ít nhất một cỡ chậu, hoặc nhập cỡ của bạn.",
    potSizePartialFailed:
      "Không lưu được {name}. Các cỡ trước đó đã được lưu, hãy thử lại.",
    potSizeFailed: "Không lưu được {name}. Hãy thử lại.",
    potSizePartialOffline:
      "Không lưu được {name}. Các cỡ trước đó đã được lưu, hãy kiểm tra kết nối rồi thử lại.",
    step5Title: "Nhập những gì bạn đang có",
    step5Intro:
      "Hãy bắt đầu với những gì có trước mắt. Không cần nhập hết một lúc.",
    addSupplierInvoice: "Thêm hóa đơn nhà cung cấp",
    addSeedPacketByHand: "Thêm gói hạt bằng tay",
    addAlreadyGrowing: "Thêm cây bạn đang trồng",
    importSpreadsheet: "Nhập từ bảng tính",
    step6Title: "Gieo hoặc nhập lô cây đầu tiên và in nhãn",
    step6Intro:
      "Hãy bắt đầu lô cây đầu tiên. Khi đã lưu, bạn có thể in nhãn ngay từ thẻ xác nhận.",
    startFirstBatch: "Bắt đầu lô cây đầu tiên",
    canWaitLead: "Những việc này có thể để sau:",
    canWaitList:
      "tài khoản nhân sự, máy in nhãn, khách hàng (thêm khi bán lần đầu), logo, thuế suất VAT, cảnh báo qua email, cảm biến khí hậu, bản đồ và “Hỏi Hortiplanner”.",
    putAway: "Cất đi",
    staffHeading: "Bắt đầu",
    staffBody:
      "Quét nhãn trên khay, hoặc tìm theo cây hay vị trí. Sau đó bấm việc bạn đã làm. Nếu nhầm, hãy bấm “Hoàn tác”.",
    staffDismiss: "Đã hiểu, đóng lại",
    step1IntroPlain: "Thông tin này in trên hóa đơn của bạn.",
    notInTheUk: "Vườn ươm của chúng tôi không ở Vương quốc Anh",
    abroadExplainer:
      "Hộ chiếu thực vật ở đây theo quy định của Vương quốc Anh nên bạn sẽ không cần. Mọi phần khác vẫn hoạt động. Hãy tìm hiểu quy định của nước bạn về vận chuyển và bán cây, vì Hortiplanner không nắm được các quy định đó.",
    turnOffUkPassports: "Tắt hộ chiếu thực vật Vương quốc Anh",
  },
  complianceBar: {
    whereWeStandAria: "Tình hình hiện tại",
    ownerLoadFailedTitle: "Chưa kiểm tra được tình hình hiện tại.",
    ownerLoadFailedBody:
      "Hãy kiểm tra kết nối rồi thử lại, hoặc mở “Tình hình hiện tại”.",
    openWhereWeStand: "Mở Tình hình hiện tại",
    nothingNeedsDoing:
      "Hôm nay không có nghĩa vụ pháp lý nào mà chúng tôi theo dõi cần thực hiện. Lần kiểm tra gần nhất: {time}.",
    thingsNeedDoing: {
      other: "Hôm nay có {count} việc cần làm",
    },
    englandWalesMeta: "Tình hình hiện tại · Quy định cho Anh và xứ Wales",
    staffLoadFailedAria: "Các lần kiểm tra sức khỏe cây",
    staffLoadFailedTitle:
      "Không kiểm tra được các lệnh tạm giữ và lần kiểm tra sức khỏe cây.",
    singleTrayOnHold: "{code} đang bị tạm giữ kiểm dịch thực vật",
    multipleTraysOnHold: {
      other: "{count} khay đang bị tạm giữ kiểm dịch thực vật",
    },
    doNotMoveList: "Không di chuyển, bán hay phun thuốc, bón phân: {list}.",
    openTray: "Mở {code}",
    benchesDueCheck: {
      other: "{count} giàn đến hạn kiểm tra sức khỏe cây",
    },
    andMorePlaces: "{names} và {count} bàn khác",
    checkPlantHealth: "Kiểm tra sức khỏe cây trồng",
  },
  inlinePotSize: {
    emptyNotice:
      "Bạn chưa thêm cỡ chậu nào. Hãy thêm ở đây, ví dụ 9cm hoặc 2L, hoặc tiếp tục mà không cần.",
    addNow: "Thêm cỡ chậu ngay",
    commonAria: "Các cỡ chậu thông dụng",
    nameLabel: "Tên cỡ chậu",
    namePlaceholder: "Ví dụ 9cm hoặc 2L",
    nameRequired: "Hãy nhập tên cỡ chậu, ví dụ 9cm hoặc 2L.",
    duplicate: "Đã có cỡ chậu mang tên này.",
    saveFailed: "Không lưu được cỡ chậu đó. Hãy thử lại.",
    adding: "Đang thêm…",
    addButton: "Thêm cỡ chậu",
  },
  readLabel: {
    sectionAria: "Đọc gói hạt",
    button: "Đọc ảnh gói hạt",
    onlineHint:
      "Ảnh của bạn được gửi tới “Hỏi Hortiplanner” để đọc gói hạt và điền những gì đọc được cho bạn kiểm tra. Không có dữ liệu nào của bạn được gửi kèm.",
    offlineHint: "Cần có sóng để đọc ảnh. Bạn vẫn có thể tự điền bằng tay.",
    photoAlt: "Gói hạt",
    readingStatus: "Hortiplanner đang đọc gói hạt.",
    readingBody: "Hortiplanner đang đọc gói hạt. Thường mất vài giây.",
    stopReading: "Ngừng đọc",
    readCompleteStatus: "Đã đọc xong gói hạt. Hãy đối chiếu thông tin với ảnh.",
    heading: "Trên gói ghi gì",
    checkStockHint:
      "Hãy đối chiếu từng mục với ảnh. Chưa có gì được lưu cho đến khi bạn lưu gói hạt.",
    checkBatchHint:
      "Hãy đối chiếu từng mục với ảnh. Chưa có gì được lưu cho đến khi bạn bắt đầu lô cây.",
    fields: {
      plant: "Cây trồng",
      variety: "Giống",
      supplier: "Nhà cung cấp",
      supplierPassportNumber: "Số hộ chiếu của nhà cung cấp",
      lotOrReference: "Số lô hoặc mã",
      sowBy: "Gieo trước",
      contentsAsPrinted: "Bên trong có",
      seedCount: "Số hạt",
      price: "Giá",
    },
    priceNotPoundsNote:
      "Không đọc được mục này thành giá bằng bảng Anh, nên bạn hãy tự nhập chi phí.",
    unsureNote: "Mục này không rõ trong ảnh. Hãy kiểm tra kỹ.",
    notFound: "Không tìm thấy mục này trên gói.",
    keepWithStock: "Giữ ảnh này cùng gói hạt.",
    keepWithBatch: "Giữ ảnh này cùng lô cây.",
    costUnderCent: "Đọc ảnh này tốn chưa đến 1 xu.",
    costAbout: "Đọc ảnh này tốn khoảng {amount}.",
    useDetails: "Dùng thông tin này",
    takeAnother: "Chụp ảnh khác",
    carryOnWithout: "Tiếp tục không cần ảnh",
    pictureUnusable: "Không dùng được ảnh đó. Hãy chụp ảnh mới bằng máy ảnh.",
    notAPacket:
      "Ảnh đó không giống gói hạt nên chưa điền gì. Hãy chụp lại sao cho mặt in chiếm trọn khung hình, hoặc tự điền bằng tay.",
    tooHardToRead:
      "Chữ trong ảnh quá khó đọc nên chưa điền gì. Hãy chụp gần hơn ở nơi đủ sáng, hoặc tự điền bằng tay.",
    tooManyThisHour:
      "“Hỏi Hortiplanner” đã được dùng nhiều trong giờ này nên chưa đọc thêm ảnh được. Hãy tự điền bằng tay, hoặc thử lại sau.",
    readFailed: "Không đọc được ảnh. Hãy thử lại, hoặc tự điền bằng tay.",
    stopped:
      "Bạn đã ngừng việc đọc nên chưa điền gì. Hãy chụp ảnh khác, hoặc tự điền bằng tay.",
  },
  sowBy: {
    legend: "Hạn gieo hoặc hạn dùng ghi trên gói",
    monthLabel: "Tháng",
    noDate: "Không có ngày",
    yearLabel: "Năm",
    notSet: "Chưa đặt",
  },
  trayLayoutPicker: {
    whatSort: "Loại khay nào?",
    helpTopic: "khay gieo và khay bầu",
    seedTrays: "Khay gieo",
    moduleTrays: "Khay bầu",
    howManyCells: "Mỗi khay có bao nhiêu ô?",
    cellsInEachTray: "Số ô mỗi khay",
    anotherSize: "Cỡ khác",
    cellsHintRange: "Hãy nhập số nguyên từ 2 đến 1,000.",
    cellsHintChoose: "Hãy chọn số ô của mỗi khay.",
    howManyTrays: "Bao nhiêu khay?",
    adjustTraysAria: "Điều chỉnh số khay",
    halfTrayFewerAria: "−½, bớt nửa khay",
    halfTrayMoreAria: "+½, thêm nửa khay",
    invalidCount: "Hãy nhập số cây nguyên trong phạm vi hiện có.",
    sayHowManyPlants: "Hãy cho biết bao nhiêu cây vào các khay này.",
  },
  cropCard: {
    sharedWithOtherPlants: "dùng chung với cây khác",
    stageTotalsAria: "{name} ở từng giai đoạn",
    showFewer: "Hiện ít hơn",
    showMore: "Hiện thêm {count}",
  },
  article: {
    showLess: "Thu gọn",
    readMore: "Đọc thêm",
    fromCredit: "Nguồn: {credit}",
    fromLead: "Từ",
  },
  plantCard: {
    loadFailed: "Không tải được cây này. Hãy thử lại sau giây lát.",
    opening: "Đang mở cây này…",
    lookupUnavailable:
      "Không truy cập được thông tin cây trên mạng, nên có thể thiếu một số mục.",
    seedPassportRequired:
      "Cây cần hộ chiếu khi bán cho doanh nghiệp, khi được đặt qua mạng, điện thoại hoặc thư, hoặc khi chuyển đi trên 10 dặm (16 km) đến khu khác hay khu có đăng ký riêng. Hạt giống bạn mua cũng phải có hộ chiếu kèm theo, và cần hộ chiếu mới nếu bạn bán lại cho doanh nghiệp, hoặc qua mạng, điện thoại hay thư.",
    seedPassportReview:
      "Cây cần hộ chiếu khi bán cho doanh nghiệp, khi được đặt qua mạng, điện thoại hoặc thư, hoặc khi chuyển đi trên 10 dặm (16 km) đến khu khác hay khu có đăng ký riêng. Hãy kiểm tra hạt mua có cần hộ chiếu của nhà cung cấp không.",
    seedPassportNotSeed:
      "Cây cần hộ chiếu khi bán cho doanh nghiệp, khi được đặt qua mạng, điện thoại hoặc thư, hoặc khi chuyển đi trên 10 dặm (16 km) đến khu khác hay khu có đăng ký riêng. Hạt giống thì không cần.",
    facts: {
      family: "Họ",
      nativeToUk: "Bản địa ở Vương quốc Anh",
      category: "Nhóm cây",
      position: "Vị trí thích hợp",
      watering: "Tưới nước",
      hardiness: "Khả năng chịu lạnh",
      xylellaHost: "Ký chủ Xylella",
      ukPlantPassport: "UK Plant Passport",
      protectedVariety: "Giống được bảo hộ",
    },
    helpTopics: {
      xylellaHost: "Ký chủ Xylella",
      ukPlantPassport: "UK Plant Passport",
      protectedVariety: "giống được bảo hộ",
    },
    nativeYes: "Có",
    nativeNo: "Không, du nhập",
    xylellaNotMarked: "Chưa đánh dấu",
    savingPhoto: "Đang lưu ảnh…",
    changePhoto: "Đổi ảnh",
    addPhoto: "Thêm ảnh",
    hidingPhoto: "Đang ẩn…",
    hideWrongPhoto: "Ẩn ảnh sai",
    showingPhoto: "Đang hiện…",
    showOnlinePhoto: "Hiện ảnh trên mạng",
    photoNowMain: "Ảnh của bạn giờ là ảnh chính của cây này.",
    hideOnlineFailed: "Không ẩn được ảnh trên mạng. Hãy thử lại.",
    showOnlineFailed: "Không hiện lại được ảnh trên mạng. Hãy thử lại.",
    onlinePhotoHidden:
      "Ảnh loài trên mạng đang bị ẩn. Hãy thêm ảnh của bạn khi nào sẵn sàng.",
    onlinePhotoShowing: "Ảnh loài trên mạng đã hiện lại.",
    photoChangeOffline:
      "Không lưu được thay đổi đó. Hãy kiểm tra kết nối rồi thử lại.",
    speciesUpdated:
      "Đã cập nhật thông tin loài trên mạng. Tên khoa học và thông tin chăm sóc bạn đã lưu vẫn giữ nguyên.",
    matchFailed: "Không ghép được cây đó. Hãy thử lại.",
    productionLoadFailed:
      "Không tải được các khay đang trồng cây này. Hãy thử lại.",
    growingNowCount: {
      other: "Đang trồng ({count} khay)",
    },
    seedStockLoadFailed:
      "Không tải được hạt của cây này trong kho hạt giống. Hãy thử lại.",
    inSeedStore: "Trong Kho hạt giống",
    startBatch: "Bắt đầu lô cây",
    growingNotesHeading: "Ghi chú trồng trọt",
    addGrowingNoteLabel: "Thêm ghi chú trồng trọt",
    addNoteButton: "Thêm ghi chú",
    noteEmptyError: "Hãy viết gì đó trước.",
    noNotesYet:
      "Chưa có ghi chú nào. Hãy thêm những gì bạn học được khi trồng cây này.",
    aboutThisPlant: "Về loài cây này",
    growingIt: "Cách trồng",
    matchSpecificSpecies: "Ghép với một loài cụ thể",
    findPlantDetails: "Tìm thông tin cây này",
    genusUpgradeHint:
      "Cây này mới liên kết với chi hoặc tên khoa học chưa đầy đủ. Hãy chọn đúng loài ở dưới để nhãn và hồ sơ ghi đúng tên.",
    searchForThisPlant: "Tìm cây này",
    wrongOnlineDetails: "Thông tin trên mạng hoặc loài bị sai?",
    rematchHint:
      "Nếu mô tả, cây phân loại hoặc ảnh trên mạng là của cây khác, hãy tìm đúng loài ở bên dưới. Tên khoa học và thông tin chăm sóc bạn đã lưu vẫn giữ nguyên. Nếu cần, hãy sửa trong “Sửa thông tin cây này”.",
    updatingSpecies: "Đang cập nhật thông tin loài trên mạng…",
    searchRightSpecies: "Tìm đúng loài",
    heroOnlinePhoto: "Ảnh loài trên mạng",
    heroOnlinePhotoCredit: "Ảnh loài trên mạng · {credit}",
  },
  plantPhotos: {
    kinds: {
      Flower: "Hoa",
      Foliage: "Lá",
      Habit: "Toàn cây",
      Label: "Nhãn",
      Other: "Thứ khác",
    },
    fallbackKind: "Ảnh",
    altCaption: "{plant}: {caption}",
    altKind: "{plant}: {kind}",
    problems: {
      maxReached:
        "Cây này đã có 30 ảnh, là mức tối đa. Hãy bỏ một ảnh không cần nữa trước khi thêm.",
      tooBig: "Ảnh đó quá lớn. Hãy thử ảnh nhỏ hơn.",
      notAPhoto: "Không lưu được vì đó không phải là ảnh. Hãy chọn một ảnh.",
      offline: "Không lưu được ảnh. Hãy kiểm tra kết nối rồi thử lại.",
      generic: "Không lưu được ảnh. Hãy thử lại.",
    },
    heading: "Ảnh của cây này",
    loadError: "Không tải được ảnh của cây.",
    offlineNotice:
      "Không hiện được ảnh khi không có kết nối. Các phần khác của trang vẫn dùng được.",
    emptyHidden:
      "Ảnh loài trên mạng đang bị ẩn với cây này. Hãy thêm ảnh bên dưới, hoặc chọn “Hiện ảnh trên mạng” ở trên để hiện lại.",
    emptyUsingOnline:
      "Chưa ai thêm ảnh cho cây này nên ảnh ở trên lấy từ trên mạng. Hãy thêm ảnh để dùng thay.",
    emptyNone: "Cây này chưa có ảnh. Hãy thêm ảnh bên dưới để ai cũng nhận ra.",
    stripAria: "Ảnh của {plant}",
    mainPictureBadge: "{kind} · Ảnh chính",
    addLegend: "Thêm ảnh",
    saving: "Đang lưu ảnh…",
    fromBatchesHeading: "Ảnh từ các lô cây",
    fromBatchesAria: "Ảnh từ các lô {plant}",
    batchPhotoAlt: "{plant}, lô {code}",
    batchLabel: "Lô {code}",
    batchLabelWithStage: "Lô {code} · {stage}",
    dialogAria: "Ảnh {plant}",
    captionLabel: "Ảnh này chụp gì? (Có thể để trống.)",
    kindLabel: "Loại ảnh",
    saveCaptionButton: "Lưu chú thích và loại ảnh",
    captionSaved: "Đã lưu chú thích và loại ảnh.",
    captionSaveFailed:
      "Không lưu được chú thích. Hãy đóng ảnh này rồi thử lại.",
    captionSaveOffline:
      "Không lưu được chú thích. Hãy kiểm tra kết nối rồi thử lại.",
    isMainNotice: "Đây là ảnh chính của cây.",
    useAsMain: "Dùng làm ảnh chính",
    makeMainFailed: "Không đặt được làm ảnh chính. Hãy thử lại.",
    makeMainOffline:
      "Không đặt được làm ảnh chính. Hãy kiểm tra kết nối rồi thử lại.",
    removeOnlyConfirm:
      "Bỏ ảnh này? Đây là ảnh duy nhất của cây và không thể khôi phục.",
    removeMainConfirm:
      "Bỏ ảnh này? Đây là ảnh chính của cây, nên ảnh mới nhất trong các ảnh còn lại sẽ thay thế. Không thể khôi phục ảnh này.",
    removeConfirm: "Xóa ảnh này? Ảnh sẽ không thể khôi phục.",
    removeButton: "Xóa ảnh này",
    removeFailed: "Không bỏ được ảnh. Hãy thử lại.",
    removeOffline: "Không bỏ được ảnh. Hãy kiểm tra kết nối rồi thử lại.",
  },
  plantSearch: {
    defaultLabel: "Bạn trồng cây gì?",
    placeholder: "Oải hương, mao địa hoàng…",
    searching: "Đang tìm trong danh sách cây…",
    onlineUnavailable:
      "Hiện không truy cập được danh sách cây trên mạng, nên chỉ hiện các cây đã lưu.",
    yourPlants: "Cây của bạn",
    recentPlants: "Cây gần đây",
    inYourSeedStore: "Trong Kho hạt giống của bạn",
    unlinkedPacketBadge: "Chưa liên kết với cây nào",
    otherPlants: "Cây khác",
    genusOnly: "Chỉ chi",
    nothingFound: "Không tìm thấy gì cho “{query}”.",
    addByHand: "Không có trong danh sách? Thêm bằng tay",
    commonNameLabel: "Tên thường gọi",
    commonNameRequired: "Hãy nhập tên thường gọi của cây này.",
    varietyLabel: "Giống (nếu có)",
    botanicalNameLabel: "Tên khoa học (nếu biết)",
    addThisPlant: "Thêm cây này",
    searchInstead: "Tìm kiếm thay vào đó",
  },
  plantCreation: {
    conditionalHerbVatNote:
      "Oải hương, nguyệt quế, cúc La Mã, ngưu tất hương và tía tô đất chỉ được thuế suất 0% khi được trồng và bán làm rau thơm nấu ăn trong từng chậu riêng dưới 2 lít; ngoài ra, cây nguyệt quế phải cao không quá 50 cm và không cắt tỉa tạo dáng. Hãy hỏi kế toán nếu bán làm cây cảnh, trong chậu lớn hơn hoặc bán nguyệt quế cao hơn hay có tạo dáng.",
  },
  familyTree: {
    ranks: {
      kingdom: "Giới",
      phylum: "Ngành",
      class: "Lớp",
      order: "Bộ",
      family: "Họ",
      genus: "Chi",
      species: "Loài",
    },
    heading: "Cây phân loại",
    loading: "Đang tìm cây phân loại…",
    loadFailed:
      "Hiện không tải được cây phân loại. Các phần khác của trang vẫn dùng được.",
    unlinkedManage:
      "Cây này chưa được ghép với loài nào nên chưa hiện được cây phân loại. Hãy tìm cây ở mục “Tìm thông tin cây này” bên dưới.",
    unlinkedStaff:
      "Cây này chưa được ghép với loài nào nên chưa hiện được cây phân loại. Chủ vườn có thể ghép ở trang này.",
    unavailable:
      "Hiện không truy cập được thông tin cây trên mạng nên chưa có cây phân loại. Hãy xem lại sau.",
    noClassification:
      "Không tìm thấy cây này trong bảng phân loại trên mạng nên không có cây phân loại để hiện.",
    introWithRelatives:
      "Đây là vị trí của cây này giữa các loài cây khác. Các cây họ hàng trong vườn nằm trên các nhánh.",
    introNoRelatives:
      "Đây là vị trí của cây này giữa các loài cây khác, từ nhóm rộng đến chính cây này.",
    thisPlant: "Cây này",
    hideBroader: "Ẩn các nhóm rộng hơn",
    showBroader: "Hiện các nhóm rộng hơn",
    broaderAria: "Các nhóm rộng hơn, từ {rank} trở xuống",
    treeAria:
      "Cây phân loại, từ {rank} đến cây này và các cây họ hàng trong vườn",
    hidePlantsOfSpecies: {
      other: "Ẩn {count} cây thuộc loài này",
    },
    showPlantsOfSpecies: {
      other: "Hiện {count} cây thuộc loài này",
    },
    hidePlantsInRank: {
      other: "Ẩn {count} cây trong {rank} này",
    },
    showPlantsInRank: {
      other: "Hiện {count} cây trong {rank} này",
    },
    showFirstOfSpecies: "Chỉ hiện {count} cây đầu tiên thuộc loài này",
    showAllOfSpecies: "Hiện cả {count} cây thuộc loài này",
    showFirstInRank: "Chỉ hiện {count} cây đầu tiên trong {rank} này",
    showAllInRank: "Hiện cả {count} cây trong {rank} này",
    matchedToHigherRank:
      "Cây này được ghép với {rank} chứ không phải một loài, nên cây phân loại dừng ở {rank}.",
    noRelativesAtNursery:
      "Trong vườn chưa có cây nào khác họ hàng với cây này.",
    noRelativesInFamily: "Trong vườn chưa có cây nào khác thuộc họ này.",
    hideDistant: "Ẩn các cây họ hàng xa hơn",
    showDistant: {
      other: "Hiện thêm {count} cây họ hàng xa hơn",
    },
    credits:
      "Phân loại lấy từ GBIF Backbone Taxonomy, được chia sẻ theo giấy phép CC BY 4.0. Tên thường gọi lấy từ iNaturalist.",
    seeGbif: "Xem GBIF Backbone Taxonomy",
    goToINaturalist: "Tới iNaturalist",
  },
  batchWhere: {
    heading: "Đang ở đâu",
    noPlaceRecorded: "Chưa ghi vị trí",
    loadFailed: "Hiện không tải được vị trí các khay của lô này. Hãy thử lại.",
    placesFromDevice:
      "Hiện không tải được các vị trí mới nhất, nên đây là danh sách lưu gần nhất trên thiết bị.",
    chooseDestination: "Hãy chọn nơi chuyển tới.",
    movedWaiting: "Đã chuyển {code} tới {place}",
    movedDone: "Đã chuyển {code} tới {place}.",
    moveToLabel: "Chuyển tới",
    choosePlaceholder: "Chọn…",
    moveIt: "Chuyển khay",
    move: "Di chuyển",
    savedStraightAway: "Việc di chuyển được lưu ngay.",
  },
  healthCheck: {
    titles: {
      step1: "Bạn kiểm tra ở đâu?",
      step2: "Bạn phát hiện thấy gì?",
      step3: "Kiểm tra và lưu",
    },
    helpTopic: "lần kiểm tra sức khỏe cây",
    choices: {
      Clear: "Không có vấn đề",
      MinorProblem: "Vấn đề nhỏ",
      Suspected: "Tôi nghi có sâu bệnh nghiêm trọng phải khai báo",
    },
    shortChoices: {
      Clear: "Không có vấn đề",
      MinorProblem: "Vấn đề nhỏ",
      Suspected: "Nghi sâu bệnh nghiêm trọng",
    },
    changeTrayAria: "Đổi {code}",
    needsNoteTag: "Cần ghi chú",
    everyTrayLegend: "Tất cả khay cùng lúc",
    everyTrayCaption:
      "Chọn cùng một câu trả lời cho mọi khay, rồi sửa những khay khác biệt.",
    sharedNoteLabel: "Ghi chú cho mọi khay chưa có ghi chú",
    sharedNotePlaceholder: "Ví dụ: rệp trên khắp giàn",
    useSharedNoteButton: {
      other: "Dùng ghi chú này cho {count} khay",
    },
    typeNoteFirst: "Hãy nhập ghi chú ở trên trước.",
    eachTrayLegend: "Bạn thấy gì ở từng khay",
    trayGroupAria: "Bạn thấy gì ở {code}",
    whatDidYouSee: "Bạn đã thấy gì ở {code}?",
    minorPlaceholder: "Ví dụ: rệp trên chồi non",
    suspectedPlaceholder: "Ví dụ: cháy mép lá ở vài cây",
    scanNotFound:
      "Không tìm thấy vị trí có khay cho nhãn đó. Hãy kiểm tra nhãn hoặc chọn vị trí bên dưới.",
    missingNoteOnTray: "Hãy ghi lại những gì bạn thấy ở khay này.",
    missingNotesSummary: "Hãy ghi lại những gì bạn thấy ở {trays}.",
    loadFailed:
      "Không tải được các vị trí và khay. Hãy kiểm tra sóng rồi thử lại.",
    loading: "Đang tìm các vị trí và khay.",
    noPlacesWithTrays:
      "Không vị trí nào của bạn có khay nên chưa có gì để kiểm tra. Hãy chuyển một khay tới vị trí nào đó rồi bắt đầu kiểm tra lại.",
    choosePlacesIntro:
      "Chọn các vị trí bạn kiểm tra. Mỗi vị trí gồm cả khay ở những vị trí bên trong nó.",
    wholeSiteWarning:
      "Bạn đã chọn cả khu đất. Kiểm tra từng nhà kính, nhà màng hoặc giàn một sẽ dễ xem kỹ từng khay hơn.",
    scanPlaceLabel: "Quét nhãn vị trí",
    placeCodePlaceholder: "Mã vị trí",
    addPlaceButton: "Thêm vị trí này",
    findPlaceLabel: "Không có nhãn? Tìm vị trí",
    placeNamePlaceholder: "Tên vị trí",
    placesLegend: "Vị trí có khay",
    dueHeading: "Đến hạn kiểm tra",
    otherPlacesHeading: "Vị trí khác",
    tickAllDue: "Chọn tất cả",
    untickAllDue: "Bỏ chọn tất cả",
    traysDue: {
      other: "{count} khay đến hạn",
    },
    includedWithParent: "Đã gồm trong {parent}.",
    inParent: "Trong {parent}",
    traysCount: {
      other: "{count} khay",
    },
    noMatchingPlace: "Không có vị trí có khay nào khớp với “{query}”.",
    checkingInPlaces: {
      other: "Bạn đang kiểm tra {count} khay ở {places}.",
    },
    existingHoldNote:
      "Khay đang bị tạm giữ kiểm dịch thực vật vẫn bị giữ cho đến khi chủ vườn ghi việc thanh tra cho phép ở trang của khay đó.",
    guideSummary: "Cần xem gì khi kiểm tra sức khỏe cây",
    guideBody:
      "Xem mặt dưới lá, thân và ngọn có bị héo, cháy lá, chết cành, u bướu, rệp sáp, bọ phấn trắng, bọ trĩ hoặc đốm lạ không. Với các ký chủ Xylella nguy cơ cao (như oải hương, hương thảo, ô liu, trúc đào và Polygala), hãy chú ý cháy lá, chết cành và tìm ve sầu bọt.",
    guideScorchAlt: "Cháy mép lá trúc đào",
    guideScorchCaption: "Cháy lá",
    guideDiebackAlt: "Chết cành trên cây ô liu",
    guideDiebackCaption: "Chết cành",
    guideSpittlebugAlt: "Ve sầu bọt trên thân cây",
    guideSpittlebugCaption: "Ve sầu bọt (vật truyền bệnh)",
    noTraysInChosen: "Không có khay nào để kiểm tra ở các vị trí đã chọn.",
    reviewAria: "Bạn đã thấy gì",
    suspectedLabel: "Nghi có sâu bệnh nghiêm trọng phải khai báo:",
    minorLabel: "Vấn đề nhỏ:",
    lookedAtPlantsCheckbox: "Tôi đã xem các cây ở những vị trí này.",
    aphaOwnerNotice: {
      other:
        "{count} khay bạn báo sẽ bị tạm giữ kiểm dịch thực vật. Hãy cách ly cây. Không di chuyển, bán hay phun thuốc, bón phân nếu không có chỉ dẫn của APHA. Hãy báo ngay cho APHA những gì bạn thấy theo số 0300 1000 313.",
    },
    aphaGuidanceLink: "Mở hướng dẫn khai báo APHA",
    aphaStaffNotice: {
      other:
        "{count} khay bạn báo sẽ bị tạm giữ kiểm dịch thực vật. Hãy cách ly cây. Không di chuyển, bán hay phun thuốc, bón phân, và báo ngay cho chủ vườn để báo APHA theo số 0300 1000 313.",
    },
    cancelWithFindings:
      "Nếu rời đi bây giờ, những gì bạn đã ghi sẽ không được lưu. Bỏ lần kiểm tra này?",
    cancelEmpty: "Chưa có gì được lưu. Rời khỏi lần kiểm tra sức khỏe cây này?",
    keepChecking: "Tiếp tục kiểm tra",
    discardCheck: "Bỏ lần kiểm tra",
    saveCheckButton: {
      other: "Lưu lần kiểm tra {count} khay",
    },
    savingCheckStatus: "Đang lưu lần kiểm tra.",
    checkingCountStatus: {
      other: "Bạn đang kiểm tra {count} khay.",
    },
    choosePlaceStatus: "Hãy chọn ít nhất một vị trí để tiếp tục.",
    confirmLookedStatus:
      "Hãy đánh dấu ô ở trên để xác nhận bạn đã xem cây trước khi lưu.",
    trayNotFoundError:
      "Không tìm thấy khay này. Có thể khay đã được dọn trống hoặc di chuyển sau khi mở danh sách.",
    traySaveFailedError:
      "Không lưu được lần kiểm tra của khay này. Hãy xem lại ghi chú rồi thử lại.",
    trayOfflineError: "Không có kết nối nên khay này chưa được lưu.",
    resultSaved: {
      other: "Đã lưu lần kiểm tra sức khỏe cây cho {count} khay.",
    },
    resultMinor: {
      other: "Đã ghi {count} vấn đề nhỏ.",
    },
    resultHeldOwner: {
      other:
        "{count} khay hiện bị tạm giữ kiểm dịch thực vật, hãy báo APHA theo số 0300 1000 313.",
    },
    resultHeldStaff: {
      other:
        "{count} khay hiện bị tạm giữ kiểm dịch thực vật, hãy báo ngay cho chủ vườn để báo APHA.",
    },
    resultLeft: {
      other:
        "{count} khay chưa lưu được và vẫn còn trong danh sách. Hãy thử lại khi có sóng.",
    },
    summaryAllClear: {
      other: "Đã kiểm tra {count} khay: không có vấn đề.",
    },
    summaryWithFindings: {
      other: "Đã kiểm tra {count} khay: {findings}.",
    },
    summaryClearPart: "{count} không có vấn đề",
    summaryMinorPart: {
      other: "{count} vấn đề nhỏ ({details})",
    },
    summarySuspectedPart: {
      other:
        "{count} trường hợp nghi có sâu bệnh nghiêm trọng phải khai báo ({details})",
    },
    findingOnTraysCount: {
      other: "{note} ở {count} khay",
    },
    findingOnLabels: "{note} ở {labels}",
  },
  linkBatch: {
    steps: {
      chooseSource: "Chọn nguồn gốc",
      pickPacketOrInvoice: "Chọn gói hạt hoặc hóa đơn",
      chooseInvoiceLine: "Chọn dòng hóa đơn",
      chooseSeedPacket: "Chọn gói hạt",
      details: "Chi tiết",
      amountAndDetails: "Số lượng và thông tin",
      checkAndLink: "Kiểm tra và liên kết",
    },
    sectionAria: "Liên kết nguồn gốc của lô {code}",
    heading: "Liên kết lô {code}",
    intro:
      "{plant} · Liên kết lô này với gói hạt trong Kho hạt giống hoặc hóa đơn nhà cung cấp để chi phí và dữ liệu hộ chiếu đi cùng nhau.",
    stepsAria: "Các bước liên kết lô",
    loading: "Đang tải Kho hạt giống và hóa đơn nhà cung cấp…",
    batchLoadFailed: "Hiện không tải được thông tin của lô này. Hãy thử lại.",
    step1Heading: "Lô này từ đâu tới?",
    seedStoreTitle: "Kho hạt giống",
    seedStoreDescription:
      "Liên kết khay này với gói hoặc lô đã có trong Kho hạt giống. Chi phí và số lượng còn lại sẽ tự cập nhật.",
    invoiceLineTitle: "Dòng hóa đơn nhà cung cấp",
    invoiceLineBoughtInDescription:
      "Liên kết thẳng các cây mua về này với dòng hóa đơn nhà cung cấp.",
    invoiceLineSeedDescription:
      "Liên kết thẳng với một dòng hóa đơn hạt giống cũ không có trong Kho hạt giống.",
    step2SeedHeading: "Chọn gói hạt",
    step2InvoiceHeading: "Chọn dòng hóa đơn nhà cung cấp",
    filterLabel: "Lọc",
    filterSeedPlaceholder: "Tìm theo cây, nhà cung cấp hoặc số lô",
    filterInvoicePlaceholder:
      "Tìm theo nhà cung cấp, mã tham chiếu hoặc mặt hàng",
    stockLoadFailed: "Hiện không tải được Kho hạt giống. Hãy thử lại.",
    noMatchingStock:
      "Không tìm thấy gói hạt phù hợp với {plant} trong Kho hạt giống. Hãy thêm hóa đơn nhà cung cấp hoặc gói hạt trước rồi quay lại đây.",
    stockBoughtMeta: "{remaining} · đã mua {bought}",
    lotSuffix: "Lô {reference}",
    purchasesLoadFailed:
      "Hiện không tải được hóa đơn nhà cung cấp. Hãy thử lại.",
    noMatchingLines:
      "Không tìm thấy dòng hóa đơn phù hợp. Hãy kiểm tra xem hóa đơn đã được ghi đúng loại mặt hàng chưa.",
    netCostMeta: "{amount} chưa VAT",
    step3InvoiceHeading: "Xác nhận thông tin",
    step3SeedHeading: "Xác nhận số lượng và thông tin",
    seedUsedLabel:
      "Đã dùng bao nhiêu hạt cho lô này? (không bắt buộc, đơn vị: {unit})",
    derivedFromSowing: "Tính từ cách gieo lô này ({summary}). Hãy sửa nếu cần.",
    seedsCountFallback: {
      other: "{count} hạt",
    },
    allLeftPreset: "Toàn bộ phần còn lại ({amount})",
    halfLeftPreset: "Còn một nửa ({amount})",
    notSure: "Không chắc",
    fillMissingDetailsLabel:
      "Điền nhà cung cấp, số lô/mã hoặc hạn gieo còn trống của lô này từ nguồn đã liên kết.",
    replaceSupplierLabel:
      "Đổi nhà cung cấp hiện tại của lô này thành {supplier} cho khớp với hóa đơn.",
    step4Heading: "Kiểm tra trước khi liên kết",
    batchFact: "Lô cây",
    seedPacketFact: "Gói hạt giống",
    amountUsedFact: "Lượng đã dùng",
    amountNotSpecified: "Không ghi (số lượng giữ nguyên)",
    supplierInvoiceFact: "Hóa đơn nhà cung cấp",
    invoiceLineFact: "Dòng hóa đơn",
    fillMissingFact: "Điền thông tin còn thiếu",
    keepBatchAsIs: "Không, giữ nguyên lô",
    historyNote:
      "Liên kết này được giữ trong lịch sử chỉnh sửa của lô để hồ sơ truy xuất và hộ chiếu thực vật luôn đầy đủ.",
    linking: "Đang liên kết…",
    linkThisBatch: "Liên kết lô này",
    onlySeedBatches:
      "Chỉ các lô gieo từ hạt mới liên kết được với Kho hạt giống.",
    onlyOwnerInvoice:
      "Chỉ chủ vườn mới liên kết thẳng được với hóa đơn nhà cung cấp.",
    chooseSeedPacketFirst: "Hãy chọn gói hạt trước khi tiếp tục.",
    chooseInvoiceLineFirst:
      "Hãy chọn dòng hóa đơn nhà cung cấp trước khi tiếp tục.",
    positiveAmountError:
      "Hãy nhập lượng đã dùng lớn hơn 0 (ít nhất 0.001), hoặc để trống nếu không chắc.",
    onlyAmountLeft: {
      other: "Mục đó trong Kho hạt giống chỉ còn {amount}.",
    },
    linkedSeedDone: "Lô {code} đã được liên kết với Kho hạt giống.",
    linkedInvoiceDone: "Lô {code} đã được liên kết với hóa đơn nhà cung cấp.",
    refusals: {
      AlreadyLinked: "Lô này đã được liên kết với một nguồn.",
      CuttingsCannotLink:
        "Các lô cành giâm lấy từ cây mẹ nên không liên kết được với Kho hạt giống hay hóa đơn nhà cung cấp.",
      SeedProvenanceCycle:
        "Hãy chọn hạt thu từ lô khác. Hạt này thu từ chính lô này hoặc từ lô nhân ra từ nó.",
      PlantMismatch: "Gói hạt đó ghi cho cây khác với lô này.",
      SeedStockDiscarded:
        "Gói hạt đó đã được đánh dấu là bỏ nên không liên kết được.",
      ExceedsRemainingSeed:
        "Số đó nhiều hơn lượng hạt còn lại trong Kho hạt giống. Hãy nhập số nhỏ hơn hoặc để trống.",
      UseSeedStock:
        "Dòng hóa đơn đó đã có gói hạt trong Kho hạt giống. Hãy liên kết với Kho hạt giống.",
      SourceKindMismatch:
        "Nguồn đó không khớp với việc lô này được gieo từ hạt hay mua về.",
      SupplierMismatch:
        "Lô này đang có nhà cung cấp khác. Hãy đánh dấu ô để đổi theo hóa đơn, hoặc chọn đúng hóa đơn nhà cung cấp.",
      generic: "Hiện không liên kết được lô này. Hãy thử lại.",
    },
  },
  supplierRegistrations: {
    passportLabel: "Số hộ chiếu thực vật của {supplier}",
    passportPlaceholder: "GB 123456",
    otherLabel: "Số đăng ký khác",
    otherPlaceholder: "Tiêu chuẩn hạt giống: 12345",
    savedStraightAway: "Được lưu ngay cho {supplier}.",
    saveNumbers: "Lưu các số",
    passportSummary: "Số hộ chiếu {number}.",
    noneYet: "Chưa có số đăng ký nào của {supplier}.",
    changeNumbers: "Sửa các số",
    addNumbers: "Thêm số",
    saveFailed: "Không lưu được các số đó. Hãy rút ngắn lại.",
    saveOffline: "Không lưu được các số đó. Hãy kiểm tra kết nối.",
  },
  seedPlantPicker: {
    defaultLabel: "Cây trồng",
    defaultSearchLabel: "Tìm trong cây của bạn hoặc thêm từ danh mục cây",
    matchedPlantFallback: "Cây đã ghép",
    keepCurrentPlant: "Giữ cây hiện tại",
    changePlant: "Sửa cây",
    archivedHint:
      "Trước đây liên kết với {name}, nay đã lưu trữ. Hãy chọn cây đang dùng bên dưới hoặc để trống.",
    addingToCatalogue: "Đang thêm cây vào danh mục của bạn…",
    confirmNewTitle: "Xác nhận thông tin cây mới này",
    loadingSuggestions: "Đang tìm gợi ý trồng trọt…",
    suggestionsFound: "Đã tìm thấy gợi ý trồng trọt và sẽ lưu cùng cây này.",
    commonNameLabel: "Tên thường gọi",
    commonNameRequired: "Hãy nhập tên thường gọi của cây này.",
    varietyLabel: "Giống (tùy chọn)",
    varietyPlaceholder: "ví dụ: Mammoth Mixed",
    botanicalLabel: "Tên khoa học (không bắt buộc)",
    botanicalPlaceholder: "ví dụ: Lathyrus odoratus",
    categoryLabel: "Nhóm cây (không bắt buộc)",
    categoryPlaceholder: "ví dụ: cây một năm, cây lâu năm, rau",
    vatRateLabel: "Thuế suất VAT khi bán",
    vatStandard: "Thuế suất chuẩn",
    vatReduced: "Thuế suất giảm",
    vatZero: "Không VAT (thuế suất 0%)",
    addAndSelect: "Thêm và chọn cây",
    backToSearch: "Quay lại tìm kiếm",
    archivedConflict:
      "Cây đó đã được lưu trữ trong danh sách của bạn. Hãy nhờ chủ vườn khôi phục, hoặc chọn cây khác.",
    addSpeciesFailed: "Hiện không thêm được cây đó. Hãy thử lại.",
    alreadyOnList:
      "Cây đó đã có trong danh sách của bạn. Hãy quay lại tìm kiếm và chọn cây đó.",
    saveManualFailed: "Không lưu được cây đó. Hãy kiểm tra tên rồi thử lại.",
  },
  editBatch: {
    title: "Sửa lô {code}",
    checkTitle: "Kiểm tra các thay đổi",
    stepsAria: "Các bước sửa lô cây",
    steps: {
      step1: "Thông tin chính của lô",
      step2: "Ngày bắt đầu và số lượng",
      step3: "Nhà cung cấp, số lô và nguồn gốc",
      step4: "Kiểm tra thay đổi",
    },
    sources: {
      SeedLot: "Hạt giống",
      BoughtIn: "Cây mua vào",
      Cuttings: "Cành giâm",
    },
    whenAsked: {
      SeedLot: "Gieo khi nào?",
      BoughtIn: "Cây về khi nào?",
      Cuttings: "Cắt cành giâm khi nào?",
    },
    whenAskedRoughly: {
      SeedLot: "Gieo vào khoảng khi nào?",
      BoughtIn: "Cây về vào khoảng khi nào?",
      Cuttings: "Cắt cành giâm vào khoảng khi nào?",
    },
    changes: {
      plant: "Cây trồng",
      source: "Nguồn",
      started: "Ban đầu",
      howMany: "Bao nhiêu",
      supplier: "Nhà cung cấp",
      lotOrReference: "Số lô hoặc mã",
      motherPlant: "Cây mẹ",
      seedSown: "Hạt đã gieo",
      sowBy: "Gieo trước",
      originCountry: "Nước xuất xứ",
      seedUsed: "Hạt đã dùng",
      purpose: "Mục đích",
      notKnown: "Không rõ",
      notSet: "Chưa đặt",
    },
    thisBatchFallback: "lô này",
    notFound: "Không tìm thấy lô này.",
    loadFailed: "Hiện không tải được lô đó. Hãy thử lại.",
    lookupFailedPlants:
      "Không tải được danh sách cây cho lô này nên chưa sửa được cho đến khi tải xong.",
    lookupFailedSuppliers:
      "Không tải được nhà cung cấp cho lô này nên chưa sửa được cho đến khi tải xong.",
    lookupFailedBoth:
      "Không tải được cây và nhà cung cấp cho lô này nên chưa sửa được cho đến khi tải xong.",
    suppliersRefreshFailed:
      "Hiện không cập nhật được nhà cung cấp. Hãy thử lại.",
    suppliersRefreshOffline:
      "Hiện không cập nhật được nhà cung cấp. Hãy kiểm tra kết nối rồi thử lại.",
    latestCheckFailed:
      "Hiện không kiểm tra được thông tin mới nhất của lô. Hãy thử lại.",
    step1Intro:
      "Sửa tên cây hoặc cách bắt đầu lô, chuyển khay, hoặc thêm ảnh gói hạt và nhãn. Ảnh và việc di chuyển khay được lưu ngay.",
    photosSavedNote: "Ảnh được lưu ngay khi chụp.",
    plantLabel: "Cây trồng",
    otherWorkRecordedSource:
      "Đã ghi thêm công việc khác cho các cây này nên không đổi được cách bắt đầu.",
    motherPlantLockedSource:
      "Các cành giâm này đã liên kết với cây mẹ nên không đổi được tên cây và cách bắt đầu.",
    uncountedLockedSource:
      "Các hạt này được gieo mà không đếm nên không đổi được cách bắt đầu ở đây.",
    purposeLegend: "Các cây này để làm gì?",
    step2Intro: "Sửa ngày bắt đầu lô và số hạt hoặc số cây.",
    howMuchSeedLegend: "Đã gieo bao nhiêu hạt?",
    aboutHowManySeedsLabel: "Khoảng bao nhiêu hạt",
    gramsOfSeedLabel: "Số gam hạt",
    wholePacketsLabel: "Bao nhiêu gói nguyên? (không bắt buộc)",
    packetSaysLabel: "Trên gói ghi gì? (không bắt buộc)",
    sownWithoutCountingNote:
      "Hạt được gieo mà không đếm, nên số lượng sẽ có khi đếm lúc nảy mầm hoặc lúc tách cấy.",
    quantityWillClearWarning:
      "Số lượng của khay ({quantity}) sẽ bị xóa, và khay hiện là chưa đếm cho đến khi có người đếm.",
    iDontKnow: "Tôi không biết",
    howManySeedsWentIn: "Đã gieo bao nhiêu hạt",
    howManyToStartWith: "Số lượng ban đầu",
    otherWorkUncountedHint:
      "Đã ghi thêm công việc khác từ khi gieo nên ngày gieo chỉ có thể lùi sớm hơn. Bạn vẫn sửa được lượng hạt đã gieo và lượng lấy từ Kho hạt giống.",
    otherWorkStartedWithHint:
      "Lô này bắt đầu với {quantity}. Từ đó đã ghi thêm công việc khác nên ngày chỉ có thể lùi sớm hơn, còn cách bắt đầu và số lượng giữ nguyên. Hãy dùng “Đếm” để sửa số lượng.",
    otherWorkUnknownDateHint:
      "Lô này được nhập với {quantity}. Từ đó đã ghi thêm công việc khác nên cách bắt đầu và số lượng giữ nguyên. Hãy dùng “Đếm” để sửa số lượng.",
    noStartEventHint:
      "Lô này không bắt đầu từ gieo hạt, nhập cây hay cành giâm, nên không đổi được cách bắt đầu, ngày và số lượng ở đây.",
    usedFromSeedStoreLabel: "Đã dùng từ Kho hạt giống ({unit})",
    leaveBlankIfNotSure: "Để trống nếu không chắc",
    currentSeedBalance: "Hiện còn trong Kho hạt giống: {balance}.",
    wholePacketPreset: "Cả gói ({amount})",
    halfPacketPreset: "Nửa gói (0.5)",
    notSure: "Không chắc",
    step3CuttingsIntro:
      "Ghi cây mẹ và nước xuất xứ cho hồ sơ truy xuất của lô này.",
    step3OtherIntro:
      "Ghi nhà cung cấp, số lô hoặc mã, hạn gieo và nước xuất xứ để sau này truy xuất được lô cây này.",
    motherPlantLockedNote:
      "Các cành giâm này lấy từ {mother} và vẫn gắn với cây mẹ đó.",
    motherPlantLabel: "Cây mẹ",
    supplierLabel: "Nhà cung cấp",
    notListed: "Không có trong danh sách",
    lotOrReferenceLabel: "Số lô hoặc mã",
    lotOrReferenceHint:
      "Hãy chép số lô trên gói để truy xuất được hạt khi có vấn đề.",
    originCountryLabel: "Nước xuất xứ",
    somewhereElse: "Nơi khác…",
    originCountryHint:
      "Đây là nơi hạt hoặc cây được trồng. Thông tin có trên gói hạt hoặc nhãn của nhà cung cấp.",
    twoLetterCodeLabel: "Mã nước gồm hai chữ cái, ví dụ NL",
    boughtInNeedsSupplier:
      "Cây mua về cần có nhà cung cấp để sau này truy xuất được.",
    notLinkedHeading:
      "Chưa liên kết với Kho hạt giống hay hóa đơn nhà cung cấp",
    notLinkedBody:
      "Nối lô cây này với gói hạt trong Kho hạt giống hoặc hóa đơn nhà cung cấp để điền chi phí và nguồn gốc.",
    sayWhereItCameFrom: "Cho biết lô cây đến từ đâu",
    skipOptionalDetails: "Bỏ qua phần không bắt buộc",
    checkTheChanges: "Kiểm tra các thay đổi",
    nothingChanged: "Không có gì thay đổi.",
    onlyPhotosChanged: {
      other: "Đã lưu ảnh. Không có gì khác thay đổi.",
    },
    backToBatch: "Quay lại lô cây",
    correctionsKeptNote:
      "Các chỉnh sửa này được giữ kèm tên bạn và hiện trong báo cáo truy xuất của lô.",
    keptReceivedPassports: {
      other:
        "{count} hộ chiếu nhận được giữ nguyên nội dung đã in; hãy thêm hộ chiếu mới nếu cây đi kèm hộ chiếu khác.",
    },
    keptSplitBatches: {
      other: "{count} lô tách ra từ lô này giữ thông tin riêng.",
    },
    saveChanges: "Lưu thay đổi",
    changeSomethingElse: "Sửa thêm mục khác",
    savedDone: "Đã sửa lô {code}",
    errors: {
      aboutRange:
        "Hãy nhập số hạt nguyên từ 1 đến 1,000,000 trước khi tiếp tục.",
      gramsRange:
        "Hãy nhập khối lượng hạt tính bằng gam, lớn hơn 0 và tối đa 10,000.",
      packetSaysMax: "Nội dung trên gói không được quá 200 ký tự.",
      wholePacketsRange:
        "Hãy nhập số gói nguyên từ 1 đến 1,000,000 trước khi tiếp tục.",
      seedUsedPositive:
        "Hãy nhập lượng hạt đã dùng lớn hơn 0 (ít nhất 0.001), hoặc chọn “Không chắc”.",
      quantityRange:
        "Hãy nhập số nguyên từ 1 đến 1,000,000 trước khi tiếp tục.",
      sayHowManySeedsContinue:
        "Hãy cho biết đã gieo bao nhiêu hạt trước khi tiếp tục.",
      sayHowManySeedsSave: "Hãy cho biết đã gieo bao nhiêu hạt.",
      twoLetterCountry: "Hãy nhập mã nước gồm hai chữ cái, ví dụ NL.",
      motherMax: "Tên cây mẹ không được quá 200 ký tự.",
      referenceMax: "Số lô hoặc mã không được quá 200 ký tự.",
      countInsteadSeed:
        "Khay này đã có thêm công việc khác từ khi gieo nên không đổi được giữa đã đếm và chưa đếm. Hãy dùng “Đếm” ở khay để nhập số lượng.",
      countInsteadOther: "Hãy cho biết số lượng ban đầu.",
      linkedSource:
        "Lô này đã liên kết với gói hạt hoặc hóa đơn nhà cung cấp nên tên cây và loại nguồn gốc phải khớp với liên kết đó.",
      seedOnly:
        "Thao tác đó sẽ để khay nằm trong kho hoặc hộp hạt giống. Hãy chuyển khay tới nhà kính, giàn ươm hoặc luống trước.",
      onSite:
        "Như vậy khay sẽ nằm ngay trên khu đất, điều này không được. Hãy chuyển khay vào nhà kính, giàn hoặc luống trước.",
      exceedsRemainingSeed:
        "Số đó nhiều hơn lượng hạt còn trong Kho hạt giống. Hãy kiểm tra số còn lại của gói hoặc nhập số nhỏ hơn.",
      seedStockClosed:
        "Lô hạt này đã được đánh dấu là hết hoặc đã bỏ nên không sửa được lượng đã dùng.",
      batchHasSales: "Lô này đã có ghi bán hàng nên phải giữ mục đích để bán.",
      batchHasIssuedPassports:
        "Lô này đã có hộ chiếu thực vật cấp cho khách nên phải giữ mục đích để bán.",
      batchIsReady:
        "Lô này đang được đánh dấu sẵn sàng bán. Hãy hoàn tác bước đó ở khay trước khi đổi mục đích.",
      startLocked:
        "Đã ghi thêm công việc khác cho các cây này nên không đổi được cách bắt đầu, ngày và số lượng. Hãy dùng “Đếm” để sửa số lượng.",
      badRequest:
        "Không lưu được. Hãy kiểm tra lượng gieo, nhà cung cấp và mã nước hai chữ cái.",
      batchMissing: "Lô đó không còn nữa.",
      saveGeneric: "Không lưu được. Hãy thử lại.",
    },
  },
  labelSheets: {
    title: "In tem nhãn trên A4",
    helpTopic: "in nhãn trên giấy A4",
    helpText:
      "In trên tờ nhãn dán A4 bằng máy in thường, nên bạn không cần máy in nhãn.",
    sentBanner:
      "Nhãn mở trong thẻ mới, sẵn sàng để in. Nếu không có gì mở ra, hãy cho phép Hortiplanner mở cửa sổ bật lên rồi tạo lại.",
    tabs: {
      trays: "Khay",
      places: "Vị trí",
      plants: "Cây",
    },
    findLabel: "Tìm",
    findTraysPlaceholder: "Tên cây, vị trí hoặc mã",
    findNamePlaceholder: "Tên",
    chooseAllShown: "Chọn tất cả {count} khay đang hiện",
    whatToPrintAria: "In gì",
    nothingToShow: "Không có gì để hiện.",
    noPlaceRecorded: "Chưa ghi vị trí",
    stickerSheetLabel: "Tờ nhãn dán",
    priceForLabel: "Giá cho",
    noPrice: "Không ghi giá",
    startAtStickerLabel: "Bắt đầu từ nhãn",
    tapFirstFreeHint: "Hoặc chạm vào nhãn trống đầu tiên trên tờ đã dùng dở.",
    stickersGridAria: "Các nhãn trên tờ",
    startAtStickerAria: "Bắt đầu từ nhãn {number}",
    copiesOfEachLabel: "Số bản mỗi nhãn",
    plainPaperOutlines: "Giấy thường: vẽ đường cắt",
    previewAlt: "Tờ nhãn đầu tiên, đúng như khi in",
    makeLabels: "Tạo nhãn",
    drawingSheet: "Đang vẽ tờ nhãn…",
    showFirstSheet: "Xem tờ đầu tiên",
    chooseSomethingToPrint: "Hãy chọn thứ cần in.",
    sheetSummary:
      "{labels} trên {sheets}. Hãy in đúng kích thước thật (100%), không chọn “vừa trang”.",
    labelCount: {
      other: "{count} nhãn",
    },
    sheetCount: {
      other: "{count} tờ",
    },
    tooManyLabels:
      "Tổng cộng {count} nhãn, mỗi lần chỉ tạo được tối đa 300. Hãy chọn ít hơn, hoặc giảm số bản.",
    needsConnection: "Tờ nhãn cần có kết nối.",
    signedOut: "Bạn đã bị đăng xuất. Hãy đăng nhập lại rồi tạo nhãn.",
    missingTarget: "Một mục đã chọn không còn nữa. Hãy quay lại và chọn lại.",
    makeFailed: "Không tạo được nhãn. Hãy thử lại.",
    failedItems: {
      sheetSizes: "cỡ tờ nhãn",
      trays: "khay",
      places: "vị trí",
      plants: "cây",
      potSizes: "cỡ chậu",
    },
    failedLoadSummary: "Hiện không tải được: {items}. Hãy thử lại.",
  },
  manyTrays: {
    sectionAria: "Làm việc với các khay đã chọn",
    chosenCount: {
      other: "Đã chọn {count} khay",
    },
    hide: "Ẩn",
    actions: "Thao tác",
    recording: "Đang ghi…",
    germinatedPrompt: {
      other:
        "Ghi {count} khay là đã nảy mầm mà không đếm? Hiện chưa đếm cây nào, nên hãy đếm từng khay sau khi có thể.",
    },
    notAllSownWarning:
      "Một số khay đã chọn không còn ở giai đoạn “Đã gieo” nên không ghi được cho chúng.",
    recordGermination: "Ghi nảy mầm",
    germinatedWaiting: "{code} đã ghi nảy mầm mà không đếm",
    germinatedDone: {
      other: "Đã ghi {count} khay nảy mầm mà không đếm",
    },
    readyPrompt: {
      other: "Đánh dấu {count} khay sẵn sàng bán?",
    },
    markReady: "Đánh dấu sẵn sàng",
    readyWaiting: "{code} đánh dấu sẵn sàng",
    readyDone: {
      other: "Đã đánh dấu {count} khay sẵn sàng",
    },
    moveLabel: {
      other: "Chuyển {count} khay tới",
    },
    noPlacesSaved:
      "Chưa có vị trí nào lưu trên thiết bị này. Hãy kết nối lại để tải các vị trí trước khi chuyển khay.",
    placesFromDevice:
      "Hiện không tải được các vị trí mới nhất, nên danh sách này là lần lưu gần nhất trên thiết bị.",
    moveThem: "Chuyển",
    theNewPlace: "vị trí mới",
    movedWaiting: "Đã chuyển {code} tới {place}",
    movedDone: {
      other: "Đã chuyển {count} khay tới {place}",
    },
    productLabel: "Chế phẩm / Phân thuốc",
    mappLabel: "Số MAPP (không bắt buộc)",
    mappPlaceholder: "ví dụ: MAPP 19999",
    doseLabel: "Liều lượng",
    areaTreatedLabel: "Diện tích đã xử lý",
    plantsAutoRecorded: "Cây trong từng khay được ghi tự động.",
    recordTreatment: "Ghi lần xử lý",
    fillTreatmentHint:
      "Hãy điền thuốc hoặc phân, liều lượng và thứ đã xử lý, rồi bạn có thể ghi.",
    treatedWaiting: "Đã xử lý {code} bằng {product}",
    treatedDone: {
      other: "Đã ghi {product} cho {count} khay",
    },
    noteLabel: "Ghi chú",
    notePrivacyHint:
      "Ghi chú được lưu lâu dài. Vui lòng không ghi tên hoặc thông tin liên hệ của cá nhân.",
    recordNote: "Ghi chú lại",
    typeNoteFirst: "Hãy nhập ghi chú ở trên trước.",
    noteWaiting: "Ghi chú trên {code}",
    noteDone: {
      other: "Đã thêm ghi chú cho {count} khay",
    },
    lostPrompt: {
      other: "Đánh dấu mất toàn bộ cây trong {count} khay? Các khay sẽ trống.",
    },
    lostReasonLabel: "Vì sao cây bị mất?",
    lostNoteLabel: "Ghi chú (không bắt buộc)",
    lostConfirmTitle: {
      other: "Ghi mất toàn bộ cây trong {count} khay ({reason})?",
    },
    lostConfirmEmpty: {
      other: "Mọi khay đã chọn sẽ trống.",
    },
    lostConfirmWithNote: {
      other: "Ghi chú của bạn cũng được thêm vào từng khay.",
    },
    yesMarkLost: {
      other: "Đúng, ghi mất {count} khay",
    },
    goBack: "Quay lại",
    markLostButton: {
      other: "Ghi mất {count} khay",
    },
    lostWaiting: "Mất toàn bộ cây trong {code} ({reason})",
    lostDone: {
      other: "Đã ghi mất {count} khay ({reason})",
    },
    actionButtons: {
      germinated: "Đã nảy mầm",
      markReady: "Đánh dấu sẵn sàng",
      move: "Di chuyển",
      treated: "Đã xử lý",
      note: "Ghi chú",
      lost: "Hao hụt",
      printLabels: "In nhãn",
    },
    markReadyHiddenNote:
      "“Đánh dấu sẵn sàng” bị ẩn vì ít nhất một khay hoặc chậu đã chọn có cây trưng bày, để lấy hạt hoặc dùng riêng.",
    germinatedHiddenNote:
      "“Đã nảy mầm” chỉ dành cho khay còn ở giai đoạn “Đã gieo”. Để ghi, hãy bỏ chọn, chọn “Đã gieo” ở trên rồi chọn khay từ đó.",
    resultWaitingPartial: {
      other: "{count} mục trong số đó đang chờ có sóng trên thiết bị này.",
    },
    resultWaitingAll: {
      other: "Tất cả đang chờ có sóng trên thiết bị này.",
    },
    resultFailed: {
      other:
        "Không làm được cho {labels}. Hãy mở ra để xem lý do. Chỉ các khay đó vẫn được chọn.",
    },
  },
  startBatch: {
    stages: {
      findPlant: "Tìm cây",
      howMany: "Bao nhiêu?",
      whereFrom: "Từ đâu?",
      photos: "Ảnh",
      whereGoing: "Đặt ở đâu?",
      checkAndStart: "Kiểm tra và bắt đầu",
    },
    stepsAria: "Các bước tạo lô mới",
    containerKinds: {
      Tray: "Khay",
      PotGroup: "Nhóm chậu",
      BenchLot: "Nhóm cây rời trên giàn",
      GardenBed: "Luống trồng",
    },
    inContainerKind: {
      Tray: "trong khay",
      PotGroup: "trong nhóm chậu",
      BenchLot: "để rời trên giàn",
      GardenBed: "trên luống trồng",
    },
    photoChoices: {
      Packet: "Gói hạt giống",
      Label: "Nhãn",
      Packaging: "Bao bì",
      Plant: "Chính cây đó",
    },
    sources: {
      SeedLot: "Hạt giống",
      BoughtIn: "Cây mua vào",
      Cuttings: "Cành giâm",
    },
    existingStages: {
      Germinated: "Cây con",
      PottedOn: "Đang nuôi lớn",
      Ready: "Sẵn sàng bán",
    },
    whenAsked: {
      SeedLot: "Gieo khi nào?",
      BoughtIn: "Cây về khi nào?",
      Cuttings: "Cắt cành giâm khi nào?",
    },
    whenAskedAlreadyGrowing: {
      SeedLot: "Gieo vào khoảng khi nào?",
      BoughtIn: "Cây về vào khoảng khi nào?",
      Cuttings: "Cắt cành giâm vào khoảng khi nào?",
    },
    startedLabel: {
      SeedLot: "Đã gieo",
      BoughtIn: "Đã nhập",
      Cuttings: "Cành giâm đã lấy",
    },
    readFromPhotoTag: "Đọc từ ảnh",
    draftRestoredPlain: "Lô làm dở của bạn đã trở lại đúng chỗ bạn dừng.",
    draftRestoredWithWarnings: "Lô làm dở của bạn đã trở lại.",
    startAgain: "Bắt đầu lại",
    draftLoadBlocked:
      "Hiện không khôi phục được lô làm dở vì không tải được {lookups}. Bản nháp vẫn an toàn, hãy thử lại sau giây lát.",
    draftLookupNames: {
      plants: "cây",
      potSizes: "cỡ chậu",
      places: "vị trí",
      suppliers: "nhà cung cấp",
      supplierInvoices: "hóa đơn nhà cung cấp",
      motherPlants: "cây mẹ",
      seedStore: "kho hạt giống",
    },
    draftWarnings: {
      potSizeUnavailable:
        "Cỡ chậu bạn chọn không còn nữa. Hãy chọn lại nếu cần.",
      placeUnavailable:
        "Vị trí bạn chọn không còn nữa. Hãy chọn vị trí khác nếu muốn ghi nơi đặt các cây này.",
      lessSeedLeft:
        "Gói đó giờ còn ít hạt hơn. Hãy kiểm tra số lượng trước khi bắt đầu.",
      seedPacketGone:
        "Gói hạt “{description}” không còn trong Kho hạt giống. Hãy chọn gói khác hoặc tiếp tục mà không cần; các thông tin khác vẫn được giữ.",
      invoiceItemGone:
        "Không dùng được mục hóa đơn “{description}” nữa. Hãy chọn mục khác hoặc tiếp tục mà không cần; các thông tin khác vẫn được giữ.",
      supplierGone:
        "Nhà cung cấp bạn chọn không còn trong danh sách. Hãy chọn lại.",
      plantGone:
        "Cây bạn chọn không còn trong danh sách cây đang dùng. Hãy chọn cây khác; các thông tin khác vẫn được giữ.",
      motherGone:
        "Cây mẹ bạn chọn không còn trong danh sách. Hãy chọn lại nếu cần.",
      photoNotKeptOne: "Không giữ được ảnh {label}. Hãy thêm lại ở bước “Ảnh”.",
      photoNotKeptMany:
        "Không giữ được các ảnh {labels}. Hãy thêm lại ở bước “Ảnh”.",
    },
    alreadySavedWithCount: {
      other:
        "Lô này đã được lưu với {count} cây trước khi bạn thay đổi. Hãy mở lô để sửa.",
    },
    alreadySavedPlain:
      "Lô này đã được lưu trước khi bạn thay đổi. Hãy mở lô để sửa.",
    alreadySavedProduction:
      "Lô này đã được lưu trước khi bạn thay đổi. Hãy tìm trong mục Sản xuất và sửa ở đó.",
    alreadySavedUncertain:
      "Có thể lô này đã được lưu trước khi bạn thay đổi. Hãy xem “Gần đây” trong “Ghi nhận công việc” trước khi thử lại.",
    earlierBatchSavedCode:
      "Lô trước của bạn đã được lưu là {code}. Giờ bắt đầu lô mới.",
    earlierBatchSavedPlain: "Lô trước của bạn đã được lưu. Giờ bắt đầu lô mới.",
    earlierBatchCheckFailed:
      "Hortiplanner không kiểm tra được lô trước đã lưu hay chưa. Khi có sóng, hãy xem “Gần đây” trong “Ghi nhận công việc” trước khi chọn cây khác.",
    startSeparateHint: "Nếu bạn muốn có cả hai, hãy bắt đầu thêm một lô riêng.",
    openLabelButton: "Mở {code}",
    startSeparateButton: "Bắt đầu lô riêng",
    fromSeedStoreBanner: "Từ Kho hạt giống:",
    fromInvoiceBanner: "Từ hóa đơn:",
    fromSupplierInvoiceBanner: "Từ hóa đơn nhà cung cấp:",
    whereFromHeading: "Lô này từ đâu?",
    sowFromSeedStore: "Gieo từ Kho hạt giống",
    sowFromSeedStoreCount: "Gieo từ Kho hạt giống ({count})",
    fromSupplierInvoice: "Từ hóa đơn nhà cung cấp",
    fromSupplierInvoiceCount: "Từ hóa đơn nhà cung cấp ({count})",
    takeCuttings: "Lấy cành giâm",
    alreadyGrowing: "Cây tôi đang trồng sẵn",
    nothingLoaded:
      "Không tải được dữ liệu cần để bắt đầu lô. Hãy kiểm tra sóng rồi thử lại.",
    seedStoreLoadFailed:
      "Không tải được các gói trong Kho hạt giống. Hãy thử lại sau giây lát.",
    searchSeedPacketsAria: "Tìm gói hạt",
    searchSeedPacketsPlaceholder:
      "Tìm gói hạt theo cây, nhà cung cấp hoặc số lô…",
    loadingSeedStore: "Đang tải kho hạt giống…",
    noActiveSeedPackets: "Kho hạt giống chưa có gói nào đang dùng.",
    noMatchingSeedPackets: "Không có gói hạt nào khớp với tìm kiếm.",
    seedPacketsListAria: "Các gói trong Kho hạt giống",
    lotMeta: "Lô {reference}",
    sowByMeta: "Gieo trước {date}",
    invoiceLoadFailed:
      "Không tải được hóa đơn nhà cung cấp. Vui lòng thử lại sau ít phút.",
    searchInvoiceItemsAria: "Tìm mục trong hóa đơn nhà cung cấp",
    searchInvoiceItemsPlaceholder:
      "Tìm theo nhà cung cấp, số hóa đơn, cây hoặc ngày…",
    showStartedPlantLines: "Hiện các dòng cây đã có lô ({count})",
    loadingInvoices: "Đang tải hóa đơn nhà cung cấp…",
    noMatchingInvoiceItems: "Không có mục hóa đơn nào khớp với tìm kiếm.",
    noUnstartedInvoiceLines:
      "Trên các hóa đơn đã ghi chưa có dòng cây hoặc hạt nào chưa bắt đầu.",
    invoiceItemsListAria: "Các mục trong hóa đơn nhà cung cấp",
    invoiceLinePlantsCount: {
      other: "{count} cây",
    },
    invoiceLinePlantsStarted: {
      other: "{count} cây · đã bắt đầu",
    },
    seedStoreBadge: "Kho hạt giống",
    logNewInvoicePdf: "Ghi hóa đơn PDF mới",
    seedPacketCheckFailed: "Hiện không kiểm tra được gói hạt đó. Hãy thử lại.",
    seedPacketNoLongerActive:
      "Gói hạt đó không còn dùng trong Kho hạt giống. Hãy chọn dòng khác hoặc xem Kho hạt giống.",
    cuttingsBanner:
      "Bạn đang lấy cành giâm. Hãy chọn cây bên dưới để chọn cây mẹ.",
    alreadyGrowingBanner:
      "Bạn đang nhập các cây trồng sẵn. Hãy chọn cây bên dưới, rồi cho biết số lượng và giai đoạn.",
    packetSaysPlant: "Trên gói ghi là {name}. Hãy chọn cây tương ứng bên dưới.",
    unlinkedSeedStockHint:
      "Gói hạt giống này chưa liên kết với cây nào. Hãy chọn cây bên dưới hoặc tự thêm cây mới.",
    plantsLoadFailed:
      "Không tải được cây của vườn ươm. Hãy thử lại sau giây lát.",
    wikipediaSuggestions:
      "Các thông tin này lấy từ Wikipedia và được lưu cùng cây: {details}. Bạn có thể sửa trong mục “Cây”.",
    varietyLabel: "Giống (nếu có)",
    chooseDifferentPlant: "Chọn cây khác",
    matchingSeedSingle:
      "Bạn có {remaining} {plant} trong Kho hạt giống. Hạt này lấy từ đó phải không?",
    useThisPacket: "Đúng, dùng gói này",
    useThisSeed: "Đúng, dùng hạt này",
    useSeedElsewhere: "Không, lấy từ nơi khác",
    matchingSeedMultiple: {
      other:
        "Bạn có {count} lô {plant} trong Kho hạt giống. Hạt này lấy từ đó phải không?",
    },
    useNamedLot: "Đúng, dùng {description} ({remaining})",
    stageQuestion: "Cây đang ở giai đoạn nào?",
    onlyForSaleReady: "Chỉ cây để bán mới đánh dấu được là sẵn sàng bán.",
    packetHolds: "Trên gói ghi có {contents}.",
    howMuchSeedLegend: "Đã gieo bao nhiêu hạt?",
    aboutSeedsHint:
      "Khoảng bao nhiêu hạt? Hãy ước lượng, hoặc nhập số ghi trên gói.",
    gramsLabel: "Số gam hạt",
    howManyWholePackets: "Bao nhiêu gói nguyên?",
    packetSaysLabel: "Trên gói ghi gì? (không bắt buộc)",
    packetSaysPlaceholder: "khoảng 250 hạt, hoặc 1 g",
    overdrawLead: "Lượng tồn đã ghi không đủ:",
    overdrawMessage:
      "Kho hạt giống chỉ còn {remaining}, ít hơn lần gieo này ({used}). Hãy cập nhật số gói trong Kho hạt giống trước, hoặc đánh dấu bên dưới để không tính lượng hạt của lần gieo này.",
    overdrawCheckbox:
      "Tạm thời không tính lượng hạt đã dùng (tôi sẽ xác nhận hoặc sửa số gói sau)",
    stockUnmeasuredPreview:
      "Chúng ta sẽ không biết gói còn bao nhiêu. Gieo xong hãy xác nhận số còn lại trong Kho hạt giống.",
    stockUncertainPreview:
      "Dùng {used}. Sau đó hãy xem lại gói để xác nhận còn bao nhiêu.",
    stockRemainderPreview: "Dùng {used}, Kho hạt giống còn {left}.",
    uncountedTrayNote:
      "Khay hiện lượng hạt đã gieo cho đến khi có người đếm số cây mọc lên, lúc nảy mầm hoặc lúc tách cấy.",
    purposeLegend: "Các cây này để làm gì?",
    goingIntoLabel: "Trồng vào",
    potSizesLoadFailed: "Không tải được cỡ chậu. Hãy thử lại sau giây lát.",
    potSizesRefreshFailed:
      "Không cập nhật được các cỡ chậu. Hãy thử lại sau giây lát.",
    noPotSizesStaff: "Chưa có cỡ chậu nào. Hãy nhờ chủ vườn thêm.",
    potSizeLabel: "Cỡ chậu",
    notSet: "Chưa đặt",
    noPotSizeCostWarning:
      "Chưa chọn cỡ chậu nên các chậu này không được tính vào chi phí của lô.",
    step2Blocked: {
      quantity: "Hãy nhập số cây nguyên từ 1 đến 1,000,000 trước khi tiếp tục.",
      grams: "Hãy nhập khối lượng tính bằng gam trước khi tiếp tục.",
      about: "Hãy nhập số hạt ước chừng trước khi tiếp tục.",
      packets: "Hãy nhập số gói nguyên từ 1 đến 1,000,000 trước khi tiếp tục.",
      overdraw:
        "Hãy đánh dấu ô ở trên để không tính lượng hạt đã dùng, hoặc giảm số lượng.",
      layout: "Hãy chọn loại và số khay trước khi tiếp tục.",
      generic: "Hãy điền xong thông tin ở trên trước khi tiếp tục.",
    },
    alreadyGrowingStep3Hint:
      "Hãy cho biết các cây này bắt đầu từ đâu và khoảng khi nào, nếu bạn biết.",
    protectedVarietyWarning:
      "{plant} được đánh dấu là giống được bảo hộ (quyền của nhà chọn giống). Nhân giống được bảo hộ để bán thường cần giấy phép của nhà chọn giống.",
    invoiceLineStep3Note:
      "Nhà cung cấp, ngày về và chi phí lấy từ dòng hóa đơn đã chọn. Hãy chọn nước xuất xứ bên dưới.",
    madeSeedNote: "Mục này giờ là “Hạt giống” vì bạn đã đọc một gói hạt.",
    iDontKnow: "Tôi không biết",
    mothersLoadFailed:
      "Không tải được danh sách cây mẹ. Hãy thử lại sau giây lát.",
    takenFromLabel: "Lấy từ",
    noMotherPlantRecorded: "Chưa ghi cây mẹ",
    newMotherLabel: "Hoặc cây mẹ mới",
    newMotherPlaceholder: "Cạnh cửa ra vào",
    addMotherButton: "Thêm cây mẹ này",
    motherAddedListFailed:
      "Đã thêm cây mẹ, nhưng hiện chưa tải được danh sách mới.",
    motherDuplicate: "Cây đó đã có cây mẹ mang tên này.",
    motherNameRequired: "Hãy đặt tên cho cây mẹ.",
    suppliersLoadFailed:
      "Không tải được nhà cung cấp. Vui lòng thử lại sau ít phút.",
    suppliersRefreshFailed:
      "Không cập nhật được nhà cung cấp. Hãy thử lại sau giây lát.",
    supplierLabel: "Nhà cung cấp",
    notListed: "Không có trong danh sách",
    newSupplierLabel: "Nhà cung cấp mới",
    newSupplierPhotoHint:
      "{name} chưa có trong danh sách nhà cung cấp. Hãy bấm “Thêm nhà cung cấp” để thêm.",
    newSupplierPassportLabel:
      "Số hộ chiếu thực vật của nhà cung cấp (nếu biết)",
    newSupplierPassportPlaceholder: "GB 123456",
    newSupplierOtherLabel: "Số đăng ký khác",
    newSupplierOtherPlaceholder: "Tiêu chuẩn hạt giống: 12345",
    addSupplierButton: "Thêm nhà cung cấp",
    supplierAlreadyListed: "Nhà cung cấp đó đã có trong danh sách.",
    supplierNameRequired: "Vui lòng nhập tên.",
    pressAddSupplierFirst:
      "Hãy bấm “Thêm nhà cung cấp” để thêm {name}, hoặc xóa tên để tiếp tục mà không cần.",
    lotOrReferenceLabel: "Số lô hoặc mã",
    lotOrReferenceHint:
      "Hãy chép số lô trên gói để truy xuất được hạt khi có vấn đề.",
    costLabelSeed: "Hạt này giá bao nhiêu? (£, không bắt buộc)",
    costLabelOnePlant: "Cây này giá bao nhiêu? (£, không bắt buộc)",
    costLabelPlants: "Các cây này giá tổng cộng bao nhiêu? (£, không bắt buộc)",
    packetPriceWhole: "Trên gói ghi {price}.",
    packetPriceHalf:
      "Trên gói ghi {price} và đã gieo một nửa, nên đã điền {half}. Hãy sửa nếu không đúng.",
    packetPricePart:
      "Trên gói ghi {price} và đã gieo một phần, nên hãy nhập khoảng giá của phần đó.",
    packetPriceDefault:
      "Trên gói ghi {price} nên đã điền số đó. Hãy sửa nếu chỉ gieo một phần gói.",
    costHelpSeed:
      "Nhập số tiền đã trả cho hạt của lô này, gồm VAT nếu có, như ghi trên gói hoặc biên lai. Nếu chỉ gieo một phần gói, hãy nhập khoảng phần giá đó. Bạn có thể để trống và thêm sau.",
    costHelpOnePlant:
      "Nhập số tiền đã trả, gồm VAT nếu có. Bạn có thể để trống và thêm sau.",
    costHelpManyPlants:
      "Nhập số tiền đã trả cho tất cả {quantity}, gồm VAT nếu có, không phải giá một cây. Bạn có thể để trống và thêm sau.",
    costNothingSeed: "Không tốn chi phí vì là hạt nhà hoặc được tặng.",
    costNothingOnePlant: "Không tốn tiền vì đây là quà tặng.",
    costNothingManyPlants: "Không tốn chi phí vì được tặng.",
    costFromInvoiceNote:
      "Chi phí lấy từ hóa đơn nhà cung cấp nên không cần thêm gì ở đây.",
    originCountryLabel: "Nước xuất xứ",
    choosePlaceholder: "Chọn…",
    somewhereElse: "Nơi khác…",
    originCountryHint:
      "Đây là nơi hạt hoặc cây được trồng. Thông tin có trên gói hạt hoặc nhãn của nhà cung cấp.",
    twoLetterCodeLabel: "Mã nước gồm hai chữ cái, ví dụ NL",
    step3Blocked: {
      startDate:
        "Hãy chọn thời điểm bắt đầu ước chừng, hoặc bấm “Tôi không biết”.",
      supplierAndOrigin:
        "Hãy chọn nhà cung cấp và nước xuất xứ hai chữ cái trước khi tiếp tục.",
      supplier: "Cây mua về cần có nhà cung cấp để sau này truy xuất được.",
      boughtInOrigin:
        "Hãy chọn nước xuất xứ. Thông tin có trên nhãn của nhà cung cấp.",
      origin: "Hãy chọn nước xuất xứ hai chữ cái trước khi tiếp tục.",
    },
    photosHint: "Hãy chụp những gì đáng giữ lại. Tất cả đều không bắt buộc.",
    skipPhotos: "Bỏ qua ảnh",
    placesLoadFailed: "Không tải được các vị trí. Hãy thử lại sau giây lát.",
    placesRefreshFailed:
      "Không cập nhật được các vị trí. Hãy thử lại sau giây lát.",
    addedSitePrompt:
      "Đã thêm {site}. Giờ hãy thêm nhà kính, nhà màng hoặc giàn bên trong, hoặc tiếp tục và chọn vị trí sau.",
    siteWithoutAreasOwner:
      "Bạn đã có khu đất nhưng bên trong chưa có nhà kính, giàn hay luống. Hãy thêm ngay, hoặc tiếp tục và chọn vị trí sau.",
    siteWithoutAreasStaff:
      "Chưa có vị trí trồng nào. Hãy nhờ chủ vườn thêm, hoặc tiếp tục và chọn vị trí sau.",
    noPlacesOwner:
      "Bạn chưa thêm vị trí nào. Hãy thêm ngay, hoặc tiếp tục và chọn sau.",
    noPlacesStaff:
      "Chưa có vị trí nào. Hãy nhờ chủ vườn thêm, hoặc tiếp tục và chọn sau.",
    addPlaceNow: "Thêm vị trí ngay",
    placeLabel: "Vị trí",
    findPlaceLabel: "Tìm vị trí",
    findPlacePlaceholder: "Nhà kính, giàn ươm hoặc luống trồng…",
    noMatchingPlaces: "Không có vị trí nào khớp với tìm kiếm này.",
    placesOrderHint: "Các vị trí dùng gần đây được hiện trước.",
    backToCheck: "Quay lại kiểm tra",
    checkIntro:
      "Hãy kiểm tra những mục này trước khi bắt đầu. Chúng được in trên nhãn và lưu trong hồ sơ của lô.",
    summary: {
      plant: "Cây trồng",
      howMany: "Bao nhiêu",
      seedSown: "Hạt đã gieo",
      startDate: "Ngày bắt đầu",
      notKnownToday: "Không rõ (nhập hôm nay)",
      notChosenYet: "Chưa chọn",
      stage: "Giai đoạn",
      purpose: "Mục đích",
      supplier: "Nhà cung cấp",
      invoice: "Hóa đơn",
      lotOrReference: "Số lô hoặc mã",
      sowBy: "Gieo trước",
      takenFrom: "Lấy từ",
      motherPlantFallback: "Một cây mẹ",
      seedCost: "Chi phí hạt giống",
      onePlantCost: "Chi phí của cây",
      manyPlantsCost: "Chi phí của các cây",
      costNothing: "Không có",
      costInvalidValue: "“{value}”, không phải là số tiền",
      costNotAdded: "Chưa thêm",
      originCountry: "Nước xuất xứ",
      photos: "Ảnh",
      photosNone: "Không có",
      place: "Vị trí",
      changeSr: "Sửa {field}",
    },
    whereFromIncompleteError:
      "Bước “Từ đâu?” chưa xong: cây mua về cần có nhà cung cấp, và mọi lô cần có nước xuất xứ.",
    costInvalidError:
      "Chi phí ở bước “Từ đâu?” không phải là số tiền bảng và xu Anh. Hãy đổi thành số như 2.99, hoặc để trống.",
    startBlocked: {
      plant: "Hãy chọn cây trước.",
      cost: "Hãy sửa hoặc xóa chi phí trước khi bắt đầu lô này.",
      passport:
        "Hãy điền xong thông tin hộ chiếu thực vật ở trên, hoặc bỏ hộ chiếu để thêm sau.",
    },
    startBatchButton: "Bắt đầu lô cây",
    plantErrors: {
      archived: "Cây đó đã bị bỏ khỏi danh sách. Hãy nhờ chủ vườn khôi phục.",
      addSpeciesFailed: "Không thêm được cây đó. Hãy thử lại.",
      alreadyOnList:
        "Cây đó đã có trong danh sách. Hãy quay lại và tìm cây đó.",
      checkName: "Hãy kiểm tra tên.",
    },
    photoErrors: {
      signedOut: "Bạn đã bị đăng xuất. Hãy đăng nhập lại để thử lưu ảnh này.",
      offline:
        "Không lưu được ảnh. Hãy để Hortiplanner mở và thử lại khi có sóng.",
    },
    doneCounted: "Đã bắt đầu {quantity} {plant}. Nhãn: {code}",
    doneCountedPhotosFailed: {
      other:
        "Đã bắt đầu {quantity} {plant}. Nhãn: {code}. {count} ảnh chưa được lưu.",
    },
    doneFromSowing: "Đã bắt đầu {plant} từ {sowing}. Nhãn: {code}",
    doneFromSowingPhotosFailed: {
      other:
        "Đã bắt đầu {plant} từ {sowing}. Nhãn: {code}. {count} ảnh chưa được lưu.",
    },
    doneFromSeed: "Đã bắt đầu {plant} từ hạt. Nhãn: {code}",
    doneFromSeedPhotosFailed: {
      other:
        "Đã bắt đầu {plant} từ hạt. Nhãn: {code}. {count} ảnh chưa được lưu.",
    },
  },
  transfer: {
    potOnTitle: "Sang chậu",
    prickOutTitle: "Tách cấy",
    allTakenPotOn: "Tổng số cây đã sang chậu",
    allTakenPrickOut: "Tổng số cây đã tách cấy",
    howManyPotOn: "Bạn đã sang chậu bao nhiêu cây?",
    howManyPrickOut: "Bạn đã tách cấy bao nhiêu cây?",
    howManyIntoThese: "Bao nhiêu cây vào đây?",
    theRestPreset: "Phần còn lại ({count})",
    limitMillion:
      "Mỗi lần chuyển được tối đa 1,000,000 cây. Hãy kiểm tra số lượng.",
    tooManyOverLimit:
      "Nhiều hơn {over} so với {available} cây ở đây. Hãy bớt cây ở một cỡ khay.",
    everyPlantHasTray: "Mọi cây đều đã có khay. Hãy bớt ở cỡ khác trước.",
    loadingPotSizes: "Đang tải các cỡ chậu.",
    potSizesUnavailable:
      "Không tải được các cỡ chậu. Hãy kiểm tra kết nối rồi thử lại.",
    potSizesRefreshFailed:
      "Không cập nhật được các cỡ chậu. Hãy thử lại sau giây lát.",
    potSizesFromDevice:
      "Hiện không cập nhật được các cỡ chậu, nên đây là danh sách lưu gần nhất trên thiết bị.",
    placesFailed:
      "Hiện không tải được các vị trí. Bạn có thể giữ khay ở chỗ hiện tại hoặc thử lại.",
    placesFromDevice:
      "Không cập nhật được các vị trí, nên đây là danh sách lưu gần nhất trên thiết bị.",
    goingIntoLabel: "Trồng vào",
    newPotSizeLabel: "Cỡ chậu mới",
    noPotSizesStaff: "Chưa có cỡ chậu nào. Hãy nhờ chủ vườn thêm.",
    placeLabel: "Vị trí",
    keepCurrentPlace: "Giữ vị trí hiện tại ({place})",
    sameAsCurrentTray: "Giống khay hiện tại",
    noPotSizeCostWarning:
      "Chưa chọn cỡ chậu nên các chậu này không được tính vào chi phí của lô.",
    roughCountIntro: "Ở đây có khoảng {count}. Hãy đếm số cây bạn đã chuyển.",
    uncountedIntro: "Hãy đếm cây trong lúc chuyển.",
    traySizesAria: "Các cỡ khay",
    traySizeHeading: "Cỡ khay {number}",
    changeTraySizeAria: "Đổi cỡ khay {number}",
    removeTraySizeAria: "Bỏ cỡ khay {number}",
    finishTraySize: "Xong cỡ khay này",
    addAnotherTraySize: "Thêm cỡ khay khác",
    maxTraySizesNote: "Mỗi lần dùng được tối đa sáu cỡ khay.",
    plantsCount: {
      other: "{count} cây",
    },
    checkCountsBeforeContinue:
      "Hãy kiểm tra số cây ở từng cỡ trước khi tiếp tục.",
    allSizesTooMany: "{quantity} trong {sizes} cỡ khay, thừa {over}",
    allSizesNoneLeft:
      "{quantity} trong {sizes} cỡ khay, ở đây không còn cây nào",
    allSizesLeaving: "{quantity} trong {sizes} cỡ khay, ở đây còn {left}",
    allSizesPlain: "{quantity} trong {sizes} cỡ khay",
    newLabelsNote: {
      other: "Bạn sẽ có {count} nhãn mới, mỗi cỡ khay một nhãn.",
    },
    chooseTrayHint:
      "Nếu dùng khay gieo hoặc khay bầu, hãy chọn “Khay” ở mục “Trồng vào”.",
    anyLeftQuestion: "Trong khay còn cây nào không?",
    noneLeft: "Không còn",
    leaveUncounted: "Để không đếm",
    roughlyHowMany: "Khoảng bao nhiêu",
    missingLeftAnswer:
      "Hãy chọn một câu trả lời để cho biết trong khay còn gì, rồi bấm “Xong” lần nữa.",
    roughlyHowManyLeft: "Còn khoảng bao nhiêu?",
    nothingRecordedUntilDone: "Chưa có gì được ghi cho đến khi bạn bấm “Xong”.",
    sameSizeAsLast: "Đây là cùng cỡ với khay lần trước.",
    staysInPlace: "Số cây này vẫn ở vị trí cũ.",
    changeTraysAria: "Đổi cỡ khay hoặc số khay",
    changePlaceAria: "Đổi vị trí cho số cây này",
    madeTrayWords: {
      other: "{count} cây trong {trays}",
    },
    queuedPotOn: "Đã sang chậu {count} {plant}",
    queuedPrickOut: "Đã tách cấy {count} {plant}",
    remainingCounted: {
      other: " Còn {count} ở {code}.",
    },
    remainingRough: {
      other: " Còn khoảng {count} ở {code}.",
    },
    remainingSome: " Vẫn còn một số ở {code}.",
    donePotOnMultiStored:
      "Đã sang chậu {count} {plant} vào {sizes} cỡ khay.{remaining}{countedNote}",
    donePrickOutMultiStored:
      "Đã tách cấy {count} {plant} vào {sizes} cỡ khay.{remaining}{countedNote}",
    donePotOnSingleStored:
      "Đã sang chậu {count} {plant}.{remaining} Nhãn mới: {label}.{countedNote}",
    donePrickOutSingleStored:
      "Đã tách cấy {count} {plant}.{remaining} Nhãn mới: {label}.{countedNote}",
    donePotOnMultiQueued:
      "Đã sang chậu {count} {plant} vào {sizes} cỡ khay.{remaining} Các nhãn mới sẽ sẵn sàng khi dữ liệu được gửi.",
    donePrickOutMultiQueued:
      "Đã tách cấy {count} {plant} vào {sizes} cỡ khay.{remaining} Các nhãn mới sẽ sẵn sàng khi dữ liệu được gửi.",
    donePotOnSingleQueued:
      "Đã sang chậu {count} {plant}.{remaining} Nhãn mới sẽ sẵn sàng khi dữ liệu được gửi.",
    donePrickOutSingleQueued:
      "Đã tách cấy {count} {plant}.{remaining} Nhãn mới sẽ sẵn sàng khi dữ liệu được gửi.",
  },
  workDays: {
    datedSuffix: ", ngày ghi: {day}",
    newLabelPrefix: "Nhãn mới:",
    itsNewLabelPrefix: "Nhãn mới sẽ",
    theNewLabelsPrefix: "Các nhãn mới",
  },
} as const;
