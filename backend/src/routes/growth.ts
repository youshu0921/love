import { Router } from 'express';

import { getState } from '../lib/store.js';

const router = Router();

router.get('/summary', async (_req, res) => {
  const state = await getState();

  res.json({
    study: {
      sessionCount: state.studySessions.length,
      wrongBookCount: state.wrongBookEntries.length,
      latestSession: state.studySessions[0] ?? null,
    },
    reading: {
      bookCount: state.readingBooks.length,
      favoriteCount: state.favoriteBookIds.length,
      recentCount: state.recentReadingBookIds.length,
      wishlistCount: state.wishlistEntries.length,
    },
    community: {
      postCount: state.communityPosts.length,
      pendingCount: state.communityPosts.filter((item) => item.status === '待审核').length,
      verifiedCount: state.communityPosts.filter((item) => item.verified).length,
    },
  });
});

export default router;
