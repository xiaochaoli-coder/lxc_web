# 前端 TypeScript 面试指南

> 面向前端求职：把「会写 `interface`」升级成「能设计类型、能和 Vue / 请求层结合、能讲清编译期和运行时的边界」。
>
> TS 与 JS 的对比口径见 [ts和js区别-面试版.md](./ts和js区别-面试版.md)；`vue-tsc` / `tsconfig` 拆分见 [项目工程化-面试版.md](./项目工程化-面试版.md) §3.6。本文只覆盖 **类型系统本身 + 前端落地考点**。
>
> 更新依据：结合 2025–2026 年国内中大厂与中厂面经。TS 已从加分项变成中高级默认能力，题不再停在「interface 和 type 的区别」，而是夹在组件 API、请求封装、工具类型手写里问。

---

## 0. 市场在考什么（2025–2026）

面试官问 TS，通常不是考你会不会标注 `string`，而是确认三件事：

| 他真正想听的 | 过关标准 |
|--------------|----------|
| 你知不知道类型是编译期契约 | 能讲类型擦除、为什么后端乱返回 TS 拦不住 |
| 你能不能在边界上把类型写对 | 组件 props / 事件 / 请求泛型，而不是页面内部每个变量都手写类型 |
| 你有没有「关掉检查」的坏习惯 | `any`、乱 `as`、为了过编译而撒谎 |

**高频共识（几乎必问）：**

1. `any` vs `unknown`（以及顺带的 `never` / `void`）
2. `interface` vs `type`
3. 联合类型 + 可辨识联合 + 类型收窄
4. 泛型：约束、默认参数、在请求 / 表格 / 组件上怎么用
5. 工具类型：`Partial` `Pick` `Omit` `Record` `ReturnType`，中高级还要能手写
6. Vue 里 `defineProps` / `defineEmits` / 泛型组件，不要满屏 `as any`

**近年明显升温：**

- **`satisfies`（4.9+）和 `as const`**：配置对象既要字面量精确，又要符合形状
- **条件类型 + `infer`**：手写 `ReturnType` / `Awaited` / `DeepPartial`
- **类型从「写出来」变成「推出来」**：`keyof`、映射类型、模板字面量类型
- **运行时校验**：Zod / 类型守卫，承认 TS 不是运行时安全网
- **工程口径**：Vite 能 build ≠ 类型正确；`strict`、`isolatedModules`、`moduleResolution: bundler`

**一句话答法：** 企业要的不是「类型体操选手」，而是 **「公共边界类型可靠，内部能推断就推断，不拿 `any` 骗编译器」**。

建议作答节奏：**定义 → 对比（和容易混的那个）→ 业务场景 → 边界与坑**。

---

## 1. 先立住：TS 到底解决什么

JS 是动态类型，写的时候不管对不对，跑起来才报。TS 在这之上加了一套 **编译期结构类型系统**。浏览器仍然只跑 JS，类型会被擦掉。

**30 秒口径：**

> TS 是 JS 的超集。价值不在运行时变安全，而在协作和重构：接口怎么用、函数收什么、组件事件叫什么，编译和 IDE 里先拦住。我们上 TS 是为了把 API / 组件 / 共享包做成可检查的契约，不是为了把类型写得很炫。

**该严的地方：** 组件入参和事件、请求层的入参/响应、packages 导出、跨模块公共类型。

**可以松的地方：** 函数内部局部变量（让推断干活）、一次性脚本、类型写得比业务还长还到处 `as any` 的「形式上的 TS」。

---

## 2. 结构类型：很多追问的地基

TS 是 **结构类型（structural typing）**，不是 Java/C# 那种名义类型。两个类型只要形状兼容，就可以互相赋值，不需要显式 `implements` 同一个名字。

```ts
interface Point {
  x: number
  y: number
}

const p = { x: 1, y: 2, label: 'A' }
const q: Point = p // OK：多出来的字段，通过变量赋值时允许
```

**新鲜对象字面量**会多一道多余属性检查（excess property check）：

```ts
const q: Point = { x: 1, y: 2, label: 'A' }
// Error：对象字面量不能有 Point 没有的 label
```

**面试怎么说：**

> TS 看的是形状不是名字。字面量直接赋给目标类型会检查多余字段，先赋给变量再赋过去就不会——这是新鲜度检查，不是结构类型自相矛盾。

**和名义类型对比一句：** 若要「品牌化」防混用（UserId 不能当成 OrderId），用 branded type（交叉一个唯一 tag），前端金额/ID 偶尔会用，不是默认手段。

---

## 3. any、unknown、never、void（必问组）

这四个最容易被揉在一道题里。先把 `any` / `unknown` 讲透，再主动补 `never` 和 `void`，面试官会觉得你有体系。

### 3.1 any 和 unknown 有什么区别

这是 TS 题里出现频率最高的一对。

