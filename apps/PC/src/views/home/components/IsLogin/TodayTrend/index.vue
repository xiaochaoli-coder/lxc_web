<script lang="ts" setup>
import { api_overview } from '@valulu/api/index'
import Page from '@/components/Page'
import { $t } from '@/utils'
import Header from '@/views/home/components/Header.vue'
import Box from './Box.vue'

const loading = ref(false)
const whaleFlowData = ref<Array<any>>([])
const tokenFlowData = ref<Array<any>>([])
const topGainersData = ref<Array<any>>([])
const topLosersData = ref<Array<any>>([])

async function getData() {
  try {
    loading.value = true
    const res = await api_overview()
    if (!res) return
    whaleFlowData.value = res.fundList || []
    tokenFlowData.value = res.flowList || []
    topGainersData.value = res.upList || []
    topLosersData.value = res.downList || []
  } catch (err) {
    console.error(err)
  } finally {
    loading.value = false
  }
}

getData()

const datas = computed(() => [
  {
    title: $t('route.WhaleFlow'),
    name: 'WhaleFlow',
    dataIndex: 'percentChange24h',
    list: whaleFlowData.value,
    showRoute: true
  },
  {
    title: $t('route.TokenFlow'),
    name: 'TokenFlow',
    dataIndex: 'percentChange24h',
    list: tokenFlowData.value,
    showRoute: true
  },
  {
    title: $t('route.TopGainers'),
    name: 'TopGainers',
    dataIndex: 'percentChange24h',
    list: topGainersData.value,
    showRoute: false
  },
  {
    title: $t('route.TopLosers'),
    name: 'TopLosers',
    dataIndex: 'percentChange24h',
    list: topLosersData.value,
    showRoute: false
  }
])

const router = useRouter()

function handleViewAll() {
  router.push({
    name: 'AI-GEMs'
  })
}

function onViewMore(item: any) {
  router.push({
    name: item.name
  })
}
</script>

<template>
  <div class="today-trend">
    <Page :safe-area-width="0">
      <template #default="{ size }">
        <Header class="px-20px" :title="$t('home.todayTrend')" />
        <div class="mt-64px boxs">
          <Box
            v-for="item in datas"
            :key="item.name"
            :data="item"
            :percent-change-data-index="item.dataIndex"
            :loading
            :size="size"
            :show-route="item.showRoute"
            @more="onViewMore(item)"
          />
        </div>
      </template>
    </Page>
  </div>
</template>

<style lang="less" scoped>
@import '@/styles/mixin';

.today-trend {
  padding: 108px 0 60px;
  background: var(--v-bg-50);

  .boxs {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 16px;
    padding: 0 20px;
  }

  .swiper {
    margin: 64px auto 0;
    width: 100%;
    max-width: calc(1024px - 40px);
  }

  :deep(.t-swiper) {
    .t-swiper--inside .t-swiper__navigation {
      bottom: -40px;
    }

    .t-swiper__navigation-item span {
      background-color: var(--v-bg-300);
    }
    .t-swiper__navigation-item.t-is-active span {
      background-color: var(--v-bg-brand-1);
    }
  }
}

.sm {
  .boxs {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>
