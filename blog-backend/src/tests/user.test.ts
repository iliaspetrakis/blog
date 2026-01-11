import request from "supertest";
import app from "../server";
import { connectTestDB, disconnectTestDB } from "./setup";
import User from "../models/user.model";

let adminToken: string;
let userToken: string;
let testUserId: string;
let testUserToken: string;

beforeAll(async () => {
  const tokens = await connectTestDB();
  adminToken = tokens.adminToken;
  userToken = tokens.userToken;
});

afterAll(async () => {
  await disconnectTestDB();
});

describe("User API", () => {
  describe("Registration", () => {
    it("should register a new user", async () => {
      const res = await request(app).post("/api/users/register").send({
        username: "newuser",
        password: "password123",
      });

      expect(res.status).toBe(201);
      expect(res.body.message).toBe("User registered successfully");
      expect(res.body.user.username).toBe("newuser");
      expect(res.body.user.isAdmin).toBe(false);
      expect(res.body.token).toBeDefined();
      
      testUserId = res.body.user._id; 
      testUserToken = res.body.token;
    });

    it("should fail to register with existing username", async () => {
      const res = await request(app).post("/api/users/register").send({
        username: "admin", // Already exists from setup
        password: "password123",
      });

      expect(res.status).toBe(400);
      expect(res.body.message).toBe("Username already exists");
    });

    it("should fail to register with invalid data", async () => {
      const res = await request(app).post("/api/users/register").send({
        username: "ab", // Too short
        password: "123", // Too short
      });

      expect(res.status).toBe(400);
      expect(res.body.errors).toBeDefined();
    });
  });

  describe("Login", () => {
    it("should login with correct credentials", async () => {
      const res = await request(app).post("/api/users/login").send({
        username: "user", // From setup
        password: "user123", // From setup
      });

      expect(res.status).toBe(200);
      expect(res.body.message).toBe("Login successful");
      expect(res.body.token).toBeDefined();
      expect(res.body.user.username).toBe("user");
    });

    it("should fail to login with wrong password", async () => {
      const res = await request(app).post("/api/users/login").send({
        username: "user",
        password: "wrongpassword",
      });

      expect(res.status).toBe(401);
      expect(res.body.message).toBe("Invalid credentials");
    });

    it("should fail to login with non-existent user", async () => {
      const res = await request(app).post("/api/users/login").send({
        username: "nonexistent",
        password: "password123",
      });

      expect(res.status).toBe(401);
      expect(res.body.message).toBe("Invalid credentials");
    });
  });

  describe("User Management", () => {
    it("should get user by ID (own profile)", async () => {
      const res = await request(app)
        .get(`/api/users/${testUserId}`)
        .set("Authorization", `Bearer ${testUserToken}`); // Use the new user's token

      expect(res.status).toBe(200);
      expect(res.body.username).toBe("newuser");
    });

    it("should fail to get other user's profile (non-admin)", async () => {
      // User trying to access another user's profile
      const otherUser = await User.findOne({ username: "user" });
      
      const res = await request(app)
        .get(`/api/users/${otherUser!._id}`)
        .set("Authorization", `Bearer ${testUserToken}`); // New user trying to access 'user' profile

      expect(res.status).toBe(403);
      expect(res.body.message).toBe("Access denied");
    });

    it("should get all users (admin only)", async () => {
      const res = await request(app)
        .get("/api/users")
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBeGreaterThan(1);
    });

    it("should fail to get all users (non-admin)", async () => {
      const res = await request(app)
        .get("/api/users")
        .set("Authorization", `Bearer ${userToken}`);

      expect(res.status).toBe(403);
      expect(res.body.message).toMatch(/admin|forbidden/i); // More flexible check
    });

    it("should promote user to admin", async () => {
      const res = await request(app)
        .post(`/api/users/${testUserId}/promote`)
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.message).toBe("User promoted to admin successfully");
      expect(res.body.user.isAdmin).toBe(true);
    });

    it("should delete user (admin only)", async () => {
      // Create a user to delete
      const newUserRes = await request(app).post("/api/users/register").send({
        username: "todelete",
        password: "password123",
      });
      
      const userId = newUserRes.body.user._id;
      
      const res = await request(app)
        .delete(`/api/users/${userId}`)
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.message).toBe("User deleted successfully");
    });

    it("should prevent admin from deleting themselves", async () => {
      // Admin trying to delete themselves
      const adminUser = await User.findOne({ username: "admin" });
      
      const res = await request(app)
        .delete(`/api/users/${adminUser!._id}`)
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(400);
      expect(res.body.message).toBe("Admins cannot delete themselves");
    });
  });
});