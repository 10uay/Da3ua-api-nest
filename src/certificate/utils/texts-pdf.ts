import fs from "fs";
import path from "path";
// import { fileURLToPath } from "url";
import { CertificateText } from "../entities/certificate-text.embeddable";

// const __dirname = path.dirname(__filename);
// const __dirname = path.dirname(fileURLToPath(import.meta.url)); // ESM

export const textsPdf = (
  doc: PDFKit.PDFDocument,
  texts: CertificateText[],
  language: 'EN' | 'AR'
): boolean => {
  let allSuccess = true;

  for (const text of texts) {
    try {
      // Skip empty text content
      if (!text?.content?.trim()) {
        allSuccess = false;
        continue;
      }

      const fontVariant = `${text.family}-${text.weight}`;

      // Secure path construction
      const fontComponents = [
        __dirname,
        "..",
        "fonts",
        language,
        text.family,
        `${fontVariant}.ttf`
      ];

      // Validate path components
      if (fontComponents.some(component => !/^[\w-.]+$/.test(component))) {
        throw new Error("Invalid font path components");
      }

      const fontPath = path.join(...fontComponents);

      // Check font file existence
      if (!fs.existsSync(fontPath)) {
        throw new Error(`Font not found: ${path.basename(fontPath)}`);
      }

      // PDF operations
      doc.registerFont(fontVariant, fontPath);
      doc
        .save()
        .opacity(text.opacity)
        .font(fontVariant)
        .fontSize(text.fontSize)
        .fillColor(text.color)
        .text(text.content, ...text.position, {
          width: text.size[0],
          height: text.size[1],
          align: text.align,
          features: language === "AR" ? ["rtla", "liga"] : [],
        })
        .restore();

    } catch (error: unknown) {
      allSuccess = false;
      console.error(
        `Error processing text "${text.content}":`,
        error instanceof Error ? error.message : "Unknown error"
      );
    }
  }

  return allSuccess;
};