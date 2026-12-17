# Monorepo 项目架构面试指南

> 通用 Monorepo 知识体系 + **Valulu 项目**作为真实案例。适合面试场景：「你们项目是什么架构」「为什么用 Monorepo」「apps 和 packages 怎么划分」「依赖怎么管理」「你日常怎么开发」。
>
> 即使项目初始搭建不是你完成的，理解现有架构的设计意图，同样能在面试中体现工程化视野。

---

## 一、Monorepo 基础概念

### 1.1 什么是 Monorepo？

**Monorepo（单仓库）**：多个项目/包放在**同一个 Git 仓库**中统一管理。

```text
Monorepo（单仓库）                   Multi-repo / Polyrepo（多仓库）
─────────────────────               ──────────────────────────────
repo/                               repo-pc/
├── apps/pc/                        repo-mobile/
├── apps/mobile/        vs           repo-shared-api/
├── packages/api/                     repo-shared-locale/
└── packages/locale/                  （各自独立版本、独立 CI）
```

### 1.2 为什么企业喜欢用 Monorepo？

| 痛点（多仓库） | Monorepo 解法 |
|---------------|--------------|
| PC 改了 API，Mobile 不知道，联调滞后 | 共享 `@valulu/api`，改一处双端同步 |
| 各项目 ESLint/TS 规范不一致 | 根目录统一 `eslint.config.ts` + git hooks |
| 公共代码 copy-paste 或发 npm 私有包 | `packages/*` 本地引用，`workspace:*` |
| 跨项目重构要开多个 PR | 一个 PR 改 API + PC + Mobile |
| 依赖版本碎片化（PC 用 pinia 3.0，Mobile 用 2.x） | 根 `package.json` 统一提升公共依赖 |

### 1.3 常见工具链对比

| 工具 | 职责 | Valulu 项目 |
|------|------|------------|
| **pnpm workspace** | 包管理 + 本地链接 + 依赖提升 | ✅ 使用 |
| **npm/yarn workspaces** | 同上，生态不同 | 未使用 |
| **Turborepo / Nx** | 任务编排、缓存、依赖图构建 | 未使用（轻量方案） |
| **Lerna** | 发包 + 版本管理 | 未使用（私有仓库，不发 npm） |
| **Changesets** | 语义化版本 + changelog | 未使用 |

**Valulu 的选择**：pnpm workspace + 根目录脚本（`concurrently`、`--filter`）+ 自定义脚本（`sync-version.js`）。属于 **轻量 Monorepo**——没有引入 Turborepo/Nx，但对中小型双端项目足够。

**面试一句话**：

> 我们用的是 pnpm workspace 驱动的轻量 Monorepo，没有上 Turborepo，因为包数量可控、构建链路不复杂。核心收益是双端共享 packages 和统一工程规范，而不是构建缓存优化。

---

## 二、Valulu 项目架构全景

### 2.1 目录结构

```text
valulu/                          # 仓库根
├── apps/                        # 应用层（可独立部署/运行的产品）
│   ├── PC/          @valulu/pc           Vue3 SPA
│   ├── mobile/      @valulu/mobile       uni-app 跨端
│   ├── mail/        @valulu/mail         邮件模板
│   ├── skillDocs/   @valulu/skill-docs   VitePress 文档
│   └── AITradingDocs/                    VitePress 文档
├── packages/                    # 共享包层（被 apps 引用，不独立部署）
│   ├── api/         @valulu/api          50+ 业务 API 模块
│   ├── locale/      @valulu/locale       四语言 i18n
│   ├── enums/       @valulu/enums        枚举常量
│   ├── color/       @valulu/color        主题色 CSS 变量
│   ├── style/       @valulu/style        排版 mixin
│   ├── unocssPreset/@valulu/unocss-preset 设计系统 Preset
│   ├── bignumber/   @valulu/bignumber     大数/金额工具
│   ├── svgLibrary/  @valulu/svg-library   SVG 图标库
│   ├── config/      @valulu/config        静态配置
│   ├── guide/       @valulu/guide         新手引导
│   ├── mock/        @valulu/mock          Mock 数据
│   ├── terms/       @valulu/terms         条款文案
│   ├── alertTemplate/                    告警模板
│   └── onChainTemplate/                  链上模板
├── patches/                     # pnpm 源码补丁
├── scripts/                     # 仓库级脚本
├── pnpm-workspace.yaml          # workspace 声明
├── package.json                 # 根依赖 + 全局脚本
├── eslint.config.ts             # 全仓库 ESLint
└── .agents/rules/               # 项目规范文档
```

