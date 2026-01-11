import { Types } from "mongoose";
import RoleModel, { IRole } from "../models/role.model";
import { Role } from "../types/role.type";

export class RoleRepository {
  // Convert Mongoose document to domain type
  private toDomain(role: IRole): Role {
    return {
      _id: role._id.toString(),  // Changed from 'id' to '_id'
      role: role.role,
      active: role.active,
      createdAt: role.createdAt,
      updatedAt: role.updatedAt
    };
  }

  async create(data: { role: string; active?: boolean }): Promise<Role> {
    console.log(" RoleRepository: Creating role with data:", data);
    
    const role = new RoleModel({
      role: data.role,
      active: data.active !== undefined ? data.active : true
    });
    
    const savedRole = await role.save();
    console.log(" Role saved to database:", savedRole._id);
    return this.toDomain(savedRole);
  }

  async findAll(): Promise<Role[]> {
    console.log(" RoleRepository: Finding all roles");
    const roles = await RoleModel.find().sort({ role: 1 });
    
    console.log(` Found ${roles.length} roles`);
    return roles.map(this.toDomain);
  }

  async findById(id: string): Promise<Role | null> {
    console.log(" RoleRepository: Finding role by ID:", id);
    
    if (!Types.ObjectId.isValid(id)) {
      console.log(" Invalid ObjectId:", id);
      return null;
    }
    
    const role = await RoleModel.findById(id);
    
    if (role) {
      console.log(" Role found:", role._id);
      return this.toDomain(role);
    } else {
      console.log(" Role not found:", id);
      return null;
    }
  }

  async findByRoleName(roleName: string): Promise<Role | null> {
    console.log(" RoleRepository: Finding role by name:", roleName);
    
    const role = await RoleModel.findOne({ role: roleName });
    
    if (role) {
      console.log(" Role found by name:", role.role);
      return this.toDomain(role);
    } else {
      console.log(" Role not found by name:", roleName);
      return null;
    }
  }

  async update(id: string, data: { role?: string; active?: boolean }): Promise<Role | null> {
    console.log(" RoleRepository: Updating role:", id, "with data:", data);
    
    if (!Types.ObjectId.isValid(id)) {
      console.log(" Invalid ObjectId for update:", id);
      return null;
    }
    
    const updatedRole = await RoleModel.findByIdAndUpdate(
      id,
      data,
      { new: true }
    );
    
    if (updatedRole) {
      console.log(" Role updated:", updatedRole._id);
      return this.toDomain(updatedRole);
    } else {
      console.log(" Role not found for update:", id);
      return null;
    }
  }

  async delete(id: string): Promise<boolean> {
    console.log(" RoleRepository: Deleting role:", id);
    
    if (!Types.ObjectId.isValid(id)) {
      console.log(" Invalid ObjectId for delete:", id);
      return false;
    }
    
    const result = await RoleModel.findByIdAndDelete(id);
    const deleted = !!result;
    
    console.log(deleted ? " Role deleted:" : " Role not found for deletion:", id);
    return deleted;
  }
}