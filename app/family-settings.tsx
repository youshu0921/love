import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { DetailScreen } from '@/components/DetailScreen';
import { SectionTitle } from '@/components/SectionTitle';
import { palette } from '@/constants/Colors';
import {
  fetchFamilyProfile,
  resetFamilyProfile,
  saveFamilyProfile,
  type FamilyProfile,
} from '@/lib/app-api';

const readingGoalOptions = [10, 20, 30, 45];

const fallbackProfile: FamilyProfile = {
  familyName: '青苗家庭',
  childName: '小禾',
  childGrade: '三年级',
  city: '上海',
  readingGoalMinutes: 20,
  homeworkReminderTime: '19:00',
  readingReminderTime: '20:30',
  parentModeEnabled: true,
  communityEnabled: true,
  weeklySummaryEnabled: true,
  quietHoursEnabled: true,
  quietHoursRange: '22:00-07:00',
};

function validateProfile(profile: FamilyProfile) {
  if (profile.familyName.trim().length < 2) {
    return '家庭名称至少写 2 个字，方便后面做家庭成员和周报展示。';
  }

  if (profile.childName.trim().length < 1) {
    return '先填写孩子昵称或名字，这样学习和阅读记录才有归属。';
  }

  if (profile.childGrade.trim().length < 2) {
    return '年级信息先补完整，后面推荐内容和讲题难度会依赖它。';
  }

  if (profile.city.trim().length < 2) {
    return '城市至少写到市级，方便社区和资源内容做更合适的展示。';
  }

  if (!/^\d{2}:\d{2}$/.test(profile.homeworkReminderTime)) {
    return '作业提醒时间请按 19:00 这样的格式填写。';
  }

  if (!/^\d{2}:\d{2}$/.test(profile.readingReminderTime)) {
    return '阅读提醒时间请按 20:30 这样的格式填写。';
  }

  if (profile.readingGoalMinutes < 5 || profile.readingGoalMinutes > 120) {
    return '每日阅读目标请控制在 5 到 120 分钟之间。';
  }

  if (profile.quietHoursEnabled && profile.quietHoursRange.trim().length < 5) {
    return '开启安静时段后，请补上完整时间段，例如 22:00-07:00。';
  }

  return '';
}

function settingStatus(profile: FamilyProfile) {
  const summary: string[] = [];

  if (profile.parentModeEnabled) {
    summary.push('家长模式已开启');
  }

  if (profile.communityEnabled) {
    summary.push('社区入口开放');
  } else {
    summary.push('社区入口关闭');
  }

  if (profile.weeklySummaryEnabled) {
    summary.push('每周成长小结开启');
  }

  return summary.join(' · ');
}

type SettingToggleProps = {
  title: string;
  description: string;
  value: boolean;
  onValueChange: (nextValue: boolean) => void;
  showDivider?: boolean;
};

function SettingToggle({
  title,
  description,
  value,
  onValueChange,
  showDivider = true,
}: SettingToggleProps) {
  return (
    <View style={[styles.toggleRow, showDivider ? styles.toggleRowDivider : null]}>
      <View style={styles.toggleCopy}>
        <Text style={styles.toggleTitle}>{title}</Text>
        <Text style={styles.toggleDescription}>{description}</Text>
      </View>

      <Pressable
        accessibilityRole="switch"
        accessibilityState={{ checked: value }}
        onPress={() => onValueChange(!value)}
        style={[styles.toggleButton, value ? styles.toggleButtonActive : null]}>
        <View style={[styles.toggleThumb, value ? styles.toggleThumbActive : null]} />
      </Pressable>
    </View>
  );
}

