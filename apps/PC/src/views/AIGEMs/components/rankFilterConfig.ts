import { computed } from 'vue'
import { $t } from '@/utils'

export function useRankFilterConfig() {
  // 市值
  const marketRankings = computed(() => [
    { label: `${$t('AIGEMs.top')}50`, value: 't:50', marketCapAcs: true, marketCapCount: 50 },
    { label: `${$t('AIGEMs.top')}100`, value: 't:100', marketCapAcs: true, marketCapCount: 100 },
    { label: `${$t('AIGEMs.top')}200`, value: 't:200', marketCapAcs: true, marketCapCount: 200 }
  ])

  // 涨跌幅
  const fluctuationRankings = computed(() => [
    { label: `${$t('AIGEMs.top')}50`, value: 't:50', percentChangeAcs: true, percentChangeCount: 50 },
    { label: `${$t('AIGEMs.top')}100`, value: 't:100', percentChangeAcs: true, percentChangeCount: 100 },
    { label: `${$t('AIGEMs.last')}100`, value: 'b:100', percentChangeAcs: false, percentChangeCount: 100 },
    { label: `${$t('AIGEMs.last')}50`, value: 'b:50', percentChangeAcs: false, percentChangeCount: 50 }
  ])

  // 偏离度
  const deviationRankings = computed(() => [
    { label: '<-50%', value: 'lt:-50', deviationBegin: undefined, deviationEnd: -0.5 },
    { label: '-50%-0%', value: 'r:-50_0', deviationBegin: -0.5, deviationEnd: 0 },
    { label: '0%-50%', value: 'r:0_50', deviationBegin: 0, deviationEnd: 0.5 },
    { label: '50%-100%', value: 'r:50_100', deviationBegin: 0.5, deviationEnd: 1 }
  ])

  // 净流入
  const inflowRankings = computed(() => [
    { label: `${$t('AIGEMs.top')}50`, value: 't:50', inflowAcs: true, inflowCount: 50 },
    { label: `${$t('AIGEMs.top')}100`, value: 't:100', inflowAcs: true, inflowCount: 100 },
    { label: `${$t('AIGEMs.last')}100`, value: 'b:100', inflowAcs: false, inflowCount: 100 },
    { label: `${$t('AIGEMs.last')}50`, value: 'b:50', inflowAcs: false, inflowCount: 50 }
  ])

  // 交易量
  const volumeRankings = computed(() => [
    { label: `${$t('AIGEMs.top')}50`, value: 't:50', volumeAcs: true, volumeCount: 50 },
    { label: `${$t('AIGEMs.top')}100`, value: 't:100', volumeAcs: true, volumeCount: 100 },
    { label: `${$t('AIGEMs.last')}100`, value: 'b:100', volumeAcs: false, volumeCount: 100 },
    { label: `${$t('AIGEMs.last')}50`, value: 'b:50', volumeAcs: false, volumeCount: 50 }
  ])

  return {
    marketRankings,
    fluctuationRankings,
    deviationRankings,
    inflowRankings,
    volumeRankings
  }
}
