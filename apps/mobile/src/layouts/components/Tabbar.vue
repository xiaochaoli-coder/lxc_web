<script setup lang="ts">
import type { Icon } from '@/components/SvgIcon'
import SvgIcon from '@/components/SvgIcon'
import { useAppStore } from '@/stores/app'
import { $t } from '@/utils'
import { getNodeBoundingClientRect } from '@/utils/mobile'

const emit = defineEmits<{
  load: [UniApp.NodeInfo]
  change: [string]
}>()

const appStore = useAppStore()

async function onTabberLoad() {
  await nextTick()
  const node = await getNodeBoundingClientRect('.tabbar')
  emit('load', node!)
}

const tabs: Array<{
  icon: Icon
  key: string
  title: string
  core: boolean
}> = [
  {
    icon: 'HandHeld1',
    key: 'Data',
    title: 'route.Data',
    core: false
  },
  {
    icon: 'OnChain',
    key: 'ValueClaw',
    title: 'route.ValueClaw',
    core: false
  },
  {
    icon: 'AI',
    key: 'AIGEMs',
    title: 'route.AIGEMs',
    core: true
  },
  // {
  //   icon: 'SharingData',
  //   key: 'Community',
  //   title: 'route.Community',
  //   core: false
  // },
  {
    icon: 'SharingData',
    key: 'Alerts',
    title: 'route.Alerts',
    core: false
  },
  {
    icon: 'UserCircleSingle',
    key: 'Me',
    title: 'route.Me',
    core: false
  }
]

type Tab = typeof tabs[number]

const current = defineModel<Tab['key']>({
  default: '3'
})

function handleClick(e: Tab) {
  current.value = e.key
  emit('change', e.key)
}

const windowWidth = ref(uni.getSystemInfoSync().windowWidth)

function windowResizeCallback(res: UniNamespace.WindowResizeResult) {
  windowWidth.value = res.size.windowWidth
}

uni.onWindowResize(windowResizeCallback)

onUnmounted(() => {
  uni.offWindowResize(windowResizeCallback)
})

const translating = ref(false)

function getColor() {
  return {
    bg000: appStore.semanticColor.bg['000'],
    border200: appStore.semanticColor.border['200'],
    icon950: appStore.semanticColor.icon['950'],
    icon400: appStore.semanticColor.icon['400'],
    iconStatic0: appStore.semanticColor.icon['static-0']
  }
}

const color = reactive(getColor())

watch(() => appStore.isDark, value => {
  // #ifdef H5
  Object.assign(color, getColor())
  // #endif
  // #ifdef APP
  translating.value = true
  setTimeout(() => {
    Object.assign(color, getColor())
    translating.value = false
  }, 300)
  // #endif
})

const safeAreaBottom = `${uni.getWindowInfo().safeAreaInsets.bottom}px`
</script>

<template>
  <view class="tabbar" :class="translating && 'hide'">
    <view class="pos-relative">
      <SvgIcon
        class="tabbar_container"
        icon="Tabbar"
        width="100%"
        :color="{
          '#FFFFFF': color.bg000,
          '#F5F7FA': color.border200,
        }"
        @load="onTabberLoad"
      />
      <view class="operator">
        <view v-for="item in tabs" :key="item.key" class="button" @click="handleClick(item)">
          <template v-if="item.core && windowWidth <= 960">
            <view class="mt-8rpx pos-relative circle" :class="current === item.key && 'active'">
              <SvgIcon
                class="pos-absolute"
                :icon="item.icon"
                size="52"
                :color="color.icon400"
                :fixed-color="false"
              />
              <SvgIcon
                :style="`opacity: ${current === item.key ? 1 : 0};`"
                class="pos-absolute"
                :icon="item.icon"
                size="52"
                :color="color.iconStatic0"
                :fixed-color="false"
              />
            </view>
            <view
              style="transition: color 0.3s;"
              class="mt-12rpx text-caption-2"
              :class="current === item.key ? 'color-text-950' : 'color-text-400'"
            >
              {{ $t(item.title) }}
            </view>
          </template>
          <template v-else>
            <view class="mt-44rpx w-48rpx h-48rpx pos-relative">
              <SvgIcon
                class="pos-absolute"
                :icon="item.icon"
                size="48"
                :color="color.icon400"
                :fixed-color="false"
              />
              <SvgIcon
                :style="`opacity: ${current === item.key ? 1 : 0};`"
                class="pos-absolute"
                :icon="item.icon"
                size="48"
                :color="color.icon950"
              />
            </view>
            <view
              style="transition: color 0.3s;"
              class="mt-8rpx text-caption-2"
              :class="current === item.key ? 'color-text-950' : 'color-text-400'"
            >
              {{ $t(item.title) }}
            </view>
          </template>
        </view>
        <view class="left" :style="`background: ${color.bg000};`" />
        <view class="right" :style="`background: ${color.bg000};`" />
        <view class="bottom" :style="`background: ${color.bg000};`" />
        <view class="safe-area" :style="`background: ${color.bg000};`" />
      </view>
    </view>
  </view>
</template>

<style scoped lang="less">
.tabbar {
  position: fixed;
  bottom: 0;
  padding-bottom: v-bind(safeAreaBottom);
  width: 100vw;
  font-size: 0;
  transform: translateY(0);
  transition: transform 0.3s;

  .operator {
    position: absolute;
    top: 0;
    right: 0;
    bottom: 0;
    left: 0;
    display: flex;

    .button {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      cursor: pointer;

      .svg-icon {
        transition: opacity 0.3s;
      }

      .circle {
        width: 80rpx;
        height: 80rpx;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: background 0.3s;
      }

      .active {
        background: var(--v-bg-brand-1);
      }
    }

    .left {
      position: absolute;
      left: 0;
      bottom: 0;
      width: 4rpx;
      height: 114rpx;
    }

    .right {
      position: absolute;
      right: 0;
      bottom: 0;
      width: 4rpx;
      height: 114rpx;
    }

    .bottom {
      position: absolute;
      left: 0;
      right: 0;
      bottom: 0;
      height: 4rpx;
    }

    .safe-area {
      position: absolute;
      left: 0;
      right: 0;
      bottom: 0;
      height: v-bind(safeAreaBottom);
      transform: translateY(100%);
    }
  }
}

.hide {
  transform: translateY(200%);
}

@uniMaxWidth: 100%;

@media (min-width: 961px) {
  @height: 60px;
  .tabbar {
    width: @uniMaxWidth;
    height: @height;
    background: var(--v-bg-000);
    border: 1px solid var(--v-border-50);
    border-radius: 20px 20px 0 0;
    transition: all 0.3s;

    &_container {
      display: none;
    }

    .operator {
      width: @uniMaxWidth;
      height: @height;
      align-items: center;
      justify-content: center;

      view {
        margin-top: 0;
      }

      .button {
        flex: unset;
        width: 100px;
      }
    }
  }
}
</style>
