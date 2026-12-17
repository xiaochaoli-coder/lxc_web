<script setup lang="ts">
import type { Icon } from '@/components/SvgIcon'
import { api_searchKeyword } from '@valulu/api/track'
import { useRequest } from 'alova/client'
import CoinImage from '@/components/CoinImage'
import PercentChange from '@/components/PercentChange'
import SvgIcon from '@/components/SvgIcon'
import { useAppStore } from '@/stores/app.ts'
import { $b } from '@/utils'

const trendingData = ref<Array<any>>([])
const { loading } = useRequest(() => api_searchKeyword({
  search: '',
  page: 1,
  pageSize: 20
})).onSuccess(({ data }) => {
  trendingData.value = [...data.list, ...data.list]
})

const appStore = useAppStore()

interface IconOption {
  icon: Icon
  color: string
}
const getIconResult = new Map<string | number, IconOption>()
function getIconOption(percent: string | number): IconOption {
  if (getIconResult.has(percent)) {
    return getIconResult.get(percent)!
  }
  const result = $b(percent).comparedTo(0)
  switch (result) {
    case 1:
      getIconResult.set(percent, {
        icon: 'GraphArrowIncrease',
        color: appStore.semanticColor.state.success['500']
      })
      break
    case -1:
      getIconResult.set(percent, {
        icon: 'GraphArrowDecrease',
        color: appStore.semanticColor.state.error['500']
      })
      break
    default:
      getIconResult.set(percent, {
        icon: 'Subtract1',
        color: appStore.semanticColor.icon['500']
      })
      break
  }
  return getIconResult.get(percent)!
}

const router = useRouter()

function handleToTokenDetail(data: any) {
  router.push({
    name: 'Token',
    query: {
      keyword: data.keyword
    }
  })
}

const animation = ref(false)

onMounted(() => {
  /**
   * 处理 Safari 无法默认播放动画的问题
   */
  setTimeout(() => {
    animation.value = true
  }, 1000)
})
</script>

<template>
  <div class="trending">
    <div class="scroller" :class="animation && 'animation'">
      <div
        v-for="(item, index) in trendingData"
        :key="index"
        class="flex flex-items-center gap-8px text-body-3b cursor-pointer"
        @click="handleToTokenDetail(item)"
      >
        <CoinImage v-if="item.icon" :src="item.icon" size="24" />
        <SvgIcon v-else icon="Star2" size="24" :color="appStore.semanticColor.icon['brand-1']" />
        <div class="color-text-brand-1">
          {{ item.symbol }}
        </div>
        <div class="color-text-950">
          ${{ $b(item.price).toPrice() }}
        </div>
        <PercentChange :percent="item.percentChange24h" class="text-caption-1b" icon-size="20" />
      </div>
    </div>
  </div>
</template>

<style scoped lang="less">
.trending {
  height: 64px;
  background: var(--v-bg-000);
  border-top: 4px solid var(--v-border-brand-1);
  border-bottom: 4px solid var(--v-border-brand-1);
  overflow: hidden;
  position: relative;

  .scroller {
    width: max-content;
    height: 100%;
    display: flex;
    align-items: center;
    gap: 20px;
  }

  .animation {
    animation: scroll 60s linear infinite;

    &:hover {
      animation-play-state: paused;
    }
  }

  @keyframes scroll {
    0% {
      transform: translateX(0);
    }
    100% {
      transform: translateX(-50%);
    }
  }
}
</style>
