<script setup lang="ts">
import { useAppStore } from '@/stores/app'

const visible = ref(false)
const appStore = useAppStore()
function open() {
  visible.value = true
}
defineExpose({
  open
})
</script>

<template>
  <t-dialog
    v-model:visible="visible"
    width="450"
    placement="center"
    :header="false"
    destroy-on-close
    :footer="false"
    class="report-tips-dialog"
  >
    <div class="report-tips-content flex flex-col gap-16px items-center justify-center">
      <div class="report-tips-icon flex justify-center items-center">
        <v-svg-icon icon="CheckCircle" size="24px" fixed-color="false" :color="appStore.semanticColor.state.success[500]" />
      </div>
      <div class="flex flex-col gap-4px items-center justify-center">
        <p class="text-body-3b color-text-950">
          {{ $t('community.reportTips') }}
        </p>
        <p class="text-caption-1 color-text-600">
          {{ $t('community.reportTipsSub1') }}
        </p>
        <!-- <p class="text-caption-1 color-text-600">
          {{ $t('community.reportTipsSub2') }}
        </p> -->
      </div>
      <div class="w-full flex justify-end">
        <t-button theme="primary" @click="visible = false">
          {{ $t('community.IKnow') }}
        </t-button>
      </div>
    </div>
  </t-dialog>
</template>

<style scoped lang="less">
.report-tips-content {
  .report-tips-icon {
    width: 40px;
    height: 40px;
    background-color: var(--v-state-success-50);
  }
}
</style>
