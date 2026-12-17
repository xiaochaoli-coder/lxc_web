<script setup lang="ts">
import { Ckeditor } from '@ckeditor/ckeditor5-vue'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'
import { emojiList } from '../const'
import { postCommunityNavigateBack, postCommunityPostSuccess } from './bridge/post'
import AppDraftDialog from './components/AppDraftDialog.vue'
import AppMentionPickerList from './components/AppMentionPickerList.vue'
import AppPostPreview from './components/AppPostPreview.vue'
import AppVideoUploadBox from './components/AppVideoUploadBox.vue'
import { useAppPostEditor } from './composables/useAppPostEditor'
import { useAppPostEditRoute } from './composables/useAppPostEditRoute'
import { useAppVideoUpload } from './composables/useAppVideoUpload'
import { useAppVisualViewportLayout } from './composables/useAppVisualViewportLayout'
import { showAppLoginDialog } from './hooks/useAppDialog'
import { useAppToastHook } from './hooks/useAppToast'
import { hydrateVideoDraft } from './utils/hydrateAppPostDraft'
import 'ckeditor5/ckeditor5.css'
import '@/styles/ckeditor/index.less'

const appStore = useAppStore()
const userStore = useUserStore()
const router = useRouter()
const toast = useAppToastHook()

const draftDialog = useTemplateRef<InstanceType<typeof AppDraftDialog>>('draftDialog')
let pendingNavigation: (() => void) | null = null
let routerNext: ((value?: boolean) => void) | null = null

function checkLogin() {
  if (!userStore.isLogin) {
    showAppLoginDialog()
    return false
  }
  return true
}

const {
  videoFiles,
  previewFiles,
  hasVideo,
  isUploading,
  videoBeforeUpload,
  videoRequestMethod,
  handleVideoUploadChange,
  removeVideo,
  resetVideoUpload,
  mediaType
} = useAppVideoUpload({
  checkLogin,
  maxSizeMb: 200
})

const postEditor = useAppPostEditor({
  mediaType,
  getPreviewFiles: () => previewFiles.value
})

const { isRouteEdit, editMode, loadPostDetail, postDetail } = useAppPostEditRoute()

const forwardPostPreview = computed(() => {
  return editMode.value === 'repost' ? postDetail.value : null
})

async function initFromRoute() {
  const detail = await loadPostDetail()
  if (!detail) return
  if (editMode.value === 'edit') {
    postEditor.setEditContext({
      postCode: detail.postCode,
      forwardPostCode: detail.forwardPost?.postCode
    })
    hydrateVideoDraft(detail, postEditor.editorContent, previewFiles, videoFiles)
    return
  }
  if (editMode.value === 'repost') {
    postEditor.setEditContext({ forwardPostCode: detail.postCode })
  }
}

onMounted(() => {
  if (isRouteEdit.value) {
    void initFromRoute()
  }
})

const safeTop = computed(() => appStore.appInfo?.safeAreaInsets?.top ?? 0)
const safeBottom = computed(() => appStore.appInfo?.safeAreaInsets?.bottom ?? 0)
const { keyboardInsetPx, isKeyboardOpen } = useAppVisualViewportLayout()
const rootStyle = computed(() => ({
  paddingTop: `${safeTop.value}px`,
  paddingBottom: `${isKeyboardOpen.value ? keyboardInsetPx.value : safeBottom.value}px`
}))
const currentVideo = computed(() => previewFiles.value[0] ?? null)
const canPublish = computed(() => postEditor.postBtnCanUse.value && hasVideo.value && !isUploading.value)

function navigateAway(action: () => void) {
  if (!postEditor.hasUnsavedContent.value) {
    action()
    return
  }
  pendingNavigation = action
  draftDialog.value?.open()
}

async function handleBack() {
  navigateAway(async () => {
    resetVideoUpload()
    postEditor.resetEditor()
    if (appStore.isRunInApp) {
      await postCommunityNavigateBack()
    }
  })
}

async function handlePublish() {
  if (!canPublish.value) return
  const result = await postEditor.createAndPublishPost()
  if (!result) return
  resetVideoUpload()
  if (appStore.isRunInApp) {
    await postCommunityPostSuccess({ postCode: result.postCode })
  }
}

async function handleSaveDraft() {
  const saved = await postEditor.savePostDraft()
  if (!saved) return
  resetVideoUpload()
  if (appStore.isRunInApp) {
    await postCommunityNavigateBack()
  }
}

function handleDraftCancel() {
  const navigation = pendingNavigation
  pendingNavigation = null

  if (navigation) {
    void navigation()
    routerNext = null
    return
  }

  routerNext?.()
  routerNext = null
}

function handleDraftSave() {
  postEditor.savePostDraft().then(saved => {
    if (!saved) return
    resetVideoUpload()
    pendingNavigation?.()
    pendingNavigation = null
    routerNext?.()
    routerNext = null
  })
}

function handleDraftShortcut() {
  if (!postEditor.postBtnCanUse.value) {
    toast.warning($t('community.postInputPlaceholder'))
    return
  }
  handleSaveDraft()
}

onBeforeRouteLeave((_to, _from, next) => {
  if (!postEditor.hasUnsavedContent.value) {
    next()
    return
  }
  routerNext = next
  draftDialog.value?.open()
})
</script>