| | `any` | `unknown` |
|---|--------|-----------|
| 谁能赋给它 | 几乎任意值 | 几乎任意值 |
| 它能赋给谁 | 几乎任意类型（等于病毒扩散） | 只能赋给 `unknown` / `any` |
| 能不能直接用 | 能。点属性、当函数调、运算都不报 | 不能。必须先收窄 |
| 本质 | **关闭**这棵值上的类型检查 | **类型安全的「我还不知道」** |
| 典型来源 | 偷懒、第三方烂 `.d.ts`、JSON 乱断言 | `JSON.parse`、`catch`、外部输入、`message` 事件 |

```ts
function withAny(x: any) {
  x.foo.bar() // 编译过，运行时随便炸
}

function withUnknown(x: unknown) {
  x.foo // Error
  if (typeof x === 'string') {
    x.toUpperCase() // 收窄后才能用
  }
}
```

**赋值方向（常被追问）：**

```ts
let a: any
let u: unknown
let s: string

a = s // OK
u = s // OK
s = a // OK  ← any 能污染别人
s = u // Error ← unknown 不能未经检查就冒充 string
a = u // OK
u = a // OK
```

**业务口径：**

- 后端 JSON、`postMessage`、`localStorage`、`catch (e)`、第三方回调：先当 `unknown`
- 收窄手段：`typeof` / `in` / 自定义 type guard / Zod `parse`
- `any` 不是「暂时不知道」，是「请编译器闭嘴」。一旦出现，后面整条调用链都不再可信

**错误答法：** 「unknown 就是更严格的 any。」——太虚。

**正确答法：**

> 两者都能接任意值。差别在「拿出来能不能直接用」：`any` 逃出类型系统，可以赋给任何变量，错误会静默传遍；`unknown` 必须收窄后才能用，也几乎不能赋给具体类型。外部输入用 `unknown`，项目里要把 `any` 当缺陷而不是默认。

**追问：`any` 和 `as any` 哪个更糟？**  
到处标注 `any` 会让推断和调用点一起烂；单点 `as any` 是局部撒谎，有时为了对接烂类型不得不用，但要包在边界函数里，不要泄漏到组件 props。

**追问：TS 3.0 才有 unknown，之前怎么办？**  
历史包袱。现在新代码没有理由再用 `any` 表示「未知」。

### 3.2 never：没有值的类型

`never` 是底层类型（bottom type）：**不存在的值**。

会出现的地方：

1. 一定抛错 / 死循环的函数：`function fail(msg: string): never { throw new Error(msg) }`
2. 收窄到不可能的分支
3. 联合类型被剥光之后（穷尽检查）

```ts
type Status = 'idle' | 'ok' | 'error'

function assertNever(x: never) {
  throw new Error(`意外的值: ${x}`)
}

function render(s: Status) {
  switch (s) {
    case 'idle':
    case 'ok':
    case 'error':
      return
    default:
      assertNever(s) // Status 以后加新成员，这里会编译失败
  }
}
```

**和 `unknown` 对比：** `unknown` 是顶层类型（什么值都能放进去）；`never` 是底层类型（没有任何值，它可以赋给所有类型，没有任何类型能赋给它——除了 `never` 自己）。

### 3.3 void：有意忽略返回值

`void` 表示「调用方不该使用返回值」。函数可以 `return;`，实际会得到 `undefined`，但类型上不是 `undefined`。

```ts
function log(msg: string): void {
  console.log(msg)
}

type OnClick = () => void
const handler: OnClick = () => 1 // OK：回调位置的 void 允许返回有值的函数
```

这是特判：方便把 `() => number` 传给「不关心返回值」的回调。不要把 `void` 和 `undefined`、`never` 混成一个词。

### 3.4 四个一起看

```text
any      放弃检查，值随便用、随便传
unknown  值随便进，不收窄不能用
void     函数「没有有意义的返回值」
never    函数回不来，或分支不可能发生
undefined / null  是值；strictNullChecks 下不能随便赋给其它类型
```

---

## 4. interface 和 type 有什么区别

两者都能描述对象形状。新代码里对象用哪个都能过关，别把「团队习惯」说成语言强制。

| | `interface` | `type` |
|---|-------------|--------|
| 对象形状 | ✅ | ✅ |
| 联合 / 交叉 / 元组 / 映射 | 弱（交叉可用 `extends`） | ✅ 一等能力 |
| 声明合并（同名自动 merge） | ✅ | ❌ 同名会冲突 |
| 对类 `implements` | 更常见 | 也可以 |
| 扩展 | `extends` | `&` 或再包一层 |
| 性能 / 报错信息 | 历史上对对象更友好 | 复杂运算时更灵活 |

```ts
interface User {
  id: string
  name: string
}
interface User { // 声明合并，最终两个字段都在
  age: number
}

type ID = string | number
type PartialUser = { [K in keyof User]?: User[K] }
```

**什么时候用 interface：** 公开的对象契约、可能被第三方声明合并的库类型、类的协议。

**什么时候用 type：** 联合、交叉、元组、映射、工具类型、函数别名、`typeof` 推出来的别名。

