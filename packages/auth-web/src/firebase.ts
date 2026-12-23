import { getApps, initializeApp } from "firebase/app";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  type Auth,
  type UserCredential,
} from "firebase/auth";

let cachedAuth: Auth | null = null;

export function getFirebaseWebAuth(): Auth | null {
  if (typeof window === "undefined") return null;

  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  const config = {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
    authDomain:
      process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN ??
      (projectId ? `${projectId}.firebaseapp.com` : undefined),
    projectId,
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  };
  if (
    !config.apiKey ||
    !config.authDomain ||
    !config.projectId ||
    !config.appId ||
    !config.messagingSenderId
  ) {
    return null;
  }
  if (cachedAuth) return cachedAuth;

  const app =
    getApps().find((candidate) => candidate.name === "admin-web-auth") ??
    initializeApp(config, "admin-web-auth");
  cachedAuth = getAuth(app);
  return cachedAuth;
}

function requireFirebaseWebAuth(): Auth {
  const auth = getFirebaseWebAuth();
  if (!auth) {
    throw new Error(
      "Firebase Authentication is not configured. Set the NEXT_PUBLIC_FIREBASE_* variables.",
    );
  }
  return auth;
}

export async function clearFirebaseClientSession(): Promise<void> {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("signaldesk:session-invalidated"));
  }
  const auth = getFirebaseWebAuth();
  if (auth) await signOut(auth);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export async function exchangeFirebaseCredential(
  credential: UserCredential,
  endpoint = "/api/auth/login",
): Promise<unknown> {
  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "content-type": "application/json" },
    credentials: "same-origin",
    cache: "no-store",
    body: JSON.stringify({ idToken: await credential.user.getIdToken(true) }),
  });
  const result: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    const message =
      isRecord(result) && typeof result.error === "string"
        ? result.error
        : "Unable to establish your signaldesk session.";
    throw new Error(message);
  }
  if (!isRecord(result) || !isRecord(result.user)) {
    throw new Error("The sign-in service returned an invalid response.");
  }

  window.dispatchEvent(
    new CustomEvent("signaldesk:session-updated", { detail: result }),
  );
  return result;
}

export async function signInWithGoogleSession(): Promise<unknown> {
  const auth = requireFirebaseWebAuth();
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });
  const credential = await signInWithPopup(auth, provider);

  if (!credential.user.emailVerified) {
    await signOut(auth);
    throw new Error("Google did not return a verified email address.");
  }

  return exchangeFirebaseCredential(credential, "/api/auth/google");
}