### 2.2 分层模型

```mermaid
flowchart TB
  subgraph apps [apps 应用层]
    PC["@valulu/pc\nVue3 + TDesign"]
    Mobile["@valulu/mobile\nuni-app + wot-ui"]
    Docs["skillDocs / AITradingDocs"]
  end

  subgraph packages [packages 共享层]
    API["@valulu/api"]
    Locale["@valulu/locale"]
    Enums["@valulu/enums"]
    Color["@valulu/color"]
    Style["@valulu/style"]
    UnoPreset["@valulu/unocss-preset"]
    BigNumber["@valulu/bignumber"]
  end

  subgraph infra [工程基础设施]
    ESLint["eslint.config.ts"]
    Hooks["simple-git-hooks"]
    Patches["patches/"]
    Scripts["scripts/"]
  end

  PC --> API
  PC --> Locale
  PC --> UnoPreset
  Mobile --> API
  Mobile --> Locale
  Mobile --> UnoPreset
  API --> Enums
  UnoPreset --> Color
  BigNumber --> Enums
  apps -.-> infra
  packages -.-> infra
```

### 2.3 核心边界规则

项目规范（`.agents/rules/project-structure.mdc`）明确规定：

> **应用之间不要互相引用，只引用 `packages/*`。**

```text
✅ apps/PC  →  packages/api
✅ apps/mobile  →  packages/locale
❌ apps/PC  →  apps/mobile
❌ apps/mobile  →  apps/PC
```

这是 Monorepo 中防止**循环依赖和耦合**的基本规则。跨端复用必须下沉到 packages。

---

## 三、pnpm Workspace 核心机制

### 3.1 workspace 声明

```1:9:pnpm-workspace.yaml
packages:
  - apps/*
  - packages/*

patchedDependencies:
  '@tdesign-vue-next/auto-import-resolver@0.1.2': patches/@tdesign-vue-next__auto-import-resolver@0.1.2.patch
  color-string@2.1.0: patches/color-string@2.1.0.patch
  tdesign-mobile-vue: patches/tdesign-mobile-vue.patch
  z-paging: patches/z-paging.patch
```

- `apps/*` 和 `packages/*` 下每个有 `package.json` 的目录都是一个 workspace 包
- `patchedDependencies`：对第三方包打补丁，无需 fork

### 3.2 workspace 协议

apps 引用 packages 使用 `workspace:*`：

```json
// apps/PC/package.json
{
  "dependencies": {
    "@valulu/api": "workspace:*",
    "@valulu/locale": "workspace:*",
    "@valulu/enums": "workspace:*"
  }
}
```

| 协议 | 含义 |
|------|------|
| `workspace:*` | 链接本地最新 workspace 包，不限版本 |
| `workspace:^` | 链接本地包，semver 兼容 |
| `workspace:~` | 链接本地包，patch 级别兼容 |

**效果**：`pnpm install` 后，`node_modules/@valulu/api` 是指向 `packages/api` 的 symlink，改 packages 代码 apps 立刻生效（dev 模式下）。

### 3.3 依赖提升策略

Valulu 有一套明确的**根依赖优先**规则：

| 场景 | 做法 |
|------|------|
| 多个 app 都用（pinia、alova、dayjs） | 声明在**根** `package.json` |
| 仅 PC 使用（tdesign-vue-next） | 声明在 `apps/PC/package.json` |
| 仅 mobile 使用（@wot-ui/ui） | 声明在 `apps/mobile/package.json` |
| 子包需要某依赖 | **先查根 package.json 有没有**，有则直接用，不在子包重复声明 |

