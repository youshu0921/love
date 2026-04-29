import Ionicons from '@expo/vector-icons/Ionicons';
import { Link, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { DetailScreen } from '@/components/DetailScreen';
import { SectionTitle } from '@/components/SectionTitle';
import { useStudyData } from '@/components/StudyDataProvider';
import { palette } from '@/constants/Colors';
import { fetchReadingBook } from '@/lib/app-api';
import type { ReadingBook } from '@/data/reading-templates';

export default function ReadingBookDetailScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { favoriteBookIds, markBookOpened, readingBooks, toggleFavoriteBook } = useStudyData();
  const [remoteBook, setRemoteBook] = useState<ReadingBook | null>(null);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState('');

  const localBook = useMemo(
    () => readingBooks.find((item) => item.id === id) ?? null,
    [id, readingBooks],
  );

  useEffect(() => {
    let isMounted = true;

    async function load() {
      if (!id) {
        return;
      }

      setLoading(true);

      try {
        const item = await fetchReadingBook(id);
        if (!isMounted) {
          return;
        }

        setRemoteBook(item);
        setNotice('');
      } catch {
        if (isMounted) {
          setNotice(localBook ? '当前展示的是本地同步图书详情。' : '这本书暂时没有从后端取到详情。');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    void load();

    return () => {
      isMounted = false;
    };
  }, [id, localBook]);

  const book = remoteBook ?? localBook;

  useEffect(() => {
    if (book) {
      void markBookOpened(book.id);
    }
  }, [book, markBookOpened]);

  if (!book) {
    return (
      <DetailScreen
        eyebrow="图书详情"
        title="这本书暂时没找到"
        subtitle="可能是演示数据被重置了，也可能是后端暂时还没返回这本书的信息。"
        accentColor={palette.orange}
        accentSoftColor={palette.orangeSoft}>
        <View style={styles.emptyCard}>
          {loading ? (
            <View style={styles.loadingRow}>
              <ActivityIndicator size="small" color={palette.orange} />
              <Text style={styles.loadingText}>正在从后端读取图书详情...</Text>
            </View>
          ) : (
            <Text style={styles.emptyText}>{notice || '回阅读馆看看最新书单。'}</Text>
          )}
        </View>
        <Link href="/reading" asChild>
          <Pressable style={styles.backButton}>
            <Text style={styles.backButtonText}>返回阅读馆</Text>
          </Pressable>
        </Link>
      </DetailScreen>
    );
  }

  const isFavorite = favoriteBookIds.includes(book.id);

  return (
    <DetailScreen
      eyebrow="图书详情"
      title={book.title}
      subtitle="这页现在会优先从后端拉单本图书详情，后面要接真正阅读器、版权来源和导读配置时会更顺。"
      accentColor={palette.orange}
      accentSoftColor={palette.orangeSoft}>
      <View style={styles.heroInfoCard}>
        <View style={styles.heroTop}>
          <Text style={styles.sourceText}>{book.sourceLabel}</Text>
          <View style={styles.sourceBadge}>
            <Ionicons
              name={remoteBook ? 'cloud-done-outline' : 'phone-portrait-outline'}
              size={14}
              color={palette.orange}
            />
            <Text style={styles.sourceBadgeText}>{remoteBook ? '后端详情' : '本地同步'}</Text>
          </View>
        </View>
        <Text style={styles.metaText}>
          {book.author} · {book.ageGroup} · {book.category}
        </Text>
        <Text style={styles.descriptionText}>{book.description}</Text>
        <Text style={styles.highlightText}>{book.highlight}</Text>
        <View style={styles.tagWrap}>
          {book.tags.map((tag) => (
            <View key={tag} style={styles.tag}>
              <Text style={styles.tagText}>{tag}</Text>
            </View>
          ))}
        </View>
        {notice ? <Text style={styles.noticeText}>{notice}</Text> : null}
      </View>

      <View style={styles.actionRow}>
        <Pressable style={styles.primaryButton} onPress={() => void toggleFavoriteBook(book.id)}>
          <Ionicons
            name={isFavorite ? 'heart' : 'heart-outline'}
            size={18}
            color={palette.paper}
          />
          <Text style={styles.primaryButtonText}>{isFavorite ? '取消收藏' : '加入收藏'}</Text>
        </Pressable>
        <Link href="/reading-shelf" asChild>
          <Pressable style={styles.secondaryButton}>
            <Ionicons name="library-outline" size={18} color={palette.orange} />
            <Text style={styles.secondaryButtonText}>我的书架</Text>
          </Pressable>
        </Link>
      </View>

      <View style={styles.infoCard}>
        <SectionTitle
          eyebrow="免费说明"
          title="阅读模块只展示可长期维护的合法免费内容"
          subtitle="如果以后接入更多内容来源，也要优先保证来源清楚、授权明确、适合长期开放。"
        />
        <Text style={styles.infoText}>
          {book.isPublicResource
            ? '这本书当前被标记为公开版权、合作授权或可合法展示的免费资源，适合放在免费阅读馆里长期保留。'
            : '这本书当前更偏向导读和书单展示，后面如果接完整阅读内容，还需要继续确认授权方式。'}
        </Text>
      </View>

      <View style={styles.infoCard}>
        <SectionTitle
          eyebrow="导读建议"
          title="先帮家长知道怎么读，往往比单纯给书更有价值"
          subtitle="这也是家庭阅读模块和普通书单页面最大的差别。"
        />
        <View style={styles.guideWrap}>
          {book.guide.map((item, index) => (
            <View key={item} style={styles.guideRow}>
              <View style={styles.guideBadge}>
                <Text style={styles.guideBadgeText}>{index + 1}</Text>
              </View>
              <Text style={styles.guideText}>{item}</Text>
            </View>
          ))}
        </View>
      </View>
    </DetailScreen>
  );
}

const styles = StyleSheet.create({
  backButton: {
    alignSelf: 'flex-start',
    borderRadius: 18,
    backgroundColor: palette.orange,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: palette.paper,
  },
  emptyCard: {
    backgroundColor: palette.paper,
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: palette.line,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 14,
    lineHeight: 22,
    color: palette.muted,
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  loadingText: {
    fontSize: 14,
    color: palette.muted,
  },
  heroInfoCard: {
    backgroundColor: palette.paper,
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: palette.line,
    marginBottom: 16,
    gap: 8,
  },
  heroTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  sourceText: {
    fontSize: 12,
    fontWeight: '800',
    color: palette.orange,
  },
  sourceBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: palette.orangeSoft,
  },
  sourceBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: palette.orange,
  },
  metaText: {
    fontSize: 13,
    color: palette.muted,
  },
  descriptionText: {
    fontSize: 14,
    lineHeight: 22,
    color: palette.ink,
  },
  highlightText: {
    fontSize: 14,
    fontWeight: '700',
    color: palette.ink,
  },
  tagWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 4,
  },
  tag: {
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: palette.orangeSoft,
  },
  tagText: {
    fontSize: 12,
    fontWeight: '700',
    color: palette.orange,
  },
  noticeText: {
    fontSize: 13,
    lineHeight: 20,
    color: palette.coral,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  primaryButton: {
    flex: 1,
    borderRadius: 18,
    backgroundColor: palette.orange,
    paddingVertical: 14,
    paddingHorizontal: 14,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  primaryButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: palette.paper,
  },
  secondaryButton: {
    flex: 1,
    borderRadius: 18,
    backgroundColor: palette.orangeSoft,
    paddingVertical: 14,
    paddingHorizontal: 14,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  secondaryButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: palette.orange,
  },
  infoCard: {
    backgroundColor: palette.paper,
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: palette.line,
    marginBottom: 16,
  },
  infoText: {
    fontSize: 14,
    lineHeight: 22,
    color: palette.ink,
  },
  guideWrap: {
    gap: 12,
  },
  guideRow: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'flex-start',
  },
  guideBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: palette.orangeSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  guideBadgeText: {
    fontSize: 12,
    fontWeight: '800',
    color: palette.orange,
  },
  guideText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 22,
    color: palette.ink,
  },
});
