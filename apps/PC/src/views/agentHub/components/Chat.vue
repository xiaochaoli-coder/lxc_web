<script lang="tsx" setup>
import type { FunctionalComponent } from 'vue'
import { LocaleType } from '@valulu/enums'
import Page from '@/components/Page'
import SvgIcon from '@/components/SvgIcon'
import { useDirectives } from '@/hooks/useDirectives.ts'
import { useAppStore } from '@/stores/app.ts'
import { $t } from '@/utils'

const appStore = useAppStore()

const AnswerInfo: FunctionalComponent = props => {
  return (
    <div class="answer-info flex flex-items-center gap-8px">
      <SvgIcon
        icon="WarningCircle"
        size="24"
        color={appStore.semanticColor.state.success['500']}
        fixed-color={false}
      />
      <div class="text-body-3 color-state-success-500">{$t('agentHub.chatAnalyzed')}</div>
      <div class="text-body-3 color-text-300">2026-01-20 12:23</div>
    </div>
  )
}

const Loading: FunctionalComponent = props => {
  return (
    <div class="loading flex flex-items-center gap-8px">
      <SvgIcon
        icon="WarningCircle"
        size="24"
        color={['transparent', appStore.semanticColor.border['300']]}
        fixed-color={false}
      />
      <div class="text-body-3 color-text-300">{$t('agentHub.chatAnalyzing')}</div>
    </div>
  )
}

const answer1: {
  [key in LocaleType]: string
} = {
  [LocaleType.ZH_CN]: '<ul><li>过去1小时：短线上资金在持续流出（出货）</li><li>过去4-12小时：资金重新流入（抄底/接盘）</li><li>过去24h：整体净流出，但比昨天这个时候已大幅改善</li><li>7d整体：+$60M（现货）+ $18.7亿（合约），聪明钱仍在布局</li></ul><p><strong> 短期承压，但中期资金面并不差。今天的回调更多是获利了结而非系统性出逃。 </strong></p>',
  [LocaleType.ZH_TW]: '<ul><li>過去1小時：短線上資金持續流出（出貨）</li><li>過去4-12小時：資金重新流入（抄底/接盤）</li><li>過去24h：整體淨流出，但比昨天這個時候已大幅改善</li><li>7d整體：+$60M（現貨）+ $18.7億（合約），聰明錢仍在佈局</li></ul><p><strong> 短期承壓，但中期資金面並不差。今天的回調更多是獲利了結而非系統性出逃。 </strong></p>',
  [LocaleType.EN_US]: '<ul><li>Past 1h: Short-term fund flow continues out (distribution)</li><li>Past 4-12h: Funds flowing back in (buying the dip)</li><li>Past 24h: Net outflow overall, but much improved vs yesterday</li><li>7d: +$60M (spot) + $1.87B (futures), smart money still accumulating</li></ul><p><strong> Short-term pressure, but medium-term fund flows are not weak. Today\'s pullback is more profit-taking than systemic outflow. </strong></p>',
  [LocaleType.VI_VN]: '<ul><li>1h qua: Dòng vốn ngắn hạn tiếp tục ra (phân phối)</li><li>4-12h qua: Vốn chảy lại vào (mua đáy)</li><li>24h qua: Ròng ra tổng thể, nhưng cải thiện đáng kể so với hôm qua</li><li>7d: +$60M (spot) + $1,87 tỷ (futures), smart money vẫn tích lũy</li></ul><p><strong> Áp lực ngắn hạn, nhưng dòng vốn trung hạn không yếu. Điều chỉnh hôm nay là chốt lời hơn là rút vốn hệ thống. </strong></p>'
}

const answer2: {
  [key in LocaleType]: string
} = {
  [LocaleType.ZH_CN]: '<ul><li>短期（1-2h）：合约资金在出，现货微弱，整体偏弱</li><li>中期（8-12h）：有现货大户在抄底接盘（+$2,628万/12h）</li><li>中长期（7d-30d）：合约资金持续净流入，聪明钱在布局</li><li>当前主导：短线获利了结，但中期机构仍在买入</li></ul><p><strong> 和 BTC 类似：短期承压，中线不差，不宜做空。 </strong></p>',
  [LocaleType.ZH_TW]: '<ul><li>短期（1-2h）：合約資金在出，現貨微弱，整體偏弱</li><li>中期（8-12h）：有現貨大戶在抄底接盤（+$2,628萬/12h）</li><li>中長期（7d-30d）：合約資金持續淨流入，聰明錢在佈局</li><li>當前主導：短線獲利了結，但中期機構仍在買入</li></ul><p><strong> 和 BTC 類似：短期承壓，中線不差，不宜做空。 </strong></p>',
  [LocaleType.EN_US]: '<ul><li>Short-term (1-2h): Futures out, spot weak, overall weak</li><li>Medium (8-12h): Spot whales buying the dip (+$26.28M/12h)</li><li>Medium-long (7d-30d): Futures net inflow, smart money accumulating</li><li>Current driver: Short-term profit-taking, but mid-term institutions still buying</li></ul><p><strong> Similar to BTC: short-term pressure, mid-term fine, avoid shorting. </strong></p>',
  [LocaleType.VI_VN]: '<ul><li>Ngắn hạn (1-2h): Futures ra, spot yếu, tổng thể yếu</li><li>Trung hạn (8-12h): Cá voi spot mua đáy (+$26,28M/12h)</li><li>Trung-dài hạn (7d-30d): Futures ròng vào, smart money tích lũy</li><li>Chủ đạo hiện tại: Chốt lời ngắn hạn, nhưng tổ chức trung hạn vẫn mua</li></ul><p><strong> Tương tự BTC: áp lực ngắn hạn, trung hạn ổn, tránh short. </strong></p>'
}

