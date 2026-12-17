# 大盘分析 WS 推送

> 连接地址：`wss://stream.valuescan.ai/stream/ws/openapi/customers/market`

---

## 一、概述

大盘分析 WS 推送用于持续接收 AI 大盘分析数据。客户端建立 WebSocket 连接并完成鉴权后，**自动订阅全部代币**，无需手动发送订阅消息。

主要特性：

- **连接即订阅**：握手成功即自动接收全部代币的大盘分析数据。
- **无需管理订阅列表**：不支持按代币筛选，简化客户端逻辑。
- **实时推送**：每当新的 AI 分析结果生成时立即推送。
- **断线重连**：连接断开后，客户端重连即可恢复数据接收。

> 说明：推送内容为 AI 实时大盘分析结果，不承诺固定频率。数据由后端 Kafka 事件驱动，有新的分析结果时才会推送。

### 与 SSE 订阅的区别

| 对比项 | 大盘分析 SSE 订阅 | 大盘分析 WS 推送（本接口） |
| ------ | ----------------- | -------------------------- |
| 协议 | SSE（HTTP 长连接） | WebSocket |
| 连接地址 | `/stream/market/analysis/subscribe` | `/stream/ws/openapi/customers/market` |
| 推送数据 | 基础分析字段（signal、price、supports、resistances、klineDiff 等） | 基础字段 + 多周期 K 线（1h/8h/12h）、现货/合约资金流向（1h/8h/12h）、`finalResult` 综合分析 |
| 事件格式 | SSE 事件流（`event:` / `data:`） | JSON 消息（`type:` / `payload:`） |
| 连接限制 | — | 单用户 50 条 WS 连接 |

---

## 二、连接地址

| 环境 | 地址 |
|------|------|
| 预发布（Beta） | `wss://stream-beta.valuescan.ai/stream/ws/openapi/customers/market` |
| 生产（Prod） | `wss://stream.valuescan.ai/stream/ws/openapi/customers/market` |

---

## 三、鉴权方式

大盘分析 WS 在建立连接时完成鉴权，鉴权参数放在 Query String 中。

| 参数 | 类型 | 必需 | 说明 |
|------|------|------|------|
| `apiKey` | string | 是 | ValueScan Access Key |
| `sign` | string | 是 | HMAC-SHA256 签名 |
| `timestamp` | long | 是 | 毫秒级 Unix 时间戳 |
| `nonce` | string | 是 | 随机字符串（防重放） |

**签名算法**：

```
sign = HMAC-SHA256(SK, timestamp毫秒 + nonce)
```

示例：

```python
import hashlib
import hmac
import time
import uuid

AK = "your-access-key"
SK = "your-secret-key"

timestamp = str(int(time.time() * 1000))
nonce = uuid.uuid4().hex
sign = hmac.new(
    SK.encode(),
    (timestamp + nonce).encode(),
    hashlib.sha256,
).hexdigest()
```

---

## 四、点数消耗

- **计费方式**：按用户收费，WS 连接期间，每 1 分钟上报一次计费事件。
- **额度不足处理**：点数不足时，连接将收到标准错误消息并断开。

---

## 五、连接与消息格式

### 1. 连接成功

连接建立并通过鉴权后，会立即自动订阅全部代币，并收到：

```json
{
    "type": "connected"
}
```

> 无需发送 subscribe 消息，连接成功即开始接收数据。

### 2. 心跳

服务端每 20 秒发送一次心跳，维持连接：

```json
{
    "type": "pong"
}
```

客户端也可发送 `{"type":"ping"}` 主动保活。

### 3. 大盘分析推送

```json
{
    "type": "data",
    "payload": {
        "channel": "ai-market",
        "data": {
            "vsTokenId": 1,
            "icon": "https://cdn.valuescan.io/icon/btc.png",
            "symbol": "BTC",
            "price": 87654.32,
            "klineDiff": -0.003,
            "klineDiff1h": 0.012,
            "klineDiff8h": -0.008,
            "klineDiff12h": 0.005,
            "spotInflow1h": 1234567.89,
            "spotInflow8h": 5678901.23,
            "spotInflow12h": 8901234.56,
            "contractInflow1h": 234567.89,
            "contractInflow8h": 678901.23,
            "contractInflow12h": -123456.78,
            "signal": "LONG",
            "supports": [87000.0, 86500.0],
            "resistances": [88000.0, 88500.0],
            "analysis": "📊 BTC 日内主力资金趋势分析...",
            "finalResult": "综合分析：BTC 当前呈现震荡偏多格局...",
            "analysisTime": 1783079800000,
            "verdict": null,
            "verdictDesc": null,
            "h24Summary": {
                "buyCount": 12,
                "sellCount": 5,
                "holdCount": 7,
                "total": 24,
                "buyRatio": 50.0,
                "sellRatio": 20.8,
                "holdRatio": 29.2,
                "conclusion": "LONG_BIASED_SIDEWAYS"
            }
        }
    }
}
```

**`data` 字段说明**：

