import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { createApp } from './app.js';
import { initializeDatabase } from './database.js';

const port = Number(process.env.PORT ?? 3333);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('PORT deve ser um número entre 1 e 65535.');
}

const databasePath = resolve(process.env.DB_PATH ?? './data/ibge.sqlite');
mkdirSync(dirname(databasePath), { recursive: true });

const database = new DatabaseSync(databasePath);
initializeDatabase(database);

const app = createApp(database);
app.listen(port, '0.0.0.0', () => {
  console.log(`Backend IBGE disponível em http://localhost:${port}`);
});
