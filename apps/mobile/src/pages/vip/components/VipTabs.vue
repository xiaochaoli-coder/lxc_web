<script setup lang="ts">
import type { PermissionType } from '@valulu/enums'

interface TabItem {
  label: string
  value: PermissionType
}

interface Props {
  modelValue: PermissionType
  tabs: TabItem[]
}

const props = defineProps<Props>()

const emit = defineEmits<{
  'update:modelValue': [value: PermissionType]
}>()

const indicatorStyle = ref({
  left: '0rpx',
  width: '0rpx'
})

function updateIndicatorPosition() {
  nextTick(() => {
    const activeIndex = props.tabs.findIndex(item => item.value === props.modelValue)
    if (activeIndex === -1) return

    const query = uni.createSelectorQuery()
    query.select('.vip-category__container').boundingClientRect()
    query.selectAll('.vip-category__tab').boundingClientRect()
    query.exec(res => {
      if (res && res[0] && res[1] && res[1][activeIndex]) {
        const containerRect = res[0]
        const activeRect = res[1][activeIndex]

        const left = activeRect.left - containerRect.left
        const width = activeRect.width

        indicatorStyle.value = {
          left: `${left}px`,
          width: `${width}px`
        }
      }
    })
  })
}

function handleTabClick(value: PermissionType) {
  emit('update:modelValue', value)
}

watch(
  () => props.modelValue,
  () => {
    updateIndicatorPosition()
  }
)

watch(
  () => props.tabs,
  () => {
    updateIndicatorPosition()
  },
  { deep: true }
)

onMounted(() => {
  updateIndicatorPosition()
})
</script>

<template>
  <view class="vip-category">
    <view class="vip-category__container">
      <view class="vip-category__tabs">
        <view
          v-for="item in tabs"
          :key="item.value"
          class="vip-category__tab"
          :class="{ 'vip-category__tab--active': modelValue === item.value }"
          @click="handleTabClick(item.value)"
        >
          <text class="vip-category__tab-text">
            {{ item.label }}
          </text>
        </view>
      </view>
      <view class="vip-category__indicator" :style="{ left: indicatorStyle.left, width: indicatorStyle.width }" />
    </view>
  </view>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.uni.less';

.vip-category {
  position: relative;
}

.vip-category__container {
  position: relative;
  width: 100%;
  min-height: 56rpx;
}

.vip-category__tabs {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  gap: 48rpx;
  height: 100%;
  position: relative;
  z-index: 1;
}

.vip-category__tab {
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  user-select: none;
  transition: color 0.3s;
}

.vip-category__tab-text {
  .text-caption-1b();
  color: var(--v-text-500, #717784);
  transition: color 0.3s;
}

.vip-category__tab--active .vip-category__tab-text {
  color: var(--v-text-950, #0e121b);
}

.vip-category__indicator {
  position: absolute;
  bottom: 0;
  height: 4rpx;
  background-color: var(--v-border-brand-1, #3d6af2);
  transition:
    left 0.3s cubic-bezier(0.4, 0, 0.2, 1),
    width 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  z-index: 0;
  border-radius: 2rpx;
}
</style>
