/**
 * 替换富文本中的颜色值，border相关样式替换为var(--v-border-200)，a标签color替换为var(--v-text-brand-1)
 * @param html 富文本HTML字符串
 * @returns 替换后的HTML字符串
 */
export function replaceColorsWithUnset(html: string): string {
  if (!html) return ''

  // 1. 处理a标签的color样式 - 替换为var(--v-text-brand-1)
  let result = html

  // 处理a标签的color属性
  result = result.replace(/<a[^>]*color="([^"]+)"[^>]*>/gi, (match, colorValue) => {
    return match.replace(/color="[^"]+"/gi, 'color="var(--v-text-brand-1)"')
  })

  // 处理a标签的style属性中的color
  result = result.replace(/<a[^>]*style="([^"]*color[^"]*)"[^>]*>/gi, (match, styleValue) => {
    // 替换style中的color属性
    const newStyle = styleValue.replace(/color\s*:\s*([^;]+);?/gi, 'color: var(--v-text-brand-1);')
    return match.replace(styleValue, newStyle)
  })

  // 处理单独的a标签样式（不在a标签内但针对a标签的样式）
  result = result.replace(/a\s*\{[^}]*color\s*:\s*([^;]+)[^}]*\}/gi, (match) => {
    return match.replace(/color\s*:\s*([^;]+);?/gi, 'color: var(--v-text-brand-1);')
  })

  // 2. 处理border相关的样式 - 替换为var(--v-border-200)
  // 匹配border相关的颜色属性
  const borderColorProperties = [
    'border-color',
    'border-top-color',
    'border-right-color',
    'border-bottom-color',
    'border-left-color',
    'border-block-color',
    'border-inline-color',
    'border-block-start-color',
    'border-block-end-color',
    'border-inline-start-color',
    'border-inline-end-color'
  ]

  borderColorProperties.forEach(property => {
    // 匹配属性名和颜色值
    const regex = new RegExp(`${property}\s*:\s*([^;]+);?`, 'gi')
    result = result.replace(regex, (match, colorValue) => {
      // 检查颜色值是否包含颜色格式
      if (isColorValue(colorValue)) {
        return `${property}: var(--v-border-200);`
      }
      return match
    })
  })

  // 处理复合border属性（border: 1px solid #000;）
  result = result.replace(/border\s*:\s*([^;]+);?/gi, (match, borderValue) => {
    // 解析border值，提取各个部分
    const parts: Array<string> = borderValue.trim().split(/\s+/)
    const newParts = parts.map(part => {
      // 如果当前部分是颜色值，替换为var(--v-border-200)
      if (isColorValue(part)) {
        return 'var(--v-border-200)'
      }
      return part
    })

    // 如果颜色值被替换了，返回新的border值
    if (newParts.join(' ') !== parts.join(' ')) {
      return `border: ${newParts.join(' ')};`
    }

    return match
  })

  // 处理其他复合border属性
  const compoundBorderProperties = [
    'border-top',
    'border-right',
    'border-bottom',
    'border-left',
    'border-block',
    'border-inline',
    'border-block-start',
    'border-block-end',
    'border-inline-start',
    'border-inline-end'
  ]

  compoundBorderProperties.forEach(property => {
    result = result.replace(new RegExp(`${property}\s*:\s*([^;]+);?`, 'gi'), (match, borderValue) => {
      const parts: Array<string> = borderValue.trim().split(/\s+/)
      const newParts = parts.map(part => {
        if (isColorValue(part)) {
          return 'var(--v-border-200)'
        }
        return part
      })

      if (newParts.join(' ') !== parts.join(' ')) {
        return `${property}: ${newParts.join(' ')};`
      }

      return match
    })
  })

  // 3. 替换font标签的color属性
  result = result.replace(/<font[^>]*color="([^"]+)"[^>]*>/gi, (match, colorValue) => {
    return match.replace(/color="[^"]+"/gi, 'color="unset"')
  })

  // 4. 替换十六进制颜色值 (#ffffff, #fff)
  result = result.replace(/#([a-fA-F0-9]{6}|[a-fA-F0-9]{3})\b/gi, 'unset')

  // 5. 替换RGB颜色值 (rgb(255, 255, 255))
  result = result.replace(/rgb\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*\)/gi, 'unset')

  // 6. 替换RGBA颜色值 (rgba(255, 255, 255, 0.5))
  result = result.replace(/rgba\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*[\d.]+\)/gi, 'unset')

  // 7. 替换HSL颜色值 (hsl(0, 100%, 50%))
  result = result.replace(/hsl\(\s*\d{1,3}\s*,\s*\d{1,3}%\s*,\s*\d{1,3}%\)/gi, 'unset')

  // 8. 替换HSLA颜色值 (hsla(0, 100%, 50%, 0.5))
  result = result.replace(/hsla\(\s*\d{1,3}\s*,\s*\d{1,3}%\s*,\s*\d{1,3}%\s*,\s*[\d.]+\)/gi, 'unset')

  // 9. 替换颜色关键字 (red, blue, green等)
  const colorKeywords = [
    'red', 'blue', 'green', 'black', 'white', 'gray', 'grey', 'yellow', 'orange',
    'purple', 'pink', 'brown', 'cyan', 'magenta', 'lime', 'maroon', 'navy',
    'olive', 'teal', 'silver', 'aqua', 'fuchsia', 'coral', 'gold', 'indigo',
    'khaki', 'lavender', 'violet', 'beige', 'crimson', 'darkblue', 'darkcyan',
    'darkgray', 'darkgrey', 'darkgreen', 'darkkhaki', 'darkmagenta', 'darkolivegreen',
    'darkorange', 'darkorchid', 'darkred', 'darksalmon', 'darkseagreen', 'darkslateblue',
    'darkslategray', 'darkslategrey', 'darkturquoise', 'darkviolet', 'deeppink',
    'deepskyblue', 'dimgray', 'dimgrey', 'dodgerblue', 'firebrick', 'forestgreen',
    'gainsboro', 'ghostwhite', 'goldenrod', 'greenyellow', 'honeydew', 'hotpink',
    'indianred', 'ivory', 'lavenderblush', 'lawngreen', 'lemonchiffon', 'lightblue',
    'lightcoral', 'lightcyan', 'lightgoldenrodyellow', 'lightgray', 'lightgrey',
    'lightgreen', 'lightpink', 'lightsalmon', 'lightseagreen', 'lightskyblue',
    'lightslategray', 'lightslategrey', 'lightsteelblue', 'lightyellow', 'linen',
    'mediumaquamarine', 'mediumblue', 'mediumorchid', 'mediumpurple', 'mediumseagreen',
    'mediumslateblue', 'mediumspringgreen', 'mediumturquoise', 'mediumvioletred',
    'midnightblue', 'mintcream', 'mistyrose', 'moccasin', 'navajowhite', 'oldlace',
    'olivedrab', 'orangered', 'orchid', 'palegoldenrod', 'palegreen', 'paleturquoise',
    'palevioletred', 'papayawhip', 'peachpuff', 'peru', 'plum', 'powderblue',
    'rosybrown', 'royalblue', 'saddlebrown', 'salmon', 'sandybrown', 'seagreen',
    'seashell', 'sienna', 'skyblue', 'slateblue', 'slategray', 'slategrey',
    'snow', 'springgreen', 'steelblue', 'tan', 'thistle', 'tomato', 'turquoise',
    'wheat', 'whitesmoke', 'yellowgreen'
  ]

  colorKeywords.forEach(keyword => {
    const regex = new RegExp(`\\b${keyword}\\b`, 'gi')
    result = result.replace(regex, 'unset')
  })

  return result
}

