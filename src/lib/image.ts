const MAX_SOURCE_IMAGE_BYTES = 15 * 1024 * 1024;
const TARGET_SIZE = 512;

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Could not read the selected image"));
    img.src = src;
  });
}

/**
 * Reads an image chosen from the user's device, center-crops it to a square,
 * and downscales it into a compact JPEG data URL that can be stored with the
 * employee profile (no external file storage required).
 */
export async function fileToProfilePhotoDataUrl(file: File): Promise<string> {
  if (!file.type.startsWith("image/")) {
    throw new Error("Please choose an image file (JPG, PNG, WebP or GIF)");
  }
  if (file.size > MAX_SOURCE_IMAGE_BYTES) {
    throw new Error("Image is too large. Please choose an image under 15 MB.");
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await loadImageElement(objectUrl);
    if (!img.naturalWidth || !img.naturalHeight) {
      throw new Error("Could not read the selected image");
    }

    const canvas = document.createElement("canvas");
    canvas.width = TARGET_SIZE;
    canvas.height = TARGET_SIZE;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Image processing is not supported in this browser");
    }

    const scale = Math.max(
      TARGET_SIZE / img.naturalWidth,
      TARGET_SIZE / img.naturalHeight
    );
    const drawWidth = img.naturalWidth * scale;
    const drawHeight = img.naturalHeight * scale;

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, TARGET_SIZE, TARGET_SIZE);
    ctx.drawImage(
      img,
      (TARGET_SIZE - drawWidth) / 2,
      (TARGET_SIZE - drawHeight) / 2,
      drawWidth,
      drawHeight
    );

    const dataUrl = canvas.toDataURL("image/jpeg", 0.86);
    if (!dataUrl.startsWith("data:image/jpeg;base64,")) {
      throw new Error("Could not encode the selected image");
    }
    return dataUrl;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
