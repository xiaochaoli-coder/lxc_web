# 前端 Node 构建服务端面试指南（Express）

> 面向前端求职场景：岗位要求「能搭服务端 / 会 Node / 做过 BFF」，把「会 `app.get`」升级成「能独立起一个可上线的 HTTP 服务」。
>
> 更新依据：结合 2025–2026 年国内中大厂与中厂面经。前端岗对 Node 的考察，多数不是要你当后端专家，而是确认你能 **用 Express 把接口跑起来、把鉴权/跨域/错误处理做对、能讲清和 Nginx/进程守护怎么配合**。深度后端（分布式事务、微服务治理）通常只要求了解边界。
>
> 浏览器侧网络/安全见 [前端八股文面试指南.md](./前端八股文面试指南.md)；手写中间件/并发见 [前端手写题面试指南.md](./前端手写题面试指南.md)。本文只覆盖 **Node 运行时 + Express 构建服务**。

---

## 0. 市场在考什么（2025–2026）

前端被要求「服务端构建能力」，通常对应这几类真实工作，而不是让你去写支付核心：

| 场景 | 你实际会做什么 | 面试过关标准 |
|------|----------------|--------------|
| BFF（Backend for Frontend） | 聚合多个后端接口、裁剪字段、统一鉴权、给前端一个干净 API | 能讲清「为什么不让浏览器直连一堆微服务」 |
| 内部工具 / 后台 CRUD | 登录、列表分页、上传、导出 | 能从 0 画出目录、中间件链、错误处理 |
| SSR / 预渲染辅助 | Node 出 HTML、反代静态、接口同域 | 能区分 CSR / SSR，以及 Express 在其中的位置 |
| 全栈初级岗 | 一个 Express + 一个库（Prisma/Mongo）把业务跑通 | 能讲连接、事务边界、SQL 注入防护 |
| 工程化配套 | mock 服务、本地网关、webhook、脚本服务 | 能讲进程守护、日志、环境变量、优雅退出 |

**高频共识（几乎必问）：**

1. Node 为什么适合 I/O、不适合 CPU；事件循环和浏览器有何不同
2. Express 中间件是什么、`next()` / 错误中间件怎么走
3. REST 路由、`params` / `query` / `body` 区别
4. CORS、Cookie、JWT、Session 怎么配，credentials 坑在哪
5. 统一错误处理、参数校验、日志、环境变量
6. 怎么部署：Nginx 反代、PM2/cluster、健康检查、优雅退出

**近年明显升温：**

- **BFF 口述**：聚合、裁剪、鉴权下沉、超时与部分失败
- **TypeScript + 校验库**（Zod / Joi）：接口契约不再只靠「口头约定」
- **Express 5**：async 路由里抛错会自动进错误中间件（4.x 要自己 `try/catch` 或包装）
- **安全默认项**：Helmet、限流、密钥不进仓库、上传类型白名单
- **对比选型**：什么时候 Express 够用，什么时候该上 Fastify / NestJS / 直接 serverless

**一句话答法：** 企业要的不是「背过 Express API」，而是 **「给你半天，能不能安全、可维护地起一个给前端用的服务」**。

建议作答节奏：**定义 → 请求怎么流过中间件 → 业务场景（BFF/CRUD） → 安全与上线边界**。

---

## 1. Node.js 运行时：先把地基讲清

Express 只是 `http` 之上的路由和中间件。面试官若追「为什么这么设计」，答案在 Node 本身。

### 1.1 Node 适合干什么

Node 是 **单线程执行 JS + libuv 做异步 I/O** 的运行时。一个进程里，业务 JS 基本跑在一条主线程上；文件、DNS、部分加密会丢给 **线程池**。

| 适合 | 不适合（除非拆出去） |
|------|----------------------|
| HTTP API、BFF 聚合、反向代理、WebSocket 长连接 | 图片压缩、大量加解密、同步死循环、超大 JSON 在主线程反复 `JSON.parse` |
| 等数据库 / 等下游 HTTP（大部分时间在等） | 毫秒级延迟的计算密集型交易撮合 |

**业务口径：** 前端做的服务几乎全是 I/O 等待，所以 Node + Express 合理。若接口里突然 CPU 打满（例如同步 zip 整个目录），事件循环被堵住，**所有请求一起卡**——这是高频追问。

### 1.2 Node 事件循环 vs 浏览器

两边都是「先同步、再微任务、再宏任务」，但 **阶段划分不同**。

浏览器口答：宏任务（`setTimeout` / 事件）→ 微任务（`Promise` / `queueMicrotask`）→ 渲染。

Node（libuv，简化给面试用）：

```text
timers（setTimeout / setInterval）
  → pending callbacks
  → idle / prepare
  → poll（取新 I/O，没到期定时器就在这等）
  → check（setImmediate）
  → close callbacks
```

