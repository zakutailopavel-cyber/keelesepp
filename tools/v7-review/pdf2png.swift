// Renders every page of a PDF to PNG (macOS PDFKit, no extra installs) and measures how full each page is.
// usage: swift pdf2png.swift <file.pdf> <outPrefix> [dpi]
// prints one JSON line per page: {"page":1,"png":"…-p1.png","inkTop":0.04,"inkBottom":0.93,"inkRows":0.71}
//   inkTop / inkBottom — first and last row with print (0…1 of the page height), inkRows — share of rows with print
import Foundation
import PDFKit
import AppKit

let args = CommandLine.arguments
guard args.count >= 3, let doc = PDFDocument(url: URL(fileURLWithPath: args[1])) else {
  FileHandle.standardError.write("usage: swift pdf2png.swift <file.pdf> <outPrefix> [dpi]\n".data(using: .utf8)!)
  exit(2)
}
let dpi = args.count > 3 ? Double(args[3]) ?? 110 : 110
let scale = dpi / 72.0
for i in 0..<doc.pageCount {
  guard let page = doc.page(at: i) else { continue }
  let box = page.bounds(for: .mediaBox)
  let w = Int(box.width * scale), h = Int(box.height * scale)
  guard let rep = NSBitmapImageRep(bitmapDataPlanes: nil, pixelsWide: w, pixelsHigh: h, bitsPerSample: 8, samplesPerPixel: 4,
                                   hasAlpha: true, isPlanar: false, colorSpaceName: .deviceRGB, bytesPerRow: 0, bitsPerPixel: 0),
        let ctx = NSGraphicsContext(bitmapImageRep: rep) else { continue }
  NSGraphicsContext.saveGraphicsState()
  NSGraphicsContext.current = ctx
  ctx.cgContext.setFillColor(NSColor.white.cgColor)
  ctx.cgContext.fill(CGRect(x: 0, y: 0, width: w, height: h))
  ctx.cgContext.scaleBy(x: scale, y: scale)
  page.draw(with: .mediaBox, to: ctx.cgContext)
  NSGraphicsContext.restoreGraphicsState()
  // ink: a row has print when a pixel is clearly darker than paper
  var first = -1, last = -1, rows = 0
  if let data = rep.bitmapData {
    let bpr = rep.bytesPerRow
    for y in 0..<h {
      var ink = false
      var x = 0
      while x < w {
        let p = data + y * bpr + x * 4
        if Int(p[0]) + Int(p[1]) + Int(p[2]) < 600 { ink = true; break }
        x += 2
      }
      if ink { rows += 1; if first < 0 { first = y }; last = y }
    }
  }
  let png = "\(args[2])-p\(i + 1).png"
  if let bytes = rep.representation(using: .png, properties: [:]) { try? bytes.write(to: URL(fileURLWithPath: png)) }
  let top = first < 0 ? 1.0 : Double(first) / Double(h)
  let bottom = last < 0 ? 0.0 : Double(last) / Double(h)
  print("{\"page\":\(i + 1),\"png\":\"\(png)\",\"inkTop\":\(String(format: "%.3f", top)),\"inkBottom\":\(String(format: "%.3f", bottom)),\"inkRows\":\(String(format: "%.3f", Double(rows) / Double(h)))}")
}
