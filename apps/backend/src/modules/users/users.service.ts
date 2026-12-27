import type { Model } from "mongoose";
import { UsersRepository, type FirebaseUserInput, type UserRecord } from "./users.repository.js";
import type { UpdateUserProfileInput } from "./users.types.js";

export class UsersService {
  private readonly repository: UsersRepository;

  constructor(userModel: Model<UserRecord>) {
    this.repository = new UsersRepository(userModel);
  }

  async upsertFromFirebase(input: FirebaseUserInput) {
    return this.repository.upsertFromFirebase(input);
  }

  async getProfile(firebaseUid: string) {
    return this.repository.findByFirebaseUid(firebaseUid);
  }

  async updateProfile(firebaseUid: string, input: UpdateUserProfileInput) {
    return this.repository.updateProfile(firebaseUid, input);
  }
}
