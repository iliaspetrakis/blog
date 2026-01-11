import { Schema, model, Document, Types } from "mongoose";

// Mongoose-specific interface
export interface IPost extends Document {
  title: string;
  content: string;
  author: Types.ObjectId; // reference to User
  image?: string;
  video?: string;
  createdAt: Date;
  updatedAt: Date;
}

// Mongoose schema
const PostSchema = new Schema<IPost>({
  title: {
    type: String,
    required: [true, "Title is required"],
    trim: true,
  },
  content: {
    type: String,
    required: [true, "Content is required"],
  },
  author: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  image: {
    type: String,
    default: null,
  },
  video: {
    type: String,
    default: null,
  },
}, {
  collection: "posts",
  timestamps: true,
});

// Export Mongoose model
export default model<IPost>("Post", PostSchema);
