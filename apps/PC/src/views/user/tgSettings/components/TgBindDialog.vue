<script setup lang="ts">
import { api_initTgBotBind, api_unbindTgBotBind, api_verifyTgBotBind } from '@valulu/api/tgBot'
import { MessagePlugin } from 'tdesign-vue-next'
import { openUrl } from '@/utils'

const emit = defineEmits<{
  (e: 'success'): void
}>()
const dialogVisible = ref<boolean>(false)
const currentStep = ref<number>(1)
const botToken = ref<string>('')
const userBotUrl = ref<string>('')
const botUrlIsClick = ref<boolean>(false)
const isBind = ref<boolean>(false)
const bindLoading = ref<boolean>(false)
const bindSteps = ref<{ title: string, value: number }[]>([
  {
    title: $t('monitor.tgBotBind'),
    value: 1
  },
  {
    title: $t('monitor.tgBotBindVerify'),
    value: 2
  }
])
const botName = ref<string>('')
const botId = ref<string>('')
function open(bind?: boolean, data?: any) {
  dialogVisible.value = true
  currentStep.value = 1
  botToken.value = ''
  isBind.value = !!bind
  if (data) {
    botName.value = data.botName
    botId.value = data.id
  }
}

function close() {
  dialogVisible.value = false
}

async function handleSaveBotToken() {
  if (!botToken.value) {
    MessagePlugin.error($t('monitor.pleaseInputBotToken'))
    return
  }
  bindLoading.value = true
  try {
    const url = await api_initTgBotBind({ botToken: botToken.value })
    userBotUrl.value = url
    currentStep.value = 2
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
    MessagePlugin.success($t('monitor.tgBotBindSuccess'))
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
    await api_unbindTgBotBind({ botId: botId.value })
    MessagePlugin.success($t('monitor.tgBotUnbindSuccess'))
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
  <t-dialog
    v-model:visible="dialogVisible"
    :footer="false"
    :header="$t('monitor.tgBotBinding')"
    :close-on-overlay-click="isBind"
    :close-on-esc-keydown="isBind"
    width="430px"
  >
    <div v-if="isBind" class="pt-12px">
      <div class="text-body-3 color-text-950 mb-32px text-center">
        {{ $t('monitor.tgBotRunning', { botName: botName || '' }) }}
      </div>
      <div class="flex justify-end gap-16px">
        <t-button theme="default" @click="close">
          {{ $t('common.cancel') }}
        </t-button>
        <t-button theme="primary" @click="handleUnbindBot">
          {{ $t('monitor.tgBotUnbindBtn') }}
        </t-button>
      </div>
    </div>
    <div v-else class="pt-12px">
      <t-steps v-model="currentStep" :default-current="1" :options="bindSteps" readonly />
      <div v-if="currentStep === 1" class="tg-bind-process-step-1 mt-16px">
        <div class="tg-bind-create-bot text-body-3 color-text-950 mb-32px">
          1、
          <t-link theme="primary" size="large" :underline="true" target="_blank" href="https://t.me/BotFather">
            {{ $t('monitor.openLink') }}Telegram
          </t-link>
          ，{{ $t('monitor.tgBindStepCreateBotLinkDesc') }}
        </div>
        <div class="tg-bind-bot-token-input flex flex-col gap-16px">
          <div class="text-body-3 color-text-950 flex items-center whitespace-nowrap">
            2、<t-input v-model="botToken" :placeholder="$t('monitor.pleaseInputBotToken')" type="password" clearable />
          </div>
          <t-button theme="primary" :disabled="!botToken" :loading="bindLoading" @click="handleSaveBotToken">
            {{ $t('monitor.saveBotToken') }}
          </t-button>
        </div>
      </div>
      <div v-if="currentStep === 2" class="tg-bind-process-step-2 mt-16px">
        <div class="tg-bind-verify-bot text-body-3 color-text-950 mb-32px">
          1、
          <t-link theme="primary" size="large" :underline="true" target="_blank" :href="userBotUrl" @click="botUrlIsClick = true">
            {{ $t('monitor.openLink') }}Telegram
          </t-link>
          ，{{ $t('monitor.tgBindStepVerifyBotDesc') }}
        </div>
        <div class="tg-bind-bot-token-input text-body-3 color-text-950 flex flex-col gap-16px">
          2、{{ $t('monitor.tgBotBindVerify') }}
          <t-button theme="primary" :loading="bindLoading" :disabled="!userBotUrl || !botUrlIsClick" @click="handleVerifyBotToken">
            {{ $t('monitor.tgBotBindVerifyBtn') }}
          </t-button>
        </div>
      </div>
      <div
        class="tg-bind-tutorial mt-16px text-caption-2 color-text-brand-1 text-center cursor-pointer"
        @click="openUrl('https://valuescan-1.gitbook.io/valuescan/telegram-bot-she-zhi')"
      >
        {{ $t('monitor.tgBindTutorial') }}
      </div>
    </div>
  </t-dialog>
</template>

<style scoped lang="less">
.t-tabs {
  background-color: var(--v-bg-dialog-000);
  width: 100% !important;
}
</style>
