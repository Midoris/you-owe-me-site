// Run from the repository root: swift scripts/generate-co-parent-app-qr.swift
// Page-local asset; existing QR campaigns and shared manifests remain unchanged.
import Foundation
import CoreGraphics
import CoreImage
import CoreImage.CIFilterBuiltins
import CryptoKit
import ImageIO
import UniformTypeIdentifiers

let target = "https://apps.apple.com/us/app/loan-tracker-you-owe-me/id1147058670?ppid=bc366b6c-90ff-4cde-9ae7-d420c6512e7a&pt=117888502&ct=website_cta&mt=8"
let output = URL(fileURLWithPath: FileManager.default.currentDirectoryPath)
  .appendingPathComponent("images/tools/co-parent-expense-reimbursement-tracker/app-store-qr.png")
let filter = CIFilter.qrCodeGenerator()
filter.message = Data(target.utf8)
filter.correctionLevel = "M"
guard let source = filter.outputImage else { fatalError("Could not create QR image") }
let scale: CGFloat = 8
let quietZone: CGFloat = 4 * scale
let scaled = source.transformed(by: CGAffineTransform(scaleX: scale, y: scale))
let canvas = CGRect(x: 0, y: 0, width: scaled.extent.width + quietZone * 2, height: scaled.extent.height + quietZone * 2)
let image = scaled.transformed(by: CGAffineTransform(translationX: quietZone, y: quietZone))
  .composited(over: CIImage(color: CIColor.white).cropped(to: canvas))
let context = CIContext(options: [.useSoftwareRenderer: false])
guard let rendered = context.createCGImage(image, from: canvas) else { fatalError("Could not render QR image") }
try FileManager.default.createDirectory(at: output.deletingLastPathComponent(), withIntermediateDirectories: true)
guard let destination = CGImageDestinationCreateWithURL(output as CFURL, UTType.png.identifier as CFString, 1, nil) else { fatalError("Could not open PNG destination") }
CGImageDestinationAddImage(destination, rendered, nil)
guard CGImageDestinationFinalize(destination) else { fatalError("Could not save QR PNG") }
let data = try Data(contentsOf: output)
let hash = SHA256.hash(data: data).map { String(format: "%02x", $0) }.joined()
print("Generated \(output.path) (\(rendered.width)×\(rendered.height)); SHA-256 \(hash)")
print("Encoded target: \(target)")
