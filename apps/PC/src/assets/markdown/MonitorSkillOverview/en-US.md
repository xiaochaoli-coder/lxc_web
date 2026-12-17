# ValueScan Monitor Skill Overview

## 1. What is ValueScan Monitor Skill?

**ValueScan Monitor Skill** is an AI monitoring tool built on the Skills protocol, designed for the OpenClaw ecosystem. By adding ValueScan Monitor Skill to your AI agent's skill list, your agent can conveniently subscribe to ValueScan Stream live pushes (market analysis / token signals), persist data to local files, and stay on top of market dynamics at any time.

**Package name**:

`valuescan-monitor-skill`

**Install command**:

OpenClaw (via ClawHub)

```bash
clawhub install valuescan-monitor-skill
```

After installation, your OpenClaw agent can start and manage background monitoring processes through conversational interaction.

---

## 2. Core feature modules

### 1. Market-wide analysis monitoring
Subscribe in real time to AI synthesized market analysis for BTC / ETH to help assess short-term direction.

| Feature | Purpose |
| ---- | ---- |
| **Market-wide analysis monitoring** | Live push of the day's AI synthesized market analysis, tracking smart-money behavior signals. |

### 2. Token signal monitoring
Track opportunity signals, risk signals, and capital flow anomaly signals with real-time alerts.

| Feature | Purpose |
| ---- | ---- |
| **Opportunity signal monitoring** | Track smart-money momentum signals for tokens with upside potential (accumulation, breakout, distribution, etc.). |
| **Risk signal monitoring** | Track smart-money momentum signals for tokens with downside risk (distribution, breakdown, bounce, etc.). |
| **Capital flow anomaly monitoring** | Track short-term / trend anomaly signals (smart-money inflow, selling pressure, etc.). |
| **Multi-token monitoring** | Monitor multiple token signals at once, such as BTC, ETH, SOL, and more. |

### 3. Data persistence
Automatically write pushed data to local files for easy review and analysis.

| Feature | Purpose |
| ---- | ---- |
| **Market analysis files** | Write daily files to `大盘分析/大盘分析-YYYY-MM-DD.txt`. |
| **Token signal files** | Write per-day, per-token files to `代币信号/YYYY-MM-DD/{symbol}.txt`. |

---

## 3. Example use cases

| Scenario | What the Skill does |
| ---- | -------------- |
| **Live market tracking** | User says: "Start monitoring market-wide analysis" → The agent starts the market analysis monitor and writes to local files in real time. |
| **Multi-token signal monitoring** | User says: "Monitor BTC, ETH, and SOL signals for me at the same time" → The agent starts multi-token signal monitoring. |
| **Check monitor status** | User says: "Is monitoring still running?" → The agent checks process status and reports back. |
| **Stop monitoring** | User says: "Stop signal monitoring" → The agent kills the corresponding process and cleans up the PID file. |

---

## 4. Installation and usage

### 4.1 Install the Skill
Run the following in your OpenClaw environment:
```bash
clawhub install valuescan-monitor-skill
```
After installation, the Skill appears in your skill list automatically.

### 4.2 Configure authentication
On first use, the agent will guide you to configure:

1. **API Key** (from the [ValueScan Console](/agentHub/dev-portal/home))
2. **Secret Key**
3. **Data output directory** (e.g. `/Users/xxx/valuescan-monitor`)

Configuration is written to `~/.vs-monitor/config.json`.

### 4.3 Manage monitoring through conversation
After configuration, talk to your agent in natural language, for example:
- "Start market monitoring"
- "Monitor BTC and ETH signals for me"
- "Monitor market-wide analysis and all token signals at the same time"
- "Stop all monitoring"
- "Is monitoring still running?"

---

## 5. Process management

Monitor Skill manages background processes with PID files:

| Mode | PID file |
| ---- | -------- |
| Market-wide analysis | `~/.vs-monitor/market.pid` |
| Token signals | `~/.vs-monitor/signal.pid` |

When monitoring starts, the agent automatically checks for and kills stale processes before starting a new one, ensuring only one instance per monitor type.

---

## 6. Notes

- **Background daemons**: Monitoring runs as background processes that keep running independently of the chat session after the agent starts them.
- **Reconnect**: Automatic reconnect is not supported; restart monitoring manually after a disconnect.
- **Storage**: All pushed data is written to local files by default—watch disk space.
- **Points**: Stream pushes consume points. See the ValueScan open platform documentation for billing details.

Install ValueScan Monitor Skill now and give your AI agent professional real-time monitoring.
