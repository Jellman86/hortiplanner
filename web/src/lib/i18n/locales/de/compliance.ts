export const compliance = {
  countries: {
    grownInNetherlands: "In den Niederlanden gezogen",
    grownIn: "Gezogen in {country}",
  },
  inspection: {
    overallReady: "Die Prüfungen von Hortiplanner sind in Ordnung",
    thingsToLookAt: {
      one: "1 Punkt zum Ansehen",
      other: "{count} Punkte zum Ansehen",
    },
    status: {
      pass: "Ohne Befund",
      warn: "Besser prüfen",
      fail: "Handeln nötig",
    },
    basis: {
      law: "Gesetz",
      suggestion: "Unser Vorschlag",
      goodPractice: "Gute Praxis",
    },
    where: {
      nursery: "Gärtnereidaten",
      plants: "Pflanzen",
      seedStock: "Saatgutlager",
      lifecycles: "Produktion",
      purchases: "Lieferantenrechnungen",
      consignments: "Lieferungen",
      register: "Kontrollen",
      fallback: "Abschnitt öffnen",
    },
    deliveryKind: {
      test: "Test-E-Mail",
      inspectionReadiness: "Kontroll-Checkliste",
      alertDigest: "Hinweis-Zusammenfassung",
      plantHealthHold: "Hinweis auf Pflanzengesundheitssperre",
    },
    loadError:
      "Die Bereitschaft für eine Kontrolle konnte gerade nicht geprüft werden. Bitte versuch es in einer Minute noch einmal.",
    emailSettingsError:
      "Die E-Mail-Einstellungen konnten gerade nicht geladen werden. Bitte versuch es noch einmal.",
    noEmails: "Gib mindestens eine E-Mail-Adresse aus dem Team ein.",
    sendError:
      "Die Checkliste konnte gerade nicht gesendet werden. Prüfe deine E-Mail-Einstellungen und versuch es noch einmal.",
    sentNotice:
      "Checkliste für die Kontrolle an {recipients} gesendet ({sentAt}).",
    heading: "Bereit für die Kontrolle",
    helpTopic: "Bereit für die APHA-Kontrolle",
    emailChecklist: "Diese Checkliste mailen",
    composerHeading: "Checkliste vor der Kontrolle mailen",
    composerHelpTopic: "Checkliste für die Kontrolle mailen",
    checkingMail: "E-Mail-Einstellungen werden geprüft…",
    mailDisabled:
      "Der E-Mail-Versand ist auf diesem Server ausgeschaltet, deshalb kann von hier keine Checkliste gesendet werden.",
    mailNotConfigured:
      "Der E-Mail-Versand ist noch nicht eingerichtet. Richte zuerst deinen SMTP-Server ein, damit Hortiplanner deinem Team mailen kann.",
    setUpEmail: "E-Mail in den Einstellungen einrichten",
    recipientName: "Name des Empfängers (freiwillig)",
    emailAddresses: "E-Mail-Adressen",
    emailAddressesPlaceholder: "kollegin@example.com",
    teamEmailsAria: "E-Mail-Adressen des Teams",
    personalNote: "Persönliche Notiz (freiwillig)",
    personalNotePlaceholder:
      "Bitte erledige diese Punkte vor dem Besuch der APHA.",
    includeOptional:
      "Auch freiwillige Aufräumpunkte aufnehmen (fehlende Rechnungs-PDFs und Tütenbestände)",
    previewSummary: "Vorschau der Nachricht",
    sendButton: "Checkliste senden",
    startHealthCheck: "Pflanzengesundheit prüfen",
  },
  whereWeStand: {
    title: "Unser Stand",
    loadError:
      "Unser Stand konnte gerade nicht geprüft werden. Bitte versuch es gleich noch einmal.",
    refresh: "Aktualisieren",
    scopeNote: "Diese Prüfungen gelten für Gärtnereien in England und Wales.",
    loading: "Deine Unterlagen werden geprüft…",
    savedForYear: "Für dieses Jahr gespeichert.",
    declSaveError:
      "Das konnte gerade nicht gespeichert werden. Bitte versuch es noch einmal.",
    authorised: "Zugelassen",
    nothingConfirmedYet: "Noch nichts bestätigt",
    checkingMail: "E-Mail-Einstellungen werden geprüft…",
    sending: "Wird gesendet…",
    previewNeedsDoingLabel: "Zu erledigen:",
    blockedMailDisabled: "E-Mail ist auf diesem Server ausgeschaltet.",
    blockedMailUnconfigured:
      "Richte vor dem Senden den E-Mail-Versand in den Einstellungen ein.",
    blockedInvalidEmail: "Berichtige vor dem Senden die E-Mail-Adresse oben.",
    blockedNoEmail: "Gib oben mindestens eine E-Mail-Adresse ein.",
    heroClear:
      "Keine der gesetzlichen Pflichten, die wir prüfen, ist heute zu erledigen. Zuletzt geprüft: {time}.",
    heroActionSub:
      "Zuletzt geprüft {time}. Das sind gesetzliche Pflichten aus deinen Unterlagen. Hinweise zur guten Praxis stehen getrennt weiter unten.",
    heroClearSub:
      "Das umfasst nur, was Hortiplanner in deinen Unterlagen sieht, und ist keine Rechtsberatung. Siehe unten „Was wir nicht prüfen“.",
    whyButton: "Warum?",
    readOfficialRule: "Amtliche Regel lesen",
    comingUp: "Demnächst",
    nurseryDetails: "Gärtnereidaten",
    openJobs: "Aufgaben öffnen",
    goodPractice: "Gute Praxis",
    nothingToLookAt: "Nichts anzusehen",
    toLookAtCount: "{count} zum Ansehen",
    goodPracticeIntro:
      "Das sind hilfreiche Prüfungen und Aufräumarbeiten. Sie zählen nie zu den gesetzlichen Pflichten oben.",
    goodPracticeClear:
      "Alle Prüfungen zur guten Praxis sind auf dem neuesten Stand.",
    whatYouToldUs: "Was du uns gesagt hast",
    theNursery: "die Gärtnerei",
    regMissing: "Du hast noch keine APHA-Registriernummer eingetragen.",
    authYesUntil:
      "Du hast angegeben, dass die APHA dich bis {day} zum Ausstellen britischer Pflanzenpässe zugelassen hat.",
    authYesBare:
      "Du hast angegeben, dass die APHA dich zum Ausstellen britischer Pflanzenpässe zugelassen hat.",
    authNotConfirmed:
      "Du hast die APHA-Zulassung zum Ausstellen britischer Pflanzenpässe noch nicht bestätigt.",
    updateInNurseryDetails: "In den Gärtnereidaten aktualisieren",
    confirmedBadge: "Bestätigt",
    needsConfirmingBadge: "Zu bestätigen",
    declConfirmedPlain: "Du hast am {day} angegeben, dass das erledigt ist.",
    declConfirmedBy: "Am {day} wurde angegeben, dass das erledigt ist ({by}).",
    declConfirmedNote:
      "Du hast am {day} angegeben, dass das erledigt ist: {note}",
    declConfirmedByNote:
      "Am {day} wurde angegeben, dass das erledigt ist ({by}): {note}",
    declNoteAria: "Notiz zu {title}",
    declNotePlaceholder: "Freiwillige Notiz (z. B. Name des Kontakts)",
    confirmAgain: "Noch einmal bestätigen",
    confirmForYear: "Für dieses Jahr bestätigen",
    pastGaps: "Frühere Lücken",
    pastGapsIntro:
      "Lieferungen, die ohne Pflanzenpass rausgegangen sind, bleiben dauerhaft hier stehen, zusammen mit dem, was du unternommen hast.",
    pastGapHeading: "Lieferung {number} an {sentTo} (gesendet {sentOn})",
    pastGapActionPlain: "Maßnahme erfasst am {date}: {note}",
    pastGapActionBy: "Maßnahme erfasst am {date} von {by}: {note}",
    whatWeDontCheck: "Was wir nicht prüfen",
    whatWeDontCheckSummary:
      "Schottland, Nordirland, Sachkundenachweise, Abfall…",
    whatWeDontCheckBody:
      "Hortiplanner prüft Unterlagen zu Pflanzengesundheit und Rechnungen für England und Wales (Regeln von APHA und Defra, britische Regeln zur MwSt.). Nicht abgedeckt sind Schottland (SASA), Nordirland (DAERA), der Export von Pflanzen, Direktimporte über die Nummer eines Pflanzengesundheitszeugnisses hinaus, die Registrierung als beruflicher Anwender von Pflanzenschutzmitteln, Sachkundenachweise für das Spritzen, Lagerung von Chemikalien, Begleitscheine für Abfall, Genehmigungen zur Wasserentnahme, die Arbeitgeberhaftpflicht, Verbote invasiver Pflanzen und Steuererklärungen zur MwSt. oder Making Tax Digital. Nichts in Hortiplanner ist eine Rechtsberatung.",
    externalRules: {
      scotland: "Pflanzengesundheit in Schottland (SASA)",
      northernIreland: "Pflanzengesundheit in Nordirland (DAERA)",
      pesticideUser:
        "Als beruflicher Anwender von Pflanzenschutzmitteln registrieren (GOV.UK)",
      waste: "Umgang mit Betriebsabfall und Begleitscheinen (GOV.UK)",
      water: "Genehmigungen zur Wasserentnahme (GOV.UK)",
      insurance: "Arbeitgeberhaftpflicht (GOV.UK)",
      invasive: "Invasive Pflanzen, die nicht verkauft werden dürfen (GOV.UK)",
      alignment:
        "Geplante Angleichung der Pflanzengesundheit UK/EU zum 1. März 2028 (GOV.UK)",
    },
    inspectorButton: "Ein Kontrolleur ist da",
    worryingButton: "Ich habe etwas Verdächtiges gesehen",
    inspectorSectionAria: "Hilfen für eine Kontrolle der APHA",
    inspectorIntro:
      "Öffne jede Unterlage, die der Kontrolleur sehen will, oder druck den Plan für den Verdacht auf Schädlinge und Krankheiten.",
    traceBatch: "Charge verfolgen",
    plantHealthRegister: "Pflanzengesundheitsregister",
    treatmentsList: "Behandlungsliste",
    printPestPlan: "Plan für Schädlingsverdacht drucken",
    pestPlanHeading: "Plan für den Verdacht auf Schädlinge und Krankheiten",
    pestPlanNurseryLabel: "Gärtnerei:",
    pestPlanRegLabel: "APHA-Registrierung:",
    notRecorded: "Nicht erfasst",
    pestPlanStep1Lead: "Die Pflanzen nicht mehr bewegen oder verkaufen.",
    pestPlanStep1Body:
      "Die Schale sofort in Hortiplanner sperren (Pflanzengesundheitssperre). Die Schale und alle verbundenen Schalen getrennt halten.",
    pestPlanStep2: "Nicht ohne Anweisung der APHA spritzen oder vernichten.",
    pestPlanStep3Lead: "Sofort der APHA melden",
    pestPlanStep4Lead:
      "Prüfen, wo verbundene Pflanzen stehen und wer welche bekommen hat",
    worryingSectionAria: "Verdacht auf Schädling oder Krankheit",
    activeHoldsHeading: "Aktive Pflanzengesundheitssperren",
    openHoldSteps: "Schritte zur Sperre öffnen",
    aphaGuidance: "Hinweise der APHA zur Meldung",
    theLaw: "Gesetz",
    ourSuggestion: "Unser Vorschlag",
    theseEmailAddressesDoNotLook:
      "Diese E-Mail-Adressen sehen nicht richtig aus: {invalid}.",
    eGSam: "z. B. Sam",
    quickPick: "Schnellauswahl:",
    hi: "Hallo {recipientName},",
    hello: "Hallo,",
    note: "Notiz: {note}",
    legalChecks: {
      one: "{count} gesetzliche Prüfung.",
      other: "{count} gesetzliche Prüfungen.",
    },
    n1ThingNeedsDoingToday: "1 Sache ist heute zu erledigen",
    thingsNeedDoingToday: "{count} Sachen sind heute zu erledigen",
    youToldUsHasAphaRegistration:
      "Du hast angegeben, dass {nurseryName} die APHA-Registriernummer {registrationNumber} hat.",
    records: {
      one: "{count} Eintrag",
      other: "{count} Einträge",
    },
    onOrViaTheDefraPlant:
      "{reportToAphaStraight}: {n03001000313} oder über das Defra Plant Health Portal.",
    recordWhoContactedAphaAndAny:
      "Halte auf der Seite Pflanzengesundheit der Schale fest, wer die APHA verständigt hat und welche Vorgangsnummer es gibt.",
    usingTraceABatchAndThe:
      "{checkWhereRelatedPla}, mit „Charge verfolgen“ und der Sperrkarte.",
    ifYouSuspectANotifiableOr:
      "Bei Verdacht auf einen meldepflichtigen Schädling oder eine meldepflichtige Krankheit (also etwas Ernstes, das du gesetzlich melden musst) halte die Pflanzen getrennt.",
    doNotMoveSellOrTreat:
      "Ohne Anweisung der APHA dürfen sie nicht umgestellt, verkauft oder behandelt werden.",
    contactAphaOn: "Ruf die APHA an: {n03001000313}.",
  },
  register: {
    helpTopic: "das Pflanzengesundheitsregister",
    helpText:
      "Das ist das Pflanzengesundheitsregister der Gärtnerei für Kontrollen der APHA in England und Wales. Es fasst ausgestellte und erhaltene Pflanzenpässe und erfasste Kontrollen zusammen und wird mindestens drei Jahre aufbewahrt.",
    printShort: "Drucken",
    printWideSuffix: "das Register",
    loadError:
      "Das Register konnte gerade nicht geholt werden. Bitte versuch es in einer Minute noch einmal.",
    dateOrderError: "Der erste Tag darf nicht nach dem letzten liegen.",
    loading: "Pflanzengesundheitsregister wird geladen…",
    activeGrowthConfirmed: "{rule} Aktives Wachstum wurde bestätigt.",
    operatorAria: "Betriebsregistrierung",
    operatorKicker: "Registrierter Betrieb (APHA)",
    operatorHelpTopic: "Betriebsregistrierung bei der APHA",
    regNumberNotRecorded: "Registriernummer nicht erfasst",
    status: {
      regMissing: "Registriernummer fehlt",
      authUnconfirmed: "Zulassung nicht bestätigt",
      renewalNotRecorded: "Verlängerungsdatum nicht erfasst",
      renewalOverdue: "Verlängerung der Zulassung überfällig",
      renewalDueSoon: "Verlängerung bald fällig",
      authorised: "Zulassung erfasst",
    },
    presets: {
      threeYears: "Letzte 3 Jahre",
      thisYear: "Dieses Jahr",
      ninetyDays: "Letzte 90 Tage",
    },
    operatorSentences: {
      theNursery: "Die Gärtnerei",
      registered:
        "Du hast angegeben, dass {who} als Betrieb für Pflanzengesundheit mit der Nummer {number} registriert ist.",
      regMissing:
        "Die Registriernummer für Pflanzengesundheit von {who} ist noch nicht erfasst. Bitte trag sie unter Einstellungen, Gärtnereidaten ein.",
      authUnconfirmed:
        "Du hast die APHA-Zulassung zum Ausstellen britischer Pflanzenpässe noch nicht bestätigt. Bestätige sie unter Einstellungen, Gärtnereidaten, sobald die APHA dich zugelassen hat.",
      renewsOn:
        "Du hast angegeben, dass die Zulassung für Pflanzenpässe am {day} verlängert wird.",
      renewalMissing:
        "Wann die Zulassung für Pflanzenpässe verlängert wird, ist noch nicht erfasst. Bitte trag das Datum unter Einstellungen, Gärtnereidaten ein.",
    },
    examinationKind: {
      passport: "Vor dem Ausstellen eines Passes",
      holdPlaced: "Pflanzengesundheitssperre",
      holdCleared: "Pflanzengesundheitssperre aufgehoben",
      holdMistake: "Sperre irrtümlich erfasst",
      aphaReported: "Der APHA gemeldet",
      healthCheck: "Pflanzengesundheitskontrolle",
    },
    spanSentence:
      "Das zeigt, was von {from} bis {to} ausgestellt, erhalten und kontrolliert wurde. Ausgestellte und erhaltene Pässe müssen drei Jahre aufbewahrt werden. So weit reicht die Ansicht zurück, wenn du die Daten nicht änderst.",
    receivedStatus: {
      Held: "Aufbewahrt",
      UsedUp: "Verbraucht",
      NoLongerValid: "Nicht mehr gültig",
    },
    counts: {
      passports: {
        zero: "keine Pässe",
        one: "1 Pass",
        other: "{count} Pässe",
      },
      passportsInDates: {
        zero: "keine Pässe in diesem Zeitraum",
        one: "1 Pass in diesem Zeitraum",
        other: "{count} Pässe in diesem Zeitraum",
      },
      examinations: {
        zero: "keine Kontrollen",
        one: "1 Kontrolle",
        other: "{count} Kontrollen",
      },
      examinationsInDates: {
        zero: "keine Kontrollen in diesem Zeitraum",
        one: "1 Kontrolle in diesem Zeitraum",
        other: "{count} Kontrollen in diesem Zeitraum",
      },
      certificates: {
        zero: "keine Zeugnisse",
        one: "1 Zeugnis",
        other: "{count} Zeugnisse",
      },
    },
    quickDateRangesAria: "Zeiträume zur Schnellauswahl",
    traceBatch: "Charge verfolgen",
    treatmentsList: "Behandlungsliste",
    hideDates: "Daten ausblenden",
    chooseOtherDates: "Zeitraum wählen",
    from: "Von",
    to: "Bis",
    showDates: "Diese Daten anzeigen",
    summaryAria: "Überblick über das Register",
    passportsIssued: "Ausgestellte Pässe",
    passportsReceived: "Erhaltene Pässe",
    examinations: "Kontrollen",
    issuedHelpTopic: "ausgestellte Pflanzenpässe",
    receivedHelpTopic: "erhaltene Pflanzenpässe",
    downloadCsv: "Als Tabelle herunterladen (CSV)",
    noIssuedTitle: "In diesem Zeitraum wurden keine Pässe ausgestellt.",
    noIssuedBody:
      "Pässe, die du für eine Schale oder Lieferung ausstellst, erscheinen hier.",
    openConsignments: "Lieferungen öffnen",
    issuedCardHead: "{qty} an {to}",
    notUsedBadge: "Nicht verwendet",
    markedNotUsedPlain: "Am {day} als nicht verwendet markiert: {reason}",
    markedNotUsedBy: "Am {day} von {by} als nicht verwendet markiert: {reason}",
    notUsedShort: "Nicht verwendet ({day}): {reason}",
    sentDay: "Gesendet {day}",
    consignmentPackage: "Lieferung {consignment}, Paket {pack}",
    examinedBy: "Kontrolliert {at} von {by}: {findings}",
    boughtFromPlain: "Gekauft bei {supplier}",
    boughtFromWithCodes: "Gekauft von {supplier}, Pass {codes}",
    passportCodes: "Pass {codes}",
    traceBatchCode: "Charge {code} verfolgen",
    inSeedStore: "Im Saatgutlager",
    seedStore: "Saatgutlager",
    noReceivedTitle: "In diesem Zeitraum wurden keine Pässe erhalten.",
    noReceivedBody:
      "Erfasse den Pflanzenpass eines Lieferanten an der Schale oder im Saatgutlager, wenn zugekaufte Pflanzen oder geregeltes Saatgut ankommen.",
    receivedCardHead: "Von {supplier}",
    receivedStatusBy: "{status}. Erfasst von {by}.",
    recordedBy: "Erfasst von {by}",
    registrationNumber: "Registrierung {number}",
    phytoHeading: "Pflanzengesundheitszeugnisse (Direktimporte)",
    phytoNote:
      "Pflanzengesundheitszeugnisse für Direktimporte, für Kontrollen der APHA zusammen mit den erhaltenen Pässen aufbewahrt. Das sind Zeugnisse, keine britischen Pflanzenpässe.",
    phytoCardHead: "Pflanzengesundheitszeugnis {number}",
    phytoFromOrigin: "Von {supplier} · Herkunft {origin}",
    phytoOrigin: "Herkunft {origin}",
    holdsLabel: "Pflanzengesundheitssperren",
    holdsHelpTopic: "Pflanzengesundheitssperren",
    noExamsTitle: "In diesem Zeitraum wurden keine Kontrollen erfasst.",
    noExamsBody:
      "Du kannst einen ganzen Tisch oder Bereich zusammen prüfen oder eine Kontrolle auf der Seite einer Schale erfassen.",
    examCardHeadTray: "{at}, Schale {code}",
    by: "Von {examinedBy}",
    batchesInTheTray: "{kind}. Chargen in der Schale: {batchCodes}.",
  },
  treatments: {
    title: "Behandlungsliste",
    helpTopic: "Aufzeichnungen zu Pflanzenschutzmitteln",
    helpText:
      "Im Vereinigten Königreich müssen Aufzeichnungen über Pflanzenschutzmittel mindestens drei Jahre aufbewahrt werden (Verordnung 1107/2009, Artikel 67). Die Pflanzen in jeder behandelten Schale werden automatisch erfasst. Hortiplanner prüft weder Zulassungen von Mitteln noch Sachkundenachweise oder die Lagerung von Chemikalien.",
    loadError:
      "Die Behandlungen konnten gerade nicht geladen werden. Bitte versuch es gleich noch einmal.",
    print: "Drucken",
    loading: "Behandlungen werden geladen…",
    showing: {
      zero: "Keine Behandlungen.",
      one: "1 Behandlung.",
      other: "{count} Behandlungen.",
    },
    empty: "In diesem Zeitraum wurden keine Behandlungen erfasst.",
    noCropRecorded: "Keine Kultur erfasst",
    dose: "Dosis: {dose}",
    area: "Bereich: {area}",
    mapp: "MAPP: {mapp}",
    inspectorInstruction: "Anweisung des Kontrolleurs: {summary}",
    columns: {
      dateAndTime: "Datum und Uhrzeit",
      tray: "Schale",
      crop: "Kultur",
      product: "Mittel",
      mappNumber: "MAPP-Nummer",
      dose: "Aufwandmenge",
      areaTreated: "Behandelte Fläche",
      recordedBy: "Erfasst von",
      inspectorInstruction: "Anweisung des Kontrolleurs",
    },
    hideTheDates: "Daten ausblenden",
    from: "Von",
    to: "Bis",
  },
  consignments: {
    title: "Lieferungen",
    helpTopic: "Lieferungen",
    helpText:
      "Eine Lieferung ist eine Gruppe von Pflanzen, die zusammen rausgeht, verpackt in einem oder mehreren Paketen. Ein Paket an einen Betrieb oder für eine Bestellung, die online, telefonisch oder per Post kam, bekommt einen Pflanzenpass für den ganzen Inhalt.",
    sendPlants: "Pflanzen versenden",
    loadError:
      "Die Lieferungen konnten gerade nicht geladen werden. Bitte versuch es gleich noch einmal.",
    loading: "Lieferungen werden geladen…",
    crumbDetail: "Lieferung {number}",
    crumbNew: "Neue Lieferung",
    kinds: {
      TradeSale: {
        label: "An einen Betrieb",
        why: "Pflanzen, die an einen anderen Betrieb gehen, brauchen einen britischen Pflanzenpass.",
      },
      DistanceSale: {
        label: "Online, telefonisch oder per Post bestellt",
        why: "Pflanzen, die online, telefonisch oder per Post bestellt werden, brauchen einen britischen Pflanzenpass, auch wenn du sie selbst zu einem Hobbygärtner bringst.",
      },
      InPerson: {
        label: "Persönlich an Hobbygärtner",
        why: "Persönlich an Hobbygärtner verkaufte Pflanzen brauchen keinen Pass. Garten- und Landschaftsbauer, Gärtner, Läden, Gemeinden und gemeinnützige Vereine zählen als Betrieb, auch wenn sie abholen.",
      },
      OwnSite: {
        label: "An unseren anderen Standort",
        why: "Zwischen eigenen Standorten im Umkreis von 10 Meilen (16 km) unter derselben Registrierung ist kein Pass nötig. Über 10 Meilen brauchen die Pflanzen einen britischen Pflanzenpass.",
        whyOver:
          "Pflanzen, die mehr als 10 Meilen (16 km) zwischen eigenen Standorten oder an einen anderen registrierten Betrieb gehen, brauchen einen britischen Pflanzenpass.",
        whyWithin:
          "Zwischen eigenen Standorten im Umkreis von 10 Meilen (16 km) unter derselben Registrierung ist kein Pass nötig.",
        whyChoose:
          "Wähle, ob die Standorte höchstens 10 Meilen (16 km) auseinander unter derselben Registrierung liegen oder weiter.",
      },
    },
    problems: {
      invoiceCancelled:
        "Diese Rechnung wurde storniert, deshalb können die Pflanzen sie nicht mehr für einen Pass nutzen.",
      idInUse:
        "Mit diesem Formular wurde schon etwas anderes erfasst. Bitte fang ein neues an.",
      tooMany:
        "In einer der Schalen sind nicht mehr so viele Pflanzen. Bitte prüfe die Zahlen.",
      plantHealthHold:
        "Für mindestens eine Schale in dieser Lieferung gilt eine Pflanzengesundheitssperre. Halte sie getrennt und verständige die APHA, bevor du sie bewegst oder verkaufst.",
      authorisationUnconfirmed:
        "Bestätige, dass deine Zulassung für Pflanzengesundheit heute gültig ist, bevor du diesen Pass ausstellst.",
      missingReceivedPassportUnconfirmed:
        "Für diese Pflanzen ist kein Pass eines Lieferanten erfasst. Setz zur Bestätigung ein Häkchen, bevor du ausstellst.",
      noActivePassport:
        "Auf diesem Paket gibt es keinen aktiven Pass mehr, den du als nicht verwendet markieren kannst.",
      notExamined:
        "Kontrolliere zuerst die Pflanzen in diesem Paket und setz dafür ein Häkchen.",
      sentInPast:
        "Ein Pflanzenpass muss mit den Pflanzen mitgehen. Nach dem Versandtag lässt er sich deshalb nicht mehr erstellen. Frag deinen Pflanzengesundheitskontrolleur, was zu tun ist, oder berichtige das Versanddatum, falls es falsch war.",
      notLate:
        "Nachträgliche Notizen gibt es nur für Lieferungen, die früher ohne Pflanzenpass rausgegangen sind.",
      notSent:
        "Diese Pflanzen sind schon als nie versendet markiert. Die Lieferung lässt sich nicht mehr ändern und bekommt keinen Pass.",
      alreadyNotSent: "Diese Lieferung ist schon als nie versendet markiert.",
      issued:
        "Für diese Lieferung wurde ein Pass ausgestellt, deshalb lässt sie sich nicht entfernen. Sie muss in deinen Unterlagen bleiben.",
      dateWithPassport:
        "Diese Pflanzen haben einen Pass. Wähle deshalb einen Tag zwischen dem Ausstellungstag und heute.",
      alreadySent:
        "Der Versandtag dieser Pflanzen ist vorbei, deshalb lässt sich ihr Pass nicht mehr als nicht verwendet markieren. Wenn sie nie rausgegangen sind, öffne die Lieferung und tippe auf „Diese Pflanzen sind nie abgegangen“.",
      reasonNeeded:
        "Gib an, warum die Pflanzen nicht rausgegangen sind. Der Pass wird mit diesem Grund aufbewahrt.",
      previewChanged:
        "Die Angaben im Pass haben sich geändert. Sieh dir die Vorschau noch einmal an, bevor du ihn ausstellst.",
      cannotIssue:
        "Eine der Schalen in diesem Paket kann noch keinen Pass bekommen. Öffne den Pflanzenpass der Schale, um zu sehen, was fehlt, zum Beispiel die Registriernummer der Gärtnerei.",
      badRequest:
        "Gib an, an wen die Pflanzen gehen, und leg in jedes Paket mindestens eine Schale.",
      generic: "Das konnte nicht erfasst werden. Bitte versuch es noch einmal.",
    },
    recipientMismatchOne:
      "Rechnung {invoices} geht an {customers}, nicht an {recipient}. Prüfe den Empfänger, wenn das keine Lieferung an Dritte ist.",
    recipientMismatchMany:
      "Die Rechnungen {invoices} gehen an {customers}, nicht an {recipient}. Prüfe den Empfänger, wenn das keine Lieferung an Dritte ist.",
    chosenRecipientFallback: "den gewählten Empfänger",
    multipleCustomersWarning:
      "Diese Rechnungszeilen gehören verschiedenen Kunden ({customers}). Prüfe das vor dem Erfassen, wenn sie nicht in dieselbe Lieferung gehören.",
    latePassportNotice:
      "Diese Pflanzen gingen am {date} raus. Ein Pflanzenpass muss mitgehen und lässt sich jetzt nicht mehr erstellen. Frag deinen Pflanzengesundheitskontrolleur, was zu tun ist.",
    blocked: {
      ownSiteDistance:
        "Wähle zuerst, ob die Standorte höchstens oder mehr als 10 Meilen (16 km) auseinanderliegen.",
      homeGardener:
        "Setz oben das Häkchen, dass dieser Kunde mit USt-IdNr. für den eigenen Garten kauft, oder wähle „An einen Betrieb“.",
      recipient:
        "Wähle zuerst einen Kunden oder gib ein, an wen die Pflanzen gehen.",
      overdrawn:
        "Verringere zuerst die Mengen, die größer sind als der Bestand der Schalen.",
      packages:
        "Wähle zuerst für jedes Paket eine Schale und mindestens 1 Pflanze.",
    },
    notFound: "Diese Lieferung wurde nicht gefunden.",
    detailLoadError:
      "Diese Lieferung konnte gerade nicht geladen werden. Bitte versuch es noch einmal.",
    previewLoadError:
      "Die Vorschau des Passes konnte nicht geladen werden. Bitte versuch es noch einmal.",
    sentOnSaveError:
      "Das Versanddatum konnte nicht geändert werden. Bitte versuch es noch einmal.",
    notSentSaveError:
      "Das konnte gerade nicht gespeichert werden. Bitte versuch es in Kürze noch einmal.",
    lateActionRequired:
      "Bitte schreib auf, was wegen des fehlenden Passes unternommen wurde.",
    lateActionSaveError:
      "Deine Notiz konnte gerade nicht gespeichert werden. Bitte versuch es noch einmal.",
    confirmRemove:
      "Lieferung {number} entfernen? Mach das nur, wenn sie irrtümlich erfasst wurde.",
    trayWords: "{code} · {plant} · {qty} vorhanden",
    trayWordsWithPlace: "{code} · {plant} · {qty} vorhanden · {place}",
    packagesCount: {
      one: "1 Paket",
      other: "{count} Pakete",
    },
    passportsToIssueCount: {
      one: "1 Pass auszustellen",
      other: "{count} Pässe auszustellen",
    },
    backToConsignments: "Zurück zu den Lieferungen",
    detailSummary: "{kind}: {sentTo}, {day}",
    neverSentAria: "Pflanzen nie versendet",
    neverSentHeading: "Diese Pflanzen haben die Gärtnerei nicht verlassen",
    lateNoteAria: "Erfasste Notiz zum verspäteten Pass",
    lateNoteHeading: "Notiz zum verspäteten Pass erfasst für {day}",
    pastGapAria: "Pflanzenpass fehlt",
    pastGapRecordedOn: "Frühere Lücke erfasst am {day}",
    recordedByAt: "Erfasst von {by}, {at}.",
    recordedByOnly: "Erfasst von {by}.",
    recordedAtOnly: "Erfasst {at}.",
    hideDateChange: "Datumsänderung ausblenden",
    correctDateSent: "Versanddatum berichtigen",
    changeDateSent: "Versanddatum ändern",
    updateWhatWasDone: "Unternommenes aktualisieren",
    recordWhatWasDone: "Unternommenes erfassen",
    correctDateSentHint:
      "Wähle den Tag, an dem die Pflanzen wirklich rausgehen. Das alte Datum bleibt in deinen Unterlagen.",
    dateWithPassportHint:
      "Der Pass wurde am {day} ausgestellt. Wähle deshalb einen Tag zwischen diesem und heute. Das alte Datum bleibt in deinen Unterlagen.",
    dateReasonLabel: "Warum änderst du es? (optional)",
    dateReasonPlaceholder: "Der Kurier kam einen Tag später",
    dateChangesHeading: "Änderungen am Versanddatum",
    dateChanged: "{by} hat es von {before} auf {after} geändert, {at}.",
    changeReason: "Grund: {reason}",
    saveDateSent: "Versanddatum speichern",
    actionDateLabel: "Datum der Maßnahme",
    whatWasDoneLabel: "Was wurde unternommen?",
    whatWasDonePlaceholder:
      "Mit dem APHA-Kontrolleur gesprochen, Charge verfolgt und den Kunden verständigt.",
    saveWhatWasDone: "Unternommenes speichern",
    packageHeading: "Paket {number}",
    lineDetailPlain: "Charge {code}, aus {tray}",
    lineDetailInvoice:
      "Charge {code}, aus {tray}, verkauft mit Rechnung {invoice}",
    lineDetailInvoiceCustomer:
      "Charge {code}, aus {tray}, verkauft mit Rechnung {invoice} ({customer})",
    propagatingWarningDetail:
      "Vermehrungsmaterial von Zierpflanzen (auch Samen, Jungpflanzen, Stecklinge und Topfjungpflanzen) und bestimmtes Vermehrungsmaterial von Obst und Gemüse braucht zusätzlich ein eigenes Lieferantendokument. Ein Pflanzenpass ersetzt es nicht.",
    passportCaption: "Pass für Paket {number}",
    passportPreviewCaption: "Vorschau des Passes für Paket {number}",
    issuedOn: "Ausgestellt {day}",
    printPassport: "Pass drucken",
    markNotUsed: "Als nicht verwendet markieren",
    voidReasonLabel: "Warum wurde dieser Pass nicht verwendet?",
    voidReasonPlaceholder: "Vor dem Versand falschen Kunden gewählt",
    voidDateLabel: "Datum",
    voidKeepNote:
      "Der Pass bleibt mit dem Vermerk „Nicht verwendet“ im Register. Die Pflanzen sind wieder frei für einen neuen Pass.",
    saveAsNotUsed: "Als nicht verwendet speichern",
    voidReasonRequired:
      "Gib vor dem Speichern an, warum dieser Pass nicht verwendet wurde.",
    activeGrowthCheck:
      "Diese Pflanzen wachsen hier ohne Unterbrechung seit mindestens zwei Wochen unter Glas oder Folie oder seit vier Wochen im Freien. Wenn du dir nicht sicher bist, lass das leer. Dann zeigt der Pass das Land, aus dem sie kamen.",
    loadingPreview: "Passvorschau wird geladen…",
    refreshPreview: "Passvorschau aktualisieren",
    previewPassport: "Pass-Vorschau ansehen",
    confirmMissingReceivedPassport:
      "Mir ist klar, dass kein Lieferantenpass erfasst ist. Ich möchte diesen Pass trotzdem ausstellen.",
    confirmAuthorisation:
      "Ich bestätige, dass unsere Pflanzengesundheitszulassung heute gültig ist.",
    confirmExamined:
      "Ich habe die Pflanzen in diesem Paket gerade kontrolliert und sie sind versandfähig",
    findingsLabel: "Aufgefallen ist (optional)",
    findingsPlaceholder: "Keine Schädlinge oder Krankheiten gesehen",
    checkPreviewFirst:
      "Prüfe zuerst die Vorschau. Ein ausgestellter Pass lässt sich nicht mehr ändern.",
    issueBlockedPreview:
      "Behebe zuerst die Passprobleme oben und aktualisiere die Vorschau.",
    issueBlockedAuth:
      "Kreuze das Kästchen oben an, um zu bestätigen, dass eure Pflanzengesundheitszulassung gültig ist.",
    issueBlockedMissingReceived:
      "Kreuze das Kästchen oben an, um die Ausstellung ohne erhaltenen Lieferantenpass zu bestätigen.",
    issueBlockedExamined:
      "Kreuze das Kästchen oben an, um zu bestätigen, dass du die Pflanzen in diesem Paket kontrolliert hast.",
    issuePassportButton: "Pass ausstellen",
    onePassportFootnote:
      "Ein Pass gilt für jedes Paket: einmal Teil B, danach für jede Charge botanischer Name, Code und Ursprung zusammen. Die Kontrolle wird bei jeder Schale mit deinem Namen erfasst.",
    plantsNeverWentButton: "Diese Pflanzen sind nie abgegangen",
    removeConsignment: "Diese Lieferung entfernen",
    dateSentLabel: "Versanddatum",
    notSentConfirmBody:
      "Kennzeichne diese Lieferung als nie verschickt, dann zählt sie nicht mehr als verschickt oder ohne Pass. Als nicht verwendet gekennzeichnete Pässe bleiben im Pflanzengesundheitsregister.",
    notSentWithPassportBody:
      "Diese Lieferung zählt dann nicht mehr als verschickt. Ihre Pässe werden mit dem heutigen Datum und deinem Grund als nicht verwendet markiert und bleiben im Pflanzengesundheitsregister.",
    notSentReasonLabel: "Warum sind sie nicht abgegangen? (optional)",
    notSentReasonNeededLabel: "Warum sind sie nicht abgegangen?",
    notSentReasonPlaceholder: "Kunde hat vor dem Versand storniert",
    confirmPlantsNeverWent: "Bestätigen: Pflanzen nie abgegangen",
    propagatingWarningNew:
      "Handelt es sich um Vermehrungsmaterial von Zierpflanzen (auch Samen, Plugs, Stecklinge oder Jungpflanzen) oder um bestimmtes Vermehrungsmaterial von Obst oder Gemüse, erstelle ein eigenes Lieferantendokument, das mitgeschickt wird. Ein Pass ersetzt es nicht.",
    howAreTheyGoing: "Wie werden sie transportiert?",
    withinTenMiles: "Bis 10 Meilen (16 km, gleiche Registrierung)",
    overTenMiles: "Über 10 Meilen (16 km, oder andere Registrierung)",
    passportNeededLead: "Ein Pass ist nötig.",
    noPassportNeededLead: "Kein Pass nötig.",
    customersLoadError:
      "Die Kundenliste konnte gerade nicht geladen werden. Du kannst trotzdem eintippen, an wen die Pflanzen gehen, oder es noch einmal versuchen.",
    goingTo: "Geht an",
    notOnCustomerList: "Jemand, der nicht auf der Kundenliste steht",
    recipientNameLabel: "Name",
    recipientNamePlaceholder: "An wen die Pflanzen gehen",
    vatCustomerNotice:
      "{name} hat eine USt-IdNr. ({vat}), ist also vermutlich ein Betrieb. Pflanzen für einen Betrieb brauchen einen britischen Pflanzenpass, auch wenn sie selbst abgeholt werden.",
    confirmHomeGardener:
      "Ich bestätige, dass diese Pflanzen für den eigenen Garten einer Privatperson sind, nicht für einen Betrieb, Landschaftsgärtner, Laden, eine Gemeinde oder einen gemeinnützigen Verein.",
    goingOn: "Versand am",
    notesOptional: "Notizen (freiwillig)",
    notesPlaceholder: "Kurier, Bestellnummer…",
    bothStockAndInvoicedFailed:
      "Schalen und bereits berechnete Pflanzen konnten gerade nicht geladen werden, deshalb kannst du noch keine Pflanzen zum Versenden auswählen. Bitte versuche es noch einmal.",
    stockLoadFailed:
      "Die Schalen konnten gerade nicht geladen werden, deshalb kannst du noch keine Pflanzen zum Versenden auswählen. Bitte versuche es noch einmal.",
    invoicedLoadFailed:
      "Bereits berechnete Pflanzen konnten gerade nicht geladen werden. Bitte versuche es noch einmal, falls du sie brauchst.",
    doesntTakeOffTray:
      "Pflanzen können aus den Schalen kommen oder von einer Kundenrechnung, wenn sie schon berechnet sind. Eine erfasste Lieferung nimmt keine Pflanzen aus der Schale. Tippe dafür bei der Schale auf „Verkauft“ oder wähle die Schale auf einer Kundenrechnung.",
    noCountedTrays:
      "Es gibt keine gezählten Schalen, aus denen du versenden kannst.",
    trayLabel: "Schale",
    chooseOption: "Auswählen…",
    inTraysGroup: "In den Schalen",
    alreadyInvoicedGroup: "Schon berechnet",
    plantsLabel: "Pflanzen",
    removeTray: "Diese Schale entfernen",
    overdrawnError:
      "Diese Schale enthält {holds}, weniger als für alle Pakete zusammen verlangt.",
    addAnotherTray: "Weitere Schale hinzufügen",
    removePackage: "Dieses Paket entfernen",
    addAnotherPackage: "Weiteres Paket hinzufügen",
    recordConsignment: "Lieferung erfassen",
    searchLabel: "Lieferungen suchen",
    searchPlaceholder: "Kunde oder Nummer",
    pastGapsHeading: "Frühere Lücken",
    pastGapsIntro:
      "Lieferungen, die ohne Pflanzenpass abgegangen sind und für die eine Maßnahme erfasst ist. Sie bleiben im Verlauf und werden nie gelöscht.",
    actionRecordedOn: "Maßnahme erfasst am {day}",
    notSentHeading: "Pflanzen, die nie abgegangen sind",
    notSentIntro:
      "Lieferungen, die vor dem Versand storniert wurden. Sie zählen nicht als verschickt, und als nicht verwendet gekennzeichnete Pässe bleiben im Pflanzengesundheitsregister.",
    plantsNeverWentTag: "Pflanzen nie abgegangen",
    emptyTitle: "Es gibt noch keine Lieferungen.",
    emptyBody:
      "Erfasse eine Lieferung, wenn du Pflanzen an einen Betrieb oder per Post verschickst, damit du die UK Plant Passports ausstellen kannst.",
    recordFirstConsignment: "Erste Lieferung erfassen",
    noSearchMatches: "Keine Lieferung passt zu dieser Suche.",
    recordedOnByThisConsignmentNo:
      "Erfasst am {notSentAt} von {notSentBy}: {notSentReason} Diese Lieferung zählt nicht mehr als verschickt oder ohne Pass.",
    recordedOnByThisConsignmentNo2:
      "Erfasst am {notSentAt} von {notSentBy}. Diese Lieferung zählt nicht mehr als verschickt oder ohne Pass.",
    recordedOnThisConsignmentNoLonger:
      "Erfasst am {notSentAt}: {notSentReason} Diese Lieferung zählt nicht mehr als verschickt oder ohne Pass.",
    recordedOnThisConsignmentNoLonger2:
      "Erfasst am {notSentAt}. Diese Lieferung zählt nicht mehr als verschickt oder ohne Pass.",
    anyPassportsMarkedNotUsedStay:
      "Als nicht verwendet gekennzeichnete Pässe bleiben im Pflanzengesundheitsregister.",
    recorded: "Erfasst.",
    notUsed: "Nicht verwendet",
    passportIssuedMarkedNotUsedOn:
      "{notUsed}: Pass ausgestellt am {issuedOn}, als nicht verwendet gekennzeichnet am {voidedOn} ({voidReason}).",
    passportIssuedMarkedNotUsedOn2:
      "{notUsed}: Pass ausgestellt am {issuedOn}, als nicht verwendet gekennzeichnet am {voidedOn}.",
    passportIssued: "{notUsed}: Pass ausgestellt am {issuedOn} ({voidReason}).",
    passportIssued2: "{notUsed}: Pass ausgestellt am {issuedOn}.",
    ukPlantPassportsCoverGreatBritain:
      "Britische Pflanzenpässe gelten nur für Großbritannien.",
    sendingPlantsToNorthernIrelandNeeds:
      "Für Pflanzen nach Nordirland brauchst du ein nordirisches Pflanzengesundheitsetikett (NIPHL) oder ein Pflanzengesundheitszeugnis. Diese Adresse oder Notiz sieht nach einer nordirischen Postleitzahl (BT) aus.",
    sendingPlantsToNorthernIrelandNeeds2:
      "Für Pflanzen nach Nordirland brauchst du ein nordirisches Pflanzengesundheitsetikett (NIPHL) oder ein Pflanzengesundheitszeugnis.",
    invoice: "Rechnung {invoiceNumber}",
    wentWithoutAPassport: "Ohne Pass verschickt",
    passportsIssued: "Pässe ausgestellt",
  },
  passports: {
    problems: {
      notExamined:
        "Kontrolliere zuerst die Pflanzen und kreuze an, dass du es getan hast.",
      authorisationUnconfirmed:
        "Bestätige, dass deine Zulassung für Pflanzengesundheit heute gültig ist, bevor du diesen Pass ausstellst.",
      missingReceivedPassportUnconfirmed:
        "Für diese Pflanzen ist kein Lieferantenpass erfasst. Kreuze vor dem Ausstellen das Kästchen oben zur Bestätigung an.",
      alreadyVoided:
        "Dieser Pass ist bereits als nicht verwendet gekennzeichnet.",
      tooMany:
        "So viele sind jetzt nicht mehr in dieser Schale. Prüfe die Zahl.",
      changed:
        "Teil D hat sich seit dem Öffnen geändert, deshalb wurde nichts ausgestellt. Prüfe den Pass oben und stelle ihn dann aus.",
      cannotIssue:
        "Etwas verhindert, dass dieser Pass ausgestellt wird. Öffne ihn noch einmal, um zu sehen, was es ist.",
      badRequest:
        "Bitte gib an, wohin die Pflanzen gehen, in weniger als 200 Zeichen.",
      generic:
        "Das konnte nicht ausgestellt werden. Bitte versuche es noch einmal.",
    },
    hints: {
      blocked: "Ergänze zuerst, was oben fehlt.",
      needIssuedTo: "gib an, wohin die Pflanzen gehen",
      needExamined: "kreuze an, dass du sie kontrolliert hast",
      needAuthorisation: "bestätige, dass eure Zulassung gültig ist",
      needMissingReceived:
        "bestätige, dass du ohne erhaltenen Pass ausstellen willst",
      toIssue: "Zum Ausstellen: {steps}.",
      range: "Er kann für 1 bis {available} Pflanzen gelten.",
    },
    issueHeading: "Hier ausgestellte Pässe",
    draftLoadError:
      "Die Passangaben konnten gerade nicht geladen werden. Bitte versuche es noch einmal.",
    saleFailedAfterPassport:
      "Der Pass wurde ausgestellt, aber der Verkauf aus der Schale konnte nicht erfasst werden. Bitte erfasse den Verkauf separat.",
    issueNetworkError:
      "Das konnte nicht ausgestellt werden. Prüfe die Verbindung und versuche es noch einmal.",
    previewCaption: "Der Pass, der ausgestellt wird",
    confirmActiveGrowth:
      "Ich bestätige, dass diese Pflanzen im oben beschriebenen Zeitraum im aktiven Wachstum waren. Nicht ankreuzen, um das ursprüngliche Land zu behalten.",
    xylellaUncheckedCaution:
      "Niemand hat angegeben, ob diese Pflanze ein Xylella-Wirt ist, deshalb wird sie wie einer behandelt. Prüfe das unter Pflanzen.",
    howManyLabel: "Für wie viele Pflanzen er gilt",
    overMaxMessage:
      "Hier sind nur {available}. Gib eine Zahl von 1 bis {available} ein oder zähle die Schale.",
    trayHas: "Diese Schale hat {available}.",
    goingTo: "Geht an",
    goingToPlaceholder: "Der Betrieb, an den die Pflanzen gehen",
    confirmExamined:
      "Ich habe diese Pflanzen gerade kontrolliert und sie sind versandfähig",
    previewFootnote:
      "Prüfe zuerst die Vorschau oben. Ein ausgestellter Pass lässt sich nicht mehr ändern, und die Kontrolle wird bei der Schale mit deinem Namen erfasst.",
    loadBothError:
      "Die Angaben zum Pflanzenpass konnten gerade nicht geladen werden. Bitte versuche es gleich noch einmal.",
    loadDraftError:
      "Die Angaben für einen neuen Pass konnten gerade nicht geprüft werden, deshalb kann noch kein Pass ausgestellt werden. Bitte versuche es noch einmal.",
    loadIssuedError:
      "Bereits ausgestellte Pässe konnten gerade nicht geladen werden. Bitte versuche es noch einmal.",
    issueStartButton: "Pass ausstellen",
    checkingCanIssue: "Es wird geprüft, ob ein Pass ausgestellt werden kann…",
    voidReasonPlaceholder: "Falscher Kunde oder Pflanzen nicht abgegangen",
    voidKeepNote:
      "Der Pass bleibt als „Nicht verwendet“ in deinem Register und wird nie gelöscht.",
    noneIssuedYet: "Für diese Pflanzen wurden noch keine Pässe ausgestellt.",
    screenTitle: "Pflanzenpässe",
    receivedHeading: "Mit den Pflanzen erhalten",
    receivedLoadError:
      "Erhaltene Pässe konnten gerade nicht geladen werden. Bitte versuche es noch einmal.",
    prefillError:
      "Die Passangaben konnten gerade nicht vorausgefüllt werden. Du kannst sie trotzdem vom Etikett abtippen.",
    savedAskedNote:
      "Gespeichert, wann du beim Lieferanten nachgefragt hast. Erfasse den Pass hier, sobald er da ist.",
    savedPhytoNote: "Pflanzengesundheitszeugnis {number} gespeichert.",
    certificate: {
      correct: "Dieses Zeugnis berichtigen",
      reasonLabel: "Warum änderst du es?",
      reasonPlaceholder: "Die Nummer wurde falsch abgeschrieben",
      keptNote:
        "Das alte Zeugnis bleibt mit deinem Grund im Pflanzengesundheitsregister.",
      save: "Berichtigung speichern",
      remove: "Dieses Zeugnis entfernen",
      removeConfirm:
        "Dieses Zeugnis entfernen? Danach ist hier keines mehr eingetragen, bis du ein neues hinzufügst.",
      reasonNeeded: "Gib an, warum du dieses Zeugnis änderst oder entfernst.",
      alreadyRecorded:
        "Hier ist schon ein Zeugnis erfasst. Um es zu ändern, verfolge die Charge oder öffne die Samentüte und tippe dann auf „Dieses Zeugnis berichtigen“.",
      gone: "Dieses Zeugnis wurde schon entfernt.",
      changesHeading: "Geänderte oder entfernte Zeugnisse",
      replaced: "{by} hat Zeugnis {before} durch {after} ersetzt, {at}.",
      removed: "{by} hat Zeugnis {before} entfernt, {at}.",
    },
    askedValidationError:
      "Bitte prüfe das Datum, an dem du beim Lieferanten nachgefragt hast.",
    phytoValidationError:
      "Bitte gib Nummer und Datum des Pflanzengesundheitszeugnisses ein.",
    copiedConfirmError:
      "Kreuze das Kästchen an, um zu bestätigen, dass du diese Angaben vom Pflanzenpass-Etikett des Lieferanten abgeschrieben hast.",
    receivedSaveError: "Bitte prüfe das Datum und die Teile A, B und D.",
    statusUpdateError:
      "Dieser Pass konnte gerade nicht aktualisiert werden. Bitte versuche es noch einmal.",
    receivedQuestion: "War bei diesen Pflanzen ein Pflanzenpass dabei?",
    modeYes: "Ja, vom Etikett des Lieferanten abschreiben",
    modeAsked: "Nein, ich habe beim Lieferanten nachgefragt",
    modePhyto: "Kam mit einem Pflanzengesundheitszeugnis (Direktimport)",
    dateAsked: "Nachgefragt am",
    noteOptional: "Notiz (optional)",
    askedPlaceholder: "Lieferanten wegen Pass angemailt",
    phytoNumberLabel: "Nummer des Pflanzengesundheitszeugnisses",
    phytoDateLabel: "Datum des Zeugnisses",
    copyDirectlyNote:
      "Schreibe diese Angaben direkt vom Pflanzenpass-Etikett des Lieferanten ab. Teil B und Teil D werden nicht aus deinen Daten vorausgefüllt.",
    suppliersLoadError:
      "Die Lieferantenliste konnte gerade nicht geladen werden. Geh zurück und öffne die Pflanzenpässe noch einmal.",
    supplierLabel: "Lieferant",
    chooseSupplier: "Auswählen…",
    dateReceived: "Erhalten am",
    partALabel: "A: Botanischer Name",
    partBLabel: "B: Registriernummer (vom Etikett)",
    supplierHint:
      "In den gespeicherten Lieferantendaten steht {partB} (prüfe das Etikett).",
    partCLabel: "C: Rückverfolgungscode",
    partDLabel: "D: Ursprung (vom Etikett)",
    batchHint:
      "In den gespeicherten Chargendaten steht {partD} (prüfe das Etikett).",
    partELabel: "E (falls aufgedruckt)",
    copiedConfirmTick:
      "Ich habe das vom Pflanzenpass-Etikett des Lieferanten abgeschrieben",
    saveDateAsked: "Anfragedatum speichern",
    saveCertificate: "Zeugnis speichern",
    savePassport: "Pass speichern",
    copiedBlockedStatus:
      "Kreuze vor dem Speichern das Kästchen oben an, um zu bestätigen, dass du das vom Pflanzenpass-Etikett des Lieferanten abgeschrieben hast.",
    addReceivedButton: "Erhaltenen Pass hinzufügen",
    receivedCaption: "Pass erhalten von {supplier}",
    receivedSummaryTail: "von {supplier}, {day}",
    plantsChangedCaution:
      "Diese Pflanzen wurden seitdem umgetopft, deshalb gilt dieser Pass nicht mehr für sie. Stelle oben einen neuen aus, bevor du sie verkaufst, wo einer nötig ist.",
    noneReceivedYet: "Für diese Pflanzen sind keine erhaltenen Pässe erfasst.",
    seedFields: {
      boughtInAria: "Erhaltener Pflanzenpass",
      seedAria: "Pflanzenpass für Saatgut",
      boughtInIntro:
        "Suche auf dem Etikett oder Lieferschein der Pflanzen nach dem UK Plant Passport. Zugekaufte Pflanzen zum Anpflanzen brauchen in Großbritannien beim Transport einen Lieferantenpass.",
      seedIntro:
        "Suche auf der Samentüte oder in den Papieren des Lieferanten nach dem UK Plant Passport. Geregeltes Saatgut (zum Beispiel Tomate, Paprika, Chili, einjährige Sonnenblume, Zwiebel, Lauch, Erbse und Bohne) braucht in Großbritannien einen Lieferantenpass, wenn es zum Anpflanzen transportiert wird.",
      boughtInNeedSupplier:
        "Wähle unter „Herkunft“ den Lieferanten, damit der Pass mit ihm verknüpft werden kann.",
      seedNeedSupplier:
        "Wenn du dieses Saatgut gekauft hast, wähle unter „Herkunft“ den Lieferanten, damit der Pass mit ihm verknüpft werden kann.",
      addPlantsPassport: "Pass der Pflanzen hinzufügen",
      addSeedPassport: "Pass des Saatguts hinzufügen",
      addLaterHint:
        "Wenn du den Lieferantenpass gerade nicht zur Hand hast, kannst du ihn später bei den Pflanzenpässen der Schale oder unter „Fehlende Daten“ hinzufügen.",
      legend: "Was steht auf dem Pass?",
      plantsArrivedLabel: "Wann sind die Pflanzen angekommen?",
      seedArrivedLabel: "Wann ist das Saatgut angekommen?",
      partA: "Teil A, botanischer Name",
      partB: "Teil B, Registriernummer",
      partCBoughtIn: "Teil C, Rückverfolgungscode (falls angegeben)",
      partCSeed: "Teil C, Rückverfolgungscode",
      partD: "Teil D, zweistelliger Ursprungscode",
      partE: "Teil E, falls auf dem Pass",
      addLaterButton: "Pass später hinzufügen",
      checkPlantsLink: "Prüfen, welche Pflanzen einen Pass brauchen",
      checkSeedsLink: "Prüfen, welches Saatgut einen Pass braucht",
    },
  },
  resolve: {
    categories: {
      SeedBalanceUncertain: {
        label: "Restmengen",
        shortLabel: "Restmengen",
        help: "Ein Teil einer Tüte wurde ausgesät, ohne die Menge zu messen. Bestätige, was noch in der Tüte ist.",
      },
      SeedPlantUnmatched: {
        label: "Saatgut ohne Pflanze",
        shortLabel: "Saatgut ohne Pflanze",
        help: "Diese ausgesäten Samentüten sind noch keiner Pflanze auf deiner Pflanzenliste zugeordnet.",
      },
      SeedPassportMissing: {
        label: "Fehlende Pässe",
        shortLabel: "Pflanzenpässe",
        help: "Für diese zugekauften Pflanzen und das geregelte Saatgut muss für die Rückverfolgung durch die APHA ein erhaltener UK Plant Passport erfasst sein.",
      },
      TrayUncounted: {
        label: "Ungezählte Schalen",
        shortLabel: "Ungezählte Schalen",
        help: "Diese Sämlinge wachsen seit über drei Wochen, ohne dass sie gezählt wurden.",
      },
      BatchProvenanceGap: {
        label: "Woher die Chargen kommen",
        shortLabel: "Herkunft",
        help: "Bei diesen Chargen fehlt die Verknüpfung mit dem Saatgutlager, einem Lieferanten oder einer Lieferantenrechnung.",
      },
      BatchCostMissing: {
        label: "Fehlende Chargenkosten",
        shortLabel: "Chargenkosten",
        help: "Für diese Chargen sind noch keine Kosten für Saatgut oder Pflanzen erfasst.",
      },
      PlantBotanicalMissing: {
        label: "Botanische Namen",
        shortLabel: "Botanische Namen",
        help: "Diese gerade wachsenden Pflanzen brauchen für Teil A eines UK Plant Passport einen vollständigen botanischen Namen (Gattung und Art oder Gattung gefolgt von sp.).",
      },
      PlantXylellaUnchecked: {
        label: "Xylella-Prüfungen",
        shortLabel: "Xylella-Prüfungen",
        help: "Bestätige für jede aktive Pflanze, ob sie Xylella fastidiosa tragen kann. Das zählt bei Kontrollen durch die APHA und für die Ursprungsregeln beim Pflanzenpass.",
      },
    },
    presets: {
      halfFixed: "Halb voll (0,5)",
      threeQuartersFixed: "Drei Viertel übrig (0,75)",
      quarterFixed: "Ein Viertel übrig (0,25)",
      half: "Halb voll ({amount})",
      amountLeft: "{amount} übrig",
    },
    validation: {
      enterRemaining: "Gib ein, wie viel noch in der Tüte ist.",
      enterPositive: "Gib null oder eine positive Menge ein.",
      enterMinimum:
        "Gib null ein, wenn die Tüte leer ist, sonst mindestens 0,001.",
      mustBeLess:
        "Die Restmenge muss kleiner sein als die Menge vor der Aussaat.",
      minUsedEach:
        "Nach der verbrauchten Menge müssen für jede ungemessene Aussaat mindestens 0,001 übrig bleiben.",
      seedsPerPacket:
        "Gib eine ganze Zahl Samen pro Tüte ein oder lass das Feld leer.",
    },
    provenanceGap: {
      missingSeedStock:
        "Aus Samen gestartet, ohne eine Samentüte oder Rechnung zu verknüpfen.",
      missingSupplier:
        "Bei zugekauften Pflanzen fehlt die Verknüpfung mit Lieferant oder Rechnung.",
      missingInvoiceBoughtIn:
        "Zugekaufte Pflanzen sind noch mit keiner Lieferantenrechnung verknüpft.",
      missingInvoiceOther: "Noch mit keiner Lieferantenrechnung verknüpft.",
      missingOrigin: "Für UK Plant Passports fehlt das Ursprungsland.",
      fallback: "Lieferant oder Herkunft fehlt.",
    },
    stages: {
      Sown: "Ausgesät",
      Germinated: "Gekeimt",
      PrickedOut: "Pikiert",
      PottedOn: "Umgetopft",
      Ready: "Verkaufsfertig",
      Cuttings: "Stecklinge",
      BoughtIn: "Zugekauft",
      Growing: "Kulturführung",
    },
    batchDetail: {
      noStartNoTray: "Sie ist jetzt in keiner Schale.",
      noStartOneTray: "Sie ist in Schale {trays}.",
      noStartManyTrays: "Sie ist in den Schalen {trays}.",
      boughtInNoTray: "Sie kam am {day} an und ist jetzt in keiner Schale.",
      boughtInOneTray: "Sie kam am {day} an und ist in Schale {trays}.",
      boughtInManyTrays: "Sie kam am {day} an und ist in den Schalen {trays}.",
      cuttingsNoTray:
        "Die Stecklinge wurden am {day} geschnitten und sind jetzt in keiner Schale.",
      cuttingsOneTray:
        "Die Stecklinge wurden am {day} geschnitten und sind in Schale {trays}.",
      cuttingsManyTrays:
        "Die Stecklinge wurden am {day} geschnitten und sind in den Schalen {trays}.",
      sownNoTray: "Sie wurde am {day} ausgesät und ist jetzt in keiner Schale.",
      sownOneTray: "Sie wurde am {day} ausgesät und ist in Schale {trays}.",
      sownManyTrays:
        "Sie wurde am {day} ausgesät und ist in den Schalen {trays}.",
    },
    bulkEmptyError:
      "Eine der Samentüten konnte gerade nicht aktualisiert werden. Die Liste wird neu geladen.",
    loadError:
      "Die fehlenden Angaben konnten gerade nicht geladen werden. Bitte versuche es in einer Minute noch einmal.",
    fallbacks: {
      unmatchedSeedPacket: "Samentüte ohne Pflanze",
    },
    unmeasuredFallback:
      "Aus dieser Tüte wurde ausgesät, ohne die Menge zu messen.",
    alreadyUpdated:
      "Diese Samentüte wurde schon aktualisiert und steht deshalb nicht mehr auf der Liste.",
    balanceBadRequest:
      "Prüfe die Restmenge und die Samen pro Tüte und versuche es noch einmal.",
    balanceSaveError:
      "Diese Restmenge konnte gerade nicht gespeichert werden. Bitte versuche es in einer Minute noch einmal.",
    markedEmptyDone: "{label} ist als leer und aufgebraucht gekennzeichnet.",
    confirmDiscard:
      "Diese Samentüte als entsorgt kennzeichnen? Sie zählt dann nicht mehr als Saatgut, das du aussäen kannst.",
    discardError:
      "Diese Tüte konnte gerade nicht als entsorgt gekennzeichnet werden. Bitte versuche es noch einmal.",
    choosePlantFirst: "Wähle zuerst eine Pflanze aus deiner Liste.",
    plantMatchBadRequest:
      "Diese Pflanze konnte nicht verknüpft werden. Wähle eine aktive Pflanze und versuche es noch einmal.",
    plantMatchError:
      "Diese Zuordnung konnte gerade nicht gespeichert werden. Bitte versuche es noch einmal.",
    copyFallback: "Markiere und kopiere die Nachricht oben.",
    phytoRequired:
      "Gib Nummer und Datum des Pflanzengesundheitszeugnisses ein.",
    passportFieldsRequired:
      "Bitte prüfe Lieferant, Eingangsdatum und die Passteile A, B und D.",
    passportSaveError:
      "Bitte prüfe Lieferant, Eingangsdatum und Passteile (A, B und D sind Pflicht).",
    countInvalid:
      "Gib eine ganze Zahl von mindestens 1 Pflanze ein oder öffne die Schale, um alle Pflanzen als Verlust zu erfassen.",
    confirmNotKnown:
      "Angeben, dass niemand weiß, was diese Charge gekostet hat? Sie wird dann bei Kosten und Gewinn weggelassen. Da sie jetzt in keiner Schale ist, lässt sich das danach nicht mehr ändern.",
    enrichError:
      "Botanische Namen konnten gerade nicht ergänzt werden. Bitte versuche es in einer Minute noch einmal.",
    enrichNoneFound: {
      one: "Für diese Pflanze wurde automatisch keine Art gefunden. Wähle sie aus den Pflanzenlisten oder gib unten Gattung und Art ein.",
      other:
        "Für diese {count} Pflanzen wurde automatisch keine Art gefunden. Wähle sie aus den Pflanzenlisten oder gib unten Gattung und Art ein.",
    },
    botanicalValidation:
      "Gib Gattung und Art ein oder die Gattung gefolgt von „sp.“.",
    botanicalSaveError:
      "Dieser botanische Name konnte gerade nicht gespeichert werden. Bitte versuche es noch einmal.",
    speciesLinkError:
      "Diese Art konnte gerade nicht verknüpft werden. Bitte versuche es noch einmal.",
    xylellaSaveError:
      "Diese Xylella-Prüfung konnte gerade nicht gespeichert werden. Bitte versuche es noch einmal.",
    xylellaBulkError:
      "Die Xylella-Prüfungen konnten gerade nicht gespeichert werden. Bitte versuche es noch einmal.",
    xylellaAutoError:
      "Die automatischen Xylella-Prüfungen konnten gerade nicht laufen. Bitte versuche es in einer Minute noch einmal.",
    xylellaAutoAlreadyDone:
      "Für jede aktive Pflanze ist schon angegeben, ob sie ein Xylella-Wirt ist.",
    xylellaAutoNoneFound: {
      one: "Für diese Pflanze war keine automatische Xylella-Entscheidung möglich. Bitte kennzeichne jede unten.",
      other:
        "Für diese {count} Pflanzen war keine automatische Xylella-Entscheidung möglich. Bitte kennzeichne jede unten.",
    },
    checkingMissing: "Fehlende Daten werden gesucht…",
    emptyOwner: "Alles ist ausgefüllt. Zurzeit fehlen keine Angaben.",
    emptyStaff: "Zurzeit fehlen keine Angaben, die du ergänzen kannst.",
    intro: "Ergänze gleich hier, was fehlt, ohne die Liste zu verlassen.",
    filterAria: "Fehlende Daten nach Art filtern",
    confirmAllEmpty: "Alle {count} als leer bestätigen",
    markAllSingleEmpty: "Alle einzelnen Tüten als leer kennzeichnen ({count})",
    enrichingBotanical: "Botanische Namen werden ergänzt…",
    autoFillBotanical: "Botanische Namen automatisch ausfüllen",
    checkingXylella: "Xylella-Wirte werden geprüft…",
    autoCheckXylella: "Xylella-Wirte automatisch prüfen",
    confirmAllNotXylella: "Alle {count} als Nicht-Wirte bestätigen",
    markNonHighRiskNotHosts:
      "{count} Pflanzen ohne hohes Risiko als Nicht-Wirte kennzeichnen",
    supplierNotSet: "Kein Lieferant angegeben",
    botanicalNone: "Noch kein botanischer Name erfasst.",
    botanicalNoneInTrays: {
      one: "Noch kein botanischer Name erfasst. Wächst in Schale {trays}.",
      other:
        "Noch kein botanischer Name erfasst. Wächst in den Schalen {trays}.",
    },
    growingInTrays: {
      one: "Wächst in Schale {trays}",
      other: "Wächst in den Schalen {trays}",
    },
    inYourPlantList: "In deiner Pflanzenliste",
    highRiskNote:
      "In GB Hochrisiko-Wirt für Xylella fastidiosa. Vor dem Ausstellen von UK Plant Passports prüfen und bestätigen.",
    emptyMarkFinished: "Leer, als aufgebraucht kennzeichnen",
    otherAmountLeft: "Andere Restmenge",
    openSeedDetails: "Saatgutangaben öffnen",
    amountLeftUnit: "Restmenge ({unit})",
    approxSeedsPerPacket: "Samen pro Tüte, ungefähr (optional)",
    searchForDescription: "Nach „{description}“ suchen",
    matchToPlantLabel: "Einer Pflanze zuordnen",
    matchToPlantSearch:
      "Deine Pflanzen durchsuchen oder eine aus den Pflanzenlisten hinzufügen",
    supplierMessageIntro: "Nachricht, die du dem Lieferanten schicken kannst:",
    askedNotePlaceholder: "Verkaufsabteilung angemailt",
    staysOpenUntilArrives:
      "Das bleibt offen, bis der Pass da ist und du ihn erfasst.",
    phytoPlaceholder: "z. B. NL-PHYTO-2026-88",
    copyPartBDNote:
      "Schreibe Teil B und Teil D direkt vom Pflanzenpass-Etikett des Lieferanten ab. Sie werden nicht aus deinen Lieferanten- oder Chargendaten vorausgefüllt.",
    chooseSupplierOption: "Lieferanten wählen…",
    partALabel: "Teil A (botanischer Name)",
    partAPlaceholder: "Solanum lycopersicum",
    partBLabel: "Teil B (Registrierung des Lieferanten vom Etikett)",
    partCLabel: "Teil C (Rückverfolgungscode)",
    partDLabel: "Teil D (Ursprungsland vom Etikett)",
    partELabel: "Teil E (optional, falls angegeben)",
    recordReceivedPassport: "Erhaltenen Pass erfassen",
    howManyPlantsLabel: "Wie viele Pflanzen sind es?",
    sayWhereFrom: "Herkunft angeben",
    matchFromPlantLists: "Aus Pflanzenlisten zuordnen",
    chooseSpeciesLabel: "Art für diese Pflanze wählen",
    botanicalInputLabel: "Botanischer Name (Gattung und Art)",
    botanicalInputPlaceholder: "z. B. Rudbeckia hirta oder Primula sp.",
    saveBotanicalName: "Botanischen Namen speichern",
    yesXylellaHost: "Ja, Xylella-Wirt",
  },
  resolveGuideUi: {
    whyThisMatters: "Warum das wichtig ist",
    whatToLookOutFor: "Worauf du achten solltest",
    officialGuidance: "Offizielle Hinweise und mehr zum Lesen",
  },
  resolveGuides: {
    SeedBalanceUncertain: {
      title: "Restmengen ausgesäter Samentüten bestätigen",
      summary:
        "Prüfe Tüten, aus denen ohne Zählen oder Wiegen ausgesät wurde, damit das Saatgutlager stimmt.",
      whyItMatters:
        "Wenn tütenweise oder ohne Zählen ausgesät wird, wartet Hortiplanner, bis du die Tüte prüfst, bevor sie als leer gekennzeichnet oder ihr Preis auf die Chargen verteilt wird.",
      step1:
        "Sieh dir die Samentüte im Lager an, ob noch etwas Brauchbares darin ist.",
      step2:
        "Tippe auf „Leer, als aufgebraucht kennzeichnen“, wenn nichts Brauchbares mehr übrig ist, oder auf „Andere Restmenge“ und gib an, wie viele Tüten, Korn oder Gramm noch da sind.",
      step3:
        "Wenn mehrere einzelne Tüten ganz ausgesät wurden, kannst du sie mit der Leiste oben in dieser Liste alle zusammen als leer kennzeichnen.",
    },
    SeedPlantUnmatched: {
      title: "Ausgesäte Samentüten deiner Pflanzenliste zuordnen",
      summary:
        "Verknüpfe jede ausgesäte Samentüte mit einer Pflanze auf deiner Liste, damit botanischer Name, Pflegetipps und Passregeln zur Kultur passen.",
      whyItMatters:
        "Auf Lieferantenrechnungen stehen oft Artikelnummern neben abgekürzten Namen. Wenn du die Tüte einer Pflanze auf deiner Liste zuordnest, bekommt sie den richtigen botanischen Namen und Hortiplanner weiß, ob ein UK Plant Passport oder eine Xylella-Prüfung nötig ist.",
      step1:
        "Suche in jeder Zeile die passende Pflanze aus deiner Pflanzenliste.",
      step2:
        "Wenn die Pflanze noch nicht auf deiner Liste steht, füge sie direkt aus der Suche mit botanischem Namen und MwSt.-Satz hinzu.",
      step3:
        "Achte in der Beschreibung genau auf Art und Sorte, wenn im Rechnungstext noch Verpackungscodes stehen.",
    },
    SeedPassportMissing: {
      title: "Erhaltene UK Plant Passports erfassen",
      summary:
        "Schreibe die Teile A bis D vom Pflanzenetikett, von der Samentüte oder vom Lieferschein ab, damit du zurückverfolgen kannst, woher gelieferte Pflanzen kommen.",
      whyItMatters:
        "Zugekaufte Pflanzen zum Anpflanzen und bestimmtes geregeltes Saatgut (zum Beispiel Tomate, Paprika, Chili, einjährige Sonnenblume, Zwiebel, Lauch, Erbse, Bohne, Speiserübe, Steckrübe und Raps) brauchen im Handel in Großbritannien einen UK Plant Passport. Hortiplanner prüft, was du erfasst, damit du für einen APHA-Besuch bereit bist.",
      step1:
        "Suche auf Pflanzenetikett, Samentüte oder Lieferpapieren nach dem Feld „UK Plant Passport“ (Teile A, B, C und D).",
      step2:
        "Gib den botanischen Namen (Teil A), die APHA-Registriernummer des Lieferanten ohne vorangestelltes GB (Teil B), den Los- oder Rückverfolgungscode (Teil C, falls angegeben) und den zweistelligen Ländercode (Teil D) ein. Kreuze dann an, dass du alles vom Etikett des Lieferanten abgeschrieben hast.",
      step3:
        "Wenn kein Pass dabei war, wähle „Nein, ich habe beim Lieferanten nachgefragt“, um das Datum festzuhalten und eine Nachricht zum Nachfassen zu kopieren (die Lücke bleibt offen, bis der Pass da ist). Bei Direktimporten wähle „Kam mit einem Pflanzengesundheitszeugnis (Direktimport)“ und gib Nummer und Datum des Zeugnisses ein.",
      link1:
        "GOV.UK: Pflanzenpässe für den Handel mit Pflanzen in Großbritannien ausstellen (Englisch)",
      link2:
        "GOV.UK: Liste der Pflanzen und Samen, die einen UK Plant Passport brauchen (Englisch)",
    },
    TrayUncounted: {
      title: "Gekeimte Schalen ohne Zählung zählen",
      summary:
        "Zähle gekeimte Schalen, sobald die Sämlinge groß genug sind, damit der Bestand verlässlich bleibt.",
      whyItMatters:
        "Nach Gewicht, tütenweise oder ohne Zählen ausgesäte Schalen haben keine Pflanzenzahl, bis jemand zählt. Mit der Zählung stimmen Bestand, Keimrate und Stückkosten der Charge.",
      step1:
        "Gib ein, wie viele Pflanzen in der Schale sind, und tippe auf „Zählung speichern“, oder tippe auf „Schale öffnen“, um sie zu prüfen oder Sämlinge zu pikieren.",
      step2:
        "Wenn du über „Arbeit erfassen“ einen Teil einer Schale pikierst, zähle, was du umsetzt, und wähle „Ungezählt lassen“, wenn es für den Rest noch zu früh ist.",
      step3:
        "Wenn nichts aufgegangen ist, tippe auf „Schale öffnen“ und kennzeichne die Pflanzen als Verlust, damit die Schale sauber abgeschlossen wird.",
    },
    BatchProvenanceGap: {
      title: "Angeben, woher jede Charge kommt",
      summary:
        "Verknüpfe jede Charge mit Lieferant, Lieferantenrechnung oder eigenem Saatgut, damit die Rückverfolgung lückenlos ist.",
      whyItMatters:
        "Bei Kontrollen durch die APHA und für die Ursprungsregeln des UK Plant Passport muss klar sein, woher das Ausgangsmaterial kam und wann es in die Gärtnerei gelangte.",
      step1:
        "Bei Saatgut oder zugekauften Jungpflanzen verknüpfe die Charge mit der Tüte im Saatgutlager oder dem Posten der gespeicherten Lieferantenrechnung.",
      step2:
        "Wenn die Charge aus selbst geerntetem oder übrigem Saatgut ohne Rechnung stammt, halte das ausdrücklich mit dem Ursprungsland fest (meist GB).",
      step3:
        "Prüfe danach, ob das Ursprungsland (Teil D) gesetzt ist, damit spätere Pflanzenpässe die Zeit im Land richtig berechnen.",
    },
    BatchCostMissing: {
      title: "Fehlende Chargenkosten ergänzen",
      summary:
        "Erfasse, was Saatgut oder zugekaufte Pflanzen gekostet haben, damit Kosten und Gewinn stimmen.",
      whyItMatters:
        "Hortiplanner berechnet Stückkosten und Gewinn einer Charge aus den Kosten für Saatgut oder Jungpflanzen plus Töpfe, Erde und Etiketten. Ohne Kosten bei einer Charge sind die Geldzahlen unvollständig.",
      step1:
        "Gib den Gesamtbetrag für Saatgut oder zugekaufte Pflanzen ein, mit denen diese Charge begann (inklusive MwSt., falls berechnet).",
      step2:
        "Wenn Saatgut oder Pflanzen kostenlos aus eigenem Bestand kamen oder die Rechnung verloren ist, kennzeichne die Kosten als null oder unbekannt, dann verschwindet die Charge aus dieser Liste.",
      step3:
        "Wenn eine Rechnung schon unter Einkauf erfasst ist, verknüpfe die Charge damit, statt die Kosten noch einmal einzutippen.",
    },
    PlantBotanicalMissing: {
      title: "Botanische Namen für UK Plant Passports ergänzen",
      summary:
        "Erfasse Gattung und Art jeder aktiven Kultur, damit Pässe einen gültigen Teil A haben.",
      whyItMatters:
        "Jeder UK Plant Passport muss in Teil A den botanischen Namen nennen (Gattung und Art oder Gattung gefolgt von „sp.“, wenn die Art gemischt oder unbekannt ist). Mit botanischen Namen erkennt Hortiplanner auch Xylella-Wirte und geregeltes Saatgut automatisch.",
      step1:
        "Tippe auf „Botanische Namen automatisch ausfüllen“, um botanische Namen anhand deiner Samentüten und der Pflanzenlisten zu suchen.",
      step2:
        "Wenn ein Treffer fehlt oder unklar ist, tippe in dieser Zeile auf „Aus Pflanzenlisten zuordnen“ und suche nach dem deutschen oder botanischen Namen.",
      step3:
        "Prüfe, ob die Schreibweise Gattung und Art enthält, zum Beispiel Solanum lycopersicum oder Lavandula angustifolia.",
      link1:
        "GOV.UK: Pflanzenpässe für den Handel mit Pflanzen in Großbritannien ausstellen (Englisch)",
      link2:
        "GOV.UK: Liste der Pflanzen, die einen UK Plant Passport brauchen (Englisch)",
    },
    PlantXylellaUnchecked: {
      title: "Prüfen, ob Pflanzen Xylella fastidiosa tragen können",
      summary:
        "Bestätige für jede aktive Pflanze, ob sie ein geregelter Wirt ist, damit Hortiplanner die richtigen Ursprungsregeln für den UK Plant Passport anwendet.",
      whyItMatters:
        "Xylella fastidiosa ist eine schwere bakterielle Pflanzenkrankheit, die es im Vereinigten Königreich nicht gibt. Sie verstopft die wasserführenden Leitungsbahnen in Stängeln und Blättern und verursacht Blattbrand, Welke und Absterben bei Hunderten von Pflanzen, Kräutern und Bäumen. Übertragen wird sie durch saftsaugende Insekten wie die Wiesenschaumzikade (Philaenus spumarius). Nach den Regeln für den GB Plant Passport müssen Hochrisiko-Wirtspflanzen ({genera}) ein volles Jahr in Großbritannien gewachsen sein, bevor GB als Ursprungsland angegeben werden darf.",
      step1:
        "Hortiplanner vergleicht eindeutige botanische Namen automatisch mit der GB-Liste der Hochrisiko-Wirte. Tippe auf „Xylella-Wirte automatisch prüfen“, wenn ältere, ungeprüfte Pflanzen schon einen botanischen Namen haben.",
      step2:
        "Selbst prüfen musst du nur, wenn der botanische Name fehlt oder nicht eindeutig ist (zum Beispiel Salvia sp. oder Prunus sp.).",
      step3:
        "Gehört eine Pflanze zu einer Hochrisiko-Gattung oder -Art, bestätige „Ja, Xylella-Wirt“, damit Hortiplanner bei ausgehenden Pässen das Jahr Wachstum in GB prüft. Sonst tippe auf „Nein, kein Wirt“ oder nutze die Leiste für alle Pflanzen ohne hohes Risiko.",
      urgentNote:
        "Wenn du an einer Wirtspflanze unerklärlichen Blattbrand, braune Ränder, Welke oder absterbende Triebe siehst, stelle die Charge sofort getrennt. Die Pflanzen dürfen nicht bewegt, verkauft oder gespritzt werden. Melde es der APHA unter 0300 1000 313 oder über das Defra Plant Health Portal.",
      photo1Alt:
        "Oleanderblätter (Nerium oleander) mit braunem Blattbrand durch Xylella fastidiosa, der von Spitzen und Rändern nach innen wandert.",
      photo1Caption:
        "Blattbrand an Nerium oleander: Verstopfte Wasserbahnen lassen die Blattränder austrocknen, so entstehen scharf begrenzte braune Streifen.",
      photo1Credit: "Foto: Pompilid (CC BY-SA 3.0)",
      photo2Alt:
        "Olivenbäume mit trockenem, welkem Laub und kahlen Trieben durch Absterben nach Xylella-fastidiosa-Befall.",
      photo2Caption:
        "Absterbende Triebe und vertrocknetes Laub an Olivenbäumen (Olea europaea), einer der Hochrisiko-Wirtsarten in GB.",
      photo2Credit: "Foto: Sjor (CC BY-SA 4.0)",
      photo3Alt:
        "Nahaufnahme einer Wiesenschaumzikade (Philaenus spumarius), eines häufigen saftsaugenden Insekts, das Xylella fastidiosa überträgt.",
      photo3Caption:
        "Wiesenschaumzikade (Philaenus spumarius), im Vereinigten Königreich häufig. Sie saugt Pflanzensaft und kann Xylella zwischen Wirtspflanzen übertragen.",
      photo3Credit: "Foto: Charles J. Sharp (CC BY-SA 4.0)",
      link1:
        "GOV.UK: Pflanzenpässe für den Handel mit Pflanzen in Großbritannien ausstellen (Englisch)",
      link2:
        "GOV.UK: Geregelte Pflanzen, die einen UK Plant Passport brauchen (Englisch)",
      link3: "Defra Plant Health Portal: Xylella fastidiosa",
      link4:
        "Defra Plant Health Portal: Verdacht auf Schädling oder Krankheit melden (Englisch)",
      link5: "Wikipedia: Xylella fastidiosa",
    },
  },
  resolveQueue: {
    bulkConfirmedEmptyInMissingDetails:
      "Unter „Fehlende Daten“ gesammelt als leer bestätigt",
    markedSinglePacketLotsAsEmpty: {
      one: "{count} Einzeltüte als leer und aufgebraucht gekennzeichnet.",
      other: "{count} Einzeltüten als leer und aufgebraucht gekennzeichnet.",
    },
    seedPacket: "Samentüte",
    seedLot: "Saatgutposten",
    seedlings: "Sämlinge",
    tray: "{plantName}, Schale {containerLabel}",
    batch: "Charge",
    batch2: "{plantName}, Charge {traceabilityCode}",
    plant: "Pflanze",
    unmeasuredSowings: {
      one: "Ungemessene Aussaat: {part}.",
      other: "Ungemessene Aussaaten: {parts}.",
    },
    updatedToLeft: "{label} aktualisiert, noch {parsedAmount} übrig.",
    discardedFromMissingDetails: "Unter „Fehlende Daten“ entsorgt",
    isMarkedAsDiscarded: "{item} ist als entsorgt gekennzeichnet.",
    isNowMatchedToAPlant: "{item} ist jetzt einer Pflanze zugeordnet.",
    messageCopied: "Nachricht kopiert.",
    recordedThatYouAskedTheSupplier:
      "Erfasst, dass du beim Lieferanten wegen {item} nachgefragt hast. Das bleibt offen, bis der Pass da ist.",
    recordedPhytosanitaryCertificateFor:
      "Pflanzengesundheitszeugnis {ppCertNumber} für {item} erfasst.",
    recordedTheReceivedPlantPassportFor:
      "Erhaltenen Pflanzenpass für {item} erfasst.",
    countedPlantsIn: {
      one: "{count} Pflanze in {label} gezählt",
      other: "{count} Pflanzen in {label} gezählt",
    },
    savedPlantsInTrayOnThis: {
      one: "{count} Pflanze in Schale {label} auf diesem Gerät gespeichert.",
      other: "{count} Pflanzen in Schale {label} auf diesem Gerät gespeichert.",
    },
    savedPlantsInTray: {
      one: "{count} Pflanze in Schale {label} gespeichert.",
      other: "{count} Pflanzen in Schale {label} gespeichert.",
    },
    someoneElseHasAlreadyAnsweredFor:
      "Jemand anderes hat für Charge {traceabilityCode} schon geantwortet, deshalb steht sie nicht mehr auf dieser Liste.",
    theCostForBatchCouldntBe:
      "Die Kosten für Charge {traceabilityCode} konnten nicht gespeichert werden. Bitte versuche es in einer Minute noch einmal.",
    batchIsSavedAsCostingNothing:
      "Für Charge {traceabilityCode} ist gespeichert, dass sie nichts gekostet hat.",
    theCostOfBatchIsSaved:
      "Die Kosten von Charge {traceabilityCode} sind gespeichert.",
    youveSaidNobodyKnowsWhatBatch:
      "Du hast angegeben, dass niemand weiß, was Charge {traceabilityCode} gekostet hat.",
    filledInBotanicalNamesForAll: {
      one: "Botanischen Namen für 1 Pflanze ausgefüllt.",
      other: "Botanische Namen für alle {count} Pflanzen ausgefüllt.",
    },
    updatedPlants: {
      one: "{count} Pflanze aktualisiert.",
      other: "{count} Pflanzen aktualisiert.",
    },
    stillNeedASpeciesCheck: {
      one: "Bei {count} muss die Art noch geprüft werden.",
      other: "Bei {count} muss die Art noch geprüft werden.",
    },
    botanicalNameSavedAs: "Botanischer Name von {item} als {raw} gespeichert.",
    matchedTo: "{item} wurde {scientificName} zugeordnet.",
    markedAsAXylellaHost: "{item} als Xylella-Wirt gekennzeichnet.",
    markedAsNotAXylellaHost:
      "{item} als Nicht-Wirt für Xylella gekennzeichnet.",
    confirmedNonHighRiskPlantsAs: {
      one: "1 Pflanze ohne hohes Risiko als Nicht-Wirt für Xylella bestätigt.",
      other:
        "{count} Pflanzen ohne hohes Risiko als Nicht-Wirte für Xylella bestätigt.",
    },
    markedWhether1PlantIsA:
      "Bei 1 Pflanze automatisch angegeben, ob sie ein Xylella-Wirt ist.",
    markedWhetherAllPlantsAreXylella:
      "Bei allen {updated} Pflanzen automatisch angegeben, ob sie Xylella-Wirte sind.",
    markedWhetherPlantsAreXylellaHosts: {
      one: "Bei {count} Pflanze automatisch angegeben, ob sie ein Xylella-Wirt ist.",
      other:
        "Bei {count} Pflanzen automatisch angegeben, ob sie Xylella-Wirte sind.",
    },
    missingDetails: "Fehlende Daten",
    all: "Alle ({totalCount})",
    singlePacketSowingsNeedTheirEmpty:
      "Bei {count} Aussaaten aus Einzeltüten muss noch bestätigt werden, dass die Tüte leer ist.",
    growingPlantsNeedAFullBotanical: {
      one: "{count} wachsende Pflanze braucht einen vollständigen botanischen Namen für UK Plant Passports.",
      other:
        "{count} wachsende Pflanzen brauchen einen vollständigen botanischen Namen für UK Plant Passports.",
    },
    plantsHaveClearBotanicalNamesSo: {
      one: "{count} Pflanze hat einen eindeutigen botanischen Namen, deshalb können wir automatisch angeben, ob sie ein Xylella-Wirt ist.",
      other:
        "{count} Pflanzen haben eindeutige botanische Namen, deshalb können wir automatisch angeben, ob sie Xylella-Wirte sind.",
    },
    unmarkedPlantsAreNotOnThe:
      "{count} Pflanzen ohne Angabe stehen nicht auf der GB-Liste der Hochrisiko-Wirte für Xylella.",
    excludesHighRiskXylellaHosts:
      "Ohne Hochrisiko-Wirte für Xylella: {GB_HIGH_RISK_XYLELLA_SUMMARY}.",
    startedWithAlreadyMeasured:
      "Anfangs {initialAmount} · {usedAmount} schon gemessen.",
    startedWith: "Anfangs {initialAmount}.",
    lot: "Partie {sourceReference}",
    sowBy: "Aussaat bis {sowBy}",
    askedSupplierOn:
      "Beim Lieferanten nachgefragt am {supplierPassportAskedOn}: {supplierPassportAskedNote}.",
    askedSupplierOn2:
      "Beim Lieferanten nachgefragt am {supplierPassportAskedOn}.",
    sinceSownBatch:
      "{stage} seit {stageSince} · Ausgesät: {sownSummary} · {locationName} · Charge {traceabilityCode}",
    sinceSown:
      "{stage} seit {stageSince} · Ausgesät: {sownSummary} · {locationName}",
    sinceSownBatch2:
      "{stage} seit {stageSince} · Ausgesät: {sownSummary} · Charge {traceabilityCode}",
    sinceSown2: "{stage} seit {stageSince} · Ausgesät: {sownSummary}",
    sinceBatch:
      "{stage} seit {stageSince} · {locationName} · Charge {traceabilityCode}",
    since: "{stage} seit {stageSince} · {locationName}",
    sinceBatch2: "{stage} seit {stageSince} · Charge {traceabilityCode}",
    since2: "{stage} seit {stageSince}",
    sownBatch:
      "{stage} · Ausgesät: {sownSummary} · {locationName} · Charge {traceabilityCode}",
    sown: "{stage} · Ausgesät: {sownSummary} · {locationName}",
    sownBatch2: "{stage} · Ausgesät: {sownSummary} · Charge {traceabilityCode}",
    sown2: "{stage} · Ausgesät: {sownSummary}",
    batch3: "{stage} · {locationName} · Charge {traceabilityCode}",
    batch4: "{stage} · Charge {traceabilityCode}",
    supplier: "{startedAt} Lieferant: {supplierName}.",
    currentlyOnlyOneWordGrowingIn: {
      one: "Zurzeit „{botanicalName}“ (nur ein Wort). Wächst in Schale {trays}.",
      other:
        "Zurzeit „{botanicalName}“ (nur ein Wort). Wächst in den Schalen {trays}.",
    },
    currentlyOnlyOneWord: "Zurzeit „{botanicalName}“ (nur ein Wort).",
    growingInTrays: {
      one: "{botanicalName} · Wächst in Schale {trays}",
      other: "{botanicalName} · Wächst in den Schalen {trays}",
    },
    inYourPlantList: "{botanicalName} · In deiner Pflanzenliste",
    confirmedEmptyInMissingDetails: "Unter „Fehlende Daten“ als leer bestätigt",
    discardPacket: "Tüte entsorgen",
    saveBalance: "Restmenge speichern",
    savePlant: "Pflanze speichern",
    openBatch: "Charge öffnen",
    copyMessage: "Nachricht kopieren",
    dateYouAsked: "Nachgefragt am",
    noteOptional: "Notiz (optional)",
    supplier2: "Lieferant",
    dateReceived: "Erhalten am",
    copyFromLabel: "Vom Etikett abschreiben",
    supplierRecordSaysCheckTheLabel:
      "In den gespeicherten Lieferantendaten steht {ppHintPartB} (prüfe das Etikett).",
    lotNumber: "Losnummer",
    eGGbOrNl: "z. B. GB oder NL",
    batchRecordSaysCheckTheLabel:
      "In den gespeicherten Chargendaten steht {ppHintPartD} (prüfe das Etikett).",
    saveDateAsked: "Anfragedatum speichern",
    savePassport: "Pass speichern",
    saveCount: "Zählung speichern",
    openTray: "Schale öffnen",
    whatTheCostWithVat: "Kosten mit MwSt. (£): {source}",
    saveCost: "Kosten speichern",
    itCostNothing: "Es hat nichts gekostet",
    iDontKnow: "Weiß ich nicht",
    use: "„{suggestedBotanicalName}“ übernehmen",
    noNotAHost: "Nein, kein Wirt",
  },
  resolveFilterGuide: {
    hideGuide: "Anleitung ausblenden",
    showFullGuide: "Ganze Anleitung zeigen",
    whatToDoHere: "Was hier zu tun ist",
    imageDetails: "Angaben zum Bild",
  },
  issuePassport: {
    soldFrom: "{what} aus {labelCode} verkauft",
    recordedAsSoldTo: "{what} als verkauft an {issuedTo} erfasst.",
    goingTo: "Geht an",
    alsoTakeThesePlantsOffThe: {
      one: "Diese 1 Pflanze auch als verkauft aus der Schale nehmen",
      other: "Diese {count} Pflanzen auch als verkauft aus der Schale nehmen",
    },
    issuePassport: "Pass ausstellen",
    thePassportHasBeenIssued: "Der Pass ist ausgestellt.",
    printItToGoWithThe:
      "Drucke ihn aus und gib ihn den Pflanzen mit. {saleNote}",
    printItToGoWithThe2: "Drucke ihn aus und gib ihn den Pflanzen mit.",
    passportIssued: "Pass ausgestellt am {issuedOn}",
    plantsTo: {
      one: "1 Pflanze an {issuedTo}, {issuedOn}",
      other: "{count} Pflanzen an {issuedTo}, {issuedOn}",
    },
    plants: {
      one: "1 Pflanze, {issuedOn}",
      other: "{count} Pflanzen, {issuedOn}",
    },
    fromIssuedBy: "Aus {labelCode}, ausgestellt von {issuedBy}",
    from: "Aus {labelCode}",
    notUsed: "Nicht verwendet",
    markedNotUsedOn:
      "Als nicht verwendet gekennzeichnet am {voidedOn}: {voidReason}",
    printPassport: "Pass drucken",
    markNotUsed: "Als nicht verwendet markieren",
    date: "Datum",
  },
  inspectionReadiness: {
    refresh: "Aktualisieren",
    eGSam: "z. B. Sam",
    quickPick: "Schnellauswahl:",
    hi: "Hallo {recipientName},",
    hello: "Hallo,",
    note: "Notiz: {note}",
    sending: "Wird gesendet…",
    hideDetails: "Details ausblenden",
    items: {
      one: "1 Posten",
      other: "{count} Posten",
    },
  },
} as const;
