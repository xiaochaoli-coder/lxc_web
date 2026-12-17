import type { Method } from 'alova'
import type { DialogInstance } from 'tdesign-vue-next'
import { api_refresh } from '@valulu/api/authority'
import { api_getTicket } from '@valulu/api/ticket'
import { StorageKeyType, UserRole } from '@valulu/enums'
import { createAlova } from 'alova'
import adapterFetch from 'alova/fetch'
import VueHook from 'alova/vue'
import CryptoJS from 'crypto-js'
import { MessagePlugin } from 'tdesign-vue-next'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import $inviteCode from '@/components/InputInviteCode'
import { router } from '@/plugins/router'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'
import { $t, parseI18nString } from '@/utils'
import { trackApiCall } from '@/utils/antiCrawler'
import { applyDeviceFingerprintHeaders } from '@/utils/antiCrawler/headers'
import { isCurrentAppEmbeddedRoute } from '@/utils/appEmbeddedRoutes'
import { VLocalStorage } from '@/utils/storage'
import { postHttpResError, postHttpResThrow } from '@/views/appTvChart/bridge/post'

export enum CodeType {
  SUCCESS = 200, // 成功
  NOT_LOGIN = 401, // 未登录
  TICKET_EXPIRED = 403, // ticket过期
  TOKEN_EXPIRED = 4000, // 短token过期
  ACCOUNT_DISABLED = 4001, // 账号禁用
  ACCOUNT_EXPIRED = 4002, // 账号下线（短token长时间未刷新或者被挤下线）
  NOT_INVITE = 4003, // 无邀请码
  NO_PERMISSION = 4403, // 无权限，针对需要vip权限的接口(游客-普通用户-会员)
  INVITE_INVITED = 6004, // 邀请码无效
  TOKEN_ACCOUNT_NOT_EXIST = 6005, // 用户币种账户不存在
  TOKEN_ACCOUNT_BALANCE_LACK = 6006, // 币种账户可用余额不足
  TOKEN_ACCOUNT_FREEZE_BALANCE_LACK = 6007, // 币种账户冻结余额不足
  LOGIN_EXPIRED = 7009, // 长token过期
  NOT_VIP = 9997, // 非VIP
  UNKNOWN_ERROR = 9999, // 未知错误
  META_MASK_REGISTER_PAUSED = 4006, // MetaMask注册已暂停开放，请使用邮箱注册
  REGISTER_IP_LIMIT = 4007, // 该IP注册账号已达上限
  REGISTER_DEVICE_LIMIT = 4008, // 该设备注册账号已达上限
  IP_FEATURE_FORBIDDEN = 20001, // IP 功能封禁
  // 权益相关状态码(没必要全局处理，但是与后端协商无果，只能先在这里跳过，业务中处理)
  VIP_BENEFIT_OTHER = 10000, // 领取了其他类型的权益
  VIP_BENEFIT_NOT_EXIST = 10001, // 权益不存在
  VIP_BENEFIT_HAS_RECEIVED = 10002, // 权益已领取
  VIP_BENEFIT_RECEIVE_LOCK = 10003, // 领取会员权益频繁
  VIP_BENEFIT_RECEIVE_TYPE_NOT_SAME = 10004, // 此加时权益类型与当前身份类型冲突，无法生效。
  WITHDRAW_OTHER = 12000, // 提现异常
  WITHDRAW_PROCESSING = 12001, // 您有提现申请正在处理中
  WITHDRAW_AMOUNT_ERROR = 12002, // 提现金额有误
  WITHDRAW_MIN_AMOUNT_NOT_REACHED = 12003, // 未达到最小提现金额
  WITHDRAW_NETWORK_ERROR = 12004, // 选择提现网络有误
  WITHDRAW_ADDRESS_ERROR = 12005, // 提现地址有误
  WITHDRAW_FEE_CHANGED = 12006, // 手续费发生变化，请刷新后再尝试
  WITHDRAW_OPERATION_FREQUENT = 12007, // 提现操作频繁
  // 社区相关状态码
  COMMUNITY_OTHER = 13000, // 社区异常
  COMMUNITY_OPERATION_FREQUENT = 13001, // 社区操作频繁
  COMMUNITY_POST_NOT_EXIST = 13002, // 社区帖子不存在
  COMMUNITY_AUTH_DENIED = 13003, // 社区操作无权限
  COMMUNITY_STATUS_ERROR = 13004, // 社区帖子状态异常
  COMMUNITY_POST_TYPE_ERROR = 13005, // 社区帖子类型错误
  COMMUNITY_MEDIA_URL_ERROR = 13006, // 社区帖子媒体地址错误
  COMMUNITY_POST_COMMENT_NOT_EXIST = 13007, // 评论不存在
  COMMUNITY_POST_COMMENT_DISABLED = 13008, // 该帖子已关闭评论
  COMMUNITY_USER_COMMENT_BANNED = 13009, // 您已被禁言，暂时无法评论
  COMMUNITY_POST_COMMENT_VIOLATION = 13010, // 内容包含违规信息
  COMMUNITY_POST_COMMENT_LENGTH = 13011, // 评论字数需在1～500字之间
  COMMUNITY_POST_COMMENT_EMPTY = 13012, // 评论内容不能为空
  COMMUNITY_COMMENT_ALREADY_REPORTED = 13013, // 您已举报过该评论
  COMMUNITY_FOLLOW_SELF = 13020, // 不能关注自己
  COMMUNITY_FOLLOW_ALREADY = 13021, // 已关注该用户
  COMMUNITY_FOLLOW_NOT_EXIST = 13022, // 未关注该用户
  COMMUNITY_FOLLOW_FREQUENT = 13023, // 操作过于频繁，请稍后再试
  COMMUNITY_FOLLOW_LIMIT_REACHED = 13024, // 关注已达上限
  COMMUNITY_POST_DAILY_LIMIT = 13025, // 发帖过于频繁
  COMMUNITY_UPLOAD_HOURLY_LIMIT = 13026, // 上传过于频繁，请稍后再试
  COMMUNITY_PROFILE_PIN_LIMIT = 13027, // 置顶帖子最多3条
  COMMUNITY_TOPIC_COUNT_LIMIT = 13028, // 话题数量不能超过10个
  COMMUNITY_TOPIC_BLACKLIST_HIT = 13029, // 话题包含违规内容
  COMMUNITY_TOPIC_NOT_EXIST = 13030, // 话题不存在
  COMMUNITY_TOPIC_BLOCKED = 13031, // 话题已屏蔽
  COMMUNITY_TOPIC_PIN_LIMIT = 13032, // 置顶话题最多3个
  COMMUNITY_TOPIC_BLACKLIST_DUPLICATE = 13033, // 黑名单词已存在
  COMMUNITY_FEEDBACK_TOPIC_NOT_EXIST = 13034, // 反馈话题已禁用或不存在
  COMMUNITY_CONTENT_UNSAFE = 13035, // 社区内容包含不安全信息
  COMMUNITY_CONTENT_TOO_LARGE = 13036, // 社区内容长度超过限制
  COMMUNITY_EXTERNAL_RESOURCE_NOT_ALLOWED = 13037, // 社区内容包含未授权的外部资源
  // ValueClaw /valueclaw/*（业务码 16000–16999，与文档一致）
  VALUE_CLAW_AI_SERVICE_NOT_ACTIVE = 16001, // AI 服务未开通
  VALUE_CLAW_CHAT_QUOTA_EXHAUSTED = 16002, // 对话额度已用尽
  VALUE_CLAW_SERVICE_BUSY = 16003, // 服务繁忙
  VALUE_CLAW_AI_SERVICE_ERROR = 16004, // AI 服务异常
  VALUE_CLAW_AI_RESPONSE_TIMEOUT = 16005, // AI 响应超时
  VALUE_CLAW_TG_BOT_UNAVAILABLE = 16006, // 暂无可用 TG Bot
  VALUE_CLAW_TG_AUTH_LINK_EXPIRED = 16007, // TG 授权链接已过期
  VALUE_CLAW_FLASH_SALE_SOLD_OUT = 16022, // 秒杀名额已抢完
  VALUE_CLAW_INTERPRETATION_TYPE_INVALID = 16044, // 解读类型无效
  VALUE_CLAW_INTERPRETATION_LANGUAGE_INVALID = 16045, // 解读语言无效
  VALUE_CLAW_INTERPRETATION_TOKEN_NOT_FOUND = 16046, // 解读代币不存在
  // 积分（vs-point）
  POINT_TASK_NOT_EXIST = 17001,
  POINT_TASK_TOTAL_LIMIT_REACHED = 17002,
  POINT_TASK_DAILY_LIMIT_REACHED = 17003,
  POINT_STAY_TOKEN_INVALID = 17004,
  POINT_STAY_TIME_NOT_ENOUGH = 17005,
  POINT_ALREADY_SIGNED = 17006,
  // 积分商城（mall）
  MALL_PRODUCT_NOT_FOUND = 17013, // 商品不存在或已下架
  MALL_MEMBER_CONFLICT_VIP = 17014, // 您已是VIP，需先过期或联系客服后再兑换SVIP
  MALL_MEMBER_CONFLICT_SVIP = 17015, // 您已是SVIP，无需兑换VIP
  MALL_INSUFFICIENT_POINTS = 17016, // 积分余额不足
  MALL_EXCHANGE_LIMIT_REACHED = 17018, // 该优惠活动兑换次数已达上限
  MALL_DISCOUNT_NOT_ACTIVE = 17019, // 当前无可用折扣活动
  MALL_EXCHANGE_LOCKED = 17020, // 操作频繁，请稍后重试
  MALL_CUSTOM_MEMBER_TYPE_INVALID = 17021, // 自定义兑换会员类型无效
  MALL_CUSTOM_HOURS_BELOW_MIN = 17022, // 兑换小时数未达最低要求
  MALL_CUSTOM_HOURS_ABOVE_MAX = 17023, // 兑换小时数超过上限
  // Bitget API 交易（21xxx）
  BITGET_BIND_PHONE_OR_GOOGLE_AUTH = 21062, // 需在 Bitget 绑定手机号或 Google 验证器
  // TG通道设置
  TG_OTHER = 14000, // TG异常
  TG_BIND_EXIST = 14001, // 请先解绑
  TG_BOT_TOKEN_ERROR = 14002, // 无效的TgBotToken
  TG_BIND_ERROR = 14003, // 绑定失败，该BOT已绑定其他账号
  TG_BOT_NAME_DUPLICATE = 14004, // Bot名称已存在
  TG_BOT_NOT_FOUND = 14005, // Bot不存在或无权操作
  TG_MESSAGE_TYPE_INVALID = 14006, // 消息类型不存在
  // 交易API
  CREDENTIAL_NOT_FOUND = 21040, // API Key不存在
  CREDENTIAL_FROZEN = 21041, // API Key已被冻结，暂时无法使用
  CREDENTIAL_DUPLICATE = 21042, // 该API Key已绑定，请勿重复绑定
  CREDENTIAL_LIMIT_EXCEEDED = 21043, // API Key绑定数量已达上限
  CREDENTIAL_VERIFY_FAIL = 21044, // API Key验证失败，请检查权限、IP白名单和凭证是否正确
  CREDENTIAL_HAS_ACTIVE_ORDERS = 21045, // 存在未完成订单，请先撤单后再删除
  CREDENTIAL_ACCOUNT_TYPE_UNKNOWN = 21046, // 无法识别账户类型，请检查API Key权限配置
  // ValueClaw 最新错误码
  VALUE_CLAW_SWITCH_LOCKED = 16008,
  VALUE_CLAW_SWITCH_IN_PROGRESS = 16009,
  VALUE_CLAW_ACTIVATION_CODE_REQUIRED = 16010,
  VALUE_CLAW_ACTIVATION_CODE_INVALID = 16011,
  VALUE_CLAW_ACTIVATION_CODE_USED = 16012,
  VALUE_CLAW_TASK_NOT_FOUND = 16013,
  VALUE_CLAW_TASK_INVALID_CRON = 16014,
  VALUE_CLAW_TASK_LIMIT_REACHED = 16015,
  VALUE_CLAW_TASK_SESSION_INVALID = 16016,
  VALUE_CLAW_TASK_UNAUTHORIZED = 16017,
  VALUE_CLAW_ACTIVATION_CODE_ATTEMPT_EXCEEDED = 16018,
  VALUE_CLAW_FLASH_SALE_NOT_FOUND = 16019,
  VALUE_CLAW_FLASH_SALE_NOT_IN_PROGRESS = 16020,
  VALUE_CLAW_FLASH_SALE_ALREADY_GRABBED = 16021,
  VALUE_CLAW_SERVICE_EXPIRED = 16023,
  VALUE_CLAW_TASK_INVALID_TIME_RANGE = 16024,
  VALUE_CLAW_TASK_END_TIME_TOO_FAR = 16025,
  VALUE_CLAW_MESSAGE_TOO_LONG = 16026,
  VALUE_CLAW_VIP_REQUIRED = 16027,
  VALUE_CLAW_TASK_STATUS_INVALID = 16040,
  VALUE_CLAW_TASK_OPERATION_NOT_ALLOWED = 16041,
  VALUE_CLAW_TASK_NO_TRIGGER_IN_RANGE = 16042,
  VALUE_CLAW_SESSION_TYPE_INVALID = 16043,
  // 交易相关最新错误码
  TRADE_PWD_NOT_SET = 21001,
  TRADE_PWD_ALREADY_SET = 21002,
  TRADE_PWD_WRONG = 21003,
  TRADE_PWD_LOCKED_ERR = 21004,
  TRADE_PWD_SAME_AS_OLD = 21005,
  TRADE_PWD_TOKEN_INVALID = 21006,
  TRADE_PWD_VERIFY_CODE_ERROR = 21007,
  TRADE_PWD_DISABLED = 21008,
  TRADE_PWD_RESET_EMAIL_NOT_FOUND = 21009,
  TRADE_PWD_RESET_CODE_SEND_TOO_FREQUENT = 21010,
  TRADE_PWD_RESET_CODE_RETRY_LIMIT = 21011,
  API_TRADE_DUPLICATE_ORDER = 21030,
  API_TRADE_RATE_LIMIT_USER = 21031,
  API_TRADE_RATE_LIMIT_IP = 21032,
  API_TRADE_ORDER_NOT_FOUND = 21033,
  API_TRADE_ORDER_STATUS_INVALID = 21034,
  API_TRADE_POSITION_NOT_FOUND = 21035,
  API_TRADE_POSITION_CHANGED = 21036,
  API_TRADE_ACTION_IN_PROGRESS = 21037,
  API_TRADE_TPSL_MODE_INVALID = 21038,
  API_TRADE_TPSL_SIZE_EXCEEDED = 21039,
  CREDENTIAL_FAST_API_DISABLED = 21047,
  CREDENTIAL_FAST_API_CONFIG_ERROR = 21048,
  CREDENTIAL_FAST_API_INVALID_SESSION = 21049,
  EXCHANGE_SIGN_ERROR = 21050,
  EXCHANGE_PERMISSION_DENIED = 21051,
  EXCHANGE_INSUFFICIENT_BALANCE = 21052,
  EXCHANGE_ORDER_NOT_FOUND = 21053,
  EXCHANGE_SYMBOL_NOT_FOUND = 21054,
  EXCHANGE_PRICE_INVALID = 21055,
  EXCHANGE_SIZE_INVALID = 21056,
  EXCHANGE_RATE_LIMIT = 21057,
  EXCHANGE_SERVICE_UNAVAILABLE = 21058,
  EXCHANGE_UNKNOWN_NEED_CONFIRM = 21059,
  FUTURES_LEVERAGE_NOT_FOUND = 21060,
  FUTURES_REVERSE_PARTIAL_UNSUPPORTED = 21064,
  FUTURES_REVERSE_AVAILABLE_SIZE_INSUFFICIENT = 21065,
  FUTURES_REVERSE_DUPLICATE = 21066,
  FUTURES_REVERSE_REQUEST_ID_CONFLICT = 21067,
  FUTURES_REVERSE_ACTION_NOT_FOUND = 21068,
  FUTURES_REVERSE_SIZE_INVALID = 21069,
  CREDENTIAL_FAST_API_CALLBACK_FAILED = 21061,
  CREDENTIAL_SECRET_UPDATE_NOT_SUPPORTED = 21063,
  TRADE_ORDER_NOT_FOUND = 21070,
  TRADE_ORDER_CANCEL_NOT_ALLOWED = 21071,
  TRADE_ORDER_ALREADY_TERMINAL = 21072,
  TRADE_ORDER_SYNC_TOO_FREQUENT = 21073,
  FINANCE_SYNC_LOCK_CONFLICT = 21080,
  FINANCE_SYNC_CREDENTIAL_NOT_FOUND = 21081,
  FINANCE_SYNC_FAILED = 21082
}