**项目口径（Valulu）：** 复杂类型外提 `types.ts`；interface **不用 `I` 前缀**（`User` 不是 `IUser`）。对象形状两者都行，同一模块里保持一致比站队更重要。

**错误答法：** 「interface 能继承，type 不能。」——`type` 用 `&` 也能组合。

**加分一句：** 声明合并是双刃剑。写业务类型时，同名 merge 会让人找不到字段从哪来；给别人的 `.d.ts` 扩模块时才需要它。

---

## 5. 联合、交叉与类型收窄

### 5.1 联合 `|` 和交叉 `&`

- 联合：值是其中之一。可用的成员是 **共有** 成员。
- 交叉：必须同时满足。对象交叉等于字段合并；原始类型交叉经常得到 `never`（`string & number`）。

```ts
type A = { kind: 'a', a: number }
type B = { kind: 'b', b: string }
type AB = A | B

function f(x: AB) {
  x.kind // OK
  x.a // Error：B 上没有 a
}
```

### 5.2 收窄（narrowing）

编译器靠控制流把联合变窄：

| 手段 | 例子 |
|------|------|
| `typeof` | `'string' \| 'number' \| 'boolean' \| 'object' \| 'function' \| 'undefined' \| 'symbol' \| 'bigint'` |
| `instanceof` | class 实例 |
| `in` | `'x' in obj` |
| 等值 / 包含 | `===`、`switch`、`includes` |
| 真值 | `if (x)` 去掉 `null \| undefined \| '' \| 0` |
| 自定义守卫 | `function isUser(x: unknown): x is User` |
| 断言函数 | `function assert(x: unknown): asserts x is string` |

注意：`typeof null === 'object'`，收窄 object 时仍要单独排除 `null`。

### 5.3 可辨识联合（Discriminated Union）

前端业务状态机的标准答案。用一个字面量字段（常见叫 `kind` / `type` / `status`）当 tag。

```ts
type LoadState<T>
  = { status: 'idle' }
  | { status: 'loading' }
  | { status: 'ok', data: T }
  | { status: 'error', error: Error }

function text(s: LoadState<User>) {
  switch (s.status) {
    case 'ok':
      return s.data.name
    case 'error':
      return s.error.message
    default:
      return '...'
  }
}
```

**为什么比一堆可选字段好：** `{ data?: T, error?: Error, loading: boolean }` 允许 `loading: true` 同时有 `data` 这种非法态。可辨识联合把非法态从类型里删掉。

**面试场景：** 异步请求四态、IM 消息（文本/图片/系统）、订单状态、WebSocket 事件。

---

## 6. 泛型（中高级分水岭）

泛型 = **类型当参数传**。一套逻辑，多种数据。前端最值钱的用法是请求封装、表格列、列表组件，不是 `identity<T>`。

### 6.1 函数、接口、默认值、约束

```ts
function first<T>(list: T[]): T | undefined {
  return list[0]
}

interface ApiResult<T> {
  code: number
  data: T
}

function pick<T extends object, K extends keyof T>(obj: T, key: K): T[K] {
  return obj[key]
}

function wrap<T = unknown>(value: T) {
  return { value }
}
```

- `extends`：约束上界，才能安全访问字段
- 默认类型参数：调用方可省略
- 多个参数：一个负责数据，一个负责键，很常见

### 6.2 在请求层怎么讲（高频场景）

```ts
function get<T>(url: string): Promise<T> {
  return fetch(url).then(r => r.json() as T) // 注意：as T 仍是信任后端
}

interface User { id: string, name: string }
const user = await get<User>('/api/user')
```

**面试一定要补一句：** 泛型 `T` 不会在运行时校验 JSON。它只约束「调用方按 T 去用」。真要防后端改字段，要用 Zod 或手写 guard，再 `z.infer<typeof schema>` 反推类型，避免两份契约。

### 6.3 在表格 / 列表组件怎么讲

```ts
interface Column<T> {
  title: string
  dataIndex: keyof T
  render?: (value: T[keyof T], record: T) => string
}

function defineColumns<T>(cols: Column<T>[]) {
  return cols
}

interface Order {
  id: string
  amount: number
}

defineColumns<Order>([
  { title: '单号', dataIndex: 'id' },
  { title: '金额', dataIndex: 'amount' },
  { title: '错的', dataIndex: 'price' }, // Error
])
```

这就是八股里那道场景题的骨架：**`dataIndex` 受数据泛型约束，同时允许自定义 render / slot**。slot 在 Vue 里再加一层 `Slots` 类型即可。

### 6.4 TS 5.0 `const` 类型参数（加分）

```ts
function useRoute<const T extends string>(path: T): T {
  return path
}

const r = useRoute('/user') // 类型是 '/user'，不是 string
```

没有 `const` 时，字面量常被放宽成 `string`。配置、路由表、列定义这类 API 很实用。

---

## 7. keyof、typeof、索引访问、映射类型

这是「别手写重复类型」的核心，也是工具类型的实现基础。

