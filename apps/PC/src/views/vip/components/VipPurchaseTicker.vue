<script setup lang="ts">
import type { VipRecentPurchaseItem } from '@valulu/api/order'
import { api_getVipRecentPurchases } from '@valulu/api/order'
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { formatVipPurchaseTickerLine } from '@/views/vip/vipPurchaseTickerCopy'

/** 轮播切换间隔（ms）。播放到末尾一条并完成一次追加请求后进入下一条。 */
const CAROUSEL_INTERVAL_MS = 4800

const { locale } = useI18n()

const loading = ref(true)
const rawList = ref<VipRecentPurchaseItem[]>([])
const currentIndex = ref(0)

let rotateTimer: ReturnType<typeof setInterval> | undefined
/** 避免请求耗时超过间隔时并重触发 tick（最后一条拉回 + fetch）叠执行 */
let carouselTickInflight = false

const filteredItems = computed(() => rawList.value.filter(item => item.bizType === 1))

/** 仅在有数据且请求结束后挂载根节点；加载中不渲染任何 DOM */
const canShowTicker = computed(() => !loading.value && filteredItems.value.length > 0)

watch(filteredItems, items => {
  if (!items.length) {
    currentIndex.value = 0
    return
  }
  if (currentIndex.value >= items.length)
    currentIndex.value = items.length - 1
})

const currentFormattedLine = computed(() => {
  const items = filteredItems.value
  if (!items.length)
    return ''
  const item = items[currentIndex.value] ?? items[0]
  return formatVipPurchaseTickerLine(item, locale.value)
})

const transitionSlideKey = computed(() => {
  const items = filteredItems.value
  const item = items[currentIndex.value]
  const accountSnippet = item?.userAccount.slice(0, 12) ?? ''
  return `${locale.value}-${currentIndex.value}-${items.length}-${accountSnippet}`
})

function itemSignature(item: VipRecentPurchaseItem): string {
  return `${item.bizType}:${item.durationType}:${item.permissionType}:${item.userAccount}`
}

/**
 * 将轮询结果接到 rawList 末尾；按「业务字段+账号」去重，避免同一响应反复追加撑爆队列。
 */
function appendPollPayload(incoming: VipRecentPurchaseItem[]) {
  if (!incoming.length)
    return
  const existed = new Set(rawList.value.map(itemSignature))
  for (const row of incoming) {
    const sig = itemSignature(row)
    if (!existed.has(sig)) {
      existed.add(sig)
      rawList.value.push(row)
    }
  }
}

async function fetchAndAppendPollBatch(): Promise<void> {
  try {
    const data = await api_getVipRecentPurchases()
    if (!Array.isArray(data) || !data.length)
      return
    appendPollPayload(data)
  } catch (error) {
    console.error('[VipPurchaseTicker] poll append failed:', error)
  }
}

/**
 * 从当前条进到下一条：
 * - 若当前为过滤后列表的最后一条（含仅 1 条时的「首尾相接」语义），先发请求再把新条目 append，再顺延下标。
 */
async function tickCarouselAdvance() {
  if (carouselTickInflight)
    return
  const itemsSnapshot = filteredItems.value
  if (!itemsSnapshot.length)
    return

  carouselTickInflight = true
  try {
    const lastIdx = itemsSnapshot.length - 1
    const atTail = currentIndex.value >= lastIdx

    if (atTail)
      await fetchAndAppendPollBatch()

    const lenAfter = filteredItems.value.length
    if (!lenAfter)
      return

    currentIndex.value = (currentIndex.value + 1) % lenAfter
  } finally {
    carouselTickInflight = false
  }
}

function clearRotateTimer() {
  if (rotateTimer === undefined)
    return
  clearInterval(rotateTimer)
  rotateTimer = undefined
}

function setupRotateTimer() {
  clearRotateTimer()
  if (!filteredItems.value.length)
    return
  rotateTimer = window.setInterval(() => void tickCarouselAdvance(), CAROUSEL_INTERVAL_MS)
}

