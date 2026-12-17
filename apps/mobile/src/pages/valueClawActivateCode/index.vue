<script setup lang="ts">
import type { ValueClawFlashSaleItem, ValueClawFlashSaleMyRecord } from '@valulu/api/valueClaw'
import { api_valueClawFlashSaleGrab, api_valueClawFlashSaleList } from '@valulu/api/valueClaw'
import dayjs from 'dayjs'
import Copy from '@/components/Copy'
import { useRefresh } from '@/components/Refresh'
import SvgIcon from '@/components/SvgIcon'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'
import { $t } from '@/utils'
import ActivateActivityDetailModal from './components/ActivateActivityDetailModal.vue'
import ClaimRecordsPagination from './components/ClaimRecordsPagination.vue'

definePage({
  layout: false
})

const userStore = useUserStore()
const appStore = useAppStore()
const router = useRouter()
const toast = useToast()

const flashSales = ref<ValueClawFlashSaleItem[]>([])
const allRecords = ref<ValueClawFlashSaleMyRecord[]>([])
const flashListLoading = ref(userStore.isLogin)
const claimRecordsRef = useTemplateRef<InstanceType<typeof ClaimRecordsPagination>>('claimRecords')
const detailVisible = ref(false)

const grabLoadingId = ref<number | null>(null)

function sortFlashSales(list: ValueClawFlashSaleItem[]) {
  const rank = (sale: ValueClawFlashSaleItem) => {
    if (sale.displayStatus === 2) return 0
    if (sale.displayStatus === 1) return 1
    return 2
  }
  return [...list].sort((a, b) => {
    const order = rank(a) - rank(b)
    if (order !== 0) return order
    return dayjs(b.endTime).valueOf() - dayjs(a.endTime).valueOf()
  })
}

async function loadFlashList(options?: { silent?: boolean }) {
  if (!userStore.isLogin) {
    flashSales.value = []
    flashListLoading.value = false
    return
  }
  if (!options?.silent) {
    flashListLoading.value = true
    flashSales.value = []
  }
  try {
    const list = await api_valueClawFlashSaleList()
    flashSales.value = sortFlashSales(Array.isArray(list) ? list : [])
  } catch {
    flashSales.value = []
  } finally {
    if (!options?.silent) flashListLoading.value = false
  }
}

async function onRefresh() {
  if (!userStore.isLogin) return
  await loadFlashList({ silent: true })
  await claimRecordsRef.value?.reload?.()
}

watch(
  () => userStore.isLogin,
  isLogin => {
    if (isLogin) {
      void loadFlashList()
    } else {
      flashSales.value = []
      flashListLoading.value = false
    }
  }
)

onMounted(() => {
  if (userStore.isLogin) void loadFlashList()
})

useRefresh(() => onRefresh())

function goLogin() {
  router.push('/pages/login/login')
}

const loginPromptParts = computed(() => {
  const template = $t('valueClawActivate.heroLoginPrompt')
  const marker = '{login}'
  const index = template.indexOf(marker)
  if (index === -1) {
    return { before: template, after: '' }
  }
  return {
    before: template.slice(0, index),
    after: template.slice(index + marker.length)
  }
})

function toTime(value?: string | number | null) {
  const parsed = value !== undefined && value !== null ? dayjs(value) : null
  return parsed?.isValid() ? parsed : null
}

const saleWithTime = computed(() =>
  flashSales.value.map(sale => ({
    sale,
    start: toTime(sale.startTime),
    end: toTime(sale.endTime)
  }))
)

const activeLikeStatuses = new Set<ValueClawFlashSaleItem['displayStatus']>([1, 2, 3])

/** 下一场：待开始，或未开赛前的已关闭场次（接口常在开抢前返回 displayStatus=5） */
const upcomingNextRoundStatuses = new Set<ValueClawFlashSaleItem['displayStatus']>([1])

const now = ref(dayjs())

let clockTimer: ReturnType<typeof setInterval> | undefined

