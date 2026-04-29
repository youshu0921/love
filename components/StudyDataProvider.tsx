import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, type ReactNode, useContext, useEffect, useMemo, useState } from 'react';

import {
  communitySeedPosts,
  type CommunityPost,
  type CommunityZone,
} from '@/data/community-templates';
import {
  readingBooks as defaultReadingBooks,
  readingWishSuggestions,
  type ReadingBook,
} from '@/data/reading-templates';
import {
  studyTemplates,
  type StudySubject,
  type StudyTemplate,
} from '@/data/study-templates';
import { apiDelete, apiGet, apiPost } from '@/lib/api';

const STORAGE_KEY = 'family-growth-app.study-data.v2';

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

export type CommunityPostDraft = {
  zone: CommunityZone;
  title: string;
  summary: string;
  content: string;
  location: string;
  contactHint: string;
};

export type ReadingWishlistEntry = {
  id: string;
  text: string;
  createdAt: string;
};

type StoreSnapshot = {
  sessions: StudySession[];
  wrongBookEntries: WrongBookEntry[];
  communityPosts: CommunityPost[];
  readingBooks: ReadingBook[];
  favoriteBookIds: string[];
  recentReadingBookIds: string[];
  wishlistEntries: ReadingWishlistEntry[];
};

type StudyStore = StoreSnapshot & {
  hydrated: boolean;
  recordSession: (template: StudyTemplate, imageUri?: string) => Promise<StudySession>;
  saveWrongBookEntry: (template: StudyTemplate, imageUri?: string) => Promise<WrongBookEntry>;
  createCommunityPost: (draft: CommunityPostDraft) => Promise<CommunityPost>;
  refreshFromBackend: () => Promise<void>;
  toggleFavoriteBook: (bookId: string) => Promise<void>;
  markBookOpened: (bookId: string) => Promise<void>;
  addWishlistEntry: (text: string) => Promise<ReadingWishlistEntry | null>;
  removeWishlistEntry: (entryId: string) => Promise<void>;
  resetStudyData: () => Promise<void>;
  resetCommunityData: () => Promise<void>;
  resetReadingData: () => Promise<void>;
};

type PersistedStudyStore = StoreSnapshot;

type BootstrapResponse = {
  studyTemplates?: StudyTemplate[];
  freePromise?: unknown;
} & StoreSnapshot;

type ResetResponse = {
  ok: boolean;
  scope: 'all' | 'study' | 'reading' | 'community';
  state: BootstrapResponse;
};

const defaultWrongBookEntries: WrongBookEntry[] = studyTemplates.map((template, index) => ({
  id: `seed-wrong-${template.id}`,
  templateId: template.id,
  subject: template.subject,
  title: template.title,
  questionText: template.questionText,
  weakPoint: template.weakPoint,
  summary: template.summary,
  reviewPlan: template.reviewPlan,
  knowledgePoints: template.knowledgePoints,
  createdAt: new Date(Date.now() - (index + 1) * 86400000).toISOString(),
}));

const defaultSessions: StudySession[] = studyTemplates.map((template, index) => ({
  id: `seed-session-${template.id}`,
  templateId: template.id,
  subject: template.subject,
  title: template.title,
  questionText: template.questionText,
  createdAt: new Date(Date.now() - index * 43200000).toISOString(),
}));

const defaultFavoriteBookIds = [defaultReadingBooks[0]?.id, defaultReadingBooks[3]?.id].filter(Boolean) as string[];
const defaultRecentReadingBookIds = [defaultReadingBooks[1]?.id, defaultReadingBooks[0]?.id, defaultReadingBooks[4]?.id].filter(
  Boolean,
) as string[];
const defaultWishlistEntries: ReadingWishlistEntry[] = readingWishSuggestions.map((item, index) => ({
  id: `seed-wish-${index + 1}`,
  text: item,
  createdAt: new Date(Date.now() - index * 3600000).toISOString(),
}));

