import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import Role from "../models/role.model";
import { IUser } from "../models/user.model";
import { UserRepository } from "../repositories/user.repository";

export class UserService {
  private userRepository = new UserRepository();

  async registerUser(username: string, password: string): Promise<{ user: IUser; token: string }> {
    const existing = await this.userRepository.findByUsername(username);
    if (existing) throw new Error("Username already exists");

    const userRole = await Role.findOne({ role: "user", active: true });
    if (!userRole) throw new Error("User role not found");

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await this.userRepository.create({
      username,
      password: hashedPassword,
      roles: [userRole._id],
      isAdmin: false
    });

    
    const token = jwt.sign(
      { _id: user._id, isAdmin: user.isAdmin },  
      process.env.JWT_SECRET || "secret",
      { expiresIn: "1d" }
    );

    return { user, token };
  }

  async promoteUserToAdmin(userId: string): Promise<IUser> {
    const user = await this.userRepository.findById(userId);
    if (!user) throw new Error("User not found");

    const adminRole = await Role.findOne({ role: "admin", active: true });
    if (!adminRole) throw new Error("Admin role not found");

    user.roles = [adminRole._id];
    user.isAdmin = true;

    return this.userRepository.update(user);
  }

  async loginUser(username: string, password: string): Promise<{ token: string; user: IUser }> {
    const user = await this.userRepository.findByUsername(username);
    if (!user) throw new Error("Invalid credentials");

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) throw new Error("Invalid credentials");

    
    const token = jwt.sign(
      { _id: user._id, isAdmin: user.isAdmin },  
      process.env.JWT_SECRET || "secret",
      { expiresIn: "1d" }
    );

    return { token, user };
  }

  async getUsers(): Promise<IUser[]> {
    return this.userRepository.findAll();
  }

  async getUserById(userId: string): Promise<IUser | null> {
    return this.userRepository.findById(userId);
  }

  async deleteUser(userId: string): Promise<void> {
    await this.userRepository.deleteById(userId);
  }
}