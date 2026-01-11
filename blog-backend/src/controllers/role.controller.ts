import { Response } from "express";
import { AuthRequest } from "../middlewares/auth.middleware";
import { RoleService } from "../services/role.service";

export class RoleController {
  private roleService = new RoleService();

  async createRole(req: AuthRequest, res: Response) {
    try {
      const { role } = req.body;
      const newRole = await this.roleService.createRole(role);
      
      res.status(201).json({
        message: "Role created successfully",
        role: newRole
      });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  }

  async getRoles(req: AuthRequest, res: Response) {
    try {
      const roles = await this.roleService.getRoles();
      res.json(roles);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  }

  async getRoleById(req: AuthRequest, res: Response) {
    try {
      const role = await this.roleService.getRoleById(req.params.id);
      if (!role) return res.status(404).json({ message: "Role not found" });
      res.json(role);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  }

  async updateRole(req: AuthRequest, res: Response) {
    try {
      const { role: roleName } = req.body;
      const updatedRole = await this.roleService.updateRole(req.params.id, roleName);
      if (!updatedRole) return res.status(404).json({ message: "Role not found" });
      
      res.json({
        message: "Role updated successfully",
        role: updatedRole
      });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  }

  async deleteRole(req: AuthRequest, res: Response) {
    try {
      const deleted = await this.roleService.deleteRole(req.params.id);
      if (!deleted) return res.status(404).json({ message: "Role not found" });
      
      res.json({ message: "Role deleted successfully" });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  }
}