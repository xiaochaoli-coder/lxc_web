# ValueScan Data Skill Introduction

## I. What is ValueScan Data Skill?

**ValueScan Data Skill** is an AI toolkit built on the Skills protocol, created for the OpenClaw ecosystem. By adding ValueScan Data Skill to your AI agent's skill list, your agent can conveniently access all-around blockchain data and AI tracking signals from the ValueScan platform, enabling natural language-driven on-chain analysis, fund monitoring, market judgment, and other advanced features.



### Package name

`valuescan-data-skill`

### Install command

OpenClaw (via ClawHub)

```bash
clawdhub install valuescan-data-skill
```

### Other ways to install

1. [ClawHub](https://clawhub.ai/valuescan-io/valuescan-skill) download and install

   > Note: Because of a bug in ClawHub (acknowledged by the ClawHub team), you currently need to download the Skill locally and submit the package to your agent for installation.

2. [Direct download](https://wry-manatee-359.convex.site/api/v1/download?slug=valuescan-skill) of the install package; after the download finishes, hand the package to your agent to install

After installation, your OpenClaw agent can call ValueScan's data capabilities through conversational interaction.

---



## II. Core feature modules

### 1. Basic data
| API | Description |
| ---------------- | ------------------------------------------------- |
| **Token list** | Search tokens and obtain base identifiers such as `vsTokenId`. |
| **Token basic info** | Get live price, market cap, `coinKey`, and other detailed token data. |
| **K-line data** | Query K-line data across multiple time windows for technical analysis. |

### 2. AI selection
Synthesize multiple dimensions of data, track opportunities and risks in the current market, monitor smart money in real time, and output supporting signals for judgment.

| API | Description |
| ---------------- | ------------------------------------------------------ |
| **Opportunity token list** | Track tokens with upside potential in the current market. |
| **Opportunity token messages** | Real-time smart-money signals for upside candidates (e.g. accumulation, breakout, distribution). |
| **Risk token list** | Tokens showing downside risk in the current market. |
| **Risk token messages** | Real-time smart-money signals for risky tokens (e.g. distribution, breakdown, dead-cat bounce). |
| **Abnormal fund flow list** | Tokens with active capital and short-term trading potential in rising or choppy markets. |
| **Abnormal fund flow messages** | Real-time short-term or trend signals (e.g. smart money in, sell pressure). |

### 3. CEX main fund monitoring
Monitor centralized exchange (spot and futures) fund flows to track smart-money activity.

| API | Description |
| ---------------- | ----------------------------------------------- |
| **Real-time fund accumulation** | Intraday fund changes reflecting real-time inflows and outflows. |
| **Fund snapshot** | Fund accumulation trend over the last 100 days for mid- to long-term fund analysis. |
| **Fund-to-market-cap ratio** | Assesses fund inflow strength and capital vs. market cap fit. |
| **Sector fund list** | Rotational sector fund flow to spot hot themes quickly. |
| **Sector token funds** | Real-time fund accumulation for leading tokens in a sector. |

### 4. On-chain main fund monitoring
Monitor exchange deposits and withdrawals and changes in on-chain whale cost basis to support main-player tracking.

| API | Description |
| -------------------- | --------------------------------------------- |
| **Token flow** | On-chain vs. exchange fund interaction (deposit and withdrawal data). |
| **Main cost change trend** | Average whale cost analysis to spot accumulation or distribution. |

### 5. Market metrics
ValueScan proprietary indicators with strong reference value at key levels.

| API | Description |
| ---------------- | --------------------------------------------- |
| **Smart money behavior** | BTC/ETH trend context and main buy/sell behavior signals. |
| **Support and resistance** | Key price levels (support / resistance) to support trading decisions. |
| **Social sentiment** | Bull/bear sentiment from social media heat and sentiment index. |

### 6. Large on-chain transfers
Real-time large on-chain whale transfer monitoring and fast alerts.

| API | Description |
| ------------ | ---------------------------- |
| **Large transactions** | Whale transfer monitoring across multiple chains. |

### 7. On-chain holding address data
In-depth token holding distribution and address behavior.

| API | Description |
| ---------------- | ---------------------------------------- |
| **Holding addresses** | Chip concentration: address counts and position distribution. |
| **Balance trend** | Position history for a given address. |
| **P&L trend** | Return profile for a given address (profit and loss). |
| **Holding cost trend** | Cost basis and average price changes for a given address. |
| **Trading activity trend** | Activity for a given address (transfer count and frequency). |

---

## III. Example use cases

| Scenario | What the Skill does |
| -------------- | ------------------------------------------------------------ |
| **Market alerts** | User: "Which coins have had abnormal main flows lately?" — The Skill calls `资金异动列表` and returns results. |
| **On-chain monitoring** | User: "Notify me when ETH has a single transfer over 1,000 ETH." — The Skill calls `大额交易` for live monitoring. |
| **Investment decisions** | User: "Where are BTC's support and resistance now?" — The Skill calls `压力支撑位` and returns the data. |
| **Fund flow analysis** | User: "How did capital flow in the AI sector over the last week?" — The Skill calls `板块资金列表` for rotation data. |
| **Address analysis** | User gives an address: "Analyze the cost change for this address." — The Skill calls `持仓成本趋势` and returns the cost curve. |

---

## IV. Installation and usage

### 4.1 Install the Skill
In your OpenClaw environment, run:
```bash
clawdhub install valuescan-data-skill
```
After installation, the Skill appears in your skills list automatically.

### 4.2 Authentication (optional)
To call ValueScan APIs, configure an API key (get it in the [ValueScan console](/agentHub/dev-portal/home)). We recommend adding the following environment variables to your OpenClaw runtime:
```bash
export VS_OPEN_API_KEY="Your API key"
export VS_OPEN_SECRET_KEY="Your secret key"
export VS_OPEN_API_BASE_URL="https://api.valuescan.io/api/open/v1"
```
If you skip this, the Skill uses a built-in public key with a low rate limit, suitable for light try-outs only.

### 4.3 Use it in chat
After configuration, you can talk to the agent in natural language, for example:
- "Look up the live market for BTC."
- "Which tokens have had abnormal fund flows recently?"
- "Analyze the holding cost trend for this address: 0x..."

---

## V. Notes

- **Data freshness**: ValueScan data is pulled in real time from exchanges and the chain, with delay typically under one second.
- **Rate limits**: We recommend using your own API key in production.
- **Points**: Each Skill call maps to an API request and consumes ValueScan account points. See the ValueScan open platform documentation for full billing details.

Install ValueScan Data Skill now to give your AI agent professional on-chain data analytics.
