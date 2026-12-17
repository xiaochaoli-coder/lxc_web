<script setup lang="tsx">
import type { DropdownOption, TdPopupProps } from 'tdesign-vue-next'
import { Button } from 'tdesign-vue-next'
import Skeleton from '@/components/Skeleton'
import SvgIcon from '@/components/SvgIcon'
import { useAppStore } from '@/stores/app.ts'
import { $t } from '@/utils'

interface Props {
  options?: Array<DropdownOption>
  loading?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  options: () => [],
  loading: false
})

const emit = defineEmits(['create'])

const appStore = useAppStore()

const modelValue = defineModel<DropdownOption['value']>({
  default: null
})

const options = computed(() =>
  props.options.map(opt => ({
    ...opt,
    active: modelValue.value === opt.value
  }))
)

const visible = ref(false)

const displayText = computed(() => props.options.find(v => v.value === modelValue.value)?.content ?? '')

function handleSelect(item: DropdownOption) {
  modelValue.value = item.value
}

function handleCreateApp() {
  visible.value = false
  emit('create')
}

function createAppSlot() {
  return (
    <div class="px-16px pb-16px">
      <Button block onClick={handleCreateApp}>
        {$t('devPortal.createNewProject')}
      </Button>
    </div>
  )
}

const popupProps = computed<TdPopupProps>(() => ({
  visible: visible.value,
  onVisibleChange: (v: boolean) => {
    visible.value = v
  },
  overlayInnerClassName: 'project-select-dropdown',
  overlayInnerStyle: (triggerEl: HTMLElement) => {
    const w = triggerEl?.offsetWidth ?? 0
    return { width: `${w}px`, minWidth: `${w}px` }
  }
}))
</script>

<template>
  <Skeleton.Text v-if="props.loading" font="text-headline-4" />
  <t-dropdown
    v-else
    :options="options"
    :popup-props="popupProps"
    :panel-bottom-content="createAppSlot"
    trigger="click"
    @click="handleSelect"
  >
    <t-button class="project-select" variant="text">
      <div class="text-headline-4">
        <span v-if="displayText" class="color-text-950">{{ displayText }}</span>
        <span v-else class="color-text-500">{{ $t('devPortal.noProject') }}</span>
      </div>
      <template #suffix>
        <SvgIcon
          icon="TaillessLineArrowDown1"
          size="20"
          :color="appStore.semanticColor.icon['950']"
          class="icon"
          :class="visible && 'expanded'"
        />
      </template>
    </t-button>
  </t-dropdown>
</template>

<style scoped lang="less">
.project-select {
  display: flex;
  align-items: center;
  justify-content: space-between;
  cursor: pointer;
  width: 100%;
  height: 40px;
  padding: 0 8px;
}

.icon {
  transition: transform 0.3s;

  &.expanded {
    transform: rotate(-180deg);
  }
}
</style>

<style lang="less">
@import '@valulu/style/mixins.less';

.t-dropdown__menu {
  padding: 16px 16px 8px;
}

/* 下拉项与触发元素同宽，覆盖 TDesign 默认 maxColumnWidth: 100px */
.project-select-dropdown .t-dropdown__item {
  max-width: none !important;
  .text-body-3();
}
</style>
