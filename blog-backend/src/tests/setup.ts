import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";

import User from "../models/user.model";
import Role from "../models/role.model";

// Load .env.test for testing
if (process.env.NODE_ENV === "test") {
  dotenv.config({ path: ".env.test" });
  console.log("🔧 Loaded .env.test for testing");
}

let mongoServer: MongoMemoryServer;

export const connectTestDB = async () => {
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  await mongoose.connect(uri);

  console.log(" In-memory MongoDB started");

  // Create roles
  await Role.create([
    { role: "admin", active: true },
    { role: "user", active: true }
  ]);

  // Get roles
  const adminRole = await Role.findOne({ role: "admin" });
  const userRole = await Role.findOne({ role: "user" });

  // Create admin user
  const adminUser = await User.create({
    username: "admin",
    password: await bcrypt.hash("admin123", 10),
    isAdmin: true,
    roles: [adminRole!._id],
  });

  // Create regular user
  const regularUser = await User.create({
    username: "user",
    password: await bcrypt.hash("user123", 10),
    isAdmin: false,
    roles: [userRole!._id],
  });

  // Generate tokens with roles included
  const JWT_SECRET = process.env.JWT_SECRET || "test_secret_key_for_jwt";
  
  const adminToken = jwt.sign(
    { 
      id: adminUser._id, 
      isAdmin: true,
      roles: ["admin"] // Include roles array
    },
    JWT_SECRET,
    { expiresIn: "1h" }
  );

  const userToken = jwt.sign(
    { 
      id: regularUser._id, 
      isAdmin: false,
      roles: ["user"] // Include roles array
    },
    JWT_SECRET,
    { expiresIn: "1h" }
  );

  return { adminToken, userToken };
};

export const disconnectTestDB = async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();
  if (mongoServer) await mongoServer.stop();
  console.log(" In-memory MongoDB stopped");
};