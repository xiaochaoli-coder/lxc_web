<script setup lang="ts">
import type { FilterParamsT, FilterT } from '@valulu/api/trade'
import type { AIGEMsType } from '@valulu/enums'
import { api_pointTaskComplete } from '@valulu/api/point'
import PickerFilter from '@/components/PickerFilter'
import RangeSelector from '@/components/RangeFilter'
import { usePointTaskStore } from '@/stores/pointTask'
import { useUserStore } from '@/stores/user'
import { $t, checkLogin, convertEmptyStringsToUndefined } from '@/utils'
import PresetFilter from './PresetFilter.vue'
import SavePresetDialog from './SavePresetDialog.vue'
import { useFilter } from './useFilter'

const props = withDefaults(
  defineProps<{
    type: AIGEMsType
    readonly?: boolean
  }>(),
  {
    readonly: false
  }
)

const emit = defineEmits<{
  search: [params: FilterT]
}>()

const { filtrator, timeList, filterMode, initParams } = useFilter(props.type)

const userStore = useUserStore()
const pointTaskStore = usePointTaskStore()

const filterParams = ref<FilterParamsT>(initParams())

const NOVICE_FILTER_TASK_KEY = 'NOVICE_FILTER'
/** 成功完成「首次使用筛选」后不再请求，避免每次点确定都打接口；失败不标记，可重试 */
const noviceFilterTaskCompleteDone = ref(false)

async function tryCompleteNoviceFilterPointTask() {
  if (!userStore.isLogin) return
  if (noviceFilterTaskCompleteDone.value) return
  try {
    await api_pointTaskComplete({ taskKey: NOVICE_FILTER_TASK_KEY })
    noviceFilterTaskCompleteDone.value = true
    pointTaskStore.bumpTaskListReload()
  } catch {
    // 错误由 alova 统一处理
  }
}

const presetRef = ref<InstanceType<typeof PresetFilter>>()
const isEdit = ref(false)

function reset() {
  filterParams.value = initParams()
  presetRef.value?.reset()
}

function handleSearch() {
  presetRef.value?.reset()
  emit('search', filterParams.value.filter)
  void tryCompleteNoviceFilterPointTask()
}

function handleReset() {
  reset()
  emit('search', filterParams.value.filter)
}

const saveDialogVisible = ref(false)

function handleSavePreset() {
  if (checkLogin()) {
    saveDialogVisible.value = true
  }
}

// 预设 编辑
function handleEdit(data: any) {
  filterParams.value = data
  filterParams.value.filter = convertEmptyStringsToUndefined({ ...data.filter })
  isEdit.value = true
}

function handleSaveEdit() {
  saveDialogVisible.value = true
}

function handleCancelEdit() {
  isEdit.value = false
  reset()
}

function handleSelectPreset(data: any) {
  if (data) {
    filterParams.value.filter = convertEmptyStringsToUndefined({ ...data.filter })
    emit('search', filterParams.value.filter)
  } else {
    filterParams.value = initParams()
    emit('search', filterParams.value.filter)
  }
}

function handleViewPreset(data: any) {
  isEdit.value = false
  reset()
}

function handleDeletePreset(data: any) {
  isEdit.value = false
  reset()
}

function handleSaveSuccess() {
  isEdit.value = false
  reset()
  presetRef.value?.getCustomFilter()
}
</script>

<template>
  <div class="unified-filter">
    <PresetFilter ref="presetRef" :type="type" @select="handleSelectPreset" @edit="handleEdit" @view="handleViewPreset" @delete="handleDeletePreset" />

    <div class="filter_container" :class="{ readonly }">
      <div v-for="filter in filtrator" :key="filter.title" class="filter_item" :class="{ 'rank-mode': filterMode === 'rank' }">
        <div class="text-body-3 color-text-950 mb-12px">
          {{ filter.title }}：
        </div>

        <RangeSelector
          v-if="filterMode === 'free' && timeList.length"
          v-model:selected="filterParams.filter[filter.selectKey]"
          v-model:start="filterParams.filter[(filter as any).startKey]"
          v-model:end="filterParams.filter[(filter as any).endKey]"
          :min="(filter as any).min"
          :max="(filter as any).max"
          :selected-ranges="(filter as any).selectedRanges()"
          :disabled="!filterParams.filter[filter.selectKey]"
        />

        <PickerFilter
          v-if="filterMode === 'rank' && timeList.length"
          v-model:select="filterParams.filter[filter.selectKey]"
          v-model="filterParams.filter"
          class="item"
          :title="filter.title"
          :field-keys="(filter as any).fieldKeys"
          :select-options="(filter as any).selectOptions"
          :radio-options="(filter as any).radioOptions"
        />
      </div>
    </div>

    <div class="mt-16px flex items-center justify-center gap-16px">
      <template v-if="!isEdit">
        <t-button theme="default" variant="outline" @click="handleReset">
          {{ $t('common.reset') }}
        </t-button>
        <t-button theme="default" @click="handleSearch">
          {{ $t('common.confirm') }}
        </t-button>
        <t-button theme="default" @click="handleSavePreset">
          {{ $t('AIGEMs.savePreset') }}
        </t-button>
      </template>
      <template v-else>
        <t-button theme="default" variant="outline" @click="handleCancelEdit">
          {{ $t('common.cancel') }}
        </t-button>
        <t-button theme="default" @click="handleSaveEdit">
          {{ $t('common.confirm') }}
        </t-button>
      </template>
    </div>

    <SavePresetDialog v-model:visible="saveDialogVisible" :data="filterParams" @success="handleSaveSuccess" />
  </div>
</template>

<style lang="less" scoped>
@import '@valulu/style/mixins.uni.less';

.filter_container {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;

  &.readonly {
    pointer-events: none;
  }

  .filter_item {
    width: calc((100% - 32px) / 3);
    padding: 16px;
    border: 1px solid var(--v-border-100);

    &.rank-mode {
      width: calc((100% - 16px) / 2);
    }

    &:last-child {
      margin-bottom: 0;
    }
  }

  @media (max-width: 1151px) {
    .filter_item {
      width: calc((100% - 16px) / 2);

      &.rank-mode {
        width: calc((100% - 16px) / 2);
      }
    }
  }

  @media (max-width: 799px) {
    .filter_item {
      width: 100%;

      &.rank-mode {
        width: 100%;
      }
    }
  }
}
</style>
