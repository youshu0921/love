export const studyFeatureCards = [
  {
    badge: 'ocr + 题型分类',
    title: '拍照识题',
    description: '支持拍照、相册和试卷截图，优先把识别准确率和题目清洗体验做顺。',
  },
  {
    badge: '思路优先',
    title: 'AI 分步讲解',
    description: '先讲为什么这么做，再给公式和计算过程，避免孩子直接抄答案。',
  },
  {
    badge: '举一反三',
    title: '同类题推荐',
    description: '每次讲完顺手给一道同类型练习题，帮助孩子当场巩固理解。',
  },
  {
    badge: '家长视角',
    title: '错题本与复盘',
    description: '自动记录薄弱知识点，让家长知道孩子到底是不会哪一步。',
  },
];

export const studyFlow = [
  {
    step: '01',
    title: '识别题目',
    description: '用 OCR 提取文字和公式，并根据年级、学科、题型做初步分类。',
  },
  {
    step: '02',
    title: '拆出思路',
    description: 'AI 先判断考点，再给出一条适合孩子理解水平的讲解路径。',
  },
  {
    step: '03',
    title: '输出步骤',
    description: '逐步展示解题过程、易错点提醒和知识点解释，不直接一屏给完。',
  },
  {
    step: '04',
    title: '沉淀记录',
    description: '把题目自动归档到错题本，方便后续复习和家长查看学习报告。',
  },
];

export const subjectTracks = ['小学数学', '小学语文', '小学英语', '初中数学', '应用题', '口算', '古诗词', '阅读理解'];

export const readingModel = [
  {
    title: '公开版权免费内容',
    description: '先接入公开版权和可合法分发的免费资源，保证第一版可以安全上线。',
  },
  {
    title: '合作书单与导读',
    description: '逐步增加合作方提供的免费书单、导读页和精选试读，继续保持免费体验。',
  },
  {
    title: '想看清单',
    description: '让家长和孩子主动提需求，帮助后续采购和推荐更贴近真实使用场景。',
  },
];

export const libraryCollections = [
  {
    age: '3-6 岁',
    title: '亲子共读书架',
    description: '睡前故事、情绪启蒙、生活习惯这类内容最适合拉新和高频留存。',
    meta: '建议作为首页重点入口',
  },
  {
    age: '6-9 岁',
    title: '一年级到三年级阅读角',
    description: '拼音读物、桥梁书和基础科普可以和学习模块形成联动。',
    meta: '适合配合年级推荐',
  },
  {
    age: '9-12 岁',
    title: '名著与拓展阅读',
    description: '历史故事、人物传记和经典名著导读能延长单次阅读时长。',
    meta: '适合做系列专题',
  },
  {
    age: '家庭共用',
    title: '家长书单',
    description: '家庭教育、陪学方法和沟通类内容能提高家长对产品的持续价值感。',
    meta: '适合作为长期免费的家庭陪伴入口',
  },
];

export const readingWishlist = ['我想看二年级桥梁书', '有没有适合睡前读的绘本', '想找孩子看的历史启蒙', '需要高质量英语分级读物'];

export const communityZones = [
  {
    tag: '求助',
    title: '学校与家庭求助区',
    description: '发布真实需求，例如孩子缺学习物资、学校图书角筹书、特殊家庭需要短期帮助。',
  },
  {
    tag: '资助',
    title: '捐书捐物与结对帮扶',
    description: '面向想帮助别人的用户，展示审核后的帮扶项目、物资需求和反馈记录。',
  },
  {
    tag: '交流',
    title: '像朋友圈一样的日常交流',
    description: '讨论学习、阅读和公益日常，先以论坛信息流为主，避免一开始就做重聊天。',
  },
];

