import { Schema, model, Document } from "mongoose";

// Mongoose-specific interface
export interface IRole extends Document {
  role: string;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// Mongoose schema
const RoleSchema = new Schema<IRole>({
  role: { 
    type: String, 
    required: true, 
    unique: true,
    trim: true,
    lowercase: true
  },
  active: { 
    type: Boolean, 
    default: true 
  }
}, {
  collection: "roles",
  timestamps: true
});

// Export Mongoose model
export default model<IRole>("Role", RoleSchema);
