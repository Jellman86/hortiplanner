export const buying = {
  purchases: {
    runningTotal: {
      one: "Total cumulé TTC : {total} pour {count} article.",
      other: "Total cumulé TTC : {total} pour {count} articles.",
    },
    supplierAndDetails: "Fournisseur et détails",
    itemsAndCosts: "Articles et coûts",
    checkAndSave: "Vérifier et enregistrer",
    invoiceAndDetails: "Facture et détails",
    uploadedInvoice: "Facture importée",
    savedInvoice: "Facture enregistrée",
    pleaseAddAtLeastOneItem: "Ajoutez au moins un article avant de continuer.",
    pleaseEnterADescriptionForEach:
      "Saisissez une description pour chaque article.",
    pleaseEnterAWholeNumberGreater:
      "Saisissez une quantité entière supérieure à zéro, ou laissez le champ vide.",
    pleaseEnterACostBeforeVat:
      "Saisissez pour chaque article un coût hors TVA avec deux décimales au plus.",
    pleaseEnterVatWithUpTo:
      "Saisissez pour chaque article une TVA avec deux décimales au plus.",
    pleaseChooseASupplierBeforeContinuing:
      "Choisissez un fournisseur avant de continuer.",
    changeSupplierInvoice: "Modifier la facture fournisseur",
    addASupplierInvoice: "Ajouter une facture fournisseur",
    addedAsASupplierAndSelected:
      "{name} a été ajouté comme fournisseur et choisi pour cette facture.",
    someLinesOnThisSupplierInvoice:
      "Des lots ont déjà été démarrés à partir de certaines lignes de cette facture fournisseur. Vérifiez bien ces lignes avant d'enregistrer.",
    supplierInvoicesCouldntBeLoadedJust:
      "Les factures fournisseur n'ont pas pu être chargées. Veuillez réessayer dans un instant.",
    suppliersCouldntBeLoadedJustNow:
      "Les fournisseurs n'ont pas pu être chargés. Veuillez réessayer dans un instant.",
    plantsCouldntBeLoadedJustNow:
      "Les plantes n'ont pas pu être chargées. Veuillez réessayer dans un instant.",
    theChangesWereSavedButThe:
      "Les modifications sont enregistrées, mais la nouvelle facture n'a pas pu être jointe comme reçu. Vous pouvez l'ajouter dans l'onglet Facture.",
    changesToThisSupplierInvoiceFrom:
      "Les modifications de cette facture de {savedSupplier} sont enregistrées.",
    changesToThisSupplierInvoiceHave:
      "Les modifications de cette facture fournisseur sont enregistrées.",
    theSupplierInvoiceWasSavedBut:
      "La facture fournisseur est enregistrée, mais son fichier n'a pas pu être joint comme reçu. Vous pouvez l'ajouter ci-dessous.",
    thisSupplierInvoiceFromHasBeen:
      "Cette facture de {savedSupplier} est enregistrée.",
    thisSupplierInvoiceHasBeenSaved:
      "Cette facture fournisseur est enregistrée.",
    pleaseCheckTheSupplierDateAnd:
      "Vérifiez le fournisseur, la date et les montants.",
    thatPaymentChangeCouldntBeSaved:
      "Ce changement de paiement n'a pas pu être enregistré. Veuillez réessayer.",
    thatFileIsBiggerThan10:
      "Ce fichier dépasse 10 Mo. Choisissez-en un plus petit.",
    pleaseChooseAPhotoJpegPng:
      "Choisissez une photo (JPEG, PNG ou WebP) ou un PDF.",
    thisSupplierInvoiceChangedBeforeThe:
      "Cette facture fournisseur a changé avant l'enregistrement du reçu. Actualisez la page et réessayez.",
    thatReceiptCouldntBeSavedJust:
      "Ce reçu n'a pas pu être enregistré. Veuillez réessayer.",
    removeThisInvoiceOrReceiptFrom:
      "Retirer cette facture ou ce reçu de la facture fournisseur ?",
    thatReceiptCouldntBeRemovedJust:
      "Ce reçu n'a pas pu être retiré pour le moment.",
    thatInvoiceCouldntBeVoidedJust:
      "Cette facture n'a pas pu être annulée. Veuillez réessayer.",
    newestFirst: "Plus récentes d'abord",
    oldestFirst: "Plus anciennes d'abord",
    supplierAToZ: "Fournisseur de A à Z",
    supplierZToA: "Fournisseur de Z à A",
    highestTotalFirst: "Total le plus élevé d'abord",
    lowestTotalFirst: "Total le plus bas d'abord",
    backToSupplierInvoice: "Retour à la facture fournisseur",
    backToSupplierInvoices: "Retour aux Factures fournisseur",
    changeThisSupplierInvoice: "Modifier cette facture fournisseur",
    supplierInvoiceSteps: "Étapes de la facture fournisseur",
    yourUnfinishedSupplierInvoiceWasBrought:
      "Votre facture fournisseur inachevée a été rétablie.",
    startAgain: "Recommencer",
    goToTheNextItemTo: {
      one: "Aller à l'article à vérifier",
      other: "Aller au prochain article à vérifier",
    },
    addAsASupplier: "Ajouter {unmatchedSupplierName} comme fournisseur",
    whatWasFilledIn: "Ce qui a été rempli",
    tryReadingWithAiInstead: "Essayer plutôt la lecture par IA",
    restoreOriginalSupplierInvoice: "Rétablir la facture fournisseur d'origine",
    clearTheForm: "Vider le formulaire",
    whetherItsBeenPaidAndAny:
      "L'état du paiement et les reçus restent avec cette facture fournisseur quand vous enregistrez vos modifications.",
    fillInFromAnInvoice: "Remplir à partir d'une facture",
    readAnInvoiceOrEnterDetails:
      "Lire une facture ou saisir les détails à la main",
    readingAnInvoice: "la lecture d'une facture",
    readASavedReceiptOrUpload:
      "Lisez un reçu enregistré ou importez un PDF, un scan ou une photo pour mettre à jour ces articles, que vous vérifierez ensuite.",
    thisWorksWithADigitalPdf:
      "Cela fonctionne avec un PDF numérique, un scan ou une photo de la facture. Nous remplissons les détails, vous les vérifiez, et le fichier reste joint comme reçu.",
    readSavedReceipt: {
      one: "Lire la facture enregistrée",
      other: "Lire le reçu enregistré {idx}",
    },
    readReceiptWithAi: {
      one: "Lire la facture enregistrée par IA",
      other: "Lire le reçu {idx} par IA",
    },
    uploadAndReadAnotherInvoice: "Importer et lire une autre facture",
    readAnInvoiceWithAi: "Lire une facture par IA",
    willBeSavedAsTheReceipt: "{name} sera enregistré comme reçu.",
    fillInFromAnInvoiceReads:
      "« Remplir à partir d'une facture » lit le fichier sur ce serveur, sans l'envoyer hors de votre pépinière. La lecture par IA est facultative : elle envoie seulement cette facture au service d'IA choisi dans les Paramètres (sans collecte de données, avec Mistral pour les pages scannées), et rien n'est enregistré tant que vous n'avez pas vérifié le résultat.",
    supplier: "Fournisseur",
    choose: "Choisir…",
    addANewSupplier: "Ajouter un nouveau fournisseur…",
    addANewSupplier2: "Ajouter un nouveau fournisseur",
    date: "Date",
    invoiceReference: "Numéro de facture",
    batchesHaveAlreadyBeenStartedFrom: {
      one: "Un lot a déjà été démarré à partir de cette facture fournisseur : le fournisseur et la date ne peuvent plus être modifiés.",
      other:
        "Des lots ont déjà été démarrés à partir de cette facture fournisseur : le fournisseur et la date ne peuvent plus être modifiés.",
    },
    enterEachItemWithItsCost:
      "Saisissez chaque article avec son coût hors TVA et indiquez s'il s'agit de graines, de plantes ou de fournitures, pour que seuls les végétaux servent à démarrer des lots.",
    itemOf: "Article {index} sur {count}",
    thisItemIsRight: "Cet article est correct",
    item: "Article",
    whatItIs: "Nature",
    lineCategories: "types de ligne",
    notForTheNursery: "Pas pour la pépinière",
    theNotForTheNurseryTick: "la case « Pas pour la pépinière »",
    aBatchWasStartedFromThis:
      "Un lot a été démarré à partir de cet article : il reste donc dans le stock de la pépinière.",
    suggestedAsSeedSeedsPkt:
      "Graines suggérées · {seedsPerPacket} graines/sachet",
    suggestedAsSeed: "Graines suggérées",
    sowBy: "À semer avant le {sowBy}",
    lot: "· Lot {sourceReference}.",
    seedStoreName: "Nom dans la réserve de graines",
    cleanNameForSeedStore: "Nom clair pour la Réserve de graines",
    matchToPlantOptional: "Associer à une plante (facultatif)",
    matchLaterInSeedStore: "Associer plus tard dans la Réserve de graines",
    suggestedMatches: "Correspondances suggérées",
    allNurseryPlants: "Toutes les plantes de la pépinière",
    createNewPlant: "Créer une plante",
    savedToSeedStoreCode:
      "Rangé dans la Réserve de graines · Code {supplierCode}",
    savedToSeedStore: "Rangé dans la Réserve de graines",
    origin: "· Origine {originCountry}.",
    quantity: "Quantité",
    costBeforeVatColumn: "Coût hors TVA (£)",
    costOfAllOfTheseBefore: "Coût de l'ensemble, hors TVA (£)",
    thatsEachBeforeVat: "Soit {net} pièce hors TVA.",
    vatRate: "Taux de TVA",
    vat: "TVA (£)",
    removeThisItem: "Retirer cet article",
    batchesWereStartedFromThisItem: {
      one: "{count} lot a été démarré à partir de cet article : il reste en graines ou en plantes et ne peut pas être retiré.",
      other:
        "{count} lots ont été démarrés à partir de cet article : il reste en graines ou en plantes et ne peut pas être retiré.",
    },
    theVatRatesCouldntBeFetched:
      "Les taux de TVA n'ont pas pu être récupérés : saisissez la TVA de chaque article.",
    addAnotherItem: "Ajouter un autre article",
    markAllPlantsAsSeed: "Marquer toutes les plantes comme graines",
    checkTheSupplierItemsAndVat:
      "Comparez le fournisseur, les articles et le détail de la TVA avec la facture avant de l'enregistrer.",
    notChosen: "Non choisi",
    items: "Articles",
    untitledItem: "Article sans nom",
    altogetherWhichIsEach:
      "{qty} {description}, {netVal} en tout, soit {netVal2} pièce",
    notForTheNurserySoIt: "Pas pour la pépinière : n'entrera pas en stock.",
    seedStore: "Réserve de graines : {seedStockDescription}",
    vat2: "{netVal} + {vatVal} de TVA",
    costBeforeVat: "Coût hors TVA : {net}",
    vat3: "TVA : {totalVat}",
    vatAt: "TVA à {rate} % : {vat}",
    totalWithVat: "Total TTC : {total}",
    theVatOnEachItemIs:
      "La TVA de chaque article est calculée à partir de son taux, pour que la somme donne la TVA du total, comme sur la plupart des factures. Si un chiffre ne correspond pas à la facture, revenez à l'étape des articles pour saisir le bon.",
    saveChanges: "Enregistrer les modifications",
    saveSupplierInvoice: "Enregistrer la facture fournisseur",
    skipToTotals: "Aller aux totaux",
    openPdf: "Ouvrir le PDF",
    previewOfInvoice: "Aperçu de la facture",
    supplierInvoices: "Factures fournisseur",
    loadingSupplierInvoices: "Chargement des factures fournisseur…",
    weOweSuppliers: "Nous devons {owed} aux fournisseurs.",
    nothingIsOwedToSuppliers: "Rien n'est dû aux fournisseurs.",
    addASupplierInvoiceToTrack:
      "Ajoutez une facture fournisseur pour suivre les coûts et démarrer des lots.",
    supplierInvoicesRecorded: {
      one: "{count} facture fournisseur saisie.",
      other: "{count} factures fournisseur saisies.",
    },
    filterSupplierInvoices: "Filtrer les factures fournisseur",
    supplierRefOrItem: "Fournisseur, numéro ou article",
    sortSupplierInvoices: "Trier les factures fournisseur",
    notPaid: "Non payées ({unpaidCount})",
    notPaid2: "Non payée",
    hasSeed: "Avec graines ({seedPurchaseCount})",
    hasSeed2: "Avec graines",
    voided: "Annulées ({count})",
    noVoidedInvoicesMatchTheseFilters:
      "Aucune facture annulée ne correspond à ces filtres.",
    noSupplierInvoicesHaveBeenRecorded:
      "Aucune facture fournisseur n'a encore été saisie.",
    noSupplierInvoicesMatchTheseFilters:
      "Aucune facture fournisseur ne correspond à ces filtres.",
    voided2: "Annulée",
    paid: "Payée {paidOn}",
    total: "Total",
    paid2: "Payée",
    open: "Ouvrir",
    andMore: "Et {count} de plus…",
    netVat: "HT {netTotal} + TVA {vatTotal}",
    supplierInvoices2: "factures fournisseur",
    items2: {
      one: "{count} article",
      other: "{count} articles",
    },
    plantLines: {
      one: "{count} ligne de plantes",
      other: "{count} lignes de plantes",
    },
    sundries: {
      one: "{count} fourniture",
      other: "{count} fournitures",
    },
    notForTheNursery2: " · {personal} pas pour la pépinière",
    itemWords: {
      seed: "graines",
      plants: "plantes",
      sundries: "fournitures",
      seedLines: {
        one: "{count} graine",
        other: "{count} graines",
      },
    },
  },
  invoices: {
    missingDetails: {
      name: "nom",
      address: "adresse",
      vatNumber: "numéro de TVA",
      one: "Il manque dans les coordonnées de la pépinière : {details}. Une facture doit l'indiquer et une facture émise ne peut plus être modifiée, alors ajoutez-le d'abord.",
      several:
        "Il manque dans les coordonnées de la pépinière : {details}. Une facture doit les indiquer et une facture émise ne peut plus être modifiée, alors ajoutez-les d'abord.",
    },
    nurseryDetails: "Coordonnées de la pépinière",
    vatRates: "Taux de TVA",
    couldntBeLoadedJustNowSo:
      "Chargement impossible pour le moment : {list}. Vous ne pourrez pas rédiger de nouvelle facture avant d'avoir réessayé.",
    thePlantList: "la liste des plantes",
    couldntBeLoadedJustNowYou:
      "Chargement impossible pour le moment : {list}. Vous pouvez saisir les lignes à la main ou réessayer.",
    newTradeInvoice: "Nouvelle facture client",
    all: "Toutes",
    notPaid: "Non payée",
    paid: "Payée",
    credited: "Avoir émis",
    date: "Date",
    customer: "Client",
    total: "Total",
    standing: "En vigueur",
    invoicesCouldntBeLoadedJustNow:
      "Les factures n'ont pas pu être chargées. Veuillez réessayer dans un instant.",
    theVatSettingsCouldntBeReloaded:
      "Les réglages de TVA n'ont pas pu être rechargés. Réessayez avant d'émettre cette facture.",
    theVatRatesChangedWhileYou:
      "Les taux de TVA ont changé pendant que vous rédigiez cette facture. Vérifiez la TVA de chaque ligne et émettez-la de nouveau.",
    theNurseryIsNoLongerRegistered:
      "La pépinière n'est plus assujettie à la TVA : la TVA a donc été retirée de chaque ligne. Vérifiez la facture et émettez-la de nouveau.",
    issueThisInvoiceFor: "Émettre cette facture de {total} pour {customer} ?",
    comeOffTray: {
      one: "{count} plante sera retirée de la plaque {tray}.",
      other: "{count} plantes seront retirées de la plaque {tray}.",
    },
    comeOffTrays: "{count} plantes seront retirées des plaques {trays}.",
    noTrayCountChanges: "Aucune plante ne sera retirée de vos plaques.",
    cantBeChangedOnceIssued:
      "Une fois émise, elle ne peut plus être modifiée, seulement annulée par un avoir.",
    passportCantBeMadeYet:
      "Le passeport phytosanitaire de ces plantes ne peut pas encore être créé, car il manque des informations.",
    seeMissingPassportDetails: "Voir ce qui manque au passeport",
    goBack: "Retour",
    thesePlantsAreOnAPlant:
      "Ces plantes sont sous blocage phytosanitaire. Gardez-les isolées et contactez l'APHA avant de les déplacer, vendre ou traiter.",
    displaySeedSavingAndPersonalUse:
      "Les lots d'exposition, de semences ou à usage personnel ne peuvent pas être ajoutés à une facture client.",
    addTheNurserysNameAddressAnd:
      "Ajoutez le nom, l'adresse et le numéro de TVA de la pépinière dans Paramètres, Coordonnées de la pépinière avant d'émettre une facture avec TVA.",
    oneOfTheTraysDoesntHave:
      "L'une des plaques ne contient pas autant de plantes. Vérifiez combien vous en prenez dans chaque plaque.",
    pleaseCheckEveryLineHasA:
      "Vérifiez que chaque ligne a une description, une quantité et un prix.",
    thisInvoiceMayAlreadyHaveBeen:
      "Cette facture a peut-être déjà été émise. Annulez la saisie et cherchez-la dans la liste des factures avant de la rédiger de nouveau.",
    invoiceWasAlreadyIssuedTheFirst:
      "La facture {number} a déjà été émise la première fois, avant vos dernières modifications, qui n'y figurent donc pas. Ouvrez-la et vérifiez-la. Si elle est fausse, annulez-la et rédigez-en une nouvelle.",
    invoiceCouldntBeMarkedPaidJust:
      "La facture {number} n'a pas pu être marquée comme payée. Veuillez réessayer.",
    invoiceCouldntBeMarkedUnpaidJust:
      "La facture {number} n'a pas pu être marquée comme non payée. Veuillez réessayer.",
    cancelInvoiceWithACreditNote:
      "Annuler la facture {number} par un avoir ? Les plantes prélevées retournent dans leurs plaques.",
    thatInvoiceAlreadyHasACredit: "Cette facture a déjà un avoir.",
    thePlantsWouldGoBackTo:
      "Les plantes retourneraient dans une plaque qui se trouve dans une réserve ou une boîte à graines. Déplacez d'abord la plaque vers une serre, une tablette ou une planche.",
    itsPlantsWouldGoBackTo:
      "Ses plantes retourneraient dans une plaque posée directement sur un site, où une plaque ne peut pas être placée. Déplacez d'abord cette plaque vers une serre, une tablette ou une planche.",
    thePlantsCouldntGoBackIn:
      "Les plantes n'ont pas pu retourner dans leurs plaques : aucun avoir n'a été créé.",
    chooseACustomerBeforeIssuingThis:
      "Choisissez un client avant d'émettre cette facture.",
    openThePdf: "Ouvrir le PDF",
    markAsNotPaid: "Marquer comme non payée",
    markPaid: "Marquer comme payée",
    moreOptionsForInvoice: "Plus d'options pour la facture {number}",
    cancelInvoice: "Annuler la facture {number}",
    cancelTheInvoice: "Annuler la facture",
    yesCancelInvoice: "Oui, annuler la facture {number}",
    keepThisInvoice: "Conserver cette facture",
    tradeInvoices: "Factures client",
    invoiceHasBeenIssued: "La facture {number} a été émise.",
    openTheCreditNote: "Ouvrir l'avoir",
    thesePlantsNeedAPlantPassport:
      "Ces plantes ont besoin d'un passeport phytosanitaire avant de partir.",
    makeThePassportNow: "Créer le passeport maintenant",
    invoiceDetailsCouldntBeLoadedJust:
      "Les détails de la facture n'ont pas pu être chargés. Veuillez réessayer dans un instant.",
    whatYouveWrittenIsKeptFor:
      "Ce que vous avez écrit est gardé, et l'enregistrement des Coordonnées de la pépinière vous ramène directement ici.",
    goToNurseryDetails: "Aller aux Coordonnées de la pépinière",
    openNurseryDetails: "Ouvrir les Coordonnées de la pépinière",
    youNeedACustomerBeforeYou:
      "Il faut un client pour rédiger une facture, et il n'y en a pas encore. Ajoutez-en un, puis revenez aux Factures client.",
    addACustomer: "Ajouter un client",
    chooseACustomer: "Choisir un client…",
    doesntHaveAnAddressSavedYet:
      "Aucune adresse n'est encore enregistrée pour {name}. Une facture complète avec TVA doit porter l'adresse du client.",
    openCustomersToAddAnAddress: "Ouvrir Clients pour ajouter une adresse",
    line: "Ligne {index}",
    fromThePlantListOptional: "Depuis la liste des plantes (facultatif)",
    somethingElse: "Autre chose",
    whichTrayAreTheseFrom: "De quelle plaque viennent-elles ?",
    dontChangeAnyTraysCount: "Ne changer le compte d'aucune plaque",
    inTheTray: "{quantity} dans la plaque · {locationName}",
    inTheTray2: "{quantity} dans la plaque",
    chooseATray: "Choisir une plaque",
    plantsComeOffThisTray:
      "Quand vous émettez la facture, les plantes sont retirées de la plaque choisie.",
    description: "Description",
    quantity: "Quantité",
    priceEach: "Prix unitaire (£)",
    vat: "TVA",
    removeThisLine: "Retirer cette ligne",
    addAnotherLine: "Ajouter une ligne",
    plantsSuppliedOnIfDifferentFrom:
      "Plantes livrées le (si différent de la date de facture)",
    sameAsInvoiceDate: "Même date que la facture",
    setADifferentSupplyDateOptional:
      "Indiquer une autre date de livraison (facultatif)",
    onlyNeededIfThePlantsWere:
      "Utile seulement si les plantes ont été livrées à une autre date que la facture d'aujourd'hui.",
    notesOnTheInvoiceOptional: "Notes sur la facture (facultatif)",
    goodsAtNoVat: "Marchandises à {rate} % : {net}, sans TVA",
    goodsAtVat: "Marchandises à {rate} % : {net}, TVA {vat}",
    net: "HT {net}",
    totalVat: "TVA totale {vat}",
    noVatIsChargedBecauseThe:
      "Aucune TVA n'est facturée, car la pépinière n'est pas assujettie à la TVA.",
    changeVatSettingsInNurseryDetails:
      "Modifier les réglages de TVA dans les Coordonnées de la pépinière",
    total2: "Total {total}",
    thesePlantsNeedAUkPlant:
      "Ces plantes ont besoin d'un passeport phytosanitaire britannique avant de partir, et il manque des informations :",
    yourAphaPlantHealthRegistrationNumber:
      "Votre numéro d'enregistrement phytosanitaire APHA n'est pas encore renseigné : aucun passeport ne pourra être créé après l'émission de cette facture.",
    addRegistrationInNurseryDetails:
      "Ajouter le numéro dans les Coordonnées de la pépinière",
    needsAFullBotanicalNameGenus:
      "{commonName} a besoin d'un nom botanique complet (genre et espèce) pour la partie A de son passeport.",
    addBotanicalNameFor: "Ajouter le nom botanique de {commonName}",
    issueInvoice: "Émettre la facture",
    loadingInvoices: "Chargement des factures…",
    findInvoices: "Rechercher des factures",
    numberOrCustomer: "Numéro ou client",
    invoiceStanding: "État de la facture",
    invoicesAndCreditNotes: "Factures et avoirs",
    creditNote: "Avoir {number} : {total}",
    invoice: "Facture {number} : {total}",
    invoices: "factures",
    noInvoicesMatchWhatYoureLooking:
      "Aucune facture ne correspond à votre recherche.",
    showAll: "Tout afficher",
    emptyTitle: "Il n'y a pas encore de factures client.",
    emptyBody:
      "Rédigez-en une quand vous vendez des plantes à une entreprise qui paie plus tard.",
    writeFirstInvoice: "Rédiger votre première facture",
    standard: "Normal, {standard} %",
    reduced: "Réduit, {reduced} %",
    creditNote2: "Avoir",
    creditNoteForInvoice: "Avoir pour la facture {cancels}",
    creditNoteCancelsInvoiceAnyPlants:
      "L'avoir {creditNote} annule la facture {invoice}. Les plantes prélevées dans des plaques y ont été remises.",
    unloaded: {
      customers: "Clients",
      potSizes: "tailles de pot",
      trayStock: "stock des plaques",
    },
    numberColumn: "N°",
    standingWords: {
      none: "Aucune, 0 %",
      cancelled: "Annulée",
      paid: "Payée",
      overdue: "En retard",
    },
    addTheNurserysNameAndAddressUnder:
      "Ajoutez le nom et l'adresse de la pépinière dans Paramètres, Coordonnées de la pépinière avant d'émettre une facture.",
  },
  purchaseDetail: {
    thatItemCouldntBeChangedJust:
      "Cet article n'a pas pu être modifié. Veuillez réessayer.",
    pleaseSayWhyThisInvoiceIs: "Indiquez pourquoi cette facture est annulée.",
    seedStore: "Réserve de graines",
    couldntBeLoadedForThisSupplier:
      "Chargement impossible pour cette facture fournisseur : {listText}. Veuillez réessayer.",
    oneOfTheSeedEntriesCouldnt:
      "L'une des entrées de graines n'a pas pu être mise à jour. Veuillez réessayer.",
    seedStoreDetailsUpdated: "Détails de la Réserve de graines mis à jour.",
    theSeedDetailsCouldntBeSaved:
      "Les détails des graines n'ont pas pu être enregistrés avant le semis. Veuillez réessayer.",
    addedToSeedStore: "Ajouté à la Réserve de graines.",
    thisLineCouldntBeMovedInto:
      "Cette ligne n'a pas pu passer dans la Réserve de graines, car un lot en a déjà été démarré directement.",
    voided: "Annulée",
    paid: "Payée {paidOn}",
    notPaid: "Non payée",
    totalWithVat: "Total TTC",
    costBeforeVat: "Coût hors TVA",
    vat: "TVA",
    notes: "Notes",
    thisInvoiceWasVoidedOnBy:
      "Cette facture a été annulée le {isoDay} par {voidedByName}.",
    thisInvoiceWasVoidedOn: "Cette facture a été annulée le {isoDay}.",
    thisInvoiceWasVoided: "Cette facture a été annulée.",
    theReasonGivenWas: "Motif indiqué : {voidReason}",
    itNoLongerCountsTowardsSpending:
      "Elle ne compte plus dans les dépenses ni les coûts.",
    markPaid: "Marquer comme payée",
    openSupplier: "Ouvrir le fournisseur",
    supplierInvoiceSections: "Sections de la facture fournisseur",
    overview: "Aperçu",
    invoice: "Facture ({count})",
    invoice2: "Facture",
    newSeed: "Nouvelles graines ({count})",
    checkYourNewSeed: "Vérifiez vos nouvelles graines",
    itemsAndCosts: "Articles et coûts",
    checkAndSave: "Vérifier et enregistrer",
    putNewSeedInSeedStore: "Ranger les nouvelles graines dans la Réserve",
    seedLinesAddedToSeedStore: {
      one: "{count} ligne de graines ajoutée à la Réserve de graines",
      other: "{count} lignes de graines ajoutées à la Réserve de graines",
    },
    chooseWhereThesePacketsAreKept:
      "Choisissez où ces sachets sont rangés et associez chacun à une plante pour que chacun puisse semer directement depuis la Réserve de graines. Vous pouvez passer cette étape et la finir plus tard.",
    whereAreTheseKept: "Où sont-ils rangés ?",
    chooseAStoragePlace: "Choisir un lieu de rangement…",
    applyToAll: "Appliquer à tous",
    seedsPkt: "{seedsPerPacket} graines/sachet",
    sowBy: "À semer avant le {sowBy}",
    lot: "Lot {sourceReference}",
    plant: "Plante",
    notLinkedYet: "Pas encore associé",
    storedIn: "Rangé dans",
    notSet: "Non renseigné",
    sowNow: "Semer maintenant",
    saveSeedDetails: "Enregistrer les détails des graines",
    skipForNow: "Passer pour l'instant",
    originalInvoice: "Facture d'origine",
    addAReceipt: "Ajouter un reçu",
    readThisInvoice: "Lire cette facture",
    readWithAi: "Lire par IA",
    downloadTheInvoice: "Télécharger la facture",
    openFullScreen: "Ouvrir en plein écran",
    removeReceipt: "Retirer le reçu",
    readThisInvoiceReadsTheFile:
      "« Lire cette facture » lit le fichier sur ce serveur. « Lire par IA » est facultatif : seule cette facture est envoyée au service d'IA choisi dans les Paramètres (sans collecte de données, avec Mistral pour les pages scannées), et rien n'est enregistré tant que vous n'avez pas vérifié le résultat.",
    savedReceipts: "Reçus enregistrés",
    receipt: "Reçu {index}",
    savedInvoiceOrReceiptFor: "Facture ou reçu enregistré de {supplierName}",
    openPdf: "Ouvrir le PDF",
    originalInvoiceFor: "Facture d'origine de {supplierName}",
    noInvoiceOrReceiptHasBeen:
      "Aucune facture ni aucun reçu n'est encore enregistré pour cette facture fournisseur.",
    itemsBought: "Articles achetés",
    items: "Articles ({count})",
    qtyVat: "Qté {quantity} ·  {netCost} + TVA {vat}",
    vat2: " {netCost} + TVA {vat}",
    countForTheNursery: "Compter pour la pépinière",
    received: "{stockPotSizeName} · {potsReceived} reçus",
    linked: "{stockPotSizeName} · Associé",
    removePotLink: "Retirer le lien avec le pot",
    inConsumables: "Dans les Consommables",
    addToConsumables: "Ajouter aux Consommables",
    addToPotSizes: "Ajouter aux Tailles de pots",
    sowFromThis: "Semer à partir d'ici",
    seeHistory: "Voir l'historique",
    batchesStarted: {
      one: "{count} lot démarré",
      other: "{count} lots démarrés",
    },
    addToSeedStore: "Ajouter à la Réserve de graines",
    startABatch: "Démarrer un lot",
    voidADuplicate: "Annuler un doublon",
    voidThisInvoice: "Annuler cette facture",
    whyIsItBeingVoided: "Pourquoi l'annuler ?",
    forExampleItWasEnteredTwice: "Par exemple, elle a été saisie deux fois",
    keepIt: "La garder",
  },
  quickSupplierCreateModal: {
    pleaseEnterTheSuppliersName: "Saisissez le nom du fournisseur.",
    aSupplierWithThatNameIs:
      "Un fournisseur de ce nom figure déjà dans votre liste. Fermez cette fenêtre et choisissez-le dans la liste.",
    thatSupplierCouldNotBeAdded:
      "Ce fournisseur n'a pas pu être ajouté. Vérifiez le nom et réessayez.",
    addThisSupplierWithoutLosingAnything:
      "Ajoutez ce fournisseur sans rien perdre de votre facture. Vous pourrez compléter ses coordonnées plus tard dans Fournisseurs.",
    supplierName: "Nom du fournisseur",
    eGHillsideSeeds: "p. ex. Hillside Seeds",
    whatTheySupplyOptional: "Ce qu'il fournit (facultatif)",
    eGSeedYoungPlantsPots: "p. ex. graines, jeunes plants, pots",
    plantPassportRegistrationNumberOptional:
      "Numéro d'enregistrement de passeport phytosanitaire (facultatif)",
    eGGb123456: "p. ex. GB 123456",
    notesOptional: "Notes (facultatif)",
    addingSupplier: "Ajout du fournisseur…",
    add: "Ajouter {name}",
    addSupplier: "Ajouter le fournisseur",
  },
  supplierDetail: {
    supplierInvoicesForThisSupplierCouldnt:
      "Les factures de ce fournisseur n'ont pas pu être chargées. Veuillez réessayer.",
    backToSuppliers: "Retour aux fournisseurs",
    totalSpend: "Dépenses totales",
    supplierInvoices: "Factures fournisseur",
    lastInvoice: "Dernière facture",
    noneYet: "Aucune pour l'instant",
    typicalLeadTime: "Délai de livraison habituel",
    days: {
      one: "{count} jour",
      other: "{count} jours",
    },
    contactDetailsAndRegistrations: "Coordonnées et enregistrements",
    details: "Détails",
    contact: "Contact",
    phone: "Téléphone",
    email: "E-mail",
    address: "Adresse",
    accountReference: "Numéro de compte",
    passportRegistration: "Enregistrement passeport",
    supplierPassportRegistration: "enregistrement passeport du fournisseur",
    otherRegistrationNumbers: "Autres numéros d'enregistrement",
    supplierOtherRegistrationNumbers:
      "autres numéros d'enregistrement du fournisseur",
    notes: "Notes",
    noContactDetailsOrRegistrationNumbers:
      "Aucune coordonnée ni aucun numéro d'enregistrement n'a encore été ajouté.",
    supplierInvoicesFromThisSupplier: "Factures de ce fournisseur",
    noSupplierInvoicesHaveBeenRecorded:
      "Aucune facture de ce fournisseur n'a encore été saisie.",
    paid: "Payée {paidOn}",
    notPaid: "Non payée",
    archiveSupplier: "Archiver le fournisseur",
    noLongerBuyingFrom: "Vous n'achetez plus chez {name} ?",
    stoppingUseHidesThemFromNew:
      "Un fournisseur qui n'est plus utilisé n'apparaît plus dans les nouvelles factures fournisseur. Les anciennes factures et données ne changent pas.",
    stopUsing: "Ne plus utiliser {name}",
    stopUsing2: "Ne plus utiliser",
    registrationNumbers: "Numéros d'enregistrement",
  },
  supplierWizard: {
    nameAndLogo: "Nom et logo",
    contactDetailsAndAddress: "Coordonnées et adresse",
    registrations: "Enregistrements",
    whatTheySupplyAndNotes: "Ce qu'il fournit et notes",
    thatLogoIsBiggerThan2:
      "Ce logo dépasse 2 Mo. Choisissez une image PNG, JPEG ou WebP plus petite.",
    pleaseEnterTheSuppliersNameFirst:
      "Saisissez d'abord le nom du fournisseur.",
    pleaseEnterTheSuppliersName: "Saisissez le nom du fournisseur.",
    thatSupplierIsAlreadyOnThe: "Ce fournisseur est déjà dans la liste.",
    pleaseCheckTheSuppliersDetailsAnd:
      "Vérifiez les détails du fournisseur et réessayez.",
    pleaseEnterAName: "Saisissez un nom.",
    theSupplierWasSavedButThe:
      "Le fournisseur est enregistré, mais le logo dépassait 2 Mo. Choisissez-en un plus petit et enregistrez de nouveau, ou continuez sans logo.",
    theSupplierWasSavedButThe2:
      "Le fournisseur est enregistré, mais le logo n'a pas pu être importé. Choisissez une image PNG, JPEG ou WebP et réessayez, ou continuez sans logo.",
    theSupplierWasSavedButThe3:
      "Le fournisseur est enregistré, mais l'ancien logo n'a pas pu être retiré. Veuillez réessayer.",
    backToSupplier: "Retour au fournisseur",
    change: "Modifier {name}",
    addASupplier: "Ajouter un fournisseur",
    supplierSteps: "Étapes du fournisseur",
    continueWithoutLogo: "Continuer sans logo",
    name: "Nom",
    supplierLogoOptional: "Logo du fournisseur (facultatif)",
    uploadAPngJpegOrWebp:
      "Importez une image PNG, JPEG ou WebP de 2 Mo au plus pour repérer ce fournisseur sur vos factures et dans la liste.",
    selectedSupplierLogoPreview: "Aperçu du logo choisi",
    chooseADifferentLogo: "Choisir un autre logo",
    uploadALogo: "Importer un logo",
    removeLogo: "Retirer le logo",
    contactName: "Nom du contact",
    phone: "Téléphone",
    email: "E-mail",
    address: "Adresse",
    passportRegistrationNumber: "Numéro d'enregistrement passeport",
    forExampleGb12345: "Par exemple, GB 12345",
    usedAutomaticallyWhenRecordingReceivedUk:
      "Utilisé automatiquement quand vous saisissez les passeports phytosanitaires britanniques reçus pour des graines ou plantes achetées à ce fournisseur.",
    seedMarketingOrganicOrAphaNumbers: "Numéros semences, bio ou APHA",
    seedOnlySuppliersOftenHaveAn:
      "Les fournisseurs qui ne vendent que des graines ont souvent un numéro APHA de conditionneur ou de négociant, selon les Seed Marketing Regulations, plutôt qu'un numéro UK Plant Passport. Indiquez-le ici et non dans Numéro d'enregistrement passeport, car ce n'est pas le numéro de la partie B d'un passeport.",
    whatTheySupply: "Ce qu'il fournit",
    forExampleVegetableSeedPlugsCompost:
      "Par exemple, graines potagères, mini-mottes, terreau et pots",
    typicalLeadTimeDays: "Délai de livraison habituel (jours)",
    notes: "Notes",
    saveChanges: "Enregistrer les modifications",
    addThisSupplier: "Ajouter ce fournisseur",
    suchAsAnOrganicCertificateNumber: "Par exemple un numéro de certificat bio",
  },
  suppliers: {
    change: "Modifier {name}",
    addASupplier: "Ajouter un fournisseur",
    savedChangesTo: "Modifications de {name} enregistrées.",
    added: "{name} ajouté.",
    supplierSaved: "Fournisseur enregistré.",
    suppliers: "Fournisseurs",
    supplierPassportRegistrationNumbers:
      "les numéros d'enregistrement des fournisseurs",
    loadingSuppliers: "Chargement des fournisseurs…",
    filterSuppliers: "Filtrer les fournisseurs",
    supplierOrPassport: "Nom ou enregistrement",
    noSuppliersHaveBeenAddedYet: "Aucun fournisseur n'a encore été ajouté.",
    noSuppliersMatchThatSearch:
      "Aucun fournisseur ne correspond à cette recherche.",
    passport: "Passeport {passportRegistrationNumber}",
    lastBought: "Dernier achat {lastPurchaseOn}",
    purchased: "Acheté",
    supplierInvoices: {
      one: "{count} facture fournisseur",
      other: "{count} factures fournisseur",
    },
    noSupplierInvoicesYet: "Pas encore de facture fournisseur",
    suppliers2: "fournisseurs",
  },
  supplyForm: {
    weCouldntAddThisItemCheck:
      "Cet article n'a pas pu être ajouté. Vérifiez les détails et réessayez.",
    addAConsumable: "Ajouter une fourniture",
    chooseTheUnitYoullUseWhen:
      "Choisissez l'unité que vous utiliserez en culture. Pour deux sacs de 50 litres, saisissez 100 litres.",
    itemName: "Nom de l'article",
    seedCompost: "Terreau de semis",
    unit: "Unité",
    litresKgOrSheets: "Litres, kg ou feuilles",
    amountInStockOptional: "Quantité en stock (facultatif)",
    addToStock: "Ajouter au stock",
    enterAnItemNameAndUnit: "Saisissez d'abord un nom et une unité.",
  },
  customers: {
    theCustomerListCouldntBeLoaded:
      "La liste des clients n'a pas pu être chargée. Veuillez réessayer dans un instant.",
    savedChangesTo: "Modifications de {customerName} enregistrées.",
    added: "{customerName} ajouté.",
    theresAlreadyACustomerWithThat: "Il existe déjà un client de ce nom.",
    pleaseGiveTheCustomerAName: "Donnez un nom au client.",
    forgetSAddressEmailAndPhone:
      "Oublier l'adresse, l'e-mail et le téléphone de {name} ? Les factures déjà émises gardent leurs mentions, comme la loi l'exige.",
    thoseContactDetailsCouldntBeForgotten:
      "Ces coordonnées n'ont pas pu être oubliées. Veuillez réessayer.",
    forgotSContactDetails: "Coordonnées de {name} oubliées.",
    deletePermanentlyTheyHaveNoInvoices:
      "Supprimer définitivement {name} ? Aucune facture, aucune expédition ni aucun passeport n'y est rattaché.",
    thisCustomerHasInvoicesConsignmentsOr:
      "Ce client a des factures, des expéditions ou des passeports : il ne peut pas être supprimé. Utilisez plutôt Oublier les coordonnées.",
    thatCustomerCouldntBeDeletedJust:
      "Ce client n'a pas pu être supprimé. Veuillez réessayer.",
    deleted: "{name} supprimé.",
    customer: "Client",
    address: "Adresse",
    email: "E-mail",
    phone: "Téléphone",
    vatNumber: "numéro de TVA",
    change: "Modifier {name}",
    customers: "Clients",
    addACustomer: "Ajouter un client",
    loadingCustomers: "Chargement des clients…",
    changeTheCustomer: "Modifier le client",
    name: "Nom",
    saveChanges: "Enregistrer les modifications",
    addThisCustomer: "Ajouter ce client",
    privacyAndRemoval: "Confidentialité et suppression",
    forgettingClearsThisCustomersAddressEmail:
      "L'oubli efface l'adresse, l'e-mail et le téléphone de ce client, mais garde ce qui est déjà imprimé sur les factures et les passeports.",
    forgetContactDetails: "Oublier les coordonnées",
    deleteCustomer: "Supprimer le client",
    findACustomer: "Rechercher un client",
    namePhoneOrEmail: "Nom, téléphone ou e-mail",
    emptyTitle: "Il n'y a pas encore de clients.",
    emptyBody:
      "Ajoutez les entreprises que vous facturez ou à qui vous envoyez des UK Plant Passports.",
    addFirstCustomer: "Ajouter votre premier client",
    noCustomersMatchThatSearch: "Aucun client ne correspond à cette recherche.",
    vat: "TVA {vatNumber}",
    customers2: "clients",
  },
  purchaseCorrection: {
    thisSupplierInvoiceHasBeenChanged:
      "Cette facture fournisseur a été modifiée ou annulée depuis que vous l'avez ouverte : vos modifications n'ont pas été enregistrées. Retrouvez-la dans la liste et choisissez de nouveau Modifier si elle doit encore être corrigée.",
    keepSuppliesThatAreInUse:
      "Gardez sur cette facture fournisseur les fournitures en cours d'utilisation.",
    aBatchHasJustBeenStarted:
      "Un lot vient d'être démarré à partir d'un article que vous avez retiré : vos modifications n'ont pas été enregistrées. Choisissez Annuler, puis de nouveau Modifier pour voir quels articles ont des lots.",
    aBatchHasJustBeenStarted2:
      "Un lot vient d'être démarré à partir d'un article que vous avez passé en fournitures : vos modifications n'ont pas été enregistrées. Remettez cet article en graines ou en plantes et enregistrez de nouveau.",
    aBatchHasJustBeenStarted3:
      "Un lot vient d'être démarré à partir de cette facture fournisseur : le fournisseur et la date ne peuvent plus être modifiés. Remettez-les comme avant et enregistrez de nouveau.",
    seedFromAnItemYouRemoved:
      "Des graines d'un article que vous avez retiré ont déjà été semées : vos modifications n'ont pas été enregistrées. Gardez cet article sur la facture et enregistrez de nouveau.",
    seedFromAnItemYouChanged:
      "Des graines d'un article qui n'est plus marqué comme graines ont déjà été semées : vos modifications n'ont pas été enregistrées. Remettez cet article en graines et enregistrez de nouveau.",
    seedFromThisSupplierInvoiceHas:
      "Des graines de cette facture fournisseur ont déjà été semées : le fournisseur et la date ne peuvent plus être modifiés. Remettez-les comme avant et enregistrez de nouveau.",
    seedFromAnItemOnThis:
      "Des graines d'un article de cette facture fournisseur ont déjà été semées : la quantité ne peut pas être inférieure aux sachets déjà utilisés.",
    theseChangesSeemToHaveBeen:
      "Ces modifications semblent avoir déjà été envoyées avec d'autres détails : elles n'ont pas été enregistrées une seconde fois. Retrouvez la facture dans la liste et choisissez de nouveau Modifier si elle doit encore être corrigée.",
    thisSupplierInvoiceCouldntBeChanged:
      "Cette facture fournisseur n'a pas pu être modifiée, car elle a changé entre-temps. Retrouvez-la dans la liste et réessayez.",
  },
  invoiceDraft: {
    unsure: "Incertain",
    theItemsAddUpToBefore:
      "Les articles font {found} hors TVA, mais la facture indique {printed}. Vérifiez-les.",
    theVatOnTheItemsComes:
      "La TVA des articles fait {found}, mais la facture indique {printed}. Vérifiez le taux de TVA de chaque article.",
    theItemsComeToWithVat:
      "Les articles font {found} TTC, mais le total de la facture est {printed}. Vérifiez-les.",
    aDiscountOfOnTheInvoice:
      "Une remise de {found} figurant sur la facture a été répartie sur les articles.",
    theInvoiceShowsADiscountOf:
      "La facture indique une remise de {found}, supérieure au coût des articles : elle n'a pas été appliquée. Vérifiez les coûts.",
    theDiscountsOnTheItemsAdd:
      "Les remises des articles font {found}, mais la facture indique {printed}. Vérifiez le coût de chaque article.",
    theTableOfItemsCouldntBe:
      "Le tableau des articles est introuvable sur la facture : les articles ont été relevés ligne par ligne. Vérifiez-les avec soin.",
    scannedPagesOfThisInvoiceCouldnt: {
      one: "{count} page scannée de cette facture n'a pas pu être lue : ses articles manquent ici. Ajoutez-les d'après la facture.",
      other:
        "{count} pages scannées de cette facture n'ont pas pu être lues : leurs articles manquent ici. Ajoutez-les d'après la facture.",
    },
    onlyTheFirstPartOfThis:
      "Seule la première partie de ce très long PDF a été envoyée au modèle d'IA. Vérifiez s'il manque des articles à la fin de la facture.",
    somethingOnTheInvoiceDidntAdd:
      "Quelque chose ne tombait pas juste sur la facture. Vérifiez bien les articles.",
    theQuantityAndPriceOnThe:
      "La quantité et le prix de la facture ne donnent pas ce coût. Vérifiez-le.",
    theCostOfThisItemCouldnt:
      "Le coût de cet article n'a pas pu être lu. Saisissez-le d'après la facture.",
    theVatForThisItemCouldnt:
      "La TVA de cet article n'a pas pu être lue clairement. Vérifiez son taux.",
    pleaseCheckThisItemAgainstThe: "Comparez cet article avec la facture.",
    itemsNeedChecking: {
      one: "{count} article à vérifier.",
      other: "{count} articles à vérifier.",
    },
    thisMatchesTheInvoicesTotal: "Cela correspond au total de la facture.",
    theInvoicesTotalIsWithOf:
      "Le total de la facture est de {total}, dont {vat} de TVA.",
    theInvoicesTotalIs: "Le total de la facture est de {total}.",
    noItemsCouldBeFoundIn:
      "Aucun article n'a été trouvé sur cette facture. Saisissez-les vous-même.",
    itemsHaveBeenFilledInFrom: {
      one: "{count} article a été rempli à partir de la facture. Comparez-le avec elle avant d'enregistrer. Vous pouvez tout modifier, ajouter ou retirer.",
      other:
        "{count} articles ont été remplis à partir de la facture. Comparez-les avec elle avant d'enregistrer. Vous pouvez tout modifier, ajouter ou retirer.",
    },
    eachItemsVatRateIsThe: {
      one: "Son taux de TVA est celui qui correspond à la TVA de la facture.",
      other:
        "Le taux de TVA de chaque article est celui qui correspond à la TVA de la facture.",
    },
    eachItemsVatIsAtThe: {
      one: "Sa TVA est au taux normal : changez-la si la facture en indique un autre.",
      other:
        "La TVA de chaque article est au taux normal : changez-la pour les articles où la facture en indique un autre.",
    },
    n1ItemIsMarkedAsSundries:
      "1 article est marqué comme fourniture et non comme graines ou plantes : il ne donnera pas de lot.",
    itemsAreMarkedAsSundriesRather:
      "{sundries} articles sont marqués comme fournitures et non comme graines ou plantes : ils ne donneront pas de lots.",
    theSupplierIsSetToFrom:
      "Le fournisseur choisi est {supplierChosen}, d'après le nom sur la facture.",
    theInvoiceLooksAsIfIts:
      "La facture semble venir de {supplierName}, qui n'est pas encore dans vos fournisseurs. Vous pouvez l'ajouter ici ou choisir un autre fournisseur.",
  },
  vatRates: {
    standard: {
      set: "{who} a fixé le taux normal à {to} % le {day}.",
      again:
        "{who} a de nouveau changé le taux normal le {day}, de {from} % à {to} %.",
      changed:
        "Le taux normal était de {from} % jusqu'au {until}. {who} l'a passé à {to} % le {day}.",
    },
    reduced: {
      set: "{who} a fixé le taux réduit à {to} % le {day}.",
      again:
        "{who} a de nouveau changé le taux réduit le {day}, de {from} % à {to} %.",
      changed:
        "Le taux réduit était de {from} % jusqu'au {until}. {who} l'a passé à {to} % le {day}.",
    },
  },
  groupedLineWarning: {
    thisLooksLikeAGroupedLine:
      "Cela ressemble à une ligne groupée et non à une seule plante ou variété de graines. Saisissez chaque variété sur sa propre ligne pour qu'Hortiplanner suive correctement les semis, les pertes et les UK Plant Passports.",
  },
} as const;
