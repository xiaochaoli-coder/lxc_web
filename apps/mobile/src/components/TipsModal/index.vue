<script setup lang="ts">
import type { TipsModalEmits, TipsModalProps } from './types'
import ConfigProvider from '@/layouts/components/ConfigProvider.vue'
import { $t } from '@/utils'

const props = withDefaults(defineProps<TipsModalProps>(), {
  confirmText: undefined,
  width: '600rpx',
  maxHeight: '400rpx',
  zIndex: 1000,
  closeOnClickOverlay: true
})

const emit = defineEmits<TipsModalEmits>()

const visible = defineModel<boolean>()

function open() {
  visible.value = true
}

function close() {
  visible.value = false
  emit('close')
}

function handleOverlayClick() {
  if (props.closeOnClickOverlay) {
    close()
  }
}

function handleConfirm() {
  emit('confirm')
  close()
}

const confirmButtonText = computed(() => props.confirmText || $t('welcome.iKnow'))

defineExpose({
  open,
  close
})
</script>

<template>
  <wd-root-portal>
    <ConfigProvider>
      <wd-overlay :z-index="zIndex" :show="visible" @click="handleOverlayClick">
        <view class="tips-modal" :style="{ width }" @click.stop>
          <slot>
            <view v-if="title || $slots.title" class="tips-modal__title">
              <slot name="title">
                <view class="mt-32rpx mx-32rpx color-text-950 text-body-3b text-align-center">
                  {{ title }}
                </view>
              </slot>
            </view>

            <view class="tips-modal__content">
              <slot name="content">
                <view v-if="content" class="p-32rpx">
                  <scroll-view class="color-text-600 text-caption-1" :style="{ maxHeight }" :scroll-y="true">
                    <rich-text :nodes="content" />
                  </scroll-view>
                </view>
              </slot>
            </view>

            <view class="tips-modal__footer">
              <slot name="footer">
                <wd-button class="w-full" type="info" size="large" variant="plain" @click="handleConfirm">
                  {{ confirmButtonText }}
                </wd-button>
              </slot>
            </view>
          </slot>
        </view>
      </wd-overlay>
    </ConfigProvider>
  </wd-root-portal>
</template>

<style scoped lang="less">
.wd-overlay {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.tips-modal {
  background-color: var(--v-bg-000);
  overflow: hidden;

  .tips-modal__buttons {
    display: flex;
    gap: 16rpx;
    padding: 0 32rpx 32rpx;
  }

  .tips-modal__button {
    flex: 1;
  }

  strong {
    color: var(--v-text-brand-1);
    font-weight: 600;
  }

  :deep(.wd-button.is-plain.is-info) {
    color: var(--v-text-brand-1);
    border: none;
    border-top: 2rpx solid var(--wot-button-info-plain-border);
    background-color: var(--v-bg-000) !important;
  }
}
</style>
