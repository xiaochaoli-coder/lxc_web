<script setup lang="ts">
import { LocaleType } from '@valulu/enums'
import Page from '@/components/Page/index.ts'
import SvgIcon from '@/components/SvgIcon/index.ts'
import { useAppStore } from '@/stores/app.ts'
import { $t } from '@/utils'
import Header from '@/views/home/components/Header.vue'

const image1 = new URL('@/assets/images/FAQs/1.jpg', import.meta.url).href
const image2 = new URL('@/assets/images/FAQs/2.jpg', import.meta.url).href

const data: Array<{
  question: Record<LocaleType, string>
  answer: Record<LocaleType, string>
}> = [
  {
    question: {
      [LocaleType.ZH_CN]: '什么是 ValueScan？',
      [LocaleType.ZH_TW]: '什麼是 ValueScan？',
      [LocaleType.EN_US]: 'What is ValueScan？',
      [LocaleType.VI_VN]: 'ValueScan là gì？'
    },
    answer: {
      [LocaleType.ZH_CN]: 'ValueScan 是一个AI驱动的加密货币数据平台，专注于结合人工智能、主力资金数据和交易信号，帮助用户发现潜力代币并提供明智的交易信息的平台。',
      [LocaleType.ZH_TW]: 'ValueScan 是一個AI驅動的加密貨幣數據平台，專注於結合人工智能、主力資金數據和交易信號，幫助用戶發現潛力代幣並提供明智的交易資訊的平台。',
      [LocaleType.EN_US]: 'ValueScan is an AI-driven cryptocurrency data platform that focuses on combining artificial intelligence, major capital flow data, and trading signals to help users discover potential tokens and provide insightful trading information.',
      [LocaleType.VI_VN]: 'ValueScan là một nền tảng dữ liệu tiền điện tử được AI hỗ trợ， chuyên kết hợp trí tuệ nhân tạo， dữ liệu dòng tiền chủ lực và tín hiệu giao dịch để giúp người dùng phát hiện các token tiềm năng và cung cấp thông tin giao dịch sáng suốt。'
    }
  },
  {
    question: {
      [LocaleType.ZH_CN]: '什么是异动看涨监控？',
      [LocaleType.ZH_TW]: '什麼是異動看漲監控？',
      [LocaleType.EN_US]: 'What is Long Inflow Alert Monitoring?',
      [LocaleType.VI_VN]: 'Giám sát tín hiệu tăng bất thường là gì?'
    },
    answer: {
      [LocaleType.ZH_CN]: '异动看涨监控可以实时监控整个加密市场流动性最好的代币，节约大幅度盲目找标的的时间。能在最短时间内抓取最大潜力的代币并且获利。',
      [LocaleType.ZH_TW]: '異動看漲監控可以實時監控整個加密市場流動性最好的代幣，節約大幅度盲目找標的的時間。能在最短時間內抓取最大潛力的代幣並且獲利。',
      [LocaleType.EN_US]: 'Long Inflow Alert Monitoring can track in real time the tokens with the best liquidity across the entire crypto market, saving significant time spent on blindly searching for targets. It captures the most promising tokens in the shortest possible time and enables profit-taking.',
      [LocaleType.VI_VN]: 'Tính năng Giám sát Tín hiệu Tăng Bất thường có thể theo dõi các token có tính thanh khoản cao nhất trên toàn bộ thị trường crypto theo thời gian thực, giúp tiết kiệm đáng kể thời gian tìm kiếm mục tiêu một cách mù quáng. Nó phát hiện các token có tiềm năng lớn nhất trong thời gian ngắn nhất và tạo cơ hội thu lợi nhuận.'
    }
  },
  {
    question: {
      [LocaleType.ZH_CN]: '什么是主力支撑压力位和主力行为指标？',
      [LocaleType.ZH_TW]: '什麼是主力支撐壓力位和主力行為指標？',
      [LocaleType.EN_US]: 'What are Major Support/Resistance Levels and the Major Behavior Indicator?',
      [LocaleType.VI_VN]: 'Mức hỗ trợ/kháng cự chủ lực và Chỉ số hành vi chủ lực là gì？'
    },
    answer: {
      [LocaleType.ZH_CN]: `<div style="padding-bottom: 16px;">主力支撑压力位：代表大资金共同构成的动态关键价位（K线图绿线）。</div><img style="width: 60%" src="${image1}" alt=""><div style="padding: 16px 0;">主力行为指标：红箭头代表主力卖出，绿箭头代表主力买入。</div><img style="width: 60%" src="${image2}" alt="">`,
      [LocaleType.ZH_TW]: `<div style="padding-bottom: 16px;">主力支撐壓力位：代表大資金共同構成的動態關鍵價位（K線圖綠線）。</div><img style="width: 60%" src="${image1}" alt=""><div style="padding: 16px 0;">主力行為指標：紅箭頭代表主力賣出，綠箭頭代表主力買入。</div><img style="width: 60%" src="${image2}" alt="">`,
      [LocaleType.EN_US]: `<div style="padding-bottom: 16px;">Major Support/Resistance Levels: Represent dynamic key price levels formed by the collective action of large capital (green lines on candlestick charts).</div><img style="width: 60%" src="${image1}" alt=""><div style="padding: 16px 0;">Major Behavior Indicator: Red arrows indicate selling by major players, green arrows indicate buying by major players.</div><img style="width: 60%" src="${image2}" alt="">`,
      [LocaleType.VI_VN]: `<div style="padding-bottom: 16px;">Mức hỗ trợ/kháng cự chủ lực: Đại diện cho các mức giá then chốt động được hình thành bởi hành động tập thể của dòng vốn lớn (đường màu xanh lá trên biểu đồ nến).</div><img style="width: 60%" src="${image1}" alt=""><div style="padding: 16px 0;">Chỉ số hành vi chủ lực: Mũi tên đỏ biểu thị hành động bán từ lực lượng chủ lực, mũi tên xanh lá biểu thị hành động mua từ lực lượng chủ lực.</div><img style="width: 60%" src="${image2}" alt="">`
    }
  },
  {
    question: {
      [LocaleType.ZH_CN]: 'VIP 和 SVIP 版适合谁？升级有什么好处？',
      [LocaleType.ZH_TW]: 'VIP 和 SVIP 版適合誰？升級有什麼好處？',
      [LocaleType.EN_US]: 'Who are the VIP and SVIP versions suitable for? What are the benefits of upgrading?',
      [LocaleType.VI_VN]: 'Phiên bản VIP và SVIP phù hợp với ai? Lợi ích nâng cấp là gì？'
    },
    answer: {
      [LocaleType.ZH_CN]: 'VIP 版：适合研究员和长线投资者，用于复盘和趋势分析。自选3个代币体验AI准确性，制造“看得见但吃不着”的FOMO效应，驱动升级。作为防御性定位，承接支付不起高价的散户，防止流向低价竞品。<br /> SVIP 版：适合追求Alpha的精英交易者，提供实时AI信号、无限制资金流数据，性价比高于竞品（如Kaito AI 833美元/月）。升级好处：实时数据在金融市场价值随时间衰减，SVIP版提供决策优势，一体化解决方案（All-in-One），无需多平台切换，提升交易效率和收益。平台通过价格门槛筛选严肃交易者，事少、客单价高、续费率高。',
      [LocaleType.ZH_TW]: 'VIP 版：適合研究員和長線投資者，用於復盤和趨勢分析。自選3個代幣體驗AI準確性，製造“看得見但吃不着”的FOMO效應，驅動升級。作為防禦性定位，承接支付不起高價的散戶，防止流向低價競品。<br /> SVIP 版：適合追求Alpha的精英交易者，提供實時AI信號、無限制資金流數據，性價比高於競品（如Kaito AI 833美元/月）。升級好處：實時數據在金融市場價值隨時間衰減，SVIP版提供決策優勢，一體化解決方案（All-in-One），無需多平台切換，提升交易效率和收益。平台通過價格門檻篩選嚴肅交易者，事少、客單價高、續費率高。',
      [LocaleType.EN_US]: 'VIP Version: Suitable for researchers and long-term investors, designed for review and trend analysis. Users can select 3 tokens to experience AI accuracy, creating a "visible but unreachable" FOMO effect to drive upgrades. Positioned defensively to retain retail investors who cannot afford higher-priced plans and prevent churn to low-cost competitors.<br />SVIP Version: Suitable for elite traders pursuing Alpha, offering real-time AI signals and unlimited capital flow data with higher cost-effectiveness than competitors (e.g., Kaito AI at $833/month). Upgrade benefits: Real-time data in financial markets depreciates over time, but the SVIP version provides a decision-making edge with an all-in-one solution, eliminating the need to switch between platforms, thereby enhancing trading efficiency and profitability. The platform uses pricing thresholds to filter serious traders, resulting in lower support demands, higher customer lifetime value, and higher renewal rates.',
      [LocaleType.VI_VN]: 'Phiên bản VIP: Phù hợp cho nhà nghiên cứu và nhà đầu tư dài hạn， dùng để phân tích xu hướng và đánh giá lại. Người dùng chọn 3 token để trải nghiệm độ chính xác AI， tạo hiệu ứng FOMO “nhìn thấy nhưng không chạm tới” thúc đẩy nâng cấp. Định vị phòng thủ， thu hút nhà đầu tư nhỏ không đủ khả năng thanh toán gói cao cấp， ngăn chuyển sang đối thủ giá rẻ.<br />Phiên bản SVIP: Phù hợp cho trader ưu tú theo đuổi Alpha， cung cấp tín hiệu AI thời gian thực， dữ liệu dòng vốn không giới hạn， hiệu quả chi phí cao hơn đối thủ (ví dụ: Kaito AI 833 USD/tháng). Lợi ích nâng cấp: Dữ liệu thời gian thực trên thị trường tài chính giảm giá trị theo thời gian， nhưng bản SVIP cung cấp lợi thế quyết định nhờ giải pháp all-in-one， không cần chuyển đổi giữa các nền tảng， từ đó nâng cao hiệu quả và lợi nhuận giao dịch. Nền tảng sử dụng ngưỡng giá để sàng lọc trader nghiêm túc， dẫn đến ít vấn đề hỗ trợ， giá trị khách hàng cao và tỷ lệ gia hạn cao。'
    }
  },
  {
    question: {
      [LocaleType.ZH_CN]: '有邀请优惠吗？',
      [LocaleType.ZH_TW]: '有邀請優惠嗎？',
      [LocaleType.EN_US]: 'Are there any referral incentives?',
      [LocaleType.VI_VN]: 'Có ưu đãi mời chào không？'
    },
    answer: {
      [LocaleType.ZH_CN]: '是的！通过邀请链接注册订阅，可享额外的20%佣金（完成相应的有效邀请任务可获得30%佣金）。现有用户分享邀请码获佣金，鼓励社区增长。详情见“邀请奖励”页面。',
      [LocaleType.ZH_TW]: '是的！通過邀請連結註冊訂閱，可享額外的20%佣金（完成相應的有效邀請任務可獲得30%佣金）。現有用戶分享邀請碼獲佣金，鼓勵社區增長。詳情見“邀請獎勵”頁面。',
      [LocaleType.EN_US]: 'Yes! Register and subscribe through an invitation link to receive an additional 20% commission (completing corresponding valid invitation tasks can earn 30% commission). Existing users can share invitation codes to earn commissions, encouraging community growth. For details, see the "Referral Rewards" page.',
      [LocaleType.VI_VN]: 'Có！ Đăng ký và đăng ký gói dịch vụ qua liên kết mời để nhận thêm 20% hoa hồng (hoàn thành nhiệm vụ mời hợp lệ tương ứng có thể nhận 30% hoa hồng). Người dùng hiện tại chia sẻ mã mời để nhận hoa hồng， khuyến khích phát triển cộng đồng. Chi tiết xem trang “Thưởng Mời Gọi”。'
    }
  }
]