| 字段 | 类型 | 说明 |
|------|------|------|
| `vsTokenId` | long | 代币 ID |
| `icon` | string | 代币图标 URL |
| `symbol` | string | 代币符号（如 BTC、ETH） |
| `price` | number | 分析时价格 |
| `klineDiff` | number | K 线涨跌幅（小数，如 `-0.003` 表示 `-0.3%`） |
| `klineDiff1h` | number | 1 小时 K 线涨跌幅 |
| `klineDiff8h` | number | 8 小时 K 线涨跌幅 |
| `klineDiff12h` | number | 12 小时 K 线涨跌幅 |
| `spotInflow1h` | number | 现货 1 小时净流入 |
| `spotInflow8h` | number | 现货 8 小时净流入 |
| `spotInflow12h` | number | 现货 12 小时净流入 |
| `contractInflow1h` | number | 合约 1 小时净流入 |
| `contractInflow8h` | number | 合约 8 小时净流入 |
| `contractInflow12h` | number | 合约 12 小时净流入 |
| `signal` | string | AI 综合信号：`LONG`（利多）/ `SHORT`（利空）/ `SIDEWAYS`（震荡） |
| `supports` | array | 支撑位价格列表 |
| `resistances` | array | 压力位价格列表 |
| `analysis` | string | AI 分析结论 |
| `finalResult` | string | 综合分析结果 |
| `analysisTime` | long | 分析时间（毫秒时间戳） |
| `verdict` | null | 兼容保留字段，当前固定返回 `null`，不再赋值 |
| `verdictDesc` | null | 兼容保留字段，当前固定返回 `null`，不再赋值 |
| `h24Summary` | object | 日内信号分布汇总 |
| `h24Summary.buyCount` | integer | 利多次数 |
| `h24Summary.sellCount` | integer | 利空次数 |
| `h24Summary.holdCount` | integer | 震荡次数 |
| `h24Summary.total` | integer | 总计次数 |
| `h24Summary.buyRatio` | number | 利多占比（%） |
| `h24Summary.sellRatio` | number | 利空占比（%） |
| `h24Summary.holdRatio` | number | 震荡占比（%） |
| `h24Summary.conclusion` | string | 日内综合结论 |

### 4. 错误消息

WS 建连后的业务错误使用统一 JSON 消息：

```json
{
    "type": "error",
    "payload": {
        "code": "CONNECTION_LIMIT_EXCEEDED",
        "message": "Connection limit exceeded"
    }
}
```

建连阶段的鉴权错误会以 HTTP 200 返回业务 JSON，响应体中的 `code` 表示实际错误原因。

---

## 六、连接限制

| 限制项 | 上限 | 说明 |
|--------|------|------|
| 单用户 WS 连接数 | 50 条 | 超过限制返回 `CONNECTION_LIMIT_EXCEEDED` 错误并断开 |

---

## 七、错误码

建连阶段鉴权错误：

| code | 说明 |
|------|------|
| `20001` | API Key 缺失 |
| `20002` | API Key 无效、已禁用、已过期或未审核通过 |
| `20010` | 时间戳缺失 |
| `20011` | 时间戳格式错误 |
| `20012` | 时间戳过期 |
| `20020` | 签名缺失 |
| `20021` | 签名验证失败 |
| `40001` | 必填参数缺失 |
| `40002` | 参数格式或取值不合法 |
| `60001` | 触发限流 |
| `70001` | OpenApi 点数不足 |

---

## 八、接入示例

### Python

依赖：

```bash
pip install websockets
```

示例代码：

```python
import asyncio
import hashlib
import hmac
import json
import time
import uuid
import urllib.parse
import websockets

AK = "your-access-key"
SK = "your-secret-key"

HOST = "stream-beta.valuescan.ai"   # 预发布
# HOST = "stream.valuescan.ai"      # 生产

timestamp = str(int(time.time() * 1000))
nonce = uuid.uuid4().hex[:16]
sign = hmac.new(
    SK.encode(),
    (timestamp + nonce).encode(),
    hashlib.sha256,
).hexdigest()

params = urllib.parse.urlencode({
    "apiKey": AK,
    "sign": sign,
    "timestamp": timestamp,
    "nonce": nonce,
})

url = f"wss://{HOST}/stream/ws/openapi/customers/market?{params}"


async def listen():
    async with websockets.connect(url, ping_interval=20) as ws:
        while True:
            message = json.loads(await ws.recv())
            msg_type = message.get("type")

            if msg_type == "connected":
                print("✅ 连接成功，已自动订阅全部代币")
            elif msg_type == "pong":
                print("♥ 心跳")
            elif msg_type == "data":
                payload = message["payload"]
                data = payload["data"]
                print(f"[{data['symbol']}] signal={data['signal']} "
                      f"price={data['price']}")
            elif msg_type == "error":
                print(f"❌ 错误: {message['payload']}")
                break


asyncio.run(listen())
```

### cURL（快速验证）

```bash
python3 -c "
import hashlib, hmac, time, uuid, urllib.parse
SK='your-secret-key'
ts=str(int(time.time()*1000))
nonce=uuid.uuid4().hex[:16]
sign=hmac.new(SK.encode(), (ts+nonce).encode(), hashlib.sha256).hexdigest()
params=urllib.parse.urlencode({'apiKey':'your-access-key','sign':sign,'timestamp':ts,'nonce':nonce})
print(f'websocat wss://stream-beta.valuescan.ai/stream/ws/openapi/customers/market?{params}')
"
```

---

## 九、断线重连建议

WS 连接可能因网络波动、服务维护或点数不足而断开。建议客户端：

1. 监听连接关闭事件。
2. 使用指数退避策略重连，避免短时间高频重试。
3. 重连后重新生成 `timestamp`、`nonce`、`sign`。
4. 重连成功即自动恢复数据接收（无需重新订阅）。

示例重连间隔：`1s` → `2s` → `4s` → `8s`，最大不超过 `60s`。
