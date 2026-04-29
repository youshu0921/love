import Ionicons from '@expo/vector-icons/Ionicons';
import { Link } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AppScreen } from '@/components/AppScreen';
import { SectionTitle } from '@/components/SectionTitle';
import { useStudyData } from '@/components/StudyDataProvider';
import { palette } from '@/constants/Colors';
import { libraryCollections, readingModel } from '@/data/app-content';
import { type ReadingAgeGroup, type ReadingBook } from '@/data/reading-templates';

const ageFilters: Array<'全部' | ReadingAgeGroup> = ['全部', '3-6 岁', '6-9 岁', '9-12 岁', '家庭共读'];

export default function ReadingScreen() {
  const {
    favoriteBookIds,
    hydrated,
    markBookOpened,
    readingBooks,
    recentReadingBookIds,
    resetReadingData,
    toggleFavoriteBook,
    wishlistEntries,
  } = useStudyData();
  const [activeAgeFilter, setActiveAgeFilter] = useState<(typeof ageFilters)[number]>('全部');

  const filteredBooks = useMemo(
    () =>
      activeAgeFilter === '全部'
        ? readingBooks
        : readingBooks.filter((item) => item.ageGroup === activeAgeFilter),
    [activeAgeFilter, readingBooks],
  );

  const recentBooks = recentReadingBookIds
    .map((id) => readingBooks.find((item) => item.id === id))
    .filter((item): item is ReadingBook => Boolean(item))
    .slice(0, 3);

  return (
    <AppScreen
      eyebrow="阅读馆"
      title="把阅读做成每天都会发生的小事。"
      subtitle="先从公开版权和合法免费内容起步，再加想看清单、分龄推荐和亲子共读，做一个能长期使用的免费书架。"
      heroBackground={palette.orangeSoft}
      heroAccent={palette.orange}>
      <View style={styles.freeCard}>
        <View style={styles.freeBadge}>
          <Ionicons name="gift-outline" size={16} color={palette.orange} />
          <Text style={styles.freeBadgeText}>免费定位</Text>
        </View>
        <Text style={styles.freeTitle}>阅读馆只做合法、可长期使用的免费内容。</Text>
        <Text style={styles.freeDescription}>
          不碰未经授权的整库资源，优先做公开版权、合作授权和免费导读内容，保证产品方向稳。
        </Text>
      </View>

      <View style={styles.summaryRow}>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryValue}>{readingBooks.length}</Text>
          <Text style={styles.summaryLabel}>免费图书</Text>
        </View>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryValue}>{favoriteBookIds.length}</Text>
          <Text style={styles.summaryLabel}>我的收藏</Text>
        </View>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryValue}>{wishlistEntries.length}</Text>
          <Text style={styles.summaryLabel}>想看清单</Text>
        </View>
      </View>

      <View style={styles.actionRow}>
        <Link href="/reading-shelf" asChild>
          <Pressable style={styles.primaryAction}>
            <Ionicons name="library-outline" size={18} color={palette.paper} />
            <Text style={styles.primaryActionText}>打开我的书架</Text>
          </Pressable>
        </Link>
        <Pressable style={styles.secondaryAction} onPress={resetReadingData}>
          <Ionicons name="refresh-outline" size={18} color={palette.orange} />
          <Text style={styles.secondaryActionText}>恢复演示数据</Text>
        </Pressable>
      </View>

      <SectionTitle
        eyebrow="分龄筛选"
        title="先按孩子阶段找书，会更容易打开"
        subtitle={hydrated ? '这里已经连上本地书架状态。' : '正在同步本地阅读数据...'}
      />
      <View style={styles.filterWrap}>
        {ageFilters.map((item) => {
          const active = item === activeAgeFilter;

          return (
            <Pressable
              key={item}
              style={[styles.filterChip, active ? styles.filterChipActive : null]}
              onPress={() => setActiveAgeFilter(item)}>
              <Text style={[styles.filterChipText, active ? styles.filterChipTextActive : null]}>
                {item}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.bookWrap}>
        {filteredBooks.map((book) => {
          const isFavorite = favoriteBookIds.includes(book.id);

          return (
            <View key={book.id} style={styles.bookCard}>
              <View style={styles.bookTop}>
                <Text style={styles.bookSource}>{book.sourceLabel}</Text>
                <Pressable
                  style={styles.favoriteButton}
                  onPress={() => toggleFavoriteBook(book.id)}>
                  <Ionicons
                    name={isFavorite ? 'heart' : 'heart-outline'}
                    size={18}
                    color={isFavorite ? palette.coral : palette.orange}
                  />
                </Pressable>
              </View>
              <Text style={styles.bookTitle}>{book.title}</Text>
              <Text style={styles.bookAuthor}>
                {book.author} · {book.ageGroup} · {book.category}
              </Text>
              <Text style={styles.bookDescription}>{book.description}</Text>
              <Text style={styles.bookHighlight}>{book.highlight}</Text>
              <View style={styles.tagWrap}>
                {book.tags.slice(0, 3).map((tag) => (
                  <View key={tag} style={styles.tag}>
                    <Text style={styles.tagText}>{tag}</Text>
                  </View>
                ))}
              </View>
              <Link href={{ pathname: '/reading-book/[id]', params: { id: book.id } }} asChild>
                <Pressable
                  style={styles.detailButton}
                  onPress={() => markBookOpened(book.id)}>
                  <Text style={styles.detailButtonText}>查看详情</Text>
                </Pressable>
              </Link>
            </View>
          );
        })}
      </View>

      <SectionTitle
        eyebrow="最近打开"
        title="最近读到这里了"
        subtitle="后面真实接阅读器时，这里可以继续显示阅读进度。"
      />
      <View style={styles.recentWrap}>
        {recentBooks.map((book) => (
          <Link
            key={book.id}
            href={{ pathname: '/reading-book/[id]', params: { id: book.id } }}
            asChild>
            <Pressable style={styles.recentCard}>
              <Text style={styles.recentTitle}>{book.title}</Text>
              <Text style={styles.recentMeta}>
                {book.ageGroup} · {book.category}
              </Text>
            </Pressable>
          </Link>
        ))}
      </View>

      <SectionTitle
        eyebrow="内容策略"
        title="先避免版权风险，再慢慢扩内容"
        subtitle="图书模块最重要的不是书越多越好，而是来源合规、推荐精准、能让孩子愿意读。"
      />
      <View style={styles.modelCard}>
        {readingModel.map((item, index) => (
          <View
            key={item.title}
            style={[styles.modelRow, index === readingModel.length - 1 ? styles.modelRowLast : null]}>
            <View style={styles.modelIcon}>
              <Ionicons name="bookmark-outline" size={18} color={palette.orange} />
            </View>
            <View style={styles.modelCopy}>
              <Text style={styles.modelTitle}>{item.title}</Text>
              <Text style={styles.modelDescription}>{item.description}</Text>
            </View>
          </View>
        ))}
      </View>

      <SectionTitle
        eyebrow="专题推荐"
        title="第一版可以先做这几类书架"
        subtitle="每个书架都能同时服务孩子和家长，方便后续扩展推荐算法。"
      />
      <View style={styles.collectionWrap}>
        {libraryCollections.map((item) => (
          <View key={item.title} style={styles.collectionCard}>
            <Text style={styles.collectionAge}>{item.age}</Text>
            <Text style={styles.collectionTitle}>{item.title}</Text>
            <Text style={styles.collectionDescription}>{item.description}</Text>
            <Text style={styles.collectionMeta}>{item.meta}</Text>
          </View>
        ))}
      </View>

      <SectionTitle
        eyebrow="想看清单"
        title="用户已经能把阅读需求存下来"
        subtitle="完整的清单管理在“我的书架”里，这里先展示最近几条。"
      />
      <View style={styles.wishlistWrap}>
        {wishlistEntries.slice(0, 4).map((item) => (
          <View key={item.id} style={styles.wishlistChip}>
            <Text style={styles.wishlistChipText}>{item.text}</Text>
          </View>
        ))}
      </View>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  freeCard: {
    backgroundColor: palette.paper,
    borderRadius: 26,
    padding: 20,
    borderWidth: 1,
    borderColor: palette.line,
    marginBottom: 16,
    gap: 10,
  },
  freeBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: palette.orangeSoft,
  },
  freeBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: palette.orange,
  },
  freeTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: palette.ink,
  },
  freeDescription: {
    fontSize: 14,
    lineHeight: 22,
    color: palette.muted,
  },
  summaryRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: palette.paper,
    borderRadius: 20,
    paddingVertical: 16,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: palette.line,
  },
  summaryValue: {
    fontSize: 20,
    fontWeight: '900',
    color: palette.ink,
    marginBottom: 4,
  },
  summaryLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: palette.muted,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 22,
  },
  primaryAction: {
    flex: 1,
    borderRadius: 18,
    backgroundColor: palette.orange,
    paddingVertical: 14,
    paddingHorizontal: 16,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  primaryActionText: {
    color: palette.paper,
    fontSize: 14,
    fontWeight: '700',
  },
  secondaryAction: {
    flex: 1,
    borderRadius: 18,
    backgroundColor: palette.orangeSoft,
    paddingVertical: 14,
    paddingHorizontal: 16,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  secondaryActionText: {
    color: palette.orange,
    fontSize: 14,
    fontWeight: '700',
  },
  filterWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 14,
  },
  filterChip: {
    borderRadius: 999,
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: palette.paper,
    borderWidth: 1,
    borderColor: palette.line,
  },
  filterChipActive: {
    backgroundColor: palette.orange,
    borderColor: palette.orange,
  },
  filterChipText: {
    fontSize: 13,
    fontWeight: '700',
    color: palette.ink,
  },
  filterChipTextActive: {
    color: palette.paper,
  },
  bookWrap: {
    gap: 12,
    marginBottom: 26,
  },
  bookCard: {
    backgroundColor: palette.paper,
    borderRadius: 24,
    padding: 18,
    borderWidth: 1,
    borderColor: palette.line,
    gap: 8,
  },
  bookTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  bookSource: {
    fontSize: 12,
    fontWeight: '800',
    color: palette.orange,
  },
  favoriteButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: palette.orangeSoft,
  },
  bookTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: palette.ink,
  },
  bookAuthor: {
    fontSize: 13,
    color: palette.muted,
  },
  bookDescription: {
    fontSize: 14,
    lineHeight: 22,
    color: palette.muted,
  },
  bookHighlight: {
    fontSize: 14,
    fontWeight: '700',
    color: palette.ink,
  },
  tagWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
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
  detailButton: {
    alignSelf: 'flex-start',
    borderRadius: 18,
    backgroundColor: palette.orange,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginTop: 4,
  },
  detailButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: palette.paper,
  },
  recentWrap: {
    gap: 10,
    marginBottom: 26,
  },
  recentCard: {
    backgroundColor: palette.paper,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: palette.line,
    gap: 4,
  },
  recentTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: palette.ink,
  },
  recentMeta: {
    fontSize: 13,
    color: palette.muted,
  },
  modelCard: {
    backgroundColor: palette.paper,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: palette.line,
    paddingHorizontal: 18,
    paddingVertical: 10,
    marginBottom: 26,
  },
  modelRow: {
    flexDirection: 'row',
    gap: 14,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: palette.line,
  },
  modelRowLast: {
    borderBottomWidth: 0,
  },
  modelIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: palette.orangeSoft,
    marginTop: 2,
  },
  modelCopy: {
    flex: 1,
    gap: 4,
  },
  modelTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: palette.ink,
  },
  modelDescription: {
    fontSize: 14,
    lineHeight: 22,
    color: palette.muted,
  },
  collectionWrap: {
    gap: 12,
    marginBottom: 26,
  },
  collectionCard: {
    backgroundColor: palette.paper,
    borderRadius: 24,
    padding: 18,
    borderWidth: 1,
    borderColor: palette.line,
    gap: 8,
  },
  collectionAge: {
    fontSize: 11,
    fontWeight: '800',
    color: palette.orange,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  collectionTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: palette.ink,
  },
  collectionDescription: {
    fontSize: 14,
    lineHeight: 22,
    color: palette.muted,
  },
  collectionMeta: {
    fontSize: 13,
    fontWeight: '700',
    color: palette.orange,
  },
  wishlistWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 8,
  },
  wishlistChip: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 999,
    backgroundColor: palette.paper,
    borderWidth: 1,
    borderColor: palette.line,
  },
  wishlistChipText: {
    fontSize: 13,
    fontWeight: '700',
    color: palette.ink,
  },
});
