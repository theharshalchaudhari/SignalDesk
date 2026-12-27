import type { Model, Types } from "mongoose";
import type { UpdateUserProfileInput, UserProfile } from "./users.types.js";

export interface UserRecord {
  _id: Types.ObjectId;
  firebaseUid: string;
  email: string | null;
  phone: string | null;
  fullName: string;
  profileImage: string | null;
  roles: string[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface FirebaseUserInput {
  firebaseUid: string;
  email: string | null;
  phone: string | null;
  fullName: string;
  profileImage: string | null;
}

export class UsersRepository {
  constructor(private readonly userModel: Model<UserRecord>) {}

  async upsertFromFirebase(input: FirebaseUserInput): Promise<UserProfile> {
    let user = await this.userModel.findOneAndUpdate(
      { firebaseUid: input.firebaseUid },
      {
        $set: {
          email: input.email,
          phone: input.phone,
          fullName: input.fullName,
          profileImage: input.profileImage,
          isActive: true,
        },
        $setOnInsert: { roles: ["user"] },
      },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true },
    ).exec();

    if (!user) {
      user = await this.userModel.findOne({ firebaseUid: input.firebaseUid, isActive: true }).exec();
    }
    if (!user) throw new Error("MongoDB user upsert did not return a user record.");
    return this.mapUser(user);
  }

  async findByFirebaseUid(uid: string): Promise<UserProfile | null> {
    const user = await this.userModel.findOne({ firebaseUid: uid, isActive: true }).exec();
    return user ? this.mapUser(user) : null;
  }

  async updateProfile(uid: string, input: UpdateUserProfileInput): Promise<UserProfile | null> {
    const updates: { fullName?: string; phone?: string | null } = {};
    if (input.fullName !== undefined) updates.fullName = input.fullName;
    if (Object.prototype.hasOwnProperty.call(input, "phone")) updates.phone = input.phone ?? null;
    if (Object.keys(updates).length === 0) return this.findByFirebaseUid(uid);

    const user = await this.userModel.findOneAndUpdate(
      { firebaseUid: uid, isActive: true },
      { $set: updates },
      { new: true, runValidators: true },
    ).exec();

    return user ? this.mapUser(user) : null;
  }

  private mapUser(user: {
    _id: Types.ObjectId;
    email: string | null;
    phone: string | null;
    fullName: string;
    profileImage: string | null;
    roles: string[];
    createdAt: Date;
    updatedAt: Date;
  }): UserProfile {
    return {
      id: user._id.toString(),
      email: user.email,
      phone: user.phone,
      fullName: user.fullName,
      profileImage: user.profileImage,
      roles: user.roles as UserProfile["roles"],
      createdAt: user.createdAt.toISOString(),
      updatedAt: user.updatedAt.toISOString(),
    };
  }
}
