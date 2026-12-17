# ValueClawChat 组件指南

面向 AI Agent 与维护者的 ValueClaw 聊天 UI 说明。修改本目录代码前请先阅读本文。

## 铁律：不改造后端数据结构

**禁止**在前端对接层做字段归一、DTO 映射或 `id ?? sessionId` 类兼容逻辑。后端返回什么字段，前端就读什么字段；需要发请求时，按各接口文档使用对应字段名传参即可。

示例（会话 ID）：

| 场景 | 读取/传参字段 |
|------|---------------|
| `GET /valueclaw/sessions` 列表项 | `session.id` |
| `POST /valueclaw/chat` 请求体 | `sessionId`（值来自列表项的 `id`） |
| `DELETE` / `PUT .../title` / `GET .../messages` 路径参数 | `sessionId`（值来自列表项的 `id`） |

不要写 `resolveSessionId`、`normalizeSession` 等把多种字段名合并成一种的 helper；这会让维护者无法从代码直接对照接口文档。

**例外（允许）**：在前端**构造新的** `ValueClawMessage` 实例（WS 流式增量、乐观用户消息），见 `utils/streamMessage.ts`。前端构造时 `id` 用 uuid，其余字段与 API 类型一致；不是 API 响应字段归一。

---

## 概述

`ValueClawChat` 是 PC 端 ValueClaw 的**可复用聊天工作区**，支持两种呈现：

| 呈现 | 入口 | `presentation` |
|------|------|----------------|
| 浮窗 | `layouts/components/ValueClawChatDialog/index.vue` | `'dialog'` |
| 全屏页 | `views/valueClaw/index.vue` | `'page'` |

浮窗壳（拖拽、缩放、窄宽屏侧栏）由 `ValueClawChatDialog` + `useDialogShell` / `useSidebarLayout` 负责；**业务数据与 API 全部集中在 `ValueClawChat.vue` 根组件**。

### 功能现状

**已实现**

- Agent 准入：`GET /valueclaw/agent/status`（激活 / VIP / 额度）
- 会话列表：`GET /valueclaw/sessions`（倒序、首次 loading）
- 会话删改：`DELETE`、`PUT .../title`（侧栏 hover 重命名 / 删除）
- 消息历史：`GET /valueclaw/sessions/{id}/messages`（`useWatcher` 监听 `activeSessionId`）→ 与 WS 流式合并为 `displayMessages`
- WebSocket：`onOpen` 建连；`onClose`/卸载断开；发送前 `ensureStreamConnectionBeforeSend` 重连；`getAcceptedSubscriptionId()` 过滤后 upsert 助手消息
- 主视图切换：Intro / Welcome（三模式）/ Chat
- 模式预设问题：`GET /valueclaw/mode-preset-questions`（三模式各 `useRequest`，`bootstrap` 并行拉取；`parseI18nString` 解析 `title`/`questionText`；侧栏切换不重复请求）
- 侧栏：宽屏内联 + 窄屏抽屉；额度面板（`GET /valueclaw/credit/balance`，`useRequest` + `cacheFor: 0`；WS `data` 帧触发 `refreshCreditBalance`）；模式 Tab
- 新建会话 + 发消息：`POST /valueclaw/sessions`（带 `mode`）→ `POST /valueclaw/chat` → `subscribeStream(subscriptionId)`；`MainFooter` 输入与发送已接通
- 乐观用户消息：`utils/streamMessage.ts` 的 `createUserMessage`；`sending` 期间不覆盖 `displayMessages`
- Telegram 绑定：侧栏 TG 按钮；`useRequest` 对接 `GET /valueclaw/tg/binding`、`GET /valueclaw/tg/auth-link`、`DELETE /valueclaw/tg/binding`；`TgBindDialog` / `TgInfoDialog`；消息 `channel === 'TG_POOL'` 角标（`Chat.vue`）
- **气泡错误（bubbleError）**：REST 业务码由 `utils/bubbleError.ts` 配置表映射 i18n + CTA；WS `type:error` 直接将 `message` 插入助手气泡；REST 未登记码静默（无 toast、无气泡）；`16002` 额度用尽保留用户消息 + 行内 CTA 跳转加量页

**未实现（勿假设已存在）**

- 流式结束后的 sessions/messages 全量 refresh

---

## 目录结构

