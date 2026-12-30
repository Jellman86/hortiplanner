export const places = {
  placeTotals: {
    containers: {
      Tray: {
        one: "{count} tabuleiro",
        other: "{count} tabuleiros",
      },
      GardenBed: {
        one: "{count} canteiro",
        other: "{count} canteiros",
      },
      PotGroup: {
        one: "{count} grupo de vasos",
        other: "{count} grupos de vasos",
      },
      BenchLot: {
        one: "{count} grupo solto numa bancada",
        other: "{count} grupos soltos numa bancada",
      },
    },
    traysAndPots: {
      one: "{count} tabuleiros e vasos",
      other: "{count} tabuleiros e vasos",
    },
    plants: {
      one: "{count} planta",
      other: "{count} plantas",
    },
    plantsIn: {
      one: "{count} planta em {containers}",
      other: "{count} plantas em {containers}",
    },
    plantsInSomeNotCounted: {
      one: "{count} planta em {containers}, {uncounted} ainda por contar",
      other: "{count} plantas em {containers}, {uncounted} ainda por contar",
    },
    tray: "Tabuleiro",
    traysAndPots2: {
      one: "{present}",
      other: "tabuleiros e vasos",
    },
    nothingGrowing: "Nada em cultivo",
    notCountedYet: "{containers}, ainda por contar",
    stageNotRecorded: "Fase não registada",
    notCountedYet2: "Ainda por contar",
    andSomeNotCountedYet: "{amount}, e algumas ainda por contar",
  },
  climate: {
    minutesAgo: {
      one: "há {count} minuto",
      other: "há {count} minutos",
    },
    hoursAgo: {
      one: "há {count} hora",
      other: "há {count} horas",
    },
    daysAgo: {
      one: "há {count} dia",
      other: "há {count} dias",
    },
    justNow: "agora mesmo",
    anHourAgo: "há uma hora",
    today: "Hoje",
    n7Days: "7 dias",
    n31Days: "31 dias",
    climateReadingsCouldntBeLoadedJust:
      "Não foi possível carregar as leituras do clima. Tente de novo daqui a pouco.",
    climateHistoryCouldntBeLoadedJust:
      "Não foi possível carregar o histórico do clima. Tente de novo daqui a pouco.",
    climate: "Clima",
    backToClimate: "Voltar ao clima",
    howFarBack: "Período",
    loadingClimateHistory: "A carregar o histórico do clima…",
    temperature: "Temperatura",
    humidity: "Humidade",
    theLineIsEachHoursAverage:
      "A linha é a média de cada hora; a faixa vai do valor mais baixo ao mais alto da hora. Um intervalo vazio significa que nada chegou.",
    dayByDay: "Dia a dia",
    day: "Dia",
    lowest: "Mínima",
    highest: "Máxima",
    thisShowsHowWarmAndDamp:
      "Mostra como está quente e húmido cada local, pelas leituras dos sensores. O proprietário adiciona sensores em Definições, Sensores.",
    thisShowsHowWarmAndDampOwner:
      "Mostra como está quente e húmido cada local, pelas leituras dos sensores.",
    loadingClimateReadings: "A carregar as leituras do clima…",
    emptyTitle: "Ainda não há sensores.",
    emptyBodyOwner:
      "Adicione sensores de temperatura e humidade para acompanhar as condições das zonas de cultivo.",
    emptyBodyStaff:
      "Assim que o proprietário configurar os sensores, as leituras de temperatura e humidade de cada zona de cultivo aparecem aqui.",
    setUpSensors: "Configurar sensores",
    manageSensors: "Gerir sensores",
    todayTo: "Hoje de {lowestTemperature} a {highestTemperature}",
    theLastReadingWas: "A última leitura foi {age}",
    read: "Lido {age}",
    thereAreNoReadingsYet: "Ainda não há leituras.",
  },
  places: {
    site: "Terreno",
    greenhouse: "Estufa",
    polytunnel: "Túnel plástico",
    bench: "Bancada",
    bay: "Vão",
    standingBed: "Zona de vasos no chão",
    coldFrame: "Estufim frio",
    salesArea: "Zona de venda",
    area: "Zona",
    seedStore: "Armazém de sementes",
    seedBox: "Caixa de sementes",
  },
  addPlaces: {
    mainSite: "Terreno principal",
    greenhouse: "Estufa",
    greenhouse1: "Estufa 1",
    polytunnel: "Túnel plástico",
    polytunnel1: "Túnel plástico 1",
    bench: "Bancada",
    bench1: "Bancada 1",
    bay: "Vão",
    bay1: "Vão 1",
    bed: "Canteiro",
    bed1: "Canteiro 1",
    coldFrame: "Estufim frio",
    coldFrame1: "Estufim frio 1",
    salesArea: "Zona de venda",
    area: "Zona",
    yard: "Pátio",
    seedCupboard: "Armário de sementes",
    box: "Caixa",
    box1: "Caixa 1",
    theresAlreadyAPlaceWithThat: "Já existe ali um local com esse nome.",
    pleaseCheckTheNameAndThe:
      "Verifique o nome e os números (até 50 de cada vez).",
    pleaseCheckTheNameAndWhere: "Verifique o nome e onde fica.",
    startWithTheSiteSuchAs: "Comece pelo terreno, por exemplo a quinta.",
    type: "Tipo",
    addASeedStoreFirstSo:
      "Adicione primeiro um armazém de sementes para a caixa ter onde ficar.",
    inside: "Dentro de",
    choose: "Escolher…",
    nameBeforeTheNumber: "Nome antes do número",
    name: "Nome",
    addSeveralNumbered: "Adicionar vários, numerados",
    from: "De",
    to: "Até",
    thisAddsTo: "Isto adiciona de {name} {from} a {name} {to}.",
    addThesePlaces: "Adicionar estes locais",
    addThisPlace: "Adicionar este local",
  },
  climateChart: {
    thereAreNoReadingsForThis: "Não há leituras deste período.",
    fromTo: "{title}: de {min} a {max}",
    to: "{low} a {high}",
  },
  locations: {
    onTheMap: "No mapa",
    thePlacesCouldntBeLoadedJust:
      "Não foi possível carregar os locais. Tente de novo daqui a pouco.",
    hasPhotos: {
      one: "{name} tem 1 fotografia.",
      other: "{name} tem {count} fotografias.",
    },
    hasPhotosTheseAreThe4: {
      one: "{name} tem 1 fotografia.",
      other: "{name} tem {count} fotografias. Estas são as 4 mais recentes.",
    },
    places: "Locais",
    skipTheMapForNow: "Saltar o mapa por agora",
    backToPlaces: "Voltar aos locais",
    photos: {
      one: "{total} fotografia",
      other: "{total} fotografias",
    },
    thereAreNoPlacesYetStart:
      "Ainda não há locais. Comece pelo terreno, por exemplo a quinta.",
    thereAreNoPlacesYetThe:
      "Ainda não há locais. O proprietário pode adicioná-los nesta página.",
    howPlacesAndBenchesFitTogether: "como se organizam locais e bancadas",
    addAPlace: "Adicionar um local",
    loadingPlaces: "A carregar os locais…",
    plantCountsForEachPlaceCouldnt:
      "Não foi possível carregar o número de plantas de cada local. A lista de locais continua abaixo.",
    added: "{name} foi adicionado.",
    addedTheNewPlaces: "Os novos locais foram adicionados.",
  },
  placeList: {
    theresAlreadyAPlaceWithThat: "Já existe ali um local com esse nome.",
    thisPlaceCantGoThereChoose:
      "Este local não pode ir para ali. Escolha outro ou recarregue a lista.",
    youMovedInto: "Moveu {name} para {target}.",
    move: "Mover {place}",
    dragToMoveOrChooseA: "Arraste para mover, ou escolha um destino",
    thisMovesThePlaceItselfSo:
      "Isto move o próprio local, com os tabuleiros e tudo o que tem dentro. Para mover só tabuleiros, abra o local e escolha Mover tabuleiros para aqui.",
    moveInto: "Mover para",
    chooseAPlace: "Escolher um local",
    theresNowhereElseToMoveThis:
      "Ainda não há outro sítio para onde mover este local.",
    moveThisPlace: "Mover este local",
  },
  placeMiniMap: {
    onTheMap: "{name} no mapa",
    changeItOnTheMap: "Alterar no mapa",
    reopenHortiplanner: "Reabrir o Hortiplanner",
    theMapCouldntBeLoadedJust: "Não foi possível carregar o mapa.",
    isntOnTheMapYet: "{name} ainda não está no mapa.",
    drawItOnTheMap: "Desenhar no mapa",
  },
  placeOnMap: {
    skipTheMap: "Saltar o mapa",
    tapThePlacesCornersFirst: "Toque primeiro nos cantos do local.",
    thatOutlineCouldntBeSavedIt:
      "Não foi possível guardar esse contorno. Precisa de pelo menos três cantos.",
    weCouldntFindTryThePostcode:
      'Não foi possível encontrar "{wanted}". Tente o código postal, ou mova o mapa à mão.',
    weCouldntFindTryAPostcode:
      'Não foi possível encontrar "{wanted}". Tente um código postal, ou mova o mapa à mão.',
    addACornerHere: "Adicionar um canto aqui",
    cornerOfTheOutline: "Canto do contorno",
    theMapCouldntBeLoadedJust:
      "Não foi possível carregar o mapa. Volte atrás e tente de novo.",
    thisDeviceDidntSayWhereIt:
      "Este dispositivo não indicou onde está. Permita a localização, ou use a pesquisa.",
    mapForDrawing: "Mapa para desenhar {name}",
    whereIs: "Onde fica {name}?",
    thisIsTheNurserysOwnPicture: "Esta é a imagem do próprio viveiro.",
    findTheAddressOrPostcode: "Procure a morada ou o código postal",
    findAPostcode: "Procurar um código postal",
    findIt: "Procurar",
    goToWhereIAm: "Ir para onde estou",
    zoomInThenTapEachCorner:
      "Aproxime o mapa e toque em cada canto de {name}, um a seguir ao outro. Toque outra vez no primeiro canto, ou em Terminar, para fechar a forma.",
    finish: "Terminar",
    undoLastCorner: "Desfazer o último canto",
    startAgain: "Começar de novo",
    dragACornerToMoveIt:
      "Arraste um canto para o mover, ou o ponto claro a meio de um lado para adicionar um canto.",
    saveTheOutline: "Guardar o contorno",
    isThatTheRightShape: "A forma está certa?",
    adjustCorners: "Ajustar cantos",
    drawItAgain: "Desenhar de novo",
    thisIsAStreetMapFor:
      "Este é um mapa de ruas. Para imagens de satélite, adicione uma chave Esri em Definições, Mapa, ou carregue lá uma imagem do viveiro.",
  },
  placeView: {
    theSeedHereCouldntBeLoaded:
      "Não foi possível carregar a semente deste local. Tente de novo.",
    pleaseEnterANameForThis: "Escreva um nome para este local.",
    renamedTo: "O novo nome é {trimmed}.",
    onlyTheNurseryOwnerCanRename:
      "Só o proprietário do viveiro pode mudar o nome dos locais.",
    thePlaceCouldntBeRenamedPlease:
      "Não foi possível mudar o nome do local. Tente de novo.",
    itCantGoThere: "Não pode ir para ali.",
    moveFromHereTo: "Mover {growing} daqui para {target}?",
    movedTo: "{labelCode} movido para {target}",
    movedTo2: "{count} movidos para {target}.",
    theseDidntMove: "Estes não foram movidos: {failedLabels}.",
    undoMoving: "Desfazer a mudança de {labelCode}",
    undoSavedOnThisDeviceFor:
      "Anulação guardada neste dispositivo por agora: {undoneCount} voltam ao lugar.",
    undoneMovedBack: "Desfeito: {undoneCount} de volta ao lugar.",
    undoSavedOnThisDeviceFor2: {
      one: "Anulação guardada neste dispositivo por agora, para {count} tabuleiro.",
      other:
        "Anulação guardada neste dispositivo por agora, para {count} tabuleiros.",
    },
    undoneForTrays: {
      one: "Desfeito para {count} tabuleiro.",
      other: "Desfeito para {count} tabuleiros.",
    },
    couldntUndoMoving:
      "Não foi possível desfazer a mudança de {notUndone}. {firstReason}",
    moveTheTraysOutFirstThey:
      "Tire primeiro os tabuleiros. Não podem ficar diretamente num terreno nem no armazém de sementes.",
    moveTheSeedBoxesToAnother:
      "Mova primeiro as caixas de sementes para outro armazém.",
    onlySeedBoxesCanGoInside:
      "Num armazém de sementes ou numa caixa só podem ficar caixas de sementes. Mova primeiro os outros locais.",
    moveTheSensorsOutOfThis: "Tire primeiro os sensores deste local.",
    moveTheMotherPlantsOutOf: "Tire primeiro as plantas-mãe deste local.",
    moveTheRepeatingJobsToAnother:
      "Mova primeiro as tarefas repetidas para outro local.",
    chooseASeedStoreOrAnother:
      "Escolha um armazém de sementes ou outra caixa de sementes.",
    onlySeedBoxesCanGoIn:
      "Num armazém de sementes ou noutra caixa de sementes só podem ficar caixas de sementes.",
    thatDidntSavePleaseTryAgain: "Não foi guardado. Tente de novo.",
    itHasPlacesInsideItPerhaps:
      "Tem locais dentro, talvez alguns que já não se usam. Elimine esses primeiro.",
    workHasBeenRecordedThereSo:
      "Foi registado trabalho ali, por isso é mantido para os registos. Marque-o antes como já não usado.",
    aSensorIsOrWasThere:
      "Há ou houve ali um sensor, por isso é mantido pelas leituras. Marque-o antes como já não usado.",
    motherPlantsOrJobsReferTo:
      "Há plantas-mãe ou tarefas ligadas a ele, por isso é mantido. Marque-o antes como já não usado.",
    somethingHasJustBeenRecordedThere:
      "Acabou de ser registado algo ali, por isso é mantido.",
    deleteForGoodThisCantBe: "Eliminar {name} de vez? Não é possível desfazer.",
    itCouldntBeDeletedPleaseTry: "Não foi possível eliminar. Tente de novo.",
    openingThisPlace: "A abrir este local…",
    theresNoConnectionAndThisPlace:
      "Não há ligação, e este local não está guardado neste dispositivo.",
    thatPlaceCouldntBeFound: "Esse local não foi encontrado.",
    in: "{kind} em {path}",
    rename: "Mudar nome",
    showingWhatWasLastSavedOn:
      "Sem rede, é mostrado o que foi guardado por último neste dispositivo.",
    name: "Nome",
    undoThisMove: "Desfazer esta mudança",
    whatsGrowingHereIncludingInThe:
      "O que cresce aqui, incluindo nos locais dentro dele",
    plants: {
      one: "Planta",
      other: "Plantas",
    },
    crops: {
      one: "Cultura",
      other: "Culturas",
    },
    placesInside: {
      one: "Local dentro",
      other: "Locais dentro",
    },
    plantsAtEachStage: "Plantas em cada fase",
    traysHaventBeenCountedYetSo: {
      one: "1 tabuleiro ainda não foi contado, por isso as suas plantas não estão nestes números.",
      other:
        "{count} tabuleiros ainda não foram contados, por isso as suas plantas não estão nestes números.",
    },
    moveTraysHere: "Mover tabuleiros para aqui",
    checkPlantHealthHere: "Verificar a sanidade das plantas aqui",
    moveEverything: "Mover tudo…",
    moveAllTo: {
      one: "Mover {growing} para",
      other: "Mover tudo ({growing}) para",
    },
    choose: "Escolher…",
    moveThem: {
      one: "Mover",
      other: "Mover tudo",
    },
    printPlaceLabel: "Imprimir etiqueta do local",
    placesInside2: {
      one: "1 local dentro",
      other: "{count} locais dentro",
    },
    showFewerPlaces: "Mostrar menos locais",
    showAllPlaces: "Mostrar os {count} locais",
    seedKeptHere: "Semente guardada aqui",
    openInSeedStore: "Abrir em Armazém de sementes",
    thereIsNoSeedInStock: "Não há semente em stock aqui.",
    seedStoreNeedsAConnectionTo:
      "O armazém de sementes precisa de ligação para carregar. Volte a ver quando tiver rede.",
    lookingForSeedHere: "A procurar semente aqui…",
    whatsHere: "O que há aqui",
    openInProduction: "Abrir em Produção",
    showingAllCrops: "São mostradas as {count} culturas.",
    showingOfCrops: "São mostradas {fewestCrops} de {count} culturas.",
    showFewer: "Mostrar menos",
    showAllHere: "Mostrar tudo aqui",
    nothingIsGrowingHereAtThe: "De momento não cresce nada aqui.",
    photos: "Fotografias",
    changeThisPlace: "Alterar este local",
    moveInto: "Mover para…",
    addInside: "Adicionar dentro",
    changeType: "Alterar o tipo",
    stopUsing: "Deixar de usar",
    type: "Tipo",
    thereIsNowhereSuitableForThis:
      "Ainda não há sítio adequado para este local. Adicione um armazém de sementes para uma caixa ou um terreno para outros locais.",
    putItInside: "Colocar dentro de",
    aSiteStandsOnItsOwn:
      "Um terreno fica por si só, por isso deixa de estar dentro de outro local. O que tem dentro fica onde está.",
    itsLabelNumberStaysTheSame:
      "O número da etiqueta mantém-se, por isso as etiquetas já impressas continuam a funcionar.",
    thisChangesWhetherTraysHereOr:
      "Isto altera se os tabuleiros daqui, ou dos locais dentro dele, contam como cultura protegida nos passaportes fitossanitários.",
    moveIt: "Mover",
  },
} as const;
