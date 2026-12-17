import type { Guide } from '../../types'
import { LocaleType } from '@valulu/enums'

export default {
  [LocaleType.ZH_CN]: '支持任意条件的升降序排序，实时记录了全链市值超过$10M的代币涨幅情况.榜单覆盖20+主流公链币种，支持查看最长90天的历史价格涨跌数据，帮助用户掌握市场动向。',
  [LocaleType.ZH_TW]: '支持任意條件的昇降序排序，實時記錄了全鏈市值超過$10M的代幣漲幅情況.榜單覆蓋20+主流公鏈幣種，支持查看最長90天的曆史價格漲跌數據，幫助用戶掌握市場動向。',
  [LocaleType.EN_US]: 'Supports ascending/descending sorting based on any condition. Tracks the performance of tokens with a market cap over $10M across the entire blockchain ecosystem in real time. Covers 20+ major blockchain networks and supports viewing up to 90 days of historical price change data to help users stay informed of market trends.',
  [LocaleType.VI_VN]: 'Hỗ trợ sắp xếp tăng/giảm dần theo tiêu chí tùy chọn, ghi nhận thời gian thực biến động giá của các token có vốn hóa thị trường toàn chuỗi trên 10 triệu USD. Bảng xếp hạng bao phủ hơn 20 token trên các blockchain chính, cho phép xem dữ liệu lịch sử giá lên đến 90 ngày, giúp người dùng nắm bắt xu hướng thị trường.'
} as Guide
