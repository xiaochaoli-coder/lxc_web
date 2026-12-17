// import { useExchangeStore } from '@/stores';

// export function useFilter() {
//   const timeLoading = ref(false);
//   const timeList = ref<Array<{ label: string; value: string }>>([]);

//   async function getTimes() {
//     try {
//       timeLoading.value = true;
//       const { getTimeList } = useExchangeStore();
//       const res = await getTimeList();
//       timeList.value = [...res].reverse();
//     } finally {
//       timeLoading.value = false;
//     }
//   }

//   onMounted(() => {
//     getTimes();
//   });

//   return {
//     timeList,
//     timeLoading,
//     getTimes
//   };
// }

export function generateQueryParams(filter?: FilterParams) {
  return {
    // type: '',
    isCustom: true,
    price: true,
    minPrice: true,
    maxPrice: true,
    score: true,
    beforeScore: true,
    grade: true,
    markDate: true,
    oldPrice: true,
    oldMaxPrice: true,
    oldMinPrice: true,
    percentChange1h: true,
    percentChange24h: true,
    percentChange7d: true,
    percentChange30d: true,
    percentChange60d: true,
    percentChange90d: true,
    cost: true,
    deviation: true,
    active: true,
    newly: true,
    marketCap: true,
    circulationRate: true,
    costChange: true,
    volumes: [],
    inflows: [],
    keywords: [],
    // isVolume: true,
    search: '',
    sort: '',
    priceBegin: 0,
    priceEnd: 0,
    costBegin: 0,
    costEnd: 0,
    marketCapBegin: 0,
    marketCapEnd: 0,
    marketCapCount: 0,
    marketCapAcs: true,
    inflow: '',
    inflowBegin: 0,
    inflowEnd: 0,
    inflowCount: 0,
    inflowAcs: true,
    volume: '',
    volumeBegin: 0,
    volumeEnd: 0,
    volumeCount: 0,
    volumeAcs: true,
    percentChange: '',
    percentChangeBegin: 0,
    percentChangeEnd: 0,
    percentChangeCount: 0,
    percentChangeAcs: true,
    deviationBegin: 0,
    deviationEnd: 0,
    costChangeBegin: 0,
    costChangeEnd: 0,
    circulationRateBegin: 0,
    circulationRateEnd: 0,
    hasMarkCap: true,
    searchCount: true
  }
}

export function getDefaultQueryParams() {
  return {
    // 币价
    priceBegin: undefined,
    priceEnd: undefined,
    // 币价涨跌幅
    percentChange: '', // 时间
    percentChangeBegin: undefined,
    percentChangeEnd: undefined,
    percentChangeCount: undefined,
    percentChangeAcs: undefined,
    // 市值
    marketCapBegin: undefined,
    marketCapEnd: undefined,
    marketCapCount: undefined, // 市值个数 前后50中的50
    marketCapAcs: undefined, // 前后 前后50的前后
    // 净流入
    inflow: '', // 时间
    inflowBegin: undefined,
    inflowEnd: undefined,
    inflowCount: undefined,
    inflowAcs: undefined,
    // 成本
    costBegin: undefined,
    costEnd: undefined,
    // 交易量
    volume: '',
    volumeBegin: undefined,
    volumeEnd: undefined,
    volumeCount: undefined,
    volumeAcs: undefined,
    // 偏离度
    deviationBegin: undefined,
    deviationEnd: undefined,
    // 持仓成本变化 天
    costChangeBegin: undefined,
    costChangeEnd: undefined,
    // 流通率
    circulationRateBegin: undefined,
    circulationRateEnd: undefined
  }
}

export type FilterParams = ReturnType<typeof getDefaultQueryParams> & { [key: string]: string | undefined }