```ts
interface User {
  id: string
  name: string
  age: number
}

type UserKeys = keyof User // 'id' | 'name' | 'age'
type Name = User['name'] // string
type UserValues = User[keyof User] // string | number

const user = { id: '1', name: 'Ada' } as const
type UserFromValue = typeof user
```

**`typeof` 两张脸：** 值空间的 JS 运算符（运行时），类型空间的 `typeof`（编译期，取一个值的类型）。面试里说「看它出现在类型位置还是表达式位置」。

### 映射类型

```ts
type Nullable<T> = { [K in keyof T]: T[K] | null }
type ReadonlyUser = { readonly [K in keyof User]: User[K] }
type OptionalUser = { [K in keyof User]?: User[K] }
```

修饰符：

- `+` / `-`：`?` 和 `readonly` 能加也能删
- `-?` 就是 `Required` 的实现

```ts
type MyRequired<T> = { [K in keyof T]-?: T[K] }
```

### 模板字面量类型（近年常考）

```ts
type EventName = 'click' | 'change'
type Handler = `on${Capitalize<EventName>}` // 'onClick' | 'onChange'

type ApiPath = `/api/${'user' | 'order'}`
```

前端用途：事件名、i18n key、CSS 变量名、路由 path 联合。点到为止，不要现场写四层嵌套模板。

---

## 8. 条件类型与 infer（手写题入口）

```ts
type IsString<T> = T extends string ? 'yes' : 'no'
```

### 8.1 分布式条件类型

**裸类型参数**遇上联合，会拆开分别算：

```ts
type Exclude<T, U> = T extends U ? never : T
type T0 = Exclude<'a' | 'b' | 'c', 'a'> // 'b' | 'c'
```

过程：`('a' extends 'a' ? never : 'a') | ('b' extends 'a' ? never : 'b') | ...`

不想分布式，把两边包成元组：

```ts
type NoDistribute<T, U> = [T] extends [U] ? true : false
```

这是手写 `Exclude` / `Extract` 时最常见的追问。

### 8.2 infer：从模式里抠类型

```ts
type MyReturnType<T> = T extends (...args: any) => infer R ? R : never
type MyParameters<T> = T extends (...args: infer P) => any ? P : never
type MyAwaited<T>
  = T extends Promise<infer U>
    ? MyAwaited<U>
    : T
type Head<T> = T extends [infer F, ...unknown[]] ? F : never
type El<T> = T extends (infer U)[] ? U : never
```

**面试口径：** `infer` 只能出现在 `extends` 的真分支模式里，用来声明一个待推断的类型槽位。

---

## 9. 内置工具类型：会用，中高级还要会写

先会选用，再能默写实现。实现几乎全是「映射 + 条件 + infer」。

| 工具类型 | 干什么 | 实现要点 |
|----------|--------|----------|
| `Partial<T>` | 全部可选 | `[K in keyof T]?: T[K]` |
| `Required<T>` | 全部必填 | `-?` |
| `Readonly<T>` | 只读 | `readonly [K in keyof T]` |
| `Pick<T, K>` | 挑字段 | `K extends keyof T`，再映射 |
| `Omit<T, K>` | 去掉字段 | `Pick<T, Exclude<keyof T, K>>` |
| `Record<K, T>` | 键值表 | `[P in K]: T` |
| `Exclude<T, U>` | 联合里删掉 | `T extends U ? never : T` |
| `Extract<T, U>` | 联合里留下 | `T extends U ? T : never` |
| `NonNullable<T>` | 去掉 null/undefined | `Exclude<T, null \| undefined>` |
| `ReturnType<F>` | 函数返回值 | `infer R` |
| `Parameters<F>` | 参数元组 | `infer P` |
| `Awaited<T>` | 解开 Promise | 递归 infer |
| `Uppercase` / `Capitalize` | 字符串字面量 | 模板字面量配套 |

```ts
type MyPick<T, K extends keyof T> = {
  [P in K]: T[P]
}

type MyOmit<T, K extends keyof T> = Pick<T, Exclude<keyof T, K>>

type MyRecord<K extends keyof any, T> = {
  [P in K]: T
}

type DeepPartial<T> = {
  [K in keyof T]?: T[K] extends object ? DeepPartial<T[K]> : T[K]
}
```

`DeepPartial` 是加分题。注意：遇到数组、函数、内置对象要不要递归，是实现细节；面试口述「对象字段递归，函数和数组要单独判断，否则会把方法签名拆烂」。

**`keyof any`：** 等于 `string | number | symbol`，是「能当对象键」的约束，`Record` 的 K 就是这个。

---

## 10. 断言、守卫、as const、satisfies

### 10.1 类型断言不是转换

```ts
const el = document.getElementById('root') as HTMLDivElement
const n = 1 as unknown as string // 双重断言：在撒谎
```

