import type { Template } from './types'
import { LocaleType } from '@valulu/enums'

const templateMap = new Map<string, Template>()

// 首购
templateMap.set('20-1', {
  title: {
    [LocaleType.ZH_CN]: '',
    [LocaleType.ZH_TW]: '',
    [LocaleType.EN_US]: '',
    [LocaleType.VI_VN]: ''
  },
  content: {
    [LocaleType.ZH_CN]: '首次订阅 {{permissionType}} 套餐成功，已为您加赠 {{duration}} 天权益时长。',
    [LocaleType.ZH_TW]: '首次訂閱 {{permissionType}} 套餐成功，已爲您加贈 {{duration}} 天權益時長。',
    [LocaleType.EN_US]: 'Your first {{permissionType}} subscription was successful. A {{duration}}-day bonus extension has been applied.',
    [LocaleType.VI_VN]: 'Bạn đã đăng ký gói {{permissionType}} lần đầu thành công. Thời gian quyền lợi đã được gia hạn thêm {{duration}} ngày.'
  },
  tags: []
})

// VIP加时 会员
templateMap.set('20-2', {
  title: {
    [LocaleType.ZH_CN]: '',
    [LocaleType.ZH_TW]: '',
    [LocaleType.EN_US]: '',
    [LocaleType.VI_VN]: ''
  },
  content: {
    [LocaleType.ZH_CN]: '您已完成有效邀请任务，{{duration}} 天 {{permissionType}} 权益加时卡已发放，领取后立即生效。',
    [LocaleType.ZH_TW]: '您已完成有效邀請任務，{{duration}} 天 {{permissionType}} 權益加時卡已發放，領取後立即生效。',
    [LocaleType.EN_US]: 'You have completed an eligible invitation task. A {{duration}}-day {{permissionType}} extension card has been issued and will take effect upon claiming.',
    [LocaleType.VI_VN]: 'Bạn đã hoàn thành nhiệm vụ mời hợp lệ. Thẻ gia hạn quyền lợi {{permissionType}} {{duration}} ngày đã được phát hành và sẽ có hiệu lực sau khi nhận.'
  },
  tags: []
})

//  VIP体验 普通
templateMap.set('20-3', {
  title: {
    [LocaleType.ZH_CN]: '',
    [LocaleType.ZH_TW]: '',
    [LocaleType.EN_US]: '',
    [LocaleType.VI_VN]: ''
  },
  content: {
    [LocaleType.ZH_CN]: '您已完成有效邀请任务，{{duration}} 天 {{permissionType}} 功能体验卡已发放，领取后立即生效。',
    [LocaleType.ZH_TW]: '您已完成有效邀請任務，{{duration}} 天 {{permissionType}} 功能體驗卡已發放，領取後立即生效。',
    [LocaleType.EN_US]: 'You have completed an eligible invitation task. A {{duration}}-day {{permissionType}} feature trial card has been issued and will take effect upon claiming.',
    [LocaleType.VI_VN]: 'Bạn đã hoàn thành nhiệm vụ mời hợp lệ. Thẻ trải nghiệm chức năng {{permissionType}} trong {{duration}} ngày đã được phát hành và sẽ có hiệu lực sau khi nhận.'
  },
  tags: []
})

//  升级折算
templateMap.set('20-4', {
  title: {
    [LocaleType.ZH_CN]: '',
    [LocaleType.ZH_TW]: '',
    [LocaleType.EN_US]: '',
    [LocaleType.VI_VN]: ''
  },
  content: {
    [LocaleType.ZH_CN]: '您当前剩余 {{remindVipDuration}} 天 {{remindVipType}} 时长，已按照 {{remindVipConvertRatioRemark}} 的比例成功兑换为 {{duration}} 天 {{permissionType}} 时长。',
    [LocaleType.ZH_TW]: '您當前剩餘 {{remindVipDuration}} 天 {{remindVipType}} 時長，已按照 {{remindVipConvertRatioRemark}} 的比例成功兌換爲 {{duration}} 天 {{permissionType}} 時長。',
    [LocaleType.EN_US]: 'Your remaining {{remindVipDuration}} days of {{remindVipType}} time have been successfully converted into {{duration}} days of {{permissionType}} time at a {{remindVipConvertRatioRemark}} ratio.',
    [LocaleType.VI_VN]: '{{remindVipDuration}} ngày {{remindVipType}} còn lại của bạn đã được quy đổi thành {{duration}} ngày {{permissionType}} theo tỷ lệ {{remindVipConvertRatioRemark}}.'
  },
  tags: []
})

