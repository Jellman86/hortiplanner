export const work = {
  scan: {
    label: "Escanea una etiqueta o escribe su código",
    placeholder: "Código de bandeja o ubicación",
    touchPlaceholder: "C000012",
    submitLabel: "Abrir esta etiqueta",
    cameraPrimaryLabel: "Escanear con la cámara",
    cameraSecondaryLabel: "Usar la cámara",
    emptyHint:
      "El campo está vacío. Escanea una etiqueta o escribe el código impreso, como C000012 para una bandeja o P0003 para una ubicación.",
  },
  gettingStarted: {
    heading: "Prepara tu vivero",
    intro:
      "Puedes parar cuando quieras y volver después. Cada paso se marca solo cuando lo has hecho.",
    progress: "{completed} de 6 hechos",
    areaKinds: {
      Greenhouse: "Invernadero",
      Polytunnel: "Túnel de cultivo",
      StandingBed: "Zona de contenedores",
      ColdFrame: "Cajonera fría",
      SalesArea: "Zona de venta",
      Area: "Zona o patio",
    },
    step1Title: "Dinos el nombre y la dirección de tu vivero",
    step1Intro: "Aparecen en tus facturas y pasaportes fitosanitarios.",
    nurseryNameLabel: "Nombre del vivero",
    nurseryNamePlaceholder: "Meadowbrook Nursery",
    addressLabel: "Dirección",
    addressPlaceholder: "1 Nursery Lane, Anytown, AB1 2CD",
    saveNameAndAddress: "Guardar nombre y dirección",
    step1Missing: "Escribe el nombre y la dirección de tu vivero.",
    nurseryLoadFailed:
      "No se han podido cargar los datos de tu vivero. Vuelve a intentarlo.",
    nurserySaveFailed:
      "No se han podido guardar los datos de tu vivero. Vuelve a intentarlo.",
    step2Title:
      "¿Vendes a empresas, o por internet, por teléfono o por correo?",
    step2Intro:
      "Un pedido hecho por internet, por teléfono o por correo cuenta, aunque lo entregues tú. Elige sí también si llevas plantas a otro terreno tuyo a más de 10 millas (16 km).",
    yesBusinessOrPost: "Sí, al menos una de estas cosas",
    noFaceToFaceOnly: "No, solo cara a cara al público",
    aphaGuidanceIntro:
      "En Inglaterra y Gales tienes que registrarte como operador profesional en la APHA y tener autorización para emitir pasaportes fitosanitarios. Si ya tienes tu número de registro, escríbelo abajo.",
    govUkGuidanceLink:
      "Guía de GOV.UK sobre pasaportes fitosanitarios (en inglés)",
    aphaRegLabel: "Número de registro en la APHA",
    aphaRegPlaceholder: "GB 123456",
    saveRegNumber: "Guardar número de registro",
    addLater: "Lo pondré luego",
    aphaRegMissing:
      "Escribe tu número de registro en la APHA o elige «Lo pondré luego».",
    regSaveFailed:
      "No se ha podido guardar tu número de registro. Vuelve a intentarlo.",
    answerSaveFailed:
      "No se ha podido guardar tu respuesta. Vuelve a intentarlo.",
    noPassportsExplainer:
      "Si solo vendes directamente al público y en persona, no necesitas pasaportes fitosanitarios. Al desactivarlos se ocultan la impresión de pasaportes, los pasaportes recibidos, el registro fitosanitario, los controles fitosanitarios y los envíos. Tus registros de tratamientos siguen en Lista de tratamientos, dentro de Plantas. Puedes volver a activar los pasaportes cuando quieras en Ajustes, Funciones. Déjalos activados si más adelante piensas vender a empresas, o por internet, por teléfono o por correo.",
    turnOffPassports: "Desactivar los pasaportes fitosanitarios",
    keepPassportsOn: "Dejar activados los pasaportes fitosanitarios",
    step3Title: "Di dónde cultivas",
    step3Intro:
      "Empieza con una zona de cultivo y las mesas numeradas que tenga. Más adelante puedes añadir más ubicaciones o dibujar un mapa en Ubicaciones.",
    addingToSite: "Se añade a {site}.",
    siteNameLabel: "Nombre del terreno",
    siteNameDefault: "Vivero principal",
    areaTypeLabel: "Tipo de zona",
    firstGrowingAreaLabel: "Primera zona de cultivo",
    firstGrowingAreaDefault: "Invernadero 1",
    benchCountLabel: "Número de mesas que tiene (opcional)",
    benchCountPlaceholder: "En blanco si no hay",
    benchPrefix: "Mesa",
    addBenches: "Añadir mesas",
    savePlaces: "Guardar ubicaciones",
    siteMissing:
      "Escribe un nombre para tu terreno, por ejemplo Vivero principal.",
    areaMissing:
      "Escribe un nombre para tu primera zona de cultivo, por ejemplo Invernadero 1.",
    benchCountInvalid:
      "Escribe un número entero de mesas entre 1 y 50, o déjalo en blanco.",
    siteDuplicate: "Ya hay un terreno con ese nombre. Prueba con otro.",
    siteSaveFailed: "No se ha podido guardar el terreno. Vuelve a intentarlo.",
    areaDuplicate: "Ya hay una ubicación con ese nombre ahí.",
    areaSaveFailed:
      "No se ha podido guardar esa zona de cultivo. Vuelve a intentarlo.",
    benchesSaveFailed:
      "Tu zona de cultivo está guardada, pero no se han podido añadir las mesas. Pulsa «Añadir mesas» para volver a intentarlo.",
    benchesOffline:
      "Tu zona de cultivo está guardada, pero no se han podido añadir las mesas. Comprueba la conexión y pulsa «Añadir mesas» para volver a intentarlo.",
    step4Title: "Elige las macetas que usas",
    step4Intro:
      "Marca los tamaños de maceta que tienes en el vivero. Más adelante puedes añadir costes y precios.",
    anotherSizeLabel: "Otro tamaño (opcional)",
    anotherSizePlaceholder: "Por ejemplo, 10.5cm o 7.5L",
    adding: "Añadiendo…",
    addChosenPotSizes: "Añadir los tamaños elegidos",
    potSizeNoneChosen: "Marca al menos un tamaño de maceta o escribe el tuyo.",
    potSizePartialFailed:
      "No se ha podido guardar {name}. Los tamaños anteriores sí se han guardado, así que vuelve a intentarlo.",
    potSizeFailed: "No se ha podido guardar {name}. Vuelve a intentarlo.",
    potSizePartialOffline:
      "No se ha podido guardar {name}. Los tamaños anteriores sí se han guardado, así que comprueba la conexión y vuelve a intentarlo.",
    step5Title: "Anota lo que tienes",
    step5Intro:
      "Empieza con lo que tengas a mano. No hace falta meterlo todo de una vez.",
    addSupplierInvoice: "Añadir una factura de proveedor",
    addSeedPacketByHand: "Añadir un sobre de semillas a mano",
    addAlreadyGrowing: "Añadir plantas que ya cultivas",
    importSpreadsheet: "Importar desde una hoja de cálculo",
    step6Title: "Siembra o da entrada a tu primer lote e imprime su etiqueta",
    step6Intro:
      "Empieza tu primer lote de plantas. Cuando esté guardado, puedes imprimir su etiqueta desde el mismo aviso de confirmación.",
    startFirstBatch: "Empezar tu primer lote",
    canWaitLead: "Esto puede esperar:",
    canWaitList:
      "cuentas del personal, una impresora de etiquetas, clientes (añádelos con tu primera venta), tu logotipo, los tipos de IVA, los avisos por correo, los sensores de clima, el mapa y «Preguntar a Hortiplanner».",
    putAway: "Quitar esto de aquí",
    staffHeading: "Primeros pasos",
    staffBody:
      "Escanea la etiqueta de una bandeja, o búscala por planta o ubicación. Luego pulsa lo que has hecho. Si te equivocas, pulsa «Deshacer».",
    staffDismiss: "Entendido, cerrar",
    step1IntroPlain: "Aparecen en tus facturas.",
    notInTheUk: "Nuestro vivero no está en el Reino Unido",
    abroadExplainer:
      "Los pasaportes fitosanitarios de aquí siguen las normas británicas, así que no los necesitas. Todo lo demás funciona igual. Consulta las normas de tu país para transportar y vender plantas, porque Hortiplanner no las conoce.",
    turnOffUkPassports: "Desactivar los pasaportes británicos",
  },
  complianceBar: {
    whereWeStandAria: "Cómo estamos",
    ownerLoadFailedTitle: "No se ha podido comprobar cómo estamos.",
    ownerLoadFailedBody:
      "Comprueba tu conexión y vuelve a intentarlo, o abre «Cómo estamos».",
    openWhereWeStand: "Abrir Cómo estamos",
    nothingNeedsDoing:
      "Hoy no hay pendiente ninguna de las obligaciones legales que comprobamos. Última comprobación: {time}.",
    thingsNeedDoing: {
      one: "Hoy hay 1 cosa por hacer",
      other: "Hoy hay {count} cosas por hacer",
    },
    englandWalesMeta: "Cómo estamos · Normas de Inglaterra y Gales",
    staffLoadFailedAria: "Controles fitosanitarios",
    staffLoadFailedTitle:
      "No se han podido comprobar las retenciones y los controles fitosanitarios.",
    singleTrayOnHold: "{code} está en retención fitosanitaria",
    multipleTraysOnHold: {
      one: "1 bandeja está en retención fitosanitaria",
      other: "{count} bandejas están en retención fitosanitaria",
    },
    doNotMoveList: "No mover, vender ni tratar: {list}.",
    openTray: "Abrir {code}",
    benchesDueCheck: {
      one: "A 1 mesa le toca control fitosanitario",
      other: "A {count} mesas les toca control fitosanitario",
    },
    andMorePlaces: "{names} y {count} más",
    checkPlantHealth: "Revisar sanidad vegetal",
  },
  inlinePotSize: {
    emptyNotice:
      "Aún no has añadido tamaños de maceta. Añade uno aquí, por ejemplo 9cm o 2L, o sigue sin él.",
    addNow: "Añadir un tamaño ahora",
    commonAria: "Tamaños de maceta habituales",
    nameLabel: "Nombre del tamaño de maceta",
    namePlaceholder: "Por ejemplo, 9cm o 2L",
    nameRequired: "Escribe un nombre para el tamaño, por ejemplo 9cm o 2L.",
    duplicate: "Ya hay un tamaño de maceta con ese nombre.",
    saveFailed:
      "No se ha podido guardar ese tamaño de maceta. Vuelve a intentarlo.",
    adding: "Añadiendo…",
    addButton: "Añadir tamaño de maceta",
  },
  readLabel: {
    sectionAria: "Leer un sobre de semillas",
    button: "Leer una foto del sobre de semillas",
    onlineHint:
      "Tu foto va a «Preguntar a Hortiplanner», que lee el sobre y rellena lo que puede para que lo compruebes. No se envía nada de tus registros.",
    offlineHint:
      "Para leer una foto hace falta cobertura. Aun así puedes rellenarlo a mano.",
    photoAlt: "El sobre de semillas",
    readingStatus: "Hortiplanner está leyendo el sobre.",
    readingBody:
      "Hortiplanner está leyendo el sobre. Suele tardar unos segundos.",
    stopReading: "Dejar de leer",
    readCompleteStatus:
      "Ya se ha leído el sobre. Compara los datos con la foto.",
    heading: "Lo que pone en el sobre",
    checkStockHint:
      "Compara cada dato con la foto. No se guarda nada hasta que guardes el sobre de semillas.",
    checkBatchHint:
      "Compara cada dato con la foto. No se guarda nada hasta que empieces el lote.",
    fields: {
      plant: "Planta",
      variety: "Variedad",
      supplier: "Proveedor",
      supplierPassportNumber: "Número de pasaporte del proveedor",
      lotOrReference: "Lote o referencia",
      sowBy: "Sembrar antes de",
      contentsAsPrinted: "Contenido",
      seedCount: "Número de semillas",
      price: "Precio",
    },
    priceNotPoundsNote:
      "Esto no se ha podido leer como un precio en libras, así que el coste lo pones tú.",
    unsureNote: "Esto no se veía claro en la foto. Compruébalo bien.",
    notFound: "Esto no estaba en el sobre.",
    keepWithStock: "Guardar esta foto con este sobre de semillas.",
    keepWithBatch: "Guardar esta foto con el lote.",
    costUnderCent: "Leer esta foto ha costado menos de 1 centavo.",
    costAbout: "Leer esta foto ha costado unos {amount}.",
    useDetails: "Usar estos datos",
    takeAnother: "Hacer otra foto",
    carryOnWithout: "Seguir sin la foto",
    pictureUnusable:
      "No se ha podido usar esa imagen. Haz una foto nueva con la cámara.",
    notAPacket:
      "Eso no parece un sobre de semillas, así que no se ha rellenado nada. Haz otra foto en la que la cara impresa llene la imagen, o rellénalo a mano.",
    tooHardToRead:
      "La letra de esa foto no se leía bien, así que no se ha rellenado nada. Prueba más de cerca y con buena luz, o rellénalo a mano.",
    tooManyThisHour:
      "Se ha usado mucho «Preguntar a Hortiplanner» en esta hora, así que aún no puede leer otra foto. Rellénalo a mano o vuelve a intentarlo más tarde.",
    readFailed:
      "No se ha podido leer la foto. Vuelve a intentarlo o rellénalo a mano.",
    stopped:
      "Has parado la lectura, así que no se ha rellenado nada. Haz otra foto o rellénalo a mano.",
  },
  sowBy: {
    legend: "Fecha límite de siembra o de uso, según el sobre",
    monthLabel: "Mes",
    noDate: "Sin fecha",
    yearLabel: "Año",
    notSet: "Sin indicar",
  },
  trayLayoutPicker: {
    whatSort: "¿Qué tipo de bandejas?",
    helpTopic: "las bandejas de siembra y de alvéolos",
    seedTrays: "Bandejas de siembra",
    moduleTrays: "Bandejas de alvéolos",
    howManyCells: "¿Cuántos alvéolos tiene cada bandeja?",
    cellsInEachTray: "Alvéolos por bandeja",
    anotherSize: "Otro tamaño",
    cellsHintRange: "Escribe un número entero del 2 al 1,000.",
    cellsHintChoose: "Elige cuántos alvéolos tiene cada bandeja.",
    howManyTrays: "¿Cuántas bandejas?",
    adjustTraysAria: "Ajustar el número de bandejas",
    halfTrayFewerAria: "−½, media bandeja menos",
    halfTrayMoreAria: "+½, media bandeja más",
    invalidCount:
      "Escribe un número entero de plantas dentro de lo disponible.",
    sayHowManyPlants: "Di cuántas plantas van en estas bandejas.",
  },
  cropCard: {
    sharedWithOtherPlants: "compartido con otras plantas",
    stageTotalsAria: "{name} en cada fase",
    showFewer: "Ver menos",
    showMore: "Mostrar {count} más",
  },
  article: {
    showLess: "Ver menos",
    readMore: "Leer más",
    fromCredit: "De {credit}",
    fromLead: "Desde",
  },
  plantCard: {
    loadFailed:
      "No se ha podido cargar esta planta. Vuelve a intentarlo en un momento.",
    opening: "Abriendo esta planta…",
    lookupUnavailable:
      "No se ha podido acceder a los datos de plantas en internet, así que puede faltar algo.",
    seedPassportRequired:
      "Las plantas lo necesitan si se venden a una empresa, se piden por internet, por teléfono o por correo, o se llevan a más de 10 millas (16 km) a otro terreno o a uno con registro propio. La semilla que compres también debe llegar con uno, y necesita otro si la vendes a una empresa, o por internet, por teléfono o por correo.",
    seedPassportReview:
      "Las plantas lo necesitan si se venden a una empresa, se piden por internet, por teléfono o por correo, o se llevan a más de 10 millas (16 km) a otro terreno o a uno con registro propio. Comprueba si la semilla comprada necesita un pasaporte del proveedor.",
    seedPassportNotSeed:
      "Las plantas lo necesitan si se venden a una empresa, se piden por internet, por teléfono o por correo, o se llevan a más de 10 millas (16 km) a otro terreno o a uno con registro propio. La semilla no.",
    facts: {
      family: "Familia",
      nativeToUk: "Autóctona del Reino Unido",
      category: "Categoría",
      position: "Exposición",
      watering: "Riego",
      hardiness: "Resistencia al frío",
      xylellaHost: "Hospedante de Xylella",
      ukPlantPassport: "UK Plant Passport",
      protectedVariety: "Variedad protegida",
    },
    helpTopics: {
      xylellaHost: "Hospedante de Xylella",
      ukPlantPassport: "UK Plant Passport",
      protectedVariety: "variedad protegida",
    },
    nativeYes: "Sí",
    nativeNo: "No, introducida",
    xylellaNotMarked: "Aún sin indicar",
    savingPhoto: "Guardando la foto…",
    changePhoto: "Cambiar foto",
    addPhoto: "Añadir una foto",
    hidingPhoto: "Ocultando…",
    hideWrongPhoto: "Ocultar foto equivocada",
    showingPhoto: "Mostrando…",
    showOnlinePhoto: "Mostrar foto de internet",
    photoNowMain: "Tu foto es ahora la imagen principal de esta planta.",
    hideOnlineFailed:
      "No se ha podido ocultar la foto de internet. Vuelve a intentarlo.",
    showOnlineFailed:
      "No se ha podido volver a mostrar la foto de internet. Vuelve a intentarlo.",
    onlinePhotoHidden:
      "La foto de internet de la especie está oculta. Añade tu propia foto cuando quieras.",
    onlinePhotoShowing:
      "La foto de internet de la especie se vuelve a mostrar.",
    photoChangeOffline:
      "No se ha podido guardar ese cambio. Comprueba la conexión y vuelve a intentarlo.",
    speciesUpdated:
      "Se han actualizado los datos de internet de la especie. Se conservan tu nombre botánico y los datos de cuidado.",
    matchFailed: "No se ha podido asociar esa planta. Vuelve a intentarlo.",
    productionLoadFailed:
      "No se han podido cargar las bandejas con esta planta. Vuelve a intentarlo.",
    growingNowCount: {
      one: "En cultivo ahora (1 bandeja)",
      other: "En cultivo ahora ({count} bandejas)",
    },
    seedStockLoadFailed:
      "No se han podido cargar las semillas de esta planta en el almacén. Vuelve a intentarlo.",
    inSeedStore: "En el Almacén de semillas",
    startBatch: "Empezar un lote",
    growingNotesHeading: "Notas de cultivo",
    addGrowingNoteLabel: "Añadir una nota de cultivo",
    addNoteButton: "Añadir nota",
    noteEmptyError: "Escribe algo primero.",
    noNotesYet:
      "Todavía no hay notas. Añade lo que has aprendido al cultivarla.",
    aboutThisPlant: "Sobre esta planta",
    growingIt: "Cómo se cultiva",
    matchSpecificSpecies: "Asociar a una especie concreta",
    findPlantDetails: "Buscar los datos de esta planta",
    genusUpgradeHint:
      "Esta planta está vinculada a un género o a un nombre botánico incompleto. Elige abajo la especie exacta para que las etiquetas y los registros lleven el nombre correcto.",
    searchForThisPlant: "Buscar esta planta",
    wrongOnlineDetails: "¿Datos de internet o especie equivocados?",
    rematchHint:
      "Si la descripción, el árbol de familias o la foto de internet son de otra planta, busca abajo la especie correcta. Tu nombre botánico y los datos de cuidado se quedan como están. Si hace falta, cámbialos en «Cambiar los datos de esta planta».",
    updatingSpecies: "Actualizando los datos de internet de la especie…",
    searchRightSpecies: "Buscar la especie correcta",
    heroOnlinePhoto: "Foto de la especie en internet",
    heroOnlinePhotoCredit: "Foto de la especie en internet · {credit}",
  },
  plantPhotos: {
    kinds: {
      Flower: "Flor",
      Foliage: "Follaje",
      Habit: "Planta entera",
      Label: "Etiqueta",
      Other: "Otra cosa",
    },
    fallbackKind: "Foto",
    altCaption: "{plant}: {caption}",
    altKind: "{plant}: {kind}",
    problems: {
      maxReached:
        "Esta planta ya tiene 30 fotos, que es el máximo. Quita una que no necesites antes de añadir otra.",
      tooBig: "Esa foto es demasiado grande. Prueba con una más pequeña.",
      notAPhoto:
        "No se ha podido guardar porque no es una foto. Elige una foto.",
      offline:
        "No se ha podido guardar esa foto. Comprueba la conexión y vuelve a intentarlo.",
      generic: "No se ha podido guardar esa foto. Vuelve a intentarlo.",
    },
    heading: "Fotos de esta planta",
    loadError: "No se han podido cargar las fotos de la planta.",
    offlineNotice:
      "Las fotos no se pueden mostrar sin conexión. El resto de la página sigue funcionando.",
    emptyHidden:
      "La foto de internet de la especie está oculta para esta planta. Añade una foto abajo o elige «Mostrar foto de internet» arriba para recuperarla.",
    emptyUsingOnline:
      "Nadie ha añadido todavía una foto de esta planta, así que la imagen de arriba viene de internet. Añade una y se usará en su lugar.",
    emptyNone:
      "Todavía no hay fotos de esta planta. Añade una abajo para que todos la reconozcan.",
    stripAria: "Fotos de {plant}",
    mainPictureBadge: "{kind} · Imagen principal",
    addLegend: "Añadir una foto",
    saving: "Guardando la foto…",
    fromBatchesHeading: "Fotos de sus lotes",
    fromBatchesAria: "Fotos de los lotes de {plant}",
    batchPhotoAlt: "{plant}, lote {code}",
    batchLabel: "Lote {code}",
    batchLabelWithStage: "Lote {code} · {stage}",
    dialogAria: "Foto de {plant}",
    captionLabel: "¿Qué muestra esta foto? (Puedes dejarlo vacío).",
    kindLabel: "Tipo de foto",
    saveCaptionButton: "Guardar la descripción y el tipo",
    captionSaved: "La descripción y el tipo se han guardado.",
    captionSaveFailed:
      "No se ha podido guardar la descripción. Cierra la foto y vuelve a intentarlo.",
    captionSaveOffline:
      "No se ha podido guardar la descripción. Comprueba la conexión y vuelve a intentarlo.",
    isMainNotice: "Es la imagen principal de la planta.",
    useAsMain: "Usar como imagen principal",
    makeMainFailed:
      "No se ha podido poner como imagen principal. Vuelve a intentarlo.",
    makeMainOffline:
      "No se ha podido poner como imagen principal. Comprueba la conexión y vuelve a intentarlo.",
    removeOnlyConfirm:
      "¿Quitar esta foto? Es la única foto de esta planta y no se puede recuperar.",
    removeMainConfirm:
      "¿Quitar esta foto? Es la imagen principal de la planta, así que la más reciente de las otras ocupará su lugar. No se puede recuperar.",
    removeConfirm: "¿Eliminar esta foto? No se puede recuperar.",
    removeButton: "Eliminar esta foto",
    removeFailed: "No se ha podido quitar la foto. Vuelve a intentarlo.",
    removeOffline:
      "No se ha podido quitar la foto. Comprueba la conexión y vuelve a intentarlo.",
  },
  plantSearch: {
    defaultLabel: "¿Qué vas a plantar?",
    placeholder: "Lavanda, dedalera…",
    searching: "Buscando en las listas de plantas…",
    onlineUnavailable:
      "Ahora no podemos acceder a las listas de plantas de internet, así que solo ves las plantas guardadas.",
    yourPlants: "Tus plantas",
    recentPlants: "Plantas recientes",
    inYourSeedStore: "En tu Almacén de semillas",
    unlinkedPacketBadge: "Aún sin vincular a una planta",
    otherPlants: "Otras plantas",
    genusOnly: "Solo el género",
    nothingFound: "No se ha encontrado nada para «{query}».",
    addByHand: "¿No está? Añádela a mano",
    commonNameLabel: "Nombre común",
    commonNameRequired: "Escribe un nombre común para esta planta.",
    varietyLabel: "Variedad (si la hay)",
    botanicalNameLabel: "Nombre botánico (si lo sabes)",
    addThisPlant: "Añadir esta planta",
    searchInstead: "Mejor buscar",
  },
  plantCreation: {
    conditionalHerbVatNote:
      "La lavanda, el laurel, la manzanilla, el hisopo y la melisa llevan tipo cero solo cuando se cultivan y venden como hierbas de cocina en macetas individuales de menos de 2 litros; además, el laurel no debe superar los 50 cm de altura ni estar recortado o moldeado. Consulta a tu asesor si las vendes como ornamentales, en macetas más grandes o como laurel más alto o moldeado.",
  },
  familyTree: {
    ranks: {
      kingdom: "Reino",
      phylum: "Filo",
      class: "Clase",
      order: "Orden",
      family: "Familia",
      genus: "Género",
      species: "Especie",
    },
    heading: "Árbol familiar",
    loading: "Buscando el árbol familiar…",
    loadFailed:
      "Ahora no se ha podido cargar el árbol familiar. Lo demás de esta página sigue funcionando.",
    unlinkedManage:
      "Esta planta aún no está asociada a una especie, así que no podemos mostrar su árbol familiar. Búscala abajo, en «Buscar los datos de esta planta».",
    unlinkedStaff:
      "Esta planta aún no está asociada a una especie, así que no podemos mostrar su árbol familiar. El propietario puede asociarla desde esta página.",
    unavailable:
      "Ahora no podemos acceder a los datos de plantas de internet, así que falta el árbol familiar. Vuelve a mirarlo más tarde.",
    noClassification:
      "No hemos encontrado esta planta en la clasificación de internet, así que no hay árbol familiar.",
    introWithRelatives:
      "Este es el lugar de la planta entre las demás. En las ramas están sus parientes del vivero.",
    introNoRelatives:
      "Este es el lugar de la planta entre las demás, desde los grupos más amplios hasta la propia planta.",
    thisPlant: "Esta planta",
    hideBroader: "Ocultar los grupos más amplios",
    showBroader: "Mostrar los grupos más amplios",
    broaderAria: "Los grupos más amplios, a partir de: {rank}",
    treeAria:
      "Árbol familiar a partir de: {rank}, hasta esta planta y sus parientes del vivero",
    hidePlantsOfSpecies: {
      one: "Ocultar la única planta de esta especie",
      other: "Ocultar las {count} plantas de esta especie",
    },
    showPlantsOfSpecies: {
      one: "Mostrar la única planta de esta especie",
      other: "Mostrar las {count} plantas de esta especie",
    },
    hidePlantsInRank: {
      one: "Ocultar la única planta de este grupo ({rank})",
      other: "Ocultar las {count} plantas de este grupo ({rank})",
    },
    showPlantsInRank: {
      one: "Mostrar la única planta de este grupo ({rank})",
      other: "Mostrar las {count} plantas de este grupo ({rank})",
    },
    showFirstOfSpecies:
      "Mostrar solo las primeras {count} plantas de esta especie",
    showAllOfSpecies: "Mostrar las {count} plantas de esta especie",
    showFirstInRank:
      "Mostrar solo las primeras {count} plantas de este grupo ({rank})",
    showAllInRank: "Mostrar las {count} plantas de este grupo ({rank})",
    matchedToHigherRank:
      "Esta planta no está asociada a una sola especie, así que su árbol familiar termina en este nivel: {rank}.",
    noRelativesAtNursery:
      "Todavía no hay nada más en el vivero emparentado con esta planta.",
    noRelativesInFamily:
      "Todavía no hay nada más en el vivero de esta familia.",
    hideDistant: "Ocultar los parientes más lejanos",
    showDistant: {
      one: "Mostrar un pariente más lejano",
      other: "Mostrar {count} parientes más lejanos",
    },
    credits:
      "La clasificación es de la GBIF Backbone Taxonomy, compartida con licencia CC BY 4.0. Los nombres comunes son de iNaturalist.",
    seeGbif: "Ver la GBIF Backbone Taxonomy",
    goToINaturalist: "Ir a iNaturalist",
  },
  batchWhere: {
    heading: "Dónde está",
    noPlaceRecorded: "Sin ubicación registrada",
    loadFailed:
      "Ahora no se ha podido cargar dónde están las bandejas de este lote. Vuelve a intentarlo.",
    placesFromDevice:
      "Ahora no se han podido cargar las ubicaciones más recientes, así que ves las últimas guardadas en este dispositivo.",
    chooseDestination: "Elige adónde va.",
    movedWaiting: "Movida {code} a {place}",
    movedDone: "{code} se ha movido a {place}.",
    moveToLabel: "Mover a",
    choosePlaceholder: "Elegir…",
    moveIt: "Moverla",
    move: "Mover",
    savedStraightAway: "El movimiento se guarda al momento.",
  },
  healthCheck: {
    titles: {
      step1: "¿Dónde vas a hacer el control?",
      step2: "¿Qué encontraste?",
      step3: "Comprobar y guardar",
    },
    helpTopic: "el control fitosanitario",
    choices: {
      Clear: "Sin problemas",
      MinorProblem: "Problema menor",
      Suspected:
        "Sospecho una plaga o enfermedad grave que es obligatorio notificar",
    },
    shortChoices: {
      Clear: "Sin problemas",
      MinorProblem: "Problema leve",
      Suspected: "Posible plaga grave",
    },
    changeTrayAria: "Cambiar {code}",
    needsNoteTag: "Hace falta una nota",
    everyTrayLegend: "Todas las bandejas a la vez",
    everyTrayCaption:
      "Da la misma respuesta a todas las bandejas y luego cambia las que sean distintas.",
    sharedNoteLabel: "Una nota para cada bandeja que aún no la tenga",
    sharedNotePlaceholder: "Por ejemplo, pulgones por toda la mesa",
    useSharedNoteButton: {
      one: "Usar esta nota en 1 bandeja",
      other: "Usar esta nota en {count} bandejas",
    },
    typeNoteFirst: "Escribe antes una nota arriba.",
    eachTrayLegend: "Qué has encontrado en cada bandeja",
    trayGroupAria: "Qué has encontrado en {code}",
    whatDidYouSee: "¿Qué has visto en {code}?",
    minorPlaceholder: "Por ejemplo, pulgones en los brotes nuevos",
    suspectedPlaceholder:
      "Por ejemplo, bordes de hojas quemados en varias plantas",
    scanNotFound:
      "No hemos encontrado una ubicación con bandejas para esa etiqueta. Comprueba la etiqueta o elige una ubicación abajo.",
    missingNoteOnTray: "Escribe qué has encontrado en esta bandeja.",
    missingNotesSummary: "Escribe qué has encontrado en {trays}.",
    loadFailed:
      "No se han podido cargar las ubicaciones y las bandejas. Comprueba la cobertura y vuelve a intentarlo.",
    loading: "Estamos buscando las ubicaciones y las bandejas.",
    noPlacesWithTrays:
      "Ninguna de tus ubicaciones tiene bandejas, así que aún no hay nada que revisar. Mueve una bandeja a una ubicación y empieza el control de nuevo.",
    choosePlacesIntro:
      "Elige las ubicaciones que vas a revisar. Cada una incluye las bandejas de las ubicaciones que tiene dentro.",
    wholeSiteWarning:
      "Has elegido un terreno entero. Si revisas un invernadero, túnel o mesa cada vez, es más fácil mirar bien cada bandeja.",
    scanPlaceLabel: "Escanear la etiqueta de una ubicación",
    placeCodePlaceholder: "Código de ubicación",
    addPlaceButton: "Añadir esta ubicación",
    findPlaceLabel: "¿Sin etiqueta? Busca una ubicación",
    placeNamePlaceholder: "Nombre de la ubicación",
    placesLegend: "Ubicaciones con bandejas",
    dueHeading: "Toca revisar",
    otherPlacesHeading: "Otras ubicaciones",
    tickAllDue: "Marcar todas",
    untickAllDue: "Desmarcar todas",
    traysDue: {
      one: "{count} bandeja por revisar",
      other: "{count} bandejas por revisar",
    },
    includedWithParent: "Incluida con {parent}.",
    inParent: "En {parent}",
    traysCount: {
      one: "{count} bandeja",
      other: "{count} bandejas",
    },
    noMatchingPlace: "Ninguna ubicación con bandejas coincide con «{query}».",
    checkingInPlaces: {
      one: "Vas a revisar 1 bandeja en {places}.",
      other: "Vas a revisar {count} bandejas en {places}.",
    },
    existingHoldNote:
      "Una bandeja que ya está en retención fitosanitaria sigue retenida hasta que el propietario registre la autorización del inspector en la página de esa bandeja.",
    guideSummary: "Qué buscar en un control fitosanitario",
    guideBody:
      "Mira el envés de las hojas, los tallos y los brotes por si hay marchitez, hojas quemadas, ramas secas, agallas, cochinillas, mosca blanca, trips o manchas raras. En hospedantes de Xylella de alto riesgo (como lavanda, romero, olivo, adelfa y Polygala), vigila las quemaduras y las ramas secas y busca insectos de la espuma.",
    guideScorchAlt: "Quemadura en los bordes de hojas de adelfa",
    guideScorchCaption: "Hojas quemadas",
    guideDiebackAlt: "Ramas secas en un olivo",
    guideDiebackCaption: "Ramas secas",
    guideSpittlebugAlt: "Insecto de la espuma en el tallo de una planta",
    guideSpittlebugCaption: "Insecto de la espuma (vector)",
    noTraysInChosen: "No hay bandejas que revisar en las ubicaciones elegidas.",
    reviewAria: "Qué has encontrado",
    suspectedLabel:
      "Sospecha de plaga o enfermedad grave que es obligatorio notificar:",
    minorLabel: "Problema menor:",
    lookedAtPlantsCheckbox: "He mirado las plantas de estas ubicaciones.",
    aphaOwnerNotice: {
      one: "La bandeja que notificas quedará en retención fitosanitaria. Mantén las plantas aisladas. No las muevas, vendas ni trates sin instrucciones de la APHA. Notifica enseguida a la APHA lo que has encontrado en el 0300 1000 313.",
      other:
        "Las {count} bandejas que notificas quedarán en retención fitosanitaria. Mantén las plantas aisladas. No las muevas, vendas ni trates sin instrucciones de la APHA. Notifica enseguida a la APHA lo que has encontrado en el 0300 1000 313.",
    },
    aphaGuidanceLink: "Ir a la guía de notificación de la APHA",
    aphaStaffNotice: {
      one: "La bandeja que notificas quedará en retención fitosanitaria. Mantén las plantas aisladas. No las muevas, vendas ni trates, y avisa enseguida al propietario para que lo notifique a la APHA en el 0300 1000 313.",
      other:
        "Las {count} bandejas que notificas quedarán en retención fitosanitaria. Mantén las plantas aisladas. No las muevas, vendas ni trates, y avisa enseguida al propietario para que lo notifique a la APHA en el 0300 1000 313.",
    },
    cancelWithFindings:
      "Si sales ahora, lo que has anotado no se guardará. ¿Descartar este control?",
    cancelEmpty:
      "Todavía no se ha guardado nada. ¿Salir de este control fitosanitario?",
    keepChecking: "Seguir con el control",
    discardCheck: "Descartar el control",
    saveCheckButton: {
      one: "Guardar el control de 1 bandeja",
      other: "Guardar el control de {count} bandejas",
    },
    savingCheckStatus: "Estamos guardando el control.",
    checkingCountStatus: {
      one: "Vas a revisar 1 bandeja.",
      other: "Vas a revisar {count} bandejas.",
    },
    choosePlaceStatus: "Elige al menos una ubicación para continuar.",
    confirmLookedStatus:
      "Marca la casilla de arriba para confirmar que has mirado las plantas antes de guardar.",
    trayNotFoundError:
      "No se ha encontrado esta bandeja. Puede que se haya vaciado o movido desde que se abrió la lista.",
    traySaveFailedError:
      "No se ha podido guardar el control de esta bandeja. Comprueba la nota y vuelve a intentarlo.",
    trayOfflineError:
      "No hay conexión, así que esta bandeja aún no se ha guardado.",
    resultSaved: {
      one: "El control fitosanitario se ha guardado para 1 bandeja.",
      other: "El control fitosanitario se ha guardado para {count} bandejas.",
    },
    resultMinor: {
      one: "Se ha anotado un problema menor.",
      other: "Se han anotado {count} problemas menores.",
    },
    resultHeldOwner: {
      one: "1 bandeja está ahora en retención fitosanitaria, así que notifícalo a la APHA en el 0300 1000 313.",
      other:
        "{count} bandejas están ahora en retención fitosanitaria, así que notifícalo a la APHA en el 0300 1000 313.",
    },
    resultHeldStaff: {
      one: "1 bandeja está ahora en retención fitosanitaria, así que avisa enseguida al propietario para que lo notifique a la APHA.",
      other:
        "{count} bandejas están ahora en retención fitosanitaria, así que avisa enseguida al propietario para que lo notifique a la APHA.",
    },
    resultLeft: {
      one: "1 bandeja no se ha podido guardar y sigue en la lista. Vuelve a intentarlo cuando haya cobertura.",
      other:
        "{count} bandejas no se han podido guardar y siguen en la lista. Vuelve a intentarlo cuando haya cobertura.",
    },
    summaryAllClear: {
      one: "1 bandeja revisada: sin problemas.",
      other: "{count} bandejas revisadas: todas sin problemas.",
    },
    summaryWithFindings: {
      one: "1 bandeja revisada: {findings}.",
      other: "{count} bandejas revisadas: {findings}.",
    },
    summaryClearPart: "{count} sin problemas",
    summaryMinorPart: {
      one: "1 problema menor ({details})",
      other: "{count} problemas menores ({details})",
    },
    summarySuspectedPart: {
      one: "1 sospecha de plaga o enfermedad grave de notificación obligatoria ({details})",
      other:
        "{count} sospechas de plagas o enfermedades graves de notificación obligatoria ({details})",
    },
    findingOnTraysCount: {
      one: "{note} en 1 bandeja",
      other: "{note} en {count} bandejas",
    },
    findingOnLabels: "{note} en {labels}",
  },
  linkBatch: {
    steps: {
      chooseSource: "Elegir el origen",
      pickPacketOrInvoice: "Elegir sobre o factura",
      chooseInvoiceLine: "Elegir línea de factura",
      chooseSeedPacket: "Elegir sobre de semillas",
      details: "Datos",
      amountAndDetails: "Cantidad y datos",
      checkAndLink: "Revisar y vincular",
    },
    sectionAria: "Vincular el origen del lote {code}",
    heading: "Vincular el lote {code}",
    intro:
      "{plant} · Vincula este lote con su sobre en Almacén de semillas o con su factura de proveedor, para que los costes y los datos del pasaporte sigan juntos.",
    stepsAria: "Pasos para vincular el lote",
    loading: "Cargando Almacén de semillas y facturas de proveedor…",
    batchLoadFailed:
      "Ahora no se han podido cargar los datos de este lote. Vuelve a intentarlo.",
    step1Heading: "¿De dónde viene este lote?",
    seedStoreTitle: "Almacén de semillas",
    seedStoreDescription:
      "Vincula esta bandeja con un sobre o lote que ya esté en Almacén de semillas. Su coste y la cantidad que queda se actualizarán solos.",
    invoiceLineTitle: "Línea de factura de proveedor",
    invoiceLineBoughtInDescription:
      "Vincula estas plantas compradas directamente con su línea de factura de proveedor.",
    invoiceLineSeedDescription:
      "Vincula directamente con una línea de una factura de semillas antigua que no esté en Almacén de semillas.",
    step2SeedHeading: "Elige el sobre de semillas",
    step2InvoiceHeading: "Elige la línea de factura de proveedor",
    filterLabel: "Filtrar",
    filterSeedPlaceholder: "Busca por planta, proveedor o lote",
    filterInvoicePlaceholder: "Busca por proveedor, referencia o artículo",
    stockLoadFailed:
      "Ahora no se ha podido cargar Almacén de semillas. Vuelve a intentarlo.",
    noMatchingStock:
      "No se han encontrado sobres de {plant} en Almacén de semillas. Añade antes la factura de proveedor o el sobre y vuelve aquí.",
    stockBoughtMeta: "{remaining} · comprado: {bought}",
    lotSuffix: "Lote {reference}",
    purchasesLoadFailed:
      "Ahora no se han podido cargar las facturas de proveedor. Vuelve a intentarlo.",
    noMatchingLines:
      "No se han encontrado líneas de factura que coincidan. Comprueba que la factura se registró con el tipo de artículo correcto.",
    netCostMeta: "{amount} sin IVA",
    step3InvoiceHeading: "Confirmar los datos",
    step3SeedHeading: "Confirmar la cantidad y los datos",
    seedUsedLabel:
      "¿Cuánta semilla se ha usado en este lote? (opcional, unidad: {unit})",
    derivedFromSowing:
      "Calculado según cómo se sembró este lote ({summary}). Cámbialo si hace falta.",
    seedsCountFallback: {
      one: "1 semilla",
      other: "{count} semillas",
    },
    allLeftPreset: "Todo lo que queda ({amount})",
    halfLeftPreset: "Queda la mitad ({amount})",
    notSure: "No lo sé",
    fillMissingDetailsLabel:
      "Completar en este lote los datos vacíos de proveedor, lote/referencia o fecha límite de siembra con los del origen vinculado.",
    replaceSupplierLabel:
      "Cambiar el proveedor actual de este lote por {supplier} para que coincida con esta factura.",
    step4Heading: "Revisa antes de vincular",
    batchFact: "Lote",
    seedPacketFact: "Sobre de semillas",
    amountUsedFact: "Cantidad usada",
    amountNotSpecified: "Sin indicar (la cantidad no cambia)",
    supplierInvoiceFact: "Factura de proveedor",
    invoiceLineFact: "Línea de factura",
    fillMissingFact: "Completar los datos que faltan",
    keepBatchAsIs: "No, dejar el lote como está",
    historyNote:
      "Este vínculo queda en el historial de correcciones del lote, para que el rastreo y los datos del pasaporte estén completos.",
    linking: "Vinculando…",
    linkThisBatch: "Vincular este lote",
    onlySeedBatches:
      "Solo los lotes de semilla se pueden vincular con Almacén de semillas.",
    onlyOwnerInvoice:
      "Solo el propietario puede vincular directamente con una factura de proveedor.",
    chooseSeedPacketFirst: "Elige un sobre de semillas antes de continuar.",
    chooseInvoiceLineFirst:
      "Elige una línea de factura de proveedor antes de continuar.",
    positiveAmountError:
      "Escribe una cantidad usada mayor que cero (al menos 0.001), o déjala en blanco si no lo sabes.",
    onlyAmountLeft: {
      one: "En esa entrada de Almacén de semillas solo queda esto: {amount}.",
      other: "En esa entrada de Almacén de semillas solo queda esto: {amount}.",
    },
    linkedSeedDone: "El lote {code} ya está vinculado con Almacén de semillas.",
    linkedInvoiceDone:
      "El lote {code} ya está vinculado con la factura de proveedor.",
    refusals: {
      AlreadyLinked: "Este lote ya está vinculado con un origen.",
      CuttingsCannotLink:
        "Los lotes de esquejes vienen de una planta madre y no se pueden vincular con Almacén de semillas ni con una factura de proveedor.",
      SeedProvenanceCycle:
        "Elige semilla recogida de otro lote. Esta se recogió de este lote o de uno que salió de él.",
      PlantMismatch:
        "Ese sobre de semillas es de una planta distinta a la de este lote.",
      SeedStockDiscarded:
        "Ese sobre de semillas está marcado como desechado y no se puede vincular.",
      ExceedsRemainingSeed:
        "Esa cantidad es mayor que la que queda en Almacén de semillas. Escribe una menor o déjala en blanco.",
      UseSeedStock:
        "Esa línea de factura ya tiene un sobre en Almacén de semillas. Vincula el lote con Almacén de semillas.",
      SourceKindMismatch:
        "Ese origen no encaja con cómo empezó este lote, de semilla o comprado.",
      SupplierMismatch:
        "Este lote tiene ahora otro proveedor. Marca la casilla para cambiarlo por el de la factura, o elige la factura de proveedor correcta.",
      generic: "Ahora no se ha podido vincular este lote. Vuelve a intentarlo.",
    },
  },
  supplierRegistrations: {
    passportLabel: "Número de pasaporte fitosanitario de {supplier}",
    passportPlaceholder: "GB 123456",
    otherLabel: "Otros números de registro",
    otherPlaceholder: "Normas de semillas: 12345",
    savedStraightAway: "Se guardan enseguida para {supplier}.",
    saveNumbers: "Guardar números",
    passportSummary: "Número de pasaporte {number}.",
    noneYet: "Todavía no hay números de registro de {supplier}.",
    changeNumbers: "Cambiar números",
    addNumbers: "Añadir números",
    saveFailed: "No se han podido guardar los números. Acórtalos.",
    saveOffline: "No se han podido guardar los números. Comprueba la conexión.",
  },
  seedPlantPicker: {
    defaultLabel: "Planta",
    defaultSearchLabel:
      "Busca entre tus plantas o añade una de las listas de plantas",
    matchedPlantFallback: "Planta asociada",
    keepCurrentPlant: "Mantener la planta actual",
    changePlant: "Cambiar planta",
    archivedHint:
      "Estaba vinculado con {name}, que está archivada. Elige abajo una planta activa o déjalo sin asociar.",
    addingToCatalogue: "Añadiendo la planta a tu catálogo…",
    confirmNewTitle: "Confirma los datos de esta planta nueva",
    loadingSuggestions: "Buscando consejos de cultivo…",
    suggestionsFound: "Hay consejos de cultivo y se guardarán con esta planta.",
    commonNameLabel: "Nombre común",
    commonNameRequired: "Escribe un nombre común para esta planta.",
    varietyLabel: "Variedad (opcional)",
    varietyPlaceholder: "p. ej., Mammoth Mixed",
    botanicalLabel: "Nombre botánico (opcional)",
    botanicalPlaceholder: "p. ej., Lathyrus odoratus",
    categoryLabel: "Categoría (opcional)",
    categoryPlaceholder: "p. ej., anual, vivaz, hortaliza",
    vatRateLabel: "Tipo de IVA al vender",
    vatStandard: "Tipo general",
    vatReduced: "Tipo reducido",
    vatZero: "Sin IVA (tipo cero)",
    addAndSelect: "Añadir y elegir la planta",
    backToSearch: "Volver a la búsqueda",
    archivedConflict:
      "Esa planta está archivada en tu lista. Pide al propietario que la restaure o elige otra.",
    addSpeciesFailed:
      "Ahora no se ha podido añadir esa planta. Vuelve a intentarlo.",
    alreadyOnList:
      "Esa planta ya está en tu lista. Vuelve a la búsqueda y elígela allí.",
    saveManualFailed:
      "No se ha podido guardar esa planta. Comprueba el nombre y vuelve a intentarlo.",
  },
  editBatch: {
    title: "Editar el lote {code}",
    checkTitle: "Revisar los cambios",
    stepsAria: "Pasos para editar el lote",
    steps: {
      step1: "Datos básicos del lote",
      step2: "Fecha de inicio y cantidad",
      step3: "Proveedor, lote y origen",
      step4: "Revisar cambios",
    },
    sources: {
      SeedLot: "Semilla",
      BoughtIn: "Comprado",
      Cuttings: "Esquejes",
    },
    whenAsked: {
      SeedLot: "¿Cuándo se sembraron?",
      BoughtIn: "¿Cuándo llegaron?",
      Cuttings: "¿Cuándo se cortaron los esquejes?",
    },
    whenAskedRoughly: {
      SeedLot: "¿Cuándo se sembraron, más o menos?",
      BoughtIn: "¿Cuándo llegaron, más o menos?",
      Cuttings: "¿Cuándo se cortaron los esquejes, más o menos?",
    },
    changes: {
      plant: "Planta",
      source: "Origen",
      started: "Empezadas",
      howMany: "Cuántas",
      supplier: "Proveedor",
      lotOrReference: "Lote o referencia",
      motherPlant: "Planta madre",
      seedSown: "Semilla sembrada",
      sowBy: "Sembrar antes de",
      originCountry: "País de origen",
      seedUsed: "Semilla usada",
      purpose: "Uso",
      notKnown: "Desconocido",
      notSet: "Sin indicar",
    },
    thisBatchFallback: "este lote",
    notFound: "No se ha encontrado ese lote.",
    loadFailed: "Ahora no se ha podido cargar ese lote. Vuelve a intentarlo.",
    lookupFailedPlants:
      "No se han podido cargar las plantas de este lote, así que no se puede editar hasta que se carguen.",
    lookupFailedSuppliers:
      "No se han podido cargar los proveedores de este lote, así que no se puede editar hasta que se carguen.",
    lookupFailedBoth:
      "No se han podido cargar las plantas ni los proveedores de este lote, así que no se puede editar hasta que se carguen.",
    suppliersRefreshFailed:
      "Ahora no se han podido actualizar los proveedores. Vuelve a intentarlo.",
    suppliersRefreshOffline:
      "Ahora no se han podido actualizar los proveedores. Comprueba la conexión y vuelve a intentarlo.",
    latestCheckFailed:
      "Ahora no se han podido comprobar los últimos datos del lote. Vuelve a intentarlo.",
    step1Intro:
      "Cambia la planta o cómo empezó este lote, mueve sus bandejas o añade fotos del sobre y la etiqueta. Las fotos y los movimientos se guardan al momento.",
    photosSavedNote: "Las fotos se guardan en cuanto se hacen.",
    plantLabel: "Planta",
    otherWorkRecordedSource:
      "Desde entonces se ha registrado más trabajo en estas plantas, así que ya no se puede cambiar cómo empezaron.",
    motherPlantLockedSource:
      "Estos esquejes están vinculados a una planta madre, así que no se pueden cambiar la planta ni cómo empezaron.",
    uncountedLockedSource:
      "Estas semillas se sembraron sin contar, así que aquí no se puede cambiar cómo empezaron.",
    purposeLegend: "¿Para qué son estas plantas?",
    step2Intro:
      "Corrige cuándo empezó este lote y con cuántas semillas o plantas.",
    howMuchSeedLegend: "¿Cuánta semilla se puso?",
    aboutHowManySeedsLabel: "Semillas, más o menos",
    gramsOfSeedLabel: "Gramos de semilla",
    wholePacketsLabel: "¿Cuántos sobres enteros? (opcional)",
    packetSaysLabel: "¿Qué pone en el sobre? (opcional)",
    sownWithoutCountingNote:
      "Se sembraron sin contar, así que el número saldrá al contarlas cuando germinen o se repiquen.",
    quantityWillClearWarning:
      "Se quitará la cantidad de la bandeja ({quantity}) y aparecerá sin contar hasta que alguien la cuente.",
    iDontKnow: "No lo sé",
    howManySeedsWentIn: "Cuántas semillas se pusieron",
    howManyToStartWith: "Cuántas había al empezar",
    otherWorkUncountedHint:
      "Desde la siembra se ha registrado más trabajo en estas plantas, así que el día de siembra solo se puede adelantar. Aún puedes ajustar cuánta semilla se puso y cuánta salió de Almacén de semillas.",
    otherWorkStartedWithHint:
      "Este lote empezó con {quantity}. Desde entonces se ha registrado más trabajo, así que el día solo se puede adelantar, y cómo empezó y el número quedan como están. Usa «Contar» para corregir el número.",
    otherWorkUnknownDateHint:
      "Este lote se registró con {quantity}. Desde entonces se ha registrado más trabajo, así que cómo empezó y el número quedan como están. Usa «Contar» para corregir el número.",
    noStartEventHint:
      "Este lote no empezó con una siembra, una llegada ni esquejes, así que aquí no se pueden cambiar cómo empezó, el día ni el número.",
    usedFromSeedStoreLabel: "Usado de Almacén de semillas ({unit})",
    leaveBlankIfNotSure: "Déjalo en blanco si no lo sabes",
    currentSeedBalance: "Queda ahora en Almacén de semillas: {balance}.",
    wholePacketPreset: "Sobre entero ({amount})",
    halfPacketPreset: "Medio sobre (0.5)",
    notSure: "No lo sé",
    step3CuttingsIntro:
      "Registra la planta madre y el país de origen para el rastreo de este lote.",
    step3OtherIntro:
      "Anota el proveedor, el lote o referencia, la fecha límite de siembra y el país de origen para poder rastrear este lote más adelante.",
    motherPlantLockedNote:
      "Estos esquejes vienen de {mother} y siguen con esa planta madre.",
    motherPlantLabel: "Planta madre",
    supplierLabel: "Proveedor",
    notListed: "No está en la lista",
    lotOrReferenceLabel: "Lote o referencia",
    lotOrReferenceHint:
      "Copia el número de lote del sobre para poder rastrear la semilla si hay algún problema.",
    originCountryLabel: "País de origen",
    somewhereElse: "Otro lugar…",
    originCountryHint:
      "Es donde se cultivaron la semilla o las plantas. Figura en el sobre o en la etiqueta del proveedor.",
    twoLetterCodeLabel: "Código de país de dos letras, como NL",
    boughtInNeedsSupplier:
      "Las plantas compradas necesitan su proveedor para poder rastrearlas más adelante.",
    notLinkedHeading:
      "Aún sin vincular con Almacén de semillas ni con una factura de proveedor",
    notLinkedBody:
      "Vincula este lote a su sobre del Almacén de semillas o a su factura de proveedor para completar el coste y la procedencia.",
    sayWhereItCameFrom: "Indicar de dónde vino",
    skipOptionalDetails: "Omitir los datos opcionales",
    checkTheChanges: "Revisar los cambios",
    nothingChanged: "No ha cambiado nada.",
    onlyPhotosChanged: {
      one: "La foto se ha guardado. No ha cambiado nada más.",
      other: "Las fotos se han guardado. No ha cambiado nada más.",
    },
    backToBatch: "Volver al lote",
    correctionsKeptNote:
      "Estas correcciones se guardan con tu nombre y salen en el informe de rastreo del lote.",
    keptReceivedPassports: {
      one: "Su pasaporte recibido conserva lo que llevaba impreso; añade uno nuevo si las plantas vinieron con otro.",
      other:
        "Sus {count} pasaportes recibidos conservan lo que llevaban impreso; añade uno nuevo si las plantas vinieron con otro.",
    },
    keptSplitBatches: {
      one: "El lote separado de él conserva sus propios datos.",
      other: "Los {count} lotes separados de él conservan sus propios datos.",
    },
    saveChanges: "Guardar cambios",
    changeSomethingElse: "Cambiar algo más",
    savedDone: "Lote {code} corregido",
    errors: {
      aboutRange:
        "Escribe un número entero de semillas entre 1 y 1,000,000 antes de continuar.",
      gramsRange:
        "Escribe el peso de la semilla en gramos, mayor que 0 y hasta 10,000.",
      packetSaysMax:
        "Lo que pone en el sobre no puede pasar de 200 caracteres.",
      wholePacketsRange:
        "Escribe un número entero de sobres entre 1 y 1,000,000 antes de continuar.",
      seedUsedPositive:
        "Escribe una cantidad de semilla usada mayor que cero (al menos 0.001), o elige «No lo sé».",
      quantityRange:
        "Escribe un número entero de 1 a 1,000,000 antes de continuar.",
      sayHowManySeedsContinue:
        "Di cuántas semillas se pusieron antes de continuar.",
      sayHowManySeedsSave: "Di cuántas semillas se pusieron.",
      twoLetterCountry: "Escribe un código de país de dos letras, como NL.",
      motherMax:
        "El nombre de la planta madre no puede pasar de 200 caracteres.",
      referenceMax: "El lote o la referencia no puede pasar de 200 caracteres.",
      countInsteadSeed:
        "Desde la siembra se ha registrado más trabajo en esta bandeja, así que no puede cambiar entre contada y sin contar. Usa «Contar» en la bandeja para darle un número.",
      countInsteadOther: "Di cuántas había al empezar.",
      linkedSource:
        "Este lote está vinculado con un sobre de semillas o una factura de proveedor, así que la planta y el tipo de origen tienen que encajar con ese vínculo.",
      seedOnly:
        "Eso dejaría una bandeja en un almacén o caja de semillas. Muévela primero a un invernadero, mesa o bancal.",
      onSite:
        "Así la bandeja quedaría directamente en el terreno, y eso no es posible. Muévela antes a un invernadero, una mesa o un bancal.",
      exceedsRemainingSeed:
        "Esa cantidad es mayor que la semilla que queda en Almacén de semillas. Comprueba lo que queda en el sobre o escribe una cantidad menor.",
      seedStockClosed:
        "Esta semilla está marcada como terminada o desechada, así que no se puede cambiar cuánta se ha usado.",
      batchHasSales:
        "Este lote ya tiene ventas registradas, así que tiene que seguir marcado para la venta.",
      batchHasIssuedPassports:
        "Ya se han emitido pasaportes fitosanitarios a clientes para este lote, así que tiene que seguir marcado para la venta.",
      batchIsReady:
        "Este lote está marcado como listo para vender. Deshaz ese paso en la bandeja antes de cambiar para qué es.",
      startLocked:
        "Desde entonces se ha registrado más trabajo en estas plantas, así que no se pueden cambiar cómo empezaron, el día ni el número. Usa «Contar» para corregir el número.",
      badRequest:
        "No se ha podido guardar. Comprueba la cantidad sembrada, el proveedor y el código de país de dos letras.",
      batchMissing: "Ese lote ya no existe.",
      saveGeneric: "No se ha podido guardar. Vuelve a intentarlo.",
    },
  },
  labelSheets: {
    title: "Imprimir etiquetas en A4",
    helpTopic: "imprimir etiquetas en A4",
    helpText:
      "Se imprime en hojas A4 adhesivas con una impresora normal, así que no necesitas una impresora de etiquetas.",
    sentBanner:
      "Las etiquetas se abren en una pestaña nueva, listas para imprimir. Si no se ha abierto nada, permite las ventanas emergentes de Hortiplanner y créalas de nuevo.",
    tabs: {
      trays: "Bandejas",
      places: "Ubicaciones",
      plants: "Plantas",
    },
    findLabel: "Buscar",
    findTraysPlaceholder: "Planta, ubicación o código",
    findNamePlaceholder: "Nombre",
    chooseAllShown: "Seleccionar las {count} mostradas",
    whatToPrintAria: "Qué imprimir",
    nothingToShow: "No hay nada que mostrar.",
    noPlaceRecorded: "Sin ubicación registrada",
    stickerSheetLabel: "Hoja adhesiva",
    priceForLabel: "Precio para",
    noPrice: "Sin precio",
    startAtStickerLabel: "Empezar en la etiqueta",
    tapFirstFreeHint: "O toca la primera libre de una hoja ya empezada.",
    stickersGridAria: "Etiquetas de la hoja",
    startAtStickerAria: "Empezar en la etiqueta {number}",
    copiesOfEachLabel: "Copias de cada una",
    plainPaperOutlines: "Papel normal: dibujar líneas de corte",
    previewAlt: "La primera hoja de etiquetas, tal como se imprimirá",
    makeLabels: "Crear las etiquetas",
    drawingSheet: "Dibujando la hoja…",
    showFirstSheet: "Mostrar la primera hoja",
    chooseSomethingToPrint: "Elige algo para imprimir.",
    sheetSummary:
      "{labels} en {sheets}. Imprime a tamaño real (100 %), no con «ajustar a la página».",
    labelCount: {
      one: "1 etiqueta",
      other: "{count} etiquetas",
    },
    sheetCount: {
      one: "1 hoja",
      other: "{count} hojas",
    },
    tooManyLabels:
      "Son {count} etiquetas y se pueden crear 300 como máximo a la vez. Elige menos, o menos copias de cada una.",
    needsConnection: "Las hojas de etiquetas necesitan conexión.",
    signedOut:
      "Se ha cerrado tu sesión. Inicia sesión de nuevo y crea las etiquetas.",
    missingTarget:
      "Uno de los elegidos ya no existe. Vuelve atrás y elige de nuevo.",
    makeFailed: "No se han podido crear las etiquetas. Vuelve a intentarlo.",
    failedItems: {
      sheetSizes: "tamaños de hoja",
      trays: "bandejas",
      places: "ubicaciones",
      plants: "plantas",
      potSizes: "tamaños de maceta",
    },
    failedLoadSummary:
      "Ahora no se ha podido cargar esto: {items}. Vuelve a intentarlo.",
  },
  manyTrays: {
    sectionAria: "Trabajar con las bandejas elegidas",
    chosenCount: {
      one: "1 bandeja elegida",
      other: "{count} bandejas elegidas",
    },
    hide: "Ocultar",
    actions: "Acciones",
    recording: "Registrando…",
    germinatedPrompt: {
      one: "¿Registrar 1 bandeja como germinada sin contar? Ahora no se cuentan plantas, así que cuenta la bandeja más tarde, cuando puedas.",
      other:
        "¿Registrar {count} bandejas como germinadas sin contar? Ahora no se cuentan plantas, así que cuenta cada bandeja más tarde, cuando puedas.",
    },
    notAllSownWarning:
      "Algunas de las bandejas elegidas ya no están en la fase «Sembrado», así que no se puede registrar en ellas.",
    recordGermination: "Registrar germinación",
    germinatedWaiting: "{code} registrada como germinada sin contar",
    germinatedDone: {
      one: "1 bandeja registrada como germinada sin contar",
      other: "{count} bandejas registradas como germinadas sin contar",
    },
    readyPrompt: {
      one: "¿Marcar 1 bandeja como lista para vender?",
      other: "¿Marcar {count} bandejas como listas para vender?",
    },
    markReady: "Marcar como lista",
    readyWaiting: "{code} marcada como lista",
    readyDone: {
      one: "1 bandeja marcada como lista",
      other: "{count} bandejas marcadas como listas",
    },
    moveLabel: {
      one: "Mover 1 bandeja a",
      other: "Mover {count} bandejas a",
    },
    noPlacesSaved:
      "Todavía no hay ubicaciones guardadas en este dispositivo. Vuelve a conectarte para cargarlas antes de mover bandejas.",
    placesFromDevice:
      "Ahora no se han podido cargar las ubicaciones más recientes, así que esta lista es la última guardada en este dispositivo.",
    moveThem: "Mover",
    theNewPlace: "la nueva ubicación",
    movedWaiting: "Movida {code} a {place}",
    movedDone: {
      one: "1 bandeja movida a {place}",
      other: "{count} bandejas movidas a {place}",
    },
    productLabel: "Producto",
    mappLabel: "Número MAPP (opcional)",
    mappPlaceholder: "p. ej., MAPP 19999",
    doseLabel: "Dosis",
    areaTreatedLabel: "Superficie tratada",
    plantsAutoRecorded: "Las plantas de cada bandeja se registran solas.",
    recordTreatment: "Registrar tratamiento",
    fillTreatmentHint:
      "Rellena el producto, la dosis y qué has tratado, y entonces podrás registrarlo.",
    treatedWaiting: "Tratada {code} con {product}",
    treatedDone: {
      one: "{product} registrado en 1 bandeja",
      other: "{product} registrado en {count} bandejas",
    },
    noteLabel: "Nota",
    notePrivacyHint:
      "Las notas se conservan de forma permanente. No incluyas nombres ni datos de contacto de personas.",
    recordNote: "Registrar nota",
    typeNoteFirst: "Escribe antes una nota arriba.",
    noteWaiting: "Nota en {code}",
    noteDone: {
      one: "Nota añadida a 1 bandeja",
      other: "Nota añadida a {count} bandejas",
    },
    lostPrompt: {
      one: "¿Marcar como perdidas todas las plantas de 1 bandeja? La bandeja quedará vacía.",
      other:
        "¿Marcar como perdidas todas las plantas de {count} bandejas? Las bandejas quedarán vacías.",
    },
    lostReasonLabel: "¿Por qué se han perdido?",
    lostNoteLabel: "Nota (opcional)",
    lostConfirmTitle: {
      one: "¿Registrar como perdidas todas las plantas de 1 bandeja ({reason})?",
      other:
        "¿Registrar como perdidas todas las plantas de {count} bandejas ({reason})?",
    },
    lostConfirmEmpty: {
      one: "Esta bandeja quedará vacía.",
      other: "Todas las bandejas elegidas quedarán vacías.",
    },
    lostConfirmWithNote: {
      one: "También se le añadirá tu nota.",
      other: "También se añadirá tu nota a cada una.",
    },
    yesMarkLost: {
      one: "Sí, marcar 1 bandeja como perdida",
      other: "Sí, marcar {count} bandejas como perdidas",
    },
    goBack: "Volver",
    markLostButton: {
      one: "Marcar 1 bandeja como perdida",
      other: "Marcar {count} bandejas como perdidas",
    },
    lostWaiting: "Se han perdido todas las plantas de {code} ({reason})",
    lostDone: {
      one: "1 bandeja marcada como perdida ({reason})",
      other: "{count} bandejas marcadas como perdidas ({reason})",
    },
    actionButtons: {
      germinated: "Germinado",
      markReady: "Marcar como lista",
      move: "Mover",
      treated: "Tratado",
      note: "Nota",
      lost: "Pérdida",
      printLabels: "Imprimir etiquetas",
    },
    markReadyHiddenNote:
      "«Marcar como lista» no aparece porque algún recipiente elegido tiene plantas de exposición, para recoger semilla o de uso personal.",
    germinatedHiddenNote:
      "«Germinado» es solo para bandejas que siguen en la fase «Sembrado». Para registrarlo, quita la selección, elige «Sembrado» arriba y escoge desde ahí.",
    resultWaitingPartial: {
      one: "{count} de ellas espera cobertura en este dispositivo.",
      other: "{count} de ellas esperan cobertura en este dispositivo.",
    },
    resultWaitingAll: {
      one: "Está esperando cobertura en este dispositivo.",
      other: "Todas están esperando cobertura en este dispositivo.",
    },
    resultFailed: {
      one: "No se ha podido hacer en {labels}. Ábrela para ver por qué. Solo esa sigue elegida.",
      other:
        "No se ha podido hacer en {labels}. Ábrelas para ver por qué. Solo esas siguen elegidas.",
    },
  },
  startBatch: {
    stages: {
      findPlant: "Buscar la planta",
      howMany: "¿Cuántas?",
      whereFrom: "¿De dónde?",
      photos: "Fotos",
      whereGoing: "¿Adónde va?",
      checkAndStart: "Revisar y empezar",
    },
    stepsAria: "Pasos del lote nuevo",
    containerKinds: {
      Tray: "Bandeja",
      PotGroup: "Grupo de macetas",
      BenchLot: "Grupo suelto en una mesa",
      GardenBed: "Bancal",
    },
    inContainerKind: {
      Tray: "en una bandeja",
      PotGroup: "en un grupo de macetas",
      BenchLot: "en un grupo suelto sobre una mesa",
      GardenBed: "en un bancal",
    },
    photoChoices: {
      Packet: "Sobre de semillas",
      Label: "Etiqueta",
      Packaging: "Embalaje",
      Plant: "La propia planta",
    },
    sources: {
      SeedLot: "Semilla",
      BoughtIn: "Comprado",
      Cuttings: "Esquejes",
    },
    existingStages: {
      Germinated: "Plántulas",
      PottedOn: "En crecimiento",
      Ready: "Listo para vender",
    },
    whenAsked: {
      SeedLot: "¿Cuándo se sembraron?",
      BoughtIn: "¿Cuándo llegaron?",
      Cuttings: "¿Cuándo se cortaron los esquejes?",
    },
    whenAskedAlreadyGrowing: {
      SeedLot: "¿Cuándo se sembraron, más o menos?",
      BoughtIn: "¿Cuándo llegaron, más o menos?",
      Cuttings: "¿Cuándo se cortaron los esquejes, más o menos?",
    },
    startedLabel: {
      SeedLot: "Sembrado",
      BoughtIn: "Recibido",
      Cuttings: "Esquejes sacados",
    },
    readFromPhotoTag: "Leído de la foto",
    draftRestoredPlain:
      "Tu lote sin terminar ha vuelto, justo donde lo dejaste.",
    draftRestoredWithWarnings: "Tu lote sin terminar ha vuelto.",
    startAgain: "Empezar de nuevo",
    draftLoadBlocked:
      "Ahora no se ha podido recuperar tu lote sin terminar porque no se ha podido cargar esto: {lookups}. Tu borrador está a salvo, así que vuelve a intentarlo en un momento.",
    draftLookupNames: {
      plants: "plantas",
      potSizes: "tamaños de maceta",
      places: "ubicaciones",
      suppliers: "proveedores",
      supplierInvoices: "facturas de proveedor",
      motherPlants: "las plantas madre",
      seedStore: "almacén de semillas",
    },
    draftWarnings: {
      potSizeUnavailable:
        "El tamaño de maceta que elegiste ya no está disponible. Elige otro si hace falta.",
      placeUnavailable:
        "La ubicación que elegiste ya no está disponible. Elige otra si quieres registrar adónde van estas plantas.",
      lessSeedLeft:
        "Ahora queda menos semilla en ese sobre. Comprueba la cantidad antes de empezar.",
      seedPacketGone:
        "El sobre «{description}» ya no está disponible en Almacén de semillas. Elige otro o sigue sin él; el resto de los datos se ha conservado.",
      invoiceItemGone:
        "El artículo de factura «{description}» ya no se puede usar. Elige otro o sigue sin él; el resto de los datos se ha conservado.",
      supplierGone:
        "El proveedor que elegiste ya no está en tu lista. Elige uno de nuevo.",
      plantGone:
        "La planta que elegiste ya no está en tu lista de plantas activas. Elige otra; el resto de los datos se ha conservado.",
      motherGone:
        "La planta madre que elegiste ya no está en tu lista. Elige una de nuevo si hace falta.",
      photoNotKeptOne:
        "No se ha podido conservar esta foto: {label}. Añádela de nuevo en el paso «Fotos».",
      photoNotKeptMany:
        "No se han podido conservar estas fotos: {labels}. Añádelas de nuevo en el paso «Fotos».",
    },
    alreadySavedWithCount: {
      one: "Este lote ya se había guardado con 1 planta antes de que lo cambiaras. Ábrelo para hacer el cambio.",
      other:
        "Este lote ya se había guardado con {count} plantas antes de que lo cambiaras. Ábrelo para hacer el cambio.",
    },
    alreadySavedPlain:
      "Este lote ya se había guardado antes de que lo cambiaras. Ábrelo para hacer el cambio.",
    alreadySavedProduction:
      "Este lote ya se había guardado antes de que lo cambiaras. Búscalo en Producción y haz allí el cambio.",
    alreadySavedUncertain:
      "Puede que este lote ya se hubiera guardado antes de que lo cambiaras. Mira «Reciente» en «Registrar trabajo» antes de volver a intentarlo.",
    earlierBatchSavedCode:
      "Tu lote anterior ya se había guardado como {code}. Ahora empieza un lote nuevo.",
    earlierBatchSavedPlain:
      "Tu lote anterior ya se había guardado. Ahora empieza un lote nuevo.",
    earlierBatchCheckFailed:
      "Hortiplanner no ha podido comprobar si se guardó tu lote anterior. Cuando haya cobertura, mira «Reciente» en «Registrar trabajo» antes de elegir otra planta.",
    startSeparateHint:
      "Si querías tener los dos, empieza también un lote aparte.",
    openLabelButton: "Abrir {code}",
    startSeparateButton: "Empezar un lote aparte",
    fromSeedStoreBanner: "De Almacén de semillas:",
    fromInvoiceBanner: "De la factura:",
    fromSupplierInvoiceBanner: "De la factura de proveedor:",
    whereFromHeading: "¿De dónde viene este lote?",
    sowFromSeedStore: "Sembrar de Almacén de semillas",
    sowFromSeedStoreCount: "Sembrar de Almacén de semillas ({count})",
    fromSupplierInvoice: "De una factura de proveedor",
    fromSupplierInvoiceCount: "De una factura de proveedor ({count})",
    takeCuttings: "Cortar esquejes",
    alreadyGrowing: "Plantas que ya estoy cultivando",
    nothingLoaded:
      "No se ha podido cargar lo necesario para empezar un lote. Comprueba la cobertura y vuelve a intentarlo.",
    seedStoreLoadFailed:
      "No se han podido cargar los sobres de Almacén de semillas. Vuelve a intentarlo en un momento.",
    searchSeedPacketsAria: "Buscar sobres de semillas",
    searchSeedPacketsPlaceholder: "Buscar sobres por planta, proveedor o lote…",
    loadingSeedStore: "Cargando el almacén de semillas…",
    noActiveSeedPackets:
      "Todavía no hay sobres activos en Almacén de semillas.",
    noMatchingSeedPackets: "Ningún sobre activo coincide con la búsqueda.",
    seedPacketsListAria: "Sobres de Almacén de semillas",
    lotMeta: "Lote {reference}",
    sowByMeta: "Sembrar antes del {date}",
    invoiceLoadFailed:
      "No se han podido cargar las facturas de proveedor. Inténtalo de nuevo en un momento.",
    searchInvoiceItemsAria: "Buscar artículos de facturas de proveedor",
    searchInvoiceItemsPlaceholder:
      "Buscar por proveedor, número de factura, planta o fecha…",
    showStartedPlantLines:
      "Mostrar líneas de plantas que ya tienen lote ({count})",
    loadingInvoices: "Cargando facturas de proveedor…",
    noMatchingInvoiceItems:
      "Ningún artículo de factura coincide con la búsqueda.",
    noUnstartedInvoiceLines:
      "Todavía no hay líneas de plantas o semillas sin empezar en las facturas registradas.",
    invoiceItemsListAria: "Artículos de facturas de proveedor",
    invoiceLinePlantsCount: {
      one: "1 planta",
      other: "{count} plantas",
    },
    invoiceLinePlantsStarted: {
      one: "1 planta · empezado",
      other: "{count} plantas · empezado",
    },
    seedStoreBadge: "Almacén de semillas",
    logNewInvoicePdf: "Registrar una factura nueva en PDF",
    seedPacketCheckFailed:
      "Ahora no se ha podido comprobar ese sobre. Vuelve a intentarlo.",
    seedPacketNoLongerActive:
      "Ese sobre ya no está activo en Almacén de semillas. Elige otra línea o mira en Almacén de semillas.",
    cuttingsBanner:
      "Vas a cortar esquejes. Elige abajo la planta para escoger su planta madre.",
    alreadyGrowingBanner:
      "Vas a anotar plantas que ya estás cultivando. Elige abajo la planta y luego di cuántas tienes y en qué fase están.",
    packetSaysPlant:
      "En el sobre pone que es {name}. Elige abajo la planta que corresponde.",
    unlinkedSeedStockHint:
      "Este sobre de semillas aún no está vinculado a ninguna planta. Elige su planta abajo o añádela a mano.",
    plantsLoadFailed:
      "No se han podido cargar las plantas de tu vivero. Vuelve a intentarlo en un momento.",
    wikipediaSuggestions:
      "Estos datos vienen de Wikipedia y se guardan con la planta: {details}. Puedes cambiarlos en «Plantas».",
    varietyLabel: "Variedad (si la hay)",
    chooseDifferentPlant: "Elegir otra planta",
    matchingSeedSingle:
      "Tienes {remaining} de {plant} en Almacén de semillas. ¿Esta semilla salió de ahí?",
    useThisPacket: "Sí, usar este sobre",
    useThisSeed: "Sí, usar esta semilla",
    useSeedElsewhere: "No, vino de otro sitio",
    matchingSeedMultiple: {
      one: "Tienes 1 lote de {plant} en Almacén de semillas. ¿Esta semilla salió de él?",
      other:
        "Tienes {count} lotes de {plant} en Almacén de semillas. ¿Esta semilla salió de uno de ellos?",
    },
    useNamedLot: "Sí, usar {description} ({remaining})",
    stageQuestion: "¿En qué fase están?",
    onlyForSaleReady:
      "Solo las plantas para la venta se pueden marcar como listas para vender.",
    packetHolds: "En el sobre pone que contiene {contents}.",
    howMuchSeedLegend: "¿Cuánta semilla se puso?",
    aboutSeedsHint:
      "¿Cuántas semillas, más o menos? Calcula a ojo o pon lo que dice el sobre.",
    gramsLabel: "Gramos de semilla",
    howManyWholePackets: "¿Cuántos sobres enteros?",
    packetSaysLabel: "¿Qué pone en el sobre? (opcional)",
    packetSaysPlaceholder: "unas 250 semillas, o 1 g",
    overdrawLead: "No llega con lo registrado:",
    overdrawMessage:
      "En Almacén de semillas solo quedan {remaining}, menos que esta siembra ({used}). Actualiza antes el número de sobres en Almacén de semillas, o marca la casilla de abajo para dejar esta siembra sin medir.",
    overdrawCheckbox:
      "Dejar sin medir la semilla usada por ahora (confirmaré o ajustaré el número de sobres después)",
    stockUnmeasuredPreview:
      "No sabremos cuánta queda en el sobre. Confirma lo que queda en Almacén de semillas cuando termines de sembrar.",
    stockUncertainPreview:
      "Usa {used}. Mira después el sobre para confirmar lo que queda.",
    stockRemainderPreview: "Usa {used} y deja {left} en Almacén de semillas.",
    uncountedTrayNote:
      "La bandeja muestra cuánta semilla se puso hasta que alguien cuente lo que ha salido, al germinar o al repicar.",
    purposeLegend: "¿Para qué son estas plantas?",
    goingIntoLabel: "Va en",
    potSizesLoadFailed:
      "No se han podido cargar los tamaños de maceta. Vuelve a intentarlo en un momento.",
    potSizesRefreshFailed:
      "No se han podido actualizar los tamaños de maceta. Vuelve a intentarlo en un momento.",
    noPotSizesStaff:
      "Todavía no hay tamaños de maceta. Pide al propietario que los añada.",
    potSizeLabel: "Tamaño de maceta",
    notSet: "Sin indicar",
    noPotSizeCostWarning:
      "No se ha elegido tamaño de maceta, así que estas macetas no contarán en el coste del lote.",
    step2Blocked: {
      quantity:
        "Escribe un número entero de plantas de 1 a 1,000,000 antes de seguir.",
      grams: "Escribe el peso en gramos antes de seguir.",
      about: "Escribe un número aproximado de semillas antes de seguir.",
      packets:
        "Escribe un número entero de sobres de 1 a 1,000,000 antes de seguir.",
      overdraw:
        "Marca la casilla de arriba para dejar sin medir la semilla usada, o baja la cantidad.",
      layout: "Elige el tipo y el número de bandejas antes de seguir.",
      generic: "Completa los datos de arriba antes de seguir.",
    },
    alreadyGrowingStep3Hint:
      "Di cómo empezaron estas plantas y cuándo más o menos, si lo sabes.",
    protectedVarietyWarning:
      "{plant} está marcada como variedad protegida (derechos de obtentor). Para multiplicar variedades protegidas y venderlas suele hacer falta la licencia del obtentor.",
    invoiceLineStep3Note:
      "El proveedor, la fecha de llegada y el coste vienen de la línea de factura elegida. Elige abajo el país de origen.",
    madeSeedNote: "Ahora pone «Semilla» porque has leído un sobre de semillas.",
    iDontKnow: "No lo sé",
    mothersLoadFailed:
      "No se han podido cargar las plantas madre. Vuelve a intentarlo en un momento.",
    takenFromLabel: "Cortados de",
    noMotherPlantRecorded: "Sin planta madre registrada",
    newMotherLabel: "O una planta madre nueva",
    newMotherPlaceholder: "Junto a la puerta",
    addMotherButton: "Añadir esta planta madre",
    motherAddedListFailed:
      "La planta madre se ha añadido, aunque ahora no se ha podido cargar la lista actualizada.",
    motherDuplicate: "Esa planta ya tiene una planta madre con ese nombre.",
    motherNameRequired: "Pon un nombre a la planta madre.",
    suppliersLoadFailed:
      "No se han podido cargar los proveedores. Inténtalo de nuevo en un momento.",
    suppliersRefreshFailed:
      "No se han podido actualizar los proveedores. Vuelve a intentarlo en un momento.",
    supplierLabel: "Proveedor",
    notListed: "No está en la lista",
    newSupplierLabel: "Proveedor nuevo",
    newSupplierPhotoHint:
      "{name} aún no está en tu lista de proveedores. Pulsa «Añadir proveedor» para añadirlo.",
    newSupplierPassportLabel:
      "Su número de pasaporte fitosanitario (si lo sabes)",
    newSupplierPassportPlaceholder: "GB 123456",
    newSupplierOtherLabel: "Otros números de registro",
    newSupplierOtherPlaceholder: "Normas de semillas: 12345",
    addSupplierButton: "Añadir proveedor",
    supplierAlreadyListed: "Ese proveedor ya está en la lista.",
    supplierNameRequired: "Escribe un nombre.",
    pressAddSupplierFirst:
      "Pulsa «Añadir proveedor» para añadir {name} a tus proveedores, o borra el nombre para seguir sin proveedor.",
    lotOrReferenceLabel: "Lote o referencia",
    lotOrReferenceHint:
      "Copia el número de lote del sobre para poder rastrear la semilla si hay algún problema.",
    costLabelSeed: "¿Cuánto costó esta semilla? (£, opcional)",
    costLabelOnePlant: "¿Cuánto costó esta planta? (£, opcional)",
    costLabelPlants: "¿Cuánto costaron estas plantas en total? (£, opcional)",
    packetPriceWhole: "En el sobre pone {price}.",
    packetPriceHalf:
      "En el sobre pone {price} y se ha usado la mitad, así que se ha puesto {half}. Cámbialo si no es correcto.",
    packetPricePart:
      "En el sobre pone {price} y se ha usado una parte, así que pon más o menos lo que costó esa parte.",
    packetPriceDefault:
      "En el sobre pone {price}, así que se ha puesto eso. Cámbialo si solo se usó una parte del sobre.",
    costHelpSeed:
      "Pon lo que se pagó por la semilla de este lote, con el IVA incluido, tal como aparece en el sobre o el recibo. Si solo siembras una parte del sobre, pon más o menos esa parte del precio. Puedes dejarlo vacío y añadirlo más tarde.",
    costHelpOnePlant:
      "Pon lo que se pagó, con el IVA incluido. Puedes dejarlo vacío y añadirlo más tarde.",
    costHelpManyPlants:
      "Pon lo que se pagó por el total de {quantity}, con el IVA incluido, y no el precio de una. Puedes dejarlo vacío y añadirlo más tarde.",
    costNothingSeed: "No costó nada, porque era semilla nuestra o un regalo.",
    costNothingOnePlant: "No costó nada, porque fue un regalo.",
    costNothingManyPlants: "No costaron nada, porque eran un regalo.",
    costFromInvoiceNote:
      "El coste viene de la factura de proveedor, así que aquí no hay nada que añadir.",
    originCountryLabel: "País de origen",
    choosePlaceholder: "Elegir…",
    somewhereElse: "Otro lugar…",
    originCountryHint:
      "Es donde se cultivaron la semilla o las plantas. Figura en el sobre o en la etiqueta del proveedor.",
    twoLetterCodeLabel: "Código de país de dos letras, como NL",
    step3Blocked: {
      startDate: "Elige cuándo empezaron, más o menos, o pulsa «No lo sé».",
      supplierAndOrigin:
        "Elige el proveedor y un país de origen de dos letras antes de seguir.",
      supplier:
        "Las plantas compradas necesitan su proveedor para poder rastrearlas más adelante.",
      boughtInOrigin:
        "Elige el país de origen. Figura en la etiqueta del proveedor.",
      origin: "Elige un país de origen de dos letras antes de seguir.",
    },
    photosHint:
      "Haz una foto de lo que merezca la pena guardar. Todas son opcionales.",
    skipPhotos: "Omitir fotos",
    placesLoadFailed:
      "No se han podido cargar las ubicaciones. Vuelve a intentarlo en un momento.",
    placesRefreshFailed:
      "No se han podido actualizar las ubicaciones. Vuelve a intentarlo en un momento.",
    addedSitePrompt:
      "Se ha añadido {site}. Ahora añade dentro un invernadero, túnel o mesa, o sigue y elige una ubicación más tarde.",
    siteWithoutAreasOwner:
      "Tienes un terreno, pero todavía sin invernaderos, mesas ni bancales dentro. Añade uno ahora, o sigue y elige una ubicación más tarde.",
    siteWithoutAreasStaff:
      "Todavía no hay zonas de cultivo. Pide al propietario que añada una, o sigue y elige una ubicación más tarde.",
    noPlacesOwner:
      "Todavía no has añadido ubicaciones. Añade una ahora, o sigue y elígela más tarde.",
    noPlacesStaff:
      "Todavía no hay ubicaciones. Pide al propietario que las añada, o sigue y elige una más tarde.",
    addPlaceNow: "Añadir una ubicación ahora",
    placeLabel: "Ubicación",
    findPlaceLabel: "Buscar una ubicación",
    findPlacePlaceholder: "Invernadero, mesa o bancal…",
    noMatchingPlaces: "Ninguna ubicación coincide con esa búsqueda.",
    placesOrderHint: "Las ubicaciones usadas hace poco aparecen primero.",
    backToCheck: "Volver a revisar",
    checkIntro:
      "Revisa estos datos antes de empezar. Van en la etiqueta y se quedan en el registro del lote.",
    summary: {
      plant: "Planta",
      howMany: "Cuántas",
      seedSown: "Semilla sembrada",
      startDate: "Fecha de inicio",
      notKnownToday: "No se sabe (anotado hoy)",
      notChosenYet: "Sin elegir todavía",
      stage: "Fase",
      purpose: "Uso",
      supplier: "Proveedor",
      invoice: "Factura",
      lotOrReference: "Lote o referencia",
      sowBy: "Sembrar antes de",
      takenFrom: "Cortados de",
      motherPlantFallback: "Una planta madre",
      seedCost: "Coste de la semilla",
      onePlantCost: "Coste de la planta",
      manyPlantsCost: "Coste de las plantas",
      costNothing: "Nada",
      costInvalidValue: "«{value}», que no es un importe",
      costNotAdded: "Sin añadir todavía",
      originCountry: "País de origen",
      photos: "Fotos",
      photosNone: "Ninguno",
      place: "Ubicación",
      changeSr: "Cambiar {field}",
    },
    whereFromIncompleteError:
      "«¿De dónde?» no está completo: las plantas compradas necesitan proveedor, y todos los lotes su país de origen.",
    costInvalidError:
      "El coste en «¿De dónde?» no es un importe en libras y peniques. Cámbialo por uno, como 2.99, o déjalo vacío.",
    startBlocked: {
      plant: "Elige antes una planta.",
      cost: "Corrige o borra el coste antes de empezar este lote.",
      passport:
        "Completa arriba los datos del pasaporte fitosanitario, o quita el pasaporte y añádelo más tarde.",
    },
    startBatchButton: "Empezar el lote",
    plantErrors: {
      archived:
        "Esa planta se quitó de la lista. Pide al propietario que la restaure.",
      addSpeciesFailed:
        "No se ha podido añadir esa planta. Vuelve a intentarlo.",
      alreadyOnList: "Esa planta ya está en la lista. Vuelve atrás y búscala.",
      checkName: "Comprueba el nombre.",
    },
    photoErrors: {
      signedOut:
        "Se ha cerrado tu sesión. Vuelve a entrar para intentar guardar esta foto.",
      offline:
        "No se ha podido guardar esa foto. Deja Hortiplanner abierto y vuelve a intentarlo cuando haya cobertura.",
    },
    doneCounted: "Lote empezado: {quantity} {plant}. Etiqueta: {code}",
    doneCountedPhotosFailed: {
      one: "Lote empezado: {quantity} {plant}. Etiqueta: {code}. 1 foto no se ha guardado todavía.",
      other:
        "Lote empezado: {quantity} {plant}. Etiqueta: {code}. {count} fotos no se han guardado todavía.",
    },
    doneFromSowing: "Lote empezado: {plant}, de {sowing}. Etiqueta: {code}",
    doneFromSowingPhotosFailed: {
      one: "Lote empezado: {plant}, de {sowing}. Etiqueta: {code}. 1 foto no se ha guardado todavía.",
      other:
        "Lote empezado: {plant}, de {sowing}. Etiqueta: {code}. {count} fotos no se han guardado todavía.",
    },
    doneFromSeed: "Lote empezado: {plant}, de semilla. Etiqueta: {code}",
    doneFromSeedPhotosFailed: {
      one: "Lote empezado: {plant}, de semilla. Etiqueta: {code}. 1 foto no se ha guardado todavía.",
      other:
        "Lote empezado: {plant}, de semilla. Etiqueta: {code}. {count} fotos no se han guardado todavía.",
    },
  },
  transfer: {
    potOnTitle: "Trasplantar a maceta",
    prickOutTitle: "Repicar",
    allTakenPotOn: "Plantas trasplantadas en total",
    allTakenPrickOut: "Plantas repicadas en total",
    howManyPotOn: "¿Cuántas has trasplantado?",
    howManyPrickOut: "¿Cuántas has repicado?",
    howManyIntoThese: "¿Cuántas plantas van aquí?",
    theRestPreset: "El resto ({count})",
    limitMillion:
      "Puedes mover hasta 1,000,000 de plantas a la vez. Comprueba las cantidades.",
    tooManyOverLimit:
      "Son {over} más que las {available} que hay aquí. Quita algunas plantas de uno de los tamaños de bandeja.",
    everyPlantHasTray:
      "Todas las plantas tienen ya bandeja. Quita antes algunas de otro tamaño.",
    loadingPotSizes: "Estamos cargando los tamaños de maceta.",
    potSizesUnavailable:
      "No se han podido cargar los tamaños de maceta. Comprueba la conexión y vuelve a intentarlo.",
    potSizesRefreshFailed:
      "No se han podido actualizar los tamaños de maceta. Vuelve a intentarlo en un momento.",
    potSizesFromDevice:
      "Ahora no se han podido actualizar los tamaños de maceta, así que ves los últimos guardados en este dispositivo.",
    placesFailed:
      "Ahora no se han podido cargar las ubicaciones. Puedes dejar la bandeja donde está o volver a intentarlo.",
    placesFromDevice:
      "No se han podido actualizar las ubicaciones, así que ves las últimas guardadas en este dispositivo.",
    goingIntoLabel: "Va en",
    newPotSizeLabel: "Nuevo tamaño de maceta",
    noPotSizesStaff:
      "Todavía no hay tamaños de maceta. Pide al propietario que los añada.",
    placeLabel: "Ubicación",
    keepCurrentPlace: "Dejar en la ubicación actual ({place})",
    sameAsCurrentTray: "Igual que la bandeja actual",
    noPotSizeCostWarning:
      "No se ha elegido tamaño de maceta, así que estas macetas no contarán en el coste del lote.",
    roughCountIntro:
      "Aquí había unas {count}. Cuenta las plantas que has pasado.",
    uncountedIntro: "Cuenta las plantas según las vas pasando.",
    traySizesAria: "Tamaños de bandeja",
    traySizeHeading: "Tamaño de bandeja {number}",
    changeTraySizeAria: "Cambiar el tamaño de bandeja {number}",
    removeTraySizeAria: "Quitar el tamaño de bandeja {number}",
    finishTraySize: "Terminar con este tamaño de bandeja",
    addAnotherTraySize: "Añadir otro tamaño de bandeja",
    maxTraySizesNote: "Puedes usar hasta seis tamaños de bandeja a la vez.",
    plantsCount: {
      one: "1 planta",
      other: "{count} plantas",
    },
    checkCountsBeforeContinue:
      "Comprueba el número de plantas de cada tamaño antes de continuar.",
    allSizesTooMany: "{quantity} en {sizes} tamaños de bandeja, {over} de más",
    allSizesNoneLeft:
      "{quantity} en {sizes} tamaños de bandeja, sin que quede ninguna aquí",
    allSizesLeaving:
      "{quantity} en {sizes} tamaños de bandeja, y aquí quedan {left}",
    allSizesPlain: "{quantity} en {sizes} tamaños de bandeja",
    newLabelsNote: {
      one: "Tendrás 1 etiqueta nueva, una por tamaño de bandeja.",
      other: "Tendrás {count} etiquetas nuevas, una por tamaño de bandeja.",
    },
    chooseTrayHint:
      "Si usas bandejas de siembra o de alvéolos, elige «Bandeja» en «Va en».",
    anyLeftQuestion: "¿Queda alguna en la bandeja?",
    noneLeft: "No queda nada",
    leaveUncounted: "Dejar sin contar",
    roughlyHowMany: "Cuántas, más o menos",
    missingLeftAnswer:
      "Elige una de estas opciones para decir qué queda en la bandeja y pulsa «Hecho» otra vez.",
    roughlyHowManyLeft: "¿Cuántas quedan, más o menos?",
    nothingRecordedUntilDone: "No se registra nada hasta que pulses «Hecho».",
    sameSizeAsLast: "Es el mismo tamaño que el de la última bandeja.",
    staysInPlace: "Estas plantas se quedan en la misma ubicación.",
    changeTraysAria: "Cambiar el tamaño o el número de bandejas",
    changePlaceAria: "Cambiar adónde van estas plantas",
    madeTrayWords: {
      one: "1 planta en {trays}",
      other: "{count} plantas en {trays}",
    },
    queuedPotOn: "Trasplante: {count} {plant}",
    queuedPrickOut: "Repicado: {count} {plant}",
    remainingCounted: {
      one: " 1 sigue en {code}.",
      other: " {count} siguen en {code}.",
    },
    remainingRough: {
      one: " Más o menos 1 sigue en {code}.",
      other: " Unas {count} siguen en {code}.",
    },
    remainingSome: " Algunas siguen en {code}.",
    donePotOnMultiStored:
      "Trasplante: {count} {plant} en {sizes} tamaños de bandeja.{remaining}{countedNote}",
    donePrickOutMultiStored:
      "Repicado: {count} {plant} en {sizes} tamaños de bandeja.{remaining}{countedNote}",
    donePotOnSingleStored:
      "Trasplante: {count} {plant}.{remaining} Etiqueta nueva: {label}.{countedNote}",
    donePrickOutSingleStored:
      "Repicado: {count} {plant}.{remaining} Etiqueta nueva: {label}.{countedNote}",
    donePotOnMultiQueued:
      "Trasplante: {count} {plant} en {sizes} tamaños de bandeja.{remaining} Las etiquetas nuevas estarán listas cuando esto se envíe.",
    donePrickOutMultiQueued:
      "Repicado: {count} {plant} en {sizes} tamaños de bandeja.{remaining} Las etiquetas nuevas estarán listas cuando esto se envíe.",
    donePotOnSingleQueued:
      "Trasplante: {count} {plant}.{remaining} Su etiqueta nueva estará lista cuando esto se envíe.",
    donePrickOutSingleQueued:
      "Repicado: {count} {plant}.{remaining} Su etiqueta nueva estará lista cuando esto se envíe.",
  },
  workDays: {
    datedSuffix: ", fecha: {day}",
    newLabelPrefix: "Etiqueta nueva:",
    itsNewLabelPrefix: "Su etiqueta nueva",
    theNewLabelsPrefix: "Las etiquetas nuevas",
  },
} as const;
