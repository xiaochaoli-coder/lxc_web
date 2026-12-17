import type { PointTaskNameByLocale, PointTaskStrategy, PointTaskStrategyRun } from '@/views/user/points/center/pointTaskStrategyTypes'
import type { PointTaskItem } from '@/views/user/points/center/pointTaskTypes'
import { api_pointSignDo, api_pointTaskComplete } from '@valulu/api/point'
import { LocaleType } from '@valulu/enums'
import { MessagePlugin } from 'tdesign-vue-next'
import { useRouter } from 'vue-router'
import { usePointTaskStore } from '@/stores/pointTask'
import { useUserStore } from '@/stores/user.ts'
import { $t, openUrl } from '@/utils'

interface StrategyContext {
  router: ReturnType<typeof useRouter>
  buildRegisterInviteUrl: () => string
  beforePointNavigation: (task: PointTaskItem) => void
  beforeNoPointNavigation: () => void
  copyTextToClipboard: (text: string) => Promise<void>
  bumpAfterPointSignSuccess: () => void
  bumpTaskListReload: () => void
}

/**
 * 外链教程类非停留任务：先打开文档，再 `POST /vs-point/task/complete` 落库并刷新任务列表
 */
function runOpenExternalDocThenComplete(
  ctx: StrategyContext,
  url: string
) {
  return async (task: PointTaskItem) => {
    if (!task.taskKey) {
      MessagePlugin.warning($t('points.taskMissingKey')).then()
      return
    }
    openUrl(url)
    try {
      await api_pointTaskComplete({ taskKey: task.taskKey })
      ctx.bumpTaskListReload()
    } catch {
      // 错误由 alova 统一处理
    }
  }
}

/**
 * 四语言任务名，与 `packages/alertTemplate/types` 的 `title` 结构一致
 */
function tn(zh: string, tw: string, en: string, vi: string): PointTaskNameByLocale {
  return {
    [LocaleType.ZH_CN]: zh,
    [LocaleType.ZH_TW]: tw,
    [LocaleType.EN_US]: en,
    [LocaleType.VI_VN]: vi
  }
}

const DEFAULT_PRIMARY_BUTTON = tn('去完成', '去完成', 'Go', 'Hoàn thành')

let signDailyInFlight = false

/** VIP 分项购买：仅占位跳转，完成由服务端触发（见 `pointServerOnlyTasks`） */
function runNavigateVipPurchase(ctx: StrategyContext): PointTaskStrategyRun {
  return () => {
    ctx.beforeNoPointNavigation()
    ctx.router.push({ name: 'VIP' })
  }
}

/**
 * 与 `GET /vs-point/task/list` 对照（示例见 `123.json`）：
 *
 * **新增 taskKey**
 * - `DAILY_COMMENT`：发布评论（落地社区首页，与发帖同页）
 * - `DAILY_SUBSCRIBE_VIP_MONTH` / `DAILY_SUBSCRIBE_VIP_QUARTER` / `DAILY_SUBSCRIBE_VIP_YEAR`：订阅 VIP 月/季/年
 * - `DAILY_SUBSCRIBE_SVIP_MONTH` / `DAILY_SUBSCRIBE_SVIP_QUARTER` / `DAILY_SUBSCRIBE_SVIP_YEAR`：订阅 SVIP 月/季/年
 *
 * 以上与 **`DAILY_COMMENT`**：**仅跳转**；不设停留 pending、不参与客户端计时、不在此调 complete；服务端驱动完成及停留字段若误配置时亦以 `pointServerOnlyTasks` 为准，不发起 stay/start。
 *
 * **细项替代旧键**：不再使用 `DAILY_SUBSCRIBE_VIP`、`DAILY_SUBSCRIBE_SVIP` 聚合键。
 *
 * **Tab 分类**：`NOVICE_INVITE`、`NOVICE_RECHARGE` 等可能与每日任务同为 `taskType: 2`，列表 Tab 以 `taskKey` 前缀 `NOVICE_` / `DAILY_` 为准（见 `pointTaskGrouping.ts`）。
 */
