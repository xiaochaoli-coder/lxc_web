# **FundsMovementType field reference**

## Enumeration

| Value | Code | Description |
| --------------------------- | ---- | ---------------- |
| INFLOW_24H | 1 | Short-term move |
| INFLOW_NOT_24H | 2 | Trend move |
| STRANGE_MOVEMENT | 3 | Alpha |
| EXIT | 4 | Tracking ended |
| VOLUME_PRICE_CRITERIA | 5 | FOMO |
| GAINS | 6 | Upside take-profit |
| FOMO_ESCALATION | 7 | High-risk alert |
| PROTECTION | 8 | Capital preservation |
| INFLOW_24H_FIRST | 10 | First short-term move |
| INFLOW_NOT_24H_FIRST | 11 | First trend move |
| STRANGE_MOVEMENT_FIRST | 12 | First Alpha |
| VOLUME_PRICE_CRITERIA_FIRST | 13 | First FOMO |

## Field description

Identifies fund anomaly token message types reflecting capital flows and market signals.

| Anomaly type | Description |
|----------|------|
| Short-term move | Notable inflow/outflow within 24 hours |
| Trend move | Medium/long-term capital flow change outside 24h window |
| Alpha | Abnormal flow; potential arbitrage opportunity |
| Tracking ended | Monitoring period ended |
| FOMO | Price and volume hit thresholds; overheated sentiment |
| Upside take-profit | Target gain reached; consider taking profit |
| High-risk alert | Abnormal volatility or risk; proceed with caution |
| Capital preservation | Possible reversal; protect existing gains |
| First short-term move | First 24h anomaly signal detected |
| First trend move | First medium/long-term flow change detected |
| First Alpha | First abnormal flow opportunity captured |
| First FOMO | First price-volume linkage threshold hit |
