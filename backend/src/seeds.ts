import type {
  AppState,
  CommunityPost,
  FamilyProfile,
  ReadingBook,
  ReadingWishlistEntry,
  StudySession,
  StudyTemplate,
  WrongBookEntry,
} from './types.js';

const now = Date.now();

export const studyTemplates: StudyTemplate[] = [
  {
    id: 'math-fraction',
    subject: '数学',
    title: '分数应用题',
    questionText: '小明有 24 支铅笔，送给同学 1/3 后，还剩多少支？',
    tags: ['小学数学', '分数应用题', '容易出错'],
    coreIdea: '先求送出去了多少，再求剩下多少，不要把 1/3 直接当成剩余部分。',
    explanationSteps: [
      '先找单位“1”，题目里把原来铅笔总数当成整体。',
      '用 24 × 1/3 算出送出去的数量，等于 8 支。',
      '再用 24 - 8 得到剩下的铅笔数量，结果是 16 支。',
    ],
    knowledgePoints: ['分数应用题', '单位“1”判断', '乘法求部分量', '审题顺序'],
    practiceQuestion: '一盒彩笔有 30 支，用掉了 1/5，还剩多少支？',
    practiceAnswer: '先算用掉了多少：30 × 1/5 = 6，再算剩下多少：30 - 6 = 24 支。',
    weakPoint: '单位“1”容易找错',
    summary: '孩子容易把分数当成剩余部分，说明审题顺序和整体概念还需要强化。',
    reviewPlan: '2 天后复习',
  },
  {
    id: 'chinese-reading',
    subject: '语文',
    title: '阅读理解主旨题',
    questionText: '短文主要告诉了我们什么？请用一句完整的话概括。',
    tags: ['小学语文', '阅读理解', '概括主旨'],
    coreIdea: '先找反复出现的关键词，再把几段内容合起来概括中心，不要只抄某一句。',
    explanationSteps: [
      '先圈出文中反复出现的人物、事情或情感变化。',
      '想一想每一段都在围绕什么内容展开，找到共同点。',
      '最后用“这篇短文写了……告诉我们……”的句式整合成一句话。',
    ],
    knowledgePoints: ['阅读理解', '概括主旨', '关键词定位', '完整表达'],
    practiceQuestion: '读完文章后，用一句话说说作者最想表达的感受是什么？',
    practiceAnswer: '先抓住反复出现的情绪词，再用完整句概括作者的主要感受和原因。',
    weakPoint: '不会概括段落重点',
    summary: '孩子容易直接摘抄原句，说明还没建立“找关键词再归纳”的步骤意识。',
    reviewPlan: '明天复习',
  },
  {
    id: 'english-tense',
    subject: '英语',
    title: '一般现在时填空',
    questionText: 'My brother usually ____ to school at 7:00 every morning.',
    tags: ['小学英语', '一般现在时', '第三人称单数'],
    coreIdea: '先判断主语是不是第三人称单数，再根据频率词 usually 判断时态是一般现在时。',
    explanationSteps: [
      '看到 usually，可以先判断句子描述的是经常发生的动作，所以用一般现在时。',
      '主语是 My brother，属于第三人称单数。',
      '动词 go 要变成 goes，所以答案是 goes。',
    ],
    knowledgePoints: ['一般现在时', '第三人称单数', '频率副词', '动词变形'],
    practiceQuestion: 'She often ____ her homework after dinner.',
    practiceAnswer: 'often 提示一般现在时，主语 She 是第三人称单数，所以 do 要变成 does。',
    weakPoint: '第三人称单数变化不稳',
    summary: '孩子知道大概时态，但容易漏掉第三人称单数变化，说明规则还不够熟练。',
    reviewPlan: '本周复习',
  },
];

export const defaultStudySessions: StudySession[] = studyTemplates.map((template, index) => ({
  id: `seed-session-${template.id}`,
  templateId: template.id,
  subject: template.subject,
  title: template.title,
  questionText: template.questionText,
  createdAt: new Date(now - index * 43200000).toISOString(),
}));

