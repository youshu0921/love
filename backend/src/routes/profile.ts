import { Router } from 'express';
import { z } from 'zod';

import { getState, updateState } from '../lib/store.js';
import { defaultFamilyProfile } from '../seeds.js';
import type { FamilyProfile } from '../types.js';

const router = Router();

const profileSchema = z.object({
  familyName: z.string().min(2, 'familyName too short').max(24, 'familyName too long'),
  childName: z.string().min(1, 'childName required').max(16, 'childName too long'),
  childGrade: z.string().min(2, 'childGrade required').max(16, 'childGrade too long'),
  city: z.string().min(2, 'city required').max(24, 'city too long'),
  readingGoalMinutes: z.number().int().min(5).max(120),
  homeworkReminderTime: z.string().regex(/^\d{2}:\d{2}$/),
  readingReminderTime: z.string().regex(/^\d{2}:\d{2}$/),
  parentModeEnabled: z.boolean(),
  communityEnabled: z.boolean(),
  weeklySummaryEnabled: z.boolean(),
  quietHoursEnabled: z.boolean(),
  quietHoursRange: z.string().min(5).max(32),
});

router.get('/', async (_req, res) => {
  const state = await getState();
  res.json({ item: state.familyProfile ?? defaultFamilyProfile });
});

router.post('/', async (req, res) => {
  const parsed = profileSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid family profile', details: parsed.error.flatten() });
    return;
  }

  let updated: FamilyProfile = defaultFamilyProfile;

  await updateState((current) => {
    updated = {
      ...parsed.data,
      familyName: parsed.data.familyName.trim(),
      childName: parsed.data.childName.trim(),
      childGrade: parsed.data.childGrade.trim(),
      city: parsed.data.city.trim(),
      quietHoursRange: parsed.data.quietHoursRange.trim(),
    };

    return {
      ...current,
      familyProfile: updated,
    };
  });

  res.json({ item: updated });
});

export default router;
