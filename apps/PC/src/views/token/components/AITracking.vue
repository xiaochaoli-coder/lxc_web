<script setup lang="ts">
import AITracking from '@/layouts/components/Notification/AITracking.vue'

import * as InjectionKeys from '../injectionKeys'

const coinInfo = inject(InjectionKeys.coinInfo)

const aITracking = useTemplateRef<InstanceType<typeof AITracking>>('aITrackingRef')

watch(
  () => coinInfo?.value,
  newVal => {
    if (newVal) {
      aITracking.value?.reload()
    }
  }
)
</script>

<template>
  <v-card
    class="h-full min-h-0 overflow-hidden"
    :title="$t('token.AITracking')"
    :icon-size="20"
    font="text-body-3b"
  >
    <div class="flex-1 min-h-0 overflow-hidden">
      <AITracking ref="aITrackingRef" class="h-full" :vs-token-id="coinInfo?.keyword.toString()" />
    </div>
  </v-card>
</template>

<style scoped lang="less">
</style>