const defaultSnapshot: StoreSnapshot = {
  sessions: defaultSessions,
  wrongBookEntries: defaultWrongBookEntries,
  communityPosts: communitySeedPosts,
  readingBooks: defaultReadingBooks,
  favoriteBookIds: defaultFavoriteBookIds,
  recentReadingBookIds: defaultRecentReadingBookIds,
  wishlistEntries: defaultWishlistEntries,
};

const initialValue: StudyStore = {
  ...defaultSnapshot,
  hydrated: false,
  recordSession: async () => {
    throw new Error('recordSession can only be used inside StudyDataProvider');
  },
  saveWrongBookEntry: async () => {
    throw new Error('saveWrongBookEntry can only be used inside StudyDataProvider');
  },
  createCommunityPost: async () => {
    throw new Error('createCommunityPost can only be used inside StudyDataProvider');
  },
  refreshFromBackend: async () => {
    throw new Error('refreshFromBackend can only be used inside StudyDataProvider');
  },
  toggleFavoriteBook: async () => {
    throw new Error('toggleFavoriteBook can only be used inside StudyDataProvider');
  },
  markBookOpened: async () => {
    throw new Error('markBookOpened can only be used inside StudyDataProvider');
  },
  addWishlistEntry: async () => {
    throw new Error('addWishlistEntry can only be used inside StudyDataProvider');
  },
  removeWishlistEntry: async () => {
    throw new Error('removeWishlistEntry can only be used inside StudyDataProvider');
  },
  resetStudyData: async () => {
    throw new Error('resetStudyData can only be used inside StudyDataProvider');
  },
  resetCommunityData: async () => {
    throw new Error('resetCommunityData can only be used inside StudyDataProvider');
  },
  resetReadingData: async () => {
    throw new Error('resetReadingData can only be used inside StudyDataProvider');
  },
};

const StudyDataContext = createContext<StudyStore>(initialValue);

function createId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function getPersistableImageUri(uri?: string) {
  if (!uri || uri.startsWith('blob:')) {
    return undefined;
  }

  return uri;
}

function normalizeSnapshot(input?: Partial<PersistedStudyStore> | null): StoreSnapshot {
  return {
    sessions: input?.sessions?.length ? input.sessions : defaultSessions,
    wrongBookEntries: input?.wrongBookEntries?.length ? input.wrongBookEntries : defaultWrongBookEntries,
    communityPosts: input?.communityPosts?.length ? input.communityPosts : communitySeedPosts,
    readingBooks: input?.readingBooks?.length ? input.readingBooks : defaultReadingBooks,
    favoriteBookIds: input?.favoriteBookIds?.length ? input.favoriteBookIds : defaultFavoriteBookIds,
    recentReadingBookIds: input?.recentReadingBookIds?.length
      ? input.recentReadingBookIds
      : defaultRecentReadingBookIds,
    wishlistEntries: input?.wishlistEntries?.length ? input.wishlistEntries : defaultWishlistEntries,
  };
}

function createPersistedSnapshot(snapshot: StoreSnapshot): PersistedStudyStore {
  return {
    sessions: snapshot.sessions.map((item) => ({
      ...item,
      imageUri: getPersistableImageUri(item.imageUri),
    })),
    wrongBookEntries: snapshot.wrongBookEntries.map((item) => ({
      ...item,
      imageUri: getPersistableImageUri(item.imageUri),
    })),
    communityPosts: snapshot.communityPosts,
    readingBooks: snapshot.readingBooks,
    favoriteBookIds: snapshot.favoriteBookIds,
    recentReadingBookIds: snapshot.recentReadingBookIds,
    wishlistEntries: snapshot.wishlistEntries,
  };
}

function prependUniqueById<T extends { id: string }>(items: T[], next: T, limit: number) {
  return [next, ...items.filter((item) => item.id !== next.id)].slice(0, limit);
}

