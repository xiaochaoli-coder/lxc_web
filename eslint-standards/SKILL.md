---
name: eslint-standards
description: >-
  为 JavaScript/TypeScript 项目接入统一代码规范：ESLint 9 扁平配置、@antfu/eslint-config、
  lint 与 lint:fix 脚本，以及 simple-git-hooks + lint-staged 的提交前自动修复。
  在用户要求配置 ESLint、代码规范、lint:fix、pre-commit、提交前检查，
  或要把这套规范接到其他项目时使用。
---

# ESLint 规范接入

把目标项目接到同一套管线：根目录一份 ESLint 扁平配置负责规范，`lint` 只检查，`lint:fix` 自动修复，`git commit` 前对暂存文件再强制跑一次修复。

在目标项目根目录执行。不要在本 skill 所在仓库里重装这套配置，除非用户明确要求修改当前仓库。

## 执行清单

复制并逐项打勾：

```
- [ ] 确认是 git 仓库根目录，且 Node 满足 ESLint 9（^18.18、^20.9 或 >=21.1）
- [ ] 识别包管理器、是否 monorepo、Vue / TypeScript / UnoCSS
- [ ] 安装依赖（只装当前项目需要的）
- [ ] 写入或合并根目录 ESLint 配置
- [ ] 写入 lint、lint:fix、postinstall、simple-git-hooks、lint-staged
- [ ] 安装 git hooks
- [ ] 跑 lint，确认配置能加载
- [ ] 向用户汇报改了哪些文件；未获要求时不要全库 lint:fix
```

## 依赖

版本跟目标项目已有锁文件走，不要照搬某一个仓库的精确版本。新装时使用各包当前兼容的主版本范围。

必装（devDependencies）：

| 包 | 范围 | 作用 |
|---|---|---|
| `eslint` | `^9` | 扁平配置。脚本里的 `eslint` / `eslint --fix` |
| `@antfu/eslint-config` | `^5` | 规范预设（JS、风格、import、unicorn、regexp；按开关启用 Vue / TS）。自带加载 `eslint.config.ts` 所需的 jiti |
| `eslint-plugin-format` | `^1` | `formatters` 用 Prettier 格式化 CSS / LESS / SCSS、HTML、Markdown。不要另装 Prettier，不要写 `.prettierrc` |
| `lint-staged` | `^16` | 提交前只把暂存文件交给 ESLint |
| `simple-git-hooks` | `^2` | 把 `pre-commit` 写进 `.git/hooks`，不引入 husky |

条件必装：

| 条件 | 包 | 范围 |
|---|---|---|
| 项目使用 UnoCSS，且要检查 class | `@unocss/eslint-plugin` | 与项目里的 `unocss` 主版本对齐；没有锁版本时用 `^66` |

不要单独安装的传递依赖：`@stylistic/eslint-plugin`、`typescript-eslint`、`eslint-plugin-vue`、`eslint-plugin-unicorn`、`eslint-plugin-regexp`。它们由 `@antfu/eslint-config` 带入。

React / Next / Svelte / Solid / Astro 不是这套规范的默认栈。目标项目确实用它们时，再按 `@antfu/eslint-config` 文档补对应插件，并保留下面的规则覆盖。

## 1. 探查

在目标项目根目录看这些文件：`package.json`、锁文件、`pnpm-workspace.yaml`、已有 `eslint.config.*`、`.eslintrc*`、`tsconfig.json`、`uno.config.*`。

包管理器：有 `pnpm-lock.yaml` 或 `packageManager` 以 `pnpm` 开头用 pnpm；`package-lock.json` 用 npm；`yarn.lock` 用 yarn；`bun.lock` 用 bun。都没有时沿用 `packageManager` 字段，再没有就用 npm。下文命令里的 `pnpm` 换成探测结果。

