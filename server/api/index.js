import app from '../src/server.js';
import { connectDB } from '../src/config/db.js';

let dbPromise = null;

export default async function handler(req, res) {
  if (!dbPromise) {
    dbPromise = connectDB();
  }
  await dbPromise;
  return app(req, res);
}
