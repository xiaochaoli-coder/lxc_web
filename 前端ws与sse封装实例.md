# 前端 WebSocket 与 SSE 指南

> **先懂协议，再谈封装。**  
> 本文前半是 WS / SSE 基础知识与选型；后半是通用封装思路和常见坑（鉴权头、半包、重连、心跳等）。完整业务实现以仓库代码为准，文末只说明 Valulu 如何在通用层之上做变通。

---

## 一、基础知识

HTTP 默认是 **请求 → 响应 → 连接结束**。页面要持续拿服务端数据时，轮询会浪费请求、延迟高。于是有两条主流「服务端主动推」的路：

| | SSE（Server-Sent Events） | WebSocket |
|--|---------------------------|-----------|
| 本质 | **还是 HTTP**：一次长响应，不断往同一个 body 里写事件 | **协议升级**：握手后不再是 HTTP，而是独立帧通道 |
| 方向 | 服务端 → 客户端（单向） | 全双工 |
| 浏览器 API | `EventSource` 或 `fetch` + `ReadableStream` | `WebSocket` |
| 数据格式 | `text/event-stream` 文本帧 | 文本或二进制帧 |
| 典型场景 | AI 流式回答、进度、通知、日志尾随 | 聊天、行情、协同编辑、需要客户端主动发指令 |

二者都能「实时」，差的是 **要不要上行、要不要自定义握手、要不要二进制**。

### 1.1 SSE 是什么

SSE 是浏览器标准：客户端发起普通 HTTP 请求，服务端返回：

```http
HTTP/1.1 200 OK
Content-Type: text/event-stream
Cache-Control: no-cache
Connection: keep-alive
```

然后 **不结束这次响应**，按 W3C 格式一块块往下写。客户端按空行切成事件。

**一帧长什么样：**

```text
: 这是 comment，客户端应忽略（常用来保活）

id: 42
event: message
data: 第一行
data: 第二行

← 空行 = 事件结束；多行 data 用 \n 拼回
```

| 字段 | 含义 |
|------|------|
| `data:` | 载荷；可多行 |
| `event:` | 事件名，缺省为 `message` |
| `id:` | 事件 id；原生 `EventSource` 重连时会带 `Last-Event-ID` |
| `retry:` | 建议重连间隔（毫秒），只有 `EventSource` 会认 |
| `:` 开头 | 注释 / 心跳，不进入 `onmessage` |

它走 HTTP，所以能复用 Cookie、网关鉴权、HTTP/2 多路复用；反向代理、CDN、超时策略也跟普通接口同一套，**但要关掉响应缓冲**，否则前端会「半天不出字」。

### 1.2 原生 `EventSource` 能做什么、不能做什么

```js
const es = new EventSource('/api/stream', { withCredentials: true })
es.onmessage = (e) => console.log(e.data)      // event 缺省为 message
es.addEventListener('done', (e) => { /* 具名事件 */ })
es.onerror = () => { /* 断线后浏览器会自己重连 */ }
es.close()
```

**能：** GET、自动重连、`Last-Event-ID`、Cookie（`withCredentials`）、具名事件。

**不能（这是封装时最大的坑）：**

1. **不能自定义请求头**（没有 `headers` 选项）→ `Authorization` / `jwt-token` 带不上去  
2. **只能 GET**，不能 POST body  
3. **不能取消「这一次读取」以外的细粒度控制**（只能 `close()` 整条连接）  
4. 跨域时是 CORS 请求，服务端要正确回 `Access-Control-Allow-Origin`；带 Cookie 时 Origin 不能是 `*`

所以：**公开、只读、靠 Cookie 鉴权的通知流**，用 `EventSource` 最省事。  
**要带 Token 头、要 POST 问题、要手动 abort 单次 AI 生成**，不要用它，改用 `fetch` 读流（见 §3.2）。

### 1.3 WebSocket 是什么

WebSocket（RFC 6455）先发一次 **HTTP 升级握手**，成功后这条 TCP/TLS 连接改走 WS 帧：

```http
GET /ws HTTP/1.1
Upgrade: websocket
Connection: Upgrade
Sec-WebSocket-Key: ...
Sec-WebSocket-Version: 13

HTTP/1.1 101 Switching Protocols
Upgrade: websocket
Sec-WebSocket-Accept: ...
```

之后双方随时互发文本/二进制帧，直到某一方 `close`。它不再是「一个 HTTP 响应」，网关超时、缓冲、鉴权中间件的行为也和普通接口不同。