//  升级折算
templateMap.set('20-5', {
  title: {
    [LocaleType.ZH_CN]: '',
    [LocaleType.ZH_TW]: '',
    [LocaleType.EN_US]: '',
    [LocaleType.VI_VN]: ''
  },
  content: {
    [LocaleType.ZH_CN]: '获得 {{duration}} 天 {{permissionType}} 功能使用权益，前往{{benefitsCenter}}领取即刻生效。',
    [LocaleType.ZH_TW]: '獲得 {{duration}} 天 {{permissionType}} 功能使用權益，前往{{benefitsCenter}}領取即刻生效。',
    [LocaleType.EN_US]: 'You have received {{duration}} days of {{permissionType}} benefits. Go to {{benefitsCenter}} to claim and activate immediately.',
    [LocaleType.VI_VN]: 'Bạn đã nhận được quyền sử dụng chức năng {{permissionType}} {{duration}} ngày. Đến {{benefitsCenter}} để nhận và kích hoạt ngay.'
  },
  tags: []
})

// 注册用户
templateMap.set('20-6', {
  title: {
    [LocaleType.ZH_CN]: '{{duration}} 天 {{permissionType}} 已到账',
    [LocaleType.ZH_TW]: '{{duration}} 天 {{permissionType}} 已到賬',
    [LocaleType.EN_US]: 'Your {{duration}}-day {{permissionType}} has been credited.',
    [LocaleType.VI_VN]: '{{duration}} ngày {{permissionType}} đã được cấp.'
  },
  content: {
    [LocaleType.ZH_CN]: '恭喜成为妖币捕手！特权即刻生效，冲冲冲！',
    [LocaleType.ZH_TW]: '恭喜成為妖幣捕手！特權即刻生效，衝衝衝！',
    [LocaleType.EN_US]: 'Welcome to ValueClaw! Your perks are live now—let\'s go!',
    [LocaleType.VI_VN]: 'Chào mừng bạn đến với ValueClaw! Đặc quyền đã có hiệu lực ngay—tiến lên nào!'
  },
  tags: []
})

// 社区排行榜奖励
templateMap.set('20-7', {
  title: {
    [LocaleType.ZH_CN]: '',
    [LocaleType.ZH_TW]: '',
    [LocaleType.EN_US]: '',
    [LocaleType.VI_VN]: ''
  },
  content: {
    [LocaleType.ZH_CN]: '恭喜您在「发帖赢 SVIP 活动」中登上{{ext.periodType}}第 {{ext.rewardTier}} 名，获得 {{permissionType}} 奖励，前往{{benefitsCenter}}领取即刻生效。',
    [LocaleType.ZH_TW]: '恭喜您在「發帖贏 SVIP 活動」中登上{{ext.periodType}}第 {{ext.rewardTier}} 名，獲得 {{permissionType}} 獎勵，前往{{benefitsCenter}}領取即刻生效。',
    [LocaleType.EN_US]: 'Congratulations! In the "Post to Win SVIP" campaign, you ranked No. {{ext.rewardTier}} on the {{ext.periodType}} leaderboard and earned the {{permissionType}} reward. Go to {{benefitsCenter}} to claim and activate immediately.',
    [LocaleType.VI_VN]: 'Chúc mừng! Trong sự kiện "Đăng bài để giành SVIP", bạn xếp thứ {{ext.rewardTier}} trên bảng xếp hạng {{ext.periodType}} và nhận phần thưởng {{permissionType}}. Vào {{benefitsCenter}} để nhận và kích hoạt ngay.'
  },
  tags: []
})

// 发放积分兑换
templateMap.set('20-8', {
  title: {
    [LocaleType.ZH_CN]: '',
    [LocaleType.ZH_TW]: '',
    [LocaleType.EN_US]: '',
    [LocaleType.VI_VN]: ''
  },
  content: {
    [LocaleType.ZH_CN]: '积分兑换 {{permissionType}} 套餐成功，已为您加赠 {{durationHour}} 小时权益时长。',
    [LocaleType.ZH_TW]: '積分兌換 {{permissionType}} 套餐成功，已爲您加贈 {{durationHour}} 小時權益時長。',
    [LocaleType.EN_US]: 'Points redemption for the {{permissionType}} plan was successful. A {{durationHour}}-hour bonus extension has been applied.',
    [LocaleType.VI_VN]: 'Bạn đã đổi điểm để nhận gói {{permissionType}} thành công. Thời gian quyền lợi đã được gia hạn thêm {{durationHour}} giờ.'
  },
  tags: []
})
// 反馈奖励
templateMap.set('20-9', {
  title: {
    [LocaleType.ZH_CN]: '',
    [LocaleType.ZH_TW]: '',
    [LocaleType.EN_US]: '',
    [LocaleType.VI_VN]: ''
  },
  content: {
    [LocaleType.ZH_CN]: '恭喜您因反馈被采纳获得 {{duration}} 天 {{permissionType}},已发放至您的账户。',
    [LocaleType.ZH_TW]: '恭喜您因反饋被採納獲得 {{duration}} 天 {{permissionType}},已發放至您的賬戶。',
    [LocaleType.EN_US]: 'Congratulations! You have received a {{duration}}-day {{permissionType}} for your feedback acceptance. It has been added to your account.',
    [LocaleType.VI_VN]: 'Chúc mừng! Bạn đã nhận được {{duration}} ngày {{permissionType}} cho phản hồi của bạn được chấp nhận. Nó đã được thêm vào tài khoản của bạn.'
  },
  tags: []
})

