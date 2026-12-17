<script setup lang="ts">
import type { ValueClawSession } from '@valulu/api/valueClaw'

import { api_valueClawUpdateSessionTitle } from '@valulu/api/valueClaw'
import { useWotToast } from '@/hooks/useWotMessage'
import { useAppStore } from '@/stores/app'
import { $t } from '@/utils'
import { AI_CHAT_CONVERSATION_TITLE_MAX } from '../config'

const props = defineProps<{
  session: ValueClawSession | null
}>()

const emit = defineEmits<{
  success: []
}>()

const visible = defineModel<boolean>({
  default: false
})

const appStore = useAppStore()
const toast = useWotToast()
const titleInput = ref('')
const confirmLoading = ref(false)

watch(
  () => [visible.value, props.session] as const,
  ([shown, session]) => {
    if (!shown)
      return
    titleInput.value = session?.title ?? ''
  },
  { immediate: true }
)

function close() {
  visible.value = false
  titleInput.value = ''
}

async function handleConfirm() {
  const sessionId = props.session?.sessionId
  if (!sessionId)
    return

  const title = titleInput.value.trim()
  if (title.length < 1 || title.length > AI_CHAT_CONVERSATION_TITLE_MAX) {
    toast.warning({
      msg: $t('valueClaw.titleLengthInvalid', { max: AI_CHAT_CONVERSATION_TITLE_MAX }),
      duration: 2000,
      direction: 'vertical'
    })
    return
  }

  confirmLoading.value = true
  try {
    await api_valueClawUpdateSessionTitle(sessionId, { title })
    close()
    emit('success')
  } finally {
    confirmLoading.value = false
  }
}
</script>

<template>
  <v-popup
    v-model="visible"
    :title="$t('valueClaw.renameHeader')"
  >
    <view class="vc-session-rename-popup">
      <view class="px-32rpx">
        <wd-input
          v-model="titleInput"
          clearable
          :placeholder="$t('valueClaw.renamePlaceholder')"
        />
      </view>
      <wd-divider :color="appStore.semanticColor.border['200']" />
      <view class="vc-session-rename-popup__footer">
        <wd-button
          class="flex-1"
          variant="plain"
          size="large"
          type="info"
          @click="close"
        >
          {{ $t('valueClaw.cancel') }}
        </wd-button>
        <wd-button
          :loading="confirmLoading"
          class="flex-1"
          size="large"
          @click="handleConfirm"
        >
          {{ $t('valueClaw.confirm') }}
        </wd-button>
      </view>
    </view>
  </v-popup>
</template>

<style scoped lang="less">
.vc-session-rename-popup {
  &__footer {
    padding: 0 32rpx 48rpx;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 32rpx;
  }
}
</style>
