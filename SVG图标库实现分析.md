# SVG 图标库实现分析

`packages/svgLibrary` 在构建期把 SVG 收成一份 TypeScript 数据。页面不直接引用 `.svg` 文件。PC 与 mobile 的 `SvgIcon` 读取同一份数据，按原始颜色做字符串替换，再画成图片。这样 uni-app 的 `<image>` 和浏览器的 `<img>` 都能着色，不必依赖行内 SVG 的 `currentColor`。

## 1. 数据长什么样

每个图标是一个数组。第一项是压缩后的 SVG 字符串，后面每一项是它用到的颜色在公共调色板中的下标。

```text
icons['AddCircle'] = [
  '<svg ...><path fill="#0E121B" .../><path fill="#3D6AF2" .../></svg>',
  1,   // #0E121B 在 colorPalette 中的位置
  0    // #3D6AF2 在 colorPalette 中的位置
]

colorPalette = ['#3D6AF2', '#0E121B', '#FFFFFF', ...]
```

下标按该图标里颜色第一次出现的顺序排列，并去重。`AddCircle` 先出现 `#0E121B`，再出现 `#3D6AF2`，所以下标是 `1, 0`，不是文件里 path 的视觉主次。

图标名来自 `svgIcons/` 下的文件名，去掉 `.svg`。子目录用 `-` 接在前面：`svgIcons/ChainIcons/Eth.svg` 的名字是 `ChainIcons-Eth`。`types.ts` 用 `keyof` 导出 `Icon`，调用处的 `icon` 因此是字面量联合类型。

调色板是全部图标颜色的并集，顺序是构建时第一次遇到该颜色的顺序。同一十六进制只占一格。构建脚本把三位 hex 展开成六位，并统一成大写，保证运行时用同一串字符做替换。

## 2. 构建在做什么

入口是 `packages/svgLibrary/script/build.js`，由根脚本 `pnpm build:svg-library` 调用。源文件放在 `packages/svgLibrary/svgIcons/`，产物写回 `index.ts`。模板在 `script/template.ts`，只负责包一层 `const library = ...`。

单个 SVG 的处理顺序：

1. 把 `currentColor` 换成一个具体颜色。运行时的 data URL 解析不到 CSS 的 `currentColor`，所以必须在构建期落成色值。源文件里出现 `currentColor` 且还没有指定替代色时，脚本用黑色 `#000000`，也可以在命令行改成别的颜色。
2. 把纯黑临时写成 `#ZZZZZZ`。SVGO 会丢掉纯黑，这一步是为了让黑色活过压缩，压缩后再换回 `#000000`。
3. 用 SVGO 多轮压缩。
4. 从 `fill`、`stroke`、`style`、`class`、渐变 `stop-color` 里收集颜色，跳过 `none` 和 `url(...)`。`url(#id)` 会顺着渐变定义找到真正的 `stop-color`。
5. 用 `color` 包把各种写法收成六位 hex，并入调色板，记下下标。
6. 一个可绘制形状都没有颜色时，给 `path`、`circle`、`rect` 等补上替代色，再走一遍同样的流程。

产物结构：

```ts
const library = {
  icons: { /* 名字 → [svg, ...下标] */ },
  currentColor: '',
  colorPalette: [ /* 大写 hex */ ]
}
```

`index.ts` 是生成文件。新增或改色后要重新构建，不要手改里面的字符串。

## 3. 运行时怎么着色

PC 与 mobile 的 `SvgIcon` 逻辑相同，差别只在尺寸单位和渲染标签。

```text
icon 名字
  → icons[name]
    → 取出 SVG 字符串，其余下标映射成 colorPalette 里的原色
      → 按 color / fixedColor 得到「原色 → 新色」
        → 在 SVG 字符串里替换这些原色
          → encodeURIComponent 后作为 data:image/svg+xml
```

`color` 有三种写法：

| 传入 | 替换方式 |
|---|---|
| 字符串 | 这个图标的每一种原色都换成它 |
| 字符串数组 | 按下标逐个替换，长度必须等于原色种类 |
| 对象 | 键是原色 hex，值是新色，只替换写明的那些 |

没传 `color` 时不做替换，图标保持构建时的颜色。

`fixedColor` 决定哪些原色不准被换掉。默认 `true`：用当前主题的 `semanticColor.icon['brand-1']` 转成 hex，若它与某条原色相同，这条原色留在 SVG 里。这样单色覆盖时，品牌色路径可以保持品牌色，其余路径跟着 `color` 走。传入某个 hex 或 hex 数组时，保护的是这些原色。传入 `false` 时，所有原色都可以被替换。