// 手动发放
templateMap.set('20-99', {
  title: {
    [LocaleType.ZH_CN]: '',
    [LocaleType.ZH_TW]: '',
    [LocaleType.EN_US]: '',
    [LocaleType.VI_VN]: ''
  },
  content: {
    [LocaleType.ZH_CN]: '系统奖励发放 {{duration}} 天 {{permissionType}} 权益卡，前往{{benefitsCenter}}领取即刻生效。',
    [LocaleType.ZH_TW]: '系統獎勵發放 {{duration}} 天 {{permissionType}} 權益卡，前往{{benefitsCenter}}領取即刻生效。',
    [LocaleType.EN_US]: 'The system has issued a {{duration}}-day {{permissionType}} benefits card. Go to {{benefitsCenter}} to claim and activate immediately.',
    [LocaleType.VI_VN]: 'Hệ thống đã phát thẻ quyền lợi {{permissionType}} {{duration}} ngày. Vào {{benefitsCenter}} để nhận và kích hoạt ngay.'
  },
  tags: []
})

//  VIP体验（领取）
templateMap.set('0', {
  title: {
    [LocaleType.ZH_CN]: '',
    [LocaleType.ZH_TW]: '',
    [LocaleType.EN_US]: '',
    [LocaleType.VI_VN]: ''
  },
  content: {
    [LocaleType.ZH_CN]: '3 天 VIP 功能体验卡已成功生效。',
    [LocaleType.ZH_TW]: '3 天 VIP 功能體驗卡已成功生效。',
    [LocaleType.EN_US]: 'The 3-day VIP feature trial card has been successfully activated.',
    [LocaleType.VI_VN]: 'Thẻ trải nghiệm chức năng VIP 3 ngày đã được kích hoạt thành công.'
  },
  tags: []
})

//  会员到期
templateMap.set('30-1', {
  title: {
    [LocaleType.ZH_CN]: '',
    [LocaleType.ZH_TW]: '',
    [LocaleType.EN_US]: '',
    [LocaleType.VI_VN]: ''
  },
  content: {
    [LocaleType.ZH_CN]: '您的 {{permissionType}} 套餐将于 {{permissionExpired}} 到期，为避免影响您的使用体验，请及时续费。',
    [LocaleType.ZH_TW]: '您的 {{permissionType}} 套餐將於 {{permissionExpired}} 到期，為避免影響您的使用體驗，請及時續費。',
    [LocaleType.EN_US]: 'Your {{permissionType}} plan will expire on {{permissionExpired}}. To avoid affecting your experience, please renew in time.',
    [LocaleType.VI_VN]: 'Gói {{permissionType}} của bạn sẽ hết hạn vào {{permissionExpired}}. Để tránh ảnh hưởng đến trải nghiệm, vui lòng gia hạn kịp thời.'
  },
  tags: []
})

//  订阅成功
templateMap.set('30-2', {
  title: {
    [LocaleType.ZH_CN]: '',
    [LocaleType.ZH_TW]: '',
    [LocaleType.EN_US]: '',
    [LocaleType.VI_VN]: ''
  },
  content: {
    [LocaleType.ZH_CN]: '{{productPermissionType}} {{durationType}}套餐订阅成功，{{productPermissionType}} 权益已生效，权益到期时间 {{permissionExpired}}。',
    [LocaleType.ZH_TW]: '{{productPermissionType}} {{durationType}}套餐訂閱成功，{{productPermissionType}} 權益已生效，權益到期時間 {{permissionExpired}}。',
    [LocaleType.EN_US]: 'Your {{productPermissionType}} {{durationType}} plan subscription was successful. {{productPermissionType}} benefits are now active. Benefits expire on {{permissionExpired}}.',
    [LocaleType.VI_VN]: 'Đăng ký gói {{productPermissionType}} {{durationType}} thành công. Đặc quyền {{productPermissionType}} đã có hiệu lực. Thời điểm hết hạn quyền lợi: {{permissionExpired}}.'
  },
  tags: []
})

