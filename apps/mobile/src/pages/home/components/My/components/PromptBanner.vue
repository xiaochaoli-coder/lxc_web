<script setup lang="ts">
import VipPrompt from './VipPrompt.vue'

const current = ref(0)
const bannerList = ref([
  {
    key: 'vipPrompt',
    component: VipPrompt
  }
])
</script>

<template>
  <view class="prompt-banner">
    <wd-swiper v-model:current="current" :list="bannerList" autoplay :indicator="{ type: 'dots-bar' }">
      <template #default="{ item }">
        <component :is="(item as any).component" />
      </template>
    </wd-swiper>
  </view>
</template>

<style scoped lang="less">
.prompt-banner {
  .wd-swiper {
    :deep(.wd-swiper__track) {
      min-height: 200rpx !important;
      max-height: 250rpx !important;
    }
  }
}
</style>
