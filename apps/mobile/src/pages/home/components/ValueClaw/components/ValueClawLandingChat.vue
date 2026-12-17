<script setup lang="ts">
import { $t } from '@/utils'
import ValueClawComposeInput from './ValueClawComposeInput.vue'

interface Props {
  disabled?: boolean
  sendDisabled?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  disabled: false,
  sendDisabled: false
})

const emit = defineEmits<{ send: [] }>()

const landingText = defineModel<string>({ required: true })

function onSend() {
  emit('send')
}
</script>

<template>
  <view class="vc-landing-chat flex min-h-0 flex-1 flex-col">
    <scroll-view scroll-y class="vc-landing-chat-scroll">
      <view class="vc-landing-chat-hero-wrap flex min-h-0 flex-1 flex-col items-center justify-center px-24rpx py-48rpx">
        <view class="vc-landing-intro relative flex w-full max-w-640rpx flex-col items-center">
          <view class="vc-landing-bubble-pack relative flex justify-center self-stretch pb-12rpx">
            <view class="vc-landing-bubble-outer rounded-16rpx p-4rpx bg-bg-brand-1">
              <view class="vc-landing-bubble-inner relative rounded-12rpx bg-bg-000 px-24rpx py-16rpx">
                <view class="flex flex-col gap-y-4rpx text-start text-caption-2 color-text-950">
                  <text>{{ $t('valueClaw.landingBubble') }}</text>
                </view>
                <view class="vc-landing-triangle vc-landing-triangle-outer" />
                <view class="vc-landing-triangle vc-landing-triangle-inner" />
              </view>
            </view>
          </view>
          <image
            class="vc-landing-mascot mt-8rpx w-360rpx"
            src="/static/images/value-claw/mascot.png"
            mode="widthFix"
          />
        </view>
      </view>
    </scroll-view>

    <view class="vc-landing-chat-footer flex-shrink-0 px-24rpx pt-16rpx landing-pad-tabbar">
      <ValueClawComposeInput
        v-model="landingText"
        :disabled="props.disabled"
        :send-disabled="props.sendDisabled"
        :placeholder="$t('valueClaw.landingPlaceholder')"
        @send="onSend"
      />
    </view>
  </view>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.uni.less';

.vc-landing-chat-scroll {
  flex: 1;
  height: 0;
  min-height: 0;
}

.vc-landing-chat-hero-wrap {
  box-sizing: border-box;
  height: 100%;
}

.vc-landing-mascot {
  display: block;
}

/** 尾尖与 PC chatDialogLanding.shared.less 同构（clip-path） */
.vc-landing-triangle {
  position: absolute;
  pointer-events: none;
}

.vc-landing-triangle-outer {
  z-index: 0;
  top: 100%;
  right: 32rpx;
  width: 32rpx;
  height: 32rpx;
  background: var(--v-bg-brand-1);
  clip-path: polygon(0% 0%, 100% 0%, 0% 100%);
}

.vc-landing-triangle-inner {
  z-index: 1;
  top: calc(100% - 2rpx);
  right: 36rpx;
  width: 24rpx;
  height: 24rpx;
  background: var(--v-bg-000);
  clip-path: polygon(0% 0%, 100% 0%, 0% 100%);
}

.landing-pad-tabbar {
  padding-bottom: calc(24rpx + var(--tabbar-height, 120rpx));
}

html[v-theme='dark'] .vc-landing-bubble-inner,
html[v-theme='dark'] .vc-landing-triangle-inner {
  background: var(--v-bg-brand-1-light);
}
</style>