根 `package.json` 中的公共依赖示例：

```json
{
  "dependencies": {
    "alova": "^3.3.4",
    "pinia": "^3.0.3",
    "dayjs": "^1.11.18",
    "echarts": "^6.0.0"
  },
  "devDependencies": {
    "typescript": "~5.8.0",
    "unocss": "^66.5.2",
    "eslint": "^9.34.0"
  }
}
```

**面试话术**：

> 我们约定公共依赖提升到根 package.json，避免 PC 和 Mobile 各自装不同版本的 pinia 或 alova。子包加依赖前先查根目录，这是 Monorepo 依赖治理的基本功。

### 3.4 pnpm 补丁（patchedDependencies）

当第三方库有 bug 或需要定制，不必 fork 整个仓库：

```yaml
patchedDependencies:
  tdesign-mobile-vue: patches/tdesign-mobile-vue.patch
  z-paging: patches/z-paging.patch
```

`pnpm install` 时自动应用补丁。适合 Monorepo 里统一修复某个组件库问题，所有 app 受益。

---

## 四、apps 与 packages 划分原则

### 4.1 什么时候放 apps？

| 特征 | 示例 |
|------|------|
| 可独立启动/部署 | PC Web、Mobile H5/App |
| 有自己的构建配置 | 各自 `vite.config.ts` |
| 面向最终用户或特定场景 | 产品端、文档站、邮件模板 |
| 技术栈可能不同 | PC 用 TDesign，Mobile 用 wot-ui |

Valulu 的 5 个 app：

| App | 用途 | 你是否参与 |
|-----|------|-----------|
| PC | 主 Web 产品 | ✅ |
| mobile | 跨端 App | ✅ |
| mail | 邮件 | — |
| skillDocs | 内部文档 | — |
| AITradingDocs | 产品文档 | — |

### 4.2 什么时候放 packages？

| 特征 | 示例 |
|------|------|
| 被 2+ 个 app 复用 | api、locale、enums |
| 无独立运行入口 | 没有 dev server |
| 领域/能力抽象 | bignumber、color、style |
| 可以独立测试但不需要独立部署 | svgLibrary |

### 4.3 Valulu packages 职责速查

| 包 | 职责 | 被谁引用 |
|----|------|---------|
| `@valulu/api` | 50+ 业务 API Method 定义 | PC + Mobile |
| `@valulu/locale` | 四语言文案（zh-CN/zh-TW/en-US/vi-VN） | PC + Mobile |
| `@valulu/enums` | 枚举常量（UserRole、StorageKey 等） | 几乎所有包 |
| `@valulu/color` | 主题色 → CSS 变量 | apps + unocssPreset |
| `@valulu/style` | Less 排版 mixin | apps |
| `@valulu/unocss-preset` | UnoCSS 设计系统 Preset | PC + Mobile |
| `@valulu/bignumber` | 金额/大数 `$b` 封装 | PC + Mobile |
| `@valulu/svg-library` | SVG 图标（build 生成） | apps + config |
| `@valulu/config` | 静态配置 | apps |
| `@valulu/guide` | 新手引导富文本 | apps |
| `@valulu/mock` | VIP 蒙版 mock 数据 | apps |
| `@valulu/terms` | 条款/隐私文案 | apps |
| `@valulu/alert-template` | 告警消息模板 | apps |
| `@valulu/on-chain-template` | 链上消息模板 | apps |

### 4.4 packages 之间的依赖

packages 也可以互相依赖，形成内部依赖图：

```text
@valulu/enums          ← 基础层（无内部依赖）
    ↑
@valulu/bignumber      ← 依赖 enums
@valulu/color
@valulu/api            ← 依赖 enums + alova
    ↑
@valulu/unocss-preset  ← 依赖 color
@valulu/config         ← 依赖 enums + svg-library
```

