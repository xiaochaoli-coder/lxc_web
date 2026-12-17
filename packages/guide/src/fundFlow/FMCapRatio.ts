import type { Guide } from '../../types'
import { LocaleType } from '@valulu/enums'

export default {
  [LocaleType.ZH_CN]: '提供90天内与90天到180天内任意周期最大资金积累市值比，用于衡量市场活跃度与热度水平，辅助判断是否存在 FOMO 行为，捕 捉早期机会并预警潜在风险。',
  [LocaleType.ZH_TW]: '提供90天內與90天到180天內任意周期最大資金積累市值比，用於衡量市場活躍度與熱度水平，輔助判斷是否存在 FOMO 行為，捕 捉早期機會並預警潛在風險。',
  [LocaleType.EN_US]: 'Provides the ratio of the largest net capital inflow between any period within the past 90 days and 90–180 days ago. This metric is used to assess market activity and sentiment intensity, helping to identify potential FOMO-driven behavior, capture early opportunities, and flag emerging risks.',
  [LocaleType.VI_VN]: 'Cung cấp tỷ lệ vốn hóa thị trường tích lũy tối đa trong chu kỳ bất kỳ từ 90 ngày qua đến 90-180 ngày, nhằm đánh giá mức độ hoạt động và sức nóng của thị trường, hỗ trợ xác định hành vi FOMO, nắm bắt cơ hội giai đoạn sớm và cảnh báo rủi ro tiềm ẩn.'
} as Guide
