import Ionicons from '@expo/vector-icons/Ionicons';
import { Link } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { DetailScreen } from '@/components/DetailScreen';
import { SectionTitle } from '@/components/SectionTitle';
import { palette } from '@/constants/Colors';
import { fetchAdminOverview, type AdminOverviewResponse } from '@/lib/app-api';
import { getApiBaseUrl } from '@/lib/api';

export default function AdminDashboardScreen() {
  const [overview, setOverview] = useState<AdminOverviewResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState('');

  const loadOverview = async () => {
    setLoading(true);

    try {
      const result = await fetchAdminOverview(6);
      setOverview(result);
      setNotice('');
    } catch {
      setNotice('暂时没读到本地后端数据，确认 `http://localhost:4100` 还在运行后再刷新一次。');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadOverview();
  }, []);

  const metrics = useMemo(
    () =>
      overview
        ? [
            { label: '学习记录', value: overview.counts.studySessions },
            { label: '错题沉淀', value: overview.counts.wrongBookEntries },
            { label: '待审帖子', value: overview.counts.pendingPosts },
            { label: '学习上传', value: overview.counts.studyUploads },
          ]
        : [],
    [overview],
  );

  const ocrSummary = useMemo(() => {
    if (!overview) {
      return '';
    }

    const providerLabel =
      overview.ocr.activeProvider === 'openai-vision' ? 'OpenAI Vision' : 'Local Placeholder';
    const readinessLabel = overview.ocr.ready ? '已就绪' : '未就绪';

    return `${providerLabel} · ${readinessLabel}`;
  }, [overview]);

  return (
    <DetailScreen
      eyebrow="运营看板"
      title="先把原型里的关键运营数据集中到一个后台入口"
      subtitle="这页优先服务产品推进和本地联调，让我们同时看到社区治理、阅读需求、学习上传和 OCR 运行状态。"
      accentColor={palette.blue}
      accentSoftColor={palette.blueSoft}>
      <View style={styles.bannerCard}>
        <View style={styles.bannerBadge}>
          <Ionicons name="server-outline" size={16} color={palette.blue} />
          <Text style={styles.bannerBadgeText}>本地后台视角</Text>
        </View>
        <Text style={styles.bannerTitle}>现在已经不只是前台页面，后台也能看到 SQLite、上传文件和 OCR 状态。</Text>
        <Text style={styles.bannerDescription}>
          后面继续接账号系统、审核角色和正式 AI 服务时，这页可以自然扩展成真正的运营后台。
        </Text>
        {notice ? <Text style={styles.noticeText}>{notice}</Text> : null}
      </View>

      <View style={styles.actionRow}>
        <Pressable style={styles.refreshButton} onPress={() => void loadOverview()}>
          <Ionicons name="refresh-outline" size={16} color={palette.blue} />
          <Text style={styles.refreshButtonText}>刷新后台数据</Text>
        </Pressable>
        <Link href="/community-moderation" asChild>
          <Pressable style={styles.linkButton}>
            <Ionicons name="shield-checkmark-outline" size={16} color={palette.blue} />
            <Text style={styles.linkButtonText}>去审核帖子</Text>
          </Pressable>
        </Link>
      </View>

      <Link href="/project-readiness" asChild>
        <Pressable style={styles.readinessButton}>
          <Ionicons name="clipboard-outline" size={16} color={palette.blue} />
          <Text style={styles.readinessButtonText}>看项目准备清单</Text>
        </Pressable>
      </Link>

      {loading && !overview ? (
        <View style={styles.loadingCard}>
          <ActivityIndicator size="small" color={palette.blue} />
          <Text style={styles.loadingText}>正在读取 SQLite、上传目录和 OCR 运行状态...</Text>
        </View>
      ) : null}

      {overview ? (
        <>
          <SectionTitle
            eyebrow="存储状态"
            title="后端现在已经有清晰的持久化底座"
            subtitle="后面的多账号、多孩子、周报和审核留痕，都要建立在稳定存储之上。"
          />
          <View style={styles.infoCard}>
            <Text style={styles.infoTitle}>存储引擎：{overview.storage.engine}</Text>
            <Text style={styles.infoText}>数据库：{overview.storage.databaseFile}</Text>
            <Text style={styles.infoText}>兼容旧 JSON：{overview.storage.legacyJsonFile}</Text>
            <Text style={styles.infoText}>学习图片目录：{overview.storage.uploadsDir}</Text>
            <Text style={styles.infoText}>OCR 当前状态：{ocrSummary}</Text>
            <Text style={styles.infoText}>OCR 配置方式：{overview.ocr.configuredProvider}</Text>
            {overview.ocr.model ? (
              <Text style={styles.infoText}>OCR 模型：{overview.ocr.model}</Text>
            ) : null}
            <Text style={styles.infoText}>{overview.ocr.note}</Text>
          </View>

          <SectionTitle
            eyebrow="关键指标"
            title="先盯住真正决定可用性的几类数据"
            subtitle="学习、社区、阅读和上传已经都能在这里看到最基础的后台量化状态。"
          />
          <View style={styles.metricGrid}>
            {metrics.map((item) => (
              <View key={item.label} style={styles.metricCard}>
                <Text style={styles.metricValue}>{item.value}</Text>
                <Text style={styles.metricLabel}>{item.label}</Text>
              </View>
            ))}
          </View>

          <SectionTitle
            eyebrow="学习上传"
            title="最近上传到本地后端的题目图片"
            subtitle="这一层已经从纯前端预览变成真实落盘，后面接正式 OCR 时可以直接复用。"
          />
          <View style={styles.listWrap}>
            {overview.recentUploads.length ? (
              overview.recentUploads.map((item) => (
                <View key={item.id} style={styles.uploadCard}>
                  <Image
                    source={{ uri: `${getApiBaseUrl()}${item.publicPath}` }}
                    style={styles.uploadPreview}
                  />
                  <View style={styles.uploadCopy}>
                    <Text style={styles.uploadTitle}>{item.filename}</Text>
                    <Text style={styles.uploadMeta}>
                      {Math.max(1, Math.round(item.sizeBytes / 1024))} KB · {item.source}
                    </Text>
                    <Text style={styles.uploadMeta}>
                      {item.recognizedQuestion ?? '等待 OCR 识别结果'}
                    </Text>
                  </View>
                </View>
              ))
            ) : (
              <View style={styles.emptyCard}>
                <Text style={styles.emptyTitle}>还没有学习上传记录</Text>
                <Text style={styles.emptyText}>去学习模块拍一张题目图，这里就会开始沉淀后台图片数据。</Text>
              </View>
            )}
          </View>

          <SectionTitle
            eyebrow="社区治理"
            title="待审核帖子"
            subtitle="治理链路能不能跑通，决定了互助模块能不能继续往前做。"
          />
          <View style={styles.listWrap}>
            {overview.pendingPosts.length ? (
              overview.pendingPosts.map((item) => (
                <View key={item.id} style={styles.postCard}>
                  <Text style={styles.postZone}>{item.zone}</Text>
                  <Text style={styles.postTitle}>{item.title}</Text>
                  <Text style={styles.postMeta}>
                    {item.location} · {item.author}
                  </Text>
                </View>
              ))
            ) : (
              <View style={styles.emptyCard}>
                <Text style={styles.emptyTitle}>当前没有待审核帖子</Text>
                <Text style={styles.emptyText}>这说明社区审核队列暂时是空的，或者最近还没有新帖进入待审状态。</Text>
              </View>
            )}
          </View>

          <SectionTitle
            eyebrow="阅读需求"
            title="最近的想看清单"
            subtitle="阅读模块后面补内容、做推荐或接合作资源时，这一列会很有价值。"
          />
          <View style={styles.listWrap}>
            {overview.recentWishlist.length ? (
              overview.recentWishlist.map((item) => (
                <View key={item.id} style={styles.wishRow}>
                  <Ionicons name="bookmark-outline" size={16} color={palette.orange} />
                  <Text style={styles.wishText}>{item.text}</Text>
                </View>
              ))
            ) : (
              <View style={styles.emptyCard}>
                <Text style={styles.emptyTitle}>还没有新的阅读需求</Text>
                <Text style={styles.emptyText}>等用户开始往阅读模块加“想看什么书”，这里会自然长出内容方向。</Text>
              </View>
            )}
          </View>
        </>
      ) : null}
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
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  refreshButton: {
    flex: 1,
    borderRadius: 18,
    backgroundColor: palette.paper,
    borderWidth: 1,
    borderColor: palette.line,
    paddingVertical: 12,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  refreshButtonText: {
    fontSize: 13,
    fontWeight: '700',
    color: palette.blue,
  },
  linkButton: {
    flex: 1,
    borderRadius: 18,
    backgroundColor: palette.blueSoft,
    paddingVertical: 12,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  linkButtonText: {
    fontSize: 13,
    fontWeight: '700',
    color: palette.blue,
  },
  readinessButton: {
    borderRadius: 18,
    backgroundColor: palette.paper,
    paddingVertical: 12,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: palette.line,
    marginBottom: 16,
  },
  readinessButtonText: {
    fontSize: 13,
    fontWeight: '700',
    color: palette.blue,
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
    marginBottom: 16,
  },
  loadingText: {
    fontSize: 14,
    color: palette.muted,
  },
  infoCard: {
    backgroundColor: palette.paper,
    borderRadius: 24,
    padding: 18,
    borderWidth: 1,
    borderColor: palette.line,
    gap: 8,
    marginBottom: 20,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: palette.ink,
  },
  infoText: {
    fontSize: 13,
    lineHeight: 20,
    color: palette.muted,
  },
  metricGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 20,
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
    fontWeight: '900',
    color: palette.ink,
  },
  metricLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: palette.muted,
  },
  listWrap: {
    gap: 12,
    marginBottom: 20,
  },
  uploadCard: {
    backgroundColor: palette.paper,
    borderRadius: 24,
    padding: 16,
    borderWidth: 1,
    borderColor: palette.line,
    flexDirection: 'row',
    gap: 14,
    alignItems: 'center',
  },
  uploadPreview: {
    width: 84,
    height: 84,
    borderRadius: 18,
    backgroundColor: palette.sand,
  },
  uploadCopy: {
    flex: 1,
    gap: 4,
  },
  uploadTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: palette.ink,
  },
  uploadMeta: {
    fontSize: 13,
    lineHeight: 20,
    color: palette.muted,
  },
  postCard: {
    backgroundColor: palette.paper,
    borderRadius: 24,
    padding: 16,
    borderWidth: 1,
    borderColor: palette.line,
    gap: 6,
  },
  postZone: {
    fontSize: 12,
    fontWeight: '800',
    color: palette.blue,
  },
  postTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: palette.ink,
  },
  postMeta: {
    fontSize: 13,
    color: palette.muted,
  },
  wishRow: {
    backgroundColor: palette.paper,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: palette.line,
    flexDirection: 'row',
    gap: 10,
    alignItems: 'flex-start',
  },
  wishText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 22,
    color: palette.ink,
  },
  emptyCard: {
    backgroundColor: palette.paper,
    borderRadius: 24,
    padding: 18,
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
});