每个阶段结束后会清空 **微任务队列**（`process.nextTick` 优先于 Promise 微任务）。

**常考对比：**

| | `setTimeout(fn, 0)` | `setImmediate(fn)` | `process.nextTick(fn)` |
|--|---------------------|--------------------|------------------------|
| 大致何时 | timers 阶段 | check 阶段 | 当前操作结束后立刻，插队在阶段之间 |
| 面试要点 | 和 I/O 回调谁先并不保证（取决于是否在 I/O 回调里） | 专用于「本轮 I/O 后」 | 递归 `nextTick` 会饿死事件循环 |

**业务口径：** 业务代码几乎只用 `Promise` / `async`。能说出「不要用 `nextTick` 递归、CPU 重活会饿死 I/O」就够。不要把浏览器那套阶段名硬套到 Node 上。

### 1.3 同步 vs 异步 API

`fs.readFileSync`、`crypto.pbkdf2Sync` 会 **堵住主线程**。面试里提到文件、哈希，默认答异步版本；启动时读一次配置文件用 sync 可以接受。

```js
// 启动阶段读配置：可以 sync
const config = JSON.parse(fs.readFileSync('./config.json', 'utf8'))

// 请求处理里：必须 async，否则并发一高全站卡死
app.get('/report', async (req, res, next) => {
  try {
    const buf = await fs.promises.readFile(req.query.path) // 真实项目还要校验路径
    res.type('application/octet-stream').send(buf)
  } catch (err) {
    next(err)
  }
})
```

### 1.4 CommonJS vs ESM

| | CommonJS (`require`) | ESM (`import`) |
|--|----------------------|----------------|
| 加载 | 运行时、可动态路径 | 静态分析为主，`import()` 做动态 |
| 导出 | `module.exports` | `export` |
| 面试坑 | `require` 循环依赖拿到的是未完成对象 | `"type": "module"` 后 `__dirname` 要自己拼 |

Express 官方文档长期以 CJS 示例为主；新项目用 ESM 或 TypeScript `NodeNext` 都常见。**被问循环依赖**：A require B、B require A 时，先执行完的那个导出可能是空对象——拆共享模块或延迟 require。

### 1.5 Buffer、Stream、背压（中级加分）

- **Buffer**：内存里的字节序列。读文件、收上传、算 hash 都会碰到。不要把未知大小的文件一次性 `readFile` 进内存再 `JSON.stringify`。
- **Stream**：一块块流过。下载、上传、打日志、gzip 都该用流。
- **背压**：下游处理不过来时，上游要暂停。`pipe` / `pipeline` 会处理；自己 `write` 要看返回值。

**业务口径：** 导出 50 万行 CSV 用流写响应；不要 `rows.map` 拼成一个巨大字符串再 `res.send`。

### 1.6 进程相关（上线必问）

| API / 信号 | 用途 |
|------------|------|
| `process.env` | 配置；密钥只放环境变量或密钥服务 |
| `uncaughtException` / `unhandledRejection` | 最后兜底打日志，然后 **退出进程** 让守护拉起；不要「吞掉继续跑」 |
| `SIGTERM` / `SIGINT` | Docker / PM2 / K8s 停机信号，做优雅退出 |
| `cluster` | 多核：主进程 fork 多个 worker 听同一端口 |

优雅退出口述：

```text
收到 SIGTERM
  → 停止接受新连接（server.close）
  → 等进行中的请求结束（设超时，例如 10s）
  → 关 DB / Redis 连接
  → process.exit(0)
```

---

## 2. Express 定位与选型

### 2.1 Express 是什么

Express 是 Node `http` 上的 **薄 Web 框架**：路由、中间件、对 `req`/`res` 做增强。它不管数据库、不管鉴权方案、不管目录结构——这些是你（或 Nest 这类上层）补的。

最小形态：

```js
import express from 'express'

const app = express()

app.get('/health', (req, res) => {
  res.json({ ok: true })
})

app.listen(3000)
```

`app.listen` 内部就是 `http.createServer(app).listen(...)`。面试被问「Express 和 http 模块关系」：Express 是 `(req, res) => void` 的请求监听函数，加上路由表和中间件栈。

### 2.2 和 Koa / Fastify / Nest 怎么选

| | Express | Koa | Fastify | NestJS |
|--|---------|-----|---------|--------|
| 中间件模型 | 线性 `next()`，不默认 await 下游 | 洋葱（async/await） | 插件 + 钩子 | 模块/装饰器，底层可换 Express/Fastify |
| 生态 | 最老、中间件最多 | 更现代但中间件比 Express 少 | 性能好、schema 校验一等公民 | 企业后端结构，学习曲线陡 |
| 前端岗现实 | **面试默认值**、BFF/工具服务首选 | 部分团队历史项目 | 新 API 网关向 | 偏专业后端岗 |

