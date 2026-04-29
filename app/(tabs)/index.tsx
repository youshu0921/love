import Ionicons from '@expo/vector-icons/Ionicons';
import { Link } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AppScreen } from '@/components/AppScreen';
import { SectionTitle } from '@/components/SectionTitle';
import { useStudyData } from '@/components/StudyDataProvider';
import { palette } from '@/constants/Colors';
import { studyFeatureCards, studyFlow, subjectTracks } from '@/data/app-content';

const demoRoutes: Array<{
  title: string;
  description: string;
  href: '/study-demo' | '/wrong-book' | '/parent-report';
  icon: React.ComponentProps<typeof Ionicons>['name'];
  softColor: string;
  accentColor: string;
}> = [
  {
    title: '拍题演示',
    description: '模拟从拍照识题到 AI 讲解完成的整条流程。',
    href: '/study-demo',
    icon: 'scan-outline',
    softColor: palette.tealSoft,
    accentColor: palette.teal,
  },
  {
    title: '错题本',
    description: '把错题按知识点和复习节奏整理成可追踪的记录。',
    href: '/wrong-book',
    icon: 'book-outline',
    softColor: palette.orangeSoft,
    accentColor: palette.orange,
  },
  {
    title: '家长周报',
    description: '站在家长视角看孩子本周学习趋势和薄弱点。',
    href: '/parent-report',
    icon: 'bar-chart-outline',
    softColor: palette.plumSoft,
    accentColor: palette.plum,
  },
];