**原则**：底层包（enums、color）不应依赖上层包（api），避免循环依赖。

---

## 五、共享包设计模式（面试重点）

### 5.1 源码级共享（Source-based）

Valulu 的 packages **不编译成 dist**，apps 直接引用 `.ts` 源码：

```json
// packages/api/package.json
{
  "main": "index.ts",
  "exports": {
    "./strategy": "./modules/strategy/index.ts",
    "./community": "./modules/community/index.ts"
  }
}
```

使用方式：

```typescript
import { api_getStrategyPage } from '@valulu/api/strategy'
import { UserRole } from '@valulu/enums'
import { $t } from '@/utils'  // locale 通过 app 层 i18n 注入
```

**优点**：
- 改 packages 代码 → apps 热更新立刻生效，无需先 build packages
- 调试方便，跳转源码而非编译产物

**缺点**：
- apps 的 Vite 需要能处理 packages 中的 TS/Less
- 不适合要发 npm 的通用库（那种需要 tsup/vite build 出 dist）

**面试对比**：

| 模式 | 适用 | Valulu |
|------|------|--------|
| 源码共享 | 私有 Monorepo，apps 引 packages | ✅ 主要模式 |
| 构建产物共享 | 发 npm、多仓库消费 | svg-library 有 build |
| Bundle 内联 | 极小工具函数 | 未使用 |

### 5.2 Subpath Exports（细粒度导出）

`@valulu/api` 通过 `exports` 字段按业务模块拆分：

```json
{
  "exports": {
    "./strategy": "./modules/strategy/index.ts",
    "./community": "./modules/community/index.ts",
    "./valueClaw": "./modules/valueClaw/index.ts"
  }
}
```

好处：
- 按需 import，Tree-shaking 友好
- 模块边界清晰，50+ API 模块互不干扰
- 新增模块只需加一条 export，不影响已有引用

### 5.3 Provider 注入模式（跨端差异隔离）

`@valulu/api` 本身不创建 Alova 实例，而是通过 Provider 由各自 app 注入：

```text
packages/api/modules/*.ts  →  调用 alova.Get() / alova.Post()
packages/api/provider.ts   →  Proxy，等待注入
apps/PC/utils/alova.ts     →  createAlova + fetch adapter + PC 拦截器
apps/mobile/utils/alova.ts →  createAlova + uni adapter + Mobile 拦截器
apps/PC/main.ts            →  initializeApi(alova)
apps/mobile/main.ts        →  initializeApi(alova)
```

这是 Monorepo 中处理 **「共享逻辑 + 环境差异」** 的经典模式：

- **共享**：API 路径、参数类型、Method 定义
- **差异**：请求适配器、错误提示 UI、Storage 实现

### 5.4 内部构建包（locale / svg-library）

部分 packages 需要预构建：

**locale** — 多语言文件聚合：

```text
packages/locale/lang/zh-CN/common.ts   ← 开发者编辑
packages/locale/lang/en-US/common.ts
         ↓  build.js 扫描生成
packages/locale/index.ts               ← 自动生成的 import 聚合
```

开发时根目录 `pnpm dev:pc` 会并行跑 `watch:locale`，监听 lang 目录变更自动 rebuild：

```11:12:package.json
    "dev:pc": "concurrently \"pnpm --filter pc dev\" \"pnpm run watch:locale\"",
    "dev:mobile-h5": "concurrently \"pnpm --filter mobile dev:h5\" \"pnpm run watch:locale\"",
```

**svg-library** — SVG 优化构建：

```json
{ "scripts": { "build": "node script/build.js" } }
```

根目录提供 `pnpm build:svg-library` 手动触发。

---

## 六、日常开发与命令

### 6.1 根目录脚本