```
ValueClawChat/
├── ValueClawChat.vue          # 根：编排、API、分组 computed、事件处理
├── ValueClawChatWorkspace.vue # 布局壳：侧栏 ×2 + MainColumn，透传 5 组 props
├── Sidebar.vue                # 会话列表、内联重命名、展示时格式化
├── SidebarCreditPanel.vue     # 额度区
├── DialogHeader.vue           # 弹窗顶栏（拖拽手柄、全屏、关闭）
├── TgBindDialog.vue           # Telegram 绑定弹窗
├── TgInfoDialog.vue           # Telegram 绑定信息 / 解绑弹窗
├── types.ts                   # Mode / MainView + 5 组 Workspace 状态类型（含 JSDoc）
├── config.ts                  # 本地常量、模式主题、VALUE_CLAW_STREAM_WS_DEBUG
├── utils/
│   ├── bubbleError.ts         # REST 错误气泡配置表与 resolve
│   ├── navigate.ts            # 跨页跳转：page 模式 openUrl 新标签，dialog 模式 router.push
│   ├── presetQuestion.ts      # 预设问题 i18n 解析（parseI18nString）与 ViewModel
│   ├── streamWs/              # WS 连接与 subscribe 协议（禁止 import V1）
│   │   ├── buildWebSocketUrl.ts
│   │   ├── createStreamWsBridge.ts
│   │   ├── wsLog.ts
│   │   └── types.ts
│   └── streamMessage.ts       # 用户/助手消息 create / upsert（ValueClawMessage）
├── index.ts                   # 对外 export
├── hooks/
│   ├── useMainWorkspace.ts    # view / activeSessionId / enterChatSession / header 文案
│   ├── usePageShell.ts        # 全屏页侧栏壳层
│   ├── useSidebarLayout.ts    # 弹窗窄宽屏侧栏（由外层 dialog 传入 props）
│   └── useValueClawStreamWs.ts # WS 生命周期 + ensureStreamConnectionBeforeSend
└── Main/
    ├── MainColumn.vue         # Header + 视图路由 + Footer
    ├── MainHeader.vue
    ├── MainFooter.vue         # 模式 Tab + AIChatComposeInput（壳）
    ├── ModeTag.vue
    └── Views/
        ├── Intro.vue
        ├── WelcomeDefault.vue / WelcomeStrategy.vue / WelcomeJob.vue
        ├── Chat.vue           # 气泡 UI、formatMessageTime、角色判断
        ├── AccessLoading.vue / AccessBlocked.vue
        └── index.ts
```

---

## 架构与数据流

```
ValueClawChatDialog / valueClawChat 页面
  └── ValueClawChat.vue（根：编排 + API）
        ├── useRequest: agent/status, sessions, mode-preset-questions（三模式）
        ├── useWatcher: messages（watch activeSessionId）→ displayMessages
        ├── useValueClawStreamWs: onOpen 建连 / WS data upsert
        ├── useMainWorkspace(sortedSessions)
        └── ValueClawChatWorkspace（shell / access / workspace / sessions / chat）
              ├── Sidebar.vue ×2（inline rail + narrow drawer）
              └── MainColumn → Intro / Welcome / Chat + MainFooter
```

### 打开生命周期

外层在 `visible` 或 `onMounted` 后调用 `valueClawChatRef.onOpen()`，根组件依次：

1. `refreshAgentStatus()`、`refreshSessions()`、三模式 `refresh*PresetQuestions()`（并行）
2. `connectStream()`（`VITE_STREAM_WS_URL` + token）

关闭时外层调用 `onClose()` → `disconnectStream()`。

### WebSocket

- URL：`{VITE_STREAM_WS_URL}/ws/valueclaw?accessToken={token}`（见 `utils/streamWs/buildWebSocketUrl.ts`）
- 协议：手册 § WebSocket；`connected` 后可 `subscribe({ channel: valueclaw, subscriptionId })`
- **1 小时无活跃订阅**会断连 → 发消息前调用 `ensureStreamConnectionBeforeSend()`
- 调试：`config.ts` 中 `VALUE_CLAW_STREAM_WS_DEBUG = true` → 收/发 WS 帧用 `logValueClawStreamWs` / `logValueClawStreamWsError` 打印原始 JSON 字符串，不做字段拆解
- WS `data` 仅当 `payload.subscriptionId === getAcceptedSubscriptionId()` 时 upsert 到 `displayMessages`（`utils/streamMessage.ts`）

### 发送消息（新建会话）

Intro / Welcome 且无 `activeSessionId` 时：

1. `ensureStreamConnectionBeforeSend()`
2. `POST /valueclaw/sessions`（body `{ mode: activeMode }`）
3. `enterChatSession(String(sessionId))` → `refreshSessions()`
4. 乐观插入用户消息 → `POST /valueclaw/chat`（**不传 `mode`**，**禁止** sessionId 为空自动建会话）
5. `subscribeStream(subscriptionId)`；`/valueclaw/chat` 在 Alova `selfHandCodeUrl` 中，需手动判断 `code`

