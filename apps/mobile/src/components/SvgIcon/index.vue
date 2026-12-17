<script setup lang="ts">
import type { Icon } from '@valulu/svg-library'
import type { IconColor, IconFixedColor } from '@/components/SvgIcon/types'
import SvgIconLib from '@valulu/svg-library'
import Color from 'color'
import { useAppStore } from '@/stores/app'

defineOptions({ name: 'SvgIcon' })

const props = withDefaults(defineProps<Props>(), {
  size: 32,
  fixedColor: true,
  spin: false
})

interface Props {
  icon: Icon
  color?: IconColor
  fixedColor?: IconFixedColor
  size?: string | number
  width?: string | number // 非正方形 svg 使用
  spin?: boolean
}

const appStore = useAppStore()

const iconPreset = computed(() => {
  const icon = SvgIconLib.icons[props.icon] ?? ['']
  const presetList: Array<any> = JSON.parse(JSON.stringify(icon)) || ['']
  return {
    icon: presetList.shift(),
    colors: presetList.map((index: number) => SvgIconLib.colorPalette[index])
  } as {
    icon: string
    colors: Array<string>
  }
})

const fixedColors = computed(() => {
  if (props.fixedColor === true) {
    return [Color(appStore.semanticColor.icon['brand-1']!).hex()]
  } else if (typeof props.fixedColor === 'string') {
    return [props.fixedColor]
  } else if (Array.isArray(props.fixedColor)) {
    return [...props.fixedColor]
  } else {
    return []
  }
})

const colorMap = computed(() => {
  const { colors: presetColors } = iconPreset.value
  const map = (function (): Map<string, string> {
    if (Array.isArray(props.color) && props.color.length !== presetColors.length) {
      console.warn('批量修改颜色未对应，原色：', presetColors)
      return new Map()
    } else if (Array.isArray(props.color)) {
      // 颜色逐一替换
      return new Map(props.color.map((v, i) => [presetColors[i], v]))
    } else if (typeof props.color === 'string') {
      // 颜色全部替换
      return new Map(presetColors.map(v => [v, props.color as string]))
    } else if (typeof props.color === 'object') {
      // 键值对替换颜色
      return new Map(Object.entries(props.color))
    } else {
      // 类型错误
      return new Map()
    }
  })()
  fixedColors.value.map(v => {
    map.delete(v)
  })
  return map
})

const svgRaw = computed(() => {
  const { icon, colors: presetColors } = iconPreset.value
  const regExp = new RegExp(`${presetColors.join('|')}`, 'g')
  return icon.replace(regExp, match => colorMap.value.has(match) ? colorMap.value.get(match)! : match)
})

const svgDataUrl = computed(() => {
  return `data:image/svg+xml,${encodeURIComponent(svgRaw.value)}`
})

const style = computed(() => {
  const isNumber = (str: string | number) => typeof str === 'number' || /^\d*$/.test(str)
  if (!props.width) {
    if (isNumber(props.size)) {
      return {
        width: `${props.size}rpx`,
        height: `${props.size}rpx`
      }
    } else {
      return {
        width: props.size,
        height: props.size
      }
    }
  } else {
    if (isNumber(props.width)) {
      return {
        width: `${props.width}rpx`
      }
    } else {
      return {
        width: props.width
      }
    }
  }
})
</script>

<template>
  <image
    class="svg-icon"
    :class="[{ 'svg-icon--spinning': props.spin }]"
    :src="svgDataUrl"
    :style="style"
    :mode="props.width ? `widthFix` : void 0"
    v-bind="$attrs"
  />
</template>

<style scoped>
.svg-icon {
  transform-origin: center;
}

.svg-icon--spinning {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}
</style>
