export default {
  smartBidding: '智能选标',
  price: '价格',
  aiTracking: '信号历史记录',
  fieldActionNotice: '{symbol}的 "{field}" 已{action}',
  batchFieldActionNotice: '{count}个代币的 "{field}" 已{action}',
  volume: '成交量',
  largeTransfer: '大额转账',
  allSettings: '全部设置',
  singleCoinSettings: '单币设置',
  aiAlertMonitoring: '异动看涨监控',
  aiOpportunityMonitoring: '机会看涨监控',
  aiRiskMonitoring: '风险看跌监控',
  fundTracking: '资金跟踪',
  transactionVolumeTracking: '交易量跟踪',
  alertNotification: '预警通知',
  getListFailed: '获取列表失败',

  // 标签页
  priceTracking: '价格跟踪',
  capitalTracking: '资金跟踪',
  volumeTracking: '交易量跟踪',
  onChainTracking: '链上跟踪',

  // 一级分类
  aiTrackingCategory: 'AI追踪',
  fundTrackingCategory: '资金追踪',
  onChainTrackingCategory: '链上追踪',
  priceTrackingCategory: '价格跟踪',
  aiMarketAnalysis: 'AI大盘实时解析',
  aiMarketAnalysisDesc: '大模型根据多维度数据，对 BTC/ETH 行情进行实时解析的数据',
  tgBotBindingText: '绑定',

  // 预警相关
  alertType: '预警类型',
  realTimePrice: '实时价格',
  triggerPrice: '触发价格',
  activatePrice: '激活价格',
  gainRange: '涨幅',
  declineRange: '跌幅',
  addCustomAlert: '添加自定义预警',
  addToken: '添加代币',
  addAddress: '添加地址',
  addAlert: '添加预警',
  customSignal: '自定义信号',

  // 确认消息
  confirmDeleteAlert: '确定删除该预警吗？',
  deleteSuccess: '删除成功',
  deleteFailed: '删除失败，请重试!',
  saveSuccess: '保存成功',
  saveFailed: '保存失败，请重试',

  // 预警方式
  aiAlertPopup: 'AI预警弹窗',
  popUpNotification: '网页弹窗通知',
  webPopUpNotification: 'WEB弹窗通知',
  webPopUp: 'WEB弹窗',
  appNotification: 'APP通知',
  emailNotification: '邮箱通知',
  tgBotNotification: 'Tg通知',
  tgBotBinding: '绑定Telegram',
  tgBotUnbind: 'TG Bot 解绑',
  tgBotUnbindTips: '确定解绑 {messageType} 的TG Bot吗？',
  tgBindTutorial: '操作教程',
  tgBotBind: '绑定Bot',
  tgBotBindVerify: '发送Start后，点击验证',
  openLink: '点击打开',
  tgBindStepCreateBotLinkDesc: '获得Token',
  pleaseInputBotToken: '请输入Bot Token',
  saveBotToken: '保存Token',
  tgBindStepVerifyBotDesc: '在我的Bot对话框，发送Start',
  tgBotBindVerifyBtn: '验证',
  tgBotBindSuccess: '绑定成功',
  tgBotUnbindSuccess: '解绑成功',
  tgBotRunning: '{botName} 运行中',
  tgBotUnbindBtn: '解绑',
  noAlertMethod: '无预警方式',
  addTgBot: '添加 TG Bot',
  tgBotDeduplication: 'TG 消息去重',

  // 表单验证
  pleaseSelectToken: '请选择代币',
  pleaseSelectAlertType: '请选择预警类型',
  pleaseSelectType: '请选择类型',
  pleaseSelectTimePeriod: '请选择时间周期',
  pleaseSelectAtLeast4Periods: '请至少选择4个时间周期',
  pleaseInputMaxCapital: '请输入最大资金',
  pleaseInputMaxVolume: '请输入最大交易量',
  pleaseInputMinAmount: '请输入最小金额',
  pleaseInputMaxAmount: '请输入最大金额',
  maxAmountMustBeGreaterThanMinAmount: '最大金额必须大于最小金额',

  // 资金类型
  spotCapital: '现货资金',
  futuresCapital: '合约资金',
  deliveryContract: '交割合约',
  spotFuturesContract: '现货合约',

  // 表单标签
  selectToken: '选择代币',
  priceAlert: '价格预警',
  selectAlertType: '预警类型',
  inputTriggerPrice: '请输入触发价格',
  inputGainRange: '请输入涨幅',
  inputDeclineRange: '请输入跌幅',
  activatePriceDefault: '未设置激活价格，默认使用最新价格',
  alertInterval: '预警间隔',
  alertMethod: '预警方式',
  repeatAlert: '重复提醒',
  onceAlert: '仅提醒一次',
  aiAlertPopupMethod: 'AI预警弹窗',
  emailAlertMethod: '邮件预警',

  // 提醒类型
  reminderType: '提醒类型',
  repeatReminder: '重复提醒',
  onceOnly: '仅提醒一次',

  // 数据字段
  type: '类型',
  timePeriod: '时间周期',
  maxCapital: '最大资金',
  maxVolume: '最大交易量',
  maxCapitalChange: '最大资金变化',
  maxVolumeChange: '最大交易量变化',
  minAmount: '最小金额',
  maxAmount: '最大金额',
  increase: '上涨',
  decrease: '下跌',
  address: '地址',
  amount: '金额',
  inputAddress: '输入地址',

  // 验证消息
  triggerPriceMustBePositive: '触发价格必须是大于0的数字',
  inputThresholdPrice: '请输入激活价格',
  activatePriceMustBePositive: '激活价格必须是大于0的数字',
  changeRangeMustBePositive: '涨跌幅必须是大于0的数字',
  pleaseSelectAlertInterval: '请选择预警间隔',
  pleaseSelectAtLeastOneMethod: '请至少选择一种预警方式',
  gainsDeclineAtLeastOne: '涨幅和跌幅至少填写一个',
  mustBePositiveNumber: '必须是大于0的数字',

  // 预警类型选项
  priceRiseTo: '价格涨到',
  priceFallTo: '价格跌到',
  gain5Min: '5分钟内涨幅',
  decline5Min: '5分钟内跌幅',
  gain1Day: '1天内涨幅',
  decline1Day: '1天内跌幅',
  gain7Day: '7天内涨幅',
  decline7Day: '7天内跌幅',

  // 时间间隔选项
  interval5Min: '5分钟',
  interval30Min: '30分钟',
  interval1Hour: '1小时',
  interval4Hour: '4小时',
  interval12Hour: '12小时',
  interval24Hour: '24小时',
  interval7Day: '7天',

  // 对话框
  dialogTitle: '标题',

  // 额外翻译
  capitalFlow: '资金流',
  capitalFlowAlert: '资金流预警',
  volumeAlert: '交易量预警',
  capitalFlowTips: '提示：在多个时间周期内，出现符合条件的最大资金积累时预警。',
  largeTokenTransfer: '代币大额交易',
  largeAddressTransfer: '地址大额转账',
  maxInflowHigher: '实时监控在多个时间周期内的最大资金净流入',
  maxVolumeHigher: '实时监控在多个时间周期内的最大交易量',
  basedOnMaxInflow: '按照监控到的最大净流入资金为计算基础',
  basedOnMaxVolume: '按照监控到的最大交易量为基础',
  inputGain: '涨幅',
  inputDecline: '跌幅',
  placeholderGain: '涨幅',
  placeholderDecline: '跌幅',
  placeholderGainBreak: '涨幅突破',
  placeholderDeclineBreak: '跌幅突破',

  // 基本操作
  save: '保存',
  cancel: '取消',
  confirm: '确认',

  // 状态
  enabled: '启用',
  disabled: '禁用',
  active: '激活',
  inactive: '未激活',

  // 消息类型
  success: '成功',
  error: '错误',
  warning: '警告',
  info: '信息',

  // 操作消息
  addSuccess: '添加成功',
  editSuccess: '编辑成功',
  operationFailed: '操作失败',

  // 验证消息
  required: '此字段为必填项',
  invalidFormat: '格式不正确',
  invalidRange: '数值超出范围',
  invalidPrice: '价格必须大于0',
  invalidPercentage: '百分比必须在0-100之间',

  // 时间选项
  fiveMinutes: '5分钟',
  tenMinutes: '10分钟',
  thirtyMinutes: '30分钟',
  oneHour: '1小时',
  sixHours: '6小时',
  twelveHours: '12小时',
  oneDay: '1天',

  // 对话框
  confirmDelete: '确认删除此预警吗？',
  confirmAction: '确认执行此操作吗？',
  unsavedChanges: '有未保存的更改，确认离开吗？',

  // 提示
  priceTip: '当市场价格{state}{fixed}时，预警提醒。',
  gainDeclineRangeTip: '最近{timeType}，价格{changeType}突破{change}，且实时币价突破{threshold}时，自动预警。',
  triggerPriceTip: '触发价',
  specificValueTip: '具体的值',
  bindEmailEnable: '请绑定邮箱后开启',
  riseBreakthrough: '上涨突破',
  fallBreakthrough: '下跌跌破',
  breakthrough: '突破',
  fallBelow: '跌破',
  above: '高于',
  below: '低于',
  aiTrackingTip: '关闭后将停止追踪且收不到最新消息',

  customTracking: '自定义跟踪',
  messageSelect: '信号设置',
  minMarketCap: '最小市值',
  maxMarketCap: '最大市值'
}
