import { Router } from 'express';
import { z } from 'zod';

import {
  countStudyUploads,
  getState,
  getStoragePaths,
  listStudyUploads,
} from '../lib/store.js';
import { getOcrRuntimeStatus } from '../services/ocr/index.js';

const router = Router();

const limitSchema = z.coerce.number().int().min(1).max(20).default(6);

router.get('/overview', async (req, res) => {
  const parsedLimit = limitSchema.safeParse(req.query.limit);
  const limit = parsedLimit.success ? parsedLimit.data : 6;

  const state = await getState();
  const recentUploads = await listStudyUploads(limit);
  const studyUploadCount = await countStudyUploads();
  const pendingPosts = state.communityPosts
    .filter((item) => item.status === '待审核')
    .slice(0, limit);
  const recentWishlist = state.wishlistEntries.slice(0, limit);
  const paths = getStoragePaths();

  res.json({
    ocr: getOcrRuntimeStatus(),
    storage: {
      engine: paths.engine,
      databaseFile: paths.sqliteStorePath,
      legacyJsonFile: paths.legacyJsonStorePath,
      uploadsDir: paths.studyUploadsDir,
    },
    counts: {
      studySessions: state.studySessions.length,
      wrongBookEntries: state.wrongBookEntries.length,
      readingBooks: state.readingBooks.length,
      wishlistEntries: state.wishlistEntries.length,
      communityPosts: state.communityPosts.length,
      pendingPosts: state.communityPosts.filter((item) => item.status === '待审核').length,
      studyUploads: studyUploadCount,
    },
    pendingPosts,
    recentWishlist,
    recentUploads,
  });
});

export default router;
