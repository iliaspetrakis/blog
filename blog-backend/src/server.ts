import express from "express";
import dotenv from "dotenv";
import cors from 'cors';

import userRoutes from "./routes/user.routes";
import postRoutes from "./routes/post.routes";
import roleRoutes from "./routes/role.routes";
import connectDB from "./config/database";
import { setupSwagger } from "./config/swagger";

if (process.env.NODE_ENV !== 'test') {
  dotenv.config();
}

const app = express();
app.use(express.json());
app.use(cors());

app.use('/uploads', express.static('uploads'));

if (process.env.NODE_ENV !== 'test') {
  setupSwagger(app);
}

app.use("/api/users", userRoutes);
app.use("/api/posts", postRoutes);
app.use("/api/roles", roleRoutes);

app.get("/debug", (req, res) => {
  res.json({ 
    message: "Debug endpoint",
    status: "OK",
    timestamp: new Date().toISOString()
  });
});

app.get("/", (req, res) => {
  res.json({ 
    message: "Blog API running",
    docs: "http://localhost:3000/api-docs",
    mode: process.env.NODE_ENV || 'development'
  });
});

export default app;

if (process.env.NODE_ENV !== "test") {
  const PORT = process.env.PORT || 3000;

  connectDB().then(() => {
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
      console.log(`Swagger docs: http://localhost:${PORT}/api-docs`);
    });
  });
}