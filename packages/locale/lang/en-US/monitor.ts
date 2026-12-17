export default {
  smartBidding: 'Smart Bidding',
  price: 'Price',
  aiTracking: 'Signal History',
  fieldActionNotice: '"{field}" of {symbol} has been {action}',
  batchFieldActionNotice: '"{field}" of {count} tokens have been {action}',
  volume: 'Volume',
  largeTransfer: 'Large Transfer',
  allSettings: 'All Settings',
  singleCoinSettings: 'Single Coin Settings',
  aiAlertMonitoring: 'AI Alert Monitoring',
  aiOpportunityMonitoring: 'AI Opportunity Monitoring',
  aiRiskMonitoring: 'AI Risk Monitoring',
  fundTracking: 'Fund Tracking',
  transactionVolumeTracking: 'Transaction Volume Tracking',
  alertNotification: 'Alert Notification',
  getListFailed: 'Failed to get list',

  // Tab labels
  priceTracking: 'Price Tracking',
  capitalTracking: 'Capital Tracking',
  volumeTracking: 'Volume Tracking',
  onChainTracking: 'On-Chain Tracking',

  // Category labels
  aiTrackingCategory: 'AI Tracking',
  fundTrackingCategory: 'Fund Tracking',
  onChainTrackingCategory: 'On-Chain Tracking',
  priceTrackingCategory: 'Price Tracking',
  aiMarketAnalysis: 'AI Live Market Analysis',
  aiMarketAnalysisDesc: 'Real-time BTC/ETH market analysis data based on multi-dimensional inputs from large models.',
  tgBotBindingText: 'Bind',

  // Alert related
  alertType: 'Alert Type',
  realTimePrice: 'Real-time Price',
  triggerPrice: 'Trigger Price',
  activatePrice: 'Activate Price',
  gainRange: 'Gain',
  declineRange: 'Decline',
  addCustomAlert: 'Add Custom Alert',
  addToken: 'Add Token',
  addAddress: 'Add Address',
  addAlert: 'Add Alert',
  customSignal: 'Custom Signal',

  // Confirmation messages
  confirmDeleteAlert: 'Confirm to delete this alert?',
  deleteSuccess: 'Deleted successfully',
  deleteFailed: 'Delete failed, please retry!',
  saveSuccess: 'Saved successfully',
  saveFailed: 'Save failed, please retry',

  // Alert methods
  aiAlertPopup: 'AI Alert Popup',
  popUpNotification: 'Web Popup Notification',
  webPopUpNotification: 'WEB Popup Notification',
  webPopUp: 'WEB Popup',
  appNotification: 'App Notification',
  emailNotification: 'Email Notification',
  tgBotNotification: 'Tg Notification',
  tgBotBinding: 'Bind Telegram',
  tgBotUnbind: 'Unbind TG Bot',
  tgBotUnbindTips: 'Are you sure you want to unbind the TG Bot for {messageType}?',
  tgBindTutorial: 'Tutorial',
  tgBotBind: 'Bind Bot',
  tgBotBindVerify: 'After sending Start, click Verify',
  tgBotBindVerifyBtn: 'Verify',
  openLink: 'Click to open',
  tgBindStepCreateBotLinkDesc: 'Get Token',
  pleaseInputBotToken: 'Please enter Bot Token',
  saveBotToken: 'Save Token',
  tgBindStepVerifyBotDesc: 'In My Bot dialog, send Start',
  tgBotBindSuccess: 'Bind successful',
  tgBotUnbindSuccess: 'Unbind successful',
  tgBotRunning: '{botName} is running',
  tgBotUnbindBtn: 'Unbind',
  noAlertMethod: 'No Alert Method',
  addTgBot: 'Add TG Bot',
  tgBotDeduplication: 'Deduplicate TG messages',

  // Form validation
  pleaseSelectToken: 'Please select a token',
  pleaseSelectAlertType: 'Please select alert type',
  pleaseSelectType: 'Please select type',
  pleaseSelectTimePeriod: 'Please select time period',
  pleaseSelectAtLeast4Periods: 'Please select at least 4 periods',
  pleaseInputMaxCapital: 'Please enter max capital',
  pleaseInputMaxVolume: 'Please enter max volume',
  pleaseInputMinAmount: 'Please enter min amount',
  pleaseInputMaxAmount: 'Please enter max amount',
  maxAmountMustBeGreaterThanMinAmount: 'Max amount must be greater than min amount',

  // Capital types
  spotCapital: 'Spot Capital',
  futuresCapital: 'Futures Capital',
  deliveryContract: 'Delivery Contract',
  spotFuturesContract: 'Spot Futures Contract',

  // Form labels
  selectToken: 'Select Token',
  priceAlert: 'Price Alert',
  selectAlertType: 'Alert Type',
  inputTriggerPrice: 'Enter trigger price',
  inputGainRange: 'Enter gain',
  inputDeclineRange: 'Enter decline',
  activatePriceDefault: 'Default to latest price if not set',
  alertInterval: 'Alert Interval',
  alertMethod: 'Alert Method',
  repeatAlert: 'Repeat Alert',
  onceAlert: 'Alert Once',
  aiAlertPopupMethod: 'AI Alert Popup',
  emailAlertMethod: 'Email Alert',

  // Reminder types
  reminderType: 'Reminder Type',
  repeatReminder: 'Repeat Reminder',
  onceOnly: 'Once Only',

  // Data fields
  type: 'Type',
  timePeriod: 'Time Period',
  maxCapital: 'Max Capital',
  maxVolume: 'Max Volume',
  maxCapitalChange: 'Max Capital Change',
  maxVolumeChange: 'Max Volume Change',
  minAmount: 'Min Amount',
  maxAmount: 'Max Amount',
  increase: 'Increase',
  decrease: 'Decrease',
  address: 'Address',
  amount: 'Amount',
  inputAddress: 'Enter address',

  // Validation messages
  triggerPriceMustBePositive: 'Trigger price must be greater than 0',
  inputThresholdPrice: 'Enter activate price',
  activatePriceMustBePositive: 'Activate price must be greater than 0',
  changeRangeMustBePositive: 'Change range must be greater than 0',
  pleaseSelectAlertInterval: 'Please select alert interval',
  pleaseSelectAtLeastOneMethod: 'Please select at least one alert method',
  gainsDeclineAtLeastOne: 'Enter at least one of gain or decline',
  mustBePositiveNumber: 'Must be greater than 0',

  // Alert type options
  priceRiseTo: 'Price Rise To',
  priceFallTo: 'Price Fall To',
  gain5Min: '5Min Gain',
  decline5Min: '5Min Decline',
  gain1Day: '1Day Gain',
  decline1Day: '1Day Decline',
  gain7Day: '7Day Gain',
  decline7Day: '7Day Decline',

  // Interval options
  interval5Min: '5 Minutes',
  interval30Min: '30 Minutes',
  interval1Hour: '1 Hour',
  interval4Hour: '4 Hours',
  interval12Hour: '12 Hours',
  interval24Hour: '24 Hours',
  interval7Day: '7 Days',

  // Dialog
  dialogTitle: 'Title',

  // Additional translations
  capitalFlow: 'Capital Flow',
  capitalFlowAlert: 'Capital Flow Alert',
  volumeAlert: 'Volume Alert',
  capitalFlowTips: 'Tip: Alert when max capital accumulation meeting conditions occurs across multiple periods.',
  largeTokenTransfer: 'Token Large Transfer',
  largeAddressTransfer: 'Address Large Transfer',
  maxInflowHigher: 'Real-time monitor max net capital inflow across multiple periods',
  maxVolumeHigher: 'Real-time monitor max trading volume across multiple periods',
  basedOnMaxInflow: 'Based on monitored max net inflow capital',
  basedOnMaxVolume: 'Based on monitored max trading volume',
  inputGain: 'Gain',
  inputDecline: 'Decline',
  placeholderGain: 'Gain',
  placeholderDecline: 'Decline',
  placeholderGainBreak: 'Gain Break',
  placeholderDeclineBreak: 'Decline Break',

  // Basic operations
  save: 'Save',
  cancel: 'Cancel',
  confirm: 'Confirm',

  // Status
  enabled: 'Enabled',
  disabled: 'Disabled',
  active: 'Active',
  inactive: 'Inactive',

  // Message types
  success: 'Success',
  error: 'Error',
  warning: 'Warning',
  info: 'Info',

  // Operation messages
  addSuccess: 'Added successfully',
  editSuccess: 'Edited successfully',
  operationFailed: 'Operation failed',

  // Validation messages
  required: 'This field is required',
  invalidFormat: 'Invalid format',
  invalidRange: 'Value out of range',
  invalidPrice: 'Price must be greater than 0',
  invalidPercentage: 'Percentage must be between 0-100',

  // Time options
  fiveMinutes: '5 Minutes',
  tenMinutes: '10 Minutes',
  thirtyMinutes: '30 Minutes',
  oneHour: '1 Hour',
  sixHours: '6 Hours',
  twelveHours: '12 Hours',
  oneDay: '1 Day',

  // Dialogs
  confirmDelete: 'Confirm to delete this alert?',
  confirmAction: 'Confirm this action?',
  unsavedChanges: 'You have unsaved changes. Leave anyway?',

  // Tips
  priceTip: 'Alert when market price {state} {fixed}.',
  gainDeclineRangeTip: 'Auto alert when price {changeType} exceeds {change} in the last {timeType}, and real-time price exceeds {threshold}.',
  triggerPriceTip: 'Trigger Price',
  specificValueTip: 'Specific Value',
  bindEmailEnable: 'Please bind email first',
  riseBreakthrough: 'rises above',
  fallBreakthrough: 'falls below',
  breakthrough: 'breakthrough',
  fallBelow: 'fall below',
  above: 'above',
  below: 'below',
  aiTrackingTip: 'After closing, the tracking will stop and you will not receive the latest message',

  customTracking: 'Custom Tracking',
  messageSelect: 'Signal Settings',
  minMarketCap: 'Min Market Cap',
  maxMarketCap: 'Max Market Cap'
}
