import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { DetailScreen } from '@/components/DetailScreen';
import { useStudyData } from '@/components/StudyDataProvider';
import { palette } from '@/constants/Colors';
import { type CommunityPost } from '@/data/community-templates';
import { apiGet, apiPost } from '@/lib/api';

type PostsResponse = {
  items: CommunityPost[];
};

export default function CommunityModerationScreen() {
  const { refreshFromBackend } = useStudyData();
  const [pendingPosts, setPendingPosts] = useState<CommunityPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [workingId, setWorkingId] = useState('');
  const [notice, setNotice] = useState('');

  const loadPendingPosts = async () => {
    setLoading(true);

    try {
      const response = await apiGet<PostsResponse>(`/api/community/posts?status=${encodeURIComponent('待审核')}`);
      setPendingPosts(response.items);
      setNotice('');
    } catch {
      setNotice('审核列表暂时没有读取成功，确认本地后端还在运行后再试一次。');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadPendingPosts();
  }, []);

  const handleApprove = async (postId: string) => {
    if (workingId) {
      return;
    }

    setWorkingId(postId);

    try {
      await apiPost(`/api/community/posts/${postId}/moderate`, {
        status: '已通过',
        verified: true,
      });
      setPendingPosts((current) => current.filter((item) => item.id !== postId));
      await refreshFromBackend();
      setNotice('审核通过后，社区首页和详情页的数据也已经一起同步刷新。');
    } catch {
      setNotice('这条帖子审核失败了，可以稍后再试一次。');
    } finally {
      setWorkingId('');
    }
  };

  return (
    <DetailScreen
      eyebrow="社区治理"
      title="先把审核链路跑通，再谈社区增长"
      subtitle="这页是给原型阶段演示用的治理台，先完成最关键的“待审核 -> 通过 -> 前台同步”闭环。"
      accentColor={palette.blue}
      accentSoftColor={palette.blueSoft}>
      <View style={styles.bannerCard}>
        <View style={styles.bannerBadge}>
          <Ionicons name="shield-checkmark-outline" size={16} color={palette.blue} />
          <Text style={styles.bannerBadgeText}>后端已接入</Text>
        </View>
        <Text style={styles.bannerTitle}>现在已经能直接调用后端审核接口。</Text>
        <Text style={styles.bannerDescription}>
          当前原型先做“通过审核”这一步，后面可以继续扩展驳回、风险标签、举报联动和人工备注。
        </Text>
        {notice ? <Text style={styles.noticeText}>{notice}</Text> : null}
      </View>

      <View style={styles.actionRow}>
        <Pressable style={styles.refreshButton} onPress={() => void loadPendingPosts()}>
          <Ionicons name="refresh-outline" size={16} color={palette.blue} />
          <Text style={styles.refreshButtonText}>刷新待审核列表</Text>
        </Pressable>
      </View>

      <View style={styles.summaryCard}>
        <Text style={styles.summaryValue}>{pendingPosts.length}</Text>
        <Text style={styles.summaryLabel}>当前待审核帖子</Text>
      </View>

      {loading ? (
        <View style={styles.loadingCard}>
          <ActivityIndicator size="small" color={palette.blue} />
          <Text style={styles.loadingText}>正在从后端读取待审核帖子...</Text>
        </View>
      ) : pendingPosts.length ? (
        <View style={styles.listWrap}>
          {pendingPosts.map((item) => (
            <View key={item.id} style={styles.postCard}>
              <View style={styles.postTop}>
                <Text style={styles.postZone}>{item.zone}</Text>
                <Text style={styles.postMeta}>{item.location}</Text>
              </View>
              <Text style={styles.postTitle}>{item.title}</Text>
              <Text style={styles.postSummary}>{item.summary}</Text>
              <Text style={styles.postAuthor}>发布者：{item.author}</Text>
              <Pressable
                style={[styles.approveButton, workingId === item.id ? styles.disabledButton : null]}
                onPress={() => void handleApprove(item.id)}>
                <Text style={styles.approveButtonText}>{workingId === item.id ? '审核中...' : '通过并同步前台'}</Text>
              </Pressable>
            </View>
          ))}
        </View>
      ) : (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>当前没有待审核帖子</Text>
          <Text style={styles.emptyText}>你可以先去社区发一条新帖，再回来体验完整审核链路。</Text>
        </View>
      )}
    </DetailScreen>
  );
}

const styles = StyleSheet.create({
  bannerCard: {
    backgroundColor: palette.paper,
    borderRadius: 26,
    padding: 20,
    borderWidth: 1,
    borderColor: palette.line,
    marginBottom: 16,
    gap: 10,
  },
  bannerBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: palette.blueSoft,
  },
  bannerBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: palette.blue,
  },
  bannerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: palette.ink,
  },
  bannerDescription: {
    fontSize: 14,
    lineHeight: 22,
    color: palette.muted,
  },
  noticeText: {
    fontSize: 13,
    lineHeight: 20,
    color: palette.coral,
  },
  actionRow: {
    marginBottom: 16,
  },
  refreshButton: {
    alignSelf: 'flex-start',
    borderRadius: 999,
    backgroundColor: palette.paper,
    borderWidth: 1,
    borderColor: palette.line,
    paddingHorizontal: 14,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  refreshButtonText: {
    fontSize: 13,
    fontWeight: '700',
    color: palette.blue,
  },
  summaryCard: {
    backgroundColor: palette.paper,
    borderRadius: 22,
    padding: 18,
    borderWidth: 1,
    borderColor: palette.line,
    marginBottom: 16,
  },
  summaryValue: {
    fontSize: 24,
    fontWeight: '900',
    color: palette.ink,
    marginBottom: 4,
  },
  summaryLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: palette.muted,
  },
  loadingCard: {
    backgroundColor: palette.paper,
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: palette.line,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  loadingText: {
    fontSize: 14,
    color: palette.muted,
  },
  listWrap: {
    gap: 12,
  },
  postCard: {
    backgroundColor: palette.paper,
    borderRadius: 24,
    padding: 18,
    borderWidth: 1,
    borderColor: palette.line,
    gap: 8,
  },
  postTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  postZone: {
    fontSize: 12,
    fontWeight: '800',
    color: palette.blue,
  },
  postMeta: {
    fontSize: 12,
    color: palette.muted,
  },
  postTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: palette.ink,
  },
  postSummary: {
    fontSize: 14,
    lineHeight: 22,
    color: palette.muted,
  },
  postAuthor: {
    fontSize: 13,
    fontWeight: '700',
    color: palette.ink,
  },
  approveButton: {
    alignSelf: 'flex-start',
    borderRadius: 18,
    backgroundColor: palette.blue,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginTop: 4,
  },
  approveButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: palette.paper,
  },
  disabledButton: {
    opacity: 0.7,
  },
  emptyCard: {
    backgroundColor: palette.paper,
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: palette.line,
    gap: 8,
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
});
