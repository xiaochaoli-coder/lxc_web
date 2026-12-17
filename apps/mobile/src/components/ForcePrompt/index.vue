<script setup lang="ts">
const router = useRouter()
const route = useRoute()
const visible = ref<boolean>(false)
function open() {
  if (route.path === '/pages/forcePrompt/index') return
  visible.value = true
}
defineExpose({
  open
})
</script>

<template>
  <view class="force-prompt-container">
    <wd-popup v-model="visible" :z-index="100" :close-on-click-modal="false" custom-style="overflow:visible;">
      <view class="force-prompt-wrapper">
        <view class="header flex items-center justify-between">
          <view class="color-text-950 max-w-48%">
            <view class="text-body-2b">
              VALUESCAN
            </view>
            <view class="text-body-2b">
              {{ $t('notice.agreementUpdate') }}
            </view>
          </view>
          <image class="prompt-img" src="/static/images/upgrade/upgrade.png" alt="" style="width: 314rpx; height: 238rpx" />
        </view>
        <view class="content">
          <view class="content-tips color-text-950 text-body-3b">
            <view>{{ $t('notice.agreementUpdateTips.tips1') }}</view>
            <view>{{ $t('notice.agreementUpdateTips.tips2') }}</view>
            <view>{{ $t('notice.agreementUpdateTips.tips3') }}</view>
          </view>
        </view>
        <view class="footer pt-24px">
          <wd-button theme="primary" class="w-full" size="large" @click="router.push('/pages/forcePrompt/index')">
            {{ $t('welcome.iKnow') }}
          </wd-button>
        </view>
      </view>
    </wd-popup>
  </view>
</template>

<style scoped lang="less">
.force-prompt-wrapper {
  width: 85vw;
  .header {
    padding: 32rpx 32rpx 0rpx 32rpx;
    position: relative;
    html[v-theme='light'] & {
      background: linear-gradient(180deg, #c2d1ff 0%, rgba(194, 209, 255, 0.3) 50%, rgba(194, 209, 255, 0) 100%);
    }
    html[v-theme='dark'] & {
      background: linear-gradient(180deg, #1f317a 0%, rgba(31, 49, 122, 0.3) 50%, rgba(31, 49, 122, 0) 100%);
    }
    .prompt-img {
      position: absolute;
      top: -50rpx;
      right: 0rpx;
    }
  }
  .content {
    padding: 32rpx;
    max-height: 52vh;
    overflow-y: auto;
  }
  .footer {
    padding: 32rpx;
  }
}
</style>
