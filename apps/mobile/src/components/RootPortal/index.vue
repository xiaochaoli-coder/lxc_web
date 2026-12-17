<script setup lang="ts">
import { ThemeType } from '@valulu/enums'
import { themeVars } from '@/configs/wot'
import { useAppStore } from '@/stores/app'

const appStore = useAppStore()

const themeString = computed(() => {
  return appStore.isDark ? ThemeType.DARK : ThemeType.LIGHT
})
</script>

<template>
  <view>
    <wd-root-portal>
      <wd-config-provider class="value-scan wd-config-provider" :class="themeString" :theme="themeString" :theme-vars="themeVars">
        <slot />
      </wd-config-provider>
    </wd-root-portal>
  </view>
</template>

<style lang="scss" scoped></style>
