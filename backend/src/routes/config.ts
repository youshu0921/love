import { Router } from 'express';

import { getOcrRuntimeStatus } from '../services/ocr/index.js';
import { getState } from '../lib/store.js';

const router = Router();

type ReadinessTask = {
  id: string;
  title: string;
  description: string;
  owner: 'you' | 'codex' | 'shared';
  status: 'ready' | 'pending' | 'in-progress';
  actionHint: string;
};

router.get('/free-promise', async (_req, res) => {
  const state = await getState();
  res.json(state.freePromise);
});

router.get('/readiness', async (_req, res) => {
  const ocr = getOcrRuntimeStatus();

  const tasks: ReadinessTask[] = [
    {
      id: 'backend-foundation',
      title: '本地后端、SQLite 和上传落盘',
      description: '这部分已经打通，学习图片、运营看板和家庭设置都能真实写入本地后端。',
      owner: 'codex',
      status: 'ready',
      actionHint: '继续在这个基础上接账号、审核日志和正式部署。',
    },
    {
      id: 'ocr-key',
      title: '提供真实 OCR 的 API Key',
      description:
        '如果要启用真实题图识别，需要提供 OpenAI API Key；现在项目已经支持自动切换和失败回退。',
      owner: 'you',
      status: ocr.ready && ocr.activeProvider === 'openai-vision' ? 'ready' : 'pending',
      actionHint: '在 backend/.env 中配置 OCR_PROVIDER=openai 和 OPENAI_API_KEY。',
    },
    {
      id: 'ocr-tuning',
      title: '继续打磨 OCR 识别和后续讲题链路',
      description: '等真实 key 就绪后，我可以继续做识别效果调优、题型分类和正式 AI 讲题输出。',
      owner: 'codex',
      status: ocr.ready ? 'in-progress' : 'pending',
      actionHint: '我这边下一步可以接真实识别后的结构化讲题和错题归档。',
    },
    {
      id: 'reading-sources',
      title: '确认可免费使用的图书资源来源',
      description:
        '阅读模块如果要继续往前做，需要明确哪些书能合法免费读，哪些只能做导读、书单或跳转外部资源。',
      owner: 'you',
      status: 'pending',
      actionHint: '整理一份可公开使用的免费图书来源清单，至少先给 10 到 20 本样例。',
    },
    {
      id: 'reading-curation',
      title: '补图书详情、导读和年龄分层策略',
      description: '资源来源明确后，我可以把阅读模块继续升级成更完整的免费书架和导读体验。',
      owner: 'codex',
      status: 'pending',
      actionHint: '拿到样例书单后，我来补详情页、推荐逻辑和阅读记录沉淀。',
    },
    {
      id: 'community-rules',
      title: '确定求助 / 资助社区的审核规则',
      description: '互助模块涉及风险较高，至少要明确哪些能发、哪些要驳回、哪些需要补充证明材料。',
      owner: 'you',
      status: 'pending',
      actionHint: '给我一版简单规则，我就能继续做审核标签、驳回原因和风险提醒。',
    },
    {
      id: 'community-risk-controls',
      title: '继续补举报、风控和审核留痕',
      description: '规则明确后，我会把社区治理链路继续做完整，不让它停在“只能通过”的演示状态。',
      owner: 'codex',
      status: 'pending',
      actionHint: '后面我会补驳回、举报、备注和审核日志。',
    },
    {
      id: 'real-device-preview',
      title: '准备真机联调地址',
      description: '如果你要用手机预览，需要确认同一局域网并提供可访问的本机 IP。',
      owner: 'you',
      status: 'pending',
      actionHint: '把 EXPO_PUBLIC_API_BASE_URL 改成你的局域网 IP 地址。',
    },
    {
      id: 'branding',
      title: '确定正式名称、Logo 和对外介绍',
      description: '后面做登录页、分享页、安装包和演示材料时，需要统一品牌素材。',
      owner: 'you',
      status: 'pending',
      actionHint: '给我名字偏好、Slogan 和 logo 方向，我来继续做页面统一。',
    },
    {
      id: 'release-direction',
      title: '确定第一阶段上线方向',
      description:
        '需要提前定一下先做微信生态、小程序、H5、安卓包还是继续原生 App，不同方向会影响后续技术取舍。',
      owner: 'you',
      status: 'ready',
      actionHint: '已确定优先做小程序，后续我会按“小程序先验证、App 后续深化”的方向收敛设计。',
    },
    {
      id: 'mini-program-adaptation',
      title: '按小程序方向收敛产品和技术方案',
      description:
        '既然第一阶段优先做小程序，后面我会优先考虑分享链路、微信内转化和适合小程序的能力边界。',
      owner: 'codex',
      status: 'in-progress',
      actionHint: '我下一步会开始补小程序优先的功能拆分和落地建议。',
    },
  ];

  const summary = tasks.reduce(
    (acc, item) => {
      if (item.status === 'ready') {
        acc.ready += 1;
      } else if (item.status === 'in-progress') {
        acc.inProgress += 1;
      } else {
        acc.pending += 1;
      }

      if (item.owner === 'you' && item.status !== 'ready') {
        acc.youPending += 1;
      }

      if (item.owner === 'codex' && item.status !== 'ready') {
        acc.codexPending += 1;
      }

      if (item.owner === 'shared' && item.status !== 'ready') {
        acc.sharedPending += 1;
      }

      return acc;
    },
    {
      ready: 0,
      inProgress: 0,
      pending: 0,
      youPending: 0,
      codexPending: 0,
      sharedPending: 0,
    },
  );

  res.json({
    generatedAt: new Date().toISOString(),
    project: {
      name: '青苗成长',
      positioning: '免费家庭成长 App',
    },
    ocr,
    summary,
    nextRecommendedAction: ocr.ready
      ? 'OCR 已具备继续打磨条件，下一步可以开始做真实识别后的 AI 讲题和错题归档优化。'
      : '最优先的一步是补 OpenAI API Key，这样拍题模块才能切到真实 OCR 识别。',
    tasks,
  });
});

export default router;