| 命令 | 作用 |
|------|------|
| `pnpm dev:pc` | 启动 PC dev + locale watch |
| `pnpm dev:mobile-h5` | 启动 Mobile H5 dev + locale watch |
| `pnpm lint` / `lint:fix` | 全仓库 ESLint |
| `pnpm build:locale` | 构建多语言 index |
| `pnpm build:svg-library` | 构建 SVG 图标 |
| `pnpm sync:version` | 同步 Mobile 版本号到 Android 配置 |
| `pnpm deploy:pc` | PC 构建 + SFTP 部署 |

### 6.2 pnpm filter 过滤

```bash
# 只在 PC  app 里跑 dev
pnpm --filter pc dev

# 只在 mobile 跑 build
pnpm --filter mobile build:h5

# 只在 locale 包跑 watch
pnpm --filter locale watch
```

`--filter` 是 Monorepo 中**精准操作某个包**的常用方式，等价于 cd 到子目录再执行，但不用切换目录。

### 6.3 典型开发流程

```text
1. pnpm install                    # 根目录装依赖，workspace 链接
2. pnpm dev:pc                     # 启动 PC + locale watch
3. 改 packages/api/modules/xxx     # 共享 API，PC/Mobile 同时生效
4. 改 packages/locale/lang/        # 改文案，watch 自动 rebuild
5. 改 apps/PC/src/views/           # 只影响 PC
6. git commit                      # pre-commit 触发 lint-staged
```

### 6.4 Vite alias 补充

PC 的 `vite.config.ts` 对部分 packages 做了 alias 直连源码：

```typescript
resolve: {
  alias: {
    '@valulu/locale': path.resolve(__dirname, '..', '..', 'packages', 'locale'),
    '@valulu/enums': path.resolve(__dirname, '..', '..', 'packages', 'enums'),
    '@valulu/guide': path.resolve(__dirname, '..', '..', 'packages', 'guide')
  }
}
```

这确保 dev 模式下改 packages 源码能触发热更新，不依赖 node_modules symlink 的解析行为。

---

## 七、工程规范统一

### 7.1 全仓库 ESLint

根目录 `eslint.config.ts` 使用 `@antfu/eslint-config`，覆盖所有 apps 和 packages（通过 ignores 排除特定目录）。

### 7.2 Git Hooks

```json
{
  "simple-git-hooks": {
    "pre-commit": "pnpm lint-staged"
  },
  "lint-staged": {
    "*": "eslint --fix"
  }
}
```

`postinstall` 自动安装 hooks → 任何 app/packages 的提交都会 lint。

### 7.3 统一命名

所有包名 `@valulu/xxx`，私有包 `"private": true`，不发 npm。

### 7.4 版本管理

| App | 版本 | 说明 |
|-----|------|------|
| PC | 2.6.8 | 独立版本 |
| Mobile | 1.7.1 | 独立版本 |

双端版本号独立（产品节奏不同）。Mobile 改版本后跑 `pnpm sync:version`，自动同步到 Android manifest / gradle 等 4 个配置文件。

### 7.5 Node 版本锁定

```json
{ "volta": { "node": "22.19.0" } }
```

团队统一 Node 版本，避免「我本地能跑你不行」。

---

## 八、Monorepo vs 其他架构对比

### 8.1 Monorepo vs Multi-repo

| 维度 | Monorepo | Multi-repo |
|------|----------|------------|
| 代码共享 | workspace 本地链接，零延迟 | 发 npm 私有包或 git submodule |
| 原子提交 | 一个 PR 跨 PC + API + Mobile | 多个 PR 协调合并顺序 |
| CI 复杂度 | 需判断哪些包变更了 | 各仓库独立 CI，简单 |
| 权限控制 | 全仓库权限 | 可按仓库细分 |
| 仓库体积 | 随时间增大 | 各仓库较小 |
| 适用 | 同一团队、紧密协作的多端产品 | 独立团队、独立发布节奏 |

### 8.2 轻量 Monorepo vs Turborepo/Nx

