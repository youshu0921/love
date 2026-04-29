import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { DetailScreen } from '@/components/DetailScreen';
import { SectionTitle } from '@/components/SectionTitle';
import { palette } from '@/constants/Colors';
import {
  fetchProjectReadiness,
  type ProjectReadinessResponse,
  type ReadinessTask,
} from '@/lib/app-api';

function ownerLabel(owner: ReadinessTask['owner']) {
  switch (owner) {
    case 'you':
      return '需要你提供';
    case 'codex':
      return '我继续开发';
    case 'shared':
      return '一起完成';
    default:
      return owner;
  }
}

function statusLabel(status: ReadinessTask['status']) {
  switch (status) {
    case 'ready':
      return '已完成';
    case 'in-progress':
      return '进行中';
    case 'pending':
    default:
      return '待推进';
  }
}

function statusColors(status: ReadinessTask['status']) {
  switch (status) {
    case 'ready':
      return {
        soft: palette.greenSoft,
        accent: palette.green,
      };
    case 'in-progress':
      return {
        soft: palette.blueSoft,
        accent: palette.blue,
      };
    case 'pending':
    default:
      return {
        soft: palette.orangeSoft,
        accent: palette.orange,
      };
  }
}

function formatTime(value: string) {
  const date = new Date(value);
  return `${date.getMonth() + 1}/${date.getDate()} ${`${date.getHours()}`.padStart(2, '0')}:${`${date.getMinutes()}`.padStart(2, '0')}`;
}