onMounted(() => {
  clockTimer = setInterval(() => {
    now.value = dayjs()
  }, 1000)
})

onUnmounted(() => {
  if (clockTimer) {
    clearInterval(clockTimer)
    clockTimer = undefined
  }
})

const ongoingEndTime = computed(() => {
  const current = now.value
  const ongoing = saleWithTime.value
    .filter(item =>
      activeLikeStatuses.has(item.sale.displayStatus)
      && item.start
      && item.end
      && (item.start.isSame(current) || item.start.isBefore(current))
      && item.end.isAfter(current)
    )
    .sort((a, b) => a.end!.valueOf() - b.end!.valueOf())[0]
  return ongoing?.end ?? null
})

const ongoingEndSaleTotalCount = computed(() => {
  const current = now.value
  const ongoing = saleWithTime.value
    .filter(item =>
      activeLikeStatuses.has(item.sale.displayStatus)
      && item.start
      && item.end
      && (item.start.isSame(current) || item.start.isBefore(current))
      && item.end.isAfter(current)
    )
    .sort((a, b) => a.end!.valueOf() - b.end!.valueOf())[0]
  return ongoing?.sale.totalQuota ?? null
})

const upcomingStartTime = computed(() => {
  const current = now.value
  const upcoming = saleWithTime.value
    .filter(item =>
      upcomingNextRoundStatuses.has(item.sale.displayStatus)
      && item.start
      && item.start.isAfter(current)
    )
    .sort((a, b) => a.start!.valueOf() - b.start!.valueOf())[0]
  return upcoming?.start ?? null
})

const showUpcoming = computed(() => !ongoingEndTime.value && !!upcomingStartTime.value)

const displayTimeLabelKey = computed(() => {
  if (showUpcoming.value) return 'valueClawActivate.roundStartTime'
  return 'valueClawActivate.roundEndTime'
})

const displayTime = computed(() => {
  if (showUpcoming.value) return upcomingStartTime.value
  return ongoingEndTime.value
})

const showTimeLabel = computed(() => !!displayTime.value)

const deadlineParts = computed(() => {
  if (!displayTime.value) return null
  const end = displayTime.value
  return {
    month: String(end.month() + 1).padStart(2, '0'),
    day: String(end.date()).padStart(2, '0'),
    hour: String(end.hour()).padStart(2, '0'),
    minute: String(end.minute()).padStart(2, '0'),
    second: String(end.second()).padStart(2, '0')
  }
})

/** 场次仍标记 grabbed 且领取记录显示激活码未过期 → 阻止重复抢码 */
function grabbedCodeStillBlocksRegrab(sale: ValueClawFlashSaleItem) {
  if (!sale.grabbed || !sale.myCode?.length) return false

  const record = allRecords.value.find(r => r.activationCode === sale.myCode)
  if (!record) return true

  const expire = toTime(record.expireTime)
  if (!expire?.isValid()) return true

  return expire.isAfter(now.value)
}

const grabbedWithCode = computed(() =>
  flashSales.value.find(s =>
    s.grabbed && s.myCode?.length && grabbedCodeStillBlocksRegrab(s)
  )
)

function canGrab(sale: ValueClawFlashSaleItem) {
  if (sale.remainCount <= 0) return false
  if (sale.displayStatus === 3 || sale.displayStatus === 4 || sale.displayStatus === 5) return false
  const grabOpen = sale.displayStatus === 2
    || (sale.displayStatus === 1 && isSaleInActiveWindow(sale))
  if (!grabOpen) return false
  if (!sale.grabbed) return true
  return !grabbedCodeStillBlocksRegrab(sale)
}

const targetGrabSale = computed(() =>
  flashSales.value.find(s => canGrab(s))
)

function isSaleInActiveWindow(sale: ValueClawFlashSaleItem, nowVal = now.value) {
  const start = toTime(sale.startTime)
  const end = toTime(sale.endTime)
  return activeLikeStatuses.has(sale.displayStatus)
    && !!start
    && !!end
    && (start.isSame(nowVal) || start.isBefore(nowVal))
    && end.isAfter(nowVal)
}

