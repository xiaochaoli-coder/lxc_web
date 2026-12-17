<script setup lang="ts">
import type { Icon } from '@valulu/svg-library'
import type { IconFixedColor } from '@/components/SvgIcon/types.ts'
import SvgIconLib from '@valulu/svg-library'
import Color from 'color'
import { useAppStore } from '@/stores/app.ts'

interface Props {
  icon: Icon
  size?: string | number // 仅支持 px
  color?: string // 原生 svg 渲染仅支持单色变动，故不支持 IconColor 类型
  fixedColor?: IconFixedColor
  type?: 'fill' | 'stroke'
}

const props = withDefaults(defineProps<Props>(), {
  size: 24, // 仅支持 px
  fixedColor: true,
  type: 'fill'
})

const appStore = useAppStore()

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

const iconPreset = computed(() => {
  const icon = SvgIconLib.icons[props.icon] ?? ['']
  const presetList: Array<any> = JSON.parse(JSON.stringify(icon)) || ['']
  return {
    icon: presetList.shift()
  } as {
    icon: string
  }
})

const svgRaw = computed(() => {
  const { icon } = iconPreset.value
  return icon
    .replace(/width="\d*"/, `width="${props.size}"`)
    .replace(/height="\d*"/, `height="${props.size}"`)
    .replace(props.type === 'fill' ? /fill="([^"]*)"/g : /stroke="([^"]*)"/g, (match, color) => {
      if (fixedColors.value.includes(color)) return match
      else return props.type === 'fill' ? 'fill="currentColor"' : 'stroke="currentColor"'
    })
})

const style = computed(() => {
  const result: any = {
    lineHeight: '0'
  }
  if (props.color) {
    result.color = props.color
  }
  return result
})
</script>

<template>
  <span :style="style" class="native-svg-icon" v-html="svgRaw" />
</template>

<style scoped lang="less">

</style>
