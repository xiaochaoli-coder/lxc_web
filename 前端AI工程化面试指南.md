# 前端 AI 工程化面试指南

> **定位**：面向「能用 AI 写代码」之上的一层——**把 AI 变成可治理、可复用、可协作的工程能力**。  
> **写法**：每个知识点按 **是什么 → 实际怎么用 → 为什么要用** 展开。  
> **实例说明**：文中以本仓库 **Valulu**（Vue monorepo + Rules/Skills/MCP 深度结合）作落地参照。它是「深度与 AI 协作」的样例，**不是行业唯一规范**——取其可迁移的分层思路，舍其过拟合业务、过重的部分。

---

## 0. 市场在考什么（先建立面试语境）

### 行业现状（2025–2026）

前端日常里 AI 已从「补全几行代码」变成「完成一整段任务」：

| 场景 | 典型做法 | 企业真正关心的 |
|------|----------|----------------|
| 新页面 / 组件落地 | Agent + 设计/组件库上下文 | 是否符合设计系统与仓库约定，而不是「能跑」 |
| 修 bug / 排查 | Agent 读栈、跑命令、查日志（常经 MCP） | 有无边界：不乱改无关文件、不泄露密钥 |
| 组件库 / API 升级 | MCP 拉 changelog + Agent 改调用点 | 准确度与回归范围是否可控 |
| Code Review / 自检 | Skill 固化检查清单 | 输出是否可复核、可落回 PR 规范 |
| 领域业务（交易、支付等） | 领域 Skill + 公式/校验规则 | 幻觉会不会直接进生产 |

工具形态已收敛为三层（Cursor / Claude Code / Copilot 等表述略有差异，概念通用）：

1. **Rules（静态约束）**：每次对话默认带着的「红线与约定」  
2. **Skills（动态 SOP）**：相关时才加载的「怎么做这件事」  
3. **MCP（外部工具/实时知识）**：让 Agent 能查文档、设计稿、Issue、监控，而不靠瞎猜

### 企业对前端「AI 能力」的常见考量

面试很少只问「你会不会用 Cursor」。更常见的考察点是：

1. **能否把团队规范写成 Agent 可执行约束**（而不是每次口头纠正）  
2. **能否拆任务、控上下文成本**（Rules 过长 = 浪费 token + 干扰决策）  
3. **能否区分「该写 Rule / Skill / 接 MCP」**  
4. **能否在 AI 产出上做质量门禁**（lint、测试、人工 Review、权限）  
5. **是否理解 AI 不能替代领域判断**（尤其是金融/交易/安全相关）

**一句话答法**：企业要的不是「提示词写得花」，而是 **Harness（缰绳）工程化**——上下文分层、工具边界、可复现流程、可审计结果。

---

## 1. Agent 知识库设计

### 1.1 什么是「Agent 知识库」（在前端工程里的含义）

这里说的不是单独再搭一套向量库产品，而是：**让编码 Agent 稳定拿到「做对本项目任务所需的知识」**。知识通常分三层：

| 层级 | 内容 | 加载方式 |
|------|------|----------|
| 常驻 | 技术栈、目录结构、禁止事项、公共命令 | Rules / `AGENTS.md` |
| 按需 | 某类任务的步骤、检查清单、领域公式 | Skills（`SKILL.md`） |
| 外联 | 组件文档、设计稿、Issue、日志、内部 wiki | MCP / CLI（如 `gh`） |

**Agent 本身**可以抽象成循环：

```text
观察（读文件/终端/工具结果）
  → 思考（选下一步、是否调用 Skill/MCP）
  → 行动（改代码、跑命令、调工具）
  → 再观察 …… 直到任务完成或触发人工介入
```

「搭建 Agent」在前端团队里，多数时候并不是从零写一个 LangGraph 服务，而是：

- 选好宿主（Cursor Agent / Claude Code 等）  
- 配好知识分层（Rules / Skills / MCP）  
- 约定人机协作边界（何时 Plan、何时直接改、何时必须人工确认）

> Valulu 侧写：仓库用 `.agents/rules` 描述 monorepo 地图与 Vue 约定，用 `.agents/skills` 承载 Vue/UnoCSS/交易等领域与 UI 工作流，再用组件库 MCP（如 TDesign）补「官方实时文档」。这是「知识库」的工程形态，不是再维护一份与代码脱节的 wiki。

