import { recognizeWithLocalPlaceholder } from './local-placeholder.js';
import { getOpenAiVisionStatus, recognizeWithOpenAiVision } from './openai-vision.js';
import type {
  ConfiguredOcrProvider,
  OcrRecognitionInput,
  OcrRecognitionResult,
  OcrRuntimeStatus,
} from './types.js';

function getConfiguredProvider(): ConfiguredOcrProvider {
  return process.env.OCR_PROVIDER?.trim().toLowerCase() === 'openai' ? 'openai' : 'local';
}

function formatErrorMessage(error: unknown) {
  if (error instanceof Error && error.message.trim()) {
    return error.message.trim();
  }

  return '未知错误';
}

export function getOcrRuntimeStatus(): OcrRuntimeStatus {
  if (getConfiguredProvider() === 'openai') {
    return getOpenAiVisionStatus();
  }

  return {
    configuredProvider: 'local',
    activeProvider: 'local-placeholder',
    ready: true,
    fallbackEnabled: true,
    note: '当前使用本地占位 OCR。图片会真实上传保存，后面只要补上正式服务配置就能平滑切换。',
  };
}

export async function recognizeHomeworkImage(
  input: OcrRecognitionInput,
): Promise<OcrRecognitionResult> {
  if (getConfiguredProvider() !== 'openai') {
    return recognizeWithLocalPlaceholder(input);
  }

  if (!input.imageBase64?.trim()) {
    return recognizeWithLocalPlaceholder(
      input,
      '当前请求没有携带图片，所以先沿用本地文本/模板兜底结果。',
    );
  }

  const runtimeStatus = getOpenAiVisionStatus();

  if (!runtimeStatus.ready) {
    return recognizeWithLocalPlaceholder(
      input,
      '已配置 OpenAI 模式，但当前缺少可用的 OPENAI_API_KEY，所以先自动回退到本地占位识别。',
    );
  }

  try {
    return await recognizeWithOpenAiVision(input);
  } catch (error) {
    const detail = formatErrorMessage(error);
    console.warn(`[ocr] OpenAI Vision failed, fallback to local placeholder: ${detail}`);

    return recognizeWithLocalPlaceholder(
      input,
      `OpenAI Vision 调用失败，已自动回退到本地占位识别。原因：${detail}`,
    );
  }
}

export type {
  ConfiguredOcrProvider,
  OcrProviderName,
  OcrRecognitionInput,
  OcrRecognitionResult,
  OcrRuntimeStatus,
} from './types.js';