export interface ApiBusinessError extends Error {
  code: number
  stateMsg: string
}

let dialogInstance: DialogInstance | null = null

const latestErrorMessages: Partial<Record<CodeType, string>> = {
  [CodeType.VALUE_CLAW_SWITCH_LOCKED]: '切换正在进行中，请稍后重试',
  [CodeType.VALUE_CLAW_SWITCH_IN_PROGRESS]: '模型切换中，请稍后对话',
  [CodeType.VALUE_CLAW_ACTIVATION_CODE_REQUIRED]: '请输入 ValueClaw 开通码',
  [CodeType.VALUE_CLAW_ACTIVATION_CODE_INVALID]: 'ValueClaw 开通码无效或已过期',
  [CodeType.VALUE_CLAW_ACTIVATION_CODE_USED]: 'ValueClaw 开通码已被使用',
  [CodeType.VALUE_CLAW_TASK_NOT_FOUND]: '定时任务不存在',
  [CodeType.VALUE_CLAW_TASK_INVALID_CRON]: '定时任务 cron 表达式无效',
  [CodeType.VALUE_CLAW_TASK_LIMIT_REACHED]: '启用中的定时任务数量已达上限',
  [CodeType.VALUE_CLAW_TASK_SESSION_INVALID]: '原会话不存在或不可写',
  [CodeType.VALUE_CLAW_TASK_UNAUTHORIZED]: '定时任务接口鉴权失败',
  [CodeType.VALUE_CLAW_ACTIVATION_CODE_ATTEMPT_EXCEEDED]: '今日开通码输入次数已达上限，请明日再试',
  [CodeType.VALUE_CLAW_FLASH_SALE_NOT_FOUND]: '秒杀活动不存在',
  [CodeType.VALUE_CLAW_FLASH_SALE_NOT_IN_PROGRESS]: '秒杀活动未在进行中',
  [CodeType.VALUE_CLAW_FLASH_SALE_ALREADY_GRABBED]: '您已参与本次秒杀活动',
  [CodeType.VALUE_CLAW_SERVICE_EXPIRED]: 'AI 服务已过期',
  [CodeType.VALUE_CLAW_TASK_INVALID_TIME_RANGE]: '定时任务时间范围无效，开始时间须早于结束时间且结束时间须晚于当前时间',
  [CodeType.VALUE_CLAW_TASK_END_TIME_TOO_FAR]: '定时任务结束时间不能超过当前时间7天后',
  [CodeType.VALUE_CLAW_MESSAGE_TOO_LONG]: '消息内容不能超过10000字',
  [CodeType.VALUE_CLAW_VIP_REQUIRED]: '该功能需 VIP 及以上会员，请先开通会员',
  [CodeType.VALUE_CLAW_TASK_STATUS_INVALID]: '定时任务状态无效',
  [CodeType.VALUE_CLAW_TASK_OPERATION_NOT_ALLOWED]: '定时任务当前状态不允许该操作',
  [CodeType.VALUE_CLAW_TASK_NO_TRIGGER_IN_RANGE]: '当前生效时间范围内没有可执行时间',
  [CodeType.VALUE_CLAW_SESSION_TYPE_INVALID]: 'ValueClaw 会话类型无效',
  [CodeType.TRADE_PWD_NOT_SET]: '请先设置交易密码',
  [CodeType.TRADE_PWD_ALREADY_SET]: '交易密码已设置，请使用修改功能',
  [CodeType.TRADE_PWD_WRONG]: '交易密码错误',
  [CodeType.TRADE_PWD_LOCKED_ERR]: '交易密码已锁定，请10分钟后再试',
  [CodeType.TRADE_PWD_SAME_AS_OLD]: '新密码不能与旧密码相同',
  [CodeType.TRADE_PWD_TOKEN_INVALID]: '交易密码验证已过期，请重新验证',
  [CodeType.TRADE_PWD_VERIFY_CODE_ERROR]: '验证码错误或已过期',
  [CodeType.TRADE_PWD_DISABLED]: '交易密码已被禁用，请联系客服',
  [CodeType.TRADE_PWD_RESET_EMAIL_NOT_FOUND]: '当前账号未绑定邮箱，无法重置交易密码',
  [CodeType.TRADE_PWD_RESET_CODE_SEND_TOO_FREQUENT]: '验证码发送过于频繁，请1分钟后再试',
  [CodeType.TRADE_PWD_RESET_CODE_RETRY_LIMIT]: '验证码错误次数过多，请重新获取',
  [CodeType.API_TRADE_DUPLICATE_ORDER]: '重复下单，请勿重复提交',
  [CodeType.API_TRADE_RATE_LIMIT_USER]: '下单过于频繁，请稍后再试',
  [CodeType.API_TRADE_RATE_LIMIT_IP]: '请求过于频繁，请稍后再试',
  [CodeType.API_TRADE_ORDER_NOT_FOUND]: '订单不存在',
  [CodeType.API_TRADE_ORDER_STATUS_INVALID]: '订单状态异常，操作无效',
  [CodeType.API_TRADE_POSITION_NOT_FOUND]: '指定方向暂无可操作持仓',
  [CodeType.API_TRADE_POSITION_CHANGED]: '执行期间持仓发生变化，请刷新后重试',
  [CodeType.API_TRADE_ACTION_IN_PROGRESS]: '相同仓位操作正在处理中，请稍后再试',
  [CodeType.API_TRADE_TPSL_MODE_INVALID]: '止盈止损模式或数量不合法',
  [CodeType.API_TRADE_TPSL_SIZE_EXCEEDED]: '止盈止损数量超过可用持仓',
  [CodeType.CREDENTIAL_FAST_API_DISABLED]: 'FastApi 授权暂未开启',
  [CodeType.CREDENTIAL_FAST_API_CONFIG_ERROR]: 'FastApi 授权配置不完整',
  [CodeType.CREDENTIAL_FAST_API_INVALID_SESSION]: 'FastApi 授权会话无效或已过期',
  [CodeType.EXCHANGE_SIGN_ERROR]: 'API Key 签名验证失败，请检查凭证是否正确',
  [CodeType.EXCHANGE_PERMISSION_DENIED]: 'API Key 权限不足，请检查权限配置',
  [CodeType.EXCHANGE_INSUFFICIENT_BALANCE]: '账户余额不足',
  [CodeType.EXCHANGE_ORDER_NOT_FOUND]: '交易所订单不存在',
  [CodeType.EXCHANGE_SYMBOL_NOT_FOUND]: '交易对不存在或已下架',
  [CodeType.EXCHANGE_PRICE_INVALID]: '价格不符合交易规则',
  [CodeType.EXCHANGE_SIZE_INVALID]: '数量不符合交易规则',
  [CodeType.EXCHANGE_RATE_LIMIT]: '交易所请求频率超限，请稍后重试',
  [CodeType.EXCHANGE_SERVICE_UNAVAILABLE]: '交易所服务暂不可用，请稍后重试',
  [CodeType.EXCHANGE_UNKNOWN_NEED_CONFIRM]: '交易所响应异常，订单状态待确认',
  [CodeType.CREDENTIAL_FAST_API_CALLBACK_FAILED]: 'FastApi 授权回调处理失败',
  [CodeType.CREDENTIAL_SECRET_UPDATE_NOT_SUPPORTED]: '不支持修改 Secret Key 或 Passphrase，请删除后重新绑定',
  [CodeType.TRADE_ORDER_NOT_FOUND]: '订单不存在',
  [CodeType.TRADE_ORDER_CANCEL_NOT_ALLOWED]: '订单当前状态不允许撤单',
  [CodeType.TRADE_ORDER_ALREADY_TERMINAL]: '订单已处于终态，无法操作',
  [CodeType.TRADE_ORDER_SYNC_TOO_FREQUENT]: '同步过于频繁，请稍后再试',
  [CodeType.FINANCE_SYNC_LOCK_CONFLICT]: '该凭证正在同步中，请稍后再试',
  [CodeType.FINANCE_SYNC_CREDENTIAL_NOT_FOUND]: '凭证不存在或无权访问',
  [CodeType.FINANCE_SYNC_FAILED]: '财务记录同步失败，请稍后重试'
}

