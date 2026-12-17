# UnoCSS 原子化配置方案

页面上的布局、间距、字号和颜色尽量写成 class，而不是在每个组件里重写一份 CSS。字号阶梯和语义色只在共享层定义一次：字号在 UnoCSS 预设里，颜色在颜色包里，再通过 `theme.colors` 变成 `color-*`、`bg-*`、`border-*`。

Agent 在其他项目中配置时执行第 6 节。颜色 token 的分层、中性色和 `v-theme` 以《主题颜色与原子化规范》为准。本文不重复色板，只规定 UnoCSS 如何消费它。

## 1. 配置分成四块

```text
颜色包 theme.dark 的键
  → 共享预设导出 themeColors（每个键的值都是 var(--v-键)）
    → 应用 uno.config.ts 写入 theme.colors

设计字号阶梯
  → 共享预设 rules.ts（PC 为 px）
    → presetPC 原样使用
    → presetUni 把其中的 px 数值乘 2 并改成 rpx

基础能力（flex、grid、间距、边框、定位）
  → Web 用 presetMini
  → uni-app 用 @uni-helper/unocss-preset-uni

应用
  → vite 插件 UnoCSS()
  → 启动入口引入一次 virtual:uno.css
```

| 块 | 放在哪 | 里面有什么 |
|---|---|---|
| 语义色 | 颜色包 | `--v-text-*`、`--v-bg-*` 等，随 `v-theme` 变化 |
| `themeColors` | 共享预设 | 语义键到 `var(--v-*)` 的映射，不含十六进制 |
| 字号规则 | 共享预设 `rules.ts` | `text-body-3` 这类静态规则 |
| 基础预设 | 每个应用的 `uno.config.ts` | Web 与 uni-app 各选一个 |
| 构建 | 每个应用的 Vite 配置 | `UnoCSS()` 与 `virtual:uno.css` |

仓库里有多个端时，每个端一份 `uno.config.ts`。PC 和 uni-app 的单位、基础预设不同，不要在仓库根放一份配置同时服务两端。共享的只有预设包。

## 2. 颜色类从哪来

共享预设读取颜色包的 `theme.dark`，只为收集键名。亮色和暗色的键相同，所以用哪一份主题对象都可以。每个键写成 CSS 变量，不写色值：

```text
text.950            →  theme.colors['text-950']      = var(--v-text-950)
bg.000              →  theme.colors['bg-000']        = var(--v-bg-000)
state.success.500   →  theme.colors['state-success-500'] = var(--v-state-success-500)
```

`presetMini` 见过 `theme.colors` 之后，会生成这些类：

| class | 作用 |
|---|---|
| `color-text-950` | 文字颜色 |
| `bg-bg-000` | 背景 |
| `border-border-200` | 边框颜色 |
| `bg-state-success-500` | 状态背景 |
| `bg-bg-brand-1-light` | 品牌浅底 |

文字颜色写 `color-text-*`。`text-*` 留给字号阶梯，例如 `text-body-3`。颜色变量的值在运行时由 `v-theme` 决定，切换主题不用改 class，也不用写 `dark:` 变体。

新增一个语义色时，只改颜色包。`themeColors` 会扫到新键，`uno.config.ts` 不用改。

## 3. 字号类从哪来

字号、字重、行高不随主题变化，写成静态规则，不放进 `theme.colors`。一份 `rules.ts` 用 PC 的 `px` 描述全部阶梯。`presetPC` 直接使用这份规则。`presetUni` 只转换以 `px` 结尾的值：数值乘 2，单位改成 `rpx`。`letter-spacing: 0` 和 `-0.01em` 保持原样。

| 类名 | 字号 | 字重 | 行高 | 字距 |
|---|---|---|---|---|
| `text-hero` | 96px | 600 | 122px | 0 |
| `text-headline-1` | 64px | 600 | 82px | 0 |
| `text-headline-2` | 48px | 600 | 60px | -0.01em |
| `text-headline-3` | 40px | 600 | 50px | -0.01em |
| `text-headline-4` | 32px | 600 | 40px | -0.01em |
| `text-body-1` / `text-body-1b` | 24px | 400 / 600 | 32px | 0 |
| `text-body-2` / `text-body-2b` | 20px | 400 / 600 | 28px | 0 |
| `text-body-3` / `text-body-3b` | 16px | 400 / 600 | 24px | 0 |
| `text-body-4` / `text-body-4b` | 18px | 400 / 600 | 26px | 0 |
| `text-caption-1` / `text-caption-1b` | 14px | 400 / 600 | 20px | 0 |
| `text-caption-2` / `text-caption-2b` | 12px | 400 / 600 | 16px | 0 |
| `text-caption-3` / `text-caption-3b` | 10px | 400 / 600 | 14px | 0 |

带 `b` 的是同一档的粗体。移动端 `text-body-3` 因此是 `32rpx / 48rpx`，类名仍然是 `text-body-3`。

