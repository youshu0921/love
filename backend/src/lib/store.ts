import { mkdir, readFile, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';

import { createDefaultState } from '../seeds.js';
import type { AppState, StudyUpload } from '../types.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dataDir = path.resolve(__dirname, '../../.local');
const sqliteStorePath = path.join(dataDir, 'app-store.sqlite');
const legacyJsonStorePath = path.join(dataDir, 'app-store.json');
const uploadsRootPath = path.join(dataDir, 'uploads');
const studyUploadsDir = path.join(uploadsRootPath, 'study');

let cache: AppState | null = null;
let writeQueue = Promise.resolve();
let databaseReady: Promise<DatabaseSync> | null = null;

type UploadRow = {
  id: string;
  filename: string;
  mime_type: string;
  size_bytes: number;
  local_path: string;
  public_path: string;
  source: string;
  recognized_question: string | null;
  created_at: string;
};

function cloneState<T>(value: T): T {
  return structuredClone(value);
}

function createId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function hydrateState(partial: Partial<AppState>): AppState {
  const seeded = createDefaultState();

  return {
    ...seeded,
    ...partial,
    familyProfile: partial.familyProfile ?? seeded.familyProfile,
    freePromise: {
      ...seeded.freePromise,
      ...(partial.freePromise ?? {}),
    },
  };
}

function needsStateMigration(parsed: Partial<AppState>) {
  return (
    !parsed.familyProfile ||
    !parsed.freePromise ||
    !Array.isArray(parsed.freePromise.principles) ||
    !Array.isArray(parsed.freePromise.boundaries) ||
    !Array.isArray(parsed.freePromise.support)
  );
}

function mapUploadRow(row: UploadRow): StudyUpload {
  return {
    id: row.id,
    filename: row.filename,
    mimeType: row.mime_type,
    sizeBytes: row.size_bytes,
    localPath: row.local_path,
    publicPath: row.public_path,
    source: row.source,
    recognizedQuestion: row.recognized_question ?? undefined,
    createdAt: row.created_at,
  };
}

function sanitizeFileNamePart(value: string) {
  return value.replace(/[^a-zA-Z0-9._-]/g, '-').replace(/-+/g, '-').slice(0, 48) || 'capture';
}

function extensionFromMimeType(mimeType: string) {
  if (mimeType.includes('png')) {
    return '.png';
  }

  if (mimeType.includes('webp')) {
    return '.webp';
  }

  if (mimeType.includes('heic')) {
    return '.heic';
  }

  return '.jpg';
}

function normalizeBase64Data(value: string) {
  const cleaned = value.trim();
  const parts = cleaned.split(',');
  return parts.length > 1 ? parts.at(-1) ?? cleaned : cleaned;
}

async function openDatabase() {
  await mkdir(dataDir, { recursive: true });
  await mkdir(studyUploadsDir, { recursive: true });

  const db = new DatabaseSync(sqliteStorePath);
  db.exec(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS kv_store (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS study_uploads (
      id TEXT PRIMARY KEY,
      filename TEXT NOT NULL,
      mime_type TEXT NOT NULL,
      size_bytes INTEGER NOT NULL,
      local_path TEXT NOT NULL,
      public_path TEXT NOT NULL,
      source TEXT NOT NULL,
      recognized_question TEXT,
      created_at TEXT NOT NULL
    );
  `);

  return db;
}

async function getDatabase() {
  if (!databaseReady) {
    databaseReady = openDatabase();
  }

  return databaseReady;
}

async function persistState(state: AppState) {
  const db = await getDatabase();
  db.prepare(
    `
      INSERT INTO kv_store (key, value, updated_at)
      VALUES (?, ?, ?)
      ON CONFLICT(key) DO UPDATE SET
        value = excluded.value,
        updated_at = excluded.updated_at
    `,
  ).run('app_state', JSON.stringify(state), new Date().toISOString());
}

async function loadLegacyStateFromJson() {
  try {
    const raw = await readFile(legacyJsonStorePath, 'utf8');
    const parsed = JSON.parse(raw) as Partial<AppState>;
    return hydrateState(parsed);
  } catch {
    return null;
  }
}

async function loadStateFromDisk() {
  const db = await getDatabase();
  const row = db.prepare('SELECT value FROM kv_store WHERE key = ?').get('app_state') as
    | { value: string }
    | undefined;

  if (row?.value) {
    const parsed = JSON.parse(row.value) as Partial<AppState>;
    const hydrated = hydrateState(parsed);
    cache = hydrated;

    if (needsStateMigration(parsed)) {
      await persistState(hydrated);
    }

    return cloneState(hydrated);
  }

  const migrated = await loadLegacyStateFromJson();
  if (migrated) {
    cache = migrated;
    await persistState(migrated);
    return cloneState(migrated);
  }

  const seeded = createDefaultState();
  cache = seeded;
  await persistState(seeded);
  return cloneState(seeded);
}

export function getStoragePaths() {
  return {
    engine: 'sqlite' as const,
    sqliteStorePath,
    legacyJsonStorePath,
    uploadsRootPath,
    studyUploadsDir,
  };
}

export function getUploadsStaticDir() {
  return uploadsRootPath;
}

export async function getState() {
  if (cache) {
    return cloneState(cache);
  }

  return loadStateFromDisk();
}

export async function updateState(mutator: (current: AppState) => AppState) {
  const current = await getState();
  const next = mutator(current);
  cache = cloneState(next);

  writeQueue = writeQueue.then(() => persistState(next));
  await writeQueue;

  return cloneState(next);
}

export async function resetState() {
  const seeded = createDefaultState();
  cache = cloneState(seeded);
  writeQueue = writeQueue.then(() => persistState(seeded));
  await writeQueue;
  return cloneState(seeded);
}

export async function createStudyUpload(input: {
  base64Data: string;
  filename?: string;
  mimeType?: string;
  source: string;
}) {
  const db = await getDatabase();
  const mimeType = input.mimeType?.trim() || 'image/jpeg';
  const extension = extensionFromMimeType(mimeType);
  const sourceName = input.filename ? path.parse(input.filename).name : 'study-capture';
  const storedFileName = `${createId('study-upload')}-${sanitizeFileNamePart(sourceName)}${extension}`;
  const localPath = path.join(studyUploadsDir, storedFileName);
  const publicPath = path.posix.join('/uploads', 'study', storedFileName);
  const buffer = Buffer.from(normalizeBase64Data(input.base64Data), 'base64');
  const createdAt = new Date().toISOString();

  await writeFile(localPath, buffer);

  const record: StudyUpload = {
    id: createId('upload'),
    filename: input.filename?.trim() || storedFileName,
    mimeType,
    sizeBytes: buffer.byteLength,
    localPath,
    publicPath,
    source: input.source,
    createdAt,
  };

  db.prepare(
    `
      INSERT INTO study_uploads (
        id,
        filename,
        mime_type,
        size_bytes,
        local_path,
        public_path,
        source,
        recognized_question,
        created_at
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `,
  ).run(
    record.id,
    record.filename,
    record.mimeType,
    record.sizeBytes,
    record.localPath,
    record.publicPath,
    record.source,
    null,
    record.createdAt,
  );

  return record;
}

export async function updateStudyUploadRecognition(uploadId: string, recognizedQuestion: string) {
  const db = await getDatabase();
  db.prepare('UPDATE study_uploads SET recognized_question = ? WHERE id = ?').run(
    recognizedQuestion,
    uploadId,
  );
}

export async function listStudyUploads(limit = 20) {
  const db = await getDatabase();
  const rows = db
    .prepare(
      `
        SELECT
          id,
          filename,
          mime_type,
          size_bytes,
          local_path,
          public_path,
          source,
          recognized_question,
          created_at
        FROM study_uploads
        ORDER BY created_at DESC
        LIMIT ?
      `,
    )
    .all(limit) as UploadRow[];

  return rows.map(mapUploadRow);
}

export async function countStudyUploads() {
  const db = await getDatabase();
  const row = db.prepare('SELECT COUNT(*) AS count FROM study_uploads').get() as { count: number };
  return row.count;
}

export async function resetStudyUploads() {
  const uploads = await listStudyUploads(5000);
  await Promise.allSettled(uploads.map((item) => unlink(item.localPath)));

  const db = await getDatabase();
  db.exec('DELETE FROM study_uploads');
}