const MESSAGE_ERROR_DEDUP_MS = 3_000
const shownMessageErrorKeys = new Set<string>()

/** 同一错误文案短时间内只弹一次（多接口并发返回时去重） */
function showDedupedMessageError(content: string, dedupKey: string) {
  if (shownMessageErrorKeys.has(dedupKey))
    return
  shownMessageErrorKeys.add(dedupKey)
  MessagePlugin.error({ content }).then()
  window.setTimeout(() => {
    shownMessageErrorKeys.delete(dedupKey)
  }, MESSAGE_ERROR_DEDUP_MS)
}

/** App 嵌入页：鉴权错误应交由 App 提示，禁止 PC 下线弹窗 / 跳转未登录首页 */
function shouldDeferAuthErrorToApp() {
  return useAppStore().isRunInApp || isCurrentAppEmbeddedRoute()
}

function clearEmbeddedAuthSession() {
  useUserStore().clearLoginInfo()
}

class AuthRefreshManager {
  // 4000:token过期，403:ticket过期
  // 如果token过期，则刷新token，如果ticket过期，则刷新ticket
  // 如果token和ticket都过期，先刷新ticket，再刷新token
  // 刷新token时，如果ticket过期，先刷新ticket，再刷新token
  private isRefreshingToken = false
  private isRefreshingTicket = false
  private waitQueue: Array<{
    resolve: (value: any) => void
    reject: (error: any) => void
    method: Method
  }> = []

