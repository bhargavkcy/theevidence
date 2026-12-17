/**
 * Design preview without credentials: starts a throwaway in-memory MongoDB, then the normal
 * server. Everything is lost when it stops. Never use it for real data.
 */

import { randomBytes } from 'node:crypto';
import { MongoMemoryServer } from 'mongodb-memory-server';

const mongod = await MongoMemoryServer.create();
// Set before server.ts loads .env, which never overrides variables already set.
process.env.MONGODB_URI = mongod.getUri();
process.env.SESSION_SECRET ??= randomBytes(48).toString('base64url');
process.env.WEB_ORIGINS ??= 'http://localhost:3000';
console.info('[demo] in-memory database ready; data is wiped when this stops');
await import('../src/server');
