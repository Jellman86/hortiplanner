export const account = {
  heading: "Il mio account",
  signedInAs: "Accesso effettuato come {name}.",
  loadFailed: "Non è stato possibile caricare le tue impostazioni di accesso.",
  loadingSignInSettings: "Caricamento delle tue impostazioni di accesso…",
  appearanceHeading: "Aspetto",
  pictureHeading: "La tua foto",
  pictureHint:
    "Appare accanto al tuo nome quando accedi, sui dispositivi condivisi e in Personale.",
  changePicture: "Cambia foto",
  choosePicture: "Scegli una foto",
  removePicture: "Rimuovi foto",
  pictureSaved: "La tua foto è stata salvata.",
  pictureFailed: "Impossibile salvare questa immagine. Usa una fotografia.",
  pictureRemoved: "La tua foto è stata rimossa.",
  pictureRemoveFailed: "Non è stato possibile rimuovere la tua foto. Riprova.",
  tuneHeading: "Melodia di accesso",
  playTuneLabel: "Riproduci la mia melodia quando accedo",
  tuneSaveFailed: "Non è stato possibile salvare in questo momento. Riprova.",
  tuneOwnerHint: "Puoi cambiarla in Personale.",
  tuneStaffHint: "L'ha scelta il titolare per te.",
  teamNote:
    "Questo dispositivo è collegato come squadra del vivaio. Per usare il tuo account, accedi con il tuo nome.",
  signingInHeading: "Accesso",
  nameOnlyHint:
    "Accedi toccando il tuo nome. Una password o una passkey ti permette di accedere anche da altri dispositivi.",
  currentPasswordLabel: "Password attuale",
  enterCurrentPassword: "Inserisci la tua password attuale.",
  newPasswordLabel: "Nuova password (almeno {min} caratteri)",
  changePasswordButton: "Cambia password",
  setPasswordButton: "Imposta una password",
  passwordSaved: "La tua password è stata salvata.",
  tooManyWrongTries:
    "Troppi tentativi sbagliati. Aspetta 15 minuti prima di riprovare.",
  currentPasswordWrong: "La password attuale non è corretta.",
  passwordSessionDenied: "Non puoi cambiare la password da questa sessione.",
  passwordTooShort: "La nuova password deve avere almeno {min} caratteri.",
  passwordRejected:
    "La nuova password non è stata accettata. Scegline un'altra di almeno {min} caratteri.",
  passwordSaveFailed:
    "Non è stato possibile salvare la password in questo momento. Riprova.",
  externalConnected: "Collegato al tuo accesso {name}.",
  externalConnect: "Collega il mio accesso {name}",
  addPasskeyToo: "Aggiungi anche una passkey su questo dispositivo",
  addPasskey: "Aggiungi una passkey su questo dispositivo",
  passkeyStartFailed: "Non è partito. Riprova.",
  passkeySaved: "È stata salvata una passkey su questo dispositivo.",
  passkeyFailed: "Operazione non completata. Riprova.",
  newBenchPinLabel: "Nuovo PIN per dispositivi condivisi (da 4 a 6 cifre)",
  benchPinLabel: "PIN per dispositivi condivisi (da 4 a 6 cifre)",
  savePinButton: "Salva PIN",
  pinSaved: "Il tuo PIN è stato salvato.",
  pinInvalid: "Un PIN deve contenere da 4 a 6 cifre.",
  pinSaveFailed:
    "Non è stato possibile salvare il PIN in questo momento. Riprova.",
  otherDevicesHeading: "Altri dispositivi",
  otherDevicesHint:
    "Chiude il tuo accesso su questo dispositivo e su ogni altro telefono o computer dove il tuo account è aperto. Il lavoro in attesa di invio su questo dispositivo resta conservato fino al tuo prossimo accesso.",
  signingOut: "Uscita in corso…",
  signOutEverywhereButton: "Esci ovunque",
  signOutEverywhereConfirm:
    "Uscire da questo dispositivo e da ogni altro telefono o computer dove hai fatto l'accesso?",
  signOutEverywhereFailed:
    "Non è stato possibile uscire dagli altri dispositivi. Controlla la connessione e riprova.",
  signOutEverywhereOffline:
    "Questo dispositivo non riesce a raggiungere Hortiplanner. Non è stato possibile uscire dagli altri dispositivi.",
  about: {
    heading: "Informazioni su Hortiplanner",
    loadFailed:
      "Non è stato possibile caricare i dettagli della versione. Riprova tra un momento.",
    intro:
      "Registrazione semplice e open source per piccoli vivai. Scansiona un'etichetta, tocca cosa è successo e prosegui la giornata.",
    version: "Versione",
    builtFrom: "Compilato da",
    built: "Compilazione",
    runsOn: "In esecuzione su",
    rulesHeading: "Dove valgono le regole",
    rulesBody:
      "Hortiplanner è fatto per piccoli vivai in Inghilterra e Galles (regole fitosanitarie di APHA e Defra e regole britanniche su IVA e fatture).",
    rulesNote:
      "Non copre Scozia (SASA), Irlanda del Nord (DAERA), esportazione di piante, importazioni dirette oltre all'annotazione del numero di un certificato fitosanitario, autorizzazioni di fitofarmaci, patentini per i trattamenti, stoccaggio di prodotti chimici, rifiuti, acqua o diritto del lavoro. Nulla di ciò che vedi sullo schermo è una consulenza legale.",
    freeSoftwareHeading: "Software libero",
    freeSoftwareBody:
      "Hortiplanner è software libero. Puoi usarlo, condividerlo e modificarlo secondo la GNU Affero General Public License, versione 3 o successiva. Viene fornito senza alcuna garanzia.",
    readLicence: "Leggi la licenza",
    sourceNote:
      "Chiunque usi Hortiplanner ha diritto al suo codice sorgente, comprese le modifiche apportate a questa copia. Il codice sorgente di questa versione esatta si trova qui.",
    sourceCode: "Codice sorgente",
    reportProblem: "Segnala un problema",
    builtWithHeading: "Realizzato con",
    builtWithIntro:
      "Hortiplanner si appoggia al lavoro open source di altre persone. Grazie a chi lo rende possibile.",
    creditDetail: "{use}, licenza {licence}",
    credits: {
      dotnet: "il server",
      postgres: "il database",
      npgsql: "il collegamento al database",
      svelte: "le schermate",
      typst: "i PDF di etichette e fatture",
      qrcoder: "i codici QR su etichette e inviti",
      jsqr: "la scansione con fotocamera",
      pdfpig: "lettura delle fatture fornitori",
      leaflet: "la mappa degli spazi",
      geoman: "il disegno degli spazi sulla mappa",
      lucide: "le icone",
      skiaSharp: "copie ridotte delle foto per elenchi e schede",
      mailKit: "invio di avvisi e liste di controllo via e-mail",
      mimeKit: "composizione delle e-mail",
      marked: "formattazione delle risposte di Chiedi a Hortiplanner",
      domPurify: "sicurezza delle risposte formattate",
      openapiFetch: "comunicazione con il server di Hortiplanner",
    },
    rulesElsewhere:
      "Se il tuo vivaio è altrove, il titolare può disattivare i passaporti delle piante britannici in Impostazioni, Funzioni. Il resto funziona lo stesso, ma gli importi sono in sterline e dovrai seguire le regole del tuo paese.",
    readNotices: "Leggi gli avvisi di licenza di terzi",
  },
} as const;
