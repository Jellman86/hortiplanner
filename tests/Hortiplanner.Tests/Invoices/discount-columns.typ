// A made-up nursery invoice with a price, a discount percentage and a net column on each line, VAT codes S and Z,
// product codes before the descriptions, and a due date printed before the invoice date. The totals add up.
#set page(paper: "a4", margin: 40pt)
#set text(size: 9pt)

#grid(columns: (1fr, auto),
  [#text(size: 14pt, weight: "bold")[Fernhollow Wholesale Plants Ltd] \ 12 Nursery Way \ Greendale \ GD4 5ZZ],
  align(right)[
    #text(size: 16pt, weight: "bold")[INVOICE] \
    Invoice No: FH-208811 \
    Payment due: 31/10/2026 \
    Invoice date: 01/10/2026 \
    Order date: 24/09/2026
  ],
)
#v(10pt)
Invoice to: \
Bramble End Nursery \
2 Orchard Row, Hilltop
#v(10pt)
#table(
  columns: (40pt, 50pt, 1fr, 50pt, 40pt, 55pt, 35pt),
  align: (col, row) => if col == 1 or col == 2 { left } else { right },
  stroke: (x, y) => if y == 0 { (bottom: 0.6pt) } else { (bottom: 0.3pt + luma(200)) },
  inset: (x: 4pt, y: 5pt),
  [*Qty*], [*Code*], [*Description*], [*Price*], [*Disc %*], [*Net*], [*VAT*],
  [12], [10234], [Lavandula 'Hidcote' 9cm], [£3.20], [10%], [£34.56], [S],
  [6], [20817], [Rosmarinus 'Miss Jessopp' 2L], [£4.50], [], [£27.00], [Z],
  [3], [30561], [Acer palmatum 'Bloodgood' 10L], [£9.99], [15%], [£25.47], [S],
)
#v(6pt)
#align(right)[
  #grid(columns: (auto, 60pt), row-gutter: 5pt, column-gutter: 20pt, align: (right, right),
    [Sub-total], [£87.03],
    [VAT], [£12.01],
    [*Total due*], [*£99.04*],
  )
]
