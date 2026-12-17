# **KlineType field reference**

## Enumeration

| Value | Code | Description |
| ---------------------------------- | ---- | ------------------------ |
| CMC | 00 | CMC exchange |
| BINANCE_SPOT | 01 | Binance spot |
| BINANCE_CONTRACT | 02 | Binance perpetual futures |
| BINANCE_CONTRACT_CURRENT | 03 | Binance current-quarter delivery |
| BINANCE_CONTRACT_NEXT | 04 | Binance next-quarter delivery |
| BINANCE_CONTRACT_TRADIFI_PERPETUAL | 05 | Binance TradFi perpetual |

## Field description

Identifies the exchange source of K-line data.

| Market type | Description |
|----------|------|
| CMC exchange | CoinMarketCap aggregated reference pricing |
| Binance spot | Binance spot market data |
| Binance perpetual futures | Binance perpetual contracts for leveraged trading |
| Binance current-quarter delivery | Nearest quarterly delivery contract |
| Binance next-quarter delivery | Next quarterly delivery contract |
| Binance TradFi perpetual | Perpetuals pegged to traditional assets (stocks, FX, etc.) |
