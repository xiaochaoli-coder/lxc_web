export default {
  smartBidding: '智能選標',
  price: '價格',
  aiTracking: '訊號歷史紀錄',
  fieldActionNotice: '{symbol}的 "{field}" 已{action}',
  batchFieldActionNotice: '{count}個代幣的 "{field}" 已{action}',
  volume: '成交量',
  largeTransfer: '大額轉賬',
  allSettings: '全部設置',
  singleCoinSettings: '單幣設置',
  aiAlertMonitoring: '異動看漲監控',
  aiOpportunityMonitoring: '機會看漲監控',
  aiRiskMonitoring: '風險看跌監控',
  fundTracking: '資金跟蹤',
  transactionVolumeTracking: '交易量跟蹤',
  alertNotification: '預警通知',
  getListFailed: '獲取列表失敗',

  // 標籤頁
  priceTracking: '價格跟蹤',
  capitalTracking: '資金跟蹤',
  volumeTracking: '交易量跟蹤',
  onChainTracking: '鏈上跟蹤',

  // 一級分類
  aiTrackingCategory: 'AI追蹤',
  fundTrackingCategory: '資金追蹤',
  onChainTrackingCategory: '鏈上追蹤',
  priceTrackingCategory: '價格跟蹤',
  aiMarketAnalysis: 'AI大盤即時解析',
  aiMarketAnalysisDesc: '大模型根據多維度數據，對 BTC/ETH 行情進行即時解析的數據',
  tgBotBindingText: '綁定',

  // 預警相關
  alertType: '預警類型',
  realTimePrice: '實時價格',
  triggerPrice: '觸發價格',
  activatePrice: '激活價格',
  gainRange: '漲幅',
  declineRange: '跌幅',
  addCustomAlert: '添加自定義預警',
  addToken: '添加代幣',
  addAddress: '添加地址',
  addAlert: '添加預警',
  customSignal: '自定義信號',

  // 確認消息
  confirmDeleteAlert: '確定刪除該預警嗎？',
  deleteSuccess: '刪除成功',
  deleteFailed: '刪除失敗，請重試！',
  saveSuccess: '保存成功',
  saveFailed: '保存失敗，請重試',

  // 預警方式
  aiAlertPopup: 'AI預警彈窗',
  popUpNotification: '網頁彈窗通知',
  webPopUpNotification: 'WEB彈窗通知',
  webPopUp: 'WEB彈窗',
  appNotification: 'APP通知',
  emailNotification: '郵箱通知',
  tgBotNotification: 'Tg通知',
  tgBotBinding: '綁定Telegram',
  tgBotUnbind: 'TG Bot 解綁',
  tgBotUnbindTips: '確定解綁 {messageType} 的 TG Bot 嗎？',
  tgBindTutorial: '操作教程',
  tgBotBind: '綁定Bot',
  tgBotBindVerify: '發送Start後，點擊驗證',
  tgBotBindVerifyBtn: '驗證',
  openLink: '點擊打開',
  tgBindStepCreateBotLinkDesc: '獲得Token',
  pleaseInputBotToken: '請輸入Bot Token',
  saveBotToken: '保存Token',
  tgBindStepVerifyBotDesc: '在我的Bot對話框，發送Start',
  tgBotBindSuccess: '綁定成功',
  tgBotUnbindSuccess: '解綁成功',
  tgBotRunning: '{botName} 運行中',
  tgBotUnbindBtn: '解綁',
  noAlertMethod: '無預警方式',
  addTgBot: '添加 TG Bot',
  tgBotDeduplication: 'TG 消息去重',

  // 表單驗證
  pleaseSelectToken: '請選擇代幣',
  pleaseSelectAlertType: '請選擇預警類型',
  pleaseSelectType: '請選擇類型',
  pleaseSelectTimePeriod: '請選擇時間週期',
  pleaseSelectAtLeast4Periods: '請至少選擇4個時間週期',
  pleaseInputMaxCapital: '請輸入最大資金',
  pleaseInputMaxVolume: '請輸入最大交易量',
  pleaseInputMinAmount: '請輸入最小金額',
  pleaseInputMaxAmount: '請輸入最大金額',
  maxAmountMustBeGreaterThanMinAmount: '最大金額必須大於最小金額',

  // 資金類型
  spotCapital: '現貨資金',
  futuresCapital: '合約資金',
  deliveryContract: '交割合約',
  spotFuturesContract: '現貨合約',

  // 表單標籤
  selectToken: '選擇代幣',
  priceAlert: '價格預警',
  selectAlertType: '預警類型',
  inputTriggerPrice: '請輸入觸發價格',
  inputGainRange: '請輸入漲幅',
  inputDeclineRange: '請輸入跌幅',
  activatePriceDefault: '未設置激活價格，默認使用最新價格',
  alertInterval: '預警間隔',
  alertMethod: '預警方式',
  repeatAlert: '重複提醒',
  onceAlert: '僅提醒一次',
  aiAlertPopupMethod: 'AI預警彈窗',
  emailAlertMethod: '郵件預警',

  // 提醒類型
  reminderType: '提醒類型',
  repeatReminder: '重複提醒',
  onceOnly: '僅提醒一次',

  // 數據字段
  type: '類型',
  timePeriod: '時間週期',
  maxCapital: '最大資金',
  maxVolume: '最大交易量',
  maxCapitalChange: '最大資金變化',
  maxVolumeChange: '最大交易量變化',
  minAmount: '最小金額',
  maxAmount: '最大金額',
  increase: '上漲',
  decrease: '下跌',
  address: '地址',
  amount: '金額',
  inputAddress: '輸入地址',

  // 驗證消息
  triggerPriceMustBePositive: '觸發價格必須是大於0的數字',
  inputThresholdPrice: '請輸入激活價格',
  activatePriceMustBePositive: '激活價格必須是大於0的數字',
  changeRangeMustBePositive: '漲跌幅必須是大於0的數字',
  pleaseSelectAlertInterval: '請選擇預警間隔',
  pleaseSelectAtLeastOneMethod: '請至少選擇一種預警方式',
  gainsDeclineAtLeastOne: '漲幅和跌幅至少填寫一個',
  mustBePositiveNumber: '必須是大於0的數字',

  // 預警類型選項
  priceRiseTo: '價格漲到',
  priceFallTo: '價格跌到',
  gain5Min: '5分鐘內漲幅',
  decline5Min: '5分鐘內跌幅',
  gain1Day: '1天內漲幅',
  decline1Day: '1天內跌幅',
  gain7Day: '7天內漲幅',
  decline7Day: '7天內跌幅',

  // 時間間隔選項
  interval5Min: '5分鐘',
  interval30Min: '30分鐘',
  interval1Hour: '1小時',
  interval4Hour: '4小時',
  interval12Hour: '12小時',
  interval24Hour: '24小時',
  interval7Day: '7天',

  // 對話框
  dialogTitle: '標題',

  // 額外翻譯
  capitalFlow: '資金流',
  capitalFlowAlert: '資金流預警',
  volumeAlert: '交易量預警',
  capitalFlowTips: '提示：在多個時間週期內，出現符合條件的最大資金積累時預警。',
  largeTokenTransfer: '代幣大額交易',
  largeAddressTransfer: '地址大額轉賬',
  maxInflowHigher: '實時監控在多個時間週期內的最大資金淨流入',
  maxVolumeHigher: '實時監控在多個時間週期內的最大交易量',
  basedOnMaxInflow: '按照監控到的最大淨流入資金為計算基礎',
  basedOnMaxVolume: '按照監控到的最大交易量為基礎',
  inputGain: '漲幅',
  inputDecline: '跌幅',
  placeholderGain: '漲幅',
  placeholderDecline: '跌幅',
  placeholderGainBreak: '漲幅突破',
  placeholderDeclineBreak: '跌幅突破',

  // 基本操作
  save: '保存',
  cancel: '取消',
  confirm: '確認',

  // 狀態
  enabled: '啟用',
  disabled: '禁用',
  active: '激活',
  inactive: '未激活',

  // 消息類型
  success: '成功',
  error: '錯誤',
  warning: '警告',
  info: '信息',

  // 操作消息
  addSuccess: '添加成功',
  editSuccess: '編輯成功',
  operationFailed: '操作失敗',

  // 驗證消息
  required: '此字段為必填項',
  invalidFormat: '格式不正確',
  invalidRange: '數值超出範圍',
  invalidPrice: '價格必須大於0',
  invalidPercentage: '百分比必須在0-100之間',

  // 時間選項
  fiveMinutes: '5分鐘',
  tenMinutes: '10分鐘',
  thirtyMinutes: '30分鐘',
  oneHour: '1小時',
  sixHours: '6小時',
  twelveHours: '12小時',
  oneDay: '1天',

  // 對話框
  confirmDelete: '確認刪除此預警嗎？',
  confirmAction: '確認執行此操作嗎？',
  unsavedChanges: '有未保存的更改，確認離開嗎？',

  // 提示
  priceTip: '當市場價格{state}{fixed}時，預警提醒。',
  gainDeclineRangeTip: '最近{timeType}，價格{changeType}突破{change}，且實時幣價突破{threshold}時，自動預警。',
  triggerPriceTip: '觸發價',
  specificValueTip: '具體的值',
  bindEmailEnable: '請綁定郵箱後開啟',
  riseBreakthrough: '上漲突破',
  fallBreakthrough: '下跌跌破',
  breakthrough: '突破',
  fallBelow: '跌破',
  above: '高於',
  below: '低於',
  aiTrackingTip: '關閉後將停止追蹤且收不到最新消息',

  customTracking: '自定義跟蹤',
  messageSelect: '訊號設定',
  minMarketCap: '最小市值',
  maxMarketCap: '最大市值'
}
