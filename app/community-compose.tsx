import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { DetailScreen } from '@/components/DetailScreen';
import { type CommunityPostDraft, useStudyData } from '@/components/StudyDataProvider';
import { palette } from '@/constants/Colors';
import { type CommunityZone } from '@/data/community-templates';

const zones: CommunityZone[] = ['求助', '资助', '交流'];

export default function CommunityComposeScreen() {
  const { createCommunityPost } = useStudyData();
  const [draft, setDraft] = useState<CommunityPostDraft>({
    zone: '求助',
    title: '',
    summary: '',
    content: '',
    location: '',
    contactHint: '',
  });
  const [errorText, setErrorText] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const canSubmit =
    draft.title.trim().length >= 6 &&
    draft.summary.trim().length >= 10 &&
    draft.content.trim().length >= 20 &&
    draft.location.trim().length >= 2;

  const updateField = <K extends keyof CommunityPostDraft>(key: K, value: CommunityPostDraft[K]) => {
    setDraft((current) => ({ ...current, [key]: value }));
    if (errorText) {
      setErrorText('');
    }
  };

  const handleSubmit = async () => {
    if (!canSubmit || submitting) {
      setErrorText('标题、摘要、正文和地点先补充完整，再发布会更稳。');
      return;
    }

    setSubmitting(true);

    try {
      const post = await createCommunityPost({
        ...draft,
        title: draft.title.trim(),
        summary: draft.summary.trim(),
        content: draft.content.trim(),
        location: draft.location.trim(),
        contactHint:
          draft.contactHint.trim() || '建议优先通过平台公开沟通，不私下转账，不先泄露隐私信息。',
      });

      router.replace({
        pathname: '/community-post/[id]',
        params: { id: post.id },
      });
    } catch {
      setErrorText('发布失败了，稍后再试一次。');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DetailScreen
      eyebrow="发布新帖"
      title="先把信息说清楚，再让社区看见"
      subtitle="这版发帖会默认进入待审核状态，尽量把免费社区的安全边界先立起来。"
      accentColor={palette.blue}
      accentSoftColor={palette.blueSoft}>
      <View style={styles.card}>
        <Text style={styles.label}>帖子类型</Text>
        <View style={styles.zoneWrap}>
          {zones.map((zone) => {
            const active = draft.zone === zone;

            return (
              <Pressable
                key={zone}
                style={[styles.zoneChip, active ? styles.zoneChipActive : null]}
                onPress={() => updateField('zone', zone)}>
                <Text style={[styles.zoneChipText, active ? styles.zoneChipTextActive : null]}>
                  {zone}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={styles.label}>标题</Text>
        <TextInput
          value={draft.title}
          onChangeText={(value) => updateField('title', value)}
          placeholder="用一句话说清楚这条帖子的核心内容"
          placeholderTextColor={palette.muted}
          style={styles.input}
        />

        <Text style={styles.label}>地点</Text>
        <TextInput
          value={draft.location}
          onChangeText={(value) => updateField('location', value)}
          placeholder="例如：湖北襄阳、北京海淀"
          placeholderTextColor={palette.muted}
          style={styles.input}
        />

        <Text style={styles.label}>摘要</Text>
        <TextInput
          value={draft.summary}
          onChangeText={(value) => updateField('summary', value)}
          placeholder="先写 1-2 句摘要，方便社区快速判断信息是否清楚"
          placeholderTextColor={palette.muted}
          style={[styles.input, styles.multilineSmall]}
          multiline
          textAlignVertical="top"
        />

        <Text style={styles.label}>正文</Text>
        <TextInput
          value={draft.content}
          onChangeText={(value) => updateField('content', value)}
          placeholder="把背景、需求、希望得到的帮助方式、后续反馈方式写完整"
          placeholderTextColor={palette.muted}
          style={[styles.input, styles.multilineLarge]}
          multiline
          textAlignVertical="top"
        />

        <Text style={styles.label}>联系提示</Text>
        <TextInput
          value={draft.contactHint}
          onChangeText={(value) => updateField('contactHint', value)}
          placeholder="例如：优先通过平台留言，不私下转账"
          placeholderTextColor={palette.muted}
          style={[styles.input, styles.multilineSmall]}
          multiline
          textAlignVertical="top"
        />

        {errorText ? <Text style={styles.errorText}>{errorText}</Text> : null}

        <Pressable
          style={[styles.submitButton, (!canSubmit || submitting) ? styles.submitButtonDisabled : null]}
          onPress={handleSubmit}>
          <Text style={styles.submitButtonText}>{submitting ? '发布中...' : '发布到社区'}</Text>
        </Pressable>
      </View>
    </DetailScreen>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: palette.paper,
    borderRadius: 26,
    padding: 20,
    borderWidth: 1,
    borderColor: palette.line,
    gap: 10,
  },
  label: {
    fontSize: 14,
    fontWeight: '800',
    color: palette.ink,
    marginTop: 4,
  },
  zoneWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 4,
  },
  zoneChip: {
    borderRadius: 999,
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: palette.paper,
    borderWidth: 1,
    borderColor: palette.line,
  },
  zoneChipActive: {
    backgroundColor: palette.blue,
    borderColor: palette.blue,
  },
  zoneChipText: {
    fontSize: 13,
    fontWeight: '700',
    color: palette.ink,
  },
  zoneChipTextActive: {
    color: palette.paper,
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
  multilineSmall: {
    minHeight: 88,
  },
  multilineLarge: {
    minHeight: 140,
  },
  errorText: {
    fontSize: 13,
    lineHeight: 20,
    color: palette.coral,
  },
  submitButton: {
    borderRadius: 18,
    backgroundColor: palette.blue,
    paddingVertical: 15,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    fontSize: 15,
    fontWeight: '800',
    color: palette.paper,
  },
});