export const defaultWrongBookEntries: WrongBookEntry[] = studyTemplates.map((template, index) => ({
  id: `seed-wrong-${template.id}`,
  templateId: template.id,
  subject: template.subject,
  title: template.title,
  questionText: template.questionText,
  weakPoint: template.weakPoint,
  summary: template.summary,
  reviewPlan: template.reviewPlan,
  knowledgePoints: template.knowledgePoints,
  createdAt: new Date(now - (index + 1) * 86400000).toISOString(),
}));

export const readingBooks: ReadingBook[] = [
  {
    id: 'picture-emotion-night',
    title: '晚安，小熊的情绪森林',
    author: '青苗绘本组',
    ageGroup: '3-6 岁',
    category: '绘本',
    description: '用睡前故事带孩子认识开心、害怕和失落，让亲子共读更有交流感。',
    highlight: '适合睡前 10 分钟亲子共读',
    sourceLabel: '公开版权绘本',
    isPublicResource: true,
    tags: ['睡前故事', '情绪启蒙', '亲子共读'],
    guide: [
      '先让孩子说说小熊今天最像哪一种心情。',
      '读到情绪变化时可以停下来问“如果是你，会怎么做？”。',
      '读完后用一句话复盘今天最想记住的情绪名字。',
    ],
  },
  {
    id: 'bridge-grade2-river',
    title: '小河边的秘密信',
    author: '桥梁阅读社',
    ageGroup: '6-9 岁',
    category: '桥梁书',
    description: '字数不长，章节清晰，适合刚从拼音读物过渡到完整故事的孩子。',
    highlight: '适合一年级到三年级建立独立阅读信心',
    sourceLabel: '合作免费试读',
    isPublicResource: true,
    tags: ['桥梁书', '独立阅读', '一年级到三年级'],
    guide: [
      '每读完一章，先请孩子用自己的话复述发生了什么。',
      '可以让孩子猜下一章会发生什么，增强继续读下去的兴趣。',
      '读完后鼓励孩子说出最喜欢的人物和原因。',
    ],
  },
  {
    id: 'science-grade3-stars',
    title: '我想知道星星为什么会亮',
    author: '小小科普站',
    ageGroup: '6-9 岁',
    category: '科普',
    description: '把孩子常问的天空问题拆成简短问答，适合好奇心旺盛的阶段。',
    highlight: '适合和学习模块联动做知识拓展',
    sourceLabel: '公开版权科普',
    isPublicResource: true,
    tags: ['科普启蒙', '天空', '问答式'],
    guide: [
      '先让孩子挑一个最想知道的问题，再开始读。',
      '读的时候可以把“你还想知道什么”记到想看清单里。',
      '读完后找一个问题去网上查更完整的资料，形成延伸阅读。',
    ],
  },
  {
    id: 'history-kids-heroes',
    title: '写给孩子的历史人物故事',
    author: '山海历史组',
    ageGroup: '9-12 岁',
    category: '历史',
    description: '通过短篇人物故事串联历史背景，适合喜欢故事化阅读的孩子。',
    highlight: '适合四年级以上做历史启蒙',
    sourceLabel: '合作导读书单',
    isPublicResource: true,
    tags: ['历史启蒙', '人物传记', '拓展阅读'],
    guide: [
      '先看人物生活的时代背景，再读人物经历，会更容易理解。',
      '鼓励孩子自己挑一个人物，讲给家里人听。',
      '如果孩子感兴趣，可以继续找同一时期的其他人物做串联阅读。',
    ],
  },
  {
    id: 'classic-family-west',
    title: '西游记少儿导读',
    author: '童书经典室',
    ageGroup: '9-12 岁',
    category: '名著',
    description: '不直接整本照搬，而是先用导读帮助孩子进入经典名著的阅读门槛。',
    highlight: '适合从经典导读过渡到完整原著',
    sourceLabel: '免费导读内容',
    isPublicResource: true,
    tags: ['名著', '导读', '经典阅读'],
    guide: [
      '先理解主线人物和目标，再去读章节会轻松很多。',
      '每次先读导读，再尝试读原文片段。',
      '孩子觉得难的词句可以记录到学习模块里做专项解释。',
    ],
  },
  {
    id: 'family-parent-dialogue',
    title: '陪孩子读书，也陪孩子说话',
    author: '家庭陪伴计划',
    ageGroup: '家庭共读',
    category: '家庭教育',
    description: '帮助家长把阅读时间变成亲子沟通时间，减少“读了但没有交流”的情况。',
    highlight: '适合家长先看，再带着方法去共读',
    sourceLabel: '公开版权家长书单',
    isPublicResource: true,
    tags: ['家庭教育', '亲子沟通', '家长方法'],
    guide: [
      '先挑一条最容易立刻实践的共读方法，不要一下子做太多。',
      '每次读完都留 2 分钟让孩子说感受，而不是马上提问。',
      '如果孩子不想聊内容，也可以先聊最喜欢的角色或画面。',
    ],
  },
];

