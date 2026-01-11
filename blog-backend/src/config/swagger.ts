import swaggerJSDoc from "swagger-jsdoc";
import swaggerUi from "swagger-ui-express";
import { Express } from 'express';

const options: swaggerJSDoc.Options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Blog API Documentation",
      version: "1.0.0",
      description: `A complete blogging platform API with authentication and role-based authorization.

##  Security Rules:

### User Roles:
- **Regular Users**: Automatically get 'user' role upon registration
- **Admin Users**: Have 'admin' role and can promote regular users to admins

### Post Permissions:
1. **READ Posts**: All authenticated users (both 'user' and 'admin' roles) can read posts
2. **CREATE Posts**: ONLY 'admin' users can create new posts
3. **UPDATE Posts**: ONLY 'admin' users can update posts, and they can ONLY update THEIR OWN posts (not other admins' posts)
4. **DELETE Posts**: ONLY 'admin' users can delete posts, and they can ONLY delete THEIR OWN posts (not other admins' posts)

### Key Security Principle:
- Admin status does NOT grant permission to modify or delete other admins' posts.
- Each admin can only manage their own content.
- Regular users can only read content, not create or modify it.`
    },
    servers: [
      {
        url: "http://localhost:3000/api",  
        description: "Development Server"
      }
    ],
    tags: [
      { 
        name: 'Authentication', 
        description: 'User registration and login endpoints. All new users automatically get "user" role.' 
      },
      { 
        name: 'Users', 
        description: 'User management endpoints. Admin users can promote other users to admins.' 
      },
      { 
        name: 'Posts', 
        description: 'Blog post management. Permissions: READ: All authenticated users. CREATE: Admins only. UPDATE: Admins can only update their own posts. DELETE: Admins can only delete their own posts.' 
      }
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT"
        }
      },
      schemas: {
        User: {
          type: 'object',
          properties: {
            _id: { 
              type: 'string', 
              example: '507f1f77bcf86cd799439011',
              description: 'MongoDB ObjectId as string' 
            },
            username: { 
              type: 'string', 
              example: 'john_doe',
              description: 'Unique username' 
            },
            isAdmin: { 
              type: 'boolean', 
              example: false,
              description: 'Whether user has admin privileges' 
            },
            roles: { 
              type: 'array', 
              description: 'User roles',
              items: { 
                type: 'object',
                properties: {
                  _id: { type: 'string' },
                  role: { type: 'string' }
                }
              }
            },
            isActive: { 
              type: 'boolean', 
              example: true,
              description: 'Whether user account is active' 
            },
            createdAt: { 
              type: 'string', 
              format: 'date-time',
              description: 'Account creation timestamp' 
            },
            updatedAt: { 
              type: 'string', 
              format: 'date-time',
              description: 'Last account update timestamp' 
            },
          }
        },
        Post: {
          type: 'object',
          properties: {
            _id: { 
              type: 'string', 
              example: '507f1f77bcf86cd799439012',
              description: 'MongoDB ObjectId as string' 
            },
            title: { 
              type: 'string', 
              example: 'My First Blog Post',
              description: 'Post title' 
            },
            content: { 
              type: 'string', 
              example: 'Content here...',
              description: 'Post content' 
            },
            author: { 
              type: 'object',
              description: 'Post author information.',
              properties: {
                _id: { 
                  type: 'string',
                  description: 'Author user ID' 
                },
                username: { 
                  type: 'string',
                  description: 'Author username' 
                },
                isAdmin: {
                  type: 'boolean',
                  description: 'Whether author is an admin'
                }
              }
            },
            image: { 
              type: 'string', 
              nullable: true,
              description: 'Optional image URL' 
            },
            video: { 
              type: 'string', 
              nullable: true,
              description: 'Optional video URL' 
            },
            createdAt: { 
              type: 'string', 
              format: 'date-time',
              description: 'Post creation timestamp' 
            },
            updatedAt: { 
              type: 'string', 
              format: 'date-time',
              description: 'Last post update timestamp' 
            },
          }
        }
      },
      responses: {
        UnauthorizedError: { 
          description: "Access token is missing or invalid" 
        },
        ForbiddenError: { 
          description: "User doesn't have required permissions" 
        },
        NotFoundError: { 
          description: "Requested resource was not found" 
        },
        ValidationError: { 
          description: "Invalid input data" 
        }
      }
    },
    security: [{ bearerAuth: [] }],
  },
  apis: ['./src/routes/**/*.ts']
};

export const swaggerSpec = swaggerJSDoc(options);

export const setupSwagger = (app: Express) => {
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
    customCss: '.swagger-ui .info { margin: 20px 0; } .swagger-ui .info .description p { margin: 10px 0; }',
    customSiteTitle: "Blog API Documentation",
    swaggerOptions: {
      docExpansion: 'list',
      filter: true,
      showExtensions: true,
      showCommonExtensions: true,
      spec: swaggerSpec
    }
  }));

  
  app.get('/api-docs.json', (req, res) => {
    res.setHeader('Content-Type', 'application/json');
    res.send(swaggerSpec);
  });

  console.log(' Swagger docs available at http://localhost:3000/api-docs');
  console.log(' Swagger JSON available at http://localhost:3000/api-docs.json');
};