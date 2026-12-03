// A made-up sundries supplier's sales order. The supplier's name is only in text top right (its logo would be a
// picture) and in a footer on page 2; the customer is on the left twice. The reference is under its label, the
// descriptions wrap above and below each row's figures, and the VAT is rounded line by line. No real names or figures.
#set page(paper: "a4", margin: (x: 35pt, y: 40pt))
#set text(size: 8pt)

#align(right, text(size: 18pt)[Sales Order])
#v(6pt)
#grid(columns: (110pt, 120pt, 1fr, 120pt), row-gutter: 8pt,
  [Bramble End Nursery], [Deliver To:], [SALES ORDER \#:], [Oakridge Growing Supplies],
  [2 Orchard Row], [Bramble End Nursery], [OGS\#2045], [Unit 9 Kiln Lane],
  [Hilltop, Midshire], [2 Orchard Row], [Order Date: 12/10/2026], [Brookfield],
  [MD1 1ZZ], [Hilltop, Midshire], [], [BF2 3ZZ],
  [United Kingdom], [MD1 1ZZ], [], [Reference:],
)
#v(14pt)
Customer Code: BE0001
#v(10pt)
#table(
  columns: (55pt, 110pt, 50pt, 35pt, 35pt, 40pt, 45pt, 45pt, auto),
  align: (col, row) => if col >= 4 { right + horizon } else { left + horizon },
  stroke: (x, y) => (bottom: 0.4pt),
  inset: (x: 3pt, y: 4pt),
  [Code], [Description], [Comments], [Units], [Pack], [Qty], [Price], [Total], [Tax %],
  [OG0101], [ROOTWELL Capillary matting 1m x 10m roll black heavy duty], [700112233 \ 40118], [], [0.00], [1.00], [12.49], [12.49], [20%],
  [OG0202], [Seed tray insert 24 cell (100 per box)], [700112233 \ 40229], [], [0.00], [20.00], [0.62], [12.40], [20%],
  [OG0303], [Horticultural grit 25kg bag washed \*\* ], [700112234 \ 40330], [], [0.00], [1.00], [7.49], [7.49], [20%],
)
#v(14pt)
#align(right)[
  #grid(columns: (auto, 60pt), row-gutter: 8pt, column-gutter: 30pt, align: (right, right),
    [SUBTOTAL], [32.38],
    [CHARGE SUBTOTAL], [9.99],
    [TAX], [8.48],
    [INVOICE TOTAL INC. TAX], [50.85],
  )
]
#v(30pt)
Comments:

Payment Terms: #h(20pt) Pro-Forma

Due Date: #h(20pt) 13/10/2026
#pagebreak()
#align(center)[Oakridge Growing Supplies is a trading name of Oakridge Holdings Ltd. Company Number: 00000000.]
