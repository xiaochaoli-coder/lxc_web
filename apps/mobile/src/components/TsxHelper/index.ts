/**
 * @file TsxHelper/index.ts
 * @description 使用 Jsx / Tsx 时，<view>、<text> 和 <image> 等 Uni 原生标签无法被正确编译，需从此处导入组件
 */
import RichText from './RichText.vue'
import Text from './Text.vue'
import View from './View.vue'

export {
  RichText as UniRichText,
  Text as UniText,
  View as UniView
}
