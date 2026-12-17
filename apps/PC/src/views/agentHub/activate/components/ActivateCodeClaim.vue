<script setup lang="ts">
import type { ValueClawFlashSaleItem, ValueClawFlashSaleMyRecord } from '@valulu/api/valueClaw'
import { api_valueClawActivation, api_valueClawFlashSaleGrab } from '@valulu/api/valueClaw'
import { useIntervalFn } from '@vueuse/core'
import dayjs from 'dayjs'
import { MessagePlugin } from 'tdesign-vue-next'
import Copy from '@/components/Copy'
import SvgIcon from '@/components/SvgIcon'
import { useAppStore } from '@/stores/app.ts'
import { useUserStore } from '@/stores/user'
import { $t, checkLogin } from '@/utils'

interface Props {
  sales: ValueClawFlashSaleItem[]
  /** 场次列表请求中，勿按空列表判断活动结束 */
  flashListLoading: boolean
  /** 与场次 grabbed/myCode 对照：激活码失效后可再次抢码 */
  claimRecords: ValueClawFlashSaleMyRecord[]
  /** 领取记录加载完成前，对已 grabbed 场次保守视为仍占用 */
  claimRecordsLoading: boolean
}

const props = defineProps<Props>()

const emit = defineEmits<{
  refresh: []
}>()

// TODO: 临时——售罄主按钮文案中的数量前端写死 1000；确认产品/接口后改为 soldOutCurrentRoundSale.totalQuota
const ROUND_SOLD_OUT_DISPLAY_COUNT = 1000

const userStore = useUserStore()
const appStore = useAppStore()

const activationCode = ref('')
const activateLoading = ref(false)
const grabLoadingId = ref<number | null>(null)

function toTime(value?: string | number | null) {
  const parsed = value !== undefined && value !== null ? dayjs(value) : null
  return parsed?.isValid() ? parsed : null
}

const now = ref(dayjs())
useIntervalFn(() => {
  now.value = dayjs()
}, 1000)

/** 场次仍标记 grabbed 且领取记录显示激活码未过期 → 阻止重复抢码 */
function grabbedCodeStillBlocksRegrab(sale: ValueClawFlashSaleItem) {
  if (!sale.grabbed || !sale.myCode?.length) return false
  if (props.claimRecordsLoading) return true

  const record = props.claimRecords.find(r => r.activationCode === sale.myCode)
  if (!record) return true

  const expire = toTime(record.expireTime)
  if (!expire?.isValid()) return true

  return expire.isAfter(now.value)
}

const grabbedWithCode = computed(() =>
  props.sales.find(s =>
    s.grabbed && s.myCode?.length && grabbedCodeStillBlocksRegrab(s)
  )
)

function canGrab(sale: ValueClawFlashSaleItem) {
  if (sale.displayStatus !== 2 || sale.remainCount <= 0) return false
  if (!sale.grabbed) return true
  return !grabbedCodeStillBlocksRegrab(sale)
}

const targetGrabSale = computed(() =>
  props.sales.find(s => canGrab(s))
)

/** 与 ActivateHero 一致：待开始 / 进行中 / 已抢完 仍在本轮时间窗内视为活动未结束 */
const activeLikeStatuses = new Set<ValueClawFlashSaleItem['displayStatus']>([1, 2, 3])

function isSaleInActiveWindow(sale: ValueClawFlashSaleItem, nowVal = now.value) {
  const start = toTime(sale.startTime)
  const end = toTime(sale.endTime)
  return activeLikeStatuses.has(sale.displayStatus)
    && !!start
    && !!end
    && (start.isSame(nowVal) || start.isBefore(nowVal))
    && end.isAfter(nowVal)
}

/** 下一场：仅 displayStatus=1（待开始）；5=已关闭不计入下一轮 */
const nextUpcomingSale = computed(() => {
  const nowVal = now.value
  const list = props.sales
    .filter(sale => sale.displayStatus === 1)
    .map(sale => ({ sale, start: toTime(sale.startTime) }))
    .filter(item => item.start && item.start.isAfter(nowVal))
    .sort((a, b) => a.start!.valueOf() - b.start!.valueOf())
  return list[0]?.sale ?? null
})

