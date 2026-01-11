import { Response } from "express";
import { AuthRequest } from "../middlewares/auth.middleware";
import { PostService } from "../services/post.service";

export class PostController {
  private postService = new PostService();

  //  Method to create posts
  async createPost(req: AuthRequest, res: Response) {
    try {
      const user = req.user!;
      const { title, content, image, video } = req.body;

      const newPost = await this.postService.createPost({
        title,
        content,
        author: user._id,
        image,
        video
      });

      res.status(201).json({ 
        message: "Post created", 
        post: newPost 
      });
    } catch (err: any) {
      console.error("Something went wrong:", err);
      res.status(500).json({ 
        message: "Server error", 
        error: err.message,
        stack: process.env.NODE_ENV === 'test' ? err.stack : undefined
      });
    }
  }

  //  Method to get posts
  async getPosts(req: AuthRequest, res: Response) {
    try {
      const posts = await this.postService.getPosts();
      res.json(posts);
    } catch (err: any) {
      console.error("Something went wrong:", err);
      res.status(500).json({ 
        message: "Server error", 
        error: err.message 
      });
    }
  }

  // Method to get post by id
  async getPostById(req: AuthRequest, res: Response) {
    try {
      const postId = req.params.id;
      
      const post = await this.postService.getPostById(postId);
      if (!post) {
        return res.status(404).json({ message: "Post not found" });
      }
      
      res.json(post);
    } catch (err: any) {
      console.error("Something went wrong:", err);
      res.status(500).json({ 
        message: "Server error", 
        error: err.message 
      });
    }
  }

  //  Method to update posts
  async updatePost(req: AuthRequest, res: Response) {
    try {
      const postId = req.params.id;
      const currentUser = req.user!;
      
      const existingPost = await this.postService.getPostById(postId);
      if (!existingPost) {
        return res.status(404).json({ message: "Post not found" });
      }

      let authorId: string;
      if (typeof existingPost.author === "string") {
        authorId = existingPost.author;
      } else if (existingPost.author && existingPost.author._id) {
        authorId = existingPost.author._id;
      } else if (existingPost.author && (existingPost.author as any).id) {
        authorId = (existingPost.author as any).id;
      } else {
        return res.status(500).json({ message: "The post author cannot be found" });
      }

      const isAuthor = authorId === currentUser._id;
      if (!isAuthor) {
        return res.status(403).json({ 
          message: " You can only edit your own posts" 
        });
      }

      const updateData = {
        title: req.body.title,
        content: req.body.content,
        image: req.body.image,
        video: req.body.video
      };

      const updatedPost = await this.postService.updatePost(postId, updateData);
      if (!updatedPost) {
        return res.status(404).json({ message: "Post not found" });
      }

      res.json({ 
        message: "Post updated", 
        post: updatedPost 
      });
    } catch (err: any) {
      console.error("Something went wrong:", err);
      res.status(500).json({ 
        message: "Server error", 
        error: err.message 
      });
    }
  }

  // Method to delete posts
  async deletePost(req: AuthRequest, res: Response) {
    try {
      const postId = req.params.id;
      const currentUser = req.user!;
      
      const post = await this.postService.getPostById(postId);
      if (!post) {
        return res.status(404).json({ message: "Post not found" });
      }

      let authorId: string;
      if (typeof post.author === "string") {
        authorId = post.author;
      } else if (post.author && post.author._id) {
        authorId = post.author._id;
      } else if (post.author && (post.author as any).id) {
        authorId = (post.author as any).id;
      } else {
        return res.status(500).json({ message: "The post author cannot be found" });
      }

      const isAuthor = authorId === currentUser._id;
      if (!isAuthor) {
        return res.status(403).json({ 
          message: " You can only delete your own posts" 
        });
      }

      const deleted = await this.postService.deletePost(postId);
      if (!deleted) {
        return res.status(404).json({ message: "Post not found" });
      }

      res.json({ 
        message: "Post deleted successfully" 
      });
    } catch (err: any) {
      console.error("Something went wrong:", err);
      res.status(500).json({ 
        message: "Server error", 
        error: err.message 
      });
    }
  }
}
