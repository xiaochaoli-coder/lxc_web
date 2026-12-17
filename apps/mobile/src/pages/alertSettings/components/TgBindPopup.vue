<script setup lang="ts">
import { api_initTgBotBind, api_unbindTgBotBind, api_verifyTgBotBind } from '@valulu/api/tgBot'
import { openUrl } from '@/utils'
import { getLearnGitbookUrl, LEARN_GITBOOK_PATHS } from '@/utils/learnGitbook'

const emit = defineEmits<{
  (e: 'success'): void
}>()

const telegramBotGuideUrl = getLearnGitbookUrl(LEARN_GITBOOK_PATHS.TELEGRAM_BOT)

const toast = useToast()
const visible = ref<boolean>(false)
const currentStep = ref<number>(0)
const botToken = ref<string>('')
const userBotUrl = ref<string>('')
const botUrlIsClick = ref<boolean>(false)
const isBind = ref<boolean>(false)
const bindLoading = ref<boolean>(false)
const bindSteps = ref<{ title: string, value: number }[]>([
  {
    title: $t('monitor.tgBotBind'),
    value: 0
  },
  {
    title: $t('monitor.tgBotBindVerify'),
    value: 1
  }
])

function open(bind?: boolean) {
  visible.value = true
  currentStep.value = 0
  botToken.value = ''
  isBind.value = !!bind
}

function close() {
  visible.value = false
}

function handleBotUrlClick() {
  botUrlIsClick.value = true
  openUrl(userBotUrl.value)
}

async function handleSaveBotToken() {
  if (!botToken.value) {
    toast.error({ msg: $t('monitor.pleaseInputBotToken'), duration: 1500, direction: 'vertical' })
    return
  }
  bindLoading.value = true
  try {
    const url = await api_initTgBotBind({ botToken: botToken.value })
    userBotUrl.value = url
    currentStep.value = 1
  } catch (error) {
    console.error(error)
  } finally {
    bindLoading.value = false
  }
}

async function handleVerifyBotToken() {
  bindLoading.value = true
  try {
    await api_verifyTgBotBind({ botToken: botToken.value })
    toast.success({ msg: $t('monitor.tgBotBindSuccess'), duration: 1500, direction: 'vertical' })
    close()
    emit('success')
  } catch (error) {
    console.error(error)
  } finally {
    bindLoading.value = false
  }
}

async function handleUnbindBot() {
  bindLoading.value = true
  try {
    await api_unbindTgBotBind()
    toast.success({ msg: $t('monitor.tgBotUnbindSuccess'), duration: 1500, direction: 'vertical' })
    close()
    emit('success')
  } catch (error) {
    console.error(error)
  } finally {
    bindLoading.value = false
  }
}
  
defineExpose({
  open,
  close
})
</script>

<template>
  <v-popup v-model="visible" :title="$t('monitor.tgBotBinding')">
    <view v-if="isBind" class="pt-12rpx">
      <view class="text-body-3 color-text-950 mb-32rpx text-center">
        {{ $t('monitor.tgBotRunning') }}
      </view>
      <view class="w-full p-16rpx pb-64rpx">
        <wd-button class="w-full" @click="handleUnbindBot">
          {{ $t('monitor.tgBotUnbindBtn') }}
        </wd-button>
      </view>
    </view>
    <view v-else class="pt-12rpx">
      <wd-steps :active="currentStep" align-center>
        <wd-step v-for="option in bindSteps" :key="option.value" :title="option.title" />
      </wd-steps>
      <view v-if="currentStep === 0" class="tg-bind-process-step-1 mt-16rpx mb-32rpx px-32rpx pt-24rpx">
        <view class="tg-bind-create-bot text-body-3 color-text-950 mb-32rpx">
          1、
          <text class="tg-bind-link text-body-3 color-text-brand-1" @click="openUrl('https://t.me/BotFather')">
            {{ $t('monitor.openLink') }}Telegram
          </text>
          ，{{ $t('monitor.tgBindStepCreateBotLinkDesc') }}
        </view>
        <view class="tg-bind-bot-token-input flex flex-col gap-16rpx">
          <view class="text-body-3 color-text-950 flex items-center whitespace-nowrap mb-32rpx">
            2、<wd-input v-model="botToken" class="w-full" :placeholder="$t('monitor.pleaseInputBotToken')" show-password clearable />
          </view>
          <wd-button :disabled="!botToken" :loading="bindLoading" @click="handleSaveBotToken">
            {{ $t('monitor.saveBotToken') }}
          </wd-button>
        </view>
      </view>
      <view v-if="currentStep === 1" class="tg-bind-process-step-2 mt-16rpx mb-32rpx px-32rpx pt-24rpx">
        <view class="tg-bind-verify-bot text-body-3 color-text-950 mb-32rpx">
          1、
          <text class="tg-bind-link text-body-3 color-text-brand-1" @click="handleBotUrlClick">
            {{ $t('monitor.openLink') }}Telegram
          </text>
          ，{{ $t('monitor.tgBindStepVerifyBotDesc') }}
        </view>
        <view class="tg-bind-bot-token-input text-body-3 color-text-950 flex flex-col gap-16rpx">
          2、{{ $t('monitor.tgBotBindVerify') }}
          <wd-button :loading="bindLoading" :disabled="!userBotUrl || !botUrlIsClick" @click="handleVerifyBotToken">
            {{ $t('monitor.tgBotBindVerifyBtn') }}
          </wd-button>
        </view>
      </view>
      <view
        class="tg-bind-tutorial mt-16rpx mb-64rpx text-caption-2 color-text-brand-1 text-center cursor-pointer"
        @click="openUrl(telegramBotGuideUrl)"
      >
        {{ $t('monitor.tgBindTutorial') }}
      </view>
    </view>
  </v-popup>
</template>

<style scoped lang="scss">
.tg-bind-link {
  text-decoration: underline;
}
</style>
