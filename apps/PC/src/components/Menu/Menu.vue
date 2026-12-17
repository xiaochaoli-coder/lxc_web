<script setup lang="ts">
import type { MenuContext, MenuProps } from './types'

const props = withDefaults(defineProps<MenuProps>(), {
  mode: 'horizontal',
  defaultActive: '',
  defaultOpeneds: () => [],
  uniqueOpened: false,
  collapse: false,
  closeOnSelect: true
})

const emit = defineEmits<{
  select: [index: string]
  open: [index: string]
  close: [index: string]
}>()

const activeIndex = ref(props.defaultActive)

watch(() => props.defaultActive, (newVal: string) => {
  if (activeIndex.value !== newVal) {
    activeIndex.value = newVal
  }
})

const openedMenus = ref<string[]>([...props.defaultOpeneds])

function handleMenuItemClick(index: string) {
  activeIndex.value = index
  emit('select', index)
}

function handleSubMenuClick(index: string) {
  const isOpened = openedMenus.value.includes(index)

  if (isOpened) {
    const indexPos = openedMenus.value.indexOf(index)
    openedMenus.value.splice(indexPos, 1)
    emit('close', index)
  } else {
    if (props.uniqueOpened) {
      openedMenus.value = [index]
    } else {
      openedMenus.value.push(index)
    }
    emit('open', index)
  }
}

const menuContext: MenuContext = reactive({
  activeIndex,
  openedMenus,
  mode: props.mode,
  backgroundColor: props.backgroundColor,
  textColor: props.textColor,
  activeTextColor: props.activeTextColor,
  popupBorderColor: props.popupBorderColor,
  popupBackgroundColor: props.popupBackgroundColor,
  collapse: props.collapse,
  closeOnSelect: props.closeOnSelect,
  handleMenuItemClick,
  handleSubMenuClick
})

provide('menuContext', menuContext)

watch(
  () => props.mode,
  val => {
    menuContext.mode = val
  }
)

watch(
  () => props.collapse,
  val => {
    menuContext.collapse = val
  }
)

function open(index: string) {
  if (!openedMenus.value.includes(index)) {
    openedMenus.value.push(index)
  }
}

function close(index: string) {
  const i = openedMenus.value.indexOf(index)
  if (i !== -1) {
    openedMenus.value.splice(i, 1)
  }
}

defineExpose({
  open,
  close
})
</script>

<template>
  <div
    class="menu"
    :class="{ 'menu--horizontal': mode === 'horizontal', 'menu--vertical': mode === 'vertical', 'menu--collapse': collapse }"
    :style="{ backgroundColor, color: textColor }"
  >
    <slot />
  </div>
</template>

<style lang="less" scoped>
.menu {
  display: flex;
  flex-direction: column;
  margin: 0;
  padding: 0;
  list-style: none;
  background-color: #fff;
  min-height: 100%;

  &.menu--horizontal {
    flex-direction: row;
    align-items: center;
  }

  &.menu--collapse {
    width: 64px;

    :deep(.sub-menu-title),
    :deep(.menu-item) {
      padding: 0 20px;
      text-align: center;

      span {
        display: none;
      }
    }
  }
}
</style>
