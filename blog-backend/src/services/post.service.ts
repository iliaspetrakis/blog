import { PostRepository } from "../repositories/post.repository";
import { Post, PopulatedPost } from "../types/post.type";

export class PostService {
  private postRepository = new PostRepository();

  async createPost(data: Partial<Post>): Promise<PopulatedPost> {
    try {
      const result = await this.postRepository.create(data);
      return result;
    } catch (error: any) {
      throw error;
    }
  }

  async getPosts(): Promise<PopulatedPost[]> {
    try {
      const posts = await this.postRepository.findAll();
      return posts;
    } catch (error: any) {
      throw error;
    }
  }

  async getPostById(id: string): Promise<PopulatedPost | null> {
    try {
      const post = await this.postRepository.findById(id);
      return post;
    } catch (error: any) {
      throw error;
    }
  }

  async updatePost(id: string, data: Partial<Post>): Promise<PopulatedPost | null> {
    try {
      const post = await this.postRepository.update(id, data);
      return post;
    } catch (error: any) {
      throw error;
    }
  }

  async deletePost(id: string): Promise<boolean> {
    try {
      const result = await this.postRepository.delete(id);
      return result;
    } catch (error: any) {
      throw error;
    }
  }

  async getPostsByAuthor(authorId: string): Promise<PopulatedPost[]> {
    try {
      const posts = await this.postRepository.findByAuthor(authorId);
      return posts;
    } catch (error: any) {
      throw error;
    }
  }
}