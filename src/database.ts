import { DatabaseSync, SQLOutputValue } from 'node:sqlite';

export type LocationRecord = {
  id: number;
  latitude: number;
  longitude: number;
  municipalityId: number;
  municipalityName: string;
  stateUf: string;
  createdAt: string;
};

export function initializeDatabase(database: DatabaseSync): void {
  database.exec(`
    CREATE TABLE IF NOT EXISTS locations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      latitude REAL NOT NULL CHECK (latitude BETWEEN -90 AND 90),
      longitude REAL NOT NULL CHECK (longitude BETWEEN -180 AND 180),
      municipality_id INTEGER NOT NULL CHECK (municipality_id > 0),
      municipality_name TEXT NOT NULL,
      state_uf TEXT NOT NULL CHECK (length(state_uf) = 2),
      created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
    )
  `);
}

export function toLocationRecord(row: Record<string, SQLOutputValue>): LocationRecord {
  return {
    id: Number(row.id),
    latitude: Number(row.latitude),
    longitude: Number(row.longitude),
    municipalityId: Number(row.municipality_id),
    municipalityName: String(row.municipality_name),
    stateUf: String(row.state_uf),
    createdAt: String(row.created_at),
  };
}
