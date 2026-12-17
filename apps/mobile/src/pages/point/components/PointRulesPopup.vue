<script setup lang="ts">
import { LocaleType, StorageKeyType } from '@valulu/enums'
import MarkdownContent from '@/components/MarkdownContent/index.vue'
import { useAppStore } from '@/stores/app'
import { $t } from '@/utils'
import { loadStaticMarkdown, renderMarkdownToHtml } from '@/utils/markdown'
import { VUniStorage } from '@/utils/storage'

const LOCALE_PATH: Record<LocaleType, string> = {
  [LocaleType.ZH_CN]: '/static/markdown/Point/zh-CN.md',
  [LocaleType.ZH_TW]: '/static/markdown/Point/zh-TW.md',
  [LocaleType.EN_US]: '/static/markdown/Point/en-US.md',
  [LocaleType.VI_VN]: '/static/markdown/Point/vi-VN.md'
}

const appStore = useAppStore()
const visible = ref(false)
const htmlContent = ref('')
const loading = ref(false)
const loadFailed = ref(false)

async function loadMarkdown() {
  const path = LOCALE_PATH[appStore.locale] ?? LOCALE_PATH[LocaleType.ZH_CN]
  loading.value = true
  loadFailed.value = false
  try {
    const markdown = await loadStaticMarkdown(path)
    htmlContent.value = renderMarkdownToHtml(markdown)
  } catch (error) {
    console.error(error)
    htmlContent.value = ''
    loadFailed.value = true
  } finally {
    loading.value = false
  }
}

async function open() {
  visible.value = true
  if (!htmlContent.value)
    await loadMarkdown()
}

function close() {
  visible.value = false
}

function maybeOpenFirstVisit() {
  if (VUniStorage.get(StorageKeyType.POINT_RULES_DIALOG_SEEN))
    return
  VUniStorage.set(StorageKeyType.POINT_RULES_DIALOG_SEEN, true)
  void open()
}

watch(
  () => appStore.locale,
  () => {
    htmlContent.value = ''
    if (!visible.value)
      return
    void loadMarkdown()
  }
)

defineExpose({ open, close, maybeOpenFirstVisit })
</script>

<template>
  <wd-popup
    v-model="visible"
    position="center"
    custom-class="point-rules-popup"
    closable
    @close="close"
  >
    <view class="point-rules-popup__inner">
      <text class="text-body-1b color-text-950">
        {{ $t('points.pointsRulesTitle') }}
      </text>
      <scroll-view class="point-rules-popup__scroll mt-24rpx" :scroll-y="true">
        <view v-if="loading" class="point-rules-popup__state">
          <wd-loading />
        </view>
        <view v-else-if="loadFailed" class="point-rules-popup__state text-caption-1 color-text-600">
          {{ $t('points.shopRulesComingSoon') }}
        </view>
        <MarkdownContent v-else :html="htmlContent" />
      </scroll-view>
      <wd-button class="mt-24rpx" type="primary" block @click="close">
        {{ $t('welcome.iKnow') }}
      </wd-button>
    </view>
  </wd-popup>
</template>

<style scoped lang="less">
.point-rules-popup {
  &__inner {
    width: 640rpx;
    max-height: 80vh;
    padding: 32rpx;
    box-sizing: border-box;
  }

  &__scroll {
    max-height: 50vh;
  }

  &__state {
    display: flex;
    justify-content: center;
    padding: 48rpx 0;
  }
}
</style>
