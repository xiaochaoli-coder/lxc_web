# UnoCSS 与 Alova 项目实践 & 面试指南

> 基于 Valulu Monorepo（PC + Mobile 双端）代码分析整理，面向面试场景：「项目中怎么用的」「为什么选它」「解决了什么问题」「和 Axios / Tailwind 有什么区别」。
>
> 官方参考：[UnoCSS Guide](https://unocss.dev/guide/) · [Alova.JS 中文文档](https://alova.js.org/zh-CN/)

---

## 一、在项目中的位置

```text
valulu/
├── apps/PC/                    # Vue3 SPA，UnoCSS + Alova(fetch)
├── apps/mobile/                # uni-app，UnoCSS + Alova(uniapp adapter)
├── packages/
│   ├── unocssPreset/           # 团队自定义 UnoCSS Preset（排版 + 主题色）
│   └── api/                    # 50+ 业务 API 模块，通过 Provider 注入 Alova 实例
└── .agents/rules/vue-conventions.mdc   # 约定：简单样式优先 UnoCSS
```

| 库 | PC 端 | Mobile 端 | 工程化亮点 |
|----|-------|-----------|-----------|
| **UnoCSS** | `presetMini` + `@valulu/unocss-preset` | `@uni-helper/unocss-preset-uni` + 同上 | 双端共享 Preset，Mobile 自动 px→rpx |
| **Alova** | `alova/fetch` + `alova/vue` | `@alova/adapter-uniapp` | 双端共享 `@valulu/api`，各自封装拦截器 |

---

## 二、UnoCSS

### 2.1 它是什么？解决什么问题？

[UnoCSS](https://unocss.dev/guide/) 是 **按需生成的原子化 CSS 引擎**（instant atomic CSS engine）。核心特点：

1. **On-demand**：扫描源码中用到的 class，只生成实际用到的 CSS，而不是打包整套工具类
2. **Preset 驱动**：工具类通过 Preset 提供，核心无预设，高度可扩展
3. **构建时生成**：通过 Vite 插件在 dev/build 阶段注入，零运行时开销

**在本项目中解决的问题：**

| 痛点 | UnoCSS 的解法 |
|------|--------------|
| 简单布局写大量 `<style>` 或 scoped CSS | 模板直接写 `flex gap-16px items-center` |
| PC / Mobile 排版体系不统一 | 自定义 Preset 统一 `text-body-*` / `text-headline-*` |
| 主题色与暗黑模式 | `theme.colors` 映射到 CSS 变量 `var(--v-text-950)` |
| Mobile 需要 rpx 适配 | Preset 层自动 `px → rpx` 转换 |
| 与 TDesign / wot-ui 组件库共存 | 原子类处理布局/间距，组件库处理交互组件 |

### 2.2 工程化配置（面试重点）

#### 2.2.1 Vite 接入

PC 与 Mobile 均在 `vite.config.ts` 中注册 `UnoCSS()` 插件，构建链路统一：

```136:136:apps/PC/vite.config.ts
      UnoCSS() as unknown as PluginOption
```

Mobile 同样在 plugins 数组中引入 `unocss/vite`，与 uni-app 插件链并行。

#### 2.2.2 双端差异化配置

**PC**（`apps/PC/uno.config.ts`）：

```1:15:apps/PC/uno.config.ts
import type { Preset } from 'unocss'
import { presetPC as presetValulu, themeColors } from '@valulu/unocss-preset'
import { defineConfig, presetMini } from 'unocss'

export default defineConfig({
  presets: [
    presetMini() as Preset,
    presetValulu()
  ],
  theme: {
    colors: {
      ...themeColors
    }
  }
})
```

- `presetMini()`：UnoCSS 内置最小预设，提供 `flex`、`p-*`、`gap-*` 等基础原子类
- `presetValulu()`：团队自定义 Preset（排版 + 语义色）

**Mobile**（`apps/mobile/uno.config.ts`）：

```1:13:apps/mobile/uno.config.ts
import { presetUni } from '@uni-helper/unocss-preset-uni'
import { presetUni as presetValulu, themeColors } from '@valulu/unocss-preset'
import { defineConfig } from 'unocss'

export default defineConfig({
  presets: [
    presetUni(),
    presetValulu()
  ],
  theme: {
    colors: themeColors
  }
})
```

- `presetUni()`：uni-app 场景适配（rpx、平台差异）
- 复用同一个 `@valulu/unocss-preset`，保证双端 class 名一致

#### 2.2.3 自定义 Preset：`@valulu/unocss-preset`

这是项目 UnoCSS **工程化的核心**，位于 `packages/unocssPreset/`。

**（1）排版 Rules — 设计系统落地**

`rules.ts` 定义了完整排版阶梯，例如：

```84:99:packages/unocssPreset/rules.ts
  [
    'text-body-3',
    {
      'font-size': '16px',
      'font-weight': '400',
      'line-height': '24px',
      'letter-spacing': '0'
    }
  ],
  [
    'text-body-3b',
    {
      'font-size': '16px',
      'font-weight': '600',
      'line-height': '24px',
      'letter-spacing': '0'
    }
  ],
```

涵盖 `text-hero` → `text-caption-3b` 共 20+ 级，开发时写 `class="text-body-3 color-text-950"` 即可，**禁止在组件里手写 font-size 阶梯**（见 `.agents/skills/valulu/SKILL.md`）。

**（2）主题色 — 与 CSS 变量联动**

```36:57:packages/unocssPreset/index.ts
function getThemeColors(config: typeof theme.dark) {
  const list: Array<any> = []
  const loop = (name: string, obj: any) => {
    Object.keys(obj).map(key => {
      if (typeof obj[key] === 'object') {
        loop(name ? `${name}-${key}` : key, obj[key])
      } else if (name) {
        list.push(`${name}-${key}`)
      } else {
        list.push(key)
      }
    })
  }
  loop('', config)
  const result: any = {}
  list.map(v => {
    result[v] = `var(--v-${v})`
  })
  return result
}

export const themeColors = getThemeColors(theme.dark)
```

从 `@valulu/color` 主题配置递归生成 UnoCSS 颜色 token，例如 `color-text-950` → `color: var(--v-text-950)`。切换暗黑模式时只改 CSS 变量，原子类名不变。

**（3）PC / Mobile 双 Preset 导出**

```22:34:packages/unocssPreset/index.ts
export const presetPC = definePreset(() => {
  return {
    name: 'valulu',
    rules: PCRules
  } as PresetOrFactoryAwaitable
})

export const presetUni = definePreset(() => {
  return {
    name: 'valulu',
    rules: rpxTransformer(PCRules)
  } as PresetOrFactoryAwaitable
})
```

Mobile 版通过 `rpxTransformer` 把 rules 里所有 `px` 值 ×2 转为 `rpx`（如 `16px` → `32rpx`），**一套 rules 定义，双端自动适配**。

#### 2.2.4 团队规范约束

`.agents/rules/vue-conventions.mdc` 明确规定：

> 简单样式优先用 UnoCSS。当仅需单个或少量原子样式（padding、margin、gap、flex 等）时，直接用工具类，避免新增自定义 class。

示例：

```vue
<!-- ✅ 推荐 -->
<div class="flex items-center gap-16px p-20px">
  <p class="text-body-3b color-text-950">标题</p>
</div>

<!-- ❌ 避免 -->
<div class="my-wrap">...</div>
<style>.my-wrap { display: flex; gap: 16px; }</style>
```

Mobile 写法一致，单位用 rpx：`class="p-32rpx flex flex-col gap-16rpx"`。

### 2.3 日常开发中的实际用法

**布局类**（来自 presetMini / presetUni）：

- `flex`、`flex-col`、`items-center`、`justify-between`
- `gap-16px`（PC）/ `gap-16rpx`（Mobile）
- `p-20px`、`pb-16px`、`flex-1`、`min-h-0`

**排版类**（来自 @valulu/unocss-preset）：

- `text-body-3`、`text-body-3b`、`text-caption-1`
- `text-headline-4`

**语义色类**（来自 theme.colors）：

- `color-text-950`、`color-text-500`、`color-bg-brand-1`

**与 Less/CSS 的分工：**

| 场景 | 用什么 |
|------|--------|
| 布局、间距、flex | UnoCSS 原子类 |
| 设计系统排版 | UnoCSS `text-body-*` |
| 复杂动画、伪元素、深层嵌套 | Less / scoped CSS |
| TDesign / wot-ui 组件样式 | 组件库 + CSS 变量 |

### 2.4 与其他原子化 CSS 方案对比

| 维度 | UnoCSS | Tailwind CSS | Windi CSS |
|------|--------|--------------|-----------|
| **生成方式** | 按需扫描 + 可自定义 rules | JIT 按需 | 按需（已停更） |
| **扩展性** | Preset / rules / shortcuts 完全自定义 | 插件 + tailwind.config | 类似 Tailwind |
| **性能** | 极快（无 PostCSS 依赖链） | 较快 | 较快 |
| **包体积** | 仅生成用到的 CSS | 仅生成用到的 CSS | — |
| **生态** | 兼容大部分 Tailwind/Windi 语法 | 最大生态 | 已归档 |
| **本项目选择理由** | 可自定义 Preset 落地设计系统；Anthony Fu 生态与 Vite 深度集成；Monorepo 共享 preset 包 | 定制 typography token 不如 UnoCSS rules 直观 | 不再维护 |

**面试一句话：**

> 我们选 UnoCSS 而不是 Tailwind，主要是因为需要在 Monorepo 里共享一套自定义 Preset——把设计系统的排版阶梯和语义色映射成原子类，Mobile 端还能自动做 px→rpx 转换。UnoCSS 的 Preset 机制比 Tailwind 的 theme.extend 更适合这种「设计 token → 工具类」的工程化落地。

### 2.5 UnoCSS 面试问答

**Q：UnoCSS 的原理是什么？**

> 构建时扫描 `.vue/.tsx` 等源码中的 class 字符串，匹配 Preset 中定义的 rules / shortcuts，按需生成对应 CSS。没用到的 class 不会进入最终 bundle。

**Q：你们项目里 UnoCSS 和 TDesign / wot-ui 怎么配合？**

> 组件库负责 Button、Dialog、Form 等交互组件；UnoCSS 负责页面布局、间距、排版和语义色。比如社区个人页用 `flex gap-24px` 做布局，文字用 `text-body-3 color-text-500`，按钮直接用 TDesign 组件。

**Q：自定义 Preset 做了什么？**

> 两件事：一是 typography rules（`text-body-*` 等 20+ 级），二是从 `@valulu/color` 生成 theme colors 映射到 CSS 变量。Mobile 端同一个 Preset 通过 rpxTransformer 自动转换单位。

**Q：UnoCSS 会导致 class 名过长吗？**

> 会，但这是刻意的权衡——换取不写 CSS、样式可预测、设计系统可约束。复杂样式仍用 Less，原子类只处理简单场景。

**Q：动态 class 会有问题吗？**

> 会。UnoCSS 静态扫描，拼接出来的 class（如 `'text-' + size`）可能扫描不到。项目规范要求写完整 class 名，或用 safelist 配置。

---

## 三、Alova

### 3.1 它是什么？解决什么问题？

[Alova](https://alova.js.org/zh-CN/) 定位是 **请求策略层**（Request Strategy Layer），不是单纯的 HTTP 客户端。官方 slogan：「少写请求代码，多做业务功能」。

架构分层：

```text
业务组件
  ↓ usePagination / useRequest / useWatcher（策略 Hook）
Method 描述层（api_xxx 函数，只描述「请求什么」）
  ↓
Alova 实例（拦截器、适配器、缓存）
  ↓
请求适配器（fetch / uni.request）
```

**在本项目中解决的问题：**

| 痛点 | Alova 的解法 |
|------|-------------|
| 分页列表每次手写 page/state/loading/loadMore | `usePagination` 内置分页状态、append、预加载 |
| 登录态变化需重新拉数据 | `useWatcher` 监听依赖自动重发 |
| PC / Mobile 双端共享 API 定义 | `packages/api` + Provider 注入模式 |
| Token 过期需排队刷新 | 全局 `responded` 拦截 + `AuthRefreshManager` 队列 |
| 100+ 业务错误码统一处理 | 集中式 `CodeType` + `getStateHandler` |

### 3.2 工程化配置（面试重点）

#### 3.2.1 三层架构

```text
① packages/api/modules/*.ts     → 纯 Method 描述（不含环境逻辑）
② apps/PC|mobile/utils/alova.ts → 创建实例 + 拦截器 + 适配器
③ apps/PC|mobile/main.ts        → initializeApi(alova) 注入实例
```

**API 层（共享）：**

```1:16:packages/api/modules/strategy/index.ts
import type {
  StrategyDetailParams,
  StrategyDetailResult,
  StrategyPageParams,
  StrategyPageResult,
  StrategyPageSummary
} from './types'
import { alova } from '../../provider'

export function api_getStrategyPage(data: StrategyPageParams) {
  return alova.Post<StrategyPageResult<StrategyPageSummary>>('/strategy/page', data)
}

export function api_getStrategyDetail(params: StrategyDetailParams) {
  return alova.Get<StrategyDetailResult>('/strategy/detail', { params })
}
```

每个 API 函数返回一个 **Method 对象**（描述 URL、参数、泛型类型），不直接发请求。

**Provider 注入（共享）：**

```40:54:packages/api/provider.ts
export function initializeApi(alova: Alova<CommonAlovaGenerics>) {
  apiProvider.initialize(alova)
}

export const alova = new Proxy({} as Alova<CommonAlovaGenerics>, {
  get(target, prop) {
    const instance = apiProvider.getAlova()
    const value = instance[prop as keyof Alova<CommonAlovaGenerics>]
    return typeof value === 'function' ? value.bind(instance) : value
  }
})
```

`packages/api` 里的 `alova` 是 Proxy，实际实例由各自 app 在 `main.ts` 注入：

```1:12:apps/PC/src/main.ts
import { initializeApi } from '@valulu/api'
// ...
import alova from '@/utils/alova'

initializeApi(alova)
```

这样 **50+ API 模块在 Monorepo 中共享**，PC 用 fetch、Mobile 用 uni.request，业务代码 `import { api_xxx } from '@valulu/api/xxx'` 不变。

#### 3.2.2 PC 端实例配置

```616:623:apps/PC/src/utils/alova.ts
const alovaInstance = createAlova({
  baseURL: import.meta.env.VITE_BASE_URL,
  requestAdapter: adapterFetch(),
  statesHook: VueHook,
  cacheFor: null,
  beforeRequest(method) {
    authManager.updateHeaders(method)
  },
```

关键配置解读：

| 配置 | 含义 |
|------|------|
| `requestAdapter: adapterFetch()` | 浏览器 fetch 适配器 |
| `statesHook: VueHook` | 绑定 Vue 响应式，使 `useRequest` 等 Hook 可用 |
| `cacheFor: null` | **全局禁用缓存**，每次请求都走网络（SaaS 实时性要求） |
| `beforeRequest` | 统一注入 Authorization、Ticket、语言、设备指纹 |

#### 3.2.3 Mobile 端实例配置

```592:598:apps/mobile/src/utils/alova.ts
const alovaInstance = createAlova({
  baseURL: BASE_PATH,
  ...AdapterUniapp(),
  cacheFor: null,
  beforeRequest(method) {
    authManager.updateHeaders(method)
  },
```

- `AdapterUniapp()`：替换为 uni.request / uni.uploadFile
- `BASE_PATH`：H5 与 App 使用不同 baseURL

#### 3.2.4 全局响应拦截（核心工程化逻辑）

PC 端 `responded.onSuccess` 做了这些事：

1. HTTP status !== 200 → 网络错误提示
2. `method.meta.isDownload` → 返回 blob
3. `method.meta.rawResponse` → 返回原始 Response（SSE 等场景）
4. 解析 `{ code, data, msg, userRole }` 业务结构
5. 检测用户角色变化 → 弹 VIP 过期 / 权限升级 Dialog
6. `code === 200` → 返回 `data`（业务层无感知包装）
7. `code === 4000/403` → Token/Ticket 过期 → **AuthRefreshManager 排队刷新**
8. 其他 code → `getStateHandler` 映射到 MessagePlugin / Dialog

**Token 刷新队列（面试高频）：**

```314:354:apps/PC/src/utils/alova.ts
class AuthRefreshManager {
  private isRefreshingToken = false
  private isRefreshingTicket = false
  private waitQueue: Array<{
    resolve: (value: any) => void
    reject: (error: any) => void
    method: Method
  }> = []
  // ...
  public async handleRefreshRequest(code: CodeType, method: Method): Promise<any> {
    if (!isRefreshApi && !isTicketApi && (this.isRefreshingToken || this.isRefreshingTicket)) {
      return new Promise((resolve, reject) => {
        this.waitQueue.push({ resolve, reject, method })
      })
    }
    // refresh → processQueue → retry original method
  }
}
```

多个并发请求同时遇到 4000（Token 过期）时，只刷新一次，其余进队列等待，刷新完成后批量重发。**这是 Alova 全局拦截器比 Axios 拦截器更适合的地方**——Method 对象可以被重新 `.send()`。

### 3.3 业务层用法（Hooks）

项目中实际用到的 Alova 策略 Hook：

#### usePagination — 分页列表

**策略广场无限滚动**（`apps/PC/src/views/strategy/list/index.vue`）：

```53:75:apps/PC/src/views/strategy/list/index.vue
const paginationRequest = usePagination(
  (page, pageSize) =>
    api_getStrategyPage({
      pageNum: page,
      pageSize,
      riskLabel: currentRiskLabel.value
    }),
  {
    initialData: {
      records: [],
      total: 0,
      size: PAGE_SIZE,
      current: 1,
      pages: 0
    },
    initialPageSize: PAGE_SIZE,
    append: true,
    preloadPreviousPage: false,
    preloadNextPage: false,
    data: response => response.records,
    total: response => response.total
  }
)
```

对比手写方案：

```text
手写（axios + ref）          →  usePagination（alova）
─────────────────────────────────────────────────────
const page = ref(1)          →  page 自动管理
const list = ref([])         →  data 自动管理
const loading = ref(false)   →  loading 自动管理
const loadMore = async () => →  send() / reload()
  loading.value = true
  const res = await api(...)
  list.value.push(...res.records)
  page.value++
  loading.value = false
```

关键配置项：

- `append: true` — 触底加载追加而非替换
- `data: response => response.records` — 适配后端分页结构
- `total: response => response.total` — 自定义 total 字段映射

**自选列表表格分页**（`apps/PC/src/views/watchlist/index.vue`）：

```45:65:apps/PC/src/views/watchlist/index.vue
const { loading, data, page, pageSize, pageCount, total, send, reload } = usePagination(
  (page, pageSize) =>
    api_getCustomTreadCoinPage({
      page,
      pageSize,
      order: getOrder(sorter.value),
      ...extraQueryParams
    }),
  {
    initialData: { total: 0, data: [] },
    initialPageSize: 20,
    data: (response: any) => response.list,
    middleware: async (context, next) => {
      next()
      updateTimeRef.value?.refresh()
    }
  }
).onSuccess(trackAlovaHook)
```

- `middleware` — 请求完成后刷新「更新时间」组件
- `.onSuccess(trackAlovaHook)` — 埋点

Mobile 端同样大量使用：`withdraw/record.vue`、`vip/order.vue`、`notification/components/*.vue` 等。

#### useRequest — 单次请求 / 手动触发

**社区关注**（`apps/PC/src/views/community/Personal.vue`）：

```typescript
const { loading: followLoading, send: follow } = useRequest(() => api_follow({...}), {
  immediate: false  // 点击按钮时才 send()
})
```

**Store 初始化**（`apps/PC/src/stores/tracking.ts`）：

```typescript
const { loading, data, send } = useRequest(api_getDayChooseConfig, {
  immediate: true   // 进入页面自动请求
})
```

#### useWatcher — 依赖变化自动请求

**活动弹窗**（`apps/PC/src/layouts/components/CampaignDialog.vue`）：

```29:46:apps/PC/src/layouts/components/CampaignDialog.vue
const { data, loading, send } = useWatcher(() => api_current(), [() => userStore.isLogin], {
  immediate: true,
  middleware: (context, next) => {
    if (!userStore.isLogin) {
      subDialog.setSkip()
      return
    }
    next()
  }
}).onSuccess(res => {
  if (!res.data) return subDialog.setSkip()
  if (readCampaignDialogList.value.includes(res.data.id)) return subDialog.setSkip()
  subDialog.setOpen()
}).onComplete(() => {
  setTimeout(send, 10 * 60 * 1000)  // 10 分钟后轮询
})
```

等价于 `watch(isLogin, fetchCampaign)` + 防抖 + 成功/失败回调 + 定时轮询，但代码更内聚。

### 3.4 与 Axios 对比

| 维度 | Axios（传统方案） | Alova（本项目） |
|------|------------------|----------------|
| **定位** | HTTP 客户端 | 请求策略层 = 客户端 + 状态管理策略 |
| **API 定义** | 函数内直接 `axios.get(url)` | Method 描述与发送分离，`api_xxx()` 返回 Method |
| **分页** | 手写 page/loading/list 状态 | `usePagination` 开箱即用 |
| **条件请求** | `watch` + 手动调用 | `useWatcher` 内置 |
| **缓存** | 需配合 vue-query / 自建 | 内置 `cacheFor`（本项目设为 null） |
| **拦截器** | request/response interceptor | `beforeRequest` + `responded.onSuccess/onError` |
| **Token 刷新** | 拦截器里改 config 重发 | Method 对象 `.send()` 重发 + 队列 |
| **跨端** | PC/Mobile 各写一套 | 共享 API 模块 + 不同 Adapter |
| **TypeScript** | 需手动标注泛型 | Method 创建时绑定泛型，Hook 自动推导 |
| **包体积** | axios ~13KB | alova 更轻 + 按需 import 策略 Hook |
| **学习成本** | 低，团队熟悉 | 中等，需理解 Method + Hook 模型 |

**Axios 典型写法 vs Alova 写法：**

```typescript
// ── Axios 分页（约 25 行）──
const page = ref(1)
const list = ref([])
const loading = ref(false)
const total = ref(0)

async function fetchList() {
  loading.value = true
  try {
    const { data } = await axios.post('/strategy/page', {
      pageNum: page.value,
      pageSize: 30
    })
    list.value = data.records
    total.value = data.total
  } finally {
    loading.value = false
  }
}

async function loadMore() {
  page.value++
  loading.value = true
  const { data } = await axios.post('/strategy/page', { pageNum: page.value, pageSize: 30 })
  list.value.push(...data.records)
  loading.value = false
}

onMounted(fetchList)

// ── Alova 分页（约 5 行核心）──
const { loading, data, page, total, send } = usePagination(
  (page, pageSize) => api_getStrategyPage({ pageNum: page, pageSize }),
  { append: true, data: res => res.records, total: res => res.total }
)
```

[Alova 官方对比](https://alova.js.org/zh-CN/) 指出：React Query 提供基础构件，Alova 提供完整方案。对 Vue 项目同理——`usePagination` 比 `useRequest`（vue-query 风格）+ 手写分页状态更省事。

**什么时候 Axios 够用、什么时候 Alova 更合适：**

| 选 Axios | 选 Alova |
|----------|----------|
| 简单 CRUD，无复杂分页 | 大量分页 / 无限滚动列表 |
| 团队已有 axios 封装且稳定 | Monorepo 跨端共享 API |
| 项目小，请求逻辑极简 | 需要 useWatcher 条件请求、Token 刷新队列 |
| | 希望 API 定义与请求发送解耦 |

### 3.5 Alova 面试问答

**Q：为什么项目选 Alova 而不是 Axios？**

> 三方面：一是 Monorepo 双端共享 `@valulu/api`，通过 Provider 注入不同 Adapter；二是大量分页列表，`usePagination` 减少重复状态管理代码；三是全局拦截器里 Token 刷新队列，Method 可重发，比 Axios response interceptor 更自然。

**Q：Alova 的 Method 是什么？**

> 类似「请求描述符」。`api_getStrategyPage(data)` 返回一个 Method 对象，包含 URL、参数、泛型类型，但不立即发请求。真正发请求是通过 `usePagination(method)` 或 `method.send()`。

**Q：`cacheFor: null` 是什么意思？**

> 全局禁用 Alova 的内置缓存，每次 Hook 触发都走真实网络请求。因为我们的 SaaS 产品数据实时性要求高，不需要 stale-while-revalidate 策略。

**Q：Token 过期怎么处理？**

> 响应拦截器检测 code 4000/403 → `AuthRefreshManager` 刷新 Token/Ticket → 刷新期间其他请求进 waitQueue → 刷新完成后批量 `method.send()` 重发。PC 和 Mobile 各有一套，逻辑结构相同。

**Q：usePagination、useRequest、useWatcher 分别什么时候用？**

> - `usePagination`：分页列表、无限滚动
> - `useRequest`：单次请求，或手动触发（immediate: false + send()）
> - `useWatcher`：依赖变化自动重发（如登录态变化拉活动弹窗）

**Q：API 模块和 alova 实例怎么解耦的？**

> `packages/api` 通过 Proxy 引用 alova 实例，`main.ts` 启动时 `initializeApi(alova)` 注入。API 模块只写 Method 描述，不含 PC/Mobile 差异逻辑。

---

## 四、诚实表述建议

你在项目中「日常使用较浅、工程化理解需加强」，面试中可以这样分层表述：

### 4.1 可以自信说的（日常开发层面）

- 模板里用 UnoCSS 写布局：`flex`、`gap-*`、`text-body-*`、`color-text-*`
- 分页列表用 `usePagination`，单次请求用 `useRequest`
- API 从 `@valulu/api/xxx` 导入，不在组件里直接写 URL
- 知道 PC 用 fetch、Mobile 用 uni adapter

### 4.2 需要结合工程化理解的（本文档重点）

- UnoCSS 的 **自定义 Preset** 如何落地设计系统（typography rules + theme colors + rpx 转换）
- Alova 的 **三层架构**（API 模块 → 实例拦截器 → Provider 注入）
- **AuthRefreshManager** 队列刷新机制
- **usePagination 的配置项**（append、data/total 映射、middleware）
- 为什么 `cacheFor: null`

### 4.3 建议的面试表述模板

> 「我日常开发中主要用 UnoCSS 写布局和排版，比如 flex、gap、text-body 这些原子类，复杂样式还是写 Less。工程上团队封装了 `@valulu/unocss-preset`，把设计系统的字号阶梯和语义色做成了 Preset，PC 和 Mobile 共用一套 rules，Mobile 自动转 rpx。
>
> 请求层用的是 Alova。业务 API 都定义在 `packages/api` 共享包里，PC 和 Mobile 通过 Provider 注入不同的 Adapter。我写的分页列表基本用 `usePagination`，条件请求用 `useWatcher。全局拦截器处理了 Token 刷新队列和 100 多个业务错误码，这些是在 alova.ts 里统一封装的，我主要关注业务 Hook 的使用。」

---

## 五、可继续深入学习的点

如果面试官追问底层或让你优化，可以提及这些方向（不必全掌握，知道即可）：

### UnoCSS

- [ ] `shortcuts`：把常用组合封装成 `btn-primary` 等快捷类
- [ ] `safelist`：动态 class 的安全列表配置
- [ ] `@unocss/eslint-plugin`：检测 class 排序和无效类名
- [ ] `transformer-directives`：`@apply` 在 CSS 中复用原子类
- [ ] 性能：对比构建产物 CSS 体积（UnoCSS vs 传统 Less）

### Alova

- [ ] `useRetriableRequest`：重要接口自动重试
- [ ] `useSerialRequest` / `useParallelRequest`：串行/并行请求编排
- [ ] `useFetcher`：跨组件预加载数据
- [ ] Server Token Authentication 官方方案 vs 项目自研 AuthRefreshManager
- [ ] Method 级别的 `meta` 字段扩展（如 `meta.auth`、`meta.isDownload`）
- [ ] 与 OpenAPI 代码生成工具 worma 集成（Alova 生态）

---

## 六、快速记忆卡片

```text
UnoCSS                          Alova
─────────────────────────────────────────────────
按需原子 CSS                    请求策略层
Preset 驱动                     Method + Hook 模型
@valulu/unocss-preset           @valulu/api + Provider
text-body-* 排版                usePagination 分页
theme.colors → CSS 变量         useWatcher 条件请求
PC: presetMini + px             AuthRefreshManager 队列
Mobile: presetUni + rpx         PC: fetch / Mobile: uni
简单样式优先（团队规范）         cacheFor: null 禁用缓存
```

---

*文档生成自 Valulu 项目代码分析，路径均相对于仓库根目录。面试前建议对照 `apps/PC/uno.config.ts`、`packages/unocssPreset/`、`apps/PC/src/utils/alova.ts`、`packages/api/provider.ts` 快速过一遍源码。*
