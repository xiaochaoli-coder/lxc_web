import { CapitalFlow } from '@valulu/enums'
import dayjs from 'dayjs'
import timezone from 'dayjs/plugin/timezone'
import utc from 'dayjs/plugin/utc'
import {
  FM_CAP_RATIO_DEFAULT_TIME,
  FM_CAP_RATIO_TIME_OPTIONS,
  getRatioOptions,
  getTradeTypeOptions
} from '../config'

dayjs.extend(utc)
dayjs.extend(timezone)

export interface FMCapRatioQueryParams {
  timeParticle: number
  minPercent?: number
  maxPercent?: number
}

export function useFMCapRatio() {
  const tradeType = ref(CapitalFlow.SPOT_AGGREGATION)
  const ratio = ref<string | null>(null)

  const queryParams = reactive<FMCapRatioQueryParams>({
    timeParticle: FM_CAP_RATIO_DEFAULT_TIME,
    minPercent: void 0,
    maxPercent: void 0
  })

  const tradeTypeOptions = computed(() => getTradeTypeOptions())
  const timeOptions = computed(() => [...FM_CAP_RATIO_TIME_OPTIONS])
  const ratioOptions = computed(() => getRatioOptions())

  function onRatioChange(value: string) {
    if (!value) return onRatioClear()
    const [minPercent, maxPercent] = JSON.parse(value) as Array<number>
    Object.assign(queryParams, {
      minPercent: minPercent === null ? void 0 : minPercent,
      maxPercent: maxPercent === null ? void 0 : maxPercent
    })
  }

  function onRatioClear() {
    ratio.value = null
    Object.assign(queryParams, {
      minPercent: void 0,
      maxPercent: void 0
    })
  }

  async function refreshFn() {
    const now = dayjs().tz('Asia/Shanghai')
    const targetTime = now.startOf('day').add(1, 'hour')
    return (now.isAfter(targetTime) ? targetTime : targetTime.subtract(1, 'day')).valueOf()
  }

  return {
    tradeType,
    queryParams,
    ratio,
    tradeTypeOptions,
    timeOptions,
    ratioOptions,
    onRatioChange,
    onRatioClear,
    refreshFn
  }
}
