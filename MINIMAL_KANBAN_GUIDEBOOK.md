# TaskFlow Minimal (MERN) — Comprehensive Line-by-Line Guide Book

This guide book provides a complete, granular, line-by-line and block-by-block explanation of every file in the **TaskFlow Minimal Kanban Workspace (MERN)**. It is designed to serve as an exhaustive reference for architecture review, viva presentations, code walkthroughs, and practical full-stack learning.

---

## 📑 Table of Contents

1. [High-Level Architecture & Data Flow](#1-high-level-architecture--data-flow)
2. [Backend Guide Book](#2-backend-guide-book)
   - [backend/package.json](#21-backendpackagejson)
   - [backend/.env & backend/.env.example](#22-backendenv--backendenvexample)
   - [backend/models/User.js](#23-backendmodelsuserjs)
   - [backend/models/Board.js](#24-backendmodelsboardjs)
   - [backend/models/Task.js](#25-backendmodelstaskjs)
   - [backend/middleware/auth.js](#26-backendmiddlewareauthjs)
   - [backend/routes/auth.js](#27-backendroutesauthjs)
   - [backend/routes/boards.js](#28-backendroutesboardsjs)
   - [backend/routes/tasks.js](#29-backendroutestasksjs)
   - [backend/server.js](#210-backendserverjs)
   - [backend/render.yaml](#211-backendrenderyaml)
   - [backend/TaskFlow_Minimal.postman_collection.json](#212-backendtaskflow_minimalpostman_collectionjson)
3. [Frontend Guide Book](#3-frontend-guide-book)
   - [frontend/package.json](#31-frontendpackagejson)
   - [frontend/vite.config.js](#32-frontendviteconfigjs)
   - [frontend/tailwind.config.js & postcss.config.js](#33-frontendtailwindconfigjs--postcssconfigjs)
   - [frontend/index.html](#34-frontendindexhtml)
   - [frontend/src/index.css](#35-frontendsrcindexcss)
   - [frontend/src/main.jsx](#36-frontendsrcmainjsx)
   - [frontend/src/App.jsx (Full Component Breakdown)](#37-frontendsrcappjsx)
   - [frontend/vercel.json](#38-frontendverceljson)
4. [End-to-End System Interactions](#4-end-to-end-system-interactions)

---

## 1. High-Level Architecture & Data Flow

TaskFlow Minimal is built with the **MERN** stack:
- **MongoDB**: Document-oriented database with flat, unnested schemas.
- **Express.js**: REST API server providing authentication, board management, and card manipulation.
- **React.js (Vite)**: Single-Page Application (SPA) utilizing HTML5 native drag-and-drop.
- **Node.js**: Asynchronous JavaScript runtime hosting the backend.

```
+-------------------------------------------------------------------------+
|                        BROWSER (React + Vite)                          |
|                                                                         |
|  +--------------------+   +---------------------+   +----------------+  |
|  |  To Do Column      |   | In Progress Column  |   |  Done Column   |  |
|  |  +---------------+ |   | +-----------------+ |   | +------------+ |  |
|  |  | DraggableCard | | drag|                 | |   | |            | |  |
|  |  +---------------+ |===> |                 | |   | +------------+ |  |
|  +--------------------+   +---------------------+   +----------------+  |
|                                                                         |
|  1. Optimistic Local State Update (Instant UI Shift)                    |
|  2. Async axios.patch('/api/tasks/:id', { status: 'In Progress' })       |
+------------------------------------+------------------------------------+
                                     |  HTTP (Bearer JWT)
                                     v
+-------------------------------------------------------------------------+
|                       NODE / EXPRESS BACKEND                            |
|                                                                         |
|   server.js                                                             |
|      |                                                                  |
|      +---> /api/auth   --> auth.js   --> bcryptjs (10 rounds) + JWT     |
|      +---> /api/boards --> boards.js --> Board.find({ userId: req.user })|
|      +---> /api/tasks  --> tasks.js  --> Task.find({ boardId })         |
|                                                                         |
|   auth.js middleware: extracts Bearer token -> verifies -> req.user     |
+------------------------------------+------------------------------------+
                                     |  Mongoose ODM
                                     v
+-------------------------------------------------------------------------+
|                             MONGODB                                     |
|                                                                         |
|   users:  { _id, name, email, password }                                |
|   boards: { _id, title, userId }                                        |
|   tasks:  { _id, title, description, priority, status, boardId }        |
+-------------------------------------------------------------------------+
```

---

## 2. Backend Guide Book

---

### 2.1 `backend/package.json`

This file declares the backend Node.js project metadata, execution scripts, and npm dependencies.

```json
{
  "name": "taskflow-minimal-backend",
  "version": "1.0.0",
  "type": "module",
  "main": "server.js",
  "scripts": {
    "start": "node server.js",
    "dev": "node --watch server.js"
  },
  "dependencies": {
    "bcryptjs": "^3.0.3",
    "cors": "^2.8.5",
    "dotenv": "^16.4.7",
    "express": "^4.21.2",
    "jsonwebtoken": "^9.0.2",
    "mongoose": "^8.9.5"
  },
  "devDependencies": {
    "mongodb-memory-server": "^10.1.3"
  }
}
```

#### Line-by-Line Explanation:
- **Line 1 (`{`)**: Opens the JSON configuration object.
- **Line 2 (`"name": "taskflow-minimal-backend"`)**: Sets package identifier.
- **Line 3 (`"version": "1.0.0"`)**: Specifies initial semantic version.
- **Line 4 (`"type": "module"`)**: Configures Node.js to use ECMAScript (ES) modules (`import` / `export`) instead of CommonJS (`require`).
- **Line 5 (`"main": "server.js"`)**: Defines the default entry point file.
- **Line 6 (`"scripts": {`)**: Container for CLI commands run via `npm run <command>`.
- **Line 7 (`"start": "node server.js"`)**: Production startup command.
- **Line 8 (`"dev": "node --watch server.js"`)**: Development command utilizing Node 18+ native file watcher to auto-reload on file edits.
- **Line 9 (`},`)**: Closes scripts object.
- **Line 10 (`"dependencies": {`)**: Production libraries needed by the runtime.
  - **Line 11 (`"bcryptjs": "^3.0.3"`)**: Pure JavaScript implementation of Bcrypt to hash and compare passwords.
  - **Line 12 (`"cors": "^2.8.5"`)**: Express middleware enabling Cross-Origin Resource Sharing for browser clients.
  - **Line 13 (`"dotenv": "^16.4.7"`)**: Loads configuration from `.env` into `process.env`.
  - **Line 14 (`"express": "^4.21.2"`)**: Minimalist web routing framework.
  - **Line 15 (`"jsonwebtoken": "^9.0.2"`)**: Generates and validates cryptographic signed JWT bearer tokens.
  - **Line 16 (`"mongoose": "^8.9.5"`)**: Object Data Modeling (ODM) library for MongoDB schema enforcement.
- **Line 17 (`},`)**: Closes production dependencies.
- **Line 18 (`"devDependencies": {`)**: Tools used only for local development/testing.
  - **Line 19 (`"mongodb-memory-server": "^10.1.3"`)**: Starts an ephemeral MongoDB binary in RAM when no external connection string is supplied.
- **Line 20 (`}`)**: Closes devDependencies.
- **Line 21 (`}`)**: Closes root configuration.

---

### 2.2 `backend/.env` & `backend/.env.example`

Defines environment variables kept outside version control:

```env
PORT=5000
MONGO_URI=
JWT_SECRET=super_secret_minimal_taskflow_jwt_key
CLIENT_URL=http://localhost:5173
```

#### Line-by-Line Explanation:
- **Line 1 (`PORT=5000`)**: The network port Express listens on.
- **Line 2 (`MONGO_URI=`)**: Connection string for MongoDB Atlas. If left blank, the app triggers the in-memory fallback.
- **Line 3 (`JWT_SECRET=...`)**: Symmetric key used to cryptographically sign and verify JWT authentication tokens.
- **Line 4 (`CLIENT_URL=http://localhost:5173`)**: Origin URL of the React frontend.

---

### 2.3 `backend/models/User.js`

Defines the User document schema and exports the Mongoose model.

```javascript
1: import mongoose from 'mongoose';
2: 
3: const userSchema = new mongoose.Schema(
4:   {
5:     name: { type: String, required: true },
6:     email: { type: String, required: true, unique: true },
7:     password: { type: String, required: true },
8:   },
9:   { timestamps: true }
10: );
11: 
12: export default mongoose.model('User', userSchema);
```

#### Line-by-Line Explanation:
- **Line 1**: Imports Mongoose ODM library.
- **Line 3**: Instantiates a new Mongoose `Schema` defining document structure.
- **Line 4**: Begins the schema field definitions object.
- **Line 5**: `name`: Stores user's display name, typed as a `String`, marked as mandatory (`required: true`).
- **Line 6**: `email`: User's login handle, typed as `String`, mandatory (`required: true`), with a unique B-tree index (`unique: true`) preventing duplicates.
- **Line 7**: `password`: Stores the Bcrypt-hashed password string.
- **Line 8**: Ends the field definitions.
- **Line 9**: `{ timestamps: true }` instructs Mongoose to automatically manage `createdAt` and `updatedAt` ISO date fields.
- **Line 10**: Closes schema constructor.
- **Line 12**: Compiles `userSchema` into a model named `'User'` (targeting the `users` collection in MongoDB) and exports it as default.

---

### 2.4 `backend/models/Board.js`

Defines the workspace/board document structure.

```javascript
1: import mongoose from 'mongoose';
2: 
3: const boardSchema = new mongoose.Schema(
4:   {
5:     title: { type: String, required: true },
6:     userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
7:   },
8:   { timestamps: true }
9: );
10: 
11: export default mongoose.model('Board', boardSchema);
```

#### Line-by-Line Explanation:
- **Line 1**: Imports Mongoose.
- **Line 3**: Creates `boardSchema`.
- **Line 5**: `title`: Name of the board (e.g., "Sprint 1"), required string.
- **Line 6**: `userId`: Normalized foreign key referencing the `_id` in the `User` collection (`ref: 'User'`). Typed as `ObjectId` and required.
- **Line 8**: Enables automated `createdAt` and `updatedAt` timestamps.
- **Line 11**: Compiles schema to `'Board'` model (targeting `boards` collection) and exports.

---

### 2.5 `backend/models/Task.js`

Implements the flat task schema with direct status and priority enums.

```javascript
1: import mongoose from 'mongoose';
2: 
3: const taskSchema = new mongoose.Schema(
4:   {
5:     title: { type: String, required: true },
6:     description: { type: String, default: '' },
7:     priority: {
8:       type: String,
9:       enum: ['Low', 'Medium', 'High'],
10:       default: 'Medium',
11:     },
12:     status: {
13:       type: String,
14:       enum: ['To Do', 'In Progress', 'Done'],
15:       default: 'To Do',
16:     },
17:     boardId: {
18:       type: mongoose.Schema.Types.ObjectId,
19:       ref: 'Board',
20:       required: true,
21:     },
22:   },
23:   { timestamps: true }
24: );
25: 
26: export default mongoose.model('Task', taskSchema);
```

#### Line-by-Line Explanation:
- **Line 1**: Imports Mongoose.
- **Line 3**: Initializes `taskSchema`.
- **Line 5**: `title`: Mandatory string describing the task.
- **Line 6**: `description`: Optional text, defaults to empty string `''`.
- **Line 7-11**: `priority`: Restricts values to `'Low'`, `'Medium'`, or `'High'` using Mongoose `enum` validator. Defaults to `'Medium'`.
- **Line 12-16**: `status`: Represents the Kanban column. Constrained to `'To Do'`, `'In Progress'`, or `'Done'`. Defaults to `'To Do'`.
- **Line 17-21**: `boardId`: Mandatory `ObjectId` referencing the owning `Board`.
- **Line 23**: Automated timestamps (`createdAt`, `updatedAt`).
- **Line 26**: Compiles and exports model `'Task'`.

---

### 2.6 `backend/middleware/auth.js`

Compact, 10-line security middleware that guards protected routes.

```javascript
1: import jwt from 'jsonwebtoken';
2: 
3: export const protect = (req, res, next) => {
4:   const authHeader = req.headers.authorization;
5:   if (!authHeader || !authHeader.startsWith('Bearer ')) {
6:     return res.status(401).json({ message: 'Unauthorized: No token provided' });
7:   }
8:   try {
9:     const token = authHeader.split(' ')[1];
10:     const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
11:     req.user = decoded.id;
12:     next();
13:   } catch (err) {
14:     return res.status(401).json({ message: 'Unauthorized: Invalid token' });
15:   }
16: };
```

#### Line-by-Line Explanation:
- **Line 1**: Imports `jsonwebtoken` to verify digital signatures.
- **Line 3**: Declares and exports the `protect` Express middleware function taking `(req, res, next)`.
- **Line 4**: Extracts the `authorization` header from incoming HTTP request.
- **Line 5**: Checks if the header is missing OR does not start with `"Bearer "`.
- **Line 6**: If check fails, immediately terminates request with `401 Unauthorized` and an error JSON.
- **Line 8**: Opens a `try` block to safely catch verification errors (such as expired or tampered tokens).
- **Line 9**: Splits `"Bearer <token_string>"` by space and extracts the token at index 1.
- **Line 10**: Calls `jwt.verify()` with the token and secret. If valid, returns the decoded payload object (`{ id, iat, exp }`).
- **Line 11**: Injects `decoded.id` into `req.user`, making the authenticated user's ID accessible to all subsequent route handlers.
- **Line 12**: Calls `next()` to yield control to the next handler in the Express pipeline.
- **Line 13**: Catches any verification exception.
- **Line 14**: Returns `401 Unauthorized` with `'Unauthorized: Invalid token'`.
- **Line 16**: Closes middleware function.

---

### 2.7 `backend/routes/auth.js`

Handles user registration, login, password comparison, and current user retrieval.

```javascript
1: import express from 'express';
2: import bcrypt from 'bcryptjs';
3: import jwt from 'jsonwebtoken';
4: import User from '../models/User.js';
5: import { protect } from '../middleware/auth.js';
6: 
7: const router = express.Router();
8: 
9: // POST /api/auth/register
10: router.post('/register', async (req, res) => {
11:   try {
12:     const { name, email, password } = req.body;
13:     if (!name || !email || !password) {
14:       return res.status(400).json({ message: 'All fields are required' });
15:     }
16:     const existing = await User.findOne({ email });
17:     if (existing) {
18:       return res.status(400).json({ message: 'User already exists' });
19:     }
20:     const hashedPassword = await bcrypt.hash(password, 10);
21:     const user = await User.create({ name, email, password: hashedPassword });
22:     const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET || 'secret', { expiresIn: '7d' });
23:     res.status(201).json({ token, user: { id: user._id, name: user.name, email: user.email } });
24:   } catch (err) {
25:     res.status(500).json({ message: err.message });
26:   }
27: });
28: 
29: // POST /api/auth/login
30: router.post('/login', async (req, res) => {
31:   try {
32:     const { email, password } = req.body;
33:     const user = await User.findOne({ email });
34:     if (!user || !(await bcrypt.compare(password, user.password))) {
35:       return res.status(400).json({ message: 'Invalid credentials' });
36:     }
37:     const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET || 'secret', { expiresIn: '7d' });
38:     res.json({ token, user: { id: user._id, name: user.name, email: user.email } });
39:   } catch (err) {
40:     res.status(500).json({ message: err.message });
41:   }
42: });
43: 
44: // GET /api/auth/me
45: router.get('/me', protect, async (req, res) => {
46:   try {
47:     const user = await User.findById(req.user).select('-password');
48:     if (!user) return res.status(404).json({ message: 'User not found' });
49:     res.json(user);
50:   } catch (err) {
51:     res.status(500).json({ message: err.message });
52:   }
53: });
54: 
55: export default router;
```

#### Line-by-Line Explanation:
- **Lines 1-5**: Imports Express, Bcrypt, JWT, the `User` model, and `protect` middleware.
- **Line 7**: Creates an isolated Express `Router` instance.
- **Line 10**: Registers `POST /register` route handler.
- **Line 12**: Destructures `name`, `email`, and `password` from `req.body`.
- **Lines 13-15**: Validates presence of all three fields; if any is missing, returns `400 Bad Request`.
- **Line 16**: Queries database for existing user with that email.
- **Lines 17-19**: Returns `400 Bad Request` if email is already taken.
- **Line 20**: Hashes password using Bcrypt with 10 salt rounds (`bcrypt.hash(password, 10)`).
- **Line 21**: Persists the new user in MongoDB.
- **Line 22**: Signs a new JWT containing `{ id: user._id }` with a 7-day expiration.
- **Line 23**: Responds with `201 Created` returning the signed `token` and sanitised user details (excluding password hash).
- **Lines 24-26**: Global catch returning `500 Internal Server Error`.
- **Line 30**: Registers `POST /login` route handler.
- **Line 32**: Destructures `email` and `password`.
- **Line 33**: Finds user record by email.
- **Line 34**: Compares plain password with hashed password using `bcrypt.compare()`.
- **Lines 35-36**: If user does not exist or password mismatch, returns `400 Bad Request` ("Invalid credentials").
- **Line 37**: Signs a JWT with user's ID.
- **Line 38**: Returns HTTP 200 with `token` and user profile.
- **Line 45**: `GET /me` route wrapped in `protect` middleware to verify currently active token.
- **Line 47**: Finds user by `req.user` (injected by middleware), excluding password field (`select('-password')`).
- **Line 48-49**: Returns 404 if not found, otherwise returns user document.
- **Line 55**: Exports `router`.

---

### 2.8 `backend/routes/boards.js`

Manages Board creation and retrieval.

```javascript
1: import express from 'express';
2: import Board from '../models/Board.js';
3: import Task from '../models/Task.js';
4: import { protect } from '../middleware/auth.js';
5: 
6: const router = express.Router();
7: router.use(protect);
8: 
9: // GET /api/boards (fetch all boards where userId === req.user)
10: router.get('/', async (req, res) => {
11:   try {
12:     const boards = await Board.find({ userId: req.user }).sort({ createdAt: -1 });
13:     res.json(boards);
14:   } catch (err) {
15:     res.status(500).json({ message: err.message });
16:   }
17: });
18: 
19: // POST /api/boards (create a new board)
20: router.post('/', async (req, res) => {
21:   try {
22:     const { title } = req.body;
23:     if (!title) return res.status(400).json({ message: 'Title is required' });
24:     const board = await Board.create({ title, userId: req.user });
25:     res.status(201).json(board);
26:   } catch (err) {
27:     res.status(500).json({ message: err.message });
28:   }
29: });
30: 
31: // DELETE /api/boards/:id
32: router.delete('/:id', async (req, res) => {
33:   try {
34:     await Board.findOneAndDelete({ _id: req.params.id, userId: req.user });
35:     await Task.deleteMany({ boardId: req.params.id });
36:     res.json({ message: 'Board deleted' });
37:   } catch (err) {
38:     res.status(500).json({ message: err.message });
39:   }
40: });
41: 
42: export default router;
```

#### Line-by-Line Explanation:
- **Lines 1-4**: Imports Express, `Board` model, `Task` model, and `protect` middleware.
- **Line 6**: Instantiates router.
- **Line 7**: `router.use(protect)` applies authentication check to **all** routes in this file.
- **Line 10**: `GET /` endpoint to fetch all boards owned by the authenticated user.
- **Line 12**: Executes direct query `Board.find({ userId: req.user })` sorted by newest first (`createdAt: -1`).
- **Line 13**: Returns array of boards as JSON.
- **Line 20**: `POST /` endpoint to create a new board.
- **Line 22**: Destructures `title` from request body.
- **Line 23**: Validates `title` presence.
- **Line 24**: Creates board document linking `userId: req.user`.
- **Line 25**: Returns created board with HTTP 201.
- **Line 32**: `DELETE /:id` endpoint to delete a board.
- **Line 34**: Deletes board only if `_id` matches parameter AND `userId` matches authenticated user.
- **Line 35**: Cascading deletion: removes all tasks linked to this `boardId`.
- **Line 36**: Returns deletion confirmation.
- **Line 42**: Exports router.

---

### 2.9 `backend/routes/tasks.js`

Direct CRUD endpoints for task cards without complex aggregation.

```javascript
1: import express from 'express';
2: import Task from '../models/Task.js';
3: import { protect } from '../middleware/auth.js';
4: 
5: const router = express.Router();
6: router.use(protect);
7: 
8: // GET /api/tasks/:boardId (run Task.find({ boardId }) — direct and simple)
9: router.get('/:boardId', async (req, res) => {
10:   try {
11:     const tasks = await Task.find({ boardId: req.params.boardId }).sort({ createdAt: 1 });
12:     res.json(tasks);
13:   } catch (err) {
14:     res.status(500).json({ message: err.message });
15:   }
16: });
17: 
18: // POST /api/tasks (create a new task card)
19: router.post('/', async (req, res) => {
20:   try {
21:     const { title, description, priority, status, boardId } = req.body;
22:     if (!title || !boardId) {
23:       return res.status(400).json({ message: 'Title and boardId are required' });
24:     }
25:     const task = await Task.create({
26:       title,
27:       description: description || '',
28:       priority: priority || 'Medium',
29:       status: status || 'To Do',
30:       boardId,
31:     });
32:     res.status(201).json(task);
33:   } catch (err) {
34:     res.status(500).json({ message: err.message });
35:   }
36: });
37: 
38: // PATCH /api/tasks/:id (update status when moved to a new column or update fields)
39: router.patch('/:id', async (req, res) => {
40:   try {
41:     const updated = await Task.findByIdAndUpdate(req.params.id, req.body, { new: true });
42:     if (!updated) return res.status(404).json({ message: 'Task not found' });
43:     res.json(updated);
44:   } catch (err) {
45:     res.status(500).json({ message: err.message });
46:   }
47: });
48: 
49: // DELETE /api/tasks/:id (delete a card)
50: router.delete('/:id', async (req, res) => {
51:   try {
52:     const deleted = await Task.findByIdAndDelete(req.params.id);
53:     if (!deleted) return res.status(404).json({ message: 'Task not found' });
54:     res.json({ message: 'Task deleted successfully' });
55:   } catch (err) {
56:     res.status(500).json({ message: err.message });
57:   }
58: });
59: 
60: export default router;
```

#### Line-by-Line Explanation:
- **Lines 1-6**: Sets up router and applies `protect` middleware to all routes.
- **Line 9**: `GET /:boardId`: Fetches tasks for a specific board.
- **Line 11**: Executes `Task.find({ boardId: req.params.boardId })` sorted chronologically. This completely eliminates the need for complex `$lookup` aggregation pipelines.
- **Line 12**: Returns tasks array.
- **Line 19**: `POST /`: Creates a card.
- **Line 21**: Destructures card payload (`title`, `description`, `priority`, `status`, `boardId`).
- **Lines 22-24**: Checks mandatory presence of `title` and `boardId`.
- **Lines 25-31**: Creates document in MongoDB with default fallbacks (`priority: 'Medium'`, `status: 'To Do'`).
- **Line 32**: Returns `201 Created` with saved task document.
- **Line 39**: `PATCH /:id`: Key endpoint called during **drag-and-drop column status shifts**.
- **Line 41**: Uses `Task.findByIdAndUpdate(req.params.id, req.body, { new: true })` to apply partial updates and return the newly modified document (`{ new: true }`).
- **Lines 42-43**: Handles 404 if card doesn't exist, else returns updated task.
- **Line 50**: `DELETE /:id`: Removes a task card.
- **Line 52**: Calls `Task.findByIdAndDelete(req.params.id)`.
- **Lines 53-54**: Returns 404 if not found, or confirmation JSON.
- **Line 60**: Exports router.

---

### 2.10 `backend/server.js`

Primary server entry point configuring middleware, DB connectivity, and port binding.

```javascript
1: import express from 'express';
2: import mongoose from 'mongoose';
3: import dotenv from 'dotenv';
4: import cors from 'cors';
5: 
6: import authRoutes from './routes/auth.js';
7: import boardRoutes from './routes/boards.js';
8: import taskRoutes from './routes/tasks.js';
9: 
10: dotenv.config();
11: 
12: const app = express();
13: 
14: app.use(cors());
15: app.use(express.json());
16: 
17: // Routes
18: app.use('/api/auth', authRoutes);
19: app.use('/api/boards', boardRoutes);
20: app.use('/api/tasks', taskRoutes);
21: 
22: app.get('/', (req, res) => {
23:   res.json({ message: 'TaskFlow Minimal API is running' });
24: });
25: 
26: const PORT = process.env.PORT || 5000;
27: 
28: const startServer = async () => {
29:   try {
30:     let mongoUri = process.env.MONGO_URI;
31: 
32:     if (!mongoUri || mongoUri.trim() === '') {
33:       console.log('No MONGO_URI provided. Initializing in-memory MongoDB for local dev...');
34:       const { MongoMemoryServer } = await import('mongodb-memory-server');
35:       const memoryServer = await MongoMemoryServer.create();
36:       mongoUri = memoryServer.getUri();
37:       console.log(`In-memory MongoDB started: ${mongoUri}`);
38:     }
39: 
40:     await mongoose.connect(mongoUri);
41:     console.log('MongoDB connected successfully');
42: 
43:     app.listen(PORT, () => {
44:       console.log(`Server running on http://localhost:${PORT}`);
45:     });
46:   } catch (err) {
47:     console.error('Database connection error:', err.message);
48:     process.exit(1);
49:   }
50: };
51: 
52: startServer();
53: 
54: export default app;
```

#### Line-by-Line Explanation:
- **Lines 1-4**: Imports core libraries: Express, Mongoose, Dotenv, and CORS.
- **Lines 6-8**: Imports route modules for auth, boards, and tasks.
- **Line 10**: Executes `dotenv.config()`, reading variables from `.env` into `process.env`.
- **Line 12**: Creates Express application instance.
- **Line 14**: `app.use(cors())`: Permits cross-origin requests from frontend.
- **Line 15**: `app.use(express.json())`: Parses incoming HTTP request bodies with JSON payloads into `req.body`.
- **Lines 18-20**: Mounts routers onto their path prefixes:
  - `/api/auth` $\to$ `authRoutes`
  - `/api/boards` $\to$ `boardRoutes`
  - `/api/tasks` $\to$ `taskRoutes`
- **Lines 22-24**: Root health endpoint returning status confirmation.
- **Line 26**: Resolves port number from `process.env.PORT` or defaults to 5000.
- **Line 28**: Defines asynchronous server bootstrapping function `startServer`.
- **Line 30**: Retrieves `MONGO_URI` from environment.
- **Lines 32-38**: Zero-friction local dev check: if `MONGO_URI` is empty, dynamically imports `mongodb-memory-server`, starts an in-memory MongoDB instance, and extracts its URI.
- **Line 40**: `await mongoose.connect(mongoUri)` establishes the database connection.
- **Line 41**: Logs connection success.
- **Lines 43-45**: Starts HTTP listener on `PORT` and logs confirmation URL.
- **Lines 46-49**: Catches startup or connection failures and terminates process with exit code 1.
- **Line 52**: Invokes `startServer()`.
- **Line 54**: Exports `app` instance.

---

### 2.11 `backend/render.yaml`

Infrastructure-as-code blueprint for one-click deployment on Render.

```yaml
services:
  - type: web
    name: taskflow-minimal-backend
    env: node
    plan: free
    buildCommand: npm install
    startCommand: npm start
    envVars:
      - key: NODE_ENV
        value: production
      - key: PORT
        value: 5000
      - key: MONGO_URI
        sync: false
      - key: JWT_SECRET
        generateValue: true
      - key: CLIENT_URL
        sync: false
```

#### Line-by-Line Explanation:
- **`services:`**: List of services to provision.
- **`type: web`**: Defines an internet-facing web application with an assigned URL.
- **`name: taskflow-minimal-backend`**: Service name on Render dashboard.
- **`env: node`**: Runtime environment.
- **`plan: free`**: Uses Render's free tier.
- **`buildCommand: npm install`**: Installs dependencies during build stage.
- **`startCommand: npm start`**: Command executed to boot server (`node server.js`).
- **`envVars:`**: Injects environment variables:
  - `NODE_ENV: production`
  - `PORT: 5000`
  - `MONGO_URI`: User enters Atlas connection string in dashboard (`sync: false`).
  - `JWT_SECRET`: Automatically generates a secure random 256-bit string (`generateValue: true`).
  - `CLIENT_URL`: URL of the deployed Vercel frontend.

---

### 2.12 `backend/TaskFlow_Minimal.postman_collection.json`

Pre-configured Postman test collection with automated test scripts:
- **`Auth - Register`**: Automatically captures `res.token` and stores it into collection variable `{{token}}`.
- **`Auth - Login`**: Authenticates and updates `{{token}}`.
- **`Boards - Create Board`**: Automatically saves created board ID to `{{boardId}}`.
- **`Boards - Get All User Boards`**: Authenticated query.
- **`Tasks - Create Task`**: Creates task and saves ID to `{{taskId}}`.
- **`Tasks - Get Tasks By Board ID`**: Validates task retrieval without `$lookup`.
- **`Tasks - Update Status (Drag-and-Drop)`**: Sends `PATCH /api/tasks/{{taskId}}` with `{ "status": "In Progress" }`.
- **`Tasks - Delete Task`**: Deletes card.

---

## 3. Frontend Guide Book

---

### 3.1 `frontend/package.json`

Declares React 18, Vite 6, Tailwind CSS, and Axios dependencies without heavy drag-and-drop libraries.

```json
{
  "name": "taskflow-minimal-frontend",
  "private": true,
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "axios": "^1.7.9",
    "react": "^18.3.1",
    "react-dom": "^18.3.1"
  },
  "devDependencies": {
    "@types/react": "^18.3.18",
    "@types/react-dom": "^18.3.5",
    "@vitejs/plugin-react": "^4.3.4",
    "autoprefixer": "^10.4.20",
    "postcss": "^8.5.1",
    "tailwindcss": "^3.4.17",
    "vite": "^6.1.0"
  }
}
```

#### Line-by-Line Explanation:
- **`"type": "module"`**: Uses ES module imports in client source code.
- **`"scripts"`**:
  - `dev`: Boots fast Vite development server with Hot Module Replacement (HMR).
  - `build`: Bundles and minifies code to `dist/` folder for production.
  - `preview`: Serves production `dist/` locally to test deployment artifacts.
- **`"dependencies"`**:
  - `axios`: Promise-based HTTP client for API requests.
  - `react` & `react-dom`: Core React component model and DOM rendering engine.
- **`"devDependencies"`**:
  - `vite` & `@vitejs/plugin-react`: High-performance build tool with Rollup compiler.
  - `tailwindcss`, `postcss`, `autoprefixer`: CSS processing toolchain.

---

### 3.2 `frontend/vite.config.js`

Configuration for Vite bundler:

```javascript
1: import { defineConfig } from 'vite';
2: import react from '@vitejs/plugin-react';
3: 
4: export default defineConfig({
5:   plugins: [react()],
6:   server: {
7:     port: 5173,
8:   },
9: });
```

#### Line-by-Line Explanation:
- **Lines 1-2**: Imports `defineConfig` helper and React Vite plugin.
- **Line 4**: Exports Vite configuration.
- **Line 5**: Activates Fast Refresh React plugin.
- **Lines 6-8**: Configures dev server to listen on port `5173`.

---

### 3.3 `frontend/tailwind.config.js` & `postcss.config.js`

Configures Tailwind CSS scanner:

```javascript
// tailwind.config.js
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: { extend: {} },
  plugins: [],
}

// postcss.config.js
export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
}
```

- **`content`**: Instructs Tailwind compiler to scan `index.html` and all files in `src/` to tree-shake and include only used utility classes in the final CSS bundle.
- **`autoprefixer`**: Adds vendor prefixes (`-webkit-`, `-moz-`) automatically for cross-browser compatibility.

---

### 3.4 `frontend/index.html`

HTML entry shell for the React application:

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>TaskFlow — Minimal Kanban</title>
  </head>
  <body class="bg-slate-50 text-slate-900 font-sans">
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
```

- **`<div id="root"></div>`**: Mount target where React renders the UI tree.
- **`<script type="module" src="/src/main.jsx"></script>`**: Loads the client JavaScript entry point using browser native ES modules.

---

### 3.5 `frontend/src/index.css`

Injects Tailwind's layer directives:

```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

- `@tailwind base`: Resets browser default styles (modern CSS normalize).
- `@tailwind components`: Injects component classes.
- `@tailwind utilities`: Injects utility classes (e.g., `flex`, `p-4`, `bg-white`, `rounded-xl`).

---

### 3.6 `frontend/src/main.jsx`

Mounts the React application into the DOM:

```javascript
1: import React from 'react';
2: import ReactDOM from 'react-dom/client';
3: import App from './App.jsx';
4: import './index.css';
5: 
6: ReactDOM.createRoot(document.getElementById('root')).render(
7:   <React.StrictMode>
8:     <App />
9:   </React.StrictMode>
10: );
```

#### Line-by-Line Explanation:
- **Lines 1-2**: Imports React and ReactDOM client.
- **Line 3**: Imports root component `App`.
- **Line 4**: Imports global styles.
- **Line 6**: Finds `#root` container and creates a React 18 Concurrent root (`createRoot`).
- **Lines 7-9**: Renders `App` wrapped in `React.StrictMode` to highlight potential side-effect issues during development.

---

### 3.7 `frontend/src/App.jsx` (Full Component Breakdown)

`App.jsx` is the core single-file dashboard containing state management, authentication UI, and native HTML5 Drag-and-Drop. Let's break it down block by block:

#### Block 1: Imports & API Base URL (Lines 1-5)
```javascript
1: import React, { useState, useEffect } from 'react';
2: import axios from 'axios';
3: 
4: const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
5: 
6: export default function App() {
```
- **Line 1**: Imports React along with `useState` (for local reactive state) and `useEffect` (for lifecycle side-effects).
- **Line 2**: Imports Axios for HTTP communications.
- **Line 4**: Resolves the backend base URL dynamically from Vite's `import.meta.env.VITE_API_URL`, falling back to `http://localhost:5000/api` for local development.

---

#### Block 2: Component State Variables (Lines 7-36)
```javascript
7:   const [token, setToken] = useState(() => localStorage.getItem('token') || '');
8:   const [user, setUser] = useState(() => {
9:     const saved = localStorage.getItem('user');
10:     return saved ? JSON.parse(saved) : null;
11:   });
12: 
13:   // Auth form state
14:   const [isRegister, setIsRegister] = useState(false);
15:   const [authForm, setAuthForm] = useState({ name: '', email: '', password: '' });
16:   const [authError, setAuthError] = useState('');
17: 
18:   // Boards & Tasks state
19:   const [boards, setBoards] = useState([]);
20:   const [activeBoard, setActiveBoard] = useState(null);
21:   const [tasks, setTasks] = useState([]);
22:   const [newBoardTitle, setNewBoardTitle] = useState('');
23:   const [showNewBoardModal, setShowNewBoardModal] = useState(false);
24: 
25:   // New task form state
26:   const [showNewTaskModal, setShowNewTaskModal] = useState(false);
27:   const [newTask, setNewTask] = useState({
28:     title: '',
29:     description: '',
30:     priority: 'Medium',
31:     status: 'To Do',
32:   });
33: 
34:   const authHeader = {
35:     headers: { Authorization: `Bearer ${token}` },
36:   };
```
- **Lines 7-11**: Lazily initializes `token` and `user` from `localStorage` so user stays logged in after page refreshes.
- **Lines 14-16**: Tracks whether user is on Login or Register mode (`isRegister`), stores form values (`authForm`), and captures error messages (`authError`).
- **Lines 19-23**: Holds the list of user boards (`boards`), currently active board (`activeBoard`), tasks list (`tasks`), and board modal visibility state.
- **Lines 26-32**: Controls new task modal visibility and tracks card draft inputs.
- **Lines 34-36**: Constructs the HTTP headers object injecting `Bearer ${token}` for authenticated Axios calls.

---

#### Block 3: Authentication Actions (Lines 39-65)
```javascript
39:   const handleAuthSubmit = async (e) => {
40:     e.preventDefault();
41:     setAuthError('');
42:     try {
43:       const endpoint = isRegister ? '/auth/register' : '/auth/login';
44:       const res = await axios.post(`${API_URL}${endpoint}`, authForm);
45:       const { token: receivedToken, user: receivedUser } = res.data;
46: 
47:       localStorage.setItem('token', receivedToken);
48:       localStorage.setItem('user', JSON.stringify(receivedUser));
49:       setToken(receivedToken);
50:       setUser(receivedUser);
51:       setAuthForm({ name: '', email: '', password: '' });
52:     } catch (err) {
53:       setAuthError(err.response?.data?.message || 'Authentication failed');
54:     }
55:   };
56: 
57:   const handleLogout = () => {
58:     localStorage.removeItem('token');
59:     localStorage.removeItem('user');
60:     setToken('');
61:     setUser(null);
62:     setBoards([]);
63:     setActiveBoard(null);
64:     setTasks([]);
65:   };
```
- **Line 40**: `e.preventDefault()` stops default browser form submission and page reloading.
- **Line 43**: Chooses endpoint based on current toggle (`/auth/register` or `/auth/login`).
- **Line 44**: Sends POST request with form payload.
- **Lines 47-50**: Saves token and user to `localStorage` and React state upon success.
- **Line 53**: Captures server error messages (e.g., "Invalid credentials" or "User already exists") and displays them.
- **Lines 57-65**: `handleLogout` cleans up session tokens, clears React state, and returns the view to the login screen.

---

#### Block 4: Data Fetching & Side Effects (Lines 68-109)
```javascript
68:   const fetchBoards = async () => {
69:     try {
70:       const res = await axios.get(`${API_URL}/boards`, authHeader);
71:       setBoards(res.data);
72:       if (res.data.length > 0 && !activeBoard) {
73:         setActiveBoard(res.data[0]);
74:       } else if (res.data.length === 0) {
75:         const newB = await axios.post(
76:           `${API_URL}/boards`,
77:           { title: 'My First Board' },
78:           authHeader
79:         );
80:         setBoards([newB.data]);
81:         setActiveBoard(newB.data);
82:       }
83:     } catch (err) {
84:       console.error(err);
85:     }
86:   };
87: 
88:   const fetchTasks = async (boardId) => {
89:     try {
90:       const res = await axios.get(`${API_URL}/tasks/${boardId}`, authHeader);
91:       setTasks(res.data);
92:     } catch (err) {
93:       console.error(err);
94:     }
95:   };
96: 
97:   useEffect(() => {
98:     if (token) {
99:       fetchBoards();
100:     }
101:   }, [token]);
102: 
103:   useEffect(() => {
104:     if (activeBoard) {
105:       fetchTasks(activeBoard._id);
106:     }
107:   }, [activeBoard]);
```
- **Lines 70-74**: Fetches all boards for authenticated user. If user has existing boards, selects the first one.
- **Lines 74-82**: Auto-creates "My First Board" if user has no workspaces, guaranteeing an immediate Kanban canvas.
- **Lines 88-95**: Fetches all tasks associated with `boardId` using direct query `GET /api/tasks/:boardId`.
- **Lines 97-101**: Triggered when `token` becomes available (on mount or login) to load boards.
- **Lines 103-107**: Triggered whenever `activeBoard` changes to load that board's cards.

---

#### Block 5: Board and Task Creation / Deletion (Lines 112-157)
```javascript
112:   const handleCreateBoard = async (e) => {
113:     e.preventDefault();
114:     if (!newBoardTitle.trim()) return;
115:     try {
116:       const res = await axios.post(
117:         `${API_URL}/boards`,
118:         { title: newBoardTitle },
119:         authHeader
120:       );
121:       setBoards([res.data, ...boards]);
122:       setActiveBoard(res.data);
123:       setNewBoardTitle('');
124:       setShowNewBoardModal(false);
125:     } catch (err) {
126:       alert(err.response?.data?.message || 'Error creating board');
127:     }
128:   };
129: 
130:   const handleCreateTask = async (e) => {
131:     e.preventDefault();
132:     if (!newTask.title.trim() || !activeBoard) return;
133:     try {
134:       const res = await axios.post(
135:         `${API_URL}/tasks`,
136:         { ...newTask, boardId: activeBoard._id },
137:         authHeader
138:       );
139:       setTasks([...tasks, res.data]);
140:       setNewTask({ title: '', description: '', priority: 'Medium', status: 'To Do' });
141:       setShowNewTaskModal(false);
142:     } catch (err) {
143:       alert(err.response?.data?.message || 'Error creating task');
144:     }
145:   };
146: 
147:   const handleDeleteTask = async (taskId) => {
148:     if (!window.confirm('Delete this task?')) return;
149:     try {
150:       await axios.delete(`${API_URL}/tasks/${taskId}`, authHeader);
151:       setTasks(tasks.filter((t) => t._id !== taskId));
152:     } catch (err) {
153:       alert('Error deleting task');
154:     }
155:   };
```
- **Lines 112-128**: Submits new board title to `POST /api/boards`, updates boards list, sets the new board as active, and closes modal.
- **Lines 130-145**: Submits new task payload with `boardId` to `POST /api/tasks`, appends created task to React state, resets inputs, and closes modal.
- **Lines 147-155**: Prompts user confirmation, calls `DELETE /api/tasks/:id`, and filters out the deleted card from local state.

---

#### Block 6: Native HTML5 Drag-and-Drop & Optimistic UI (Lines 160-194)
```javascript
160:   const handleDragStart = (e, taskId) => {
161:     e.dataTransfer.setData('taskId', taskId);
162:   };
163: 
164:   const handleDragOver = (e) => {
165:     e.preventDefault(); // Required to allow drop
166:   };
167: 
168:   const handleDrop = async (e, targetStatus) => {
169:     e.preventDefault();
170:     const taskId = e.dataTransfer.getData('taskId');
171:     if (!taskId) return;
172: 
173:     // Optimistic UI update
174:     const previousTasks = [...tasks];
175:     setTasks((prev) =>
176:       prev.map((task) =>
177:         task._id === taskId ? { ...task, status: targetStatus } : task
178:       )
179:     );
180: 
181:     // Sync status change with MongoDB backend
182:     try {
183:       await axios.patch(
184:         `${API_URL}/tasks/${taskId}`,
185:         { status: targetStatus },
186:         authHeader
187:       );
188:     } catch (err) {
189:       console.error('Failed to sync card status', err);
190:       // Revert if request fails
191:       setTasks(previousTasks);
192:       alert('Failed to update task status on server');
193:     }
194:   };
```
- **Line 160-162 (`handleDragStart`)**: When user starts dragging a card, browser executes this handler. `e.dataTransfer.setData('taskId', taskId)` stores the task's ID into the browser's native drag data transfer object.
- **Line 164-166 (`handleDragOver`)**: HTML5 drag-and-drop specification requires calling `e.preventDefault()` inside `onDragOver` on drop zones. Without this line, the browser defaults to disallowing drops (showing a "not-allowed" cursor).
- **Line 168-194 (`handleDrop`)**:
  - **Line 169**: Prevents default browser drop handling.
  - **Line 170**: Retrieves the dragged card's ID with `e.dataTransfer.getData('taskId')`.
  - **Line 174**: Takes a snapshot `previousTasks = [...tasks]` for rollback capability.
  - **Lines 175-179 (Optimistic UI)**: Updates React state **instantaneously**, mapping over tasks and setting the dragged task's `status` to `targetStatus` ("To Do", "In Progress", or "Done"). The card moves visually with zero lag.
  - **Lines 182-187**: Asynchronously fires `axios.patch` with `{ status: targetStatus }` to update MongoDB in the background.
  - **Lines 188-193**: If network request fails, catches the error, restores state to `previousTasks` (reverting the card to its original column), and alerts the user.

---

#### Block 7: Conditional Auth Screen (Lines 197-289)
```javascript
197:   if (!token) {
198:     return (
199:       <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
...
214:           <form onSubmit={handleAuthSubmit} className="space-y-4">
215:             {isRegister && (
216:               <div>
217:                 <label className="block text-xs font-semibold text-slate-600 mb-1">
218:                   Name
219:                 </label>
220:                 <input ... value={authForm.name} ... />
221:               </div>
222:             )}
...
265:             <button type="submit">
266:               {isRegister ? 'Sign Up' : 'Sign In'}
267:             </button>
268:           </form>
...
```
- Checks `if (!token)`. If user is unauthenticated, returns the clean centered login/registration card.
- Smoothly toggles between "Sign In" and "Sign Up" using `isRegister` state flag without page reloads.

---

#### Block 8: Kanban Board Layout & Card Filtering (Lines 291-419)
```javascript
291:   const columns = ['To Do', 'In Progress', 'Done'];
292: 
293:   return (
294:     <div className="min-h-screen bg-slate-50 flex flex-col">
295:       {/* Top Navbar */}
...
347:       <main className="flex-1 p-6 overflow-x-auto">
348:         <div className="flex gap-6 max-w-6xl mx-auto items-start">
349:           {columns.map((status) => {
350:             // Step 5: Filter cards into their respective columns in the UI
351:             const columnTasks = tasks.filter((task) => task.status === status);
352: 
353:             return (
354:               <div
355:                 key={status}
356:                 onDragOver={handleDragOver}
357:                 onDrop={(e) => handleDrop(e, status)}
358:                 className="flex-1 bg-slate-200/70 p-4 rounded-xl border border-slate-300/80 min-h-[500px] flex flex-col"
359:               >
...
369:                 <div className="space-y-3 flex-1">
370:                   {columnTasks.map((task) => (
371:                     <div
372:                       key={task._id}
373:                       draggable
374:                       onDragStart={(e) => handleDragStart(e, task._id)}
375:                       className="bg-white p-3 rounded-lg shadow-sm border border-slate-200 cursor-grab active:cursor-grabbing hover:shadow transition"
376:                     >
...
```
- **Line 291**: Declares static array of columns: `['To Do', 'In Progress', 'Done']`.
- **Line 351**: Efficient client-side filtering: `tasks.filter(task => task.status === status)` groups cards into their respective columns directly in the view.
- **Lines 356-357**: Attaches `onDragOver={handleDragOver}` and `onDrop={(e) => handleDrop(e, status)}` to the column container box, turning each column into an HTML5 native drop target.
- **Lines 373-374**: Sets `draggable` attribute on each card and attaches `onDragStart={(e) => handleDragStart(e, task._id)}`.

---

#### Block 9: Modal Dialogs (Lines 421-556)
- **Lines 421-513 (`showNewTaskModal`)**: Overlay popup with title, description, priority select (`Low`, `Medium`, `High`), and target column select (`To Do`, `In Progress`, `Done`).
- **Lines 515-555 (`showNewBoardModal`)**: Overlay popup to create a new board workspace.

---

### 3.8 `frontend/vercel.json`

Ensures single-page client routing:

```json
{
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
}
```
- Rewrites all incoming URL paths to `/index.html`, allowing React to handle all client-side view states without 404 errors.

---

## 4. End-to-End System Interactions

### Trace 1: User Registration
1. User types Name, Email, Password into `authForm` and clicks **Sign Up**.
2. React fires `POST /api/auth/register` with JSON body.
3. Backend checks database for duplicate email (`User.findOne({ email })`).
4. Password is salt-hashed using `bcrypt.hash(password, 10)`.
5. User is created in MongoDB.
6. Server signs JWT: `jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: '7d' })`.
7. React receives `{ token, user }`, saves them to `localStorage`, and switches view to the Kanban workspace.

### Trace 2: Board & Card Retrieval
1. On login, `useEffect` triggers `fetchBoards()`.
2. Sends `GET /api/boards` with `Authorization: Bearer <token>`.
3. `protect` middleware verifies JWT and sets `req.user = decoded.id`.
4. Router executes `Board.find({ userId: req.user })` and returns boards list.
5. React sets `activeBoard`, which fires second `useEffect` calling `fetchTasks(activeBoard._id)`.
6. Sends `GET /api/tasks/:boardId`.
7. Router executes `Task.find({ boardId })` (flat, direct query).
8. React sets `tasks` array. Three columns filter and render the cards immediately.

### Trace 3: Native Drag-and-Drop Column Shift
1. User clicks and drags a card: `onDragStart` triggers, setting `e.dataTransfer.setData('taskId', task._id)`.
2. User hovers over "In Progress" column: column's `onDragOver` calls `e.preventDefault()`, signaling valid drop zone.
3. User releases mouse button: column's `onDrop` triggers with `targetStatus = 'In Progress'`.
4. **Optimistic UI**: React immediately updates local state:
   ```javascript
   setTasks(prev => prev.map(t => t._id === taskId ? { ...t, status: 'In Progress' } : t));
   ```
5. **Background API Sync**: React fires `axios.patch('/api/tasks/' + taskId, { status: 'In Progress' })`.
6. Server updates MongoDB with `Task.findByIdAndUpdate`.
7. If the network call succeeds, the database is in sync. If it fails, React catches the error and restores the previous tasks snapshot, moving the card back.