export const communityFeed = [
  {
    category: '求助动态',
    meta: '四川凉山 · 2 小时前',
    title: '乡村小学想补一批适合低年级的绘本',
    description: '希望能募集一批启蒙读物，后续由老师统一登记并在社区同步收到后的照片。',
  },
  {
    category: '资助动态',
    meta: '湖北襄阳 · 昨天',
    title: '给 12 个孩子配齐暑期阅读包',
    description: '募集目标是课外读物、练习本和基础文具，进度、明细和签收都公开展示。',
  },
  {
    category: '交流动态',
    meta: '家长圈 · 刚刚',
    title: '大家家里每天固定阅读多久比较合适？',
    description: '先从 15 分钟开始，还是直接建立一套完整打卡制度，更容易坚持下去？',
  },
];

export const communityRules = [
  '求助和资助信息必须经过人工审核，重要项目建议补充身份与机构证明。',
  '用户可举报可疑内容，系统需对诈骗、隐私泄露和未成年人敏感信息进行拦截。',
  '资助反馈必须留痕，避免只展示募集，不展示后续去向。',
  '交流区允许轻社交，但要限制引流、广告和过度营销行为。',
];

export const growthMetrics = [
  { value: '36 题', label: '本周讲解题目', detail: '关联孩子的作业辅导记录' },
  { value: '7 天', label: '连续阅读', detail: '适合做打卡与提醒' },
  { value: '12 本', label: '书架收藏', detail: '沉淀家庭阅读偏好' },
  { value: '3 条', label: '互助足迹', detail: '显示发帖、收藏和帮扶记录' },
];

export const growthEntrances = [
  {
    title: '学习档案',
    description: '查看辅导记录、错题本、知识点薄弱项和孩子本周学习趋势。',
  },
  {
    title: '阅读书架',
    description: '管理收藏、最近阅读、想看清单和分龄推荐内容。',
  },
  {
    title: '我的互助',
    description: '查看发帖、评论、收藏的求助项目，以及自己参与过的帮扶记录。',
  },
  {
    title: '免费承诺',
    description: '查看平台的免费范围、使用边界、内容来源原则和不做的收费动作。',
  },
  {
    title: '设置与隐私',
    description: '账号管理、家长模式、内容偏好、通知与未成年人隐私设置。',
  },
];

export const growthRoadmap = [
  {
    stage: 'phase 1',
    title: '记录',
    description: '先把学习、阅读、互助三类行为留痕，让用户感知自己在持续积累。',
  },
  {
    stage: 'phase 2',
    title: '反馈',
    description: '通过周报、阅读时长、学习趋势和家长建议，把数据变成有用反馈。',
  },
  {
    stage: 'phase 3',
    title: '激励',
    description: '再加入徽章、成长任务和家庭协作机制，在免费前提下进一步提高长期留存。',
  },
];

export const freePromisePrinciples = [
  {
    title: '基础功能永久免费',
    description: '拍题讲解、错题本、阅读书架、互助社区和成长记录都以免费为基础设计，不做按题收费。',
  },
  {
    title: '不靠锁功能逼付费',
    description: '不通过会员墙、题目次数限制或解锁步骤来影响孩子和家长的正常使用体验。',
  },
  {
    title: '优先合法免费内容',
    description: '阅读内容优先采用公开版权、授权合作和可合法分发的资源，避免侵犯版权。',
  },
  {
    title: '社区先做安全再做热闹',
    description: '求助和资助信息必须经过治理，免费不等于无门槛放任，尤其要防诈骗和隐私泄露。',
  },
];

export const freePromiseBoundaries = [
  '不承诺提供未经授权的整库图书资源。',
  '不提供代写作业、考试作弊或直接抄答案的模式。',
  '不开放无审核的资助金流闭环，避免诱发诈骗风险。',
  '不出售孩子学习数据，不把未成年人信息当成运营资产。',
];

export const freePromiseSupport = [
  '优先考虑公益合作、学校共建、志愿者内容共创等方式维持项目。',
  '如果以后需要运营支持，也应放在不影响核心免费功能的前提下进行。',
  '任何新增合作模式，都应先向用户明确说明，不偷偷改变免费定位。',
];
