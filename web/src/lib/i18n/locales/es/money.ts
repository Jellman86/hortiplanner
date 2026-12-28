export const money = {
  costs: {
    whatItCost: {
      seed: "Lo que costó la semilla",
      plants: "Lo que costaron las plantas",
      cuttings: "Lo que costaron los esquejes",
    },
    noVatEither: {
      seed: "Esta planta no lleva IVA, así que se considera que la semilla tampoco lo lleva.",
      plants:
        "Esta planta no lleva IVA, así que se considera que las plantas compradas tampoco lo llevan.",
      cuttings:
        "Esta planta no lleva IVA, así que se considera que los esquejes tampoco lo llevan.",
      cost: "Esta planta no lleva IVA, así que se considera que el coste tampoco lo lleva.",
    },
    addedCostOf: {
      seed: "{name} añadió el coste de la semilla el {day}.",
      plants: "{name} añadió el coste de las plantas el {day}.",
      cuttings: "{name} añadió el coste de los esquejes el {day}.",
      cost: "{name} añadió esto el {day}.",
    },
    saidItCostNothing: {
      seed: "{name} indicó el {day} que la semilla no costó nada.",
      plants: "{name} indicó el {day} que las plantas no costaron nada.",
      cuttings: "{name} indicó el {day} que los esquejes no costaron nada.",
    },
    nobodyKnows: {
      seed: "Has indicado que nadie sabe cuánto costó la semilla, así que este lote no tiene total.",
      plants:
        "Has indicado que nadie sabe cuánto costaron las plantas, así que este lote no tiene total.",
      cuttings:
        "Has indicado que nadie sabe cuánto costaron los esquejes, así que este lote no tiene total.",
    },
    fromSupplierInvoice: {
      seed: "La semilla viene de la factura de {supplier} del {day}, que indica el coste y su IVA.",
      plants:
        "Las plantas vienen de la factura de {supplier} del {day}, que indica el coste y su IVA.",
      cuttings:
        "Los esquejes vienen de la factura de {supplier} del {day}, que indica el coste y su IVA.",
    },
    nobodyHasSaid: {
      seed: "Nadie ha indicado cuánto costó la semilla de este lote, así que no se puede calcular lo que ha costado el lote.",
      plants:
        "Nadie ha indicado cuánto costaron las plantas de este lote, así que no se puede calcular lo que ha costado el lote.",
      cuttings:
        "Nadie ha indicado cuánto costaron los esquejes de este lote, así que no se puede calcular lo que ha costado el lote.",
    },
    rowNames: {
      seed: "Semilla",
      plants: "Plantas",
      cuttings: "Esquejes",
    },
    nobodyHasSaidYet: {
      seed: "Nadie ha indicado todavía cuánto costó la semilla, así que no hay total. Puedes añadirlo en Costes por completar, dentro de Cifras.",
      plants:
        "Nadie ha indicado todavía cuánto costaron las plantas, así que no hay total. Puedes añadirlo en Costes por completar, dentro de Cifras.",
      cuttings:
        "Nadie ha indicado todavía cuánto costaron los esquejes, así que no hay total. Puedes añadirlo en Costes por completar, dentro de Cifras.",
    },
    saidNobodyKnows: {
      seed: "Has indicado que nadie sabe cuánto costó la semilla.",
      plants: "Has indicado que nadie sabe cuánto costaron las plantas.",
      cuttings: "Has indicado que nadie sabe cuánto costaron los esquejes.",
    },
    whatCostWithVat: {
      seed: "Coste de la semilla con IVA (£)",
      plants: "Coste de las plantas con IVA (£)",
      cuttings: "Coste de los esquejes con IVA (£)",
    },
    whatWentIn: {
      seed: "Los costes son lo que se puso en las plantas: la semilla, las macetas, el sustrato y lo demás que se añada aquí. Los ingresos son por cuánto se vendieron. No se incluyen sueldos, calefacción ni alquiler.",
      plants:
        "Los costes son lo que se puso en las plantas: la compra de las plantas, las macetas, el sustrato y lo demás que se añada aquí. Los ingresos son por cuánto se vendieron. No se incluyen sueldos, calefacción ni alquiler.",
      cuttings:
        "Los costes son lo que se puso en las plantas: los esquejes, las macetas, el sustrato y lo demás que se añada aquí. Los ingresos son por cuánto se vendieron. No se incluyen sueldos, calefacción ni alquiler.",
    },
    whatDidItCost: {
      seed: "¿Cuánto costó esta semilla? (£)",
      plants: "¿Cuánto costaron estas plantas en total? (£)",
      cuttings: "¿Cuánto costaron estos esquejes? (£)",
    },
    batchCost: {
      seed: "Coste de la semilla del lote {code}",
      plants: "Coste de las plantas del lote {code}",
      cuttings: "Coste de los esquejes del lote {code}",
    },
    replaced: {
      replacedAmount: "Sustituido: {amount}, añadido por {name} el {day}.",
      replacedAmountFor:
        "Sustituido: {amount} de {note}, añadido por {name} el {day}.",
      removedAmount: "Quitado: {amount}, añadido por {name} el {day}.",
      removedAmountFor:
        "Quitado: {amount} de {note}, añadido por {name} el {day}.",
      saidNothing: "Sustituido: {name} indicó el {day} que no costó nada.",
      saidNotKnown:
        "Sustituido: {name} indicó el {day} que nadie sabe cuánto costó.",
      removedCost: "Sustituido: {name} quitó el coste el {day}.",
    },
    pots: {
      oneSize: {
        one: "Es {count} planta en {size} a {withVat} con IVA, es decir, {beforeVat} sin IVA.",
        other:
          "Son {count} plantas en {size} a {withVat} cada una con IVA, es decir, {beforeVat} sin IVA.",
      },
      size: {
        one: "{count} planta se pasó a {size} a {withVat} con IVA, es decir, {beforeVat} sin IVA.",
        other:
          "{count} plantas se pasaron a {size} a {withVat} cada una con IVA, es decir, {beforeVat} sin IVA.",
      },
      oneSizeAbout: {
        one: "Es {count} planta en {size} a {withVat} con IVA, es decir, unas {beforeVat} sin IVA.",
        other:
          "Son {count} plantas en {size} a {withVat} cada una con IVA, es decir, unas {beforeVat} sin IVA.",
      },
      sizeAbout: {
        one: "{count} planta se pasó a {size} a {withVat} con IVA, es decir, unas {beforeVat} sin IVA.",
        other:
          "{count} plantas se pasaron a {size} a {withVat} cada una con IVA, es decir, unas {beforeVat} sin IVA.",
      },
    },
    altogether: {
      same: "En total ha costado {withVat}, lo mismo con IVA y sin IVA.",
      withVatFirst:
        "En total ha costado {withVat} con IVA, o {beforeVat} sin IVA.",
      beforeVatFirst:
        "En total ha costado {beforeVat} sin IVA, o {withVat} con IVA.",
    },
    allLost: {
      same: "Se perdieron todas las plantas de este lote, y con ellas todo el coste: {withVat}, lo mismo con IVA y sin IVA.",
      withVatFirst:
        "Se perdieron todas las plantas de este lote, y con ellas todo el coste: {withVat} con IVA, o {beforeVat} sin IVA.",
      beforeVatFirst:
        "Se perdieron todas las plantas de este lote, y con ellas todo el coste: {beforeVat} sin IVA, o {withVat} con IVA.",
    },
    eachPlant: {
      same: {
        one: "{count} planta sigue creciendo o se ha vendido, así que ha costado unas {withVat}, lo mismo con IVA y sin IVA.",
        other:
          "{count} plantas siguen creciendo o se han vendido, así que cada una ha costado unas {withVat}, lo mismo con IVA y sin IVA.",
      },
      withVatFirst: {
        one: "{count} planta sigue creciendo o se ha vendido, así que ha costado unas {withVat} con IVA, o unas {beforeVat} sin IVA.",
        other:
          "{count} plantas siguen creciendo o se han vendido, así que cada una ha costado unas {withVat} con IVA, o unas {beforeVat} sin IVA.",
      },
      beforeVatFirst: {
        one: "{count} planta sigue creciendo o se ha vendido, así que ha costado unas {beforeVat} sin IVA, o unas {withVat} con IVA.",
        other:
          "{count} plantas siguen creciendo o se han vendido, así que cada una ha costado unas {beforeVat} sin IVA, o unas {withVat} con IVA.",
      },
    },
    lost: {
      same: {
        one: "Se perdió {count}. Había costado unas {withVat}, lo mismo con IVA y sin IVA.",
        other:
          "Se perdieron {count}. Entre todas habían costado unas {withVat}, lo mismo con IVA y sin IVA.",
      },
      withVatFirst: {
        one: "Se perdió {count}. Había costado unas {withVat} con IVA, o unas {beforeVat} sin IVA.",
        other:
          "Se perdieron {count}. Entre todas habían costado unas {withVat} con IVA, o unas {beforeVat} sin IVA.",
      },
      beforeVatFirst: {
        one: "Se perdió {count}. Había costado unas {beforeVat} sin IVA, o unas {withVat} con IVA.",
        other:
          "Se perdieron {count}. Entre todas habían costado unas {beforeVat} sin IVA, o unas {withVat} con IVA.",
      },
    },
    takings: {
      invoiced: {
        one: "Se vendió {count} con factura por {amount}.",
        other: "Se vendieron {count} con factura por {amount}.",
      },
      fromTrays: {
        one: "Se vendió {count} de la bandeja por {amount}.",
        other: "Se vendieron {count} de la bandeja por {amount}.",
      },
      invoicedBeforeVat: {
        one: "Se vendió {count} con factura por {amount} sin IVA.",
        other: "Se vendieron {count} con factura por {amount} sin IVA.",
      },
      fromTraysBeforeVat: {
        one: "Se vendió {count} de la bandeja por {amount} sin IVA.",
        other: "Se vendieron {count} de la bandeja por {amount} sin IVA.",
      },
      noPrice: {
        one: "Se vendió {count} de la bandeja sin registrar el precio, así que no cuenta en los ingresos.",
        other:
          "Se vendieron {count} de la bandeja sin registrar el precio, así que no cuentan en los ingresos.",
      },
      moreWithNoPrice: {
        one: "Se vendió {count} más de la bandeja sin registrar el precio, así que no cuenta en los ingresos.",
        other:
          "Se vendieron {count} más de la bandeja sin registrar el precio, así que no cuentan en los ingresos.",
      },
    },
    soFar: {
      finishedCostNothing:
        "Este lote ha terminado. Ingresó {taken} y no costó nada, así que ganó {made}.",
      takenOnly: {
        alone:
          "Ha ingresado {taken} y no ha costado nada, así que lleva ganadas {made}.",
        stillToSell: {
          one: "Ha ingresado {taken} y no ha costado nada, así que lleva ganadas {made}, con {count} planta por vender.",
          other:
            "Ha ingresado {taken} y no ha costado nada, así que lleva ganadas {made}, con {count} plantas por vender.",
        },
      },
      beforeVat: {
        finishedMade:
          "Este lote ha terminado. Ingresó {taken} y costó {cost}, ambos sin IVA, así que ganó {made}.",
        finishedLost:
          "Este lote ha terminado. Ingresó {taken} y costó {cost}, ambos sin IVA, así que perdió {lost}.",
        finishedEven:
          "Este lote ha terminado. Ingresó {taken} y costó {cost}, ambos sin IVA, así que ni ganó ni perdió.",
        costOnly: {
          alone: "Hasta ahora ha costado {cost} sin IVA.",
          stillToSell: {
            one: "Hasta ahora ha costado {cost} sin IVA, con {count} planta por vender.",
            other:
              "Hasta ahora ha costado {cost} sin IVA, con {count} plantas por vender.",
          },
        },
        made: {
          alone:
            "Ha ingresado {taken} y ha costado {cost}, ambos sin IVA, así que lleva ganadas {made}.",
          stillToSell: {
            one: "Ha ingresado {taken} y ha costado {cost}, ambos sin IVA, así que lleva ganadas {made}, con {count} planta por vender.",
            other:
              "Ha ingresado {taken} y ha costado {cost}, ambos sin IVA, así que lleva ganadas {made}, con {count} plantas por vender.",
          },
        },
        notYet: {
          alone:
            "Hasta ahora ha costado {cost} y ha ingresado {taken}, ambos sin IVA.",
          stillToSell: {
            one: "Hasta ahora ha costado {cost} y ha ingresado {taken}, ambos sin IVA, con {count} planta por vender.",
            other:
              "Hasta ahora ha costado {cost} y ha ingresado {taken}, ambos sin IVA, con {count} plantas por vender.",
          },
        },
      },
      withVat: {
        finishedMade:
          "Este lote ha terminado. Ingresó {taken} y costó {cost} con IVA, así que ganó {made}.",
        finishedLost:
          "Este lote ha terminado. Ingresó {taken} y costó {cost} con IVA, así que perdió {lost}.",
        finishedEven:
          "Este lote ha terminado. Ingresó {taken} y costó {cost} con IVA, así que ni ganó ni perdió.",
        costOnly: {
          alone: "Hasta ahora ha costado {cost} con IVA.",
          stillToSell: {
            one: "Hasta ahora ha costado {cost} con IVA, con {count} planta por vender.",
            other:
              "Hasta ahora ha costado {cost} con IVA, con {count} plantas por vender.",
          },
        },
        made: {
          alone:
            "Ha ingresado {taken} y ha costado {cost} con IVA, así que lleva ganadas {made}.",
          stillToSell: {
            one: "Ha ingresado {taken} y ha costado {cost} con IVA, así que lleva ganadas {made}, con {count} planta por vender.",
            other:
              "Ha ingresado {taken} y ha costado {cost} con IVA, así que lleva ganadas {made}, con {count} plantas por vender.",
          },
        },
        notYet: {
          alone:
            "Hasta ahora ha costado {cost} con IVA y ha ingresado {taken}.",
          stillToSell: {
            one: "Hasta ahora ha costado {cost} con IVA y ha ingresado {taken}, con {count} planta por vender.",
            other:
              "Hasta ahora ha costado {cost} con IVA y ha ingresado {taken}, con {count} plantas por vender.",
          },
        },
      },
    },
    about: "unas {money}",
    pleasePutTheCostInAs:
      "Escribe el coste en libras y peniques, por ejemplo 2.99.",
    nobodyHasSaidHowMuchOf:
      "Nadie ha indicado cuánto era IVA, así que se considera con el IVA del {rate} incluido.",
    youSaidThereWasNoVat:
      "Has indicado que no llevaba IVA, así que las dos cifras son iguales.",
    youSaidItIncludedVatAt: "Has indicado que incluía el IVA del {rate}.",
    youSaidWasThePriceBefore:
      "Has indicado que {amountPaid} era el precio sin IVA, y se ha añadido el IVA del {rate}.",
    theseWereCuttingsTakenHereSo:
      "Son esquejes tomados aquí, así que no costó nada comprarlos.",
    someOfTheSeedIsStill:
      "{from} Todavía queda parte de la semilla en el almacén de semillas, así que esta es la parte del coste de este lote.",
    otherBatchesWereStartedFromThe:
      "{from} De la misma factura salieron otros lotes y queda semilla en el almacén de semillas, así que el coste se reparte entre todos.",
    otherBatchesWereStartedFromThe2:
      "{from} De la misma factura salieron otros lotes y queda semilla en el almacén de semillas, así que esta es la parte del coste de este lote.",
    otherBatchesWereStartedFromThe3:
      "{from} De la misma factura salieron otros lotes, así que el coste se reparte a partes iguales, porque uno se sembró sin contar.",
    otherBatchesWereStartedFromThe4:
      "{from} De la misma factura salieron otros lotes, así que esta es la parte del coste de este lote según las plantas con las que empezó cada uno.",
    theSupplierInvoiceNowGivesThis:
      "La factura del proveedor ya indica el coste de este lote, así que la respuesta del {addedAt} de que no costó nada ya no cuenta.",
    theSupplierInvoiceNowGivesThis2:
      "La factura del proveedor ya indica el coste de este lote, así que las {amountPaid} escritas el {addedAt} ya no cuentan.",
    withNoVat: "{paid} sin IVA",
    includingVatAt: "{paid} con el IVA del {rate} incluido",
    beforeVatAt: "{paid} más el IVA del {rate}",
    somethingElse: "Otra cosa: {note}",
    theNurseryIsRegisteredForVat:
      "El vivero está registrado a efectos de IVA, así que puede recuperar el IVA de sus compras. Las cifras que cuentan son las que no llevan IVA; las que lo llevan son para comparar.",
    theNurseryIsntRegisteredForVat:
      "El vivero no está registrado a efectos de IVA, así que no puede recuperar el IVA de sus compras. Las cifras que cuentan son las que llevan IVA; las que no lo llevan son para comparar.",
    thatMakesItWithVatAnd: "Son {withVat} con IVA y {beforeVat} sin IVA.",
    batch: "{commonName}, lote {traceabilityCode}",
    itIsntInATrayNow: "Ahora no está en ninguna bandeja.",
    itsInTrays: {
      one: "Está en la bandeja {trays}.",
      other: "Está en las bandejas {trays}.",
    },
    itArrivedOnAndIsntIn: "Llegó el {day} y ahora no está en ninguna bandeja.",
    itArrivedOnAndIsIn: {
      one: "Llegó el {day} y está en la bandeja {trays}.",
      other: "Llegó el {day} y está en las bandejas {trays}.",
    },
    itWasSownOnAndIsnt:
      "Se sembró el {day} y ahora no está en ninguna bandeja.",
    itWasSownOnAndIs: {
      one: "Se sembró el {day} y está en la bandeja {trays}.",
      other: "Se sembró el {day} y está en las bandejas {trays}.",
    },
    potsAndCompostForArentCounted: {
      one: "No se cuentan las macetas ni el sustrato de {missing}, porque ese tamaño no tiene coste de trasplante.",
      other:
        "No se cuentan las macetas ni el sustrato de {missing}, porque esos tamaños no tienen coste de trasplante.",
    },
    plantsWerePottedWithNoPot: {
      one: "1 planta se trasplantó sin registrar el tamaño de maceta, así que su maceta no se cuenta.",
      other:
        "{count} plantas se trasplantaron sin registrar el tamaño de maceta, así que sus macetas no se cuentan.",
    },
    thesePlantsHaventBeenCountedYet:
      "Estas plantas todavía no se han contado, así que el coste no se puede repartir entre ellas.",
    nothingHasBeenSpentOnThis:
      "No se ha gastado nada en este lote, así que sus plantas no han costado nada.",
    noneOfThisBatchsPlantsAre:
      "No queda ninguna planta de este lote entre las que repartir el coste.",
    n1FewerWasFoundAtA:
      "En un recuento se encontró 1 menos. No cuenta como perdida.",
    fewerWereFoundAtAStock:
      "En un recuento se encontraron {value} menos. No cuentan como perdidas.",
    moreWereFoundAtAStock: {
      one: "En un recuento se encontró 1 más de lo registrado, así que también comparte el coste.",
      other:
        "En un recuento se encontraron {count} más de lo registrado, así que también comparten el coste.",
    },
    nothingFromThisBatchHasBeen: "Todavía no se ha vendido nada de este lote.",
    alreadyCounted: "Eso ya está contado en lo que ha costado cada planta.",
  },
  moneyFigures: {
    till: {
      ThisYear:
        "La caja ha ingresado {taken} este año. Las ventas registradas desde bandejas suman {trays} en el mismo tiempo.",
      LastYear:
        "La caja ingresó {taken} el año pasado. Las ventas registradas desde bandejas sumaron {trays} en el mismo tiempo.",
      All: "La caja ha ingresado {taken} en total, y las ventas registradas desde bandejas suman {trays}.",
    },
    startedThisYear: "Empezados este año",
    startedLastYear: "Empezados el año pasado",
    allOfThem: "Todas",
    notKnownYet: "Todavía no se sabe",
    withVat: "{pair} con IVA",
    beforeVat: "{pair} sin IVA",
    soFar: "{amount} hasta ahora",
    batchesHaveNoCostYetSo: {
      one: "1 lote todavía no tiene coste, así que las cifras de su planta están incompletas.",
      other:
        "{count} lotes todavía no tienen coste, así que las cifras de sus plantas están incompletas.",
    },
    whatWasSpentAndMadeSo:
      "Lo gastado y ganado hasta ahora solo cuenta los lotes que tienen coste.",
    batchesAreLeftOutOfThe: {
      one: "1 lote queda fuera de los costes y el beneficio porque nadie sabe cuánto costó. Lo que ingresó sí cuenta.",
      other:
        "{count} lotes quedan fuera de los costes y el beneficio porque nadie sabe cuánto costaron. Lo que ingresaron sí cuenta.",
    },
    noBatchesHaveBeenStartedThis:
      "Todavía no se ha empezado ningún lote este año.",
    noBatchesWereStartedLastYear: "El año pasado no se empezó ningún lote.",
    nothingHasACostOrA: "Todavía no hay ningún coste ni venta registrados.",
    ofTheseTakingsIsFromPlants:
      "{unbatched} de estos ingresos son de plantas vendidas sin decir de qué lote, así que cuentan para la planta pero no para ningún lote.",
    ofTheTakingsForIsFrom:
      "{unbatched} de los ingresos de {commonName} son de plantas vendidas sin decir de qué lote, así que cuentan para la planta pero no para ningún lote.",
    takenFromPlants: "ingresado por plantas",
    spentOnWhatWentIntoThem: "gastado en producirlas",
    spentSoFarOnWhatWent: "gastado hasta ahora en producirlas",
    whatWasSpentOnWhatWent:
      "Todavía no se sabe lo que se gastó en producirlas.",
    whatWasMadeIsntKnownYet: "Todavía no se sabe lo que se ganó.",
    moreSpentThanTaken: "más gastado que ingresado",
    moreSpentThanTakenSoFar: "más gastado que ingresado hasta ahora",
    madeSoFar: "ganado hasta ahora",
    countingOnlyBatchesWithAKnown: "solo los lotes con coste conocido",
    wentOnPlantsThatWereLost: "gastado en plantas perdidas",
    whatWentOnPlantsThatWere:
      "Todavía no se sabe lo que se gastó en plantas perdidas.",
    theCostAndProfitFiguresCouldnt:
      "No se han podido cargar las cifras de costes y beneficio. Vuelve a intentarlo en un momento.",
    costWithVat: "Coste con IVA",
    costBeforeVat: "Coste sin IVA",
    plant: "Planta",
    batches: "Lotes",
    sold: "Vendido",
    takings: "Ingresos",
    theFiguresThatCount: "las cifras que cuentan",
    profit: "Beneficio",
    costForEachPlant: "Coste por planta",
    lostPlantsHadCost: "Coste de las plantas perdidas",
    cost: "Coste",
    byYearStarted: "Por año de inicio",
    takingsByYearStarted: "Ingresos por año de inicio",
    yearStarted: "Año de inicio",
    bySupplier: "Por proveedor",
    takingsBySupplier: "Ingresos por proveedor",
    supplier: "Proveedor",
    exVat: "sin IVA {cost}",
    incVat: "con IVA {cost}",
    whatThePlantsCostAndMade: "Lo que costaron y dieron las plantas",
    batchesToCount: "Lotes que se cuentan",
    workingOutTheFigures: "Calculando las cifras…",
    lostPlantsValue: "valor de las plantas perdidas",
    goToCostsToFillIn: "Ir a Costes por completar",
    whatEachPlantCostAndMade: "Lo que costó y dio cada planta",
    seeTheNumbers: "Ver los números",
    eachPlant: "Cada planta",
    downloadTheseFiguresCsv: "Descargar estas cifras (CSV)",
  },
  money: {
    incomeLogged: {
      last12Months: "Ingresos registrados (últimos 12 meses)",
      taxYear: "Ingresos registrados (este año fiscal)",
      calendarYear: "Ingresos registrados (este año natural)",
      allTime: "Ingresos registrados (todos los meses registrados)",
    },
    spendingLogged: {
      last12Months: "Gastos registrados (últimos 12 meses)",
      taxYear: "Gastos registrados (este año fiscal)",
      calendarYear: "Gastos registrados (este año natural)",
      allTime: "Gastos registrados (todos los meses registrados)",
    },
    owedOnBills: {
      one: "Esto debemos a proveedores, por {count} factura de proveedor sin pagar.",
      other:
        "Esto debemos a proveedores, por {count} facturas de proveedor sin pagar.",
    },
    owedOnInvoices: {
      one: "Esto nos deben los clientes, por {count} factura de venta sin pagar.",
      other:
        "Esto nos deben los clientes, por {count} facturas de venta sin pagar.",
    },
    last12Months: "Últimos 12 meses",
    thisTaxYear: "Este año fiscal",
    thisCalendarYear: "Este año natural",
    allTime: "Desde el principio",
    allDates: "Todas las fechas",
    thisTaxYear6AprTo: "Este año fiscal (del 6 abr al 5 abr)",
    lastTaxYear6AprTo: "El año fiscal pasado (del 6 abr al 5 abr)",
    thisQuarter: "Este trimestre",
    lastQuarter: "El trimestre pasado",
    excludingVat: "Sin IVA",
    includingVat: "Con IVA",
    compostPotsAndSundries: "Sustrato, macetas y material vario",
    seeds: "Semillas",
    boughtInPlants: "Plantas compradas",
    inTheLast12Months: "En los últimos 12 meses",
    inThisTaxYear: "En este año fiscal",
    inThisCalendarYear: "En este año natural",
    acrossAllRecordedMonths: "En todos los meses registrados",
    tradeInvoicesAndSupplierInvoicesExclude:
      "Las facturas de venta y de proveedor van sin IVA. Los ingresos de caja se quedan como se escribieron, porque no se sabe cuánto IVA llevan. Los totales que los incluyen pueden contener IVA.",
    tradeInvoicesAndSupplierInvoicesInclude:
      "Las facturas de venta y de proveedor llevan IVA. Los ingresos de caja se muestran como se escribieron.",
    theNurseryIsntRegisteredForVat:
      "El vivero no está registrado a efectos de IVA, así que las cifras de abajo incluyen el IVA pagado en facturas de proveedor, porque no se puede recuperar.",
    youAreComparingSupplierInvoicesBefore:
      "Estás comparando facturas de proveedor sin IVA. Cambia a Con IVA para ver su coste completo.",
    moneyFiguresCouldntBeLoadedJust:
      "No se han podido cargar las cifras de dinero. Vuelve a intentarlo en un momento.",
    takingsSaved: "{amount} guardado para el {day}.",
    takingsAreAlreadyEnteredForThat:
      "Ya hay ingresos registrados para ese día. Anúlalos primero si necesitas escribirlos de nuevo.",
    pleaseCheckTheDateAndAmount: "Comprueba la fecha y el importe.",
    day: "Día",
    taken: "Ingresado",
    notes: "Notas",
    month: "Mes",
    income: "Ingresos",
    spending: "Gastos",
    difference: "Diferencia",
    runningTotal: "Total acumulado",
    voidTheTakingsFor: "¿Anular los ingresos del {takenOn}?",
    thoseTakingsCouldntBeVoidedJust:
      "No se han podido anular esos ingresos. Vuelve a intentarlo.",
    voidTheTakingsFor2: "Anular los ingresos del {takenOn}",
    void: "Anular",
    money: "Dinero",
    moneyFigures: "cifras de dinero",
    salesAndSpendingUseTheDates:
      "Las ventas y los gastos usan las fechas de las facturas de venta, las facturas de proveedor, las notas de abono y los registros de caja. Las fechas de pago pueden ser otras.",
    addADaysTakings: "Añadir los ingresos de un día",
    date: "Fecha",
    amountTaken: "Importe ingresado (£)",
    saveTakings: "Guardar ingresos",
    ukVatRegistrationThreshold: "Umbral de registro del IVA en el Reino Unido",
    loggedSalesOverTheLast12:
      "Las ventas registradas en los últimos 12 meses superan las £90,000",
    loggedSalesOverTheLast122:
      "Las ventas registradas en los últimos 12 meses se acercan a las £90,000",
    keepAnEyeOnThe90: "Vigila el umbral británico de IVA de £90,000",
    salesLoggedInHortiplannerOverThe:
      "Las ventas registradas en Hortiplanner en los últimos 12 meses suman {rolling12Income}. Solo cuenta lo que se ha escrito aquí, no el efectivo ni otros ingresos del negocio que lleves en otro sitio. Compara la facturación total del negocio con el umbral británico de registro del IVA de £90,000 y consulta a tu asesoría si hace falta.",
    fromApril2027SoleTradersWith:
      "Desde abril de 2027, los autónomos con ingresos computables de más de £30,000 también deben usar Making Tax Digital for Income Tax. Guarda los registros de impuestos e IVA al menos 6 años.",
    govUkRegisterForVat: "GOV.UK: registrarse a efectos de IVA (en inglés)",
    govUkMakingTaxDigital: "GOV.UK: Making Tax Digital (en inglés)",
    ledgerViewOptions: "Opciones del libro mensual",
    monthsToShow: "Meses que se muestran",
    vatOnFigures: "IVA en las cifras",
    balancesNotPaidYetIncludeVat:
      "{vatRegistered} Los saldos sin pagar llevan IVA y abarcan todas las fechas.",
    weOweSuppliersThis: "Esto debemos a proveedores.",
    seeWhoWeOwe: "Ver a quién debemos",
    youDontOweSuppliersAnything: "No debes nada a proveedores.",
    customersOweUsThis: "Esto nos deben los clientes.",
    seeWhoOwesUs: "Ver quién nos debe",
    customersDontOweYouAnything: "Los clientes no te deben nada.",
    ofItemsMarkedAsNotFor:
      "{notForNurseryLeftOutNet} de artículos marcados como ajenos al vivero no se cuentan en los gastos. Puedes incluirlos en Datos del vivero.",
    whereTheMoneyWent: "En qué se fue el dinero",
    spendingCategories: "tipos de gasto",
    howSpendingInThisPeriodWas:
      "Cómo se repartieron los gastos de este periodo entre lo que compraste.",
    spendingByWhatWasBought: "Gastos por tipo de compra",
    monthlyLedger: "Libro mensual",
    income2: "Ingresos: {income}",
    spending2: "Gastos: {spending}",
    difference2: "Diferencia: {difference}",
    runningTotal2: "Total acumulado: {runningNet}",
    showRecent6Months: "Ver los últimos 6 meses",
    showAllMonths: "Ver todos los meses",
    recentTakings: "Ingresos recientes",
    takings: "ingresos",
    noTakingsHaveBeenEnteredYet: "Todavía no se han registrado ingresos.",
    exportForYourAccountant: "Exportar para tu asesoría",
    accountantExport: "Exportación para la asesoría",
    datesToExport: "Fechas que exportar",
    downloadForTheAccountantCsv: "Descargar para la asesoría (CSV)",
  },
  losses: {
    uncountedTrays: {
      one: "{plants} + {count} bandeja sin contar",
      other: "{plants} + {count} bandejas sin contar",
    },
    uncountedTrays2: {
      one: "{count} bandeja sin contar",
      other: "{count} bandejas sin contar",
    },
  },
  costsToFillIn: {
    theListOfBatchesCouldntBe:
      "No se ha podido cargar la lista de lotes. Vuelve a intentarlo en un minuto.",
    theBatchesWillShowWhenTheres: "Los lotes aparecerán cuando haya cobertura.",
    someoneElseHasAlreadyAnsweredFor:
      "Otra persona ya ha respondido por el lote {traceabilityCode}, así que lo que escribiste no se ha guardado y el lote ya no está en esta lista.",
    theAnswerForBatchCouldntBe:
      "No se ha podido guardar la respuesta del lote {traceabilityCode}. Vuelve a intentarlo en un minuto.",
    batchIsSavedAsCostingNothing:
      "Guardado que el lote {traceabilityCode} no costó nada.",
    theCostOfBatchIsSaved:
      "El coste del lote {traceabilityCode} está guardado.",
    sayThatNobodyKnowsWhatThis:
      "¿Indicar que nadie sabe cuánto costó este lote? Quedará fuera de las cifras de costes y beneficio y, como ahora no está en ninguna bandeja, después no se podrá cambiar.",
    youveSaidNobodyKnowsWhatBatch:
      "Has indicado que nadie sabe cuánto costó el lote {traceabilityCode}.",
    sayThatNobodyKnowsWhatAny: {
      one: "¿Indicar que nadie sabe cuánto costó este lote? Quedará fuera de las cifras de costes y beneficio. Si sigue en una bandeja, podrás añadir su coste después desde ella.",
      other:
        "¿Indicar que nadie sabe cuánto costaron estos {count} lotes? Quedarán fuera de las cifras de costes y beneficio. A los que sigan en una bandeja podrás añadirles el coste después desde ella.",
    },
    thoseAnswersCouldntBeSavedPlease:
      "No se han podido guardar esas respuestas. Vuelve a intentarlo en un minuto.",
    nothingWasChangedBecauseSomeoneHad:
      "No se ha cambiado nada, porque alguien ya había respondido por todos.",
    youveSaidNobodyKnowsWhatThose: {
      one: "Has indicado que nadie sabe cuánto costó ese lote.",
      other: "Has indicado que nadie sabe cuánto costaron esos {count} lotes.",
    },
    backToFigures: "Volver a Cifras",
    costsToFillIn: "Costes por completar",
    everyBatchHasACostOr:
      "Todos los lotes tienen coste, o has indicado que no se sabe.",
    theseBatchesHaveNoCostYet:
      "Estos lotes todavía no tienen coste. En cada uno, escribe cuánto costaron la semilla o las plantas con IVA, o indica que no costó nada o que no lo sabes. En un lote de semilla, indicar que no costó nada o que no lo sabes también confirma que era semilla propia o sobrante sin factura de proveedor. Un lote cuyo coste no sabes queda fuera de las cifras de costes y beneficio.",
    batchesHaveNoCostYet: {
      one: "1 lote todavía no tiene coste.",
      other: "{count} lotes todavía no tienen coste.",
    },
    saveTheCost: "Guardar el coste",
    sayWhereItCameFrom: "Indicar de dónde vino",
    itCostNothing: "No costó nada",
    iDontKnow: "No lo sé",
    iDontKnowWhatAnyOf: "No sé cuánto costó ninguno de estos",
  },
  seasonalCashChart: {
    backToZeroOrAbove: "De nuevo en cero o más: {month}",
    lowestPoint: "Punto más bajo: {runningNet}",
    incomeAndSpending: "Ingresos y gastos",
    incomeAndSpending2: "ingresos y gastos",
    chartLegend: "Leyenda del gráfico",
    income: "Ingresos",
    spending: "Gastos",
    runningTotal: "Total acumulado",
    noIncomeOrSpendingHasBeen:
      "Todavía no hay ingresos ni gastos registrados. Añade los ingresos de un día o una factura de proveedor para ver aquí tus ventas y gastos.",
    nothingWasRecordedInThisPeriod:
      "Todavía no hay nada registrado en este periodo. Elige Desde el principio para ver meses anteriores.",
    incomeAndSpendingByMonth: "Ingresos y gastos por mes",
    incomeSpendingRunningTotal:
      "{month}: ingresos {income}, gastos {spending}, total acumulado {runningNet}",
    lowestPoint2: "Punto más bajo",
    backToZeroOrAbove2: "De nuevo en cero o más",
    previousMonth: "Mes anterior",
    nextMonth: "Mes siguiente",
    monthDifference: "Diferencia del mes",
  },
  figures: {
    about: "un {percent} aproximadamente",
    plant: "Planta",
    started: "Empezadas",
    germination: "Germinación",
    survival: "Supervivencia",
    lost: "Pérdida",
    counted: "Recuento +/−",
    sold: "Vendido",
    growingNow: "En cultivo ahora",
    survivalBySupplier: "Supervivencia por proveedor",
    supplier: "Proveedor",
    survivalByPlace: "Supervivencia por ubicación",
    place: "Ubicación",
    arrived: "Recibido",
    lostThere: "Perdidas allí",
    survivalByPlace2: "supervivencia por ubicación",
    survivalByMonthStarted: "Supervivencia por mes de inicio",
    month: "Mes",
    growingFiguresCouldntBeLoadedJust:
      "No se han podido cargar las cifras de cultivo. Vuelve a intentarlo en un momento.",
    figures: "Cifras",
    howThePlantsAreGrowing: "Cómo van las plantas",
    workingOutTheGrowingFigures: "Calculando las cifras de cultivo…",
    thereAreNoGrowingFiguresYet:
      "Todavía no hay cifras de cultivo. Cuando empieces lotes y registres germinación, pérdidas y ventas, esta página mostrará lo que costó y dio cada planta y cómo de bien sobrevivió.",
    startABatch: "Empezar un lote",
    germinationAndSurvivalForEachPlant:
      "Germinación y supervivencia de cada planta",
    lossesByReason: "Pérdidas por motivo",
    plantsLostByReason: "Plantas perdidas, por motivo",
    seeTheNumbers: "Ver los números",
    eachPlant: "Cada planta",
    stockCountAdjustments: "Ajustes de recuento",
  },
  traceCost: {
    whatThisBatchCostCouldntBe: "No se ha podido cargar el coste de este lote.",
    whatThisBatchCostWillShow:
      "El coste de este lote aparecerá cuando haya cobertura.",
    whatItCostAndTook: "Lo que costó e ingresó",
    showWhatItCost: "Ver lo que costó e ingresó",
    hideWhatItCost: "Ocultar lo que costó e ingresó",
    nothingHasBeenSpentOnThis:
      "Hasta ahora no se ha gastado nada en este lote.",
  },
  batchCosting: {
    theCostsCouldntBeFetchedJust: "No se han podido cargar los costes.",
    costsAndTakingsWillShowWhen:
      "Los costes e ingresos aparecerán cuando haya cobertura.",
    someoneChangedThatCostInThe:
      "Mientras tanto, alguien ha cambiado ese coste. Así está ahora.",
    thatCostCouldntBeSavedPlease:
      "No se ha podido guardar ese coste. Compruébalo y vuelve a intentarlo.",
    saved: "Guardado.",
    theCostIsChanged: "El coste se ha cambiado.",
    theCostIsAdded: "El coste se ha añadido.",
    theCostIsSaved: "El coste se ha guardado.",
    theVatIsSaved: "El IVA se ha guardado.",
    removeForItStaysInThe:
      "¿Quitar {amountPaid} de {note}? Se queda en la lista de respuestas anteriores.",
    theCostIsRemoved: "El coste se ha quitado.",
    changeTheCost: "Cambiar el coste",
    changeTheVat: "Cambiar el IVA",
    costsAndTakings: "Costes e ingresos",
    batch: "Lote {traceabilityCode}",
    whatItCost: "Lo que costó",
    addWhatItCost: "Añadir cuánto costó",
    iDontKnowWhatItCost: "No sé cuánto costó",
    whatBatchCost: "Coste del lote {traceabilityCode}",
    what: "Qué",
    theFiguresThatCount: ", las cifras que cuentan",
    withVat: "Con IVA{theFiguresThatCount}",
    beforeVat: "Sin IVA",
    beforeVat2: "Sin IVA{theFiguresThatCount}",
    withVat2: "Con IVA",
    notKnown: "Desconocido",
    noAnswerYet: "Todavía sin respuesta",
    goToSupplierInvoices: "Ir a Facturas de proveedor",
    potsAndCompost: "Macetas y sustrato",
    notCounted: "No contado",
    goToPotSizes: "Ir a Tamaños de maceta",
    altogether: "En total",
    addAnotherCost: "Añadir otro coste",
    howMuchVatWasInThis: "¿Cuánto IVA llevaba este coste?",
    theStandardRate: "El tipo general, {standardRate}%",
    theReducedRate: "El tipo reducido, {reducedRate}%",
    noneASellerWhoIsntRegistered:
      "Nada. Un vendedor que no está registrado a efectos de IVA no lo cobra.",
    isThePriceWithTheVat: "¿{amountPaid} es el precio con el IVA incluido?",
    yesItsWhatWasPaid: "Sí, es lo que se pagó.",
    noItsThePriceBeforeVat: "No, es el precio sin IVA.",
    saveTheVat: "Guardar el IVA",
    changeThisCost: "Cambiar este coste",
    whatWasIt: "¿Qué era?",
    whatDidItCostWithVat: "¿Cuánto costó, con IVA? (£)",
    theyCostNothingBecauseTheyWere: "No costaron nada, porque eran un regalo.",
    itCostNothingBecauseItWas:
      "No costó nada, porque era semilla nuestra o un regalo.",
    addThisCost: "Añadir este coste",
    saveTheCost: "Guardar el coste",
    whatEachPlantHasCost: "Lo que ha costado cada planta",
    whatItHasTaken: "Lo que ha ingresado",
    earlierAnswers: "Respuestas anteriores",
  },
  addCost: {
    theCostIsKeptOnThis:
      "El coste se guarda en este dispositivo y se enviará cuando haya cobertura.",
    whatDidItCost: "¿Cuánto costó?",
    putInWhatWasPaidFor:
      "Escribe lo que se pagó por todas, con IVA, y no el precio de una.",
    putInWhatWasPaidFor2:
      "Escribe lo que se pagó por la semilla de la que se sembró este lote, con IVA, como figura en el sobre o en el recibo. Si solo se sembró parte de un sobre, escribe más o menos esa parte del precio.",
    saveTheCost: "Guardar el coste",
  },
} as const;
