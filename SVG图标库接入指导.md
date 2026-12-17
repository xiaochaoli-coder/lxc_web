# SVG 图标库接入指导

在新项目里沿用同一套图标方案：构建期把 SVG 收成「字符串 + 调色板下标」，运行时按原色替换，再用 data URL 交给图片组件。Agent 配置其他项目时执行第 5 节。不要把 `@valulu`、本仓库的图标文件和品牌色写进目标项目。

实现思路见《SVG图标库实现分析》。主题色从哪来见《主题颜色与原子化规范》。本文只规定图标库和 `SvgIcon` 怎么接。

## 1. 目录

monorepo 把库放在 `packages/svg-library`。单包应用放在 `src/svg-library`。包名用目标仓库的 scope；没有 scope 时用相对路径引用，不要使用 `@valulu`。

```text
packages/svg-library/
  package.json
  index.ts                 构建产物，含 icons、colorPalette、currentColor
  types.ts                 export type Icon = keyof library['icons']
  svgIcons/                设计交付的 svg，可分子目录
  script/
    build.js
    template.ts
```

应用内：

```text
src/components/SvgIcon/
  index.vue                图片渲染，PC 与 mobile 各一份或用单位参数区分
  types.ts
  index.ts
  NativeSvgIcon.vue        仅 Web 需要 currentColor 时再加
```

## 2. 设计需要提供什么

每个图标一个 `.svg` 文件。文件名就是图标名，用设计已经在用的英文名，避免构建后再改名。需要分组时放入子目录，引用名是 `目录-文件名`。

颜色要写在 `fill` 或 `stroke` 上，使用六位 hex。同一个图标里，需要分别着色的路径使用不同的 hex；可以一起变色的路径使用同一个 hex。渐变把颜色写在 `stop-color` 上。

不要在源文件里留 `currentColor`。若设计工具导出了它，构建会换成一个具体颜色，默认 `#000000`。纯黑可以保留，构建会避开 SVGO 把 `#000` 删掉的问题。

品牌色路径若希望在运行时被 `fixedColor` 保住，其 hex 必须等于该项目语义色 `icon.brand-1` 的色值。其余路径使用界面灰或其他原语色。

## 3. 构建

`package.json`：

```json
{
  "name": "@scope/svg-library",
  "type": "module",
  "private": true,
  "main": "index.ts",
  "types": "types.ts",
  "scripts": {
    "build": "node script/build.js"
  },
  "devDependencies": {
    "svgo": "^4",
    "color": "^5"
  }
}
```

根脚本：`pnpm --filter @scope/svg-library build`。包管理器按目标项目替换。

`script/template.ts`：

```ts
const library = {{library}}

export default library
```

`script/build.js` 按下面的规则生成 `index.ts`。目标项目照此实现，不要复制本仓库脚本里已经对不上的读取标记（当前脚本查找 `const collections`，模板实际写出的是 `const library`）。

1. 递归读取 `svgIcons/` 下的 `.svg`。图标名是相对路径去掉扩展名后，把目录分隔符换成 `-`。
2. 用 SVGO `multipass: true` 压缩。压缩前把 `#000`–`#00000000` 临时换成 `#ZZZZZZ`，压缩后换回 `#000000`。三位 hex 展开成六位并转成大写。
3. 收集 `fill`、`stroke`、内联 `style`、`class` 和渐变 `stop-color`。忽略 `none`。`url(#id)` 解析到对应渐变的 `stop-color`。
4. 用 `color` 包把颜色收成大写六位 hex。全局 `colorPalette` 按首次出现追加，图标记录这些颜色的下标。
5. 没有任何颜色、但存在 `path`、`circle`、`ellipse`、`polygon`、`polyline`、`rect`、`use` 时，给这些标签补 `fill`，再处理一次。仍然没有颜色则打印该文件名并跳过，不要写入空图标。
6. 源文件含 `currentColor` 时，换成已有的 `currentColor` 字段或 `#000000`，并在构建日志里写明替代值。非交互环境不要等待命令行输入，直接使用这个替代值。
7. 产物为 `{ icons, currentColor, colorPalette }`。与上一次产物一致时不写文件。

`types.ts`：

```ts
import library from './index'

export type Icon = keyof typeof library['icons']
export default library
```

`icons[name]` 的类型是 `[string, ...number[]]`。第一项是 SVG，其余是调色板下标。

## 4. SvgIcon

组件从库中取出 SVG 和原色列表，生成替换表，再输出 data URL。

```ts
const preset = icons[name]
const svg = preset[0]
const originalColors = preset.slice(1).map(index => colorPalette[index])
```

`color`：

- `string`：每种原色都映射到该字符串。
- `string[]`：与 `originalColors` 等长，按下标映射。长度不同时保留原色，并 `console.warn` 打印原色列表。
- `Record<string, string>`：键是原色，值是新色。比较前把键和原色都转成大写六位 hex。
- 不传：不替换。

