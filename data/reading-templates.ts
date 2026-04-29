export type ReadingAgeGroup = '3-6 岁' | '6-9 岁' | '9-12 岁' | '家庭共读';

export type ReadingCategory =
  | '绘本'
  | '桥梁书'
  | '科普'
  | '名著'
  | '历史'
  | '家庭教育';

export type ReadingBook = {
  id: string;
  title: string;
  author: string;
  ageGroup: ReadingAgeGroup;
  category: ReadingCategory;
  description: string;
  highlight: string;
  sourceLabel: string;
  isPublicResource: boolean;
  tags: string[];
  guide: string[];
};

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

export const readingWishSuggestions = [
  '我想看二年级桥梁书',
  '有没有适合睡前读的绘本',
  '想找孩子看的历史启蒙',
  '需要高质量英语分级读物',
];
