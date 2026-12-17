<script setup lang="ts">
import { useThrottleFn } from '@vueuse/core'
import { useAppStore } from '@/stores/app'
import { $t } from '@/utils'
import { isApp } from '@/utils/platform'

defineOptions({ name: 'DarkButton' })

const appStore = useAppStore()

async function toggleH5Theme(event: any) {
  const { x, y } = event.detail
  const endRadius = Math.hypot(
    Math.max(x, innerWidth - x),
    Math.max(y, innerHeight - y)
  )

  // 兼容性处理
  if (!document.startViewTransition) {
    appStore.toggleDark()
    return
  }
  const transition = document.startViewTransition(async () => {
    appStore.toggleDark()
  })

  await transition.ready

  const clipPath = [
    `circle(0px at ${x}px ${y}px)`,
    `circle(${endRadius}px at ${x}px ${y}px)`
  ]

  document.documentElement.animate(
    {
      clipPath: appStore.isDark ? [...clipPath].reverse() : clipPath
    },
    {
      duration: 300,
      fill: 'both',
      easing: 'ease-in',
      pseudoElement: appStore.isDark
        ? '::view-transition-old(root)'
        : '::view-transition-new(root)'
    }
  )
}

const toggleTheme = useThrottleFn((event: any) => {
  // #ifdef H5
  toggleH5Theme(event)
  // #endif

  // #ifndef H5
  appStore.toggleDark()
  // #endif
}, isApp ? 600 : 300)
</script>

<template>
  <view class="cursor-pointer" @click="toggleTheme">
    <slot :is-dark="appStore.isDark">
      {{ appStore.isDark ? $t('layout.lightMode') : $t('layout.darkMode') }}
    </slot>
  </view>
</template>

<style lang="less">

</style>
