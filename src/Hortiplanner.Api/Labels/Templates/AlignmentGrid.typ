// Calibration and alignment ruler label to check centering, edges, darkness, DPI and stick-in tip safe zones.
#let info = json("data.json")
#let width = float(sys.inputs.width) * 1mm
#let height = float(sys.inputs.height) * 1mm
#let dpi = float(sys.inputs.at("dpi", default: "300"))
#let dot = 25.4mm / dpi
#let thin = calc.max(1, calc.round(0.25mm / dot)) * dot
#let bold = calc.max(2, calc.round(0.5mm / dot)) * dot

#let safe-left = float(info.at("safeLeft", default: 0)) * 1mm
#let safe-right = float(info.at("safeRight", default: 0)) * 1mm
#let safe-top = float(info.at("safeTop", default: 0)) * 1mm
#let safe-bottom = float(info.at("safeBottom", default: 0)) * 1mm
#let inset = 0.6mm

#set page(width: width, height: height, margin: 0mm)
#set text(font: "DejaVu Sans Mono", lang: "en", region: "GB", fill: black)

// Outer 2-dot border right near the label edge so any clipping is immediately obvious.
#place(
  top + left,
  dx: inset,
  dy: inset,
  rect(width: width - inset * 2, height: height - inset * 2, stroke: bold + black),
)

// 5 mm and 10 mm edge ticks along the top and left edges.
#let w-mm = int(calc.floor(width.mm()))
#let h-mm = int(calc.floor(height.mm()))
#for x in range(5, w-mm, step: 5) {
  let tick = if calc.rem(x, 10) == 0 { 2.4mm } else { 1.3mm }
  place(top + left, dx: x * 1mm, dy: inset, line(start: (0mm, 0mm), end: (0mm, tick), stroke: thin + black))
}
#for y in range(5, h-mm, step: 5) {
  let tick = if calc.rem(y, 10) == 0 { 2.4mm } else { 1.3mm }
  place(top + left, dx: inset, dy: y * 1mm, line(start: (0mm, 0mm), end: (tick, 0mm), stroke: thin + black))
}

// Highlight any unprintable dead-zone margins (such as a stick-in soil tip).
#if safe-right > 0mm {
  place(
    top + right,
    dx: -inset,
    dy: inset,
    rect(
      width: calc.max(1mm, safe-right - inset),
      height: height - inset * 2,
      stroke: (paint: black, thickness: thin, dash: "dashed"),
      if safe-right >= 9mm { align(center + horizon, text(size: 5.5pt, weight: "bold", "TIP\nSAFE")) },
    ),
  )
}
#if safe-left > 0mm {
  place(
    top + left,
    dx: inset,
    dy: inset,
    rect(
      width: calc.max(1mm, safe-left - inset),
      height: height - inset * 2,
      stroke: (paint: black, thickness: thin, dash: "dashed"),
      if safe-left >= 9mm { align(center + horizon, text(size: 5.5pt, weight: "bold", "TIP\nSAFE")) },
    ),
  )
}
#if safe-top > 0mm {
  place(
    top + left,
    dx: inset,
    dy: inset,
    rect(
      width: width - inset * 2,
      height: calc.max(1mm, safe-top - inset),
      stroke: (paint: black, thickness: thin, dash: "dashed"),
      if safe-top >= 8mm { align(center + horizon, text(size: 5.5pt, weight: "bold", "SAFE")) },
    ),
  )
}
#if safe-bottom > 0mm {
  place(
    bottom + left,
    dx: inset,
    dy: -inset,
    rect(
      width: width - inset * 2,
      height: calc.max(1mm, safe-bottom - inset),
      stroke: (paint: black, thickness: thin, dash: "dashed"),
      if safe-bottom >= 8mm { align(center + horizon, text(size: 5.5pt, weight: "bold", "SAFE")) },
    ),
  )
}

// Printable-area crosshair and summary readout.
#let pw = calc.max(10mm, width - safe-left - safe-right)
#let ph = calc.max(10mm, height - safe-top - safe-bottom)
#let cx = safe-left + pw / 2
#let cy = safe-top + ph / 2
#let arm = calc.min(pw, ph) * 0.18

#place(top + left, dx: cx - arm, dy: cy, line(length: arm * 2, stroke: thin + black))
#place(top + left, dx: cx, dy: cy - arm, line(start: (0mm, 0mm), end: (0mm, arm * 2), stroke: thin + black))

#let font-size = calc.clamp(calc.min(pw, ph).mm() * 0.2, 5.5, 9) * 1pt
#place(
  top + left,
  dx: safe-left + 3mm,
  dy: safe-top + 3mm,
  block(
    width: calc.max(6mm, pw - 6mm),
    height: calc.max(6mm, ph - 6mm),
    clip: true,
    align(center + horizon, {
      block(below: 0.3em, text(size: font-size, weight: "bold", info.heading))
      block(below: 0.25em, text(size: calc.max(5pt, font-size * 0.82), info.dimensions))
      block(text(size: calc.max(5pt, font-size * 0.78), info.settings))
    }),
  ),
)
