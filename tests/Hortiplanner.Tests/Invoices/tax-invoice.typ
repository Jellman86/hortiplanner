// A made-up tax invoice for the same order as sundries-order.typ, in the supplier's other layout. The supplier is
// top left in bold, the VAT on each line is printed, an order number sits on a line of its own under each item, and
// delivery is in a second table of charges. The due date is printed before the invoice date. No real names or figures.
#set page(paper: "a4", margin: (x: 35pt, y: 40pt))
#set text(size: 8pt)

#grid(columns: (1fr, auto),
  [
    #text(size: 10pt, weight: "bold")[Oakridge Growing Supplies] \
    Oakridge Holdings Ltd \
    Unit 9 Kiln Lane \
    Brookfield \
    BF2 3ZZ \
    oakridge-growing.example \
    VAT Number: 900000002
  ],
  align(right)[#text(size: 16pt, weight: "bold")[TAX INVOICE] \ OGS\#2045],
)
#v(10pt)
#grid(columns: (60pt, 1fr, auto, 60pt), row-gutter: 8pt, align: (right, left, right, left),
  [Deliver To:], [Bramble End Nursery], [Due Date:], [20/10/2026],
  [Address Line 1:], [2 Orchard Row], [Invoice Date:], [13/10/2026],
  [City:], [Hilltop, Midshire], [Completed Date:], [13/10/2026],
  [Method:], [Parcel Delivery], [Customer Code:], [BE0001],
)
#v(14pt)
#table(
  columns: (55pt, 120pt, 30pt, 35pt, 40pt, 45pt, 45pt, 45pt, auto),
  stroke: none,
  inset: (x: 3pt, y: 4pt),
  [Code], [Description], [Units], [Pack], [Qty], [Price], [Total], [Tax Total], [Tax %],
  [OG0101], [ROOTWELL Capillary matti], [], [1.00], [1.00], [12.49], [12.49], [2.50], [20%],
  table.cell(colspan: 9)[70011223340118],
  [OG0202], [Seed tray insert 24 cell], [], [1.00], [20.00], [0.62], [12.40], [2.48], [20%],
  table.cell(colspan: 9)[70011223340229],
  [OG0303], [Horticultural grit 25kg 1], [], [1.00], [1.00], [7.49], [7.49], [1.50], [20%],
  table.cell(colspan: 9)[70011223440330],
)
#v(14pt)
#table(
  columns: (150pt, 70pt, auto),
  stroke: none,
  inset: (x: 3pt, y: 4pt),
  [Charge], [Price], [Tax Rate],
  [Shipping Cost (Parcel Delivery)], [9.99], [20%],
)
#v(14pt)
#align(right)[
  #grid(columns: (auto, 60pt), row-gutter: 8pt, column-gutter: 30pt, align: (right, right),
    [Sub Total], [32.38],
    [Charge Sub Total], [9.99],
    [Tax Total], [8.48],
    [Total], [50.85],
  )
]
#v(30pt)
Comments:

Payment Terms: #h(20pt) Pro-Forma