`rules.ts` 保持「类名 + 样式对象」的数组，并默认导出。预设和骨架屏都可以读它：骨架用 `font-size`、`line-height` 对齐占位高度。不要把规则写死在 `definePreset` 闭包里。

项目若在 `<style>` 里用 Less / Sass mixin 写同一套字号，mixin 的数字与 `rules.ts` 保持一致。PC mixin 用 `px`，uni mixin 用乘 2 后的 `rpx`。只有 class、没有样式块 mixin 的项目，不必再建 mixin。

设计稿的阶梯与上表不同时，以设计稿为准，改 `rules.ts` 一处。没有设计阶梯、用户要求先接规范时，用上表，并在汇报里标明。

## 4. 页面上怎么写

布局和间距用基础预设已有的工具类，尺寸写成带单位的任意值。

- Web：`px`，例如 `p-20px`、`gap-16px`、`w-480px`、`m-x-16px`。
- uni-app：`rpx`，例如 `mt-32rpx`、`w-448rpx`。
- 间距、宽高、`gap` 取 4 的倍数。`1px` 边框可以不是 4 的倍数。

```html
<section class="flex flex-col gap-16px bg-bg-000 color-text-950 p-20px">
  <h1 class="text-headline-4">标题</h1>
  <p class="text-body-3 color-text-500">说明</p>
  <a class="text-body-3b color-text-brand-1">链接</a>
  <div class="b-1px b-solid border-border-200 p-16px">卡片</div>
</section>
```

颜色只用语义类或 `var(--v-*)`。组件样式里需要复用字号时，优先 class；已有 mixin 的旧样式继续用 mixin，不要在同一段样式里再写一套字号。

不要开启 attributify，业务统一写在 `class` 上。不要为语义色再写 `dark:bg-*`。基础预设没覆盖、且会在多处重复的组合，再加 shortcut；一两处使用的样式留在组件里。

## 5. 共享预设与应用配置

包名按目标仓库替换。下文用 `@scope/unocss-preset`、`@scope/color`。

```text
packages/unocss-preset/
  package.json          依赖颜色包，peer 依赖 unocss
  index.ts              导出 presetPC、presetUni、themeColors
  rules.ts              字号静态规则
```

`package.json`：

```json
{
  "name": "@scope/unocss-preset",
  "type": "module",
  "version": "0.0.0",
  "private": true,
  "main": "index.ts",
  "dependencies": {
    "@scope/color": "workspace:*"
  },
  "peerDependencies": {
    "unocss": "^66"
  }
}
```

单包仓库没有 workspace 时，预设可以放在 `src/styles/unocss-preset`，用相对路径引用颜色模块，不必单建包。

`rules.ts` 的每一项：

```ts
export default [
  [
    'text-body-3',
    {
      'font-size': '16px',
      'font-weight': '400',
      'line-height': '24px',
      'letter-spacing': '0'
    }
  ]
] as const
```

`index.ts` 完成三件事：原样导出 PC 规则、把 `px` 转成两倍 `rpx`、把语义主题摊平成 `themeColors`。

```ts
import type { CSSObject, StaticRule } from 'unocss'
import { theme } from '@scope/color'
import { definePreset } from 'unocss'
import rules from './rules'

const pcRules = rules as unknown as Array<StaticRule>

function toRpx(list: Array<StaticRule>): Array<StaticRule> {
  return list.map(([className, styles]) => {
    const transformed = { ...styles } as CSSObject
    for (const key in transformed) {
      const value = transformed[key]
      if (typeof value === 'string' && value.endsWith('px'))
        transformed[key] = `${Number.parseFloat(value) * 2}rpx`
    }
    return [className, transformed]
  })
}

export const presetPC = definePreset(() => ({
  name: 'app-typography',
  rules: pcRules
}))

export const presetUni = definePreset(() => ({
  name: 'app-typography',
  rules: toRpx(pcRules)
}))

export function getThemeColors(config: typeof theme.dark) {
  const list: string[] = []
  const loop = (name: string, obj: Record<string, unknown>) => {
    for (const key of Object.keys(obj)) {
      const value = obj[key]
      const next = name ? `${name}-${key}` : key
      if (value && typeof value === 'object')
        loop(next, value as Record<string, unknown>)
      else
        list.push(next)
    }
  }
  loop('', config)
  return Object.fromEntries(list.map(key => [key, `var(--v-${key})`]))
}

export const themeColors = getThemeColors(theme.dark)
```

Web 应用的 `uno.config.ts`：

```ts
import { presetPC, themeColors } from '@scope/unocss-preset'
import { defineConfig, presetMini } from 'unocss'

export default defineConfig({
  presets: [
    presetMini(),
    presetPC()
  ],
  theme: {
    colors: themeColors
  }
})
```

uni-app 改为 `presetUni()`，并保留 `@uni-helper/unocss-preset-uni` 作为基础预设。基础预设放前面，项目字号预设放后面。

