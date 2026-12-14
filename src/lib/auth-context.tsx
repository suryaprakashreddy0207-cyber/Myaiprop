import React, { createContext, useContext, useEffect, useState } from "react";
import {
  auth,
  db,
  ensureAuthReady,
  signInWithEmailFirebase,
  signUpWithEmailFirebase,
  sendPasswordResetFirebase,
  signInWithGoogleFirebase,
  signInWithAppleFirebase,
  signOutFirebase,
  handleFirestoreError,
  OperationType,
} from "@/lib/firebase";
import { withBasePath } from "@/lib/base-path";
import { onAuthStateChanged, type User as FirebaseUser } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import {
  getActiveUserSession,
  establishUserSession,
  clearActiveUserSession,
  type AppUserSession,
  normalizeEmailKey,
} from "@/lib/user-session";

interface AuthContextType {
  user: FirebaseUser | null;
  session: AppUserSession | null;
  loading: boolean;
  isAuthenticated: boolean;
  signInWithEmail: (email: string, password: string) => Promise<FirebaseUser>;
  signUpWithEmail: (params: {
    email: string;
    password: string;
    displayName?: string;
  }) => Promise<FirebaseUser>;
  sendPasswordReset: (email: string) => Promise<void>;
  signInWithGoogle: () => Promise<FirebaseUser | null>;
  signInWithApple: () => Promise<FirebaseUser | null>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  session: null,
  loading: true,
  isAuthenticated: false,
  signInWithEmail: async () => {
    throw new Error("AuthProvider not mounted");
  },
  signUpWithEmail: async () => {
    throw new Error("AuthProvider not mounted");
  },
  sendPasswordReset: async () => {
    throw new Error("AuthProvider not mounted");
  },
  signInWithGoogle: async () => {
    throw new Error("AuthProvider not mounted");
  },
  signInWithApple: async () => {
    throw new Error("AuthProvider not mounted");
  },
  signOut: async () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [session, setSession] = useState<AppUserSession | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    let mounted = true;
    let settled = false;

    const initialLoggedOut =
      typeof window !== "undefined" && localStorage.getItem("myaipro_user_logged_out") === "true";
    let hasImmediateAuth = false;
    if (!initialLoggedOut) {
      if (auth.currentUser) {
        setUser(auth.currentUser);
        hasImmediateAuth = true;
      }
      const localSess = getActiveUserSession();
      if (localSess) {
        setSession(localSess);
        hasImmediateAuth = true;
      }
    }

    if (hasImmediateAuth) {
      settled = true;
      setLoading(false);
    }

    const failsafeTimer = setTimeout(() => {
      if (mounted && !settled) {
        settled = true;
        setLoading(false);
      }
    }, 2500);

    // Ensure Firebase Auth has finished hydrating IndexedDB state
    ensureAuthReady(2500)
      .then((readyUser) => {
        if (!mounted) return;
        const isLoggedOut =
          typeof window !== "undefined" &&
          localStorage.getItem("myaipro_user_logged_out") === "true";
        if (readyUser && !isLoggedOut) {
          setUser(readyUser);
        }
        if (!settled) {
          settled = true;
          clearTimeout(failsafeTimer);
          setLoading(false);
        }
      })
      .catch(() => {
        if (mounted && !settled) {
          settled = true;
          clearTimeout(failsafeTimer);
          setLoading(false);
        }
      });

    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (!mounted) return;
      settled = true;
      clearTimeout(failsafeTimer);

      const isLoggedOut =
        typeof window !== "undefined" &&
        localStorage.getItem("myaipro_user_logged_out") === "true";

      if (currentUser && !isLoggedOut) {
        setUser(currentUser);
        const cleanEmail = normalizeEmailKey(
          currentUser.email || `${currentUser.uid}@users.myaipro.app`,
        );
        const name = currentUser.displayName || cleanEmail.split("@")[0] || "User";

        const sess = establishUserSession({
          email: cleanEmail,
          displayName: name,
          photoURL: currentUser.photoURL,
          firebaseUid: currentUser.uid,
          mode: "signin",
        });
        setSession(sess);

        void currentUser
          .getIdToken()
          .then(() =>
            setDoc(
              doc(db, "users", currentUser.uid),
              {
                id: currentUser.uid,
                email: currentUser.email || cleanEmail,
                displayName: name,
                photoURL: currentUser.photoURL || "",
                lastLoginAt: new Date().toISOString(),
              },
              { merge: true },
            ),
          )
          .catch(() => {
            // Non-fatal background profile sync; never block auth hydration
          });
      } else {
        setUser(null);
        setSession(isLoggedOut ? null : getActiveUserSession());
      }

      setLoading(false);
    });

    function handleAuthChanged() {
      const isLoggedOut =
        typeof window !== "undefined" &&
        localStorage.getItem("myaipro_user_logged_out") === "true";
      setSession(isLoggedOut ? null : getActiveUserSession());
    }
    window.addEventListener("myaipro_auth_changed", handleAuthChanged);

    return () => {
      mounted = false;
      clearTimeout(failsafeTimer);
      unsubscribe();
      window.removeEventListener("myaipro_auth_changed", handleAuthChanged);
    };
  }, []);

  const signInWithEmail = async (email: string, password: string) => {
    const cred = await signInWithEmailFirebase(email, password);
    setUser(cred.user);
    return cred.user;
  };

  const signUpWithEmail = async (params: {
    email: string;
    password: string;
    displayName?: string;
  }) => {
    const cred = await signUpWithEmailFirebase(params);
    setUser(cred.user);
    return cred.user;
  };

  const sendPasswordReset = async (email: string) => {
    await sendPasswordResetFirebase(email);
  };

  const signInWithGoogle = async () => {
    const { user: fbUser } = await signInWithGoogleFirebase();
    if (fbUser) setUser(fbUser);
    return fbUser;
  };

  const signInWithApple = async () => {
    const { user: fbUser } = await signInWithAppleFirebase();
    if (fbUser) setUser(fbUser);
    return fbUser;
  };

  const signOut = async () => {
    try {
      await signOutFirebase();
    } catch {
      if (typeof window !== "undefined") {
        localStorage.setItem("myaipro_user_logged_out", "true");
      }
    }
    clearActiveUserSession();
    setUser(null);
    setSession(null);
    if (typeof window !== "undefined") {
      window.location.href = withBasePath("/auth");
    }
  };

  const isLoggedOut =
    typeof window !== "undefined" && localStorage.getItem("myaipro_user_logged_out") === "true";
  const isAuthenticated = !isLoggedOut && Boolean(user || session);

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        loading,
        isAuthenticated,
        signInWithEmail,
        signUpWithEmail,
        sendPasswordReset,
        signInWithGoogle,
        signInWithApple,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useFirebaseAuth() {
  return useContext(AuthContext);
}
