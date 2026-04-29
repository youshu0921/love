import { EnvHttpProxyAgent, ProxyAgent, fetch } from 'undici';
import { z } from 'zod';

import type { StudySubject } from '../../types.js';
import type { OcrRecognitionInput, OcrRecognitionResult, OcrRuntimeStatus } from './types.js';

const DEFAULT_OPENAI_BASE_URL = 'https://api.openai.com/v1';
const DEFAULT_OPENAI_MODEL = 'gpt-4.1-mini';
const DEFAULT_TIMEOUT_MS = 30000;

const structuredOcrSchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    hasQuestion: {
      type: 'boolean',
      description: 'Whether the image contains a readable homework question.',
    },
    questionText: {
      type: 'string',
      description:
        'The main homework question extracted from the image. Keep original language and wording. Do not solve it.',
    },
    subject: {
      type: 'string',
      enum: ['数学', '语文', '英语', 'unknown'],
      description: 'Best-guess school subject for the question.',
    },
    confidence: {
      type: 'number',
      minimum: 0,
      maximum: 1,
      description: 'Confidence score between 0 and 1 for the OCR extraction.',
    },
    note: {
      type: 'string',
      description: 'Short note about image quality or ambiguity. Empty string if unnecessary.',
    },
  },
  required: ['hasQuestion', 'questionText', 'subject', 'confidence', 'note'],
} as const;

const ocrPayloadSchema = z.object({
  hasQuestion: z.boolean(),
  questionText: z.string(),
  subject: z.enum(['数学', '语文', '英语', 'unknown']),
  confidence: z.number().min(0).max(1),
  note: z.string(),
});

type OpenAiResponsesApiResponse = {
  output_text?: string;
  error?: {
    message?: string;
  };
  output?: Array<{
    type?: string;
    content?: Array<{
      type?: string;
      text?: string;
    }>;
  }>;
};

function clampTimeout(value: number) {
  if (!Number.isFinite(value)) {
    return DEFAULT_TIMEOUT_MS;
  }

  return Math.min(120000, Math.max(5000, value));
}

function getOpenAiVisionConfig() {
  const apiKey = process.env.OPENAI_API_KEY?.trim();
  const baseUrl = (process.env.OPENAI_BASE_URL?.trim() || DEFAULT_OPENAI_BASE_URL).replace(
    /\/+$/,
    '',
  );
  const model = process.env.OPENAI_OCR_MODEL?.trim() || DEFAULT_OPENAI_MODEL;
  const timeoutMs = clampTimeout(Number(process.env.OPENAI_OCR_TIMEOUT_MS || DEFAULT_TIMEOUT_MS));
  const proxyUrl =
    process.env.OPENAI_HTTP_PROXY?.trim() ||
    process.env.HTTPS_PROXY?.trim() ||
    process.env.HTTP_PROXY?.trim() ||
    undefined;

  return {
    apiKey,
    baseUrl,
    model,
    timeoutMs,
    proxyUrl,
  };
}

function createProxyDispatcher(proxyUrl?: string) {
  if (proxyUrl) {
    return new ProxyAgent(proxyUrl);
  }

  if (
    process.env.HTTPS_PROXY?.trim() ||
    process.env.HTTP_PROXY?.trim() ||
    process.env.ALL_PROXY?.trim()
  ) {
    return new EnvHttpProxyAgent();
  }

  return undefined;
}

function normalizeBase64Data(value: string) {
  const cleaned = value.trim();
  const parts = cleaned.split(',');
  return parts.length > 1 ? parts.at(-1) ?? cleaned : cleaned;
}

function normalizeSubject(subject: '数学' | '语文' | '英语' | 'unknown'): StudySubject | undefined {
  if (subject === 'unknown') {
    return undefined;
  }

  return subject;
}

function extractOutputText(body: OpenAiResponsesApiResponse) {
  if (body.output_text?.trim()) {
    return body.output_text.trim();
  }

  for (const item of body.output ?? []) {
    for (const content of item.content ?? []) {
      if (content.type === 'output_text' && content.text?.trim()) {
        return content.text.trim();
      }
    }
  }

  throw new Error('OpenAI OCR did not return structured output text.');
}

