// node_modules/.nitro/vite/services/ssr/assets/image-compressor-oAUdThOU.js
/**
* Client-side high-performance image compression and downscaling.
* Prevents mobile webview OOM crashes, payload size rejections, and localStorage QuotaExceededError.
*/
async function compressImageToDataUrl(file, maxDimension = 1024, quality = .8) {
	const fileName = file instanceof File ? file.name : "image.jpg";
	const inferredMime = file.type || (/\.(png)$/i.test(fileName) ? "image/png" : /\.(webp)$/i.test(fileName) ? "image/webp" : /\.(gif)$/i.test(fileName) ? "image/gif" : "image/jpeg");
	if (inferredMime.includes("svg") || file.size > 0 && file.size < 122880) return {
		dataUrl: await new Promise((resolve, reject) => {
			const reader = new FileReader();
			reader.onload = () => resolve(reader.result);
			reader.onerror = reject;
			reader.readAsDataURL(file);
		}),
		mime: inferredMime,
		name: fileName,
		size: file.size
	};
	return new Promise((resolve) => {
		const img = new Image();
		const objectUrl = URL.createObjectURL(file);
		img.onload = () => {
			URL.revokeObjectURL(objectUrl);
			let { width, height } = img;
			if (width > maxDimension || height > maxDimension) {
				if (width > height) {
					height = Math.round(height * maxDimension / width);
					width = maxDimension;
				} else {
					width = Math.round(width * maxDimension / height);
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
					const res = reader.result;
					resolve({
						dataUrl: res,
						mime: inferredMime,
						name: fileName,
						size: file.size
					});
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
			if (outputMime === "image/png" && compressedDataUrl.length > 42e4) {
				const jpegCanvas = document.createElement("canvas");
				jpegCanvas.width = canvas.width;
				jpegCanvas.height = canvas.height;
				const jCtx = jpegCanvas.getContext("2d");
				if (jCtx) {
					jCtx.fillStyle = "#ffffff";
					jCtx.fillRect(0, 0, jpegCanvas.width, jpegCanvas.height);
					jCtx.drawImage(img, 0, 0, jpegCanvas.width, jpegCanvas.height);
					compressedDataUrl = jpegCanvas.toDataURL("image/jpeg", .82);
					outputMime = "image/jpeg";
				}
			}
			resolve({
				dataUrl: compressedDataUrl,
				mime: outputMime,
				name: fileName,
				size: Math.round(compressedDataUrl.length * 3 / 4)
			});
		};
		img.onerror = () => {
			URL.revokeObjectURL(objectUrl);
			const reader = new FileReader();
			reader.onload = () => {
				const res = reader.result;
				resolve({
					dataUrl: res,
					mime: inferredMime,
					name: fileName,
					size: file.size
				});
			};
			reader.readAsDataURL(file);
		};
		img.src = objectUrl;
	});
}
export { compressImageToDataUrl as t };
