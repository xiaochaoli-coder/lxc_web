# ValueScan Monitor Skill 介紹

## 一、ValueScan Monitor Skill 是什麼？

**ValueScan Monitor Skill** 是基於 Skills 協定的 AI 智慧監控工具，專為 OpenClaw 生態打造。將 ValueScan Monitor Skill 加入您的 AI Agent 技能清單後，智慧體即可便捷訂閱 ValueScan Stream 即時推播（大盤分析／代幣訊號），將資料持久化寫入本機檔案，讓您隨時掌握市場動態。

**套件名稱**：

`valuescan-monitor-skill`

**安裝指令**：

OpenClaw（透過 ClawHub）

```bash
clawhub install valuescan-monitor-skill
```

安裝後，您的 OpenClaw Agent 即可透過對話式互動啟動與管理背景監控進程。

---

## 二、核心功能模組

### 1. 大盤分析監控
即時訂閱 BTC／ETH 的 AI 綜合行情分析，輔助判斷短期行情走向。

| 功能 | 用途 |
| ---- | ---- |
| **大盤分析監控** | 當日 AI 綜合行情分析結果即時推播，追蹤主力行為訊號。 |

### 2. 代幣訊號監控
追蹤機會訊號、風險訊號、資金異動訊號，即時預警。

| 功能 | 用途 |
| ---- | ---- |
| **機會訊號監控** | 追蹤具有上漲潛力的代幣主力動向訊號（吸籌、突破、出逃等）。 |
| **風險訊號監控** | 追蹤具有下跌風險代幣的主力動向訊號（派發、破位、反彈等）。 |
| **資金異動監控** | 追蹤短線／趨勢異動訊號（主力進場、賣壓等）。 |
| **多幣種同時監控** | 支援同時監控多個代幣訊號，如 BTC、ETH、SOL 等。 |

### 3. 資料持久化
將推播資料自動寫入本機檔案，方便回溯與分析。

| 功能 | 用途 |
| ---- | ---- |
| **大盤分析檔案** | 依日期寫入 `大盘分析/大盘分析-YYYY-MM-DD.txt`。 |
| **代幣訊號檔案** | 依日期與代幣寫入 `代币信号/YYYY-MM-DD/{symbol}.txt`。 |

---

## 三、使用場景範例

| 場景 | 透過 Skill 實現 |
| ---- | -------------- |
| **大盤即時追蹤** | 使用者說：「開始監控大盤分析」→ Agent 啟動大盤分析監控進程，即時寫入本機檔案。 |
| **多幣種訊號監控** | 使用者說：「幫我同時監控 BTC、ETH 和 SOL 的訊號」→ Agent 啟動多幣種訊號監控進程。 |
| **檢視監控狀態** | 使用者說：「監控現在還在執行嗎？」→ Agent 檢查進程狀態並回報。 |
| **停止監控** | 使用者說：「停止訊號監控」→ Agent kill 對應進程並清理 PID 檔案。 |

---

## 四、安裝與使用

### 4.1 安裝 Skill
在您的 OpenClaw 環境中執行：
```bash
clawhub install valuescan-monitor-skill
```
安裝後，Skill 將自動出現在您的技能清單中。

### 4.2 設定認證
首次使用時，Agent 會引導您設定以下資訊：

1. **API Key**（從 [ValueScan 控制台](/agentHub/dev-portal/home) 取得）
2. **Secret Key**
3. **資料輸出目錄**（如 `/Users/xxx/valuescan-monitor`）

設定資訊將寫入 `~/.vs-monitor/config.json`。

### 4.3 透過對話管理監控
設定完成後，您即可透過自然語言與 Agent 對話，例如：
- 「開始大盤監控」
- 「幫我監控 BTC 和 ETH 的訊號」
- 「同時監控大盤和所有代幣訊號」
- 「停止所有監控」
- 「監控現在還在執行嗎？」

---

## 五、進程管理

Monitor Skill 透過 PID 檔案管理背景進程：

| 模式 | PID 檔案 |
| ---- | -------- |
| 大盤分析 | `~/.vs-monitor/market.pid` |
| 代幣訊號 | `~/.vs-monitor/signal.pid` |

啟動監控時，Agent 會自動檢查並 kill 舊進程，再啟動新進程，確保同一類型只有一個執行實例。

---

## 六、注意事項

- **背景常駐**：監控進程以背景方式執行，Agent 啟動後進程獨立於對話存在。
- **斷線重連**：目前不支援自動重連，斷線後需手動重啟監控。
- **資料儲存**：所有推播資料預設寫入本機檔案，請注意磁碟空間。
- **點數消耗**：Stream 推播消耗點數，詳細計費規則請參考 ValueScan 開放平台文件。

立即安裝 ValueScan Monitor Skill，讓您的 AI Agent 擁有專業的即時監控能力！
