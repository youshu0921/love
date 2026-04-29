export type StudySubject = '数学' | '语文' | '英语';

export type StudyTemplate = {
  id: string;
  subject: StudySubject;
  title: string;
  questionText: string;
  tags: string[];
  coreIdea: string;
  explanationSteps: string[];
  knowledgePoints: string[];
  practiceQuestion: string;
  practiceAnswer: string;
  weakPoint: string;
  summary: string;
  reviewPlan: string;
};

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

export const studyTemplatesById = Object.fromEntries(
  studyTemplates.map((item) => [item.id, item]),
) as Record<string, StudyTemplate>;
