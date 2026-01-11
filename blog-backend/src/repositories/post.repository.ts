import { Types } from "mongoose";
import PostModel, { IPost } from "../models/post.model";
import { Post, PopulatedPost } from "../types/post.type";

export class PostRepository {
  // Convert Mongoose document to PopulatedPost (with author object)
  private toPopulatedDomain(post: IPost & { author: any }): PopulatedPost {
    return {
      _id: post._id.toString(),  
      title: post.title,
      content: post.content,
      author: {
        _id: post.author._id.toString(),
        username: post.author.username,
        isAdmin: post.author.isAdmin || false
      },
      image: post.image,
      video: post.video,
      createdAt: post.createdAt,
      updatedAt: post.updatedAt
    };
  }

  // Convert to simple Post (author as string ID)
  private toSimpleDomain(post: IPost): Post {
    return {
      _id: post._id.toString(),  
      title: post.title,
      content: post.content,
      author: post.author.toString(), // Just the ID as string
      image: post.image,
      video: post.video,
      createdAt: post.createdAt,
      updatedAt: post.updatedAt
    };
  }

  async create(data: Partial<Post>): Promise<PopulatedPost> {
    console.log(" Creating post in repository:", data);
    
    const post = new PostModel({
      title: data.title,
      content: data.content,
      author: data.author,
      image: data.image,
      video: data.video
    });
    
    const savedPost = await post.save();
    // Populate author after save
    const populatedPost = await PostModel.findById(savedPost._id)
      .populate("author", "username isAdmin")
      .exec();
    
    if (!populatedPost) {
      throw new Error("Failed to populate post after creation");
    }
    
    console.log(" Post saved to database:", populatedPost._id);
    return this.toPopulatedDomain(populatedPost as IPost & { author: any });
  }

  async findAll(): Promise<PopulatedPost[]> {
    console.log(" Finding all posts");
    const posts = await PostModel.find()
      .populate("author", "username isAdmin")
      .sort({ createdAt: -1 });
    
    console.log(` Found ${posts.length} posts`);
    return posts.map(post => this.toPopulatedDomain(post as IPost & { author: any }));
  }

  async findById(id: string): Promise<PopulatedPost | null> {
    console.log(" Finding post by ID:", id);
    
    if (!Types.ObjectId.isValid(id)) {
      console.log(" Invalid ObjectId:", id);
      return null;
    }
    
    const post = await PostModel.findById(id)
      .populate("author", "username isAdmin");
    
    if (post) {
      console.log(" Post found:", post._id);
      return this.toPopulatedDomain(post as IPost & { author: any });
    } else {
      console.log(" Post not found:", id);
      return null;
    }
  }

  async update(id: string, data: Partial<Post>): Promise<PopulatedPost | null> {
    console.log(" Updating post:", id, "with data:", data);
    
    if (!Types.ObjectId.isValid(id)) {
      console.log(" Invalid ObjectId for update:", id);
      return null;
    }
    
    const updatedPost = await PostModel.findByIdAndUpdate(
      id,
      {
        title: data.title,
        content: data.content,
        image: data.image,
        video: data.video
      },
      { new: true }
    ).populate("author", "username isAdmin");
    
    if (updatedPost) {
      console.log(" Post updated:", updatedPost._id);
      return this.toPopulatedDomain(updatedPost as IPost & { author: any });
    } else {
      console.log(" Post not found for update:", id);
      return null;
    }
  }

  async delete(id: string): Promise<boolean> {
    console.log(" Deleting post:", id);
    
    if (!Types.ObjectId.isValid(id)) {
      console.log(" Invalid ObjectId for delete:", id);
      return false;
    }
    
    const result = await PostModel.findByIdAndDelete(id);
    const deleted = !!result;
    
    console.log(deleted ? " Post deleted:" : " Post not found for deletion:", id);
    return deleted;
  }

  async findByAuthor(authorId: string): Promise<PopulatedPost[]> {
    console.log(" Finding posts by author:", authorId);
    
    if (!Types.ObjectId.isValid(authorId)) {
      console.log(" Invalid author ObjectId:", authorId);
      return [];
    }
    
    const posts = await PostModel.find({ author: authorId })
      .populate("author", "username isAdmin")
      .sort({ createdAt: -1 });
    
    console.log(` Found ${posts.length} posts by author ${authorId}`);
    return posts.map(post => this.toPopulatedDomain(post as IPost & { author: any }));
  }
}