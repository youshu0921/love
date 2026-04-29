import 'dotenv/config';
import cors from 'cors';
import express from 'express';
import { z } from 'zod';

import {
  countStudyUploads,
  getState,
  getUploadsStaticDir,
  resetState,
  resetStudyUploads,
  updateState,
} from './lib/store.js';
import adminRouter from './routes/admin.js';
import communityRouter from './routes/community.js';
import configRouter from './routes/config.js';
import growthRouter from './routes/growth.js';
import profileRouter from './routes/profile.js';
import readingRouter from './routes/reading.js';
import studyRouter from './routes/study.js';
import { createDefaultState } from './seeds.js';
import { getOcrRuntimeStatus } from './services/ocr/index.js';
import type { AppState } from './types.js';

const app = express();
const port = Number(process.env.PORT || 4100);
const resetSchema = z.object({
  scope: z.enum(['all', 'study', 'reading', 'community', 'profile']).default('all'),
});

function applyScopedReset(current: AppState, scope: z.infer<typeof resetSchema>['scope']) {
  const seeded = createDefaultState();

  switch (scope) {
    case 'study':
      return {
        ...current,
        studyTemplates: seeded.studyTemplates,
        studySessions: seeded.studySessions,
        wrongBookEntries: seeded.wrongBookEntries,
      };
    case 'reading':
      return {
        ...current,
        readingBooks: seeded.readingBooks,
        favoriteBookIds: seeded.favoriteBookIds,
        recentReadingBookIds: seeded.recentReadingBookIds,
        wishlistEntries: seeded.wishlistEntries,
      };
    case 'community':
      return {
        ...current,
        communityPosts: seeded.communityPosts,
      };
    case 'profile':
      return {
        ...current,
        familyProfile: seeded.familyProfile,
      };
    case 'all':
    default:
      return seeded;
  }
}

app.use(cors());
app.use(express.json({ limit: '12mb' }));
app.use('/uploads', express.static(getUploadsStaticDir()));

app.get('/health', async (_req, res) => {
  const state = await getState();
  const studyUploads = await countStudyUploads();

  res.json({
    ok: true,
    service: 'family-growth-app-backend',
    port,
    storage: 'sqlite',
    counts: {
      studySessions: state.studySessions.length,
      wrongBookEntries: state.wrongBookEntries.length,
      readingBooks: state.readingBooks.length,
      communityPosts: state.communityPosts.length,
      studyUploads,
    },
  });
});

app.get('/api/bootstrap', async (_req, res) => {
  const state = await getState();
  res.json(state);
});

app.get('/api/meta', (_req, res) => {
  res.json({
    app: '青苗成长',
    version: '1.0.0',
    mode: 'local-dev',
    ocr: getOcrRuntimeStatus(),
    note: '当前 API 已切到本地 SQLite 持久化，并支持作业图片落盘与可切换 OCR provider。',
  });
});

app.post('/api/dev/reset', async (req, res) => {
  const parsed = resetSchema.safeParse(req.body ?? {});
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid reset scope', details: parsed.error.flatten() });
    return;
  }

  const state =
    parsed.data.scope === 'all'
      ? await resetState()
      : await updateState((current) => applyScopedReset(current, parsed.data.scope));

  if (parsed.data.scope === 'all' || parsed.data.scope === 'study') {
    await resetStudyUploads();
  }

  res.json({
    ok: true,
    scope: parsed.data.scope,
    state,
    counts: {
      studySessions: state.studySessions.length,
      wrongBookEntries: state.wrongBookEntries.length,
      favoriteBookIds: state.favoriteBookIds.length,
      communityPosts: state.communityPosts.length,
    },
  });
});

app.use('/api/study', studyRouter);
app.use('/api/reading', readingRouter);
app.use('/api/community', communityRouter);
app.use('/api/growth', growthRouter);
app.use('/api/admin', adminRouter);
app.use('/api/profile', profileRouter);
app.use('/api/config', configRouter);

app.use((_req, res) => {
  res.status(404).json({ error: '接口不存在' });
});

app.use((error: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  res.status(500).json({
    error: '服务内部错误',
    detail: error.message,
  });
});

void getState();

app.listen(port, () => {
  console.log(`family-growth-app backend running at http://localhost:${port}`);
});
