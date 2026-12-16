import cors from 'cors';
import express, { ErrorRequestHandler } from 'express';
import { DatabaseSync } from 'node:sqlite';
import { LocationRecord, toLocationRecord } from './database.js';

type CreateLocationInput = Omit<LocationRecord, 'id' | 'createdAt'>;

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function parseCreateLocation(value: unknown): CreateLocationInput | null {
  if (!isObject(value)) return null;

  const {
    latitude,
    longitude,
    municipalityId,
    municipalityName,
    stateUf,
  } = value;

  if (
    typeof latitude !== 'number' ||
    !Number.isFinite(latitude) ||
    latitude < -90 ||
    latitude > 90 ||
    typeof longitude !== 'number' ||
    !Number.isFinite(longitude) ||
    longitude < -180 ||
    longitude > 180 ||
    typeof municipalityId !== 'number' ||
    !Number.isSafeInteger(municipalityId) ||
    municipalityId <= 0 ||
    typeof municipalityName !== 'string' ||
    municipalityName.trim().length === 0 ||
    municipalityName.trim().length > 120 ||
    typeof stateUf !== 'string' ||
    !/^[A-Z]{2}$/.test(stateUf)
  ) {
    return null;
  }

  return {
    latitude,
    longitude,
    municipalityId,
    municipalityName: municipalityName.trim(),
    stateUf,
  };
}

export function createApp(database: DatabaseSync) {
  const app = express();
  app.use(cors());
  app.use(express.json({ limit: '16kb' }));

  app.get('/health', (_request, response) => {
    response.json({ status: 'ok' });
  });

  app.get('/api/locations', (_request, response) => {
    const rows = database
      .prepare(
        `SELECT id, latitude, longitude, municipality_id, municipality_name, state_uf, created_at
         FROM locations
         ORDER BY created_at DESC, id DESC`,
      )
      .all();
    const items = rows.map(toLocationRecord);
    response.json({ items, total: items.length });
  });

  app.post('/api/locations', (request, response) => {
    const input = parseCreateLocation(request.body);
    if (!input) {
      response.status(400).json({
        error: 'Informe latitude/longitude válidas, código IBGE positivo, município e UF de duas letras.',
      });
      return;
    }

    const result = database
      .prepare(
        `INSERT INTO locations (latitude, longitude, municipality_id, municipality_name, state_uf)
         VALUES (?, ?, ?, ?, ?)`,
      )
      .run(
        input.latitude,
        input.longitude,
        input.municipalityId,
        input.municipalityName,
        input.stateUf,
      );
    const row = database
      .prepare(
        `SELECT id, latitude, longitude, municipality_id, municipality_name, state_uf, created_at
         FROM locations WHERE id = ?`,
      )
      .get(Number(result.lastInsertRowid));

    if (!row) {
      throw new Error('O registro salvo não foi encontrado no banco de dados.');
    }

    response.status(201).json({ location: toLocationRecord(row) });
  });

  const errorHandler: ErrorRequestHandler = (error, _request, response, _next) => {
    console.error(error);
    response.status(500).json({ error: 'Erro interno ao processar a solicitação.' });
  };
  app.use(errorHandler);

  return app;
}
