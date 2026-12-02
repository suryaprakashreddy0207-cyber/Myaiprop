import "./rolldown-runtime-BtDSRbSq.js";
import { r as require_react } from "./useRouter-C_YJGQG8.js";
import { t as require_jsx_runtime } from "./jsx-runtime-iS9gvXLo.js";
import { T as cn } from "./index-CLPoAEha.js";
// src/lib/subscription.ts
var USER_ADDRESS_STORAGE_KEY = "myaipro_user_saved_address";
function getActiveSubscription() {
	return null;
}
function getUserCredits() {
	return 9999;
}
function deductUserCredit() {
	return true;
}
function getUserAddress() {
	if (typeof window === "undefined") return "Indiranagar, Bengaluru, Karnataka 560038, India";
	try {
		return localStorage.getItem(USER_ADDRESS_STORAGE_KEY) || "Indiranagar, Bengaluru, Karnataka 560038, India";
	} catch {
		return "Indiranagar, Bengaluru, Karnataka 560038, India";
	}
}
function setUserAddress(address) {
	if (typeof window === "undefined") return;
	try {
		localStorage.setItem(USER_ADDRESS_STORAGE_KEY, address.trim());
		window.dispatchEvent(new CustomEvent("myaipro_address_updated", { detail: address.trim() }));
	} catch {}
}
require_react();
var import_jsx_runtime = require_jsx_runtime();
/** Helper image logo renderer with smooth rounded corner styling, filling the box edge-to-edge */
function ImageLogo({ src, alt, className = "size-8", bg = "bg-white", contain = false }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: cn("relative flex shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-black/10 dark:border-white/10 shadow-sm", bg, className),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
			src,
			alt,
			className: cn("size-full select-none", contain ? "object-contain p-1.5" : "object-cover object-center"),
			loading: "lazy"
		})
	});
}
/** 1. Official Google Drive Logo (User Attachment) */
function GoogleDriveLogo({ className = "size-8" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ImageLogo, {
		src: "/assets/aistudio/534bc32d-2e5f-4efd-9d27-bb5ddc87ebb2_aa52fc87.jpeg",
		alt: "Google Drive",
		className,
		bg: "bg-white",
		contain: true
	});
}
/** 2. Official Google Sheets Logo (High-contrast white card + sharp emerald sheet & crisp grid) */
function GoogleSheetsLogo({ className = "size-8" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: cn("relative flex shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-white shadow-sm border border-emerald-200/80 select-none p-1.5", className),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			className: "size-full",
			viewBox: "0 0 64 64",
			fill: "none",
			xmlns: "http://www.w3.org/2000/svg",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("defs", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("linearGradient", {
					id: "gsheets_doc",
					x1: "14",
					y1: "8",
					x2: "50",
					y2: "56",
					gradientUnits: "userSpaceOnUse",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
						offset: "0%",
						stopColor: "#34A853"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
						offset: "100%",
						stopColor: "#0F9D58"
					})]
				}) }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
					d: "M17 7C14.2386 7 12 9.23858 12 12V52C12 54.7614 14.2386 57 17 57H47C49.7614 57 52 54.7614 52 52V21L38 7H17Z",
					fill: "url(#gsheets_doc)"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
					d: "M38 7L52 21H41.5C39.567 21 38 19.433 38 17.5V7Z",
					fill: "#137333"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
					d: "M38 21L52 21L52 25L38 21Z",
					fill: "#0B5724",
					fillOpacity: "0.28"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: "19",
					y: "28",
					width: "26",
					height: "20",
					rx: "2.5",
					stroke: "#FFFFFF",
					strokeWidth: "2.6",
					fill: "#FFFFFF",
					fillOpacity: "0.12"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
					d: "M19 34.5H45M19 41.2H45M29.5 28V48",
					stroke: "#FFFFFF",
					strokeWidth: "2.4",
					strokeLinecap: "round"
				})
			]
		})
	});
}
/** 3. Official Gmail Logo (User Attachment) */
function GmailLogo({ className = "size-6" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ImageLogo, {
		src: "/assets/aistudio/1dfa30f5-34be-4564-b05a-faf33faf4b0a_32a40389.jpeg",
		alt: "Gmail",
		className,
		bg: "bg-white"
	});
}
/** 4. Official Latest WhatsApp Logo */
function WhatsAppLogo({ className = "size-8" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: cn("relative flex shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-tr from-[#1EBE5D] via-[#25D366] to-[#25D366] text-white shadow-md border border-emerald-400/40 select-none", className),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
			className: "size-full p-1.5 drop-shadow-xs",
			viewBox: "0 0 24 24",
			fill: "currentColor",
			xmlns: "http://www.w3.org/2000/svg",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M12.04 2C6.58 2 2.13 6.45 2.13 11.91C2.13 13.66 2.59 15.36 3.45 16.86L2.05 22L7.3 20.62C8.75 21.41 10.38 21.83 12.04 21.83C17.5 21.83 21.95 17.38 21.95 11.92C21.95 9.27 20.92 6.78 19.05 4.91C17.18 3.04 14.69 2 12.04 2ZM12.04 20.15C10.56 20.15 9.11 19.76 7.85 19.01L7.55 18.83L4.43 19.65L5.26 16.61L5.06 16.29C4.24 14.99 3.8 13.47 3.8 11.91C3.8 7.37 7.5 3.67 12.04 3.67C14.25 3.67 16.31 4.53 17.87 6.09C19.42 7.65 20.28 9.72 20.28 11.92C20.28 16.46 16.58 20.15 12.04 20.15ZM16.56 14.41C16.31 14.29 15.09 13.69 14.86 13.6C14.64 13.52 14.47 13.48 14.31 13.73C14.14 13.98 13.67 14.54 13.53 14.71C13.38 14.87 13.24 14.89 12.99 14.77C12.74 14.64 11.94 14.38 11 13.54C10.26 12.88 9.77 12.07 9.62 11.82C9.48 11.57 9.61 11.44 9.73 11.31C9.84 11.2 9.98 11.02 10.1 10.87C10.23 10.73 10.27 10.63 10.35 10.46C10.43 10.3 10.39 10.15 10.33 10.03C10.27 9.91 9.77 8.69 9.57 8.19C9.37 7.71 9.16 7.77 9.01 7.76C8.87 7.76 8.7 7.75 8.54 7.75C8.37 7.75 8.1 7.81 7.87 8.06C7.65 8.31 7.02 8.9 7.02 10.11C7.02 11.32 7.9 12.49 8.02 12.65C8.15 12.82 9.76 15.3 12.22 16.36C12.81 16.61 13.26 16.76 13.62 16.88C14.21 17.06 14.75 17.04 15.18 16.97C15.65 16.9 16.64 16.37 16.85 15.79C17.05 15.21 17.05 14.71 16.99 14.61C16.93 14.51 16.81 14.45 16.56 14.41Z" })
		})
	});
}
/** 5. Official Slack Logo (User Attachment) */
function SlackLogo({ className = "size-6" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ImageLogo, {
		src: "/assets/aistudio/ae64efba-a20f-455c-9bba-42b8c3dc32f2_1f4325a1.jpeg",
		alt: "Slack",
		className,
		bg: "bg-white",
		contain: true
	});
}
/** 6. Official Google Maps Logo */
function GoogleMapsLogo({ className = "size-6" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ImageLogo, {
		src: "/assets/aistudio/04336315-6325-42f9-88ba-8d011728bf51_09d7ecf9.jpeg",
		alt: "Google Maps Platform",
		className,
		bg: "bg-white"
	});
}
/** 7. Official GitHub Logo */
function GitHubLogo({ className = "size-6" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: cn("flex items-center justify-center rounded-xl bg-black text-white p-1", className),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
			className: "size-full fill-white",
			viewBox: "0 0 98 96",
			xmlns: "http://www.w3.org/2000/svg",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				fillRule: "evenodd",
				clipRule: "evenodd",
				d: "M48.854 0C21.839 0 0 22 0 49.217c0 21.756 13.993 40.172 33.405 46.69 2.427.49 3.316-1.059 3.316-2.36 0-1.141-.08-5.052-.08-9.127-13.59 2.934-16.42-5.867-16.42-5.867-2.184-5.704-5.42-7.17-5.42-7.17-4.448-3.015.324-3.015.324-3.015 4.934.326 7.523 5.052 7.523 5.052 4.367 7.496 11.404 5.378 14.235 4.074.404-3.178 1.699-5.378 3.074-6.6-10.839-1.141-22.243-5.378-22.243-24.283 0-5.378 1.94-9.778 5.014-13.2-.485-1.222-2.184-6.275.486-13.038 0 0 4.125-1.304 13.426 5.052a46.97 46.97 0 0 1 12.214-1.63c4.125 0 8.33.571 12.213 1.63 9.302-6.356 13.427-5.052 13.427-5.052 2.67 6.763.97 11.816.485 13.038 3.155 3.422 5.015 7.822 5.015 13.2 0 18.905-11.404 23.06-22.324 24.283 1.78 1.548 3.316 4.481 3.316 9.126 0 6.6-.08 11.897-.08 13.526 0 1.304.89 2.853 3.316 2.364 19.412-6.52 33.405-24.935 33.405-46.691C97.707 22 75.788 0 48.854 0z"
			})
		})
	});
}
/** 8. Official Stripe Logo (Crisp edge-to-edge vector) */
function StripeLogo({ className = "size-8" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: cn("relative flex shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-[#635BFF] text-white shadow-md p-1.5 select-none", className),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
			className: "size-full",
			viewBox: "0 0 100 100",
			fill: "none",
			xmlns: "http://www.w3.org/2000/svg",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M43.7 39.5c0-3.8 3.2-5.7 8.3-5.7 7.2 0 16.2 2.3 23.2 6V20.5c-7.7-3-16.3-4.3-23.3-4.3-19.7 0-32.7 10.2-32.7 27.3 0 26.7 36.7 22.5 36.7 34 0 4.5-3.8 6-9.2 6-8.3 0-18.7-3.5-26.3-7.8v19.5c8.5 3.7 17.8 5.5 26 5.5 20.2 0 33.8-10 33.8-27.8 0-28.5-36.5-23.5-36.5-33.4z",
				fill: "white"
			})
		})
	});
}
/** 9. Official Supabase Logo (Crisp emerald lightning bolt on deep obsidian card) */
function SupabaseLogo({ className = "size-8" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: cn("relative flex shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-[#11181C] p-1.5 shadow-md border border-[#3ECF8E]/35 select-none", className),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			className: "size-full drop-shadow-xs",
			viewBox: "0 0 109 113",
			fill: "none",
			xmlns: "http://www.w3.org/2000/svg",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("defs", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("linearGradient", {
					id: "sb_grad_1",
					x1: "53.9738",
					y1: "54.974",
					x2: "94.1635",
					y2: "71.8295",
					gradientUnits: "userSpaceOnUse",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", { stopColor: "#249361" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
						offset: "1",
						stopColor: "#3ECF8E"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("linearGradient", {
					id: "sb_grad_2",
					x1: "36.1558",
					y1: "30.578",
					x2: "54.4844",
					y2: "65.0806",
					gradientUnits: "userSpaceOnUse",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
						stopColor: "#000000",
						stopOpacity: "0.4"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
						offset: "1",
						stopColor: "#000000",
						stopOpacity: "0"
					})]
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
					d: "M63.7076 110.284C60.8481 113.885 55.0502 111.912 54.9813 107.314L53.9738 40.0627L99.1935 40.0627C107.384 40.0627 111.952 49.5228 106.859 55.9374L63.7076 110.284Z",
					fill: "url(#sb_grad_1)"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
					d: "M63.7076 110.284C60.8481 113.885 55.0502 111.912 54.9813 107.314L53.9738 40.0627L99.1935 40.0627C107.384 40.0627 111.952 49.5228 106.859 55.9374L63.7076 110.284Z",
					fill: "url(#sb_grad_2)"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
					d: "M45.317 2.07103C48.1765 -1.53037 53.9745 0.442937 54.0434 5.041L54.4849 72.2922H9.83113C1.64038 72.2922 -2.92775 62.8321 2.1655 56.4175L45.317 2.07103Z",
					fill: "#3ECF8E"
				})
			]
		})
	});
}
/** 10. Official Razorpay Logo (Crisp angled razor blades & deep navy brand badge) */
function RazorpayLogo({ className = "size-8" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: cn("relative flex shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-[#072654] via-[#0A326E] to-[#020B1F] shadow-md border border-[#3395FF]/35 p-1.5 select-none", className),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			className: "size-full",
			viewBox: "0 0 64 64",
			fill: "none",
			xmlns: "http://www.w3.org/2000/svg",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("defs", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("linearGradient", {
					id: "rzp_blue",
					x1: "20",
					y1: "52",
					x2: "52",
					y2: "12",
					gradientUnits: "userSpaceOnUse",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
						offset: "0%",
						stopColor: "#1D7AFC"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
						offset: "100%",
						stopColor: "#5BB8FF"
					})]
				}) }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
					d: "M37.5 11L53 11L39.5 53H28.5L36.5 27.5L26.5 34.5L37.5 11Z",
					fill: "url(#rzp_blue)"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
					d: "M13 53L22.5 32.5L33 25.5L24 53H13Z",
					fill: "#FFFFFF"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
					d: "M37.5 11L53 11L46.2 21.8L35 24.5L37.5 11Z",
					fill: "#93D2FF",
					fillOpacity: "0.45"
				})
			]
		})
	});
}
/** Official Pay / Superpay Geometric Card-Shield Emblem */
function SuperpayLogo({ className = "size-8" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: cn("relative flex shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-[#0F172A] via-[#1E293B] to-[#0B1120] shadow-md border border-cyan-400/35 p-1.5 select-none", className),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			className: "size-full drop-shadow-xs",
			viewBox: "0 0 64 64",
			fill: "none",
			xmlns: "http://www.w3.org/2000/svg",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("defs", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("linearGradient", {
					id: "pay_metal_grad",
					x1: "12",
					y1: "10",
					x2: "52",
					y2: "54",
					gradientUnits: "userSpaceOnUse",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
							offset: "0%",
							stopColor: "#FFFFFF"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
							offset: "55%",
							stopColor: "#BAE6FD"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
							offset: "100%",
							stopColor: "#38BDF8"
						})
					]
				}) }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: "8",
					y: "14",
					width: "48",
					height: "36",
					rx: "8",
					fill: "#1E293B",
					stroke: "url(#pay_metal_grad)",
					strokeWidth: "2.5"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: "8",
					y: "22",
					width: "48",
					height: "7",
					fill: "#38BDF8",
					fillOpacity: "0.85"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
					d: "M17 41V33H22C24.2 33 25.5 34.1 25.5 35.8C25.5 37.5 24.2 38.6 22 38.6H19.4V41H17ZM19.4 36.7H21.7C22.6 36.7 23.1 36.3 23.1 35.8C23.1 35.2 22.6 34.9 21.7 34.9H19.4V36.7Z",
					fill: "white"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "44",
					cy: "37.5",
					r: "4",
					fill: "#38BDF8"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "48.5",
					cy: "37.5",
					r: "4",
					fill: "#A5F3FC",
					fillOpacity: "0.75"
				})
			]
		})
	});
}
/** 11. Official RuPay Logo (Card payment network) */
function RuPayLogo({ className = "size-8" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: cn("relative flex shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-[#032952] text-white shadow-md border border-cyan-400/30 p-1.5 select-none", className),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			className: "size-full",
			viewBox: "0 0 100 50",
			fill: "none",
			xmlns: "http://www.w3.org/2000/svg",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
					x: "6",
					y: "34",
					fontFamily: "system-ui, -apple-system, sans-serif",
					fontWeight: "900",
					fontSize: "26",
					fill: "#FFFFFF",
					letterSpacing: "0.5",
					children: "RuPay"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
					d: "M78 12L88 25L78 38H69L79 25L69 12H78Z",
					fill: "#00A9E0"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
					d: "M86 12L96 25L86 38H79L89 25L79 12H86Z",
					fill: "#F37023"
				})
			]
		})
	});
}
/** 12. Official PayU Logo (Geometric vector badge without bitmap/system fonts) */
function PayULogo({ className = "size-8" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: cn("relative flex shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-[#002B36] shadow-md border border-[#A6C307]/45 p-1.5 select-none", className),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			className: "size-full",
			viewBox: "0 0 64 64",
			fill: "none",
			xmlns: "http://www.w3.org/2000/svg",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
					d: "M12 46V18H23C28.8 18 32.5 21.3 32.5 26.5C32.5 31.7 28.8 35 23 35H18V46H12ZM18 29.8H22.4C24.9 29.8 26.5 28.5 26.5 26.5C26.5 24.5 24.9 23.2 22.4 23.2H18V29.8Z",
					fill: "#A6C307"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
					d: "M35 20V35.5C35 41.8 39.2 46.5 45.5 46.5C51.8 46.5 56 41.8 56 35.5V20H49.8V35.2C49.8 38.4 48 40.6 45.5 40.6C43 40.6 41.2 38.4 41.2 35.2V20H35Z",
					fill: "#00D1B2"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "52.5",
					cy: "14",
					r: "3.5",
					fill: "#A6C307"
				})
			]
		})
	});
}
/** 13. Official Firebase Logo */
function FirebaseLogo({ className = "size-6" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ImageLogo, {
		src: "/assets/aistudio/685e061f-7608-4d64-8567-cd5ad39a0597_c1a90823.jpeg",
		alt: "Firebase",
		className,
		bg: "bg-white"
	});
}
/** 14. Official OpenAI / ChatGPT Logo */
function OpenAILogo({ className = "size-6" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ImageLogo, {
		src: "/assets/aistudio/e02c67f9-3c68-4849-bd70-4ff6e32ae010_b061ac16.jpeg",
		alt: "OpenAI",
		className,
		bg: "bg-white"
	});
}
/** 15. Official Shopify Logo */
function ShopifyLogo({ className = "size-6" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ImageLogo, {
		src: "/assets/aistudio/edb8a76c-a6cb-4081-96b6-51fbd4d1850d_04338acd.jpeg",
		alt: "Shopify",
		className,
		bg: "bg-white"
	});
}
/** 16. Official Notion Logo (User Attachment: 3D cube with N) */
function NotionLogo({ className = "size-6" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ImageLogo, {
		src: "/assets/aistudio/614b8c1c-736e-4b02-b02e-15a1f1b73855_eff2fb97.jpeg",
		alt: "Notion",
		className,
		bg: "bg-white"
	});
}
/** 17. Official Twilio Logo (Red circle with 4 dots) */
function TwilioLogo({ className = "size-8" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: cn("relative flex shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-[#F22F46] text-white shadow-md border border-red-400/40 select-none p-1.5", className),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			className: "size-full",
			viewBox: "0 0 100 100",
			fill: "none",
			xmlns: "http://www.w3.org/2000/svg",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "50",
					cy: "50",
					r: "48",
					fill: "#F22F46"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "36",
					cy: "36",
					r: "10",
					fill: "white"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "64",
					cy: "36",
					r: "10",
					fill: "white"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "36",
					cy: "64",
					r: "10",
					fill: "white"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "64",
					cy: "64",
					r: "10",
					fill: "white"
				})
			]
		})
	});
}
/** 18. Official Google Analytics 4 (GA4) Logo */
function GoogleAnalyticsLogo({ className = "size-6" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: cn("flex items-center justify-center rounded-xl bg-[#F9AB00]/10 p-1", className),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			className: "size-full",
			viewBox: "0 0 24 24",
			xmlns: "http://www.w3.org/2000/svg",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
					d: "M22.5 19.5h-3a1.5 1.5 0 0 1-1.5-1.5v-12a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 24 6v12a1.5 1.5 0 0 1-1.5 1.5z",
					fill: "#F9AB00"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
					d: "M13.5 19.5h-3a1.5 1.5 0 0 1-1.5-1.5V10.5A1.5 1.5 0 0 1 10.5 9h3a1.5 1.5 0 0 1 1.5 1.5V18a1.5 1.5 0 0 1-1.5 1.5z",
					fill: "#E37400"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "3",
					cy: "16.5",
					r: "3",
					fill: "#E37400"
				})
			]
		})
	});
}
/** 19. Official PostHog Analytics Logo */
function PostHogLogo({ className = "size-6" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ImageLogo, {
		src: "/assets/aistudio/02ddb0ba-d7f5-4515-baf4-3882189127b6_58f26810.jpeg",
		alt: "PostHog",
		className,
		bg: "bg-[#f4efe8]"
	});
}
/** 20. Official Mixpanel Analytics Logo */
function MixpanelLogo({ className = "size-6" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: cn("flex items-center justify-center rounded-xl bg-[#7856FF] text-white p-1", className),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			className: "size-full fill-white",
			viewBox: "0 0 24 24",
			xmlns: "http://www.w3.org/2000/svg",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "7",
					cy: "12",
					r: "2.5",
					fill: "#FFFFFF"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "12",
					cy: "8",
					r: "2.5",
					fill: "#FFFFFF"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "17",
					cy: "15",
					r: "2.5",
					fill: "#FFFFFF"
				})
			]
		})
	});
}
/** 21. Official ChatGPT Logo */
function ChatGPTLogo({ className = "size-6" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ImageLogo, {
		src: "/assets/aistudio/e02c67f9-3c68-4849-bd70-4ff6e32ae010_b061ac16.jpeg",
		alt: "ChatGPT",
		className,
		bg: "bg-white"
	});
}
/** 22. Official Google Gemini Logo */
function GeminiLogo({ className = "size-6" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ImageLogo, {
		src: "/assets/aistudio/9246c017a519cf7eabc1c51ddda285bd78e4c479e8485b06c1b2bb9fe4a1d609_40447905.png",
		alt: "Google Gemini",
		className,
		bg: "bg-white"
	});
}
/** 23. Official ElevenLabs Logo */
function ElevenLabsLogo({ className = "size-6" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: cn("relative flex shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-black text-white p-2 shadow-md border border-white/20 select-none", className),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			className: "size-full fill-white",
			viewBox: "0 0 24 24",
			xmlns: "http://www.w3.org/2000/svg",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "7",
				y: "4",
				width: "3.5",
				height: "16",
				rx: "1.75",
				fill: "white"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "13.5",
				y: "4",
				width: "3.5",
				height: "16",
				rx: "1.75",
				fill: "white"
			})]
		})
	});
}
/** 24. Official Claude Anthropic Logo (User Attachment: Coral starburst) */
function ClaudeLogo({ className = "size-6" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ImageLogo, {
		src: "/assets/aistudio/1ca5834c-8d05-4c3c-851d-374edec2f095_7545b45f.jpeg",
		alt: "Claude Anthropic",
		className,
		bg: "bg-[#D97757]",
		contain: true
	});
}
/** 25. Official Perplexity AI Logo (User Attachment: Black box with white geometric asterisk) */
function PerplexityLogo({ className = "size-6" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ImageLogo, {
		src: "/assets/aistudio/36487797-f2d8-4498-8ec8-2102ae299b0d_60156cad.jpeg",
		alt: "Perplexity AI",
		className,
		bg: "bg-black",
		contain: true
	});
}
/** 26. Official Spotify Logo (User Attachment: Green circle with 3 black sound waves) */
function SpotifyLogo({ className = "size-6" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ImageLogo, {
		src: "/assets/aistudio/85162ec2-ee72-4891-9809-2481f744c08e_a8d86e1d.jpeg",
		alt: "Spotify",
		className,
		bg: "bg-white",
		contain: true
	});
}
/** 27. Official Zoom Logo */
function ZoomLogo({ className = "size-6" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ImageLogo, {
		src: "/assets/aistudio/1ec5660d-efea-4aa5-9fb0-fe91bb874049_d15121bd.jpeg",
		alt: "Zoom",
		className,
		bg: "bg-white"
	});
}
/** 28. Official Apple Sign-In Logo (Crisp centered silhouette with balanced margins) */
function AppleLogo({ className = "size-8" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: cn("relative flex shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-b from-[#1C1C1E] to-[#000000] text-white shadow-md border border-zinc-700/70 p-2 select-none", className),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
			className: "size-full fill-white",
			viewBox: "0 0 64 64",
			xmlns: "http://www.w3.org/2000/svg",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M40.3 33.4c-.1-5.6 4.6-8.4 4.8-8.5-2.6-3.8-6.7-4.4-8.1-4.5-3.4-.3-6.7 2-8.5 2-1.8 0-4.5-2-7.4-1.9-3.8.1-7.3 2.2-9.2 5.6-4 6.9-1 17.1 2.8 22.7 1.9 2.7 4.1 5.8 7 5.7 2.8-.1 3.9-1.8 7.3-1.8 3.4 0 4.4 1.8 7.4 1.7 3.1-.1 5-2.8 6.9-5.5 2.2-3.2 3-6.2 3.1-6.4-.1-.1-5.9-2.3-6.1-9.1zM34.8 16.9c1.6-1.9 2.6-4.5 2.3-7.1-2.2.1-4.9 1.5-6.5 3.3-1.4 1.6-2.7 4.3-2.3 6.9 2.5.2 5-1.2 6.5-3.1z" })
		})
	});
}
/** 28b. Official Apple Pay Logo */
function ApplePayLogo({ className = "size-8" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: cn("relative flex shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-zinc-950 to-zinc-800 text-white shadow-md border border-zinc-700 p-1.5 select-none", className),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			className: "size-full",
			viewBox: "0 0 64 64",
			fill: "none",
			xmlns: "http://www.w3.org/2000/svg",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: "4",
					y: "12",
					width: "56",
					height: "40",
					rx: "8",
					stroke: "white",
					strokeOpacity: "0.22",
					strokeWidth: "2"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
					d: "M22.5 27.3c.9-1.1 1.5-2.6 1.3-4.1-1.3.1-2.9.9-3.8 2-.8.9-1.5 2.4-1.3 3.9 1.4.1 2.9-.7 3.8-1.8zm1.4 2.2c-2.1-.1-3.9 1.2-4.9 1.2s-2.5-1.1-4.2-1.1c-2.1 0-4.1 1.2-5.2 3.1-2.2 3.8-.6 9.5 1.6 12.6 1 1.5 2.3 3.2 4 3.1 1.6-.1 2.2-1 4.1-1s2.4 1 4.1 1c1.7 0 2.8-1.5 3.8-3 1.2-1.8 1.7-3.5 1.7-3.6-.1 0-3.3-1.3-3.3-5.1 0-3.2 2.6-4.7 2.7-4.8-1.5-2.2-3.8-2.4-4.4-2.4z",
					fill: "white"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
					d: "M35.5 41V27.5H40.6C43.5 27.5 45.4 29.2 45.4 31.8C45.4 34.4 43.5 36.1 40.6 36.1H37.8V41H35.5ZM37.8 34.1H40.3C41.9 34.1 42.9 33.2 42.9 31.8C42.9 30.4 41.9 29.5 40.3 29.5H37.8V34.1Z",
					fill: "white"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
					d: "M51 30.8C53.6 30.8 55.2 32.1 55.2 34.6V41H53.1V39.6C52.5 40.6 51.3 41.2 49.9 41.2C47.9 41.2 46.6 40 46.6 38.2C46.6 36.3 48 35.3 50.4 35.1L53 34.9V34.4C53 33.1 52.2 32.5 50.8 32.5C49.6 32.5 48.8 33 48.5 33.8H46.6C46.9 31.9 48.6 30.8 51 30.8ZM53 36.4L50.8 36.6C49.4 36.7 48.7 37.3 48.7 38.2C48.7 39.1 49.4 39.6 50.5 39.6C51.9 39.6 53 38.6 53 37.2V36.4Z",
					fill: "#38BDF8"
				})
			]
		})
	});
}
/** 28c. Official Apple Car / CarPlay Logo (Authentic CarPlay HUD badge with gradient navigation play triangle & sidebar dock) */
function AppleCarLogo({ className = "size-8" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: cn("relative flex shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-[#0A1020] via-[#111C33] to-[#090F1D] text-white shadow-md border border-sky-400/35 p-1.5 select-none", className),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			className: "size-full",
			viewBox: "0 0 64 64",
			fill: "none",
			xmlns: "http://www.w3.org/2000/svg",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("defs", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("linearGradient", {
					id: "carplay_badge",
					x1: "18",
					y1: "10",
					x2: "54",
					y2: "54",
					gradientUnits: "userSpaceOnUse",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
							offset: "0%",
							stopColor: "#38BDF8"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
							offset: "50%",
							stopColor: "#0EA5E9"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
							offset: "100%",
							stopColor: "#2563EB"
						})
					]
				}) }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: "6",
					y: "10",
					width: "10",
					height: "44",
					rx: "4",
					fill: "#1E293B",
					stroke: "#334155",
					strokeWidth: "1.2"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: "8.5",
					y: "15",
					width: "5",
					height: "5",
					rx: "1.5",
					fill: "#22C55E"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: "8.5",
					y: "24",
					width: "5",
					height: "5",
					rx: "1.5",
					fill: "#38BDF8"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: "8.5",
					y: "33",
					width: "5",
					height: "5",
					rx: "1.5",
					fill: "#F43F5E"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "11",
					cy: "47",
					r: "2.2",
					fill: "#94A3B8"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: "19",
					y: "10",
					width: "39",
					height: "44",
					rx: "11",
					fill: "url(#carplay_badge)"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
					d: "M32.2 21.8C32.2 20.4 33.7 19.6 34.9 20.3L48.3 29.5C49.4 30.2 49.4 31.8 48.3 32.5L34.9 41.7C33.7 42.4 32.2 41.6 32.2 40.2V21.8Z",
					fill: "#FFFFFF"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "27",
					cy: "44.5",
					r: "2",
					fill: "#BAE6FD",
					fillOpacity: "0.85"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: "31",
					y: "43.3",
					width: "15",
					height: "2.4",
					rx: "1.2",
					fill: "#FFFFFF",
					fillOpacity: "0.65"
				})
			]
		})
	});
}
/** 29. Official PayPal Logo (Crisp centered layered double 'P' monogram with balanced padding) */
function PayPalLogo({ className = "size-8" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: cn("relative flex shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-white shadow-sm border border-slate-200 select-none p-1.5", className),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			className: "size-full",
			viewBox: "0 0 64 64",
			fill: "none",
			xmlns: "http://www.w3.org/2000/svg",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
					d: "M21.4 10H36.8C43.6 10 48.2 13.1 47.2 20.6C46.2 28.4 40.4 32.8 32.4 32.8H26.4L23.5 50H15.2L21.4 10Z",
					fill: "#003087"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
					d: "M26.8 18.8H42.2C48.8 18.8 53.1 22.1 52.1 29.2C51.1 36.8 45.3 41.2 37.3 41.2H31.5L28.7 54H20.6L26.8 18.8Z",
					fill: "#0079C1"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
					d: "M26.8 18.8H42.2C44.1 18.8 45.8 19.2 47.2 19.9C47.2 20.1 47.2 20.4 47.2 20.6C46.2 28.4 40.4 32.8 32.4 32.8H26.4L24.6 41.2H22.8L26.8 18.8Z",
					fill: "#001C64"
				})
			]
		})
	});
}
/** 30. Official Runway AI Video Generation Tool Logo (User Attachment: Neon yellow with black wavy loop) */
function RunwayLogo({ className = "size-6" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ImageLogo, {
		src: "/assets/aistudio/e46ceeb4-9e92-4c59-9007-52f1b4386fa6_03bb210e.jpeg",
		alt: "Runway AI Video Generation",
		className,
		bg: "bg-[#CCFF00]"
	});
}
/** 31. Official Airtable 3D Modular Blocks Logo (Top yellow, left cyan, right coral) */
function AirtableLogo({ className = "size-6" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: cn("relative flex shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-[#181F2C] p-1.5 shadow-md border border-amber-400/30 select-none", className),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			className: "size-full",
			viewBox: "0 0 100 100",
			fill: "none",
			xmlns: "http://www.w3.org/2000/svg",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
					d: "M47.7 13.4C48.9 12.6 50.5 12.6 51.7 13.4L87.8 35.8C89.5 36.9 89.2 39.5 87.2 40.2L51.9 52.4C50.7 52.8 49.3 52.8 48.1 52.4L12.8 40.2C10.8 39.5 10.5 36.9 12.2 35.8L47.7 13.4Z",
					fill: "#FCB400"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
					d: "M48 57.3V89.4C48 90.7 46.8 91.7 45.5 91.3L12.5 80.3C11.6 80 11 79.1 11 78.2V46.6C11 45.4 12.3 44.5 13.4 45L46.4 55.6C47.4 55.9 48 56.6 48 57.3Z",
					fill: "#18BFFF"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
					d: "M52 57.3V89.4C52 90.7 53.2 91.7 54.5 91.3L87.5 80.3C88.4 80 89 79.1 89 78.2V46.6C89 45.4 87.7 44.5 86.6 45L53.6 55.6C52.6 55.9 52 56.6 52 57.3Z",
					fill: "#ED3F69"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
					d: "M50 54V90",
					stroke: "#0F172A",
					strokeWidth: "2.5",
					strokeLinecap: "round"
				})
			]
		})
	});
}
/** 32. Official Linear Dev Logo */
function LinearLogo({ className = "size-6" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ImageLogo, {
		src: "/assets/aistudio/edf275d9-0ead-401d-a7c6-0eb440bd52d4_25e1df08.jpeg",
		alt: "Linear",
		className,
		bg: "bg-white"
	});
}
/** 33. Official Hugging Face Logo (🤗 on golden yellow) */
function HuggingFaceLogo({ className = "size-8" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: cn("relative flex shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-[#FFD21E] shadow-md border border-amber-400/50 p-1 select-none", className),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "text-2xl leading-none select-none",
			children: "🤗"
		})
	});
}
export { SpotifyLogo as A, getUserCredits as B, PerplexityLogo as C, RunwayLogo as D, RuPayLogo as E, WhatsAppLogo as F, ZoomLogo as I, deductUserCredit as L, SupabaseLogo as M, SuperpayLogo as N, ShopifyLogo as O, TwilioLogo as P, getActiveSubscription as R, PayULogo as S, RazorpayLogo as T, setUserAddress as V, LinearLogo as _, ChatGPTLogo as a, OpenAILogo as b, FirebaseLogo as c, GmailLogo as d, GoogleAnalyticsLogo as f, HuggingFaceLogo as g, GoogleSheetsLogo as h, ApplePayLogo as i, StripeLogo as j, SlackLogo as k, GeminiLogo as l, GoogleMapsLogo as m, AppleCarLogo as n, ClaudeLogo as o, GoogleDriveLogo as p, AppleLogo as r, ElevenLabsLogo as s, AirtableLogo as t, GitHubLogo as u, MixpanelLogo as v, PostHogLogo as w, PayPalLogo as x, NotionLogo as y, getUserAddress as z };
