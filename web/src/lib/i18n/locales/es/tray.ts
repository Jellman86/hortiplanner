export const tray = {
  stages: {
    Sown: "Sembrado",
    Cuttings: "Esquejes",
    BoughtIn: "Comprado",
    Germinated: "Germinado",
    PrickedOut: "Repicado",
    PottedOn: "Trasplantado a maceta",
    Ready: "Listo",
    notRecorded: "Sin registrar",
  },
  timeAtStage: {
    today: "hoy",
    days: {
      one: "{count} día",
      other: "{count} días",
    },
  },
  chipTrays: {
    one: "{count} bandeja",
    other: "{count} bandejas",
  },
  purpose: {
    ForSale: {
      label: "Para venta",
      shortLabel: "Para venta",
      hint: "Plantas del vivero para vender directamente o con facturas de venta.",
    },
    DisplayOrSeedSaving: {
      label: "Exposición o semilla",
      shortLabel: "Exposición o semilla",
      hint: "Se queda en el vivero para exposición o para guardar semilla. Sigue en los controles fitosanitarios, pero nunca se marca como lista ni se vende.",
    },
    PersonalUse: {
      label: "Uso personal",
      shortLabel: "Uso personal",
      hint: "Huerto particular o consumo familiar. Queda fuera de ventas, costes y listas comerciales.",
    },
  },
  containerKinds: {
    Tray: "Bandeja",
    PotGroup: "Grupo de macetas",
    BenchLot: "Grupo suelto en una mesa",
    GardenBed: "Bancal",
  },
  containerKindsPlural: {
    Tray: "bandejas",
    PotGroup: "grupos de macetas",
    BenchLot: "grupos sueltos en una mesa",
    GardenBed: "bancales",
  },
  sowing: {
    choices: {
      Counted: "Las he contado",
      About: "Aproximadamente…",
      Grams: "Por peso",
      Packet: "Un sobre",
      Unknown: "No lo sé",
    },
    packetShares: {
      Whole: "Sobre entero",
      Half: "Mitad",
      Part: "Parte",
    },
    aboutSeeds: {
      one: "unas {count} semilla",
      other: "unas {count} semillas",
    },
    grams: "{amount} g",
    wholePacket: "un sobre entero",
    wholePackets: {
      one: "{count} sobre entero",
      other: "{count} sobres enteros",
    },
    halfPacket: "medio sobre",
    partPacket: "parte de un sobre",
    notKnown: "desconocido",
    notKnownCap: "Desconocido",
    amountNotKnown: "cantidad desconocida",
    aboutSeedsOf: {
      one: "Unas {count} semilla de",
      other: "Unas {count} semillas de",
    },
    gramsOf: "{amount} g de",
    aPacketOf: "Un sobre de",
    packetsOf: {
      one: "{count} sobre de",
      other: "{count} sobres de",
    },
    halfPacketOf: "Medio sobre de",
    partPacketOf: "Parte de un sobre de",
    someOf: "Algo de",
    aboutLine: "Unas {count}",
  },
  layout: {
    inLayout: "En {layout}",
    inLayoutCells: "En {layout} alvéolos",
    inLayoutLower: "en {layout}",
    inLayoutCellsLower: "en {layout} alvéolos",
    halfSeedTray: "Media bandeja de siembra",
    halfSeedTrayLower: "media bandeja de siembra",
    halfModuleTray: "Media bandeja de {cells} alvéolos",
    halfModuleTrayLower: "media bandeja de {cells} alvéolos",
    seedTrays: {
      one: "{amount} bandeja de siembra",
      other: "{amount} bandejas de siembra",
    },
    moduleTrays: {
      one: "{amount} bandeja de {cells} alvéolos",
      other: "{amount} bandejas de {cells} alvéolos",
    },
    cellsUsedIn: {
      one: "{count} alvéolo usado en {trays}",
      other: "{count} alvéolos usados en {trays}",
    },
    halfATray: "media bandeja",
    traysCount: {
      one: "{amount} bandeja",
      other: "{amount} bandejas",
    },
    cellsUsedOutOf: {
      one: "{count} alvéolo usado de {capacity} en {trays}.",
      other: "{count} alvéolos usados de {capacity} en {trays}.",
    },
    plantsWontFit:
      "{plants} plantas no caben en {trays} de {cells} alvéolos. Añade bandejas o revisa el número.",
  },
  lossReasons: {
    FailedToGerminate: "No germinó",
    DampingOff: "Caída de plántulas (damping-off)",
    Pest: "Plaga",
    Disease: "Enfermedad",
    Frost: "Helada",
    Other: "Otro",
  },
  outcomes: {
    signedOut: "Se ha cerrado tu sesión. Inicia sesión de nuevo.",
    belowZero:
      "No hay tantas aquí. Revisa la cantidad o haz un recuento del lote.",
    belowZeroBeforeCount:
      "La bandeja no tenía tantas plantas en ese momento, anterior a un recuento posterior. Comprueba la fecha y el número, o abre el historial de la bandeja para revisar el trabajo y el recuento anteriores.",
    belowZeroBeforeCountCorrect:
      "Ese cambio no se puede guardar, porque dejaría menos de cero plantas en la bandeja antes de un recuento posterior. Abre el historial de la bandeja para revisar el trabajo y el recuento anteriores.",
    notInContainer:
      "Esa planta no está en esta bandeja. Empieza de nuevo desde la etiqueta.",
    idInUse:
      "Se cruzó con otro registro que se estaba guardando. Regístralo de nuevo.",
    soldByInvoice:
      "Aquí no se puede deshacer una venta. Anúlala con una nota de abono, en Facturas de venta.",
    beforeStart:
      "Esa fecha es anterior al inicio de esta bandeja. Elige un día posterior.",
    seedOnly:
      "Eso dejaría una bandeja en un almacén o caja de semillas. Muévela primero a un invernadero, mesa o bancal.",
    onSite:
      "Eso dejaría una bandeja en una finca, y las bandejas no pueden estar directamente en una finca. Muévela primero a un invernadero, mesa o bancal.",
    notCountedSold:
      "Esta bandeja todavía no se ha contado; cuéntala antes de registrar una venta.",
    notCounted:
      "Nadie ha contado esta bandeja todavía. Ábrela de nuevo e indica cuántas cogiste y cuántas quedan.",
    nowCountedTransfer:
      "Alguien ha contado esta bandeja desde entonces. Ábrela de nuevo para trasladar desde el total contado.",
    nowCounted:
      "Alguien ha contado esta bandeja desde entonces. Ábrela de nuevo e indica cuántas se perdieron.",
    noLongerSown:
      "Esta bandeja ya no está en fase Sembrado en Producción. Abre la bandeja para ver lo registrado.",
    answered:
      "Alguien ya anotó el coste de este lote, así que el tuyo no se guardó. El propietario puede cambiarlo si es erróneo.",
    suppliesUsed:
      "Deshaz primero los suministros usados en este lote en Producción antes de deshacer su inicio.",
    countedSince:
      "Todavía no se puede deshacer, porque las plantas se han contado después. Abre la bandeja a la que pasaron, deshaz ese recuento en su historial y luego deshaz esto.",
    examinedForPassport:
      "Ese control pertenece a un pasaporte fitosanitario y no se puede deshacer.",
    seedStockUnavailable:
      "Ese sobre ya está terminado o desechado. Elige otro o mira en el almacén de semillas.",
    exceedsRemainingSeed:
      "Ese lote de semillas no tiene suficiente cantidad restante registrada para esa siembra. Confirma el saldo o regístrala sin medir.",
    plantHealthHold:
      "Estas plantas tienen una retención fitosanitaria. Mantenlas aisladas y contacta con la APHA antes de moverlas, venderlas o tratarlas.",
    notForSaleSold:
      "Los lotes de exposición, semilla propia y uso personal no se pueden vender. Cambia primero el destino del lote si quieres ponerlas a la venta.",
    notForSaleReady:
      "Los lotes de exposición, semilla propia y uso personal no se pueden marcar como listos para vender.",
    alreadyCorrected: "Eso ya se ha corregido.",
    storageFailed:
      "Este dispositivo no ha podido guardar el trabajo. Mantén esta pantalla abierta e inténtalo de nuevo con conexión.",
    storageUncertain:
      "El almacenamiento de este dispositivo está lleno y se perdió la respuesta, así que puede que este trabajo ya esté guardado. Mira «Reciente» en «Registrar trabajo» o el historial de la bandeja, o vuelve a intentarlo ahora.",
    serverError:
      "Hortiplanner ha tenido un problema al guardar esto. Puedes volver a intentarlo.",
    rejected: "No se ha aceptado. Revísalo e inténtalo de nuevo.",
    undoDepends:
      "Esto no se puede deshacer porque hay trabajo posterior que depende de ello.",
    undoDependsFirst:
      "No se puede deshacer, porque hay trabajo posterior que depende de ello. Deshaz primero el trabajo posterior.",
    undoBelowZeroBeforeCount:
      "No se puede deshacer, porque dejaría menos de cero plantas en la bandeja antes de un recuento posterior. Abre el historial de la bandeja para revisar el trabajo y el recuento anteriores.",
    undoCountedHereFirst:
      "Todavía no se puede deshacer, porque las plantas se han contado después. Deshaz primero el recuento y luego esto.",
    countedSinceNote:
      " La bandeja se contó después, así que se mantiene la cantidad contada.",
  },
  hardiness: {
    H1a: "H1a, mantener por encima de 15 °C",
    H1b: "H1b, mantener por encima de 10 °C",
    H1c: "H1c, mantener por encima de 5 °C",
    H2: "H2, resiste hasta 1 °C",
    H3: "H3, resiste hasta -5 °C",
    H4: "H4, resiste hasta -10 °C",
    H5: "H5, resiste hasta -15 °C",
    H6: "H6, resiste hasta -20 °C",
    H7: "H7, resiste por debajo de -20 °C",
  },
  recent: {
    alreadyGrowingSeed:
      "Registrado: {quantity} {plant} ya en cultivo, de semilla (fecha de inicio desconocida){where}{inTrays}",
    alreadyGrowingBoughtIn:
      "Registrado: {quantity} {plant} ya en cultivo (comprado, fecha de inicio desconocida){where}{inTrays}",
    alreadyGrowingCuttings:
      "Registrado: {quantity} {plant} ya en cultivo, de esquejes (fecha de inicio desconocida){where}{inTrays}",
    alreadyGrowingOther:
      "Registrado: {quantity} {plant} ya en cultivo (fecha de inicio desconocida){where}{inTrays}",
    sowedUncounted: "Siembra: {plant}{where}{inTrays}",
    sowedCounted: "Siembra: {quantity} {plant}{where}{inTrays}",
    received: "Entrada: {quantity} {plant}{where}{inTrays}",
    cuttings: "Esquejes hechos: {quantity} de {plant}{where}{inTrays}",
    lostAll: "Pérdida de todo: {plant} ({reason})",
    lostSome: "Pérdida de parte: {plant} ({reason})",
    lostCount: "Pérdida: {quantity} {plant} ({reason})",
    moved: "{code}: movimiento{where}",
    pottedOn: "Trasplante: {quantity} {plant}{inTrays}",
    prickedOut: "Repicado: {quantity} {plant}{inTrays}",
    counted: "{code}: recuento hecho",
    germinated: "{code}: ha germinado",
    ready: "{code} marcada como lista",
    treated: "{code}: tratamiento con {product}",
    examinedHold: "{code}: puesto en retención fitosanitaria",
    examinedAphaReported: "Aviso a la APHA registrado para {code}",
    examinedReleased: "{code}: retención fitosanitaria levantada",
    examinedReleasedMistake:
      "{code}: se ha quitado la retención fitosanitaria, registrada por error",
    examinedMinor: "Anotó un problema fitosanitario menor en {code}",
    examinedPassport: "{code} controlada para un pasaporte fitosanitario",
    examined: "{code} controlada",
    note: "Nota en {code}",
    soldTray: "Vendió {quantity} {plant} de {code}",
    soldInvoice: "Vendió {quantity} {plant} en una factura",
    creditReturnWithNumber: "Devolvió {what} al anular la factura {number}",
    creditReturnGeneric: "Devolvió {what} al anular una factura",
    group: {
      treatedWith: {
        one: "1 bandeja tratada con {product}",
        other: "{count} bandejas tratadas con {product}",
      },
      treated: {
        one: "1 bandeja tratada",
        other: "{count} bandejas tratadas",
      },
      movedTo: {
        one: "Se movió {count} bandeja a {place}",
        other: "Se movieron {count} bandejas a {place}",
      },
      moved: {
        one: "Se movió {count} bandeja",
        other: "Se movieron {count} bandejas",
      },
      ready: {
        one: "1 bandeja marcada como lista para vender",
        other: "{count} bandejas marcadas como listas para vender",
      },
      germinated: {
        one: "1 bandeja registrada como germinada",
        other: "{count} bandejas registradas como germinadas",
      },
      note: {
        one: "Nota añadida a 1 bandeja",
        other: "Nota añadida a {count} bandejas",
      },
      lostAll: {
        one: "Todas las plantas de 1 bandeja marcadas como perdidas",
        other: "Todas las plantas de {count} bandejas marcadas como perdidas",
      },
      other: {
        one: "1 acción",
        other: "{count} acciones",
      },
    },
  },
  actions: {
    lost: "Pérdida",
    move: "Mover",
    potOn: "Trasplantar a maceta",
    prickOut: "Repicar",
    count: "Contar",
    treat: "Tratado",
    note: "Nota",
    passports: "Pasaportes fitosanitarios",
    plantHealth: "Control fitosanitario",
    germinated: "Germinado",
    ready: "Listo",
    sold: "Vendido",
  },
  when: {
    today: "hoy",
    yesterday: "ayer",
    daysAgo: {
      one: "hace {count} día",
      other: "hace {count} días",
    },
  },
  history: {
    alreadyGrowingSeed:
      "Registrado ya en cultivo, de semilla: {quantity} (fecha de inicio desconocida)",
    alreadyGrowingBoughtIn:
      "Registrado ya en cultivo (comprado): {quantity} (fecha de inicio desconocida)",
    alreadyGrowingCuttings:
      "Registrado ya en cultivo, de esquejes: {quantity} (fecha de inicio desconocida)",
    alreadyGrowingOther:
      "Registrado ya en cultivo: {quantity} (fecha de inicio desconocida)",
    sownMeasure: "Sembrado: {measure}",
    sownBare: "Sembrado",
    sownCount: "Sembrado: {quantity}",
    arrived: "Recibido: {quantity}",
    cuttingsTaken: "Esquejes hechos: {quantity}",
    germinated: "Germinado",
    prickedOutUncounted: "Repicado: {quantity} (resto sin contar)",
    prickedOutHere: "Repicado aquí: {quantity}{into}",
    prickedOut: "Repicado: {quantity}",
    pottedOnUncounted: "Trasplantado: {quantity} (resto sin contar)",
    pottedOnHere: "Trasplantado aquí: {quantity}{into}",
    pottedOn: "Trasplantado: {quantity}",
    intoPot: " en {pot}",
    movedTo: "Movida a {place}",
    movedToWithInstruction:
      "Movido a {place} (instrucción de la APHA: {instruction})",
    anotherPlace: "otra ubicación",
    lostAll: "todas",
    lostSome: "algunas",
    lostWithReason: "Pérdida de {how} ({reason})",
    lostBare: "Pérdida de {how}",
    treatedWith: "Tratado con {product}",
    treatedWithInstruction:
      "Tratado con {product} (instrucción de la APHA: {instruction})",
    aProduct: "un producto",
    countedNoValue: "Contado{change}",
    roughCount: "Estimación aproximada: unas {counted}{change}",
    countedExact: "Contado {counted}{change}",
    asExpected: ", según lo previsto",
    note: "Nota: {text}",
    markedReady: "Marcado como listo",
    soldFromTray: "Vendidas {quantity} de esta bandeja",
    soldOnInvoice: "Vendidas {quantity} en una factura",
    holdRecorded: "Retención fitosanitaria registrada. {findings}",
    holdRecordedBare: "Retención fitosanitaria registrada.",
    reportedToApha: "Comunicado a la APHA. {findings}",
    reportedToAphaBare: "Comunicado a la APHA.",
    holdEndedMistake:
      "Se ha quitado la retención fitosanitaria, registrada por error. {findings}",
    holdEndedMistakeBare:
      "Se ha quitado la retención fitosanitaria, registrada por error.",
    holdReleased: "Retención fitosanitaria levantada. {findings}",
    holdReleasedBare: "Retención fitosanitaria levantada.",
    examinedPassport: "Controlado para un pasaporte fitosanitario: {findings}",
    noPestsSeen: "sin plagas ni enfermedades visibles",
    examinedWithFindings: "Controlado: {findings}",
    examinedBare: "Controlado",
  },
  presets: {
    half: "Mitad ({count})",
    all: "Todas ({count})",
  },
  view: {
    checkFailedGeneric:
      "No se ha podido comprobar esta bandeja. Vuelve a intentarlo en un momento.",
    checkFailed:
      "No se ha podido comprobar {label}. Vuelve a intentarlo en un momento.",
    opening: "Abriendo {label}…",
    trayCrumb: "Bandeja {code}",
    previousPlant: "Planta anterior",
    tabOverview: "Resumen",
    tabPlant: "Sobre esta planta",
    tabPlantShort: "Planta",
    tabEdit: "Editar lote",
    tabCosting: "Costes e ingresos",
    tabCostsShort: "Costes",
    tabAddCost: "¿Cuánto costó?",
    tabHistory: "Historial",
    tabHistoryCount: "Historial ({count})",
    backToPlant: "Volver a la planta",
    backToTray: "Volver a la bandeja",
    forTime: "{time}",
    chooseBatchAria: "Elegir un lote en esta bandeja",
    traySectionsAria: "Secciones de la bandeja",
    whatsHappened: "Qué ha ocurrido",
    historyLoadFailed:
      "No se ha podido cargar el historial de esta bandeja. Vuelve a intentarlo en un momento.",
    recentActivityLoadFailed:
      "No se ha podido cargar la actividad reciente de esta bandeja. Vuelve a intentarlo en un momento.",
    undoneTag: "deshecho",
    offlineNotice:
      "No hay conexión, así que ves la bandeja tal como este dispositivo la vio por última vez.",
    fromDeviceServer:
      "Hortiplanner no ha podido cargar esta bandeja, así que ves la última copia guardada en este dispositivo.",
    waitingNotice: {
      one: "1 cosa registrada en esta bandeja aún espera para enviarse, así que puede que el número de aquí no la incluya.",
      other:
        "{count} cosas registradas en esta bandeja aún esperan para enviarse, así que puede que el número de aquí no las incluya.",
    },
    failedNotice: {
      one: "1 cosa registrada en esta bandeja no se ha podido confirmar y tienes que revisarla en «Registrar trabajo», así que puede que el número de aquí no la incluya.",
      other:
        "{count} cosas registradas en esta bandeja no se han podido confirmar y tienes que revisarlas en «Registrar trabajo», así que puede que el número de aquí no las incluya.",
    },
    holdNotice:
      "Estas plantas tienen una retención fitosanitaria. Mantenlas aisladas y contacta con la APHA antes de moverlas, venderlas o tratarlas.",
    holdBannerOrigin:
      "Retenido por un posible problema en {code}. Mantén estas plantas aisladas y no las muevas, vendas ni trates sin instrucciones de la APHA.",
    holdBanner:
      "Estas plantas tienen una retención fitosanitaria. Mantenlas aisladas y sigue los pasos de Sanidad vegetal antes de moverlas, venderlas o tratarlas.",
    openPlantHealth: "Abrir Sanidad vegetal",
    healthLoadFailed:
      "No se han podido comprobar las retenciones fitosanitarias. Aun así puedes registrar trabajo, o volver a intentarlo.",
    missingPassportBanner:
      "Las plantas compradas de esta bandeja aún no tienen registrado el pasaporte fitosanitario del proveedor.",
    openPlantPassports: "Abrir Pasaportes fitosanitarios",
    aboutQuantity: "unas {count}",
    batchCode: "Lote {code}",
    originallySown: "Sembrado originalmente: {measure}",
    emptyTray: "Esta bandeja está vacía.",
    recordingFor: "Registrando para {day}",
    whenDoneLabel: "¿Cuándo se hizo este trabajo?",
    recordingForHint:
      "Todo lo que registres en esta bandeja llevará esa fecha durante la próxima media hora o hasta que vuelvas a cambiarla a hoy.",
    likelyNextStep: "Siguiente paso probable",
    hideMoreActions: "Ocultar más acciones",
    moreActionsCount: "Más acciones ({count})",
    growAndMove: "Cultivar y mover",
    careAndRecords: "Cuidados y registros",
    traceBatch: "Rastrear este lote",
    printLabel: "Imprimir etiqueta",
    costMissingPlants:
      "Todavía nadie ha indicado cuánto costaron las plantas de este lote.",
    costMissingSeed:
      "Todavía nadie ha indicado cuánto costó la semilla de este lote.",
    addWhatItCost: "Añadir cuánto costó",
    recentActivity: "Actividad reciente",
    seeAllCount: "Ver todo ({count})",
    siteScanError:
      "{name} es una finca entera. Escanea una mesa o un bancal dentro de ella.",
    alreadyOnPlace: "{code} ya está en {place}.",
    notFound: "Ninguna bandeja ni maceta tiene la etiqueta {label}.",
    movedToDone: "{code} movida a {place}",
    germinatedDone: "{code} germinó",
    readyDone: "{code} marcada como lista",
    undoHistoryConfirm:
      "¿Deshacer «{description}»? Permanecerá en el historial marcada como deshecha.",
    undoDescription: "Deshacer: {entry}",
    undoQueued:
      "Se ha deshecho y de momento está guardado en este dispositivo.",
  },
  stepper: {
    howMany: "Cuántas",
    invalidRange: "Introduce un número entero entre {min} y {max}.",
    typeInstead: "Escribir un número en su lugar",
  },
  batchChoice: {
    whichPlants: "¿Qué plantas?",
  },
  germinate: {
    title: "Germinado",
    prompt:
      "¿Cuántas han nacido? Cuéntalas o da tu mejor estimación. Será la cantidad en la bandeja hasta que se cuenten.",
    useGuess:
      "Usar unas {estimate}: siembras anteriores dieron {perGram} por gramo",
    roughCheckbox:
      "Es solo una estimación aproximada; pregunta cuántas hay al repicarlas",
    saveNumber: "Guardar este número",
    notSureYet: "Aún no estoy seguro",
    doneWithCount: "{code} germinó: {count} {plant} nacidas",
    doneWithRoughCount: "{code} germinó: unas {count} {plant} nacidas",
    doneWithoutCount: "{code} germinó",
  },
  lose: {
    title: "Pérdida",
    uncountedPrompt:
      "Todavía nadie ha contado estas plantas. ¿Se perdieron todas o algunas?",
    allOfThem: "Todas",
    someOfThem: "Algunas",
    chooseAllOrSome: "Elige todas o algunas y después el motivo.",
    howMany: "¿Cuántas se han perdido?",
    howManyLabel: "Cuántas se han perdido",
    overMax:
      "Aquí solo hay {max}. Escribe un número del 1 al {max}, o cuenta la bandeja.",
    why: "Elige el motivo. La pérdida se registra al momento.",
    plantHealthHint:
      "Si una plaga o enfermedad parece rara o quizá haya que comunicarla a la APHA, regístrala en Sanidad vegetal, para que las plantas queden retenidas y se avise al propietario.",
    openPlantHealthInstead: "Abrir mejor Sanidad vegetal",
    doneAll: "Se perdieron todas las {plant} ({reason}).{note}",
    doneSome: "Se perdieron algunas {plant} ({reason}).{note}",
    doneCount: "Se perdieron {count} {plant} ({reason}).{note}",
  },
  move: {
    title: "Mover",
    confirmInspectorFirst:
      "Confirma la instrucción del inspector de la APHA: quién la dio, cuándo y qué pidió hacer.",
    holdLead: "Retención fitosanitaria:",
    holdNotice:
      "{lead} mueve las plantas retenidas solo si un inspector de la APHA lo ha indicado, por ejemplo a una zona de aislamiento.",
    inspectorOrderedCheckbox:
      "El inspector de sanidad vegetal nos ha indicado que movamos estas plantas.",
    inspectorNameLabel: "Nombre del inspector",
    inspectorNamePlaceholder: "p. ej., inspector Jones",
    inspectorDateLabel: "Fecha de la instrucción",
    inspectorNoteLabel: "Qué indicó",
    inspectorNotePlaceholder: "p. ej., mover a la nave de aislamiento",
    scanLabel: "Escanea la etiqueta de la ubicación",
    placeCodePlaceholder: "Código de ubicación",
    moveHereButton: "Mover aquí",
    placesLoadFailed:
      "No se han podido cargar las ubicaciones. Vuelve a intentarlo en un momento.",
    placesFromDevice:
      "No se han podido actualizar las ubicaciones, así que ves las últimas guardadas en este dispositivo.",
    inspectorPendingHint:
      "Marca la casilla de arriba y escribe el nombre del inspector, la fecha y la instrucción antes de mover estas plantas.",
    useCamera: "Usar cámara",
    orChoose: "O elige:",
    notAPlace: "Esa no es la etiqueta de una ubicación.",
    done: "Movida {code} a {place}",
  },
  moveMany: {
    heading: "Mover bandejas",
    placesLoadFailed:
      "No se han podido cargar las ubicaciones. Vuelve a intentarlo en un momento.",
    loadingPlaces: "Cargando ubicaciones…",
    noPlacesOwner:
      "Aún no has añadido ubicaciones para poner bandejas. Añade primero un invernadero, una mesa o un bancal en Ubicaciones y vuelve después para mover bandejas.",
    noPlacesStaff:
      "Todavía no hay ubicaciones para poner bandejas. Pide al propietario que añada primero un invernadero, una mesa o un bancal en Ubicaciones.",
    fromDeviceNotice:
      "No se ha podido conectar con Hortiplanner, así que ves las ubicaciones guardadas en este dispositivo.",
    goingTo: "Destino",
    choosePlaceholder: "Elige o escanea la etiqueta de la ubicación…",
    scanEachTray: "Escanea cada bandeja que va a {place}",
    scanPlaceOrTray: "Escanear una etiqueta de ubicación o de bandeja",
    trayOrPlacePlaceholder: "Código de bandeja o ubicación",
    scanLabel: "Escanear una etiqueta",
    moveIt: "Moverla",
    choosePlaceFirst: "Elige o escanea primero adónde van.",
    couldntCheck:
      "No se ha podido comprobar {label}. Vuelve a intentarlo en un momento.",
    noTrayLabel:
      "No hay ninguna bandeja con el código {code}. El código está en la etiqueta y es como C000015.",
    alreadyAt: "{code} ya está en {place}.",
    movedToSummary: {
      one: "Se movió {count} bandeja a {place}",
      other: "Se movieron {count} bandejas a {place}",
    },
    movedSummary: {
      one: "Se movió {count} bandeja",
      other: "Se movieron {count} bandejas",
    },
    movedCountToSentence: {
      one: "1 bandeja movida a {place}.",
      other: "{count} bandejas movidas a {place}.",
    },
    movedCountSentence: {
      one: "1 bandeja movida.",
      other: "{count} bandejas movidas.",
    },
    queuedItem: "Hacia {place} · guardado en este dispositivo de momento",
    movedItem: "Movida a {place}",
    undoDescription: "Deshaciendo el movimiento de {code} a {place}",
    undidMove: "Se deshizo el traslado de {code} a {place}.",
    finishedMoving: "Terminar traslados",
  },
  count: {
    title: "Contar",
    uncountedMeasured:
      "Se sembró {measure} y nadie ha contado todavía cuántas han nacido. ¿Cuántas hay ahora?",
    uncountedUnknown: "Todavía nadie las ha contado. ¿Cuántas hay ahora?",
    howMany: "¿Cuántas hay?",
    enterHowManyHint:
      "Introduce cuántas hay. Si no nació ninguna, usa Pérdida y «Todas».",
    done: "Contadas {count} {plant}",
  },
  note: {
    title: "Nota",
    fieldLabel: "Nota",
    privacyHint:
      "Las notas se conservan de forma permanente. No incluyas nombres ni datos de contacto de personas.",
    done: "Nota añadida a {code}",
  },
  treat: {
    title: "Tratado",
    onlyBeforeHoldError:
      "Aquí solo se pueden registrar tratamientos aplicados antes de que empezara la retención fitosanitaria.",
    onlyBeforeHoldStatus:
      "Aquí solo se pueden guardar tratamientos aplicados antes de que empezara la retención fitosanitaria.",
    confirmInspectorError:
      "Confirma la instrucción del inspector de la APHA, o cambia la fecha para registrar un tratamiento anterior a la retención.",
    staffHoldNotice:
      "{lead} aquí solo se pueden añadir tratamientos aplicados antes de que empezara. Pide al propietario que registre los que ordene un inspector de la APHA.",
    whenAppliedLabel: "¿Cuándo se aplicó este tratamiento?",
    heldOnStartDay:
      "Esta bandeja quedó en retención fitosanitaria el mismo día en que empezó, así que no se puede registrar ningún tratamiento anterior.",
    datedBeforeHoldOk:
      "Este tratamiento es anterior a la retención fitosanitaria, así que se puede registrar con normalidad.",
    ownerHoldNotice:
      "{lead} trata las plantas retenidas solo si un inspector de la APHA lo ha indicado. Para anotar un tratamiento anterior a la retención, cambia la fecha de abajo.",
    inspectorOrderedCheckbox:
      "El inspector de sanidad vegetal nos ha indicado que apliquemos este tratamiento.",
    inspectorNotePlaceholder: "p. ej., pulverizar según aviso de la APHA",
    inspectorPendingHint:
      "Marca la casilla de arriba y escribe el nombre del inspector, la fecha y la instrucción antes de guardar este tratamiento.",
    productLabel: "Producto",
    productsUsedAria: "Productos usados anteriormente",
    mappNumberLabel: "Número MAPP (opcional)",
    mappNumberPlaceholder: "p. ej., MAPP 19999",
    doseLabel: "Dosis",
    dosesUsedAria: "Dosis usadas anteriormente",
    areaLabel: "Superficie tratada",
    plantsRecordedAutomatically:
      "Las plantas de esta bandeja se registran automáticamente.",
    areasUsedAria: "Zonas usadas anteriormente",
    done: "Tratada {code} con {product}",
  },
  sell: {
    title: "Vendido",
    noneForSale:
      "Ninguno de los lotes de este contenedor está marcado para venta.",
    notCountedPrompt:
      "Esta bandeja todavía no se ha contado; cuéntala antes de registrar una venta.",
    countThisTray: "Contar esta bandeja",
    howManySold: "¿Cuántas se vendieron de esta bandeja?",
    priceEachLabel: "Precio por unidad (£)",
    priceProblem: "Introduce el precio en libras y peniques, por ejemplo 4.50.",
    noPotSizeHelp:
      "Esta bandeja no tiene tamaño de maceta, así que no hay un precio en el catálogo de plantas. Escribe a cuánto se vendió cada una o déjalo vacío si no lo sabes.",
    offlinePriceHelp:
      "No se ha podido leer la lista de plantas. Pon a cuánto se vendió cada una o déjalo en blanco si no lo sabes.",
    noListedPriceHelp:
      "No hay precio en el catálogo de plantas para este tamaño de maceta. Escribe a cuánto se vendió cada una o déjalo vacío si no lo sabes.",
    listedPriceHelp:
      "Este es el precio del catálogo para {potSize}. Cámbialo si se vendieron a otro precio.",
    whoBoughtLegend: "¿Quién las ha comprado?",
    buyerGarden: "Alguien que compra en persona para su jardín",
    buyerBusiness:
      "Una empresa, o un pedido por internet, por teléfono o por correo",
    businessPassportNote:
      "Las plantas vendidas a un paisajista, jardinero, tienda, ayuntamiento u organización benéfica, o pedidas por internet, por teléfono o por correo, necesitan un pasaporte fitosanitario británico antes de salir, aunque las entregues tú.",
    ownerMoneyNote:
      "Esto descuenta las plantas de la bandeja. El total de caja del día se sigue anotando en Dinero.",
    continueToPassportButton: "Seguir con el pasaporte fitosanitario",
    recordSaleButton: "Registrar la venta",
    waitingDescription: "Vendidas {what} de {code}",
    done: "Registrada la venta de {what}.{note}",
  },
  plantHealth: {
    title: "Control fitosanitario",
    theOwner: "el propietario",
    callSheetTray: "Bandeja: {tray}",
    callSheetPlants: "Plantas: {plants}",
    callSheetEmpty: "Vacía",
    callSheetFindings: "Qué se vio: {findings}",
    callSheetRelated: "Bandejas relacionadas retenidas: {trays}",
    callSheetOnward: "Plantas ya enviadas a: {recipients}",
    callSheetRecipientItem: "{recipient} ({quantity} el {day}, {reference})",
    aphaWhoRequired: "Escribe quién habló con la APHA.",
    aphaSaved:
      "Se han guardado los datos del aviso a la APHA. La retención sigue hasta que se levante.",
    aphaAlreadySaved:
      "Este informe ya estaba guardado, sin tus últimos cambios. Para añadirlos, registra otra actualización.",
    aphaHoldChanged:
      "La retención de esta bandeja ha cambiado. Vuelve atrás y revisa la bandeja antes de registrar la llamada a la APHA.",
    aphaSaveFailed:
      "No se ha podido guardar el aviso a la APHA. Comprueba la fecha y quién llamó.",
    mistakeFindingsRequired:
      "Explica por qué esta retención se registró por error.",
    holdStepsHeading: "Pasos de la retención fitosanitaria",
    heldBecauseOrigin:
      "Esta bandeja está retenida por un posible problema registrado en {code}.",
    openTrayButton: "Abrir {code}",
    step1Heading: "1. Mantén estas plantas apartadas",
    step1Body:
      "Mantén las plantas aisladas. No las muevas, vendas, trasplantes ni trates si no lo indica un inspector de la APHA.",
    whatWasSeenLabel: "Qué se vio:",
    relatedTraysHeading: "Bandejas retenidas a la vez ({count}):",
    holdStartedHere: " (la retención empezó aquí)",
    alreadySentHeading: "Ya enviado a clientes de estos lotes:",
    onwardRecipientLine: {
      one: "{day} · {recipient} · 1 planta ({reference})",
      other: "{day} · {recipient} · {count} plantas ({reference})",
    },
    billedTo: "Facturado a {name}.",
    step2Heading: "2. Tiene que saberlo {owner}",
    step2OwnerBody:
      "Asegúrate de que todos los que trabajan en el vivero sepan que estas bandejas están retenidas y que no se pueden mover, trasplantar, tratar ni vender.",
    step2StaffBody:
      "Tiene que saberlo enseguida {owner}, para revisar las plantas, llamar a la APHA y seguir las instrucciones del inspector.",
    step3Heading: "3. Avisa a la APHA",
    step3Body:
      "Llama enseguida a Sanidad Vegetal de la APHA, {phone} (Inglaterra y Gales), si sospechas una plaga o enfermedad de declaración obligatoria.",
    aphaGuidanceShort: "Guía de APHA para avisar",
    callNotesCopied: "Notas para la llamada copiadas",
    copyCallNotes: "Copiar notas para la llamada",
    printButton: "Imprimir",
    aphaReportedLead: "Comunicado a APHA",
    aphaReported: "{lead} el {day}, por {by}.",
    aphaReportedWithRef: "{lead} el {day}, por {by}. Referencia: {reference}.",
    noAphaReportYet:
      "Aún no se ha registrado ninguna llamada a la APHA por esta retención.",
    recordAnotherAphaUpdate: "Registrar otra novedad de la APHA",
    recordAphaContacted: "Registrar que se habló con la APHA",
    aphaFormHeading: "Registrar el aviso a la APHA",
    aphaWhoLabel: "Quién habló con la APHA",
    aphaWhoPlaceholder: "p. ej., Sam Fielding",
    aphaDateLabel: "Fecha del aviso",
    aphaReferenceLabel: "Referencia de la APHA (opcional)",
    aphaReferencePlaceholder: "Referencia del caso o de la llamada",
    aphaNotesLabel: "Qué dijo la APHA (opcional)",
    saveAphaReportButton: "Guardar el aviso a la APHA",
    step4Heading: "4. Qué dijo el inspector",
    step4OwnerOrigin:
      "Usa el formulario de abajo cuando el inspector haya levantado la retención, o para indicar que se registró por error. Si el inspector te indica mover o tratar estas plantas mientras dura la retención, abre «Mover» o «Tratado» en esta bandeja.",
    step4FromOrigin:
      "Solo el propietario puede levantar esta retención, desde {code}.",
    step4Staff:
      "Solo {owner} puede terminar esta retención, cuando la APHA haya dado el visto bueno a las plantas o confirmado el error.",
    whatFoundLegend: "¿Qué encontraste?",
    clearOption: "No he encontrado problemas fitosanitarios.",
    minorOption:
      "He encontrado un problema menor, como pulgón o mildiu, que no requiere notificación.",
    suspectedOption:
      "Sospecho una plaga o enfermedad de declaración obligatoria.",
    releasedOption: "El inspector fitosanitario ha levantado la retención.",
    mistakeOption: "Esta retención se registró por error (falsa alarma).",
    suspectedGuidance:
      "Mantén las plantas aisladas. No las muevas, vendas ni trates sin instrucciones de la APHA. Comunica enseguida lo que has encontrado a la APHA en el 0300 1000 313.",
    suspectedNoticeStaff:
      "Mantén las plantas aisladas. No las muevas, vendas ni trates. Tiene que saberlo enseguida {owner}, para revisar las plantas y avisar a la APHA en el 0300 1000 313.",
    mistakeCaution:
      "Úsalo solo si la retención se puso por error, por ejemplo en la bandeja equivocada o por un daño claro de helada o viento. Tu explicación queda para siempre en el registro fitosanitario.",
    aphaGuidanceLink: "Ir a la guía de notificación de la APHA",
    holdStaysNotice:
      "La retención sigue activa hasta que el inspector la levante y el propietario registre el levantamiento.",
    mistakeLabel: "¿Por qué se registró esta retención por error?",
    clearedPrompt: "¿Quién levantó la retención y qué indicó?",
    sawPrompt: "¿Qué observaste?",
    saveHold: "Guardar y poner las plantas en retención",
    submitMistake: "Terminar la retención por error",
    saveClearance: "Guardar levantamiento",
    saveExamination: "Guardar el control",
    findingsRequired:
      "Escribe lo que encontraste o quién levantó la retención.",
    savedSuspected:
      "El examen está guardado y las plantas están retenidas. Comunícalo a la APHA en el 0300 1000 313.",
    savedSuspectedStaff:
      "El control está guardado y las plantas están retenidas. Tiene que saberlo enseguida {owner}.",
    savedMinor: "El control y el problema anotado se han guardado.",
    savedMistake:
      "La retención ha terminado, por registrarse por error. El motivo queda en el registro fitosanitario.",
    savedReleased:
      "El visto bueno está guardado y la retención de esta bandeja ha terminado.",
    savedClear: "El control se ha guardado.",
    holdChanged:
      "La retención de esta bandeja ha cambiado. Vuelve atrás y revisa el último control antes de levantarla.",
    saveFailed:
      "No se ha podido guardar el examen. Revisa tus notas y vuelve a intentarlo.",
    offline:
      "No hay conexión. Deja esta página abierta y vuelve a intentarlo cuando haya cobertura.",
  },
  passportCard: {
    missing: "falta",
    botanicalName: "Nombre botánico",
    traceabilityCode: "Código de trazabilidad",
    origin: "Origen",
    legend:
      "A es el nombre botánico, B es nuestro número de registro, C es nuestro código de lote y D es el país donde se cultivaron las plantas. E se deja en blanco.",
  },
  production: {
    heading: "Bandejas y trabajo en lote",
    treatmentHeading: "Registrar un tratamiento",
    loadingTrays: "Cargando bandejas y trabajo en grupo…",
    loadFailed:
      "No se ha podido cargar lo que está en cultivo. Vuelve a intentarlo en un momento.",
    backToProduction: "Volver a Producción",
    backToRecordWork: "Volver a Registrar trabajo",
    backToPlace: "Volver a {place}",
    thePlace: "la ubicación",
    startNewBatch: "Empezar un nuevo lote",
    stopChoosing: "Dejar de seleccionar",
    chooseSeveral: "Seleccionar varias",
    chooseAllShown: "Seleccionar las {count} mostradas",
    undoWorkOn: "Deshacer el trabajo en {code}",
    undidBulkAll: {
      one: "Se ha deshecho ese trabajo.",
      other: "Se ha deshecho ese trabajo en las {count} bandejas.",
    },
    someCouldntUndo: "Algunos no se han podido deshacer.",
    undoLeftSummary: {
      one: "{reason} Queda 1 bandeja por deshacer.",
      other: "{reason} Quedan {count} bandejas por deshacer.",
    },
    undidBulkPartial: {
      one: "Se ha deshecho ese trabajo en 1 bandeja.",
      other: "Se ha deshecho ese trabajo en {count} bandejas.",
    },
    undoBulkButton: {
      one: "Deshacer",
      other: "Deshacer en las {count} bandejas",
    },
    placesLoadProblem:
      "No se pudieron cargar las ubicaciones, así que puede que no aparezca todo lo de la ubicación elegida. Inténtalo de nuevo.",
    unavailablePlace:
      "Esa ubicación ya no está en uso, así que se muestran todas las ubicaciones.",
    treatmentHint:
      "Escanea una etiqueta de bandeja o mesa, elige una mesa abajo o selecciona bandejas de la lista, y luego di qué has usado.",
    treatmentScanLabel: "Escanear etiqueta de bandeja o mesa",
    treatmentScanPlaceholder: "Código de bandeja o ubicación",
    treatmentScanAdd: "Añadir a la selección",
    treatmentByPlaceHeading: "O elegir por mesa o ubicación",
    treatmentPlaceChip: "{place} ({count})",
    treatmentShowAllPlaces: "Mostrar las {count} ubicaciones",
    treatmentShowFewerPlaces: "Mostrar menos ubicaciones",
    treatmentAddedTray: "Añadida {code}.",
    treatmentTrayAlreadyChosen: "{code} ya está seleccionada.",
    treatmentTrayNotFound: "Ninguna bandeja activa tiene la etiqueta {code}.",
    treatmentAddedPlace: {
      one: "Añadida 1 bandeja en {place}.",
      other: "Añadidas {count} bandejas en {place}.",
    },
    treatmentPlaceAlreadyChosen: {
      one: "La bandeja en {place} ya está seleccionada.",
      other: "Las {count} bandejas en {place} ya están seleccionadas.",
    },
    treatmentPlaceEmpty: "No hay bandejas activas en {place}.",
    treatmentPlaceNotFound: "Ninguna ubicación tiene la etiqueta {code}.",
    choosingHint:
      "Toca o haz clic en las bandejas para seleccionarlas y elige abajo qué hacer con todas.",
    findTrayLabel: "Buscar una bandeja",
    findTrayPlaceholder: "Planta, etiqueta o lote",
    orderTraysLabel: "Ordenar bandejas",
    sortOldest: "Más tiempo en la fase",
    sortNewest: "Menos tiempo en la fase",
    sortPlant: "Planta de la A a la Z",
    sortMost: "Más plantas",
    traysNoun: "bandejas",
    stageGroupAria: "Fase",
    allStages: "Todas",
    findLabel: "Buscar",
    findPlaceholder: "Planta, etiqueta o lote",
    placeLabel: "Ubicación",
    allPlaces: "Toda ubicación",
    here: "Aquí",
    supplierLabel: "Proveedor",
    allSuppliers: "Todo proveedor",
    purposeLabel: "Uso",
    allPurposes: "Todos los usos",
    emptyNothingGrowing:
      "Todavía no hay nada creciendo. Empieza un nuevo lote para verlo aquí.",
    emptyNoMatch: "Nada coincide con eso.",
    tableCaption: "Todo lo que está creciendo",
    columns: {
      label: "Etiqueta",
      plant: "Planta",
      plants: "Plantas",
      stage: "Fase",
      purpose: "Uso",
      days: "Días",
      place: "Ubicación",
      pot: "Maceta",
      supplier: "Proveedor",
    },
  },
  photos: {
    kinds: {
      Growing: "Las plantas",
      Packet: "Sobre de semillas",
      Label: "Etiqueta",
      Packaging: "Embalaje",
    },
    day: "Día {day}",
    photoFallback: "Foto",
    thisBatch: "este lote",
    loadFailed: "No se han podido cargar las fotos de este lote.",
    signedOutSave:
      "Se ha cerrado tu sesión. Vuelve a entrar para intentar guardar esta foto.",
    smallerFile: "Elige una foto JPEG, PNG o WebP más pequeña.",
    saveOfflineKeepOpen:
      "No se ha podido guardar esa foto. Deja Hortiplanner abierto y vuelve a intentarlo cuando haya cobertura.",
    saveRetry: "No se ha podido guardar esa foto. Vuelve a intentarlo.",
    readFailed:
      "No se ha podido leer esa foto. Hazla otra vez o elige una en JPEG, PNG o WebP.",
    discardPhoto: "Descartar foto",
    stripAria: "Fotos de este lote",
    dialogAria: "Foto",
    addLegend: "Añadir una foto",
    saving: "Guardando la foto…",
    saveFailed: "No se pudo guardar esa foto.",
    saveOffline: "No se pudo guardar esa foto. Comprueba la conexión.",
    removeConfirm: "¿Eliminar esta foto? No se puede recuperar.",
    removeButton: "Eliminar esta foto",
    removeFailed: "No se pudo eliminar esa foto.",
    removeOffline: "No se pudo eliminar esa foto. Comprueba la conexión.",
    pending: {
      Growing: "Esta foto de las plantas aún no se ha guardado.",
      Packet: "Esta foto del sobre de semillas aún no se ha guardado.",
      Label: "Esta foto de la etiqueta aún no se ha guardado.",
      Packaging: "Esta foto del embalaje aún no se ha guardado.",
    },
  },
} as const;