export default function StudyScreen() {
  const { sessions, wrongBookEntries } = useStudyData();

  const recentRecords = sessions.slice(0, 3).map((item) => {
    const inWrongBook = wrongBookEntries.some(
      (entry) => entry.title === item.title && entry.subject === item.subject,
    );

    return {
      id: item.id,
      subject: item.subject,
      title: item.title,
      result: inWrongBook ? '已讲解并沉淀到错题本' : '已完成拍题讲解',
    };
  });

  return (
    <AppScreen
      eyebrow="AI 学习助手"
      title="辅导孩子写作业，不只给答案。"
      subtitle="拍照或扫码识题后，AI 先拆知识点，再讲步骤和思路，让孩子真正听懂题。"
      heroBackground={palette.tealSoft}
      heroAccent={palette.teal}>
      <View style={styles.statRow}>
        <View style={styles.statPill}>
          <Text style={styles.statValue}>{sessions.length} 次</Text>
          <Text style={styles.statLabel}>本地拍题</Text>
        </View>
        <View style={styles.statPill}>
          <Text style={styles.statValue}>{wrongBookEntries.length} 题</Text>
          <Text style={styles.statLabel}>错题沉淀</Text>
        </View>
        <View style={styles.statPill}>
          <Text style={styles.statValue}>免费</Text>
          <Text style={styles.statLabel}>核心能力</Text>
        </View>
      </View>

      <Link href="/free-promise" asChild>
        <Pressable style={({ pressed }) => [styles.freeCard, pressed && styles.pressed]}>
          <View style={styles.freeBadge}>
            <Ionicons name="gift-outline" size={16} color={palette.teal} />
            <Text style={styles.freeBadgeText}>免费定位</Text>
          </View>
          <Text style={styles.freeTitle}>核心学习能力永久免费，不按题收费。</Text>
          <Text style={styles.freeDescription}>
            拍题讲解、错题本、阅读和互助都按免费方向设计，具体边界可以点进承诺页查看。
          </Text>
        </Pressable>
      </Link>

      <View style={styles.actionCard}>
        <View style={styles.actionHeader}>
          <View style={styles.actionIconWrap}>
            <Ionicons name="scan-circle-outline" size={28} color={palette.teal} />
          </View>
          <View style={styles.actionCopy}>
            <Text style={styles.actionTitle}>第一版主流程</Text>
            <Text style={styles.actionDescription}>
              拍题识别、分步讲解、同类题推荐和家长视角复盘，先把最核心的陪学体验跑通。
            </Text>
          </View>
        </View>
        <View style={styles.actionRow}>
          <Link href="/study-demo" asChild>
            <Pressable style={({ pressed }) => [styles.primaryAction, pressed && styles.pressed]}>
              <Ionicons name="camera-outline" size={18} color={palette.paper} />
              <Text style={styles.primaryActionText}>开始演示</Text>
            </Pressable>
          </Link>
          <Link href="/wrong-book" asChild>
            <Pressable style={({ pressed }) => [styles.secondaryAction, pressed && styles.pressed]}>
              <Ionicons name="albums-outline" size={18} color={palette.teal} />
              <Text style={styles.secondaryActionText}>查看错题本</Text>
            </Pressable>
          </Link>
        </View>
      </View>

      <SectionTitle
        eyebrow="立即体验"
        title="学习模块已经能点进去看流程"
        subtitle="这一版先把核心演示做出来，后面再接真实相机、OCR 和大模型接口。"
      />
      <View style={styles.routeGrid}>
        {demoRoutes.map((item) => (
          <Link key={item.title} href={item.href} asChild>
            <Pressable style={({ pressed }) => [styles.routeCard, pressed && styles.pressed]}>
              <View style={[styles.routeIconWrap, { backgroundColor: item.softColor }]}>
                <Ionicons name={item.icon} size={22} color={item.accentColor} />
              </View>
              <View style={styles.routeCopy}>
                <Text style={styles.routeTitle}>{item.title}</Text>
                <Text style={styles.routeDescription}>{item.description}</Text>
              </View>
              <Ionicons name="chevron-forward-outline" size={18} color={palette.muted} />
            </Pressable>
          </Link>
        ))}
      </View>

      <SectionTitle
        eyebrow="MVP 功能"
        title="家长最需要的四个能力"
        subtitle="这些功能能直接决定家长会不会愿意持续打开这个 app。"
      />
      <View style={styles.grid}>
        {studyFeatureCards.map((item) => (
          <View key={item.title} style={styles.featureCard}>
            <Text style={styles.featureEyebrow}>{item.badge}</Text>
            <Text style={styles.featureTitle}>{item.title}</Text>
            <Text style={styles.featureDescription}>{item.description}</Text>
          </View>
        ))}
      </View>

      <SectionTitle
        eyebrow="最近记录"
        title="这里已经连上本地学习历史"
        subtitle="你在拍题页生成的讲解和存入错题本的记录，会直接显示在这里。"
      />
      <View style={styles.recordWrap}>
        {recentRecords.map((item) => (
          <View key={item.id} style={styles.recordCard}>
            <View style={styles.recordTop}>
              <Text style={styles.recordSubject}>{item.subject}</Text>
              <Text style={styles.recordStatus}>{item.result}</Text>
            </View>
            <Text style={styles.recordTitle}>{item.title}</Text>
          </View>
        ))}
      </View>

      <SectionTitle
        eyebrow="辅导流程"
        title="从拍题到讲懂的完整路径"
        subtitle="先理解孩子卡在哪里，再把解题过程讲透。"
      />
      <View style={styles.flowCard}>
        {studyFlow.map((item, index) => (
          <View
            key={item.step}
            style={[styles.flowRow, index === studyFlow.length - 1 ? styles.flowRowLast : null]}>
            <View style={styles.flowBadge}>
              <Text style={styles.flowBadgeText}>{item.step}</Text>
            </View>
            <View style={styles.flowCopy}>
              <Text style={styles.flowTitle}>{item.title}</Text>
              <Text style={styles.flowDescription}>{item.description}</Text>
            </View>
          </View>
        ))}
      </View>

      <SectionTitle
        eyebrow="学科支持"
        title="第一阶段建议覆盖这些场景"
        subtitle="优先做最容易形成高频复用的年级与题型。"
      />
      <View style={styles.subjectWrap}>
        {subjectTracks.map((item) => (
          <View key={item} style={styles.subjectChip}>
            <Text style={styles.subjectChipText}>{item}</Text>
          </View>
        ))}
      </View>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  statRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  statPill: {
    flex: 1,
    backgroundColor: palette.paper,
    borderRadius: 20,
    paddingVertical: 16,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: palette.line,
  },
  statValue: {
    fontSize: 18,
    fontWeight: '800',
    color: palette.ink,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: palette.muted,
  },
  freeCard: {
    backgroundColor: palette.paper,
    borderRadius: 24,
    padding: 18,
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
    borderRadius: 999,
    backgroundColor: palette.tealSoft,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  freeBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: palette.teal,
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
  actionCard: {
    backgroundColor: palette.paper,
    borderRadius: 28,
    padding: 22,
    borderWidth: 1,
    borderColor: palette.line,
    marginBottom: 26,
    shadowColor: '#00000012',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 1,
    shadowRadius: 20,
    elevation: 3,
  },
  actionHeader: {
    flexDirection: 'row',
    gap: 14,
    alignItems: 'flex-start',
    marginBottom: 18,
  },
  actionIconWrap: {
    width: 52,
    height: 52,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: palette.tealSoft,
  },
  actionCopy: {
    flex: 1,
    gap: 6,
  },
  actionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: palette.ink,
  },
  actionDescription: {
    fontSize: 14,
    lineHeight: 22,
    color: palette.muted,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 12,
  },
  primaryAction: {
    flex: 1,
    borderRadius: 18,
    backgroundColor: palette.teal,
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
    backgroundColor: palette.tealSoft,
    paddingVertical: 14,
    paddingHorizontal: 16,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  secondaryActionText: {
    color: palette.teal,
    fontSize: 14,
    fontWeight: '700',
  },
  routeGrid: {
    gap: 12,
    marginBottom: 26,
  },
  routeCard: {
    backgroundColor: palette.paper,
    borderRadius: 24,
    padding: 18,
    borderWidth: 1,
    borderColor: palette.line,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  routeIconWrap: {
    width: 48,
    height: 48,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  routeCopy: {
    flex: 1,
    gap: 4,
  },
  routeTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: palette.ink,
  },
  routeDescription: {
    fontSize: 14,
    lineHeight: 21,
    color: palette.muted,
  },
  grid: {
    gap: 12,
    marginBottom: 26,
  },
  featureCard: {
    backgroundColor: palette.paper,
    borderRadius: 22,
    padding: 18,
    borderWidth: 1,
    borderColor: palette.line,
    gap: 8,
  },
  featureEyebrow: {
    fontSize: 11,
    fontWeight: '800',
    color: palette.teal,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  featureTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: palette.ink,
  },
  featureDescription: {
    fontSize: 14,
    lineHeight: 22,
    color: palette.muted,
  },
  recordWrap: {
    gap: 12,
    marginBottom: 26,
  },
  recordCard: {
    backgroundColor: palette.paper,
    borderRadius: 22,
    padding: 18,
    borderWidth: 1,
    borderColor: palette.line,
    gap: 8,
  },
  recordTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  recordSubject: {
    fontSize: 12,
    fontWeight: '800',
    color: palette.teal,
  },
  recordStatus: {
    flex: 1,
    textAlign: 'right',
    fontSize: 12,
    color: palette.muted,
  },
  recordTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: palette.ink,
  },
  flowCard: {
    backgroundColor: palette.paper,
    borderRadius: 28,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: palette.line,
    marginBottom: 26,
  },
  flowRow: {
    flexDirection: 'row',
    gap: 14,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: palette.line,
  },
  flowRowLast: {
    borderBottomWidth: 0,
  },
  flowBadge: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: palette.tealSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  flowBadgeText: {
    color: palette.teal,
    fontSize: 13,
    fontWeight: '800',
  },
  flowCopy: {
    flex: 1,
    gap: 4,
  },
  flowTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: palette.ink,
  },
  flowDescription: {
    fontSize: 14,
    lineHeight: 22,
    color: palette.muted,
  },
  subjectWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 8,
  },
  subjectChip: {
    paddingVertical: 12,
    borderRadius: 999,
    backgroundColor: palette.paper,
    borderWidth: 1,
    borderColor: palette.line,
    paddingHorizontal: 16,
  },
  subjectChipText: {
    fontSize: 13,
    fontWeight: '700',
    color: palette.ink,
  },
  pressed: {
    opacity: 0.88,
  },
});
