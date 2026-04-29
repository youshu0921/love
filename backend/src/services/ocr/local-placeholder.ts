import type { OcrRecognitionInput, OcrRecognitionResult } from './types.js';

function createRecognizedQuestion(input: {
  questionText?: string;
  fallbackQuestion: string;
  source: OcrRecognitionInput['source'];
}) {
  if (input.questionText?.trim()) {
    return input.questionText.trim();
  }

  if (input.source === 'camera') {
    return `${input.fallbackQuestion}（拍照识别占位结果）`;
  }

  if (input.source === 'web') {
    return `${input.fallbackQuestion}（网页上传识别占位结果）`;
  }

  return `${input.fallbackQuestion}（相册识别占位结果）`;
}

function buildFallbackMessage(source: OcrRecognitionInput['source']) {
  switch (source) {
    case 'camera':
      return '当前先走本地 OCR 兜底模式，但拍题图片已经真实保存到后端，后面填入正式 OCR key 后就能直接切换。';
    case 'web':
      return '当前先走本地 OCR 兜底模式，但网页上传的图片已经真实保存到后端，方便后面平滑切换到正式 OCR 服务。';
    case 'library':
    default:
      return '当前先走本地 OCR 兜底模式，但相册图片已经真实保存到后端，后面可以无缝替换成正式 OCR 服务。';
  }
}

export function recognizeWithLocalPlaceholder(
  input: OcrRecognitionInput,
  reason?: string,
): OcrRecognitionResult {
  const recognizedQuestion = createRecognizedQuestion({
    questionText: input.questionText,
    fallbackQuestion: input.fallbackQuestion,
    source: input.source,
  });

  return {
    provider: 'local-placeholder',
    recognizedQuestion,
    detectedSubject: input.hintSubject,
    confidence: input.questionText?.trim() ? 0.95 : 0.24,
    usedFallback: true,
    message: [buildFallbackMessage(input.source), reason].filter(Boolean).join(' '),
  };
}
