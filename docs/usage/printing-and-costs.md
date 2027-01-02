# Printing labels, and what plants cost

This guide shows you how to print labels, set up a label printer, and see what your plants cost to grow.

You don't need a special printer to start with. Any label can be printed on sheets of stickers in an ordinary office printer.

## Print labels on an ordinary printer

1. Press **Record**.
2. Press **Print labels on A4**.
3. Press **Trays**, **Places** or **Plants**.
4. Tick the ones you want, or press the button that starts **Choose all**.
5. Under **Sticker sheet**, choose the one that matches your pack. The label size is on the packet.
6. If some stickers on the sheet are already used, press the first free one in the picture.
7. Press **Make the labels**.
8. The labels open as a PDF, which is a page ready to print. Print it at full size. Don't let the printer shrink it to fit.

![Printing labels. Two trays are ticked on the left, and the sticker sheet is chosen on the right.](../images/print-labels-desktop-light.png)

If you don't have sticker sheets, tick **Plain paper: draw lines to cut along**.

## Print one label

- For a tray, open the tray and press **Print label**.
- For a bench or greenhouse, open the place and press **Print place label**.
- For a plant, open **Plants**, press the plant, and go to **Print**. You can print a label for each pot size, or a **Bench card** to stand beside the plants.

To print more than one, choose how many copies in the box beside the button.

If the nursery has a label printer, the label comes out of it. If not, it opens on your screen as a PDF.

## Set up a label printer

Only the owner can do this, and you only do it once. The printer has to be on the same network as Hortiplanner. If that means nothing to you, ask whoever set Hortiplanner up.

1. Load the printer with labels and turn it on.
2. Open **Settings** and press **Printers**.
3. Press **Set up a printer**.
4. Press your printer's model, then press **Continue**.
5. Type the printer's address. Most printers print it out if you hold down their feed button.
6. Press **Check the printer (no label)**, then press **Continue**.
7. Choose the roll that's in it, and tick the kinds of label it should print.
8. Press **Save printer**.

Built-in models cover Zebra, TSC, Citizen, Brother TJ-4020TN and USB printers connected through a Raspberry Pi. On a Brother TJ-4020TN, use ZPL mode over Ethernet. If your labels are shorter than 50 mm, see [Short labels](#short-labels).

### Tell Hortiplanner about your label rolls

This makes sure each label fits the roll.

1. Open **Settings** and press **Label rolls**.
2. Press **Add a roll**.
3. Choose the roll from the list. If it isn't there, type in its sizes.
4. Press **Add the roll**.

### Choose which printer prints each label

Look for **Which printer prints each label** on the **Printers** page. Tick the printer for each kind of label. Tick more than one if you'd like to be asked which to use. If you tick none, that label opens as a PDF.

## Adjusting and testing a printer

Do this when the printer is new, when you change the roll, or when labels come out faint or crooked.

1. Open **Settings** and press **Printers**.
2. Press **Adjust and test** beside the printer.
3. Look at **The printer now** at the top. It tells you if anything's wrong, such as an open print head or no labels left, and keeps itself up to date.
4. Choose the roll that's in the printer.
5. Press **Calibrate sensors**. A few labels feed through while the printer finds where each one starts.
6. Press **Print alignment ruler**. If the print is off to one side, use the arrows to move it, then print the ruler again.
7. If labels are faint or smudged, press **Print darkness sweep**. Rub all five with a wet thumb, then press the number of the best one.
8. Leave **Save darkness and speed for this roll** ticked, so it remembers.
9. Choose a kind of label and how many you want, then press **Print sample** to check.

The buttons in **The printer now** save you walking to the printer. **Feed one label** moves the roll on by one. **Pause printing** stops the printer after any label it's printing, and **Resume printing** starts it again. **Clear the print queue** throws away any labels it hasn't printed yet.

Most printers tell Hortiplanner how they are. Some can only take labels, so check those by eye.

### Short labels

Most printers push each label out to the tear bar, then pull the roll back before the next one. Labels shorter than about 50 mm can jam, skip or drift when they're pulled back.

1. On **Adjust and test**, open **More printer controls**.
2. Under **After printing**, choose **Don't pull the next label back**.
3. Press **Save printer settings**.

If the roll you've loaded has short labels, you can press **Don't pull labels back** under **Roll** instead.

The last label now stays partly inside the printer. Press **Feed one label** (or the feed button on the printer) to bring it out.

To check that it worked, choose **Alignment ruler** under **Print a sample** and print 10. The lines should be in the same place on all of them.

### When you print and nothing comes out

If the printer's print head is open, it's paused, it's jammed or it has run out of labels or ribbon, Hortiplanner says so beside the **Print** button. Put it right at the printer and the label comes out. You don't need to print it again.

## Change what's on your labels

1. Open **Settings** and press **Labels**.
2. Press the kind of label, such as **Plant label**.
3. Choose the size, or the roll it's printed on.
4. For a **Plant label** or **Bench card**, tick the lines you want in the list under the picture and use the arrows to move them up or down. For a **Tray label** or **Place label**, tick what you want under **Show**.
5. On a **Plant label** or **Bench card**, press **Exact print preview** to see how it will print.
6. Press the save button at the bottom.

You can't move things about on a plant passport. The law says how it has to look.

## See what a batch has cost

Only the owner can see costs.

1. Open one of the batch's trays.
2. Press **Costs**.

You'll see what went into the plants, what each one has cost, and what they've sold for so far. Your own time, heating and rent aren't counted.

To add something, such as feed or a special compost, press **Add another cost**.

The cost of the seed or plants comes from the supplier's invoice. If it's missing, press **Say where it came from** or **Add what it cost**.

### Fill in missing costs

1. Open **Figures**. On a computer, press **Money and figures** first.
2. Press **Go to Costs to fill in**.
3. For each batch, type what the plants or seed cost, with VAT, and press **Save the cost**. You can also press **It cost nothing** or **I don't know**.

If the button isn't there, nothing is missing.

The cost of a pot and its compost is set in the [Seed store guide](purchases-and-seed-stock.md#keep-track-of-pots).