```js
const ws = new WebSocket('wss://example.com/ws?token=...')
ws.onopen = () => ws.send(JSON.stringify({ type: 'subscribe', id: 'btc' }))
ws.onmessage = (e) => console.log(e.data)
ws.close() // 1000 正常关闭
```

`readyState`：`CONNECTING(0)` → `OPEN(1)` → `CLOSING(2)` → `CLOSED(3)`。  
业务里不要只看 `onopen`：很多后端还要再等一帧 `{ type: "connected" }` 才允许 subscribe（传输通 ≠ 协议通）。

**浏览器 `WebSocket` 同样几乎不能自定义握手头。** Token 常见三种放法：query、Cookie、连上后的第一帧鉴权。见 §4.2。

JS 也 **碰不到协议层 ping/pong 控制帧**，心跳要在应用层自己做（`{"type":"ping"}` / 服务端 `heartbeat` → 客户端回 `pong`）。

### 1.4 和轮询、HTTP/2、代理的关系

| 方案 | 延迟 | 连接占用 | 适用 |
|------|------|----------|------|
| 短轮询 | 差 | 请求多 | 几乎不再用 |
| 长轮询 | 一般 | 每次结束要再开 | 老系统兼容 |
| SSE | 好 | 一条 HTTP 长响应 | 单向流 |
| WebSocket | 好 | 一条升级后的长连接 | 双向 |

- **HTTP/1.1**：同域并发连接有限（常约 6 条）。多个 SSE 会占满，别的接口被堵。WS 也占连接，但通常一条多路复用业务频道。  
- **HTTP/2**：SSE 更划算（多路复用同一 TCP）；WS 仍是独立流。  
- **Nginx / 网关**：SSE 必须 `proxy_buffering off`（或 `X-Accel-Buffering: no`），否则会攒一块才 flush。还要放大 `proxy_read_timeout`，避免空闲被掐。  
- **负载均衡**：长连接要会话保持（sticky）或把状态放到 Redis；重连后可能打到另一台机器，订阅要能恢复。

### 1.5 选型（面试 / 落地同一套）

```text
只要服务端持续推、客户端偶尔点「停止」
  → SSE（AI 回答、导出进度、通知）

客户端也要频繁发（订阅、撤单、输入中）
  → WebSocket

既要推流又要带 Authorization / POST JSON
  → SSE + fetch 读流，不要 EventSource

二进制、超高频行情、要多路复用一条连接
  → WebSocket（或专用协议）
```

**经验法则：**

1. **只下行 + 要自定义 Header / POST** → `fetch` 读 SSE  
2. **要双向、频道订阅** → WebSocket  
3. **重连跟业务绑**：单次任务流「用完即止」；行情适合自动重连；连接数敏感要能「超限停重连」

---

## 二、封装怎么分层

不要做成「一个 800 行 Hook 里又连又解析又 toast」。无论 SSE 还是 WS，都拆三层：

```text
┌─────────────────────────────────────┐
│  业务 Hook / Store（状态机、UI）     │  ← 可变
├─────────────────────────────────────┤
│  协议适配（事件名、subscribe 帧）    │  ← 跟后端契约
├─────────────────────────────────────┤
│  传输层（连接、读写、abort、重连）    │  ← 尽量通用
└─────────────────────────────────────┘
```

- 传输层：怎么连上、怎么读字节、怎么断  
- 协议层：这帧叫什么、心跳怎么回  
- 业务层：拼到哪个气泡、要不要升级弹窗、何时重试  

换后端协议只改中间层；换 UI 不碰解析器。

---

## 三、SSE：通用方案与注意点

### 3.1 两条实现路径

| | `EventSource` | `fetch` + `ReadableStream` |
|--|---------------|------------------------------|
| Header | **不能自定义** | 可以 |
| 方法 | 仅 GET | GET / POST 都行 |
| 取消 | `close()` | `AbortController` |
| 自动重连 | 浏览器自带 | **要自己做** |
| `Last-Event-ID` | 自动带 | 要自己记、下次请求自己带 |
| 适用 | Cookie 鉴权的只读推送 | **业务默认选这个** |

VueUse 的 `useEventSource` 包的是原生 `EventSource`，**一样带不了自定义头**。需要 Token 头时不要用它。

### 3.2 常见问题：SSE 如何携带请求头？

这是落地最高频的问题。原生 API 做不到，通用方案只有下面几条，按推荐顺序选：

**方案 A（推荐）：`fetch` 读 `response.body`**

