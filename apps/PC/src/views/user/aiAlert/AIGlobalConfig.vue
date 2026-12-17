<script setup lang="ts">
import type { AiAlertChannelCardConfig, AlertMessageType } from './components/AiAlertChannelCard/types'
import { AITrackingMessageType, ChannelType } from '@valulu/enums'
import AiAlertChannelCard from './components/AiAlertChannelCard/index.vue'
import MessageSelect from './components/MessageSelect.vue'
import { useMessageType } from './useMessageType'

const props = defineProps<{
  type: AITrackingMessageType | null
  globalStatus: Record<string, boolean>
  tgBotBindStatus: boolean
}>()
const emit = defineEmits<{
  switchChange: [key: ChannelType, value: boolean]
  openTgBotUnbind: [key: number]
  openTgBotBind: [key: number]
}>()

const { messageList, getLoading, AlertCardConfig, initMessage } = useMessageType()

function getMessageByCardKey(cardKey: ChannelType): AlertMessageType[] {
  const list = messageList.value.filter(item => item.channelType === cardKey)
  // 历史记录已选择的记录
  const historyList = messageList.value.filter(item => item.channelType === ChannelType.HISTORY && item.isEnabled)
  // 其他记录只能选择历史记录中已选择的记录
  if (cardKey !== ChannelType.HISTORY) {
    return list.filter(item => historyList.some(historyItem => historyItem.userMessageType === item.userMessageType))
  }
  return list
}
const messageSelectRef = useTemplateRef<InstanceType<typeof MessageSelect>>('messageSelectRef')
function handleShowMore(card: AiAlertChannelCardConfig) {
  const messages = getMessageByCardKey(card.key)
  messageSelectRef.value?.open(messages)
}
function parserType(key: ChannelType): string {
  switch (key) {
    case ChannelType.HISTORY:
      return 'history'
    case ChannelType.POP_UPS:
      return 'popUps'
    case ChannelType.EMAIL:
      return 'email'
    case ChannelType.TG:
      return 'tg'
  }
}
onMounted(() => {
  initMessage(props.type)
})
</script>

<template>
  <div class="ai-alert-page flex flex-col gap-16px">
    <v-card no-border>
      <template #title>
        <div class="text-body-1b color-text-950">
          <p class="mb-8px">
            {{ $t('aiTracking.aiAlertGlobalSettings') }}
          </p>
          <p class="text-caption-1 color-text-500">
            {{ $t('aiTracking.aiAlertGlobalSettingsDesc') }}
          </p>
        </div>
      </template>
      <div class="ai-alert-page__channels grid gap-16px" :class="{ 'is-chance-or-risk': props.type === AITrackingMessageType.CHANCE || props.type === AITrackingMessageType.RISK }">
        <AiAlertChannelCard
          v-for="card in AlertCardConfig"
          :key="card.key"
          :enabled="globalStatus[parserType(card.key)]"
          :global-status="globalStatus"
          :tg-bot-bind-status="tgBotBindStatus"
          :config="card"
          @switch-change="(key: ChannelType, value: boolean) => emit('switchChange', key, value)"
          @show-more="handleShowMore(card)"
          @open-tg-bot-unbind="emit('openTgBotUnbind', props.type as number)"
          @open-tg-bot-bind="emit('openTgBotBind', props.type as number)"
        />
      </div>
    </v-card>
    <MessageSelect ref="messageSelectRef" @success="initMessage(props.type)" />
  </div>
</template>

<style scoped lang="less">
.ai-alert-page__channels {
  grid-template-columns: repeat(3, minmax(0, 1fr));
  &.is-chance-or-risk {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  @media (max-width: 1200px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  @media (max-width: 768px) {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
