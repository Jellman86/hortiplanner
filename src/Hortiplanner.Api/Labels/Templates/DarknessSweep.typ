// Stepped darkness test label for tuning resin ribbon crispness, rub resistance and QR readability.
#let info = json("data.json")
#let width = float(sys.inputs.width) * 1mm
#let height = float(sys.inputs.height) * 1mm
#let dpi = float(sys.inputs.at("dpi", default: "300"))
#let dot = 25.4mm / dpi
#let thin = calc.max(1, calc.round(0.25mm / dot)) * dot

#let safe-left = float(info.at("safeLeft", default: 0)) * 1mm
#let safe-right = float(info.at("safeRight", default: 0)) * 1mm
#let safe-top = float(info.at("safeTop", default: 0)) * 1mm
#let safe-bottom = float(info.at("safeBottom", default: 0)) * 1mm
#let pad = 1.6mm

#set page(
  width: width,
  height: height,
  margin: (
    left: safe-left + pad,
    right: safe-right + pad,
    top: safe-top + pad,
    bottom: safe-bottom + pad,
  ),
)
#set text(font: "DejaVu Sans", lang: "en", region: "GB", fill: black)

#let pw = calc.max(12mm, width - safe-left - safe-right - pad * 2)
#let ph = calc.max(12mm, height - safe-top - safe-bottom - pad * 2)
#let qr-side = calc.min(ph, pw * 0.34, 18mm)
#let heading-pt = calc.clamp(ph.mm() * 0.34, 7, 13) * 1pt
#let body-pt = calc.clamp(ph.mm() * 0.24, 5.5, 9) * 1pt
#let bar-h = calc.clamp(ph.mm() * 0.14, 2.2, 4.5) * 1mm

#grid(
  columns: (1fr, auto),
  column-gutter: 2mm,
  align: horizon,
  [
    #block(below: 0.2em, text(size: heading-pt, weight: "bold", info.heading))
    #block(below: 0.25em, text(size: body-pt, info.sample))
    #rect(width: 100%, height: bar-h, fill: black)
    #v(0.8mm)
    #line(length: 100%, stroke: thin + black)
  ],
  image("qr.svg", width: qr-side, height: qr-side),
)