export default function ProjectReadinessScreen() {
  const [readiness, setReadiness] = useState<ProjectReadinessResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState('');

  const loadReadiness = async () => {
    setLoading(true);

    try {
      const response = await fetchProjectReadiness();
      setReadiness(response);
      setNotice('');
    } catch {
      setNotice('暂时没读到项目准备清单接口，确认本地后端还在运行后再刷新一次。');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadReadiness();
  }, []);

  const ownerTasks = useMemo(
    () => readiness?.tasks.filter((item) => item.owner === 'you' && item.status !== 'ready') ?? [],
    [readiness],
  );

  const codexTasks = useMemo(
    () => readiness?.tasks.filter((item) => item.owner === 'codex' && item.status !== 'ready') ?? [],
    [readiness],
  );

  return (
    <DetailScreen
      eyebrow="项目准备清单"
      title="把还没补齐的关键项集中收口，方便我们继续往可上线方向推进"
      subtitle="这页会把真正需要你提供的内容、我还要继续开发的部分，以及当前 OCR 接入状态放在一起。"
      accentColor={palette.plum}
      accentSoftColor={palette.plumSoft}>
      <View style={styles.bannerCard}>
        <View style={styles.bannerBadge}>
          <Ionicons name="clipboard-outline" size={16} color={palette.plum} />
          <Text style={styles.bannerBadgeText}>产品推进面板</Text>
        </View>
        <Text style={styles.bannerTitle}>你不用记一堆零散事项，后面直接照这份清单推进就行。</Text>
        <Text style={styles.bannerDescription}>
          现在项目已经有本地后端、OCR provider、图片上传和运营看板，这一页专门用来承接剩下的准备工作。
        </Text>
        {notice ? <Text style={styles.noticeText}>{notice}</Text> : null}
      </View>

      <View style={styles.actionRow}>
        <Pressable style={styles.refreshButton} onPress={() => void loadReadiness()}>
          <Ionicons name="refresh-outline" size={16} color={palette.plum} />
          <Text style={styles.refreshButtonText}>刷新准备状态</Text>
        </Pressable>
      </View>

      {loading && !readiness ? (
        <View style={styles.loadingCard}>
          <ActivityIndicator size="small" color={palette.plum} />
          <Text style={styles.loadingText}>正在读取项目准备度和 OCR 状态...</Text>
        </View>
      ) : null}

      {readiness ? (
        <>
          <SectionTitle
            eyebrow="当前状态"
            title="项目已经具备继续深做的底座"
            subtitle="这里显示的是后端实时返回的准备度摘要，不是写死在页面里的文案。"
          />
          <View style={styles.metricGrid}>
            <View style={styles.metricCard}>
              <Text style={styles.metricValue}>{readiness.summary.ready}</Text>
              <Text style={styles.metricLabel}>已完成</Text>
            </View>
            <View style={styles.metricCard}>
              <Text style={styles.metricValue}>{readiness.summary.inProgress}</Text>
              <Text style={styles.metricLabel}>进行中</Text>
            </View>
            <View style={styles.metricCard}>
              <Text style={styles.metricValue}>{readiness.summary.youPending}</Text>
              <Text style={styles.metricLabel}>你待补充</Text>
            </View>
            <View style={styles.metricCard}>
              <Text style={styles.metricValue}>{readiness.summary.codexPending}</Text>
              <Text style={styles.metricLabel}>我待开发</Text>
            </View>
          </View>

          <View style={styles.infoCard}>
            <Text style={styles.infoTitle}>项目定位：{readiness.project.positioning}</Text>
            <Text style={styles.infoText}>
              OCR 当前模式：
              {readiness.ocr.activeProvider === 'openai-vision' ? ' OpenAI Vision' : ' 本地占位模式'}
            </Text>
            <Text style={styles.infoText}>OCR 状态说明：{readiness.ocr.note}</Text>
            <Text style={styles.infoText}>建议下一步：{readiness.nextRecommendedAction}</Text>
            <Text style={styles.infoFootnote}>更新时间：{formatTime(readiness.generatedAt)}</Text>
          </View>

          <SectionTitle
            eyebrow="你要准备"
            title="这些内容需要你来拍板或提供"
            subtitle="我会尽量把需要你做的事情压缩到最少，但这些决策和资料最终还是需要你给。"
          />
          <View style={styles.listWrap}>
            {ownerTasks.map((item) => {
              const colors = statusColors(item.status);

              return (
                <View key={item.id} style={styles.taskCard}>
                  <View style={styles.taskTop}>
                    <View style={[styles.ownerBadge, { backgroundColor: palette.plumSoft }]}>
                      <Text style={[styles.ownerBadgeText, { color: palette.plum }]}>
                        {ownerLabel(item.owner)}
                      </Text>
                    </View>
                    <View style={[styles.statusBadge, { backgroundColor: colors.soft }]}>
                      <Text style={[styles.statusBadgeText, { color: colors.accent }]}>
                        {statusLabel(item.status)}
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.taskTitle}>{item.title}</Text>
                  <Text style={styles.taskDescription}>{item.description}</Text>
                  <Text style={styles.taskHint}>建议动作：{item.actionHint}</Text>
                </View>
              );
            })}
          </View>

          <SectionTitle
            eyebrow="我继续做"
            title="这些部分你不用操心，我继续往下开发"
            subtitle="一旦你把上面的关键输入补齐，我会基于现有底座继续把产品往前推。"
          />
          <View style={styles.listWrap}>
            {codexTasks.map((item) => {
              const colors = statusColors(item.status);

              return (
                <View key={item.id} style={styles.taskCard}>
                  <View style={styles.taskTop}>
                    <View style={[styles.ownerBadge, { backgroundColor: palette.blueSoft }]}>
                      <Text style={[styles.ownerBadgeText, { color: palette.blue }]}>
                        {ownerLabel(item.owner)}
                      </Text>
                    </View>
                    <View style={[styles.statusBadge, { backgroundColor: colors.soft }]}>
                      <Text style={[styles.statusBadgeText, { color: colors.accent }]}>
                        {statusLabel(item.status)}
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.taskTitle}>{item.title}</Text>
                  <Text style={styles.taskDescription}>{item.description}</Text>
                  <Text style={styles.taskHint}>下一步计划：{item.actionHint}</Text>
                </View>
              );
            })}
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
    backgroundColor: palette.plumSoft,
  },
  bannerBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: palette.plum,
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
    color: palette.plum,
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
  infoFootnote: {
    fontSize: 12,
    lineHeight: 18,
    color: palette.tab,
  },
  listWrap: {
    gap: 12,
    marginBottom: 20,
  },
  taskCard: {
    backgroundColor: palette.paper,
    borderRadius: 24,
    padding: 18,
    borderWidth: 1,
    borderColor: palette.line,
    gap: 8,
  },
  taskTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  ownerBadge: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  ownerBadgeText: {
    fontSize: 11,
    fontWeight: '800',
  },
  statusBadge: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  statusBadgeText: {
    fontSize: 11,
    fontWeight: '800',
  },
  taskTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: palette.ink,
  },
  taskDescription: {
    fontSize: 14,
    lineHeight: 22,
    color: palette.muted,
  },
  taskHint: {
    fontSize: 13,
    lineHeight: 20,
    color: palette.ink,
  },
});
