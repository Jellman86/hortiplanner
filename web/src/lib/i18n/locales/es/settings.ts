export const settings = {
  assistantSettings: {
    usingFree: "Usas {model}, que es gratis. No puede leer fotos.",
    usingFreeReadsPhotos: "Usas {model}, que es gratis y lee fotos.",
    usingUnder:
      "Usas {model}, que cuesta menos de 0.1¢ por pregunta. No puede leer fotos.",
    usingUnderReadsPhotos:
      "Usas {model}, que cuesta menos de 0.1¢ por pregunta y lee fotos.",
    usingAbout:
      "Usas {model}, que cuesta unos {cents}¢ por pregunta. No puede leer fotos.",
    usingAboutReadsPhotos:
      "Usas {model}, que cuesta unos {cents}¢ por pregunta y lee fotos.",
    thisMonth: "{amount} este mes",
    thisMonthQuestions: {
      one: "{amount} este mes, {count} pregunta",
      other: "{amount} este mes, {count} preguntas",
    },
    theAiAssistantSettingsCouldntBe:
      "No se han podido cargar los ajustes del asistente de IA.",
    openroutersListOfModelsCouldntBe:
      "No se ha podido obtener la lista de modelos de OpenRouter. Inténtalo más tarde.",
    under01AQuestion: "menos de 0.1¢ por pregunta",
    aboutAQuestion: "unos {each}¢ por pregunta",
    thatKeyDoesntLookRightOpenrouter:
      "Esa clave no parece correcta. Las claves de OpenRouter empiezan por sk-or-.",
    yourAiAssistantSettingsCouldntBe:
      "No se han podido guardar los ajustes del asistente de IA. Vuelve a intentarlo.",
    theKeyHasBeenTakenAway:
      "Se ha quitado la clave, así que Preguntar a Hortiplanner queda apagado hasta que añadas otra.",
    saved: "Guardado.",
    aiAssistant: "Asistente de IA",
    askHortiplannerAnswersQuestionsAboutPlants:
      "Preguntar a Hortiplanner responde preguntas sobre plantas y sobre los registros del vivero, y mira fotos de plantas, con un modelo de IA que eliges en OpenRouter. Pagas a OpenRouter lo que gaste. Hortiplanner no añade nada.",
    loadingAiAssistantSettings: "Cargando los ajustes del asistente de IA…",
    openrouterKey: "Clave de OpenRouter",
    aKeyIsSaved: "Hay una clave guardada.",
    noKeyHasBeenAddedYet: "Aún no se ha añadido ninguna clave.",
    itHasSpentOfItsLimit: "Ha gastado ${spent} de su límite de ${limit}.",
    itHasSpentWithNoLimit: "Ha gastado ${spent}, sin límite.",
    gettingAKey: "Cómo obtener una clave",
    signUpAtOpenrouterAndAdd: "Regístrate en OpenRouter y añade algo de saldo.",
    goToOpenrouter: "Ir a OpenRouter",
    createAKeyAndGiveIt:
      "Crea una clave y ponle el límite mensual que te parezca bien.",
    pasteItHereItsKeptEncrypted:
      "Pégala aquí. Se guarda cifrada y no se vuelve a mostrar.",
    key: "Clave",
    savedLeaveBlankToKeepIt: "Guardada. Déjalo en blanco para conservarla.",
    skOr: "sk-or-…",
    takeTheKeyAway: "Quitar la clave",
    whoCanAsk: "Quién puede preguntar",
    staffCanAskTooNotOnly: "El personal también puede preguntar, no solo tú",
    eachPersonCanAskUpTo:
      "Cada persona puede hacer hasta 40 preguntas por hora. El tope real de gasto es el límite que pongas a la clave en openrouter.ai. De entrada, la IA nunca ve clientes, dinero ni quién registró el trabajo, aunque las notas se envían tal como se escribieron. Hortiplanner te muestra lo que han costado las preguntas de cada persona, pero nunca qué se preguntó. Cuando alguien inicia sesión con su propia cuenta, sus conversaciones se guardan solo para esa persona y tú no puedes abrirlas. Están en la base de datos y en sus copias de seguridad.",
    allowAskHortiplannerToReadNursery:
      "Permitir que Preguntar a Hortiplanner lea las finanzas y compras del vivero (solo el propietario)",
    offByDefaultWhenTurnedOn:
      "Apagado de entrada. Si lo enciendes, Preguntar a Hortiplanner puede responder a tus preguntas sobre dinero, compras, facturas de venta, costes de lotes, datos de contacto de proveedores y pasaportes fitosanitarios o envíos emitidos, cuando inicias sesión como propietario en tu propio dispositivo. El personal y las sesiones con PIN en dispositivos compartidos nunca ven estos datos, y nunca se envían el correo, el teléfono ni la dirección de los clientes.",
    model: "Modelo",
    youreUsing: "Usas {model}.",
    chooseOneThenPressSaveEvery:
      "Elige uno y pulsa Guardar. Todos los modelos de la lista pueden hacer consultas.",
    claudeGeminiGpt: "claude, gemini, gpt…",
    onlyOnesThatReadPhotos: "Solo los que leen fotos",
    readsPhotos: "{item} · lee fotos",
    noModelsMatchThat: "Ningún modelo coincide.",
    spentByEachPerson: "Gasto por persona",
    inAll: "{inAll} en total",
    nobodyHasAskedAnythingYet: "Nadie ha preguntado nada todavía.",
    theseAreInUsDollarsBecause:
      "Los importes están en dólares estadounidenses porque así cobra OpenRouter. Quien puede preguntar ve lo que han costado sus propias preguntas.",
  },
  importSpreadsheet: {
    fileHasRows: {
      one: "{file} tiene {count} fila. Comprueba qué columna corresponde a cada dato.",
      other:
        "{file} tiene {count} filas. Comprueba qué columna corresponde a cada dato.",
    },
    rowsLeftOut: {
      one: "La fila {rows} se deja fuera.",
      other: "Las filas {rows} se dejan fuera.",
    },
    broughtIn: {
      Plants: {
        one: "Se ha importado {count} planta de {file}.",
        other: "Se han importado {count} plantas de {file}.",
      },
      Suppliers: {
        one: "Se ha importado {count} proveedor de {file}.",
        other: "Se han importado {count} proveedores de {file}.",
      },
      Customers: {
        one: "Se ha importado {count} cliente de {file}.",
        other: "Se han importado {count} clientes de {file}.",
      },
    },
    toBringIn: {
      Plants: {
        one: "{count} planta nueva para importar.",
        other: "{count} plantas nuevas para importar.",
      },
      Suppliers: {
        one: "{count} proveedor nuevo para importar.",
        other: "{count} proveedores nuevos para importar.",
      },
      Customers: {
        one: "{count} cliente nuevo para importar.",
        other: "{count} clientes nuevos para importar.",
      },
    },
    notYet: {
      Plants: {
        one: "{count} planta nueva, pero no se guardará nada hasta que todas las filas estén bien.",
        other:
          "{count} plantas nuevas, pero no se guardará nada hasta que todas las filas estén bien.",
      },
      Suppliers: {
        one: "{count} proveedor nuevo, pero no se guardará nada hasta que todas las filas estén bien.",
        other:
          "{count} proveedores nuevos, pero no se guardará nada hasta que todas las filas estén bien.",
      },
      Customers: {
        one: "{count} cliente nuevo, pero no se guardará nada hasta que todas las filas estén bien.",
        other:
          "{count} clientes nuevos, pero no se guardará nada hasta que todas las filas estén bien.",
      },
    },
    bringIn: {
      Plants: {
        one: "Importar {count} planta",
        other: "Importar {count} plantas",
      },
      Suppliers: {
        one: "Importar {count} proveedor",
        other: "Importar {count} proveedores",
      },
      Customers: {
        one: "Importar {count} cliente",
        other: "Importar {count} clientes",
      },
    },
    plants: "Plantas",
    suppliers: "Proveedores",
    customers: "Clientes",
    theSpreadsheetColumnsCouldntBeLoaded:
      "No se han podido cargar las columnas de la hoja de cálculo. Vuelve a intentarlo en un momento.",
    thatFileHasNoRowsUnder:
      "Ese archivo no tiene filas debajo de los encabezados. Guarda la hoja de cálculo como CSV y vuelve a intentarlo.",
    someOfTheseWereAddedBy:
      "Otra persona acaba de añadir algunos de estos. Revísalos de nuevo.",
    upTo2000RowsCan: "Se pueden importar hasta 2,000 filas a la vez.",
    thoseRowsCouldntBeCheckedPlease:
      "No se han podido revisar esas filas. Vuelve a intentarlo.",
    bringInFromASpreadsheet: "Importar desde una hoja de cálculo",
    saveTheSpreadsheetAsCsvFirst:
      "Guarda primero la hoja de cálculo como CSV (en Excel, Numbers o Google Sheets: Exportar o Descargar, y luego CSV). La primera fila debe llevar los encabezados de las columnas. Lo que ya está registrado se queda como está.",
    whatsInIt: "¿Qué contiene?",
    chooseTheSpreadsheetCsv: "Elige la hoja de cálculo (CSV)",
    optional: "{field} (opcional)",
    notInTheSpreadsheet: "No está en la hoja de cálculo",
    column: "Columna {index}",
    matchMoreColumnsMore: "Asociar más columnas (quedan {count})",
    chooseTheColumnFor: "Elige la columna de: {missing}.",
    areAlreadyRecordedAndWillBe: {
      one: "1 ya está registrado y se queda como está.",
      other: "{count} ya están registrados y se quedan como están.",
    },
    row: "Fila {row}:",
    putThemRightInTheSpreadsheet:
      "Corrígelas en la hoja de cálculo y vuelve a elegirla, o deja fuera esas filas.",
    leaveOutThoseRows: "Dejar fuera esas filas",
    checkTheRows: "Revisar las filas",
  },
  staff: {
    signsInWith: {
      password: "Inicia sesión con contraseña.",
      passkey: "Inicia sesión con clave de acceso.",
      staffLogin: "Inicia sesión con el acceso del personal.",
      passwordOrPasskey: "Inicia sesión con contraseña o clave de acceso.",
      passwordOrStaffLogin:
        "Inicia sesión con contraseña o con el acceso del personal.",
      passkeyOrStaffLogin:
        "Inicia sesión con clave de acceso o con el acceso del personal.",
      anyOfThem:
        "Inicia sesión con contraseña, clave de acceso o el acceso del personal.",
    },
    theStaffListCouldntBeLoaded: "No se ha podido cargar la lista de personal.",
    nobodySignsInSoEveryDevice:
      "Nadie inicia sesión, así que cada dispositivo entra directamente como equipo del vivero.",
    everyoneSignsInByTappingTheir: "Todos inician sesión tocando su nombre.",
    eachPersonSignsInTheWay:
      "Cada persona inicia sesión como tú le indiques aquí.",
    everyoneNeedsAPasswordPasskeyOr:
      "Todos necesitan contraseña, clave de acceso o acceso del personal.",
    theQrCodeCouldntBeDrawn:
      "No se ha podido crear el código QR. Comparte o copia el enlace.",
    yourHortiplannerInvitation: "Tu invitación a Hortiplanner",
    aPinMustBe4To: "El PIN debe tener entre 4 y 6 dígitos.",
    aPasswordMustBeAtLeast: "La contraseña debe tener al menos 8 caracteres.",
    theyTapTheirName: "Toca su nombre.",
    theySignInByTappingTheir: "Inicia sesión tocando su nombre.",
    tappingTheirNameIsTurnedOff:
      "Tocar el nombre está desactivado, así que ponle una contraseña o un PIN.",
    theySignInWithAShared:
      "Inicia sesión solo con PIN en un dispositivo compartido.",
    theyCantSignInYet: "Aún no puede iniciar sesión.",
    someoneWithThatNameIsAlready: "Ya hay alguien con ese nombre en la lista.",
    thatPersonCouldntBeAddedJust:
      "No se ha podido añadir a esa persona. Vuelve a intentarlo.",
    hasBeenAdded: "Se ha añadido a {addedName}.",
    thatInvitationCouldntBeMadeJust:
      "No se ha podido crear la invitación. Vuelve a intentarlo.",
    theirNewPinHasBeenSaved: "Se ha guardado su nuevo PIN.",
    thatPinCouldntBeSavedJust:
      "No se ha podido guardar el PIN. Vuelve a intentarlo.",
    theirPasswordHasBeenSaved: "Se ha guardado su contraseña.",
    thatPasswordCouldntBeSavedJust:
      "No se ha podido guardar la contraseña. Vuelve a intentarlo.",
    thatTuneIsTooBigUse:
      "Esa melodía pesa demasiado. Usa un archivo de menos de 4 MB.",
    thatFileCantBePlayedOn:
      "Ese archivo no se puede reproducir en un móvil. Usa MP3, M4A o WAV.",
    theTuneCouldntBeSavedPlease:
      "No se ha podido guardar la melodía. Vuelve a intentarlo.",
    theSignInTuneHasBeen: "Se ha guardado la melodía de inicio de sesión.",
    thatPictureCouldntBeSavedPlease:
      "No se pudo guardar esa imagen. Usa una fotografía.",
    theirPictureHasBeenSaved: "Se ha guardado su foto.",
    theirPictureHasBeenRemoved: "Se ha quitado su foto.",
    thePictureCouldntBeRemovedPlease:
      "No se ha podido quitar la foto. Vuelve a intentarlo.",
    theirSignInTuneHasBeen: "Se ha quitado su melodía de inicio de sesión.",
    theTuneCouldntBeRemovedPlease:
      "No se ha podido quitar la melodía. Vuelve a intentarlo.",
    nowSignsInByTappingTheir: "{name} inicia sesión ahora tocando su nombre.",
    thatCouldntBeChangedJustNow:
      "No se ha podido cambiar. Vuelve a intentarlo.",
    willSignInByTappingTheir:
      "{name} iniciará sesión tocando su nombre, sin contraseña. Cualquiera en la red del vivero podría hacer lo mismo.",
    isBackOnTheListSend:
      "{name} vuelve a estar en la lista. Envía una nueva invitación o pon una contraseña o un PIN de dispositivo compartido para que pueda volver a entrar.",
    thatPersonCouldntBeRestoredJust:
      "No se ha podido recuperar a esa persona. Vuelve a intentarlo.",
    personalDetailsAndAskHortiplannerConversatio:
      "Se han eliminado los datos personales y las conversaciones con Hortiplanner de {name}. Se conserva el nombre porque hay registros de pasaportes fitosanitarios británicos que lo citan.",
    theirPersonalDetailsAndAskHortiplanner:
      "Se han eliminado sus datos personales y sus conversaciones con Hortiplanner, y se ha sustituido su nombre.",
    thosePersonalDetailsCouldntBeRemoved:
      "No se han podido eliminar esos datos personales. Vuelve a intentarlo.",
    removeSAskHortiplannerConversationsAnd:
      "¿Eliminar las conversaciones con Hortiplanner y los datos personales de {name}? Como hay registros de pasaportes fitosanitarios que lo citan, se conservará su nombre por la trazabilidad que exige la ley.",
    removeSPersonalDetailsAndAsk:
      "¿Eliminar los datos personales y las conversaciones con Hortiplanner de {name}, y sustituir su nombre en los trabajos anteriores por «Former staff member»? No se puede deshacer.",
    hasLeftTheirPasswordSharedDevice:
      "¿Se ha ido {name}? Se borrarán su contraseña, PIN de dispositivo compartido, claves de acceso, acceso del personal, foto, melodía y tokens de API, y no podrá iniciar sesión.",
    thereMustAlwaysBeAtLeast:
      "Siempre tiene que haber al menos un propietario activo.",
    youCantRemoveYourOwnAccount: "No puedes eliminar tu propia cuenta.",
    thatPersonCouldntBeMarkedAs:
      "No se ha podido marcar que esa persona se ha ido. Vuelve a intentarlo.",
    nowHasOwnerAccess: "{name} tiene ahora acceso de propietario.",
    removedOwnerAccessFrom: "{name} ya no tiene acceso de propietario.",
    giveThisPersonAPasswordPasskey:
      "Pon primero a esta persona una contraseña, clave de acceso o acceso del personal antes de darle acceso de propietario.",
    theirOwnerAccessCouldntBeChanged:
      "No se ha podido cambiar su acceso de propietario.",
    theirOwnerAccessCouldntBeChanged2:
      "No se ha podido cambiar su acceso de propietario. Vuelve a intentarlo.",
    staff: "Personal",
    addAPerson: "Añadir una persona",
    loadingStaff: "Cargando el personal…",
    youCanChangeThisForThe:
      "{level} Puedes cambiarlo para todo el vivero en Inicio de sesión.",
    goToSigningIn: "Ir a Inicio de sesión",
    name: "Nombre",
    howTheySignIn: "Cómo inicia sesión",
    justTapTheirName: "Solo tocar su nombre",
    aPasswordYouGiveThem: "Una contraseña que tú le das",
    sendThemAnInvitation: "Enviarle una invitación",
    addAndInviteThem: "Añadir e invitar",
    passwordAtLeast8Characters: "Contraseña (al menos 8 caracteres)",
    pinForASharedPhoneOr:
      "PIN para un móvil o tableta compartidos (de 4 a 6 dígitos, opcional)",
    addThisPerson: "Añadir a esta persona",
    letThemScanThisWithTheir:
      "Deja que lo escanee con su móvil o envíale el enlace. Sirve una vez, durante 7 días.",
    qrCodeOfTheInvitationLink: "Código QR del enlace de invitación",
    share: "Compartir",
    copied: "Copiado",
    copyLink: "Copiar enlace",
    owner: "Propietario",
    newPin: "Nuevo PIN",
    savePin: "Guardar PIN",
    newPasswordAtLeastCharacters:
      "Nueva contraseña (al menos {value} caracteres)",
    savePassword: "Guardar contraseña",
    picture: "Foto",
    itsShownBesideTheirNameWhen:
      "Se ve junto a su nombre al iniciar sesión, en los dispositivos compartidos y aquí. Puede cambiarla en Mi cuenta.",
    changeThePicture: "Cambiar la foto",
    chooseAPicture: "Elegir una foto",
    removeThePicture: "Quitar la foto",
    signInTune: "Melodía de inicio de sesión",
    itPlaysOnSDeviceEach:
      "Suena en el dispositivo de {name} cada vez que inicia sesión, y puede apagarla. Puede ser un archivo MP3, M4A o WAV de hasta 4 MB.",
    changeTheTune: "Cambiar la melodía",
    chooseATune: "Elegir una melodía",
    savingTheTune: "Guardando la melodía…",
    playIt: "Escucharla",
    removeTheTune: "Quitar la melodía",
    invitationFor: "Invitación para {name}",
    inviteByPhone: "Invitar por móvil",
    setPassword: "Poner contraseña",
    signInByNameOnly: "Entrar solo con el nombre",
    pictureAndTune: "Foto y melodía",
    aTuneIsSet: ", con melodía puesta",
    markAsLeft: "Marcar que se ha ido",
    makeOwner: "Hacer propietario",
    removeOwnerAccess: "Quitar acceso de propietario",
    removeOwnerAccessFromTheyWill:
      "¿Quitar el acceso de propietario a {name}? Podrá seguir registrando el trabajo diario del vivero, pero no verá las finanzas ni los ajustes ni podrá cambiar las listas.",
    makeAnOwnerTheyWillBe:
      "¿Dar a {name} acceso de propietario? Podrá gestionar ubicaciones, plantas, finanzas, facturas, personal y ajustes.",
    confirmRemoval: "Confirmar que se quita",
    confirmMakeOwner: "Confirmar propietario",
    peopleWhoHaveLeft: "Personas que se han ido",
    welcomeBack: "Volver a incluir",
    removePersonalDetails: "Eliminar datos personales",
    personalDetailsRemoved: "Datos personales eliminados.",
    personalDetailsRemovedTheirNameIs:
      "Datos personales eliminados. Se conserva el nombre porque hay registros de pasaportes fitosanitarios que lo citan.",
  },
  printing: {
    inASentence: {
      PlantLabel: "etiquetas de planta",
      ContainerLabel: "etiquetas de bandeja",
      BenchCard: "tarjetas de mesa",
      PlantPassport: "pasaportes fitosanitarios",
      PackagePassport: "pasaportes de paquete",
      PlaceLabel: "etiquetas de ubicación",
      Invoice: "facturas de venta",
    },
    zplZebraCitizenAndPrintersThat:
      "ZPL: Zebra, Citizen e impresoras compatibles",
    tsplTscAndPrintersThatCopy: "TSPL: TSC e impresoras compatibles",
    plantLabels: "Etiquetas de planta",
    plant: "Planta",
    trayLabels: "Etiquetas de bandeja",
    tray: "Bandeja",
    benchCards: "Tarjetas de mesa",
    benchCard: "Tarjeta de mesa",
    plantPassports: "Pasaportes fitosanitarios",
    passport: "Pasaporte",
    packagePassports: "Pasaportes de paquete",
    packagePassport: "Pasaporte de paquete",
    placeLabels: "Etiquetas de ubicación",
    place: "Ubicación",
    selfAdhesiveSticker: "Etiqueta adhesiva",
    stickInSoilTag: "Etiqueta para clavar en la tierra",
    loopLockTieTag: "Etiqueta de lazo",
    benchCardOrTag: "Tarjeta o etiqueta de mesa",
    gapOrNotchBetweenLabels: "Hueco o muesca entre etiquetas",
    blackMarkOnTheBacking: "Marca negra en el soporte",
    continuousRollNoGaps: "Rollo continuo (sin huecos)",
    thermalTransferResinRibbon: "Transferencia térmica (cinta de resina)",
    directThermalNoRibbonIndoor: "Térmica directa (sin cinta, interior)",
    zebraZt230203DpiEthernet: "Zebra ZT230 (203 dpi, Ethernet)",
    industrialMetalPrinterTakes76Mm:
      "Impresora industrial metálica. Admite mandriles de 76 mm, cintas de resina de 450 m y etiquetas rígidas para clavar.",
    zebraZt230: "Zebra ZT230",
    zebraZt230Zt410300DpiEthernet: "Zebra ZT230 / ZT410 (300 dpi, Ethernet)",
    highResolutionIndustrialZebraForFine:
      "Zebra industrial de alta resolución para texto fino, códigos QR densos y rollos grandes.",
    zebraZt300Dpi: "Zebra ZT (300 dpi)",
    zebraGx430tZd421t300Dpi: "Zebra GX430t / ZD421t (300 dpi)",
    compactDesktopZebraForPotStickers:
      "Zebra compacta de escritorio para pegatinas de maceta y pasaportes fitosanitarios.",
    pottingBenchZebra: "Zebra de la mesa de trasplante",
    tscTe310Ttp345300Dpi: "TSC TE310 / TTP-345 (300 dpi, TSPL)",
    aDesktopPrinterThatTakes300:
      "Impresora de escritorio que admite cintas de resina de 300 m y usa TSPL.",
    tscLabelPrinter: "Impresora de etiquetas TSC",
    citizenClS631300DpiZpl: "Citizen CL-S631 (300 dpi, ZPL)",
    aMetalPrinterThatTakes360:
      "Impresora metálica que admite cintas de 360 m y etiquetas gruesas para clavar. Habla el lenguaje de Zebra (ZPL).",
    citizenClS631: "Citizen CL-S631",
    usbPrinterViaRaspberryPiP910nd: "Impresora USB con Raspberry Pi (p910nd)",
    connectsAUsbLabelPrinterThrough:
      "Conecta una impresora de etiquetas USB mediante una Raspberry Pi en el puerto 9100, 9101 o 9102.",
    benchPrinterPi: "Impresora de mesa (Pi)",
    otherNetworkLabelPrinter: "Otra impresora de etiquetas en red",
    chooseTheLanguageResolutionAndPort:
      "Elige tú el lenguaje, la resolución y el puerto.",
    n200MicronPvcSoilTags76:
      "Etiquetas para clavar de PVC de 200 micras, mandril de 76 mm, punta de 25 mm libre",
    bluepoint9825MmStickIn: "Etiquetas para clavar Bluepoint de 98 × 25 mm",
    n110Mm300MFullResin: "110 mm × 300 m de resina pura (bobinado exterior)",
    leavesThePointed25MmSoil:
      "Deja en blanco la punta de 25 mm para que el nombre y el precio queden por encima del sustrato.",
    polyTacWetWaterproofPotTray:
      "Pegatinas impermeables Poly-Tac Wet para macetas y bandejas, mandril de 45 mm",
    bluepoint5134MmPotStickers: "Pegatinas de maceta Bluepoint de 51 × 34 mm",
    waterproofGlossSyntheticLabelsMadeTo:
      "Etiquetas sintéticas brillantes e impermeables, hechas para pegarse en macetas húmedas.",
    standardWaterproofPolypropylenePotTrayAnd:
      "Rollo estándar de polipropileno impermeable para macetas, bandejas y pasaportes",
    n5025MmPolypropyleneLabels: "Etiquetas de polipropileno de 50 × 25 mm",
    fullResinRibbonOutsideWound: "Cinta de resina pura (bobinado exterior)",
    wideWaterproofSyntheticStickersForBench:
      "Pegatinas sintéticas anchas e impermeables para tarjetas de mesa y paquetes",
    n100149MmBenchPackageLabels: "Etiquetas de mesa y paquete de 100 × 149 mm",
    slim19MmPvcStickIn:
      "Etiquetas finas para clavar de PVC de 19 mm, con la punta de 25 mm libre",
    n10019MmSlimStickIn: "Etiquetas finas para clavar de 100 × 19 mm",
    mm: "{widthMm} × {heightMm} mm",
    checkThatTheNameAndPrice:
      "Comprueba que el nombre y el precio salen nítidos y luego frota la tinta con el pulgar mojado.",
    scanTheSquareCodeWithA:
      "Escanea el código cuadrado con un móvil o un lector USB para comprobar que se lee.",
    checkThatThePricesAndCare:
      "Comprueba que los precios y los cuidados se leen a un paso de distancia.",
    checkThatEveryPartFromA:
      "Comprueba que todas las partes, de la A a la D, están claras y completas.",
    checkThatEveryPlantIsListed:
      "Comprueba que cada planta aparece con sus propios datos de pasaporte.",
    scanTheSquareCodeFromAs:
      "Escanea el código cuadrado desde la mayor distancia a la que se vaya a usar.",
    thisKindIsMadeForA:
      "Este tipo está pensado para un rollo más ancho, como 100 × 149 mm, así que aquí puede quedar demasiado pequeño para leerse.",
    aPlaceLabelIsEasierTo:
      "Una etiqueta de ubicación se escanea mejor en un rollo más ancho, como 100 × 149 mm.",
    itsSwitchedOnAndAnsweringIt:
      "Está encendida y responde. No puede informar a Hortiplanner sobre las etiquetas ni la cinta, así que compruébalas tú.",
    itHasRunOutOfLabels: "Se ha quedado sin etiquetas.",
    itHasRunOutOfRibbon: "Se ha quedado sin cinta.",
    itsPrintHeadIsOpen: "El cabezal está abierto.",
    itsPaused: "Está en pausa.",
    itsPrintHeadIsTooHot: "El cabezal está demasiado caliente.",
    itsPrintHeadIsTooCold: "El cabezal está demasiado frío.",
    itsMemoryIsFull: "La memoria está llena.",
    labelsAreWaitingToPrint: {
      one: "1 etiqueta está esperando para imprimirse.",
      other: "{count} etiquetas están esperando para imprimirse.",
    },
    itsReadyToPrintWithLabels:
      "Está lista para imprimir, con etiquetas y cinta puestas.",
    itsReadyToPrintWithLabels2:
      "Está lista para imprimir, con etiquetas puestas.",
    prints: "Imprime {here}.",
    noLabelsAreSentToThis: "Aún no se envían etiquetas a esta impresora.",
    printingHasntBeenMoved: "La impresión no se ha desplazado.",
    printingIsMovedMmRight: "La impresión está desplazada {x} mm a la derecha.",
    printingIsMovedMmLeft:
      "La impresión está desplazada {x} mm a la izquierda.",
    printingIsMovedMmDown: "La impresión está desplazada {y} mm hacia abajo.",
    printingIsMovedMmUp: "La impresión está desplazada {y} mm hacia arriba.",
    printingIsMovedMmRightAnd:
      "La impresión está desplazada {x} mm a la derecha y {y} mm hacia abajo.",
    printingIsMovedMmRightAnd2:
      "La impresión está desplazada {x} mm a la derecha y {y} mm hacia arriba.",
    printingIsMovedMmLeftAnd:
      "La impresión está desplazada {x} mm a la izquierda y {y} mm hacia abajo.",
    printingIsMovedMmLeftAnd2:
      "La impresión está desplazada {x} mm a la izquierda y {y} mm hacia arriba.",
    mmTipSafeZone: "Punta libre de {deadZone} mm",
    mmSafeMargin: "Margen libre de {deadZone} mm",
    otherRollLoaded:
      "{printer} tiene puesto {roll} ({rollWidth} × {rollHeight} mm), pero esta etiqueta mide {width} × {height} mm. Cambia el rollo en Ajustes > Impresoras > Ajustar y probar, o abre el PDF.",
    tipKeptClear:
      "{printer} tiene puesto {roll} ({edge} mm libres). Hortiplanner dejará esa punta en blanco automáticamente. Puedes elegir este rollo en Ajustes > Etiquetas para ver la punta en blanco en la vista previa.",
  },
  clearRecords: {
    typedWords: "borrar todo",
    clearEveryRecordThisCantBe:
      "¿Borrar todos los registros? No se puede deshacer, salvo restaurando una copia de seguridad.",
    theRecordsCouldntBeCleared: "No se han podido borrar los registros.",
    startAfresh: "Empezar de cero",
    thisClearsEveryPlantBatchTray:
      "Esto borra todas las plantas, lotes, bandejas, ubicaciones, tamaños de maceta, proveedores, compras, ingresos de caja, pasaportes fitosanitarios, clientes y facturas, incluidos los datos de ejemplo.",
    itKeepsEveryonesSignInStaff:
      "Se conservan los inicios de sesión, el personal, los dispositivos compartidos, los datos del vivero, el logotipo y los diseños de etiquetas. Los registros de pasaportes fitosanitarios suelen tener que guardarse tres años, así que haz esto solo antes de introducir registros reales.",
    typeToConfirm: "Escribe {words} para confirmar",
    clearAllRecords: "Borrar todos los registros",
  },
  labels: {
    plantName: "Nombre de la planta",
    latinName: "Nombre en latín",
    careNotesSunWaterHardiness:
      "Notas de cuidado (sol, agua, resistencia al frío)",
    price: "Precio",
    nurseryName: "Nombre del vivero",
    plantLabel: "Etiqueta de planta",
    sticksOnThePotOrPokes:
      "Se pega en la maceta o se clava en el sustrato para que los clientes lean el nombre y el precio.",
    bluepointPotSticker: "Pegatina de maceta Bluepoint",
    bluepointStickInTag: "Etiqueta para clavar Bluepoint",
    careSunWaterHardiness: "Cuidados (sol, agua, resistencia al frío)",
    logo: "Logotipo",
    benchCard: "Tarjeta de mesa",
    standsOnTheSalesBenchTo:
      "Se coloca en la mesa de venta y se lee a un paso de distancia: cómo cultivar la planta y el precio de cada maceta.",
    bluepointWideSticker: "Pegatina ancha Bluepoint",
    prices: "Precios",
    trayLabel: "Etiqueta de bandeja",
    goesOnATrayOrPot:
      "Se pone en una bandeja o grupo de macetas para que el personal la escanee al registrar el trabajo.",
    placeLabel: "Etiqueta de ubicación",
    goesOnABenchTunnelOr:
      "Se pone en una mesa, túnel o bancal para que el personal la escanee al mover bandejas.",
    plantPassport: "Pasaporte fitosanitario",
    theSingleBatchUkPlantPassport:
      "El UK Plant Passport de un solo lote que emite el vivero. Las partes A a E van en su propio recuadro.",
    theUkPlantPassportLayoutIs:
      "El diseño del UK Plant Passport lo fijan las normas de APHA, para que las partes A a E queden claras y separadas del texto comercial.",
    printsOnAConsignmentBoxOr:
      "Se imprime en la caja o el carro de un envío como UK Plant Passport de varias líneas.",
    thePackagePassportLayoutIsFixed:
      "El diseño del pasaporte de paquete lo fijan las normas de APHA. Si un paquete necesita varias páginas, Hortiplanner abre el PDF completo para que no falte nada.",
    small: "Pequeño",
    medium: "Mediano",
    large: "Grande",
    mm: "{width} × {height} mm",
    widthAndHeightMustEachBe:
      "El ancho y el alto deben medir entre {smallestSize} y {largestSize} mm cada uno.",
    theBlankEdgesMustLeaveAt:
      "Los bordes en blanco deben dejar al menos {smallestPrintable} × {smallestPrintable} mm para imprimir.",
    most4InchLabelPrintersPrint:
      "La mayoría de las impresoras de etiquetas de 4 pulgadas imprimen como mucho {widestPrint} mm de ancho, así que se cortarían los bordes de una etiqueta de {width} mm.",
    mmOnTheLeft: "{left} mm a la izquierda",
    mmOnTheRight: "{right} mm a la derecha",
    mmAtTheTop: "{top} mm arriba",
    mmAtTheBottom: "{bottom} mm abajo",
    leftBlank: "En blanco: {blank}.",
    noEdgesAreLeftBlank: "No se deja ningún borde en blanco.",
    mmIsTightForLinesLong:
      "{printableWidthMm} × {printableHeightMm} mm es justo para {enabledCount} líneas. Los nombres largos se reducen para caber, o puedes ocultar un campo o elegir texto Pequeño para una impresión más marcada.",
    mmLeavesPlentyOfRoomFor: {
      one: "{printableWidthMm} × {printableHeightMm} mm deja sitio de sobra para {count} línea.",
      other:
        "{printableWidthMm} × {printableHeightMm} mm deja sitio de sobra para {count} líneas.",
    },
    labelStylesCouldntBeLoadedJust:
      "No se han podido cargar los tipos de etiqueta. Vuelve a intentarlo en un momento.",
    theSampleLabelCouldntBeDrawn:
      "No se ha podido crear la etiqueta de muestra. Vuelve a intentarlo en un momento.",
    theSampleLabelCouldntBeDrawn2:
      "No se ha podido crear la etiqueta de muestra. Revisa la conexión y vuelve a intentarlo.",
    yourLayoutIsSavedNewLabels:
      "Se ha guardado el diseño de {about}. Las etiquetas nuevas ya lo usan.",
    pleaseCheckTheSizeItCan:
      "Revisa el tamaño. Cada lado puede medir de {smallestSize} a {largestSize} mm, y deben quedar al menos 15 × 15 mm para imprimir.",
    sampleSentTo: "Muestra de {about} enviada a {name}.",
    thatDidntPrint: "No se ha impreso.",
    couldNotReachTheServerTo:
      "No se ha podido contactar con el servidor para la prueba. Revisa la conexión y vuelve a intentarlo.",
    labels: "Etiquetas",
    chooseTheSizeOfEachKind:
      "Elige el tamaño de cada tipo de etiqueta y lo que lleva. Todas las etiquetas que imprimas después de guardar usarán el cambio.",
    goToPrinters: "Ir a Impresoras",
    loadingLabelSettings: "Cargando los ajustes de etiquetas…",
    labelRollsOrPrintersCouldntBe:
      "No se han podido cargar los rollos o las impresoras, así que puede que no se vean los que tienes guardados.",
    whichLabel: "Qué etiqueta",
    labelRoll: "Rollo de etiquetas",
    noRollChooseASizeInstead: "Sin rollo, elegir un tamaño",
    theSizeComesFromTheRoll:
      "El tamaño lo da el rollo, así que esta etiqueta mide {size}.",
    labelSize: "Tamaño de etiqueta",
    suggested: "{preset} ({note}, recomendado)",
    suggested2: "{preset} (recomendado)",
    anotherSize: "Otro tamaño…",
    widthMm: "Ancho (mm)",
    heightMm: "Alto (mm)",
    measureOneLabelNotTheBacking:
      "Mide una etiqueta, no el papel de soporte. El ancho va de lado a lado del rollo.",
    margins: "Márgenes",
    leaveThePointedEndOfA:
      "Deja en blanco la punta de las etiquetas para clavar, para que no se imprima nada en la parte que va en el sustrato. En milímetros.",
    left: "Izquierda",
    right: "Derecha",
    top: "Arriba",
    bottom: "Abajo",
    textSize: "Tamaño del texto",
    aLongNameShrinksAutomaticallySo:
      "Los nombres largos se reducen automáticamente para que nunca se corten.",
    additionalItems: "Más elementos",
    show: "Mostrar",
    addALogoUnderNurseryDetails:
      "Añade un logotipo en Datos del vivero para que salga en la etiqueta.",
    goToNurseryDetails: "Ir a Datos del vivero",
    fillInTheNurserysNameUnder:
      "Rellena el nombre del vivero en Datos del vivero para que salga en la etiqueta.",
    save: "Guardar {about}",
    thisIsntSavedYetSoLabels:
      "Aún no está guardado, así que las etiquetas se imprimen como antes hasta que guardes.",
    sending: "Enviando…",
    saveAndTestOn: "Guardar y probar en {name}",
    testOn: "Probar en {name}",
    openTestPdf: "Abrir PDF de prueba",
  },
  features: {
    sensorsAndClimate: "Sensores y clima",
    itsOnTurningItOffHides:
      "Activado. Al desactivarlo se ocultan Clima en Ubicaciones y Sensores en Ajustes.",
    itsOffTurningItOnBrings:
      "Desactivado. Al activarlo vuelven Clima en Ubicaciones y Sensores en Ajustes.",
    whileItsOffReadingsThatSensors:
      "Mientras está desactivado, se rechazan las lecturas que envían los sensores.",
    placesMap: "Mapa de ubicaciones",
    itsOnTurningItOffHides2:
      "Activado. Al desactivarlo se ocultan el paso del mapa al añadir una ubicación, el mapa de la página de cada ubicación y Mapa en Ajustes con sus imágenes de satélite.",
    itsOffTurningItOnBrings2:
      "Desactivado. Al activarlo vuelven el paso del mapa al añadir una ubicación, el mapa de la página de cada ubicación y Mapa en Ajustes con sus imágenes de satélite.",
    plantPassports: "Pasaportes fitosanitarios británicos",
    itsOnTurningItOffHides3:
      "Activado. Al desactivarlo se ocultan los pasaportes en las bandejas, su emisión, los pasaportes recibidos, Pasaportes fitosanitarios en la barra lateral, el control fitosanitario y los envíos en + Nuevo, las comprobaciones de Xylella, los números de pasaporte de los proveedores y el recordatorio de renovación de la autorización.",
    itsOffTurningItOnBrings3:
      "Desactivado. Al activarlo vuelven los pasaportes en las bandejas, su emisión, los pasaportes recibidos, Pasaportes fitosanitarios en la barra lateral, el control fitosanitario y los envíos en + Nuevo, las comprobaciones de Xylella, los números de pasaporte de los proveedores y el recordatorio de renovación de la autorización.",
    motherPlants: "Plantas madre",
    itsOnTurningItOffHides4:
      "Activado. Al desactivarlo se ocultan Plantas madre en Plantas y la elección de planta madre para los esquejes en Nuevo lote.",
    itsOffTurningItOnBrings4:
      "Desactivado. Al activarlo vuelven Plantas madre en Plantas y la elección de planta madre para los esquejes en Nuevo lote.",
    mothersAlreadyRecordedStillShowOn:
      "Las plantas madre ya registradas se siguen viendo en sus lotes.",
    jobs: "Tareas",
    itsOnTurningItOffHides5:
      "Activado. Al desactivarlo se ocultan las tareas pendientes en Registrar trabajo, la lista de todas las tareas y el aviso de tareas atrasadas.",
    itsOffTurningItOnBrings5:
      "Desactivado. Al activarlo vuelven las tareas pendientes en Registrar trabajo, la lista de todas las tareas y el aviso de tareas atrasadas.",
    tradeInvoices: "Facturas de venta",
    itsOnTurningItOffHides6:
      "Activado. Al desactivarlo se ocultan Facturas de venta en Ventas, el aviso de facturas vencidas y las plantas facturadas en Envíos.",
    itsOffTurningItOnBrings6:
      "Desactivado. Al activarlo vuelven Facturas de venta en Ventas, el aviso de facturas vencidas y las plantas facturadas en Envíos.",
    supplierInvoices: "Facturas de proveedor",
    itsOnTurningItOffHides7:
      "Activado. Al desactivarlo se ocultan Facturas de proveedor en Compras y lo que se debe a los proveedores.",
    itsOffTurningItOnBrings7:
      "Desactivado. Al activarlo vuelven Facturas de proveedor en Compras y lo que se debe a los proveedores.",
    batchPhotos: "Fotos de lotes",
    itsOnTurningItOffHides8:
      "Activado. Al desactivarlo se oculta la tira de fotos en las bandejas, en Editar lote y en el informe de rastreo.",
    itsOffTurningItOnBrings8:
      "Desactivado. Al activarlo vuelve la tira de fotos en las bandejas, en Editar lote y en el informe de rastreo.",
    askHortiplannerAi: "Preguntar a Hortiplanner (IA)",
    itsOnTurningItOffHides9:
      "Activado. Al desactivarlo se ocultan Preguntar a Hortiplanner en todas partes y Asistente de IA en Ajustes.",
    itsOffTurningItOnBrings9:
      "Desactivado. Al activarlo vuelven Preguntar a Hortiplanner en todas partes y Asistente de IA en Ajustes.",
    itAlsoNeedsAnOpenrouterKey:
      "También hace falta una clave de OpenRouter ahí antes de que nadie pueda preguntar.",
    costs: "Costes",
    itsOnTurningItOffHides10:
      "Activado. Al desactivarlo se ocultan Costes e ingresos en cada bandeja, la pregunta sobre lo que costaron la semilla o las plantas de un lote en la bandeja y en Nuevo lote, Costes por completar, lo que costaron y dieron las plantas en Cifras, el coste de enmacetado en Almacén de semillas, Tamaños de maceta y el aviso de lotes sin coste.",
    itsOffTurningItOnBrings10:
      "Desactivado. Al activarlo vuelven Costes e ingresos en cada bandeja, la pregunta sobre lo que costaron la semilla o las plantas de un lote en la bandeja y en Nuevo lote, Costes por completar, lo que costaron y dieron las plantas en Cifras, el coste de enmacetado en Almacén de semillas, Tamaños de maceta y el aviso de lotes sin coste.",
    whileItsOffACostAlready:
      "Mientras está desactivado, un coste que ya espera en un móvil se guarda igualmente al enviarse.",
    salesFromTrays: "Ventas desde bandejas",
    itsOnTurningItOffHides11:
      "Activado. Al desactivarlo se oculta Vendido en las bandejas.",
    itsOffTurningItOnBrings11:
      "Desactivado. Al activarlo vuelve Vendido en las bandejas.",
    salesAlreadyRecordedStillShowIn:
      "Las ventas ya registradas se siguen viendo en el historial de cada bandeja y en el informe de rastreo, y una venta que espera en un móvil se guarda igualmente al enviarse.",
    sharedDevices: "Dispositivos compartidos",
    itsOnTurningItOffHides12:
      "Activado. Al desactivarlo se ocultan Dispositivos compartidos en Ajustes y los PIN de dispositivo compartido en Mi cuenta y Personal.",
    itsOffTurningItOnBrings12:
      "Desactivado. Al activarlo vuelven Dispositivos compartidos en Ajustes y los PIN de dispositivo compartido en Mi cuenta y Personal.",
    whileItsOffADeviceAlready:
      "Mientras está desactivado, un dispositivo ya configurado como compartido muestra el inicio de sesión normal.",
    thatCouldntBeChangedPleaseTry:
      "No se ha podido cambiar. Vuelve a intentarlo.",
    features: "Funciones",
    turnOffWhatTheNurseryDoesnt:
      "Desactiva lo que el vivero no use para que nadie lo vea. Se oculta en todas partes y para todos hasta que se vuelva a activar. No se pierde nada de lo registrado.",
    theseRulesAreForNurseries:
      "Estas normas son para viveros de Inglaterra y Gales. Tus registros de tratamientos se guardan siempre. Mientras esto esté desactivado, están en Lista de tratamientos, dentro de Plantas.",
    passportsHeldByPlantHealthHold:
      "No se pueden desactivar los pasaportes mientras haya plantas en retención fitosanitaria. Abre el Registro fitosanitario para ver cuáles son. Cuando termine la retención, podrás desactivarlos.",
  },
  about: {
    bsd2Clause: "BSD de 2 cláusulas",
  },
  apiAccess: {
    yourApiTokensCouldNotBe: "No se han podido cargar tus tokens de API.",
    yourBrowserCouldNotCopyThat:
      "Tu navegador no ha podido copiarlo automáticamente. Selecciona el texto y cópialo.",
    pleaseGiveThisTokenAName:
      "Ponle un nombre a este token para recordar quién lo usa.",
    thatTokenCouldNotBeCreated:
      "No se ha podido crear el token. Elige un nombre más corto y vuelve a intentarlo.",
    thatTokenCouldNotBeCreated2:
      "No se ha podido crear el token. Vuelve a intentarlo.",
    revokeAnythingUsingThisTokenWill:
      "¿Revocar «{name}»? Todo lo que use este token perderá el acceso de inmediato.",
    thatTokenCouldNotBeRevoked:
      "No se ha podido revocar el token. Vuelve a intentarlo.",
    hasBeenRevokedAndCanNo: "«{name}» se ha revocado y ya no se puede usar.",
    apiAccess: "Acceso API",
    apiTokensLetAiAgentsAnd:
      "Los tokens de API permiten que agentes de IA y scripts se conecten a Hortiplanner por el punto de acceso MCP o la API REST con tu cuenta de propietario. Cada cambio que hacen queda en el historial de cambios del vivero, y nunca pueden acceder a credenciales, personal, ajustes del vivero, claves de IA, de sensores o de mapas, dispositivos compartidos ni otros tokens. Cualquier token puede leer clientes, facturas de venta, facturas de proveedor, cifras de dinero y exportaciones, así que dáselo solo a herramientas de confianza.",
    mcpEndpoint: "Punto de acceso MCP",
    authorizationBearer: "Authorization: Bearer",
    pointYourAiClientAtThis:
      "Configura tu cliente de IA con esta dirección Streamable HTTP y envía tu token en una cabecera {authorizationBearer}.",
    copiedMcpAddress: "Dirección MCP copiada",
    copyMcpAddress: "Copiar dirección MCP",
    yourNewTokenFor: "Tu nuevo token para {name}",
    copyThisTokenNowBecauseIt:
      "Copia este token ahora, porque no se volverá a mostrar cuando cierres este cuadro o salgas de la página. Guárdalo en un lugar seguro, como una contraseña.",
    copiedToken: "Token copiado",
    copyToken: "Copiar token",
    iHaveSavedIt: "Ya lo he guardado",
    loadingApiTokens: "Cargando los tokens de API…",
    createAToken: "Crear un token",
    name: "Nombre",
    aiAgent: "Agente de IA",
    accessLevel: "Nivel de acceso",
    readOnly: "Solo lectura",
    readAndWrite: "Lectura y escritura",
    aReadOnlyTokenCannotChange:
      "Un token de solo lectura no puede cambiar nada, pero puede leer todos los registros del vivero con tu cuenta de propietario por MCP y las rutas GET de la API REST, incluidos clientes, facturas de venta, facturas de proveedor, cifras de dinero y la exportación completa.",
    aReadAndWriteTokenCan:
      "Un token de lectura y escritura puede leer todos los registros del vivero (incluidos clientes, facturas de venta, facturas de proveedor, cifras de dinero y la exportación completa), completar proveedores, logotipos, plantas, sobres de semillas y vínculos de proveedor por MCP, y modificar registros con la API REST del propietario.",
    createApiToken: "Crear token de API",
    activeTokens: "Tokens activos",
    youHaveNoActiveApiTokens:
      "Aún no tienes tokens de API activos. Crea uno con el formulario cuando quieras conectar un agente de IA o un script.",
    thisTokenStartsWith: "Este token empieza por {text}.",
    youCreatedItAndItWas:
      "Lo creaste {createdAt} y se usó por última vez {lastUsedAt}.",
    youCreatedItAndItHas: "Lo creaste {createdAt} y aún no se ha usado.",
    revokeToken: "Revocar token",
    revokedTokens: "Tokens revocados",
    revoked: "Revocado",
    thisTokenStartedWith: "Este token empezaba por {text}.",
    itHadReadAndWriteAccess:
      "Tenía acceso de lectura y escritura, se creó {createdAt} y se revocó {revokedAt}.",
    itHadReadOnlyAccessWas:
      "Tenía acceso de solo lectura, se creó {createdAt} y se revocó {revokedAt}.",
  },
  confirmSignIn: {
    pleaseEnterYourPassword: "Escribe tu contraseña.",
    tooManyWrongTriesWait15:
      "Demasiados intentos fallidos. Espera 15 minutos antes de volver a intentarlo.",
    thatPasswordIsntRightPleaseTry:
      "Esa contraseña no es correcta. Vuelve a intentarlo.",
    youSignedInByTappingYour:
      "Has iniciado sesión tocando tu nombre o en un dispositivo compartido, así que esta sesión no puede confirmar una contraseña. Cierra la sesión y entra con tu contraseña o clave de acceso.",
    thisAccountDoesntHaveAPassword:
      "Esta cuenta no tiene contraseña. Cierra la sesión y vuelve a entrar con tu clave de acceso o el acceso externo.",
    thisSessionCantConfirmYourPassword:
      "Esta sesión no puede confirmar tu contraseña. Cierra la sesión y vuelve a entrar.",
    weCouldntConfirmYourPasswordJust:
      "No hemos podido confirmar tu contraseña. Vuelve a intentarlo.",
    youSignedInByTappingYour2:
      "Has iniciado sesión tocando tu nombre o en un dispositivo compartido, así que desde esta sesión no se pueden cambiar contraseñas, accesos del personal ni ajustes delicados. Cierra la sesión y entra con tu contraseña o clave de acceso.",
    itsMoreThanTenMinutesSince:
      "Han pasado más de diez minutos desde que iniciaste sesión, así que tenemos que comprobar que eres tú. Escribe tu contraseña para continuar.",
    yourPassword: "Tu contraseña",
    checking: "Comprobando…",
    confirmAndCarryOn: "Confirmar y continuar",
    itsMoreThanTenMinutesSince2:
      "Han pasado más de diez minutos desde que iniciaste sesión, así que tenemos que comprobar que eres tú. Cierra la sesión, vuelve a entrar e inténtalo otra vez.",
  },
  dataAndBackups: {
    backupDetailsCouldntBeLoadedJust:
      "No se han podido cargar los datos de las copias de seguridad. Vuelve a intentarlo en un momento.",
    theExampleDataCouldntBeLoaded:
      "No se han podido cargar los datos de ejemplo.",
    theExampleDataHasBeenLoaded:
      "Se han cargado los datos de ejemplo. Echa un vistazo, porque ahora hay algo en todas las pantallas.",
    dataAndBackups: "Datos y copias de seguridad",
    checkingBackupsAndData: "Comprobando copias de seguridad y datos…",
    backups: "Copias de seguridad",
    checking: "Comprobando…",
    hortiplannerHasntHeardFromItsBackups:
      "Hortiplanner aún no tiene noticias de sus copias de seguridad.",
    onANewServerThatsExpected:
      "En un servidor nuevo es normal hasta que se haga la primera copia de cada hora. Si sigue así, pregunta a quien lleve el servidor.",
    backupsAreRunning: "Las copias de seguridad funcionan.",
    backupsMayHaveStoppedRecordsArent:
      "Puede que las copias de seguridad se hayan parado. Los registros no están protegidos hasta que se arregle, así que avisa a quien lleve el servidor.",
    lastBackup: "Última copia de seguridad",
    none: "Ninguno",
    lastCopiedAway: "Última copia enviada fuera",
    theServerBacksHortiplannerUpAnd:
      "El servidor hace copias de Hortiplanner y las envía a otro ordenador. Si alguna de las dos cosas se retrasa más de un par de horas, la pantalla de inicio lo avisa.",
    takeEverythingOut: "Llevarse todo",
    thisDownloadsEveryRecordAtOnce:
      "Descarga todos los registros de una vez, con una hoja de cálculo para plantas, lotes, bandejas, todo el trabajo hecho, facturas de proveedor, facturas de venta, pasaportes, envíos y más. Las fotos se quedan en las copias de seguridad.",
    downloadEverything: "Descargar todo",
    exampleData: "Datos de ejemplo",
    thisAddsMadeUpPlantsBatches:
      "Añade plantas, lotes, ubicaciones, proveedores, compras y facturas inventados, para que veas todas las pantallas rellenas antes de meter los registros de verdad.",
    loadExampleData: "Cargar datos de ejemplo",
    hortiplannerAlreadyHasPlantsOrBatches:
      "En Hortiplanner ya hay plantas o lotes, así que no se pueden añadir datos de ejemplo. Usa «Empezar de cero», más abajo, para vaciarlo primero.",
    hortiplannerIsKeepingRealRecordsSo:
      "Hortiplanner guarda registros reales, así que los datos de ejemplo y «Empezar de cero» están desactivados. Los registros de pasaportes fitosanitarios se deben conservar tres años.",
  },
  emailSettings: {
    theEmailSettingsCouldntBeLoaded:
      "No se han podido cargar los ajustes de correo.",
    weekly: "Cada semana",
    theSmtpPortMustBeA:
      "El puerto SMTP debe ser un número entero entre 1 y 65535.",
    theseDigestEmailAddressesDoNot:
      "Estas direcciones para el resumen no parecen correctas: {invalid}.",
    thoseEmailSettingsCouldNotBe:
      "No se han podido guardar esos ajustes de correo.",
    theSavedSmtpPasswordHasBeen: "Se ha borrado la contraseña SMTP guardada.",
    yourEmailAndAlertSettingsHave:
      "Se han guardado tus ajustes de correo y avisos.",
    yourOutgoingMailSettingsHaveBeen:
      "Se han guardado tus ajustes de correo saliente.",
    saveYourEmailSettingsFirstThen:
      "Guarda primero los ajustes de correo y luego envía una prueba.",
    enterAnEmailAddressToSend:
      "Escribe la dirección de correo a la que enviar el mensaje de prueba.",
    couldNotSendTheTestEmail: "No se ha podido enviar el correo de prueba.",
    testEmailSentTo: "Correo de prueba enviado a {recipients} ({sentAt}).",
    couldNotSendTheAlertDigest: "No se ha podido enviar el resumen de avisos.",
    alertDigestSentTo: "Resumen de avisos enviado a {recipients} ({sentAt}).",
    emailAlerts: "Correo y alertas",
    connectAnOutgoingMailServerSo:
      "Conecta un servidor de correo saliente para que Hortiplanner te envíe cada día o cada semana una lista de lo que hay que hacer, y pueda mandar tu lista de control fitosanitario a otras personas.",
    loadingEmailSettings: "Cargando los ajustes de correo…",
    emailDisabledTrue: "Email:Disabled=true",
    sendingEmailIsTurnedOffOn:
      "El envío de correo está desactivado en este servidor por la configuración del entorno ({emailDisabledTrue}). No saldrá ningún mensaje hasta que se vuelva a activar.",
    outgoingMailIsCurrentlyUsingThe:
      "El correo saliente usa ahora los ajustes del entorno del servidor. Si guardas los ajustes de abajo, se usarán los datos SMTP propios de tu vivero.",
    outgoingMailSmtp: "Correo saliente (SMTP)",
    smtpMailServer: "Servidor de correo SMTP",
    smtpHost: "Servidor SMTP",
    smtpExampleCom: "smtp.example.com",
    port: "Puerto",
    security: "Seguridad",
    smtpSecurity: "Seguridad SMTP",
    starttlsPort587: "StartTLS (puerto 587)",
    sslOnConnectPort465: "SSL al conectar (puerto 465)",
    unencryptedLocalRelayOnly: "Sin cifrar (solo relay local)",
    usernameOptional: "Usuario (opcional)",
    nurseryExampleCom: "nursery@example.com",
    password: "Contraseña",
    enterThePasswordAgainOrClear:
      "Vuelve a escribir la contraseña o borra la guardada.",
    leaveBlankToKeepIt: "Déjalo en blanco para conservarla.",
    enterSmtpPassword: "Escribe la contraseña SMTP",
    passwordSaved: "Contraseña guardada.",
    noPasswordSavedYet: "Aún no hay contraseña guardada.",
    clearSavedPassword: "Borrar la contraseña guardada",
    fromAddress: "Dirección del remitente",
    fromNameOptional: "Nombre del remitente (opcional)",
    yourNurseryName: "El nombre de tu vivero",
    saving: "Guardando…",
    saveEmailSettings: "Guardar ajustes de correo",
    sendATestEmail: "Enviar un correo de prueba",
    sendAQuickTestMessageTo:
      "Envía un mensaje rápido para comprobar que los ajustes del servidor de correo funcionan.",
    testRecipient: "Destinatario de la prueba",
    ownerExampleCom: "owner@example.com",
    sendingTest: "Enviando la prueba…",
    sendTestEmail: "Enviar correo de prueba",
    sendingEmailIsTurnedOffOn2:
      "El envío de correo está desactivado en este servidor.",
    scheduledAlertInspectionDigests:
      "Resúmenes programados de avisos y controles",
    scheduledAlertDigests: "Resúmenes de avisos programados",
    emailAutomaticAlertsAndInspectionSummaries:
      "Enviar por correo los avisos automáticos y los resúmenes de controles",
    howOften: "Cada cuánto",
    digestFrequency: "Frecuencia del resumen",
    daily: "Cada día",
    digestRecipients: "Destinatarios del resumen",
    ownerExampleComColleagueExampleCom:
      "owner@example.com, colleague@example.com",
    add: "Añadir {name}",
    lastDigestSent: "Último resumen enviado: {lastDigestSentAt}.",
    yourScheduledDigestSettingsHaveBeen:
      "Se han guardado los ajustes del resumen programado.",
    saveDigestSettings: "Guardar ajustes del resumen",
    sendingDigest: "Enviando el resumen…",
    sendDigestNow: "Enviar el resumen ahora",
    recentEmailsSent: "Últimos correos enviados",
    noEmailsHaveBeenSentFrom:
      "Todavía no se ha enviado ningún correo desde Hortiplanner.",
    sent: "Enviado",
    failed: "Ha fallado",
    to: "Para {recipients}",
    connectAMailServerForAlerts:
      "Conecta un servidor de correo saliente para que Hortiplanner te envíe cada día o cada semana una lista de lo que hay que hacer.",
  },
  externalSignIn: {
    enterAnHttpsAddressAClient:
      "Escribe una dirección https, un ID de cliente y un secreto de cliente.",
    hortiplannerCouldntReachThatProviderCheck:
      "Hortiplanner no ha podido conectar con ese proveedor. Comprueba la dirección.",
    thatAddressAnsweredButAsA:
      "Esa dirección ha respondido, pero como otro proveedor. Usa la dirección exacta del emisor.",
    giveAnOwnerAPasswordOr:
      "Primero ponle una contraseña o clave de acceso a un propietario. Si no, nadie con permisos de propietario podría volver a entrar.",
    staffLoginSettingsCouldntBeLoaded:
      "No se han podido cargar los ajustes del acceso del personal. Vuelve a intentarlo en un momento.",
    savedThisAppliesStraightAway: "Guardado. Se aplica desde ahora mismo.",
    thatDidntSavePleaseTryAgain: "No se ha guardado. Vuelve a intentarlo.",
    everyoneWillNeedToConnectTheir:
      "Todos tendrán que volver a conectar su acceso del personal, y quien solo entre de esa forma podría quedarse sin acceso. ¿Continuar?",
    staffLogin: "Acceso del personal",
    thisLetsStaffSignInWith:
      "Permite que el personal entre con un mismo acceso de un proveedor de OpenID Connect, como Authentik. Las claves de acceso, las contraseñas y los PIN de dispositivos compartidos de Hortiplanner siguen funcionando igual.",
    loadingStaffLoginSettings: "Cargando los ajustes del acceso del personal…",
    offerThisOnTheSignIn: "Ofrecerlo en la página de inicio de sesión",
    providerAddress: "Dirección del proveedor",
    httpsAuthExampleComApplicationO:
      "https://auth.example.com/application/o/hortiplanner/",
    clientId: "ID de cliente",
    clientSecret: "Secreto de cliente",
    enterTheClientSecret: "Escribe el secreto de cliente",
    nameOnTheButton: "Nombre en el botón",
    groupThatGetsOwnerRightsOptional:
      "Grupo con permisos de propietario (opcional)",
    redirectAddress: "Dirección de redirección",
    addThisToTheApplicationAt: "Añádela a la aplicación en tu proveedor.",
    theseComeFromTheServersSettings:
      "Estos datos vienen de los ajustes del servidor hasta que guardes aquí.",
  },
  labelCanvasEditor: {
    lavenderHidcote: "Lavanda 'Hidcote'",
    lavandulaAngustifolia: "Lavandula angustifolia",
    fullSunLowWaterHardyH5: "Pleno sol · Poca agua · Rústica (H5)",
    min100MmRem: "min(100%, {width}mm, {value}rem)",
    preview: "Vista previa",
    dragLinesOnThisOrUse:
      "Arrastra las líneas en la etiqueta ({stockFormLabel}) o usa la lista de abajo para mostrarlas, ocultarlas y reordenarlas.",
    thisLayoutIsFixedByApha:
      "Este diseño lo fijan las normas de la APHA, para que las partes A a E queden claras y separadas.",
    thisIsHowTheLabelWill: "Así quedará la etiqueta en el rollo.",
    previewMode: "Modo de vista previa",
    arrangeTheFields: "Colocar los campos",
    exactPrintPreview: "Vista exacta de impresión",
    chooseASizeAndBlankEdges:
      "Elige un tamaño y unos bordes en blanco que dejen al menos 15 × 15 mm para ver esta etiqueta.",
    n0Mm: "0 mm",
    safeMm: "Libre ({top} mm)",
    soilTip: "Punta",
    safe: "Libre",
    header: "Encabezado",
    logo: "[Logotipo]",
    previewLinesInside: "Líneas de la vista previa: {labelTitle}",
    prices: "Precios",
    n9Cm350: "9 cm £3.50",
    flipTipSideLeftToRight: "Cambiar la punta de lado (de izquierda a derecha)",
    flipTipSideRightToLeft: "Cambiar la punta de lado (de derecha a izquierda)",
    itemsOnThisLabelTopTo: "Datos de esta etiqueta, de arriba abajo",
    hidden: "Oculto",
    hide: "Ocultar {fieldLabel}",
    show: "Mostrar {fieldLabel}",
    moveUp: "Subir {fieldLabel}",
    moveDown: "Bajar {fieldLabel}",
    aSampleAsItWillPrint: "Muestra tal como se imprimirá: {labelTitle}",
    tipSafeMm: "Punta libre ({right} mm)",
    sampleShownLargerThanActualSize:
      "Muestra: {labelTitle}, {size} (se ve más grande que en la realidad).",
    shadedEdgeStaysBlankForThe:
      "El borde sombreado queda en blanco para la punta que se clava.",
    drawingASample: "Dibujando una muestra…",
  },
  labelRolls: {
    labelRollsCouldntBeLoadedJust:
      "No se han podido cargar los rollos de etiquetas. Vuelve a intentarlo en un momento.",
    theChangesToAreSaved: "Se han guardado los cambios en {name}.",
    isAddedChooseItOnThe:
      "Se ha añadido {name}. Elígelo en la página «Ajustar y probar» de la impresora cuando lo pongas.",
    youAlreadyHaveARollWith: "Ya tienes un rollo con ese nombre. Elige otro.",
    pleaseCheckTheSizesWidthAnd:
      "Comprueba las medidas. El ancho y el alto pueden ser de 15 a 300 mm, y los bordes en blanco deben dejar al menos 15 × 15 mm para imprimir.",
    removeWillThenHaveNoRoll:
      "¿Quitar {name}? Aquí ya no quedará ningún rollo elegido: {holders}.",
    remove: "¿Quitar {name}?",
    isRemoved: "Se ha quitado {name}.",
    couldntBeRemovedPleaseTryAgain:
      "No se ha podido quitar {name}. Vuelve a intentarlo.",
    darkness: "Intensidad {darkness}",
    speedInchesASecond: "Velocidad: {speedIps} pulgadas por segundo",
    mmCore: "Mandril de {coreMm} mm",
    change: "Cambiar {name}",
    addARoll: "Añadir un rollo",
    startFromARollWeAlready: "Empezar con un rollo que ya conocemos",
    choosingOneFillsInTheForm:
      "Al elegir uno se rellena el formulario de abajo. Puedes cambiar lo que quieras antes de añadirlo.",
    rollName: "Nombre del rollo",
    labelShape: "Forma de la etiqueta",
    widthAcrossTheRollMm: "Ancho a través del rollo (mm)",
    heightAlongTheRollMm: "Alto a lo largo del rollo (mm)",
    edgesToLeaveBlankMm: "Bordes que se dejan en blanco (mm)",
    aStickInTagNeedsIts:
      "En una etiqueta para clavar, la punta debe quedar en blanco para que el nombre y el precio asomen por encima del sustrato. Son 25 mm en una etiqueta Bluepoint de 98 × 25 mm.",
    left: "Izquierda",
    right: "Derecha",
    top: "Arriba",
    bottom: "Abajo",
    howThePrinterFindsEachLabel: "Cómo encuentra la impresora cada etiqueta",
    gap: "Separación",
    gapOrMarkSizeMm: "Tamaño de la separación o marca (mm)",
    printMethod: "Método de impresión",
    moreAboutThisRollOptional: "Más sobre este rollo (opcional)",
    darknessSpeedAndCoreSizeAre:
      "La intensidad, la velocidad y el mandril son opcionales, así que puedes dejarlos en blanco. Usa la página «Ajustar y probar» de una impresora para encontrar la intensidad adecuada.",
    ribbonToUseOptional: "Cinta que usar (opcional)",
    resin110Mm300M: "Resina, 110 mm × 300 m",
    darkness0To30Optional: "Intensidad, de 0 a 30 (opcional)",
    speedInInchesASecond1:
      "Velocidad en pulgadas por segundo, de 1 a 12 (opcional)",
    n3Or4: "3 o 4",
    coreSizeInMmOptional: "Tamaño del mandril en mm (opcional)",
    n76Or45: "76 o 45",
    notesOptional: "Notas (opcional)",
    saveTheRoll: "Guardar el rollo",
    addTheRoll: "Añadir el rollo",
    labelRolls: "Rollos de etiquetas",
    labelRolls2: "los rollos de etiquetas",
    keepTheRollsYouBuyHere:
      "Anota aquí los rollos que compras, para que las etiquetas se dibujen a su medida. Cuando pongas uno, elígelo en la página «Ajustar y probar» de esa impresora.",
    goToPrinters: "Ir a Impresoras",
    loadingLabelRolls: "Cargando los rollos de etiquetas…",
    yourLabelRolls: "Tus rollos de etiquetas",
    loadedIn: "Puesto en {holders}",
    remove2: "Quitar {name}",
    youHaventAddedAnyRollsYet:
      "Aún no has añadido ningún rollo. Elige «Añadir un rollo» para empezar con uno que ya conocemos o para escribir tus propias medidas.",
  },
  mapSettings: {
    mapSettingsCouldntBeLoadedJust:
      "No se han podido cargar los ajustes del mapa. Vuelve a intentarlo en un momento.",
    replaceThePicturePlacesDrawnOn:
      "¿Cambiar la imagen? Las ubicaciones dibujadas en ella conservan su contorno. Si la nueva muestra el vivero de otra forma, vuelve a dibujarlas.",
    thatPictureCouldntBeUsedUse:
      "No se ha podido usar esa imagen. Usa una foto o un plano en JPEG, PNG o WebP.",
    thePictureHasBeenSavedAnd:
      "Se ha guardado la imagen y ahora las ubicaciones se dibujan en ella.",
    thatChangeCouldntBeSavedJust:
      "No se ha podido guardar ese cambio. Vuelve a intentarlo.",
    placesAreDrawnOnYourPicture: "Las ubicaciones se dibujan en tu imagen.",
    placesAreDrawnOnTheMap: "Las ubicaciones se dibujan en el mapa.",
    removeThePicturePlacesDrawnOn:
      "¿Quitar la imagen? Las ubicaciones dibujadas en ella siguen guardadas y volverán a verse si se añade una imagen.",
    thePictureCouldntBeRemovedJust:
      "No se ha podido quitar la imagen. Vuelve a intentarlo.",
    thePictureHasBeenRemovedSo:
      "Se ha quitado la imagen, así que las ubicaciones se dibujan en el mapa.",
    theSatelliteKeyHasBeenSaved:
      "Se ha guardado la clave de satélite y el mapa de ubicaciones ya la usa.",
    theSatelliteKeyHasBeenRemoved:
      "Se ha quitado la clave de satélite, así que el mapa de ubicaciones muestra un callejero.",
    thatDoesntLookLikeAnEsri: "Eso no parece una clave de Esri.",
    map: "Mapa",
    thisSetsThePictureBehindThe:
      "Aquí eliges la imagen de fondo del mapa de Ubicaciones, donde se dibujan las ubicaciones del vivero.",
    loadingMapSettings: "Cargando los ajustes del mapa…",
    placesAreDrawnOnYourOwn: "Las ubicaciones se dibujan en tu propia imagen.",
    theMapIsShowingSatellitePictures:
      "El mapa muestra imágenes de satélite de Esri.",
    theMapIsShowingAStreet:
      "El mapa muestra un callejero de OpenStreetMap. Añade una clave de satélite o tu propia imagen para dibujar el contorno de los invernaderos.",
    satellitePictures: "Imágenes de satélite",
    theMapUnderPlacesShowsSatellite:
      "El mapa de Ubicaciones muestra imágenes de satélite de Esri con una clave gratuita. Sin ella muestra un callejero.",
    gettingAKey: "Cómo obtener una clave",
    signUpForAFreeArcgis:
      "Crea una cuenta gratuita de ArcGIS Location Platform.",
    goToArcgis: "Ir a ArcGIS",
    createAnApiKeyAndTick:
      "Crea una clave de API y marca los permisos de mapas base, y el de geocodificación para buscar sitios por dirección.",
    limitItToThisAddressSo:
      "Limítala a esta dirección, {origin}, para que no se pueda usar en otro sitio.",
    pasteItHereTheFreeAllowance:
      "Pégala aquí. El uso gratuito es mucho más de lo que gasta un vivero.",
    esriApiKey: "Clave de API de Esri",
    saveKey: "Guardar clave",
    removeKey: "Quitar clave",
    pasteAnEsriApiKeyAbove: "Pega primero una clave de API de Esri arriba.",
    yourOwnPicture: "Tu propia imagen",
    noKeyUploadAnAerialPhoto:
      "¿No tienes clave? Sube una foto aérea, una toma de dron o un plano del vivero y dibuja las ubicaciones encima. Las ubicaciones dibujadas en la imagen y en el mapa se guardan por separado, porque no coinciden.",
    theNurseryFromAboveAsPlaces:
      "El vivero visto desde arriba, tal como se dibujan las ubicaciones",
    drawPlacesOn: "Dibujar las ubicaciones en",
    satelliteMap: "Mapa de satélite",
    streetMap: "Callejero",
    thisPicture: "Esta imagen",
    replaceThePicture: "Cambiar la imagen",
    uploadAPicture: "Subir una imagen",
    removeThePicture: "Quitar la foto",
  },
  nurseryDetails: {
    theNurserysDetailsCouldntBeLoaded:
      "No se han podido cargar los datos del vivero.",
    theNurserysDetailsHaveBeenSaved: "Se han guardado los datos del vivero.",
    aPlantHealthRegistrationNumberIs:
      "Ya hay un número de registro fitosanitario guardado, así que no se ha borrado. Vuelve a cargar la página para verlo.",
    thoseDetailsCouldntBeSaved: "No se han podido guardar esos datos.",
    theLogoMustBeAPng:
      "El logotipo debe ser una imagen PNG o JPEG de menos de 2 MB.",
    theNurserysLogoHasBeenUpdated: "Se ha actualizado el logotipo del vivero.",
    theLogoCouldntBeRemovedPlease:
      "No se ha podido quitar el logotipo. Vuelve a intentarlo.",
    theNurserysLogoHasBeenRemoved: "Se ha quitado el logotipo del vivero.",
    nurseryDetails: "Datos del vivero",
    theseAreShownOnInvoicesLabels:
      "Aparecen en facturas, etiquetas y pasaportes fitosanitarios.",
    loadingTheNurserysDetails: "Cargando los datos del vivero…",
    theNursery: "El vivero",
    name: "Nombre",
    soleTradersShouldIncludeTheirOwn:
      "Los autónomos deben poner su propio nombre además del nombre comercial. Las empresas deben usar su razón social registrada.",
    address: "Dirección",
    phone: "Teléfono",
    email: "Correo",
    website: "Sitio web",
    plantHealthRegistrationNumber: "Número de registro fitosanitario",
    vatNumber: "número de IVA",
    registeredForVatSoInvoicesCharge:
      "Con registro de IVA, así que las facturas lo cobran",
    daysCustomersHaveToPay: "Días que tienen los clientes para pagar",
    howCustomersShouldPayYouOptional:
      "Cómo deben pagarte los clientes (opcional)",
    accountNameSortCodeAndAccount:
      "Titular, código bancario y número de cuenta, o cómo prefieres cobrar",
    printedOnEveryInvoiceYouIssue:
      "Se imprime en todas las facturas que emitas a partir de ahora.",
    countSpendingOnItemsThatArent:
      "Contar los gastos en cosas que no son para el vivero",
    doYouSellPlantsToBusinesses:
      "¿Vendes plantas a empresas, o por internet, por teléfono o por correo?",
    yesToBusinessesByPostCourier:
      "Sí, o llevamos plantas a otro terreno nuestro a más de 10 millas (16 km)",
    noOnlyInPersonToHome: "No, solo en persona a jardineros aficionados",
    areYouAuthorisedByAphaTo:
      "¿Tienes autorización de la APHA para emitir pasaportes fitosanitarios británicos?",
    inEnglandAndWalesThisIs:
      "En Inglaterra y Gales son dos pasos distintos con la APHA: primero registrarse como operador profesional y después solicitar la autorización para emitir pasaportes fitosanitarios. Registrarse por internet en eDomero es gratis (el formulario en papel AppAUTH cuesta £20.66). La inspección anual cuesta £61.58 por cada 15 minutos (mínimo £123.16).",
    yesAphaHasAuthorisedUsTo:
      "Sí, la APHA nos ha autorizado a emitir pasaportes fitosanitarios británicos",
    notYet: "Todavía no",
    imNotSure: "No lo sé seguro",
    hortiplannerWontIssueUkPlantPassports:
      "Hortiplanner no emitirá pasaportes fitosanitarios británicos hasta que confirmes arriba la autorización de la APHA.",
    registerAsAnOperatorGovUk: "Registrarse como operador (GOV.UK, en inglés)",
    issuingPassportsGuideGovUk:
      "Guía para emitir pasaportes (GOV.UK, en inglés)",
    plantHealthAuthorisationRenewsOn:
      "La autorización fitosanitaria se renueva el",
    noRenewalDate: "Sin fecha de renovación",
    hortiplannerRemindsYouSixWeeksBefore:
      "Hortiplanner te avisa seis semanas antes para que se pueda pedir la inspección.",
    removeThePlantHealthRegistrationNumber:
      "¿Quitar el número de registro fitosanitario ({savedRegistrationNumber})? Sin él no se pueden emitir pasaportes fitosanitarios.",
    removeItAndSave: "Quitarlo y guardar",
    keep: "Conservar {savedRegistrationNumber}",
    saveDetails: "Guardar datos",
    logo: "Logotipo",
    theNurserysLogo: "El logotipo del vivero",
    aOneColourLogoPrintsBest:
      "Un logotipo de un solo color es el que mejor se imprime en una impresora térmica.",
    changeTheLogo: "Cambiar el logotipo",
    addALogo: "Añadir un logotipo",
    removeTheLogo: "Quitar el logotipo",
    shownOnInvoicesAndLabels: "Se muestran en las facturas y las etiquetas.",
    anOrderTakenOnlineCounts:
      "Un pedido hecho por internet, por teléfono o por correo cuenta, aunque lo entregues tú.",
  },
  printerAdjust: {
    thisPrintersSettingsCouldntBeLoaded:
      "No se han podido cargar los ajustes de esta impresora. Vuelve a intentarlo en un momento.",
    thePrinterCouldntDoThatPlease:
      "La impresora no ha podido hacerlo. Revísala y vuelve a intentarlo.",
    isLoadedAndThePrinterNow:
      "Se ha elegido {name} y la impresora ya usa sus ajustes. Cuando el rollo esté puesto, calibra los sensores.",
    noRollIsChosenNowSo:
      "Ahora no hay ningún rollo elegido, así que las pruebas usan los tamaños guardados en Etiquetas.",
    theRollCouldntBeChangedPlease:
      "No se ha podido cambiar el rollo. Vuelve a intentarlo.",
    thePrinterIsFeedingAFew:
      "La impresora está pasando unas etiquetas para ver dónde empieza cada una. Cuando pare, imprime la regla de alineación.",
    theSensorsCouldntBeCalibratedPlease:
      "No se han podido calibrar los sensores. Revisa la impresora y vuelve a intentarlo.",
    thatDidntPrintPleaseCheckThe:
      "No se ha impreso. Revisa la impresora y vuelve a intentarlo.",
    printTheRulerAgainToCheck:
      "{x} Vuelve a imprimir la regla para comprobarlo.",
    thePrintPositionCouldntBeSaved:
      "No se ha podido guardar la posición de impresión. Vuelve a intentarlo.",
    thePositionIsSavedPrintThe:
      "La posición está guardada. {x} Vuelve a imprimir la regla para comprobarlo.",
    pleaseCheckThoseNumbersPrintingCan:
      "Comprueba esos números. La impresión se puede mover hasta 25 mm a la izquierda o a la derecha, y hasta {mostDown} mm hacia arriba o hacia abajo.",
    theSpeedIsSaved: "La velocidad está guardada",
    thePrintersOwn: "la propia de la impresora",
    theDarknessIsNow: "La intensidad es ahora {level}",
    andItsKeptFor: "{what}, y se recordará para {name}.",
    pleaseCheckThoseNumbersDarknessCan:
      "Comprueba esos números. La intensidad puede ser de 0 a {darkest}, y la velocidad de 1 a 12 pulgadas por segundo.",
    thePrinterSettingsAreSavedCalibrate:
      "Se han guardado los ajustes de la impresora. Vuelve a calibrar los sensores si has cambiado cómo encuentra cada etiqueta.",
    pleaseCheckTheGapItCan: "Comprueba la separación. Puede ser de 0 a 25 mm.",
    removeItsLabelsWillOpenAs:
      "¿Quitar {name}? Sus etiquetas se abrirán como PDF hasta que otra impresora se encargue de ellas.",
    thePrinterCouldntBeRemovedPlease:
      "No se ha podido quitar la impresora. Vuelve a intentarlo.",
    adjustAndTest: "Ajustar y probar {name}",
    adjustAndTest2: "Ajustar y probar",
    adjustingAndTestingAPrinter: "cómo ajustar y probar una impresora",
    loadingPrinterSettings: "Cargando los ajustes de la impresora…",
    workThroughTheseInOrderWhen:
      "Sigue estos pasos en orden cuando la impresora sea nueva o hayas cambiado el rollo. Después, usa solo la parte que necesites.",
    isItReady: "¿Está lista?",
    hortiplannerAsksThePrinterHowIt:
      "Hortiplanner le pregunta a la impresora cómo está, sin gastar ninguna etiqueta.",
    checking: "Comprobando…",
    checkThePrinter: "Comprobar la impresora",
    resumePrinting: "Reanudar la impresión",
    itsAPrintingDotsAnInch:
      "Es una {model} que imprime {dotsPerInch} puntos por pulgada, con firmware {firmware}.",
    itsAPrintingDotsAnInch2:
      "Es una {model} que imprime {dotsPerInch} puntos por pulgada.",
    itsAWithFirmware: "Es una {model}, con firmware {firmware}.",
    itsA: "Es una {model}.",
    itAnsweredFromInMs:
      "Ha respondido desde {resolvedAddress} en {latencyMs} ms.",
    roll: "Rollo",
    rollLoadedInThisPrinter: "Rollo puesto en esta impresora",
    noRollChosen: "Ningún rollo elegido",
    addTheRollsYouBuyFirst:
      "Añade primero los rollos que compras, para que las pruebas se dibujen a su medida.",
    goToLabelRolls: "Ir a los rollos de etiquetas",
    useThisRibbon: "{loadedStock}. Usa esta cinta: {ribbonNote}.",
    calibrateAfterFittingARollSo:
      "Calibra después de poner un rollo, para que la impresora encuentre dónde empieza cada etiqueta. Pasa de 2 a 4 etiquetas.",
    sending: "Enviando…",
    calibrateSensors: "Calibrar sensores",
    lineItUp: "Alinear",
    printTheRulerThenCheckThat:
      "Imprime la regla y comprueba que las cuatro líneas exteriores estén en la etiqueta y que el recuadro sombreado quede sobre la punta.",
    printTheRulerThenCheckThat2:
      "Imprime la regla y comprueba que las cuatro líneas exteriores estén en la etiqueta.",
    ifNotMoveThePrintingAnd:
      "Si no es así, mueve la impresión y vuelve a imprimirla.",
    theAlignmentRulerIsOnIts:
      "La regla de alineación va camino de la impresora.",
    printAlignmentRuler: "Imprimir regla de alineación",
    moveThePrinting: "Mover la impresión",
    left05Mm: "Izquierda 0.5 mm",
    right05Mm: "Derecha 0.5 mm",
    up05Mm: "Arriba 0.5 mm",
    down05Mm: "Abajo 0.5 mm",
    undoAllMoves: "Deshacer todos los cambios",
    orTypeTheExactPosition: "O escribe la posición exacta",
    rightMm: "Derecha (mm)",
    downMm: "Abajo (mm)",
    turnTheLabel: "Girar la etiqueta",
    notTurned: "Sin girar",
    n90Clockwise: "90° a la derecha",
    upsideDown: "Del revés",
    n270Clockwise: "270° a la derecha",
    useAMinusNumberToMove:
      "Usa un número negativo para moverla a la izquierda o hacia arriba.",
    saveThePosition: "Guardar la posición",
    darknessAndSpeed: "Intensidad y velocidad",
    thisPrinterIsUsingItsOwn: "Esta impresora usa su propia intensidad.",
    theDarknessIsOnAScale:
      "La intensidad es {darkness}, en una escala de 0 a {darkest}.",
    saveDarknessAndSpeedForThis:
      "Guardar la intensidad y la velocidad para este rollo",
    eachTimeYouLoadTheDarkness:
      "Cada vez que elijas {name}, volverán la intensidad y la velocidad que guardes aquí.",
    thisChangesThePrinterForNow:
      "Esto cambia la impresora por ahora. Al volver a elegir {name} se recuperan la intensidad y la velocidad del rollo.",
    changeTheDarkness: "Cambiar la intensidad",
    lighter: "Más claro",
    darker: "Más oscuro",
    notSureWhichIsBestA:
      "¿No sabes cuál es la mejor? La prueba de intensidad imprime 5 etiquetas, cada una algo más oscura que la anterior y con su número.",
    fiveLabelsAreOnTheirWay:
      "Van cinco etiquetas de camino. Frota cada una con el pulgar mojado y guarda el número que se vea más nítido sin correrse.",
    printDarknessSweep: "Imprimir prueba de intensidad",
    saveTheBestDarkness: "Guardar la mejor intensidad",
    save: "Guardar {level}",
    speedInInchesASecond1: "Velocidad en pulgadas por segundo, de 1 a 12",
    thePrintersOwn2: "La propia de la impresora",
    saveTheSpeed: "Guardar la velocidad",
    printASample: "Imprimir una muestra",
    samplesAreDrawnToFitThe:
      "Las muestras se dibujan a medida de {name}. Ya está elegido el tipo que mejor encaja.",
    samplesAreTheSizeSavedUnder:
      "Las muestras tienen el tamaño guardado en Etiquetas, porque no hay ningún rollo elegido.",
    kindOfLabel: "Tipo de etiqueta",
    theSampleIsOnItsWay: "La muestra va camino de la impresora.",
    printSample: "Imprimir muestra",
    morePrinterControls: "Más controles de la impresora",
    printMethod: "Método de impresión",
    leaveThePrintersOwnSetting: "Dejar el ajuste propio de la impresora",
    howItFindsEachLabel: "Cómo encuentra cada etiqueta",
    savePrinterSettings: "Guardar ajustes de la impresora",
    theLabelsWaitingInThePrinter:
      "Se han borrado las etiquetas que esperaban en la impresora.",
    clearThePrintQueue: "Vaciar la cola de impresión",
    thePrinterWillKeepTheseSettings:
      "La impresora conservará estos ajustes aunque se apague.",
    saveSettingsToThePrintersMemory:
      "Guardar los ajustes en la memoria de la impresora",
    thePrinterIsPrintingAList:
      "La impresora está imprimiendo una lista de sus propios ajustes.",
    printPrinterConfiguration: "Imprimir la configuración de la impresora",
    removeThisPrinter: "Quitar esta impresora",
    thisPrinterIsntHereAnyMore:
      "Esta impresora ya no está aquí. Puede que se haya quitado en otro dispositivo.",
    goToPrinters: "Ir a Impresoras",
  },
  printerWizard: {
    printerModel: "Modelo de impresora",
    networkAndTest: "Red y prueba",
    rollAndLabels: "Rollo y etiquetas",
    zebraZt230: "Zebra ZT230",
    enterThePrintersIpAddressOr:
      "Escribe primero la dirección IP o el nombre de red de la impresora.",
    hortiplannerReachedThePrinterAt:
      "Hortiplanner ha conectado con la impresora en {resolvedAddress}.",
    itsA: "Es una {model}.",
    checkTheAddressForExample192:
      "Comprueba la dirección (por ejemplo 192.168.110.50, sin http://) y el puerto (normalmente 9100).",
    couldNotReachTheServerTo:
      "No se ha podido conectar con el servidor para probar la impresora. Comprueba tu conexión y vuelve a intentarlo.",
    giveThisPrinterAClearName:
      "Primero ponle a esta impresora un nombre claro.",
    enterThePrintersIpAddressOr2:
      "Escribe la dirección IP o el nombre de red de la impresora (sin http://).",
    saved: "{name}: guardado.",
    theresAlreadyAPrinterWithThat: "Ya hay una impresora con ese nombre.",
    pleaseCheckThePrinterAddressPort:
      "Comprueba la dirección, el puerto y los números de calibración de la impresora.",
    edit: "Editar {name}",
    setUpALabelPrinter: "Configurar una impresora de etiquetas",
    chooseAPrinterModelPreset: "Elegir un modelo de impresora",
    printerName: "Nombre de la impresora",
    pottingBenchZebraZt230: "Zebra ZT230 de la mesa de trasplante",
    printerLanguage: "Lenguaje de la impresora",
    printHeadResolution: "Resolución del cabezal",
    n203DotsAnInch: "203 puntos por pulgada",
    n300DotsAnInch: "300 puntos por pulgada",
    n600DotsAnInch: "600 puntos por pulgada",
    printMethod: "Método de impresión",
    maxPrintableWidthMm: "Ancho máximo de impresión (mm)",
    choosingAPresetAboveFillsIn:
      "Al elegir un modelo arriba se rellenan el lenguaje, los puntos por pulgada y el ancho máximo. Si usas otro modelo, consulta la ficha técnica de la impresora.",
    reserveAFixedIpAddressFor:
      "Reserva en el router una dirección IP fija para la impresora, para que nunca cambie. La mayoría imprime su dirección IP si mantienes pulsado el botón de avance o de cancelar.",
    ipAddressOrNetworkName: "Dirección IP o nombre de red",
    port: "Puerto",
    checking: "Comprobando…",
    checkThePrinterNoLabel: "Comprobar la impresora (sin etiqueta)",
    useDotsAnInch: "Usar {detectedDpi} puntos por pulgada",
    leaveTheGapAt2Mm:
      "Deja la separación en 2 mm para la mayoría de los rollos, o en blanco para usar el ajuste de la impresora.",
    rollCurrentlyLoadedInThisPrinter: "Rollo puesto ahora en esta impresora",
    noRollChosen: "Ningún rollo elegido",
    thePrinterTakesOnTheRolls:
      "La impresora toma los ajustes del rollo, como la intensidad y la velocidad. Más adelante puedes elegir otro rollo en «Ajustar y probar».",
    whichLabelsPrintHere: "Qué etiquetas se imprimen aquí",
    darkness0To15LeaveBlank:
      "Intensidad (de 0 a 15, en blanco para la de la impresora)",
    darkness0To30LeaveBlank:
      "Intensidad (de 0 a 30, en blanco para la de la impresora)",
    n20ForResin: "20 para resina",
    n3Or4ForResin: "3 o 4 para resina",
    darknessAndSpeedAreOptionalSo:
      "La intensidad y la velocidad son opcionales. Puedes dejarlas en blanco y afinarlas después en la página «Ajustar y probar» de la impresora.",
    onTheFirstDay: "El primer día",
    reserveThePrintersAddressOnYour:
      "Reserva la dirección de la impresora en el router, para que nunca cambie.",
    loadAFullResinRibbonInk:
      "Pon una cinta de resina pura, con la tinta hacia fuera, para que las etiquetas aguanten a la intemperie.",
    onceItsSavedHereOpenAdjust:
      "Cuando esté guardada aquí, abre «Ajustar y probar». Elige el rollo, calibra los sensores e imprime la regla de alineación.",
    printASampleAndRubIt:
      "Imprime una muestra y frótala con el pulgar mojado. Si la tinta se corre, haz una prueba de intensidad. Con resina en una Zebra ZT230 suele ir mejor de 18 a 22.",
    saveChanges: "Guardar cambios",
    savePrinter: "Guardar impresora",
  },
  printers: {
    printersCouldntBeLoadedJustNow:
      "No se han podido cargar las impresoras. Vuelve a intentarlo en un momento.",
    savedTheseNowPrintOn: "Guardado. Ahora se imprimen en {name}.",
    savedTheseNoLongerPrintOn: "Guardado. Ya no se imprimen en {name}.",
    thatChangeCouldntBeSavedPlease:
      "No se ha podido guardar ese cambio. Vuelve a intentarlo.",
    printers: "Impresoras",
    labelsCanGoStraightToA:
      "Las etiquetas pueden ir directamente a una impresora de etiquetas de tu red. Cualquier etiqueta se puede seguir abriendo como PDF para imprimirla desde ahí.",
    setUpAPrinter: "Configurar una impresora",
    goToLabels: "Ir a Etiquetas",
    loadingPrinters: "Cargando las impresoras…",
    yourPrinters: "Tus impresoras",
    port: "{address}, puerto {port}",
    loadedWith: "Rollo puesto: {name}",
    noRollIsChosenForThis: "Aún no hay un rollo elegido para esta impresora.",
    adjustAndTest: "Ajustar y probar {name}",
    adjustAndTest2: "Ajustar y probar",
    edit: "Editar {name}",
    nextChooseAdjustAndTestTo:
      "{message} Ahora elige «Ajustar y probar» para comprobarla y alinear las etiquetas.",
    whichPrinterPrintsEachLabel: "Qué impresora imprime cada etiqueta",
    tickMoreThanOnePrinterTo:
      "Marca más de una impresora para que te pregunte cuál usar. Una etiqueta sin marcas se abre como PDF.",
    label: "Etiqueta",
    opensAsAPdf: "Se abre como PDF",
    printOn: "Imprimir {item} en {name}",
    youHaventSetUpALabel:
      "Aún no has configurado ninguna impresora de etiquetas, así que todas se abren como PDF. Elige «Configurar una impresora» y te guiaremos en tres pasos.",
  },
  privacy: {
    yourDataAndPrivacy: "Tus datos y tu privacidad",
    whatHortiplannerKeepsAboutPeopleWho:
      "Qué guarda Hortiplanner sobre las personas que trabajan en el vivero, por qué, quién puede verlo y cuánto tiempo se queda.",
    whatHortiplannerKeepsAboutYou: "Qué guarda Hortiplanner sobre ti",
    hortiplannerKeepsYourNameTheWay:
      "Hortiplanner guarda tu nombre, la forma en que entras (como el hash de la contraseña, la clave de acceso, el hash del PIN de dispositivos compartidos o el enlace con el acceso del personal) y la foto o la melodía de inicio de sesión que se hayan añadido a tu cuenta.",
    whenYouRecordDailyNurseryWork:
      "Cuando registras el trabajo diario del vivero, Hortiplanner guarda quién ha registrado cada tarea, movimiento, recuento, tratamiento, control fitosanitario o pasaporte, y cuándo.",
    ifYouUseAskHortiplannerWhile:
      "Si usas «Preguntar a Hortiplanner» con tu propia sesión, tus conversaciones se guardan solo para ti, para que puedas volver a ellas. El servidor también registra cuánto ha costado cada pregunta y cuándo se hizo.",
    whyItIsKeptAndWho: "Por qué se guarda y quién puede verlo",
    nurseryRecordsAreKeptSoThe:
      "Los registros se guardan para que el equipo sepa qué pasó con cada cultivo, y para que el vivero pueda rastrear sus plantas y cumplir las normas fitosanitarias.",
    colleaguesSignedInOnRecognisedDevices:
      "Los compañeros que han entrado en dispositivos reconocidos y compartidos ven tu nombre y tu foto junto a tu trabajo. Solo el propietario puede gestionar las cuentas del personal, ver las cifras del negocio o mirar el gasto total de «Preguntar a Hortiplanner».",
    nobodyElseInHortiplannerCanRead:
      "Nadie más puede leer en Hortiplanner tus conversaciones guardadas, ni siquiera el propietario. Hortiplanner no añade nombres del personal cuando consulta a un proveedor externo de IA, aunque sí puede enviarse lo que alguien escriba en una pregunta o en una nota de trabajo.",
    howLongItIsKept: "Cuánto tiempo se guarda",
    savedAskHortiplannerConversationsAreRemoved:
      "Las conversaciones guardadas se borran solas un año después de tu último mensaje en ellas. También puedes borrarlas antes, una a una o todas, en «Preguntar a Hortiplanner».",
    outgoingEmailDeliveryLogsAreRemoved:
      "Los registros de envío de correo se borran solos a los 90 días.",
    nurseryWorkRecordsAndPlantHealth:
      "Los registros de trabajo y de trazabilidad fitosanitaria forman parte del historial permanente del vivero, y las copias de seguridad de la base de datos pueden contener copias antiguas mientras el vivero las conserve.",
    whenYouLeaveOrWantDetails:
      "Cuando te vas o quieres que se borren tus datos",
    whenTheOwnerMarksYouAs:
      "Cuando el propietario indica que te has ido, tu contraseña, el PIN de dispositivos compartidos, las claves de acceso, el enlace con el acceso del personal, la foto, la melodía y los tokens de API se borran en el acto, y las sesiones abiertas se cierran en menos de un minuto.",
    afterYouHaveLeftTheOwner:
      "Después, el propietario también puede quitar tus datos personales en Personal. Eso borra tus conversaciones guardadas y cambia tu nombre por uno neutro, salvo que haya que conservarlo por ley en los registros fitosanitarios, de tratamientos, de envíos o de pasaportes fitosanitarios británicos.",
    ifYouHaveAQuestionAbout:
      "Si tienes alguna pregunta sobre tus datos, o quieres que se corrija o se quite algo, habla con el propietario del vivero.",
  },
  sensors: {
    sensorsCouldntBeLoadedJustNow:
      "No se han podido cargar los sensores. Vuelve a intentarlo en un momento.",
    aPlaceNoLongerUsed: "Una ubicación que ya no se usa",
    anotherSensorAlreadyHasThatName: "Ya hay otro sensor con ese nombre.",
    giveTheSensorANameAnd: "Pon nombre al sensor y elige su ubicación.",
    giveANewKeyTheOld:
      "¿Dar una clave nueva a {name}? La antigua deja de funcionar en el acto.",
    aNewKeyCouldntBeCreated:
      "No se ha podido crear una clave nueva. Vuelve a intentarlo.",
    stopUsingItsKeyStopsWorking:
      "¿Dejar de usar {name}? Su clave deja de funcionar y las lecturas se conservan.",
    thatSensorCouldntBeStoppedJust:
      "No se ha podido dar de baja ese sensor. Vuelve a intentarlo.",
    temperature185Humidity72: '{"temperature": 18.5, "humidity": 72}',
    sensors: "Sensores",
    temperatureAndHumiditySensorsSendReadings:
      "Los sensores de temperatura y humedad envían lecturas a Hortiplanner, y «Clima», en Ubicaciones, las muestra en gráficos para cada ubicación. Puede enviarlas Home Assistant o cualquier placa pequeña que sepa hacer una petición web.",
    loadingSensors: "Cargando los sensores…",
    theKeyFor: "La clave de {name}",
    copyItNowItWontBe:
      "Cópiala ahora, porque no se volverá a mostrar. Quien la tenga puede enviar lecturas de este sensor, así que guárdala como una contraseña.",
    copyTheKey: "Copiar la clave",
    forHomeAssistant: "Para Home Assistant",
    putThisInConfigurationYamlChange:
      "Pon esto en configuration.yaml, cambia los dos nombres de sensor por los tuyos y reinicia Home Assistant. Envía una lectura cada cinco minutos.",
    copyThis: "Copiar esto",
    anythingElseSendsAPostTo:
      'Cualquier otro aparato envía un POST a /api/sensor-readings con la cabecera "Authorization: Bearer" y la clave, y un cuerpo como {example}.',
    itCanSendUpToOne: "Puede enviar como mucho una lectura por minuto.",
    changeTheSensor: "Cambiar el sensor",
    addASensor: "Añadir un sensor",
    name: "Nombre",
    greenhouse1Sensor: "Sensor del invernadero 1",
    place: "Ubicación",
    choose: "Elegir…",
    addThisSensor: "Añadir este sensor",
    lastHeard: "Última señal {age}",
    notHeardFromYet: "Aún no ha enviado nada",
    giveItANewKey: "Darle una clave nueva",
    stopUsing: "Dejar de usar",
    thereAreNoSensorsYet: "Todavía no hay sensores.",
  },
  signInLevel: {
    signInSettingsCouldntBeLoaded:
      "No se han podido cargar los ajustes de inicio de sesión. Vuelve a intentarlo en un momento.",
    noSigningIn: "Sin iniciar sesión",
    devicesGoStraightInWorkIs:
      "Los dispositivos entran directamente. El trabajo queda a nombre del equipo del vivero, así que no verás quién hizo qué.",
    tapYourName: "Tocar tu nombre",
    everyoneTapsTheirNameWithNothing:
      "Cada uno toca su nombre, sin escribir nada, también en un dispositivo compartido. En el trabajo se ve quién lo ha hecho.",
    eachPersonsOwnWay: "Cada persona a su manera",
    eachPersonSignsInTheWay:
      "Cada persona entra de la forma que hayas elegido para ella en Personal. Un dispositivo compartido pide un PIN.",
    strict: "Estricto",
    everyoneNeedsAPasswordPasskeyOr:
      "Todos necesitan contraseña, clave de acceso o el acceso del personal, y un PIN en un dispositivo compartido.",
    thatSignInSettingCouldntBe:
      "No se ha podido guardar ese ajuste. Vuelve a intentarlo.",
    letAnyDeviceOnTheNurserys:
      "¿Dejar entrar directamente a cualquier dispositivo de la red del vivero, sin iniciar sesión? Hazlo solo si no se puede llegar a Hortiplanner desde fuera del vivero.",
    letStaffSignInByTapping:
      "¿Dejar que el personal entre tocando su nombre, sin escribir nada? Hazlo solo si no se puede llegar a Hortiplanner desde fuera del vivero.",
    howMuchSigningIn: "Cuánto control al entrar",
    loadingSignInSettings: "Cargando los ajustes de inicio de sesión…",
    yourOwnAccountAlwaysNeedsYour:
      "Tu propia cuenta siempre pide tu contraseña o tu clave de acceso, para que los ajustes del vivero sigan siendo solo tuyos.",
  },
  signingIn: {
    signingIn: "Inicio de sesión",
    thisIsHowStaffGetInto:
      "Así entra el personal en Hortiplanner. La contraseña, el PIN y la invitación de cada persona están en Personal.",
  },
  stations: {
    sharedDevicesCouldntBeLoadedJust:
      "No se han podido cargar los dispositivos compartidos. Vuelve a intentarlo en un momento.",
    makeThisASharedDeviceYoull:
      "¿Convertirlo en un dispositivo compartido? Se cerrará tu sesión en él.",
    giveAtLeastOnePersonA:
      "Primero da a alguien un PIN para dispositivos compartidos en Personal. Si no, nadie podría entrar en este dispositivo.",
    pleaseGiveThisDeviceAName: "Pon un nombre a este dispositivo.",
    stopBeingASharedDevice:
      "¿Dejar de usar {name} como dispositivo compartido?",
    thatSharedDeviceCouldntBeRemoved:
      "No se ha podido quitar ese dispositivo compartido. Vuelve a intentarlo.",
    sharedDevices: "Dispositivos compartidos",
    aSharedDeviceIsAPhone:
      "Un dispositivo compartido es un móvil, una tableta o un ordenador que se queda en el vivero. El personal toca su nombre y escribe su PIN.",
    loadingSharedDevices: "Cargando los dispositivos compartidos…",
    setUpThisDevice: "Configurar este dispositivo",
    nameForThisDevice: "Nombre para este dispositivo",
    makeThisASharedDevice: "Convertirlo en dispositivo compartido",
  },
  vatRatesCard: {
    theVatRatesCouldntBeFetched:
      "No se han podido obtener los tipos de IVA. Vuelve a intentarlo en un minuto.",
    changeTheStandardRateFromTo:
      "¿Cambiar el tipo general del {from} % al {to} % y el reducido del {from2} % al {to2} %? Se usarán desde hoy, y lo que ya está registrado no cambia.",
    changeTheStandardRateFromTo2:
      "¿Cambiar el tipo general del {from} % al {to} %? Se usará desde hoy, y lo que ya está registrado no cambia.",
    changeTheReducedRateFromTo:
      "¿Cambiar el tipo reducido del {from} % al {to} %? Se usará desde hoy, y lo que ya está registrado no cambia.",
    pleasePutTheRateInAs:
      "Escribe el tipo como un porcentaje entre 0 y 100, por ejemplo 20 o 17.5.",
    theReducedRateCantBeHigher:
      "El tipo reducido no puede ser mayor que el general.",
    thoseAreAlreadyTheRatesIn:
      "Esos tipos ya están en uso, así que no ha cambiado nada.",
    theVatRatesCouldntBeSaved:
      "No se han podido guardar los tipos de IVA. Compruébalos y vuelve a intentarlo.",
    theNewVatRatesAreUsed: "Los nuevos tipos de IVA se aplican desde hoy.",
    theStandardRateIsFromToday: "El tipo general es del {to} % desde hoy.",
    theReducedRateIsFromToday: "El tipo reducido es del {to} % desde hoy.",
    vatRates: "Tipos de IVA",
    theseAreUsedToWorkOut: "Se usan para calcular el IVA de las facturas.",
    theNurseryIsntRegisteredForVat:
      "El vivero no tiene registro de IVA, así que las facturas no lo cobran. Estos tipos quedan listos para cuando lo tenga.",
    standardRate: "Tipo general (%)",
    reducedRate: "Tipo reducido (%)",
    theZeroRateIsAlways0:
      "El tipo cero es siempre del 0 %, así que no hay nada que ajustar.",
    changeTheRates: {
      one: "Cambiar el tipo",
      other: "Cambiar los tipos",
    },
    keepTheRatesAsTheyAre: {
      one: "Dejarlo en el {from} %",
      other: "Dejar los tipos como están",
    },
    saveTheVatRates: "Guardar los tipos de IVA",
    aNewRateIsUsedFrom:
      "Un tipo nuevo se usa desde hoy. Las facturas ya emitidas conservan el tipo con el que se calcularon.",
    earlierRates: "Tipos anteriores",
  },
  jobs: {
    everyWeeks: {
      one: "Cada {count} semana",
      other: "Cada {count} semanas",
    },
    everyDays: {
      one: "Cada {count} día",
      other: "Cada {count} días",
    },
    aphaRegistrationCheck30April:
      "Revisar el registro con la APHA (30 de abril)",
    checkYourRegistrationDetailsWithApha:
      "Revisar los datos de registro con la APHA",
    confirmYourRegistrationDetailsPlantTypes:
      "Confirma con la APHA tus datos de registro, tipos de plantas y terrenos cada año antes del 30 de abril.",
    staffPlantHealthTraining1March:
      "Formación fitosanitaria del personal (1 de marzo)",
    reviewStaffPlantHealthTraining:
      "Repasar la formación fitosanitaria del personal",
    makeSureEveryoneHandlingPlantsKnows:
      "Asegúrate de que todos los que manejan plantas sepan reconocer plagas y enfermedades y qué hacer si sospechan un problema de declaración obligatoria (una plaga o enfermedad grave que hay que comunicar a la APHA).",
    pestAndDiseasePlan1March: "Plan de plagas y enfermedades (1 de marzo)",
    reviewSuspectedPestAndDiseasePlan:
      "Repasar el plan ante sospechas de plagas y enfermedades",
    reviewWhoContactsApha03001000:
      "Repasa quién llama a la APHA (0300 1000 313) y cómo se aíslan las plantas afectadas si se sospecha una plaga o enfermedad de declaración obligatoria (que hay que comunicar a la APHA).",
    jobsCouldntBeLoadedJustNow:
      "No se han podido cargar las tareas. Vuelve a intentarlo en un momento.",
    saved: "{title}: guardado.",
    pleaseGiveTheJobAName:
      "Pon nombre a la tarea y di cada cuánto se repite, desde una vez al día hasta una vez al año.",
    stopItWontComeUpAgain:
      "¿Terminar «{title}»? No volverá a salir, pero lo que ya se hizo sigue registrado.",
    thatJobCouldntBeStoppedJust:
      "No se ha podido terminar esa tarea. Vuelve a intentarlo.",
    everyYearOn: "Cada año el {date}",
    everyWeek: "Cada semana",
    everyDay: "Cada día",
    job: "Tarea",
    ownerOnly: "{title} (solo propietario)",
    howOften: "Cada cuánto",
    where: "Dónde",
    anywhere: "En cualquier sitio",
    nextDue: "Próxima vez",
    due: "{nextDue} (toca ya)",
    lastDone: "Última vez",
    notYet: "Todavía no",
    change: "Cambiar {title}",
    jobs: "Tareas",
    repeatingJobs: "las tareas que se repiten",
    jobsThatComeRoundAgainSuch:
      "Tareas que se repiten, como regar, abonar o pulverizar. Aparecen en «Registrar trabajo» cuando tocan, y cualquiera puede marcar las normales. Las tareas «Solo para el propietario» no las ve el personal, y solo los propietarios pueden marcarlas. Después, la fecha siguiente avanza sola.",
    addAJob: "Añadir una tarea",
    loadingJobs: "Cargando las tareas…",
    placesCouldntBeLoadedJustNow:
      "No se han podido cargar las ubicaciones, así que por ahora no puedes elegir una para la tarea.",
    changeTheJob: "Cambiar la tarea",
    quickYearlyRemindersForTheOwner:
      "Recordatorios anuales rápidos para el propietario:",
    what: "Qué",
    waterHouse1: "Regar el invernadero 1",
    everyFewDaysOrWeeks: "Cada pocos días o semanas",
    everyYearOnADate: "Cada año en una fecha",
    day: "Día",
    month: "Mes",
    n29FebruaryMovesTo28February:
      "El 29 de febrero pasa al 28 de febrero en los años no bisiestos.",
    every: "Cada",
    daysOrWeeks: "Días o semanas",
    days: "días",
    weeks: "semanas",
    onlyForTheOwner: "Solo para el propietario",
    staffWontSeeThisJobOn:
      "El personal no verá esta tarea en «Registrar trabajo» ni en los avisos, y solo el propietario puede marcarla.",
    whereOptional: "Dónde (opcional)",
    pickAValidDayAndMonth:
      "Elige un día y un mes válidos para esta tarea anual.",
    enterHowOftenThisJobComes:
      "Escribe cada cuánto se repite esta tarea, de 1 a 365 días.",
    addThisJob: "Añadir esta tarea",
    stop: "Terminar {title}",
    stopTheJob: "Terminar la tarea",
    thereAreNoJobsYet:
      "Todavía no hay tareas. Añade lo que haces una y otra vez, como regar o abonar. Cada una aparece en «Registrar trabajo» el día que toca.",
    repeatingJobs2: "Tareas que se repiten",
    ownerOnly2: "Solo propietario",
    nextDue2: "próxima vez {nextDue} (toca ya)",
    next: "próxima vez {nextDue}",
    lastDoneBy: "Última vez {lastDoneOn}, por {lastDoneBy}",
    lastDone2: "Última vez {lastDoneOn}",
    jobs2: "tareas",
    dayByPerson: "{day}, por {person}",
  },
} as const;
