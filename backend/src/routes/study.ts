import { Router } from 'express';
import { z } from 'zod';

import {
  createStudyUpload,
  getState,
  updateState,
  updateStudyUploadRecognition,
} from '../lib/store.js';
import { recognizeHomeworkImage } from '../services/ocr/index.js';
import type { StudySession, StudySubject, WrongBookEntry } from '../types.js';

const router = Router();

const studySubjectSchema = z.enum(['数学', '语文', '英语']);

const explainSchema = z.object({
  templateId: z.string().optional(),
  subject: studySubjectSchema.optional(),
  questionText: z.string().optional(),
  imageUri: z.string().optional(),
});

const recognizeSchema = z.object({
  templateId: z.string().optional(),
  subject: studySubjectSchema.optional(),
  questionText: z.string().optional(),
  imageBase64: z.string().min(20).optional(),
  filename: z.string().optional(),
  mimeType: z.string().optional(),
  source: z.enum(['camera', 'library', 'web']).default('library'),
});

const createSessionSchema = z.object({
  templateId: z.string(),
  imageUri: z.string().optional(),
});

const createWrongBookSchema = z.object({
  templateId: z.string(),
  imageUri: z.string().optional(),
});

function createId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function pickTemplate(
  templates: Awaited<ReturnType<typeof getState>>['studyTemplates'],
  input: { templateId?: string; subject?: StudySubject; questionText?: string },
) {
  if (input.templateId) {
    const byId = templates.find((item) => item.id === input.templateId);
    if (byId) {
      return byId;
    }
  }

  if (input.subject) {
    const bySubject = templates.find((item) => item.subject === input.subject);
    if (bySubject) {
      return bySubject;
    }
  }

  const normalizedQuestion = input.questionText?.toLowerCase() ?? '';
  if (normalizedQuestion.includes('usually')) {
    return templates.find((item) => item.subject === '英语') ?? templates[0];
  }

  if (input.questionText?.includes('短文')) {
    return templates.find((item) => item.subject === '语文') ?? templates[0];
  }

  return templates[0];
}

router.get('/templates', async (_req, res) => {
  const state = await getState();
  res.json({ items: state.studyTemplates });
});

router.post('/recognize', async (req, res) => {
  const parsed = recognizeSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: '请提供有效的识题参数', details: parsed.error.flatten() });
    return;
  }

  const state = await getState();
  const fallbackTemplate = pickTemplate(state.studyTemplates, parsed.data);

  let image: Awaited<ReturnType<typeof createStudyUpload>> | null = null;

  if (parsed.data.imageBase64) {
    image = await createStudyUpload({
      base64Data: parsed.data.imageBase64,
      filename: parsed.data.filename,
      mimeType: parsed.data.mimeType,
      source: parsed.data.source,
    });
  }

  const ocrResult = await recognizeHomeworkImage({
    questionText: parsed.data.questionText,
    imageBase64: parsed.data.imageBase64,
    filename: parsed.data.filename,
    mimeType: parsed.data.mimeType,
    fallbackQuestion: fallbackTemplate.questionText,
    source: parsed.data.source,
    hintSubject: parsed.data.subject,
  });

  const template = pickTemplate(state.studyTemplates, {
    templateId: parsed.data.templateId,
    subject: ocrResult.detectedSubject ?? parsed.data.subject,
    questionText: ocrResult.recognizedQuestion,
  });

  if (image) {
    await updateStudyUploadRecognition(image.id, ocrResult.recognizedQuestion);
  }

  res.json({
    recognizedQuestion: ocrResult.recognizedQuestion,
    template,
    image,
    ocrProvider: ocrResult.provider,
    ocrFallbackUsed: ocrResult.usedFallback,
    message: ocrResult.message,
  });
});

router.post('/explain', async (req, res) => {
  const parsed = explainSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: '请求参数不完整', details: parsed.error.flatten() });
    return;
  }

  const state = await getState();
  const template = pickTemplate(state.studyTemplates, parsed.data);

  res.json({
    recognizedQuestion: parsed.data.questionText ?? template.questionText,
    template,
    message: '当前先返回模板化讲解，后面会把这条链路继续替换成正式的 AI 解题与讲题服务。',
  });
});

router.get('/sessions', async (_req, res) => {
  const state = await getState();
  res.json({ items: state.studySessions });
});

router.post('/sessions', async (req, res) => {
  const parsed = createSessionSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: '请提供有效的 templateId', details: parsed.error.flatten() });
    return;
  }

  const state = await getState();
  const template = state.studyTemplates.find((item) => item.id === parsed.data.templateId);
  if (!template) {
    res.status(404).json({ error: '未找到对应的讲题模板' });
    return;
  }

  let created: StudySession | null = null;

  await updateState((current) => {
    created = {
      id: createId('session'),
      templateId: template.id,
      subject: template.subject,
      title: template.title,
      questionText: template.questionText,
      imageUri: parsed.data.imageUri,
      createdAt: new Date().toISOString(),
    };

    return {
      ...current,
      studySessions: [created, ...current.studySessions].slice(0, 30),
    };
  });

  res.status(201).json({ item: created });
});

router.get('/wrong-book', async (_req, res) => {
  const state = await getState();
  res.json({ items: state.wrongBookEntries });
});

router.post('/wrong-book', async (req, res) => {
  const parsed = createWrongBookSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: '请提供有效的 templateId', details: parsed.error.flatten() });
    return;
  }

  const state = await getState();
  const template = state.studyTemplates.find((item) => item.id === parsed.data.templateId);
  if (!template) {
    res.status(404).json({ error: '未找到对应的错题模板' });
    return;
  }

  let created: WrongBookEntry | null = null;

  await updateState((current) => {
    created = {
      id: createId('wrong'),
      templateId: template.id,
      subject: template.subject,
      title: template.title,
      questionText: template.questionText,
      weakPoint: template.weakPoint,
      summary: template.summary,
      reviewPlan: template.reviewPlan,
      knowledgePoints: template.knowledgePoints,
      imageUri: parsed.data.imageUri,
      createdAt: new Date().toISOString(),
    };

    return {
      ...current,
      wrongBookEntries: [created, ...current.wrongBookEntries].slice(0, 50),
    };
  });

  res.status(201).json({ item: created });
});

export default router;
