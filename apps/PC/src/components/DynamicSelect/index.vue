<script lang="ts" setup>
import type { DropdownOption } from 'tdesign-vue-next'
import { useElementSize } from '@vueuse/core'
import { NativeSvgIcon } from '@/components/SvgIcon'

interface Option {
  label: string
  value: string | number
}

interface Props {
  options?: Array<Option>
  align?: 'left' | 'right'
  size?: 'small' | 'medium' | 'large'
}

const props = withDefaults(defineProps<Props>(), {
  options: () => [],
  align: 'left',
  size: 'medium'
})

const emit = defineEmits<{
  (e: 'change', value: string | number): void
}>()

const modelValue = defineModel<string | number>()

function handleSelect(data: Option) {
  modelValue.value = data.value
  emit('change', data.value)
}

function handleMoreSelect(data: DropdownOption) {
  handleSelect(data as Option)
}

const dynamicSelectRef = useTemplateRef('dynamicSelect')
const { width: dynamicSelectWidth } = useElementSize(dynamicSelectRef)

const itemWidth = ref<Array<number>>([])
const hideRef = useTemplateRef<HTMLDivElement>('hide')

watch(() => props.options, async () => {
  await nextTick()
  if (!hideRef.value) return
  itemWidth.value = [...hideRef.value.children].map(child => (child as HTMLDivElement).offsetWidth)
}, { immediate: true, deep: true })

const showOptions = computed<Array<Option>>(() => {
  if (!dynamicSelectWidth.value || !props.options.length || !itemWidth.value.length) {
    return props.options
  }

  const dropdownWidth = 48

  let totalWidth = 0
  let visibleCount = 0

  const availableWidth = dynamicSelectWidth.value - dropdownWidth

  for (let index = 0; index < props.options.length; index++) {
    const itemWidthValue = itemWidth.value[index]

    if (totalWidth + itemWidthValue <= availableWidth) {
      totalWidth += itemWidthValue
      visibleCount++
    } else {
      break
    }
  }

  if (visibleCount >= props.options.length) {
    return props.options
  }

  const selectedIndex = props.options.findIndex(option => option.value === modelValue.value)

  if (selectedIndex >= visibleCount) {
    return [
      ...props.options.slice(0, visibleCount - 1),
      props.options.find(option => option.value === modelValue.value)
    ] as Array<Option>
  }

  return props.options.slice(0, visibleCount)
})

const moreOptions = computed(() => {
  const selectedIndexAll = props.options.findIndex(option => option.value === modelValue.value)
  const selectedIndexShow = showOptions.value.findIndex(option => option.value === modelValue.value)

  if (selectedIndexAll !== selectedIndexShow) {
    return props.options.slice(showOptions.value.length - 1, props.options.length)
  }

  return props.options.slice(showOptions.value.length, props.options.length)
})
</script>

<template>
  <div ref="dynamicSelect" class="dynamic-select" :class="align">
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
    <div class="dynamic-select-tab">
      <div
        v-for="item in showOptions"
        :key="item.value"
        :class="{
          active: modelValue === item.value,
          [props.size]: true,
        }"
        class="item"
        @click="handleSelect(item)"
      >
        {{ item.label }}
      </div>
      <t-dropdown v-if="moreOptions.length" @click="handleMoreSelect">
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

.dynamic-select {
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

  .dynamic-select-tab {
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
