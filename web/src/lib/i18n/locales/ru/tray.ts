export const tray = {
  stages: {
    Sown: "Посеяно",
    Cuttings: "Черенки",
    BoughtIn: "Закуплено",
    Germinated: "Взошло",
    PrickedOut: "Распикировано",
    PottedOn: "Пересажено",
    Ready: "Готово",
    notRecorded: "Не записано",
  },
  timeAtStage: {
    today: "сегодня",
    days: {
      one: "{count} день",
      few: "{count} дня",
      many: "{count} дней",
      other: "{count} дней",
    },
  },
  chipTrays: {
    one: "{count} лоток",
    few: "{count} лотка",
    many: "{count} лотков",
    other: "{count} лотков",
  },
  purpose: {
    ForSale: {
      label: "На продажу",
      shortLabel: "На продажу",
      hint: "Растения питомника для прямой продажи или продажи по счёту.",
    },
    DisplayOrSeedSaving: {
      label: "Показ / семена",
      shortLabel: "Показ / семена",
      hint: "Остаются в питомнике для показа или сбора семян. Их осматривают вместе с остальными, но не отмечают готовыми и не продают.",
    },
    PersonalUse: {
      label: "Личные нужды",
      shortLabel: "Личные нужды",
      hint: "Частный сад или для семьи. Исключены из продаж, затрат и коммерческих списков.",
    },
  },
  containerKinds: {
    Tray: "Лоток",
    PotGroup: "Группа горшков",
    BenchLot: "Отдельная группа на стеллаже",
    GardenBed: "Грядка",
  },
  containerKindsPlural: {
    Tray: "лотки",
    PotGroup: "группы горшков",
    BenchLot: "отдельные группы на стеллаже",
    GardenBed: "грядки",
  },
  sowing: {
    choices: {
      Counted: "Точно посчитано",
      About: "Примерно…",
      Grams: "По весу",
      Packet: "Пакетик",
      Unknown: "Не знаю",
    },
    packetShares: {
      Whole: "Весь пакетик",
      Half: "Половина",
      Part: "Часть",
    },
    aboutSeeds: {
      one: "около {count} семени",
      few: "около {count} семян",
      many: "около {count} семян",
      other: "около {count} семян",
    },
    grams: "{amount} г",
    wholePacket: "целый пакетик",
    wholePackets: {
      one: "{count} целый пакетик",
      few: "{count} целых пакетика",
      many: "{count} целых пакетиков",
      other: "{count} целых пакетиков",
    },
    halfPacket: "полпакетика",
    partPacket: "часть пакетика",
    notKnown: "неизвестно",
    notKnownCap: "Неизвестно",
    amountNotKnown: "количество неизвестно",
    aboutSeedsOf: {
      one: "Около {count} семени:",
      few: "Около {count} семян:",
      many: "Около {count} семян:",
      other: "Около {count} семян:",
    },
    gramsOf: "{amount} г:",
    aPacketOf: "Пакетик:",
    packetsOf: {
      one: "{count} пакетик:",
      few: "{count} пакетика:",
      many: "{count} пакетиков:",
      other: "{count} пакетиков:",
    },
    halfPacketOf: "Полпакетика:",
    partPacketOf: "Часть пакетика:",
    someOf: "Немного:",
    aboutLine: "Примерно {count}",
  },
  layout: {
    inLayout: "В: {layout}",
    inLayoutCells: "В {layout} яч.",
    inLayoutLower: "в: {layout}",
    inLayoutCellsLower: "в {layout} яч.",
    halfSeedTray: "Половина посевного лотка",
    halfSeedTrayLower: "половина посевного лотка",
    halfModuleTray: "Половина кассеты на {cells} ячеек",
    halfModuleTrayLower: "половина кассеты на {cells} яч.",
    seedTrays: {
      one: "{amount} посевной лоток",
      few: "{amount} посевных лотка",
      many: "{amount} посевных лотков",
      other: "{amount} посевных лотков",
    },
    moduleTrays: {
      one: "{amount} кассета на {cells} яч.",
      few: "{amount} кассеты на {cells} яч.",
      many: "{amount} кассет на {cells} яч.",
      other: "{amount} кассет на {cells} яч.",
    },
    cellsUsedIn: {
      one: "занята {count} ячейка в {trays}",
      few: "заняты {count} ячейки в {trays}",
      many: "занято {count} ячеек в {trays}",
      other: "занято {count} ячеек в {trays}",
    },
    halfATray: "половина лотка",
    traysCount: {
      one: "{amount} лоток",
      few: "{amount} лотка",
      many: "{amount} лотков",
      other: "{amount} лотков",
    },
    cellsUsedOutOf: {
      one: "Занята {count} ячейка из {capacity} в {trays}.",
      few: "Заняты {count} ячейки из {capacity} в {trays}.",
      many: "Занято {count} ячеек из {capacity} в {trays}.",
      other: "Занято {count} ячеек из {capacity} в {trays}.",
    },
    plantsWontFit:
      "Растения ({plants}) не поместятся в {trays} по {cells} ячеек. Добавьте лотков или проверьте количество.",
  },
  lossReasons: {
    FailedToGerminate: "Не взошли",
    DampingOff: "Чёрная ножка",
    Pest: "Вредитель",
    Disease: "Болезнь",
    Frost: "Заморозок",
    Other: "Другое",
  },
  outcomes: {
    signedOut: "Вы вышли из системы. Войдите снова.",
    belowZero:
      "Здесь нет столько растений. Проверьте число или пересчитайте остаток.",
    belowZeroBeforeCount:
      "В то время, до более позднего подсчёта, в лотке не было столько растений. Проверьте дату и число или откройте историю лотка, чтобы посмотреть прежние работы и подсчёт.",
    belowZeroBeforeCountCorrect:
      "Это изменение нельзя сохранить: до более позднего подсчёта в лотке осталось бы меньше нуля растений. Откройте историю лотка, чтобы посмотреть прежние работы и подсчёт.",
    notInContainer:
      "Этого растения нет в этом лотке. Начните заново с этикетки.",
    idInUse: "Запись наложилась на другое действие. Повторите запись ещё раз.",
    soldByInvoice:
      "Продажу здесь отменить нельзя. Аннулируйте её кредит-нотой в разделе «Счета покупателям».",
    beforeStart: "В этот день лотка ещё не было. Выберите более поздний день.",
    seedOnly:
      "Лоток оказался бы в хранилище или коробке с семенами. Сначала перенесите его в теплицу, на стеллаж или грядку.",
    onSite:
      "Лоток оказался бы прямо на площадке, а лотки там не ставят. Сначала перенесите его в теплицу, на стеллаж или грядку.",
    notCountedSold:
      "Этот лоток ещё не посчитан. Посчитайте его, прежде чем записывать продажу.",
    notCounted:
      "Этот лоток ещё не считали. Откройте его снова и укажите, сколько взяли и сколько осталось.",
    nowCountedTransfer:
      "С тех пор этот лоток пересчитали. Откройте его снова, чтобы перенести от точного количества.",
    nowCounted:
      "С тех пор этот лоток пересчитали. Откройте его снова и укажите, сколько растений погибло.",
    noLongerSown:
      "Этот лоток больше не на этапе «Посеяно». Откройте его, чтобы увидеть последние записи.",
    answered:
      "Кто-то уже указал затраты этой партии, поэтому ваши данные не сохранились. Владелец может исправить их при ошибке.",
    suppliesUsed:
      "Сначала отмените расходники, списанные на эту партию в «Выращивании», прежде чем отменять её начало.",
    countedSince:
      "Пока отменить нельзя, потому что растения с тех пор пересчитали. Откройте лоток, куда они попали, отмените этот подсчёт в его истории, а потом отмените это.",
    examinedForPassport:
      "Этот осмотр связан с паспортом растений, поэтому его нельзя отменить.",
    seedStockUnavailable:
      "Этот пакетик уже израсходован или выброшен. Выберите другой или проверьте хранилище семян.",
    exceedsRemainingSeed:
      "В этой партии семян недостаточно учтённого остатка для такого посева. Подтвердите остаток или запишите посев без замера.",
    plantHealthHold:
      "Эти растения на фитосанитарном карантине. Держите их изолированно и свяжитесь с APHA до перемещения, продажи или обработки.",
    notForSaleSold:
      "Партии для показа, сбора семян и личных нужд нельзя продавать. Сначала измените назначение партии, если хотите выставить их на продажу.",
    notForSaleReady:
      "Партии для показа, сбора семян и личных нужд нельзя отметить как готовые к продаже.",
    alreadyCorrected: "Это уже исправлено.",
    storageFailed:
      "Не удалось сохранить работу на этом устройстве. Не закрывайте экран и повторите при наличии связи.",
    storageUncertain:
      "Память устройства заполнена, и ответ потерялся, поэтому эта работа могла уже сохраниться. Посмотрите «Недавнее» в разделе «Запись работ» или историю лотка либо попробуйте ещё раз.",
    serverError: "При сохранении возникла проблема. Можно попробовать ещё раз.",
    rejected: "Запись не принята. Проверьте данные и попробуйте снова.",
    undoDepends:
      "Отменить нельзя, так как от этого зависит более поздняя работа.",
    undoDependsFirst:
      "Отменить нельзя, потому что от этого зависит более поздняя работа. Сначала отмените её.",
    undoBelowZeroBeforeCount:
      "Отменить нельзя: до более позднего подсчёта в лотке осталось бы меньше нуля растений. Откройте историю лотка, чтобы посмотреть прежние работы и подсчёт.",
    undoCountedHereFirst:
      "Пока отменить нельзя, потому что растения с тех пор пересчитали. Сначала отмените подсчёт, а потом это.",
    countedSinceNote:
      " Лоток посчитали позже, поэтому сохраняется посчитанное количество.",
  },
  hardiness: {
    H1a: "H1a, держать выше 15 °C",
    H1b: "H1b, держать выше 10 °C",
    H1c: "H1c, держать выше 5 °C",
    H2: "H2, выдерживает до 1 °C",
    H3: "H3, выдерживает до -5 °C",
    H4: "H4, выдерживает до -10 °C",
    H5: "H5, выдерживает до -15 °C",
    H6: "H6, выдерживает до -20 °C",
    H7: "H7, выдерживает ниже -20 °C",
  },
  recent: {
    alreadyGrowingSeed:
      "Внесено {quantity}: {plant}, уже растут, из семян (дата начала неизвестна){where}{inTrays}",
    alreadyGrowingBoughtIn:
      "Внесено {quantity}: {plant}, уже растут (куплены, дата начала неизвестна){where}{inTrays}",
    alreadyGrowingCuttings:
      "Внесено {quantity}: {plant}, уже растут, из черенков (дата начала неизвестна){where}{inTrays}",
    alreadyGrowingOther:
      "Внесено {quantity}: {plant}, уже растут (дата начала неизвестна){where}{inTrays}",
    sowedUncounted: "Посеяно: {plant}{where}{inTrays}",
    sowedCounted: "Посеяно {quantity}: {plant}{where}{inTrays}",
    received: "Принято {quantity}: {plant}{where}{inTrays}",
    cuttings: "Нарезано {quantity} черенков: {plant}{where}{inTrays}",
    lostAll: "Потеряны все {plant} ({reason})",
    lostSome: "Потеряна часть {plant} ({reason})",
    lostCount: "Потеряно {quantity} {plant} ({reason})",
    moved: "Перенесён {code}{where}",
    pottedOn: "Пересажено {quantity} {plant}{inTrays}",
    prickedOut: "Распикировано {quantity} {plant}{inTrays}",
    counted: "Посчитан {code}",
    germinated: "{code}: появились всходы",
    ready: "{code}: отмечен готовым",
    treated: "Обработка {code}: {product}",
    examinedHold: "{code} поставлена на фитосанитарный карантин",
    examinedAphaReported: "{code}: записано сообщение в APHA",
    examinedReleased: "Снят фитосанитарный карантин с {code}",
    examinedReleasedMistake:
      "{code}: снят фитосанитарный карантин, записанный по ошибке",
    examinedMinor: "Отмечена мелкая проблема здоровья на {code}",
    examinedPassport: "Осмотр {code} для паспорта растений",
    examined: "Осмотр {code}",
    note: "Заметка для {code}",
    soldTray: "Продано {quantity} {plant} из {code}",
    soldInvoice: "Продано {quantity} {plant} по счёту",
    creditReturnWithNumber: "Возвращено {what} при отмене счёта {number}",
    creditReturnGeneric: "Возвращено {what} при отмене счёта",
    group: {
      treatedWith: {
        one: "Обработан {count} лоток: {product}",
        few: "Обработано {count} лотка: {product}",
        many: "Обработано {count} лотков: {product}",
        other: "Обработано {count} лотков: {product}",
      },
      treated: {
        one: "Обработан {count} лоток",
        few: "Обработано {count} лотка",
        many: "Обработано {count} лотков",
        other: "Обработано {count} лотков",
      },
      movedTo: {
        one: "Перенесён {count} лоток в {place}",
        few: "Перенесены {count} лотка в {place}",
        many: "Перенесено {count} лотков в {place}",
        other: "Перенесено {count} лотков в {place}",
      },
      moved: {
        one: "Перенесён {count} лоток",
        few: "Перенесены {count} лотка",
        many: "Перенесено {count} лотков",
        other: "Перенесено {count} лотков",
      },
      ready: {
        one: "Готов к продаже {count} лоток",
        few: "Готовы к продаже {count} лотка",
        many: "Готовы к продаже {count} лотков",
        other: "Готовы к продаже {count} лотков",
      },
      germinated: {
        one: "Записаны всходы в {count} лотке",
        few: "Записаны всходы в {count} лотках",
        many: "Записаны всходы в {count} лотках",
        other: "Записаны всходы в {count} лотках",
      },
      note: {
        one: "Добавлена заметка к {count} лотку",
        few: "Добавлена заметка к {count} лоткам",
        many: "Добавлена заметка к {count} лоткам",
        other: "Добавлена заметка к {count} лоткам",
      },
      lostAll: {
        one: "Записана потеря всех растений в {count} лотке",
        few: "Записана потеря всех растений в {count} лотках",
        many: "Записана потеря всех растений в {count} лотках",
        other: "Записана потеря всех растений в {count} лотках",
      },
      other: {
        one: "{count} действие",
        few: "{count} действия",
        many: "{count} действий",
        other: "{count} действий",
      },
    },
  },
  actions: {
    lost: "Потери",
    move: "Перенести",
    potOn: "Пересадка",
    prickOut: "Пикировка",
    count: "Посчитать",
    treat: "Обработка",
    note: "Заметка",
    passports: "Паспорта растений",
    plantHealth: "Осмотр растений",
    germinated: "Взошло",
    ready: "Готово",
    sold: "Продано",
  },
  when: {
    today: "сегодня",
    yesterday: "вчера",
    daysAgo: {
      one: "{count} день назад",
      few: "{count} дня назад",
      many: "{count} дней назад",
      other: "{count} дней назад",
    },
  },
  history: {
    alreadyGrowingSeed:
      "Внесены уже растущие, из семян: {quantity} (дата начала неизвестна)",
    alreadyGrowingBoughtIn:
      "Внесены уже растущие (куплены): {quantity} (дата начала неизвестна)",
    alreadyGrowingCuttings:
      "Внесены уже растущие, из черенков: {quantity} (дата начала неизвестна)",
    alreadyGrowingOther:
      "Внесены уже растущие: {quantity} (дата начала неизвестна)",
    sownMeasure: "Посеяно: {measure}",
    sownBare: "Посеяно",
    sownCount: "Посеяно: {quantity}",
    arrived: "Поступило: {quantity}",
    cuttingsTaken: "Нарезано черенков: {quantity}",
    germinated: "Взошло",
    prickedOutUncounted: "Распикировано: {quantity} (остаток не посчитан)",
    prickedOutHere: "Распикировано сюда: {quantity}{into}",
    prickedOut: "Распикировано: {quantity}",
    pottedOnUncounted: "Пересажено: {quantity} (остаток не посчитан)",
    pottedOnHere: "Пересажено сюда: {quantity}{into}",
    pottedOn: "Пересажено: {quantity}",
    intoPot: " в {pot}",
    movedTo: "Перенесён в {place}",
    movedToWithInstruction:
      "Новое место: {place} (указание APHA: {instruction})",
    anotherPlace: "другое место",
    lostAll: "все",
    lostSome: "часть",
    lostWithReason: "Потеря: {how} ({reason})",
    lostBare: "Потеря: {how}",
    treatedWith: "Обработано: {product}",
    treatedWithInstruction:
      "Обработка: {product} (указание APHA: {instruction})",
    aProduct: "препарат",
    countedNoValue: "Посчитано{change}",
    roughCount: "Примерный счёт: около {counted}{change}",
    countedExact: "Посчитано: {counted}{change}",
    asExpected: ", как ожидалось",
    note: "Заметка: {text}",
    markedReady: "Отмечено готовым к продаже",
    soldFromTray: "Продано {quantity} из этого лотка",
    soldOnInvoice: "Продано {quantity} по счёту",
    holdRecorded: "Записан фитосанитарный карантин. {findings}",
    holdRecordedBare: "Записан фитосанитарный карантин.",
    reportedToApha: "Сообщено в APHA. {findings}",
    reportedToAphaBare: "Сообщено в APHA.",
    holdEndedMistake:
      "Снят фитосанитарный карантин, записанный по ошибке. {findings}",
    holdEndedMistakeBare: "Снят фитосанитарный карантин, записанный по ошибке.",
    holdReleased: "Фитосанитарный карантин снят. {findings}",
    holdReleasedBare: "Фитосанитарный карантин снят.",
    examinedPassport: "Осмотр для паспорта растений: {findings}",
    noPestsSeen: "вредителей и болезней не обнаружено",
    examinedWithFindings: "Осмотр: {findings}",
    examinedBare: "Осмотрено",
  },
  presets: {
    half: "Половина ({count})",
    all: "Все ({count})",
  },
  view: {
    checkFailedGeneric:
      "Не удалось проверить этот лоток. Попробуйте ещё раз чуть позже.",
    checkFailed: "Не удалось проверить {label}. Попробуйте ещё раз чуть позже.",
    opening: "Открываем {label}…",
    trayCrumb: "Лоток {code}",
    previousPlant: "Предыдущее растение",
    tabOverview: "Обзор",
    tabPlant: "О растении",
    tabPlantShort: "Растение",
    tabEdit: "Изменить партию",
    tabCosting: "Затраты и выручка",
    tabCostsShort: "Затраты",
    tabAddCost: "Сколько стоило?",
    tabHistory: "История",
    tabHistoryCount: "История ({count})",
    backToPlant: "К растению",
    backToTray: "К лотку",
    forTime: "{time}",
    chooseBatchAria: "Выбрать партию в этом лотке",
    traySectionsAria: "Разделы лотка",
    whatsHappened: "Что происходило",
    historyLoadFailed:
      "Не удалось загрузить историю этого лотка. Попробуйте ещё раз чуть позже.",
    recentActivityLoadFailed:
      "Не удалось загрузить последние работы с этим лотком. Попробуйте ещё раз чуть позже.",
    undoneTag: "отменено",
    offlineNotice:
      "Нет соединения. Лоток показан таким, каким устройство запомнило его в последний раз.",
    fromDeviceServer:
      "Не удалось загрузить этот лоток, поэтому показана копия, сохранённая на этом устройстве в последний раз.",
    waitingNotice: {
      one: "{count} запись по этому лотку ещё не отправлена, поэтому число здесь может её не учитывать.",
      few: "{count} записи по этому лотку ещё не отправлены, поэтому число здесь может их не учитывать.",
      many: "{count} записей по этому лотку ещё не отправлены, поэтому число здесь может их не учитывать.",
      other:
        "{count} записей по этому лотку ещё не отправлены, поэтому число здесь может их не учитывать.",
    },
    failedNotice: {
      one: "{count} запись по этому лотку не удалось подтвердить, проверьте её в разделе «Запись работ». Число здесь может её не учитывать.",
      few: "{count} записи по этому лотку не удалось подтвердить, проверьте их в разделе «Запись работ». Число здесь может их не учитывать.",
      many: "{count} записей по этому лотку не удалось подтвердить, проверьте их в разделе «Запись работ». Число здесь может их не учитывать.",
      other:
        "{count} записей по этому лотку не удалось подтвердить, проверьте их в разделе «Запись работ». Число здесь может их не учитывать.",
    },
    holdNotice:
      "Эти растения на фитосанитарном карантине. Держите их изолированно и свяжитесь с APHA до перемещения, продажи или обработки.",
    holdBannerOrigin:
      "Карантин из-за подозрения на проблему: {code}. Держите эти растения отдельно и без указания APHA не переносите, не продавайте и не обрабатывайте их.",
    holdBanner:
      "Эти растения на фитосанитарном карантине. Держите их отдельно и, прежде чем переносить, продавать или обрабатывать, выполните шаги в разделе «Здоровье растений».",
    openPlantHealth: "Открыть «Здоровье растений»",
    healthLoadFailed:
      "Не удалось проверить фитосанитарные карантины. Работу всё равно можно записать, или попробуйте ещё раз.",
    missingPassportBanner:
      "У покупных растений в этом лотке ещё не записан паспорт растений поставщика.",
    openPlantPassports: "Открыть «Паспорта растений»",
    aboutQuantity: "примерно {count}",
    batchCode: "Партия {code}",
    originallySown: "Изначально посеяно: {measure}",
    emptyTray: "Этот лоток пуст.",
    recordingFor: "Запись за {day}",
    whenDoneLabel: "Когда была выполнена эта работа?",
    recordingForHint:
      "Всё, что вы запишете для этого лотка, получит эту дату в течение ближайших получаса или пока вы не вернёте «сегодня».",
    likelyNextStep: "Следующий шаг",
    hideMoreActions: "Скрыть доп. действия",
    moreActionsCount: "Ещё действия ({count})",
    growAndMove: "Уход и перемещение",
    careAndRecords: "Осмотры и записи",
    traceBatch: "Проследить эту партию",
    printLabel: "Печать этикетки",
    costMissingPlants: "Никто ещё не указал стоимость растений этой партии.",
    costMissingSeed: "Никто ещё не указал стоимость семян этой партии.",
    addWhatItCost: "Указать стоимость",
    recentActivity: "Последние записи",
    seeAllCount: "Показать все ({count})",
    siteScanError:
      "{name} занимает всю площадку. Отсканируйте стеллаж или грядку внутри неё.",
    alreadyOnPlace: "{code} уже находится в: {place}.",
    notFound: "Не найдено лотка или горшка с этикеткой {label}.",
    movedToDone: "{code} перенесён в {place}",
    germinatedDone: "{code}: появились всходы",
    readyDone: "{code}: отмечен готовым",
    undoHistoryConfirm:
      "Отменить «{description}»? Запись останется в истории с пометкой «отменено».",
    undoDescription: "Отменить: {entry}",
    undoQueued: "Отменено и пока сохранено на этом устройстве.",
  },
  stepper: {
    howMany: "Сколько",
    invalidRange: "Введите целое число от {min} до {max}.",
    typeInstead: "Ввести число вручную",
  },
  batchChoice: {
    whichPlants: "Какие растения?",
  },
  germinate: {
    title: "Взошло",
    prompt:
      "Сколько взошло? Посчитайте или дайте примерную оценку. Это число будет числиться в лотке до точного пересчёта.",
    useGuess:
      "Использовать примерно {estimate}: прошлые посевы давали {perGram} на грамм",
    roughCheckbox:
      "Это только примерная оценка. Спросить точное число при пикировке",
    saveNumber: "Сохранить это число",
    notSureYet: "Пока не знаю",
    doneWithCount: "{code}: взошло {count} шт. ({plant})",
    doneWithRoughCount: "{code}: взошло примерно {count} шт. ({plant})",
    doneWithoutCount: "{code}: появились всходы",
  },
  lose: {
    title: "Потери",
    uncountedPrompt:
      "Эти растения ещё не считали. Погибли все или только часть?",
    allOfThem: "Все",
    someOfThem: "Часть",
    chooseAllOrSome: "Выберите «Все» или «Часть», затем причину.",
    howMany: "Сколько растений потеряно?",
    howManyLabel: "Сколько потеряно",
    overMax:
      "Здесь только {max}. Введите число от 1 до {max} или пересчитайте лоток.",
    why: "Выберите причину. Потеря записывается сразу.",
    plantHealthHint:
      "Если вредитель или болезнь выглядят необычно или о них, возможно, нужно сообщить в APHA, запишите это в разделе «Здоровье растений», чтобы растения попали на карантин, а владелец получил уведомление.",
    openPlantHealthInstead: "Открыть «Здоровье растений»",
    doneAll: "Потеряны все {plant} ({reason}).{note}",
    doneSome: "Потеряна часть {plant} ({reason}).{note}",
    doneCount: "Потеряно {count} {plant} ({reason}).{note}",
  },
  move: {
    title: "Перенести",
    confirmInspectorFirst:
      "Подтвердите указание инспектора APHA: кто его дал, когда и что нужно сделать.",
    holdLead: "Фитосанитарный карантин:",
    holdNotice:
      "{lead} переносите растения только по указанию инспектора APHA, например в зону изоляции.",
    inspectorOrderedCheckbox:
      "Фитосанитарный инспектор велел нам перенести эти растения.",
    inspectorNameLabel: "Имя инспектора",
    inspectorNamePlaceholder: "например, инспектор Jones",
    inspectorDateLabel: "Дата указания",
    inspectorNoteLabel: "Что было указано",
    inspectorNotePlaceholder: "например, перенести в секцию изоляции",
    scanLabel: "Отсканируйте этикетку места",
    placeCodePlaceholder: "Код места",
    moveHereButton: "Перенести сюда",
    placesLoadFailed:
      "Не удалось загрузить места. Попробуйте ещё раз чуть позже.",
    placesFromDevice:
      "Не удалось обновить места, поэтому показаны те, что сохранены на этом устройстве.",
    inspectorPendingHint:
      "Прежде чем переносить эти растения, поставьте отметку выше и введите имя инспектора, дату и указание.",
    useCamera: "Камера",
    orChoose: "Или выберите:",
    notAPlace: "Это не этикетка места.",
    done: "Перенесён {code} в {place}",
  },
  moveMany: {
    heading: "Перенести лотки",
    placesLoadFailed:
      "Не удалось загрузить места. Попробуйте ещё раз чуть позже.",
    loadingPlaces: "Загружаем места…",
    noPlacesOwner:
      "Мест для лотков пока нет. Сначала добавьте в разделе «Места» теплицу, стеллаж или грядку, а потом вернитесь к переносу.",
    noPlacesStaff:
      "Мест для лотков пока нет. Попросите владельца сначала добавить в разделе «Места» теплицу, стеллаж или грядку.",
    fromDeviceNotice:
      "Hortiplanner сейчас недоступен, поэтому показаны места, сохранённые на этом устройстве.",
    goingTo: "Куда переносим",
    choosePlaceholder: "Выберите или отсканируйте этикетку места…",
    scanEachTray: "Сканируйте каждый лоток для переноса в {place}",
    scanPlaceOrTray: "Сканировать этикетку места или лотка",
    trayOrPlacePlaceholder: "Код лотка или места",
    scanLabel: "Сканировать этикетку",
    moveIt: "Перенести",
    choosePlaceFirst: "Сначала выберите или отсканируйте место назначения.",
    couldntCheck:
      "Не удалось проверить {label}. Попробуйте ещё раз чуть позже.",
    noTrayLabel:
      "Лотка с кодом {code} нет. Код указан на этикетке и выглядит как C000015.",
    alreadyAt: "{code} уже находится в: {place}.",
    movedToSummary: {
      one: "Перенесён {count} лоток в {place}",
      few: "Перенесены {count} лотка в {place}",
      many: "Перенесено {count} лотков в {place}",
      other: "Перенесено {count} лотков в {place}",
    },
    movedSummary: {
      one: "Перенесён {count} лоток",
      few: "Перенесены {count} лотка",
      many: "Перенесено {count} лотков",
      other: "Перенесено {count} лотков",
    },
    movedCountToSentence: {
      one: "Перенесён {count} лоток, новое место: {place}.",
      few: "Перенесено {count} лотка, новое место: {place}.",
      many: "Перенесено {count} лотков, новое место: {place}.",
      other: "Перенесено {count} лотков, новое место: {place}.",
    },
    movedCountSentence: {
      one: "Перенесён {count} лоток.",
      few: "Перенесено {count} лотка.",
      many: "Перенесено {count} лотков.",
      other: "Перенесено {count} лотков.",
    },
    queuedItem: "В {place} · пока сохранено на устройстве",
    movedItem: "Перенесён в {place}",
    undoDescription: "Отменяем перенос {code} в {place}",
    undidMove: "Перенос {code} в {place} отменён.",
    finishedMoving: "Завершить перенос",
  },
  count: {
    title: "Посчитать",
    uncountedMeasured:
      "Посеяно {measure}, и всходы ещё не считали. Сколько растений сейчас?",
    uncountedUnknown: "Их ещё не считали. Сколько растений сейчас?",
    howMany: "Сколько их сейчас?",
    enterHowManyHint:
      "Введите количество. Если ничего не взошло, выберите «Потери» и «Все».",
    done: "Посчитано: {count} ({plant})",
  },
  note: {
    title: "Заметка",
    fieldLabel: "Заметка",
    privacyHint:
      "Заметки хранятся постоянно. Не указывайте в них чужие имена и контактные данные.",
    done: "Заметка добавлена к {code}",
  },
  treat: {
    title: "Обработка",
    onlyBeforeHoldError:
      "Здесь можно записать только обработки, сделанные до начала фитосанитарного карантина.",
    onlyBeforeHoldStatus:
      "Здесь можно сохранить только обработки, сделанные до начала фитосанитарного карантина.",
    confirmInspectorError:
      "Подтвердите указание инспектора APHA или измените дату, чтобы записать обработку до карантина.",
    staffHoldNotice:
      "{lead} здесь можно добавить только обработки, сделанные до его начала. Обработку по указанию инспектора APHA должен записать владелец.",
    whenAppliedLabel: "Когда была эта обработка?",
    heldOnStartDay:
      "Лоток попал на фитосанитарный карантин в первый же день, поэтому более раннюю обработку записать нельзя.",
    datedBeforeHoldOk:
      "Эта обработка была до начала фитосанитарного карантина, поэтому её можно записать как обычно.",
    ownerHoldNotice:
      "{lead} обрабатывайте растения только по указанию инспектора APHA. Чтобы записать обработку до карантина, измените дату ниже.",
    inspectorOrderedCheckbox:
      "Фитосанитарный инспектор велел нам сделать эту обработку.",
    inspectorNotePlaceholder: "например, опрыскать по предписанию APHA",
    inspectorPendingHint:
      "Прежде чем сохранить эту обработку, поставьте отметку выше и введите имя инспектора, дату и указание.",
    productLabel: "Препарат",
    productsUsedAria: "Ранее использованные препараты",
    mappNumberLabel: "Номер MAPP (необязательно)",
    mappNumberPlaceholder: "например, MAPP 19999",
    doseLabel: "Дозировка",
    dosesUsedAria: "Ранее использованные дозировки",
    areaLabel: "Обработанная площадь",
    plantsRecordedAutomatically:
      "Растения в этом лотке записываются автоматически.",
    areasUsedAria: "Предыдущие зоны",
    done: "Обработка {code}: {product}",
  },
  sell: {
    title: "Продано",
    noneForSale: "В этой ёмкости нет партий, предназначенных для продажи.",
    notCountedPrompt:
      "Этот лоток ещё не посчитан. Посчитайте его, прежде чем записывать продажу.",
    countThisTray: "Посчитать этот лоток",
    howManySold: "Сколько продано из этого лотка?",
    priceEachLabel: "Цена за штуку (£)",
    priceProblem: "Укажите цену в фунтах и пенсах, например 4.50.",
    noPotSizeHelp:
      "У этого лотка не задан размер горшка, поэтому цена из справочника не подставится. Введите цену за штуку или оставьте поле пустым, если не знаете.",
    offlinePriceHelp:
      "Не удалось прочитать список растений. Укажите, за сколько продано каждое, или оставьте пустым, если не знаете.",
    noListedPriceHelp:
      "В справочнике растений не указана цена для этого размера горшка. Введите цену за штуку или оставьте пустым, если не знаете.",
    listedPriceHelp:
      "Это цена из справочника для {potSize}. Измените её, если продали по другой цене.",
    whoBoughtLegend: "Кто купил?",
    buyerGarden: "Покупатель, который лично берёт для своего сада",
    buyerBusiness:
      "Компания или заказ через интернет, по телефону или по почте",
    businessPassportNote:
      "Растениям, которые продаются ландшафтной компании, садовнику, магазину, муниципалитету или благотворительной организации либо заказаны через интернет, по телефону или по почте, до отправки нужен британский паспорт растений, даже если вы доставляете их сами.",
    ownerMoneyNote:
      "Это списывает растения с лотка. Дневную выручку по кассе по-прежнему нужно вносить в разделе «Финансы».",
    continueToPassportButton: "Перейти к паспорту растений",
    recordSaleButton: "Записать продажу",
    waitingDescription: "Продано {what} из {code}",
    done: "Записана продажа: {what}.{note}",
  },
  plantHealth: {
    title: "Осмотр растений",
    theOwner: "владелец",
    callSheetTray: "Лоток: {tray}",
    callSheetPlants: "Растения: {plants}",
    callSheetEmpty: "Пусто",
    callSheetFindings: "Что замечено: {findings}",
    callSheetRelated: "Связанные лотки на карантине: {trays}",
    callSheetOnward: "Растения уже отправлены: {recipients}",
    callSheetRecipientItem: "{recipient} ({quantity}, {day}, {reference})",
    aphaWhoRequired: "Укажите, кто связался с APHA.",
    aphaSaved:
      "Сообщение в APHA записано. Карантин действует, пока его не снимут.",
    aphaAlreadySaved:
      "Это сообщение уже было сохранено, но без последних изменений. Чтобы добавить их, запишите ещё одно обновление.",
    aphaHoldChanged:
      "Карантин этого лотка изменился. Вернитесь и проверьте лоток, прежде чем записывать звонок в APHA.",
    aphaSaveFailed:
      "Не удалось сохранить сообщение в APHA. Проверьте дату и имя звонившего.",
    mistakeFindingsRequired:
      "Объясните, почему этот карантин записан по ошибке.",
    holdStepsHeading: "Что делать при фитосанитарном карантине",
    heldBecauseOrigin:
      "Лоток на карантине из-за подозрения, записанного у {code}.",
    openTrayButton: "Открыть {code}",
    step1Heading: "1. Держите эти растения отдельно",
    step1Body:
      "Держите растения отдельно. Не переносите, не продавайте, не пересаживайте и не обрабатывайте их без указания инспектора APHA.",
    whatWasSeenLabel: "Что замечено:",
    relatedTraysHeading: "Лотки на общем карантине ({count}):",
    holdStartedHere: " (карантин начался здесь)",
    alreadySentHeading: "Уже отправлено покупателям из этих партий:",
    onwardRecipientLine: {
      one: "{day} · {recipient} · {count} растение ({reference})",
      few: "{day} · {recipient} · {count} растения ({reference})",
      many: "{day} · {recipient} · {count} растений ({reference})",
      other: "{day} · {recipient} · {count} растений ({reference})",
    },
    billedTo: "Счёт выставлен на {name}.",
    step2Heading: "2. Кому сообщить: {owner}",
    step2OwnerBody:
      "Убедитесь, что все в питомнике знают: эти лотки на карантине, их нельзя переносить, пересаживать, обрабатывать и продавать.",
    step2StaffBody:
      "Кому сообщить сразу: {owner}. Нужно проверить растения, позвонить в APHA и выполнить указания инспектора.",
    step3Heading: "3. Сообщите в APHA",
    step3Body:
      "Если есть подозрение на вредителя или болезнь, о которых обязательно сообщают, сразу позвоните в фитосанитарную службу APHA: {phone} (Англия и Уэльс).",
    aphaGuidanceShort: "Руководство APHA по сообщениям",
    callNotesCopied: "Заметки для звонка скопированы",
    copyCallNotes: "Скопировать заметки для звонка",
    printButton: "Печать",
    aphaReportedLead: "Сообщено в APHA",
    aphaReported: "{lead}: {day}, {by}.",
    aphaReportedWithRef: "{lead}: {day}, {by}. Номер обращения: {reference}.",
    noAphaReportYet: "Звонок в APHA по этому карантину ещё не записан.",
    recordAnotherAphaUpdate: "Записать ещё один ответ APHA",
    recordAphaContacted: "Записать обращение в APHA",
    aphaFormHeading: "Запись сообщения в APHA",
    aphaWhoLabel: "Кто связался с APHA",
    aphaWhoPlaceholder: "например, Sam Fielding",
    aphaDateLabel: "Дата сообщения",
    aphaReferenceLabel: "Номер обращения в APHA (необязательно)",
    aphaReferencePlaceholder: "Номер дела или звонка",
    aphaNotesLabel: "Что ответили в APHA (необязательно)",
    saveAphaReportButton: "Сохранить сообщение в APHA",
    step4Heading: "4. Что сказал инспектор",
    step4OwnerOrigin:
      "Заполните форму ниже, когда инспектор снимет карантин, или чтобы отметить, что карантин записан по ошибке. Если во время карантина инспектор велит перенести или обработать эти растения, откройте у этого лотка «Перенести» или «Обработка».",
    step4FromOrigin: "Снять этот карантин может только владелец, у {code}.",
    step4Staff:
      "Когда APHA разрешит растения или подтвердит ошибку, завершить карантин может только {owner}.",
    whatFoundLegend: "Что вы обнаружили?",
    clearOption: "Проблем со здоровьем растений не обнаружено.",
    minorOption:
      "Обнаружена небольшая проблема (например, тля или мучнистая роса), не требующая уведомления.",
    suspectedOption:
      "Подозреваю карантинного вредителя или болезнь, о которых нужно сообщить.",
    releasedOption: "Фитосанитарный инспектор снял карантин.",
    mistakeOption: "Этот карантин записан по ошибке (ложная тревога).",
    suspectedGuidance:
      "Держите растения отдельно. Не переносите, не продавайте и не обрабатывайте их без указаний APHA. Сразу сообщите в APHA, что вы обнаружили: 0300 1000 313.",
    suspectedNoticeStaff:
      "Держите растения отдельно. Не переносите, не продавайте и не обрабатывайте их. Кому сообщить сразу: {owner}. Нужно осмотреть растения и сообщить в APHA по телефону 0300 1000 313.",
    mistakeCaution:
      "Используйте это, только если карантин поставлен по ошибке, например не на тот лоток или из-за явного ожога от мороза или ветра. Ваше объяснение навсегда останется в фитосанитарном реестре.",
    aphaGuidanceLink: "Открыть инструкцию APHA по уведомлению",
    holdStaysNotice:
      "Карантин действует до тех пор, пока инспектор не снимет его, а владелец не запишет снятие.",
    mistakeLabel: "Почему этот карантин записан по ошибке?",
    clearedPrompt: "Кто снял карантин и что сообщил?",
    sawPrompt: "Что вы увидели?",
    saveHold: "Сохранить и поставить на карантин",
    submitMistake: "Завершить ошибочный карантин",
    saveClearance: "Сохранить снятие карантина",
    saveExamination: "Сохранить осмотр",
    findingsRequired: "Запишите, что вы обнаружили или кто снял карантин.",
    savedSuspected:
      "Осмотр записан, растения на карантине. Сообщите об этом в APHA: 0300 1000 313.",
    savedSuspectedStaff:
      "Осмотр сохранён, растения на карантине. Кому сообщить сразу: {owner}.",
    savedMinor: "Осмотр и отмеченная проблема сохранены.",
    savedMistake:
      "Ошибочный карантин завершён. Причина сохранена в фитосанитарном реестре.",
    savedReleased: "Разрешение записано, карантин этого лотка снят.",
    savedClear: "Осмотр сохранён.",
    holdChanged:
      "Статус карантина для этого лотка изменился. Вернитесь назад и проверьте последний осмотр перед снятием.",
    saveFailed:
      "Не удалось сохранить осмотр. Проверьте заметки и попробуйте ещё раз.",
    offline:
      "Нет связи. Оставьте эту страницу открытой и попробуйте ещё раз, когда будет связь.",
  },
  passportCard: {
    missing: "не указано",
    botanicalName: "Ботаническое название",
    traceabilityCode: "Код прослеживаемости",
    origin: "Происхождение",
    legend:
      "A: ботаническое название, B: наш регистрационный номер, C: код нашей партии, D: страна, где выращены растения. E остаётся пустым.",
  },
  production: {
    heading: "Лотки и массовые действия",
    treatmentHeading: "Записать обработку",
    loadingTrays: "Загружаем лотки и групповую работу…",
    loadFailed:
      "Не удалось загрузить то, что растёт. Попробуйте ещё раз чуть позже.",
    backToProduction: "Назад к «Выращиванию»",
    backToRecordWork: "Назад к «Записи работ»",
    backToPlace: "Назад к «{place}»",
    thePlace: "месту",
    startNewBatch: "Начать новую партию",
    stopChoosing: "Закончить выбор",
    chooseSeveral: "Выбрать несколько",
    chooseAllShown: "Выбрать все показанные ({count})",
    undoWorkOn: "Отменить работу с {code}",
    undidBulkAll: {
      one: "Эта работа отменена на {count} лотке.",
      few: "Эта работа отменена на всех {count} лотках.",
      many: "Эта работа отменена на всех {count} лотках.",
      other: "Эта работа отменена на всех {count} лотках.",
    },
    someCouldntUndo: "Часть отменить не удалось.",
    undoLeftSummary: {
      one: "{reason} Осталось отменить: {count} лоток.",
      few: "{reason} Осталось отменить: {count} лотка.",
      many: "{reason} Осталось отменить: {count} лотков.",
      other: "{reason} Осталось отменить: {count} лотков.",
    },
    undidBulkPartial: {
      one: "Работа отменена на {count} лотке.",
      few: "Работа отменена на {count} лотках.",
      many: "Работа отменена на {count} лотках.",
      other: "Работа отменена на {count} лотках.",
    },
    undoBulkButton: {
      one: "Отменить на {count} лотке",
      few: "Отменить на всех {count} лотках",
      many: "Отменить на всех {count} лотках",
      other: "Отменить на всех {count} лотках",
    },
    placesLoadProblem:
      "Не удалось загрузить места, поэтому в выбранном месте может отображаться не всё. Попробуйте снова.",
    unavailablePlace:
      "Это место больше не используется, поэтому показаны все места.",
    treatmentHint:
      "Отсканируйте этикетку лотка или стеллажа, выберите стеллаж ниже или отметьте лотки в списке, а затем укажите, чем обрабатывали.",
    treatmentScanLabel: "Отсканировать этикетку лотка или стеллажа",
    treatmentScanPlaceholder: "Код лотка или места",
    treatmentScanAdd: "Добавить к выбранным",
    treatmentByPlaceHeading: "Или выбрать по стеллажу или месту",
    treatmentPlaceChip: "{place} ({count})",
    treatmentShowAllPlaces: "Показать все {count} мест",
    treatmentShowFewerPlaces: "Показать меньше мест",
    treatmentAddedTray: "Добавлен {code}.",
    treatmentTrayAlreadyChosen: "{code} уже выбран.",
    treatmentTrayNotFound: "Нет активного лотка с этикеткой {code}.",
    treatmentAddedPlace: {
      one: "Добавлен {count} лоток в месте «{place}».",
      few: "Добавлено {count} лотка в месте «{place}».",
      many: "Добавлено {count} лотков в месте «{place}».",
      other: "Добавлено {count} лотков в месте «{place}».",
    },
    treatmentPlaceAlreadyChosen: {
      one: "{count} лоток в месте «{place}» уже выбран.",
      few: "Все {count} лотка в месте «{place}» уже выбраны.",
      many: "Все {count} лотков в месте «{place}» уже выбраны.",
      other: "Все {count} лотков в месте «{place}» уже выбраны.",
    },
    treatmentPlaceEmpty: "В месте «{place}» нет активных лотков.",
    treatmentPlaceNotFound: "Нет места с этикеткой {code}.",
    choosingHint:
      "Нажмите на лотки, чтобы выбрать их, а затем выберите общее действие ниже.",
    findTrayLabel: "Найти лоток",
    findTrayPlaceholder: "Растение, этикетка или партия",
    orderTraysLabel: "Порядок лотков",
    sortOldest: "Дольше всего на этапе",
    sortNewest: "Недавно на этапе",
    sortPlant: "Растение от А до Я",
    sortMost: "Больше всего растений",
    traysNoun: "лотки",
    stageGroupAria: "Этап",
    allStages: "Все",
    findLabel: "Найти",
    findPlaceholder: "Растение, этикетка или партия",
    placeLabel: "Место",
    allPlaces: "Все места",
    here: "Здесь",
    supplierLabel: "Поставщик",
    allSuppliers: "Все поставщики",
    purposeLabel: "Назначение",
    allPurposes: "Все назначения",
    emptyNothingGrowing:
      "Пока ничего не растёт. Начните новую партию, чтобы увидеть её здесь.",
    emptyNoMatch: "Ничего не найдено.",
    tableCaption: "Всё в выращивании",
    columns: {
      label: "Этикетка",
      plant: "Растение",
      plants: "Растения",
      stage: "Этап",
      purpose: "Назначение",
      days: "Дни",
      place: "Место",
      pot: "Горшок",
      supplier: "Поставщик",
    },
  },
  photos: {
    kinds: {
      Growing: "Растения",
      Packet: "Пакетик семян",
      Label: "Этикетка",
      Packaging: "Упаковка",
    },
    day: "День {day}",
    photoFallback: "Фотография",
    thisBatch: "эта партия",
    loadFailed: "Не удалось загрузить фото этой партии.",
    signedOutSave:
      "Вы вышли из системы. Войдите снова, чтобы ещё раз сохранить это фото.",
    smallerFile: "Выберите фото JPEG, PNG или WebP меньшего размера.",
    saveOfflineKeepOpen:
      "Не удалось сохранить фото. Не закрывайте Hortiplanner и попробуйте ещё раз, когда будет связь.",
    saveRetry: "Не удалось сохранить фото. Попробуйте ещё раз.",
    readFailed:
      "Не удалось прочитать фото. Снимите ещё раз или выберите фото JPEG, PNG или WebP.",
    discardPhoto: "Не сохранять фото",
    stripAria: "Фотографии этой партии",
    dialogAria: "Фотография",
    addLegend: "Добавить фото",
    saving: "Сохранение фото…",
    saveFailed: "Не удалось сохранить это фото.",
    saveOffline: "Не удалось сохранить это фото. Проверьте подключение.",
    removeConfirm: "Удалить это фото? Его нельзя будет восстановить.",
    removeButton: "Удалить это фото",
    removeFailed: "Не удалось удалить это фото.",
    removeOffline: "Не удалось удалить это фото. Проверьте подключение.",
    pending: {
      Growing: "Это фото растений ещё не сохранено.",
      Packet: "Это фото пакетика семян ещё не сохранено.",
      Label: "Это фото этикетки ещё не сохранено.",
      Packaging: "Это фото упаковки ещё не сохранено.",
    },
  },
} as const;
