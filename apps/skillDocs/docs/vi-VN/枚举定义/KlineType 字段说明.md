# **KlineType — Mô tả trường**

## Định nghĩa enum

| Giá trị enum                       | Mã | Mô tả                                      |
| ---------------------------------- | -- | ------------------------------------------ |
| CMC                                | 00 | Sàn CMC                                    |
| BINANCE_SPOT                       | 01 | Spot Binance                               |
| BINANCE_CONTRACT                   | 02 | Hợp đồng vĩnh viễn Binance                 |
| BINANCE_CONTRACT_CURRENT           | 03 | Hợp đồng giao ngay kỳ — kỳ gần nhất        |
| BINANCE_CONTRACT_NEXT              | 04 | Hợp đồng giao ngay kỳ — kỳ tiếp theo       |
| BINANCE_CONTRACT_TRADFI_PERPETUAL  | 05 | Hợp đồng vĩnh viễn tài sản tài chính truyền thống Binance |

## Mô tả trường

Enum này xác định nguồn sàn giao dịch của dữ liệu nến, giúp phân biệt dữ liệu giao dịch từ các thị trường khác nhau.

| Loại thị trường                                      | Mô tả                                                                 |
| ---------------------------------------------------- | --------------------------------------------------------------------- |
| Sàn CMC                                              | Dữ liệu tổng hợp CoinMarketCap, cung cấp giá tham chiếu toàn thị trường |
| Spot Binance                                         | Dữ liệu mua bán token thực tế trên thị trường spot Binance            |
| Hợp đồng vĩnh viễn Binance                           | Hợp đồng đòn bẩy Binance không ngày đáo hạn, phù hợp giao dịch đòn bẩy cao |
| Hợp đồng giao ngay kỳ — kỳ gần nhất                   | Hợp đồng giao ngay kỳ đáo hạn gần nhất trên Binance                   |
| Hợp đồng giao ngay kỳ — kỳ tiếp theo                  | Hợp đồng giao ngay kỳ đáo hạn kỳ tiếp theo trên Binance               |
| Hợp đồng vĩnh viễn tài sản tài chính truyền thống Binance | Hợp đồng vĩnh viễn neo theo tài sản tài chính truyền thống (cổ phiếu, ngoại hối, v.v.) |
