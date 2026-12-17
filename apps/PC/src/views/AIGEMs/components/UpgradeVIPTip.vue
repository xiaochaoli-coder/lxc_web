<script setup lang="ts">
import { $t } from '@/utils'

const router = useRouter()

function handleToVIP() {
  router.push({ name: 'VIP' })
}
</script>

<template>
  <div class="tip">
    <div class="text-caption-1 color-text-950">
      {{ $t('AIGEMs.upgradeVIPTip') }}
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
  justify-content: center;
  gap: 16px;
}
</style>
