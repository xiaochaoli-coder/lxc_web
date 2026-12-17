<script setup lang="ts">
import { api_chancePeculiarHistorys } from '@valulu/api/chance'
import { AIGEMsType } from '@valulu/enums'
import { useRequest } from 'alova/client'
import CoinImage from '@/components/CoinImage'
import PercentChange from '@/components/PercentChange'
import { SkeletonCircle, SkeletonText } from '@/components/Skeleton'
import SvgIcon from '@/components/SvgIcon'
import { RenderMark } from '@/components/TableColumnRender'
import { useAppStore } from '@/stores/app.ts'
import { $b, $t, formateShortDate } from '@/utils'
import { useAIGEMs } from '@/views/AIGEMs/useAIGEMs.ts'

interface Props {
  type: AIGEMsType
}

const props = defineProps<Props>()

const boxRefSet = reactive(new Set<HTMLDivElement>())

const { loading, data, send } = useRequest(() => api_chancePeculiarHistorys({
  type: props.type === AIGEMsType.LONG ? 1 : 2
}), {
  initialData: () => []
})

const appStore = useAppStore()

watch([loading, () => appStore.locale], async () => {
  [...boxRefSet.values()].map(dom => {
    dom.style.removeProperty('width')
  })
  await nextTick()
  const doms = [...boxRefSet.values()]
  const width = doms.map(v => v.clientWidth).reduce((a, b) => Math.max(a, b), 0)
  doms.map(dom => {
    dom.style.setProperty('width', `${width + 1}px`)
  })
})

const router = useRouter()

function handleToTokenDetail(data: any) {
  router.push({
    name: 'Token',
    query: {
      keyword: data.keyword
    }
  })
}

const { toHistoryKey } = useAIGEMs()

const handleToAITrackingHistory = inject(toHistoryKey)
</script>

<template>
  <div class="history">
    <div class="flex flex-items-center gap-54px">
      <img v-if="props.type === AIGEMsType.LONG" src="@/assets/images/AIGEMs/long.png" alt="">
      <img v-else-if="props.type === AIGEMsType.SHORT" src="@/assets/images/AIGEMs/short.png" alt="">
      <t-alert theme="info" :title="$t('AIGEMs.marketVolatility')">
        <template #icon>
          <div class="w-24px h-24px flex flex-items-center flex-justify-center">
            <SvgIcon
              icon="InformationCircle"
              size="20"
              :color="appStore.semanticColor.icon['brand-1']"
              :fixed-color="false"
            />
          </div>
        </template>
        <span v-if="props.type === AIGEMsType.LONG">{{ $t('AIGEMs.marketVolatilityInLong') }}</span>
        <span v-else-if="props.type === AIGEMsType.SHORT">{{ $t('AIGEMs.marketVolatilityInShort') }}</span>
      </t-alert>
    </div>
    <div class="mt-16px box">
      <div class="flex flex-items-center flex-justify-between">
        <div class="text-body-3b color-text-950 ">
          {{ $t('route.AITrackingHistory') }}
        </div>
        <t-link theme="primary" :underline="false" @click="handleToAITrackingHistory">
          {{ $t('common.viewMore') }}
        </t-link>
      </div>
      <div class="mt-16px list">
        <template v-if="loading">
          <div v-for="item in 4" :key="item" class="item">
            <div class="flex items-center gap-16px">
              <SkeletonCircle size="52" />
              <div class="w-100px">
                <SkeletonText font="text-body-2b" />
                <SkeletonText font="text-body-3" />
              </div>
            </div>
            <div class="mt-16px flex gap-8px">
              <div class="highlight flex-1">
                <SkeletonText font="text-caption-1b" />
                <SkeletonText font="text-caption-1b" />
              </div>
              <div class="highlight flex-1 text-caption-1b">
                <SkeletonText font="text-caption-1b" />
                <SkeletonText font="text-caption-1b" />
              </div>
            </div>
            <t-divider />
            <SkeletonText class="w-full" font="text-caption-1" />
            <SkeletonText class="w-full" font="text-caption-1" />
          </div>
        </template>
        <template v-else>
          <div v-for="(item, index) in data" :key="index" class="item loaded" @click="handleToTokenDetail(item)">
            <div class="flex items-center gap-16px">
              <CoinImage :src="item.icon" size="52" />
              <div class="flex-1">
                <div class="text-body-2b color-text-950">
                  {{ item.symbol }}
                </div>
                <div class="text-body-3 color-text-500">
                  {{ item.name }}
                </div>
              </div>
              <RenderMark :favor="item.favor || false" :keyword="item.keyword" :symbol="item.symbol" />
            </div>
            <div class="mt-16px flex gap-8px">
              <div class="highlight flex-1 text-caption-1b">
                <div class="color-text-600">
                  {{ $t('common.maxGain') }}
                </div>
                <PercentChange class="mt-auto" :percent="item.gains" type="gain" icon-size="20" />
              </div>
              <div class="highlight flex-1 text-caption-1b">
                <div class="color-text-600">
                  {{ $t('common.drawdown') }}
                </div>
                <PercentChange :percent="item.decline" type="loss" icon-size="20" />
              </div>
            </div>
            <t-divider />
            <div class="flex flex-items-center gap-16px">
              <div :ref="dom => boxRefSet?.add(dom as HTMLDivElement)" class="text-caption-1 color-text-600">
                {{ $t('AIGEMs.startTracking') }}
              </div>
              <div class="flex-1 text-caption-1 color-text-600 text-nowrap">
                {{ formateShortDate(item.beginTime) }}
              </div>
              <div class="text-caption-1b color-text-950">
                ${{ $b(item.beginPrice).toPrice() }}
              </div>
            </div>
            <div class="flex flex-items-center gap-16px">
              <div :ref="dom => boxRefSet?.add(dom as HTMLDivElement)" class="text-caption-1 color-text-600">
                {{ $t('AIGEMs.endTracking') }}
              </div>
              <div class="flex-1 text-caption-1 color-text-600 text-nowrap">
                {{ formateShortDate(item.endTime) }}
              </div>
              <div class="text-caption-1b color-text-950">
                ${{ $b(item.endPrice).toPrice() }}
              </div>
            </div>
          </div>
        </template>
      </div>
    </div>
  </div>
</template>

<style scoped lang="less">
.history {
  :deep(.t-alert) {
    .t-alert__title {
      color: var(--v-text-brand-1);
    }
  }

  .box {
    border: 1px solid var(--v-border-200);
    background: var(--v-bg-000);
    padding: 16px;
  }

  .list {
    //display: flex;
    //gap: 16px;

    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 16px;
  }

  .item {
    //flex: 1;
    border: 1px solid var(--v-border-200);
    background: var(--v-bg-000);
    padding: 16px;
    transition: background-color 0.3s ease;

    .highlight {
      background: var(--v-bg-50);
      padding: 8px 12px;
      display: flex;
      flex-direction: column;
      transition: background-color 0.3s ease;
    }

    &.loaded {
      cursor: pointer;

      &:hover {
        background: var(--v-bg-50);

        .highlight {
          background: var(--v-bg-200);
        }
      }
    }
  }
}

.md,
.sm {
  .list {
    grid-template-columns: repeat(2, 1fr); /* 一行两列 */
  }
}

.xs {
  .list {
    grid-template-columns: 1fr; /* 一列 */
  }
}
</style>