- `as` / `<>` 只告诉编译器「按这个类型理解」，运行时什么都不做
- 不能把完全无关的类型直接断言过去，要先 `as unknown`
- 非空断言 `value!`：你保证不是 `null | undefined`，错了就是运行时炸
- **能收窄就不要断言**。断言是逃逸舱

### 10.2 类型守卫

```ts
function isUser(x: unknown): x is User {
  return typeof x === 'object'
    && x !== null
    && 'id' in x
    && typeof (x as User).id === 'string'
}
```

`x is User` 是谓词：函数返回 true 时，调用点把 x 收窄成 User。这比 `as User` 诚实，因为至少走了运行时检查。

TS 5.5+ 对部分简单谓词能自动推断 `is`，但自定义复杂对象仍建议显式写。

### 10.3 `as const`

```ts
const langs = ['zh', 'en', 'ko', 'vi'] as const
type Lang = typeof langs[number] // 'zh' | 'en' | 'ko' | 'vi'
```

不加 `as const`，`langs` 是 `string[]`，后面所有「只能是这四个语言」的检查都没了。路由表、枚举替代、列配置都靠它。

### 10.4 `satisfies`（4.9+，近年必提）

```ts
const routes = {
  home: '/',
  user: '/user/:id',
} satisfies Record<string, `/${string}`>

routes.home // 仍是 '/'，没有被放宽成 string
```

| | `as const` | 标注 `: Shape` | `satisfies Shape` |
|---|------------|----------------|-------------------|
| 校验形状 | 不校验 | 校验 | 校验 |
| 保留字面量 | 保留 | 常被放宽 | 保留 |

**一句话：** `satisfies` 是「请检查我符合这个形状，但不要把我的类型改成那个形状」。配置对象首选。

---

## 11. enum 还要不要用

```ts
enum Direction {
  Up, // 0
  Down, // 1
}

const enum Direction2 {
  Up = 'UP',
}
```

坑：

1. 数字 enum 有反向映射，产物里是真实对象，和「纯类型」直觉不符
2. `const enum` 会内联，但和 `isolatedModules`（Vite / Babel 转译）不友好，可能拿不到值
3. 和字面量联合相比，enum 更重、tree-shake 更差

**前端主流替代：**

```ts
const Direction = {
  Up: 'UP',
  Down: 'DOWN',
} as const

type Direction = typeof Direction[keyof typeof Direction]
```

**口径：** 新业务代码优先 `as const` 对象 + 字面量联合。接手老代码里的 enum 能读就行，不必在面试里痛骂它，说清取舍即可。

---

## 12. 函数类型：重载、void 回调、协变逆变

### 12.1 重载

写多个声明、一个实现。实现签名要能覆盖所有声明，通常更宽。

```ts
function makeDate(timestamp: number): Date
function makeDate(y: number, m: number, d: number): Date
function makeDate(y: number, m?: number, d?: number): Date {
  return m === undefined ? new Date(y) : new Date(y, m, d)
}
```

前端实际更常用联合参数或函数重载在 `addEventListener` 这种 DOM 类型里见到。能说「先声明后实现，调用点只看见声明」就够。

### 12.2 参数逆变 / 返回值协变（中高级加分）

开启 `strictFunctionTypes`（`strict` 包含它）后：

- **返回值协变：** `() => Dog` 可以赋给 `() => Animal`（返回得更具体，调用方当 Animal 用没问题）
- **参数逆变：** `(a: Animal) => void` 可以赋给 `(d: Dog) => void`（能处理所有 Animal，就一定能处理 Dog）；反过来不行，因为调用方可能传入 Cat

```ts
type Animal = { name: string }
type Dog = Animal & { bark(): void }

type Fn<T> = (x: T) => void

const takeAnimal: Fn<Animal> = (a) => a.name
const takeDog: Fn<Dog> = takeAnimal // OK：参数逆变

const takeDog2: Fn<Dog> = (d) => d.bark()
const takeAnimal2: Fn<Animal> = takeDog2 // Error：万一传入的是 Cat
```

**面试怎么收：** 方法参数是「你能接受多宽的输入」。把只能处理 Dog 的函数交给「可能传入任意 Animal」的地方，是类型漏洞。对象属性是协变（更具体的对象能赋给更宽的类型），函数参数方向相反，所以叫逆变。

方法简写在对象里有时是双变（bivariant）的历史兼容，这是 DOM 事件类型能对上的原因之一。点到即可。

---

## 13. 声明文件与模块边界

运行时没有 `interface`。给 JS 库补类型靠 `.d.ts`。

```ts
// 全局
declare function gtag(...args: unknown[]): void

// 模块补丁（声明合并）
declare module 'some-lib' {
  export function extra(): void
}

// 资源模块（Vite 项目常见）
declare module '*.vue' {
  import type { DefineComponent } from 'vue'
  const component: DefineComponent<object, object, any>
  export default component
}

declare module '*.svg?component' {
  import type { FunctionalComponent } from 'vue'
  const c: FunctionalComponent
  export default c
}
```