```ts
const controller = new AbortController()

const response = await fetch(url, {
  method: 'POST', // 需要 body 就 POST；只要头也可以 GET
  headers: {
    Accept: 'text/event-stream',
    Authorization: `Bearer ${token}`,
    'jwt-token': token,          // 后端叫什么就带什么
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({ question }),
  signal: controller.signal
})

const reader = response.body!.getReader()
const decoder = new TextDecoder()
// 循环 reader.read() → 按 SSE 规则拆帧（见 3.3）

// 用户点「停止生成」
controller.abort()
```

要点：

- `Accept: text/event-stream` 让网关/后端走流式分支  
- Token、租户、语言等 **普通 HTTP 头都能带**，和 axios 没有本质区别  
- `credentials: 'include'` 若还要 Cookie，跨域时后端 CORS 必须允许该头且 Origin 不能为 `*`  
- 自建客户端 **不会**自动重连，单次 AI 流正好；长订阅要自己补退避（见 3.5）

**方案 B：Token 放 query**（`EventSource('/stream?token=')`）

能用原生自动重连，但 token 进 URL：访问日志、Nginx access、Referer、浏览器历史都会留下。只适合短时 ticket，不适合长期 jwt。

**方案 C：先 HTTP 换 ticket，再用 `EventSource`**

```text
POST /api/stream-ticket   （可带任意 Header）
  → { ticket, expireAt }
GET  /api/stream?ticket=  （EventSource）
```

ticket 一次性、短 TTL。适合「必须用 EventSource / 某网关只认 query」的环境。

**方案 D：只靠 Cookie**

`new EventSource(url, { withCredentials: true })`。要 SameSite、CSRF、HttpOnly 一起设计。纯 SPA + Bearer 体系通常走方案 A，而不是突然改成 Cookie。

**不要做的：** 以为 `EventSource` 能传入 axios 拦截器里的头；或把 `fetch` 的流交给 `EventSource` 解析——两者不是一条管线。

### 3.3 常见问题：半包、粘包、乱码、注释帧

TCP/HTTP 给你的是字节块，不是「一个事件一块」。通用解析必须：

1. **按行缓冲**：用 `\n` 切，最后半行留到下一块再拼  
2. 兼容 `\r\n`（把行尾 `\r` 去掉）  
3. **`TextDecoder(..., { stream: true })`**：避免 UTF-8 汉字被截断成 `�`  
4. `:` 开头的行直接跳过（保活 comment）  
5. 连续 `data:` 用 `\n` 拼成一条  
6. 流正常结束时把「没以空行收尾」的最后一帧也 flush 掉  

没有行缓冲，UI 上就会出现偶发缺字、JSON 解析失败、两个事件粘成一条。

### 3.4 常见问题：怎么停、怎么区分错误

| 情况 | 做法 |
|------|------|
| 用户停止生成 | `AbortController.abort()`，catch 里认 `AbortError`，**不要当失败 toast** |
| HTTP 4xx/5xx | 先读 status；有的后端会给 JSON 错误体 |
| **200 + `application/json`** | 权限/次数不足常见这种短路，**绝不能当 SSE 解析**，先看 `Content-Type` |
| 流里的 `event: error` | 业务失败；默认 **不要**自动重连 |
| 网线断开 / 读流出错 | 网络失败，长订阅才退避重试 |

传输层建议抛三种错：`SseAbortError`、`SseHttpError`、`SseJsonError`。业务层只映射 UI。

组件卸载、切路由时务必 abort，否则旧流的 `onEvent` 还会往已销毁的页面写。

### 3.5 常见问题：要不要自动重连？

| 模式 | 适用 | 做法 |
|------|------|------|
| 单次任务流 | AI 回答、导出进度 | **不自动重连**；失败给「重试」按钮；abort = 停止 |
| 长订阅 | 通知、状态面板 | 可退避重连；若后端支持，带上上次的 `Last-Event-ID` / `id` |
| 业务错误 | 次数用尽、无权限 | **禁止**盲目重连 |

指数退避即可：`min(1000 * 2^n, 30000)`，并设手动 `stop` 能跳出循环。  
`EventSource` 的自动重连停不干净时，业务错误会打爆接口——这是不用原生 API 做付费/鉴权流的另一原因。

### 3.6 常见问题：代理没数据、跨域、HTTPS

- 本地有数据、经 Nginx 没有：查缓冲和 `proxy_read_timeout`  
- 跨域 `fetch` SSE：预检 OPTIONS 必须允许你自定义的头（如 `jwt-token`）  
- 页面 HTTPS、接口 HTTP：混合内容会被拦，流地址也要 `https`  
- 有的 CDN 会缓存 GET：流接口必须 `Cache-Control: no-cache`，必要时用 POST

