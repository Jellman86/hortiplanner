# Seed stock with pictures and boxes

> **Status: Historical (implemented in `v0.2.0`).** See [docs/spec.md](../../spec.md) for current behaviour.

## Why

Seed stock lists packets with no pictures, three rows of buttons each, and nowhere to say which box a packet is in. Staff should be able to recognise a packet at a glance, see where it is kept and sow from it.

Two faults cause the missing pictures:

- A plant is only matched to a saved species, which holds the picture, when its botanical name is blank. Plants that arrive with a name (from an invoice, an import or the MCP tools) never get one.
- Add seed stock offers to keep the photo it reads, then drops it.

## Approaches

- **A. A list grouped by box, packet photo first (chosen by the owner).** Dense enough for a few hundred packets, and it reads like the box in your hand.
- **B. Large cards.** Better pictures, fewer packets on screen. Kept as a second layout, as on Production.
- **Boxes as free text on the packet.** Cheaper, but there would be no label to scan, no list of boxes and no renaming. Places already nest, have labels and can be scanned, so boxes are places.

## What it does

### 1. Pictures

- A plant with a botanical name and no species is matched to one by scientific or accepted name, ignoring case. If there is no exact match, a name with a subspecies, variety or form falls back to its species, and "Genus sp." to its genus. Saved species are tried first, then the online sources.
- The match runs gently in the background for plants already recorded, as the family tree backfill does, and for new ones. It obeys `Species:Online`. It only sets the link: it never changes the botanical name, care notes, Xylella answer or anything else the nursery recorded. An unclear match (more than one candidate) is left alone. A name that isn't found is not asked for again for a while.
- A seed stock entry has photos of its own packet, front and back: added, shown large and removed. The first is its main picture. They are checked by their bytes, served with the same small and medium copies, and kept in the database like the others.
- Keeping the photo in Add seed stock saves it to the entry.
- The picture shown is the packet's, else the nursery's own photo of the plant, else the species picture. A species picture says "Species picture", because it may not look like the variety. With none, the space is an **Add a photo** button.
- Adding a packet photo to an entry that exists offers to read it where Ask Hortiplanner can, and fills in only blank details (sow-by, seeds in a packet, what the packet says, lot) once the person agrees.

### 2. The list

- Each row: picture, name, botanical name, supplier and seeds in a packet, the pills that matter, what's left, **Sow from this** and **More** (Open lifecycle, Plant info, Open details, Put in a box, Add a photo).
- The bar and "1 of 2 packets sown" show only once some has been used. "In stock" isn't repeated on every row of the In stock list.
- The description isn't shown when it repeats the plant or botanical name.
- **Group by** Box, Type of plant, Supplier or Nothing, remembered on the device. Box is the default once there is a box, Type of plant until then. Packets with no box come last, under "Not in a box yet".
- List and Cards layouts, remembered on the device, as on Production.
- Phones get the same rows stacked, with no sideways scrolling at 320 pixels.

### 3. Seed store and boxes

- Two new kinds of place: **Seed store** and **Seed box**. A box sits in a seed store or in another box. Nothing else goes inside either.
- Trays can't be put in them: the server refuses, and every list of places for trays, jobs, sensors and mother plants leaves them out.
- Seed can still be kept in any place, with seed stores and boxes listed first.
- Choosing a place in the Seed stock filter includes everything inside it.
- Each box has a printed label with a code, as every place does. Scanning it opens the box, showing its packets.
- **Put away:** tick several packets and choose a box, or add one there. It is one request that saves all or none, and is safe to send twice.
- A box with seed in it can't be archived, as now. A place whose kind would become or stop being a seed store or box is refused while trays or places inside would break the rules above.

## Not included

Dividers inside a box beyond boxes in boxes, a map position for a box, stock-taking by scanning each packet, and reading a batch of packet photos at once.

## Left to the builder

Endpoint and file names, the exact wording (plain UK English, whole sentences), and the structure of the split-up Seed stock screen.
