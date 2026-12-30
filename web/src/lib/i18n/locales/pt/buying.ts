export const buying = {
  purchases: {
    runningTotal: {
      one: "Total acumulado com IVA: {total} em {count} artigo.",
      other: "Total acumulado com IVA: {total} em {count} artigos.",
    },
    supplierAndDetails: "Fornecedor e dados",
    itemsAndCosts: "Artigos e custos",
    checkAndSave: "Verificar e guardar",
    invoiceAndDetails: "Fatura e dados",
    uploadedInvoice: "Fatura carregada",
    savedInvoice: "Fatura guardada",
    pleaseAddAtLeastOneItem:
      "Adicione pelo menos um artigo antes de continuar.",
    pleaseEnterADescriptionForEach: "Introduza uma descrição para cada artigo.",
    pleaseEnterAWholeNumberGreater:
      "Introduza uma quantidade inteira maior do que zero ou deixe em branco.",
    pleaseEnterACostBeforeVat:
      "Introduza o custo sem IVA de cada artigo, com duas casas decimais no máximo.",
    pleaseEnterVatWithUpTo:
      "Introduza o IVA de cada artigo, com duas casas decimais no máximo.",
    pleaseChooseASupplierBeforeContinuing:
      "Escolha um fornecedor antes de continuar.",
    changeSupplierInvoice: "Alterar fatura de fornecedor",
    addASupplierInvoice: "Adicionar uma fatura de fornecedor",
    addedAsASupplierAndSelected:
      "{name} foi adicionado como fornecedor e escolhido para esta fatura.",
    someLinesOnThisSupplierInvoice:
      "Já foram começados lotes a partir de algumas linhas desta fatura de fornecedor. Verifique bem essas linhas antes de guardar.",
    supplierInvoicesCouldntBeLoadedJust:
      "Não foi possível carregar as faturas de fornecedor. Tente novamente daqui a pouco.",
    suppliersCouldntBeLoadedJustNow:
      "Não foi possível carregar os fornecedores. Tente novamente daqui a pouco.",
    plantsCouldntBeLoadedJustNow:
      "Não foi possível carregar as plantas. Tente novamente daqui a pouco.",
    theChangesWereSavedButThe:
      "As alterações foram guardadas, mas não foi possível anexar a nova fatura como recibo. Pode adicioná-la no separador Fatura.",
    changesToThisSupplierInvoiceFrom:
      "As alterações a esta fatura de {savedSupplier} foram guardadas.",
    changesToThisSupplierInvoiceHave:
      "As alterações a esta fatura de fornecedor foram guardadas.",
    theSupplierInvoiceWasSavedBut:
      "A fatura de fornecedor foi guardada, mas não foi possível anexar o ficheiro como recibo. Pode adicioná-lo abaixo.",
    thisSupplierInvoiceFromHasBeen:
      "Esta fatura de {savedSupplier} foi guardada.",
    thisSupplierInvoiceHasBeenSaved: "Esta fatura de fornecedor foi guardada.",
    pleaseCheckTheSupplierDateAnd:
      "Verifique o fornecedor, a data e os valores.",
    thatPaymentChangeCouldntBeSaved:
      "Não foi possível guardar essa alteração de pagamento. Tente novamente.",
    thatFileIsBiggerThan10:
      "Esse ficheiro tem mais de 10 MB. Escolha um mais pequeno.",
    pleaseChooseAPhotoJpegPng:
      "Escolha uma fotografia (JPEG, PNG ou WebP) ou um PDF.",
    thisSupplierInvoiceChangedBeforeThe:
      "Esta fatura de fornecedor mudou antes de o recibo ser guardado. Atualize e tente novamente.",
    thatReceiptCouldntBeSavedJust:
      "Não foi possível guardar esse recibo. Tente novamente.",
    removeThisInvoiceOrReceiptFrom:
      "Remover esta fatura ou recibo da fatura de fornecedor?",
    thatReceiptCouldntBeRemovedJust:
      "Não foi possível remover esse recibo neste momento.",
    thatInvoiceCouldntBeVoidedJust:
      "Não foi possível anular essa fatura. Tente novamente.",
    newestFirst: "Mais recentes primeiro",
    oldestFirst: "Mais antigas primeiro",
    supplierAToZ: "Fornecedor de A a Z",
    supplierZToA: "Fornecedor de Z a A",
    highestTotalFirst: "Total mais alto primeiro",
    lowestTotalFirst: "Total mais baixo primeiro",
    backToSupplierInvoice: "Voltar à fatura de fornecedor",
    backToSupplierInvoices: "Voltar a Faturas de fornecedor",
    changeThisSupplierInvoice: "Alterar esta fatura de fornecedor",
    supplierInvoiceSteps: "Passos da fatura de fornecedor",
    yourUnfinishedSupplierInvoiceWasBrought:
      "A sua fatura de fornecedor por acabar foi recuperada.",
    startAgain: "Começar de novo",
    goToTheNextItemTo: {
      one: "Ir para o artigo a verificar",
      other: "Ir para o próximo artigo a verificar",
    },
    addAsASupplier: "Adicionar {unmatchedSupplierName} como fornecedor",
    whatWasFilledIn: "O que foi preenchido",
    tryReadingWithAiInstead: "Tentar antes a leitura com IA",
    restoreOriginalSupplierInvoice: "Repor a fatura de fornecedor original",
    clearTheForm: "Limpar o formulário",
    whetherItsBeenPaidAndAny:
      "O estado do pagamento e os recibos ficam com esta fatura de fornecedor quando guardar as alterações.",
    fillInFromAnInvoice: "Preencher a partir de uma fatura",
    readAnInvoiceOrEnterDetails: "Ler uma fatura ou introduzir os dados à mão",
    readingAnInvoice: "a leitura de uma fatura",
    readASavedReceiptOrUpload:
      "Leia um recibo guardado ou carregue um novo PDF, digitalização ou fotografia para atualizar estes artigos e depois verificá-los.",
    thisWorksWithADigitalPdf:
      "Funciona com um PDF digital, uma digitalização ou uma fotografia da fatura. Nós preenchemos os dados para verificar e o ficheiro fica anexado como recibo.",
    readSavedReceipt: {
      one: "Ler a fatura guardada",
      other: "Ler o recibo guardado {idx}",
    },
    readReceiptWithAi: {
      one: "Ler a fatura guardada com IA",
      other: "Ler o recibo {idx} com IA",
    },
    uploadAndReadAnotherInvoice: "Carregar e ler outra fatura",
    readAnInvoiceWithAi: "Ler uma fatura com IA",
    willBeSavedAsTheReceipt: "{name} será guardado como recibo.",
    fillInFromAnInvoiceReads:
      '"Preencher a partir de uma fatura" lê o ficheiro neste servidor, sem o enviar para fora do viveiro. A leitura com IA é opcional: envia só esta fatura para o serviço de IA escolhido nas Definições (sem recolha de dados e com o Mistral para páginas digitalizadas) e nada é guardado até verificar o resultado.',
    supplier: "Fornecedor",
    choose: "Escolher…",
    addANewSupplier: "Adicionar um novo fornecedor…",
    addANewSupplier2: "Adicionar um novo fornecedor",
    date: "Data",
    invoiceReference: "Número da fatura",
    batchesHaveAlreadyBeenStartedFrom: {
      one: "Já foi começado um lote a partir desta fatura de fornecedor, por isso não é possível alterar o fornecedor nem a data.",
      other:
        "Já foram começados lotes a partir desta fatura de fornecedor, por isso não é possível alterar o fornecedor nem a data.",
    },
    enterEachItemWithItsCost:
      "Introduza cada artigo com o custo sem IVA e escolha se são sementes, plantas ou materiais, para que só o material vegetal dê origem a lotes.",
    itemOf: "Artigo {index} de {count}",
    thisItemIsRight: "Este artigo está certo",
    item: "Artigo",
    whatItIs: "O que é",
    lineCategories: "tipos de linha",
    notForTheNursery: "Não é para o viveiro",
    theNotForTheNurseryTick: 'a caixa "Não é para o viveiro"',
    aBatchWasStartedFromThis:
      "Foi começado um lote a partir deste artigo, por isso continua nas existências do viveiro.",
    suggestedAsSeedSeedsPkt:
      "Parecem sementes · {seedsPerPacket} sementes/pacote",
    suggestedAsSeed: "Parecem sementes",
    sowBy: "Semear até {sowBy}",
    lot: "· Lote {sourceReference}.",
    seedStoreName: "Nome no armazém de sementes",
    cleanNameForSeedStore: "Nome claro para o Armazém de sementes",
    matchToPlantOptional: "Associar a uma planta (opcional)",
    matchLaterInSeedStore: "Associar mais tarde no Armazém de sementes",
    suggestedMatches: "Correspondências sugeridas",
    allNurseryPlants: "Todas as plantas do viveiro",
    createNewPlant: "Criar nova planta",
    savedToSeedStoreCode:
      "Guardado no Armazém de sementes · Código {supplierCode}",
    savedToSeedStore: "Guardado no Armazém de sementes",
    origin: "· Origem {originCountry}.",
    quantity: "Quantidade",
    costBeforeVatColumn: "Custo sem IVA (£)",
    costOfAllOfTheseBefore: "Custo de todos, sem IVA (£)",
    thatsEachBeforeVat: "Dá {net} cada, sem IVA.",
    vatRate: "Taxa de IVA",
    vat: "IVA (£)",
    removeThisItem: "Remover este artigo",
    batchesWereStartedFromThisItem: {
      one: "Foi começado um lote a partir deste artigo, por isso continua como sementes ou plantas e não pode ser removido.",
      other:
        "Foram começados {count} lotes a partir deste artigo, por isso continua como sementes ou plantas e não pode ser removido.",
    },
    theVatRatesCouldntBeFetched:
      "Não foi possível obter as taxas de IVA, por isso escreva o IVA de cada artigo.",
    addAnotherItem: "Adicionar outro artigo",
    markAllPlantsAsSeed: "Marcar todas as plantas como sementes",
    checkTheSupplierItemsAndVat:
      "Compare o fornecedor, os artigos e o detalhe do IVA com a fatura antes de a guardar.",
    notChosen: "Por escolher",
    items: "Artigos",
    untitledItem: "Artigo sem nome",
    altogetherWhichIsEach:
      "{qty} {description}, {netVal} no total, ou seja, {netVal2} cada",
    notForTheNurserySoIt:
      "Não é para o viveiro, por isso não entra nas existências.",
    seedStore: "Armazém de sementes: {seedStockDescription}",
    vat2: "{netVal} + {vatVal} de IVA",
    costBeforeVat: "Custo sem IVA: {net}",
    vat3: "IVA: {totalVat}",
    vatAt: "IVA a {rate}%: {vat}",
    totalWithVat: "Total com IVA: {total}",
    theVatOnEachItemIs:
      "O IVA de cada artigo é calculado pela sua taxa, para que a soma dê o IVA do total, como na maioria das faturas. Se algum valor não coincidir com a fatura, volte ao passo dos artigos e escreva o correto.",
    saveChanges: "Guardar alterações",
    saveSupplierInvoice: "Guardar fatura de fornecedor",
    skipToTotals: "Ir para os totais",
    openPdf: "Abrir PDF",
    previewOfInvoice: "Pré-visualização da fatura",
    supplierInvoices: "Faturas de fornecedor",
    loadingSupplierInvoices: "A carregar faturas de fornecedor…",
    weOweSuppliers: "Devemos {owed} a fornecedores.",
    nothingIsOwedToSuppliers: "Não devemos nada a fornecedores.",
    addASupplierInvoiceToTrack:
      "Adicione uma fatura de fornecedor para acompanhar custos e começar lotes.",
    supplierInvoicesRecorded: {
      one: "{count} fatura de fornecedor registada.",
      other: "{count} faturas de fornecedor registadas.",
    },
    filterSupplierInvoices: "Filtrar faturas de fornecedor",
    supplierRefOrItem: "Fornecedor, número ou artigo",
    sortSupplierInvoices: "Ordenar faturas de fornecedor",
    notPaid: "Por pagar ({unpaidCount})",
    notPaid2: "Por pagar",
    hasSeed: "Com sementes ({seedPurchaseCount})",
    hasSeed2: "Com sementes",
    voided: "Anuladas ({count})",
    noVoidedInvoicesMatchTheseFilters:
      "Nenhuma fatura anulada corresponde a estes filtros.",
    noSupplierInvoicesHaveBeenRecorded:
      "Ainda não foi registada nenhuma fatura de fornecedor.",
    noSupplierInvoicesMatchTheseFilters:
      "Nenhuma fatura de fornecedor corresponde a estes filtros.",
    voided2: "Anulada",
    paid: "Paga {paidOn}",
    total: "Total",
    paid2: "Paga",
    open: "Abrir",
    andMore: "E mais {count}…",
    netVat: "Líquido {netTotal} + IVA {vatTotal}",
    supplierInvoices2: "faturas de fornecedor",
    items2: {
      one: "1 artigo",
      other: "{count} artigos",
    },
    plantLines: {
      one: "1 linha de plantas",
      other: "{count} linhas de plantas",
    },
    sundries: {
      one: "1 material",
      other: "{count} materiais",
    },
    notForTheNursery2: " · {personal} que não são para o viveiro",
    itemWords: {
      seed: "sementes",
      plants: "plantas",
      sundries: "materiais",
      seedLines: {
        one: "{count} de sementes",
        other: "{count} de sementes",
      },
    },
  },
  invoices: {
    missingDetails: {
      name: "nome",
      address: "morada",
      vatNumber: "número de IVA",
      one: "Falta preencher nos dados do viveiro: {details}. Tem de constar na fatura e uma fatura emitida não pode ser alterada, por isso adicione-o primeiro.",
      several:
        "Faltam preencher nos dados do viveiro: {details}. Têm de constar na fatura e uma fatura emitida não pode ser alterada, por isso adicione-os primeiro.",
    },
    nurseryDetails: "Dados do viveiro",
    vatRates: "Taxas de IVA",
    couldntBeLoadedJustNowSo:
      "Não foi possível carregar: {list}. Só poderá escrever novas faturas depois de tentar novamente.",
    thePlantList: "a lista de plantas",
    couldntBeLoadedJustNowYou:
      "Não foi possível carregar: {list}. Pode escrever as linhas à mão ou tentar novamente.",
    newTradeInvoice: "Nova fatura de venda",
    all: "Todas",
    notPaid: "Por pagar",
    paid: "Paga",
    credited: "Creditada",
    date: "Data",
    customer: "Cliente",
    total: "Total",
    standing: "Válida",
    invoicesCouldntBeLoadedJustNow:
      "Não foi possível carregar as faturas. Tente novamente daqui a pouco.",
    theVatSettingsCouldntBeReloaded:
      "Não foi possível recarregar as definições de IVA. Tente novamente antes de emitir esta fatura.",
    theVatRatesChangedWhileYou:
      "As taxas de IVA mudaram enquanto escrevia esta fatura. Verifique o IVA de cada linha e emita-a novamente.",
    theNurseryIsNoLongerRegistered:
      "O viveiro já não está registado para efeitos de IVA, por isso o IVA foi retirado de cada linha. Verifique a fatura e emita-a novamente.",
    issueThisInvoiceFor: "Emitir esta fatura de {total} a {customer}?",
    comeOffTray: {
      one: "{count} planta será descontada do tabuleiro {tray}.",
      other: "{count} plantas serão descontadas do tabuleiro {tray}.",
    },
    comeOffTrays: "{count} plantas serão descontadas dos tabuleiros {trays}.",
    noTrayCountChanges: "Nenhuma planta será descontada dos seus tabuleiros.",
    cantBeChangedOnceIssued:
      "Depois de emitida não pode ser alterada, só anulada com uma nota de crédito.",
    passportCantBeMadeYet:
      "Ainda não pode fazer o passaporte fitossanitário destas plantas, porque faltam dados.",
    seeMissingPassportDetails: "Ver os dados em falta no passaporte",
    goBack: "Voltar",
    thesePlantsAreOnAPlant:
      "Estas plantas estão em retenção fitossanitária. Mantenha-as isoladas e contacte a APHA antes de mover, vender ou tratar.",
    displaySeedSavingAndPersonalUse:
      "Os lotes para exposição, para semente ou de uso pessoal não podem ser adicionados a uma fatura de venda.",
    addTheNurserysNameAddressAnd:
      "Adicione o nome, a morada e o número de IVA do viveiro em Definições, Dados do viveiro antes de emitir uma fatura com IVA.",
    oneOfTheTraysDoesntHave:
      "Um dos tabuleiros não tem tantas plantas. Verifique quantas tira de cada tabuleiro.",
    pleaseCheckEveryLineHasA:
      "Verifique se todas as linhas têm descrição, quantidade e preço.",
    thisInvoiceMayAlreadyHaveBeen:
      "Esta fatura pode já ter sido emitida. Cancele e procure-a na lista de faturas antes de a escrever outra vez.",
    invoiceWasAlreadyIssuedTheFirst:
      "A fatura {number} já tinha sido emitida à primeira, antes das suas últimas alterações, que por isso não constam nela. Abra-a e verifique-a. Se estiver errada, anule-a e escreva uma nova.",
    invoiceCouldntBeMarkedPaidJust:
      "Não foi possível marcar a fatura {number} como paga. Tente novamente.",
    invoiceCouldntBeMarkedUnpaidJust:
      "Não foi possível marcar a fatura {number} como por pagar. Tente novamente.",
    cancelInvoiceWithACreditNote:
      "Anular a fatura {number} com uma nota de crédito? As plantas retiradas voltam aos seus tabuleiros.",
    thatInvoiceAlreadyHasACredit: "Essa fatura já tem uma nota de crédito.",
    thePlantsWouldGoBackTo:
      "As plantas voltariam para um tabuleiro que está num armazém ou numa caixa de sementes. Mova primeiro o tabuleiro para uma estufa, bancada ou canteiro.",
    itsPlantsWouldGoBackTo:
      "As plantas voltariam para um tabuleiro que está diretamente numa propriedade, onde não podem ficar tabuleiros. Mova-o primeiro para uma estufa, bancada ou canteiro.",
    thePlantsCouldntGoBackIn:
      "As plantas não puderam voltar aos tabuleiros, por isso não foi criada nenhuma nota de crédito.",
    chooseACustomerBeforeIssuingThis:
      "Escolha um cliente antes de emitir esta fatura.",
    openThePdf: "Abrir o PDF",
    markAsNotPaid: "Marcar como por pagar",
    markPaid: "Marcar como paga",
    moreOptionsForInvoice: "Mais opções para a fatura {number}",
    cancelInvoice: "Anular a fatura {number}",
    cancelTheInvoice: "Anular a fatura",
    yesCancelInvoice: "Sim, anular a fatura {number}",
    keepThisInvoice: "Manter esta fatura",
    tradeInvoices: "Faturas de venda",
    invoiceHasBeenIssued: "A fatura {number} foi emitida.",
    openTheCreditNote: "Abrir a nota de crédito",
    thesePlantsNeedAPlantPassport:
      "Estas plantas precisam de um passaporte fitossanitário antes de saírem.",
    makeThePassportNow: "Fazer o passaporte agora",
    invoiceDetailsCouldntBeLoadedJust:
      "Não foi possível carregar os dados da fatura. Tente novamente daqui a pouco.",
    whatYouveWrittenIsKeptFor:
      "O que escreveu fica guardado e, ao guardar os Dados do viveiro, regressa diretamente aqui.",
    goToNurseryDetails: "Ir para Dados do viveiro",
    openNurseryDetails: "Abrir Dados do viveiro",
    youNeedACustomerBeforeYou:
      "Para escrever uma fatura precisa de um cliente e ainda não há nenhum. Adicione um e volte a Faturas de venda para a escrever.",
    addACustomer: "Adicionar um cliente",
    chooseACustomer: "Escolher um cliente…",
    doesntHaveAnAddressSavedYet:
      "{name} ainda não tem morada guardada. As faturas completas com IVA precisam da morada do cliente.",
    openCustomersToAddAnAddress: "Abrir Clientes para adicionar uma morada",
    line: "Linha {index}",
    fromThePlantListOptional: "Da lista de plantas (opcional)",
    somethingElse: "Outra coisa",
    whichTrayAreTheseFrom: "De que tabuleiro são?",
    dontChangeAnyTraysCount: "Não alterar a contagem de nenhum tabuleiro",
    inTheTray: "{quantity} no tabuleiro · {locationName}",
    inTheTray2: "{quantity} no tabuleiro",
    chooseATray: "Escolha um tabuleiro",
    plantsComeOffThisTray:
      "Ao emitir a fatura, as plantas são descontadas do tabuleiro que escolher.",
    description: "Descrição",
    quantity: "Quantidade",
    priceEach: "Preço por unidade (£)",
    vat: "IVA",
    removeThisLine: "Remover esta linha",
    addAnotherLine: "Adicionar outra linha",
    plantsSuppliedOnIfDifferentFrom:
      "Plantas entregues em (se diferente da data da fatura)",
    sameAsInvoiceDate: "Igual à data da fatura",
    setADifferentSupplyDateOptional: "Indicar outra data de entrega (opcional)",
    onlyNeededIfThePlantsWere:
      "Só é preciso se as plantas foram entregues numa data diferente da fatura de hoje.",
    notesOnTheInvoiceOptional: "Notas na fatura (opcional)",
    goodsAtNoVat: "Artigos a {rate}%: {net}, sem IVA",
    goodsAtVat: "Artigos a {rate}%: {net}, IVA {vat}",
    net: "Líquido {net}",
    totalVat: "IVA total {vat}",
    noVatIsChargedBecauseThe:
      "Não é cobrado IVA porque o viveiro não está registado para efeitos de IVA.",
    changeVatSettingsInNurseryDetails:
      "Alterar as definições de IVA em Dados do viveiro",
    total2: "Total {total}",
    thesePlantsNeedAUkPlant:
      "Estas plantas precisam de um passaporte fitossanitário britânico antes de saírem e faltam dados:",
    yourAphaPlantHealthRegistrationNumber:
      "O seu número de registo fitossanitário da APHA ainda não está definido, por isso não será possível fazer um passaporte depois de emitir esta fatura.",
    addRegistrationInNurseryDetails: "Adicionar o registo em Dados do viveiro",
    needsAFullBotanicalNameGenus:
      "{commonName} precisa de um nome botânico completo (género e espécie) para a parte A do passaporte.",
    addBotanicalNameFor: "Adicionar o nome botânico de {commonName}",
    issueInvoice: "Emitir fatura",
    loadingInvoices: "A carregar faturas…",
    findInvoices: "Procurar faturas",
    numberOrCustomer: "Número ou cliente",
    invoiceStanding: "Estado da fatura",
    invoicesAndCreditNotes: "Faturas e notas de crédito",
    creditNote: "Nota de crédito {number}: {total}",
    invoice: "Fatura {number}: {total}",
    invoices: "faturas",
    noInvoicesMatchWhatYoureLooking:
      "Nenhuma fatura corresponde ao que procura.",
    showAll: "Mostrar tudo",
    emptyTitle: "Ainda não há faturas de venda.",
    emptyBody:
      "Escreva uma quando vender plantas a uma empresa que paga mais tarde.",
    writeFirstInvoice: "Escrever a primeira fatura",
    standard: "Normal, {standard}%",
    reduced: "Reduzida, {reduced}%",
    creditNote2: "Nota de crédito",
    creditNoteForInvoice: "Nota de crédito da fatura {cancels}",
    creditNoteCancelsInvoiceAnyPlants:
      "A nota de crédito {creditNote} anula a fatura {invoice}. As plantas retiradas dos tabuleiros foram repostas.",
    unloaded: {
      customers: "Clientes",
      potSizes: "tamanhos de vaso",
      trayStock: "existências nos tabuleiros",
    },
    numberColumn: "N.º",
    standingWords: {
      none: "Nenhuma, 0%",
      cancelled: "Anulada",
      paid: "Paga",
      overdue: "Em atraso",
    },
    addTheNurserysNameAndAddressUnder:
      "Adicione o nome e a morada do viveiro em Definições, Dados do viveiro antes de emitir uma fatura.",
  },
  purchaseDetail: {
    thatItemCouldntBeChangedJust:
      "Não foi possível alterar esse artigo. Tente novamente.",
    pleaseSayWhyThisInvoiceIs:
      "Diga porque é que esta fatura está a ser anulada.",
    seedStore: "Armazém de sementes",
    couldntBeLoadedForThisSupplier:
      "Não foi possível carregar para esta fatura de fornecedor: {listText}. Tente novamente.",
    oneOfTheSeedEntriesCouldnt:
      "Não foi possível atualizar uma das entradas de sementes. Tente novamente.",
    seedStoreDetailsUpdated: "Dados do Armazém de sementes atualizados.",
    theSeedDetailsCouldntBeSaved:
      "Não foi possível guardar os dados das sementes antes de semear. Tente novamente.",
    addedToSeedStore: "Adicionado ao Armazém de sementes.",
    thisLineCouldntBeMovedInto:
      "Esta linha não pôde passar para o Armazém de sementes porque já foi começado um lote diretamente a partir dela.",
    voided: "Anulada",
    paid: "Paga {paidOn}",
    notPaid: "Por pagar",
    totalWithVat: "Total com IVA",
    costBeforeVat: "Custo sem IVA",
    vat: "IVA",
    notes: "Notas",
    thisInvoiceWasVoidedOnBy:
      "Esta fatura foi anulada em {isoDay} por {voidedByName}.",
    thisInvoiceWasVoidedOn: "Esta fatura foi anulada em {isoDay}.",
    thisInvoiceWasVoided: "Esta fatura foi anulada.",
    theReasonGivenWas: "Motivo indicado: {voidReason}",
    itNoLongerCountsTowardsSpending:
      "Já não conta para as despesas nem para os custos.",
    markPaid: "Marcar como paga",
    openSupplier: "Abrir fornecedor",
    supplierInvoiceSections: "Secções da fatura de fornecedor",
    overview: "Resumo",
    invoice: "Fatura ({count})",
    invoice2: "Fatura",
    newSeed: "Sementes novas ({count})",
    checkYourNewSeed: "Verifique as sementes novas",
    itemsAndCosts: "Artigos e custos",
    checkAndSave: "Verificar e guardar",
    putNewSeedInSeedStore: "Pôr sementes novas no Armazém de sementes",
    seedLinesAddedToSeedStore: {
      one: "{count} linha de sementes adicionada ao Armazém de sementes",
      other: "{count} linhas de sementes adicionadas ao Armazém de sementes",
    },
    chooseWhereThesePacketsAreKept:
      "Escolha onde ficam estes pacotes e associe cada um a uma planta para que qualquer pessoa possa semear a partir do Armazém de sementes. Pode saltar este passo e acabá-lo mais tarde lá.",
    whereAreTheseKept: "Onde ficam guardados?",
    chooseAStoragePlace: "Escolher um local de armazenamento…",
    applyToAll: "Aplicar a todos",
    seedsPkt: "{seedsPerPacket} sementes/pacote",
    sowBy: "Semear até {sowBy}",
    lot: "Lote {sourceReference}",
    plant: "Planta",
    notLinkedYet: "Ainda sem associação",
    storedIn: "Guardado em",
    notSet: "Não definido",
    sowNow: "Semear agora",
    saveSeedDetails: "Guardar dados das sementes",
    skipForNow: "Saltar por agora",
    originalInvoice: "Fatura original",
    addAReceipt: "Adicionar um recibo",
    readThisInvoice: "Ler esta fatura",
    readWithAi: "Ler com IA",
    downloadTheInvoice: "Transferir a fatura",
    openFullScreen: "Abrir em ecrã inteiro",
    removeReceipt: "Remover recibo",
    readThisInvoiceReadsTheFile:
      '"Ler esta fatura" lê o ficheiro neste servidor. "Ler com IA" é opcional: envia só esta fatura para o serviço de IA escolhido nas Definições (sem recolha de dados e com o Mistral para páginas digitalizadas) e nada é guardado até verificar o resultado.',
    savedReceipts: "Recibos guardados",
    receipt: "Recibo {index}",
    savedInvoiceOrReceiptFor: "Fatura ou recibo guardado de {supplierName}",
    openPdf: "Abrir PDF",
    originalInvoiceFor: "Fatura original de {supplierName}",
    noInvoiceOrReceiptHasBeen:
      "Ainda não foi guardada nenhuma fatura ou recibo para esta fatura de fornecedor.",
    itemsBought: "Artigos comprados",
    items: "Artigos ({count})",
    qtyVat: "Qtd. {quantity} ·  {netCost} + IVA {vat}",
    vat2: " {netCost} + IVA {vat}",
    countForTheNursery: "Contar para o viveiro",
    received: "{stockPotSizeName} · {potsReceived} recebidos",
    linked: "{stockPotSizeName} · Associado",
    removePotLink: "Remover a ligação ao vaso",
    inConsumables: "Nos Consumíveis",
    addToConsumables: "Adicionar aos Consumíveis",
    addToPotSizes: "Adicionar aos Tamanhos de vaso",
    sowFromThis: "Semear a partir daqui",
    seeHistory: "Ver histórico",
    batchesStarted: {
      one: "Lote começado",
      other: "{count} lotes começados",
    },
    addToSeedStore: "Adicionar ao Armazém de sementes",
    startABatch: "Começar um lote",
    voidADuplicate: "Anular um duplicado",
    voidThisInvoice: "Anular esta fatura",
    whyIsItBeingVoided: "Porque está a ser anulada?",
    forExampleItWasEnteredTwice: "Por exemplo, foi introduzida duas vezes",
    keepIt: "Manter",
  },
  quickSupplierCreateModal: {
    pleaseEnterTheSuppliersName: "Introduza o nome do fornecedor.",
    aSupplierWithThatNameIs:
      "Já existe um fornecedor com esse nome na lista. Feche esta janela e escolha-o na lista.",
    thatSupplierCouldNotBeAdded:
      "Não foi possível adicionar esse fornecedor. Verifique o nome e tente novamente.",
    addThisSupplierWithoutLosingAnything:
      "Adicione este fornecedor sem perder nada da fatura. Pode completar os contactos mais tarde em Fornecedores.",
    supplierName: "Nome do fornecedor",
    eGHillsideSeeds: "p. ex. Hillside Seeds",
    whatTheySupplyOptional: "O que fornece (opcional)",
    eGSeedYoungPlantsPots: "p. ex. sementes, plantas jovens, vasos",
    plantPassportRegistrationNumberOptional:
      "Número de registo de passaporte fitossanitário (opcional)",
    eGGb123456: "p. ex. GB 123456",
    notesOptional: "Notas (opcional)",
    addingSupplier: "A adicionar fornecedor…",
    add: "Adicionar {name}",
    addSupplier: "Adicionar fornecedor",
  },
  supplierDetail: {
    supplierInvoicesForThisSupplierCouldnt:
      "Não foi possível carregar as faturas deste fornecedor. Tente novamente.",
    backToSuppliers: "Voltar aos fornecedores",
    totalSpend: "Despesa total",
    supplierInvoices: "Faturas de fornecedor",
    lastInvoice: "Última fatura",
    noneYet: "Ainda nenhuma",
    typicalLeadTime: "Prazo de entrega habitual",
    days: {
      one: "{count} dia",
      other: "{count} dias",
    },
    contactDetailsAndRegistrations: "Contactos e registos",
    details: "Dados",
    contact: "Contacto",
    phone: "Telefone",
    email: "E-mail",
    address: "Morada",
    accountReference: "Referência de conta",
    passportRegistration: "Registo de passaporte",
    supplierPassportRegistration: "registo de passaporte do fornecedor",
    otherRegistrationNumbers: "Outros números de registo",
    supplierOtherRegistrationNumbers: "outros números de registo do fornecedor",
    notes: "Notas",
    noContactDetailsOrRegistrationNumbers:
      "Ainda não foram adicionados contactos nem números de registo.",
    supplierInvoicesFromThisSupplier: "Faturas deste fornecedor",
    noSupplierInvoicesHaveBeenRecorded:
      "Ainda não foi registada nenhuma fatura deste fornecedor.",
    paid: "Paga {paidOn}",
    notPaid: "Por pagar",
    archiveSupplier: "Arquivar fornecedor",
    noLongerBuyingFrom: "Já não compra a {name}?",
    stoppingUseHidesThemFromNew:
      "Se deixar de o usar, não aparece nas novas faturas de fornecedor. As faturas e os registos anteriores ficam como estão.",
    stopUsing: "Deixar de usar {name}",
    stopUsing2: "Deixar de usar",
    registrationNumbers: "Números de registo",
  },
  supplierWizard: {
    nameAndLogo: "Nome e logótipo",
    contactDetailsAndAddress: "Contactos e morada",
    registrations: "Registos",
    whatTheySupplyAndNotes: "O que fornece e notas",
    thatLogoIsBiggerThan2:
      "Esse logótipo tem mais de 2 MB. Escolha uma imagem PNG, JPEG ou WebP mais pequena.",
    pleaseEnterTheSuppliersNameFirst:
      "Introduza primeiro o nome do fornecedor.",
    pleaseEnterTheSuppliersName: "Introduza o nome do fornecedor.",
    thatSupplierIsAlreadyOnThe: "Esse fornecedor já está na lista.",
    pleaseCheckTheSuppliersDetailsAnd:
      "Verifique os dados do fornecedor e tente novamente.",
    pleaseEnterAName: "Introduza um nome.",
    theSupplierWasSavedButThe:
      "O fornecedor foi guardado, mas o logótipo tinha mais de 2 MB. Escolha um mais pequeno e guarde outra vez, ou continue sem logótipo.",
    theSupplierWasSavedButThe2:
      "O fornecedor foi guardado, mas não foi possível carregar o logótipo. Escolha uma imagem PNG, JPEG ou WebP e tente novamente, ou continue sem logótipo.",
    theSupplierWasSavedButThe3:
      "O fornecedor foi guardado, mas não foi possível remover o logótipo antigo. Tente novamente.",
    backToSupplier: "Voltar ao fornecedor",
    change: "Alterar {name}",
    addASupplier: "Adicionar um fornecedor",
    supplierSteps: "Passos do fornecedor",
    continueWithoutLogo: "Continuar sem logótipo",
    name: "Nome",
    supplierLogoOptional: "Logótipo do fornecedor (opcional)",
    uploadAPngJpegOrWebp:
      "Carregue uma imagem PNG, JPEG ou WebP até 2 MB para distinguir este fornecedor nas faturas e na lista de fornecedores.",
    selectedSupplierLogoPreview: "Pré-visualização do logótipo escolhido",
    chooseADifferentLogo: "Escolher outro logótipo",
    uploadALogo: "Carregar um logótipo",
    removeLogo: "Remover logótipo",
    contactName: "Nome do contacto",
    phone: "Telefone",
    email: "E-mail",
    address: "Morada",
    passportRegistrationNumber: "Número de registo de passaporte",
    forExampleGb12345: "Por exemplo, GB 12345",
    usedAutomaticallyWhenRecordingReceivedUk:
      "É usado automaticamente ao registar passaportes fitossanitários britânicos recebidos de sementes ou plantas compradas a este fornecedor.",
    seedMarketingOrganicOrAphaNumbers:
      "Números de sementes, biológicos ou da APHA",
    seedOnlySuppliersOftenHaveAn:
      "Os fornecedores que só vendem sementes têm muitas vezes um número da APHA de embalador ou comerciante, ao abrigo das Seed Marketing Regulations, em vez de um número de UK Plant Passport. Ponha-o aqui e não em Número de registo de passaporte, porque não é o número da parte B de um passaporte.",
    whatTheySupply: "O que fornece",
    forExampleVegetableSeedPlugsCompost:
      "Por exemplo, sementes hortícolas, plantas em alvéolo, substrato e vasos",
    typicalLeadTimeDays: "Prazo de entrega habitual (dias)",
    notes: "Notas",
    saveChanges: "Guardar alterações",
    addThisSupplier: "Adicionar este fornecedor",
    suchAsAnOrganicCertificateNumber:
      "Por exemplo, um número de certificado biológico",
  },
  suppliers: {
    change: "Alterar {name}",
    addASupplier: "Adicionar um fornecedor",
    savedChangesTo: "Alterações a {name} guardadas.",
    added: "{name} foi adicionado.",
    supplierSaved: "Fornecedor guardado.",
    suppliers: "Fornecedores",
    supplierPassportRegistrationNumbers: "números de registo dos fornecedores",
    loadingSuppliers: "A carregar fornecedores…",
    filterSuppliers: "Filtrar fornecedores",
    supplierOrPassport: "Nome ou registo",
    noSuppliersHaveBeenAddedYet: "Ainda não foi adicionado nenhum fornecedor.",
    noSuppliersMatchThatSearch:
      "Nenhum fornecedor corresponde a essa pesquisa.",
    passport: "Passaporte {passportRegistrationNumber}",
    lastBought: "Última compra {lastPurchaseOn}",
    purchased: "Comprado",
    supplierInvoices: {
      one: "1 fatura de fornecedor",
      other: "{count} faturas de fornecedor",
    },
    noSupplierInvoicesYet: "Ainda sem faturas de fornecedor",
    suppliers2: "fornecedores",
  },
  supplyForm: {
    weCouldntAddThisItemCheck:
      "Não foi possível adicionar este artigo. Verifique os dados e tente novamente.",
    addAConsumable: "Adicionar um material",
    chooseTheUnitYoullUseWhen:
      "Escolha a unidade que vai usar no cultivo. Para dois sacos de 50 litros, introduza 100 litros.",
    itemName: "Nome do artigo",
    seedCompost: "Substrato de sementeira",
    unit: "Unidade",
    litresKgOrSheets: "Litros, kg ou folhas",
    amountInStockOptional: "Quantidade em stock (opcional)",
    addToStock: "Adicionar ao stock",
    enterAnItemNameAndUnit: "Introduza primeiro um nome e uma unidade.",
  },
  customers: {
    theCustomerListCouldntBeLoaded:
      "Não foi possível carregar a lista de clientes. Tente novamente daqui a pouco.",
    savedChangesTo: "Alterações a {customerName} guardadas.",
    added: "{customerName} foi adicionado.",
    theresAlreadyACustomerWithThat: "Já existe um cliente com esse nome.",
    pleaseGiveTheCustomerAName: "Dê um nome ao cliente.",
    forgetSAddressEmailAndPhone:
      "Esquecer a morada, o e-mail e o telefone de {name}? As faturas já emitidas mantêm os dados com que foram emitidas, como a lei exige.",
    thoseContactDetailsCouldntBeForgotten:
      "Não foi possível esquecer esses contactos. Tente novamente.",
    forgotSContactDetails: "Contactos de {name} esquecidos.",
    deletePermanentlyTheyHaveNoInvoices:
      "Eliminar {name} para sempre? Não tem faturas, expedições nem passaportes fitossanitários.",
    thisCustomerHasInvoicesConsignmentsOr:
      "Este cliente tem faturas, expedições ou passaportes fitossanitários, por isso não pode ser eliminado. Use antes Esquecer contactos.",
    thatCustomerCouldntBeDeletedJust:
      "Não foi possível eliminar esse cliente. Tente novamente.",
    deleted: "{name} foi eliminado.",
    customer: "Cliente",
    address: "Morada",
    email: "E-mail",
    phone: "Telefone",
    vatNumber: "número de IVA",
    change: "Alterar {name}",
    customers: "Clientes",
    addACustomer: "Adicionar um cliente",
    loadingCustomers: "A carregar clientes…",
    changeTheCustomer: "Alterar o cliente",
    name: "Nome",
    saveChanges: "Guardar alterações",
    addThisCustomer: "Adicionar este cliente",
    privacyAndRemoval: "Privacidade e remoção",
    forgettingClearsThisCustomersAddressEmail:
      "Esquecer apaga a morada, o e-mail e o telefone deste cliente, mas mantém o que já foi impresso em faturas e passaportes.",
    forgetContactDetails: "Esquecer contactos",
    deleteCustomer: "Eliminar cliente",
    findACustomer: "Procurar um cliente",
    namePhoneOrEmail: "Nome, telefone ou e-mail",
    emptyTitle: "Ainda não há clientes.",
    emptyBody:
      "Adicione as empresas a quem fatura ou envia UK Plant Passports.",
    addFirstCustomer: "Adicionar o primeiro cliente",
    noCustomersMatchThatSearch: "Nenhum cliente corresponde a essa pesquisa.",
    vat: "IVA {vatNumber}",
    customers2: "clientes",
  },
  purchaseCorrection: {
    thisSupplierInvoiceHasBeenChanged:
      "Esta fatura de fornecedor foi alterada ou anulada desde que a abriu, por isso as suas alterações não foram guardadas. Procure-a na lista e escolha Alterar outra vez se ainda precisar de correção.",
    keepSuppliesThatAreInUse:
      "Mantenha nesta fatura de fornecedor os materiais que estão em uso.",
    aBatchHasJustBeenStarted:
      "Acabou de ser começado um lote a partir de um artigo que removeu, por isso as suas alterações não foram guardadas. Escolha Cancelar e depois Alterar outra vez para ver que artigos têm lotes.",
    aBatchHasJustBeenStarted2:
      "Acabou de ser começado um lote a partir de um artigo que mudou para materiais, por isso as suas alterações não foram guardadas. Volte a pô-lo como sementes ou plantas e guarde outra vez.",
    aBatchHasJustBeenStarted3:
      "Acabou de ser começado um lote a partir desta fatura de fornecedor, por isso não é possível alterar o fornecedor nem a data. Volte a pô-los como estavam e guarde outra vez.",
    seedFromAnItemYouRemoved:
      "Já foram semeadas sementes de um artigo que removeu, por isso as suas alterações não foram guardadas. Mantenha esse artigo na fatura e guarde outra vez.",
    seedFromAnItemYouChanged:
      "Já foram semeadas sementes de um artigo que deixou de estar marcado como sementes, por isso as suas alterações não foram guardadas. Volte a pô-lo como sementes e guarde outra vez.",
    seedFromThisSupplierInvoiceHas:
      "Já foram semeadas sementes desta fatura de fornecedor, por isso não é possível alterar o fornecedor nem a data. Volte a pô-los como estavam e guarde outra vez.",
    seedFromAnItemOnThis:
      "Já foram semeadas sementes de um artigo desta fatura de fornecedor, por isso a quantidade não pode ser inferior aos pacotes já usados.",
    theseChangesSeemToHaveBeen:
      "Estas alterações parecem já ter sido enviadas com outros dados, por isso não foram guardadas outra vez. Procure a fatura na lista e escolha Alterar outra vez se ainda precisar de correção.",
    thisSupplierInvoiceCouldntBeChanged:
      "Não foi possível alterar esta fatura de fornecedor porque algo mudou nela entretanto. Procure-a na lista e tente novamente.",
  },
  invoiceDraft: {
    unsure: "Incerto",
    theItemsAddUpToBefore:
      "Os artigos somam {found} sem IVA, mas a fatura diz {printed}. Verifique-os.",
    theVatOnTheItemsComes:
      "O IVA dos artigos soma {found}, mas a fatura diz {printed}. Verifique a taxa de IVA de cada artigo.",
    theItemsComeToWithVat:
      "Os artigos somam {found} com IVA, mas o total da fatura é {printed}. Verifique-os.",
    aDiscountOfOnTheInvoice:
      "Um desconto de {found} na fatura foi retirado dos artigos em proporção.",
    theInvoiceShowsADiscountOf:
      "A fatura mostra um desconto de {found}, mais do que custam os artigos, por isso não foi retirado. Verifique os custos.",
    theDiscountsOnTheItemsAdd:
      "Os descontos dos artigos somam {found}, mas a fatura diz {printed}. Verifique o custo de cada artigo.",
    theTableOfItemsCouldntBe:
      "Não foi encontrada a tabela de artigos na fatura, por isso foram retirados linha a linha. Verifique-os com cuidado.",
    scannedPagesOfThisInvoiceCouldnt: {
      one: "Não foi possível ler 1 página digitalizada desta fatura, por isso faltam aqui os seus artigos. Adicione-os a partir da fatura.",
      other:
        "Não foi possível ler {count} páginas digitalizadas desta fatura, por isso faltam aqui os seus artigos. Adicione-os a partir da fatura.",
    },
    onlyTheFirstPartOfThis:
      "Só a primeira parte deste PDF muito longo foi enviada para o modelo de IA. Verifique se faltam artigos no fim da fatura.",
    somethingOnTheInvoiceDidntAdd:
      "Algo na fatura não batia certo. Verifique bem os artigos.",
    theQuantityAndPriceOnThe:
      "A quantidade e o preço da fatura não dão este custo. Verifique-o.",
    theCostOfThisItemCouldnt:
      "Não foi possível ler o custo deste artigo. Escreva-o a partir da fatura.",
    theVatForThisItemCouldnt:
      "Não foi possível ler bem o IVA deste artigo. Verifique a taxa de IVA.",
    pleaseCheckThisItemAgainstThe: "Compare este artigo com a fatura.",
    itemsNeedChecking: {
      one: "1 artigo por verificar.",
      other: "{count} artigos por verificar.",
    },
    thisMatchesTheInvoicesTotal: "Coincide com o total da fatura.",
    theInvoicesTotalIsWithOf: "O total da fatura é {total}, com {vat} de IVA.",
    theInvoicesTotalIs: "O total da fatura é {total}.",
    noItemsCouldBeFoundIn:
      "Não foram encontrados artigos nessa fatura. Escreva-os à mão.",
    itemsHaveBeenFilledInFrom: {
      one: "Foi preenchido 1 artigo a partir da fatura. Compare-o com a fatura antes de guardar. Pode alterar, adicionar ou remover o que quiser.",
      other:
        "Foram preenchidos {count} artigos a partir da fatura. Compare-os com a fatura antes de guardar. Pode alterar, adicionar ou remover o que quiser.",
    },
    eachItemsVatRateIsThe: {
      one: "A taxa de IVA é a que coincide com o IVA da fatura.",
      other:
        "A taxa de IVA de cada artigo é a que coincide com o IVA da fatura.",
    },
    eachItemsVatIsAtThe: {
      one: "O IVA está à taxa normal. Altere-a se a fatura mostrar outra.",
      other:
        "O IVA de cada artigo está à taxa normal. Altere-a nos artigos em que a fatura mostrar outra.",
    },
    n1ItemIsMarkedAsSundries:
      "1 artigo está marcado como material e não como sementes ou plantas, por isso não dará origem a um lote.",
    itemsAreMarkedAsSundriesRather:
      "{sundries} artigos estão marcados como materiais e não como sementes ou plantas, por isso não darão origem a lotes.",
    theSupplierIsSetToFrom:
      "O fornecedor escolhido é {supplierChosen}, pelo nome na fatura.",
    theInvoiceLooksAsIfIts:
      "A fatura parece ser de {supplierName}, que ainda não está nos seus fornecedores. Pode adicioná-lo aqui ou escolher outro.",
  },
  vatRates: {
    standard: {
      set: "{who} definiu a taxa normal em {to}% em {day}.",
      again:
        "{who} voltou a alterar a taxa normal em {day}, de {from}% para {to}%.",
      changed:
        "A taxa normal era de {from}% até {until}. {who} alterou-a para {to}% em {day}.",
    },
    reduced: {
      set: "{who} definiu a taxa reduzida em {to}% em {day}.",
      again:
        "{who} voltou a alterar a taxa reduzida em {day}, de {from}% para {to}%.",
      changed:
        "A taxa reduzida era de {from}% até {until}. {who} alterou-a para {to}% em {day}.",
    },
  },
  groupedLineWarning: {
    thisLooksLikeAGroupedLine:
      "Parece uma linha agrupada e não uma só planta ou variedade de semente. Introduza cada variedade na sua linha para que o Hortiplanner acompanhe bem sementeiras, perdas e UK Plant Passports.",
  },
} as const;