async function fetchListOnce() {
  loading.value = true
  try {
    const data = await api_getVipRecentPurchases()
    rawList.value = Array.isArray(data) ? data : []
  } catch (error) {
    console.error('[VipPurchaseTicker] initial fetch failed:', error)
    rawList.value = []
  } finally {
    loading.value = false
    setupRotateTimer()
  }
}

onMounted(() => {
  fetchListOnce().then()
})

onBeforeUnmount(() => {
  clearRotateTimer()
})
</script>

<template>
  <div class="h-44px">
    <Transition
      name="vip-purchase-ticker-root"
      appear
    >
      <div
        v-if="canShowTicker"
        class="vip-purchase-ticker"
        role="status"
      >
        <div class="vip-purchase-ticker__stage">
          <Transition name="vip-purchase-ticker-line">
            <div
              :key="transitionSlideKey"
              class="vip-purchase-ticker-line-wrap"
            >
              <p class="vip-purchase-ticker__text">
                {{ currentFormattedLine }}
              </p>
            </div>
          </Transition>
        </div>
      </div>
    </Transition>
  </div>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.less';

/*
 * fixed 浮于 Header 下沿，不参与文档流，不推高下方内容，避免挂载/淡入时整页抖动。
 * 层级须低于浮动工具入口（z-index: 1200）。
 */
.vip-purchase-ticker {
  inset-inline: 0;
  top: var(--header-height, 64px);
  z-index: 34;
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  min-height: 40px;
  padding: 2px 16px;
  overflow: hidden;
  border-top: 2px solid var(--v-border-brand-1);
  border-bottom: 2px solid var(--v-border-brand-1);
  background: var(--v-bg-000);
}

.vip-purchase-ticker__stage {
  position: relative;
  width: 100%;
  /* 一行字高 + translateY(±12) 余量；条总高约 40px (=2+36+2) */
  height: 36px;
  overflow: hidden;
}

/* 占位层仅用 translateY 做由下而上切换，不包含 translateX，避免居中与位移打架 */
.vip-purchase-ticker-line-wrap {
  position: absolute;
  inset-inline: 0;
  inset-block: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.vip-purchase-ticker__text {
  .text-body-3();
  width: min(920px, 100%);
  max-width: 100%;
  margin: 0;
  padding: 0 8px;
  box-sizing: border-box;
  text-align: center;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--v-text-950);
  backface-visibility: hidden;
}

/* 单条文案：下层移出 / 下层移入交叉，保持固定高度容器，避免出现 out-in 空档 */

.vip-purchase-ticker-line-enter-active {
  transition:
    opacity 260ms ease-out,
    transform 260ms cubic-bezier(0.22, 1, 0.36, 1);
  z-index: 1;
}

.vip-purchase-ticker-line-leave-active {
  transition:
    opacity 260ms ease-out,
    transform 260ms cubic-bezier(0.22, 1, 0.36, 1);
  z-index: 0;
}

.vip-purchase-ticker-line-enter-from {
  opacity: 0;
  transform: translateY(12px);
}

.vip-purchase-ticker-line-leave-to {
  opacity: 0;
  transform: translateY(-12px);
}

/* 整条：挂载时淡入，卸载前淡出（0.3s） */
.vip-purchase-ticker-root-enter-active,
.vip-purchase-ticker-root-appear-active {
  transition: opacity 0.3s ease;
}

.vip-purchase-ticker-root-enter-from,
.vip-purchase-ticker-root-appear-from {
  opacity: 0;
}

.vip-purchase-ticker-root-leave-active {
  transition: opacity 0.3s ease;
}

.vip-purchase-ticker-root-leave-to {
  opacity: 0;
}

@media (prefers-reduced-motion: reduce) {
  .vip-purchase-ticker-root-enter-active,
  .vip-purchase-ticker-root-appear-active,
  .vip-purchase-ticker-root-leave-active {
    transition-duration: 0.12s;
  }

  .vip-purchase-ticker-line-enter-active,
  .vip-purchase-ticker-line-leave-active {
    transition-duration: 120ms;
    transition-property: opacity;
  }

  .vip-purchase-ticker-line-enter-from,
  .vip-purchase-ticker-line-leave-to {
    transform: none;
  }
}
</style>
