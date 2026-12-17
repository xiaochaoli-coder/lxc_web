# **ChanceMessageType — mô tả trường**

## Định nghĩa enum

| Giá trị | Mã | Mô tả |
|--------------------------------------|----|--------|
| ESCAPE | 2 | Thoát lệnh cá voi |
| INCREASE | 3 | Tích lũy cá voi |
| REDUCE | 4 | Giảm vị thế cá voi |
| ADD_CHANCE | 5 | Vào lệnh cá voi |
| QUIT_CHANCE | 6 | Kết thúc theo dõi |
| GAINS | 16 | Chốt lời khi tăng |
| DRAWDOWN | 17 | Chốt lời khi hồi giá |
| QUIT_CHANCE2 | 18 | Kết thúc theo dõi |
| INCREASE_HOLDINGS_ACCELERATED | 28 | Tăng mua chủ động tăng tốc |
| CHANCE_CAPITAL_PRESERVATION_REMINDER | 30 | Bảo vệ vốn |

## Mô tả trường

Xác định loại tin nhắn token cơ hội và tín hiệu thị trường liên quan.

| Loại tin | Mô tả |
|--------|-----------------------|
| Thoát lệnh cá voi | Dòng vốn lớn rút ra; có thể báo hiệu rủi ro giảm |
| Tích lũy cá voi | Mua liên tục; tín hiệu tăng |
| Giảm vị thế cá voi | Bán dần; theo dõi thay đổi vị thế |
| Vào lệnh cá voi | Mua lần đầu hoặc mua đáng kể |
| Kết thúc theo dõi | Hết chu kỳ giám sát |
| Chốt lời khi tăng | Đạt mức tăng kỳ vọng; cân nhắc chốt lời |
| Chốt lời khi hồi giá | Giá hồi về mức cảnh báo; cân nhắc chốt lời hoặc cắt lỗ |
| Tăng mua chủ động tăng tốc | Lực mua tăng mạnh; có thể tăng nhanh |
| Bảo vệ vốn | Rủi ro cao; bảo vệ lợi nhuận hiện có |
