export const production = {
  layouts: {
    list: "Lista",
    cards: "Tarjetas",
    table: "Tabla",
  },
  plantCategories: {
    Annual: "Anual",
    Biennial: "Bienal",
    Perennial: "Vivaz",
    Vegetable: "Hortaliza",
    Herb: "Aromática",
    Fruit: "Frutal",
    Climber: "Trepadora",
    Shrub: "Arbusto",
    Tree: "Árbol",
    Bulb: "Bulbosa",
    Grass: "Gramínea",
    Alpine: "Alpina",
  },
  purchaseLineKinds: {
    Seed: "Semilla",
    Plants: "Plantas",
    Sundries: "Material vario",
  },
  archive: {
    refusalHasPlaces: {
      one: "Todavía tiene una ubicación dentro. Muévela o deja de usarla primero.",
      other:
        "Todavía tiene {count} ubicaciones dentro. Muévelas o deja de usarlas primero.",
    },
    refusalHasSeedStock: {
      one: "Todavía guarda semilla. Mueve primero esa semilla a otro sitio en Almacén de semillas.",
      other:
        "Todavía guarda {count} sobres de semillas. Muévelos primero a otro sitio en Almacén de semillas.",
    },
    refusalHasTrays: {
      one: "Todavía tiene una bandeja. Muévela primero a otro sitio.",
      other: "Todavía tiene {count} bandejas. Muévelas primero a otro sitio.",
    },
    confirmStopUsing:
      "¿Dejar de usar {name}? Ya no se ofrecerá, pero se conserva todo lo registrado y puedes recuperarlo.",
    cannotStopYet: "Todavía no puedes dejar de usar {name}. {reason}",
    failed: "No ha funcionado. Inténtalo de nuevo.",
    noLongerUsedHeading: "Ya no se usa",
    restoreConflict:
      "Ya hay una entrada activa con ese nombre. Cámbiale el nombre o deja de usarla antes de recuperar esta.",
    restoreParentArchived:
      "Esta ubicación está dentro de otra que ya no se usa. Recupera primero aquella a la que pertenece.",
    restoreFailed: "No se ha podido recuperar. Vuelve a intentarlo.",
    restoring: "Recuperando…",
    useAgain: "Volver a usar",
    nothingHere: "Ahora mismo no hay nada aquí.",
    hideThese: "Ocultar estas",
    showArchived: "Ver las que ya no se usan",
  },
  packetPhoto: {
    limitReached: "Puede que ya haya 30 fotos. Quita una antes de añadir otra.",
    chooseSmaller: "Elige una foto JPEG, PNG o WebP más pequeña.",
    saveFailed: "No se ha podido guardar la foto. Vuelve a intentarlo.",
  },
  entryPhotos: {
    saveFailed: "No se ha podido guardar. Elige una foto.",
    confirmRemove: "¿Quitar esta foto?",
    removeFailed: "No se pudo eliminar esa foto.",
    altPot: "La maceta",
    altPlace: "La ubicación",
    removePhoto: "Quitar foto",
    askAboutPhoto: "Preguntar sobre la foto {index} de {total}",
    addPhoto: "Añadir una foto",
  },
  timelinePlace: {
    photoFrom: "Foto de {name}",
    enlargePhoto: "Ampliar la foto de {path}",
    placePhotoAlt: "Foto de la ubicación {path}",
    mapPositionAlt: "Posición de {path} en el mapa del vivero",
    photoDialogLabel: "Foto de {path}",
    fullPhotoAlt: "Foto completa de {path}",
  },
  seedPacketVisual: {
    viewDetailsFor: "Ver detalles de {title}",
    addPhoto: "Añadir una foto",
  },
  lifecycles: {
    title: "Producción",
    helpTopic: "Producción",
    helpText:
      "Estas son todas las plantas que cultivas. Elige una para ver lo que se ha hecho y registrar más.",
    addInvoiceOrSeed: "Añadir factura o semilla",
    addSeedOrBatch: "Añadir semilla o lote",
    placeArchivedNotice:
      "Esa ubicación ya no está en uso, así que se muestran todas las ubicaciones.",
    loadFailed:
      "No se han podido cargar los ciclos de cultivo. Vuelve a intentarlo en un momento.",
    detailNotFound: "No se ha encontrado ese ciclo de cultivo.",
    detailLoadFailed:
      "No se ha podido cargar ese ciclo de cultivo. Vuelve a intentarlo.",
    placesLoadFailed:
      "No se han podido cargar las ubicaciones, así que el filtro por ubicación no está disponible todavía.",
    loadingProduction: "Cargando producción…",
    loadingTimeline: "Cargando el ciclo de cultivo…",
    backToPlace: "Volver a {place}",
    thePlaceFallback: "la ubicación",
    toolsLabel: "Herramientas de producción",
    toolTrays: "Bandejas y trabajo en lote",
    toolSeedStore: "Almacén de semillas",
    toolTrace: "Rastrear un lote",
    toolRegister: "Registro fitosanitario",
    searchLabel:
      "Buscar por planta, referencia de factura, lote o número de bandeja",
    searchPlaceholder: "Planta, lote o bandeja",
    placeFilterLabel: "Ubicación",
    allPlaces: "Todas las ubicaciones",
    missingDetailsCount: "Datos faltantes ({count})",
    missingDetailsHelpTopic: "Datos faltantes",
    showingFinished: "Con los terminados",
    includeFinished: "Incluir terminados",
    stageFilterGroupLabel: "Filtrar por fase del cultivo",
    stageFilters: {
      all: "Todos",
      seed: "Almacén de semillas",
      sown: "Sembrado",
      germinated: "Germinado",
      growing: "Cultivo",
      ready: "Listo",
      sold: "Vendido",
    },
    stages: {
      SeedStore: "Almacén de semillas",
      Sown: "Sembrado",
      Germinated: "Germinado",
      Growing: "Cultivo",
      Ready: "Listo para vender",
      Sold: "Vendido",
      Finished: "Agotado",
    },
    badges: {
      onPlantHealthHold: "En retención fitosanitaria",
      ownSavedSeed: "Semilla propia",
      detailsCompletePassport: "Datos completos para un pasaporte",
      knowWhereFrom: "Sabemos de dónde vino",
      seedPacketNotKnown: "Sobre de semillas desconocido",
      noSupplierInvoiceYet: "Aún sin factura de proveedor",
      originMissing: "Falta el país de origen",
      needsReceivedPassport: "Falta el pasaporte recibido",
      needsSeedPassport: "Falta el pasaporte de la semilla",
    },
    gaps: {
      addSupplierInvoice: "Añade la factura del proveedor",
      sayWhereFrom: "Indicar de dónde vino",
      sayWhichSeedPacket: "Indica de qué sobre de semillas salió",
    },
    openSeeHistory: "Ver historial",
    openBatch: "Abrir lote",
    openBatches: "Lotes abiertos",
    notSownYet: "Sin sembrar todavía",
    notCountedYet: "Sin contar todavía",
    noPlantsLeft: "No quedan plantas",
    plantsCount: {
      one: "{count} planta",
      other: "{count} plantas",
    },
    atLeastPlants: {
      one: "Al menos {count} planta",
      other: "Al menos {count} plantas",
    },
    placeAndMore: {
      one: "{where} y 1 ubicación más",
      other: "{where} y {count} ubicaciones más",
    },
    andMorePlaces: {
      one: "Y 1 ubicación más.",
      other: "Y {count} ubicaciones más.",
    },
    traysCount: {
      one: "{count} bandeja",
      other: "{count} bandejas",
    },
    batchesCount: {
      one: "{count} lote",
      other: "{count} lotes",
    },
    elapsedDay: "Día {days}",
    stops: {
      bought: "Comprado",
      origin: "Origen",
      missing: "Falta",
      invoiceLinked: "Factura vinculada",
      recorded: "Registrado",
      seedStore: "Almacén de semillas",
      started: "Inicio",
      matchPlant: "Asociar planta",
      addOrigin: "Añadir origen",
      inSeedStore: "En el Almacén de semillas",
      checkPacket: "Revisar sobre",
      checkBalance: "Revisar saldo",
      sown: "Sembrado",
      notYet: "Todavía no",
      germinated: "Germinado",
      growing: "Cultivo",
      livePlus: "{count}+ vivas",
      liveCount: {
        one: "{count} viva",
        other: "{count} vivas",
      },
      notCounted: "No contado",
      finished: "Agotado",
      lostCount: {
        one: "{count} perdida",
        other: "{count} perdidas",
      },
      noLivePlants: "Sin plantas vivas",
      sold: "Vendido",
      soldCount: {
        one: "{count} vendida",
        other: "{count} vendidas",
      },
      noneYet: "Ninguna todavía",
    },
    fewerColumns: "Menos columnas",
    moreColumns: "Más columnas",
    layoutGroupLabel: "Vista",
    layoutHelpTopic: "las vistas de Producción",
    placeScopeNote:
      "Se muestran los cultivos de {place} y de las ubicaciones de dentro.",
    showEveryPlace: "Ver todas las ubicaciones",
    emptyFiltered: "Nada coincide con esos filtros.",
    emptyNone:
      "Todavía no crece nada. Aquí aparecerá todo lo que siembres, saques de esqueje o compres.",
    clearFilters: "Quitar filtros",
    startBatch: "Empezar un lote",
    tableCaption: "Todos los cultivos, uno por fila",
    columns: {
      plant: "Planta",
      growingNow: "En cultivo ahora",
      stage: "Fase",
      where: "Dónde",
      details: "Datos",
      detailsTooltip: "Ordena primero los lotes que hay que revisar.",
      seedLeft: "Semilla que queda",
      lastWork: "Último trabajo",
      supplier: "Proveedor",
      germinated: "Germinado",
      sold: "Vendido",
      lost: "Pérdida",
      batches: "Lotes",
      trays: "Bandejas",
      invoice: "Factura",
      unitCost: "Coste unitario",
      totalCost: "Coste total",
      started: "Empezadas",
      traysAndBatches: "Bandejas y lotes",
    },
    notCounted: "No contado",
    noneYet: "Ninguna todavía",
    notKnown: "Desconocido",
    whereGrowingDesktop: "Dónde crece {title}",
    whereGrowingPhone: "Todas las ubicaciones donde crece {title}",
    soldCountText: {
      one: "{count} vendida",
      other: "{count} vendidas",
    },
    hideDetails: "Ocultar los detalles",
    moreDetails: "Más detalles",
    invoiceRef: "Factura {ref}",
    lotRef: "Lote {ref}",
    seedPacketHeading: "Sobre de semillas",
    linkedInvoice: "Factura vinculada",
    startedFallback: "Empezadas",
    costHeading: "Coste",
    supplierAndInvoice: "Proveedor y factura",
    supplierHeading: "Proveedor",
    invoiceHeading: "Factura",
    originHeading: "Origen",
    lastWorkOn: "Último trabajo {day}",
    needsPlantMatch: "Falta asociar una planta",
    sowByDate: "Sembrar antes del {date}",
    batchesHeading: "Lotes",
    germinatedHeading: "Germinado",
    growingNowHeading: "En cultivo ahora",
    seedStoreHeading: "Almacén de semillas",
    unitCostHeading: "Coste unitario",
    soldSlashLost: "Vendidas / Perdidas",
    moreChips: "+{count} más",
    soldAndLost: "{sold} vendidas, {lost} perdidas",
    howFarLabel: "Hasta dónde ha llegado",
    detailsMissingSr: ", faltan datos",
    cropsNoun: "cultivos",
    showMoreLabel: "Ver más",
  },
  timeline: {
    lookups: {
      places: "ubicaciones",
      suppliers: "proveedores",
      parentBatches: "lotes de origen",
      plants: "plantas",
      loadFailed:
        "No se han podido cargar {missing}, así que quizá falten opciones. Vuelve a intentarlo.",
    },
    archivedPlant: "Planta archivada",
    passportRequestFallback: "these plants",
    passportRequestLot: " (lot {ref})",
    passportRequestMessage:
      "Hello, please could you send the UK Plant Passport (Parts A to D) for {what}{ref}? We need it for our APHA plant health records.",
    copied: "Copiado.",
    copyFailed:
      "No se ha podido copiar automáticamente. Selecciona y copia el texto de arriba.",
    passportAskedSaved:
      "Guardada la fecha en que preguntaste al proveedor. Registra aquí el pasaporte cuando llegue.",
    passportPhytoSaved: "Certificado fitosanitario {number} guardado.",
    passportAskedError: "Comprueba la fecha en que preguntaste al proveedor.",
    passportFieldsError:
      "Comprueba el proveedor, la fecha de recepción y las partes A, B y D del pasaporte.",
    passportConfirmCopiedError:
      "Marca la casilla para confirmar que has copiado estos datos de la etiqueta del pasaporte fitosanitario del proveedor.",
    passportRecorded: "Se ha registrado el pasaporte recibido de la semilla.",
    passportGenericError:
      "Comprueba el proveedor, la fecha de recepción y las partes del pasaporte (A, B y D son obligatorias).",
    balanceAlreadyConfirmed:
      "La cantidad de este sobre de semillas ya está confirmada.",
    balanceInvalid: "Comprueba la cantidad que queda y las semillas por sobre.",
    balanceSaveFailed:
      "No se ha podido guardar esa cantidad. Vuelve a intentarlo.",
    balanceEmptySaved: "Sobre de semillas marcado como vacío y terminado.",
    balanceConfirmedAs: "Cantidad que queda confirmada: {amount}.",
    describeSeedError: "Describe la semilla.",
    positiveStartingAmountError: "Escribe una cantidad inicial mayor que cero.",
    wholeNumberInvoiceSyncError:
      "Las cantidades de una factura vinculada deben ser sobres enteros. Escribe un número entero o desmarca la opción de actualizar la factura.",
    seedSavedAndSynced:
      "Se han guardado los datos del sobre y la cantidad de la factura vinculada.",
    seedSaved: "Se han guardado los datos del sobre de semillas.",
    undoInputFailed: "No se ha podido deshacer este uso. Vuelve a intentarlo.",
    undoInputDone: "Este uso se ha deshecho.",
    undidEvent: "Se ha deshecho «{headline}».",
    costAmountPositiveError: "Escribe una cantidad mayor que cero.",
    seedSetAsideCostError:
      "Esta semilla se quitó de las existencias al cambiar o anular su línea de la factura de proveedor, o al marcarla como ajena al vivero, así que no se le puede poner un coste.",
    checkAmountAndDateError: "Comprueba el importe y la fecha.",
    seedCostSaved: "Coste del sobre de semillas guardado.",
    containerNoLivePlants:
      "Este recipiente ya no tiene plantas vivas de ese lote.",
    wholeNumberError: "Escribe un número entero válido.",
    countRecordFailed: "No se ha podido registrar ese recuento.",
    countUpdated: "Cantidad de {container} actualizada a {count}.",
    thisContainerFallback: "este recipiente",
    lossRecordFailed:
      "No se ha podido registrar esa pérdida. Comprueba que la cantidad no supere las plantas del recipiente.",
    lossRecordedUncountedAll:
      "Pérdida registrada (todas las plantas) en {container}.",
    lossRecordedUncountedSome:
      "Pérdida registrada (algunas plantas) en {container}.",
    lossRecordedCounted: "Pérdida de {count} registrada en {container}.",
    extraCostPositiveError: "Escribe un coste mayor que cero.",
    extraCostDescribeError: "Describe de qué era este coste.",
    extraCostRecordFailed: "No se ha podido registrar ese coste.",
    extraCostAdded: "Coste añadido a este ciclo de cultivo.",
    inlineMissingPlant: "Aún sin asociar a una planta de tu lista.",
    inlineMissingOrigin: "Falta el país de origen.",
    actionMatchPlant: "Asociar planta",
    actionSetOrigin: "Indicar origen",
    actionSayWhereFrom: "Indicar de dónde vino",
    actionSayWhichSeedPacket: "Indica de qué sobre de semillas salió",
    ownSeedAlreadyRecorded:
      "La procedencia de esta semilla ya estaba registrada, así que se ha actualizado la página.",
    ownSeedFailed:
      "No se ha podido confirmar como semilla propia o sobrante. Vuelve a intentarlo en un minuto.",
    ownSeedConfirmed:
      "Confirmada como semilla propia o sobrante, sin factura de proveedor.",
    editOpenPurchase: "Abrir factura de proveedor",
    editLinkSeedStock: "Añade la factura del proveedor",
    editAdjustStock: "Ajustar existencias",
    editAddCost: "Añadir coste",
    editSeedPacket: "Editar sobre de semillas",
    editSowing: "Editar siembra",
    editBatch: "Editar lote",
    editDetails: "Editar datos",
    stopCompleted: "Completado",
    stopCurrent: "Fase actual",
    stopMissing: "Datos faltantes",
    stopUpcoming: "Por venir",
    stopRecorded: "Registrado",
    backToProduction: "Volver a Producción",
    summaryLabel: "Resumen del ciclo de cultivo",
    savedFromOwnPlants: "Recogida de nuestras propias plantas",
    fromBatch: "Del lote {code}",
    currentlyInSeedStore: "Ahora en el almacén de semillas",
    seedDiscarded: "Semilla desechada",
    packetBalanceNeedsChecking: "Hay que comprobar cuánto queda en el sobre",
    seedBalanceNeedsChecking: "Hay que comprobar cuánta semilla queda",
    leftAmount: "Quedan {amount}",
    leftInSeedStore: "Quedan {amount} en el almacén de semillas",
    seedPacketFinished: "Sobre de semillas terminado",
    seedFinished: "Semilla terminada",
    statSaved: "Recogida",
    statBought: "Comprado",
    statInSeedStore: "En el almacén de semillas",
    statBatches: "Lotes",
    statGrowingNow: "En cultivo ahora",
    statUnmeasured: "Sin medir",
    statLost: "Pérdida",
    statSold: "Vendido",
    statUnitCost: "Coste unitario",
    statTotalCost: "Coste total",
    liveTraysLabel: "Bandejas con plantas vivas",
    workOnTrayUncounted: "Trabajo en {code} (sin contar)",
    workOnTrayAbout: "Trabajo en {code} (unas {count})",
    workOnTrayExact: "Trabajo en {code} ({count})",
    milestoneRailLabel: "Fases del ciclo de cultivo",
    legendOffice: "Oficina y administración",
    legendGrowing: "Cultivo y trabajo del vivero",
    batchFilterLabel: "Filtrar por lote",
    allBatchesCount: "Todos los lotes ({count})",
    batchGrowingOption: "{code} ({count} en cultivo)",
    suppliesRecordedNotice: "Se ha registrado el material usado.",
    unmeasuredSownLead: "Esta semilla se sembró sin registrar cuánta se usó.",
    howMuchIsLeft: "¿Cuánta queda?",
    emptyMarkFinished: "Vacío, marcar como terminado",
    otherAmount: "Otra cantidad",
    amountLeftUnit: "Cantidad que queda ({unit})",
    amountLeftPlaceholder: "p. ej. 0.5",
    approxSeedsPerPacket: "Semillas por sobre, aprox. (opcional)",
    saveBalance: "Guardar cantidad",
    timelineLabel: "Cronología del cultivo",
    dateMissing: "Falta",
    dateOrigin: "Origen",
    viewReceipt: "Ver recibo",
    recordedBy: "Registrado por {actor}",
    undoStepConfirm: "¿Deshacer este paso?",
    confirmUndo: "Sí, deshacer",
    actionNeededLead: "Este paso necesita algo:",
    matchPlantHelpTopic: "asociar una planta",
    ownOrLeftoverSeed: "Semilla propia o sobrante",
    descriptionLabel: "Descripción",
    unitLabel: "Unidad",
    units: {
      Packets: "Sobres",
      Seeds: "Semillas",
      Grams: "Gramos",
    },
    startingAmountLabel: "Cantidad inicial",
    startingAmountConfirmedNote:
      "La cantidad inicial no se puede cambiar después de comprobar lo que queda. Usa Ajustar existencias.",
    startingAmountClosedNote:
      "La cantidad inicial no se puede cambiar cuando la semilla está marcada como terminada o desechada.",
    unitLockedNote:
      "La unidad queda fija cuando ya hay siembras, pero todavía puedes corregir la cantidad inicial de arriba.",
    syncInvoiceCheckbox:
      "Actualizar también la cantidad de la factura vinculada",
    syncInvoiceWholeNumberNote:
      "Escribe un número entero de sobres para actualizar también la cantidad de la factura vinculada.",
    syncInvoiceExplainer:
      "En la factura vinculada solo cambia la cantidad de sobres de esa línea. El total de la línea y el IVA se quedan como se pagaron.",
    linkedCannotOwnSave:
      "La semilla vinculada a una factura de proveedor no se puede marcar como semilla propia.",
    ownSavedPassportNote:
      "La semilla propia no necesita un UK Plant Passport recibido del proveedor.",
    parentBatchLabel: "Lote del que se recogió (opcional)",
    parentBatchNone: "Sin vincular a un lote concreto",
    storagePlaceLabel: "Lugar de almacenamiento",
    notSet: "Sin indicar",
    notListed: "No está en la lista",
    lotOrReferenceLabel: "Lote o referencia",
    seedsPerPacketLabel: "Semillas por sobre",
    packetSaysLabel: "El sobre dice",
    countryOfOriginLabel: "País de origen",
    somewhereElse: "Otro lugar…",
    twoLetterCodeLabel: "Código de país de dos letras",
    notesLabel: "Notas",
    seedChangesFootNote: "Los cambios se guardan en este sobre de semillas.",
    saveSeedDetails: "Guardar datos de las semillas",
    setStockCount: "Poner el recuento",
    recordLoss: "Registrar pérdida",
    uncountedTray: "Bandeja sin contar",
    someOfThem: "Algunas",
    allOfThem: "Todas",
    currentLiveCount: "Vivas ahora",
    plantsLost: "Plantas perdidas",
    reasonLabel: "Motivo",
    recordsAuditableEvent:
      "Registra una nueva entrada verificable en {container}.",
    saveCount: "Guardar recuento",
    amountPoundsLabel: "Importe (£)",
    whatItWasForLabel: "Para qué era",
    extraCostPlaceholder: "p. ej. macetas de 9 cm y sustrato sin turba",
    addsExtraBatchCost: "Suma un coste más del lote al coste unitario.",
    saveCost: "Guardar coste",
    ownSeedConfirmNote:
      "Confirma que esta semilla era propia o sobrante, sin factura de proveedor. Con semilla propia o sobrante, el coste queda en £0.00; con coste desconocido, queda fuera de las cifras de costes y beneficio.",
    savedOrLeftoverZero: "Semilla propia o sobrante (£0)",
    noInvoiceCostUnknown: "Sin factura (coste desconocido)",
    nextRowLabel: "Siguiente",
    liveRowLabel: "Vivas",
    sowFromThisSeed: "Sembrar de esta semilla",
    changeSeedCost: "Cambiar el coste de la semilla",
    setSeedCost: "Poner el coste de la semilla",
    recordReceivedSeedPassport: "Registrar el pasaporte recibido de la semilla",
    unsownNeedsPlantNote:
      "Ahora está en el almacén de semillas. Asóciala a una planta de tu lista ahora o cuando la siembres.",
    unsownReadyToSowNote:
      "Ahora está en el almacén de semillas, lista para sembrar cuando la necesites.",
    costAnswerLabel: "Respuesta sobre el coste",
    costAnswerAmount: "Se pagó un importe",
    costAnswerFree: "No costó nada (semilla propia o regalo)",
    costAnswerNotKnown: "Desconocido",
    dateAcquiredLabel: "Fecha en que llegó",
    amountPaidWithVatLabel: "Importe pagado (£, con IVA)",
    vatRateLabel: "Tipo de IVA",
    vatZero: "Sin IVA (0%)",
    vatStandard: "Tipo general",
    vatReduced: "Tipo reducido",
    regulatedSeedNeedsPassport:
      "Esta semilla regulada necesita un pasaporte fitosanitario del proveedor archivado.",
    didPassportComeLegend:
      "¿Venía un pasaporte fitosanitario con esta semilla?",
    ppModeYes: "Sí, copiarlo de la etiqueta del proveedor",
    ppModeAsked: "No, se lo he pedido al proveedor",
    ppModePhyto:
      "Llegaron con un certificado fitosanitario (importación directa)",
    messageToSupplierLabel: "Mensaje que puedes enviar al proveedor:",
    copyMessage: "Copiar mensaje",
    dateYouAskedLabel: "Fecha en que lo pediste",
    noteOptionalLabel: "Nota (opcional)",
    askedNotePlaceholder: "Correo enviado al departamento de ventas",
    askedStaysOpenNote:
      "Esto queda abierto hasta que llegue el pasaporte y lo registres.",
    phytoNumberLabel: "Número del certificado fitosanitario",
    phytoNumberPlaceholder: "p. ej. NL-PHYTO-2026-88",
    phytoDateLabel: "Fecha del certificado",
    chooseSupplier: "Elegir proveedor",
    dateReceivedLabel: "Fecha de recepción",
    partALabel: "Nombre botánico (Parte A)",
    partBLabel: "Registro del proveedor (Parte B)",
    partBHintNote:
      "Los datos guardados del proveedor muestran {hint} solo como referencia. Copia lo que está impreso en el sobre o en el albarán.",
    partCLabel: "Código de trazabilidad / lote (Parte C, opcional)",
    partDLabel: "País de origen (Parte D)",
    partDPlaceholder: "p. ej. GB",
    partELabel: "Parte E (opcional, si aparece)",
    copiedFromLabelCheckbox:
      "He copiado esto de la etiqueta del pasaporte fitosanitario del proveedor.",
    tickCopiedBeforeSaving:
      "Marca la casilla de arriba para confirmar que has copiado esto de la etiqueta del pasaporte fitosanitario del proveedor antes de guardar.",
    saveDateAsked: "Guardar la fecha",
    saveCertificate: "Guardar certificado",
    savePassport: "Guardar pasaporte",
    matchPlantFootNote:
      "Al asociarlo, este sobre queda vinculado a tu lista de plantas y puedes sembrar de él.",
    savePlantMatch: "Guardar asociación",
    batchLabel: "Lote",
    quickCostPlaceholder: "p. ej. sustrato, macetas o etiquetas",
    recordedOnBatch: "Registrado en el lote {code}.",
    traceThisBatchCode: "Rastrear este lote ({code})",
  },
  newWizard: {
    steps: {
      origin: "Procedencia",
      match: "Asociar plantas",
      sowOrStore: "Sembrar o guardar",
      batchPage: "Página del lote",
    },
    lookups: {
      suppliers: "proveedores",
      plants: "plantas",
      places: "ubicaciones",
      supplierInvoices: "facturas de proveedor",
      loadFailed: {
        one: "No se han podido cargar {missing}, así que quizá falte esa lista. Vuelve a intentarlo.",
        other:
          "No se han podido cargar {missing}, así que quizá falten esas listas. Vuelve a intentarlo.",
      },
    },
    readFailedInitial:
      "No se ha podido leer esa factura automáticamente. Escribe los datos abajo y el archivo se adjuntará igualmente.",
    readFailedReplacement:
      "No se ha podido leer ese archivo de sustitución. Se conservan los datos anteriores de la factura.",
    readFailedExceptionInitial:
      "No se ha podido leer ese archivo de factura. Puedes escribir los datos abajo.",
    archivedPlant: "Planta archivada",
    needOneLineError: "Añade al menos una línea de factura con descripción.",
    invalidQuantityError:
      "Escribe una cantidad mayor que cero para «{description}», o déjala en blanco.",
    invalidNetError: "Escribe un coste sin IVA válido para «{description}».",
    invalidVatError: "Escribe un importe de IVA válido para «{description}».",
    needSupplierError: "Elige un proveedor o escribe el nombre de uno nuevo.",
    supplierAddFailed:
      "No se ha podido añadir ese proveedor. Comprueba el nombre y vuelve a intentarlo.",
    invoiceSaveFailed:
      "No se ha podido guardar esa factura de proveedor. Comprueba la fecha, los importes y las líneas.",
    receiptAttachFailed:
      "La factura se ha guardado, pero no se ha podido adjuntar el recibo. Puedes subirlo más tarde desde Compras.",
    loadStep2AfterReceiptWarn:
      "{warning} No se han podido cargar las líneas de la factura, así que prueba a continuar otra vez.",
    loadStep2Failed:
      "La factura se ha guardado, pero no se han podido cargar sus sobres de semillas y líneas. Prueba a continuar otra vez.",
    allPlantLinesStarted:
      "Todas las líneas de plantas de esa factura ya tienen lotes empezados.",
    invoiceSavedNoLinesAfterWarn:
      "{warning} Añade una línea de semillas o plantas para seguirla en Producción.",
    invoiceSavedNoLines:
      "Factura guardada. Añade una línea de semillas o plantas para seguirla en Producción.",
    seedReloadFailed:
      "No se ha podido cargar ese sobre de semillas. Vuelve a intentarlo.",
    describeSeedError: "Describe el sobre de semillas o la variedad.",
    positiveAmountError: "Escribe una cantidad mayor que cero.",
    seedSaveFailed: "No se ha podido guardar ese sobre de semillas.",
    seedAddedNotice: "Sobre de semillas añadido al Almacén de semillas.",
    commonNameRequired: "Escribe un nombre común para la planta nueva.",
    plantAddFailed: "No se ha podido añadir esa planta (puede que ya exista).",
    plantAddedAndMatched:
      "Planta nueva añadida y asociada a este sobre de semillas.",
    saveMatchFailed:
      "No se ha podido guardar {description}. Comprueba los campos y vuelve a intentarlo.",
    refreshMatchFailed:
      "No se ha podido actualizar el sobre de semillas guardado. Vuelve a intentarlo.",
    savedMultipleSeedPackets: {
      one: "Guardado en Almacén de semillas.",
      other:
        "Se han guardado {count} sobres de semillas en Almacén de semillas.",
    },
    introOwner:
      "Empieza por una factura de proveedor para tener los registros completos, o registra directamente esquejes y semilla propia.",
    introStaff:
      "Añade un sobre de semillas al Almacén de semillas, o empieza esquejes o un lote ahora mismo.",
    stepsLabelOwner: "Pasos para añadir factura o semilla",
    stepsLabelStaff: "Pasos para añadir semilla o lote",
    invoiceSavedHeading: "Factura de proveedor guardada",
    invoiceSavedRetryBody:
      "Tu factura de proveedor ya está guardada, así que sus datos están bloqueados para no crear un duplicado. Carga otra vez sus sobres de semillas y líneas para seguir con el paso 2.",
    retryLoadingStep2: "Cargar otra vez el paso 2",
    backToProduction: "Volver a Producción",
    chooseHowToStartLabel: "Elige cómo empezar este lote",
    uploadOptionTitle: "Subir factura de proveedor",
    uploadOptionBody:
      "Sube un PDF o una foto para leerla automáticamente, o escribe la factura a mano.",
    existingOptionTitle: "Elegir una factura existente",
    existingOptionBody:
      "Elige una factura de proveedor ya guardada en Compras y empieza a cultivar desde ella.",
    noInvoiceOptionTitle: "Empezar sin factura",
    noInvoiceOptionBody:
      "Registra tus propios esquejes, semilla propia o un sobre más antiguo. Puedes vincular una factura de proveedor más adelante.",
    uploadDropzoneTitle: "Subir un PDF o una foto de una factura de proveedor",
    uploadDropzoneBody:
      "Lee el proveedor, la referencia, la fecha, los importes, el número de sobres y los datos de lote para que los compruebes.",
    uploadDropzoneAiNote:
      "Si se lee en este servidor, el archivo no sale de tu vivero. Si se lee con IA, solo se envía esta factura al servicio de IA elegido en Ajustes, y no se guarda nada hasta que lo compruebes.",
    readWithAi: "Leer con IA",
    readOnServer: "Leer en este servidor",
    uploadAndRead: "Subir y leer factura",
    typeYourself: "Escribirla a mano",
    newSupplierOption: "Nuevo proveedor…",
    newSupplierNameLabel: "Nombre del nuevo proveedor",
    newSupplierPlaceholder: "p. ej. Simply Seed",
    invoiceDateLabel: "Fecha de la factura",
    invoiceReferenceLabel: "Número de factura",
    invoiceReferencePlaceholder: "p. ej. SS299422",
    invoiceLinesHeading: "Líneas de la factura",
    addLine: "Añadir línea",
    lineDescriptionPlaceholder: "p. ej. Salvia Piccolo, 100 semillas",
    kindLabel: "Tipo",
    qtyLabel: "Cant.",
    netPoundsLabel: "Neto (£)",
    vatPoundsLabel: "IVA (£)",
    removeLine: "Quitar línea",
    saveAndContinue: "Guardar y continuar",
    totalFooter: "Total: {total} (neto {net} + IVA {vat})",
    totalFooterWithCheck: "Total: {total} (neto {net} + IVA {vat}) · {check}",
    findExistingLabel: "Buscar una factura de proveedor existente",
    findExistingPlaceholder: "Proveedor, número o artículo",
    noMatchingInvoices:
      "No se ha encontrado ninguna factura de proveedor que coincida.",
    invoiceLinesCount: {
      one: "1 línea",
      other: "{count} líneas",
    },
    addSeedToStoreBtn: "Añadir semilla al Almacén de semillas",
    startDirectlyBtn: "Empezar esquejes o un lote directamente",
    seedDescriptionLabel: "Descripción de la semilla",
    seedDescriptionPlaceholder: "Guisante de olor 'Matucana' de semilla propia",
    plantOptionalLabel: "Planta (opcional)",
    matchInStep2: "Asociar en el paso 2",
    amountLabel: "Cantidad",
    lotHelpNote:
      "Copia el número de lote del sobre para poder rastrear la semilla si hay algún problema.",
    originHelpNote:
      "Es donde se cultivaron la semilla o las plantas. Figura en el sobre o en la etiqueta del proveedor.",
    canLinkLaterNote:
      "Puedes vincular una factura de proveedor a este sobre de semillas más adelante, cuando quieras.",
    willBeSavedInSeedStore:
      "Este sobre de semillas se guardará en el Almacén de semillas.",
    ownCuttingsTitle: "Esquejes propios de una planta madre",
    ownCuttingsOwner: "Tomados aquí. No hace falta factura de proveedor.",
    ownCuttingsStaff: "Tomados aquí de una de tus plantas madre.",
    sowStraightAwayTitle: "Sembrar ahora mismo",
    sowStraightAwayOwner:
      "Empieza un lote ahora y vincula después una factura de proveedor si la tienes.",
    sowStraightAwayStaff: "Empieza un lote ahora mismo.",
    boughtInTitle: "Plántulas o plantas compradas",
    boughtInOwner:
      "Registra ahora las plantas compradas y vincula después la factura de proveedor.",
    boughtInStaff: "Registra ahora mismo plántulas o plantas compradas.",
    step2Intro:
      "Asocia cada sobre de semillas a una planta de tu lista y comprueba dónde se guarda, su lote o referencia y su país de origen.",
    matched: "Asociado",
    unmatched: "Sin asociar",
    notMatchedYet: "Todavía sin asociar",
    archivedSuffix: "{name} (archivada)",
    sowByLabel: "Sembrar antes de",
    addNewPlantBtn: "¿No está la planta? Añádela",
    addNewPlantHeading: "Añadir planta nueva a la lista",
    commonNameLabel: "Nombre común",
    varietyOptionalLabel: "Variedad (opcional)",
    botanicalForPassportsLabel: "Nombre botánico (opcional)",
    botanicalPlaceholder: "p. ej. Salvia splendens",
    saveAndMatchPlant: "Guardar y asociar planta",
    backToStep1: "Volver al paso 1",
    step2SavedSeedStatus:
      "Tu sobre de semillas está guardado. Continúa para almacenarlo o sembrarlo.",
    step2SavedInvoiceStatus:
      "Tu factura y los sobres de semillas están guardados. Continúa para almacenarlos o sembrarlos.",
    step3StartImmediately:
      "Empieza un lote ahora mismo. Al guardar, su página se abre sola.",
    chooseAnotherOption: "Elegir otra opción",
    chooseDifferentPlantLine: "Elegir otra línea de plantas",
    storeOrGrowHeading: "¿Guardar o empezar a cultivar ya?",
    storeOrGrowBody:
      "Guarda estos sobres en el almacén de semillas para sembrarlos después, o siembra aquí mismo tu primera bandeja.",
    seedLotSelectLabel: "Semilla para sembrar o abrir",
    seedLotOptionLeft: "{name} (quedan {amount})",
    keepInSeedStoreTitle: "Guardar en el Almacén de semillas",
    keepInSeedStoreBody:
      "Guarda este sobre en el Almacén de semillas para sembrar de él más adelante.",
    sowTrayNowTitle: "Sembrar una bandeja ahora",
    sowTrayNowBody:
      "Registra cuánta semilla siembras, la bandeja y adónde va, y luego abre la página del lote.",
    sowTrayNoneLeftBody:
      "A este sobre no le queda semilla para sembrar. Ábrelo en el Almacén de semillas.",
    mixedInvoiceHeading: "Esta factura también incluye plantas compradas",
    plantLineToStartLabel: "Línea de plantas que empezar",
    startBatchForLine: "Empezar un lote de {description}",
    linkedForPassportsNote:
      "Vinculado automáticamente a tu factura de proveedor guardada.",
    choosePlantLineHeading: "Elige una línea de plantas de esta factura",
    choosePlantLineBody:
      "Elige la línea de plantas sin empezar que quieres registrar ahora como lote nuevo.",
    quantityValue: "Cantidad: {count}",
  },
  seedStock: {
    title: "Almacén de semillas",
    addSeedPacket: "Añadir sobre de semillas",
    loadFailed:
      "No se ha podido cargar el almacén de semillas. Vuelve a intentarlo en un momento.",
    loading: "Cargando el almacén de semillas…",
    notFound: "No se ha encontrado ese sobre de semillas.",
    detailLoadFailed:
      "No se ha podido cargar ese sobre de semillas. Vuelve a intentarlo.",
    lookups: {
      plants: "plantas",
      suppliers: "proveedores",
      places: "ubicaciones",
      parentBatches: "lotes de origen",
      loadFailed:
        "No se ha podido cargar esto: {missing}. Puede que falten opciones.",
    },
    units: {
      packet: {
        one: "sobre",
        other: "sobres",
      },
      seed: {
        one: "semilla",
        other: "semillas",
      },
      grams: "g",
    },
    amount: {
      packets: {
        one: "{count} sobre",
        other: "{count} sobres",
      },
      seeds: {
        one: "{count} semilla",
        other: "{count} semillas",
      },
      grams: "{count} g",
      checkPacketSuffix: "{base} (revisa el sobre)",
    },
    remaining: {
      checkPacketUpTo: "Revisa el sobre (hasta {amount})",
      checkBalanceUpTo: "Revisa cuánto queda (hasta {amount})",
      noneLeft: "No queda nada",
      left: "Quedan {amount}",
      compactDiscarded: "Descartado",
      compactCheckPacket: "Revisar sobre",
      compactCheckBalance: "Revisar saldo",
      compactFinished: "Agotado",
    },
    statuses: {
      Held: "En existencias",
      PartlySown: "Sembrado en parte",
      UsedUp: "Agotado",
      Discarded: "Descartado",
    },
    checkingReasons: {
      noPlant: "Sin planta asociada",
      needsPassport: "Necesita pasaporte",
      pastSowBy: "Pasada la fecha de siembra",
      sowBySoon: "Hay que sembrar pronto",
      uncertainBalance: "Revisa cuánto queda",
    },
    linkedInvoiceSaysWithRef: "La factura {ref} indica ahora {amount}.",
    linkedInvoiceSaysBare:
      "La factura de proveedor vinculada indica ahora {amount}.",
    updateProblems: {
      ownerOnly:
        "Solo el propietario del vivero puede cambiar la cantidad de la factura de proveedor vinculada.",
      belowUsedAmount:
        "La cantidad inicial no puede ser menor que la semilla ya sembrada ({used}).",
      lotClosed:
        "No se puede cambiar la cantidad inicial de un sobre terminado o desechado.",
      balanceConfirmed:
        "La cantidad inicial no se puede cambiar después de comprobar lo que queda. Usa Ajustar existencias.",
      purchaseSyncRequiresPackets:
        "Solo la semilla que se cuenta en sobres puede cambiar la cantidad de la factura de proveedor vinculada.",
      purchaseQuantityMustBeWhole:
        "Las cantidades de una factura vinculada deben ser sobres enteros.",
      notLinkedToActivePurchase:
        "Este sobre de semillas no está vinculado a ninguna factura de proveedor activa.",
      linkedToPurchase:
        "La semilla vinculada a una factura de proveedor no se puede marcar como semilla propia.",
      ownSavedSeed:
        "La semilla recogida en el vivero no se puede vincular a una factura de proveedor.",
      provenanceCycle:
        "Elige un lote de origen que no venga de este sobre ni de un lote sembrado con él.",
      unitLocked:
        "La unidad no se puede cambiar una vez que se ha sembrado o ajustado la semilla.",
      generic:
        "Revisa la descripción, la cantidad inicial y el código de país.",
    },
    groups: {
      Box: "Caja",
      "Type of plant": "Tipo de planta",
      Supplier: "Proveedor",
      Nothing: "Nada",
      notInBox: "Aún sin caja",
      typeNotKnown: "Tipo desconocido",
      ownSavedSeed: "Semilla propia",
      supplierNotKnown: "Proveedor desconocido",
    },
    movedNotice: {
      one: "La semilla está ahora en {path}.",
      other: "{count} entradas están ahora en {path}.",
    },
    movedReloadFailed:
      "La semilla se ha guardado en su sitio. Vuelve a abrir el almacén de semillas para ver los cambios.",
    saveBadRequest:
      "Revisa la descripción, la cantidad inicial y el código de país.",
    saveFailed: "No se ha podido guardar esa semilla. Vuelve a intentarlo.",
    photoRetryOffline:
      "No se ha podido guardar la foto. Comprueba la conexión y vuelve a intentarlo con la foto.",
    detailReloadOffline:
      "No se han podido cargar los datos. Comprueba la conexión y vuelve a intentarlo.",
    confirmSaveOffline:
      "No hemos podido confirmar que se haya guardado. Comprueba la conexión y vuelve a intentarlo.",
    addSteps: {
      whatSeed: "¿Qué semilla es?",
      storageAndDetails: "Dónde se guarda y datos del sobre",
      originSowByCost: "Origen, fecha de siembra y coste",
      ariaLabel: "Pasos para añadir un sobre de semillas",
    },
    validateDescription: "Escribe una descripción para este sobre de semillas.",
    validateInitialAmount:
      "Escribe una cantidad inicial entre 0.001 y 1,000,000.",
    validateSeedsPerPacket:
      "Escribe un número entero de semillas por sobre o déjalo en blanco.",
    validateOriginCountry:
      "Elige el país de origen o escribe su código de dos letras.",
    validateCost:
      "Escribe un coste mayor que cero con dos decimales como máximo o déjalo en blanco.",
    savedHeading: "Se ha guardado el sobre de semillas.",
    savingPhotoStatus: "Se está guardando la foto del sobre.",
    checkingDetailsStatus: "Espera mientras comprobamos los datos.",
    retryPhoto: "Reintentar la foto",
    openSavedPacket: "Abrir el sobre guardado",
    retrySave: "Volver a guardar",
    continueWithoutPhoto: "Seguir sin la foto",
    backToSeedStore: "Volver al almacén de semillas",
    photoWillBeSaved: "Esta foto se guardará con el sobre de semillas.",
    leaveOutPhoto: "No incluir la foto",
    descriptionPacketLabel: "Descripción (como en el sobre o la factura)",
    descriptionPacketPlaceholder: "Tomate Moneymaker, 250 semillas",
    plantPickerOptionalLabel: "Planta (opcional, se puede asociar después)",
    ownSavedPassportExplainer:
      "La semilla de tus propias plantas no necesita un UK Plant Passport de proveedor. Si cultivas plantas con ella para venderlas, haz los controles fitosanitarios habituales y emite tu propio UK Plant Passport con país de origen GB.",
    howMuchLabel: "¿Cuánta hay?",
    step2OptionalHint:
      "Todo esto es opcional. Añade lo que ponga en el sobre o ve directamente al último paso.",
    storedInOptional: "Guardado en (opcional)",
    supplierOptional: "Proveedor (opcional)",
    seedsPerPacketOptional: "Semillas por sobre (opcional)",
    packetSaysOptional: "Lo que pone en el sobre (opcional)",
    packetSaysPlaceholder: "aprox. 250 semillas",
    lotOptional: "Lote o referencia (opcional)",
    lotPlaceholder: "El número de lote que figura en el sobre",
    lotHelpNote:
      "El número de lote impreso en el sobre te permite rastrear la semilla más adelante.",
    originHelpNote:
      "Dónde se produjo la semilla. Mira el sobre o la etiqueta del proveedor.",
    twoLetterPassportCode: "Código de país de dos letras, como NL",
    costPaidOptional: "Coste pagado (£, opcional)",
    costNothingCheckbox: "No costó nada (semilla propia o regalo)",
    notesOptional: "Notas (opcional)",
    saveSeedPacket: "Guardar sobre de semillas",
    skipDetailsAndSave: "Saltar los detalles y guardar",
    consumablesNeedCount: {
      one: "Hay que contar 1 consumible",
      other: "Hay que contar {count} consumibles",
    },
    searchLabel: "Buscar en el almacén de semillas",
    searchPlaceholder: "Planta, variedad o lote",
    filterGroupLabel: "Filtrar el almacén de semillas",
    filterInStock: "En existencias ({count})",
    filterNeedsChecking: "Por revisar ({count})",
    filterFinished: "Terminados ({count})",
    filterPlaceLabel: "Filtrar por lugar de almacenaje",
    groupByLabel: "Agrupar por",
    layoutHelpTopic: "la lista del almacén de semillas",
    putAwayCount: "Guardar en su sitio ({count})",
    clearSelection: "Quitar la selección",
    emptyNone:
      "Aún no hay sobres en el almacén. Las líneas de semillas que guardes en Compras aparecerán aquí solas, y también puedes añadir sobres a mano.",
    emptyFiltered: "Ningún sobre coincide con esos filtros.",
    entriesNoun: "entradas de semillas",
    rows: {
      groupEntriesCount: {
        one: "1 entrada",
        other: "{count} entradas",
      },
      selectItem: "Seleccionar {title}",
      seedsPerPacket: {
        one: "{count} semilla por sobre",
        other: "{count} semillas por sobre",
      },
      lotPrefix: "Lote {ref}",
      sowByPrefix: "Sembrar antes del {date}",
      ownSavedPill: "Semilla propia",
      passportKeptPill: "Pasaporte archivado",
      notMatchedCalmPill: "Aún sin planta asociada",
      usedOfTotalSown: "Sembrado: {used} de {total}",
      sowFromThis: "Sembrar de aquí",
      seeHistory: "Ver historial",
      plantInfo: "Sobre la planta",
      openDetails: "Abrir detalles",
      putInBox: "Poner en una caja",
      addPhoto: "Añadir una foto",
    },
    detail: {
      usageUnmeasured: "Uso sin medir",
      zeroLeftUsedUp: "Quedan 0 (agotado)",
      leftAmount: "Quedan {amount}",
      twoLetterOriginError: "Escribe el país de origen con dos letras.",
      confirmFinishWithRemaining:
        "¿Marcar este sobre como terminado? Lo que queda ({remaining}) saldrá de las existencias.",
      confirmFinishEmpty:
        "¿Marcar este sobre como terminado? Saldrá de las existencias.",
      confirmDiscard:
        "¿Marcar esta semilla como desechada? Lo que queda se dará de baja y no aparecerá en las existencias.",
      markedFinished: "Marcado como terminado.",
      markedDiscarded: "Marcado como desechado.",
      saveFailed: "No se ha podido guardar ahora mismo. Inténtalo de nuevo.",
      markedEmptyFinished: "Marcado como vacío y terminado.",
      passportDraftLoadFailed:
        "No se han podido cargar los datos del pasaporte recibido. Vuelve a intentarlo.",
      receivedPassportRecorded: "Pasaporte fitosanitario recibido registrado.",
      openPacketPhoto: "Abrir la foto del sobre de {title}",
      goToPacketPhotos: "Ir a las fotos del sobre de {title}",
      remainingHeading: "Queda",
      startedWith: "Al principio: {amount}",
      setAsideVoided:
        "La factura de proveedor vinculada se cambió o se anuló, así que esta semilla sin usar salió de las existencias.",
      setAsideNotForNursery:
        "Esta línea de la factura de proveedor está marcada como ajena al vivero, así que esta semilla sin usar salió de las existencias.",
      voidedClosed:
        "La factura de proveedor vinculada se anuló. Si hace falta, el propietario puede vincular otra factura o añadir un coste en su lugar.",
      voidedOpen:
        "La factura de proveedor vinculada se anuló. La semilla sigue en existencias y, si hace falta, el propietario puede añadir un coste en su lugar.",
      confirmHowMuchLeft: "Confirmar cuánto queda",
      editDetails: "Editar datos",
      changeCost: "Cambiar el coste",
      setCost: "Poner el coste",
      storedInLabel: "Guardado en",
      sourceLabel: "Origen",
      parentBatchLabel: "Lote de origen",
      noneValue: "Ninguno",
      costBreakdown: "{net} + IVA {vat}",
      costFree: "Nada (semilla propia o regalo)",
      adjustBalanceHeading: "Ajustar cuánto queda en el sobre",
      setCostHeading: "Poner el coste del sobre de semillas",
      editDetailsHeading: "Editar los datos del sobre de semillas",
      linkedCannotOwnSave:
        "Este sobre está vinculado a una factura de proveedor, así que no se puede marcar como semilla propia.",
      unitLockedNote:
        "La unidad queda fija una vez que se ha sembrado o ajustado la semilla, pero aún puedes cambiar la cantidad inicial.",
      saveDetails: "Guardar datos",
      plantPassportSectionLabel: "Pasaporte fitosanitario",
      receivedPassportHeading: "Pasaporte fitosanitario recibido",
      phytoCertificatePill: "Certificado fitosanitario",
      passportNeededPill: "Necesita pasaporte",
      checkIfNeededPill: "Mira si hace falta",
      notNormallyNeededPill: "Normalmente no hace falta",
      phytoSummaryDated:
        "Certificado fitosanitario {number} (con fecha {date}).",
      phytoSummaryBare: "Certificado fitosanitario {number}.",
      askedSupplierWithNote:
        "El {date} se pidió al proveedor el pasaporte que falta: {note}.",
      askedSupplierBare:
        "El {date} se pidió al proveedor el pasaporte que falta.",
      receivedLine: "Recibido el {date} · {parts}",
      ownSavedNoPassportNote:
        "La semilla de tus propias plantas no necesita pasaporte recibido de un proveedor. Las plantas que salgan de ella sí necesitan controles fitosanitarios periódicos. Si las vendes a una empresa, o por internet, por teléfono o por correo, llevan tu propio UK Plant Passport con país de origen GB.",
      regulatedSeedNote:
        "Esta especie está en la lista de semillas reguladas de GB. Registra aquí el pasaporte fitosanitario del proveedor y cada lote que siembres con ella lo heredará.",
      needsReviewSeedNote:
        "No podemos saber si esta semilla necesita un UK Plant Passport. Pregunta al proveedor.",
      notNormallyNeededNote:
        "Esta semilla normalmente no necesita un UK Plant Passport.",
      recordReceivedPassport: "Registrar pasaporte recibido",
      chooseSupplierEllipsis: "Elige un proveedor…",
      partALabel: "Parte A (nombre botánico)",
      partAPlaceholder: "Solanum lycopersicum",
      partBLabel: "Parte B (registro del proveedor)",
      partBPlaceholder: "UK-12345",
      partCLabel: "Parte C (código de trazabilidad)",
      partCPlaceholder: "Número de lote",
      partDLabel: "Parte D (país de origen)",
      batchesSownSectionLabel: "Lotes sembrados con esta semilla",
      batchesSownHeading: "Lotes sembrados ({count})",
      noBatchesSownYet: "Aún no se ha sembrado ningún lote con esta semilla.",
      amountNotMeasured: "Cantidad sin medir",
      traceBatch: "Rastrear lote",
      stockHistoryHeading: "Historial de existencias",
      adjMarkedFinished: "Marcado como terminado",
      adjMarkedDiscarded: "Marcado como desechado",
      adjConfirmedLeft: "Confirmado: queda {amount}",
      adjConfirmedGeneric: "Se confirmó cuánto queda",
      adjAdjustedBy: "Ajuste de {delta}",
      finishOrDiscardLabel: "Terminar o desechar el sobre",
      finishedWithPacketHeading: "¿Has acabado con este sobre?",
      finishedWithPacketBody:
        "Saca este sobre de las existencias cuando esté vacío o ya no sirva.",
      markPacketFinished: "Marcar sobre como terminado",
      markAsDiscarded: "Marcar como desechado",
    },
    adjust: {
      reasons: {
        extra: "Apareció otro sobre",
        recount: "Corrección tras contar",
        spilt: "Semilla derramada o dañada",
        other: "Otro motivo",
      },
      belowZeroError:
        "Quieres quitar más semilla de la que queda en este sobre.",
      lotClosedError: "No se puede ajustar un sobre terminado o desechado.",
      saveFailed:
        "No se ha podido guardar el ajuste. Revisa la cantidad y vuelve a intentarlo.",
      positiveAmountError:
        "Escribe una cantidad mayor que cero para el ajuste.",
      addedNotice: "Se ha añadido al almacén de semillas: {amount}.",
      removedNotice: "Se ha quitado del almacén de semillas: {amount}.",
      addStockBtn: "Añadir (+)",
      takeOffBtn: "Quitar (-)",
      amountUnitLabel: "Cantidad ({unit})",
      reasonLabel: "Motivo",
      noteOptionalLabel: "Nota (opcional)",
      notePlaceholder: "Más información sobre este cambio",
      newRemainingBalance: "Lo que quedará:",
      cannotGoBelowZero: "(no puede bajar de 0)",
      confirmFinishText:
        "¿Marcar esta semilla como terminada? Quedará cerrada y no se puede deshacer.",
      confirmDiscardText:
        "¿Marcar la semilla que queda como desechada? Quedará cerrada y no se puede deshacer.",
      markedFinishedDone: "Semilla marcada como terminada.",
      markedDiscardedDone: "Se ha desechado la semilla que quedaba.",
      confirmFinishedBtn: "Sí, terminada",
      confirmDiscardBtn: "Sí, desechar",
      keepOpen: "Dejar abierto",
      markLotFinished: "Marcar como terminada",
      saveAdjustment: "Guardar ajuste",
    },
    photos: {
      heading: "Fotos del sobre",
      helpTopic: "las fotos del sobre",
      fieldSowBy: "Sembrar antes de",
      fieldPacketSays: "Lo que pone en el sobre",
      savedReopen:
        "Se ha guardado el cambio. Vuelve a abrir el sobre para verlo.",
      confirmRemove: "¿Quitar esta foto del sobre? No se puede recuperar.",
      changeFailed:
        "No se ha podido cambiar esa foto. Vuelve a abrir el sobre e inténtalo de nuevo.",
      prepareReadFailed:
        "No se ha podido preparar esta imagen para leerla. Prueba con otra foto.",
      readFailed:
        "No se ha podido leer el sobre. Inténtalo más tarde o escribe los datos a mano.",
      writingUnclear:
        "El texto no se veía bien. Haz una foto más cerca de la cara impresa.",
      fillFailed:
        "La foto está guardada, pero no se han podido añadir los datos. Vuelve a intentarlo o edita el sobre a mano.",
      filledDone: "Se han añadido los datos que faltaban.",
      alreadyFilledDone: "Esos datos ya están rellenos.",
      chooseAnotherPhoto: "Elegir otra foto",
      galleryLabel: "Fotos de este sobre",
      photoNumber: "Foto {index}",
      mainPictureBadge: "· Imagen principal",
      showingSpeciesTitle: "Imagen de la especie",
      showingNurseryPlantTitle: "Foto de la planta del vivero",
      showingSpeciesBody:
        "Esta foto es de la biblioteca de especies y puede no parecerse a tu variedad. Añade una foto de tu sobre para que se vea aquí y en el almacén de semillas.",
      showingNurseryPlantBody:
        "Añade una foto del sobre (por delante o por detrás) para que se vea aquí o para leer los datos que falten.",
      noPhotosTitle: "Aún no hay fotos del sobre",
      noPhotosBody:
        "Añade una foto del sobre por delante o por detrás para que todos lo encuentren rápido en el almacén de semillas.",
      photoLimitNote:
        "Quita una foto antes de añadir otra. Cada sobre puede tener hasta 30 fotos.",
      dialogLabel: "Foto del sobre",
      thisIsMainPicture: "Esta es la imagen principal.",
      checkDetailsNote:
        "Compara estos datos con el sobre. Solo se rellenarán los campos vacíos.",
      printUnclearWarning: "Revísalo con cuidado. El texto no se veía bien.",
      fillMissingDetailsBtn: "Rellenar los datos que faltan",
      noNewDetails: "No había datos nuevos que añadir de esta foto.",
      askCanReadNote:
        "Preguntar a Hortiplanner puede leer esta foto y proponer los datos que faltan. Solo se envía la imagen. Puedes revisar las propuestas antes de guardar.",
      readThisPhoto: "Leer esta foto",
      makeMainPicture: "Usar como principal",
      removeThisPhoto: "Eliminar esta foto",
      closePhoto: "Cerrar la foto",
    },
    putAway: {
      title: "Guardar en su sitio",
      helpTopic: "guardar las semillas en su sitio",
      entriesSelected: {
        one: "1 entrada seleccionada",
        other: "{count} entradas seleccionadas",
      },
      placeConflict:
        "Ese nombre o lugar no está disponible. Revisa dónde va o elige otro nombre.",
      placeAddFailed:
        "No se ha podido añadir el lugar. Revisa el nombre y dónde va.",
      placeAddedReopen:
        "Se ha añadido el lugar. Vuelve a abrir el almacén de semillas para verlo.",
      movePlaceUnavailable:
        "No se ha movido nada. Ese lugar ya no está disponible. Elige otro.",
      moveFailed:
        "No se ha movido nada. Comprueba que todos los sobres siguen en existencias y vuelve a intentarlo.",
      chosenPlaceFallback: "el lugar elegido",
      boxNameLabel: "Nombre de la caja",
      seedStoreNameLabel: "Nombre en el almacén de semillas",
      insideLabel: "Dentro de",
      addThisBox: "Añadir esta caja",
      addThisSeedStore: "Añadir este almacén",
      putInLabel: "Poner en",
      chooseBoxOrPlace: "Elige una caja o un lugar…",
      addBoxBtn: "Añadir una caja",
      addSeedStoreBtn: "Añadir un almacén de semillas",
      addSiteFirst: "Primero añade un terreno en Ubicaciones.",
      putAwayHere: "Guardar aquí",
    },
    linkWizard: {
      steps: {
        pickInvoice: "Elegir factura de proveedor",
        pickLine: "Elegir línea de semillas",
        checkAndLink: "Revisar y vincular",
      },
      chooseInvoiceError: "Elige una factura de proveedor antes de seguir.",
      chooseLineError:
        "Elige la línea de semillas que corresponde antes de seguir.",
      refusals: {
        AlreadyLinked:
          "Este sobre ya está vinculado a una factura de proveedor.",
        SeedStockSetAside:
          "Esta semilla salió del almacén cuando su línea de factura se cambió, se anuló o se marcó como ajena al vivero, así que no se puede vincular a una factura de proveedor.",
        LineAlreadyUsed:
          "El sobre de esa línea de factura ya se ha sembrado o ajustado, así que no se pueden unir.",
        LineHasDirectBatches:
          "Esa línea de factura ya tiene lotes vinculados directamente.",
        PurchaseLineUnavailable: "Esa línea de factura ya no está activa.",
        generic: "No se ha podido vincular este sobre. Vuelve a intentarlo.",
      },
      linkedMergedNotice:
        "Este sobre ya está vinculado a la factura de proveedor, y la entrada duplicada sin usar se ha unido a él.",
      linkedNotice: "Este sobre ya está vinculado a la factura de proveedor.",
      sectionLabel: "Vincular el sobre a una factura de proveedor",
      title: "Vincular a una factura de proveedor",
      subtitle:
        "{description} · Une este sobre a su línea de la factura de proveedor para que conserve el coste, el proveedor y la factura guardada. Las bandejas ya sembradas no cambian.",
      stepsLabel: "Pasos para vincular el sobre",
      loadingInvoices: "Cargando facturas de proveedor…",
      loadInvoicesFailed:
        "No se han podido cargar las facturas de proveedor. Inténtalo de nuevo en un momento.",
      step1Heading: "Elige la factura de proveedor",
      filterInvoicesLabel: "Filtrar facturas de proveedor",
      filterInvoicesPlaceholder: "Proveedor, referencia o semilla",
      noEligibleInvoices:
        "No hay facturas de proveedor con líneas de semillas. Añade primero la factura en Compras.",
      seedLinesCount: {
        one: "1 línea de semillas",
        other: "{count} líneas de semillas",
      },
      step2Heading: "Elige la línea de semillas que corresponde",
      qtyPrefix: "Cant. {qty} · ",
      netPlusVat: "{net} sin IVA + {vat} de IVA",
      netZeroVat: "{net} sin IVA (0% de IVA)",
      willMergeDuplicate:
        " · Se unirán las existencias duplicadas si nadie las ha usado",
      step3Heading: "Revisa antes de vincular",
      factSeedPacket: "Sobre de semillas",
      factSupplierInvoice: "Factura de proveedor",
      factSeedLine: "Línea de semillas",
      seedLineSummary: "{description} ({net} sin IVA)",
      fillMissingCheckbox:
        "Rellenar el proveedor y la referencia de factura de este sobre, si están en blanco, con los datos de la factura.",
      linking: "Vinculando…",
      linkToThisInvoice: "Vincular a esta factura",
    },
  },
  potSizes: {
    title: "Tamaños de maceta",
    loadFailed:
      "No se han podido cargar los tamaños de maceta. Vuelve a intentarlo en un momento.",
    loading: "Cargando los tamaños de maceta…",
    alreadyOnList: "Ese tamaño de maceta ya está en la lista.",
    enterName: "Escribe un nombre.",
    addedNotice: "Se ha añadido {name}.",
    savedAsNotice: "Guardado como {name}.",
    savedCountNotice: "Recuento guardado.",
    enterWholeNumber: "Escribe un número entero.",
    addPotSize: "Añadir un tamaño de maceta",
    costsAndRatesFailed:
      "No se han podido cargar los costes de enmacetado ni el tipo de IVA de hoy. Vuelve a intentarlo.",
    ratesFailed:
      "No se ha podido cargar el tipo general de IVA de hoy, así que no se ve el cálculo con IVA. Vuelve a intentarlo.",
    costsFailed:
      "No se han podido cargar los costes de enmacetado. Vuelve a intentarlo.",
    newPotSizeLabel: "Nuevo tamaño de maceta",
    howManyOptionalLabel: "Cuántas tenemos (opcional)",
    addThisPotSize: "Añadir este tamaño",
    emptyNote:
      "Añade las macetas que usas, por ejemplo 9cm o 2L. Sirven para calcular costes y precios.",
    nameLabel: "Nombre",
    stopUsingLabel: "Dejar de usar {name}",
    stopUsingBtn: "Dejar de usar",
    needsRecount: "Vuelve a contar estas macetas.",
    aboutInStock: "Hay unas {count} en existencias.",
    notCountedYet: "Estas aún no se han contado.",
    exactInStock: "Hay {count} en existencias.",
    howManyLabel: "Cuántas tenemos",
    saveCount: "Guardar recuento",
    countAriaLabel: "Contar {name}",
    countBtn: "Contar",
    renameAriaLabel: "Cambiar el nombre de {name}",
    renameBtn: "Renombrar",
    potSizesNoun: "tamaños de maceta",
    allowance: {
      tooMuch:
        "Es más de lo que Hortiplanner admite por planta. Escribe £999.99 o menos.",
      previewWithVat: "Son {amount} con el IVA al {rate}%.",
      previewBeforeVat: "Son {amount} sin IVA, con el tipo del {rate}%.",
      saveFailed:
        "No se ha podido guardar el coste de enmacetado. Vuelve a intentarlo en un minuto.",
      unchanged: "Ese ya es el importe actual, así que no ha cambiado nada.",
      clearedBack:
        "No se carga nada por enmacetar en {name}, tampoco por lo ya registrado.",
      clearedFromToday:
        "Desde hoy no se carga nada por enmacetar en {name}. Lo registrado antes de hoy conserva su importe.",
      firstAmount:
        "Como es el primer importe de {name}, también se aplica a lo ya registrado.",
      reachesBack:
        "Como {name} no tenía importe antes de hoy, el nuevo también se aplica a lo ya registrado.",
      fromToday:
        "El nuevo importe se aplica desde hoy, incluido lo registrado hoy mismo. Lo anterior conserva su importe.",
      costInputLabel:
        "Lo que cuesta poner una planta en este tamaño, con IVA (£, opcional)",
      helpText:
        "Cuenta la maceta, el sustrato que la llena y la etiqueta. Cada vez que se repican o trasplantan plantas a este tamaño, se carga este importe por planta a su lote. Déjalo vacío para las bandejas de siembra.",
      beforeVatCheckbox: "Este importe es sin IVA.",
      saveBtn: "Guardar coste de enmacetado",
      fetchFailed: "No se ha podido cargar el coste de enmacetado.",
      summarySet:
        "Poner una planta en este tamaño cuesta {withVat} con IVA, es decir, {beforeVat} sin IVA.",
      summaryNothing: "Ahora no se carga nada por enmacetar en este tamaño.",
      summaryUnset:
        "Nadie ha indicado aún cuánto cuesta poner una planta en este tamaño.",
      changeAriaLabel: "Cambiar el coste de enmacetar en {name}",
      setAriaLabel: "Poner el coste de enmacetar en {name}",
      changeBtn: "Cambiar el coste de enmacetado",
      setBtn: "Poner el coste de enmacetado",
    },
    delivery: {
      loadFailed:
        "No hemos podido cargar los tamaños de maceta. Cierra este formulario y vuelve a intentarlo.",
      removeLinkFailed:
        "No hemos podido quitar este vínculo. Actualiza la factura de proveedor y vuelve a intentarlo.",
      addSizeFailed:
        "Revisa el nombre del tamaño. Si ya existe, elígelo en la lista o recupéralo en el almacén de semillas.",
      linkFailed:
        "No hemos podido vincular estas macetas. Revisa la factura de proveedor y el tamaño.",
      removeHeading: "¿Quitar el vínculo de las macetas?",
      addHeading: "Añadir a Tamaños de maceta",
      removeExplainer:
        "Se quita el vínculo con {name} y se descuentan las macetas añadidas desde el último recuento. Los recuentos posteriores y los lotes quedan como están.",
      potSizeLabel: "Tamaño de maceta",
      choosePotSize: "Elige un tamaño de maceta",
      addNewSize: "Añadir un tamaño nuevo",
      newSizePlaceholder: "9 cm",
      numberOfPotsLabel: "Número de macetas que añadir (opcional)",
      numberOfPotsHint:
        "Escribe macetas sueltas. Para dos paquetes de 50, escribe 100. Déjalo en blanco para vincular la factura sin cambiar las existencias, por ejemplo si ya has contado las macetas.",
      afterDeliveryExact: {
        one: "Después de la entrega tendrás {count} maceta de este tamaño.",
        other: "Después de la entrega tendrás {count} macetas de este tamaño.",
      },
      afterDeliveryAbout: {
        one: "Después de la entrega tendrás más o menos {count} maceta de este tamaño.",
        other:
          "Después de la entrega tendrás unas {count} macetas de este tamaño.",
      },
      fromEmptyCheckbox:
        "No teníamos macetas de este tamaño antes de esta entrega.",
      recordDeliveryHint:
        "Registraremos la entrega. Cuenta todas las macetas de este tamaño en el almacén de semillas cuando sepas cuántas hay.",
      removeLinkBtn: "Quitar vínculo",
      addPotsBtn: "Añadir macetas a existencias",
      linkPotSizeBtn: "Vincular tamaño de maceta",
    },
  },
  consumables: {
    title: "Consumibles",
    helpTopic: "los consumibles",
    helpText:
      "Registra en Producción lo que gastas en un lote. Un recuento nuevo aquí sustituye la estimación. Para traer material de una factura, elige «Añadir a Consumibles» junto a una línea de material vario en Facturas de proveedor.",
    addConsumable: "Añadir material",
    loadFailed: "No hemos podido cargar los consumibles. Vuelve a intentarlo.",
    loading: "Cargando los consumibles…",
    confirmStopUsing:
      "¿Dejar de usar {name}? Podrás recuperarlo más adelante entre los artículos que ya no usas.",
    saveFailed: "No hemos podido guardar ese cambio. Vuelve a intentarlo.",
    purchasesNote:
      "Para traer material de una factura, elige «Añadir a Consumibles» junto a una línea de material vario.",
    openSupplierInvoices: "Abrir Facturas de proveedor",
    showStoppedCheckbox: "Ver lo que ya no usamos",
    needsCount: "Hay que contarlo",
    aboutAmount: "Unos {amount} {unit}",
    exactAmount: "{amount} {unit}",
    amountInStockLabel: "Cantidad en existencias ({unit})",
    saveCount: "Guardar recuento",
    useAgain: "Volver a usar",
    countAriaLabel: "Contar {name}",
    moreOptionsAriaLabel: "Más opciones para {name}",
    emptyArchived: "No has dejado de usar ningún consumible.",
    emptyActive: "Aún no has añadido ningún consumible.",
    consumablesNoun: "los consumibles",
    batchInputs: {
      potsUnit: "macetas",
      loadFailed:
        "No hemos podido cargar todos los consumibles. Vuelve a intentarlo.",
      saveFailed:
        "No hemos podido registrarlo. Revisa el lote y los consumibles y vuelve a intentarlo.",
      recordSuppliesUsed: "Registrar consumibles usados",
      loadingSupplies: "Estamos cargando los consumibles.",
      batchLabel: "Lote",
      chooseBatch: "Elige un lote",
      whatUsedLabel: "¿Qué has usado?",
      chooseSupply: "Elige un material",
      groupConsumables: "Consumibles",
      groupPotSizes: "Tamaños de maceta",
      amountLabelBare: "Cantidad (opcional)",
      amountLabelWithUnit: "Cantidad ({unit}) (opcional)",
      amountPlaceholder: "Déjalo en blanco si no lo sabes",
      exactCheckbox: "He medido la cantidad exacta.",
      roughHint:
        "Vale con una estimación. Si dejas la cantidad en blanco, marcaremos las existencias para contarlas.",
      ownerCanAddNote:
        "El propietario puede añadir material y macetas en el almacén de semillas.",
      recordUseBtn: "Registrar consumo",
      chooseBatchAndSupplyFirst: "Elige primero un lote y lo que has usado.",
      chooseSupplyFirst: "Elige primero lo que has usado.",
    },
  },
  plants: {
    title: "Plantas",
    plantFallback: "Planta",
    backToPlant: "Volver a {name}",
    backToPlants: "Volver a plantas",
    changePlantCrumb: "Cambiar planta",
    addPlant: "Añadir una planta",
    loadFailed:
      "No se ha podido cargar la lista de plantas. Vuelve a intentarlo en un momento.",
    loading: "Cargando las plantas…",
    potSizesAndVatFailed:
      "No se han podido cargar los tamaños de maceta ni los ajustes de IVA, así que no se ven los precios por tamaño ni los tipos de IVA. Vuelve a intentarlo.",
    potSizesFailed:
      "No se han podido cargar los tamaños de maceta, así que no se ven los precios por tamaño. Vuelve a intentarlo.",
    vatMetaFailed:
      "No se han podido cargar los ajustes de IVA, así que los tipos no se ven junto a cada opción. Vuelve a intentarlo.",
    passportNoteRequired:
      "Semilla regulada: la semilla comprada de esta planta necesita un UK Plant Passport recibido del proveedor. Las plantas vendidas a empresas, o por internet, por teléfono o por correo, siempre necesitan un UK Plant Passport de salida.",
    passportNoteReviewSpecies:
      "Revisar pasaporte de semilla: confirma si la semilla comprada es para sembrar hortalizas y necesita un UK Plant Passport recibido del proveedor. Las plantas vendidas a empresas, o por internet, por teléfono o por correo, siempre necesitan un UK Plant Passport de salida.",
    passportNoteCheckFullName:
      "Revisar pasaporte de semilla: añade el nombre botánico completo para confirmar si la semilla comprada necesita un UK Plant Passport recibido. Las plantas vendidas a empresas, o por internet, por teléfono o por correo, siempre necesitan un UK Plant Passport de salida.",
    passportNoteExempt:
      "La semilla comprada de esta planta no necesita un UK Plant Passport recibido, pero las plantas vendidas a empresas, o por internet, por teléfono o por correo, sí necesitan un UK Plant Passport de salida.",
    vatStandardRate: "El tipo general, {rate}%",
    vatStandardPlain: "El tipo general",
    vatReducedRate: "El tipo reducido, {rate}%",
    vatReducedPlain: "El tipo reducido",
    vatZero: "Sin IVA (tipo cero)",
    alreadyOnList: "Esa planta ya está en la lista.",
    checkNameAndPrices: "Revisa el nombre y los precios.",
    printHeading: "Imprimir",
    benchCardLabel: "Tarjeta de mesa",
    potPlantLabel: "Etiqueta de planta {size}",
    plantLabel: "Etiqueta de planta",
    changeDetailsHeading: "Cambiar los datos de esta planta",
    noLongerGrown: "Ya no se cultiva",
    nativeToUk: "Autóctona del Reino Unido",
    introducedToUk: "Introducida en el Reino Unido",
    aboutThisPlant: "Sobre esta planta",
    growingIt: "Cómo se cultiva",
    legendThePlant: "La planta",
    commonNameLabel: "Nombre común",
    varietyLabel: "Variedad",
    botanicalNameLabel: "Nombre botánico",
    categoryLabel: "Categoría",
    legendGrowing: "Cultivo",
    lookingUpGrowing: "Buscando cómo se cultiva…",
    onlineDetailsUnavailable:
      "Ahora no podemos consultar los datos de plantas en internet. Puedes añadirla igualmente.",
    wikipediaSuggestionsHint:
      "Las casillas marcadas se han rellenado desde Wikipedia. Revísalas antes de añadir la planta.",
    nothingToSuggestHint:
      "No había nada que proponer para esta, así que añade lo que sepas.",
    positionLabel: "Exposición",
    wateringLabel: "Riego",
    hardinessLabel: "Resistencia al frío",
    legendRules: "Normas que se aplican",
    xylellaHostLabel: "Hospedante de Xylella",
    xylellaHelpTopic: "Hospedante de Xylella",
    notMarkedYet: "Aún sin indicar",
    highRiskXylellaNote:
      "Esta planta está en la lista GB de hospedantes de alto riesgo de Xylella fastidiosa.",
    protectedVarietyLabel: "Variedad protegida",
    protectedVarietyHelpTopic: "variedad protegida",
    legendVatWhenSold: "IVA al venderla",
    vatHint:
      "La mayoría de las plantas se venden al tipo general. Pregunta a tu gestoría si no sabes qué tipo corresponde a una planta.",
    vatUnregisteredNote:
      "El vivero no está dado de alta en el IVA, así que no se cobra IVA en las ventas. Aun así puedes elegir el tipo ahora, y se usará si el vivero se da de alta más adelante.",
    legendPrices: "Precios",
    priceForPotLabel: "Precio de {size} (£)",
    saveChanges: "Guardar cambios",
    addThisPlant: "Añadir esta planta",
    findOrAddLabel: "Buscar o añadir una planta",
    allPlantsHeading: "Todas las plantas",
    emptyNone: "Aún no hay plantas. Busca arriba para añadir la primera.",
    pillXylellaHost: "Hospedante de Xylella",
    pillRegulatedSeed: "Semilla regulada",
    pillCheckSeedPassport: "Revisar pasaporte de semilla",
    quickCreate: {
      vatStandardRate: "Tipo general ({rate}%)",
      vatStandardPlain: "Tipo general",
      vatZero: "Sin IVA (tipo cero: hortalizas, fruta y hierbas de cocina)",
      vatReducedRate: "Tipo reducido ({rate}%)",
      vatReducedPlain: "Tipo reducido",
      minThreeLettersError:
        "Escribe al menos tres letras para buscar una especie.",
      detailsWikipedia:
        "Los datos de cultivo son sugerencias de Wikipedia. Revísalos antes de guardar.",
      detailsUnavailable:
        "No se han podido consultar los datos de cultivo en internet. Puedes crear la planta igualmente.",
      detailsSpeciesFilled:
        "Nombre botánico tomado de la lista de especies. Añade las notas de cuidado que quieras conservar.",
      commonNameRequired: "Escribe un nombre común para esta planta.",
      duplicatePlantError:
        "Ya hay una planta con ese nombre común y esa variedad en tu lista. Cierra esta ventana y elígela en el menú de plantas.",
      createFailed:
        "No se ha podido crear la planta. Revisa los campos y vuelve a intentarlo.",
      title: "Crear planta nueva",
      subtitle:
        "Añade esta planta a tu lista sin salir del borrador de la factura de proveedor.",
      lookupSectionLabel: "Búsqueda de especies",
      lookupLabel: "Buscar nombre botánico y notas de cuidado",
      lookupPlaceholder: "Busca por nombre común o botánico…",
      lookingUp: "Buscando…",
      lookUpSpecies: "Buscar especie",
      linkedToPrefix: "Vinculada a",
      clearSpeciesLink: "Quitar la especie vinculada",
      loadingDetails: "Buscando datos de cultivo…",
      lookupOfflineNote:
        "No se han podido consultar las listas de plantas en internet, así que solo se ven las especies guardadas.",
      noSpeciesMatched:
        "Ninguna especie coincide con «{query}». Puedes guardar esta planta a mano más abajo.",
      varietyPlaceholder: "p. ej., Mammoth Mixed",
      botanicalOptionalLabel: "Nombre botánico (opcional)",
      botanicalPlaceholder: "p. ej., Lathyrus odoratus",
      categoryOptionalLabel: "Categoría (opcional)",
      categoryPlaceholder: "p. ej., anual, vivaz, hortaliza",
      vatWhenSoldLabel: "IVA al venderla",
      positionOptional: "Exposición (opcional)",
      wateringOptional: "Riego (opcional)",
      hardinessOptional: "Resistencia al frío (opcional)",
      xylellaHighRiskAuto:
        "Este nombre botánico está en la lista GB de hospedantes de alto riesgo de Xylella, así que la marcaremos automáticamente como hospedante.",
      xylellaNotHighRiskAuto:
        "Este nombre botánico no es hospedante de alto riesgo de Xylella en GB, así que la marcaremos automáticamente como no hospedante.",
      xylellaAutoHint:
        "Al guardar un nombre botánico claro, comprobamos automáticamente si la planta es hospedante de Xylella.",
      creatingPlant: "Creando la planta…",
      createNamedPlant: "Crear {name}",
      createAndSelectPlant: "Crear y elegir la planta",
    },
  },
  mothers: {
    title: "Plantas madre",
    helpTopic: "las plantas madre",
    helpText:
      "Son las plantas que guardas para sacar esquejes. Cada lote de esquejes lleva un número correlativo y remite a su planta madre.",
    addMotherPlant: "Añadir una planta madre",
    changeMotherPlant: "Cambiar la planta madre",
    loadFailed:
      "No se han podido cargar las plantas madre. Vuelve a intentarlo en un momento.",
    loading: "Cargando las plantas madre…",
    notFound: "No se ha encontrado esa planta madre.",
    detailLoadFailed:
      "No se ha podido cargar esa planta madre. Vuelve a intentarlo.",
    plantsAndPlacesFailed:
      "No se han podido cargar las plantas ni las ubicaciones. Vuelve a intentarlo antes de añadir una planta madre.",
    plantsFailed:
      "No se han podido cargar las plantas, así que aún no puedes elegir una para la planta madre. Vuelve a intentarlo.",
    placesFailed:
      "No se han podido cargar las ubicaciones, así que no puedes elegir un lugar para la planta madre hasta que se carguen.",
    noCuttingsYet: "Aún no se han sacado esquejes",
    cuttingsSummaryBare: {
      one: "1 lote de esquejes",
      other: "{count} lotes de esquejes",
    },
    cuttingsSummaryWithLast: {
      one: "1 lote de esquejes, el último {day}",
      other: "{count} lotes de esquejes, el último {day}",
    },
    columns: {
      name: "Nombre",
      plant: "Planta",
      where: "Dónde",
      cuttings: "Esquejes",
    },
    duplicateOrConflictError:
      "Esa planta ya tiene una planta madre con ese nombre, o sus esquejes son de otra planta.",
    choosePlantAndNameError:
      "Elige la planta y ponle un nombre a la planta madre.",
    confirmStopUsing:
      "¿Dejar de usar {name}? Los esquejes que se sacaron de ella siguen registrados.",
    archiveFailed: "No hemos podido dejar de usar {name}. Vuelve a intentarlo.",
    cuttingsTakenAria: "Esquejes sacados de {name}",
    cuttingsTakenBtn: "Esquejes sacados",
    changeAria: "Cambiar {name}",
    chooseOption: "Elegir…",
    namePlaceholder: "Junto a la puerta",
    whereOptionalLabel: "Dónde está (opcional)",
    addThisMotherPlant: "Añadir esta planta madre",
    cuttingsRoundBatch: "Esquejes {round}: lote {code}",
    startDateNotKnown: "Fecha de inicio desconocida",
    traceBtn: "Rastrear",
    noCuttingsRecorded: "Aún no se han sacado esquejes de ella.",
    emptyNone: "Aún no hay plantas madre.",
    emptyBody:
      "Añade las plantas madre de las que sacas esquejes, para que cada lote de esquejes quede vinculado a su planta madre.",
    addFirstMotherPlant: "Añadir tu primera planta madre",
    motherPlantsNoun: "plantas madre",
  },
  trace: {
    title: "Rastrear un lote",
    helpTopic: "rastrear un lote",
    helpText:
      "Aquí se ve de dónde vino un lote, los pasaportes que llegaron con él, qué se le hizo y quién lo compró, que es lo que pide ver una inspección fitosanitaria. Busca un lote por su código, por una bandeja o maceta en la que haya estado, por la planta, por el número de lote del sobre, por el proveedor o por quién se llevó las plantas.",
    batchCrumb: "Lote {code}",
    loadFailed:
      "No se han podido cargar los lotes. Vuelve a intentarlo en un momento.",
    notFound: "No se ha encontrado ese lote.",
    reportLoadFailed:
      "No se ha podido cargar el informe de ese lote. Vuelve a intentarlo.",
    backToTrace: "Volver a Rastrear un lote",
    printReport: "Imprimir este informe",
    printAgain: "Volver a imprimir",
    searchLabel: "Lote, bandeja, planta, semilla, proveedor o cliente",
    searchPlaceholder: "Por ejemplo, B000012",
    searchHint:
      "También puedes buscar por cualquier número de registro de un proveedor.",
    loadingBatches: "Cargando los lotes…",
    newestBatchesHeading: "Lotes más recientes",
    noBatchMatches: "Ningún lote coincide.",
    noBatchesYet: "Aún no hay lotes.",
    sourceLabels: {
      SeedLot: "De semilla",
      BoughtIn: "Comprado como planta",
      Cuttings: "De esquejes",
    },
    startDateNotKnownLower: "fecha de inicio desconocida",
    batchesNoun: "lotes",
  },
} as const;
