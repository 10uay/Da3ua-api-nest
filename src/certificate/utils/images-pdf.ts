import fs from "fs";
import { CertificateImage } from "../entities/certificate-image.embeddable.js";

export const imagesPdf = (
  doc: PDFKit.PDFDocument,
  images: CertificateImage[]
): boolean => {
  // Track overall success
  let allSuccess = true;

  images.forEach((image, index) => {
    try {
      // Validate input parameters for each image
      if (!image.url) {
        throw new Error(`Image URL is required for image at index ${index}`);
      }

      if (image.opacity < 0 || image.opacity > 1) {
        throw new Error(`Opacity must be between 0 and 1 for image at index ${index}`);
      }

      // Check file existence
      if (!fs.existsSync(image.url)) {
        throw new Error(`Image file not found: ${image.url} (index ${index})`);
      }

      const imageBuffer = fs.readFileSync(image.url);

      // PDF manipulation
      doc
        .save()
        .opacity(image.opacity)
        .roundedRect(
          image.position[0],
          image.position[1],
          image.size[0],
          image.size[1],
          image.rounded
        )
        .clip()
        .image(imageBuffer, image.position[0], image.position[1], {
          width: image.size[0],
          height: image.size[1],
        })
        .restore();

      console.log(`Successfully processed image ${index + 1}/${images.length}: ${image.url}`);

    } catch (error: unknown) {
      allSuccess = false;
      console.error(
        `Error processing image ${index + 1}/${images.length} (${image.url}):`,
        error instanceof Error ? error.message : "Unknown error"
      );
    }
  });

  return allSuccess;
};