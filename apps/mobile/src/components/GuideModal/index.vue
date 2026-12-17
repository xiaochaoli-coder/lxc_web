<script setup lang="ts">
import type { Guide } from '@valulu/guide/types'
import ConfigProvider from '@/layouts/components/ConfigProvider.vue'
import { useAppStore } from '@/stores/app'
import { $t } from '@/utils'

const visible = ref(false)
const titleText = ref('')

const guideConfig = ref<Guide | null>(null)

let timer: NodeJS.Timeout

function open(guide: Guide, title: string | undefined) {
  visible.value = true
  titleText.value = title || ''
  clearTimeout(timer)
  guideConfig.value = guide
}

function close() {
  visible.value = false
  timer = setTimeout(() => {
    guideConfig.value = null
  }, 300)
}

const appStore = useAppStore()

const nodes = computed(() => guideConfig.value ? guideConfig.value[appStore.locale] : $t('common.guide'))

defineExpose({
  open,
  close
})
</script>

<template>
  <wd-root-portal>
    <ConfigProvider>
      <wd-overlay :z-index="100" :show="visible" @click="close">
        <!--        <image class="w-376rpx" src="/static/images/common/guide.png" mode="widthFix" /> -->
        <view class="guide-modal">
          <view class="mt-32rpx mx-32rpx color-text-950 text-body-3b text-align-center">
            {{ titleText || $t('common.guide') }}
          </view>
          <scroll-view class="mt-16rpx px-32rpx max-h-600rpx color-text-600 text-caption-1" :scroll-y="true">
            <rich-text :nodes="nodes" />
          </scroll-view>
          <wd-button class=" mt-32rpx w-full" type="info" size="large" variant="plain">
            {{ $t('welcome.iKnow') }}
          </wd-button>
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

.guide-modal {
  width: 600rpx;
  background-color: var(--v-bg-dialog-000);

  strong {
    color: var(--v-text-brand-1);
    font-weight: 600;
  }

  :deep(.wd-button.is-plain.is-info) {
    color: var(--v-text-brand-1);
    border: none;
    border-top: 2rpx solid var(--wot-button-info-plain-border);
    background-color: transparent !important;
  }
}
</style>