**`import type` / `verbatimModuleSyntax`：** 类型导入会在转译时擦掉。值被当类型用时必须 `import type`，否则 `isolatedModules` 下会报「运行时要这个导入，但它只是类型」。

**`skipLibCheck: true`：** 企业默认几乎都会开，避免第三方烂 `.d.ts` 拖垮 `tsc`。不等于跳过自己的类型检查。

**三方库没类型：** 自己写最小 `declare module 'xxx'`，不要把整个入口改成 `any`。

---

## 14. tsconfig 与工程门禁（前端必讲）

### 14.1 和构建的关系

Vite / esbuild **转译** TS，默认 **不做完整类型检查**（为了快）。类型检查是 `tsc --noEmit` 或 Vue 的 `vue-tsc`。

所以会出现：本地 `dev` 好好的，CI 的 type-check 挂了；或者反过来，有人关掉 type-check，带类型错误的代码也能打出包。

**面试怎么讲：**

> 构建能过不代表类型能过。我们把 type-check 单独跑，和 lint 一样当质量门禁，而不是指望 Vite build 帮忙拦。

细节见 [项目工程化-面试版.md](./项目工程化-面试版.md) §3.6。

### 14.2 面试常问的 compilerOptions

| 选项 | 含义 | 前端为什么在意 |
|------|------|----------------|
| `strict` | 一揽子严格（含 `strictNullChecks`、`noImplicitAny`、`strictFunctionTypes` 等） | 新项目应默认开；不开等于阉割 TS |
| `strictNullChecks` | `null` / `undefined` 不能随便赋给其它类型 | 拦住最多的线上空值错误 |
| `noImplicitAny` | 推断失败时不能默默变 `any` | 逼你补边界类型 |
| `isolatedModules` | 每个文件可被单独转译 | Vite/Babel 必需；限制 `const enum`、`export =` |
| `moduleResolution: bundler` | 按打包器规则解析 | Vite 官方推荐，和 Node 的 `NodeNext` 不是一套 |
| `paths` | TS 路径别名 | 必须和 Vite `resolve.alias` 对齐，否则 IDE 红、运行正常或反过来 |
| `skipLibCheck` | 不深查 node_modules 里的 d.ts | 速度；第三方类型冲突时的现实选择 |
| `noEmit` | 只检查不输出 | 打包交给 Vite |
| `jsx: preserve` | 留给 Vue/插件处理 JSX | UniApp / Vue JSX |

脚手架常拆 `tsconfig.app.json`（浏览器）和 `tsconfig.node.json`（`vite.config.ts`），两套 `lib` / `types` 不能混。

### 14.3 别名只改一边的坑

- 只改 Vite alias：运行和打包对，IDE / `vue-tsc` 找不到模块
- 只改 `paths`：编辑器跳转正常，运行时报无法解析

对齐方式：Vite 用 `vite-tsconfig-paths` 或两边写同一套 `@` → `src`。

---

## 15. Vue 3 里怎么用 TS（前端岗主战场）

TS 题经常不单独出，而是嵌在「这个组件的 props 怎么设计」里。

### 15.1 `<script setup lang="ts">`

```vue
<script setup lang="ts">
interface Props {
  title: string
  count?: number
}

const props = withDefaults(defineProps<Props>(), {
  count: 0,
})

const emit = defineEmits<{
  change: [value: number]
  close: []
}>()

const model = defineModel<string>({ required: true })
</script>
```

要点：

- Vue 3.3+ 推荐类型声明式 `defineProps<Props>()`，不要再写运行时 `defineProps({ title: String })` 两套
- `withDefaults` 补可选默认值；默认值不要依赖运行时的 props 对象本身做复杂计算
- `defineEmits` 用命名元组写法（3.3+），比调用签名更直观
- `defineModel`（3.4+）把 `v-model` 收成带类型的 ref，替代手写 `modelValue` + `update:modelValue`
- 复杂 props 外提到 `types.ts`，和仓库约定一致

Options API 遗留：`PropType<T>`。能读即可，新代码不作为第一答案。

### 15.2 泛型组件

```vue
<script setup lang="ts" generic="T extends { id: string }">
defineProps<{
  items: T[]
  selectedId?: T['id']
}>()
</script>
```

`generic` 是 `<script setup>` 的属性，不是一个叫 `defineGeneric` 的 API。表格、下拉、穿梭框这类「数据形状由使用方决定」的组件才需要。

### 15.3 ref、模板 ref、解包

```ts
const count = ref(0) // Ref<number>
count.value++

const inputRef = useTemplateRef<HTMLInputElement>('input') // Vue 3.5+
inputRef.value?.focus()
```

- `ref` 在模板里自动解包，在 script 里要 `.value`
- `reactive` 里的 ref 会解包；`readonly` / 解构要记住丢失响应式（用 `toRefs` / `storeToRefs`）
- 模板 ref 用 `useTemplateRef`，比 `ref(null)` 再断言更干净

### 15.4 Pinia

