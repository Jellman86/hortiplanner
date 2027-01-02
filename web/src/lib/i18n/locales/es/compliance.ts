export const compliance = {
  countries: {
    grownInNetherlands: "Cultivado en los Países Bajos",
    grownIn: "Cultivado en {country}",
  },
  inspection: {
    overallReady: "Las comprobaciones de Hortiplanner están en orden",
    thingsToLookAt: {
      one: "1 cosa que mirar",
      other: "{count} cosas que mirar",
    },
    status: {
      pass: "Sin problemas",
      warn: "Conviene comprobarlo",
      fail: "Hay que actuar",
    },
    basis: {
      law: "La ley",
      suggestion: "Nuestra sugerencia",
      goodPractice: "Buena práctica",
    },
    where: {
      nursery: "Datos del vivero",
      plants: "Plantas",
      seedStock: "Almacén de semillas",
      lifecycles: "Producción",
      purchases: "Facturas de proveedor",
      consignments: "Envíos",
      register: "Controles",
      fallback: "Abrir sección",
    },
    deliveryKind: {
      test: "Correo de prueba",
      inspectionReadiness: "Lista de control de la inspección",
      alertDigest: "Resumen de alertas",
      plantHealthHold: "Alerta de retención fitosanitaria",
    },
    loadError:
      "No se ha podido comprobar la preparación para la inspección. Inténtalo de nuevo en un minuto.",
    emailSettingsError:
      "No se ha podido cargar la configuración del correo. Inténtalo de nuevo.",
    noEmails: "Escribe al menos el correo de una persona del equipo.",
    sendError:
      "No se ha podido enviar la lista de control. Comprueba la configuración del correo e inténtalo de nuevo.",
    sentNotice: "Lista de control enviada a {recipients} ({sentAt}).",
    heading: "Preparación para la inspección",
    helpTopic: "Preparación para la inspección de APHA",
    emailChecklist: "Enviar esta lista por correo",
    composerHeading: "Enviar la lista previa a la inspección",
    composerHelpTopic: "Enviar la lista de control de la inspección",
    checkingMail: "Comprobando la configuración del correo…",
    mailDisabled:
      "El envío de correo está desactivado en este servidor, así que desde aquí no se pueden enviar listas de control.",
    mailNotConfigured:
      "El correo saliente aún no está configurado. Configura primero tu servidor SMTP para que Hortiplanner pueda escribir a tu equipo.",
    setUpEmail: "Configurar el correo en Ajustes",
    recipientName: "Nombre del destinatario (opcional)",
    emailAddresses: "Direcciones de correo",
    emailAddressesPlaceholder: "companera@example.com",
    teamEmailsAria: "Correos del equipo",
    personalNote: "Nota personal (opcional)",
    personalNotePlaceholder:
      "Resuelve estos puntos antes de la visita de APHA, por favor.",
    includeOptional:
      "Incluir tareas opcionales de orden (PDF de facturas y saldos de sobres que faltan)",
    previewSummary: "Ver lo que se enviará",
    sendButton: "Enviar lista de control",
    startHealthCheck: "Revisar sanidad vegetal",
  },
  whereWeStand: {
    title: "Cómo estamos",
    loadError:
      "No se ha podido comprobar cómo estamos. Inténtalo de nuevo en un momento.",
    refresh: "Actualizar",
    scopeNote: "Estas comprobaciones son para viveros de Inglaterra y Gales.",
    loading: "Comprobando tus registros…",
    savedForYear: "Guardado para este año.",
    declSaveError: "No se ha podido guardar ahora mismo. Inténtalo de nuevo.",
    authorised: "Autorizado",
    nothingConfirmedYet: "Todavía sin confirmar",
    checkingMail: "Comprobando la configuración del correo…",
    sending: "Enviando…",
    previewNeedsDoingLabel: "Por hacer:",
    blockedMailDisabled: "El correo está desactivado en este servidor.",
    blockedMailUnconfigured:
      "Configura el correo saliente en Ajustes antes de enviar.",
    blockedInvalidEmail:
      "Corrige la dirección de correo de arriba antes de enviar.",
    blockedNoEmail: "Escribe arriba al menos una dirección de correo.",
    heroClear:
      "Hoy no hay pendiente ninguna de las obligaciones legales que comprobamos. Última comprobación: {time}.",
    heroActionSub:
      "Última revisión: {time}. Son obligaciones legales según los registros de tu vivero. Los recordatorios de buenas prácticas están aparte, más abajo.",
    heroClearSub:
      "Esto solo abarca lo que Hortiplanner ve en tus registros y no es asesoramiento legal. Mira abajo «Lo que no comprobamos».",
    whyButton: "¿Por qué?",
    readOfficialRule: "Leer la norma oficial",
    comingUp: "Próximamente",
    nurseryDetails: "Datos del vivero",
    openJobs: "Abrir Tareas",
    goodPractice: "Buena práctica",
    nothingToLookAt: "Nada que mirar",
    toLookAtCount: "{count} por mirar",
    goodPracticeIntro:
      "Son comprobaciones útiles y tareas de orden que nunca cuentan entre las obligaciones legales de arriba.",
    goodPracticeClear:
      "Todas las comprobaciones de buenas prácticas están al día.",
    whatYouToldUs: "Lo que nos has dicho",
    theNursery: "el vivero",
    regMissing: "Todavía no has registrado un número de registro de APHA.",
    authYesUntil:
      "Nos dijiste que APHA te autoriza a emitir pasaportes fitosanitarios británicos hasta el {day}.",
    authYesBare:
      "Nos dijiste que APHA te autoriza a emitir pasaportes fitosanitarios británicos.",
    authNotConfirmed:
      "Todavía no has confirmado la autorización de APHA para emitir pasaportes fitosanitarios británicos.",
    updateInNurseryDetails: "Actualizar en Datos del vivero",
    confirmedBadge: "Confirmado",
    needsConfirmingBadge: "Por confirmar",
    declConfirmedPlain: "Nos dijiste que esto estaba en regla el {day}.",
    declConfirmedBy: "Se indicó que esto estaba en regla el {day} ({by}).",
    declConfirmedNote: "Nos dijiste que esto estaba en regla el {day}: {note}",
    declConfirmedByNote:
      "Se indicó que esto estaba en regla el {day} ({by}): {note}",
    declNoteAria: "Nota sobre {title}",
    declNotePlaceholder: "Nota opcional (p. ej. nombre de contacto)",
    confirmAgain: "Confirmar otra vez",
    confirmForYear: "Confirmar para este año",
    pastGaps: "Fallos anteriores",
    pastGapsIntro:
      "Los envíos que salieron sin pasaporte fitosanitario quedan aquí para siempre, con lo que hiciste al respecto.",
    pastGapHeading: "Envío {number} a {sentTo} (salió el {sentOn})",
    pastGapActionPlain: "Medida registrada el {date}: {note}",
    pastGapActionBy: "Medida registrada el {date} por {by}: {note}",
    whatWeDontCheck: "Lo que no comprobamos",
    whatWeDontCheckSummary:
      "Escocia, Irlanda del Norte, carnés de aplicador, residuos…",
    whatWeDontCheckBody:
      "Hortiplanner comprueba los registros fitosanitarios y de facturas de Inglaterra y Gales (normas de APHA y Defra, e IVA británico). No cubre Escocia (SASA), Irlanda del Norte (DAERA), la exportación de plantas, la importación directa más allá de anotar el número de un certificado fitosanitario, el registro como usuario profesional de plaguicidas, los carnés de aplicador, el almacenamiento de productos químicos, los documentos de traslado de residuos, las licencias de captación de agua, el seguro de responsabilidad patronal, la prohibición de plantas invasoras ni la presentación del IVA o de Making Tax Digital. Nada en Hortiplanner es asesoramiento legal.",
    externalRules: {
      scotland: "Sanidad vegetal en Escocia (SASA)",
      northernIreland: "Sanidad vegetal en Irlanda del Norte (DAERA)",
      pesticideUser:
        "Registrarse como usuario profesional de plaguicidas (GOV.UK)",
      waste: "Gestión de residuos y documentos de traslado (GOV.UK)",
      water: "Licencias de captación de agua (GOV.UK)",
      insurance: "Seguro de responsabilidad patronal (GOV.UK)",
      invasive: "Plantas invasoras que no se pueden vender (GOV.UK)",
      alignment:
        "Armonización fitosanitaria UK/UE prevista para el 1 de marzo de 2028 (GOV.UK)",
    },
    inspectorButton: "Ha venido un inspector",
    worryingButton: "He visto algo preocupante",
    inspectorSectionAria: "Herramientas para una inspección de APHA",
    inspectorIntro:
      "Abre cualquier registro que pida el inspector o imprime tu plan ante sospecha de plagas y enfermedades.",
    traceBatch: "Rastrear un lote",
    plantHealthRegister: "Registro fitosanitario",
    treatmentsList: "Lista de tratamientos",
    printPestPlan: "Imprimir plan ante sospecha de plaga",
    pestPlanHeading: "Plan ante sospecha de plaga o enfermedad",
    pestPlanNurseryLabel: "Vivero:",
    pestPlanRegLabel: "Registro de APHA:",
    notRecorded: "Sin registrar",
    pestPlanStep1Lead: "Deja de mover y vender las plantas.",
    pestPlanStep1Body:
      "Pon la bandeja en retención fitosanitaria en Hortiplanner enseguida. Mantén aislada la bandeja y las relacionadas.",
    pestPlanStep2: "No las trates ni las destruyas sin instrucciones de APHA.",
    pestPlanStep3Lead: "Avisa a APHA enseguida",
    pestPlanStep4Lead:
      "Comprueba dónde están las plantas relacionadas y quién las ha recibido",
    worryingSectionAria: "Sospecha de plaga o enfermedad",
    activeHoldsHeading: "Retenciones fitosanitarias activas",
    openHoldSteps: "Ver pasos de la retención",
    aphaGuidance: "Guía de APHA para avisar",
    theLaw: "La ley",
    ourSuggestion: "Nuestra sugerencia",
    theseEmailAddressesDoNotLook:
      "Estas direcciones de correo no parecen correctas: {invalid}.",
    eGSam: "p. ej. Sam",
    quickPick: "Elección rápida:",
    hi: "Hola, {recipientName}:",
    hello: "Hola:",
    note: "Nota: {note}",
    legalChecks: {
      one: "{count} comprobación legal.",
      other: "{count} comprobaciones legales.",
    },
    n1ThingNeedsDoingToday: "Hoy hay 1 cosa por hacer",
    thingsNeedDoingToday: "Hoy hay {count} cosas por hacer",
    youToldUsHasAphaRegistration:
      "Nos dijiste que {nurseryName} tiene el número de registro de APHA {registrationNumber}.",
    records: {
      one: "{count} registro",
      other: "{count} registros",
    },
    onOrViaTheDefraPlant:
      "{reportToAphaStraight}: {n03001000313} o mediante el Defra Plant Health Portal.",
    recordWhoContactedAphaAndAny:
      "Anota en la pantalla de Sanidad vegetal de la bandeja quién avisó a APHA y el número de referencia.",
    usingTraceABatchAndThe:
      "{checkWhereRelatedPla} con Rastrear un lote y la ficha de retención.",
    ifYouSuspectANotifiableOr:
      "Si sospechas de una plaga o enfermedad de declaración obligatoria o de cuarentena (una grave que la ley te obliga a comunicar), mantén aisladas las plantas.",
    doNotMoveSellOrTreat:
      "No las muevas, vendas ni trates sin instrucciones de APHA.",
    contactAphaOn: "Llama a APHA: {n03001000313}.",
  },
  register: {
    helpTopic: "el registro fitosanitario",
    helpText:
      "Este es el registro fitosanitario del vivero para las inspecciones de APHA en Inglaterra y Gales. Reúne los pasaportes emitidos, los recibidos y los controles registrados, y se conserva al menos tres años.",
    printShort: "Imprimir",
    printWideSuffix: "el registro",
    loadError:
      "No se ha podido obtener el registro. Inténtalo de nuevo en un minuto.",
    dateOrderError: "El primer día no puede ser posterior al último.",
    loading: "Cargando el registro fitosanitario…",
    activeGrowthConfirmed: "{rule} Se confirmó el crecimiento activo.",
    operatorAria: "Registro de operador",
    operatorKicker: "Operador profesional (APHA)",
    operatorHelpTopic: "Registro de operador de APHA",
    regNumberNotRecorded: "Número de registro sin anotar",
    status: {
      regMissing: "Falta el número de registro",
      authUnconfirmed: "Autorización sin confirmar",
      renewalNotRecorded: "Fecha de renovación sin anotar",
      renewalOverdue: "Renovación de autorización vencida",
      renewalDueSoon: "Renovación próxima",
      authorised: "Autorización registrada",
    },
    presets: {
      threeYears: "Últimos 3 años",
      thisYear: "Este año",
      ninetyDays: "Últimos 90 días",
    },
    operatorSentences: {
      theNursery: "El vivero",
      registered:
        "Nos dijiste que {who} está registrado como operador profesional fitosanitario con el número {number}.",
      regMissing:
        "El número de registro fitosanitario de {who} aún no está anotado. Añádelo en Ajustes, Datos del vivero.",
      authUnconfirmed:
        "Todavía no has confirmado la autorización de APHA para emitir pasaportes fitosanitarios británicos. Confírmala en Ajustes, Datos del vivero cuando APHA te autorice.",
      renewsOn:
        "Nos dijiste que la autorización para emitir pasaportes se renueva el {day}.",
      renewalMissing:
        "Aún no está anotada la fecha de renovación de la autorización para emitir pasaportes. Añádela en Ajustes, Datos del vivero.",
    },
    examinationKind: {
      passport: "Antes de emitir un pasaporte",
      holdPlaced: "Retención fitosanitaria",
      holdCleared: "Retención fitosanitaria levantada",
      holdMistake: "Retención registrada por error",
      aphaReported: "Comunicado a APHA",
      healthCheck: "Control fitosanitario",
    },
    spanSentence:
      "Muestra lo emitido, recibido y controlado del {from} al {to}. Los pasaportes emitidos y recibidos se deben conservar tres años, que es lo que abarca esta vista si no cambias las fechas.",
    receivedStatus: {
      Held: "En archivo",
      UsedUp: "Agotado",
      NoLongerValid: "Ya no es válido",
    },
    counts: {
      passports: {
        zero: "ningún pasaporte",
        one: "1 pasaporte",
        other: "{count} pasaportes",
      },
      passportsInDates: {
        zero: "ningún pasaporte en estas fechas",
        one: "1 pasaporte en estas fechas",
        other: "{count} pasaportes en estas fechas",
      },
      examinations: {
        zero: "ningún control",
        one: "1 control",
        other: "{count} controles",
      },
      examinationsInDates: {
        zero: "ningún control en estas fechas",
        one: "1 control en estas fechas",
        other: "{count} controles en estas fechas",
      },
      certificates: {
        zero: "ningún certificado",
        one: "1 certificado",
        other: "{count} certificados",
      },
    },
    quickDateRangesAria: "Periodos rápidos",
    traceBatch: "Rastrear un lote",
    treatmentsList: "Lista de tratamientos",
    hideDates: "Ocultar las fechas",
    chooseOtherDates: "Elegir otras fechas",
    from: "Desde",
    to: "Hasta",
    showDates: "Mostrar estas fechas",
    summaryAria: "Resumen del registro",
    passportsIssued: "Pasaportes emitidos",
    passportsReceived: "Pasaportes recibidos",
    examinations: "Controles",
    issuedHelpTopic: "pasaportes fitosanitarios emitidos",
    receivedHelpTopic: "pasaportes fitosanitarios recibidos",
    downloadCsv: "Descargar como hoja de cálculo (CSV)",
    noIssuedTitle: "No se emitió ningún pasaporte en estas fechas.",
    noIssuedBody:
      "Los pasaportes que emitas para una bandeja o un envío aparecerán aquí.",
    openConsignments: "Abrir envíos",
    issuedCardHead: "{qty} a {to}",
    notUsedBadge: "No usado",
    markedNotUsedPlain: "Marcado como no usado el {day}: {reason}",
    markedNotUsedBy: "Marcado como no usado el {day} por {by}: {reason}",
    notUsedShort: "No usado ({day}): {reason}",
    sentDay: "Enviado {day}",
    consignmentPackage: "Envío {consignment}, paquete {pack}",
    examinedBy: "Control {at} por {by}: {findings}",
    boughtFromPlain: "Comprado a {supplier}",
    boughtFromWithCodes: "Comprado a {supplier}, pasaporte {codes}",
    passportCodes: "Pasaporte {codes}",
    traceBatchCode: "Rastrear lote {code}",
    inSeedStore: "En el Almacén de semillas",
    seedStore: "Almacén de semillas",
    noReceivedTitle: "No se recibió ningún pasaporte en estas fechas.",
    noReceivedBody:
      "Registra el pasaporte fitosanitario del proveedor en la bandeja o en el Almacén de semillas cuando lleguen plantas compradas o semillas reguladas.",
    receivedCardHead: "De {supplier}",
    receivedStatusBy: "{status}. Registrado por {by}.",
    recordedBy: "Registrado por {by}",
    registrationNumber: "Registro {number}",
    phytoHeading: "Certificados fitosanitarios (importación directa)",
    phytoNote:
      "Certificados fitosanitarios de importación directa, guardados junto a los pasaportes recibidos para las inspecciones de APHA. Son certificados, no pasaportes fitosanitarios británicos.",
    phytoCardHead: "Certificado fitosanitario {number}",
    phytoFromOrigin: "De {supplier} · Origen {origin}",
    phytoOrigin: "Origen {origin}",
    holdsLabel: "Retenciones fitosanitarias",
    holdsHelpTopic: "retenciones fitosanitarias",
    noExamsTitle: "No se registró ningún control en estas fechas.",
    noExamsBody:
      "Puedes revisar una mesa o zona de cultivo entera, o registrar un control en la página de cualquier bandeja.",
    examCardHeadTray: "{at}, bandeja {code}",
    by: "Por {examinedBy}",
    batchesInTheTray: "{kind}. Lotes de la bandeja: {batchCodes}.",
  },
  treatments: {
    title: "Lista de tratamientos",
    helpTopic: "registros de productos fitosanitarios",
    helpText:
      "En el Reino Unido, los registros de productos fitosanitarios deben guardarse al menos tres años (Reglamento 1107/2009, artículo 67). Las plantas de cada bandeja tratada se registran automáticamente. Hortiplanner no comprueba la autorización de los productos, los carnés de aplicador ni el almacenamiento de productos químicos.",
    loadError:
      "No se han podido cargar los tratamientos. Inténtalo de nuevo en un momento.",
    print: "Imprimir",
    loading: "Cargando tratamientos…",
    showing: {
      zero: "Ningún tratamiento.",
      one: "1 tratamiento.",
      other: "{count} tratamientos.",
    },
    empty: "No se registró ningún tratamiento en estas fechas.",
    noCropRecorded: "Sin cultivo registrado",
    dose: "Dosis: {dose}",
    area: "Zona: {area}",
    mapp: "MAPP: {mapp}",
    inspectorInstruction: "Instrucción del inspector: {summary}",
    columns: {
      dateAndTime: "Fecha y hora",
      tray: "Bandeja",
      crop: "Cultivo",
      product: "Producto",
      mappNumber: "Número MAPP",
      dose: "Dosis",
      areaTreated: "Superficie tratada",
      recordedBy: "Registrado por",
      inspectorInstruction: "Instrucción del inspector",
    },
    hideTheDates: "Ocultar las fechas",
    from: "Desde",
    to: "Hasta",
  },
  consignments: {
    title: "Envíos",
    helpTopic: "envíos",
    helpText:
      "Un envío es un conjunto de plantas que salen juntas en uno o más paquetes. Cada paquete para una empresa, o de un pedido hecho por internet, por teléfono o por correo, lleva un pasaporte fitosanitario que cubre todo su contenido.",
    sendPlants: "Enviar plantas",
    loadError:
      "No se han podido cargar los envíos. Inténtalo de nuevo en un momento.",
    loading: "Cargando envíos…",
    crumbDetail: "Envío {number}",
    crumbNew: "Envío nuevo",
    kinds: {
      TradeSale: {
        label: "A una empresa",
        why: "Las plantas que van a otra empresa necesitan un pasaporte fitosanitario británico.",
      },
      DistanceSale: {
        label: "Pedido por internet, por teléfono o por correo",
        why: "Las plantas vendidas por internet, por teléfono o por correo necesitan un pasaporte fitosanitario británico, aunque las lleves tú a casa de un particular.",
      },
      InPerson: {
        label: "A un particular en persona",
        why: "Las plantas vendidas en persona a un particular no necesitan pasaporte. Un paisajista, jardinero, tienda, ayuntamiento u ONG cuenta como empresa, aunque venga a recogerlas.",
      },
      OwnSite: {
        label: "A nuestra otra finca",
        why: "Entre fincas propias a menos de 10 millas (16 km) con el mismo registro no hace falta pasaporte. A más de 10 millas sí hace falta un pasaporte fitosanitario británico.",
        whyOver:
          "Las plantas que se mueven más de 10 millas (16 km) entre fincas propias, o a otro operador registrado, necesitan un pasaporte fitosanitario británico.",
        whyWithin:
          "Entre fincas propias a menos de 10 millas (16 km) con el mismo registro no hace falta pasaporte.",
        whyChoose:
          "Elige si las fincas están a menos de 10 millas (16 km) con el mismo registro, o más lejos.",
      },
    },
    problems: {
      invoiceCancelled:
        "Esa factura se ha anulado, así que estas plantas ya no pueden usarla para un pasaporte.",
      idInUse:
        "Este formulario ya se ha usado para registrar otra cosa. Empieza uno nuevo.",
      tooMany:
        "Una de las bandejas ya no tiene tantas plantas. Comprueba las cantidades.",
      plantHealthHold:
        "Una o más bandejas de este envío están en retención fitosanitaria. Mantenlas aisladas y avisa a APHA antes de moverlas o venderlas.",
      authorisationUnconfirmed:
        "Confirma que tu autorización fitosanitaria está vigente hoy antes de emitir este pasaporte.",
      missingReceivedPassportUnconfirmed:
        "No hay ningún pasaporte de proveedor registrado para estas plantas. Marca la casilla para confirmarlo antes de emitir.",
      noActivePassport:
        "En este paquete no queda ningún pasaporte activo que marcar como no usado.",
      notExamined:
        "Revisa primero las plantas de este paquete y marca la casilla.",
      sentInPast:
        "El pasaporte tiene que ir con las plantas, así que no se puede hacer después de que salgan. Consulta a tu inspector fitosanitario qué hacer, o corrige la fecha de salida si estaba mal.",
      notLate:
        "Las notas de seguimiento son solo para envíos que salieron en el pasado sin pasaporte.",
      notSent:
        "Estas plantas ya se marcaron como no enviadas, así que este envío no se puede cambiar ni recibir un pasaporte.",
      alreadyNotSent: "Este envío ya está marcado como no enviado.",
      issued:
        "Este envío ha tenido un pasaporte, así que no se puede eliminar. Tiene que quedarse en tus registros.",
      dateWithPassport:
        "Estas plantas tienen pasaporte, así que elige un día entre el de su emisión y hoy.",
      alreadySent:
        "El día de salida de estas plantas ya ha pasado, así que su pasaporte no se puede marcar como no usado. Si no llegaron a salir, abre el envío y pulsa «Estas plantas no salieron».",
      reasonNeeded:
        "Di por qué no salieron las plantas. Su pasaporte se guarda con ese motivo.",
      previewChanged:
        "Los datos del pasaporte han cambiado. Vuelve a ver la vista previa antes de emitirlo.",
      cannotIssue:
        "Una de las bandejas de este paquete aún no puede llevar pasaporte. Abre el pasaporte de la bandeja para ver qué falta, por ejemplo el número de registro del vivero.",
      badRequest:
        "Indica a quién van las plantas y pon al menos una bandeja en cada paquete.",
      generic: "No se ha podido registrar. Inténtalo de nuevo.",
    },
    recipientMismatchOne:
      "La factura {invoices} va a nombre de {customers} y no de {recipient}. Comprueba el destinatario si no es una entrega a terceros.",
    recipientMismatchMany:
      "Las facturas {invoices} van a nombre de {customers} y no de {recipient}. Comprueba el destinatario si no es una entrega a terceros.",
    chosenRecipientFallback: "el destinatario elegido",
    multipleCustomersWarning:
      "Estas líneas facturadas son de clientes distintos ({customers}). Compruébalo antes de registrar si no deben ir en el mismo envío.",
    latePassportNotice:
      "Estas plantas salieron el {date}. El pasaporte tiene que ir con ellas, así que ya no se puede hacer. Consulta a tu inspector fitosanitario qué hacer.",
    blocked: {
      ownSiteDistance:
        "Elige primero si las fincas están a menos o a más de 10 millas (16 km).",
      homeGardener:
        "Marca la casilla de arriba para confirmar que este cliente con número de IVA compra para su propio jardín, o elige «A una empresa».",
      recipient: "Elige primero un cliente o escribe a quién van las plantas.",
      overdrawn:
        "Baja primero las cantidades que superan lo que hay en las bandejas.",
      packages:
        "Elige primero una bandeja y al menos 1 planta para cada paquete.",
    },
    notFound: "No se ha encontrado ese envío.",
    detailLoadError: "No se ha podido cargar ese envío. Inténtalo de nuevo.",
    previewLoadError:
      "No se ha podido cargar la vista previa del pasaporte. Inténtalo de nuevo.",
    sentOnSaveError:
      "No se ha podido cambiar la fecha de salida. Inténtalo de nuevo.",
    notSentSaveError:
      "No se ha podido guardar ahora mismo. Inténtalo de nuevo en un momento.",
    lateActionRequired:
      "Escribe qué se hizo respecto a este pasaporte que falta.",
    lateActionSaveError: "No se ha podido guardar tu nota. Inténtalo de nuevo.",
    confirmRemove:
      "¿Quitar el envío {number}? Hazlo solo si se registró por error.",
    trayWords: "{code} · {plant} · hay {qty}",
    trayWordsWithPlace: "{code} · {plant} · hay {qty} · {place}",
    packagesCount: {
      one: "1 paquete",
      other: "{count} paquetes",
    },
    passportsToIssueCount: {
      one: "1 pasaporte por emitir",
      other: "{count} pasaportes por emitir",
    },
    backToConsignments: "Volver a envíos",
    detailSummary: "{kind}: {sentTo}, {day}",
    neverSentAria: "Las plantas no salieron",
    neverSentHeading: "Estas plantas no salieron del vivero",
    lateNoteAria: "Nota registrada sobre el pasaporte tardío",
    lateNoteHeading: "Nota sobre el pasaporte tardío registrada para el {day}",
    pastGapAria: "Falta el pasaporte fitosanitario",
    pastGapRecordedOn: "Fallo anterior registrado el {day}",
    recordedByAt: "Registrado por {by}, {at}.",
    recordedByOnly: "Registrado por {by}.",
    recordedAtOnly: "Registrado {at}.",
    hideDateChange: "Ocultar el cambio de fecha",
    correctDateSent: "Corregir la fecha de salida",
    changeDateSent: "Cambiar la fecha de salida",
    updateWhatWasDone: "Actualizar lo que se hizo",
    recordWhatWasDone: "Registrar lo que se hizo",
    correctDateSentHint:
      "Elige el día en que las plantas salen de verdad. La fecha anterior se queda en tus registros.",
    dateWithPassportHint:
      "El pasaporte se emitió el {day}, así que elige un día entre ese y hoy. La fecha anterior se queda en tus registros.",
    dateReasonLabel: "¿Por qué la cambias? (opcional)",
    dateReasonPlaceholder: "El transportista llegó un día tarde",
    dateChangesHeading: "Cambios en la fecha de salida",
    dateChanged: "{by} la cambió: antes {before}, ahora {after}, {at}.",
    changeReason: "Motivo: {reason}",
    saveDateSent: "Guardar fecha de salida",
    actionDateLabel: "Fecha de la medida",
    whatWasDoneLabel: "¿Qué se hizo?",
    whatWasDonePlaceholder:
      "Hablé con el inspector de APHA, revisé el rastreo del lote y avisé al cliente.",
    saveWhatWasDone: "Guardar lo que se hizo",
    packageHeading: "Paquete {number}",
    lineDetailPlain: "lote {code}, de {tray}",
    lineDetailInvoice:
      "lote {code}, de {tray}, vendido en la factura {invoice}",
    lineDetailInvoiceCustomer:
      "lote {code}, de {tray}, vendido en la factura {invoice} ({customer})",
    propagatingWarningDetail:
      "El material de reproducción ornamental (semillas, plantones, esquejes y plantas jóvenes) y cierto material de frutales y hortalizas debe llevar además un documento del proveedor aparte. El pasaporte fitosanitario no lo sustituye.",
    passportCaption: "Pasaporte del paquete {number}",
    passportPreviewCaption: "Vista previa del pasaporte del paquete {number}",
    issuedOn: "Emitido {day}",
    printPassport: "Imprimir el pasaporte",
    markNotUsed: "Marcar como no usado",
    voidReasonLabel: "¿Por qué no se usó este pasaporte?",
    voidReasonPlaceholder: "Cliente equivocado antes del envío",
    voidDateLabel: "Fecha",
    voidKeepNote:
      "El pasaporte sigue en tu registro marcado como No usado y libera estas plantas para poder emitir otro.",
    saveAsNotUsed: "Guardar como no usado",
    voidReasonRequired:
      "Escribe por qué no se usó este pasaporte antes de guardar.",
    activeGrowthCheck:
      "Estas plantas llevan creciendo aquí sin interrupción al menos dos semanas a cubierto o cuatro semanas al aire libre. Si no lo sabes seguro, déjalo vacío y el pasaporte mostrará el país del que vinieron.",
    loadingPreview: "Cargando la vista previa del pasaporte…",
    refreshPreview: "Actualizar la vista previa",
    previewPassport: "Ver el pasaporte antes de emitirlo",
    confirmMissingReceivedPassport:
      "Entiendo que no hay ningún pasaporte del proveedor registrado y quiero emitir este pasaporte de todos modos.",
    confirmAuthorisation:
      "Confirmo que nuestra autorización fitosanitaria está vigente hoy.",
    confirmExamined:
      "Acabo de examinar las plantas de este paquete y están en condiciones de viajar",
    findingsLabel: "Algo que hayas notado (opcional)",
    findingsPlaceholder: "No se han visto plagas ni enfermedades",
    checkPreviewFirst:
      "Revisa primero la vista previa. Una vez emitido, un pasaporte no se puede cambiar.",
    issueBlockedPreview:
      "Corrige primero los problemas del pasaporte indicados arriba y actualiza la vista previa.",
    issueBlockedAuth:
      "Marca la casilla de arriba para confirmar que vuestra autorización fitosanitaria está vigente.",
    issueBlockedMissingReceived:
      "Marca la casilla de arriba para confirmar la emisión sin haber recibido un pasaporte del proveedor.",
    issueBlockedExamined:
      "Marca la casilla de arriba para confirmar que has examinado las plantas de este paquete.",
    issuePassportButton: "Emitir su pasaporte",
    onePassportFootnote:
      "Un pasaporte cubre cada paquete: la parte B una vez y después, juntos, el nombre botánico, el código y el origen de cada lote. El control se registra en cada bandeja con tu nombre.",
    plantsNeverWentButton: "Estas plantas no salieron",
    removeConsignment: "Eliminar este envío",
    dateSentLabel: "Fecha de envío",
    notSentConfirmBody:
      "Marca este envío como no enviado para que deje de contar como enviado o sin pasaporte. Los pasaportes marcados como no usados se quedan en el registro fitosanitario.",
    notSentWithPassportBody:
      "Este envío dejará de contar como enviado. Sus pasaportes se marcarán como no usados, con la fecha de hoy y el motivo que des, y se quedan en el registro fitosanitario.",
    notSentReasonLabel: "¿Por qué no salieron? (opcional)",
    notSentReasonNeededLabel: "¿Por qué no salieron?",
    notSentReasonPlaceholder: "El cliente canceló el pedido antes del envío",
    confirmPlantsNeverWent: "Confirmar que las plantas no salieron",
    propagatingWarningNew:
      "Si son material de multiplicación de plantas ornamentales (incluidas semillas, plantas en alvéolo, esquejes o plantones) o ciertos materiales de multiplicación de frutales u hortalizas, prepara un documento de proveedor aparte que viaje con ellas. El pasaporte no lo sustituye.",
    howAreTheyGoing: "¿Cómo van a viajar?",
    withinTenMiles: "A menos de 10 millas (16 km, mismo registro)",
    overTenMiles: "A más de 10 millas (16 km, o registro distinto)",
    passportNeededLead: "Hace falta un pasaporte.",
    noPassportNeededLead: "No hace falta pasaporte.",
    customersLoadError:
      "No se ha podido cargar la lista de clientes. Aun así puedes escribir a quién van las plantas, o volver a intentarlo.",
    goingTo: "Destinatario",
    notOnCustomerList: "Alguien que no está en la lista de clientes",
    recipientNameLabel: "Nombre",
    recipientNamePlaceholder: "A quién van las plantas",
    vatCustomerNotice:
      "{name} tiene número de IVA ({vat}), así que parece una empresa. Las plantas para una empresa necesitan un pasaporte fitosanitario británico aunque se recojan en persona.",
    confirmHomeGardener:
      "Confirmo que estas plantas son para el jardín propio de un particular, no para una empresa, un paisajista, una tienda, un ayuntamiento o una organización benéfica.",
    goingOn: "Salen el",
    notesOptional: "Notas (opcional)",
    notesPlaceholder: "Mensajería, número de pedido…",
    bothStockAndInvoicedFailed:
      "No se han podido cargar las bandejas ni las plantas ya facturadas, así que todavía no puedes elegir plantas para enviar. Vuelve a intentarlo.",
    stockLoadFailed:
      "No se han podido cargar las bandejas, así que todavía no puedes elegir plantas para enviar. Vuelve a intentarlo.",
    invoicedLoadFailed:
      "No se han podido cargar las plantas ya facturadas. Vuelve a intentarlo si las necesitas.",
    doesntTakeOffTray:
      "Las plantas pueden salir de las bandejas, o de una factura de venta si ya se han facturado. Registrar un envío no quita plantas de una bandeja. Para eso, pulsa «Vendidas» en la bandeja o elige la bandeja en una factura de venta.",
    noCountedTrays: "No hay bandejas contadas desde las que enviar.",
    trayLabel: "Bandeja",
    chooseOption: "Elegir…",
    inTraysGroup: "En las bandejas",
    alreadyInvoicedGroup: "Ya facturadas",
    plantsLabel: "Plantas",
    removeTray: "Quitar esta bandeja",
    overdrawnError:
      "Esa bandeja tiene {holds}, menos de lo pedido entre todos los paquetes.",
    addAnotherTray: "Añadir otra bandeja",
    removePackage: "Quitar este paquete",
    addAnotherPackage: "Añadir otro paquete",
    recordConsignment: "Registrar el envío",
    searchLabel: "Buscar envíos",
    searchPlaceholder: "Cliente o número",
    pastGapsHeading: "Fallos anteriores",
    pastGapsIntro:
      "Envíos que salieron sin pasaporte fitosanitario y tienen registrada una medida posterior. Se quedan en el historial y nunca se eliminan.",
    actionRecordedOn: "medida registrada el {day}",
    notSentHeading: "Plantas que no salieron",
    notSentIntro:
      "Envíos cancelados antes de salir. No cuentan como enviados, y los pasaportes marcados como no usados se quedan en el registro fitosanitario.",
    plantsNeverWentTag: "las plantas no salieron",
    emptyTitle: "Todavía no hay envíos.",
    emptyBody:
      "Registra uno cuando envíes plantas a otro negocio o por correo, para poder emitir sus UK Plant Passports.",
    recordFirstConsignment: "Registrar tu primer envío",
    noSearchMatches: "Ningún envío coincide con esa búsqueda.",
    recordedOnByThisConsignmentNo:
      "Registrado el {notSentAt} por {notSentBy}: {notSentReason} Este envío ya no cuenta como enviado ni como sin pasaporte.",
    recordedOnByThisConsignmentNo2:
      "Registrado el {notSentAt} por {notSentBy}. Este envío ya no cuenta como enviado ni como sin pasaporte.",
    recordedOnThisConsignmentNoLonger:
      "Registrado el {notSentAt}: {notSentReason} Este envío ya no cuenta como enviado ni como sin pasaporte.",
    recordedOnThisConsignmentNoLonger2:
      "Registrado el {notSentAt}. Este envío ya no cuenta como enviado ni como sin pasaporte.",
    anyPassportsMarkedNotUsedStay:
      "Los pasaportes marcados como no usados se quedan en el registro fitosanitario.",
    recorded: "Registrado.",
    notUsed: "No usado",
    passportIssuedMarkedNotUsedOn:
      "{notUsed}: pasaporte emitido el {issuedOn}, marcado como no usado el {voidedOn} ({voidReason}).",
    passportIssuedMarkedNotUsedOn2:
      "{notUsed}: pasaporte emitido el {issuedOn}, marcado como no usado el {voidedOn}.",
    passportIssued:
      "{notUsed}: pasaporte emitido el {issuedOn} ({voidReason}).",
    passportIssued2: "{notUsed}: pasaporte emitido el {issuedOn}.",
    ukPlantPassportsCoverGreatBritain:
      "Los pasaportes fitosanitarios británicos solo valen en Gran Bretaña.",
    sendingPlantsToNorthernIrelandNeeds:
      "Para enviar plantas a Irlanda del Norte hace falta una etiqueta fitosanitaria de Irlanda del Norte (NIPHL) o un certificado fitosanitario. Esta dirección o nota parece tener un código postal de Irlanda del Norte (BT).",
    sendingPlantsToNorthernIrelandNeeds2:
      "Para enviar plantas a Irlanda del Norte hace falta una etiqueta fitosanitaria de Irlanda del Norte (NIPHL) o un certificado fitosanitario.",
    invoice: "Factura {invoiceNumber}",
    wentWithoutAPassport: "Salió sin pasaporte",
    passportsIssued: "Pasaportes emitidos",
  },
  passports: {
    problems: {
      notExamined:
        "Examina primero las plantas y marca la casilla para indicarlo.",
      authorisationUnconfirmed:
        "Confirma que tu autorización fitosanitaria está vigente hoy antes de emitir este pasaporte.",
      missingReceivedPassportUnconfirmed:
        "No hay ningún pasaporte del proveedor registrado para estas plantas. Marca la casilla de arriba para confirmarlo antes de emitir.",
      alreadyVoided: "Este pasaporte ya está marcado como no usado.",
      tooMany: "Ya no hay tantas en esta bandeja. Comprueba el número.",
      changed:
        "La parte D ha cambiado desde que abriste esto, así que no se ha emitido nada. Comprueba el pasaporte de arriba y emítelo.",
      cannotIssue:
        "Algo impide emitir este pasaporte. Vuelve a abrirlo para ver qué es.",
      badRequest: "Indica a dónde van las plantas en menos de 200 letras.",
      generic: "No se ha podido emitir. Vuelve a intentarlo.",
    },
    hints: {
      blocked: "Completa primero lo que falta arriba.",
      needIssuedTo: "indica a dónde van las plantas",
      needExamined: "marca que las has examinado",
      needAuthorisation: "confirma que vuestra autorización está vigente",
      needMissingReceived:
        "confirma que quieres emitirlo sin haber recibido un pasaporte",
      toIssue: "Para emitirlo, {steps}.",
      range: "Puede cubrir entre 1 y {available} plantas.",
    },
    issueHeading: "Pasaportes emitidos aquí",
    draftLoadError:
      "No se han podido cargar los datos del pasaporte. Vuelve a intentarlo.",
    saleFailedAfterPassport:
      "El pasaporte se ha emitido, pero no se ha podido registrar la venta de la bandeja. Registra la venta por separado.",
    issueNetworkError:
      "No se ha podido emitir. Comprueba la conexión y vuelve a intentarlo.",
    previewCaption: "El pasaporte que se va a emitir",
    confirmActiveGrowth:
      "Confirmo que estas plantas estuvieron en crecimiento activo durante el tiempo descrito arriba. Déjalo sin marcar para mantener su país original.",
    xylellaUncheckedCaution:
      "Nadie ha indicado si esta planta es hospedante de Xylella, así que se trata como si lo fuera. Compruébalo en Plantas.",
    howManyLabel: "Cuántas plantas cubre",
    overMaxMessage:
      "Aquí solo hay {available}. Escribe un número de 1 a {available}, o cuenta la bandeja.",
    trayHas: "Esta bandeja tiene {available}.",
    goingTo: "Destinatario",
    goingToPlaceholder: "La empresa a la que van las plantas",
    confirmExamined:
      "Acabo de examinar estas plantas y están en condiciones de viajar",
    previewFootnote:
      "Revisa primero la vista previa de arriba. Una vez emitido, un pasaporte no se puede cambiar, y el control se registra en la bandeja con tu nombre.",
    loadBothError:
      "No se han podido cargar los datos del pasaporte fitosanitario. Vuelve a intentarlo en un momento.",
    loadDraftError:
      "No se han podido comprobar los datos del pasaporte nuevo, así que todavía no se puede emitir. Vuelve a intentarlo.",
    loadIssuedError:
      "No se han podido cargar los pasaportes ya emitidos. Vuelve a intentarlo.",
    issueStartButton: "Emitir un pasaporte",
    checkingCanIssue: "Comprobando si se puede emitir un pasaporte…",
    voidReasonPlaceholder: "Cliente equivocado o las plantas no salieron",
    voidKeepNote:
      "El pasaporte se queda en tu registro marcado como «No usado» y nunca se elimina.",
    noneIssuedYet:
      "Todavía no se ha emitido ningún pasaporte para estas plantas.",
    screenTitle: "Pasaportes fitosanitarios",
    receivedHeading: "Recibidos con las plantas",
    receivedLoadError:
      "No se han podido cargar los pasaportes recibidos. Vuelve a intentarlo.",
    prefillError:
      "No se han podido rellenar los datos del pasaporte. Aun así puedes copiarlos de la etiqueta.",
    savedAskedNote:
      "Guardada la fecha en que preguntaste al proveedor. Registra aquí el pasaporte cuando llegue.",
    savedPhytoNote: "Certificado fitosanitario {number} guardado.",
    certificate: {
      correct: "Corregir este certificado",
      reasonLabel: "¿Por qué lo cambias?",
      reasonPlaceholder: "El número se copió mal",
      keptNote:
        "El certificado anterior se queda en tu registro fitosanitario con el motivo que des.",
      save: "Guardar la corrección",
      remove: "Eliminar este certificado",
      removeConfirm:
        "¿Eliminar este certificado? Aquí no constará ninguno hasta que añadas otro.",
      reasonNeeded: "Di por qué cambias o eliminas este certificado.",
      alreadyRecorded:
        "Aquí ya hay un certificado registrado. Para cambiarlo, rastrea el lote o abre el sobre de semillas y pulsa «Corregir este certificado».",
      gone: "Este certificado ya se ha eliminado.",
      changesHeading: "Certificados cambiados o eliminados",
      replaced: "{by} sustituyó el certificado {before} por {after}, {at}.",
      removed: "{by} eliminó el certificado {before}, {at}.",
    },
    askedValidationError: "Comprueba la fecha en que preguntaste al proveedor.",
    phytoValidationError:
      "Escribe el número y la fecha del certificado fitosanitario.",
    copiedConfirmError:
      "Marca la casilla para confirmar que has copiado estos datos de la etiqueta del pasaporte fitosanitario del proveedor.",
    receivedSaveError: "Comprueba la fecha y las partes A, B y D.",
    statusUpdateError:
      "No se ha podido actualizar ese pasaporte. Vuelve a intentarlo.",
    receivedQuestion: "¿Llegó un pasaporte fitosanitario con estas plantas?",
    modeYes: "Sí, copiarlo de la etiqueta del proveedor",
    modeAsked: "No, se lo he pedido al proveedor",
    modePhyto:
      "Llegaron con un certificado fitosanitario (importación directa)",
    dateAsked: "Fecha en que lo pediste",
    noteOptional: "Nota (opcional)",
    askedPlaceholder: "Pasaporte pedido al proveedor por correo",
    phytoNumberLabel: "Número del certificado fitosanitario",
    phytoDateLabel: "Fecha del certificado",
    copyDirectlyNote:
      "Copia estos datos directamente de la etiqueta del pasaporte fitosanitario del proveedor. Las partes B y D no se rellenan con tus registros.",
    suppliersLoadError:
      "No se ha podido cargar la lista de proveedores. Vuelve atrás y abre otra vez los pasaportes fitosanitarios.",
    supplierLabel: "Proveedor",
    chooseSupplier: "Elegir…",
    dateReceived: "Fecha de recepción",
    partALabel: "A: Nombre botánico",
    partBLabel: "B: Número de registro (de la etiqueta)",
    supplierHint:
      "Los datos guardados del proveedor indican {partB} (comprueba la etiqueta).",
    partCLabel: "C: Código de trazabilidad",
    partDLabel: "D: Origen (de la etiqueta)",
    batchHint:
      "Los datos guardados del lote indican {partD} (comprueba la etiqueta).",
    partELabel: "E (si aparece)",
    copiedConfirmTick:
      "He copiado esto de la etiqueta del pasaporte fitosanitario del proveedor",
    saveDateAsked: "Guardar la fecha",
    saveCertificate: "Guardar certificado",
    savePassport: "Guardar pasaporte",
    copiedBlockedStatus:
      "Marca la casilla de arriba para confirmar que has copiado esto de la etiqueta del pasaporte fitosanitario del proveedor antes de guardar.",
    addReceivedButton: "Añadir un pasaporte recibido",
    receivedCaption: "Pasaporte recibido de {supplier}",
    receivedSummaryTail: "de {supplier}, {day}",
    plantsChangedCaution:
      "Estas plantas se han trasplantado desde entonces, así que este pasaporte ya no las cubre. Emite uno nuevo arriba antes de venderlas donde haga falta.",
    noneReceivedYet:
      "No hay pasaportes recibidos registrados para estas plantas.",
    seedFields: {
      boughtInAria: "Pasaporte fitosanitario recibido",
      seedAria: "Pasaporte fitosanitario de la semilla",
      boughtInIntro:
        "Busca el UK Plant Passport en la etiqueta o el albarán de las plantas. Las plantas compradas para plantar necesitan un pasaporte del proveedor cuando se mueven por Gran Bretaña.",
      seedIntro:
        "Busca el UK Plant Passport en el sobre de semillas o en los papeles del proveedor. Las semillas reguladas (como las de tomate, pimiento, chile, girasol anual, cebolla, puerro, guisante y judía) necesitan un pasaporte del proveedor cuando se mueven para sembrarlas en Gran Bretaña.",
      boughtInNeedSupplier:
        "Elige el proveedor en «Procedencia» para poder vincularle el pasaporte.",
      seedNeedSupplier:
        "Si compraste esta semilla, elige su proveedor en «Procedencia» para poder vincularle el pasaporte.",
      addPlantsPassport: "Añadir el pasaporte de las plantas",
      addSeedPassport: "Añadir el pasaporte de la semilla",
      addLaterHint:
        "Si no tienes a mano el pasaporte del proveedor, puedes añadirlo más tarde desde los pasaportes fitosanitarios de la bandeja o desde Datos faltantes.",
      legend: "¿Qué dice el pasaporte?",
      plantsArrivedLabel: "¿Cuándo llegaron las plantas?",
      seedArrivedLabel: "¿Cuándo llegó la semilla?",
      partA: "Parte A, nombre botánico",
      partB: "Parte B, número de registro",
      partCBoughtIn: "Parte C, código de trazabilidad (si aparece)",
      partCSeed: "Parte C, código de trazabilidad",
      partD: "Parte D, código de origen de dos letras",
      partE: "Parte E, si aparece en el pasaporte",
      addLaterButton: "Añadir el pasaporte más tarde",
      checkPlantsLink: "Ver qué plantas necesitan pasaporte",
      checkSeedsLink: "Ver qué semillas necesitan pasaporte",
    },
  },
  resolve: {
    categories: {
      SeedBalanceUncertain: {
        label: "Cantidad en los sobres",
        shortLabel: "Cantidad en los sobres",
        help: "Se sembró parte de un sobre sin medir cuánto se usó. Confirma lo que queda en el sobre.",
      },
      SeedPlantUnmatched: {
        label: "Semillas sin planta",
        shortLabel: "Semillas sin planta",
        help: "Estos sobres de semillas ya sembrados todavía no están asociados a una planta de tu lista.",
      },
      SeedPassportMissing: {
        label: "Pasaportes que faltan",
        shortLabel: "Pasaportes",
        help: "Estas plantas compradas y semillas reguladas necesitan tener registrado el UK Plant Passport recibido, para la trazabilidad ante la APHA.",
      },
      TrayUncounted: {
        label: "Bandejas sin contar",
        shortLabel: "Bandejas sin contar",
        help: "Estas plántulas llevan más de tres semanas creciendo sin que nadie las cuente.",
      },
      BatchProvenanceGap: {
        label: "De dónde vienen los lotes",
        shortLabel: "Procedencia",
        help: "A estos lotes les falta un vínculo con el almacén de semillas, un proveedor o una factura de proveedor.",
      },
      BatchCostMissing: {
        label: "Costes de lotes que faltan",
        shortLabel: "Costes de lotes",
        help: "Estos lotes todavía no tienen registrado el coste de la semilla o de las plantas.",
      },
      PlantBotanicalMissing: {
        label: "Nombres botánicos",
        shortLabel: "Nombres botánicos",
        help: "Estas plantas en cultivo necesitan un nombre botánico completo (género y especie, o género seguido de sp.) para la parte A de un UK Plant Passport.",
      },
      PlantXylellaUnchecked: {
        label: "Comprobaciones de Xylella",
        shortLabel: "Comprobaciones de Xylella",
        help: "Confirma si cada planta activa puede portar Xylella fastidiosa, para las inspecciones fitosanitarias de la APHA y las normas de origen del pasaporte fitosanitario.",
      },
    },
    presets: {
      halfFixed: "Queda la mitad (0,5)",
      threeQuartersFixed: "Quedan tres cuartos (0,75)",
      quarterFixed: "Queda un cuarto (0,25)",
      half: "Queda la mitad ({amount})",
      amountLeft: "Quedan {amount}",
    },
    validation: {
      enterRemaining: "Escribe cuánto queda en el sobre.",
      enterPositive: "Escribe cero o una cantidad positiva.",
      enterMinimum: "Escribe cero si el sobre está vacío, o al menos 0,001.",
      mustBeLess:
        "Lo que queda tiene que ser menos de lo que había antes de sembrar.",
      minUsedEach:
        "La cantidad usada tiene que dejar al menos 0,001 para cada siembra sin medir.",
      seedsPerPacket:
        "Escribe un número entero de semillas por sobre, o déjalo en blanco.",
    },
    provenanceGap: {
      missingSeedStock:
        "Empezado con semilla sin vincular un sobre de semillas ni una factura.",
      missingSupplier:
        "A las plantas compradas les falta el vínculo con su proveedor o factura.",
      missingInvoiceBoughtIn:
        "Las plantas compradas todavía no están vinculadas a una factura de proveedor.",
      missingInvoiceOther: "Todavía sin vincular a una factura de proveedor.",
      missingOrigin: "Falta el país de origen para los UK Plant Passports.",
      fallback: "Falta el proveedor o la procedencia.",
    },
    stages: {
      Sown: "Sembrado",
      Germinated: "Germinado",
      PrickedOut: "Repicado",
      PottedOn: "Trasplantado a maceta",
      Ready: "Listo",
      Cuttings: "Esquejes",
      BoughtIn: "Comprado",
      Growing: "Cultivo",
    },
    batchDetail: {
      noStartNoTray: "Ahora no está en ninguna bandeja.",
      noStartOneTray: "Está en la bandeja {trays}.",
      noStartManyTrays: "Está en las bandejas {trays}.",
      boughtInNoTray: "Llegó el {day} y ahora no está en ninguna bandeja.",
      boughtInOneTray: "Llegó el {day} y está en la bandeja {trays}.",
      boughtInManyTrays: "Llegó el {day} y está en las bandejas {trays}.",
      cuttingsNoTray:
        "Los esquejes se tomaron el {day} y ahora no están en ninguna bandeja.",
      cuttingsOneTray:
        "Los esquejes se tomaron el {day} y están en la bandeja {trays}.",
      cuttingsManyTrays:
        "Los esquejes se tomaron el {day} y están en las bandejas {trays}.",
      sownNoTray: "Se sembró el {day} y ahora no está en ninguna bandeja.",
      sownOneTray: "Se sembró el {day} y está en la bandeja {trays}.",
      sownManyTrays: "Se sembró el {day} y está en las bandejas {trays}.",
    },
    bulkEmptyError:
      "No se ha podido actualizar uno de los sobres de semillas. Actualizando la lista.",
    loadError:
      "No se han podido cargar los datos que faltan. Vuelve a intentarlo en un minuto.",
    fallbacks: {
      unmatchedSeedPacket: "Sobre de semillas sin planta",
    },
    unmeasuredFallback: "De este sobre se sembró sin medir la cantidad.",
    alreadyUpdated:
      "Este sobre de semillas ya se actualizó, así que ya no está en la lista.",
    balanceBadRequest:
      "Comprueba la cantidad que queda y las semillas por sobre, y vuelve a intentarlo.",
    balanceSaveError:
      "No se ha podido guardar esa cantidad. Vuelve a intentarlo en un minuto.",
    markedEmptyDone: "{label} está marcado como vacío y terminado.",
    confirmDiscard:
      "¿Marcar este sobre de semillas como desechado? Dejará de contar como semilla que puedes sembrar.",
    discardError:
      "No se ha podido marcar ese sobre como desechado. Vuelve a intentarlo.",
    choosePlantFirst: "Elige primero una planta de tu lista.",
    plantMatchBadRequest:
      "No se ha podido vincular esa planta. Elige una planta activa y vuelve a intentarlo.",
    plantMatchError:
      "No se ha podido guardar esa asociación. Vuelve a intentarlo.",
    copyFallback: "Selecciona y copia el mensaje de arriba.",
    phytoRequired:
      "Escribe el número y la fecha del certificado fitosanitario.",
    passportFieldsRequired:
      "Comprueba el proveedor, la fecha de recepción y las partes A, B y D del pasaporte.",
    passportSaveError:
      "Comprueba el proveedor, la fecha de recepción y las partes del pasaporte (A, B y D son obligatorias).",
    countInvalid:
      "Escribe un número entero de al menos 1 planta, o abre la bandeja para registrar todas las plantas como perdidas.",
    confirmNotKnown:
      "¿Indicar que nadie sabe cuánto costó este lote? Quedará fuera de las cifras de costes y beneficio y, como ahora no está en ninguna bandeja, después no se podrá cambiar.",
    enrichError:
      "No se han podido completar los nombres botánicos. Vuelve a intentarlo en un minuto.",
    enrichNoneFound: {
      one: "No se ha encontrado automáticamente ninguna especie para esta planta. Búscala en las listas de plantas o escribe abajo el género y la especie.",
      other:
        "No se ha encontrado automáticamente ninguna especie para estas {count} plantas. Búscalas en las listas de plantas o escribe abajo el género y la especie.",
    },
    botanicalValidation:
      "Escribe el género y la especie, o el género seguido de «sp.».",
    botanicalSaveError:
      "No se ha podido guardar ese nombre botánico. Vuelve a intentarlo.",
    speciesLinkError:
      "No se ha podido vincular esa especie. Vuelve a intentarlo.",
    xylellaSaveError:
      "No se ha podido guardar esa comprobación de Xylella. Vuelve a intentarlo.",
    xylellaBulkError:
      "No se han podido guardar las comprobaciones de Xylella. Vuelve a intentarlo.",
    xylellaAutoError:
      "No se han podido hacer las comprobaciones automáticas de Xylella. Vuelve a intentarlo en un minuto.",
    xylellaAutoAlreadyDone:
      "Todas las plantas activas ya están marcadas como hospedantes de Xylella o no.",
    xylellaAutoNoneFound: {
      one: "No se ha podido decidir automáticamente sobre Xylella para esta planta. Marca cada una abajo.",
      other:
        "No se ha podido decidir automáticamente sobre Xylella para estas {count} plantas. Marca cada una abajo.",
    },
    checkingMissing: "Buscando datos que faltan…",
    emptyOwner: "Todo está completo. Ahora mismo no falta ningún dato.",
    emptyStaff: "Ahora mismo no hay datos que tengas que completar.",
    intro: "Completa lo que falta aquí mismo, sin salir de la lista.",
    filterAria: "Filtrar los datos que faltan por tipo",
    confirmAllEmpty: "Confirmar los {count} vacíos",
    markAllSingleEmpty: "Marcar vacíos todos los sobres sueltos ({count})",
    enrichingBotanical: "Completando nombres botánicos…",
    autoFillBotanical: "Rellenar nombres botánicos",
    checkingXylella: "Comprobando hospedantes de Xylella…",
    autoCheckXylella: "Comprobar hospedantes de Xylella",
    confirmAllNotXylella:
      "Confirmar que las {count} no son hospedantes de Xylella",
    markNonHighRiskNotHosts:
      "Marcar {count} plantas sin alto riesgo como no hospedantes",
    supplierNotSet: "Proveedor sin indicar",
    botanicalNone: "Todavía no hay nombre botánico registrado.",
    botanicalNoneInTrays: {
      one: "Todavía no hay nombre botánico registrado. Crece en la bandeja {trays}.",
      other:
        "Todavía no hay nombre botánico registrado. Crece en las bandejas {trays}.",
    },
    growingInTrays: {
      one: "Crece en la bandeja {trays}",
      other: "Crece en las bandejas {trays}",
    },
    inYourPlantList: "En tu lista de plantas",
    highRiskNote:
      "Hospedante de alto riesgo de Xylella fastidiosa en Gran Bretaña. Compruébalo y confírmalo antes de emitir UK Plant Passports.",
    emptyMarkFinished: "Vacío, marcar como terminado",
    otherAmountLeft: "Queda otra cantidad",
    openSeedDetails: "Abrir los datos de la semilla",
    amountLeftUnit: "Cantidad que queda ({unit})",
    approxSeedsPerPacket: "Semillas por sobre, aprox. (opcional)",
    searchForDescription: "Buscar «{description}»",
    matchToPlantLabel: "Asociar a una planta",
    matchToPlantSearch:
      "Busca entre tus plantas o añade una de las listas de plantas",
    supplierMessageIntro: "Mensaje que puedes enviar al proveedor:",
    askedNotePlaceholder: "Correo enviado al departamento de ventas",
    staysOpenUntilArrives:
      "Esto queda abierto hasta que llegue el pasaporte y lo registres.",
    phytoPlaceholder: "p. ej. NL-PHYTO-2026-88",
    copyPartBDNote:
      "Copia las partes B y D directamente de la etiqueta del pasaporte fitosanitario del proveedor. No se rellenan con los datos de tu proveedor ni del lote.",
    chooseSupplierOption: "Elige un proveedor…",
    partALabel: "Parte A (nombre botánico)",
    partAPlaceholder: "Solanum lycopersicum",
    partBLabel: "Parte B (registro del proveedor, de la etiqueta)",
    partCLabel: "Parte C (código de trazabilidad)",
    partDLabel: "Parte D (país de origen, de la etiqueta)",
    partELabel: "Parte E (opcional, si aparece)",
    recordReceivedPassport: "Registrar pasaporte recibido",
    howManyPlantsLabel: "¿Cuántas plantas hay?",
    sayWhereFrom: "Indicar de dónde vino",
    matchFromPlantLists: "Buscar en las listas de plantas",
    chooseSpeciesLabel: "Elige la especie de esta planta",
    botanicalInputLabel: "Nombre botánico (género y especie)",
    botanicalInputPlaceholder: "p. ej. Rudbeckia hirta o Primula sp.",
    saveBotanicalName: "Guardar nombre botánico",
    yesXylellaHost: "Sí, hospedante de Xylella",
  },
  resolveGuideUi: {
    whyThisMatters: "Por qué es importante",
    whatToLookOutFor: "En qué fijarse",
    officialGuidance: "Guías oficiales y más lecturas",
  },
  resolveGuides: {
    SeedBalanceUncertain: {
      title: "Confirmar lo que queda en los sobres sembrados",
      summary:
        "Revisa los sobres sembrados sin contar semillas ni pesar gramos para que el almacén de semillas sea exacto.",
      whyItMatters:
        "Cuando se siembra por sobres o sin contar, Hortiplanner espera a que compruebes el sobre antes de darlo por vacío o repartir su coste entre los lotes sembrados.",
      step1:
        "Mira el sobre en el almacén de semillas para ver si queda algo aprovechable.",
      step2:
        "Pulsa «Vacío, marcar como terminado» si no queda nada aprovechable, o pulsa «Queda otra cantidad» e indica cuántos sobres, semillas o gramos quedan.",
      step3:
        "Si se han sembrado enteros varios sobres sueltos, usa la barra de arriba de esta lista para marcarlos todos como vacíos a la vez.",
    },
    SeedPlantUnmatched: {
      title: "Asociar sobres sembrados a tu lista de plantas",
      summary:
        "Vincula cada sobre sembrado a una planta de tu lista para que su nombre botánico, los consejos de cultivo y las normas de pasaporte acompañen al cultivo.",
      whyItMatters:
        "Las facturas de proveedores suelen llevar códigos de producto junto a nombres abreviados. Vincular el sobre a una planta de tu lista añade su nombre botánico y permite a Hortiplanner comprobar si se aplican las normas de UK Plant Passport o Xylella.",
      step1:
        "Busca en cada fila para elegir la planta correspondiente de tu lista de plantas.",
      step2:
        "Si la planta todavía no está en tu lista, añádela desde el propio buscador con su nombre botánico y su tipo de IVA.",
      step3:
        "Lee bien la especie y el cultivar en la descripción cuando la factura lleve además códigos de envase.",
    },
    SeedPassportMissing: {
      title: "Registrar los UK Plant Passports recibidos",
      summary:
        "Copia las partes A a D de la etiqueta de la planta, el sobre de semillas o el albarán para poder rastrear de dónde vinieron las plantas que recibes.",
      whyItMatters:
        "Las plantas compradas para plantar y ciertas semillas reguladas (como tomate, pimiento, chile, girasol anual, cebolla, puerro, guisante, judía, nabo, colinabo y colza) necesitan un UK Plant Passport cuando se comercializan en Gran Bretaña. Hortiplanner comprueba lo que registras para que estés al día si viene la APHA.",
      step1:
        "Busca el recuadro del UK Plant Passport (partes A, B, C y D) en la etiqueta de la planta, el sobre de semillas o los papeles de entrega.",
      step2:
        "Escribe el nombre botánico (parte A), el número de registro APHA del proveedor sin el prefijo GB (parte B), el código de lote o trazabilidad (parte C, si aparece) y el código de país de dos letras (parte D). Después marca la casilla para confirmar que lo has copiado de la etiqueta del proveedor.",
      step3:
        "Si no llegó ningún pasaporte, elige «No, se lo he pedido al proveedor» para anotar la fecha y copiar un mensaje para reclamarlo (queda pendiente hasta que llegue). Si fue una importación directa, elige «Llegaron con un certificado fitosanitario (importación directa)» y escribe el número y la fecha del certificado.",
      link1:
        "GOV.UK: Emitir pasaportes fitosanitarios para comerciar con plantas en Gran Bretaña (en inglés)",
      link2:
        "GOV.UK: Lista de plantas y semillas que necesitan un UK Plant Passport (en inglés)",
    },
    TrayUncounted: {
      title: "Contar las bandejas germinadas sin contar",
      summary:
        "Cuenta las bandejas germinadas cuando las plántulas ya se vean bien, para que las existencias sean fiables.",
      whyItMatters:
        "Las bandejas sembradas por peso, por sobres o sin contar no tienen número de plantas hasta que alguien las cuenta. Al contarlas se actualizan las plantas vivas, la germinación y el coste por planta del lote.",
      step1:
        "Escribe cuántas plantas hay en la bandeja y pulsa «Guardar recuento», o pulsa «Abrir bandeja» para revisarla o repicar plántulas.",
      step2:
        "Si repicas parte de una bandeja desde Registrar trabajo, cuenta lo que mueves y elige «Dejar sin contar» si aún es pronto para contar las que quedan.",
      step3:
        "Si no ha nacido ninguna semilla, pulsa «Abrir bandeja» y márcalas como perdidas para que la bandeja quede cerrada.",
    },
    BatchProvenanceGap: {
      title: "Indicar de dónde vino cada lote",
      summary:
        "Vincula cada lote a su proveedor, su factura de proveedor o tu propia semilla para que la trazabilidad no se rompa.",
      whyItMatters:
        "Para las inspecciones de la APHA y las normas de origen del UK Plant Passport hace falta saber de dónde vino el material y cuándo entró en el vivero.",
      step1:
        "Si es semilla o planta en alvéolo de un proveedor, vincula el lote a su sobre del almacén de semillas o a la línea de la factura guardada.",
      step2:
        "Si el lote viene de semilla propia o sobrante sin factura, regístralo así con su país de origen (normalmente GB).",
      step3:
        "Una vez vinculado, comprueba que el país de origen de la parte D está puesto para que los próximos pasaportes calculen bien el tiempo de estancia.",
    },
    BatchCostMissing: {
      title: "Añadir los costes de lotes que faltan",
      summary:
        "Registra lo que costaron las semillas o las plantas compradas para que los costes y márgenes sean correctos.",
      whyItMatters:
        "Hortiplanner calcula el coste por planta y la rentabilidad del lote con lo gastado en semillas o plantas, más macetas, sustrato y etiquetas. Los lotes sin coste dejan incompletas las cifras de dinero.",
      step1:
        "Escribe el gasto total (con IVA si lo hubo) de las semillas o plantas compradas con las que empezó este lote.",
      step2:
        "Si eran tuyas y no costaron nada, o se ha perdido la factura, márcalo como gratis o desconocido para quitarlo de esta lista.",
      step3:
        "Si la factura ya está en Compras, vincula el lote directamente en vez de escribir el coste otra vez.",
    },
    PlantBotanicalMissing: {
      title: "Añadir nombres botánicos para los UK Plant Passports",
      summary:
        "Registra el género y la especie de cada cultivo activo para que los pasaportes lleven una parte A válida.",
      whyItMatters:
        "Todo UK Plant Passport tiene que llevar el nombre botánico en la parte A (género y especie, o género seguido de «sp.» si la especie es mezcla o desconocida). Con los nombres botánicos, Hortiplanner también reconoce solo los hospedantes de Xylella y las semillas reguladas.",
      step1:
        "Pulsa «Rellenar nombres botánicos» para buscar nombres botánicos a partir del texto de tus sobres y de las listas de plantas.",
      step2:
        "Si falta una coincidencia o es dudosa, pulsa «Buscar en las listas de plantas» en esa fila y busca por el nombre común o botánico.",
      step3:
        "Comprueba que la escritura incluya el género y la especie, como Solanum lycopersicum o Lavandula angustifolia.",
      link1:
        "GOV.UK: Emitir pasaportes fitosanitarios para comerciar con plantas en Gran Bretaña (en inglés)",
      link2:
        "GOV.UK: Lista de plantas que necesitan un UK Plant Passport (en inglés)",
    },
    PlantXylellaUnchecked: {
      title: "Comprobar si las plantas pueden portar Xylella fastidiosa",
      summary:
        "Confirma si cada planta activa es un hospedante regulado para que Hortiplanner aplique las normas de origen correctas del UK Plant Passport.",
      whyItMatters:
        "Xylella fastidiosa es una enfermedad bacteriana grave que no está presente en el Reino Unido. Obstruye los conductos que llevan el agua por tallos y hojas, causando quemaduras en las hojas, marchitez y muerte regresiva en cientos de plantas, aromáticas y árboles. Se propaga entre plantas a través de insectos chupadores de savia como la cigarrilla espumadora (Philaenus spumarius). Según las normas del GB Plant Passport, las plantas hospedantes de alto riesgo ({genera}) deben cultivarse en Gran Bretaña durante un año completo antes de poder indicar GB como país de origen.",
      step1:
        "Hortiplanner compara solo los nombres botánicos claros con la lista de hospedantes de alto riesgo de GB. Pulsa «Comprobar hospedantes de Xylella» si hay plantas antiguas sin comprobar que ya tienen nombre botánico.",
      step2:
        "Solo hay que revisarlo a mano cuando falta el nombre botánico o es ambiguo (por ejemplo, Salvia sp. o Prunus sp.).",
      step3:
        "Si una planta es de un género o especie de alto riesgo, confirma «Sí, hospedante de Xylella» para que Hortiplanner exija el año de crecimiento en GB en los pasaportes que emitas. Si no, pulsa «No, no es hospedante» o usa la barra para todas las que no son de alto riesgo.",
      urgentNote:
        "Si alguna vez ves quemaduras, bordes marrones, marchitez o brotes secos sin explicación en una especie hospedante, aísla el lote enseguida, no lo muevas, vendas ni trates, y avisa a la APHA en el 0300 1000 313 o en el Defra Plant Health Portal.",
      photo1Alt:
        "Hojas de adelfa (Nerium oleander) con quemaduras marrones que avanzan desde la punta y los bordes, causadas por Xylella fastidiosa.",
      photo1Caption:
        "Quemadura en las hojas de Nerium oleander: los conductos obstruidos dejan sin agua los bordes de la hoja y forman franjas marrones muy marcadas.",
      photo1Credit: "Foto: Pompilid (CC BY-SA 3.0)",
      photo2Alt:
        "Olivos con hojas secas y marchitas y brotes pelados por la muerte regresiva causada por Xylella fastidiosa.",
      photo2Caption:
        "Brotes muertos y hojas secas en olivos (Olea europaea), una de las especies hospedantes de alto riesgo en GB.",
      photo2Credit: "Foto: Sjor (CC BY-SA 4.0)",
      photo3Alt:
        "Primer plano de una cigarrilla espumadora (Philaenus spumarius), insecto chupador común que propaga Xylella fastidiosa.",
      photo3Caption:
        "Cigarrilla espumadora (Philaenus spumarius), común en el Reino Unido, que se alimenta de savia vegetal y puede propagar Xylella entre plantas hospedantes.",
      photo3Credit: "Foto: Charles J. Sharp (CC BY-SA 4.0)",
      link1:
        "GOV.UK: Emitir pasaportes fitosanitarios para comerciar con plantas en Gran Bretaña (en inglés)",
      link2:
        "GOV.UK: Plantas reguladas que necesitan un UK Plant Passport (en inglés)",
      link3: "Defra Plant Health Portal: Xylella fastidiosa",
      link4:
        "Defra Plant Health Portal: Avisar de una posible plaga o enfermedad (en inglés)",
      link5: "Wikipedia: Xylella fastidiosa",
    },
  },
  resolveQueue: {
    bulkConfirmedEmptyInMissingDetails:
      "Confirmados como vacíos a la vez en Datos faltantes",
    markedSinglePacketLotsAsEmpty: {
      one: "{count} sobre suelto marcado como vacío y terminado.",
      other: "{count} sobres sueltos marcados como vacíos y terminados.",
    },
    seedPacket: "Sobre de semillas",
    seedLot: "Partida de semillas",
    seedlings: "Plántulas",
    tray: "{plantName}, bandeja {containerLabel}",
    batch: "Lote",
    batch2: "{plantName}, lote {traceabilityCode}",
    plant: "Planta",
    unmeasuredSowings: {
      one: "Siembra sin medir: {part}.",
      other: "Siembras sin medir: {parts}.",
    },
    updatedToLeft: "{label} actualizado, quedan {parsedAmount}.",
    discardedFromMissingDetails: "Desechado desde Datos faltantes",
    isMarkedAsDiscarded: "{item} está marcado como desechado.",
    isNowMatchedToAPlant: "{item} ya está asociado a una planta.",
    messageCopied: "Mensaje copiado.",
    recordedThatYouAskedTheSupplier:
      "Registrado que has preguntado al proveedor por {item}. Queda pendiente hasta que llegue el pasaporte.",
    recordedPhytosanitaryCertificateFor:
      "Certificado fitosanitario {ppCertNumber} registrado para {item}.",
    recordedTheReceivedPlantPassportFor:
      "Pasaporte fitosanitario recibido registrado para {item}.",
    countedPlantsIn: {
      one: "{count} planta contada en {label}",
      other: "{count} plantas contadas en {label}",
    },
    savedPlantsInTrayOnThis: {
      one: "{count} planta guardada en la bandeja {label} en este dispositivo.",
      other:
        "{count} plantas guardadas en la bandeja {label} en este dispositivo.",
    },
    savedPlantsInTray: {
      one: "{count} planta guardada en la bandeja {label}.",
      other: "{count} plantas guardadas en la bandeja {label}.",
    },
    someoneElseHasAlreadyAnsweredFor:
      "Otra persona ya ha respondido por el lote {traceabilityCode}, así que ya no está en esta lista.",
    theCostForBatchCouldntBe:
      "No se ha podido guardar el coste del lote {traceabilityCode}. Vuelve a intentarlo en un minuto.",
    batchIsSavedAsCostingNothing:
      "Guardado que el lote {traceabilityCode} no costó nada.",
    theCostOfBatchIsSaved:
      "El coste del lote {traceabilityCode} está guardado.",
    youveSaidNobodyKnowsWhatBatch:
      "Has indicado que nadie sabe cuánto costó el lote {traceabilityCode}.",
    filledInBotanicalNamesForAll: {
      one: "Nombre botánico rellenado para 1 planta.",
      other: "Nombres botánicos rellenados para las {count} plantas.",
    },
    updatedPlants: {
      one: "{count} planta actualizada.",
      other: "{count} plantas actualizadas.",
    },
    stillNeedASpeciesCheck: {
      one: "A {count} todavía le falta comprobar la especie.",
      other: "A {count} todavía les falta comprobar la especie.",
    },
    botanicalNameSavedAs: "Nombre botánico de {item} guardado como {raw}.",
    matchedTo: "{item} asociado a {scientificName}.",
    markedAsAXylellaHost: "{item} marcado como hospedante de Xylella.",
    markedAsNotAXylellaHost: "{item} marcado como no hospedante de Xylella.",
    confirmedNonHighRiskPlantsAs: {
      one: "Confirmado que 1 planta sin alto riesgo no es hospedante de Xylella.",
      other:
        "Confirmado que {count} plantas sin alto riesgo no son hospedantes de Xylella.",
    },
    markedWhether1PlantIsA:
      "Se ha indicado automáticamente si 1 planta es hospedante de Xylella.",
    markedWhetherAllPlantsAreXylella:
      "Se ha indicado automáticamente si las {updated} plantas son hospedantes de Xylella.",
    markedWhetherPlantsAreXylellaHosts: {
      one: "Se ha indicado automáticamente si {count} planta es hospedante de Xylella.",
      other:
        "Se ha indicado automáticamente si {count} plantas son hospedantes de Xylella.",
    },
    missingDetails: "Datos faltantes",
    all: "Todos ({totalCount})",
    singlePacketSowingsNeedTheirEmpty:
      "Hay {count} siembras de un solo sobre en las que falta confirmar que el sobre está vacío.",
    growingPlantsNeedAFullBotanical: {
      one: "{count} planta en cultivo necesita un nombre botánico completo para los UK Plant Passports.",
      other:
        "{count} plantas en cultivo necesitan un nombre botánico completo para los UK Plant Passports.",
    },
    plantsHaveClearBotanicalNamesSo: {
      one: "{count} planta tiene un nombre botánico claro, así que podemos indicar automáticamente si es hospedante de Xylella.",
      other:
        "{count} plantas tienen nombres botánicos claros, así que podemos indicar automáticamente si son hospedantes de Xylella.",
    },
    unmarkedPlantsAreNotOnThe:
      "{count} plantas sin marcar no están en la lista de hospedantes de Xylella de alto riesgo de GB.",
    excludesHighRiskXylellaHosts:
      "No incluye los hospedantes de Xylella de alto riesgo: {GB_HIGH_RISK_XYLELLA_SUMMARY}.",
    startedWithAlreadyMeasured:
      "Al principio había {initialAmount} · {usedAmount} ya medidos.",
    startedWith: "Al principio había {initialAmount}.",
    lot: "Lote {sourceReference}",
    sowBy: "Sembrar antes de {sowBy}",
    askedSupplierOn:
      "Preguntado al proveedor el {supplierPassportAskedOn}: {supplierPassportAskedNote}.",
    askedSupplierOn2: "Preguntado al proveedor el {supplierPassportAskedOn}.",
    sinceSownBatch:
      "{stage} desde el {stageSince} · Sembrado: {sownSummary} · {locationName} · Lote {traceabilityCode}",
    sinceSown:
      "{stage} desde el {stageSince} · Sembrado: {sownSummary} · {locationName}",
    sinceSownBatch2:
      "{stage} desde el {stageSince} · Sembrado: {sownSummary} · Lote {traceabilityCode}",
    sinceSown2: "{stage} desde el {stageSince} · Sembrado: {sownSummary}",
    sinceBatch:
      "{stage} desde el {stageSince} · {locationName} · Lote {traceabilityCode}",
    since: "{stage} desde el {stageSince} · {locationName}",
    sinceBatch2: "{stage} desde el {stageSince} · Lote {traceabilityCode}",
    since2: "{stage} desde el {stageSince}",
    sownBatch:
      "{stage} · Sembrado: {sownSummary} · {locationName} · Lote {traceabilityCode}",
    sown: "{stage} · Sembrado: {sownSummary} · {locationName}",
    sownBatch2: "{stage} · Sembrado: {sownSummary} · Lote {traceabilityCode}",
    sown2: "{stage} · Sembrado: {sownSummary}",
    batch3: "{stage} · {locationName} · Lote {traceabilityCode}",
    batch4: "{stage} · Lote {traceabilityCode}",
    supplier: "{startedAt} Proveedor: {supplierName}.",
    currentlyOnlyOneWordGrowingIn: {
      one: "Ahora «{botanicalName}» (solo una palabra). Crece en la bandeja {trays}.",
      other:
        "Ahora «{botanicalName}» (solo una palabra). Crece en las bandejas {trays}.",
    },
    currentlyOnlyOneWord: "Ahora «{botanicalName}» (solo una palabra).",
    growingInTrays: {
      one: "{botanicalName} · Crece en la bandeja {trays}",
      other: "{botanicalName} · Crece en las bandejas {trays}",
    },
    inYourPlantList: "{botanicalName} · En tu lista de plantas",
    confirmedEmptyInMissingDetails: "Confirmado como vacío en Datos faltantes",
    discardPacket: "Desechar el sobre",
    saveBalance: "Guardar cantidad",
    savePlant: "Guardar planta",
    openBatch: "Abrir lote",
    copyMessage: "Copiar mensaje",
    dateYouAsked: "Fecha en que lo pediste",
    noteOptional: "Nota (opcional)",
    supplier2: "Proveedor",
    dateReceived: "Fecha de recepción",
    copyFromLabel: "Copiar de la etiqueta",
    supplierRecordSaysCheckTheLabel:
      "Los datos guardados del proveedor indican {ppHintPartB} (comprueba la etiqueta).",
    lotNumber: "Número de lote",
    eGGbOrNl: "p. ej. GB o NL",
    batchRecordSaysCheckTheLabel:
      "Los datos guardados del lote indican {ppHintPartD} (comprueba la etiqueta).",
    saveDateAsked: "Guardar la fecha",
    savePassport: "Guardar pasaporte",
    saveCount: "Guardar recuento",
    openTray: "Abrir bandeja",
    whatTheCostWithVat: "Coste con IVA (£): {source}",
    saveCost: "Guardar coste",
    itCostNothing: "No costó nada",
    iDontKnow: "No lo sé",
    use: "Usar «{suggestedBotanicalName}»",
    noNotAHost: "No, no es hospedante",
  },
  resolveFilterGuide: {
    hideGuide: "Ocultar la guía",
    showFullGuide: "Ver la guía completa",
    whatToDoHere: "Qué hacer aquí",
    imageDetails: "Datos de la imagen",
  },
  issuePassport: {
    soldFrom: "Venta desde {labelCode}: {what}",
    recordedAsSoldTo: "{what}: registradas como vendidas a {issuedTo}.",
    goingTo: "Destinatario",
    alsoTakeThesePlantsOffThe: {
      one: "Quitar también esta 1 planta de la bandeja como vendida",
      other: "Quitar también estas {count} plantas de la bandeja como vendidas",
    },
    issuePassport: "Emitir pasaporte",
    thePassportHasBeenIssued: "El pasaporte se ha emitido.",
    printItToGoWithThe: "Imprímelo para que vaya con las plantas. {saleNote}",
    printItToGoWithThe2: "Imprímelo para que vaya con las plantas.",
    passportIssued: "Pasaporte emitido el {issuedOn}",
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
    notUsed: "No usado",
    markedNotUsedOn: "Marcado como no usado el {voidedOn}: {voidReason}",
    printPassport: "Imprimir pasaporte",
    markNotUsed: "Marcar como no usado",
    date: "Fecha",
  },
  inspectionReadiness: {
    refresh: "Actualizar",
    eGSam: "p. ej. Sam",
    quickPick: "Elección rápida:",
    hi: "Hola, {recipientName}:",
    hello: "Hola:",
    note: "Nota: {note}",
    sending: "Enviando…",
    hideDetails: "Ocultar detalles",
    items: {
      one: "1 artículo",
      other: "{count} artículos",
    },
  },
} as const;
