export const tray = {
  stages: {
    Sown: "Đã gieo",
    Cuttings: "Cành giâm",
    BoughtIn: "Cây mua vào",
    Germinated: "Đã nảy mầm",
    PrickedOut: "Đã tách cấy",
    PottedOn: "Đã sang chậu",
    Ready: "Sẵn sàng",
    notRecorded: "Chưa ghi nhận",
  },
  timeAtStage: {
    today: "hôm nay",
    days: {
      other: "{count} ngày",
    },
  },
  chipTrays: {
    other: "{count} khay",
  },
  purpose: {
    ForSale: {
      label: "Để bán",
      shortLabel: "Để bán",
      hint: "Cây của vườn ươm trồng để bán trực tiếp hoặc theo hóa đơn bán hàng.",
    },
    DisplayOrSeedSaving: {
      label: "Trưng bày / để giống",
      shortLabel: "Trưng bày / để giống",
      hint: "Giữ lại vườn để trưng bày hoặc lấy hạt giống. Vẫn được kiểm tra sức khỏe cây, nhưng không bao giờ đánh dấu sẵn sàng hay bán.",
    },
    PersonalUse: {
      label: "Dùng cá nhân",
      shortLabel: "Dùng cá nhân",
      hint: "Vườn nhà hoặc dùng trong gia đình. Không tính vào doanh số, chi phí hay danh sách tuân thủ thương mại.",
    },
  },
  containerKinds: {
    Tray: "Khay",
    PotGroup: "Nhóm chậu",
    BenchLot: "Nhóm cây rời trên giàn",
    GardenBed: "Luống trồng",
  },
  containerKindsPlural: {
    Tray: "khay",
    PotGroup: "nhóm chậu",
    BenchLot: "nhóm cây rời trên giàn",
    GardenBed: "luống trồng",
  },
  sowing: {
    choices: {
      Counted: "Đã đếm rõ",
      About: "Khoảng…",
      Grams: "Theo khối lượng",
      Packet: "Theo gói",
      Unknown: "Không rõ",
    },
    packetShares: {
      Whole: "Cả gói",
      Half: "Nửa gói",
      Part: "Một phần",
    },
    aboutSeeds: {
      other: "khoảng {count} hạt",
    },
    grams: "{amount} g",
    wholePacket: "cả một gói",
    wholePackets: {
      other: "{count} gói nguyên",
    },
    halfPacket: "nửa gói",
    partPacket: "một phần gói",
    notKnown: "không rõ",
    notKnownCap: "Không rõ",
    amountNotKnown: "chưa rõ số lượng",
    aboutSeedsOf: {
      other: "Khoảng {count} hạt",
    },
    gramsOf: "{amount} g",
    aPacketOf: "Một gói",
    packetsOf: {
      other: "{count} gói",
    },
    halfPacketOf: "Nửa gói",
    partPacketOf: "Một phần gói",
    someOf: "Một ít",
    aboutLine: "Khoảng {count}",
  },
  layout: {
    inLayout: "Trong {layout}",
    inLayoutCells: "Trong {layout} ô",
    inLayoutLower: "trong {layout}",
    inLayoutCellsLower: "trong {layout} ô",
    halfSeedTray: "Nửa khay gieo hạt",
    halfSeedTrayLower: "nửa khay gieo hạt",
    halfModuleTray: "Nửa khay bầu {cells} ô",
    halfModuleTrayLower: "nửa khay bầu {cells} ô",
    seedTrays: {
      other: "{amount} khay gieo hạt",
    },
    moduleTrays: {
      other: "{amount} khay bầu {cells} ô",
    },
    cellsUsedIn: {
      other: "dùng {count} ô trong {trays}",
    },
    halfATray: "nửa khay",
    traysCount: {
      other: "{amount} khay",
    },
    cellsUsedOutOf: {
      other: "Dùng {count} trên {capacity} ô trong {trays}.",
    },
    plantsWontFit:
      "{plants} cây không xếp vừa {trays} loại {cells} ô. Hãy thêm khay hoặc kiểm tra lại số cây.",
  },
  lossReasons: {
    FailedToGerminate: "Không nảy mầm",
    DampingOff: "Bệnh chết rạp cây con",
    Pest: "Sâu hại",
    Disease: "Bệnh hại",
    Frost: "Sương giá",
    Other: "Khác",
  },
  outcomes: {
    signedOut: "Bạn đã bị đăng xuất. Vui lòng đăng nhập lại.",
    belowZero:
      "Ở đây không còn nhiều cây đến vậy. Kiểm tra lại số lượng hoặc đếm lại tồn.",
    belowZeroBeforeCount:
      "Vào thời điểm đó, trước một lần đếm sau này, khay không có nhiều cây như vậy. Hãy kiểm tra ngày và số lượng, hoặc mở lịch sử của khay để xem công việc và lần đếm trước đó.",
    belowZeroBeforeCountCorrect:
      "Không lưu được thay đổi đó, vì khay sẽ còn ít hơn 0 cây trước một lần đếm sau này. Hãy mở lịch sử của khay để xem công việc và lần đếm trước đó.",
    notInContainer:
      "Cây đó không nằm trong khay này. Hãy bắt đầu lại từ tem nhãn.",
    idInUse:
      "Bị trùng với một ghi nhận khác đang xử lý. Vui lòng ghi lại lần nữa.",
    soldByInvoice:
      "Không hoàn tác được việc bán ở đây. Hãy hủy bằng phiếu ghi có trong mục Hóa đơn bán hàng.",
    beforeStart:
      "Ngày đó trước ngày bắt đầu của khay này. Hãy chọn ngày muộn hơn.",
    seedOnly:
      "Thao tác đó sẽ để khay nằm trong kho hoặc hộp hạt giống. Hãy chuyển khay tới nhà kính, giàn ươm hoặc luống trước.",
    onSite:
      "Thao tác đó sẽ đặt khay trực tiếp trên khu đất tổng, nơi không đặt khay được. Hãy chuyển khay tới nhà kính, giàn ươm hoặc luống trước.",
    notCountedSold:
      "Khay này chưa được đếm cây, vui lòng đếm trước khi ghi nhận bán.",
    notCounted:
      "Chưa ai đếm khay này. Hãy mở lại và ghi rõ bạn đã lấy bao nhiêu và còn lại bao nhiêu.",
    nowCountedTransfer:
      "Vừa có người đếm khay này. Hãy mở lại để chuyển từ tổng số đã đếm.",
    nowCounted:
      "Vừa có người đếm khay này. Hãy mở lại và nhập số cây bị hao hụt.",
    noLongerSown:
      "Khay này không còn ở giai đoạn Đã gieo trong Sản xuất nữa. Mở khay để xem các ghi nhận mới nhất.",
    answered:
      "Đã có người nhập chi phí của lô này nên mục của bạn không được lưu. Chủ vườn có thể sửa nếu nhầm.",
    suppliesUsed:
      "Hãy hoàn tác vật tư đã dùng cho lô này trong Sản xuất trước khi hoàn tác lúc khởi tạo lô.",
    countedSince:
      "Chưa hoàn tác được, vì sau đó cây đã được đếm. Hãy mở khay mà cây được chuyển vào, hoàn tác lần đếm trong lịch sử, rồi hoàn tác việc này.",
    examinedForPassport:
      "Đợt kiểm tra đó gắn với một hộ chiếu thực vật nên không thể hoàn tác.",
    seedStockUnavailable:
      "Gói hạt đó đã hết hoặc đã bỏ. Hãy chọn gói khác hoặc xem Kho hạt giống.",
    exceedsRemainingSeed:
      "Lô hạt giống đó không đủ lượng tồn ghi nhận cho lần gieo này. Hãy xác nhận tồn kho hoặc ghi là không đo lường.",
    plantHealthHold:
      "Các cây này đang bị tạm giữ kiểm dịch thực vật. Giữ cách ly và liên hệ APHA trước khi di chuyển, bán hoặc phun thuốc, bón phân.",
    notForSaleSold:
      "Lô trưng bày, để giống và dùng cá nhân không thể bán. Hãy đổi mục đích lô trước nếu muốn bán.",
    notForSaleReady:
      "Lô trưng bày, để giống và dùng cá nhân không thể đánh dấu sẵn sàng bán.",
    alreadyCorrected: "Mục đó đã được chỉnh sửa trước đó.",
    storageFailed:
      "Thiết bị này không thể lưu công việc. Giữ màn hình này mở và thử lại khi có mạng.",
    storageUncertain:
      "Bộ nhớ thiết bị đã đầy và phản hồi bị mất, nên có thể việc này đã được lưu. Hãy xem “Gần đây” trong “Ghi nhận công việc” hoặc lịch sử của khay, hoặc thử lại ngay.",
    serverError: "Hortiplanner gặp sự cố khi lưu. Bạn có thể thử lại.",
    rejected: "Yêu cầu không được chấp nhận. Kiểm tra lại và thử lại.",
    undoDepends:
      "Không thể hoàn tác vì có công việc sau đó phụ thuộc vào bước này.",
    undoDependsFirst:
      "Không hoàn tác được, vì có công việc sau đó phụ thuộc vào việc này. Hãy hoàn tác công việc sau trước.",
    undoBelowZeroBeforeCount:
      "Không hoàn tác được, vì khay sẽ còn ít hơn 0 cây trước một lần đếm sau này. Hãy mở lịch sử của khay để xem công việc và lần đếm trước đó.",
    undoCountedHereFirst:
      "Chưa hoàn tác được, vì sau đó cây đã được đếm. Hãy hoàn tác lần đếm trước, rồi đến việc này.",
    countedSinceNote:
      " Khay đã được đếm sau đó nên giữ nguyên số lượng đã đếm.",
  },
  hardiness: {
    H1a: "H1a, giữ trên 15°C",
    H1b: "H1b, giữ trên 10°C",
    H1c: "H1c, giữ trên 5°C",
    H2: "H2, chịu được đến 1°C",
    H3: "H3, chịu được đến -5°C",
    H4: "H4, chịu được đến -10°C",
    H5: "H5, chịu được đến -15°C",
    H6: "H6, chịu được đến -20°C",
    H7: "H7, chịu được dưới -20°C",
  },
  recent: {
    alreadyGrowingSeed:
      "Đã nhập {quantity} {plant} đang trồng sẵn từ hạt (không rõ ngày bắt đầu){where}{inTrays}",
    alreadyGrowingBoughtIn:
      "Đã nhập {quantity} {plant} đang trồng sẵn (mua về, không rõ ngày bắt đầu){where}{inTrays}",
    alreadyGrowingCuttings:
      "Đã nhập {quantity} {plant} đang trồng sẵn từ cành giâm (không rõ ngày bắt đầu){where}{inTrays}",
    alreadyGrowingOther:
      "Đã nhập {quantity} {plant} đang trồng sẵn (không rõ ngày bắt đầu){where}{inTrays}",
    sowedUncounted: "Đã gieo {plant}{where}{inTrays}",
    sowedCounted: "Đã gieo {quantity} {plant}{where}{inTrays}",
    received: "Đã nhập {quantity} {plant}{where}{inTrays}",
    cuttings: "Đã giâm {quantity} cành {plant}{where}{inTrays}",
    lostAll: "Hao hụt toàn bộ {plant} ({reason})",
    lostSome: "Hao hụt một phần {plant} ({reason})",
    lostCount: "Hao hụt {quantity} {plant} ({reason})",
    moved: "Đã chuyển {code}{where}",
    pottedOn: "Đã sang chậu {quantity} {plant}{inTrays}",
    prickedOut: "Đã tách cấy {quantity} {plant}{inTrays}",
    counted: "Đã đếm {code}",
    germinated: "{code} đã nảy mầm",
    ready: "{code} đánh dấu sẵn sàng",
    treated: "Đã xử lý {code} bằng {product}",
    examinedHold: "Đặt {code} vào tạm giữ kiểm dịch thực vật",
    examinedAphaReported: "Đã ghi việc báo APHA cho {code}",
    examinedReleased: "Gỡ tạm giữ kiểm dịch thực vật cho {code}",
    examinedReleasedMistake:
      "Đã gỡ tạm giữ kiểm dịch thực vật cho {code} do ghi nhầm",
    examinedMinor: "Ghi nhận vấn đề sức khỏe nhỏ trên {code}",
    examinedPassport: "Kiểm tra {code} để cấp hộ chiếu thực vật",
    examined: "Đã kiểm tra {code}",
    note: "Ghi chú trên {code}",
    soldTray: "Đã bán {quantity} {plant} từ {code}",
    soldInvoice: "Đã bán {quantity} {plant} theo hóa đơn",
    creditReturnWithNumber: "Hoàn kho {what} khi hủy hóa đơn {number}",
    creditReturnGeneric: "Hoàn kho {what} khi hủy một hóa đơn",
    group: {
      treatedWith: {
        other: "Đã xử lý {count} khay bằng {product}",
      },
      treated: {
        other: "Đã xử lý {count} khay",
      },
      movedTo: {
        other: "Đã chuyển {count} khay tới {place}",
      },
      moved: {
        other: "Đã chuyển {count} khay",
      },
      ready: {
        other: "Đã đánh dấu {count} khay sẵn sàng bán",
      },
      germinated: {
        other: "Đã ghi {count} khay nảy mầm",
      },
      note: {
        other: "Đã thêm ghi chú cho {count} khay",
      },
      lostAll: {
        other: "Đã ghi mất toàn bộ cây trong {count} khay",
      },
      other: {
        other: "{count} thao tác",
      },
    },
  },
  actions: {
    lost: "Hao hụt",
    move: "Di chuyển",
    potOn: "Sang chậu",
    prickOut: "Tách cấy",
    count: "Đếm",
    treat: "Đã xử lý",
    note: "Ghi chú",
    passports: "Hộ chiếu thực vật",
    plantHealth: "Kiểm tra sức khỏe cây",
    germinated: "Đã nảy mầm",
    ready: "Sẵn sàng",
    sold: "Đã bán",
  },
  when: {
    today: "hôm nay",
    yesterday: "hôm qua",
    daysAgo: {
      other: "{count} ngày trước",
    },
  },
  history: {
    alreadyGrowingSeed:
      "Nhập cây đang trồng sẵn từ hạt: {quantity} (không rõ ngày bắt đầu)",
    alreadyGrowingBoughtIn:
      "Nhập cây đang trồng sẵn (mua về): {quantity} (không rõ ngày bắt đầu)",
    alreadyGrowingCuttings:
      "Nhập cây đang trồng sẵn từ cành giâm: {quantity} (không rõ ngày bắt đầu)",
    alreadyGrowingOther:
      "Nhập cây đang trồng sẵn: {quantity} (không rõ ngày bắt đầu)",
    sownMeasure: "Đã gieo: {measure}",
    sownBare: "Đã gieo",
    sownCount: "Đã gieo: {quantity}",
    arrived: "Đã nhập: {quantity}",
    cuttingsTaken: "Cành đã giâm: {quantity}",
    germinated: "Đã nảy mầm",
    prickedOutUncounted: "Đã tách cấy: {quantity} (phần còn lại chưa đếm)",
    prickedOutHere: "Tách cấy vào đây: {quantity}{into}",
    prickedOut: "Đã tách cấy: {quantity}",
    pottedOnUncounted: "Đã sang chậu: {quantity} (phần còn lại chưa đếm)",
    pottedOnHere: "Sang chậu vào đây: {quantity}{into}",
    pottedOn: "Đã sang chậu: {quantity}",
    intoPot: " sang {pot}",
    movedTo: "Đã chuyển tới {place}",
    movedToWithInstruction:
      "Đã chuyển tới {place} (chỉ dẫn của APHA: {instruction})",
    anotherPlace: "vị trí khác",
    lostAll: "toàn bộ",
    lostSome: "một phần",
    lostWithReason: "Hao hụt {how} ({reason})",
    lostBare: "Hao hụt {how}",
    treatedWith: "Xử lý bằng {product}",
    treatedWithInstruction:
      "Đã xử lý bằng {product} (chỉ dẫn của APHA: {instruction})",
    aProduct: "một chế phẩm",
    countedNoValue: "Đã đếm{change}",
    roughCount: "Ước lượng: khoảng {counted}{change}",
    countedExact: "Đã đếm {counted}{change}",
    asExpected: ", khớp dự kiến",
    note: "Ghi chú: {text}",
    markedReady: "Đánh dấu sẵn sàng",
    soldFromTray: "Bán {quantity} từ khay này",
    soldOnInvoice: "Bán {quantity} theo hóa đơn",
    holdRecorded: "Đã ghi nhận tạm giữ kiểm dịch thực vật. {findings}",
    holdRecordedBare: "Đã ghi nhận tạm giữ kiểm dịch thực vật.",
    reportedToApha: "Đã báo cho APHA. {findings}",
    reportedToAphaBare: "Đã báo cho APHA.",
    holdEndedMistake:
      "Đã gỡ tạm giữ kiểm dịch thực vật do ghi nhầm. {findings}",
    holdEndedMistakeBare: "Đã gỡ tạm giữ kiểm dịch thực vật do ghi nhầm.",
    holdReleased: "Đã gỡ tạm giữ kiểm dịch thực vật. {findings}",
    holdReleasedBare: "Đã gỡ tạm giữ kiểm dịch thực vật.",
    examinedPassport: "Kiểm tra cấp hộ chiếu thực vật: {findings}",
    noPestsSeen: "không thấy sâu bệnh",
    examinedWithFindings: "Kiểm tra: {findings}",
    examinedBare: "Đã kiểm tra",
  },
  presets: {
    half: "Một nửa ({count})",
    all: "Tất cả ({count})",
  },
  view: {
    checkFailedGeneric:
      "Không kiểm tra được khay này. Hãy thử lại sau giây lát.",
    checkFailed: "Không kiểm tra được {label}. Hãy thử lại sau giây lát.",
    opening: "Đang mở {label}…",
    trayCrumb: "Khay {code}",
    previousPlant: "Cây trước",
    tabOverview: "Tổng quan",
    tabPlant: "Về loài cây này",
    tabPlantShort: "Cây trồng",
    tabEdit: "Sửa lô cây",
    tabCosting: "Chi phí và doanh thu",
    tabCostsShort: "Chi phí",
    tabAddCost: "Chi phí bao nhiêu?",
    tabHistory: "Lịch sử",
    tabHistoryCount: "Lịch sử ({count})",
    backToPlant: "Quay lại cây trồng",
    backToTray: "Quay lại khay",
    forTime: "{time}",
    chooseBatchAria: "Chọn một lô trong khay này",
    traySectionsAria: "Các mục của khay",
    whatsHappened: "Diễn biến",
    historyLoadFailed:
      "Không tải được lịch sử của khay này. Hãy thử lại sau giây lát.",
    recentActivityLoadFailed:
      "Không tải được hoạt động gần đây của khay này. Hãy thử lại sau giây lát.",
    undoneTag: "đã hoàn tác",
    offlineNotice:
      "Không có mạng, nên đây là trạng thái gần nhất của khay mà thiết bị này lưu được.",
    fromDeviceServer:
      "Hortiplanner không tải được khay này, nên đây là bản lưu gần nhất trên thiết bị.",
    waitingNotice: {
      other:
        "{count} mục ghi cho khay này vẫn đang chờ gửi, nên con số ở đây có thể chưa bao gồm.",
    },
    failedNotice: {
      other:
        "{count} mục ghi cho khay này chưa được xác nhận và cần bạn xem trong “Ghi nhận công việc”, nên con số ở đây có thể chưa bao gồm.",
    },
    holdNotice:
      "Các cây này đang bị tạm giữ kiểm dịch thực vật. Giữ cách ly và liên hệ APHA trước khi di chuyển, bán hoặc phun thuốc, bón phân.",
    holdBannerOrigin:
      "Đang tạm giữ vì nghi có vấn đề ở {code}. Hãy cách ly các cây này và không di chuyển, bán hay phun thuốc, bón phân khi chưa có chỉ dẫn của APHA.",
    holdBanner:
      "Các cây này đang bị tạm giữ kiểm dịch thực vật. Hãy cách ly và làm theo các bước trong mục Kiểm dịch thực vật trước khi di chuyển, bán hoặc phun thuốc, bón phân.",
    openPlantHealth: "Mở Kiểm dịch thực vật",
    healthLoadFailed:
      "Không kiểm tra được các lệnh tạm giữ kiểm dịch thực vật. Bạn vẫn có thể ghi công việc, hoặc thử lại.",
    missingPassportBanner:
      "Cây mua về trong khay này chưa có hộ chiếu thực vật của nhà cung cấp được ghi lại.",
    openPlantPassports: "Mở Hộ chiếu thực vật",
    aboutQuantity: "khoảng {count}",
    batchCode: "Lô {code}",
    originallySown: "Gieo ban đầu: {measure}",
    emptyTray: "Khay này đang trống.",
    recordingFor: "Đang ghi nhận cho {day}",
    whenDoneLabel: "Công việc này làm lúc nào?",
    recordingForHint:
      "Mọi thao tác ghi trên khay này sẽ lấy ngày đó trong nửa giờ tới, hoặc cho đến khi bạn đổi lại về hôm nay.",
    likelyNextStep: "Bước tiếp theo thường làm",
    hideMoreActions: "Ẩn bớt thao tác",
    moreActionsCount: "Thêm thao tác ({count})",
    growAndMove: "Chăm sóc và di chuyển",
    careAndRecords: "Kiểm tra và ghi chép",
    traceBatch: "Truy xuất lô này",
    printLabel: "In nhãn",
    costMissingPlants: "Chưa có ai nhập chi phí cây giống cho lô này.",
    costMissingSeed: "Chưa có ai nhập chi phí hạt giống cho lô này.",
    addWhatItCost: "Nhập chi phí",
    recentActivity: "Hoạt động gần đây",
    seeAllCount: "Xem tất cả ({count})",
    siteScanError:
      "{name} là toàn bộ khu đất. Hãy quét một giàn ươm hoặc luống bên trong.",
    alreadyOnPlace: "{code} đã ở tại {place}.",
    notFound: "Không có khay hay chậu nào mang nhãn {label}.",
    movedToDone: "Đã chuyển {code} tới {place}",
    germinatedDone: "{code} đã nảy mầm",
    readyDone: "{code} đánh dấu sẵn sàng",
    undoHistoryConfirm:
      "Hoàn tác «{description}»? Mục này vẫn nằm trong lịch sử với dấu đã hoàn tác.",
    undoDescription: "Hoàn tác: {entry}",
    undoQueued: "Đã hoàn tác, tạm thời lưu trên thiết bị này.",
  },
  stepper: {
    howMany: "Bao nhiêu",
    invalidRange: "Nhập số nguyên từ {min} đến {max}.",
    typeInstead: "Nhập số trực tiếp",
  },
  batchChoice: {
    whichPlants: "Cây nào?",
  },
  germinate: {
    title: "Đã nảy mầm",
    prompt:
      "Có bao nhiêu cây đã lên? Hãy đếm hoặc ước chừng. Số này sẽ dùng làm số cây trong khay cho tới khi đếm lại.",
    useGuess:
      "Dùng khoảng {estimate}: các lần gieo trước đạt {perGram} cây mỗi gam",
    roughCheckbox:
      "Đây chỉ là ước lượng sơ bộ, hãy hỏi lại số lượng khi tách cấy",
    saveNumber: "Lưu số này",
    notSureYet: "Chưa chắc",
    doneWithCount: "{code} nảy mầm: lên {count} cây {plant}",
    doneWithRoughCount: "{code} nảy mầm: khoảng {count} cây {plant}",
    doneWithoutCount: "{code} đã nảy mầm",
  },
  lose: {
    title: "Hao hụt",
    uncountedPrompt: "Chưa ai đếm số cây này. Hao hụt toàn bộ hay một phần?",
    allOfThem: "Toàn bộ",
    someOfThem: "Một phần",
    chooseAllOrSome: "Chọn toàn bộ hoặc một phần, sau đó chọn lý do.",
    howMany: "Mất bao nhiêu cây?",
    howManyLabel: "Số cây bị mất",
    overMax:
      "Ở đây chỉ có {max}. Hãy nhập số từ 1 đến {max}, hoặc đếm lại khay.",
    why: "Hãy chọn lý do. Số cây mất được ghi ngay.",
    plantHealthHint:
      "Nếu sâu bệnh trông bất thường hoặc có thể phải báo cho APHA, hãy ghi trong mục Kiểm dịch thực vật để cây được tạm giữ và chủ vườn được báo.",
    openPlantHealthInstead: "Mở Kiểm dịch thực vật thay vào đó",
    doneAll: "Hao hụt toàn bộ {plant} ({reason}).{note}",
    doneSome: "Hao hụt một phần {plant} ({reason}).{note}",
    doneCount: "Hao hụt {count} {plant} ({reason}).{note}",
  },
  move: {
    title: "Di chuyển",
    confirmInspectorFirst:
      "Hãy xác nhận chỉ dẫn của thanh tra APHA: ai đưa ra, khi nào và yêu cầu làm gì.",
    holdLead: "Tạm giữ kiểm dịch thực vật:",
    holdNotice:
      "{lead} chỉ di chuyển cây bị giữ khi thanh tra APHA đã chỉ dẫn, chẳng hạn chuyển sang khu cách ly.",
    inspectorOrderedCheckbox:
      "Thanh tra kiểm dịch thực vật đã yêu cầu chúng tôi chuyển các cây này.",
    inspectorNameLabel: "Tên thanh tra",
    inspectorNamePlaceholder: "ví dụ: Thanh tra Jones",
    inspectorDateLabel: "Ngày chỉ dẫn",
    inspectorNoteLabel: "Nội dung chỉ dẫn",
    inspectorNotePlaceholder: "ví dụ: chuyển sang khoang cách ly",
    scanLabel: "Quét nhãn vị trí",
    placeCodePlaceholder: "Mã vị trí",
    moveHereButton: "Chuyển tới đây",
    placesLoadFailed: "Không tải được các vị trí. Hãy thử lại sau giây lát.",
    placesFromDevice:
      "Không cập nhật được các vị trí, nên đây là danh sách lưu gần nhất trên thiết bị.",
    inspectorPendingHint:
      "Hãy đánh dấu ô ở trên rồi nhập tên thanh tra, ngày và nội dung chỉ dẫn trước khi chuyển các cây này.",
    useCamera: "Dùng camera",
    orChoose: "Hoặc chọn:",
    notAPlace: "Đó không phải nhãn của một vị trí.",
    done: "Đã chuyển {code} tới {place}",
  },
  moveMany: {
    heading: "Di chuyển khay",
    placesLoadFailed: "Không tải được các vị trí. Hãy thử lại sau giây lát.",
    loadingPlaces: "Đang tải các vị trí…",
    noPlacesOwner:
      "Bạn chưa thêm vị trí nào để đặt khay. Trước tiên hãy thêm nhà kính, giàn hoặc luống trong mục Vị trí, rồi quay lại chuyển khay.",
    noPlacesStaff:
      "Chưa có vị trí nào để đặt khay. Hãy nhờ chủ vườn thêm nhà kính, giàn hoặc luống trong mục Vị trí trước.",
    fromDeviceNotice:
      "Không kết nối được với Hortiplanner, nên đây là các vị trí đã lưu trên thiết bị.",
    goingTo: "Chuyển tới",
    choosePlaceholder: "Chọn hoặc quét nhãn vị trí…",
    scanEachTray: "Quét từng khay chuyển tới {place}",
    scanPlaceOrTray: "Quét nhãn vị trí hoặc nhãn khay",
    trayOrPlacePlaceholder: "Mã khay hoặc vị trí",
    scanLabel: "Quét nhãn",
    moveIt: "Chuyển khay",
    choosePlaceFirst: "Hãy chọn hoặc quét vị trí đích trước.",
    couldntCheck: "Không kiểm tra được {label}. Hãy thử lại sau giây lát.",
    noTrayLabel:
      "Không có khay nào mang nhãn {code}. Mã nằm trên nhãn và có dạng C000015.",
    alreadyAt: "{code} đã ở tại {place}.",
    movedToSummary: {
      other: "Đã chuyển {count} khay tới {place}",
    },
    movedSummary: {
      other: "Đã chuyển {count} khay",
    },
    movedCountToSentence: {
      other: "Đã chuyển {count} khay tới {place}.",
    },
    movedCountSentence: {
      other: "Đã chuyển {count} khay.",
    },
    queuedItem: "Chuyển tới {place} · tạm lưu trên thiết bị",
    movedItem: "Đã chuyển tới {place}",
    undoDescription: "Đang hoàn tác việc chuyển {code} tới {place}",
    undidMove: "Đã hoàn tác việc chuyển {code} tới {place}.",
    finishedMoving: "Hoàn tất di chuyển",
  },
  count: {
    title: "Đếm",
    uncountedMeasured:
      "Đã gieo {measure} và chưa ai đếm số cây mọc lên. Hiện có bao nhiêu cây?",
    uncountedUnknown: "Chưa ai đếm khay này. Hiện có bao nhiêu cây?",
    howMany: "Hiện có bao nhiêu cây?",
    enterHowManyHint:
      "Nhập số lượng. Nếu không mọc cây nào, hãy dùng Hao hụt và «Toàn bộ».",
    done: "Đã đếm {count} {plant}",
  },
  note: {
    title: "Ghi chú",
    fieldLabel: "Ghi chú",
    privacyHint:
      "Ghi chú được lưu lâu dài. Vui lòng không ghi tên hoặc thông tin liên hệ của cá nhân.",
    done: "Đã thêm ghi chú cho {code}",
  },
  treat: {
    title: "Đã xử lý",
    onlyBeforeHoldError:
      "Ở đây chỉ ghi được các lần xử lý trước khi bắt đầu tạm giữ kiểm dịch thực vật.",
    onlyBeforeHoldStatus:
      "Ở đây chỉ lưu được các lần xử lý trước khi bắt đầu tạm giữ kiểm dịch thực vật.",
    confirmInspectorError:
      "Hãy xác nhận chỉ dẫn của thanh tra APHA, hoặc đổi ngày để ghi lần xử lý trước khi tạm giữ.",
    staffHoldNotice:
      "{lead} ở đây chỉ thêm được các lần xử lý trước khi bắt đầu tạm giữ. Hãy nhờ chủ vườn ghi lần xử lý theo yêu cầu của thanh tra APHA.",
    whenAppliedLabel: "Lần xử lý này vào lúc nào?",
    heldOnStartDay:
      "Khay này bị tạm giữ kiểm dịch thực vật ngay trong ngày bắt đầu, nên không ghi được lần xử lý nào trước đó.",
    datedBeforeHoldOk:
      "Lần xử lý này có ngày trước khi bắt đầu tạm giữ kiểm dịch thực vật, nên có thể ghi bình thường.",
    ownerHoldNotice:
      "{lead} chỉ xử lý cây bị giữ khi thanh tra APHA đã chỉ dẫn. Để ghi lần xử lý trước khi tạm giữ, hãy đổi ngày bên dưới.",
    inspectorOrderedCheckbox:
      "Thanh tra kiểm dịch thực vật đã yêu cầu chúng tôi thực hiện lần xử lý này.",
    inspectorNotePlaceholder: "ví dụ: phun theo thông báo của APHA",
    inspectorPendingHint:
      "Hãy đánh dấu ô ở trên rồi nhập tên thanh tra, ngày và nội dung chỉ dẫn trước khi lưu lần xử lý này.",
    productLabel: "Chế phẩm / Phân thuốc",
    productsUsedAria: "Các chế phẩm đã dùng trước đây",
    mappNumberLabel: "Số MAPP (không bắt buộc)",
    mappNumberPlaceholder: "ví dụ: MAPP 19999",
    doseLabel: "Liều lượng",
    dosesUsedAria: "Các liều đã dùng trước đây",
    areaLabel: "Diện tích đã xử lý",
    plantsRecordedAutomatically: "Cây trong khay này được ghi tự động.",
    areasUsedAria: "Diện tích đã nhập trước đây",
    done: "Đã xử lý {code} bằng {product}",
  },
  sell: {
    title: "Đã bán",
    noneForSale: "Không có lô nào trong khay này được đánh dấu để bán.",
    notCountedPrompt:
      "Khay này chưa được đếm cây, vui lòng đếm trước khi ghi nhận bán.",
    countThisTray: "Đếm khay này",
    howManySold: "Đã bán bao nhiêu cây từ khay này?",
    priceEachLabel: "Giá mỗi cây (£)",
    priceProblem: "Vui lòng nhập giá theo bảng Anh và xu, ví dụ 4.50.",
    noPotSizeHelp:
      "Khay này chưa có cỡ chậu nên không tự điền giá từ danh mục cây. Hãy nhập giá bán mỗi cây hoặc để trống nếu không rõ.",
    offlinePriceHelp:
      "Hiện không đọc được danh sách cây. Hãy ghi giá bán của từng cây, hoặc để trống nếu không biết.",
    noListedPriceHelp:
      "Danh mục cây chưa có giá cho cỡ chậu này. Hãy nhập giá bán mỗi cây hoặc để trống nếu không rõ.",
    listedPriceHelp:
      "Đây là giá niêm yết cho cỡ {potSize}. Hãy sửa nếu bán ở mức giá khác.",
    whoBoughtLegend: "Ai đã mua?",
    buyerGarden: "Người mua trực tiếp cho vườn nhà mình",
    buyerBusiness: "Doanh nghiệp, hoặc đơn đặt qua mạng, điện thoại hay thư",
    businessPassportNote:
      "Cây bán cho đơn vị cảnh quan, người làm vườn thuê, cửa hàng, chính quyền địa phương hoặc tổ chức từ thiện, hay được đặt qua mạng, điện thoại hoặc thư, cần hộ chiếu thực vật Vương quốc Anh trước khi rời vườn, kể cả khi bạn tự giao.",
    ownerMoneyNote:
      "Thao tác này trừ cây khỏi khay. Tổng tiền thu quầy trong ngày vẫn nhập ở mục Tài chính.",
    continueToPassportButton: "Tiếp tục tới hộ chiếu thực vật",
    recordSaleButton: "Ghi nhận bán hàng",
    waitingDescription: "Đã bán {what} từ {code}",
    done: "Đã ghi nhận bán {what}.{note}",
  },
  plantHealth: {
    title: "Kiểm tra sức khỏe cây",
    theOwner: "chủ vườn",
    callSheetTray: "Khay: {tray}",
    callSheetPlants: "Cây: {plants}",
    callSheetEmpty: "Trống",
    callSheetFindings: "Đã thấy gì: {findings}",
    callSheetRelated: "Các khay liên quan bị giữ: {trays}",
    callSheetOnward: "Cây đã gửi tới: {recipients}",
    callSheetRecipientItem: "{recipient} ({quantity} vào {day}, {reference})",
    aphaWhoRequired: "Hãy nhập ai đã liên hệ APHA.",
    aphaSaved:
      "Đã lưu thông tin báo APHA. Lệnh tạm giữ vẫn còn cho đến khi được gỡ.",
    aphaAlreadySaved:
      "Báo cáo này đã được lưu từ trước, chưa có các thay đổi cuối của bạn. Để thêm, hãy ghi một cập nhật khác.",
    aphaHoldChanged:
      "Lệnh tạm giữ của khay này đã thay đổi. Hãy quay lại kiểm tra khay trước khi ghi cuộc gọi tới APHA.",
    aphaSaveFailed:
      "Không lưu được thông tin báo APHA. Hãy kiểm tra ngày và người gọi.",
    mistakeFindingsRequired:
      "Hãy giải thích vì sao lệnh tạm giữ này bị ghi nhầm.",
    holdStepsHeading: "Các bước khi tạm giữ kiểm dịch thực vật",
    heldBecauseOrigin:
      "Khay này bị giữ vì có vấn đề nghi ngờ được ghi ở {code}.",
    openTrayButton: "Mở {code}",
    step1Heading: "1. Để riêng các cây này",
    step1Body:
      "Hãy cách ly cây. Không di chuyển, bán, sang chậu hay phun thuốc, bón phân trừ khi thanh tra APHA chỉ dẫn.",
    whatWasSeenLabel: "Đã thấy gì:",
    relatedTraysHeading: "Các khay bị giữ cùng nhau ({count}):",
    holdStartedHere: " (bắt đầu tạm giữ ở đây)",
    alreadySentHeading: "Đã gửi cho khách từ các lô này:",
    onwardRecipientLine: {
      other: "{day} · {recipient} · {count} cây ({reference})",
    },
    billedTo: "Hóa đơn xuất cho {name}.",
    step2Heading: "2. Báo cho {owner}",
    step2OwnerBody:
      "Hãy bảo đảm mọi người trong vườn ươm biết các khay này đang bị giữ và không được di chuyển, sang chậu, phun thuốc, bón phân hay bán.",
    step2StaffBody:
      "Hãy báo ngay cho {owner} để kiểm tra cây, gọi APHA và làm theo chỉ dẫn của thanh tra.",
    step3Heading: "3. Báo cho APHA",
    step3Body:
      "Hãy gọi ngay bộ phận kiểm dịch thực vật của APHA theo số {phone} (Anh và xứ Wales) nếu nghi có sâu bệnh bắt buộc khai báo theo luật.",
    aphaGuidanceShort: "Hướng dẫn báo cáo của APHA",
    callNotesCopied: "Đã sao chép ghi chú cuộc gọi",
    copyCallNotes: "Sao chép ghi chú cuộc gọi",
    printButton: "In",
    aphaReportedLead: "Đã báo APHA",
    aphaReported: "{lead} vào {day}, người báo: {by}.",
    aphaReportedWithRef:
      "{lead} vào {day}, người báo: {by}. Mã tham chiếu: {reference}.",
    noAphaReportYet: "Chưa ghi cuộc gọi nào tới APHA cho lệnh tạm giữ này.",
    recordAnotherAphaUpdate: "Ghi thêm cập nhật từ APHA",
    recordAphaContacted: "Ghi việc đã liên hệ APHA",
    aphaFormHeading: "Ghi việc báo APHA",
    aphaWhoLabel: "Ai đã liên hệ APHA",
    aphaWhoPlaceholder: "ví dụ: Sam Fielding",
    aphaDateLabel: "Ngày báo",
    aphaReferenceLabel: "Mã tham chiếu APHA (không bắt buộc)",
    aphaReferencePlaceholder: "Mã hồ sơ hoặc cuộc gọi",
    aphaNotesLabel: "APHA nói gì (không bắt buộc)",
    saveAphaReportButton: "Lưu thông tin báo APHA",
    step4Heading: "4. Thanh tra nói gì",
    step4OwnerOrigin:
      "Dùng biểu mẫu bên dưới khi thanh tra đã gỡ lệnh tạm giữ, hoặc để đánh dấu rằng lệnh bị ghi nhầm. Nếu trong lúc tạm giữ thanh tra yêu cầu chuyển hoặc phun thuốc, bón phân cho các cây này, hãy mở “Di chuyển” hoặc “Đã xử lý” ở khay này.",
    step4FromOrigin: "Chỉ chủ vườn mới gỡ được lệnh tạm giữ này, từ {code}.",
    step4Staff:
      "Chỉ {owner} mới kết thúc được lệnh tạm giữ này sau khi APHA cho phép hoặc xác nhận là nhầm.",
    whatFoundLegend: "Bạn phát hiện thấy gì?",
    clearOption: "Không phát hiện vấn đề sức khỏe cây trồng.",
    minorOption:
      "Phát hiện vấn đề nhỏ như rệp hoặc phấn trắng, không cần khai báo.",
    suspectedOption: "Nghi ngờ sâu bệnh thuộc diện bắt buộc khai báo.",
    releasedOption: "Thanh tra kiểm dịch thực vật đã gỡ bỏ tạm giữ.",
    mistakeOption: "Lệnh tạm giữ này bị ghi nhầm (báo động giả).",
    suspectedGuidance:
      "Hãy cách ly cây. Không di chuyển, bán hay phun thuốc, bón phân cho cây khi chưa có chỉ dẫn của APHA. Báo ngay cho APHA những gì bạn phát hiện theo số 0300 1000 313.",
    suspectedNoticeStaff:
      "Hãy cách ly cây. Không di chuyển, bán hay phun thuốc, bón phân. Hãy báo ngay cho {owner} để kiểm tra cây và báo APHA theo số 0300 1000 313.",
    mistakeCaution:
      "Chỉ dùng khi lệnh tạm giữ bị đặt nhầm, chẳng hạn nhầm khay hoặc rõ ràng là cháy lá do sương giá hay gió. Lời giải thích của bạn được lưu vĩnh viễn trong sổ kiểm dịch thực vật.",
    aphaGuidanceLink: "Mở hướng dẫn khai báo APHA",
    holdStaysNotice:
      "Tạm giữ vẫn giữ nguyên cho đến khi thanh tra gỡ bỏ và chủ vườn ghi nhận xác nhận gỡ bỏ.",
    mistakeLabel: "Vì sao lệnh tạm giữ này bị ghi nhầm?",
    clearedPrompt: "Ai đã gỡ tạm giữ và họ chỉ dẫn gì?",
    sawPrompt: "Bạn nhìn thấy gì?",
    saveHold: "Lưu và đặt cây vào tạm giữ",
    submitMistake: "Kết thúc lệnh tạm giữ ghi nhầm",
    saveClearance: "Lưu xác nhận gỡ tạm giữ",
    saveExamination: "Lưu kết quả kiểm tra",
    findingsRequired: "Vui lòng ghi rõ bạn phát hiện gì hoặc ai đã gỡ tạm giữ.",
    savedSuspected:
      "Đã lưu lần kiểm tra và cây đang bị tạm giữ. Hãy báo APHA theo số 0300 1000 313.",
    savedSuspectedStaff:
      "Đã lưu lần kiểm tra và cây đang bị giữ. Hãy báo ngay cho {owner}.",
    savedMinor: "Đã lưu kết quả kiểm tra và vấn đề nhỏ ghi nhận.",
    savedMistake:
      "Đã kết thúc lệnh tạm giữ ghi nhầm. Lý do được lưu trong sổ kiểm dịch thực vật.",
    savedReleased: "Đã lưu việc cho phép và lệnh tạm giữ khay này đã kết thúc.",
    savedClear: "Đã lưu kết quả kiểm tra.",
    holdChanged:
      "Trạng thái tạm giữ của khay này đã thay đổi. Quay lại kiểm tra lần khám mới nhất trước khi gỡ bỏ.",
    saveFailed: "Không lưu được lần kiểm tra. Hãy xem lại ghi chú rồi thử lại.",
    offline: "Không có kết nối. Hãy giữ trang này mở và thử lại khi có sóng.",
  },
  passportCard: {
    missing: "còn thiếu",
    botanicalName: "Tên khoa học",
    traceabilityCode: "Mã truy xuất",
    origin: "Xuất xứ",
    legend:
      "A là tên khoa học, B là số đăng ký của chúng ta, C là mã lô cây và D là nước nơi trồng cây. E để trống.",
  },
  production: {
    heading: "Khay và thao tác hàng loạt",
    treatmentHeading: "Ghi nhận phun, bón",
    loadingTrays: "Đang tải khay và công việc theo nhóm…",
    loadFailed: "Không tải được những gì đang trồng. Hãy thử lại sau giây lát.",
    backToProduction: "Quay lại Sản xuất",
    backToRecordWork: "Quay lại Ghi nhận công việc",
    backToPlace: "Quay lại {place}",
    thePlace: "vị trí",
    startNewBatch: "Bắt đầu lô cây mới",
    stopChoosing: "Dừng chọn",
    chooseSeveral: "Chọn nhiều khay",
    chooseAllShown: "Chọn tất cả {count} khay đang hiện",
    undoWorkOn: "Hoàn tác công việc ở {code}",
    undidBulkAll: {
      other: "Đã hoàn tác việc đó trên {count} khay.",
    },
    someCouldntUndo: "Một số mục chưa hoàn tác được.",
    undoLeftSummary: {
      other: "{reason} Còn {count} khay cần hoàn tác.",
    },
    undidBulkPartial: {
      other: "Đã hoàn tác việc đó trên {count} khay.",
    },
    undoBulkButton: {
      other: "Hoàn tác trên {count} khay",
    },
    placesLoadProblem:
      "Không tải được danh sách vị trí nên có thể chưa hiện đủ mọi thứ tại vị trí đã chọn. Vui lòng thử lại.",
    unavailablePlace:
      "Vị trí đó không còn sử dụng nên đang hiển thị tất cả vị trí.",
    treatmentHint:
      "Quét nhãn khay hoặc giàn ươm, chọn giàn ươm bên dưới, hoặc chọn khay từ danh sách, rồi cho biết bạn đã dùng gì.",
    treatmentScanLabel: "Quét nhãn khay hoặc giàn ươm",
    treatmentScanPlaceholder: "Mã khay hoặc vị trí",
    treatmentScanAdd: "Thêm vào lựa chọn",
    treatmentByPlaceHeading: "Hoặc chọn theo giàn ươm hay vị trí",
    treatmentPlaceChip: "{place} ({count})",
    treatmentShowAllPlaces: "Hiện tất cả {count} vị trí",
    treatmentShowFewerPlaces: "Hiện ít vị trí hơn",
    treatmentAddedTray: "Đã thêm {code}.",
    treatmentTrayAlreadyChosen: "{code} đã được chọn rồi.",
    treatmentTrayNotFound: "Không có khay đang trồng nào mang nhãn {code}.",
    treatmentAddedPlace: {
      other: "Đã thêm {count} khay ở {place}.",
    },
    treatmentPlaceAlreadyChosen: {
      other: "Tất cả {count} khay ở {place} đã được chọn rồi.",
    },
    treatmentPlaceEmpty: "Không có khay đang trồng nào ở {place}.",
    treatmentPlaceNotFound: "Không có vị trí nào mang nhãn {code}.",
    choosingHint:
      "Chạm hoặc nhấp vào khay để chọn, sau đó chọn thao tác áp dụng bên dưới.",
    findTrayLabel: "Tìm khay",
    findTrayPlaceholder: "Cây, nhãn hoặc lô",
    orderTraysLabel: "Sắp xếp khay",
    sortOldest: "Ở giai đoạn lâu nhất",
    sortNewest: "Mới ở giai đoạn này",
    sortPlant: "Tên cây A đến Z",
    sortMost: "Nhiều cây nhất",
    traysNoun: "khay",
    stageGroupAria: "Giai đoạn",
    allStages: "Tất cả",
    findLabel: "Tìm",
    findPlaceholder: "Cây, nhãn hoặc lô",
    placeLabel: "Vị trí",
    allPlaces: "Mọi vị trí",
    here: "Tại đây",
    supplierLabel: "Nhà cung cấp",
    allSuppliers: "Mọi nhà cung cấp",
    purposeLabel: "Mục đích",
    allPurposes: "Mọi mục đích",
    emptyNothingGrowing:
      "Chưa có gì đang trồng. Hãy bắt đầu lô cây mới để xem tại đây.",
    emptyNoMatch: "Không có mục nào khớp.",
    tableCaption: "Mọi cây đang trồng",
    columns: {
      label: "Nhãn",
      plant: "Cây trồng",
      plants: "Số cây",
      stage: "Giai đoạn",
      purpose: "Mục đích",
      days: "Số ngày",
      place: "Vị trí",
      pot: "Chậu",
      supplier: "Nhà cung cấp",
    },
  },
  photos: {
    kinds: {
      Growing: "Cây trồng",
      Packet: "Gói hạt giống",
      Label: "Nhãn",
      Packaging: "Bao bì",
    },
    day: "Ngày {day}",
    photoFallback: "Ảnh",
    thisBatch: "lô này",
    loadFailed: "Không tải được ảnh của lô cây này.",
    signedOutSave: "Bạn đã bị đăng xuất. Hãy đăng nhập lại để thử lưu ảnh này.",
    smallerFile: "Hãy chọn ảnh JPEG, PNG hoặc WebP nhỏ hơn.",
    saveOfflineKeepOpen:
      "Không lưu được ảnh. Hãy để Hortiplanner mở và thử lại khi có sóng.",
    saveRetry: "Không lưu được ảnh. Hãy thử lại.",
    readFailed:
      "Không đọc được ảnh. Hãy chụp lại hoặc chọn ảnh JPEG, PNG hoặc WebP.",
    discardPhoto: "Bỏ ảnh này",
    stripAria: "Ảnh của lô này",
    dialogAria: "Ảnh",
    addLegend: "Thêm ảnh",
    saving: "Đang lưu ảnh…",
    saveFailed: "Không thể lưu ảnh đó.",
    saveOffline: "Không thể lưu ảnh đó. Hãy kiểm tra kết nối.",
    removeConfirm: "Xóa ảnh này? Ảnh sẽ không thể khôi phục.",
    removeButton: "Xóa ảnh này",
    removeFailed: "Không thể xóa ảnh đó.",
    removeOffline: "Không thể xóa ảnh đó. Hãy kiểm tra kết nối.",
    pending: {
      Growing: "Ảnh cây này chưa được lưu.",
      Packet: "Ảnh gói hạt này chưa được lưu.",
      Label: "Ảnh nhãn này chưa được lưu.",
      Packaging: "Ảnh bao bì này chưa được lưu.",
    },
  },
} as const;
