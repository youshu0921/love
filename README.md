# 青苗成长

一个围绕 `学习 + 阅读 + 互助 + 我的` 的家庭成长类 App 原型项目。

现在这个项目已经不是单纯的前端静态演示，而是一个可以本地联调的 `Expo 前端 + Express 后端` 原型：

- `学习`：拍题 / 选图识题、AI 讲题流程演示、错题本、家长周报
- `阅读`：免费阅读书单、收藏、最近阅读、想看清单
- `互助`：求助 / 资助 / 交流社区，带基础审核状态
- `我的`：家庭资料、提醒时间、家长模式、社区开关、安静时段

## 免费定位

- 产品定位保持免费，不做按题收费的交互设计
- 阅读内容优先走公开版权、免费资源、合作授权和导读
- OCR / AI 能力由平台侧承担或补贴，不把复杂度直接甩给家长端
- 社区可免费参与，但必须保留审核、举报、防诈骗和隐私保护边界

## 当前后端能力

- 本地 SQLite 持久化
- 学习题图真实上传落盘
- 学习识题接口支持 `local` 和 `openai` 两种 OCR provider
- 未配置 `OPENAI_API_KEY` 时自动回退到本地占位 OCR
- 社区帖子、阅读清单、家庭资料都已接到真实本地接口
- 管理看板可查看 OCR 状态、上传记录、待审帖子和阅读需求

## 项目结构

```text
app/                     Expo Router 页面
components/              共享组件与数据 Provider
data/                    前端展示用模板数据
lib/                     前端 API 请求封装
backend/                 Express + TypeScript 本地后端
docs/                    产品与接口文档
scripts/                 本地开发辅助脚本
```

## 本地启动

先安装依赖：

```bash
npm install
npm --prefix backend install
```

启动后端：

```bash
npm run server:dev
```

另开一个终端启动前端：

```bash
npm run web
```

默认地址：

- 前端预览：[http://localhost:3000](http://localhost:3000)
- Expo Web 原始端口：[http://localhost:8081](http://localhost:8081)
- 后端服务：[http://localhost:4100](http://localhost:4100)

## OCR 配置

默认不需要任何 key，系统会走本地兜底 OCR，方便继续预览和联调。

如果要切到真实 OpenAI Vision OCR，启动后端前设置环境变量：

```powershell
$env:OCR_PROVIDER='openai'
$env:OPENAI_API_KEY='你的 OpenAI API Key'
$env:OPENAI_OCR_MODEL='gpt-4.1-mini'
npm run server:dev
```

也可以直接参考示例文件：

- 前端示例配置：[.env.example](/C:/Users/huche/Documents/Codex/2026-04-27/app-ai-app-4/family-growth-app/.env.example)
- 后端示例配置：[backend/.env.example](/C:/Users/huche/Documents/Codex/2026-04-27/app-ai-app-4/family-growth-app/backend/.env.example)

可选环境变量：

- `OCR_PROVIDER`
  - `local`：始终使用本地占位 OCR
  - `openai`：优先使用 OpenAI Vision，失败时自动回退
- `OPENAI_API_KEY`
  - OpenAI 接口密钥
- `OPENAI_OCR_MODEL`
  - 默认 `gpt-4.1-mini`
- `OPENAI_OCR_TIMEOUT_MS`
  - 默认 `30000`
- `OPENAI_HTTP_PROXY`
  - 如果你的电脑通过本地代理访问外网，可填例如 `http://127.0.0.1:7890`
- `OPENAI_BASE_URL`
  - 默认 `https://api.openai.com/v1`

说明：

- 即使 `OCR_PROVIDER=openai`，只要 key 缺失或调用失败，也不会把学习流程卡死
- 图片仍会先真实保存到 `backend/.local/uploads/study`
- 管理页和 `/api/meta` 都能看到当前 OCR 运行状态

## 常用命令

```bash
npm run typecheck
npm run server:typecheck
npm run server:build
npm run android
npm run ios
```

## 前后端联动说明

前端数据层现在会：

- 优先请求本地后端接口
- 后端不可用时回退到本地缓存和默认演示数据
- 把发帖、错题本、学习记录、阅读收藏、最近阅读、想看清单写入后端
- 把家庭资料和设置写入后端
- 把学习题图上传到后端，并由 OCR provider 返回识题结果

默认 API 地址：

- Web：`http://localhost:4100`
- 本机模拟器：`http://127.0.0.1:4100`

如果后面要接真机调试，可以显式配置：

```bash
EXPO_PUBLIC_API_BASE_URL=http://你的局域网IP:4100
```

## 接口概览

- `GET /health`
- `GET /api/bootstrap`
- `GET /api/meta`
- `POST /api/dev/reset`
- `GET/POST /api/study/*`
- `POST /api/study/recognize`
- `GET/POST/DELETE /api/reading/*`
- `GET/POST /api/community/*`
- `GET /api/growth/summary`
- `GET /api/admin/overview`
- `GET/POST /api/profile`
- `GET /api/config/free-promise`
- `GET /api/config/readiness`

详细接口见 [docs/backend-api.md](/C:/Users/huche/Documents/Codex/2026-04-27/app-ai-app-4/family-growth-app/docs/backend-api.md)。
如果你想看“需要你做什么”的集中清单，也可以直接看 [docs/owner-checklist.md](/C:/Users/huche/Documents/Codex/2026-04-27/app-ai-app-4/family-growth-app/docs/owner-checklist.md)。

## 当前阶段

这是一个已经具备继续往正式产品推进基础的本地原型：

- 前端页面与交互骨架已成型
- 后端已切到 SQLite 持久化
- 学习图片上传、OCR provider 切换、社区审核和后台看板已打通
- 适合继续往真实 AI 解题、账号体系、内容治理和运营后台方向深化
