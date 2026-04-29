import { StyleSheet, Text, View } from 'react-native';

import { DetailScreen } from '@/components/DetailScreen';
import { SectionTitle } from '@/components/SectionTitle';
import {
  type StudySession,
  type WrongBookEntry,
  useStudyData,
} from '@/components/StudyDataProvider';
import { palette } from '@/constants/Colors';

function getTopSubject<T extends { subject: string }>(items: T[]) {
  const stats = items.reduce<Record<string, number>>((result, item) => {
    result[item.subject] = (result[item.subject] ?? 0) + 1;
    return result;
  }, {});

  return Object.entries(stats).sort((a, b) => b[1] - a[1])[0]?.[0];
}

function buildSuggestions(sessions: StudySession[], wrongBookEntries: WrongBookEntry[]) {
  const topWrongSubject = getTopSubject(wrongBookEntries);
  const suggestions = [
    '每次拍题讲解后，最好再做 1 道同类型题，这样理解会更稳。',
    wrongBookEntries.length > 5
      ? '错题先按学科分开复习，不要一口气全看，孩子更容易坚持。'
      : '当前错题量不算多，适合趁现在把错因讲透，不要往后堆。',
  ];

  if (topWrongSubject === '数学') {
    suggestions.unshift('数学目前最需要补的是审题顺序和单位“1”判断，建议连续练 3 天应用题。');
  } else if (topWrongSubject === '语文') {
    suggestions.unshift('语文现在更适合练主旨概括题，先找关键词，再用完整句表达。');
  } else if (topWrongSubject === '英语') {
    suggestions.unshift('英语建议先把第三人称单数和时态判断分开练，规则会更牢。');
  } else if (sessions.length === 0) {
    suggestions.unshift('先从拍 1 道题开始，周报才会慢慢形成更准确的学习判断。');
  } else {
    suggestions.unshift('目前三门学科都还比较平均，可以继续观察孩子最容易卡住的题型。');
  }

  return suggestions.slice(0, 3);
}

export default function ParentReportScreen() {
  const { sessions, wrongBookEntries } = useStudyData();

  const topSessionSubject = getTopSubject(sessions);
  const topWrongSubject = getTopSubject(wrongBookEntries);
  const latestSession = sessions[0];
  const suggestions = buildSuggestions(sessions, wrongBookEntries);

  const metrics = [
    {
      label: '本地拍题记录',
      value: `${sessions.length} 次`,
      detail: latestSession ? `最近一次：${latestSession.title}` : '还没有拍题记录',
    },
    {
      label: '已讲解题目',
      value: `${sessions.length} 题`,
      detail: topSessionSubject ? `${topSessionSubject}出现频率最高` : '开始拍题后会统计学科趋势',
    },
    {
      label: '错题沉淀',
      value: `${wrongBookEntries.length} 题`,
      detail: topWrongSubject ? `当前集中在${topWrongSubject}` : '错题本还是空的',
    },
  ];

  const insightTitle =
    topWrongSubject != null
      ? `当前最需要补的是${topWrongSubject}。`
      : '现在还处在建立学习记录的阶段。';

  const insightText =
    wrongBookEntries.length > 0
      ? '从本地演示记录看，真正要解决的不是“会不会做”，而是孩子在哪一步容易卡住。后面我们接入真实 AI 后，这里会变成更具体的学习判断。'
      : '等你在拍题页多存几道题回来，周报就会逐步形成更真实的学科趋势和家长建议。';

  return (
    <DetailScreen
      eyebrow="家长周报"
      title="让家长知道孩子到底卡在哪"
      subtitle="这个页面现在已经读本地学习记录和错题本数据，后面再接真实 AI 分析，会更接近正式产品。"
      accentColor={palette.plum}
      accentSoftColor={palette.plumSoft}>
      <View style={styles.metricWrap}>
        {metrics.map((item) => (
          <View key={item.label} style={styles.metricCard}>
            <Text style={styles.metricValue}>{item.value}</Text>
            <Text style={styles.metricLabel}>{item.label}</Text>
            <Text style={styles.metricDetail}>{item.detail}</Text>
          </View>
        ))}
      </View>

      <View style={styles.insightCard}>
        <Text style={styles.insightEyebrow}>本周结论</Text>
        <Text style={styles.insightTitle}>{insightTitle}</Text>
        <Text style={styles.insightText}>{insightText}</Text>
      </View>

      <SectionTitle
        eyebrow="家长建议"
        title="周报不只是报数据，更要给行动建议"
        subtitle="建议会跟着你本地积累的学习数据逐步变化。"
      />
      <View style={styles.suggestionWrap}>
        {suggestions.map((item, index) => (
          <View key={item} style={styles.suggestionRow}>
            <View style={styles.suggestionBadge}>
              <Text style={styles.suggestionBadgeText}>{index + 1}</Text>
            </View>
            <Text style={styles.suggestionText}>{item}</Text>
          </View>
        ))}
      </View>
    </DetailScreen>
  );
}

const styles = StyleSheet.create({
  metricWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 16,
  },
  metricCard: {
    width: '48%',
    backgroundColor: palette.paper,
    borderRadius: 22,
    padding: 18,
    borderWidth: 1,
    borderColor: palette.line,
    gap: 6,
  },
  metricValue: {
    fontSize: 24,
    fontWeight: '900',
    color: palette.ink,
  },
  metricLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: palette.ink,
  },
  metricDetail: {
    fontSize: 12,
    lineHeight: 18,
    color: palette.muted,
  },
  insightCard: {
    backgroundColor: palette.paper,
    borderRadius: 26,
    padding: 20,
    borderWidth: 1,
    borderColor: palette.line,
    marginBottom: 20,
    gap: 8,
  },
  insightEyebrow: {
    fontSize: 12,
    fontWeight: '800',
    color: palette.plum,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  insightTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: palette.ink,
  },
  insightText: {
    fontSize: 14,
    lineHeight: 22,
    color: palette.muted,
  },
  suggestionWrap: {
    gap: 12,
  },
  suggestionRow: {
    backgroundColor: palette.paper,
    borderRadius: 22,
    padding: 18,
    borderWidth: 1,
    borderColor: palette.line,
    flexDirection: 'row',
    gap: 12,
    alignItems: 'flex-start',
  },
  suggestionBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: palette.plumSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  suggestionBadgeText: {
    fontSize: 12,
    fontWeight: '800',
    color: palette.plum,
  },
  suggestionText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 22,
    color: palette.ink,
  },
});
