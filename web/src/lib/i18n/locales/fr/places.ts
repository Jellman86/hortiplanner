export const places = {
  placeTotals: {
    containers: {
      Tray: {
        one: "{count} plaque",
        other: "{count} plaques",
      },
      GardenBed: {
        one: "{count} planche de culture",
        other: "{count} planches de culture",
      },
      PotGroup: {
        one: "{count} lot de pots",
        other: "{count} lots de pots",
      },
      BenchLot: {
        one: "{count} groupe en vrac sur une tablette",
        other: "{count} groupes en vrac sur une tablette",
      },
    },
    traysAndPots: {
      one: "{count} plaques et pots",
      other: "{count} plaques et pots",
    },
    plants: {
      one: "{count} plante",
      other: "{count} plantes",
    },
    plantsIn: {
      one: "{count} plante dans {containers}",
      other: "{count} plantes dans {containers}",
    },
    plantsInSomeNotCounted: {
      one: "{count} plante dans {containers}, {uncounted} pas encore comptées",
      other:
        "{count} plantes dans {containers}, {uncounted} pas encore comptées",
    },
    tray: "Plaque",
    traysAndPots2: {
      one: "{present}",
      other: "plaques et pots",
    },
    nothingGrowing: "Rien en culture",
    notCountedYet: "{containers}, pas encore comptées",
    stageNotRecorded: "Stade non saisi",
    notCountedYet2: "Pas encore compté",
    andSomeNotCountedYet: "{amount}, certaines pas encore comptées",
  },
  climate: {
    minutesAgo: {
      one: "il y a {count} minute",
      other: "il y a {count} minutes",
    },
    hoursAgo: {
      one: "il y a {count} heure",
      other: "il y a {count} heures",
    },
    daysAgo: {
      one: "il y a {count} jour",
      other: "il y a {count} jours",
    },
    justNow: "à l'instant",
    anHourAgo: "il y a une heure",
    today: "Aujourd'hui",
    n7Days: "7 jours",
    n31Days: "31 jours",
    climateReadingsCouldntBeLoadedJust:
      "Les relevés du climat n'ont pas pu être chargés. Veuillez réessayer dans un instant.",
    climateHistoryCouldntBeLoadedJust:
      "L'historique du climat n'a pas pu être chargé. Veuillez réessayer dans un instant.",
    climate: "Climat",
    backToClimate: "Retour au climat",
    howFarBack: "Période",
    loadingClimateHistory: "Chargement de l'historique du climat…",
    temperature: "Température",
    humidity: "Humidité",
    theLineIsEachHoursAverage:
      "La ligne est la moyenne de chaque heure ; la zone va du plus bas au plus haut de l'heure. Un vide signifie que rien n'a été reçu.",
    dayByDay: "Jour par jour",
    day: "Jour",
    lowest: "Minimum",
    highest: "Maximum",
    thisShowsHowWarmAndDamp:
      "Ceci montre la chaleur et l'humidité de chaque emplacement, d'après les relevés de ses capteurs. Le propriétaire ajoute les capteurs dans Paramètres, Capteurs.",
    thisShowsHowWarmAndDampOwner:
      "Ceci montre la chaleur et l'humidité de chaque emplacement, d'après les relevés de ses capteurs.",
    loadingClimateReadings: "Chargement des relevés du climat…",
    emptyTitle: "Il n'y a pas encore de capteurs.",
    emptyBodyOwner:
      "Ajoutez des capteurs de température et d'humidité pour suivre les conditions de vos zones de culture.",
    emptyBodyStaff:
      "Dès que le propriétaire aura installé des capteurs, les relevés de température et d'humidité de chaque zone de culture s'afficheront ici.",
    setUpSensors: "Installer des capteurs",
    manageSensors: "Gérer les capteurs",
    todayTo: "Aujourd'hui, de {lowestTemperature} à {highestTemperature}",
    theLastReadingWas: "Dernier relevé {age}",
    read: "Relevé {age}",
    thereAreNoReadingsYet: "Il n'y a pas encore de relevés.",
  },
  places: {
    site: "Site",
    greenhouse: "Serre",
    polytunnel: "Tunnel plastique",
    bench: "Tablette",
    bay: "Travée",
    standingBed: "Aire de culture",
    coldFrame: "Châssis froid",
    salesArea: "Espace de vente",
    area: "Zone",
    seedStore: "Réserve de graines",
    seedBox: "Boîte à graines",
  },
  addPlaces: {
    mainSite: "Site principal",
    greenhouse: "Serre",
    greenhouse1: "Serre 1",
    polytunnel: "Tunnel plastique",
    polytunnel1: "Tunnel plastique 1",
    bench: "Tablette",
    bench1: "Tablette 1",
    bay: "Travée",
    bay1: "Travée 1",
    bed: "Planche",
    bed1: "Planche 1",
    coldFrame: "Châssis froid",
    coldFrame1: "Châssis froid 1",
    salesArea: "Espace de vente",
    area: "Zone",
    yard: "Cour",
    seedCupboard: "Armoire à graines",
    box: "Boîte",
    box1: "Boîte 1",
    theresAlreadyAPlaceWithThat:
      "Il y a déjà un emplacement de ce nom à cet endroit.",
    pleaseCheckTheNameAndThe:
      "Veuillez vérifier le nom et les numéros (50 à la fois au maximum).",
    pleaseCheckTheNameAndWhere:
      "Veuillez vérifier le nom et l'endroit où il se trouve.",
    startWithTheSiteSuchAs:
      "Commencez par le site, par exemple l'exploitation.",
    type: "Type",
    addASeedStoreFirstSo:
      "Ajoutez d'abord une réserve de graines pour que la boîte ait sa place.",
    inside: "À l'intérieur de",
    choose: "Choisir…",
    nameBeforeTheNumber: "Nom avant le numéro",
    name: "Nom",
    addSeveralNumbered: "En ajouter plusieurs, numérotés",
    from: "Du",
    to: "Au",
    thisAddsTo: "Cela ajoute {name} {from} à {name} {to}.",
    addThesePlaces: "Ajouter ces emplacements",
    addThisPlace: "Ajouter cet emplacement",
  },
  climateChart: {
    thereAreNoReadingsForThis: "Il n'y a pas de relevés pour cette période.",
    fromTo: "{title} : de {min} à {max}",
    to: "{low} à {high}",
  },
  locations: {
    onTheMap: "Sur le plan",
    thePlacesCouldntBeLoadedJust:
      "Les emplacements n'ont pas pu être chargés. Veuillez réessayer dans un instant.",
    hasPhotos: {
      one: "{name} a {count} photo.",
      other: "{name} a {count} photos.",
    },
    hasPhotosTheseAreThe4: {
      one: "{name} a {count} photo.",
      other: "{name} a {count} photos. Voici les 4 plus récentes.",
    },
    places: "Emplacements",
    skipTheMapForNow: "Passer le plan pour l'instant",
    backToPlaces: "Retour aux emplacements",
    photos: {
      one: "{total} photo",
      other: "{total} photos",
    },
    thereAreNoPlacesYetStart:
      "Il n'y a pas encore d'emplacements. Commencez par le site, par exemple l'exploitation.",
    thereAreNoPlacesYetThe:
      "Il n'y a pas encore d'emplacements. Le propriétaire peut les ajouter sur cette page.",
    howPlacesAndBenchesFitTogether:
      "l'organisation des emplacements et des tablettes",
    addAPlace: "Ajouter un emplacement",
    loadingPlaces: "Chargement des emplacements…",
    plantCountsForEachPlaceCouldnt:
      "Le nombre de plantes de chaque emplacement n'a pas pu être chargé. La liste des emplacements reste affichée ci-dessous.",
    added: "{name} ajouté.",
    addedTheNewPlaces: "Les nouveaux emplacements sont ajoutés.",
  },
  placeList: {
    theresAlreadyAPlaceWithThat:
      "Il y a déjà un emplacement de ce nom à cet endroit.",
    thisPlaceCantGoThereChoose:
      "Cet emplacement ne peut pas aller là. Choisissez-en un autre ou rechargez la liste.",
    youMovedInto: "Vous avez déplacé {name} dans {target}.",
    move: "Déplacer {place}",
    dragToMoveOrChooseA:
      "Faites glisser pour déplacer, ou choisissez une destination",
    thisMovesThePlaceItselfSo:
      "Ceci déplace l'emplacement lui-même, avec ses plaques et tout ce qu'il contient. Pour ne déplacer que des plaques, ouvrez l'emplacement et choisissez Déplacer des plaques ici.",
    moveInto: "Déplacer vers",
    chooseAPlace: "Choisir un emplacement",
    theresNowhereElseToMoveThis:
      "Il n'y a pas encore d'autre endroit où déplacer cet emplacement.",
    moveThisPlace: "Déplacer cet emplacement",
  },
  placeMiniMap: {
    onTheMap: "{name} sur le plan",
    changeItOnTheMap: "Modifier sur le plan",
    reopenHortiplanner: "Rouvrir Hortiplanner",
    theMapCouldntBeLoadedJust: "Le plan n'a pas pu être chargé.",
    isntOnTheMapYet: "{name} n'est pas encore sur le plan.",
    drawItOnTheMap: "Dessiner sur le plan",
  },
  placeOnMap: {
    skipTheMap: "Passer le plan",
    tapThePlacesCornersFirst: "Touchez d'abord les coins de l'emplacement.",
    thatOutlineCouldntBeSavedIt:
      "Ce contour n'a pas pu être enregistré. Il lui faut au moins trois coins.",
    weCouldntFindTryThePostcode:
      "« {wanted} » est introuvable. Essayez le code postal, ou déplacez le plan à la main.",
    weCouldntFindTryAPostcode:
      "« {wanted} » est introuvable. Essayez un code postal, ou déplacez le plan à la main.",
    addACornerHere: "Ajouter un coin ici",
    cornerOfTheOutline: "Coin du contour",
    theMapCouldntBeLoadedJust:
      "Le plan n'a pas pu être chargé. Veuillez revenir en arrière et réessayer.",
    thisDeviceDidntSayWhereIt:
      "Cet appareil n'a pas indiqué sa position. Autorisez la localisation, ou faites une recherche.",
    mapForDrawing: "Plan pour dessiner {name}",
    whereIs: "Où se trouve {name} ?",
    thisIsTheNurserysOwnPicture: "Ceci est l'image fournie par la pépinière.",
    findTheAddressOrPostcode: "Cherchez l'adresse ou le code postal",
    findAPostcode: "Chercher un code postal",
    findIt: "Chercher",
    goToWhereIAm: "Aller à ma position",
    zoomInThenTapEachCorner:
      "Zoomez, puis touchez l'un après l'autre les coins de {name}. Touchez à nouveau le premier coin, ou Terminer, pour fermer la forme.",
    finish: "Terminer",
    undoLastCorner: "Annuler le dernier coin",
    startAgain: "Recommencer",
    dragACornerToMoveIt:
      "Faites glisser un coin pour le déplacer, ou le point pâle au milieu d'un côté pour ajouter un coin.",
    saveTheOutline: "Enregistrer le contour",
    isThatTheRightShape: "Est-ce la bonne forme ?",
    adjustCorners: "Ajuster les coins",
    drawItAgain: "Redessiner",
    thisIsAStreetMapFor:
      "Ceci est un plan des rues. Pour des images satellite, ajoutez une clé Esri dans Paramètres, Plan, ou importez-y votre propre image de la pépinière.",
  },
  placeView: {
    theSeedHereCouldntBeLoaded:
      "Les graines d'ici n'ont pas pu être chargées. Veuillez réessayer.",
    pleaseEnterANameForThis: "Veuillez saisir un nom pour cet emplacement.",
    renamedTo: "Renommé en {trimmed}.",
    onlyTheNurseryOwnerCanRename:
      "Seul le propriétaire de la pépinière peut renommer les emplacements.",
    thePlaceCouldntBeRenamedPlease:
      "L'emplacement n'a pas pu être renommé. Veuillez réessayer.",
    itCantGoThere: "Impossible de le mettre là.",
    moveFromHereTo: "Déplacer {growing} d'ici vers {target} ?",
    movedTo: "{labelCode} déplacée vers {target}",
    movedTo2: "{count} déplacées vers {target}.",
    theseDidntMove: "Ces plaques n'ont pas bougé : {failedLabels}.",
    undoMoving: "Annuler le déplacement de {labelCode}",
    undoSavedOnThisDeviceFor:
      "Annulation enregistrée sur cet appareil pour l'instant : {undoneCount} reviennent à leur place.",
    undoneMovedBack: "Annulé : {undoneCount} remises à leur place.",
    undoSavedOnThisDeviceFor2: {
      one: "Annulation enregistrée sur cet appareil pour l'instant, pour {count} plaque.",
      other:
        "Annulation enregistrée sur cet appareil pour l'instant, pour {count} plaques.",
    },
    undoneForTrays: {
      one: "Annulé pour {count} plaque.",
      other: "Annulé pour {count} plaques.",
    },
    couldntUndoMoving:
      "Le déplacement de {notUndone} n'a pas pu être annulé. {firstReason}",
    moveTheTraysOutFirstThey:
      "Sortez d'abord les plaques. Elles ne peuvent pas être posées directement sur un site ni dans la réserve de graines.",
    moveTheSeedBoxesToAnother:
      "Déplacez d'abord les boîtes à graines vers une autre réserve.",
    onlySeedBoxesCanGoInside:
      "Seules des boîtes à graines peuvent aller dans une réserve de graines ou une boîte. Déplacez d'abord les autres emplacements.",
    moveTheSensorsOutOfThis: "Retirez d'abord les capteurs de cet emplacement.",
    moveTheMotherPlantsOutOf:
      "Sortez d'abord les pieds-mères de cet emplacement.",
    moveTheRepeatingJobsToAnother:
      "Déplacez d'abord les tâches répétées vers un autre emplacement.",
    chooseASeedStoreOrAnother:
      "Choisissez une réserve de graines ou une autre boîte à graines.",
    onlySeedBoxesCanGoIn:
      "Seules des boîtes à graines peuvent aller dans une réserve de graines ou une autre boîte à graines.",
    thatDidntSavePleaseTryAgain:
      "Cela n'a pas été enregistré. Veuillez réessayer.",
    itHasPlacesInsideItPerhaps:
      "Il contient d'autres emplacements, peut-être certains qui ne servent plus. Supprimez-les d'abord.",
    workHasBeenRecordedThereSo:
      "Des travaux y ont été saisis, il est donc conservé pour les registres. Marquez-le plutôt comme n'étant plus utilisé.",
    aSensorIsOrWasThere:
      "Un capteur s'y trouve ou s'y trouvait, il est donc conservé pour ses relevés. Marquez-le plutôt comme n'étant plus utilisé.",
    motherPlantsOrJobsReferTo:
      "Des pieds-mères ou des tâches y font référence, il est donc conservé. Marquez-le plutôt comme n'étant plus utilisé.",
    somethingHasJustBeenRecordedThere:
      "Quelque chose vient d'y être saisi, il est donc conservé.",
    deleteForGoodThisCantBe:
      "Supprimer {name} définitivement ? C'est irréversible.",
    itCouldntBeDeletedPleaseTry:
      "La suppression n'a pas fonctionné. Veuillez réessayer.",
    openingThisPlace: "Ouverture de cet emplacement…",
    theresNoConnectionAndThisPlace:
      "Il n'y a pas de connexion, et cet emplacement n'est pas enregistré sur cet appareil.",
    thatPlaceCouldntBeFound: "Cet emplacement est introuvable.",
    in: "{kind} dans {path}",
    rename: "Renommer",
    showingWhatWasLastSavedOn:
      "Sans réseau, voici ce qui a été enregistré en dernier sur cet appareil.",
    name: "Nom",
    undoThisMove: "Annuler ce déplacement",
    whatsGrowingHereIncludingInThe:
      "Ce qui pousse ici, y compris dans les emplacements à l'intérieur",
    plants: {
      one: "Plante",
      other: "Plantes",
    },
    crops: {
      one: "Culture",
      other: "Cultures",
    },
    placesInside: {
      one: "Emplacement à l'intérieur",
      other: "Emplacements à l'intérieur",
    },
    plantsAtEachStage: "Plantes à chaque stade",
    traysHaventBeenCountedYetSo: {
      one: "{count} plaque n'a pas encore été comptée, ses plantes ne sont donc pas dans ces chiffres.",
      other:
        "{count} plaques n'ont pas encore été comptées, leurs plantes ne sont donc pas dans ces chiffres.",
    },
    moveTraysHere: "Déplacer des plaques ici",
    checkPlantHealthHere: "Contrôler la santé des plantes ici",
    moveEverything: "Tout déplacer…",
    moveAllTo: {
      one: "Déplacer {growing} vers",
      other: "Tout déplacer ({growing}) vers",
    },
    choose: "Choisir…",
    moveThem: {
      one: "Déplacer",
      other: "Tout déplacer",
    },
    printPlaceLabel: "Imprimer l'étiquette d'emplacement",
    placesInside2: {
      one: "{count} emplacement à l'intérieur",
      other: "{count} emplacements à l'intérieur",
    },
    showFewerPlaces: "Voir moins d'emplacements",
    showAllPlaces: "Voir les {count} emplacements",
    seedKeptHere: "Graines gardées ici",
    openInSeedStore: "Ouvrir dans Réserve de graines",
    thereIsNoSeedInStock: "Il n'y a pas de graines en stock ici.",
    seedStoreNeedsAConnectionTo:
      "La réserve de graines a besoin d'une connexion pour se charger. Revenez voir quand vous aurez du réseau.",
    lookingForSeedHere: "Recherche de graines ici…",
    whatsHere: "Ce qu'il y a ici",
    openInProduction: "Ouvrir dans Production",
    showingAllCrops: "Les {count} cultures sont affichées.",
    showingOfCrops: "{fewestCrops} cultures affichées sur {count}.",
    showFewer: "Voir moins",
    showAllHere: "Tout voir ici",
    nothingIsGrowingHereAtThe: "Rien ne pousse ici en ce moment.",
    photos: "Photos",
    changeThisPlace: "Modifier cet emplacement",
    moveInto: "Déplacer vers…",
    addInside: "Ajouter à l'intérieur",
    changeType: "Changer le type",
    stopUsing: "Ne plus utiliser",
    type: "Type",
    thereIsNowhereSuitableForThis:
      "Il n'y a pas encore d'endroit adapté à cet emplacement. Ajoutez une réserve de graines pour une boîte, ou un site pour les autres emplacements.",
    putItInside: "Le mettre à l'intérieur de",
    aSiteStandsOnItsOwn:
      "Un site est indépendant : il ne sera plus à l'intérieur d'un autre emplacement. Ce qu'il contient ne bouge pas.",
    itsLabelNumberStaysTheSame:
      "Son numéro d'étiquette reste le même, les étiquettes déjà imprimées fonctionnent donc toujours.",
    thisChangesWhetherTraysHereOr:
      "Cela change si les plaques d'ici, ou des emplacements à l'intérieur, comptent comme sous abri pour les passeports phytosanitaires.",
    moveIt: "Déplacer",
  },
} as const;