export function StudyDataProvider({ children }: { children: ReactNode }) {
  const [sessions, setSessions] = useState<StudySession[]>(defaultSnapshot.sessions);
  const [wrongBookEntries, setWrongBookEntries] = useState<WrongBookEntry[]>(defaultSnapshot.wrongBookEntries);
  const [communityPosts, setCommunityPosts] = useState<CommunityPost[]>(defaultSnapshot.communityPosts);
  const [readingBooks, setReadingBooks] = useState<ReadingBook[]>(defaultSnapshot.readingBooks);
  const [favoriteBookIds, setFavoriteBookIds] = useState<string[]>(defaultSnapshot.favoriteBookIds);
  const [recentReadingBookIds, setRecentReadingBookIds] = useState<string[]>(defaultSnapshot.recentReadingBookIds);
  const [wishlistEntries, setWishlistEntries] = useState<ReadingWishlistEntry[]>(defaultSnapshot.wishlistEntries);
  const [hydrated, setHydrated] = useState(false);

  const applySnapshot = (snapshot: Partial<StoreSnapshot> | BootstrapResponse) => {
    const normalized = normalizeSnapshot(snapshot);
    setSessions(normalized.sessions);
    setWrongBookEntries(normalized.wrongBookEntries);
    setCommunityPosts(normalized.communityPosts);
    setReadingBooks(normalized.readingBooks);
    setFavoriteBookIds(normalized.favoriteBookIds);
    setRecentReadingBookIds(normalized.recentReadingBookIds);
    setWishlistEntries(normalized.wishlistEntries);
  };

  const currentSnapshot: StoreSnapshot = {
    sessions,
    wrongBookEntries,
    communityPosts,
    readingBooks,
    favoriteBookIds,
    recentReadingBookIds,
    wishlistEntries,
  };

  useEffect(() => {
    let isMounted = true;

    async function load() {
      try {
        const bootstrap = await apiGet<BootstrapResponse>('/api/bootstrap');
        if (!isMounted) {
          return;
        }

        applySnapshot(bootstrap);
      } catch {
        try {
          const stored = await AsyncStorage.getItem(STORAGE_KEY);
          if (!stored || !isMounted) {
            return;
          }

          const parsed = JSON.parse(stored) as PersistedStudyStore;
          applySnapshot(parsed);
        } catch {
          if (isMounted) {
            applySnapshot(defaultSnapshot);
          }
        }
      } finally {
        if (isMounted) {
          setHydrated(true);
        }
      }
    }

    void load();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) {
      return;
    }

    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(createPersistedSnapshot(currentSnapshot))).catch(() => {
      // Ignore storage errors in the prototype.
    });
  }, [communityPosts, favoriteBookIds, hydrated, readingBooks, recentReadingBookIds, sessions, wishlistEntries, wrongBookEntries]);

  const value = useMemo<StudyStore>(
    () => ({
      ...currentSnapshot,
      hydrated,
      recordSession: async (template, imageUri) => {
        try {
          const response = await apiPost<{ item: StudySession }>('/api/study/sessions', {
            templateId: template.id,
            imageUri: getPersistableImageUri(imageUri),
          });

          setSessions((current) => prependUniqueById(current, response.item, 30));
          return response.item;
        } catch {
          const fallback: StudySession = {
            id: createId('session'),
            templateId: template.id,
            subject: template.subject,
            title: template.title,
            questionText: template.questionText,
            imageUri,
            createdAt: new Date().toISOString(),
          };

          setSessions((current) => prependUniqueById(current, fallback, 30));
          return fallback;
        }
      },
      saveWrongBookEntry: async (template, imageUri) => {
        try {
          const response = await apiPost<{ item: WrongBookEntry }>('/api/study/wrong-book', {
            templateId: template.id,
            imageUri: getPersistableImageUri(imageUri),
          });

          setWrongBookEntries((current) => prependUniqueById(current, response.item, 50));
          return response.item;
        } catch {
          const fallback: WrongBookEntry = {
            id: createId('wrong'),
            templateId: template.id,
            subject: template.subject,
            title: template.title,
            questionText: template.questionText,
            weakPoint: template.weakPoint,
            summary: template.summary,
            reviewPlan: template.reviewPlan,
            knowledgePoints: template.knowledgePoints,
            imageUri,
            createdAt: new Date().toISOString(),
          };

          setWrongBookEntries((current) => prependUniqueById(current, fallback, 50));
          return fallback;
        }
      },
      createCommunityPost: async (draft) => {
        try {
          const response = await apiPost<{ item: CommunityPost }>('/api/community/posts', {
            ...draft,
            author: '我的发布',
          });

          setCommunityPosts((current) => prependUniqueById(current, response.item, 80));
          return response.item;
        } catch {
          const fallback: CommunityPost = {
            id: createId('community'),
            zone: draft.zone,
            title: draft.title,
            summary: draft.summary,
            content: draft.content,
            location: draft.location,
            author: '我的发布',
            createdAt: new Date().toISOString(),
            status: '待审核',
            verified: false,
            likes: 0,
            comments: 0,
            contactHint: draft.contactHint,
          };

          setCommunityPosts((current) => prependUniqueById(current, fallback, 80));
          return fallback;
        }
      },
      refreshFromBackend: async () => {
        const bootstrap = await apiGet<BootstrapResponse>('/api/bootstrap');
        applySnapshot(bootstrap);
      },
      toggleFavoriteBook: async (bookId) => {
        try {
          const response = await apiPost<{ favoriteBookIds: string[] }>(`/api/reading/favorites/${bookId}/toggle`);
          setFavoriteBookIds(response.favoriteBookIds);
          return;
        } catch {
          setFavoriteBookIds((current) =>
            current.includes(bookId) ? current.filter((item) => item !== bookId) : [bookId, ...current],
          );
        }
      },
      markBookOpened: async (bookId) => {
        try {
          const response = await apiPost<{ recentReadingBookIds: string[] }>(`/api/reading/recent/${bookId}`);
          setRecentReadingBookIds(response.recentReadingBookIds);
          return;
        } catch {
          setRecentReadingBookIds((current) => [bookId, ...current.filter((item) => item !== bookId)].slice(0, 10));
        }
      },
      addWishlistEntry: async (text) => {
        const trimmed = text.trim();
        if (!trimmed) {
          return null;
        }

        try {
          const response = await apiPost<{ item: ReadingWishlistEntry }>('/api/reading/wishlist', {
            text: trimmed,
          });

          setWishlistEntries((current) => prependUniqueById(current, response.item, 20));
          return response.item;
        } catch {
          const fallback: ReadingWishlistEntry = {
            id: createId('wishlist'),
            text: trimmed,
            createdAt: new Date().toISOString(),
          };

          setWishlistEntries((current) => prependUniqueById(current, fallback, 20));
          return fallback;
        }
      },
      removeWishlistEntry: async (entryId) => {
        let previousEntries: ReadingWishlistEntry[] = [];

        setWishlistEntries((current) => {
          previousEntries = current;
          return current.filter((item) => item.id !== entryId);
        });

        try {
          await apiDelete(`/api/reading/wishlist/${entryId}`);
        } catch {
          setWishlistEntries(previousEntries);
        }
      },
      resetStudyData: async () => {
        try {
          const response = await apiPost<ResetResponse>('/api/dev/reset', { scope: 'study' });
          applySnapshot(response.state);
          return;
        } catch {
          setSessions(defaultSessions);
          setWrongBookEntries(defaultWrongBookEntries);
        }
      },
      resetCommunityData: async () => {
        try {
          const response = await apiPost<ResetResponse>('/api/dev/reset', { scope: 'community' });
          applySnapshot(response.state);
          return;
        } catch {
          setCommunityPosts(communitySeedPosts);
        }
      },
      resetReadingData: async () => {
        try {
          const response = await apiPost<ResetResponse>('/api/dev/reset', { scope: 'reading' });
          applySnapshot(response.state);
          return;
        } catch {
          setReadingBooks(defaultReadingBooks);
          setFavoriteBookIds(defaultFavoriteBookIds);
          setRecentReadingBookIds(defaultRecentReadingBookIds);
          setWishlistEntries(defaultWishlistEntries);
        }
      },
    }),
    [
      communityPosts,
      currentSnapshot,
      favoriteBookIds,
      hydrated,
      readingBooks,
      recentReadingBookIds,
      sessions,
      wishlistEntries,
      wrongBookEntries,
    ],
  );

  return <StudyDataContext.Provider value={value}>{children}</StudyDataContext.Provider>;
}

export function useStudyData() {
  return useContext(StudyDataContext);
}
