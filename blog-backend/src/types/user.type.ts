export interface User {
  _id?: string;             
  password: string;        
  isAdmin: boolean;
  roles: string[];         
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}
