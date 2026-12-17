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

const HOME_ACTIVE_ICON = '/static/images/tabbar/home-active.png'

const appStore = useAppStore()

const tabs: Array<{
  icon: Icon
  key: string
  title: string
  homeActive?: boolean
}> = [
  {
    icon: 'Home3',
    key: 'Home',
    title: 'route.Home',
    homeActive: true
  },
  {
    icon: 'Crown',
    key: 'Strategy',
    title: 'route.StrategyList'
  },
  {
    icon: 'SearchAI',
    key: 'AIGEMs',
    title: 'route.AIGEMs'
  },
  {
    icon: 'AiChipRobot',
    key: 'ValueClaw',
    title: 'layout.valueClaw'
  },
  {
    icon: 'UserCircleSingle',
    key: 'Me',
    title: 'route.Me'
  }
]

type Tab = typeof tabs[number]

const current = defineModel<Tab['key']>({
  default: 'AIGEMs'
})

function handleClick(tab: Tab) {
  current.value = tab.key
  emit('change', tab.key)
}

async function onTabbarLoad() {
  await nextTick()
  const node = await getNodeBoundingClientRect('.tabbar')
  emit('load', node!)
}

onMounted(() => {
  onTabbarLoad().then()
})

const translating = ref(false)

function getColor() {
  return {
    icon950: appStore.semanticColor.icon['950'],
    icon400: appStore.semanticColor.icon['400']
  }
}

const color = reactive(getColor())

watch(() => appStore.isDark, () => {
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
    <view class="operator">
      <view v-for="item in tabs" :key="item.key" class="button" @click="handleClick(item)">
        <view class="icon-wrap pos-relative">
          <template v-if="item.homeActive">
            <SvgIcon
              class="icon-layer pos-absolute"
              :icon="item.icon"
              size="48"
              :color="color.icon400"
              :fixed-color="false"
              :style="`opacity: ${current === item.key ? 0 : 1};`"
            />
            <image
              class="home-mascot icon-layer pos-absolute"
              :src="HOME_ACTIVE_ICON"
              mode="aspectFit"
              :style="`opacity: ${current === item.key ? 1 : 0};`"
            />
          </template>
          <template v-else>
            <SvgIcon
              class="icon-layer pos-absolute"
              :icon="item.icon"
              size="48"
              :color="color.icon400"
              :fixed-color="false"
            />
            <SvgIcon
              class="icon-layer pos-absolute"
              :icon="item.icon"
              size="48"
              :color="color.icon950"
              :style="`opacity: ${current === item.key ? 1 : 0};`"
            />
          </template>
        </view>
        <view
          style="transition: color 0.3s;"
          class="label"
          :class="current === item.key ? 'text-caption-2b color-text-brand-1' : 'text-caption-2 color-text-500'"
        >
          {{ $t(item.title) }}
        </view>
      </view>
    </view>
  </view>
</template>

<style scoped lang="less">
.tabbar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  z-index: 100;
  box-sizing: border-box;
  width: 100vw;
  padding: 16rpx 16rpx calc(16rpx + v-bind(safeAreaBottom));
  background: var(--v-bg-000);
  border-top: 1px solid var(--v-border-200);
  font-size: 0;
  transform: translateY(0);
  transition: transform 0.3s;

  .operator {
    display: flex;
    gap: 16rpx;
    align-items: center;
  }

  .button {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4rpx;
    min-width: 0;
    cursor: pointer;
  }

  .icon-wrap {
    width: 48rpx;
    height: 48rpx;
  }

  .icon-layer {
    top: 0;
    left: 0;
    transition: opacity 0.3s;
  }

  .home-mascot {
    width: 48rpx;
    height: 48rpx;
  }

  .label {
    max-width: 100%;
    text-align: center;
    white-space: nowrap;
  }
}

.hide {
  transform: translateY(200%);
}

@media (min-width: 961px) {
  .tabbar {
    left: 50%;
    right: auto;
    width: 750px;
    height: 62px;
    padding: 8px 8px calc(8px + v-bind(safeAreaBottom));
    border-left: 1px solid var(--v-border-200);
    border-right: 1px solid var(--v-border-200);
    transform: translateX(-50%);

    .operator {
      gap: 8px;
      height: 100%;
    }

    .button {
      gap: 2px;
    }

    .icon-wrap {
      width: 24px;
      height: 24px;
    }

    .home-mascot {
      width: 24px;
      height: 24px;
    }

    .icon-wrap :deep(.svg-icon) {
      width: 24px !important;
      height: 24px !important;
    }
  }

  .hide {
    transform: translateX(-50%) translateY(200%);
  }
}
</style>
