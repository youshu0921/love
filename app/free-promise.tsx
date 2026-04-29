import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { DetailScreen } from '@/components/DetailScreen';
import { SectionTitle } from '@/components/SectionTitle';
import { palette } from '@/constants/Colors';
import { fetchFreePromise, type FreePromiseConfig } from '@/lib/app-api';

const fallbackPromise: FreePromiseConfig = {
  principles: [
    '基础功能永久免费',
    '不靠锁功能逼付费',
    '优先合法免费内容',
    '社区先做安全再做热闹',
  ],
  boundaries: [
    '不承诺提供未经授权的整库图书资源。',
    '不提供代写作业、考试作弊或直接抄答案的模式。',
    '不开放无审核的资助金流闭环，避免诱发诈骗风险。',
    '不出售孩子学习数据，不把未成年人信息当成运营资产。',
  ],
  support: [
    '优先考虑公益合作、学校共建、志愿者内容共创等方式维持项目。',
    '如果以后需要运营支持，也应放在不影响核心免费功能的前提下进行。',
    '任何新增合作模式，都应先向用户明确说明，不偷偷改变免费定位。',
  ],
};

export default function FreePromiseScreen() {
  const [remoteConfig, setRemoteConfig] = useState<FreePromiseConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorText, setErrorText] = useState('');

  useEffect(() => {
    let isMounted = true;

    async function load() {
      try {
        const result = await fetchFreePromise();
        if (!isMounted) {
          return;
        }

        setRemoteConfig(result);
        setErrorText('');
      } catch {
        if (isMounted) {
          setErrorText('当前后端配置暂时不可用，先展示本地承诺文案。');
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
  }, []);

  const config = useMemo(() => remoteConfig ?? fallbackPromise, [remoteConfig]);

  return (
    <DetailScreen
      eyebrow="免费承诺"
      title="这款 app 的核心功能会坚持免费"
      subtitle="先把定位讲清楚，后面的功能、内容和运营方式都按这个方向收敛，不用付费门槛改变家长和孩子的正常体验。"
      accentColor={palette.green}
      accentSoftColor={palette.greenSoft}>
      <View style={styles.bannerCard}>
        <View style={styles.bannerBadge}>
          <Ionicons
            name={remoteConfig ? 'cloud-done-outline' : 'shield-checkmark-outline'}
            size={16}
            color={palette.green}
          />
          <Text style={styles.bannerBadgeText}>{remoteConfig ? '后端配置已接入' : '免费定位声明'}</Text>
        </View>
        <Text style={styles.bannerTitle}>免费，不代表随便做；而是更要把边界、责任和长期方式说清楚。</Text>
        <Text style={styles.bannerDescription}>
          学习、阅读、互助、成长四个模块都以基础免费为前提设计，不做按题收费，不靠核心学习能力上锁来逼付费。
        </Text>
        {loading ? (
          <View style={styles.loadingRow}>
            <ActivityIndicator size="small" color={palette.green} />
            <Text style={styles.loadingText}>正在读取本地后端配置...</Text>
          </View>
        ) : null}
        {errorText ? <Text style={styles.noticeText}>{errorText}</Text> : null}
      </View>

      <SectionTitle
        eyebrow="四条原则"
        title="以后做任何新功能，都先看它是不是还站在这边"
        subtitle="如果一个想法需要靠收费墙、灰色内容或弱治理才能成立，那就不该成为这个 app 的主线。"
      />
      <View style={styles.listCard}>
        {config.principles.map((item, index) => (
          <View key={item} style={[styles.listRow, index === config.principles.length - 1 ? styles.listRowLast : null]}>
            <Ionicons name="checkmark-circle-outline" size={18} color={palette.green} />
            <Text style={styles.listText}>{item}</Text>
          </View>
        ))}
      </View>

      <SectionTitle
        eyebrow="不做什么"
        title="这些事情哪怕短期看起来有流量，也不做"
        subtitle="免费定位不是一句口号，真正困难的是把不做什么提前写清楚。"
      />
      <View style={styles.listCard}>
        {config.boundaries.map((item, index) => (
          <View key={item} style={[styles.listRow, index === config.boundaries.length - 1 ? styles.listRowLast : null]}>
            <Ionicons name="close-circle-outline" size={18} color={palette.coral} />
            <Text style={styles.listText}>{item}</Text>
          </View>
        ))}
      </View>

      <SectionTitle
        eyebrow="怎么持续"
        title="免费不等于没有长期方式，只是不能伤害核心体验"
        subtitle="如果项目后面做大了，也应该优先用不破坏免费体验的方式去维持它。"
      />
      <View style={styles.listCard}>
        {config.support.map((item, index) => (
          <View key={item} style={[styles.listRow, index === config.support.length - 1 ? styles.listRowLast : null]}>
            <Ionicons name="leaf-outline" size={18} color={palette.green} />
            <Text style={styles.listText}>{item}</Text>
          </View>
        ))}
      </View>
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
    marginBottom: 20,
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
    backgroundColor: palette.greenSoft,
  },
  bannerBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: palette.green,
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
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  loadingText: {
    fontSize: 13,
    color: palette.muted,
  },
  noticeText: {
    fontSize: 13,
    lineHeight: 20,
    color: palette.coral,
  },
  listCard: {
    backgroundColor: palette.paper,
    borderRadius: 26,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: palette.line,
    marginBottom: 20,
  },
  listRow: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'flex-start',
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: palette.line,
  },
  listRowLast: {
    borderBottomWidth: 0,
  },
  listText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 22,
    color: palette.ink,
  },
});
