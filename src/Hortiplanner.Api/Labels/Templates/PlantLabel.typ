// Goes in or on the pot, for customers: respects custom field order while keeping text crisp and never clipping.
#import "Shared.typ": *

#let start = calc.min(printable-height, printable-width * 0.5) * choose(0.15, 0.19, 0.24)
#let default-order = ("plant", "botanical", "care", "price", "nursery")
#let raw-order = style.at("fieldOrder", default: none)
#let order = if raw-order != none and raw-order.len() > 0 { raw-order } else { default-order }
#let is-default-footer = order.len() >= 2 and (
  (order.at(-2) == "price" and order.at(-1) == "nursery")
    or (order.at(-2) == "nursery" and order.at(-1) == "price")
)

// Each level leaves out a little more: care, then the nursery's name, then the logo. The last
// lets a very long word break.
#let levels = 5
#let logo-wide(space, level) = if style.showLogo and level < 3 { space * 0.3 } else { 0pt }

#sheet-items(margin: if calc.min(printable-width, printable-height) < 40mm { 2mm } else { 3mm }, entry => {
  let item = entry.item
  let has-botanical = style.showBotanical and item.botanical != ""
  let has-care = style.showCare and item.care != ""
  let has-price = style.showPrice and item.price != ""

  let draw(size, level) = layout(space => {
    set text(size: size, hyphenate: level == 4)
    let small = calc.max(size * 0.6, smallest)
    let has-name = style.showNurseryName and level < 2
    let has-logo = style.showLogo and level < 3

    let render-field(key) = {
      if key == "plant" {
        block(text(weight: "bold", item.plant))
      } else if key == "botanical" and has-botanical {
        block(text(size: calc.max(size * 0.8, smallest), style: "italic", item.botanical))
      } else if key == "care" and has-care and level < 1 {
        block(above: 0.7em, text(size: small, item.care))
      } else if key == "price" and has-price {
        block(text(size: calc.max(size * 1.2, 9pt), weight: "bold", item.price))
      } else if key == "nursery" and has-name {
        block(text(size: small, data.nursery))
      }
    }

    let body-keys = if is-default-footer {
      order.filter(key => key != "price" and key != "nursery")
    } else {
      order
    }
    let words = for key in body-keys { render-field(key) }

    // A price must be clear and of a reasonable size, so it never shrinks as far as the rest.
    let foot = if is-default-footer and (has-price or has-name) {
      grid(
        columns: (1fr, auto),
        column-gutter: 2mm,
        align: (left + bottom, right + bottom),
        if has-name { text(size: small, data.nursery) },
        if has-price { text(size: calc.max(size * 1.2, 9pt), weight: "bold", item.price) },
      )
    }

    if has-logo {
      grid(
        columns: (1fr, auto),
        column-gutter: 2mm,
        words, logo(logo-wide(space.width, level), calc.min(printable-height * 0.3, 14mm)),
      )
    } else {
      words
    }

    if foot != none {
      v(1fr)
      v(0.8mm)
      foot
    }
  })

  fit(
    sizes(start, 7pt),
    levels,
    draw,
    fits: (size, level, space) => level == 4 or {
      let room = space.width - logo-wide(space.width, level) - if style.showLogo and level < 3 { 2mm } else { 0mm }
      (words-fit(item.plant, room, word => text(size: size, weight: "bold", word))
        and (not has-botanical or words-fit(item.botanical, room, word => text(size: calc.max(size * 0.8, smallest), style: "italic", word))))
    },
  )
})