- monorepo：依赖、配置、脚本、hook 只放在仓库根的 `package.json`。不要在子包再写一份 ESLint 配置。
- `vue`：依赖或源码里有 `vue` / `*.vue` 则为 `true`，否则 `false`。
- `typescript`：有 `typescript` 依赖、`tsconfig.json` 或 `*.ts` / `*.vue` 则为 `true`，否则 `false`。
- `unocss`：有 `unocss` 依赖或 `uno.config.*` 才启用，并安装 `@unocss/eslint-plugin`。没有则不要写 `unocss`，也不要装该插件。
- Node 不在 `^18.18.0`、`^20.9.0`、`>=21.1.0` 时停下来说明 ESLint 9 的版本要求，不要继续装。已有更低版本时优先升到 Node 20。

已有工具时：

- 已是 `@antfu/eslint-config`：只补齐缺失的规则、脚本和 hook，不要整文件覆盖。
- 已有别的扁平配置，或已有 husky / 别的 pre-commit：停下来说明冲突，等用户决定。不要并行装两套 hook。
- 只有旧的 `.eslintrc*`：继续接入。新的 `lint` 能加载后，删掉旧配置，避免和扁平配置并存。

## 2. 安装

在仓库根目录执行。不要写死版本号。

```bash
pnpm add -D eslint @antfu/eslint-config eslint-plugin-format lint-staged simple-git-hooks
```

启用 UnoCSS 检查时追加：

```bash
pnpm add -D @unocss/eslint-plugin
```

npm 把 `pnpm add -D` 换成 `npm install -D`。yarn 用 `yarn add -D`。bun 用 `bun add -d`。

## 3. 写入配置

TypeScript 项目写根目录 `eslint.config.ts`。纯 JavaScript 项目写 `eslint.config.mjs`，去掉类型标注，改为：

```js
import antfu from '@antfu/eslint-config'

export default antfu(
```

`vue`、`typescript`、`unocss`、`ignores` 按第 1 步的探测结果填。下面是 TypeScript + Vue、未启用 UnoCSS 的模板。最后一项规则和数组最后一项不要加尾逗号（本规范 `style/comma-dangle` 为 `never`）。

```ts
import antfu from '@antfu/eslint-config'

export default antfu(
  {
    vue: true,
    typescript: true,
    ignores: [
      '**/node_modules/**',
      '**/dist/**',
      '**/dist-ssr/**',
      '**/coverage/**',
      '**/.output/**',
      '**/*.min.js'
    ],
    formatters: {
      css: true,
      html: true,
      markdown: 'prettier'
    }
  },
  {
    rules: {
      'vue/valid-v-slot': ['error', { allowModifiers: true }],
      'no-console': ['warn', { allow: ['warn', 'error'] }],
      'style/comma-dangle': ['error', 'never'],
      'style/brace-style': ['error', '1tbs', { allowSingleLine: true }],
      'style/arrow-parens': ['error', 'as-needed'],
      'array-callback-return': 'off',
      'style/no-trailing-spaces': ['error', { skipBlankLines: true, ignoreComments: true }],
      'antfu/if-newline': 'off',
      'regexp/strict': 'off',
      'node/prefer-global/process': 'warn',
      'jsdoc/require-returns-check': 'off',
      'unused-imports/no-unused-vars': 'off',
      'no-template-curly-in-string': 'off',
      'import/no-mutable-exports': 'off',
      'ts/prefer-literal-enum-member': 'off'
    }
  }
)
```

按探测结果删减，不要留无效规则：

- `vue: false` 时删掉 `vue/valid-v-slot`。
- `typescript: false` 时删掉 `ts/prefer-literal-enum-member`。
- 启用 UnoCSS 时在第一个参数对象加上 `unocss: true`。

`ignores` 在上面的基线之外，只追加目标项目自己的生成物、构建产物和第三方目录（例如 `unpackage`、`uni_modules`、静态资源、自动生成的 `*.d.ts`）。到 `.gitignore` 和构建脚本里找这些目录。

不要从别的仓库抄这些忽略，除非目标项目满足同样条件：

