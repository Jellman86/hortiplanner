// A made-up invoice with a misprinted, impossibly large price, which must never stop the reading from finishing.
#set page(paper: "a5", margin: 30pt)
#set text(size: 9pt)

*Pebblebrook Pots* \
Invoice No: PB-1001 \
Invoice date: 03/10/2026
#v(10pt)
#table(
  columns: (1fr, 40pt, auto, 50pt),
  stroke: none,
  [Description], [Qty], [Price], [Total],
  [Lavender 9cm], [999999], [100000000000000000000000.00], [],
  [Thyme], [2], [3.00], [6.00],
)
#align(right)[Total #h(20pt) 6.00]
