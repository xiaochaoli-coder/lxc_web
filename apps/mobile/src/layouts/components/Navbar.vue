<script setup lang="tsx">
import SvgIcon from '@/components/SvgIcon'
import { useAppStore } from '@/stores/app'
import { getNodeBoundingClientRect } from '@/utils/mobile'

interface Props {
  height: number | string
}

const props = defineProps<Props>()

const emit = defineEmits<{
  load: [UniApp.NodeInfo]
}>()

const { statusBarHeight } = uni.getSystemInfoSync()

const navbarHeight = computed(() => {
  if (typeof props.height === 'number' || /^\d*$/.test(props.height)) {
    return `${props.height}rpx`
  } else {
    return props.height
  }
})

const styles = computed(() => ({
  height: navbarHeight.value,
  marginTop: `${statusBarHeight}px`
}))

onMounted(() => {
  getNodeBoundingClientRect('.navbar').then(node => {
    emit('load', node!)
  })
})

const pages = getCurrentPages()
const page = pages[pages.length - 1] as any
const navigationBar = page.$.ctx.$page.meta.navigationBar

const router = useRouter()
const route = useRoute()

function handleBack() {
  if (pages.length > 1) {
    router.back()
  } else {
    router.replace({ path: '/pages/home/index' })
  }
}

const isTour = computed(() => {
  return route.path === '/pages/tour/index'
})

const appStore = useAppStore()
</script>

<template>
  <view class="navbar">
    <view class="navbar_container" :class="{ 'is-tour': isTour }" :style="styles">
      <slot name="custom">
        <view class="title color-text-950 text-body-3b">
          <slot name="title">
            {{ navigationBar.titleText }}
          </slot>
        </view>
        <SvgIcon
          class="back"
          :icon="pages.length > 1 ? 'TaillessLineArrowLeft1' : 'Home3'"
          size="48"
          :color="isTour ? '#0E121B' : appStore.semanticColor.icon['950']"
          @click="handleBack"
        />
        <view v-if="$slots.options" class="options">
          <slot name="options" />
        </view>
      </slot>
    </view>
  </view>
</template>

<style scoped lang="less">
.navbar {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  transition: background 0.3s;
  background: var(--v-bg-000);

  &_container {
    background: var(--v-bg-000);
    padding: 0 32rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: background 0.3s;
    position: relative;
    &.is-tour {
      background: var(--v-neutral-0);
      .title {
        color: var(--v-neutral-950) !important;
      }
    }

    .back {
      position: absolute;
      left: 32rpx;
      cursor: pointer;
    }

    .options {
      position: absolute;
      right: 32rpx;
    }
  }
}
</style>