- `**/*.js`：只在「源码全是 TypeScript，且仓库里的 JS 都是生成物」时使用。
- `**/*.md`、`**/index.html`：会关掉 Markdown / HTML 格式化，默认不要加。
- `apps/PC/**`、`apps/mobile/**`、`HBuilder-Integrate-AS/**`、`.cursor/**`：那是单一仓库的目录，不要照搬。

预设仍负责未覆盖的风格：2 空格、单引号、无分号。不要改回尾逗号，不要另加 Prettier 配置。覆盖规则的含义要保持：

| 规则 | 保持为 |
|---|---|
| `style/comma-dangle` | `never`。不要改回 antfu 默认的尾逗号 |
| `style/brace-style` | `1tbs`，允许单行 |
| `style/arrow-parens` | `as-needed` |
| `style/no-trailing-spaces` | 空行和注释行可以留白 |
| `antfu/if-newline` | 关闭。`if` 可以写在一行 |
| `no-console` | `warn`，允许 `warn` 和 `error` |
| `unused-imports/no-unused-vars` | 关闭。不要自行改成 error |
| `vue/valid-v-slot` | 允许 slot 修饰符 |

`eslint.config.ts` 若因返回类型报错，改成 `const config: any = antfu(...)` 再 `export default config`。若 ESLint 无法加载 TypeScript 配置，把同一内容改存为 `eslint.config.mjs` 并删掉 `.ts` 那份。

## 4. 写入 package.json

脚本名保持这两个：

```json
{
  "scripts": {
    "lint": "eslint",
    "lint:fix": "eslint --fix",
    "postinstall": "npx simple-git-hooks"
  },
  "simple-git-hooks": {
    "pre-commit": "pnpm lint-staged"
  },
  "lint-staged": {
    "*": "eslint --fix"
  }
}
```

合并规则：

- 已有 `lint` / `lint:fix` 且已经是 `eslint` / `eslint --fix`：保持不动。
- 已有 `lint` 但在做别的事（例如 `tsc`）：不要覆盖。另加上述两个脚本前，先告诉用户现有 `lint` 的内容。
- `postinstall` 已存在：接成 `原命令 && npx simple-git-hooks`。已经包含 `simple-git-hooks` 就不要再接一次。
- `pre-commit` 的包管理器前缀与第 1 步一致：pnpm 用 `pnpm lint-staged`，npm 用 `npm exec lint-staged`，yarn 用 `yarn lint-staged`，bun 用 `bun run lint-staged`。
- bun 的 hook 安装命令用 `bunx simple-git-hooks`，替换上面的 `npx simple-git-hooks`。
- `lint-staged` 保持 `"*": "eslint --fix"`。某个暂存文件导致 hook 失败时，把该生成路径加进 `ignores`，不要改成只匹配部分后缀。

## 5. 安装 hook

依赖装完后执行一次，让当前克隆立刻有 pre-commit，不必等下次安装：

```bash
npx simple-git-hooks
```

不是 git 仓库时：package.json 仍按上一步写好，跳过本步，并告诉用户 `git init` 之后要再跑一次该命令。

## 6. 验证

```bash
pnpm run lint
```

把 `pnpm run` 换成 `npm run`、`yarn` 或 `bun run`。

- 命令能启动并按规则报告文件，即配置加载成功。存量代码有 error / warning 是预期结果，不要为了清零而全库 `lint:fix`，除非用户明确要求修复现有代码。
- 配置解析失败、插件找不到、规则名不存在：修正配置后重跑，直到 ESLint 能完成一次扫描。
- 用户要求修复时才跑 `pnpm run lint:fix`。

提交路径：暂存文件后 `git commit` 会执行 `pre-commit` → `lint-staged` → 对暂存文件 `eslint --fix`。修复产生的新改动需要再次暂存。不要跳过 hook。

## 汇报

完成后用简短列表说明：包管理器、打开了哪些开关（vue / typescript / unocss）、新增或合并的文件、`lint` 是「配置已加载」还是「扫描有存量问题」、有没有把全库 fix 留给用户决定。
