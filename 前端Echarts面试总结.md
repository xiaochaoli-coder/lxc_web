# 前端 ECharts 异常处理指南

> **定位**：图画出来之后出了什么问题、是库的默认策略已经兜住，还是必须补配置 / 补生命周期。  
> **写法**：现象 → 根因 → 库内机制 → 业务侧补丁。  
> **版本**：存量项目以 **5.x** 为准；**6.0** 把坐标轴防溢出做成默认行为，**6.1** 又改了柱形裁切、对数轴、`tooltip.valueFormatter` 的下标语义。面试里先报版本，再报配置。

本文用当前环境里的 ECharts MCP（`generate_echarts` / `generate_line_chart` / `generate_bar_chart` / `generate_pie_chart`，`outputType: "option"`）校验过文中的防护 option：非法 JSON 会被拒绝，通过的片段可直接当「库能接受的异常防护配置」用。MCP 只证明 option 合法、结构完整，不代替浏览器里的像素级验收。

---

## 0. 异常先分三类

| 类型 | 含义 | 例子 |
|------|------|------|
| 库默认已经处理 | 不写配置也会避免一类错误画法 | 笛卡尔系列默认 `clip`，避免柱子/折线冲出坐标系；`animationThreshold` 默认 2000，图形过多时自动关动画 |
| 库提供开关，默认关闭 | 打开能消掉异常，但会改变数据语义，所以不能默认开 | `sampling`、`connectNulls`、`yAxis.scale`、`labelLayout.hideOverlap`、`tooltip.confine` |
| 宿主环境 | option 无效，要管 DOM、CSS、框架生命周期 | 容器宽高为 0、`v-show` / Tab 未显示就 `init`、把实例放进 Vue `reactive`、祖先 `overflow: hidden` |

一句话答法：**能用 option 消掉的，先查库是不是已经默认做了；默认没做的，多半是「做了就会改数值含义」。容器尺寸、销毁、响应式代理这三类，配置项救不了。**

---

## 1. 库默认已经兜住的异常

这些是「不写也会发生」的保护。面试时把它们说成库的行为，而不是自己发明的技巧。

| 异常 | 库怎么处理 | 副作用（看起来像新 bug） |
|------|------------|--------------------------|
| 折线、柱、散点、K 线画出坐标系 | 系列 `clip` 默认为 `true`（旧名 `clipOverflow` 已废弃） | 端点 symbol、略微超出轴范围的标记被切掉，像数据丢了。要看完整端点时显式 `clip: false`，并自己留 `grid` 边距 |
| 类目轴上柱子贴边被轴裁切 | 类目轴 `boundaryGap` 默认 `true`，两端留白 | 折线会在两端缩进，像没画到第一个/最后一个点。折线场景通常改为 `false`（见第 8 节 MCP 折线 option） |
| 数值轴从 0 起，避免柱状图「悬空」 | `yAxis.scale` 默认 `false`，轴范围包含 0 | 数值都挤在一个很小的区间时，波动被压成一条直线 |
| 空值被连成假趋势 | `connectNulls` 默认 `false`。`null` / `'-'` 是断点 | 折线中间开一个口，业务方常误认为渲染失败 |
| 饼图引导线标签叠在一起 | `series.avoidLabelOverlap` 默认 `true` | 标签会被挪开或收起，位置和设计稿不一致 |
| 图形数量上来后动画把主线程打满 | `animationThreshold` 默认 **2000**，超过后自动关动画 | 大数据 `setOption` 没有过渡，像更新没生效 |
| 悬停时整图重绘掉帧 | `hoverLayerThreshold`（默认约 3000）超过后把高亮画到独立层 | 个别图表（如 treemap）曾因 hover 层残影出过 bug，库对部分系列默认不用 hover 层 |
| 一次 `setOption` 把上万个点画死 | 系列提供 `progressive` / `progressiveThreshold`，越过阈值后分片绘制 | 首屏会「一段一段长出来」，像闪烁 |
| 极小数据把刻度算没了 | 3.5.2 起修复「数值很小时 y 轴刻度消失」 | 若业务把 `minInterval` 设得比数据间隔还大，刻度仍会跳没 |
| 对数轴吃到 0 或负数导致整轴崩溃 | 6.1 起对非正值做剔除，并修正 `LogScale` 精度 | 被剔除的点不会出现在图上，需要在数据层单独提示 |
| 柱、K 线、箱线在类目边缘溢出格子 | 6.1 默认不再溢出；恢复旧行为用 `xAxis/yAxis.containShape: false` | 贴边的柱子会略微变窄 |
| 轴标签、轴名画出画布 | **6.0 起默认开启**防溢出（`grid.outerBounds`） | 绘图区会被压缩。5.x 没有这层默认保护，要自己写 `grid.containLabel` |

