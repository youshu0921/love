import { Router } from 'express';
import { z } from 'zod';

import { getState, updateState } from '../lib/store.js';
import type { CommunityPost, CommunityPostStatus } from '../types.js';

const router = Router();

const createPostSchema = z.object({
  zone: z.enum(['求助', '资助', '交流']),
  title: z.string().min(6, '标题至少 6 个字'),
  summary: z.string().min(10, '摘要至少 10 个字'),
  content: z.string().min(20, '正文至少 20 个字'),
  location: z.string().min(2, '地点至少 2 个字'),
  contactHint: z.string().min(2, '联系提示至少 2 个字'),
  author: z.string().optional(),
});

const moderateSchema = z.object({
  status: z.enum(['已通过', '待审核']),
  verified: z.boolean().optional(),
});

function createId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

router.get('/posts', async (req, res) => {
  const state = await getState();
  const zone = typeof req.query.zone === 'string' ? req.query.zone : undefined;
  const status = typeof req.query.status === 'string' ? (req.query.status as CommunityPostStatus) : undefined;

  const items = state.communityPosts.filter((post) => {
    if (zone && post.zone !== zone) {
      return false;
    }

    if (status && post.status !== status) {
      return false;
    }

    return true;
  });

  res.json({ items });
});

router.get('/posts/:id', async (req, res) => {
  const state = await getState();
  const item = state.communityPosts.find((post) => post.id === req.params.id);
  if (!item) {
    res.status(404).json({ error: '未找到帖子' });
    return;
  }

  res.json({ item });
});

router.post('/posts', async (req, res) => {
  const parsed = createPostSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: '请补充完整的帖子信息', details: parsed.error.flatten() });
    return;
  }

  let created: CommunityPost | null = null;

  await updateState((current) => {
    created = {
      id: createId('community'),
      zone: parsed.data.zone,
      title: parsed.data.title.trim(),
      summary: parsed.data.summary.trim(),
      content: parsed.data.content.trim(),
      author: parsed.data.author?.trim() || '我的发布',
      location: parsed.data.location.trim(),
      createdAt: new Date().toISOString(),
      status: '待审核',
      verified: false,
      likes: 0,
      comments: 0,
      contactHint: parsed.data.contactHint.trim(),
    };

    return {
      ...current,
      communityPosts: [created, ...current.communityPosts].slice(0, 80),
    };
  });

  res.status(201).json({ item: created });
});

router.post('/posts/:id/moderate', async (req, res) => {
  const parsed = moderateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: '请提供有效的审核参数', details: parsed.error.flatten() });
    return;
  }

  let updated: CommunityPost | null = null;

  await updateState((current) => ({
    ...current,
    communityPosts: current.communityPosts.map((post) => {
      if (post.id !== req.params.id) {
        return post;
      }

      updated = {
        ...post,
        status: parsed.data.status,
        verified: parsed.data.verified ?? post.verified,
      };

      return updated;
    }),
  }));

  if (!updated) {
    res.status(404).json({ error: '未找到帖子' });
    return;
  }

  res.json({ item: updated });
});

export default router;