### 1.2 Agent 如何拆任务、调工具（实际怎么用）

#### 拆任务（推荐对面试官讲清楚的套路）

把「做一个需求」拆成可验证步骤，而不是一句「帮我实现 XXX」：

1. **对齐目标与约束**：改哪些包、不动哪些目录、是否允许新依赖  
2. **收集上下文**：读相关文件 / 启用对应 Skill / 必要时 MCP 查 API  
3. **小步实现**：一次一个可验证增量（组件 → 接线 → 样式 → 边界情况）  
4. **验证**：lint / 单测 / 手工关键路径  
5. **收口**：说明改动面、风险、未做事项  

在 Cursor 等产品里，这常对应 **Ask / Plan / Agent** 模式切换：先问清与规划，再让 Agent 动手；复杂需求不要一上来全自动改遍仓库。

#### 调工具（前端常见工具面）

| 工具类型 | 例子 | Agent 典型用途 |
|----------|------|----------------|
| 本地读写 | Read / Grep / 编辑器 | 定位实现、改代码 |
| Shell | `pnpm lint`、`pnpm --filter`、`gh` | 验证、CI、PR |
| Skill | `vue`、`frontend-design`、`crypto-trading` | 按场景注入 SOP |
| MCP | TDesign / Figma / Sentry / 内部文档 | 拿权威、实时信息 |

**面试加分答法**：说明你会给工具写清 **name + description + 输入约束**，避免「工具很多但选错」；对写操作（删文件、推远程、改生产配置）保留人工确认。

#### Prompt 如何驱动工作流

Prompt 在工程化里有三层，别混为一谈：

| 层 | 谁写 | 作用 |
|----|------|------|
| 系统/项目 Rules | 团队 | 默认行为与红线 |
| Skill 正文 | 团队/生态 | 某类任务的标准流程 |
| 用户当次 Prompt | 个人 | 本次目标、验收标准、范围 |

**好用的当次 Prompt 结构**（可直接背）：

```text
目标：……
范围：只动 apps/PC 的某某模块；不要改 packages/api
约束：遵循项目 Rules；金额用 $b；优先 TDesign 已有组件
验收：……；跑 pnpm lint
不确定时：先问再改
```

**驱动工作流的关键**不是把所有话塞进一条超级 Prompt，而是：

- 稳定的放 Rules  
- 可复用流程放 Skill（可用 `/skill-name` 显式触发）  
- 实时权威知识走 MCP  
- 当次 Prompt 只补「这次特有」的信息  

### 1.3 为什么要这样设计

- **降低幻觉**：目录地图 + 官方 MCP 比模型「凭记忆猜组件 API」可靠得多  
- **降低重复纠正成本**：同样的 Vue 约定不用每个同事、每次对话再讲一遍  
- **控制上下文**：全量塞风格指南会挤掉真正相关的代码；分层后按需加载  
- **可协作、可评审**：Rules/Skills 进 Git，和代码一样走 PR，而不是存在某个人的聊天记录里  

**面试 tip**：强调「知识库 = 可版本化的工程资产」，比强调「我装了很多插件」更打动面试官。

---

## 2. Rules / Skills 分层治理

### 2.1 是什么：Rules vs Skills（先分清再谈设计）

业界已基本共识（Cursor 官方表述与社区实践一致）：

| 维度 | Rules | Skills |
|------|-------|--------|
| 本质 | 持久约束：什么能写、什么不能写 | 流程/领域：怎么做一件事 |
| 加载 | 常驻或按 glob 自动附带 | 先看到 name/description，相关才读全文 |
| 篇幅 | 宜短、硬、可检查 | 可较长，可含步骤、清单、脚本、参考文档 |
| 类比 | 员工手册里的红线 | 新人培训里的 SOP |
| 典型路径 | `.cursor/rules/*.mdc` 或 `.agents/rules/*.mdc` | `.agents/skills/<name>/SKILL.md` |

**放哪边（决策表）**：

| 场景 | Rules | Skills |
|------|:-----:|:------:|
| 禁止提交密钥、禁止 `any` 滥用 | ✅ | |
| `script setup` 代码顺序、目录命名 | ✅ | |
| 「接需求：Ask → Plan → 实现 → 自检」整条流程 | | ✅ |
| 按语雀/OpenAPI 生成 API 类型的步骤 | | ✅ |
| 「MCP 不要一次拉整份 Figma」的硬约束 | ✅（短） | ✅（细步骤可放 Skill） |