### 3.7 业务层只做「事件 → UI」

传输层不要写死 `message` / `done`。Hook 约定：

- 哪些 event 拼正文  
- 哪个表示结束、哪个表示错误  
- `buildRequest()` 里拼 url / method / headers / body  

单次任务的状态机一般是：`idle → streaming → done | error`，`stop()` 只 abort。

---

## 四、WebSocket：通用方案与注意点

### 4.1 传输层要覆盖的能力

| 问题 | 通用做法 |
|------|----------|
| 建连 / 关连 | `new WebSocket(url)` + `close()`；`getUrl()` 每次重连现取，便于刷新 token |
| 鉴权 | 见 4.2，浏览器改不了握手头 |
| 心跳 | 应用层 ping/pong 或回服务端 `heartbeat` |
| 重连 | 指数退避；**手动 close 必须跳过重连** |
| 订阅恢复 | 用 `Set` 记下期望订阅，`open` / 协议握手后再发 subscribe |
| 多页面共用 | 单例 + 引用计数，不要每个表格 `new` 一条 |

建议两层状态：

```text
socket.readyState === OPEN     → 传输已通
应用层 handshake（如 type=connected）→ 才能发业务帧
```

在 `connected` 之前发 subscribe，轻则被丢，重则直接被踢。

### 4.2 常见问题：WS 如何带鉴权（含「请求头」）

浏览器 **不能**在 `new WebSocket(url)` 上设置 `Authorization`。可选：

| 方案 | 说明 | 注意 |
|------|------|------|
| Query | `wss://host/ws?token=` | 实现简单；日志泄漏；token 变更要重连换 URL |
| Cookie | 握手是 HTTP，会带 Cookie | SameSite、CSRF；跨站 WSS 更麻烦 |
| 连上后第一帧 | `{ type: 'auth', token }` | 服务端要在未鉴权前限制可发内容 |
| HTTP 换 ticket | 短时 ticket 放 query | 和 SSE 方案 C 相同，相对更稳 |

不要指望 axios 拦截器作用到 WebSocket 上。`getUrl` 应在每次 `open` 时读最新 token，避免重连仍用过期 query。

### 4.3 常见问题：心跳与假死

连接显示 OPEN，但中间设备已经丢了会话（手机锁屏、NAT 超时）。通用做法：

- 服务端定期下发 heartbeat，客户端立刻回 pong  
- 或客户端定时 ping，超时没收包就 `close` 再走重连  
- 心跳帧不要进业务 `onMessage`，在协议层拦掉  

间隔按后端约定（常见 15～60s）。前端自己狂 ping 无助于过网关，约定好一种即可。

### 4.4 常见问题：重连死循环、手动关闭仍重连

必须有 `manualClose` 标志：用户登出、离开页面、业务要求停连时，`close()` 先置位再 `socket.close()`。  
`onclose` 里只有 `!manualClose` 才 `scheduleReconnect`。

另外：

- **鉴权失败、连接数超限**（自定义 close code 或业务 error 帧）→ `shouldReconnect = false`，停退避  
- 退避上限（如 30s），避免重试把服务端打得更死  
- `onerror` 之后通常还有 `onclose`，不要两边各重连一次

### 4.5 常见问题：重连后「连着但没数据」

几乎都是 **忘了重发 subscribe**。通用做法：

1. `rememberTopic` / `forgetTopic` 维护意图集合  
2. 传输 `onOpen` 或协议 `connected` 后，把集合里的 id 再 subscribe 一遍  
3. 若协议是增量推送，重连后再 **拉一次全量** 补洞（订单、持仓特别常见）

VueUse `useWebSocket` 可以管连接和 `autoReconnect`，但 **订阅恢复、心跳回复、超限停连** 仍要自己写。库的 `status === 'OPEN'` 偶发和真实收包不同步时，以是否收到业务帧为准。

### 4.6 常见问题：多组件抢同一条连接

行情、订单推送应当：

```text
第一个订阅者 → 真正 open
后续页面只往监听表 add
最后一个 unsubscribe → close
```

重连成功后 `emit('reconnected')`，让 Store 去拉全量。不要每个表格组件自己 new WebSocket。

### 4.7 常见问题：二进制、压缩、环境 URL

- 行情若是二进制/protobuf，`onmessage` 里 `e.data` 可能是 `Blob`/`ArrayBuffer`，不要假定一定是 JSON 字符串  
- 部分网关开了 permessage-deflate，和自研压缩重复时反而更慢，跟后端确认  
- `ws://` 与 `http://`、`wss://` 与 `https://` 成对转换；页面 https 不能连明文 ws  
- 关闭要用约定 code：`1000` 正常；`1006` 是异常断开（常见于断网），适合重连；`4xxx` 自定义业务码

