export const places = {
  placeTotals: {
    containers: {
      Tray: {
        other: "{count}トレイ",
      },
      GardenBed: {
        other: "花壇・露地床{count}か所",
      },
      PotGroup: {
        other: "鉢グループ{count}組",
      },
      BenchLot: {
        other: "ベンチ上のばら置き{count}組",
      },
    },
    traysAndPots: {
      other: "トレイと鉢{count}点",
    },
    plants: {
      other: "{count}株",
    },
    plantsIn: {
      other: "{containers}に{count}株",
    },
    plantsInSomeNotCounted: {
      other: "{containers}に{count}株、{uncounted}は未計数",
    },
    tray: "トレイ",
    traysAndPots2: {
      other: "トレイと鉢",
    },
    nothingGrowing: "栽培中のものはありません",
    notCountedYet: "{containers}、未計数",
    stageNotRecorded: "段階の記録なし",
    notCountedYet2: "未計数",
    andSomeNotCountedYet: "{amount}、一部は未計数",
  },
  climate: {
    minutesAgo: {
      other: "{count}分前",
    },
    hoursAgo: {
      other: "{count}時間前",
    },
    daysAgo: {
      other: "{count}日前",
    },
    justNow: "たった今",
    anHourAgo: "1時間前",
    today: "今日",
    n7Days: "7日間",
    n31Days: "31日間",
    climateReadingsCouldntBeLoadedJust:
      "温湿度の測定値を読み込めませんでした。少し待ってからもう一度お試しください。",
    climateHistoryCouldntBeLoadedJust:
      "温湿度の履歴を読み込めませんでした。少し待ってからもう一度お試しください。",
    climate: "環境・温湿度",
    backToClimate: "「環境・温湿度」に戻る",
    howFarBack: "表示する期間",
    loadingClimateHistory: "温湿度の履歴を読み込んでいます…",
    temperature: "温度",
    humidity: "湿度",
    theLineIsEachHoursAverage:
      "線は1時間ごとの平均、帯はその時間の最低から最高までです。途切れているところは測定値が届かなかった時間です。",
    dayByDay: "日ごと",
    day: "日",
    lowest: "最低",
    highest: "最高",
    thisShowsHowWarmAndDamp:
      "センサーから届く測定値をもとに、各場所の温度と湿度を表示します。センサーはオーナーが「設定」の「センサー」で追加します。",
    thisShowsHowWarmAndDampOwner:
      "センサーから届く測定値をもとに、各場所の温度と湿度を表示します。",
    loadingClimateReadings: "温湿度の測定値を読み込んでいます…",
    emptyTitle: "センサーはまだありません。",
    emptyBodyOwner:
      "温度と湿度のセンサーを追加すると、栽培場所の状態を確認できます。",
    emptyBodyStaff:
      "オーナーがセンサーを設定すると、各栽培場所の温度と湿度の測定値がここに表示されます。",
    setUpSensors: "センサーを設定",
    manageSensors: "センサーを管理",
    todayTo: "今日 {lowestTemperature}から{highestTemperature}",
    theLastReadingWas: "最後の測定は{age}",
    read: "{age}に測定",
    thereAreNoReadingsYet: "測定値はまだありません。",
  },
  places: {
    site: "敷地",
    greenhouse: "温室",
    polytunnel: "ビニールハウス",
    bench: "ベンチ",
    bay: "区画",
    standingBed: "鉢置き場",
    coldFrame: "冷床",
    salesArea: "販売エリア",
    area: "エリア",
    seedStore: "種子庫",
    seedBox: "種子箱",
  },
  addPlaces: {
    mainSite: "メイン敷地",
    greenhouse: "温室",
    greenhouse1: "温室1",
    polytunnel: "ビニールハウス",
    polytunnel1: "ビニールハウス1",
    bench: "ベンチ",
    bench1: "ベンチ1",
    bay: "区画",
    bay1: "区画1",
    bed: "床",
    bed1: "床1",
    coldFrame: "冷床",
    coldFrame1: "冷床1",
    salesArea: "販売エリア",
    area: "エリア",
    yard: "屋外置き場",
    seedCupboard: "種子棚",
    box: "箱",
    box1: "箱1",
    theresAlreadyAPlaceWithThat: "そこには同じ名前の場所がすでにあります。",
    pleaseCheckTheNameAndThe:
      "名前と番号を確認してください（一度に50件まで）。",
    pleaseCheckTheNameAndWhere: "名前と置く場所を確認してください。",
    startWithTheSiteSuchAs: "まず農場などの敷地から始めてください。",
    type: "種類",
    addASeedStoreFirstSo:
      "箱の置き場所ができるように、先に種子庫を追加してください。",
    inside: "入れる場所",
    choose: "選択…",
    nameBeforeTheNumber: "番号の前の名前",
    name: "名前",
    addSeveralNumbered: "番号付きでまとめて追加",
    from: "開始日",
    to: "終了日",
    thisAddsTo: "{name} {from}から{name} {to}までを追加します。",
    addThesePlaces: "これらの場所を追加",
    addThisPlace: "この場所を追加",
  },
  climateChart: {
    thereAreNoReadingsForThis: "この期間の測定値はありません。",
    fromTo: "{title}：{min}から{max}",
    to: "{low}から{high}",
  },
  locations: {
    onTheMap: "マップ上",
    thePlacesCouldntBeLoadedJust:
      "場所を読み込めませんでした。少し待ってからもう一度お試しください。",
    hasPhotos: {
      other: "{name}の写真は{count}枚です。",
    },
    hasPhotosTheseAreThe4: {
      other: "{name}の写真は{count}枚です。最新の4枚を表示しています。",
    },
    places: "場所",
    skipTheMapForNow: "今はマップを省略",
    backToPlaces: "「場所」に戻る",
    photos: {
      other: "写真{total}枚",
    },
    thereAreNoPlacesYetStart:
      "場所はまだありません。まず農場などの敷地から始めてください。",
    thereAreNoPlacesYetThe:
      "場所はまだありません。オーナーがこのページで追加できます。",
    howPlacesAndBenchesFitTogether: "場所とベンチの関係",
    addAPlace: "場所を追加",
    loadingPlaces: "場所を読み込んでいます…",
    plantCountsForEachPlaceCouldnt:
      "場所ごとの株数を読み込めませんでした。場所の一覧は下に表示しています。",
    added: "{name}を追加しました。",
    addedTheNewPlaces: "新しい場所を追加しました。",
  },
  placeList: {
    theresAlreadyAPlaceWithThat: "そこには同じ名前の場所がすでにあります。",
    thisPlaceCantGoThereChoose:
      "この場所はそこに移せません。別の場所を選ぶか、一覧を読み込み直してください。",
    youMovedInto: "{name}を{target}に移しました。",
    move: "{place}を移す",
    dragToMoveOrChooseA: "ドラッグで移すか、移動先を選んでください",
    thisMovesThePlaceItselfSo:
      "場所そのものを移すため、トレイや中にあるものもすべて一緒に移ります。トレイだけを移すには、場所を開いて「ここにトレイを移す」を選んでください。",
    moveInto: "移動先",
    chooseAPlace: "場所を選ぶ",
    theresNowhereElseToMoveThis: "この場所を移せる先はまだありません。",
    moveThisPlace: "この場所を移す",
  },
  placeMiniMap: {
    onTheMap: "マップ上の{name}",
    changeItOnTheMap: "マップで変更",
    reopenHortiplanner: "Hortiplannerを開き直す",
    theMapCouldntBeLoadedJust: "マップを読み込めませんでした。",
    isntOnTheMapYet: "{name}はまだマップにありません。",
    drawItOnTheMap: "マップに描く",
  },
  placeOnMap: {
    skipTheMap: "マップを省略",
    tapThePlacesCornersFirst: "先に場所の角をタップしてください。",
    thatOutlineCouldntBeSavedIt:
      "この輪郭を保存できませんでした。角が3つ以上必要です。",
    weCouldntFindTryThePostcode:
      "「{wanted}」が見つかりませんでした。郵便番号で試すか、マップを手で動かしてください。",
    weCouldntFindTryAPostcode:
      "「{wanted}」が見つかりませんでした。郵便番号で試すか、マップを手で動かしてください。",
    addACornerHere: "ここに角を追加",
    cornerOfTheOutline: "輪郭の角",
    theMapCouldntBeLoadedJust:
      "マップを読み込めませんでした。前に戻ってもう一度お試しください。",
    thisDeviceDidntSayWhereIt:
      "この端末の位置が分かりませんでした。位置情報を許可するか、検索をお使いください。",
    mapForDrawing: "{name}を描くマップ",
    whereIs: "{name}はどこにありますか？",
    thisIsTheNurserysOwnPicture: "これは苗圃が用意した画像です。",
    findTheAddressOrPostcode: "住所または郵便番号で探す",
    findAPostcode: "郵便番号を探す",
    findIt: "検索",
    goToWhereIAm: "現在地へ",
    zoomInThenTapEachCorner:
      "拡大してから、{name}の角を順にタップしてください。最初の角をもう一度タップするか、「完了」を押すと図形が閉じます。",
    finish: "完了",
    undoLastCorner: "最後の角を元に戻す",
    startAgain: "最初からやり直す",
    dragACornerToMoveIt:
      "角をドラッグすると動かせます。辺の中央の薄い点をドラッグすると角を追加できます。",
    saveTheOutline: "輪郭を保存",
    isThatTheRightShape: "この形で合っていますか？",
    adjustCorners: "角を調整",
    drawItAgain: "描き直す",
    thisIsAStreetMapFor:
      "これは道路地図です。衛星画像を使うには、「設定」の「マップ」でEsriキーを追加するか、苗圃の画像をアップロードしてください。",
  },
  placeView: {
    theSeedHereCouldntBeLoaded:
      "ここにある種子を読み込めませんでした。もう一度お試しください。",
    pleaseEnterANameForThis: "この場所の名前を入力してください。",
    renamedTo: "名前を{trimmed}に変更しました。",
    onlyTheNurseryOwnerCanRename:
      "場所の名前を変更できるのは苗圃のオーナーだけです。",
    thePlaceCouldntBeRenamedPlease:
      "場所の名前を変更できませんでした。もう一度お試しください。",
    itCantGoThere: "そこには移せません。",
    moveFromHereTo: "ここから{target}へ{growing}を移しますか？",
    movedTo: "{labelCode}を{target}に移しました",
    movedTo2: "{count}件を{target}に移しました。",
    theseDidntMove: "移せなかったもの：{failedLabels}。",
    undoMoving: "{labelCode}の移動を元に戻す",
    undoSavedOnThisDeviceFor:
      "取り消しを今はこの端末に保存しています：{undoneCount}件が元の場所に戻ります。",
    undoneMovedBack: "元に戻しました：{undoneCount}件が元の場所に戻りました。",
    undoSavedOnThisDeviceFor2: {
      other: "トレイ{count}枚の取り消しを今はこの端末に保存しています。",
    },
    undoneForTrays: {
      other: "トレイ{count}枚を元に戻しました。",
    },
    couldntUndoMoving: "{notUndone}の移動を元に戻せませんでした。{firstReason}",
    moveTheTraysOutFirstThey:
      "先にトレイを移してください。敷地や種子庫に直接は置けません。",
    moveTheSeedBoxesToAnother: "先に種子箱を別の種子庫に移してください。",
    onlySeedBoxesCanGoInside:
      "種子庫や箱に入れられるのは種子箱だけです。先にほかの場所を移してください。",
    moveTheSensorsOutOfThis: "先にこの場所のセンサーを移してください。",
    moveTheMotherPlantsOutOf: "先にこの場所の親株を移してください。",
    moveTheRepeatingJobsToAnother:
      "先に繰り返しの作業予定を別の場所に移してください。",
    chooseASeedStoreOrAnother: "種子庫か別の種子箱を選んでください。",
    onlySeedBoxesCanGoIn: "種子庫や別の種子箱に入れられるのは種子箱だけです。",
    thatDidntSavePleaseTryAgain:
      "保存できませんでした。もう一度お試しください。",
    itHasPlacesInsideItPerhaps:
      "中に別の場所があります（使わなくなった場所の可能性もあります）。先にそちらを削除してください。",
    workHasBeenRecordedThereSo:
      "作業の記録があるため、記録用に残されます。代わりに「使用終了」にしてください。",
    aSensorIsOrWasThere:
      "センサーがある、またはあったため、測定値のために残されます。代わりに「使用終了」にしてください。",
    motherPlantsOrJobsReferTo:
      "親株や作業予定で使われているため残されます。代わりに「使用終了」にしてください。",
    somethingHasJustBeenRecordedThere:
      "たった今記録が追加されたため残されます。",
    deleteForGoodThisCantBe: "{name}を完全に削除しますか？元に戻せません。",
    itCouldntBeDeletedPleaseTry:
      "削除できませんでした。もう一度お試しください。",
    openingThisPlace: "この場所を開いています…",
    theresNoConnectionAndThisPlace:
      "接続がなく、この場所はこの端末に保存されていません。",
    thatPlaceCouldntBeFound: "その場所が見つかりませんでした。",
    in: "{path}の{kind}",
    rename: "名前を変更",
    showingWhatWasLastSavedOn:
      "電波がないため、この端末に最後に保存された内容を表示しています。",
    name: "名前",
    undoThisMove: "この移動を元に戻す",
    whatsGrowingHereIncludingInThe: "ここで栽培中のもの（中の場所も含む）",
    plants: {
      other: "株数",
    },
    crops: {
      other: "作物",
    },
    placesInside: {
      other: "中の場所",
    },
    plantsAtEachStage: "生育段階ごとの株数",
    traysHaventBeenCountedYetSo: {
      other:
        "まだ数えていないトレイが{count}枚あるため、その株数はこの数字に入っていません。",
    },
    moveTraysHere: "ここにトレイを移す",
    checkPlantHealthHere: "ここの植物衛生を点検",
    moveEverything: "すべて移す…",
    moveAllTo: {
      other: "{growing}の移動先",
    },
    choose: "選択…",
    moveThem: {
      other: "移す",
    },
    printPlaceLabel: "場所のラベルを印刷",
    placesInside2: {
      other: "中の場所{count}か所",
    },
    showFewerPlaces: "表示する場所を減らす",
    showAllPlaces: "{count}か所すべて表示",
    seedKeptHere: "ここで保管している種子",
    openInSeedStore: "「種子庫」で開く",
    thereIsNoSeedInStock: "ここに種子の在庫はありません。",
    seedStoreNeedsAConnectionTo:
      "種子庫の読み込みには接続が必要です。電波のある場所でもう一度確認してください。",
    lookingForSeedHere: "ここの種子を探しています…",
    whatsHere: "ここにあるもの",
    openInProduction: "「生産」で開く",
    showingAllCrops: "{count}件の作物をすべて表示しています。",
    showingOfCrops: "{count}件中{fewestCrops}件の作物を表示しています。",
    showFewer: "表示を減らす",
    showAllHere: "ここをすべて表示",
    nothingIsGrowingHereAtThe: "今ここで育っているものはありません。",
    photos: "写真",
    changeThisPlace: "この場所を変更",
    moveInto: "移動先を選ぶ…",
    addInside: "中に追加",
    changeType: "種類を変更",
    stopUsing: "使用をやめる",
    type: "種類",
    thereIsNowhereSuitableForThis:
      "この場所に合う置き場所がまだありません。箱には種子庫、ほかの場所には敷地を追加してください。",
    putItInside: "入れる場所",
    aSiteStandsOnItsOwn:
      "敷地は単独で成り立つため、ほかの場所の中には入らなくなります。中にあるものはそのまま残ります。",
    itsLabelNumberStaysTheSame:
      "ラベル番号は変わらないため、印刷済みのラベルはそのまま使えます。",
    thisChangesWhetherTraysHereOr:
      "ここや中の場所にあるトレイを、植物パスポートで施設内栽培として扱うかどうかが変わります。",
    moveIt: "移動する",
  },
} as const;
