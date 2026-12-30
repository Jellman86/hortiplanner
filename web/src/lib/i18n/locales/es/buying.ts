export const buying = {
  purchases: {
    runningTotal: {
      one: "Total acumulado con IVA: {total} en {count} artículo.",
      other: "Total acumulado con IVA: {total} en {count} artículos.",
    },
    supplierAndDetails: "Proveedor y datos",
    itemsAndCosts: "Artículos y costes",
    checkAndSave: "Comprobar y guardar",
    invoiceAndDetails: "Factura y datos",
    uploadedInvoice: "Factura subida",
    savedInvoice: "Factura guardada",
    pleaseAddAtLeastOneItem: "Añade al menos un artículo antes de continuar.",
    pleaseEnterADescriptionForEach:
      "Escribe una descripción para cada artículo.",
    pleaseEnterAWholeNumberGreater:
      "Escribe una cantidad entera mayor que cero o déjala en blanco.",
    pleaseEnterACostBeforeVat:
      "Escribe el coste sin IVA de cada artículo, con dos decimales como máximo.",
    pleaseEnterVatWithUpTo:
      "Escribe el IVA de cada artículo, con dos decimales como máximo.",
    pleaseChooseASupplierBeforeContinuing:
      "Elige un proveedor antes de continuar.",
    changeSupplierInvoice: "Cambiar factura de proveedor",
    addASupplierInvoice: "Añadir una factura de proveedor",
    addedAsASupplierAndSelected:
      "Se ha añadido {name} como proveedor y se ha elegido para esta factura.",
    someLinesOnThisSupplierInvoice:
      "Algunas líneas de esta factura de proveedor ya tienen lotes empezados. Revisa bien esas filas antes de guardar.",
    supplierInvoicesCouldntBeLoadedJust:
      "No se han podido cargar las facturas de proveedor. Inténtalo de nuevo en un momento.",
    suppliersCouldntBeLoadedJustNow:
      "No se han podido cargar los proveedores. Inténtalo de nuevo en un momento.",
    plantsCouldntBeLoadedJustNow:
      "No se han podido cargar las plantas. Inténtalo de nuevo en un momento.",
    theChangesWereSavedButThe:
      "Los cambios se han guardado, pero la factura nueva no se ha podido adjuntar como recibo. Puedes añadirla en la pestaña Factura.",
    changesToThisSupplierInvoiceFrom:
      "Se han guardado los cambios de esta factura de {savedSupplier}.",
    changesToThisSupplierInvoiceHave:
      "Se han guardado los cambios de esta factura de proveedor.",
    theSupplierInvoiceWasSavedBut:
      "La factura de proveedor se ha guardado, pero su archivo no se ha podido adjuntar como recibo. Puedes añadirlo abajo.",
    thisSupplierInvoiceFromHasBeen:
      "Se ha guardado esta factura de {savedSupplier}.",
    thisSupplierInvoiceHasBeenSaved:
      "Se ha guardado esta factura de proveedor.",
    pleaseCheckTheSupplierDateAnd:
      "Comprueba el proveedor, la fecha y los importes.",
    thatPaymentChangeCouldntBeSaved:
      "No se ha podido guardar ese cambio de pago. Inténtalo de nuevo.",
    thatFileIsBiggerThan10:
      "Ese archivo ocupa más de 10 MB. Elige uno más pequeño.",
    pleaseChooseAPhotoJpegPng: "Elige una foto (JPEG, PNG o WebP) o un PDF.",
    thisSupplierInvoiceChangedBeforeThe:
      "Esta factura de proveedor ha cambiado antes de poder guardar el recibo. Actualiza e inténtalo de nuevo.",
    thatReceiptCouldntBeSavedJust:
      "No se ha podido guardar ese recibo. Inténtalo de nuevo.",
    removeThisInvoiceOrReceiptFrom:
      "¿Quitar esta factura o recibo de la factura de proveedor?",
    thatReceiptCouldntBeRemovedJust:
      "No se ha podido quitar ese recibo ahora mismo.",
    thatInvoiceCouldntBeVoidedJust:
      "No se ha podido anular esa factura. Inténtalo de nuevo.",
    newestFirst: "Más recientes primero",
    oldestFirst: "Más antiguas primero",
    supplierAToZ: "Proveedor de la A a la Z",
    supplierZToA: "Proveedor de la Z a la A",
    highestTotalFirst: "Total más alto primero",
    lowestTotalFirst: "Total más bajo primero",
    backToSupplierInvoice: "Volver a la factura de proveedor",
    backToSupplierInvoices: "Volver a Facturas de proveedor",
    changeThisSupplierInvoice: "Cambiar esta factura de proveedor",
    supplierInvoiceSteps: "Pasos de la factura de proveedor",
    yourUnfinishedSupplierInvoiceWasBrought:
      "Se ha recuperado tu factura de proveedor sin terminar.",
    startAgain: "Empezar de nuevo",
    goToTheNextItemTo: {
      one: "Ir al artículo por comprobar",
      other: "Ir al siguiente artículo por comprobar",
    },
    addAsASupplier: "Añadir {unmatchedSupplierName} como proveedor",
    whatWasFilledIn: "Qué se ha rellenado",
    tryReadingWithAiInstead: "Probar a leerla con IA",
    restoreOriginalSupplierInvoice:
      "Recuperar la factura de proveedor original",
    clearTheForm: "Vaciar el formulario",
    whetherItsBeenPaidAndAny:
      "Si está pagada y sus recibos se quedan con esta factura de proveedor al guardar los cambios.",
    fillInFromAnInvoice: "Rellenar a partir de una factura",
    readAnInvoiceOrEnterDetails: "Lee una factura o escribe los datos a mano",
    readingAnInvoice: "leer una factura",
    readASavedReceiptOrUpload:
      "Lee un recibo guardado o sube un PDF, un escaneo o una foto para actualizar estos artículos y comprobarlos.",
    thisWorksWithADigitalPdf:
      "Funciona con un PDF digital, un escaneo o una foto de la factura. Rellenamos los datos para que los compruebes y el archivo queda adjunto como recibo.",
    readSavedReceipt: {
      one: "Leer la factura guardada",
      other: "Leer el recibo guardado {idx}",
    },
    readReceiptWithAi: {
      one: "Leer la factura guardada con IA",
      other: "Leer el recibo {idx} con IA",
    },
    uploadAndReadAnotherInvoice: "Subir y leer otra factura",
    readAnInvoiceWithAi: "Leer una factura con IA",
    willBeSavedAsTheReceipt: "{name} se guardará como recibo.",
    fillInFromAnInvoiceReads:
      "«Rellenar a partir de una factura» lee el archivo en este servidor sin sacarlo del vivero. Leer con IA es opcional: solo envía esta factura al servicio de IA que elegiste en Ajustes (sin recopilación de datos y con Mistral para las páginas escaneadas), y no se guarda nada hasta que compruebes el resultado.",
    supplier: "Proveedor",
    choose: "Elegir…",
    addANewSupplier: "Añadir un proveedor nuevo…",
    addANewSupplier2: "Añadir un proveedor nuevo",
    date: "Fecha",
    invoiceReference: "Número de factura",
    batchesHaveAlreadyBeenStartedFrom: {
      one: "Ya se ha empezado un lote con esta factura de proveedor, así que no se pueden cambiar el proveedor ni la fecha.",
      other:
        "Ya se han empezado lotes con esta factura de proveedor, así que no se pueden cambiar el proveedor ni la fecha.",
    },
    enterEachItemWithItsCost:
      "Escribe cada artículo con su coste sin IVA y elige si son semillas, plantas o material, para que solo el material vegetal pueda dar lotes.",
    itemOf: "Artículo {index} de {count}",
    thisItemIsRight: "Este artículo está bien",
    item: "Artículo",
    whatItIs: "Qué es",
    lineCategories: "tipos de línea",
    notForTheNursery: "No es para el vivero",
    theNotForTheNurseryTick: "la casilla «No es para el vivero»",
    aBatchWasStartedFromThis:
      "Se empezó un lote con este artículo, así que sigue en las existencias del vivero.",
    suggestedAsSeedSeedsPkt:
      "Parecen semillas · {seedsPerPacket} semillas/sobre",
    suggestedAsSeed: "Parecen semillas",
    sowBy: "Sembrar antes de {sowBy}",
    lot: "· Lote {sourceReference}.",
    seedStoreName: "Nombre en el almacén de semillas",
    cleanNameForSeedStore: "Nombre claro para el Almacén de semillas",
    matchToPlantOptional: "Relacionar con una planta (opcional)",
    matchLaterInSeedStore: "Relacionar más tarde en el Almacén de semillas",
    suggestedMatches: "Coincidencias sugeridas",
    allNurseryPlants: "Todas las plantas del vivero",
    createNewPlant: "Crear planta nueva",
    savedToSeedStoreCode:
      "Guardado en el Almacén de semillas · Código {supplierCode}",
    savedToSeedStore: "Guardado en el Almacén de semillas",
    origin: "· Origen {originCountry}.",
    quantity: "Cantidad",
    costBeforeVatColumn: "Coste sin IVA (£)",
    costOfAllOfTheseBefore: "Coste de todos, sin IVA (£)",
    thatsEachBeforeVat: "Son {net} cada uno sin IVA.",
    vatRate: "Tipo de IVA",
    vat: "IVA (£)",
    removeThisItem: "Quitar este artículo",
    batchesWereStartedFromThisItem: {
      one: "Se empezó un lote con este artículo, así que sigue como semillas o plantas y no se puede quitar.",
      other:
        "Se empezaron {count} lotes con este artículo, así que sigue como semillas o plantas y no se puede quitar.",
    },
    theVatRatesCouldntBeFetched:
      "No se han podido obtener los tipos de IVA, así que escribe el IVA de cada artículo.",
    addAnotherItem: "Añadir otro artículo",
    markAllPlantsAsSeed: "Marcar todas las plantas como semillas",
    checkTheSupplierItemsAndVat:
      "Compara el proveedor, los artículos y el desglose del IVA con la factura antes de guardarla.",
    notChosen: "Sin elegir",
    items: "Artículos",
    untitledItem: "Artículo sin nombre",
    altogetherWhichIsEach:
      "{qty} {description}, {netVal} en total, es decir, {netVal2} cada uno",
    notForTheNurserySoIt:
      "No es para el vivero, así que no entra en las existencias.",
    seedStore: "Almacén de semillas: {seedStockDescription}",
    vat2: "{netVal} + {vatVal} de IVA",
    costBeforeVat: "Coste sin IVA: {net}",
    vat3: "IVA: {totalVat}",
    vatAt: "IVA al {rate} %: {vat}",
    totalWithVat: "Total con IVA: {total}",
    theVatOnEachItemIs:
      "El IVA de cada artículo se calcula con su tipo para que la suma dé el IVA del total, como en la mayoría de facturas. Si alguna cifra no coincide con la factura, vuelve al paso de artículos y escribe la correcta.",
    saveChanges: "Guardar cambios",
    saveSupplierInvoice: "Guardar factura de proveedor",
    skipToTotals: "Ir a los totales",
    openPdf: "Abrir PDF",
    previewOfInvoice: "Vista previa de la factura",
    supplierInvoices: "Facturas de proveedor",
    loadingSupplierInvoices: "Cargando facturas de proveedor…",
    weOweSuppliers: "Debemos {owed} a proveedores.",
    nothingIsOwedToSuppliers: "No se debe nada a proveedores.",
    addASupplierInvoiceToTrack:
      "Añade una factura de proveedor para llevar los costes y empezar lotes.",
    supplierInvoicesRecorded: {
      one: "{count} factura de proveedor registrada.",
      other: "{count} facturas de proveedor registradas.",
    },
    filterSupplierInvoices: "Filtrar facturas de proveedor",
    supplierRefOrItem: "Proveedor, número o artículo",
    sortSupplierInvoices: "Ordenar facturas de proveedor",
    notPaid: "Sin pagar ({unpaidCount})",
    notPaid2: "Sin pagar",
    hasSeed: "Con semillas ({seedPurchaseCount})",
    hasSeed2: "Con semillas",
    voided: "Anuladas ({count})",
    noVoidedInvoicesMatchTheseFilters:
      "Ninguna factura anulada coincide con estos filtros.",
    noSupplierInvoicesHaveBeenRecorded:
      "Aún no se han registrado facturas de proveedor.",
    noSupplierInvoicesMatchTheseFilters:
      "Ninguna factura de proveedor coincide con estos filtros.",
    voided2: "Anulada",
    paid: "Pagada {paidOn}",
    total: "Total",
    paid2: "Pagada",
    open: "Abrir",
    andMore: "Y {count} más…",
    netVat: "Neto {netTotal} + IVA {vatTotal}",
    supplierInvoices2: "facturas de proveedor",
    items2: {
      one: "1 artículo",
      other: "{count} artículos",
    },
    plantLines: {
      one: "1 línea de plantas",
      other: "{count} líneas de plantas",
    },
    sundries: {
      one: "1 material",
      other: "{count} materiales",
    },
    notForTheNursery2: " · {personal} que no son para el vivero",
    itemWords: {
      seed: "semillas",
      plants: "plantas",
      sundries: "material",
      seedLines: {
        one: "{count} de semillas",
        other: "{count} de semillas",
      },
    },
  },
  invoices: {
    missingDetails: {
      name: "nombre",
      address: "dirección",
      vatNumber: "número de IVA",
      one: "Falta por rellenar en los datos del vivero: {details}. Tiene que aparecer en la factura y una factura emitida no se puede cambiar, así que añádelo primero.",
      several:
        "Faltan por rellenar en los datos del vivero: {details}. Tienen que aparecer en la factura y una factura emitida no se puede cambiar, así que añádelos primero.",
    },
    nurseryDetails: "Datos del vivero",
    vatRates: "Tipos de IVA",
    couldntBeLoadedJustNowSo:
      "No se ha podido cargar: {list}. No se pueden escribir facturas nuevas hasta que lo intentes de nuevo.",
    thePlantList: "la lista de plantas",
    couldntBeLoadedJustNowYou:
      "No se ha podido cargar: {list}. Puedes escribir las líneas a mano o intentarlo de nuevo.",
    newTradeInvoice: "Nueva factura de venta",
    all: "Todas",
    notPaid: "Sin pagar",
    paid: "Pagada",
    credited: "Abonada",
    date: "Fecha",
    customer: "Cliente",
    total: "Total",
    standing: "Vigente",
    invoicesCouldntBeLoadedJustNow:
      "No se han podido cargar las facturas. Inténtalo de nuevo en un momento.",
    theVatSettingsCouldntBeReloaded:
      "No se ha podido recargar la configuración del IVA. Inténtalo de nuevo antes de emitir esta factura.",
    theVatRatesChangedWhileYou:
      "Los tipos de IVA han cambiado mientras escribías esta factura. Comprueba el IVA de cada línea y vuelve a emitirla.",
    theNurseryIsNoLongerRegistered:
      "El vivero ya no está registrado a efectos de IVA, así que se ha quitado el IVA de cada línea. Comprueba la factura y vuelve a emitirla.",
    issueThisInvoiceFor: "¿Emitir esta factura de {total} a {customer}?",
    comeOffTray: {
      one: "Se descontará {count} planta de la bandeja {tray}.",
      other: "Se descontarán {count} plantas de la bandeja {tray}.",
    },
    comeOffTrays: "Se descontarán {count} plantas de las bandejas {trays}.",
    noTrayCountChanges: "No se descontará ninguna planta de tus bandejas.",
    cantBeChangedOnceIssued:
      "Una vez emitida no se puede cambiar, solo anular con una nota de abono.",
    passportCantBeMadeYet:
      "Todavía no se puede hacer el pasaporte fitosanitario de estas plantas porque faltan datos.",
    seeMissingPassportDetails: "Ver los datos que faltan del pasaporte",
    goBack: "Volver",
    thesePlantsAreOnAPlant:
      "Estas plantas tienen una retención fitosanitaria. Mantenlas aisladas y contacta con la APHA antes de moverlas, venderlas o tratarlas.",
    displaySeedSavingAndPersonalUse:
      "Los lotes de exposición, para semilla o de uso personal no se pueden añadir a una factura de venta.",
    addTheNurserysNameAddressAnd:
      "Añade el nombre, la dirección y el número de IVA del vivero en Ajustes, Datos del vivero antes de emitir una factura con IVA.",
    oneOfTheTraysDoesntHave:
      "Una de las bandejas no tiene tantas plantas. Comprueba cuántas sacas de cada una.",
    pleaseCheckEveryLineHasA:
      "Comprueba que cada línea tenga descripción, cantidad y precio.",
    thisInvoiceMayAlreadyHaveBeen:
      "Puede que esta factura ya se haya emitido. Cancela y búscala en la lista de facturas antes de escribirla otra vez.",
    invoiceWasAlreadyIssuedTheFirst:
      "La factura {number} ya se emitió la primera vez, antes de tus últimos cambios, así que no aparecen en ella. Ábrela y compruébala. Si está mal, anúlala y escribe otra.",
    invoiceCouldntBeMarkedPaidJust:
      "No se ha podido marcar la factura {number} como pagada. Inténtalo de nuevo.",
    invoiceCouldntBeMarkedUnpaidJust:
      "No se ha podido marcar la factura {number} como no pagada. Inténtalo de nuevo.",
    cancelInvoiceWithACreditNote:
      "¿Anular la factura {number} con una nota de abono? Las plantas que salieron vuelven a sus bandejas.",
    thatInvoiceAlreadyHasACredit: "Esa factura ya tiene una nota de abono.",
    thePlantsWouldGoBackTo:
      "Las plantas volverían a una bandeja que está en un almacén o caja de semillas. Mueve primero la bandeja a un invernadero, una mesa o un bancal.",
    itsPlantsWouldGoBackTo:
      "Sus plantas volverían a una bandeja que está directamente en una finca, y ahí no puede haber bandejas. Mueve primero esa bandeja a un invernadero, una mesa o un bancal.",
    thePlantsCouldntGoBackIn:
      "Las plantas no han podido volver a sus bandejas, así que no se ha hecho ninguna nota de abono.",
    chooseACustomerBeforeIssuingThis:
      "Elige un cliente antes de emitir esta factura.",
    openThePdf: "Abrir el PDF",
    markAsNotPaid: "Marcar como no pagada",
    markPaid: "Marcar como pagada",
    moreOptionsForInvoice: "Más opciones de la factura {number}",
    cancelInvoice: "Anular la factura {number}",
    cancelTheInvoice: "Anular la factura",
    yesCancelInvoice: "Sí, anular la factura {number}",
    keepThisInvoice: "Mantener esta factura",
    tradeInvoices: "Facturas de venta",
    invoiceHasBeenIssued: "Se ha emitido la factura {number}.",
    openTheCreditNote: "Abrir la nota de abono",
    thesePlantsNeedAPlantPassport:
      "Estas plantas necesitan un pasaporte fitosanitario antes de salir.",
    makeThePassportNow: "Hacer el pasaporte ahora",
    invoiceDetailsCouldntBeLoadedJust:
      "No se han podido cargar los datos de la factura. Inténtalo de nuevo en un momento.",
    whatYouveWrittenIsKeptFor:
      "Lo que has escrito se guarda y, al guardar Datos del vivero, volverás directamente aquí.",
    goToNurseryDetails: "Ir a Datos del vivero",
    openNurseryDetails: "Abrir Datos del vivero",
    youNeedACustomerBeforeYou:
      "Para escribir una factura hace falta un cliente y todavía no hay ninguno. Añade uno y vuelve a Facturas de venta para escribirla.",
    addACustomer: "Añadir un cliente",
    chooseACustomer: "Elegir un cliente…",
    doesntHaveAnAddressSavedYet:
      "{name} todavía no tiene una dirección guardada. Las facturas completas con IVA necesitan la dirección del cliente.",
    openCustomersToAddAnAddress: "Abrir Clientes para añadir una dirección",
    line: "Línea {index}",
    fromThePlantListOptional: "De la lista de plantas (opcional)",
    somethingElse: "Otra cosa",
    whichTrayAreTheseFrom: "¿De qué bandeja son?",
    dontChangeAnyTraysCount: "No cambiar el recuento de ninguna bandeja",
    inTheTray: "{quantity} en la bandeja · {locationName}",
    inTheTray2: "{quantity} en la bandeja",
    chooseATray: "Elige una bandeja",
    plantsComeOffThisTray:
      "Al emitir la factura, las plantas se descuentan de la bandeja que elijas.",
    description: "Descripción",
    quantity: "Cantidad",
    priceEach: "Precio por unidad (£)",
    vat: "IVA",
    removeThisLine: "Quitar esta línea",
    addAnotherLine: "Añadir otra línea",
    plantsSuppliedOnIfDifferentFrom:
      "Plantas entregadas el (si no es la fecha de la factura)",
    sameAsInvoiceDate: "Igual que la fecha de la factura",
    setADifferentSupplyDateOptional: "Indicar otra fecha de entrega (opcional)",
    onlyNeededIfThePlantsWere:
      "Solo hace falta si las plantas se entregaron en una fecha distinta a la de la factura de hoy.",
    notesOnTheInvoiceOptional: "Notas en la factura (opcional)",
    goodsAtNoVat: "Artículos al {rate} %: {net}, sin IVA",
    goodsAtVat: "Artículos al {rate} %: {net}, IVA {vat}",
    net: "Neto {net}",
    totalVat: "IVA total {vat}",
    noVatIsChargedBecauseThe:
      "No se cobra IVA porque el vivero no está registrado a efectos de IVA.",
    changeVatSettingsInNurseryDetails:
      "Cambiar la configuración del IVA en Datos del vivero",
    total2: "Total {total}",
    thesePlantsNeedAUkPlant:
      "Estas plantas necesitan un pasaporte fitosanitario británico antes de salir y faltan datos:",
    yourAphaPlantHealthRegistrationNumber:
      "Todavía no has puesto tu número de registro fitosanitario de APHA, así que no se podrá hacer un pasaporte después de emitir esta factura.",
    addRegistrationInNurseryDetails: "Añadir el registro en Datos del vivero",
    needsAFullBotanicalNameGenus:
      "{commonName} necesita un nombre botánico completo (género y especie) para la parte A de su pasaporte.",
    addBotanicalNameFor: "Añadir el nombre botánico de {commonName}",
    issueInvoice: "Emitir factura",
    loadingInvoices: "Cargando facturas…",
    findInvoices: "Buscar facturas",
    numberOrCustomer: "Número o cliente",
    invoiceStanding: "Estado de la factura",
    invoicesAndCreditNotes: "Facturas y notas de abono",
    creditNote: "Nota de abono {number}: {total}",
    invoice: "Factura {number}: {total}",
    invoices: "facturas",
    noInvoicesMatchWhatYoureLooking:
      "Ninguna factura coincide con lo que buscas.",
    showAll: "Ver todas",
    emptyTitle: "Todavía no hay facturas de venta.",
    emptyBody:
      "Escribe una cuando vendas plantas a un negocio que te paga más tarde.",
    writeFirstInvoice: "Escribir tu primera factura",
    standard: "General, {standard} %",
    reduced: "Reducido, {reduced} %",
    creditNote2: "Nota de abono",
    creditNoteForInvoice: "Nota de abono de la factura {cancels}",
    creditNoteCancelsInvoiceAnyPlants:
      "La nota de abono {creditNote} anula la factura {invoice}. Las plantas que salieron de las bandejas han vuelto a ellas.",
    unloaded: {
      customers: "Clientes",
      potSizes: "tamaños de maceta",
      trayStock: "existencias en bandejas",
    },
    numberColumn: "N.º",
    standingWords: {
      none: "Ninguno, 0 %",
      cancelled: "Anulada",
      paid: "Pagada",
      overdue: "Vencida",
    },
    addTheNurserysNameAndAddressUnder:
      "Añade el nombre y la dirección del vivero en Ajustes, Datos del vivero antes de emitir una factura.",
  },
  purchaseDetail: {
    thatItemCouldntBeChangedJust:
      "No se ha podido cambiar ese artículo. Inténtalo de nuevo.",
    pleaseSayWhyThisInvoiceIs: "Indica por qué se anula esta factura.",
    seedStore: "Almacén de semillas",
    couldntBeLoadedForThisSupplier:
      "No se ha podido cargar de esta factura de proveedor: {listText}. Inténtalo de nuevo.",
    oneOfTheSeedEntriesCouldnt:
      "No se ha podido actualizar una de las entradas de semillas. Inténtalo de nuevo.",
    seedStoreDetailsUpdated: "Datos del Almacén de semillas actualizados.",
    theSeedDetailsCouldntBeSaved:
      "No se han podido guardar los datos de las semillas antes de sembrar. Inténtalo de nuevo.",
    addedToSeedStore: "Añadido al Almacén de semillas.",
    thisLineCouldntBeMovedInto:
      "Esta línea no se ha podido pasar al Almacén de semillas porque ya se empezó un lote directamente con ella.",
    voided: "Anulada",
    paid: "Pagada {paidOn}",
    notPaid: "Sin pagar",
    totalWithVat: "Total con IVA",
    costBeforeVat: "Coste sin IVA",
    vat: "IVA",
    notes: "Notas",
    thisInvoiceWasVoidedOnBy: "{voidedByName} anuló esta factura el {isoDay}.",
    thisInvoiceWasVoidedOn: "Esta factura se anuló el {isoDay}.",
    thisInvoiceWasVoided: "Esta factura se anuló.",
    theReasonGivenWas: "Motivo indicado: {voidReason}",
    itNoLongerCountsTowardsSpending:
      "Ya no cuenta en los gastos ni en los costes.",
    markPaid: "Marcar como pagada",
    openSupplier: "Abrir proveedor",
    supplierInvoiceSections: "Secciones de la factura de proveedor",
    overview: "Resumen",
    invoice: "Factura ({count})",
    invoice2: "Factura",
    newSeed: "Semillas nuevas ({count})",
    checkYourNewSeed: "Comprueba tus semillas nuevas",
    itemsAndCosts: "Artículos y costes",
    checkAndSave: "Comprobar y guardar",
    putNewSeedInSeedStore: "Meter semillas nuevas en el Almacén de semillas",
    seedLinesAddedToSeedStore: {
      one: "{count} línea de semillas añadida al Almacén de semillas",
      other: "{count} líneas de semillas añadidas al Almacén de semillas",
    },
    chooseWhereThesePacketsAreKept:
      "Elige dónde se guardan estos sobres y relaciona cada uno con una planta para que cualquiera pueda sembrar desde el Almacén de semillas. Puedes saltarte esto y terminarlo más tarde allí.",
    whereAreTheseKept: "¿Dónde se guardan?",
    chooseAStoragePlace: "Elegir un lugar de almacenamiento…",
    applyToAll: "Aplicar a todos",
    seedsPkt: "{seedsPerPacket} semillas/sobre",
    sowBy: "Sembrar antes de {sowBy}",
    lot: "Lote {sourceReference}",
    plant: "Planta",
    notLinkedYet: "Aún sin relacionar",
    storedIn: "Guardado en",
    notSet: "Sin indicar",
    sowNow: "Sembrar ahora",
    saveSeedDetails: "Guardar datos de las semillas",
    skipForNow: "Saltar por ahora",
    originalInvoice: "Factura original",
    addAReceipt: "Añadir un recibo",
    readThisInvoice: "Leer esta factura",
    readWithAi: "Leer con IA",
    downloadTheInvoice: "Descargar la factura",
    openFullScreen: "Abrir a pantalla completa",
    removeReceipt: "Quitar recibo",
    readThisInvoiceReadsTheFile:
      "«Leer esta factura» lee el archivo en este servidor. «Leer con IA» es opcional: solo envía esta factura al servicio de IA que elegiste en Ajustes (sin recopilación de datos y con Mistral para las páginas escaneadas), y no se guarda nada hasta que compruebes el resultado.",
    savedReceipts: "Recibos guardados",
    receipt: "Recibo {index}",
    savedInvoiceOrReceiptFor: "Factura o recibo guardado de {supplierName}",
    openPdf: "Abrir PDF",
    originalInvoiceFor: "Factura original de {supplierName}",
    noInvoiceOrReceiptHasBeen:
      "Todavía no se ha guardado ninguna factura ni recibo de esta factura de proveedor.",
    itemsBought: "Artículos comprados",
    items: "Artículos ({count})",
    qtyVat: "Cant. {quantity} ·  {netCost} + IVA {vat}",
    vat2: " {netCost} + IVA {vat}",
    countForTheNursery: "Contar para el vivero",
    received: "{stockPotSizeName} · {potsReceived} recibidas",
    linked: "{stockPotSizeName} · Vinculado",
    removePotLink: "Quitar el vínculo con la maceta",
    inConsumables: "En Consumibles",
    addToConsumables: "Añadir a Consumibles",
    addToPotSizes: "Añadir a Tamaños de maceta",
    sowFromThis: "Sembrar de aquí",
    seeHistory: "Ver historial",
    batchesStarted: {
      one: "Lote empezado",
      other: "{count} lotes empezados",
    },
    addToSeedStore: "Añadir al Almacén de semillas",
    startABatch: "Empezar un lote",
    voidADuplicate: "Anular un duplicado",
    voidThisInvoice: "Anular esta factura",
    whyIsItBeingVoided: "¿Por qué se anula?",
    forExampleItWasEnteredTwice: "Por ejemplo, se introdujo dos veces",
    keepIt: "Conservarla",
  },
  quickSupplierCreateModal: {
    pleaseEnterTheSuppliersName: "Escribe el nombre del proveedor.",
    aSupplierWithThatNameIs:
      "Ya hay un proveedor con ese nombre en tu lista. Cierra esta ventana y elígelo en la lista.",
    thatSupplierCouldNotBeAdded:
      "No se ha podido añadir ese proveedor. Comprueba el nombre e inténtalo de nuevo.",
    addThisSupplierWithoutLosingAnything:
      "Añade este proveedor sin perder nada de tu factura. Puedes completar sus datos de contacto más tarde en Proveedores.",
    supplierName: "Nombre del proveedor",
    eGHillsideSeeds: "p. ej. Hillside Seeds",
    whatTheySupplyOptional: "Qué suministra (opcional)",
    eGSeedYoungPlantsPots: "p. ej. semillas, plantones, macetas",
    plantPassportRegistrationNumberOptional:
      "Número de registro de pasaporte fitosanitario (opcional)",
    eGGb123456: "p. ej. GB 123456",
    notesOptional: "Notas (opcional)",
    addingSupplier: "Añadiendo proveedor…",
    add: "Añadir {name}",
    addSupplier: "Añadir proveedor",
  },
  supplierDetail: {
    supplierInvoicesForThisSupplierCouldnt:
      "No se han podido cargar las facturas de este proveedor. Inténtalo de nuevo.",
    backToSuppliers: "Volver a proveedores",
    totalSpend: "Gasto total",
    supplierInvoices: "Facturas de proveedor",
    lastInvoice: "Última factura",
    noneYet: "Ninguna todavía",
    typicalLeadTime: "Plazo de entrega habitual",
    days: {
      one: "{count} día",
      other: "{count} días",
    },
    contactDetailsAndRegistrations: "Datos de contacto y registros",
    details: "Datos",
    contact: "Contacto",
    phone: "Teléfono",
    email: "Correo",
    address: "Dirección",
    accountReference: "Referencia de cuenta",
    passportRegistration: "Registro de pasaporte",
    supplierPassportRegistration: "registro de pasaporte del proveedor",
    otherRegistrationNumbers: "Otros números de registro",
    supplierOtherRegistrationNumbers: "otros números de registro del proveedor",
    notes: "Notas",
    noContactDetailsOrRegistrationNumbers:
      "Todavía no se han añadido datos de contacto ni números de registro.",
    supplierInvoicesFromThisSupplier: "Facturas de este proveedor",
    noSupplierInvoicesHaveBeenRecorded:
      "Todavía no se ha registrado ninguna factura de este proveedor.",
    paid: "Pagada {paidOn}",
    notPaid: "Sin pagar",
    archiveSupplier: "Archivar proveedor",
    noLongerBuyingFrom: "¿Ya no compras a {name}?",
    stoppingUseHidesThemFromNew:
      "Si dejas de usarlo, no aparecerá en las nuevas facturas de proveedor. Las facturas y los registros anteriores se quedan como están.",
    stopUsing: "Dejar de usar {name}",
    stopUsing2: "Dejar de usar",
    registrationNumbers: "Números de registro",
  },
  supplierWizard: {
    nameAndLogo: "Nombre y logotipo",
    contactDetailsAndAddress: "Datos de contacto y dirección",
    registrations: "Registros",
    whatTheySupplyAndNotes: "Qué suministra y notas",
    thatLogoIsBiggerThan2:
      "Ese logotipo ocupa más de 2 MB. Elige una imagen PNG, JPEG o WebP más pequeña.",
    pleaseEnterTheSuppliersNameFirst:
      "Escribe primero el nombre del proveedor.",
    pleaseEnterTheSuppliersName: "Escribe el nombre del proveedor.",
    thatSupplierIsAlreadyOnThe: "Ese proveedor ya está en la lista.",
    pleaseCheckTheSuppliersDetailsAnd:
      "Comprueba los datos del proveedor e inténtalo de nuevo.",
    pleaseEnterAName: "Escribe un nombre.",
    theSupplierWasSavedButThe:
      "El proveedor se ha guardado, pero el logotipo ocupaba más de 2 MB. Elige uno más pequeño y guarda otra vez, o sigue sin logotipo.",
    theSupplierWasSavedButThe2:
      "El proveedor se ha guardado, pero no se ha podido subir el logotipo. Elige una imagen PNG, JPEG o WebP e inténtalo de nuevo, o sigue sin logotipo.",
    theSupplierWasSavedButThe3:
      "El proveedor se ha guardado, pero no se ha podido quitar el logotipo antiguo. Inténtalo de nuevo.",
    backToSupplier: "Volver al proveedor",
    change: "Cambiar {name}",
    addASupplier: "Añadir un proveedor",
    supplierSteps: "Pasos del proveedor",
    continueWithoutLogo: "Seguir sin logotipo",
    name: "Nombre",
    supplierLogoOptional: "Logotipo del proveedor (opcional)",
    uploadAPngJpegOrWebp:
      "Sube una imagen PNG, JPEG o WebP de hasta 2 MB para distinguir a este proveedor en las facturas y en la lista de proveedores.",
    selectedSupplierLogoPreview: "Vista previa del logotipo elegido",
    chooseADifferentLogo: "Elegir otro logotipo",
    uploadALogo: "Subir un logotipo",
    removeLogo: "Quitar logotipo",
    contactName: "Nombre de contacto",
    phone: "Teléfono",
    email: "Correo",
    address: "Dirección",
    passportRegistrationNumber: "Número de registro de pasaporte",
    forExampleGb12345: "Por ejemplo, GB 12345",
    usedAutomaticallyWhenRecordingReceivedUk:
      "Se usa automáticamente al registrar pasaportes fitosanitarios británicos recibidos de semillas o plantas compradas a este proveedor.",
    seedMarketingOrganicOrAphaNumbers:
      "Números de semillas, ecológicos o de APHA",
    seedOnlySuppliersOftenHaveAn:
      "Los proveedores que solo venden semillas suelen tener un número de APHA como envasador o comerciante, según las Seed Marketing Regulations, en lugar de un número de UK Plant Passport. Ponlo aquí y no en Número de registro de pasaporte, porque no es el número de la parte B de un pasaporte.",
    whatTheySupply: "Qué suministra",
    forExampleVegetableSeedPlugsCompost:
      "Por ejemplo, semillas de hortalizas, plantones, sustrato y macetas",
    typicalLeadTimeDays: "Plazo de entrega habitual (días)",
    notes: "Notas",
    saveChanges: "Guardar cambios",
    addThisSupplier: "Añadir este proveedor",
    suchAsAnOrganicCertificateNumber:
      "Por ejemplo, un número de certificado ecológico",
  },
  suppliers: {
    change: "Cambiar {name}",
    addASupplier: "Añadir un proveedor",
    savedChangesTo: "Se han guardado los cambios de {name}.",
    added: "Se ha añadido {name}.",
    supplierSaved: "Proveedor guardado.",
    suppliers: "Proveedores",
    supplierPassportRegistrationNumbers:
      "los números de registro del proveedor",
    loadingSuppliers: "Cargando proveedores…",
    filterSuppliers: "Filtrar proveedores",
    supplierOrPassport: "Nombre o registro",
    noSuppliersHaveBeenAddedYet: "Todavía no se ha añadido ningún proveedor.",
    noSuppliersMatchThatSearch: "Ningún proveedor coincide con esa búsqueda.",
    passport: "Pasaporte {passportRegistrationNumber}",
    lastBought: "Última compra {lastPurchaseOn}",
    purchased: "Comprado",
    supplierInvoices: {
      one: "1 factura de proveedor",
      other: "{count} facturas de proveedor",
    },
    noSupplierInvoicesYet: "Aún no hay facturas de proveedor",
    suppliers2: "proveedores",
  },
  supplyForm: {
    weCouldntAddThisItemCheck:
      "No se ha podido añadir este artículo. Comprueba los datos e inténtalo de nuevo.",
    addAConsumable: "Añadir material",
    chooseTheUnitYoullUseWhen:
      "Elige la unidad que usarás al cultivar. Para dos sacos de 50 litros, escribe 100 litros.",
    itemName: "Nombre del artículo",
    seedCompost: "Sustrato de siembra",
    unit: "Unidad",
    litresKgOrSheets: "Litros, kg u hojas",
    amountInStockOptional: "Cantidad disponible (opcional)",
    addToStock: "Añadir a existencias",
    enterAnItemNameAndUnit: "Escribe primero el nombre y la unidad.",
  },
  customers: {
    theCustomerListCouldntBeLoaded:
      "No se ha podido cargar la lista de clientes. Inténtalo de nuevo en un momento.",
    savedChangesTo: "Se han guardado los cambios de {customerName}.",
    added: "Se ha añadido {customerName}.",
    theresAlreadyACustomerWithThat: "Ya hay un cliente con ese nombre.",
    pleaseGiveTheCustomerAName: "Pon un nombre al cliente.",
    forgetSAddressEmailAndPhone:
      "¿Olvidar la dirección, el correo y el teléfono de {name}? Las facturas ya emitidas conservan sus datos, como exige la ley.",
    thoseContactDetailsCouldntBeForgotten:
      "No se han podido olvidar esos datos de contacto. Inténtalo de nuevo.",
    forgotSContactDetails: "Se han olvidado los datos de contacto de {name}.",
    deletePermanentlyTheyHaveNoInvoices:
      "¿Eliminar {name} para siempre? No tiene facturas, envíos ni pasaportes fitosanitarios.",
    thisCustomerHasInvoicesConsignmentsOr:
      "Este cliente tiene facturas, envíos o pasaportes fitosanitarios, así que no se puede eliminar. Usa Olvidar datos de contacto.",
    thatCustomerCouldntBeDeletedJust:
      "No se ha podido eliminar ese cliente. Inténtalo de nuevo.",
    deleted: "Se ha eliminado {name}.",
    customer: "Cliente",
    address: "Dirección",
    email: "Correo",
    phone: "Teléfono",
    vatNumber: "número de IVA",
    change: "Cambiar {name}",
    customers: "Clientes",
    addACustomer: "Añadir un cliente",
    loadingCustomers: "Cargando clientes…",
    changeTheCustomer: "Cambiar el cliente",
    name: "Nombre",
    saveChanges: "Guardar cambios",
    addThisCustomer: "Añadir este cliente",
    privacyAndRemoval: "Privacidad y eliminación",
    forgettingClearsThisCustomersAddressEmail:
      "Olvidar borra la dirección, el correo y el teléfono de este cliente, pero conserva lo que ya se imprimió en facturas y pasaportes.",
    forgetContactDetails: "Olvidar datos de contacto",
    deleteCustomer: "Eliminar cliente",
    findACustomer: "Buscar un cliente",
    namePhoneOrEmail: "Nombre, teléfono o correo",
    emptyTitle: "Todavía no hay clientes.",
    emptyBody:
      "Añade los negocios a los que facturas o envías UK Plant Passports.",
    addFirstCustomer: "Añadir tu primer cliente",
    noCustomersMatchThatSearch: "Ningún cliente coincide con esa búsqueda.",
    vat: "IVA {vatNumber}",
    customers2: "clientes",
  },
  purchaseCorrection: {
    thisSupplierInvoiceHasBeenChanged:
      "Esta factura de proveedor se ha cambiado o anulado desde que la abriste, así que tus cambios no se han guardado. Búscala en la lista y elige Cambiar otra vez si todavía hay que corregirla.",
    keepSuppliesThatAreInUse:
      "Conserva en esta factura de proveedor el material que se está usando.",
    aBatchHasJustBeenStarted:
      "Se acaba de empezar un lote con un artículo que has quitado, así que tus cambios no se han guardado. Elige Cancelar y luego Cambiar otra vez para ver qué artículos tienen lotes.",
    aBatchHasJustBeenStarted2:
      "Se acaba de empezar un lote con un artículo que has pasado a material, así que tus cambios no se han guardado. Vuelve a ponerlo como semillas o plantas y guarda otra vez.",
    aBatchHasJustBeenStarted3:
      "Se acaba de empezar un lote con esta factura de proveedor, así que no se pueden cambiar el proveedor ni la fecha. Déjalos como estaban y guarda otra vez.",
    seedFromAnItemYouRemoved:
      "Ya se han sembrado semillas de un artículo que has quitado, así que tus cambios no se han guardado. Deja ese artículo en la factura y guarda otra vez.",
    seedFromAnItemYouChanged:
      "Ya se han sembrado semillas de un artículo que has dejado de marcar como semillas, así que tus cambios no se han guardado. Vuelve a ponerlo como semillas y guarda otra vez.",
    seedFromThisSupplierInvoiceHas:
      "Ya se han sembrado semillas de esta factura de proveedor, así que no se pueden cambiar el proveedor ni la fecha. Déjalos como estaban y guarda otra vez.",
    seedFromAnItemOnThis:
      "Ya se han sembrado semillas de un artículo de esta factura de proveedor, así que la cantidad no puede ser menor que los sobres ya usados.",
    theseChangesSeemToHaveBeen:
      "Parece que estos cambios ya se enviaron con otros datos, así que no se han guardado otra vez. Busca la factura en la lista y elige Cambiar otra vez si todavía hay que corregirla.",
    thisSupplierInvoiceCouldntBeChanged:
      "No se ha podido cambiar esta factura de proveedor porque algo en ella ha cambiado mientras tanto. Búscala en la lista e inténtalo de nuevo.",
  },
  invoiceDraft: {
    unsure: "Dudoso",
    theItemsAddUpToBefore:
      "Los artículos suman {found} sin IVA, pero la factura dice {printed}. Compruébalos.",
    theVatOnTheItemsComes:
      "El IVA de los artículos suma {found}, pero la factura dice {printed}. Comprueba el tipo de IVA de cada artículo.",
    theItemsComeToWithVat:
      "Los artículos suman {found} con IVA, pero el total de la factura es {printed}. Compruébalos.",
    aDiscountOfOnTheInvoice:
      "Se ha descontado de los artículos, en proporción, un descuento de {found} que hay en la factura.",
    theInvoiceShowsADiscountOf:
      "La factura muestra un descuento de {found}, que es más de lo que cuestan los artículos, así que no se ha aplicado. Comprueba los costes.",
    theDiscountsOnTheItemsAdd:
      "Los descuentos de los artículos suman {found}, pero la factura dice {printed}. Comprueba el coste de cada artículo.",
    theTableOfItemsCouldntBe:
      "No se ha encontrado la tabla de artículos en la factura, así que se han sacado línea a línea. Compruébalos con cuidado.",
    scannedPagesOfThisInvoiceCouldnt: {
      one: "No se ha podido leer 1 página escaneada de esta factura, así que faltan sus artículos. Añádelos a partir de la factura.",
      other:
        "No se han podido leer {count} páginas escaneadas de esta factura, así que faltan sus artículos. Añádelos a partir de la factura.",
    },
    onlyTheFirstPartOfThis:
      "Solo se ha enviado al modelo de IA la primera parte de este PDF tan largo. Comprueba si faltan artículos del final de la factura.",
    somethingOnTheInvoiceDidntAdd:
      "Algo en la factura no cuadraba. Comprueba bien los artículos.",
    theQuantityAndPriceOnThe:
      "La cantidad y el precio de la factura no dan este coste. Compruébalo.",
    theCostOfThisItemCouldnt:
      "No se ha podido leer el coste de este artículo. Escríbelo a partir de la factura.",
    theVatForThisItemCouldnt:
      "No se ha podido leer bien el IVA de este artículo. Comprueba su tipo de IVA.",
    pleaseCheckThisItemAgainstThe: "Compara este artículo con la factura.",
    itemsNeedChecking: {
      one: "Hay que comprobar 1 artículo.",
      other: "Hay que comprobar {count} artículos.",
    },
    thisMatchesTheInvoicesTotal: "Coincide con el total de la factura.",
    theInvoicesTotalIsWithOf:
      "El total de la factura es {total}, con {vat} de IVA.",
    theInvoicesTotalIs: "El total de la factura es {total}.",
    noItemsCouldBeFoundIn:
      "No se ha encontrado ningún artículo en esa factura. Escríbelos a mano.",
    itemsHaveBeenFilledInFrom: {
      one: "Se ha rellenado 1 artículo a partir de la factura. Compáralo con ella antes de guardar. Puedes cambiar, añadir o quitar lo que quieras.",
      other:
        "Se han rellenado {count} artículos a partir de la factura. Compáralos con ella antes de guardar. Puedes cambiar, añadir o quitar lo que quieras.",
    },
    eachItemsVatRateIsThe: {
      one: "Su tipo de IVA es el que coincide con el IVA de la factura.",
      other:
        "El tipo de IVA de cada artículo es el que coincide con el IVA de la factura.",
    },
    eachItemsVatIsAtThe: {
      one: "Su IVA está al tipo general. Cámbialo si la factura muestra otro.",
      other:
        "El IVA de cada artículo está al tipo general. Cámbialo en los artículos donde la factura muestre otro.",
    },
    n1ItemIsMarkedAsSundries:
      "1 artículo está marcado como material y no como semillas o plantas, así que no dará un lote.",
    itemsAreMarkedAsSundriesRather:
      "{sundries} artículos están marcados como material y no como semillas o plantas, así que no darán lotes.",
    theSupplierIsSetToFrom:
      "El proveedor es {supplierChosen}, según el nombre de la factura.",
    theInvoiceLooksAsIfIts:
      "Parece que la factura es de {supplierName}, que aún no está entre tus proveedores. Puedes añadirlo aquí mismo o elegir otro.",
  },
  vatRates: {
    standard: {
      set: "{who} fijó el tipo general en el {to} % el {day}.",
      again:
        "{who} volvió a cambiar el tipo general el {day}, del {from} % al {to} %.",
      changed:
        "El tipo general era del {from} % hasta el {until}. {who} lo cambió al {to} % el {day}.",
    },
    reduced: {
      set: "{who} fijó el tipo reducido en el {to} % el {day}.",
      again:
        "{who} volvió a cambiar el tipo reducido el {day}, del {from} % al {to} %.",
      changed:
        "El tipo reducido era del {from} % hasta el {until}. {who} lo cambió al {to} % el {day}.",
    },
  },
  groupedLineWarning: {
    thisLooksLikeAGroupedLine:
      "Parece una línea agrupada y no una sola planta o variedad de semilla. Escribe cada variedad en su propia línea para que Hortiplanner siga bien la siembra, las pérdidas y los UK Plant Passports.",
  },
} as const;
