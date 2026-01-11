import { Request, Response, NextFunction } from "express";
import { AuthRequest } from "./auth.middleware";

export const requireRole = (allowedRoles: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const user = (req as AuthRequest).user;
    
    if (!user) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    
    try {
      // Use roles from req.user (already populated by authMiddleware)
      const userRoles = user.roles || [];
      
      // Check if user has any of the allowed roles
      const hasPermission = allowedRoles.some(roleName => 
        userRoles.includes(roleName)
      );
      
      // Admins are always allowed
      if (!hasPermission && !user.isAdmin) {
        return res.status(403).json({ 
          message: 'Forbidden: Insufficient permissions' 
        });
      }
      
      next();
    } catch (error) {
      console.error("Role middleware error:", error);
      return res.status(500).json({ message: 'Server error checking permissions' });
    }
  };
};

export const userOnly = requireRole(['user', 'admin']);
export const adminOnly = requireRole(['admin']);