const STRATEGY_DEFS: Array<{
  key: string
  taskName: PointTaskNameByLocale
  primaryButtonLabel?: PointTaskNameByLocale
  run: (ctx: StrategyContext) => PointTaskStrategyRun
}> = [
  {
    key: 'SIGN_DAILY',
    taskName: tn('每日签到', '每日簽到', 'Daily check-in', 'Điểm danh hằng ngày'),
    primaryButtonLabel: tn('签到', '簽到', 'Check in', 'Điểm danh'),
    run: ctx => async () => {
      if (signDailyInFlight) return
      signDailyInFlight = true
      try {
        ctx.beforeNoPointNavigation()
        await api_pointSignDo()
        MessagePlugin.success($t('points.signSuccess')).then()
        ctx.bumpAfterPointSignSuccess()
      } catch {
        // 错误由 alova 统一处理
      } finally {
        signDailyInFlight = false
      }
    }
  },
  {
    key: 'NOVICE_REGISTER',
    taskName: tn('注册账号', '註冊帳號', 'Register an account', 'Đăng ký tài khoản'),
    run: ctx => task => {
      ctx.beforePointNavigation(task)
      ctx.router.push({ path: '/login', query: { type: 'register' } })
    }
  },
  {
    key: 'NOVICE_RECHARGE',
    taskName: tn('有效邀请（充值）', '有效邀請（儲值）', 'Valid invite (deposit)', 'Mời hợp lệ (nạp)'),
    run: ctx => async () => {
      ctx.beforeNoPointNavigation()
      const url = ctx.buildRegisterInviteUrl()
      await ctx.copyTextToClipboard(url)
    }
  },
  {
    key: 'NOVICE_INVITE',
    taskName: tn('邀请新用户注册', '邀請新用戶註冊', 'Invite new users to register', 'Mời người dùng mới đăng ký'),
    run: ctx => task => {
      ctx.beforePointNavigation(task)
      ctx.router.push('/user/invite')
    }
  },
  {
    key: 'NOVICE_MAIN_FUND',
    taskName: tn('首次点击主力资金', '首次點擊主力資金', 'View main fund for the first time', 'Lần đầu xem dòng tiền chính'),
    run: ctx => task => {
      ctx.beforePointNavigation(task)
      ctx.router.push({ name: 'WhaleFlow' })
    }
  },
  {
    key: 'NOVICE_MAIN_COST',
    taskName: tn('首次点击主力成本', '首次點擊主力成本', 'View main cost for the first time', 'Lần đầu xem cost chính'),
    run: ctx => task => {
      ctx.beforePointNavigation(task)
      ctx.router.push({ name: 'MainCost' })
    }
  },
  {
    key: 'NOVICE_FILTER',
    taskName: tn('首次使用筛选功能', '首次使用篩選功能', 'Use filter for the first time', 'Lần đầu dùng bộ lọc'),
    run: ctx => task => {
      ctx.beforePointNavigation(task)
      ctx.router.push({ name: 'GEMsFilters' })
    }
  },
  {
    key: 'DAILY_VIEW_COST',
    taskName: tn('查看主力成本页面', '查看主力成本頁面', 'View main cost page', 'Xem trang cost chính'),
    run: ctx => task => {
      ctx.beforePointNavigation(task)
      ctx.router.push({ name: 'MainCost' })
    }
  },
  {
    key: 'DAILY_VIEW_FUND',
    taskName: tn('查看主力资金页面', '查看主力資金頁面', 'View main fund page', 'Xem trang dòng tiền chính'),
    run: ctx => task => {
      ctx.beforePointNavigation(task)
      ctx.router.push({ name: 'WhaleFlow' })
    }
  },
  {
    key: 'DAILY_VIEW_FLOW_HISTORY',
    taskName: tn('查看资金流历史页面', '查看資金流歷史頁面', 'View fund flow history', 'Xem lịch sử dòng vốn'),
    run: ctx => task => {
      ctx.beforePointNavigation(task)
      ctx.router.push({ name: 'FundFlowHistory' })
    }
  },
  {
    key: 'DAILY_VIEW_TOKEN_DETAIL',
    taskName: tn('查看代币详情页', '查看代幣詳情頁', 'View token detail page', 'Xem chi tiết token'),
    run: ctx => task => {
      ctx.beforePointNavigation(task)
      ctx.router.push({ name: 'Token', query: { keyword: '1' } })
    }
  },
  {
    key: 'DAILY_VIEW_FEATURED_POST',
    taskName: tn('查看精选贴', '查看精選貼', 'View featured posts', 'Xem bài nổi bật'),
    run: ctx => task => {
      ctx.beforePointNavigation(task)
      ctx.router.push('/community/home/featured')
    }
  },
  {
    key: 'DAILY_SHARE',
    taskName: tn('分享', '分享', 'Share', 'Chia sẻ'),
    run: ctx => () => {
      ctx.beforeNoPointNavigation()
      ctx.router.push('/community/home/index')
    }
  },
  {
    key: 'DAILY_POST',
    taskName: tn('发布帖子', '發布貼文', 'Publish a post', 'Đăng bài'),
    run: ctx => task => {
      ctx.beforePointNavigation(task)
      ctx.router.push('/community/home/index')
    }
  },
  {
    key: 'DAILY_COMMENT',
    taskName: tn('发布评论', '發布評論', 'Post a comment', 'Đăng bình luận'),
    run: ctx => () => {
      ctx.beforeNoPointNavigation()
      ctx.router.push('/community/home/index')
    }
  },
  {
    key: 'DAILY_SUBSCRIBE_VIP_MONTH',
    taskName: tn('订阅VIP月卡', '訂閱 VIP 月卡', 'Subscribe to VIP (monthly)', 'Đăng ký VIP tháng'),
    run: runNavigateVipPurchase
  },
  {
    key: 'DAILY_SUBSCRIBE_VIP_QUARTER',
    taskName: tn('订阅VIP季卡', '訂閱 VIP 季卡', 'Subscribe to VIP (quarterly)', 'Đăng ký VIP quý'),
    run: runNavigateVipPurchase
  },
  {
    key: 'DAILY_SUBSCRIBE_VIP_YEAR',
    taskName: tn('订阅VIP年卡', '訂閱 VIP 年卡', 'Subscribe to VIP (yearly)', 'Đăng ký VIP năm'),
    run: runNavigateVipPurchase
  },
  {
    key: 'DAILY_SUBSCRIBE_SVIP_MONTH',
    taskName: tn('订阅SVIP月卡', '訂閱 SVIP 月卡', 'Subscribe to SVIP (monthly)', 'Đăng ký SVIP tháng'),
    run: runNavigateVipPurchase
  },
  {
    key: 'DAILY_SUBSCRIBE_SVIP_QUARTER',
    taskName: tn('订阅SVIP季卡', '訂閱 SVIP 季卡', 'Subscribe to SVIP (quarterly)', 'Đăng ký SVIP quý'),
    run: runNavigateVipPurchase
  },
  {
    key: 'DAILY_SUBSCRIBE_SVIP_YEAR',
    taskName: tn('订阅SVIP年卡', '訂閱 SVIP 年卡', 'Subscribe to SVIP (yearly)', 'Đăng ký SVIP năm'),
    run: runNavigateVipPurchase
  },
  {
    key: 'NOVICE_POST',
    taskName: tn('首次社区发帖', '首次社區發文', 'First community post', 'Lần đầu đăng bài cộng đồng'),
    run: ctx => task => {
      ctx.beforePointNavigation(task)
      ctx.router.push('/community/home/index')
    }
  },
  {
    key: 'NOVICE_SUBSCRIBE_PAGE',
    taskName: tn('首次点击订阅页面', '首次點擊訂閱頁面', 'View subscription page for the first time', 'Lần đầu mở trang đăng ký'),
    run: ctx => task => {
      ctx.beforePointNavigation(task)
      ctx.router.push({ name: 'VIP' })
    }
  },
  {
    key: 'NOVICE_TUTORIAL_FUND_MOVE',
    taskName: tn('查看资金异动教程', '查看資金異動教學', 'Fund flow tutorial', 'Hướng dẫn biến động vốn'),
    run: ctx =>
      runOpenExternalDocThenComplete(
        ctx,
        'https://valuescan-1.gitbook.io/valuescan/wu-yi-dong-kan-zhang-jian-kong'
      )
  },
  {
    key: 'NOVICE_TUTORIAL_OPPORTUNITY',
    taskName: tn('查看机会监控教程', '查看機會監控教學', 'Opportunity monitor tutorial', 'Hướng dẫn theo dõi cơ hội'),
    run: ctx =>
      runOpenExternalDocThenComplete(
        ctx,
        'https://valuescan-1.gitbook.io/valuescan/liu-ji-hui-kan-zhang-jian-kong'
      )
  },
  {
    key: 'NOVICE_TUTORIAL_RISK',
    taskName: tn('查看风险看跌教程', '查看風險看跌教學', 'Risk & bearish tutorial', 'Hướng dẫn rủi ro & giảm giá'),
    run: ctx =>
      runOpenExternalDocThenComplete(
        ctx,
        'https://valuescan-1.gitbook.io/valuescan/qi-feng-xian-kan-die-jian-kong'
      )
  },
  {
    key: 'NOVICE_TUTORIAL_DETAIL',
    taskName: tn('查看详情页教程', '查看詳情頁教學', 'Detail page tutorial', 'Hướng dẫn trang chi tiết'),
    run: ctx =>
      runOpenExternalDocThenComplete(
        ctx,
        'https://valuescan-1.gitbook.io/valuescan/ba-zhu-li-ya-li-zhi-cheng-wei-jie-du'
      )
  },
  {
    key: 'DAILY_POST_FEATURED',
    taskName: tn('帖子被设为精选', '貼文被設為精選', 'Post featured by editors', 'Bài được chọn nổi bật'),
    run: ctx => () => {
      ctx.beforeNoPointNavigation()
      ctx.router.push('/community/home/index')
    }
  }
]