**口径（前端岗够用）：**

- 内部 BFF、CRUD、mock 网关：**Express 足够**。
- 要极致吞吐、JSON schema 校验贯穿全程：看 Fastify。
- 要依赖注入、模块边界、多人后端协作：Nest。
- 不要为了简历写 Nest 而在半天面试题里上装饰器全家桶。

### 2.3 Express 4 vs 5（近年会被随口问）

Express 5 的关键变化（记结论即可）：

- 路由里 `async` 函数 **拒绝的 Promise 会自动 `next(err)`**，4.x 必须自己包一层。
- 部分遗留 API 更严格；`app.del` 等别名移除。
- 仍是同一套中间件心智。

**4.x 业务代码里的经典坑：**

```js
// Express 4：这里抛错不会进错误中间件，进程可能 unhandledRejection
app.get('/user', async (req, res) => {
  const user = await db.user.find(req.params.id) // 失败就炸
  res.json(user)
})
```

包装：

```js
const wrap = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next)
}

app.get('/user', wrap(async (req, res) => {
  res.json(await db.user.find(req.params.id))
}))
```

口答时主动说「4 要包、5 好一些」，比背版本号更加分。

---

## 3. 从 0 搭一个可讲的服务

面试常说：「现场或口述，从空白目录起一个用户列表 API。」按下面结构讲，比堆代码强。

### 3.1 推荐目录（小项目）

```text
server/
  package.json
  src/
    app.js          # 只组装中间件和路由，不 listen（方便测）
    server.js       # listen + 优雅退出
    config.js       # 从 env 读端口、密钥、CORS 白名单
    routes/
      users.js
    middlewares/
      auth.js
      error.js
      not-found.js
    services/       # 调 DB / 下游 HTTP，不碰 req/res
    lib/
      http-error.js
```

**为什么 `app` 和 `listen` 拆开：** 单测可以 `supertest(app)`，不必真占端口。这是工程意识信号。

### 3.2 `app.js` 组装顺序（必背）

顺序错了是现场翻车第一名。推荐：

```text
1. 安全与基础设施
     helmet / 关闭 x-powered-by
     请求日志（morgan / pino-http）
     限流（按需）
2. 解析
     cors（含 credentials 时要配 origin 白名单）
     express.json / urlencoded（设 limit）
     cookie-parser（若用 cookie）
3. 静态资源（若有）
4. 业务路由  /api/...
5. 404
6. 错误中间件（必须 4 个参数，且放最后）
```

```js
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import { usersRouter } from './routes/users.js'
import { notFound } from './middlewares/not-found.js'
import { errorHandler } from './middlewares/error.js'

export function createApp() {
  const app = express()

  app.disable('x-powered-by')
  app.use(helmet())
  app.use(cors({
    origin: process.env.CORS_ORIGIN?.split(',') ?? false,
    credentials: true,
  }))
  app.use(express.json({ limit: '1mb' }))

  app.get('/health', (req, res) => res.json({ ok: true }))
  app.use('/api/users', usersRouter)

  app.use(notFound)
  app.use(errorHandler)
  return app
}
```

### 3.3 启动与端口

```js
import { createApp } from './app.js'

const app = createApp()
const port = Number(process.env.PORT) || 3000

const server = app.listen(port, () => {
  console.log(`listening on ${port}`)
})

function shutdown() {
  server.close(() => process.exit(0))
  setTimeout(() => process.exit(1), 10_000).unref()
}

process.on('SIGTERM', shutdown)
process.on('SIGINT', shutdown)
```

`PORT` 交给环境：本地 3000，容器里常见 8080。不要写死再在 Dockerfile 里对不上。

### 3.4 REST 设计（够用即可）

| 方法 | 路径 | 含义 |
|------|------|------|
| `GET` | `/api/users` | 列表（分页、过滤走 query） |
| `GET` | `/api/users/:id` | 详情 |
| `POST` | `/api/users` | 创建 |
| `PATCH` | `/api/users/:id` | 部分更新 |
| `DELETE` | `/api/users/:id` | 删除 |

状态码口径：

- `200` 成功读/改；`201` 创建；`204` 删除无 body
- `400` 参数错；`401` 未登录；`403` 没权限；`404` 没有；`409` 冲突
- `500` 未知；`502/504` 下游挂了（BFF 很常见）

**不要**用 `GET` 改数据（缓存、预取会误伤）。**不要**把密码、token 放 query。

---

## 4. 中间件：Express 的心脏

### 4.1 是什么

中间件是 `(req, res, next) => void`。一串函数按注册顺序执行；调用 `next()` 把控制权交给下一个；调用 `next(err)` 跳到 **错误中间件**。

