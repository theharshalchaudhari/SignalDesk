import {
  applicationDefault,
  cert,
  getApps,
  initializeApp,
  type App,
} from "firebase-admin/app";
import { getAuth, type Auth } from "firebase-admin/auth";
import { getFirestore, type Firestore } from "firebase-admin/firestore";
import { env } from "../../config/env.js";

export function getFirebaseAdminApp(): App | null {
  if (!env.FIREBASE_PROJECT_ID) return null;

  return (
    getApps().find((candidate) => candidate.name === "signaldesk-auth") ??
    initializeApp(
      {
        credential:
          env.FIREBASE_CLIENT_EMAIL && env.FIREBASE_PRIVATE_KEY
            ? cert({
                projectId: env.FIREBASE_PROJECT_ID,
                clientEmail: env.FIREBASE_CLIENT_EMAIL,
                privateKey: env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, "\n"),
              })
            : applicationDefault(),
        projectId: env.FIREBASE_PROJECT_ID,
      },
      "signaldesk-auth",
    )
  );
}

export function getFirebaseAdminAuth(): Auth | null {
  const app = getFirebaseAdminApp();
  return app ? getAuth(app) : null;
}

export function getFirebaseAdminFirestore(): Firestore | null {
  const app = getFirebaseAdminApp();
  return app ? getFirestore(app) : null;
}
