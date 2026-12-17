# Tài liệu dịch vụ MCP ValueScan

## Dịch vụ MCP là gì

**MCP (Model Context Protocol)** là giao thức chuẩn giúp mô hình AI gọi động các công cụ bên ngoài. Dịch vụ MCP ValueScan đóng gói API dữ liệu blockchain của chúng tôi thành các công cụ chuẩn hóa, để các client AI hỗ trợ MCP như Claude và Cursor có thể qua ngôn ngữ tự nhiên truy cập dữ liệu on-chain, dòng tiền, tín hiệu AI và các năng lực chuyên nghiệp khác.

Với MCP, bạn không cần viết mã—chỉ cần thêm cấu hình trong client để mô hình hiểu sâu và tận dụng dữ liệu ValueScan cho các phân tích phức tạp, ví dụ:

- “Dựa trên dòng tiền BTC và tâm lý mạng xã hội trong tuần qua, viết một bài bình luận ngắn.”
- “Giúp tôi phân tích phân bố địa chỉ nắm giữ ETH và biến động chi phí lực chủ.”
- “Gần đây sector nào có biến động dòng tiền bất thường? Gợi ý ba token tiềm năng.”

---

## Bắt đầu nhanh

### 1. Lấy khóa API

Đăng nhập [bảng điều khiển ValueScan](/agentHub/dev-portal/home), tạo ứng dụng trong mục “Quản lý ứng dụng”, rồi nhận:
- `X-API-KEY`: Định danh của bạn
- `X-SECRET-KEY`: Khóa ký (chỉ dùng trên máy cục bộ, không tiết lộ)

### 2. Cấu hình client MCP

Trong client hỗ trợ MCP (ví dụ Claude Desktop, Cursor), mở file cấu hình MCP và thêm:

```json
{
  "mcpServers": {
    "valuescan": {
      "url": "https://mcp.valuescan.ai/mcp/sse",
      "headers": {
        "X-API-KEY": "API Key của bạn",
        "X-SECRET-KEY": "Secret Key của bạn"
      }
    }
  }
}
```

### 3. Khởi động lại client

Sau khi lưu, khởi động lại client để có thể gọi công cụ dữ liệu ValueScan trong hội thoại.

---

## Ví dụ sử dụng

Sau khi cấu hình, bạn có thể trò chuyện với AI bằng ngôn ngữ tự nhiên, ví dụ:

| Đầu vào người dùng                     | Công cụ MCP được gọi        | Nội dung trả về        |
| ----------------------------------- | --------------------------- | --------------------- |
| “Giá BTC hiện tại là bao nhiêu?”        | `get_ticker`                | Giá thời gian thực, biên độ |
| “ETH hôm nay dòng tiền lực chủ vào bao nhiêu?” | `get_real_time_funds`       | Giá trị ròng và xu hướng |
| “Gần đây token nào có biến động dòng tiền?” | `get_funds_anomaly_list`    | Danh sách token bất thường và tín hiệu |
| “Phân tích xu hướng nắm giữ địa chỉ này: 0x...” | `get_address_holding_trend` | Đường cong thay đổi nắm giữ |
| “Thị trường hiện có token cơ hội nào?” | `get_opportunity_list`      | Token tăng trưởng tiềm năng do AI nhận diện |

---

## Danh sách công cụ

Dịch vụ MCP ValueScan cung cấp các công cụ dữ liệu sau (đang mở rộng dần):

| Nhóm         | Tên công cụ               | Mô tả                          |
| ------------ | ------------------------- | ------------------------------ |
| **Dữ liệu cơ bản** | `get_token_list`          | Danh sách token, lấy vsTokenId |
|              | `get_token_detail`        | Chi tiết token (giá, vốn hóa, biên độ) |
|              | `get_kline`               | Dữ liệu nến K đa khung thời gian |
| **Dữ liệu dòng tiền** | `get_real_time_funds`     | Dòng tiền lực chủ thời gian thực |
|              | `get_funds_snapshot`      | Xu hướng tích lũy dòng tiền ~100 ngày |
|              | `get_funds_ratio`         | Tỉ lệ dòng tiền / vốn hóa (cường độ dòng vào) |
|              | `get_sector_funds`        | Danh sách dòng tiền theo sector |
|              | `get_sector_token_funds`  | Chi tiết dòng tiền token trong sector |
|              | `get_funds_anomaly_list`  | Danh sách token biến động dòng tiền |
| **Lựa chọn AI** | `get_opportunity_list`    | Danh sách token cơ hội         |
|              | `get_opportunity_message` | Tín hiệu thời gian thực token cơ hội |
|              | `get_risk_list`           | Danh sách token rủi ro         |
|              | `get_risk_message`        | Tín hiệu thời gian thực token rủi ro |
|              | `get_anomaly_message`     | Tin biến động dòng tiền thời gian thực |
|              | `ai_token_analyse_result_list` | Lịch sử phân tích tổng quan thị trường (đã không còn được khuyến nghị, sẽ dừng dịch vụ từ 2026-06-01, vui lòng chuyển sang get_market_analysis_list) |
|              | `get_market_analysis_list` | Danh sách phân tích tổng quan thị trường (truy vấn theo ID token, hỗ trợ khoảng thời gian, tối đa 2000 bản ghi) |
| **Dữ liệu on-chain** | `get_token_flow`          | Luồng token (on-chain và sàn) |
|              | `get_main_cost`           | Chi phí vị thế lực chủ        |
|              | `get_holder_address`      | Danh sách địa chỉ nắm giữ và phân bố |
|              | `get_balance_trend`       | Xu hướng số dư địa chỉ chỉ định |
|              | `get_profit_trend`        | Xu hướng lãi lỗ địa chỉ chỉ định |
|              | `get_holding_trend`       | Biến động chi phí nắm giữ địa chỉ chỉ định |
|              | `get_tx_count_trend`      | Mức độ giao dịch địa chỉ chỉ định |
|              | `get_whale_transaction`   | Giám sát giao dịch khối lượng lớn |
| **Chỉ báo thị trường** | `get_price_index`     | Chỉ báo xu hướng BTC/ETH       |
|              | `get_support_resistance`  | Tính toán vùng hỗ trợ / kháng cự |
|              | `get_sentiment`           | Chỉ số tâm lý mạng xã hội      |

---

## Lưu ý

- **Xác thực**: Dịch vụ MCP yêu cầu `X-API-KEY` và `X-SECRET-KEY` hợp lệ; nếu không sẽ không gọi được. Đảm bảo khóa đúng và chưa hết hạn.
- **Tiêu hao điểm tích lũy**: Mỗi lần gọi công cụ đều tiêu hao điểm tích lũy trong tài khoản (tương tự gọi API). Quy tắc tính phí chi tiết xem [tài liệu nền tảng mở ValueScan].
- **Độ trễ dữ liệu**: Mọi dữ liệu lấy thời gian thực từ sàn và on-chain, độ trễ thường trong phạm vi giây.

---

## Hỗ trợ kỹ thuật

Nếu gặp vấn đề khi sử dụng, vui lòng liên hệ qua:

- Tài liệu: [https://claw.valuescan.io](https://claw.valuescan.io)
- Email hỗ trợ: support@valuescan.io

Hãy cấu hình MCP ngay để mô hình AI của bạn có năng lực dữ liệu chuyên nghiệp!
