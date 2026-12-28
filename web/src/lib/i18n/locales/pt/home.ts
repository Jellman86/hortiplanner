export const home = {
  greeting: "Olá, {name}",
  screenTitles: {
    home: "Registar trabalho",
    container: "Tabuleiro",
    start: "Novo lote",
    healthCheck: "Verificação fitossanitária",
    camera: "Ler código",
    settings: "Definições",
    production: "Tabuleiros e trabalho em lote",
    place: "Local",
    moveMany: "Mover tabuleiros",
    labelSheets: "Etiquetas em A4",
    plants: "Plantas",
    manage: "Gerir",
    ask: "Perguntar ao Hortiplanner",
    needs: "Para rever",
  },
  crumbs: {
    recordWork: "Registar trabalho",
    production: "Produção",
    scan: "Ler código",
    needsALook: "Para rever",
    plants: "Plantas",
    ask: "Perguntar ao Hortiplanner",
    settings: "Definições",
  },
  topbar: {
    ask: "Perguntar ao Hortiplanner",
    recordedWorkRegionAria: "Trabalho registado",
  },
  banners: {
    backupsStopped:
      "As cópias de segurança podem ter parado. Os registos do viveiro não estão protegidos até isto ser resolvido.",
    backupsNeverReported:
      "O Hortiplanner nunca recebeu confirmação das cópias de segurança. Verifique se os registos do viveiro estão a ser salvaguardados.",
    seeBackups: "Ver cópias de segurança",
    sending: "A enviar…",
    sendNow: "Enviar agora",
    couldntBeSaved: "Não foi possível guardar: {description}",
    forgetIt: "Descartar",
    othersWaiting: {
      one: "{count} registo feito por {name} está à espera neste dispositivo. Será enviado quando {name} iniciar sessão aqui.",
      other:
        "{count} registos feitos por {name} estão à espera neste dispositivo. Serão enviados quando {name} iniciar sessão aqui.",
    },
    queueUpdateFailed:
      "Este dispositivo não conseguiu atualizar o trabalho em espera. Verifique o armazenamento e tente novamente.",
    queueKeepOpenFailed:
      "Este dispositivo não conseguiu atualizar o trabalho em espera. Mantenha o Hortiplanner aberto e tente novamente.",
    noPlaceLabel: "Nenhum local tem a etiqueta {code}.",
    againPrefix: "Outra vez: {description}",
    againWithLabel: "Outra vez: {description}{dot} Etiqueta: {code}",
    undonePrefix: "Desfeito: {words}",
    trayNotUndone: "{code} não foi desfeito. {problem}",
    undoConfirm:
      "Desfazer «{description}»? Mantém-se no histórico do tabuleiro marcado como desfeito.",
  },
  signal: {
    noSignal: "Não há rede.",
    cantReach:
      "De momento este dispositivo não consegue chegar ao Hortiplanner.",
    carryOn:
      "Pode continuar a registar trabalho nos tabuleiros. Fica guardado neste dispositivo e é enviado mais tarde.",
    waiting: {
      one: "{count} registo está à espera de ser enviado. Mantenha o Hortiplanner aberto e será enviado assim que possível.",
      other:
        "{count} registos estão à espera de ser enviados. Mantenha o Hortiplanner aberto e serão enviados assim que possível.",
    },
    alertsNotChecked:
      "De momento não é possível verificar os alertas e as tarefas.",
    see: "Ver o que está à espera",
    hide: "Ocultar o que está à espera",
    listAria: "Trabalho à espera de ser enviado",
  },
  gettingStartedDismissFailed:
    "A lista de primeiros passos foi ocultada neste dispositivo, mas não foi possível guardar isso no servidor.",
  readyNotice:
    "Está tudo pronto. Quando acontecer algo a um tabuleiro, leia a etiqueta e carregue no que aconteceu.",
  reloadButton: "Recarregar",
  laterButton: "Mais tarde",
  waitingBlockedAll: {
    one: '1 registo está à espera atrás de trabalho que não foi possível guardar. Use "Tentar novamente" ou "Esquecer" abaixo para ser enviado.',
    other:
      '{count} registos estão à espera atrás de trabalho que não foi possível guardar. Use "Tentar novamente" ou "Esquecer" abaixo para serem enviados.',
  },
  waitingBlockedSome: {
    one: '1 registo está à espera de ser enviado ({blocked} atrás do trabalho abaixo que não foi possível guardar). Mantenha o Hortiplanner aberto quando voltar a ter rede e use "Tentar novamente" ou "Esquecer" abaixo no que não foi guardado.',
    other:
      '{count} registos estão à espera de ser enviados ({blocked} atrás do trabalho abaixo que não foi possível guardar). Mantenha o Hortiplanner aberto quando voltar a ter rede e use "Tentar novamente" ou "Esquecer" abaixo no que não foi guardado.',
  },
  unsavedPhotosOneTray: {
    one: "1 fotografia ainda não foi guardada. Mantenha o Hortiplanner aberto e volte ao tabuleiro dela quando tiver rede para tentar de novo.",
    other:
      "{count} fotografias ainda não foram guardadas. Mantenha o Hortiplanner aberto e volte ao tabuleiro delas quando tiver rede para tentar de novo.",
  },
  unsavedPhotosMultiTrays: {
    one: "1 fotografia ainda não foi guardada. Mantenha o Hortiplanner aberto e volte ao tabuleiro dela quando tiver rede para tentar de novo.",
    other:
      "{count} fotografias ainda não foram guardadas. Mantenha o Hortiplanner aberto e volte aos tabuleiros delas quando tiver rede para tentar de novo.",
  },
  otherWaitingNamed: {
    one: "1 registo de {name} está à espera neste dispositivo. É enviado quando {name} iniciar sessão aqui.",
    other:
      "{count} registos de {name} estão à espera neste dispositivo. São enviados quando {name} iniciar sessão aqui.",
  },
  otherWaitingAnonymous: {
    one: "1 registo anterior está à espera neste dispositivo. É enviado quando quem o fez iniciar sessão aqui.",
    other:
      "{count} registos anteriores estão à espera neste dispositivo. São enviados quando quem os fez iniciar sessão aqui.",
  },
  signOutWaitingWorkSentence: {
    one: "1 registo seu ainda está à espera de ser enviado e segue da próxima vez que iniciar sessão neste dispositivo.",
    other:
      "{count} registos seus ainda estão à espera de ser enviados e seguem da próxima vez que iniciar sessão neste dispositivo.",
  },
  signOutWaitingPhotosSentence: {
    one: "Se terminar sessão, perde-se 1 fotografia por guardar neste dispositivo.",
    other:
      "Se terminar sessão, perdem-se {count} fotografias por guardar neste dispositivo.",
  },
  signOutWaitingBoth: "{waiting} {photos} Terminar sessão mesmo assim?",
  signOutWaitingOnlyWork: {
    one: "1 registo seu ainda está à espera de ser enviado e segue da próxima vez que iniciar sessão neste dispositivo. Terminar sessão mesmo assim?",
    other:
      "{count} registos seus ainda estão à espera de ser enviados e seguem da próxima vez que iniciar sessão neste dispositivo. Terminar sessão mesmo assim?",
  },
  signOutWaitingOnlyPhotos: {
    one: "Se terminar sessão, perde-se 1 fotografia por guardar neste dispositivo. Terminar sessão mesmo assim?",
    other:
      "Se terminar sessão, perdem-se {count} fotografias por guardar neste dispositivo. Terminar sessão mesmo assim?",
  },
  signOutEverywhereBoth:
    "Terminar sessão neste dispositivo e em todos os outros telemóveis e computadores onde tem sessão iniciada? {waiting} {photos}",
  signOutEverywhereWork: {
    one: "Terminar sessão neste dispositivo e em todos os outros telemóveis e computadores onde tem sessão iniciada? 1 registo seu ainda está à espera de ser enviado e segue da próxima vez que iniciar sessão neste dispositivo.",
    other:
      "Terminar sessão neste dispositivo e em todos os outros telemóveis e computadores onde tem sessão iniciada? {count} registos seus ainda estão à espera de ser enviados e seguem da próxima vez que iniciar sessão neste dispositivo.",
  },
  signOutEverywherePhotos: {
    one: "Terminar sessão neste dispositivo e em todos os outros telemóveis e computadores onde tem sessão iniciada? Perde-se 1 fotografia por guardar neste dispositivo.",
    other:
      "Terminar sessão neste dispositivo e em todos os outros telemóveis e computadores onde tem sessão iniciada? Perdem-se {count} fotografias por guardar neste dispositivo.",
  },
  signOutEverywhereFailed:
    "Não foi possível terminar sessão nos outros dispositivos. Tente de novo.",
  done: {
    savedOnDevice: "{message}. Guardado neste dispositivo por agora.",
    seeTraysAt: "Ver os tabuleiros em {place}",
    undoQueuedFor: "Anulação guardada neste dispositivo por agora: {words}",
  },
  lookup: {
    heading: "Encontrar um tabuleiro ou local",
    useCamera: "Usar a câmara",
    codeLabel: "Leia uma etiqueta ou escreva o código",
    codePlaceholderShort: "C000012",
    codePlaceholderLong: "Código de tabuleiro ou local",
    codeEmptyAlert:
      "A caixa está vazia. Leia uma etiqueta ou escreva o código impresso, como C000012 para um tabuleiro ou P0003 para um local.",
    openLabelButton: "Abrir esta etiqueta",
    findTrayLabel: "Sem etiqueta? Encontrar tabuleiro",
    findTrayPlaceholder: "Planta, local ou código",
    findTrayEmpty:
      "Não há nenhum tabuleiro assim. Experimente o nome da planta ou toque na lupa em cima.",
    fromDeviceNotice:
      "Não foi possível carregar os tabuleiros mais recentes, por isso a pesquisa usa os últimos guardados neste dispositivo.",
    traysFoundAria: "Tabuleiros encontrados",
    emptyContainer: "Vazio",
    noPlaceRecorded: "Nenhum local registado",
    showingFirst:
      "A mostrar os primeiros {shown} de {total}. Escreva mais para afinar.",
  },
  startSomethingNew: {
    heading: "Começar algo novo",
    printLabelsA4: "Imprimir etiquetas em A4",
    printLabelsA4Hint:
      "Imprima etiquetas de tabuleiros, locais ou plantas em folhas autocolantes.",
  },
  recent: {
    heading: "Recente",
    doItAgain: "Fazer outra vez",
    showFewer: "Mostrar menos entradas",
    showAll: "Mostrar todo o trabalho recente",
    showMore: "Mostrar mais trabalho recente",
    loadMore: "Carregar mais trabalho recente",
    loadMoreFailed:
      "Não foi possível carregar o trabalho mais antigo. Tente de novo daqui a pouco.",
    olderWorkHint: "Encontra o trabalho mais antigo no histórico do tabuleiro.",
    undoAll: "Desfazer os {count}",
    hideTrays: "Ocultar tabuleiros",
    showTrays: {
      one: "Mostrar 1 tabuleiro",
      other: "Mostrar {count} tabuleiros",
    },
    confirmUndoGroup:
      'Desfazer "{summary}"? Cada registo fica no histórico do seu tabuleiro, marcado como desfeito.',
    empty:
      "Ainda não foi registado nada. Leia uma etiqueta, encontre um tabuleiro ou comece um novo lote.",
    printLabel: "Imprimir etiqueta",
    printLabelCode: "Imprimir etiqueta {code}",
  },
  benchBar: {
    regionAria: "Fases do viveiro",
    numbersFrom: "Estes números foram atualizados {when}.",
    numbersNotKnown: "De momento não é possível mostrar estes números.",
    buying: "Compras",
    seedStore: "Armazém de sementes",
    growing: "Cultivo",
    ready: "Pronto",
    plantLinesWaiting: {
      one: "linha de plantas em espera",
      other: "linhas de plantas em espera",
    },
    invoicesLogged: {
      one: "fatura registada",
      other: "faturas registadas",
    },
    packetsToCheck: {
      one: "{count} pacote · {uncertain} por verificar",
      other: "{count} pacotes · {uncertain} por verificar",
    },
    packetsReadyToSow: {
      one: "pacote pronto a semear",
      other: "pacotes prontos a semear",
    },
    traysGrowing: {
      one: "tabuleiro em cultivo",
      other: "tabuleiros em cultivo",
    },
    traysReadyToSell: {
      one: "tabuleiro pronto para venda",
      other: "tabuleiros prontos para venda",
    },
  },
  jobsDue: {
    needsAttention: "Resolver primeiro",
    needsALook: "Para rever",
    goTo: "Ir para {place}",
    alertsRefreshFailed:
      "Não foi possível atualizar os alertas. Abra o sino para tentar novamente.",
    jobsRefreshFailed:
      "Não foi possível atualizar as tarefas. Verifique a ligação e tente novamente.",
    jobDoneStatus: "{title} concluída.",
    markDoneFailed: "Não foi possível marcar como concluída.",
    markDoneOffline: "Marcar uma tarefa como concluída precisa de rede.",
    undoTooLate:
      "Já não é possível desfazer, pois uma tarefa só pode ser desfeita durante um quarto de hora.",
    undoOffline: "Desfazer precisa de rede.",
    heading: "Tarefas pendentes",
    noneDueToday: "Não há tarefas para hoje.",
    daysLate: {
      one: "{count} dia de atraso",
      other: "{count} dias de atraso",
    },
    dueToday: "Para hoje",
    lastDone: "última vez {day}",
    lastDoneBy: "última vez {day} por {by}",
    showFewerJobs: "Mostrar menos tarefas",
    showAllJobsDue: {
      one: "Mostrar a tarefa por fazer ({count})",
      other: "Mostrar as {count} tarefas por fazer",
    },
    seeAllJobs: "Ver todas as tarefas",
    todayHeading: "Hoje",
    upToDate: "Está tudo em dia. Não há nada à sua espera aqui.",
    upToDateStaff: "Não há tarefas para hoje.",
  },
  needs: {
    heading: "Para rever",
    viewAria: "Vista Para rever",
    alertsTab: "Alertas",
    missingDetailsTab: "Dados em falta",
    checkFailed:
      "Não foi possível verificar esta lista agora. Tente novamente daqui a um minuto.",
    offlineCheckedAt:
      "Esta lista foi verificada pela última vez às {checked}, e não há rede para voltar a verificar.",
    offlineNeedsSignal: "Esta lista precisa de rede.",
    needsAttention: "Resolver primeiro",
    housekeeping: "Manutenção",
    nothingNeedsALook: "Nada precisa de revisão neste momento.",
    nothingNeedsALookStaff:
      "Agora não há lembretes para si. Os de sanidade vegetal e papelada vão para o proprietário.",
    openMissingDetails: "Abrir Dados em falta ({count})",
    placeNames: {
      record: "Registar trabalho",
      data: "Dados e cópias de segurança",
      nursery: "Dados do viveiro",
      register: "Registo fitossanitário",
      plants: "Plantas",
      climate: "Clima",
      invoices: "Faturas de venda",
      production: "Produção",
      "seed-stock": "Armazém de sementes",
      jobs: "Tarefas",
      costs: "Custos por preencher",
      resolve: "Dados em falta",
    },
    kickers: {
      syncIssue: "Problema de sincronização",
      backups: "Cópias de segurança",
      plantHealth: "Sanidade vegetal",
      passports: "Passaportes",
      seedStore: "Armazém de sementes",
      jobs: "Tarefas",
      traceability: "Proveniência",
      costs: "Custos",
      invoices: "Faturas de venda",
      production: "Produção",
      climate: "Clima",
      other: "Outro",
    },
    actions: {
      reviewUnsaved: "Rever trabalho por guardar",
      checkBackups: "Verificar cópias de segurança",
      viewHeldTrays: "Ver tabuleiros retidos",
      openConsignments: "Abrir expedições",
      updateNurseryDetails: "Atualizar dados do viveiro",
      updateRenewalDate: "Atualizar data de renovação",
      checkPlantHealth: "Verificar sanidade vegetal",
      recordPassports: "Registar passaportes",
      addBotanicalNames: "Adicionar nomes botânicos",
      checkXylella: "Verificar hospedeiras de Xylella",
      checkSeedStore: "Verificar armazém de sementes",
      viewLateJobs: "Ver tarefas atrasadas",
      openRecordWork: "Abrir Registar trabalho",
      linkSeedAndInvoices: "Indicar a proveniência",
      fillInCosts: "Preencher custos",
      viewOverdueInvoices: "Ver faturas de venda em atraso",
      countSeedlings: "Contar plântulas",
      reviewReadyTrays: "Rever tabuleiros prontos",
      checkSeedPackets: "Verificar pacotes de sementes",
      openClimate: "Abrir Clima",
    },
    refusedTitle: {
      one: "{count} registo que fez não pôde ser guardado",
      other: "{count} registos que fez não puderam ser guardados",
    },
    refusedWhy: {
      one: "Ainda está neste dispositivo. Pode tentar novamente ou esquecê-lo em Registar trabalho.",
      other:
        "Ainda estão neste dispositivo. Pode tentar novamente ou esquecer cada um em Registar trabalho.",
    },
    bellName: {
      zero: "Para rever, nada neste momento",
      one: "Para rever, {count} item",
      other: "Para rever, {count} itens",
    },
    announcementOne: "Há algo novo para rever: {title}.",
    announcementMany: {
      one: "Há mais {count} coisa para rever.",
      other: "Há mais {count} coisas para rever.",
    },
  },
  camera: {
    scanHeading: "Ler uma etiqueta",
    fallbackHeading: "Encontrar um tabuleiro ou local",
    stopCamera: "Parar a câmara",
    unavailable: "A câmara não está disponível",
    stillUnavailable: "A câmara continua indisponível",
    continuousUnavailable:
      "A câmara não está disponível. Verifique se o Hortiplanner tem permissão para a usar.",
    startingCamera: "A iniciar a câmara…",
    tryCameraAgain: "Tentar a câmara novamente",
    typeInstead: "Escrever o código",
    useTheCamera: "Usar a câmara",
    instructions: "Aponte a câmara para o código quadrado na etiqueta.",
    problems: {
      notAllowed:
        "O Hortiplanner não tem permissão para usar a câmara. Pode escrever o código ou pesquisar o tabuleiro abaixo. Para ler códigos, autorize a câmara nas definições do navegador e tente novamente.",
      notFound:
        "Não encontrámos nenhuma câmara neste dispositivo. Pode escrever o código ou pesquisar o tabuleiro abaixo.",
      inUse:
        "A câmara não iniciou. Outra aplicação pode estar a usá-la. Escreva o código, pesquise o tabuleiro abaixo ou feche a outra aplicação e tente novamente.",
      generic:
        "A câmara não iniciou. Escreva o código, pesquise o tabuleiro abaixo ou tente novamente a câmara.",
    },
  },
} as const;
