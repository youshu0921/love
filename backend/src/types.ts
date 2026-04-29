export type StudySubject = '数学' | '语文' | '英语';
export type CommunityZone = '求助' | '资助' | '交流';
export type CommunityPostStatus = '已通过' | '待审核';
export type ReadingAgeGroup = '3-6 岁' | '6-9 岁' | '9-12 岁' | '家庭共读';
export type ReadingCategory =
  | '绘本'
  | '桥梁书'
  | '科普'
  | '名著'
  | '历史'
  | '家庭教育';

export type StudyTemplate = {
  id: string;
  subject: StudySubject;
  title: string;
  questionText: string;
  tags: string[];
  coreIdea: string;
  explanationSteps: string[];
  knowledgePoints: string[];
  practiceQuestion: string;
  practiceAnswer: string;
  weakPoint: string;
  summary: string;
  reviewPlan: string;
};

export type StudySession = {
  id: string;
  templateId: string;
  subject: StudySubject;
  title: string;
  questionText: string;
  imageUri?: string;
  createdAt: string;
};

export type WrongBookEntry = {
  id: string;
  templateId: string;
  subject: StudySubject;
  title: string;
  questionText: string;
  weakPoint: string;
  summary: string;
  reviewPlan: string;
  knowledgePoints: string[];
  imageUri?: string;
  createdAt: string;
};

export type StudyUpload = {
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

export type ReadingBook = {
  id: string;
  title: string;
  author: string;
  ageGroup: ReadingAgeGroup;
  category: ReadingCategory;
  description: string;
  highlight: string;
  sourceLabel: string;
  isPublicResource: boolean;
  tags: string[];
  guide: string[];
};

export type ReadingWishlistEntry = {
  id: string;
  text: string;
  createdAt: string;
};

export type CommunityPost = {
  id: string;
  zone: CommunityZone;
  title: string;
  summary: string;
  content: string;
  author: string;
  location: string;
  createdAt: string;
  status: CommunityPostStatus;
  verified: boolean;
  likes: number;
  comments: number;
  contactHint: string;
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

export type AppState = {
  studyTemplates: StudyTemplate[];
  studySessions: StudySession[];
  wrongBookEntries: WrongBookEntry[];
  readingBooks: ReadingBook[];
  favoriteBookIds: string[];
  recentReadingBookIds: string[];
  wishlistEntries: ReadingWishlistEntry[];
  communityPosts: CommunityPost[];
  familyProfile: FamilyProfile;
  freePromise: {
    principles: string[];
    boundaries: string[];
    support: string[];
  };
};
