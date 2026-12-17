<script setup lang="ts">
import { api_addComment, api_createAndPublishPost } from '@valulu/api/community'
import { MediaType, PostType } from '@valulu/enums'
import SvgIcon from '@/components/SvgIcon'
import { useWotToast } from '@/hooks/useWotMessage'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'
import { $t } from '@/utils'
import { showLoginDialog } from '@/utils/alova'
import { useCommentImage } from './useCommentImage'

interface ReplyTarget {
  id: string
  username: string
}

const props = defineProps<{
  postCode?: string
  replyTarget?: ReplyTarget | null
}>()

const emit = defineEmits<{
  success: []
}>()

const visible = defineModel<boolean>({ default: false })

const appStore = useAppStore()
const userStore = useUserStore()
const toast = useWotToast()

const content = ref('')
const submitting = ref(false)
const forwardChecked = ref(false)
const keyboardHeight = ref(0)

const popupCustomStyle = computed(() => {
  const styles = ['border-radius: 0;']
  if (keyboardHeight.value > 0) {
    styles.push(`margin-bottom: ${keyboardHeight.value}px;`)
  }
  return styles.join(' ')
})

let stopKeyboardListen: (() => void) | null = null

function startKeyboardListen() {
  stopKeyboardListen?.()
  const handler = (res: UniNamespace.OnKeyboardHeightChangeResult) => {
    keyboardHeight.value = res.height || 0
  }
  uni.onKeyboardHeightChange(handler)
  stopKeyboardListen = () => uni.offKeyboardHeightChange(handler)
}

function stopKeyboardListenIfNeeded() {
  keyboardHeight.value = 0
  stopKeyboardListen?.()
  stopKeyboardListen = null
}

function checkLogin() {
  if (!userStore.isLogin) {
    showLoginDialog()
    return false
  }
  return true
}

const {
  previewUrl,
  uploading,
  chooseImage,
  resetImage
} = useCommentImage({ checkLogin })

const placeholder = computed(() => {
  if (props.replyTarget?.username) {
    return $t('community.commentToAuthor', { author: props.replyTarget.username })
  }
  return $t('community.commentInputPlaceholder')
})

const canSubmit = computed(() => !!content.value.trim() && !submitting.value && !uploading.value)

function resetForm() {
  content.value = ''
  forwardChecked.value = false
  resetImage()
}

function buildMediaList() {
  if (!previewUrl.value) return []
  return [{
    mediaType: MediaType.IMAGE,
    mediaUrl: previewUrl.value
  }]
}

async function submitComment() {
  await api_addComment({
    postCode: props.postCode!,
    content: content.value.trim(),
    imgUrl: previewUrl.value || '',
    parentId: props.replyTarget?.id || ''
  })
}

async function submitCommentAndForward() {
  const trimmedContent = content.value.trim()
  await api_createAndPublishPost({
    content: trimmedContent,
    postType: PostType.TEXT_IMG,
    mediaList: buildMediaList(),
    forwardPostCode: props.postCode,
    postComment: {
      postCode: props.postCode,
      content: trimmedContent,
      imgUrl: previewUrl.value || '',
      parentId: props.replyTarget?.id || ''
    }
  })
}

watch(visible, (value: boolean) => {
  if (!value) {
    stopKeyboardListenIfNeeded()
    resetForm()
    return
  }
  startKeyboardListen()
})

onBeforeUnmount(() => {
  stopKeyboardListenIfNeeded()
})

async function handleSubmit() {
  if (!checkLogin() || !canSubmit.value || !props.postCode) return

  submitting.value = true
  try {
    if (forwardChecked.value && !props.replyTarget) {
      await submitCommentAndForward()
    } else {
      await submitComment()
    }
    toast.success({
      msg: $t('community.commentSuccess'),
      duration: 1500,
      direction: 'vertical'
    })
    visible.value = false
    resetForm()
    emit('success')
  } catch {
    toast.error({
      msg: $t('user.uploadFailedTryAgain'),
      duration: 1500,
      direction: 'vertical'
    })
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <v-popup
    v-model="visible"
    :header="false"
    position="bottom"
    :custom-style="popupCustomStyle"
    :safe-area-inset-bottom="!keyboardHeight"
  >
    <view class="comment-input-popup">
      <view class="comment-input-popup__editor">
        <wd-textarea
          v-model="content"
          class="comment-input-popup__textarea"
          compact
          auto-height
          fixed
          :maxlength="500"
          :placeholder="placeholder"
          :show-confirm-bar="false"
          :adjust-position="false"
        />
        <view v-if="previewUrl" class="comment-input-popup__preview">
          <image
            class="comment-input-popup__preview-img"
            :src="previewUrl"
            mode="aspectFill"
          />
          <view class="comment-input-popup__preview-remove" @click.stop="resetImage">
            <SvgIcon icon="AddDel1" size="48" />
          </view>
        </view>
      </view>

      <view class="comment-input-popup__footer">
        <view class="comment-input-popup__tools">
          <view
            class="comment-input-popup__tool-btn"
            :class="{ 'comment-input-popup__tool-btn--disabled': !!previewUrl || uploading }"
            @click.stop="chooseImage"
          >
            <SvgIcon icon="Landscape11" size="40" :color="appStore.semanticColor.icon['950']" />
          </view>
          <view v-if="!props.replyTarget" class="comment-input-popup__forward">
            <wd-checkbox v-model="forwardChecked" type="square" style="margin-bottom: 0;" />
            <text class="text-caption-1 color-text-700">
              {{ $t('community.commentAndForward') }}
            </text>
          </view>
        </view>
        <wd-button
          type="primary"
          size="small"
          class="comment-input-popup__submit"
          :disabled="!canSubmit"
          :loading="submitting"
          @click="handleSubmit"
        >
          {{ $t('community.submit') }}
        </wd-button>
      </view>
    </view>
  </v-popup>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.uni.less';

.comment-input-popup {
  padding: 32rpx;
  background: var(--v-bg-000);

  &__editor {
    margin-bottom: 24rpx;
    min-height: 192rpx;
    padding: 16rpx;
    background: var(--v-bg-50);
    border-radius: 8rpx;
  }

  &__textarea {
    :deep(.wd-textarea__inner) {
      min-height: 112rpx;
      line-height: 44rpx;
      background: transparent;
    }
  }

  &__preview {
    position: relative;
    width: 240rpx;
    margin-top: 24rpx;
  }

  &__preview-img {
    width: 240rpx;
    height: 240rpx;
    background: var(--v-bg-100);
  }

  &__preview-remove {
    position: absolute;
    top: -4rpx;
    right: -4rpx;
    z-index: 1;
  }

  &__footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 24rpx;
  }

  &__tools {
    display: flex;
    align-items: center;
    gap: 32rpx;
    flex: 1;
    min-width: 0;
  }

  &__tool-btn {
    display: flex;
    align-items: center;
    justify-content: center;

    &--disabled {
      opacity: 0.4;
    }
  }

  &__forward {
    display: flex;
    align-items: center;
    gap: 16rpx;
    min-width: 0;
  }

  &__submit {
    min-width: 144rpx;
    flex-shrink: 0;
  }
}
</style>
