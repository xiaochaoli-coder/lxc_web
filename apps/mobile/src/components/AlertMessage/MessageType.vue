<script setup lang="ts">
import type { FunctionalComponent } from 'vue'
import { useMessage } from '@/components/AlertMessage/useMessage'

interface Props {
  messageType: number
}

const props = withDefaults(defineProps<Props>(), {})

const { getMessageType } = useMessage('alert')

const messageType = computed(() => getMessageType(props.messageType))

const Icon: FunctionalComponent = () => messageType.value.icon
const Title: FunctionalComponent = () => messageType.value.title
</script>

<template>
  <view class="flex flex-items-center gap-8rpx">
    <Icon />
    <view class="text-caption-2 color-text-950">
      <Title />
    </view>
  </view>
</template>

<style scoped lang="less">

</style>