```ts
import { presetUni as presetApplet } from '@uni-helper/unocss-preset-uni'
import { presetUni as presetApp, themeColors } from '@scope/unocss-preset'
import { defineConfig } from 'unocss'

export default defineConfig({
  presets: [
    presetApplet(),
    presetApp()
  ],
  theme: {
    colors: themeColors
  }
})
```

没有 uni-app 的项目不安装 `@uni-helper/unocss-preset-uni`，也不导出给业务使用的 `presetUni` 以外的端预设。`presetUni` 可以仍留在共享包里，供以后的移动端使用。

Vite 中注册插件，并在应用启动链上引入生成结果。颜色变量的全局样式和 `virtual:uno.css` 都要在挂载前加载。

```ts
import UnoCSS from 'unocss/vite'

plugins: [
  UnoCSS()
]
```

```ts
import 'virtual:uno.css'
```

`unocss` 装在真正 `import 'unocss'` 的应用上，版本用 `^66`，不锁死某一个补丁号。共享预设通过 peer 使用同一份。

组件在应用目录之外（例如 `packages/ui` 里的 `.vue`）时，给该应用补上扫描范围：

```ts
export default defineConfig({
  content: {
    pipeline: {
      include: [
        'src/**/*.{vue,ts,tsx,js,jsx}',
        '../../packages/**/*.{vue,ts,tsx}'
      ]
    }
  }
})
```

路径按目标仓库的实际目录改。只扫描得到的文件才会生成 CSS。

## 6. Agent 在其他项目中的配置步骤

在目标项目根目录执行。不要把 `@valulu`、本仓库的业务目录和示例品牌色写进目标项目。

### 6.1 先看现状

- 没有颜色包，或还没有 `theme.light` / `theme.dark` 和 `--v-*`：先按《主题颜色与原子化规范》接好颜色，再做本节。颜色变量不存在时，不要只装 UnoCSS。
- 已有 `uno.config.*`：保留它的基础预设、shortcuts、transformers。把项目字号预设和 `theme.colors` 合并进去。已有同名 `text-body-*` 或另一套颜色 theme 时，先说明冲突再改。
- 没有 UnoCSS：Web 用 `presetMini`，uni-app 用 `@uni-helper/unocss-preset-uni`。不要改成 `presetWind`，也不要打开 attributify。
- monorepo：预设放 `packages/unocss-preset`，每个要原子类的应用各写一份 `uno.config.ts`。
- 单包：预设放 `src/styles/unocss-preset`。
- 包名用目标仓库的 scope。没有 scope 时，预设目录和 import 路径用相对路径，不发明 `@valulu`。

### 6.2 写入并接入

1. 确认颜色包能导出 `theme.dark`，且语义键与 CSS 变量 `--v-*` 一致。
2. 按第 5 节建立预设包。字号用设计阶梯；没有阶梯时用第 3 节的表，汇报中标明。
3. 目标项目已有同数字的字号 mixin 时，把 mixin 调成和 `rules.ts` 一致。没有 mixin 就不新建。
4. 在每个前端应用安装可解析的 `unocss@^66`。uni-app 再安装 `@uni-helper/unocss-preset-uni`。
5. 写入该应用的 `uno.config.ts`：基础预设、对应的 `presetPC` 或 `presetUni`、`theme.colors = themeColors`。
6. Vite 插件列表加入 `UnoCSS()`。在应用启动入口引入一次 `virtual:uno.css`。全局颜色样式保持原有入口，两份都在挂载前生效。
7. 共享组件不在应用目录内时，补 `content.pipeline.include`。
8. 不要批量改写现有页面的 CSS。用户明确要求迁移时，再把重复的颜色和字号换成第 4 节的 class。

### 6.3 做完后核对

- 启动应用后，页面里写 `class="bg-bg-000 color-text-950 text-body-3"` 能看到底色、字色和 16px（uni 为 32rpx）字号。
- 切换 `v-theme` 后，这两个颜色类变化，`text-body-3` 的字号不变。
- 生成的颜色声明是 `var(--v-...)`，不是十六进制。
- `text-body-3` 来自项目预设，没有被基础预设当成不存在的字号丢掉。
- 只引入了一次 `virtual:uno.css`。

向用户汇报：预设放在哪、哪些应用接了 Web 或 uni、字号用的是设计稿还是第 3 节默认表、是否合并进已有 `uno.config`、有没有补扫描目录。

## 7. 接入清单

```text
- [ ] 颜色包已有语义 theme，且页面能解析 --v-*
- [ ] 共享预设导出 rules、presetPC、presetUni、themeColors
- [ ] themeColors 的值全部是 var(--v-键)
- [ ] 每个应用有 uno.config.ts，基础预设与端一致
- [ ] theme.colors 使用 themeColors
- [ ] Vite 注册 UnoCSS()，入口引入 virtual:uno.css
- [ ] 抽查 color-text-950、bg-bg-000、text-body-3
- [ ] 切换主题后颜色变、字号不变
```
