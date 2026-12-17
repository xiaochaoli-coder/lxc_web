# **FundsMovementType — Mô tả trường**

## Định nghĩa enum

| Giá trị enum                | Mã | Mô tả                          |
| --------------------------- | -- | ------------------------------ |
| INFLOW_24H                  | 1  | Biến động thị trường ngắn hạn  |
| INFLOW_NOT_24H              | 2  | Biến động thị trường xu hướng  |
| STRANGE_MOVEMENT            | 3  | Alpha                          |
| EXIT                        | 4  | Kết thúc theo dõi              |
| VOLUME_PRICE_CRITERIA       | 5  | FOMO                           |
| GAINS                       | 6  | Chốt lời nhịp tăng             |
| FOMO_ESCALATION             | 7  | Cảnh báo rủi ro cao            |
| PROTECTION                  | 8  | Bảo toàn vốn gốc               |
| INFLOW_24H_FIRST            | 10 | Biến động ngắn hạn lần đầu     |
| INFLOW_NOT_24H_FIRST        | 11 | Biến động xu hướng lần đầu     |
| STRANGE_MOVEMENT_FIRST      | 12 | Alpha lần đầu                  |
| VOLUME_PRICE_CRITERIA_FIRST | 13 | FOMO lần đầu                   |

## Mô tả trường

Enum này xác định loại tin nhắn token bất thường dòng vốn, phản ánh các tín hiệu dòng vốn và thị trường khác nhau.

| Loại bất thường              | Mô tả                                                                 |
| ---------------------------- | --------------------------------------------------------------------- |
| Biến động thị trường ngắn hạn | Thay đổi dòng vốn vào/ra rõ rệt trong 24 giờ                        |
| Biến động thị trường xu hướng | Thay đổi dòng vốn trung–dài hạn ngoài chu kỳ 24 giờ                 |
| Alpha                        | Bắt được dòng vốn bất thường, có thể tồn tại cơ hội chênh lệch       |
| Kết thúc theo dõi            | Chu kỳ giám sát kết thúc, không còn theo dõi tín hiệu bất thường này |
| FOMO                         | Giá và khối lượng đồng thời đạt ngưỡng nhất định, sentiment quá nóng |
| Chốt lời nhịp tăng           | Mức tăng đạt mục tiêu kỳ vọng, gợi ý chốt lời                       |
| Cảnh báo rủi ro cao          | Phát hiện biến động bất thường hoặc tín hiệu rủi ro, cần thận trọng  |
| Bảo toàn vốn gốc             | Thị trường có thể đảo chiều, gợi ý bảo vệ lợi nhuận đã có            |
| Biến động ngắn hạn lần đầu   | Phát hiện lần đầu tín hiệu bất thường dòng vốn trong 24 giờ         |
| Biến động xu hướng lần đầu   | Phát hiện lần đầu thay đổi dòng vốn trung–dài hạn                    |
| Alpha lần đầu                | Bắt được lần đầu cơ hội dòng vốn bất thường                          |
| FOMO lần đầu                 | Lần đầu đạt ngưỡng liên động giá và khối lượng                       |
