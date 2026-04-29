import Ionicons from '@expo/vector-icons/Ionicons';
import { Link } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AppScreen } from '@/components/AppScreen';
import { SectionTitle } from '@/components/SectionTitle';
import { useStudyData } from '@/components/StudyDataProvider';
import { palette } from '@/constants/Colors';
import { type CommunityZone } from '@/data/community-templates';

const filters: Array<'全部' | CommunityZone> = ['全部', '求助', '资助', '交流'];

const zoneCards = [
  {
    tag: '求助',
    title: '学校与家庭求助区',
    description: '适合发布真实需求，比如缺阅读物资、需要短期学习支持，或者需要公益机构连接。',
  },
  {
    tag: '资助',
    title: '捐书捐物与帮扶区',
    description: '面向想帮助别人的用户，强调清单、去向、签收和后续反馈都要公开留痕。',
  },
  {
    tag: '交流',
    title: '像朋友圈一样的日常交流',
    description: '可以聊学习、阅读和陪伴经验，但也要控制引流、广告和隐私暴露风险。',
  },
];

const governanceRules = [
  '求助和资助信息默认先进入待审核，不直接开放流转。',
  '重要项目建议补充机构信息、老师反馈或志愿团队证明。',
  '平台要保留举报、反诈骗提醒和未成年人隐私保护机制。',
  '资助贴最好有后续回执和公开反馈，不只停留在募集阶段。',
];

function formatRelativeTime(value: string) {
  const diff = Date.now() - new Date(value).getTime();
  const minutes = Math.max(1, Math.floor(diff / 60000));

  if (minutes < 60) {
    return `${minutes} 分钟前`;
  }

  const hours = Math.floor(minutes / 60);
  if (hours < 24) {
    return `${hours} 小时前`;
  }

  const days = Math.floor(hours / 24);
  return `${days} 天前`;
}