### 4.8 协议适配放哪

「connected 之后才能 subscribe、heartbeat 回 pong、data 回调」属于 **协议层**，不要写进通用 `createWsClient`。传输层只提供：`open/close/sendRaw/onMessage` + 可选重连。频道名、字段名换后端时只改适配层。

---

## 五、通用设计 Checklist

**SSE**

- [ ] 需要 Header / POST → `fetch`，不用 `EventSource`  
- [ ] 半包、`\r\n`、comment、多行 `data:`、`TextDecoder({ stream: true })`  
- [ ] Abort 与 HTTP/JSON/业务错误分开  
- [ ] 200 + JSON 不要当流解析  
- [ ] 单次任务不自动重连；长订阅才退避，且业务错误停重连  
- [ ] 卸载一定 abort；代理关掉缓冲  

**WebSocket**

- [ ] 区分「传输 OPEN」与「应用层可发业务」  
- [ ] 鉴权用 query / Cookie / 首帧 / ticket，不要幻想自定义握手头  
- [ ] 心跳在应用层；假死要主动断开  
- [ ] 手动关闭不重连；超限/鉴权失败停退避  
- [ ] 重连后恢复订阅；增量场景补全量  
- [ ] `getUrl` 每次取新 token；多订阅者共享单例  

**分层**

- [ ] 解析器可单测（喂字符串 → 出事件）  
- [ ] 换 UI 不改传输；换后端字段只改协议适配  

---

## 六、扩展：Valulu 遇到具体需求时如何变通

> 不是标准答案，而是 **通用层之上按约束做的适配**。讲清「约束 → 选择」即可。

### 6.1 SSE 必须带 `jwt-token` / 要 POST

- **通用：** `fetch` 读流，不用 `EventSource`  
- **项目：** 客服流 `POST` + body；VsToken `GET` + Header `jwt-token`  
- **可迁移：** 同一套拆帧；Hook 只映射 `note/message/done/error`

### 6.2 AI 回答是单次任务，不是长订阅

- **通用：** 不自动重连；`stop()` = abort  
- **项目：** 本地总超时、业务错误 cooldown、权限码升级弹窗——都在 Hook，不进传输层

### 6.3 对话 WS 多路 `subscriptionId`，且不能空占连接

- **通用：** 订阅意图集合 + 握手后再 subscribe  
- **项目：** ValueClaw 不无限重连，发消息前 `ensureConnected`；主动 close 时抑制一次「传输结束」回调，避免 UI 误报

### 6.4 行情要一直挂着

- **通用：** 自动重连 + 连上重发 subscribe  
- **项目：** VueUse `autoReconnect`；另维护 connectionStatus，避免库状态和收包不同步

### 6.5 订单推送有连接数上限

- **通用：** 指数退避 + `shouldReconnect`  
- **项目：** `CONNECTION_LIMIT_EXCEEDED` 停重连；Pinia 单例广播；重连后全量同步补洞

### 6.6 WS 与 SSE 共用基址

- **通用：** `wss://` ↔ `https://` 互转  
- **项目：** `getStreamHttpBaseUrl()` 把 `VITE_STREAM_WS_URL` 转成 HTTP 给 SSE

### 6.7 对照表

| 通用能力 | Valulu 落点（参考） |
|----------|---------------------|
| SSE 解析 + fetch 传输 | `apps/PC/src/utils/sse/*` |
| 单次流式 Hook | `useChatStream` / `useVsTokenSseStream` |
| 原生 WS + 握手订阅 | `ValueClawChat/utils/streamWs/*` |
| 自动重连频道 | `useAiMarketWebSocket` |
| 退避 + 超限停连 + 广播 | `useTradeOrderWebSocket` + `stores/tradeOrderWs` |

---

## 七、一句话

- SSE 是 **HTTP 长响应**；WS 是 **升级后的全双工帧通道**。  
- 原生 `EventSource` / `WebSocket` **都不能随意加自定义握手头**。SSE 要带 `Authorization` / `jwt-token` / POST → 用 **`fetch` + 流式读取**；WS 用 query、Cookie、首帧或 ticket。  
- 封装只保证：SSE **拆帧 + abort + 错误分类**；WS **生命周期 + 心跳 + 重连边界 + 订阅恢复**。鉴权方式、是否自动重连、连接上限，放到适配层 / Hook，不要写进通用 Client。
