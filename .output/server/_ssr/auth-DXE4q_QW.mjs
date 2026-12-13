import { o as __toESM } from "../_runtime.mjs";
import { M as resolvePostAuthDestination, j as Route$32 } from "./router-B7OpMlde.mjs";
import { _ as signInWithEmailLink, d as isSignInWithEmailLink, f as onAuthStateChanged, h as signInWithCustomToken } from "../_libs/firebase__auth.mjs";
import { m as doc, u as setDoc } from "../_libs/@firebase/firestore+[...].mjs";
import { d as signInWithEmailFirebase, h as signUpWithEmailFirebase, i as db, l as resolvedFirebaseConfig, n as auth, o as getGoogleRedirectResult, p as signInWithGoogleFirebase, u as sendPasswordResetFirebase } from "./client-B7V_UhXt.mjs";
import { r as withBasePath } from "./ssr.mjs";
import { a as getLastRememberedAccount, n as establishUserSession, o as getRegisteredAccounts, r as getActiveUserSession, s as normalizeEmailKey } from "./user-session-CZdEoAIG.mjs";
import { t as OtpVerification } from "./otp-verification-_RrAxQKN.mjs";
import { a as require_jsx_runtime, o as require_react } from "../_libs/react+tanstack__react-query.mjs";
import { S as useNavigate, b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import "../_libs/firebase.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { $n as ArrowRight, Et as Mail, I as ShieldCheck, an as Eye, c as User, er as ArrowLeft, jt as LoaderCircle, kn as CircleAlert, kt as Lock, n as X, on as EyeOff, zt as KeyRound } from "../_libs/lucide-react.mjs";
// node_modules/.nitro/vite/services/ssr/assets/auth-DXE4q_QW.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function withTimeout(promise, ms) {
	return new Promise((resolve, reject) => {
		const timer = setTimeout(() => reject(/* @__PURE__ */ new Error("Auth request timeout")), ms);
		promise.then((val) => {
			clearTimeout(timer);
			resolve(val);
		}).catch((err) => {
			clearTimeout(timer);
			reject(err);
		});
	});
}
function formatFirebaseAuthError(err, fallback) {
	const code = err?.code || "";
	if (code === "auth/unauthorized-domain") return "This domain is not yet authorized in Firebase Console → Authentication → Settings → Authorized domains.";
	if (code === "auth/operation-not-allowed") return "Enable this sign-in provider in Firebase Console → Authentication → Sign-in method.";
	if (code === "auth/popup-blocked") return "Popup was blocked by the browser. Allow popups for this site or try again.";
	if (code === "auth/too-many-requests") return "Too many attempts right now. Please wait a minute and try again.";
	if (code === "auth/network-request-failed") return "Network error contacting Firebase Auth. Please check your connection and retry.";
	if (code === "auth/email-already-in-use") return "An account already exists with this email. Switch to Sign In to log in.";
	if (code === "auth/invalid-credential" || code === "auth/wrong-password") return "Incorrect email or password. Please check your credentials or reset your password.";
	if (code === "auth/weak-password") return "Password is too weak. Please use at least 6 characters.";
	if (code === "auth/invalid-email") return "Please enter a valid email address.";
	return err?.message || fallback;
}
function GoogleIcon({ className = "size-4" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		className,
		viewBox: "0 0 24 24",
		"aria-hidden": "true",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				fill: "#4285F4",
				d: "M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				fill: "#34A853",
				d: "M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				fill: "#FBBC05",
				d: "M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				fill: "#EA4335",
				d: "M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
			})
		]
	});
}
function getAvatarInitials(account) {
	const source = (account.displayName || account.email.split("@")[0] || "U").trim();
	const words = source.split(/\s+/).filter(Boolean);
	if (words.length >= 2) return `${words[0][0] || ""}${words[1][0] || ""}`.toUpperCase();
	return (source.replace(/[^a-zA-Z0-9]/g, "").slice(0, 2) || "MY").toUpperCase();
}
function FirebaseOtpSignIn({ onAuthenticated, onPendingOtpChange, onSubmittingAuthChange, onViewModeChange }) {
	const [viewMode, setViewMode] = (0, import_react.useState)("quick");
	const [rememberedAccount, setRememberedAccount] = (0, import_react.useState)(null);
	const [quickAccountLoading, setQuickAccountLoading] = (0, import_react.useState)(false);
	const [authMode, setAuthMode] = (0, import_react.useState)("signin");
	const [step, setStep] = (0, import_react.useState)("credentials");
	const [email, setEmail] = (0, import_react.useState)("");
	const [password, setPassword] = (0, import_react.useState)("");
	const [fullName, setFullName] = (0, import_react.useState)("");
	const [showPassword, setShowPassword] = (0, import_react.useState)(false);
	const [rememberMe, setRememberMe] = (0, import_react.useState)(true);
	const [otpSentNotice, setOtpSentNotice] = (0, import_react.useState)(null);
	const [issuedPinPreview, setIssuedPinPreview] = (0, import_react.useState)(null);
	const [otpCountdown, setOtpCountdown] = (0, import_react.useState)(45);
	const [resendLoading, setResendLoading] = (0, import_react.useState)(false);
	const [otpToken, setOtpToken] = (0, import_react.useState)(null);
	const [otpServerError, setOtpServerError] = (0, import_react.useState)(null);
	const [formError, setFormError] = (0, import_react.useState)(null);
	const [needsEmailSetup, setNeedsEmailSetup] = (0, import_react.useState)(false);
	const [transportStatus, setTransportStatus] = (0, import_react.useState)(null);
	const [googleLoading, setGoogleLoading] = (0, import_react.useState)(false);
	const [loading, setLoading] = (0, import_react.useState)(false);
	const [verifyingOtp, setVerifyingOtp] = (0, import_react.useState)(false);
	const [forgotModalOpen, setForgotModalOpen] = (0, import_react.useState)(false);
	const [forgotStep, setForgotStep] = (0, import_react.useState)("email");
	const [forgotEmail, setForgotEmail] = (0, import_react.useState)("");
	const [forgotOtpToken, setForgotOtpToken] = (0, import_react.useState)(null);
	const [forgotResetSessionToken, setForgotResetSessionToken] = (0, import_react.useState)(null);
	const [forgotOtpNotice, setForgotOtpNotice] = (0, import_react.useState)(null);
	const [forgotIssuedPinPreview, setForgotIssuedPinPreview] = (0, import_react.useState)(null);
	const [forgotOtpError, setForgotOtpError] = (0, import_react.useState)(null);
	const [forgotOtpCountdown, setForgotOtpCountdown] = (0, import_react.useState)(45);
	const [forgotNewPassword, setForgotNewPassword] = (0, import_react.useState)("");
	const [forgotConfirmPassword, setForgotConfirmPassword] = (0, import_react.useState)("");
	const [showForgotPassword, setShowForgotPassword] = (0, import_react.useState)(false);
	const [forgotError, setForgotError] = (0, import_react.useState)(null);
	const [forgotLoading, setForgotLoading] = (0, import_react.useState)(false);
	const [firebaseResetSentNotice, setFirebaseResetSentNotice] = (0, import_react.useState)(null);
	const pendingCredentialsRef = (0, import_react.useRef)({
		email: "",
		password: "",
		mode: "signin"
	});
	(0, import_react.useEffect)(() => {
		if (step !== "otp" || otpCountdown <= 0) return;
		const timer = setInterval(() => {
			setOtpCountdown((c) => c > 0 ? c - 1 : 0);
		}, 1e3);
		return () => clearInterval(timer);
	}, [step, otpCountdown]);
	(0, import_react.useEffect)(() => {
		if (!forgotModalOpen || forgotStep !== "otp" || forgotOtpCountdown <= 0) return;
		const timer = setInterval(() => {
			setForgotOtpCountdown((c) => c > 0 ? c - 1 : 0);
		}, 1e3);
		return () => clearInterval(timer);
	}, [
		forgotModalOpen,
		forgotStep,
		forgotOtpCountdown
	]);
	(0, import_react.useEffect)(() => {
		setRememberedAccount(getLastRememberedAccount());
	}, []);
	(0, import_react.useEffect)(() => {
		if (step === "otp") onViewModeChange?.("otp");
		else onViewModeChange?.(viewMode);
	}, [
		viewMode,
		step,
		onViewModeChange
	]);
	(0, import_react.useEffect)(() => {
		if (viewMode !== "credentials" || step !== "credentials") return;
		fetch(withBasePath("/api/otp")).then((res) => res.ok ? res.json() : null).then((data) => {
			if (data) setTransportStatus(data);
		}).catch(() => {});
	}, [viewMode, step]);
	async function handleContinueWithRememberedAccount() {
		if (!rememberedAccount) return;
		setQuickAccountLoading(true);
		setFormError(null);
		onSubmittingAuthChange?.(true);
		try {
			if (typeof window !== "undefined") localStorage.removeItem("myaipro_user_logged_out");
			const activeFb = auth.currentUser;
			if (activeFb && (activeFb.uid === rememberedAccount.uid || activeFb.email && normalizeEmailKey(activeFb.email) === normalizeEmailKey(rememberedAccount.email)) && activeFb) {
				await onAuthenticated({
					email: activeFb.email || rememberedAccount.email,
					displayName: activeFb.displayName || rememberedAccount.displayName,
					photoURL: activeFb.photoURL ?? rememberedAccount.photoURL,
					firebaseUid: activeFb.uid,
					modeHint: rememberedAccount.provider === "google" ? "google" : "signin",
					otpVerified: true
				});
				return;
			}
			const savedRecord = getRegisteredAccounts()[normalizeEmailKey(rememberedAccount.email)];
			if (rememberedAccount.provider === "email" && savedRecord?.password) try {
				const cred = await withTimeout(signInWithEmailFirebase(rememberedAccount.email, savedRecord.password), 3500);
				await onAuthenticated({
					email: cred.user.email || rememberedAccount.email,
					displayName: cred.user.displayName || rememberedAccount.displayName,
					photoURL: cred.user.photoURL ?? rememberedAccount.photoURL,
					firebaseUid: cred.user.uid,
					password: savedRecord.password,
					modeHint: "signin",
					otpVerified: true
				});
				return;
			} catch {}
			await onAuthenticated({
				email: rememberedAccount.email,
				displayName: rememberedAccount.displayName,
				photoURL: rememberedAccount.photoURL,
				firebaseUid: rememberedAccount.uid,
				password: savedRecord?.password,
				modeHint: rememberedAccount.provider === "google" ? "google" : "signin",
				otpVerified: true
			});
		} catch (err) {
			const msg = formatFirebaseAuthError(err, "Could not continue with remembered account.");
			setFormError(msg);
			toast.error(msg);
		} finally {
			setQuickAccountLoading(false);
			onSubmittingAuthChange?.(false);
		}
	}
	async function handleContinueWithGoogle() {
		setGoogleLoading(true);
		setFormError(null);
		onSubmittingAuthChange?.(true);
		try {
			const { user, redirected } = await signInWithGoogleFirebase({ allowRedirect: true });
			if (redirected || !user) return;
			const userEmail = user.email || `${user.uid}@gmail.com`;
			await onAuthenticated({
				email: userEmail,
				displayName: user.displayName || userEmail.split("@")[0],
				photoURL: user.photoURL,
				firebaseUid: user.uid,
				modeHint: "google",
				otpVerified: Boolean(user.emailVerified)
			});
			return;
		} catch (fbErr) {
			const code = fbErr?.code || "";
			if (code === "auth/popup-closed-by-user" || code === "auth/cancelled-popup-request") {
				setGoogleLoading(false);
				onSubmittingAuthChange?.(false);
				toast.info("Google sign-in was cancelled.");
				return;
			}
			const clientId = resolvedFirebaseConfig.oAuthClientId;
			if (clientId && typeof window !== "undefined") try {
				await new Promise((resolve, reject) => {
					if (window.google?.accounts?.oauth2) {
						resolve();
						return;
					}
					const script = document.createElement("script");
					script.src = "https://accounts.google.com/gsi/client";
					script.async = true;
					script.defer = true;
					script.onload = () => resolve();
					script.onerror = () => reject(/* @__PURE__ */ new Error("Could not load Google Sign-In"));
					document.head.appendChild(script);
				});
				const tokenResp = await new Promise((resolve, reject) => {
					window.google.accounts.oauth2.initTokenClient({
						client_id: clientId,
						scope: "openid email profile",
						callback: (resp) => {
							if (resp?.access_token) resolve(resp);
							else reject(new Error(resp?.error_description || resp?.error || "Google auth failed"));
						},
						error_callback: (err) => {
							reject(new Error(err?.message || "Google popup closed or blocked"));
						}
					}).requestAccessToken({ prompt: "select_account" });
				});
				const uRes = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", { headers: { Authorization: `Bearer ${tokenResp.access_token}` } });
				if (uRes.ok) {
					const uData = await uRes.json();
					await onAuthenticated({
						email: uData.email || `google_${uData.sub}@gmail.com`,
						displayName: uData.name || uData.email?.split("@")[0] || "Google User",
						photoURL: uData.picture || null,
						firebaseUid: uData.sub ? `google_${uData.sub}` : void 0,
						modeHint: "google",
						otpVerified: true
					});
					return;
				}
			} catch (gisErr) {
				toast.error(gisErr?.message || fbErr?.message || "Could not sign in with Google. Ensure popups are allowed.");
				setGoogleLoading(false);
				onSubmittingAuthChange?.(false);
				return;
			}
			const errText = formatFirebaseAuthError(fbErr, "Google sign-in requires Google provider enabled in Firebase Authentication.");
			setFormError(errText);
			toast.error(errText);
		} finally {
			setGoogleLoading(false);
			onSubmittingAuthChange?.(false);
		}
	}
	/**
	* Send or resend 6-digit email OTP strictly via server handler
	*/
	async function triggerSendOtp(targetEmail, targetPassword, action = "send") {
		const cleanEmail = normalizeEmailKey(targetEmail);
		onPendingOtpChange?.(true);
		setOtpServerError(null);
		setNeedsEmailSetup(false);
		try {
			const res = await fetch(withBasePath("/api/otp"), {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					action,
					email: cleanEmail,
					password: targetPassword,
					displayName: pendingCredentialsRef.current.fullName,
					mode: pendingCredentialsRef.current.mode
				})
			});
			const data = await res.json();
			if (res.ok && data.success) {
				setOtpCountdown(45);
				setOtpToken(data.otpToken || null);
				setIssuedPinPreview(data.deliveryMode === "app_inbox" && typeof data.issuedPin === "string" ? data.issuedPin : null);
				const noticeText = data.deliveryMode === "email" ? data.message || `A 6-digit verification PIN has been sent to ${cleanEmail}. Check your inbox.` : `Email SMTP is not configured in this preview environment. Use the 6-digit verification PIN below to complete authentication for ${cleanEmail}.`;
				setOtpSentNotice(noticeText);
				toast.success(data.deliveryMode === "email" ? `6-digit verification PIN sent to ${cleanEmail}. Check your email inbox.` : `6-digit verification PIN issued for ${cleanEmail}. Enter the PIN to continue.`);
				return true;
			}
			const errMsg = data.error || "Failed to send verification OTP to your email.";
			setNeedsEmailSetup(Boolean(data.needsEmailSetup));
			if (action === "resend") setOtpServerError(errMsg);
			else {
				setFormError(errMsg);
				onPendingOtpChange?.(false);
			}
			toast.error(errMsg);
			return false;
		} catch {
			const msg = "Could not connect to OTP service. Please try again.";
			setFormError(msg);
			onPendingOtpChange?.(false);
			toast.error(msg);
			return false;
		}
	}
	/**
	* Step 1 Submit: Validate Email & Password -> issue 6-digit OTP -> move to Step 2
	*/
	async function handleCredentialsSubmit(e) {
		e.preventDefault();
		setFormError(null);
		setNeedsEmailSetup(false);
		const cleanEmail = normalizeEmailKey(email);
		if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
			const msg = "Please enter a valid email address (e.g. name@gmail.com).";
			setFormError(msg);
			toast.error(msg);
			return;
		}
		if (!password || password.length < 6) {
			const msg = "Please enter a password of at least 6 characters.";
			setFormError(msg);
			toast.error(msg);
			return;
		}
		pendingCredentialsRef.current = {
			email: cleanEmail,
			password,
			fullName: fullName.trim() || cleanEmail.split("@")[0],
			mode: authMode
		};
		setLoading(true);
		const sent = await triggerSendOtp(cleanEmail, password, "send");
		setLoading(false);
		if (sent === true) {
			setOtpServerError(null);
			setStep("otp");
		}
	}
	/**
	* Step 2 Verify: Validate 6-digit PIN on server -> sign in to Firebase Auth -> notify parent
	*/
	async function verifyOtpCode(fullCode) {
		if (!fullCode || fullCode.length !== 6 || !/^[0-9]{6}$/.test(fullCode)) {
			setOtpServerError("Please enter all 6 digits of your OTP.");
			toast.error("Please enter all 6 digits of your OTP.");
			return;
		}
		setVerifyingOtp(true);
		setOtpServerError(null);
		onSubmittingAuthChange?.(true);
		const cleanEmail = normalizeEmailKey(pendingCredentialsRef.current.email || email);
		const targetPassword = pendingCredentialsRef.current.password || password;
		const targetName = pendingCredentialsRef.current.fullName || fullName.trim() || cleanEmail.split("@")[0];
		const modeHint = pendingCredentialsRef.current.mode;
		try {
			const res = await fetch(withBasePath("/api/otp"), {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					action: "verify",
					email: cleanEmail,
					password: targetPassword,
					displayName: targetName,
					code: fullCode,
					otpToken
				})
			});
			const data = await res.json();
			if (!res.ok || !data.success) {
				const errMsg = data.error || "Invalid OTP code. Please check your email and try again.";
				setOtpServerError(errMsg);
				toast.error(errMsg);
				setVerifyingOtp(false);
				onSubmittingAuthChange?.(false);
				return;
			}
			let firebaseUid = data.uid || void 0;
			let fbDisplayName = targetName;
			let fbPhotoUrl = null;
			if (data.customToken) try {
				if (typeof window !== "undefined") localStorage.removeItem("myaipro_user_logged_out");
				const cred = await withTimeout(signInWithCustomToken(auth, data.customToken), 6e3);
				firebaseUid = cred.user.uid;
				fbDisplayName = cred.user.displayName || fbDisplayName;
				fbPhotoUrl = cred.user.photoURL || null;
			} catch (err) {
				console.warn("Firebase custom token sign-in notice:", err);
			}
			else if (targetPassword) try {
				if (modeHint === "signup") try {
					const cred = await withTimeout(signUpWithEmailFirebase({
						email: cleanEmail,
						password: targetPassword,
						displayName: targetName
					}), 6e3);
					firebaseUid = cred.user.uid;
					fbDisplayName = cred.user.displayName || targetName;
					fbPhotoUrl = cred.user.photoURL || null;
				} catch (signupErr) {
					if (signupErr?.code === "auth/email-already-in-use") {
						const cred = await withTimeout(signInWithEmailFirebase(cleanEmail, targetPassword), 6e3);
						firebaseUid = cred.user.uid;
						fbDisplayName = cred.user.displayName || fbDisplayName;
						fbPhotoUrl = cred.user.photoURL || null;
					} else throw signupErr;
				}
				else try {
					const cred = await withTimeout(signInWithEmailFirebase(cleanEmail, targetPassword), 6e3);
					firebaseUid = cred.user.uid;
					fbDisplayName = cred.user.displayName || fbDisplayName;
					fbPhotoUrl = cred.user.photoURL || null;
				} catch (signInErr) {
					if (signInErr?.code === "auth/user-not-found") {
						const cred = await withTimeout(signUpWithEmailFirebase({
							email: cleanEmail,
							password: targetPassword,
							displayName: targetName
						}), 6e3);
						firebaseUid = cred.user.uid;
						fbDisplayName = cred.user.displayName || targetName;
						fbPhotoUrl = cred.user.photoURL || null;
					} else throw signInErr;
				}
			} catch (fbClientErr) {
				const code = fbClientErr?.code || "";
				if (code === "auth/invalid-credential" || code === "auth/wrong-password" || code === "auth/weak-password") {
					const friendly = formatFirebaseAuthError(fbClientErr, "Authentication failed. Please verify your email and password.");
					setOtpServerError(friendly);
					toast.error(friendly);
					setVerifyingOtp(false);
					onSubmittingAuthChange?.(false);
					return;
				}
				console.warn("Firebase Auth client email/password notice:", code || fbClientErr?.message);
			}
			toast.success("6-digit PIN verified! Signing in…");
			await onAuthenticated({
				email: cleanEmail,
				displayName: fbDisplayName,
				photoURL: fbPhotoUrl,
				firebaseUid,
				password: rememberMe ? targetPassword : void 0,
				modeHint,
				otpVerified: true
			});
		} catch (err) {
			const msg = err instanceof Error ? err.message : "Failed to verify OTP.";
			setOtpServerError(msg);
			toast.error(msg);
			setVerifyingOtp(false);
			onSubmittingAuthChange?.(false);
		}
	}
	function openForgotPasswordModal() {
		setForgotEmail(email);
		setForgotStep("email");
		setForgotOtpToken(null);
		setForgotResetSessionToken(null);
		setForgotOtpNotice(null);
		setForgotIssuedPinPreview(null);
		setForgotOtpError(null);
		setForgotError(null);
		setFirebaseResetSentNotice(null);
		setForgotNewPassword("");
		setForgotConfirmPassword("");
		setForgotModalOpen(true);
	}
	async function handleFirebasePasswordResetFallback() {
		const clean = normalizeEmailKey(forgotEmail || email);
		if (!clean || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) {
			const msg = "Please enter a valid email address first.";
			setForgotError(msg);
			toast.error(msg);
			return;
		}
		setForgotLoading(true);
		setForgotError(null);
		setFirebaseResetSentNotice(null);
		try {
			await withTimeout(sendPasswordResetFirebase(clean), 8e3);
			setFirebaseResetSentNotice(`Password reset email sent to ${clean} via Firebase Auth. Open it to set a new password.`);
			toast.success(`Password reset email sent to ${clean}!`);
		} catch (err) {
			const msg = formatFirebaseAuthError(err, "Could not send Firebase password reset email.");
			setForgotError(msg);
			toast.error(msg);
		} finally {
			setForgotLoading(false);
		}
	}
	async function handleForgotSendOtp(targetEmailOverride) {
		const clean = normalizeEmailKey(targetEmailOverride ?? (forgotEmail || email));
		if (!clean || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) {
			const msg = "Please enter a valid email address.";
			setForgotError(msg);
			toast.error(msg);
			return;
		}
		setForgotLoading(true);
		setForgotError(null);
		setForgotOtpError(null);
		try {
			const serverRes = await fetch(withBasePath("/api/auth/password-reset"), {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					action: "request",
					email: clean
				})
			});
			const serverData = await serverRes.json().catch(() => ({}));
			if (!serverRes.ok || !serverData.success) {
				const msg = serverData.error || "Could not send 6-digit password reset OTP email. Check server email settings.";
				setForgotError(msg);
				if (serverData.needsEmailSetup) setNeedsEmailSetup(true);
				toast.error(msg);
				return;
			}
			setForgotEmail(clean);
			setForgotOtpToken(serverData.otpToken || null);
			setForgotOtpCountdown(45);
			setForgotIssuedPinPreview(serverData.deliveryMode === "app_inbox" && typeof serverData.issuedPin === "string" ? serverData.issuedPin : null);
			setForgotOtpNotice(serverData.deliveryMode === "email" ? serverData.message || `A 6-digit password reset OTP was sent to ${clean}. Enter it below to set your new password.` : `Use the 6-digit password reset PIN below to verify ${clean} and set your new password.`);
			setForgotStep("otp");
			toast.success(serverData.deliveryMode === "email" ? `6-digit reset OTP sent to ${clean}. Check your email inbox.` : `6-digit reset PIN issued for ${clean}. Enter it below.`);
		} catch (err) {
			const msg = err?.message || "Could not send password reset OTP.";
			setForgotError(msg);
			toast.error(msg);
		} finally {
			setForgotLoading(false);
		}
	}
	async function handleForgotVerifyOtp(code) {
		const clean = normalizeEmailKey(forgotEmail || email);
		setForgotLoading(true);
		setForgotOtpError(null);
		try {
			const res = await fetch(withBasePath("/api/auth/password-reset"), {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					action: "verify",
					email: clean,
					code,
					otpToken: forgotOtpToken
				})
			});
			const data = await res.json().catch(() => ({}));
			if (!res.ok || !data.valid) {
				const msg = data.error || "Incorrect 6-digit OTP. Please try again.";
				setForgotOtpError(msg);
				toast.error(msg);
				return;
			}
			setForgotResetSessionToken(data.resetSessionToken || null);
			setForgotStep("new_password");
			toast.success("OTP verified! Enter your new password.");
		} catch (err) {
			const msg = err?.message || "Failed to verify OTP.";
			setForgotOtpError(msg);
			toast.error(msg);
		} finally {
			setForgotLoading(false);
		}
	}
	async function handleForgotConfirmPassword(e) {
		e.preventDefault();
		setForgotError(null);
		if (forgotNewPassword.length < 6) {
			const msg = "Password must be at least 6 characters long.";
			setForgotError(msg);
			toast.error(msg);
			return;
		}
		if (forgotNewPassword !== forgotConfirmPassword) {
			const msg = "Passwords do not match. Please re-enter both fields.";
			setForgotError(msg);
			toast.error(msg);
			return;
		}
		const clean = normalizeEmailKey(forgotEmail || email);
		setForgotLoading(true);
		try {
			const res = await fetch(withBasePath("/api/auth/password-reset"), {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					action: "confirm",
					email: clean,
					resetSessionToken: forgotResetSessionToken,
					newPassword: forgotNewPassword
				})
			});
			const data = await res.json().catch(() => ({}));
			if (!res.ok || !data.success) throw new Error(data.error || "Could not update password.");
			setEmail(clean);
			setPassword(forgotNewPassword);
			setForgotModalOpen(false);
			toast.success("Password updated! Click 'Login & Send 6-Digit PIN' to sign in.");
		} catch (err) {
			const msg = err?.message || "Failed to update password.";
			setForgotError(msg);
			toast.error(msg);
		} finally {
			setForgotLoading(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		step === "credentials" && viewMode === "quick" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "w-full space-y-3",
			children: [formError && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				role: "alert",
				className: "mb-2 flex items-start gap-2 rounded-2xl border border-red-500/35 bg-red-500/15 px-4 py-3 text-xs text-red-200",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "size-4 shrink-0 mt-0.5 text-red-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: formError })]
			}), rememberedAccount ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: handleContinueWithRememberedAccount,
					disabled: quickAccountLoading || googleLoading || loading,
					className: "flex w-full min-h-[58px] items-center gap-3.5 rounded-full bg-white hover:bg-neutral-200 active:scale-[0.99] px-5 py-2.5 text-left text-neutral-950 shadow-lg transition disabled:opacity-60 cursor-pointer",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative size-9 shrink-0",
							children: [rememberedAccount.photoURL ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: rememberedAccount.photoURL,
								alt: rememberedAccount.displayName,
								className: "size-9 rounded-full object-cover"
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex size-9 items-center justify-center rounded-full bg-[#9b59b6] text-xs font-semibold tracking-wide text-white",
								children: getAvatarInitials(rememberedAccount)
							}), rememberedAccount.provider === "google" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "absolute -bottom-0.5 -right-0.5 flex size-[17px] items-center justify-center rounded-full bg-white shadow-sm ring-1 ring-black/10",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GoogleIcon, { className: "size-2.5" })
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0 flex-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-[15px] font-semibold leading-tight text-neutral-950 truncate",
								children: "Continue with this account"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mt-0.5 text-[13px] font-normal leading-tight text-neutral-600 truncate",
								children: rememberedAccount.email
							})]
						}),
						quickAccountLoading && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "size-4 shrink-0 animate-spin text-neutral-700" })
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: handleContinueWithGoogle,
					disabled: quickAccountLoading || googleLoading || loading,
					className: "flex w-full min-h-[54px] items-center justify-center gap-3 rounded-full border border-white/25 bg-black hover:bg-white/[0.08] active:scale-[0.99] px-5 text-[15px] font-semibold text-white transition disabled:opacity-50 cursor-pointer",
					children: [googleLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "size-5 animate-spin text-white/80" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GoogleIcon, { className: "size-5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Continue with Google" })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => {
						setFormError(null);
						setViewMode("credentials");
					},
					disabled: quickAccountLoading || googleLoading || loading,
					className: "flex w-full min-h-[54px] items-center justify-center rounded-full border border-white/25 bg-black hover:bg-white/[0.08] active:scale-[0.99] px-5 text-[15px] font-semibold text-white transition disabled:opacity-50 cursor-pointer",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Log in another way" })
				})
			] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: handleContinueWithGoogle,
				disabled: googleLoading || loading,
				className: "flex w-full min-h-[54px] items-center justify-center gap-3 rounded-full bg-white hover:bg-neutral-200 active:scale-[0.99] px-5 text-[15px] font-semibold text-neutral-950 shadow-lg transition disabled:opacity-50 cursor-pointer",
				children: [googleLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "size-5 animate-spin text-neutral-700" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GoogleIcon, { className: "size-5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Continue with Google" })]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: () => {
					setFormError(null);
					setViewMode("credentials");
				},
				disabled: googleLoading || loading,
				className: "flex w-full min-h-[54px] items-center justify-center rounded-full border border-white/25 bg-black hover:bg-white/[0.08] active:scale-[0.99] px-5 text-[15px] font-semibold text-white transition disabled:opacity-50 cursor-pointer",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Log in another way" })
			})] })]
		}),
		step === "credentials" && viewMode === "credentials" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "w-full rounded-[24px] border border-white/[0.14] bg-[#0a0a0e] p-6 sm:p-7 shadow-[0_24px_80px_rgba(0,0,0,0.85)]",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mb-5 flex items-center justify-between gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => {
							setFormError(null);
							setViewMode("quick");
						},
						className: "inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5 text-xs font-medium text-white/80 hover:bg-white/15 hover:text-white transition cursor-pointer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Back" })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "inline-flex items-center gap-1.5 text-[11px] font-medium text-indigo-300",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "size-3.5 text-indigo-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "6-Digit PIN Verification" })]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mb-5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-2xl font-semibold tracking-tight text-white",
						children: authMode === "signin" ? "Sign in" : "Create account"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm text-white/60",
						children: authMode === "signin" ? "Enter your email & password to verify with a 6-digit PIN" : "Register your new My AI Pro workspace"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: handleCredentialsSubmit,
					noValidate: true,
					className: "space-y-3.5",
					children: [
						authMode === "signup" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "block text-xs font-medium text-white/75 mb-1.5",
							children: ["Full Name ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-white/40 font-normal",
								children: "(optional)"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative rounded-xl border border-white/[0.14] bg-black focus-within:border-white/50 transition",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(User, { className: "pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-white/45" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								placeholder: "Your name",
								value: fullName,
								onChange: (e) => {
									setFullName(e.target.value);
									setFormError(null);
								},
								className: "w-full bg-transparent pl-10 pr-3.5 py-2.5 text-sm text-white placeholder:text-white/40 outline-none"
							})]
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							className: "block text-xs font-medium text-white/75 mb-1.5",
							children: "Email Address"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative rounded-xl border border-white/[0.14] bg-black focus-within:border-white/50 transition",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mail, { className: "pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-white/45" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "email",
								required: true,
								placeholder: "name@example.com",
								value: email,
								onChange: (e) => {
									setEmail(e.target.value);
									setFormError(null);
								},
								className: "w-full bg-transparent pl-10 pr-3.5 py-2.5 text-sm text-white placeholder:text-white/40 outline-none"
							})]
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between mb-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "block text-xs font-medium text-white/75",
								children: "Password"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: openForgotPasswordModal,
								className: "text-xs text-white/70 hover:text-white font-medium transition cursor-pointer",
								children: "Forgot password?"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative rounded-xl border border-white/[0.14] bg-black focus-within:border-white/50 transition",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-white/45" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: showPassword ? "text" : "password",
									required: true,
									minLength: 6,
									placeholder: authMode === "signup" ? "Create a password (min. 6 characters)" : "Enter your password",
									value: password,
									onChange: (e) => {
										setPassword(e.target.value);
										setFormError(null);
									},
									className: "w-full bg-transparent pl-10 pr-10 py-2.5 text-sm text-white placeholder:text-white/40 outline-none"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setShowPassword(!showPassword),
									className: "absolute right-3 top-1/2 -translate-y-1/2 text-white/45 hover:text-white transition cursor-pointer",
									title: showPassword ? "Hide password" : "Show password",
									children: showPassword ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EyeOff, { className: "size-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "size-4" })
								})
							]
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex items-center justify-between pt-0.5",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "flex items-center gap-2 cursor-pointer text-xs text-white/60 select-none",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "checkbox",
									checked: rememberMe,
									onChange: (e) => setRememberMe(e.target.checked),
									className: "size-3.5 rounded border-white/25 bg-black accent-white cursor-pointer"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Keep me signed in" })]
							})
						}),
						formError && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							role: "alert",
							className: "flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2.5 text-xs text-red-200",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "size-3.5 shrink-0 mt-0.5 text-red-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: formError })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "submit",
							disabled: loading,
							className: "mt-2 flex w-full min-h-[48px] items-center justify-center gap-2 rounded-full bg-white hover:bg-neutral-200 active:scale-[0.99] text-neutral-950 font-semibold py-3 px-4 text-sm transition disabled:opacity-50 cursor-pointer shadow-sm",
							children: loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "size-4 animate-spin" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Sending 6-Digit PIN to Email…" })] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: authMode === "signup" ? "Create Account & Send 6-Digit PIN" : "Continue & Send 6-Digit PIN" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "size-4" })] })
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-5 pt-4 border-t border-white/[0.1] text-center text-xs text-white/55",
					children: [
						authMode === "signin" ? "New to My AI Pro?" : "Already have an account?",
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => {
								setAuthMode(authMode === "signin" ? "signup" : "signin");
								setFormError(null);
								setNeedsEmailSetup(false);
							},
							className: "text-white hover:underline font-semibold transition cursor-pointer ml-1",
							children: authMode === "signin" ? "Create an account" : "Sign in"
						})
					]
				})
			]
		}),
		step === "otp" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "w-full rounded-[24px] border border-white/[0.14] bg-[#0a0a0e] p-6 sm:p-7 shadow-[0_24px_80px_rgba(0,0,0,0.85)]",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OtpVerification, {
				target: pendingCredentialsRef.current.email || email,
				verifying: verifyingOtp,
				resendLoading,
				countdown: otpCountdown,
				notice: otpSentNotice,
				issuedPinPreview,
				serverError: otpServerError,
				onClearServerError: () => setOtpServerError(null),
				onVerify: (code) => verifyOtpCode(code),
				onResend: async () => {
					setResendLoading(true);
					await triggerSendOtp(pendingCredentialsRef.current.email || email, pendingCredentialsRef.current.password || password, "resend");
					setResendLoading(false);
				},
				onBack: () => {
					onPendingOtpChange?.(false);
					setOtpServerError(null);
					setIssuedPinPreview(null);
					setStep("credentials");
					setViewMode("credentials");
				}
			})
		}),
		forgotModalOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "w-full max-w-md rounded-[24px] border border-white/[0.15] bg-[#0d0d17]/95 p-6 text-white backdrop-blur-2xl shadow-2xl space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between border-b border-white/[0.1] pb-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KeyRound, { className: "size-4 text-indigo-300" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-sm font-semibold text-white",
								children: "Reset Password via Email OTP"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setForgotModalOpen(false),
							className: "rounded-lg p-1 text-white/55 hover:bg-white/10 hover:text-white cursor-pointer",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-4" })
						})]
					}),
					forgotStep === "email" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-white/70 leading-relaxed",
						children: "Enter your email address and we will issue a 6-digit verification PIN so you can reset your password."
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						onSubmit: (e) => {
							e.preventDefault();
							handleForgotSendOtp();
						},
						className: "space-y-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative rounded-xl border border-white/[0.12] bg-black/45 focus-within:border-indigo-400/70",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mail, { className: "pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-white/45" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "email",
									required: true,
									value: forgotEmail,
									onChange: (e) => {
										setForgotEmail(e.target.value);
										setForgotError(null);
									},
									placeholder: "name@example.com",
									className: "w-full bg-transparent pl-10 pr-3.5 py-2.5 text-xs text-white placeholder:text-white/40 outline-none"
								})]
							}),
							forgotError && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								role: "alert",
								className: "flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-200",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "size-3.5 shrink-0 mt-0.5 text-red-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: forgotError })]
							}),
							firebaseResetSentNotice && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-200",
								children: firebaseResetSentNotice
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "submit",
								disabled: forgotLoading,
								className: "flex w-full items-center justify-center gap-2 rounded-xl bg-white hover:bg-neutral-200 py-2.5 text-xs font-semibold text-neutral-950 transition disabled:opacity-50 cursor-pointer",
								children: forgotLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "size-3.5 animate-spin" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Sending 6-Digit OTP…" })] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Send 6-Digit OTP" })
							}),
							(transportStatus && !transportStatus.emailTransportConfigured || needsEmailSetup || forgotError) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: handleFirebasePasswordResetFallback,
								disabled: forgotLoading,
								className: "flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.06] hover:bg-white/[0.12] py-2.5 text-xs font-semibold text-white/85 transition disabled:opacity-50 cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mail, { className: "size-3.5 text-indigo-300" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Send Reset Email via Email Link" })]
							})
						]
					})] }),
					forgotStep === "otp" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OtpVerification, {
						target: forgotEmail || email,
						verifying: forgotLoading,
						resendLoading: forgotLoading,
						countdown: forgotOtpCountdown,
						notice: forgotOtpNotice,
						issuedPinPreview: forgotIssuedPinPreview,
						serverError: forgotOtpError,
						onClearServerError: () => setForgotOtpError(null),
						onVerify: (code) => handleForgotVerifyOtp(code),
						onResend: () => handleForgotSendOtp(forgotEmail || email),
						onBack: () => setForgotStep("email")
					}),
					forgotStep === "new_password" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						onSubmit: handleForgotConfirmPassword,
						className: "space-y-3.5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-white/70",
								children: [
									"OTP verified for ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
										className: "text-white",
										children: forgotEmail
									}),
									". Enter your new password below."
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative rounded-xl border border-white/[0.12] bg-black/45 focus-within:border-indigo-400/70",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-white/45" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: showForgotPassword ? "text" : "password",
										required: true,
										minLength: 6,
										value: forgotNewPassword,
										onChange: (e) => {
											setForgotNewPassword(e.target.value);
											setForgotError(null);
										},
										placeholder: "New password (min. 6 characters)",
										className: "w-full bg-transparent pl-10 pr-10 py-2.5 text-xs text-white placeholder:text-white/40 outline-none"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setShowForgotPassword((v) => !v),
										className: "absolute right-3 top-1/2 -translate-y-1/2 text-white/45 hover:text-white cursor-pointer",
										children: showForgotPassword ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EyeOff, { className: "size-3.5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "size-3.5" })
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative rounded-xl border border-white/[0.12] bg-black/45 focus-within:border-indigo-400/70",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-white/45" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: showForgotPassword ? "text" : "password",
									required: true,
									minLength: 6,
									value: forgotConfirmPassword,
									onChange: (e) => {
										setForgotConfirmPassword(e.target.value);
										setForgotError(null);
									},
									placeholder: "Confirm new password",
									className: "w-full bg-transparent pl-10 pr-3.5 py-2.5 text-xs text-white placeholder:text-white/40 outline-none"
								})]
							}),
							forgotError && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								role: "alert",
								className: "flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-200",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "size-3.5 shrink-0 mt-0.5 text-red-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: forgotError })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "submit",
								disabled: forgotLoading,
								className: "flex w-full items-center justify-center gap-2 rounded-xl bg-white hover:bg-neutral-200 py-2.5 text-xs font-semibold text-neutral-950 transition disabled:opacity-50 cursor-pointer",
								children: forgotLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "size-3.5 animate-spin" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Updating Password…" })] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Save New Password" })
							})
						]
					})
				]
			})
		})
	] });
}
function syncUserToFirestoreBackground(user) {
	const currentUser = auth.currentUser;
	if (!currentUser || currentUser.uid !== user.uid) return;
	currentUser.getIdToken().then(() => setDoc(doc(db, "users", user.uid), {
		id: user.uid,
		email: user.email || "",
		displayName: user.displayName || (user.email ? user.email.split("@")[0] : "User"),
		photoURL: user.photoURL || "",
		otpVerified: Boolean(user.otpVerified),
		lastLoginAt: (/* @__PURE__ */ new Date()).toISOString()
	}, { merge: true })).catch(() => {});
}
function MyAIKnotMark({ className = "size-16" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
		viewBox: "0 0 100 100",
		fill: "none",
		xmlns: "http://www.w3.org/2000/svg",
		className,
		"aria-hidden": "true",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("g", {
			stroke: "currentColor",
			strokeWidth: "6",
			strokeLinecap: "round",
			strokeLinejoin: "round",
			children: [
				0,
				60,
				120,
				180,
				240,
				300
			].map((angle) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M50 14 C64 14 74 25 74 39 C74 49 67 57 58 61 L36 74",
				transform: `rotate(${angle} 50 50)`
			}, angle))
		})
	});
}
function AuthPage() {
	const navigate = useNavigate();
	const { redirect: redirectTarget } = Route$32.useSearch();
	const [authViewMode, setAuthViewMode] = (0, import_react.useState)("quick");
	const pendingOtpFlowRef = (0, import_react.useRef)(false);
	const isSubmittingAuthRef = (0, import_react.useRef)(false);
	const handleAuthenticatedUser = (0, import_react.useCallback)(async (payload) => {
		const cleanEmail = normalizeEmailKey(payload.email);
		const session = establishUserSession({
			email: cleanEmail,
			password: payload.password,
			displayName: payload.displayName || cleanEmail.split("@")[0],
			photoURL: payload.photoURL ?? null,
			firebaseUid: payload.firebaseUid,
			mode: payload.modeHint || "signin"
		});
		if (typeof window !== "undefined") localStorage.removeItem("myaipro_user_logged_out");
		syncUserToFirestoreBackground({
			uid: session.uid,
			email: session.email,
			displayName: session.displayName,
			photoURL: session.photoURL,
			otpVerified: payload.otpVerified
		});
		toast.success(session.isNewUser ? `Welcome to My AI Pro, ${session.displayName}` : `Welcome back, ${session.displayName}`);
		const finalRedirect = resolvePostAuthDestination(redirectTarget);
		if (typeof window !== "undefined") {
			sessionStorage.removeItem("myaipro_post_auth_redirect");
			localStorage.removeItem("myaipro_post_auth_redirect");
		}
		if (finalRedirect) navigate({
			to: finalRedirect,
			replace: true
		});
		else navigate({
			to: "/chat/$threadId",
			params: { threadId: "default" },
			replace: true
		});
	}, [navigate, redirectTarget]);
	(0, import_react.useEffect)(() => {
		if (typeof window !== "undefined" && redirectTarget) try {
			sessionStorage.setItem("myaipro_post_auth_redirect", redirectTarget);
			localStorage.setItem("myaipro_post_auth_redirect", redirectTarget);
		} catch {}
		const isExplicitlyLoggedOut = typeof window !== "undefined" && localStorage.getItem("myaipro_user_logged_out") === "true";
		if (!isExplicitlyLoggedOut ? getActiveUserSession() : null) {
			const finalRedirect = resolvePostAuthDestination(redirectTarget);
			if (finalRedirect) navigate({
				to: finalRedirect,
				replace: true
			});
			else navigate({
				to: "/chat/$threadId",
				params: { threadId: "default" },
				replace: true
			});
			return;
		}
		getGoogleRedirectResult().then(async (res) => {
			if (res?.user) {
				const userEmail = res.user.email || `${res.user.uid}@gmail.com`;
				await handleAuthenticatedUser({
					email: userEmail,
					displayName: res.user.displayName || userEmail.split("@")[0],
					photoURL: res.user.photoURL,
					firebaseUid: res.user.uid,
					modeHint: "google",
					otpVerified: Boolean(res.user.emailVerified)
				});
			}
		}).catch(() => {});
		if (typeof window !== "undefined" && isSignInWithEmailLink(auth, window.location.href)) {
			const savedLinkEmail = localStorage.getItem("myaipro_email_link_pending") || "";
			if (savedLinkEmail) {
				isSubmittingAuthRef.current = true;
				localStorage.removeItem("myaipro_user_logged_out");
				signInWithEmailLink(auth, savedLinkEmail, window.location.href).then(async (cred) => {
					localStorage.removeItem("myaipro_email_link_pending");
					window.history.replaceState({}, document.title, withBasePath("/auth"));
					const clean = cred.user.email || savedLinkEmail;
					await handleAuthenticatedUser({
						email: clean,
						displayName: cred.user.displayName || clean.split("@")[0],
						photoURL: cred.user.photoURL,
						firebaseUid: cred.user.uid,
						modeHint: "signin",
						otpVerified: true
					});
				}).catch((err) => {
					toast.error(formatFirebaseAuthError(err, "Email sign-in link expired or invalid."));
				}).finally(() => {
					isSubmittingAuthRef.current = false;
				});
			}
		}
		if (isExplicitlyLoggedOut) return;
		const unsub = onAuthStateChanged(auth, async (fbUser) => {
			if (!(typeof window !== "undefined" && localStorage.getItem("myaipro_user_logged_out") === "true") && !pendingOtpFlowRef.current && !isSubmittingAuthRef.current && fbUser) {
				const resolvedEmail = fbUser.email || `${fbUser.uid}@users.myaipro.app`;
				await handleAuthenticatedUser({
					email: resolvedEmail,
					displayName: fbUser.displayName || resolvedEmail.split("@")[0],
					photoURL: fbUser.photoURL,
					firebaseUid: fbUser.uid,
					modeHint: "signin",
					otpVerified: Boolean(fbUser.emailVerified)
				});
			}
		});
		return () => unsub();
	}, []);
	const isCompactQuickMode = authViewMode === "quick";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "relative flex min-h-[100dvh] flex-col bg-black text-white font-sans selection:bg-white/25 selection:text-white",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
			className: "flex shrink-0 items-center justify-between px-5 py-4 sm:px-8 sm:py-6",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: "/",
				className: "inline-flex items-center gap-2 text-sm font-medium text-white/75 hover:text-white transition",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "font-semibold tracking-tight text-white",
					children: "My AI"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "rounded-full border border-white/20 px-2 py-0.5 text-[10px] font-medium tracking-[0.08em] text-white/75 uppercase",
					children: "PRO"
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: () => navigate({ to: "/" }),
				className: "inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/[0.06] px-3.5 py-1.5 text-xs font-medium text-white/85 hover:bg-white/15 hover:text-white transition cursor-pointer",
				title: "Back to Home",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Home" })]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
			className: "flex flex-1 flex-col items-center justify-between px-5 pb-8 pt-4 sm:pb-12",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: isCompactQuickMode ? "flex flex-1 flex-col items-center justify-center pb-8 text-center" : "flex flex-col items-center justify-center py-4 text-center",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MyAIKnotMark, { className: isCompactQuickMode ? "size-16 text-white" : "size-12 text-white" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: isCompactQuickMode ? "mt-5 text-[30px] sm:text-[32px] font-semibold tracking-[-0.02em] text-white" : "mt-3 text-2xl font-semibold tracking-[-0.02em] text-white",
					children: "My AI Pro"
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: isCompactQuickMode ? "w-full max-w-[380px] mx-auto pb-2" : "w-full max-w-[420px] mx-auto my-auto pb-6",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FirebaseOtpSignIn, {
					onAuthenticated: handleAuthenticatedUser,
					onPendingOtpChange: (pending) => {
						pendingOtpFlowRef.current = pending;
					},
					onSubmittingAuthChange: (submitting) => {
						isSubmittingAuthRef.current = submitting;
					},
					onViewModeChange: setAuthViewMode
				})
			})]
		})]
	});
}
export { AuthPage as component };
