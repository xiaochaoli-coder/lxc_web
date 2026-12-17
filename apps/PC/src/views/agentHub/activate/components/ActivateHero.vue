<script setup lang="ts">
import type { ValueClawFlashSaleItem } from '@valulu/api/valueClaw'
import dayjs from 'dayjs'
import { useRouter } from 'vue-router'

interface Props {
  flashSales: ValueClawFlashSaleItem[]
  /** 未登录且无场次数据时展示登录提示（接口需登录，不请求则不展示倒计时） */
  isLogin: boolean
  /** 已登录拉取场次列表期间为 true，用于与「无活动」区分 */
  flashListLoading: boolean
}

const props = defineProps<Props>()

const router = useRouter()

function goLogin() {
  router.push('/login')
}

const box = 'box-border flex min-h-48px min-w-48px flex-items-center flex-justify-center border border-solid border-[var(--v-border-brand-1)] bg-[var(--v-bg-brand-1-light)] p-8px'
const col = 'flex flex-col flex-items-center gap-8px'

function toTime(value?: string | number) {
  const parsed = value !== undefined && value !== null ? dayjs(value) : null
  return parsed?.isValid() ? parsed : null
}

const saleWithTime = computed(() =>
  props.flashSales.map(sale => ({
    sale,
    start: toTime(sale.startTime),
    end: toTime(sale.endTime)
  }))
)

const activeLikeStatuses = new Set<ValueClawFlashSaleItem['displayStatus']>([1, 2, 3])

/** 展示优先级：按真实时间+状态判断进行中 > 下一场开始 */
const displaySale = computed(() => {
  const now = dayjs()
  const ongoing = saleWithTime.value
    .filter(item =>
      activeLikeStatuses.has(item.sale.displayStatus)
      && item.start
      && item.end
      && (item.start.isSame(now) || item.start.isBefore(now))
      && item.end.isAfter(now)
    )
    .sort((a, b) => a.end!.valueOf() - b.end!.valueOf())[0]
  if (ongoing?.sale) return ongoing.sale

  const nextUpcoming = saleWithTime.value
    .filter(item =>
      item.sale.displayStatus === 1
      && item.start
      && item.start.isAfter(now)
    )
    .sort((a, b) => a.start!.valueOf() - b.start!.valueOf())[0]
  if (nextUpcoming?.sale) return nextUpcoming.sale

  return null
})

const ongoingEndTime = computed(() => {
  const now = dayjs()
  const ongoing = saleWithTime.value
    .filter(item =>
      activeLikeStatuses.has(item.sale.displayStatus)
      && item.start
      && item.end
      && (item.start.isSame(now) || item.start.isBefore(now))
      && item.end.isAfter(now)
    )
    .sort((a, b) => a.end!.valueOf() - b.end!.valueOf())[0]
  return ongoing?.end ?? null
})

const upcomingStartTime = computed(() => {
  const now = dayjs()
  const upcoming = saleWithTime.value
    .filter(item =>
      item.sale.displayStatus === 1
      && item.start
      && item.start.isAfter(now)
    )
    .sort((a, b) => a.start!.valueOf() - b.start!.valueOf())[0]
  return upcoming?.start ?? null
})

const showUpcoming = computed(() => !ongoingEndTime.value && !!upcomingStartTime.value)

/** 接口返回空列表：未配置活动，与整场结束后的占位文案区分 */
const noFlashSalesConfigured = computed(() =>
  props.isLogin && !props.flashListLoading && !props.flashSales.length
)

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
</script>

<template>
  <section class="flex h-[480px] flex-col flex-items-center flex-justify-center bg-[var(--v-bg-brand-1-light)]">
    <div class="w-full flex flex-col flex-items-center gap-24px">
      <div class="flex flex-col flex-items-center gap-24px">
        <div class="border border-solid border-[var(--v-border-brand-1)] bg-[var(--v-bg-brand-1-light)] px-24px py-8px">
          <span class="text-caption-1 color-text-brand-1">{{ $t('valueClawActivate.heroBadge') }}</span>
        </div>
        <h1 class="m-0 max-w-full text-balance text-headline-1 color-text-brand-1 max-md:text-headline-3">
          {{ $t('valueClawActivate.heroMainTitle') }}
        </h1>
        <p class="m-0 text-body-2 color-text-950">
          {{ $t('valueClawActivate.heroSubtitleFigma') }}
        </p>
        <p v-if="showTimeLabel" class="m-0 text-caption-1 color-text-950">
          {{ $t(displayTimeLabelKey) }}
        </p>
      </div>

      <div
        v-if="flashListLoading && isLogin"
        class="flex flex-col flex-items-center gap-12px"
      >
        <t-loading size="medium" />
        <p class="m-0 text-caption-1 color-text-500">
          {{ $t('common.loading') }}
        </p>
      </div>
      <div
        v-else-if="deadlineParts"
        class="flex flex-wrap flex-items-start flex-justify-center gap-24px"
      >
        <div class="flex gap-8px">
          <div :class="col">
            <div :class="box">
              <span class="text-body-2b color-text-brand-1">{{ deadlineParts.month }}</span>
            </div>
            <span class="text-caption-1 color-text-950">{{ $t('valueClawActivate.cdMonth') }}</span>
          </div>
          <div :class="col">
            <div :class="box">
              <span class="text-body-2b color-text-brand-1">{{ deadlineParts.day }}</span>
            </div>
            <span class="text-caption-1 color-text-950">{{ $t('valueClawActivate.cdDay') }}</span>
          </div>
        </div>
        <div class="flex flex-wrap flex-items-center flex-justify-center gap-0">
          <div :class="col">
            <div :class="box">
              <span class="text-body-2b color-text-brand-1">{{ deadlineParts.hour }}</span>
            </div>
            <span class="text-caption-1 color-text-950">{{ $t('valueClawActivate.cdHour') }}</span>
          </div>
          <span class="flex h-48px flex-items-center self-start px-8px text-body-2b color-text-brand-1" aria-hidden="true">:</span>
          <div :class="col">
            <div :class="box">
              <span class="text-body-2b color-text-brand-1">{{ deadlineParts.minute }}</span>
            </div>
            <span class="text-caption-1 color-text-950">{{ $t('valueClawActivate.cdMinute') }}</span>
          </div>
          <span class="flex h-48px flex-items-center self-start px-8px text-body-2b color-text-brand-1" aria-hidden="true">:</span>
          <div :class="col">
            <div :class="box">
              <span class="text-body-2b color-text-brand-1">{{ deadlineParts.second }}</span>
            </div>
            <span class="text-caption-1 color-text-950">{{ $t('valueClawActivate.cdSecond') }}</span>
          </div>
        </div>
      </div>
      <i18n-t
        v-else-if="!isLogin && !deadlineParts"
        keypath="valueClawActivate.heroLoginPrompt"
        tag="p"
        class="m-0 text-caption-1 color-text-500"
      >
        <template #login>
          <t-link theme="primary" hover="color" class="text-caption-1" @click="goLogin">
            {{ $t('valueClawActivate.heroLoginWord') }}
          </t-link>
        </template>
      </i18n-t>
      <p
        v-else-if="noFlashSalesConfigured"
        class="m-0 text-caption-1 color-text-500"
      >
        {{ $t('valueClawActivate.claimNotStartedCta') }}
      </p>
      <p v-else class="m-0 text-caption-1 color-text-500">
        {{ $t('valueClawActivate.countdownEnded') }}
      </p>
    </div>
  </section>
</template>