已有会话（`chat` 视图）：跳过步骤 2–3，直接用 `activeSessionId` 发 chat。

`useMainWorkspace.enterChatSession` 与 `openSession` 区别：前者不依赖列表已含该会话，用于 create 后立即切视图；侧栏点击历史仍用 `openSession`。

### 数据原则

1. **API 类型直传**：使用 `@valulu/api/valueClaw` 的 `ValueClawSession`、`ValueClawMessage`，不在获取层 map 成前台 DTO。
2. **展示层格式化**：时间、标题截断等在 `Sidebar.vue`、`Chat.vue` 内完成。
3. **会话排序**：仅在根组件 `sortedSessions` computed 中按 `lastMessageTime ?? createTime` 倒序。
4. **Loading 策略**：`sessionsInitialLoading` 仅首次拉取为 `true`；后续 refresh 不闪 loading UI。

---

## 五组 Workspace Props

`ValueClawChatWorkspace` 只接收 5 个分组 prop，避免 props 爆炸。定义见 `types.ts`。

| 分组 | 类型 | 来源 | 用途 |
|------|------|------|------|
| `shell` | `ValueClawChatShellState` | dialog: 外层 props；page: `usePageShell` | 宽/窄侧栏展开态 |
| `access` | `ValueClawChatAccessState` | `agent/status` 解析 | 准入、额度、canUseChat |
| `workspace` | `ValueClawChatWorkspaceState` | `useMainWorkspace` + 预设问题 computed | view、activeSessionId、Header、modePresetQuestions |
| `sessions` | `ValueClawChatSessionsState` | sessions 请求 + editingSessionId | 侧栏列表 |
| `chat` | `ValueClawChatMessagesState` | `displayMessages` + composeText/sending | Chat 视图消息与 Footer 输入 |

事件通过 `workspaceListeners` computed 一次性 `v-on` 绑定到 `ValueClawChatWorkspace`。

---

## 主视图（MainView）

| 视图 | 触发 | Footer 模式 Tab |
|------|------|-----------------|
| `intro` | 无会话 / 新建 | 显示，可选模式 |
| `welcome` | 侧栏选模式 | 隐藏 |
| `chat` | 选中会话 | 隐藏 |

模式枚举 `Mode` = `'default' | 'job' | 'strategy'`，与后端 `ValueClawApiMode` 一致。

---

## 关键约定

### 与旧版隔离

- **禁止** re-import 已删除的旧版 V1 `ValueClawChatDialog` 业务逻辑。
- 可复用 **纯 UI 壳**：如 `AIChatComposeInput`、`chatDialogMessages.shared.less`、`ChatMarkdownBubble`（路径在 `layouts/components/AIChatDialog/`）。

### config.ts

- 侧栏断点、气泡宽度等常量**定义在本目录** `config.ts`。
- 不要 re-export `AIChatDialog/config`，避免错误依赖方向。

### 侧栏重命名

- Hover 显示重命名/删除；行内 `t-input`，blur 保存。
- v-for ref 需解包数组；TDesign focus：`focus({ cursor: 'all' })`。
- 标题上限：`VALUE_CLAW_SESSION_TITLE_MAX = 100`。

### 侧栏额度区

- 展示数据：`GET /valueclaw/credit/balance`（`api_valueClawCreditBalance`，API 层 `cacheFor: 0`）
- 请求：`ValueClawChat.vue` 内 `useRequest` + `send`（`refreshCreditBalance`）；`bootstrap` / `onOpen` 首次拉取
- 刷新：WS 每收到 `type: "data"` 流式帧（`onStreamDelta`）时 `void refreshCreditBalance()`
- 展示：`SidebarCreditPanel` 用 `totalBalance` 文案、进度条 `recentBalance / totalBalance`
- 准入（`canUseChat` / `blockedReason`）仍用 `agent/status`，与侧栏展示分离

### 跨页跳转（VIP / 加量页）

独立页 `/valueClaw`（`presentation="page"`）不在主布局子树内，**禁止**对该场景直接使用 `router.push` 跳转 `VIP`、`ValueClawCredit`。

- 统一经 `utils/navigate.ts`：`navigateValueClawRoute(name)`
- `onOpen` 注册 `createValueClawRouteNavigate({ presentation, closeDialog })`，`onClose` 置 `null`
- **`presentation="page"`**：`openUrl(router.resolve({ name }).href)` 新标签打开主站对应路由
- **`presentation="dialog"`**：先 `closeDialog`，再 `router.push`
- `bubbleError` 额度用尽 CTA 同样走 `navigateValueClawRoute`