export default function FamilySettingsScreen() {
  const [draft, setDraft] = useState<FamilyProfile>(fallbackProfile);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [errorText, setErrorText] = useState('');
  const [statusText, setStatusText] = useState('');

  useEffect(() => {
    let isMounted = true;

    async function load() {
      try {
        const profile = await fetchFamilyProfile();
        if (!isMounted) {
          return;
        }

        setDraft(profile);
        setErrorText('');
        setStatusText('当前家庭设置已从本地后端读取。');
      } catch {
        if (isMounted) {
          setErrorText('暂时没有读到后端设置，先展示默认家庭配置。');
          setStatusText('这页已经接好接口，等后端返回后会自动以服务端数据为准。');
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

  const profileHint = useMemo(() => settingStatus(draft), [draft]);

  const updateField = <K extends keyof FamilyProfile>(key: K, value: FamilyProfile[K]) => {
    setDraft((current) => ({ ...current, [key]: value }));
    if (errorText) {
      setErrorText('');
    }
    if (statusText) {
      setStatusText('');
    }
  };

  const handleSave = async () => {
    const normalized: FamilyProfile = {
      ...draft,
      familyName: draft.familyName.trim(),
      childName: draft.childName.trim(),
      childGrade: draft.childGrade.trim(),
      city: draft.city.trim(),
      quietHoursRange: draft.quietHoursRange.trim(),
    };

    const validationError = validateProfile(normalized);
    if (validationError) {
      setErrorText(validationError);
      return;
    }

    setSaving(true);

    try {
      const profile = await saveFamilyProfile(normalized);
      setDraft(profile);
      setErrorText('');
      setStatusText('家庭设置已保存到本地后端。');
    } catch {
      setErrorText('保存失败了，先检查本地后端是否还在运行。');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    setResetting(true);

    try {
      const profile = await resetFamilyProfile();
      setDraft(profile);
      setErrorText('');
      setStatusText('已恢复为默认家庭设置。');
    } catch {
      setErrorText('恢复默认失败了，稍后再试一次。');
    } finally {
      setResetting(false);
    }
  };

  return (
    <DetailScreen
      eyebrow="家庭设置"
      title="把第 4 个模块做成真正可管理的家庭中台"
      subtitle="这里不只是静态的“我的”，而是家庭资料、学习提醒、社区开关和未成年人保护配置真正落地的地方。"
      accentColor={palette.plum}
      accentSoftColor={palette.plumSoft}>
      <View style={styles.bannerCard}>
        <View style={styles.bannerBadge}>
          <Ionicons
            name={loading ? 'time-outline' : 'cloud-done-outline'}
            size={16}
            color={palette.plum}
          />
          <Text style={styles.bannerBadgeText}>{loading ? '正在同步设置' : '后端设置已接通'}</Text>
        </View>
        <Text style={styles.bannerTitle}>这个页面现在已经不是说明文案，而是能真正保存的家庭设置。</Text>
        <Text style={styles.bannerDescription}>
          你在这里改动的家庭名称、孩子年级、提醒时间、家长模式和社区开关，都会直接写到本地后端。
        </Text>
        {loading ? (
          <View style={styles.loadingRow}>
            <ActivityIndicator size="small" color={palette.plum} />
            <Text style={styles.loadingText}>正在读取本地家庭配置...</Text>
          </View>
        ) : null}
        {statusText ? <Text style={styles.successText}>{statusText}</Text> : null}
        {errorText ? <Text style={styles.errorText}>{errorText}</Text> : null}
      </View>

      <View style={styles.overviewCard}>
        <Text style={styles.overviewTitle}>{draft.familyName}</Text>
        <Text style={styles.overviewMeta}>
          {draft.childName} · {draft.childGrade} · {draft.city}
        </Text>
        <Text style={styles.overviewDescription}>
          每日阅读目标 {draft.readingGoalMinutes} 分钟，作业提醒 {draft.homeworkReminderTime}，阅读提醒{' '}
          {draft.readingReminderTime}
        </Text>
        <Text style={styles.overviewFootnote}>{profileHint}</Text>
      </View>

      <SectionTitle
        eyebrow="家庭资料"
        title="先把孩子和家庭基础信息沉淀下来"
        subtitle="后面无论是学习讲题、阅读推荐，还是社区显示，都要依赖这层最基本的家庭上下文。"
      />
      <View style={styles.card}>
        <Text style={styles.label}>家庭名称</Text>
        <TextInput
          value={draft.familyName}
          onChangeText={(value) => updateField('familyName', value)}
          placeholder="例如：青苗家庭"
          placeholderTextColor={palette.muted}
          style={styles.input}
        />

        <Text style={styles.label}>孩子昵称</Text>
        <TextInput
          value={draft.childName}
          onChangeText={(value) => updateField('childName', value)}
          placeholder="例如：小禾"
          placeholderTextColor={palette.muted}
          style={styles.input}
        />

        <View style={styles.inlineRow}>
          <View style={styles.inlineItem}>
            <Text style={styles.label}>当前年级</Text>
            <TextInput
              value={draft.childGrade}
              onChangeText={(value) => updateField('childGrade', value)}
              placeholder="例如：三年级"
              placeholderTextColor={palette.muted}
              style={styles.input}
            />
          </View>
          <View style={styles.inlineItem}>
            <Text style={styles.label}>所在城市</Text>
            <TextInput
              value={draft.city}
              onChangeText={(value) => updateField('city', value)}
              placeholder="例如：上海"
              placeholderTextColor={palette.muted}
              style={styles.input}
            />
          </View>
        </View>
      </View>

      <SectionTitle
        eyebrow="提醒节奏"
        title="把学习和阅读提醒做得克制，但有陪伴感"
        subtitle="免费产品也可以把高频陪伴做扎实，不靠付费提醒去制造焦虑。"
      />
      <View style={styles.card}>
        <Text style={styles.label}>每日阅读目标</Text>
        <View style={styles.goalWrap}>
          {readingGoalOptions.map((minutes) => {
            const active = draft.readingGoalMinutes === minutes;

            return (
              <Pressable
                key={minutes}
                style={[styles.goalChip, active ? styles.goalChipActive : null]}
                onPress={() => updateField('readingGoalMinutes', minutes)}>
                <Text style={[styles.goalChipText, active ? styles.goalChipTextActive : null]}>
                  {minutes} 分钟
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.inlineRow}>
          <View style={styles.inlineItem}>
            <Text style={styles.label}>作业提醒</Text>
            <TextInput
              value={draft.homeworkReminderTime}
              onChangeText={(value) => updateField('homeworkReminderTime', value)}
              placeholder="19:00"
              placeholderTextColor={palette.muted}
              style={styles.input}
            />
          </View>
          <View style={styles.inlineItem}>
            <Text style={styles.label}>阅读提醒</Text>
            <TextInput
              value={draft.readingReminderTime}
              onChangeText={(value) => updateField('readingReminderTime', value)}
              placeholder="20:30"
              placeholderTextColor={palette.muted}
              style={styles.input}
            />
          </View>
        </View>
      </View>

      <SectionTitle
        eyebrow="模式开关"
        title="把社区、周报和安静时段这些边界明确写出来"
        subtitle="这一块会决定家庭看到什么、什么时候提醒，以及是否优先保护孩子的使用环境。"
      />
      <View style={styles.card}>
        <SettingToggle
          title="家长模式"
          description="更强调讲题回放、周报和管理入口。"
          value={draft.parentModeEnabled}
          onValueChange={(value) => updateField('parentModeEnabled', value)}
        />

        <SettingToggle
          title="社区入口"
          description="需要时可直接关闭互助社区，只保留学习和阅读。"
          value={draft.communityEnabled}
          onValueChange={(value) => updateField('communityEnabled', value)}
        />

        <SettingToggle
          title="每周成长小结"
          description="后面可以把学习、阅读、社区轨迹汇成一份周报。"
          value={draft.weeklySummaryEnabled}
          onValueChange={(value) => updateField('weeklySummaryEnabled', value)}
        />

        <SettingToggle
          title="安静时段"
          description="减少夜间提醒，也为后面的未成年人保护策略留接口。"
          value={draft.quietHoursEnabled}
          onValueChange={(value) => updateField('quietHoursEnabled', value)}
          showDivider={false}
        />

        <Text style={styles.label}>安静时段范围</Text>
        <TextInput
          value={draft.quietHoursRange}
          onChangeText={(value) => updateField('quietHoursRange', value)}
          placeholder="例如：22:00-07:00"
          placeholderTextColor={palette.muted}
          style={[styles.input, !draft.quietHoursEnabled ? styles.inputMuted : null]}
          editable={draft.quietHoursEnabled}
        />
      </View>

      <SectionTitle
        eyebrow="保存设置"
        title="先做能长期用的基础管理，不急着堆复杂功能"
        subtitle="这也是为什么前面很多界面会有说明文案，它们先承担了原型阶段的产品定义工作，现在我在逐步把它们替换成真功能。"
      />
      <View style={styles.actionCard}>
        <Pressable
          style={[styles.primaryButton, saving ? styles.buttonDisabled : null]}
          onPress={handleSave}
          disabled={saving || resetting}>
          <Text style={styles.primaryButtonText}>{saving ? '正在保存...' : '保存家庭设置'}</Text>
        </Pressable>

        <Pressable
          style={[styles.secondaryButton, resetting ? styles.buttonDisabled : null]}
          onPress={handleReset}
          disabled={saving || resetting}>
          <Text style={styles.secondaryButtonText}>{resetting ? '恢复中...' : '恢复默认配置'}</Text>
        </Pressable>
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
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  loadingText: {
    fontSize: 13,
    color: palette.muted,
  },
  successText: {
    fontSize: 13,
    lineHeight: 20,
    color: palette.plum,
  },
  errorText: {
    fontSize: 13,
    lineHeight: 20,
    color: palette.coral,
  },
  overviewCard: {
    backgroundColor: palette.paper,
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: palette.line,
    marginBottom: 20,
    gap: 6,
  },
  overviewTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: palette.ink,
  },
  overviewMeta: {
    fontSize: 14,
    fontWeight: '700',
    color: palette.ink,
  },
  overviewDescription: {
    fontSize: 14,
    lineHeight: 22,
    color: palette.muted,
  },
  overviewFootnote: {
    fontSize: 13,
    lineHeight: 20,
    color: palette.plum,
  },
  card: {
    backgroundColor: palette.paper,
    borderRadius: 26,
    padding: 20,
    borderWidth: 1,
    borderColor: palette.line,
    marginBottom: 20,
    gap: 10,
  },
  label: {
    fontSize: 14,
    fontWeight: '800',
    color: palette.ink,
    marginTop: 4,
  },
  input: {
    borderRadius: 18,
    borderWidth: 1,
    borderColor: palette.line,
    backgroundColor: palette.background,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    lineHeight: 22,
    color: palette.ink,
  },
  inputMuted: {
    opacity: 0.55,
  },
  inlineRow: {
    flexDirection: 'row',
    gap: 12,
  },
  inlineItem: {
    flex: 1,
    gap: 6,
  },
  goalWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 4,
  },
  goalChip: {
    borderRadius: 999,
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: palette.paper,
    borderWidth: 1,
    borderColor: palette.line,
  },
  goalChipActive: {
    backgroundColor: palette.plum,
    borderColor: palette.plum,
  },
  goalChipText: {
    fontSize: 13,
    fontWeight: '700',
    color: palette.ink,
  },
  goalChipTextActive: {
    color: palette.paper,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingVertical: 2,
  },
  toggleRowDivider: {
    paddingBottom: 14,
    marginBottom: 2,
    borderBottomWidth: 1,
    borderBottomColor: palette.line,
  },
  toggleCopy: {
    flex: 1,
    gap: 4,
  },
  toggleTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: palette.ink,
  },
  toggleDescription: {
    fontSize: 13,
    lineHeight: 20,
    color: palette.muted,
  },
  toggleButton: {
    width: 54,
    height: 32,
    borderRadius: 999,
    padding: 3,
    justifyContent: 'center',
    backgroundColor: palette.line,
  },
  toggleButtonActive: {
    backgroundColor: palette.plum,
  },
  toggleThumb: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: palette.paper,
    shadowColor: '#0000001f',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 4,
    elevation: 2,
  },
  toggleThumbActive: {
    alignSelf: 'flex-end',
  },
  actionCard: {
    backgroundColor: palette.paper,
    borderRadius: 26,
    padding: 18,
    borderWidth: 1,
    borderColor: palette.line,
    gap: 12,
  },
  primaryButton: {
    borderRadius: 18,
    backgroundColor: palette.plum,
    paddingVertical: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonText: {
    fontSize: 15,
    fontWeight: '800',
    color: palette.paper,
  },
  secondaryButton: {
    borderRadius: 18,
    backgroundColor: palette.plumSoft,
    paddingVertical: 15,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: palette.line,
  },
  secondaryButtonText: {
    fontSize: 15,
    fontWeight: '800',
    color: palette.plum,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
});
