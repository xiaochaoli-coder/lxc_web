<script setup lang="ts">
import type { UploadFile, UploadProps } from 'tdesign-vue-next'
import { api_reportComment } from '@valulu/api/community'
import { api_uploadImage } from '@valulu/api/file'
import { FileType } from '@valulu/enums'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'
import { showAppLoginDialog, showAppReportTipsDialog } from '../../hooks/useAppDialog'
import { useAppToastHook } from '../../hooks/useAppToast'

const props = defineProps<{
  commentId?: string
}>()

const emit = defineEmits<{
  success: []
  close: []
}>()

const visible = defineModel<boolean>('visible', { default: false })
const appStore = useAppStore()
const userStore = useUserStore()
const toast = useAppToastHook()

const reportReason = ref<number | undefined>(undefined)
const otherReasonText = ref('')
const files = ref<UploadFile[]>([])
const submitting = ref(false)

const reportReasonList = computed(() => [
  { label: $t('community.reportReason1'), value: 1 },
  { label: $t('community.reportReason2'), value: 2 },
  { label: $t('community.reportReason3'), value: 3 },
  { label: $t('community.reportReason4'), value: 4 },
  { label: $t('community.reportReason5'), value: 99 }
])

const uploadLimitMb = 5

watch(visible, value => {
  if (value) return
  reportReason.value = undefined
  otherReasonText.value = ''
  files.value = []
  submitting.value = false
})

function checkLogin() {
  if (!userStore.isLogin) {
    showAppLoginDialog()
    return false
  }
  return true
}

function handleClose() {
  visible.value = false
  emit('close')
}

const beforeUpload: UploadProps['beforeUpload'] = file => {
  if (file.raw!.size / 1024 / 1024 > uploadLimitMb) {
    toast.error($t('support.uploadSize', [file.name, uploadLimitMb]))
    return false
  }
  return true
}

const requestMethod: UploadProps['requestMethod'] = file => {
  const formData = new FormData()
  formData.append('fileTypeEnum', FileType.SUPPORT)
  formData.append('file', (file as UploadFile[])[0].raw!)

  return new Promise(resolve => {
    api_uploadImage(formData)
      .then(res => {
        resolve({
          status: 'success',
          error: '',
          response: { url: res }
        })
      })
      .catch(() => {
        resolve({
          status: 'fail',
          error: $t('user.uploadFailedTryAgain'),
          response: {}
        })
      })
  })
}

function removeImage(index: number) {
  files.value.splice(index, 1)
}

async function handleSubmit() {
  if (!checkLogin() || !props.commentId || submitting.value) return
  if (!reportReason.value && !otherReasonText.value.trim()) {
    toast.error($t('community.reportReasonRequired'))
    return
  }
  submitting.value = true
  try {
    await api_reportComment({
      commentId: props.commentId,
      reportType: reportReason.value,
      contentText: otherReasonText.value.trim(),
      imageUrls: files.value.map(file => file.url!).filter(Boolean).join(',') || ''
    })
    visible.value = false
    emit('success')
    showAppReportTipsDialog()
  } catch {
    toast.error($t('user.uploadFailedTryAgain'))
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <Teleport to="body">
    <div v-if="visible" class="app-comment-report-sheet">
      <div class="app-comment-report-sheet__mask" @click="handleClose" />
      <div class="app-comment-report-sheet__panel">
        <header class="app-comment-report-sheet__header">
          <span class="text-body-3b color-text-950">{{ $t('community.report') }}</span>
          <button type="button" class="app-comment-report-sheet__close" @click="handleClose">
            <v-svg-icon icon="Close" size="24px" :color="appStore.semanticColor.icon['950']" />
          </button>
        </header>

        <div class="app-comment-report-sheet__body">
          <p class="app-comment-report-sheet__label text-body-3b color-text-500">
            {{ $t('community.reportReason') }}
          </p>
          <div class="app-comment-report-sheet__reason-list">
            <button
              v-for="item in reportReasonList"
              :key="item.value"
              type="button"
              class="app-comment-report-sheet__reason-item text-body-3b color-text-500"
              :class="{ 'app-comment-report-sheet__reason-item--active': item.value === reportReason }"
              @click="reportReason = item.value"
            >
              {{ item.label }}
            </button>
          </div>

          <textarea
            v-model="otherReasonText"
            class="app-comment-report-sheet__textarea text-body-3 color-text-950"
            :placeholder="$t('community.otherReason')"
            rows="4"
          />

          <div class="app-comment-report-sheet__images">
            <div
              v-for="(item, index) in files"
              :key="item.url || index"
              class="app-comment-report-sheet__image-item"
            >
              <img class="app-comment-report-sheet__image" :src="item.url" alt="">
              <button type="button" class="app-comment-report-sheet__image-remove" @click="removeImage(index)">
                <v-svg-icon icon="Delete2" size="16px" :color="appStore.semanticColor.icon['static-0']" />
              </button>
            </div>
            <t-upload
              v-model="files"
              :before-upload="beforeUpload"
              :request-method="requestMethod"
              accept="image/*"
              theme="custom"
              multiple
            >
              <template #default>
                <div class="app-comment-report-sheet__upload-btn">
                  <v-svg-icon icon="Add1" size="24px" :color="appStore.semanticColor.icon['300']" />
                  <span class="text-caption-2 color-text-500">{{ $t('support.uploadTip') }}</span>
                </div>
              </template>
            </t-upload>
          </div>
        </div>

        <footer class="app-comment-report-sheet__footer">
          <t-button
            theme="primary"
            size="large"
            block
            :loading="submitting"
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
@import '@/styles/mixin.less';

.app-comment-report-sheet {
  position: fixed;
  inset: 0;
  z-index: 10003;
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
    max-height: 75vh;
    display: flex;
    flex-direction: column;
    background: var(--v-bg-000);
  }

  &__header {
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 16px;
    border-bottom: 1px solid var(--v-border-200);
  }

  &__close {
    padding: 0;
    border: none;
    background: transparent;
    cursor: pointer;
  }

  &__body {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    padding: 16px;
  }

  &__label {
    margin: 0 0 12px;
  }

  &__reason-list {
    display: flex;
    flex-direction: column;
    gap: 12px;
    margin-bottom: 12px;
  }

  &__reason-item {
    width: 100%;
    height: 48px;
    padding: 0 16px;
    border: 1px solid var(--v-border-200);
    background: var(--v-bg-000);
    text-align: left;
    cursor: pointer;

    &--active {
      background: var(--v-bg-brand-1-light);
      border-color: var(--v-border-brand-1);
      color: var(--v-text-brand-1);
    }
  }

  &__textarea {
    width: 100%;
    min-height: 96px;
    padding: 12px 16px;
    margin-bottom: 12px;
    border: 1px solid var(--v-border-200);
    background: var(--v-bg-000);
    resize: none;
    outline: none;
    box-sizing: border-box;
  }

  &__images {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;

    :deep(.t-upload) {
      width: 120px;
      height: 120px;
    }
  }

  &__image-item {
    position: relative;
    width: 120px;
    height: 120px;
    overflow: hidden;
  }

  &__image {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  &__image-remove {
    position: absolute;
    top: 4px;
    right: 4px;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 24px;
    height: 24px;
    padding: 0;
    border: none;
    background: var(--v-overlay-950);
    cursor: pointer;
  }

  &__upload-btn {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 4px;
    width: 120px;
    height: 120px;
    border: 1px solid var(--v-border-200);
    cursor: pointer;
  }

  &__footer {
    flex-shrink: 0;
    padding: 12px 16px 16px;
    border-top: 1px solid var(--v-border-200);
  }
}
</style>