const hasOngoingRoundInWindow = computed(() =>
  flashSales.value.some(sale => isSaleInActiveWindow(sale, now.value))
)

/** 下一场：排除已进入时间窗的场次（避免顶部已显示结束时间，底部仍判为「未开始」） */
const nextUpcomingSale = computed(() => {
  const nowVal = now.value
  const list = flashSales.value
    .filter(sale => sale.displayStatus === 1)
    .map(sale => ({ sale, start: toTime(sale.startTime) }))
    .filter(item => item.start && item.start.isAfter(nowVal))
    .sort((a, b) => a.start!.valueOf() - b.start!.valueOf())
  return list[0]?.sale ?? null
})

/** 活动仍在时间窗内，但本场库存已清空（仍可等待下一轮提醒） */
const soldOutCurrentRoundSale = computed((): ValueClawFlashSaleItem | null => {
  if (flashListLoading.value || grabbedWithCode.value) return null
  if (targetGrabSale.value) return null
  const nowVal = now.value
  const inWindowSoldOut = flashSales.value.filter(s =>
    isSaleInActiveWindow(s, nowVal)
    && (s.remainCount === 0 || s.displayStatus === 3)
  )
  if (inWindowSoldOut.length) {
    return [...inWindowSoldOut].sort((a, b) =>
      dayjs(a.endTime).valueOf() - dayjs(b.endTime).valueOf()
    )[0] ?? null
  }
  return null
})

/** 存在下一场且当前不可抢码时展示下一轮倒计时（含本轮已抢完、已获得码等） */
const showNextRoundCountdown = computed(() =>
  !flashListLoading.value
  && !targetGrabSale.value
  && !!nextUpcomingSale.value
  && (!hasOngoingRoundInWindow.value || !!soldOutCurrentRoundSale.value || !!grabbedWithCode.value)
)

/** 仅下一场待开始、且非本轮抢完/已领码态时，主按钮展示「活动未开始」 */
const showNotStartedCta = computed(() =>
  showNextRoundCountdown.value
  && !soldOutCurrentRoundSale.value
  && !grabbedWithCode.value
)

const showNoEvent = computed(() => !flashListLoading.value && flashSales.value.length === 0)

const isCampaignEnded = computed(() => {
  return !flashListLoading.value
    && !showNoEvent.value
    && !hasOngoingRoundInWindow.value
    && !nextUpcomingSale.value
})

const claimButtonText = computed(() => {
  if (flashListLoading.value) return $t('common.loading')
  if (showNoEvent.value) return $t('valueClawActivate.claimNotStartedCta')
  if (grabbedWithCode.value) return $t('valueClawActivate.claimObtainedCta')
  if (isCampaignEnded.value) return $t('valueClawActivate.claimEndedCta')
  if (showNotStartedCta.value) return $t('valueClawActivate.claimNotStartedCta')
  if (soldOutCurrentRoundSale.value) return $t('valueClawActivate.claimNoQuota', { totalCount: 1000 })
  return $t('valueClawActivate.claimPrimaryCta')
})

const upcomingCountdownParts = computed(() => {
  if (!showNextRoundCountdown.value) return null
  const start = toTime(nextUpcomingSale.value?.startTime)
  if (!start) return null
  const diffSeconds = Math.max(0, start.diff(now.value, 'second'))
  if (!diffSeconds) return null

  const hours = Math.floor(diffSeconds / 3600)
  const minutes = Math.floor((diffSeconds % 3600) / 60)
  const seconds = diffSeconds % 60

  return {
    hour: String(hours).padStart(2, '0'),
    minute: String(minutes).padStart(2, '0'),
    second: String(seconds).padStart(2, '0')
  }
})

