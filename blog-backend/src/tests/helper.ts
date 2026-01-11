import request from "supertest";
import app from "../server";

export class TestHelper {
  static async createTestUser(username: string, password: string) {
    const res = await request(app).post("/api/users/register").send({
      username,
      password
    });
    
    if (res.status === 201) {
      return {
        userId: res.body.user._id,
        token: res.body.token
      };
    }
    return null;
  }

  static async createTestPost(token: string, postData: any) {
    const res = await request(app)
      .post("/api/posts")
      .set("Authorization", `Bearer ${token}`)
      .send(postData);
    
    if (res.status === 201) {
      return res.body.post;
    }
    return null;
  }

  static async loginUser(username: string, password: string) {
    const res = await request(app).post("/api/users/login").send({
      username,
      password
    });
    
    if (res.status === 200) {
      return res.body.token;
    }
    return null;
  }
}