import Ionicons from '@expo/vector-icons/Ionicons';
import { Link } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AppScreen } from '@/components/AppScreen';
import { SectionTitle } from '@/components/SectionTitle';
import { useStudyData } from '@/components/StudyDataProvider';
import { palette } from '@/constants/Colors';
import {
  fetchBackendHealth,
  fetchGrowthSummary,
  type BackendHealth,
  type GrowthSummary,
} from '@/lib/app-api';

function formatTimeLabel(value?: string | null) {
  if (!value) {
    return '还没有新的学习记录';
  }

  const date = new Date(value);
  return `${date.getMonth() + 1}月${date.getDate()}日 ${`${date.getHours()}`.padStart(2, '0')}:${`${date.getMinutes()}`.padStart(2, '0')}`;
}

const roadmap = [
  {
    stage: 'phase 1',
    title: '先把记录做扎实',
    description: '优先沉淀学习、阅读和互助三条主线的数据，让第 4 个模块不是空壳。',
  },
  {
    stage: 'phase 2',
    title: '再把反馈做出来',
    description: '把记录变成家长看得懂的成长反馈、周报和阶段总结，提高长期价值。',
  },
  {
    stage: 'phase 3',
    title: '最后再做激励',
    description: '后面可以考虑任务、徽章和陪伴机制，但前提仍然是免费、克制、长期可用。',
  },
];

