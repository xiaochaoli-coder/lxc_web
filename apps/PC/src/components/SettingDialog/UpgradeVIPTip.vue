<script setup lang="ts">
import { useTrackingStore } from '@/stores/tracking.ts'
import { $t } from '@/utils'

interface Props {
  rest?: number
}

const props = withDefaults(defineProps<Props>(), {})

const emit = defineEmits<{
  route: []
}>()

const router = useRouter()

function handleToVIP() {
  router.push({ name: 'VIP' })
  emit('route')
}

const MAX = 3

const trackingStore = useTrackingStore()

const rest = computed(() => typeof props.rest === 'undefined' ? MAX - trackingStore.data.filter((v: any) => v.dayTracking).length : props.rest)
</script>

<template>
  <div class="tip">
    <div class="text-caption-2 color-text-950">
      <div>
        {{ $t('common.trackingTip1', { max: 3 }) }}
      </div>
      <i18n-t keypath="common.trackingTip2">
        <template #remain>
          <span :class="rest < 0 ? 'color-state-error-500' : 'color-state-brand-1-500'">{{ rest }}</span>
        </template>
      </i18n-t>
    </div>
    <t-button size="small" class="flex-shrink-0" theme="primary" @click="handleToVIP">
      {{ $t('vip.upgradeToPro') }}
    </t-button>
  </div>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.less';

.tip {
  background: var(--v-alpha-primary);
  padding: 8px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}
</style>
