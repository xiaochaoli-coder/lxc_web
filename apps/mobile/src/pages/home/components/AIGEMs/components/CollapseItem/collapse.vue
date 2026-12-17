<script setup lang="ts">
import { useAppStore } from '@/stores/app'

const props = defineProps<{
  title?: string
  name: string
}>()

const appStore = useAppStore()
</script>

<template>
  <wd-collapse-item :name="props.name" v-bind="$attrs" custom-class="vs-filter-custom-collapse-item">
    <template #title="slotProps">
      <view class="flex items-center justify-between gap-12rpx">
        <view class="flex-1">
          <slot v-if="props.title || $slots.title" name="title" :slot-props="slotProps">
            <view>{{ props.title }}</view>
          </slot>
        </view>
        <v-svg-icon
          icon="TaillessLineArrowRight1"
          size="40rpx"
          :color="appStore.semanticColor.icon['950']"
          class="retract-icon"
          :class="slotProps.expanded ? 'retract-icon-expanded' : ''"
        />
      </view>
    </template>
    <view class="">
      <slot />
    </view>
  </wd-collapse-item>
</template>

<style lang="less" scoped>
.retract-icon {
  transition: transform 0.3s;
}
.retract-icon-expanded {
  transform: rotate(90deg);
}

.vs-filter-custom-collapse-item {
  // border: 2rpx solid var(--v-border-200);
  // margin-bottom: 32rpx;
  padding: 32rpx 0;

  &:last-child {
    margin-bottom: 0;
  }

  &:first-child:after {
    display: none;
  }

  // &::after {
  //   display: none;
  // }

  :deep(.wd-collapse-item__header) {
    padding: 0 !important;
    &.is-expanded::after {
      display: none !important;
    }
  }

  :deep(.wd-collapse-item__body) {
    padding: 0 !important;
    padding-top: 24rpx !important;
  }
}
</style>
