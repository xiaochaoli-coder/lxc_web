# Giới thiệu ValueScan Data Skill

## I. ValueScan Data Skill là gì?

**ValueScan Data Skill** là bộ công cụ AI dựa trên giao thức Skills, được xây dựng dành cho hệ sinh thái OpenClaw. Khi bạn thêm ValueScan Data Skill vào danh sách kỹ năng của AI agent, tác tử thông minh có thể dễ dàng truy cập dữ liệu blockchain toàn diện và tín hiệu theo dõi AI từ nền tảng ValueScan, hỗ trợ phân tích on-chain, giám sát dòng vốn, đánh giá thị trường theo ngôn ngữ tự nhiên và các tính năng nâng cao khác.



### Tên gói:

`valuescan-data-skill`

### Lệnh cài đặt:

OpenClaw (qua ClawHub)

```bash
clawdhub install valuescan-data-skill
```

### Các cách cài đặt khác:

1. Tải và cài từ [ClawHub](https://clawhub.ai/valuescan-io/valuescan-skill)

   > Lưu ý: Do lỗi trên ClawHub (phía ClawHub đã xác nhận), tạm thời cần tải Skill về máy, sau đó gửi gói cài đặt cho agent để cài.

2. [Tải trực tiếp gói cài đặt](https://wry-manatee-359.convex.site/api/v1/download?slug=valuescan-skill), sau khi tải xong giao gói cho agent cài

Sau khi cài xong, OpenClaw agent của bạn có thể gọi năng lực dữ liệu ValueScan thông qua tương tác hội thoại.

---



## II. Các mô-đun chức năng chính

### 1. Dữ liệu cơ bản
| API | Mục đích |
| ---------------- | ------------------------------------------------- |
| **Danh sách token** | Tìm token, lấy mã định danh cơ bản như `vsTokenId`. |
| **Thông tin cơ bản token** | Lấy giá thời gian thực, vốn hóa, `coinKey` và dữ liệu chi tiết. |
| **Dữ liệu K-line** | Truy vấn K-line theo nhiều khung thời gian phục vụ phân tích kỹ thuật. |

### 2. Lựa chọn AI
Tổng hợp dữ liệu đa chiều, theo dõi cơ hội và rủi ro trong bối cảnh thị trường hiện tại, giám sát hành vi “tiền thông minh” theo thời gian thực và đưa tín hiệu hỗ trợ ra quyết định.

| API | Mục đích |
| ---------------- | ------------------------------------------------------ |
| **Danh sách token cơ hội** | Theo dõi token có tiềm năng tăng giá trong bối cảnh hiện tại. |
| **Tin token cơ hội** | Tín hiệu thời gian thực về hành vi chủ lực đối với token triển vọng (gom hàng, breakout, thoát lệnh, v.v.). |
| **Danh sách token rủi ro** | Token có xu hướng rủi ro giảm giá trong bối cảnh hiện tại. |
| **Tin token rủi ro** | Tín hiệu thời gian thực về hành vi chủ lực đối với token rủi ro (phân phối, phá vỡ, hồi kỹ thuật, v.v.). |
| **Danh sách dòng vốn bất thường** | Token có dòng tiền sôi động và tiềm năng giao dịch ngắn hạn trong thị trường tăng hoặc đi ngang. |
| **Tin dòng vốn bất thường** | Tín hiệu ngắn hạn/xu hướng (ví dụ chủ lực vào, áp bán, v.v.). |

### 3. Giám sát dòng vốn chủ sàn CEX
Theo dõi dòng tiền tại sàn tập trung (spot/futures) để nắm bắt hướng đi của dòng vốn lớn.

| API | Mục đích |
| ---------------- | ----------------------------------------------- |
| **Tích lũy vốn thời gian thực** | Thay đổi dòng vốn trong ngày, phản ánh dòng tiền vào/ra theo thời gian thực. |
| **Ảnh chụp dòng vốn** | Xu hướng tích lũy 100 ngày gần đây, phục vụ phân tích dài hạn. |
| **Tỷ lệ dòng vốn–vốn hóa** | Đánh giá cường độ dòng vốn vào và mức phù hợp dòng vốn–vốn hóa. |
| **Danh sách dòng vốn theo sector** | Theo dõi luân chuyển dòng vốn theo sector, nhanh chóng xác định chủ đề nóng. |
| **Dòng vốn token theo sector** | Dữ liệu tích lũy dòng vốn thời gian thực cho token dẫn dắt trong sector. |

### 4. Giám sát dòng vốn chủ on-chain
Theo dõi nạp rút tại sàn và biến động chi phí nắm giữ on-chain, hỗ trợ bám theo hành vi chủ lực.

| API | Mục đích |
| -------------------- | --------------------------------------------- |
| **Luồng token** | Tương tác dòng vốn giữa on-chain và sàn (dữ liệu nạp rút). |
| **Xu hướng thay đổi chi phí chủ lực** | Phân tích giá vốn trung bình của cá mập, nhận diện gom hàng/đẩy hàng. |

### 5. Chỉ số thị trường
Các chỉ số riêng của ValueScan, tham chiếu mạnh tại các mức giá trọng yếu.

| API | Mục đích |
| ---------------- | --------------------------------------------- |
| **Chỉ số hành vi chủ lực** | Bối cảnh xu hướng BTC/ETH và tín hiệu mua bán của dòng lớn. |
| **Kháng cự hỗ trợ** | Tính toán mức giá hỗ trợ/kháng cự, hỗ trợ quyết định giao dịch. |
| **Cảm xúc mạng xã hội** | Tâm lý lên/xuống, dựa trên độ nóng trên mạng xã hội và chỉ số cảm xúc. |

### 6. Giao dịch lớn on-chain
Theo dõi giao dịch cá voi theo thời gian thực, cảnh báo nhanh.

| API | Mục đích |
| ------------ | ---------------------------- |
| **Giao dịch lớn** | Giám sát chuyển khoản cá voi trên nhiều chuỗi. |

### 7. Dữ liệu địa chỉ nắm giữ on-chain
Phân tích sâu phân bổ nắm giữ token và hành vi địa chỉ.

| API | Mục đích |
| ---------------- | ---------------------------------------- |
| **Địa chỉ nắm** | Tập trung số môn: số lượng địa chỉ và phân bổ. |
| **Xu hướng số dư** | Lịch sử thay đổi nắm giữ tại địa chỉ chỉ định. |
| **Xu hướng lãi lỗ** | Hiệu suất lãi/lỗ tại địa chỉ chỉ định. |
| **Xu hướng chi phí nắm giữ** | Phân tích giá vốn (biến động giá trung bình) tại địa chỉ chỉ định. |
| **Xu hướng hành vi giao dịch** | Mức độ giao dịch (số lần chuyển, tần suất) tại địa chỉ chỉ định. |

---

## III. Ví dụ tình huống sử dụng

| Tình huống | Cách Skill thực hiện |
| -------------- | ------------------------------------------------------------ |
| **Cảnh báo thị trường** | Người dùng: "Dạo này coin nào có biến động dòng lớn?" — Skill gọi `资金异动列表` và trả kết quả. |
| **Giám sát on-chain** | Người dùng: "Báo cho tôi khi ETH có lần chuyển lớn hơn 1000 ETH." — Skill gọi `大额交易` để giám sát theo thời gian thực. |
| **Quyết định đầu tư** | Người dùng: "BTC đang ở kháng cự hỗ trợ nào?" — Skill gọi `压力支撑位` và cung cấp dữ liệu. |
| **Phân tích dòng vốn** | Người dùng: "Một tuần qua, dòng vốn sector AI thế nào?" — Skill gọi `板块资金列表` lấy dữ liệu luân chuyển. |
| **Phân tích địa chỉ** | Người dùng cung cấp địa chỉ: "Phân tích thay đổi giá vốn nắm giữ của địa chỉ này." — Skill gọi `持仓成本趋势` trả về đường cong. |

---

## IV. Cài đặt và sử dụng

### 4.1 Cài đặt Skill
Trong môi trường OpenClaw, chạy:
```bash
clawdhub install valuescan-data-skill
```
Sau khi cài, Skill sẽ xuất hiện trong danh sách kỹ năng.

### 4.2 Cấu hình xác thực (tùy chọn)
Để gọi API ValueScan, cấu hình API Key (lấy tại [Bảng điều khiển ValueScan](/agentHub/dev-portal/home)). Nên thêm các biến môi trường sau vào môi trường chạy OpenClaw:
```bash
export VS_OPEN_API_KEY="API Key của bạn"
export VS_OPEN_SECRET_KEY="Secret Key của bạn"
export VS_OPEN_API_BASE_URL="https://api.valuescan.io/api/open/v1"
```
Nếu không cấu hình, Skill dùng public key tích hợp sẵn (hạn tần suất thấp, chỉ phù hợp dùng thử nhẹ).

### 4.3 Dùng qua hội thoại
Sau khi cấu hình, bạn trò chuyện bằng ngôn ngữ tự nhiên, ví dụ:
- "Giúp tôi xem giá BTC hiện tại."
- "Dạo này token nào có dòng vốn bất thường?"
- "Phân tích xu hướng giá vốn nắm giữ cho địa chỉ: 0x..."

---

## V. Lưu ý

- **Độ tươi dữ liệu**: Dữ liệu ValueScan lấy từ sàn và on-chain theo thời gian thực, độ trễ thường dưới một giây.
- **Hạn mức gọi**: Nên dùng API Key riêng trong môi trường sản xuất.
- **Tiêu thụ điểm tín phí**: Mỗi lần gọi Skill tương ứng một yêu cầu API, trừ điểm tín phí trên tài khoản ValueScan. Xem tài liệu nền tảng mở ValueScan về cách tính phí.

Cài ValueScan Data Skill ngay để agent AI của bạn có khả năng phân tích dữ liệu blockchain chuyên nghiệp!
