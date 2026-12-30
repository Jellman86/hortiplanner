export const tray = {
  stages: {
    Sown: "Semeado",
    Cuttings: "Estacas",
    BoughtIn: "Comprado",
    Germinated: "Germinado",
    PrickedOut: "Repicado",
    PottedOn: "Envasado",
    Ready: "Pronto",
    notRecorded: "Sem registo",
  },
  timeAtStage: {
    today: "hoje",
    days: {
      one: "{count} dia",
      other: "{count} dias",
    },
  },
  chipTrays: {
    one: "{count} tabuleiro",
    other: "{count} tabuleiros",
  },
  purpose: {
    ForSale: {
      label: "Para venda",
      shortLabel: "Para venda",
      hint: "Plantas do viveiro para vender diretamente ou com fatura de venda.",
    },
    DisplayOrSeedSaving: {
      label: "Exposição / semente",
      shortLabel: "Exposição / semente",
      hint: "Ficam no viveiro para exposição ou recolha de semente. Continuam nas verificações fitossanitárias, mas nunca são marcadas como prontas nem vendidas.",
    },
    PersonalUse: {
      label: "Uso pessoal",
      shortLabel: "Uso pessoal",
      hint: "Jardim particular ou consumo familiar. Fica fora de vendas, custos e listas comerciais.",
    },
  },
  containerKinds: {
    Tray: "Tabuleiro",
    PotGroup: "Grupo de vasos",
    BenchLot: "Grupo solto numa bancada",
    GardenBed: "Canteiro",
  },
  containerKindsPlural: {
    Tray: "tabuleiros",
    PotGroup: "grupos de vasos",
    BenchLot: "grupos soltos numa bancada",
    GardenBed: "canteiros",
  },
  sowing: {
    choices: {
      Counted: "Contei-as",
      About: "Cerca de…",
      Grams: "Por peso",
      Packet: "Um pacote",
      Unknown: "Não sei",
    },
    packetShares: {
      Whole: "Pacote inteiro",
      Half: "Metade",
      Part: "Parte",
    },
    aboutSeeds: {
      one: "cerca de {count} semente",
      other: "cerca de {count} sementes",
    },
    grams: "{amount} g",
    wholePacket: "um pacote inteiro",
    wholePackets: {
      one: "{count} pacote inteiro",
      other: "{count} pacotes inteiros",
    },
    halfPacket: "meio pacote",
    partPacket: "parte de um pacote",
    notKnown: "desconhecido",
    notKnownCap: "Desconhecido",
    amountNotKnown: "quantidade desconhecida",
    aboutSeedsOf: {
      one: "Cerca de {count} semente de",
      other: "Cerca de {count} sementes de",
    },
    gramsOf: "{amount} g de",
    aPacketOf: "Um pacote de",
    packetsOf: {
      one: "{count} pacote de",
      other: "{count} pacotes de",
    },
    halfPacketOf: "Meio pacote de",
    partPacketOf: "Parte de um pacote de",
    someOf: "Algumas",
    aboutLine: "Cerca de {count}",
  },
  layout: {
    inLayout: "Em {layout}",
    inLayoutCells: "Em {layout} alvéolos",
    inLayoutLower: "em {layout}",
    inLayoutCellsLower: "em {layout} alvéolos",
    halfSeedTray: "Meio tabuleiro de sementeira",
    halfSeedTrayLower: "meio tabuleiro de sementeira",
    halfModuleTray: "Meio tabuleiro de {cells} alvéolos",
    halfModuleTrayLower: "meio tabuleiro de {cells} alvéolos",
    seedTrays: {
      one: "{amount} tabuleiro de sementeira",
      other: "{amount} tabuleiros de sementeira",
    },
    moduleTrays: {
      one: "{amount} tabuleiro de {cells} alvéolos",
      other: "{amount} tabuleiros de {cells} alvéolos",
    },
    cellsUsedIn: {
      one: "{count} alvéolo usado em {trays}",
      other: "{count} alvéolos usados em {trays}",
    },
    halfATray: "meio tabuleiro",
    traysCount: {
      one: "{amount} tabuleiro",
      other: "{amount} tabuleiros",
    },
    cellsUsedOutOf: {
      one: "{count} alvéolo usado de {capacity} em {trays}.",
      other: "{count} alvéolos usados de {capacity} em {trays}.",
    },
    plantsWontFit:
      "{plants} plantas não cabem em {trays} de {cells} alvéolos. Adicione tabuleiros ou verifique a contagem.",
  },
  lossReasons: {
    FailedToGerminate: "Não germinou",
    DampingOff: "Tombamento de plântulas",
    Pest: "Praga",
    Disease: "Doença",
    Frost: "Geada",
    Other: "Outro",
  },
  outcomes: {
    signedOut: "A sua sessão terminou. Inicie sessão novamente.",
    belowZero:
      "Não há tantas aqui. Verifique o número ou faça uma contagem do stock.",
    belowZeroBeforeCount:
      "O tabuleiro não tinha tantas plantas nessa altura, antes de uma contagem posterior. Verifique a data e o número, ou abra o histórico do tabuleiro para ver o trabalho e a contagem anteriores.",
    belowZeroBeforeCountCorrect:
      "Não é possível guardar essa alteração, porque deixaria menos de zero plantas no tabuleiro antes de uma contagem posterior. Abra o histórico do tabuleiro para ver o trabalho e a contagem anteriores.",
    notInContainer:
      "Essa planta não está neste tabuleiro. Comece novamente pela etiqueta.",
    idInUse: "Misturou-se com outro registo em curso. Volte a registar.",
    soldByInvoice:
      "Não é possível desfazer uma venda aqui. Anule-a com uma nota de crédito, em Faturas de venda.",
    beforeStart:
      "Esse dia é anterior ao início deste tabuleiro. Escolha uma data posterior.",
    seedOnly:
      "Isso deixaria um tabuleiro num armazém ou caixa de sementes. Mova-o primeiro para uma estufa, bancada ou canteiro.",
    onSite:
      "Isso deixaria um tabuleiro numa propriedade geral, onde tabuleiros não podem ficar. Mova-o primeiro para uma estufa, bancada ou canteiro.",
    notCountedSold:
      "Este tabuleiro ainda não foi contado; conte-o antes de registar uma venda.",
    notCounted:
      "Ninguém contou este tabuleiro ainda. Abra-o novamente e indique quantas retirou e quantas restam.",
    nowCountedTransfer:
      "Alguém contou este tabuleiro entretanto. Abra-o novamente para transferir a partir do total contado.",
    nowCounted:
      "Alguém contou este tabuleiro entretanto. Abra-o novamente e indique quantas se perderam.",
    noLongerSown:
      "Este tabuleiro já não está na fase Semeado em Produção. Abra o tabuleiro para ver o que foi registado.",
    answered:
      "Alguém já indicou o custo deste lote, pelo que o seu valor não foi guardado. O proprietário pode alterá-lo se estiver errado.",
    suppliesUsed:
      "Desfaça os consumíveis usados neste lote em Produção antes de desfazer o seu início.",
    countedSince:
      "Ainda não é possível desfazer, porque as plantas foram contadas depois. Abra o tabuleiro para onde foram, desfaça essa contagem no histórico e depois desfaça isto.",
    examinedForPassport:
      "Essa verificação pertence a um passaporte fitossanitário e não pode ser desfeita.",
    seedStockUnavailable:
      "Esse pacote já foi terminado ou deitado fora. Escolha outro ou veja no armazém de sementes.",
    exceedsRemainingSeed:
      "Esse lote de sementes não tem saldo restante suficiente para essa sementeira. Confirme o saldo ou registe sem medir.",
    plantHealthHold:
      "Estas plantas estão em retenção fitossanitária. Mantenha-as isoladas e contacte a APHA antes de mover, vender ou tratar.",
    notForSaleSold:
      "Lotes de exposição, semente própria e uso pessoal não podem ser vendidos. Altere primeiro a finalidade do lote se quiser colocá-los à venda.",
    notForSaleReady:
      "Lotes de exposição, semente própria e uso pessoal não podem ser marcados como prontos para venda.",
    alreadyCorrected: "Isso já foi corrigido.",
    storageFailed:
      "Este dispositivo não conseguiu guardar o trabalho. Mantenha este ecrã aberto e tente novamente com ligação.",
    storageUncertain:
      'O armazenamento deste dispositivo está cheio e a resposta perdeu-se, por isso este trabalho pode já estar guardado. Veja "Recente" em "Registar trabalho" ou o histórico do tabuleiro, ou tente de novo agora.',
    serverError:
      "O Hortiplanner teve um problema ao guardar isto. Pode tentar de novo.",
    rejected: "Não foi aceite. Verifique e tente novamente.",
    undoDepends:
      "Não é possível desfazer porque trabalho posterior depende disto.",
    undoDependsFirst:
      "Não é possível desfazer, porque há trabalho posterior que depende disto. Desfaça primeiro o trabalho posterior.",
    undoBelowZeroBeforeCount:
      "Não é possível desfazer, porque deixaria menos de zero plantas no tabuleiro antes de uma contagem posterior. Abra o histórico do tabuleiro para ver o trabalho e a contagem anteriores.",
    undoCountedHereFirst:
      "Ainda não é possível desfazer, porque as plantas foram contadas depois. Desfaça primeiro a contagem e depois isto.",
    countedSinceNote:
      " O tabuleiro foi contado depois, pelo que mantém a quantidade contada.",
  },
  hardiness: {
    H1a: "H1a, manter acima de 15 °C",
    H1b: "H1b, manter acima de 10 °C",
    H1c: "H1c, manter acima de 5 °C",
    H2: "H2, resiste até 1 °C",
    H3: "H3, resiste até -5 °C",
    H4: "H4, resiste até -10 °C",
    H5: "H5, resiste até -15 °C",
    H6: "H6, resiste até -20 °C",
    H7: "H7, resiste abaixo de -20 °C",
  },
  recent: {
    alreadyGrowingSeed:
      "Registo de {quantity} {plant} já em cultivo, de semente (data de início desconhecida){where}{inTrays}",
    alreadyGrowingBoughtIn:
      "Registo de {quantity} {plant} já em cultivo (comprado, data de início desconhecida){where}{inTrays}",
    alreadyGrowingCuttings:
      "Registo de {quantity} {plant} já em cultivo, de estacas (data de início desconhecida){where}{inTrays}",
    alreadyGrowingOther:
      "Registo de {quantity} {plant} já em cultivo (data de início desconhecida){where}{inTrays}",
    sowedUncounted: "Sementeira: {plant}{where}{inTrays}",
    sowedCounted: "Sementeira: {quantity} {plant}{where}{inTrays}",
    received: "Entrada: {quantity} {plant}{where}{inTrays}",
    cuttings: "Estacas feitas: {quantity} de {plant}{where}{inTrays}",
    lostAll: "Perda total: {plant} ({reason})",
    lostSome: "Perda parcial: {plant} ({reason})",
    lostCount: "Perda: {quantity} {plant} ({reason})",
    moved: "{code}: movimento{where}",
    pottedOn: "Envasamento: {quantity} {plant}{inTrays}",
    prickedOut: "Repicagem: {quantity} {plant}{inTrays}",
    counted: "{code}: contagem feita",
    germinated: "{code}: germinou",
    ready: "{code} marcado pronto",
    treated: "{code}: tratamento com {product}",
    examinedHold: "{code}: posto em retenção fitossanitária",
    examinedAphaReported: "{code}: comunicação à APHA registada",
    examinedReleased: "{code}: retenção fitossanitária levantada",
    examinedReleasedMistake:
      "{code}: retenção fitossanitária retirada, por ter sido registada por engano",
    examinedMinor: "Registou problema fitossanitário ligeiro em {code}",
    examinedPassport: "{code} verificado para um passaporte fitossanitário",
    examined: "{code} verificado",
    note: "Nota em {code}",
    soldTray: "Vendeu {quantity} {plant} de {code}",
    soldInvoice: "Vendeu {quantity} {plant} em fatura",
    creditReturnWithNumber: "Devolveu {what} ao anular a fatura {number}",
    creditReturnGeneric: "Devolveu {what} ao anular uma fatura",
    group: {
      treatedWith: {
        one: "1 tabuleiro tratado com {product}",
        other: "{count} tabuleiros tratados com {product}",
      },
      treated: {
        one: "1 tabuleiro tratado",
        other: "{count} tabuleiros tratados",
      },
      movedTo: {
        one: "Movido {count} tabuleiro para {place}",
        other: "Movidos {count} tabuleiros para {place}",
      },
      moved: {
        one: "Movido {count} tabuleiro",
        other: "Movidos {count} tabuleiros",
      },
      ready: {
        one: "1 tabuleiro marcado como pronto para venda",
        other: "{count} tabuleiros marcados como prontos para venda",
      },
      germinated: {
        one: "1 tabuleiro registado como germinado",
        other: "{count} tabuleiros registados como germinados",
      },
      note: {
        one: "Nota acrescentada a 1 tabuleiro",
        other: "Nota acrescentada a {count} tabuleiros",
      },
      lostAll: {
        one: "Todas as plantas de 1 tabuleiro marcadas como perdidas",
        other: "Todas as plantas de {count} tabuleiros marcadas como perdidas",
      },
      other: {
        one: "1 ação",
        other: "{count} ações",
      },
    },
  },
  actions: {
    lost: "Perda",
    move: "Mover",
    potOn: "Envasar",
    prickOut: "Repicar",
    count: "Contar",
    treat: "Tratado",
    note: "Nota",
    passports: "Passaportes fitossanitários",
    plantHealth: "Verificação fitossanitária",
    germinated: "Germinado",
    ready: "Pronto",
    sold: "Vendido",
  },
  when: {
    today: "hoje",
    yesterday: "ontem",
    daysAgo: {
      one: "há {count} dia",
      other: "há {count} dias",
    },
  },
  history: {
    alreadyGrowingSeed:
      "Registado já em cultivo, de semente: {quantity} (data de início desconhecida)",
    alreadyGrowingBoughtIn:
      "Registado já em cultivo (comprado): {quantity} (data de início desconhecida)",
    alreadyGrowingCuttings:
      "Registado já em cultivo, de estacas: {quantity} (data de início desconhecida)",
    alreadyGrowingOther:
      "Registado já em cultivo: {quantity} (data de início desconhecida)",
    sownMeasure: "Semeado: {measure}",
    sownBare: "Semeado",
    sownCount: "Semeado: {quantity}",
    arrived: "Recebido: {quantity}",
    cuttingsTaken: "Estacas feitas: {quantity}",
    germinated: "Germinado",
    prickedOutUncounted: "Repicado: {quantity} (resto por contar)",
    prickedOutHere: "Repicado aqui: {quantity}{into}",
    prickedOut: "Repicado: {quantity}",
    pottedOnUncounted: "Envasado: {quantity} (resto por contar)",
    pottedOnHere: "Envasado aqui: {quantity}{into}",
    pottedOn: "Envasado: {quantity}",
    intoPot: " em {pot}",
    movedTo: "Movido para {place}",
    movedToWithInstruction:
      "Movido para {place} (instrução da APHA: {instruction})",
    anotherPlace: "outro local",
    lostAll: "todas",
    lostSome: "algumas",
    lostWithReason: "Perda de {how} ({reason})",
    lostBare: "Perda de {how}",
    treatedWith: "Tratado com {product}",
    treatedWithInstruction:
      "Tratado com {product} (instrução da APHA: {instruction})",
    aProduct: "um produto",
    countedNoValue: "Contado{change}",
    roughCount: "Estimativa aproximada: cerca de {counted}{change}",
    countedExact: "Contadas {counted}{change}",
    asExpected: ", como esperado",
    note: "Nota: {text}",
    markedReady: "Marcado pronto",
    soldFromTray: "Vendidas {quantity} deste tabuleiro",
    soldOnInvoice: "Vendidas {quantity} em fatura",
    holdRecorded: "Retenção fitossanitária registada. {findings}",
    holdRecordedBare: "Retenção fitossanitária registada.",
    reportedToApha: "Comunicado à APHA. {findings}",
    reportedToAphaBare: "Comunicado à APHA.",
    holdEndedMistake:
      "Retenção fitossanitária retirada, por ter sido registada por engano. {findings}",
    holdEndedMistakeBare:
      "Retenção fitossanitária retirada, por ter sido registada por engano.",
    holdReleased: "Retenção fitossanitária levantada. {findings}",
    holdReleasedBare: "Retenção fitossanitária levantada.",
    examinedPassport:
      "Verificado para um passaporte fitossanitário: {findings}",
    noPestsSeen: "sem pragas nem doenças visíveis",
    examinedWithFindings: "Verificado: {findings}",
    examinedBare: "Verificado",
  },
  presets: {
    half: "Metade ({count})",
    all: "Todas ({count})",
  },
  view: {
    checkFailedGeneric:
      "Não foi possível verificar este tabuleiro. Tente de novo daqui a pouco.",
    checkFailed:
      "Não foi possível verificar {label}. Tente de novo daqui a pouco.",
    opening: "A abrir {label}…",
    trayCrumb: "Tabuleiro {code}",
    previousPlant: "Planta anterior",
    tabOverview: "Resumo",
    tabPlant: "Sobre esta planta",
    tabPlantShort: "Planta",
    tabEdit: "Editar lote",
    tabCosting: "Custos e receitas",
    tabCostsShort: "Custos",
    tabAddCost: "Quanto custou?",
    tabHistory: "Histórico",
    tabHistoryCount: "Histórico ({count})",
    backToPlant: "Voltar à planta",
    backToTray: "Voltar ao tabuleiro",
    forTime: "{time}",
    chooseBatchAria: "Escolher um lote neste tabuleiro",
    traySectionsAria: "Secções do tabuleiro",
    whatsHappened: "O que aconteceu",
    historyLoadFailed:
      "Não foi possível carregar o histórico deste tabuleiro. Tente de novo daqui a pouco.",
    recentActivityLoadFailed:
      "Não foi possível carregar a atividade recente deste tabuleiro. Tente de novo daqui a pouco.",
    undoneTag: "desfeito",
    offlineNotice:
      "Não há ligação, por isso vê o tabuleiro como este dispositivo o viu pela última vez.",
    fromDeviceServer:
      "O Hortiplanner não conseguiu carregar este tabuleiro, por isso esta é a última cópia guardada neste dispositivo.",
    waitingNotice: {
      one: "1 registo deste tabuleiro ainda espera pelo envio, por isso o número aqui pode ainda não o incluir.",
      other:
        "{count} registos deste tabuleiro ainda esperam pelo envio, por isso o número aqui pode ainda não os incluir.",
    },
    failedNotice: {
      one: '1 registo deste tabuleiro não pôde ser confirmado e precisa da sua atenção em "Registar trabalho", por isso o número aqui pode não o incluir.',
      other:
        '{count} registos deste tabuleiro não puderam ser confirmados e precisam da sua atenção em "Registar trabalho", por isso o número aqui pode não os incluir.',
    },
    holdNotice:
      "Estas plantas estão em retenção fitossanitária. Mantenha-as isoladas e contacte a APHA antes de mover, vender ou tratar.",
    holdBannerOrigin:
      "Retido por suspeita de um problema em {code}. Mantenha estas plantas isoladas e não as mova, venda nem trate sem instruções da APHA.",
    holdBanner:
      "Estas plantas estão em retenção fitossanitária. Mantenha-as isoladas e siga os passos em Sanidade vegetal antes de as mover, vender ou tratar.",
    openPlantHealth: "Abrir Sanidade vegetal",
    healthLoadFailed:
      "Não foi possível verificar as retenções fitossanitárias. Pode registar trabalho na mesma, ou tentar de novo.",
    missingPassportBanner:
      "As plantas compradas deste tabuleiro ainda não têm registado o passaporte fitossanitário do fornecedor.",
    openPlantPassports: "Abrir Passaportes fitossanitários",
    aboutQuantity: "cerca de {count}",
    batchCode: "Lote {code}",
    originallySown: "Semeado originalmente: {measure}",
    emptyTray: "Este tabuleiro está vazio.",
    recordingFor: "A registar para {day}",
    whenDoneLabel: "Quando foi feito este trabalho?",
    recordingForHint:
      "Tudo o que registar neste tabuleiro fica com essa data durante a próxima meia hora, ou até voltar a mudar para hoje.",
    likelyNextStep: "Próximo passo provável",
    hideMoreActions: "Ocultar mais ações",
    moreActionsCount: "Mais ações ({count})",
    growAndMove: "Cultivar e mover",
    careAndRecords: "Cuidados e registos",
    traceBatch: "Rastrear este lote",
    printLabel: "Imprimir etiqueta",
    costMissingPlants:
      "Ainda ninguém indicou quanto custaram as plantas deste lote.",
    costMissingSeed:
      "Ainda ninguém indicou quanto custou a semente deste lote.",
    addWhatItCost: "Adicionar custo",
    recentActivity: "Atividade recente",
    seeAllCount: "Ver tudo ({count})",
    siteScanError:
      "{name} é uma propriedade inteira. Leia uma bancada ou canteiro lá dentro.",
    alreadyOnPlace: "{code} já está em {place}.",
    notFound: "Nenhum tabuleiro ou vaso tem a etiqueta {label}.",
    movedToDone: "{code} movido para {place}",
    germinatedDone: "{code} germinou",
    readyDone: "{code} marcado pronto",
    undoHistoryConfirm:
      "Desfazer «{description}»? Mantém-se no histórico marcado como desfeito.",
    undoDescription: "Desfazer: {entry}",
    undoQueued: "Desfeito e, por agora, guardado neste dispositivo.",
  },
  stepper: {
    howMany: "Quantas",
    invalidRange: "Introduza um número inteiro entre {min} e {max}.",
    typeInstead: "Escrever um número",
  },
  batchChoice: {
    whichPlants: "Quais plantas?",
  },
  germinate: {
    title: "Germinado",
    prompt:
      "Quantas emergiram? Conte-as ou indique uma estimativa. Fica como número do tabuleiro até serem contadas.",
    useGuess:
      "Usar cerca de {estimate}: sementeiras anteriores deram {perGram} por grama",
    roughCheckbox:
      "É apenas uma estimativa aproximada. Perguntar quantas são ao repicar",
    saveNumber: "Guardar este número",
    notSureYet: "Ainda não tenho a certeza",
    doneWithCount: "{code} germinou: {count} {plant} emergidas",
    doneWithRoughCount: "{code} germinou: cerca de {count} {plant} emergidas",
    doneWithoutCount: "{code} germinou",
  },
  lose: {
    title: "Perda",
    uncountedPrompt:
      "Ainda ninguém contou estas plantas. Perderam-se todas ou só algumas?",
    allOfThem: "Todas",
    someOfThem: "Algumas",
    chooseAllOrSome: "Escolha todas ou algumas e depois o motivo.",
    howMany: "Quantas se perderam?",
    howManyLabel: "Quantas se perderam",
    overMax:
      "Aqui só há {max}. Escreva um número de 1 a {max}, ou conte o tabuleiro.",
    why: "Escolha o motivo. A perda fica logo registada.",
    plantHealthHint:
      "Se uma praga ou doença parecer invulgar ou puder ter de ser comunicada à APHA, registe-a antes em Sanidade vegetal, para as plantas ficarem retidas e o proprietário ser avisado.",
    openPlantHealthInstead: "Abrir antes Sanidade vegetal",
    doneAll: "Perdeu todas as {plant} ({reason}).{note}",
    doneSome: "Perdeu algumas {plant} ({reason}).{note}",
    doneCount: "Perdeu {count} {plant} ({reason}).{note}",
  },
  move: {
    title: "Mover",
    confirmInspectorFirst:
      "Confirme a instrução do inspetor da APHA: quem a deu, quando e o que pediu.",
    holdLead: "Retenção fitossanitária:",
    holdNotice:
      "{lead} mova plantas retidas só se um inspetor da APHA o tiver indicado, por exemplo para uma zona de isolamento.",
    inspectorOrderedCheckbox:
      "O inspetor fitossanitário disse-nos para mover estas plantas.",
    inspectorNameLabel: "Nome do inspetor",
    inspectorNamePlaceholder: "p. ex., inspetor Jones",
    inspectorDateLabel: "Data da instrução",
    inspectorNoteLabel: "O que foi indicado",
    inspectorNotePlaceholder: "p. ex., mover para o vão de isolamento",
    scanLabel: "Leia a etiqueta do local",
    placeCodePlaceholder: "Código do local",
    moveHereButton: "Mover para aqui",
    placesLoadFailed:
      "Não foi possível carregar os locais. Tente de novo daqui a pouco.",
    placesFromDevice:
      "Não foi possível atualizar os locais, por isso estes são os últimos guardados neste dispositivo.",
    inspectorPendingHint:
      "Assinale a caixa em cima e escreva o nome do inspetor, a data e a instrução antes de mover estas plantas.",
    useCamera: "Usar câmara",
    orChoose: "Ou escolha:",
    notAPlace: "Essa não é a etiqueta de um local.",
    done: "{code} movido para {place}",
  },
  moveMany: {
    heading: "Mover tabuleiros",
    placesLoadFailed:
      "Não foi possível carregar os locais. Tente de novo daqui a pouco.",
    loadingPlaces: "A carregar os locais…",
    noPlacesOwner:
      "Ainda não acrescentou locais para pôr tabuleiros. Adicione primeiro uma estufa, uma bancada ou um canteiro em Locais e volte depois para mover tabuleiros.",
    noPlacesStaff:
      "Ainda não há locais para pôr tabuleiros. Peça ao proprietário que adicione primeiro uma estufa, uma bancada ou um canteiro em Locais.",
    fromDeviceNotice:
      "Não foi possível contactar o Hortiplanner, por isso estes são os locais guardados neste dispositivo.",
    goingTo: "Destino",
    choosePlaceholder: "Escolha ou leia a etiqueta do local…",
    scanEachTray: "Leia cada tabuleiro que vai para {place}",
    scanPlaceOrTray: "Ler uma etiqueta de local ou de tabuleiro",
    trayOrPlacePlaceholder: "Código de tabuleiro ou local",
    scanLabel: "Ler uma etiqueta",
    moveIt: "Mover",
    choosePlaceFirst: "Escolha ou leia primeiro para onde vão.",
    couldntCheck:
      "Não foi possível verificar {label}. Tente de novo daqui a pouco.",
    noTrayLabel:
      "Não há nenhum tabuleiro com o código {code}. O código está na etiqueta e é parecido com C000015.",
    alreadyAt: "{code} já está em {place}.",
    movedToSummary: {
      one: "Movido {count} tabuleiro para {place}",
      other: "Movidos {count} tabuleiros para {place}",
    },
    movedSummary: {
      one: "Movido {count} tabuleiro",
      other: "Movidos {count} tabuleiros",
    },
    movedCountToSentence: {
      one: "1 tabuleiro movido para {place}.",
      other: "{count} tabuleiros movidos para {place}.",
    },
    movedCountSentence: {
      one: "1 tabuleiro movido.",
      other: "{count} tabuleiros movidos.",
    },
    queuedItem: "Para {place} · guardado neste dispositivo por agora",
    movedItem: "Movido para {place}",
    undoDescription: "A desfazer o movimento de {code} para {place}",
    undidMove: "Desfeita a deslocação de {code} para {place}.",
    finishedMoving: "Concluir deslocações",
  },
  count: {
    title: "Contar",
    uncountedMeasured:
      "Semeou-se {measure} e ninguém contou ainda o que nasceu. Quantas há agora?",
    uncountedUnknown: "Ainda ninguém as contou. Quantas há agora?",
    howMany: "Quantas há?",
    enterHowManyHint:
      "Introduza quantas há. Se não nasceu nenhuma, use Perda e «Todas».",
    done: "Contadas {count} {plant}",
  },
  note: {
    title: "Nota",
    fieldLabel: "Nota",
    privacyHint:
      "As notas ficam guardadas permanentemente. Não inclua nomes nem contactos de pessoas.",
    done: "Nota adicionada a {code}",
  },
  treat: {
    title: "Tratado",
    onlyBeforeHoldError:
      "Aqui só é possível registar tratamentos aplicados antes do início da retenção fitossanitária.",
    onlyBeforeHoldStatus:
      "Aqui só é possível guardar tratamentos aplicados antes do início da retenção fitossanitária.",
    confirmInspectorError:
      "Confirme a instrução do inspetor da APHA, ou mude a data para registar um tratamento anterior à retenção.",
    staffHoldNotice:
      "{lead} aqui só é possível acrescentar tratamentos aplicados antes do início da retenção. Peça ao proprietário que registe um tratamento ordenado por um inspetor da APHA.",
    whenAppliedLabel: "Quando foi aplicado este tratamento?",
    heldOnStartDay:
      "Este tabuleiro ficou em retenção fitossanitária no próprio dia em que começou, por isso não é possível registar um tratamento anterior.",
    datedBeforeHoldOk:
      "Este tratamento é anterior ao início da retenção fitossanitária, por isso pode ser registado normalmente.",
    ownerHoldNotice:
      "{lead} trate plantas retidas só se um inspetor da APHA o tiver indicado. Para anotar um tratamento anterior à retenção, mude a data em baixo.",
    inspectorOrderedCheckbox:
      "O inspetor fitossanitário disse-nos para aplicar este tratamento.",
    inspectorNotePlaceholder: "p. ex., pulverizar segundo aviso da APHA",
    inspectorPendingHint:
      "Assinale a caixa em cima e escreva o nome do inspetor, a data e a instrução antes de guardar este tratamento.",
    productLabel: "Produto",
    productsUsedAria: "Produtos usados anteriormente",
    mappNumberLabel: "Número MAPP (opcional)",
    mappNumberPlaceholder: "p. ex., MAPP 19999",
    doseLabel: "Dose",
    dosesUsedAria: "Doses usadas anteriormente",
    areaLabel: "Área tratada",
    plantsRecordedAutomatically:
      "As plantas deste tabuleiro são registadas automaticamente.",
    areasUsedAria: "Áreas usadas anteriormente",
    done: "Tratou {code} com {product}",
  },
  sell: {
    title: "Vendido",
    noneForSale: "Nenhum lote neste recipiente está marcado para venda.",
    notCountedPrompt:
      "Este tabuleiro ainda não foi contado; conte-o antes de registar uma venda.",
    countThisTray: "Contar este tabuleiro",
    howManySold: "Quantas foram vendidas deste tabuleiro?",
    priceEachLabel: "Preço por unidade (£)",
    priceProblem: "Introduza o preço em libras e pence, por exemplo 4.50.",
    noPotSizeHelp:
      "Este tabuleiro não tem tamanho de vaso, pelo que não há preço da lista de plantas. Indique o preço de venda unitário ou deixe vazio se não souber.",
    offlinePriceHelp:
      "Não foi possível ler a lista de plantas. Indique por quanto vendeu cada uma ou deixe em branco se não souber.",
    noListedPriceHelp:
      "Não há preço na lista de plantas para este tamanho de vaso. Indique o preço unitário ou deixe vazio se não souber.",
    listedPriceHelp:
      "Este é o preço de tabela para {potSize}. Altere-o se foram vendidas a outro preço.",
    whoBoughtLegend: "Quem as comprou?",
    buyerGarden: "Alguém que compra pessoalmente para o seu jardim",
    buyerBusiness:
      "Uma empresa, ou uma encomenda pela internet, por telefone ou por correio",
    businessPassportNote:
      "As plantas vendidas a um paisagista, jardineiro, loja, câmara municipal ou instituição de solidariedade, ou encomendadas pela internet, por telefone ou por correio, precisam de um passaporte fitossanitário britânico antes de saírem, mesmo que as entregue pessoalmente.",
    ownerMoneyNote:
      "Isto retira as plantas do tabuleiro. O total de caixa do dia continua a ser registado em Finanças.",
    continueToPassportButton: "Continuar para o passaporte fitossanitário",
    recordSaleButton: "Registar a venda",
    waitingDescription: "Vendidas {what} de {code}",
    done: "Registada a venda de {what}.{note}",
  },
  plantHealth: {
    title: "Verificação fitossanitária",
    theOwner: "o proprietário",
    callSheetTray: "Tabuleiro: {tray}",
    callSheetPlants: "Plantas: {plants}",
    callSheetEmpty: "Vazio",
    callSheetFindings: "O que foi visto: {findings}",
    callSheetRelated: "Tabuleiros relacionados retidos: {trays}",
    callSheetOnward: "Plantas já enviadas para: {recipients}",
    callSheetRecipientItem: "{recipient} ({quantity} em {day}, {reference})",
    aphaWhoRequired: "Escreva quem contactou a APHA.",
    aphaSaved:
      "Os dados da comunicação à APHA foram guardados. A retenção mantém-se até ser levantada.",
    aphaAlreadySaved:
      "Este registo já estava guardado, sem as suas últimas alterações. Para as juntar, registe outra atualização.",
    aphaHoldChanged:
      "A retenção deste tabuleiro mudou. Volte atrás e veja o tabuleiro antes de registar a chamada para a APHA.",
    aphaSaveFailed:
      "Não foi possível guardar a comunicação à APHA. Verifique a data e quem telefonou.",
    mistakeFindingsRequired:
      "Explique porque é que esta retenção foi registada por engano.",
    holdStepsHeading: "Passos da retenção fitossanitária",
    heldBecauseOrigin:
      "Este tabuleiro está retido por suspeita de um problema registado em {code}.",
    openTrayButton: "Abrir {code}",
    step1Heading: "1. Mantenha estas plantas à parte",
    step1Body:
      "Mantenha as plantas isoladas. Não as mova, venda, envase nem trate, a menos que um inspetor da APHA o indique.",
    whatWasSeenLabel: "O que foi visto:",
    relatedTraysHeading: "Tabuleiros retidos em conjunto ({count}):",
    holdStartedHere: " (a retenção começou aqui)",
    alreadySentHeading: "Já enviado a clientes destes lotes:",
    onwardRecipientLine: {
      one: "{day} · {recipient} · 1 planta ({reference})",
      other: "{day} · {recipient} · {count} plantas ({reference})",
    },
    billedTo: "Faturado a {name}.",
    step2Heading: "2. Avise {owner}",
    step2OwnerBody:
      "Garanta que todos os que trabalham no viveiro sabem que estes tabuleiros estão retidos e não podem ser movidos, envasados, tratados nem vendidos.",
    step2StaffBody:
      "Avise já {owner}, para ver as plantas, telefonar à APHA e seguir as instruções do inspetor.",
    step3Heading: "3. Comunique à APHA",
    step3Body:
      "Telefone já para o serviço fitossanitário da APHA, {phone} (Inglaterra e País de Gales), se suspeitar de uma praga ou doença de comunicação obrigatória.",
    aphaGuidanceShort: "Guia da APHA para comunicar",
    callNotesCopied: "Notas para a chamada copiadas",
    copyCallNotes: "Copiar notas para a chamada",
    printButton: "Imprimir",
    aphaReportedLead: "Comunicado à APHA",
    aphaReported: "{lead} em {day}, por {by}.",
    aphaReportedWithRef: "{lead} em {day}, por {by}. Referência: {reference}.",
    noAphaReportYet:
      "Ainda não há nenhuma chamada para a APHA registada para esta retenção.",
    recordAnotherAphaUpdate: "Registar outra novidade da APHA",
    recordAphaContacted: "Registar que a APHA foi contactada",
    aphaFormHeading: "Registar a comunicação à APHA",
    aphaWhoLabel: "Quem contactou a APHA",
    aphaWhoPlaceholder: "p. ex., Sam Fielding",
    aphaDateLabel: "Data da comunicação",
    aphaReferenceLabel: "Referência da APHA (opcional)",
    aphaReferencePlaceholder: "Referência do caso ou da chamada",
    aphaNotesLabel: "O que disse a APHA (opcional)",
    saveAphaReportButton: "Guardar a comunicação à APHA",
    step4Heading: "4. O que disse o inspetor",
    step4OwnerOrigin:
      'Use o formulário abaixo quando o inspetor tiver levantado a retenção, ou para indicar que foi registada por engano. Se o inspetor mandar mover ou tratar estas plantas durante a retenção, abra "Mover" ou "Tratado" neste tabuleiro.',
    step4FromOrigin:
      "Só o proprietário pode levantar esta retenção, a partir de {code}.",
    step4Staff:
      "Só {owner} pode terminar esta retenção, depois de a APHA libertar as plantas ou confirmar um engano.",
    whatFoundLegend: "O que encontrou?",
    clearOption: "Não encontrei problemas fitossanitários.",
    minorOption:
      "Encontrei um problema ligeiro, como pulgões ou oídio, que não precisa de comunicação.",
    suspectedOption:
      "Suspeito de uma praga ou doença de declaração obrigatória.",
    releasedOption: "O inspetor fitossanitário levantou a retenção.",
    mistakeOption: "Esta retenção foi registada por engano (falso alarme).",
    suspectedGuidance:
      "Mantenha as plantas isoladas. Não as mova, venda nem trate sem instruções da APHA. Comunique de imediato à APHA o que encontrou, pelo 0300 1000 313.",
    suspectedNoticeStaff:
      "Mantenha as plantas isoladas. Não as mova, venda nem trate. Avise já {owner}, para ver as plantas e comunicar à APHA pelo 0300 1000 313.",
    mistakeCaution:
      "Use isto só se a retenção começou por engano, por exemplo no tabuleiro errado ou por queimadura evidente de geada ou vento. A sua explicação fica para sempre no registo fitossanitário.",
    aphaGuidanceLink: "Ir às orientações de comunicação da APHA",
    holdStaysNotice:
      "A retenção mantém-se até o inspetor a levantar e o proprietário registar o levantamento.",
    mistakeLabel: "Porque é que esta retenção foi registada por engano?",
    clearedPrompt: "Quem levantou a retenção e o que disse?",
    sawPrompt: "O que observou?",
    saveHold: "Guardar e colocar as plantas em retenção",
    submitMistake: "Terminar retenção registada por engano",
    saveClearance: "Guardar levantamento",
    saveExamination: "Guardar a verificação",
    findingsRequired: "Escreva o que encontrou ou quem levantou a retenção.",
    savedSuspected:
      "O exame está guardado e as plantas estão retidas. Comunique à APHA pelo 0300 1000 313.",
    savedSuspectedStaff:
      "A verificação está guardada e as plantas estão retidas. Avise já {owner}.",
    savedMinor: "A verificação e o problema registado foram guardados.",
    savedMistake:
      "A retenção registada por engano terminou. O motivo fica no registo fitossanitário.",
    savedReleased:
      "A autorização está guardada e a retenção deste tabuleiro terminou.",
    savedClear: "A verificação foi guardada.",
    holdChanged:
      "A retenção neste tabuleiro mudou. Volte atrás e veja a última verificação antes de a levantar.",
    saveFailed:
      "Não foi possível guardar o exame. Verifique as notas e tente de novo.",
    offline:
      "Não há ligação. Mantenha esta página aberta e tente de novo quando houver rede.",
  },
  passportCard: {
    missing: "em falta",
    botanicalName: "Nome botânico",
    traceabilityCode: "Código de rastreabilidade",
    origin: "Origem",
    legend:
      "A é o nome botânico, B é o nosso número de registo, C é o nosso código de lote e D é o país onde as plantas foram cultivadas. E fica em branco.",
  },
  production: {
    heading: "Tabuleiros e trabalho em lote",
    treatmentHeading: "Registar um tratamento",
    loadingTrays: "A carregar tabuleiros e trabalho em conjunto…",
    loadFailed:
      "Não foi possível carregar o que está em cultivo. Tente de novo daqui a pouco.",
    backToProduction: "Voltar a Produção",
    backToRecordWork: "Voltar a Registar trabalho",
    backToPlace: "Voltar a {place}",
    thePlace: "o local",
    startNewBatch: "Começar um novo lote",
    stopChoosing: "Parar seleção",
    chooseSeveral: "Escolher vários",
    chooseAllShown: "Escolher todos os {count} mostrados",
    undoWorkOn: "Desfazer o trabalho em {code}",
    undidBulkAll: {
      one: "Esse trabalho foi desfeito.",
      other: "Esse trabalho foi desfeito em todos os {count} tabuleiros.",
    },
    someCouldntUndo: "Não foi possível desfazer alguns.",
    undoLeftSummary: {
      one: "{reason} Falta desfazer 1 tabuleiro.",
      other: "{reason} Falta desfazer {count} tabuleiros.",
    },
    undidBulkPartial: {
      one: "Trabalho desfeito em 1 tabuleiro.",
      other: "Trabalho desfeito em {count} tabuleiros.",
    },
    undoBulkButton: {
      one: "Desfazer",
      other: "Desfazer em todos os {count} tabuleiros",
    },
    placesLoadProblem:
      "Não foi possível carregar os locais, pelo que pode não aparecer tudo no local escolhido. Tente novamente.",
    unavailablePlace:
      "Esse local já não está em uso, pelo que são mostrados todos os locais.",
    treatmentHint:
      "Leia a etiqueta de um tabuleiro ou de uma bancada, escolha uma bancada abaixo ou selecione tabuleiros da lista e diga depois o que usou.",
    treatmentScanLabel: "Ler a etiqueta de um tabuleiro ou bancada",
    treatmentScanPlaceholder: "Código do tabuleiro ou local",
    treatmentScanAdd: "Adicionar à seleção",
    treatmentByPlaceHeading: "Ou escolher por bancada ou local",
    treatmentPlaceChip: "{place} ({count})",
    treatmentShowAllPlaces: "Mostrar todos os {count} locais",
    treatmentShowFewerPlaces: "Mostrar menos locais",
    treatmentAddedTray: "{code} adicionado.",
    treatmentTrayAlreadyChosen: "{code} já está selecionado.",
    treatmentTrayNotFound: "Nenhum tabuleiro ativo tem a etiqueta {code}.",
    treatmentAddedPlace: {
      one: "Adicionado 1 tabuleiro em {place}.",
      other: "Adicionados {count} tabuleiros em {place}.",
    },
    treatmentPlaceAlreadyChosen: {
      one: "O tabuleiro em {place} já está selecionado.",
      other: "Todos os {count} tabuleiros em {place} já estão selecionados.",
    },
    treatmentPlaceEmpty: "Não há tabuleiros ativos em {place}.",
    treatmentPlaceNotFound: "Nenhum local tem a etiqueta {code}.",
    choosingHint:
      "Toque ou clique nos tabuleiros para os selecionar e escolha abaixo o que fazer com todos.",
    findTrayLabel: "Procurar um tabuleiro",
    findTrayPlaceholder: "Planta, etiqueta ou lote",
    orderTraysLabel: "Ordenar tabuleiros",
    sortOldest: "Há mais tempo na fase",
    sortNewest: "Há menos tempo na fase",
    sortPlant: "Planta de A a Z",
    sortMost: "Mais plantas",
    traysNoun: "tabuleiros",
    stageGroupAria: "Fase",
    allStages: "Todas",
    findLabel: "Encontrar",
    findPlaceholder: "Planta, etiqueta ou lote",
    placeLabel: "Local",
    allPlaces: "Todos os locais",
    here: "Aqui",
    supplierLabel: "Fornecedor",
    allSuppliers: "Todo fornecedor",
    purposeLabel: "Finalidade",
    allPurposes: "Toda finalidade",
    emptyNothingGrowing:
      "Ainda não está nada a crescer. Inicie um novo lote para o ver aqui.",
    emptyNoMatch: "Nada corresponde.",
    tableCaption: "Tudo em cultivo",
    columns: {
      label: "Etiqueta",
      plant: "Planta",
      plants: "Plantas",
      stage: "Fase",
      purpose: "Finalidade",
      days: "Dias",
      place: "Local",
      pot: "Vaso",
      supplier: "Fornecedor",
    },
  },
  photos: {
    kinds: {
      Growing: "As plantas",
      Packet: "Pacote de sementes",
      Label: "Etiqueta",
      Packaging: "Embalagem",
    },
    day: "Dia {day}",
    photoFallback: "Foto",
    thisBatch: "este lote",
    loadFailed: "Não foi possível carregar as fotografias deste lote.",
    signedOutSave:
      "A sua sessão terminou. Inicie sessão de novo para tentar guardar esta fotografia.",
    smallerFile: "Escolha uma fotografia JPEG, PNG ou WebP mais pequena.",
    saveOfflineKeepOpen:
      "Não foi possível guardar essa fotografia. Mantenha o Hortiplanner aberto e tente de novo quando houver rede.",
    saveRetry: "Não foi possível guardar essa fotografia. Tente de novo.",
    readFailed:
      "Não foi possível ler essa fotografia. Tire-a de novo ou escolha uma em JPEG, PNG ou WebP.",
    discardPhoto: "Rejeitar fotografia",
    stripAria: "Fotos deste lote",
    dialogAria: "Foto",
    addLegend: "Adicionar uma foto",
    saving: "A guardar a foto…",
    saveFailed: "Não foi possível guardar essa foto.",
    saveOffline: "Não foi possível guardar essa foto. Verifique a ligação.",
    removeConfirm: "Remover esta foto? Não pode ser recuperada.",
    removeButton: "Remover esta foto",
    removeFailed: "Não foi possível remover essa foto.",
    removeOffline: "Não foi possível remover essa foto. Verifique a ligação.",
    pending: {
      Growing: "Esta fotografia das plantas ainda não foi guardada.",
      Packet: "Esta fotografia do pacote de sementes ainda não foi guardada.",
      Label: "Esta fotografia da etiqueta ainda não foi guardada.",
      Packaging: "Esta fotografia da embalagem ainda não foi guardada.",
    },
  },
} as const;
