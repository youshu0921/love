import { Router } from 'express';
import { z } from 'zod';

import { getState, updateState } from '../lib/store.js';
import type { ReadingWishlistEntry } from '../types.js';

const router = Router();

const wishlistSchema = z.object({
  text: z.string().min(2, '想看内容至少写 2 个字'),
});

function createId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

router.get('/books', async (req, res) => {
  const state = await getState();
  const ageGroup = typeof req.query.ageGroup === 'string' ? req.query.ageGroup : undefined;
  const favoriteOnly = req.query.favoriteOnly === 'true';

  const items = state.readingBooks.filter((book) => {
    if (ageGroup && book.ageGroup !== ageGroup) {
      return false;
    }

    if (favoriteOnly && !state.favoriteBookIds.includes(book.id)) {
      return false;
    }

    return true;
  });

  res.json({ items });
});

router.get('/books/:id', async (req, res) => {
  const state = await getState();
  const item = state.readingBooks.find((book) => book.id === req.params.id);
  if (!item) {
    res.status(404).json({ error: '未找到图书' });
    return;
  }

  res.json({ item });
});

router.get('/shelf', async (_req, res) => {
  const state = await getState();
  const favoriteBooks = state.favoriteBookIds
    .map((id) => state.readingBooks.find((book) => book.id === id))
    .filter(Boolean);
  const recentBooks = state.recentReadingBookIds
    .map((id) => state.readingBooks.find((book) => book.id === id))
    .filter(Boolean);

  res.json({
    favoriteBookIds: state.favoriteBookIds,
    recentReadingBookIds: state.recentReadingBookIds,
    wishlistEntries: state.wishlistEntries,
    favoriteBooks,
    recentBooks,
  });
});

router.post('/favorites/:bookId/toggle', async (req, res) => {
  const state = await getState();
  const exists = state.readingBooks.some((book) => book.id === req.params.bookId);
  if (!exists) {
    res.status(404).json({ error: '未找到图书' });
    return;
  }

  let favoriteBookIds: string[] = [];

  await updateState((current) => {
    favoriteBookIds = current.favoriteBookIds.includes(req.params.bookId)
      ? current.favoriteBookIds.filter((id) => id !== req.params.bookId)
      : [req.params.bookId, ...current.favoriteBookIds];

    return {
      ...current,
      favoriteBookIds,
    };
  });

  res.json({ favoriteBookIds });
});

router.post('/recent/:bookId', async (req, res) => {
  const state = await getState();
  const exists = state.readingBooks.some((book) => book.id === req.params.bookId);
  if (!exists) {
    res.status(404).json({ error: '未找到图书' });
    return;
  }

  let recentReadingBookIds: string[] = [];

  await updateState((current) => {
    recentReadingBookIds = [
      req.params.bookId,
      ...current.recentReadingBookIds.filter((id) => id !== req.params.bookId),
    ].slice(0, 10);

    return {
      ...current,
      recentReadingBookIds,
    };
  });

  res.json({ recentReadingBookIds });
});

router.get('/wishlist', async (_req, res) => {
  const state = await getState();
  res.json({ items: state.wishlistEntries });
});

router.post('/wishlist', async (req, res) => {
  const parsed = wishlistSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: '请填写有效的想看内容', details: parsed.error.flatten() });
    return;
  }

  let created: ReadingWishlistEntry | null = null;

  await updateState((current) => {
    created = {
      id: createId('wishlist'),
      text: parsed.data.text.trim(),
      createdAt: new Date().toISOString(),
    };

    return {
      ...current,
      wishlistEntries: [created, ...current.wishlistEntries].slice(0, 20),
    };
  });

  res.status(201).json({ item: created });
});

router.delete('/wishlist/:id', async (req, res) => {
  await updateState((current) => ({
    ...current,
    wishlistEntries: current.wishlistEntries.filter((item) => item.id !== req.params.id),
  }));

  res.status(204).send();
});

export default router;
