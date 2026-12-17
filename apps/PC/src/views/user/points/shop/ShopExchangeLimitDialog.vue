<script setup lang="ts">
import type { ShopExchangeLimitReason } from './shopUtils'
import { router } from '@/plugins/router'

const visible = ref(false)
const reason = ref<ShopExchangeLimitReason | null>(null)

const isVipToSvip = computed(() => reason.value === 'vip-to-svip')

function open(limitReason: ShopExchangeLimitReason) {
  reason.value = limitReason
  visible.value = true
}

function close() {
  visible.value = false
}

function handleUpgrade() {
  close()
  router.push('/vip')
}

defineExpose({
  open,
  close
})
</script>

<template>
  <t-dialog
    v-model:visible="visible"
    :header="$t('points.shopExchangeTitle')"
    width="420"
    placement="center"
    destroy-on-close
    :close-on-overlay-click="true"
  >
    <p v-if="isVipToSvip" class="text-body-3 color-text-500">
      {{ $t('points.shopLimitVipToSvip') }}
      <span class="color-text-brand-1">{{ $t('points.shopLimitUpgradeSvip') }}</span>
    </p>
    <p v-else class="text-body-3 color-text-500">
      {{ $t('points.shopLimitSvipToVip') }}
    </p>

    <template #footer>
      <t-button theme="default" variant="outline" @click="close">
        {{ isVipToSvip ? $t('points.shopCancel') : $t('points.shopLimitDismiss') }}
      </t-button>
      <t-button
        v-if="isVipToSvip"
        theme="primary"
        @click="handleUpgrade"
      >
        {{ $t('points.shopGoUpgrade') }}
      </t-button>
      <t-button
        v-else
        theme="primary"
        @click="close"
      >
        {{ $t('points.shopConfirm') }}
      </t-button>
    </template>
  </t-dialog>
</template>