官方手册对动画阈值的说明：图形数量超过阈值就关动画，默认 2000；复杂页面可以把阈值再调低。

---

## 2. 遮挡、裁切、重叠

这是前端图表里最高频的一类。先分清被挡住的是 **轴文本、系列标签、图例，还是 tooltip**。四者的坐标系不一样，一套配置盖不全。

### 2.1 轴标签、轴名被切掉或互相压住

**现象**：Y 轴长数字只剩一半；X 轴类目叠成一团；轴名压在刻度上。

**5.x 的库内手段**

- `grid.containLabel: true`：按抽样标签估算边距，把标签算进 grid。官方 FAQ 仍建议用 `grid.top` 等给图例让位，并写明布局不会自动帮你躲开图例。
- 它的边界：估算不精确，**不包含轴名**。轴名照样可以画出画布。长标签、旋转标签时，边距仍可能不够。

**6.0 的库内手段（默认开启）**

`grid.left/right/top/bottom` 先决定坐标轴所在矩形；若轴标签或轴名超出外边界，再把坐标系缩小。

| 配置 | 作用 |
|------|------|
| `grid.outerBoundsMode: 'auto'` | 默认。外边界默认是画布 |
| `grid.outerBoundsMode: 'same'` | 外边界等于 grid 矩形。显式 `containLabel: true` 时等价于这个模式加 `outerBoundsContain: 'axisLabel'` |
| `grid.outerBoundsMode: 'none'` | 关掉防溢出，回到 5.x「允许画出画布」 |
| `grid.outerBoundsContain: 'all'` | 默认把轴标签和轴名都包进去 |
| `grid.outerBoundsContain: 'axisLabel'` | 只包标签，更接近旧 `containLabel` |
| `xAxis/yAxis.nameMoveOverlap` | 轴名与标签重叠时挪轴名。关掉用 `false` |
| `grid.outerBoundsClampWidth/Height` | 防止坐标系被缩成一条缝 |

`containLabel` 在 6.x 标记为废弃，仍可用。预构建的 `echarts.common.js` / `echarts.simple.js` 不含旧实现 `LegacyGridContainLabel`，要字节级对齐 5.x 的 `containLabel` 时需自行引入该 feature。

**仍需业务打开的开关（默认不帮你藏字）**

```js
xAxis: {
  type: 'category',
  axisLabel: {
    interval: 0,          // 0 = 全部显示；'auto' 会抽稀
    rotate: 30,           // 官方 FAQ：空间不够就旋转
    hideOverlap: true,    // 5.2+：重叠的隐藏。类目轴需显式开
    width: 72,
    overflow: 'truncate', // 'break' | 'breakAll' | 'none'
    ellipsis: '…',
    showMinLabel: true,   // 3.5.2+：强制保留首尾
    showMaxLabel: true
  }
}
```

`hideOverlap: true` 时，库还会处理首尾标签和相邻标签的碰撞：两者相交时，若强制显示首尾，就藏掉内侧那一个。所以「开了 `showMinLabel` 仍然少一个中间标签」是策略，不是漏画。

时间轴在 5.2 之后对重叠更积极（`hideOverlap` 专治时间刻度挤在一起）。类目轴默认仍可能全画出来。

**轴跑到另一侧失败**：数值轴默认贴在 0 刻度（`axisLine.onZero` 默认 `true`）。要把轴放到右侧/顶部，官方 FAQ 要求先 `onZero: false`。

### 2.2 图例压住绘图区，或图例本身溢出

官方 FAQ 的原话是：图例区域太大就调 `grid`，例如加大 `grid.top` 把绘图区下移。6.x 的 `outerBounds` 解决的是**轴**溢出，不自动给图例让位。

