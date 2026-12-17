<script setup lang="ts">
import SvgIcon from '@/components/SvgIcon/index'
import { useAppStore } from '@/stores/app'
import { getNodeBoundingClientRect } from '@/utils/mobile'

const props = withDefaults(defineProps<Props>(), {
  search: true,
  border: false
})

const emit = defineEmits<{
  load: [UniApp.NodeInfo]
}>()

interface Props {
  search?: boolean
  border?: boolean
}

const appStore = useAppStore()
const router = useRouter()

function handleToSearch() {
  router.push({
    path: 'pages/search/index'
  })
}

onMounted(async () => {
  await nextTick()
  getNodeBoundingClientRect('.navbar').then(node => {
    emit('load', node!)
  })
})
</script>

<template>
  <view class="navbar" :class="{ 'have-border': props.border }">
    <view class="mr-32rpx flex-1 overflow-hidden">
      <slot />
    </view>
    <slot name="extra">
      <SvgIcon v-if="props.search" icon="MagnifyingGlass" size="48" :color="appStore.semanticColor.icon['950']" @click="handleToSearch" />
    </slot>
  </view>
</template>

<style scoped lang="less">
.navbar {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  background: var(--v-bg-000);
  transition: background 0.3s;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: calc(16rpx + var(--status-bar-height)) 32rpx 16rpx;
  z-index: 1000;
  &.have-border {
    border-bottom: 2rpx solid var(--v-border-200);
  }
}
</style>
