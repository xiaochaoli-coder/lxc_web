# ValueScan MCP 服务文档

## 什么是 MCP 服务

**MCP（Model Context Protocol）** 是一种让 AI 模型动态调用外部工具的标准协议。ValueScan MCP 服务将我们的区块链数据 API 封装为标准化工具，使 Claude、Cursor 等支持 MCP 的 AI 客户端能够直接通过自然语言调用链上数据、资金流向、AI 信号等专业能力。

通过 MCP，您无需编写代码，只需在客户端中添加配置，即可让大模型深度理解并利用 ValueScan 的数据，完成复杂分析任务，例如：

- “根据过去一周 BTC 的资金流向和社媒情绪，写一份短评。”
- “帮我分析 ETH 的持币地址分布和主力成本变化。”
- “最近哪些板块出现资金异动？推荐三个有潜力的代币。”

---

## 快速开始

### 1. 获取 API 密钥

登录 [ValueScan 控制台](/agentHub/dev-portal/home)，在“应用管理”中创建应用，获取：
- `X-API-KEY`：您的身份标识
- `X-SECRET-KEY`：签名密钥（仅用于本地，请勿泄露）

### 2. 配置 MCP 客户端

在支持 MCP 的客户端（如 Claude Desktop、Cursor 等）中，找到 MCP 配置文件，添加以下配置：

```json
{
  "mcpServers": {
    "valuescan": {
      "url": "https://mcp.valuescan.ai/mcp/sse",
      "headers": {
        "X-API-KEY": "您的API Key",
        "X-SECRET-KEY": "您的Secret Key"
      }
    }
  }
}
```

### 3. 重启客户端

保存配置后，重启客户端，即可在对话中调用 ValueScan 数据工具。

---

## 使用示例

配置完成后，您可以直接用自然语言与 AI 对话，例如：

| 用户输入                            | MCP 调用的工具              | 返回内容              |
| ----------------------------------- | --------------------------- | --------------------- |
| “BTC 现在的价格是多少？”            | `get_ticker`                | 实时价格、涨跌幅      |
| “ETH 今天的主力资金流入多少？”      | `get_real_time_funds`       | 主力净流入金额及走势  |
| “最近有哪些代币出现资金异动？”      | `get_funds_anomaly_list`    | 异动代币列表及信号    |
| “分析一下这个地址的持仓趋势：0x...” | `get_address_holding_trend` | 地址持仓变化曲线      |
| “当前市场有什么机会代币？”          | `get_opportunity_list`      | AI 识别的上涨潜力代币 |

---

## 可用工具列表

ValueScan MCP 服务提供以下数据工具（持续扩展中）：

| 分类         | 工具名称                  | 功能描述                       |
| ------------ | ------------------------- | ------------------------------ |
| **基础数据** | `get_token_list`          | 代币列表，获取 vsTokenId       |
|              | `get_token_detail`        | 代币详情（价格、市值、涨跌幅） |
|              | `get_kline`               | 多周期 K 线数据                |
| **资金数据** | `get_real_time_funds`     | 实时主力资金流向               |
|              | `get_funds_snapshot`      | 近 100 天资金积累趋势          |
|              | `get_funds_ratio`         | 资金市值比（资金流入强度）     |
|              | `get_sector_funds`        | 板块资金列表                   |
|              | `get_sector_token_funds`  | 板块内代币资金明细             |
|              | `get_funds_anomaly_list`  | 资金异动代币列表               |
| **AI 智选**  | `get_opportunity_list`    | 机会代币列表                   |
|              | `get_opportunity_message` | 机会代币实时信号               |
|              | `get_risk_list`           | 风险代币列表                   |
|              | `get_risk_message`        | 风险代币实时信号               |
|              | `get_anomaly_message`     | 资金异动实时消息               |
|              | `ai_token_analyse_result_list` | 大盘解析历史（已废弃，2026-06-01 起停止服务，请迁移至 get_market_analysis_list）|
|              | `get_market_analysis_list` | 大盘解析列表（按代币 ID 查询，支持时间范围，最多 2000 条）|
| **链上数据** | `get_token_flow`          | 代币流向（链上与交易所交互）   |
|              | `get_main_cost`           | 主力持仓成本                   |
|              | `get_holder_address`      | 持币地址列表及分布             |
|              | `get_balance_trend`       | 指定地址余额变化趋势           |
|              | `get_profit_trend`        | 指定地址盈亏趋势               |
|              | `get_holding_trend`       | 指定地址持仓成本变化           |
|              | `get_tx_count_trend`      | 指定地址交易活跃度             |
|              | `get_whale_transaction`   | 大额交易监控                   |
| **市场指标** | `get_price_index`         | BTC/ETH 趋势指标               |
|              | `get_support_resistance`  | 压力支撑位计算                 |
|              | `get_sentiment`           | 社媒情绪指数                   |

---

## 注意事项

- **认证要求**：MCP 服务需要您提供有效的 `X-API-KEY` 和 `X-SECRET-KEY`，否则无法调用。请确保密钥正确且未过期。
- **积分消耗**：每次工具调用均会消耗您账户中的积分（与 API 调用一致），详细计费规则请参考 [ValueScan 开放平台文档]。
- **数据实时性**：所有数据均来自交易所和链上实时抓取，延迟通常在秒级以内。

---

## 技术支持

如在使用过程中遇到任何问题，欢迎通过以下渠道联系我们：

- 官方文档：[https://claw.valuescan.io](https://claw.valuescan.io)
- 技术支持邮箱：support@valuescan.io

立即配置 MCP，让您的 AI 模型拥有专业的数据能力！