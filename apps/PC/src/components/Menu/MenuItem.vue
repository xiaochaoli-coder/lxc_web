<script setup lang="ts">
import type { MenuContext, MenuItemProps } from './types'

const props = withDefaults(defineProps<MenuItemProps>(), {
  disabled: false
})

const menuContext = inject<MenuContext>('menuContext')

const isActive = computed(() => {
  const active = menuContext?.activeIndex || ''
  return active === props.index || active.startsWith(`${props.index}/`)
})

const itemStyle = computed(() => {
  const style: Record<string, string> = {}
  if (menuContext?.backgroundColor) {
    style.backgroundColor = props.backgroundColor || menuContext.backgroundColor
  }
  if (menuContext?.textColor) {
    style['--text-color'] = menuContext.textColor
  }
  if (menuContext?.activeTextColor) {
    style['--active-text-color'] = menuContext.activeTextColor
  }
  return style
})

function handleClick() {
  if (props.disabled) return
  menuContext?.handleMenuItemClick(props.index)
}
</script>

<template>
  <div class="menu-item" :class="{ 'is-active': isActive, 'is-disabled': disabled }" :style="itemStyle" @click="handleClick">
    <slot />
  </div>
</template>

<style lang="less" scoped>
.menu-item {
  display: flex;
  align-items: center;
  padding: 10px;
  font-size: 16px;
  font-weight: 600;
  color: var(--text-color, #303133);
  cursor: pointer;
  transition:
    background-color 0.3s,
    color 0.3s;
  white-space: nowrap;
  user-select: none;

  &:hover {
    background-color: #ecf5ff;
    color: var(--active-text-color, #409eff);
  }

  &.is-active {
    color: var(--active-text-color, #409eff);
    font-weight: 600;
    background-color: #ecf5ff;
  }

  &.is-disabled {
    color: #c0c4cc;
    cursor: not-allowed;
    pointer-events: none;
    opacity: 0.6;
  }
}
</style>
