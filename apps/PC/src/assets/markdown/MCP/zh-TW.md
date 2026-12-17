# ValueScan MCP 服務文檔

## 什麼是 MCP 服務

**MCP（Model Context Protocol）** 是一種讓 AI 模型動態調用外部工具的標準協議。ValueScan MCP 服務將我們的區塊鏈數據 API 封裝為標準化工具，使 Claude、Cursor 等支援 MCP 的 AI 客戶端能夠直接透過自然語言調用鏈上數據、資金流向、AI 信號等專業能力。

透過 MCP，您無需編寫程式碼，只需在客戶端中加入設定，即可讓大模型深度理解並利用 ValueScan 的數據，完成複雜分析任務，例如：

- 「根據過去一週 BTC 的資金流向和社媒情緒，寫一份短評。」
- 「幫我分析 ETH 的持幣地址分佈和主力成本變化。」
- 「最近哪些板塊出現資金異動？推薦三個有潛力的代幣。」

---

## 快速開始

### 1. 獲取 API 密鑰

登入 [ValueScan 控制台](/agentHub/dev-portal/home)，在「應用管理」中建立應用，獲取：
- `X-API-KEY`：您的身份標識
- `X-SECRET-KEY`：簽名密鑰（僅用於本機，請勿洩露）

### 2. 設定 MCP 客戶端

在支援 MCP 的客戶端（如 Claude Desktop、Cursor 等）中，找到 MCP 設定檔，加入以下設定：

```json
{
  "mcpServers": {
    "valuescan": {
      "url": "https://mcp.valuescan.ai/mcp/sse",
      "headers": {
        "X-API-KEY": "您的 API Key",
        "X-SECRET-KEY": "您的 Secret Key"
      }
    }
  }
}
```

### 3. 重啟客戶端

儲存設定後，重啟客戶端，即可在對話中調用 ValueScan 數據工具。

---

## 使用範例

設定完成後，您可以直接用自然語言與 AI 對話，例如：

| 用戶輸入                            | MCP 調用的工具              | 返回內容              |
| ----------------------------------- | --------------------------- | --------------------- |
| 「BTC 現在的價格是多少？」            | `get_ticker`                | 實時價格、漲跌幅      |
| 「ETH 今天的主力資金流入多少？」      | `get_real_time_funds`       | 主力淨流入金額及走勢  |
| 「最近有哪些代幣出現資金異動？」      | `get_funds_anomaly_list`    | 異動代幣列表及信號    |
| 「分析一下這個地址的持倉趨勢：0x...」 | `get_address_holding_trend` | 地址持倉變化曲線      |
| 「當前市場有什麼機會代幣？」          | `get_opportunity_list`      | AI 識別的上漲潛力代幣 |

---

## 可用工具列表

ValueScan MCP 服務提供以下數據工具（持續擴展中）：

| 分類         | 工具名稱                  | 功能描述                       |
| ------------ | ------------------------- | ------------------------------ |
| **基礎數據** | `get_token_list`          | 代幣列表，獲取 vsTokenId       |
|              | `get_token_detail`        | 代幣詳情（價格、市值、漲跌幅） |
|              | `get_kline`               | 多週期 K 線數據                |
| **資金數據** | `get_real_time_funds`     | 實時主力資金流向               |
|              | `get_funds_snapshot`      | 近 100 天資金積累趨勢          |
|              | `get_funds_ratio`         | 資金市值比（資金流入強度）     |
|              | `get_sector_funds`        | 板塊資金列表                   |
|              | `get_sector_token_funds`  | 板塊內代幣資金明細             |
|              | `get_funds_anomaly_list`  | 資金異動代幣列表               |
| **AI 智選**  | `get_opportunity_list`    | 機會代幣列表                   |
|              | `get_opportunity_message` | 機會代幣實時信號               |
|              | `get_risk_list`           | 風險代幣列表                   |
|              | `get_risk_message`        | 風險代幣實時信號               |
|              | `get_anomaly_message`     | 資金異動實時消息               |
|              | `ai_token_analyse_result_list` | 大盤解析歷史（已廢棄，2026-06-01 起停止服務，請遷移至 get_market_analysis_list）|
|              | `get_market_analysis_list` | 大盤解析列表（按代幣 ID 查詢，支援時間範圍，最多 2000 條）|
| **鏈上數據** | `get_token_flow`          | 代幣流向（鏈上與交易所交互）   |
|              | `get_main_cost`           | 主力持倉成本                   |
|              | `get_holder_address`      | 持幣地址列表及分佈             |
|              | `get_balance_trend`       | 指定地址餘額變化趨勢           |
|              | `get_profit_trend`        | 指定地址盈虧趨勢               |
|              | `get_holding_trend`       | 指定地址持倉成本變化           |
|              | `get_tx_count_trend`      | 指定地址交易活躍度             |
|              | `get_whale_transaction`   | 大額交易監控                   |
| **市場指標** | `get_price_index`         | BTC/ETH 趨勢指標               |
|              | `get_support_resistance`  | 壓力支撐位計算                 |
|              | `get_sentiment`           | 社媒情緒指數                   |

---

## 注意事項

- **認證要求**：MCP 服務需要您提供有效的 `X-API-KEY` 和 `X-SECRET-KEY`，否則無法調用。請確保密鑰正確且未過期。
- **積分消耗**：每次工具調用均會消耗您帳戶中的積分（與 API 調用一致），詳細計費規則請參考 [ValueScan 開放平台文檔]。
- **數據實時性**：所有數據均來自交易所和鏈上實時抓取，延遲通常在秒級以內。

---

## 技術支援

如在使用過程中遇到任何問題，歡迎透過以下渠道聯絡我們：

- 官方文檔：[https://claw.valuescan.io](https://claw.valuescan.io)
- 技術支援郵箱：support@valuescan.io

立即配置 MCP，讓您的 AI 模型擁有專業的數據能力！
