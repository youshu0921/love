import Ionicons from '@expo/vector-icons/Ionicons';
import * as ImagePicker from 'expo-image-picker';
import { Link } from 'expo-router';
import { useMemo, useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { DetailScreen } from '@/components/DetailScreen';
import { SectionTitle } from '@/components/SectionTitle';
import { useStudyData } from '@/components/StudyDataProvider';
import { palette } from '@/constants/Colors';
import { recognizeStudyCapture } from '@/lib/app-api';
import { getApiBaseUrl } from '@/lib/api';
import { studyTemplates, type StudyTemplate } from '@/data/study-templates';

const stageLabels = ['拍题准备', '识题完成', '讲解完成'];

type PickedStudyAsset = {
  uri: string;
  base64?: string | null;
  fileName?: string | null;
  mimeType?: string | null;
  source: 'camera' | 'library';
};

function createUploadName(source: 'camera' | 'library', templateId: string) {
  return `${source}-${templateId}-${Date.now()}.jpg`;
}

export default function StudyDemoScreen() {
  const { recordSession, saveWrongBookEntry } = useStudyData();
  const [stage, setStage] = useState(0);
  const [selectedTemplateId, setSelectedTemplateId] = useState(studyTemplates[0].id);
  const [selectedAsset, setSelectedAsset] = useState<PickedStudyAsset | null>(null);
  const [uploadedImageUri, setUploadedImageUri] = useState<string | undefined>();
  const [showPracticeAnswer, setShowPracticeAnswer] = useState(false);
  const [statusMessage, setStatusMessage] = useState('先选一张作业图片，再开始识题演示。');
  const [savedMessage, setSavedMessage] = useState('');
  const [backendNote, setBackendNote] = useState('');
  const [recognizedQuestion, setRecognizedQuestion] = useState('');
  const [explainedTemplate, setExplainedTemplate] = useState<StudyTemplate | null>(null);
  const [busyAction, setBusyAction] = useState<'recognize' | 'explain' | 'save' | null>(null);

  const selectedTemplate = useMemo(
    () => studyTemplates.find((item) => item.id === selectedTemplateId) ?? studyTemplates[0],
    [selectedTemplateId],
  );
  const activeTemplate = explainedTemplate ?? selectedTemplate;
  const selectedImageUri = selectedAsset?.uri;
  const persistableImageUri = uploadedImageUri ?? selectedImageUri;

  const isRecognized = stage >= 1;
  const isExplained = stage >= 2;
  const isBusy = busyAction !== null;

  const resetFlow = (message: string) => {
    setStage(0);
    setShowPracticeAnswer(false);
    setSavedMessage('');
    setBackendNote('');
    setRecognizedQuestion('');
    setExplainedTemplate(null);
    setUploadedImageUri(undefined);
    setStatusMessage(message);
  };

  const handlePickFromLibrary = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        base64: true,
        quality: 0.8,
      });

      if (result.canceled) {
        return;
      }

      const asset = result.assets[0];
      if (!asset?.uri) {
        return;
      }

      setSelectedAsset({
        uri: asset.uri,
        base64: asset.base64,
        fileName: asset.fileName,
        mimeType: asset.mimeType,
        source: 'library',
      });
      resetFlow('已选中图片，下一步会先上传到本地后端，再走 OCR 占位识题。');
    } catch {
      setStatusMessage('打开相册失败了，可以稍后再试，或者直接用拍照入口。');
    }
  };

  const handleOpenCamera = async () => {
    try {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) {
        setStatusMessage('还没有拿到相机权限，先从相册选图也可以继续演示。');
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        base64: true,
        quality: 0.8,
      });

      if (result.canceled) {
        return;
      }

      const asset = result.assets[0];
      if (!asset?.uri) {
        return;
      }

      setSelectedAsset({
        uri: asset.uri,
        base64: asset.base64,
        fileName: asset.fileName,
        mimeType: asset.mimeType,
        source: 'camera',
      });
      resetFlow('拍题成功，下一步会先上传到本地后端，再生成识题和讲解结果。');
    } catch {
      setStatusMessage('打开相机失败了，可以先从相册选一张题目图片继续。');
    }
  };

  const handlePrimaryAction = async () => {
    if (isBusy) {
      return;
    }

    if (stage === 0) {
      if (!selectedAsset?.uri) {
        setStatusMessage('先选一张作业图片，再开始识题演示。');
        return;
      }

      setBusyAction('recognize');
      setSavedMessage('');
      setShowPracticeAnswer(false);

      try {
        const result = await recognizeStudyCapture({
          templateId: selectedTemplate.id,
          imageBase64: selectedAsset.base64 ?? undefined,
          filename:
            selectedAsset.fileName ??
            createUploadName(selectedAsset.source, selectedTemplate.id),
          mimeType: selectedAsset.mimeType ?? 'image/jpeg',
          source: selectedAsset.source,
        });

        setExplainedTemplate(result.template);
        setSelectedTemplateId(result.template.id);
        setRecognizedQuestion(result.recognizedQuestion);
        setUploadedImageUri(result.image ? `${getApiBaseUrl()}${result.image.publicPath}` : undefined);
        setBackendNote(result.message);
        setStage(1);
        setStatusMessage('识题完成，图片已落到本地后端，下一步可以生成学习记录和讲解结果。');
      } catch {
        setExplainedTemplate(selectedTemplate);
        setRecognizedQuestion(selectedTemplate.questionText);
        setUploadedImageUri(undefined);
        setBackendNote('当前后端识题接口没有返回结果，先使用本地模板继续演示。');
        setStage(1);
        setStatusMessage('识题完成，当前先按本地模板继续，方便保持演示不断。');
      } finally {
        setBusyAction(null);
      }

      return;
    }

    if (stage === 1) {
      setBusyAction('explain');

      try {
        await recordSession(activeTemplate, persistableImageUri);
        setStage(2);
        setStatusMessage('AI 讲解已生成，并且已经同步写入学习记录。');
      } finally {
        setBusyAction(null);
      }

      return;
    }

    resetFlow('演示已经重置，你可以换一张图片或换一个学科模板继续体验。');
  };

  const handleSaveWrongBook = async () => {
    if (busyAction === 'save') {
      return;
    }

    setBusyAction('save');

    try {
      await saveWrongBookEntry(activeTemplate, persistableImageUri);
      setSavedMessage('已经加入错题本，现在去错题页就能看到这条新记录。');
    } finally {
      setBusyAction(null);
    }
  };

  const primaryLabel =
    stage === 0
      ? busyAction === 'recognize'
        ? '识题中...'
        : '开始识题'
      : stage === 1
        ? busyAction === 'explain'
          ? '生成中...'
          : '生成 AI 讲解'
        : '重新演示一遍';

  return (
    <DetailScreen
      eyebrow="拍题演示"
      title="先把拍题、识题、讲解和沉淀串成一条线"
      subtitle="这一版已经不是纯前端假流程了。识题阶段会优先调用本地后端接口，再把结果同步到学习记录和错题本。"
      accentColor={palette.teal}
      accentSoftColor={palette.tealSoft}>
      <View style={styles.stageCard}>
        {stageLabels.map((label, index) => {
          const active = index <= stage;

          return (
            <View key={label} style={styles.stageItem}>
              <View style={[styles.stageDot, active ? styles.stageDotActive : null]}>
                <Text style={[styles.stageDotText, active ? styles.stageDotTextActive : null]}>{index + 1}</Text>
              </View>
              <Text style={[styles.stageText, active ? styles.stageTextActive : null]}>{label}</Text>
            </View>
          );
        })}
      </View>

      <View style={styles.statusCard}>
        <Ionicons name="sparkles-outline" size={18} color={palette.teal} />
        <Text style={styles.statusText}>{statusMessage}</Text>
      </View>

      <View style={styles.captureCard}>
        <View style={styles.capturePreview}>
          {selectedImageUri ? (
            <Image source={{ uri: selectedImageUri }} style={styles.previewImage} />
          ) : (
            <>
              <Ionicons name="camera-outline" size={34} color={palette.teal} />
              <Text style={styles.captureTitle}>题目拍照区</Text>
              <Text style={styles.captureDescription}>先从相册选图，或者直接拍一张作业题目照片。</Text>
            </>
          )}
        </View>

        <View style={styles.captureActions}>
          <Pressable style={styles.secondaryButton} onPress={handlePickFromLibrary}>
            <Ionicons name="images-outline" size={18} color={palette.teal} />
            <Text style={styles.secondaryButtonText}>从相册选图</Text>
          </Pressable>
          <Pressable style={styles.secondaryButton} onPress={handleOpenCamera}>
            <Ionicons name="camera-outline" size={18} color={palette.teal} />
            <Text style={styles.secondaryButtonText}>直接拍题</Text>
          </Pressable>
        </View>

        <Pressable style={[styles.primaryButton, isBusy ? styles.disabledButton : null]} onPress={handlePrimaryAction}>
          <Text style={styles.primaryButtonText}>{primaryLabel}</Text>
        </Pressable>
      </View>

      <View style={styles.card}>
        <SectionTitle
          eyebrow="学科模板"
          title="先选一个当前图片最接近的讲解模板"
          subtitle="后端现在返回的是本地讲题模板，后面可以继续替换成真正的 OCR 和大模型解题服务。"
        />
        <View style={styles.templateWrap}>
          {studyTemplates.map((item) => {
            const active = item.id === selectedTemplate.id;

            return (
              <Pressable
                key={item.id}
                style={[styles.templateChip, active ? styles.templateChipActive : null]}
                onPress={() => {
                  setSelectedTemplateId(item.id);
                  setSavedMessage('');

                  if (stage >= 1) {
                    setExplainedTemplate(null);
                    setRecognizedQuestion('');
                    setBackendNote('');
                    setUploadedImageUri(undefined);
                    setStatusMessage('已切换模板，重新点一次“开始识题”会用新的模板请求后端。');
                    setStage(0);
                  }
                }}>
                <Text style={[styles.templateChipText, active ? styles.templateChipTextActive : null]}>
                  {item.subject} · {item.title}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {isRecognized ? (
        <View style={styles.card}>
          <SectionTitle
            eyebrow="识别结果"
            title="题目已经识别完成"
            subtitle="这里展示的是后端返回的识题内容和讲题模板，后面可以继续替换成真实 OCR 输出。"
          />
          <Text style={styles.questionText}>{recognizedQuestion || activeTemplate.questionText}</Text>
          <View style={styles.tagWrap}>
            {activeTemplate.tags.map((item) => (
              <View key={item} style={styles.tag}>
                <Text style={styles.tagText}>{item}</Text>
              </View>
            ))}
          </View>
          {backendNote ? (
            <View style={styles.backendNoteCard}>
              <Ionicons name="server-outline" size={16} color={palette.teal} />
              <Text style={styles.backendNoteText}>{backendNote}</Text>
            </View>
          ) : null}
        </View>
      ) : null}

      {isExplained ? (
        <>
          <View style={styles.card}>
            <SectionTitle
              eyebrow="AI 讲解"
              title="先讲思路，再给步骤"
              subtitle="这也是后面真正接入大模型时，建议继续保留的输出结构。"
            />
            <View style={styles.tipCard}>
              <Text style={styles.tipLabel}>核心思路</Text>
              <Text style={styles.tipText}>{activeTemplate.coreIdea}</Text>
            </View>
            <View style={styles.stepWrap}>
              {activeTemplate.explanationSteps.map((item, index) => (
                <View key={item} style={styles.stepRow}>
                  <View style={styles.stepBadge}>
                    <Text style={styles.stepBadgeText}>{index + 1}</Text>
                  </View>
                  <Text style={styles.stepText}>{item}</Text>
                </View>
              ))}
            </View>
          </View>

          <View style={styles.card}>
            <SectionTitle
              eyebrow="知识点"
              title="讲完以后顺手沉淀知识点和易错点"
              subtitle="这样错题本、家长周报和后面要做的成长总结才真正有数据基础。"
            />
            <View style={styles.tagWrap}>
              {activeTemplate.knowledgePoints.map((item) => (
                <View key={item} style={styles.tag}>
                  <Text style={styles.tagText}>{item}</Text>
                </View>
              ))}
            </View>
          </View>

          <View style={styles.card}>
            <SectionTitle
              eyebrow="同类题"
              title="讲完就练，帮助孩子当场巩固"
              subtitle="先练一题同类型题，效果通常会比只看答案好很多。"
            />
            <Text style={styles.questionText}>{activeTemplate.practiceQuestion}</Text>
            {showPracticeAnswer ? (
              <View style={styles.practiceAnswerCard}>
                <Text style={styles.practiceAnswerText}>{activeTemplate.practiceAnswer}</Text>
              </View>
            ) : null}
            <Pressable style={styles.ghostButton} onPress={() => setShowPracticeAnswer((current) => !current)}>
              <Text style={styles.ghostButtonText}>{showPracticeAnswer ? '收起示例答案' : '展开示例答案'}</Text>
            </Pressable>
          </View>

          {savedMessage ? (
            <View style={styles.savedCard}>
              <Ionicons name="checkmark-circle-outline" size={18} color={palette.green} />
              <Text style={styles.savedText}>{savedMessage}</Text>
            </View>
          ) : null}

          <View style={styles.actionRow}>
            <Pressable
              style={[styles.linkButton, busyAction === 'save' ? styles.disabledButton : null]}
              onPress={handleSaveWrongBook}>
              <Ionicons name="book-outline" size={18} color={palette.paper} />
              <Text style={styles.linkButtonText}>{busyAction === 'save' ? '保存中...' : '存入错题本'}</Text>
            </Pressable>
            <Link href="/wrong-book" asChild>
              <Pressable style={styles.lightButton}>
                <Ionicons name="albums-outline" size={18} color={palette.teal} />
                <Text style={styles.lightButtonText}>查看错题本</Text>
              </Pressable>
            </Link>
          </View>

          <Link href="/parent-report" asChild>
            <Pressable style={styles.reportButton}>
              <Ionicons name="bar-chart-outline" size={18} color={palette.plum} />
              <Text style={styles.reportButtonText}>查看家长周报</Text>
            </Pressable>
          </Link>
        </>
      ) : null}
    </DetailScreen>
  );
}

const styles = StyleSheet.create({
  stageCard: {
    backgroundColor: palette.paper,
    borderRadius: 24,
    padding: 18,
    borderWidth: 1,
    borderColor: palette.line,
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 16,
  },
  stageItem: {
    flex: 1,
    alignItems: 'center',
    gap: 8,
  },
  stageDot: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: palette.sand,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stageDotActive: {
    backgroundColor: palette.teal,
  },
  stageDotText: {
    fontSize: 13,
    fontWeight: '800',
    color: palette.muted,
  },
  stageDotTextActive: {
    color: palette.paper,
  },
  stageText: {
    fontSize: 12,
    fontWeight: '700',
    color: palette.muted,
  },
  stageTextActive: {
    color: palette.ink,
  },
  statusCard: {
    backgroundColor: palette.paper,
    borderRadius: 22,
    padding: 16,
    borderWidth: 1,
    borderColor: palette.line,
    marginBottom: 16,
    flexDirection: 'row',
    gap: 10,
    alignItems: 'flex-start',
  },
  statusText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 22,
    color: palette.ink,
  },
  captureCard: {
    backgroundColor: palette.paper,
    borderRadius: 28,
    padding: 20,
    borderWidth: 1,
    borderColor: palette.line,
    marginBottom: 16,
    gap: 16,
  },
  capturePreview: {
    minHeight: 220,
    borderRadius: 24,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: palette.teal,
    backgroundColor: palette.tealSoft,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    gap: 10,
    overflow: 'hidden',
  },
  previewImage: {
    width: '100%',
    height: 220,
  },
  captureTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: palette.ink,
  },
  captureDescription: {
    fontSize: 14,
    lineHeight: 22,
    color: palette.muted,
    textAlign: 'center',
  },
  captureActions: {
    flexDirection: 'row',
    gap: 12,
  },
  primaryButton: {
    borderRadius: 18,
    backgroundColor: palette.teal,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonText: {
    fontSize: 15,
    fontWeight: '800',
    color: palette.paper,
  },
  secondaryButton: {
    flex: 1,
    borderRadius: 18,
    backgroundColor: palette.tealSoft,
    paddingVertical: 13,
    paddingHorizontal: 14,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  secondaryButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: palette.teal,
  },
  disabledButton: {
    opacity: 0.7,
  },
  card: {
    backgroundColor: palette.paper,
    borderRadius: 26,
    padding: 20,
    borderWidth: 1,
    borderColor: palette.line,
    marginBottom: 16,
  },
  templateWrap: {
    gap: 10,
  },
  templateChip: {
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 12,
    backgroundColor: palette.sand,
  },
  templateChipActive: {
    backgroundColor: palette.teal,
  },
  templateChipText: {
    fontSize: 14,
    fontWeight: '700',
    color: palette.ink,
  },
  templateChipTextActive: {
    color: palette.paper,
  },
  questionText: {
    fontSize: 16,
    lineHeight: 25,
    color: palette.ink,
    fontWeight: '700',
    marginBottom: 14,
  },
  tagWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  tag: {
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: palette.tealSoft,
  },
  tagText: {
    fontSize: 12,
    fontWeight: '700',
    color: palette.teal,
  },
  backendNoteCard: {
    marginTop: 14,
    borderRadius: 18,
    backgroundColor: palette.sand,
    padding: 14,
    flexDirection: 'row',
    gap: 10,
    alignItems: 'flex-start',
  },
  backendNoteText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 20,
    color: palette.ink,
  },
  tipCard: {
    borderRadius: 18,
    backgroundColor: palette.tealSoft,
    padding: 16,
    marginBottom: 14,
    gap: 6,
  },
  tipLabel: {
    fontSize: 12,
    fontWeight: '800',
    color: palette.teal,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  tipText: {
    fontSize: 14,
    lineHeight: 22,
    color: palette.ink,
  },
  stepWrap: {
    gap: 12,
  },
  stepRow: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'flex-start',
  },
  stepBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: palette.orangeSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  stepBadgeText: {
    fontSize: 12,
    fontWeight: '800',
    color: palette.orange,
  },
  stepText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 22,
    color: palette.ink,
  },
  practiceAnswerCard: {
    borderRadius: 18,
    backgroundColor: palette.orangeSoft,
    padding: 16,
    marginBottom: 12,
  },
  practiceAnswerText: {
    fontSize: 14,
    lineHeight: 22,
    color: palette.ink,
  },
  ghostButton: {
    borderRadius: 18,
    backgroundColor: palette.sand,
    paddingVertical: 13,
    alignItems: 'center',
  },
  ghostButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: palette.ink,
  },
  savedCard: {
    backgroundColor: palette.paper,
    borderRadius: 22,
    padding: 16,
    borderWidth: 1,
    borderColor: palette.line,
    marginBottom: 16,
    flexDirection: 'row',
    gap: 10,
    alignItems: 'flex-start',
  },
  savedText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 22,
    color: palette.ink,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  linkButton: {
    flex: 1,
    borderRadius: 18,
    backgroundColor: palette.teal,
    paddingVertical: 14,
    paddingHorizontal: 14,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  linkButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: palette.paper,
  },
  lightButton: {
    flex: 1,
    borderRadius: 18,
    backgroundColor: palette.tealSoft,
    paddingVertical: 14,
    paddingHorizontal: 14,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  lightButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: palette.teal,
  },
  reportButton: {
    borderRadius: 18,
    backgroundColor: palette.plumSoft,
    paddingVertical: 14,
    paddingHorizontal: 14,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  reportButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: palette.plum,
  },
});