和 Koa 洋葱不同：**Express 默认不会等你 `await` 完再回来做「后置逻辑」**，除非你自己把后置写在 `next` 之后且保证异步正确（4.x 很绕）。所以日志「请求结束」更常用 `res.on('finish')`。

```js
app.use((req, res, next) => {
  const start = Date.now()
  res.on('finish', () => {
    console.log(req.method, req.path, res.statusCode, Date.now() - start)
  })
  next()
})
```

### 4.2 三种挂载范围

```js
app.use(fn)                    // 全局
app.use('/api', fn)            // 前缀
router.use(auth)               // 某个 router 内
app.get('/only', fn, handler)  // 单条路由
```

鉴权挂在需要登录的 router 上，不要全局一刀切把 `/health`、`/login` 也拦住。

### 4.3 `next` 的三种用法

| 调用 | 效果 |
|------|------|
| `next()` | 下一个普通中间件 |
| `next('route')` | 跳过当前 router 里剩余中间件，到下一条路由（少用，知道即可） |
| `next(err)` | 跳到错误处理 |

**漏调 `next()` 且不 `res.json`：** 请求挂死，直到超时。这是现场 debug 第一反应。

### 4.4 错误中间件签名

必须是 **四个参数**，否则 Express 不把它当错误处理：

```js
export function errorHandler(err, req, res, next) {
  const status = err.statusCode || 500
  const message = status === 500 ? 'Internal Server Error' : err.message

  if (status >= 500) console.error(err)

  res.status(status).json({
    error: message,
    requestId: req.id, // 若有
  })
}
```

生产环境 **不要**把 `err.stack` 回给浏览器。开发可以。

自定义错误：

```js
export class HttpError extends Error {
  constructor(statusCode, message) {
    super(message)
    this.statusCode = statusCode
  }
}

// 业务里
throw new HttpError(404, 'user not found')
```

### 4.5 内置中间件

| 中间件 | 作用 | 面试要点 |
|--------|------|----------|
| `express.json()` | 解析 JSON body | 默认有大小限制；太大要加 `limit`，也要防爆内存 |
| `express.urlencoded()` | 表单 `application/x-www-form-urlencoded` | `extended: true` 用 qs 库 |
| `express.static()` | 静态文件 | 生产更常见 Nginx 托管；Express 适合小工具 |
| `express.raw()` / `text()` | webhook 验签要原始 body | Stripe 等要在 json 解析 **之前** 单独路由用 raw |

Webhook 坑：先被 `express.json()` 读掉，后面验签对不上。给 webhook 单独 `Router`，只用 `express.raw({ type: 'application/json' })`。

---

## 5. 请求对象：params / query / body / headers

被问「用户 ID 从哪来」时分清三层：

| 来源 | 例子 | 用途 |
|------|------|------|
| `req.params` | `/users/:id` → `{ id }` | 资源标识 |
| `req.query` | `?page=1&size=20` | 过滤分页，值 **都是字符串** |
| `req.body` | JSON | 创建/更新载荷，需先挂 json 中间件 |
| `req.headers` | `authorization` | 大小写不敏感；Express 给小写 key |
| `req.cookies` | 需 cookie-parser | 会话、CSRF |
| `req.ip` | 注意反代 | 限流、审计；后面要配 `trust proxy` |

```js
app.set('trust proxy', 1) // 前面有一层 Nginx 时，req.ip 才是真实客户端
```

分页不要信前端传来的 `size=999999`：服务端设上限。

---

## 6. 鉴权：Cookie、Session、JWT

前端岗最容易把浏览器存储和 HTTP 鉴权混在一起。服务端要讲的是 **请求如何证明身份**。

### 6.1 三条路

| 方案 | 服务端存什么 | 典型场景 | 注意 |
|------|--------------|----------|------|
| Session + Cookie | Redis/内存里 sessionId → user | 同域后台、Cookie 自动带 | 要 CSRF；多实例必须外置存储 |
| JWT（Authorization Bearer） | 通常不存（无状态） | 多端 API、移动端、SPA 跨域 | 撤销难；payload 别放敏感信息；要过期 |
| JWT 放 HttpOnly Cookie | 类似 session，但是 JWT | SPA + 同站或严格 CORS | 仍要 CSRF 或 SameSite 策略 |

**口径：** 纯 SPA 跨域调 API，常见 Bearer Token；内部同域后台，Session Cookie 更省事。BFF 可以浏览器只对 BFF 持 Cookie，BFF 再用服务账号调下游。

### 6.2 JWT 中间件（面试能写的最小版）

```js
import jwt from 'jsonwebtoken'

export function auth(req, res, next) {
  const header = req.headers.authorization || ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : null
  if (!token) {
    res.status(401).json({ error: 'unauthorized' })
    return
  }
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET)
    next()
  } catch {
    res.status(401).json({ error: 'unauthorized' })
  }
}
```

