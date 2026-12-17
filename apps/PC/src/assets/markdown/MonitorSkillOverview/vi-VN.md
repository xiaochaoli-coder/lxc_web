# Giới thiệu ValueScan Monitor Skill

## 1. ValueScan Monitor Skill là gì?

**ValueScan Monitor Skill** là công cụ giám sát AI dựa trên Skills protocol, được xây dựng cho hệ sinh thái OpenClaw. Sau khi thêm ValueScan Monitor Skill vào danh sách kỹ năng của AI Agent, agent có thể đăng ký thuận tiện luồng đẩy thời gian thực ValueScan Stream (phân tích toàn thị trường / tín hiệu token), ghi dữ liệu bền vững ra file cục bộ, giúp bạn nắm bắt biến động thị trường mọi lúc.

**Tên gói**:

`valuescan-monitor-skill`

**Lệnh cài đặt**:

OpenClaw (qua ClawHub)

```bash
clawhub install valuescan-monitor-skill
```

Sau khi cài đặt, OpenClaw Agent của bạn có thể khởi động và quản lý tiến trình giám sát nền thông qua tương tác hội thoại.

---

## 2. Các mô-đun chức năng cốt lõi

### 1. Giám sát phân tích toàn thị trường
Đăng ký thời gian thực phân tích thị trường tổng hợp bằng AI cho BTC / ETH, hỗ trợ đánh giá xu hướng ngắn hạn.

| Tính năng | Mục đích |
| ---- | ---- |
| **Giám sát phân tích toàn thị trường** | Đẩy thời gian thực kết quả phân tích thị trường tổng hợp bằng AI trong ngày, theo dõi tín hiệu hành vi smart money. |

### 2. Giám sát tín hiệu token
Theo dõi tín hiệu cơ hội, tín hiệu rủi ro và tín hiệu biến động dòng tiền, cảnh báo thời gian thực.

| Tính năng | Mục đích |
| ---- | ---- |
| **Giám sát tín hiệu cơ hội** | Theo dõi tín hiệu động thái smart money đối với token có tiềm năng tăng (gom hàng, breakout, thoát hàng, v.v.). |
| **Giám sát tín hiệu rủi ro** | Theo dõi tín hiệu động thái smart money đối với token có rủi ro giảm (phân phối, phá vỡ, hồi kỹ thuật, v.v.). |
| **Giám sát biến động dòng tiền** | Theo dõi tín hiệu biến động ngắn hạn / xu hướng (smart money vào, áp lực bán, v.v.). |
| **Giám sát nhiều token đồng thời** | Hỗ trợ giám sát đồng thời nhiều tín hiệu token, ví dụ BTC, ETH, SOL. |

### 3. Lưu trữ dữ liệu (persistence)
Tự động ghi dữ liệu push ra file cục bộ, thuận tiện truy vết và phân tích.

| Tính năng | Mục đích |
| ---- | ---- |
| **File phân tích toàn thị trường** | Ghi theo ngày vào `大盘分析/大盘分析-YYYY-MM-DD.txt`. |
| **File tín hiệu token** | Ghi theo ngày và token vào `代币信号/YYYY-MM-DD/{symbol}.txt`. |

---

## 3. Ví dụ tình huống sử dụng

| Tình huống | Cách Skill thực hiện |
| ---- | -------------- |
| **Theo dõi thị trường thời gian thực** | Người dùng nói: "Bắt đầu giám sát phân tích toàn thị trường" → Agent khởi động tiến trình giám sát phân tích và ghi file cục bộ theo thời gian thực. |
| **Giám sát tín hiệu đa token** | Người dùng nói: "Giúp tôi đồng thời giám sát tín hiệu BTC, ETH và SOL" → Agent khởi động tiến trình giám sát tín hiệu đa token. |
| **Kiểm tra trạng thái giám sát** | Người dùng nói: "Giám sát hiện vẫn đang chạy không?" → Agent kiểm tra trạng thái tiến trình và báo cáo. |
| **Dừng giám sát** | Người dùng nói: "Dừng giám sát tín hiệu" → Agent kill tiến trình tương ứng và dọn file PID. |

---

## 4. Cài đặt và sử dụng

### 4.1 Cài đặt Skill
Trong môi trường OpenClaw, chạy:
```bash
clawhub install valuescan-monitor-skill
```
Sau khi cài đặt, Skill sẽ tự động xuất hiện trong danh sách kỹ năng.

### 4.2 Cấu hình xác thực
Lần đầu sử dụng, Agent sẽ hướng dẫn bạn cấu hình:

1. **API Key** (lấy tại [ValueScan Console](/agentHub/dev-portal/home))
2. **Secret Key**
3. **Thư mục đầu ra dữ liệu** (ví dụ `/Users/xxx/valuescan-monitor`)

Thông tin cấu hình được ghi vào `~/.vs-monitor/config.json`.

### 4.3 Quản lý giám sát qua hội thoại
Sau khi cấu hình, bạn có thể trò chuyện với Agent bằng ngôn ngữ tự nhiên, ví dụ:
- "Bắt đầu giám sát thị trường"
- "Giúp tôi giám sát tín hiệu BTC và ETH"
- "Đồng thời giám sát toàn thị trường và mọi tín hiệu token"
- "Dừng mọi giám sát"
- "Giám sát hiện vẫn đang chạy không?"

---

## 5. Quản lý tiến trình

Monitor Skill quản lý tiến trình nền bằng file PID:

| Chế độ | File PID |
| ---- | -------- |
| Phân tích toàn thị trường | `~/.vs-monitor/market.pid` |
| Tín hiệu token | `~/.vs-monitor/signal.pid` |

Khi khởi động giám sát, Agent sẽ tự kiểm tra và kill tiến trình cũ rồi khởi động tiến trình mới, đảm bảo mỗi loại chỉ có một instance đang chạy.

---

## 6. Lưu ý

- **Chạy nền lâu dài**: Tiến trình giám sát chạy nền; sau khi Agent khởi động, tiến trình tồn tại độc lập với phiên hội thoại.
- **Kết nối lại**: Hiện không hỗ trợ tự động kết nối lại; sau khi mất kết nối cần khởi động lại giám sát thủ công.
- **Lưu trữ dữ liệu**: Mặc định mọi dữ liệu push được ghi vào file cục bộ—lưu ý dung lượng đĩa.
- **Tiêu thụ điểm tín phí**: Luồng Stream tiêu tốn điểm tín phí; quy tắc tính phí chi tiết xem tài liệu nền tảng mở ValueScan.

Cài đặt ValueScan Monitor Skill ngay để AI Agent của bạn có năng lực giám sát thời gian thực chuyên nghiệp!