替换发生在着色映射生成之后：先按 `color` 建立映射，再从映射里删掉受保护的原色。字符串替换用这些原色拼成正则。因此原色必须和 SVG 里的写法完全一致，构建阶段才把颜色收成大写六位 hex。

主题色要在传入前已经是具体颜色。组件拿 `appStore.semanticColor` 的色值，不读取 CSS 变量。data URL 里的 SVG 也解析不到页面上的 `--v-*`。

## 4. 两端组件怎么画

| | PC `SvgIcon` | mobile `SvgIcon` |
|---|---|---|
| 标签 | `<img>` | `<image>` |
| 默认尺寸 | `16`，单位 `px` | `32`，单位 `rpx` |
| 只给 `width` | 只设置宽度 | 只设置宽度，且 `mode="widthFix"` |
| 旋转 | `.svg-icon--spinning` | 同一套动画 |

默认 16px 与 32rpx 是同一视觉档：uni-app 以 750 宽为基准时，32rpx 对应 16px。正方形图标同时写宽高。非正方形只传 `width`，高度交给图片自己的比例；mobile 用 `widthFix` 保证这一点。

### 4.1 为什么画成图片

App 的 WebView 引擎认识 `<svg>`，但页面模板走的是 uni-app 的组件体系，不是一份随意的 HTML。微信等小程序没有 `<svg>` 这个组件，`<path>` 也不会被画出来。App 的 vue 页面同样只保证 `<view>`、`<image>`、`<text>` 等内置组件；nvue 是原生渲染，没有 SVG DOM。官方用来显示 SVG 的入口是 `<image>` 的 `src`，所以 mobile 把着色后的字符串编成 `data:image/svg+xml`。

PC 浏览器可以直接行内渲染 SVG，`NativeSvgIcon` 就是这样做的。主组件仍然用 `<img>`，是为了和 mobile 共用同一套「先替换颜色、再交给图片地址」的结果。图片里的 SVG 是一份独立文档，内部 `fill` 不会继承页面的 `color`，也读不到 `--v-*`。颜色必须在生成地址之前写进字符串。

和行内 SVG 相比，图片方式还有这些表现差异：

| | 行内 SVG（仅 PC 的 NativeSvgIcon） | data URL 图片（两端的 SvgIcon） |
|---|---|---|
| 着色 | 可把 `fill` / `stroke` 换成 `currentColor`，跟随外层 CSS 颜色 | 只能替换字符串里的原色 hex |
| 多色 | 要自己遍历节点 | 按调色板下标逐色替换 |
| 小程序 / App | 模板里的 `<svg>` 没有统一实现 | `<image>` 接受 SVG 地址 |
| 交互 | 可以给单个 path 绑事件、用 CSS 改内部形状 | 整张图是一个元素，点按落在图片上 |
| 尺寸 | 由 SVG 的 `width` / `height` 和 CSS 一起决定 | 由外层 `img` / `image` 的宽高决定。App 的 `<image>` 默认会拉伸，只设宽度时要用 `widthFix` 保持比例 |

因此这不是「App 完全不能显示 SVG」，而是「App 和小程序不能把模板里的 `<svg>` 当成和浏览器一样的 DOM」。能稳定跨端的显示方式是图片地址。需要继承 CSS 颜色时，只在 PC 使用 `NativeSvgIcon`。

PC 另有 `NativeSvgIcon`。它用 `v-html` 插入 SVG，并把 `fill` 或 `stroke` 换成 `currentColor`，再用外层 `color` 上色。受 `fixedColor` 保护的原色保持原样。它只适合单色、且需要继承 CSS 颜色的场景，例如跟随文字色的小箭头。多色图标、小程序页面继续用 `SvgIcon`。mobile 没有这个组件。

## 5. 和主题的边界

图标库不感知亮色和暗色。构建结果里的 `#3D6AF2`、`#0E121B` 是设计稿上的颜料。页面要跟着 `v-theme` 变色时，由业务把 `semanticColor.icon['950']` 这类已经算好的色值传给 `color`。

`fixedColor: true` 保护的是「当前主题品牌图标色的 hex」，不是 SVG 里任意一个看起来像品牌色的值。主题品牌色和设计稿里的品牌 hex 不一致时，这条保护对不上，整张图标都会被 `color` 覆盖。需要品牌路径留下时，设计稿里的品牌色应使用语义层 `icon.brand-1` 所指向的那一个原语色。

## 6. 方案取舍

这套方案把「有哪些图标」和「运行时换成什么颜色」拆开。图标名有类型，多色图标可以按原色逐个换，PC 和 mobile 共用一份库。代价是改一个 SVG 必须重新构建，颜色替换依赖字符串精确匹配，data URL 不能使用页面上的 CSS 变量。需要 CSS 继承色时，只在支持行内 SVG 的端使用 `NativeSvgIcon`。
