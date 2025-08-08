import fs from "fs";
import { CertificateBackground } from "../entities/certificate-background.embeddable";

export const backgroundPdf = (
  doc: PDFKit.PDFDocument,
  background: CertificateBackground
): boolean => {
  try {
    // Validate file existence first
    if (!fs.existsSync(background.url)) {
      throw new Error(`Background file not found: ${background.url}`);
    }

    // Validate image dimensions
    if (background.size.length !== 2 || background.size.some(isNaN)) {
      throw new Error("Invalid background size dimensions");
    }

    const imgBuffer = fs.readFileSync(background.url);

    // Add image with proper positioning
    doc.image(imgBuffer, {
      width: background.size[0],
      height: background.size[1],
      fit: background.size,
      align: 'center',
      valign: 'center'
    });

    return true;
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown background error";
    console.error(`PDF Background Error: ${message}`);
    return false;
  }
};