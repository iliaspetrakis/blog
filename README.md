# MEAN Blog REST API

This project is a **MEAN stack (MongoDB, Express, Angular, Node.js)** blog application with JWT authentication, RESTful APIs, and an Angular frontend.

---

## Prerequisites

Ensure the following are installed on your system:

- **Node.js** (v18+ recommended) and **npm**
- **MongoDB** (local installation or MongoDB Atlas)
- **Create JWT secret** (e.g visit https://jwtsecrets.com/)

---

## 1. Clone Repository & Install Backend Dependencies

```bash
git clone https://github.com/iliaspetrakis/blog.git
cd blog-backend
npm install

# Run Backend
npm run dev     # Development mode
npm run build   # Creates dist folder
```

## 2. Environment Setup

Create a .env file in the root directory and add the following variables:

```bash
MONGODB_URI=mongodb+srv://<username>:<password>@<MONGO_HOST>/blog_db?retryWrites=true&w=majority
PORT=3000
JWT_SECRET=<JWT_SECRET>
```

### Variable Description

`<username>` – MongoDB username

`<password>` – MongoDB password

`<MONGO_HOST>` – MongoDB host (Atlas or local)

`<PORT>` – Backend server port, should be set to 3000.

<JWT_SECRET> – Secret key for JWT authentication

## 3. Initialize MongoDB with Mock Data

Seed the database with sample users and posts:
```bash
node scripts/db_init.js
```
## 4. Start Backend Server

```bash
npm run dev
```

The backend API will be available at:
```
http://localhost:3000
```
## 5. Start Frontend (Angular)

### Navigate to the frontend directory:
```bash
cd blog-frontend
npm install
npm install -g @angular/cli
```

### Run Frontend
```bash
ng serve
```

### Build Frontend
```bash
ng build   # Creates dist folder
```

## Access the Application

Once both backend and frontend are running, open:

```bash
http://localhost:4200/
```

## Using the App

After clicking the above link, in the register/login form click login and enter the admin credentials:

- Username: blogmaster
- Password: 1234567

![Blog Screenshot](docs/screenshots/welcome.png)

After you login you can manage posts and users.

![Blog Screenshot](docs/screenshots/posts.png) 

To manage posts click 'Manage posts' in the navbar.

From here you can:

- Create a post

  ![Blog Screenshot](docs/screenshots/admin_posts_1.png)

- or scroll down to edit/delete one

  ![Blog Screenshot](docs/screenshots/admin_posts_2.png)
.

Finally, you can promote a user to admin or delete him/her from the users tab.

![Blog Screenshot](docs/screenshots/admin_users.png)



## Tech Stack

Backend: Node.js, Express.js, MongoDB, Mongoose

Frontend: Angular, Bootstrap

Authentication: JWT

Database: MongoDB (Atlas or local)