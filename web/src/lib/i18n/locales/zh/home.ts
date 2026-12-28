export const home = {
  greeting: "你好，{name}",
  screenTitles: {
    home: "记录作业",
    container: "托盘",
    start: "新建批次",
    healthCheck: "植物健康检查",
    camera: "扫码",
    settings: "设置",
    production: "托盘与批量操作",
    place: "位置",
    moveMany: "移动托盘",
    labelSheets: "A4 标签纸",
    plants: "植物",
    manage: "管理",
    ask: "询问 Hortiplanner",
    needs: "待处理",
  },
  crumbs: {
    recordWork: "记录作业",
    production: "生产",
    scan: "扫码",
    needsALook: "待处理",
    plants: "植物",
    ask: "询问 Hortiplanner",
    settings: "设置",
  },
  topbar: {
    ask: "询问 Hortiplanner",
    recordedWorkRegionAria: "已记录的作业",
  },
  banners: {
    backupsStopped: "数据备份可能已停止。解决之前，苗圃数据未受备份保护。",
    backupsNeverReported:
      "Hortiplanner 从未收到备份回报。请检查苗圃记录是否正在正常备份。",
    seeBackups: "查看备份",
    sending: "正在发送…",
    sendNow: "立即发送",
    couldntBeSaved: "无法保存：{description}",
    forgetIt: "放弃此条",
    othersWaiting: {
      other:
        "{name} 记录的 {count} 条作业正暂存在此设备上，待 {name} 在此登录时会自动发送。",
    },
    queueUpdateFailed: "此设备无法更新待发送列表，请检查存储空间后重试。",
    queueKeepOpenFailed:
      "此设备无法更新待发送列表，请保持 Hortiplanner 打开并重试。",
    noPlaceLabel: "没有位置使用标签 {code}。",
    againPrefix: "再次记录：{description}",
    againWithLabel: "再次记录：{description}{dot} 标签：{code}",
    undonePrefix: "已撤销：{words}",
    trayNotUndone: "{code} 未能撤销。{problem}",
    undoConfirm:
      "确定撤销“{description}”？该条目仍会保留在托盘历史中并标为已撤销。",
  },
  signal: {
    noSignal: "没有信号。",
    cantReach: "此设备暂时无法连接 Hortiplanner。",
    carryOn: "您仍可记录托盘作业。记录会保存在此设备上，稍后发送。",
    waiting: {
      other:
        "有 {count} 条记录等待发送。请保持 Hortiplanner 打开，能发送时会自动发送。",
    },
    alertsNotChecked: "暂时无法检查提醒和作业。",
    see: "查看等待发送的记录",
    hide: "隐藏等待发送的记录",
    listAria: "等待发送的作业",
  },
  gettingStartedDismissFailed:
    "设置清单已在此设备上收起，但暂时无法保存到服务器。",
  readyNotice: "准备就绪。托盘有任何情况时，请扫描其标签并点选发生了什么。",
  reloadButton: "重新加载",
  laterButton: "稍后",
  waitingBlockedAll: {
    other:
      "有 {count} 项排在未能保存的工作之后。请用下方的“重试”或“放弃此条”让它们发送。",
  },
  waitingBlockedSome: {
    other:
      "有 {count} 项等待发送（其中 {blocked} 项排在下方未能保存的工作之后）。恢复信号后请保持 Hortiplanner 打开，并对未能保存的内容使用下方的“重试”或“放弃此条”。",
  },
  unsavedPhotosOneTray: {
    other:
      "有 {count} 张照片尚未保存。请保持 Hortiplanner 打开，有信号后回到所属托盘重试。",
  },
  unsavedPhotosMultiTrays: {
    other:
      "有 {count} 张照片尚未保存。请保持 Hortiplanner 打开，有信号后回到各自的托盘重试。",
  },
  otherWaitingNamed: {
    other:
      "{name} 记录的 {count} 项正在此设备上等待。{name} 在此登录后就会发送。",
  },
  otherWaitingAnonymous: {
    other: "之前记录的 {count} 项正在此设备上等待。记录人在此登录后就会发送。",
  },
  signOutWaitingWorkSentence: {
    other: "您记录的 {count} 项仍在等待发送，下次您在此设备上登录时会发送。",
  },
  signOutWaitingPhotosSentence: {
    other: "如果退出登录，此设备上 {count} 张未保存的照片将会丢失。",
  },
  signOutWaitingBoth: "{waiting} {photos} 仍要退出登录吗？",
  signOutWaitingOnlyWork: {
    other:
      "您记录的 {count} 项仍在等待发送，下次您在此设备上登录时会发送。仍要退出登录吗？",
  },
  signOutWaitingOnlyPhotos: {
    other:
      "如果退出登录，此设备上 {count} 张未保存的照片将会丢失。仍要退出登录吗？",
  },
  signOutEverywhereBoth:
    "要在此设备和您已登录的所有其他手机、电脑上退出登录吗？{waiting} {photos}",
  signOutEverywhereWork: {
    other:
      "要在此设备和您已登录的所有其他手机、电脑上退出登录吗？您记录的 {count} 项仍在等待发送，下次您在此设备上登录时会发送。",
  },
  signOutEverywherePhotos: {
    other:
      "要在此设备和您已登录的所有其他手机、电脑上退出登录吗？此设备上 {count} 张未保存的照片将会丢失。",
  },
  signOutEverywhereFailed: "暂时无法在其他设备上退出登录。请重试。",
  done: {
    savedOnDevice: "{message}。暂时保存在此设备上。",
    seeTraysAt: "查看 {place} 的托盘",
    undoQueuedFor: "撤销已暂时保存在此设备上：{words}",
  },
  lookup: {
    heading: "查找托盘或位置",
    useCamera: "使用摄像头",
    codeLabel: "扫描标签或输入编号",
    codePlaceholderShort: "C000012",
    codePlaceholderLong: "托盘或位置编号",
    codeEmptyAlert:
      "输入框为空。请扫描标签，或输入标签上印着的编号，例如托盘 C000012 或位置 P0003。",
    openLabelButton: "打开此标签",
    findTrayLabel: "没有标签？查找托盘",
    findTrayPlaceholder: "植物、位置或编号",
    findTrayEmpty: "找不到这样的托盘。请尝试植物名称，或点按顶部的放大镜。",
    fromDeviceNotice:
      "暂时无法加载最新托盘，因此正在搜索此设备上次保存的托盘。",
    traysFoundAria: "找到的托盘",
    emptyContainer: "空",
    noPlaceRecorded: "未记录位置",
    showingFirst:
      "当前显示共 {total} 条中的前 {shown} 条，继续输入以缩小范围。",
  },
  startSomethingNew: {
    heading: "开始新记录",
    printLabelsA4: "打印 A4 标签纸",
    printLabelsA4Hint: "在不干胶标签纸上打印托盘、位置或植物标签。",
  },
  recent: {
    heading: "最近记录",
    doItAgain: "再记一次",
    showFewer: "收起部分记录",
    showAll: "查看全部最近作业",
    showMore: "显示更多近期工作",
    loadMore: "加载更多近期工作",
    loadMoreFailed: "暂时无法加载更早的工作。请稍后重试。",
    olderWorkHint: "更早的工作可在托盘的历史中找到。",
    undoAll: "全部撤销 （{count}）",
    hideTrays: "隐藏托盘",
    showTrays: {
      other: "显示 {count} 个托盘",
    },
    confirmUndoGroup:
      "撤销“{summary}”？每条记录都会保留在所属托盘的历史中，并标记为已撤销。",
    empty: "尚无记录。请扫描标签、查找托盘或新建批次。",
    printLabel: "打印标签",
    printLabelCode: "打印标签 {code}",
  },
  benchBar: {
    regionAria: "苗圃阶段",
    numbersFrom: "这些数字更新于 {when}。",
    numbersNotKnown: "暂时无法显示这些数字。",
    buying: "采购",
    seedStore: "种子库",
    growing: "培育",
    ready: "可售",
    plantLinesWaiting: {
      other: "条植物明细待处理",
    },
    invoicesLogged: {
      other: "张发票已录入",
    },
    packetsToCheck: {
      other: "{count} 袋 · {uncertain} 项待核对",
    },
    packetsReadyToSow: {
      other: "袋可播种",
    },
    traysGrowing: {
      other: "盘在培",
    },
    traysReadyToSell: {
      other: "盘可售",
    },
  },
  jobsDue: {
    needsAttention: "先处理",
    needsALook: "待处理",
    goTo: "前往{place}",
    alertsRefreshFailed: "无法刷新提醒，请点击铃铛重试。",
    jobsRefreshFailed: "无法刷新作业计划，请检查网络后重试。",
    jobDoneStatus: "“{title}”已完成。",
    markDoneFailed: "未能标记完成。",
    markDoneOffline: "标记作业完成需要联网。",
    undoTooLate: "已超过 15 分钟撤销时限，无法撤销该作业。",
    undoOffline: "撤销操作需要联网。",
    heading: "到期作业",
    noneDueToday: "今天没有到期作业。",
    daysLate: {
      other: "逾期 {count} 天",
    },
    dueToday: "今日到期",
    lastDone: "上次完成：{day}",
    lastDoneBy: "上次由 {by} 于 {day} 完成",
    showFewerJobs: "收起部分作业",
    showAllJobsDue: {
      other: "显示全部 {count} 项待办作业",
    },
    seeAllJobs: "查看全部作业计划",
    todayHeading: "今天",
    upToDate: "全部已完成，这里没有待办事项。",
    upToDateStaff: "今天没有到期的作业。",
  },
  needs: {
    heading: "待处理",
    viewAria: "待处理视图",
    alertsTab: "提醒",
    missingDetailsTab: "待补全信息",
    checkFailed: "暂时无法检查此列表，请一分钟后再试。",
    offlineCheckedAt: "此列表上次更新于 {checked}，当前无网络无法重新检查。",
    offlineNeedsSignal: "查看此列表需要联网。",
    needsAttention: "先处理",
    housekeeping: "日常整理",
    nothingNeedsALook: "目前没有需要处理的事项。",
    nothingNeedsALookStaff:
      "目前没有给您的提醒。植物健康和文件方面的提醒会发给负责人。",
    openMissingDetails: "打开待补全信息（{count}）",
    placeNames: {
      record: "记录作业",
      data: "数据与备份",
      nursery: "苗圃资料",
      register: "植物健康登记簿",
      plants: "植物",
      climate: "温湿度",
      invoices: "销售发票",
      production: "生产",
      "seed-stock": "种子库",
      jobs: "作业计划",
      costs: "待补成本",
      resolve: "待补全信息",
    },
    kickers: {
      syncIssue: "同步问题",
      backups: "备份",
      plantHealth: "植物健康",
      passports: "植物护照",
      seedStore: "种子库",
      jobs: "作业计划",
      traceability: "来源",
      costs: "成本",
      invoices: "销售发票",
      production: "生产",
      climate: "温湿度",
      other: "其他",
    },
    actions: {
      reviewUnsaved: "查看未保存作业",
      checkBackups: "检查备份",
      viewHeldTrays: "查看隔离托盘",
      openConsignments: "打开发货单",
      updateNurseryDetails: "更新苗圃资料",
      updateRenewalDate: "更新续期日期",
      checkPlantHealth: "检查植物健康",
      recordPassports: "补录植物护照",
      addBotanicalNames: "补充植物学名",
      checkXylella: "核查 Xylella 寄主",
      checkSeedStore: "检查种子库",
      viewLateJobs: "查看逾期作业",
      openRecordWork: "打开记录作业",
      linkSeedAndInvoices: "注明来源",
      fillInCosts: "补全成本",
      viewOverdueInvoices: "查看逾期的销售发票",
      countSeedlings: "清点幼苗",
      reviewReadyTrays: "复核可售托盘",
      checkSeedPackets: "核查种子袋",
      openClimate: "打开温湿度",
    },
    refusedTitle: {
      other: "您记录的 {count} 项作业未能保存",
    },
    refusedWhy: {
      other: "它们仍保留在此设备上。您可在“记录作业”中重试或放弃。",
    },
    bellName: {
      zero: "待处理，目前无事项",
      other: "待处理，{count} 项",
    },
    announcementOne: "有新的待处理事项：{title}。",
    announcementMany: {
      other: "还有 {count} 项待处理。",
    },
  },
  camera: {
    scanHeading: "扫描标签",
    fallbackHeading: "查找托盘或位置",
    stopCamera: "关闭摄像头",
    unavailable: "摄像头不可用",
    stillUnavailable: "摄像头仍不可用",
    continuousUnavailable: "摄像头不可用，请检查是否已授权 Hortiplanner 使用。",
    startingCamera: "正在启动摄像头…",
    tryCameraAgain: "重新尝试摄像头",
    typeInstead: "改为输入编号",
    useTheCamera: "使用摄像头",
    instructions: "请将标签上的方形二维码对准摄像头。",
    problems: {
      notAllowed:
        "Hortiplanner 未获摄像头使用权限。您可以在下方输入编号或搜索托盘。如需扫码，请在浏览器设置中允许摄像头权限后再试。",
      notFound: "此设备上未检测到摄像头。您可以在下方输入编号或搜索托盘。",
      inUse:
        "摄像头未能启动，可能正被其他应用占用。您可以在下方输入编号或搜索托盘，或关闭其他应用后重试。",
      generic:
        "摄像头未能启动。您可以在下方输入编号、搜索托盘，或重试启动摄像头。",
    },
  },
} as const;
