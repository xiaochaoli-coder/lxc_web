# **RiskMessageType field reference**

## Enumeration

| Value | Code | Description |
|------------------------------------|----|----------|
| ADD_RISK | 7 | Listed (downside risk) |
| QUIT_RISK | 8 | Tracking ended |
| RISK_DECLINE | 19 | Drawdown take-profit |
| RISK_DRAW_DOWN | 21 | Trailing take-profit |
| RISK_REBOUND | 22 | Rebound after decline |
| RISK_TAKE_PROFIT | 23 | Majority take-profit |
| ADD_TO_RISK | 24 | Listed (downside risk) |
| REDUCED_HOLDINGS_ACCELERATED | 29 | Accelerated position reduction |
| RISK_CAPITAL_PRESERVATION_REMINDER | 31 | Capital preservation |

## Field description

Identifies risk token message types and associated risk signals.

| Risk type | Description |
|----------|-------------------------|
| Listed (downside risk) | Meets downside risk criteria or increased downward pressure |
| Tracking ended | Risk monitoring period ended; signal no longer tracked |
| Drawdown take-profit | Decline reached during tracking with possible rebound |
| Trailing take-profit | Decline reached with rebound or volatility |
| Rebound after decline | Short-term rebound after decline |
| Majority take-profit | Decline reached during tracking with elevated rebound risk |
| Listed (downside risk) | Meets downside risk criteria or increased downward pressure |
| Accelerated position reduction | Sustained outflow with declining price |
| Capital preservation | Possible volatility after decline phase ends |
