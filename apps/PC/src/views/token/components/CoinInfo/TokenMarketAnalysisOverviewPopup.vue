<script setup lang="ts">
import type { TokenMarketH24Summary } from '@valulu/api/ai'
import type { AiMarketDataPayload } from '@/types/aiMarketWs'
import Bowser from 'bowser'
import dayjs from 'dayjs'
import { ChatMarkdownBubble } from '@/components/ChatMarkdownBubble'
import ScrollView from '@/components/ScrollView'
import SvgIcon from '@/components/SvgIcon'
import Tag from '@/components/Tag'
import { Timeline, TimelineItem } from '@/components/Timeline'
import {
  computeH24SummaryFromRows,
  isValidH24Summary
} from '@/layouts/components/MarketAnalysisDialogStream/tokenMarketH24Summary'
import { useAppStore } from '@/stores/app'
import { $b, $t } from '@/utils'
import { markdownForAiMarketFinalResult } from '@/utils/aiMarketFinalResult'
import { parseAnalysisTimeMs } from '@/utils/tokenMarketAnalysisHistory'
import { getTokenMarketSignalPresentation } from '@/utils/tokenMarketSignalPresentation'
import TokenMarketAnalysisH24Overview from './TokenMarketAnalysisH24Overview.vue'

interface Props {
  rows: AiMarketDataPayload[]
}

const props = defineProps<Props>()

const appStore = useAppStore()

const parser = Bowser.getParser(navigator.userAgent)
const animationAble = ['Chrome', 'Microsoft Edge'].includes(parser.getBrowserName())

const expandedIndex = ref(0)

const h24Summary = computed<TokenMarketH24Summary | undefined>(() => {
  for (const row of props.rows) {
    if (isValidH24Summary(row.h24Summary))
      return row.h24Summary
  }
  return computeH24SummaryFromRows(props.rows)
})

watch(
  () => props.rows.length,
  len => {
    if (!len) {
      expandedIndex.value = -1
      return
    }
    if (expandedIndex.value >= len || expandedIndex.value < 0)
      expandedIndex.value = 0
  },
  { immediate: true }
)

function toggleRow(index: number) {
  expandedIndex.value = expandedIndex.value === index ? -1 : index
}

function rowMarkdown(row: AiMarketDataPayload) {
  return markdownForAiMarketFinalResult(row.finalResult, appStore.locale)
}

function rowPresentation(row: AiMarketDataPayload) {
  return getTokenMarketSignalPresentation(row.signal, {
    success: appStore.semanticColor.state.success['500'],
    error: appStore.semanticColor.state.error['500'],
    warning: appStore.semanticColor.state.warning['500']
  })
}

function priceLine(row: AiMarketDataPayload) {
  return `${$t('token.marketAnalysisCurrentPrice')}: $${$b(row.price).toPrice()}`
}

function rowTimeLabel(analysisTime: string) {
  const ms = parseAnalysisTimeMs(analysisTime)
  if (!Number.isFinite(ms))
    return '--:--'
  const time = dayjs(ms)
  if (time.isSame(dayjs(), 'day')) {
    return time.format('HH:mm')
  } else if (time.isSame(dayjs(), 'year')) {
    return time.format('MM/DD HH:mm')
  } else {
    return time.format('YYYY/MM/DD HH:mm')
  }
}
</script>

<template>
  <ScrollView class="token-market-analysis-popup">
    <TokenMarketAnalysisH24Overview
      :summary="h24Summary"
      class="token-market-analysis-popup__overview"
    />
    <div v-if="!props.rows.length" class="text-caption-1 color-text-500 p-y-8px text-center">
      {{ $t('common.noData') }}
    </div>
    <Timeline v-else class="token-market-analysis-popup__timeline">
      <TimelineItem
        v-for="(row, index) in props.rows"
        :key="`${row.vsTokenId}-${row.analysisTime}-${index}`"
        :time="row.analysisTime"
        class="token-market-analysis-popup__item"
      >
        <template #time>
          <Tag><span class="text-body-3b color-text-600">{{ rowTimeLabel(row.analysisTime) }}</span></Tag>
        </template>
        <template #actions>
          <button
            type="button"
            class="flex h-28px w-28px flex-shrink-0 cursor-pointer items-center justify-center border-0 bg-transparent p-0"
            :aria-expanded="expandedIndex === index"
            @click.stop="toggleRow(index)"
          >
            <SvgIcon
              class="token-market-analysis-popup__chevron"
              icon="TaillessLineArrowDown1"
              size="16"
              :color="appStore.semanticColor.icon['500']"
              :class="expandedIndex === index && 'token-market-analysis-popup__chevron--up'"
            />
          </button>
        </template>
        <div class="flex flex-col gap-4px">
          <div class="text-body-3b mt-8px pb-4px" :class="rowPresentation(row).textClass">
            {{ rowPresentation(row).text }}
          </div>
          <div
            v-if="animationAble"
            class="token-market-analysis-popup__expand mb-8px"
            :class="expandedIndex === index && 'is-open'"
          >
            <div class="token-market-analysis-popup__expand-inner flex flex-col gap-4px">
              <!--              <p class="m-0 text-caption-1 leading-20px color-text-500"> -->
              <!--                {{ priceLine(row) }} -->
              <!--              </p> -->
              <div class="token-market-analysis-popup__markdown">
                <ChatMarkdownBubble :markdown="rowMarkdown(row)" />
              </div>
            </div>
          </div>
          <template v-else>
            <template v-if="expandedIndex === index">
              <!--              <p class="m-0 text-caption-1 leading-20px color-text-500"> -->
              <!--                {{ priceLine(row) }} -->
              <!--              </p> -->
              <div class="token-market-analysis-popup__markdown token-market-analysis-popup__markdown--static">
                <ChatMarkdownBubble :markdown="rowMarkdown(row)" />
              </div>
            </template>
          </template>
        </div>
      </TimelineItem>
    </Timeline>
  </ScrollView>
</template>

<style scoped lang="less">
.token-market-analysis-popup {
  max-height: calc(620px - 32px);
  overflow-x: hidden;
  overflow-y: auto;

  &__overview {
    margin-bottom: 16px;
  }

  &__timeline {
    display: flex;
    flex-direction: column;
  }

  &__item :deep(.right > div.flex.flex-items-center) {
    align-items: flex-start;
  }

  &__chevron {
    transition: transform 0.3s;
  }

  &__chevron--up {
    transform: rotate(180deg);
  }

  &__expand {
    height: 0;
    overflow: hidden;
    interpolate-size: allow-keywords;
    transition: height 0.3s;

    &.is-open {
      height: calc-size(auto, size);
    }
  }

  &__expand-inner {
    padding-bottom: 16px;
  }

  &__markdown {
    :deep(.chat-md-bubble) {
      font-size: 14px;
      line-height: 20px;
      color: var(--v-text-500);

      p {
        margin: 0 0 0;
        line-height: 20px;
      }
    }
  }

  &__markdown--static {
    margin-bottom: 16px;
  }
}
</style>
