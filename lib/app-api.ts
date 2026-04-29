import type {
  ReadingWishlistEntry,
  StudySession,
} from '@/components/StudyDataProvider';
import type { CommunityPost } from '@/data/community-templates';
import type { ReadingBook } from '@/data/reading-templates';
import type { StudyTemplate } from '@/data/study-templates';
import { apiGet, apiPost } from '@/lib/api';

export type BackendHealth = {
  ok: boolean;
  service: string;
  port: number;
  storage?: string;
  counts: {
    studySessions: number;
    wrongBookEntries: number;
    readingBooks: number;
    communityPosts: number;
    studyUploads?: number;
  };
};

export type GrowthSummary = {
  study: {
    sessionCount: number;
    wrongBookCount: number;
    latestSession: StudySession | null;
  };
  reading: {
    bookCount: number;
    favoriteCount: number;
    recentCount: number;
    wishlistCount: number;
  };
  community: {
    postCount: number;
    pendingCount: number;
    verifiedCount: number;
  };
};

export type FreePromiseConfig = {
  principles: string[];
  boundaries: string[];
  support: string[];
};

export type FamilyProfile = {
  familyName: string;
  childName: string;
  childGrade: string;
  city: string;
  readingGoalMinutes: number;
  homeworkReminderTime: string;
  readingReminderTime: string;
  parentModeEnabled: boolean;
  communityEnabled: boolean;
  weeklySummaryEnabled: boolean;
  quietHoursEnabled: boolean;
  quietHoursRange: string;
};

export type StudyUploadRecord = {
  id: string;
  filename: string;
  mimeType: string;
  sizeBytes: number;
  localPath: string;
  publicPath: string;
  source: string;
  recognizedQuestion?: string;
  createdAt: string;
};

export type StudyExplainResponse = {
  recognizedQuestion: string;
  template: StudyTemplate;
  message: string;
};

export type OcrRuntimeStatus = {
  configuredProvider: 'local' | 'openai';
  activeProvider: string;
  ready: boolean;
  fallbackEnabled: boolean;
  model?: string;
  note: string;
};

export type ReadinessTask = {
  id: string;
  title: string;
  description: string;
  owner: 'you' | 'codex' | 'shared';
  status: 'ready' | 'pending' | 'in-progress';
  actionHint: string;
};

export type ProjectReadinessResponse = {
  generatedAt: string;
  project: {
    name: string;
    positioning: string;
  };
  ocr: OcrRuntimeStatus;
  summary: {
    ready: number;
    inProgress: number;
    pending: number;
    youPending: number;
    codexPending: number;
    sharedPending: number;
  };
  nextRecommendedAction: string;
  tasks: ReadinessTask[];
};

export type StudyRecognizeResponse = {
  recognizedQuestion: string;
  template: StudyTemplate;
  image: StudyUploadRecord | null;
  ocrProvider: string;
  ocrFallbackUsed: boolean;
  message: string;
};

export type AdminOverviewResponse = {
  ocr: OcrRuntimeStatus;
  storage: {
    engine: string;
    databaseFile: string;
    legacyJsonFile: string;
    uploadsDir: string;
  };
  counts: {
    studySessions: number;
    wrongBookEntries: number;
    readingBooks: number;
    wishlistEntries: number;
    communityPosts: number;
    pendingPosts: number;
    studyUploads: number;
  };
  pendingPosts: CommunityPost[];
  recentWishlist: ReadingWishlistEntry[];
  recentUploads: StudyUploadRecord[];
};

export async function fetchBackendHealth() {
  return apiGet<BackendHealth>('/health');
}

export async function fetchGrowthSummary() {
  return apiGet<GrowthSummary>('/api/growth/summary');
}

export async function fetchFreePromise() {
  return apiGet<FreePromiseConfig>('/api/config/free-promise');
}

export async function fetchProjectReadiness() {
  return apiGet<ProjectReadinessResponse>('/api/config/readiness');
}

export async function fetchCommunityPost(id: string) {
  const response = await apiGet<{ item: CommunityPost }>(`/api/community/posts/${id}`);
  return response.item;
}

export async function fetchReadingBook(id: string) {
  const response = await apiGet<{ item: ReadingBook }>(`/api/reading/books/${id}`);
  return response.item;
}

export async function recognizeStudyCapture(input: {
  templateId?: string;
  subject?: '数学' | '语文' | '英语';
  questionText?: string;
  imageBase64?: string;
  filename?: string;
  mimeType?: string;
  source?: 'camera' | 'library' | 'web';
}) {
  return apiPost<StudyRecognizeResponse>('/api/study/recognize', input);
}

export async function fetchStudyExplain(input: {
  templateId?: string;
  questionText?: string;
  imageUri?: string;
}) {
  return apiPost<StudyExplainResponse>('/api/study/explain', input);
}

export async function fetchReadingWishlist() {
  const response = await apiGet<{ items: ReadingWishlistEntry[] }>('/api/reading/wishlist');
  return response.items;
}

export async function fetchFamilyProfile() {
  const response = await apiGet<{ item?: FamilyProfile }>('/api/profile');
  if (!response.item) {
    throw new Error('Family profile missing from backend response');
  }

  return response.item;
}

export async function saveFamilyProfile(input: FamilyProfile) {
  const response = await apiPost<{ item: FamilyProfile }>('/api/profile', input);
  return response.item;
}

export async function resetFamilyProfile() {
  const response = await apiPost<{ state: { familyProfile: FamilyProfile } }>('/api/dev/reset', {
    scope: 'profile',
  });
  return response.state.familyProfile;
}

export async function fetchAdminOverview(limit = 6) {
  return apiGet<AdminOverviewResponse>(`/api/admin/overview?limit=${limit}`);
}