| 现象 | 处理 |
|------|------|
| 图例一行放不下，和标题/绘图区重叠 | `legend.type: 'scroll'`，翻页而不是挤成一团 |
| 图例在顶部 | 同步加大 `grid.top`（标题 + 图例高度之和，再留缝） |
| 图例项名字过长 | `legend.textStyle.width` + `overflow: 'truncate'`，悬停用 `legend.tooltip` |
| 系列几十个，用户要批量开关 | `legend.selector`（全选/反选），避免图例高到把图挤没 |
| 图例点击后系列「消失」 | 这是 `legend.selectedMode` 的正常行为。初始隐藏用 `legend.selected`，不要靠改数据 |

MCP 校验过的组合：`legend.type: 'scroll'` 放在 `top: 28`，`grid.top: 72` 把绘图区让下去。见第 8 节。

### 2.3 系列上的数字标签互相遮挡

`label.show: true` 之后，重叠不会默认消除（饼图除外）。

| 配置 | 行为 | 适用 |
|------|------|------|
| `labelLayout.hideOverlap: true` | 重叠的标签直接不画 | 柱、折线、地图。官方 label-layout 用例用它处理堆积柱标签 |
| `labelLayout.moveOverlap: 'shiftX' \| 'shiftY'` | 把标签挪开 | 挪出绘图区时要再加 `grid` 边距 |
| `labelLayout` 函数 | 按矩形自行决定 `x/y/hideOverlap` | 规则固定、数据形态稳定时 |
| `label.position: 'inside'` | 标签进柱子内部 | 柱顶空间不够时 |
| `series.minShowLabelAngle` | 扇区太小不显示标签 | 饼图碎块 |
| `label.width` + `overflow` | 单行文字截断或换行 | 长类目写在柱子上 |

饼图默认 `avoidLabelOverlap: true`。MCP 生成的饼图 option **没有**写这个字段，依赖的就是库默认值。扇区很多时再配合：

- 缩小 `radius`，或写成 `['38%', '62%']` 留出引导线
- 用 `series.left/right/top/bottom` 把饼缩小，把四周留给标签（百分比半径是相对这块区域的）
- `labelLine.length` / `length2` 缩短引线，避免戳到图例

地图省份名重叠：官方 FAQ 要求改地图数据里的 `cp`（中心点），或 `echarts.getMap('china')` 改已注册数据。`labelLayout.hideOverlap: true` 只能藏字，不能把省名挪到正确地理位置。

### 2.4 tooltip 被裁切、被压盖、贴边消失

tooltip 默认是图表容器里的 HTML 浮层（`renderMode: 'html'`），`confine` 默认 `false`，`appendToBody` 默认 `false`。