  private cryptoTicket(): string {
    return CryptoJS.AES.encrypt(VLocalStorage.get(StorageKeyType.TICKET) || '', CryptoJS.enc.Utf8.parse('BxlAG1lX9daAAHgj'), {
      mode: CryptoJS.mode.ECB,
      padding: CryptoJS.pad.Pkcs7
    }).toString()
  }

  public updateHeaders(method: Method): void {
    method.config.headers = {
      ...method.config.headers,
      'Authorization': `Bearer ${VLocalStorage.get(StorageKeyType.ACCOUNT_TOKEN) || ''}`,
      'Access-Ticket': this.cryptoTicket(),
      'vs-language': useAppStore().locale
    }
    applyDeviceFingerprintHeaders(method)
  }

  private processQueue(error?: any): void {
    this.waitQueue.forEach(({ resolve, reject, method }) => {
      if (error) {
        reject(error)
      } else {
        this.updateHeaders(method)
        resolve(method.send())
      }
    })
    this.waitQueue = []
  }

  private async refreshTicket(): Promise<void> {
    if (this.isRefreshingTicket) return

    this.isRefreshingTicket = true
    try {
      const ticketValue = await api_getTicket()
      VLocalStorage.set(StorageKeyType.TICKET, ticketValue)
    } finally {
      this.isRefreshingTicket = false
    }
  }

