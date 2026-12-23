
import { getAuth } from "firebase-admin/auth";

export class AuthService {
  private readonly firebaseAuth = getAuth();

  async verifyIdToken(idToken: string) {
    const decodedToken = await this.firebaseAuth.verifyIdToken(idToken);

    return {
      uid: decodedToken.uid,
      email: decodedToken.email ?? null,
      emailVerified: decodedToken.email_verified ?? false,
      phoneNumber: decodedToken.phone_number ?? null,
      name: decodedToken.name ?? null,
      picture: decodedToken.picture ?? null,
    };
  }

  async revokeRefreshTokens(uid: string): Promise<void> {
    await this.firebaseAuth.revokeRefreshTokens(uid);
  }
}
