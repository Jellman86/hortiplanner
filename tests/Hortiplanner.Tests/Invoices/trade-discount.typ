// A made-up invoice with VAT codes T1 and T0, long descriptions that wrap, a carriage line in the table, and a trade
// discount on the whole invoice rather than on each line.
#set page(paper: "a4", margin: 40pt)
#set text(size: 9pt)

#grid(columns: (1fr, auto),
  [Bramble End Nursery \ 2 Orchard Row \ Hilltop],
  align(right)[
    #text(size: 13pt, weight: "bold")[Thistledown Nurseries Ltd] \
    Old Station Yard, Copse End \
    VAT Reg: GB 900 0000 03
  ],
)
#v(10pt)
#grid(columns: (auto, auto), column-gutter: 8pt, row-gutter: 4pt,
  [Invoice number:], [INV-30418],
  [Tax point:], [05/10/2026],
  [Account:], [BRAM01],
)
#v(10pt)
#table(
  columns: (45pt, 180pt, 35pt, 55pt, 55pt, auto),
  align: (col, row) => if col <= 1 { left } else { right },
  stroke: (x, y) => if y == 0 { (bottom: 0.6pt) } else { none },
  inset: (x: 4pt, y: 6pt),
  [Code], [Description], [Qty], [Unit Price], [Amount], [VAT Code],
  [30211], [Lavandula angustifolia 'Hidcote' 9cm pot, grown peat free on our own nursery and hardened off outside], [24], [2.10], [50.40], [T1],
  [30420], [Tomato 'Sungold' plug plants], [50], [0.45], [22.50], [T0],
  [40050], [Peat-free compost 50 litre], [10], [6.50], [65.00], [T1],
  [], [Carriage], [1], [12.00], [12.00], [T1],
)
#v(6pt)
#align(right)[
  #grid(columns: (auto, 60pt), row-gutter: 5pt, column-gutter: 20pt, align: (right, right),
    [Sub-total], [£149.90],
    [Trade discount 10%], [-£13.79],
    [Net], [£136.11],
    [VAT], [£23.17],
    [Total], [£159.28],
  )
]
