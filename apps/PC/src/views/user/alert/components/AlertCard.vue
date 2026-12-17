<script setup lang="ts">
import SvgIcon from '@/components/SvgIcon/index.vue'
import { useAppStore } from '@/stores/app'
import { $t } from '@/utils'

const props = withDefaults(defineProps<Props>(), {
  title: ''
})

const emit = defineEmits(['edit', 'delete'])

const appStore = useAppStore()

interface Props {
  title?: string
  data?: any
}

function handleEdit() {
  emit('edit')
}

function handleDelete() {
  emit('delete')
}
</script>

<template>
  <div class="alert-card">
    <div class="alert-card-header">
      <div class="alert-card-header-title">
        <slot name="title">
          <span>{{ title }}</span>
        </slot>
      </div>
      <div class="alert-card-header-right">
        <slot name="right">
          <SvgIcon icon="PencilSquare" size="40" :color="appStore.semanticColor.icon[950]" @click="handleEdit" />
          <SvgIcon icon="Delete2" size="40" :fixed-color="false" :color="appStore.semanticColor.state.error[500]" @click="handleDelete" />
        </slot>
      </div>
    </div>

    <div class="alert-card-tags">
      <slot name="tags">
        <div v-if="data?.popUps || data?.email" class="alert-tags">
          <div v-if="data.popUps" class="tag">
            {{ $t('message.popUpNotification') }}
          </div>
          <div v-if="data.email" class="tag">
            {{ $t('message.emailNotification') }}
          </div>
        </div>
        <div v-else class="no-alert">
          {{ $t('message.noAlertMethod') }}
        </div>
      </slot>
    </div>

    <div class="alert-card-content">
      <slot />
    </div>
  </div>
</template>

<style lang="less" scoped>
.alert-card {
  background: var(--td-bg-color-container);
  border: 1px solid var(--td-component-border);
  border-radius: 8px;
  padding: 16px;

  .alert-card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;

    .alert-card-header-title {
      font-size: 16px;
      font-weight: bold;
      color: var(--td-text-color-primary);
    }

    .alert-card-header-right {
      display: flex;
      gap: 16px;

      .cursor-pointer {
        cursor: pointer;
        color: var(--td-text-color-secondary);
        transition: color 0.2s;
      }

      .hover-primary:hover {
        color: var(--td-brand-color);
      }
    }
  }

  .alert-card-tags {
    margin-top: 16px;

    .alert-tags {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;

      .tag {
        padding: 6px 12px;
        background: rgba(7, 132, 195, 0.15);
        border-radius: 4px;
        font-weight: 400;
        font-size: 12px;
        color: var(--td-brand-color);
      }
    }

    .no-alert {
      color: var(--td-text-color-secondary);
      font-size: 14px;
      line-height: 30px;
    }
  }

  .alert-card-content {
    margin-top: 8px;
    padding: 16px;
    background: var(--td-bg-color-container-hover);
    border-radius: 8px;
  }
}
</style>
