export type CommunityZone = '求助' | '资助' | '交流';

export type CommunityPostStatus = '已通过' | '待审核';

export type CommunityPost = {
  id: string;
  zone: CommunityZone;
  title: string;
  summary: string;
  content: string;
  author: string;
  location: string;
  createdAt: string;
  status: CommunityPostStatus;
  verified: boolean;
  likes: number;
  comments: number;
  contactHint: string;
};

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
    createdAt: new Date(Date.now() - 2 * 3600000).toISOString(),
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
    createdAt: new Date(Date.now() - 26 * 3600000).toISOString(),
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
    createdAt: new Date(Date.now() - 20 * 60000).toISOString(),
    status: '已通过',
    verified: false,
    likes: 16,
    comments: 23,
    contactHint: '交流帖以经验分享为主，避免留私人联系方式',
  },
];
