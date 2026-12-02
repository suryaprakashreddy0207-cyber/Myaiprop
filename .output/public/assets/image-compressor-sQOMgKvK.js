import { yt as createLucideIcon } from "./index-CLPoAEha.js";
/**
* @license lucide-react v0.575.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var ChevronUp = createLucideIcon("chevron-up", [["path", {
	d: "m18 15-6-6-6 6",
	key: "153udz"
}]]);
/**
* @license lucide-react v0.575.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Redo2 = createLucideIcon("redo-2", [["path", {
	d: "m15 14 5-5-5-5",
	key: "12vg1m"
}], ["path", {
	d: "M20 9H9.5A5.5 5.5 0 0 0 4 14.5A5.5 5.5 0 0 0 9.5 20H13",
	key: "6uklza"
}]]);
/**
* @license lucide-react v0.575.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var StickyNote = createLucideIcon("sticky-note", [["path", {
	d: "M21 9a2.4 2.4 0 0 0-.706-1.706l-3.588-3.588A2.4 2.4 0 0 0 15 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2z",
	key: "1dfntj"
}], ["path", {
	d: "M15 3v5a1 1 0 0 0 1 1h5",
	key: "6s6qgf"
}]]);
/**
* @license lucide-react v0.575.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Type = createLucideIcon("type", [
	["path", {
		d: "M12 4v16",
		key: "1654pz"
	}],
	["path", {
		d: "M4 7V5a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v2",
		key: "e0r10z"
	}],
	["path", {
		d: "M9 20h6",
		key: "s66wpe"
	}]
]);
/**
* @license lucide-react v0.575.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Undo2 = createLucideIcon("undo-2", [["path", {
	d: "M9 14 4 9l5-5",
	key: "102s5s"
}], ["path", {
	d: "M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11",
	key: "f3b9sd"
}]]);
// src/lib/image-compressor.ts
/**
* Client-side high-performance image compression and downscaling.
* Prevents mobile webview OOM crashes, payload size rejections, and localStorage QuotaExceededError.
*/
async function compressImageToDataUrl(file, maxDimension = 1280, quality = .82) {
	const fileName = file instanceof File ? file.name : "image.jpg";
	const fileMime = file.type || "image/jpeg";
	if (fileMime.includes("svg") || file.size < 61440) return {
		dataUrl: await new Promise((resolve, reject) => {
			const reader = new FileReader();
			reader.onload = () => resolve(reader.result);
			reader.onerror = reject;
			reader.readAsDataURL(file);
		}),
		mime: fileMime,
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
			const ctx = canvas.getContext("2d", { alpha: fileMime.includes("png") });
			if (!ctx) {
				const reader = new FileReader();
				reader.onload = () => {
					const res = reader.result;
					resolve({
						dataUrl: res,
						mime: fileMime,
						name: fileName,
						size: file.size
					});
				};
				reader.readAsDataURL(file);
				return;
			}
			const outputMime = fileMime.includes("png") ? "image/png" : "image/jpeg";
			if (outputMime === "image/jpeg") {
				ctx.fillStyle = "#ffffff";
				ctx.fillRect(0, 0, width, height);
			}
			ctx.drawImage(img, 0, 0, width, height);
			const compressedDataUrl = canvas.toDataURL(outputMime, quality);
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
					mime: fileMime,
					name: fileName,
					size: file.size
				});
			};
			reader.readAsDataURL(file);
		};
		img.src = objectUrl;
	});
}
export { Redo2 as a, StickyNote as i, Undo2 as n, ChevronUp as o, Type as r, compressImageToDataUrl as t };
