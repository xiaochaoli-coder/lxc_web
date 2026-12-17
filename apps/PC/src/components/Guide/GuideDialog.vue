<script setup lang="ts">
import type { Guide } from '@valulu/guide/types.ts'
import SvgIcon from '@/components/SvgIcon'
import { useAppStore } from '@/stores/app.ts'
import { $t } from '@/utils'

const visible = ref(false)

const title = ref<string>('')

const showGuide = ref<Guide | null>(null)

const appStore = useAppStore()

const nodes = computed(() => (showGuide.value ? showGuide.value[appStore.locale] : ''))

function open(guide?: Guide, titleText?: string) {
  if (guide) {
    showGuide.value = guide
  }
  if (titleText) {
    title.value = titleText
  }
  visible.value = true
}

function close() {
  visible.value = false
}

defineExpose({
  open,
  close
})
</script>

<template>
  <t-dialog
    v-model:visible="visible"
    :header="title || $t('common.guide')"
    :cancel-btn="null"
    width="440"
    destroy-on-close
    @confirm="close"
    @close="close"
  >
    <template #closeBtn>
      <SvgIcon icon="Delete1" size="24" :color="appStore.semanticColor.icon['950']" />
    </template>
    <div class="content" v-html="nodes" />

    <template #footer>
      <t-button theme="primary" @click="close">
        {{ $t('common.confirm') }}
      </t-button>
    </template>
  </t-dialog>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.less';

.content {
  color: var(--v-text-500);
  .text-body-3();

  :deep(strong) {
    font-weight: 600;
  }
}
</style>