### API 归属

| 操作 | 位置 |
|------|------|
| agent/status、sessions、messages、credit/balance、mode-preset-questions | `ValueClawChat.vue` |
| tg/binding、tg/auth-link、tg/binding DELETE | `ValueClawChat.vue`（`useRequest`） |
| delete session、update title | `ValueClawChat.vue` |
| WS 建连/断连/subscribe | `hooks/useValueClawStreamWs.ts` + `utils/streamWs/` |
| chat 发送、create session | `ValueClawChat.vue`（`handleSend`） |

---

## 常用修改场景

### 对接发送消息

已实现于 `ValueClawChat.vue` 的 `handleSend`。扩展时注意：

1. 发送前 `ensureStreamConnectionBeforeSend()`。
2. 新建会话必须先 `api_valueClawCreateSession`，再 `api_valueClawChat`。
3. 用 chat 返回的 `subscriptionId` 调用 `subscribeStream`。
4. `sending === true` 时跳过 `chatMessagesData` → `displayMessages` 同步。
5. 流式结束后 refresh messages / sessions（待做）。

### 扩展气泡错误（bubbleError）

聊天收发链路的显性报错：

| 来源 | 行为 | 接入点 |
|------|------|--------|
| REST `POST /valueclaw/chat` `code !== 0` | 查 `VALUE_CLAW_REST_BUBBLE_ERRORS`；命中则气泡 + 可选 CTA，未命中静默 | `handleSend` → `resolveRestBubbleError` |
| WS `{"type":"error","message":"..."}` | 直接将 `message` 原文插入助手气泡（无查表） | `useValueClawStreamWs` → `onServerTypedError` → `handleServerTypedError` |

REST 扩展：在 `VALUE_CLAW_REST_BUBBLE_ERRORS` 追加 `CodeType` 条目；可选 `cta: { label, onClick }`，跳转逻辑直接写在 `onClick` 回调中。

本地气泡由 `createAssistantBubbleErrorMessage` 构造；`messageId` 前缀见 `config.ts` 的 `VALUE_CLAW_MESSAGE_ID_PREFIX`（`error-rest:` / `error-ws:`，不污染服务端对账）；切换会话历史同步会清掉本地错误气泡（瞬时 UI）。

### 新增侧栏或 Header 展示字段

1. 若来自 API：在根组件请求或从已有 `ValueClawSession` 字段读取，加入对应分组 computed。
2. 若仅展示：在 `Sidebar.vue` / `MainHeader.vue` 内格式化，勿新增 DTO type。

### 调整窄宽屏侧栏

- **弹窗**：改 `ValueClawChatDialog/useDialogShell` + 传入 `ValueClawChat` 的 shell props。
- **全屏页**：改 `hooks/usePageShell.ts`。
- 断点常量：`VALUE_CLAW_CHAT_SIDEBAR_BREAKPOINT_WIDTH`（`config.ts`）。

### 扩展模式

1. 后端 `ValueClawApiMode` 增加枚举值。
2. 更新 `config.ts` 的 `VALUE_CLAW_CHAT_MODE_LIST` / 主题。
3. 增加 `Main/Views/Welcome*.vue` 并在 `MainColumn` 路由。

---

## 对外 Export

`index.ts` 导出：

- 默认组件 `ValueClawChat`
- `config` 常量与模式主题工具函数
- `hooks`：`useMainWorkspace`、`usePageShell`、`useSidebarLayout`、`useValueClawStreamWs`
- `Main` 子组件（供外部极少场景复用）
- `template` 静态文案

---

## 相关文档与依赖

- 接口手册：`md/ValueClaw前端对接手册.md`
- API 模块：`packages/api/modules/valueClaw/`
- 浮窗壳：`apps/PC/src/layouts/components/ValueClawChatDialog/`
- 全屏路由：`VALUE_CLAW_CHAT_PAGE_PATH = '/valueClaw'`

---

## 编码提醒

- 遵循仓库 ESLint / Vue 规范（`<script setup>`、`useTemplateRef`、UnoCSS 原子类）。
- 数字展示用 `$b`（本组件额度等若扩展展示需注意）。
- 列表选中态用 `sessionListId(session)`（`activeSessionId` 为 `string`）；调删改查消息等接口时路径/body 参数名用 `sessionId`，值为 `Number(activeSessionId)`。
