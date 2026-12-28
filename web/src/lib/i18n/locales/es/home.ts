export const home = {
  greeting: "Hola, {name}",
  screenTitles: {
    home: "Registrar trabajo",
    container: "Bandeja",
    start: "Nuevo lote",
    healthCheck: "Control fitosanitario",
    camera: "Escanear",
    settings: "Ajustes",
    production: "Bandejas y trabajo en lote",
    place: "Ubicación",
    moveMany: "Mover bandejas",
    labelSheets: "Etiquetas en A4",
    plants: "Plantas",
    manage: "Gestionar",
    ask: "Preguntar a Hortiplanner",
    needs: "Para revisar",
  },
  crumbs: {
    recordWork: "Registrar trabajo",
    production: "Producción",
    scan: "Escanear",
    needsALook: "Para revisar",
    plants: "Plantas",
    ask: "Preguntar a Hortiplanner",
    settings: "Ajustes",
  },
  topbar: {
    ask: "Preguntar a Hortiplanner",
    recordedWorkRegionAria: "Trabajo registrado",
  },
  banners: {
    backupsStopped:
      "Es posible que las copias de seguridad se hayan detenido. Los registros del vivero no están protegidos hasta que se resuelva.",
    backupsNeverReported:
      "Hortiplanner nunca ha recibido aviso de las copias de seguridad. Comprueba que los registros del vivero se están copiando.",
    seeBackups: "Ver copias de seguridad",
    sending: "Enviando…",
    sendNow: "Enviar ahora",
    couldntBeSaved: "Esto no se pudo guardar: {description}",
    forgetIt: "Descartarlo",
    othersWaiting: {
      one: "{count} registro anotado por {name} está esperando en este dispositivo. Se enviará cuando {name} inicie sesión aquí.",
      other:
        "{count} registros anotados por {name} están esperando en este dispositivo. Se enviarán cuando {name} inicie sesión aquí.",
    },
    queueUpdateFailed:
      "Este dispositivo no ha podido actualizar el trabajo en espera. Comprueba su almacenamiento e inténtalo de nuevo.",
    queueKeepOpenFailed:
      "Este dispositivo no ha podido actualizar el trabajo en espera. Mantén abierto Hortiplanner e inténtalo de nuevo.",
    noPlaceLabel: "Ninguna ubicación tiene la etiqueta {code}.",
    againPrefix: "De nuevo: {description}",
    againWithLabel: "De nuevo: {description}{dot} Etiqueta: {code}",
    undonePrefix: "Deshecho: {words}",
    trayNotUndone: "{code} no se ha deshecho. {problem}",
    undoConfirm:
      "¿Deshacer «{description}»? Permanecerá en el historial de la bandeja marcado como deshecho.",
  },
  signal: {
    noSignal: "No hay señal.",
    cantReach:
      "Este dispositivo no puede conectar con Hortiplanner ahora mismo.",
    carryOn:
      "Puedes seguir registrando trabajo en las bandejas. Se guarda en este dispositivo y se envía más tarde.",
    waiting: {
      one: "{count} registro está esperando a enviarse. Mantén abierto Hortiplanner y saldrá en cuanto se pueda.",
      other:
        "{count} registros están esperando a enviarse. Mantén abierto Hortiplanner y saldrán en cuanto se pueda.",
    },
    alertsNotChecked:
      "Las alertas y las tareas no se pueden comprobar ahora mismo.",
    see: "Ver lo que está esperando",
    hide: "Ocultar lo que está esperando",
    listAria: "Trabajo que espera a enviarse",
  },
  gettingStartedDismissFailed:
    "La lista de primeros pasos se ha ocultado en este dispositivo, pero no se ha podido guardar en el servidor.",
  readyNotice:
    "Todo listo. Cuando pase algo con una bandeja, escanea su etiqueta y pulsa lo que ha pasado.",
  reloadButton: "Recargar",
  laterButton: "Más tarde",
  waitingBlockedAll: {
    one: "1 registro espera detrás de un trabajo que no se pudo guardar. Usa «Intentar de nuevo» o «Descartarlo» abajo para que se envíe.",
    other:
      "{count} registros esperan detrás de un trabajo que no se pudo guardar. Usa «Intentar de nuevo» o «Descartarlo» abajo para que se envíen.",
  },
  waitingBlockedSome: {
    one: "1 registro espera para enviarse ({blocked} detrás del trabajo de abajo que no se pudo guardar). Mantén Hortiplanner abierto cuando vuelvas a tener señal y usa abajo «Intentar de nuevo» o «Descartarlo» en lo que no se pudo guardar.",
    other:
      "{count} registros esperan para enviarse ({blocked} detrás del trabajo de abajo que no se pudo guardar). Mantén Hortiplanner abierto cuando vuelvas a tener señal y usa abajo «Intentar de nuevo» o «Descartarlo» en lo que no se pudo guardar.",
  },
  unsavedPhotosOneTray: {
    one: "1 foto aún no se ha guardado. Mantén Hortiplanner abierto y vuelve a su bandeja cuando tengas señal para reintentarlo.",
    other:
      "{count} fotos aún no se han guardado. Mantén Hortiplanner abierto y vuelve a su bandeja cuando tengas señal para reintentarlo.",
  },
  unsavedPhotosMultiTrays: {
    one: "1 foto aún no se ha guardado. Mantén Hortiplanner abierto y vuelve a su bandeja cuando tengas señal para reintentarlo.",
    other:
      "{count} fotos aún no se han guardado. Mantén Hortiplanner abierto y vuelve a sus bandejas cuando tengas señal para reintentarlo.",
  },
  otherWaitingNamed: {
    one: "1 registro de {name} espera en este dispositivo. Se enviará cuando {name} inicie sesión aquí.",
    other:
      "{count} registros de {name} esperan en este dispositivo. Se enviarán cuando {name} inicie sesión aquí.",
  },
  otherWaitingAnonymous: {
    one: "1 registro anterior espera en este dispositivo. Se enviará cuando inicie sesión aquí quien lo registró.",
    other:
      "{count} registros anteriores esperan en este dispositivo. Se enviarán cuando inicie sesión aquí quien los registró.",
  },
  signOutWaitingWorkSentence: {
    one: "1 registro tuyo todavía espera para enviarse y se enviará la próxima vez que inicies sesión en este dispositivo.",
    other:
      "{count} registros tuyos todavía esperan para enviarse y se enviarán la próxima vez que inicies sesión en este dispositivo.",
  },
  signOutWaitingPhotosSentence: {
    one: "Si cierras sesión se perderá 1 foto sin guardar en este dispositivo.",
    other:
      "Si cierras sesión se perderán {count} fotos sin guardar en este dispositivo.",
  },
  signOutWaitingBoth: "{waiting} {photos} ¿Cerrar sesión de todos modos?",
  signOutWaitingOnlyWork: {
    one: "1 registro tuyo todavía espera para enviarse y se enviará la próxima vez que inicies sesión en este dispositivo. ¿Cerrar sesión de todos modos?",
    other:
      "{count} registros tuyos todavía esperan para enviarse y se enviarán la próxima vez que inicies sesión en este dispositivo. ¿Cerrar sesión de todos modos?",
  },
  signOutWaitingOnlyPhotos: {
    one: "Si cierras sesión se perderá 1 foto sin guardar en este dispositivo. ¿Cerrar sesión de todos modos?",
    other:
      "Si cierras sesión se perderán {count} fotos sin guardar en este dispositivo. ¿Cerrar sesión de todos modos?",
  },
  signOutEverywhereBoth:
    "¿Cerrar sesión en este dispositivo y en todos los demás teléfonos y ordenadores en los que la tengas iniciada? {waiting} {photos}",
  signOutEverywhereWork: {
    one: "¿Cerrar sesión en este dispositivo y en todos los demás teléfonos y ordenadores en los que la tengas iniciada? 1 registro tuyo todavía espera para enviarse y se enviará la próxima vez que inicies sesión en este dispositivo.",
    other:
      "¿Cerrar sesión en este dispositivo y en todos los demás teléfonos y ordenadores en los que la tengas iniciada? {count} registros tuyos todavía esperan para enviarse y se enviarán la próxima vez que inicies sesión en este dispositivo.",
  },
  signOutEverywherePhotos: {
    one: "¿Cerrar sesión en este dispositivo y en todos los demás teléfonos y ordenadores en los que la tengas iniciada? Se perderá 1 foto sin guardar en este dispositivo.",
    other:
      "¿Cerrar sesión en este dispositivo y en todos los demás teléfonos y ordenadores en los que la tengas iniciada? Se perderán {count} fotos sin guardar en este dispositivo.",
  },
  signOutEverywhereFailed:
    "No se ha podido cerrar sesión en los otros dispositivos. Vuelve a intentarlo.",
  done: {
    savedOnDevice: "{message}. Guardado en este dispositivo por ahora.",
    seeTraysAt: "Ver las bandejas en {place}",
    undoQueuedFor:
      "Acción de deshacer guardada en este dispositivo por ahora: {words}",
  },
  lookup: {
    heading: "Buscar una bandeja o ubicación",
    useCamera: "Usar la cámara",
    codeLabel: "Escanea una etiqueta o escribe su código",
    codePlaceholderShort: "C000012",
    codePlaceholderLong: "Código de bandeja o ubicación",
    codeEmptyAlert:
      "El campo está vacío. Escanea una etiqueta o escribe el código impreso, como C000012 para una bandeja o P0003 para una ubicación.",
    openLabelButton: "Abrir esta etiqueta",
    findTrayLabel: "¿Sin etiqueta? Buscar una bandeja",
    findTrayPlaceholder: "Planta, ubicación o código",
    findTrayEmpty:
      "No hay ninguna bandeja con eso. Prueba con el nombre de la planta o pulsa la lupa de arriba.",
    fromDeviceNotice:
      "No se han podido cargar las últimas bandejas, así que se busca en las guardadas por última vez en este dispositivo.",
    traysFoundAria: "Bandejas encontradas",
    emptyContainer: "Vacía",
    noPlaceRecorded: "Sin ubicación registrada",
    showingFirst:
      "Mostrando las primeras {shown} de {total}. Escribe más para afinar.",
  },
  startSomethingNew: {
    heading: "Empezar algo nuevo",
    printLabelsA4: "Imprimir etiquetas en A4",
    printLabelsA4Hint:
      "Imprime etiquetas de bandejas, ubicaciones o plantas en hojas de pegatinas.",
  },
  recent: {
    heading: "Reciente",
    doItAgain: "Hacerlo de nuevo",
    showFewer: "Mostrar menos entradas",
    showAll: "Mostrar todo el trabajo reciente",
    showMore: "Ver más trabajo reciente",
    loadMore: "Cargar más trabajo reciente",
    loadMoreFailed:
      "No se ha podido cargar el trabajo anterior. Vuelve a intentarlo en un momento.",
    olderWorkHint:
      "Encontrarás el trabajo anterior en el historial de la bandeja.",
    undoAll: "Deshacer los {count}",
    hideTrays: "Ocultar bandejas",
    showTrays: {
      one: "Ver 1 bandeja",
      other: "Ver {count} bandejas",
    },
    confirmUndoGroup:
      "¿Deshacer «{summary}»? Cada registro se queda en el historial de su bandeja, marcado como deshecho.",
    empty:
      "Todavía no se ha registrado nada. Escanea una etiqueta, busca una bandeja o empieza un nuevo lote.",
    printLabel: "Imprimir etiqueta",
    printLabelCode: "Imprimir etiqueta {code}",
  },
  benchBar: {
    regionAria: "Fases del vivero",
    numbersFrom: "Estas cifras son de {when}.",
    numbersNotKnown: "Estas cifras no se pueden mostrar ahora mismo.",
    buying: "Compras",
    seedStore: "Almacén de semillas",
    growing: "Cultivo",
    ready: "Listo",
    plantLinesWaiting: {
      one: "línea de plantas pendiente",
      other: "líneas de plantas pendientes",
    },
    invoicesLogged: {
      one: "factura registrada",
      other: "facturas registradas",
    },
    packetsToCheck: {
      one: "{count} sobre · {uncertain} por revisar",
      other: "{count} sobres · {uncertain} por revisar",
    },
    packetsReadyToSow: {
      one: "sobre listo para sembrar",
      other: "sobres listos para sembrar",
    },
    traysGrowing: {
      one: "bandeja en cultivo",
      other: "bandejas en cultivo",
    },
    traysReadyToSell: {
      one: "bandeja lista para vender",
      other: "bandejas listas para vender",
    },
  },
  jobsDue: {
    needsAttention: "Resolver primero",
    needsALook: "Para revisar",
    goTo: "Ir a {place}",
    alertsRefreshFailed:
      "No se pudieron actualizar las alertas. Abre la campana para comprobar de nuevo.",
    jobsRefreshFailed:
      "No se pudieron actualizar las tareas. Comprueba tu conexión e inténtalo de nuevo.",
    jobDoneStatus: "{title} está hecha.",
    markDoneFailed: "No se pudo marcar como hecha.",
    markDoneOffline: "Hace falta señal para marcar una tarea como hecha.",
    undoTooLate:
      "Ya no se puede deshacer, porque una tarea solo puede deshacerse durante un cuarto de hora.",
    undoOffline: "Hace falta señal para deshacer.",
    heading: "Tareas pendientes",
    noneDueToday: "No hay tareas pendientes para hoy.",
    daysLate: {
      one: "{count} día de retraso",
      other: "{count} días de retraso",
    },
    dueToday: "Para hoy",
    lastDone: "última vez {day}",
    lastDoneBy: "última vez {day} por {by}",
    showFewerJobs: "Mostrar menos tareas",
    showAllJobsDue: {
      one: "Mostrar la tarea pendiente ({count})",
      other: "Mostrar las {count} tareas pendientes",
    },
    seeAllJobs: "Ver todas las tareas",
    todayHeading: "Hoy",
    upToDate: "Estás al día. No hay nada pendiente aquí.",
    upToDateStaff: "Hoy no hay tareas pendientes.",
  },
  needs: {
    heading: "Para revisar",
    viewAria: "Vista de Para revisar",
    alertsTab: "Alertas",
    missingDetailsTab: "Datos faltantes",
    checkFailed:
      "No se ha podido comprobar esta lista ahora mismo. Inténtalo de nuevo en un minuto.",
    offlineCheckedAt:
      "Esta lista se comprobó por última vez a las {checked}, y no hay señal para volver a comprobarla.",
    offlineNeedsSignal: "Esta lista necesita señal.",
    needsAttention: "Resolver primero",
    housekeeping: "Mantenimiento",
    nothingNeedsALook: "No hay nada que revisar ahora mismo.",
    nothingNeedsALookStaff:
      "Ahora mismo no hay avisos para ti. Los de sanidad vegetal y papeleo le llegan al propietario.",
    openMissingDetails: "Abrir Datos faltantes ({count})",
    placeNames: {
      record: "Registrar trabajo",
      data: "Datos y copias de seguridad",
      nursery: "Datos del vivero",
      register: "Registro fitosanitario",
      plants: "Plantas",
      climate: "Clima",
      invoices: "Facturas de venta",
      production: "Producción",
      "seed-stock": "Almacén de semillas",
      jobs: "Tareas",
      costs: "Costes por completar",
      resolve: "Datos faltantes",
    },
    kickers: {
      syncIssue: "Problema de sincronización",
      backups: "Copias de seguridad",
      plantHealth: "Sanidad vegetal",
      passports: "Pasaportes",
      seedStore: "Almacén de semillas",
      jobs: "Tareas",
      traceability: "Procedencia",
      costs: "Costes",
      invoices: "Facturas de venta",
      production: "Producción",
      climate: "Clima",
      other: "Otro",
    },
    actions: {
      reviewUnsaved: "Revisar trabajo sin guardar",
      checkBackups: "Comprobar copias de seguridad",
      viewHeldTrays: "Ver bandejas retenidas",
      openConsignments: "Abrir envíos",
      updateNurseryDetails: "Actualizar datos del vivero",
      updateRenewalDate: "Actualizar fecha de renovación",
      checkPlantHealth: "Revisar sanidad vegetal",
      recordPassports: "Registrar pasaportes",
      addBotanicalNames: "Añadir nombres botánicos",
      checkXylella: "Comprobar hospedantees de Xylella",
      checkSeedStore: "Revisar almacén de semillas",
      viewLateJobs: "Ver tareas atrasadas",
      openRecordWork: "Abrir Registrar trabajo",
      linkSeedAndInvoices: "Indicar la procedencia",
      fillInCosts: "Completar costes",
      viewOverdueInvoices: "Ver facturas de venta vencidas",
      countSeedlings: "Contar plántulas",
      reviewReadyTrays: "Revisar bandejas listas",
      checkSeedPackets: "Revisar sobres de semillas",
      openClimate: "Abrir Clima",
    },
    refusedTitle: {
      one: "{count} registro que anotaste no se pudo guardar",
      other: "{count} registros que anotaste no se pudieron guardar",
    },
    refusedWhy: {
      one: "Sigue en este dispositivo. Puedes intentarlo de nuevo o descartarlo desde Registrar trabajo.",
      other:
        "Siguen en este dispositivo. Puedes intentarlo de nuevo o descartar cada uno desde Registrar trabajo.",
    },
    bellName: {
      zero: "Para revisar, nada ahora mismo",
      one: "Para revisar, {count} asunto",
      other: "Para revisar, {count} asuntos",
    },
    announcementOne: "Hay algo nuevo para revisar: {title}.",
    announcementMany: {
      one: "Queda {count} cosa más por revisar.",
      other: "Quedan {count} cosas más por revisar.",
    },
  },
  camera: {
    scanHeading: "Escanear una etiqueta",
    fallbackHeading: "Buscar una bandeja o ubicación",
    stopCamera: "Detener la cámara",
    unavailable: "La cámara no está disponible",
    stillUnavailable: "La cámara sigue sin estar disponible",
    continuousUnavailable:
      "La cámara no está disponible. Comprueba que Hortiplanner tiene permiso para usarla.",
    startingCamera: "Iniciando la cámara…",
    tryCameraAgain: "Probar la cámara de nuevo",
    typeInstead: "Escribir el código",
    useTheCamera: "Usar la cámara",
    instructions:
      "Coloca el código cuadrado de la etiqueta frente a la cámara.",
    problems: {
      notAllowed:
        "Hortiplanner no tiene permiso para usar la cámara. Puedes escribir el código o buscar la bandeja abajo. Para escanear, permite el acceso a la cámara en los ajustes del navegador e inténtalo de nuevo.",
      notFound:
        "No hemos encontrado ninguna cámara en este dispositivo. Puedes escribir el código o buscar la bandeja abajo.",
      inUse:
        "La cámara no arrancó; puede que otra aplicación la esté usando. Puedes escribir el código o buscar la bandeja abajo, o cerrar la otra aplicación e intentarlo de nuevo.",
      generic:
        "La cámara no arrancó. Puedes escribir el código o buscar la bandeja abajo, o probar la cámara de nuevo.",
    },
  },
} as const;
