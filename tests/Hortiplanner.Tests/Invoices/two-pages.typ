// A made-up two-page invoice whose headings repeat on page 2. One line's quantity and price don't come to its net,
// and the printed totals don't add up to the lines.
#set page(paper: "a4", margin: 40pt)
#set text(size: 9pt)

#grid(columns: (1fr, auto),
  [#text(size: 13pt, weight: "bold")[Meadowsweet Perennials] \ Lower Barn, Fieldgate],
  align(right)[Invoice \# MP-5521 \ Date: 08/10/2026],
)
#v(10pt)
#table(
  columns: (1fr, 40pt, 55pt, 55pt, 35pt),
  align: (col, row) => if col == 0 { left } else { right },
  stroke: (x, y) => if y == 0 { (bottom: 0.6pt) } else { none },
  inset: (x: 4pt, y: 5pt),
  table.header([Description], [Qty], [Each], [Line Total], [VAT]),
  ..range(1, 46).map(n => (
    [Geranium 'Rozanne' 1L pot, tray #n],
    [#if n == 7 [3] else [2]],
    [4.00],
    [8.00],
    [S],
  )).flatten(),
)
#v(6pt)
#align(right)[
  #grid(columns: (auto, 60pt), row-gutter: 5pt, column-gutter: 20pt, align: (right, right),
    [Net total], [£361.00],
    [VAT at 20%], [£72.40],
    [Amount due], [£433.40],
  )
]
