import type { Guide } from '../../types'
import { LocaleType } from '@valulu/enums'

export default {
  [LocaleType.ZH_CN]: '可视化展示代币在链上与交易所之间的资金流向， 链上转入交易所为流入，交易所提币为转出，通过不同时间段的流向分析，发现主力资金动态，若发现大户将代币转入交易所，可能意味著价格下行风险；反之，则可能有上涨空间。',
  [LocaleType.ZH_TW]: '可視化展示代幣在鏈上與交易所之間的資金流向， 鏈上轉入交易所爲流入，交易所提幣爲轉出，通過不同時間段的流向分析，發現主力資金動態，若發現大戶將代幣轉入交易所，可能意味著價格下行風險；反之，則可能有上漲空間。',
  [LocaleType.EN_US]: 'This feature visualizes the capital flows of a token between the blockchain and exchanges. On-chain transfers into exchanges are classified as inflows, while withdrawals from exchanges are classified as outflows. By analyzing these flows over different time periods, users can identify whale movements. Large holders transferring tokens into exchanges may indicate potential downward price pressure, while transfers out of exchanges may suggest possible upside potential.',
  [LocaleType.VI_VN]: 'Hình ảnh trực quan này thể hiện dòng chảy vốn của token giữa blockchain và các sàn giao dịch. Việc chuyển token từ blockchain lên sàn được xem là dòng tiền vào, trong khi rút token khỏi sàn được xem là dòng tiền ra. Thông qua việc phân tích dòng chảy vốn trong các khung thời gian khác nhau, ta có thể nhận diện động thái của các nguồn vốn lớn. Nếu phát hiện nhà đầu tư lớn chuyển token lên sàn, điều đó có thể báo hiệu rủi ro giảm giá; ngược lại, nếu họ rút token khỏi sàn, thị trường có thể có tiềm năng tăng giá.'
} as Guide
