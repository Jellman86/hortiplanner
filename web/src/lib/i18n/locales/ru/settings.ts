export const settings = {
  assistantSettings: {
    usingFree:
      "Вы используете {model}. Это бесплатно, но фото модель не читает.",
    usingFreeReadsPhotos:
      "Вы используете {model}. Это бесплатно, и модель читает фото.",
    usingUnder:
      "Вы используете {model}. Вопрос стоит меньше 0.1¢. Фото модель не читает.",
    usingUnderReadsPhotos:
      "Вы используете {model}. Вопрос стоит меньше 0.1¢, и модель читает фото.",
    usingAbout:
      "Вы используете {model}. Вопрос стоит около {cents}¢. Фото модель не читает.",
    usingAboutReadsPhotos:
      "Вы используете {model}. Вопрос стоит около {cents}¢, и модель читает фото.",
    thisMonth: "{amount} в этом месяце",
    thisMonthQuestions: {
      one: "{amount} в этом месяце, {count} вопрос",
      few: "{amount} в этом месяце, {count} вопроса",
      many: "{amount} в этом месяце, {count} вопросов",
      other: "{amount} в этом месяце, {count} вопросов",
    },
    theAiAssistantSettingsCouldntBe:
      "Не удалось загрузить настройки ИИ-помощника.",
    openroutersListOfModelsCouldntBe:
      "Не удалось получить список моделей OpenRouter. Попробуйте позже.",
    under01AQuestion: "меньше 0.1¢ за вопрос",
    aboutAQuestion: "около {each}¢ за вопрос",
    thatKeyDoesntLookRightOpenrouter:
      "Похоже, ключ неверный. Ключи OpenRouter начинаются с sk-or-.",
    yourAiAssistantSettingsCouldntBe:
      "Не удалось сохранить настройки ИИ-помощника. Попробуйте ещё раз.",
    theKeyHasBeenTakenAway:
      "Ключ удалён, поэтому «Спросить Hortiplanner» не работает, пока вы не добавите другой.",
    saved: "Сохранено.",
    aiAssistant: "ИИ-помощник",
    askHortiplannerAnswersQuestionsAboutPlants:
      "«Спросить Hortiplanner» отвечает на вопросы о растениях и записях питомника и смотрит фото растений с помощью модели ИИ, которую вы выбираете в OpenRouter. За расход вы платите OpenRouter. Hortiplanner ничего не добавляет.",
    loadingAiAssistantSettings: "Загрузка настроек ИИ-помощника…",
    openrouterKey: "Ключ OpenRouter",
    aKeyIsSaved: "Ключ сохранён.",
    noKeyHasBeenAddedYet: "Ключ ещё не добавлен.",
    itHasSpentOfItsLimit: "Потрачено ${spent} из лимита ${limit}.",
    itHasSpentWithNoLimit: "Потрачено ${spent}, лимит не задан.",
    gettingAKey: "Как получить ключ",
    signUpAtOpenrouterAndAdd:
      "Зарегистрируйтесь в OpenRouter и пополните счёт.",
    goToOpenrouter: "Перейти в OpenRouter",
    createAKeyAndGiveIt:
      "Создайте ключ и задайте ему месячный лимит, который вас устраивает.",
    pasteItHereItsKeptEncrypted:
      "Вставьте его сюда. Он хранится в зашифрованном виде и больше никогда не показывается.",
    key: "Ключ",
    savedLeaveBlankToKeepIt: "Сохранён. Оставьте пустым, чтобы не менять.",
    skOr: "sk-or-…",
    takeTheKeyAway: "Удалить ключ",
    whoCanAsk: "Кто может спрашивать",
    staffCanAskTooNotOnly: "Спрашивать могут и сотрудники, а не только вы",
    eachPersonCanAskUpTo:
      "Каждый может задать до 40 вопросов в час. Настоящий предел расходов определяет лимит, который вы ставите для ключа на openrouter.ai. По умолчанию ИИ никогда не видит покупателей, деньги и то, кто записал работу, но заметки отправляются в том виде, как их написали. Hortiplanner показывает, во сколько обошлись вопросы каждого, но никогда не показывает сами вопросы. Если человек входит под своим аккаунтом, его беседы хранятся только для него, и открыть их вы не можете. Они находятся в базе данных и её резервных копиях.",
    allowAskHortiplannerToReadNursery:
      "Разрешить «Спросить Hortiplanner» читать финансы и закупки питомника (только для владельца)",
    offByDefaultWhenTurnedOn:
      "По умолчанию выключено. Если включить, «Спросить Hortiplanner» сможет отвечать на ваши вопросы о финансах, закупках, счетах покупателям, себестоимости партий, контактах поставщиков, выданных паспортах растений и отгрузках, когда вы вошли как владелец на своём устройстве. Сотрудники и те, кто входит по PIN-коду на общем устройстве, никогда не видят этих данных, а почта, телефон и адрес покупателей никогда не отправляются.",
    model: "Модель",
    youreUsing: "Вы используете {model}.",
    chooseOneThenPressSaveEvery:
      "Выберите одну и нажмите «Сохранить». Все модели из списка умеют искать сведения.",
    claudeGeminiGpt: "claude, gemini, gpt…",
    onlyOnesThatReadPhotos: "Только те, что читают фото",
    readsPhotos: "{item} · читает фото",
    noModelsMatchThat: "Подходящих моделей нет.",
    spentByEachPerson: "Расходы каждого",
    inAll: "Всего {inAll}",
    nobodyHasAskedAnythingYet: "Пока никто ничего не спрашивал.",
    theseAreInUsDollarsBecause:
      "Суммы указаны в долларах США, потому что так считает OpenRouter. Каждый, кто может спрашивать, видит стоимость своих вопросов.",
  },
  importSpreadsheet: {
    fileHasRows: {
      one: "{file}: {count} строка. Проверьте, что находится в каждом столбце.",
      few: "{file}: {count} строки. Проверьте, что находится в каждом столбце.",
      many: "{file}: {count} строк. Проверьте, что находится в каждом столбце.",
      other:
        "{file}: {count} строк. Проверьте, что находится в каждом столбце.",
    },
    rowsLeftOut: {
      one: "Пропускаем строку {rows}.",
      few: "Пропускаем строки {rows}.",
      many: "Пропускаем строки {rows}.",
      other: "Пропускаем строки {rows}.",
    },
    broughtIn: {
      Plants: {
        one: "Из файла {file} добавлено {count} растение.",
        few: "Из файла {file} добавлено {count} растения.",
        many: "Из файла {file} добавлено {count} растений.",
        other: "Из файла {file} добавлено {count} растений.",
      },
      Suppliers: {
        one: "Из файла {file} добавлен {count} поставщик.",
        few: "Из файла {file} добавлено {count} поставщика.",
        many: "Из файла {file} добавлено {count} поставщиков.",
        other: "Из файла {file} добавлено {count} поставщиков.",
      },
      Customers: {
        one: "Из файла {file} добавлен {count} покупатель.",
        few: "Из файла {file} добавлено {count} покупателя.",
        many: "Из файла {file} добавлено {count} покупателей.",
        other: "Из файла {file} добавлено {count} покупателей.",
      },
    },
    toBringIn: {
      Plants: {
        one: "К добавлению {count} новое растение.",
        few: "К добавлению {count} новых растения.",
        many: "К добавлению {count} новых растений.",
        other: "К добавлению {count} новых растений.",
      },
      Suppliers: {
        one: "К добавлению {count} новый поставщик.",
        few: "К добавлению {count} новых поставщика.",
        many: "К добавлению {count} новых поставщиков.",
        other: "К добавлению {count} новых поставщиков.",
      },
      Customers: {
        one: "К добавлению {count} новый покупатель.",
        few: "К добавлению {count} новых покупателя.",
        many: "К добавлению {count} новых покупателей.",
        other: "К добавлению {count} новых покупателей.",
      },
    },
    notYet: {
      Plants: {
        one: "{count} новое растение, но ничего не сохранится, пока все строки не будут верны.",
        few: "{count} новых растения, но ничего не сохранится, пока все строки не будут верны.",
        many: "{count} новых растений, но ничего не сохранится, пока все строки не будут верны.",
        other:
          "{count} новых растений, но ничего не сохранится, пока все строки не будут верны.",
      },
      Suppliers: {
        one: "{count} новый поставщик, но ничего не сохранится, пока все строки не будут верны.",
        few: "{count} новых поставщика, но ничего не сохранится, пока все строки не будут верны.",
        many: "{count} новых поставщиков, но ничего не сохранится, пока все строки не будут верны.",
        other:
          "{count} новых поставщиков, но ничего не сохранится, пока все строки не будут верны.",
      },
      Customers: {
        one: "{count} новый покупатель, но ничего не сохранится, пока все строки не будут верны.",
        few: "{count} новых покупателя, но ничего не сохранится, пока все строки не будут верны.",
        many: "{count} новых покупателей, но ничего не сохранится, пока все строки не будут верны.",
        other:
          "{count} новых покупателей, но ничего не сохранится, пока все строки не будут верны.",
      },
    },
    bringIn: {
      Plants: {
        one: "Добавить {count} растение",
        few: "Добавить {count} растения",
        many: "Добавить {count} растений",
        other: "Добавить {count} растений",
      },
      Suppliers: {
        one: "Добавить {count} поставщика",
        few: "Добавить {count} поставщиков",
        many: "Добавить {count} поставщиков",
        other: "Добавить {count} поставщиков",
      },
      Customers: {
        one: "Добавить {count} покупателя",
        few: "Добавить {count} покупателей",
        many: "Добавить {count} покупателей",
        other: "Добавить {count} покупателей",
      },
    },
    plants: "Растения",
    suppliers: "Поставщики",
    customers: "Покупатели",
    theSpreadsheetColumnsCouldntBeLoaded:
      "Не удалось загрузить столбцы таблицы. Попробуйте ещё раз чуть позже.",
    thatFileHasNoRowsUnder:
      "В этом файле под заголовками нет строк. Сохраните таблицу в формате CSV и попробуйте ещё раз.",
    someOfTheseWereAddedBy:
      "Часть этих строк только что добавил кто-то другой. Проверьте их ещё раз.",
    upTo2000RowsCan: "За один раз можно добавить до 2,000 строк.",
    thoseRowsCouldntBeCheckedPlease:
      "Не удалось проверить эти строки. Попробуйте ещё раз.",
    bringInFromASpreadsheet: "Добавить из таблицы",
    saveTheSpreadsheetAsCsvFirst:
      "Сначала сохраните таблицу в формате CSV (в Excel, Numbers или Google Таблицах: «Экспорт» или «Скачать», затем CSV). В первой строке должны быть заголовки столбцов. То, что уже записано, не изменится.",
    whatsInIt: "Что в ней?",
    chooseTheSpreadsheetCsv: "Выбрать таблицу (CSV)",
    optional: "{field} (необязательно)",
    notInTheSpreadsheet: "Нет в таблице",
    column: "Столбец {index}",
    matchMoreColumnsMore: "Связать ещё столбцы (осталось {count})",
    chooseTheColumnFor: "Выберите столбец: {missing}.",
    areAlreadyRecordedAndWillBe: {
      one: "{count} запись уже есть и не изменится.",
      few: "{count} записи уже есть и не изменятся.",
      many: "{count} записей уже есть и не изменятся.",
      other: "{count} записей уже есть и не изменятся.",
    },
    row: "Строка {row}:",
    putThemRightInTheSpreadsheet:
      "Исправьте их в таблице и выберите её снова или пропустите эти строки.",
    leaveOutThoseRows: "Пропустить эти строки",
    checkTheRows: "Проверить строки",
  },
  staff: {
    signsInWith: {
      password: "Вход по паролю.",
      passkey: "Вход по ключу доступа.",
      staffLogin: "Через вход для сотрудников.",
      passwordOrPasskey: "Вход по паролю или ключу доступа.",
      passwordOrStaffLogin: "Вход по паролю или через вход для сотрудников.",
      passkeyOrStaffLogin:
        "Вход по ключу доступа или через вход для сотрудников.",
      anyOfThem:
        "Вход по паролю, ключу доступа или через вход для сотрудников.",
    },
    theStaffListCouldntBeLoaded: "Не удалось загрузить список сотрудников.",
    nobodySignsInSoEveryDevice:
      "Никто не входит, поэтому каждое устройство сразу работает от имени команды питомника.",
    everyoneSignsInByTappingTheir: "Все входят, нажимая на своё имя.",
    eachPersonSignsInTheWay: "Каждый входит так, как вы зададите здесь.",
    everyoneNeedsAPasswordPasskeyOr:
      "Каждому нужен пароль, ключ доступа или вход для сотрудников.",
    theQrCodeCouldntBeDrawn:
      "Не удалось создать QR-код, поэтому отправьте или скопируйте ссылку.",
    yourHortiplannerInvitation: "Ваше приглашение в Hortiplanner",
    aPinMustBe4To: "PIN должен состоять из 4–6 цифр.",
    aPasswordMustBeAtLeast: "Пароль должен содержать не менее 8 символов.",
    theyTapTheirName: "Нажимает на своё имя.",
    theySignInByTappingTheir: "Входит, нажимая на своё имя.",
    tappingTheirNameIsTurnedOff:
      "Вход нажатием на имя выключен, поэтому задайте пароль или PIN-код.",
    theySignInWithAShared: "Входит только по PIN-коду на общем устройстве.",
    theyCantSignInYet: "Пока не может войти.",
    someoneWithThatNameIsAlready: "Человек с таким именем уже есть в списке.",
    thatPersonCouldntBeAddedJust:
      "Не удалось добавить этого человека. Попробуйте ещё раз.",
    hasBeenAdded: "Добавлено имя {addedName}.",
    thatInvitationCouldntBeMadeJust:
      "Не удалось создать приглашение. Попробуйте ещё раз.",
    theirNewPinHasBeenSaved: "Новый PIN-код сохранён.",
    thatPinCouldntBeSavedJust:
      "Не удалось сохранить PIN-код. Попробуйте ещё раз.",
    theirPasswordHasBeenSaved: "Пароль сохранён.",
    thatPasswordCouldntBeSavedJust:
      "Не удалось сохранить пароль. Попробуйте ещё раз.",
    thatTuneIsTooBigUse:
      "Эта мелодия слишком большая. Возьмите файл меньше 4 МБ.",
    thatFileCantBePlayedOn:
      "Этот файл не воспроизводится на телефоне. Возьмите MP3, M4A или WAV.",
    theTuneCouldntBeSavedPlease:
      "Не удалось сохранить мелодию. Попробуйте ещё раз.",
    theSignInTuneHasBeen: "Мелодия входа сохранена.",
    thatPictureCouldntBeSavedPlease:
      "Не удалось сохранить изображение. Выберите фотографию.",
    theirPictureHasBeenSaved: "Фото сохранено.",
    theirPictureHasBeenRemoved: "Фото убрано.",
    thePictureCouldntBeRemovedPlease:
      "Не удалось убрать фото. Попробуйте ещё раз.",
    theirSignInTuneHasBeen: "Мелодия входа убрана.",
    theTuneCouldntBeRemovedPlease:
      "Не удалось убрать мелодию. Попробуйте ещё раз.",
    nowSignsInByTappingTheir: "{name} теперь входит нажатием на имя.",
    thatCouldntBeChangedJustNow: "Не удалось это изменить. Попробуйте ещё раз.",
    willSignInByTappingTheir:
      "{name} будет входить нажатием на имя, без пароля. Так же сможет войти любой в сети питомника.",
    isBackOnTheListSend:
      "{name} снова в списке. Чтобы вернуть возможность входа, отправьте новое приглашение или задайте пароль или PIN-код для общих устройств.",
    thatPersonCouldntBeRestoredJust:
      "Не удалось вернуть этого человека. Попробуйте ещё раз.",
    personalDetailsAndAskHortiplannerConversatio:
      "Личные данные и беседы с Hortiplanner удалены: {name}. Имя сохранено, потому что оно есть в записях о британских паспортах растений.",
    theirPersonalDetailsAndAskHortiplanner:
      "Личные данные и беседы с Hortiplanner удалены, а имя заменено.",
    thosePersonalDetailsCouldntBeRemoved:
      "Не удалось удалить эти личные данные. Попробуйте ещё раз.",
    removeSAskHortiplannerConversationsAnd:
      "Удалить беседы с Hortiplanner и личные данные: {name}? Имя есть в записях о паспортах растений, поэтому оно останется ради прослеживаемости, которой требует закон.",
    removeSPersonalDetailsAndAsk:
      "Удалить личные данные и беседы с Hortiplanner: {name}, а имя в прежних работах заменить на «Former staff member»? Отменить это нельзя.",
    hasLeftTheirPasswordSharedDevice:
      "{name} больше здесь не работает? Пароль, PIN-код для общих устройств, ключи доступа, вход для сотрудников, фото, мелодия и токены API будут удалены, и войти станет нельзя.",
    thereMustAlwaysBeAtLeast:
      "Всегда должен оставаться хотя бы один действующий владелец.",
    youCantRemoveYourOwnAccount: "Нельзя удалить собственный аккаунт.",
    thatPersonCouldntBeMarkedAs:
      "Не удалось отметить уход этого человека. Попробуйте ещё раз.",
    nowHasOwnerAccess: "{name} теперь имеет права владельца.",
    removedOwnerAccessFrom: "{name} больше не имеет прав владельца.",
    giveThisPersonAPasswordPasskey:
      "Прежде чем давать этому человеку права владельца, задайте ему пароль, ключ доступа или вход для сотрудников.",
    theirOwnerAccessCouldntBeChanged: "Не удалось изменить права владельца.",
    theirOwnerAccessCouldntBeChanged2:
      "Не удалось изменить права владельца. Попробуйте ещё раз.",
    staff: "Сотрудники",
    addAPerson: "Добавить человека",
    loadingStaff: "Загрузка сотрудников…",
    youCanChangeThisForThe:
      "{level} Для всего питомника это меняется в разделе «Вход в систему».",
    goToSigningIn: "Перейти: Вход в систему",
    name: "Название",
    howTheySignIn: "Способ входа",
    justTapTheirName: "Просто нажать на имя",
    aPasswordYouGiveThem: "Пароль, который задаёте вы",
    sendThemAnInvitation: "Отправить приглашение",
    addAndInviteThem: "Добавить и пригласить",
    passwordAtLeast8Characters: "Пароль (не менее 8 символов)",
    pinForASharedPhoneOr:
      "PIN-код для общего телефона или планшета (4–6 цифр, необязательно)",
    addThisPerson: "Добавить этого человека",
    letThemScanThisWithTheir:
      "Дайте отсканировать этот код телефоном или отправьте ссылку. Она сработает один раз в течение 7 дней.",
    qrCodeOfTheInvitationLink: "QR-код ссылки-приглашения",
    share: "Поделиться",
    copied: "Скопировано",
    copyLink: "Копировать ссылку",
    owner: "Владелец",
    newPin: "Новый PIN-код",
    savePin: "Сохранить PIN",
    newPasswordAtLeastCharacters: "Новый пароль (не короче {value} символов)",
    savePassword: "Сохранить пароль",
    picture: "Фото",
    itsShownBesideTheirNameWhen:
      "Оно показывается рядом с именем при входе, на общих устройствах и здесь. Каждый может поменять своё в разделе «Мой аккаунт».",
    changeThePicture: "Изменить фото",
    chooseAPicture: "Выбрать фото",
    removeThePicture: "Убрать фото",
    signInTune: "Мелодия входа",
    itPlaysOnSDeviceEach:
      "Играет на устройстве при каждом входе ({name}), и там же её можно выключить. Подойдёт файл MP3, M4A или WAV до 4 МБ.",
    changeTheTune: "Изменить мелодию",
    chooseATune: "Выбрать мелодию",
    savingTheTune: "Сохраняем мелодию…",
    playIt: "Прослушать",
    removeTheTune: "Убрать мелодию",
    invitationFor: "Приглашение: {name}",
    inviteByPhone: "Пригласить по телефону",
    setPassword: "Задать пароль",
    signInByNameOnly: "Вход только по имени",
    pictureAndTune: "Фото и мелодия",
    aTuneIsSet: ", мелодия задана",
    markAsLeft: "Отметить уход",
    makeOwner: "Сделать владельцем",
    removeOwnerAccess: "Убрать права владельца",
    removeOwnerAccessFromTheyWill:
      "Убрать права владельца: {name}? Записывать ежедневную работу по-прежнему можно будет, но финансы, настройки и изменение списков станут недоступны.",
    makeAnOwnerTheyWillBe:
      "Дать права владельца: {name}? Этот человек сможет управлять местами, растениями, финансами, счетами, сотрудниками и настройками.",
    confirmRemoval: "Подтвердить удаление",
    confirmMakeOwner: "Подтвердить права",
    peopleWhoHaveLeft: "Кто больше не работает",
    welcomeBack: "Вернуть в список",
    removePersonalDetails: "Удалить личные данные",
    personalDetailsRemoved: "Личные данные удалены.",
    personalDetailsRemovedTheirNameIs:
      "Личные данные удалены. Имя сохранено, потому что оно есть в записях о паспортах растений.",
  },
  printing: {
    inASentence: {
      PlantLabel: "этикетки растений",
      ContainerLabel: "этикетки лотков",
      BenchCard: "карточки на стеллаж",
      PlantPassport: "паспорта растений",
      PackagePassport: "паспорта упаковок",
      PlaceLabel: "этикетки мест",
      Invoice: "счета покупателям",
    },
    zplZebraCitizenAndPrintersThat:
      "ZPL: Zebra, Citizen и совместимые принтеры",
    tsplTscAndPrintersThatCopy: "TSPL: TSC и совместимые принтеры",
    plantLabels: "Этикетки растений",
    plant: "Растение",
    trayLabels: "Этикетки лотков",
    tray: "Лоток",
    benchCards: "Карточки на стеллаж",
    benchCard: "Карточка на стеллаж",
    plantPassports: "Паспорта растений",
    passport: "Паспорт",
    packagePassports: "Паспорта упаковок",
    packagePassport: "Паспорт упаковки",
    placeLabels: "Этикетки мест",
    place: "Место",
    selfAdhesiveSticker: "Самоклеящаяся наклейка",
    stickInSoilTag: "Втыкаемая этикетка",
    loopLockTieTag: "Петлевая этикетка",
    benchCardOrTag: "Карточка или этикетка на стеллаж",
    gapOrNotchBetweenLabels: "Промежуток или вырез между этикетками",
    blackMarkOnTheBacking: "Чёрная метка на подложке",
    continuousRollNoGaps: "Сплошной рулон (без промежутков)",
    thermalTransferResinRibbon: "Термоперенос (смоляная лента)",
    directThermalNoRibbonIndoor:
      "Прямая термопечать (без ленты, для помещений)",
    zebraZt230203DpiEthernet: "Zebra ZT230 (203 dpi, Ethernet)",
    industrialMetalPrinterTakes76Mm:
      "Промышленный принтер в металлическом корпусе. Подходят втулки 76 мм, смоляные ленты 450 м и жёсткие втыкаемые этикетки.",
    zebraZt230: "Zebra ZT230",
    zebraZt230Zt410300DpiEthernet: "Zebra ZT230 / ZT410 (300 dpi, Ethernet)",
    highResolutionIndustrialZebraForFine:
      "Промышленный Zebra высокого разрешения для мелкого текста, плотных QR-кодов и больших рулонов.",
    zebraZt300Dpi: "Zebra ZT (300 dpi)",
    zebraGx430tZd421t300Dpi: "Zebra GX430t / ZD421t (300 dpi)",
    compactDesktopZebraForPotStickers:
      "Компактный настольный Zebra для наклеек на горшки и паспортов растений.",
    pottingBenchZebra: "Zebra на столе для пересадки",
    tscTe310Ttp345300Dpi: "TSC TE310 / TTP-345 (300 dpi, TSPL)",
    aDesktopPrinterThatTakes300:
      "Настольный принтер для смоляных лент 300 м, работает на TSPL.",
    tscLabelPrinter: "Принтер этикеток TSC",
    citizenClS631300DpiZpl: "Citizen CL-S631 (300 dpi, ZPL)",
    aMetalPrinterThatTakes360:
      "Металлический принтер для лент 360 м и толстых втыкаемых этикеток. Понимает язык Zebra (ZPL).",
    citizenClS631: "Citizen CL-S631",
    usbPrinterViaRaspberryPiP910nd: "USB-принтер через Raspberry Pi (p910nd)",
    connectsAUsbLabelPrinterThrough:
      "Подключает USB-принтер этикеток через Raspberry Pi на порту 9100, 9101 или 9102.",
    benchPrinterPi: "Принтер на рабочем столе (Pi)",
    otherNetworkLabelPrinter: "Другой сетевой принтер этикеток",
    chooseTheLanguageResolutionAndPort: "Язык, разрешение и порт выбираете вы.",
    n200MicronPvcSoilTags76:
      "Втыкаемые этикетки из ПВХ 200 микрон, втулка 76 мм, кончик 25 мм остаётся пустым",
    bluepoint9825MmStickIn: "Втыкаемые этикетки Bluepoint 98 × 25 мм",
    n110Mm300MFullResin: "110 мм × 300 м, чистая смола (намотка наружу)",
    leavesThePointed25MmSoil:
      "Оставляет пустым острый кончик 25 мм, чтобы название и цена были над субстратом.",
    polyTacWetWaterproofPotTray:
      "Водостойкие наклейки Poly-Tac Wet на горшки и лотки, втулка 45 мм",
    bluepoint5134MmPotStickers: "Наклейки на горшки Bluepoint 51 × 34 мм",
    waterproofGlossSyntheticLabelsMadeTo:
      "Водостойкие глянцевые синтетические этикетки, которые держатся на влажных горшках.",
    standardWaterproofPolypropylenePotTrayAnd:
      "Обычный водостойкий полипропиленовый рулон для горшков, лотков и паспортов",
    n5025MmPolypropyleneLabels: "Полипропиленовые этикетки 50 × 25 мм",
    fullResinRibbonOutsideWound: "Лента из чистой смолы (намотка наружу)",
    wideWaterproofSyntheticStickersForBench:
      "Широкие водостойкие синтетические наклейки для карточек и упаковок",
    n100149MmBenchPackageLabels: "Этикетки на стеллаж и упаковку 100 × 149 мм",
    slim19MmPvcStickIn:
      "Узкие втыкаемые этикетки из ПВХ 19 мм, кончик 25 мм остаётся пустым",
    n10019MmSlimStickIn: "Узкие втыкаемые этикетки 100 × 19 мм",
    mm: "{widthMm} × {heightMm} мм",
    checkThatTheNameAndPrice:
      "Проверьте, чёткие ли название и цена, затем потрите краску мокрым пальцем.",
    scanTheSquareCodeWithA:
      "Отсканируйте квадратный код телефоном или USB-сканером и проверьте, что он читается.",
    checkThatThePricesAndCare:
      "Проверьте, что цены и заметки об уходе читаются с расстояния в шаг.",
    checkThatEveryPartFromA:
      "Проверьте, что все части от A до D чёткие и полные.",
    checkThatEveryPlantIsListed:
      "Проверьте, что каждое растение указано со своими данными паспорта.",
    scanTheSquareCodeFromAs:
      "Отсканируйте квадратный код с самого дальнего расстояния, с которого им будут пользоваться.",
    thisKindIsMadeForA:
      "Этот вид рассчитан на более широкий рулон, например 100 × 149 мм, поэтому здесь он может быть слишком мелким.",
    aPlaceLabelIsEasierTo:
      "Этикетку места проще сканировать на более широком рулоне, например 100 × 149 мм.",
    itsSwitchedOnAndAnsweringIt:
      "Он включён и отвечает. Сообщить об этикетках и ленте он не может, поэтому проверьте их сами.",
    itHasRunOutOfLabels: "Закончились этикетки.",
    itHasRunOutOfRibbon: "Закончилась лента.",
    itsPrintHeadIsOpen: "Печатающая головка открыта.",
    itsPaused: "Принтер на паузе.",
    itsPrintHeadIsTooHot: "Печатающая головка слишком горячая.",
    itsPrintHeadIsTooCold: "Печатающая головка слишком холодная.",
    itsMemoryIsFull: "Память заполнена.",
    labelsAreWaitingToPrint: {
      one: "{count} этикетка ждёт печати.",
      few: "{count} этикетки ждут печати.",
      many: "{count} этикеток ждут печати.",
      other: "{count} этикеток ждут печати.",
    },
    itsReadyToPrintWithLabels: "Готов к печати, этикетки и лента установлены.",
    itsReadyToPrintWithLabels2: "Готов к печати, этикетки установлены.",
    prints: "Печатает: {here}.",
    noLabelsAreSentToThis: "На этот принтер пока не отправляются этикетки.",
    printingHasntBeenMoved: "Печать не сдвинута.",
    printingIsMovedMmRight: "Печать сдвинута на {x} мм вправо.",
    printingIsMovedMmLeft: "Печать сдвинута на {x} мм влево.",
    printingIsMovedMmDown: "Печать сдвинута на {y} мм вниз.",
    printingIsMovedMmUp: "Печать сдвинута на {y} мм вверх.",
    printingIsMovedMmRightAnd:
      "Печать сдвинута на {x} мм вправо и {y} мм вниз.",
    printingIsMovedMmRightAnd2:
      "Печать сдвинута на {x} мм вправо и {y} мм вверх.",
    printingIsMovedMmLeftAnd: "Печать сдвинута на {x} мм влево и {y} мм вниз.",
    printingIsMovedMmLeftAnd2:
      "Печать сдвинута на {x} мм влево и {y} мм вверх.",
    mmTipSafeZone: "Кончик {deadZone} мм остаётся пустым",
    mmSafeMargin: "Край {deadZone} мм остаётся пустым",
    otherRollLoaded:
      "В принтере {printer} сейчас {roll} ({rollWidth} × {rollHeight} мм), а размер этой этикетки {width} × {height} мм. Смените рулон в разделе «Настройки» > «Принтеры» > «Настройка и проверка» или откройте PDF.",
    tipKeptClear:
      "В принтере {printer} установлено {roll} ({edge} мм остаётся пустым). Hortiplanner сам оставит этот кончик пустым. Чтобы увидеть его на образце, выберите этот рулон в разделе «Настройки» > «Этикетки».",
  },
  clearRecords: {
    typedWords: "удалить всё",
    clearEveryRecordThisCantBe:
      "Удалить все записи? Отменить это можно только восстановлением из резервной копии.",
    theRecordsCouldntBeCleared: "Не удалось удалить записи.",
    startAfresh: "Начать заново",
    thisClearsEveryPlantBatchTray:
      "Будут удалены все растения, партии, лотки, места, размеры горшков, поставщики, закупки, выручка кассы, паспорта растений, покупатели и счета, включая примеры.",
    itKeepsEveryonesSignInStaff:
      "Сохранятся входы, сотрудники, общие устройства, данные питомника, логотип и макеты этикеток. Записи о паспортах растений обычно нужно хранить три года, поэтому делайте это только до внесения настоящих данных.",
    typeToConfirm: "Введите «{words}» для подтверждения",
    clearAllRecords: "Удалить все записи",
  },
  labels: {
    plantName: "Название растения",
    latinName: "Латинское название",
    careNotesSunWaterHardiness: "Уход (солнце, вода, зимостойкость)",
    price: "Цена",
    nurseryName: "Название питомника",
    plantLabel: "Этикетка растения",
    sticksOnThePotOrPokes:
      "Клеится на горшок или втыкается в субстрат, чтобы покупатели видели название и цену.",
    bluepointPotSticker: "Наклейка на горшок Bluepoint",
    bluepointStickInTag: "Втыкаемая этикетка Bluepoint",
    careSunWaterHardiness: "Уход (солнце, вода, зимостойкость)",
    logo: "Логотип",
    benchCard: "Карточка на стеллаж",
    standsOnTheSalesBenchTo:
      "Стоит на торговом столе и читается с расстояния в шаг: как выращивать растение и цены на все горшки.",
    bluepointWideSticker: "Широкая наклейка Bluepoint",
    prices: "Цены",
    trayLabel: "Этикетка лотка",
    goesOnATrayOrPot:
      "Крепится на лоток или группу горшков, чтобы сотрудники сканировали её при записи работ.",
    placeLabel: "Этикетка места",
    goesOnABenchTunnelOr:
      "Крепится на стеллаж, тоннель или грядку, чтобы сотрудники сканировали её при перемещении лотков.",
    plantPassport: "Паспорт растений",
    theSingleBatchUkPlantPassport:
      "UK Plant Passport на одну партию, который выдаёт питомник. Части от A до E находятся в отдельной рамке.",
    theUkPlantPassportLayoutIs:
      "Вид UK Plant Passport задан правилами APHA, чтобы части от A до E были чёткими и отдельно от рекламного текста.",
    printsOnAConsignmentBoxOr:
      "Печатается на коробке или тележке отгрузки как UK Plant Passport из нескольких строк.",
    thePackagePassportLayoutIsFixed:
      "Вид паспорта упаковки задан правилами APHA. Если на упаковку нужно несколько страниц, Hortiplanner открывает полный PDF, чтобы ничего не пропало.",
    small: "Мелкий",
    medium: "Средний",
    large: "Крупный",
    mm: "{width} × {height} мм",
    widthAndHeightMustEachBe:
      "Ширина и высота должны быть от {smallestSize} до {largestSize} мм.",
    theBlankEdgesMustLeaveAt:
      "Пустые края должны оставлять для печати не меньше {smallestPrintable} × {smallestPrintable} мм.",
    most4InchLabelPrintersPrint:
      "Большинство 4-дюймовых принтеров этикеток печатают не шире {widestPrint} мм, поэтому края этикетки {width} мм будут обрезаны.",
    mmOnTheLeft: "{left} мм слева",
    mmOnTheRight: "{right} мм справа",
    mmAtTheTop: "{top} мм сверху",
    mmAtTheBottom: "{bottom} мм снизу",
    leftBlank: "Остаётся пустым: {blank}.",
    noEdgesAreLeftBlank: "Пустых краёв нет.",
    mmIsTightForLinesLong:
      "{printableWidthMm} × {printableHeightMm} мм маловато (строк: {enabledCount}). Длинные названия уменьшатся. Можно также скрыть поле или выбрать мелкий текст, чтобы печать была чётче.",
    mmLeavesPlentyOfRoomFor: {
      one: "{printableWidthMm} × {printableHeightMm} мм хватает с запасом на {count} строку.",
      few: "{printableWidthMm} × {printableHeightMm} мм хватает с запасом на {count} строки.",
      many: "{printableWidthMm} × {printableHeightMm} мм хватает с запасом на {count} строк.",
      other:
        "{printableWidthMm} × {printableHeightMm} мм хватает с запасом на {count} строк.",
    },
    labelStylesCouldntBeLoadedJust:
      "Не удалось загрузить виды этикеток. Попробуйте ещё раз чуть позже.",
    theSampleLabelCouldntBeDrawn:
      "Не удалось создать образец этикетки. Попробуйте ещё раз чуть позже.",
    theSampleLabelCouldntBeDrawn2:
      "Не удалось создать образец этикетки. Проверьте соединение и попробуйте ещё раз.",
    yourLayoutIsSavedNewLabels:
      "Макет сохранён: {about}. Новые этикетки уже используют его.",
    pleaseCheckTheSizeItCan:
      "Проверьте размер. Каждая сторона может быть от {smallestSize} до {largestSize} мм, а для печати должно остаться не меньше 15 × 15 мм.",
    sampleSentTo: "Образец отправлен на {name}: {about}.",
    thatDidntPrint: "Не напечаталось.",
    couldNotReachTheServerTo:
      "Нет связи с сервером для пробной печати. Проверьте соединение и попробуйте ещё раз.",
    labels: "Этикетки",
    chooseTheSizeOfEachKind:
      "Выберите размер каждого вида этикетки и что на ней указано. Изменение появится на всех этикетках, напечатанных после сохранения.",
    goToPrinters: "Перейти к принтерам",
    loadingLabelSettings: "Загрузка настроек этикеток…",
    labelRollsOrPrintersCouldntBe:
      "Не удалось загрузить рулоны или принтеры, поэтому сохранённые могут не отображаться.",
    whichLabel: "Какая этикетка",
    labelRoll: "Рулон этикеток",
    noRollChooseASizeInstead: "Без рулона, выбрать размер",
    theSizeComesFromTheRoll:
      "Размер задаёт рулон, поэтому размер этой этикетки {size}.",
    labelSize: "Размер этикетки",
    suggested: "{preset} ({note}, рекомендуется)",
    suggested2: "{preset} (рекомендуется)",
    anotherSize: "Другой размер…",
    widthMm: "Ширина (мм)",
    heightMm: "Высота (мм)",
    measureOneLabelNotTheBacking:
      "Измерьте одну этикетку, а не подложку. Ширина идёт поперёк рулона.",
    margins: "Поля",
    leaveThePointedEndOfA:
      "Оставьте острый кончик втыкаемой этикетки пустым, чтобы на части, которая уходит в субстрат, ничего не печаталось. Размеры в миллиметрах.",
    left: "Слева",
    right: "Справа",
    top: "Сверху",
    bottom: "Снизу",
    textSize: "Размер текста",
    aLongNameShrinksAutomaticallySo:
      "Длинное название уменьшается само и никогда не обрезается.",
    additionalItems: "Дополнительно",
    show: "Показывать",
    addALogoUnderNurseryDetails:
      "Добавьте логотип в разделе «Данные питомника», чтобы он был на этикетке.",
    goToNurseryDetails: "Перейти к данным питомника",
    fillInTheNurserysNameUnder:
      "Укажите название питомника в разделе «Данные питомника», чтобы оно было на этикетке.",
    save: "Сохранить: {about}",
    thisIsntSavedYetSoLabels:
      "Это ещё не сохранено, поэтому до сохранения этикетки печатаются по-старому.",
    sending: "Отправка…",
    saveAndTestOn: "Сохранить и проверить на {name}",
    testOn: "Проверить на {name}",
    openTestPdf: "Открыть пробный PDF",
  },
  features: {
    sensorsAndClimate: "Датчики и климат",
    itsOnTurningItOffHides:
      "Включено. Если выключить, скроются «Климат» в разделе «Места» и «Датчики» в настройках.",
    itsOffTurningItOnBrings:
      "Выключено. Если включить, вернутся «Климат» в разделе «Места» и «Датчики» в настройках.",
    whileItsOffReadingsThatSensors:
      "Пока это выключено, показания, которые присылают датчики, не принимаются.",
    placesMap: "Карта мест",
    itsOnTurningItOffHides2:
      "Включено. Если выключить, скроются шаг с картой при добавлении места, карта на странице каждого места и «Карта» в настройках со спутниковыми снимками.",
    itsOffTurningItOnBrings2:
      "Выключено. Если включить, вернутся шаг с картой при добавлении места, карта на странице каждого места и «Карта» в настройках со спутниковыми снимками.",
    plantPassports: "Британские паспорта растений",
    itsOnTurningItOffHides3:
      "Включено. Если выключить, скроются паспорта на лотках, их выдача, полученные паспорта, «Паспорта растений» на боковой панели, осмотр растений и отгрузки в меню «+ Новое», проверки на Xylella, номера паспортов поставщиков и напоминание о продлении разрешения.",
    itsOffTurningItOnBrings3:
      "Выключено. Если включить, вернутся паспорта на лотках, их выдача, полученные паспорта, «Паспорта растений» на боковой панели, осмотр растений и отгрузки в меню «+ Новое», проверки на Xylella, номера паспортов поставщиков и напоминание о продлении разрешения.",
    motherPlants: "Маточные растения",
    itsOnTurningItOffHides4:
      "Включено. Если выключить, скроются «Маточные растения» в разделе «Растения» и выбор маточного растения для черенков в новой партии.",
    itsOffTurningItOnBrings4:
      "Выключено. Если включить, вернутся «Маточные растения» в разделе «Растения» и выбор маточного растения для черенков в новой партии.",
    mothersAlreadyRecordedStillShowOn:
      "Уже записанные маточные растения по-прежнему видны у своих партий.",
    jobs: "Задачи",
    itsOnTurningItOffHides5:
      "Включено. Если выключить, скроются предстоящие задачи в разделе «Запись работ», список всех задач и напоминание о просроченных задачах.",
    itsOffTurningItOnBrings5:
      "Выключено. Если включить, вернутся предстоящие задачи в разделе «Запись работ», список всех задач и напоминание о просроченных задачах.",
    tradeInvoices: "Счета покупателям",
    itsOnTurningItOffHides6:
      "Включено. Если выключить, скроются «Счета покупателям» в разделе «Продажи», напоминание о просроченных счетах и растения из счетов в разделе «Отгрузки».",
    itsOffTurningItOnBrings6:
      "Выключено. Если включить, вернутся «Счета покупателям» в разделе «Продажи», напоминание о просроченных счетах и растения из счетов в разделе «Отгрузки».",
    supplierInvoices: "Счета поставщиков",
    itsOnTurningItOffHides7:
      "Включено. Если выключить, скроются «Счета поставщиков» в разделе «Закупки» и долги поставщикам.",
    itsOffTurningItOnBrings7:
      "Выключено. Если включить, вернутся «Счета поставщиков» в разделе «Закупки» и долги поставщикам.",
    batchPhotos: "Фото партий",
    itsOnTurningItOffHides8:
      "Включено. Если выключить, скроется лента фото на лотках, при изменении партии и в отчёте о партии.",
    itsOffTurningItOnBrings8:
      "Выключено. Если включить, вернётся лента фото на лотках, при изменении партии и в отчёте о партии.",
    askHortiplannerAi: "Спросить Hortiplanner (ИИ)",
    itsOnTurningItOffHides9:
      "Включено. Если выключить, везде скроется «Спросить Hortiplanner», а в настройках «ИИ-помощник».",
    itsOffTurningItOnBrings9:
      "Выключено. Если включить, везде вернётся «Спросить Hortiplanner», а в настройках «ИИ-помощник».",
    itAlsoNeedsAnOpenrouterKey:
      "Чтобы можно было спрашивать, там нужен ещё ключ OpenRouter.",
    costs: "Затраты",
    itsOnTurningItOffHides10:
      "Включено. Если выключить, скроются «Затраты и выручка» на каждом лотке, вопрос о стоимости семян или растений партии на лотке и в новой партии, «Незаполненные затраты», стоимость и выручка по растениям в разделе «Показатели», стоимость пересадки в хранилище семян, «Размеры горшков» и напоминание о партиях без стоимости.",
    itsOffTurningItOnBrings10:
      "Выключено. Если включить, вернутся «Затраты и выручка» на каждом лотке, вопрос о стоимости семян или растений партии на лотке и в новой партии, «Незаполненные затраты», стоимость и выручка по растениям в разделе «Показатели», стоимость пересадки в хранилище семян, «Размеры горшков» и напоминание о партиях без стоимости.",
    whileItsOffACostAlready:
      "Даже пока это выключено, стоимость, которая уже ждёт на телефоне, сохранится при отправке.",
    salesFromTrays: "Продажи из лотков",
    itsOnTurningItOffHides11:
      "Включено. Если выключить, скроется «Продано» на лотке.",
    itsOffTurningItOnBrings11:
      "Выключено. Если включить, вернётся «Продано» на лотке.",
    salesAlreadyRecordedStillShowIn:
      "Уже записанные продажи по-прежнему видны в истории лотка и в отчёте о партии, а продажа, которая ждёт на телефоне, сохранится при отправке.",
    sharedDevices: "Общие устройства",
    itsOnTurningItOffHides12:
      "Включено. Если выключить, скроются «Общие устройства» в настройках и PIN-коды для общих устройств в разделах «Мой аккаунт» и «Сотрудники».",
    itsOffTurningItOnBrings12:
      "Выключено. Если включить, вернутся «Общие устройства» в настройках и PIN-коды для общих устройств в разделах «Мой аккаунт» и «Сотрудники».",
    whileItsOffADeviceAlready:
      "Пока это выключено, на уже настроенном общем устройстве показывается обычный вход.",
    thatCouldntBeChangedPleaseTry:
      "Не удалось это изменить. Попробуйте ещё раз.",
    features: "Функции",
    turnOffWhatTheNurseryDoesnt:
      "Выключите то, чем питомник не пользуется, чтобы этого никто не видел. Оно скрыто везде и для всех, пока его не включат снова. Записи не пропадают.",
    theseRulesAreForNurseries:
      "Эти правила действуют для питомников Англии и Уэльса. Записи об опрыскивании хранятся всегда. Пока это выключено, они находятся в разделе «Растения», «Список обработок».",
    passportsHeldByPlantHealthHold:
      "Паспорта растений нельзя выключить, пока есть растения на фитосанитарном карантине. Какие именно, видно в разделе «Фитосанитарный реестр». Когда карантин закончится, их можно будет выключить.",
  },
  about: {
    bsd2Clause: "BSD, 2 пункта",
  },
  apiAccess: {
    yourApiTokensCouldNotBe: "Не удалось загрузить ваши токены API.",
    yourBrowserCouldNotCopyThat:
      "Браузер не смог скопировать это автоматически. Выделите текст и скопируйте его.",
    pleaseGiveThisTokenAName:
      "Дайте этому токену имя, чтобы помнить, что его использует.",
    thatTokenCouldNotBeCreated:
      "Не удалось создать токен. Выберите имя короче и попробуйте ещё раз.",
    thatTokenCouldNotBeCreated2:
      "Не удалось создать токен. Попробуйте ещё раз.",
    revokeAnythingUsingThisTokenWill:
      "Отозвать «{name}»? Всё, что использует этот токен, сразу потеряет доступ.",
    thatTokenCouldNotBeRevoked:
      "Не удалось отозвать токен. Попробуйте ещё раз.",
    hasBeenRevokedAndCanNo: "Токен «{name}» отозван и больше не действует.",
    apiAccess: "Доступ API",
    apiTokensLetAiAgentsAnd:
      "Токены API позволяют ИИ-агентам и скриптам подключаться к Hortiplanner через встроенный адрес MCP или REST API от имени вашего аккаунта владельца. Каждое изменение остаётся в истории питомника. Токены никогда не дают доступа к данным для входа, сотрудникам, настройкам питомника, ключам ИИ, датчиков и карт, общим устройствам и другим токенам. Любой токен может читать данные покупателей, счета покупателям, счета поставщиков, суммы и выгрузки, поэтому давайте его только надёжным инструментам.",
    mcpEndpoint: "Адрес MCP",
    authorizationBearer: "Authorization: Bearer",
    pointYourAiClientAtThis:
      "Укажите этот адрес Streamable HTTP в своём ИИ-клиенте и отправляйте токен в заголовке {authorizationBearer}.",
    copiedMcpAddress: "Адрес MCP скопирован",
    copyMcpAddress: "Копировать адрес MCP",
    yourNewTokenFor: "Ваш новый токен для {name}",
    copyThisTokenNowBecauseIt:
      "Скопируйте токен сейчас: когда вы закроете это окно или уйдёте со страницы, он больше не будет показан. Храните его так же надёжно, как пароль.",
    copiedToken: "Токен скопирован",
    copyToken: "Копировать токен",
    iHaveSavedIt: "Токен сохранён",
    loadingApiTokens: "Загрузка токенов API…",
    createAToken: "Создать токен",
    name: "Название",
    aiAgent: "ИИ-агент",
    accessLevel: "Уровень доступа",
    readOnly: "Только чтение",
    readAndWrite: "Чтение и запись",
    aReadOnlyTokenCannotChange:
      "Токен только для чтения ничего не может изменить, но может читать все записи питомника от имени вашего аккаунта владельца через MCP и GET-запросы REST API, включая покупателей, счета покупателям, счета поставщиков, суммы и полную выгрузку.",
    aReadAndWriteTokenCan:
      "Токен для чтения и записи может читать все записи питомника (включая покупателей, счета покупателям, счета поставщиков, суммы и полную выгрузку), дополнять поставщиков, логотипы, растения, пакетики семян и связи с поставщиками через MCP и изменять записи через REST API владельца.",
    createApiToken: "Создать токен API",
    activeTokens: "Действующие токены",
    youHaveNoActiveApiTokens:
      "У вас пока нет действующих токенов API. Создайте токен в форме, когда захотите подключить ИИ-агента или скрипт.",
    thisTokenStartsWith: "Этот токен начинается с {text}.",
    youCreatedItAndItWas:
      "Создан {createdAt}, последнее использование {lastUsedAt}.",
    youCreatedItAndItHas: "Создан {createdAt}, ещё не использовался.",
    revokeToken: "Отозвать токен",
    revokedTokens: "Отозванные токены",
    revoked: "Отозван",
    thisTokenStartedWith: "Этот токен начинался с {text}.",
    itHadReadAndWriteAccess:
      "Давал чтение и запись, создан {createdAt}, отозван {revokedAt}.",
    itHadReadOnlyAccessWas:
      "Давал только чтение, создан {createdAt}, отозван {revokedAt}.",
  },
  confirmSignIn: {
    pleaseEnterYourPassword: "Введите свой пароль.",
    tooManyWrongTriesWait15:
      "Слишком много неверных попыток. Подождите 15 минут и попробуйте снова.",
    thatPasswordIsntRightPleaseTry: "Пароль неверный. Попробуйте ещё раз.",
    youSignedInByTappingYour:
      "Вход выполнен нажатием на имя или на общем устройстве, поэтому здесь нельзя подтвердить пароль. Выйдите и войдите по паролю или ключу доступа.",
    thisAccountDoesntHaveAPassword:
      "У этого аккаунта нет пароля. Выйдите и войдите снова по ключу доступа или через внешний вход.",
    thisSessionCantConfirmYourPassword:
      "В этом сеансе нельзя подтвердить пароль. Выйдите и войдите снова.",
    weCouldntConfirmYourPasswordJust:
      "Не удалось подтвердить пароль. Попробуйте ещё раз.",
    youSignedInByTappingYour2:
      "Вход выполнен нажатием на имя или на общем устройстве, поэтому здесь нельзя менять пароли, доступ сотрудников и важные настройки. Выйдите и войдите по паролю или ключу доступа.",
    itsMoreThanTenMinutesSince:
      "После входа прошло больше десяти минут, поэтому нужно убедиться, что это вы. Введите пароль, чтобы продолжить.",
    yourPassword: "Ваш пароль",
    checking: "Проверка…",
    confirmAndCarryOn: "Подтвердить и продолжить",
    itsMoreThanTenMinutesSince2:
      "После входа прошло больше десяти минут, поэтому нужно убедиться, что это вы. Выйдите, войдите снова и повторите попытку.",
  },
  dataAndBackups: {
    backupDetailsCouldntBeLoadedJust:
      "Не удалось загрузить сведения о резервных копиях. Попробуйте ещё раз чуть позже.",
    theExampleDataCouldntBeLoaded: "Не удалось загрузить примеры данных.",
    theExampleDataHasBeenLoaded:
      "Примеры данных загружены. Осмотритесь: теперь на каждом экране что-то есть.",
    dataAndBackups: "Данные и резервные копии",
    checkingBackupsAndData: "Проверяем резервные копии и данные…",
    backups: "Резервные копии",
    checking: "Проверка…",
    hortiplannerHasntHeardFromItsBackups:
      "Сведений о резервных копиях пока нет.",
    onANewServerThatsExpected:
      "На новом сервере это нормально, пока не выполнится первое ежечасное копирование. Если так и останется, спросите того, кто следит за сервером.",
    backupsAreRunning: "Резервное копирование работает.",
    backupsMayHaveStoppedRecordsArent:
      "Резервное копирование, возможно, остановилось. Пока это не исправлено, записи не защищены, поэтому сообщите тому, кто следит за сервером.",
    lastBackup: "Последняя копия",
    none: "Нет",
    lastCopiedAway: "Последняя внешняя копия",
    theServerBacksHortiplannerUpAnd:
      "Сервер делает резервную копию Hortiplanner и переносит её на другой компьютер. Если что-то из этого опаздывает больше чем на пару часов, об этом сообщит главный экран.",
    takeEverythingOut: "Скачать всё",
    thisDownloadsEveryRecordAtOnce:
      "Скачивает сразу все записи, отдельными таблицами: растения, партии, лотки, все выполненные работы, счета поставщиков, счета покупателям, паспорта, отгрузки и другое. Фотографии остаются в резервных копиях.",
    downloadEverything: "Скачать всё",
    exampleData: "Примеры данных",
    thisAddsMadeUpPlantsBatches:
      "Добавляет выдуманные растения, партии, места, поставщиков, закупки и счета, чтобы увидеть все экраны заполненными до внесения настоящих записей.",
    loadExampleData: "Загрузить примеры данных",
    hortiplannerAlreadyHasPlantsOrBatches:
      "В Hortiplanner уже есть растения или партии, поэтому примеры данных добавить нельзя. Сначала очистите всё кнопкой «Начать заново» ниже.",
    hortiplannerIsKeepingRealRecordsSo:
      "В Hortiplanner ведутся настоящие записи, поэтому примеры данных и «Начать заново» отключены. Записи о паспортах растений нужно хранить три года.",
  },
  emailSettings: {
    theEmailSettingsCouldntBeLoaded: "Не удалось загрузить настройки почты.",
    weekly: "Каждую неделю",
    theSmtpPortMustBeA: "Порт SMTP должен быть целым числом от 1 до 65535.",
    theseDigestEmailAddressesDoNot:
      "Эти адреса для сводки похожи на ошибочные: {invalid}.",
    thoseEmailSettingsCouldNotBe: "Не удалось сохранить эти настройки почты.",
    theSavedSmtpPasswordHasBeen: "Сохранённый пароль SMTP удалён.",
    yourEmailAndAlertSettingsHave: "Настройки почты и уведомлений сохранены.",
    yourOutgoingMailSettingsHaveBeen: "Настройки исходящей почты сохранены.",
    saveYourEmailSettingsFirstThen:
      "Сначала сохраните настройки почты, потом отправьте проверочное письмо.",
    enterAnEmailAddressToSend:
      "Укажите адрес, на который отправить проверочное письмо.",
    couldNotSendTheTestEmail: "Не удалось отправить проверочное письмо.",
    testEmailSentTo: "Проверочное письмо отправлено: {recipients} ({sentAt}).",
    couldNotSendTheAlertDigest: "Не удалось отправить сводку уведомлений.",
    alertDigestSentTo:
      "Сводка уведомлений отправлена: {recipients} ({sentAt}).",
    emailAlerts: "Почта и уведомления",
    connectAnOutgoingMailServerSo:
      "Подключите сервер исходящей почты, чтобы Hortiplanner каждый день или каждую неделю присылал вам список дел и отправлял ваш фитосанитарный контрольный список другим людям.",
    loadingEmailSettings: "Загружаем настройки почты…",
    emailDisabledTrue: "Email:Disabled=true",
    sendingEmailIsTurnedOffOn:
      "Отправка писем отключена на этом сервере в настройках окружения ({emailDisabledTrue}). Письма не уйдут, пока её снова не включат.",
    outgoingMailIsCurrentlyUsingThe:
      "Сейчас исходящая почта использует настройки окружения сервера. Если сохранить настройки ниже, будут использоваться данные SMTP вашего питомника.",
    outgoingMailSmtp: "Исходящая почта (SMTP)",
    smtpMailServer: "Почтовый сервер SMTP",
    smtpHost: "Адрес сервера SMTP",
    smtpExampleCom: "smtp.example.com",
    port: "Порт",
    security: "Защита",
    smtpSecurity: "Защита SMTP",
    starttlsPort587: "StartTLS (порт 587)",
    sslOnConnectPort465: "SSL при подключении (порт 465)",
    unencryptedLocalRelayOnly: "Без шифрования (только локальный сервер)",
    usernameOptional: "Имя пользователя (необязательно)",
    nurseryExampleCom: "nursery@example.com",
    password: "Пароль",
    enterThePasswordAgainOrClear:
      "Введите пароль ещё раз или удалите сохранённый.",
    leaveBlankToKeepIt: "Оставьте пустым, чтобы не менять.",
    enterSmtpPassword: "Введите пароль SMTP",
    passwordSaved: "Пароль сохранён.",
    noPasswordSavedYet: "Пароль ещё не сохранён.",
    clearSavedPassword: "Удалить сохранённый пароль",
    fromAddress: "Адрес отправителя",
    fromNameOptional: "Имя отправителя (необязательно)",
    yourNurseryName: "Название вашего питомника",
    saving: "Сохраняем…",
    saveEmailSettings: "Сохранить настройки почты",
    sendATestEmail: "Отправить проверочное письмо",
    sendAQuickTestMessageTo:
      "Отправьте короткое письмо, чтобы проверить настройки почтового сервера.",
    testRecipient: "Кому отправить",
    ownerExampleCom: "owner@example.com",
    sendingTest: "Отправляем письмо…",
    sendTestEmail: "Отправить проверочное письмо",
    sendingEmailIsTurnedOffOn2: "Отправка писем отключена на этом сервере.",
    scheduledAlertInspectionDigests:
      "Сводки уведомлений и осмотров по расписанию",
    scheduledAlertDigests: "Сводки уведомлений по расписанию",
    emailAutomaticAlertsAndInspectionSummaries:
      "Присылать на почту уведомления и сводки осмотров",
    howOften: "Как часто",
    digestFrequency: "Частота сводок",
    daily: "Каждый день",
    digestRecipients: "Получатели сводки",
    ownerExampleComColleagueExampleCom:
      "owner@example.com, colleague@example.com",
    add: "Добавить: {name}",
    lastDigestSent: "Последняя сводка отправлена {lastDigestSentAt}.",
    yourScheduledDigestSettingsHaveBeen: "Настройки сводок сохранены.",
    saveDigestSettings: "Сохранить настройки сводок",
    sendingDigest: "Отправляем сводку…",
    sendDigestNow: "Отправить сводку сейчас",
    recentEmailsSent: "Последние отправленные письма",
    noEmailsHaveBeenSentFrom: "Из Hortiplanner ещё не отправляли писем.",
    sent: "Отправлено",
    failed: "Не отправлено",
    to: "Кому: {recipients}",
    connectAMailServerForAlerts:
      "Подключите сервер исходящей почты, чтобы Hortiplanner каждый день или каждую неделю присылал вам список дел.",
  },
  externalSignIn: {
    enterAnHttpsAddressAClient:
      "Укажите адрес https, ID клиента и секрет клиента.",
    hortiplannerCouldntReachThatProviderCheck:
      "Hortiplanner не удалось связаться с этим провайдером. Проверьте адрес.",
    thatAddressAnsweredButAsA:
      "По этому адресу отвечает другой провайдер. Укажите точный адрес издателя (issuer).",
    giveAnOwnerAPasswordOr:
      "Сначала задайте пароль или ключ доступа хотя бы одному владельцу. Иначе никто с правами владельца не сможет войти.",
    staffLoginSettingsCouldntBeLoaded:
      "Не удалось загрузить настройки входа для сотрудников. Попробуйте ещё раз чуть позже.",
    savedThisAppliesStraightAway: "Сохранено. Уже действует.",
    thatDidntSavePleaseTryAgain: "Не сохранено. Попробуйте ещё раз.",
    everyoneWillNeedToConnectTheir:
      "Всем придётся заново подключить вход для сотрудников, а те, кто входит только так, могут потерять доступ. Продолжить?",
    staffLogin: "Вход для сотрудников",
    thisLetsStaffSignInWith:
      "Позволяет сотрудникам входить под одной учётной записью провайдера OpenID Connect, например Authentik. Ключи доступа, пароли и PIN-коды общих устройств Hortiplanner продолжат работать.",
    loadingStaffLoginSettings: "Загружаем настройки входа для сотрудников…",
    offerThisOnTheSignIn: "Показывать на странице входа",
    providerAddress: "Адрес провайдера",
    httpsAuthExampleComApplicationO:
      "https://auth.example.com/application/o/hortiplanner/",
    clientId: "ID клиента",
    clientSecret: "Секрет клиента",
    enterTheClientSecret: "Введите секрет клиента",
    nameOnTheButton: "Название на кнопке",
    groupThatGetsOwnerRightsOptional:
      "Группа с правами владельца (необязательно)",
    redirectAddress: "Адрес перенаправления",
    addThisToTheApplicationAt: "Добавьте его в приложение у вашего провайдера.",
    theseComeFromTheServersSettings:
      "Пока вы не сохраните свои значения, они берутся из настроек сервера.",
  },
  labelCanvasEditor: {
    lavenderHidcote: "Лаванда 'Hidcote'",
    lavandulaAngustifolia: "Lavandula angustifolia",
    fullSunLowWaterHardyH5: "Полное солнце · Мало воды · Зимостойкая (H5)",
    min100MmRem: "min(100%, {width}mm, {value}rem)",
    preview: "Просмотр",
    dragLinesOnThisOrUse:
      "Перетаскивайте строки на этикетке ({stockFormLabel}) или используйте список ниже, чтобы показывать, скрывать и переставлять их.",
    thisLayoutIsFixedByApha:
      "Этот макет задан правилами APHA, чтобы части A–E были чёткими и отдельными.",
    thisIsHowTheLabelWill: "Так этикетка будет выглядеть на рулоне.",
    previewMode: "Режим просмотра",
    arrangeTheFields: "Расставить поля",
    exactPrintPreview: "Точный вид печати",
    chooseASizeAndBlankEdges:
      "Чтобы увидеть этикетку, выберите размер и пустые края так, чтобы осталось не меньше 15 × 15 мм.",
    n0Mm: "0 mm",
    safeMm: "Свободно ({top} мм)",
    soilTip: "Кончик",
    safe: "Свободно",
    header: "Заголовок",
    logo: "[Логотип]",
    previewLinesInside: "Строки в просмотре: {labelTitle}",
    prices: "Цены",
    n9Cm350: "9 cm £3.50",
    flipTipSideLeftToRight:
      "Перенести кончик на другую сторону (слева направо)",
    flipTipSideRightToLeft:
      "Перенести кончик на другую сторону (справа налево)",
    itemsOnThisLabelTopTo: "Данные на этикетке, сверху вниз",
    hidden: "Скрыто",
    hide: "Скрыть: {fieldLabel}",
    show: "Показать: {fieldLabel}",
    moveUp: "Выше: {fieldLabel}",
    moveDown: "Ниже: {fieldLabel}",
    aSampleAsItWillPrint:
      "Образец в том виде, как он напечатается: {labelTitle}",
    tipSafeMm: "Кончик свободен ({right} мм)",
    sampleShownLargerThanActualSize:
      "Образец: {labelTitle}, {size} (показан крупнее, чем на самом деле).",
    shadedEdgeStaysBlankForThe:
      "Затенённый край остаётся пустым: он втыкается в субстрат.",
    drawingASample: "Готовим образец…",
  },
  labelRolls: {
    labelRollsCouldntBeLoadedJust:
      "Не удалось загрузить рулоны этикеток. Попробуйте ещё раз чуть позже.",
    theChangesToAreSaved: "Изменения сохранены: {name}.",
    isAddedChooseItOnThe:
      "Добавлено: {name}. Когда поставите этот рулон, выберите его на странице принтера «Настройка и проверка».",
    youAlreadyHaveARollWith:
      "Рулон с таким названием уже есть. Выберите другое.",
    pleaseCheckTheSizesWidthAnd:
      "Проверьте размеры. Ширина и высота могут быть от 15 до 300 мм, а пустые края должны оставлять для печати не меньше 15 × 15 мм.",
    removeWillThenHaveNoRoll:
      "Убрать {name}? Здесь больше не будет выбранного рулона: {holders}.",
    remove: "Убрать {name}?",
    isRemoved: "Рулон убран: {name}.",
    couldntBeRemovedPleaseTryAgain:
      "Не удалось убрать {name}. Попробуйте ещё раз.",
    darkness: "Насыщенность {darkness}",
    speedInchesASecond: "Скорость (дюймов в секунду): {speedIps}",
    mmCore: "Втулка {coreMm} мм",
    change: "Изменить: {name}",
    addARoll: "Добавить рулон",
    startFromARollWeAlready: "Начать с известного рулона",
    choosingOneFillsInTheForm:
      "Выберите рулон, и форма ниже заполнится сама. Перед добавлением можно всё изменить.",
    rollName: "Название рулона",
    labelShape: "Форма этикетки",
    widthAcrossTheRollMm: "Ширина поперёк рулона (мм)",
    heightAlongTheRollMm: "Высота вдоль рулона (мм)",
    edgesToLeaveBlankMm: "Пустые края (мм)",
    aStickInTagNeedsIts:
      "У втыкаемой этикетки кончик должен оставаться пустым, чтобы название и цена были над субстратом. У этикетки Bluepoint 98 × 25 мм это 25 мм.",
    left: "Слева",
    right: "Справа",
    top: "Сверху",
    bottom: "Снизу",
    howThePrinterFindsEachLabel: "Как принтер находит каждую этикетку",
    gap: "Зазор",
    gapOrMarkSizeMm: "Размер зазора или метки (мм)",
    printMethod: "Способ печати",
    moreAboutThisRollOptional: "Ещё о рулоне (необязательно)",
    darknessSpeedAndCoreSizeAre:
      "Насыщенность, скорость и размер втулки можно не указывать. Подобрать насыщенность поможет страница принтера «Настройка и проверка».",
    ribbonToUseOptional: "Подходящая лента (необязательно)",
    resin110Mm300M: "Смола, 110 мм × 300 м",
    darkness0To30Optional: "Насыщенность, от 0 до 30 (необязательно)",
    speedInInchesASecond1:
      "Скорость в дюймах в секунду, от 1 до 12 (необязательно)",
    n3Or4: "3 или 4",
    coreSizeInMmOptional: "Размер втулки в мм (необязательно)",
    n76Or45: "76 или 45",
    notesOptional: "Заметки (необязательно)",
    saveTheRoll: "Сохранить рулон",
    addTheRoll: "Добавить рулон",
    labelRolls: "Рулоны этикеток",
    labelRolls2: "рулоны этикеток",
    keepTheRollsYouBuyHere:
      "Записывайте сюда рулоны, которые покупаете, чтобы этикетки подходили по размеру. Когда поставите рулон, выберите его на странице этого принтера «Настройка и проверка».",
    goToPrinters: "Перейти к принтерам",
    loadingLabelRolls: "Загружаем рулоны этикеток…",
    yourLabelRolls: "Ваши рулоны этикеток",
    loadedIn: "Стоит в: {holders}",
    remove2: "Убрать {name}",
    youHaventAddedAnyRollsYet:
      "Рулонов пока нет. Выберите «Добавить рулон», чтобы начать с известного рулона или ввести свои размеры.",
  },
  mapSettings: {
    mapSettingsCouldntBeLoadedJust:
      "Не удалось загрузить настройки карты. Попробуйте ещё раз чуть позже.",
    replaceThePicturePlacesDrawnOn:
      "Заменить изображение? Нарисованные на нём места сохранят контуры. Если на новом питомник выглядит иначе, нарисуйте их заново.",
    thatPictureCouldntBeUsedUse:
      "Это изображение не подходит. Нужна фотография или план в формате JPEG, PNG или WebP.",
    thePictureHasBeenSavedAnd:
      "Изображение сохранено, и места теперь рисуются на нём.",
    thatChangeCouldntBeSavedJust:
      "Не удалось сохранить это изменение. Попробуйте ещё раз.",
    placesAreDrawnOnYourPicture: "Места рисуются на вашем изображении.",
    placesAreDrawnOnTheMap: "Места рисуются на карте.",
    removeThePicturePlacesDrawnOn:
      "Убрать изображение? Нарисованные на нём места сохранятся и появятся снова, если добавить изображение.",
    thePictureCouldntBeRemovedJust:
      "Не удалось убрать изображение. Попробуйте ещё раз.",
    thePictureHasBeenRemovedSo:
      "Изображение убрано, поэтому места рисуются на карте.",
    theSatelliteKeyHasBeenSaved:
      "Ключ для спутниковых снимков сохранён, и карта мест уже его использует.",
    theSatelliteKeyHasBeenRemoved:
      "Ключ для спутниковых снимков убран, поэтому карта мест показывает схему улиц.",
    thatDoesntLookLikeAnEsri: "Это не похоже на ключ Esri.",
    map: "Карта",
    thisSetsThePictureBehindThe:
      "Здесь выбирается фон карты в разделе «Места», на которой рисуются места питомника.",
    loadingMapSettings: "Загружаем настройки карты…",
    placesAreDrawnOnYourOwn: "Места рисуются на вашем собственном изображении.",
    theMapIsShowingSatellitePictures: "На карте спутниковые снимки Esri.",
    theMapIsShowingAStreet:
      "На карте схема улиц OpenStreetMap. Чтобы обводить теплицы, добавьте ключ для спутниковых снимков или своё изображение.",
    satellitePictures: "Спутниковые снимки",
    theMapUnderPlacesShowsSatellite:
      "С бесплатным ключом карта в разделе «Места» показывает спутниковые снимки Esri. Без него она показывает схему улиц.",
    gettingAKey: "Как получить ключ",
    signUpForAFreeArcgis:
      "Создайте бесплатную учётную запись ArcGIS Location Platform.",
    goToArcgis: "Перейти к ArcGIS",
    createAnApiKeyAndTick:
      "Создайте ключ API и отметьте права на базовые карты, а также геокодирование для поиска мест по адресу.",
    limitItToThisAddressSo:
      "Ограничьте его этим адресом, {origin}, чтобы его нельзя было использовать в другом месте.",
    pasteItHereTheFreeAllowance:
      "Вставьте его сюда. Бесплатного объёма питомнику хватает с большим запасом.",
    esriApiKey: "Ключ API Esri",
    saveKey: "Сохранить ключ",
    removeKey: "Убрать ключ",
    pasteAnEsriApiKeyAbove: "Сначала вставьте выше ключ API Esri.",
    yourOwnPicture: "Своё изображение",
    noKeyUploadAnAerialPhoto:
      "Нет ключа? Загрузите аэрофотоснимок, снимок с дрона или план питомника и рисуйте места на нём. Места на изображении и на карте хранятся отдельно, потому что они не совпадают.",
    theNurseryFromAboveAsPlaces: "Питомник сверху, как на нём рисуются места",
    drawPlacesOn: "На чём рисовать места",
    satelliteMap: "Спутниковая карта",
    streetMap: "Схема улиц",
    thisPicture: "Это изображение",
    replaceThePicture: "Заменить изображение",
    uploadAPicture: "Загрузить изображение",
    removeThePicture: "Убрать фото",
  },
  nurseryDetails: {
    theNurserysDetailsCouldntBeLoaded: "Не удалось загрузить данные питомника.",
    theNurserysDetailsHaveBeenSaved: "Данные питомника сохранены.",
    aPlantHealthRegistrationNumberIs:
      "Фитосанитарный регистрационный номер уже сохранён, поэтому он не удалён. Обновите страницу, чтобы его увидеть.",
    thoseDetailsCouldntBeSaved: "Не удалось сохранить эти данные.",
    theLogoMustBeAPng:
      "Логотип должен быть изображением PNG или JPEG меньше 2 МБ.",
    theNurserysLogoHasBeenUpdated: "Логотип питомника обновлён.",
    theLogoCouldntBeRemovedPlease:
      "Не удалось убрать логотип. Попробуйте ещё раз.",
    theNurserysLogoHasBeenRemoved: "Логотип питомника убран.",
    nurseryDetails: "Данные питомника",
    theseAreShownOnInvoicesLabels:
      "Эти данные печатаются на счетах, этикетках и паспортах растений.",
    loadingTheNurserysDetails: "Загружаем данные питомника…",
    theNursery: "Питомник",
    name: "Название",
    soleTradersShouldIncludeTheirOwn:
      "Индивидуальным предпринимателям нужно указать кроме торгового названия и своё имя. Компаниям нужно указать зарегистрированное название.",
    address: "Адрес",
    phone: "Телефон",
    email: "Эл. почта",
    website: "Сайт",
    plantHealthRegistrationNumber: "Фитосанитарный регистрационный номер",
    vatNumber: "номер НДС",
    registeredForVatSoInvoicesCharge:
      "Питомник платит НДС, поэтому он включается в счета",
    daysCustomersHaveToPay: "Сколько дней у покупателей на оплату",
    howCustomersShouldPayYouOptional:
      "Как покупателям платить вам (необязательно)",
    accountNameSortCodeAndAccount:
      "Владелец счёта, код банка и номер счёта или другой удобный вам способ оплаты",
    printedOnEveryInvoiceYouIssue:
      "Печатается на каждом счёте, который вы выставите с этого момента.",
    countSpendingOnItemsThatArent:
      "Учитывать расходы на то, что не для питомника",
    doYouSellPlantsToBusinesses:
      "Вы продаёте растения компаниям или через интернет, по телефону или по почте?",
    yesToBusinessesByPostCourier:
      "Да, или мы перевозим растения дальше 10 миль (16 км) на другой свой участок",
    noOnlyInPersonToHome: "Нет, только лично садоводам-любителям",
    areYouAuthorisedByAphaTo:
      "Есть ли у вас разрешение APHA на выдачу британских паспортов растений?",
    inEnglandAndWalesThisIs:
      "В Англии и Уэльсе это два отдельных шага в APHA: сначала регистрация как профессионального оператора, затем заявка на разрешение выдавать паспорта растений. Регистрация через интернет в eDomero бесплатна (бумажная форма AppAUTH стоит £20.66). Ежегодная проверка стоит £61.58 за каждые 15 минут (не меньше £123.16).",
    yesAphaHasAuthorisedUsTo:
      "Да, у нас есть разрешение APHA на выдачу британских паспортов растений",
    notYet: "Ещё нет",
    imNotSure: "Точно не знаю",
    hortiplannerWontIssueUkPlantPassports:
      "Hortiplanner не будет выдавать британские паспорта растений, пока вы не подтвердите выше разрешение APHA.",
    registerAsAnOperatorGovUk: "Регистрация оператора (GOV.UK, на английском)",
    issuingPassportsGuideGovUk:
      "Руководство по выдаче паспортов (GOV.UK, на английском)",
    plantHealthAuthorisationRenewsOn: "Дата продления разрешения",
    noRenewalDate: "Нет даты продления",
    hortiplannerRemindsYouSixWeeksBefore:
      "Hortiplanner напомнит за шесть недель, чтобы успеть записаться на проверку.",
    removeThePlantHealthRegistrationNumber:
      "Убрать фитосанитарный регистрационный номер ({savedRegistrationNumber})? Без него нельзя выдавать паспорта растений.",
    removeItAndSave: "Убрать и сохранить",
    keep: "Оставить {savedRegistrationNumber}",
    saveDetails: "Сохранить данные",
    logo: "Логотип",
    theNurserysLogo: "Логотип питомника",
    aOneColourLogoPrintsBest:
      "На термопринтере лучше всего печатается одноцветный логотип.",
    changeTheLogo: "Сменить логотип",
    addALogo: "Добавить логотип",
    removeTheLogo: "Убрать логотип",
    shownOnInvoicesAndLabels: "Они указываются в счетах и на этикетках.",
    anOrderTakenOnlineCounts:
      "Заказ через интернет, по телефону или по почте тоже считается, даже если вы доставляете его сами.",
  },
  printerAdjust: {
    thisPrintersSettingsCouldntBeLoaded:
      "Не удалось загрузить настройки этого принтера. Попробуйте ещё раз чуть позже.",
    thePrinterCouldntDoThatPlease:
      "Принтер не смог это сделать. Проверьте его и попробуйте ещё раз.",
    isLoadedAndThePrinterNow:
      "Выбран рулон {name}, и принтер уже использует его настройки. Когда рулон будет установлен, откалибруйте датчики.",
    noRollIsChosenNowSo:
      "Рулон сейчас не выбран, поэтому пробная печать использует размеры из раздела «Этикетки».",
    theRollCouldntBeChangedPlease:
      "Не удалось сменить рулон. Попробуйте ещё раз.",
    thePrinterIsFeedingAFew:
      "Принтер протягивает несколько этикеток, чтобы найти начало каждой. Когда он остановится, напечатайте линейку выравнивания.",
    theSensorsCouldntBeCalibratedPlease:
      "Не удалось откалибровать датчики. Проверьте принтер и попробуйте ещё раз.",
    thatDidntPrintPleaseCheckThe:
      "Напечатать не удалось. Проверьте принтер и попробуйте ещё раз.",
    printTheRulerAgainToCheck: "{x} Напечатайте линейку ещё раз для проверки.",
    thePrintPositionCouldntBeSaved:
      "Не удалось сохранить положение печати. Попробуйте ещё раз.",
    thePositionIsSavedPrintThe:
      "Положение сохранено. {x} Напечатайте линейку ещё раз для проверки.",
    pleaseCheckThoseNumbersPrintingCan:
      "Проверьте эти числа. Печать можно сдвинуть до 25 мм влево или вправо и до {mostDown} мм вверх или вниз.",
    theSpeedIsSaved: "Скорость сохранена",
    thePrintersOwn: "как в самом принтере",
    theDarknessIsNow: "Насыщенность теперь: {level}",
    andItsKeptFor: "{what}. Эта настройка запомнена для рулона {name}.",
    pleaseCheckThoseNumbersDarknessCan:
      "Проверьте эти числа. Насыщенность может быть от 0 до {darkest}, скорость от 1 до 12 дюймов в секунду.",
    thePrinterSettingsAreSavedCalibrate:
      "Настройки принтера сохранены. Если вы изменили способ поиска этикеток, откалибруйте датчики заново.",
    pleaseCheckTheGapItCan: "Проверьте зазор. Он может быть от 0 до 25 мм.",
    removeItsLabelsWillOpenAs:
      "Убрать {name}? Этикетки этого принтера будут открываться в PDF, пока их не возьмёт другой.",
    thePrinterCouldntBeRemovedPlease:
      "Не удалось убрать принтер. Попробуйте ещё раз.",
    adjustAndTest: "Настройка и проверка: {name}",
    adjustAndTest2: "Настройка и проверка",
    adjustingAndTestingAPrinter: "настройка и проверка принтера",
    loadingPrinterSettings: "Загружаем настройки принтера…",
    workThroughTheseInOrderWhen:
      "Пройдите эти шаги по порядку, если принтер новый или вы сменили рулон. Потом пользуйтесь только тем, что нужно.",
    isItReady: "Готов ли он?",
    hortiplannerAsksThePrinterHowIt:
      "Hortiplanner спрашивает у принтера его состояние, не тратя этикетку.",
    checking: "Проверка…",
    checkThePrinter: "Проверить принтер",
    resumePrinting: "Продолжить печать",
    itsAPrintingDotsAnInch:
      "Это {model}, {dotsPerInch} точек на дюйм, прошивка {firmware}.",
    itsAPrintingDotsAnInch2: "Это {model}, {dotsPerInch} точек на дюйм.",
    itsAWithFirmware: "Это {model}, прошивка {firmware}.",
    itsA: "Это {model}.",
    itAnsweredFromInMs: "Ответ пришёл с {resolvedAddress} за {latencyMs} мс.",
    roll: "Рулон",
    rollLoadedInThisPrinter: "Рулон в этом принтере",
    noRollChosen: "Рулон не выбран",
    addTheRollsYouBuyFirst:
      "Сначала добавьте рулоны, которые покупаете, чтобы пробная печать подходила по размеру.",
    goToLabelRolls: "Перейти к рулонам этикеток",
    useThisRibbon: "{loadedStock}. Нужна такая лента: {ribbonNote}.",
    calibrateAfterFittingARollSo:
      "Калибруйте после установки рулона, чтобы принтер нашёл начало каждой этикетки. Он протянет от 2 до 4 этикеток.",
    sending: "Отправка…",
    calibrateSensors: "Откалибровать датчики",
    lineItUp: "Выровнять",
    printTheRulerThenCheckThat:
      "Напечатайте линейку и проверьте, что все четыре внешние линии попали на этикетку, а затенённый прямоугольник приходится на кончик.",
    printTheRulerThenCheckThat2:
      "Напечатайте линейку и проверьте, что все четыре внешние линии попали на этикетку.",
    ifNotMoveThePrintingAnd:
      "Если нет, сдвиньте печать и напечатайте её ещё раз.",
    theAlignmentRulerIsOnIts: "Линейка выравнивания отправлена на принтер.",
    printAlignmentRuler: "Напечатать линейку выравнивания",
    moveThePrinting: "Сдвинуть печать",
    left05Mm: "Влево 0.5 мм",
    right05Mm: "Вправо 0.5 мм",
    up05Mm: "Вверх 0.5 мм",
    down05Mm: "Вниз 0.5 мм",
    undoAllMoves: "Отменить все сдвиги",
    orTypeTheExactPosition: "Или введите точное положение",
    rightMm: "Вправо (мм)",
    downMm: "Вниз (мм)",
    turnTheLabel: "Повернуть этикетку",
    notTurned: "Без поворота",
    n90Clockwise: "90° по часовой стрелке",
    upsideDown: "Вверх ногами",
    n270Clockwise: "270° по часовой стрелке",
    useAMinusNumberToMove:
      "Чтобы сдвинуть влево или вверх, введите отрицательное число.",
    saveThePosition: "Сохранить положение",
    darknessAndSpeed: "Насыщенность и скорость",
    thisPrinterIsUsingItsOwn:
      "Этот принтер использует собственную насыщенность.",
    theDarknessIsOnAScale:
      "Насыщенность {darkness} по шкале от 0 до {darkest}.",
    saveDarknessAndSpeedForThis:
      "Сохранять насыщенность и скорость для этого рулона",
    eachTimeYouLoadTheDarkness:
      "Каждый раз, когда вы выбираете {name}, возвращаются сохранённые здесь насыщенность и скорость.",
    thisChangesThePrinterForNow:
      "Это меняет принтер только сейчас. Если снова выбрать {name}, вернутся насыщенность и скорость рулона.",
    changeTheDarkness: "Изменить насыщенность",
    lighter: "Светлее",
    darker: "Темнее",
    notSureWhichIsBestA:
      "Не знаете, какая лучше? Проверка насыщенности печатает 5 этикеток, каждая чуть темнее предыдущей и со своим номером.",
    fiveLabelsAreOnTheirWay:
      "Пять этикеток уже печатаются. Потрите каждую мокрым пальцем и сохраните номер самой чёткой, которая не размазывается.",
    printDarknessSweep: "Напечатать проверку насыщенности",
    saveTheBestDarkness: "Сохранить лучшую насыщенность",
    save: "Сохранить {level}",
    speedInInchesASecond1: "Скорость в дюймах в секунду, от 1 до 12",
    thePrintersOwn2: "Как в самом принтере",
    saveTheSpeed: "Сохранить скорость",
    printASample: "Напечатать образец",
    samplesAreDrawnToFitThe:
      "Образцы сделаны под рулон {name}. Самый подходящий вид уже выбран.",
    samplesAreTheSizeSavedUnder:
      "Образцы имеют размер из раздела «Этикетки», потому что рулон не выбран.",
    kindOfLabel: "Вид этикетки",
    theSampleIsOnItsWay: "Образец отправлен на принтер.",
    printSample: "Напечатать образец",
    morePrinterControls: "Другие функции принтера",
    printMethod: "Способ печати",
    leaveThePrintersOwnSetting: "Оставить настройку принтера",
    howItFindsEachLabel: "Как он находит каждую этикетку",
    savePrinterSettings: "Сохранить настройки принтера",
    theLabelsWaitingInThePrinter: "Этикетки, ожидавшие в принтере, удалены.",
    clearThePrintQueue: "Очистить очередь печати",
    thePrinterWillKeepTheseSettings:
      "Принтер сохранит эти настройки и после выключения.",
    saveSettingsToThePrintersMemory: "Сохранить настройки в памяти принтера",
    thePrinterIsPrintingAList: "Принтер печатает список своих настроек.",
    printPrinterConfiguration: "Напечатать конфигурацию принтера",
    removeThisPrinter: "Убрать этот принтер",
    thisPrinterIsntHereAnyMore:
      "Этого принтера здесь больше нет. Возможно, его убрали с другого устройства.",
    goToPrinters: "Перейти к принтерам",
  },
  printerWizard: {
    printerModel: "Модель принтера",
    networkAndTest: "Сеть и проверка",
    rollAndLabels: "Рулон и этикетки",
    zebraZt230: "Zebra ZT230",
    enterThePrintersIpAddressOr:
      "Сначала введите IP-адрес или сетевое имя принтера.",
    hortiplannerReachedThePrinterAt:
      "Hortiplanner связался с принтером по адресу {resolvedAddress}.",
    itsA: "Это {model}.",
    checkTheAddressForExample192:
      "Проверьте адрес (например, 192.168.110.50, без http://) и порт (обычно 9100).",
    couldNotReachTheServerTo:
      "Не удалось связаться с сервером, чтобы проверить принтер. Проверьте подключение и попробуйте ещё раз.",
    giveThisPrinterAClearName: "Сначала дайте принтеру понятное название.",
    enterThePrintersIpAddressOr2:
      "Введите IP-адрес или сетевое имя принтера (без http://).",
    saved: "Сохранено: {name}.",
    theresAlreadyAPrinterWithThat: "Принтер с таким названием уже есть.",
    pleaseCheckThePrinterAddressPort:
      "Проверьте адрес, порт и числа калибровки принтера.",
    edit: "Изменить: {name}",
    setUpALabelPrinter: "Настроить принтер этикеток",
    chooseAPrinterModelPreset: "Выбрать модель принтера",
    printerName: "Название принтера",
    pottingBenchZebraZt230: "Zebra ZT230 у стола пересадки",
    printerLanguage: "Язык принтера",
    printHeadResolution: "Разрешение печатающей головки",
    n203DotsAnInch: "203 точки на дюйм",
    n300DotsAnInch: "300 точек на дюйм",
    n600DotsAnInch: "600 точек на дюйм",
    printMethod: "Способ печати",
    maxPrintableWidthMm: "Наибольшая ширина печати (мм)",
    choosingAPresetAboveFillsIn:
      "Если выбрать модель выше, язык принтера, точки на дюйм и наибольшая ширина заполнятся сами. Для другой модели посмотрите паспорт принтера.",
    reserveAFixedIpAddressFor:
      "Закрепите за принтером постоянный IP-адрес в роутере, чтобы он не менялся. Большинство принтеров печатают свой IP-адрес, если удерживать кнопку подачи или отмены.",
    ipAddressOrNetworkName: "IP-адрес или сетевое имя",
    port: "Порт",
    checking: "Проверка…",
    checkThePrinterNoLabel: "Проверить принтер (без этикетки)",
    useDotsAnInch: "Поставить {detectedDpi} точек на дюйм",
    leaveTheGapAt2Mm:
      "Для большинства рулонов подходит зазор 2 мм. Оставьте поле пустым, чтобы действовала настройка принтера.",
    rollCurrentlyLoadedInThisPrinter: "Рулон, который сейчас стоит в принтере",
    noRollChosen: "Рулон не выбран",
    thePrinterTakesOnTheRolls:
      "Принтер берёт настройки рулона, например насыщенность и скорость. Другой рулон можно выбрать позже на странице «Настройка и проверка».",
    whichLabelsPrintHere: "Какие этикетки печатаются здесь",
    darkness0To15LeaveBlank: "Насыщенность (от 0 до 15, пусто: как в принтере)",
    darkness0To30LeaveBlank: "Насыщенность (от 0 до 30, пусто: как в принтере)",
    n20ForResin: "20 для смолы",
    n3Or4ForResin: "3 или 4 для смолы",
    darknessAndSpeedAreOptionalSo:
      "Насыщенность и скорость можно не указывать, а подобрать позже на странице принтера «Настройка и проверка».",
    onTheFirstDay: "В первый день",
    reserveThePrintersAddressOnYour:
      "Закрепите адрес принтера в роутере, чтобы он не менялся.",
    loadAFullResinRibbonInk:
      "Поставьте полностью смоляную ленту краской наружу, чтобы этикетки держались на улице.",
    onceItsSavedHereOpenAdjust:
      "Когда принтер сохранён, откройте «Настройка и проверка». Выберите рулон, откалибруйте датчики и напечатайте линейку выравнивания.",
    printASampleAndRubIt:
      "Напечатайте образец и потрите его мокрым пальцем. Если краска размазывается, напечатайте проверку насыщенности. Для смолы на Zebra ZT230 обычно лучше всего от 18 до 22.",
    saveChanges: "Сохранить изменения",
    savePrinter: "Сохранить принтер",
  },
  printers: {
    printersCouldntBeLoadedJustNow:
      "Не удалось загрузить принтеры. Попробуйте ещё раз чуть позже.",
    savedTheseNowPrintOn:
      "Сохранено. Эти этикетки теперь печатаются на {name}.",
    savedTheseNoLongerPrintOn:
      "Сохранено. Эти этикетки больше не печатаются на {name}.",
    thatChangeCouldntBeSavedPlease:
      "Не удалось сохранить это изменение. Попробуйте ещё раз.",
    printers: "Принтеры",
    labelsCanGoStraightToA:
      "Этикетки могут сразу уходить на принтер этикеток в вашей сети. Любую этикетку по-прежнему можно открыть в PDF и напечатать оттуда.",
    setUpAPrinter: "Настроить принтер",
    goToLabels: "Перейти к этикеткам",
    loadingPrinters: "Загружаем принтеры…",
    yourPrinters: "Ваши принтеры",
    port: "{address}, порт {port}",
    loadedWith: "Стоит рулон: {name}",
    noRollIsChosenForThis: "Для этого принтера рулон ещё не выбран.",
    adjustAndTest: "Настройка и проверка: {name}",
    adjustAndTest2: "Настройка и проверка",
    edit: "Изменить: {name}",
    nextChooseAdjustAndTestTo:
      "{message} Теперь выберите «Настройка и проверка», чтобы проверить принтер и выровнять этикетки.",
    whichPrinterPrintsEachLabel: "Какой принтер печатает каждую этикетку",
    tickMoreThanOnePrinterTo:
      "Отметьте несколько принтеров, чтобы каждый раз выбирать нужный. Этикетка без отметок открывается в PDF.",
    label: "Этикетка",
    opensAsAPdf: "Открывается в PDF",
    printOn: "Печатать на {name}: {item}",
    youHaventSetUpALabel:
      "Принтер этикеток ещё не настроен, поэтому все этикетки открываются в PDF. Выберите «Настроить принтер», это займёт три шага.",
  },
  privacy: {
    yourDataAndPrivacy: "Ваши данные и приватность",
    whatHortiplannerKeepsAboutPeopleWho:
      "Что Hortiplanner хранит о людях, которые работают в питомнике, зачем, кто это видит и сколько это хранится.",
    whatHortiplannerKeepsAboutYou: "Что Hortiplanner хранит о вас",
    hortiplannerKeepsYourNameTheWay:
      "Hortiplanner хранит ваше имя, способ входа (например, хеш пароля, ключ доступа, хеш PIN-кода для общих устройств или связь со входом для сотрудников), а также фото или мелодию входа, если их добавили.",
    whenYouRecordDailyNurseryWork:
      "Когда вы записываете ежедневные работы, Hortiplanner сохраняет, кто и когда записал каждую работу, перемещение, подсчёт, обработку, осмотр растений или паспорт.",
    ifYouUseAskHortiplannerWhile:
      "Если вы пользуетесь «Спросить Hortiplanner» под своим именем, разговоры сохраняются только для вас, чтобы к ним можно было вернуться. Сервер также записывает, сколько стоил каждый вопрос и когда он был задан.",
    whyItIsKeptAndWho: "Зачем это хранится и кто это видит",
    nurseryRecordsAreKeptSoThe:
      "Записи питомника хранятся, чтобы команда знала, что происходило с каждой культурой, а питомник мог проследить свои растения и соблюдать фитосанитарные правила.",
    colleaguesSignedInOnRecognisedDevices:
      "Коллеги, вошедшие на знакомых и общих устройствах, видят ваше имя и фото рядом с вашей работой. Только владелец может управлять учётными записями сотрудников, видеть показатели и общие расходы на «Спросить Hortiplanner».",
    nobodyElseInHortiplannerCanRead:
      "Никто другой в Hortiplanner не может читать ваши сохранённые разговоры, даже владелец. Обращаясь к внешнему ИИ-провайдеру, Hortiplanner сам не добавляет имена сотрудников, но то, что человек напишет в вопросе или заметке, может быть отправлено.",
    howLongItIsKept: "Сколько это хранится",
    savedAskHortiplannerConversationsAreRemoved:
      "Сохранённые разговоры удаляются сами через год после последнего сообщения. Любой из них или все сразу можно удалить раньше в «Спросить Hortiplanner».",
    outgoingEmailDeliveryLogsAreRemoved:
      "Журналы отправки писем удаляются сами через 90 дней.",
    nurseryWorkRecordsAndPlantHealth:
      "Записи работ и прослеживаемости здоровья растений остаются в постоянной истории питомника, а в резервных копиях базы данных могут быть более ранние версии, пока питомник хранит эти копии.",
    whenYouLeaveOrWantDetails: "Если вы уходите или хотите убрать данные",
    whenTheOwnerMarksYouAs:
      "Когда владелец отмечает, что вы больше не работаете, ваш пароль, PIN-код для общих устройств, ключи доступа, связь со входом для сотрудников, фото, мелодия входа и токены API сразу удаляются, а открытые сеансы завершаются в течение минуты.",
    afterYouHaveLeftTheOwner:
      "После этого владелец может убрать и ваши личные данные в разделе «Сотрудники». Тогда удаляются ваши сохранённые разговоры, а имя заменяется нейтральной подписью, если только закон не требует сохранить его в записях о здоровье растений, обработках, отгрузках или британских паспортах растений.",
    ifYouHaveAQuestionAbout:
      "Если у вас есть вопрос о ваших данных или вы хотите что-то исправить или убрать, обратитесь к владельцу питомника.",
  },
  sensors: {
    sensorsCouldntBeLoadedJustNow:
      "Не удалось загрузить датчики. Попробуйте ещё раз чуть позже.",
    aPlaceNoLongerUsed: "Место, которое больше не используется",
    anotherSensorAlreadyHasThatName: "Датчик с таким названием уже есть.",
    giveTheSensorANameAnd: "Назовите датчик и выберите его место.",
    giveANewKeyTheOld:
      "Выдать новый ключ для {name}? Старый сразу перестанет работать.",
    aNewKeyCouldntBeCreated:
      "Не удалось создать новый ключ. Попробуйте ещё раз.",
    stopUsingItsKeyStopsWorking:
      "Больше не использовать {name}? Ключ перестанет работать, а показания сохранятся.",
    thatSensorCouldntBeStoppedJust:
      "Не удалось отключить этот датчик. Попробуйте ещё раз.",
    temperature185Humidity72: '{"temperature": 18.5, "humidity": 72}',
    sensors: "Датчики",
    temperatureAndHumiditySensorsSendReadings:
      "Датчики температуры и влажности отправляют показания в Hortiplanner, а «Климат» в разделе «Места» строит по ним графики для каждого места. Отправлять их может Home Assistant или любая небольшая плата, умеющая делать веб-запрос.",
    loadingSensors: "Загружаем датчики…",
    theKeyFor: "Ключ для {name}",
    copyItNowItWontBe:
      "Скопируйте его сейчас, больше он не появится. Любой, у кого он есть, может отправлять показания этого датчика, поэтому храните его как пароль.",
    copyTheKey: "Скопировать ключ",
    forHomeAssistant: "Для Home Assistant",
    putThisInConfigurationYamlChange:
      "Вставьте это в configuration.yaml, замените два названия датчиков своими и перезапустите Home Assistant. Показания будут приходить каждые пять минут.",
    copyThis: "Скопировать это",
    anythingElseSendsAPostTo:
      'Любое другое устройство отправляет POST на /api/sensor-readings с заголовком "Authorization: Bearer" и ключом и с таким содержимым: {example}.',
    itCanSendUpToOne: "Можно отправлять не больше одного показания в минуту.",
    changeTheSensor: "Изменить датчик",
    addASensor: "Добавить датчик",
    name: "Название",
    greenhouse1Sensor: "Датчик в теплице 1",
    place: "Место",
    choose: "Выбрать…",
    addThisSensor: "Добавить этот датчик",
    lastHeard: "Последний сигнал {age}",
    notHeardFromYet: "Сигналов ещё не было",
    giveItANewKey: "Выдать новый ключ",
    stopUsing: "Больше не использовать",
    thereAreNoSensorsYet: "Датчиков пока нет.",
  },
  signInLevel: {
    signInSettingsCouldntBeLoaded:
      "Не удалось загрузить настройки входа. Попробуйте ещё раз чуть позже.",
    noSigningIn: "Без входа",
    devicesGoStraightInWorkIs:
      "Устройства сразу открывают Hortiplanner. Работа записывается на команду питомника, поэтому не видно, кто что сделал.",
    tapYourName: "Нажать на своё имя",
    everyoneTapsTheirNameWithNothing:
      "Каждый нажимает на своё имя и ничего не вводит, в том числе на общем устройстве. У работы видно, кто её сделал.",
    eachPersonsOwnWay: "Каждый по-своему",
    eachPersonSignsInTheWay:
      "Каждый входит так, как вы задали для него в разделе «Сотрудники». Общее устройство спрашивает PIN-код.",
    strict: "Строго",
    everyoneNeedsAPasswordPasskeyOr:
      "Каждому нужен пароль, ключ доступа или вход для сотрудников, а на общем устройстве PIN-код.",
    thatSignInSettingCouldntBe:
      "Не удалось сохранить эту настройку входа. Попробуйте ещё раз.",
    letAnyDeviceOnTheNurserys:
      "Пускать любое устройство в сети питомника сразу, без входа? Делайте так, только если Hortiplanner недоступен снаружи.",
    letStaffSignInByTapping:
      "Разрешить сотрудникам входить, просто нажав на своё имя? Делайте так, только если Hortiplanner недоступен снаружи.",
    howMuchSigningIn: "Насколько строгий вход",
    loadingSignInSettings: "Загружаем настройки входа…",
    yourOwnAccountAlwaysNeedsYour:
      "Для вашей учётной записи всегда нужен пароль или ключ доступа, чтобы настройки питомника оставались только в ваших руках.",
  },
  signingIn: {
    signingIn: "Вход в систему",
    thisIsHowStaffGetInto:
      "Так сотрудники входят в Hortiplanner. Пароль, PIN-код и приглашение каждого находятся в разделе «Сотрудники».",
  },
  stations: {
    sharedDevicesCouldntBeLoadedJust:
      "Не удалось загрузить общие устройства. Попробуйте ещё раз чуть позже.",
    makeThisASharedDeviceYoull:
      "Сделать это устройство общим? Вы выйдете на нём из своей учётной записи.",
    giveAtLeastOnePersonA:
      "Сначала задайте хотя бы одному сотруднику PIN-код для общих устройств в разделе «Сотрудники», иначе здесь никто не сможет войти.",
    pleaseGiveThisDeviceAName: "Назовите это устройство.",
    stopBeingASharedDevice:
      "Больше не использовать {name} как общее устройство?",
    thatSharedDeviceCouldntBeRemoved:
      "Не удалось убрать это общее устройство. Попробуйте ещё раз.",
    sharedDevices: "Общие устройства",
    aSharedDeviceIsAPhone:
      "Общее устройство: телефон, планшет или компьютер, который остаётся в питомнике. Сотрудники нажимают на своё имя и вводят PIN-код.",
    loadingSharedDevices: "Загружаем общие устройства…",
    setUpThisDevice: "Настроить это устройство",
    nameForThisDevice: "Название этого устройства",
    makeThisASharedDevice: "Сделать устройство общим",
  },
  vatRatesCard: {
    theVatRatesCouldntBeFetched:
      "Не удалось получить ставки НДС. Попробуйте ещё раз через минуту.",
    changeTheStandardRateFromTo:
      "Изменить стандартную ставку с {from}% на {to}%, а сниженную с {from2}% на {to2}%? Они начнут действовать сегодня, а уже записанное не изменится.",
    changeTheStandardRateFromTo2:
      "Изменить стандартную ставку с {from}% на {to}%? Она начнёт действовать сегодня, а уже записанное не изменится.",
    changeTheReducedRateFromTo:
      "Изменить сниженную ставку с {from}% на {to}%? Она начнёт действовать сегодня, а уже записанное не изменится.",
    pleasePutTheRateInAs:
      "Укажите ставку в процентах от 0 до 100, например 20 или 17.5.",
    theReducedRateCantBeHigher:
      "Сниженная ставка не может быть выше стандартной.",
    thoseAreAlreadyTheRatesIn:
      "Эти ставки уже действуют, поэтому ничего не изменилось.",
    theVatRatesCouldntBeSaved:
      "Не удалось сохранить ставки НДС. Проверьте их и попробуйте ещё раз.",
    theNewVatRatesAreUsed: "Новые ставки НДС действуют с сегодняшнего дня.",
    theStandardRateIsFromToday: "Стандартная ставка с сегодняшнего дня {to}%.",
    theReducedRateIsFromToday: "Сниженная ставка с сегодняшнего дня {to}%.",
    vatRates: "Ставки НДС",
    theseAreUsedToWorkOut: "По ним рассчитывается НДС в счетах.",
    theNurseryIsntRegisteredForVat:
      "Питомник не платит НДС, поэтому в счетах его нет. Эти ставки хранятся на будущее.",
    standardRate: "Стандартная ставка (%)",
    reducedRate: "Сниженная ставка (%)",
    theZeroRateIsAlways0:
      "Нулевая ставка всегда 0%, поэтому настраивать тут нечего.",
    changeTheRates: {
      one: "Изменить ставку",
      few: "Изменить ставки",
      many: "Изменить ставки",
      other: "Изменить ставки",
    },
    keepTheRatesAsTheyAre: {
      one: "Оставить {from}%",
      few: "Оставить ставки как есть",
      many: "Оставить ставки как есть",
      other: "Оставить ставки как есть",
    },
    saveTheVatRates: "Сохранить ставки НДС",
    aNewRateIsUsedFrom:
      "Новая ставка действует с сегодняшнего дня. В уже выставленных счетах остаётся та ставка, по которой они рассчитаны.",
    earlierRates: "Прежние ставки",
  },
  jobs: {
    everyWeeks: {
      one: "Каждую {count} неделю",
      few: "Каждые {count} недели",
      many: "Каждые {count} недель",
      other: "Каждые {count} недель",
    },
    everyDays: {
      one: "Каждый {count} день",
      few: "Каждые {count} дня",
      many: "Каждые {count} дней",
      other: "Каждые {count} дней",
    },
    aphaRegistrationCheck30April: "Проверка регистрации в APHA (30 апреля)",
    checkYourRegistrationDetailsWithApha:
      "Проверить регистрационные данные в APHA",
    confirmYourRegistrationDetailsPlantTypes:
      "Каждый год до 30 апреля подтверждайте в APHA регистрационные данные, виды растений и участки.",
    staffPlantHealthTraining1March:
      "Обучение сотрудников здоровью растений (1 марта)",
    reviewStaffPlantHealthTraining:
      "Обновить обучение сотрудников здоровью растений",
    makeSureEveryoneHandlingPlantsKnows:
      "Убедитесь, что все, кто работает с растениями, умеют распознавать вредителей и болезни и знают, что делать при подозрении на проблему, о которой нужно сообщать (опасный вредитель или болезнь, о которых обязательно сообщают в APHA).",
    pestAndDiseasePlan1March: "План по вредителям и болезням (1 марта)",
    reviewSuspectedPestAndDiseasePlan:
      "Проверить план на случай вредителей и болезней",
    reviewWhoContactsApha03001000:
      "Проверьте, кто связывается с APHA (0300 1000 313) и как изолируют растения при подозрении на вредителя или болезнь, о которых обязательно сообщают в APHA.",
    jobsCouldntBeLoadedJustNow:
      "Не удалось загрузить задачи. Попробуйте ещё раз чуть позже.",
    saved: "Сохранено: {title}.",
    pleaseGiveTheJobAName:
      "Назовите задачу и укажите, как часто она повторяется: от раза в день до раза в год.",
    stopItWontComeUpAgain:
      "Прекратить «{title}»? Задача больше не появится, но сделанное останется в записях.",
    thatJobCouldntBeStoppedJust:
      "Не удалось прекратить эту задачу. Попробуйте ещё раз.",
    everyYearOn: "Каждый год {date}",
    everyWeek: "Каждую неделю",
    everyDay: "Каждый день",
    job: "Задача",
    ownerOnly: "{title} (только владелец)",
    howOften: "Как часто",
    where: "Где",
    anywhere: "Везде",
    nextDue: "Следующий срок",
    due: "{nextDue} (пора)",
    lastDone: "В последний раз",
    notYet: "Ещё нет",
    change: "Изменить: {title}",
    jobs: "Задачи",
    repeatingJobs: "повторяющиеся задачи",
    jobsThatComeRoundAgainSuch:
      "Задачи, которые повторяются, например полив, подкормка или опрыскивание. Они появляются в разделе «Запись работ», когда подходит срок, и обычные задачи может отметить любой. Задачи «Только для владельца» сотрудники не видят, и отметить их могут только владельцы. Следующая дата потом сдвигается сама.",
    addAJob: "Добавить задачу",
    loadingJobs: "Загружаем задачи…",
    placesCouldntBeLoadedJustNow:
      "Не удалось загрузить места, поэтому выбрать место для задачи пока нельзя.",
    changeTheJob: "Изменить задачу",
    quickYearlyRemindersForTheOwner:
      "Быстрые ежегодные напоминания для владельца:",
    what: "Что",
    waterHouse1: "Полить теплицу 1",
    everyFewDaysOrWeeks: "Раз в несколько дней или недель",
    everyYearOnADate: "Каждый год в определённый день",
    day: "День",
    month: "Месяц",
    n29FebruaryMovesTo28February:
      "В невисокосные годы 29 февраля заменяется на 28 февраля.",
    every: "Каждые",
    daysOrWeeks: "Дни или недели",
    days: "дн.",
    weeks: "нед.",
    onlyForTheOwner: "Только для владельца",
    staffWontSeeThisJobOn:
      "Сотрудники не увидят эту задачу ни в разделе «Запись работ», ни в уведомлениях, и отметить её сможет только владелец.",
    whereOptional: "Где (необязательно)",
    pickAValidDayAndMonth:
      "Выберите правильный день и месяц для этой ежегодной задачи.",
    enterHowOftenThisJobComes:
      "Укажите, как часто повторяется задача, от 1 до 365 дней.",
    addThisJob: "Добавить эту задачу",
    stop: "Прекратить: {title}",
    stopTheJob: "Прекратить задачу",
    thereAreNoJobsYet:
      "Задач пока нет. Добавьте то, что вы делаете снова и снова, например полив или подкормку. Каждая задача появится в разделе «Запись работ» в свой день.",
    repeatingJobs2: "Повторяющиеся задачи",
    ownerOnly2: "Только владелец",
    nextDue2: "следующий раз {nextDue} (пора)",
    next: "следующий раз {nextDue}",
    lastDoneBy: "В последний раз {lastDoneOn}, {lastDoneBy}",
    lastDone2: "В последний раз {lastDoneOn}",
    jobs2: "задачи",
    dayByPerson: "{day}, {person}",
  },
} as const;
