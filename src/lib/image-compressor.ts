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
      reader.onload = () => resolve(String(reader.result || ""));
      reader.onerror = () => reject(new Error(`Could not read ${fileName}`));
      reader.readAsDataURL(file);
    });
    return {
      dataUrl: rawDataUrl,
      mime: inferredMime,
      name: fileName,
      size: file.size,
    };
  }

  return new Promise((resolve, reject) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);
    let settled = false;

    const cleanup = () => {
      try {
        URL.revokeObjectURL(objectUrl);
      } catch {
        // ignore
      }
    };

    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      cleanup();
      reject(new Error(`Timed out reading image "${fileName}"`));
    }, 8000);

    const safeFallbackRead = () => {
      if (file.size > 1_500_000) {
        reject(
          new Error(
            `Image "${fileName}" (${(file.size / (1024 * 1024)).toFixed(1)} MB) could not be decoded in this browser. Try JPG or PNG under 1.5 MB.`,
          ),
        );
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        const res = String(reader.result || "");
        resolve({ dataUrl: res, mime: inferredMime, name: fileName, size: file.size });
      };
      reader.onerror = () => reject(new Error(`Could not read image "${fileName}"`));
      reader.readAsDataURL(file);
    };

    img.onload = () => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      cleanup();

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
        safeFallbackRead();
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
          compressedDataUrl = jpegCanvas.toDataURL("image/jpeg", 0.8);
          outputMime = "image/jpeg";
        }
      }

      // Enforce safe ~550KB base64 ceiling for upload & mobile webview stability
      if (compressedDataUrl.length > 560_000) {
        const compactCanvas = document.createElement("canvas");
        compactCanvas.width = Math.max(1, Math.round(canvas.width * 0.72));
        compactCanvas.height = Math.max(1, Math.round(canvas.height * 0.72));
        const cCtx = compactCanvas.getContext("2d");
        if (cCtx) {
          cCtx.fillStyle = "#ffffff";
          cCtx.fillRect(0, 0, compactCanvas.width, compactCanvas.height);
          cCtx.drawImage(img, 0, 0, compactCanvas.width, compactCanvas.height);
          compressedDataUrl = compactCanvas.toDataURL("image/jpeg", 0.72);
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
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      cleanup();
      safeFallbackRead();
    };

    img.src = objectUrl;
  });
}