追问点你要会接：

- **access + refresh：** access 短（15min），refresh 长、只用于换票，存在 HttpOnly Cookie 或严格存储。
- **登出：** 无状态 JWT 无法真正作废，除非黑名单（Redis）或改密钥版本。
- **算法：** 指定 `algorithms: ['HS256']`，防止 `alg: none` 类历史坑。
- **密钥：** `JWT_SECRET` 够长，轮换要有 `kid` 或双密钥窗口。

### 6.3 CORS 和 Cookie 一起用（必踩坑）

浏览器跨域带 Cookie 需要同时满足：

1. 前端 `fetch`：`credentials: 'include'`
2. 后端 `Access-Control-Allow-Credentials: true`
3. `Access-Control-Allow-Origin` **不能是 `*`**，必须是具体源
4. 服务端 Cookie：`SameSite=None; Secure`（跨站时）

```js
app.use(cors({
  origin: ['https://app.example.com'],
  credentials: true,
}))
```

预检 `OPTIONS`：Express 的 `cors` 中间件会处理。自己手写容易漏 `Access-Control-Allow-Headers`。

同源（通过 Nginx 把 `/` 和 `/api` 同域）可以大幅简化——BFF 的隐藏收益之一。

### 6.4 CSRF（用 Cookie 会话时必提）

Cookie 会被浏览器自动带上，恶意站点可以让用户的浏览器对你发「带登录态的 POST」。

对策（择一讲清）：

- **SameSite=Lax/Strict**：多数同站后台够用
- **CSRF Token**：服务端发随机 token，写表单或响应头，POST 时带回校验
- 纯 Bearer（不靠 Cookie）：恶意站点读不到你的 localStorage/header（仍有 XSS 问题）

XSS 能偷 token，所以 **HttpOnly Cookie + CSP + 不把 JWT 给 JS** 是组合拳，不是单点。

---

## 7. BFF：前端讲服务端时最该准备的故事

### 7.1 为什么要 BFF

浏览器直连 8 个微服务会遇到：CORS 爆炸、鉴权模型不一致、字段过胖、瀑布请求、把内部错误细节暴露给前端。

BFF 做三件事：

1. **聚合**：并行拉用户 + 订单 + 库存，一次返回页面需要的形状
2. **裁剪/适配**：下游 50 个字段，页面只要 8 个；枚举值转成前端文案或稳定契约
3. **边界**：鉴权、限流、日志、超时、对前端的统一错误码

```js
app.get('/api/page/home', auth, async (req, res, next) => {
  try {
    const userId = req.user.sub
    const [profile, orders] = await Promise.all([
      userClient.getProfile(userId),
      orderClient.list({ userId, limit: 5 }),
    ])
    res.json({
      name: profile.displayName,
      recentOrders: orders.items.map((o) => ({
        id: o.id,
        status: o.status,
        amount: o.payAmount,
      })),
    })
  } catch (err) {
    next(err)
  }
})
```

### 7.2 超时、部分失败、取消

- 每个下游设 **超时**（`AbortController` / 客户端 timeout），不要让页面等 30s。
- 非关键模块失败可以降级（banner 挂了仍返回列表 + `warnings`）。
- 关键路径失败才 502。
- 并发用 `Promise.all`；要限制下游并发时用池（手写题里的调度器）。

### 7.3 前端反代 vs Node BFF

| | Vite/Webpack dev proxy / Nginx | Node BFF |
|--|--------------------------------|----------|
| 职责 | 转发、改 cookie domain、本地跨域 | 业务聚合、鉴权、裁剪 |
| 逻辑 | 几乎无 | 有代码、要测、要发版 |

**口径：** 开发环境 proxy 不等于生产 BFF。生产若只有 Nginx 反代到 Java，那是网关，不是 BFF。

---

## 8. 数据层（够前端岗的深度）

不要求你设计分库分表，但要避免「把 SQL 拼进路由」。

### 8.1 分层

```text
route  →  校验 + 取 user
service → 业务规则、事务
repository / ORM → SQL
```

路由里直接 `db.query('SELECT * FROM users WHERE id=' + id)` 是扣分项。

### 8.2 SQL 注入

永远参数化：

```js
await pool.query('SELECT * FROM users WHERE id = $1', [id])
```

ORM（Prisma / Sequelize）默认参数化，但 `prisma.$queryRaw` 拼接字符串同样危险。`LIKE`、排序字段（`ORDER BY ${sort}`）不能直接把用户输入拼进去，排序字段白名单。

### 8.3 连接池

面试一句话：数据库连接昂贵，进程内用池（`pg.Pool`、mysql2 pool）。池太大打爆 DB；太小请求排队。多 worker（cluster）时 **每个进程一个池**，总连接数 = 进程数 × 池大小，要算总和。

