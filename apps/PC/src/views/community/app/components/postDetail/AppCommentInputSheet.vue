<script setup lang="ts">
import { api_addComment, api_createAndPublishPost } from '@valulu/api/community'
import { MediaType, PostType } from '@valulu/enums'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'
import { useAppCommentImage } from '../../composables/useAppCommentImage'
import { showAppLoginDialog } from '../../hooks/useAppDialog'
import { useAppToastHook } from '../../hooks/useAppToast'

interface ReplyTarget {
  id: string
  username: string
}

const props = defineProps<{
  postCode?: string
  replyTarget?: ReplyTarget | null
  loading?: boolean
}>()

const emit = defineEmits<{
  success: []
  close: []
}>()

const visible = defineModel<boolean>('visible', { default: false })
const appStore = useAppStore()
const userStore = useUserStore()
const toast = useAppToastHook()
const textareaRef = useTemplateRef<HTMLTextAreaElement>('textareaRef')

const content = ref('')
const submitting = ref(false)
const forwardChecked = ref(false)

function checkLogin() {
  if (!userStore.isLogin) {
    showAppLoginDialog()
    return false
  }
  return true
}

const {
  imgFiles,
  previewUrl,
  imgBeforeUpload,
  imgRequestMethod,
  resetImage
} = useAppCommentImage({ checkLogin })

const placeholder = computed(() => {
  if (props.replyTarget?.username) {
    return $t('community.commentToAuthor', { author: props.replyTarget.username })
  }
  return $t('community.commentInputPlaceholder')
})

const canSubmit = computed(() => !!content.value.trim() && !submitting.value)

watch(visible, value => {
  if (!value) {
    resetForm()
    return
  }
  nextTick(() => {
    textareaRef.value?.focus()
  })
})

function handleClose() {
  visible.value = false
  emit('close')
}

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

async function handleSubmit() {
  if (!checkLogin() || !canSubmit.value || !props.postCode) return
  submitting.value = true
  try {
    if (forwardChecked.value && !props.replyTarget) {
      await submitCommentAndForward()
    } else {
      await submitComment()
    }
    toast.success($t('community.commentSuccess'))
    visible.value = false
    resetForm()
    emit('success')
  } catch {
    toast.error($t('user.uploadFailedTryAgain'))
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <Teleport to="body">
    <div v-if="visible" class="app-comment-input-sheet">
      <div class="app-comment-input-sheet__mask" @click="handleClose" />
      <div class="app-comment-input-sheet__panel">
        <div class="app-comment-input-sheet__editor">
          <t-textarea
            ref="textareaRef"
            v-model="content"
            class="text-body-3 color-text-950"
            :placeholder="placeholder"
            :maxlength="500"
            :autosize="{ minRows: 2, maxRows: 8 }"
          />
          <div v-if="previewUrl" class="app-comment-input-sheet__preview">
            <t-image :src="previewUrl" fit="cover" class="app-comment-input-sheet__preview-img" />
            <v-svg-icon class="app-comment-input-sheet__preview-remove" icon="AddDel1" size="24px" @click="resetImage" />
          </div>
        </div>

        <footer class="app-comment-input-sheet__footer">
          <div class="app-comment-input-sheet__tools">
            <t-upload
              v-model="imgFiles"
              :before-upload="imgBeforeUpload"
              :request-method="imgRequestMethod"
              accept="image/*"
              theme="custom"
              :max="1"
              :disabled="!!previewUrl"
            >
              <template #default>
                <button type="button" class="app-comment-input-sheet__tool-btn">
                  <v-svg-icon icon="Landscape11" size="20px" :color="appStore.semanticColor.icon['950']" />
                </button>
              </template>
            </t-upload>
            <label v-if="!props.replyTarget" class="app-comment-input-sheet__forward">
              <input v-model="forwardChecked" type="checkbox">
              <span class="text-caption-1 color-text-700">{{ $t('community.commentAndForward') }}</span>
            </label>
          </div>
          <t-button
            theme="primary"
            size="small"
            class="app-comment-input-sheet__submit"
            :disabled="!canSubmit"
            :loading="submitting || props.loading"
            @click="handleSubmit"
          >
            {{ $t('community.submit') }}
          </t-button>
        </footer>
      </div>
    </div>
  </Teleport>
</template>

<style scoped lang="less">
.app-comment-input-sheet {
  position: fixed;
  inset: 0;
  z-index: 10002;
  display: flex;
  align-items: flex-end;

  &__mask {
    position: absolute;
    inset: 0;
    background: var(--v-overlay-950);
  }

  &__panel {
    position: relative;
    width: 100%;
    background: var(--v-bg-000);
    padding: 16px;
  }

  &__editor {
    margin-bottom: 12px;
    min-height: 96px;
    background: var(--v-bg-50);
    padding: 8px;
    :deep(.t-textarea) {
      textarea {
        border: none !important;
        box-shadow: none !important;
        padding: 0 !important;
        resize: none;
        line-height: 28px;
        background: transparent;

        &.t-is-focused {
          border: none !important;
          box-shadow: none !important;
        }
      }
    }
  }

  &__preview {
    position: relative;
    margin-top: 12px;
    width: 120px;
  }

  &__preview-img {
    width: 120px;
    overflow: hidden;
  }

  &__preview-remove {
    position: absolute;
    top: -1px;
    right: -1px;
    z-index: 1;
  }

  &__footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
  }

  &__tools {
    display: flex;
    align-items: center;
    gap: 16px;
    flex: 1;
    min-width: 0;

    :deep(.t-upload) {
      height: 20px;
    }
  }

  &__tool-btn {
    padding: 0;
    border: none;
    background: transparent;
    cursor: pointer;
  }

  &__forward {
    display: flex;
    align-items: center;
    gap: 8px;
    cursor: pointer;
  }

  &__submit {
    min-width: 72px;
    flex-shrink: 0;
  }
}
</style>