| 现象 | 根因 | 配置 |
|------|------|------|
| 浮层超出父级后被切掉 | 祖先 `overflow: hidden`（卡片、Tab、表格单元格） | `tooltip.appendToBody: true`（4.7+），或 5.5+ 的 `tooltip.appendTo` 挂到指定节点 |
| 浮层超出图表，在窄屏上被视口切掉 | 浮层跟随鼠标画出图表 | `tooltip.confine: true` |
| 浮层完整，但被顶栏/弹窗盖住 | 层叠上下文、`z-index` | `appendTo` 挂到弹窗内部节点，或 `extraCssText` 提高 `z-index` |
| 轴指示器的 `axisPointer.label` 在画布边缘被切掉 | 这段文字画在 Canvas 上，`overflow: visible` 对 Canvas 无效 | 加大 `grid` 对应边距；`confine` / `appendToBody` 只作用于 HTML tooltip，救不了 axisPointer 标签（[apache/echarts#18760](https://github.com/apache/echarts/issues/18760)） |
| 小程序、无 DOM 环境没有浮层 | 没有可用的 HTML 容器 | `renderMode: 'richText'`，画进 Canvas |
| 右下角图表开启 `appendToBody` 后页面冒出滚动条 | 隐藏时仍占位（`visibility`/`opacity`） | 6.x 可用 `displayTransition` 控制显隐过渡；或改 `appendTo` 到图表外层已裁切的业务容器 |

`confine: true` 和 `appendToBody: true` 可以同时开：先脱离会裁切的父节点，再限制在图表矩形内。内容极长时，`confine` 会把浮层挤在边上，这时用 `formatter` 控行数，或 `position` 函数按 `viewSize` 翻转方向。

弹窗里的图优先 `appendTo` 到弹窗根节点。挂到 `document.body` 时，浮层会跑到弹窗层叠上下文外面，要么被蒙层盖住，要么盖住不该盖的全屏内容。

### 2.5 柱子、标记线、系列之间互相盖住

绘制顺序是后声明的系列压住先声明的系列（同一 `zlevel` 内看 `z`）。

| 现象 | 处理 |
|------|------|
| 折线被柱子盖住 | 折线系列写在 `series` 数组后面，或提高 `z` |
| 点击总是命中上面的系列 | 给装饰系列 `silent: true`（markArea 遮罩常用） |
| 为了盖住而开很多 `zlevel` | `zlevel` 会新建 Canvas。只用 `z` 调整顺序 |
| 悬停后其他系列「消失」 | `emphasis.focus: 'series'` 会把其余系列淡出。这是聚焦，不是数据被滤掉 |
| 极小值柱子高度为 0 | `barMinHeight`。它会夸大视觉，tooltip 里必须给原始值 |
| 柱子太密叠在一起 | `barGap` / `barCategoryGap` / `barMaxWidth`；类目过多改横向柱或加 `dataZoom` |

6.1 默认用 `containShape` 把柱、象形柱、K 线、箱线收进格子。业务若依赖「略微画出格子」的旧视觉，显式 `containShape: false`。

---

## 3. 数据语义被画错

这类问题图是亮的，数值是错的。比遮挡更危险。

### 3.1 刻度和数据对不上

官方 FAQ：先检查是否误开了 `stack`。堆积会把刻度变成「和」，单系列却按原值理解就会觉得轴坏了。

其他常见原因：

| 现象 | 根因 | 处理 |
|------|------|------|
| 类目和柱子错位 | `xAxis.data` 长度与 `series.data` 不一致，或中间插了空位 | 以 dataset 的同一份 `source` 为准，用 `encode` 声明维度 |
| 双 Y 轴刻度互相错位 | 两个轴各自 nice 刻度 | `yAxis.alignTicks: true`（6.1 修正了对齐策略和对数轴精度） |
| 更新后多出一条旧曲线 | `setOption` 默认合并，系列变短时旧系列还在 | 见第 4 节 `replaceMerge` |
| 筛选后 tooltip 行对错 | `dataZoom.filterMode: 'filter'` 会改变 `dataIndex` | 见第 4 节 |

### 3.2 波动被压扁，或轴随数据乱跳

| 目标 | 配置 | 会带来的新问题 |
|------|------|----------------|
| 看清 98~100 这种窄区间 | `yAxis.scale: true`（轴不强制包含 0） | 柱状图不再从 0 起，涨幅会被看大 |
| 折线端点不要贴死上下边 | 数值轴 `boundaryGap: ['10%', '10%']` | 顶部留白变多，极端值看起来没到头 |
| 刻度不要在刷新时跳动 | 按业务写死 `min` / `max`，或 `min: 'dataMin'` | 新点超出范围后被 `clip` 掉 |
| 计数轴出现 0.5、1.5 | `minInterval: 1` | 间隔大于数据变化时，刻度会变稀 |
| 大数刻度重叠 | `axisLabel.formatter` 换成「万 / 亿」 | 精度损失要在 tooltip 用全量 |

`scale: true` 是库提供的开关，默认关闭。默认值保护的是「柱状图必须能看见 0 基线」。

### 3.3 空值、非法值

| 输入 | 库的行为 |
|------|----------|
| `null`、`'-'` | 空点。折线默认断开 |
| `connectNulls: true` | 跨过空点连线。缺失会被看成真实走势，只在业务确认「可插值」时开 |
| `NaN`、`Infinity` | 会污染轴范围。采样（`sampling`）历史上还会在含 `NaN` 时算错 extent，库已修，数据层仍应先滤掉 |
| 字符串数字 | 多数情况会转成数值；混入无法解析的字符串时，该点按空或 0 处理，轴会突然贴住 0 |
| 对数轴上的 0、负数 | 5.x 可能整轴失败。6.1 剔除非正值。剔除前在数据层打日志，避免静默丢点 |
| 饼图全 0 | `stillShowZeroSum` 默认 `true` 时仍占一圈；要显示空态就在业务层拦截，不要画饼 |

### 3.4 折线两端缩进、柱子两端被切

类目轴默认 `boundaryGap: true`。

- 柱状图保持默认：两端留白，柱子不会被轴端裁掉。MCP 柱状 option 没有改这个字段。
- 折线图通常写 `boundaryGap: false`：线从第一个类目画到最后一个。MCP 折线 option 显式写了 `false`。

两条系列共用一个类目轴时只能有一个 `boundaryGap`。又有柱又有线时，优先保证柱子不被切，接受折线两端缩进；或给线单独的 grid。

---

## 4. 更新、缩放之后的残留

### 4.1 `setOption` 默认合并

默认 `notMerge: false`：按组件合并。系列从 3 条变成 1 条时，另外 2 条还在。图例选中态、`dataZoom` 窗口也保留，这是特性，刷新数据时不该把用户的缩放清掉。

| 目的 | 写法 |
|------|------|
| 只替换系列，其余状态保留 | `setOption(next, { replaceMerge: ['series'] })` |
| 系列用稳定身份合并 | 给每条系列固定 `id`，数据更新时 id 不变 |
| 整个 option 换掉 | `setOption(next, { notMerge: true })`。缩放窗口、图例勾选会回到初值 |
| 同一帧里多次更新 | `lazyUpdate: true`，拖到下一帧再画 |

开发模式下，在主流程渲染过程中调用 `setOption` 会报错（主流程里不能再 `setOption`）。事件回调里如果同步 `setOption` 触发了重入，就改成 `lazyUpdate: true`。

### 4.2 `dataZoom` 的 `filterMode` 改下标

| 模式 | 行为 | 异常 |
|------|------|------|
| `'filter'`（默认） | 窗口外的数据从系列里拿掉 | `formatter` / 点击事件里的 `dataIndex` 是过滤后的下标，和原数组对不上 |
| `'weakFilter'` | 依赖其他维度决定是否丢掉 | 同上，索引语义变了 |
| `'empty'` | 窗口外设为空 | 折线会按 `connectNulls` 断开或连接 |
| `'none'` | 数据不动，只改轴显示范围 | 索引稳定。窗口外的点仍可能被 `clip` 裁掉 |

6.0 → 6.1 的破坏性变更：`tooltip.valueFormatter` 回调的第二个参数从「过滤后的 `dataIndex`」改为「原始 `rawDataIndex`」。升级后 formatter 若仍按过滤下标读原数组，会取错行。

`axis.startValue` 在 6.1 起不再隐含 `min`。以前只写 `startValue` 就等于设了 `min`；现在要同时写 `min` 才会得到旧效果。

MCP 校验过的缩放 option 使用 `filterMode: 'none'`，就是为了避开下标错位。见第 8 节。

### 4.3 采样是显式降精度，默认关闭

`series.sampling` 只在折线点数远大于像素时有意义（5.5 起增加 `min-max`，用来留下极值）。官方说明是默认关闭：关闭时全部绘制。

| 取值 | 保留什么 | 丢掉什么 |
|------|----------|----------|
| `'lttb'` | 视觉上的折线形态 | 不一定是数学极值 |
| `'min-max'` | 每个像素桶里的最小和最大 | 桶内的中间过程 |
| `'average'` / `'sum'` / `'max'` / `'min'` | 桶内一个统计量 | 其余点 |

采样历史上在含 `NaN`、使用 `encode` 时算错过轴范围，这些是库已经修过的缺陷。业务侧仍然不要把采样结果当成可导出的原始数据。tooltip 若必须展示原值，数据要另存，不能从采样后的图形反推。

---

## 5. 卡顿、空白、内存涨

这些现象经常被当成「配置写错」，根因是数据量和生命周期。

| 现象 | 库提供的手段 | 注意 |
|------|----------------|------|
| 散点/柱上万，悬停和首次绘制卡死 | `large: true`（散点默认阈值 `largeThreshold: 2000`） | 大数据模式会关掉部分样式和动画能力 |
| 首屏长时间白屏后一次性弹出 | `progressive` + `progressiveThreshold` 分片 | 分片过程中的中间帧不是最终图 |
| 折线拖动 dataZoom 掉帧 | `sampling: 'lttb'` 或 `'min-max'`，`showSymbol: false` | 见上一节的精度损失 |
| 百万级地理数据 | `appendData` 追加，已画的图形不清空 | 追加期间不要穿插会清空系列的 `notMerge` |
| 窗口一拉就糊、点击位置偏移 | 容器尺寸变了必须 `resize()` | 见第 6 节。官方接口是 `resize({ width, height })`，没有 `resize(w, h)` 这种签名 |
| 路由切换后内存只升不降 | 容器销毁时 `dispose()`，再把引用置空 | 官方手册：节点被移除后实例已失效，重新挂上 DOM 也要重新 `init` |
| 图表「不见了」但容器还在 | Tab 用 `display: none` 卸掉了节点，或实例已 `dispose` | 隐藏用 `v-show` 时在再次显示后 `resize`；真正移除节点则 `dispose` + 重新 `init` |

`animation: false` 适合秒级刷新的监控图。它和 `animationThreshold` 的差别：阈值是库按图形数量自动关；`animation: false` 是业务强制关，包括数据量很小的时候。

---

## 6. 容器、框架、样式（option 解决不了）

### 6.1 图是空白的

官方 FAQ 的检查顺序：

1. `echarts.js` 是否加载成功，全局或模块里的 `echarts` 是否存在  
2. `init` 时容器是否已经有宽和高  

高度链断了是最常见的原因：子元素 `height: 100%`，父元素高度是 `auto`。初始化前容器是 `display: none`（Tab、弹窗、`v-if` 尚未挂上）时，读到的宽高是 0，之后即使显示出来也不会自动补画。

处理：

- 容器可见且布局完成后再 `init`
- 或 `init(dom, theme, { width: 600, height: 400 })` 显式给尺寸，显示后再 `resize()`
- 浏览器窗口变化听 `window.resize`；**JS/CSS 改容器大小不会触发 window resize**。官方手册要求这种场景用 `ResizeObserver`
- 弹窗打开、Tab 切换、`keep-alive` 的 `onActivated` 里补一次 `resize`

### 6.2 容器销毁

官方手册：多个 Tab 若在切走时把容器从 DOM 移除，切回来图会没掉，因为实例绑定的节点已经不是现在这颗。节点移除时 `dispose`，加回来再 `init`。漏掉 `dispose` 会泄漏 Canvas、事件和定时器。

`dispose` 之后的实例不能再用。业务缓存的是「容器 + 重新 init」，不是已销毁的实例。

### 6.3 Vue / React 把实例做成响应式

官方 FAQ 原文级别的结论：

- Vue 3：不要用 `reactive` / `ref` 包住 ECharts 实例  
- Vue 2：不要把实例放进 `data()`，也不要 `Vue.observable`  
- 原因：实例被深度代理后，内部属性访问异常，图会白、会错，还会因为深度监听显著变慢  
- 做法：普通变量，或 `shallowRef` / `markRaw`

option 对象可以是响应式的；**实例不行**。`setOption` 之后若把同一个响应式 option 再深度修改，还可能在渲染过程中触发意外更新。监控类页面复制一份纯对象再传入。

### 6.4 CSS 造成的错位和裁切

| 现象 | 根因 | 处理 |
|------|------|------|
| tooltip 被卡片切掉 | 祖先 `overflow: hidden` | 第 2.4 节的 `appendTo` / `appendToBody` |
| 鼠标和高亮柱对不齐 | 容器尺寸和画布尺寸不一致，漏了 `resize` | 先量 `getWidth()/getHeight()` 是否等于容器布局尺寸 |
| 整页 `zoom` 或祖先 `transform: scale` 后点击偏移 | 事件坐标和画布像素不一致 | 不要缩放图表的祖先节点；缩放比例变化后重新 `resize` 或重新 `init` |
| 高分屏发糊 | `init` 时写死了错误的 `devicePixelRatio` | 使用默认值（跟随 `window.devicePixelRatio`）。只在测试要固定截图时再覆盖 |
| Canvas 超大（约 18000px 以上）裁切异常 | 浏览器对 Canvas 尺寸有上限，库修过 Chromium 上的 clip 问题 | 超宽图改 `dataZoom`，不要把整条时间轴画进一张无限宽画布 |

### 6.5 渲染器选错带来的「异常」

| | Canvas（默认） | SVG |
|--|----------------|-----|
| 适合 | 大数据、频繁更新 | 图形少、需要 DOM 检索、导出矢量 |
| 常见问题 | 文字缩放发虚、单元素不好抓 | 上万个节点时布局和内存更差 |
| tooltip | HTML 浮层或 `richText` | HTML 浮层 |

初始化：`echarts.init(dom, null, { renderer: 'canvas' })`。中途切换渲染器等于换一套实现，要 `dispose` 后重开，不能只 `setOption`。

---

## 7. 按现象速查

| 现象 | 先看 |
|------|------|
| 整张图空白 | 容器宽高、是否在 `display: none` 时 `init`、脚本是否加载、实例是否被 `reactive` |
| 只有坐标轴没有系列 | `dataset`/`encode` 维度名、数据全是 `null`、图例被关掉、`visualMap` 的 `outOfRange` 把颜色设成透明 |
| Y 轴文字被切 | 5.x：`grid.containLabel`；6.x：默认 `outerBounds`，仍不够就加 `left` 或 `overflow: 'truncate'` |
| X 轴类目重叠 | `hideOverlap` / `rotate` / `interval` / 横向柱 / `dataZoom` |
| 图例压住柱子 | `legend.type: 'scroll'` + 加大 `grid.top` 或把图例放底部 |
| 柱顶数字叠在一起 | `labelLayout.hideOverlap` 或 `label.position: 'inside'` |
| 饼图标签飞出容器 | 缩小半径、设置 `series.left/right/top/bottom`、`minShowLabelAngle` |
| tooltip 被切或被盖 | `confine`、`appendTo` / `appendToBody`、弹窗内不要挂到 `body` |
| 轴指示器文字在边缘消失 | 加大 `grid` 边距（Canvas 文字，`appendToBody` 无效） |
| 折线中间断一口 | 数据里有 `null`/`'-'`，且 `connectNulls` 为 `false`（默认） |
| 折线两端缩进 | 类目轴 `boundaryGap: true`（默认）。折线改 `false` |
| 柱状图波动看不出来 | 数值都远离 0。确认业务允许后开 `scale: true` |
| 刷新后旧系列还在 | `replaceMerge: ['series']` 或稳定 `id` |
| 缩放后 tooltip 数值串行 | `filterMode: 'none'`，或 formatter 使用原始下标；6.1 注意 `valueFormatter` 参数变更 |
| 拉窗口后点击错位 | `ResizeObserver` → `resize()` |
| 切 Tab 图没了 | 节点被移除：`dispose` + 再 `init`。节点只是隐藏：显示后 `resize` |
| 页面越用越卡 | 离开页面 `dispose`；大数据开 `large` / `sampling` / 关动画 |
| 地图省名重叠 | 改 GeoJSON 的 `cp`，或 `labelLayout.hideOverlap` 只做隐藏 |

---

## 8. 经 MCP 校验的防护 option

下面三段都由本机 ECharts MCP 以 `outputType: "option"` 返回。说明这些字段组合能被库接受。

### 8.1 长类目、双系列标签、图例与 tooltip

针对：类目重叠、标签重叠、图例占位、浮层被父容器裁切。

```js
{
  legend: { type: 'scroll', top: 28, data: ['本期', '同比'] },
  grid: { top: 72, left: 16, right: 16, bottom: 16, containLabel: true },
  tooltip: { trigger: 'axis', confine: true, appendToBody: true },
  xAxis: {
    type: 'category',
    data: ['北京市朝阳区', '上海市浦东新区', '广州市天河区', '深圳市南山区'],
    axisLabel: {
      interval: 0,
      rotate: 30,
      hideOverlap: true,
      width: 72,
      overflow: 'truncate'
    }
  },
  yAxis: { type: 'value', axisLabel: { hideOverlap: true } },
  series: [
    {
      name: '本期',
      type: 'bar',
      data: [120, 200, 150, 80],
      label: { show: true, position: 'top' },
      labelLayout: { hideOverlap: true }
    },
    {
      name: '同比',
      type: 'bar',
      data: [100, 180, 160, 90],
      label: { show: true, position: 'top' },
      labelLayout: { hideOverlap: true }
    }
  ]
}
```

6.x 项目把 `grid.containLabel: true` 换成对 `outerBounds` 的显式声明即可，不要两套防溢出策略各写一套魔法数。

弹窗内把 `appendToBody: true` 换成 `appendTo` 指向弹窗根节点。

### 8.2 空值断开、窄区间、缩放不改下标

针对：缺失被连线、波动被压扁、dataZoom 过滤后索引错位、点太密。

```js
{
  grid: { left: 48, right: 24, top: 48, bottom: 56 },
  tooltip: { trigger: 'axis', confine: true },
  dataZoom: [
    { type: 'inside', filterMode: 'none' },
    { type: 'slider', filterMode: 'none', bottom: 8 }
  ],
  xAxis: { type: 'category', data: ['1', '2', '3', '4', '5', '6', '7', '8'] },
  yAxis: { type: 'value', scale: true, boundaryGap: ['10%', '10%'] },
  series: [{
    type: 'line',
    name: '指标',
    sampling: 'lttb',
    showSymbol: false,
    connectNulls: false,
    clip: true,
    progressive: 400,
    progressiveThreshold: 3000,
    data: [10, 12, null, 11, 40, 39, 41, 38]
  }]
}
```

`data` 里的 `null` 会留下断口。这是故意的。业务确认可以插值再改 `connectNulls: true`。

`scale: true` 会让 Y 轴不从 0 起。这段 option 是折线，不用 0 基线；若改成柱状图，先确认产品接受「柱子悬空」。

### 8.3 MCP 默认 option 里已经避开的坑

| 工具默认 | 避开的异常 |
|----------|------------|
| 折线 `connectNulls: false` | 不把空点连成趋势 |
| 折线类目轴 `boundaryGap: false` | 线画到首尾类目，避免两端缩进 |
| 折线 `tooltip.trigger: 'axis'` | 点很密时不必精确命中某个 symbol |
| 柱状图不改 `boundaryGap` | 沿用类目轴默认留白，降低柱子贴边被裁的概率 |
| 饼图不写 `avoidLabelOverlap` | 使用库默认 `true`，引导线标签自行让位 |
| 饼图 `tooltip.trigger: 'item'` | 按扇区取值，不用轴触发 |

这些默认值是生成器的选择，和库默认值大部分一致；**折线的 `boundaryGap: false` 是生成器覆盖了类目轴默认的 `true`**，专门避免折线缩进。

---

## 9. 配置会换来一种新异常

面试收束可以用这张表：每开一个「修复」开关，说清它破坏了什么。

| 打开 | 消掉 | 换来 |
|------|------|------|
| `yAxis.scale: true` | 窄区间被压扁 | 柱状图失去 0 基线 |
| `connectNulls: true` | 折线断口 | 缺失变成假走势 |
| `sampling` | 点太密卡顿 | 像素桶内的点被丢掉 |
| `tooltip.confine: true` | 浮层画出容器被切 | 长文案贴边拥挤 |
| `appendToBody: true` | 摆脱祖先 `overflow` | 弹窗层级错乱、右下角可能撑出滚动条 |
| `labelLayout.hideOverlap` | 文字叠字 | 部分类目没有数字 |
| `containLabel` / `outerBounds` | 轴文字被切 | 绘图区变小 |
| `notMerge: true` | 旧系列残留 | 缩放位置、图例勾选被重置 |
| `barMinHeight` | 极小柱看不见 | 柱高不再正比于数值 |
| `dataZoom.filterMode: 'filter'` | 轴范围紧贴窗口内数据 | `dataIndex` 和原数组错位 |
| `clip: false` | 端点符号被切掉 | 图形冲出格子，压到轴标签 |
| `animation: false` | 刷新掉帧 | 没有过渡，像没更新 |

---

## 参考

- [官方 FAQ](https://echarts.apache.org/zh/faq.html)：轴标签空间、`onZero`、首尾标签、图例遮挡、误开 `stack`、图不显示、Vue 响应式实例  
- [图表容器及大小](https://echarts.apache.org/handbook/zh/concepts/chart-size/)：`init` 时的宽高、`resize({ width, height })`、`ResizeObserver`、销毁后 `dispose`  
- [数据过渡动画](https://echarts.apache.org/handbook/zh/how-to/animation/transition/)：`animationThreshold` 默认 2000  
- [5.5 版本说明](https://echarts.apache.org/handbook/zh/basics/release-note/5-5-0/)：`sampling: 'min-max'`、`tooltip.appendTo` 所在代际的配套能力  
- [PR #21059](https://github.com/apache/echarts/pull/21059)：6.0 默认防止轴标签和轴名溢出画布，`containLabel` 转为 `outerBounds`  
- [6.1 Release Note](https://github.com/apache/echarts/releases)：`containShape`、对数轴剔除非正值、`valueFormatter` 改为原始下标、`startValue` 与 `min` 脱钩  
- [Issue #18760](https://github.com/apache/echarts/issues/18760)：`axisPointer.label` 超出画布被裁切，`confine` / `appendToBody` 覆盖不到 Canvas 文字  
- 本机 MCP：`generate_echarts`、`generate_line_chart`、`generate_bar_chart`、`generate_pie_chart`（`outputType: "option"`）
