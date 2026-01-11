import { Response } from "express";
import { UserService } from "../services/user.service";
import { AuthRequest } from "../middlewares/auth.middleware";

const userService = new UserService();

export class UserController {
  async register(req: AuthRequest, res: Response) {
    try {
      const { username, password } = req.body;
      const { user, token } = await userService.registerUser(username, password);

       res.status(201).json({
        message: "User registered successfully",
        token,
        user: {
          _id: user._id.toString(),  
          username: user.username,
          isAdmin: user.isAdmin,
          roles: user.roles
        }
      });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  }

  async promoteToAdmin(req: AuthRequest, res: Response) {
     try {
      const userId = req.params.id;
      const promotedUser = await userService.promoteUserToAdmin(userId);

      res.json({
        message: "User promoted to admin successfully",
        user: {
          _id: promotedUser._id.toString(),  
          username: promotedUser.username,
          isAdmin: promotedUser.isAdmin,
        }
      });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  }

  async login(req: AuthRequest, res: Response) {
     try {
      const { username, password } = req.body;
      const { token, user } = await userService.loginUser(username, password);

      res.status(200).json({
        message: "Login successful",
        token,
        user: {
          _id: user._id.toString(),  
          username: user.username,
          isAdmin: user.isAdmin,
          roles: user.roles
        }
      });
    } catch (error: any) {
      res.status(401).json({ message: "Invalid credentials" });
    }
  }

  async getUsers(req: AuthRequest, res: Response) {
    try {
       if (!req.user?.isAdmin) {
        return res.status(403).json({ message: "Admin access required" });
      }
      const users = await userService.getUsers();
      
      
        const transformedUsers = users.map(user => ({
        _id: user._id.toString(),  
        username: user.username,
        isAdmin: user.isAdmin,
        roles: user.roles,
        isActive: user.isActive,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt
      }));
      
      res.json(transformedUsers);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  }

   async getUserById(req: AuthRequest, res: Response) {
    try {
       const userId = req.params.id;
      
      
       if (!req.user?.isAdmin && req.user?._id !== userId) {  
        return res.status(403).json({ message: "Access denied" });
      }
      
      const user = await userService.getUserById(userId);
        if (!user) {
         return res.status(404).json({ message: "User not found" });
      }
      
      
       const transformedUser = {
        _id: user._id.toString(),  
        username: user.username,
        isAdmin: user.isAdmin,
        roles: user.roles,
        isActive: user.isActive,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt
      };
      
      res.json(transformedUser);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  }

    async deleteUser(req: AuthRequest, res: Response) {
    try {
      const userId = req.params.id;
      const currentAdminId = req.user?._id;  

      if (!req.user?.isAdmin) {
        return res.status(403).json({ message: "Admin access required" });
      }
      if (userId === currentAdminId) {
        return res.status(400).json({ message: "Admins cannot delete themselves" });
      }

       const userToDelete = await userService.getUserById(userId);
        if (!userToDelete) {
        return res.status(404).json({ message: "User not found" });
      }
       if (userToDelete.isAdmin) {
        return res.status(403).json({ message: "Admins cannot delete other admins" });
      }

       await userService.deleteUser(userId);
      res.status(200).json({ message: "User deleted successfully" });

    }  catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  }
}