# **ChanceMessageType field reference**

## Enumeration

| Value | Code | Description |
|--------------------------------------|----|--------|
| ESCAPE | 2 | Whale exit |
| INCREASE | 3 | Whale accumulation |
| REDUCE | 4 | Whale reduction |
| ADD_CHANCE | 5 | Whale entry |
| QUIT_CHANCE | 6 | Tracking ended |
| GAINS | 16 | Upside take-profit |
| DRAWDOWN | 17 | Drawdown take-profit |
| QUIT_CHANCE2 | 18 | Tracking ended |
| INCREASE_HOLDINGS_ACCELERATED | 28 | Accelerated active buying |
| CHANCE_CAPITAL_PRESERVATION_REMINDER | 30 | Capital preservation |

## Field description

Identifies opportunity token message types and associated market signals.

| Message type | Description |
|--------|-----------------------|
| Whale exit | Large-scale main-capital outflow; possible downside risk |
| Whale accumulation | Sustained main-capital buying; bullish signal |
| Whale reduction | Gradual main-capital selling; monitor position changes |
| Whale entry | First or significant main-capital buy on opportunity |
| Tracking ended | Monitoring period ended; signal no longer tracked |
| Upside take-profit | Target gain reached; consider taking profit |
| Drawdown take-profit | Price pulled back to alert level; consider take-profit or stop-loss exit |
| Accelerated active buying | Buying strength increased; possible rapid upside |
| Capital preservation | Elevated risk detected; protect existing gains |
