globalThis.__nitro_main__ = import.meta.url;
import { n as serve, t as NodeResponse } from "./_libs/srvx.mjs";
import { i as toEventHandler, n as defineHandler, o as HTTPError, r as defineLazyEventHandler, t as H3Core } from "./_libs/h3+rou3+srvx.mjs";
import { i as withoutTrailingSlash, n as joinURL, r as withLeadingSlash, t as decodePath } from "./_libs/ufo.mjs";
import { promises } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
// #nitro-vite-setup
function lazyService(loader) {
	let promise, mod;
	return { fetch(req) {
		if (mod) return mod.fetch(req);
		if (!promise) promise = loader().then((_mod) => mod = _mod.default || _mod);
		return promise.then((mod) => mod.fetch(req));
	} };
}
var services = { ["ssr"]: lazyService(() => import("./_ssr/ssr.mjs")) };
globalThis.__nitro_vite_envs__ = services;
// node_modules/nitro/dist/runtime/internal/route-rules.mjs
var headers = ((m) => function headersRouteRule(event) {
	for (const [key, value] of Object.entries(m.options || {})) event.res.headers.set(key, value);
});
// #nitro/virtual/public-assets-data
var public_assets_data_default = {
	"/apple-touch-icon.png": {
		"type": "image/png",
		"etag": "\"f323-b/CNkGjq/+ZZBy9XNtzc61RfJQc\"",
		"mtime": "2026-12-13T04:41:34.245Z",
		"size": 62243,
		"path": "../public/apple-touch-icon.png"
	},
	"/favicon.ico": {
		"type": "image/vnd.microsoft.icon",
		"etag": "\"15f61-j9NEW3mJXxKrRcAq+fCoY9CzrRk\"",
		"mtime": "2026-12-13T04:41:34.246Z",
		"size": 89953,
		"path": "../public/favicon.ico"
	},
	"/manifest.webmanifest": {
		"type": "application/manifest+json",
		"etag": "\"22a-X7YT9kXWfDzvq+L8oodOAVfUAWs\"",
		"mtime": "2026-12-13T04:41:16.475Z",
		"size": 554,
		"path": "../public/manifest.webmanifest"
	},
	"/pwa-192x192.png": {
		"type": "image/png",
		"etag": "\"75ed-TV1t2iHlHML945xSYeEmOM7WOwE\"",
		"mtime": "2026-12-13T04:41:34.247Z",
		"size": 30189,
		"path": "../public/pwa-192x192.png"
	},
	"/pwa-512x512.png": {
		"type": "image/png",
		"etag": "\"22e3b-Jy+XLAPTBzmt+f9q7OdRwkVrh+U\"",
		"mtime": "2026-12-13T04:41:34.247Z",
		"size": 142907,
		"path": "../public/pwa-512x512.png"
	},
	"/pwa-maskable-512x512.png": {
		"type": "image/png",
		"etag": "\"4af34-pkLJTk1fJaJ5PKnsqKitjF4AxHk\"",
		"mtime": "2026-12-13T04:41:34.248Z",
		"size": 306996,
		"path": "../public/pwa-maskable-512x512.png"
	},
	"/robots.txt": {
		"type": "text/plain; charset=utf-8",
		"etag": "\"17-ZZkCVrbr4BSdjt/K43J0tq8+Qq4\"",
		"mtime": "2026-12-13T04:41:34.248Z",
		"size": 23,
		"path": "../public/robots.txt"
	},
	"/sw.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"f83-orVZf5SH/CmqAZfTompa0r5/4I4\"",
		"mtime": "2026-12-13T04:41:21.526Z",
		"size": 3971,
		"path": "../public/sw.js"
	},
	"/workbox-7d3ee283.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"29455-NoBBWZ+GaoyX58E7igE2bFHrotM\"",
		"mtime": "2026-12-13T04:41:21.527Z",
		"size": 169045,
		"path": "../public/workbox-7d3ee283.js"
	},
	"/assets/__vite-browser-external-D2U8RZpp.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"67-XVzVY2+i8dv+5/UKG7W9CPCxNgE\"",
		"mtime": "2026-12-13T04:41:16.470Z",
		"size": 103,
		"path": "../public/assets/__vite-browser-external-D2U8RZpp.js"
	},
	"/assets/app-logos-yxCeGVG9.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"57a6-+anU9ira5mGEm9NwTCklFv5TTYc\"",
		"mtime": "2026-12-13T04:41:16.470Z",
		"size": 22438,
		"path": "../public/assets/app-logos-yxCeGVG9.js"
	},
	"/assets/arrow-right-RQmI-Fou.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"a5-4ZhlmZGHpJTrGe2QV5CJi0YI+KE\"",
		"mtime": "2026-12-13T04:41:16.470Z",
		"size": 165,
		"path": "../public/assets/arrow-right-RQmI-Fou.js"
	},
	"/assets/auth-BngzRB8z.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"84ac-XPvZL9CDvb8GfDPrngQzLWvd3k8\"",
		"mtime": "2026-12-13T04:41:16.470Z",
		"size": 33964,
		"path": "../public/assets/auth-BngzRB8z.js"
	},
	"/assets/auth-middleware-BJjfHJyD.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1fa4-FpmO+KQ63gV/2VTpegOSX3S9rGA\"",
		"mtime": "2026-12-13T04:41:16.471Z",
		"size": 8100,
		"path": "../public/assets/auth-middleware-BJjfHJyD.js"
	},
	"/assets/autonomous-task-store-C5NOffcd.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"31fe-yGzzeG49OBHov2XGGfixW4QgsMw\"",
		"mtime": "2026-12-13T04:41:16.471Z",
		"size": 12798,
		"path": "../public/assets/autonomous-task-store-C5NOffcd.js"
	},
	"/assets/blocks-DzMLdlER.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"10a-6hALn5RuKm239Rljm5qEFu2r6K4\"",
		"mtime": "2026-12-13T04:41:16.471Z",
		"size": 266,
		"path": "../public/assets/blocks-DzMLdlER.js"
	},
	"/assets/book-open-BawmCjcj.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"117-JPLn3y0zVEFzWCahvhYQ2t7Xjrw\"",
		"mtime": "2026-12-13T04:41:16.471Z",
		"size": 279,
		"path": "../public/assets/book-open-BawmCjcj.js"
	},
	"/assets/bot-RY1-u_ae.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"148-7sRfoVAm9vLU8qg9HeJRsgwd2R4\"",
		"mtime": "2026-12-13T04:41:16.471Z",
		"size": 328,
		"path": "../public/assets/bot-RY1-u_ae.js"
	},
	"/assets/chat-qQrlPle8.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"a6a4-sN8on7+/9HLpjuRQ3y6pK24BBaA\"",
		"mtime": "2026-12-13T04:41:16.471Z",
		"size": 42660,
		"path": "../public/assets/chat-qQrlPle8.js"
	},
	"/assets/build--p4TiSQh.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"529a5-wE3gl291jJwD8JPn7S8Jq2vs1t8\"",
		"mtime": "2026-12-13T04:41:16.471Z",
		"size": 338341,
		"path": "../public/assets/build--p4TiSQh.js"
	},
	"/assets/chat._threadId-DXf6BWDN.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"3a19a-IO1HugfRqXLhPoGZNGix/xke6bk\"",
		"mtime": "2026-12-13T04:41:16.471Z",
		"size": 237978,
		"path": "../public/assets/chat._threadId-DXf6BWDN.js"
	},
	"/app-logo.png": {
		"type": "image/png",
		"etag": "\"db452-/ljTNxwAA5laZgWkaJZmGOMEjQ4\"",
		"mtime": "2026-12-13T04:41:34.245Z",
		"size": 898130,
		"path": "../public/app-logo.png"
	},
	"/logo.png": {
		"type": "image/png",
		"etag": "\"db452-/ljTNxwAA5laZgWkaJZmGOMEjQ4\"",
		"mtime": "2026-12-13T04:41:34.248Z",
		"size": 898130,
		"path": "../public/logo.png"
	},
	"/logo.jpeg": {
		"type": "image/jpeg",
		"etag": "\"db452-/ljTNxwAA5laZgWkaJZmGOMEjQ4\"",
		"mtime": "2026-12-13T04:41:34.247Z",
		"size": 898130,
		"path": "../public/logo.jpeg"
	},
	"/favicon.png": {
		"type": "image/png",
		"etag": "\"db452-/ljTNxwAA5laZgWkaJZmGOMEjQ4\"",
		"mtime": "2026-12-13T04:41:34.246Z",
		"size": 898130,
		"path": "../public/favicon.png"
	},
	"/assets/chat.index-C7hnXCD0.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"c9-cB1dtIO0jaSYNvpJQGuU/mkiViY\"",
		"mtime": "2026-12-13T04:41:16.471Z",
		"size": 201,
		"path": "../public/assets/chat.index-C7hnXCD0.js"
	},
	"/assets/chevron-left-EHEoDtmm.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"82-sdt9Rf81I2qjSd7eoVKT/ZtiCwg\"",
		"mtime": "2026-12-13T04:41:16.471Z",
		"size": 130,
		"path": "../public/assets/chevron-left-EHEoDtmm.js"
	},
	"/assets/chevron-right-BSFDJYY2.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"82-yu+m9Kq7E0YLHHE4EsVZMVNOoHk\"",
		"mtime": "2026-12-13T04:41:16.471Z",
		"size": 130,
		"path": "../public/assets/chevron-right-BSFDJYY2.js"
	},
	"/assets/chevron-down-DPLBP3EZ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"80-+bRoW/9qB5Apfeoe9ibtyyfaBPQ\"",
		"mtime": "2026-12-13T04:41:16.471Z",
		"size": 128,
		"path": "../public/assets/chevron-down-DPLBP3EZ.js"
	},
	"/assets/circle-alert-D9YOBarR.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"fa-ekt07evJ3fLU/MZd1IV3vz9/ho8\"",
		"mtime": "2026-12-13T04:41:16.471Z",
		"size": 250,
		"path": "../public/assets/circle-alert-D9YOBarR.js"
	},
	"/assets/code-xml-E8Lg5fca.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"d0-+w0xfHZc1Z4PZ3Sz7ZkFA2kfKUY\"",
		"mtime": "2026-12-13T04:41:16.471Z",
		"size": 208,
		"path": "../public/assets/code-xml-E8Lg5fca.js"
	},
	"/assets/cowork-BQa8XR8f.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"109-fB8qYuYrysj0YYE7M7nFbLZjFbU\"",
		"mtime": "2026-12-13T04:41:16.471Z",
		"size": 265,
		"path": "../public/assets/cowork-BQa8XR8f.js"
	},
	"/assets/cpu-DnVmA0Mx.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"282-mJWFqh6QHTc/S+qAE7du7RwAA4E\"",
		"mtime": "2026-12-13T04:41:16.471Z",
		"size": 642,
		"path": "../public/assets/cpu-DnVmA0Mx.js"
	},
	"/assets/createLucideIcon-AD2UVqVb.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"4d5-sXUlY517/yIQJSiXuHQmFRlXehA\"",
		"mtime": "2026-12-13T04:41:16.471Z",
		"size": 1237,
		"path": "../public/assets/createLucideIcon-AD2UVqVb.js"
	},
	"/assets/dist-C5SNNJfJ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"91db-yBTRZARjVikr3ZYsw+Jx+E7vT58\"",
		"mtime": "2026-12-13T04:41:16.472Z",
		"size": 37339,
		"path": "../public/assets/dist-C5SNNJfJ.js"
	},
	"/assets/download-QdF8HJpp.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"8ecf-polzK4OhP9bFcHyfBCnVzQaeRRk\"",
		"mtime": "2026-12-13T04:41:16.472Z",
		"size": 36559,
		"path": "../public/assets/download-QdF8HJpp.js"
	},
	"/assets/ellipsis-vertical-CIzS08-5.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"eb-xW/x9XpkDgHZxKj7i+OrbA2/7iM\"",
		"mtime": "2026-12-13T04:41:16.472Z",
		"size": 235,
		"path": "../public/assets/ellipsis-vertical-CIzS08-5.js"
	},
	"/assets/feature-nav-bar-1jsNmM3U.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"881-/2hhGLZ4ysw7FzTssNV5c2fJLfk\"",
		"mtime": "2026-12-13T04:41:16.472Z",
		"size": 2177,
		"path": "../public/assets/feature-nav-bar-1jsNmM3U.js"
	},
	"/assets/file-text-C_d7gpnV.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"181-Y6VFmDDqpge4mbcQ17FOql1/vZw\"",
		"mtime": "2026-12-13T04:41:16.472Z",
		"size": 385,
		"path": "../public/assets/file-text-C_d7gpnV.js"
	},
	"/assets/firebase-DXBvd1cC.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"15323-5vxIDl+289HrOF8PT9sA/QFy1cU\"",
		"mtime": "2026-12-13T04:41:16.472Z",
		"size": 86819,
		"path": "../public/assets/firebase-DXBvd1cC.js"
	},
	"/assets/folder-up-DlzvUAgm.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"136-VP/3PPwCL7Q3/VvpicrmD9iEHdw\"",
		"mtime": "2026-12-13T04:41:16.472Z",
		"size": 310,
		"path": "../public/assets/folder-up-DlzvUAgm.js"
	},
	"/assets/google-auth-0hMtVgqs.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"3138-BSVEFK+gFRmoN/rHBM9ZwYoilP8\"",
		"mtime": "2026-12-13T04:41:16.472Z",
		"size": 12600,
		"path": "../public/assets/google-auth-0hMtVgqs.js"
	},
	"/assets/image-compressor-Xeg7dYGG.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"93f-l6aTK4Elvh/3ft5RMAhPU32P2C0\"",
		"mtime": "2026-12-13T04:41:16.472Z",
		"size": 2367,
		"path": "../public/assets/image-compressor-Xeg7dYGG.js"
	},
	"/assets/index.esm-DXsGXAIY.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"73f46-MJ0WdlLkNA5Es4yqkeXsmJYOctw\"",
		"mtime": "2026-12-13T04:41:16.472Z",
		"size": 474950,
		"path": "../public/assets/index.esm-DXsGXAIY.js"
	},
	"/assets/jsx-runtime-DePvh3-m.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1b3-oFE3CkWFPw2wVmfe31SqNboY4Z4\"",
		"mtime": "2026-12-13T04:41:16.472Z",
		"size": 435,
		"path": "../public/assets/jsx-runtime-DePvh3-m.js"
	},
	"/assets/inline-wait-runner-game-Q3k50R1J.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"29c6-flxhx0uGXIZEWivege/cW5iqo64\"",
		"mtime": "2026-12-13T04:41:16.472Z",
		"size": 10694,
		"path": "../public/assets/inline-wait-runner-game-Q3k50R1J.js"
	},
	"/assets/index-y5ra20FH.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"8093d-3RBM6UIlo3JHgUjBn+hoxpESI6M\"",
		"mtime": "2026-12-13T04:41:16.470Z",
		"size": 526653,
		"path": "../public/assets/index-y5ra20FH.js"
	},
	"/assets/jszip.min-CpWa2PVO.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"176bc-UvbFxmWrRheeX6CYvVEoOu8QQik\"",
		"mtime": "2026-12-13T04:41:16.472Z",
		"size": 95932,
		"path": "../public/assets/jszip.min-CpWa2PVO.js"
	},
	"/assets/lazyRouteComponent-BfXdpWc6.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"e16-cql5DHGHBdfVGftw6PedLfCug+g\"",
		"mtime": "2026-12-13T04:41:16.472Z",
		"size": 3606,
		"path": "../public/assets/lazyRouteComponent-BfXdpWc6.js"
	},
	"/assets/key-DgkcC6Cj.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"108-SHWJXbOOYZGK+vVMsbNe1Y8SdKI\"",
		"mtime": "2026-12-13T04:41:16.472Z",
		"size": 264,
		"path": "../public/assets/key-DgkcC6Cj.js"
	},
	"/assets/link-BNtk3v1u.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"106a-tStrtz7xgTvpni1hONALALQome0\"",
		"mtime": "2026-12-13T04:41:16.472Z",
		"size": 4202,
		"path": "../public/assets/link-BNtk3v1u.js"
	},
	"/assets/loader-circle-D-DFU4j4.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"31d-g44mGWDSIKXnWKT0TOzEwsTcT8g\"",
		"mtime": "2026-12-13T04:41:16.473Z",
		"size": 797,
		"path": "../public/assets/loader-circle-D-DFU4j4.js"
	},
	"/assets/mail-D5KRay5_.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"d5-ple1IxmdQ8NC9KuSL1FYePqLdtw\"",
		"mtime": "2026-12-13T04:41:16.473Z",
		"size": 213,
		"path": "../public/assets/mail-D5KRay5_.js"
	},
	"/assets/matchContext-CAw6Qkrv.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"e532-MdEhiCtaxyVa4jizOFB/ctDJQNw\"",
		"mtime": "2026-12-13T04:41:16.473Z",
		"size": 58674,
		"path": "../public/assets/matchContext-CAw6Qkrv.js"
	},
	"/assets/mic-B8W3lHXc.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"eb-u7uRSLX4kX+tL/TOTSNmgVxlKKg\"",
		"mtime": "2026-12-13T04:41:16.473Z",
		"size": 235,
		"path": "../public/assets/mic-B8W3lHXc.js"
	},
	"/assets/myai-design-hero-CJ7_0CFD.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"241c-sSSoSlYHCUD7huUiyvKv/MJsSV4\"",
		"mtime": "2026-12-13T04:41:16.473Z",
		"size": 9244,
		"path": "../public/assets/myai-design-hero-CJ7_0CFD.js"
	},
	"/assets/pen-tool-XfGFWSdU.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1d7-EQhXRgiCKLzElB0O1c6hhRrDEj8\"",
		"mtime": "2026-12-13T04:41:16.473Z",
		"size": 471,
		"path": "../public/assets/pen-tool-XfGFWSdU.js"
	},
	"/assets/music-BZVjh78l.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"db-YwvJxHsuC7LH4TwDjjcBlrZqQ7w\"",
		"mtime": "2026-12-13T04:41:16.473Z",
		"size": 219,
		"path": "../public/assets/music-BZVjh78l.js"
	},
	"/assets/otp-verification-c9cx1VS1.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1d48-vkjAPzRKTmdEszyo7XrrIAv0pEA\"",
		"mtime": "2026-12-13T04:41:16.473Z",
		"size": 7496,
		"path": "../public/assets/otp-verification-c9cx1VS1.js"
	},
	"/assets/pptxgen.es-CLEfz-b9.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"428a2-xZujhG2l+Fp4h7BnjfHwir40Q8E\"",
		"mtime": "2026-12-13T04:41:16.473Z",
		"size": 272546,
		"path": "../public/assets/pptxgen.es-CLEfz-b9.js"
	},
	"/assets/preload-helper-BLdHbfdN.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"5ef-Il+yCunPAyR+2RrWvue0GrVQy8k\"",
		"mtime": "2026-12-13T04:41:16.473Z",
		"size": 1519,
		"path": "../public/assets/preload-helper-BLdHbfdN.js"
	},
	"/assets/presentation-9uhASugu.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2067-S8f3MBwgSWav5z6ooyn2Do0TiGI\"",
		"mtime": "2026-12-13T04:41:16.473Z",
		"size": 8295,
		"path": "../public/assets/presentation-9uhASugu.js"
	},
	"/assets/presentations-GyGyVVHN.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"89-EyyxbZVLxs9b4VFwnFzt1p7DIac\"",
		"mtime": "2026-12-13T04:41:16.473Z",
		"size": 137,
		"path": "../public/assets/presentations-GyGyVVHN.js"
	},
	"/assets/presentations-store-BYSl0Q-n.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"6ed9-d721qbFcvKG11JAczrBFAcHwFTA\"",
		"mtime": "2026-12-13T04:41:16.473Z",
		"size": 28377,
		"path": "../public/assets/presentations-store-BYSl0Q-n.js"
	},
	"/assets/plugins-Bg94nTCT.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"108-GhqexIFZfxYF//Ak4OjFjBUUU4g\"",
		"mtime": "2026-12-13T04:41:16.473Z",
		"size": 264,
		"path": "../public/assets/plugins-Bg94nTCT.js"
	},
	"/assets/presentations.index-Cvfr1yfn.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"7004-peRDcU1kkIcWC7zW7yg1xWHNPMw\"",
		"mtime": "2026-12-13T04:41:16.473Z",
		"size": 28676,
		"path": "../public/assets/presentations.index-Cvfr1yfn.js"
	},
	"/assets/projects-store-CCJLctYM.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2dc1-+QsizcNPPNPQ3OGpoC9nhCmO1T8\"",
		"mtime": "2026-12-13T04:41:16.473Z",
		"size": 11713,
		"path": "../public/assets/projects-store-CCJLctYM.js"
	},
	"/assets/presentations._id-BSQ3wPHJ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"14697-nf8yfyU0r0Osmhd9InXmjS1tgcY\"",
		"mtime": "2026-12-13T04:41:16.473Z",
		"size": 83607,
		"path": "../public/assets/presentations._id-BSQ3wPHJ.js"
	},
	"/assets/projects._projectId-BblhKFX6.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"b900-aYHF0PZGAdjjxafOWRyhMR//GuE\"",
		"mtime": "2026-12-13T04:41:16.474Z",
		"size": 47360,
		"path": "../public/assets/projects._projectId-BblhKFX6.js"
	},
	"/assets/projects.index-Ddgp1dZn.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2b8f-/2XMmFaknF7T8VNCdMJd/MYT0l0\"",
		"mtime": "2026-12-13T04:41:16.474Z",
		"size": 11151,
		"path": "../public/assets/projects.index-Ddgp1dZn.js"
	},
	"/assets/projects.new-C86xY82E.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"12b8-dOSYHHvHxaEybFRmSHIQcwTDWYI\"",
		"mtime": "2026-12-13T04:41:16.474Z",
		"size": 4792,
		"path": "../public/assets/projects.new-C86xY82E.js"
	},
	"/assets/pwa-install-card-D0iM9nVY.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"3ccd-cEeE+DNVauPqZd4Ute+ySZ6As4I\"",
		"mtime": "2026-12-13T04:41:16.474Z",
		"size": 15565,
		"path": "../public/assets/pwa-install-card-D0iM9nVY.js"
	},
	"/assets/qss-3de60aZa.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"37f-GxNF2ejFsykxXaFpi1bckejg4Io\"",
		"mtime": "2026-12-13T04:41:16.474Z",
		"size": 895,
		"path": "../public/assets/qss-3de60aZa.js"
	},
	"/assets/research-Brpp3Xcw.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"8743-qYYQfo+U+NeZlWDKzUEhw14mg5c\"",
		"mtime": "2026-12-13T04:41:16.474Z",
		"size": 34627,
		"path": "../public/assets/research-Brpp3Xcw.js"
	},
	"/assets/reset-password-Dw6o5CW5.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"293a-o7vty8G28+qBXXjmtEt7xxl3JT8\"",
		"mtime": "2026-12-13T04:41:16.474Z",
		"size": 10554,
		"path": "../public/assets/reset-password-Dw6o5CW5.js"
	},
	"/assets/rich-message-CxfGMbDb.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"f279-otI0Z7y2Y6zqFJlArOlCQWHmF+s\"",
		"mtime": "2026-12-13T04:41:16.474Z",
		"size": 62073,
		"path": "../public/assets/rich-message-CxfGMbDb.js"
	},
	"/assets/rolldown-runtime-COiEfhsA.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"45c-PiT6U8Ch5phdedKl1sjebbyyJPU\"",
		"mtime": "2026-12-13T04:41:16.474Z",
		"size": 1116,
		"path": "../public/assets/rolldown-runtime-COiEfhsA.js"
	},
	"/assets/route-DBfzP5u3.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"702-V4GWvz0lHMH1XNhBk4KXuufqVnY\"",
		"mtime": "2026-12-13T04:41:16.474Z",
		"size": 1794,
		"path": "../public/assets/route-DBfzP5u3.js"
	},
	"/assets/routes-lTnxeItC.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"e4e-m0VR2h8Yj0zgg9HmzsSeqW+xKY4\"",
		"mtime": "2026-12-13T04:41:16.474Z",
		"size": 3662,
		"path": "../public/assets/routes-lTnxeItC.js"
	},
	"/assets/save-BNpOFF_v.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"147-rY4XU7zHOq4Clw0/NFeI4d5hvgo\"",
		"mtime": "2026-12-13T04:41:16.474Z",
		"size": 327,
		"path": "../public/assets/save-BNpOFF_v.js"
	},
	"/assets/search-wGxrwuh2.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"ae-wlVGfQeLmOO87JBY7YPxplLha9c\"",
		"mtime": "2026-12-13T04:41:16.474Z",
		"size": 174,
		"path": "../public/assets/search-wGxrwuh2.js"
	},
	"/assets/share-presentation-modal-mvVTYeA4.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2f54-FnAL1NM2RX9wiHloBE8kh8SKYpY\"",
		"mtime": "2026-12-13T04:41:16.474Z",
		"size": 12116,
		"path": "../public/assets/share-presentation-modal-mvVTYeA4.js"
	},
	"/assets/shared._projectId-DpUBJCJT.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"246c-Tn2uwOJ4GtC6Cq/AHJrBfyvHKZc\"",
		"mtime": "2026-12-13T04:41:16.474Z",
		"size": 9324,
		"path": "../public/assets/shared._projectId-DpUBJCJT.js"
	},
	"/assets/useRouter-BcJI4I5w.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1f17-EKxPRnE79cZoIZZdUDq+KcsPjUE\"",
		"mtime": "2026-12-13T04:41:16.475Z",
		"size": 7959,
		"path": "../public/assets/useRouter-BcJI4I5w.js"
	},
	"/assets/useMatch-lEHpepDa.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"269-CDNhM3lNMbpa1WnmfjyDBuYUbWE\"",
		"mtime": "2026-12-13T04:41:16.475Z",
		"size": 617,
		"path": "../public/assets/useMatch-lEHpepDa.js"
	},
	"/assets/useNavigate-ivs5Tafr.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"188-cJXQU4ERQONpQo7jOai0pDREMxE\"",
		"mtime": "2026-12-13T04:41:16.475Z",
		"size": 392,
		"path": "../public/assets/useNavigate-ivs5Tafr.js"
	},
	"/assets/upload-DUVZ2e8_.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"e6-1HmQa1sSSP3adwwbUzd9lO9zaWU\"",
		"mtime": "2026-12-13T04:41:16.475Z",
		"size": 230,
		"path": "../public/assets/upload-DUVZ2e8_.js"
	},
	"/assets/useParams-Da4cbKlW.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"102-6Ab+maAT3I4ljc7Vcz8JLO19ipI\"",
		"mtime": "2026-12-13T04:41:16.475Z",
		"size": 258,
		"path": "../public/assets/useParams-Da4cbKlW.js"
	},
	"/assets/square-z-gU0rzE.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"93-wRlVIQ44mw/d1lk6aaFOjkxFFlc\"",
		"mtime": "2026-12-13T04:41:16.474Z",
		"size": 147,
		"path": "../public/assets/square-z-gU0rzE.js"
	},
	"/assets/useSelector-CwjMuj0n.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"785-TiTAvIHym9YQOvA/pATf1fy0J5U\"",
		"mtime": "2026-12-13T04:41:16.475Z",
		"size": 1925,
		"path": "../public/assets/useSelector-CwjMuj0n.js"
	},
	"/assets/terminal-7htwq63m.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"34d87-xZK2kp5TMuw5jC7UTcro5kAQgMA\"",
		"mtime": "2026-12-13T04:41:16.475Z",
		"size": 216455,
		"path": "../public/assets/terminal-7htwq63m.js"
	},
	"/assets/styles-x4JFkk14.css": {
		"type": "text/css; charset=utf-8",
		"etag": "\"430fc-8nk6XZzHDqHb+PfZL2K0mTQ+vH4\"",
		"mtime": "2026-12-13T04:41:16.475Z",
		"size": 274684,
		"path": "../public/assets/styles-x4JFkk14.css"
	},
	"/assets/user-session-DEpBjHK_.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1239-0kvVBCjCyRDvDNuzlfXMuEo9K8E\"",
		"mtime": "2026-12-13T04:41:16.475Z",
		"size": 4665,
		"path": "../public/assets/user-session-DEpBjHK_.js"
	},
	"/assets/users-MVtHjrj3.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"132-0ht/5DlhymbFxZcPlRgHo/OK5+4\"",
		"mtime": "2026-12-13T04:41:16.475Z",
		"size": 306,
		"path": "../public/assets/users-MVtHjrj3.js"
	},
	"/assets/useRouterState-BwIiQMfh.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"f6-BxHpb4c6ua2Akus+6CVqw966brc\"",
		"mtime": "2026-12-13T04:41:16.475Z",
		"size": 246,
		"path": "../public/assets/useRouterState-BwIiQMfh.js"
	},
	"/assets/use-pwa-install-c-d7YUMZ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"6554-LKybgiD46N7IK4atb7r+HN/QcfA\"",
		"mtime": "2026-12-13T04:41:16.475Z",
		"size": 25940,
		"path": "../public/assets/use-pwa-install-c-d7YUMZ.js"
	},
	"/assets/video-8_VD_jVU.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1ce-/Fnyq0e2p7hZoAZ4w21seDACUR8\"",
		"mtime": "2026-12-13T04:41:16.475Z",
		"size": 462,
		"path": "../public/assets/video-8_VD_jVU.js"
	},
	"/assets/virtual_pwa-register-fI8HBmMw.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"46f-gztknIKpsPAUywys69HAowui5Ak\"",
		"mtime": "2026-12-13T04:41:16.475Z",
		"size": 1135,
		"path": "../public/assets/virtual_pwa-register-fI8HBmMw.js"
	},
	"/assets/volume-2-CpP4r7Fe.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"265-vXKKb/LhnLeAz+GnOQoZgVyZPJM\"",
		"mtime": "2026-12-13T04:41:16.475Z",
		"size": 613,
		"path": "../public/assets/volume-2-CpP4r7Fe.js"
	},
	"/assets/workbox-window.prod.es5-Bd17z0YL.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1615-CPDn06/EO3pj6KudXz5uMZ0FkhI\"",
		"mtime": "2026-12-13T04:41:16.475Z",
		"size": 5653,
		"path": "../public/assets/workbox-window.prod.es5-Bd17z0YL.js"
	},
	"/assets/aistudio/02ddb0ba-d7f5-4515-baf4-3882189127b6_58f26810.jpeg": {
		"type": "image/jpeg",
		"etag": "\"570c-PITRKFGFa7Vf1JQJ051QeNeubWs\"",
		"mtime": "2026-12-13T04:41:34.215Z",
		"size": 22284,
		"path": "../public/assets/aistudio/02ddb0ba-d7f5-4515-baf4-3882189127b6_58f26810.jpeg"
	},
	"/assets/aistudio/04336315-6325-42f9-88ba-8d011728bf51_09d7ecf9.jpeg": {
		"type": "image/jpeg",
		"etag": "\"2ff9-OaXHEIt+sc2Tx+63hFPYfrqg0fM\"",
		"mtime": "2026-12-13T04:41:34.215Z",
		"size": 12281,
		"path": "../public/assets/aistudio/04336315-6325-42f9-88ba-8d011728bf51_09d7ecf9.jpeg"
	},
	"/assets/aistudio/0e6d6c3d-7dfe-49e3-825a-a6a89d07cadc_55323599.jpeg": {
		"type": "image/jpeg",
		"etag": "\"33f5-qrRA0RCiDRbEUBRYdhl1h97qicM\"",
		"mtime": "2026-12-13T04:41:34.218Z",
		"size": 13301,
		"path": "../public/assets/aistudio/0e6d6c3d-7dfe-49e3-825a-a6a89d07cadc_55323599.jpeg"
	},
	"/assets/aistudio/1b36e453-9ed2-4206-853b-4c5a4385335b_7cc58d47.jpeg": {
		"type": "image/jpeg",
		"etag": "\"1efa-8e6sP1hORIylhxx42qSPkcMXHZs\"",
		"mtime": "2026-12-13T04:41:34.218Z",
		"size": 7930,
		"path": "../public/assets/aistudio/1b36e453-9ed2-4206-853b-4c5a4385335b_7cc58d47.jpeg"
	},
	"/assets/aistudio/1ca5834c-8d05-4c3c-851d-374edec2f095_7545b45f.jpeg": {
		"type": "image/jpeg",
		"etag": "\"68aa-hSuXfMx/BCZz/AXByxZkTBPSsjU\"",
		"mtime": "2026-12-13T04:41:34.218Z",
		"size": 26794,
		"path": "../public/assets/aistudio/1ca5834c-8d05-4c3c-851d-374edec2f095_7545b45f.jpeg"
	},
	"/assets/aistudio/1dfa30f5-34be-4564-b05a-faf33faf4b0a_32a40389.jpeg": {
		"type": "image/jpeg",
		"etag": "\"39f8-0p3eyu19FLBOQKQQcWSc1wwXph4\"",
		"mtime": "2026-12-13T04:41:34.218Z",
		"size": 14840,
		"path": "../public/assets/aistudio/1dfa30f5-34be-4564-b05a-faf33faf4b0a_32a40389.jpeg"
	},
	"/assets/aistudio/1ec5660d-efea-4aa5-9fb0-fe91bb874049_d15121bd.jpeg": {
		"type": "image/jpeg",
		"etag": "\"52ac-rvrWeGBPpRQYUVG1FJXLCSn0wq0\"",
		"mtime": "2026-12-13T04:41:34.218Z",
		"size": 21164,
		"path": "../public/assets/aistudio/1ec5660d-efea-4aa5-9fb0-fe91bb874049_d15121bd.jpeg"
	},
	"/assets/aistudio/36487797-f2d8-4498-8ec8-2102ae299b0d_60156cad.jpeg": {
		"type": "image/jpeg",
		"etag": "\"3ccb-1DF2u7YZ30NJmloP1izG12Auehc\"",
		"mtime": "2026-12-13T04:41:34.219Z",
		"size": 15563,
		"path": "../public/assets/aistudio/36487797-f2d8-4498-8ec8-2102ae299b0d_60156cad.jpeg"
	},
	"/assets/aistudio/2ee1e761-2d6b-4025-99e7-1e52fa043353_e4b3824a.jpeg": {
		"type": "image/jpeg",
		"etag": "\"71f7-u1z1lDAownwNr52f7SBA8B469Z4\"",
		"mtime": "2026-12-13T04:41:34.223Z",
		"size": 29175,
		"path": "../public/assets/aistudio/2ee1e761-2d6b-4025-99e7-1e52fa043353_e4b3824a.jpeg"
	},
	"/assets/aistudio/534bc32d-2e5f-4efd-9d27-bb5ddc87ebb2_aa52fc87.jpeg": {
		"type": "image/jpeg",
		"etag": "\"51e4-aktmo7BkOtalt3yJdPCY7zLsoUQ\"",
		"mtime": "2026-12-13T04:41:34.221Z",
		"size": 20964,
		"path": "../public/assets/aistudio/534bc32d-2e5f-4efd-9d27-bb5ddc87ebb2_aa52fc87.jpeg"
	},
	"/assets/aistudio/6d62971f-ab8b-4173-a789-1a22dfc6903d_1e1e079c.jpeg": {
		"type": "image/jpeg",
		"etag": "\"3560-ctyNmdYd0q2JZshQZnuBndgV9XQ\"",
		"mtime": "2026-12-13T04:41:34.222Z",
		"size": 13664,
		"path": "../public/assets/aistudio/6d62971f-ab8b-4173-a789-1a22dfc6903d_1e1e079c.jpeg"
	},
	"/assets/aistudio/685e061f-7608-4d64-8567-cd5ad39a0597_c1a90823.jpeg": {
		"type": "image/jpeg",
		"etag": "\"148d-2JDJtu1cqDCu7AQyfBXwfNWWvfk\"",
		"mtime": "2026-12-13T04:41:34.221Z",
		"size": 5261,
		"path": "../public/assets/aistudio/685e061f-7608-4d64-8567-cd5ad39a0597_c1a90823.jpeg"
	},
	"/assets/aistudio/85162ec2-ee72-4891-9809-2481f744c08e_a8d86e1d.jpeg": {
		"type": "image/jpeg",
		"etag": "\"5796-jstUTKLGs5KO6mnLlAK8Qqya5mk\"",
		"mtime": "2026-12-13T04:41:34.225Z",
		"size": 22422,
		"path": "../public/assets/aistudio/85162ec2-ee72-4891-9809-2481f744c08e_a8d86e1d.jpeg"
	},
	"/assets/aistudio/614b8c1c-736e-4b02-b02e-15a1f1b73855_eff2fb97.jpeg": {
		"type": "image/jpeg",
		"etag": "\"3191-8z31Sp1Ie+6mUh8Qm/q7gsk4+ew\"",
		"mtime": "2026-12-13T04:41:34.221Z",
		"size": 12689,
		"path": "../public/assets/aistudio/614b8c1c-736e-4b02-b02e-15a1f1b73855_eff2fb97.jpeg"
	},
	"/assets/aistudio/5e284bde-e1ff-4e10-8969-f185f2a18e01_7545b45f.jpeg": {
		"type": "image/jpeg",
		"etag": "\"68aa-hSuXfMx/BCZz/AXByxZkTBPSsjU\"",
		"mtime": "2026-12-13T04:41:34.221Z",
		"size": 26794,
		"path": "../public/assets/aistudio/5e284bde-e1ff-4e10-8969-f185f2a18e01_7545b45f.jpeg"
	},
	"/assets/aistudio/3f12d6ce681878cb352499360966d650f73325068c0cbe3f5a5e27e41d7aa515_de34d497.png": {
		"type": "image/png",
		"etag": "\"db452-/ljTNxwAA5laZgWkaJZmGOMEjQ4\"",
		"mtime": "2026-12-13T04:41:34.221Z",
		"size": 898130,
		"path": "../public/assets/aistudio/3f12d6ce681878cb352499360966d650f73325068c0cbe3f5a5e27e41d7aa515_de34d497.png"
	},
	"/assets/aistudio/207799d29bad32d8bcd1c3bfd25b21c7823a56582b3078ab883273b1905c374e_af171f4e.png": {
		"type": "image/png",
		"etag": "\"a884b-bBno4rbEHVBF4yqPj6/fMSDj+q8\"",
		"mtime": "2026-12-13T04:41:34.219Z",
		"size": 690251,
		"path": "../public/assets/aistudio/207799d29bad32d8bcd1c3bfd25b21c7823a56582b3078ab883273b1905c374e_af171f4e.png"
	},
	"/assets/aistudio/Screenshot_20261020-084953_f8e09f86.png": {
		"type": "image/png",
		"etag": "\"9ce4-Q5XqJqTx7laQqdQIqXmmqXwoUPQ\"",
		"mtime": "2026-12-13T04:41:34.227Z",
		"size": 40164,
		"path": "../public/assets/aistudio/Screenshot_20261020-084953_f8e09f86.png"
	},
	"/assets/aistudio/IMG_20261204_170521_7a287a07.jpg": {
		"type": "image/jpeg",
		"etag": "\"a46-pMt7VKlXjeic1UPJrnULbJwTkgE\"",
		"mtime": "2026-12-13T04:41:34.225Z",
		"size": 2630,
		"path": "../public/assets/aistudio/IMG_20261204_170521_7a287a07.jpg"
	},
	"/assets/aistudio/2a28b385f79019162f746059f85d5ea54c7f823d50520cad5a33b11986f36f63_c2d2a4a5.png": {
		"type": "image/png",
		"etag": "\"11bcb6-1FTM1HxKdQFkGIwRTJP3GLIHxwI\"",
		"mtime": "2026-12-13T04:41:34.223Z",
		"size": 1162422,
		"path": "../public/assets/aistudio/2a28b385f79019162f746059f85d5ea54c7f823d50520cad5a33b11986f36f63_c2d2a4a5.png"
	},
	"/assets/aistudio/Screenshot_20261020-083518_f2f6b0db.png": {
		"type": "image/png",
		"etag": "\"3191a-0MTyYHBTHPnnTHLv45WBOycm+90\"",
		"mtime": "2026-12-13T04:41:34.227Z",
		"size": 203034,
		"path": "../public/assets/aistudio/Screenshot_20261020-083518_f2f6b0db.png"
	},
	"/assets/aistudio/8085f90cad74fde465d8c782bc411c37ba517e2e64f4ac766a76a2dbe087aa47_a347d86e.png": {
		"type": "image/png",
		"etag": "\"c18e4-db8J1/tGTYamXz75sX9OtV9gWPA\"",
		"mtime": "2026-12-13T04:41:34.224Z",
		"size": 792804,
		"path": "../public/assets/aistudio/8085f90cad74fde465d8c782bc411c37ba517e2e64f4ac766a76a2dbe087aa47_a347d86e.png"
	},
	"/assets/aistudio/Screenshot_20261020-161405_8d553330.png": {
		"type": "image/png",
		"etag": "\"2fced-nimZGdWEtDy2qoBQ+L7W2UlxY8Y\"",
		"mtime": "2026-12-13T04:41:34.228Z",
		"size": 195821,
		"path": "../public/assets/aistudio/Screenshot_20261020-161405_8d553330.png"
	},
	"/assets/aistudio/9246c017a519cf7eabc1c51ddda285bd78e4c479e8485b06c1b2bb9fe4a1d609_40447905.png": {
		"type": "image/png",
		"etag": "\"102dfb-TE1GJAmW/2lKiAG7pYhHpfleWUQ\"",
		"mtime": "2026-12-13T04:41:34.227Z",
		"size": 1060347,
		"path": "../public/assets/aistudio/9246c017a519cf7eabc1c51ddda285bd78e4c479e8485b06c1b2bb9fe4a1d609_40447905.png"
	},
	"/assets/aistudio/Screenshot_20261020-161412_003593f6.png": {
		"type": "image/png",
		"etag": "\"29b11-PUG2vNsrDDVAS/M5mdeDhThS/Zo\"",
		"mtime": "2026-12-13T04:41:34.228Z",
		"size": 170769,
		"path": "../public/assets/aistudio/Screenshot_20261020-161412_003593f6.png"
	},
	"/assets/aistudio/Screenshot_20261026-213639_20857054.png": {
		"type": "image/png",
		"etag": "\"3e298-ewAMqtYaaUgwECVUII86Ju9GDuc\"",
		"mtime": "2026-12-13T04:41:34.229Z",
		"size": 254616,
		"path": "../public/assets/aistudio/Screenshot_20261026-213639_20857054.png"
	},
	"/assets/aistudio/Screenshot_20261104-181805_5afda599.png": {
		"type": "image/png",
		"etag": "\"188e0-YbaXGVqU9HkUlckNTh1KCABCqZM\"",
		"mtime": "2026-12-13T04:41:34.229Z",
		"size": 100576,
		"path": "../public/assets/aistudio/Screenshot_20261104-181805_5afda599.png"
	},
	"/assets/aistudio/Screenshot_20261104-181813_73717e61.png": {
		"type": "image/png",
		"etag": "\"1a503-mImfmvpZFQLmnhl0tJdq5l8UVuU\"",
		"mtime": "2026-12-13T04:41:34.229Z",
		"size": 107779,
		"path": "../public/assets/aistudio/Screenshot_20261104-181813_73717e61.png"
	},
	"/assets/aistudio/Screenshot_20261104-181821_ee90c21d.png": {
		"type": "image/png",
		"etag": "\"69f46-XU+/Vay+/PJErpnT+8DVtY3FEcU\"",
		"mtime": "2026-12-13T04:41:34.229Z",
		"size": 433990,
		"path": "../public/assets/aistudio/Screenshot_20261104-181821_ee90c21d.png"
	},
	"/assets/aistudio/Screenshot_20261020-161418_5865d831.png": {
		"type": "image/png",
		"etag": "\"2ad7b-gmKD1RIYQNE22yMCJ7XUzQenn2o\"",
		"mtime": "2026-12-13T04:41:34.228Z",
		"size": 175483,
		"path": "../public/assets/aistudio/Screenshot_20261020-161418_5865d831.png"
	},
	"/assets/aistudio/Screenshot_20261104-181759_40691d15.png": {
		"type": "image/png",
		"etag": "\"176fd-XMhO0bvhibOf9DsC9te6uBRH9W4\"",
		"mtime": "2026-12-13T04:41:34.229Z",
		"size": 95997,
		"path": "../public/assets/aistudio/Screenshot_20261104-181759_40691d15.png"
	},
	"/assets/aistudio/Screenshot_20261124-185234_60db30bc.png": {
		"type": "image/png",
		"etag": "\"1f70a-oX8qGdGPcAA7sYooRrdnWHlaowE\"",
		"mtime": "2026-12-13T04:41:34.230Z",
		"size": 128778,
		"path": "../public/assets/aistudio/Screenshot_20261124-185234_60db30bc.png"
	},
	"/assets/aistudio/Screenshot_20261104-181831_0ee880bf.png": {
		"type": "image/png",
		"etag": "\"56538-B9sE6IET3cdsnUlf6+vS3TnBGYc\"",
		"mtime": "2026-12-13T04:41:34.230Z",
		"size": 353592,
		"path": "../public/assets/aistudio/Screenshot_20261104-181831_0ee880bf.png"
	},
	"/assets/aistudio/Screenshot_20261129-215001_32852c90.png": {
		"type": "image/png",
		"etag": "\"cc58-hGm53aKPTpHdL+vnn5VnRfYCZDg\"",
		"mtime": "2026-12-13T04:41:34.232Z",
		"size": 52312,
		"path": "../public/assets/aistudio/Screenshot_20261129-215001_32852c90.png"
	},
	"/assets/aistudio/Screenshot_20261126-181445_53c6b634.png": {
		"type": "image/png",
		"etag": "\"4d866-AiI5hbsSTo+gfR8uWWLiyo7UiFU\"",
		"mtime": "2026-12-13T04:41:34.231Z",
		"size": 317542,
		"path": "../public/assets/aistudio/Screenshot_20261126-181445_53c6b634.png"
	},
	"/assets/aistudio/Screenshot_20261206-144705_0377e6be.png": {
		"type": "image/png",
		"etag": "\"cc7a-MfmGN2sfXmft0rIS75UZjK3odrI\"",
		"mtime": "2026-12-13T04:41:34.232Z",
		"size": 52346,
		"path": "../public/assets/aistudio/Screenshot_20261206-144705_0377e6be.png"
	},
	"/assets/aistudio/Screenshot_20261126-181453_e39d21cf.png": {
		"type": "image/png",
		"etag": "\"4d339-CpT89lD018EYd4K5vdKV3K6ALfo\"",
		"mtime": "2026-12-13T04:41:34.231Z",
		"size": 316217,
		"path": "../public/assets/aistudio/Screenshot_20261126-181453_e39d21cf.png"
	},
	"/assets/aistudio/Screenshot_20261210-190636_4e080a3c.png": {
		"type": "image/png",
		"etag": "\"20f3f-+zAA8PezEQNb9OxlxQcxdSI9hgI\"",
		"mtime": "2026-12-13T04:41:34.232Z",
		"size": 134975,
		"path": "../public/assets/aistudio/Screenshot_20261210-190636_4e080a3c.png"
	},
	"/assets/aistudio/Wallow_Embroidery_Works_f4d4e2d3.jpeg": {
		"type": "image/jpeg",
		"etag": "\"283a-uy3cQLzpFIw1MwK7j+ePAb+bCVs\"",
		"mtime": "2026-12-13T04:41:34.233Z",
		"size": 10298,
		"path": "../public/assets/aistudio/Wallow_Embroidery_Works_f4d4e2d3.jpeg"
	},
	"/assets/aistudio/Screenshot_20261212-134751_fcb1cb05.png": {
		"type": "image/png",
		"etag": "\"a594-RRFHhw0IkISnUxsbAGMyUDtQkJY\"",
		"mtime": "2026-12-13T04:41:34.232Z",
		"size": 42388,
		"path": "../public/assets/aistudio/Screenshot_20261212-134751_fcb1cb05.png"
	},
	"/assets/aistudio/Screenshot_20261211-180425_508e1beb.png": {
		"type": "image/png",
		"etag": "\"21732-KHUGw5zQc6OJR7v4JnYJAz+5V+k\"",
		"mtime": "2026-12-13T04:41:34.232Z",
		"size": 137010,
		"path": "../public/assets/aistudio/Screenshot_20261211-180425_508e1beb.png"
	},
	"/assets/aistudio/ac4f798a-0217-4617-8c24-4465807754c6_55323599.jpeg": {
		"type": "image/jpeg",
		"etag": "\"33f5-qrRA0RCiDRbEUBRYdhl1h97qicM\"",
		"mtime": "2026-12-13T04:41:34.233Z",
		"size": 13301,
		"path": "../public/assets/aistudio/ac4f798a-0217-4617-8c24-4465807754c6_55323599.jpeg"
	},
	"/assets/aistudio/ae64efba-a20f-455c-9bba-42b8c3dc32f2_1f4325a1.jpeg": {
		"type": "image/jpeg",
		"etag": "\"46fb-QFjIbTn1oW3+7z5cD0P5U1Vrxhk\"",
		"mtime": "2026-12-13T04:41:34.233Z",
		"size": 18171,
		"path": "../public/assets/aistudio/ae64efba-a20f-455c-9bba-42b8c3dc32f2_1f4325a1.jpeg"
	},
	"/assets/aistudio/ce000116f16fee00da523aedb13e3c7e4c0b3eb43e0b6a9667c8b172712348ab_5e627cda.png": {
		"type": "image/png",
		"etag": "\"651c0-9wLed0wzI3BO/ZI6q4jWA9Gmzak\"",
		"mtime": "2026-12-13T04:41:34.233Z",
		"size": 414144,
		"path": "../public/assets/aistudio/ce000116f16fee00da523aedb13e3c7e4c0b3eb43e0b6a9667c8b172712348ab_5e627cda.png"
	},
	"/assets/aistudio/e46ceeb4-9e92-4c59-9007-52f1b4386fa6_03bb210e.jpeg": {
		"type": "image/jpeg",
		"etag": "\"6e1b-m87LvhfcJ5Q7qsGZP3sqODHzJVY\"",
		"mtime": "2026-12-13T04:41:34.234Z",
		"size": 28187,
		"path": "../public/assets/aistudio/e46ceeb4-9e92-4c59-9007-52f1b4386fa6_03bb210e.jpeg"
	},
	"/assets/aistudio/d25a14a3-8088-4e7b-bd34-8f36fb139872_70fc9229.jpeg": {
		"type": "image/jpeg",
		"etag": "\"32b6-ttFHybTSnOQXZ2WFVQJJZwAZ5rk\"",
		"mtime": "2026-12-13T04:41:34.233Z",
		"size": 12982,
		"path": "../public/assets/aistudio/d25a14a3-8088-4e7b-bd34-8f36fb139872_70fc9229.jpeg"
	},
	"/assets/aistudio/e02c67f9-3c68-4849-bd70-4ff6e32ae010_b061ac16.jpeg": {
		"type": "image/jpeg",
		"etag": "\"63ab-+/QR/uR20wmzjLK6tjyTmrnroSI\"",
		"mtime": "2026-12-13T04:41:34.233Z",
		"size": 25515,
		"path": "../public/assets/aistudio/e02c67f9-3c68-4849-bd70-4ff6e32ae010_b061ac16.jpeg"
	},
	"/assets/aistudio/edf275d9-0ead-401d-a7c6-0eb440bd52d4_25e1df08.jpeg": {
		"type": "image/jpeg",
		"etag": "\"1e13-shPwyjUYw64NNkGKb7+g/cXyBVM\"",
		"mtime": "2026-12-13T04:41:34.234Z",
		"size": 7699,
		"path": "../public/assets/aistudio/edf275d9-0ead-401d-a7c6-0eb440bd52d4_25e1df08.jpeg"
	},
	"/assets/aistudio/file_00000000c5b48212b039f3ae2ab1374a_18a294c5.jpg": {
		"type": "image/jpeg",
		"etag": "\"1d406-FOgjqhkPCi58ZnWNTJ/iydLJc+g\"",
		"mtime": "2026-12-13T04:41:34.244Z",
		"size": 119814,
		"path": "../public/assets/aistudio/file_00000000c5b48212b039f3ae2ab1374a_18a294c5.jpg"
	},
	"/assets/aistudio/image_d9bf2f21.png": {
		"type": "image/png",
		"etag": "\"1b0d7-PhxPeLq+Xm33GBBU5qqMcEIGhcQ\"",
		"mtime": "2026-12-13T04:41:34.244Z",
		"size": 110807,
		"path": "../public/assets/aistudio/image_d9bf2f21.png"
	},
	"/assets/aistudio/edb8a76c-a6cb-4081-96b6-51fbd4d1850d_04338acd.jpeg": {
		"type": "image/jpeg",
		"etag": "\"2a68-XuKpwqXcwfNPe/RE2p8/c3oIb6Q\"",
		"mtime": "2026-12-13T04:41:34.234Z",
		"size": 10856,
		"path": "../public/assets/aistudio/edb8a76c-a6cb-4081-96b6-51fbd4d1850d_04338acd.jpeg"
	},
	"/assets/aistudio/file_000000003b7c81fdb3b256a6d075cf2d_c9705c93.png": {
		"type": "image/png",
		"etag": "\"16bada-5Ly3gx7MRySrP0SkWmDv+xLsiog\"",
		"mtime": "2026-12-13T04:41:34.241Z",
		"size": 1489626,
		"path": "../public/assets/aistudio/file_000000003b7c81fdb3b256a6d075cf2d_c9705c93.png"
	},
	"/assets/aistudio/file_00000000b144820bbbd8520df41beefe_b9914c8e.png": {
		"type": "image/png",
		"etag": "\"178e37-hD0cVdyBwTfySmv9r+fKlacJXPw\"",
		"mtime": "2026-12-13T04:41:34.242Z",
		"size": 1543735,
		"path": "../public/assets/aistudio/file_00000000b144820bbbd8520df41beefe_b9914c8e.png"
	},
	"/assets/aistudio/file_00000000051881f5a072698af6853c59_14f8d86d.png": {
		"type": "image/png",
		"etag": "\"1778ad-eGe0NhquQsynFBGdv5ty7qT4J7k\"",
		"mtime": "2026-12-13T04:41:34.244Z",
		"size": 1538221,
		"path": "../public/assets/aistudio/file_00000000051881f5a072698af6853c59_14f8d86d.png"
	},
	"/assets/aistudio/file_00000000b20c81f4b433581b3ad5f335_58de1c52.png": {
		"type": "image/png",
		"etag": "\"180f43-jg88+CaQCeQPW+qIGxUvQYpyhbE\"",
		"mtime": "2026-12-13T04:41:34.248Z",
		"size": 1576771,
		"path": "../public/assets/aistudio/file_00000000b20c81f4b433581b3ad5f335_58de1c52.png"
	},
	"/assets/aistudio/0529_final_c7884918.gif": {
		"type": "image/gif",
		"etag": "\"183742f-nqIno7d9RCB1afSeZdm/lFtSp5c\"",
		"mtime": "2026-12-13T04:41:34.254Z",
		"size": 25392175,
		"path": "../public/assets/aistudio/0529_final_c7884918.gif"
	}
};
// #nitro/virtual/public-assets-node
function readAsset(id) {
	const serverDir = dirname(fileURLToPath(globalThis.__nitro_main__));
	return promises.readFile(resolve(serverDir, public_assets_data_default[id].path));
}
// #nitro/virtual/public-assets
var publicAssetBases = {};
function isPublicAssetURL(id = "") {
	if (public_assets_data_default[id]) return true;
	for (const base in publicAssetBases) if (id.startsWith(base)) return true;
	return false;
}
function getAsset(id) {
	return public_assets_data_default[id];
}
// node_modules/nitro/dist/runtime/internal/static.mjs
var METHODS = /* @__PURE__ */ new Set(["HEAD", "GET"]);
var EncodingMap = {
	gzip: ".gz",
	br: ".br",
	zstd: ".zst"
};
var static_default = defineHandler((event) => {
	if (event.req.method && !METHODS.has(event.req.method)) return;
	let id = decodePath(withLeadingSlash(withoutTrailingSlash(event.url.pathname)));
	let asset;
	const encodings = [...(event.req.headers.get("accept-encoding") || "").split(",").map((e) => EncodingMap[e.trim()]).filter(Boolean).sort(), ""];
	for (const encoding of encodings) for (const _id of [id + encoding, joinURL(id, "index.html" + encoding)]) {
		const _asset = getAsset(_id);
		if (_asset) {
			asset = _asset;
			id = _id;
			break;
		}
	}
	if (!asset) {
		if (isPublicAssetURL(id)) {
			event.res.headers.delete("Cache-Control");
			throw new HTTPError({ status: 404 });
		}
		return;
	}
	if (encodings.length > 1) event.res.headers.append("Vary", "Accept-Encoding");
	if (event.req.headers.get("if-none-match") === asset.etag) {
		event.res.status = 304;
		event.res.statusText = "Not Modified";
		return "";
	}
	const ifModifiedSinceH = event.req.headers.get("if-modified-since");
	const mtimeDate = new Date(asset.mtime);
	if (ifModifiedSinceH && asset.mtime && new Date(ifModifiedSinceH) >= mtimeDate) {
		event.res.status = 304;
		event.res.statusText = "Not Modified";
		return "";
	}
	if (asset.type) event.res.headers.set("Content-Type", asset.type);
	if (asset.etag && !event.res.headers.has("ETag")) event.res.headers.set("ETag", asset.etag);
	if (asset.mtime && !event.res.headers.has("Last-Modified")) event.res.headers.set("Last-Modified", mtimeDate.toUTCString());
	if (asset.encoding && !event.res.headers.has("Content-Encoding")) event.res.headers.set("Content-Encoding", asset.encoding);
	if (asset.size > 0 && !event.res.headers.has("Content-Length")) event.res.headers.set("Content-Length", asset.size.toString());
	return readAsset(id);
});
// #nitro/virtual/routing
var findRouteRules = /* @__PURE__ */ (() => {
	const $0 = [{
		name: "headers",
		route: "/assets/**",
		handler: headers,
		options: { "cache-control": "public, max-age=31536000, immutable" }
	}];
	return (m, p) => {
		let r = [];
		if (p.charCodeAt(p.length - 1) === 47) p = p.slice(0, -1) || "/";
		let s = p.split("/");
		if (s.length > 1) {
			if (s[1] === "assets") r.unshift({
				data: $0,
				params: { "_": s.slice(2).join("/") }
			});
		}
		return r;
	};
})();
var _lazy_vcumPg = defineLazyEventHandler(() => import("./_routes/[...].mjs"));
var findRoute = /* @__PURE__ */ (() => {
	const data = {
		route: "/**",
		handler: _lazy_vcumPg
	};
	return ((_m, p) => {
		return {
			data,
			params: { "_": p.slice(1) }
		};
	});
})();
var globalMiddleware = [toEventHandler(static_default)].filter(Boolean);
// node_modules/nitro/dist/runtime/internal/error/prod.mjs
var errorHandler = (error, event) => {
	const res = defaultHandler(error, event);
	return new NodeResponse(typeof res.body === "string" ? res.body : JSON.stringify(res.body, null, 2), res);
};
function defaultHandler(error, event) {
	const unhandled = error.unhandled ?? !HTTPError.isError(error);
	const { status = 500, statusText = "" } = unhandled ? {} : error;
	if (status === 404) {
		const url = event.url || new URL(event.req.url);
		const baseURL = "/";
		if (/^\/[^/]/.test(baseURL) && !url.pathname.startsWith(baseURL)) return {
			status: 302,
			headers: new Headers({ location: `${baseURL}${url.pathname.slice(1)}${url.search}` })
		};
	}
	const headers = new Headers(unhandled ? {} : error.headers);
	headers.set("content-type", "application/json; charset=utf-8");
	return {
		status,
		statusText,
		headers,
		body: {
			error: true,
			...unhandled ? {
				status,
				unhandled: true
			} : typeof error.toJSON === "function" ? error.toJSON() : {
				status,
				statusText,
				message: error.message
			}
		}
	};
}
// #nitro/virtual/error-handler
var errorHandlers = [errorHandler];
async function error_handler_default(error, event) {
	for (const handler of errorHandlers) try {
		const response = await handler(error, event, { defaultHandler });
		if (response) return response;
	} catch (error) {
		console.error(error);
	}
}
// #nitro/virtual/app
function createNitroApp() {
	const captureError = (error, errorCtx) => {
		if (errorCtx?.event) {
			const errors = errorCtx.event.req.context?.nitro?.errors;
			if (errors) errors.push({
				error,
				context: errorCtx
			});
		}
	};
	const h3App = createH3App({ onError(error, event) {
		return error_handler_default(error, event);
	} });
	let appHandler = (req) => {
		req.context ||= {};
		req.context.nitro = req.context.nitro || { errors: [] };
		return h3App.fetch(req);
	};
	return {
		fetch: appHandler,
		h3: h3App,
		hooks: void 0,
		captureError
	};
}
function createH3App(config) {
	const h3App = new H3Core(config);
	h3App["~findRoute"] = (event) => findRoute(event.req.method, event.url.pathname);
	h3App["~middleware"].push(...globalMiddleware);
	h3App["~getMiddleware"] = (event, route) => {
		const pathname = event.url.pathname;
		const method = event.req.method;
		const middleware = [];
		const routeRules = getRouteRules(method, pathname);
		event.context.routeRules = routeRules?.routeRules;
		if (routeRules?.routeRuleMiddleware.length) middleware.push(...routeRules.routeRuleMiddleware);
		middleware.push(...h3App["~middleware"]);
		if (route?.data?.middleware?.length) middleware.push(...route.data.middleware);
		return middleware;
	};
	return h3App;
}
// node_modules/nitro/dist/runtime/internal/app.mjs
var APP_ID = "default";
function useNitroApp() {
	let instance = useNitroApp._instance;
	if (instance) return instance;
	instance = useNitroApp._instance = createNitroApp();
	globalThis.__nitro__ = globalThis.__nitro__ || {};
	globalThis.__nitro__[APP_ID] = instance;
	return instance;
}
function getRouteRules(method, pathname) {
	const m = findRouteRules(method, pathname);
	if (!m?.length) return { routeRuleMiddleware: [] };
	const routeRules = {};
	for (const layer of m) for (const rule of layer.data) {
		const currentRule = routeRules[rule.name];
		if (currentRule) {
			if (rule.options === false) {
				delete routeRules[rule.name];
				continue;
			}
			if (typeof currentRule.options === "object" && typeof rule.options === "object") currentRule.options = {
				...currentRule.options,
				...rule.options
			};
			else currentRule.options = rule.options;
			currentRule.route = rule.route;
			currentRule.params = {
				...currentRule.params,
				...layer.params
			};
		} else if (rule.options !== false) routeRules[rule.name] = {
			...rule,
			params: layer.params
		};
	}
	const middleware = [];
	const orderedRules = Object.values(routeRules).sort((a, b) => (a.handler?.order || 0) - (b.handler?.order || 0));
	for (const rule of orderedRules) {
		if (rule.options === false || !rule.handler) continue;
		middleware.push(rule.handler(rule));
	}
	return {
		routeRules,
		routeRuleMiddleware: middleware
	};
}
// node_modules/nitro/dist/runtime/internal/error/hooks.mjs
function _captureError(error, type) {
	console.error(`[${type}]`, error);
	useNitroApp().captureError?.(error, { tags: [type] });
}
function trapUnhandledErrors() {
	process.on("unhandledRejection", (error) => _captureError(error, "unhandledRejection"));
	process.on("uncaughtException", (error) => _captureError(error, "uncaughtException"));
}
// #nitro/virtual/tracing
var tracingSrvxPlugins = [];
// node_modules/nitro/dist/presets/node/runtime/node-server.mjs
var _parsedPort = Number.parseInt(process.env.NITRO_PORT ?? process.env.PORT ?? "");
var port = Number.isNaN(_parsedPort) ? 3e3 : _parsedPort;
var host = process.env.NITRO_HOST || process.env.HOST;
var cert = process.env.NITRO_SSL_CERT;
var key = process.env.NITRO_SSL_KEY;
var nitroApp = useNitroApp();
serve({
	port,
	hostname: host,
	tls: cert && key ? {
		cert,
		key
	} : void 0,
	fetch: nitroApp.fetch,
	plugins: [...tracingSrvxPlugins]
});
trapUnhandledErrors();
var node_server_default = {};
export { node_server_default as default };