async function onPrimaryClaim() {
  if (!userStore.isLogin) {
    toast.warning({ msg: $t('valueClawActivate.loginTip') })
    return
  }
  const sale = targetGrabSale.value
  if (!sale) {
    toast.warning({ msg: $t('valueClawActivate.grabNoEvent') })
    return
  }
  grabLoadingId.value = sale.id
  try {
    await api_valueClawFlashSaleGrab(sale.id)
    toast.success({ msg: $t('valueClawActivate.grabSuccess') })
    await onRefresh()
  } finally {
    grabLoadingId.value = null
    await onRefresh()
  }
}

/** 距离下一轮开始倒计时归零时，触发与下拉刷新相同的逻辑 */
const nextRoundDiffSeconds = computed(() => {
  if (!showNextRoundCountdown.value) return null
  const start = toTime(nextUpcomingSale.value?.startTime)
  if (!start) return null
  return Math.max(0, start.diff(now.value, 'second'))
})

watch(nextRoundDiffSeconds, (seconds, prevSeconds) => {
  if (prevSeconds == null || prevSeconds <= 0) return
  if (seconds != null && seconds > 0) return
  void onRefresh()
})

function updateRecords(records: ValueClawFlashSaleMyRecord[]) {
  allRecords.value = records
}
const cdBox = 'cd-box flex flex-items-center flex-justify-center border border-solid border-[var(--v-border-brand-1)] bg-[var(--v-bg-brand-1-light)] px-12rpx py-8rpx min-w-56rpx'
const cdCol = 'flex flex-col flex-items-center gap-8rpx'
</script>