### 8.4 事务边界

「扣库存 + 写订单」要同一事务。Express 不管事务，是你在 service 里 `BEGIN/COMMIT`。失败 `ROLLBACK`。不要在事务里调慢的外部 HTTP（锁持有过久）。

### 8.5 Redis 常见用法

| 用途 | 说明 |
|------|------|
| Session / 登录态 | 多实例共享 |
| 缓存 | 热点配置、用户资料；要有 TTL 和失效策略 |
| 限流 | 滑动窗口 / 令牌桶计数 |
| 分布式锁 | 慎用；面试能说「锁过期和续期」即可 |

缓存口径：**缓存的是读多写少且允许短暂不一致的数据**。用户余额慎缓存。

---

## 9. 校验、上传、静态文件

### 9.1 参数校验（现在几乎必提）

不要手写一堆 `if (!name)`。Zod 示例（面试说到库名即可）：

```js
import { z } from 'zod'

const createUserSchema = z.object({
  name: z.string().trim().min(1).max(32),
  email: z.string().email(),
})

app.post('/api/users', (req, res, next) => {
  const parsed = createUserSchema.safeParse(req.body)
  if (!parsed.success) {
    res.status(400).json({ error: 'invalid body', details: parsed.error.flatten() })
    return
  }
  req.body = parsed.data
  next()
})
```

TypeScript 项目里 Zod 还能推导类型，契约和运行时一致。

### 9.2 文件上传

Express 自己不解析 `multipart`。常用 `multer`。

面试要点：

- 限制 **大小、MIME、扩展名**；不要信客户端 `Content-Type`
- 存磁盘还是直接流到 OSS：大文件不要先落满应用盘
- 文件名用随机 ID，防路径穿越（`../../etc/passwd`）
- 图片要考虑病毒扫描/压缩是否异步队列（了解即可）

```js
import multer from 'multer'
import path from 'node:path'

const upload = multer({
  dest: path.join(process.cwd(), 'uploads'),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter(_req, file, cb) {
    cb(null, ['image/jpeg', 'image/png'].includes(file.mimetype))
  },
})

app.post('/api/avatar', auth, upload.single('file'), (req, res) => {
  res.json({ filename: req.file.filename })
})
```

### 9.3 静态资源

`express.static('public')` 适合文档站、小后台。生产静态站更常见 **Nginx / CDN**；Node 专心 API。若 Node 托管 SPA：history 路由要 fallback `index.html`，且 **fallback 不要盖住 `/api`**。

```js
app.use('/api', apiRouter)
app.use(express.static('dist'))
app.get('*', (req, res) => {
  res.sendFile(path.join(process.cwd(), 'dist/index.html'))
})
```

---

## 10. 安全清单（服务端视角）

前端八股里的 XSS/CSRF 仍然成立；这里补 **Node 进程上要做的**。

| 项 | 做法 |
|----|------|
| 安全头 | `helmet()`：CSP、`X-Content-Type-Options` 等 |
| 藏框架 | `app.disable('x-powered-by')` |
| 体积 | `express.json({ limit: '1mb' })`，防超大 JSON 打满内存 |
| 限流 | `express-rate-limit`，登录接口更严 |
| 路径穿越 | `path.join` 后检查 `resolve` 仍在允许目录内 |
| 原型污染 | 不要把用户 JSON `Object.assign` 到 `__proto__`；保持依赖更新 |
| 密钥 | `.env` 不进 git；生产用平台密钥；前端构建变量没有 `JWT_SECRET` |
| SSR XSS | 模板输出要转义；React/Vue SSR 有自己的规则 |
| 依赖 | `npm audit` 不能当唯一手段，锁版本，少装冷门包 |
| HTTPS | 进程外由 Nginx/负载均衡终结 TLS，Node 听内网 HTTP 即可（常见） |

登录接口还要：**密码哈希用 bcrypt/argon2**（慢哈希），不要 MD5；失败不泄露「用户是否存在」可按产品权衡；有验证码/锁账号策略。

---

## 11. 日志、监控、配置

### 11.1 日志

- 用 JSON 行日志（pino / winston），不要 `console.log` 对象当生产方案
- 每请求一个 `requestId`（入口生成或透传 `x-request-id`），打到下游
- **禁止**打 body 里的密码、token、身份证
- 区分 access log（谁来了）和 error log（堆栈）

### 11.2 健康检查

```js
app.get('/health', async (req, res) => {
  res.json({ ok: true })
})

app.get('/ready', async (req, res) => {
  try {
    await db.query('SELECT 1')
    res.json({ ok: true })
  } catch {
    res.status(503).json({ ok: false })
  }
})
```

K8s/负载均衡：`liveness` 看进程死没死，`readiness` 看依赖通不通。Node 刚启动或正在优雅退出时应对 `/ready` 返回失败。

