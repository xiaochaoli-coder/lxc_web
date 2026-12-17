---
name: valulu
description: Opinionated conventions for the Valulu monorepo (Vue, pnpm workspace, ESLint, readability-first). When generating pages or UI, read relevant UI skills and enforce the spacing/unit/typography/component/skeleton rules in this document. Use when coding in this repo, adding dependencies, writing Vue/TS, or extending project documentation and Cursor skills.
metadata:
  version: "2026.04.01"
---

## 编码实践

### 可读性与语义（优先）

- **优先可读性与语义化**：命名、文件职责、步骤说明应一目了然；与「过度技巧 / 过度压缩」冲突时，**优先易读与语义清晰**。
- 变量与标识符语义化（避免单字母、魔术数字）；与 `.cursor/rules/ecmascript-style.mdc` 一致。

### 代码组织

- **单职责**：单文件职责清晰；体积或职责膨胀时拆分。
- **类型分离**：复杂类型抽到 `types.ts` 或 `types/*.ts`；interface 不使用 `I` 前缀。
- **常量**：魔术数字与稳定常量集中命名（常量文件或文件顶部区块）。
- **应用边界**：应用之间不互相引用，只引用 `packages/*`。

### Vue（PC / mobile）

- `<script setup>` 内顺序：`defineProps` → `defineModel` → `defineEmits` → 其余逻辑 → `defineExpose`。
- DOM/组件句柄使用 `useTemplateRef`（Vue 3.5+）。
- 简单样式优先 UnoCSS 原子类；单条件单 class 用 `condition && 'class'`。
- 分页表格页另有 `vue-pagination-table` 规范，见 rules。

### TypeScript 约定

- 复杂类型外提，避免巨型行内类型；能 `const` 不用 `let`；单引号、无尾逗号等与仓库 ESLint 一致。

### 数字与金额（$b）

- 金额、价格、百分比、大数比较与展示统一用 **`$b`**（`@valulu/bignumber`），勿用原生 `Number` 硬算。
- PC/mobile 多为自动导入；否则从 `@/utils` 引入 `$b`。

### 注释

- 代码自解释为主；注释写 **「为什么」** 而非复述 **「做了什么」**。
- 与可读性冲突的「炫技写法」避免。

### 测试（Vitest）

- `foo.ts` 旁 `foo.test.ts`；优先 `describe` / `it`；复杂输出可用 snapshot。

---

## 页面生成与 UI 相关 skill

涉及**新页面、新界面、视觉与交互落地**时，在适用场景下**读取并遵循**同目录下的 UI 类 skill（按需选用，例如：`frontend-design`、`arrange`、`typeset`、`animate`、`adapt`、`colorize`、`distill`、`polish`、`normalize`、`clarify`、`onboard`、`harden`、`optimize`、`critique`、`unocss` 等）。**同时必须遵守下列项目级限制**（与上述 skill 冲突时以本节为准）。

### 1. 间距与尺寸：4 的倍数

- **宽度、高度、margin、padding、gap** 等布局相关数值须为 **4 的倍数**（如 4、8、12、16、20…），避免出现 `10px`、`14px`、`18px` 等非 4 倍数。
- **例外**：**线条粗细**（如 `border-width`、`outline-width`）可不按 4 倍数，可按设计使用 `1px` 等。

### 2. 单位：px（PC）与 rpx（mobile）

- **PC**：尺寸以 **`px`** 为主（含 UnoCSS 等原子类中的 `px`）。
- **mobile（UniApp）**：以 **`rpx`** 为移动端适配主单位，与项目现有写法一致。
- **非必要不使用 `rem`、`em`**（含响应式）；确有特殊需求时再例外，并在实现处简要说明原因。

### 3. 使用 typeset（或调整排版）时的字体约束

- **禁止**随意自定义整套排版：`font-family`、任意 `font-size` / `font-weight` / `line-height` 等「手写阶梯」。
- **必须**从样式包 mixin 中选取已有文字样式：
  - **PC / 共用 Less**：`packages/style/mixins.less`（如 `.text-body-3()`、`.text-headline-4()` 等）
  - **mobile**：`packages/style/mixins.uni.less` 中与项目约定对应的 mixin
- 在组件样式中通过项目既有的 Less 引入方式使用上述 mixin，不另起一套字号体系。

### 4. 组件库优先；extract 需先确认

- **PC（`@valulu/pc`）**：优先使用 **TDesign** 已有组件。
- **mobile（`@valulu/mobile`）**：优先使用 **Wot Design（wot-design）** 已有组件。
- 组件库**无合适**能力时：**先询问用户**是否接受自定义、封装或第三方方案；**不要**在未确认的情况下为「省事/好看」直接套用 **extract**（设计系统抽取）做大范围抽象。

### 5. 加载态：骨架屏优先

- 需要加载占位或加载过程展示时，**优先使用骨架屏**。
- 骨架相关实现位于：
  - `apps/PC/src/components/Skeleton/`
  - `apps/mobile/src/components/Skeleton/`
- 优先复用上述目录已有组件与导出，而非默认新增全屏转圈或其它重量级 loading 动画。

---

## 工具链

### pnpm 工作区

| 用法 | 说明 |
|------|------|
| `pnpm --filter @valulu/pc dev` | 启动 PC |
| `pnpm --filter @valulu/mobile dev:h5` | 启动 mobile H5 |
| `pnpm --filter @valulu/skill-docs build` | 构建 skillDocs |
| `pnpm run lint` / `pnpm run lint:fix` | 全仓库 ESLint |

子包脚本在各自 `package.json`；跨包命令用 `--filter <package name>`。

### 依赖（根 package.json 优先）

- **子包新增依赖前**必须先查**仓库根** `package.json` 的 `dependencies` / `devDependencies`。
- 根已存在 → **勿在子包重复声明**；用 `pnpm exec <bin>`（如根已有 `tsx`）或 workspace 提升。
- 仅单包使用且根无 → 再写入该子包；多包共用 → 优先加根。

### ESLint

- 配置：`eslint.config.ts`（根目录）。
- 提交前/改完代码：`pnpm run lint --fix` 与 antfu 流程一致。

### Git

- 根 `package.json`：`simple-git-hooks` + `lint-staged`（全量 `eslint --fix`）。

---

## 参考

| 主题 | 说明 | 链接 |
|------|------|------|
| Monorepo 布局与包职责 | apps/packages、目录约定、`$b`、多语言 | [.cursor/rules/project-structure.mdc](../../rules/project-structure.mdc) |
| Vue 书写顺序与 ref | script setup、useTemplateRef、UnoCSS | [.cursor/rules/vue-conventions.mdc](../../rules/vue-conventions.mdc) |
| ECMAScript 风格 | 命名、引号、复杂度、Error First 等 | [.cursor/rules/ecmascript-style.mdc](../../rules/ecmascript-style.mdc) |
| 通用 TS/Vue 模式 | 与 antfu 相邻补充 | [.cursor/skills/antfu/SKILL.md](../antfu/SKILL.md) |
| 现货与合约交易领域 | 下单面板、杠杆、TP/SL、可开可平 | [.cursor/skills/crypto-trading/SKILL.md](../crypto-trading/SKILL.md) |

