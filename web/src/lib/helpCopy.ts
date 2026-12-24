import type { LifecycleStageFilter } from "./lifecycles";
import type { PurchaseLineKind } from "./purchaseLines";
import type { HubName, HubPage } from "./sections";

export const helpCopy = {
  sidebar: {
    brand: "Go back to Record work so you can scan a label or log a job.",
    home: "Scan a tray or place, see urgent alerts and tick off late jobs. Setting up waits below the work. Use + New for the full list of actions.",
    production:
      "Follow every crop from seed packet or cutting through sowing, growing and potting on to ready plants.",
    "seed-stock":
      "Check the seed packets and lots you have in store, how much is left and when they are ready to sow.",
    plants:
      "Look up the plants you grow, with care notes, photos, pot prices and plant health rules.",
    places:
      "See your glasshouses, polytunnels, benches and beds, and find out what is growing in each and how much of it.",
    selling:
      "Write trade invoices for customers and keep track of who you sell plants to.",
    buying:
      "Upload supplier invoices, keep your receipts together and manage the suppliers you buy from.",
    passports:
      "Keep your plant health register ready for inspections and print UK Plant Passports for trade orders.",
    money:
      "See what you owe suppliers, what customers owe you and how well each plant is growing and selling.",
    settings:
      "Change your account, nursery details, printers, label rolls, label layouts, team members and backups.",
    collapse:
      "Tuck the side menu down to icons so you have more room for tables and lists.",
    expand:
      "Open the side menu again so you can read the full name of each section.",
  } satisfies Record<
    HubName | "brand" | "settings" | "collapse" | "expand",
    string
  >,

  topbar: {
    search:
      "Find any tray, batch, plant, bench or page by typing a few letters or a label code.",
    new: "Press N or choose New to start growing work or open a form you can use.",
    ask: "Open Ask Hortiplanner alongside your work. Press Ctrl+J, or ⌘+J on a Mac, to open or close the panel.",
    bell: "See anything that needs a look today, including overdue jobs, plant health checks, botanical names, Xylella checks, low seed dates or missing costs.",
    account:
      "Check who is signed in, switch between light and dark colours, or sign out.",
  },

  ask: {
    panelIntro:
      "Ask about this screen, your plants or the nursery's records. Ask Hortiplanner never changes a record, and it can be wrong, so check before you act on an answer.",
    buyingPrivacy:
      "When finance sharing is off or you cannot see purchases, Hortiplanner sends and keeps only the screen name Buying as page context.",
    notKept:
      "Your conversations aren't kept here, because other people can sign in this way on this device. Sign in with your own password, passkey or staff login to keep them.",
  },

  home: {
    camera:
      "Use your phone or tablet camera to scan the code on a tray or bench label. If the camera won't start, you can type the code or search instead.",
    moveMany: "Move a group of trays to a new bench, tunnel or bed in one go.",
    printSheets:
      "Print a full A4 sheet of blank tray or place labels ready for the potting bench.",
    benchBuying:
      "Open Purchases to check supplier invoices and start batches from bought-in plants.",
    benchSeedStore:
      "Open Seed store to check packets and start sowing. Owners can also check consumables and pots there.",
    benchGrowing:
      "Open Production to follow every crop currently growing across your benches.",
    benchReady:
      "Open Production filtered to trays that are marked ready to sell.",
  },

  overview: {
    plantsGrowing:
      "Open Production to see every batch currently growing across the nursery.",
    traysActive:
      "Open Trays and bulk work to view, move or update active trays and pot groups.",
    readyTrays: "See the trays that are marked ready to sell.",
    owedToSuppliers:
      "Open Money to check unpaid supplier bills and mark them paid.",
  },

  hubPages: {
    lifecycles:
      "Follow every crop from seed to sale (including display, seed saving and personal use batches, plus own-saved seed) with clear stage icons, multi-packet tracking, place photos and map previews, inline edits and undo.",
    production:
      "View active trays, pot groups, bench lots and garden beds by stage, purpose or place. Choose the containers you can see to print labels or update them together. Changing the place clears your choice.",
    trace:
      "Look up the complete history of any batch from where it came from to who bought it. Search by batch code, tray, plant, the seed lot number on the packet, the supplier, the supplier's plant passport or seed packer registration number, or the customer.",
    "seed-stock":
      "Check every seed packet and lot held in store before sowing.",
    potSizes:
      "Count your pots and set the usual potting cost. In Buying, link pot deliveries to a size. Leave the number blank if you’ve already counted them.",
    consumables:
      "Add supplies such as compost and labels here or from a purchase. In Production, record an estimate or leave the amount blank. A fresh count replaces the estimate.",
    plants:
      "Browse the plants you grow, change or hide wrong photos, check care details and set pot prices and plant health rules.",
    mothers:
      "Keep track of the stock plants you take cuttings from and where they live.",
    places:
      "Organise your glasshouses, tunnels, benches and beds, and see the crops, stages and trays in each one.",
    climate:
      "Check temperature and humidity readings from your glasshouses and tunnels.",
    invoices:
      "Create and send trade invoices for customers and record when they pay.",
    customers:
      "Keep customer contact details, delivery addresses and order histories together.",
    purchases:
      "Upload supplier invoices, check the lines and costs, and track which bills are paid.",
    suppliers:
      "Keep supplier contact details, plant passport and seed packer numbers, and order history in one place.",
    register:
      "See the plant passports you have issued and received alongside crop health checks for APHA inspections.",
    consignments:
      "Pack customer orders into trays or boxes and print UK Plant Passports for trade dispatches.",
    money:
      "See supplier bills, customer invoices and monthly takings side by side.",
    figures:
      "See what plants cost, what they made and how well seeds germinated and survived.",
    costs:
      "Fill in any missing batch costs so your plant profit figures stay accurate.",
    jobs: "See nursery tasks due today or coming up, and tick them off when done.",
  } satisfies Record<HubPage, string>,

  terms: {
    trayLayout:
      "Seed trays are open trays you sow into. Module trays have separate cells, and seedlings are pricked out into them before going into their own pots. Say how many trays the plants fill, in halves, and for module trays enter a whole number of cells from 2 to 1,000. With a count going into module trays, a line underneath says how many of the cells it uses, such as 210 cells used out of 260, and warns if the plants won't fit. If you choose the number of trays yourself, that answer stays when you return to these questions. Trays of the same size share one label and stay together, and this is kept as a record of how they were filled. When you prick out or pot on, choose Tray under Going into. Save this tray size shows a summary you can change. Add another tray size keeps the current answers and opens the next size. Check that the plants fit and say how many are left if asked. Only Done records the work and gives each size its own label.",
    provenanceGaps:
      "This filters the list to crops missing a supplier invoice, a matched plant or a country of origin, which you need for UK Plant Passports.",
    productionLayout:
      "List shows each crop in full, with where it's growing, place photos and how far it has come. Cards fit two or three crops across. Table puts one crop on each line, and you can sort it by any column. Choose a layout on a desk or large tablet held sideways when the window is at least 1,100 pixels wide. Narrower windows show the list, and this device remembers your choice. The photos are small copies so the page opens quickly, and tapping a place's photo shows it whole.",
    includeFinished:
      "Show older crops that have already been sold, used up or finished alongside what is growing now.",
    openAphaTrace:
      "Open a printable one-page history of this batch showing where it came from, every check done on it and who bought it, ready for an APHA inspector.",
    matchPlant:
      "Link this seed packet to a plant in your nursery list so its botanical name, care notes and plant passport details fill in automatically when you sow.",
    sowFromSeed:
      "Start a new sowing batch using this seed lot. Hortiplanner carries across the plant, supplier, lot number and seed cost for you.",
    passportRegistration:
      "This is the supplier's official APHA plant health registration number, shown as Part B on a UK Plant Passport. Keeping it here saves typing it again. A seed packer or seed marketing number is different, so keep that under Other registration numbers instead.",
    otherRegistrations:
      "Keep any other numbers the supplier is registered under here, one per line, such as an APHA seed packer or merchant number under the Seed Marketing Regulations, or an organic certification number. Seed-only suppliers often have one of these rather than a UK Plant Passport number. You can search for them in Trace a batch.",
    receivedPartB:
      "Part B is the supplier's APHA plant health number from their UK Plant Passport. A seed packer or seed marketing number is not the same thing and belongs on the supplier's details. Ordinary flower and unregulated vegetable seed doesn't need a plant passport at all.",
    operatorRegistration:
      "This is your nursery's official APHA professional operator number. It prints in Part B of every UK Plant Passport you issue and needs to stay up to date.",
    receivedPassports:
      "These are the plant passports that arrived with bought-in plants or regulated seed, so inspectors can trace where incoming stock came from.",
    issuedPassports:
      "These are the UK Plant Passports your nursery has printed for trade orders, kept here for at least three years for APHA checks.",
    plantHealthHolds:
      "If a notifiable pest or disease is suspected during a check, putting a tray on a plant health hold isolates it and any related trays of those batches or their descendants, blocking moves, transfers, treatments, marking ready, sales, invoices, consignments and passport issue until the owner records inspector clearance.",
    inspectionReadiness:
      "This checks your registration, plant health checks, Xylella rules, botanical names, supplier links and receipts so you can spot anything missing before an APHA inspection. Holds and overdue crop checks always show here. Choose Show the checklist for the rest.",
    healthCheckWizard:
      "Checks cover the batches in each tray. The 14-day reminder lists trays still due. Start from + New or choose Check plant health here on a place’s page. The owner can also start from the crop health reminder. Choose one or more places, say what you found on their trays, then check and save. Choosing a place includes the trays in places inside it. You need a signal to save.",
    examinations:
      "These are the routine crop checks and pre-passport inspections recorded on trays, showing plants were checked before passports were issued.",
    germination:
      "Germination is the share of sown seeds that came up as seedlings. If a tray was sown with a rough seed count, this figure is shown as approximate.",
    survival:
      "Survival is the share of started plants that are still alive or have been sold, after counting any losses along the way.",
    lostPlantsValue:
      "This shows how much money had already gone into seed, plugs, pots and other costs for plants that were later lost.",
    xylellaHost:
      "Xylella fastidiosa is a serious plant disease. Hortiplanner sets this automatically from clear botanical names against the GB high-risk host rules, and you can override it or confirm ambiguous entries so extra UK Plant Passport checks apply accurately.",
    seedPassportRule:
      "Bought-in plants for planting always need a received UK Plant Passport, and live plants moved for trade, distance sales or own-site moves over 10 miles need an outgoing UK Plant Passport. Bought seed of regulated crops, such as tomato, pepper, annual sunflower, onion, leek, pea and bean seed, also needs a received passport from the supplier. Seed saved from your own plants does not need a received supplier passport, though plants grown from it to sell still follow regular crop health checks and carry your own UK Plant Passport with origin GB. Ordinary flower and unregulated vegetable seed doesn't need a plant passport. Keep the lot number printed on the packet under Lot or reference so you can still trace it, and keep a supplier's seed packer or seed marketing number under Other registration numbers on the supplier, never in Part B. A seed packer number never replaces a UK Plant Passport for regulated seed.",
    batchPurpose:
      "Choose whether a batch is For sale, Display or seed saving (kept on the nursery and included in crop health checks, never marked ready or sold), or Personal use (private garden stock kept out of sales, costs and commercial compliance lists).",
    ownSavedSeed:
      "Tick Saved from our own plants for seed harvested on the nursery. It clears any supplier link, defaults origin to GB, optionally links to the parent batch it was saved from, and never triggers received-passport warnings. Choose a parent batch that comes from a different seed source.",
    protectedVariety:
      "A variety protected by Plant Breeders' Rights cannot legally be propagated for sale without permission or a royalty agreement from the breeder.",
    placeHierarchy:
      "Organise your nursery from big areas down to exact spots, such as Farm, then Greenhouse 1, then Bench A. Each spot gets its own scannable label. Places are listed with what they are inside, such as Greenhouse 1 › Bench A. The plants and trays shown for a place include everything inside it. Put seed boxes inside a seed store or another box. Scan a box label to see the seed inside. Owners can drag a place onto its new parent or use the move button. Everything inside moves with it. Sites stay at the top.",
    invoiceReading:
      "Upload a PDF, scan or clear photo of a supplier invoice and Hortiplanner will pull out the supplier, date, items and prices for you to check before saving.",
    lineKindSummary:
      "Choose Seed for seed packets, Plants for bought-in plugs or young plants, and Sundries for compost, pots, carriage and other supplies.",
    notForNursery:
      "Tick this for something on a nursery invoice that was bought for home, family or anything else outside the nursery. It stays on the invoice, so the totals still match the paper, but it never goes into seed stock or starts a batch. Untick it if you change your mind.",
    voidDuplicate:
      "Only void an invoice that was entered twice by mistake. An invoice with batches started from it or seed already sown can't be voided. Each open seed lot needs matching stock on another live copy of the invoice, on a line for the nursery. For anything bought for home or family, tick Not for the nursery on the line.",
    countNotForNurserySpending:
      "When this is off, items ticked Not for the nursery are left out of spending totals, item costs and supplier spending. The amount owed on each invoice is always the full invoice total.",
    lineKind: {
      Seed: "Choose Seed for seed packets or bulk seed that go into your Seed store with cleaned names, suggested plant details, automatic plant matching and inline new-plant creation.",
      Plants:
        "Choose Plants for bought-in plugs, liners or young plants ready to pot on and grow as batches.",
      Sundries:
        "Choose Sundries for compost, pots, trays, labels, delivery or other supplies that do not start plant batches.",
    } satisfies Record<PurchaseLineKind, string>,
    stageFilter: {
      all: "Show every active crop across seed store, sowing and growing.",
      seed: "Show seed lots currently sitting in the seed store or still partly unsown.",
      sown: "Show batches that have been sown and are waiting for seedlings to come up.",
      germinated:
        "Show batches where seedlings have come up and are ready to prick out or pot on.",
      growing:
        "Show batches that have been pricked out, potted on, struck as cuttings or bought in.",
      ready: "Show batches that have been marked ready to sell.",
      sold: "Show crops where plants have already been sold, including finished lots.",
    } satisfies Record<LifecycleStageFilter, string>,
    milestoneStops: {
      Bought:
        "This shows how much of the bought seed is still waiting in store and whether it is matched to a plant.",
      Started: "This shows how many batches have been started from this crop.",
      Sown: "This shows how many sowing batches have been started from this seed lot.",
      Emerged: "This shows how many seedlings came up across the sown trays.",
      Growing:
        "This shows how many live plants are currently growing across active trays and pots.",
      "Ready to sell":
        "At least one tray or pot group is ready. The live count covers the whole crop.",
      Sales:
        "The count includes earlier sales. Plants can still be growing or ready to sell.",
      Sold: "Sales were recorded and no live or uncounted plants remain. Some plants may have been lost.",
      Finished:
        "No live or uncounted plants remain and no sales were recorded.",
    } satisfies Record<string, string>,
  },

  money: {
    addTakings:
      "Record a single total for what the shop or market till took on a day.",
    exportCsv:
      "Download a spreadsheet with net, VAT and total columns for every taking, bill and trade invoice. Once the nursery is registered for VAT, takings show only their total, because a till total doesn't say how much VAT is in it.",
    vatToggle:
      "Compare invoice and purchase values with or without VAT. Till takings stay as entered. Balances due always include VAT and cover all unpaid invoices, whatever the period.",
    cashCurve:
      "The bars use trade invoices and credit notes on their issue dates, till totals on the day taken and purchases on the purchase date. The line adds up income less spending from the start of this period. Recovery marks the first return to zero or above. Payments may fall in other months.",
    spendingMix:
      "See how much of your spending in this period went on compost and pots compared with seeds and bought-in young plants.",
  },

  seedStock: {
    layout:
      "Group packets by box, type of plant or supplier, or choose Nothing for one list. This device remembers the grouping and the List or Cards layout. A place includes all its boxes.",
    putAway:
      "Tick up to 500 entries, then choose where they go. They all move together. The owner can add a store or box here before moving them.",
    photos:
      "The main packet photo comes first, then a nursery plant photo or a species picture. A species picture may look different from your variety; open the plant's page to change it or hide a wrong online photo. Ask Hortiplanner can read a photo with your agreement and fill in missing details after you check them.",
    needsChecking:
      "Show packets with no plant match, a missing required passport, a sow-by date near or past, or a balance to check.",
    sowFromThis:
      "Start sowing a new batch from this seed lot with the plant, supplier, lot and seed cost already filled in.",
    openLifecycle:
      "Open the full crop story for this seed lot, with packet-by-packet drawdown, place photos and mini-map previews, treatments, plant health checks and sales.",
    plantInfo:
      "Open this plant's page to see care notes, growing tips, pot prices and plant health rules.",
    openDetails:
      "Open full seed packet details to edit amounts, sync linked invoice packet counts, confirm remaining balances or record received plant passports.",
  },

  resolve: {
    alertsTab:
      "Review active reminders grouped into Needs attention and Housekeeping, with task-specific actions to jump straight to each fix.",
    tab: "Work through sown seed packet checks, regulated seed passports, uncounted trays, missing batch links or costs, botanical names and Xylella checks here in one list. Filtering to a category also shows an expandable plain-English guide at the top.",
    confirmBalance:
      "Check the physical packet and confirm how much seed is left, or mark empty single packets finished so stock and batch costs stay accurate.",
    matchPlant:
      "Choose the plant from your nursery list so this seed packet links cleanly when sown.",
    recordPassport:
      "Enter the UK Plant Passport details from the seed packet or delivery note so sown batches inherit them.",
    countTray:
      "Enter how many plants are growing in this tray so stock figures and costs stay accurate, or leave a partially pricked-out tray uncounted or rough in Record work until the rest are counted.",
    linkSource:
      "Connect this batch to its seed stock or supplier invoice so records and plant passports stay joined up.",
    batchCost:
      "Enter what the seed or bought-in plants cost with any VAT included, or mark it free or unknown.",
    botanicalName:
      "Auto-fill botanical names from your seed stock descriptions, iNaturalist and GBIF, or match each plant to its species for Part A of a UK Plant Passport.",
    xylellaCheck:
      "Confirm whether each plant can carry Xylella fastidiosa before issuing UK Plant Passports. Clear botanical names are checked automatically and remaining plants can be auto-checked here; open the guide at the top for symptom photos, insect vector notes and official GOV.UK and Defra guidance.",
  },

  startBatch: {
    fromSeedStore:
      "Search your active seed packets and fill in the plant, supplier, lot number and sow-by date automatically.",
    fromInvoice:
      "Pick a bought-in plant or seed line from a logged supplier invoice so the batch links back to it.",
    takeCuttings:
      "Mark this batch as cuttings taken on the nursery so you can choose its mother plant.",
    logInvoice:
      "Go to Purchases to upload or enter a new supplier invoice before starting this batch.",
  },

  email: {
    smtpServer:
      "Enter the outgoing mail server host name, port and login details from your email provider so Hortiplanner can send checklists and alert summaries.",
    smtpSecurity:
      "StartTLS upgrades a standard port such as 587 to an encrypted connection, while SSL on connect encrypts straight away on port 465.",
    digestSchedule:
      "Choose whether Hortiplanner sends an automatic weekly or daily summary of urgent reminders and inspection checks to your team.",
    sendChecklist:
      "Send the live inspection checklist by email to yourself or a colleague so they know which trays, seeds or invoices need sorting.",
  },

  printing: {
    stockRolls:
      "Save the label rolls you buy, such as waterproof pot stickers and stick-in soil tags. Each roll remembers its size, darkness, speed and any blank edge to leave for the soil tip. Choose which roll is in a printer on that printer's Adjust and test page.",
    calibration:
      "Work down this page after setting up a printer or changing its roll. Check that it is ready, choose the roll, line up the print, set how dark it prints, then print a sample.",
    safeMargins:
      "Leave a blank edge on the pointed end of stick-in tags so plant names and prices stay above the compost.",
    fieldOrder:
      "Drag fields inside the label preview, or use the arrow buttons, to set their order on Plant labels and Bench cards. Plant passports and Package passports keep their fixed APHA layout.",
  },
} as const;

export function milestoneStopHelp(label: string): string {
  return (helpCopy.terms.milestoneStops as Record<string, string>)[label] ?? "";
}
