import { i as __toESM } from "./rolldown-runtime-BtDSRbSq.js";
import { r as require_react } from "./useRouter-C_YJGQG8.js";
import { t as CircleAlert } from "./circle-alert-B5CH0e0V.js";
import { t as ArrowRight } from "./arrow-right-D6AHw5pJ.js";
import { T as cn, mt as CircleCheck, pt as Clock, tt as LoaderCircle, yt as createLucideIcon } from "./index-CLPoAEha.js";
import { t as Mail } from "./mail-QF_S22ue.js";
import { t as require_jsx_runtime } from "./jsx-runtime-iS9gvXLo.js";
/**
* @license lucide-react v0.575.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Pen = createLucideIcon("pen", [["path", {
	d: "M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z",
	key: "1a8usu"
}]]);
// src/components/otp-verification.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
function OtpVerification({ target, verifying = false, resendLoading = false, countdown, notice, issuedPinPreview, serverError, onClearServerError, onVerify, onResend, onBack }) {
	const [digits, setDigits] = (0, import_react.useState)([
		"",
		"",
		"",
		"",
		"",
		""
	]);
	const [validationError, setValidationError] = (0, import_react.useState)(null);
	const inputRefs = (0, import_react.useRef)([]);
	(0, import_react.useEffect)(() => {
		setDigits([
			"",
			"",
			"",
			"",
			"",
			""
		]);
		setValidationError(null);
		const raf = requestAnimationFrame(() => {
			inputRefs.current[0]?.focus();
		});
		const timer = setTimeout(() => {
			inputRefs.current[0]?.focus();
		}, 80);
		return () => {
			cancelAnimationFrame(raf);
			clearTimeout(timer);
		};
	}, [target]);
	const activeError = validationError || serverError || null;
	const isComplete = digits.every((d) => /^[0-9]$/.test(d));
	function validateAndSubmit(codeOverride) {
		const code = codeOverride ?? digits.join("");
		if (code.length < 6 || !/^[0-9]{6}$/.test(code)) {
			setValidationError("Please enter all 6 numeric digits of your verification code.");
			const firstEmpty = digits.findIndex((d) => !/^[0-9]$/.test(d));
			inputRefs.current[firstEmpty >= 0 ? firstEmpty : 0]?.focus();
			return;
		}
		setValidationError(null);
		onVerify(code);
	}
	function handleChange(index, rawValue) {
		onClearServerError?.();
		if (rawValue && !/[0-9]/.test(rawValue)) {
			setValidationError("Only numeric digits (0–9) are allowed.");
			return;
		}
		const cleaned = rawValue.replace(/[^0-9]/g, "");
		setValidationError(null);
		if (cleaned.length > 1) {
			const next = [...digits];
			const chars = cleaned.slice(0, 6 - index).split("");
			if (cleaned.length >= 6) {
				const full = cleaned.slice(0, 6).split("");
				setDigits(full);
				inputRefs.current[5]?.focus();
				validateAndSubmit(full.join(""));
				return;
			}
			chars.forEach((ch, offset) => {
				if (index + offset < 6) next[index + offset] = ch;
			});
			setDigits(next);
			const nextFocus = Math.min(index + chars.length, 5);
			inputRefs.current[nextFocus]?.focus();
			if (next.every((d) => /^[0-9]$/.test(d))) validateAndSubmit(next.join(""));
			return;
		}
		const next = [...digits];
		next[index] = cleaned;
		setDigits(next);
		if (cleaned && index < 5) inputRefs.current[index + 1]?.focus();
		if (next.every((d) => /^[0-9]$/.test(d))) validateAndSubmit(next.join(""));
	}
	function handleKeyDown(index, e) {
		if (e.key === "Backspace") {
			onClearServerError?.();
			setValidationError(null);
			if (digits[index]) {
				const next = [...digits];
				next[index] = "";
				setDigits(next);
				e.preventDefault();
				return;
			}
			if (index > 0) {
				const next = [...digits];
				next[index - 1] = "";
				setDigits(next);
				inputRefs.current[index - 1]?.focus();
				e.preventDefault();
			}
		} else if (e.key === "ArrowLeft" && index > 0) {
			inputRefs.current[index - 1]?.focus();
			e.preventDefault();
		} else if (e.key === "ArrowRight" && index < 5) {
			inputRefs.current[index + 1]?.focus();
			e.preventDefault();
		} else if (e.key === "Enter") {
			e.preventDefault();
			validateAndSubmit();
		}
	}
	function handlePaste(index, e) {
		const cleaned = e.clipboardData.getData("text").replace(/[^0-9]/g, "");
		if (!cleaned) {
			e.preventDefault();
			setValidationError("Clipboard does not contain numeric OTP digits.");
			return;
		}
		e.preventDefault();
		onClearServerError?.();
		setValidationError(null);
		if (cleaned.length >= 6) {
			const full = cleaned.slice(0, 6).split("");
			setDigits(full);
			inputRefs.current[5]?.focus();
			validateAndSubmit(full.join(""));
			return;
		}
		const next = [...digits];
		for (let i = 0; i < cleaned.length && index + i < 6; i++) next[index + i] = cleaned[i];
		setDigits(next);
		const targetIdx = Math.min(index + cleaned.length, 5);
		inputRefs.current[targetIdx]?.focus();
		if (next.every((d) => /^[0-9]$/.test(d))) validateAndSubmit(next.join(""));
	}
	async function handleResendClick() {
		if (countdown > 0 || resendLoading) return;
		setDigits([
			"",
			"",
			"",
			"",
			"",
			""
		]);
		setValidationError(null);
		onClearServerError?.();
		await onResend();
		requestAnimationFrame(() => {
			inputRefs.current[0]?.focus();
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mb-5",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-2.5 mb-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex size-9 items-center justify-center rounded-xl bg-blue-600/15 border border-blue-500/30 text-blue-400",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mail, { className: "size-5" })
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-xl font-bold tracking-tight text-white",
					children: "Verify OTP Code"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-[11px] text-slate-400",
					children: "Check your email inbox for your 6-digit code"
				})] })]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between gap-2 rounded-xl border border-slate-800/80 bg-[#060c1d] px-3 py-2 text-xs text-slate-400 mt-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "font-mono text-slate-200 truncate",
					children: target
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: onBack,
					className: "inline-flex items-center gap-1 text-blue-400 hover:text-blue-300 font-medium shrink-0 cursor-pointer",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pen, { className: "size-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Change" })]
				})]
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mb-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs leading-relaxed text-emerald-200",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-start gap-2.5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "size-4 text-emerald-400 shrink-0 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "flex-1",
					children: notice || `We sent a 6-digit verification code to ${target}. Enter the code from your email below (check spam/promotions if needed).`
				})]
			}), issuedPinPreview && /^[0-9]{6}$/.test(issuedPinPreview) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-2.5 flex items-center justify-between gap-2 rounded-lg border border-blue-500/30 bg-[#060c1d]/80 px-3 py-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2 text-[11px] text-slate-300",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Issued 6-Digit PIN:" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-mono text-sm font-bold tracking-[0.2em] text-blue-300",
						children: issuedPinPreview
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					disabled: verifying,
					onClick: () => {
						const full = issuedPinPreview.split("");
						setDigits(full);
						setValidationError(null);
						onClearServerError?.();
						validateAndSubmit(issuedPinPreview);
					},
					className: "rounded-md bg-blue-600 hover:bg-blue-500 px-2.5 py-1 text-[11px] font-semibold text-white transition disabled:opacity-50 cursor-pointer",
					children: "Fill & Verify"
				})]
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "my-4",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid grid-cols-6 gap-2",
				role: "group",
				"aria-label": "6-digit OTP verification code",
				children: digits.map((digit, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					ref: (el) => {
						inputRefs.current[idx] = el;
					},
					type: "text",
					inputMode: "numeric",
					autoComplete: idx === 0 ? "one-time-code" : "off",
					"aria-label": `OTP digit ${idx + 1}`,
					disabled: verifying,
					maxLength: 6,
					value: digit,
					onChange: (e) => handleChange(idx, e.target.value),
					onKeyDown: (e) => handleKeyDown(idx, e),
					onPaste: (e) => handlePaste(idx, e),
					onFocus: (e) => e.target.select(),
					className: cn("h-12 w-full rounded-xl text-center text-lg font-bold font-mono tabular-nums outline-none transition disabled:opacity-60", activeError ? "border-2 border-red-500/70 bg-red-950/20 text-white focus:border-red-400" : digit ? "border-2 border-blue-500 bg-blue-950/60 text-white" : "border border-slate-800 bg-[#060c1d] text-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20")
				}, idx))
			}), activeError && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				role: "alert",
				className: "mt-2.5 flex items-center gap-1.5 text-xs text-red-400 font-medium",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "size-3.5 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: activeError })]
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			onClick: () => validateAndSubmit(),
			disabled: verifying || !isComplete,
			className: "flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold py-3 text-sm transition disabled:opacity-40 cursor-pointer",
			children: verifying ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "size-4 animate-spin" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Verifying…" })] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Verify & Sign In" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "size-4" })] })
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mt-5 flex items-center justify-between text-xs text-slate-400",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: onBack,
				className: "hover:text-white transition cursor-pointer",
				children: "← Back to Sign In"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				disabled: countdown > 0 || resendLoading,
				onClick: handleResendClick,
				className: cn("inline-flex items-center gap-1.5 font-medium transition tabular-nums", countdown > 0 || resendLoading ? "text-slate-500 cursor-not-allowed" : "text-blue-400 hover:text-blue-300 cursor-pointer"),
				children: resendLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "size-3 animate-spin" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Sending…" })] }) : countdown > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "size-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "font-mono",
					children: [
						"Resend in ",
						countdown,
						"s"
					]
				})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Resend OTP" })
			})]
		})
	] });
}
export { OtpVerification as t };