| 维度 | Valulu（pnpm only） | Turborepo / Nx |
|------|---------------------|----------------|
| 构建缓存 | 无 | 远程/本地缓存，增量构建 |
| 任务编排 | concurrently + filter | 依赖图自动排序 |
| 学习成本 | 低 | 中 |
| 适用规模 | 5 apps + 14 packages | 数十~数百包 |
| 迁移 | — | 可在现有 pnpm workspace 上叠加 |

**面试话术**：

> 我们没用 Turborepo，因为包数量在 20 个以内，构建时间可接受。如果未来 packages 增加到需要构建缓存，可以在现有 pnpm workspace 上加 Turborepo，不需要重构仓库结构。

---

## 九、面试问答

### 基础概念

**Q：什么是 Monorepo？你们项目怎么组织的？**

> 多个应用和共享库放在同一个 Git 仓库。我们是 pnpm workspace，分 apps 和 packages 两层：apps 是可部署的产品（PC Web、Mobile App），packages 是被复用的能力（API、i18n、枚举、设计系统）。应用之间不互相引用，只引用 packages。

**Q：为什么用 Monorepo 而不是两个独立仓库？**

> 我们 PC 和 Mobile 共享大量业务逻辑——50 多个 API 模块、四语言 i18n、枚举常量、设计系统 Preset。Monorepo 改一处双端同步，避免 copy-paste 或维护私有 npm 包的开销。

**Q：用什么工具管理 Monorepo？**

> pnpm workspace。根目录 `pnpm-workspace.yaml` 声明 apps 和 packages，子包通过 `workspace:*` 协议引用本地包。没有用 Turborepo，属于轻量方案。

### 依赖管理

**Q：依赖怎么管理？会不会版本冲突？**

> 公共依赖（pinia、alova、dayjs 等）提升到根 package.json，子包加依赖前先查根目录有没有。pnpm 的严格 node_modules 结构（符号链接 + 硬链接）比 npm 更少出现幽灵依赖。

**Q：workspace:* 是什么？**

> pnpm 的 workspace 协议，表示引用本地 workspace 包的最新版本。install 后是 symlink，改 packages 源码 apps 立刻能用到。

**Q：第三方库有 bug 怎么办？**

> 用 pnpm 的 patchedDependencies 打补丁，补丁文件放 patches/ 目录，全仓库统一生效。比如我们对 tdesign-mobile-vue 和 z-paging 都打过 patch。

### 共享包设计

**Q：packages 里的代码需要 build 吗？**

> 大部分不需要，apps 直接引用 TypeScript 源码，dev 时热更新。少数需要预构建的比如 locale（扫描 lang 目录生成 index.ts）和 svg-library（SVGO 优化 SVG）。

**Q：API 层怎么做到 PC 和 Mobile 共享？**

> `@valulu/api` 只定义 Method（URL + 参数 + 类型），不创建请求实例。各 app 在 main.ts 里 `initializeApi(alova)` 注入自己的 Alova 实例——PC 用 fetch adapter，Mobile 用 uni adapter，拦截器也各自封装。

**Q：怎么防止 apps 互相引用？**

> 团队规范 + Code Review。apps 之间不应 import，复用逻辑必须下沉到 packages。这是 Monorepo 防止耦合的基本规则。

### 日常开发

**Q：你平时怎么启动项目？**

> 根目录 `pnpm dev:pc` 或 `pnpm dev:mobile-h5`，会 concurrently 启动 app dev server 和 locale watch。改 packages/api 的业务接口，PC 和 Mobile 同时生效。

**Q：改了 packages 里的代码，需要重新 install 吗？**

> 不需要。workspace symlink + 源码级共享，保存即生效。除非改了 package.json 的 dependencies 才需要 install。

**Q：提交代码有什么规范？**

> pre-commit hook 跑 lint-staged + ESLint。根目录统一 eslint.config.ts，所有 apps 和 packages 同一套规则。

### 进阶

**Q：Monorepo 的缺点是什么？**

> 1）仓库体积随时间增大；2）CI 需要判断变更范围（我们目前全量 lint）；3）新人学习成本比单项目高；4）权限不好细分。但对我们这种同一团队维护 PC + Mobile 的场景，收益大于成本。