export const defaultFavoriteBookIds = [readingBooks[0]?.id, readingBooks[3]?.id].filter(Boolean) as string[];
export const defaultRecentReadingBookIds = [readingBooks[1]?.id, readingBooks[0]?.id, readingBooks[4]?.id].filter(
  Boolean,
) as string[];
export const defaultWishlistEntries: ReadingWishlistEntry[] = [
  '我想看二年级桥梁书',
  '有没有适合睡前读的绘本',
  '想找孩子看的历史启蒙',
  '需要高质量英语分级读物',
].map((text, index) => ({
  id: `seed-wish-${index + 1}`,
  text,
  createdAt: new Date(now - index * 3600000).toISOString(),
}));

export const communitySeedPosts: CommunityPost[] = [
  {
    id: 'seed-help-school-books',
    zone: '求助',
    title: '乡村小学想补一批适合低年级的绘本',
    summary: '希望募集一批启蒙读物，后续由老师统一登记，并同步收到后的照片和清单。',
    content:
      '学校现在低年级孩子能轮流看的绘本比较少，想补一批识字启蒙和睡前故事类读物。希望以捐书为主，不走现金方式，收到后会由老师登记并在社区公开反馈。',
    author: '凉山公益老师',
    location: '四川凉山',
    createdAt: new Date(now - 2 * 3600000).toISOString(),
    status: '已通过',
    verified: true,
    likes: 28,
    comments: 9,
    contactHint: '优先通过平台登记，不私下转账',
  },
  {
    id: 'seed-support-reading-pack',
    zone: '资助',
    title: '给 12 个孩子配齐暑期阅读包',
    summary: '募集课外读物、练习本和基础文具，明细、进度和签收都会公开。',
    content:
      '计划给 12 个孩子准备暑期阅读包，包含 2 本适龄图书、练习本和基础文具。我们更希望通过平台公开募集书和物资，不鼓励私下转钱，所有去向都会留痕。',
    author: '襄阳志愿团队',
    location: '湖北襄阳',
    createdAt: new Date(now - 26 * 3600000).toISOString(),
    status: '已通过',
    verified: true,
    likes: 34,
    comments: 12,
    contactHint: '建议先看清单和反馈，再决定参与',
  },
  {
    id: 'seed-chat-reading-time',
    zone: '交流',
    title: '大家家里每天固定阅读多久比较合适？',
    summary: '想听听别的家长怎么安排亲子阅读时间，是从 15 分钟起步，还是一次定完整计划。',
    content:
      '我们家最近在建立阅读习惯，发现时间一长孩子容易分心，但太短又感觉没进入状态。想听听大家怎么安排比较自然，也欢迎分享你们家有效的小方法。',
    author: '海淀家长',
    location: '北京海淀',
    createdAt: new Date(now - 20 * 60000).toISOString(),
    status: '已通过',
    verified: false,
    likes: 16,
    comments: 23,
    contactHint: '交流帖以经验分享为主，避免留私人联系方式',
  },
];

export const defaultFamilyProfile: FamilyProfile = {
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

export function createDefaultState(): AppState {
  return {
    studyTemplates,
    studySessions: defaultStudySessions,
    wrongBookEntries: defaultWrongBookEntries,
    readingBooks,
    favoriteBookIds: defaultFavoriteBookIds,
    recentReadingBookIds: defaultRecentReadingBookIds,
    wishlistEntries: defaultWishlistEntries,
    communityPosts: communitySeedPosts,
    familyProfile: defaultFamilyProfile,
    freePromise: {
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
    },
  };
}
