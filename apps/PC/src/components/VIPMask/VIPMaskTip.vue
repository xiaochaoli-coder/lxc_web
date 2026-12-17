<script setup lang="ts">
import { useUserStore } from '@/stores/user.ts'
import { $t } from '@/utils'

const emit = defineEmits<{
  toLogin: []
  toVIP: []
}>()

function handleLogin() {
  emit('toLogin')
}

function handleUpgrade() {
  emit('toVIP')
}

const userStore = useUserStore()
</script>

<template>
  <div class="vip-mask-tip">
    <img
      src="@/assets/images/common/no-permission.png"
      alt=""
      class="tip-image"
    >
    <t-button v-if="userStore.isLogin" style="margin-top: 8px;" @click="handleUpgrade">
      {{ $t('vip.upgradeVIP') }}
    </t-button>
    <t-button v-else style="margin-top: 8px;" @click="handleLogin">
      {{ $t('common.goToLogin') }}
    </t-button>
    <div class="mt-8px text-caption-1">
      <span v-if="userStore.isLogin">{{ $t('vip.upgradeVIPTip') }}</span>
      <span v-else>{{ $t('common.goToLoginTip') }}</span>
    </div>
  </div>
</template>

<style scoped lang="less">
.vip-mask-tip {
  position: sticky;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  width: min(calc(100vw - 40px), 100%);
  display: flex;
  flex-direction: column;
  align-items: center;
  overflow: hidden;

  .tip-image {
    margin-top: 80px;
    width: 300px;
    height: 240px;
  }
}
</style>
