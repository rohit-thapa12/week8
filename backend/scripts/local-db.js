// Runs a real MongoDB server from node_modules, for computers without MongoDB installed.
// Data is kept in ./data, so tasks survive a restart.
import { mkdirSync } from 'node:fs';
import { MongoMemoryServer } from 'mongodb-memory-server';

const port = Number(process.env.DB_PORT ?? 27017);
mkdirSync('data', { recursive: true });

const mongod = await MongoMemoryServer.create({
  instance: { port, portGeneration: false, dbPath: 'data', storageEngine: 'wiredTiger' },
});
console.log(`MongoDB is running at mongodb://127.0.0.1:${port} (Ctrl+C to stop)`);

process.on('SIGINT', async () => {
  await mongod.stop({ doCleanup: false });
  process.exit(0);
});
