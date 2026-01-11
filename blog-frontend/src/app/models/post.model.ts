export interface Post {
  _id: string;
  title: string;
  content: string;
  author: any; // Will be populated with username
  image?: string;
  video?: string;
  createdAt: Date;
  updatedAt: Date;
}