import type { Guide } from '../../types'
import { LocaleType } from '@valulu/enums'

export default {
  [LocaleType.ZH_CN]: '资金积累指标通过统计交易所中买方（作为吃单方）与卖方（作为挂单方）成交订单的数据，衡量不同时段内资金在现货与合约市场的流入与流出情况，用以判断代币的市场热度及主力资金的进出动向。该指标覆盖约90%的实时CEX资金数据，支持自定义5分钟至30天的周期分析，帮助用户捕捉潜在机会代币。',
  [LocaleType.ZH_TW]: '資金積累指標通過統計交易所中買方（作爲吃單方）與賣方（作爲掛單方）成交訂單的數據，衡量不同時段內資金在現貨與合約市場的流入與流出情況，用以判斷代幣的市場熱度及主力資金的進出動向。該指標覆蓋約90%的實時CEX資金數據，支持自定義5分鐘至30天的週期分析，幫助用戶捕捉潛在機會代幣。',
  [LocaleType.EN_US]: 'The Whale Flow indicator analyzes executed orders on exchanges by distinguishing between buyers (as takers) and sellers (as makers), tracking the net inflow and outflow of funds in spot and derivatives markets over various timeframes. This metric helps assess market sentiment and whether major investors are entering or exiting positions. Covering approximately 90% of real-time CEX capital data, it supports customizable time ranges from 5 minutes to 30 days, enabling users to identify trending or high-potential tokens.',
  [LocaleType.VI_VN]: 'Chỉ số tích lũy vốn thông qua việc thống kê dữ liệu đơn hàng khớp lệnh giữa bên mua (bên chấp nhận chênh lệch giá) và bên bán (bên đặt lệnh chờ) trên các sàn giao dịch, đo lường dòng vốn vào/ra trên thị trường spot và futures trong các khung thời gian khác nhau, nhằm đánh giá mức độ quan tâm thị trường với token cũng như xu hướng di chuyển của dòng tiền lớn. Chỉ số này bao phủ khoảng 90% dữ liệu vốn CEX thời gian thực, hỗ trợ phân tích chu kỳ tùy chỉnh từ 5 phút đến 30 ngày, giúp người dùng phát hiện các token cơ hội tiềm năng.'
} as Guide
