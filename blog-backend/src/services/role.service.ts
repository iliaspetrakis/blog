import { RoleRepository } from "../repositories/role.repository";
import { Role } from "../types/role.type";

export class RoleService {
  private roleRepository = new RoleRepository();

  async createRole(roleName: string): Promise<Role> {
    try {
      const result = await this.roleRepository.create({ role: roleName });
      return result;
    } catch (error: any) {
      throw error;
    }
  }

  async getRoles(): Promise<Role[]> {
    try {
      const roles = await this.roleRepository.findAll();
      return roles;
    } catch (error: any) {
      throw error;
    }
  }

  async getRoleById(id: string): Promise<Role | null> {
    try {
      const role = await this.roleRepository.findById(id);
      return role;
    } catch (error: any) {
      throw error;
    }
  }

  async updateRole(id: string, roleName: string): Promise<Role | null> {
    try {
      const role = await this.roleRepository.update(id, { role: roleName });
      return role;
    } catch (error: any) {
      throw error;
    }
  }

  async deleteRole(id: string): Promise<boolean> {
    try {
      const result = await this.roleRepository.delete(id);
      return result;
    } catch (error: any) {
      throw error;
    }
  }
}