const hasOngoingRoundInWindow = computed(() =>
  props.sales.some(sale => isSaleInActiveWindow(sale, now.value))
)

/** 活动仍在时间窗内，但本场库存已清空（仍可等待下一轮提醒） */
const soldOutCurrentRoundSale = computed((): ValueClawFlashSaleItem | null => {
  if (props.flashListLoading || props.claimRecordsLoading || grabbedWithCode.value) return null
  if (targetGrabSale.value) return null
  const nowVal = now.value
  const inWindowSoldOut = props.sales.filter(s =>
    isSaleInActiveWindow(s, nowVal)
    && (s.remainCount === 0 || s.displayStatus === 3)
  )
  if (inWindowSoldOut.length) {
    return [...inWindowSoldOut].sort((a, b) =>
      dayjs(a.endTime).valueOf() - dayjs(b.endTime).valueOf()
    )[0] ?? null
  }
  // 接口 displayStatus=3 但时间窗已结束时，仍展示本轮抢完态（优先最近结束的一场）
  const soldOutByStatus = props.sales.filter(s => s.displayStatus === 3)
  if (!soldOutByStatus.length) return null
  return [...soldOutByStatus].sort((a, b) =>
    dayjs(b.endTime).valueOf() - dayjs(a.endTime).valueOf()
  )[0] ?? null
})

/** 存在下一场且当前不可抢码时展示下一轮倒计时（含本轮已抢完、已获得码等） */
const showNextRoundCountdown = computed(() =>
  !props.flashListLoading
  && !targetGrabSale.value
  && !!nextUpcomingSale.value
)

/** 仅下一场待开始、且非本轮抢完/已领码态时，主按钮展示「活动未开始」 */
const showNotStartedCta = computed(() =>
  showNextRoundCountdown.value
  && !soldOutCurrentRoundSale.value
  && !grabbedWithCode.value
)

/** 后端未返回任何场次，与「整场活动自然结束」区分 */
const noFlashSalesConfigured = computed(() =>
  !props.flashListLoading && !props.sales.length
)

const isCampaignEnded = computed(() =>
  !props.flashListLoading
  && !!props.sales.length
  && !hasOngoingRoundInWindow.value
  && !nextUpcomingSale.value
)

