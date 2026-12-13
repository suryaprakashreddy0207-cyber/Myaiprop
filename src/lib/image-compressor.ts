/**
 * Client-side high-performance image compression and downscaling.
 * Prevents mobile webview OOM crashes, payload size rejections, and localStorage QuotaExceededError.
 */
export async function compressImageToDataUrl(
  file: File | Blob,
  maxDimension = 1024,
  quality = 0.8,
): Promise<{ dataUrl: string; mime: string; name: string; size: number }> {
  const fileName = file instanceof File ? file.name : "image.jpg";
  const inferredMime =
    file.type ||
    (/\.(png)$/i.test(fileName)
      ? "image/png"
      : /\.(webp)$/i.test(fileName)
        ? "image/webp"
        : /\.(gif)$/i.test(fileName)
          ? "image/gif"
          : "image/jpeg");

  // If already small svg or tiny image (< 120KB), read as dataUrl directly
  if (inferredMime.includes("svg") || (file.size > 0 && file.size < 120 * 1024)) {
    const rawDataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
    return {
      dataUrl: rawDataUrl,
      mime: inferredMime,
      name: fileName,
      size: file.size,
    };
  }

  return new Promise((resolve) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);

      let { width, height } = img;
      if (width > maxDimension || height > maxDimension) {
        if (width > height) {
          height = Math.round((height * maxDimension) / width);
          width = maxDimension;
        } else {
          width = Math.round((width * maxDimension) / height);
          height = maxDimension;
        }
      }

      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, width);
      canvas.height = Math.max(1, height);

      const isPng = inferredMime.includes("png");
      const ctx = canvas.getContext("2d", { alpha: isPng });
      if (!ctx) {
        const reader = new FileReader();
        reader.onload = () => {
          const res = reader.result as string;
          resolve({ dataUrl: res, mime: inferredMime, name: fileName, size: file.size });
        };
        reader.readAsDataURL(file);
        return;
      }

      let outputMime = isPng ? "image/png" : "image/jpeg";
      if (outputMime === "image/jpeg") {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, width, height);
      }

      ctx.drawImage(img, 0, 0, width, height);

      let compressedDataUrl = canvas.toDataURL(outputMime, quality);
      // Convert heavy lossless PNG screenshots (> 420KB base64) to crisp JPEG so vision responds quickly
      if (outputMime === "image/png" && compressedDataUrl.length > 420_000) {
        const jpegCanvas = document.createElement("canvas");
        jpegCanvas.width = canvas.width;
        jpegCanvas.height = canvas.height;
        const jCtx = jpegCanvas.getContext("2d");
        if (jCtx) {
          jCtx.fillStyle = "#ffffff";
          jCtx.fillRect(0, 0, jpegCanvas.width, jpegCanvas.height);
          jCtx.drawImage(img, 0, 0, jpegCanvas.width, jpegCanvas.height);
          compressedDataUrl = jpegCanvas.toDataURL("image/jpeg", 0.82);
          outputMime = "image/jpeg";
        }
      }

      resolve({
        dataUrl: compressedDataUrl,
        mime: outputMime,
        name: fileName,
        size: Math.round((compressedDataUrl.length * 3) / 4),
      });
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      const reader = new FileReader();
      reader.onload = () => {
        const res = reader.result as string;
        resolve({ dataUrl: res, mime: inferredMime, name: fileName, size: file.size });
      };
      reader.readAsDataURL(file);
    };

    img.src = objectUrl;
  });
}
