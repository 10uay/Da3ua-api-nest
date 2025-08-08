import QRCode from "qrcode";
// import PDFDocument from "pdfkit";
import type { QRCodeRenderersOptions } from "qrcode";
import { CertificateQR } from "../entities/certificate-qr.embeddable";
// type PDFDocumentType = typeof PDFDocument.prototype;

export const qrPdf = async (
  doc: PDFKit.PDFDocument,
  certificatePath: string,
  QR: CertificateQR
): Promise<boolean> => {
  try {
    // Validate inputs
    if (!certificatePath || !QR?.position || !QR.width) {
      throw new Error("Missing required QR code parameters");
    }

    // Generate QR code with type-safe options
    const qrOptions = {
      color: {
        dark: QR.color,
        light: "#ffffff",
      },
      width: QR.width,
      margin: 2,
      errorCorrectionLevel: "H",
      type: "png",
    } as QRCodeRenderersOptions;

    const QRBuffer = await QRCode.toBuffer(certificatePath, qrOptions);

    // Add to PDF with position validation
    if (QR.position.length !== 2) {
      throw new Error("Invalid QR code position coordinates");
    }

    doc.image(QRBuffer, QR.position[0], QR.position[1], {
      width: QR.width,
      height: QR.width,
      align: "center",
      valign: "center",
    });

    return true;
  } catch (error: unknown) {
    console.error("QR generation failed:", error instanceof Error ? error.message : "Unknown error");
    throw new Error("Failed to generate QR code", { cause: error });
  }
};