# UK Plant Passports and plant health

Hortiplanner helps small nurseries in England and Wales keep UK Plant Passport traceability and plant health records as part of daily production work.

> [!NOTE]
> Rules in this release target England and Wales (APHA / Defra). Scotland has a separate plant health authority and is not yet verified.

## Received plant passports

When you buy in plants or GB regulated seed (such as tomato, pepper, chilli, annual sunflower *Helianthus annuus*, onion, leek, runner/French/broad bean, garden pea, turnip, swede, oilseed, white mustard, sweet chestnut *Castanea*, flax, lucerne, soya or potato seed):

- **New batch** prompts for the supplier's received UK Plant Passport fields (botanical name, supplier registration number, traceability code where shown, and ISO 3166-1 alpha-2 country of origin) for both bought-in plants and GB regulated seeds, while staying optional at batch creation so staff aren't held up at the bench. Missing received passports for bought-in plants and regulated seeds then surface in **Needs a look**, **Missing details** and **Inspection readiness** for the owner to record.
- Supplier invoice lines and seed stock descriptions carrying explicit plant passport blocks (such as `(PP A:...)` or `(PLANT PASSPORT ...)`) or regulated botanical names are flagged automatically as requiring a received passport, while non-regulated genera such as *Lathyrus* sweet peas avoid false alarms.
- While Plant passports is on, **Plants** and each plant's card mark *Xylella* hosts and GB regulated seed species, the plant form keeps **Botanical name** editable when adding from search, and Hortiplanner automatically sets **Xylella host** whenever a plant has a clear botanical name on creation, editing, species linking, botanical enrichment, CSV import or MCP updates (setting **Yes** for *Coffea*, *Lavandula*, *Nerium*, *Rosmarinus*, *Olea europaea*, *Polygala myrtifolia*, *Prunus dulcis* and *Salvia rosmarinus*, **No** for clear non-hosts, and leaving only plants with missing or ambiguous botanical names such as `Salvia sp.` or `Prunus sp.` unchecked). The **Needs a look** bell surfaces missing APHA registration, crop health checks, holds, botanical names, and remaining unchecked Xylella items alongside filtered **Missing details** actions (including one-tap **Auto-fill botanical names**, **Auto-check Xylella hosts**, and bulk confirmation for non-high-risk Xylella checks). Filtering **Missing details** to **Passports**, **Botanical names**, or **Xylella checks** also opens an expandable plain-English guide explaining the legal rule, official GOV.UK and Defra links, and (for **Xylella checks**) offline photos of leaf scorch, dieback, and the meadow froghopper vector alongside APHA reporting details (`0300 1000 313`).
- Plants linked only to a genus record (`Genus sp.`) or single-word name keep **Match to a specific species** open on their plant card so you can upgrade them later.
- Structural checks catch malformed botanical names or invalid country codes before saving.
- Received-passport records are stored permanently and linked to the originating batch or seed stock entry. Even if you later edit a batch's description, the received passport keeps what was printed on the supplier's passport.
- **Seed marketing and packer numbers vs UK Plant Passports:** most flower and non-regulated vegetable seed packets do not carry a UK Plant Passport. Commercial vegetable seed packets carry an APHA seed packer or merchant number (under the Seed Marketing Regulations for England and Wales) and a seed lot reference number. Keep a supplier's seed packer or marketing number under **Other registration numbers** on the supplier's record (never in a plant passport's **Part B**), and keep the packet's lot code under **Lot or reference** in **Seed store** or on the batch. For GB regulated seeds bought to grow on commercially (such as tomato, pepper, onion, leek, peas, beans or annual *Helianthus annuus*), a UK Plant Passport is still required alongside any seed-marketing details; a seed packer number does not replace one.
- **Own-saved seed:** under UK APHA rules, no received supplier plant passport exists for seed harvested from your own plants. Marking a seed lot as **Saved from our own plants** (and optionally linking its **Parent batch**) suppresses received-passport alerts across **Seed store**, **Needs a look**, **Lifecycles**, and **Inspection readiness**, even for regulated species such as *Solanum lycopersicum* or *Capsicum annuum*. Plants grown from own-saved seed for trade or distance sale still follow regular crop health checks and carry your nursery's own UK Plant Passport with Part D `GB`.
- **Display or seed saving vs personal use batches:** batches marked **Display or seed saving** stay included in your 14-day crop health checks because they live on the nursery and can host pests or diseases, though they cannot be marked ready or sold. Batches marked **Personal use** are kept out of commercial **Inspection readiness**, **Missing details**, and missing-cost queues unless changed back to **For sale**.

## Issuing plant passports and country-of-origin rules

When issuing a UK Plant Passport (either from a tray or across a multi-package consignment under **Plant passports** > **Consignments**):

- Hortiplanner derives the country of origin at issue time from the batch's lineage and growth history in Great Britain, applying:
  - the 2-week indoor growth rule and 4-week outdoor growth rule (with active-growth confirmation where required), and
  - the 1-year growth rules for regulated *Xylella* host genera and plane trees (*Platanus*).
- Issued passports are kept for at least 3 years and include printable labels and **Package passport previews** for single-species or multi-species packages.
- Make sure your nursery's passport registration number and renewal date are set under **Settings** > **Nursery details**. If your recorded authorisation renewal date has passed, Hortiplanner warns you and requires confirmation that your authorisation is current before issuing a tray or package passport.
- Consignment and passport issue screens remind you that ornamental propagating material and specified fruit or vegetable propagating material also need a separate supplier document.

## Consignments and packages

Under **Plant passports** > **Consignments**:

1. Create a consignment for a trade buyer, distance-sale shipment, in-person sale or movement to another of your own sites, and add the packages and batches going out.
2. For movements to another of your own sites, choose whether the sites are within 10 miles under the same registration (no passport needed) or more than 10 miles apart or under another registration (UK Plant Passport needed).
3. Hortiplanner checks automatically which items require a UK Plant Passport and blocks creating consignments from trays on a plant health hold.
4. Preview each package's passport layout (combining multiple species onto one package passport where appropriate) and print the passport labels. If a package passport needs several pages, choose **Open the PDF instead** and print all pages from the existing record.

## Tray examinations and notifiable-pest holds

- Record routine or targeted plant health examinations directly on a tray. Choose **I found no plant health concerns**, **I found a minor problem** (an everyday issue such as aphids, mildew or damping off, which needs a note but puts nothing on hold), or **I suspect a pest or disease that must be reported**.
- **Check the trays in one or more places:** choose **+ New**, then **Plant health check**. The owner can also choose **Check plant health** on the crop health reminder. Under **Where are you checking?**, scan a place’s label or tick the places to check. Choosing a greenhouse includes the benches inside it and lists each tray once. Staff can start from **+ New** or open a place’s page and choose **Check plant health here**. Starting from a place skips this step.
- **What did you find?** Each tray, pot group, bench lot or garden bed starts as **No concerns**. Choose **Minor problem** or **I suspect a notifiable pest or disease** for affected trays and write what you saw. You can give every tray the same answer, then change any that differ. **Use this note on** copies a note to trays that still need one.
- **Check and save.** Read the summary and save the check. Each tray gets its own examination in the register. Any tray that could not be saved stays listed so you can retry without creating duplicate examinations. You need a signal to save. Existing holds stay in place until the owner records the inspector’s clearance on the tray’s page. For a suspected notifiable pest or disease, follow the on-screen instructions to report it to APHA.
- Minor problems show on the tray's timeline and in the **Plant health register** as "Minor problem noted, not notifiable", so they're kept apart from notifiable reports.
- If you suspect a notifiable pest or disease, place a **suspected notifiable-pest hold** on the tray. Hortiplanner flags the affected tray and any other trays holding those batches or their descendants, blocking moves, potting on, pricking out, treatments, marking ready, tray sales, trade invoices, consignments and passport issue until the owner explicitly clears the hold. Counting, recording losses (such as destroying infected stock), adding notes and releasing the hold remain available.

### Which trays still need checking?

The owner’s bell and **Inspection readiness** check the current batches in each active nursery tray. A check in one greenhouse leaves other trays due. Open the crop health details to see the tray labels and places. Check the plants there using **Check plant health here**. Holds stay visible alongside checks due elsewhere.

Hortiplanner uses 14 days as a reminder. This is a planning aid. Examine crops at the times appropriate to the plant and pest risk, and carry out the examination required before passport issue. A routine check records which batches were present. A clear result or minor problem counts for those batches in that tray. Issuing a passport or recording the release of a hold does not replace a routine check. Personal batches are excluded.

## Tracing and the Plant health register

Both tools are owner-only:

- **Trace a batch** (reached from **Production** > **Trace a batch**, from a tray, or from the register): search by batch code, tray label, plant name, seed lot or reference number, supplier name or registration number (both plant passport and seed-marketing/packer numbers), supplier passport code, or recipient customer to follow a plant's complete lineage forward and backward, including all multi-generation descendant batches propagated from it, their remaining locations and their customers, alongside photos, corrections, examinations, and issued passports.
- **Plant health register** (under **Plant passports** > **Plant health register**): starts with what an inspector asks for. Choose the dates (the last three years to begin with), then **Print the register** or **Trace a batch**. On a phone, **Choose other dates** opens the date boxes. The counts of **Passports issued**, **Passports received** and **Examinations** take you to each list, and each list downloads as a spreadsheet (CSV). Your APHA registration number, authorisation and renewal date sit below the counts, with **Update in Nursery details**. If the registration is missing or its renewal needs attention, that moves to the top.
- **Inspection readiness** (inside **Plant passports** > **Plant health register**): a short summary says how many things there are to do. A plant health hold or an overdue crop check stays in view, with **See which trays**. Choose **Show the checklist** for every check, **Refresh** and **Email this checklist**. It runs live pre-inspection checks across operator registration and renewal dates, crop health examinations and active holds (including sibling and descendant trays covered by a hold), Xylella host checks, botanical names on active growing batches, received plant passports on both bought-in plant batches and regulated seed lots (plus matched or sown seed lots needing review, without warning on unmatched non-regulated packets sitting unsown in **Seed store**), batch supplier/origin/invoice provenance (respecting confirmed own or leftover seed without an invoice), attached supplier invoice receipts, and unconfirmed seed stock balances. The **Needs a look** bell tracks the same owner compliance gaps alongside direct **Missing details** fixes, and **Send inspection checklist by email** emails a clear, sorted checklist to yourself or colleagues once outgoing mail is configured under **Settings** > **Email & alerts**.

![Trace a batch report showing batch origin, supplier registration, received and issued passports, cost summary, and work history](../images/trace-batch-desktop-light.png)

![Plant health register showing date filters, print button, issued and received passport sections, and CSV export buttons](../images/plant-health-register-desktop-light.png)