export default function CommunityScreen() {
  const { communityPosts, hydrated, resetCommunityData } = useStudyData();
  const [activeFilter, setActiveFilter] = useState<(typeof filters)[number]>('全部');

  const filteredPosts = useMemo(
    () =>
      activeFilter === '全部'
        ? communityPosts
        : communityPosts.filter((item) => item.zone === activeFilter),
    [activeFilter, communityPosts],
  );

  const pendingCount = communityPosts.filter((item) => item.status === '待审核').length;
  const verifiedCount = communityPosts.filter((item) => item.verified).length;

  return (
    <AppScreen
      eyebrow="互助社区"
      title="把善意、需求和真实连接起来"
      subtitle="求助、资助和日常交流可以放在一起，但一定要先把审核、反诈骗和隐私边界立住。"
      heroBackground={palette.blueSoft}
      heroAccent={palette.blue}>
      <View style={styles.alertCard}>
        <View style={styles.alertBadge}>
          <Ionicons name="shield-checkmark-outline" size={18} color={palette.blue} />
          <Text style={styles.alertBadgeText}>高风险模块</Text>
        </View>
        <Text style={styles.alertTitle}>社区不是先做热闹，而是先做治理。</Text>
        <Text style={styles.alertDescription}>
          现在这里已经支持真实发帖和详情页联动，后面继续接审核、举报和帮扶反馈时，基础结构已经能承接。
        </Text>
      </View>

      <View style={styles.summaryRow}>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryValue}>{communityPosts.length}</Text>
          <Text style={styles.summaryLabel}>社区帖子</Text>
        </View>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryValue}>{pendingCount}</Text>
          <Text style={styles.summaryLabel}>待审核</Text>
        </View>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryValue}>{verifiedCount}</Text>
          <Text style={styles.summaryLabel}>已核验</Text>
        </View>
      </View>

      <View style={styles.actionRow}>
        <Link href="/community-compose" asChild>
          <Pressable style={styles.primaryAction}>
            <Ionicons name="create-outline" size={18} color={palette.paper} />
            <Text style={styles.primaryActionText}>发布新帖</Text>
          </Pressable>
        </Link>
        <Link href="/community-moderation" asChild>
          <Pressable style={styles.secondaryAction}>
            <Ionicons name="shield-outline" size={18} color={palette.blue} />
            <Text style={styles.secondaryActionText}>治理审核台</Text>
          </Pressable>
        </Link>
      </View>

      <Link href="/admin-dashboard" asChild>
        <Pressable style={styles.adminAction}>
          <Ionicons name="grid-outline" size={18} color={palette.blue} />
          <Text style={styles.adminActionText}>运营看板</Text>
        </Pressable>
      </Link>

      <Pressable style={styles.resetButton} onPress={() => void resetCommunityData()}>
        <Ionicons name="refresh-outline" size={16} color={palette.blue} />
        <Text style={styles.resetButtonText}>恢复演示数据</Text>
      </Pressable>

      <SectionTitle
        eyebrow="社区分区"
        title="建议一开始就拆成三个明确板块"
        subtitle="用户一进来就知道自己是在求助、帮扶，还是正常交流。"
      />
      <View style={styles.zoneWrap}>
        {zoneCards.map((item) => (
          <View key={item.title} style={styles.zoneCard}>
            <Text style={styles.zoneTag}>{item.tag}</Text>
            <Text style={styles.zoneTitle}>{item.title}</Text>
            <Text style={styles.zoneDescription}>{item.description}</Text>
          </View>
        ))}
      </View>

      <SectionTitle
        eyebrow="社区动态"
        title="现在这里已经连上真实帖子数据"
        subtitle={hydrated ? '新发的帖子会立刻出现在下面。' : '正在同步本地和后端数据...'}
      />

      <View style={styles.filterWrap}>
        {filters.map((item) => {
          const active = item === activeFilter;

          return (
            <Pressable
              key={item}
              style={[styles.filterChip, active ? styles.filterChipActive : null]}
              onPress={() => setActiveFilter(item)}>
              <Text style={[styles.filterChipText, active ? styles.filterChipTextActive : null]}>{item}</Text>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.feedWrap}>
        {filteredPosts.map((item) => (
          <Link key={item.id} href={{ pathname: '/community-post/[id]', params: { id: item.id } }} asChild>
            <Pressable style={styles.feedCard}>
              <View style={styles.feedTop}>
                <Text style={styles.feedCategory}>{item.zone}</Text>
                <Text style={styles.feedMeta}>
                  {item.location} · {formatRelativeTime(item.createdAt)}
                </Text>
              </View>
              <View style={styles.feedBadgeRow}>
                <View
                  style={[
                    styles.statusBadge,
                    item.status === '待审核' ? styles.statusBadgePending : styles.statusBadgeApproved,
                  ]}>
                  <Text
                    style={[
                      styles.statusBadgeText,
                      item.status === '待审核' ? styles.statusBadgeTextPending : styles.statusBadgeTextApproved,
                    ]}>
                    {item.status}
                  </Text>
                </View>
                {item.verified ? (
                  <View style={styles.verifiedBadge}>
                    <Ionicons name="checkmark-circle-outline" size={14} color={palette.green} />
                    <Text style={styles.verifiedBadgeText}>已核验</Text>
                  </View>
                ) : null}
              </View>
              <Text style={styles.feedTitle}>{item.title}</Text>
              <Text style={styles.feedDescription}>{item.summary}</Text>
              <View style={styles.feedFooter}>
                <Text style={styles.feedFooterText}>发布者：{item.author}</Text>
                <Text style={styles.feedFooterText}>
                  {item.comments} 评论 · {item.likes} 关注
                </Text>
              </View>
            </Pressable>
          </Link>
        ))}
      </View>

      <SectionTitle
        eyebrow="治理底线"
        title="这些规则最好一开始就写清楚"
        subtitle="越早建立治理习惯，后面社区才越能长期发展。"
      />
      <View style={styles.ruleCard}>
        {governanceRules.map((item, index) => (
          <View key={item} style={[styles.ruleRow, index === governanceRules.length - 1 ? styles.ruleRowLast : null]}>
            <Ionicons name="checkmark-circle-outline" size={18} color={palette.blue} />
            <Text style={styles.ruleText}>{item}</Text>
          </View>
        ))}
      </View>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  alertCard: {
    backgroundColor: palette.paper,
    borderRadius: 26,
    padding: 20,
    borderWidth: 1,
    borderColor: palette.line,
    marginBottom: 18,
    gap: 10,
  },
  alertBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 999,
    backgroundColor: palette.blueSoft,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  alertBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: palette.blue,
  },
  alertTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: palette.ink,
  },
  alertDescription: {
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
    marginBottom: 12,
  },
  primaryAction: {
    flex: 1,
    borderRadius: 18,
    backgroundColor: palette.blue,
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
    backgroundColor: palette.blueSoft,
    paddingVertical: 14,
    paddingHorizontal: 16,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  secondaryActionText: {
    color: palette.blue,
    fontSize: 14,
    fontWeight: '700',
  },
  adminAction: {
    borderRadius: 18,
    backgroundColor: palette.paper,
    paddingVertical: 14,
    paddingHorizontal: 16,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: palette.line,
    marginBottom: 12,
  },
  adminActionText: {
    color: palette.blue,
    fontSize: 14,
    fontWeight: '700',
  },
  resetButton: {
    alignSelf: 'flex-start',
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: palette.paper,
    borderWidth: 1,
    borderColor: palette.line,
    marginBottom: 26,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  resetButtonText: {
    fontSize: 13,
    fontWeight: '700',
    color: palette.blue,
  },
  zoneWrap: {
    gap: 12,
    marginBottom: 26,
  },
  zoneCard: {
    backgroundColor: palette.paper,
    borderRadius: 24,
    padding: 18,
    borderWidth: 1,
    borderColor: palette.line,
    gap: 8,
  },
  zoneTag: {
    fontSize: 11,
    fontWeight: '800',
    color: palette.blue,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  zoneTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: palette.ink,
  },
  zoneDescription: {
    fontSize: 14,
    lineHeight: 22,
    color: palette.muted,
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
    backgroundColor: palette.blue,
    borderColor: palette.blue,
  },
  filterChipText: {
    fontSize: 13,
    fontWeight: '700',
    color: palette.ink,
  },
  filterChipTextActive: {
    color: palette.paper,
  },
  feedWrap: {
    gap: 12,
    marginBottom: 26,
  },
  feedCard: {
    backgroundColor: palette.paper,
    borderRadius: 24,
    padding: 18,
    borderWidth: 1,
    borderColor: palette.line,
    gap: 8,
  },
  feedTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  feedCategory: {
    fontSize: 12,
    fontWeight: '800',
    color: palette.blue,
  },
  feedMeta: {
    fontSize: 12,
    color: palette.muted,
  },
  feedBadgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    alignItems: 'center',
  },
  statusBadge: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  statusBadgePending: {
    backgroundColor: palette.orangeSoft,
  },
  statusBadgeApproved: {
    backgroundColor: palette.greenSoft,
  },
  statusBadgeText: {
    fontSize: 11,
    fontWeight: '800',
  },
  statusBadgeTextPending: {
    color: palette.orange,
  },
  statusBadgeTextApproved: {
    color: palette.green,
  },
  verifiedBadge: {
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: palette.greenSoft,
  },
  verifiedBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: palette.green,
  },
  feedTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: palette.ink,
  },
  feedDescription: {
    fontSize: 14,
    lineHeight: 22,
    color: palette.muted,
  },
  feedFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  feedFooterText: {
    fontSize: 12,
    color: palette.muted,
  },
  ruleCard: {
    backgroundColor: palette.paper,
    borderRadius: 26,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: palette.line,
  },
  ruleRow: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'flex-start',
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: palette.line,
  },
  ruleRowLast: {
    borderBottomWidth: 0,
  },
  ruleText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 22,
    color: palette.ink,
  },
});