const claimButtonText = computed(() => {
  if (props.flashListLoading) return $t('common.loading')
  if (grabbedWithCode.value) return $t('valueClawActivate.claimObtainedCta')
  if (noFlashSalesConfigured.value) return $t('valueClawActivate.claimNotStartedCta')
  if (isCampaignEnded.value) return $t('valueClawActivate.claimEndedCta')
  if (soldOutCurrentRoundSale.value) {
    return $t('valueClawActivate.claimRoundSoldOutCta', { count: ROUND_SOLD_OUT_DISPLAY_COUNT })
  }
  if (showNotStartedCta.value) return $t('valueClawActivate.claimNotStartedCta')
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

/**
 * 倒计时展示期间锁定下一场开抢时间。
 * 到点后 nextUpcomingSale 会因 start.isAfter(now) 立即变为 null，若仅 watch 剩余秒数会漏触发 reload。
 */
const pinnedNextRoundStartMs = ref<number | null>(null)

watch(
  () => {
    if (!showNextRoundCountdown.value) return null
    return toTime(nextUpcomingSale.value?.startTime)?.valueOf() ?? null
  },
  startMs => {
    if (startMs) pinnedNextRoundStartMs.value = startMs
  },
  { immediate: true }
)

watch(now, () => {
  const startMs = pinnedNextRoundStartMs.value
  if (!startMs) return
  if (now.value.valueOf() < startMs) return
  pinnedNextRoundStartMs.value = null
  appStore.reload()
})

async function onActivate() {
  if (!checkLogin()) {
    MessagePlugin.warning({ content: $t('valueClawActivate.loginTip') }).then()
    return
  }
  const code = activationCode.value.trim()
  if (!code.length) {
    MessagePlugin.warning({ content: $t('valueClawActivate.codeRequired') }).then()
    return
  }
  activateLoading.value = true
  try {
    await api_valueClawActivation({ code })
    activationCode.value = ''
    MessagePlugin.success({ content: $t('valueClawActivate.activateSuccess') }).then()
    emit('refresh')
  } finally {
    activateLoading.value = false
  }
}

async function onPrimaryClaim() {
  if (!checkLogin()) {
    MessagePlugin.warning({ content: $t('valueClawActivate.loginTip') }).then()
    return
  }
  const sale = targetGrabSale.value
  if (!sale) {
    const tipKey = soldOutCurrentRoundSale.value
      ? 'valueClawActivate.claimRoundSoldOutBanner'
      : 'valueClawActivate.grabNoEvent'
    MessagePlugin.warning({ content: $t(tipKey) }).then()
    return
  }
  grabLoadingId.value = sale.id
  try {
    await api_valueClawFlashSaleGrab(sale.id)
    MessagePlugin.success({ content: $t('valueClawActivate.grabSuccess') }).then()
  } finally {
    grabLoadingId.value = null
    emit('refresh')
  }
}
</script>

<template>
  <section class="activate-claim mx-auto max-w-1440px px-16px py-32px">
    <div
      class="activate-claim__panel flex flex-col flex-items-center gap-24px border border-solid border-[var(--v-border-brand-1)] bg-alpha-primary p-24px lg:flex-row lg:flex-justify-between lg:gap-32px"
    >
      <div class="activate-claim__left flex flex-col flex-items-center gap-16px lg:max-w-768px lg:flex-1">
        <t-button
          theme="primary"
          size="large"
          class="h-64px w-full max-w-[312px] text-body-2b"
          :loading="flashListLoading || grabLoadingId !== null"
          :disabled="flashListLoading || claimRecordsLoading || !userStore.isLogin || !!grabbedWithCode || isCampaignEnded || showNotStartedCta || noFlashSalesConfigured || !!soldOutCurrentRoundSale"
          @click="onPrimaryClaim"
        >
          {{ claimButtonText }}
        </t-button>
        <p
          v-if="soldOutCurrentRoundSale && !nextUpcomingSale"
          class="m-0 text-center text-caption-1 color-text-500"
        >
          {{ $t('valueClawActivate.claimRoundSoldOutBanner') }}
        </p>
        <p
          v-if="!flashListLoading && (!soldOutCurrentRoundSale || nextUpcomingSale)"
          class="m-0 text-center text-caption-1 color-text-500"
        >
          {{ $t('valueClawActivate.claimHint') }}
        </p>

        <div
          v-if="upcomingCountdownParts"
          class="mt-8px flex flex-col flex-items-center gap-12px"
        >
          <div class="text-caption-1 color-text-950">
            {{ $t('valueClawActivate.nextRoundCountdown') }}
          </div>
          <div class="flex flex-items-center gap-0">
            <div class="flex flex-col flex-items-center gap-8px">
              <div class="box-border flex min-h-48px min-w-48px flex-items-center flex-justify-center border border-solid border-[var(--v-border-brand-1)] bg-alpha-primary p-8px">
                <span class="text-body-2b color-text-brand-1">{{ upcomingCountdownParts.hour }}</span>
              </div>
              <span class="text-caption-1 color-text-950">{{ $t('valueClawActivate.cdHour') }}</span>
            </div>
            <span class="flex h-48px flex-items-center self-start px-8px text-body-2b color-text-brand-1" aria-hidden="true">:</span>
            <div class="flex flex-col flex-items-center gap-8px">
              <div class="box-border flex min-h-48px min-w-48px flex-items-center flex-justify-center border border-solid border-[var(--v-border-brand-1)] bg-alpha-primary p-8px">
                <span class="text-body-2b color-text-brand-1">{{ upcomingCountdownParts.minute }}</span>
              </div>
              <span class="text-caption-1 color-text-950">{{ $t('valueClawActivate.cdMinute') }}</span>
            </div>
            <span class="flex h-48px flex-items-center self-start px-8px text-body-2b color-text-brand-1" aria-hidden="true">:</span>
            <div class="flex flex-col flex-items-center gap-8px">
              <div class="box-border flex min-h-48px min-w-48px flex-items-center flex-justify-center border border-solid border-[var(--v-border-brand-1)] bg-alpha-primary p-8px">
                <span class="text-body-2b color-text-brand-1">{{ upcomingCountdownParts.second }}</span>
              </div>
              <span class="text-caption-1 color-text-950">{{ $t('valueClawActivate.cdSecond') }}</span>
            </div>
          </div>
        </div>
      </div>
      <div
        class="flex min-h-112px w-full flex-col gap-16px border border-solid border-[var(--v-border-200)] bg-[var(--v-bg-000)] p-20px lg:max-w-600px lg:flex-1"
      >
        <template v-if="flashListLoading">
          <p class="m-0 text-center text-caption-1 color-text-500">
            {{ $t('common.loading') }}
          </p>
        </template>
        <template v-else-if="grabbedWithCode">
          <div class="flex flex-wrap flex-items-center gap-12px">
            <div class="flex flex-items-center gap-4px">
              <SvgIcon
                icon="HappyFace"
                :fixed-color="false"
                :color="appStore.semanticColor.state.success['500']"
                size="24"
                class="shrink-0"
              />
              <div class="text-body-2b color-state-success-500">
                {{ $t('valueClawActivate.statusClaimedTitle') }}
              </div>
            </div>
            <span
              class="inline-flex flex-items-center border border-solid px-8px py-2px text-caption-2"
              :class="grabbedWithCode.myCodeActivated
                ? 'border-[var(--v-border-brand-1)] bg-[var(--v-bg-brand-1-light)] color-text-brand-1'
                : 'border-[var(--v-border-200)] color-text-500'"
            >
              {{
                grabbedWithCode.myCodeActivated
                  ? $t('valueClawActivate.activatedBadge')
                  : $t('valueClawActivate.notActivatedBadge')
              }}
            </span>
          </div>
          <p class="m-0 text-caption-1 color-text-500">
            {{ $t('valueClawActivate.statusClaimedDesc') }}
          </p>
          <div
            class="flex flex-col gap-12px border border-solid border-[var(--v-border-brand-1)] bg-alpha-primary p-16px"
          >
            <div class="flex flex-wrap flex-items-center gap-12px">
              <span class="min-w-0 flex-1 truncate text-body-3 color-text-brand-1" :title="grabbedWithCode.myCode ?? undefined">
                {{ grabbedWithCode.myCode }}
              </span>
              <Copy v-if="grabbedWithCode.myCode" :content="grabbedWithCode.myCode" :color="appStore.semanticColor.icon['brand-1']" />
            </div>
          </div>
        </template>
        <template v-else>
          <template v-if="isCampaignEnded">
            <div class="flex flex-items-center gap-4px">
              <SvgIcon
                icon="NoHappyFace"
                :fixed-color="false"
                :color="appStore.semanticColor.icon['500']"
                size="24"
                class="shrink-0"
              />
              <div class="text-body-2b color-text-500">
                {{ $t('valueClawActivate.claimEndedNoCodeTitle') }}
              </div>
            </div>
            <p class="m-0 text-caption-1 color-text-500">
              {{ $t('valueClawActivate.claimEndedNoCodeDesc') }}
            </p>
          </template>
          <template v-else>
            <div class="text-body-2b color-text-950">
              {{ $t('valueClawActivate.statusNotClaimedTitle') }}
            </div>
            <p class="m-0 text-caption-1 color-text-500">
              {{ $t('valueClawActivate.statusNotClaimedDesc') }}
            </p>
          </template>
        </template>
      </div>
    </div>
  </section>
</template>
