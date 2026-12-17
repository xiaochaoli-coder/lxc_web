# **RiskMessageType — mô tả trường**

## Định nghĩa enum

| Giá trị | Mã | Mô tả |
|------------------------------------|----|----------|
| ADD_RISK | 7 | Lên bảng (rủi ro giảm) |
| QUIT_RISK | 8 | Kết thúc theo dõi |
| RISK_DECLINE | 19 | Chốt lời khi giảm |
| RISK_DRAW_DOWN | 21 | Chốt lời di động |
| RISK_REBOUND | 22 | Phục hồi sau giảm |
| RISK_TAKE_PROFIT | 23 | Chốt lời phần lớn |
| ADD_TO_RISK | 24 | Lên bảng (rủi ro giảm) |
| REDUCED_HOLDINGS_ACCELERATED | 29 | Giảm vị thế tăng tốc |
| RISK_CAPITAL_PRESERVATION_REMINDER | 31 | Bảo vệ vốn |

## Mô tả trường

Xác định loại tin nhắn token rủi ro và tín hiệu rủi ro liên quan.

| Loại rủi ro | Mô tả |
|----------|-------------------------|
| Lên bảng (rủi ro giảm) | Đáp ứng tiêu chí rủi ro giảm hoặc áp lực giảm tăng |
| Kết thúc theo dõi | Hết chu kỳ giám sát rủi ro |
| Chốt lời khi giảm | Giảm đủ mức trong theo dõi và có thể phục hồi |
| Chốt lời di động | Giảm đủ mức với phục hồi hoặc biến động |
| Phục hồi sau giảm | Phục hồi ngắn hạn sau giảm |
| Chốt lời phần lớn | Giảm đủ mức với rủi ro phục hồi cao |
| Lên bảng (rủi ro giảm) | Đáp ứng tiêu chí rủi ro giảm hoặc áp lực giảm tăng |
| Giảm vị thế tăng tốc | Dòng ra liên tục và giá giảm |
| Bảo vệ vốn | Có thể biến động sau giai đoạn giảm |