  private async refreshToken(): Promise<void> {
    if (!VLocalStorage.get(StorageKeyType.REFRESH_TOKEN)) {
      getStateHandler(CodeType.LOGIN_EXPIRED)()
      throw new Error('Refresh token is not found')
    }

    if (this.isRefreshingToken) return

    this.isRefreshingToken = true
    try {
      const refreshTokenData = await api_refresh(VLocalStorage.get(StorageKeyType.REFRESH_TOKEN) || '')
      VLocalStorage.set(StorageKeyType.REFRESH_TOKEN, refreshTokenData.refresh_token)
      VLocalStorage.set(StorageKeyType.ACCOUNT_TOKEN, refreshTokenData.account_token)
    } finally {
      this.isRefreshingToken = false
    }
  }

  public async handleRefreshRequest(code: CodeType, method: Method): Promise<any> {
    // 4000 403
    const isRefreshApi = method.meta?.auth === 'refreshToken'
    const isTicketApi = method.meta?.auth === 'refreshTicket'

    if (!isRefreshApi && !isTicketApi && (this.isRefreshingToken || this.isRefreshingTicket)) {
      return new Promise((resolve, reject) => {
        this.waitQueue.push({ resolve, reject, method })
      })
    }

    try {
      if (code === CodeType.TOKEN_EXPIRED) {
        await this.refreshToken()
      } else if (code === CodeType.TICKET_EXPIRED) {
        await this.refreshTicket()
        await this.refreshToken()
      }

      this.processQueue()

      this.updateHeaders(method)
      return method.send()
    } catch (error) {
      console.error('handleRefreshRequest: ', error)
      this.processQueue(error)
      throw error
    }
  }
}

async function parseJSON(response: Response): Promise<{ code: number, data: any, msg: string, userRole: UserRole }> {
  try {
    return await response.json()
  } catch (error) {
    console.error('[ResponseInterceptor] JSON 解析失败:', error)
    throw new Error('Invalid JSON response')
  }
}

function handleUserLogout() {
  const userStore = useUserStore()
  userStore.logout()
}

function showErrorDialog(title: string, msg: string, isLogout: boolean = true) {
  // 嵌入页只清会话，由 App 负责提示与导航
  if (shouldDeferAuthErrorToApp()) {
    if (isLogout) clearEmbeddedAuthSession()
    return
  }

  // 把清除本地登录信息提前，弹窗提示最后也需要处理，但是app端需要先处理，因为嵌入页面无法弹窗就无法走到onClosed
  if (isLogout) {
    handleUserLogout()
  }
  if (dialogInstance) return
  dialogInstance = ConfirmDialog({
    type: 'warning',
    title,
    content: msg,
    confirmBtn: $t('common.confirm'),
    cancelBtn: null,
    onConfirm: () => {
      dialogInstance?.destroy()
    },
    onClosed: () => {
      dialogInstance = null
      if (isLogout) {
        handleUserLogout()
        router.replace('/')
      }
    }
  })
}

export function showLoginDialog() {
  useUserStore().clearLoginInfo()

  if (shouldDeferAuthErrorToApp()) return

  if (dialogInstance) return
  dialogInstance = ConfirmDialog({
    type: 'info',
    title: $t('login.noLogin'),
    content: $t('login.pleaseLogin'),
    confirmBtn: $t('login.goToLogin'),
    onConfirm: () => {
      dialogInstance?.destroy()
      router.push('/login')
    },
    onClosed: () => {
      dialogInstance = null
    }
  })
}

export function showUpgradeDialog(content?: string) {
  if (dialogInstance) return
  dialogInstance = ConfirmDialog({
    header: $t('common.pleaseUpgrade'),
    closeBtn: true,
    type: 'info',
    tipImg: new URL('@/assets/images/common/no-permission.png', import.meta.url).href,
    content: $t('common.upgradeMore'),
    confirmBtn: $t('common.goUpgrade'),
    cancelBtn: $t('common.cancel'),
    onConfirm: () => {
      dialogInstance?.destroy()
      router.push('/vip')
    },
    onClosed: () => {
      dialogInstance = null
    }
  })
}

