export default {
  // Tab labels
  priceTracking: 'Price Tracking',
  capitalTracking: 'Capital Tracking',
  volumeTracking: 'Transaction Volume Tracking',
  onChainTracking: 'On-Chain Tracking',

  // Alert related
  alertType: 'Alert Type',
  realTimePrice: 'Real-time Price',
  triggerPrice: 'Trigger Price',
  activatePrice: 'Activate Price',
  gainRange: 'Gain Range',
  declineRange: 'Decline Range',
  addCustomAlert: 'Add Custom Alert',
  addAlert: 'Add Alert',
  customSignal: 'Custom Signal',

  // Confirmation messages
  confirmDeleteAlert: 'Are you sure to delete this alert?',
  deleteSuccess: 'Delete successful',
  deleteFailed: 'Delete failed, please try again!',
  saveSuccess: 'Save successful',
  saveFailed: 'Save failed, please try again',

  // Alert methods
  aiAlertPopup: 'AI Alert Popup',
  popUpNotification: 'Pop-up Notification',
  emailNotification: 'Email Notification',
  noAlertMethod: 'No Alert Method',

  // Form validation
  pleaseSelectToken: 'Please select token',
  pleaseSelectAlertType: 'Please select alert type',
  pleaseSelectType: 'Please select type',
  pleaseSelectTimePeriod: 'Please select time period',
  pleaseSelectAtLeast4Periods: 'Please select at least 4 periods',
  pleaseInputMaxCapital: 'Please input max capital',
  pleaseInputMaxVolume: 'Please input max volume',
  pleaseInputMinAmount: 'Please input min amount',
  pleaseInputMaxAmount: 'Please input max amount',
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
  inputTriggerPrice: 'Please input trigger price',
  inputGainRange: 'Please input gain range',
  inputDeclineRange: 'Please input decline range',
  activatePriceDefault: 'Default to latest price if activation price is not set',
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
  dataDensity: 'Data Density',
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
  inputAddress: 'Input Address',

  // Validation messages
  triggerPriceMustBePositive: 'Trigger price must be a positive number',
  inputThresholdPrice: 'Please input threshold price',
  activatePriceMustBePositive: 'Activate price must be a positive number',
  changeRangeMustBePositive: 'Change range must be a positive number',
  pleaseSelectAlertInterval: 'Please select alert interval',
  pleaseSelectAtLeastOneMethod: 'Please select at least one alert method',
  gainsDeclineAtLeastOne: 'Please fill in at least one of gain or decline',
  mustBePositiveNumber: 'Must be a positive number',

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
  volumeAlert: 'Transaction Volume Alert',
  capitalFlowTips: 'Tips: Alert when maximum capital accumulation meeting conditions occurs across multiple time periods.',
  largeTokenTransfer: 'Token Large Transfer',
  largeAddressTransfer: 'Address Large Transfer',
  maxInflowHigher: 'Real-time monitoring of the maximum net inflow of capital in multiple time periods',
  maxVolumeHigher: 'Real-time monitoring of the maximum trading volume in multiple time periods',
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
  confirmDelete: 'Confirm delete this alert?',
  confirmAction: 'Confirm this action?',
  unsavedChanges: 'You have unsaved changes. Are you sure you want to leave?',

  // Tips
  priceRiseTip: 'When the market price is below {fixed}, and the price rises above {fixed}, the alert is triggered automatically.',
  priceFallTip: 'When the market price is above {fixed}, and the price falls below {fixed}, the alert is triggered automatically.',
  gainDeclineRangeTip:
    'In the last {timeType}, the price {changeType} exceeds {change}, and the real-time price exceeds {threshold}, the alert is triggered automatically.',
  triggerPriceTip: 'Trigger Price',
  specificValueTip: 'Specific Value',
  bindEmailEnable: 'Please bind your email before enabling'
}
