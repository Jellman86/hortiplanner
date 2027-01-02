export const production = {
  layouts: {
    list: "Lista",
    cards: "Cartões",
    table: "Tabela",
  },
  plantCategories: {
    Annual: "Anual",
    Biennial: "Bienal",
    Perennial: "Vivaz",
    Vegetable: "Hortícola",
    Herb: "Aromática",
    Fruit: "Fruteira",
    Climber: "Trepadeira",
    Shrub: "Arbusto",
    Tree: "Árvore",
    Bulb: "Bolbosa",
    Grass: "Gramínea",
    Alpine: "Alpina",
  },
  purchaseLineKinds: {
    Seed: "Semente",
    Plants: "Plantas",
    Sundries: "Materiais",
  },
  archive: {
    refusalHasPlaces: {
      one: "Ainda tem um local dentro. Mova-o ou deixe de o usar primeiro.",
      other:
        "Ainda tem {count} locais dentro. Mova-os ou deixe de os usar primeiro.",
    },
    refusalHasSeedStock: {
      one: "Ainda tem semente guardada. Mude-a primeiro para outro sítio em Armazém de sementes.",
      other:
        "Ainda tem {count} pacotes de sementes. Mude-os primeiro para outro sítio em Armazém de sementes.",
    },
    refusalHasTrays: {
      one: "Ainda tem um tabuleiro. Mova-o primeiro para outro sítio.",
      other: "Ainda tem {count} tabuleiros. Mova-os primeiro para outro sítio.",
    },
    confirmStopUsing:
      "Deixar de usar {name}? Deixa de aparecer nas escolhas, mas tudo o que foi registado é mantido e pode recuperá-lo.",
    cannotStopYet: "Ainda não pode deixar de usar {name}. {reason}",
    failed: "Não funcionou. Tente novamente.",
    noLongerUsedHeading: "Já não usado",
    restoreConflict:
      "Já existe uma entrada ativa com esse nome. Mude-lhe o nome ou deixe de a usar antes de recuperar esta.",
    restoreParentArchived:
      "Este local está dentro de outro que já não é usado. Recupere primeiro aquele a que pertence.",
    restoreFailed: "Não foi possível recuperar. Tente de novo.",
    restoring: "A recuperar…",
    useAgain: "Voltar a usar",
    nothingHere: "De momento não há nada aqui.",
    hideThese: "Ocultar estes",
    showArchived: "Mostrar os que já não são usados",
  },
  packetPhoto: {
    limitReached:
      "Talvez já haja 30 fotografias. Remova uma antes de adicionar outra.",
    chooseSmaller: "Escolha uma fotografia JPEG, PNG ou WebP mais pequena.",
    saveFailed: "Não foi possível guardar a fotografia. Tente de novo.",
  },
  entryPhotos: {
    saveFailed: "Não foi possível guardar. Escolha uma fotografia.",
    confirmRemove: "Remover esta fotografia?",
    removeFailed: "Não foi possível remover essa foto.",
    altPot: "O vaso",
    altPlace: "O local",
    removePhoto: "Remover fotografia",
    askAboutPhoto: "Perguntar sobre a fotografia {index} de {total}",
    addPhoto: "Adicionar uma foto",
  },
  timelinePlace: {
    photoFrom: "Fotografia de {name}",
    enlargePhoto: "Ampliar a fotografia de {path}",
    placePhotoAlt: "Fotografia do local {path}",
    mapPositionAlt: "Posição de {path} no mapa do viveiro",
    photoDialogLabel: "Fotografia de {path}",
    fullPhotoAlt: "Fotografia completa de {path}",
  },
  seedPacketVisual: {
    viewDetailsFor: "Ver detalhes de {title}",
    addPhoto: "Adicionar uma foto",
  },
  lifecycles: {
    title: "Produção",
    helpTopic: "Produção",
    helpText:
      "Estas são todas as plantas que cultiva. Escolha uma para ver o que foi feito e registar mais.",
    addInvoiceOrSeed: "Adicionar fatura ou semente",
    addSeedOrBatch: "Adicionar semente ou lote",
    placeArchivedNotice:
      "Esse local já não está em uso, pelo que são mostrados todos os locais.",
    loadFailed:
      "Não foi possível carregar os ciclos de cultivo. Tente de novo daqui a pouco.",
    detailNotFound: "Esse ciclo de cultivo não foi encontrado.",
    detailLoadFailed:
      "Não foi possível carregar esse ciclo de cultivo. Tente de novo.",
    placesLoadFailed:
      "Não foi possível carregar os locais, por isso o filtro por local ainda não está disponível.",
    loadingProduction: "A carregar a produção…",
    loadingTimeline: "A carregar o ciclo de cultivo…",
    backToPlace: "Voltar a {place}",
    thePlaceFallback: "o local",
    toolsLabel: "Ferramentas de produção",
    toolTrays: "Tabuleiros e trabalho em lote",
    toolSeedStore: "Armazém de sementes",
    toolTrace: "Rastrear um lote",
    toolRegister: "Registo fitossanitário",
    searchLabel:
      "Procurar por planta, referência de fatura, lote ou número de tabuleiro",
    searchPlaceholder: "Planta, lote ou tabuleiro",
    placeFilterLabel: "Local",
    allPlaces: "Todos os locais",
    missingDetailsCount: "Dados em falta ({count})",
    missingDetailsHelpTopic: "Dados em falta",
    showingFinished: "Com os terminados",
    includeFinished: "Incluir terminados",
    stageFilterGroupLabel: "Filtrar por fase de cultivo",
    stageFilters: {
      all: "Todos",
      seed: "Armazém de sementes",
      sown: "Semeado",
      germinated: "Germinado",
      growing: "Cultivo",
      ready: "Pronto",
      sold: "Vendido",
    },
    stages: {
      SeedStore: "Armazém de sementes",
      Sown: "Semeado",
      Germinated: "Germinado",
      Growing: "Cultivo",
      Ready: "Pronto para venda",
      Sold: "Vendido",
      Finished: "Esgotado",
    },
    badges: {
      onPlantHealthHold: "Em retenção fitossanitária",
      ownSavedSeed: "Semente própria",
      detailsCompletePassport: "Dados completos para um passaporte",
      knowWhereFrom: "Sabemos de onde veio",
      seedPacketNotKnown: "Pacote de sementes desconhecido",
      noSupplierInvoiceYet: "Ainda sem fatura de fornecedor",
      originMissing: "Falta o país de origem",
      needsReceivedPassport: "Falta o passaporte recebido",
      needsSeedPassport: "Falta o passaporte da semente",
    },
    gaps: {
      addSupplierInvoice: "Adicione a fatura do fornecedor",
      sayWhereFrom: "Indicar de onde veio",
      sayWhichSeedPacket: "Indique de que pacote de sementes veio",
    },
    openSeeHistory: "Ver histórico",
    openBatch: "Abrir lote",
    openBatches: "Lotes abertos",
    notSownYet: "Ainda não semeado",
    notCountedYet: "Ainda por contar",
    noPlantsLeft: "Já não há plantas",
    plantsCount: {
      one: "{count} planta",
      other: "{count} plantas",
    },
    atLeastPlants: {
      one: "Pelo menos {count} planta",
      other: "Pelo menos {count} plantas",
    },
    placeAndMore: {
      one: "{where} e mais 1 local",
      other: "{where} e mais {count} locais",
    },
    andMorePlaces: {
      one: "E mais 1 local.",
      other: "E mais {count} locais.",
    },
    traysCount: {
      one: "{count} tabuleiro",
      other: "{count} tabuleiros",
    },
    batchesCount: {
      one: "{count} lote",
      other: "{count} lotes",
    },
    elapsedDay: "Dia {days}",
    stops: {
      bought: "Comprado",
      origin: "Origem",
      missing: "Em falta",
      invoiceLinked: "Fatura ligada",
      recorded: "Registado",
      seedStore: "Armazém de sementes",
      started: "Início",
      matchPlant: "Associar planta",
      addOrigin: "Adicionar origem",
      inSeedStore: "No Armazém de sementes",
      checkPacket: "Verificar pacote",
      checkBalance: "Verificar saldo",
      sown: "Semeado",
      notYet: "Ainda não",
      germinated: "Germinado",
      growing: "Cultivo",
      livePlus: "{count}+ vivas",
      liveCount: {
        one: "{count} viva",
        other: "{count} vivas",
      },
      notCounted: "Não contado",
      finished: "Esgotado",
      lostCount: {
        one: "{count} perdida",
        other: "{count} perdidas",
      },
      noLivePlants: "Sem plantas vivas",
      sold: "Vendido",
      soldCount: {
        one: "{count} vendida",
        other: "{count} vendidas",
      },
      noneYet: "Ainda nenhuma",
    },
    fewerColumns: "Menos colunas",
    moreColumns: "Mais colunas",
    layoutGroupLabel: "Vista",
    layoutHelpTopic: "as vistas de Produção",
    placeScopeNote:
      "São mostradas as culturas em {place} e nos locais dentro dele.",
    showEveryPlace: "Mostrar todos os locais",
    emptyFiltered: "Nada corresponde a esses filtros.",
    emptyNone:
      "Ainda não cresce nada. Tudo o que semear, propagar por estaca ou comprar aparece aqui.",
    clearFilters: "Limpar filtros",
    startBatch: "Começar um lote",
    tableCaption: "Todas as culturas, uma por linha",
    columns: {
      plant: "Planta",
      growingNow: "Em cultivo agora",
      stage: "Fase",
      where: "Onde",
      details: "Dados",
      detailsTooltip: "Ordena primeiro os lotes a rever.",
      seedLeft: "Semente que resta",
      lastWork: "Último trabalho",
      supplier: "Fornecedor",
      germinated: "Germinado",
      sold: "Vendido",
      lost: "Perda",
      batches: "Lotes",
      trays: "Tabuleiros",
      invoice: "Fatura",
      unitCost: "Custo unitário",
      totalCost: "Custo total",
      started: "Começadas",
      traysAndBatches: "Tabuleiros e lotes",
    },
    notCounted: "Não contado",
    noneYet: "Ainda nenhuma",
    notKnown: "Desconhecido",
    whereGrowingDesktop: "Onde cresce {title}",
    whereGrowingPhone: "Todos os locais onde cresce {title}",
    soldCountText: {
      one: "{count} vendida",
      other: "{count} vendidas",
    },
    hideDetails: "Ocultar os detalhes",
    moreDetails: "Mais detalhes",
    invoiceRef: "Fatura {ref}",
    lotRef: "Lote {ref}",
    seedPacketHeading: "Pacote de sementes",
    linkedInvoice: "Fatura ligada",
    startedFallback: "Começadas",
    costHeading: "Custo",
    supplierAndInvoice: "Fornecedor e fatura",
    supplierHeading: "Fornecedor",
    invoiceHeading: "Fatura",
    originHeading: "Origem",
    lastWorkOn: "Último trabalho {day}",
    needsPlantMatch: "Falta associar uma planta",
    sowByDate: "Semear até {date}",
    batchesHeading: "Lotes",
    germinatedHeading: "Germinado",
    growingNowHeading: "Em cultivo agora",
    seedStoreHeading: "Armazém de sementes",
    unitCostHeading: "Custo unitário",
    soldSlashLost: "Vendidas / Perdidas",
    moreChips: "+{count} mais",
    soldAndLost: "{sold} vendidas, {lost} perdidas",
    howFarLabel: "Até onde já chegou",
    detailsMissingSr: ", dados em falta",
    cropsNoun: "culturas",
    showMoreLabel: "Mostrar mais",
  },
  timeline: {
    lookups: {
      places: "locais",
      suppliers: "fornecedores",
      parentBatches: "lotes de origem",
      plants: "plantas",
      loadFailed:
        "Não foi possível carregar {missing}, por isso podem faltar algumas escolhas. Tente de novo.",
    },
    archivedPlant: "Planta arquivada",
    passportRequestFallback: "these plants",
    passportRequestLot: " (lot {ref})",
    passportRequestMessage:
      "Hello, please could you send the UK Plant Passport (Parts A to D) for {what}{ref}? We need it for our APHA plant health records.",
    copied: "Copiado.",
    copyFailed:
      "Não foi possível copiar automaticamente. Selecione e copie o texto acima.",
    passportAskedSaved:
      "Data do pedido ao fornecedor guardada. Registe aqui o passaporte quando chegar.",
    passportPhytoSaved: "Certificado fitossanitário {number} guardado.",
    passportAskedError: "Verifique a data do pedido ao fornecedor.",
    passportFieldsError:
      "Verifique o fornecedor, a data de receção e as partes A, B e D do passaporte.",
    passportConfirmCopiedError:
      "Marque a caixa para confirmar que copiou estes dados da etiqueta do passaporte fitossanitário do fornecedor.",
    passportRecorded: "O passaporte recebido da semente foi registado.",
    passportGenericError:
      "Verifique o fornecedor, a data de receção e as partes do passaporte (A, B e D são obrigatórias).",
    balanceAlreadyConfirmed:
      "A quantidade deste pacote de sementes já foi confirmada.",
    balanceInvalid:
      "Verifique a quantidade que resta e as sementes por pacote.",
    balanceSaveFailed:
      "Não foi possível guardar essa quantidade. Tente de novo.",
    balanceEmptySaved: "Pacote de sementes marcado como vazio e terminado.",
    balanceConfirmedAs: "Quantidade que resta confirmada: {amount}.",
    describeSeedError: "Descreva a semente.",
    positiveStartingAmountError:
      "Escreva uma quantidade inicial acima de zero.",
    wholeNumberInvoiceSyncError:
      "As quantidades de uma fatura ligada têm de ser pacotes inteiros. Escreva um número inteiro ou desmarque a opção de atualizar a fatura.",
    seedSavedAndSynced:
      "Dados do pacote e quantidade da fatura ligada guardados.",
    seedSaved: "Dados do pacote de sementes guardados.",
    undoInputFailed: "Não foi possível desfazer este uso. Tente de novo.",
    undoInputDone: "Este uso foi desfeito.",
    undidEvent: 'Desfeito: "{headline}".',
    costAmountPositiveError: "Escreva uma quantidade acima de zero.",
    seedSetAsideCostError:
      "Esta semente saiu do stock quando a sua linha da fatura de fornecedor foi alterada, anulada ou marcada como não sendo para o viveiro, por isso não é possível dar-lhe um custo.",
    checkAmountAndDateError: "Verifique o valor e a data.",
    seedCostSaved: "Custo do pacote de sementes guardado.",
    containerNoLivePlants:
      "Este recipiente já não tem plantas vivas desse lote.",
    wholeNumberError: "Escreva um número inteiro válido.",
    countRecordFailed: "Não foi possível registar essa contagem.",
    countUpdated: "Contagem de {container} atualizada para {count}.",
    thisContainerFallback: "este recipiente",
    lossRecordFailed:
      "Não foi possível registar essa perda. Verifique se a quantidade não passa das plantas do recipiente.",
    lossRecordedUncountedAll:
      "Perda registada (todas as plantas) em {container}.",
    lossRecordedUncountedSome:
      "Perda registada (algumas plantas) em {container}.",
    lossRecordedCounted: "Perda de {count} registada em {container}.",
    extraCostPositiveError: "Escreva um custo acima de zero.",
    extraCostDescribeError: "Descreva a que se refere este custo.",
    extraCostRecordFailed: "Não foi possível registar esse custo.",
    extraCostAdded: "Custo adicionado a este ciclo de cultivo.",
    inlineMissingPlant: "Ainda não associado a uma planta da sua lista.",
    inlineMissingOrigin: "Falta o país de origem.",
    actionMatchPlant: "Associar planta",
    actionSetOrigin: "Indicar origem",
    actionSayWhereFrom: "Indicar de onde veio",
    actionSayWhichSeedPacket: "Indique de que pacote de sementes veio",
    ownSeedAlreadyRecorded:
      "A proveniência desta semente já estava registada, por isso a página foi atualizada.",
    ownSeedFailed:
      "Não foi possível confirmar como semente própria ou de sobra. Tente de novo dentro de um minuto.",
    ownSeedConfirmed:
      "Confirmada como semente própria ou de sobra, sem fatura de fornecedor.",
    editOpenPurchase: "Abrir fatura de fornecedor",
    editLinkSeedStock: "Adicione a fatura do fornecedor",
    editAdjustStock: "Acertar stock",
    editAddCost: "Adicionar custo",
    editSeedPacket: "Editar pacote de sementes",
    editSowing: "Editar sementeira",
    editBatch: "Editar lote",
    editDetails: "Editar dados",
    stopCompleted: "Concluído",
    stopCurrent: "Fase atual",
    stopMissing: "Dados em falta",
    stopUpcoming: "A seguir",
    stopRecorded: "Registado",
    backToProduction: "Voltar a Produção",
    summaryLabel: "Resumo do ciclo de cultivo",
    savedFromOwnPlants: "Colhida das nossas plantas",
    fromBatch: "Do lote {code}",
    currentlyInSeedStore: "Agora no armazém de sementes",
    seedDiscarded: "Semente deitada fora",
    packetBalanceNeedsChecking: "É preciso verificar quanto resta no pacote",
    seedBalanceNeedsChecking: "É preciso verificar quanta semente resta",
    leftAmount: "Restam {amount}",
    leftInSeedStore: "Restam {amount} no armazém de sementes",
    seedPacketFinished: "Pacote de sementes terminado",
    seedFinished: "Semente terminada",
    statSaved: "Colhida",
    statBought: "Comprado",
    statInSeedStore: "No armazém de sementes",
    statBatches: "Lotes",
    statGrowingNow: "Em cultivo agora",
    statUnmeasured: "Não medido",
    statLost: "Perda",
    statSold: "Vendido",
    statUnitCost: "Custo unitário",
    statTotalCost: "Custo total",
    liveTraysLabel: "Tabuleiros com plantas vivas",
    workOnTrayUncounted: "Trabalhar em {code} (por contar)",
    workOnTrayAbout: "Trabalhar em {code} (cerca de {count})",
    workOnTrayExact: "Trabalhar em {code} ({count})",
    milestoneRailLabel: "Fases do ciclo de cultivo",
    legendOffice: "Escritório e administração",
    legendGrowing: "Cultivo e trabalho no viveiro",
    batchFilterLabel: "Filtrar por lote",
    allBatchesCount: "Todos os lotes ({count})",
    batchGrowingOption: "{code} ({count} em cultivo)",
    suppliesRecordedNotice: "O material usado foi registado.",
    unmeasuredSownLead: "Esta semente foi semeada sem registar quanto se usou.",
    howMuchIsLeft: "Quanto resta?",
    emptyMarkFinished: "Vazio, marcar como terminado",
    otherAmount: "Outra quantidade",
    amountLeftUnit: "Quantidade restante ({unit})",
    amountLeftPlaceholder: "ex. 0.5",
    approxSeedsPerPacket: "Sementes por pacote, aprox. (opcional)",
    saveBalance: "Guardar quantidade",
    timelineLabel: "Cronologia da cultura",
    dateMissing: "Em falta",
    dateOrigin: "Origem",
    viewReceipt: "Ver recibo",
    recordedBy: "Registado por {actor}",
    undoStepConfirm: "Desfazer este passo?",
    confirmUndo: "Confirmar desfazer",
    actionNeededLead: "Este passo precisa de uma ação:",
    matchPlantHelpTopic: "associar uma planta",
    ownOrLeftoverSeed: "Semente própria ou de sobra",
    descriptionLabel: "Descrição",
    unitLabel: "Unidade",
    units: {
      Packets: "Pacotes",
      Seeds: "Sementes",
      Grams: "Gramas",
    },
    startingAmountLabel: "Quantidade inicial",
    startingAmountConfirmedNote:
      "A quantidade inicial não pode mudar depois de uma verificação do stock. Use antes Acertar stock.",
    startingAmountClosedNote:
      "A quantidade inicial não pode mudar depois de a semente ser marcada como terminada ou deitada fora.",
    unitLockedNote:
      "A unidade fica fixa quando já há sementeiras, mas ainda pode corrigir a quantidade inicial acima.",
    syncInvoiceCheckbox: "Atualizar também a quantidade da fatura ligada",
    syncInvoiceWholeNumberNote:
      "Escreva um número inteiro de pacotes para atualizar também a quantidade da fatura ligada.",
    syncInvoiceExplainer:
      "Na fatura ligada só muda o número de pacotes dessa linha. O total da linha e o IVA ficam como foram pagos.",
    linkedCannotOwnSave:
      "Semente ligada a uma fatura de fornecedor não pode ser marcada como semente própria.",
    ownSavedPassportNote:
      "A semente própria não precisa de um UK Plant Passport recebido do fornecedor.",
    parentBatchLabel: "Lote de onde foi colhida (opcional)",
    parentBatchNone: "Sem ligação a um lote específico",
    storagePlaceLabel: "Local de armazenamento",
    notSet: "Não definido",
    notListed: "Não está na lista",
    lotOrReferenceLabel: "Lote ou referência",
    seedsPerPacketLabel: "Sementes por pacote",
    packetSaysLabel: "O pacote diz",
    countryOfOriginLabel: "País de origem",
    somewhereElse: "Outro sítio…",
    twoLetterCodeLabel: "Código de país de duas letras",
    notesLabel: "Notas",
    seedChangesFootNote:
      "As alterações são guardadas neste pacote de sementes.",
    saveSeedDetails: "Guardar dados das sementes",
    setStockCount: "Definir contagem",
    recordLoss: "Registar perda",
    uncountedTray: "Tabuleiro por contar",
    someOfThem: "Algumas",
    allOfThem: "Todas",
    currentLiveCount: "Vivas agora",
    plantsLost: "Plantas perdidas",
    reasonLabel: "Motivo",
    recordsAuditableEvent:
      "Regista uma nova entrada verificável em {container}.",
    saveCount: "Guardar contagem",
    amountPoundsLabel: "Valor (£)",
    whatItWasForLabel: "Para que foi",
    extraCostPlaceholder: "ex. vasos de 9 cm e substrato sem turfa",
    addsExtraBatchCost: "Junta mais um custo do lote ao custo unitário.",
    saveCost: "Guardar custo",
    ownSeedConfirmNote:
      "Confirme que esta semente era própria ou de sobra, sem fatura de fornecedor. Com semente própria ou de sobra, o custo fica em £0.00; com custo desconhecido, fica fora dos valores de custos e lucro.",
    savedOrLeftoverZero: "Semente própria ou de sobra (£0)",
    noInvoiceCostUnknown: "Sem fatura (custo desconhecido)",
    nextRowLabel: "Seguinte",
    liveRowLabel: "Vivas",
    sowFromThisSeed: "Semear desta semente",
    changeSeedCost: "Alterar o custo da semente",
    setSeedCost: "Definir o custo da semente",
    recordReceivedSeedPassport: "Registar o passaporte recebido da semente",
    unsownNeedsPlantNote:
      "Está agora no armazém de sementes. Associe-a a uma planta da sua lista agora ou quando a semear.",
    unsownReadyToSowNote:
      "Está agora no armazém de sementes, pronta a semear quando precisar.",
    costAnswerLabel: "Resposta sobre o custo",
    costAnswerAmount: "Foi pago um valor",
    costAnswerFree: "Não custou nada (semente própria ou oferta)",
    costAnswerNotKnown: "Desconhecido",
    dateAcquiredLabel: "Data em que chegou",
    amountPaidWithVatLabel: "Valor pago (£, com IVA)",
    vatRateLabel: "Taxa de IVA",
    vatZero: "Sem IVA (0%)",
    vatStandard: "Taxa normal",
    vatReduced: "Taxa reduzida",
    regulatedSeedNeedsPassport:
      "Esta semente regulamentada precisa de um passaporte fitossanitário do fornecedor no arquivo.",
    didPassportComeLegend:
      "Veio um passaporte fitossanitário com esta semente?",
    ppModeYes: "Sim, copiar da etiqueta do fornecedor",
    ppModeAsked: "Não, já o pedi ao fornecedor",
    ppModePhyto: "Vieram com um certificado fitossanitário (importação direta)",
    messageToSupplierLabel: "Mensagem que pode enviar ao fornecedor:",
    copyMessage: "Copiar mensagem",
    dateYouAskedLabel: "Data do pedido",
    noteOptionalLabel: "Nota (opcional)",
    askedNotePlaceholder: "E-mail enviado ao departamento de vendas",
    askedStaysOpenNote:
      "Fica em aberto até o passaporte chegar e ser registado.",
    phytoNumberLabel: "Número do certificado fitossanitário",
    phytoNumberPlaceholder: "p. ex. NL-PHYTO-2026-88",
    phytoDateLabel: "Data do certificado",
    chooseSupplier: "Escolher fornecedor",
    dateReceivedLabel: "Data de receção",
    partALabel: "Nome botânico (Parte A)",
    partBLabel: "Registo do fornecedor (Parte B)",
    partBHintNote:
      "Os dados guardados do fornecedor mostram {hint} apenas para referência. Copie o que está impresso no pacote ou na guia de remessa.",
    partCLabel: "Código de rastreabilidade / lote (Parte C, opcional)",
    partDLabel: "País de origem (Parte D)",
    partDPlaceholder: "ex. GB",
    partELabel: "Parte E (opcional, se existir)",
    copiedFromLabelCheckbox:
      "Copiei isto da etiqueta do passaporte fitossanitário do fornecedor.",
    tickCopiedBeforeSaving:
      "Antes de guardar, assinale a caixa acima para confirmar que copiou isto da etiqueta do passaporte fitossanitário do fornecedor.",
    saveDateAsked: "Guardar a data",
    saveCertificate: "Guardar certificado",
    savePassport: "Guardar passaporte",
    matchPlantFootNote:
      "Ao associar, este pacote fica ligado à sua lista de plantas e pode semear a partir dele.",
    savePlantMatch: "Guardar associação",
    batchLabel: "Lote",
    quickCostPlaceholder: "ex. substrato, vasos ou etiquetas",
    recordedOnBatch: "Registado no lote {code}.",
    traceThisBatchCode: "Rastrear este lote ({code})",
  },
  newWizard: {
    steps: {
      origin: "Proveniência",
      match: "Associar plantas",
      sowOrStore: "Semear ou guardar",
      batchPage: "Página do lote",
    },
    lookups: {
      suppliers: "fornecedores",
      plants: "plantas",
      places: "locais",
      supplierInvoices: "faturas de fornecedor",
      loadFailed: {
        one: "Não foi possível carregar {missing}, por isso essa lista pode faltar. Tente de novo.",
        other:
          "Não foi possível carregar {missing}, por isso essas listas podem faltar. Tente de novo.",
      },
    },
    readFailedInitial:
      "Não foi possível ler essa fatura automaticamente. Escreva os dados abaixo e o ficheiro fica anexado na mesma.",
    readFailedReplacement:
      "Não foi possível ler esse ficheiro de substituição. Os dados anteriores da fatura foram mantidos.",
    readFailedExceptionInitial:
      "Não foi possível ler esse ficheiro de fatura. Pode escrever os dados abaixo.",
    archivedPlant: "Planta arquivada",
    needOneLineError: "Adicione pelo menos uma linha de fatura com descrição.",
    invalidQuantityError:
      'Escreva uma quantidade acima de zero para "{description}", ou deixe em branco.',
    invalidNetError: 'Escreva um custo sem IVA válido para "{description}".',
    invalidVatError: 'Escreva um valor de IVA válido para "{description}".',
    needSupplierError: "Escolha um fornecedor ou escreva o nome de um novo.",
    supplierAddFailed:
      "Não foi possível adicionar esse fornecedor. Verifique o nome e tente de novo.",
    invoiceSaveFailed:
      "Não foi possível guardar essa fatura de fornecedor. Verifique a data, os valores e as linhas.",
    receiptAttachFailed:
      "A fatura foi guardada, mas não foi possível anexar o ficheiro do recibo. Pode carregá-lo mais tarde em Compras.",
    loadStep2AfterReceiptWarn:
      "{warning} Não foi possível carregar as linhas da fatura, por isso tente continuar outra vez.",
    loadStep2Failed:
      "A fatura foi guardada, mas não foi possível carregar os pacotes de sementes e as linhas. Tente continuar outra vez.",
    allPlantLinesStarted:
      "Todas as linhas de plantas dessa fatura já têm lotes começados.",
    invoiceSavedNoLinesAfterWarn:
      "{warning} Adicione uma linha de sementes ou plantas para a seguir em Produção.",
    invoiceSavedNoLines:
      "Fatura guardada. Adicione uma linha de sementes ou plantas para a seguir em Produção.",
    seedReloadFailed:
      "Não foi possível carregar esse pacote de sementes. Tente de novo.",
    describeSeedError: "Descreva o pacote de sementes ou a variedade.",
    positiveAmountError: "Escreva uma quantidade acima de zero.",
    seedSaveFailed: "Não foi possível guardar esse pacote de sementes.",
    seedAddedNotice: "Pacote de sementes adicionado ao Armazém de sementes.",
    commonNameRequired: "Escreva um nome comum para a nova planta.",
    plantAddFailed:
      "Não foi possível adicionar essa planta (talvez já exista).",
    plantAddedAndMatched:
      "Nova planta adicionada e associada a este pacote de sementes.",
    saveMatchFailed:
      "Não foi possível guardar {description}. Verifique os campos e tente de novo.",
    refreshMatchFailed:
      "Não foi possível atualizar o pacote de sementes guardado. Tente de novo.",
    savedMultipleSeedPackets: {
      one: "Guardado em Armazém de sementes.",
      other: "{count} pacotes de sementes guardados em Armazém de sementes.",
    },
    introOwner:
      "Comece por uma fatura de fornecedor para ter os registos completos, ou registe diretamente estacas e semente própria.",
    introStaff:
      "Adicione um pacote de sementes ao Armazém de sementes, ou comece já estacas ou um lote.",
    stepsLabelOwner: "Passos para adicionar fatura ou semente",
    stepsLabelStaff: "Passos para adicionar semente ou lote",
    invoiceSavedHeading: "Fatura de fornecedor guardada",
    invoiceSavedRetryBody:
      "A sua fatura de fornecedor já está guardada, por isso os dados estão bloqueados para não criar um duplicado. Carregue outra vez os pacotes de sementes e as linhas para seguir para o passo 2.",
    retryLoadingStep2: "Carregar outra vez o passo 2",
    backToProduction: "Voltar a Produção",
    chooseHowToStartLabel: "Escolha como começar este lote",
    uploadOptionTitle: "Carregar fatura de fornecedor",
    uploadOptionBody:
      "Carregue um PDF ou uma fotografia para leitura automática, ou escreva a fatura à mão.",
    existingOptionTitle: "Escolher uma fatura existente",
    existingOptionBody:
      "Escolha uma fatura de fornecedor já guardada em Compras e comece a cultivar a partir dela.",
    noInvoiceOptionTitle: "Começar sem fatura",
    noInvoiceOptionBody:
      "Registe as suas estacas, semente própria ou um pacote mais antigo. Pode ligar uma fatura de fornecedor mais tarde.",
    uploadDropzoneTitle:
      "Carregar um PDF ou uma fotografia de uma fatura de fornecedor",
    uploadDropzoneBody:
      "Lê o fornecedor, a referência, a data, os valores, o número de pacotes e os dados do lote, para os verificar.",
    uploadDropzoneAiNote:
      "A leitura neste servidor mantém o ficheiro no seu viveiro. A leitura com IA envia só esta fatura para o serviço de IA escolhido em Definições, e nada é guardado até a verificar.",
    readWithAi: "Ler com IA",
    readOnServer: "Ler neste servidor",
    uploadAndRead: "Carregar e ler fatura",
    typeYourself: "Escrever à mão",
    newSupplierOption: "Novo fornecedor…",
    newSupplierNameLabel: "Nome do novo fornecedor",
    newSupplierPlaceholder: "ex. Simply Seed",
    invoiceDateLabel: "Data da fatura",
    invoiceReferenceLabel: "Número da fatura",
    invoiceReferencePlaceholder: "ex. SS299422",
    invoiceLinesHeading: "Linhas da fatura",
    addLine: "Adicionar linha",
    lineDescriptionPlaceholder: "ex. Salvia Piccolo, 100 sementes",
    kindLabel: "Tipo",
    qtyLabel: "Qtd.",
    netPoundsLabel: "Líquido (£)",
    vatPoundsLabel: "IVA (£)",
    removeLine: "Remover linha",
    saveAndContinue: "Guardar e continuar",
    totalFooter: "Total: {total} (líquido {net} + IVA {vat})",
    totalFooterWithCheck:
      "Total: {total} (líquido {net} + IVA {vat}) · {check}",
    findExistingLabel: "Procurar uma fatura de fornecedor existente",
    findExistingPlaceholder: "Fornecedor, número ou artigo",
    noMatchingInvoices:
      "Não foi encontrada nenhuma fatura de fornecedor correspondente.",
    invoiceLinesCount: {
      one: "1 linha",
      other: "{count} linhas",
    },
    addSeedToStoreBtn: "Adicionar semente ao Armazém de sementes",
    startDirectlyBtn: "Começar estacas ou um lote diretamente",
    seedDescriptionLabel: "Descrição da semente",
    seedDescriptionPlaceholder: "Ervilha-de-cheiro 'Matucana', semente própria",
    plantOptionalLabel: "Planta (opcional)",
    matchInStep2: "Associar no passo 2",
    amountLabel: "Quantidade",
    lotHelpNote:
      "Copie o número de lote do pacote para poder seguir a origem da semente se houver algum problema.",
    originHelpNote:
      "É onde a semente ou as plantas foram produzidas. Está no pacote ou na etiqueta do fornecedor.",
    canLinkLaterNote:
      "Pode ligar uma fatura de fornecedor a este pacote de sementes mais tarde, quando quiser.",
    willBeSavedInSeedStore:
      "Este pacote de sementes fica guardado em Armazém de sementes.",
    ownCuttingsTitle: "Estacas próprias de uma planta-mãe",
    ownCuttingsOwner:
      "Colhidas no viveiro. Não é precisa fatura de fornecedor.",
    ownCuttingsStaff: "Colhidas no viveiro de uma das suas plantas-mãe.",
    sowStraightAwayTitle: "Semear já",
    sowStraightAwayOwner:
      "Comece já um lote e ligue uma fatura de fornecedor mais tarde, se tiver.",
    sowStraightAwayStaff: "Comece já um lote.",
    boughtInTitle: "Plântulas ou plantas compradas",
    boughtInOwner:
      "Registe já as plantas compradas e ligue a fatura de fornecedor mais tarde.",
    boughtInStaff: "Registe já plântulas ou plantas compradas.",
    step2Intro:
      "Associe cada pacote de sementes a uma planta da sua lista e verifique onde está guardado, o lote ou referência e o país de origem.",
    matched: "Associado",
    unmatched: "Não associado",
    notMatchedYet: "Ainda não associado",
    archivedSuffix: "{name} (arquivada)",
    sowByLabel: "Semear até",
    addNewPlantBtn: "A planta não está na lista? Adicione-a",
    addNewPlantHeading: "Adicionar nova planta à lista",
    commonNameLabel: "Nome comum",
    varietyOptionalLabel: "Variedade (opcional)",
    botanicalForPassportsLabel: "Nome botânico (opcional)",
    botanicalPlaceholder: "ex. Salvia splendens",
    saveAndMatchPlant: "Guardar e associar planta",
    backToStep1: "Voltar ao passo 1",
    step2SavedSeedStatus:
      "O seu pacote de sementes está guardado. Continue para o armazenar ou semear.",
    step2SavedInvoiceStatus:
      "A sua fatura e os pacotes de sementes estão guardados. Continue para os armazenar ou semear.",
    step3StartImmediately:
      "Comece já um lote. Ao guardar, a página do lote abre sozinha.",
    chooseAnotherOption: "Escolher outra opção",
    chooseDifferentPlantLine: "Escolher outra linha de plantas",
    storeOrGrowHeading: "Guardar ou começar já a cultivar?",
    storeOrGrowBody:
      "Guarde estes pacotes no armazém de sementes para semear mais tarde, ou semeie já aqui o primeiro tabuleiro.",
    seedLotSelectLabel: "Semente para semear ou abrir",
    seedLotOptionLeft: "{name} (restam {amount})",
    keepInSeedStoreTitle: "Manter no Armazém de sementes",
    keepInSeedStoreBody:
      "Guarde este pacote no Armazém de sementes para semear mais tarde.",
    sowTrayNowTitle: "Semear um tabuleiro agora",
    sowTrayNowBody:
      "Registe quanta semente semeia, o tabuleiro e para onde vai, e depois abra a página do lote.",
    sowTrayNoneLeftBody:
      "Este pacote já não tem semente. Abra-o antes em Armazém de sementes.",
    mixedInvoiceHeading: "Esta fatura também inclui plantas compradas",
    plantLineToStartLabel: "Linha de plantas a começar",
    startBatchForLine: "Começar um lote de {description}",
    linkedForPassportsNote:
      "Ligado automaticamente à fatura de fornecedor guardada.",
    choosePlantLineHeading: "Escolher uma linha de plantas desta fatura",
    choosePlantLineBody:
      "Escolha a linha de plantas ainda por iniciar que quer registar agora como novo lote.",
    quantityValue: "Quantidade: {count}",
  },
  seedStock: {
    title: "Armazém de sementes",
    addSeedPacket: "Adicionar pacote de sementes",
    loadFailed:
      "Não foi possível carregar o armazém de sementes. Tente de novo daqui a pouco.",
    loading: "A carregar o armazém de sementes…",
    notFound: "Esse pacote de sementes não foi encontrado.",
    detailLoadFailed:
      "Não foi possível carregar esse pacote de sementes. Tente de novo.",
    lookups: {
      plants: "plantas",
      suppliers: "fornecedores",
      places: "locais",
      parentBatches: "lotes de origem",
      loadFailed: "Não foi possível carregar: {missing}. Podem faltar opções.",
    },
    units: {
      packet: {
        one: "pacote",
        other: "pacotes",
      },
      seed: {
        one: "semente",
        other: "sementes",
      },
      grams: "g",
    },
    amount: {
      packets: {
        one: "{count} pacote",
        other: "{count} pacotes",
      },
      seeds: {
        one: "{count} semente",
        other: "{count} sementes",
      },
      grams: "{count} g",
      checkPacketSuffix: "{base} (verifique o pacote)",
    },
    remaining: {
      checkPacketUpTo: "Verifique o pacote (até {amount})",
      checkBalanceUpTo: "Verifique quanto resta (até {amount})",
      noneLeft: "Já não resta nada",
      left: "Restam {amount}",
      compactDiscarded: "Descartado",
      compactCheckPacket: "Verificar pacote",
      compactCheckBalance: "Verificar saldo",
      compactFinished: "Esgotado",
    },
    statuses: {
      Held: "Em stock",
      PartlySown: "Semeado em parte",
      UsedUp: "Esgotado",
      Discarded: "Descartado",
    },
    checkingReasons: {
      noPlant: "Sem planta associada",
      needsPassport: "Precisa de passaporte",
      pastSowBy: "Passou a data de sementeira",
      sowBySoon: "Semear em breve",
      uncertainBalance: "Verifique quanto resta",
    },
    linkedInvoiceSaysWithRef: "A fatura {ref} indica agora {amount}.",
    linkedInvoiceSaysBare:
      "A fatura de fornecedor ligada indica agora {amount}.",
    updateProblems: {
      ownerOnly:
        "Só o proprietário do viveiro pode alterar a quantidade na fatura de fornecedor ligada.",
      belowUsedAmount:
        "A quantidade inicial não pode ser inferior à semente já semeada ({used}).",
      lotClosed:
        "Não é possível alterar a quantidade inicial de um pacote terminado ou deitado fora.",
      balanceConfirmed:
        "A quantidade inicial não pode mudar depois de uma verificação do stock. Use antes Acertar stock.",
      purchaseSyncRequiresPackets:
        "Só a semente contada em pacotes pode alterar a quantidade na fatura de fornecedor ligada.",
      purchaseQuantityMustBeWhole:
        "As quantidades de uma fatura ligada têm de ser pacotes inteiros.",
      notLinkedToActivePurchase:
        "Este pacote de sementes não está ligado a nenhuma fatura de fornecedor ativa.",
      linkedToPurchase:
        "Semente ligada a uma fatura de fornecedor não pode ser marcada como semente própria.",
      ownSavedSeed:
        "A semente colhida no viveiro não pode ser ligada a uma fatura de fornecedor.",
      provenanceCycle:
        "Escolha um lote de origem que não venha deste pacote nem de um lote semeado a partir dele.",
      unitLocked:
        "A unidade já não pode ser alterada depois de a semente ser semeada ou acertada.",
      generic:
        "Verifique a descrição, a quantidade inicial e o código do país.",
    },
    groups: {
      Box: "Caixa",
      "Type of plant": "Tipo de planta",
      Supplier: "Fornecedor",
      Nothing: "Nada",
      notInBox: "Ainda sem caixa",
      typeNotKnown: "Tipo desconhecido",
      ownSavedSeed: "Semente própria",
      supplierNotKnown: "Fornecedor desconhecido",
    },
    movedNotice: {
      one: "A semente está agora em {path}.",
      other: "{count} entradas estão agora em {path}.",
    },
    movedReloadFailed:
      "A semente foi arrumada. Volte a abrir o armazém de sementes para ver as alterações.",
    saveBadRequest:
      "Verifique a descrição, a quantidade inicial e o código do país.",
    saveFailed: "Não foi possível guardar essa semente. Tente de novo.",
    photoRetryOffline:
      "Não foi possível guardar a fotografia. Verifique a ligação e tente de novo.",
    detailReloadOffline:
      "Não foi possível carregar os dados. Verifique a ligação e tente de novo.",
    confirmSaveOffline:
      "Não foi possível confirmar se ficou guardado. Verifique a ligação e tente de novo.",
    addSteps: {
      whatSeed: "Que semente é?",
      storageAndDetails: "Onde fica e dados do pacote",
      originSowByCost: "Origem, data de sementeira e custo",
      ariaLabel: "Passos para adicionar um pacote de sementes",
    },
    validateDescription: "Escreva uma descrição para este pacote de sementes.",
    validateInitialAmount:
      "Escreva uma quantidade inicial entre 0.001 e 1,000,000.",
    validateSeedsPerPacket:
      "Escreva um número inteiro de sementes por pacote ou deixe em branco.",
    validateOriginCountry:
      "Escolha o país de origem ou escreva o código de duas letras.",
    validateCost:
      "Escreva um custo superior a zero, com duas casas decimais no máximo, ou deixe em branco.",
    savedHeading: "O pacote de sementes foi guardado.",
    savingPhotoStatus: "A fotografia do pacote está a ser guardada.",
    checkingDetailsStatus: "Aguarde enquanto verificamos os dados.",
    retryPhoto: "Repetir a fotografia",
    openSavedPacket: "Abrir o pacote guardado",
    retrySave: "Voltar a guardar",
    continueWithoutPhoto: "Continuar sem a fotografia",
    backToSeedStore: "Voltar ao armazém de sementes",
    photoWillBeSaved: "Esta fotografia será guardada com o pacote de sementes.",
    leaveOutPhoto: "Não incluir a fotografia",
    descriptionPacketLabel: "Descrição (como no pacote ou na fatura)",
    descriptionPacketPlaceholder: "Tomate Moneymaker, 250 sementes",
    plantPickerOptionalLabel: "Planta (opcional, pode associar depois)",
    ownSavedPassportExplainer:
      "A semente das suas próprias plantas não precisa de um UK Plant Passport de fornecedor. Se cultivar plantas dela para vender, faça as verificações fitossanitárias habituais e emita o seu próprio UK Plant Passport com país de origem GB.",
    howMuchLabel: "Quanto?",
    step2OptionalHint:
      "Tudo isto é opcional. Adicione o que está no pacote ou passe diretamente ao último passo.",
    storedInOptional: "Guardado em (opcional)",
    supplierOptional: "Fornecedor (opcional)",
    seedsPerPacketOptional: "Sementes por pacote (opcional)",
    packetSaysOptional: "Escrito no pacote (opcional)",
    packetSaysPlaceholder: "aprox. 250 sementes",
    lotOptional: "Lote ou referência (opcional)",
    lotPlaceholder: "O número de lote que está no pacote",
    lotHelpNote:
      "O número de lote impresso no pacote permite rastrear a semente mais tarde.",
    originHelpNote:
      "Onde a semente foi produzida. Veja o pacote ou a etiqueta do fornecedor.",
    twoLetterPassportCode: "Código de país de duas letras, como NL",
    costPaidOptional: "Custo pago (£, opcional)",
    costNothingCheckbox: "Não custou nada (semente própria ou oferta)",
    notesOptional: "Notas (opcional)",
    saveSeedPacket: "Guardar pacote de sementes",
    skipDetailsAndSave: "Saltar os detalhes e guardar",
    consumablesNeedCount: {
      one: "1 consumível por contar",
      other: "{count} consumíveis por contar",
    },
    searchLabel: "Procurar no armazém de sementes",
    searchPlaceholder: "Planta, variedade ou lote",
    filterGroupLabel: "Filtrar o armazém de sementes",
    filterInStock: "Em stock ({count})",
    filterNeedsChecking: "Por verificar ({count})",
    filterFinished: "Terminados ({count})",
    filterPlaceLabel: "Filtrar por local",
    groupByLabel: "Agrupar por",
    layoutHelpTopic: "a lista do armazém de sementes",
    putAwayCount: "Arrumar ({count})",
    clearSelection: "Limpar seleção",
    emptyNone:
      "Ainda não há pacotes de sementes no armazém. As linhas de sementes guardadas em Compras aparecem aqui sozinhas, e também pode adicionar pacotes à mão.",
    emptyFiltered: "Nenhum pacote corresponde a esses filtros.",
    entriesNoun: "entradas de sementes",
    rows: {
      groupEntriesCount: {
        one: "1 entrada",
        other: "{count} entradas",
      },
      selectItem: "Selecionar {title}",
      seedsPerPacket: {
        one: "{count} semente por pacote",
        other: "{count} sementes por pacote",
      },
      lotPrefix: "Lote {ref}",
      sowByPrefix: "Semear até {date}",
      ownSavedPill: "Semente própria",
      passportKeptPill: "Passaporte arquivado",
      notMatchedCalmPill: "Ainda sem planta associada",
      usedOfTotalSown: "Semeado: {used} de {total}",
      sowFromThis: "Semear a partir daqui",
      seeHistory: "Ver histórico",
      plantInfo: "Sobre a planta",
      openDetails: "Abrir detalhes",
      putInBox: "Pôr numa caixa",
      addPhoto: "Adicionar uma foto",
    },
    detail: {
      usageUnmeasured: "Uso não medido",
      zeroLeftUsedUp: "0 restantes (esgotado)",
      leftAmount: "Restam {amount}",
      twoLetterOriginError: "Escreva o país de origem com duas letras.",
      confirmFinishWithRemaining:
        "Marcar este pacote como terminado? O que resta ({remaining}) sai do stock.",
      confirmFinishEmpty: "Marcar este pacote como terminado? Sai do stock.",
      confirmDiscard:
        "Marcar esta semente como deitada fora? O que resta é abatido e deixa de aparecer no stock.",
      markedFinished: "Marcado como terminado.",
      markedDiscarded: "Marcado como deitado fora.",
      saveFailed: "Não foi possível guardar neste momento. Tente novamente.",
      markedEmptyFinished: "Marcado como vazio e terminado.",
      passportDraftLoadFailed:
        "Não foi possível carregar os dados do passaporte recebido. Tente de novo.",
      receivedPassportRecorded: "Passaporte fitossanitário recebido registado.",
      openPacketPhoto: "Abrir a fotografia do pacote de {title}",
      goToPacketPhotos: "Ir para as fotografias do pacote de {title}",
      remainingHeading: "Resta",
      startedWith: "No início: {amount}",
      setAsideVoided:
        "A fatura de fornecedor ligada foi alterada ou anulada, por isso esta semente por usar saiu do stock.",
      setAsideNotForNursery:
        "Esta linha da fatura de fornecedor está marcada como não sendo para o viveiro, por isso esta semente por usar saiu do stock.",
      voidedClosed:
        "A fatura de fornecedor ligada foi anulada. Se for preciso, o proprietário pode ligar outra fatura ou indicar um custo de substituição.",
      voidedOpen:
        "A fatura de fornecedor ligada foi anulada. A semente continua em stock e, se for preciso, o proprietário pode indicar um custo de substituição.",
      confirmHowMuchLeft: "Confirmar quanto resta",
      editDetails: "Editar dados",
      changeCost: "Alterar custo",
      setCost: "Indicar custo",
      storedInLabel: "Guardado em",
      sourceLabel: "Origem",
      parentBatchLabel: "Lote de origem",
      noneValue: "Nenhum",
      costBreakdown: "{net} + IVA {vat}",
      costFree: "Nada (semente própria ou oferta)",
      adjustBalanceHeading: "Acertar quanto resta no pacote",
      setCostHeading: "Indicar o custo do pacote de sementes",
      editDetailsHeading: "Editar os dados do pacote de sementes",
      linkedCannotOwnSave:
        "Este pacote está ligado a uma fatura de fornecedor, por isso não pode ser marcado como semente própria.",
      unitLockedNote:
        "A unidade fica fixa depois de a semente ser semeada ou acertada, mas ainda pode alterar a quantidade inicial.",
      saveDetails: "Guardar dados",
      plantPassportSectionLabel: "Passaporte fitossanitário",
      receivedPassportHeading: "Passaporte fitossanitário recebido",
      phytoCertificatePill: "Certificado fitossanitário",
      passportNeededPill: "Precisa de passaporte",
      checkIfNeededPill: "Veja se é preciso",
      notNormallyNeededPill: "Normalmente não é preciso",
      phytoSummaryDated:
        "Certificado fitossanitário {number} (com data de {date}).",
      phytoSummaryBare: "Certificado fitossanitário {number}.",
      askedSupplierWithNote:
        "Em {date} foi pedido ao fornecedor o passaporte em falta: {note}.",
      askedSupplierBare:
        "Em {date} foi pedido ao fornecedor o passaporte em falta.",
      receivedLine: "Recebido em {date} · {parts}",
      ownSavedNoPassportNote:
        "A semente das suas próprias plantas não precisa de passaporte recebido de um fornecedor. As plantas que nascerem dela precisam na mesma de verificações fitossanitárias regulares. Se as vender a uma empresa, ou pela internet, por telefone ou por correio, levam o seu próprio UK Plant Passport com GB como país de origem.",
      regulatedSeedNote:
        "Esta espécie está na lista GB de sementes regulamentadas. Registe aqui o passaporte fitossanitário do fornecedor e cada lote semeado com ela fica com esse registo automaticamente.",
      needsReviewSeedNote:
        "Não conseguimos saber se esta semente precisa de um UK Plant Passport. Pergunte ao fornecedor.",
      notNormallyNeededNote:
        "Esta semente normalmente não precisa de um UK Plant Passport.",
      recordReceivedPassport: "Registar passaporte recebido",
      chooseSupplierEllipsis: "Escolha um fornecedor…",
      partALabel: "Parte A (nome botânico)",
      partAPlaceholder: "Solanum lycopersicum",
      partBLabel: "Parte B (registo do fornecedor)",
      partBPlaceholder: "UK-12345",
      partCLabel: "Parte C (código de rastreabilidade)",
      partCPlaceholder: "Número de lote",
      partDLabel: "Parte D (país de origem)",
      batchesSownSectionLabel: "Lotes semeados com esta semente",
      batchesSownHeading: "Lotes semeados ({count})",
      noBatchesSownYet: "Ainda não foi semeado nenhum lote com esta semente.",
      amountNotMeasured: "Quantidade não medida",
      traceBatch: "Rastrear lote",
      stockHistoryHeading: "Histórico do stock",
      adjMarkedFinished: "Marcado como terminado",
      adjMarkedDiscarded: "Marcado como deitado fora",
      adjConfirmedLeft: "Confirmado: resta {amount}",
      adjConfirmedGeneric: "Quantidade restante confirmada",
      adjAdjustedBy: "Acerto de {delta}",
      finishOrDiscardLabel: "Terminar ou deitar fora o pacote",
      finishedWithPacketHeading: "Já acabou este pacote?",
      finishedWithPacketBody:
        "Retire este pacote do stock quando estiver vazio ou já não servir.",
      markPacketFinished: "Marcar pacote como terminado",
      markAsDiscarded: "Marcar como deitado fora",
    },
    adjust: {
      reasons: {
        extra: "Apareceu mais um pacote",
        recount: "Correção após contagem",
        spilt: "Semente entornada ou estragada",
        other: "Outro motivo",
      },
      belowZeroError: "Está a retirar mais semente do que a que resta.",
      lotClosedError:
        "Não é possível acertar um pacote terminado ou deitado fora.",
      saveFailed:
        "Não foi possível guardar o acerto. Verifique a quantidade e tente de novo.",
      positiveAmountError: "Escreva uma quantidade superior a zero.",
      addedNotice: "Adicionado ao armazém de sementes: {amount}.",
      removedNotice: "Retirado do armazém de sementes: {amount}.",
      addStockBtn: "Adicionar (+)",
      takeOffBtn: "Retirar (-)",
      amountUnitLabel: "Quantidade ({unit})",
      reasonLabel: "Motivo",
      noteOptionalLabel: "Nota (opcional)",
      notePlaceholder: "Mais informações sobre esta alteração",
      newRemainingBalance: "Quanto vai restar:",
      cannotGoBelowZero: "(não pode ficar abaixo de 0)",
      confirmFinishText:
        "Marcar esta semente como terminada? Fica fechada e não é possível voltar atrás.",
      confirmDiscardText:
        "Marcar a semente que resta como deitada fora? Fica fechada e não é possível voltar atrás.",
      markedFinishedDone: "Semente marcada como terminada.",
      markedDiscardedDone: "A semente que restava foi deitada fora.",
      confirmFinishedBtn: "Sim, terminada",
      confirmDiscardBtn: "Sim, deitar fora",
      keepOpen: "Manter aberto",
      markLotFinished: "Marcar como terminada",
      saveAdjustment: "Guardar acerto",
    },
    photos: {
      heading: "Fotografias do pacote",
      helpTopic: "as fotografias do pacote",
      fieldSowBy: "Semear até",
      fieldPacketSays: "O que diz o pacote",
      savedReopen:
        "A alteração foi guardada. Volte a abrir o pacote para a ver.",
      confirmRemove:
        "Remover esta fotografia do pacote? Não é possível recuperá-la.",
      changeFailed:
        "Não foi possível alterar essa fotografia. Volte a abrir o pacote e tente de novo.",
      prepareReadFailed:
        "Não foi possível preparar esta imagem para leitura. Experimente outra fotografia.",
      readFailed:
        "Não foi possível ler o pacote. Tente mais tarde ou escreva os dados à mão.",
      writingUnclear:
        "O texto não estava nítido. Tire uma fotografia mais de perto do lado impresso.",
      fillFailed:
        "A fotografia está guardada, mas não foi possível adicionar os dados. Tente de novo ou edite o pacote à mão.",
      filledDone: "Os dados em falta foram adicionados.",
      alreadyFilledDone: "Esses dados já estão preenchidos.",
      chooseAnotherPhoto: "Escolher outra fotografia",
      galleryLabel: "Fotografias deste pacote",
      photoNumber: "Fotografia {index}",
      mainPictureBadge: "· Imagem principal",
      showingSpeciesTitle: "Imagem da espécie",
      showingNurseryPlantTitle: "Fotografia da planta do viveiro",
      showingSpeciesBody:
        "Esta fotografia vem da biblioteca de espécies e pode ser diferente da sua variedade. Adicione uma fotografia do seu pacote para a mostrar aqui e no armazém de sementes.",
      showingNurseryPlantBody:
        "Adicione uma fotografia do pacote (frente ou verso) para a mostrar aqui ou para ler os dados em falta.",
      noPhotosTitle: "Ainda não há fotografias do pacote",
      noPhotosBody:
        "Adicione uma fotografia da frente ou do verso para que todos encontrem depressa este pacote no armazém de sementes.",
      photoLimitNote:
        "Remova uma fotografia antes de adicionar outra. Cada pacote pode ter até 30 fotografias.",
      dialogLabel: "Fotografia do pacote",
      thisIsMainPicture: "Esta é a imagem principal.",
      checkDetailsNote:
        "Compare estes dados com o pacote. Só são preenchidos os campos vazios.",
      printUnclearWarning:
        "Verifique com atenção. O texto impresso não estava nítido.",
      fillMissingDetailsBtn: "Preencher os dados em falta",
      noNewDetails:
        "Não havia dados novos para adicionar a partir desta fotografia.",
      askCanReadNote:
        "Perguntar ao Hortiplanner consegue ler esta fotografia e sugerir os dados em falta. Só a imagem é enviada. Pode verificar as sugestões antes de guardar.",
      readThisPhoto: "Ler esta fotografia",
      makeMainPicture: "Usar como imagem principal",
      removeThisPhoto: "Remover esta foto",
      closePhoto: "Fechar a fotografia",
    },
    putAway: {
      title: "Arrumar",
      helpTopic: "arrumar as sementes",
      entriesSelected: {
        one: "1 entrada selecionada",
        other: "{count} entradas selecionadas",
      },
      placeConflict:
        "Esse nome ou local não está disponível. Verifique onde fica ou escolha outro nome.",
      placeAddFailed:
        "Não foi possível adicionar o local. Verifique o nome e onde fica.",
      placeAddedReopen:
        "O local foi adicionado. Volte a abrir o armazém de sementes para o ver.",
      movePlaceUnavailable:
        "Nada foi mudado de lugar. Esse local já não está disponível. Escolha outro.",
      moveFailed:
        "Nada foi mudado de lugar. Verifique se todos os pacotes ainda estão em stock e tente de novo.",
      chosenPlaceFallback: "o local escolhido",
      boxNameLabel: "Nome da caixa",
      seedStoreNameLabel: "Nome no armazém de sementes",
      insideLabel: "Dentro de",
      addThisBox: "Adicionar esta caixa",
      addThisSeedStore: "Adicionar este armazém",
      putInLabel: "Pôr em",
      chooseBoxOrPlace: "Escolha uma caixa ou um local…",
      addBoxBtn: "Adicionar uma caixa",
      addSeedStoreBtn: "Adicionar um armazém de sementes",
      addSiteFirst: "Adicione primeiro um terreno em Locais.",
      putAwayHere: "Arrumar aqui",
    },
    linkWizard: {
      steps: {
        pickInvoice: "Escolher fatura de fornecedor",
        pickLine: "Escolher linha de sementes",
        checkAndLink: "Verificar e ligar",
      },
      chooseInvoiceError:
        "Escolha uma fatura de fornecedor antes de continuar.",
      chooseLineError:
        "Escolha a linha de sementes correspondente antes de continuar.",
      refusals: {
        AlreadyLinked:
          "Este pacote de sementes já está ligado a uma fatura de fornecedor.",
        SeedStockSetAside:
          "Esta semente saiu do armazém quando a linha da fatura foi alterada, anulada ou marcada como não sendo para o viveiro, por isso não pode ser ligada a uma fatura de fornecedor.",
        LineAlreadyUsed:
          "O pacote dessa linha da fatura já foi semeado ou acertado, por isso não pode ser unido.",
        LineHasDirectBatches:
          "Essa linha da fatura já tem lotes ligados diretamente.",
        PurchaseLineUnavailable: "Essa linha da fatura já não está ativa.",
        generic: "Não foi possível ligar este pacote. Tente de novo.",
      },
      linkedMergedNotice:
        "Este pacote está agora ligado à fatura de fornecedor e a entrada repetida por usar foi unida.",
      linkedNotice: "Este pacote está agora ligado à fatura de fornecedor.",
      sectionLabel: "Ligar pacote a uma fatura de fornecedor",
      title: "Ligar a uma fatura de fornecedor",
      subtitle:
        "{description} · Ligue este pacote à linha da fatura de fornecedor para manter o custo, o fornecedor e a fatura guardada. Os tabuleiros já semeados não mudam.",
      stepsLabel: "Passos para ligar o pacote",
      loadingInvoices: "A carregar faturas de fornecedor…",
      loadInvoicesFailed:
        "Não foi possível carregar as faturas de fornecedor. Tente novamente daqui a pouco.",
      step1Heading: "Escolha a fatura de fornecedor",
      filterInvoicesLabel: "Filtrar faturas de fornecedor",
      filterInvoicesPlaceholder: "Fornecedor, referência ou semente",
      noEligibleInvoices:
        "Não há faturas de fornecedor com linhas de sementes. Adicione primeiro a fatura em Compras.",
      seedLinesCount: {
        one: "1 linha de sementes",
        other: "{count} linhas de sementes",
      },
      step2Heading: "Escolha a linha de sementes correspondente",
      qtyPrefix: "Qtd. {qty} · ",
      netPlusVat: "{net} sem IVA + {vat} de IVA",
      netZeroVat: "{net} sem IVA (0% de IVA)",
      willMergeDuplicate: " · O stock repetido será unido se ninguém o usou",
      step3Heading: "Verifique antes de ligar",
      factSeedPacket: "Pacote de sementes",
      factSupplierInvoice: "Fatura de fornecedor",
      factSeedLine: "Linha de sementes",
      seedLineSummary: "{description} ({net} sem IVA)",
      fillMissingCheckbox:
        "Preencher o fornecedor e a referência da fatura deste pacote, se estiverem em branco, com os dados da fatura.",
      linking: "A ligar…",
      linkToThisInvoice: "Ligar a esta fatura",
    },
  },
  potSizes: {
    title: "Tamanhos de vaso",
    loadFailed:
      "Não foi possível carregar os tamanhos de vaso. Tente de novo daqui a pouco.",
    loading: "A carregar os tamanhos de vaso…",
    alreadyOnList: "Esse tamanho de vaso já está na lista.",
    enterName: "Introduza um nome.",
    addedNotice: "{name} foi adicionado.",
    savedAsNotice: "Guardado como {name}.",
    savedCountNotice: "Contagem guardada.",
    enterWholeNumber: "Escreva um número inteiro.",
    addPotSize: "Adicionar um tamanho de vaso",
    costsAndRatesFailed:
      "Não foi possível carregar os custos de envasamento nem a taxa de IVA de hoje. Tente de novo.",
    ratesFailed:
      "Não foi possível carregar a taxa normal de IVA de hoje, por isso o cálculo com IVA não aparece. Tente de novo.",
    costsFailed:
      "Não foi possível carregar os custos de envasamento. Tente de novo.",
    newPotSizeLabel: "Novo tamanho de vaso",
    howManyOptionalLabel: "Quantos temos (opcional)",
    addThisPotSize: "Adicionar este tamanho",
    emptyNote:
      "Adicione os vasos que usa, por exemplo 9cm ou 2L. Servem para calcular custos e preços.",
    nameLabel: "Nome",
    stopUsingLabel: "Deixar de usar {name}",
    stopUsingBtn: "Deixar de usar",
    needsRecount: "Conte estes vasos outra vez.",
    aboutInStock: "Há cerca de {count} em stock.",
    notCountedYet: "Estes ainda não foram contados.",
    exactInStock: "Há {count} em stock.",
    howManyLabel: "Quantos temos",
    saveCount: "Guardar contagem",
    countAriaLabel: "Contar {name}",
    countBtn: "Contar",
    renameAriaLabel: "Mudar o nome de {name}",
    renameBtn: "Mudar nome",
    potSizesNoun: "tamanhos de vaso",
    allowance: {
      tooMuch:
        "É mais do que o Hortiplanner aceita por planta. Escreva £999.99 ou menos.",
      previewWithVat: "São {amount} com IVA a {rate}%.",
      previewBeforeVat: "São {amount} sem o IVA de {rate}%.",
      saveFailed:
        "Não foi possível guardar o custo de envasamento. Tente de novo daqui a um minuto.",
      unchanged: "Esse já é o valor em uso, por isso nada mudou.",
      clearedBack:
        "Não se cobra nada por envasar em {name}, nem pelo que já está registado.",
      clearedFromToday:
        "A partir de hoje não se cobra nada por envasar em {name}. O que foi registado antes de hoje mantém o valor.",
      firstAmount:
        "Como é o primeiro valor para {name}, também se aplica ao que já está registado.",
      reachesBack:
        "Como {name} não tinha valor antes de hoje, o novo também se aplica ao que já está registado.",
      fromToday:
        "O novo valor aplica-se a partir de hoje, incluindo o que já foi registado hoje. O que é anterior mantém o valor que tinha.",
      costInputLabel:
        "Quanto custa envasar uma planta neste tamanho, com IVA (£, opcional)",
      helpText:
        "Conte o vaso, o substrato que o enche e a etiqueta. Sempre que se repicam ou reenvasam plantas para este tamanho, o lote é debitado neste valor por planta. Deixe em branco para tabuleiros de sementeira.",
      beforeVatCheckbox: "Este valor é sem IVA.",
      saveBtn: "Guardar custo de envasamento",
      fetchFailed: "Não foi possível obter o custo de envasamento.",
      summarySet:
        "Envasar uma planta neste tamanho custa {withVat} com IVA, ou seja, {beforeVat} sem IVA.",
      summaryNothing: "De momento não se cobra nada por envasar neste tamanho.",
      summaryUnset:
        "Ainda ninguém indicou quanto custa envasar uma planta neste tamanho.",
      changeAriaLabel: "Alterar o custo de envasar em {name}",
      setAriaLabel: "Definir o custo de envasar em {name}",
      changeBtn: "Alterar custo de envasamento",
      setBtn: "Definir custo de envasamento",
    },
    delivery: {
      loadFailed:
        "Não foi possível carregar os tamanhos de vaso. Feche este formulário e tente de novo.",
      removeLinkFailed:
        "Não foi possível remover esta ligação. Atualize a fatura de fornecedor e tente de novo.",
      addSizeFailed:
        "Verifique o nome do tamanho. Se já existir, escolha-o na lista ou recupere-o no armazém de sementes.",
      linkFailed:
        "Não foi possível ligar estes vasos. Verifique a fatura de fornecedor e o tamanho.",
      removeHeading: "Remover a ligação dos vasos?",
      addHeading: "Adicionar aos Tamanhos de vaso",
      removeExplainer:
        "Isto remove a ligação a {name} e desconta os vasos adicionados desde o último inventário. As contagens posteriores e os lotes ficam como estão.",
      potSizeLabel: "Tamanho do vaso",
      choosePotSize: "Escolha um tamanho de vaso",
      addNewSize: "Adicionar um tamanho novo",
      newSizePlaceholder: "9 cm",
      numberOfPotsLabel: "Número de vasos a adicionar (opcional)",
      numberOfPotsHint:
        "Escreva vasos individuais. Para duas mangas de 50, escreva 100. Deixe em branco para ligar a fatura sem alterar o stock, por exemplo se já contou os vasos.",
      afterDeliveryExact: {
        one: "Depois da entrega terá {count} vaso deste tamanho.",
        other: "Depois da entrega terá {count} vasos deste tamanho.",
      },
      afterDeliveryAbout: {
        one: "Depois da entrega terá cerca de {count} vaso deste tamanho.",
        other: "Depois da entrega terá cerca de {count} vasos deste tamanho.",
      },
      fromEmptyCheckbox:
        "Não tínhamos vasos deste tamanho antes desta entrega.",
      recordDeliveryHint:
        "A entrega fica registada. Conte todos os vasos deste tamanho no armazém de sementes quando souber quantos são.",
      removeLinkBtn: "Remover ligação",
      addPotsBtn: "Adicionar vasos ao stock",
      linkPotSizeBtn: "Ligar tamanho de vaso",
    },
  },
  consumables: {
    title: "Consumíveis",
    helpTopic: "os consumíveis",
    helpText:
      'Registe em Produção o que gasta num lote. Uma nova contagem aqui substitui a estimativa. Para trazer materiais de uma fatura, escolha "Adicionar aos Consumíveis" ao lado de uma linha de materiais em Faturas de fornecedor.',
    addConsumable: "Adicionar um material",
    loadFailed: "Não foi possível carregar os consumíveis. Tente de novo.",
    loading: "A carregar os consumíveis…",
    confirmStopUsing:
      "Deixar de usar {name}? Pode recuperá-lo mais tarde nos artigos que já não usa.",
    saveFailed: "Não foi possível guardar essa alteração. Tente de novo.",
    purchasesNote:
      'Para trazer materiais de uma fatura, escolha "Adicionar aos Consumíveis" ao lado de uma linha de materiais.',
    openSupplierInvoices: "Abrir Faturas de fornecedor",
    showStoppedCheckbox: "Mostrar o que já não usamos",
    needsCount: "Por contar",
    aboutAmount: "Cerca de {amount} {unit}",
    exactAmount: "{amount} {unit}",
    amountInStockLabel: "Quantidade em stock ({unit})",
    saveCount: "Guardar contagem",
    useAgain: "Voltar a usar",
    countAriaLabel: "Contar {name}",
    moreOptionsAriaLabel: "Mais opções para {name}",
    emptyArchived: "Não deixou de usar nenhum consumível.",
    emptyActive: "Ainda não adicionou nenhum consumível.",
    consumablesNoun: "os consumíveis",
    batchInputs: {
      potsUnit: "vasos",
      loadFailed:
        "Não foi possível carregar todos os consumíveis. Tente de novo.",
      saveFailed:
        "Não foi possível registar. Verifique o lote e os consumíveis e tente de novo.",
      recordSuppliesUsed: "Registar consumíveis usados",
      loadingSupplies: "A carregar os seus consumíveis.",
      batchLabel: "Lote",
      chooseBatch: "Escolha um lote",
      whatUsedLabel: "O que usou?",
      chooseSupply: "Escolha um material",
      groupConsumables: "Consumíveis",
      groupPotSizes: "Tamanhos de vaso",
      amountLabelBare: "Quantidade (opcional)",
      amountLabelWithUnit: "Quantidade ({unit}) (opcional)",
      amountPlaceholder: "Deixe em branco se não souber",
      exactCheckbox: "Medi a quantidade exata.",
      roughHint:
        "Uma estimativa serve. Se deixar a quantidade em branco, assinalamos o stock para contagem.",
      ownerCanAddNote:
        "O proprietário pode adicionar materiais e vasos no armazém de sementes.",
      recordUseBtn: "Registar consumo",
      chooseBatchAndSupplyFirst: "Escolha primeiro um lote e o que usou.",
      chooseSupplyFirst: "Escolha primeiro o que usou.",
    },
  },
  plants: {
    title: "Plantas",
    plantFallback: "Planta",
    backToPlant: "Voltar a {name}",
    backToPlants: "Voltar às plantas",
    changePlantCrumb: "Alterar planta",
    addPlant: "Adicionar uma planta",
    loadFailed:
      "Não foi possível carregar a lista de plantas. Tente de novo daqui a pouco.",
    loading: "A carregar as plantas…",
    potSizesAndVatFailed:
      "Não foi possível carregar os tamanhos de vaso nem as definições de IVA, por isso os preços por tamanho e as taxas de IVA não aparecem. Tente de novo.",
    potSizesFailed:
      "Não foi possível carregar os tamanhos de vaso, por isso os preços por tamanho não aparecem. Tente de novo.",
    vatMetaFailed:
      "Não foi possível carregar as definições de IVA, por isso as taxas não aparecem junto de cada opção. Tente de novo.",
    passportNoteRequired:
      "Semente regulamentada: a semente comprada desta planta precisa de um UK Plant Passport recebido do fornecedor. As plantas vendidas a empresas, ou pela internet, por telefone ou por correio, precisam sempre de um UK Plant Passport de saída.",
    passportNoteReviewSpecies:
      "Verificar passaporte da semente: confirme se a semente comprada é para semear legumes e precisa de um UK Plant Passport recebido do fornecedor. As plantas vendidas a empresas, ou pela internet, por telefone ou por correio, precisam sempre de um UK Plant Passport de saída.",
    passportNoteCheckFullName:
      "Verificar passaporte da semente: adicione o nome botânico completo para confirmar se a semente comprada precisa de um UK Plant Passport recebido. As plantas vendidas a empresas, ou pela internet, por telefone ou por correio, precisam sempre de um UK Plant Passport de saída.",
    passportNoteExempt:
      "A semente comprada desta planta não precisa de um UK Plant Passport recebido, mas as plantas vendidas a empresas, ou pela internet, por telefone ou por correio, precisam na mesma de um UK Plant Passport de saída.",
    vatStandardRate: "A taxa normal, {rate}%",
    vatStandardPlain: "A taxa normal",
    vatReducedRate: "A taxa reduzida, {rate}%",
    vatReducedPlain: "A taxa reduzida",
    vatZero: "Sem IVA (taxa zero)",
    alreadyOnList: "Essa planta já está na lista.",
    checkNameAndPrices: "Verifique o nome e os preços.",
    printHeading: "Imprimir",
    benchCardLabel: "Cartão de bancada",
    potPlantLabel: "Etiqueta de planta {size}",
    plantLabel: "Etiqueta de planta",
    changeDetailsHeading: "Alterar os dados desta planta",
    noLongerGrown: "Já não é cultivada",
    nativeToUk: "Nativa do Reino Unido",
    introducedToUk: "Introduzida no Reino Unido",
    aboutThisPlant: "Sobre esta planta",
    growingIt: "Como se cultiva",
    legendThePlant: "A planta",
    commonNameLabel: "Nome comum",
    varietyLabel: "Variedade",
    botanicalNameLabel: "Nome botânico",
    categoryLabel: "Categoria",
    legendGrowing: "Cultivo",
    lookingUpGrowing: "À procura de como se cultiva…",
    onlineDetailsUnavailable:
      "De momento não conseguimos aceder aos dados de plantas na internet. Pode adicioná-la na mesma.",
    wikipediaSuggestionsHint:
      "Os campos assinalados foram preenchidos a partir da Wikipédia. Verifique-os antes de adicionar.",
    nothingToSuggestHint:
      "Não havia nada a sugerir para esta planta, por isso escreva o que souber.",
    positionLabel: "Exposição",
    wateringLabel: "Rega",
    hardinessLabel: "Resistência ao frio",
    legendRules: "Regras aplicáveis",
    xylellaHostLabel: "Hospedeira de Xylella",
    xylellaHelpTopic: "Hospedeira de Xylella",
    notMarkedYet: "Ainda não indicado",
    highRiskXylellaNote:
      "Esta planta está na lista GB de hospedeiras de alto risco de Xylella fastidiosa.",
    protectedVarietyLabel: "Variedade protegida",
    protectedVarietyHelpTopic: "variedade protegida",
    legendVatWhenSold: "IVA na venda",
    vatHint:
      "A maioria das plantas é vendida à taxa normal. Pergunte ao seu contabilista se não tiver a certeza da taxa de uma planta.",
    vatUnregisteredNote:
      "O viveiro não está registado para IVA, por isso não cobra IVA no que vende. Ainda assim pode escolher a taxa agora, e será usada se o viveiro se registar mais tarde.",
    legendPrices: "Preços",
    priceForPotLabel: "Preço para {size} (£)",
    saveChanges: "Guardar alterações",
    addThisPlant: "Adicionar esta planta",
    findOrAddLabel: "Procurar ou adicionar uma planta",
    allPlantsHeading: "Todas as plantas",
    emptyNone: "Ainda não há plantas. Procure acima para adicionar a primeira.",
    pillXylellaHost: "Hospedeira de Xylella",
    pillRegulatedSeed: "Semente regulamentada",
    pillCheckSeedPassport: "Verificar passaporte da semente",
    quickCreate: {
      vatStandardRate: "Taxa normal ({rate}%)",
      vatStandardPlain: "Taxa normal",
      vatZero: "Sem IVA (taxa zero: legumes, fruta e ervas aromáticas)",
      vatReducedRate: "Taxa reduzida ({rate}%)",
      vatReducedPlain: "Taxa reduzida",
      minThreeLettersError:
        "Escreva pelo menos três letras para procurar uma espécie.",
      detailsWikipedia:
        "Os dados de cultivo são sugestões da Wikipédia. Verifique-os antes de guardar.",
      detailsUnavailable:
        "Não foi possível aceder aos dados de cultivo na internet. Pode criar esta planta na mesma.",
      detailsSpeciesFilled:
        "Nome botânico preenchido a partir da lista de espécies. Adicione as notas de cuidado que quiser guardar.",
      commonNameRequired: "Escreva um nome comum para esta planta.",
      duplicatePlantError:
        "Já há na sua lista uma planta com esse nome comum e essa variedade. Feche esta janela e escolha-a no menu de plantas.",
      createFailed:
        "Não foi possível criar a planta. Verifique os campos e tente de novo.",
      title: "Criar nova planta",
      subtitle:
        "Adicione esta planta à sua lista sem sair do rascunho da fatura de fornecedor.",
      lookupSectionLabel: "Pesquisa de espécies",
      lookupLabel: "Procurar nome botânico e notas de cuidado",
      lookupPlaceholder: "Procure por nome comum ou botânico…",
      lookingUp: "A procurar…",
      lookUpSpecies: "Procurar espécie",
      linkedToPrefix: "Ligada a",
      clearSpeciesLink: "Remover a ligação à espécie",
      loadingDetails: "À procura de dados de cultivo…",
      lookupOfflineNote:
        "Não foi possível aceder às listas de plantas na internet, por isso só aparecem as espécies guardadas.",
      noSpeciesMatched:
        'Nenhuma espécie corresponde a "{query}". Pode guardar esta planta à mão mais abaixo.',
      varietyPlaceholder: "p. ex., Mammoth Mixed",
      botanicalOptionalLabel: "Nome botânico (opcional)",
      botanicalPlaceholder: "p. ex., Lathyrus odoratus",
      categoryOptionalLabel: "Categoria (opcional)",
      categoryPlaceholder: "p. ex., anual, vivaz, hortícola",
      vatWhenSoldLabel: "IVA na venda",
      positionOptional: "Exposição (opcional)",
      wateringOptional: "Rega (opcional)",
      hardinessOptional: "Resistência ao frio (opcional)",
      xylellaHighRiskAuto:
        "Este nome botânico está na lista GB de hospedeiras de Xylella de alto risco, por isso vamos marcar automaticamente a planta como hospedeira.",
      xylellaNotHighRiskAuto:
        "Este nome botânico não é hospedeiro de Xylella de alto risco em GB, por isso vamos marcar automaticamente a planta como não hospedeira.",
      xylellaAutoHint:
        "Quando guarda um nome botânico claro, verificamos automaticamente se a planta é hospedeira de Xylella.",
      creatingPlant: "A criar a planta…",
      createNamedPlant: "Criar {name}",
      createAndSelectPlant: "Criar e escolher a planta",
    },
  },
  mothers: {
    title: "Plantas-mãe",
    helpTopic: "plantas-mãe",
    helpText:
      "São as plantas guardadas para tirar estacas. Cada lote de estacas recebe um número seguido e remete para a sua planta-mãe.",
    addMotherPlant: "Adicionar uma planta-mãe",
    changeMotherPlant: "Alterar a planta-mãe",
    loadFailed:
      "Não foi possível carregar as plantas-mãe. Tente de novo daqui a pouco.",
    loading: "A carregar as plantas-mãe…",
    notFound: "Não foi encontrada essa planta-mãe.",
    detailLoadFailed:
      "Não foi possível carregar essa planta-mãe. Tente de novo.",
    plantsAndPlacesFailed:
      "Não foi possível carregar as plantas nem os locais. Tente de novo antes de adicionar uma planta-mãe.",
    plantsFailed:
      "Não foi possível carregar as plantas, por isso ainda não pode escolher uma para a planta-mãe. Tente de novo.",
    placesFailed:
      "Não foi possível carregar os locais, por isso não pode escolher um local para a planta-mãe até carregarem.",
    noCuttingsYet: "Ainda não se tiraram estacas",
    cuttingsSummaryBare: {
      one: "1 lote de estacas",
      other: "{count} lotes de estacas",
    },
    cuttingsSummaryWithLast: {
      one: "1 lote de estacas, o último {day}",
      other: "{count} lotes de estacas, o último {day}",
    },
    columns: {
      name: "Nome",
      plant: "Planta",
      where: "Onde",
      cuttings: "Estacas",
    },
    duplicateOrConflictError:
      "Essa planta já tem uma planta-mãe com esse nome, ou as estacas dela são de outra planta.",
    choosePlantAndNameError: "Escolha a planta e dê um nome à planta-mãe.",
    confirmStopUsing:
      "Deixar de usar {name}? As estacas já tiradas continuam registadas.",
    archiveFailed: "Não foi possível deixar de usar {name}. Tente de novo.",
    cuttingsTakenAria: "Estacas tiradas de {name}",
    cuttingsTakenBtn: "Estacas tiradas",
    changeAria: "Alterar {name}",
    chooseOption: "Escolher…",
    namePlaceholder: "Junto à porta",
    whereOptionalLabel: "Onde está (opcional)",
    addThisMotherPlant: "Adicionar esta planta-mãe",
    cuttingsRoundBatch: "Estacas {round}: lote {code}",
    startDateNotKnown: "Data de início desconhecida",
    traceBtn: "Rastrear",
    noCuttingsRecorded: "Ainda não se tiraram estacas dela.",
    emptyNone: "Ainda não há plantas-mãe.",
    emptyBody:
      "Adicione as plantas-mãe de onde tira estacas, para que cada lote de estacas remonte à sua planta-mãe.",
    addFirstMotherPlant: "Adicionar a primeira planta-mãe",
    motherPlantsNoun: "plantas-mãe",
  },
  trace: {
    title: "Rastrear um lote",
    helpTopic: "rastrear um lote",
    helpText:
      "Aqui vê de onde veio um lote, os passaportes recebidos com ele, o que lhe foi feito e quem o comprou, que é o que um inspetor fitossanitário pede para ver. Procure um lote pelo código, por um tabuleiro ou vaso em que tenha estado, pela planta, pelo número de lote do pacote, pelo fornecedor ou por quem levou as plantas.",
    batchCrumb: "Lote {code}",
    loadFailed:
      "Não foi possível carregar os lotes. Tente de novo daqui a pouco.",
    notFound: "Não foi encontrado esse lote.",
    reportLoadFailed:
      "Não foi possível carregar o relatório desse lote. Tente de novo.",
    backToTrace: "Voltar a Rastrear um lote",
    printReport: "Imprimir este relatório",
    printAgain: "Imprimir de novo",
    searchLabel: "Lote, tabuleiro, planta, semente, fornecedor ou cliente",
    searchPlaceholder: "Por exemplo, B000012",
    searchHint:
      "Também pode procurar por qualquer número de registo de um fornecedor.",
    loadingBatches: "A carregar os lotes…",
    newestBatchesHeading: "Lotes mais recentes",
    noBatchMatches: "Nenhum lote corresponde.",
    noBatchesYet: "Ainda não há lotes.",
    sourceLabels: {
      SeedLot: "De semente",
      BoughtIn: "Comprado como planta",
      Cuttings: "De estacas",
    },
    startDateNotKnownLower: "data de início desconhecida",
    batchesNoun: "lotes",
  },
} as const;
