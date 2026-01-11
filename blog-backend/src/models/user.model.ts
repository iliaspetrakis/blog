import { Schema, model, Document, Types } from "mongoose";

// Mongoose-specific interface
export interface IUser extends Document {
  username: string;
  password: string;
  isAdmin: boolean;
  roles: Types.ObjectId[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// Mongoose schema
const UserSchema = new Schema<IUser>({
  username: {
    type: String,
    required: [true, "Username is required"],
    unique: true,
    trim: true,
    minlength: 3
  },
  password: {
    type: String,
    required: true,
    minlength: 6
  },
  isAdmin: { type: Boolean, default: false },
  roles: [{
    type: Schema.Types.ObjectId,
    ref: "Role",
    required: true
  }],
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  collection: "users",
  timestamps: true
});

// Export Mongoose model
export default model<IUser>("User", UserSchema);
