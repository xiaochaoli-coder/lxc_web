# **BucketType field reference**

## Enumeration

| Value | Code | Description |
| ------ | ---- | ------ |
| S1 | 1s | 1 second |
| S30 | 30s | 30 seconds |
| M1 | 1m | 1 minute |
| M3 | 3m | 3 minutes |
| M5 | 5m | 5 minutes |
| M15 | 15m | 15 minutes |
| M30 | 30m | 30 minutes |
| H1 | 1h | 1 hour |
| H2 | 2h | 2 hours |
| H4 | 4h | 4 hours |
| H8 | 8h | 8 hours |
| H12 | 12h | 12 hours |
| D1 | 1d | 1 day |
| D3 | 3d | 3 days |
| W1 | 1w | 1 week |
| M_1 | 1_m | 1 month |

## Field description

Represents time period granularity from seconds to months.

| Period | Description |
|----------|------|
| Second (S1, S30) | High-frequency K-line for intraday scalping |
| Minute (M1, M3, M5, M15, M30) | Short-term trends and intraday decisions |
| Hour (H1, H2, H4, H8, H12) | Intraday to short-term trend analysis |
| Day (D1, D3) | Medium-short trend assessment |
| Week (W1) | Medium-term trend analysis |
| Month (M_1) | Long-term trend assessment |
