globalThis.__nitro_main__ = import.meta.url;
import { n as serve, t as NodeResponse } from "./_libs/srvx.mjs";
import { a as HTTPError, i as toEventHandler, n as defineHandler, r as defineLazyEventHandler, t as H3Core } from "./_libs/h3+rou3+srvx.mjs";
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
		"mtime": "2026-12-02T11:47:51.488Z",
		"size": 62243,
		"path": "../public/apple-touch-icon.png"
	},
	"/favicon.ico": {
		"type": "image/vnd.microsoft.icon",
		"etag": "\"15f61-j9NEW3mJXxKrRcAq+fCoY9CzrRk\"",
		"mtime": "2026-12-02T11:47:51.487Z",
		"size": 89953,
		"path": "../public/favicon.ico"
	},
	"/manifest.webmanifest": {
		"type": "application/manifest+json",
		"etag": "\"22a-X7YT9kXWfDzvq+L8oodOAVfUAWs\"",
		"mtime": "2026-12-02T11:47:20.518Z",
		"size": 554,
		"path": "../public/manifest.webmanifest"
	},
	"/pwa-192x192.png": {
		"type": "image/png",
		"etag": "\"75ed-TV1t2iHlHML945xSYeEmOM7WOwE\"",
		"mtime": "2026-12-02T11:47:51.488Z",
		"size": 30189,
		"path": "../public/pwa-192x192.png"
	},
	"/pwa-512x512.png": {
		"type": "image/png",
		"etag": "\"22e3b-Jy+XLAPTBzmt+f9q7OdRwkVrh+U\"",
		"mtime": "2026-12-02T11:47:51.487Z",
		"size": 142907,
		"path": "../public/pwa-512x512.png"
	},
	"/pwa-maskable-512x512.png": {
		"type": "image/png",
		"etag": "\"4af34-pkLJTk1fJaJ5PKnsqKitjF4AxHk\"",
		"mtime": "2026-12-02T11:47:51.488Z",
		"size": 306996,
		"path": "../public/pwa-maskable-512x512.png"
	},
	"/robots.txt": {
		"type": "text/plain; charset=utf-8",
		"etag": "\"17-ZZkCVrbr4BSdjt/K43J0tq8+Qq4\"",
		"mtime": "2026-12-02T11:47:51.488Z",
		"size": 23,
		"path": "../public/robots.txt"
	},
	"/assets/__vite-browser-external-CqB3KGRD.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"109-iOzaaQOCIFZm+tMNUMD/83LKpQY\"",
		"mtime": "2026-12-02T11:47:20.513Z",
		"size": 265,
		"path": "../public/assets/__vite-browser-external-CqB3KGRD.js"
	},
	"/assets/auth-BWBSedoN.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"d171-JToJ39B+1aYG3GpCXlkBkjOyjrc\"",
		"mtime": "2026-12-02T11:47:20.513Z",
		"size": 53617,
		"path": "../public/assets/auth-BWBSedoN.js"
	},
	"/assets/book-open-C0oHCx-q.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"205-ryB66H+dICRNC7AKQ0La/N5gZN0\"",
		"mtime": "2026-12-02T11:47:20.513Z",
		"size": 517,
		"path": "../public/assets/book-open-C0oHCx-q.js"
	},
	"/assets/bot-ByqIfbxi.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"27a-kDGud1GWwX3OGSn/fwjcgHmCcXM\"",
		"mtime": "2026-12-02T11:47:20.513Z",
		"size": 634,
		"path": "../public/assets/bot-ByqIfbxi.js"
	},
	"/assets/arrow-right-D6AHw5pJ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"197-2sNzniYkGggM5GZhYzQTKaOeulI\"",
		"mtime": "2026-12-02T11:47:20.513Z",
		"size": 407,
		"path": "../public/assets/arrow-right-D6AHw5pJ.js"
	},
	"/assets/autonomous-task-store-XuKRoabP.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"a2bd-supMn4h5yam34tnWvSrIF0WGA9s\"",
		"mtime": "2026-12-02T11:47:20.513Z",
		"size": 41661,
		"path": "../public/assets/autonomous-task-store-XuKRoabP.js"
	},
	"/assets/chat-DUHrKNwx.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"15d35-/OygOHmNzIRXhN7zDNKqlcABlnw\"",
		"mtime": "2026-12-02T11:47:20.514Z",
		"size": 89397,
		"path": "../public/assets/chat-DUHrKNwx.js"
	},
	"/assets/app-logos-DAjWSDsn.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"8ae9-W3SpS7NteIoJpd4WuVAFNMxlCXs\"",
		"mtime": "2026-12-02T11:47:20.513Z",
		"size": 35561,
		"path": "../public/assets/app-logos-DAjWSDsn.js"
	},
	"/assets/chevron-right-DoV0KqwN.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"16f-i+ZAr8gnTY/XXYKFlhp9Ek5xpeU\"",
		"mtime": "2026-12-02T11:47:20.514Z",
		"size": 367,
		"path": "../public/assets/chevron-right-DoV0KqwN.js"
	},
	"/app-logo.png": {
		"type": "image/png",
		"etag": "\"db452-/ljTNxwAA5laZgWkaJZmGOMEjQ4\"",
		"mtime": "2026-12-02T11:47:51.489Z",
		"size": 898130,
		"path": "../public/app-logo.png"
	},
	"/assets/base-path-guZXxoQf.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"88b-4E86PgjA+buJrnyyJSOrtrHAzLc\"",
		"mtime": "2026-12-02T11:47:20.513Z",
		"size": 2187,
		"path": "../public/assets/base-path-guZXxoQf.js"
	},
	"/assets/chat._threadId-BVOozsrX.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"5c92d-4LZ+lFDlZMwH3LWlrxwmr1JlTyY\"",
		"mtime": "2026-12-02T11:47:20.514Z",
		"size": 379181,
		"path": "../public/assets/chat._threadId-BVOozsrX.js"
	},
	"/favicon.png": {
		"type": "image/png",
		"etag": "\"db452-/ljTNxwAA5laZgWkaJZmGOMEjQ4\"",
		"mtime": "2026-12-02T11:47:51.487Z",
		"size": 898130,
		"path": "../public/favicon.png"
	},
	"/logo.jpeg": {
		"type": "image/jpeg",
		"etag": "\"db452-/ljTNxwAA5laZgWkaJZmGOMEjQ4\"",
		"mtime": "2026-12-02T11:47:51.488Z",
		"size": 898130,
		"path": "../public/logo.jpeg"
	},
	"/assets/chevron-down-_d1NYN7C.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"16b-2tkxtClXbgtTyExP8mjlbAnSsJk\"",
		"mtime": "2026-12-02T11:47:20.514Z",
		"size": 363,
		"path": "../public/assets/chevron-down-_d1NYN7C.js"
	},
	"/logo.png": {
		"type": "image/png",
		"etag": "\"db452-/ljTNxwAA5laZgWkaJZmGOMEjQ4\"",
		"mtime": "2026-12-02T11:47:51.486Z",
		"size": 898130,
		"path": "../public/logo.png"
	},
	"/assets/build-CxxhHOQO.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"81fd7-sBjcn8l924OkLJDi+IK7t7Ol5Nw\"",
		"mtime": "2026-12-02T11:47:20.514Z",
		"size": 532439,
		"path": "../public/assets/build-CxxhHOQO.js"
	},
	"/assets/chat.index-DdcWKW4N.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1b4-qF4ltefM55QanKoOUkxZRCN3E/M\"",
		"mtime": "2026-12-02T11:47:20.514Z",
		"size": 436,
		"path": "../public/assets/chat.index-DdcWKW4N.js"
	},
	"/assets/circle-alert-B5CH0e0V.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"225-79ztOnIRDYwZ0cdRlTm0m7Lk2S0\"",
		"mtime": "2026-12-02T11:47:20.514Z",
		"size": 549,
		"path": "../public/assets/circle-alert-B5CH0e0V.js"
	},
	"/assets/code-xml-CcJ_69tQ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1d3-0zg3uxlGZsbucoibQ8Xwi/LWphg\"",
		"mtime": "2026-12-02T11:47:20.514Z",
		"size": 467,
		"path": "../public/assets/code-xml-CcJ_69tQ.js"
	},
	"/assets/cowork-BQvbimlr.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"21a-A6T0ocKpaeVYyVEGmFlSF6UtT7I\"",
		"mtime": "2026-12-02T11:47:20.514Z",
		"size": 538,
		"path": "../public/assets/cowork-BQvbimlr.js"
	},
	"/assets/cpu-BcPMGZrI.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"42c-QHxcoy/7Cl8Sx+hnfrTLaCa6sic\"",
		"mtime": "2026-12-02T11:47:20.514Z",
		"size": 1068,
		"path": "../public/assets/cpu-BcPMGZrI.js"
	},
	"/assets/custom-ai-theme-C6WlpgxN.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2f87-NCAutXYq2NqgaaAg85mz/Ilo3FY\"",
		"mtime": "2026-12-02T11:47:20.514Z",
		"size": 12167,
		"path": "../public/assets/custom-ai-theme-C6WlpgxN.js"
	},
	"/assets/ellipsis-DVzgfLzh.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1ff-oWxjEdxQZQEZvkbjYJkLtkH46K8\"",
		"mtime": "2026-12-02T11:47:20.514Z",
		"size": 511,
		"path": "../public/assets/ellipsis-DVzgfLzh.js"
	},
	"/assets/feature-nav-bar-B7VXpF9m.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"d5d-HK+qo3jUn6yEFN3LyXaA2s5sCDw\"",
		"mtime": "2026-12-02T11:47:20.514Z",
		"size": 3421,
		"path": "../public/assets/feature-nav-bar-B7VXpF9m.js"
	},
	"/assets/file-code-corner-DGtgsys1.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"286-7/dx1dtm4IYZts8LIFjIb50ZSEg\"",
		"mtime": "2026-12-02T11:47:20.514Z",
		"size": 646,
		"path": "../public/assets/file-code-corner-DGtgsys1.js"
	},
	"/assets/file-text-Qrg5Rd_E.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2a0-1eZDjAbfIUjnj0bkfkrWpGAko3g\"",
		"mtime": "2026-12-02T11:47:20.514Z",
		"size": 672,
		"path": "../public/assets/file-text-Qrg5Rd_E.js"
	},
	"/assets/firebase-BxXcowVJ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"43d5a-ktCOJ0MEa3kwulI8F1svz6vlyEQ\"",
		"mtime": "2026-12-02T11:47:20.515Z",
		"size": 277850,
		"path": "../public/assets/firebase-BxXcowVJ.js"
	},
	"/assets/google-auth-DTz2Nok8.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"4eb7-AVuiDklbqUb752ciDCSNceMxAuI\"",
		"mtime": "2026-12-02T11:47:20.515Z",
		"size": 20151,
		"path": "../public/assets/google-auth-DTz2Nok8.js"
	},
	"/assets/image-compressor-sQOMgKvK.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1150-yzYrf9+HLesVPeVjfBYhaVzPaNw\"",
		"mtime": "2026-12-02T11:47:20.515Z",
		"size": 4432,
		"path": "../public/assets/image-compressor-sQOMgKvK.js"
	},
	"/assets/folder-up-D8Do6CSm.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"23b-Kn+Af8ISYEGVk4f8D7yfQVKqbbQ\"",
		"mtime": "2026-12-02T11:47:20.515Z",
		"size": 571,
		"path": "../public/assets/folder-up-D8Do6CSm.js"
	},
	"/assets/history-DHKb1bjf.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1f0-5GU2KM0L9bbmyaZXciodL+kqcMU\"",
		"mtime": "2026-12-02T11:47:20.515Z",
		"size": 496,
		"path": "../public/assets/history-DHKb1bjf.js"
	},
	"/assets/jsx-runtime-iS9gvXLo.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"560-gLeE3f14nMKKr156dNrVAbWzpTY\"",
		"mtime": "2026-12-02T11:47:20.515Z",
		"size": 1376,
		"path": "../public/assets/jsx-runtime-iS9gvXLo.js"
	},
	"/assets/jszip.min-DZb029Zj.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"21365-R/JBJcjTS1hhV5UcQ6NoSwwEwak\"",
		"mtime": "2026-12-02T11:47:20.516Z",
		"size": 136037,
		"path": "../public/assets/jszip.min-DZb029Zj.js"
	},
	"/assets/layout-grid-DOX8tird.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2b0-o1KNZZwe+CpXHZg7Kfc6yj2ygRI\"",
		"mtime": "2026-12-02T11:47:20.516Z",
		"size": 688,
		"path": "../public/assets/layout-grid-DOX8tird.js"
	},
	"/assets/link-2-Ly1pb3kz.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1fd-ieJN0uXOOvh8/oFsduo7o01MkV8\"",
		"mtime": "2026-12-02T11:47:20.516Z",
		"size": 509,
		"path": "../public/assets/link-2-Ly1pb3kz.js"
	},
	"/assets/link-ysFiM28q.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"29c1-w9nT0vPFmVszDZvgBJMxJr6htpA\"",
		"mtime": "2026-12-02T11:47:20.516Z",
		"size": 10689,
		"path": "../public/assets/link-ysFiM28q.js"
	},
	"/assets/mail-QF_S22ue.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1c7-rfDjABLhoUFGAOphmp2mAXpzpdc\"",
		"mtime": "2026-12-02T11:47:20.516Z",
		"size": 455,
		"path": "../public/assets/mail-QF_S22ue.js"
	},
	"/assets/otp-verification-BCGdc91Q.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"3269-NR9euI+a3/sU+ARh698C6WyZJ4w\"",
		"mtime": "2026-12-02T11:47:20.516Z",
		"size": 12905,
		"path": "../public/assets/otp-verification-BCGdc91Q.js"
	},
	"/assets/matchContext-D3lbUSwZ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"22825-/ZnAuUnbSxncG3CAXUUVPMUwodA\"",
		"mtime": "2026-12-02T11:47:20.516Z",
		"size": 141349,
		"path": "../public/assets/matchContext-D3lbUSwZ.js"
	},
	"/assets/mic-BNBX-fc2.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1f6-4/V993YpsWRMWfFxEmsjwZHxQ0s\"",
		"mtime": "2026-12-02T11:47:20.516Z",
		"size": 502,
		"path": "../public/assets/mic-BNBX-fc2.js"
	},
	"/assets/index.esm-DjiMhcKy.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"104ab4-4N2vB3Hvx0pJxz0jRomTIlMCsh0\"",
		"mtime": "2026-12-02T11:47:20.515Z",
		"size": 1067700,
		"path": "../public/assets/index.esm-DjiMhcKy.js"
	},
	"/assets/pen-tool-tDK691P6.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2ef-U4tIZrdj47ia+8qWoy/RmkJiFFY\"",
		"mtime": "2026-12-02T11:47:20.516Z",
		"size": 751,
		"path": "../public/assets/pen-tool-tDK691P6.js"
	},
	"/assets/pencil-BQ_8gpZ8.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1fe-YYJd09grLWvNUebxNx3JTIznJiQ\"",
		"mtime": "2026-12-02T11:47:20.516Z",
		"size": 510,
		"path": "../public/assets/pencil-BQ_8gpZ8.js"
	},
	"/assets/plugins-Odi8ar-m.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"21d-9f2m8WU3a1ty64mAqCEY8zrxsAQ\"",
		"mtime": "2026-12-02T11:47:20.516Z",
		"size": 541,
		"path": "../public/assets/plugins-Odi8ar-m.js"
	},
	"/assets/presentations-store-C_j52p-z.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"b82b-dpuQ/lYUPlLK0TK3Pw8MSgtgd54\"",
		"mtime": "2026-12-02T11:47:20.516Z",
		"size": 47147,
		"path": "../public/assets/presentations-store-C_j52p-z.js"
	},
	"/assets/presentations._id-Bff5EPXT.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"24adc-IkWgD+gmQz2Un8M8Wnof4qO5KUw\"",
		"mtime": "2026-12-02T11:47:20.516Z",
		"size": 150236,
		"path": "../public/assets/presentations._id-Bff5EPXT.js"
	},
	"/assets/presentations.index-B4lHve64.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"c831-QWK2TBM5Sopx1UaDHrdV/2FGols\"",
		"mtime": "2026-12-02T11:47:20.517Z",
		"size": 51249,
		"path": "../public/assets/presentations.index-B4lHve64.js"
	},
	"/assets/projects-store-DoYG3qOZ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"55de-NggCIgmMXsuTzTxzSgKfO91KVQs\"",
		"mtime": "2026-12-02T11:47:20.517Z",
		"size": 21982,
		"path": "../public/assets/projects-store-DoYG3qOZ.js"
	},
	"/assets/presentations-hfwM_XpD.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"169-0XigcRMHu+1tE3x9OvlfRLAnUac\"",
		"mtime": "2026-12-02T11:47:20.516Z",
		"size": 361,
		"path": "../public/assets/presentations-hfwM_XpD.js"
	},
	"/assets/pptxgen.es-De4HKM02.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"617d2-cceP+sn2jF+zjo0d4XIuJA5a7yM\"",
		"mtime": "2026-12-02T11:47:20.516Z",
		"size": 399314,
		"path": "../public/assets/pptxgen.es-De4HKM02.js"
	},
	"/assets/projects.new-d1uWRvmR.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"24b9-zI6qPYQDA7YdAWmAzILGYP/JxyQ\"",
		"mtime": "2026-12-02T11:47:20.517Z",
		"size": 9401,
		"path": "../public/assets/projects.new-d1uWRvmR.js"
	},
	"/assets/projects.index-DTsA0n-p.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"4a63-JmeitfIcKv1ltqzU+YKOsI54wt8\"",
		"mtime": "2026-12-02T11:47:20.517Z",
		"size": 19043,
		"path": "../public/assets/projects.index-DTsA0n-p.js"
	},
	"/assets/pwa-install-card-B58KEmUp.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"29c0-ypxxe1Y+Wlj9dZcr67k2ocSnEK8\"",
		"mtime": "2026-12-02T11:47:20.517Z",
		"size": 10688,
		"path": "../public/assets/pwa-install-card-B58KEmUp.js"
	},
	"/assets/qss-yFxEOVVl.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1082-U7yYXo2a2GqJ+0Q40yM8aMvlxx0\"",
		"mtime": "2026-12-02T11:47:20.517Z",
		"size": 4226,
		"path": "../public/assets/qss-yFxEOVVl.js"
	},
	"/assets/reset-password-B8K1Fneb.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"4757-AezNVUlXhKZPyI9TS12y/8D1Suo\"",
		"mtime": "2026-12-02T11:47:20.517Z",
		"size": 18263,
		"path": "../public/assets/reset-password-B8K1Fneb.js"
	},
	"/assets/research-BivzJ9h2.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"dbb2-7a++5ZPrtv+325rzk50+/MzVtHQ\"",
		"mtime": "2026-12-02T11:47:20.517Z",
		"size": 56242,
		"path": "../public/assets/research-BivzJ9h2.js"
	},
	"/assets/rolldown-runtime-BtDSRbSq.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"7a2-PBLYHDQdGzIowd/h9IEePefl9Yc\"",
		"mtime": "2026-12-02T11:47:20.517Z",
		"size": 1954,
		"path": "../public/assets/rolldown-runtime-BtDSRbSq.js"
	},
	"/assets/route-BB01pyBY.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"cc9-s+Yb6egVueLoyWiLV/KDeeFqfM4\"",
		"mtime": "2026-12-02T11:47:20.517Z",
		"size": 3273,
		"path": "../public/assets/route-BB01pyBY.js"
	},
	"/assets/rich-message-BV7lD9bu.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"18087-1e4oSYFuUrqid+lYgGOeOdk4D88\"",
		"mtime": "2026-12-02T11:47:20.517Z",
		"size": 98439,
		"path": "../public/assets/rich-message-BV7lD9bu.js"
	},
	"/assets/index-CLPoAEha.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"24b2ea-WetjTAKwShjlwnJPmCESv5SHnWA\"",
		"mtime": "2026-12-02T11:47:20.513Z",
		"size": 2405098,
		"path": "../public/assets/index-CLPoAEha.js"
	},
	"/assets/search-pSIimIH3.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"19e-IWHHMSAgrmQd15dwMmoPgK4YgAo\"",
		"mtime": "2026-12-02T11:47:20.517Z",
		"size": 414,
		"path": "../public/assets/search-pSIimIH3.js"
	},
	"/assets/projects._projectId-FtQUWWeQ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"16e07-Kgnj37UpgM8CKSPPtI8FTOe2/L0\"",
		"mtime": "2026-12-02T11:47:20.517Z",
		"size": 93703,
		"path": "../public/assets/projects._projectId-FtQUWWeQ.js"
	},
	"/assets/routes-un5kVFHy.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"5ff-VmUdwFIphC7u9skFjRvoUSIEuIY\"",
		"mtime": "2026-12-02T11:47:20.517Z",
		"size": 1535,
		"path": "../public/assets/routes-un5kVFHy.js"
	},
	"/assets/settings-CNXVKLRo.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2db-Aoswo1UqcMLQtn6LtpZqxzDfmL4\"",
		"mtime": "2026-12-02T11:47:20.517Z",
		"size": 731,
		"path": "../public/assets/settings-CNXVKLRo.js"
	},
	"/assets/share-presentation-modal-BIqvrAJx.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"5021-OS8GXhk3Ck5qI1QuBuRBZuDh4Rk\"",
		"mtime": "2026-12-02T11:47:20.517Z",
		"size": 20513,
		"path": "../public/assets/share-presentation-modal-BIqvrAJx.js"
	},
	"/assets/sliders-vertical-v0Bwf3Cq.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"7d20-Tpev5J4MA/RuBsAaiyhFWOnl9+s\"",
		"mtime": "2026-12-02T11:47:20.517Z",
		"size": 32032,
		"path": "../public/assets/sliders-vertical-v0Bwf3Cq.js"
	},
	"/assets/upload-BYDRMszt.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1e7-4Xlrbt8/iCCPJNvK9Wgj0y8gmy0\"",
		"mtime": "2026-12-02T11:47:20.518Z",
		"size": 487,
		"path": "../public/assets/upload-BYDRMszt.js"
	},
	"/assets/useMatch-BmcRdbXR.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"630-NMylC7KZRo49i0T6Wf+L6zd+YZY\"",
		"mtime": "2026-12-02T11:47:20.518Z",
		"size": 1584,
		"path": "../public/assets/useMatch-BmcRdbXR.js"
	},
	"/assets/styles-CqAgozfU.css": {
		"type": "text/css; charset=utf-8",
		"etag": "\"5d057-ygHI8n+bAuWg75qMb9HCXsxX94Q\"",
		"mtime": "2026-12-02T11:47:20.518Z",
		"size": 381015,
		"path": "../public/assets/styles-CqAgozfU.css"
	},
	"/assets/useRouter-C_YJGQG8.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"4370-Ut8/yHULk6Of+DC2Fsv6blFNpyI\"",
		"mtime": "2026-12-02T11:47:20.518Z",
		"size": 17264,
		"path": "../public/assets/useRouter-C_YJGQG8.js"
	},
	"/assets/square-DwCSVTqy.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2a4-KkQbUFW5CO3LK6i1+qJSV0Cc+lo\"",
		"mtime": "2026-12-02T11:47:20.517Z",
		"size": 676,
		"path": "../public/assets/square-DwCSVTqy.js"
	},
	"/assets/useRouterState-U2mbhEKz.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"401-lEhRAHZ/mpv6jMqe4Djtb+LiVaI\"",
		"mtime": "2026-12-02T11:47:20.518Z",
		"size": 1025,
		"path": "../public/assets/useRouterState-U2mbhEKz.js"
	},
	"/assets/useSelector-EIN_0adh.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"193d-HRec7Hj/gtd01kwrLTRoI2juVmE\"",
		"mtime": "2026-12-02T11:47:20.518Z",
		"size": 6461,
		"path": "../public/assets/useSelector-EIN_0adh.js"
	},
	"/assets/user-session-BtXpMigD.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1d2b-bpzhYBoRwWv8cKnnpag2Y0EpfWU\"",
		"mtime": "2026-12-02T11:47:20.518Z",
		"size": 7467,
		"path": "../public/assets/user-session-BtXpMigD.js"
	},
	"/assets/shared._projectId-io_B4Eqv.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"3c22-yYzwQju1Qd4AydAP+C9kHGelSuk\"",
		"mtime": "2026-12-02T11:47:20.517Z",
		"size": 15394,
		"path": "../public/assets/shared._projectId-io_B4Eqv.js"
	},
	"/assets/users-MMwbC-DH.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"246-by8naUSqWgifO/MzIKjHhwrVZ0Q\"",
		"mtime": "2026-12-02T11:47:20.518Z",
		"size": 582,
		"path": "../public/assets/users-MMwbC-DH.js"
	},
	"/assets/video-ilEiEBSm.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"33f-b4r2PXQw5GH80mAIjgu+4yI1hFA\"",
		"mtime": "2026-12-02T11:47:20.518Z",
		"size": 831,
		"path": "../public/assets/video-ilEiEBSm.js"
	},
	"/assets/volume-2-pqrvV2He.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"42a-OVOTj+JlEltxPY2bAfDMD3uocic\"",
		"mtime": "2026-12-02T11:47:20.518Z",
		"size": 1066,
		"path": "../public/assets/volume-2-pqrvV2He.js"
	},
	"/assets/workbox-window.prod.es5-CzJxx9q2.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1cd7-ffzgVrELwgt9qdTcee076/TdPEA\"",
		"mtime": "2026-12-02T11:47:20.518Z",
		"size": 7383,
		"path": "../public/assets/workbox-window.prod.es5-CzJxx9q2.js"
	},
	"/assets/virtual_pwa-register-PyVz9NaF.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"9c1-/GR6O4p2gov53GlxzIEkdP83Ud0\"",
		"mtime": "2026-12-02T11:47:20.518Z",
		"size": 2497,
		"path": "../public/assets/virtual_pwa-register-PyVz9NaF.js"
	},
	"/assets/aistudio/04336315-6325-42f9-88ba-8d011728bf51_09d7ecf9.jpeg": {
		"type": "image/jpeg",
		"etag": "\"2ff9-OaXHEIt+sc2Tx+63hFPYfrqg0fM\"",
		"mtime": "2026-12-02T11:47:51.479Z",
		"size": 12281,
		"path": "../public/assets/aistudio/04336315-6325-42f9-88ba-8d011728bf51_09d7ecf9.jpeg"
	},
	"/assets/aistudio/0e6d6c3d-7dfe-49e3-825a-a6a89d07cadc_55323599.jpeg": {
		"type": "image/jpeg",
		"etag": "\"33f5-qrRA0RCiDRbEUBRYdhl1h97qicM\"",
		"mtime": "2026-12-02T11:47:51.479Z",
		"size": 13301,
		"path": "../public/assets/aistudio/0e6d6c3d-7dfe-49e3-825a-a6a89d07cadc_55323599.jpeg"
	},
	"/assets/aistudio/1ca5834c-8d05-4c3c-851d-374edec2f095_7545b45f.jpeg": {
		"type": "image/jpeg",
		"etag": "\"68aa-hSuXfMx/BCZz/AXByxZkTBPSsjU\"",
		"mtime": "2026-12-02T11:47:51.479Z",
		"size": 26794,
		"path": "../public/assets/aistudio/1ca5834c-8d05-4c3c-851d-374edec2f095_7545b45f.jpeg"
	},
	"/assets/aistudio/02ddb0ba-d7f5-4515-baf4-3882189127b6_58f26810.jpeg": {
		"type": "image/jpeg",
		"etag": "\"570c-PITRKFGFa7Vf1JQJ051QeNeubWs\"",
		"mtime": "2026-12-02T11:47:51.478Z",
		"size": 22284,
		"path": "../public/assets/aistudio/02ddb0ba-d7f5-4515-baf4-3882189127b6_58f26810.jpeg"
	},
	"/assets/aistudio/1b36e453-9ed2-4206-853b-4c5a4385335b_7cc58d47.jpeg": {
		"type": "image/jpeg",
		"etag": "\"1efa-8e6sP1hORIylhxx42qSPkcMXHZs\"",
		"mtime": "2026-12-02T11:47:51.479Z",
		"size": 7930,
		"path": "../public/assets/aistudio/1b36e453-9ed2-4206-853b-4c5a4385335b_7cc58d47.jpeg"
	},
	"/assets/aistudio/1ec5660d-efea-4aa5-9fb0-fe91bb874049_d15121bd.jpeg": {
		"type": "image/jpeg",
		"etag": "\"52ac-rvrWeGBPpRQYUVG1FJXLCSn0wq0\"",
		"mtime": "2026-12-02T11:47:51.479Z",
		"size": 21164,
		"path": "../public/assets/aistudio/1ec5660d-efea-4aa5-9fb0-fe91bb874049_d15121bd.jpeg"
	},
	"/assets/aistudio/1dfa30f5-34be-4564-b05a-faf33faf4b0a_32a40389.jpeg": {
		"type": "image/jpeg",
		"etag": "\"39f8-0p3eyu19FLBOQKQQcWSc1wwXph4\"",
		"mtime": "2026-12-02T11:47:51.479Z",
		"size": 14840,
		"path": "../public/assets/aistudio/1dfa30f5-34be-4564-b05a-faf33faf4b0a_32a40389.jpeg"
	},
	"/assets/aistudio/2ee1e761-2d6b-4025-99e7-1e52fa043353_e4b3824a.jpeg": {
		"type": "image/jpeg",
		"etag": "\"71f7-u1z1lDAownwNr52f7SBA8B469Z4\"",
		"mtime": "2026-12-02T11:47:51.480Z",
		"size": 29175,
		"path": "../public/assets/aistudio/2ee1e761-2d6b-4025-99e7-1e52fa043353_e4b3824a.jpeg"
	},
	"/assets/aistudio/207799d29bad32d8bcd1c3bfd25b21c7823a56582b3078ab883273b1905c374e_af171f4e.png": {
		"type": "image/png",
		"etag": "\"a884b-bBno4rbEHVBF4yqPj6/fMSDj+q8\"",
		"mtime": "2026-12-02T11:47:51.480Z",
		"size": 690251,
		"path": "../public/assets/aistudio/207799d29bad32d8bcd1c3bfd25b21c7823a56582b3078ab883273b1905c374e_af171f4e.png"
	},
	"/assets/aistudio/534bc32d-2e5f-4efd-9d27-bb5ddc87ebb2_aa52fc87.jpeg": {
		"type": "image/jpeg",
		"etag": "\"51e4-aktmo7BkOtalt3yJdPCY7zLsoUQ\"",
		"mtime": "2026-12-02T11:47:51.482Z",
		"size": 20964,
		"path": "../public/assets/aistudio/534bc32d-2e5f-4efd-9d27-bb5ddc87ebb2_aa52fc87.jpeg"
	},
	"/assets/aistudio/685e061f-7608-4d64-8567-cd5ad39a0597_c1a90823.jpeg": {
		"type": "image/jpeg",
		"etag": "\"148d-2JDJtu1cqDCu7AQyfBXwfNWWvfk\"",
		"mtime": "2026-12-02T11:47:51.483Z",
		"size": 5261,
		"path": "../public/assets/aistudio/685e061f-7608-4d64-8567-cd5ad39a0597_c1a90823.jpeg"
	},
	"/assets/aistudio/614b8c1c-736e-4b02-b02e-15a1f1b73855_eff2fb97.jpeg": {
		"type": "image/jpeg",
		"etag": "\"3191-8z31Sp1Ie+6mUh8Qm/q7gsk4+ew\"",
		"mtime": "2026-12-02T11:47:51.480Z",
		"size": 12689,
		"path": "../public/assets/aistudio/614b8c1c-736e-4b02-b02e-15a1f1b73855_eff2fb97.jpeg"
	},
	"/assets/aistudio/36487797-f2d8-4498-8ec8-2102ae299b0d_60156cad.jpeg": {
		"type": "image/jpeg",
		"etag": "\"3ccb-1DF2u7YZ30NJmloP1izG12Auehc\"",
		"mtime": "2026-12-02T11:47:51.480Z",
		"size": 15563,
		"path": "../public/assets/aistudio/36487797-f2d8-4498-8ec8-2102ae299b0d_60156cad.jpeg"
	},
	"/assets/aistudio/85162ec2-ee72-4891-9809-2481f744c08e_a8d86e1d.jpeg": {
		"type": "image/jpeg",
		"etag": "\"5796-jstUTKLGs5KO6mnLlAK8Qqya5mk\"",
		"mtime": "2026-12-02T11:47:51.481Z",
		"size": 22422,
		"path": "../public/assets/aistudio/85162ec2-ee72-4891-9809-2481f744c08e_a8d86e1d.jpeg"
	},
	"/assets/aistudio/Screenshot_20261020-083518_f2f6b0db.png": {
		"type": "image/png",
		"etag": "\"3191a-0MTyYHBTHPnnTHLv45WBOycm+90\"",
		"mtime": "2026-12-02T11:47:51.481Z",
		"size": 203034,
		"path": "../public/assets/aistudio/Screenshot_20261020-083518_f2f6b0db.png"
	},
	"/assets/aistudio/Screenshot_20261020-084953_f8e09f86.png": {
		"type": "image/png",
		"etag": "\"9ce4-Q5XqJqTx7laQqdQIqXmmqXwoUPQ\"",
		"mtime": "2026-12-02T11:47:51.481Z",
		"size": 40164,
		"path": "../public/assets/aistudio/Screenshot_20261020-084953_f8e09f86.png"
	},
	"/assets/aistudio/Screenshot_20261020-161405_8d553330.png": {
		"type": "image/png",
		"etag": "\"2fced-nimZGdWEtDy2qoBQ+L7W2UlxY8Y\"",
		"mtime": "2026-12-02T11:47:51.482Z",
		"size": 195821,
		"path": "../public/assets/aistudio/Screenshot_20261020-161405_8d553330.png"
	},
	"/assets/aistudio/2a28b385f79019162f746059f85d5ea54c7f823d50520cad5a33b11986f36f63_c2d2a4a5.png": {
		"type": "image/png",
		"etag": "\"11bcb6-1FTM1HxKdQFkGIwRTJP3GLIHxwI\"",
		"mtime": "2026-12-02T11:47:51.480Z",
		"size": 1162422,
		"path": "../public/assets/aistudio/2a28b385f79019162f746059f85d5ea54c7f823d50520cad5a33b11986f36f63_c2d2a4a5.png"
	},
	"/assets/aistudio/5e284bde-e1ff-4e10-8969-f185f2a18e01_7545b45f.jpeg": {
		"type": "image/jpeg",
		"etag": "\"68aa-hSuXfMx/BCZz/AXByxZkTBPSsjU\"",
		"mtime": "2026-12-02T11:47:51.482Z",
		"size": 26794,
		"path": "../public/assets/aistudio/5e284bde-e1ff-4e10-8969-f185f2a18e01_7545b45f.jpeg"
	},
	"/assets/aistudio/6d62971f-ab8b-4173-a789-1a22dfc6903d_1e1e079c.jpeg": {
		"type": "image/jpeg",
		"etag": "\"3560-ctyNmdYd0q2JZshQZnuBndgV9XQ\"",
		"mtime": "2026-12-02T11:47:51.480Z",
		"size": 13664,
		"path": "../public/assets/aistudio/6d62971f-ab8b-4173-a789-1a22dfc6903d_1e1e079c.jpeg"
	},
	"/assets/aistudio/Screenshot_20261020-161418_5865d831.png": {
		"type": "image/png",
		"etag": "\"2ad7b-gmKD1RIYQNE22yMCJ7XUzQenn2o\"",
		"mtime": "2026-12-02T11:47:51.482Z",
		"size": 175483,
		"path": "../public/assets/aistudio/Screenshot_20261020-161418_5865d831.png"
	},
	"/assets/aistudio/Screenshot_20261020-161412_003593f6.png": {
		"type": "image/png",
		"etag": "\"29b11-PUG2vNsrDDVAS/M5mdeDhThS/Zo\"",
		"mtime": "2026-12-02T11:47:51.482Z",
		"size": 170769,
		"path": "../public/assets/aistudio/Screenshot_20261020-161412_003593f6.png"
	},
	"/assets/aistudio/3f12d6ce681878cb352499360966d650f73325068c0cbe3f5a5e27e41d7aa515_de34d497.png": {
		"type": "image/png",
		"etag": "\"db452-/ljTNxwAA5laZgWkaJZmGOMEjQ4\"",
		"mtime": "2026-12-02T11:47:51.481Z",
		"size": 898130,
		"path": "../public/assets/aistudio/3f12d6ce681878cb352499360966d650f73325068c0cbe3f5a5e27e41d7aa515_de34d497.png"
	},
	"/assets/aistudio/Screenshot_20261104-181821_ee90c21d.png": {
		"type": "image/png",
		"etag": "\"69f46-XU+/Vay+/PJErpnT+8DVtY3FEcU\"",
		"mtime": "2026-12-02T11:47:51.483Z",
		"size": 433990,
		"path": "../public/assets/aistudio/Screenshot_20261104-181821_ee90c21d.png"
	},
	"/assets/aistudio/Screenshot_20261104-181813_73717e61.png": {
		"type": "image/png",
		"etag": "\"1a503-mImfmvpZFQLmnhl0tJdq5l8UVuU\"",
		"mtime": "2026-12-02T11:47:51.482Z",
		"size": 107779,
		"path": "../public/assets/aistudio/Screenshot_20261104-181813_73717e61.png"
	},
	"/assets/aistudio/Screenshot_20261104-181805_5afda599.png": {
		"type": "image/png",
		"etag": "\"188e0-YbaXGVqU9HkUlckNTh1KCABCqZM\"",
		"mtime": "2026-12-02T11:47:51.482Z",
		"size": 100576,
		"path": "../public/assets/aistudio/Screenshot_20261104-181805_5afda599.png"
	},
	"/assets/aistudio/8085f90cad74fde465d8c782bc411c37ba517e2e64f4ac766a76a2dbe087aa47_a347d86e.png": {
		"type": "image/png",
		"etag": "\"c18e4-db8J1/tGTYamXz75sX9OtV9gWPA\"",
		"mtime": "2026-12-02T11:47:51.483Z",
		"size": 792804,
		"path": "../public/assets/aistudio/8085f90cad74fde465d8c782bc411c37ba517e2e64f4ac766a76a2dbe087aa47_a347d86e.png"
	},
	"/assets/aistudio/Screenshot_20261026-213639_20857054.png": {
		"type": "image/png",
		"etag": "\"3e298-ewAMqtYaaUgwECVUII86Ju9GDuc\"",
		"mtime": "2026-12-02T11:47:51.482Z",
		"size": 254616,
		"path": "../public/assets/aistudio/Screenshot_20261026-213639_20857054.png"
	},
	"/assets/aistudio/9246c017a519cf7eabc1c51ddda285bd78e4c479e8485b06c1b2bb9fe4a1d609_40447905.png": {
		"type": "image/png",
		"etag": "\"102dfb-TE1GJAmW/2lKiAG7pYhHpfleWUQ\"",
		"mtime": "2026-12-02T11:47:51.481Z",
		"size": 1060347,
		"path": "../public/assets/aistudio/9246c017a519cf7eabc1c51ddda285bd78e4c479e8485b06c1b2bb9fe4a1d609_40447905.png"
	},
	"/assets/aistudio/Screenshot_20261104-181759_40691d15.png": {
		"type": "image/png",
		"etag": "\"176fd-XMhO0bvhibOf9DsC9te6uBRH9W4\"",
		"mtime": "2026-12-02T11:47:51.481Z",
		"size": 95997,
		"path": "../public/assets/aistudio/Screenshot_20261104-181759_40691d15.png"
	},
	"/assets/aistudio/Screenshot_20261104-181831_0ee880bf.png": {
		"type": "image/png",
		"etag": "\"56538-B9sE6IET3cdsnUlf6+vS3TnBGYc\"",
		"mtime": "2026-12-02T11:47:51.483Z",
		"size": 353592,
		"path": "../public/assets/aistudio/Screenshot_20261104-181831_0ee880bf.png"
	},
	"/assets/aistudio/Screenshot_20261124-185234_60db30bc.png": {
		"type": "image/png",
		"etag": "\"1f70a-oX8qGdGPcAA7sYooRrdnWHlaowE\"",
		"mtime": "2026-12-02T11:47:51.484Z",
		"size": 128778,
		"path": "../public/assets/aistudio/Screenshot_20261124-185234_60db30bc.png"
	},
	"/assets/aistudio/Screenshot_20261126-181445_53c6b634.png": {
		"type": "image/png",
		"etag": "\"4d866-AiI5hbsSTo+gfR8uWWLiyo7UiFU\"",
		"mtime": "2026-12-02T11:47:51.483Z",
		"size": 317542,
		"path": "../public/assets/aistudio/Screenshot_20261126-181445_53c6b634.png"
	},
	"/assets/aistudio/Screenshot_20261126-181453_e39d21cf.png": {
		"type": "image/png",
		"etag": "\"4d339-CpT89lD018EYd4K5vdKV3K6ALfo\"",
		"mtime": "2026-12-02T11:47:51.483Z",
		"size": 316217,
		"path": "../public/assets/aistudio/Screenshot_20261126-181453_e39d21cf.png"
	},
	"/assets/aistudio/Wallow_Embroidery_Works_f4d4e2d3.jpeg": {
		"type": "image/jpeg",
		"etag": "\"283a-uy3cQLzpFIw1MwK7j+ePAb+bCVs\"",
		"mtime": "2026-12-02T11:47:51.485Z",
		"size": 10298,
		"path": "../public/assets/aistudio/Wallow_Embroidery_Works_f4d4e2d3.jpeg"
	},
	"/assets/aistudio/Screenshot_20261129-215001_32852c90.png": {
		"type": "image/png",
		"etag": "\"cc58-hGm53aKPTpHdL+vnn5VnRfYCZDg\"",
		"mtime": "2026-12-02T11:47:51.483Z",
		"size": 52312,
		"path": "../public/assets/aistudio/Screenshot_20261129-215001_32852c90.png"
	},
	"/assets/aistudio/ac4f798a-0217-4617-8c24-4465807754c6_55323599.jpeg": {
		"type": "image/jpeg",
		"etag": "\"33f5-qrRA0RCiDRbEUBRYdhl1h97qicM\"",
		"mtime": "2026-12-02T11:47:51.485Z",
		"size": 13301,
		"path": "../public/assets/aistudio/ac4f798a-0217-4617-8c24-4465807754c6_55323599.jpeg"
	},
	"/assets/aistudio/ae64efba-a20f-455c-9bba-42b8c3dc32f2_1f4325a1.jpeg": {
		"type": "image/jpeg",
		"etag": "\"46fb-QFjIbTn1oW3+7z5cD0P5U1Vrxhk\"",
		"mtime": "2026-12-02T11:47:51.485Z",
		"size": 18171,
		"path": "../public/assets/aistudio/ae64efba-a20f-455c-9bba-42b8c3dc32f2_1f4325a1.jpeg"
	},
	"/assets/aistudio/d25a14a3-8088-4e7b-bd34-8f36fb139872_70fc9229.jpeg": {
		"type": "image/jpeg",
		"etag": "\"32b6-ttFHybTSnOQXZ2WFVQJJZwAZ5rk\"",
		"mtime": "2026-12-02T11:47:51.484Z",
		"size": 12982,
		"path": "../public/assets/aistudio/d25a14a3-8088-4e7b-bd34-8f36fb139872_70fc9229.jpeg"
	},
	"/assets/aistudio/e02c67f9-3c68-4849-bd70-4ff6e32ae010_b061ac16.jpeg": {
		"type": "image/jpeg",
		"etag": "\"63ab-+/QR/uR20wmzjLK6tjyTmrnroSI\"",
		"mtime": "2026-12-02T11:47:51.484Z",
		"size": 25515,
		"path": "../public/assets/aistudio/e02c67f9-3c68-4849-bd70-4ff6e32ae010_b061ac16.jpeg"
	},
	"/assets/aistudio/ce000116f16fee00da523aedb13e3c7e4c0b3eb43e0b6a9667c8b172712348ab_5e627cda.png": {
		"type": "image/png",
		"etag": "\"651c0-9wLed0wzI3BO/ZI6q4jWA9Gmzak\"",
		"mtime": "2026-12-02T11:47:51.484Z",
		"size": 414144,
		"path": "../public/assets/aistudio/ce000116f16fee00da523aedb13e3c7e4c0b3eb43e0b6a9667c8b172712348ab_5e627cda.png"
	},
	"/assets/aistudio/e46ceeb4-9e92-4c59-9007-52f1b4386fa6_03bb210e.jpeg": {
		"type": "image/jpeg",
		"etag": "\"6e1b-m87LvhfcJ5Q7qsGZP3sqODHzJVY\"",
		"mtime": "2026-12-02T11:47:51.484Z",
		"size": 28187,
		"path": "../public/assets/aistudio/e46ceeb4-9e92-4c59-9007-52f1b4386fa6_03bb210e.jpeg"
	},
	"/assets/aistudio/edb8a76c-a6cb-4081-96b6-51fbd4d1850d_04338acd.jpeg": {
		"type": "image/jpeg",
		"etag": "\"2a68-XuKpwqXcwfNPe/RE2p8/c3oIb6Q\"",
		"mtime": "2026-12-02T11:47:51.484Z",
		"size": 10856,
		"path": "../public/assets/aistudio/edb8a76c-a6cb-4081-96b6-51fbd4d1850d_04338acd.jpeg"
	},
	"/assets/aistudio/edf275d9-0ead-401d-a7c6-0eb440bd52d4_25e1df08.jpeg": {
		"type": "image/jpeg",
		"etag": "\"1e13-shPwyjUYw64NNkGKb7+g/cXyBVM\"",
		"mtime": "2026-12-02T11:47:51.485Z",
		"size": 7699,
		"path": "../public/assets/aistudio/edf275d9-0ead-401d-a7c6-0eb440bd52d4_25e1df08.jpeg"
	},
	"/assets/aistudio/image_d9bf2f21.png": {
		"type": "image/png",
		"etag": "\"1b0d7-PhxPeLq+Xm33GBBU5qqMcEIGhcQ\"",
		"mtime": "2026-12-02T11:47:51.489Z",
		"size": 110807,
		"path": "../public/assets/aistudio/image_d9bf2f21.png"
	},
	"/assets/aistudio/file_000000003b7c81fdb3b256a6d075cf2d_c9705c93.png": {
		"type": "image/png",
		"etag": "\"16bada-5Ly3gx7MRySrP0SkWmDv+xLsiog\"",
		"mtime": "2026-12-02T11:47:51.487Z",
		"size": 1489626,
		"path": "../public/assets/aistudio/file_000000003b7c81fdb3b256a6d075cf2d_c9705c93.png"
	},
	"/assets/aistudio/file_00000000051881f5a072698af6853c59_14f8d86d.png": {
		"type": "image/png",
		"etag": "\"1778ad-eGe0NhquQsynFBGdv5ty7qT4J7k\"",
		"mtime": "2026-12-02T11:47:51.485Z",
		"size": 1538221,
		"path": "../public/assets/aistudio/file_00000000051881f5a072698af6853c59_14f8d86d.png"
	},
	"/assets/aistudio/file_00000000b144820bbbd8520df41beefe_b9914c8e.png": {
		"type": "image/png",
		"etag": "\"178e37-hD0cVdyBwTfySmv9r+fKlacJXPw\"",
		"mtime": "2026-12-02T11:47:51.485Z",
		"size": 1543735,
		"path": "../public/assets/aistudio/file_00000000b144820bbbd8520df41beefe_b9914c8e.png"
	},
	"/assets/aistudio/file_00000000b20c81f4b433581b3ad5f335_58de1c52.png": {
		"type": "image/png",
		"etag": "\"180f43-jg88+CaQCeQPW+qIGxUvQYpyhbE\"",
		"mtime": "2026-12-02T11:47:51.488Z",
		"size": 1576771,
		"path": "../public/assets/aistudio/file_00000000b20c81f4b433581b3ad5f335_58de1c52.png"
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
var _lazy_6qWkqV = defineLazyEventHandler(() => import("./_chunks/renderer-template.mjs"));
var findRoute = /* @__PURE__ */ (() => {
	const data = {
		route: "/**",
		handler: _lazy_6qWkqV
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
