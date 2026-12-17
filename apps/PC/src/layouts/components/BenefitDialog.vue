<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router'
import { api_vipBenefit } from '@valulu/api/account'
import { useStorage } from '@vueuse/core'
import { useWatcher } from 'alova/client'
import UserMessage from '@/layouts/components/Notification/UserMessage.vue'
import { useUserStore } from '@/stores/user.ts'
import { $t } from '@/utils'
import { SubDialog } from '@/utils/layoutDialogQueue.ts'

interface Props {
  weight: number
}

const props = withDefaults(defineProps<Props>(), {})

/** 命中该类型的权益消息不弹出 BenefitDialog */
const IGNORED_BENEFIT_MESSAGE_TYPES = ['20-7']

function getBenefitMessageTypeKey(message: { messageType?: number, content?: string | object | null }) {
  let noticeType: number | undefined
  if (message.content) {
    const content = typeof message.content === 'string'
      ? (() => {
          try {
            return JSON.parse(message.content)
          } catch {
            return null
          }
        })()
      : message.content
    noticeType = (content as { innerMap?: { noticeType?: number } })?.innerMap?.noticeType
  }
  return `${message.messageType ?? 0}-${noticeType ?? 0}`
}

function isIgnoredBenefitMessage(message: { messageType?: number, content?: string | object | null }) {
  return IGNORED_BENEFIT_MESSAGE_TYPES.includes(getBenefitMessageTypeKey(message))
}

const visible = ref(false)

const subDialog = new SubDialog({
  weight: props.weight,
  type: 'pending',
  onOpen: () => {
    visible.value = true
  }
})

const userStore = useUserStore()

const benefitMessageList = ref<Array<any>>([])
/** 当前正在展示的弹窗在列表中的下标，与 layout 队列无关 */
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
    // ext: list[index].ext ? JSON.parse(list[index].ext) : null
  }
})

const showGoClaim = computed(() => {
  if (!currentBenefitMessage.value) return false
  // const messageType = (currentBenefitMessage.value.messageType || 0) + (currentBenefitMessage.value.content?.innerMap?.noticeType || 0)
  // return [22, 23, 25, 26].includes(messageType)
  const messageType = getBenefitMessageTypeKey(currentBenefitMessage.value)
  return ['20-2', '20-3', '20-5', '20-9'].includes(messageType)
})

const showGoVIP = computed(() => {
  if (!currentBenefitMessage.value) return false
  // const messageType = (currentBenefitMessage.value.messageType || 0) + (currentBenefitMessage.value.content?.innerMap?.noticeType || 0)
  // return [31, 33].includes(messageType)
  const messageType = getBenefitMessageTypeKey(currentBenefitMessage.value)
  return ['30-1', '33-3'].includes(messageType)
})

const showGoExperience = computed(() => {
  if (!currentBenefitMessage.value) return false
  // const messageType = (currentBenefitMessage.value.messageType || 0) + (currentBenefitMessage.value.content?.innerMap?.noticeType || 0)
  // return [31, 33].includes(messageType)
  const messageType = getBenefitMessageTypeKey(currentBenefitMessage.value)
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
  subDialog.setOpen()
}

function close() {
  visible.value = false

  if (!benefitMessageList.value.length) {
    return
  }

  currentBenefitMessageIndex.value += 1

  if (currentBenefitMessageIndex.value < benefitMessageList.value.length) {
    setTimeout(open, 500)
    return
  }

  subDialog.done()
  currentBenefitMessageIndex.value = 0
  benefitMessageList.value = []
}

const { send } = useWatcher(api_vipBenefit, [() => userStore.isLogin], {
  middleware: (context, next) => {
    if (!userStore.isLogin) {
      subDialog.setSkip()
      return
    }
    next()
  },
  immediate: true
}).onSuccess(res => {
  const list = res.data || []
  const queuedIdSet = new Set(benefitMessageList.value.map(item => item.uniqueId))
  const unReadList = list.filter(
    item =>
      !readBenefitDialogList.value.includes(item.uniqueId)
      && !queuedIdSet.has(item.uniqueId)
      && !isIgnoredBenefitMessage(item)
  )
  benefitMessageList.value = [...benefitMessageList.value, ...unReadList]
  if (!benefitMessageList.value.length) {
    subDialog.setSkip()
  }
  setTimeout(send, 20 * 1000)
}).onError(() => {
  subDialog.setSkip()
})

const router = useRouter()

function handleConfirm(to: RouteLocationRaw) {
  visible.value = false
  router.push(to)
  setTimeout(() => {
    subDialog.done()
  }, 10 * 1000)
}
</script>

<template>
  <t-dialog
    v-model:visible="visible"
    :header="$t('common.tips')"
    destroy-on-close
    width="440"
    @close="close"
  >
    <div v-if="currentBenefitMessage">
      <UserMessage
        class="text-caption-1 color-text-500"
        :data="currentBenefitMessage"
        :benefits-center-click="false"
      />
    </div>
    <template #footer>
      <template v-if="showGoClaim">
        <t-button theme="default" variant="outline" @click="close">
          {{ $t('common.close') }}
        </t-button>
        <t-button theme="primary" @click="handleConfirm('/user/benefits')">
          {{ $t('benefit.goClaim') }}
        </t-button>
      </template>
      <template v-else-if="showGoVIP">
        <t-button theme="default" variant="outline" @click="close">
          {{ $t('benefit.thinkAgain') }}
        </t-button>
        <t-button theme="primary" @click="handleConfirm('/vip')">
          {{ $t('user.renew') }}
        </t-button>
      </template>
      <t-button v-else-if="showGoExperience" theme="primary" @click="close">
        {{ $t('vip.tryNow') }}
      </t-button>
      <t-button v-else theme="primary" @click="close">
        {{ $t('common.confirm') }}
      </t-button>
    </template>
  </t-dialog>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.less';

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
</style>