function parseStructuredJson(text: string) {
  try {
    return JSON.parse(text) as unknown;
  } catch {
    const firstBrace = text.indexOf('{');
    const lastBrace = text.lastIndexOf('}');

    if (firstBrace === -1 || lastBrace === -1 || lastBrace <= firstBrace) {
      throw new Error('OpenAI OCR response was not valid JSON.');
    }

    return JSON.parse(text.slice(firstBrace, lastBrace + 1)) as unknown;
  }
}

function buildSystemPrompt() {
  return [
    '你是一个家庭教育 App 的 OCR 助手。',
    '你的任务只有识别作业题目，不要解题，不要补全，不要润色。',
    '如果图片里有多段文字，优先提取最像主要题干的那一段。',
    '如果图片模糊、遮挡、反光或根本没有题目，就明确返回 hasQuestion=false 和空 questionText。',
  ].join('');
}

function buildUserPrompt(input: OcrRecognitionInput) {
  const subjectHint = input.hintSubject ? `学科提示：${input.hintSubject}。` : '学科提示：无。';

  return [
    '请从这张作业图片中提取主要题目文本。',
    '只输出结构化 JSON。',
    '保持题目原语言。',
    '不要写答案，不要解释。',
    subjectHint,
  ].join('');
}

export function getOpenAiVisionStatus(): OcrRuntimeStatus {
  const config = getOpenAiVisionConfig();
  const ready = Boolean(config.apiKey);

  return {
    configuredProvider: 'openai',
    activeProvider: ready ? 'openai-vision' : 'local-placeholder',
    ready,
    fallbackEnabled: true,
    model: config.model,
    note: ready
      ? config.proxyUrl
        ? `OpenAI Vision OCR 已就绪，并会通过代理 ${config.proxyUrl} 访问外部接口。`
        : 'OpenAI Vision OCR 已就绪，识别时会优先走真实接口。'
      : '已配置为 OpenAI OCR，但当前未检测到 OPENAI_API_KEY，识别时会自动回退到本地占位模式。',
  };
}

export async function recognizeWithOpenAiVision(
  input: OcrRecognitionInput,
): Promise<OcrRecognitionResult> {
  const config = getOpenAiVisionConfig();

  if (!config.apiKey) {
    throw new Error('OPENAI_API_KEY is missing.');
  }

  if (!input.imageBase64?.trim()) {
    throw new Error('Image payload is required for OpenAI OCR.');
  }

  const imageBase64 = normalizeBase64Data(input.imageBase64);
  const mimeType = input.mimeType?.trim() || 'image/jpeg';
  const dispatcher = createProxyDispatcher(config.proxyUrl);
  const response = await fetch(`${config.baseUrl}/responses`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${config.apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: config.model,
      input: [
        {
          role: 'system',
          content: [
            {
              type: 'input_text',
              text: buildSystemPrompt(),
            },
          ],
        },
        {
          role: 'user',
          content: [
            {
              type: 'input_text',
              text: buildUserPrompt(input),
            },
            {
              type: 'input_image',
              image_url: `data:${mimeType};base64,${imageBase64}`,
              detail: 'high',
            },
          ],
        },
      ],
      text: {
        format: {
          type: 'json_schema',
          name: 'homework_ocr',
          strict: true,
          schema: structuredOcrSchema,
        },
      },
      max_output_tokens: 400,
    }),
    signal: AbortSignal.timeout(config.timeoutMs),
    dispatcher,
  });

  const body = (await response.json()) as OpenAiResponsesApiResponse;

  if (!response.ok) {
    throw new Error(body.error?.message || `OpenAI OCR request failed with status ${response.status}.`);
  }

  const parsed = ocrPayloadSchema.parse(parseStructuredJson(extractOutputText(body)));
  const recognizedQuestion = parsed.questionText.trim();

  if (!parsed.hasQuestion || !recognizedQuestion) {
    throw new Error(parsed.note || 'The image did not contain a readable homework question.');
  }

  const trailingNote = parsed.note ? ` 识别备注：${parsed.note}` : '';

  return {
    provider: 'openai-vision',
    recognizedQuestion,
    detectedSubject: normalizeSubject(parsed.subject),
    confidence: parsed.confidence,
    usedFallback: false,
    message: `已通过 OpenAI Vision 完成题目识别，后续讲题仍接当前本地模板链路，方便我们逐步打磨免费的产品体验。${trailingNote}`,
  };
}
