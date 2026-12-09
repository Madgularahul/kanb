# TaskFlow — Collaborative Kanban Workspace (MERN)

TaskFlow is a modern, full-stack, agile Kanban project management web application built on the MERN architecture (**MongoDB**, **Express.js**, **React.js**, and **Node.js**).

---

## 🌟 Key Highlights

- **JWT Authentication & Bcrypt Security**: Stateful authentication with bcrypt password hashing (10 salt rounds), signed JSON Web Tokens (7d expiry), and route-level Bearer token verification middleware.
- **Relational Data Modeling**: Normalized document schemas for `User`, `Board`, and `Task` with compound indices for high performance.
- **High-Performance MongoDB Aggregation**: Single network round-trip board loading using a `$lookup` aggregation pipeline that joins and sorts cards by column and numeric order index.
- **Fluid Drag-and-Drop with Optimistic UI**: Powered by `@hello-pangea/dnd`. Cards instantly shift across columns ("To Do", "In Progress", "Done") with immediate visual feedback while asynchronously synchronizing state with MongoDB (including error rollback).
- **Modern UI & UX**: Built with Tailwind CSS and Lucide React icons, featuring priority badges (Low, Medium, High), search filtering, priority filtering, and card detail edit modals.
- **Zero-Friction Local Dev**: Automated fallback to `mongodb-memory-server` if `MONGO_URI` is not provided, allowing immediate out-of-the-box local testing without requiring external Atlas credentials upfront.

---

## 🗂️ Project Structure

```
taskwf/
├── server/
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js                 # MongoDB connection (Atlas / Memory Server)
│   │   ├── controllers/
│   │   │   ├── authController.js     # Register, Login, GetMe
│   │   │   ├── boardController.js    # Board CRUD + $lookup aggregation
│   │   │   └── taskController.js     # Task CRUD, reorder & column move logic
│   │   ├── middleware/
│   │   │   ├── authMiddleware.js     # JWT Bearer token validator
│   │   │   └── errorMiddleware.js    # Global error & 404 handler
│   │   ├── models/
│   │   │   ├── User.js               # User schema with bcrypt pre-save hashing
│   │   │   ├── Board.js              # Board schema with columns & owner ref
│   │   │   └── Task.js               # Task schema with order index & priority
│   │   ├── routes/
│   │   │   ├── authRoutes.js         # /api/auth endpoints
│   │   │   ├── boardRoutes.js        # /api/boards endpoints
│   │   │   └── taskRoutes.js         # /api/tasks endpoints
│   │   └── server.js                 # Express application & CORS configuration
│   ├── tests/
│   │   └── api.test.js               # 18 automated Vitest & Supertest API tests
│   ├── TaskFlow_API.postman_collection.json # Postman collection
│   ├── render.yaml                   # Render deployment configuration
│   └── package.json
├── client/
│   ├── src/
│   │   ├── api/
│   │   │   ├── axiosClient.js        # Axios instance with JWT interceptors
│   │   │   ├── authApi.js            # Auth endpoints
│   │   │   ├── boardApi.js           # Board endpoints
│   │   │   └── taskApi.js            # Task endpoints
│   │   ├── components/
│   │   │   ├── auth/                 # LoginForm, RegisterForm
│   │   │   ├── board/                # KanbanBoard, KanbanColumn, TaskCard, Modals
│   │   │   └── layout/               # Navbar with Board switcher & profile
│   │   ├── context/
│   │   │   ├── AuthContext.jsx       # Auth state & token persistence
│   │   │   └── BoardContext.jsx      # Active board & optimistic DnD handler
│   │   ├── App.jsx                   # Application layout & state management
│   │   └── main.jsx
│   ├── vercel.json                   # Vercel SPA rewrites
│   └── package.json
└── README.md
```

---

## 🚀 Quick Start Guide

### Prerequisites
- Node.js (v18+)
- npm (v9+)

### 1. Start the Backend Server

```bash
cd server
npm install
npm run dev
```
*Note: The server will automatically initialize an in-memory MongoDB instance if `MONGO_URI` is left blank.*

### 2. Start the Frontend Client

```bash
cd client
npm install
npm run dev
```

Open your browser at `http://localhost:5173`.

---

## ⚙️ Environment Variables

### Backend (`server/.env`)

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/taskflow?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_jwt_key
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

### Frontend (`client/.env`)

```env
VITE_API_URL=http://localhost:5000/api
```

---

## 📡 RESTful API Endpoints

### Authentication (`/api/auth`)
- `POST /api/auth/register`: Create a new user account.
- `POST /api/auth/login`: Authenticate credentials and return JWT token.
- `GET /api/auth/me`: Retrieve current authenticated profile (Protected).

### Boards (`/api/boards`)
- `GET /api/boards`: List all active boards owned by the user (Protected).
- `POST /api/boards`: Create a new board with default columns (Protected).
- `GET /api/boards/:id`: Fetch single board with all tasks sorted by column and order index via **MongoDB `$lookup` aggregation** (Protected).
- `PUT /api/boards/:id`: Update board title or column configuration (Protected).
- `DELETE /api/boards/:id`: Soft-delete workspace (`isArchived: true`) (Protected).

### Tasks (`/api/tasks`)
- `POST /api/tasks`: Create a new task in a column (Protected).
- `PUT /api/tasks/:id`: Update title, description, priority, or due date (Protected).
- `PATCH /api/tasks/:id/move`: Shift column and update order index (Protected).
- `DELETE /api/tasks/:id`: Delete task card (Protected).

---

## 🧪 Testing

### Automated Backend Tests
Run the 18-case test suite covering auth validation, duplicate prevention, 401 unauthorized checks, `$lookup` aggregation, and drag-and-drop ordering:

```bash
cd server
npm test
```

### Postman Verification
Import `server/TaskFlow_API.postman_collection.json` into Postman to run pre-configured requests with automated bearer token assignment.

---

## 🌐 Production Deployment

### Backend (Render / Railway)
1. Push repository to GitHub.
2. Link your repo to Render as a Web Service.
3. Use the included `render.yaml` or set:
   - **Root Directory**: `server`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
4. Configure production environment variables: `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL`.

### Frontend (Vercel)
1. Link your repo to Vercel.
2. Set **Root Directory** to `client`.
3. Set Environment Variable: `VITE_API_URL` pointing to your deployed backend.
4. The included `vercel.json` ensures client-side routing works seamlessly.