function getStateHandler(code: CodeType, stateMsg?: string) {
  const stateHandlers = {
    [CodeType.NOT_LOGIN]: () => showLoginDialog(),
    [CodeType.ACCOUNT_DISABLED]: () => showErrorDialog($t('login.accountDisabled'), $t('login.accountDisabledWithSupport')),
    [CodeType.ACCOUNT_EXPIRED]: () => showErrorDialog($t('login.accountOffline'), $t('login.accountOfflineWithLogin')),
    // [CodeType.NOT_INVITE]: () => showErrorDialog($t('login.noInviteCode'), $t('login.noInviteCodeWithSupport')),
    [CodeType.NOT_INVITE]: () => $inviteCode(),
    [CodeType.NO_PERMISSION]: () => showUpgradeDialog(stateMsg || ''),
    [CodeType.INVITE_INVITED]: () => showErrorDialog($t('login.inviteInvited'), $t('login.inviteInvitedWithSupport'), false),
    [CodeType.TOKEN_ACCOUNT_NOT_EXIST]: () => MessagePlugin.error({ content: $t('error.tokenAccountNotExist') }),
    [CodeType.TOKEN_ACCOUNT_BALANCE_LACK]: () => MessagePlugin.error({ content: $t('error.tokenAccountBalanceLack') }),
    [CodeType.TOKEN_ACCOUNT_FREEZE_BALANCE_LACK]: () => MessagePlugin.error({ content: $t('error.tokenAccountFreezeBalanceLack') }),
    [CodeType.LOGIN_EXPIRED]: () => showErrorDialog($t('login.loginExpired'), $t('login.loginExpiredWithLogin')),
    [CodeType.NOT_VIP]: () => showUpgradeDialog(stateMsg || ''),
    [CodeType.META_MASK_REGISTER_PAUSED]: () => MessagePlugin.error({ content: $t('login.metaMaskRegisterPaused') }),
    [CodeType.REGISTER_IP_LIMIT]: () => MessagePlugin.error({ content: $t('login.registerIpLimit') }).then(),
    [CodeType.REGISTER_DEVICE_LIMIT]: () => MessagePlugin.error({ content: $t('login.registerDeviceLimit') }).then(),
    [CodeType.IP_FEATURE_FORBIDDEN]: () => MessagePlugin.error({ content: $t('user.tradeApiIpRestricted') }).then(),
    [CodeType.UNKNOWN_ERROR]: () => MessagePlugin.error({ content: stateMsg }),
    [CodeType.WITHDRAW_OTHER]: () => MessagePlugin.error({ content: $t('error.withdrawOther') }),
    [CodeType.WITHDRAW_PROCESSING]: () => MessagePlugin.error({ content: $t('error.withdrawProcessing') }),
    [CodeType.WITHDRAW_AMOUNT_ERROR]: () => MessagePlugin.error({ content: $t('error.withdrawAmountError') }),
    [CodeType.WITHDRAW_MIN_AMOUNT_NOT_REACHED]: () => MessagePlugin.error({ content: $t('error.withdrawMinAmountNotReached') }),
    [CodeType.WITHDRAW_NETWORK_ERROR]: () => MessagePlugin.error({ content: $t('error.withdrawNetworkError') }),
    [CodeType.WITHDRAW_ADDRESS_ERROR]: () => MessagePlugin.error({ content: $t('error.withdrawAddressError') }),
    [CodeType.WITHDRAW_FEE_CHANGED]: () => MessagePlugin.error({ content: $t('error.withdrawFeeChanged') }),
    [CodeType.WITHDRAW_OPERATION_FREQUENT]: () => MessagePlugin.error({ content: $t('error.withdrawOperationFrequent') }),
    [CodeType.COMMUNITY_OTHER]: () => MessagePlugin.error({ content: $t('error.communityOther') }),
    [CodeType.COMMUNITY_OPERATION_FREQUENT]: () => MessagePlugin.error({ content: $t('error.communityOperationFrequent') }),
    [CodeType.COMMUNITY_POST_NOT_EXIST]: () => MessagePlugin.error({ content: $t('error.communityPostNotExist') }),
    [CodeType.COMMUNITY_AUTH_DENIED]: () => MessagePlugin.error({ content: $t('error.communityAuthDenied') }),
    [CodeType.COMMUNITY_STATUS_ERROR]: () => MessagePlugin.error({ content: $t('error.communityStatusError') }),
    [CodeType.COMMUNITY_POST_TYPE_ERROR]: () => MessagePlugin.error({ content: $t('error.communityPostTypeError') }),
    [CodeType.COMMUNITY_MEDIA_URL_ERROR]: () => MessagePlugin.error({ content: $t('error.communityMediaUrlError') }),
    [CodeType.COMMUNITY_POST_COMMENT_NOT_EXIST]: () => MessagePlugin.error({ content: $t('error.communityPostCommentNotExist') }),
    [CodeType.COMMUNITY_POST_COMMENT_DISABLED]: () => MessagePlugin.error({ content: $t('error.communityPostCommentDisabled') }),
    [CodeType.COMMUNITY_USER_COMMENT_BANNED]: () => MessagePlugin.error({ content: $t('error.communityUserCommentBanned') }),
    [CodeType.COMMUNITY_POST_COMMENT_VIOLATION]: () => MessagePlugin.error({ content: $t('error.communityPostCommentViolation') }),
    [CodeType.COMMUNITY_POST_COMMENT_LENGTH]: () => MessagePlugin.error({ content: $t('error.communityPostCommentLength') }),
    [CodeType.COMMUNITY_POST_COMMENT_EMPTY]: () => MessagePlugin.error({ content: $t('error.communityPostCommentEmpty') }),
    [CodeType.COMMUNITY_COMMENT_ALREADY_REPORTED]: () => MessagePlugin.error({ content: $t('error.communityCommentAlreadyReported') }),
    [CodeType.COMMUNITY_FOLLOW_SELF]: () => MessagePlugin.error({ content: $t('error.communityFollowSelf') }),
    [CodeType.COMMUNITY_FOLLOW_ALREADY]: () => MessagePlugin.error({ content: $t('error.communityFollowAlready') }),
    [CodeType.COMMUNITY_FOLLOW_NOT_EXIST]: () => MessagePlugin.error({ content: $t('error.communityFollowNotExist') }),
    [CodeType.COMMUNITY_FOLLOW_FREQUENT]: () => MessagePlugin.error({ content: $t('error.communityFollowFrequent') }),
    [CodeType.COMMUNITY_FOLLOW_LIMIT_REACHED]: () => MessagePlugin.error({ content: $t('error.communityFollowLimitReached') }),
    [CodeType.COMMUNITY_POST_DAILY_LIMIT]: () => MessagePlugin.error({ content: $t('error.communityPostDailyLimit') }),
    [CodeType.COMMUNITY_UPLOAD_HOURLY_LIMIT]: () => MessagePlugin.error({ content: $t('error.communityUploadHourlyLimit') }),
    [CodeType.COMMUNITY_PROFILE_PIN_LIMIT]: () => MessagePlugin.error({ content: $t('error.communityProfilePinLimit') }),
    [CodeType.COMMUNITY_TOPIC_COUNT_LIMIT]: () => MessagePlugin.error({ content: $t('error.communityTopicCountLimit') }),
    [CodeType.COMMUNITY_TOPIC_BLACKLIST_HIT]: () => MessagePlugin.error({ content: $t('error.communityTopicBlacklistHit') }),
    [CodeType.COMMUNITY_TOPIC_NOT_EXIST]: () => MessagePlugin.error({ content: $t('error.communityTopicNotExist') }),
    [CodeType.COMMUNITY_TOPIC_BLOCKED]: () => MessagePlugin.error({ content: $t('error.communityTopicBlocked') }),
    [CodeType.COMMUNITY_TOPIC_PIN_LIMIT]: () => MessagePlugin.error({ content: $t('error.communityTopicPinLimit') }),
    [CodeType.COMMUNITY_TOPIC_BLACKLIST_DUPLICATE]: () => MessagePlugin.error({ content: $t('error.communityTopicBlacklistDuplicate') }),
    [CodeType.COMMUNITY_FEEDBACK_TOPIC_NOT_EXIST]: () => MessagePlugin.error({ content: $t('error.communityFeedbackTopicNotExist') }),
    [CodeType.COMMUNITY_CONTENT_UNSAFE]: () => MessagePlugin.error({ content: $t('error.communityContentUnsafe') }),
    [CodeType.COMMUNITY_CONTENT_TOO_LARGE]: () => MessagePlugin.error({ content: $t('error.communityContentTooLarge') }),
    [CodeType.COMMUNITY_EXTERNAL_RESOURCE_NOT_ALLOWED]: () => MessagePlugin.error({ content: $t('error.communityExternalResourceNotAllowed') }),
    [CodeType.VALUE_CLAW_AI_SERVICE_NOT_ACTIVE]: () => MessagePlugin.error({ content: $t('error.valueClawAiServiceNotActive') }).then(),
    [CodeType.VALUE_CLAW_CHAT_QUOTA_EXHAUSTED]: () => MessagePlugin.error({ content: $t('error.valueClawChatQuotaExhausted') }).then(),
    [CodeType.VALUE_CLAW_SERVICE_BUSY]: () => MessagePlugin.error({ content: $t('error.valueClawServiceBusy') }).then(),
    [CodeType.VALUE_CLAW_AI_SERVICE_ERROR]: () => MessagePlugin.error({ content: $t('error.valueClawAiServiceError') }).then(),
    [CodeType.VALUE_CLAW_AI_RESPONSE_TIMEOUT]: () => MessagePlugin.error({ content: $t('error.valueClawAiResponseTimeout') }).then(),
    [CodeType.VALUE_CLAW_TG_BOT_UNAVAILABLE]: () => MessagePlugin.error({ content: $t('error.valueClawTgBotUnavailable') }).then(),
    [CodeType.VALUE_CLAW_TG_AUTH_LINK_EXPIRED]: () => MessagePlugin.error({ content: $t('error.valueClawTgAuthLinkExpired') }).then(),
    [CodeType.VALUE_CLAW_FLASH_SALE_SOLD_OUT]: () => MessagePlugin.error({ content: $t('error.valueClawFlashSaleSoldOut') }).then(),
    [CodeType.POINT_TASK_NOT_EXIST]: () => {}, // MessagePlugin.error({ content: $t('error.pointTaskNotExist') }),
    [CodeType.POINT_TASK_TOTAL_LIMIT_REACHED]: () => {}, // MessagePlugin.error({ content: $t('error.pointTaskTotalLimitReached') }),
    [CodeType.POINT_TASK_DAILY_LIMIT_REACHED]: () => {}, // MessagePlugin.error({ content: $t('error.pointTaskDailyLimitReached') }),
    [CodeType.POINT_STAY_TOKEN_INVALID]: () => {}, // MessagePlugin.error({ content: $t('error.pointStayTokenInvalid') }),
    [CodeType.POINT_STAY_TIME_NOT_ENOUGH]: () => {}, // MessagePlugin.error({ content: $t('error.pointStayTimeNotEnough') }),
    [CodeType.POINT_ALREADY_SIGNED]: () => MessagePlugin.error({ content: $t('error.pointAlreadySigned') }),
    [CodeType.MALL_PRODUCT_NOT_FOUND]: () => MessagePlugin.error({ content: $t('error.mallProductNotFound') }).then(),
    [CodeType.MALL_MEMBER_CONFLICT_VIP]: () => MessagePlugin.error({ content: $t('error.mallMemberConflictVip') }).then(),
    [CodeType.MALL_MEMBER_CONFLICT_SVIP]: () => MessagePlugin.error({ content: $t('error.mallMemberConflictSvip') }).then(),
    [CodeType.MALL_INSUFFICIENT_POINTS]: () => MessagePlugin.error({ content: $t('error.mallInsufficientPoints') }).then(),
    [CodeType.MALL_EXCHANGE_LIMIT_REACHED]: () => MessagePlugin.error({ content: $t('error.mallExchangeLimitReached') }).then(),
    [CodeType.MALL_DISCOUNT_NOT_ACTIVE]: () => MessagePlugin.error({ content: $t('error.mallDiscountNotActive') }).then(),
    [CodeType.MALL_EXCHANGE_LOCKED]: () => MessagePlugin.error({ content: $t('error.mallExchangeLocked') }).then(),
    [CodeType.MALL_CUSTOM_MEMBER_TYPE_INVALID]: () => MessagePlugin.error({ content: $t('error.mallCustomMemberTypeInvalid') }).then(),
    [CodeType.MALL_CUSTOM_HOURS_BELOW_MIN]: () => MessagePlugin.error({ content: $t('error.mallCustomHoursBelowMin') }).then(),
    [CodeType.MALL_CUSTOM_HOURS_ABOVE_MAX]: () => MessagePlugin.error({ content: $t('error.mallCustomHoursAboveMax') }).then(),
    [CodeType.BITGET_BIND_PHONE_OR_GOOGLE_AUTH]: () => showDedupedMessageError(
      $t('error.bitgetBindPhoneOrGoogleAuth'),
      String(CodeType.BITGET_BIND_PHONE_OR_GOOGLE_AUTH)
    ),
    // TG通道设置
    [CodeType.TG_OTHER]: () => MessagePlugin.error({ content: $t('error.tgOther') }),
    [CodeType.TG_BIND_EXIST]: () => MessagePlugin.error({ content: $t('error.tgBindExist') }),
    [CodeType.TG_BOT_TOKEN_ERROR]: () => MessagePlugin.error({ content: $t('error.tgBotTokenError') }),
    [CodeType.TG_BIND_ERROR]: () => MessagePlugin.error({ content: $t('error.tgBindError') }),
    [CodeType.TG_BOT_NAME_DUPLICATE]: () => MessagePlugin.error({ content: $t('error.tgBotNameDuplicate') }),
    [CodeType.TG_BOT_NOT_FOUND]: () => MessagePlugin.error({ content: $t('error.tgBotNotFound') }),
    [CodeType.TG_MESSAGE_TYPE_INVALID]: () => MessagePlugin.error({ content: $t('error.tgMessageTypeInvalid') }),
    // 交易API
    [CodeType.CREDENTIAL_NOT_FOUND]: () => MessagePlugin.error({ content: $t('error.credentialNotFound') }),
    [CodeType.CREDENTIAL_FROZEN]: () => MessagePlugin.error({ content: $t('error.credentialFrozen') }),
    [CodeType.CREDENTIAL_DUPLICATE]: () => MessagePlugin.error({ content: $t('error.credentialDuplicate') }),
    [CodeType.CREDENTIAL_LIMIT_EXCEEDED]: () => MessagePlugin.error({ content: $t('error.credentialLimitExceeded') }),
    [CodeType.CREDENTIAL_VERIFY_FAIL]: () => MessagePlugin.error({ content: $t('error.credentialVerifyFail') }),
    [CodeType.CREDENTIAL_HAS_ACTIVE_ORDERS]: () => MessagePlugin.error({ content: $t('error.credentialHasActiveOrders') }),
    [CodeType.CREDENTIAL_ACCOUNT_TYPE_UNKNOWN]: () => MessagePlugin.error({ content: $t('error.credentialAccountTypeUnknown') })
  }

  return stateHandlers[code as keyof typeof stateHandlers]
}

