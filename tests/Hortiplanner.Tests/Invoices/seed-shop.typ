// A made-up online seed shop's order confirmation. The costs are already after the discount beside them; seeds are
// zero rated and only the carriage has VAT. Page 2 is blank but hides a copy of page 1 above the page, as some shops'
// PDFs do. No real supplier, customer or figures.
#set page(paper: "a4", margin: (x: 15pt, y: 40pt))
#set text(size: 9pt)

#let invoice = [
  #align(right)[
    Larkspur Seed Company Ltd \
    Unit 4 Mill Yard \
    Ashby Road \
    Lowfield \
    LF1 2ZZ \
    United Kingdom
  ]
  #grid(columns: (1fr, auto), column-gutter: 10pt,
    [Order Confirmation ( Invoice address)], align(right)[VAT Reg No:900000001 \ Company Reg No:1234567],
  )
  #v(6pt)
  #grid(columns: (1fr, auto),
    [Bramble End Nursery \ 2 Orchard Row \ Hilltop \ Midshire \ MD1 1ZZ \ United Kingdom],
    align(right)[Order Date:14-10-2026 \ Order No:40071234 \ CustomerRef:],
  )
  #v(12pt)
  Hello, Bramble End Nursery

  Thank you for your order 40071234 on 14-10-2026 which the team are now processing. Your order will be dispatched as
  soon as possible (1-3 working days) and we will email you confirmation of dispatch as soon as your order leaves us.
  You can also find us and order directly at our website.

  Please do not reply to this email address as it does not receive messages. If you need to contact us please use the
  contact form on our website.
  #v(6pt)
  #table(
    columns: (55pt, 300pt, 45pt, auto),
    stroke: none,
    inset: (x: 2pt, y: 3pt),
    [Quantity], [Item], [Cost], [Discount],
    [1], [Sweet Pepper Golden Bell - 25], [£1.35], [£0.15],
    [2], [Tomato Gardener's Delight - 100 Seeds], [£3.60], [£0.40],
    [1], [Basil Genovese - Organic - 500], [£2.25], [£0.25],
    [1], [Chilli Padron - 30 Seeds], [£1.80], [£0.20],
  )
  #v(18pt)
  #align(right)[
    #grid(columns: (auto, 50pt), row-gutter: 5pt, column-gutter: 20pt,
      [Total Net], [£10.00],
      [Total Discount Net], [£1.00],
      [Carriage Net], [£3.95],
      [Total VAT], [£0.79],
      [Total], [£13.74],
    )
  ]
]

#invoice
#pagebreak()
#place(top + left, dy: -900pt, invoice)