/**
 * 判断是否为颜色值
 * @param value 要检查的值
 * @returns 是否为颜色值
 */
function isColorValue(value: string): boolean {
  if (!value) return false

  const trimmedValue = value.trim()

  // 检查十六进制颜色
  if (/^#([a-fA-F0-9]{6}|[a-fA-F0-9]{3})$/.test(trimmedValue)) return true

  // 检查RGB颜色
  if (/^rgb\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*\)$/.test(trimmedValue)) return true

  // 检查RGBA颜色
  if (/^rgba\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*[\d.]+\)$/.test(trimmedValue)) return true

  // 检查HSL颜色
  if (/^hsl\(\s*\d{1,3}\s*,\s*\d{1,3}%\s*,\s*\d{1,3}%\)$/.test(trimmedValue)) return true

  // 检查HSLA颜色
  if (/^hsla\(\s*\d{1,3}\s*,\s*\d{1,3}%\s*,\s*\d{1,3}%\s*,\s*[\d.]+\)$/.test(trimmedValue)) return true

  // 检查颜色关键字
  const colorKeywords = [
    'red', 'blue', 'green', 'black', 'white', 'gray', 'grey', 'yellow', 'orange',
    'purple', 'pink', 'brown', 'cyan', 'magenta', 'lime', 'maroon', 'navy',
    'olive', 'teal', 'silver', 'aqua', 'fuchsia', 'coral', 'gold', 'indigo',
    'khaki', 'lavender', 'violet', 'beige', 'crimson', 'darkblue', 'darkcyan',
    'darkgray', 'darkgrey', 'darkgreen', 'darkkhaki', 'darkmagenta', 'darkolivegreen',
    'darkorange', 'darkorchid', 'darkred', 'darksalmon', 'darkseagreen', 'darkslateblue',
    'darkslategray', 'darkslategrey', 'darkturquoise', 'darkviolet', 'deeppink',
    'deepskyblue', 'dimgray', 'dimgrey', 'dodgerblue', 'firebrick', 'forestgreen',
    'gainsboro', 'ghostwhite', 'goldenrod', 'greenyellow', 'honeydew', 'hotpink',
    'indianred', 'ivory', 'lavenderblush', 'lawngreen', 'lemonchiffon', 'lightblue',
    'lightcoral', 'lightcyan', 'lightgoldenrodyellow', 'lightgray', 'lightgrey',
    'lightgreen', 'lightpink', 'lightsalmon', 'lightseagreen', 'lightskyblue',
    'lightslategray', 'lightslategrey', 'lightsteelblue', 'lightyellow', 'linen',
    'mediumaquamarine', 'mediumblue', 'mediumorchid', 'mediumpurple', 'mediumseagreen',
    'mediumslateblue', 'mediumspringgreen', 'mediumturquoise', 'mediumvioletred',
    'midnightblue', 'mintcream', 'mistyrose', 'moccasin', 'navajowhite', 'oldlace',
    'olivedrab', 'orangered', 'orchid', 'palegoldenrod', 'palegreen', 'paleturquoise',
    'palevioletred', 'papayawhip', 'peachpuff', 'peru', 'plum', 'powderblue',
    'rosybrown', 'royalblue', 'saddlebrown', 'salmon', 'sandybrown', 'seagreen',
    'seashell', 'sienna', 'skyblue', 'slateblue', 'slategray', 'slategrey',
    'snow', 'springgreen', 'steelblue', 'tan', 'thistle', 'tomato', 'turquoise',
    'wheat', 'whitesmoke', 'yellowgreen'
  ]

  return colorKeywords.includes(trimmedValue.toLowerCase())
}
