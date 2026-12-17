<script setup lang="ts">
import { api_vipBenefit } from '@valulu/api/account'
import { useStorage } from '@vueuse/core'
import { useWatcher } from 'alova/client'
import SvgIcon from '@/components/SvgIcon/index'
import UserMessage from '@/pages/notification/components/UserMessage.vue'
import { useUserStore } from '@/stores/user'
import { $t } from '@/utils'

const BENEFIT_CONFIRM_RESET_MS = 10_000
const BENEFIT_POLL_MS = 20_000
const BENEFIT_NEXT_DIALOG_MS = 500

const visible = ref(false)
const userStore = useUserStore()
const router = useRouter()

const benefitMessageList = ref<Array<any>>([])
const currentBenefitMessageIndex = ref(0)

const currentBenefitMessage = computed(() => {
  const list = benefitMessageList.value
  const index = currentBenefitMessageIndex.value
  if (!list.length || index < 0 || index >= list.length) {
    return null
  }
  return {
    ...list[index],
    content: list[index].content ? JSON.parse(list[index].content) : null
  }
})

const showGoClaim = computed(() => {
  if (!currentBenefitMessage.value) return false
  const messageType = `${currentBenefitMessage.value.messageType}-${currentBenefitMessage.value.content?.innerMap?.noticeType}`
  return ['20-2', '20-3', '20-5', '20-7'].includes(messageType)
})

const showGoVIP = computed(() => {
  if (!currentBenefitMessage.value) return false
  const messageType = `${currentBenefitMessage.value.messageType}-${currentBenefitMessage.value.content?.innerMap?.noticeType}`
  return ['30-1', '33-3'].includes(messageType)
})

const showGoExperience = computed(() => {
  if (!currentBenefitMessage.value) return false
  const messageType = `${currentBenefitMessage.value.messageType}-${currentBenefitMessage.value.content?.innerMap?.noticeType}`
  return ['20-6'].includes(messageType)
})

watch(
  () => benefitMessageList.value.length,
  (length, prevLength) => {
    if ((prevLength ?? 0) === 0 && length > 0) {
      currentBenefitMessageIndex.value = 0
      open()
    }
  }
)

const readBenefitDialogList = useStorage<Array<any>>('read-benefit-dialog', [])

watch(visible, isVisible => {
  if (!isVisible) return
  const message = currentBenefitMessage.value
  if (!message?.uniqueId) return
  if (readBenefitDialogList.value.includes(message.uniqueId)) return
  readBenefitDialogList.value.push(message.uniqueId)
})

function open() {
  visible.value = true
}

function resetBenefitMessages() {
  currentBenefitMessageIndex.value = 0
  benefitMessageList.value = []
}

function close() {
  visible.value = false

  if (!benefitMessageList.value.length) {
    return
  }

  currentBenefitMessageIndex.value += 1

  if (currentBenefitMessageIndex.value < benefitMessageList.value.length) {
    setTimeout(open, BENEFIT_NEXT_DIALOG_MS)
    return
  }

  resetBenefitMessages()
}

const { send } = useWatcher(api_vipBenefit, [() => userStore.isLogin], {
  middleware: (context, next) => {
    if (!userStore.isLogin) return
    next()
  },
  immediate: true
}).onSuccess(res => {
  const list = res.data || []
  const queuedIdSet = new Set(benefitMessageList.value.map(item => item.uniqueId))
  const unReadList = list.filter(
    item =>
      !readBenefitDialogList.value.includes(item.uniqueId) && !queuedIdSet.has(item.uniqueId)
  )
  benefitMessageList.value = [...benefitMessageList.value, ...unReadList]
  setTimeout(send, BENEFIT_POLL_MS)
}).onError(() => {})

function handleConfirm(path: string) {
  visible.value = false
  router.push(path)
  setTimeout(resetBenefitMessages, BENEFIT_CONFIRM_RESET_MS)
}

defineExpose({
  open
})
</script>

<template>
  <wd-popup
    v-model="visible"
    :z-index="100"
    :close-on-click-modal="false"
    custom-style="overflow:visible;"
  >
    <view class="vip-benefit-dialog">
      <view class="vip-benefit-dialog__header text-body-3b color-text-700">
        {{ $t('common.tips') }}
      </view>
      <view v-if="currentBenefitMessage" class="vip-benefit-dialog__body">
        <UserMessage
          class="text-caption-1 color-text-500"
          :data="currentBenefitMessage"
          :benefits-center-click="false"
        />
      </view>
      <view class="vip-benefit-dialog__footer">
        <template v-if="showGoClaim">
          <wd-button class="flex-1" type="info" variant="plain" @click="close">
            {{ $t('common.close') }}
          </wd-button>
          <wd-button class="flex-1" type="primary" @click="handleConfirm('/pages/benefits/index')">
            {{ $t('benefit.goClaim') }}
          </wd-button>
        </template>
        <template v-else-if="showGoVIP">
          <wd-button class="flex-1" type="info" variant="plain" @click="close">
            {{ $t('benefit.thinkAgain') }}
          </wd-button>
          <wd-button class="flex-1" type="primary" @click="handleConfirm('/pages/vip/index')">
            {{ $t('user.renew') }}
          </wd-button>
        </template>
        <wd-button
          v-else-if="showGoExperience"
          class="w-full"
          type="primary"
          block
          @click="close"
        >
          {{ $t('vip.tryNow') }}
        </wd-button>
        <wd-button
          v-else
          class="w-full"
          type="primary"
          block
          @click="close"
        >
          {{ $t('common.confirm') }}
        </wd-button>
      </view>
      <view class="vip-benefit-dialog__close flex flex-items-center justify-center" @click="close">
        <SvgIcon icon="Close" size="48rpx" />
      </view>
    </view>
  </wd-popup>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.uni.less';

.vip-benefit-dialog {
  width: 654rpx;
  padding: 48rpx 32rpx 32rpx;
  background-color: var(--v-bg-dialog-000);
  position: relative;

  &__header {
    margin-bottom: 24rpx;
    text-align: center;
  }

  &__body {
    max-height: 52vh;
    overflow-y: auto;
  }

  &__footer {
    display: flex;
    gap: 16rpx;
    margin-top: 32rpx;
  }

  &__close {
    position: absolute;
    bottom: -72rpx;
    left: 50%;
    transform: translateX(-50%);
  }

  :deep(.user-message) {
    .title {
      color: var(--v-text-700);
      .text-caption-1b();
    }
    .content {
      color: var(--v-text-500);
      .text-caption-1();
    }
  }
}
</style>
