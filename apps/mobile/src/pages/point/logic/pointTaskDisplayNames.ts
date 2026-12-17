import { LocaleType } from '@valulu/enums'

/** 与 PC `pointTaskStrategyTypes` 一致：四语言全量写死，避免依赖接口 taskName 展示 */
export type PointTaskNameByLocale = {
  [key in LocaleType]: string
}

function tn(zh: string, tw: string, en: string, vi: string): PointTaskNameByLocale {
  return {
    [LocaleType.ZH_CN]: zh,
    [LocaleType.ZH_TW]: tw,
    [LocaleType.EN_US]: en,
    [LocaleType.VI_VN]: vi
  }
}

/** taskKey → 四语言任务名，与 PC `STRATEGY_DEFS` 对齐 */
export const POINT_TASK_DISPLAY_NAME_BY_KEY: Record<string, PointTaskNameByLocale> = {
  SIGN_DAILY: tn('每日签到', '每日簽到', 'Daily check-in', 'Điểm danh hằng ngày'),
  NOVICE_REGISTER: tn('注册账号', '註冊帳號', 'Register an account', 'Đăng ký tài khoản'),
  NOVICE_RECHARGE: tn('有效邀请（充值）', '有效邀請（儲值）', 'Valid invite (deposit)', 'Mời hợp lệ (nạp)'),
  NOVICE_INVITE: tn('邀请新用户注册', '邀請新用戶註冊', 'Invite new users to register', 'Mời người dùng mới đăng ký'),
  NOVICE_MAIN_FUND: tn('首次点击主力资金', '首次點擊主力資金', 'View main fund for the first time', 'Lần đầu xem dòng tiền chính'),
  NOVICE_MAIN_COST: tn('首次点击主力成本', '首次點擊主力成本', 'View main cost for the first time', 'Lần đầu xem cost chính'),
  NOVICE_FILTER: tn('首次使用筛选功能', '首次使用篩選功能', 'Use filter for the first time', 'Lần đầu dùng bộ lọc'),
  DAILY_VIEW_COST: tn('查看主力成本页面', '查看主力成本頁面', 'View main cost page', 'Xem trang cost chính'),
  DAILY_VIEW_FUND: tn('查看主力资金页面', '查看主力資金頁面', 'View main fund page', 'Xem trang dòng tiền chính'),
  DAILY_VIEW_FLOW_HISTORY: tn('查看资金流历史页面', '查看資金流歷史頁面', 'View fund flow history', 'Xem lịch sử dòng vốn'),
  DAILY_VIEW_TOKEN_DETAIL: tn('查看代币详情页', '查看代幣詳情頁', 'View token detail page', 'Xem chi tiết token'),
  DAILY_VIEW_FEATURED_POST: tn('查看精选贴', '查看精選貼', 'View featured posts', 'Xem bài nổi bật'),
  DAILY_SHARE: tn('分享', '分享', 'Share', 'Chia sẻ'),
  DAILY_POST: tn('发布帖子', '發布貼文', 'Publish a post', 'Đăng bài'),
  DAILY_COMMENT: tn('发布评论', '發布評論', 'Post a comment', 'Đăng bình luận'),
  DAILY_SUBSCRIBE_VIP_MONTH: tn('订阅VIP月卡', '訂閱 VIP 月卡', 'Subscribe to VIP (monthly)', 'Đăng ký VIP tháng'),
  DAILY_SUBSCRIBE_VIP_QUARTER: tn('订阅VIP季卡', '訂閱 VIP 季卡', 'Subscribe to VIP (quarterly)', 'Đăng ký VIP quý'),
  DAILY_SUBSCRIBE_VIP_YEAR: tn('订阅VIP年卡', '訂閱 VIP 年卡', 'Subscribe to VIP (yearly)', 'Đăng ký VIP năm'),
  DAILY_SUBSCRIBE_SVIP_MONTH: tn('订阅SVIP月卡', '訂閱 SVIP 月卡', 'Subscribe to SVIP (monthly)', 'Đăng ký SVIP tháng'),
  DAILY_SUBSCRIBE_SVIP_QUARTER: tn('订阅SVIP季卡', '訂閱 SVIP 季卡', 'Subscribe to SVIP (quarterly)', 'Đăng ký SVIP quý'),
  DAILY_SUBSCRIBE_SVIP_YEAR: tn('订阅SVIP年卡', '訂閱 SVIP 年卡', 'Subscribe to SVIP (yearly)', 'Đăng ký SVIP năm'),
  NOVICE_POST: tn('首次社区发帖', '首次社區發文', 'First community post', 'Lần đầu đăng bài cộng đồng'),
  NOVICE_SUBSCRIBE_PAGE: tn('首次点击订阅页面', '首次點擊訂閱頁面', 'View subscription page for the first time', 'Lần đầu mở trang đăng ký'),
  NOVICE_TUTORIAL_FUND_MOVE: tn('查看资金异动教程', '查看資金異動教學', 'Fund flow tutorial', 'Hướng dẫn biến động vốn'),
  NOVICE_TUTORIAL_OPPORTUNITY: tn('查看机会监控教程', '查看機會監控教學', 'Opportunity monitor tutorial', 'Hướng dẫn theo dõi cơ hội'),
  NOVICE_TUTORIAL_RISK: tn('查看风险看跌教程', '查看風險看跌教學', 'Risk & bearish tutorial', 'Hướng dẫn rủi ro & giảm giá'),
  NOVICE_TUTORIAL_DETAIL: tn('查看详情页教程', '查看詳情頁教學', 'Detail page tutorial', 'Hướng dẫn trang chi tiết'),
  DAILY_POST_FEATURED: tn('帖子被设为精选', '貼文被設為精選', 'Post featured by editors', 'Bài được chọn nổi bật')
}
