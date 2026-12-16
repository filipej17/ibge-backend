import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { DatabaseSync } from 'node:sqlite';
import { createApp } from './app.js';
import { initializeDatabase } from './database.js';

const database = new DatabaseSync(':memory:');
initializeDatabase(database);
const server = createApp(database).listen(0, '127.0.0.1');
let baseUrl = '';

before(async () => {
  await new Promise<void>((resolve, reject) => {
    server.once('listening', resolve);
    server.once('error', reject);
  });
  const address = server.address();
  if (!address || typeof address === 'string') throw new Error('Endereço de teste inválido.');
  baseUrl = `http://127.0.0.1:${address.port}`;
});

after(async () => {
  await new Promise<void>((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
  database.close();
});

test('POST cria uma associação e GET a retorna', async () => {
  const created = await fetch(`${baseUrl}/api/locations`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      latitude: -23.55,
      longitude: -46.63,
      municipalityId: 3550308,
      municipalityName: ' São Paulo ',
      stateUf: 'SP',
    }),
  });

  assert.equal(created.status, 201);
  const createdBody = (await created.json()) as {
    location: { municipalityName: string; stateUf: string; municipalityId: number };
  };
  assert.equal(createdBody.location.municipalityName, 'São Paulo');

  const listed = await fetch(`${baseUrl}/api/locations`);
  assert.equal(listed.status, 200);
  const listedBody = (await listed.json()) as {
    total: number;
    items: Array<{ municipalityId: number; stateUf: string }>;
  };
  assert.equal(listedBody.total, 1);
  assert.equal(listedBody.items[0].municipalityId, 3550308);
  assert.equal(listedBody.items[0].stateUf, 'SP');
});

test('POST rejeita coordenadas fora do intervalo', async () => {
  const response = await fetch(`${baseUrl}/api/locations`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      latitude: 91,
      longitude: -46.63,
      municipalityId: 3550308,
      municipalityName: 'São Paulo',
      stateUf: 'SP',
    }),
  });

  assert.equal(response.status, 400);
});