> Valulu 侧写：  
> - Rules：`project-structure`（always）、`vue-conventions`（按 `.vue` glob）、`ecmascript-style`、场景向 `vue-pagination-table`  
> - Skills：生态侧 `vue` / `vite` / `unocss` / `impeccable` UI 套件；业务侧 `valulu`、`crypto-trading`；组件库侧 `wot-ui*`  
> **可取之处**：分层清晰、业务领域单独成 Skill。  
> **需警惕之处**：Skill 数量膨胀后 description 重叠、误触发变多——治理比「装得全」更重要。  
> **面试举例（文件级）**：见 **§4.1 Rules / §4.2 Skills**，可直接对着 `.agents/` 口述。

### 2.2 项目 Rules 该如何设计

#### 设计原则（面试高分表述）

1. **短**：每条规则解决「Agent 反复犯的错」，不是百科全书  
2. **可执行**：写「做什么 / 不做什么」，少写空泛「请写出优雅代码」  
3. **可定位**：多用「参见 `path/to/example`」，少粘贴大段示例代码（省 token）  
4. **分层触发**：  
   - `alwaysApply`：极少，仅目录地图、安全红线、跨栈共识  
   - `globs`：按文件类型附带（如只对 `*.vue`）  
   - Agent Requested / Manual：可选规范  
5. **与工具链分工**：能靠 ESLint/CI 拦住的，不要只靠自然语言 Rule（Rule 是补充，不是替代）

#### 推荐目录形态（概念模板）

```text
.agents/rules/   # 或 .cursor/rules/
  00-baseline.mdc      # 语言、安全、Git 红线（精简）
  project-structure.mdc
  vue-conventions.mdc  # globs: **/*.vue
  api-conventions.mdc
```

#### 实际怎么用

- 新同事 / 新 Agent：**Clone 仓库即继承约定**，无需再贴「我们项目规范如下……」  
- 发现 Agent 连续踩同一坑：用 PR **追加一条短 Rule**，而不是在个人 User Rules 里偷偷修  
- 团队约定：**User Rules 只管个人偏好**（回复语言、解释粒度）；**项目 Rules 管栈与协作红线**，避免两套冲突

> Valulu 例子：`project-structure.mdc` 用表格写清 `apps/PC`（TDesign）与 `apps/mobile`（Wot）职责，并强调「子包加依赖先查根 `package.json`」。这直接减少 Agent 乱引依赖、改错应用的概率。

#### 为什么要用 Rules

- 把「团队隐性知识」变成 **默认上下文**  
- 降低 Code Review 里对风格/结构的重复争论  
- 为后续 Skills/MCP 提供稳定底座（没有底座，Skill 再花也会写出「外地口音」代码）

### 2.3 如何添加 Skills（依赖式安装）

大纲里提到的「类似按依赖给项目加 skills」的工具，即开放生态里的 **Agent Skills CLI**（社区常用 `npx skills`；Anthony Fu 等也在 skills 生态中发布/维护一批前端向 skill，如 `antfu/skills`）。

#### 是什么

- **Skill**：含 `SKILL.md`（YAML frontmatter：`name` + `description` + 正文）的目录，可选 `scripts/`、`reference/`  
- **CLI**：从 GitHub 等源拉取 skill，安装到 Cursor / Claude Code 等 Agent 目录，并用 lock 文件跟踪版本  

类比：

| npm | skills |
|-----|--------|
| `package.json` 依赖声明 | 项目已安装的 skill 集合 |
| `package-lock.json` | `skills-lock.json` |
| `npm install pkg` | `npx skills add owner/repo` |

#### 实际怎么用

```bash
# 浏览 / 安装（示例）
npx skills add antfu/skills
npx skills add pbakaus/impeccable
npx skills add wot-ui/open-wot --skill wot-ui-v2

# 维护
npx skills list
npx skills check
npx skills update
npx skills init my-skill   # 脚手架自建
```

> Valulu 侧写：根目录 `skills-lock.json` 锁定了 `antfu/skills`、`pbakaus/impeccable`、`wot-ui/*` 等来源与 hash，技能装在 `.agents/skills/`。这让「AI 能力依赖」可复现、可升级——和锁前端依赖是同一类工程思维。

**自建 Skill 最小要求**：