### 11.3 配置

```js
const config = {
  port: Number(process.env.PORT) || 3000,
  jwtSecret: process.env.JWT_SECRET,
  databaseUrl: process.env.DATABASE_URL,
}

if (!config.jwtSecret) {
  throw new Error('JWT_SECRET is required')
}
```

缺关键环境变量 **启动失败** 比跑起来后 500 更好。`NODE_ENV=production` 影响 `express` 的视图缓存等行为，也影响你是否暴露 stack。

---

## 12. 性能、多核、部署

### 12.1 单线程的扩展

一个 Node 进程用不满 8 核。做法：

| 方案 | 说明 |
|------|------|
| `cluster` 或 PM2 cluster | 多进程听同一端口 |
| 容器副本 + 负载均衡 | 现在更常见 |
| Worker Threads | 偶发 CPU 任务，不是每个请求开一个 |

PM2 口述：`ecosystem.config.js` 里 `instances: 'max'`、`exec_mode: 'cluster'`；日志、重启、0 秒停机靠 `wait_ready` / `listen_timeout`（了解即可）。

### 12.2 不要在请求里做的事

- 同步压缩整站静态资源
- 对大数组反复深拷贝
- 没索引的全表扫描（这是 SQL 问题，但接口会表现为 Node「很慢」）
- 无超时地 `await fetch(下游)`

压缩响应：`compression` 中间件可以，但生产常把 gzip 放 Nginx，Node 少干活。

### 12.3 Nginx 反代（和前端部署同一套嘴）

```nginx
upstream node_upstream {
  server 127.0.0.1:3000;
}

server {
  listen 443 ssl;
  server_name api.example.com;

  location / {
    proxy_pass http://node_upstream;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_read_timeout 30s;
  }
}
```

要点：

- Node 设 `trust proxy`
- WebSocket 要额外 `Upgrade` / `Connection` 头
- 静态走 CDN/Nginx，API 才进 Node
- 限流可以在 Nginx 做一层，应用再做登录接口细限流

### 12.4 Docker 口述

```text
多阶段：builder 里 npm ci && npm run build
运行镜像：node:xx-alpine，只拷 dist + 生产依赖
USER node（非 root）
ENV NODE_ENV=production
EXPOSE 3000
CMD ["node", "dist/server.js"]
HEALTHCHECK 调 /health
```

`npm ci` 用锁文件；不要在镜像里带 `.env` 密钥。

---

## 13. 现场题 / 口述题（按出现频率）

### 13.1 「手写一个简化版中间件引擎」

和手写 `compose` 同源。Express 是线性 dispatch：

```js
function createApp() {
  const stack = []

  function use(fn) {
    stack.push(fn)
  }

  function handle(req, res) {
    let index = 0
    function next(err) {
      if (err) {
        const errorMw = stack.find((fn) => fn.length === 4)
        if (errorMw) errorMw(err, req, res, next)
        return
      }
      const fn = stack[index++]
      if (!fn) return
      if (fn.length === 4) return next() // 跳过错误中间件
      try {
        fn(req, res, next)
      } catch (e) {
        next(e)
      }
    }
    next()
  }

  return { use, handle }
}
```

面试能画出栈、`next`、错误签名即可，不必完美复刻 Express。

### 13.2 「实现一个登录接口 + 鉴权保护路由」

口述步骤：

1. `POST /login` 校验 body → 查用户 → bcrypt 比对 → 发 JWT 或 Set-Cookie
2. `auth` 中间件挂到 `/api/*` 除 login/health
3. 错误码 401/403 分开（没登录 vs 没角色）

### 13.3 「BFF 聚合三个接口，其中一个允许失败」

`Promise.allSettled`，关键两个 `rejected` 则 502，banner `rejected` 则空数组 + 日志。

### 13.4 「大文件下载」

`fs.createReadStream` + `pipeline(stream, res)`，设 `Content-Type`、`Content-Disposition`。不要 `readFile` 再 `send`。

### 13.5 「接口偶发卡住」

排查顺序：

1. 中间件漏 `next` / 没响应
2. 下游没超时
3. 事件循环被 sync 堵住（CPU、大 JSON）
4. 连接池耗尽，全在等 DB
5. 死锁（事务）

---

## 14. 高频题速查

**Q：Express 和 Koa 中间件区别？**  
Express 是回调 `next()`，后置逻辑不自然，错误靠 4 参数中间件。Koa 是 async 洋葱，`await next()` 前后都能写，错误用 try/catch。Express 生态更大。

**Q：为什么 `app.use(errorHandler)` 要放最后？**  
Express 按注册顺序走。错误中间件只在 `next(err)` 之后进入；放前面且没人 `next(err)` 就永远轮不到，后面的 404 也可能抢在错误处理之前。

