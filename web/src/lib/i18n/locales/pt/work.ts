export const work = {
  scan: {
    label: "Leia uma etiqueta ou escreva o código",
    placeholder: "Código de tabuleiro ou local",
    touchPlaceholder: "C000012",
    submitLabel: "Abrir esta etiqueta",
    cameraPrimaryLabel: "Ler com a câmara",
    cameraSecondaryLabel: "Usar a câmara",
    emptyHint:
      "A caixa está vazia. Leia uma etiqueta ou escreva o código impresso, como C000012 para um tabuleiro ou P0003 para um local.",
  },
  gettingStarted: {
    heading: "Prepare o seu viveiro",
    intro:
      "Pode parar a qualquer momento e voltar. Cada passo fica assinalado sozinho depois de feito.",
    progress: "{completed} de 6 feitos",
    areaKinds: {
      Greenhouse: "Estufa",
      Polytunnel: "Túnel plástico",
      StandingBed: "Zona de vasos no chão",
      ColdFrame: "Estufim frio",
      SalesArea: "Zona de venda",
      Area: "Zona ou pátio",
    },
    step1Title: "Indique o nome e a morada do seu viveiro",
    step1Intro: "Aparecem nas suas faturas e passaportes fitossanitários.",
    nurseryNameLabel: "Nome do viveiro",
    nurseryNamePlaceholder: "Meadowbrook Nursery",
    addressLabel: "Morada",
    addressPlaceholder: "1 Nursery Lane, Anytown, AB1 2CD",
    saveNameAndAddress: "Guardar nome e morada",
    step1Missing: "Escreva o nome e a morada do seu viveiro.",
    nurseryLoadFailed:
      "Não foi possível carregar os dados do seu viveiro. Tente de novo.",
    nurserySaveFailed:
      "Não foi possível guardar os dados do seu viveiro. Tente de novo.",
    step2Title:
      "Vende a empresas, ou pela internet, por telefone ou por correio?",
    step2Intro:
      "Uma encomenda feita pela internet, por telefone ou por correio conta, mesmo que a entregue pessoalmente. Escolha também sim se levar plantas para outro terreno seu a mais de 10 milhas (16 km).",
    yesBusinessOrPost: "Sim, pelo menos uma destas coisas",
    noFaceToFaceOnly: "Não, só frente a frente ao público",
    aphaGuidanceIntro:
      "Na Inglaterra e no País de Gales, tem de se registar como operador profissional na APHA e ter autorização para emitir passaportes fitossanitários. Se já tem o número de registo, escreva-o abaixo.",
    govUkGuidanceLink:
      "Guia do GOV.UK sobre passaportes fitossanitários (em inglês)",
    aphaRegLabel: "Número de registo na APHA",
    aphaRegPlaceholder: "GB 123456",
    saveRegNumber: "Guardar número de registo",
    addLater: "Acrescento mais tarde",
    aphaRegMissing:
      'Escreva o seu número de registo na APHA ou escolha "Acrescento mais tarde".',
    regSaveFailed:
      "Não foi possível guardar o seu número de registo. Tente de novo.",
    answerSaveFailed: "Não foi possível guardar a sua resposta. Tente de novo.",
    noPassportsExplainer:
      "Se só vende diretamente ao público e em pessoa, não precisa de passaportes fitossanitários. Ao desligá-los, deixa de ver a impressão de passaportes, os passaportes recebidos, o registo fitossanitário, as verificações fitossanitárias e as expedições. Os registos de tratamentos ficam em Lista de tratamentos, em Plantas. Pode voltar a ligar os passaportes em qualquer altura em Definições, Funcionalidades. Mantenha-os ligados se pensa vender mais tarde a empresas, ou pela internet, por telefone ou por correio.",
    turnOffPassports: "Desligar os passaportes fitossanitários",
    keepPassportsOn: "Manter os passaportes fitossanitários ligados",
    step3Title: "Diga onde cultiva",
    step3Intro:
      "Comece por uma zona de cultivo e as bancadas numeradas lá dentro. Mais tarde pode adicionar mais locais ou desenhar um mapa em Locais.",
    addingToSite: "A adicionar a {site}.",
    siteNameLabel: "Nome do terreno",
    siteNameDefault: "Viveiro principal",
    areaTypeLabel: "Tipo de zona",
    firstGrowingAreaLabel: "Primeira zona de cultivo",
    firstGrowingAreaDefault: "Estufa 1",
    benchCountLabel: "Número de bancadas lá dentro (opcional)",
    benchCountPlaceholder: "Em branco se não houver",
    benchPrefix: "Bancada",
    addBenches: "Adicionar bancadas",
    savePlaces: "Guardar locais",
    siteMissing:
      "Escreva um nome para o terreno, por exemplo Viveiro principal.",
    areaMissing:
      "Escreva um nome para a primeira zona de cultivo, por exemplo Estufa 1.",
    benchCountInvalid:
      "Escreva um número inteiro de bancadas entre 1 e 50, ou deixe em branco.",
    siteDuplicate:
      "Já existe um terreno com esse nome. Experimente outro nome.",
    siteSaveFailed: "Não foi possível guardar o terreno. Tente de novo.",
    areaDuplicate: "Já existe ali um local com esse nome.",
    areaSaveFailed:
      "Não foi possível guardar essa zona de cultivo. Tente de novo.",
    benchesSaveFailed:
      'A zona de cultivo foi guardada, mas não foi possível adicionar as bancadas. Prima "Adicionar bancadas" para tentar de novo.',
    benchesOffline:
      'A zona de cultivo foi guardada, mas não foi possível adicionar as bancadas. Verifique a ligação e prima "Adicionar bancadas" para tentar de novo.',
    step4Title: "Escolha os vasos que usa",
    step4Intro:
      "Assinale os tamanhos de vaso que tem no viveiro. Pode acrescentar custos e preços mais tarde.",
    anotherSizeLabel: "Outro tamanho (opcional)",
    anotherSizePlaceholder: "Por exemplo 10.5cm ou 7.5L",
    adding: "A adicionar…",
    addChosenPotSizes: "Adicionar os tamanhos escolhidos",
    potSizeNoneChosen:
      "Assinale pelo menos um tamanho de vaso, ou escreva o seu.",
    potSizePartialFailed:
      "Não foi possível guardar {name}. Os tamanhos anteriores foram guardados, por isso tente de novo.",
    potSizeFailed: "Não foi possível guardar {name}. Tente de novo.",
    potSizePartialOffline:
      "Não foi possível guardar {name}. Os tamanhos anteriores foram guardados, por isso verifique a ligação e tente de novo.",
    step5Title: "Registe o que tem",
    step5Intro:
      "Comece pelo que tiver à sua frente. Não precisa de registar tudo de uma vez.",
    addSupplierInvoice: "Adicionar uma fatura de fornecedor",
    addSeedPacketByHand: "Adicionar um pacote de sementes à mão",
    addAlreadyGrowing: "Adicionar plantas já em cultivo",
    importSpreadsheet: "Importar de uma folha de cálculo",
    step6Title: "Semeie ou dê entrada ao primeiro lote e imprima a etiqueta",
    step6Intro:
      "Comece o seu primeiro lote de plantas. Depois de guardado, pode imprimir a etiqueta logo a partir da confirmação.",
    startFirstBatch: "Começar o primeiro lote",
    canWaitLead: "Isto pode esperar:",
    canWaitList:
      'contas da equipa, impressora de etiquetas, clientes (adicione-os na primeira venda), o seu logótipo, taxas de IVA, avisos por e-mail, sensores de clima, o mapa e "Perguntar ao Hortiplanner".',
    putAway: "Arrumar isto",
    staffHeading: "Para começar",
    staffBody:
      'Leia a etiqueta de um tabuleiro, ou procure-o por planta ou local. Depois prima o que fez. Se se enganar, prima "Desfazer".',
    staffDismiss: "Percebi, fechar",
    step1IntroPlain: "Aparecem nas suas faturas.",
    notInTheUk: "O nosso viveiro não fica no Reino Unido",
    abroadExplainer:
      "Os passaportes fitossanitários seguem aqui as regras britânicas, por isso não vai precisar deles. Tudo o resto funciona na mesma. Informe-se sobre as regras do seu país para transportar e vender plantas, porque o Hortiplanner não as conhece.",
    turnOffUkPassports: "Desligar os passaportes britânicos",
  },
  complianceBar: {
    whereWeStandAria: "Ponto da situação",
    ownerLoadFailedTitle: "Não foi possível verificar o ponto da situação.",
    ownerLoadFailedBody:
      'Verifique a ligação e tente de novo, ou abra "Ponto da situação".',
    openWhereWeStand: "Abrir Ponto da situação",
    nothingNeedsDoing:
      "Hoje não há nada a fazer em nenhuma das obrigações legais que verificamos. Última verificação: {time}.",
    thingsNeedDoing: {
      one: "Há 1 coisa a fazer hoje",
      other: "Há {count} coisas a fazer hoje",
    },
    englandWalesMeta:
      "Ponto da situação · Regras para a Inglaterra e o País de Gales",
    staffLoadFailedAria: "Verificações fitossanitárias",
    staffLoadFailedTitle:
      "Não foi possível verificar as retenções e verificações fitossanitárias.",
    singleTrayOnHold: "{code} está em retenção fitossanitária",
    multipleTraysOnHold: {
      one: "{count} tabuleiro está em retenção fitossanitária",
      other: "{count} tabuleiros estão em retenção fitossanitária",
    },
    doNotMoveList: "Não mover, vender nem tratar: {list}.",
    openTray: "Abrir {code}",
    benchesDueCheck: {
      one: "1 bancada precisa de verificação fitossanitária",
      other: "{count} bancadas precisam de verificação fitossanitária",
    },
    andMorePlaces: "{names} e mais {count}",
    checkPlantHealth: "Verificar sanidade vegetal",
  },
  inlinePotSize: {
    emptyNotice:
      "Ainda não adicionou tamanhos de vaso. Adicione um aqui, por exemplo 9cm ou 2L, ou continue sem ele.",
    addNow: "Adicionar um tamanho agora",
    commonAria: "Tamanhos de vaso comuns",
    nameLabel: "Nome do tamanho de vaso",
    namePlaceholder: "Por exemplo 9cm ou 2L",
    nameRequired: "Escreva um nome para o tamanho, por exemplo 9cm ou 2L.",
    duplicate: "Já existe um tamanho de vaso com esse nome.",
    saveFailed: "Não foi possível guardar esse tamanho de vaso. Tente de novo.",
    adding: "A adicionar…",
    addButton: "Adicionar tamanho de vaso",
  },
  readLabel: {
    sectionAria: "Ler um pacote de sementes",
    button: "Ler uma fotografia do pacote de sementes",
    onlineHint:
      'A sua fotografia vai para "Perguntar ao Hortiplanner", que lê o pacote e preenche o que consegue, para verificar. Nada dos seus registos é enviado com ela.',
    offlineHint:
      "Ler uma fotografia precisa de rede. Pode na mesma preencher isto à mão.",
    photoAlt: "O pacote de sementes",
    readingStatus: "O Hortiplanner está a ler o pacote.",
    readingBody:
      "O Hortiplanner está a ler o pacote. Costuma demorar uns segundos.",
    stopReading: "Parar a leitura",
    readCompleteStatus: "O pacote foi lido. Compare os dados com a fotografia.",
    heading: "O que diz o pacote",
    checkStockHint:
      "Compare cada um destes dados com a fotografia. Nada fica guardado até guardar o pacote de sementes.",
    checkBatchHint:
      "Compare cada um destes dados com a fotografia. Nada fica guardado até começar o lote.",
    fields: {
      plant: "Planta",
      variety: "Variedade",
      supplier: "Fornecedor",
      supplierPassportNumber: "Número de passaporte do fornecedor",
      lotOrReference: "Lote ou referência",
      sowBy: "Semear até",
      contentsAsPrinted: "Conteúdo",
      seedCount: "Número de sementes",
      price: "Preço",
    },
    priceNotPoundsNote:
      "Não foi possível ler isto como um preço em libras, por isso o custo fica para preencher.",
    unsureNote: "Isto não estava nítido na fotografia. Verifique com cuidado.",
    notFound: "Isto não foi encontrado no pacote.",
    keepWithStock: "Guardar esta fotografia com este pacote de sementes.",
    keepWithBatch: "Guardar esta fotografia com o lote.",
    costUnderCent: "Ler esta fotografia custou menos de 1 cêntimo.",
    costAbout: "Ler esta fotografia custou cerca de {amount}.",
    useDetails: "Usar estes dados",
    takeAnother: "Tirar outra fotografia",
    carryOnWithout: "Continuar sem a fotografia",
    pictureUnusable:
      "Não foi possível usar essa imagem. Tire uma nova fotografia com a câmara.",
    notAPacket:
      "Isso não parece um pacote de sementes, por isso nada foi preenchido. Tire outra fotografia com o lado impresso a encher a imagem, ou preencha à mão.",
    tooHardToRead:
      "A letra dessa fotografia era muito difícil de ler, por isso nada foi preenchido. Tente mais de perto e com boa luz, ou preencha à mão.",
    tooManyThisHour:
      '"Perguntar ao Hortiplanner" foi muito usado nesta hora, por isso ainda não consegue ler outra fotografia. Preencha à mão, ou tente de novo mais tarde.',
    readFailed:
      "Não foi possível ler a fotografia. Tente de novo, ou preencha à mão.",
    stopped:
      "Parou a leitura, por isso nada foi preenchido. Tire outra fotografia, ou preencha à mão.",
  },
  sowBy: {
    legend: "Semear ou usar até, segundo o pacote",
    monthLabel: "Mês",
    noDate: "Sem data",
    yearLabel: "Ano",
    notSet: "Não definido",
  },
  trayLayoutPicker: {
    whatSort: "Que tipo de tabuleiros?",
    helpTopic: "os tabuleiros de sementeira e de alvéolos",
    seedTrays: "Tabuleiros de sementeira",
    moduleTrays: "Tabuleiros de alvéolos",
    howManyCells: "Quantos alvéolos tem cada tabuleiro?",
    cellsInEachTray: "Alvéolos por tabuleiro",
    anotherSize: "Outro tamanho",
    cellsHintRange: "Escreva um número inteiro de 2 a 1,000.",
    cellsHintChoose: "Escolha quantos alvéolos tem cada tabuleiro.",
    howManyTrays: "Quantos tabuleiros?",
    adjustTraysAria: "Ajustar o número de tabuleiros",
    halfTrayFewerAria: "−½, meio tabuleiro a menos",
    halfTrayMoreAria: "+½, meio tabuleiro a mais",
    invalidCount: "Escreva um número inteiro de plantas dentro do disponível.",
    sayHowManyPlants: "Diga quantas plantas vão para estes tabuleiros.",
  },
  cropCard: {
    sharedWithOtherPlants: "partilhado com outras plantas",
    stageTotalsAria: "{name} em cada fase",
    showFewer: "Mostrar menos",
    showMore: "Mostrar mais {count}",
  },
  article: {
    showLess: "Mostrar menos",
    readMore: "Ler mais",
    fromCredit: "De {credit}",
    fromLead: "De",
  },
  plantCard: {
    loadFailed:
      "Não foi possível carregar esta planta. Tente de novo daqui a pouco.",
    opening: "A abrir esta planta…",
    lookupUnavailable:
      "Não foi possível aceder aos dados de plantas na internet, por isso pode faltar alguma coisa.",
    seedPassportRequired:
      "As plantas precisam de um quando são vendidas a uma empresa, encomendadas pela internet, por telefone ou por correio, ou levadas para outro terreno a mais de 10 milhas (16 km) ou com registo próprio. A semente que comprar também tem de chegar com um, e precisa de outro se a vender a uma empresa, ou pela internet, por telefone ou por correio.",
    seedPassportReview:
      "As plantas precisam de um quando são vendidas a uma empresa, encomendadas pela internet, por telefone ou por correio, ou levadas para outro terreno a mais de 10 milhas (16 km) ou com registo próprio. Verifique se a semente comprada precisa de um passaporte do fornecedor.",
    seedPassportNotSeed:
      "As plantas precisam de um quando são vendidas a uma empresa, encomendadas pela internet, por telefone ou por correio, ou levadas para outro terreno a mais de 10 milhas (16 km) ou com registo próprio. A semente não precisa.",
    facts: {
      family: "Família",
      nativeToUk: "Nativa do Reino Unido",
      category: "Categoria",
      position: "Exposição",
      watering: "Rega",
      hardiness: "Resistência ao frio",
      xylellaHost: "Hospedeira de Xylella",
      ukPlantPassport: "UK Plant Passport",
      protectedVariety: "Variedade protegida",
    },
    helpTopics: {
      xylellaHost: "Hospedeira de Xylella",
      ukPlantPassport: "UK Plant Passport",
      protectedVariety: "variedade protegida",
    },
    nativeYes: "Sim",
    nativeNo: "Não, introduzida",
    xylellaNotMarked: "Ainda não indicado",
    savingPhoto: "A guardar a fotografia…",
    changePhoto: "Mudar fotografia",
    addPhoto: "Adicionar uma foto",
    hidingPhoto: "A ocultar…",
    hideWrongPhoto: "Ocultar fotografia errada",
    showingPhoto: "A mostrar…",
    showOnlinePhoto: "Mostrar fotografia da internet",
    photoNowMain: "A sua fotografia é agora a imagem principal desta planta.",
    hideOnlineFailed:
      "Não foi possível ocultar a fotografia da internet. Tente de novo.",
    showOnlineFailed:
      "Não foi possível voltar a mostrar a fotografia da internet. Tente de novo.",
    onlinePhotoHidden:
      "A fotografia da espécie na internet está oculta. Adicione a sua quando quiser.",
    onlinePhotoShowing:
      "A fotografia da espécie na internet voltou a aparecer.",
    photoChangeOffline:
      "Não foi possível guardar essa alteração. Verifique a ligação e tente de novo.",
    speciesUpdated:
      "Dados da espécie na internet atualizados. O nome botânico e os cuidados que guardou mantêm-se.",
    matchFailed: "Não foi possível associar essa planta. Tente de novo.",
    productionLoadFailed:
      "Não foi possível carregar os tabuleiros com esta planta. Tente de novo.",
    growingNowCount: {
      one: "Em cultivo agora (1 tabuleiro)",
      other: "Em cultivo agora ({count} tabuleiros)",
    },
    seedStockLoadFailed:
      "Não foi possível carregar as sementes desta planta no armazém. Tente de novo.",
    inSeedStore: "No Armazém de sementes",
    startBatch: "Começar um lote",
    growingNotesHeading: "Notas de cultivo",
    addGrowingNoteLabel: "Adicionar uma nota de cultivo",
    addNoteButton: "Adicionar nota",
    noteEmptyError: "Escreva primeiro alguma coisa.",
    noNotesYet: "Ainda não há notas. Acrescente o que aprendeu ao cultivá-la.",
    aboutThisPlant: "Sobre esta planta",
    growingIt: "Como se cultiva",
    matchSpecificSpecies: "Associar a uma espécie concreta",
    findPlantDetails: "Procurar os dados desta planta",
    genusUpgradeHint:
      "Esta planta está ligada a um género ou a um nome botânico incompleto. Escolha abaixo a espécie exata, para que as etiquetas e os registos tenham o nome certo.",
    searchForThisPlant: "Procurar esta planta",
    wrongOnlineDetails: "Dados da internet ou espécie errados?",
    rematchHint:
      'Se a descrição, a árvore de famílias ou a fotografia da internet forem de outra planta, procure abaixo a espécie certa. O nome botânico e os cuidados que guardou ficam como estão. Se for preciso, mude-os em "Alterar os dados desta planta".',
    updatingSpecies: "A atualizar os dados da espécie na internet…",
    searchRightSpecies: "Procurar a espécie certa",
    heroOnlinePhoto: "Fotografia da espécie na internet",
    heroOnlinePhotoCredit: "Fotografia da espécie na internet · {credit}",
  },
  plantPhotos: {
    kinds: {
      Flower: "Flor",
      Foliage: "Folhagem",
      Habit: "Planta inteira",
      Label: "Etiqueta",
      Other: "Outra coisa",
    },
    fallbackKind: "Foto",
    altCaption: "{plant}: {caption}",
    altKind: "{plant}: {kind}",
    problems: {
      maxReached:
        "Esta planta já tem 30 fotografias, que é o máximo. Remova uma de que já não precise antes de adicionar outra.",
      tooBig:
        "Essa fotografia é demasiado grande. Experimente uma mais pequena.",
      notAPhoto:
        "Não foi possível guardar porque não é uma fotografia. Escolha uma fotografia.",
      offline:
        "Não foi possível guardar essa fotografia. Verifique a ligação e tente de novo.",
      generic: "Não foi possível guardar essa fotografia. Tente de novo.",
    },
    heading: "Fotografias desta planta",
    loadError: "Não foi possível carregar as fotografias da planta.",
    offlineNotice:
      "Não é possível mostrar as fotografias sem ligação. O resto da página continua a funcionar.",
    emptyHidden:
      'A fotografia da espécie na internet está oculta para esta planta. Adicione uma fotografia abaixo, ou escolha "Mostrar fotografia da internet" em cima para a recuperar.',
    emptyUsingOnline:
      "Ainda ninguém adicionou uma fotografia desta planta, por isso a imagem em cima vem da internet. Adicione uma e passa a ser usada essa.",
    emptyNone:
      "Ainda não há fotografias desta planta. Adicione uma abaixo para que todos a reconheçam.",
    stripAria: "Fotografias de {plant}",
    mainPictureBadge: "{kind} · Imagem principal",
    addLegend: "Adicionar uma foto",
    saving: "A guardar a foto…",
    fromBatchesHeading: "Fotografias dos seus lotes",
    fromBatchesAria: "Fotografias dos lotes de {plant}",
    batchPhotoAlt: "{plant}, lote {code}",
    batchLabel: "Lote {code}",
    batchLabelWithStage: "Lote {code} · {stage}",
    dialogAria: "Fotografia de {plant}",
    captionLabel: "O que mostra esta fotografia? (Pode deixar em branco.)",
    kindLabel: "Tipo de fotografia",
    saveCaptionButton: "Guardar a legenda e o tipo",
    captionSaved: "A legenda e o tipo foram guardados.",
    captionSaveFailed:
      "Não foi possível guardar a legenda. Feche a fotografia e tente de novo.",
    captionSaveOffline:
      "Não foi possível guardar a legenda. Verifique a ligação e tente de novo.",
    isMainNotice: "Esta é a imagem principal da planta.",
    useAsMain: "Usar como imagem principal",
    makeMainFailed:
      "Não foi possível torná-la a imagem principal. Tente de novo.",
    makeMainOffline:
      "Não foi possível torná-la a imagem principal. Verifique a ligação e tente de novo.",
    removeOnlyConfirm:
      "Remover esta fotografia? É a única desta planta e não é possível recuperá-la.",
    removeMainConfirm:
      "Remover esta fotografia? É a imagem principal da planta, por isso a mais recente das outras ocupa o lugar dela. Não é possível recuperá-la.",
    removeConfirm: "Remover esta foto? Não pode ser recuperada.",
    removeButton: "Remover esta foto",
    removeFailed: "Não foi possível remover essa fotografia. Tente de novo.",
    removeOffline:
      "Não foi possível remover essa fotografia. Verifique a ligação e tente de novo.",
  },
  plantSearch: {
    defaultLabel: "O que vai plantar?",
    placeholder: "Alfazema, dedaleira…",
    searching: "A procurar nas listas de plantas…",
    onlineUnavailable:
      "Não é possível aceder agora às listas de plantas na internet, por isso só aparecem as plantas guardadas.",
    yourPlants: "As suas plantas",
    recentPlants: "Plantas recentes",
    inYourSeedStore: "No seu Armazém de sementes",
    unlinkedPacketBadge: "Ainda sem ligação a uma planta",
    otherPlants: "Outras plantas",
    genusOnly: "Só o género",
    nothingFound: 'Nada encontrado para "{query}".',
    addByHand: "Não aparece? Adicione-a à mão",
    commonNameLabel: "Nome comum",
    commonNameRequired: "Escreva um nome comum para esta planta.",
    varietyLabel: "Variedade (se houver)",
    botanicalNameLabel: "Nome botânico (se souber)",
    addThisPlant: "Adicionar esta planta",
    searchInstead: "Procurar em vez disso",
  },
  plantCreation: {
    conditionalHerbVatNote:
      "A alfazema, o loureiro, a camomila, o hissopo e a erva-cidreira só têm taxa zero quando cultivados e vendidos como ervas de cozinha em vasos individuais com menos de 2 litros, e o loureiro também não pode ter mais de 50 cm de altura nem estar podado ou moldado. Fale com o seu contabilista se os vende como ornamentais, em vasos maiores ou como loureiro mais alto ou moldado.",
  },
  familyTree: {
    ranks: {
      kingdom: "Reino",
      phylum: "Filo",
      class: "Classe",
      order: "Ordem",
      family: "Família",
      genus: "Género",
      species: "Espécie",
    },
    heading: "Árvore de famílias",
    loading: "A procurar a árvore de famílias…",
    loadFailed:
      "Não foi possível carregar agora a árvore de famílias. O resto da página continua a funcionar.",
    unlinkedManage:
      'Esta planta ainda não está associada a uma espécie, por isso não podemos mostrar a árvore de famílias. Procure-a abaixo, em "Procurar os dados desta planta".',
    unlinkedStaff:
      "Esta planta ainda não está associada a uma espécie, por isso não podemos mostrar a árvore de famílias. O proprietário pode associá-la nesta página.",
    unavailable:
      "Não é possível aceder agora aos dados de plantas na internet, por isso ainda falta a árvore de famílias. Volte a ver mais tarde.",
    noClassification:
      "Não encontrámos esta planta na classificação da internet, por isso não há árvore de famílias para mostrar.",
    introWithRelatives:
      "É este o lugar da planta entre as outras. Nos ramos estão as suas parentes no viveiro.",
    introNoRelatives:
      "É este o lugar da planta entre as outras, dos grupos mais amplos até à própria planta.",
    thisPlant: "Esta planta",
    hideBroader: "Ocultar os grupos mais amplos",
    showBroader: "Mostrar os grupos mais amplos",
    broaderAria: "Os grupos mais amplos, a partir de: {rank}",
    treeAria:
      "Árvore de famílias a partir de: {rank}, até esta planta e às suas parentes no viveiro",
    hidePlantsOfSpecies: {
      one: "Ocultar a única planta desta espécie",
      other: "Ocultar as {count} plantas desta espécie",
    },
    showPlantsOfSpecies: {
      one: "Mostrar a única planta desta espécie",
      other: "Mostrar as {count} plantas desta espécie",
    },
    hidePlantsInRank: {
      one: "Ocultar a única planta deste grupo ({rank})",
      other: "Ocultar as {count} plantas deste grupo ({rank})",
    },
    showPlantsInRank: {
      one: "Mostrar a única planta deste grupo ({rank})",
      other: "Mostrar as {count} plantas deste grupo ({rank})",
    },
    showFirstOfSpecies: "Mostrar só as primeiras {count} plantas desta espécie",
    showAllOfSpecies: "Mostrar todas as {count} plantas desta espécie",
    showFirstInRank:
      "Mostrar só as primeiras {count} plantas deste grupo ({rank})",
    showAllInRank: "Mostrar todas as {count} plantas deste grupo ({rank})",
    matchedToHigherRank:
      "Esta planta não está associada a uma só espécie, por isso a árvore de famílias para neste nível: {rank}.",
    noRelativesAtNursery:
      "Ainda não há mais nada no viveiro aparentado com esta planta.",
    noRelativesInFamily: "Ainda não há mais nada no viveiro desta família.",
    hideDistant: "Ocultar as parentes mais afastadas",
    showDistant: {
      one: "Mostrar uma parente mais afastada",
      other: "Mostrar {count} parentes mais afastadas",
    },
    credits:
      "A classificação é da GBIF Backbone Taxonomy, partilhada com a licença CC BY 4.0. Os nomes comuns são do iNaturalist.",
    seeGbif: "Ver a GBIF Backbone Taxonomy",
    goToINaturalist: "Ir para o iNaturalist",
  },
  batchWhere: {
    heading: "Onde está",
    noPlaceRecorded: "Nenhum local registado",
    loadFailed:
      "Não foi possível carregar agora onde estão os tabuleiros deste lote. Tente de novo.",
    placesFromDevice:
      "Não foi possível carregar agora os locais mais recentes, por isso estes são os últimos guardados neste dispositivo.",
    chooseDestination: "Escolha para onde vai.",
    movedWaiting: "{code} movido para {place}",
    movedDone: "{code} movido para {place}.",
    moveToLabel: "Mover para",
    choosePlaceholder: "Escolher…",
    moveIt: "Mover",
    move: "Mover",
    savedStraightAway: "O movimento é guardado de imediato.",
  },
  healthCheck: {
    titles: {
      step1: "Onde vai fazer a verificação?",
      step2: "O que encontrou?",
      step3: "Verificar e guardar",
    },
    helpTopic: "a verificação fitossanitária",
    choices: {
      Clear: "Sem problemas",
      MinorProblem: "Problema ligeiro",
      Suspected:
        "Suspeito de uma praga ou doença grave de comunicação obrigatória",
    },
    shortChoices: {
      Clear: "Sem problemas",
      MinorProblem: "Problema ligeiro",
      Suspected: "Suspeita de praga grave",
    },
    changeTrayAria: "Alterar {code}",
    needsNoteTag: "Precisa de nota",
    everyTrayLegend: "Todos os tabuleiros de uma vez",
    everyTrayCaption:
      "Dê a mesma resposta a todos os tabuleiros e depois mude os que forem diferentes.",
    sharedNoteLabel: "Uma nota para cada tabuleiro que ainda não a tenha",
    sharedNotePlaceholder: "Por exemplo, pulgões em toda a bancada",
    useSharedNoteButton: {
      one: "Usar esta nota em 1 tabuleiro",
      other: "Usar esta nota em {count} tabuleiros",
    },
    typeNoteFirst: "Escreva primeiro uma nota em cima.",
    eachTrayLegend: "O que encontrou em cada tabuleiro",
    trayGroupAria: "O que encontrou em {code}",
    whatDidYouSee: "O que viu em {code}?",
    minorPlaceholder: "Por exemplo, pulgões nos rebentos novos",
    suspectedPlaceholder:
      "Por exemplo, folhas queimadas nas margens em várias plantas",
    scanNotFound:
      "Não encontrámos nenhum local com tabuleiros para essa etiqueta. Verifique a etiqueta ou escolha um local abaixo.",
    missingNoteOnTray: "Escreva o que encontrou neste tabuleiro.",
    missingNotesSummary: "Escreva o que encontrou em {trays}.",
    loadFailed:
      "Não foi possível carregar os locais e os tabuleiros. Verifique a rede e tente de novo.",
    loading: "Estamos a procurar os locais e os tabuleiros.",
    noPlacesWithTrays:
      "Nenhum dos seus locais tem tabuleiros, por isso ainda não há nada para verificar. Mova um tabuleiro para um local e comece de novo a verificação.",
    choosePlacesIntro:
      "Escolha os locais que vai verificar. Cada um inclui os tabuleiros dos locais que tem dentro.",
    wholeSiteWarning:
      "Escolheu um terreno inteiro. Verificar uma estufa, um túnel ou uma bancada de cada vez facilita ver bem cada tabuleiro.",
    scanPlaceLabel: "Ler a etiqueta de um local",
    placeCodePlaceholder: "Código do local",
    addPlaceButton: "Adicionar este local",
    findPlaceLabel: "Sem etiqueta? Procure um local",
    placeNamePlaceholder: "Nome do local",
    placesLegend: "Locais com tabuleiros",
    dueHeading: "A precisar de verificação",
    otherPlacesHeading: "Outros locais",
    tickAllDue: "Marcar todos",
    untickAllDue: "Desmarcar todos",
    traysDue: {
      one: "{count} tabuleiro por verificar",
      other: "{count} tabuleiros por verificar",
    },
    includedWithParent: "Incluído com {parent}.",
    inParent: "Em {parent}",
    traysCount: {
      one: "{count} tabuleiro",
      other: "{count} tabuleiros",
    },
    noMatchingPlace: 'Nenhum local com tabuleiros corresponde a "{query}".',
    checkingInPlaces: {
      one: "Vai verificar 1 tabuleiro em {places}.",
      other: "Vai verificar {count} tabuleiros em {places}.",
    },
    existingHoldNote:
      "Um tabuleiro já em retenção fitossanitária continua retido até o proprietário registar a autorização do inspetor na página desse tabuleiro.",
    guideSummary: "O que procurar numa verificação fitossanitária",
    guideBody:
      "Veja a página inferior das folhas, os caules e as pontas: murchidão, folhas queimadas, ramos secos, galhas, cochonilhas, mosca-branca, tripes ou manchas invulgares. Em hospedeiras de Xylella de alto risco (como alfazema, alecrim, oliveira, loendro e Polygala), esteja atento a queimaduras e ramos secos e procure cigarrinhas-da-espuma.",
    guideScorchAlt: "Queimadura nas margens de folhas de loendro",
    guideScorchCaption: "Folhas queimadas",
    guideDiebackAlt: "Ramos secos numa oliveira",
    guideDiebackCaption: "Ramos secos",
    guideSpittlebugAlt: "Cigarrinha-da-espuma num caule",
    guideSpittlebugCaption: "Cigarrinha-da-espuma (vetor)",
    noTraysInChosen: "Não há tabuleiros para verificar nos locais escolhidos.",
    reviewAria: "O que encontrou",
    suspectedLabel:
      "Suspeita de praga ou doença grave de comunicação obrigatória:",
    minorLabel: "Problema ligeiro:",
    lookedAtPlantsCheckbox: "Vi as plantas destes locais.",
    aphaOwnerNotice: {
      one: "O tabuleiro que comunica fica em retenção fitossanitária. Mantenha as plantas isoladas. Não as mova, venda nem trate sem instruções da APHA. Comunique já à APHA o que encontrou, pelo 0300 1000 313.",
      other:
        "Os {count} tabuleiros que comunica ficam em retenção fitossanitária. Mantenha as plantas isoladas. Não as mova, venda nem trate sem instruções da APHA. Comunique já à APHA o que encontrou, pelo 0300 1000 313.",
    },
    aphaGuidanceLink: "Ir às orientações de comunicação da APHA",
    aphaStaffNotice: {
      one: "O tabuleiro que comunica fica em retenção fitossanitária. Mantenha as plantas isoladas. Não as mova, venda nem trate, e avise já o proprietário para que comunique à APHA pelo 0300 1000 313.",
      other:
        "Os {count} tabuleiros que comunica ficam em retenção fitossanitária. Mantenha as plantas isoladas. Não as mova, venda nem trate, e avise já o proprietário para que comunique à APHA pelo 0300 1000 313.",
    },
    cancelWithFindings:
      "Se sair agora, o que anotou não fica guardado. Rejeitar esta verificação?",
    cancelEmpty:
      "Ainda não foi guardado nada. Sair desta verificação fitossanitária?",
    keepChecking: "Continuar a verificar",
    discardCheck: "Rejeitar verificação",
    saveCheckButton: {
      one: "Guardar a verificação de 1 tabuleiro",
      other: "Guardar a verificação de {count} tabuleiros",
    },
    savingCheckStatus: "Estamos a guardar a verificação.",
    checkingCountStatus: {
      one: "Vai verificar 1 tabuleiro.",
      other: "Vai verificar {count} tabuleiros.",
    },
    choosePlaceStatus: "Escolha pelo menos um local para continuar.",
    confirmLookedStatus:
      "Assinale a caixa em cima para confirmar que viu as plantas antes de guardar.",
    trayNotFoundError:
      "Este tabuleiro não foi encontrado. Pode ter sido esvaziado ou movido desde que a lista abriu.",
    traySaveFailedError:
      "Não foi possível guardar a verificação deste tabuleiro. Verifique a nota e tente de novo.",
    trayOfflineError:
      "Não há ligação, por isso este tabuleiro ainda não foi guardado.",
    resultSaved: {
      one: "A verificação fitossanitária foi guardada para 1 tabuleiro.",
      other:
        "A verificação fitossanitária foi guardada para {count} tabuleiros.",
    },
    resultMinor: {
      one: "Foi anotado um problema ligeiro.",
      other: "Foram anotados {count} problemas ligeiros.",
    },
    resultHeldOwner: {
      one: "1 tabuleiro está agora em retenção fitossanitária, por isso comunique-o à APHA pelo 0300 1000 313.",
      other:
        "{count} tabuleiros estão agora em retenção fitossanitária, por isso comunique-os à APHA pelo 0300 1000 313.",
    },
    resultHeldStaff: {
      one: "1 tabuleiro está agora em retenção fitossanitária, por isso avise já o proprietário para que comunique à APHA.",
      other:
        "{count} tabuleiros estão agora em retenção fitossanitária, por isso avise já o proprietário para que comunique à APHA.",
    },
    resultLeft: {
      one: "Não foi possível guardar 1 tabuleiro, que continua na lista. Tente de novo quando houver rede.",
      other:
        "Não foi possível guardar {count} tabuleiros, que continuam na lista. Tente de novo quando houver rede.",
    },
    summaryAllClear: {
      one: "1 tabuleiro verificado: sem problemas.",
      other: "{count} tabuleiros verificados: todos sem problemas.",
    },
    summaryWithFindings: {
      one: "1 tabuleiro verificado: {findings}.",
      other: "{count} tabuleiros verificados: {findings}.",
    },
    summaryClearPart: "{count} sem problemas",
    summaryMinorPart: {
      one: "1 problema ligeiro ({details})",
      other: "{count} problemas ligeiros ({details})",
    },
    summarySuspectedPart: {
      one: "1 suspeita de praga ou doença grave de comunicação obrigatória ({details})",
      other:
        "{count} suspeitas de pragas ou doenças graves de comunicação obrigatória ({details})",
    },
    findingOnTraysCount: {
      one: "{note} em 1 tabuleiro",
      other: "{note} em {count} tabuleiros",
    },
    findingOnLabels: "{note} em {labels}",
  },
  linkBatch: {
    steps: {
      chooseSource: "Escolher a origem",
      pickPacketOrInvoice: "Escolher pacote ou fatura",
      chooseInvoiceLine: "Escolher linha da fatura",
      chooseSeedPacket: "Escolher pacote de sementes",
      details: "Dados",
      amountAndDetails: "Quantidade e dados",
      checkAndLink: "Verificar e ligar",
    },
    sectionAria: "Ligar a origem do lote {code}",
    heading: "Ligar o lote {code}",
    intro:
      "{plant} · Ligue este lote ao seu pacote no Armazém de sementes ou à sua fatura de fornecedor, para manter juntos os custos e os dados do passaporte.",
    stepsAria: "Passos para ligar o lote",
    loading: "A carregar o Armazém de sementes e as faturas de fornecedor…",
    batchLoadFailed:
      "Não foi possível carregar agora os dados deste lote. Tente de novo.",
    step1Heading: "De onde veio este lote?",
    seedStoreTitle: "Armazém de sementes",
    seedStoreDescription:
      "Ligue este tabuleiro a um pacote ou lote que já esteja no Armazém de sementes. O custo e a quantidade que resta são atualizados automaticamente.",
    invoiceLineTitle: "Linha da fatura de fornecedor",
    invoiceLineBoughtInDescription:
      "Ligue estas plantas compradas diretamente à linha da fatura de fornecedor.",
    invoiceLineSeedDescription:
      "Ligue diretamente a uma linha de uma fatura de sementes antiga que não esteja no Armazém de sementes.",
    step2SeedHeading: "Escolha o pacote de sementes",
    step2InvoiceHeading: "Escolha a linha da fatura de fornecedor",
    filterLabel: "Filtrar",
    filterSeedPlaceholder: "Procure por planta, fornecedor ou lote",
    filterInvoicePlaceholder: "Procure por fornecedor, referência ou artigo",
    stockLoadFailed:
      "Não foi possível carregar agora o Armazém de sementes. Tente de novo.",
    noMatchingStock:
      "Não há pacotes de {plant} no Armazém de sementes. Adicione primeiro a fatura de fornecedor ou o pacote de sementes e volte aqui.",
    stockBoughtMeta: "{remaining} · comprado: {bought}",
    lotSuffix: "Lote {reference}",
    purchasesLoadFailed:
      "Não foi possível carregar agora as faturas de fornecedor. Tente de novo.",
    noMatchingLines:
      "Nenhuma linha de fatura corresponde. Confirme que a fatura foi registada com o tipo de artigo certo.",
    netCostMeta: "{amount} sem IVA",
    step3InvoiceHeading: "Confirmar os dados",
    step3SeedHeading: "Confirmar a quantidade e os dados",
    seedUsedLabel:
      "Quanta semente foi usada neste lote? (opcional, unidade: {unit})",
    derivedFromSowing:
      "Calculado pela sementeira deste lote ({summary}). Mude se for preciso.",
    seedsCountFallback: {
      one: "1 semente",
      other: "{count} sementes",
    },
    allLeftPreset: "Tudo o que resta ({amount})",
    halfLeftPreset: "Resta metade ({amount})",
    notSure: "Não sei",
    fillMissingDetailsLabel:
      "Preencher neste lote o fornecedor, o lote/referência ou a data limite de sementeira em falta, com os dados da origem ligada.",
    replaceSupplierLabel:
      "Trocar o fornecedor atual deste lote por {supplier}, como nesta fatura.",
    step4Heading: "Verifique antes de ligar",
    batchFact: "Lote",
    seedPacketFact: "Pacote de sementes",
    amountUsedFact: "Quantidade usada",
    amountNotSpecified: "Não indicada (a quantidade não muda)",
    supplierInvoiceFact: "Fatura de fornecedor",
    invoiceLineFact: "Linha da fatura",
    fillMissingFact: "Preencher os dados em falta",
    keepBatchAsIs: "Não, manter o lote como está",
    historyNote:
      "Esta ligação fica no histórico de correções do lote, para que o rastreio e os dados do passaporte estejam completos.",
    linking: "A ligar…",
    linkThisBatch: "Ligar este lote",
    onlySeedBatches:
      "Só os lotes de semente podem ser ligados ao Armazém de sementes.",
    onlyOwnerInvoice:
      "Só o proprietário pode ligar diretamente a uma fatura de fornecedor.",
    chooseSeedPacketFirst: "Escolha um pacote de sementes antes de continuar.",
    chooseInvoiceLineFirst:
      "Escolha uma linha da fatura de fornecedor antes de continuar.",
    positiveAmountError:
      "Escreva uma quantidade usada maior do que zero (pelo menos 0.001), ou deixe em branco se não souber.",
    onlyAmountLeft: {
      one: "Nesse registo do Armazém de sementes só resta isto: {amount}.",
      other: "Nesse registo do Armazém de sementes só resta isto: {amount}.",
    },
    linkedSeedDone: "O lote {code} já está ligado ao Armazém de sementes.",
    linkedInvoiceDone: "O lote {code} já está ligado à fatura de fornecedor.",
    refusals: {
      AlreadyLinked: "Este lote já está ligado a uma origem.",
      CuttingsCannotLink:
        "Os lotes de estacas vêm de uma planta-mãe e não podem ser ligados ao Armazém de sementes nem a uma fatura de fornecedor.",
      SeedProvenanceCycle:
        "Escolha semente colhida de outro lote. Esta foi colhida deste lote ou de um que nasceu dele.",
      PlantMismatch:
        "Esse pacote de sementes é de uma planta diferente da deste lote.",
      SeedStockDiscarded:
        "Esse pacote de sementes está marcado como deitado fora e não pode ser ligado.",
      ExceedsRemainingSeed:
        "Essa quantidade é maior do que a que resta no Armazém de sementes. Escreva uma menor ou deixe em branco.",
      UseSeedStock:
        "Essa linha da fatura já tem um pacote no Armazém de sementes. Ligue antes ao Armazém de sementes.",
      SourceKindMismatch:
        "Essa origem não corresponde ao início deste lote, de semente ou comprado.",
      SupplierMismatch:
        "Este lote tem agora outro fornecedor. Assinale a caixa para usar o da fatura, ou escolha a fatura de fornecedor certa.",
      generic: "Não foi possível ligar agora este lote. Tente de novo.",
    },
  },
  supplierRegistrations: {
    passportLabel: "Número de passaporte fitossanitário de {supplier}",
    passportPlaceholder: "GB 123456",
    otherLabel: "Outros números de registo",
    otherPlaceholder: "Normas de sementes: 12345",
    savedStraightAway: "Ficam guardados de imediato para {supplier}.",
    saveNumbers: "Guardar números",
    passportSummary: "Número de passaporte {number}.",
    noneYet: "Ainda não há números de registo de {supplier}.",
    changeNumbers: "Alterar números",
    addNumbers: "Adicionar números",
    saveFailed: "Não foi possível guardar os números. Encurte-os.",
    saveOffline: "Não foi possível guardar os números. Verifique a ligação.",
  },
  seedPlantPicker: {
    defaultLabel: "Planta",
    defaultSearchLabel:
      "Procure nas suas plantas ou adicione uma das listas de plantas",
    matchedPlantFallback: "Planta associada",
    keepCurrentPlant: "Manter a planta atual",
    changePlant: "Alterar planta",
    archivedHint:
      "Estava ligado a {name}, que está arquivada. Escolha abaixo uma planta ativa ou deixe sem associação.",
    addingToCatalogue: "A adicionar a planta ao seu catálogo…",
    confirmNewTitle: "Confirme os dados desta nova planta",
    loadingSuggestions: "A procurar sugestões de cultivo…",
    suggestionsFound:
      "Há sugestões de cultivo, que ficam guardadas com esta planta.",
    commonNameLabel: "Nome comum",
    commonNameRequired: "Escreva um nome comum para esta planta.",
    varietyLabel: "Variedade (opcional)",
    varietyPlaceholder: "p. ex., Mammoth Mixed",
    botanicalLabel: "Nome botânico (opcional)",
    botanicalPlaceholder: "p. ex., Lathyrus odoratus",
    categoryLabel: "Categoria (opcional)",
    categoryPlaceholder: "p. ex., anual, vivaz, hortícola",
    vatRateLabel: "Taxa de IVA na venda",
    vatStandard: "Taxa normal",
    vatReduced: "Taxa reduzida",
    vatZero: "Sem IVA (taxa zero)",
    addAndSelect: "Adicionar e escolher a planta",
    backToSearch: "Voltar à pesquisa",
    archivedConflict:
      "Essa planta está arquivada na sua lista. Peça ao proprietário que a restaure, ou escolha outra.",
    addSpeciesFailed:
      "Não foi possível adicionar agora essa planta. Tente de novo.",
    alreadyOnList:
      "Essa planta já está na sua lista. Volte à pesquisa e escolha-a.",
    saveManualFailed:
      "Não foi possível guardar essa planta. Verifique o nome e tente de novo.",
  },
  editBatch: {
    title: "Editar o lote {code}",
    checkTitle: "Verificar as alterações",
    stepsAria: "Passos para editar o lote",
    steps: {
      step1: "Dados principais do lote",
      step2: "Data de início e quantidade",
      step3: "Fornecedor, lote e origem",
      step4: "Verificar alterações",
    },
    sources: {
      SeedLot: "Semente",
      BoughtIn: "Comprado",
      Cuttings: "Estacas",
    },
    whenAsked: {
      SeedLot: "Quando foram semeadas?",
      BoughtIn: "Quando chegaram?",
      Cuttings: "Quando foram cortadas as estacas?",
    },
    whenAskedRoughly: {
      SeedLot: "Quando foram semeadas, mais ou menos?",
      BoughtIn: "Quando chegaram, mais ou menos?",
      Cuttings: "Quando foram cortadas as estacas, mais ou menos?",
    },
    changes: {
      plant: "Planta",
      source: "Origem",
      started: "Começadas",
      howMany: "Quantas",
      supplier: "Fornecedor",
      lotOrReference: "Lote ou referência",
      motherPlant: "Planta-mãe",
      seedSown: "Semente semeada",
      sowBy: "Semear até",
      originCountry: "País de origem",
      seedUsed: "Semente usada",
      purpose: "Finalidade",
      notKnown: "Desconhecido",
      notSet: "Não definido",
    },
    thisBatchFallback: "este lote",
    notFound: "Não foi encontrado esse lote.",
    loadFailed: "Não foi possível carregar agora esse lote. Tente de novo.",
    lookupFailedPlants:
      "Não foi possível carregar as plantas deste lote, por isso não é possível editar até carregarem.",
    lookupFailedSuppliers:
      "Não foi possível carregar os fornecedores deste lote, por isso não é possível editar até carregarem.",
    lookupFailedBoth:
      "Não foi possível carregar as plantas e os fornecedores deste lote, por isso não é possível editar até carregarem.",
    suppliersRefreshFailed:
      "Não foi possível atualizar agora os fornecedores. Tente de novo.",
    suppliersRefreshOffline:
      "Não foi possível atualizar agora os fornecedores. Verifique a ligação e tente de novo.",
    latestCheckFailed:
      "Não foi possível verificar agora os dados mais recentes do lote. Tente de novo.",
    step1Intro:
      "Mude a planta ou o início deste lote, mova os tabuleiros ou adicione fotografias do pacote e da etiqueta. As fotografias e os movimentos são guardados de imediato.",
    photosSavedNote: "As fotografias são guardadas assim que são tiradas.",
    plantLabel: "Planta",
    otherWorkRecordedSource:
      "Desde então foi registado mais trabalho nestas plantas, por isso já não é possível mudar como começaram.",
    motherPlantLockedSource:
      "Estas estacas estão ligadas a uma planta-mãe, por isso não é possível mudar a planta nem como começaram.",
    uncountedLockedSource:
      "Estas sementes foram semeadas sem contar, por isso não é possível mudar aqui como começaram.",
    purposeLegend: "Para que são estas plantas?",
    step2Intro:
      "Corrija quando começou este lote e com quantas sementes ou plantas.",
    howMuchSeedLegend: "Quanta semente foi usada?",
    aboutHowManySeedsLabel: "Número aproximado de sementes",
    gramsOfSeedLabel: "Gramas de semente",
    wholePacketsLabel: "Quantos pacotes inteiros? (opcional)",
    packetSaysLabel: "O que diz o pacote? (opcional)",
    sownWithoutCountingNote:
      "Foram semeadas sem contar, por isso o número vem da contagem quando germinarem ou forem repicadas.",
    quantityWillClearWarning:
      "A quantidade do tabuleiro ({quantity}) desaparece, e ele aparece como não contado até alguém o contar.",
    iDontKnow: "Não sei",
    howManySeedsWentIn: "Quantas sementes foram usadas",
    howManyToStartWith: "Quantas no início",
    otherWorkUncountedHint:
      "Desde a sementeira foi registado mais trabalho nestas plantas, por isso o dia da sementeira só pode ser antecipado. Ainda pode acertar quanta semente foi usada e quanta saiu do Armazém de sementes.",
    otherWorkStartedWithHint:
      'Este lote começou com {quantity}. Desde então foi registado mais trabalho, por isso o dia só pode ser antecipado, e o início e o número ficam como estão. Use "Contar" para corrigir o número.',
    otherWorkUnknownDateHint:
      'Este lote foi registado com {quantity}. Desde então foi registado mais trabalho, por isso o início e o número ficam como estão. Use "Contar" para corrigir o número.',
    noStartEventHint:
      "Este lote não começou com uma sementeira, uma chegada ou estacas, por isso não é possível mudar aqui o início, o dia e o número.",
    usedFromSeedStoreLabel: "Usado do Armazém de sementes ({unit})",
    leaveBlankIfNotSure: "Deixe em branco se não souber",
    currentSeedBalance: "Resta agora no Armazém de sementes: {balance}.",
    wholePacketPreset: "Pacote inteiro ({amount})",
    halfPacketPreset: "Meio pacote (0.5)",
    notSure: "Não sei",
    step3CuttingsIntro:
      "Registe a planta-mãe e o país de origem para o rastreio deste lote.",
    step3OtherIntro:
      "Registe o fornecedor, o lote ou referência, a data limite de sementeira e o país de origem, para poder rastrear este lote mais tarde.",
    motherPlantLockedNote:
      "Estas estacas vieram de {mother} e continuam com essa planta-mãe.",
    motherPlantLabel: "Planta-mãe",
    supplierLabel: "Fornecedor",
    notListed: "Não está na lista",
    lotOrReferenceLabel: "Lote ou referência",
    lotOrReferenceHint:
      "Copie o número de lote do pacote para poder seguir a origem da semente se houver algum problema.",
    originCountryLabel: "País de origem",
    somewhereElse: "Outro sítio…",
    originCountryHint:
      "É onde a semente ou as plantas foram produzidas. Está no pacote ou na etiqueta do fornecedor.",
    twoLetterCodeLabel: "Código de país de duas letras, como NL",
    boughtInNeedsSupplier:
      "As plantas compradas precisam do fornecedor, para as poder rastrear mais tarde.",
    notLinkedHeading:
      "Ainda não ligado ao Armazém de sementes nem a uma fatura de fornecedor",
    notLinkedBody:
      "Ligue este lote ao pacote no Armazém de sementes ou à fatura de fornecedor para preencher o custo e a proveniência.",
    sayWhereItCameFrom: "Indicar de onde veio",
    skipOptionalDetails: "Saltar os dados opcionais",
    checkTheChanges: "Verificar as alterações",
    nothingChanged: "Nada mudou.",
    onlyPhotosChanged: {
      one: "A fotografia foi guardada. Nada mais mudou.",
      other: "As fotografias foram guardadas. Nada mais mudou.",
    },
    backToBatch: "Voltar ao lote",
    correctionsKeptNote:
      "Estas correções ficam guardadas com o seu nome e aparecem no relatório de rastreio do lote.",
    keptReceivedPassports: {
      one: "O passaporte recebido mantém o que tinha impresso; adicione um novo se as plantas vieram com outro.",
      other:
        "Os {count} passaportes recebidos mantêm o que tinham impresso; adicione um novo se as plantas vieram com outro.",
    },
    keptSplitBatches: {
      one: "O lote separado dele mantém os seus próprios dados.",
      other: "Os {count} lotes separados dele mantêm os seus próprios dados.",
    },
    saveChanges: "Guardar alterações",
    changeSomethingElse: "Mudar outra coisa",
    savedDone: "Lote {code} corrigido",
    errors: {
      aboutRange:
        "Escreva um número inteiro de sementes entre 1 e 1,000,000 antes de continuar.",
      gramsRange:
        "Escreva o peso da semente em gramas, maior do que 0 e até 10,000.",
      packetSaysMax: "O que diz o pacote não pode passar de 200 caracteres.",
      wholePacketsRange:
        "Escreva um número inteiro de pacotes entre 1 e 1,000,000 antes de continuar.",
      seedUsedPositive:
        'Escreva uma quantidade de semente usada maior do que zero (pelo menos 0.001), ou escolha "Não sei".',
      quantityRange:
        "Escreva um número inteiro de 1 a 1,000,000 antes de continuar.",
      sayHowManySeedsContinue:
        "Diga quantas sementes foram usadas antes de continuar.",
      sayHowManySeedsSave: "Diga quantas sementes foram usadas.",
      twoLetterCountry: "Escreva um código de país de duas letras, como NL.",
      motherMax: "O nome da planta-mãe não pode passar de 200 caracteres.",
      referenceMax: "O lote ou referência não pode passar de 200 caracteres.",
      countInsteadSeed:
        'Desde a sementeira foi registado mais trabalho neste tabuleiro, por isso não pode mudar entre contado e não contado. Use "Contar" no tabuleiro para lhe dar um número.',
      countInsteadOther: "Diga quantas havia no início.",
      linkedSource:
        "Este lote está ligado a um pacote de sementes ou a uma fatura de fornecedor, por isso a planta e o tipo de origem têm de continuar a corresponder.",
      seedOnly:
        "Isso deixaria um tabuleiro num armazém ou caixa de sementes. Mova-o primeiro para uma estufa, bancada ou canteiro.",
      onSite:
        "Assim o tabuleiro ficaria diretamente no terreno, o que não é possível. Mova-o primeiro para uma estufa, bancada ou canteiro.",
      exceedsRemainingSeed:
        "Essa quantidade é maior do que a semente que resta no Armazém de sementes. Verifique quanto resta no pacote ou escreva uma quantidade menor.",
      seedStockClosed:
        "Esta semente está marcada como terminada ou deitada fora, por isso não é possível mudar quanta foi usada.",
      batchHasSales:
        "Este lote já tem vendas registadas, por isso tem de continuar marcado para venda.",
      batchHasIssuedPassports:
        "Já foram emitidos passaportes fitossanitários a clientes para este lote, por isso tem de continuar marcado para venda.",
      batchIsReady:
        "Este lote está marcado como pronto para venda. Desfaça esse passo no tabuleiro antes de mudar a finalidade.",
      startLocked:
        'Desde então foi registado mais trabalho nestas plantas, por isso não é possível mudar o início, o dia e o número. Use "Contar" para corrigir o número.',
      badRequest:
        "Não foi possível guardar. Verifique a quantidade semeada, o fornecedor e o código de país de duas letras.",
      batchMissing: "Esse lote já não existe.",
      saveGeneric: "Não foi possível guardar. Tente de novo.",
    },
  },
  labelSheets: {
    title: "Imprimir etiquetas em A4",
    helpTopic: "imprimir etiquetas em A4",
    helpText:
      "Imprime em folhas A4 autocolantes numa impressora normal, por isso não precisa de uma impressora de etiquetas.",
    sentBanner:
      "As etiquetas abrem num novo separador, prontas a imprimir. Se nada abriu, permita janelas pop-up para o Hortiplanner e crie-as de novo.",
    tabs: {
      trays: "Tabuleiros",
      places: "Locais",
      plants: "Plantas",
    },
    findLabel: "Encontrar",
    findTraysPlaceholder: "Planta, local ou código",
    findNamePlaceholder: "Nome",
    chooseAllShown: "Escolher todos os {count} mostrados",
    whatToPrintAria: "O que imprimir",
    nothingToShow: "Não há nada para mostrar.",
    noPlaceRecorded: "Nenhum local registado",
    stickerSheetLabel: "Folha autocolante",
    priceForLabel: "Preço para",
    noPrice: "Sem preço",
    startAtStickerLabel: "Começar na etiqueta",
    tapFirstFreeHint: "Ou toque na primeira livre de uma folha já começada.",
    stickersGridAria: "Etiquetas da folha",
    startAtStickerAria: "Começar na etiqueta {number}",
    copiesOfEachLabel: "Cópias de cada",
    plainPaperOutlines: "Papel normal: desenhar linhas de corte",
    previewAlt: "A primeira folha de etiquetas, como vai ser impressa",
    makeLabels: "Criar as etiquetas",
    drawingSheet: "A desenhar a folha…",
    showFirstSheet: "Mostrar a primeira folha",
    chooseSomethingToPrint: "Escolha algo para imprimir.",
    sheetSummary:
      '{labels} em {sheets}. Imprima em tamanho real (100%), não "ajustar à página".',
    labelCount: {
      one: "1 etiqueta",
      other: "{count} etiquetas",
    },
    sheetCount: {
      one: "1 folha",
      other: "{count} folhas",
    },
    tooManyLabels:
      "São {count} etiquetas, e só é possível criar 300 de cada vez. Escolha menos, ou menos cópias de cada.",
    needsConnection: "As folhas de etiquetas precisam de ligação.",
    signedOut:
      "A sua sessão terminou. Inicie sessão de novo e depois crie as etiquetas.",
    missingTarget:
      "Um dos escolhidos já não existe. Volte atrás e escolha de novo.",
    makeFailed: "Não foi possível criar as etiquetas. Tente de novo.",
    failedItems: {
      sheetSizes: "tamanhos de folha",
      trays: "tabuleiros",
      places: "locais",
      plants: "plantas",
      potSizes: "tamanhos de vaso",
    },
    failedLoadSummary:
      "Não foi possível carregar agora: {items}. Tente de novo.",
  },
  manyTrays: {
    sectionAria: "Trabalhar nos tabuleiros escolhidos",
    chosenCount: {
      one: "1 tabuleiro escolhido",
      other: "{count} tabuleiros escolhidos",
    },
    hide: "Ocultar",
    actions: "Ações",
    recording: "A registar…",
    germinatedPrompt: {
      one: "Registar 1 tabuleiro como germinado sem contar? Agora não se contam plantas, por isso conte o tabuleiro mais tarde, quando puder.",
      other:
        "Registar {count} tabuleiros como germinados sem contar? Agora não se contam plantas, por isso conte cada tabuleiro mais tarde, quando puder.",
    },
    notAllSownWarning:
      'Alguns dos tabuleiros escolhidos já não estão na fase "Semeado", por isso não é possível registar isto neles.',
    recordGermination: "Registar germinação",
    germinatedWaiting: "{code} registado como germinado sem contar",
    germinatedDone: {
      one: "1 tabuleiro registado como germinado sem contar",
      other: "{count} tabuleiros registados como germinados sem contar",
    },
    readyPrompt: {
      one: "Marcar 1 tabuleiro como pronto para venda?",
      other: "Marcar {count} tabuleiros como prontos para venda?",
    },
    markReady: "Marcar como prontos",
    readyWaiting: "{code} marcado pronto",
    readyDone: {
      one: "1 tabuleiro marcado como pronto",
      other: "{count} tabuleiros marcados como prontos",
    },
    moveLabel: {
      one: "Mover 1 tabuleiro para",
      other: "Mover {count} tabuleiros para",
    },
    noPlacesSaved:
      "Ainda não há locais guardados neste dispositivo. Volte a ligar-se para os carregar antes de mover tabuleiros.",
    placesFromDevice:
      "Não foi possível carregar agora os locais mais recentes, por isso esta lista é a última guardada neste dispositivo.",
    moveThem: "Mover",
    theNewPlace: "o novo local",
    movedWaiting: "{code} movido para {place}",
    movedDone: {
      one: "1 tabuleiro movido para {place}",
      other: "{count} tabuleiros movidos para {place}",
    },
    productLabel: "Produto",
    mappLabel: "Número MAPP (opcional)",
    mappPlaceholder: "p. ex., MAPP 19999",
    doseLabel: "Dose",
    areaTreatedLabel: "Área tratada",
    plantsAutoRecorded:
      "As plantas de cada tabuleiro são registadas automaticamente.",
    recordTreatment: "Registar tratamento",
    fillTreatmentHint:
      "Preencha o produto, a dose e o que tratou, e depois pode registar.",
    treatedWaiting: "Tratou {code} com {product}",
    treatedDone: {
      one: "{product} registado em 1 tabuleiro",
      other: "{product} registado em {count} tabuleiros",
    },
    noteLabel: "Nota",
    notePrivacyHint:
      "As notas ficam guardadas permanentemente. Não inclua nomes nem contactos de pessoas.",
    recordNote: "Registar nota",
    typeNoteFirst: "Escreva primeiro uma nota em cima.",
    noteWaiting: "Nota em {code}",
    noteDone: {
      one: "Nota adicionada a 1 tabuleiro",
      other: "Nota adicionada a {count} tabuleiros",
    },
    lostPrompt: {
      one: "Marcar como perdidas todas as plantas de 1 tabuleiro? O tabuleiro fica vazio.",
      other:
        "Marcar como perdidas todas as plantas de {count} tabuleiros? Os tabuleiros ficam vazios.",
    },
    lostReasonLabel: "Porque se perderam?",
    lostNoteLabel: "Nota (opcional)",
    lostConfirmTitle: {
      one: "Registar como perdidas todas as plantas de 1 tabuleiro ({reason})?",
      other:
        "Registar como perdidas todas as plantas de {count} tabuleiros ({reason})?",
    },
    lostConfirmEmpty: {
      one: "Este tabuleiro fica vazio.",
      other: "Todos os tabuleiros escolhidos ficam vazios.",
    },
    lostConfirmWithNote: {
      one: "A sua nota também lhe é adicionada.",
      other: "A sua nota também é adicionada a cada um.",
    },
    yesMarkLost: {
      one: "Sim, marcar 1 tabuleiro como perdido",
      other: "Sim, marcar {count} tabuleiros como perdidos",
    },
    goBack: "Voltar",
    markLostButton: {
      one: "Marcar 1 tabuleiro como perdido",
      other: "Marcar {count} tabuleiros como perdidos",
    },
    lostWaiting: "Perdidas todas as plantas de {code} ({reason})",
    lostDone: {
      one: "1 tabuleiro marcado como perdido ({reason})",
      other: "{count} tabuleiros marcados como perdidos ({reason})",
    },
    actionButtons: {
      germinated: "Germinado",
      markReady: "Marcar como prontos",
      move: "Mover",
      treated: "Tratado",
      note: "Nota",
      lost: "Perda",
      printLabels: "Imprimir etiquetas",
    },
    markReadyHiddenNote:
      '"Marcar como prontos" está oculto porque pelo menos um recipiente escolhido tem plantas de exposição, para semente ou de uso pessoal.',
    germinatedHiddenNote:
      '"Germinado" é só para tabuleiros ainda na fase "Semeado". Para registar, limpe a seleção, escolha "Semeado" em cima e parta daí.',
    resultWaitingPartial: {
      one: "{count} deles está à espera de rede neste dispositivo.",
      other: "{count} deles estão à espera de rede neste dispositivo.",
    },
    resultWaitingAll: {
      one: "Está à espera de rede neste dispositivo.",
      other: "Estão todos à espera de rede neste dispositivo.",
    },
    resultFailed: {
      one: "Não foi possível em {labels}. Abra-o para ver porquê. Só esse continua escolhido.",
      other:
        "Não foi possível em {labels}. Abra-os para ver porquê. Só esses continuam escolhidos.",
    },
  },
  startBatch: {
    stages: {
      findPlant: "Procurar a planta",
      howMany: "Quantas?",
      whereFrom: "De onde?",
      photos: "Fotografias",
      whereGoing: "Para onde vai?",
      checkAndStart: "Verificar e começar",
    },
    stepsAria: "Passos do novo lote",
    containerKinds: {
      Tray: "Tabuleiro",
      PotGroup: "Grupo de vasos",
      BenchLot: "Grupo solto numa bancada",
      GardenBed: "Canteiro",
    },
    inContainerKind: {
      Tray: "num tabuleiro",
      PotGroup: "num grupo de vasos",
      BenchLot: "num grupo solto numa bancada",
      GardenBed: "num canteiro",
    },
    photoChoices: {
      Packet: "Pacote de sementes",
      Label: "Etiqueta",
      Packaging: "Embalagem",
      Plant: "A própria planta",
    },
    sources: {
      SeedLot: "Semente",
      BoughtIn: "Comprado",
      Cuttings: "Estacas",
    },
    existingStages: {
      Germinated: "Plântulas",
      PottedOn: "Em crescimento",
      Ready: "Pronto para venda",
    },
    whenAsked: {
      SeedLot: "Quando foram semeadas?",
      BoughtIn: "Quando chegaram?",
      Cuttings: "Quando foram cortadas as estacas?",
    },
    whenAskedAlreadyGrowing: {
      SeedLot: "Quando foram semeadas, mais ou menos?",
      BoughtIn: "Quando chegaram, mais ou menos?",
      Cuttings: "Quando foram cortadas as estacas, mais ou menos?",
    },
    startedLabel: {
      SeedLot: "Semeado",
      BoughtIn: "Recebido",
      Cuttings: "Estacas tiradas",
    },
    readFromPhotoTag: "Lido da fotografia",
    draftRestoredPlain:
      "O seu lote por acabar voltou, no ponto em que o deixou.",
    draftRestoredWithWarnings: "O seu lote por acabar voltou.",
    startAgain: "Começar de novo",
    draftLoadBlocked:
      "Não foi possível recuperar agora o seu lote por acabar, porque isto não carregou: {lookups}. O rascunho está seguro, por isso tente de novo daqui a pouco.",
    draftLookupNames: {
      plants: "plantas",
      potSizes: "tamanhos de vaso",
      places: "locais",
      suppliers: "fornecedores",
      supplierInvoices: "faturas de fornecedor",
      motherPlants: "plantas-mãe",
      seedStore: "armazém de sementes",
    },
    draftWarnings: {
      potSizeUnavailable:
        "O tamanho de vaso que escolheu já não está disponível. Escolha outro se for preciso.",
      placeUnavailable:
        "O local que escolheu já não está disponível. Escolha outro se quiser registar para onde vão estas plantas.",
      lessSeedLeft:
        "Agora resta menos semente nesse pacote. Verifique a quantidade antes de começar.",
      seedPacketGone:
        'O pacote "{description}" já não está disponível no Armazém de sementes. Escolha outro ou continue sem ele; os restantes dados foram mantidos.',
      invoiceItemGone:
        'O artigo de fatura "{description}" já não pode ser usado. Escolha outro ou continue sem ele; os restantes dados foram mantidos.',
      supplierGone:
        "O fornecedor que escolheu já não está na sua lista. Escolha um de novo.",
      plantGone:
        "A planta que escolheu já não está na sua lista de plantas ativas. Escolha outra; os restantes dados foram mantidos.",
      motherGone:
        "A planta-mãe que escolheu já não está na sua lista. Escolha uma de novo se for preciso.",
      photoNotKeptOne:
        'Não foi possível manter esta fotografia: {label}. Adicione-a de novo no passo "Fotografias".',
      photoNotKeptMany:
        'Não foi possível manter estas fotografias: {labels}. Adicione-as de novo no passo "Fotografias".',
    },
    alreadySavedWithCount: {
      one: "Este lote já estava guardado com 1 planta antes da sua alteração. Abra-o para a fazer.",
      other:
        "Este lote já estava guardado com {count} plantas antes da sua alteração. Abra-o para a fazer.",
    },
    alreadySavedPlain:
      "Este lote já estava guardado antes da sua alteração. Abra-o para a fazer.",
    alreadySavedProduction:
      "Este lote já estava guardado antes da sua alteração. Procure-o em Produção e faça-a lá.",
    alreadySavedUncertain:
      'Este lote talvez já estivesse guardado antes da sua alteração. Veja "Recente" em "Registar trabalho" antes de tentar de novo.',
    earlierBatchSavedCode:
      "O seu lote anterior já estava guardado como {code}. Começa agora um novo lote.",
    earlierBatchSavedPlain:
      "O seu lote anterior já estava guardado. Começa agora um novo lote.",
    earlierBatchCheckFailed:
      'O Hortiplanner não conseguiu verificar se o lote anterior foi guardado. Quando houver rede, veja "Recente" em "Registar trabalho" antes de escolher outra planta.',
    startSeparateHint: "Se queria ter os dois, comece também um lote separado.",
    openLabelButton: "Abrir {code}",
    startSeparateButton: "Começar um lote separado",
    fromSeedStoreBanner: "Do Armazém de sementes:",
    fromInvoiceBanner: "Da fatura:",
    fromSupplierInvoiceBanner: "Da fatura de fornecedor:",
    whereFromHeading: "De onde vem este lote?",
    sowFromSeedStore: "Semear do Armazém de sementes",
    sowFromSeedStoreCount: "Semear do Armazém de sementes ({count})",
    fromSupplierInvoice: "De uma fatura de fornecedor",
    fromSupplierInvoiceCount: "De uma fatura de fornecedor ({count})",
    takeCuttings: "Cortar estacas",
    alreadyGrowing: "Plantas que já estou a cultivar",
    nothingLoaded:
      "Não foi possível carregar o que é preciso para começar um lote. Verifique a rede e tente de novo.",
    seedStoreLoadFailed:
      "Não foi possível carregar os pacotes do Armazém de sementes. Tente de novo daqui a pouco.",
    searchSeedPacketsAria: "Procurar pacotes de sementes",
    searchSeedPacketsPlaceholder:
      "Procurar pacotes por planta, fornecedor ou lote…",
    loadingSeedStore: "A carregar o armazém de sementes…",
    noActiveSeedPackets: "Ainda não há pacotes ativos no Armazém de sementes.",
    noMatchingSeedPackets: "Nenhum pacote ativo corresponde à pesquisa.",
    seedPacketsListAria: "Pacotes do Armazém de sementes",
    lotMeta: "Lote {reference}",
    sowByMeta: "Semear até {date}",
    invoiceLoadFailed:
      "Não foi possível carregar as faturas de fornecedor. Tente novamente daqui a pouco.",
    searchInvoiceItemsAria: "Procurar artigos de faturas de fornecedor",
    searchInvoiceItemsPlaceholder:
      "Procurar por fornecedor, número da fatura, planta ou data…",
    showStartedPlantLines:
      "Mostrar linhas de plantas que já têm lote ({count})",
    loadingInvoices: "A carregar as faturas de fornecedor…",
    noMatchingInvoiceItems: "Nenhum artigo de fatura corresponde à pesquisa.",
    noUnstartedInvoiceLines:
      "Ainda não há linhas de plantas ou sementes por começar nas faturas registadas.",
    invoiceItemsListAria: "Artigos de faturas de fornecedor",
    invoiceLinePlantsCount: {
      one: "1 planta",
      other: "{count} plantas",
    },
    invoiceLinePlantsStarted: {
      one: "1 planta · começado",
      other: "{count} plantas · começado",
    },
    seedStoreBadge: "Armazém de sementes",
    logNewInvoicePdf: "Registar uma nova fatura em PDF",
    seedPacketCheckFailed:
      "Não foi possível verificar agora esse pacote. Tente de novo.",
    seedPacketNoLongerActive:
      "Esse pacote já não está ativo no Armazém de sementes. Escolha outra linha ou veja no Armazém de sementes.",
    cuttingsBanner:
      "Vai cortar estacas. Escolha abaixo a planta para indicar a planta-mãe.",
    alreadyGrowingBanner:
      "Vai registar plantas que já está a cultivar. Escolha abaixo a planta e depois diga quantas tem e em que fase estão.",
    packetSaysPlant:
      "O pacote diz que é {name}. Escolha abaixo a planta correspondente.",
    unlinkedSeedStockHint:
      "Este pacote de sementes ainda não está ligado a uma planta. Escolha a planta abaixo ou adicione-a manualmente.",
    plantsLoadFailed:
      "Não foi possível carregar as plantas do seu viveiro. Tente de novo daqui a pouco.",
    wikipediaSuggestions:
      'Estes dados vêm da Wikipédia e são guardados com a planta: {details}. Pode mudá-los em "Plantas".',
    varietyLabel: "Variedade (se houver)",
    chooseDifferentPlant: "Escolher outra planta",
    matchingSeedSingle:
      "De {plant} tem {remaining} no Armazém de sementes. Esta semente veio de lá?",
    useThisPacket: "Sim, usar este pacote",
    useThisSeed: "Sim, usar esta semente",
    useSeedElsewhere: "Não, veio de outro lado",
    matchingSeedMultiple: {
      one: "De {plant} tem 1 lote no Armazém de sementes. Esta semente veio de lá?",
      other:
        "De {plant} tem {count} lotes no Armazém de sementes. Esta semente veio de um deles?",
    },
    useNamedLot: "Sim, usar {description} ({remaining})",
    stageQuestion: "Em que fase estão?",
    onlyForSaleReady:
      "Só as plantas para venda podem ser marcadas como prontas para venda.",
    packetHolds: "O pacote diz que contém {contents}.",
    howMuchSeedLegend: "Quanta semente foi usada?",
    aboutSeedsHint:
      "Quantas sementes, mais ou menos? Faça uma estimativa, ou escreva o que diz o pacote.",
    gramsLabel: "Gramas de semente",
    howManyWholePackets: "Quantos pacotes inteiros?",
    packetSaysLabel: "O que diz o pacote? (opcional)",
    packetSaysPlaceholder: "cerca de 250 sementes, ou 1 g",
    overdrawLead: "O stock registado não chega:",
    overdrawMessage:
      "Só restam {remaining} no Armazém de sementes, menos do que esta sementeira ({used}). Atualize primeiro o número de pacotes no Armazém de sementes, ou assinale abaixo para deixar esta sementeira por medir.",
    overdrawCheckbox:
      "Deixar por agora a semente usada por medir (confirmo ou acerto o número de pacotes depois)",
    stockUnmeasuredPreview:
      "Não vamos saber quanto resta no pacote. Confirme o que resta no Armazém de sementes quando acabar de semear.",
    stockUncertainPreview:
      "Usa {used}. Veja depois o pacote para confirmar o que resta.",
    stockRemainderPreview: "Usa {used}, ficam {left} no Armazém de sementes.",
    uncountedTrayNote:
      "O tabuleiro mostra quanta semente foi usada até alguém contar o que nasceu, na germinação ou na repicagem.",
    purposeLegend: "Para que são estas plantas?",
    goingIntoLabel: "Vai para",
    potSizesLoadFailed:
      "Não foi possível carregar os tamanhos de vaso. Tente de novo daqui a pouco.",
    potSizesRefreshFailed:
      "Não foi possível atualizar os tamanhos de vaso. Tente de novo daqui a pouco.",
    noPotSizesStaff:
      "Ainda não há tamanhos de vaso. Peça ao proprietário que os adicione.",
    potSizeLabel: "Tamanho do vaso",
    notSet: "Não definido",
    noPotSizeCostWarning:
      "Não há tamanho de vaso escolhido, por isso estes vasos não contam para o custo do lote.",
    step2Blocked: {
      quantity:
        "Escreva um número inteiro de plantas de 1 a 1,000,000 antes de continuar.",
      grams: "Escreva o peso em gramas antes de continuar.",
      about: "Escreva um número aproximado de sementes antes de continuar.",
      packets:
        "Escreva um número inteiro de pacotes de 1 a 1,000,000 antes de continuar.",
      overdraw:
        "Assinale a caixa em cima para deixar a semente usada por medir, ou reduza a quantidade.",
      layout: "Escolha o tipo e o número de tabuleiros antes de continuar.",
      generic: "Complete os dados em cima antes de continuar.",
    },
    alreadyGrowingStep3Hint:
      "Diga como começaram estas plantas e quando, mais ou menos, se souber.",
    protectedVarietyWarning:
      "{plant} está marcada como variedade protegida (direitos de obtentor). Para multiplicar variedades protegidas para venda costuma ser preciso a licença do obtentor.",
    invoiceLineStep3Note:
      "O fornecedor, a data de chegada e o custo vêm da linha da fatura escolhida. Escolha abaixo o país de origem.",
    madeSeedNote: 'Agora está em "Semente", porque leu um pacote de sementes.',
    iDontKnow: "Não sei",
    mothersLoadFailed:
      "Não foi possível carregar as plantas-mãe. Tente de novo daqui a pouco.",
    takenFromLabel: "Cortadas de",
    noMotherPlantRecorded: "Sem planta-mãe registada",
    newMotherLabel: "Ou uma nova planta-mãe",
    newMotherPlaceholder: "Junto à porta",
    addMotherButton: "Adicionar esta planta-mãe",
    motherAddedListFailed:
      "A planta-mãe foi adicionada, mas não foi possível carregar agora a lista atualizada.",
    motherDuplicate: "Essa planta já tem uma planta-mãe com esse nome.",
    motherNameRequired: "Dê um nome à planta-mãe.",
    suppliersLoadFailed:
      "Não foi possível carregar os fornecedores. Tente novamente daqui a pouco.",
    suppliersRefreshFailed:
      "Não foi possível atualizar os fornecedores. Tente de novo daqui a pouco.",
    supplierLabel: "Fornecedor",
    notListed: "Não está na lista",
    newSupplierLabel: "Novo fornecedor",
    newSupplierPhotoHint:
      '{name} ainda não está na sua lista de fornecedores. Prima "Adicionar fornecedor" para acrescentar.',
    newSupplierPassportLabel:
      "O número de passaporte fitossanitário do fornecedor (se souber)",
    newSupplierPassportPlaceholder: "GB 123456",
    newSupplierOtherLabel: "Outros números de registo",
    newSupplierOtherPlaceholder: "Normas de sementes: 12345",
    addSupplierButton: "Adicionar fornecedor",
    supplierAlreadyListed: "Esse fornecedor já está na lista.",
    supplierNameRequired: "Introduza um nome.",
    pressAddSupplierFirst:
      'Prima "Adicionar fornecedor" para acrescentar {name} aos seus fornecedores, ou apague o nome para continuar sem fornecedor.',
    lotOrReferenceLabel: "Lote ou referência",
    lotOrReferenceHint:
      "Copie o número de lote do pacote para poder seguir a origem da semente se houver algum problema.",
    costLabelSeed: "Quanto custou esta semente? (£, opcional)",
    costLabelOnePlant: "Quanto custou esta planta? (£, opcional)",
    costLabelPlants: "Quanto custaram estas plantas ao todo? (£, opcional)",
    packetPriceWhole: "O pacote diz {price}.",
    packetPriceHalf:
      "O pacote diz {price} e foi usada metade, por isso ficou {half}. Mude se não estiver certo.",
    packetPricePart:
      "O pacote diz {price} e foi usada uma parte, por isso escreva mais ou menos o que custou essa parte.",
    packetPriceDefault:
      "O pacote diz {price}, por isso ficou esse valor. Mude se só foi usada uma parte do pacote.",
    costHelpSeed:
      "Escreva o que foi pago pela semente deste lote, com o IVA incluído, como está no pacote ou no recibo. Se só semear uma parte do pacote, escreva mais ou menos essa parte do preço. Pode deixar vazio e acrescentar mais tarde.",
    costHelpOnePlant:
      "Escreva o que foi pago, com o IVA incluído. Pode deixar vazio e acrescentar mais tarde.",
    costHelpManyPlants:
      "Escreva o que foi pago por todas ({quantity}), com o IVA incluído, e não o preço de uma. Pode deixar vazio e acrescentar mais tarde.",
    costNothingSeed:
      "Não custou nada, porque era semente nossa ou foi oferecida.",
    costNothingOnePlant: "Não custou nada, porque foi uma oferta.",
    costNothingManyPlants: "Não custaram nada, porque foram oferecidas.",
    costFromInvoiceNote:
      "O custo vem da fatura de fornecedor, por isso não há nada a acrescentar aqui.",
    originCountryLabel: "País de origem",
    choosePlaceholder: "Escolher…",
    somewhereElse: "Outro sítio…",
    originCountryHint:
      "É onde a semente ou as plantas foram produzidas. Está no pacote ou na etiqueta do fornecedor.",
    twoLetterCodeLabel: "Código de país de duas letras, como NL",
    step3Blocked: {
      startDate: 'Escolha quando começaram, mais ou menos, ou prima "Não sei".',
      supplierAndOrigin:
        "Escolha o fornecedor e um país de origem de duas letras antes de continuar.",
      supplier:
        "As plantas compradas precisam do fornecedor, para as poder rastrear mais tarde.",
      boughtInOrigin:
        "Escolha o país de origem. Está na etiqueta do fornecedor.",
      origin: "Escolha um país de origem de duas letras antes de continuar.",
    },
    photosHint:
      "Tire uma fotografia do que valha a pena guardar. São todas opcionais.",
    skipPhotos: "Saltar as fotografias",
    placesLoadFailed:
      "Não foi possível carregar os locais. Tente de novo daqui a pouco.",
    placesRefreshFailed:
      "Não foi possível atualizar os locais. Tente de novo daqui a pouco.",
    addedSitePrompt:
      "{site} foi adicionado. Agora adicione lá dentro uma estufa, um túnel ou uma bancada, ou continue e escolha um local mais tarde.",
    siteWithoutAreasOwner:
      "Tem um terreno, mas ainda sem estufas, bancadas ou canteiros lá dentro. Adicione agora, ou continue e escolha um local mais tarde.",
    siteWithoutAreasStaff:
      "Ainda não há locais de cultivo. Peça ao proprietário que adicione um, ou continue e escolha um local mais tarde.",
    noPlacesOwner:
      "Ainda não adicionou locais. Adicione um agora, ou continue e escolha-o mais tarde.",
    noPlacesStaff:
      "Ainda não há locais. Peça ao proprietário que os adicione, ou continue e escolha um mais tarde.",
    addPlaceNow: "Adicionar um local agora",
    placeLabel: "Local",
    findPlaceLabel: "Encontrar um local",
    findPlacePlaceholder: "Estufa, bancada ou canteiro…",
    noMatchingPlaces: "Nenhum local corresponde a essa pesquisa.",
    placesOrderHint: "Os locais usados recentemente aparecem primeiro.",
    backToCheck: "Voltar à verificação",
    checkIntro:
      "Verifique estes dados antes de começar. Vão para a etiqueta e ficam no registo do lote.",
    summary: {
      plant: "Planta",
      howMany: "Quantas",
      seedSown: "Semente semeada",
      startDate: "Data de início",
      notKnownToday: "Não se sabe (registado hoje)",
      notChosenYet: "Ainda por escolher",
      stage: "Fase",
      purpose: "Finalidade",
      supplier: "Fornecedor",
      invoice: "Fatura",
      lotOrReference: "Lote ou referência",
      sowBy: "Semear até",
      takenFrom: "Cortadas de",
      motherPlantFallback: "Uma planta-mãe",
      seedCost: "Custo da semente",
      onePlantCost: "Custo da planta",
      manyPlantsCost: "Custo das plantas",
      costNothing: "Nada",
      costInvalidValue: '"{value}", que não é um valor em dinheiro',
      costNotAdded: "Ainda por acrescentar",
      originCountry: "País de origem",
      photos: "Fotografias",
      photosNone: "Nenhum",
      place: "Local",
      changeSr: "Alterar {field}",
    },
    whereFromIncompleteError:
      '"De onde?" não está completo: as plantas compradas precisam do fornecedor, e todos os lotes do país de origem.',
    costInvalidError:
      'O custo em "De onde?" não é um valor em libras e pence. Mude-o para um valor, como 2.99, ou deixe vazio.',
    startBlocked: {
      plant: "Escolha primeiro uma planta.",
      cost: "Corrija ou apague o custo antes de começar este lote.",
      passport:
        "Complete em cima os dados do passaporte fitossanitário, ou retire o passaporte e acrescente-o mais tarde.",
    },
    startBatchButton: "Começar o lote",
    plantErrors: {
      archived:
        "Essa planta foi retirada da lista. Peça ao proprietário que a restaure.",
      addSpeciesFailed:
        "Não foi possível adicionar essa planta. Tente de novo.",
      alreadyOnList: "Essa planta já está na lista. Volte atrás e procure-a.",
      checkName: "Verifique o nome.",
    },
    photoErrors: {
      signedOut:
        "A sua sessão terminou. Inicie sessão de novo para tentar guardar esta fotografia.",
      offline:
        "Não foi possível guardar essa fotografia. Mantenha o Hortiplanner aberto e tente de novo quando houver rede.",
    },
    doneCounted: "Lote começado: {quantity} {plant}. Etiqueta: {code}",
    doneCountedPhotosFailed: {
      one: "Lote começado: {quantity} {plant}. Etiqueta: {code}. 1 fotografia ainda não foi guardada.",
      other:
        "Lote começado: {quantity} {plant}. Etiqueta: {code}. {count} fotografias ainda não foram guardadas.",
    },
    doneFromSowing: "Lote começado: {plant}, de {sowing}. Etiqueta: {code}",
    doneFromSowingPhotosFailed: {
      one: "Lote começado: {plant}, de {sowing}. Etiqueta: {code}. 1 fotografia ainda não foi guardada.",
      other:
        "Lote começado: {plant}, de {sowing}. Etiqueta: {code}. {count} fotografias ainda não foram guardadas.",
    },
    doneFromSeed: "Lote começado: {plant}, de semente. Etiqueta: {code}",
    doneFromSeedPhotosFailed: {
      one: "Lote começado: {plant}, de semente. Etiqueta: {code}. 1 fotografia ainda não foi guardada.",
      other:
        "Lote começado: {plant}, de semente. Etiqueta: {code}. {count} fotografias ainda não foram guardadas.",
    },
  },
  transfer: {
    potOnTitle: "Envasar",
    prickOutTitle: "Repicar",
    allTakenPotOn: "Plantas reenvasadas ao todo",
    allTakenPrickOut: "Plantas repicadas ao todo",
    howManyPotOn: "Quantas reenvasou?",
    howManyPrickOut: "Quantas repicou?",
    howManyIntoThese: "Quantas plantas vão para aqui?",
    theRestPreset: "O resto ({count})",
    limitMillion:
      "Pode mover até 1,000,000 de plantas de cada vez. Verifique as quantidades.",
    tooManyOverLimit:
      "São mais {over} do que as {available} que estão aqui. Retire algumas plantas de um dos tamanhos de tabuleiro.",
    everyPlantHasTray:
      "Todas as plantas já têm tabuleiro. Retire primeiro algumas de outro tamanho.",
    loadingPotSizes: "Estamos a carregar os tamanhos de vaso.",
    potSizesUnavailable:
      "Não foi possível carregar os tamanhos de vaso. Verifique a ligação e tente de novo.",
    potSizesRefreshFailed:
      "Não foi possível atualizar os tamanhos de vaso. Tente de novo daqui a pouco.",
    potSizesFromDevice:
      "Não foi possível atualizar agora os tamanhos de vaso, por isso estes são os últimos guardados neste dispositivo.",
    placesFailed:
      "Não foi possível carregar agora os locais. Pode manter o local atual do tabuleiro ou tentar de novo.",
    placesFromDevice:
      "Não foi possível atualizar os locais, por isso estes são os últimos guardados neste dispositivo.",
    goingIntoLabel: "Vai para",
    newPotSizeLabel: "Novo tamanho de vaso",
    noPotSizesStaff:
      "Ainda não há tamanhos de vaso. Peça ao proprietário que os adicione.",
    placeLabel: "Local",
    keepCurrentPlace: "Manter o local atual ({place})",
    sameAsCurrentTray: "Como o tabuleiro atual",
    noPotSizeCostWarning:
      "Não há tamanho de vaso escolhido, por isso estes vasos não contam para o custo do lote.",
    roughCountIntro:
      "Havia aqui cerca de {count}. Conte as plantas que passou.",
    uncountedIntro: "Conte as plantas à medida que as passa.",
    traySizesAria: "Tamanhos de tabuleiro",
    traySizeHeading: "Tamanho de tabuleiro {number}",
    changeTraySizeAria: "Alterar o tamanho de tabuleiro {number}",
    removeTraySizeAria: "Remover o tamanho de tabuleiro {number}",
    finishTraySize: "Terminar este tamanho de tabuleiro",
    addAnotherTraySize: "Adicionar outro tamanho de tabuleiro",
    maxTraySizesNote: "Pode usar até seis tamanhos de tabuleiro de cada vez.",
    plantsCount: {
      one: "1 planta",
      other: "{count} plantas",
    },
    checkCountsBeforeContinue:
      "Verifique o número de plantas de cada tamanho antes de continuar.",
    allSizesTooMany:
      "{quantity} em {sizes} tamanhos de tabuleiro, {over} a mais",
    allSizesNoneLeft:
      "{quantity} em {sizes} tamanhos de tabuleiro, sem ficar nenhuma aqui",
    allSizesLeaving:
      "{quantity} em {sizes} tamanhos de tabuleiro, ficando aqui {left}",
    allSizesPlain: "{quantity} em {sizes} tamanhos de tabuleiro",
    newLabelsNote: {
      one: "Vai ter 1 etiqueta nova, uma por tamanho de tabuleiro.",
      other: "Vai ter {count} etiquetas novas, uma por tamanho de tabuleiro.",
    },
    chooseTrayHint:
      'Se usa tabuleiros de sementeira ou de alvéolos, escolha "Tabuleiro" em "Vai para".',
    anyLeftQuestion: "Fica alguma no tabuleiro?",
    noneLeft: "Já não resta nada",
    leaveUncounted: "Deixar por contar",
    roughlyHowMany: "Quantas, mais ou menos",
    missingLeftAnswer:
      'Escolha uma destas opções para dizer o que fica no tabuleiro e depois prima "Concluído" de novo.',
    roughlyHowManyLeft: "Quantas ficam, mais ou menos?",
    nothingRecordedUntilDone: 'Nada é registado até premir "Concluído".',
    sameSizeAsLast: "É o mesmo tamanho do último tabuleiro.",
    staysInPlace: "Estas plantas ficam no mesmo local.",
    changeTraysAria: "Alterar o tamanho ou o número de tabuleiros",
    changePlaceAria: "Alterar para onde vão estas plantas",
    madeTrayWords: {
      one: "1 planta em {trays}",
      other: "{count} plantas em {trays}",
    },
    queuedPotOn: "Reenvasamento: {count} {plant}",
    queuedPrickOut: "Repicagem: {count} {plant}",
    remainingCounted: {
      one: " 1 ainda está em {code}.",
      other: " {count} ainda estão em {code}.",
    },
    remainingRough: {
      one: " Cerca de 1 ainda está em {code}.",
      other: " Cerca de {count} ainda estão em {code}.",
    },
    remainingSome: " Algumas ainda estão em {code}.",
    donePotOnMultiStored:
      "Reenvasamento: {count} {plant} em {sizes} tamanhos de tabuleiro.{remaining}{countedNote}",
    donePrickOutMultiStored:
      "Repicagem: {count} {plant} em {sizes} tamanhos de tabuleiro.{remaining}{countedNote}",
    donePotOnSingleStored:
      "Reenvasamento: {count} {plant}.{remaining} Etiqueta nova: {label}.{countedNote}",
    donePrickOutSingleStored:
      "Repicagem: {count} {plant}.{remaining} Etiqueta nova: {label}.{countedNote}",
    donePotOnMultiQueued:
      "Reenvasamento: {count} {plant} em {sizes} tamanhos de tabuleiro.{remaining} As etiquetas novas ficam prontas depois do envio.",
    donePrickOutMultiQueued:
      "Repicagem: {count} {plant} em {sizes} tamanhos de tabuleiro.{remaining} As etiquetas novas ficam prontas depois do envio.",
    donePotOnSingleQueued:
      "Reenvasamento: {count} {plant}.{remaining} A etiqueta nova fica pronta depois do envio.",
    donePrickOutSingleQueued:
      "Repicagem: {count} {plant}.{remaining} A etiqueta nova fica pronta depois do envio.",
  },
  workDays: {
    datedSuffix: ", data: {day}",
    newLabelPrefix: "Etiqueta nova:",
    itsNewLabelPrefix: "A etiqueta nova",
    theNewLabelsPrefix: "As etiquetas novas",
  },
} as const;
