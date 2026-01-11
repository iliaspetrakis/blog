import request from "supertest";
import app from "../server";
import { connectTestDB, disconnectTestDB } from "./setup";

beforeAll(async () => {
  await connectTestDB();
});

afterAll(async () => {
  await disconnectTestDB();
});

describe("Error Handling", () => {
  it("should return 404 for non-existent route", async () => {
    const res = await request(app).get("/api/nonexistent");
    expect(res.status).toBe(404);
  });

  it("should handle malformed JSON", async () => {
    const res = await request(app)
      .post("/api/users/register")
      .set("Content-Type", "application/json")
      .send("invalid json");

    expect(res.status).toBe(400);
  });

  it("should handle missing authorization header", async () => {
    const res = await request(app).get("/api/users");
    expect(res.status).toBe(401);
  });

  it("should handle invalid token", async () => {
    const res = await request(app)
      .get("/api/users")
      .set("Authorization", "Bearer invalid.token.here");

    expect(res.status).toBe(401);
  });

  it("should handle expired token", async () => {
    // Note: You'd need to create an expired token for this test
    const expiredToken = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjY1NDMyMWViMzA0Njg1MDk4NzY1NDMyIiwiaXNBZG1pbiI6dHJ1ZSwiaWF0IjoxNzAwMDAwMDAwLCJleHAiOjE3MDAwMDAwMDF9.invalid";
    
    const res = await request(app)
      .get("/api/users")
      .set("Authorization", `Bearer ${expiredToken}`);

    expect(res.status).toBe(401);
  });
});