const displayNameByKey = new Map<string, PointTaskNameByLocale>(
  STRATEGY_DEFS.map(d => [d.key, d.taskName])
)

async function copyTextToClipboardImpl(text: string) {
  if (!navigator.clipboard) {
    MessagePlugin.error('当前环境不支持剪贴板，请使用 HTTPS 或安全上下文').then()
    return
  }
  try {
    await navigator.clipboard.writeText(text)
    MessagePlugin.success($t('common.copySuccess')).then()
  } catch {
    MessagePlugin.error('复制失败').then()
  }
}

/**
 * 展示用：优先 `STRATEGY_DEFS` 中写死的多语言名，无配置时回退接口 `task.taskName`
 */
export function getPointTaskDisplayName(task: PointTaskItem, locale: LocaleType): string {
  const key = task.taskKey
  if (!key) return task.taskName
  const m = displayNameByKey.get(key)
  if (m) {
    const t = m[locale]
    if (t) return t
  }
  return task.taskName
}

/** 任务列表主按钮：有 `primaryButtonLabel` 用策略配置，否则「去完成」四语言 */
export function getPointTaskPrimaryActionLabel(task: PointTaskItem, locale: LocaleType): string {
  const key = task.taskKey
  if (key) {
    const def = STRATEGY_DEFS.find(d => d.key === key)
    if (def?.primaryButtonLabel) {
      const t = def.primaryButtonLabel[locale]
      if (t) return t
    }
  }
  return DEFAULT_PRIMARY_BUTTON[locale] ?? DEFAULT_PRIMARY_BUTTON[LocaleType.ZH_CN]
}