```ts
interface UserState {
  token: string | null
  name: string
}

export const useUserStore = defineStore('user', {
  state: (): UserState => ({
    token: null,
    name: '',
  }),
  getters: {
    loggedIn: (state): boolean => Boolean(state.token),
  },
})
```

`state` 必须写成返回类型的函数，否则初始化推断成太窄的字面量，后面赋值会红。组件里用 `storeToRefs` 保持解构后的响应式。

### 15.5 和 Alova / 请求库

Method 创建时绑泛型，Hook 把 `data` 推成响应类型。这比 axios 每次 `get<T>` 再 `as T` 更完整——但依然是编译期信任，不是运行时校验。详见 [前端UnoCSS与Alova面试指南.md](./前端UnoCSS与Alova面试指南.md)。

### 15.6 不要为了过编译撒谎

| 坏味道 | 正确做法 |
|--------|----------|
| `as any` 糊 props | 把对象形状写成 interface / 泛型 |
| `$refs.xxx` 全是 any | `useTemplateRef<T>` |
| `reactive(obj as Xxx)` | 让初始值满足类型，或拆 `ref` |
| 第三方组件没类型就 any | 最小 `declare module` 或官方 `@types` |
| `eslint-disable` 关 `@typescript-eslint/no-explicit-any` 全局 | 单点忽略要写原因，公共函数禁止 |

---

## 16. 类型会擦掉：运行时仍要校验

这是区分「背过语法」和「真的用过 TS」的题。

```text
tsc / vue-tsc     编译期：你的代码有没有按约定用
Zod / guard / 后端 运行时：数据是不是真的长这样
浏览器              只看见 JS，interface 不存在
```

```ts
import { z } from 'zod'

const UserSchema = z.object({
  id: z.string(),
  name: z.string(),
  age: z.number().optional(),
})

type User = z.infer<typeof UserSchema>

function parseUser(input: unknown): User {
  return UserSchema.parse(input)
}
```

**什么时候值得上运行时校验：** 公共 API 边界、用户输入、`postMessage`、本地存储、对资金/权限敏感的字段。内部模块之间已经是 TS 调用，不必每个函数都 Zod。

**口径：** 类型是契约文档 + 编译期测试；运行时校验才是防后端/防用户。两份手写类型会漂，所以用 `z.infer` 单源。

---

## 17. 业务场景题（比背 API 更像面试）

### 17.1 表格列既约束 dataIndex，又允许自定义列

见 §6.3。追问 slot：把 `key` 做成 `keyof T | \`custom-${string}\``，自定义 key 走插槽，数据 key 走默认渲染。

### 17.2 请求函数如何既复用又不断言成 any

- 函数泛型 `get<T>`
- 更好：每个 API 模块导出带具体 T 的方法（`@valulu/api` 这种）
- 再好：Schema 推导 T
- 拦截器返回值类型和业务 `data` 解包要对齐，否则全项目被迫 `as`

### 17.3 事件总线 / emit 如何避免字符串魔法

```ts
type Events = {
  'order:created': [id: string]
  'order:paid': [id: string, amount: number]
}

type Emit = <K extends keyof Events>(event: K, ...args: Events[K]) => void
```

模板字面量 + 元组参数，比 `emit(event: string, ...args: any[])` 强一个档次。

### 17.4 多语言 key

`as const` 的文案树 + 递归 `Paths<T>` 模板类型，能让 `t('header.login')` 写错就红。实现可以口述「深度拼接 key」，不必现场写完整递归（注意 TS 递归深度）。

### 17.5 金额 / ID 防混用

```ts
type UserId = string & { readonly brand: unique symbol }
```

结构类型下 `string` 的 UserId 和 OrderId 会混。品牌类型是名义类型的穷人版。项目里金额走 `$b`（bignumber）也是同一类问题：运行时不能用 `number` 硬算，类型上也不该用普通 `number` 冒充金额。

---

## 18. 高频追问速查

**Q：any 和 unknown 有什么区别？**  
都能接任意值。`any` 关闭检查且能赋给任何类型；`unknown` 必须收窄才能用。外部输入用 `unknown`。

**Q：interface 和 type 怎么选？**  
对象形状两者都行。联合/映射用 `type`；需要声明合并用 `interface`。不要用 `I` 前缀。

**Q：类型能防住后端乱返回吗？**  
不能。编译期只检查你怎么用。边界用 Zod 或 guard。

**Q：`??` 和 `||`、和 TS 的关系？**  
`??` 只跳过 `null | undefined`，保留 `0` `''`。和 `strictNullChecks` 一起构成空值策略，不是类型系统特性，但常夹在 TS 题里问。

**Q：`interface` 能当运行时校验吗？**  
不能。会被擦掉。`enum` 和 `namespace` 部分会留到运行时，这正是很多人不用 enum 的原因之一。

**Q：为什么 `const obj: T = { extra: 1 }` 报错，先赋给变量又不报？**  
新鲜对象字面量的多余属性检查。结构类型允许多字段，字面量赋值额外防拼写错误。

