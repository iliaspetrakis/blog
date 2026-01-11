import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import User from "../models/user.model";

export interface AuthRequest extends Request {
  user?: {
    _id: string;        
    isAdmin: boolean;
    roles: string[];
  };
}

export const authMiddleware = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];

    if (!token) {
      return res.status(401).json({ message: "No token provided" });
    }

    // Backend changes led to bugs (use of id vs _id)
    const decoded = jwt.verify(token, process.env.JWT_SECRET as string) as any;
    
    // To avoid future problems with _id vs id
    const userId = decoded._id || decoded.id;
    
    if (!userId) {
      return res.status(401).json({ 
        message: "Invalid token: No user ID found",
        details: "Token should contain either 'id' or '_id' field"
      });
    }
    
    
     const user = await User.findById(userId).populate('roles', 'role');
     if (!user) {
      return res.status(401).json({ message: "User not found" });
    }
    
    
    const roleNames = user.roles.map((roleDoc: any) => roleDoc.role);
    
    
    req.user = {
      _id: user._id.toString(),  
      isAdmin: user.isAdmin,
      roles: roleNames
    };
    
    console.log(" Current user", {
      _id: req.user._id,
      isAdmin: req.user.isAdmin,
      roles: req.user.roles
    });
    
    next();

  } catch (error) {
    console.error(" Auth middleware error:", error);
    return res.status(401).json({ message: "Invalid or expired token" });
  }
};