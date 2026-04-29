import { Link } from 'expo-router';
import { useMemo, useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { DetailScreen } from '@/components/DetailScreen';
import { SectionTitle } from '@/components/SectionTitle';
import { useStudyData } from '@/components/StudyDataProvider';
import { palette } from '@/constants/Colors';

const filters = ['全部', '数学', '语文', '英语'] as const;

function formatDateLabel(value: string) {
  const date = new Date(value);
  const month = date.getMonth() + 1;
  const day = date.getDate();
  return `${month} 月 ${day} 日`;
}

export default function WrongBookScreen() {
  const { hydrated, resetStudyData, wrongBookEntries } = useStudyData();
  const [activeFilter, setActiveFilter] = useState<(typeof filters)[number]>('全部');

  const filteredEntries = useMemo(
    () =>
      activeFilter === '全部'
        ? wrongBookEntries
        : wrongBookEntries.filter((item) => item.subject === activeFilter),
    [activeFilter, wrongBookEntries],
  );

  return (
    <DetailScreen
      eyebrow="错题本"
      title="把错题变成可复习、可追踪的资产"
      subtitle="现在这里已经接上本地存储，你在拍题页存入的记录会直接显示在这里。"
      accentColor={palette.orange}
      accentSoftColor={palette.orangeSoft}>
      <View style={styles.filterWrap}>
        {filters.map((item) => {
          const active = item === activeFilter;

          return (
            <Pressable
              key={item}
              style={[styles.filterChip, active ? styles.filterChipActive : null]}
              onPress={() => setActiveFilter(item)}>
              <Text style={[styles.filterChipText, active ? styles.filterChipTextActive : null]}>
                {item}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.summaryCard}>
        <Text style={styles.summaryValue}>{filteredEntries.length}</Text>
        <Text style={styles.summaryTitle}>当前筛选下的错题数量</Text>
        <Text style={styles.summaryText}>
          {hydrated
            ? '数据已保存在本地。你重新打开 app 之后，这些演示记录还会保留。'
            : '正在同步本地数据...'}
        </Text>
        <Pressable style={styles.resetButton} onPress={resetStudyData}>
          <Text style={styles.resetButtonText}>恢复默认演示数据</Text>
        </Pressable>
      </View>

      <SectionTitle
        eyebrow="错题记录"
        title="每条记录都要能回答三个问题"
        subtitle="错了什么、为什么错、下次什么时候再看。"
      />

      {filteredEntries.length ? (
        <View style={styles.entryWrap}>
          {filteredEntries.map((item) => (
            <View key={item.id} style={styles.entryCard}>
              <View style={styles.entryTop}>
                <Text style={styles.entrySubject}>{item.subject}</Text>
                <Text style={styles.entryPlan}>
                  {item.reviewPlan} · {formatDateLabel(item.createdAt)}
                </Text>
              </View>
              <Text style={styles.entryTitle}>{item.title}</Text>
              <Text style={styles.entryQuestion}>{item.questionText}</Text>
              <Text style={styles.entryWeakPoint}>{item.weakPoint}</Text>
              <Text style={styles.entrySummary}>{item.summary}</Text>
              {item.imageUri ? <Image source={{ uri: item.imageUri }} style={styles.entryImage} /> : null}
              <View style={styles.knowledgeWrap}>
                {item.knowledgePoints.map((point) => (
                  <View key={point} style={styles.knowledgeChip}>
                    <Text style={styles.knowledgeChipText}>{point}</Text>
                  </View>
                ))}
              </View>
            </View>
          ))}
        </View>
      ) : (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>当前筛选下还没有错题</Text>
          <Text style={styles.emptyText}>去拍题演示页存一题回来，这里就会立刻更新。</Text>
          <Link href="/study-demo" asChild>
            <Pressable style={styles.emptyButton}>
              <Text style={styles.emptyButtonText}>去拍题页</Text>
            </Pressable>
          </Link>
        </View>
      )}
    </DetailScreen>
  );
}

const styles = StyleSheet.create({
  filterWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 16,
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
  summaryCard: {
    backgroundColor: palette.paper,
    borderRadius: 26,
    padding: 20,
    borderWidth: 1,
    borderColor: palette.line,
    marginBottom: 20,
    gap: 6,
  },
  summaryValue: {
    fontSize: 30,
    fontWeight: '900',
    color: palette.ink,
  },
  summaryTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: palette.ink,
  },
  summaryText: {
    fontSize: 14,
    lineHeight: 22,
    color: palette.muted,
    marginBottom: 8,
  },
  resetButton: {
    alignSelf: 'flex-start',
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: palette.orangeSoft,
  },
  resetButtonText: {
    fontSize: 13,
    fontWeight: '700',
    color: palette.orange,
  },
  entryWrap: {
    gap: 12,
  },
  entryCard: {
    backgroundColor: palette.paper,
    borderRadius: 24,
    padding: 18,
    borderWidth: 1,
    borderColor: palette.line,
    gap: 8,
  },
  entryTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  entrySubject: {
    fontSize: 12,
    fontWeight: '800',
    color: palette.orange,
  },
  entryPlan: {
    fontSize: 12,
    color: palette.muted,
  },
  entryTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: palette.ink,
  },
  entryQuestion: {
    fontSize: 14,
    lineHeight: 22,
    color: palette.ink,
  },
  entryWeakPoint: {
    fontSize: 14,
    fontWeight: '700',
    color: palette.ink,
  },
  entrySummary: {
    fontSize: 14,
    lineHeight: 22,
    color: palette.muted,
  },
  entryImage: {
    width: '100%',
    height: 160,
    borderRadius: 18,
    marginTop: 4,
  },
  knowledgeWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 4,
  },
  knowledgeChip: {
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: palette.orangeSoft,
  },
  knowledgeChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: palette.orange,
  },
  emptyCard: {
    backgroundColor: palette.paper,
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: palette.line,
    gap: 10,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: palette.ink,
  },
  emptyText: {
    fontSize: 14,
    lineHeight: 22,
    color: palette.muted,
  },
  emptyButton: {
    alignSelf: 'flex-start',
    borderRadius: 18,
    backgroundColor: palette.orange,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  emptyButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: palette.paper,
  },
});
