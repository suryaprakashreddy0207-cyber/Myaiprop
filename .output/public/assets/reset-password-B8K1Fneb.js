import { i as __toESM } from "./rolldown-runtime-BtDSRbSq.js";
import { $ as Lock, Tt as toast, ct as EyeOff, mt as CircleCheck, qt as useNavigate, rt as KeyRound, st as Eye, tt as LoaderCircle, vt as ArrowLeft } from "./index-CLPoAEha.js";
import { r as require_react } from "./useRouter-C_YJGQG8.js";
import { a as normalizeEmailKey } from "./user-session-BtXpMigD.js";
import { r as withBasePath } from "./base-path-guZXxoQf.js";
import { t as OtpVerification } from "./otp-verification-BCGdc91Q.js";
import { t as CircleAlert } from "./circle-alert-B5CH0e0V.js";
import { t as Mail } from "./mail-QF_S22ue.js";
import { t as require_jsx_runtime } from "./jsx-runtime-iS9gvXLo.js";
// src/routes/reset-password.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function ResetPasswordPage() {
	const navigate = useNavigate();
	const [status, setStatus] = (0, import_react.useState)("request");
	const [targetEmail, setTargetEmail] = (0, import_react.useState)("");
	const [otpToken, setOtpToken] = (0, import_react.useState)(null);
	const [resetSessionToken, setResetSessionToken] = (0, import_react.useState)(null);
	const [otpCountdown, setOtpCountdown] = (0, import_react.useState)(45);
	const [otpNotice, setOtpNotice] = (0, import_react.useState)(null);
	const [otpError, setOtpError] = (0, import_react.useState)(null);
	const [verifyingOtp, setVerifyingOtp] = (0, import_react.useState)(false);
	const [sendingOtp, setSendingOtp] = (0, import_react.useState)(false);
	const [errorMessage, setErrorMessage] = (0, import_react.useState)(null);
	const [newPassword, setNewPassword] = (0, import_react.useState)("");
	const [confirmPassword, setConfirmPassword] = (0, import_react.useState)("");
	const [showNewPassword, setShowNewPassword] = (0, import_react.useState)(false);
	const [showConfirmPassword, setShowConfirmPassword] = (0, import_react.useState)(false);
	const [submitting, setSubmitting] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (typeof window === "undefined") return;
		const params = new URLSearchParams(window.location.search);
		const paramEmail = normalizeEmailKey(params.get("email") || "");
		if (paramEmail) setTargetEmail(paramEmail);
	}, []);
	(0, import_react.useEffect)(() => {
		if (status !== "otp" || otpCountdown <= 0) return;
		const timer = setInterval(() => {
			setOtpCountdown((c) => c > 0 ? c - 1 : 0);
		}, 1e3);
		return () => clearInterval(timer);
	}, [status, otpCountdown]);
	async function requestResetOtp(emailInput) {
		const clean = normalizeEmailKey(emailInput);
		if (!clean || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) {
			toast.error("Please enter a valid email address.");
			return;
		}
		setSendingOtp(true);
		setErrorMessage(null);
		setOtpError(null);
		try {
			const res = await fetch(withBasePath("/api/auth/password-reset"), {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					action: "request",
					email: clean
				})
			});
			const data = await res.json().catch(() => ({}));
			if (!res.ok || !data.success) {
				const msg = data.error || "Could not send password reset OTP email. Check server email settings.";
				setErrorMessage(msg);
				toast.error(msg);
				return;
			}
			setTargetEmail(clean);
			setOtpToken(data.otpToken || null);
			setOtpCountdown(45);
			setOtpNotice(`A 6-digit password reset OTP was sent to ${clean}. Enter it below to continue.`);
			setStatus("otp");
			toast.success(`6-digit reset OTP sent to ${clean}`);
		} catch (err) {
			const msg = err?.message || "Could not send password reset OTP.";
			setErrorMessage(msg);
			toast.error(msg);
		} finally {
			setSendingOtp(false);
		}
	}
	async function handleVerifyResetOtp(code) {
		setVerifyingOtp(true);
		setOtpError(null);
		try {
			const res = await fetch(withBasePath("/api/auth/password-reset"), {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					action: "verify",
					email: targetEmail,
					code,
					otpToken
				})
			});
			const data = await res.json().catch(() => ({}));
			if (!res.ok || !data.valid) {
				const msg = data.error || "Invalid or expired 6-digit OTP.";
				setOtpError(msg);
				toast.error(msg);
				return;
			}
			setResetSessionToken(data.resetSessionToken || null);
			setStatus("ready");
			toast.success("OTP verified. Enter your new password.");
		} catch (err) {
			const msg = err?.message || "Failed to verify OTP.";
			setOtpError(msg);
			toast.error(msg);
		} finally {
			setVerifyingOtp(false);
		}
	}
	async function handleResetSubmit(e) {
		e.preventDefault();
		setErrorMessage(null);
		if (newPassword.length < 6) {
			const msg = "Password must be at least 6 characters long.";
			setErrorMessage(msg);
			toast.error(msg);
			return;
		}
		if (newPassword !== confirmPassword) {
			const msg = "Passwords do not match. Please re-enter both fields.";
			setErrorMessage(msg);
			toast.error(msg);
			return;
		}
		setSubmitting(true);
		try {
			const res = await fetch(withBasePath("/api/auth/password-reset"), {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					action: "confirm",
					email: targetEmail,
					resetSessionToken,
					newPassword
				})
			});
			const data = await res.json().catch(() => ({}));
			if (!res.ok || !data.success) throw new Error(data.error || "Could not update password.");
			setStatus("success");
			toast.success("Your password has been reset. You can now sign in.");
		} catch (err) {
			const msg = err?.message || "Failed to reset password.";
			setErrorMessage(msg);
			toast.error(msg);
		} finally {
			setSubmitting(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "relative flex min-h-screen items-center justify-center bg-[#060c1d] px-4 py-8 sm:px-8 font-sans text-slate-100",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "pointer-events-none fixed inset-0 z-0",
			style: { background: "radial-gradient(60% 50% at 25% 20%, rgba(37, 99, 235, 0.14) 0%, rgba(15, 23, 42, 0) 70%), radial-gradient(50% 45% at 80% 75%, rgba(56, 189, 248, 0.08) 0%, rgba(6, 12, 29, 0) 70%)" }
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative z-10 w-full max-w-[440px] rounded-2xl border border-slate-800 bg-[#0a1530] p-6 sm:p-8 shadow-2xl space-y-6",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: withBasePath("/logo.png"),
							alt: "My AI Pro",
							className: "size-9 rounded-xl object-cover border border-white/10"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-base font-bold tracking-tight text-white",
							children: "My AI Pro"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[11px] text-slate-400",
							children: "OTP Password Recovery"
						})] })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => navigate({ to: "/auth" }),
						className: "inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-white transition cursor-pointer whitespace-nowrap shrink-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Back to Sign In" })]
					})]
				}),
				status === "request" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "text-xl font-bold tracking-tight text-white",
							children: "Reset your password"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-xs text-slate-400 leading-relaxed",
							children: "Enter your account email to receive a 6-digit OTP verification code directly in your inbox."
						})] }),
						errorMessage && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							role: "alert",
							className: "flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2.5 text-xs text-red-200",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "size-4 shrink-0 mt-0.5 text-red-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: errorMessage })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
							onSubmit: (e) => {
								e.preventDefault();
								requestResetOtp(targetEmail);
							},
							className: "space-y-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "block text-xs font-medium text-slate-300 mb-1.5",
								children: "Email Address"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative rounded-xl border border-slate-800 bg-[#060c1d] focus-within:border-blue-500 transition",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mail, { className: "pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-500" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "email",
									required: true,
									value: targetEmail,
									onChange: (e) => setTargetEmail(e.target.value),
									placeholder: "name@example.com",
									className: "w-full bg-transparent pl-10 pr-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none"
								})]
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "submit",
								disabled: sendingOtp,
								className: "flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-500 py-2.5 px-4 text-sm font-semibold text-white transition disabled:opacity-50 cursor-pointer whitespace-nowrap",
								children: sendingOtp ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "size-4 animate-spin" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Sending 6-Digit OTP…" })] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Send 6-Digit OTP" })
							})]
						})
					]
				}),
				status === "otp" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OtpVerification, {
					target: targetEmail,
					verifying: verifyingOtp,
					resendLoading: sendingOtp,
					countdown: otpCountdown,
					notice: otpNotice,
					serverError: otpError,
					onClearServerError: () => setOtpError(null),
					onVerify: (code) => handleVerifyResetOtp(code),
					onResend: () => requestResetOtp(targetEmail),
					onBack: () => setStatus("request")
				}),
				status === "ready" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "text-2xl font-bold tracking-tight text-white",
						children: "Set a new password"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-1 text-sm text-slate-400",
						children: ["Creating a new password for ", targetEmail]
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						onSubmit: handleResetSubmit,
						className: "space-y-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "block text-xs font-medium text-slate-300 mb-1.5",
								children: "New Password"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative rounded-xl border border-slate-800 bg-[#060c1d] focus-within:border-blue-500 transition",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-500" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: showNewPassword ? "text" : "password",
										required: true,
										minLength: 6,
										value: newPassword,
										onChange: (e) => {
											setNewPassword(e.target.value);
											setErrorMessage(null);
										},
										placeholder: "At least 6 characters",
										className: "w-full bg-transparent pl-10 pr-10 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setShowNewPassword((v) => !v),
										className: "absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white transition cursor-pointer",
										title: showNewPassword ? "Hide password" : "Show password",
										children: showNewPassword ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EyeOff, { className: "size-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "size-4" })
									})
								]
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "block text-xs font-medium text-slate-300 mb-1.5",
								children: "Confirm New Password"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative rounded-xl border border-slate-800 bg-[#060c1d] focus-within:border-blue-500 transition",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-500" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: showConfirmPassword ? "text" : "password",
										required: true,
										minLength: 6,
										value: confirmPassword,
										onChange: (e) => {
											setConfirmPassword(e.target.value);
											setErrorMessage(null);
										},
										placeholder: "Re-enter your new password",
										className: "w-full bg-transparent pl-10 pr-10 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setShowConfirmPassword((v) => !v),
										className: "absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white transition cursor-pointer",
										title: showConfirmPassword ? "Hide password" : "Show password",
										children: showConfirmPassword ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EyeOff, { className: "size-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "size-4" })
									})
								]
							})] }),
							errorMessage && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								role: "alert",
								className: "flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2.5 text-xs text-red-200",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "size-4 shrink-0 mt-0.5 text-red-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: errorMessage })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "submit",
								disabled: submitting,
								className: "flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-500 py-3 px-4 text-sm font-semibold text-white transition disabled:opacity-50 cursor-pointer whitespace-nowrap",
								children: submitting ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "size-4 animate-spin" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Updating Password…" })] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KeyRound, { className: "size-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Reset Password" })] })
							})
						]
					})]
				}),
				status === "success" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "py-4 space-y-5 text-center",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mx-auto flex size-12 items-center justify-center rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "size-6" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
								className: "text-xl font-bold text-white",
								children: "Password updated"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-slate-400 leading-relaxed",
								children: [
									"Your new password is saved for ",
									targetEmail,
									". Return to sign in and enter your email and new password to receive your 6-digit OTP."
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => navigate({ to: "/auth" }),
							className: "flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-500 py-3 px-4 text-sm font-semibold text-white transition cursor-pointer whitespace-nowrap",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Continue to Sign In" })
						})
					]
				})
			]
		})]
	});
}
export { ResetPasswordPage as component };