// 自行处理code码的接口列表
const selfHandCodeUrl = ['/vip-benefit/receive', '/valueclaw/chat', '/valueclaw/interpretations']

const authManager = new AuthRefreshManager()

const alovaInstance = createAlova({
  baseURL: import.meta.env.VITE_BASE_URL,
  requestAdapter: adapterFetch(),
  statesHook: VueHook,
  cacheFor: null,
  beforeRequest(method) {
    authManager.updateHeaders(method)
  },
  responded: {
    onSuccess: async (response, method) => {
      const appStore = useAppStore()
      // console.log('onSuccess===', response)
      if (response.status !== 200) {
        trackApiCall(method, false)
        if (appStore.isRunInApp) {
          postHttpResError({ content: `Network Error! Code: ${response.status}` })
        } else {
          MessagePlugin.error({ content: `Network Error! Code: ${response.status}` })
        }
        throw new Error('Network Error!')
      }

      if (method.meta?.isDownload) {
        trackApiCall(method, true)
        return await response.blob()
      }

      /** 原始 Response（如 SSE），仍走 beforeRequest 鉴权；成功态仅 status 200 */
      if ((method.meta as { rawResponse?: boolean } | undefined)?.rawResponse) {
        trackApiCall(method, true)
        return response
      }

      const json = await parseJSON(response)
      const { code, data, msg, userRole: newUserRole } = json

      const userStore = useUserStore()

      if (userStore.isLogin && newUserRole && newUserRole !== UserRole.ANONYMOUS && userStore.userRole !== newUserRole) {
        const reloadRole = async () => {
          if (userStore.userInfo) {
            userStore.userInfo.userRole = newUserRole
          }
          await userStore.getUserInfo()
          appStore.reload()
        }

        if (userStore.userRole === UserRole.REGULAR || (userStore.userRole === UserRole.VIP && newUserRole === UserRole.VIP_PRO)) {
          // 权限向上升级
          await reloadRole()
          trackApiCall(method, code === CodeType.SUCCESS)
          return data
        }
        if (dialogInstance) return

        dialogInstance = ConfirmDialog({
          header: $t('common.tips'),
          closeBtn: true,
          type: 'warning',
          tipImg: new URL('@/assets/images/common/no-permission.png', import.meta.url).href,
          content: $t('common.VIPExpiredTip', [(function () {
            switch (userStore.userRole) {
              case UserRole.VIP_PRO:
                return $t('user.permissionVipPro')
              // case UserRole.REGULAR:
              //   return $t('user.permissionNormal')
              default:
                return $t('user.permissionVip')
            }
          })()]),
          confirmBtn: $t('common.goUpgrade'),
          cancelBtn: $t('welcome.iKnow'),
          onConfirm: () => {
            dialogInstance?.destroy()
            router.push({ name: 'VIP' })
          },
          onClosed: async () => {
            dialogInstance = null
            await reloadRole()
          }
        })
      }

      if (selfHandCodeUrl.includes(method.url)) {
        trackApiCall(method, code === CodeType.SUCCESS)
        return json
      }

      if (code === CodeType.SUCCESS) {
        trackApiCall(method, true)
        return data
      }

      if (code === CodeType.TOKEN_EXPIRED || code === CodeType.TICKET_EXPIRED) {
        return await authManager.handleRefreshRequest(code, method)
      }

      trackApiCall(method, false)
      const stateMsg = msg ? parseI18nString(msg) : 'Unknown error'
      if (code === CodeType.FUTURES_LEVERAGE_NOT_FOUND) {
        MessagePlugin.error({ content: msg })
        return Promise.reject(msg)
      }

      console.warn(`[Alova] API 返回错误，Code: ${code}, Msg: ${stateMsg}`)
      console.log('onSuccess error', code, stateMsg, appStore.isRunInApp)

      if (shouldDeferAuthErrorToApp()) {
        if (
          code === CodeType.ACCOUNT_EXPIRED
          || code === CodeType.LOGIN_EXPIRED
          || code === CodeType.ACCOUNT_DISABLED
          || code === CodeType.NOT_LOGIN
        ) {
          clearEmbeddedAuthSession()
        }
        // appTvChart 等依赖 parent postMessage；社区嵌入页由 App 侧统一处理会话
        if (appStore.isRunInApp) {
          postHttpResThrow({ code, stateMsg })
        }
      } else {
        const handler = getStateHandler(code, stateMsg)
        if (handler) {
          handler()
        } else {
          MessagePlugin.error({ content: latestErrorMessages[code] || stateMsg })
        }
      }
      if (method.url.includes('/trade/order/futures/reverse')) {
        const error = Object.assign(new Error(stateMsg), {
          code,
          stateMsg
        }) as ApiBusinessError
        return Promise.reject(error)
      }

      return Promise.reject(stateMsg)
    },
    onError: (error, method) => {
      trackApiCall(method, false)
      const appStore = useAppStore()
      if (error.name !== 'AbortError') {
        if (appStore.isRunInApp) {
          postHttpResError({ content: $t('common.networkError') })
        } else {
          MessagePlugin.error({ content: $t('common.networkError') })
        }
      }
      return Promise.reject(error)
    }
  }
})

export default alovaInstance