`fixedColor` 从替换表中删除要保留的原色：

- `true`：保留与 `semanticColor.icon['brand-1']` 相同的原色。比较前两边都收成大写 hex。
- `string` 或 `string[]`：保留这些原色。
- `false`：不保留。

没有主题 store 时，`fixedColor: true` 改为不保留任何颜色，直到项目接上语义色。不要写死本仓库的品牌 hex。

替换时用原色做全文替换。原色只含 `#` 和十六进制字符，可以直接拼进正则；先替换更长的色值，避免短色值截断长色值。

```ts
const href = `data:image/svg+xml,${encodeURIComponent(svg)}`
```

尺寸：

| 端 | 数字的单位 | 默认值 | 标签 |
|---|---|---|---|
| Web | `px` | `16` | `<img alt="">` |
| uni-app | `rpx` | `32` | `<image>` |

传入已经带单位的字符串时原样使用。只传 `width` 时不设置高度；uni-app 同时把 `mode` 设为 `widthFix`。`spin` 为真时加旋转动画，变换原点在中心。

Web 需要图标继承 CSS `color` 时再提供 `NativeSvgIcon`：用容器包住 `v-html` 插入的 SVG，把 `fill` 或 `stroke` 换成 `currentColor`，被 `fixedColor` 保住的声明保持原样，并用 `width` / `height` 属性写上 `size`。这个组件只接受一个 `color` 字符串。uni-app 不添加它。

业务写法：

```vue
<SvgIcon icon="AddCircle" :size="16" :color="semanticColor.icon['950']" />
<SvgIcon icon="AddCircle" :fixed-color="false" :color="semanticColor.icon['500']" />
<SvgIcon icon="ChainIcons-Eth" :width="24" />
```

`icon` 的类型使用库导出的 `Icon`。

## 5. Agent 在其他项目中的配置步骤

在目标项目根目录执行。

### 5.1 先看现状

- 已有图标组件和 SVG 方案时，先说明它如何着色、如何跨端，再决定是接入这套库还是保留原方案。不要并行维护两套图标名。
- 还没有语义色和 `v-theme` 时，仍可建立图标库。`fixedColor: true` 先不绑定品牌色，汇报中说明要等主题接入后再接 `semanticColor.icon['brand-1']`。
- monorepo 使用 `packages/svg-library` 和 workspace 依赖。单包使用 `src/svg-library`。
- 同时有 Web 和 uni-app 时，两端各放一个 `SvgIcon`，共用同一个库。只有 Web 时不要生成 rpx 版本。

### 5.2 写入

1. 建立第 1 节的目录，安装 `svgo@^4` 和 `color@^5`。
2. 按第 3 节写构建脚本和 `types.ts`。`svgIcons/` 先留空目录。
3. 用户已经提供 SVG 时，放进 `svgIcons/` 并执行构建。没有 SVG 时不要发明图标，构建脚本仍要能在空目录下生成空的 `icons`。
4. 按第 4 节写 `SvgIcon`。Web 默认 `px`，uni-app 默认 `rpx`。
5. 应用依赖该库。组件由项目现有的自动导入或显式 import 使用，不要新增一套全局注册方式。
6. 根 `package.json` 增加构建脚本，指向该包的 `build`。
7. 不要批量替换业务里现有的图标。用户要求迁移时，再按文件名对照替换。

### 5.3 做完后核对

- 放入一个双色 SVG 并构建后，`icons` 里能按文件名取到字符串和下标，`colorPalette` 中的对应项是大写六位 hex。
- 页面上传入 `color` 后，两种原色都变成该颜色。
- `fixedColor` 设为其中一种原色时，只有另一种原色改变。
- Web 使用 `img` 和 `px`，uni-app 使用 `image` 和 `rpx`。
- 改 SVG 后重新构建，图标名仍由文件名决定，`Icon` 类型跟着产物变化。

向用户汇报：库的路径、构建命令、哪些端写了 `SvgIcon`、`fixedColor: true` 是否已经接到主题品牌色、本次是否已经放入设计提供的 SVG。

## 6. 接入清单

```text
- [ ] svgIcons 源文件与 index.ts 产物分离，产物由脚本生成
- [ ] 图标数据为 [svg, ...paletteIndex]，颜色是大写六位 hex
- [ ] Icon 类型来自图标名
- [ ] SvgIcon 用原色替换后输出 data URL
- [ ] color 支持字符串、等长数组、按原色映射的对象
- [ ] fixedColor 按原色保留，比较前统一大小写
- [ ] Web 用 img / px，uni-app 用 image / rpx
- [ ] 改动 SVG 后执行构建脚本
```