const answer3: {
  [key in LocaleType]: string
} = {
  [LocaleType.ZH_CN]: '<ul><li>短期偏弱（24h/7d 都在小幅回调）</li><li>中期依然向上（30d +4.4%）</li><li>目前在 $70,000 附近震荡整理</li><li>未触发 FOMO，机构仍在布局</li></ul><p><strong> 整体判断：震荡偏多，长线无虞，短线可等回调企稳后再介入。 </strong></p>',
  [LocaleType.ZH_TW]: '<ul><li>短期偏弱（24h/7d 都在小幅回調）</li><li>中期依然向上（30d +4.4%）</li><li>目前在 $70,000 附近震盪整理</li><li>未觸發 FOMO，機構仍在佈局</li></ul><p><strong> 整體判斷：震盪偏多，長線無虞，短線可等回調企穩後再介入。 </strong></p>',
  [LocaleType.EN_US]: '<ul><li>Short-term weak (24h/7d both in minor pullback)</li><li>Medium-term still up (30d +4.4%)</li><li>Currently consolidating around $70,000</li><li>No FOMO triggered, institutions still accumulating</li></ul><p><strong> Overall: Range bullish, long-term fine, short-term wait for stabilization before entry. </strong></p>',
  [LocaleType.VI_VN]: '<ul><li>Ngắn hạn yếu (24h/7d đều điều chỉnh nhẹ)</li><li>Trung hạn vẫn tăng (30d +4.4%)</li><li>Hiện tại tích lũy quanh $70,000</li><li>Chưa kích hoạt FOMO, tổ chức vẫn tích lũy</li></ul><p><strong> Tổng thể: Phạm vi tăng, dài hạn ổn, ngắn hạn đợi ổn định trước khi vào. </strong></p>'
}

const { vSlideIn } = useDirectives()
</script>

<template>
  <Page safe-area-height="64">
    <div v-slide-in class="chat">
      <div class="header pos-relative">
        <div class="text-body-2 color-text-950">
          ValueClaw
        </div>
        <div class="pos-absolute left-24px flex flex-items-center gap-8px">
          <div class="point" />
          <div class="point" />
          <div class="point" />
        </div>
      </div>
      <div class="content">
        <div class="input text-body-3 color-text-950">
          {{ $t('agentHub.chatQueryBtcFlow') }}
        </div>
        <AnswerInfo class="mt-16px" />
        <div class="mt-16px answer" v-html="answer1[appStore.locale]" />
        <div class="mt-16px input text-body-3 color-text-950">
          {{ $t('agentHub.chatQueryBtcData') }}
        </div>
        <AnswerInfo class="mt-16px" />
        <div class="mt-16px answer" v-html="answer2[appStore.locale]" />
        <div class="mt-16px answer" v-html="answer3[appStore.locale]" />
        <Loading class="mt-16px" />
      </div>
      <div class="footer">
        <div class="input flex flex-items-center flex-justify-between gap-24px">
          <div class="text-caption-1 color-text-300">
            {{ $t('agentHub.chatPlaceholder') }}
          </div>
          <div class="flex flex-items-center gap-8px">
            <div class="text-caption-1 color-text-300">
              {{ $t('agentHub.chatVersion') }}
            </div>
            <div class="send">
              <SvgIcon
                :color="appStore.semanticColor.icon['static-0']"
                icon="LineArrowRightLarge1"
                size="16"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  </Page>
</template>

<style lang="less" scoped>
@import '@valulu/style/mixins.less';

.chat {
  border-radius: 8px;
  border: 1px solid var(--v-border-brand-1-light);
  box-shadow: 0 0 12px var(--v-overlay-brand-1);

  .header {
    height: 56px;
    //border-radius: 8px;
    border-bottom: 1px solid var(--v-border-200);
    display: flex;
    align-items: center;
    justify-content: center;

    .point {
      width: 12px;
      height: 12px;
      border-radius: 50%;

      &:nth-child(1) {
        background: #ee6a5f;
        border: 1px solid #ce5347;
      }

      &:nth-child(2) {
        background: #f5bd4f;
        border: 1px solid #d6a243;
      }

      &:nth-child(3) {
        background: #61c454;
        border: 1px solid #58a942;
      }
    }
  }

  .content {
    padding: 24px;

    .answer {
      .text-caption-1();
      color: var(--v-text-600);

      .strong {
        .text-caption-1b();
      }
    }
  }

  .input {
    border-radius: 4px;
    border: 1px solid var(--v-border-200);
    background: var(--v-bg-50);
    padding: 8px 24px;

    .send {
      width: 24px;
      height: 24px;
      border-radius: 50%;
      background: var(--v-bg-brand-1);
      display: flex;
      align-items: center;
      justify-content: center;
    }
  }

  .footer {
    padding: 20px 24px;
    //border-radius: 8px;
    border-top: 1px solid var(--v-border-200);
  }
}
</style>
