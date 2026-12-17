# ValueScan Monitor Skill 介绍

## 一、ValueScan Monitor Skill 是什么？

**ValueScan Monitor Skill** 是基于 Skills 协议的 AI 智能监控工具，专为 OpenClaw 生态打造。通过将 ValueScan Monitor Skill 添加到您的 AI Agent 技能列表，您的智能体即可便捷订阅 ValueScan Stream 实时推送（大盘分析 / 代币信号），将数据持久化写入本地文件，让您随时掌握市场动态。

**包名**：

`valuescan-monitor-skill`

**安装命令**：

OpenClaw（通过 ClawHub）

```bash
clawhub install valuescan-monitor-skill
```

安装后，您的 OpenClaw Agent 即可通过对话式交互启动和管理后台监控进程。

---

## 二、核心功能模块

### 1. 大盘分析监控
实时订阅 BTC / ETH 的 AI 综合行情分析，辅助判断短期行情走向。

| 功能 | 用途 |
| ---- | ---- |
| **大盘分析监控** | 当日 AI 综合行情分析结果实时推送，追踪主力行为信号。 |

### 2. 代币信号监控
追踪机会信号、风险信号、资金异动信号，实时预警。

| 功能 | 用途 |
| ---- | ---- |
| **机会信号监控** | 追踪具有上涨潜力的代币主力动向信号（吸筹、突破、出逃等）。 |
| **风险信号监控** | 追踪具有下跌风险代币的主力动向信号（派发、破位、反弹等）。 |
| **资金异动监控** | 追踪短线/趋势异动信号（主力入场、抛压等）。 |
| **多币种同时监控** | 支持同时监控多个代币信号，如 BTC、ETH、SOL 等。 |

### 3. 数据持久化
将推送数据自动写入本地文件，方便回溯和分析。

| 功能 | 用途 |
| ---- | ---- |
| **大盘分析文件** | 按日期写入 `大盘分析/大盘分析-YYYY-MM-DD.txt`。 |
| **代币信号文件** | 按日期和代币写入 `代币信号/YYYY-MM-DD/{symbol}.txt`。 |

---

## 三、使用场景示例

| 场景 | 通过 Skill 实现 |
| ---- | -------------- |
| **大盘实时追踪** | 用户说："开始监控大盘分析" → Agent 启动大盘分析监控进程，实时写入本地文件。 |
| **多币种信号监控** | 用户说："帮我同时监控 BTC、ETH 和 SOL 的信号" → Agent 启动多币种信号监控进程。 |
| **查看监控状态** | 用户说："监控现在还在运行吗？" → Agent 检查进程状态并报告。 |
| **停止监控** | 用户说："停止信号监控" → Agent kill 对应进程并清理 PID 文件。 |

---

## 四、安装与使用

### 4.1 安装 Skill
在您的 OpenClaw 环境中执行：
```bash
clawhub install valuescan-monitor-skill
```
安装后，Skill 将自动出现在您的技能列表中。

### 4.2 配置认证
首次使用时，Agent 会引导您配置以下信息：

1. **API Key**（从 [ValueScan 控制台](/agentHub/dev-portal/home) 获取）
2. **Secret Key**
3. **数据输出目录**（如 `/Users/xxx/valuescan-monitor`）

配置信息将写入 `~/.vs-monitor/config.json`。

### 4.3 通过对话管理监控
配置完成后，您即可通过自然语言与 Agent 对话，例如：
- "开始大盘监控"
- "帮我监控 BTC 和 ETH 的信号"
- "同时监控大盘和所有代币信号"
- "停止所有监控"
- "监控现在还在运行吗？"

---

## 五、进程管理

Monitor Skill 通过 PID 文件管理后台进程：

| 模式 | PID 文件 |
| ---- | -------- |
| 大盘分析 | `~/.vs-monitor/market.pid` |
| 代币信号 | `~/.vs-monitor/signal.pid` |

启动监控时，Agent 会自动检查并 kill 旧进程，再启动新进程，确保同一类型只有一个运行实例。

---

## 六、注意事项

- **后台常驻**：监控进程以后台方式运行，Agent 启动后进程独立于对话存在。
- **断线重连**：目前不支持自动重连，断线后需手动重启监控。
- **数据存储**：所有推送数据默认写入本地文件，请注意磁盘空间。
- **点数消耗**：Stream 推送消耗点数，详细计费规则请参考 ValueScan 开放平台文档。

立即安装 ValueScan Monitor Skill，让您的 AI Agent 拥有专业的实时监控能力！
