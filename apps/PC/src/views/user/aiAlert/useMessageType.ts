import type { AiAlertChannelCardConfig, AlertMessageType } from './components/AiAlertChannelCard/types'
import { api_getAiMessageChannelConfigList } from '@valulu/api/aicoin'
import { AITrackingMessageType, ChanceMessageType, ChannelType, FundsMessageType, RiskMessageType } from '@valulu/enums'
import { useRequest } from 'alova/client'

export function useMessageType() {
  const messageList = ref<AlertMessageType[]>([])
  const messageType = ref<AITrackingMessageType | null>(null)

  const chanceSubTypeText = computed(() => {
    return {
      [ChanceMessageType.ESCAPE]: $t('aiTracking.chanceEscape'),
      [ChanceMessageType.INCREASE]: $t('aiTracking.chanceIncrease'),
      [ChanceMessageType.REDUCE]: $t('aiTracking.chanceReduce'),
      [ChanceMessageType.ADD_CHANCE]: $t('aiTracking.chanceAddChance'),
      [ChanceMessageType.QUIT_CHANCE]: $t('aiTracking.chanceQuitChance'),
      [ChanceMessageType.GAINS]: $t('aiTracking.chanceGains'),
      [ChanceMessageType.DRAWDOWN]: $t('aiTracking.chanceDrawdown'),
      [ChanceMessageType.INCREASE_HOLDINGS_ACCELERATED]: $t('aiTracking.chanceIncreaseHoldingsAccelerated'),
      [ChanceMessageType.REDUCED_HOLDINGS_ACCELERATED]: $t('aiTracking.chanceReducedHoldingsAccelerated'),
      [ChanceMessageType.CHANCE_CAPITAL_PRESERVATION_REMINDER]: $t('aiTracking.chanceCapitalPreservationReminder')
    }
  })
  const riskSubTypeText = computed(() => {
    return {
      [RiskMessageType.ADD_RISK]: $t('aiTracking.riskAddRisk'),
      [RiskMessageType.QUIT_RISK]: $t('aiTracking.riskQuitRisk'),
      [RiskMessageType.RISK_DECLINE]: $t('aiTracking.riskRiskDecline'),
      [RiskMessageType.RISK_DRAW_DOWN]: $t('aiTracking.riskRiskDrawdown'),
      [RiskMessageType.ADD_TO_RISK]: $t('aiTracking.riskAddToRisk'),
      [RiskMessageType.AND_INFLOW_24H]: $t('aiTracking.riskAndInflow24h'),
      [RiskMessageType.RISK_CAPITAL_PRESERVATION_REMINDER]: $t('aiTracking.riskCapitalPreservationReminder')
    }
  })
  const fundsSubTypeText = computed(() => {
    return {
      [FundsMessageType.INFLOW_24H]: $t('aiTracking.fundsInflow24h'),
      [FundsMessageType.INFLOW_NOT_24H]: $t('aiTracking.fundsInflowNot24h'),
      [FundsMessageType.STRANGE_MOVEMENT]: $t('aiTracking.fundsStrangeMovement'),
      [FundsMessageType.EXIT]: $t('aiTracking.fundsExit'),
      [FundsMessageType.VOLUME_PRICE_CRITERIA]: $t('aiTracking.fundsVolumePriceCriteria'),
      [FundsMessageType.GAINS]: $t('aiTracking.fundsGains'),
      [FundsMessageType.FOMO_ESCALATION]: $t('aiTracking.fundsFomoEscalation'),
      [FundsMessageType.PROTECTION]: $t('aiTracking.fundsProtection'),
      [FundsMessageType.INFLOW_24H_FIRST]: $t('aiTracking.fundsInflow24hFirst'),
      [FundsMessageType.INFLOW_NOT_24H_FIRST]: $t('aiTracking.fundsInflowNot24hFirst'),
      [FundsMessageType.STRANGE_MOVEMENT_FIRST]: $t('aiTracking.fundsStrangeMovementFirst'),
      [FundsMessageType.VOLUME_PRICE_CRITERIA_FIRST]: $t('aiTracking.fundsVolumePriceCriteriaFirst')
    }
  })

  const getSignalRows = (item: AlertMessageType) => {
    if (item.messageType === AITrackingMessageType.CHANCE) {
      return { label: chanceSubTypeText.value[item.userMessageType as ChanceMessageType], value: item.userMessageType }
    } else if (item.messageType === AITrackingMessageType.RISK) {
      return { label: riskSubTypeText.value[item.userMessageType as RiskMessageType], value: item.userMessageType }
    } else if (item.messageType === AITrackingMessageType.FUNDS) {
      return { label: fundsSubTypeText.value[item.userMessageType as FundsMessageType], value: item.userMessageType }
    }
    return { label: '', value: 0 }
  }

  const webPopupConfig = computed<AiAlertChannelCardConfig>(() => {
    return {
      key: ChannelType.POP_UPS,
      icon: 'Commodity',
      title: $t('aiTracking.webPopupTitle'),
      description: $t('aiTracking.webPopupDesc'),
      showMore: true,
      signalRows: [...messageList.value.filter(item => item.channelType === ChannelType.POP_UPS && item.isEnabled).map(item => getSignalRows(item))]
    }
  })
  const emailConfig = computed<AiAlertChannelCardConfig>(() => {
    return {
      key: ChannelType.EMAIL,
      icon: 'Email',
      title: $t('aiTracking.emailTitle'),
      description: $t('aiTracking.emailDesc'),
      showMore: true,
      signalRows: [...messageList.value.filter(item => item.channelType === ChannelType.EMAIL && item.isEnabled).map(item => getSignalRows(item))]
    }
  })
  const tgConfig = computed<AiAlertChannelCardConfig>(() => {
    return {
      key: ChannelType.TG,
      icon: 'Tg',
      title: $t('aiTracking.tgNotifyTitle'),
      description: $t('aiTracking.tgNotifyDesc'),
      showMore: true,
      signalRows: [...messageList.value.filter(item => item.channelType === ChannelType.TG && item.isEnabled).map(item => getSignalRows(item))]
    }
  })
  const historyConfig = computed<AiAlertChannelCardConfig>(() => {
    return {
      key: ChannelType.HISTORY,
      icon: 'Commodity',
      title: $t('aiTracking.signalHistoryTitle'),
      description: $t('aiTracking.signalHistoryDesc'),
      showMore: true,
      signalRows: [...messageList.value.filter(item => item.channelType === ChannelType.HISTORY && item.isEnabled).map(item => getSignalRows(item))]
    }
  })

  const { loading: getLoading, send: getAiMessageChannelConfigList } = useRequest(() => api_getAiMessageChannelConfigList({
    messageType: messageType.value
  }), {
    immediate: false,
    initialData: []
  }).onSuccess((res: any) => {
    messageList.value = res.data
  })

  function initMessage(type: AITrackingMessageType | null) {
    messageType.value = type
    getAiMessageChannelConfigList()
  }

  const AlertCardConfig = computed<AiAlertChannelCardConfig[]>(() => {
    if (messageType.value === AITrackingMessageType.CHANCE) {
      return [webPopupConfig.value, emailConfig.value, tgConfig.value]
    } else if (messageType.value === AITrackingMessageType.RISK) {
      return [webPopupConfig.value, emailConfig.value, tgConfig.value]
    } else if (messageType.value === AITrackingMessageType.FUNDS) {
      return [webPopupConfig.value, tgConfig.value]
    }
    return []
  })
  return {
    getLoading,
    messageList,
    initMessage,
    getSignalRows,
    AlertCardConfig
  }
}
