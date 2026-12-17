<script setup lang="ts">
import type { PreviewField } from './usePreviewData'
import { $t } from '@/utils'

defineProps<{
  data: {
    id: string
    name: string
    remark?: string
    filter: Record<string, any>
  }
  fields: PreviewField[]
}>()

const visible = defineModel<boolean>({ required: true })

function handleConfirm() {
  visible.value = false
}
</script>

<template>
  <t-dialog
    v-model:visible="visible"
    :header="$t('common.details')"
    :cancel-btn="$t('common.cancel')"
    :confirm-btn="$t('common.confirm')"
    width="432px"
    class="preset-dialog"
  >
    <div class="name">
      {{ data.name }}
    </div>
    <div class="item">
      <div class="title">
        {{ $t('common.remark') }}
      </div>
      <div class="content">
        {{ data.remark || '--' }}
      </div>
    </div>
    <div class="item">
      <div class="title">
        {{ $t('common.fields') }}
      </div>
      <div class="content">
        <template v-for="(item, index) in fields" :key="index">
          <div v-if="item.value" class="indicator">
            <div>
              <span>{{ item.name }}</span>
              <span v-if="item.date">&nbsp;&nbsp;{{ item.date }}</span>
            </div>
            <div>{{ item.value }}</div>
          </div>
        </template>
      </div>
    </div>

    <template #footer>
      <div class="flex items-center justify-end gap-12px">
        <t-button theme="primary" @click="handleConfirm">
          {{ $t('common.confirm') }}
        </t-button>
      </div>
    </template>
  </t-dialog>
</template>

<style lang="less" scoped>
@import '@valulu/style/mixins.uni.less';

.preset-dialog {
  .name {
    display: inline-block;
    padding: 5px 8px;
    background: var(--v-bg-200);
    font-weight: 400;
    font-size: 14px;
    color: var(--v-text-950);
    line-height: 22px;
  }
  .item {
    margin-top: 16px;
    .title {
      color: var(--v-text-950);
      font-weight: 400;
      font-size: 14px;
      line-height: 24px;
    }
    .content {
      margin-top: 8px;
      padding: 12px 16px;
      display: flex;
      flex-direction: column;
      row-gap: 8px;
      min-height: 40px;
      background: var(--v-bg-200);
      font-size: 14px;
      font-weight: 500;
      color: var(--v-text-950);
      line-height: 24px;

      .indicator {
        display: flex;
        align-items: center;
        justify-content: space-between;
        font-size: 14px;
        font-weight: 500;
        color: var(--v-text-950);
        line-height: 24px;
      }
    }
  }
}
</style>
