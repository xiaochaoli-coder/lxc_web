# **BucketType — Mô tả trường**

## Định nghĩa enum

| Giá trị enum | Mã  | Mô tả   |
| ------------ | --- | ------- |
| S1           | 1s  | 1 giây  |
| S30          | 30s | 30 giây |
| M1           | 1m  | 1 phút  |
| M3           | 3m  | 3 phút  |
| M5           | 5m  | 5 phút  |
| M15          | 15m | 15 phút |
| M30          | 30m | 30 phút |
| H1           | 1h  | 1 giờ   |
| H2           | 2h  | 2 giờ   |
| H4           | 4h  | 4 giờ   |
| H8           | 8h  | 8 giờ   |
| H12          | 12h | 12 giờ  |
| D1           | 1d  | 1 ngày  |
| D3           | 3d  | 3 ngày  |
| W1           | 1w  | 1 tuần  |
| M_1          | 1_m | 1 tháng |

## Mô tả trường

Enum này biểu thị độ chi tiết chu kỳ thời gian, hỗ trợ nhiều chiều thời gian từ giây đến tháng.

| Chu kỳ thời gian                      | Mô tả                                                         |
| ------------------------------------- | ------------------------------------------------------------- |
| Cấp giây (S1, S30)                    | Dữ liệu nến tần suất cao, phù hợp phân tích giao dịch trong ngày |
| Cấp phút (M1, M3, M5, M15, M30)       | Phù hợp phân tích xu hướng ngắn hạn và quyết định giao dịch trong ngày |
| Cấp giờ (H1, H2, H4, H8, H12)         | Phù hợp phân tích xu hướng trong ngày đến ngắn hạn             |
| Cấp ngày (D1, D3)                     | Phù hợp đánh giá xu hướng trung–ngắn hạn                      |
| Cấp tuần (W1)                         | Phù hợp phân tích xu hướng trung hạn                          |
| Cấp tháng (M_1)                       | Phù hợp đánh giá xu hướng dài hạn                             |