<template>
  <div
    class="app-post-edit"
    :style="rootStyle"
  >
    <header class="app-post-edit__header app-post-edit__header--video">
      <button type="button" class="app-post-edit__back" @click="handleBack">
        <v-svg-icon icon="LineArrowLeftLarge1" size="24px" :color="appStore.semanticColor.icon['950']" />
      </button>
      <div class="app-post-edit__header-spacer" />
      <t-button
        theme="primary"
        size="small"
        class="app-post-edit__submit"
        :loading="postEditor.postLoading.value"
        :disabled="!canPublish"
        @click="handlePublish"
      >
        {{ $t('community.publish') }}
      </t-button>
    </header>

    <main class="app-post-edit__main">
      <AppVideoUploadBox
        v-model:video-files="videoFiles"
        :video="currentVideo"
        :video-before-upload="videoBeforeUpload"
        :video-request-method="videoRequestMethod"
        :video-upload-disabled="hasVideo"
        :max-size-mb="100"
        @remove="removeVideo"
        @change="handleVideoUploadChange"
      />
      <div v-if="forwardPostPreview" class="app-post-edit__forward-preview">
        <AppPostPreview :info="forwardPostPreview" is-forward />
      </div>
      <div class="app-post-edit__editor post-ck-editor">
        <Ckeditor
          v-model="postEditor.editorContent.value"
          :editor="postEditor.ClassicEditor"
          :config="postEditor.editorConfig.value"
          @ready="postEditor.handleEditorReady"
        />
      </div>
    </main>

    <footer class="app-post-edit__toolbar">
      <div
        v-show="postEditor.mentionVisible.value"
        class="app-post-edit__toolbar-select"
      >
        <AppMentionPickerList
          :visible="postEditor.mentionVisible.value"
          :loading="postEditor.mentionLoading.value"
          :mention-type="postEditor.mentionType.value"
          :items="postEditor.mentionItems.value"
          :render-item-html="postEditor.renderMentionItemHtml"
          @select="postEditor.selectMentionItem"
        />
      </div>
      <div class="app-post-edit__toolbar-actions">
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
          <button type="button" class="app-post-edit__tool-btn" @click="postEditor.insertMentionAtCursor('coin')">
            <v-svg-icon icon="BitcoinCircle1" size="24px" :color="appStore.semanticColor.icon['950']" />
          </button>
          <button type="button" class="app-post-edit__tool-btn" @click="postEditor.insertMentionAtCursor('topic')">
            <v-svg-icon icon="Topic" size="24px" :color="appStore.semanticColor.icon['950']" />
          </button>
        </div>
        <span class="app-post-edit__toolbar-divider" />
        <button type="button" class="app-post-edit__draft-btn" @click="handleDraftShortcut">
          <v-svg-icon icon="SmartContract" size="24px" :color="appStore.semanticColor.icon['950']" />
          <span class="text-caption-1 color-text-950">{{ $t('community.draft') }}</span>
        </button>
      </div>
    </footer>

    <AppDraftDialog
      ref="draftDialog"
      icon="WarningTriangle"
      :icon-color="appStore.semanticColor.state.warning['500']"
      :tip="$t('community.draftTip')"
      :sub-tip="$t('community.draftSubTip')"
      @cancel="handleDraftCancel"
      @save="handleDraftSave"
    />
  </div>
</template>

<style scoped lang="less">
@import '@/styles/mixin.less';
@import '@valulu/style/mixins';

.app-post-edit {
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  height: 100vh;
  background: var(--v-bg-000);
  overflow: hidden;

  &__header {
    flex-shrink: 0;
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 8px 16px;
    border-bottom: 1px solid var(--v-border-200);

    &--video {
      justify-content: space-between;
    }
  }

  &__header-spacer {
    flex: 1;
  }

  &__back {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0;
    border: none;
    background: transparent;
    cursor: pointer;
  }

  &__submit {
    min-width: 72px;
  }

  &__main {
    flex: 1;
    overflow-y: auto;
    .scrollbar();
  }

  &__forward-preview {
    padding: 0 16px 12px;
  }

  &__editor {
    padding: 0 16px 16px;
    min-height: 120px;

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

  &__toolbar {
    flex-shrink: 0;
    display: flex;
    flex-direction: column;
    background: var(--v-bg-000);
  }

  &__toolbar-select {
    flex-shrink: 0;
    border-top: 1px solid var(--v-border-200);
    background: var(--v-bg-000);
    height: 175px;
    overflow: hidden;
  }

  &__toolbar-actions {
    flex-shrink: 0;
    display: flex;
    align-items: center;
    padding: 12px 16px;
    gap: 12px;
    border-top: 1px solid var(--v-border-200);
    background: var(--v-bg-000);
  }

  &__toolbar-left {
    flex: 1;
    display: flex;
    align-items: center;
    gap: 16px;
  }

  &__tool-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0;
    border: none;
    background: transparent;
    cursor: pointer;

    &:disabled {
      cursor: not-allowed;
      opacity: 0.5;
    }
  }

  &__toolbar-divider {
    width: 1px;
    height: 16px;
    background: var(--v-border-200);
  }

  &__draft-btn {
    display: flex;
    align-items: center;
    gap: 4px;
    padding: 0;
    border: none;
    background: transparent;
    cursor: pointer;
    flex-shrink: 0;
  }

  &__emoji-list {
    display: grid;
    grid-template-columns: repeat(8, 1fr);
    gap: 8px;
    padding: 8px;
    max-width: 320px;
  }

  &__emoji-item {
    cursor: pointer;
    text-align: center;
  }
}
</style>
