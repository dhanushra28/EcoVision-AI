export const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
]);

export const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
export const MAX_BATCH_FILES = 20;

export function formatFileSize(bytes) {
  if (!bytes || bytes <= 0) return "0 KB";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function validateAndInspectImage(file) {
  return new Promise((resolve) => {
    if (!file) {
      resolve({ valid: false, error: "No file selected." });
      return;
    }

    const mime = (file.type || "").toLowerCase();
    const ext = file.name?.split(".").pop()?.toLowerCase() || "";
    const validExt = new Set(["jpg", "jpeg", "png", "webp"]);

    if (!ALLOWED_MIME_TYPES.has(mime) && !validExt.has(ext)) {
      resolve({
        valid: false,
        error: `Unsupported file type (${file.type || ext || "unknown"}). Allowed formats: JPG, JPEG, PNG, WEBP.`,
      });
      return;
    }

    if (file.size === 0) {
      resolve({ valid: false, error: "Selected image file is empty (0 bytes)." });
      return;
    }

    if (file.size > MAX_IMAGE_BYTES) {
      resolve({
        valid: false,
        error: `File size (${formatFileSize(file.size)}) exceeds the 10 MB maximum limit.`,
      });
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    const img = new Image();

    img.onload = () => {
      const width = img.naturalWidth;
      const height = img.naturalHeight;
      if (!width || !height) {
        URL.revokeObjectURL(objectUrl);
        resolve({
          valid: false,
          error: "Image dimensions could not be read. File may be corrupted.",
        });
        return;
      }

      // Generate a lightweight JPEG thumbnail (~4-8 KB) for local history persistence.
      let thumbnailDataUrl = "";
      try {
        const maxDim = 180;
        const scale = Math.min(1, maxDim / Math.max(width, height));
        const targetW = Math.max(1, Math.round(width * scale));
        const targetH = Math.max(1, Math.round(height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.drawImage(img, 0, 0, targetW, targetH);
          thumbnailDataUrl = canvas.toDataURL("image/jpeg", 0.72);
        }
      } catch {
        thumbnailDataUrl = "";
      }

      URL.revokeObjectURL(objectUrl);
      resolve({
        valid: true,
        width,
        height,
        thumbnailDataUrl,
      });
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve({
        valid: false,
        error: "Unable to decode image file. Please choose a valid JPG, PNG, or WEBP image.",
      });
    };

    img.src = objectUrl;
  });
}
