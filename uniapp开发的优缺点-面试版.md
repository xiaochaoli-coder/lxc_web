# uni-app 开发的优缺点（面试版）

> 先给结论，再展开。结合本仓库 Mobile（`apps/mobile`：Vue3 + Vite + H5 / App）说，不要背百科。

---

## 1. 30 秒答法

uni-app 适合 **Vue 团队、要同时出 H5 和 App（以及必要时小程序）** 的业务产品。一套 Vue 语法 + `uni.*` API，能把跨端成本压下来。

它不是银弹：**「一次编写、到处运行」做不到 100%**。平台差异还是要用条件编译、原生能力和 WebView 补。复杂 PC、重交互、强原生性能，更该独立做。

我们 PC 用 Vue3 SPA，Mobile 才用 uni-app，就是这个取舍。

---

## 2. 优点

| 点 | 面试怎么说 |
| --- | --- |
| **跨端复用** | 同一套页面可出 H5、App，必要时再编小程序。业务逻辑、请求层、i18n 能和 PC 通过 Monorepo 共享，UI 层才分端。 |
| **Vue 心智** | Composition API、Pinia、Vite 能用。Vue 团队上手成本低，不用另学 RN / Flutter。 |
| **统一 API** | 路由、存储、下载、系统信息走 `uni.*`，少写 `if (wx) / if (plus)`。 |
| **条件编译** | `#ifdef H5` / `APP` 编译期裁掉无关代码，比运行时判断更干净，也更利于包体。 |
| **原生能力** | App 可调 `plus.runtime`：热更新安装、打开外链、读版本号。H5 做不到的，用条件编译切开。 |
| **生态** | wot-ui、z-paging、uni-helper 插件链（pages / layouts / manifest）能把工程补齐。 |

项目里对应：平台判断在 `platform.ts` 用条件编译；升级走 `uni.downloadFile` + `plus.runtime.install`；列表用 z-paging；样式用 rpx + 安全区。

---

## 3. 缺点

| 点 | 面试怎么说 | 我们怎么扛 |
| --- | --- | --- |
| **不是真跨端零差异** | 端能力、CSS、手势、键盘都不一样。条件编译一多就碎。 | 平台差异收口到 `platform.ts` / `upgrade.ts`，页面少写 `#ifdef`。 |
| **App 默认 WebView** | vue 页面是 WebView，不是原生控件。长列表、动画、复杂手势不如原生 / Flutter。 | 列表用 z-paging；重图表（TradingView）用 WebView 嵌入，不硬塞进页面。 |
| **Vue 版本被锁** | 跟官方运行时走。我们 Mobile 钉在 Vue `3.4.21`，不能跟 PC 随便升。 | 接受锁定；公共包避开端专属 DOM API。 |
| **Web 生态不能原样搬** | 小程序无完整 DOM / BOM；App 也不是浏览器。SSE、部分 npm 包会挂。 | 请求用 Alova 的 uni adapter；PC 专属能力不进 Mobile。 |
| **调试链路长** | H5、iOS、Android、各小程序各一套运行时，问题难复现。 | 先 H5 验证业务，App 只测原生能力（热更新、安全区、Bridge）。 |
| **H5 包体与首屏** | 为了跨端会带兼容层，H5 体积通常比纯 Vue SPA 大。 | 路由懒加载、Tab 懒加载；能放 packages 的别写进页面。 |
| **PC 体验差** | uni-app H5 是移动优先，复杂中后台 / 多栏布局不合适。 | **PC 独立 Vue3 + TDesign**，不塞进 uni-app。 |

---

## 4. 和别的方案怎么比（被追问时）

| 方案 | 何时更合适 | 我们为什么没选 |
| --- | --- | --- |
| **纯 Vue H5 + 原生壳** | 只做 H5，App 只是套 WebView | 要统一 `uni.*`、热更新、安全区，壳方案还要自己桥 |
| **Taro** | 团队是 React，主攻小程序 | 我们是 Vue 栈 |
| **Flutter / RN** | 强动画、强原生体验、长期只做 App | 要同时出 H5，且前端人力是 Vue |
| **各端原生** | 性能、系统能力是生命线 | 人力和交付周期扛不住 |

一句话：**跨端优先选 uni-app；体验优先选原生 / Flutter；PC 复杂后台不要用 uni-app。**

---

## 5. 条件编译 vs 运行时判断

- **条件编译**（`#ifdef`）：编译期删除，打进 App 的包没有 H5 代码。适合「这端根本没有这个 API」。
- **运行时**（`uni.getSystemInfoSync()`）：同一包内区分 iOS / Android / 刘海。适合「都是 App，只是机型不同」。

安全区用运行时 `uni.getWindowInfo().safeAreaInsets`；热更新、`plus.runtime` 用 `#ifdef APP`。

---

## 6. 收口

选 uni-app 是因为 **Vue 团队要同时交付 H5 和 App**，复用业务和请求，而不是追求原生极致性能。

代价是 WebView 性能、版本锁定、平台差异。做法是：**差异下沉到工具层，重能力用 WebView / 原生 API 补，PC 不跟 Mobile 绑死。**

---

## 追问速查

| 可能追问 | 一句话 |
| --- | --- |
| rpx 是什么？ | 按 750 设计稿把屏幕分成 750 份，和设备宽度成比例；PC 仍用 px。 |
| nvue 呢？ | App 里用原生渲染，性能更好，但 CSS / 组件受限。我们业务页仍是 vue 页。 |
| 热更新能上架吗？ | Android 可 `plus.runtime.install`；iOS 政策紧，通常跳 App Store。 |
| 和小程序关系？ | 语法同源，但 DOM/CSS 限制更大。我们当前主路径是 H5 / App。 |
| 为什么 PC 不用 uni-app？ | PC 交互、组件库、图表都更重，uni-app 是移动优先，硬套会两边都差。 |
