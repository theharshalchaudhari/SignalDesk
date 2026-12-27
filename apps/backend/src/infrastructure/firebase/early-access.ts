import { FieldValue, type Firestore } from "firebase-admin/firestore";

export type EarlyAccessIdentity = {
  firebaseUid: string;
  email: string | null;
};

function normalizeEmail(email: string | null): string | null {
  const normalized = email?.trim().toLowerCase();
  return normalized || null;
}

export async function ensureEarlyAccessWaitlistEntry(
  firestore: Firestore,
  identity: EarlyAccessIdentity,
): Promise<void> {
  const email = normalizeEmail(identity.email);
  if (!email) return;

  const entry = firestore.collection("earlyAccess").doc(email);
  await firestore.runTransaction(async (transaction) => {
    const existing = await transaction.get(entry);
    if (existing.exists) return;

    transaction.create(entry, {
      email,
      firebaseUid: identity.firebaseUid,
      enabled: false,
      createdAt: FieldValue.serverTimestamp(),
    });
  });
}

export async function hasEarlyAccess(
  firestore: Firestore,
  identity: EarlyAccessIdentity,
): Promise<boolean> {
  const collection = firestore.collection("earlyAccess");
  const uidEntry = await collection.doc(identity.firebaseUid).get();
  if (uidEntry.exists) return uidEntry.get("enabled") === true;

  const email = normalizeEmail(identity.email);
  if (!email) return false;

  const emailEntry = await collection.doc(email).get();
  return emailEntry.exists && emailEntry.get("enabled") === true;
}
