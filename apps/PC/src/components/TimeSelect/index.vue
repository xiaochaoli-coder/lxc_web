<script lang="ts" setup>
import type { DropdownOption } from 'tdesign-vue-next'
import type { Time } from './types'
import { useElementSize } from '@vueuse/core'
import { NativeSvgIcon } from '@/components/SvgIcon'
import { useAppStore } from '@/stores/app.ts'
import { formatTime } from '@/utils'

interface Props {
  options?: Array<Time | string> | Array<{ time: Time, value: string | number }>
  align?: 'left' | 'right'
  size?: 'small' | 'medium' | 'large'
}

const props = withDefaults(defineProps<Props>(), {
  options: () => [],
  align: 'left',
  size: 'medium'
})

const modelValue = defineModel<string | number>()

interface Option {
  label: string
  value: string | number
}

const options = computed<Array<Option>>(() => {
  return props.options.map(item => {
    const time = typeof item === 'string' ? item : item.time
    return {
      label: formatTime(time as Time),
      value: typeof item === 'string' ? item : item.value
    }
  })
})

function handleTime(data: Option) {
  modelValue.value = data.value
}

function handleMoreTime(data: DropdownOption) {
  handleTime(data as Option)
}

const timeSelectRef = useTemplateRef('timeSelect')
const { width: timeSelectWidth } = useElementSize(timeSelectRef)

const appStore = useAppStore()

const itemWidth = ref<Array<number>>([])
const hideRef = useTemplateRef<HTMLDivElement>('hide')

watch([options, () => appStore.locale], async () => {
  await nextTick()
  if (!hideRef.value) return
  itemWidth.value = [...hideRef.value.children].map(v => (v as HTMLDivElement).offsetWidth)
}, { immediate: true })

const showOptions = computed<Array<Option>>(() => {
  // 如果没有宽度数据或容器宽度，返回全部选项
  if (!timeSelectWidth.value || !options.value.length || !itemWidth.value.length) {
    return options.value
  }
  
  // 下拉按钮的宽度
  const dropdownWidth = 48
  
  let totalWidth = 0
  let visibleCount = 0
  
  // 计算可显示的选项数量，为下拉按钮预留空间
  const availableWidth = timeSelectWidth.value - dropdownWidth
  
  // 使用精确的宽度值进行累加计算
  for (let i = 0; i < options.value.length; i++) {
    const itemWidthValue = itemWidth.value[i]
    
    // 如果当前选项宽度加上已占用宽度不超过可用宽度，则显示
    if (totalWidth + itemWidthValue <= availableWidth) {
      totalWidth += itemWidthValue
      visibleCount++
    } else {
      // 如果放不下当前选项，停止计算
      break
    }
  }
  
  // 如果所有选项都能显示，返回全部
  if (visibleCount >= options.value.length) {
    return options.value
  }

  const index = options.value.findIndex(v => v.value === modelValue.value)

  // 返回可见的选项
  if (index >= visibleCount) {
    return [...options.value.slice(0, visibleCount - 1), options.value.find(v => v.value === modelValue.value)] as Array<Option>
  } else {
    return options.value.slice(0, visibleCount)
  }
})

const moreOptions = computed(() => {
  const indexAll = options.value.findIndex(v => v.value === modelValue.value)
  const indexShow = showOptions.value.findIndex(v => v.value === modelValue.value)
  if (indexAll !== indexShow) {
    return options.value.slice(showOptions.value.length - 1, options.value.length)
  } else {
    return options.value.slice(showOptions.value.length, options.value.length)
  }
})
</script>

<template>
  <div ref="timeSelect" class="time-select" :class="align">
    <div ref="hide" class="hide">
      <div
        v-for="item in options"
        :key="item.value"
        :class="props.size"
        class="item"
      >
        {{ item.label }}
      </div>
    </div>
    <div class="time-select-tab">
      <div
        v-for="item in showOptions"
        :key="item.value"
        :class="{
          active: modelValue === item.value,
          [props.size]: true,
        }"
        class="item"
        @click="handleTime(item)"
      >
        {{ item.label }}
      </div>
      <t-dropdown v-if="moreOptions.length" @click="handleMoreTime">
        <div class="item">
          <NativeSvgIcon icon="Down" size="12" />
        </div>
        <t-dropdown-menu>
          <t-dropdown-item
            v-for="item in moreOptions"
            :key="item.value"
            :style="modelValue === item.value && 'background-color: var(--v-bg-brand-1-light);'"
            :value="item.value"
            class="text-center"
          >
            <span :class="modelValue === item.value && 'color-text-brand-1'">
              {{ item.label }}
            </span>
          </t-dropdown-item>
        </t-dropdown-menu>
      </t-dropdown>
    </div>
  </div>
</template>

<style lang="less" scoped>
@import '@valulu/style/mixins.less';

.time-select {
  width: 100%;
  display: flex;
  overflow: hidden;
  position: relative;

  &.left {
    justify-content: flex-start;
  }

  &.right {
    justify-content: flex-end;
  }

  .hide {
    position: absolute;
    display: flex;
    opacity: 0;
    pointer-events: none;
  }

  .time-select-tab {
    display: flex;
  }

  .item {
    min-width: 48px;
    padding: 0 8px;
    border: 1px solid var(--v-border-200);
    background: var(--v-bg-000);
    border-right: none;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: all 0.3s ease;
    text-wrap: nowrap;
    color: var(--v-text-600);
    .text-caption-1();

    &.small {
      height: 32px;
    }

    &.medium {
      height: 36px;
    }

    &.large {
      height: 48px;
    }

    &:hover {
      background: var(--v-bg-50);
    }

    &:last-child {
      border-right: 1px solid var(--v-border-200);
    }

    &.active {
      background-color: var(--v-bg-brand-1-light);
      color: var(--v-text-brand-1);
    }
  }
}
</style>