export default function GrowthScreen() {
  const {
    communityPosts,
    favoriteBookIds,
    recentReadingBookIds,
    sessions,
    wishlistEntries,
    wrongBookEntries,
  } = useStudyData();
  const [remoteSummary, setRemoteSummary] = useState<GrowthSummary | null>(null);
  const [backendHealth, setBackendHealth] = useState<BackendHealth | null>(null);
  const [backendNotice, setBackendNotice] = useState('');

  useEffect(() => {
    let isMounted = true;

    async function load() {
      try {
        const [summary, health] = await Promise.all([fetchGrowthSummary(), fetchBackendHealth()]);
        if (!isMounted) {
          return;
        }

        setRemoteSummary(summary);
        setBackendHealth(health);
        setBackendNotice('');
      } catch {
        if (isMounted) {
          setBackendNotice('当前展示的是本地同步数据，后端摘要暂时没有返回。');
        }
      }
    }

    void load();

    return () => {
      isMounted = false;
    };
  }, [
    communityPosts.length,
    favoriteBookIds.length,
    recentReadingBookIds.length,
    sessions.length,
    wishlistEntries.length,
    wrongBookEntries.length,
  ]);

  const summary = useMemo<GrowthSummary>(
    () =>
      remoteSummary ?? {
        study: {
          sessionCount: sessions.length,
          wrongBookCount: wrongBookEntries.length,
          latestSession: sessions[0] ?? null,
        },
        reading: {
          bookCount: 0,
          favoriteCount: favoriteBookIds.length,
          recentCount: recentReadingBookIds.length,
          wishlistCount: wishlistEntries.length,
        },
        community: {
          postCount: communityPosts.length,
          pendingCount: communityPosts.filter((item) => !item.verified).length,
          verifiedCount: communityPosts.filter((item) => item.verified).length,
        },
      },
    [
      communityPosts,
      favoriteBookIds.length,
      recentReadingBookIds.length,
      remoteSummary,
      sessions,
      wishlistEntries.length,
      wrongBookEntries.length,
    ],
  );

  const metrics = [
    {
      value: `${summary.study.sessionCount} 次`,
      label: '学习记录',
      detail: `错题沉淀 ${summary.study.wrongBookCount} 条`,
    },
    {
      value: `${summary.reading.favoriteCount} 本`,
      label: '阅读收藏',
      detail: `最近打开 ${summary.reading.recentCount} 本`,
    },
    {
      value: `${summary.reading.wishlistCount} 条`,
      label: '想看清单',
      detail: '后面能直接指导补内容和推荐',
    },
    {
      value: `${summary.community.postCount} 条`,
      label: '互助动态',
      detail: `已核验 ${summary.community.verifiedCount} 条`,
    },
  ];

  const entrances: Array<{
    title: string;
    description: string;
    href:
      | '/wrong-book'
      | '/reading-shelf'
      | '/community'
      | '/free-promise'
      | '/family-settings'
      | '/project-readiness';
  }> = [
    {
      title: '学习档案',
      description: `查看 ${summary.study.wrongBookCount} 条错题和 ${summary.study.sessionCount} 次学习记录。`,
      href: '/wrong-book',
    },
    {
      title: '阅读书架',
      description: `管理 ${summary.reading.favoriteCount} 本收藏、${summary.reading.recentCount} 本最近阅读和 ${summary.reading.wishlistCount} 条想看清单。`,
      href: '/reading-shelf',
    },
    {
      title: '我的互助',
      description: `查看 ${summary.community.postCount} 条社区动态，其中待继续治理 ${summary.community.pendingCount} 条。`,
      href: '/community',
    },
    {
      title: '免费承诺',
      description: '查看平台的免费边界、内容原则和后续不会做的收费动作。',
      href: '/free-promise',
    },
    {
      title: '家庭设置',
      description: '管理家庭信息、提醒时间、家长模式、社区开关和安静时段。',
      href: '/family-settings',
    },
    {
      title: '项目准备清单',
      description: '集中查看需要你提供的资料、我还会继续开发的部分，以及 OCR 接入状态。',
      href: '/project-readiness',
    },
  ];

  return (
    <AppScreen
      eyebrow="成长中心"
      title="把第 4 个模块做成真正能承接全局进度的中心"
      subtitle="这里不只是“我的”，而是学习、阅读、互助三条主线的汇总页，也是产品推进时最适合放准备清单和家庭设置的地方。"
      heroBackground={palette.plumSoft}
      heroAccent={palette.plum}>
      <View style={styles.metricGrid}>
        {metrics.map((item) => (
          <View key={item.label} style={styles.metricCard}>
            <Text style={styles.metricValue}>{item.value}</Text>
            <Text style={styles.metricLabel}>{item.label}</Text>
            <Text style={styles.metricDetail}>{item.detail}</Text>
          </View>
        ))}
      </View>

      <View style={styles.statusCard}>
        <View style={styles.statusBadge}>
          <Ionicons
            name={backendHealth ? 'cloud-done-outline' : 'cloud-offline-outline'}
            size={16}
            color={palette.plum}
          />
          <Text style={styles.statusBadgeText}>{backendHealth ? '后端已连接' : '后端暂未返回'}</Text>
        </View>
        <Text style={styles.statusTitle}>成长中心会优先读取本地后端的汇总接口。</Text>
        <Text style={styles.statusDescription}>
          {backendHealth
            ? `当前后端 ${backendHealth.service} 正在运行，已经沉淀 ${backendHealth.counts.studySessions} 条学习记录、${backendHealth.counts.communityPosts} 条社区帖子。`
            : '如果本地后端暂时没有启动，这里会先回退到本地同步数据，不会让第 4 个模块变成空页面。'}
        </Text>
        <Text style={styles.statusFootnote}>
          最近一次学习动作：{summary.study.latestSession ? `${summary.study.latestSession.title} · ${formatTimeLabel(summary.study.latestSession.createdAt)}` : '还没有'}
        </Text>
        {backendNotice ? <Text style={styles.noticeText}>{backendNotice}</Text> : null}
      </View>

      <Link href="/project-readiness" asChild>
        <Pressable style={styles.readinessCard}>
          <View style={styles.readinessBadge}>
            <Ionicons name="clipboard-outline" size={16} color={palette.plum} />
            <Text style={styles.readinessBadgeText}>现在最实用</Text>
          </View>
          <Text style={styles.readinessTitle}>项目准备清单已经单独做成页面了。</Text>
          <Text style={styles.readinessDescription}>
            如果你想知道接下来需要你做什么、我还会继续做什么，直接点进去就能看一份集中清单。
          </Text>
        </Pressable>
      </Link>

      <Link href="/free-promise" asChild>
        <Pressable style={styles.promiseCard}>
          <View style={styles.promiseBadge}>
            <Ionicons name="gift-outline" size={16} color={palette.plum} />
            <Text style={styles.promiseBadgeText}>永久免费主线</Text>
          </View>
          <Text style={styles.promiseTitle}>学习、阅读、互助三条核心能力都按免费产品去做。</Text>
          <Text style={styles.promiseDescription}>
            这不只是文案，而是后面接口、内容资源、社区治理和增长方式都要遵守的产品约束。
          </Text>
        </Pressable>
      </Link>

      <SectionTitle
        eyebrow="我的中心"
        title="把高频入口放在这里，才更像一个能长期使用的 App"
        subtitle="让家长能一眼看到记录、进度和下一步可以继续做什么。"
      />
      <View style={styles.entryCard}>
        {entrances.map((item, index) => (
          <Link key={item.title} href={item.href} asChild>
            <Pressable style={[styles.entryRow, index === entrances.length - 1 ? styles.entryRowLast : null]}>
              <View style={styles.entryIcon}>
                <Ionicons name="chevron-forward-outline" size={18} color={palette.plum} />
              </View>
              <View style={styles.entryCopy}>
                <Text style={styles.entryTitle}>{item.title}</Text>
                <Text style={styles.entryDescription}>{item.description}</Text>
              </View>
            </Pressable>
          </Link>
        ))}
      </View>

      <SectionTitle
        eyebrow="为什么是成长"
        title="第 4 个模块不该只是“我的”，而应该是长期价值的汇总页"
        subtitle="只有把三条主线真正沉淀下来，这个底部导航位才值得存在。"
      />
      <View style={styles.reasonCard}>
        <Text style={styles.reasonTitle}>成长中心把学习、阅读、互助真正串起来了。</Text>
        <Text style={styles.reasonDescription}>
          学习模块沉淀讲题记录和错题本，阅读模块沉淀收藏和最近阅读，互助模块沉淀发帖和参与轨迹，最后都回到同一个“家庭正在持续变好”的位置。
        </Text>
      </View>

      <SectionTitle
        eyebrow="迭代方向"
        title="后面可以继续按这三层往前走"
        subtitle="先把记录做好，再把反馈做好，最后再做激励，避免一开始就把产品做重。"
      />
      <View style={styles.roadmapWrap}>
        {roadmap.map((item) => (
          <View key={item.title} style={styles.roadmapCard}>
            <Text style={styles.roadmapStage}>{item.stage}</Text>
            <Text style={styles.roadmapTitle}>{item.title}</Text>
            <Text style={styles.roadmapDescription}>{item.description}</Text>
          </View>
        ))}
      </View>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  metricGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 26,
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
    fontSize: 22,
    fontWeight: '800',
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
  statusCard: {
    backgroundColor: palette.paper,
    borderRadius: 26,
    padding: 20,
    borderWidth: 1,
    borderColor: palette.line,
    marginBottom: 20,
    gap: 10,
  },
  statusBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: palette.plumSoft,
  },
  statusBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: palette.plum,
  },
  statusTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: palette.ink,
  },
  statusDescription: {
    fontSize: 14,
    lineHeight: 22,
    color: palette.muted,
  },
  statusFootnote: {
    fontSize: 13,
    lineHeight: 20,
    color: palette.ink,
  },
  noticeText: {
    fontSize: 13,
    lineHeight: 20,
    color: palette.coral,
  },
  readinessCard: {
    backgroundColor: palette.paper,
    borderRadius: 26,
    padding: 20,
    borderWidth: 1,
    borderColor: palette.line,
    marginBottom: 16,
    gap: 10,
  },
  readinessBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: palette.plumSoft,
  },
  readinessBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: palette.plum,
  },
  readinessTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: palette.ink,
  },
  readinessDescription: {
    fontSize: 14,
    lineHeight: 22,
    color: palette.muted,
  },
  promiseCard: {
    backgroundColor: palette.paper,
    borderRadius: 26,
    padding: 20,
    borderWidth: 1,
    borderColor: palette.line,
    marginBottom: 26,
    gap: 10,
  },
  promiseBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: palette.plumSoft,
  },
  promiseBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: palette.plum,
  },
  promiseTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: palette.ink,
  },
  promiseDescription: {
    fontSize: 14,
    lineHeight: 22,
    color: palette.muted,
  },
  entryCard: {
    backgroundColor: palette.paper,
    borderRadius: 28,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: palette.line,
    marginBottom: 26,
  },
  entryRow: {
    flexDirection: 'row',
    gap: 14,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: palette.line,
  },
  entryRowLast: {
    borderBottomWidth: 0,
  },
  entryIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: palette.plumSoft,
    marginTop: 2,
  },
  entryCopy: {
    flex: 1,
    gap: 4,
  },
  entryTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: palette.ink,
  },
  entryDescription: {
    fontSize: 14,
    lineHeight: 22,
    color: palette.muted,
  },
  reasonCard: {
    backgroundColor: palette.paper,
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: palette.line,
    marginBottom: 26,
    gap: 8,
  },
  reasonTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: palette.ink,
  },
  reasonDescription: {
    fontSize: 14,
    lineHeight: 22,
    color: palette.muted,
  },
  roadmapWrap: {
    gap: 12,
    marginBottom: 8,
  },
  roadmapCard: {
    backgroundColor: palette.paper,
    borderRadius: 22,
    padding: 18,
    borderWidth: 1,
    borderColor: palette.line,
    gap: 8,
  },
  roadmapStage: {
    fontSize: 11,
    fontWeight: '800',
    color: palette.plum,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  roadmapTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: palette.ink,
  },
  roadmapDescription: {
    fontSize: 14,
    lineHeight: 22,
    color: palette.muted,
  },
});
