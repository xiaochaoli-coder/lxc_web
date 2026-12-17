import type { Guide } from '../../types'
import { LocaleType } from '@valulu/enums'

export default {
  [LocaleType.ZH_CN]: '统计不同周期内资金净流入/流出的数据，可通过下拉选择数据更新时间。支持查看5分钟至1天内现货与合约的资金净流入/流出数据，并支持自定义数据展示周期，用于跟踪多周期的CEX市场资金变化情况，直观呈现CEX市场资金变化与币价之间的关系。',
  [LocaleType.ZH_TW]: '統計不同周期內資金凈流入/流出的數據，可通過下拉選擇數據更新時間。支持查看5分鐘至1天內現貨與合約的資金凈流入/流出數據，並支持自定義數據展示周期，用於跟踪多週期的CEX市場資金變化情況，直觀呈現CEX市場資金變化與幣價之間的關繫。',
  [LocaleType.EN_US]: 'Display net inflow/outflow by timeframe. Select update interval via dropdown.Supports viewing Net Inflow/Outflow of spot and futures funds over periods ranging from 5 minutes to 1 day. Customizable time ranges are available to track CEX capital flow trends across multiple timeframes, offering a clear correlation between capital movement and price fluctuations.',
  [LocaleType.VI_VN]: 'Thống kê dòng tiền ròng vào/ra theo các chu kỳ khác nhau, cho phép lựa chọn thời gian cập nhật dữ liệu qua dropdown. Hỗ trợ xem dữ liệu dòng tiền ròng vào/ra của spot và futures từ 5 phút đến 1 ngày, đồng thời cho phép tùy chỉnh chu kỳ hiển thị dữ liệu, nhằm theo dõi biến động vốn trên thị trường CEX đa chu kỳ và trực quan hóa mối quan hệ giữa dòng vốn CEX và biến động giá token.'
} as Guide
