import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app from '../src/server.js';
import User from '../src/models/User.js';
import Board from '../src/models/Board.js';
import Task from '../src/models/Task.js';

let mongoServer;
let userToken = '';
let testUserId = '';
let testBoardId = '';
let testTaskId = '';

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  await mongoose.connect(uri);
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

describe('TaskFlow API Test Suite', () => {
  describe('Authentication Endpoints (/api/auth)', () => {
    it('should reject registration with missing fields', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({ email: 'test@example.com' });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it('should register a new user successfully and return JWT token', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          name: 'Alice Developer',
          email: 'alice@example.com',
          password: 'password123',
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('token');
      expect(res.body.data.email).toBe('alice@example.com');
      userToken = res.body.data.token;
      testUserId = res.body.data._id;
    });

    it('should prevent registration with duplicate email', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          name: 'Alice Duplicate',
          email: 'alice@example.com',
          password: 'password123',
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it('should login with correct credentials', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'alice@example.com',
          password: 'password123',
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('token');
    });

    it('should reject login with wrong password', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'alice@example.com',
          password: 'wrongpassword',
        });

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it('should fetch authenticated user profile at /api/auth/me', async () => {
      const res = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.email).toBe('alice@example.com');
    });

    it('should reject unauthorized access (401) when token is missing', async () => {
      const res = await request(app).get('/api/auth/me');

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });
  });

  describe('Board CRUD & Aggregation Endpoints (/api/boards)', () => {
    it('should create a new Kanban board with default columns', async () => {
      const res = await request(app)
        .post('/api/boards')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          title: 'Sprint 1 Workspace',
          description: 'Q1 Core Deliverables',
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.title).toBe('Sprint 1 Workspace');
      expect(res.body.data.columns.length).toBe(3);
      expect(res.body.data.columns[0].id).toBe('todo');
      expect(res.body.data.columns[1].id).toBe('inprogress');
      expect(res.body.data.columns[2].id).toBe('done');
      testBoardId = res.body.data._id;
    });

    it('should list all non-archived boards for the user', async () => {
      const res = await request(app)
        .get('/api/boards')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.length).toBeGreaterThanOrEqual(1);
    });

    it('should fetch single board using $lookup aggregation with empty tasks array initially', async () => {
      const res = await request(app)
        .get(`/api/boards/${testBoardId}`)
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data._id).toBe(testBoardId);
      expect(Array.isArray(res.body.data.tasks)).toBe(true);
      expect(res.body.data.tasks.length).toBe(0);
    });

    it('should update board title', async () => {
      const res = await request(app)
        .put(`/api/boards/${testBoardId}`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          title: 'Sprint 1 Workspace (Updated)',
        });

      expect(res.status).toBe(200);
      expect(res.body.data.title).toBe('Sprint 1 Workspace (Updated)');
    });
  });

  describe('Task Operations & Drag-and-Drop Movement (/api/tasks)', () => {
    it('should create a task in the "todo" column', async () => {
      const res = await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          title: 'Implement JWT Auth',
          description: 'Set up bcrypt & jsonwebtoken',
          priority: 'High',
          columnId: 'todo',
          boardId: testBoardId,
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.title).toBe('Implement JWT Auth');
      expect(res.body.data.priority).toBe('High');
      expect(res.body.data.columnId).toBe('todo');
      expect(res.body.data.order).toBe(0);
      testTaskId = res.body.data._id;
    });

    it('should create a second task in the "todo" column with incremented order', async () => {
      const res = await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          title: 'Design Kanban UI',
          description: 'Build DragDropContext with Tailwind',
          priority: 'Medium',
          columnId: 'todo',
          boardId: testBoardId,
        });

      expect(res.status).toBe(201);
      expect(res.body.data.order).toBe(1);
    });

    it('should verify MongoDB $lookup aggregation returns board populated with sorted tasks', async () => {
      const res = await request(app)
        .get(`/api/boards/${testBoardId}`)
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.tasks.length).toBe(2);
      expect(res.body.data.tasks[0].order).toBe(0);
      expect(res.body.data.tasks[1].order).toBe(1);
    });

    it('should update a task payload (title, description, priority)', async () => {
      const res = await request(app)
        .put(`/api/tasks/${testTaskId}`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          title: 'Implement JWT Auth & Refresh Tokens',
          priority: 'High',
          description: 'Updated description',
        });

      expect(res.status).toBe(200);
      expect(res.body.data.title).toBe('Implement JWT Auth & Refresh Tokens');
    });

    it('should move task from "todo" to "inprogress" column', async () => {
      const res = await request(app)
        .patch(`/api/tasks/${testTaskId}/move`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          destinationColumnId: 'inprogress',
          newOrder: 0,
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.columnId).toBe('inprogress');
      expect(res.body.data.order).toBe(0);
    });

    it('should delete a task', async () => {
      const res = await request(app)
        .delete(`/api/tasks/${testTaskId}`)
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);

      const checkTask = await Task.findById(testTaskId);
      expect(checkTask).toBeNull();
    });

    it('should soft-delete a board', async () => {
      const res = await request(app)
        .delete(`/api/boards/${testBoardId}`)
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);

      const boardInDb = await Board.findById(testBoardId);
      expect(boardInDb.isArchived).toBe(true);
    });
  });
});
