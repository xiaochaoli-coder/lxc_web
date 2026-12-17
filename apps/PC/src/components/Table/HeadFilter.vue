<script setup lang="ts">
import type { TdRangeInputProps } from 'tdesign-vue-next'
import { useEventBus } from '@vueuse/core'
import { NativeSvgIcon } from '@/components/SvgIcon'
import { $b, $t } from '@/utils'
import { useTableSetup } from './hooks.ts'

interface Props {
  dataIndex: string
  title?: string
  tip?: string
  min?: number
  max?: number
  multiple?: boolean
  suffix?: string
  valueFormatter?: (value: number) => number
}

const props = withDefaults(defineProps<Props>(), {
  min: -Infinity,
  max: Infinity,
  valueFormatter: (value: number) => value
})

const emit = defineEmits<{
  confirm: [FilterItem]
  reset: []
}>()

interface FilterItem {
  column: string
  min?: number
  max?: number
}

const visible = ref(false)

const format: TdRangeInputProps['format'] = value => {
  if (!value) return ''
  return $b(value).toFormatKMB({
    decimalPlaces: /^[-+]?\d+\.\d*|\.\d+$/.test(value) ? 2 : 0
  })
}

// 不能让 t-range-input 直接修改 editData
const cacheData: {
  min?: number
  max?: number
} = {
  min: void 0,
  max: void 0
}

const editData = ref<Array<number>>([])
const saveData = ref<Array<number>>([])

const modelValue = defineModel<Array<FilterItem>>({
  default: () => []
})

const { injectionKey, filtersChangeEventBusKey } = useTableSetup()

const tableKey = inject(injectionKey)

const filtersChangeBus = useEventBus(filtersChangeEventBusKey)

filtersChangeBus.on(event => {
  if (event.symbol !== tableKey) return
  if (event.dataIndex === props.dataIndex) return
  if (props.multiple) return
  saveData.value = []
})

function onSaveDataChange() {
  const [min = null, max = null] = saveData.value
  if (min !== null || max !== null) {
    const data = {
      column: props.dataIndex,
      min: min === null ? void 0 : props.valueFormatter(min),
      max: max === null ? void 0 : props.valueFormatter(max)
    }
    emit('confirm', data)
    if (props.multiple) {
      const index = modelValue.value.findIndex(v => v.column === props.dataIndex)
      if (~index) {
        modelValue.value.splice(index, 1, data)
      } else {
        modelValue.value.push(data)
      }
    } else {
      modelValue.value = [data]
    }
  } else {
    emit('reset')
    if (props.multiple) {
      const index = modelValue.value.findIndex(v => v.column === props.dataIndex)
      if (~index) modelValue.value.splice(index, 1)
    } else {
      modelValue.value = []
    }
  }
  if (!tableKey) return
  filtersChangeBus.emit({
    symbol: tableKey,
    dataIndex: props.dataIndex
  })
}

function onVisibleChange(visible: boolean) {
  if (!visible) return
  editData.value = [...saveData.value]
  const [min, max] = editData.value
  Object.assign(cacheData, {
    min,
    max
  })
}

function handleReset() {
  editData.value = []
  saveData.value = []
  Object.assign(cacheData, {
    min: void 0,
    max: void 0
  })
  onSaveDataChange()
}

function handleConfirm() {
  saveData.value = [...editData.value]
  visible.value = false
  onSaveDataChange()
}

const onBlur: TdRangeInputProps['onBlur'] = (value, context) => {
  let [min = null, max = null] = value as [min: number | null, max: number | null]
  if (context?.position === 'first' && min !== null) {
    if (typeof cacheData.max === 'number') min = Math.min(min, cacheData.max)
    cacheData.min = Math.max(min, props.min)
  } else if (context?.position === 'second' && max !== null) {
    if (typeof cacheData.min === 'number') max = Math.max(max, cacheData.min)
    cacheData.max = Math.min(max, props.max)
  }
  editData.value = [cacheData.min, cacheData.max] as unknown as Array<number>
}

const overlayInnerStyle = {
  padding: '16px'
}
</script>

<template>
  <div class="head-filter">
    <t-popup v-if="props.tip" :content="props.tip" trigger="hover">
      {{ props.title }}
    </t-popup>
    <span v-else>{{ props.title }}</span>
    <t-popup
      v-model="visible"
      placement="top"
      show-arrow
      destroy-on-close
      :overlay-inner-style="overlayInnerStyle"
      @visible-change="onVisibleChange"
    >
      <div
        class="flex flex-items-center"
        :class="{
          select: saveData.length,
          active: visible,
        }"
      >
        <NativeSvgIcon icon="More" size="16" />
      </div>
      <template #content>
        <div class="w-228px">
          <t-range-input
            v-model="editData"
            :placeholder="[$t('common.minValue'), $t('common.maxValue')]"
            :format="format"
            :input-props="{
              suffix: props.suffix,
              type: 'number',
            }"
            @blur="onBlur"
          />
          <div class="mt-16px flex flex-items-center gap-16px">
            <t-button class="flex-1" size="small" @click="handleReset">
              {{ $t('common.reset') }}
            </t-button>
            <t-button class="flex-1" size="small" @click="handleConfirm">
              {{ $t('common.confirm') }}
            </t-button>
          </div>
        </div>
      </template>
    </t-popup>
  </div>
</template>

<style scoped lang="less">
.head-filter {
  display: flex;
  align-items: center;
  justify-content: end;
  gap: 8px;
  cursor: pointer;

  .native-svg-icon {
    color: var(--v-icon-400);
  }

  .select {
    color: var(--v-text-brand-1);

    .native-svg-icon {
      color: var(--v-text-brand-1);
    }
  }

  .active {
    .native-svg-icon {
      color: var(--v-text-brand-1);
    }
  }
}
</style>
