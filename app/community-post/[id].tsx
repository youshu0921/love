import Ionicons from '@expo/vector-icons/Ionicons';
import { Link, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { DetailScreen } from '@/components/DetailScreen';
import { SectionTitle } from '@/components/SectionTitle';
import { useStudyData } from '@/components/StudyDataProvider';
import { palette } from '@/constants/Colors';
import { fetchCommunityPost } from '@/lib/app-api';
import type { CommunityPost } from '@/data/community-templates';

function formatDate(value: string) {
  const date = new Date(value);
  return `${date.getMonth() + 1}月${date.getDate()}日 ${`${date.getHours()}`.padStart(2, '0')}:${`${date.getMinutes()}`.padStart(2, '0')}`;
}

export default function CommunityPostDetailScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { communityPosts } = useStudyData();
  const [remotePost, setRemotePost] = useState<CommunityPost | null>(null);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState('');

  const localPost = useMemo(
    () => communityPosts.find((item) => item.id === id) ?? null,
    [communityPosts, id],
  );

  useEffect(() => {
    let isMounted = true;

    async function load() {
      if (!id) {
        return;
      }

      setLoading(true);

      try {
        const item = await fetchCommunityPost(id);
        if (!isMounted) {
          return;
        }

        setRemotePost(item);
        setNotice('');
      } catch {
        if (isMounted) {
          setNotice(localPost ? '当前展示的是本地同步帖子详情。' : '这条帖子暂时没有从后端取到详情。');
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
  }, [id, localPost]);

  const post = remotePost ?? localPost;

  if (!post) {
    return (
      <DetailScreen
        eyebrow="帖子详情"
        title="这条帖子暂时没找到"
        subtitle="可能是演示数据被重置了，也可能是后端还没同步到这条内容。"
        accentColor={palette.blue}
        accentSoftColor={palette.blueSoft}>
        <View style={styles.emptyCard}>
          {loading ? (
            <View style={styles.loadingRow}>
              <ActivityIndicator size="small" color={palette.blue} />
              <Text style={styles.loadingText}>正在从后端读取帖子详情...</Text>
            </View>
          ) : (
            <Text style={styles.emptyText}>{notice || '返回社区列表看看最新帖子。'}</Text>
          )}
        </View>
        <Link href="/community" asChild>
          <Pressable style={styles.backToFeedButton}>
            <Text style={styles.backToFeedButtonText}>返回社区首页</Text>
          </Pressable>
        </Link>
      </DetailScreen>
    );
  }

  return (
    <DetailScreen
      eyebrow="帖子详情"
      title={post.title}
      subtitle="详情页现在会优先请求后端接口，这样后面做深链接、审核流和评论流时就不只依赖前端列表缓存。"
      accentColor={palette.blue}
      accentSoftColor={palette.blueSoft}>
      <View style={styles.metaCard}>
        <View style={styles.metaTop}>
          <Text style={styles.zoneText}>{post.zone}</Text>
          <Text style={styles.metaText}>
            {post.location} · {formatDate(post.createdAt)}
          </Text>
        </View>
        <View style={styles.badgeRow}>
          <View
            style={[
              styles.statusBadge,
              post.status === '待审核' ? styles.statusBadgePending : styles.statusBadgeApproved,
            ]}>
            <Text
              style={[
                styles.statusBadgeText,
                post.status === '待审核' ? styles.statusBadgeTextPending : styles.statusBadgeTextApproved,
              ]}>
              {post.status}
            </Text>
          </View>
          {post.verified ? (
            <View style={styles.verifiedBadge}>
              <Ionicons name="checkmark-circle-outline" size={14} color={palette.green} />
              <Text style={styles.verifiedBadgeText}>已核验</Text>
            </View>
          ) : null}
          <View style={styles.sourceBadge}>
            <Ionicons
              name={remotePost ? 'cloud-done-outline' : 'phone-portrait-outline'}
              size={14}
              color={palette.blue}
            />
            <Text style={styles.sourceBadgeText}>{remotePost ? '后端详情' : '本地同步'}</Text>
          </View>
        </View>
        <Text style={styles.authorText}>发布者：{post.author}</Text>
        <Text style={styles.summaryText}>{post.summary}</Text>
        {notice ? <Text style={styles.noticeText}>{notice}</Text> : null}
      </View>

      <View style={styles.contentCard}>
        <SectionTitle
          eyebrow="正文"
          title="把需求讲清楚，比把话说多更重要"
          subtitle="社区列表页主要展示摘要，这里展示完整正文，方便后面继续接评论、收藏和举报。"
        />
        <Text style={styles.contentText}>{post.content}</Text>
      </View>

      <View style={styles.contentCard}>
        <SectionTitle
          eyebrow="联系提示"
          title="先保护信息安全，再考虑后续沟通"
          subtitle="这也是免费社区必须长期坚持的边界，尤其是涉及资助和未成年人时。"
        />
        <Text style={styles.contactText}>{post.contactHint}</Text>
      </View>

      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{post.comments}</Text>
          <Text style={styles.statLabel}>评论</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{post.likes}</Text>
          <Text style={styles.statLabel}>关注</Text>
        </View>
      </View>

      <View style={styles.actionRow}>
        <Link href="/community" asChild>
          <Pressable style={styles.secondaryButton}>
            <Text style={styles.secondaryButtonText}>返回社区</Text>
          </Pressable>
        </Link>
        <Link href="/community-compose" asChild>
          <Pressable style={styles.primaryButton}>
            <Text style={styles.primaryButtonText}>继续发帖</Text>
          </Pressable>
        </Link>
      </View>
    </DetailScreen>
  );
}

const styles = StyleSheet.create({
  backToFeedButton: {
    alignSelf: 'flex-start',
    borderRadius: 18,
    backgroundColor: palette.blue,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backToFeedButtonText: {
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
  metaCard: {
    backgroundColor: palette.paper,
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: palette.line,
    marginBottom: 16,
    gap: 10,
  },
  metaTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  zoneText: {
    fontSize: 12,
    fontWeight: '800',
    color: palette.blue,
  },
  metaText: {
    fontSize: 12,
    color: palette.muted,
  },
  badgeRow: {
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
  sourceBadge: {
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: palette.blueSoft,
  },
  sourceBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: palette.blue,
  },
  authorText: {
    fontSize: 13,
    fontWeight: '700',
    color: palette.ink,
  },
  summaryText: {
    fontSize: 14,
    lineHeight: 22,
    color: palette.muted,
  },
  noticeText: {
    fontSize: 13,
    lineHeight: 20,
    color: palette.coral,
  },
  contentCard: {
    backgroundColor: palette.paper,
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: palette.line,
    marginBottom: 16,
  },
  contentText: {
    fontSize: 14,
    lineHeight: 24,
    color: palette.ink,
  },
  contactText: {
    fontSize: 14,
    lineHeight: 22,
    color: palette.ink,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    backgroundColor: palette.paper,
    borderRadius: 20,
    paddingVertical: 16,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: palette.line,
  },
  statValue: {
    fontSize: 20,
    fontWeight: '900',
    color: palette.ink,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: palette.muted,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 8,
  },
  secondaryButton: {
    flex: 1,
    borderRadius: 18,
    backgroundColor: palette.blueSoft,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: palette.blue,
  },
  primaryButton: {
    flex: 1,
    borderRadius: 18,
    backgroundColor: palette.blue,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: palette.paper,
  },
});
