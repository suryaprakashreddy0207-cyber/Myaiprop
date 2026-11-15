import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { doc, getDocFromServer, getFirestore, setLogLevel } from "firebase/firestore";
import firebaseConfig from "../../firebase-applet-config.json";

// Silence internal Firestore network retry/timeout console errors so offline fallback works quietly
try {
  setLogLevel("silent");
} catch {
  // Ignore if setLogLevel fails
}

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = (firebaseConfig as { firestoreDatabaseId?: string }).firestoreDatabaseId
  ? getFirestore(app, (firebaseConfig as { firestoreDatabaseId?: string }).firestoreDatabaseId)
  : getFirestore(app);

if (typeof window !== "undefined") {
  getDocFromServer(doc(db, "test", "connection")).catch(() => {
    // Non-fatal offline check on boot
  });
}

import {
  GithubAuthProvider,
  GoogleAuthProvider,
  signInWithPopup,
  sendSignInLinkToEmail,
  isSignInWithEmailLink,
  signInWithEmailLink,
  sendEmailVerification,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
} from "firebase/auth";

export const googleAuthProvider = new GoogleAuthProvider();
googleAuthProvider.addScope("email");
googleAuthProvider.addScope("profile");
googleAuthProvider.setCustomParameters({ prompt: "select_account" });

/**
 * Sign in with Google via Firebase Authentication popup.
 */
export async function signInWithGoogleFirebase() {
  const result = await signInWithPopup(auth, googleAuthProvider);
  const credential = GoogleAuthProvider.credentialFromResult(result);
  const token = credential?.accessToken;
  const user = result.user;
  return { user, token, credential };
}

export const githubAuthProvider = new GithubAuthProvider();
githubAuthProvider.addScope("repo");
githubAuthProvider.addScope("read:user");

/**
 * Sign in with GitHub via Firebase Authentication.
 * Retrieves the OAuth credential and access token for accessing private repositories.
 */
export async function signInWithGithubFirebase() {
  const result = await signInWithPopup(auth, githubAuthProvider);
  const credential = GithubAuthProvider.credentialFromResult(result);
  const token = credential?.accessToken;
  const user = result.user;
  return { user, token, credential };
}

/**
 * Send a Firebase Authentication email link or verification email.
 * Tries Firebase Passwordless Email Link first, then falls back to
 * Email/Password account verification email if password is provided.
 */
export async function sendFirebaseEmailAuth(
  email: string,
  password?: string,
): Promise<{ sent: boolean; method: "email_link" | "email_verification" | "none"; error?: string }> {
  const cleanEmail = email.trim().toLowerCase();
  const continueUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/auth?firebaseEmail=${encodeURIComponent(cleanEmail)}`
      : "https://ais-dev-qfjvvvetxpyi334wr3ggft-525095333392.asia-east1.run.app/auth";

  let lastError = "";

  // 1. Try Firebase Email Link sign-in (works if Email Link is enabled in Firebase Console)
  try {
    await sendSignInLinkToEmail(auth, cleanEmail, {
      url: continueUrl,
      handleCodeInApp: true,
    });
    if (typeof window !== "undefined") {
      localStorage.setItem("myaipro_firebase_email_for_signin", cleanEmail);
    }
    return { sent: true, method: "email_link" };
  } catch (linkErr: any) {
    lastError = linkErr?.code || linkErr?.message || "";
  }

  // 2. Try Firebase Email/Password account + sendEmailVerification
  if (password && password.length >= 6) {
    try {
      let userCred;
      try {
        userCred = await signInWithEmailAndPassword(auth, cleanEmail, password);
      } catch {
        userCred = await createUserWithEmailAndPassword(auth, cleanEmail, password);
      }
      if (userCred.user && !userCred.user.emailVerified) {
        await sendEmailVerification(userCred.user, { url: continueUrl });
        return { sent: true, method: "email_verification" };
      }
      if (userCred.user?.emailVerified) {
        return { sent: true, method: "email_verification" };
      }
    } catch (verifyErr: any) {
      lastError = verifyErr?.code || verifyErr?.message || lastError || "firebase_email_unavailable";
    }
  }

  return { sent: false, method: "none", error: lastError || undefined };
}

export async function completeFirebaseEmailLinkIfPresent(
  href: string,
  fallbackEmail?: string,
) {
  if (!isSignInWithEmailLink(auth, href)) return null;
  let emailToUse = fallbackEmail || "";
  if (!emailToUse && typeof window !== "undefined") {
    const urlObj = new URL(href);
    emailToUse =
      urlObj.searchParams.get("firebaseEmail") ||
      localStorage.getItem("myaipro_firebase_email_for_signin") ||
      "";
  }
  if (!emailToUse) return null;
  const result = await signInWithEmailLink(auth, emailToUse, href);
  if (typeof window !== "undefined") {
    localStorage.removeItem("myaipro_firebase_email_for_signin");
  }
  return result.user;
}

