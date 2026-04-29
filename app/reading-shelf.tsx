import { Link } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { DetailScreen } from '@/components/DetailScreen';
import { SectionTitle } from '@/components/SectionTitle';
import { useStudyData } from '@/components/StudyDataProvider';
import { palette } from '@/constants/Colors';
import { type ReadingBook } from '@/data/reading-templates';

export default function ReadingShelfScreen() {
  const {
    addWishlistEntry,
    favoriteBookIds,
    readingBooks,
    recentReadingBookIds,
    removeWishlistEntry,
    wishlistEntries,
  } = useStudyData();
  const [wishlistDraft, setWishlistDraft] = useState('');

  const favoriteBooks = useMemo(
    () =>
      favoriteBookIds
        .map((id) => readingBooks.find((item) => item.id === id))
        .filter((item): item is ReadingBook => Boolean(item)),
    [favoriteBookIds, readingBooks],
  );

  const recentBooks = useMemo(
    () =>
      recentReadingBookIds
        .map((id) => readingBooks.find((item) => item.id === id))
        .filter((item): item is ReadingBook => Boolean(item)),
    [readingBooks, recentReadingBookIds],
  );

  const handleAddWishlist = async () => {
    const entry = await addWishlistEntry(wishlistDraft);
    if (entry) {
      setWishlistDraft('');
    }
  };

  return (
    <DetailScreen
      eyebrow="我的书架"
      title="把收藏、最近阅读和想看清单放到一起"
      subtitle="这样阅读模块就不只是推荐内容，还能沉淀用户自己的长期阅读轨迹。"
      accentColor={palette.orange}
      accentSoftColor={palette.orangeSoft}>
      <View style={styles.summaryRow}>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryValue}>{favoriteBooks.length}</Text>
          <Text style={styles.summaryLabel}>收藏图书</Text>
        </View>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryValue}>{recentBooks.length}</Text>
          <Text style={styles.summaryLabel}>最近阅读</Text>
        </View>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryValue}>{wishlistEntries.length}</Text>
          <Text style={styles.summaryLabel}>想看清单</Text>
        </View>
      </View>

      <SectionTitle
        eyebrow="我的收藏"
        title="孩子和家长都能在这里找到常回看的书"
        subtitle="收藏是阅读留存里最早出现的高频动作之一。"
      />
      <View style={styles.listWrap}>
        {favoriteBooks.length ? (
          favoriteBooks.map((book) => (
            <Link
              key={book.id}
              href={{ pathname: '/reading-book/[id]', params: { id: book.id } }}
              asChild>
              <Pressable style={styles.listCard}>
                <Text style={styles.listTitle}>{book.title}</Text>
                <Text style={styles.listMeta}>
                  {book.ageGroup} · {book.category}
                </Text>
              </Pressable>
            </Link>
          ))
        ) : (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>还没有收藏的书</Text>
            <Text style={styles.emptyText}>去阅读馆点一点心形按钮，这里就会开始积累。</Text>
          </View>
        )}
      </View>

      <SectionTitle
        eyebrow="最近阅读"
        title="让用户能快速接着上次往下看"
        subtitle="这一版先存最近打开的书，后面再接真实阅读进度。"
      />
      <View style={styles.listWrap}>
        {recentBooks.map((book) => (
          <Link
            key={book.id}
            href={{ pathname: '/reading-book/[id]', params: { id: book.id } }}
            asChild>
            <Pressable style={styles.listCard}>
              <Text style={styles.listTitle}>{book.title}</Text>
              <Text style={styles.listMeta}>
                {book.author} · {book.highlight}
              </Text>
            </Pressable>
          </Link>
        ))}
      </View>

      <SectionTitle
        eyebrow="想看清单"
        title="把家长和孩子的阅读需求真正存下来"
        subtitle="这样后面扩内容时，我们就知道最该补什么。"
      />
      <View style={styles.wishlistCard}>
        <TextInput
          value={wishlistDraft}
          onChangeText={setWishlistDraft}
          placeholder="比如：适合三年级的历史故事、睡前绘本、英语分级读物"
          placeholderTextColor={palette.muted}
          style={styles.input}
        />
        <Pressable style={styles.addButton} onPress={handleAddWishlist}>
          <Text style={styles.addButtonText}>加入清单</Text>
        </Pressable>

        <View style={styles.wishlistList}>
          {wishlistEntries.map((item) => (
            <View key={item.id} style={styles.wishlistRow}>
              <Text style={styles.wishlistText}>{item.text}</Text>
              <Pressable onPress={() => removeWishlistEntry(item.id)}>
                <Text style={styles.removeText}>删除</Text>
              </Pressable>
            </View>
          ))}
        </View>
      </View>
    </DetailScreen>
  );
}

const styles = StyleSheet.create({
  summaryRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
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
  listWrap: {
    gap: 10,
    marginBottom: 20,
  },
  listCard: {
    backgroundColor: palette.paper,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: palette.line,
    gap: 4,
  },
  listTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: palette.ink,
  },
  listMeta: {
    fontSize: 13,
    color: palette.muted,
  },
  emptyCard: {
    backgroundColor: palette.paper,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: palette.line,
    gap: 6,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: palette.ink,
  },
  emptyText: {
    fontSize: 13,
    lineHeight: 20,
    color: palette.muted,
  },
  wishlistCard: {
    backgroundColor: palette.paper,
    borderRadius: 24,
    padding: 18,
    borderWidth: 1,
    borderColor: palette.line,
    gap: 12,
  },
  input: {
    borderRadius: 18,
    borderWidth: 1,
    borderColor: palette.line,
    backgroundColor: palette.background,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    lineHeight: 22,
    color: palette.ink,
  },
  addButton: {
    alignSelf: 'flex-start',
    borderRadius: 18,
    backgroundColor: palette.orange,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  addButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: palette.paper,
  },
  wishlistList: {
    gap: 10,
  },
  wishlistRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
    borderRadius: 18,
    backgroundColor: palette.background,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  wishlistText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
    color: palette.ink,
  },
  removeText: {
    fontSize: 13,
    fontWeight: '700',
    color: palette.orange,
  },
});