/** 任务列表副文案（接口 taskDesc / 停留秒数 / 默认说明），与 TodoList 一致 */
export function getPointTaskSecondaryDescription(task: PointTaskItem): string {
  if (task.taskDesc) return task.taskDesc
  const sec = Number(task.staySeconds) || 0
  if (sec > 0) return $t('points.staySecondsHint', { sec })
  return $t('points.defaultTaskDesc')
}

/**
 * 积分任务 taskKey → 多语言名 + 行为
 */
export function usePointTaskStrategies() {
  const router = useRouter()
  const userStore = useUserStore()
  const pointTaskStore = usePointTaskStore()

  function buildRegisterInviteUrl() {
    const code = userStore.userInfo?.inviteCode ?? ''
    return `${window.location.origin}/login?type=register&invite=${encodeURIComponent(code)}`
  }

  function beforePointNavigation(task: PointTaskItem) {
    pointTaskStore.preparePendingBeforeTaskNavigation(task)
  }

  function beforeNoPointNavigation() {
    pointTaskStore.clearPendingStay()
  }

  const ctx: StrategyContext = {
    router,
    buildRegisterInviteUrl,
    beforePointNavigation,
    beforeNoPointNavigation,
    copyTextToClipboard: copyTextToClipboardImpl,
    bumpAfterPointSignSuccess: () => pointTaskStore.bumpAfterPointSignSuccess(),
    bumpTaskListReload: () => pointTaskStore.bumpTaskListReload()
  }
  const strategies = new Map(
    STRATEGY_DEFS.map(d => {
      const run: PointTaskStrategyRun = d.run(ctx)
      const strategy: PointTaskStrategy = { taskName: d.taskName, run }
      return [d.key, strategy] as [string, PointTaskStrategy]
    })
  )

  function runByTaskKey(task: PointTaskItem) {
    const key = task.taskKey
    if (!key) {
      MessagePlugin.warning($t('points.taskMissingKey')).then()
      return
    }
    const entry = strategies.get(key)
    if (!entry) {
      MessagePlugin.warning($t('points.taskNoStrategy', { key })).then()
      return
    }
    const result = entry.run(task)
    if (result && typeof (result as Promise<void>).then === 'function') {
      void (result as Promise<void>).catch(err => console.error(err))
    }
  }

  return {
    strategies,
    runByTaskKey
  }
}
