import { StorageKeyType, UserRole } from '@valulu/enums'
import { useLocalStorage } from '@vueuse/core'
import { defineStore } from 'pinia'
import { useUserStore } from '@/stores/user'
import {
  postTvChartCacheLineRange,
  postTvChartCacheSelectedLineRange
} from '@/views/appTvChart/bridge/post'

export enum TimeRange {
  D1,
  D3,
  D5,
  D7,
  D15,
  D30,
  D60,
  D90,
  NONE = 999
}

export const useTVStore = defineStore('tv', () => {
  const user = useUserStore()
  const symbolPrice = ref<{
    keyword: number
    price: number
  }>()
  const appTvKeyword = ref<number>(0)

  const rangeInitValue = [UserRole.VIP, UserRole.VIP_PRO].includes(user.userRole) ? TimeRange.D90 : TimeRange.D3
  
  // 关键价格点位，根据用户权限设置默认值
  const lineRange = useLocalStorage<TimeRange>(StorageKeyType.TV_LINE_RANGE, rangeInitValue)
  // 关键价格趋势
  const trendRange = useLocalStorage<TimeRange>(StorageKeyType.TV_TREND_RANGE, TimeRange.NONE)

  const selectedLineRange = useLocalStorage<TimeRange>(StorageKeyType.TV_LINE_RANGE_SELECTED, !lineRange.value || lineRange.value === TimeRange.NONE ? TimeRange.D3 : lineRange.value)
  const selectedTrendRange = useLocalStorage<TimeRange>(StorageKeyType.TV_TREND_RANGE_SELECTED, !trendRange.value || trendRange.value === TimeRange.NONE ? TimeRange.D90 : trendRange.value)

  function setAppTvKeyword(keyword: number) {
    appTvKeyword.value = keyword
  }

  function updateUserRole() {
    if ([UserRole.REGULAR, UserRole.ANONYMOUS].includes(user.userRole) && ![TimeRange.D1, TimeRange.D3, TimeRange.NONE].includes(lineRange.value)) {
      lineRange.value = TimeRange.D3
      selectedLineRange.value = TimeRange.D3
    }
    if ([UserRole.VIP, UserRole.VIP_PRO].includes(user.userRole) && typeof lineRange.value !== 'number') {
      lineRange.value = TimeRange.D90
      selectedLineRange.value = TimeRange.D90
    }
    postTvChartCacheLineRange(lineRange.value)
    postTvChartCacheSelectedLineRange(selectedLineRange.value)
  }

  return {
    symbolPrice,
    lineRange,
    selectedLineRange,
    trendRange,
    selectedTrendRange,
    appTvKeyword,
    setAppTvKeyword,
    updateUserRole
  }
})