**Q：`res.json` 和 `res.send`？**  
`json` 会设 `Content-Type: application/json` 并 `JSON.stringify`。`send` 按类型猜测。API 统一 `json`。

**Q：如何防止重复提交？**  
前端节流不够。服务端：幂等键（`Idempotency-Key`）Redis 去重，或业务唯一约束（订单号 unique）。

**Q：Cookie 的 `httpOnly` / `secure` / `sameSite`？**  
`httpOnly`：JS 读不到，减 XSS 偷会话。`secure`：只走 HTTPS。`sameSite`：控跨站自动携带，抗 CSRF。三者常一起配。

**Q：Node 能开多少并发？**  
不是「单线程所以只能 1」。并发是同时挂起的 I/O 数量。瓶颈在内存、FD、下游、事件循环延迟。要讲清楚「高并发等待」和「高 CPU」不是一回事。

**Q：`app.listen` 和 `http.createServer`？**  
`app.listen` 是糖。需要自己配 HTTPS、或和 Socket.io 共用 server 时，显式 `createServer(app)`。

**Q：环境变量怎么进进程？**  
本地 dotenv；生产由 systemd/Docker/K8s secret 注入。前端 `VITE_`/`import.meta.env` **打进包**，跟 Node `process.env` 不是一回事——密钥只能在服务端。

**Q：如何做接口版本？**  
`/api/v1` 前缀最直观。Header `Accept-Version` 也有。BFF 可以对前端稳定 v1，对下游自己适配。

**Q：WebSocket 放哪？**  
`ws` / `socket.io` 挂到同一个 HTTP server。鉴权用连接时的 cookie 或首条消息 token。Nginx 要开 upgrade。注意进程多份时的 pub/sub（Redis adapter）。

---

## 15. 面试作答策略

1. **先划职责：** 「我讲的是给前端用的 HTTP 服务 / BFF，不是支付核心。」避免被拽进你没准备的分布式细节，同时显得有边界感。
2. **用一次请求把链路说完：** 浏览器 → Nginx → Express 中间件栈 → 鉴权 → service → DB/下游 → 统一错误 → 日志。这比背 API 列表强。
3. **主动提安全默认项：** limit、helmet、校验、密钥、trust proxy。前端转 Node 的人最容易只写 happy path。
4. **对比一句：** Express vs Koa 洋葱、JWT vs Session、BFF vs 纯 Nginx 反代、cluster vs 多副本。
5. **承认边界：** Node 不适合 CPU；无状态 JWT 难撤销；Express 4 的 async 错误要包；连接池要算总连接数。
6. **准备一个项目故事：** 「我做过一个 BFF/后台：目录怎么拆、鉴权怎么做、踩过 CORS+Cookie 或文件上传或优雅退出。」没有真实项目就用本文 §3 骨架 + §7 聚合，讲成「我会按这个最小规范搭」。

### 建议复习优先级

```text
P0（不过线就难过）：
  Node 单线程 + I/O / 堵住事件循环
  Express 中间件顺序、next、4 参数错误处理
  REST + params/query/body
  CORS、JWT 或 Session 之一、Cookie 属性
  json 解析、统一错误、环境变量

P1（能独立上线的区分度）：
  目录拆分（app / server / service）
  校验、Helmet、限流、trust proxy
  BFF 聚合 / 超时 / 部分失败
  Nginx 反代头、健康检查、SIGTERM 优雅退出
  SQL 参数化、连接池常识

P2（冲刺全栈/中高级）：
  Stream 下载上传、背压
  cluster / PM2 / 容器副本
  refresh token、CSRF 细节
  Express 5 async、和 Fastify/Nest 选型
  WebSocket 多进程
```

---

## 16. 最小口述稿（10 分钟版）

把下面这段练顺，大多数「你会不会 Node」的初面就过线：

```text
我会用 Express 起一个 API 服务。app 和 listen 分开，方便测。
中间件顺序：安全头 → CORS → json 限制体积 → 日志 → 业务路由 → 404 → 错误中间件。
鉴权：JWT Bearer 或 Session Cookie，登录接口单独放开；生产密钥走环境变量。
业务不写在路由里，service 调 DB 用参数化查询，连接用池。
对前端我倾向于 BFF：聚合下游、裁剪字段、统一错误码；下游都有超时。
部署：Docker 跑 Node，前面 Nginx 终结 HTTPS 并反代，设 trust proxy；
PM2 或多副本扩 CPU；SIGTERM 时 close server 再断连接。
健康检查和 JSON 日志带 requestId。这就是一个能上线的最小形态。
```

对照 P0 能展开每一句里的「为什么」，再用 §7 准备一个聚合接口例子，就覆盖了目前前端岗对 **Express 服务端构建** 的主流考法。