const visibleSet = reactive(new Set())

function handleVisible(index: number) {
  if (visibleSet.has(index)) {
    visibleSet.delete(index)
  } else {
    visibleSet.add(index)
  }
}

const appStore = useAppStore()
</script>

<template>
  <div class="FAQs">
    <Page>
      <Header :title="$t('home.FAQs')" />
      <div v-for="(item, index) in data" :key="index" class="mt-48px w-full flex gap-24px">
        <div class="sort text-body-1 color-text-950 flex-shrink-0">
          {{ index + 1 }}
        </div>
        <div class="box">
          <div class="flex flex-justify-between cursor-pointer" @click="handleVisible(index)">
            <div class="title text-body-2 color-text-950">
              {{ item.question[appStore.locale] }}
            </div>
            <SvgIcon
              icon="TaillessLineArrowDown1"
              class="icon"
              :class="visibleSet.has(index) && 'visible'"
              size="28"
              :color="appStore.semanticColor.icon['950']"
            />
          </div>
          <div class="content" :class="visibleSet.has(index) && 'visible'">
            <div class="pt-16px text-body-3 color-text-500" v-html="item.answer[appStore.locale]" />
          </div>
        </div>
      </div>
    </Page>
  </div>
</template>

<style scoped lang="less">
.FAQs {
  padding: 64px 0;
  background: var(--v-bg-50);

  :deep(.page) {
    .container {
      display: flex;
      flex-direction: column;
      align-items: center;
    }
  }

  .sort {
    width: 64px;
    height: 64px;
    border: 1px solid var(--v-border-400);
    background: var(--v-bg-000);
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .box {
    flex: 1;
    min-height: 64px;
    border: 1px solid var(--v-border-400);
    background: var(--v-bg-000);
    padding: 16px;

    .title {
      width: calc(100% - 28px - 24px);
    }

    .icon {
      transition: transform 0.3s;

      &.visible {
        transform: rotate(180deg);
      }
    }

    .content {
      height: 0;
      transition: height 0.3s;
      overflow: hidden;

      &.visible {
        height: calc-size(auto, size);
      }

      :deep(strong) {
        color: var(--v-text-brand-1);
        font-weight: 600;
      }
    }
  }
}
</style>
