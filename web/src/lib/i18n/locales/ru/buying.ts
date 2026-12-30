export const buying = {
  purchases: {
    runningTotal: {
      one: "Нарастающий итог с НДС: {total} за {count} позицию.",
      few: "Нарастающий итог с НДС: {total} за {count} позиции.",
      many: "Нарастающий итог с НДС: {total} за {count} позиций.",
      other: "Нарастающий итог с НДС: {total} за {count} позиций.",
    },
    supplierAndDetails: "Поставщик и сведения",
    itemsAndCosts: "Позиции и стоимость",
    checkAndSave: "Проверить и сохранить",
    invoiceAndDetails: "Счёт и сведения",
    uploadedInvoice: "Загруженный счёт",
    savedInvoice: "Сохранённый счёт",
    pleaseAddAtLeastOneItem:
      "Добавьте хотя бы одну позицию, прежде чем продолжить.",
    pleaseEnterADescriptionForEach: "Введите описание каждой позиции.",
    pleaseEnterAWholeNumberGreater:
      "Введите количество целым числом больше нуля или оставьте поле пустым.",
    pleaseEnterACostBeforeVat:
      "Введите стоимость каждой позиции без НДС, не больше двух знаков после запятой.",
    pleaseEnterVatWithUpTo:
      "Введите НДС каждой позиции, не больше двух знаков после запятой.",
    pleaseChooseASupplierBeforeContinuing:
      "Выберите поставщика, прежде чем продолжить.",
    changeSupplierInvoice: "Изменить счёт поставщика",
    addASupplierInvoice: "Добавить счёт поставщика",
    addedAsASupplierAndSelected:
      "Поставщик {name} добавлен и выбран для этого счёта.",
    someLinesOnThisSupplierInvoice:
      "По некоторым позициям этого счёта уже начаты партии. Внимательно проверьте эти строки перед сохранением.",
    supplierInvoicesCouldntBeLoadedJust:
      "Не удалось загрузить счета поставщиков. Попробуйте чуть позже.",
    suppliersCouldntBeLoadedJustNow:
      "Не удалось загрузить поставщиков. Попробуйте чуть позже.",
    plantsCouldntBeLoadedJustNow:
      "Не удалось загрузить растения. Попробуйте чуть позже.",
    theChangesWereSavedButThe:
      "Изменения сохранены, но новый счёт не удалось приложить как чек. Его можно добавить на вкладке «Счёт».",
    changesToThisSupplierInvoiceFrom:
      "Изменения в этом счёте сохранены. Поставщик: {savedSupplier}.",
    changesToThisSupplierInvoiceHave:
      "Изменения в этом счёте поставщика сохранены.",
    theSupplierInvoiceWasSavedBut:
      "Счёт поставщика сохранён, но файл не удалось приложить как чек. Его можно добавить ниже.",
    thisSupplierInvoiceFromHasBeen:
      "Этот счёт сохранён. Поставщик: {savedSupplier}.",
    thisSupplierInvoiceHasBeenSaved: "Этот счёт поставщика сохранён.",
    pleaseCheckTheSupplierDateAnd: "Проверьте поставщика, дату и суммы.",
    thatPaymentChangeCouldntBeSaved:
      "Не удалось сохранить это изменение оплаты. Попробуйте ещё раз.",
    thatFileIsBiggerThan10: "Файл больше 10 МБ. Выберите файл поменьше.",
    pleaseChooseAPhotoJpegPng: "Выберите фото (JPEG, PNG или WebP) или PDF.",
    thisSupplierInvoiceChangedBeforeThe:
      "Этот счёт поставщика изменился до сохранения чека. Обновите страницу и попробуйте ещё раз.",
    thatReceiptCouldntBeSavedJust:
      "Не удалось сохранить этот чек. Попробуйте ещё раз.",
    removeThisInvoiceOrReceiptFrom:
      "Убрать этот счёт или чек из счёта поставщика?",
    thatReceiptCouldntBeRemovedJust: "Сейчас не удалось убрать этот чек.",
    thatInvoiceCouldntBeVoidedJust:
      "Не удалось аннулировать этот счёт. Попробуйте ещё раз.",
    newestFirst: "Сначала новые",
    oldestFirst: "Сначала старые",
    supplierAToZ: "Поставщик от А до Я",
    supplierZToA: "Поставщик от Я до А",
    highestTotalFirst: "Сначала большие суммы",
    lowestTotalFirst: "Сначала малые суммы",
    backToSupplierInvoice: "Назад к счёту поставщика",
    backToSupplierInvoices: "Назад к счетам поставщиков",
    changeThisSupplierInvoice: "Изменить этот счёт поставщика",
    supplierInvoiceSteps: "Шаги счёта поставщика",
    yourUnfinishedSupplierInvoiceWasBrought:
      "Незаконченный счёт поставщика восстановлен.",
    startAgain: "Начать заново",
    goToTheNextItemTo: {
      one: "Перейти к позиции для проверки",
      few: "Перейти к следующей позиции для проверки",
      many: "Перейти к следующей позиции для проверки",
      other: "Перейти к следующей позиции для проверки",
    },
    addAsASupplier: "Добавить поставщика {unmatchedSupplierName}",
    whatWasFilledIn: "Что заполнено",
    tryReadingWithAiInstead: "Попробовать прочитать с помощью ИИ",
    restoreOriginalSupplierInvoice: "Вернуть исходный счёт поставщика",
    clearTheForm: "Очистить форму",
    whetherItsBeenPaidAndAny:
      "Отметка об оплате и чеки останутся в этом счёте поставщика после сохранения изменений.",
    fillInFromAnInvoice: "Заполнить по счёту",
    readAnInvoiceOrEnterDetails: "Прочитайте счёт или введите данные вручную",
    readingAnInvoice: "чтение счёта",
    readASavedReceiptOrUpload:
      "Прочитайте сохранённый чек или загрузите новый PDF, скан или фото, чтобы обновить эти позиции и проверить их.",
    thisWorksWithADigitalPdf:
      "Подойдёт цифровой PDF, скан или фото счёта. Мы заполним данные, вы их проверите, а файл останется приложенным как чек.",
    readSavedReceipt: {
      one: "Прочитать сохранённый счёт",
      few: "Прочитать сохранённый чек {idx}",
      many: "Прочитать сохранённый чек {idx}",
      other: "Прочитать сохранённый чек {idx}",
    },
    readReceiptWithAi: {
      one: "Прочитать сохранённый счёт с ИИ",
      few: "Прочитать чек {idx} с ИИ",
      many: "Прочитать чек {idx} с ИИ",
      other: "Прочитать чек {idx} с ИИ",
    },
    uploadAndReadAnotherInvoice: "Загрузить и прочитать другой счёт",
    readAnInvoiceWithAi: "Прочитать счёт с ИИ",
    willBeSavedAsTheReceipt: "{name} сохранится как чек.",
    fillInFromAnInvoiceReads:
      "«Заполнить по счёту» читает файл на этом сервере и не отправляет его за пределы питомника. Чтение с ИИ необязательно: оно отправляет только этот счёт в службу ИИ, выбранную в настройках (без сбора данных, отсканированные страницы через Mistral), и ничего не сохраняется, пока вы не проверите результат.",
    supplier: "Поставщик",
    choose: "Выбрать…",
    addANewSupplier: "Добавить нового поставщика…",
    addANewSupplier2: "Добавить нового поставщика",
    date: "Дата",
    invoiceReference: "Номер счёта",
    batchesHaveAlreadyBeenStartedFrom: {
      one: "По этому счёту поставщика уже начата партия, поэтому поставщика и дату изменить нельзя.",
      few: "По этому счёту поставщика уже начаты партии, поэтому поставщика и дату изменить нельзя.",
      many: "По этому счёту поставщика уже начаты партии, поэтому поставщика и дату изменить нельзя.",
      other:
        "По этому счёту поставщика уже начаты партии, поэтому поставщика и дату изменить нельзя.",
    },
    enterEachItemWithItsCost:
      "Введите каждую позицию со стоимостью без НДС и укажите, семена это, растения или материалы, чтобы партии начинались только с живого материала.",
    itemOf: "Позиция {index} из {count}",
    thisItemIsRight: "Эта позиция верна",
    item: "Позиция",
    whatItIs: "Что это",
    lineCategories: "виды позиций",
    notForTheNursery: "Не для питомника",
    theNotForTheNurseryTick: "отметка «Не для питомника»",
    aBatchWasStartedFromThis:
      "По этой позиции начата партия, поэтому она остаётся в запасах питомника.",
    suggestedAsSeedSeedsPkt: "Похоже на семена · {seedsPerPacket} сем./пакетик",
    suggestedAsSeed: "Похоже на семена",
    sowBy: "Посеять до {sowBy}",
    lot: "· Партия {sourceReference}.",
    seedStoreName: "Название в хранилище семян",
    cleanNameForSeedStore: "Понятное название для хранилища семян",
    matchToPlantOptional: "Связать с растением (необязательно)",
    matchLaterInSeedStore: "Связать позже в хранилище семян",
    suggestedMatches: "Подходящие варианты",
    allNurseryPlants: "Все растения питомника",
    createNewPlant: "Создать новое растение",
    savedToSeedStoreCode: "Сохранено в хранилище семян · Код {supplierCode}",
    savedToSeedStore: "Сохранено в хранилище семян",
    origin: "· Происхождение {originCountry}.",
    quantity: "Количество",
    costBeforeVatColumn: "Стоимость без НДС (£)",
    costOfAllOfTheseBefore: "Стоимость всего вместе, без НДС (£)",
    thatsEachBeforeVat: "Это {net} за штуку без НДС.",
    vatRate: "Ставка НДС",
    vat: "НДС (£)",
    removeThisItem: "Убрать эту позицию",
    batchesWereStartedFromThisItem: {
      one: "По этой позиции начата {count} партия, поэтому она остаётся семенами или растениями и её нельзя убрать.",
      few: "По этой позиции начаты {count} партии, поэтому она остаётся семенами или растениями и её нельзя убрать.",
      many: "По этой позиции начато {count} партий, поэтому она остаётся семенами или растениями и её нельзя убрать.",
      other:
        "По этой позиции начато {count} партий, поэтому она остаётся семенами или растениями и её нельзя убрать.",
    },
    theVatRatesCouldntBeFetched:
      "Не удалось получить ставки НДС, поэтому введите НДС для каждой позиции вручную.",
    addAnotherItem: "Добавить ещё позицию",
    markAllPlantsAsSeed: "Отметить все растения как семена",
    checkTheSupplierItemsAndVat:
      "Сверьте поставщика, позиции и разбивку НДС со счётом, прежде чем сохранить.",
    notChosen: "Не выбрано",
    items: "Позиции",
    untitledItem: "Позиция без названия",
    altogetherWhichIsEach:
      "{qty} {description}, всего {netVal}, то есть {netVal2} за штуку",
    notForTheNurserySoIt: "Не для питомника, поэтому в запасы не попадёт.",
    seedStore: "Хранилище семян: {seedStockDescription}",
    vat2: "{netVal} + {vatVal} НДС",
    costBeforeVat: "Стоимость без НДС: {net}",
    vat3: "НДС: {totalVat}",
    vatAt: "НДС {rate}%: {vat}",
    totalWithVat: "Итого с НДС: {total}",
    theVatOnEachItemIs:
      "НДС каждой позиции рассчитан по её ставке, чтобы в сумме получился НДС от итога, как в большинстве счетов. Если какая-то цифра не совпадает со счётом, вернитесь к шагу с позициями и введите верную.",
    saveChanges: "Сохранить изменения",
    saveSupplierInvoice: "Сохранить счёт поставщика",
    skipToTotals: "Перейти к итогам",
    openPdf: "Открыть PDF",
    previewOfInvoice: "Просмотр счёта",
    supplierInvoices: "Счета поставщиков",
    loadingSupplierInvoices: "Загружаем счета поставщиков…",
    weOweSuppliers: "Мы должны поставщикам {owed}.",
    nothingIsOwedToSuppliers: "Поставщикам мы ничего не должны.",
    addASupplierInvoiceToTrack:
      "Добавьте счёт поставщика, чтобы вести затраты и начинать партии.",
    supplierInvoicesRecorded: {
      one: "Записан {count} счёт поставщика.",
      few: "Записано {count} счёта поставщиков.",
      many: "Записано {count} счетов поставщиков.",
      other: "Записано {count} счетов поставщиков.",
    },
    filterSupplierInvoices: "Фильтр счетов поставщиков",
    supplierRefOrItem: "Поставщик, номер или позиция",
    sortSupplierInvoices: "Порядок счетов поставщиков",
    notPaid: "Не оплачено ({unpaidCount})",
    notPaid2: "Не оплачено",
    hasSeed: "С семенами ({seedPurchaseCount})",
    hasSeed2: "С семенами",
    voided: "Аннулировано ({count})",
    noVoidedInvoicesMatchTheseFilters:
      "Нет аннулированных счетов, подходящих под эти фильтры.",
    noSupplierInvoicesHaveBeenRecorded: "Счета поставщиков ещё не записаны.",
    noSupplierInvoicesMatchTheseFilters:
      "Нет счетов поставщиков, подходящих под эти фильтры.",
    voided2: "Аннулирован",
    paid: "Оплачен {paidOn}",
    total: "Итого",
    paid2: "Оплачен",
    open: "Открыть",
    andMore: "И ещё {count}…",
    netVat: "Без НДС {netTotal} + НДС {vatTotal}",
    supplierInvoices2: "счета поставщиков",
    items2: {
      one: "{count} позиция",
      few: "{count} позиции",
      many: "{count} позиций",
      other: "{count} позиций",
    },
    plantLines: {
      one: "{count} позиция с растениями",
      few: "{count} позиции с растениями",
      many: "{count} позиций с растениями",
      other: "{count} позиций с растениями",
    },
    sundries: {
      one: "{count} материал",
      few: "{count} материала",
      many: "{count} материалов",
      other: "{count} материалов",
    },
    notForTheNursery2: " · {personal} не для питомника",
    itemWords: {
      seed: "семена",
      plants: "растения",
      sundries: "материалы",
      seedLines: {
        one: "семена: {count}",
        few: "семена: {count}",
        many: "семена: {count}",
        other: "семена: {count}",
      },
    },
  },
  invoices: {
    missingDetails: {
      name: "название",
      address: "адрес",
      vatNumber: "номер НДС",
      one: "В данных питомника ещё не заполнено: {details}. Это должно быть в счёте, а выставленный счёт изменить нельзя, поэтому сначала добавьте недостающее.",
      several:
        "В данных питомника ещё не заполнены: {details}. Они должны быть в счёте, а выставленный счёт изменить нельзя, поэтому сначала добавьте их.",
    },
    nurseryDetails: "Данные питомника",
    vatRates: "Ставки НДС",
    couldntBeLoadedJustNowSo:
      "Сейчас не удалось загрузить: {list}. Новые счета можно будет писать после повторной попытки.",
    thePlantList: "список растений",
    couldntBeLoadedJustNowYou:
      "Сейчас не удалось загрузить: {list}. Можно ввести строки вручную или попробовать ещё раз.",
    newTradeInvoice: "Новый счёт покупателю",
    all: "Все",
    notPaid: "Не оплачено",
    paid: "Оплачен",
    credited: "Отменён",
    date: "Дата",
    customer: "Покупатель",
    total: "Итого",
    standing: "Действует",
    invoicesCouldntBeLoadedJustNow:
      "Не удалось загрузить счета. Попробуйте чуть позже.",
    theVatSettingsCouldntBeReloaded:
      "Не удалось обновить настройки НДС. Попробуйте ещё раз, прежде чем выставлять этот счёт.",
    theVatRatesChangedWhileYou:
      "Ставки НДС изменились, пока вы писали этот счёт. Проверьте НДС в каждой строке и выставьте счёт ещё раз.",
    theNurseryIsNoLongerRegistered:
      "Питомник больше не зарегистрирован как плательщик НДС, поэтому НДС убран из каждой строки. Проверьте счёт и выставьте его ещё раз.",
    issueThisInvoiceFor:
      "Выставить этот счёт на {total}? Покупатель: {customer}.",
    comeOffTray: {
      one: "{count} растение спишется с лотка {tray}.",
      few: "{count} растения спишутся с лотка {tray}.",
      many: "{count} растений спишутся с лотка {tray}.",
      other: "{count} растений спишутся с лотка {tray}.",
    },
    comeOffTrays: "С лотков {trays} спишется растений: {count}.",
    noTrayCountChanges: "С ваших лотков растения не спишутся.",
    cantBeChangedOnceIssued:
      "После выставления его нельзя изменить, только отменить кредит-нотой.",
    passportCantBeMadeYet:
      "Паспорт растений для них пока нельзя сделать: не хватает данных.",
    seeMissingPassportDetails: "Показать, чего не хватает в паспорте",
    goBack: "Назад",
    thesePlantsAreOnAPlant:
      "Эти растения на фитосанитарном карантине. Держите их изолированно и свяжитесь с APHA до перемещения, продажи или обработки.",
    displaySeedSavingAndPersonalUse:
      "Партии для показа, на семена и для личного пользования нельзя добавить в счёт покупателю.",
    addTheNurserysNameAddressAnd:
      "Укажите название, адрес и номер НДС питомника в разделе «Настройки», «Данные питомника», прежде чем выставлять счёт с НДС.",
    oneOfTheTraysDoesntHave:
      "В одном из лотков нет столько растений. Проверьте, сколько вы берёте из каждого лотка.",
    pleaseCheckEveryLineHasA:
      "Проверьте, что в каждой строке есть описание, количество и цена.",
    thisInvoiceMayAlreadyHaveBeen:
      "Возможно, этот счёт уже выставлен. Нажмите «Отмена» и поищите его в списке счетов, прежде чем писать заново.",
    invoiceWasAlreadyIssuedTheFirst:
      "Счёт {number} был выставлен ещё в первый раз, до ваших последних изменений, поэтому их в нём нет. Откройте его и проверьте. Если он неверный, отмените его и напишите новый.",
    invoiceCouldntBeMarkedPaidJust:
      "Не удалось отметить счёт {number} оплаченным. Попробуйте ещё раз.",
    invoiceCouldntBeMarkedUnpaidJust:
      "Не удалось отметить счёт {number} неоплаченным. Попробуйте ещё раз.",
    cancelInvoiceWithACreditNote:
      "Отменить счёт {number} кредит-нотой? Взятые растения вернутся в свои лотки.",
    thatInvoiceAlreadyHasACredit: "По этому счёту уже есть кредит-нота.",
    thePlantsWouldGoBackTo:
      "Растения вернулись бы в лоток, который стоит в хранилище или коробке с семенами. Сначала переместите лоток в теплицу, на стеллаж или грядку.",
    itsPlantsWouldGoBackTo:
      "Растения вернулись бы в лоток, который числится прямо на участке, а лотки там стоять не могут. Сначала переместите его в теплицу, на стеллаж или грядку.",
    thePlantsCouldntGoBackIn:
      "Растения не удалось вернуть в лотки, поэтому кредит-нота не создана.",
    chooseACustomerBeforeIssuingThis:
      "Выберите клиента, прежде чем выставить этот счёт.",
    openThePdf: "Открыть PDF",
    markAsNotPaid: "Отметить неоплаченным",
    markPaid: "Отметить оплаченным",
    moreOptionsForInvoice: "Другие действия со счётом {number}",
    cancelInvoice: "Отменить счёт {number}",
    cancelTheInvoice: "Отменить счёт",
    yesCancelInvoice: "Да, отменить счёт {number}",
    keepThisInvoice: "Оставить этот счёт",
    tradeInvoices: "Счета покупателям",
    invoiceHasBeenIssued: "Счёт {number} выставлен.",
    openTheCreditNote: "Открыть кредит-ноту",
    thesePlantsNeedAPlantPassport:
      "Этим растениям нужен паспорт растений до отправки.",
    makeThePassportNow: "Сделать паспорт сейчас",
    invoiceDetailsCouldntBeLoadedJust:
      "Не удалось загрузить данные счёта. Попробуйте чуть позже.",
    whatYouveWrittenIsKeptFor:
      "Всё, что вы написали, сохранится, и после сохранения данных питомника вы вернётесь прямо сюда.",
    goToNurseryDetails: "Перейти к данным питомника",
    openNurseryDetails: "Открыть данные питомника",
    youNeedACustomerBeforeYou:
      "Чтобы написать счёт, нужен клиент, а их пока нет. Добавьте клиента и вернитесь в «Счета покупателям».",
    addACustomer: "Добавить клиента",
    chooseACustomer: "Выбрать клиента…",
    doesntHaveAnAddressSavedYet:
      "Для клиента {name} ещё не сохранён адрес. В полном счёте с НДС он обязателен.",
    openCustomersToAddAnAddress: "Открыть «Клиенты» и добавить адрес",
    line: "Строка {index}",
    fromThePlantListOptional: "Из списка растений (необязательно)",
    somethingElse: "Другое",
    whichTrayAreTheseFrom: "Из какого они лотка?",
    dontChangeAnyTraysCount: "Не менять количество ни в одном лотке",
    inTheTray: "{quantity} в лотке · {locationName}",
    inTheTray2: "{quantity} в лотке",
    chooseATray: "Выберите лоток",
    plantsComeOffThisTray:
      "Когда вы выставите счёт, растения спишутся с выбранного лотка.",
    description: "Описание",
    quantity: "Количество",
    priceEach: "Цена за штуку (£)",
    vat: "НДС",
    removeThisLine: "Убрать эту строку",
    addAnotherLine: "Добавить строку",
    plantsSuppliedOnIfDifferentFrom:
      "Дата поставки растений (если отличается от даты счёта)",
    sameAsInvoiceDate: "Как дата счёта",
    setADifferentSupplyDateOptional:
      "Указать другую дату поставки (необязательно)",
    onlyNeededIfThePlantsWere:
      "Нужно, только если растения поставлены не в день сегодняшнего счёта.",
    notesOnTheInvoiceOptional: "Примечания в счёте (необязательно)",
    goodsAtNoVat: "Товары по {rate}%: {net}, без НДС",
    goodsAtVat: "Товары по {rate}%: {net}, НДС {vat}",
    net: "Без НДС {net}",
    totalVat: "НДС всего {vat}",
    noVatIsChargedBecauseThe:
      "НДС не начисляется, потому что питомник не зарегистрирован как плательщик НДС.",
    changeVatSettingsInNurseryDetails:
      "Изменить настройки НДС в данных питомника",
    total2: "Итого {total}",
    thesePlantsNeedAUkPlant:
      "Этим растениям нужен британский паспорт растений до отправки, но не хватает данных:",
    yourAphaPlantHealthRegistrationNumber:
      "Ваш фитосанитарный регистрационный номер APHA ещё не указан, поэтому после выставления счёта паспорт сделать не получится.",
    addRegistrationInNurseryDetails: "Добавить номер в данных питомника",
    needsAFullBotanicalNameGenus:
      "Для части A паспорта нужно полное ботаническое название (род и вид). Растение: {commonName}.",
    addBotanicalNameFor: "Добавить ботаническое название: {commonName}",
    issueInvoice: "Выставить счёт",
    loadingInvoices: "Загружаем счета…",
    findInvoices: "Найти счета",
    numberOrCustomer: "Номер или клиент",
    invoiceStanding: "Состояние счёта",
    invoicesAndCreditNotes: "Счета и кредит-ноты",
    creditNote: "Кредит-нота {number}: {total}",
    invoice: "Счёт {number}: {total}",
    invoices: "счета",
    noInvoicesMatchWhatYoureLooking: "Нет счетов, подходящих под запрос.",
    showAll: "Показать все",
    emptyTitle: "Счетов покупателям пока нет.",
    emptyBody:
      "Напишите счёт, когда продадите растения компании, которая платит позже.",
    writeFirstInvoice: "Выписать первый счёт",
    standard: "Стандартная, {standard}%",
    reduced: "Сниженная, {reduced}%",
    creditNote2: "Кредит-нота",
    creditNoteForInvoice: "Кредит-нота к счёту {cancels}",
    creditNoteCancelsInvoiceAnyPlants:
      "Кредит-нота {creditNote} отменяет счёт {invoice}. Растения, взятые из лотков, возвращены на место.",
    unloaded: {
      customers: "Покупатели",
      potSizes: "размеры горшков",
      trayStock: "запас в лотках",
    },
    numberColumn: "№",
    standingWords: {
      none: "Нет, 0%",
      cancelled: "Отменён",
      paid: "Оплачен",
      overdue: "Просрочен",
    },
    addTheNurserysNameAndAddressUnder:
      "Укажите название и адрес питомника в разделе «Настройки», «Данные питомника», прежде чем выставлять счёт.",
  },
  purchaseDetail: {
    thatItemCouldntBeChangedJust:
      "Не удалось изменить эту позицию. Попробуйте ещё раз.",
    pleaseSayWhyThisInvoiceIs: "Укажите, почему этот счёт аннулируется.",
    seedStore: "Хранилище семян",
    couldntBeLoadedForThisSupplier:
      "Для этого счёта поставщика не удалось загрузить: {listText}. Попробуйте ещё раз.",
    oneOfTheSeedEntriesCouldnt:
      "Не удалось обновить одну из записей о семенах. Попробуйте ещё раз.",
    seedStoreDetailsUpdated: "Данные в хранилище семян обновлены.",
    theSeedDetailsCouldntBeSaved:
      "Не удалось сохранить данные семян перед посевом. Попробуйте ещё раз.",
    addedToSeedStore: "Добавлено в хранилище семян.",
    thisLineCouldntBeMovedInto:
      "Эту строку нельзя перенести в хранилище семян, потому что прямо по ней уже начата партия.",
    voided: "Аннулирован",
    paid: "Оплачен {paidOn}",
    notPaid: "Не оплачено",
    totalWithVat: "Итого с НДС",
    costBeforeVat: "Стоимость без НДС",
    vat: "НДС",
    notes: "Заметки",
    thisInvoiceWasVoidedOnBy:
      "Этот счёт аннулирован {isoDay} ({voidedByName}).",
    thisInvoiceWasVoidedOn: "Этот счёт аннулирован {isoDay}.",
    thisInvoiceWasVoided: "Этот счёт аннулирован.",
    theReasonGivenWas: "Указанная причина: {voidReason}",
    itNoLongerCountsTowardsSpending:
      "Он больше не учитывается в расходах и затратах.",
    markPaid: "Отметить оплаченным",
    openSupplier: "Открыть поставщика",
    supplierInvoiceSections: "Разделы счёта поставщика",
    overview: "Обзор",
    invoice: "Счёт ({count})",
    invoice2: "Счёт",
    newSeed: "Новые семена ({count})",
    checkYourNewSeed: "Проверьте новые семена",
    itemsAndCosts: "Позиции и стоимость",
    checkAndSave: "Проверить и сохранить",
    putNewSeedInSeedStore: "Положить новые семена в хранилище",
    seedLinesAddedToSeedStore: {
      one: "{count} строка с семенами добавлена в хранилище семян",
      few: "{count} строки с семенами добавлены в хранилище семян",
      many: "{count} строк с семенами добавлено в хранилище семян",
      other: "{count} строк с семенами добавлено в хранилище семян",
    },
    chooseWhereThesePacketsAreKept:
      "Выберите, где лежат эти пакетики, и свяжите каждый с растением, чтобы любой мог сеять прямо из хранилища семян. Этот шаг можно пропустить и закончить позже в хранилище семян.",
    whereAreTheseKept: "Где они хранятся?",
    chooseAStoragePlace: "Выбрать место хранения…",
    applyToAll: "Применить ко всем",
    seedsPkt: "{seedsPerPacket} сем./пакетик",
    sowBy: "Посеять до {sowBy}",
    lot: "Партия {sourceReference}",
    plant: "Растение",
    notLinkedYet: "Ещё не связано",
    storedIn: "Хранится в",
    notSet: "Не указано",
    sowNow: "Посеять сейчас",
    saveSeedDetails: "Сохранить данные семян",
    skipForNow: "Пока пропустить",
    originalInvoice: "Исходный счёт",
    addAReceipt: "Добавить чек",
    readThisInvoice: "Прочитать этот счёт",
    readWithAi: "Прочитать с ИИ",
    downloadTheInvoice: "Скачать счёт",
    openFullScreen: "Открыть на весь экран",
    removeReceipt: "Убрать чек",
    readThisInvoiceReadsTheFile:
      "«Прочитать этот счёт» читает файл на этом сервере. «Прочитать с ИИ» необязательно: только этот счёт отправляется в службу ИИ, выбранную в настройках (без сбора данных, отсканированные страницы через Mistral), и ничего не сохраняется, пока вы не проверите результат.",
    savedReceipts: "Сохранённые чеки",
    receipt: "Чек {index}",
    savedInvoiceOrReceiptFor: "Сохранённый счёт или чек: {supplierName}",
    openPdf: "Открыть PDF",
    originalInvoiceFor: "Исходный счёт: {supplierName}",
    noInvoiceOrReceiptHasBeen:
      "К этому счёту поставщика ещё не сохранено ни счёта, ни чека.",
    itemsBought: "Купленные позиции",
    items: "Позиции ({count})",
    qtyVat: "Кол-во {quantity} ·  {netCost} + НДС {vat}",
    vat2: " {netCost} + НДС {vat}",
    countForTheNursery: "Учитывать для питомника",
    received: "{stockPotSizeName} · получено {potsReceived}",
    linked: "{stockPotSizeName} · Связано",
    removePotLink: "Убрать связь с горшком",
    inConsumables: "В расходниках",
    addToConsumables: "Добавить в расходники",
    addToPotSizes: "Добавить в размеры горшков",
    sowFromThis: "Посеять отсюда",
    seeHistory: "Посмотреть историю",
    batchesStarted: {
      one: "Начата {count} партия",
      few: "Начаты {count} партии",
      many: "Начато {count} партий",
      other: "Начато {count} партий",
    },
    addToSeedStore: "Добавить в хранилище семян",
    startABatch: "Начать партию",
    voidADuplicate: "Аннулировать дубликат",
    voidThisInvoice: "Аннулировать этот счёт",
    whyIsItBeingVoided: "Почему он аннулируется?",
    forExampleItWasEnteredTwice: "Например, введён дважды",
    keepIt: "Оставить",
  },
  quickSupplierCreateModal: {
    pleaseEnterTheSuppliersName: "Введите название поставщика.",
    aSupplierWithThatNameIs:
      "Поставщик с таким названием уже есть в списке. Закройте это окно и выберите его из списка.",
    thatSupplierCouldNotBeAdded:
      "Не удалось добавить этого поставщика. Проверьте название и попробуйте ещё раз.",
    addThisSupplierWithoutLosingAnything:
      "Добавьте этого поставщика, ничего не теряя в счёте. Полные контакты можно заполнить позже в разделе «Поставщики».",
    supplierName: "Название поставщика",
    eGHillsideSeeds: "напр. Hillside Seeds",
    whatTheySupplyOptional: "Что поставляет (необязательно)",
    eGSeedYoungPlantsPots: "напр. семена, рассада, горшки",
    plantPassportRegistrationNumberOptional:
      "Регистрационный номер для паспортов растений (необязательно)",
    eGGb123456: "напр. GB 123456",
    notesOptional: "Заметки (необязательно)",
    addingSupplier: "Добавляем поставщика…",
    add: "Добавить: {name}",
    addSupplier: "Добавить поставщика",
  },
  supplierDetail: {
    supplierInvoicesForThisSupplierCouldnt:
      "Не удалось загрузить счета этого поставщика. Попробуйте ещё раз.",
    backToSuppliers: "Назад к поставщикам",
    totalSpend: "Всего потрачено",
    supplierInvoices: "Счета поставщиков",
    lastInvoice: "Последний счёт",
    noneYet: "Пока нет",
    typicalLeadTime: "Обычный срок поставки",
    days: {
      one: "{count} день",
      few: "{count} дня",
      many: "{count} дней",
      other: "{count} дней",
    },
    contactDetailsAndRegistrations: "Контакты и регистрации",
    details: "Сведения",
    contact: "Контакт",
    phone: "Телефон",
    email: "Эл. почта",
    address: "Адрес",
    accountReference: "Номер клиента",
    passportRegistration: "Регистрация паспортов",
    supplierPassportRegistration: "регистрация паспортов поставщика",
    otherRegistrationNumbers: "Другие регистрационные номера",
    supplierOtherRegistrationNumbers:
      "другие регистрационные номера поставщика",
    notes: "Заметки",
    noContactDetailsOrRegistrationNumbers:
      "Контакты и регистрационные номера ещё не добавлены.",
    supplierInvoicesFromThisSupplier: "Счета этого поставщика",
    noSupplierInvoicesHaveBeenRecorded:
      "Счета этого поставщика ещё не записаны.",
    paid: "Оплачен {paidOn}",
    notPaid: "Не оплачено",
    archiveSupplier: "В архив",
    noLongerBuyingFrom: "Больше не покупаете у {name}?",
    stoppingUseHidesThemFromNew:
      "Поставщик, которого вы больше не используете, не появится в новых счетах поставщиков. Прежние счета и записи не изменятся.",
    stopUsing: "Больше не использовать: {name}",
    stopUsing2: "Больше не использовать",
    registrationNumbers: "Регистрационные номера",
  },
  supplierWizard: {
    nameAndLogo: "Название и логотип",
    contactDetailsAndAddress: "Контакты и адрес",
    registrations: "Регистрации",
    whatTheySupplyAndNotes: "Что поставляет и заметки",
    thatLogoIsBiggerThan2:
      "Логотип больше 2 МБ. Выберите изображение PNG, JPEG или WebP поменьше.",
    pleaseEnterTheSuppliersNameFirst: "Сначала введите название поставщика.",
    pleaseEnterTheSuppliersName: "Введите название поставщика.",
    thatSupplierIsAlreadyOnThe: "Этот поставщик уже есть в списке.",
    pleaseCheckTheSuppliersDetailsAnd:
      "Проверьте данные поставщика и попробуйте ещё раз.",
    pleaseEnterAName: "Введите название.",
    theSupplierWasSavedButThe:
      "Поставщик сохранён, но логотип больше 2 МБ. Выберите логотип поменьше и сохраните ещё раз или продолжите без него.",
    theSupplierWasSavedButThe2:
      "Поставщик сохранён, но логотип не удалось загрузить. Выберите изображение PNG, JPEG или WebP и попробуйте ещё раз или продолжите без него.",
    theSupplierWasSavedButThe3:
      "Поставщик сохранён, но старый логотип не удалось убрать. Попробуйте ещё раз.",
    backToSupplier: "Назад к поставщику",
    change: "Изменить: {name}",
    addASupplier: "Добавить поставщика",
    supplierSteps: "Шаги поставщика",
    continueWithoutLogo: "Дальше без логотипа",
    name: "Название",
    supplierLogoOptional: "Логотип поставщика (необязательно)",
    uploadAPngJpegOrWebp:
      "Загрузите изображение PNG, JPEG или WebP до 2 МБ, чтобы этот поставщик был заметен в счетах и в списке поставщиков.",
    selectedSupplierLogoPreview: "Просмотр выбранного логотипа поставщика",
    chooseADifferentLogo: "Выбрать другой логотип",
    uploadALogo: "Загрузить логотип",
    removeLogo: "Убрать логотип",
    contactName: "Контактное лицо",
    phone: "Телефон",
    email: "Эл. почта",
    address: "Адрес",
    passportRegistrationNumber: "Регистрационный номер для паспортов",
    forExampleGb12345: "Например, GB 12345",
    usedAutomaticallyWhenRecordingReceivedUk:
      "Подставляется автоматически при записи полученных британских паспортов растений на семена и растения от этого поставщика.",
    seedMarketingOrganicOrAphaNumbers: "Номера по семенам, органике или APHA",
    seedOnlySuppliersOftenHaveAn:
      "У поставщиков, продающих только семена, часто есть номер APHA фасовщика или торговца по Seed Marketing Regulations, а не номер UK Plant Passport. Укажите его здесь, а не в поле «Регистрационный номер для паспортов», потому что это не номер из части B паспорта растений.",
    whatTheySupply: "Что поставляет",
    forExampleVegetableSeedPlugsCompost:
      "Например, семена овощей, рассада в кассетах, грунт и горшки",
    typicalLeadTimeDays: "Обычный срок поставки (дни)",
    notes: "Заметки",
    saveChanges: "Сохранить изменения",
    addThisSupplier: "Добавить этого поставщика",
    suchAsAnOrganicCertificateNumber:
      "Например, номер органического сертификата",
  },
  suppliers: {
    change: "Изменить: {name}",
    addASupplier: "Добавить поставщика",
    savedChangesTo: "Изменения сохранены: {name}.",
    added: "Добавлено: {name}.",
    supplierSaved: "Поставщик сохранён.",
    suppliers: "Поставщики",
    supplierPassportRegistrationNumbers: "регистрационные номера поставщиков",
    loadingSuppliers: "Загружаем поставщиков…",
    filterSuppliers: "Фильтр поставщиков",
    supplierOrPassport: "Название или номер",
    noSuppliersHaveBeenAddedYet: "Поставщики ещё не добавлены.",
    noSuppliersMatchThatSearch: "Нет поставщиков, подходящих под запрос.",
    passport: "Паспорт {passportRegistrationNumber}",
    lastBought: "Последняя покупка {lastPurchaseOn}",
    purchased: "Куплено",
    supplierInvoices: {
      one: "{count} счёт поставщика",
      few: "{count} счёта поставщика",
      many: "{count} счетов поставщика",
      other: "{count} счетов поставщика",
    },
    noSupplierInvoicesYet: "Счетов поставщика пока нет",
    suppliers2: "поставщики",
  },
  supplyForm: {
    weCouldntAddThisItemCheck:
      "Не удалось добавить эту позицию. Проверьте данные и попробуйте ещё раз.",
    addAConsumable: "Добавить материал",
    chooseTheUnitYoullUseWhen:
      "Выберите единицу, в которой вы его расходуете. Для двух мешков по 50 литров введите 100 литров.",
    itemName: "Название позиции",
    seedCompost: "Грунт для посева",
    unit: "Единица",
    litresKgOrSheets: "Литры, кг или листы",
    amountInStockOptional: "Количество в запасе (необязательно)",
    addToStock: "Добавить в запас",
    enterAnItemNameAndUnit: "Сначала введите название и единицу.",
  },
  customers: {
    theCustomerListCouldntBeLoaded:
      "Не удалось загрузить список клиентов. Попробуйте чуть позже.",
    savedChangesTo: "Изменения сохранены: {customerName}.",
    added: "Добавлено: {customerName}.",
    theresAlreadyACustomerWithThat: "Клиент с таким названием уже есть.",
    pleaseGiveTheCustomerAName: "Укажите название клиента.",
    forgetSAddressEmailAndPhone:
      "Забыть адрес, почту и телефон клиента {name}? В уже выставленных счетах всё останется как есть, этого требует закон.",
    thoseContactDetailsCouldntBeForgotten:
      "Не удалось забыть эти контактные данные. Попробуйте ещё раз.",
    forgotSContactDetails: "Контактные данные клиента {name} забыты.",
    deletePermanentlyTheyHaveNoInvoices:
      "Удалить клиента {name} навсегда? У него нет счетов, отгрузок и паспортов растений.",
    thisCustomerHasInvoicesConsignmentsOr:
      "У этого клиента есть счета, отгрузки или паспорта растений, поэтому удалить его нельзя. Воспользуйтесь кнопкой «Забыть контактные данные».",
    thatCustomerCouldntBeDeletedJust:
      "Не удалось удалить этого клиента. Попробуйте ещё раз.",
    deleted: "Удалено: {name}.",
    customer: "Покупатель",
    address: "Адрес",
    email: "Эл. почта",
    phone: "Телефон",
    vatNumber: "номер НДС",
    change: "Изменить: {name}",
    customers: "Покупатели",
    addACustomer: "Добавить клиента",
    loadingCustomers: "Загружаем клиентов…",
    changeTheCustomer: "Изменить клиента",
    name: "Название",
    saveChanges: "Сохранить изменения",
    addThisCustomer: "Добавить этого клиента",
    privacyAndRemoval: "Конфиденциальность и удаление",
    forgettingClearsThisCustomersAddressEmail:
      "При этом стираются адрес, почта и телефон клиента, а то, что уже напечатано в счетах и паспортах растений, сохраняется.",
    forgetContactDetails: "Забыть контактные данные",
    deleteCustomer: "Удалить клиента",
    findACustomer: "Найти клиента",
    namePhoneOrEmail: "Название, телефон или почта",
    emptyTitle: "Клиентов пока нет.",
    emptyBody:
      "Добавьте компании, которым вы выставляете счета или выдаёте UK Plant Passport.",
    addFirstCustomer: "Добавить первого клиента",
    noCustomersMatchThatSearch: "Нет клиентов, подходящих под запрос.",
    vat: "НДС {vatNumber}",
    customers2: "клиенты",
  },
  purchaseCorrection: {
    thisSupplierInvoiceHasBeenChanged:
      "Этот счёт поставщика изменили или аннулировали, пока он был у вас открыт, поэтому ваши изменения не сохранены. Найдите его в списке и снова нажмите «Изменить», если его ещё нужно исправить.",
    keepSuppliesThatAreInUse:
      "Оставьте в этом счёте поставщика материалы, которые уже используются.",
    aBatchHasJustBeenStarted:
      "По убранной позиции только что начали партию, поэтому ваши изменения не сохранены. Нажмите «Отмена», затем снова «Изменить», чтобы увидеть, по каким позициям есть партии.",
    aBatchHasJustBeenStarted2:
      "По позиции, переведённой в материалы, только что начали партию, поэтому ваши изменения не сохранены. Верните её в семена или растения и сохраните ещё раз.",
    aBatchHasJustBeenStarted3:
      "По этому счёту поставщика только что начали партию, поэтому поставщика и дату изменить нельзя. Верните их как было и сохраните ещё раз.",
    seedFromAnItemYouRemoved:
      "Семена из убранной позиции уже посеяны, поэтому ваши изменения не сохранены. Оставьте эту позицию в счёте и сохраните ещё раз.",
    seedFromAnItemYouChanged:
      "Семена из позиции, которая больше не отмечена как семена, уже посеяны, поэтому ваши изменения не сохранены. Верните отметку «семена» и сохраните ещё раз.",
    seedFromThisSupplierInvoiceHas:
      "Семена из этого счёта поставщика уже посеяны, поэтому поставщика и дату изменить нельзя. Верните их как было и сохраните ещё раз.",
    seedFromAnItemOnThis:
      "Семена из позиции этого счёта поставщика уже посеяны, поэтому количество не может быть меньше уже использованных пакетиков.",
    theseChangesSeemToHaveBeen:
      "Похоже, эти изменения уже отправлялись с другими данными, поэтому второй раз они не сохранены. Найдите счёт в списке и снова нажмите «Изменить», если его ещё нужно исправить.",
    thisSupplierInvoiceCouldntBeChanged:
      "Не удалось изменить этот счёт поставщика, потому что в нём тем временем что-то изменилось. Найдите его в списке и попробуйте ещё раз.",
  },
  invoiceDraft: {
    unsure: "Не уверены",
    theItemsAddUpToBefore:
      "Позиции в сумме дают {found} без НДС, а в счёте указано {printed}. Проверьте их.",
    theVatOnTheItemsComes:
      "НДС по позициям составляет {found}, а в счёте указано {printed}. Проверьте ставку НДС каждой позиции.",
    theItemsComeToWithVat:
      "Позиции с НДС дают {found}, а итог счёта {printed}. Проверьте их.",
    aDiscountOfOnTheInvoice:
      "Скидка {found} из счёта распределена по позициям пропорционально.",
    theInvoiceShowsADiscountOf:
      "В счёте указана скидка {found}, а это больше стоимости позиций, поэтому она не вычтена. Проверьте стоимость.",
    theDiscountsOnTheItemsAdd:
      "Скидки по позициям дают {found}, а в счёте указано {printed}. Проверьте стоимость каждой позиции.",
    theTableOfItemsCouldntBe:
      "Таблица позиций в счёте не найдена, поэтому позиции выбраны построчно. Внимательно проверьте их.",
    scannedPagesOfThisInvoiceCouldnt: {
      one: "Не удалось прочитать {count} отсканированную страницу этого счёта, поэтому её позиций здесь нет. Добавьте их из счёта.",
      few: "Не удалось прочитать {count} отсканированные страницы этого счёта, поэтому их позиций здесь нет. Добавьте их из счёта.",
      many: "Не удалось прочитать {count} отсканированных страниц этого счёта, поэтому их позиций здесь нет. Добавьте их из счёта.",
      other:
        "Не удалось прочитать {count} отсканированных страниц этого счёта, поэтому их позиций здесь нет. Добавьте их из счёта.",
    },
    onlyTheFirstPartOfThis:
      "Модели ИИ отправлена только первая часть этого очень длинного PDF. Проверьте, не пропущены ли позиции в конце счёта.",
    somethingOnTheInvoiceDidntAdd:
      "Что-то в счёте не сошлось. Внимательно проверьте позиции.",
    theQuantityAndPriceOnThe:
      "Количество и цена в счёте не дают такую стоимость. Проверьте её.",
    theCostOfThisItemCouldnt:
      "Не удалось прочитать стоимость этой позиции. Введите её из счёта.",
    theVatForThisItemCouldnt:
      "Не удалось чётко прочитать НДС этой позиции. Проверьте ставку НДС.",
    pleaseCheckThisItemAgainstThe: "Сверьте эту позицию со счётом.",
    itemsNeedChecking: {
      one: "Нужно проверить {count} позицию.",
      few: "Нужно проверить {count} позиции.",
      many: "Нужно проверить {count} позиций.",
      other: "Нужно проверить {count} позиций.",
    },
    thisMatchesTheInvoicesTotal: "Совпадает с итогом счёта.",
    theInvoicesTotalIsWithOf: "Итог счёта {total}, в том числе НДС {vat}.",
    theInvoicesTotalIs: "Итог счёта {total}.",
    noItemsCouldBeFoundIn:
      "В этом счёте не нашлось позиций. Введите их вручную.",
    itemsHaveBeenFilledInFrom: {
      one: "Из счёта заполнена {count} позиция. Сверьте её со счётом перед сохранением. Всё можно изменить, добавить или убрать.",
      few: "Из счёта заполнены {count} позиции. Сверьте их со счётом перед сохранением. Всё можно изменить, добавить или убрать.",
      many: "Из счёта заполнено {count} позиций. Сверьте их со счётом перед сохранением. Всё можно изменить, добавить или убрать.",
      other:
        "Из счёта заполнено {count} позиций. Сверьте их со счётом перед сохранением. Всё можно изменить, добавить или убрать.",
    },
    eachItemsVatRateIsThe: {
      one: "Ставка НДС подобрана так, чтобы НДС совпал со счётом.",
      few: "Ставка НДС каждой позиции подобрана так, чтобы НДС совпал со счётом.",
      many: "Ставка НДС каждой позиции подобрана так, чтобы НДС совпал со счётом.",
      other:
        "Ставка НДС каждой позиции подобрана так, чтобы НДС совпал со счётом.",
    },
    eachItemsVatIsAtThe: {
      one: "НДС поставлен по стандартной ставке. Измените её, если в счёте другая.",
      few: "НДС каждой позиции поставлен по стандартной ставке. Измените её там, где в счёте другая.",
      many: "НДС каждой позиции поставлен по стандартной ставке. Измените её там, где в счёте другая.",
      other:
        "НДС каждой позиции поставлен по стандартной ставке. Измените её там, где в счёте другая.",
    },
    n1ItemIsMarkedAsSundries:
      "1 позиция отмечена как материалы, а не семена или растения, поэтому партия по ней не начнётся.",
    itemsAreMarkedAsSundriesRather:
      "Отмечено как материалы, а не семена или растения: {sundries}. Партии по ним не начнутся.",
    theSupplierIsSetToFrom:
      "Выбран поставщик {supplierChosen}, по названию в счёте.",
    theInvoiceLooksAsIfIts:
      "Похоже, счёт от {supplierName}. Этой компании ещё нет среди ваших поставщиков. Её можно добавить прямо здесь или выбрать другого поставщика.",
  },
  vatRates: {
    standard: {
      set: "{day}: стандартная ставка установлена на {to}% ({who}).",
      again:
        "{day}: стандартная ставка снова изменена с {from}% на {to}% ({who}).",
      changed:
        "Стандартная ставка была {from}% до {until}. {day} она изменена на {to}% ({who}).",
    },
    reduced: {
      set: "{day}: сниженная ставка установлена на {to}% ({who}).",
      again:
        "{day}: сниженная ставка снова изменена с {from}% на {to}% ({who}).",
      changed:
        "Сниженная ставка была {from}% до {until}. {day} она изменена на {to}% ({who}).",
    },
  },
  groupedLineWarning: {
    thisLooksLikeAGroupedLine:
      "Похоже, это сводная строка, а не одно растение или сорт семян. Введите каждый сорт отдельной строкой, чтобы Hortiplanner верно вёл посев, потери и UK Plant Passports.",
  },
} as const;
