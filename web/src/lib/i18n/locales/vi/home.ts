export const home = {
  greeting: "Xin chào, {name}",
  screenTitles: {
    home: "Ghi nhận công việc",
    container: "Khay",
    start: "Lô cây mới",
    healthCheck: "Kiểm tra sức khỏe cây",
    camera: "Quét mã",
    settings: "Cài đặt",
    production: "Khay và thao tác hàng loạt",
    place: "Vị trí",
    moveMany: "Di chuyển khay",
    labelSheets: "Tem nhãn trên A4",
    plants: "Cây",
    manage: "Quản lý",
    ask: "Hỏi Hortiplanner",
    needs: "Cần xem xét",
  },
  crumbs: {
    recordWork: "Ghi nhận công việc",
    production: "Sản xuất",
    scan: "Quét mã",
    needsALook: "Cần xem xét",
    plants: "Cây",
    ask: "Hỏi Hortiplanner",
    settings: "Cài đặt",
  },
  topbar: {
    ask: "Hỏi Hortiplanner",
    recordedWorkRegionAria: "Công việc đã ghi nhận",
  },
  banners: {
    backupsStopped:
      "Bản sao lưu có thể đã ngừng chạy. Dữ liệu vườn ươm chưa được bảo vệ cho đến khi khắc phục.",
    backupsNeverReported:
      "Hortiplanner chưa từng nhận báo cáo từ hệ thống sao lưu. Hãy kiểm tra xem dữ liệu vườn ươm có đang được sao lưu không.",
    seeBackups: "Xem sao lưu",
    sending: "Đang gửi…",
    sendNow: "Gửi ngay",
    couldntBeSaved: "Không lưu được: {description}",
    forgetIt: "Bỏ qua mục này",
    othersWaiting: {
      other:
        "Có {count} mục do {name} ghi nhận đang chờ trên thiết bị này. Dữ liệu sẽ gửi khi {name} đăng nhập tại đây.",
    },
    queueUpdateFailed:
      "Thiết bị không thể cập nhật hàng đợi công việc. Kiểm tra bộ nhớ rồi thử lại.",
    queueKeepOpenFailed:
      "Thiết bị không thể cập nhật hàng đợi công việc. Giữ Hortiplanner mở rồi thử lại.",
    noPlaceLabel: "Không có vị trí nào mang nhãn {code}.",
    againPrefix: "Lặp lại: {description}",
    againWithLabel: "Lặp lại: {description}{dot} Nhãn: {code}",
    undonePrefix: "Đã hoàn tác: {words}",
    trayNotUndone: "Chưa hoàn tác được {code}. {problem}",
    undoConfirm:
      "Hoàn tác «{description}»? Mục này vẫn nằm trong lịch sử khay với dấu đã hoàn tác.",
  },
  signal: {
    noSignal: "Không có sóng.",
    cantReach: "Thiết bị này hiện không kết nối được với Hortiplanner.",
    carryOn:
      "Bạn vẫn ghi nhận được công việc trên khay. Công việc được lưu trên thiết bị này và gửi sau.",
    waiting: {
      other:
        "Có {count} mục đang chờ gửi. Hãy giữ Hortiplanner mở, các mục sẽ được gửi ngay khi có thể.",
    },
    alertsNotChecked: "Hiện chưa kiểm tra được cảnh báo và công việc.",
    see: "Xem mục đang chờ",
    hide: "Ẩn mục đang chờ",
    listAria: "Công việc đang chờ gửi",
  },
  gettingStartedDismissFailed:
    "Danh sách thiết lập đã được ẩn trên thiết bị này nhưng chưa lưu được lên máy chủ.",
  readyNotice:
    "Đã sẵn sàng. Khi có việc gì với một khay, hãy quét nhãn của khay và nhấn vào việc đã xảy ra.",
  reloadButton: "Tải lại",
  laterButton: "Để sau",
  waitingBlockedAll: {
    other:
      "{count} mục đang chờ sau một việc không lưu được. Dùng “Thử lại” hoặc “Bỏ qua mục này” bên dưới để gửi được.",
  },
  waitingBlockedSome: {
    other:
      "{count} mục đang chờ gửi ({blocked} mục chờ sau việc không lưu được ở dưới). Khi có sóng trở lại, hãy để Hortiplanner mở và dùng “Thử lại” hoặc “Bỏ qua mục này” bên dưới cho những gì không lưu được.",
  },
  unsavedPhotosOneTray: {
    other:
      "{count} ảnh chưa được lưu. Hãy để Hortiplanner mở và quay lại khay của ảnh khi có sóng để thử lại.",
  },
  unsavedPhotosMultiTrays: {
    other:
      "{count} ảnh chưa được lưu. Hãy để Hortiplanner mở và quay lại các khay của ảnh khi có sóng để thử lại.",
  },
  otherWaitingNamed: {
    other:
      "{count} mục do {name} ghi đang chờ trên thiết bị này. Chúng sẽ được gửi khi {name} đăng nhập tại đây.",
  },
  otherWaitingAnonymous: {
    other:
      "{count} mục ghi trước đó đang chờ trên thiết bị này. Chúng sẽ được gửi khi người ghi đăng nhập tại đây.",
  },
  signOutWaitingWorkSentence: {
    other:
      "{count} mục bạn đã ghi vẫn đang chờ gửi và sẽ được gửi khi bạn đăng nhập lần sau trên thiết bị này.",
  },
  signOutWaitingPhotosSentence: {
    other: "{count} ảnh chưa lưu trên thiết bị này sẽ mất nếu bạn đăng xuất.",
  },
  signOutWaitingBoth: "{waiting} {photos} Vẫn đăng xuất?",
  signOutWaitingOnlyWork: {
    other:
      "{count} mục bạn đã ghi vẫn đang chờ gửi và sẽ được gửi khi bạn đăng nhập lần sau trên thiết bị này. Vẫn đăng xuất?",
  },
  signOutWaitingOnlyPhotos: {
    other:
      "{count} ảnh chưa lưu trên thiết bị này sẽ mất nếu bạn đăng xuất. Vẫn đăng xuất?",
  },
  signOutEverywhereBoth:
    "Đăng xuất trên thiết bị này và mọi điện thoại, máy tính khác bạn đang đăng nhập? {waiting} {photos}",
  signOutEverywhereWork: {
    other:
      "Đăng xuất trên thiết bị này và mọi điện thoại, máy tính khác bạn đang đăng nhập? {count} mục bạn đã ghi vẫn đang chờ gửi và sẽ được gửi khi bạn đăng nhập lần sau trên thiết bị này.",
  },
  signOutEverywherePhotos: {
    other:
      "Đăng xuất trên thiết bị này và mọi điện thoại, máy tính khác bạn đang đăng nhập? {count} ảnh chưa lưu trên thiết bị này sẽ mất.",
  },
  signOutEverywhereFailed:
    "Không đăng xuất được trên các thiết bị khác. Hãy thử lại.",
  done: {
    savedOnDevice: "{message}. Tạm lưu trên thiết bị này.",
    seeTraysAt: "Xem các khay ở {place}",
    undoQueuedFor: "Việc hoàn tác tạm lưu trên thiết bị này: {words}",
  },
  lookup: {
    heading: "Tìm khay hoặc vị trí",
    useCamera: "Dùng camera",
    codeLabel: "Quét nhãn hoặc nhập mã",
    codePlaceholderShort: "C000012",
    codePlaceholderLong: "Mã khay hoặc vị trí",
    codeEmptyAlert:
      "Ô nhập đang trống. Hãy quét nhãn hoặc gõ mã in trên nhãn, ví dụ C000012 cho khay hay P0003 cho vị trí.",
    openLabelButton: "Mở nhãn này",
    findTrayLabel: "Không có nhãn? Tìm khay",
    findTrayPlaceholder: "Tên cây, vị trí hoặc mã",
    findTrayEmpty:
      "Không tìm thấy khay nào như vậy. Hãy thử tên cây hoặc bấm kính lúp ở trên cùng.",
    fromDeviceNotice:
      "Không tải được các khay mới nhất nên đang tìm trong các khay lưu lần cuối trên thiết bị này.",
    traysFoundAria: "Khay tìm thấy",
    emptyContainer: "Trống",
    noPlaceRecorded: "Chưa ghi vị trí",
    showingFirst:
      "Đang hiện {shown} trên {total} kết quả đầu. Nhập thêm để thu hẹp.",
  },
  startSomethingNew: {
    heading: "Bắt đầu mục mới",
    printLabelsA4: "In tem nhãn trên A4",
    printLabelsA4Hint: "In nhãn khay, vị trí hoặc cây trên tờ nhãn dán.",
  },
  recent: {
    heading: "Gần đây",
    doItAgain: "Làm lại lần nữa",
    showFewer: "Thu gọn bớt mục",
    showAll: "Xem mọi công việc gần đây",
    showMore: "Xem thêm việc gần đây",
    loadMore: "Tải thêm việc gần đây",
    loadMoreFailed: "Không tải được việc cũ hơn. Hãy thử lại sau giây lát.",
    olderWorkHint: "Xem việc cũ hơn trong lịch sử của khay.",
    undoAll: "Hoàn tác cả {count}",
    hideTrays: "Ẩn các khay",
    showTrays: {
      other: "Hiện {count} khay",
    },
    confirmUndoGroup:
      "Hoàn tác “{summary}”? Mỗi mục vẫn nằm trong lịch sử của khay, được đánh dấu là đã hoàn tác.",
    empty:
      "Chưa ghi nhận việc nào. Hãy quét nhãn, tìm khay hoặc bắt đầu lô cây mới.",
    printLabel: "In nhãn",
    printLabelCode: "In nhãn {code}",
  },
  benchBar: {
    regionAria: "Các giai đoạn trong vườn ươm",
    numbersFrom: "Các con số này được cập nhật {when}.",
    numbersNotKnown: "Hiện chưa hiển thị được các con số này.",
    buying: "Mua hàng",
    seedStore: "Kho hạt giống",
    growing: "Ươm trồng",
    ready: "Sẵn sàng",
    plantLinesWaiting: {
      other: "dòng cây đang chờ",
    },
    invoicesLogged: {
      other: "hóa đơn đã ghi",
    },
    packetsToCheck: {
      other: "{count} gói · {uncertain} cần kiểm tra",
    },
    packetsReadyToSow: {
      other: "gói sẵn sàng gieo",
    },
    traysGrowing: {
      other: "khay đang trồng",
    },
    traysReadyToSell: {
      other: "khay sẵn sàng bán",
    },
  },
  jobsDue: {
    needsAttention: "Cần làm trước",
    needsALook: "Cần xem xét",
    goTo: "Đi tới {place}",
    alertsRefreshFailed:
      "Không làm mới được cảnh báo. Mở biểu tượng chuông để kiểm tra lại.",
    jobsRefreshFailed:
      "Không làm mới được công việc. Kiểm tra kết nối mạng rồi thử lại.",
    jobDoneStatus: "Đã hoàn thành {title}.",
    markDoneFailed: "Không đánh dấu hoàn thành được.",
    markDoneOffline: "Cần có mạng để đánh dấu hoàn thành công việc.",
    undoTooLate:
      "Không thể hoàn tác nữa vì chỉ có thể hoàn tác công việc trong vòng 15 phút.",
    undoOffline: "Cần có mạng để hoàn tác.",
    heading: "Công việc đến hạn",
    noneDueToday: "Hôm nay không có việc nào đến hạn.",
    daysLate: {
      other: "Trễ {count} ngày",
    },
    dueToday: "Đến hạn hôm nay",
    lastDone: "lần cuối {day}",
    lastDoneBy: "lần cuối {day} bởi {by}",
    showFewerJobs: "Thu gọn bớt việc",
    showAllJobsDue: {
      other: "Xem cả {count} việc cần làm",
    },
    seeAllJobs: "Xem tất cả công việc",
    todayHeading: "Hôm nay",
    upToDate: "Bạn đã xử lý xong hết. Không còn việc nào chờ ở đây.",
    upToDateStaff: "Hôm nay không có công việc nào đến hạn.",
  },
  needs: {
    heading: "Cần xem xét",
    viewAria: "Chế độ xem Cần xem xét",
    alertsTab: "Cảnh báo",
    missingDetailsTab: "Thông tin thiếu",
    checkFailed:
      "Hiện chưa kiểm tra được danh sách này. Vui lòng thử lại sau một phút.",
    offlineCheckedAt:
      "Danh sách này kiểm tra lần cuối lúc {checked}, và hiện không có mạng để cập nhật lại.",
    offlineNeedsSignal: "Danh sách này cần có kết nối mạng.",
    needsAttention: "Cần làm trước",
    housekeeping: "Dọn dẹp hồ sơ",
    nothingNeedsALook: "Hiện không có gì cần xem xét.",
    nothingNeedsALookStaff:
      "Hiện không có lời nhắc nào cho bạn. Lời nhắc về sức khỏe cây và giấy tờ được gửi cho chủ vườn.",
    openMissingDetails: "Mở Thông tin thiếu ({count})",
    placeNames: {
      record: "Ghi nhận công việc",
      data: "Dữ liệu và sao lưu",
      nursery: "Thông tin vườn ươm",
      register: "Sổ kiểm dịch thực vật",
      plants: "Cây",
      climate: "Khí hậu",
      invoices: "Hóa đơn bán hàng",
      production: "Sản xuất",
      "seed-stock": "Kho hạt giống",
      jobs: "Công việc",
      costs: "Chi phí cần bổ sung",
      resolve: "Thông tin thiếu",
    },
    kickers: {
      syncIssue: "Lỗi đồng bộ",
      backups: "Sao lưu",
      plantHealth: "Kiểm dịch thực vật",
      passports: "Hộ chiếu",
      seedStore: "Kho hạt giống",
      jobs: "Công việc",
      traceability: "Nguồn gốc",
      costs: "Chi phí",
      invoices: "Hóa đơn bán hàng",
      production: "Sản xuất",
      climate: "Khí hậu",
      other: "Khác",
    },
    actions: {
      reviewUnsaved: "Xem việc chưa lưu",
      checkBackups: "Kiểm tra sao lưu",
      viewHeldTrays: "Xem khay đang tạm giữ",
      openConsignments: "Mở lô giao hàng",
      updateNurseryDetails: "Cập nhật thông tin vườn ươm",
      updateRenewalDate: "Cập nhật ngày gia hạn",
      checkPlantHealth: "Kiểm tra sức khỏe cây trồng",
      recordPassports: "Ghi nhận hộ chiếu",
      addBotanicalNames: "Thêm tên khoa học",
      checkXylella: "Kiểm tra cây ký chủ Xylella",
      checkSeedStore: "Kiểm tra kho hạt giống",
      viewLateJobs: "Xem việc quá hạn",
      openRecordWork: "Mở Ghi nhận công việc",
      linkSeedAndInvoices: "Ghi nguồn gốc",
      fillInCosts: "Điền chi phí",
      viewOverdueInvoices: "Xem hóa đơn bán hàng quá hạn",
      countSeedlings: "Đếm cây con",
      reviewReadyTrays: "Xem các khay sẵn sàng",
      checkSeedPackets: "Kiểm tra gói hạt giống",
      openClimate: "Mở Khí hậu",
    },
    refusedTitle: {
      other: "Không lưu được {count} mục bạn đã ghi nhận",
    },
    refusedWhy: {
      other:
        "Dữ liệu vẫn nằm trên thiết bị này. Bạn có thể thử gửi lại hoặc bỏ qua trong Ghi nhận công việc.",
    },
    bellName: {
      zero: "Cần xem xét, hiện không có mục nào",
      other: "Cần xem xét, {count} mục",
    },
    announcementOne: "Có mục mới cần xem xét: {title}.",
    announcementMany: {
      other: "Còn {count} mục nữa cần xem.",
    },
  },
  camera: {
    scanHeading: "Quét nhãn",
    fallbackHeading: "Tìm khay hoặc vị trí",
    stopCamera: "Tắt camera",
    unavailable: "Camera không khả dụng",
    stillUnavailable: "Camera vẫn không khả dụng",
    continuousUnavailable:
      "Camera không khả dụng. Hãy kiểm tra quyền truy cập camera của Hortiplanner.",
    startingCamera: "Đang bật camera…",
    tryCameraAgain: "Thử mở camera lại",
    typeInstead: "Nhập mã thay vì quét",
    useTheCamera: "Dùng camera",
    instructions: "Đưa mã vuông trên tem nhãn vào trước camera.",
    problems: {
      notAllowed:
        "Hortiplanner chưa được phép dùng camera. Bạn có thể nhập mã hoặc tìm khay bên dưới. Để quét mã, hãy cấp quyền camera trong cài đặt trình duyệt rồi thử lại.",
      notFound:
        "Không tìm thấy camera trên thiết bị này. Bạn có thể nhập mã hoặc tìm khay bên dưới.",
      inUse:
        "Camera không khởi động được, có thể ứng dụng khác đang dùng. Hãy nhập mã, tìm khay bên dưới hoặc đóng ứng dụng kia rồi thử lại.",
      generic:
        "Camera không khởi động được. Bạn có thể nhập mã, tìm khay bên dưới hoặc thử mở lại camera.",
    },
  },
} as const;
