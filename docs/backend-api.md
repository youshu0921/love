# Backend API

本地后端默认运行在 `http://localhost:4100`。

## 基础接口

### `GET /health`

检查服务状态，返回后端是否可用以及几类核心数据条数。

### `GET /api/bootstrap`

返回前端初始化所需的主要数据：

- 学习记录
- 错题本
- 社区帖子
- 阅读书单
- 收藏书单
- 最近阅读
- 想看清单

### `GET /api/meta`

返回当前后端版本、运行模式和 OCR 状态。

示例返回重点字段：

```json
{
  "app": "青苗成长",
  "mode": "local-dev",
  "ocr": {
    "configuredProvider": "local",
    "activeProvider": "local-placeholder",
    "ready": true
  }
}
```

### `POST /api/dev/reset`

重置演示数据。

请求体：

```json
{
  "scope": "all"
}
```

`scope` 可选值：

- `all`
- `study`
- `reading`
- `community`
- `profile`

## 学习模块

### `GET /api/study/templates`

返回讲题模板。

### `POST /api/study/explain`

根据题目文本或模板返回一份演示版讲题结果。

请求体示例：

```json
{
  "templateId": "math-fraction",
  "questionText": "24 支铅笔送出 1/3 后还剩多少支？"
}
```

### `POST /api/study/recognize`

上传题目图片到本地后端，并调用当前 OCR provider 返回识题结果。

请求体示例：

```json
{
  "templateId": "math-fraction",
  "imageBase64": "base64图片内容",
  "filename": "homework.png",
  "mimeType": "image/png",
  "source": "web"
}
```

返回重点字段：

```json
{
  "recognizedQuestion": "小明有 24 支铅笔……",
  "ocrProvider": "local-placeholder",
  "ocrFallbackUsed": true,
  "message": "当前先走本地 OCR 兜底模式……"
}
```

说明：

- 当前支持两种 provider：
  - `local-placeholder`
  - `openai-vision`
- 无论是否启用真实 OCR，图片都会先保存到本地上传目录
- 当 `OCR_PROVIDER=openai` 但 key 缺失或调用失败时，会自动回退到本地占位识别

### `GET /api/study/sessions`

返回学习记录列表。

### `POST /api/study/sessions`

新增一次学习记录。

请求体示例：

```json
{
  "templateId": "math-fraction",
  "imageUri": "file:///demo.jpg"
}
```

### `GET /api/study/wrong-book`

返回错题本列表。

### `POST /api/study/wrong-book`

新增一条错题本记录。

## 阅读模块

### `GET /api/reading/books`

获取图书列表。

查询参数：

- `ageGroup`
- `favoriteOnly=true`

### `GET /api/reading/books/:id`

获取单本图书详情。

### `GET /api/reading/shelf`

获取收藏、最近阅读、想看清单聚合数据。

### `POST /api/reading/favorites/:bookId/toggle`

切换收藏状态。

### `POST /api/reading/recent/:bookId`

记录最近打开的一本书。

### `GET /api/reading/wishlist`

获取想看清单。

### `POST /api/reading/wishlist`

新增想看清单项。

请求体示例：

```json
{
  "text": "适合三年级的历史故事"
}
```

### `DELETE /api/reading/wishlist/:id`

删除一条想看清单。

## 社区模块

### `GET /api/community/posts`

获取帖子列表。

查询参数：

- `zone`
- `status`

### `GET /api/community/posts/:id`

获取帖子详情。

### `POST /api/community/posts`

新增帖子。

请求体示例：

```json
{
  "zone": "求助",
  "title": "想给乡村小学补一批绘本",
  "summary": "希望先募集适龄绘本，不走现金方式。",
  "content": "需要低年级绘本，收到后会由老师统一登记并反馈。",
  "location": "四川凉山",
  "contactHint": "优先通过平台留言",
  "author": "我的发布"
}
```

### `POST /api/community/posts/:id/moderate`

修改帖子审核状态。

## 成长模块

### `GET /api/growth/summary`

返回学习、阅读、社区三条主线的汇总统计。

## 管理模块

### `GET /api/admin/overview`

返回后台概览，包括：

- 当前 OCR provider 状态
- 当前 SQLite 存储路径
- 最近学习上传图片
- 待审核帖子
- 最近阅读想看清单
- 学习 / 社区 / 阅读关键计数

## 家庭设置模块

### `GET /api/profile`

返回当前家庭设置，包括家庭名称、孩子信息、提醒时间、家长模式、社区开关和安静时段。

### `POST /api/profile`

保存家庭设置。

## 配置模块

### `GET /api/config/free-promise`

返回产品免费承诺、边界和支持方式说明。

### `GET /api/config/readiness`

返回当前项目准备度摘要，包括：

- OCR 当前运行状态
- 已完成 / 进行中 / 待推进数量
- 需要项目 owner 提供的事项
- 我这边还能继续推进的开发项

## OCR 环境变量

后端读取以下环境变量：

- `OCR_PROVIDER`
  - `local`
  - `openai`
- `OPENAI_API_KEY`
- `OPENAI_OCR_MODEL`
- `OPENAI_OCR_TIMEOUT_MS`
- `OPENAI_HTTP_PROXY`
- `OPENAI_BASE_URL`

推荐本地切 OpenAI OCR 的启动方式：

```powershell
$env:OCR_PROVIDER='openai'
$env:OPENAI_API_KEY='你的 OpenAI API Key'
$env:OPENAI_OCR_MODEL='gpt-4.1-mini'
npm run server:dev
```

## 本地存储

当前原型默认使用本地 SQLite 文件持久化数据：

`backend/.local/app-store.sqlite`

兼容旧演示数据文件：

`backend/.local/app-store.json`

学习图片上传目录：

`backend/.local/uploads/study`
