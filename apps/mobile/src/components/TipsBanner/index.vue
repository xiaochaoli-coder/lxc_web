<script setup lang="ts">
import type { TipsBannerProps } from './types'
import type { Icon } from '@/components/SvgIcon/types'
import { useAppStore } from '@/stores/app'

const props = withDefaults(defineProps<TipsBannerProps>(), {
  type: 'warning'
})

const appStore = useAppStore()

interface TypeConfig {
  icon: Icon
  iconColor: string
  backgroundColor: string
}

const typeConfig = computed<TypeConfig>(() => {
  switch (props.type) {
    case 'success':
      return {
        icon: 'CheckCircle',
        iconColor: appStore.semanticColor.state.success['500'],
        backgroundColor: 'var(--v-state-success-50)'
      }
    case 'error':
      return {
        icon: 'WarningCircle',
        iconColor: appStore.semanticColor.state.error['500'],
        backgroundColor: 'var(--v-state-error-50)'
      }
    case 'default':
      return {
        icon: 'WarningCircle',
        iconColor: appStore.semanticColor.icon['brand-1'],
        backgroundColor: 'var(--v-bg-brand-1-light)'
      }
    default:
      return {
        icon: 'WarningTriangle',
        iconColor: appStore.semanticColor.state.warning['500'],
        backgroundColor: 'var(--v-state-warning-50)'
      }
  }
})
</script>

<template>
  <view
    class="tips-banner flex gap-6rpx items-center p-16rpx"
    :style="{ backgroundColor: typeConfig.backgroundColor }"
  >
    <view class="tips-banner__icon">
      <v-svg-icon
        :icon="typeConfig.icon"
        :fixed-color="false"
        :color="typeConfig.iconColor"
        size="48rpx"
      />
    </view>
    
    <view class="tips-banner__content">
      <p class="text-caption-1b color-text-950">
        {{ title }}
      </p>
      <p v-if="desc" class="text-caption-2 color-text-500">
        {{ desc }}
      </p>
    </view>
  </view>
</template>
