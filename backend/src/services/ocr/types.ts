import type { StudySubject } from '../../types.js';

export type OcrSource = 'camera' | 'library' | 'web';
export type ConfiguredOcrProvider = 'local' | 'openai';
export type OcrProviderName = 'local-placeholder' | 'openai-vision';

export type OcrRecognitionInput = {
  imageBase64?: string;
  filename?: string;
  mimeType?: string;
  questionText?: string;
  fallbackQuestion: string;
  source: OcrSource;
  hintSubject?: StudySubject;
};

export type OcrRecognitionResult = {
  provider: OcrProviderName;
  recognizedQuestion: string;
  detectedSubject?: StudySubject;
  confidence: number;
  usedFallback: boolean;
  message: string;
};

export type OcrRuntimeStatus = {
  configuredProvider: ConfiguredOcrProvider;
  activeProvider: OcrProviderName;
  ready: boolean;
  fallbackEnabled: boolean;
  model?: string;
  note: string;
};
