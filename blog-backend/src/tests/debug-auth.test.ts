import request from "supertest";
import app from "../server";
import { connectTestDB, disconnectTestDB } from "./setup";
import jwt from "jsonwebtoken";

let adminToken: string;
let userToken: string;

beforeAll(async () => {
  const tokens = await connectTestDB();
  adminToken = tokens.adminToken;
  userToken = tokens.userToken;
  
  // Debug: Check token contents
  const JWT_SECRET = process.env.JWT_SECRET || "test_secret_key_for_jwt";
  
  console.log("\n=== DEBUG TOKEN CONTENTS ===");
  
  const adminDecoded = jwt.decode(adminToken) as any;
  console.log("Admin token payload:", {
    _id: adminDecoded?._id,
    isAdmin: adminDecoded?.isAdmin,
    roles: adminDecoded?.roles,
    hasRoles: !!adminDecoded?.roles
  });
  
  const userDecoded = jwt.decode(userToken) as any;
  console.log("User token payload:", {
    _id: userDecoded?._id,
    isAdmin: userDecoded?.isAdmin,
    roles: userDecoded?.roles,
    hasRoles: !!userDecoded?.roles
  });
  
  // Try to verify tokens
  try {
    const adminVerified = jwt.verify(adminToken, JWT_SECRET) as any;
    console.log("\n Admin token verified, roles:", adminVerified.roles);
  } catch (error) {
    console.error(" Failed to verify admin token:", error);
  }
  
  try {
    const userVerified = jwt.verify(userToken, JWT_SECRET) as any;
    console.log(" User token verified, roles:", userVerified.roles);
  } catch (error) {
    console.error(" Failed to verify user token:", error);
  }
});

afterAll(async () => {
  await disconnectTestDB();
});

describe("Debug Auth Middleware", () => {
  it("should test admin accessing roles", async () => {
    const res = await request(app)
      .get("/api/roles")
      .set("Authorization", `Bearer ${adminToken}`);

    console.log("\nAdmin get roles:", {
      status: res.status,
      body: res.body
    });
    
    expect(res.status).toBe(200);
  });

  it("should test user accessing roles (should be 403)", async () => {
    const res = await request(app)
      .get("/api/roles")
      .set("Authorization", `Bearer ${userToken}`);

    console.log("\nUser get roles:", {
      status: res.status,
      body: res.body
    });
    
    
    console.log("Expected: 403, Got:", res.status);
    expect(res.status).toBe(403);
  });
  
  it("should check what auth middleware sees", async () => {
    // Test user endpoint to see what user data is available
    const res = await request(app)
      .get("/api/users/test")
      .set("Authorization", `Bearer ${userToken}`);
    
    console.log("\nUser test endpoint with auth:", res.status);
  });
});