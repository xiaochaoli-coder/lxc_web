<script setup lang="ts">
import { useTrackingStore } from '@/stores/tracking'
import { $t } from '@/utils'
import I18nT from './I18nT.vue'

interface Props {
  rest?: number
}

const props = withDefaults(defineProps<Props>(), {})

const emit = defineEmits<{
  route: []
}>()

const router = useRouter()

function handleToVIP() {
  router.push('/pages/vip/index')
  emit('route')
}

const MAX = 3

const trackingStore = useTrackingStore()

const rest = computed(() => typeof props.rest === 'undefined' ? MAX - trackingStore.data.filter((v: any) => v.dayTracking).length : props.rest)
</script>

<template>
  <view class="tip">
    <view class="text-caption-2 color-text-950">
      {{ $t('common.trackingTip1', { max: 3 }) }}
      <I18nT keypath="common.trackingTip2">
        <template #remain>
          <text :class="rest < 0 ? 'color-state-error-500' : 'color-state-brand-1-500'">
            {{ rest }}
          </text>
        </template>
      </I18nT>
    </view>
    <wd-button size="small" class="flex-shrink-0" theme="primary" @click="handleToVIP">
      {{ $t('vip.upgradeToPro') }}
    </wd-button>
  </view>
</template>

<style scoped lang="less">
.tip {
  background: var(--v-alpha-primary);
  padding: 16rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 32rpx;
}
</style>
