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
	"/favicon.ico": {
		"type": "image/vnd.microsoft.icon",
		"etag": "\"15f61-j9NEW3mJXxKrRcAq+fCoY9CzrRk\"",
		"mtime": "2026-11-25T11:27:25.944Z",
		"size": 89953,
		"path": "../public/favicon.ico"
	},
	"/robots.txt": {
		"type": "text/plain; charset=utf-8",
		"etag": "\"17-ZZkCVrbr4BSdjt/K43J0tq8+Qq4\"",
		"mtime": "2026-11-25T11:27:25.947Z",
		"size": 23,
		"path": "../public/robots.txt"
	},
	"/assets/app-logos-B4ivEn3Z.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"8a9d-wUIrYgUZ9H/IZqIjGMwrk4ku8UQ\"",
		"mtime": "2026-11-25T11:27:11.748Z",
		"size": 35485,
		"path": "../public/assets/app-logos-B4ivEn3Z.js"
	},
	"/assets/auth-C9xdRS83.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"cede-YDEuJF5QzoyM537OYaVCaMgPq9U\"",
		"mtime": "2026-11-25T11:27:11.748Z",
		"size": 52958,
		"path": "../public/assets/auth-C9xdRS83.js"
	},
	"/assets/arrow-right-DE8A3hSj.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"197-WnSTGgjmVyf48Y0WEoaSwnGL/WI\"",
		"mtime": "2026-11-25T11:27:11.748Z",
		"size": 407,
		"path": "../public/assets/arrow-right-DE8A3hSj.js"
	},
	"/assets/autonomous-task-store-C86S3zsS.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"3352-CVhvswjvQvbJO6N2LUcTJK8PHFA\"",
		"mtime": "2026-11-25T11:27:11.749Z",
		"size": 13138,
		"path": "../public/assets/autonomous-task-store-C86S3zsS.js"
	},
	"/assets/blocks-BZaMuZ9B.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"200-oSlzJ1DbOteTiFdYu1tbqdoDS0w\"",
		"mtime": "2026-11-25T11:27:11.749Z",
		"size": 512,
		"path": "../public/assets/blocks-BZaMuZ9B.js"
	},
	"/assets/book-open-D1CTCYoo.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"205-GxbsVDLIMQuqqOBn2uadyYkFj9I\"",
		"mtime": "2026-11-25T11:27:11.749Z",
		"size": 517,
		"path": "../public/assets/book-open-D1CTCYoo.js"
	},
	"/assets/billing-CNU-DO6z.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"389c-DKe344c/zs/eOO8ZH64IzMg1ik4\"",
		"mtime": "2026-11-25T11:27:11.749Z",
		"size": 14492,
		"path": "../public/assets/billing-CNU-DO6z.js"
	},
	"/assets/chat-Dm-Mq2TP.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1108f-iKiY7Vl2uSq5O5R4EQm+DdQpJiI\"",
		"mtime": "2026-11-25T11:27:11.750Z",
		"size": 69775,
		"path": "../public/assets/chat-Dm-Mq2TP.js"
	},
	"/assets/chat._threadId-CCp55FK2.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"56edc-K8eMENQtUgEPeP0LsBS9lHMViKA\"",
		"mtime": "2026-11-25T11:27:11.750Z",
		"size": 356060,
		"path": "../public/assets/chat._threadId-CCp55FK2.js"
	},
	"/assets/chat.index-CqmC8QjR.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1b4-YcW8el6Kn2WA/v8oZ4IS3mMoRKE\"",
		"mtime": "2026-11-25T11:27:11.750Z",
		"size": 436,
		"path": "../public/assets/chat.index-CqmC8QjR.js"
	},
	"/assets/chevron-left-BfciLkeB.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"16d-h19esbRklHv3NBUjLJaNlwUqDtc\"",
		"mtime": "2026-11-25T11:27:11.750Z",
		"size": 365,
		"path": "../public/assets/chevron-left-BfciLkeB.js"
	},
	"/assets/chevron-right-C1v0hc46.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"16f-d6ogLAu9nacC0JqlUHngGTpzoa0\"",
		"mtime": "2026-11-25T11:27:11.750Z",
		"size": 367,
		"path": "../public/assets/chevron-right-C1v0hc46.js"
	},
	"/assets/circle-alert-DKVphFYx.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"225-E5wqZreq6/WFmrLtaWk8SgFqJD8\"",
		"mtime": "2026-11-25T11:27:11.750Z",
		"size": 549,
		"path": "../public/assets/circle-alert-DKVphFYx.js"
	},
	"/assets/cpu-CyRYqIBS.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"42c-4AZWv8jZDy4R9Gx3wJdJj1BvqOU\"",
		"mtime": "2026-11-25T11:27:11.750Z",
		"size": 1068,
		"path": "../public/assets/cpu-CyRYqIBS.js"
	},
	"/assets/custom-ai-theme-5uwelW59.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2dd0-qvMhnRoVxpBLw0EQUeBpzcsPG78\"",
		"mtime": "2026-11-25T11:27:11.751Z",
		"size": 11728,
		"path": "../public/assets/custom-ai-theme-5uwelW59.js"
	},
	"/assets/__vite-browser-external-CqB3KGRD.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"109-iOzaaQOCIFZm+tMNUMD/83LKpQY\"",
		"mtime": "2026-11-25T11:27:11.748Z",
		"size": 265,
		"path": "../public/assets/__vite-browser-external-CqB3KGRD.js"
	},
	"/app-logo.png": {
		"type": "image/png",
		"etag": "\"db452-/ljTNxwAA5laZgWkaJZmGOMEjQ4\"",
		"mtime": "2026-11-25T11:27:25.945Z",
		"size": 898130,
		"path": "../public/app-logo.png"
	},
	"/logo.png": {
		"type": "image/png",
		"etag": "\"db452-/ljTNxwAA5laZgWkaJZmGOMEjQ4\"",
		"mtime": "2026-11-25T11:27:25.948Z",
		"size": 898130,
		"path": "../public/logo.png"
	},
	"/assets/build-C7EmNPO4.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"8220e-qgTy3gp8bG4KgVVSb5WJe/fHvUM\"",
		"mtime": "2026-11-25T11:27:11.750Z",
		"size": 533006,
		"path": "../public/assets/build-C7EmNPO4.js"
	},
	"/assets/chevron-down-DcQ_pJzR.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"16b-FetUrsRz2XpLMBaYt1SGDKJQMWo\"",
		"mtime": "2026-11-25T11:27:11.750Z",
		"size": 363,
		"path": "../public/assets/chevron-down-DcQ_pJzR.js"
	},
	"/logo.jpeg": {
		"type": "image/jpeg",
		"etag": "\"db452-/ljTNxwAA5laZgWkaJZmGOMEjQ4\"",
		"mtime": "2026-11-25T11:27:25.946Z",
		"size": 898130,
		"path": "../public/logo.jpeg"
	},
	"/assets/cowork-BGXoXC-a.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"21a-zk5ki5XiqMrbM9H5CgiKNuORXI4\"",
		"mtime": "2026-11-25T11:27:11.750Z",
		"size": 538,
		"path": "../public/assets/cowork-BGXoXC-a.js"
	},
	"/favicon.png": {
		"type": "image/png",
		"etag": "\"db452-/ljTNxwAA5laZgWkaJZmGOMEjQ4\"",
		"mtime": "2026-11-25T11:27:25.947Z",
		"size": 898130,
		"path": "../public/favicon.png"
	},
	"/assets/feature-nav-bar-DoG-it-M.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"d60-oZAE2OtnevkboQIqEJwmyNujE8c\"",
		"mtime": "2026-11-25T11:27:11.751Z",
		"size": 3424,
		"path": "../public/assets/feature-nav-bar-DoG-it-M.js"
	},
	"/assets/file-text-CvbCHUxb.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2a0-vVbN8X1Vzr7sueZUcFBdQKDzz38\"",
		"mtime": "2026-11-25T11:27:11.751Z",
		"size": 672,
		"path": "../public/assets/file-text-CvbCHUxb.js"
	},
	"/assets/firebase-BLk5lK-P.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"42fe9-aZoK1TA25IOhRk/75KYgOh2J9d0\"",
		"mtime": "2026-11-25T11:27:11.751Z",
		"size": 274409,
		"path": "../public/assets/firebase-BLk5lK-P.js"
	},
	"/assets/folder-up-D_cG8Dnf.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"23b-kTuxKNnm8y9McvoC3n0AnnJ5Wjk\"",
		"mtime": "2026-11-25T11:27:11.751Z",
		"size": 571,
		"path": "../public/assets/folder-up-D_cG8Dnf.js"
	},
	"/assets/history-XGPyMNiG.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1f0-6CS8QFZbyk+2Kg23C/DMZKm2r5I\"",
		"mtime": "2026-11-25T11:27:11.751Z",
		"size": 496,
		"path": "../public/assets/history-XGPyMNiG.js"
	},
	"/assets/image-compressor-dW3VzBdP.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"14b4-zmP0gVEAKG4gtGAcQvPlmQ3Vfzw\"",
		"mtime": "2026-11-25T11:27:11.751Z",
		"size": 5300,
		"path": "../public/assets/image-compressor-dW3VzBdP.js"
	},
	"/assets/jsx-runtime-iS9gvXLo.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"560-gLeE3f14nMKKr156dNrVAbWzpTY\"",
		"mtime": "2026-11-25T11:27:11.753Z",
		"size": 1376,
		"path": "../public/assets/jsx-runtime-iS9gvXLo.js"
	},
	"/assets/link-2-B8pE90xZ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1fd-UF1/OU6ijFpEQOlgotg83fb4HD0\"",
		"mtime": "2026-11-25T11:27:11.753Z",
		"size": 509,
		"path": "../public/assets/link-2-B8pE90xZ.js"
	},
	"/assets/link-ysFiM28q.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"29c1-w9nT0vPFmVszDZvgBJMxJr6htpA\"",
		"mtime": "2026-11-25T11:27:11.753Z",
		"size": 10689,
		"path": "../public/assets/link-ysFiM28q.js"
	},
	"/assets/mail-DVoqRH0e.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1c7-LbfimGRmF9zmvVpabU1ikuukw+4\"",
		"mtime": "2026-11-25T11:27:11.753Z",
		"size": 455,
		"path": "../public/assets/mail-DVoqRH0e.js"
	},
	"/assets/google-auth-C6RxL7W4.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"4e92-/MGQ+YjR7tzuFgCZaCtUUEv4Znk\"",
		"mtime": "2026-11-25T11:27:11.751Z",
		"size": 20114,
		"path": "../public/assets/google-auth-C6RxL7W4.js"
	},
	"/assets/matchContext-D3lbUSwZ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"22825-/ZnAuUnbSxncG3CAXUUVPMUwodA\"",
		"mtime": "2026-11-25T11:27:11.753Z",
		"size": 141349,
		"path": "../public/assets/matchContext-D3lbUSwZ.js"
	},
	"/assets/mic-TgCc44Tc.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"427-YVQhLh9bjVVcprKkkPdv/HTPwD4\"",
		"mtime": "2026-11-25T11:27:11.753Z",
		"size": 1063,
		"path": "../public/assets/mic-TgCc44Tc.js"
	},
	"/assets/otp-verification-CPaKFVvl.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"3268-bnAkuGyd6Z25qsWrbYRVtGrpNNk\"",
		"mtime": "2026-11-25T11:27:11.753Z",
		"size": 12904,
		"path": "../public/assets/otp-verification-CPaKFVvl.js"
	},
	"/assets/jszip.min-DZb029Zj.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"21365-R/JBJcjTS1hhV5UcQ6NoSwwEwak\"",
		"mtime": "2026-11-25T11:27:11.753Z",
		"size": 136037,
		"path": "../public/assets/jszip.min-DZb029Zj.js"
	},
	"/assets/pencil-CSxAL4Uk.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1fe-If1m7REG7Byw1ECIRnywXEnUXr4\"",
		"mtime": "2026-11-25T11:27:11.753Z",
		"size": 510,
		"path": "../public/assets/pencil-CSxAL4Uk.js"
	},
	"/assets/key-C1LHVCEi.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"20b-lPWayb1Mq0PzJIocknX290OA03c\"",
		"mtime": "2026-11-25T11:27:11.753Z",
		"size": 523,
		"path": "../public/assets/key-C1LHVCEi.js"
	},
	"/assets/plugins-C7ElDzwK.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"21d-nKUIx4pt5WpTkMxwOeAy8kP66yY\"",
		"mtime": "2026-11-25T11:27:11.753Z",
		"size": 541,
		"path": "../public/assets/plugins-C7ElDzwK.js"
	},
	"/assets/pptxgen.es-DIWkAHD1.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"617d2-tpMvqPolEgn3z8kf51TzVbxunFE\"",
		"mtime": "2026-11-25T11:27:11.754Z",
		"size": 399314,
		"path": "../public/assets/pptxgen.es-DIWkAHD1.js"
	},
	"/assets/presentation-Cv3bXKbg.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1f7-XDUS43W9cYG5UBs+kJojcu3Edv0\"",
		"mtime": "2026-11-25T11:27:11.754Z",
		"size": 503,
		"path": "../public/assets/presentation-Cv3bXKbg.js"
	},
	"/assets/presentations-store-C6YdJ2e9.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1fc3-nzZmLIs4sZqY5kbxLnYNQGJmA8Q\"",
		"mtime": "2026-11-25T11:27:11.754Z",
		"size": 8131,
		"path": "../public/assets/presentations-store-C6YdJ2e9.js"
	},
	"/assets/presentations._id-DYOyi0e2.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"23225-/ml9wh8uRwkAePcDtf9eMOEHiYA\"",
		"mtime": "2026-11-25T11:27:11.754Z",
		"size": 143909,
		"path": "../public/assets/presentations._id-DYOyi0e2.js"
	},
	"/assets/presentations-cvft0vZC.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"169-0osguT6Y3QZKbxeDEM4JZ3uFatA\"",
		"mtime": "2026-11-25T11:27:11.754Z",
		"size": 361,
		"path": "../public/assets/presentations-cvft0vZC.js"
	},
	"/assets/index.esm-jYDnDLAR.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1033a4-uDwgG8rtTariM8aly+D3tCt+ugQ\"",
		"mtime": "2026-11-25T11:27:11.752Z",
		"size": 1061796,
		"path": "../public/assets/index.esm-jYDnDLAR.js"
	},
	"/assets/projects._projectId-ByNF6t11.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"16dd3-6g+T5julCvkKOTlifCwkQw0lA7Q\"",
		"mtime": "2026-11-25T11:27:11.755Z",
		"size": 93651,
		"path": "../public/assets/projects._projectId-ByNF6t11.js"
	},
	"/assets/presentations.index-CPUBrS6q.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"c542-U93zGTNmjj9YMG4jjC0P9Jcl7j0\"",
		"mtime": "2026-11-25T11:27:11.754Z",
		"size": 50498,
		"path": "../public/assets/presentations.index-CPUBrS6q.js"
	},
	"/assets/qss-yFxEOVVl.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1082-U7yYXo2a2GqJ+0Q40yM8aMvlxx0\"",
		"mtime": "2026-11-25T11:27:11.755Z",
		"size": 4226,
		"path": "../public/assets/qss-yFxEOVVl.js"
	},
	"/assets/projects.index-44UR_eAY.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"4a8a-AJqxUKxLu+34fjXRCXXinoR1XJU\"",
		"mtime": "2026-11-25T11:27:11.755Z",
		"size": 19082,
		"path": "../public/assets/projects.index-44UR_eAY.js"
	},
	"/assets/projects-store-DNxcyTm_.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"5529-bFrDJnExVR8n8gimgs64AFxYo1E\"",
		"mtime": "2026-11-25T11:27:11.754Z",
		"size": 21801,
		"path": "../public/assets/projects-store-DNxcyTm_.js"
	},
	"/assets/research-Cl1Fo1bv.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"dbb0-p7lUMT2uOOxACdJWXvvmJacBces\"",
		"mtime": "2026-11-25T11:27:11.755Z",
		"size": 56240,
		"path": "../public/assets/research-Cl1Fo1bv.js"
	},
	"/assets/reset-password-DFe18ZHU.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"46e0-OMy7HtvNgKDsZSzKLxPhcCiYkl4\"",
		"mtime": "2026-11-25T11:27:11.755Z",
		"size": 18144,
		"path": "../public/assets/reset-password-DFe18ZHU.js"
	},
	"/assets/projects.new-CqkUD5IV.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2719-MidMKaKBcnj64gSNACs8UbzhESA\"",
		"mtime": "2026-11-25T11:27:11.755Z",
		"size": 10009,
		"path": "../public/assets/projects.new-CqkUD5IV.js"
	},
	"/assets/rolldown-runtime-BtDSRbSq.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"7a2-PBLYHDQdGzIowd/h9IEePefl9Yc\"",
		"mtime": "2026-11-25T11:27:11.755Z",
		"size": 1954,
		"path": "../public/assets/rolldown-runtime-BtDSRbSq.js"
	},
	"/assets/route-DaBSaPRg.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1d80-02NXXmjqCBnRe+jPnh99VZracuw\"",
		"mtime": "2026-11-25T11:27:11.755Z",
		"size": 7552,
		"path": "../public/assets/route-DaBSaPRg.js"
	},
	"/assets/routes-C6Q38XZi.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"5ea-614cc1bljqR8W6Atlya2OKuO54c\"",
		"mtime": "2026-11-25T11:27:11.755Z",
		"size": 1514,
		"path": "../public/assets/routes-C6Q38XZi.js"
	},
	"/assets/search-D4SJzDWY.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"19e-qDgy6Jxx0jEDHGf8weWnh+mUrk8\"",
		"mtime": "2026-11-25T11:27:11.756Z",
		"size": 414,
		"path": "../public/assets/search-D4SJzDWY.js"
	},
	"/assets/settings-BJFTSjD5.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2db-A29wVEZu66f4AdkG10MePkMGrzY\"",
		"mtime": "2026-11-25T11:27:11.756Z",
		"size": 731,
		"path": "../public/assets/settings-BJFTSjD5.js"
	},
	"/assets/share-presentation-modal-CID4H4Q_.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"4c2e-claRRVXGCAGUfRujm1XwNBZYP+A\"",
		"mtime": "2026-11-25T11:27:11.756Z",
		"size": 19502,
		"path": "../public/assets/share-presentation-modal-CID4H4Q_.js"
	},
	"/assets/shield-B_Vyb0PP.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1f1-9hqmnWKjWd2e7d6qxt5mK+puz3w\"",
		"mtime": "2026-11-25T11:27:11.756Z",
		"size": 497,
		"path": "../public/assets/shield-B_Vyb0PP.js"
	},
	"/assets/square-BG7Q640R.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"3bd-nHGnyfyDgcC3nqEBa40xNnRH9Yk\"",
		"mtime": "2026-11-25T11:27:11.756Z",
		"size": 957,
		"path": "../public/assets/square-BG7Q640R.js"
	},
	"/assets/rich-message-B1Qmyvsa.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"17ea2-4Jf7ydtSZBBJD9ntiKEHv9kSisQ\"",
		"mtime": "2026-11-25T11:27:11.755Z",
		"size": 97954,
		"path": "../public/assets/rich-message-B1Qmyvsa.js"
	},
	"/assets/styles-Bk0YL2fy.css": {
		"type": "text/css; charset=utf-8",
		"etag": "\"5ba75-dxR8TZdkz7hdlv7eKVIb8TS7RF8\"",
		"mtime": "2026-11-25T11:27:11.757Z",
		"size": 375413,
		"path": "../public/assets/styles-Bk0YL2fy.css"
	},
	"/assets/subscription-CK2Y8tDd.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"110b-VBu+w+0UYpvoZcbxbDA6FEDFNOM\"",
		"mtime": "2026-11-25T11:27:11.756Z",
		"size": 4363,
		"path": "../public/assets/subscription-CK2Y8tDd.js"
	},
	"/assets/trash-2-DY67pdKw.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"263-9lcHuGbM++WvYkL/khnJ6Wl92FM\"",
		"mtime": "2026-11-25T11:27:11.756Z",
		"size": 611,
		"path": "../public/assets/trash-2-DY67pdKw.js"
	},
	"/assets/upgrade-modal-DwPAhz8h.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"4a00-wTRMLt+B/Fy6vrDIdEzQn0l4cMo\"",
		"mtime": "2026-11-25T11:27:11.756Z",
		"size": 18944,
		"path": "../public/assets/upgrade-modal-DwPAhz8h.js"
	},
	"/assets/upload-BczJYKLs.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1e7-X9c2+C0EQRRZsPwJFGnXeqX9BHY\"",
		"mtime": "2026-11-25T11:27:11.756Z",
		"size": 487,
		"path": "../public/assets/upload-BczJYKLs.js"
	},
	"/assets/useMatch-BmcRdbXR.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"630-NMylC7KZRo49i0T6Wf+L6zd+YZY\"",
		"mtime": "2026-11-25T11:27:11.756Z",
		"size": 1584,
		"path": "../public/assets/useMatch-BmcRdbXR.js"
	},
	"/assets/index-Dx8OFZ-x.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2370de-MMki6cENmpwblsBd4ryYvvEHMLw\"",
		"mtime": "2026-11-25T11:27:11.748Z",
		"size": 2322654,
		"path": "../public/assets/index-Dx8OFZ-x.js"
	},
	"/assets/useQuery-DLhVmWnT.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"789c-mmq6D9vo+5JDtt0WPh5xYNZvY5Y\"",
		"mtime": "2026-11-25T11:27:11.756Z",
		"size": 30876,
		"path": "../public/assets/useQuery-DLhVmWnT.js"
	},
	"/assets/useRouter-C_YJGQG8.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"4370-Ut8/yHULk6Of+DC2Fsv6blFNpyI\"",
		"mtime": "2026-11-25T11:27:11.756Z",
		"size": 17264,
		"path": "../public/assets/useRouter-C_YJGQG8.js"
	},
	"/assets/useRouterState-U2mbhEKz.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"401-lEhRAHZ/mpv6jMqe4Djtb+LiVaI\"",
		"mtime": "2026-11-25T11:27:11.756Z",
		"size": 1025,
		"path": "../public/assets/useRouterState-U2mbhEKz.js"
	},
	"/assets/useSelector-EIN_0adh.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"193d-HRec7Hj/gtd01kwrLTRoI2juVmE\"",
		"mtime": "2026-11-25T11:27:11.756Z",
		"size": 6461,
		"path": "../public/assets/useSelector-EIN_0adh.js"
	},
	"/assets/users-ByK5FbtL.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"246-SqjI/+kw9jBwKP2TfGOJKnWgykE\"",
		"mtime": "2026-11-25T11:27:11.756Z",
		"size": 582,
		"path": "../public/assets/users-ByK5FbtL.js"
	},
	"/assets/user-session-B11oWd6d.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1cd9-5LqC0V1GlxiNSsJQCbwGxzod4hY\"",
		"mtime": "2026-11-25T11:27:11.756Z",
		"size": 7385,
		"path": "../public/assets/user-session-B11oWd6d.js"
	},
	"/assets/video-CIs2tP29.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"33f-WRtq/vpStqQtl7y8ujf0YTPm9zI\"",
		"mtime": "2026-11-25T11:27:11.757Z",
		"size": 831,
		"path": "../public/assets/video-CIs2tP29.js"
	},
	"/assets/aistudio/02ddb0ba-d7f5-4515-baf4-3882189127b6_58f26810.jpeg": {
		"type": "image/jpeg",
		"etag": "\"570c-PITRKFGFa7Vf1JQJ051QeNeubWs\"",
		"mtime": "2026-11-25T11:27:25.926Z",
		"size": 22284,
		"path": "../public/assets/aistudio/02ddb0ba-d7f5-4515-baf4-3882189127b6_58f26810.jpeg"
	},
	"/assets/aistudio/04336315-6325-42f9-88ba-8d011728bf51_09d7ecf9.jpeg": {
		"type": "image/jpeg",
		"etag": "\"2ff9-OaXHEIt+sc2Tx+63hFPYfrqg0fM\"",
		"mtime": "2026-11-25T11:27:25.927Z",
		"size": 12281,
		"path": "../public/assets/aistudio/04336315-6325-42f9-88ba-8d011728bf51_09d7ecf9.jpeg"
	},
	"/assets/aistudio/1b36e453-9ed2-4206-853b-4c5a4385335b_7cc58d47.jpeg": {
		"type": "image/jpeg",
		"etag": "\"1efa-8e6sP1hORIylhxx42qSPkcMXHZs\"",
		"mtime": "2026-11-25T11:27:25.928Z",
		"size": 7930,
		"path": "../public/assets/aistudio/1b36e453-9ed2-4206-853b-4c5a4385335b_7cc58d47.jpeg"
	},
	"/assets/aistudio/0e6d6c3d-7dfe-49e3-825a-a6a89d07cadc_55323599.jpeg": {
		"type": "image/jpeg",
		"etag": "\"33f5-qrRA0RCiDRbEUBRYdhl1h97qicM\"",
		"mtime": "2026-11-25T11:27:25.931Z",
		"size": 13301,
		"path": "../public/assets/aistudio/0e6d6c3d-7dfe-49e3-825a-a6a89d07cadc_55323599.jpeg"
	},
	"/assets/volume-2-CHgOYiLj.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"289-4GdeWCY5VK3KBfT9QR1YcoSAYqg\"",
		"mtime": "2026-11-25T11:27:11.757Z",
		"size": 649,
		"path": "../public/assets/volume-2-CHgOYiLj.js"
	},
	"/assets/aistudio/1ca5834c-8d05-4c3c-851d-374edec2f095_7545b45f.jpeg": {
		"type": "image/jpeg",
		"etag": "\"68aa-hSuXfMx/BCZz/AXByxZkTBPSsjU\"",
		"mtime": "2026-11-25T11:27:25.927Z",
		"size": 26794,
		"path": "../public/assets/aistudio/1ca5834c-8d05-4c3c-851d-374edec2f095_7545b45f.jpeg"
	},
	"/assets/aistudio/1ec5660d-efea-4aa5-9fb0-fe91bb874049_d15121bd.jpeg": {
		"type": "image/jpeg",
		"etag": "\"52ac-rvrWeGBPpRQYUVG1FJXLCSn0wq0\"",
		"mtime": "2026-11-25T11:27:25.928Z",
		"size": 21164,
		"path": "../public/assets/aistudio/1ec5660d-efea-4aa5-9fb0-fe91bb874049_d15121bd.jpeg"
	},
	"/assets/aistudio/2ee1e761-2d6b-4025-99e7-1e52fa043353_e4b3824a.jpeg": {
		"type": "image/jpeg",
		"etag": "\"71f7-u1z1lDAownwNr52f7SBA8B469Z4\"",
		"mtime": "2026-11-25T11:27:25.929Z",
		"size": 29175,
		"path": "../public/assets/aistudio/2ee1e761-2d6b-4025-99e7-1e52fa043353_e4b3824a.jpeg"
	},
	"/assets/aistudio/36487797-f2d8-4498-8ec8-2102ae299b0d_60156cad.jpeg": {
		"type": "image/jpeg",
		"etag": "\"3ccb-1DF2u7YZ30NJmloP1izG12Auehc\"",
		"mtime": "2026-11-25T11:27:25.930Z",
		"size": 15563,
		"path": "../public/assets/aistudio/36487797-f2d8-4498-8ec8-2102ae299b0d_60156cad.jpeg"
	},
	"/assets/aistudio/1dfa30f5-34be-4564-b05a-faf33faf4b0a_32a40389.jpeg": {
		"type": "image/jpeg",
		"etag": "\"39f8-0p3eyu19FLBOQKQQcWSc1wwXph4\"",
		"mtime": "2026-11-25T11:27:25.930Z",
		"size": 14840,
		"path": "../public/assets/aistudio/1dfa30f5-34be-4564-b05a-faf33faf4b0a_32a40389.jpeg"
	},
	"/assets/aistudio/534bc32d-2e5f-4efd-9d27-bb5ddc87ebb2_aa52fc87.jpeg": {
		"type": "image/jpeg",
		"etag": "\"51e4-aktmo7BkOtalt3yJdPCY7zLsoUQ\"",
		"mtime": "2026-11-25T11:27:25.932Z",
		"size": 20964,
		"path": "../public/assets/aistudio/534bc32d-2e5f-4efd-9d27-bb5ddc87ebb2_aa52fc87.jpeg"
	},
	"/assets/aistudio/5e284bde-e1ff-4e10-8969-f185f2a18e01_7545b45f.jpeg": {
		"type": "image/jpeg",
		"etag": "\"68aa-hSuXfMx/BCZz/AXByxZkTBPSsjU\"",
		"mtime": "2026-11-25T11:27:25.931Z",
		"size": 26794,
		"path": "../public/assets/aistudio/5e284bde-e1ff-4e10-8969-f185f2a18e01_7545b45f.jpeg"
	},
	"/assets/aistudio/207799d29bad32d8bcd1c3bfd25b21c7823a56582b3078ab883273b1905c374e_af171f4e.png": {
		"type": "image/png",
		"etag": "\"a884b-bBno4rbEHVBF4yqPj6/fMSDj+q8\"",
		"mtime": "2026-11-25T11:27:25.928Z",
		"size": 690251,
		"path": "../public/assets/aistudio/207799d29bad32d8bcd1c3bfd25b21c7823a56582b3078ab883273b1905c374e_af171f4e.png"
	},
	"/assets/aistudio/685e061f-7608-4d64-8567-cd5ad39a0597_c1a90823.jpeg": {
		"type": "image/jpeg",
		"etag": "\"148d-2JDJtu1cqDCu7AQyfBXwfNWWvfk\"",
		"mtime": "2026-11-25T11:27:25.932Z",
		"size": 5261,
		"path": "../public/assets/aistudio/685e061f-7608-4d64-8567-cd5ad39a0597_c1a90823.jpeg"
	},
	"/assets/aistudio/614b8c1c-736e-4b02-b02e-15a1f1b73855_eff2fb97.jpeg": {
		"type": "image/jpeg",
		"etag": "\"3191-8z31Sp1Ie+6mUh8Qm/q7gsk4+ew\"",
		"mtime": "2026-11-25T11:27:25.933Z",
		"size": 12689,
		"path": "../public/assets/aistudio/614b8c1c-736e-4b02-b02e-15a1f1b73855_eff2fb97.jpeg"
	},
	"/assets/aistudio/6d62971f-ab8b-4173-a789-1a22dfc6903d_1e1e079c.jpeg": {
		"type": "image/jpeg",
		"etag": "\"3560-ctyNmdYd0q2JZshQZnuBndgV9XQ\"",
		"mtime": "2026-11-25T11:27:25.932Z",
		"size": 13664,
		"path": "../public/assets/aistudio/6d62971f-ab8b-4173-a789-1a22dfc6903d_1e1e079c.jpeg"
	},
	"/assets/aistudio/3f12d6ce681878cb352499360966d650f73325068c0cbe3f5a5e27e41d7aa515_de34d497.png": {
		"type": "image/png",
		"etag": "\"db452-/ljTNxwAA5laZgWkaJZmGOMEjQ4\"",
		"mtime": "2026-11-25T11:27:25.932Z",
		"size": 898130,
		"path": "../public/assets/aistudio/3f12d6ce681878cb352499360966d650f73325068c0cbe3f5a5e27e41d7aa515_de34d497.png"
	},
	"/assets/aistudio/2a28b385f79019162f746059f85d5ea54c7f823d50520cad5a33b11986f36f63_c2d2a4a5.png": {
		"type": "image/png",
		"etag": "\"11bcb6-1FTM1HxKdQFkGIwRTJP3GLIHxwI\"",
		"mtime": "2026-11-25T11:27:25.930Z",
		"size": 1162422,
		"path": "../public/assets/aistudio/2a28b385f79019162f746059f85d5ea54c7f823d50520cad5a33b11986f36f63_c2d2a4a5.png"
	},
	"/assets/aistudio/Screenshot_20261020-083518_f2f6b0db.png": {
		"type": "image/png",
		"etag": "\"3191a-0MTyYHBTHPnnTHLv45WBOycm+90\"",
		"mtime": "2026-11-25T11:27:25.934Z",
		"size": 203034,
		"path": "../public/assets/aistudio/Screenshot_20261020-083518_f2f6b0db.png"
	},
	"/assets/aistudio/Screenshot_20261020-084953_f8e09f86.png": {
		"type": "image/png",
		"etag": "\"9ce4-Q5XqJqTx7laQqdQIqXmmqXwoUPQ\"",
		"mtime": "2026-11-25T11:27:25.938Z",
		"size": 40164,
		"path": "../public/assets/aistudio/Screenshot_20261020-084953_f8e09f86.png"
	},
	"/assets/aistudio/Screenshot_20261020-161405_8d553330.png": {
		"type": "image/png",
		"etag": "\"2fced-nimZGdWEtDy2qoBQ+L7W2UlxY8Y\"",
		"mtime": "2026-11-25T11:27:25.936Z",
		"size": 195821,
		"path": "../public/assets/aistudio/Screenshot_20261020-161405_8d553330.png"
	},
	"/assets/aistudio/85162ec2-ee72-4891-9809-2481f744c08e_a8d86e1d.jpeg": {
		"type": "image/jpeg",
		"etag": "\"5796-jstUTKLGs5KO6mnLlAK8Qqya5mk\"",
		"mtime": "2026-11-25T11:27:25.938Z",
		"size": 22422,
		"path": "../public/assets/aistudio/85162ec2-ee72-4891-9809-2481f744c08e_a8d86e1d.jpeg"
	},
	"/assets/aistudio/Screenshot_20261020-161412_003593f6.png": {
		"type": "image/png",
		"etag": "\"29b11-PUG2vNsrDDVAS/M5mdeDhThS/Zo\"",
		"mtime": "2026-11-25T11:27:25.935Z",
		"size": 170769,
		"path": "../public/assets/aistudio/Screenshot_20261020-161412_003593f6.png"
	},
	"/assets/aistudio/Screenshot_20261104-181805_5afda599.png": {
		"type": "image/png",
		"etag": "\"188e0-YbaXGVqU9HkUlckNTh1KCABCqZM\"",
		"mtime": "2026-11-25T11:27:25.937Z",
		"size": 100576,
		"path": "../public/assets/aistudio/Screenshot_20261104-181805_5afda599.png"
	},
	"/assets/aistudio/Screenshot_20261104-181759_40691d15.png": {
		"type": "image/png",
		"etag": "\"176fd-XMhO0bvhibOf9DsC9te6uBRH9W4\"",
		"mtime": "2026-11-25T11:27:25.937Z",
		"size": 95997,
		"path": "../public/assets/aistudio/Screenshot_20261104-181759_40691d15.png"
	},
	"/assets/aistudio/Screenshot_20261104-181813_73717e61.png": {
		"type": "image/png",
		"etag": "\"1a503-mImfmvpZFQLmnhl0tJdq5l8UVuU\"",
		"mtime": "2026-11-25T11:27:25.946Z",
		"size": 107779,
		"path": "../public/assets/aistudio/Screenshot_20261104-181813_73717e61.png"
	},
	"/assets/aistudio/8085f90cad74fde465d8c782bc411c37ba517e2e64f4ac766a76a2dbe087aa47_a347d86e.png": {
		"type": "image/png",
		"etag": "\"c18e4-db8J1/tGTYamXz75sX9OtV9gWPA\"",
		"mtime": "2026-11-25T11:27:25.933Z",
		"size": 792804,
		"path": "../public/assets/aistudio/8085f90cad74fde465d8c782bc411c37ba517e2e64f4ac766a76a2dbe087aa47_a347d86e.png"
	},
	"/assets/aistudio/Screenshot_20261104-181821_ee90c21d.png": {
		"type": "image/png",
		"etag": "\"69f46-XU+/Vay+/PJErpnT+8DVtY3FEcU\"",
		"mtime": "2026-11-25T11:27:25.938Z",
		"size": 433990,
		"path": "../public/assets/aistudio/Screenshot_20261104-181821_ee90c21d.png"
	},
	"/assets/aistudio/Screenshot_20261020-161418_5865d831.png": {
		"type": "image/png",
		"etag": "\"2ad7b-gmKD1RIYQNE22yMCJ7XUzQenn2o\"",
		"mtime": "2026-11-25T11:27:25.937Z",
		"size": 175483,
		"path": "../public/assets/aistudio/Screenshot_20261020-161418_5865d831.png"
	},
	"/assets/aistudio/Screenshot_20261026-213639_20857054.png": {
		"type": "image/png",
		"etag": "\"3e298-ewAMqtYaaUgwECVUII86Ju9GDuc\"",
		"mtime": "2026-11-25T11:27:25.936Z",
		"size": 254616,
		"path": "../public/assets/aistudio/Screenshot_20261026-213639_20857054.png"
	},
	"/assets/aistudio/Screenshot_20261104-181831_0ee880bf.png": {
		"type": "image/png",
		"etag": "\"56538-B9sE6IET3cdsnUlf6+vS3TnBGYc\"",
		"mtime": "2026-11-25T11:27:25.939Z",
		"size": 353592,
		"path": "../public/assets/aistudio/Screenshot_20261104-181831_0ee880bf.png"
	},
	"/assets/aistudio/Wallow_Embroidery_Works_f4d4e2d3.jpeg": {
		"type": "image/jpeg",
		"etag": "\"283a-uy3cQLzpFIw1MwK7j+ePAb+bCVs\"",
		"mtime": "2026-11-25T11:27:25.940Z",
		"size": 10298,
		"path": "../public/assets/aistudio/Wallow_Embroidery_Works_f4d4e2d3.jpeg"
	},
	"/assets/aistudio/ac4f798a-0217-4617-8c24-4465807754c6_55323599.jpeg": {
		"type": "image/jpeg",
		"etag": "\"33f5-qrRA0RCiDRbEUBRYdhl1h97qicM\"",
		"mtime": "2026-11-25T11:27:25.940Z",
		"size": 13301,
		"path": "../public/assets/aistudio/ac4f798a-0217-4617-8c24-4465807754c6_55323599.jpeg"
	},
	"/assets/aistudio/Screenshot_20261124-185234_60db30bc.png": {
		"type": "image/png",
		"etag": "\"1f70a-oX8qGdGPcAA7sYooRrdnWHlaowE\"",
		"mtime": "2026-11-25T11:27:25.939Z",
		"size": 128778,
		"path": "../public/assets/aistudio/Screenshot_20261124-185234_60db30bc.png"
	},
	"/assets/aistudio/ce000116f16fee00da523aedb13e3c7e4c0b3eb43e0b6a9667c8b172712348ab_5e627cda.png": {
		"type": "image/png",
		"etag": "\"651c0-9wLed0wzI3BO/ZI6q4jWA9Gmzak\"",
		"mtime": "2026-11-25T11:27:25.941Z",
		"size": 414144,
		"path": "../public/assets/aistudio/ce000116f16fee00da523aedb13e3c7e4c0b3eb43e0b6a9667c8b172712348ab_5e627cda.png"
	},
	"/assets/aistudio/d25a14a3-8088-4e7b-bd34-8f36fb139872_70fc9229.jpeg": {
		"type": "image/jpeg",
		"etag": "\"32b6-ttFHybTSnOQXZ2WFVQJJZwAZ5rk\"",
		"mtime": "2026-11-25T11:27:25.940Z",
		"size": 12982,
		"path": "../public/assets/aistudio/d25a14a3-8088-4e7b-bd34-8f36fb139872_70fc9229.jpeg"
	},
	"/assets/aistudio/ae64efba-a20f-455c-9bba-42b8c3dc32f2_1f4325a1.jpeg": {
		"type": "image/jpeg",
		"etag": "\"46fb-QFjIbTn1oW3+7z5cD0P5U1Vrxhk\"",
		"mtime": "2026-11-25T11:27:25.940Z",
		"size": 18171,
		"path": "../public/assets/aistudio/ae64efba-a20f-455c-9bba-42b8c3dc32f2_1f4325a1.jpeg"
	},
	"/assets/aistudio/9246c017a519cf7eabc1c51ddda285bd78e4c479e8485b06c1b2bb9fe4a1d609_40447905.png": {
		"type": "image/png",
		"etag": "\"102dfb-TE1GJAmW/2lKiAG7pYhHpfleWUQ\"",
		"mtime": "2026-11-25T11:27:25.935Z",
		"size": 1060347,
		"path": "../public/assets/aistudio/9246c017a519cf7eabc1c51ddda285bd78e4c479e8485b06c1b2bb9fe4a1d609_40447905.png"
	},
	"/assets/aistudio/e02c67f9-3c68-4849-bd70-4ff6e32ae010_b061ac16.jpeg": {
		"type": "image/jpeg",
		"etag": "\"63ab-+/QR/uR20wmzjLK6tjyTmrnroSI\"",
		"mtime": "2026-11-25T11:27:25.940Z",
		"size": 25515,
		"path": "../public/assets/aistudio/e02c67f9-3c68-4849-bd70-4ff6e32ae010_b061ac16.jpeg"
	},
	"/assets/aistudio/e46ceeb4-9e92-4c59-9007-52f1b4386fa6_03bb210e.jpeg": {
		"type": "image/jpeg",
		"etag": "\"6e1b-m87LvhfcJ5Q7qsGZP3sqODHzJVY\"",
		"mtime": "2026-11-25T11:27:25.947Z",
		"size": 28187,
		"path": "../public/assets/aistudio/e46ceeb4-9e92-4c59-9007-52f1b4386fa6_03bb210e.jpeg"
	},
	"/assets/aistudio/edb8a76c-a6cb-4081-96b6-51fbd4d1850d_04338acd.jpeg": {
		"type": "image/jpeg",
		"etag": "\"2a68-XuKpwqXcwfNPe/RE2p8/c3oIb6Q\"",
		"mtime": "2026-11-25T11:27:25.941Z",
		"size": 10856,
		"path": "../public/assets/aistudio/edb8a76c-a6cb-4081-96b6-51fbd4d1850d_04338acd.jpeg"
	},
	"/assets/aistudio/edf275d9-0ead-401d-a7c6-0eb440bd52d4_25e1df08.jpeg": {
		"type": "image/jpeg",
		"etag": "\"1e13-shPwyjUYw64NNkGKb7+g/cXyBVM\"",
		"mtime": "2026-11-25T11:27:25.941Z",
		"size": 7699,
		"path": "../public/assets/aistudio/edf275d9-0ead-401d-a7c6-0eb440bd52d4_25e1df08.jpeg"
	},
	"/assets/aistudio/image_d9bf2f21.png": {
		"type": "image/png",
		"etag": "\"1b0d7-PhxPeLq+Xm33GBBU5qqMcEIGhcQ\"",
		"mtime": "2026-11-25T11:27:25.943Z",
		"size": 110807,
		"path": "../public/assets/aistudio/image_d9bf2f21.png"
	},
	"/assets/aistudio/file_00000000051881f5a072698af6853c59_14f8d86d.png": {
		"type": "image/png",
		"etag": "\"1778ad-eGe0NhquQsynFBGdv5ty7qT4J7k\"",
		"mtime": "2026-11-25T11:27:25.943Z",
		"size": 1538221,
		"path": "../public/assets/aistudio/file_00000000051881f5a072698af6853c59_14f8d86d.png"
	},
	"/assets/aistudio/file_00000000b144820bbbd8520df41beefe_b9914c8e.png": {
		"type": "image/png",
		"etag": "\"178e37-hD0cVdyBwTfySmv9r+fKlacJXPw\"",
		"mtime": "2026-11-25T11:27:25.943Z",
		"size": 1543735,
		"path": "../public/assets/aistudio/file_00000000b144820bbbd8520df41beefe_b9914c8e.png"
	},
	"/assets/aistudio/file_000000003b7c81fdb3b256a6d075cf2d_c9705c93.png": {
		"type": "image/png",
		"etag": "\"16bada-5Ly3gx7MRySrP0SkWmDv+xLsiog\"",
		"mtime": "2026-11-25T11:27:25.947Z",
		"size": 1489626,
		"path": "../public/assets/aistudio/file_000000003b7c81fdb3b256a6d075cf2d_c9705c93.png"
	},
	"/assets/aistudio/file_00000000b20c81f4b433581b3ad5f335_58de1c52.png": {
		"type": "image/png",
		"etag": "\"180f43-jg88+CaQCeQPW+qIGxUvQYpyhbE\"",
		"mtime": "2026-11-25T11:27:25.945Z",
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