```markdown
---
name: my-review
description: 在提交 PR 前审查 Vue/TS 改动；用户说审查、review、自检时使用。
---

# 步骤
1. 收集 diff
2. 按清单检查 ……
3. 按 Critical / Major / Minor 输出
```

`description` 决定 Agent **会不会主动启用**——写清触发场景，比写很长正文更重要。

#### 为什么要用 CLI + lock

- 避免每人手工拷贝 `SKILL.md` 导致漂移  
- 升级可追溯（hash / 来源仓库）  
- 跨 Agent 宿主复用同一套 skill 资产  

### 2.4 前端常用 Skills、如何设计、工作流如何形成

#### 前端常见 Skills 地图（市场 + Valulu 对照）

| 类别 | 代表 | 解决什么 |
|------|------|----------|
| 框架与工程 | `vue`、`vite`、`vitest`、`pnpm`、`pinia` | API 细节、最佳实践、测试习惯 |
| UI / 设计落地 | `frontend-design`、`arrange`、`typeset`、`polish`、`adapt`… | 减少「AI 味」页面、统一节奏与排版 |
| 组件库 | `wot-ui`、`wot-ui-v2`、迁移类 skill | 正确选型与 API，少读错版本文档 |
| 项目约定 | `valulu` | 间距 4 倍数、px/rpx、骨架屏优先、组件库优先等 |
| 领域 | `crypto-trading` | 交易术语、校验、公式——防业务幻觉 |

#### Skills 怎么设计（可迁移的方法）

1. **一个 Skill 一件事**（或一条清晰工作流），避免「万能前端 skill」  
2. **description 写触发条件**：「何时必须读」比「功能很强大」有用  
3. **正文写步骤与验收**，细节外置到 `reference/`，控制主文件体积  
4. **与项目 Rule 冲突时写明优先级**（Valulu 的 `valulu` skill 即要求：UI skill 与项目限制冲突时以项目为准）  
5. **能脚本化的校验交给 scripts/CI**，Skill 负责「判断与流程」

#### 工作流如何形成（从个人习惯到团队 SOP）

推荐演进路径：

```text
反复出现的对话纠正
  → 沉淀为 Rule（若是硬约束）或 Skill 草稿（若是流程）
  → 小范围试用 / 显式 /skill 调用
  → 进 Git + PR Review
  → skills-lock 锁定；定期 update 与淘汰失效 skill
```

一条完整的前端交付闭环示例（面试可画）：

```text
需求描述
  →（可选）Plan：对齐方案
  → 启用项目 skill（如 valulu）+ 栈 skill（vue/unocss）
  → 需要组件细节时调 MCP（TDesign / 其它）
  → Agent 实现
  → lint / 测试 /（可选）review skill
  → 人工 PR 终审
```

#### 为什么要 Skills（而不全塞 Rules）

- **省上下文**：无关任务不加载交易公式或设计长文  
- **可组合**：同一套 UI skill 可被多个仓库安装；项目 skill 只写差异  
- **可演进**：流程变了改一个 Skill，不必掀翻全局 Rules  

**糟粕提醒**：Skill 不是越多越好。description 撞车、内容过期、与 ESLint 重复，都会让 Agent「更忙但更笨」。定期做减法。

---

## 3. MCP 服务

### 3.1 MCP 是什么、能提供什么

**MCP（Model Context Protocol）**：让 Agent 以标准协议连接外部系统，暴露 **Tools / Resources /（可选）交互 UI**。  
配置后，Agent 在相关任务中可自动选工具调用，而不依赖训练数据里过时的文档记忆。

前端团队常见 MCP 能力：

| 类型 | 例子 | 提供什么 |
|------|------|----------|
| 组件库官方 | **TDesign MCP**（`tdesign-mcp-server`） | 组件列表、文档、DOM 结构、changelog、图标搜索等 |
| 设计 | Figma MCP | 节点、token、标注（注意拉取范围） |
| 协作 | GitHub / Linear / Jira | Issue、PR、项目状态 |
| 可观测 | Sentry / Datadog | 报错、日志、线索 |
| 内部 | 公司文档 / 配置中心 MCP | 受权限控制的内部知识 |

