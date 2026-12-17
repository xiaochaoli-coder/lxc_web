<script setup lang="tsx">
import DarkButton from '@/components/DarkButton'
import SvgIcon from '@/components/SvgIcon'
import { useAppStore } from '@/stores/app'

const appStore = useAppStore()
</script>

<template>
  <DarkButton>
    <template #default="{ isDark }">
      <view class="switch-wrapper">
        <!--    由于联动关系，大小需要在 style 中定义   -->
        <wd-switch :model-value="!isDark" />
        <view class="switch-icon" :class="!isDark && 'is-active'">
          <SvgIcon
            :icon="isDark ? 'AngledMoon' : 'Brightness4'"
            size="28"
            :color="isDark ? appStore.semanticColor.icon['500'] : appStore.semanticColor.icon['950']"
          />
        </view>
      </view>
    </template>
  </DarkButton>
</template>

<style scoped lang="scss">
.switch-wrapper {
  position: relative;
  height: 40rpx;
  font-size: var(--wot-switch-size, 28px);
  transition: all 0.3s;
  --wot-switch-size: 40rpx;
  display: flex;
  align-items: center;
}

.switch-icon {
  position: absolute;
  top: 50%;
  left: var(--wot-switch-top-bottom-padding, 2px);
  width: 1em;
  height: 1em;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
  transform: translateY(-50%);
  transition: left var(--wot-switch-transition-duration, 0.3s) ease;
  z-index: 1;

  &.is-active {
    left: calc(100% - 1em - var(--wot-switch-top-bottom-padding, 2px));
  }
}
</style>
