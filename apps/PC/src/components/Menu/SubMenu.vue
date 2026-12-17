<script setup lang="ts">
import type { MenuContext, SubMenuProps } from './types'

const props = withDefaults(defineProps<SubMenuProps>(), {
  disabled: false,
  popupBorderColor: 'var(--v-border-200)',
  popupBackgroundColor: 'var(--v-bg-000)'
})

const menuContext = inject<MenuContext>('menuContext')

const isOpened = computed(() => {
  return menuContext?.openedMenus.includes(props.index) || false
})

const isActive = computed(() => {
  const active = menuContext?.activeIndex || ''
  return active === props.index || active.startsWith(`${props.index}/`)
})

const isHorizontal = computed(() => {
  return menuContext?.mode === 'horizontal'
})

const itemStyle = computed(() => {
  const style: Record<string, string> = {}
  if (menuContext?.backgroundColor) {
    style.backgroundColor = menuContext.backgroundColor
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
  menuContext?.handleSubMenuClick(props.index)
}

const hoverPopupVisible = ref(false)

function handleMouseEnter() {
  if (isHorizontal.value) {
    hoverPopupVisible.value = true
  }
}

function handleMouseLeave() {
  if (isHorizontal.value) {
    hoverPopupVisible.value = false
  }
}

const showSubmenu = computed(() => {
  if (isHorizontal.value) {
    return hoverPopupVisible.value
  }
  return isOpened.value
})

const popupStyle = computed(() => {
  return {
    '--popup-border-color': menuContext?.popupBorderColor || props.popupBorderColor,
    '--popup-background-color': menuContext?.popupBackgroundColor || props.popupBackgroundColor
  }
})

function handlePopupClick(event: MouseEvent) {
  const target = event.target as HTMLElement
  if (target.closest('.menu-item') && menuContext?.closeOnSelect) {
    hoverPopupVisible.value = false
  }
}
</script>

<template>
  <div
    class="sub-menu"
    :class="{ 'is-opened': isOpened, 'is-disabled': disabled, 'is-horizontal': isHorizontal }"
    @mouseenter="handleMouseEnter"
    @mouseleave="handleMouseLeave"
  >
    <div class="sub-menu-title" :class="{ 'is-active': isActive }" :style="itemStyle" @click="handleClick">
      <slot name="title" />
      <i v-if="!props.hideArrow" class="arrow" :class="{ 'is-opened': showSubmenu }">
        <svg viewBox="200 300 600 400" width="16" height="16">
          <path
            d="M317.696 402.944l194.304 194.304 194.304-194.304a32 32 0 1 1 45.248 45.248l-216.96 216.96a32 32 0 0 1-45.184 0l-216.96-216.96a32 32 0 0 1 45.248-45.248z"
            fill="currentColor"
          />
        </svg>
      </i>
    </div>
    <transition :name="isHorizontal ? 'slide-fade' : 'expand'">
      <ul v-show="showSubmenu" class="sub-menu-popup" :class="{ 'is-horizontal': isHorizontal }" :style="popupStyle" @click="handlePopupClick">
        <slot />
      </ul>
    </transition>
  </div>
</template>

<style lang="less" scoped>
.sub-menu {
  position: relative;

  &.is-horizontal {
    display: inline-flex;
    align-items: center;
  }

  &.is-disabled {
    .sub-menu-title {
      color: var(--v-text-400);
      cursor: not-allowed;
      pointer-events: none;
    }
  }
}

.sub-menu-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px;
  font-size: 16px;
  font-weight: 600;
  color: var(--text-color, var(--v-text-950));
  cursor: pointer;
  transition:
    background-color 0.3s,
    color 0.3s;
  white-space: nowrap;
  user-select: none;

  &:hover {
    background-color: var(--v-bg-100);
    color: var(--active-text-color, var(--v-text-brand-1));
  }

  &.is-active {
    color: var(--active-text-color, var(--v-text-brand-1));
    font-weight: 600;
  }

  .arrow {
    display: flex;
    align-items: center;
    margin-left: 8px;
    transition: transform 0.3s;

    &.is-opened {
      transform: rotate(-180deg);
    }
  }

  .is-horizontal & {
    height: 100%;

    .arrow.is-opened {
      transform: rotate(-180deg);
    }
  }
}

.sub-menu-popup {
  margin: 0;
  padding: 0;
  list-style: none;

  :deep(.menu-item) {
    font-size: 14px;
    font-weight: 600;
    padding: 6px;
  }

  &.is-horizontal {
    --space: 4px;
    position: absolute;
    top: calc(100% + var(--space));
    left: 0;
    // min-width: 240px;
    padding: 12px;
    background-color: var(--popup-background-color);
    border-radius: 4px;
    border: 1px solid var(--popup-border-color, var(--v-border-200));
    box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
    z-index: 1000;

    &::before {
      content: '';
      position: absolute;
      top: calc(var(--space) * -1.1);
      left: 0;
      width: 100%;
      height: calc(var(--space) * 1.1);
      background-color: transparent;
      z-index: 1;
    }
  }

  &:not(.is-horizontal) {
    overflow: hidden;

    :deep(.menu-item) {
      padding-left: 40px;
    }

    :deep(.sub-menu) {
      .menu-item {
        padding-left: 60px;
      }
    }
  }
}

/* 学习：大视频标题，相对其他项单独上移下拉以贴近主视觉 */
.sub-menu--learn .sub-menu-popup.is-horizontal {
  margin-top: -12px;
}

.sub-menu--learn .sub-menu-popup.is-horizontal::before {
  top: -22px;
  height: 26px;
}

.expand-enter-active,
.expand-leave-active {
  transition:
    max-height 0.3s ease,
    opacity 0.3s ease;
}

.expand-enter-from,
.expand-leave-to {
  max-height: 0;
  opacity: 0;
}

.expand-enter-to,
.expand-leave-from {
  max-height: 1000px;
  opacity: 1;
}

.slide-fade-enter-active,
.slide-fade-leave-active {
  transition:
    opacity 0.2s ease,
    transform 0.2s ease;
}

.slide-fade-enter-from {
  opacity: 0;
  transform: translateY(-4px);
}

.slide-fade-leave-to {
  opacity: 0;
  transform: translateY(-2px);
}

.zoom-in-top-enter-active,
.zoom-in-top-leave-active {
  opacity: 1;
  transform: scaleY(1);
  transition:
    transform 0.3s cubic-bezier(0.23, 1, 0.32, 1),
    opacity 0.3s cubic-bezier(0.23, 1, 0.32, 1);
  transform-origin: center top;
}

.zoom-in-top-enter-from,
.zoom-in-top-leave-to {
  opacity: 0;
  transform: scaleY(0);
}
</style>
