<script setup lang="ts">
import type { ExchangeCoinInfo } from '@valulu/api/track'
import { api_getExchangeCoinInfo } from '@valulu/api/track'
import { useDebounceFn, useResizeObserver, useWindowSize } from '@vueuse/core'
import { useWatcher } from 'alova/client'
import { Pane, Splitpanes } from 'splitpanes'
import { useUserStore } from '@/stores/user'
import CoinInfo from './components/CoinInfo/index.vue'
import RightTabs from './components/RightTabs/index.vue'
import Tabs from './components/Tabs/index.vue'
import TokenHistory from './components/TokenHistory.vue'
import TVChart from './components/TVChart.vue'
import { reloadEventBus } from './eventBus'
import * as InjectionKeys from './injectionKeys'
import 'splitpanes/dist/splitpanes.css'

/** 左侧图表/交易区所需最小高度；右侧 SSE 内容更高时由右侧撑开整体 */
const TOKEN_PAGE_MIN_HEIGHT = 1400
const RIGHT_PANE_WIDTH = 400

const route = useRoute()
const router = useRouter()
const { getUserInfo } = useUserStore()
const { width: windowWidth } = useWindowSize()

getUserInfo()

const keyword = computed<number | undefined>(() => (route.query.keyword ? Number(route.query.keyword) : 1027))
const rightPaneSize = computed(() => RIGHT_PANE_WIDTH / windowWidth.value * 100)

const { data: coinInfo, send } = useWatcher(
  () => {
    return api_getExchangeCoinInfo({
      keyword: keyword.value
    })
  },
  [keyword],
  {
    immediate: true
  }
)

provide(InjectionKeys.coinInfo, coinInfo)

const rightPaneRef = useTemplateRef<HTMLElement>('rightPane')
const bodyHeight = ref(TOKEN_PAGE_MIN_HEIGHT)

const bodyStyle = computed(() => ({
  height: `${bodyHeight.value}px`,
  minHeight: `${TOKEN_PAGE_MIN_HEIGHT}px`
}))

function syncBodyHeight() {
  const el = rightPaneRef.value
  if (!el) {
    bodyHeight.value = TOKEN_PAGE_MIN_HEIGHT
    return
  }

  bodyHeight.value = Math.max(TOKEN_PAGE_MIN_HEIGHT, el.scrollHeight)
}

const syncBodyHeightDebounced = useDebounceFn(syncBodyHeight, 50)

useResizeObserver(rightPaneRef, () => {
  syncBodyHeightDebounced()
})

onMounted(() => {
  nextTick(() => syncBodyHeight())
})

watch(keyword, async () => {
  await nextTick()
  syncBodyHeight()
})

function handleChangeToken(item: ExchangeCoinInfo) {
  router.push({
    path: '/token',
    query: {
      keyword: item.keyword
    }
  })
}

function onReload() {
  send()
  reloadEventBus.emit()
}
</script>

<template>
  <v-page max-width="unset" no-padding>
    <TokenHistory @change="handleChangeToken" @reload="onReload" />
    <div class="token-page-body" :style="bodyStyle">
      <Splitpanes class="token-main-splitpanes">
        <Pane :size="100 - rightPaneSize" :min-size="48">
          <div class="token-main-pane">
            <CoinInfo
              style="border-bottom: solid 2px var(--v-border-200)"
              @favor="favor => (coinInfo!.favor = favor)"
            />
            <div class="token-main-pane__chart flex-1 overflow-hidden">
              <Splitpanes horizontal class="token-chart-splitpanes">
                <Pane :size="45" :min-size="20">
                  <TVChart />
                </Pane>
                <Pane :size="55" :min-size="20">
                  <Tabs :coin-info="coinInfo" />
                </Pane>
              </Splitpanes>
            </div>
          </div>
        </Pane>
        <Pane
          :size="rightPaneSize"
          :min-size="rightPaneSize"
          :max-size="40"
        >
          <div ref="rightPane" class="token-right-pane">
            <RightTabs />
          </div>
        </Pane>
      </Splitpanes>
    </div>
  </v-page>
</template>

<style scoped lang="less">
.token-page-body {
  /* 高度由 script 中 max(最小高度, 右侧内容高度) 显式写入，保证 Splitpanes 可拖动 */
  box-sizing: border-box;
}

.token-main-pane {
  height: 100%;
  display: flex;
  flex-direction: column;
  min-width: 0;
  border: solid 2px var(--v-border-200);
  border-bottom: none;
  border-top-width: 0;
  border-right-width: 0;
}

.token-right-pane {
  height: 100%;
  /* 不锁死 overflow，以便 SSE 等内容把自身撑高，再反推整体高度 */
  min-height: 100%;
  min-width: 0;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  border: solid 2px var(--v-border-200);
  border-bottom: none;
  border-top-width: 0;
  border-left-width: 0;
}
</style>

<style lang="scss">
.token-main-splitpanes {
  height: 100%;
  width: 100%;

  > .splitpanes__splitter {
    min-width: 4px;
    background-color: var(--v-border-200);
    cursor: col-resize;

    &:hover {
      background-color: var(--v-border-300);
    }
  }
}

.token-chart-splitpanes.splitpanes--horizontal {
  height: 100%;

  > .splitpanes__splitter {
    min-height: 4px;
    background-color: var(--v-border-200);
    cursor: row-resize;

    &:hover {
      background-color: var(--v-border-300);
    }
  }
}
</style>
