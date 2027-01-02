export const compliance = {
  countries: {
    grownInNetherlands: "Cultivado nos Países Baixos",
    grownIn: "País de cultivo: {country}",
  },
  inspection: {
    overallReady: "As verificações do Hortiplanner estão em ordem",
    thingsToLookAt: {
      one: "1 coisa para ver",
      other: "{count} coisas para ver",
    },
    status: {
      pass: "Sem problemas",
      warn: "Convém verificar",
      fail: "É preciso agir",
    },
    basis: {
      law: "A lei",
      suggestion: "A nossa sugestão",
      goodPractice: "Boa prática",
    },
    where: {
      nursery: "Dados do viveiro",
      plants: "Plantas",
      seedStock: "Armazém de sementes",
      lifecycles: "Produção",
      purchases: "Faturas de fornecedor",
      consignments: "Expedições",
      register: "Exames",
      fallback: "Abrir secção",
    },
    deliveryKind: {
      test: "E-mail de teste",
      inspectionReadiness: "Lista de verificação da inspeção",
      alertDigest: "Resumo de alertas",
      plantHealthHold: "Alerta de retenção fitossanitária",
    },
    loadError:
      "Não foi possível verificar a preparação para a inspeção. Tente novamente daqui a um minuto.",
    emailSettingsError:
      "Não foi possível carregar as definições de e-mail. Tente novamente.",
    noEmails: "Introduza o e-mail de pelo menos um colega.",
    sendError:
      "Não foi possível enviar a lista de verificação. Verifique as definições de e-mail e tente novamente.",
    sentNotice: "Lista de verificação enviada para {recipients} ({sentAt}).",
    heading: "Preparação para a inspeção",
    helpTopic: "Preparação para a inspeção da APHA",
    emailChecklist: "Enviar esta lista por e-mail",
    composerHeading: "Enviar a lista antes da inspeção",
    composerHelpTopic: "Envio da lista de verificação da inspeção",
    checkingMail: "A verificar as definições de e-mail…",
    mailDisabled:
      "O envio de e-mail está desligado neste servidor, por isso não é possível enviar listas de verificação a partir daqui.",
    mailNotConfigured:
      "O e-mail de saída ainda não está configurado. Configure primeiro o servidor SMTP para que o Hortiplanner possa escrever aos colegas.",
    setUpEmail: "Configurar o e-mail nas Definições",
    recipientName: "Nome do destinatário (opcional)",
    emailAddresses: "Endereços de e-mail",
    emailAddressesPlaceholder: "colega@example.com",
    teamEmailsAria: "E-mails da equipa",
    personalNote: "Nota pessoal (opcional)",
    personalNotePlaceholder:
      "Trate destes pontos antes da visita da APHA, por favor.",
    includeOptional:
      "Incluir arrumações opcionais (PDF de faturas e saldos de pacotes em falta)",
    previewSummary: "Pré-visualizar o que será enviado",
    sendButton: "Enviar lista de verificação",
    startHealthCheck: "Verificar sanidade vegetal",
  },
  whereWeStand: {
    title: "Ponto da situação",
    loadError:
      "Não foi possível verificar o ponto da situação. Tente novamente daqui a pouco.",
    refresh: "Atualizar",
    scopeNote:
      "Estas verificações são para viveiros em Inglaterra e no País de Gales.",
    loading: "A verificar os seus registos…",
    savedForYear: "Guardado para este ano.",
    declSaveError: "Não foi possível guardar neste momento. Tente novamente.",
    authorised: "Autorizado",
    nothingConfirmedYet: "Ainda nada confirmado",
    checkingMail: "A verificar as definições de e-mail…",
    sending: "A enviar…",
    previewNeedsDoingLabel: "A fazer:",
    blockedMailDisabled: "O e-mail está desligado neste servidor.",
    blockedMailUnconfigured:
      "Configure o e-mail de saída nas Definições antes de enviar.",
    blockedInvalidEmail: "Corrija o endereço de e-mail acima antes de enviar.",
    blockedNoEmail: "Introduza acima pelo menos um endereço de e-mail.",
    heroClear:
      "Hoje não há nada a fazer em nenhuma das obrigações legais que verificamos. Última verificação: {time}.",
    heroActionSub:
      "Última verificação: {time}. São obrigações legais, segundo os registos do viveiro. Os lembretes de boas práticas estão à parte, mais abaixo.",
    heroClearSub:
      'Isto abrange só o que o Hortiplanner vê nos seus registos e não é aconselhamento jurídico. Veja abaixo "O que não verificamos".',
    whyButton: "Porquê?",
    readOfficialRule: "Ler a regra oficial",
    comingUp: "A seguir",
    nurseryDetails: "Dados do viveiro",
    openJobs: "Abrir Tarefas",
    goodPractice: "Boa prática",
    nothingToLookAt: "Nada para ver",
    toLookAtCount: "{count} para ver",
    goodPracticeIntro:
      "São verificações úteis e arrumações, que nunca contam com as obrigações legais acima.",
    goodPracticeClear: "Todas as verificações de boas práticas estão em dia.",
    whatYouToldUs: "O que nos disse",
    theNursery: "o viveiro",
    regMissing: "Ainda não registou um número de registo da APHA.",
    authYesUntil:
      "Disse-nos que tem autorização da APHA para emitir passaportes fitossanitários britânicos até {day}.",
    authYesBare:
      "Disse-nos que tem autorização da APHA para emitir passaportes fitossanitários britânicos.",
    authNotConfirmed:
      "Ainda não confirmou a autorização da APHA para emitir passaportes fitossanitários britânicos.",
    updateInNurseryDetails: "Atualizar em Dados do viveiro",
    confirmedBadge: "Confirmado",
    needsConfirmingBadge: "Por confirmar",
    declConfirmedPlain: "Disse-nos que isto estava em ordem em {day}.",
    declConfirmedBy: "Foi indicado que isto estava em ordem em {day} ({by}).",
    declConfirmedNote: "Disse-nos que isto estava em ordem em {day}: {note}",
    declConfirmedByNote:
      "Foi indicado que isto estava em ordem em {day} ({by}): {note}",
    declNoteAria: "Nota sobre {title}",
    declNotePlaceholder: "Nota opcional (p. ex. nome do contacto)",
    confirmAgain: "Confirmar outra vez",
    confirmForYear: "Confirmar para este ano",
    pastGaps: "Falhas anteriores",
    pastGapsIntro:
      "As expedições que saíram sem passaporte fitossanitário ficam aqui para sempre, com o que fez a esse respeito.",
    pastGapHeading: "Expedição {number} para {sentTo} (saiu em {sentOn})",
    pastGapActionPlain: "Medida registada em {date}: {note}",
    pastGapActionBy: "Medida registada em {date} por {by}: {note}",
    whatWeDontCheck: "O que não verificamos",
    whatWeDontCheckSummary:
      "Escócia, Irlanda do Norte, certificados de aplicador, resíduos…",
    whatWeDontCheckBody:
      "O Hortiplanner verifica registos fitossanitários e de faturas para Inglaterra e o País de Gales (regras da APHA e do Defra e IVA britânico). Não abrange a Escócia (SASA), a Irlanda do Norte (DAERA), a exportação de plantas, a importação direta além do número de um certificado fitossanitário, o registo de utilizador profissional de pesticidas, certificados de aplicador, armazenamento de produtos químicos, guias de resíduos, licenças de captação de água, seguro de responsabilidade do empregador, proibição de plantas invasoras, nem a entrega de declarações de IVA ou Making Tax Digital. Nada no Hortiplanner é aconselhamento jurídico.",
    externalRules: {
      scotland: "Fitossanidade na Escócia (SASA)",
      northernIreland: "Fitossanidade na Irlanda do Norte (DAERA)",
      pesticideUser:
        "Registar-se como utilizador profissional de pesticidas (GOV.UK)",
      waste: "Gestão de resíduos e guias de transporte (GOV.UK)",
      water: "Licenças de captação de água (GOV.UK)",
      insurance: "Seguro de responsabilidade do empregador (GOV.UK)",
      invasive: "Plantas invasoras que não pode vender (GOV.UK)",
      alignment:
        "Alinhamento fitossanitário UK/UE previsto para 1 de março de 2028 (GOV.UK)",
    },
    inspectorButton: "Está cá um inspetor",
    worryingButton: "Vi algo preocupante",
    inspectorSectionAria: "Ferramentas para uma inspeção da APHA",
    inspectorIntro:
      "Abra qualquer registo que o inspetor peça ou imprima o plano para suspeita de pragas e doenças.",
    traceBatch: "Rastrear um lote",
    plantHealthRegister: "Registo fitossanitário",
    treatmentsList: "Lista de tratamentos",
    printPestPlan: "Imprimir plano para suspeita de praga",
    pestPlanHeading: "Plano para suspeita de praga ou doença",
    pestPlanNurseryLabel: "Viveiro:",
    pestPlanRegLabel: "Registo da APHA:",
    notRecorded: "Sem registo",
    pestPlanStep1Lead: "Deixe de mover e vender as plantas.",
    pestPlanStep1Body:
      "Ponha já o tabuleiro em retenção fitossanitária no Hortiplanner. Mantenha isolados o tabuleiro e os relacionados.",
    pestPlanStep2: "Não as trate nem destrua sem instruções da APHA.",
    pestPlanStep3Lead: "Avise já a APHA",
    pestPlanStep4Lead:
      "Verifique onde estão as plantas relacionadas e quem as recebeu",
    worryingSectionAria: "Suspeita de praga ou doença",
    activeHoldsHeading: "Retenções fitossanitárias ativas",
    openHoldSteps: "Abrir passos da retenção",
    aphaGuidance: "Guia da APHA para comunicar",
    theLaw: "A lei",
    ourSuggestion: "A nossa sugestão",
    theseEmailAddressesDoNotLook:
      "Estes endereços de e-mail não parecem corretos: {invalid}.",
    eGSam: "p. ex. Sam",
    quickPick: "Escolha rápida:",
    hi: "Olá {recipientName},",
    hello: "Olá,",
    note: "Nota: {note}",
    legalChecks: {
      one: "{count} verificação legal.",
      other: "{count} verificações legais.",
    },
    n1ThingNeedsDoingToday: "Há 1 coisa a fazer hoje",
    thingsNeedDoingToday: "Há {count} coisas a fazer hoje",
    youToldUsHasAphaRegistration:
      "Disse-nos que {nurseryName} tem o número de registo da APHA {registrationNumber}.",
    records: {
      one: "{count} registo",
      other: "{count} registos",
    },
    onOrViaTheDefraPlant:
      "{reportToAphaStraight}: {n03001000313} ou através do Defra Plant Health Portal.",
    recordWhoContactedAphaAndAny:
      "Registe no ecrã Fitossanidade do tabuleiro quem contactou a APHA e o número de referência.",
    usingTraceABatchAndThe:
      "{checkWhereRelatedPla} com Rastrear um lote e a ficha da retenção.",
    ifYouSuspectANotifiableOr:
      "Se suspeitar de uma praga ou doença de quarentena ou de comunicação obrigatória (grave, que a lei obriga a comunicar), mantenha as plantas isoladas.",
    doNotMoveSellOrTreat:
      "Não as mova, venda nem trate sem instruções da APHA.",
    contactAphaOn: "Ligue para a APHA: {n03001000313}.",
  },
  register: {
    helpTopic: "o registo fitossanitário",
    helpText:
      "Este é o registo fitossanitário do viveiro para as inspeções da APHA em Inglaterra e no País de Gales. Reúne os passaportes emitidos, os recebidos e os exames registados, conservados pelo menos três anos.",
    printShort: "Imprimir",
    printWideSuffix: "o registo",
    loadError:
      "Não foi possível obter o registo. Tente novamente daqui a um minuto.",
    dateOrderError: "O primeiro dia não pode ser depois do último.",
    loading: "A carregar o registo fitossanitário…",
    activeGrowthConfirmed: "{rule} O crescimento ativo foi confirmado.",
    operatorAria: "Registo de operador",
    operatorKicker: "Operador profissional (APHA)",
    operatorHelpTopic: "Registo de operador da APHA",
    regNumberNotRecorded: "Número de registo por preencher",
    status: {
      regMissing: "Falta o número de registo",
      authUnconfirmed: "Autorização por confirmar",
      renewalNotRecorded: "Data de renovação por preencher",
      renewalOverdue: "Renovação da autorização em atraso",
      renewalDueSoon: "Renovação em breve",
      authorised: "Autorização registada",
    },
    presets: {
      threeYears: "Últimos 3 anos",
      thisYear: "Este ano",
      ninetyDays: "Últimos 90 dias",
    },
    operatorSentences: {
      theNursery: "O viveiro",
      registered:
        "Disse-nos que {who} está registado como operador profissional fitossanitário com o número {number}.",
      regMissing:
        "O número de registo fitossanitário de {who} ainda não está preenchido. Adicione-o em Definições, Dados do viveiro.",
      authUnconfirmed:
        "Ainda não confirmou a autorização da APHA para emitir passaportes fitossanitários britânicos. Confirme-a em Definições, Dados do viveiro quando a APHA a conceder.",
      renewsOn:
        "Disse-nos que a autorização para emitir passaportes é renovada em {day}.",
      renewalMissing:
        "A data de renovação da autorização para emitir passaportes ainda não está preenchida. Adicione-a em Definições, Dados do viveiro.",
    },
    examinationKind: {
      passport: "Antes de emitir um passaporte",
      holdPlaced: "Retenção fitossanitária",
      holdCleared: "Retenção fitossanitária levantada",
      holdMistake: "Retenção registada por engano",
      aphaReported: "Comunicado à APHA",
      healthCheck: "Verificação fitossanitária",
    },
    spanSentence:
      "Mostra o que foi emitido, recebido e examinado de {from} a {to}. Os passaportes emitidos e recebidos têm de ser conservados três anos, que é o período mostrado se não mudar as datas.",
    receivedStatus: {
      Held: "Em arquivo",
      UsedUp: "Esgotado",
      NoLongerValid: "Já não é válido",
    },
    counts: {
      passports: {
        zero: "nenhum passaporte",
        one: "1 passaporte",
        other: "{count} passaportes",
      },
      passportsInDates: {
        zero: "nenhum passaporte nestas datas",
        one: "1 passaporte nestas datas",
        other: "{count} passaportes nestas datas",
      },
      examinations: {
        zero: "nenhum exame",
        one: "1 exame",
        other: "{count} exames",
      },
      examinationsInDates: {
        zero: "nenhum exame nestas datas",
        one: "1 exame nestas datas",
        other: "{count} exames nestas datas",
      },
      certificates: {
        zero: "nenhum certificado",
        one: "1 certificado",
        other: "{count} certificados",
      },
    },
    quickDateRangesAria: "Períodos rápidos",
    traceBatch: "Rastrear um lote",
    treatmentsList: "Lista de tratamentos",
    hideDates: "Ocultar as datas",
    chooseOtherDates: "Escolher outras datas",
    from: "De",
    to: "Até",
    showDates: "Mostrar estas datas",
    summaryAria: "Resumo do registo",
    passportsIssued: "Passaportes emitidos",
    passportsReceived: "Passaportes recebidos",
    examinations: "Exames",
    issuedHelpTopic: "passaportes fitossanitários emitidos",
    receivedHelpTopic: "passaportes fitossanitários recebidos",
    downloadCsv: "Transferir como folha de cálculo (CSV)",
    noIssuedTitle: "Não foi emitido nenhum passaporte nestas datas.",
    noIssuedBody:
      "Os passaportes que emitir para um tabuleiro ou uma expedição aparecem aqui.",
    openConsignments: "Abrir expedições",
    issuedCardHead: "{qty} para {to}",
    notUsedBadge: "Não usado",
    markedNotUsedPlain: "Marcado como não usado em {day}: {reason}",
    markedNotUsedBy: "Marcado como não usado em {day} por {by}: {reason}",
    notUsedShort: "Não usado ({day}): {reason}",
    sentDay: "Enviado {day}",
    consignmentPackage: "Expedição {consignment}, volume {pack}",
    examinedBy: "Examinado {at} por {by}: {findings}",
    boughtFromPlain: "Comprado a {supplier}",
    boughtFromWithCodes: "Comprado a {supplier}, passaporte {codes}",
    passportCodes: "Passaporte {codes}",
    traceBatchCode: "Rastrear lote {code}",
    inSeedStore: "No Armazém de sementes",
    seedStore: "Armazém de sementes",
    noReceivedTitle: "Não foi recebido nenhum passaporte nestas datas.",
    noReceivedBody:
      "Registe o passaporte fitossanitário do fornecedor num tabuleiro ou no Armazém de sementes quando chegarem plantas compradas ou sementes regulamentadas.",
    receivedCardHead: "De {supplier}",
    receivedStatusBy: "{status}. Registado por {by}.",
    recordedBy: "Registado por {by}",
    registrationNumber: "Registo {number}",
    phytoHeading: "Certificados fitossanitários (importação direta)",
    phytoNote:
      "Certificados fitossanitários de importação direta, guardados com os passaportes recebidos para as inspeções da APHA. São certificados, não passaportes fitossanitários britânicos.",
    phytoCardHead: "Certificado fitossanitário {number}",
    phytoFromOrigin: "De {supplier} · Origem {origin}",
    phytoOrigin: "Origem {origin}",
    holdsLabel: "Retenções fitossanitárias",
    holdsHelpTopic: "retenções fitossanitárias",
    noExamsTitle: "Não foi registado nenhum exame nestas datas.",
    noExamsBody:
      "Pode verificar uma bancada ou zona de cultivo inteira, ou registar um exame na página de qualquer tabuleiro.",
    examCardHeadTray: "{at}, tabuleiro {code}",
    by: "Por {examinedBy}",
    batchesInTheTray: "{kind}. Lotes no tabuleiro: {batchCodes}.",
  },
  treatments: {
    title: "Lista de tratamentos",
    helpTopic: "registos de produtos fitofarmacêuticos",
    helpText:
      "No Reino Unido, os registos de produtos fitofarmacêuticos têm de ser guardados pelo menos três anos (Regulamento 1107/2009, artigo 67). As plantas de cada tabuleiro tratado são registadas automaticamente. O Hortiplanner não verifica a autorização dos produtos, os certificados de aplicador nem o armazenamento de produtos químicos.",
    loadError:
      "Não foi possível carregar os tratamentos. Tente novamente daqui a pouco.",
    print: "Imprimir",
    loading: "A carregar tratamentos…",
    showing: {
      zero: "Nenhum tratamento.",
      one: "1 tratamento.",
      other: "{count} tratamentos.",
    },
    empty: "Não foi registado nenhum tratamento nestas datas.",
    noCropRecorded: "Sem cultura registada",
    dose: "Dose: {dose}",
    area: "Área: {area}",
    mapp: "MAPP: {mapp}",
    inspectorInstruction: "Instrução do inspetor: {summary}",
    columns: {
      dateAndTime: "Data e hora",
      tray: "Tabuleiro",
      crop: "Cultura",
      product: "Produto",
      mappNumber: "Número MAPP",
      dose: "Dose",
      areaTreated: "Área tratada",
      recordedBy: "Registado por",
      inspectorInstruction: "Instrução do inspetor",
    },
    hideTheDates: "Ocultar as datas",
    from: "De",
    to: "Até",
  },
  consignments: {
    title: "Expedições",
    helpTopic: "expedições",
    helpText:
      "Uma expedição é um conjunto de plantas que saem juntas, num ou mais volumes. Cada volume para uma empresa, ou de uma encomenda feita pela internet, por telefone ou por correio, leva um passaporte fitossanitário que cobre todo o conteúdo.",
    sendPlants: "Enviar plantas",
    loadError:
      "Não foi possível carregar as expedições. Tente novamente daqui a pouco.",
    loading: "A carregar expedições…",
    crumbDetail: "Expedição {number}",
    crumbNew: "Nova expedição",
    kinds: {
      TradeSale: {
        label: "Para uma empresa",
        why: "As plantas que vão para outra empresa precisam de um passaporte fitossanitário britânico.",
      },
      DistanceSale: {
        label: "Encomenda pela internet, por telefone ou por correio",
        why: "As plantas vendidas pela internet, por telefone ou por correio precisam de um passaporte fitossanitário britânico, mesmo que as entregue pessoalmente a um particular.",
      },
      InPerson: {
        label: "A um particular, em pessoa",
        why: "As plantas vendidas em pessoa a um particular não precisam de passaporte. Um paisagista, jardineiro, loja, câmara municipal ou associação conta como empresa, mesmo que venha buscá-las.",
      },
      OwnSite: {
        label: "Para a nossa outra propriedade",
        why: "Entre propriedades suas a menos de 10 milhas (16 km), com o mesmo registo, não é preciso passaporte. A mais de 10 milhas é preciso um passaporte fitossanitário britânico.",
        whyOver:
          "As plantas movidas mais de 10 milhas (16 km) entre propriedades suas, ou para outro operador registado, precisam de um passaporte fitossanitário britânico.",
        whyWithin:
          "Entre propriedades suas a menos de 10 milhas (16 km), com o mesmo registo, não é preciso passaporte.",
        whyChoose:
          "Escolha se as propriedades estão a menos de 10 milhas (16 km), com o mesmo registo, ou mais longe.",
      },
    },
    problems: {
      invoiceCancelled:
        "Essa fatura foi anulada, por isso estas plantas já não a podem usar para um passaporte.",
      idInUse:
        "Este formulário já foi usado para registar outra coisa. Comece um novo.",
      tooMany:
        "Um dos tabuleiros já não tem tantas plantas. Verifique os números.",
      plantHealthHold:
        "Um ou mais tabuleiros desta expedição estão em retenção fitossanitária. Mantenha-os isolados e contacte a APHA antes de os mover ou vender.",
      authorisationUnconfirmed:
        "Confirme que a sua autorização fitossanitária está válida hoje antes de emitir este passaporte.",
      missingReceivedPassportUnconfirmed:
        "Não há passaporte de fornecedor registado para estas plantas. Assinale para confirmar antes de emitir.",
      noActivePassport:
        "Já não há neste volume nenhum passaporte ativo para marcar como não usado.",
      notExamined:
        "Examine primeiro as plantas deste volume e assinale a caixa.",
      sentInPast:
        "O passaporte fitossanitário tem de ir com as plantas, por isso não pode ser feito depois da saída. Pergunte ao seu inspetor fitossanitário o que fazer, ou corrija a data de saída se estava errada.",
      notLate:
        "As notas de seguimento são só para expedições que já saíram sem passaporte fitossanitário.",
      notSent:
        "Estas plantas já foram marcadas como nunca enviadas, por isso esta expedição não pode ser alterada nem receber passaporte.",
      alreadyNotSent: "Esta expedição já está marcada como nunca enviada.",
      issued:
        "Esta expedição já teve um passaporte, por isso não pode ser removida. Tem de ficar nos seus registos.",
      dateWithPassport:
        "Estas plantas têm passaporte, por isso escolha um dia entre o da emissão e hoje.",
      alreadySent:
        'O dia de saída destas plantas já passou, por isso o passaporte não pode ser marcado como não usado. Se nunca saíram, abra a expedição e prima "Estas plantas nunca saíram".',
      reasonNeeded:
        "Diga porque é que as plantas não saíram. O passaporte fica guardado com esse motivo.",
      previewChanged:
        "Os dados do passaporte mudaram. Volte a ver a pré-visualização antes de o emitir.",
      cannotIssue:
        "Um dos tabuleiros deste volume ainda não pode ter passaporte. Abra o passaporte do tabuleiro para ver o que falta, por exemplo o número de registo do viveiro.",
      badRequest:
        "Diga para quem vão as plantas e ponha pelo menos um tabuleiro em cada volume.",
      generic: "Não foi possível registar. Tente novamente.",
    },
    recipientMismatchOne:
      "A fatura {invoices} está em nome de {customers} e não de {recipient}. Verifique o destinatário se não for uma entrega a terceiros.",
    recipientMismatchMany:
      "As faturas {invoices} estão em nome de {customers} e não de {recipient}. Verifique o destinatário se não for uma entrega a terceiros.",
    chosenRecipientFallback: "o destinatário escolhido",
    multipleCustomersWarning:
      "Estas linhas faturadas são de clientes diferentes ({customers}). Verifique antes de registar se não devem ir na mesma expedição.",
    latePassportNotice:
      "Estas plantas saíram em {date}. O passaporte fitossanitário tem de ir com elas, por isso já não pode ser feito. Pergunte ao seu inspetor fitossanitário o que fazer.",
    blocked: {
      ownSiteDistance:
        "Escolha primeiro se as propriedades estão a menos ou a mais de 10 milhas (16 km).",
      homeGardener:
        'Assinale a caixa acima para confirmar que este cliente com número de IVA compra para o seu próprio jardim, ou escolha "Para uma empresa".',
      recipient:
        "Escolha primeiro um cliente ou escreva para quem vão as plantas.",
      overdrawn: "Baixe primeiro as quantidades superiores às dos tabuleiros.",
      packages:
        "Escolha primeiro um tabuleiro e pelo menos 1 planta para cada volume.",
    },
    notFound: "Essa expedição não foi encontrada.",
    detailLoadError:
      "Não foi possível carregar essa expedição. Tente novamente.",
    previewLoadError:
      "Não foi possível carregar a pré-visualização do passaporte. Tente novamente.",
    sentOnSaveError:
      "Não foi possível alterar a data de saída. Tente novamente.",
    notSentSaveError:
      "Não foi possível guardar. Tente novamente daqui a pouco.",
    lateActionRequired:
      "Escreva o que foi feito sobre este passaporte em falta.",
    lateActionSaveError:
      "Não foi possível guardar a sua nota. Tente novamente.",
    confirmRemove:
      "Remover a expedição {number}? Faça-o só se foi registada por engano.",
    trayWords: "{code} · {plant} · há {qty}",
    trayWordsWithPlace: "{code} · {plant} · há {qty} · {place}",
    packagesCount: {
      one: "1 volume",
      other: "{count} volumes",
    },
    passportsToIssueCount: {
      one: "1 passaporte por emitir",
      other: "{count} passaportes por emitir",
    },
    backToConsignments: "Voltar às expedições",
    detailSummary: "{kind}: {sentTo}, {day}",
    neverSentAria: "As plantas nunca saíram",
    neverSentHeading: "Estas plantas não saíram do viveiro",
    lateNoteAria: "Nota registada sobre o passaporte tardio",
    lateNoteHeading: "Nota sobre o passaporte tardio registada para {day}",
    pastGapAria: "Falta o passaporte fitossanitário",
    pastGapRecordedOn: "Falha anterior registada em {day}",
    recordedByAt: "Registado por {by}, {at}.",
    recordedByOnly: "Registado por {by}.",
    recordedAtOnly: "Registado {at}.",
    hideDateChange: "Ocultar alteração de data",
    correctDateSent: "Corrigir a data de saída",
    changeDateSent: "Alterar a data de saída",
    updateWhatWasDone: "Atualizar o que foi feito",
    recordWhatWasDone: "Registar o que foi feito",
    correctDateSentHint:
      "Escolha o dia em que as plantas saem mesmo. A data antiga fica nos seus registos.",
    dateWithPassportHint:
      "O passaporte foi emitido em {day}, por isso escolha um dia entre esse e hoje. A data antiga fica nos seus registos.",
    dateReasonLabel: "Porque está a alterá-la? (opcional)",
    dateReasonPlaceholder: "A transportadora veio um dia mais tarde",
    dateChangesHeading: "Alterações à data de saída",
    dateChanged: "{by} alterou-a de {before} para {after}, {at}.",
    changeReason: "Motivo: {reason}",
    saveDateSent: "Guardar data de saída",
    actionDateLabel: "Data da medida",
    whatWasDoneLabel: "O que foi feito?",
    whatWasDonePlaceholder:
      "Falei com o inspetor da APHA, verifiquei o rasto do lote e avisei o cliente.",
    saveWhatWasDone: "Guardar o que foi feito",
    packageHeading: "Volume {number}",
    lineDetailPlain: "lote {code}, de {tray}",
    lineDetailInvoice: "lote {code}, de {tray}, vendido na fatura {invoice}",
    lineDetailInvoiceCustomer:
      "lote {code}, de {tray}, vendido na fatura {invoice} ({customer})",
    propagatingWarningDetail:
      "O material de propagação ornamental (sementes, plantas em alvéolo, estacas e plantas jovens) e certo material de propagação de fruteiras e hortícolas tem também de seguir com um documento separado do fornecedor. O passaporte fitossanitário não o substitui.",
    passportCaption: "Passaporte do volume {number}",
    passportPreviewCaption: "Pré-visualização do passaporte do volume {number}",
    issuedOn: "Emitido {day}",
    printPassport: "Imprimir o passaporte",
    markNotUsed: "Marcar como não usado",
    voidReasonLabel: "Porque é que este passaporte não foi usado?",
    voidReasonPlaceholder: "Cliente errado antes do envio",
    voidDateLabel: "Data",
    voidKeepNote:
      "O passaporte fica no seu registo marcado como Não usado e liberta estas plantas para se emitir outro.",
    saveAsNotUsed: "Guardar como não usado",
    voidReasonRequired:
      "Escreva porque é que este passaporte não foi usado antes de guardar.",
    activeGrowthCheck:
      "Estas plantas crescem aqui sem interrupção há pelo menos duas semanas em ambiente coberto ou quatro semanas ao ar livre. Se tiver dúvidas, deixe em branco e o passaporte mostrará o país de onde vieram.",
    loadingPreview: "A carregar a pré-visualização do passaporte…",
    refreshPreview: "Atualizar a pré-visualização",
    previewPassport: "Pré-visualizar o passaporte",
    confirmMissingReceivedPassport:
      "Compreendo que não há nenhum passaporte do fornecedor registado e quero emitir este passaporte mesmo assim.",
    confirmAuthorisation:
      "Confirmo que a nossa autorização fitossanitária está válida hoje.",
    confirmExamined:
      "Acabei de examinar as plantas deste volume e estão em condições de seguir",
    findingsLabel: "Algo a assinalar (opcional)",
    findingsPlaceholder: "Sem pragas nem doenças visíveis",
    checkPreviewFirst:
      "Verifique primeiro a pré-visualização. Depois de emitido, um passaporte não pode ser alterado.",
    issueBlockedPreview:
      "Corrija primeiro os problemas do passaporte acima e atualize a pré-visualização.",
    issueBlockedAuth:
      "Assinale a caixa acima para confirmar que a sua autorização fitossanitária está válida.",
    issueBlockedMissingReceived:
      "Assinale a caixa acima para confirmar a emissão sem passaporte recebido do fornecedor.",
    issueBlockedExamined:
      "Assinale a caixa acima para confirmar que examinou as plantas deste volume.",
    issuePassportButton: "Emitir o passaporte",
    onePassportFootnote:
      "Um passaporte cobre cada volume: a parte B uma vez e depois, em conjunto, o nome botânico, o código e a origem de cada lote. O exame fica registado em cada tabuleiro com o seu nome.",
    plantsNeverWentButton: "Estas plantas nunca saíram",
    removeConsignment: "Remover esta expedição",
    dateSentLabel: "Data de envio",
    notSentConfirmBody:
      "Marque esta expedição como nunca enviada, para deixar de contar como enviada ou sem passaporte. Os passaportes marcados como não usados ficam no registo fitossanitário.",
    notSentWithPassportBody:
      "Esta expedição deixará de contar como enviada. Os seus passaportes serão marcados como não usados, com a data de hoje e o motivo que indicar, e ficam no registo fitossanitário.",
    notSentReasonLabel: "Porque não saíram? (opcional)",
    notSentReasonNeededLabel: "Porque não saíram?",
    notSentReasonPlaceholder: "O cliente cancelou antes do envio",
    confirmPlantsNeverWent: "Confirmar que as plantas nunca saíram",
    propagatingWarningNew:
      "Se for material de propagação de plantas ornamentais (incluindo sementes, plantas em alvéolo, estacas ou plantas jovens) ou certos materiais de propagação de fruteiras ou hortícolas, prepare um documento de fornecedor à parte para acompanhar as plantas. O passaporte não o substitui.",
    howAreTheyGoing: "Como vão ser transportadas?",
    withinTenMiles: "Até 10 milhas (16 km, mesmo registo)",
    overTenMiles: "Mais de 10 milhas (16 km, ou registo diferente)",
    passportNeededLead: "É preciso um passaporte.",
    noPassportNeededLead: "Não é preciso passaporte.",
    customersLoadError:
      "Não foi possível carregar a lista de clientes. Ainda pode escrever para quem vão as plantas, ou tentar de novo.",
    goingTo: "Destinatário",
    notOnCustomerList: "Alguém que não está na lista de clientes",
    recipientNameLabel: "Nome",
    recipientNamePlaceholder: "Para quem vão as plantas",
    vatCustomerNotice:
      "{name} tem número de IVA ({vat}), por isso parece ser uma empresa. As plantas para uma empresa precisam de um passaporte fitossanitário britânico, mesmo levantadas em pessoa.",
    confirmHomeGardener:
      "Confirmo que estas plantas são para o jardim próprio de um particular, e não para uma empresa, um paisagista, uma loja, uma autarquia ou uma instituição de solidariedade.",
    goingOn: "Saem a",
    notesOptional: "Notas (opcional)",
    notesPlaceholder: "Transportadora, número de encomenda…",
    bothStockAndInvoicedFailed:
      "Não foi possível carregar os tabuleiros nem as plantas já faturadas, por isso ainda não pode escolher plantas para enviar. Tente de novo.",
    stockLoadFailed:
      "Não foi possível carregar os tabuleiros, por isso ainda não pode escolher plantas para enviar. Tente de novo.",
    invoicedLoadFailed:
      "Não foi possível carregar as plantas já faturadas. Tente de novo se precisar delas.",
    doesntTakeOffTray:
      'As plantas podem vir dos tabuleiros, ou de uma fatura de venda se já foram faturadas. Registar uma expedição não retira plantas de um tabuleiro. Para isso, carregue em "Vendidas" no tabuleiro ou escolha o tabuleiro numa fatura de venda.',
    noCountedTrays: "Não há tabuleiros contados de onde enviar.",
    trayLabel: "Tabuleiro",
    chooseOption: "Escolher…",
    inTraysGroup: "Nos tabuleiros",
    alreadyInvoicedGroup: "Já faturadas",
    plantsLabel: "Plantas",
    removeTray: "Remover este tabuleiro",
    overdrawnError:
      "Esse tabuleiro tem {holds}, menos do que o pedido no conjunto dos volumes.",
    addAnotherTray: "Adicionar outro tabuleiro",
    removePackage: "Remover este volume",
    addAnotherPackage: "Adicionar outro volume",
    recordConsignment: "Registar a expedição",
    searchLabel: "Procurar expedições",
    searchPlaceholder: "Cliente ou número",
    pastGapsHeading: "Falhas anteriores",
    pastGapsIntro:
      "Expedições que saíram sem passaporte fitossanitário e têm uma medida registada. Ficam no histórico e nunca são eliminadas.",
    actionRecordedOn: "medida registada a {day}",
    notSentHeading: "Plantas que nunca saíram",
    notSentIntro:
      "Expedições canceladas antes de sair. Não contam como enviadas, e os passaportes marcados como não usados ficam no registo fitossanitário.",
    plantsNeverWentTag: "as plantas nunca saíram",
    emptyTitle: "Ainda não há expedições.",
    emptyBody:
      "Registe uma quando enviar plantas para outra empresa ou por correio, para poder emitir os respetivos UK Plant Passports.",
    recordFirstConsignment: "Registar a primeira expedição",
    noSearchMatches: "Nenhuma expedição corresponde a essa pesquisa.",
    recordedOnByThisConsignmentNo:
      "Registado a {notSentAt} por {notSentBy}: {notSentReason} Esta expedição já não conta como enviada nem como sem passaporte.",
    recordedOnByThisConsignmentNo2:
      "Registado a {notSentAt} por {notSentBy}. Esta expedição já não conta como enviada nem como sem passaporte.",
    recordedOnThisConsignmentNoLonger:
      "Registado a {notSentAt}: {notSentReason} Esta expedição já não conta como enviada nem como sem passaporte.",
    recordedOnThisConsignmentNoLonger2:
      "Registado a {notSentAt}. Esta expedição já não conta como enviada nem como sem passaporte.",
    anyPassportsMarkedNotUsedStay:
      "Os passaportes marcados como não usados ficam no registo fitossanitário.",
    recorded: "Registado.",
    notUsed: "Não usado",
    passportIssuedMarkedNotUsedOn:
      "{notUsed}: passaporte emitido a {issuedOn}, marcado como não usado a {voidedOn} ({voidReason}).",
    passportIssuedMarkedNotUsedOn2:
      "{notUsed}: passaporte emitido a {issuedOn}, marcado como não usado a {voidedOn}.",
    passportIssued:
      "{notUsed}: passaporte emitido a {issuedOn} ({voidReason}).",
    passportIssued2: "{notUsed}: passaporte emitido a {issuedOn}.",
    ukPlantPassportsCoverGreatBritain:
      "Os passaportes fitossanitários britânicos só são válidos na Grã-Bretanha.",
    sendingPlantsToNorthernIrelandNeeds:
      "Para enviar plantas para a Irlanda do Norte é preciso uma etiqueta fitossanitária da Irlanda do Norte (NIPHL) ou um certificado fitossanitário. Esta morada ou nota parece ter um código postal da Irlanda do Norte (BT).",
    sendingPlantsToNorthernIrelandNeeds2:
      "Para enviar plantas para a Irlanda do Norte é preciso uma etiqueta fitossanitária da Irlanda do Norte (NIPHL) ou um certificado fitossanitário.",
    invoice: "Fatura {invoiceNumber}",
    wentWithoutAPassport: "Saiu sem passaporte",
    passportsIssued: "Passaportes emitidos",
  },
  passports: {
    problems: {
      notExamined:
        "Examine primeiro as plantas e assinale a caixa para o indicar.",
      authorisationUnconfirmed:
        "Confirme que a sua autorização fitossanitária está válida hoje antes de emitir este passaporte.",
      missingReceivedPassportUnconfirmed:
        "Não há nenhum passaporte do fornecedor registado para estas plantas. Assinale a caixa acima para confirmar antes de emitir.",
      alreadyVoided: "Este passaporte já está marcado como não usado.",
      tooMany: "Já não há tantas neste tabuleiro. Verifique o número.",
      changed:
        "A parte D mudou desde que abriu isto, por isso nada foi emitido. Verifique o passaporte acima e depois emita-o.",
      cannotIssue:
        "Algo está a impedir a emissão deste passaporte. Abre-o de novo para ver o que é.",
      badRequest: "Indique para onde vão as plantas, em menos de 200 letras.",
      generic: "Não foi possível emitir. Tente de novo.",
    },
    hints: {
      blocked: "Preencha primeiro o que falta acima.",
      needIssuedTo: "indique para onde vão as plantas",
      needExamined: "assinale que as examinou",
      needAuthorisation: "confirme que a sua autorização está válida",
      needMissingReceived: "confirme que quer emitir sem passaporte recebido",
      toIssue: "Para o emitir, {steps}.",
      range: "Pode cobrir entre 1 e {available} plantas.",
    },
    issueHeading: "Passaportes emitidos aqui",
    draftLoadError:
      "Não foi possível carregar os dados do passaporte. Tente de novo.",
    saleFailedAfterPassport:
      "O passaporte foi emitido, mas não foi possível registar a venda do tabuleiro. Registe a venda à parte.",
    issueNetworkError:
      "Não foi possível emitir. Verifique a ligação e tente de novo.",
    previewCaption: "O passaporte que vai ser emitido",
    confirmActiveGrowth:
      "Confirmo que estas plantas estiveram em crescimento ativo durante o tempo descrito acima. Deixe por assinalar para manter o país original.",
    xylellaUncheckedCaution:
      "Ninguém indicou se esta planta é hospedeira de Xylella, por isso é tratada como se fosse. Verifique em Plantas.",
    howManyLabel: "Quantas plantas cobre",
    overMaxMessage:
      "Aqui só há {available}. Escreva um número de 1 a {available}, ou conte o tabuleiro.",
    trayHas: "Este tabuleiro tem {available}.",
    goingTo: "Destinatário",
    goingToPlaceholder: "A empresa para onde vão as plantas",
    confirmExamined:
      "Acabei de examinar estas plantas e estão em condições de seguir",
    previewFootnote:
      "Verifique primeiro a pré-visualização acima. Depois de emitido, um passaporte não pode ser alterado, e o exame fica registado no tabuleiro com o seu nome.",
    loadBothError:
      "Não foi possível carregar os dados do passaporte fitossanitário. Tente de novo daqui a pouco.",
    loadDraftError:
      "Não foi possível verificar os dados do novo passaporte, por isso ainda não pode ser emitido. Tente de novo.",
    loadIssuedError:
      "Não foi possível carregar os passaportes já emitidos. Tente de novo.",
    issueStartButton: "Emitir um passaporte",
    checkingCanIssue: "A verificar se é possível emitir um passaporte…",
    voidReasonPlaceholder: "Cliente errado ou as plantas não saíram",
    voidKeepNote:
      'O passaporte fica no seu registo marcado como "Não usado" e nunca é eliminado.',
    noneIssuedYet:
      "Ainda não foi emitido nenhum passaporte para estas plantas.",
    screenTitle: "Passaportes fitossanitários",
    receivedHeading: "Recebidos com as plantas",
    receivedLoadError:
      "Não foi possível carregar os passaportes recebidos. Tente de novo.",
    prefillError:
      "Não foi possível preencher os dados do passaporte. Ainda os pode copiar da etiqueta.",
    savedAskedNote:
      "Data do pedido ao fornecedor guardada. Registe aqui o passaporte quando chegar.",
    savedPhytoNote: "Certificado fitossanitário {number} guardado.",
    certificate: {
      correct: "Corrigir este certificado",
      reasonLabel: "Porque está a alterá-lo?",
      reasonPlaceholder: "O número foi mal copiado",
      keptNote:
        "O certificado antigo fica no seu registo fitossanitário com o motivo que indicar.",
      save: "Guardar a correção",
      remove: "Remover este certificado",
      removeConfirm:
        "Remover este certificado? Não haverá nenhum registado aqui até adicionar outro.",
      reasonNeeded: "Diga porque está a alterar ou a remover este certificado.",
      alreadyRecorded:
        'Já há um certificado registado aqui. Para o alterar, rastreie o lote ou abra o pacote de sementes e prima "Corrigir este certificado".',
      gone: "Este certificado já foi removido.",
      changesHeading: "Certificados alterados ou removidos",
      replaced: "{by} substituiu o certificado {before} por {after}, {at}.",
      removed: "{by} removeu o certificado {before}, {at}.",
    },
    askedValidationError: "Verifique a data do pedido ao fornecedor.",
    phytoValidationError:
      "Escreva o número e a data do certificado fitossanitário.",
    copiedConfirmError:
      "Assinale a caixa para confirmar que copiou estes dados da etiqueta do passaporte fitossanitário do fornecedor.",
    receivedSaveError: "Verifique a data e as partes A, B e D.",
    statusUpdateError:
      "Não foi possível atualizar esse passaporte. Tente de novo.",
    receivedQuestion: "Veio um passaporte fitossanitário com estas plantas?",
    modeYes: "Sim, copiar da etiqueta do fornecedor",
    modeAsked: "Não, já o pedi ao fornecedor",
    modePhyto: "Vieram com um certificado fitossanitário (importação direta)",
    dateAsked: "Data do pedido",
    noteOptional: "Nota (opcional)",
    askedPlaceholder: "Passaporte pedido ao fornecedor por e-mail",
    phytoNumberLabel: "Número do certificado fitossanitário",
    phytoDateLabel: "Data do certificado",
    copyDirectlyNote:
      "Copie estes dados diretamente da etiqueta do passaporte fitossanitário do fornecedor. As partes B e D não são preenchidas a partir dos seus registos.",
    suppliersLoadError:
      "Não foi possível carregar a lista de fornecedores. Volte atrás e abra de novo os passaportes fitossanitários.",
    supplierLabel: "Fornecedor",
    chooseSupplier: "Escolher…",
    dateReceived: "Data de receção",
    partALabel: "A: Nome botânico",
    partBLabel: "B: Número de registo (da etiqueta)",
    supplierHint:
      "Os dados guardados do fornecedor indicam {partB} (verifique a etiqueta).",
    partCLabel: "C: Código de rastreabilidade",
    partDLabel: "D: Origem (da etiqueta)",
    batchHint:
      "Os dados guardados do lote indicam {partD} (verifique a etiqueta).",
    partELabel: "E (se estiver impressa)",
    copiedConfirmTick:
      "Copiei isto da etiqueta do passaporte fitossanitário do fornecedor",
    saveDateAsked: "Guardar a data",
    saveCertificate: "Guardar certificado",
    savePassport: "Guardar passaporte",
    copiedBlockedStatus:
      "Antes de guardar, assinale a caixa acima para confirmar que copiou isto da etiqueta do passaporte fitossanitário do fornecedor.",
    addReceivedButton: "Adicionar um passaporte recebido",
    receivedCaption: "Passaporte recebido de {supplier}",
    receivedSummaryTail: "de {supplier}, {day}",
    plantsChangedCaution:
      "Estas plantas foram reenvasadas entretanto, por isso este passaporte já não as cobre. Emita um novo acima antes de as vender onde for preciso.",
    noneReceivedYet:
      "Não há passaportes recebidos registados para estas plantas.",
    seedFields: {
      boughtInAria: "Passaporte fitossanitário recebido",
      seedAria: "Passaporte fitossanitário da semente",
      boughtInIntro:
        "Procure o UK Plant Passport na etiqueta ou na guia de entrega das plantas. As plantas compradas para plantar precisam de um passaporte do fornecedor quando circulam na Grã-Bretanha.",
      seedIntro:
        "Procure o UK Plant Passport no pacote de sementes ou nos papéis do fornecedor. As sementes regulamentadas (como as de tomate, pimento, malagueta, girassol anual, cebola, alho-francês, ervilha e feijão) precisam de um passaporte do fornecedor quando circulam na Grã-Bretanha para serem semeadas.",
      boughtInNeedSupplier:
        'Escolha o fornecedor em "Proveniência" para lhe associar o passaporte.',
      seedNeedSupplier:
        'Se comprou esta semente, escolha o fornecedor em "Proveniência" para lhe associar o passaporte.',
      addPlantsPassport: "Adicionar o passaporte das plantas",
      addSeedPassport: "Adicionar o passaporte da semente",
      addLaterHint:
        "Se não tem o passaporte do fornecedor à mão, pode adicioná-lo mais tarde nos passaportes fitossanitários do tabuleiro ou em Dados em falta.",
      legend: "O que diz o passaporte?",
      plantsArrivedLabel: "Quando chegaram as plantas?",
      seedArrivedLabel: "Quando chegou a semente?",
      partA: "Parte A, nome botânico",
      partB: "Parte B, número de registo",
      partCBoughtIn: "Parte C, código de rastreabilidade (se existir)",
      partCSeed: "Parte C, código de rastreabilidade",
      partD: "Parte D, código de origem de duas letras",
      partE: "Parte E, se constar do passaporte",
      addLaterButton: "Adicionar o passaporte mais tarde",
      checkPlantsLink: "Ver que plantas precisam de passaporte",
      checkSeedsLink: "Ver que sementes precisam de passaporte",
    },
  },
  resolve: {
    categories: {
      SeedBalanceUncertain: {
        label: "Quantidade nos pacotes",
        shortLabel: "Quantidade nos pacotes",
        help: "Parte de um pacote foi semeada sem medir quanto se usou. Confirme o que ainda está no pacote.",
      },
      SeedPlantUnmatched: {
        label: "Sementes sem planta",
        shortLabel: "Sementes sem planta",
        help: "Estes pacotes de sementes já semeados ainda não estão associados a uma planta da sua lista.",
      },
      SeedPassportMissing: {
        label: "Passaportes em falta",
        shortLabel: "Passaportes",
        help: "Para estas plantas compradas e sementes regulamentadas é preciso registar o UK Plant Passport recebido, para a rastreabilidade exigida pela APHA.",
      },
      TrayUncounted: {
        label: "Tabuleiros por contar",
        shortLabel: "Tabuleiros por contar",
        help: "Estas plântulas crescem há mais de três semanas sem terem sido contadas.",
      },
      BatchProvenanceGap: {
        label: "De onde vieram os lotes",
        shortLabel: "Proveniência",
        help: "Falta a estes lotes a ligação ao armazém de sementes, a um fornecedor ou a uma fatura de fornecedor.",
      },
      BatchCostMissing: {
        label: "Custos de lotes em falta",
        shortLabel: "Custos dos lotes",
        help: "Estes lotes ainda não têm o custo da semente ou das plantas registado.",
      },
      PlantBotanicalMissing: {
        label: "Nomes botânicos",
        shortLabel: "Nomes botânicos",
        help: "Estas plantas em cultivo precisam de um nome botânico completo (género e espécie, ou género seguido de sp.) para a parte A de um UK Plant Passport.",
      },
      PlantXylellaUnchecked: {
        label: "Verificações de Xylella",
        shortLabel: "Verificações de Xylella",
        help: "Confirme se cada planta ativa pode ser portadora de Xylella fastidiosa, para as inspeções fitossanitárias da APHA e as regras de origem do passaporte fitossanitário.",
      },
    },
    presets: {
      halfFixed: "Resta metade (0,5)",
      threeQuartersFixed: "Restam três quartos (0,75)",
      quarterFixed: "Resta um quarto (0,25)",
      half: "Resta metade ({amount})",
      amountLeft: "Restam {amount}",
    },
    validation: {
      enterRemaining: "Escreva quanto resta no pacote.",
      enterPositive: "Escreva zero ou uma quantidade positiva.",
      enterMinimum:
        "Escreva zero se o pacote estiver vazio, ou pelo menos 0,001.",
      mustBeLess:
        "A quantidade restante tem de ser menor do que a que havia antes da sementeira.",
      minUsedEach:
        "A quantidade usada tem de deixar pelo menos 0,001 para cada sementeira não medida.",
      seedsPerPacket:
        "Escreva um número inteiro de sementes por pacote, ou deixe em branco.",
    },
    provenanceGap: {
      missingSeedStock:
        "Iniciado com semente sem associar um pacote ou fatura.",
      missingSupplier:
        "Falta às plantas compradas a ligação ao fornecedor ou à fatura.",
      missingInvoiceBoughtIn:
        "As plantas compradas ainda não estão associadas a uma fatura de fornecedor.",
      missingInvoiceOther: "Ainda não associado a uma fatura de fornecedor.",
      missingOrigin: "Falta o país de origem para os UK Plant Passports.",
      fallback: "Falta o fornecedor ou a proveniência.",
    },
    stages: {
      Sown: "Semeado",
      Germinated: "Germinado",
      PrickedOut: "Repicado",
      PottedOn: "Envasado",
      Ready: "Pronto",
      Cuttings: "Estacas",
      BoughtIn: "Comprado",
      Growing: "Cultivo",
    },
    batchDetail: {
      noStartNoTray: "Agora não está em nenhum tabuleiro.",
      noStartOneTray: "Está no tabuleiro {trays}.",
      noStartManyTrays: "Está nos tabuleiros {trays}.",
      boughtInNoTray: "Chegou a {day} e agora não está em nenhum tabuleiro.",
      boughtInOneTray: "Chegou a {day} e está no tabuleiro {trays}.",
      boughtInManyTrays: "Chegou a {day} e está nos tabuleiros {trays}.",
      cuttingsNoTray:
        "As estacas foram colhidas a {day} e agora não estão em nenhum tabuleiro.",
      cuttingsOneTray:
        "As estacas foram colhidas a {day} e estão no tabuleiro {trays}.",
      cuttingsManyTrays:
        "As estacas foram colhidas a {day} e estão nos tabuleiros {trays}.",
      sownNoTray: "Foi semeado a {day} e agora não está em nenhum tabuleiro.",
      sownOneTray: "Foi semeado a {day} e está no tabuleiro {trays}.",
      sownManyTrays: "Foi semeado a {day} e está nos tabuleiros {trays}.",
    },
    bulkEmptyError:
      "Não foi possível atualizar um dos pacotes de sementes. A atualizar a lista.",
    loadError:
      "Não foi possível carregar os dados em falta. Tente de novo daqui a um minuto.",
    fallbacks: {
      unmatchedSeedPacket: "Pacote de sementes sem planta",
    },
    unmeasuredFallback:
      "Deste pacote foi feita uma sementeira sem medir a quantidade.",
    alreadyUpdated:
      "Este pacote de sementes já foi atualizado, por isso já não está nesta lista.",
    balanceBadRequest:
      "Verifique a quantidade restante e as sementes por pacote e tente de novo.",
    balanceSaveError:
      "Não foi possível guardar essa quantidade. Tente de novo daqui a um minuto.",
    markedEmptyDone: "{label} está marcado como vazio e terminado.",
    confirmDiscard:
      "Marcar este pacote de sementes como deitado fora? Deixa de contar como semente que pode semear.",
    discardError:
      "Não foi possível marcar esse pacote como deitado fora. Tente de novo.",
    choosePlantFirst: "Escolha primeiro uma planta da sua lista.",
    plantMatchBadRequest:
      "Não foi possível associar essa planta. Escolha uma planta ativa e tente de novo.",
    plantMatchError: "Não foi possível guardar essa associação. Tente de novo.",
    copyFallback: "Selecione e copie a mensagem acima.",
    phytoRequired: "Escreva o número e a data do certificado fitossanitário.",
    passportFieldsRequired:
      "Verifique o fornecedor, a data de receção e as partes A, B e D do passaporte.",
    passportSaveError:
      "Verifique o fornecedor, a data de receção e as partes do passaporte (A, B e D são obrigatórias).",
    countInvalid:
      "Escreva um número inteiro de pelo menos 1 planta, ou abra o tabuleiro para registar todas as plantas como perdidas.",
    confirmNotKnown:
      "Indicar que ninguém sabe quanto custou este lote? Fica fora dos valores de custos e lucro e, como agora não está em nenhum tabuleiro, depois não pode ser alterado.",
    enrichError:
      "Não foi possível completar os nomes botânicos. Tente de novo daqui a um minuto.",
    enrichNoneFound: {
      one: "Não foi encontrada automaticamente nenhuma espécie para esta planta. Procure-a nas listas de plantas ou escreva abaixo o género e a espécie.",
      other:
        "Não foi encontrada automaticamente nenhuma espécie para estas {count} plantas. Procure-as nas listas de plantas ou escreva abaixo o género e a espécie.",
    },
    botanicalValidation:
      'Escreva o género e a espécie, ou o género seguido de "sp.".',
    botanicalSaveError:
      "Não foi possível guardar esse nome botânico. Tente de novo.",
    speciesLinkError: "Não foi possível associar essa espécie. Tente de novo.",
    xylellaSaveError:
      "Não foi possível guardar essa verificação de Xylella. Tente de novo.",
    xylellaBulkError:
      "Não foi possível guardar as verificações de Xylella. Tente de novo.",
    xylellaAutoError:
      "Não foi possível fazer as verificações automáticas de Xylella. Tente de novo daqui a um minuto.",
    xylellaAutoAlreadyDone:
      "Já está indicado para cada planta ativa se é hospedeira de Xylella.",
    xylellaAutoNoneFound: {
      one: "Não foi possível decidir automaticamente sobre Xylella para esta planta. Marque cada uma abaixo.",
      other:
        "Não foi possível decidir automaticamente sobre Xylella para estas {count} plantas. Marque cada uma abaixo.",
    },
    checkingMissing: "A procurar dados em falta…",
    emptyOwner: "Está tudo preenchido. Agora não falta nenhum dado.",
    emptyStaff: "Agora não há dados que tenha de preencher.",
    intro: "Preencha o que falta aqui mesmo, sem sair da lista.",
    filterAria: "Filtrar os dados em falta por tipo",
    confirmAllEmpty: "Confirmar os {count} como vazios",
    markAllSingleEmpty: "Marcar vazios todos os pacotes únicos ({count})",
    enrichingBotanical: "A completar nomes botânicos…",
    autoFillBotanical: "Preencher nomes botânicos",
    checkingXylella: "A verificar hospedeiras de Xylella…",
    autoCheckXylella: "Verificar hospedeiras de Xylella",
    confirmAllNotXylella:
      "Confirmar que as {count} não são hospedeiras de Xylella",
    markNonHighRiskNotHosts:
      "Marcar {count} plantas sem alto risco como não hospedeiras",
    supplierNotSet: "Fornecedor não indicado",
    botanicalNone: "Ainda não há nome botânico registado.",
    botanicalNoneInTrays: {
      one: "Ainda não há nome botânico registado. Cresce no tabuleiro {trays}.",
      other:
        "Ainda não há nome botânico registado. Cresce nos tabuleiros {trays}.",
    },
    growingInTrays: {
      one: "Cresce no tabuleiro {trays}",
      other: "Cresce nos tabuleiros {trays}",
    },
    inYourPlantList: "Na sua lista de plantas",
    highRiskNote:
      "Hospedeira de alto risco de Xylella fastidiosa na Grã-Bretanha. Verifique e confirme antes de emitir UK Plant Passports.",
    emptyMarkFinished: "Vazio, marcar como terminado",
    otherAmountLeft: "Resta outra quantidade",
    openSeedDetails: "Abrir os dados da semente",
    amountLeftUnit: "Quantidade restante ({unit})",
    approxSeedsPerPacket: "Sementes por pacote, aprox. (opcional)",
    searchForDescription: 'Procurar "{description}"',
    matchToPlantLabel: "Associar a uma planta",
    matchToPlantSearch:
      "Procure nas suas plantas ou adicione uma das listas de plantas",
    supplierMessageIntro: "Mensagem que pode enviar ao fornecedor:",
    askedNotePlaceholder: "E-mail enviado ao departamento de vendas",
    staysOpenUntilArrives:
      "Fica em aberto até o passaporte chegar e ser registado.",
    phytoPlaceholder: "p. ex. NL-PHYTO-2026-88",
    copyPartBDNote:
      "Copie as partes B e D diretamente da etiqueta do passaporte fitossanitário do fornecedor. Não são preenchidas a partir da ficha do fornecedor ou do lote.",
    chooseSupplierOption: "Escolha um fornecedor…",
    partALabel: "Parte A (nome botânico)",
    partAPlaceholder: "Solanum lycopersicum",
    partBLabel: "Parte B (registo do fornecedor, da etiqueta)",
    partCLabel: "Parte C (código de rastreabilidade)",
    partDLabel: "Parte D (país de origem, da etiqueta)",
    partELabel: "Parte E (opcional, se existir)",
    recordReceivedPassport: "Registar passaporte recebido",
    howManyPlantsLabel: "Quantas plantas há?",
    sayWhereFrom: "Indicar de onde veio",
    matchFromPlantLists: "Procurar nas listas de plantas",
    chooseSpeciesLabel: "Escolha a espécie desta planta",
    botanicalInputLabel: "Nome botânico (género e espécie)",
    botanicalInputPlaceholder: "p. ex. Rudbeckia hirta ou Primula sp.",
    saveBotanicalName: "Guardar nome botânico",
    yesXylellaHost: "Sim, hospedeira de Xylella",
  },
  resolveGuideUi: {
    whyThisMatters: "Porque é importante",
    whatToLookOutFor: "A que deve estar atento",
    officialGuidance: "Orientações oficiais e leitura adicional",
  },
  resolveGuides: {
    SeedBalanceUncertain: {
      title: "Confirmar o que resta nos pacotes semeados",
      summary:
        "Verifique os pacotes semeados sem contar as sementes nem pesar os gramas, para o armazém de sementes ficar certo.",
      whyItMatters:
        "Quando se semeia ao pacote ou sem contar, o Hortiplanner aguarda que verifique o pacote antes de o marcar como vazio ou de repartir o custo pelos lotes semeados.",
      step1:
        "Veja o pacote no armazém de sementes para saber se resta algo aproveitável.",
      step2:
        'Prima "Vazio, marcar como terminado" se não resta nada aproveitável, ou prima "Resta outra quantidade" e indique quantos pacotes, sementes ou gramas restam.',
      step3:
        "Se vários pacotes únicos foram semeados por inteiro, use a barra no topo desta lista para os marcar todos como vazios de uma vez.",
    },
    SeedPlantUnmatched: {
      title: "Associar pacotes semeados à sua lista de plantas",
      summary:
        "Associe cada pacote semeado a uma planta da sua lista para que o nome botânico, os conselhos de cultivo e as regras de passaporte acompanhem a cultura.",
      whyItMatters:
        "As faturas de fornecedor trazem muitas vezes códigos de produto junto a nomes abreviados. Associar o pacote a uma planta da sua lista acrescenta o nome botânico e permite ao Hortiplanner verificar se se aplicam as regras do UK Plant Passport ou de Xylella.",
      step1:
        "Pesquise em cada linha para escolher a planta correspondente da sua lista de plantas.",
      step2:
        "Se a planta ainda não está na sua lista, adicione-a diretamente a partir da pesquisa com o nome botânico e a taxa de IVA.",
      step3:
        "Leia com atenção a espécie e a cultivar na descrição quando a fatura também traz códigos de embalagem.",
    },
    SeedPassportMissing: {
      title: "Registar os UK Plant Passports recebidos",
      summary:
        "Copie as partes A a D da etiqueta, do pacote de sementes ou da guia de entrega, para saber de onde vieram as plantas que recebe.",
      whyItMatters:
        "As plantas compradas para plantar e certas sementes regulamentadas (como tomate, pimento, malagueta, girassol anual, cebola, alho-francês, ervilha, feijão, nabo, rutabaga e colza) precisam de um UK Plant Passport quando são comercializadas na Grã-Bretanha. O Hortiplanner verifica o que regista para estar preparado para uma visita da APHA.",
      step1:
        "Procure a caixa do UK Plant Passport (partes A, B, C e D) na etiqueta, no pacote de sementes ou nos papéis de entrega.",
      step2:
        "Escreva o nome botânico (parte A), o número de registo APHA do fornecedor sem o prefixo GB (parte B), o código de lote ou rastreabilidade (parte C, se existir) e o código de país de duas letras (parte D). Depois assinale a caixa para confirmar que os copiou da etiqueta do fornecedor.",
      step3:
        'Se não veio nenhum passaporte, escolha "Não, já o pedi ao fornecedor" para registar a data do pedido e copiar uma mensagem de insistência (a falha fica em aberto até chegar). Para uma importação direta, escolha "Vieram com um certificado fitossanitário (importação direta)" e indique o número e a data do certificado.',
      link1:
        "GOV.UK: Emitir passaportes fitossanitários para comercializar plantas na Grã-Bretanha (em inglês)",
      link2:
        "GOV.UK: Lista de plantas e sementes que precisam de um UK Plant Passport (em inglês)",
    },
    TrayUncounted: {
      title: "Contar os tabuleiros germinados por contar",
      summary:
        "Conte os tabuleiros germinados logo que as plântulas tenham tamanho para isso, para o stock ser de confiança.",
      whyItMatters:
        "Os tabuleiros semeados a peso, ao pacote ou sem contar não têm número de plantas até alguém as contar. A contagem atualiza as plantas vivas, a germinação e o custo por planta do lote.",
      step1:
        'Indique quantas plantas há no tabuleiro e prima "Guardar contagem", ou prima "Abrir tabuleiro" para o verificar ou repicar plântulas.',
      step2:
        'Se repicar parte de um tabuleiro em Registar trabalho, conte o que muda e escolha "Deixar por contar" se ainda for cedo para contar as que ficam.',
      step3:
        'Se nenhuma semente germinou, prima "Abrir tabuleiro" e marque as plantas como perdidas para o tabuleiro ficar bem fechado.',
    },
    BatchProvenanceGap: {
      title: "Indicar de onde veio cada lote",
      summary:
        "Associe cada lote ao fornecedor, à fatura de fornecedor ou à sua própria semente, para a rastreabilidade não se quebrar.",
      whyItMatters:
        "As inspeções da APHA e as regras de país de origem do UK Plant Passport exigem saber de onde veio o material de partida e quando entrou no viveiro.",
      step1:
        "Se for semente ou planta em alvéolo de um fornecedor, associe o lote ao pacote no armazém de sementes ou à linha da fatura guardada.",
      step2:
        "Se o lote veio de semente própria ou de sobras sem fatura, registe isso com o país de origem (normalmente GB).",
      step3:
        "Depois de associar, verifique se o país de origem da parte D está preenchido, para os próximos passaportes calcularem bem o tempo de permanência.",
    },
    BatchCostMissing: {
      title: "Adicionar custos de lotes em falta",
      summary:
        "Registe quanto custaram as sementes ou as plantas compradas, para os custos e as margens estarem certos.",
      whyItMatters:
        "O Hortiplanner calcula o custo por planta e o lucro do lote a partir do gasto em sementes ou plantas, mais vasos, substrato e etiquetas. Os lotes sem custo deixam os números incompletos.",
      step1:
        "Escreva o gasto total (com IVA, se foi cobrado) das sementes ou plantas compradas que deram início a este lote.",
      step2:
        "Se eram do seu próprio stock sem custo, ou se a fatura se perdeu, marque o custo como nulo ou desconhecido para o lote sair desta lista.",
      step3:
        "Se a fatura já está em Compras, associe o lote diretamente em vez de escrever o custo outra vez.",
    },
    PlantBotanicalMissing: {
      title: "Adicionar nomes botânicos para os UK Plant Passports",
      summary:
        "Registe o género e a espécie de cada cultura ativa, para os passaportes terem uma parte A válida.",
      whyItMatters:
        'Todos os UK Plant Passports têm de indicar o nome botânico na parte A (género e espécie, ou género seguido de "sp." se a espécie for mista ou desconhecida). Com os nomes botânicos, o Hortiplanner também reconhece sozinho as hospedeiras de Xylella e as sementes regulamentadas.',
      step1:
        'Prima "Preencher nomes botânicos" para procurar nomes botânicos a partir do texto dos pacotes de sementes e das listas de plantas.',
      step2:
        'Se faltar uma correspondência ou for duvidosa, prima "Procurar nas listas de plantas" nessa linha e pesquise pelo nome comum ou botânico.',
      step3:
        "Verifique se a grafia usa género e espécie, como Solanum lycopersicum ou Lavandula angustifolia.",
      link1:
        "GOV.UK: Emitir passaportes fitossanitários para comercializar plantas na Grã-Bretanha (em inglês)",
      link2:
        "GOV.UK: Lista de plantas que precisam de um UK Plant Passport (em inglês)",
    },
    PlantXylellaUnchecked: {
      title:
        "Verificar se as plantas podem ser portadoras de Xylella fastidiosa",
      summary:
        "Confirme se cada planta ativa é uma hospedeira regulamentada, para o Hortiplanner aplicar as regras de origem corretas do UK Plant Passport.",
      whyItMatters:
        "A Xylella fastidiosa é uma doença bacteriana grave das plantas que não existe no Reino Unido. Entope os canais que levam a água nos caules e nas folhas, provocando queimaduras foliares, murchidão e morte dos ramos em centenas de plantas, ervas aromáticas e árvores. Propaga-se entre plantas através de insetos que se alimentam de seiva, como a cigarrinha-da-espuma (Philaenus spumarius). Segundo as regras do GB Plant Passport, as plantas hospedeiras de alto risco ({genera}) têm de ser cultivadas na Grã-Bretanha durante um ano completo antes de GB poder constar como país de origem.",
      step1:
        'O Hortiplanner compara sozinho os nomes botânicos claros com a lista GB de hospedeiras de alto risco. Toque em "Verificar hospedeiras de Xylella" se houver plantas antigas por verificar que já têm nome botânico.',
      step2:
        "Só é preciso verificar à mão quando falta o nome botânico ou este é ambíguo (por exemplo, Salvia sp. ou Prunus sp.).",
      step3:
        'Se uma planta pertence a um género ou espécie de alto risco, confirme "Sim, hospedeira de Xylella" para o Hortiplanner exigir o ano de crescimento em GB nos passaportes emitidos. Caso contrário, toque em "Não, não é hospedeira" ou use a barra para todas as que não são de alto risco.',
      urgentNote:
        "Se vir queimaduras, bordos castanhos, murchidão ou rebentos mortos sem explicação numa espécie hospedeira, isole logo o lote, não o mude de sítio, não o venda nem o pulverize, e comunique à APHA pelo 0300 1000 313 ou no Defra Plant Health Portal.",
      photo1Alt:
        "Folhas de loendro (Nerium oleander) com queimaduras castanhas que avançam das pontas e dos bordos, causadas por Xylella fastidiosa.",
      photo1Caption:
        "Queimadura foliar em Nerium oleander: os canais de água entupidos deixam os bordos das folhas sem água, formando faixas castanhas bem definidas.",
      photo1Credit: "Fotografia: Pompilid (CC BY-SA 3.0)",
      photo2Alt:
        "Oliveiras com folhagem seca e murcha e ramos despidos, a morrer devido a Xylella fastidiosa.",
      photo2Caption:
        "Ramos mortos e folhagem seca em oliveiras (Olea europaea), uma das espécies hospedeiras de alto risco em GB.",
      photo2Credit: "Fotografia: Sjor (CC BY-SA 4.0)",
      photo3Alt:
        "Grande plano de uma cigarrinha-da-espuma (Philaenus spumarius), um inseto sugador comum que espalha Xylella fastidiosa.",
      photo3Caption:
        "Cigarrinha-da-espuma (Philaenus spumarius), comum no Reino Unido, que se alimenta de seiva vegetal e pode propagar Xylella entre plantas hospedeiras.",
      photo3Credit: "Fotografia: Charles J. Sharp (CC BY-SA 4.0)",
      link1:
        "GOV.UK: Emitir passaportes fitossanitários para comercializar plantas na Grã-Bretanha (em inglês)",
      link2:
        "GOV.UK: Plantas regulamentadas que precisam de um UK Plant Passport (em inglês)",
      link3: "Defra Plant Health Portal: Xylella fastidiosa",
      link4:
        "Defra Plant Health Portal: Comunicar uma suspeita de praga ou doença (em inglês)",
      link5: "Wikipédia: Xylella fastidiosa",
    },
  },
  resolveQueue: {
    bulkConfirmedEmptyInMissingDetails:
      "Confirmados como vazios em conjunto em Dados em falta",
    markedSinglePacketLotsAsEmpty: {
      one: "{count} pacote único marcado como vazio e terminado.",
      other: "{count} pacotes únicos marcados como vazios e terminados.",
    },
    seedPacket: "Pacote de sementes",
    seedLot: "Partida de sementes",
    seedlings: "Plântulas",
    tray: "{plantName}, tabuleiro {containerLabel}",
    batch: "Lote",
    batch2: "{plantName}, lote {traceabilityCode}",
    plant: "Planta",
    unmeasuredSowings: {
      one: "Sementeira não medida: {part}.",
      other: "Sementeiras não medidas: {parts}.",
    },
    updatedToLeft: "{label} atualizado, restam {parsedAmount}.",
    discardedFromMissingDetails: "Deitado fora em Dados em falta",
    isMarkedAsDiscarded: "{item} está marcado como deitado fora.",
    isNowMatchedToAPlant: "{item} já está associado a uma planta.",
    messageCopied: "Mensagem copiada.",
    recordedThatYouAskedTheSupplier:
      "Ficou registado que pediu ao fornecedor o passaporte de {item}. Fica em aberto até chegar.",
    recordedPhytosanitaryCertificateFor:
      "Certificado fitossanitário {ppCertNumber} registado para {item}.",
    recordedTheReceivedPlantPassportFor:
      "Passaporte fitossanitário recebido registado para {item}.",
    countedPlantsIn: {
      one: "{count} planta contada em {label}",
      other: "{count} plantas contadas em {label}",
    },
    savedPlantsInTrayOnThis: {
      one: "{count} planta guardada no tabuleiro {label} neste dispositivo.",
      other:
        "{count} plantas guardadas no tabuleiro {label} neste dispositivo.",
    },
    savedPlantsInTray: {
      one: "{count} planta guardada no tabuleiro {label}.",
      other: "{count} plantas guardadas no tabuleiro {label}.",
    },
    someoneElseHasAlreadyAnsweredFor:
      "Outra pessoa já respondeu pelo lote {traceabilityCode}, por isso já não está nesta lista.",
    theCostForBatchCouldntBe:
      "Não foi possível guardar o custo do lote {traceabilityCode}. Tente de novo daqui a um minuto.",
    batchIsSavedAsCostingNothing:
      "Ficou guardado que o lote {traceabilityCode} não custou nada.",
    theCostOfBatchIsSaved: "O custo do lote {traceabilityCode} está guardado.",
    youveSaidNobodyKnowsWhatBatch:
      "Indicou que ninguém sabe quanto custou o lote {traceabilityCode}.",
    filledInBotanicalNamesForAll: {
      one: "Nome botânico preenchido para 1 planta.",
      other: "Nomes botânicos preenchidos para todas as {count} plantas.",
    },
    updatedPlants: {
      one: "{count} planta atualizada.",
      other: "{count} plantas atualizadas.",
    },
    stillNeedASpeciesCheck: {
      one: "Falta verificar a espécie de {count}.",
      other: "Falta verificar a espécie de {count}.",
    },
    botanicalNameSavedAs: "Nome botânico de {item} guardado como {raw}.",
    matchedTo: "{item} associado a {scientificName}.",
    markedAsAXylellaHost: "{item} marcado como hospedeira de Xylella.",
    markedAsNotAXylellaHost: "{item} marcado como não hospedeira de Xylella.",
    confirmedNonHighRiskPlantsAs: {
      one: "Confirmado que 1 planta sem alto risco não é hospedeira de Xylella.",
      other:
        "Confirmado que {count} plantas sem alto risco não são hospedeiras de Xylella.",
    },
    markedWhether1PlantIsA:
      "Ficou indicado automaticamente se 1 planta é hospedeira de Xylella.",
    markedWhetherAllPlantsAreXylella:
      "Ficou indicado automaticamente se as {updated} plantas são hospedeiras de Xylella.",
    markedWhetherPlantsAreXylellaHosts: {
      one: "Ficou indicado automaticamente se {count} planta é hospedeira de Xylella.",
      other:
        "Ficou indicado automaticamente se {count} plantas são hospedeiras de Xylella.",
    },
    missingDetails: "Dados em falta",
    all: "Tudo ({totalCount})",
    singlePacketSowingsNeedTheirEmpty:
      "Em {count} sementeiras de um só pacote falta confirmar que o pacote está vazio.",
    growingPlantsNeedAFullBotanical: {
      one: "{count} planta em cultivo precisa de um nome botânico completo para os UK Plant Passports.",
      other:
        "{count} plantas em cultivo precisam de um nome botânico completo para os UK Plant Passports.",
    },
    plantsHaveClearBotanicalNamesSo: {
      one: "{count} planta tem um nome botânico claro, por isso podemos indicar automaticamente se é hospedeira de Xylella.",
      other:
        "{count} plantas têm nomes botânicos claros, por isso podemos indicar automaticamente se são hospedeiras de Xylella.",
    },
    unmarkedPlantsAreNotOnThe:
      "{count} plantas por marcar não estão na lista GB de hospedeiras de Xylella de alto risco.",
    excludesHighRiskXylellaHosts:
      "Não inclui as hospedeiras de Xylella de alto risco: {GB_HIGH_RISK_XYLELLA_SUMMARY}.",
    startedWithAlreadyMeasured:
      "No início {initialAmount} · {usedAmount} já medidos.",
    startedWith: "No início {initialAmount}.",
    lot: "Lote {sourceReference}",
    sowBy: "Semear até {sowBy}",
    askedSupplierOn:
      "Pedido ao fornecedor a {supplierPassportAskedOn}: {supplierPassportAskedNote}.",
    askedSupplierOn2: "Pedido ao fornecedor a {supplierPassportAskedOn}.",
    sinceSownBatch:
      "{stage} desde {stageSince} · Semeado: {sownSummary} · {locationName} · Lote {traceabilityCode}",
    sinceSown:
      "{stage} desde {stageSince} · Semeado: {sownSummary} · {locationName}",
    sinceSownBatch2:
      "{stage} desde {stageSince} · Semeado: {sownSummary} · Lote {traceabilityCode}",
    sinceSown2: "{stage} desde {stageSince} · Semeado: {sownSummary}",
    sinceBatch:
      "{stage} desde {stageSince} · {locationName} · Lote {traceabilityCode}",
    since: "{stage} desde {stageSince} · {locationName}",
    sinceBatch2: "{stage} desde {stageSince} · Lote {traceabilityCode}",
    since2: "{stage} desde {stageSince}",
    sownBatch:
      "{stage} · Semeado: {sownSummary} · {locationName} · Lote {traceabilityCode}",
    sown: "{stage} · Semeado: {sownSummary} · {locationName}",
    sownBatch2: "{stage} · Semeado: {sownSummary} · Lote {traceabilityCode}",
    sown2: "{stage} · Semeado: {sownSummary}",
    batch3: "{stage} · {locationName} · Lote {traceabilityCode}",
    batch4: "{stage} · Lote {traceabilityCode}",
    supplier: "{startedAt} Fornecedor: {supplierName}.",
    currentlyOnlyOneWordGrowingIn: {
      one: 'Atualmente "{botanicalName}" (só uma palavra). Cresce no tabuleiro {trays}.',
      other:
        'Atualmente "{botanicalName}" (só uma palavra). Cresce nos tabuleiros {trays}.',
    },
    currentlyOnlyOneWord: 'Atualmente "{botanicalName}" (só uma palavra).',
    growingInTrays: {
      one: "{botanicalName} · Cresce no tabuleiro {trays}",
      other: "{botanicalName} · Cresce nos tabuleiros {trays}",
    },
    inYourPlantList: "{botanicalName} · Na sua lista de plantas",
    confirmedEmptyInMissingDetails: "Confirmado como vazio em Dados em falta",
    discardPacket: "Deitar fora o pacote",
    saveBalance: "Guardar quantidade",
    savePlant: "Guardar planta",
    openBatch: "Abrir lote",
    copyMessage: "Copiar mensagem",
    dateYouAsked: "Data do pedido",
    noteOptional: "Nota (opcional)",
    supplier2: "Fornecedor",
    dateReceived: "Data de receção",
    copyFromLabel: "Copiar da etiqueta",
    supplierRecordSaysCheckTheLabel:
      "Os dados guardados do fornecedor indicam {ppHintPartB} (verifique a etiqueta).",
    lotNumber: "Número de lote",
    eGGbOrNl: "p. ex. GB ou NL",
    batchRecordSaysCheckTheLabel:
      "Os dados guardados do lote indicam {ppHintPartD} (verifique a etiqueta).",
    saveDateAsked: "Guardar a data",
    savePassport: "Guardar passaporte",
    saveCount: "Guardar contagem",
    openTray: "Abrir tabuleiro",
    whatTheCostWithVat: "Custo com IVA (£): {source}",
    saveCost: "Guardar custo",
    itCostNothing: "Não custou nada",
    iDontKnow: "Não sei",
    use: 'Usar "{suggestedBotanicalName}"',
    noNotAHost: "Não, não é hospedeira",
  },
  resolveFilterGuide: {
    hideGuide: "Ocultar o guia",
    showFullGuide: "Ver o guia completo",
    whatToDoHere: "O que fazer aqui",
    imageDetails: "Dados da imagem",
  },
  issuePassport: {
    soldFrom: "Venda de {labelCode}: {what}",
    recordedAsSoldTo: "{what}: venda a {issuedTo} registada.",
    goingTo: "Destinatário",
    alsoTakeThesePlantsOffThe: {
      one: "Retirar também esta 1 planta do tabuleiro como vendida",
      other: "Retirar também estas {count} plantas do tabuleiro como vendidas",
    },
    issuePassport: "Emitir passaporte",
    thePassportHasBeenIssued: "O passaporte foi emitido.",
    printItToGoWithThe: "Imprima-o para seguir com as plantas. {saleNote}",
    printItToGoWithThe2: "Imprima-o para seguir com as plantas.",
    passportIssued: "Passaporte emitido a {issuedOn}",
    plantsTo: {
      one: "1 planta para {issuedTo}, {issuedOn}",
      other: "{count} plantas para {issuedTo}, {issuedOn}",
    },
    plants: {
      one: "1 planta, {issuedOn}",
      other: "{count} plantas, {issuedOn}",
    },
    fromIssuedBy: "De {labelCode}, emitido por {issuedBy}",
    from: "De {labelCode}",
    notUsed: "Não usado",
    markedNotUsedOn: "Marcado como não usado a {voidedOn}: {voidReason}",
    printPassport: "Imprimir passaporte",
    markNotUsed: "Marcar como não usado",
    date: "Data",
  },
  inspectionReadiness: {
    refresh: "Atualizar",
    eGSam: "p. ex. Sam",
    quickPick: "Escolha rápida:",
    hi: "Olá {recipientName},",
    hello: "Olá,",
    note: "Nota: {note}",
    sending: "A enviar…",
    hideDetails: "Ocultar detalhes",
    items: {
      one: "1 artigo",
      other: "{count} artigos",
    },
  },
} as const;
