export const places = {
  placeTotals: {
    containers: {
      Tray: {
        one: "{count} лоток",
        few: "{count} лотка",
        many: "{count} лотков",
        other: "{count} лотков",
      },
      GardenBed: {
        one: "{count} грядка",
        few: "{count} грядки",
        many: "{count} грядок",
        other: "{count} грядок",
      },
      PotGroup: {
        one: "{count} группа горшков",
        few: "{count} группы горшков",
        many: "{count} групп горшков",
        other: "{count} групп горшков",
      },
      BenchLot: {
        one: "{count} группа россыпью на стеллаже",
        few: "{count} группы россыпью на стеллаже",
        many: "{count} групп россыпью на стеллаже",
        other: "{count} групп россыпью на стеллаже",
      },
    },
    traysAndPots: {
      one: "{count} лоток или горшок",
      few: "{count} лотка и горшка",
      many: "{count} лотков и горшков",
      other: "{count} лотков и горшков",
    },
    plants: {
      one: "{count} растение",
      few: "{count} растения",
      many: "{count} растений",
      other: "{count} растений",
    },
    plantsIn: {
      one: "{count} растение: {containers}",
      few: "{count} растения: {containers}",
      many: "{count} растений: {containers}",
      other: "{count} растений: {containers}",
    },
    plantsInSomeNotCounted: {
      one: "{count} растение: {containers}, не посчитано: {uncounted}",
      few: "{count} растения: {containers}, не посчитано: {uncounted}",
      many: "{count} растений: {containers}, не посчитано: {uncounted}",
      other: "{count} растений: {containers}, не посчитано: {uncounted}",
    },
    tray: "Лоток",
    traysAndPots2: {
      one: "{present}",
      few: "лотки и горшки",
      many: "лотки и горшки",
      other: "лотки и горшки",
    },
    nothingGrowing: "Здесь ничего не растёт",
    notCountedYet: "{containers}, ещё не посчитано",
    stageNotRecorded: "Этап не записан",
    notCountedYet2: "Ещё не посчитано",
    andSomeNotCountedYet: "{amount}, часть ещё не посчитана",
  },
  climate: {
    minutesAgo: {
      one: "{count} минуту назад",
      few: "{count} минуты назад",
      many: "{count} минут назад",
      other: "{count} минут назад",
    },
    hoursAgo: {
      one: "{count} час назад",
      few: "{count} часа назад",
      many: "{count} часов назад",
      other: "{count} часов назад",
    },
    daysAgo: {
      one: "{count} день назад",
      few: "{count} дня назад",
      many: "{count} дней назад",
      other: "{count} дней назад",
    },
    justNow: "только что",
    anHourAgo: "час назад",
    today: "Сегодня",
    n7Days: "7 дней",
    n31Days: "31 день",
    climateReadingsCouldntBeLoadedJust:
      "Не удалось загрузить показания климата. Попробуйте ещё раз чуть позже.",
    climateHistoryCouldntBeLoadedJust:
      "Не удалось загрузить историю климата. Попробуйте ещё раз чуть позже.",
    climate: "Климат",
    backToClimate: "Назад к климату",
    howFarBack: "За какой период",
    loadingClimateHistory: "Загружаем историю климата…",
    temperature: "Температура",
    humidity: "Влажность",
    theLineIsEachHoursAverage:
      "Линия показывает среднее за каждый час, а полоса идёт от самого низкого до самого высокого значения за час. Пробел значит, что данных в это время не было.",
    dayByDay: "По дням",
    day: "День",
    lowest: "Минимум",
    highest: "Максимум",
    thisShowsHowWarmAndDamp:
      "Здесь видно, насколько тепло и влажно в каждом месте, по показаниям датчиков. Датчики добавляет владелец в разделе «Настройки», «Датчики».",
    thisShowsHowWarmAndDampOwner:
      "Здесь видно, насколько тепло и влажно в каждом месте, по показаниям датчиков.",
    loadingClimateReadings: "Загружаем показания климата…",
    emptyTitle: "Датчиков пока нет.",
    emptyBodyOwner:
      "Добавьте датчики температуры и влажности, чтобы следить за условиями там, где растут растения.",
    emptyBodyStaff:
      "Как только владелец настроит датчики, здесь появятся показания температуры и влажности для каждой зоны выращивания.",
    setUpSensors: "Настроить датчики",
    manageSensors: "Управление датчиками",
    todayTo: "Сегодня от {lowestTemperature} до {highestTemperature}",
    theLastReadingWas: "Последнее показание {age}",
    read: "Показание {age}",
    thereAreNoReadingsYet: "Показаний пока нет.",
  },
  places: {
    site: "Участок",
    greenhouse: "Теплица",
    polytunnel: "Плёночный тоннель",
    bench: "Стеллаж",
    bay: "Секция",
    standingBed: "Контейнерная площадка",
    coldFrame: "Парник",
    salesArea: "Зона продаж",
    area: "Зона",
    seedStore: "Хранилище семян",
    seedBox: "Коробка для семян",
  },
  addPlaces: {
    mainSite: "Основной участок",
    greenhouse: "Теплица",
    greenhouse1: "Теплица 1",
    polytunnel: "Плёночный тоннель",
    polytunnel1: "Плёночный тоннель 1",
    bench: "Стеллаж",
    bench1: "Стеллаж 1",
    bay: "Секция",
    bay1: "Секция 1",
    bed: "Грядка",
    bed1: "Грядка 1",
    coldFrame: "Парник",
    coldFrame1: "Парник 1",
    salesArea: "Зона продаж",
    area: "Зона",
    yard: "Двор",
    seedCupboard: "Шкаф для семян",
    box: "Коробка",
    box1: "Коробка 1",
    theresAlreadyAPlaceWithThat: "Там уже есть место с таким названием.",
    pleaseCheckTheNameAndThe:
      "Проверьте название и номера (не более 50 за раз).",
    pleaseCheckTheNameAndWhere: "Проверьте название и расположение.",
    startWithTheSiteSuchAs: "Начните с участка, например с хозяйства.",
    type: "Вид",
    addASeedStoreFirstSo:
      "Сначала добавьте хранилище семян, чтобы коробке было где стоять.",
    inside: "Внутри",
    choose: "Выбрать…",
    nameBeforeTheNumber: "Название перед номером",
    name: "Название",
    addSeveralNumbered: "Добавить несколько с номерами",
    from: "С",
    to: "По",
    thisAddsTo: "Будут добавлены от {name} {from} до {name} {to}.",
    addThesePlaces: "Добавить эти места",
    addThisPlace: "Добавить это место",
  },
  climateChart: {
    thereAreNoReadingsForThis: "За это время показаний нет.",
    fromTo: "{title}: от {min} до {max}",
    to: "от {low} до {high}",
  },
  locations: {
    onTheMap: "На карте",
    thePlacesCouldntBeLoadedJust:
      "Не удалось загрузить места. Попробуйте ещё раз чуть позже.",
    hasPhotos: {
      one: "{name}: {count} фото.",
      few: "{name}: {count} фото.",
      many: "{name}: {count} фото.",
      other: "{name}: {count} фото.",
    },
    hasPhotosTheseAreThe4: {
      one: "{name}: {count} фото.",
      few: "{name}: {count} фото. Это 4 самых новых.",
      many: "{name}: {count} фото. Это 4 самых новых.",
      other: "{name}: {count} фото. Это 4 самых новых.",
    },
    places: "Места",
    skipTheMapForNow: "Пока пропустить карту",
    backToPlaces: "Назад к местам",
    photos: {
      one: "{total} фото",
      few: "{total} фото",
      many: "{total} фото",
      other: "{total} фото",
    },
    thereAreNoPlacesYetStart:
      "Мест пока нет. Начните с участка, например с хозяйства.",
    thereAreNoPlacesYetThe:
      "Мест пока нет. Владелец может добавить их на этой странице.",
    howPlacesAndBenchesFitTogether: "как связаны места и стеллажи",
    addAPlace: "Добавить место",
    loadingPlaces: "Загружаем места…",
    plantCountsForEachPlaceCouldnt:
      "Не удалось загрузить число растений по местам. Список мест всё равно показан ниже.",
    added: "Добавлено: {name}.",
    addedTheNewPlaces: "Новые места добавлены.",
  },
  placeList: {
    theresAlreadyAPlaceWithThat: "Там уже есть место с таким названием.",
    thisPlaceCantGoThereChoose:
      "Это место нельзя туда перенести. Выберите другое или обновите список.",
    youMovedInto: "{name} теперь здесь: {target}.",
    move: "Перенести: {place}",
    dragToMoveOrChooseA: "Перетащите или выберите, куда перенести",
    thisMovesThePlaceItselfSo:
      "Переносится само место вместе с лотками и всем, что внутри. Чтобы переставить только лотки, откройте место и выберите «Переставить лотки сюда».",
    moveInto: "Перенести в",
    chooseAPlace: "Выберите место",
    theresNowhereElseToMoveThis: "Перенести это место пока некуда.",
    moveThisPlace: "Перенести это место",
  },
  placeMiniMap: {
    onTheMap: "{name} на карте",
    changeItOnTheMap: "Изменить на карте",
    reopenHortiplanner: "Открыть Hortiplanner заново",
    theMapCouldntBeLoadedJust: "Не удалось загрузить карту.",
    isntOnTheMapYet: "{name}: на карте ещё нет.",
    drawItOnTheMap: "Нарисовать на карте",
  },
  placeOnMap: {
    skipTheMap: "Пропустить карту",
    tapThePlacesCornersFirst: "Сначала коснитесь углов места.",
    thatOutlineCouldntBeSavedIt:
      "Не удалось сохранить этот контур. Нужно не меньше трёх углов.",
    weCouldntFindTryThePostcode:
      "Не удалось найти «{wanted}». Попробуйте почтовый индекс или передвиньте карту вручную.",
    weCouldntFindTryAPostcode:
      "Не удалось найти «{wanted}». Попробуйте какой-нибудь почтовый индекс или передвиньте карту вручную.",
    addACornerHere: "Добавить угол здесь",
    cornerOfTheOutline: "Угол контура",
    theMapCouldntBeLoadedJust:
      "Не удалось загрузить карту. Вернитесь назад и попробуйте ещё раз.",
    thisDeviceDidntSayWhereIt:
      "Устройство не сообщило, где оно находится. Разрешите геолокацию или воспользуйтесь поиском.",
    mapForDrawing: "Карта для рисования: {name}",
    whereIs: "Где находится {name}?",
    thisIsTheNurserysOwnPicture: "Это собственный снимок питомника.",
    findTheAddressOrPostcode: "Найдите адрес или почтовый индекс",
    findAPostcode: "Найти почтовый индекс",
    findIt: "Найти",
    goToWhereIAm: "Перейти к моему местоположению",
    zoomInThenTapEachCorner:
      "Увеличьте карту и по очереди коснитесь каждого угла места «{name}». Чтобы замкнуть фигуру, снова коснитесь первого угла или нажмите «Готово».",
    finish: "Готово",
    undoLastCorner: "Отменить последний угол",
    startAgain: "Начать заново",
    dragACornerToMoveIt:
      "Перетащите угол, чтобы сдвинуть его, или бледную точку в середине стороны, чтобы добавить угол.",
    saveTheOutline: "Сохранить контур",
    isThatTheRightShape: "Форма верная?",
    adjustCorners: "Поправить углы",
    drawItAgain: "Нарисовать заново",
    thisIsAStreetMapFor:
      "Это карта улиц. Для спутниковых снимков добавьте ключ Esri в разделе «Настройки», «Карта» или загрузите там свой снимок питомника.",
  },
  placeView: {
    theSeedHereCouldntBeLoaded:
      "Не удалось загрузить семена, которые здесь хранятся. Попробуйте ещё раз.",
    pleaseEnterANameForThis: "Введите название этого места.",
    renamedTo: "Новое название: {trimmed}.",
    onlyTheNurseryOwnerCanRename:
      "Переименовывать места может только владелец питомника.",
    thePlaceCouldntBeRenamedPlease:
      "Не удалось переименовать место. Попробуйте ещё раз.",
    itCantGoThere: "Туда перенести нельзя.",
    moveFromHereTo: "Переставить отсюда в {target}: {growing}?",
    movedTo: "{labelCode}: переставлено в {target}",
    movedTo2: "Переставлено в {target}: {count}.",
    theseDidntMove: "Не переставлены: {failedLabels}.",
    undoMoving: "Отменить перестановку {labelCode}",
    undoSavedOnThisDeviceFor:
      "Отмена пока сохранена на этом устройстве. Возвращается: {undoneCount}.",
    undoneMovedBack: "Отменено. Возвращено на место: {undoneCount}.",
    undoSavedOnThisDeviceFor2: {
      one: "Отмена для {count} лотка пока сохранена на этом устройстве.",
      few: "Отмена для {count} лотков пока сохранена на этом устройстве.",
      many: "Отмена для {count} лотков пока сохранена на этом устройстве.",
      other: "Отмена для {count} лотков пока сохранена на этом устройстве.",
    },
    undoneForTrays: {
      one: "Отменено для {count} лотка.",
      few: "Отменено для {count} лотков.",
      many: "Отменено для {count} лотков.",
      other: "Отменено для {count} лотков.",
    },
    couldntUndoMoving:
      "Не удалось отменить перестановку: {notUndone}. {firstReason}",
    moveTheTraysOutFirstThey:
      "Сначала переставьте лотки. Они не могут стоять прямо на участке или в хранилище семян.",
    moveTheSeedBoxesToAnother:
      "Сначала перенесите коробки для семян в другое хранилище.",
    onlySeedBoxesCanGoInside:
      "В хранилище семян или коробке могут быть только коробки для семян. Сначала перенесите другие места.",
    moveTheSensorsOutOfThis: "Сначала перенесите датчики из этого места.",
    moveTheMotherPlantsOutOf:
      "Сначала переставьте маточные растения из этого места.",
    moveTheRepeatingJobsToAnother:
      "Сначала перенесите повторяющиеся задачи в другое место.",
    chooseASeedStoreOrAnother:
      "Выберите хранилище семян или другую коробку для семян.",
    onlySeedBoxesCanGoIn:
      "В хранилище семян или другой коробке могут быть только коробки для семян.",
    thatDidntSavePleaseTryAgain: "Не сохранено. Попробуйте ещё раз.",
    itHasPlacesInsideItPerhaps:
      "Внутри есть другие места, возможно, уже неиспользуемые. Сначала удалите их.",
    workHasBeenRecordedThereSo:
      "Там записаны работы, поэтому место хранится для учёта. Вместо удаления отметьте его как неиспользуемое.",
    aSensorIsOrWasThere:
      "Там есть или был датчик, поэтому место хранится ради показаний. Вместо удаления отметьте его как неиспользуемое.",
    motherPlantsOrJobsReferTo:
      "На него ссылаются маточные растения или задачи, поэтому оно хранится. Вместо удаления отметьте его как неиспользуемое.",
    somethingHasJustBeenRecordedThere:
      "Там только что что-то записали, поэтому место хранится.",
    deleteForGoodThisCantBe: "Удалить {name} навсегда? Отменить это нельзя.",
    itCouldntBeDeletedPleaseTry: "Удалить не удалось. Попробуйте ещё раз.",
    openingThisPlace: "Открываем место…",
    theresNoConnectionAndThisPlace:
      "Связи нет, и это место не сохранено на этом устройстве.",
    thatPlaceCouldntBeFound: "Это место не найдено.",
    in: "{kind}, {path}",
    rename: "Переименовать",
    showingWhatWasLastSavedOn:
      "Пока связи нет, показано то, что сохранено на этом устройстве в последний раз.",
    name: "Название",
    undoThisMove: "Отменить эту перестановку",
    whatsGrowingHereIncludingInThe: "Что здесь растёт, включая места внутри",
    plants: {
      one: "Растение",
      few: "Растения",
      many: "Растений",
      other: "Растений",
    },
    crops: {
      one: "Культура",
      few: "Культуры",
      many: "Культур",
      other: "Культур",
    },
    placesInside: {
      one: "Место внутри",
      few: "Места внутри",
      many: "Мест внутри",
      other: "Мест внутри",
    },
    plantsAtEachStage: "Растения по этапам",
    traysHaventBeenCountedYetSo: {
      one: "{count} лоток ещё не посчитан, поэтому его растений нет в этих цифрах.",
      few: "{count} лотка ещё не посчитаны, поэтому их растений нет в этих цифрах.",
      many: "{count} лотков ещё не посчитаны, поэтому их растений нет в этих цифрах.",
      other:
        "{count} лотков ещё не посчитаны, поэтому их растений нет в этих цифрах.",
    },
    moveTraysHere: "Переставить лотки сюда",
    checkPlantHealthHere: "Проверить здесь здоровье растений",
    moveEverything: "Переставить всё…",
    moveAllTo: {
      one: "Куда переставить: {growing}",
      few: "Куда переставить: {growing}",
      many: "Куда переставить: {growing}",
      other: "Куда переставить: {growing}",
    },
    choose: "Выбрать…",
    moveThem: {
      one: "Переставить",
      few: "Переставить все",
      many: "Переставить все",
      other: "Переставить все",
    },
    printPlaceLabel: "Печать этикетки места",
    placesInside2: {
      one: "{count} место внутри",
      few: "{count} места внутри",
      many: "{count} мест внутри",
      other: "{count} мест внутри",
    },
    showFewerPlaces: "Показать меньше мест",
    showAllPlaces: "Показать все места ({count})",
    seedKeptHere: "Семена, хранящиеся здесь",
    openInSeedStore: "Открыть в хранилище семян",
    thereIsNoSeedInStock: "Здесь нет семян в наличии.",
    seedStoreNeedsAConnectionTo:
      "Хранилищу семян нужна связь для загрузки. Загляните снова, когда появится связь.",
    lookingForSeedHere: "Ищем здесь семена…",
    whatsHere: "Что здесь есть",
    openInProduction: "Открыть в разделе «Выращивание»",
    showingAllCrops: "Показаны все культуры ({count}).",
    showingOfCrops: "Показано культур: {fewestCrops} из {count}.",
    showFewer: "Показать меньше",
    showAllHere: "Показать всё отсюда",
    nothingIsGrowingHereAtThe: "Сейчас здесь ничего не растёт.",
    photos: "Фото",
    changeThisPlace: "Изменить это место",
    moveInto: "Перенести в…",
    addInside: "Добавить внутрь",
    changeType: "Изменить вид",
    stopUsing: "Больше не использовать",
    type: "Вид",
    thereIsNowhereSuitableForThis:
      "Подходящего расположения для этого места пока нет. Добавьте хранилище семян для коробки или участок для других мест.",
    putItInside: "Поместить внутрь",
    aSiteStandsOnItsOwn:
      "Участок стоит сам по себе, поэтому он больше не будет внутри другого места. Всё, что внутри него, остаётся.",
    itsLabelNumberStaysTheSame:
      "Номер этикетки не меняется, поэтому уже напечатанные этикетки продолжат работать.",
    thisChangesWhetherTraysHereOr:
      "От этого зависит, считаются ли лотки здесь и в местах внутри выращенными в защищённом грунте для паспортов растений.",
    moveIt: "Перенести",
  },
} as const;
