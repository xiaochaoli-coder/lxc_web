<script setup lang="ts">
import type { FilterT } from '@valulu/api/trade'
import { api_deleteCustomFilter, api_getCustomFilter } from '@valulu/api/trade'
import { AIGEMsType } from '@valulu/enums'
import { MessagePlugin } from 'tdesign-vue-next'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import { useUserStore } from '@/stores/user.ts'
import { $t } from '@/utils'
import ActionMenu from './ActionMenu.vue'
import PreviewDialog from './PreviewDialog.vue'
import { useFreePreviewData, useRankPreviewData } from './usePreviewData'

interface PresetItem {
  id: string
  name: string
  remark: string
  filter: FilterT
}

const props = defineProps<{
  type: AIGEMsType
}>()

const emit = defineEmits(['edit', 'view', 'delete', 'select'])

const list = ref<PresetItem[]>([])
const loading = ref(false)

const userStore = useUserStore()

function getCustomFilter() {
  if (!userStore.isLogin) return list.value = []
  loading.value = true
  api_getCustomFilter({ type: props.type })
    .then((res: PresetItem[]) => {
      list.value = res
    })
    .finally(() => {
      loading.value = false
    })
}

const currentIndex = ref<number>()

function handleSelect(item: PresetItem, index: number) {
  if (currentIndex.value === index) {
    currentIndex.value = undefined
    emit('select', undefined)
  } else {
    currentIndex.value = index
    emit('select', item)
  }
}

const presetVisible = ref(false)
const presetData = ref<PresetItem>()

const previewFields = computed(() => {
  if (!presetData.value) return []

  if (props.type === AIGEMsType.CUSTOM_FILTER) {
    return useFreePreviewData(presetData.value.filter).value
  } else {
    return useRankPreviewData(presetData.value.filter).value
  }
})

watch(previewFields, newVal => {
  console.log('===', newVal)
})

function handleView(item: PresetItem) {
  presetData.value = item
  presetVisible.value = true
  emit('view', item)
}

function handleEdit(item: PresetItem, index: number) {
  currentIndex.value = index
  emit('edit', item)
}

function handleDelete(item: PresetItem) {
  const dialog = ConfirmDialog({
    type: 'warning',
    title: $t('common.tips'),
    content: $t('common.confirmDelete'),
    onConfirm: () => {
      api_deleteCustomFilter(item.id).then(() => {
        MessagePlugin.success($t('common.deleteSuccess'))
        getCustomFilter()
        dialog.destroy()
      })
    }
  })
  emit('delete', item)
}

function reset() {
  currentIndex.value = undefined
}

onMounted(() => {
  getCustomFilter()
})

defineExpose({
  getCustomFilter,
  reset
})
</script>

<template>
  <div class="preset_container">
    <div v-if="!list.length" class="title">
      {{ $t('AIGEMs.noPresetFilters') }}
    </div>
    <div v-else class="preset_list">
      <div v-for="(item, index) in list" :key="index" class="preset_item" :class="{ active: currentIndex === index }">
        <div class="preset_name" @click="handleSelect(item, index)">
          {{ item.name }}
        </div>
        <ActionMenu @view="handleView(item)" @edit="handleEdit(item, index)" @delete="handleDelete(item)" />
      </div>
    </div>

    <PreviewDialog v-if="presetData" v-model="presetVisible" :data="presetData" :fields="previewFields" />
  </div>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.uni.less';

.preset_container {
  margin-bottom: 16px;
  .title {
    font-weight: 400;
    font-size: 14px;
    color: #90959d;
    line-height: 24px;
    margin-bottom: 16px;
  }
}

.preset_list {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}

.preset_item {
  height: 28px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  gap: 4px;
  background-color: var(--v-bg-000);
  border: 1px solid var(--v-bg-200);
  padding: 0 8px;
  font-weight: 400;
  font-size: 14px;
  color: var(--color-text);
  line-height: 22px;
  text-align: left;

  .preset_name {
    max-width: 140px;
    white-space: nowrap;
    text-overflow: ellipsis;
    overflow: hidden;
    cursor: pointer;
  }

  .preset_icon {
    display: flex;
    align-items: center;
    cursor: pointer;
  }

  &.active {
    color: var(--v-text-950);
    background-color: var(--v-bg-brand-1);
    // border: 1px solid var(--v-bg-brand-1);
  }
}
</style>
