export function getDataZoomSlider(data?: any[]) {
  const start = data ? ((data.length - 30) / data.length) * 100 : 0
  return {
    type: 'slider',
    left: '3%',
    right: '5%',
    bottom: '5%',
    start,
    end: 100,
    // height: 10, // 组件高度
    // borderColor: theme.theme.value.colorPrimaryBg, // 组件边框颜色
    // backgroundColor: theme.theme.value.colorPrimaryBg, // 组件背景颜色
    // fillerColor: theme.getRgbaTheme('colorPrimary', 0.7), // 框选区域颜色
    // handleIcon: 'image://' + new URL(`@/assets/images/common/datazoom-bar.svg`, import.meta.url).href, // 缩放手柄icon形状
    handleSize: 16, // 手柄尺寸，也可以是像素大小
    // showDataShadow: false, // 缩略阴影数据趋势是否显示
    // moveHandleStyle: { opacity: 0.2 }, // 横向滑块透明度为0
    moveHandleSize: 12,
    minValueSpan: 1, // 最小显示跨度
    throttle: 150 // 动画刷新的频率，默认为100，但在默认频率下，快速拖动大量数据可能会造成折线连接错误，可牺牲一点流畅度
    // filterMode: 'empty'
  }
}

export function getDataZoomInside(data?: any[]) {
  const start = data ? ((data.length - 30) / data.length) * 100 : 0
  return {
    type: 'inside',
    start,
    end: 100
  }
}
