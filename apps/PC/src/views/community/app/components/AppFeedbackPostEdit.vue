<script setup lang="ts">
import type { AppFeedbackTopic } from '../composables/useAppFeedbackPostEditor'
import { Ckeditor } from '@ckeditor/ckeditor5-vue'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'
import { emojiList } from '../../const'
import { useAppFeedbackMediaUpload } from '../composables/useAppFeedbackMediaUpload'
import { useAppFeedbackPostEditor } from '../composables/useAppFeedbackPostEditor'
import { showAppLoginDialog } from '../hooks/useAppDialog'
import AppFeedbackMediaGrid from './AppFeedbackMediaGrid.vue'
import 'ckeditor5/ckeditor5.css'
import '@/styles/ckeditor/index.less'

const props = defineProps<{
  feedbackTopic?: AppFeedbackTopic | null
}>()

const emit = defineEmits<{
  feedBackError: []
}>()

const appStore = useAppStore()
const userStore = useUserStore()

function checkLogin() {
  if (!userStore.isLogin) {
    showAppLoginDialog()
    return false
  }
  return true
}

const {
  uploadType,
  imgFiles,
  videoFiles,
  previewFiles,
  imgUploadDisabled,
  videoUploadDisabled,
  imgBeforeUpload,
  imgRequestMethod,
  videoBeforeUpload,
  videoRequestMethod,
  handleImageUploadChange,
  handleVideoUploadChange,
  removeMediaById,
  resetMediaUpload,
  createMediaList
} = useAppFeedbackMediaUpload({ checkLogin })

const postEditor = useAppFeedbackPostEditor({
  getFeedbackTopic: () => props.feedbackTopic,
  getPreviewFiles: () => previewFiles.value,
  getMediaType: () => uploadType.value,
  createMediaList
})

const currentVideo = computed(() => previewFiles.value[0] ?? null)

function resetAll() {
  resetMediaUpload()
  postEditor.resetEditor()
}

async function publish() {
  const result = await postEditor.publishFeedbackPost()
  if (!result) {
    emit('feedBackError')
    return null
  }
  resetAll()
  return result
}

defineExpose({
  canPublish: postEditor.postBtnCanUse,
  publish,
  resetAll,
  postLoading: postEditor.postLoading
})
</script>

<template>
  <div class="app-post-edit app-feedback-post-edit">
    <main class="app-post-edit__main">
      <div class="app-post-edit__editor post-ck-editor">
        <Ckeditor
          v-model="postEditor.editorContent.value"
          :editor="postEditor.ClassicEditor"
          :config="postEditor.editorConfig.value"
          @ready="postEditor.handleEditorReady"
        />
      </div>

      <AppFeedbackMediaGrid
        v-model:img-files="imgFiles"
        v-model:video-files="videoFiles"
        :upload-type="uploadType"
        :images="previewFiles"
        :video="currentVideo"
        :img-before-upload="imgBeforeUpload"
        :img-request-method="imgRequestMethod"
        :video-before-upload="videoBeforeUpload"
        :video-request-method="videoRequestMethod"
        :img-upload-disabled="imgUploadDisabled"
        :video-upload-disabled="videoUploadDisabled"
        @remove="removeMediaById"
        @image-change="handleImageUploadChange"
        @video-change="handleVideoUploadChange"
      />
    </main>

    <footer class="app-post-edit__toolbar">
      <div class="app-post-edit__toolbar-left">
        <t-popup trigger="click" placement="top">
          <template #content>
            <div class="app-post-edit__emoji-list text-body-2">
              <span
                v-for="emoji in emojiList"
                :key="emoji.id"
                class="app-post-edit__emoji-item"
                @click="postEditor.insertEmoji(emoji.content)"
              >
                {{ emoji.content }}
              </span>
            </div>
          </template>
          <button type="button" class="app-post-edit__tool-btn">
            <v-svg-icon icon="HappyFace" size="24px" :color="appStore.semanticColor.icon['950']" />
          </button>
        </t-popup>

        <t-upload
          v-model="imgFiles"
          :before-upload="imgBeforeUpload"
          :request-method="imgRequestMethod"
          accept="image/*"
          theme="custom"
          multiple
          :max="4 - previewFiles.length"
          :disabled="imgUploadDisabled"
          @change="handleImageUploadChange"
        >
          <template #default>
            <button type="button" class="app-post-edit__tool-btn">
              <v-svg-icon icon="Landscape11" size="24px" :color="appStore.semanticColor.icon['950']" />
            </button>
          </template>
        </t-upload>

        <t-upload
          v-model="videoFiles"
          :before-upload="videoBeforeUpload"
          :request-method="videoRequestMethod"
          accept="video/*"
          theme="custom"
          :max="1"
          :disabled="videoUploadDisabled"
          @change="handleVideoUploadChange"
        >
          <template #default>
            <button type="button" class="app-post-edit__tool-btn">
              <v-svg-icon icon="Video" size="24px" :color="appStore.semanticColor.icon['950']" />
            </button>
          </template>
        </t-upload>
      </div>
    </footer>
  </div>
</template>

<style scoped lang="less">
@import '@/styles/mixin.less';

.app-feedback-post-edit {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-height: 0;
  height: 100%;
  background: var(--v-bg-000);
  overflow: hidden;

  .app-post-edit__main {
    flex: 1;
    overflow-y: auto;
    .scrollbar();
  }

  .app-post-edit__editor {
    padding: 16px 16px 0;
    min-height: 160px;

    :deep(.ck-editor__editable) {
      min-height: 120px;
      border: none !important;
      box-shadow: none !important;
      padding: 0 !important;
    }

    :deep(.ck-toolbar) {
      display: none;
    }
  }

  .app-post-edit__toolbar {
    flex-shrink: 0;
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px 16px;
    border-top: 1px solid var(--v-border-200);
    background: var(--v-bg-000);
  }

  .app-post-edit__toolbar-left {
    flex: 1;
    display: flex;
    align-items: center;
    gap: 16px;

    :deep(.t-upload) {
      height: 24px;
    }
  }

  .app-post-edit__tool-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0;
    border: none;
    background: transparent;
    cursor: pointer;
  }

  .app-post-edit__emoji-list {
    display: grid;
    grid-template-columns: repeat(8, 1fr);
    gap: 8px;
    padding: 8px;
    max-width: 320px;
  }

  .app-post-edit__emoji-item {
    cursor: pointer;
    text-align: center;
  }
}
</style>
