
export interface Post {
  _id: string;  
  title: string;
  content: string;
  author: string; 
  image?: string;
  video?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface PopulatedPost {
  _id: string;  
  title: string;
  content: string;
  author: {
    _id: string;
    username: string;
    isAdmin: boolean;
  };
  image?: string;
  video?: string;
  createdAt: Date;
  updatedAt: Date;
}