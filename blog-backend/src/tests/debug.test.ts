import request from "supertest";
import app from "../server";
import { connectTestDB, disconnectTestDB } from "./setup";

beforeAll(async () => {
  await connectTestDB();
});

afterAll(async () => {
  await disconnectTestDB();
});

describe("Debug Routes", () => {
  it("should show server is running", async () => {
    const res = await request(app).get("/");
    console.log("Root endpoint:", res.status, res.body);
    expect(res.status).toBe(200);
    expect(res.body.message).toBe("Blog API running");
  });

  it("should test user test endpoint", async () => {
    const res = await request(app).get("/api/users/test");
    console.log("User test route:", res.status, res.body);
    expect(res.status).toBe(200);
    expect(res.body.message).toBe("Public test endpoint");
  });

  it("should test post public test endpoint", async () => {
    const res = await request(app).get("/api/posts/test/public");
    console.log("Post public test route:", res.status, res.body);
    expect(res.status).toBe(200);
    expect(res.body.message).toBe("Public test endpoint for posts");
  });

  it("should test debug endpoint", async () => {
    const res = await request(app).get("/debug");
    console.log("Debug endpoint:", res.status, res.body);
    expect(res.status).toBe(200);
    expect(res.body.message).toBe("Debug endpoint");
  });
});