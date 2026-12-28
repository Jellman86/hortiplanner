export const settings = {
  assistantSettings: {
    usingFree: "Está a usar {model}, que é gratuito. Não lê fotografias.",
    usingFreeReadsPhotos:
      "Está a usar {model}, que é gratuito e lê fotografias.",
    usingUnder:
      "Está a usar {model}, que custa menos de 0.1¢ por pergunta. Não lê fotografias.",
    usingUnderReadsPhotos:
      "Está a usar {model}, que custa menos de 0.1¢ por pergunta e lê fotografias.",
    usingAbout:
      "Está a usar {model}, que custa cerca de {cents}¢ por pergunta. Não lê fotografias.",
    usingAboutReadsPhotos:
      "Está a usar {model}, que custa cerca de {cents}¢ por pergunta e lê fotografias.",
    thisMonth: "{amount} este mês",
    thisMonthQuestions: {
      one: "{amount} este mês, {count} pergunta",
      other: "{amount} este mês, {count} perguntas",
    },
    theAiAssistantSettingsCouldntBe:
      "Não foi possível carregar as definições do assistente de IA.",
    openroutersListOfModelsCouldntBe:
      "Não foi possível obter a lista de modelos do OpenRouter. Tente mais tarde.",
    under01AQuestion: "menos de 0.1¢ por pergunta",
    aboutAQuestion: "cerca de {each}¢ por pergunta",
    thatKeyDoesntLookRightOpenrouter:
      "Essa chave não parece correta. As chaves do OpenRouter começam por sk-or-.",
    yourAiAssistantSettingsCouldntBe:
      "Não foi possível guardar as definições do assistente de IA. Tente de novo.",
    theKeyHasBeenTakenAway:
      "A chave foi removida, por isso Perguntar ao Hortiplanner fica desligado até adicionar outra.",
    saved: "Guardado.",
    aiAssistant: "Assistente de IA",
    askHortiplannerAnswersQuestionsAboutPlants:
      "Perguntar ao Hortiplanner responde a perguntas sobre plantas e sobre os registos do viveiro, e vê fotografias de plantas, com um modelo de IA que escolhe no OpenRouter. Paga ao OpenRouter o que for gasto. O Hortiplanner não acrescenta nada.",
    loadingAiAssistantSettings: "A carregar as definições do assistente de IA…",
    openrouterKey: "Chave do OpenRouter",
    aKeyIsSaved: "Há uma chave guardada.",
    noKeyHasBeenAddedYet: "Ainda não foi adicionada nenhuma chave.",
    itHasSpentOfItsLimit: "Gastou ${spent} do limite de ${limit}.",
    itHasSpentWithNoLimit: "Gastou ${spent}, sem limite definido.",
    gettingAKey: "Obter uma chave",
    signUpAtOpenrouterAndAdd:
      "Registe-se no OpenRouter e adicione algum saldo.",
    goToOpenrouter: "Ir para o OpenRouter",
    createAKeyAndGiveIt:
      "Crie uma chave e dê-lhe o limite mensal que achar bem.",
    pasteItHereItsKeptEncrypted:
      "Cole-a aqui. Fica guardada de forma cifrada e nunca mais é mostrada.",
    key: "Chave",
    savedLeaveBlankToKeepIt: "Guardada. Deixe em branco para a manter.",
    skOr: "sk-or-…",
    takeTheKeyAway: "Remover a chave",
    whoCanAsk: "Quem pode perguntar",
    staffCanAskTooNotOnly:
      "A equipa também pode perguntar, não só o proprietário",
    eachPersonCanAskUpTo:
      "Cada pessoa pode fazer até 40 perguntas por hora. O verdadeiro teto de gastos é o limite que definir para a chave em openrouter.ai. De início, a IA nunca vê clientes, dinheiro nem quem registou o trabalho, mas as notas são enviadas tal como foram escritas. O Hortiplanner mostra-lhe quanto custaram as perguntas de cada pessoa, mas nunca o que foi perguntado. Quando alguém inicia sessão com a própria conta, as conversas ficam guardadas só para essa pessoa e não é possível abri-las. Estão na base de dados e nas respetivas cópias de segurança.",
    allowAskHortiplannerToReadNursery:
      "Permitir que Perguntar ao Hortiplanner leia as finanças e compras do viveiro (só o proprietário)",
    offByDefaultWhenTurnedOn:
      "Desligado de início. Se o ligar, Perguntar ao Hortiplanner pode responder às suas perguntas sobre finanças, compras, faturas de venda, custos dos lotes, contactos de fornecedores e passaportes fitossanitários ou expedições emitidos, quando inicia sessão como proprietário no seu próprio dispositivo. A equipa e as sessões com PIN em dispositivos partilhados nunca veem estes dados, e o e-mail, o telefone e a morada dos clientes nunca são enviados.",
    model: "Modelo",
    youreUsing: "Está a usar {model}.",
    chooseOneThenPressSaveEvery:
      "Escolha um e prima Guardar. Todos os modelos da lista conseguem consultar informação.",
    claudeGeminiGpt: "claude, gemini, gpt…",
    onlyOnesThatReadPhotos: "Só os que leem fotografias",
    readsPhotos: "{item} · lê fotografias",
    noModelsMatchThat: "Nenhum modelo corresponde.",
    spentByEachPerson: "Gasto por pessoa",
    inAll: "{inAll} no total",
    nobodyHasAskedAnythingYet: "Ainda ninguém perguntou nada.",
    theseAreInUsDollarsBecause:
      "Os valores estão em dólares americanos, porque é assim que o OpenRouter cobra. Quem pode perguntar vê quanto custaram as próprias perguntas.",
  },
  importSpreadsheet: {
    fileHasRows: {
      one: "{file} tem {count} linha. Verifique a que corresponde cada coluna.",
      other:
        "{file} tem {count} linhas. Verifique a que corresponde cada coluna.",
    },
    rowsLeftOut: {
      one: "A linha {rows} fica de fora.",
      other: "As linhas {rows} ficam de fora.",
    },
    broughtIn: {
      Plants: {
        one: "Foi importada {count} planta de {file}.",
        other: "Foram importadas {count} plantas de {file}.",
      },
      Suppliers: {
        one: "Foi importado {count} fornecedor de {file}.",
        other: "Foram importados {count} fornecedores de {file}.",
      },
      Customers: {
        one: "Foi importado {count} cliente de {file}.",
        other: "Foram importados {count} clientes de {file}.",
      },
    },
    toBringIn: {
      Plants: {
        one: "{count} planta nova para importar.",
        other: "{count} plantas novas para importar.",
      },
      Suppliers: {
        one: "{count} fornecedor novo para importar.",
        other: "{count} fornecedores novos para importar.",
      },
      Customers: {
        one: "{count} cliente novo para importar.",
        other: "{count} clientes novos para importar.",
      },
    },
    notYet: {
      Plants: {
        one: "{count} planta nova, mas nada será guardado até todas as linhas estarem certas.",
        other:
          "{count} plantas novas, mas nada será guardado até todas as linhas estarem certas.",
      },
      Suppliers: {
        one: "{count} fornecedor novo, mas nada será guardado até todas as linhas estarem certas.",
        other:
          "{count} fornecedores novos, mas nada será guardado até todas as linhas estarem certas.",
      },
      Customers: {
        one: "{count} cliente novo, mas nada será guardado até todas as linhas estarem certas.",
        other:
          "{count} clientes novos, mas nada será guardado até todas as linhas estarem certas.",
      },
    },
    bringIn: {
      Plants: {
        one: "Importar {count} planta",
        other: "Importar {count} plantas",
      },
      Suppliers: {
        one: "Importar {count} fornecedor",
        other: "Importar {count} fornecedores",
      },
      Customers: {
        one: "Importar {count} cliente",
        other: "Importar {count} clientes",
      },
    },
    plants: "Plantas",
    suppliers: "Fornecedores",
    customers: "Clientes",
    theSpreadsheetColumnsCouldntBeLoaded:
      "Não foi possível carregar as colunas da folha de cálculo. Tente de novo daqui a pouco.",
    thatFileHasNoRowsUnder:
      "Esse ficheiro não tem linhas por baixo dos títulos. Guarde a folha de cálculo como CSV e tente de novo.",
    someOfTheseWereAddedBy:
      "Outra pessoa acabou de adicionar alguns destes. Verifique-os de novo.",
    upTo2000RowsCan: "Podem importar-se até 2,000 linhas de cada vez.",
    thoseRowsCouldntBeCheckedPlease:
      "Não foi possível verificar essas linhas. Tente de novo.",
    bringInFromASpreadsheet: "Importar de uma folha de cálculo",
    saveTheSpreadsheetAsCsvFirst:
      "Guarde primeiro a folha de cálculo como CSV (no Excel, Numbers ou Google Sheets: Exportar ou Transferir, e depois CSV). A primeira linha deve ter os títulos das colunas. O que já está registado fica como está.",
    whatsInIt: "O que contém?",
    chooseTheSpreadsheetCsv: "Escolher a folha de cálculo (CSV)",
    optional: "{field} (opcional)",
    notInTheSpreadsheet: "Não está na folha de cálculo",
    column: "Coluna {index}",
    matchMoreColumnsMore: "Associar mais colunas (mais {count})",
    chooseTheColumnFor: "Escolha a coluna para: {missing}.",
    areAlreadyRecordedAndWillBe: {
      one: "1 já está registado e fica como está.",
      other: "{count} já estão registados e ficam como estão.",
    },
    row: "Linha {row}:",
    putThemRightInTheSpreadsheet:
      "Corrija-as na folha de cálculo e escolha-a de novo, ou deixe essas linhas de fora.",
    leaveOutThoseRows: "Deixar essas linhas de fora",
    checkTheRows: "Verificar as linhas",
  },
  staff: {
    signsInWith: {
      password: "Inicia sessão com palavra-passe.",
      passkey: "Inicia sessão com chave de acesso.",
      staffLogin: "Inicia sessão com o acesso da equipa.",
      passwordOrPasskey: "Inicia sessão com palavra-passe ou chave de acesso.",
      passwordOrStaffLogin:
        "Inicia sessão com palavra-passe ou com o acesso da equipa.",
      passkeyOrStaffLogin:
        "Inicia sessão com chave de acesso ou com o acesso da equipa.",
      anyOfThem:
        "Inicia sessão com palavra-passe, chave de acesso ou o acesso da equipa.",
    },
    theStaffListCouldntBeLoaded: "Não foi possível carregar a lista da equipa.",
    nobodySignsInSoEveryDevice:
      "Ninguém inicia sessão, por isso cada dispositivo entra diretamente como equipa do viveiro.",
    everyoneSignsInByTappingTheir: "Todos iniciam sessão tocando no nome.",
    eachPersonSignsInTheWay:
      "Cada pessoa inicia sessão da forma que definir aqui.",
    everyoneNeedsAPasswordPasskeyOr:
      "Todos precisam de palavra-passe, chave de acesso ou acesso da equipa.",
    theQrCodeCouldntBeDrawn:
      "Não foi possível criar o código QR. Partilhe ou copie antes a ligação.",
    yourHortiplannerInvitation: "O seu convite para o Hortiplanner",
    aPinMustBe4To: "Um PIN tem de ter entre 4 e 6 dígitos.",
    aPasswordMustBeAtLeast:
      "A palavra-passe tem de ter pelo menos 8 caracteres.",
    theyTapTheirName: "Toca no nome.",
    theySignInByTappingTheir: "Inicia sessão tocando no nome.",
    tappingTheirNameIsTurnedOff:
      "Tocar no nome está desligado, por isso defina uma palavra-passe ou um PIN.",
    theySignInWithAShared:
      "Inicia sessão só com PIN num dispositivo partilhado.",
    theyCantSignInYet: "Ainda não pode iniciar sessão.",
    someoneWithThatNameIsAlready: "Já há alguém com esse nome na lista.",
    thatPersonCouldntBeAddedJust:
      "Não foi possível adicionar essa pessoa. Tente de novo.",
    hasBeenAdded: "{addedName} já está na lista.",
    thatInvitationCouldntBeMadeJust:
      "Não foi possível criar o convite. Tente de novo.",
    theirNewPinHasBeenSaved: "O novo PIN foi guardado.",
    thatPinCouldntBeSavedJust: "Não foi possível guardar o PIN. Tente de novo.",
    theirPasswordHasBeenSaved: "A palavra-passe foi guardada.",
    thatPasswordCouldntBeSavedJust:
      "Não foi possível guardar a palavra-passe. Tente de novo.",
    thatTuneIsTooBigUse:
      "Esse som é demasiado grande. Use um ficheiro com menos de 4 MB.",
    thatFileCantBePlayedOn:
      "Esse ficheiro não pode ser tocado num telemóvel. Use MP3, M4A ou WAV.",
    theTuneCouldntBeSavedPlease:
      "Não foi possível guardar o som. Tente de novo.",
    theSignInTuneHasBeen: "O som de início de sessão foi guardado.",
    thatPictureCouldntBeSavedPlease:
      "Não foi possível guardar essa imagem. Utilize uma fotografia.",
    theirPictureHasBeenSaved: "A fotografia foi guardada.",
    theirPictureHasBeenRemoved: "A fotografia foi removida.",
    thePictureCouldntBeRemovedPlease:
      "Não foi possível remover a fotografia. Tente de novo.",
    theirSignInTuneHasBeen: "O som de início de sessão foi removido.",
    theTuneCouldntBeRemovedPlease:
      "Não foi possível remover o som. Tente de novo.",
    nowSignsInByTappingTheir: "{name} passa a iniciar sessão tocando no nome.",
    thatCouldntBeChangedJustNow:
      "Não foi possível fazer a alteração. Tente de novo.",
    willSignInByTappingTheir:
      "{name} vai iniciar sessão tocando no nome, sem palavra-passe. Qualquer pessoa na rede do viveiro poderia fazer o mesmo.",
    isBackOnTheListSend:
      "{name} está de novo na lista. Envie um novo convite ou defina uma palavra-passe ou um PIN de dispositivo partilhado para que possa voltar a iniciar sessão.",
    thatPersonCouldntBeRestoredJust:
      "Não foi possível repor essa pessoa. Tente de novo.",
    personalDetailsAndAskHortiplannerConversatio:
      "Os dados pessoais e as conversas com o Hortiplanner de {name} foram removidos. O nome foi mantido porque há registos de passaportes fitossanitários britânicos que o referem.",
    theirPersonalDetailsAndAskHortiplanner:
      "Os dados pessoais e as conversas com o Hortiplanner foram removidos e o nome foi substituído.",
    thosePersonalDetailsCouldntBeRemoved:
      "Não foi possível remover esses dados pessoais. Tente de novo.",
    removeSAskHortiplannerConversationsAnd:
      "Remover as conversas com o Hortiplanner e os dados pessoais de {name}? Como há registos de passaportes fitossanitários que o referem, o nome será mantido por causa da rastreabilidade exigida por lei.",
    removeSPersonalDetailsAndAsk:
      'Remover os dados pessoais e as conversas com o Hortiplanner de {name}, e substituir o nome nos trabalhos anteriores por "Former staff member"? Não é possível anular.',
    hasLeftTheirPasswordSharedDevice:
      "{name} já não trabalha aqui? A palavra-passe, o PIN de dispositivo partilhado, as chaves de acesso, o acesso da equipa, a fotografia, o som e os tokens de API serão apagados, e deixará de poder iniciar sessão.",
    thereMustAlwaysBeAtLeast:
      "Tem de haver sempre pelo menos um proprietário ativo.",
    youCantRemoveYourOwnAccount: "Não pode remover a sua própria conta.",
    thatPersonCouldntBeMarkedAs:
      "Não foi possível registar a saída dessa pessoa. Tente de novo.",
    nowHasOwnerAccess: "{name} tem agora acesso de proprietário.",
    removedOwnerAccessFrom: "{name} já não tem acesso de proprietário.",
    giveThisPersonAPasswordPasskey:
      "Antes de dar acesso de proprietário a esta pessoa, defina-lhe uma palavra-passe, uma chave de acesso ou o acesso da equipa.",
    theirOwnerAccessCouldntBeChanged:
      "Não foi possível alterar o acesso de proprietário.",
    theirOwnerAccessCouldntBeChanged2:
      "Não foi possível alterar o acesso de proprietário. Tente de novo.",
    staff: "Equipa",
    addAPerson: "Adicionar uma pessoa",
    loadingStaff: "A carregar a equipa…",
    youCanChangeThisForThe:
      "{level} Pode alterar isto para todo o viveiro em Início de sessão.",
    goToSigningIn: "Ir para Início de sessão",
    name: "Nome",
    howTheySignIn: "Como inicia sessão",
    justTapTheirName: "Basta tocar no nome",
    aPasswordYouGiveThem: "Uma palavra-passe definida por si",
    sendThemAnInvitation: "Enviar um convite",
    addAndInviteThem: "Adicionar e convidar",
    passwordAtLeast8Characters: "Palavra-passe (pelo menos 8 caracteres)",
    pinForASharedPhoneOr:
      "PIN para um telemóvel ou tablet partilhado (4 a 6 algarismos, opcional)",
    addThisPerson: "Adicionar esta pessoa",
    letThemScanThisWithTheir:
      "Peça-lhe que leia este código com o telemóvel ou envie-lhe a ligação. Funciona uma vez, durante 7 dias.",
    qrCodeOfTheInvitationLink: "Código QR da ligação do convite",
    share: "Partilhar",
    copied: "Copiado",
    copyLink: "Copiar ligação",
    owner: "Proprietário",
    newPin: "Novo PIN",
    savePin: "Guardar PIN",
    newPasswordAtLeastCharacters:
      "Nova palavra-passe (pelo menos {value} caracteres)",
    savePassword: "Guardar palavra-passe",
    picture: "Fotografia",
    itsShownBesideTheirNameWhen:
      "Aparece ao lado do nome ao iniciar sessão, nos dispositivos partilhados e aqui. Cada pessoa pode alterar a sua em A minha conta.",
    changeThePicture: "Alterar a fotografia",
    chooseAPicture: "Escolher uma foto",
    removeThePicture: "Remover a fotografia",
    signInTune: "Som de início de sessão",
    itPlaysOnSDeviceEach:
      "Toca no dispositivo de {name} sempre que inicia sessão, e pode ser desligado aí. Pode ser um ficheiro MP3, M4A ou WAV até 4 MB.",
    changeTheTune: "Alterar o som",
    chooseATune: "Escolher um som",
    savingTheTune: "A guardar o som…",
    playIt: "Ouvir",
    removeTheTune: "Remover o som",
    invitationFor: "Convite para {name}",
    inviteByPhone: "Convidar por telemóvel",
    setPassword: "Definir palavra-passe",
    signInByNameOnly: "Entrar só com o nome",
    pictureAndTune: "Fotografia e som",
    aTuneIsSet: ", som definido",
    markAsLeft: "Marcar saída",
    makeOwner: "Tornar proprietário",
    removeOwnerAccess: "Retirar acesso de proprietário",
    removeOwnerAccessFromTheyWill:
      "Retirar o acesso de proprietário a {name}? Poderá continuar a registar o trabalho diário, mas deixa de ter acesso às finanças, às definições e à alteração de listas.",
    makeAnOwnerTheyWillBe:
      "Dar a {name} acesso de proprietário? Poderá gerir locais, plantas, finanças, faturas, equipa e definições.",
    confirmRemoval: "Confirmar que retira",
    confirmMakeOwner: "Confirmar proprietário",
    peopleWhoHaveLeft: "Pessoas que saíram",
    welcomeBack: "Repor na lista",
    removePersonalDetails: "Remover dados pessoais",
    personalDetailsRemoved: "Dados pessoais removidos.",
    personalDetailsRemovedTheirNameIs:
      "Dados pessoais removidos. O nome é mantido porque há registos de passaportes fitossanitários que o referem.",
  },
  printing: {
    inASentence: {
      PlantLabel: "etiquetas de planta",
      ContainerLabel: "etiquetas de tabuleiro",
      BenchCard: "cartões de bancada",
      PlantPassport: "passaportes fitossanitários",
      PackagePassport: "passaportes de volume",
      PlaceLabel: "etiquetas de local",
      Invoice: "faturas de venda",
    },
    zplZebraCitizenAndPrintersThat:
      "ZPL: Zebra, Citizen e impressoras compatíveis",
    tsplTscAndPrintersThatCopy: "TSPL: TSC e impressoras compatíveis",
    plantLabels: "Etiquetas de planta",
    plant: "Planta",
    trayLabels: "Etiquetas de tabuleiro",
    tray: "Tabuleiro",
    benchCards: "Cartões de bancada",
    benchCard: "Cartão de bancada",
    plantPassports: "Passaportes fitossanitários",
    passport: "Passaporte",
    packagePassports: "Passaportes de volume",
    packagePassport: "Passaporte de volume",
    placeLabels: "Etiquetas de local",
    place: "Local",
    selfAdhesiveSticker: "Etiqueta autocolante",
    stickInSoilTag: "Etiqueta de espetar na terra",
    loopLockTieTag: "Etiqueta de laço",
    benchCardOrTag: "Cartão ou etiqueta de bancada",
    gapOrNotchBetweenLabels: "Intervalo ou entalhe entre etiquetas",
    blackMarkOnTheBacking: "Marca preta no papel de suporte",
    continuousRollNoGaps: "Rolo contínuo (sem intervalos)",
    thermalTransferResinRibbon: "Transferência térmica (fita de resina)",
    directThermalNoRibbonIndoor: "Térmica direta (sem fita, interior)",
    zebraZt230203DpiEthernet: "Zebra ZT230 (203 dpi, Ethernet)",
    industrialMetalPrinterTakes76Mm:
      "Impressora industrial metálica. Aceita mandris de 76 mm, fitas de resina de 450 m e etiquetas rígidas de espetar.",
    zebraZt230: "Zebra ZT230",
    zebraZt230Zt410300DpiEthernet: "Zebra ZT230 / ZT410 (300 dpi, Ethernet)",
    highResolutionIndustrialZebraForFine:
      "Zebra industrial de alta resolução para texto fino, códigos QR densos e rolos grandes.",
    zebraZt300Dpi: "Zebra ZT (300 dpi)",
    zebraGx430tZd421t300Dpi: "Zebra GX430t / ZD421t (300 dpi)",
    compactDesktopZebraForPotStickers:
      "Zebra compacta de secretária para autocolantes de vaso e passaportes fitossanitários.",
    pottingBenchZebra: "Zebra da bancada de envasamento",
    tscTe310Ttp345300Dpi: "TSC TE310 / TTP-345 (300 dpi, TSPL)",
    aDesktopPrinterThatTakes300:
      "Impressora de secretária que aceita fitas de resina de 300 m e usa TSPL.",
    tscLabelPrinter: "Impressora de etiquetas TSC",
    citizenClS631300DpiZpl: "Citizen CL-S631 (300 dpi, ZPL)",
    aMetalPrinterThatTakes360:
      "Impressora metálica que aceita fitas de 360 m e etiquetas grossas de espetar. Fala a linguagem da Zebra (ZPL).",
    citizenClS631: "Citizen CL-S631",
    usbPrinterViaRaspberryPiP910nd:
      "Impressora USB através de Raspberry Pi (p910nd)",
    connectsAUsbLabelPrinterThrough:
      "Liga uma impressora de etiquetas USB através de um Raspberry Pi na porta 9100, 9101 ou 9102.",
    benchPrinterPi: "Impressora de bancada (Pi)",
    otherNetworkLabelPrinter: "Outra impressora de etiquetas em rede",
    chooseTheLanguageResolutionAndPort:
      "Escolha a linguagem, a resolução e a porta.",
    n200MicronPvcSoilTags76:
      "Etiquetas de espetar em PVC de 200 mícrones, mandril de 76 mm, ponta de 25 mm livre",
    bluepoint9825MmStickIn: "Etiquetas de espetar Bluepoint de 98 × 25 mm",
    n110Mm300MFullResin: "110 mm × 300 m de resina pura (enrolamento exterior)",
    leavesThePointed25MmSoil:
      "Deixa em branco a ponta de 25 mm, para o nome e o preço ficarem acima do substrato.",
    polyTacWetWaterproofPotTray:
      "Autocolantes impermeáveis Poly-Tac Wet para vasos e tabuleiros, mandril de 45 mm",
    bluepoint5134MmPotStickers: "Autocolantes de vaso Bluepoint de 51 × 34 mm",
    waterproofGlossSyntheticLabelsMadeTo:
      "Etiquetas sintéticas brilhantes e impermeáveis, feitas para colar em vasos húmidos.",
    standardWaterproofPolypropylenePotTrayAnd:
      "Rolo normal de polipropileno impermeável para vasos, tabuleiros e passaportes",
    n5025MmPolypropyleneLabels: "Etiquetas de polipropileno de 50 × 25 mm",
    fullResinRibbonOutsideWound: "Fita de resina pura (enrolamento exterior)",
    wideWaterproofSyntheticStickersForBench:
      "Autocolantes sintéticos largos e impermeáveis para cartões de bancada e volumes",
    n100149MmBenchPackageLabels:
      "Etiquetas de bancada e de volume de 100 × 149 mm",
    slim19MmPvcStickIn:
      "Etiquetas finas de espetar em PVC de 19 mm, com a ponta de 25 mm livre",
    n10019MmSlimStickIn: "Etiquetas finas de espetar de 100 × 19 mm",
    mm: "{widthMm} × {heightMm} mm",
    checkThatTheNameAndPrice:
      "Verifique se o nome e o preço estão nítidos e depois esfregue a tinta com o polegar molhado.",
    scanTheSquareCodeWithA:
      "Leia o código quadrado com um telemóvel ou um leitor USB para verificar se funciona.",
    checkThatThePricesAndCare:
      "Verifique se os preços e as notas de cuidado se leem a um passo de distância.",
    checkThatEveryPartFromA:
      "Verifique se todas as partes, de A a D, estão claras e completas.",
    checkThatEveryPlantIsListed:
      "Verifique se cada planta aparece com os seus próprios dados de passaporte.",
    scanTheSquareCodeFromAs:
      "Leia o código quadrado da maior distância a que vai ser usado.",
    thisKindIsMadeForA:
      "Este tipo é feito para um rolo mais largo, como 100 × 149 mm, por isso aqui pode ficar pequeno demais para se ler.",
    aPlaceLabelIsEasierTo:
      "Uma etiqueta de local lê-se melhor num rolo mais largo, como 100 × 149 mm.",
    itsSwitchedOnAndAnsweringIt:
      "Está ligada e responde. Não consegue informar o Hortiplanner sobre as etiquetas ou a fita, por isso verifique-as à vista.",
    itHasRunOutOfLabels: "Ficou sem etiquetas.",
    itHasRunOutOfRibbon: "Ficou sem fita.",
    itsPrintHeadIsOpen: "A cabeça de impressão está aberta.",
    itsPaused: "Está em pausa.",
    itsPrintHeadIsTooHot: "A cabeça de impressão está demasiado quente.",
    itsPrintHeadIsTooCold: "A cabeça de impressão está demasiado fria.",
    itsMemoryIsFull: "A memória está cheia.",
    labelsAreWaitingToPrint: {
      one: "1 etiqueta está à espera de impressão.",
      other: "{count} etiquetas estão à espera de impressão.",
    },
    itsReadyToPrintWithLabels:
      "Está pronta a imprimir, com etiquetas e fita colocadas.",
    itsReadyToPrintWithLabels2:
      "Está pronta a imprimir, com etiquetas colocadas.",
    prints: "Imprime {here}.",
    noLabelsAreSentToThis:
      "Ainda não são enviadas etiquetas para esta impressora.",
    printingHasntBeenMoved: "A impressão não foi deslocada.",
    printingIsMovedMmRight: "A impressão está deslocada {x} mm para a direita.",
    printingIsMovedMmLeft: "A impressão está deslocada {x} mm para a esquerda.",
    printingIsMovedMmDown: "A impressão está deslocada {y} mm para baixo.",
    printingIsMovedMmUp: "A impressão está deslocada {y} mm para cima.",
    printingIsMovedMmRightAnd:
      "A impressão está deslocada {x} mm para a direita e {y} mm para baixo.",
    printingIsMovedMmRightAnd2:
      "A impressão está deslocada {x} mm para a direita e {y} mm para cima.",
    printingIsMovedMmLeftAnd:
      "A impressão está deslocada {x} mm para a esquerda e {y} mm para baixo.",
    printingIsMovedMmLeftAnd2:
      "A impressão está deslocada {x} mm para a esquerda e {y} mm para cima.",
    mmTipSafeZone: "Ponta livre de {deadZone} mm",
    mmSafeMargin: "Margem livre de {deadZone} mm",
    otherRollLoaded:
      "{printer} tem colocado {roll} ({rollWidth} × {rollHeight} mm), mas esta etiqueta mede {width} × {height} mm. Mude o rolo em Definições > Impressoras > Ajustar e testar, ou abra antes o PDF.",
    tipKeptClear:
      "{printer} tem colocado {roll} ({edge} mm livres). O Hortiplanner deixa essa ponta em branco automaticamente. Pode escolher este rolo em Definições > Etiquetas para ver a ponta em branco na pré-visualização.",
  },
  clearRecords: {
    typedWords: "apagar tudo",
    clearEveryRecordThisCantBe:
      "Apagar todos os registos? Não é possível anular, a não ser repondo uma cópia de segurança.",
    theRecordsCouldntBeCleared: "Não foi possível apagar os registos.",
    startAfresh: "Começar do zero",
    thisClearsEveryPlantBatchTray:
      "Isto apaga todas as plantas, lotes, tabuleiros, locais, tamanhos de vaso, fornecedores, compras, receitas de caixa, passaportes fitossanitários, clientes e faturas, incluindo os dados de exemplo.",
    itKeepsEveryonesSignInStaff:
      "Ficam os inícios de sessão, a equipa, os dispositivos partilhados, os dados do viveiro, o logótipo e os modelos de etiqueta. Os registos de passaportes fitossanitários têm normalmente de ser guardados três anos, por isso faça isto apenas antes de introduzir registos reais.",
    typeToConfirm: "Escreva {words} para confirmar",
    clearAllRecords: "Apagar todos os registos",
  },
  labels: {
    plantName: "Nome da planta",
    latinName: "Nome em latim",
    careNotesSunWaterHardiness:
      "Notas de cuidado (sol, água, resistência ao frio)",
    price: "Preço",
    nurseryName: "Nome do viveiro",
    plantLabel: "Etiqueta de planta",
    sticksOnThePotOrPokes:
      "Cola-se no vaso ou espeta-se no substrato para os clientes lerem o nome e o preço.",
    bluepointPotSticker: "Autocolante de vaso Bluepoint",
    bluepointStickInTag: "Etiqueta de espetar Bluepoint",
    careSunWaterHardiness: "Cuidados (sol, água, resistência ao frio)",
    logo: "Logótipo",
    benchCard: "Cartão de bancada",
    standsOnTheSalesBenchTo:
      "Fica na bancada de venda e lê-se a um passo de distância: mostra como cultivar a planta e o preço de cada vaso.",
    bluepointWideSticker: "Autocolante largo Bluepoint",
    prices: "Preços",
    trayLabel: "Etiqueta de tabuleiro",
    goesOnATrayOrPot:
      "Coloca-se num tabuleiro ou grupo de vasos para a equipa a ler ao registar trabalho.",
    placeLabel: "Etiqueta de local",
    goesOnABenchTunnelOr:
      "Coloca-se numa bancada, túnel ou canteiro para a equipa a ler ao mover tabuleiros.",
    plantPassport: "Passaporte fitossanitário",
    theSingleBatchUkPlantPassport:
      "O UK Plant Passport de um só lote emitido pelo viveiro. As partes A a E ficam numa moldura própria.",
    theUkPlantPassportLayoutIs:
      "A disposição do UK Plant Passport é fixada pelas regras da APHA, para que as partes A a E fiquem claras e separadas do texto comercial.",
    printsOnAConsignmentBoxOr:
      "Imprime-se na caixa ou no carro de uma expedição como UK Plant Passport de várias linhas.",
    thePackagePassportLayoutIsFixed:
      "A disposição do passaporte de volume é fixada pelas regras da APHA. Se um volume precisar de várias páginas, o Hortiplanner abre o PDF completo para nada ficar de fora.",
    small: "Pequeno",
    medium: "Médio",
    large: "Grande",
    mm: "{width} × {height} mm",
    widthAndHeightMustEachBe:
      "A largura e a altura têm de ficar cada uma entre {smallestSize} e {largestSize} mm.",
    theBlankEdgesMustLeaveAt:
      "As margens em branco têm de deixar pelo menos {smallestPrintable} × {smallestPrintable} mm para imprimir.",
    most4InchLabelPrintersPrint:
      "A maioria das impressoras de etiquetas de 4 polegadas imprime no máximo {widestPrint} mm de largura, por isso as margens de uma etiqueta de {width} mm ficariam cortadas.",
    mmOnTheLeft: "{left} mm à esquerda",
    mmOnTheRight: "{right} mm à direita",
    mmAtTheTop: "{top} mm em cima",
    mmAtTheBottom: "{bottom} mm em baixo",
    leftBlank: "Em branco: {blank}.",
    noEdgesAreLeftBlank: "Não fica nenhuma margem em branco.",
    mmIsTightForLinesLong:
      "{printableWidthMm} × {printableHeightMm} mm é justo para {enabledCount} linhas. Os nomes compridos encolhem para caber, ou pode esconder um campo ou escolher texto Pequeno para uma impressão mais nítida.",
    mmLeavesPlentyOfRoomFor: {
      one: "{printableWidthMm} × {printableHeightMm} mm dá espaço de sobra para {count} linha.",
      other:
        "{printableWidthMm} × {printableHeightMm} mm dá espaço de sobra para {count} linhas.",
    },
    labelStylesCouldntBeLoadedJust:
      "Não foi possível carregar os tipos de etiqueta. Tente de novo daqui a pouco.",
    theSampleLabelCouldntBeDrawn:
      "Não foi possível criar a etiqueta de amostra. Tente de novo daqui a pouco.",
    theSampleLabelCouldntBeDrawn2:
      "Não foi possível criar a etiqueta de amostra. Verifique a ligação e tente de novo.",
    yourLayoutIsSavedNewLabels:
      "O modelo foi guardado: {about}. As novas etiquetas já o usam.",
    pleaseCheckTheSizeItCan:
      "Verifique o tamanho. Cada lado pode ter de {smallestSize} a {largestSize} mm, com pelo menos 15 × 15 mm para imprimir.",
    sampleSentTo: "Amostra enviada para {name}: {about}.",
    thatDidntPrint: "Não foi impresso.",
    couldNotReachTheServerTo:
      "Não foi possível contactar o servidor para o teste de impressão. Verifique a ligação e tente de novo.",
    labels: "Etiquetas",
    chooseTheSizeOfEachKind:
      "Escolha o tamanho de cada tipo de etiqueta e o que ela mostra. Todas as etiquetas impressas depois de guardar usam a alteração.",
    goToPrinters: "Ir para Impressoras",
    loadingLabelSettings: "A carregar as definições de etiquetas…",
    labelRollsOrPrintersCouldntBe:
      "Não foi possível carregar os rolos ou as impressoras, por isso os que guardou podem não aparecer.",
    whichLabel: "Que etiqueta",
    labelRoll: "Rolo de etiquetas",
    noRollChooseASizeInstead: "Sem rolo, escolher um tamanho",
    theSizeComesFromTheRoll:
      "O tamanho vem do rolo, por isso esta etiqueta mede {size}.",
    labelSize: "Tamanho da etiqueta",
    suggested: "{preset} ({note}, sugerido)",
    suggested2: "{preset} (sugerido)",
    anotherSize: "Outro tamanho…",
    widthMm: "Largura (mm)",
    heightMm: "Altura (mm)",
    measureOneLabelNotTheBacking:
      "Meça uma etiqueta, não o papel de suporte. A largura é medida de lado a lado do rolo.",
    margins: "Margens",
    leaveThePointedEndOfA:
      "Deixe em branco a ponta da etiqueta de espetar, para nada ser impresso na parte que entra no substrato. Em milímetros.",
    left: "Esquerda",
    right: "Direita",
    top: "Em cima",
    bottom: "Em baixo",
    textSize: "Tamanho do texto",
    aLongNameShrinksAutomaticallySo:
      "Um nome comprido encolhe automaticamente para nunca ficar cortado.",
    additionalItems: "Outros elementos",
    show: "Mostrar",
    addALogoUnderNurseryDetails:
      "Adicione um logótipo em Dados do viveiro para aparecer na etiqueta.",
    goToNurseryDetails: "Ir para Dados do viveiro",
    fillInTheNurserysNameUnder:
      "Preencha o nome do viveiro em Dados do viveiro para aparecer na etiqueta.",
    save: "Guardar {about}",
    thisIsntSavedYetSoLabels:
      "Isto ainda não está guardado, por isso as etiquetas são impressas como antes até guardar.",
    sending: "A enviar…",
    saveAndTestOn: "Guardar e testar em {name}",
    testOn: "Testar em {name}",
    openTestPdf: "Abrir PDF de teste",
  },
  features: {
    sensorsAndClimate: "Sensores e clima",
    itsOnTurningItOffHides:
      "Ligado. Se desligar, deixa de ver Clima em Locais e Sensores em Definições.",
    itsOffTurningItOnBrings:
      "Desligado. Se ligar, voltam Clima em Locais e Sensores em Definições.",
    whileItsOffReadingsThatSensors:
      "Enquanto estiver desligado, as leituras enviadas pelos sensores são recusadas.",
    placesMap: "Mapa dos locais",
    itsOnTurningItOffHides2:
      "Ligado. Se desligar, deixa de ver o passo do mapa ao adicionar um local, o mapa na página de cada local e Mapa em Definições com as imagens de satélite.",
    itsOffTurningItOnBrings2:
      "Desligado. Se ligar, voltam o passo do mapa ao adicionar um local, o mapa na página de cada local e Mapa em Definições com as imagens de satélite.",
    plantPassports: "Passaportes fitossanitários britânicos",
    itsOnTurningItOffHides3:
      "Ligado. Se desligar, deixa de ver os passaportes nos tabuleiros, a sua emissão, os passaportes recebidos, Passaportes fitossanitários na barra lateral, a verificação fitossanitária e as expedições em + Novo, as verificações de Xylella, os números de passaporte dos fornecedores e o lembrete de renovação da autorização.",
    itsOffTurningItOnBrings3:
      "Desligado. Se ligar, voltam os passaportes nos tabuleiros, a sua emissão, os passaportes recebidos, Passaportes fitossanitários na barra lateral, a verificação fitossanitária e as expedições em + Novo, as verificações de Xylella, os números de passaporte dos fornecedores e o lembrete de renovação da autorização.",
    motherPlants: "Plantas-mãe",
    itsOnTurningItOffHides4:
      "Ligado. Se desligar, deixa de ver Plantas-mãe em Plantas e a escolha da planta-mãe para as estacas em Novo lote.",
    itsOffTurningItOnBrings4:
      "Desligado. Se ligar, voltam Plantas-mãe em Plantas e a escolha da planta-mãe para as estacas em Novo lote.",
    mothersAlreadyRecordedStillShowOn:
      "As plantas-mãe já registadas continuam a aparecer nos seus lotes.",
    jobs: "Tarefas",
    itsOnTurningItOffHides5:
      "Ligado. Se desligar, deixa de ver as tarefas a fazer em Registar trabalho, a lista de todas as tarefas e o aviso de tarefas atrasadas.",
    itsOffTurningItOnBrings5:
      "Desligado. Se ligar, voltam as tarefas a fazer em Registar trabalho, a lista de todas as tarefas e o aviso de tarefas atrasadas.",
    tradeInvoices: "Faturas de venda",
    itsOnTurningItOffHides6:
      "Ligado. Se desligar, deixa de ver Faturas de venda em Vendas, o aviso de faturas em atraso e as plantas faturadas em Expedições.",
    itsOffTurningItOnBrings6:
      "Desligado. Se ligar, voltam Faturas de venda em Vendas, o aviso de faturas em atraso e as plantas faturadas em Expedições.",
    supplierInvoices: "Faturas de fornecedor",
    itsOnTurningItOffHides7:
      "Ligado. Se desligar, deixa de ver Faturas de fornecedor em Compras e o que se deve aos fornecedores.",
    itsOffTurningItOnBrings7:
      "Desligado. Se ligar, voltam Faturas de fornecedor em Compras e o que se deve aos fornecedores.",
    batchPhotos: "Fotografias de lotes",
    itsOnTurningItOffHides8:
      "Ligado. Se desligar, deixa de ver a faixa de fotografias nos tabuleiros, em Editar lote e no relatório de rastreio.",
    itsOffTurningItOnBrings8:
      "Desligado. Se ligar, volta a faixa de fotografias nos tabuleiros, em Editar lote e no relatório de rastreio.",
    askHortiplannerAi: "Perguntar ao Hortiplanner (IA)",
    itsOnTurningItOffHides9:
      "Ligado. Se desligar, deixa de ver Perguntar ao Hortiplanner em todo o lado e Assistente de IA em Definições.",
    itsOffTurningItOnBrings9:
      "Desligado. Se ligar, voltam Perguntar ao Hortiplanner em todo o lado e Assistente de IA em Definições.",
    itAlsoNeedsAnOpenrouterKey:
      "Também é preciso ter aí uma chave do OpenRouter antes de alguém poder perguntar.",
    costs: "Custos",
    itsOnTurningItOffHides10:
      "Ligado. Se desligar, deixa de ver Custos e receitas em cada tabuleiro, a pergunta sobre o custo da semente ou das plantas de um lote no tabuleiro e em Novo lote, Custos por preencher, o que as plantas custaram e renderam em Números, o custo de envasamento em Armazém de sementes, Tamanhos de vaso e o aviso de lotes sem custo.",
    itsOffTurningItOnBrings10:
      "Desligado. Se ligar, voltam Custos e receitas em cada tabuleiro, a pergunta sobre o custo da semente ou das plantas de um lote no tabuleiro e em Novo lote, Custos por preencher, o que as plantas custaram e renderam em Números, o custo de envasamento em Armazém de sementes, Tamanhos de vaso e o aviso de lotes sem custo.",
    whileItsOffACostAlready:
      "Enquanto estiver desligado, um custo já à espera num telemóvel é guardado na mesma quando for enviado.",
    salesFromTrays: "Vendas a partir dos tabuleiros",
    itsOnTurningItOffHides11:
      "Ligado. Se desligar, deixa de ver Vendido nos tabuleiros.",
    itsOffTurningItOnBrings11:
      "Desligado. Se ligar, volta Vendido nos tabuleiros.",
    salesAlreadyRecordedStillShowIn:
      "As vendas já registadas continuam no histórico de cada tabuleiro e no relatório de rastreio, e uma venda à espera num telemóvel é guardada na mesma quando for enviada.",
    sharedDevices: "Dispositivos partilhados",
    itsOnTurningItOffHides12:
      "Ligado. Se desligar, deixa de ver Dispositivos partilhados em Definições e os PIN de dispositivo partilhado em A minha conta e Equipa.",
    itsOffTurningItOnBrings12:
      "Desligado. Se ligar, voltam Dispositivos partilhados em Definições e os PIN de dispositivo partilhado em A minha conta e Equipa.",
    whileItsOffADeviceAlready:
      "Enquanto estiver desligado, um dispositivo já configurado como partilhado mostra o início de sessão normal.",
    thatCouldntBeChangedPleaseTry:
      "Não foi possível fazer a alteração. Tente de novo.",
    features: "Funcionalidades",
    turnOffWhatTheNurseryDoesnt:
      "Desligue o que o viveiro não usa, para que ninguém o veja. Fica escondido em todo o lado e para todos até ser ligado de novo. Nada do que está registado se perde.",
    theseRulesAreForNurseries:
      "Estas regras são para viveiros em Inglaterra e no País de Gales. Os seus registos de tratamentos são sempre guardados. Enquanto isto estiver desligado, estão em Lista de tratamentos, em Plantas.",
    passportsHeldByPlantHealthHold:
      "Não é possível desligar os passaportes enquanto houver plantas em retenção fitossanitária. Abra o Registo fitossanitário para ver quais são. Quando a retenção terminar, pode desligá-los.",
  },
  about: {
    bsd2Clause: "BSD de 2 cláusulas",
  },
  apiAccess: {
    yourApiTokensCouldNotBe: "Não foi possível carregar os seus tokens de API.",
    yourBrowserCouldNotCopyThat:
      "O navegador não conseguiu copiar automaticamente. Selecione o texto e copie-o.",
    pleaseGiveThisTokenAName:
      "Dê um nome a este token para se lembrar do que o usa.",
    thatTokenCouldNotBeCreated:
      "Não foi possível criar o token. Escolha um nome mais curto e tente de novo.",
    thatTokenCouldNotBeCreated2:
      "Não foi possível criar o token. Tente de novo.",
    revokeAnythingUsingThisTokenWill:
      'Revogar "{name}"? Tudo o que usa este token perde o acesso de imediato.',
    thatTokenCouldNotBeRevoked:
      "Não foi possível revogar o token. Tente de novo.",
    hasBeenRevokedAndCanNo: '"{name}" foi revogado e já não pode ser usado.',
    apiAccess: "Acesso API",
    apiTokensLetAiAgentsAnd:
      "Os tokens de API permitem que agentes de IA e scripts se liguem ao Hortiplanner através do ponto de acesso MCP incluído ou da API REST, com a sua conta de proprietário. Cada alteração fica no histórico do viveiro, e os tokens nunca podem aceder a credenciais, equipa, definições do viveiro, chaves de IA, de sensores ou de mapas, dispositivos partilhados nem outros tokens. Qualquer token pode ler clientes, faturas de venda, faturas de fornecedor, valores e exportações, por isso partilhe-o só com ferramentas de confiança.",
    mcpEndpoint: "Ponto de acesso MCP",
    authorizationBearer: "Authorization: Bearer",
    pointYourAiClientAtThis:
      "Indique este endereço Streamable HTTP ao seu cliente de IA e envie o token num cabeçalho {authorizationBearer}.",
    copiedMcpAddress: "Endereço MCP copiado",
    copyMcpAddress: "Copiar endereço MCP",
    yourNewTokenFor: "O seu novo token para {name}",
    copyThisTokenNowBecauseIt:
      "Copie este token agora, porque não volta a ser mostrado depois de fechar esta caixa ou sair da página. Guarde-o em lugar seguro, como uma palavra-passe.",
    copiedToken: "Token copiado",
    copyToken: "Copiar token",
    iHaveSavedIt: "Já o guardei",
    loadingApiTokens: "A carregar os tokens de API…",
    createAToken: "Criar um token",
    name: "Nome",
    aiAgent: "Agente de IA",
    accessLevel: "Nível de acesso",
    readOnly: "Só leitura",
    readAndWrite: "Leitura e escrita",
    aReadOnlyTokenCannotChange:
      "Um token só de leitura não pode alterar nada, mas pode ler todos os registos do viveiro com a sua conta de proprietário através do MCP e dos caminhos GET da API REST, incluindo clientes, faturas de venda, faturas de fornecedor, valores e a exportação completa.",
    aReadAndWriteTokenCan:
      "Um token de leitura e escrita pode ler todos os registos do viveiro (incluindo clientes, faturas de venda, faturas de fornecedor, valores e a exportação completa), completar fornecedores, logótipos, plantas, pacotes de sementes e ligações a fornecedores através do MCP, e atualizar registos através da API REST do proprietário.",
    createApiToken: "Criar token de API",
    activeTokens: "Tokens ativos",
    youHaveNoActiveApiTokens:
      "Ainda não tem tokens de API ativos. Crie um no formulário quando quiser ligar um agente de IA ou um script.",
    thisTokenStartsWith: "Este token começa por {text}.",
    youCreatedItAndItWas:
      "Criou-o {createdAt}, última utilização {lastUsedAt}.",
    youCreatedItAndItHas: "Criou-o {createdAt} e ainda não foi usado.",
    revokeToken: "Revogar token",
    revokedTokens: "Tokens revogados",
    revoked: "Revogado",
    thisTokenStartedWith: "Este token começava por {text}.",
    itHadReadAndWriteAccess:
      "Tinha acesso de leitura e escrita, foi criado {createdAt} e revogado {revokedAt}.",
    itHadReadOnlyAccessWas:
      "Tinha acesso só de leitura, foi criado {createdAt} e revogado {revokedAt}.",
  },
  confirmSignIn: {
    pleaseEnterYourPassword: "Escreva a sua palavra-passe.",
    tooManyWrongTriesWait15:
      "Demasiadas tentativas erradas. Espere 15 minutos antes de tentar novamente.",
    thatPasswordIsntRightPleaseTry:
      "Essa palavra-passe não está certa. Tente de novo.",
    youSignedInByTappingYour:
      "Iniciou sessão tocando no seu nome ou num dispositivo partilhado, por isso esta sessão não pode confirmar uma palavra-passe. Termine a sessão e entre com a sua palavra-passe ou chave de acesso.",
    thisAccountDoesntHaveAPassword:
      "Esta conta não tem palavra-passe. Termine a sessão e entre de novo com a sua chave de acesso ou com o início de sessão externo.",
    thisSessionCantConfirmYourPassword:
      "Esta sessão não pode confirmar a sua palavra-passe. Termine a sessão e entre de novo.",
    weCouldntConfirmYourPasswordJust:
      "Não foi possível confirmar a sua palavra-passe. Tente de novo.",
    youSignedInByTappingYour2:
      "Iniciou sessão tocando no seu nome ou num dispositivo partilhado, por isso não pode alterar palavras-passe, acessos da equipa nem definições sensíveis nesta sessão. Termine a sessão e entre com a sua palavra-passe ou chave de acesso.",
    itsMoreThanTenMinutesSince:
      "Passaram mais de dez minutos desde que iniciou sessão, por isso precisamos de confirmar a sua identidade. Escreva a sua palavra-passe para continuar.",
    yourPassword: "A sua palavra-passe",
    checking: "A verificar…",
    confirmAndCarryOn: "Confirmar e continuar",
    itsMoreThanTenMinutesSince2:
      "Passaram mais de dez minutos desde que iniciou sessão, por isso precisamos de confirmar a sua identidade. Termine a sessão, entre de novo e volte a tentar.",
  },
  dataAndBackups: {
    backupDetailsCouldntBeLoadedJust:
      "Não foi possível carregar os dados das cópias de segurança. Tente de novo daqui a pouco.",
    theExampleDataCouldntBeLoaded:
      "Não foi possível carregar os dados de exemplo.",
    theExampleDataHasBeenLoaded:
      "Os dados de exemplo foram carregados. Dê uma vista de olhos, porque agora há algo em todos os ecrãs.",
    dataAndBackups: "Dados e cópias de segurança",
    checkingBackupsAndData: "A verificar cópias de segurança e dados…",
    backups: "Cópias de segurança",
    checking: "A verificar…",
    hortiplannerHasntHeardFromItsBackups:
      "O Hortiplanner ainda não tem notícias das cópias de segurança.",
    onANewServerThatsExpected:
      "Num servidor novo é normal até ser feita a primeira cópia horária. Se continuar assim, pergunte a quem trata do servidor.",
    backupsAreRunning: "As cópias de segurança estão a funcionar.",
    backupsMayHaveStoppedRecordsArent:
      "As cópias de segurança podem ter parado. Os registos não estão protegidos até isto ser resolvido, por isso avise quem trata do servidor.",
    lastBackup: "Última cópia de segurança",
    none: "Nenhum",
    lastCopiedAway: "Última cópia para fora",
    theServerBacksHortiplannerUpAnd:
      "O servidor faz a cópia de segurança do Hortiplanner e copia-a para outro computador. Se alguma se atrasar mais de duas horas, o ecrã inicial avisa.",
    takeEverythingOut: "Levar tudo consigo",
    thisDownloadsEveryRecordAtOnce:
      "Descarrega todos os registos de uma vez, com uma folha de cálculo para plantas, lotes, tabuleiros, todo o trabalho feito, faturas de fornecedor, faturas de venda, passaportes, expedições e mais. As fotografias ficam nas cópias de segurança.",
    downloadEverything: "Descarregar tudo",
    exampleData: "Dados de exemplo",
    thisAddsMadeUpPlantsBatches:
      "Acrescenta plantas, lotes, locais, fornecedores, compras e faturas inventados, para ver todos os ecrãs preenchidos antes de entrarem registos verdadeiros.",
    loadExampleData: "Carregar dados de exemplo",
    hortiplannerAlreadyHasPlantsOrBatches:
      'O Hortiplanner já tem plantas ou lotes, por isso não é possível acrescentar dados de exemplo. Use "Começar do zero", mais abaixo, para o esvaziar primeiro.',
    hortiplannerIsKeepingRealRecordsSo:
      'O Hortiplanner guarda registos verdadeiros, por isso os dados de exemplo e "Começar do zero" estão desligados. Os registos de passaportes fitossanitários têm de ser guardados três anos.',
  },
  emailSettings: {
    theEmailSettingsCouldntBeLoaded:
      "Não foi possível carregar as definições de e-mail.",
    weekly: "Todas as semanas",
    theSmtpPortMustBeA:
      "A porta SMTP tem de ser um número inteiro entre 1 e 65535.",
    theseDigestEmailAddressesDoNot:
      "Estes endereços para o resumo não parecem certos: {invalid}.",
    thoseEmailSettingsCouldNotBe:
      "Não foi possível guardar estas definições de e-mail.",
    theSavedSmtpPasswordHasBeen: "A palavra-passe SMTP guardada foi apagada.",
    yourEmailAndAlertSettingsHave:
      "As suas definições de e-mail e avisos foram guardadas.",
    yourOutgoingMailSettingsHaveBeen:
      "As suas definições de envio de e-mail foram guardadas.",
    saveYourEmailSettingsFirstThen:
      "Guarde primeiro as definições de e-mail e depois envie um teste.",
    enterAnEmailAddressToSend:
      "Escreva o endereço de e-mail para onde enviar a mensagem de teste.",
    couldNotSendTheTestEmail: "Não foi possível enviar o e-mail de teste.",
    testEmailSentTo: "E-mail de teste enviado para {recipients} ({sentAt}).",
    couldNotSendTheAlertDigest: "Não foi possível enviar o resumo de avisos.",
    alertDigestSentTo: "Resumo de avisos enviado para {recipients} ({sentAt}).",
    emailAlerts: "E-mail e alertas",
    connectAnOutgoingMailServerSo:
      "Ligue um servidor de envio de e-mail para que o Hortiplanner lhe envie todos os dias ou todas as semanas uma lista do que há a fazer, e possa enviar a sua lista de verificação fitossanitária a outras pessoas.",
    loadingEmailSettings: "A carregar as definições de e-mail…",
    emailDisabledTrue: "Email:Disabled=true",
    sendingEmailIsTurnedOffOn:
      "O envio de e-mail está desligado neste servidor pela configuração do ambiente ({emailDisabledTrue}). Nenhuma mensagem sai até voltar a ser ligado.",
    outgoingMailIsCurrentlyUsingThe:
      "O envio de e-mail está a usar as definições de ambiente do servidor. Se guardar abaixo, passam a ser usados os dados SMTP do seu viveiro.",
    outgoingMailSmtp: "Envio de e-mail (SMTP)",
    smtpMailServer: "Servidor de e-mail SMTP",
    smtpHost: "Servidor SMTP",
    smtpExampleCom: "smtp.example.com",
    port: "Porta",
    security: "Segurança",
    smtpSecurity: "Segurança SMTP",
    starttlsPort587: "StartTLS (porta 587)",
    sslOnConnectPort465: "SSL ao ligar (porta 465)",
    unencryptedLocalRelayOnly: "Sem encriptação (só relay local)",
    usernameOptional: "Nome de utilizador (opcional)",
    nurseryExampleCom: "nursery@example.com",
    password: "Palavra-passe",
    enterThePasswordAgainOrClear:
      "Escreva de novo a palavra-passe ou apague a que está guardada.",
    leaveBlankToKeepIt: "Deixe em branco para a manter.",
    enterSmtpPassword: "Escreva a palavra-passe SMTP",
    passwordSaved: "Palavra-passe guardada.",
    noPasswordSavedYet: "Ainda não há palavra-passe guardada.",
    clearSavedPassword: "Apagar a palavra-passe guardada",
    fromAddress: "Endereço do remetente",
    fromNameOptional: "Nome do remetente (opcional)",
    yourNurseryName: "O nome do seu viveiro",
    saving: "A guardar…",
    saveEmailSettings: "Guardar definições de e-mail",
    sendATestEmail: "Enviar um e-mail de teste",
    sendAQuickTestMessageTo:
      "Envie uma mensagem rápida para confirmar que as definições do servidor de e-mail funcionam.",
    testRecipient: "Destinatário do teste",
    ownerExampleCom: "owner@example.com",
    sendingTest: "A enviar o teste…",
    sendTestEmail: "Enviar e-mail de teste",
    sendingEmailIsTurnedOffOn2:
      "O envio de e-mail está desligado neste servidor.",
    scheduledAlertInspectionDigests:
      "Resumos programados de avisos e verificações",
    scheduledAlertDigests: "Resumos de avisos programados",
    emailAutomaticAlertsAndInspectionSummaries:
      "Enviar por e-mail os avisos automáticos e os resumos das verificações",
    howOften: "Com que frequência",
    digestFrequency: "Frequência do resumo",
    daily: "Todos os dias",
    digestRecipients: "Destinatários do resumo",
    ownerExampleComColleagueExampleCom:
      "owner@example.com, colleague@example.com",
    add: "Adicionar {name}",
    lastDigestSent: "Último resumo enviado: {lastDigestSentAt}.",
    yourScheduledDigestSettingsHaveBeen:
      "As definições do resumo programado foram guardadas.",
    saveDigestSettings: "Guardar definições do resumo",
    sendingDigest: "A enviar o resumo…",
    sendDigestNow: "Enviar o resumo agora",
    recentEmailsSent: "Últimos e-mails enviados",
    noEmailsHaveBeenSentFrom: "O Hortiplanner ainda não enviou nenhum e-mail.",
    sent: "Enviado",
    failed: "Falhou",
    to: "Para {recipients}",
    connectAMailServerForAlerts:
      "Ligue um servidor de envio de e-mail para que o Hortiplanner lhe envie todos os dias ou todas as semanas uma lista do que há a fazer.",
  },
  externalSignIn: {
    enterAnHttpsAddressAClient:
      "Escreva um endereço https, um ID de cliente e um segredo de cliente.",
    hortiplannerCouldntReachThatProviderCheck:
      "O Hortiplanner não conseguiu contactar esse fornecedor. Verifique o endereço.",
    thatAddressAnsweredButAsA:
      "Esse endereço respondeu, mas como outro fornecedor. Use o endereço exato do emissor.",
    giveAnOwnerAPasswordOr:
      "Dê primeiro uma palavra-passe ou chave de acesso a um proprietário. Caso contrário, ninguém com direitos de proprietário conseguiria voltar a entrar.",
    staffLoginSettingsCouldntBeLoaded:
      "Não foi possível carregar as definições do acesso da equipa. Tente de novo daqui a pouco.",
    savedThisAppliesStraightAway: "Guardado. Aplica-se de imediato.",
    thatDidntSavePleaseTryAgain: "Não foi guardado. Tente de novo.",
    everyoneWillNeedToConnectTheir:
      "Todos terão de voltar a ligar o seu acesso da equipa, e quem só entra dessa forma pode ficar sem acesso. Continuar?",
    staffLogin: "Acesso da equipa",
    thisLetsStaffSignInWith:
      "Permite à equipa iniciar sessão com um acesso comum de um fornecedor OpenID Connect, como o Authentik. As chaves de acesso, palavras-passe e PIN de dispositivos partilhados do Hortiplanner continuam a funcionar.",
    loadingStaffLoginSettings: "A carregar as definições do acesso da equipa…",
    offerThisOnTheSignIn: "Mostrar na página de início de sessão",
    providerAddress: "Endereço do fornecedor",
    httpsAuthExampleComApplicationO:
      "https://auth.example.com/application/o/hortiplanner/",
    clientId: "ID de cliente",
    clientSecret: "Segredo de cliente",
    enterTheClientSecret: "Escreva o segredo de cliente",
    nameOnTheButton: "Nome no botão",
    groupThatGetsOwnerRightsOptional:
      "Grupo com direitos de proprietário (opcional)",
    redirectAddress: "Endereço de redirecionamento",
    addThisToTheApplicationAt: "Acrescente-o à aplicação no seu fornecedor.",
    theseComeFromTheServersSettings:
      "Estes dados vêm das definições do servidor até guardar aqui.",
  },
  labelCanvasEditor: {
    lavenderHidcote: "Alfazema 'Hidcote'",
    lavandulaAngustifolia: "Lavandula angustifolia",
    fullSunLowWaterHardyH5: "Pleno sol · Pouca água · Resistente ao frio (H5)",
    min100MmRem: "min(100%, {width}mm, {value}rem)",
    preview: "Pré-visualização",
    dragLinesOnThisOrUse:
      "Arraste as linhas na etiqueta ({stockFormLabel}) ou use a lista em baixo para as mostrar, ocultar e reordenar.",
    thisLayoutIsFixedByApha:
      "Este formato está fixado pelas regras da APHA, para que as partes A a E fiquem claras e separadas.",
    thisIsHowTheLabelWill: "É assim que a etiqueta vai ficar no rolo.",
    previewMode: "Modo de pré-visualização",
    arrangeTheFields: "Dispor os campos",
    exactPrintPreview: "Pré-visualização exata da impressão",
    chooseASizeAndBlankEdges:
      "Escolha um tamanho e margens em branco que deixem pelo menos 15 × 15 mm para ver esta etiqueta.",
    n0Mm: "0 mm",
    safeMm: "Livre ({top} mm)",
    soilTip: "Ponta",
    safe: "Livre",
    header: "Cabeçalho",
    logo: "[Logótipo]",
    previewLinesInside: "Linhas da pré-visualização: {labelTitle}",
    prices: "Preços",
    n9Cm350: "9 cm £3.50",
    flipTipSideLeftToRight:
      "Mudar a ponta de lado (da esquerda para a direita)",
    flipTipSideRightToLeft:
      "Mudar a ponta de lado (da direita para a esquerda)",
    itemsOnThisLabelTopTo: "Dados desta etiqueta, de cima para baixo",
    hidden: "Oculto",
    hide: "Ocultar {fieldLabel}",
    show: "Mostrar {fieldLabel}",
    moveUp: "Subir {fieldLabel}",
    moveDown: "Descer {fieldLabel}",
    aSampleAsItWillPrint: "Amostra tal como vai ser impressa: {labelTitle}",
    tipSafeMm: "Ponta livre ({right} mm)",
    sampleShownLargerThanActualSize:
      "Amostra: {labelTitle}, {size} (apresentada maior do que na realidade).",
    shadedEdgeStaysBlankForThe:
      "A margem sombreada fica em branco para a ponta que se espeta.",
    drawingASample: "A criar uma amostra…",
  },
  labelRolls: {
    labelRollsCouldntBeLoadedJust:
      "Não foi possível carregar os rolos de etiquetas. Tente de novo daqui a pouco.",
    theChangesToAreSaved: "As alterações a {name} foram guardadas.",
    isAddedChooseItOnThe:
      '{name} está na lista. Escolha este rolo na página "Ajustar e testar" da impressora quando o colocar.',
    youAlreadyHaveARollWith: "Já tem um rolo com esse nome. Escolha outro.",
    pleaseCheckTheSizesWidthAnd:
      "Verifique as medidas. A largura e a altura podem ir de 15 a 300 mm, e as margens em branco têm de deixar pelo menos 15 × 15 mm para imprimir.",
    removeWillThenHaveNoRoll:
      "Remover {name}? Deixa de haver rolo escolhido aqui: {holders}.",
    remove: "Remover {name}?",
    isRemoved: "{name} já não está na lista.",
    couldntBeRemovedPleaseTryAgain:
      "Não foi possível remover {name}. Tente de novo.",
    darkness: "Intensidade {darkness}",
    speedInchesASecond: "Velocidade: {speedIps} polegadas por segundo",
    mmCore: "Mandril de {coreMm} mm",
    change: "Alterar {name}",
    addARoll: "Adicionar um rolo",
    startFromARollWeAlready: "Começar por um rolo já conhecido",
    choosingOneFillsInTheForm:
      "Ao escolher um, o formulário abaixo fica preenchido. Pode mudar tudo antes de o adicionar.",
    rollName: "Nome do rolo",
    labelShape: "Forma da etiqueta",
    widthAcrossTheRollMm: "Largura ao través do rolo (mm)",
    heightAlongTheRollMm: "Altura ao longo do rolo (mm)",
    edgesToLeaveBlankMm: "Margens a deixar em branco (mm)",
    aStickInTagNeedsIts:
      "Numa etiqueta de espetar, a ponta tem de ficar em branco, para o nome e o preço ficarem acima do substrato. São 25 mm numa etiqueta Bluepoint de 98 × 25 mm.",
    left: "Esquerda",
    right: "Direita",
    top: "Em cima",
    bottom: "Em baixo",
    howThePrinterFindsEachLabel: "Como a impressora encontra cada etiqueta",
    gap: "Intervalo",
    gapOrMarkSizeMm: "Tamanho do intervalo ou da marca (mm)",
    printMethod: "Método de impressão",
    moreAboutThisRollOptional: "Mais sobre este rolo (opcional)",
    darknessSpeedAndCoreSizeAre:
      'A intensidade, a velocidade e o mandril são opcionais, por isso pode deixá-los em branco. Use a página "Ajustar e testar" de uma impressora para encontrar a intensidade certa.',
    ribbonToUseOptional: "Fita a usar (opcional)",
    resin110Mm300M: "Resina, 110 mm × 300 m",
    darkness0To30Optional: "Intensidade, de 0 a 30 (opcional)",
    speedInInchesASecond1:
      "Velocidade em polegadas por segundo, de 1 a 12 (opcional)",
    n3Or4: "3 ou 4",
    coreSizeInMmOptional: "Tamanho do mandril em mm (opcional)",
    n76Or45: "76 ou 45",
    notesOptional: "Notas (opcional)",
    saveTheRoll: "Guardar o rolo",
    addTheRoll: "Adicionar o rolo",
    labelRolls: "Rolos de etiquetas",
    labelRolls2: "os rolos de etiquetas",
    keepTheRollsYouBuyHere:
      'Registe aqui os rolos que compra, para as etiquetas serem feitas à medida. Quando colocar um, escolha-o na página "Ajustar e testar" dessa impressora.',
    goToPrinters: "Ir para Impressoras",
    loadingLabelRolls: "A carregar os rolos de etiquetas…",
    yourLabelRolls: "Os seus rolos de etiquetas",
    loadedIn: "Colocado em {holders}",
    remove2: "Remover {name}",
    youHaventAddedAnyRollsYet:
      'Ainda não adicionou nenhum rolo. Escolha "Adicionar um rolo" para começar por um já conhecido ou para escrever as suas próprias medidas.',
  },
  mapSettings: {
    mapSettingsCouldntBeLoadedJust:
      "Não foi possível carregar as definições do mapa. Tente de novo daqui a pouco.",
    replaceThePicturePlacesDrawnOn:
      "Substituir a imagem? Os locais desenhados nela mantêm os contornos. Se a nova mostrar o viveiro de outra forma, desenhe-os de novo.",
    thatPictureCouldntBeUsedUse:
      "Não foi possível usar essa imagem. Use uma fotografia ou planta em JPEG, PNG ou WebP.",
    thePictureHasBeenSavedAnd:
      "A imagem foi guardada e os locais passam a ser desenhados nela.",
    thatChangeCouldntBeSavedJust:
      "Não foi possível guardar essa alteração. Tente de novo.",
    placesAreDrawnOnYourPicture: "Os locais são desenhados na sua imagem.",
    placesAreDrawnOnTheMap: "Os locais são desenhados no mapa.",
    removeThePicturePlacesDrawnOn:
      "Remover a imagem? Os locais desenhados nela continuam registados e voltam a aparecer se for adicionada uma imagem.",
    thePictureCouldntBeRemovedJust:
      "Não foi possível remover a imagem. Tente de novo.",
    thePictureHasBeenRemovedSo:
      "A imagem foi removida, por isso os locais são desenhados no mapa.",
    theSatelliteKeyHasBeenSaved:
      "A chave de satélite foi guardada e o mapa dos locais já a usa.",
    theSatelliteKeyHasBeenRemoved:
      "A chave de satélite foi removida, por isso o mapa dos locais mostra um mapa de ruas.",
    thatDoesntLookLikeAnEsri: "Isso não parece uma chave da Esri.",
    map: "Mapa",
    thisSetsThePictureBehindThe:
      "Aqui escolhe a imagem de fundo do mapa em Locais, onde se desenham os locais do viveiro.",
    loadingMapSettings: "A carregar as definições do mapa…",
    placesAreDrawnOnYourOwn: "Os locais são desenhados na sua própria imagem.",
    theMapIsShowingSatellitePictures:
      "O mapa mostra imagens de satélite da Esri.",
    theMapIsShowingAStreet:
      "O mapa mostra um mapa de ruas do OpenStreetMap. Adicione uma chave de satélite ou a sua própria imagem para desenhar o contorno das estufas.",
    satellitePictures: "Imagens de satélite",
    theMapUnderPlacesShowsSatellite:
      "Com uma chave gratuita, o mapa em Locais mostra imagens de satélite da Esri. Sem ela, mostra um mapa de ruas.",
    gettingAKey: "Obter uma chave",
    signUpForAFreeArcgis:
      "Crie uma conta gratuita da ArcGIS Location Platform.",
    goToArcgis: "Ir para o ArcGIS",
    createAnApiKeyAndTick:
      "Crie uma chave de API e assinale as permissões de mapas de base, e a geocodificação para encontrar sítios pela morada.",
    limitItToThisAddressSo:
      "Limite-a a este endereço, {origin}, para não poder ser usada noutro sítio.",
    pasteItHereTheFreeAllowance:
      "Cole-a aqui. O uso gratuito é muito mais do que um viveiro gasta.",
    esriApiKey: "Chave de API da Esri",
    saveKey: "Guardar chave",
    removeKey: "Remover chave",
    pasteAnEsriApiKeyAbove: "Cole primeiro uma chave de API da Esri em cima.",
    yourOwnPicture: "A sua própria imagem",
    noKeyUploadAnAerialPhoto:
      "Não tem chave? Carregue uma fotografia aérea, uma imagem de drone ou uma planta do viveiro e desenhe os locais por cima. Os locais desenhados na imagem e no mapa ficam separados, porque os dois não coincidem.",
    theNurseryFromAboveAsPlaces:
      "O viveiro visto de cima, tal como os locais são desenhados",
    drawPlacesOn: "Desenhar os locais em",
    satelliteMap: "Mapa de satélite",
    streetMap: "Mapa de ruas",
    thisPicture: "Esta imagem",
    replaceThePicture: "Substituir a imagem",
    uploadAPicture: "Carregar uma imagem",
    removeThePicture: "Remover a fotografia",
  },
  nurseryDetails: {
    theNurserysDetailsCouldntBeLoaded:
      "Não foi possível carregar os dados do viveiro.",
    theNurserysDetailsHaveBeenSaved: "Os dados do viveiro foram guardados.",
    aPlantHealthRegistrationNumberIs:
      "Já há um número de registo fitossanitário guardado, por isso não foi apagado. Recarregue a página para o ver.",
    thoseDetailsCouldntBeSaved: "Não foi possível guardar estes dados.",
    theLogoMustBeAPng:
      "O logótipo tem de ser uma imagem PNG ou JPEG com menos de 2 MB.",
    theNurserysLogoHasBeenUpdated: "O logótipo do viveiro foi atualizado.",
    theLogoCouldntBeRemovedPlease:
      "Não foi possível remover o logótipo. Tente de novo.",
    theNurserysLogoHasBeenRemoved: "O logótipo do viveiro foi removido.",
    nurseryDetails: "Dados do viveiro",
    theseAreShownOnInvoicesLabels:
      "Aparecem em faturas, etiquetas e passaportes fitossanitários.",
    loadingTheNurserysDetails: "A carregar os dados do viveiro…",
    theNursery: "O viveiro",
    name: "Nome",
    soleTradersShouldIncludeTheirOwn:
      "Os empresários em nome individual devem indicar o próprio nome além do nome comercial. As empresas devem usar a denominação social registada.",
    address: "Morada",
    phone: "Telefone",
    email: "E-mail",
    website: "Site",
    plantHealthRegistrationNumber: "Número de registo fitossanitário",
    vatNumber: "número de IVA",
    registeredForVatSoInvoicesCharge:
      "Com registo de IVA, por isso as faturas cobram-no",
    daysCustomersHaveToPay: "Dias que os clientes têm para pagar",
    howCustomersShouldPayYouOptional:
      "Como os clientes lhe devem pagar (opcional)",
    accountNameSortCodeAndAccount:
      "Titular, código do banco e número de conta, ou o meio de pagamento que prefere",
    printedOnEveryInvoiceYouIssue:
      "Impresso em todas as faturas que emitir a partir de agora.",
    countSpendingOnItemsThatArent:
      "Contar despesas com artigos que não são para o viveiro",
    doYouSellPlantsToBusinesses:
      "Vende plantas a empresas, ou pela internet, por telefone ou por correio?",
    yesToBusinessesByPostCourier:
      "Sim, ou levamos plantas para outro terreno nosso a mais de 10 milhas (16 km)",
    noOnlyInPersonToHome: "Não, só pessoalmente a jardineiros amadores",
    areYouAuthorisedByAphaTo:
      "Tem autorização da APHA para emitir passaportes fitossanitários britânicos?",
    inEnglandAndWalesThisIs:
      "Na Inglaterra e no País de Gales são dois passos separados junto da APHA: primeiro registar-se como operador profissional, depois pedir autorização para emitir passaportes fitossanitários. O registo pela internet no eDomero é gratuito (o formulário em papel AppAUTH custa £20.66). A inspeção anual custa £61.58 por cada 15 minutos (mínimo £123.16).",
    yesAphaHasAuthorisedUsTo:
      "Sim, a APHA autorizou-nos a emitir passaportes fitossanitários britânicos",
    notYet: "Ainda não",
    imNotSure: "Não sei ao certo",
    hortiplannerWontIssueUkPlantPassports:
      "O Hortiplanner não emite passaportes fitossanitários britânicos enquanto não confirmar acima a autorização da APHA.",
    registerAsAnOperatorGovUk: "Registar-se como operador (GOV.UK, em inglês)",
    issuingPassportsGuideGovUk:
      "Guia para emitir passaportes (GOV.UK, em inglês)",
    plantHealthAuthorisationRenewsOn:
      "A autorização fitossanitária renova-se em",
    noRenewalDate: "Sem data de renovação",
    hortiplannerRemindsYouSixWeeksBefore:
      "O Hortiplanner avisa seis semanas antes, para a inspeção poder ser marcada.",
    removeThePlantHealthRegistrationNumber:
      "Remover o número de registo fitossanitário ({savedRegistrationNumber})? Sem ele não é possível emitir passaportes fitossanitários.",
    removeItAndSave: "Remover e guardar",
    keep: "Manter {savedRegistrationNumber}",
    saveDetails: "Guardar dados",
    logo: "Logótipo",
    theNurserysLogo: "O logótipo do viveiro",
    aOneColourLogoPrintsBest:
      "Numa impressora térmica, um logótipo de uma só cor é o que fica melhor.",
    changeTheLogo: "Mudar o logótipo",
    addALogo: "Adicionar um logótipo",
    removeTheLogo: "Remover o logótipo",
    shownOnInvoicesAndLabels: "Aparecem nas faturas e nas etiquetas.",
    anOrderTakenOnlineCounts:
      "Uma encomenda feita pela internet, por telefone ou por correio conta, mesmo que a entregue pessoalmente.",
  },
  printerAdjust: {
    thisPrintersSettingsCouldntBeLoaded:
      "Não foi possível carregar as definições desta impressora. Tente de novo daqui a pouco.",
    thePrinterCouldntDoThatPlease:
      "A impressora não conseguiu fazer isso. Verifique-a e tente de novo.",
    isLoadedAndThePrinterNow:
      "{name} é agora o rolo escolhido e a impressora já usa as definições dele. Com o rolo colocado, calibre os sensores.",
    noRollIsChosenNowSo:
      "Não há nenhum rolo escolhido, por isso os testes usam os tamanhos guardados em Etiquetas.",
    theRollCouldntBeChangedPlease:
      "Não foi possível mudar o rolo. Tente de novo.",
    thePrinterIsFeedingAFew:
      "A impressora está a passar algumas etiquetas para ver onde cada uma começa. Quando parar, imprima a régua de alinhamento.",
    theSensorsCouldntBeCalibratedPlease:
      "Não foi possível calibrar os sensores. Verifique a impressora e tente de novo.",
    thatDidntPrintPleaseCheckThe:
      "Não foi impresso. Verifique a impressora e tente de novo.",
    printTheRulerAgainToCheck: "{x} Imprima a régua de novo para confirmar.",
    thePrintPositionCouldntBeSaved:
      "Não foi possível guardar a posição de impressão. Tente de novo.",
    thePositionIsSavedPrintThe:
      "A posição está guardada. {x} Imprima a régua de novo para confirmar.",
    pleaseCheckThoseNumbersPrintingCan:
      "Verifique estes números. A impressão pode deslocar-se até 25 mm para a esquerda ou direita, e até {mostDown} mm para cima ou para baixo.",
    theSpeedIsSaved: "A velocidade está guardada",
    thePrintersOwn: "a da própria impressora",
    theDarknessIsNow: "A intensidade é agora {level}",
    andItsKeptFor: "{what} e fica memorizada para {name}.",
    pleaseCheckThoseNumbersDarknessCan:
      "Verifique estes números. A intensidade pode ir de 0 a {darkest}, e a velocidade de 1 a 12 polegadas por segundo.",
    thePrinterSettingsAreSavedCalibrate:
      "As definições da impressora foram guardadas. Calibre de novo os sensores se mudou a forma de encontrar cada etiqueta.",
    pleaseCheckTheGapItCan: "Verifique o intervalo. Pode ir de 0 a 25 mm.",
    removeItsLabelsWillOpenAs:
      "Remover {name}? As etiquetas desta impressora abrem como PDF até outra as receber.",
    thePrinterCouldntBeRemovedPlease:
      "Não foi possível remover a impressora. Tente de novo.",
    adjustAndTest: "Ajustar e testar {name}",
    adjustAndTest2: "Ajustar e testar",
    adjustingAndTestingAPrinter: "como ajustar e testar uma impressora",
    loadingPrinterSettings: "A carregar as definições da impressora…",
    workThroughTheseInOrderWhen:
      "Siga estes passos por ordem quando a impressora é nova ou mudou de rolo. Depois, use só a parte de que precisar.",
    isItReady: "Está pronta?",
    hortiplannerAsksThePrinterHowIt:
      "O Hortiplanner pergunta à impressora como está, sem gastar etiquetas.",
    checking: "A verificar…",
    checkThePrinter: "Verificar a impressora",
    resumePrinting: "Retomar a impressão",
    itsAPrintingDotsAnInch:
      "É uma {model} que imprime {dotsPerInch} pontos por polegada, com firmware {firmware}.",
    itsAPrintingDotsAnInch2:
      "É uma {model} que imprime {dotsPerInch} pontos por polegada.",
    itsAWithFirmware: "É uma {model}, com firmware {firmware}.",
    itsA: "É uma {model}.",
    itAnsweredFromInMs: "Respondeu de {resolvedAddress} em {latencyMs} ms.",
    roll: "Rolo",
    rollLoadedInThisPrinter: "Rolo colocado nesta impressora",
    noRollChosen: "Nenhum rolo escolhido",
    addTheRollsYouBuyFirst:
      "Adicione primeiro os rolos que compra, para os testes serem feitos à medida.",
    goToLabelRolls: "Ir para os rolos de etiquetas",
    useThisRibbon: "{loadedStock}. Use esta fita: {ribbonNote}.",
    calibrateAfterFittingARollSo:
      "Calibre depois de colocar um rolo, para a impressora encontrar onde começa cada etiqueta. Passa 2 a 4 etiquetas.",
    sending: "A enviar…",
    calibrateSensors: "Calibrar sensores",
    lineItUp: "Alinhar",
    printTheRulerThenCheckThat:
      "Imprima a régua e confirme que as quatro linhas exteriores estão na etiqueta e que a caixa sombreada fica sobre a ponta.",
    printTheRulerThenCheckThat2:
      "Imprima a régua e confirme que as quatro linhas exteriores estão na etiqueta.",
    ifNotMoveThePrintingAnd:
      "Se não for o caso, desloque a impressão e imprima-a de novo.",
    theAlignmentRulerIsOnIts:
      "A régua de alinhamento vai a caminho da impressora.",
    printAlignmentRuler: "Imprimir régua de alinhamento",
    moveThePrinting: "Deslocar a impressão",
    left05Mm: "Esquerda 0.5 mm",
    right05Mm: "Direita 0.5 mm",
    up05Mm: "Cima 0.5 mm",
    down05Mm: "Baixo 0.5 mm",
    undoAllMoves: "Anular todas as deslocações",
    orTypeTheExactPosition: "Ou escreva a posição exata",
    rightMm: "Direita (mm)",
    downMm: "Baixo (mm)",
    turnTheLabel: "Rodar a etiqueta",
    notTurned: "Sem rotação",
    n90Clockwise: "90° para a direita",
    upsideDown: "Ao contrário",
    n270Clockwise: "270° para a direita",
    useAMinusNumberToMove:
      "Use um número negativo para deslocar para a esquerda ou para cima.",
    saveThePosition: "Guardar a posição",
    darknessAndSpeed: "Intensidade e velocidade",
    thisPrinterIsUsingItsOwn: "Esta impressora usa a sua própria intensidade.",
    theDarknessIsOnAScale:
      "A intensidade é {darkness}, numa escala de 0 a {darkest}.",
    saveDarknessAndSpeedForThis:
      "Guardar intensidade e velocidade para este rolo",
    eachTimeYouLoadTheDarkness:
      "Sempre que escolher {name}, voltam a intensidade e a velocidade que guardar aqui.",
    thisChangesThePrinterForNow:
      "Isto muda a impressora só por agora. Escolher {name} de novo repõe a intensidade e a velocidade do rolo.",
    changeTheDarkness: "Mudar a intensidade",
    lighter: "Mais claro",
    darker: "Mais escuro",
    notSureWhichIsBestA:
      "Não sabe qual é a melhor? O teste de intensidade imprime 5 etiquetas, cada uma um pouco mais escura do que a anterior e com o seu número.",
    fiveLabelsAreOnTheirWay:
      "Vão cinco etiquetas a caminho. Esfregue cada uma com o polegar molhado e guarde o número mais nítido que não esborrata.",
    printDarknessSweep: "Imprimir teste de intensidade",
    saveTheBestDarkness: "Guardar a melhor intensidade",
    save: "Guardar {level}",
    speedInInchesASecond1: "Velocidade em polegadas por segundo, de 1 a 12",
    thePrintersOwn2: "A da própria impressora",
    saveTheSpeed: "Guardar a velocidade",
    printASample: "Imprimir uma amostra",
    samplesAreDrawnToFitThe:
      "As amostras são feitas à medida de {name}. O tipo mais adequado já está escolhido.",
    samplesAreTheSizeSavedUnder:
      "As amostras têm o tamanho guardado em Etiquetas, porque não há rolo escolhido.",
    kindOfLabel: "Tipo de etiqueta",
    theSampleIsOnItsWay: "A amostra vai a caminho da impressora.",
    printSample: "Imprimir amostra",
    morePrinterControls: "Mais comandos da impressora",
    printMethod: "Método de impressão",
    leaveThePrintersOwnSetting: "Manter a definição da própria impressora",
    howItFindsEachLabel: "Como encontra cada etiqueta",
    savePrinterSettings: "Guardar definições da impressora",
    theLabelsWaitingInThePrinter:
      "As etiquetas à espera na impressora foram apagadas.",
    clearThePrintQueue: "Limpar a fila de impressão",
    thePrinterWillKeepTheseSettings:
      "A impressora mantém estas definições depois de desligada.",
    saveSettingsToThePrintersMemory:
      "Guardar as definições na memória da impressora",
    thePrinterIsPrintingAList:
      "A impressora está a imprimir uma lista das suas definições.",
    printPrinterConfiguration: "Imprimir a configuração da impressora",
    removeThisPrinter: "Remover esta impressora",
    thisPrinterIsntHereAnyMore:
      "Esta impressora já não está aqui. Pode ter sido removida noutro dispositivo.",
    goToPrinters: "Ir para Impressoras",
  },
  printerWizard: {
    printerModel: "Modelo da impressora",
    networkAndTest: "Rede e teste",
    rollAndLabels: "Rolo e etiquetas",
    zebraZt230: "Zebra ZT230",
    enterThePrintersIpAddressOr:
      "Escreva primeiro o endereço IP ou o nome de rede da impressora.",
    hortiplannerReachedThePrinterAt:
      "O Hortiplanner contactou a impressora em {resolvedAddress}.",
    itsA: "É uma {model}.",
    checkTheAddressForExample192:
      "Verifique o endereço (por exemplo 192.168.110.50, sem http://) e a porta (normalmente 9100).",
    couldNotReachTheServerTo:
      "Não foi possível contactar o servidor para testar a impressora. Verifique a ligação e tente de novo.",
    giveThisPrinterAClearName: "Dê primeiro um nome claro a esta impressora.",
    enterThePrintersIpAddressOr2:
      "Escreva o endereço IP ou o nome de rede da impressora (sem http://).",
    saved: "{name}: guardado.",
    theresAlreadyAPrinterWithThat: "Já existe uma impressora com esse nome.",
    pleaseCheckThePrinterAddressPort:
      "Verifique o endereço, a porta e os números de calibração da impressora.",
    edit: "Editar {name}",
    setUpALabelPrinter: "Configurar uma impressora de etiquetas",
    chooseAPrinterModelPreset: "Escolher um modelo de impressora",
    printerName: "Nome da impressora",
    pottingBenchZebraZt230: "Zebra ZT230 da bancada de envasamento",
    printerLanguage: "Linguagem da impressora",
    printHeadResolution: "Resolução da cabeça de impressão",
    n203DotsAnInch: "203 pontos por polegada",
    n300DotsAnInch: "300 pontos por polegada",
    n600DotsAnInch: "600 pontos por polegada",
    printMethod: "Método de impressão",
    maxPrintableWidthMm: "Largura máxima de impressão (mm)",
    choosingAPresetAboveFillsIn:
      "Ao escolher um modelo em cima, ficam preenchidos a linguagem, os pontos por polegada e a largura máxima. Se usa outro modelo, consulte a ficha técnica da impressora.",
    reserveAFixedIpAddressFor:
      "Reserve no router um endereço IP fixo para a impressora, para nunca mudar. A maioria das impressoras imprime o seu endereço IP quando se mantém premido o botão de avanço ou de cancelar.",
    ipAddressOrNetworkName: "Endereço IP ou nome de rede",
    port: "Porta",
    checking: "A verificar…",
    checkThePrinterNoLabel: "Verificar a impressora (sem etiqueta)",
    useDotsAnInch: "Usar {detectedDpi} pontos por polegada",
    leaveTheGapAt2Mm:
      "Deixe o intervalo em 2 mm para a maioria dos rolos, ou em branco para usar a definição da própria impressora.",
    rollCurrentlyLoadedInThisPrinter: "Rolo colocado agora nesta impressora",
    noRollChosen: "Nenhum rolo escolhido",
    thePrinterTakesOnTheRolls:
      'A impressora assume as definições do rolo, como a intensidade e a velocidade. Pode escolher outro rolo mais tarde em "Ajustar e testar".',
    whichLabelsPrintHere: "Que etiquetas são impressas aqui",
    darkness0To15LeaveBlank:
      "Intensidade (de 0 a 15, em branco para a da impressora)",
    darkness0To30LeaveBlank:
      "Intensidade (de 0 a 30, em branco para a da impressora)",
    n20ForResin: "20 para resina",
    n3Or4ForResin: "3 ou 4 para resina",
    darknessAndSpeedAreOptionalSo:
      'A intensidade e a velocidade são opcionais. Pode deixá-las em branco e afiná-las mais tarde na página "Ajustar e testar" da impressora.',
    onTheFirstDay: "No primeiro dia",
    reserveThePrintersAddressOnYour:
      "Reserve o endereço da impressora no router, para nunca mudar.",
    loadAFullResinRibbonInk:
      "Coloque uma fita toda de resina, com a tinta para fora, para as etiquetas durarem ao ar livre.",
    onceItsSavedHereOpenAdjust:
      'Depois de guardada aqui, abra "Ajustar e testar". Escolha o rolo, calibre os sensores e imprima a régua de alinhamento.',
    printASampleAndRubIt:
      "Imprima uma amostra e esfregue-a com o polegar molhado. Se a tinta esborratar, faça um teste de intensidade. Com resina numa Zebra ZT230, o melhor costuma ser de 18 a 22.",
    saveChanges: "Guardar alterações",
    savePrinter: "Guardar impressora",
  },
  printers: {
    printersCouldntBeLoadedJustNow:
      "Não foi possível carregar as impressoras. Tente de novo daqui a pouco.",
    savedTheseNowPrintOn:
      "Guardado. Estas etiquetas são agora impressas em {name}.",
    savedTheseNoLongerPrintOn:
      "Guardado. Estas etiquetas já não são impressas em {name}.",
    thatChangeCouldntBeSavedPlease:
      "Não foi possível guardar essa alteração. Tente de novo.",
    printers: "Impressoras",
    labelsCanGoStraightToA:
      "As etiquetas podem ir diretamente para uma impressora de etiquetas na sua rede. Qualquer etiqueta pode continuar a ser aberta como PDF e impressa a partir daí.",
    setUpAPrinter: "Configurar uma impressora",
    goToLabels: "Ir para Etiquetas",
    loadingPrinters: "A carregar as impressoras…",
    yourPrinters: "As suas impressoras",
    port: "{address}, porta {port}",
    loadedWith: "Rolo colocado: {name}",
    noRollIsChosenForThis:
      "Ainda não há um rolo escolhido para esta impressora.",
    adjustAndTest: "Ajustar e testar {name}",
    adjustAndTest2: "Ajustar e testar",
    edit: "Editar {name}",
    nextChooseAdjustAndTestTo:
      '{message} A seguir, escolha "Ajustar e testar" para a verificar e alinhar as etiquetas.',
    whichPrinterPrintsEachLabel: "Que impressora imprime cada etiqueta",
    tickMoreThanOnePrinterTo:
      "Assinale mais do que uma impressora para escolher de cada vez qual usar. Uma etiqueta sem nenhuma assinalada abre como PDF.",
    label: "Etiqueta",
    opensAsAPdf: "Abre como PDF",
    printOn: "Imprimir {item} em {name}",
    youHaventSetUpALabel:
      'Ainda não configurou uma impressora de etiquetas, por isso todas abrem como PDF. Escolha "Configurar uma impressora" para o fazer em três passos.',
  },
  privacy: {
    yourDataAndPrivacy: "Os seus dados e a sua privacidade",
    whatHortiplannerKeepsAboutPeopleWho:
      "O que o Hortiplanner guarda sobre as pessoas que trabalham no viveiro, porquê, quem pode ver e durante quanto tempo.",
    whatHortiplannerKeepsAboutYou: "O que o Hortiplanner guarda sobre si",
    hortiplannerKeepsYourNameTheWay:
      "O Hortiplanner guarda o seu nome, a forma como inicia sessão (como o hash da palavra-passe, a chave de acesso, o hash do PIN de dispositivos partilhados ou a ligação ao acesso da equipa) e a fotografia ou o som de início de sessão acrescentados à sua conta.",
    whenYouRecordDailyNurseryWork:
      "Quando regista o trabalho diário do viveiro, o Hortiplanner guarda quem registou cada trabalho, movimento, contagem, tratamento, verificação fitossanitária ou passaporte, e quando.",
    ifYouUseAskHortiplannerWhile:
      'Se usar "Perguntar ao Hortiplanner" com a sua sessão, as conversas ficam guardadas só para si, para poder voltar a elas. O servidor regista também quanto custou cada pergunta e quando foi feita.',
    whyItIsKeptAndWho: "Porque é guardado e quem pode ver",
    nurseryRecordsAreKeptSoThe:
      "Os registos do viveiro são guardados para que a equipa saiba o que aconteceu a cada cultura, e para que o viveiro possa rastrear as suas plantas e cumprir as regras fitossanitárias.",
    colleaguesSignedInOnRecognisedDevices:
      'Os colegas com sessão em dispositivos reconhecidos e partilhados veem o seu nome e a sua fotografia junto ao seu trabalho. Só o proprietário pode gerir as contas da equipa, ver os números do negócio ou consultar o gasto total de "Perguntar ao Hortiplanner".',
    nobodyElseInHortiplannerCanRead:
      "Mais ninguém no Hortiplanner pode ler as suas conversas guardadas, nem o proprietário. O Hortiplanner não acrescenta por si os nomes da equipa quando contacta um fornecedor de IA externo, mas aquilo que alguém escrever numa pergunta ou numa nota de trabalho pode ser enviado.",
    howLongItIsKept: "Durante quanto tempo é guardado",
    savedAskHortiplannerConversationsAreRemoved:
      'As conversas guardadas são eliminadas automaticamente um ano após a sua última mensagem, e pode eliminar uma ou todas mais cedo em "Perguntar ao Hortiplanner".',
    outgoingEmailDeliveryLogsAreRemoved:
      "Os registos de envio de e-mail são eliminados automaticamente ao fim de 90 dias.",
    nurseryWorkRecordsAndPlantHealth:
      "Os registos de trabalho e de rastreabilidade fitossanitária fazem parte do histórico permanente do viveiro, e as cópias de segurança da base de dados podem conter versões anteriores enquanto o viveiro as guardar.",
    whenYouLeaveOrWantDetails: "Quando sai ou quer que se removam dados",
    whenTheOwnerMarksYouAs:
      "Quando o proprietário indica que saiu, a sua palavra-passe, o PIN de dispositivos partilhados, as chaves de acesso, a ligação ao acesso da equipa, a fotografia, o som de início de sessão e os tokens de API são apagados de imediato, e as sessões abertas terminam no espaço de um minuto.",
    afterYouHaveLeftTheOwner:
      "Depois disso, o proprietário também pode remover os seus dados pessoais em Equipa. Isso elimina as suas conversas guardadas e substitui o seu nome por uma designação neutra, salvo se a lei obrigar a mantê-lo nos registos fitossanitários, de tratamentos, de expedições ou de passaportes fitossanitários britânicos.",
    ifYouHaveAQuestionAbout:
      "Se tiver uma pergunta sobre os seus dados, ou quiser corrigir ou remover algo, fale com o proprietário do viveiro.",
  },
  sensors: {
    sensorsCouldntBeLoadedJustNow:
      "Não foi possível carregar os sensores. Tente de novo daqui a pouco.",
    aPlaceNoLongerUsed: "Um local que já não é usado",
    anotherSensorAlreadyHasThatName: "Já há outro sensor com esse nome.",
    giveTheSensorANameAnd: "Dê um nome ao sensor e escolha o seu local.",
    giveANewKeyTheOld:
      "Dar uma nova chave a {name}? A antiga deixa de funcionar de imediato.",
    aNewKeyCouldntBeCreated:
      "Não foi possível criar uma nova chave. Tente de novo.",
    stopUsingItsKeyStopsWorking:
      "Deixar de usar {name}? A chave deixa de funcionar e as leituras são mantidas.",
    thatSensorCouldntBeStoppedJust:
      "Não foi possível desativar esse sensor. Tente de novo.",
    temperature185Humidity72: '{"temperature": 18.5, "humidity": 72}',
    sensors: "Sensores",
    temperatureAndHumiditySensorsSendReadings:
      'Os sensores de temperatura e humidade enviam leituras ao Hortiplanner, e "Clima", em Locais, mostra-as em gráficos para cada local. Podem ser enviadas pelo Home Assistant ou por qualquer placa pequena capaz de fazer um pedido web.',
    loadingSensors: "A carregar os sensores…",
    theKeyFor: "A chave de {name}",
    copyItNowItWontBe:
      "Copie-a agora, porque não volta a ser mostrada. Quem a tiver pode enviar leituras deste sensor, por isso guarde-a como uma palavra-passe.",
    copyTheKey: "Copiar a chave",
    forHomeAssistant: "Para o Home Assistant",
    putThisInConfigurationYamlChange:
      "Ponha isto em configuration.yaml, troque os dois nomes de sensores pelos seus e reinicie o Home Assistant. É enviada uma leitura de cinco em cinco minutos.",
    copyThis: "Copiar isto",
    anythingElseSendsAPostTo:
      'Qualquer outro equipamento envia um POST para /api/sensor-readings com o cabeçalho "Authorization: Bearer" e a chave, e um conteúdo como {example}.',
    itCanSendUpToOne: "Pode enviar no máximo uma leitura por minuto.",
    changeTheSensor: "Alterar o sensor",
    addASensor: "Adicionar um sensor",
    name: "Nome",
    greenhouse1Sensor: "Sensor da estufa 1",
    place: "Local",
    choose: "Escolher…",
    addThisSensor: "Adicionar este sensor",
    lastHeard: "Último sinal {age}",
    notHeardFromYet: "Ainda sem sinal",
    giveItANewKey: "Dar-lhe uma nova chave",
    stopUsing: "Deixar de usar",
    thereAreNoSensorsYet: "Ainda não há sensores.",
  },
  signInLevel: {
    signInSettingsCouldntBeLoaded:
      "Não foi possível carregar as definições de início de sessão. Tente de novo daqui a pouco.",
    noSigningIn: "Sem início de sessão",
    devicesGoStraightInWorkIs:
      "Os dispositivos entram diretamente. O trabalho fica registado em nome da equipa do viveiro, por isso não se vê quem fez o quê.",
    tapYourName: "Tocar no nome",
    everyoneTapsTheirNameWithNothing:
      "Cada pessoa toca no seu nome, sem escrever nada, também num dispositivo partilhado. O trabalho mostra quem o fez.",
    eachPersonsOwnWay: "Cada pessoa à sua maneira",
    eachPersonSignsInTheWay:
      "Cada pessoa inicia sessão da forma que definiu para ela em Equipa. Um dispositivo partilhado pede um PIN.",
    strict: "Rigoroso",
    everyoneNeedsAPasswordPasskeyOr:
      "Todos precisam de palavra-passe, chave de acesso ou acesso da equipa, e de um PIN num dispositivo partilhado.",
    thatSignInSettingCouldntBe:
      "Não foi possível guardar essa definição. Tente de novo.",
    letAnyDeviceOnTheNurserys:
      "Deixar entrar diretamente qualquer dispositivo da rede do viveiro, sem iniciar sessão? Faça-o só se não for possível chegar ao Hortiplanner a partir de fora do viveiro.",
    letStaffSignInByTapping:
      "Deixar a equipa iniciar sessão tocando no nome, sem escrever nada? Faça-o só se não for possível chegar ao Hortiplanner a partir de fora do viveiro.",
    howMuchSigningIn: "Que início de sessão exigir",
    loadingSignInSettings: "A carregar as definições de início de sessão…",
    yourOwnAccountAlwaysNeedsYour:
      "A sua própria conta pede sempre a sua palavra-passe ou chave de acesso, para as definições do viveiro continuarem só suas.",
  },
  signingIn: {
    signingIn: "Início de sessão",
    thisIsHowStaffGetInto:
      "É assim que a equipa entra no Hortiplanner. A palavra-passe, o PIN e o convite de cada pessoa estão em Equipa.",
  },
  stations: {
    sharedDevicesCouldntBeLoadedJust:
      "Não foi possível carregar os dispositivos partilhados. Tente de novo daqui a pouco.",
    makeThisASharedDeviceYoull:
      "Fazer deste um dispositivo partilhado? A sua sessão será terminada aqui.",
    giveAtLeastOnePersonA:
      "Dê primeiro a pelo menos uma pessoa um PIN para dispositivos partilhados, em Equipa. Caso contrário, ninguém conseguiria iniciar sessão neste dispositivo.",
    pleaseGiveThisDeviceAName: "Dê um nome a este dispositivo.",
    stopBeingASharedDevice:
      "Deixar de usar {name} como dispositivo partilhado?",
    thatSharedDeviceCouldntBeRemoved:
      "Não foi possível remover esse dispositivo partilhado. Tente de novo.",
    sharedDevices: "Dispositivos partilhados",
    aSharedDeviceIsAPhone:
      "Um dispositivo partilhado é um telemóvel, tablet ou computador que fica no viveiro. Cada pessoa toca no seu nome e escreve o PIN.",
    loadingSharedDevices: "A carregar os dispositivos partilhados…",
    setUpThisDevice: "Configurar este dispositivo",
    nameForThisDevice: "Nome para este dispositivo",
    makeThisASharedDevice: "Fazer deste um dispositivo partilhado",
  },
  vatRatesCard: {
    theVatRatesCouldntBeFetched:
      "Não foi possível obter as taxas de IVA. Tente de novo daqui a um minuto.",
    changeTheStandardRateFromTo:
      "Mudar a taxa normal de {from}% para {to}% e a taxa reduzida de {from2}% para {to2}%? Passam a ser usadas a partir de hoje, e nada do que já está registado muda.",
    changeTheStandardRateFromTo2:
      "Mudar a taxa normal de {from}% para {to}%? Passa a ser usada a partir de hoje, e nada do que já está registado muda.",
    changeTheReducedRateFromTo:
      "Mudar a taxa reduzida de {from}% para {to}%? Passa a ser usada a partir de hoje, e nada do que já está registado muda.",
    pleasePutTheRateInAs:
      "Escreva a taxa em percentagem, entre 0 e 100, por exemplo 20 ou 17.5.",
    theReducedRateCantBeHigher:
      "A taxa reduzida não pode ser mais alta do que a taxa normal.",
    thoseAreAlreadyTheRatesIn:
      "Essas taxas já estão em uso, por isso nada mudou.",
    theVatRatesCouldntBeSaved:
      "Não foi possível guardar as taxas de IVA. Verifique-as e tente de novo.",
    theNewVatRatesAreUsed: "As novas taxas de IVA aplicam-se a partir de hoje.",
    theStandardRateIsFromToday: "A taxa normal é de {to}% a partir de hoje.",
    theReducedRateIsFromToday: "A taxa reduzida é de {to}% a partir de hoje.",
    vatRates: "Taxas de IVA",
    theseAreUsedToWorkOut: "Servem para calcular o IVA das faturas.",
    theNurseryIsntRegisteredForVat:
      "O viveiro não tem registo de IVA, por isso as faturas não o cobram. Estas taxas ficam prontas para quando tiver.",
    standardRate: "Taxa normal (%)",
    reducedRate: "Taxa reduzida (%)",
    theZeroRateIsAlways0:
      "A taxa zero é sempre 0%, por isso não há nada para definir.",
    changeTheRates: {
      one: "Mudar a taxa",
      other: "Mudar as taxas",
    },
    keepTheRatesAsTheyAre: {
      one: "Manter em {from}%",
      other: "Manter as taxas como estão",
    },
    saveTheVatRates: "Guardar as taxas de IVA",
    aNewRateIsUsedFrom:
      "Uma nova taxa é usada a partir de hoje. As faturas já emitidas mantêm a taxa com que foram calculadas.",
    earlierRates: "Taxas anteriores",
  },
  jobs: {
    everyWeeks: {
      one: "A cada {count} semana",
      other: "A cada {count} semanas",
    },
    everyDays: {
      one: "A cada {count} dia",
      other: "A cada {count} dias",
    },
    aphaRegistrationCheck30April:
      "Verificação do registo na APHA (30 de abril)",
    checkYourRegistrationDetailsWithApha:
      "Verificar os dados de registo na APHA",
    confirmYourRegistrationDetailsPlantTypes:
      "Confirme todos os anos junto da APHA, até 30 de abril, os dados de registo, os tipos de plantas e os terrenos.",
    staffPlantHealthTraining1March:
      "Formação fitossanitária da equipa (1 de março)",
    reviewStaffPlantHealthTraining: "Rever a formação fitossanitária da equipa",
    makeSureEveryoneHandlingPlantsKnows:
      "Confirme que todos os que lidam com plantas sabem reconhecer pragas e doenças e o que fazer se suspeitarem de um problema de comunicação obrigatória (uma praga ou doença grave que tem de ser comunicada à APHA).",
    pestAndDiseasePlan1March: "Plano de pragas e doenças (1 de março)",
    reviewSuspectedPestAndDiseasePlan:
      "Rever o plano para suspeitas de pragas e doenças",
    reviewWhoContactsApha03001000:
      "Reveja quem contacta a APHA (0300 1000 313) e como se isolam as plantas afetadas se houver suspeita de uma praga ou doença de comunicação obrigatória (que tem de ser comunicada à APHA).",
    jobsCouldntBeLoadedJustNow:
      "Não foi possível carregar as tarefas. Tente de novo daqui a pouco.",
    saved: "{title}: guardado.",
    pleaseGiveTheJobAName:
      "Dê um nome à tarefa e indique de quanto em quanto tempo se repete, de uma vez por dia a uma vez por ano.",
    stopItWontComeUpAgain:
      'Terminar "{title}"? Não volta a aparecer, mas o que já foi feito continua registado.',
    thatJobCouldntBeStoppedJust:
      "Não foi possível terminar essa tarefa. Tente de novo.",
    everyYearOn: "Todos os anos em {date}",
    everyWeek: "Todas as semanas",
    everyDay: "Todos os dias",
    job: "Tarefa",
    ownerOnly: "{title} (só proprietário)",
    howOften: "Com que frequência",
    where: "Onde",
    anywhere: "Em qualquer sítio",
    nextDue: "Próxima vez",
    due: "{nextDue} (por fazer)",
    lastDone: "Última vez",
    notYet: "Ainda não",
    change: "Alterar {title}",
    jobs: "Tarefas",
    repeatingJobs: "as tarefas que se repetem",
    jobsThatComeRoundAgainSuch:
      'Tarefas que se repetem, como regar, adubar ou pulverizar. Aparecem em "Registar trabalho" quando chega a altura, e qualquer pessoa pode assinalar as normais. As tarefas "Só para o proprietário" ficam ocultas para a equipa e só os proprietários as podem assinalar. A data seguinte avança depois sozinha.',
    addAJob: "Adicionar uma tarefa",
    loadingJobs: "A carregar as tarefas…",
    placesCouldntBeLoadedJustNow:
      "Não foi possível carregar os locais, por isso ainda não pode escolher um para a tarefa.",
    changeTheJob: "Alterar a tarefa",
    quickYearlyRemindersForTheOwner:
      "Lembretes anuais rápidos para o proprietário:",
    what: "O quê",
    waterHouse1: "Regar a estufa 1",
    everyFewDaysOrWeeks: "De poucos em poucos dias ou semanas",
    everyYearOnADate: "Todos os anos numa data",
    day: "Dia",
    month: "Mês",
    n29FebruaryMovesTo28February:
      "O dia 29 de fevereiro passa para 28 de fevereiro nos anos comuns.",
    every: "A cada",
    daysOrWeeks: "Dias ou semanas",
    days: "dias",
    weeks: "semanas",
    onlyForTheOwner: "Só para o proprietário",
    staffWontSeeThisJobOn:
      'A equipa não vê esta tarefa em "Registar trabalho" nem nos avisos, e só o proprietário a pode assinalar.',
    whereOptional: "Onde (opcional)",
    pickAValidDayAndMonth:
      "Escolha um dia e um mês válidos para esta tarefa anual.",
    enterHowOftenThisJobComes:
      "Indique de quanto em quanto tempo esta tarefa se repete, de 1 a 365 dias.",
    addThisJob: "Adicionar esta tarefa",
    stop: "Terminar {title}",
    stopTheJob: "Terminar a tarefa",
    thereAreNoJobsYet:
      'Ainda não há tarefas. Adicione o que faz repetidamente, como regar ou adubar. Cada uma aparece em "Registar trabalho" no dia em que é para fazer.',
    repeatingJobs2: "Tarefas que se repetem",
    ownerOnly2: "Só proprietário",
    nextDue2: "próxima vez {nextDue} (por fazer)",
    next: "próxima vez {nextDue}",
    lastDoneBy: "Última vez {lastDoneOn}, por {lastDoneBy}",
    lastDone2: "Última vez {lastDoneOn}",
    jobs2: "tarefas",
    dayByPerson: "{day}, por {person}",
  },
} as const;