> TDesign 官方长期维护 MCP，文档见 [TDesign MCP](https://tdesign.tencent.com/vue-next/mcp)。典型 tools：`get-component-docs`、`get-component-list`、`get-component-changelog`、`get-component-dom`（及图标搜索等，以当前版本为准）。

#### 实际怎么接（概念）

在 Cursor 等客户端的 MCP 配置中增加（项目级或用户级）：

```json
{
  "mcpServers": {
    "tdesign-mcp-server": {
      "command": "npx",
      "args": ["-y", "tdesign-mcp-server@latest"]
    }
  }
}
```

然后在对话里描述问题即可；也可以点名工具。Agent 会把 MCP 返回的文档/DOM/changelog 当作**当前权威上下文**再给方案。

#### 为什么要用 MCP

- **准确性**：组件 API、DOM 结构以官方工具为准，减少「幻觉 props」  
- **时效性**：升级时拉 changelog，比翻博客靠谱  
- **效率**：少在浏览器与 IDE 之间来回复制文档  
- **可扩展**：同一套 MCP 可在多 IDE / Agent 间复用  

**安全注意（面试加分）**：MCP 等于给了 Agent 新权限面——最小权限、可信来源、密钥不进仓库、写操作要审批。

### 3.2 MCP 如何辅助 AI 解决问题（结合实例）

#### 模式：「描述现状 → MCP 查原理/API → 最小改动落地」

这比「让模型直接猜该改哪个源码」更稳，也比「人工通读组件库源码」更快。

#### 实例：TDesign Dialog 过渡起点（大纲原案例整理）

**业务诉求**：产品希望弹窗统一从**页面中心**弹出；而组件默认过渡往往从**点击触发点**开始动画到最终位置。官方又未提供「强制从中心发起过渡」的现成参数。

**协作方式**：

1. 向 AI 描述现象与目标（统一从中心弹出），说明技术栈为 TDesign Vue Next。  
2. AI 通过 **TDesign MCP**（文档 / DOM / 实现相关说明）快速对齐 Dialog 打开链路，而不是让你先把源码读一遍。  
3. 结论层面（原理）：打开时会记录点击触发位置，并将其作为过渡的起始参考，再动画到弹窗最终展示位置。  
4. 落地层面：在无法改官方参数时，用样式覆盖 **`transform-origin` 为页面中心**，从而改写过渡的视觉起点，满足产品统一动效。  

**为什么这个例子有说服力**：

- 需求「刁钻」但真实——业务不按组件作者的 API 边界出牌  
- 展示了 MCP 的价值：**缩短「读源码理解默认行为」的路径**，把时间留给「用最小成本满足用户」  
- 也展示了工程师不可缺的一环：**判断改配置 / 改样式 / fork 组件哪条路更合适**，MCP 不能替你做产品与维护成本决策  

> Valulu 侧写：PC 端优先 TDesign，正是「组件库 MCP + 项目 Rules（组件库优先）+ Agent」组合的典型受益场景；mobile 侧则更多依赖 `wot-ui` 类 Skill/文档。同一仓库多端时，要说清 **哪一端用哪套外部知识源**，避免 Agent 串台。

#### 其它可迁移的前端 MCP 场景（面试可举一反三）

| 场景 | MCP 用法 | 人的职责 |
|------|----------|----------|
| 升级组件库大版本 | `get-component-changelog` + 批量改调用 | 定回归范围、发版策略 |
| 自定义样式盖不住 | `get-component-dom` 看真实 DOM/类名 | 避免深挖错误选择器 |
| 设计稿还原 | Figma MCP 拉 token/标注 | 控制拉取粒度，防上下文爆炸 |
| 线上报错定位 | Sentry MCP 取事件 | 脱敏与权限 |

### 3.3 MCP 与 Rules / Skills 如何配合（答「体系题」用）

一句话分层：

- **Rules**：允许用哪些 MCP、禁止拉取过大资源、密钥与生产操作红线  
- **Skills**：某类任务「先调哪个 tool、再改哪里、最后如何验证」的 SOP  
- **MCP**：提供实时、权威的外部能力与数据  

没有 Rules 的 MCP = 能力裸奔；没有 MCP 的 Skill = 流程很美但知识过期；没有 Skill 的二者 = 每次从零口头指挥。

---

## 4. 用 Valulu 讲「项目级 AI 工程化」（面试叙事模板）

可用如下结构 2–3 分钟讲清，并主动声明「这是我们实践，不是标准答案」：

1. **问题**：多包 Vue 仓库 + 交易领域 + 双端组件库，纯靠聊天补全容易风格分裂、业务算错。  
2. **做法**：  
   - Rules 固化目录与编码红线  
   - Skills 分层：栈（antfu）、UI（impeccable）、业务（crypto-trading）、项目（valulu）  
   - `skills-lock.json` 像依赖一样锁版本  
   - 组件问题优先官方 MCP / 组件 Skill，而不是让模型背文档  
3. **收益**：上手成本下降、重复纠正减少、复杂需求（如动效起点）可「查原理再改」  
4. **反思（取其精华去其糟粕）**：  
   - 精：分层、锁文件、领域 Skill、项目覆盖生态 Skill  
   - 慎：Skill 过多、Rule 过长、把本该 ESLint 的事全写成自然语言、缺少定期淘汰  

### 4.1 仓库里实际写了哪些 Rules（红线举例）

路径：`.agents/rules/*.mdc`（当前 4 条，刻意控制数量）。面试官问「你写过 Rule 吗」时，按「触发方式 → 管什么红线 → 为什么不塞进 Skill」讲即可。

| 文件 | 触发 | 红线在管什么 | 面试可讲的一句「为什么」 |
|------|------|--------------|--------------------------|
| `project-structure.mdc` | `alwaysApply: true` | monorepo 地图：`apps/PC`（TDesign）vs `apps/mobile`（Wot）；**子包加依赖必须先查根 `package.json`**；应用间不互引，只走 `packages/*` | 不常驻就会改错端、重复装依赖——这是每次任务都可能踩的坑 |
| `vue-conventions.mdc` | `alwaysApply` + globs `*.vue/*.tsx` | `<script setup>` 固定顺序（props → model → emit → 逻辑 → expose）；模板句柄用 `useTemplateRef`；UnoCSS class 绑定约定 | 风格类约束短而硬，适合挂在改 Vue 文件时自动带上 |
| `ecmascript-style.mdc` | `alwaysApply` + globs `*.js/*.ts/*.vue` | 语义化命名、大小写、Error First、与根 `eslint.config.ts` 对齐的可读性约定 | Rule 补充「ESLint 拦不住的语义」，不是替代 lint |
| `vue-pagination-table.mdc` | globs `*.vue`，**非 always** | 分页表页专用顺序：筛查参数 → sorter → `usePagination` → watch reload → columns → 业务 | 只在表格页相关时需要，所以不 always，避免无关任务吃上下文 |

**`project-structure` 里可直接口述的硬约束摘录：**

- 包管理是 pnpm workspace；应用/包统一 `@valulu/xxx`
- PC / mobile / mail / skillDocs 各干什么，改代码先确认所在包
- **根 `package.json` 已有依赖 → 子包勿重复声明**
- 金额相关走 `$b`（`@valulu/bignumber`），多语言走约定语种列表

**`vue-conventions` 里可直接口述的硬约束摘录：**

```text
script setup 顺序：defineProps → defineModel → defineEmits → 其余 → defineExpose
拿 DOM/组件句柄：useTemplateRef('name')，禁止 ref(null) + 变量名碰运气对齐
```

**设计取舍（面试加分）：**

- always 只有「目录地图 + 全栈都会碰到的书写红线」，分页表这种**场景规范**单独一条且不 always  
- Rule 正文指向示例路径 / 姊妹 Rule，而不是把整份设计文档贴进 always  
- 能 ESLint 固定的（引号、尾逗号）仍以工具链为准，Rule 写「命名语义、顺序、选错 API」这类模型爱犯的错

### 4.2 仓库里实际写了 / 装了哪些 Skills（流程举例）

路径：`.agents/skills/<name>/SKILL.md`，并用根目录 `skills-lock.json` 锁定来源与 hash。分层如下（面试按层举例，不必背全量目录）：

| 层 | 代表 Skill | 从哪来 | SOP 在管什么 |
|----|------------|--------|--------------|
| 项目约定 | **`valulu`**（自建） | 本仓库维护 | 本 monorepo 怎么写页面：间距 4 倍数、PC `px` / mobile `rpx`、字体走 `mixins.less`、组件库优先、骨架屏优先、与 UI skill 冲突时**以本 Skill 为准** |
| 领域业务 | **`crypto-trading`**（自建） | 本仓库维护 | 现货/合约术语、可开可平、TP/SL、下单面板校验；细节在 `reference/`，主文件只留触发条件与易错速记 |
| 组件库流程 | **`wot-ui-v2`**、`wot-ui`、`migrate-v1-to-v2`… | CLI 安装（`wot-ui/*`） | 先查组件再写代码：`wot list` → `wot info` → 复用 `wd-*`，避免瞎编 API |
| 栈 / 工程 | `vue`、`vite`、`vitest`、`pnpm`、`pinia`、`antfu`… | CLI（如 `antfu/skills`） | 框架与工具链最佳实践，按任务动态加载 |
| UI 落地 | `frontend-design`、`arrange`、`typeset`、`polish`、`adapt`… | CLI（如 impeccable 套件） | 「怎么把界面做像样」的步骤与检查清单，而不是一条 always 审美 Rule |

#### 实例 A：自建项目 Skill `valulu`（最常被问）

**触发（description 里写清）：** 在本仓库写代码、加依赖、写 Vue/TS、扩文档或 skill 时使用；生成页面时还要读相关 UI skill，并强制执行本文的间距/单位/字体/组件/骨架约束。

**SOP 要点（可对着目录讲）：**

1. 可读性优先、应用边界（apps 互不引用）  
2. 金额统一 `$b`  
3. 新 UI：**先读** `frontend-design` / `arrange` 等 → **再套**本文件的项目限制（4 的倍数、px/rpx、禁止手写一套字号、TDesign/Wot 优先、骨架屏优先）  
4. 工具链：`pnpm --filter @valulu/pc|mobile …`、改完 `pnpm run lint`

**为什么是 Skill 不是 Rule：** 内容含「生成页面时的组合步骤 + 与多套 UI skill 的优先级」，篇幅和场景都偏流程；若全部 alwaysApply，普通修 bug 也会灌入一整套视觉 SOP，浪费上下文。

#### 实例 B：自建领域 Skill `crypto-trading`（体现「防幻觉」）

**触发：** 改 `TradeDialog` / `tradeApi`、合约现货下单、数量比例、可开可平、TP/SL，或用户提到杠杆/强平等关键词时**必读**。

**SOP 形态：**

```text
SKILL.md（何时用 + 易错速记表）
  └── reference/
        spot.md / futures-*.md / formulas.md / order-panel.md / pitfalls.md …
```

主文件短、权威细节外置：Agent 先判断相关，再按需读 `reference/`，而不是把交易百科塞进 Rules。

**面试金句：** 交易公式写进 Skill，是因为「错一次就是资损风险」；用动态 SOP 保证做交易功能时加载，做活动页时不加载。

#### 实例 C：安装型 Skill `wot-ui-v2`（体现「流程可依赖化」）

**触发：** wot-ui、`wd-*`、uni-app、主题、Toast/Dialog/Form 等关键词。

**SOP（推荐流程写在 Skill 正文）：**

1. 先用 CLI/知识源查组件（`wot list` → `wot info`）  
2. 按项目实际安装方式决定导入  
3. 优先复用现成组件与 hooks，不退化成原生堆砌  
4. 主题单文件场景再切换到 `create-wot-ui-theme`

说明：组件**实时文档**也可走 MCP；Skill 管的是「查之前先想清楚步骤与约束」。两者分工面试时一句话带过即可（MCP 细节可按你自己的准备展开）。

### 4.3 一条真实任务如何串起来（口述闭环）

以「mobile 下单面板加一个校验」为例：

```text
1. Rules 已在场：project-structure → 确认改 apps/mobile，别去 PC 乱引
                vue-conventions → script setup 顺序 / useTemplateRef
2. 动态加载 Skill：crypto-trading → 读 order-panel / formulas，对齐可开可平与 TP/SL
                  valulu        → 金额用 $b；UI 若改动则遵守 rpx / 组件库优先
                  （若动 Wot 组件）wot-ui-v2 → 先查 API 再改
3. 实现 → pnpm lint / 相关自测 → PR
```

对照记忆：

| 分层 | Valulu 实例 | 一句话 |
|------|-------------|--------|
| Rules 管红线 | `project-structure`、`vue-conventions`、`ecmascript-style`、`vue-pagination-table` | 默认别踩的坑 |
| Skills 管流程 | `valulu`、`crypto-trading`、`wot-ui-v2` + 栈/UI 套件 | 相关才加载的 SOP |
| Lock | `skills-lock.json` | AI 能力依赖也可复现 |

---

## 5. 高频面试问答（速记）

**Q：Rules 和 Skills 本质区别？**  
A：Rules 是常驻/按文件绑定的约束；Skills 是按任务动态加载的 SOP。约束短而硬，流程长而可组合。

**Q：你实际写过哪些 Rules / Skills？**（务必准备）  
A：Rules 举例：`project-structure`（monorepo 地图 + 根依赖优先）、`vue-conventions`（script setup 顺序 + `useTemplateRef`）、`ecmascript-style`、场景向的 `vue-pagination-table`。Skills 举例：自建 `valulu`（项目 UI/依赖/金额约定）、自建 `crypto-trading`（交易领域 + `reference/`）、以及用 CLI 安装并用 `skills-lock.json` 锁定的 `wot-ui-v2` / `vue` / UI 套件等。详见表述模板 §4.1–4.3。

**Q：什么该写 Rule，什么不该？**  
A：Agent 反复违反、且可用一句话执行的 → Rule。偶尔才做的多步骤流程 → Skill。能 lint 的 → 工具链。

**Q：如何证明你不是「会聊天」而是「会工程化」？**  
A：拿出进 Git 的 `.agents/rules`、`.agents/skills`、`skills-lock.json`，再讲一次真实闭环（如 §4.3：Rules 定界 → 领域 Skill → lint → PR）。

**Q：AI 写错业务逻辑怎么办？**  
A：领域 Skill + 测试/校验 + 人工 Review；关键路径禁止「无验证直接合入」。金融/交易尤甚（我们用 `crypto-trading` 把公式与下单校验外置到 `reference/`）。

**Q：上下文不够或 Agent 越改越乱？**  
A：缩小范围、先 Plan、砍 always 规则、把大段知识挪到 Skill/MCP、单次只做一个可验证目标。

---

## 6. 大纲原文要点对照（整理）

| 原大纲点 | 本文落点 |
|----------|----------|
| 如何搭建 Agent、拆任务、调工具 | §1.1–1.2 |
| Prompt 如何驱动工作流 | §1.2「Prompt 如何驱动工作流」 |
| 项目 Rules 如何设计 | §2.2；**Valulu 实装举例 §4.1** |
| 如何添加 skills（依赖式工具） | §2.3（`npx skills` + lock；含 antfu 生态 skill 源） |
| 前端常用 skills、设计与工作流 | §2.4；**Valulu 实装举例 §4.2–4.3** |
| MCP 能提供什么、如何辅助解题 | §3；含 TDesign Dialog `transform-origin` 案例 |

---

## 参考（延伸阅读）

- Cursor：Rules / Skills / MCP 定制说明（官方 Learn：Customizing Agents）  
- [TDesign MCP](https://tdesign.tencent.com/vue-next/mcp)  
- Agent Skills 生态与 CLI：`npx skills`（vercel-labs/skills 等）、`skills-lock.json` 实践  
- 社区分层实践：Rules = 红线，Skills = SOP，MCP = 外联工具  


- 写过，一类是专用子 Agent，一类是用 Rules / Skills / MCP 把主 Agent 管起来；
专用 Agent 我写过 i18n-translator，用来把简中同步到英、繁、越。它只干翻译，主会话负责拆任务和汇总。写这类 Agent 我们有固定规范：一件事一个 Agent，不做成万能助手，靠 name 和 description 写清何时启用，先识别上下文再走工作流；并写死边界：什么能改、什么先问、什么绝对不动；最后进 Git，和项目一起迭代，反复踩坑就迭代这份规范。
日常写代码则靠分层治理：Rules 管红线，定义规范和原则；Skills 管流程，同样靠name和description定义工具能力，开发中动态启用；MCP管理外部工具类API获取实时官方知识，不靠模型背文档。这些都进 Git，安装型 Skill 用 lock 文件锁版本，和项目依赖管理是同一类思路。
迭代也很简单：Agent 反复踩同一坑，就沉淀成 Rule 或 Skill 或独立 Agent，与项目走版本迭代；能 lint 拦住的不写成自然语言；Skill 多了会做减法，避免误触发。我在实际企业项目里完整实践过这套，不是只停留在用聊天写代码
---

*文档用途：面试准备与团队共识草稿。落地时请按团队工具链（Cursor / Claude Code / Copilot）微调路径名，抓住「分层治理」即可。*