//  身份到期
templateMap.set('30-3', {
  title: {
    [LocaleType.ZH_CN]: '',
    [LocaleType.ZH_TW]: '',
    [LocaleType.EN_US]: '',
    [LocaleType.VI_VN]: ''
  },
  content: {
    [LocaleType.ZH_CN]: '您的 {{permissionType}} 身份已于 {{permissionExpired}} 到期，去续费继续使用特权。',
    [LocaleType.ZH_TW]: '您的 {{permissionType}} 身份已於 {{permissionExpired}} 到期，請續費以繼續使用特權。',
    [LocaleType.EN_US]: 'Your {{permissionType}} status expired on {{permissionExpired}}. Renew to continue using your privileges.',
    [LocaleType.VI_VN]: 'Tư cách {{permissionType}} của bạn đã hết hạn vào {{permissionExpired}}. Gia hạn để tiếp tục sử dụng đặc quyền.'
  },
  tags: []
})

//  提现失败
templateMap.set('40-1', {
  title: {
    [LocaleType.ZH_CN]: '',
    [LocaleType.ZH_TW]: '',
    [LocaleType.EN_US]: '',
    [LocaleType.VI_VN]: ''
  },
  content: {
    [LocaleType.ZH_CN]: '您的提现申请未通过审核，已被驳回，请重新发起提现申请。',
    [LocaleType.ZH_TW]: '您的提現申請未通過審核，已被駁回，請重新發起提現申請。',
    [LocaleType.EN_US]: 'Your withdrawal request was not approved and has been rejected. Please submit a new request.',
    [LocaleType.VI_VN]: 'Yêu cầu rút tiền của bạn không được phê duyệt và đã bị từ chối. Vui lòng gửi lại yêu cầu mới.'
  },
  tags: []
})

//  提现成功
templateMap.set('40-2', {
  title: {
    [LocaleType.ZH_CN]: '',
    [LocaleType.ZH_TW]: '',
    [LocaleType.EN_US]: '',
    [LocaleType.VI_VN]: ''
  },
  content: {
    [LocaleType.ZH_CN]: '您的提现申请已完成支付，请留意到账情况。如有疑问，请联系客服。',
    [LocaleType.ZH_TW]: '您的提現申請已完成支付，請留意到賬情況。如有疑問，請聯系客服。',
    [LocaleType.EN_US]: 'Your withdrawal request has been successfully processed. Please check the payment status. Contact customer support if you have any questions.',
    [LocaleType.VI_VN]: 'Yêu cầu rút tiền của bạn đã được xử lý thành công. Vui lòng kiểm tra trạng thái nhận tiền. Liên hệ hỗ trợ nếu có thắc mắc.'
  },
  tags: []
})

//  实付金额不足
templateMap.set('50-1', {
  title: {
    [LocaleType.ZH_CN]: '',
    [LocaleType.ZH_TW]: '',
    [LocaleType.EN_US]: '',
    [LocaleType.VI_VN]: ''
  },
  content: {
    [LocaleType.ZH_CN]: '您提交的 {{productPermissionType}} {{durationType}}订单,实付金额为 {{actualAmount}} U（支付时需自行承担 Gas 费）。请于 {{planExpireTime}} 前向 {{walletAddress}}({{chain}}) 补充支付 {{subAmount}} U ，否则订单将失败并被关闭。 {{payNow}}',
    [LocaleType.ZH_TW]: '您提交的 {{productPermissionType}} {{durationType}}訂單,實付金額爲 {{actualAmount}} U（支付時需自行承擔 Gas 費）。請於 {{planExpireTime}} 前向 {{walletAddress}}({{chain}}) 補充支付 {{subAmount}} U ，否則訂單將失敗並被關閉。 {{payNow}}',
    [LocaleType.EN_US]: 'Your submitted {{productPermissionType}} {{durationType}} order has a paid amount of {{actualAmount}} U (you are responsible for Gas fees during payment). Please make an additional payment of {{subAmount}} U to {{walletAddress}}({{chain}}) before {{planExpireTime}}, otherwise the order will fail and be closed. {{payNow}}',
    [LocaleType.VI_VN]: 'Đơn hàng {{durationType}} {{productPermissionType}} bạn đã gửi có số tiền thực thanh toán là {{actualAmount}} U (bạn tự chịu phí Gas khi thanh toán). Vui lòng bổ sung thanh toán {{subAmount}} U vào {{walletAddress}}({{chain}}) trước {{planExpireTime}}, nếu không đơn hàng sẽ thất bại và bị đóng. {{payNow}}'
  },
  tags: []
})

//  活动通知
templateMap.set('0', {
  title: {
    [LocaleType.ZH_CN]: '活动通知',
    [LocaleType.ZH_TW]: '活動通知',
    [LocaleType.EN_US]: 'Event Notification',
    [LocaleType.VI_VN]: 'Thông báo sự kiện'
  },
  content: {
    [LocaleType.ZH_CN]: '',
    [LocaleType.ZH_TW]: '',
    [LocaleType.EN_US]: '',
    [LocaleType.VI_VN]: ''
  },
  tags: []
})

export { templateMap }