**Q：`Pick` 和 `Omit` 的关系？**  
`Omit<T, K> = Pick<T, Exclude<keyof T, K>>`。

**Q：什么是类型守卫？**  
返回 `x is T` 的函数，运行时检查为 true 时，编译器在该分支把 x 当 T。

**Q：`satisfies` 解决什么？**  
既要符合某形状，又要保留推断出的字面量类型。比「`: Shape` 放宽」和「`as const` 不校验」都完整。

**Q：泛型约束为什么要用 `extends`？**  
没有约束，`T` 只能当 unknown 用。`T extends { id: string }` 之后才能读 `id`，并且调用方被要求传入带 id 的值。

**Q：`never` 有什么用？**  
表示不可能。穷尽 `switch`、过滤联合（`Exclude` 的 `never` 分支）、标死循环/抛错函数。

**Q：`declare` 是什么？**  
只声明形状，不生成 JS。给已有 JS / 全局变量 / 资源模块补类型。

**Q：Vite 项目为什么还要 vue-tsc？**  
打包器转译不完整检查类型。类型门禁是另一条命令。

**Q：`strict` 开了还要不要写类型？**  
公共边界要写；内部能推断就推断。`strict` 解决的是空值和隐式 any，不是让你给每个 `const n = 1` 写 `: number`。

**Q：协变逆变是什么？**  
赋值方向：返回值可以更具体（协变），函数参数可以更宽（逆变）。`strictFunctionTypes` 下回调类型才能拦住「只能处理子类却被当成处理父类」。

**Q：过编译的 `as any` 算不算用了 TS？**  
不算。等于把类型系统局部关掉，还留下假安全感。

---

## 19. 面试作答策略

1. **先划边界：** 「我讲的是编译期契约，不是运行时校验。」避免被拽进「那类型有什么用」的抬杠，同时显得你知道擦除。
2. **成对对比：** `any/unknown`、`interface/type`、`as const/satisfies`、`enum/字面量联合`。对比题是 TS 面试的基本盘。
3. **落到组件或请求：** 每讲一个概念，跟一句「表格列 / API data / props 上怎么用」。纯语法题也要主动贴场景。
4. **承认成本：** 第三方 `.d.ts` 质量、过度泛型、`skipLibCheck`。企业要判断力，不要神话 TS。
5. **准备一个项目故事：** 「共享 API 包改字段，PC 和 Mobile 一起红」「表格 Column 用 keyof T」「JSON.parse 后 unknown + Zod」。没有大型故事就用 §6.3 + §16 讲成你会这么做。
6. **手写题先写类型签名再写实现：** `MyPick` 先说 `K extends keyof T`，再写映射。实现写一半也能拿分。

### 建议复习优先级

```text
P0（不过线就难过）：
  any vs unknown vs never vs void
  interface vs type
  联合 / 可辨识联合 / 收窄
  泛型约束 + 请求/组件场景
  Partial Pick Omit Record ReturnType（会用）
  Vue defineProps / defineEmits，禁止 as any
  类型会擦除，后端不可信

P1（中级到中高级区分度）：
  keyof typeof 映射类型
  手写 Pick / Omit / Exclude / ReturnType
  as const + satisfies
  tsconfig strict / isolatedModules / paths 对齐
  vue-tsc 和 Vite 构建分离
  类型守卫、enum vs 字面量对象

P2（冲刺高级 / 类型题较多的厂）：
  infer、分布式条件类型、DeepPartial
  模板字面量类型
  函数参数逆变
  品牌类型、z.infer 单源
  const 类型参数、TS 5.x 新能力
  泛型表格列 + 插槽 key 设计
```

---

## 20. 最小口述稿（8 分钟版）

把下面这段练顺，大多数「你会不会 TypeScript」的初面就过线：

```text
TS 是 JS 的超集，类型只在编译期存在，产物仍是 JS。
我用它管公共边界：组件 props/事件、请求入参和响应、共享包导出。
内部能推断就推断，不把类型写得比业务还长。

any 和 unknown 都能接任意值，但 any 会关掉检查还能赋给别人；
外部 JSON、catch 我用 unknown，收窄或 Zod 之后再用。

对象形状 interface 和 type 都行；联合和工具类型用 type。
业务状态用带 status 的可辨识联合，避免 loading 和 data 同时乱出现。

泛型用在请求 get<T> 和表格 Column<T>，让 dataIndex 只能是数据上的键。
工具类型用 Partial/Pick/Omit，复杂的从已有类型映射，不复制一份。

Vue 里 defineProps 用类型声明，defineEmits 写事件元组，
泛型组件用 script 上的 generic 属性。不为过编译 as any。

Vite 打包不做完整类型检查，CI 里跑 vue-tsc。
类型防的是我们用错约定；后端乱返回要运行时校验。
```

对照 P0 能展开每一句里的「为什么」，再准备一道手写 `Pick`/`ReturnType` 和一道表格列泛型，就覆盖了目前前端岗对 **TypeScript** 的主流考法。