<template>
  <uni-layout name="default">
    <template #title>
      {{ $t('valueClawActivate.heroMainTitleApp') }}
    </template>

    <view class="activate-page">
      <scroll-view scroll-y class="activate-page__scroll">
        <view class="hero-section">
          <view class="flex flex-col flex-items-center gap-24rpx px-32rpx pb-32rpx pt-24rpx">
            <text class="text-body-1b color-text-brand-1 text-align-center">
              {{ $t('valueClawActivate.heroMainTitle') }}
            </text>
            <text class="text-caption-1 color-text-950 text-align-center">
              {{ $t('valueClawActivate.heroSubtitleFigma') }}
            </text>
            <text v-if="showTimeLabel" class="text-caption-1 color-text-950 text-align-center">
              {{ $t(displayTimeLabelKey) }}
            </text>
          </view>
          <view v-if="flashListLoading && userStore.isLogin" class="flex flex-col flex-items-center gap-16rpx pb-32rpx">
            <wd-loading />
            <text class="text-caption-1 color-text-500">
              {{ $t('common.loading') }}
            </text>
          </view>
          <!-- 活动进行中，结束时间 -->
          <view v-else-if="deadlineParts" class="flex flex-wrap flex-items-start flex-justify-center gap-20rpx pb-32rpx px-16rpx">
            <view class="flex gap-12rpx">
              <view :class="cdCol">
                <view :class="cdBox">
                  <text class="text-body-2b color-text-brand-1">
                    {{ deadlineParts.month }}
                  </text>
                </view>
                <text class="text-caption-1 color-text-950">
                  {{ $t('valueClawActivate.cdMonth') }}
                </text>
              </view>
              <view :class="cdCol">
                <view :class="cdBox">
                  <text class="text-body-2b color-text-brand-1">
                    {{ deadlineParts.day }}
                  </text>
                </view>
                <text class="text-caption-1 color-text-950">
                  {{ $t('valueClawActivate.cdDay') }}
                </text>
              </view>
            </view>
            <view class="flex flex-items-center flex-justify-center gap-0">
              <view :class="cdCol">
                <view :class="cdBox">
                  <text class="text-body-2b color-text-brand-1">
                    {{ deadlineParts.hour }}
                  </text>
                </view>
                <text class="text-caption-1 color-text-950">
                  {{ $t('valueClawActivate.cdHour') }}
                </text>
              </view>
              <text class="cd-sep text-body-2b color-text-brand-1 px-4rpx">
                :
              </text>
              <view :class="cdCol">
                <view :class="cdBox">
                  <text class="text-body-2b color-text-brand-1">
                    {{ deadlineParts.minute }}
                  </text>
                </view>
                <text class="text-caption-1 color-text-950">
                  {{ $t('valueClawActivate.cdMinute') }}
                </text>
              </view>
              <text class="cd-sep text-body-2b color-text-brand-1 px-4rpx">
                :
              </text>
              <view :class="cdCol">
                <view :class="cdBox">
                  <text class="text-body-2b color-text-brand-1">
                    {{ deadlineParts.second }}
                  </text>
                </view>
                <text class="text-caption-1 color-text-950">
                  {{ $t('valueClawActivate.cdSecond') }}
                </text>
              </view>
            </view>
          </view>
          <view v-else-if="!userStore.isLogin && !deadlineParts" class="flex flex-wrap flex-justify-center px-32rpx pb-32rpx">
            <text class="text-caption-1 color-text-500">
              {{ loginPromptParts.before }}
            </text>
            <text class="text-caption-1 color-text-brand-1" @click="goLogin">
              {{ $t('valueClawActivate.heroLoginWord') }}
            </text>
            <text class="text-caption-1 color-text-500">
              {{ loginPromptParts.after }}
            </text>
          </view>
          <view v-else class="pb-32rpx px-32rpx">
            <text class="text-caption-1 color-text-500 text-align-center block">
              {{ showNoEvent ? $t('valueClawActivate.claimNotStartedCta') : $t('valueClawActivate.countdownEnded') }}
            </text>
          </view>
          <view class="rules-link text-caption-1 color-text-brand-1 text-align-center pb-32rpx" @click="detailVisible = true">
            {{ $t('valueClawActivate.rulesLink') }}
          </view>
        </view>

        <view v-if="userStore.isLogin" class="claim-section px-32rpx py-32rpx">
          <view class="claim-panel border border-solid border-[var(--v-border-brand-1)] bg-[var(--v-bg-brand-1-light)] p-24rpx flex flex-col gap-24rpx">
            <view v-if="upcomingCountdownParts" class="flex flex-col flex-items-center gap-12rpx">
              <text class="text-caption-1 color-text-950">
                {{ $t('valueClawActivate.nextRoundCountdown') }}
              </text>
              <view class="w-full next-round-timer flex justify-center">
                <text class="next-round-timer__text text-body-2b">
                  {{ upcomingCountdownParts.hour }}:{{ upcomingCountdownParts.minute }}:{{ upcomingCountdownParts.second }}
                </text>
              </view>
            </view>

            <view class="status-panel border border-solid border-[var(--v-border-200)] bg-[var(--v-bg-000)] p-24rpx flex flex-col gap-16rpx">
              <template v-if="flashListLoading">
                <text class="text-caption-1 color-text-500 text-align-center">
                  {{ $t('common.loading') }}
                </text>
              </template>
              <template v-else-if="grabbedWithCode">
                <view class="flex flex-wrap flex-items-center gap-12rpx">
                  <view class="flex flex-items-center gap-8rpx">
                    <SvgIcon
                      icon="HappyFace"
                      :fixed-color="false"
                      :color="appStore.semanticColor.state.success['500']"
                      size="40rpx"
                      class="flex-shrink-0"
                    />
                    <text class="text-body-3b color-state-success-500">
                      {{ $t('valueClawActivate.statusClaimedTitle') }}
                    </text>
                  </view>
                  <text
                    class="text-caption-2 px-8rpx py-4rpx border border-solid"
                    :class="grabbedWithCode.myCodeActivated
                      ? 'border-[var(--v-border-brand-1)] bg-[var(--v-bg-brand-1-light)] color-text-brand-1'
                      : 'border-[var(--v-border-200)] color-text-500'"
                  >
                    {{
                      grabbedWithCode.myCodeActivated
                        ? $t('valueClawActivate.activatedBadge')
                        : $t('valueClawActivate.notActivatedBadge')
                    }}
                  </text>
                </view>
                <text class="text-caption-1 color-text-500">
                  {{ $t('valueClawActivate.statusClaimedDesc') }}
                </text>
                <view class="code-strip border border-solid border-[var(--v-border-brand-1)] bg-[var(--v-bg-brand-1-light)] p-16rpx flex flex-items-center gap-12rpx">
                  <text class="flex-1 break-all text-body-3 color-text-brand-1 min-w-0">
                    {{ grabbedWithCode.myCode }}
                  </text>
                  <Copy v-if="grabbedWithCode.myCode" :content="grabbedWithCode.myCode" :color="appStore.semanticColor.icon['brand-1']" />
                </view>
              </template>
              <template v-else>
                <template v-if="isCampaignEnded">
                  <view class="flex flex-items-center gap-8rpx">
                    <SvgIcon
                      icon="NoHappyFace"
                      :fixed-color="false"
                      :color="appStore.semanticColor.icon['500']"
                      size="40rpx"
                      class="flex-shrink-0"
                    />
                    <text class="text-body-3b color-text-500">
                      {{ $t('valueClawActivate.claimEndedNoCodeTitle') }}
                    </text>
                  </view>
                  <text class="text-caption-1 color-text-500">
                    {{ $t('valueClawActivate.claimEndedNoCodeDesc') }}
                  </text>
                </template>
                <template v-else>
                  <text class="text-body-3b color-text-950">
                    {{ $t('valueClawActivate.statusNotClaimedTitle') }}
                  </text>
                  <text class="text-caption-1 color-text-500">
                    {{ $t('valueClawActivate.statusNotClaimedDescApp') }}
                  </text>
                </template>
              </template>
            </view>
            <wd-button
              type="primary"
              block
              size="large"
              :loading="flashListLoading || grabLoadingId !== null"
              :disabled="flashListLoading || !!grabbedWithCode || isCampaignEnded || showNotStartedCta || showNoEvent || !targetGrabSale || !!soldOutCurrentRoundSale"
              @click="onPrimaryClaim"
            >
              {{ claimButtonText }}
            </wd-button>
            <text v-if="soldOutCurrentRoundSale && !nextUpcomingSale" class="text-caption-2 color-text-500 text-align-center block">
              {{ $t('valueClawActivate.claimRoundSoldOutBanner') }}
            </text>
            <text v-if="!flashListLoading && (!soldOutCurrentRoundSale || nextUpcomingSale)" class="text-caption-2 color-text-500 text-align-center block">
              {{ $t('valueClawActivate.claimHint') }}
            </text>
          </view>
        </view>

        <view class="records-section">
          <text class="records-title text-body-2b color-text-950 px-32rpx pt-8rpx pb-16rpx block">
            {{ $t('valueClawActivate.claimRecordsTitle') }}
          </text>
          <ClaimRecordsPagination v-if="userStore.isLogin" ref="claimRecords" class="records-block" @update-records="updateRecords" />
          <view v-else class="px-32rpx pb-48rpx">
            <text class="text-caption-1 color-text-500">
              {{ $t('valueClawActivate.loginTip') }}
            </text>
          </view>
        </view>
      </scroll-view>
    </view>

    <ActivateActivityDetailModal v-model="detailVisible" />
  </uni-layout>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.uni.less';

.activate-page {
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
  background-color: var(--v-bg-000);
}

.activate-page__scroll {
  flex: 1;
  min-height: 0;
  height: 0;
}

.hero-section {
  background-color: var(--v-bg-brand-1-light);
}

.hero-badge {
  position: relative;
  text {
    border: 2rpx solid var(--v-border-brand-1);
    background-color: var(--v-bg-brand-1-light);
    padding: 8rpx 24rpx;
  }
}

.cd-sep {
  align-self: flex-start;
  padding-top: 8rpx;
}

.claim-section {
  background-color: var(--v-bg-000);
}

.next-round-timer {
  background-color: var(--v-text-brand-1);
  padding: 12rpx 32rpx;
  border-radius: 0;
}

.next-round-timer__text {
  color: #ffffff;
}

.records-section {
  background-color: var(--v-bg-000);
  padding-bottom: 48rpx;
}

.records-block {
  width: 100%;
}
</style>
