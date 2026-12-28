export const account = {
  heading: "Mi cuenta",
  signedInAs: "Sesión iniciada como {name}.",
  loadFailed: "No se ha podido cargar tu configuración de inicio de sesión.",
  loadingSignInSettings: "Cargando tu configuración de inicio de sesión…",
  appearanceHeading: "Apariencia",
  pictureHeading: "Tu foto",
  pictureHint:
    "Se muestra junto a tu nombre al iniciar sesión, en los dispositivos compartidos y en Personal.",
  changePicture: "Cambiar tu foto",
  choosePicture: "Elegir una foto",
  removePicture: "Quitar tu foto",
  pictureSaved: "Se ha guardado tu foto.",
  pictureFailed: "No se pudo guardar esa imagen. Usa una fotografía.",
  pictureRemoved: "Se ha quitado tu foto.",
  pictureRemoveFailed: "No se ha podido quitar tu foto. Inténtalo de nuevo.",
  tuneHeading: "Melodía de inicio de sesión",
  playTuneLabel: "Reproducir mi melodía al iniciar sesión",
  tuneSaveFailed: "No se ha podido guardar ahora mismo. Inténtalo de nuevo.",
  tuneOwnerHint: "Puedes cambiarla en Personal.",
  tuneStaffHint: "La eligió el propietario para ti.",
  teamNote:
    "Este dispositivo tiene la sesión iniciada como equipo del vivero. Para usar tu propia cuenta, inicia sesión con tu usuario.",
  signingInHeading: "Inicio de sesión",
  nameOnlyHint:
    "Inicias sesión tocando tu nombre. Una contraseña o clave de acceso te permite entrar también desde otros dispositivos.",
  currentPasswordLabel: "Contraseña actual",
  enterCurrentPassword: "Escribe tu contraseña actual.",
  newPasswordLabel: "Contraseña nueva (al menos {min} caracteres)",
  changePasswordButton: "Cambiar contraseña",
  setPasswordButton: "Establecer contraseña",
  passwordSaved: "Se ha guardado tu contraseña.",
  tooManyWrongTries:
    "Demasiados intentos fallidos. Espera 15 minutos antes de volver a intentarlo.",
  currentPasswordWrong: "Tu contraseña actual no es correcta.",
  passwordSessionDenied: "No puedes cambiar tu contraseña desde esta sesión.",
  passwordTooShort: "La contraseña nueva debe tener al menos {min} caracteres.",
  passwordRejected:
    "No se ha aceptado la contraseña nueva. Elige otra de al menos {min} caracteres.",
  passwordSaveFailed:
    "No se ha podido guardar tu contraseña ahora mismo. Inténtalo de nuevo.",
  externalConnected: "Conectado con tu inicio de sesión de {name}.",
  externalConnect: "Conectar mi acceso de {name}",
  addPasskeyToo: "Añadir también una clave de acceso en este dispositivo",
  addPasskey: "Añadir una clave de acceso en este dispositivo",
  passkeyStartFailed: "No ha empezado. Inténtalo de nuevo.",
  passkeySaved: "Se ha guardado una clave de acceso en este dispositivo.",
  passkeyFailed: "No se pudo completar. Inténtalo de nuevo.",
  newBenchPinLabel: "Nuevo PIN para dispositivos compartidos (de 4 a 6 cifras)",
  benchPinLabel: "PIN para dispositivos compartidos (de 4 a 6 cifras)",
  savePinButton: "Guardar PIN",
  pinSaved: "Se ha guardado tu PIN.",
  pinInvalid: "El PIN debe tener entre 4 y 6 dígitos.",
  pinSaveFailed:
    "No se ha podido guardar tu PIN ahora mismo. Inténtalo de nuevo.",
  otherDevicesHeading: "Otros dispositivos",
  otherDevicesHint:
    "Cierra tu sesión en este dispositivo y en cualquier otro móvil u ordenador donde tu cuenta esté abierta. El trabajo pendiente de enviar en este dispositivo se conserva hasta que vuelvas a entrar.",
  signingOut: "Cerrando sesión…",
  signOutEverywhereButton: "Cerrar sesión en todas partes",
  signOutEverywhereConfirm:
    "¿Cerrar sesión en este dispositivo y en todos los móviles y ordenadores donde hayas entrado?",
  signOutEverywhereFailed:
    "No se ha podido cerrar sesión en los otros dispositivos. Comprueba la conexión e inténtalo de nuevo.",
  signOutEverywhereOffline:
    "Este dispositivo no puede conectar con Hortiplanner. No se ha podido cerrar sesión en los otros dispositivos.",
  about: {
    heading: "Acerca de Hortiplanner",
    loadFailed:
      "No se han podido cargar los datos de la versión. Inténtalo de nuevo en un momento.",
    intro:
      "Registro sencillo y de código abierto para pequeños viveros de plantas. Escanea una etiqueta, toca lo que ha ocurrido y sigue con la jornada.",
    version: "Versión",
    builtFrom: "Compilado desde",
    built: "Compilación",
    runsOn: "Se ejecuta en",
    rulesHeading: "Dónde se aplican las normas",
    rulesBody:
      "Hortiplanner está hecho para viveros pequeños de Inglaterra y Gales (normas fitosanitarias de APHA y Defra, y normas británicas de IVA y facturas).",
    rulesNote:
      "No cubre Escocia (SASA), Irlanda del Norte (DAERA), la exportación de plantas, la importación directa más allá de anotar el número de un certificado fitosanitario, la autorización de plaguicidas, los carnés de aplicador ni el almacenamiento de productos químicos, los residuos, el agua o la legislación laboral. Nada de lo que aparece en pantalla es asesoramiento legal.",
    freeSoftwareHeading: "Software libre",
    freeSoftwareBody:
      "Hortiplanner es software libre. Puedes usarlo, compartirlo y modificarlo bajo la GNU Affero General Public License, versión 3 o posterior. Se ofrece sin garantía alguna.",
    readLicence: "Leer la licencia",
    sourceNote:
      "Cualquier persona que use Hortiplanner tiene derecho a su código fuente, incluidos los cambios hechos en esta copia. El código fuente de esta versión exacta está aquí.",
    sourceCode: "Código fuente",
    reportProblem: "Informar de un problema",
    builtWithHeading: "Desarrollado con",
    builtWithIntro:
      "Hortiplanner se apoya en el trabajo de código abierto de otras personas. Gracias a quienes lo hacen posible.",
    creditDetail: "{use}, licencia {licence}",
    credits: {
      dotnet: "el servidor",
      postgres: "la base de datos",
      npgsql: "la conexión con la base de datos",
      svelte: "las pantallas",
      typst: "los PDF de etiquetas y facturas",
      qrcoder: "los códigos QR de etiquetas e invitaciones",
      jsqr: "el escaneo con la cámara",
      pdfpig: "leer facturas de proveedor",
      leaflet: "el mapa de ubicaciones",
      geoman: "el dibujo de ubicaciones en el mapa",
      lucide: "los iconos",
      skiaSharp: "copias más pequeñas de las fotos para listas y tarjetas",
      mailKit: "envío de avisos y listas de control por correo",
      mimeKit: "creación de los mensajes de correo",
      marked: "formato de las respuestas de Preguntar a Hortiplanner",
      domPurify: "seguridad de las respuestas con formato",
      openapiFetch: "comunicación con el servidor de Hortiplanner",
    },
    rulesElsewhere:
      "Si tu vivero está en otro lugar, el propietario puede desactivar los pasaportes fitosanitarios británicos en Ajustes, Funciones. Lo demás sigue funcionando, pero el dinero va en libras y tendrás que seguir las normas de tu país.",
    readNotices: "Leer los avisos de licencias de terceros",
  },
} as const;
