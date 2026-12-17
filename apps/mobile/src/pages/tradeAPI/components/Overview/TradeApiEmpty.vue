<script setup lang="ts">
const router = useRouter()

function handleBindApi() {
  router.push({ path: '/pages/tradeAPI/bind' })
}
</script>

<template>
  <view class="trade-api-empty">
    <v-empty :tip="$t('user.tradeApiNoApiKeyBound')" />
    <wd-button class="trade-api-empty__button" @click="handleBindApi">
      {{ $t('user.tradeApiEmptyBindApiKey') }}
    </wd-button>
  </view>
</template>

<style scoped lang="less">
.trade-api-empty {
  min-height: 640rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 32rpx;
  padding: 32rpx;

  &__button {
    width: 280rpx;
  }
}
</style>
