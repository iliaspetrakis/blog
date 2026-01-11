
import User, { IUser } from "../models/user.model";

export class UserRepository {

  async findByUsername(username: string): Promise<IUser | null> {
    return User.findOne({ username });
  }

  async findById(userId: string): Promise<IUser | null> {
    return User.findById(userId);
  }

  async findAll(): Promise<IUser[]> {
    return User.find().populate("roles", "role active");
  }

  async create(userData: Partial<IUser>): Promise<IUser> {
    const user = new User(userData);
    return user.save();
  }

  async update(user: IUser): Promise<IUser> {
    return user.save();
  }

  async deleteById(userId: string): Promise<void> {
    await User.findByIdAndDelete(userId);
  }
}
