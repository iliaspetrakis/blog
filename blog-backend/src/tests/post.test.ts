import request from "supertest";
import app from "../server";
import { connectTestDB, disconnectTestDB } from "./setup";

let adminToken: string;
let userToken: string;
let createdPostId: string;

beforeAll(async () => {
  const tokens = await connectTestDB();
  adminToken = tokens.adminToken;
  userToken = tokens.userToken;
});

afterAll(async () => {
  await disconnectTestDB();
});

describe("Post API", () => {
  describe("Post Creation", () => {
    it("should allow admin to create a post", async () => {
      const res = await request(app)
        .post("/api/posts")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ 
          title: "Admin Post", 
          content: "Admin-only content",
          image: "test.jpg",
          video: "test.mp4"
        });

      expect(res.status).toBe(201);
      expect(res.body.message).toBe("Post created");
      expect(res.body.post.title).toBe("Admin Post");
      expect(res.body.post.author.username).toBe("admin");
      
      createdPostId = res.body.post._id;
    });

    it("should prevent regular user from creating a post", async () => {
      const res = await request(app)
        .post("/api/posts")
        .set("Authorization", `Bearer ${userToken}`)
        .send({ 
          title: "User Post", 
          content: "Content for user" 
        });

      expect(res.status).toBe(403);
      expect(res.body.message).toBe("Forbidden: Insufficient permissions");
    });

    it("should fail to create post without title", async () => {
      const res = await request(app)
        .post("/api/posts")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ 
          content: "Content without title" 
        });

      expect(res.status).toBe(400); // Should be validation error
    });

    it("should fail to create post without content", async () => {
      const res = await request(app)
        .post("/api/posts")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ 
          title: "Title without content" 
        });

      expect(res.status).toBe(400); // Should be validation error
    });
  });

  describe("Post Retrieval", () => {
    it("should allow authenticated user to get posts", async () => {
      const res = await request(app)
        .get("/api/posts")
        .set("Authorization", `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBeGreaterThan(0);
      expect(res.body[0]).toHaveProperty("_id");
      expect(res.body[0]).toHaveProperty("title");
      expect(res.body[0]).toHaveProperty("author");
    });

    it("should get post by ID", async () => {
      const res = await request(app)
        .get(`/api/posts/${createdPostId}`)
        .set("Authorization", `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body._id).toBe(createdPostId);
      expect(res.body.title).toBe("Admin Post");
    });

    it("should return 404 for non-existent post", async () => {
      const res = await request(app)
        .get("/api/posts/507f1f77bcf86cd799439011") // Random ID
        .set("Authorization", `Bearer ${userToken}`);

      expect(res.status).toBe(404);
      expect(res.body.message).toBe("Post not found");
    });

    it("should fail to get posts without authentication", async () => {
      const res = await request(app).get("/api/posts");
      expect([401, 403]).toContain(res.status);
    });
  });

  describe("Post Update", () => {
    it("should allow admin to update post", async () => {
      const res = await request(app)
        .put(`/api/posts/${createdPostId}`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ 
          title: "Updated Title", 
          content: "Updated content" 
        });

      expect(res.status).toBe(200);
      expect(res.body.message).toBe("Post updated");
      expect(res.body.post.title).toBe("Updated Title");
    });

    it("should prevent user from updating post", async () => {
      const res = await request(app)
        .put(`/api/posts/${createdPostId}`)
        .set("Authorization", `Bearer ${userToken}`)
        .send({ 
          title: "User Updated Title" 
        });

      expect(res.status).toBe(403);
    });
  });

  describe("Post Deletion", () => {
    it("should allow admin to delete post", async () => {
      // First create another post to delete
      const createRes = await request(app)
        .post("/api/posts")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ 
          title: "Post to delete", 
          content: "This will be deleted" 
        });

      const postToDeleteId = createRes.body.post._id;
      
      const deleteRes = await request(app)
        .delete(`/api/posts/${postToDeleteId}`)
        .set("Authorization", `Bearer ${adminToken}`);

      expect(deleteRes.status).toBe(200);
      expect(deleteRes.body.message).toBe("Post deleted successfully");
    });

    it("should prevent user from deleting post", async () => {
      const res = await request(app)
        .delete(`/api/posts/${createdPostId}`)
        .set("Authorization", `Bearer ${userToken}`);

      expect(res.status).toBe(403);
    });

    it("should return 404 when deleting non-existent post", async () => {
      const res = await request(app)
        .delete("/api/posts/507f1f77bcf86cd799439011")
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(404);
    });
  });
});