**Q：如果让你优化这个 Monorepo，你会做什么？**

> 1）引入 Turborepo 做构建缓存和任务编排；2）CI 按 `--filter` 只构建变更的包；3）packages 之间建立明确的依赖层级 lint（如 eslint-plugin-import 禁止反向依赖）；4）考虑 Changesets 管理版本和 changelog。

**Q：Monorepo 和微前端是什么关系？**

> 不同层面。Monorepo 是**代码组织方式**（一个仓库多个包）；微前端是**运行时架构**（多个独立应用组合成一个页面）。Monorepo 可以包含微前端的各个子应用，也可以像我们是多个独立部署的产品共享 packages。

---

## 十、诚实表述建议

项目初始搭建不是你做的，面试中可以这样分层：

### 你可以自信说的

- 日常在 apps/PC 或 apps/mobile 里开发，引用 `@valulu/api`、`@valulu/enums` 等 packages
- 知道 apps 和 packages 的分工，应用之间不互相引用
- 用 `pnpm dev:pc` / `pnpm dev:mobile-h5` 启动，改 packages 双端生效
- 理解 `workspace:*` 是本地链接，不需要发 npm

### 体现理解深度的

- pnpm workspace 的依赖提升策略（根 package.json 优先）
- `@valulu/api` 的 Provider 注入模式（共享 Method、隔离 Adapter）
- locale 的 build + watch 机制
- patchedDependencies 补丁管理
- 源码级共享 vs 构建产物共享的取舍

### 建议的面试表述模板

> 「我们项目是 pnpm workspace 的 Monorepo，分 apps 和 packages。我主要负责 PC 和 Mobile 的业务开发，公共的 API 定义、多语言、枚举、设计系统都在 packages 里，通过 workspace 协议本地引用。
>
> 比如 API 层，packages/api 定义请求 Method，PC 和 Mobile 各自注入不同的 Alova 实例和拦截器，但业务 import 路径是一样的。这种架构让我改一个 API 模块，双端可以同时用。
>
> 工程规范方面，ESLint 和 git hooks 在根目录统一管理，公共依赖提升到根 package.json 避免版本碎片化。整体是轻量 Monorepo，没有上 Turborepo，但 packages 划分和依赖治理是比较清晰的。」

---

## 十一、快速记忆卡片

```text
Monorepo 核心
──────────────────────────────────────────
单仓库 · 多包        apps（部署）+ packages（复用）
pnpm workspace       workspace:* 本地 symlink
apps ↛ apps          只引用 packages，禁止应用互引
根依赖提升            公共包装根 package.json
源码级共享            packages 直接 .ts，dev 热更新
Provider 注入         共享 API 定义，隔离环境差异
patchedDependencies  第三方库补丁，无需 fork
filter 精准操作       pnpm --filter pc dev
全仓库规范            根 ESLint + git hooks + Volta
```

```text
Valulu 数字
──────────────────────────────────────────
5 apps               PC / mobile / mail / 2 docs
14 packages          api / locale / enums / color ...
50+ API modules      @valulu/api subpath exports
4 语言               zh-CN / zh-TW / en-US / vi-VN
4 patches            tdesign / z-paging / color-string ...
```

---

## 十二、相关文档

- 本仓库：[UnoCSS与Alova面试指南.md](./UnoCSS与Alova面试指南.md) — 共享层中的两个核心库
- 本仓库：[resume-李明超.md](./resume-李明超.md) — 简历参考
- 本仓库：`.agents/rules/project-structure.mdc` — 项目结构规范原文
- pnpm workspace 官方文档：https://pnpm.io/workspaces
- Turborepo（扩展阅读）：https://turbo.build/

---

*文档基于 Valulu 项目代码分析整理，路径均相对于仓库根目录。建议对照 `pnpm-workspace.yaml`、根 `package.json`、`packages/api/provider.ts`、`.agents/rules/project-structure.mdc` 快速过一遍源码。*
