# ValueScan MCP Service Documentation

## What is the MCP service

**MCP (Model Context Protocol)** is a standard protocol that lets AI models dynamically call external tools. The ValueScan MCP service wraps our blockchain data APIs as standardized tools, so MCP-capable clients such as Claude and Cursor can use natural language to access on-chain data, fund flows, AI signals, and other professional capabilities.

With MCP, you do not need to write code—just add configuration in your client so your model can deeply understand and use ValueScan data for complex analyses, for example:

- “Based on BTC’s fund flows and social sentiment over the past week, write a short commentary.”
- “Help me analyze ETH holder distribution and main-position cost changes.”
- “Which sectors have seen unusual fund activity recently? Recommend three promising tokens.”

---

## Quick start

### 1. Get API keys

Log in to the [ValueScan Developer Portal](/agentHub/dev-portal/home), create an application under “Application management”, and obtain:
- `X-API-KEY`: Your identity identifier
- `X-SECRET-KEY`: Signing secret (for local use only—do not expose)

### 2. Configure the MCP client

In an MCP-capable client (e.g. Claude Desktop, Cursor), open the MCP configuration file and add:

```json
{
  "mcpServers": {
    "valuescan": {
      "url": "https://mcp.valuescan.ai/mcp/sse",
      "headers": {
        "X-API-KEY": "Your API Key",
        "X-SECRET-KEY": "Your Secret Key"
      }
    }
  }
}
```

### 3. Restart the client

After saving, restart the client to call ValueScan data tools in conversations.

---

## Usage examples

Once configured, you can chat with the AI in natural language, for example:

| User input                                           | MCP tool invoked            | Returned content       |
| ----------------------------------- | --------------------------- | --------------------- |
| “What is BTC’s price right now?”                     | `get_ticker`                | Live price, change     |
| “How much main fund inflow did ETH have today?”      | `get_real_time_funds`       | Main net inflow, trend |
| “Which tokens have had unusual fund activity lately?” | `get_funds_anomaly_list`   | Anomaly list, signals  |
| “Analyze holding trends for this address: 0x...”   | `get_address_holding_trend` | Holding change curve   |
| “What opportunity tokens are there in the market?”   | `get_opportunity_list`      | AI-identified upside tokens |

---

## Available tools

The ValueScan MCP service provides the following data tools (continuously expanding):

| Category     | Tool name                 | Description                    |
| ------------ | ------------------------- | ------------------------------ |
| **Basic data**    | `get_token_list`          | Token list, get vsTokenId      |
|              | `get_token_detail`        | Token detail (price, mcap, change) |
|              | `get_kline`               | Multi-timeframe K-line data    |
| **Fund data**     | `get_real_time_funds`     | Real-time main fund flow       |
|              | `get_funds_snapshot`      | ~100-day fund accumulation trend |
|              | `get_funds_ratio`         | Fund-to-mcap ratio (inflow strength) |
|              | `get_sector_funds`        | Sector fund list               |
|              | `get_sector_token_funds`  | Token-level fund detail in sector |
|              | `get_funds_anomaly_list`  | Tokens with unusual fund activity |
| **AI picks**      | `get_opportunity_list`    | Opportunity token list         |
|              | `get_opportunity_message` | Real-time opportunity signals  |
|              | `get_risk_list`           | Risk token list                |
|              | `get_risk_message`        | Real-time risk signals         |
|              | `get_anomaly_message`     | Real-time unusual fund messages |
|              | `ai_token_analyse_result_list` | Broad market analysis history (deprecated; service ends on 2026-06-01. Please migrate to get_market_analysis_list) |
|              | `get_market_analysis_list` | Market analysis list (query by token ID, supports time range, up to 2000 records) |
| **On-chain data** | `get_token_flow`          | Token flow (on-chain ↔ exchanges) |
|              | `get_main_cost`           | Main-position cost             |
|              | `get_holder_address`      | Holder list and distribution   |
|              | `get_balance_trend`       | Balance trend for an address   |
|              | `get_profit_trend`        | P&L trend for an address       |
|              | `get_holding_trend`       | Holding cost change for an address |
|              | `get_tx_count_trend`      | Trading activity for an address |
|              | `get_whale_transaction`   | Large trade monitoring         |
| **Market indicators** | `get_price_index`     | BTC/ETH trend indicators       |
|              | `get_support_resistance`  | Support/resistance levels      |
|              | `get_sentiment`           | Social sentiment index         |

---

## Notes

- **Authentication**: The MCP service requires valid `X-API-KEY` and `X-SECRET-KEY`; otherwise calls will fail. Ensure keys are correct and not expired.
- **Credit consumption**: Each tool call consumes credits in your account (same as API usage). See [ValueScan open platform documentation] for billing rules.
- **Data freshness**: All data is fetched in real time from exchanges and on-chain; latency is typically within seconds.

---

## Technical support

If you have any questions while using the service, contact us via:

- Documentation: [https://claw.valuescan.io](https://claw.valuescan.io)
- Support email: support@valuescan.io

Set up MCP now and give your AI professional data capabilities!
