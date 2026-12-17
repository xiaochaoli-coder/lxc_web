<script setup lang="ts">
import type { Size } from '@/components/SelectPopup/types'
import SvgIcon from '@/components/SvgIcon'
import { useAppStore } from '@/stores/app'
import { $t } from '@/utils'

interface Props {
  option: any
  clearable?: boolean
  size?: Size
}

const props = withDefaults(defineProps<Props>(), {
  size: 'medium'
})

const emit = defineEmits<{
  clear: []
}>()

const modelValue = defineModel()

const appStore = useAppStore()

function handleClear() {
  modelValue.value = void 0
  emit('clear')
}
</script>

<template>
  <view class="default-select" :class="props.size">
    <view class="text">
      <text v-if="props.option?.label" class="color-text-950">
        {{ props.option!.label }}
      </text>
      <text v-else class="color-text-300">
        {{ $t('common.select') }}
      </text>
    </view>
    <view class="flex items-center gap-16rpx">
      <SvgIcon
        v-if="props.clearable"
        v-show="modelValue"
        icon="Delete1"
        :color="appStore.semanticColor.icon['300']"
        size="32rpx"
        @click.stop="handleClear"
      />
      <SvgIcon icon="TaillessLineArrowDown1" size="32rpx" :color="appStore.semanticColor.icon['300']" />
    </view>
  </view>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.uni.less';

.default-select {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12rpx;
  padding: 0 24rpx;
  border: 2rpx solid var(--v-border-200);

  .text {
    display: flex;
    align-items: center;
    .text-caption-1();
  }

  &.small {
    height: 64rpx;
  }

  &.medium {
    height: 72rpx;
  }

  &.large {
    height: 96rpx;

    .text {
      .text-body-3();
    }
  }
}
</style>
