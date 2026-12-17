<script setup lang="ts">
import type { AppFeedbackTopic } from '../composables/useAppFeedbackPostEditor'
import { Ckeditor } from '@ckeditor/ckeditor5-vue'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'
import { useAppFeedbackArticleEditor } from '../composables/useAppFeedbackArticleEditor'
import { showAppLoginDialog } from '../hooks/useAppDialog'
import AppArticleCoverSheet from './AppArticleCoverSheet.vue'
import 'ckeditor5/ckeditor5.css'
import '@/styles/ckeditor/index.less'

const props = defineProps<{
  feedbackTopic?: AppFeedbackTopic | null
}>()

const emit = defineEmits<{
  feedBackError: []
  published: [result: Record<string, unknown>]
}>()

const appStore = useAppStore()
const userStore = useUserStore()

const coverSheetRef = useTemplateRef<InstanceType<typeof AppArticleCoverSheet>>('coverSheetRef')
const imageInputRef = useTemplateRef<HTMLInputElement>('imageInputRef')
const coverSheetVisible = ref(false)

const headingOptions = [
  { value: 'heading1', label: 'community.articleHeading1' },
  { value: 'heading2', label: 'community.articleHeading2' },
  { value: 'heading3', label: 'community.articleHeading3' },
  { value: 'paragraph', label: 'community.articleParagraph' }
] as const

const headingPopupVisible = ref(false)

const articleEditor = useAppFeedbackArticleEditor({
  getFeedbackTopic: () => props.feedbackTopic
})

function checkLogin() {
  if (!userStore.isLogin) {
    showAppLoginDialog()
    return false
  }
  return true
}

function handleApplyHeading(value: typeof headingOptions[number]['value']) {
  articleEditor.applyHeading(value)
  headingPopupVisible.value = false
}

function handleHeadingPopupVisibleChange(visible: boolean) {
  if (visible) {
    articleEditor.syncCurrentHeading()
  }
}

function triggerImageUpload() {
  if (!checkLogin()) return
  imageInputRef.value?.click()
}

async function handleImageFileChange(event: Event) {
  const file = (event.target as HTMLInputElement).files?.[0]
  if (!file) return
  await articleEditor.insertImageFromFile(file)
  ;(event.target as HTMLInputElement).value = ''
}

function resetAll() {
  coverSheetRef.value?.reset()
  coverSheetVisible.value = false
  articleEditor.resetEditor()
}

function goNext() {
  if (!articleEditor.canGoNext.value) return
  coverSheetVisible.value = true
}

async function handlePublish(coverUrl?: string) {
  const result = await articleEditor.publishFeedbackArticle(coverUrl)
  if (!result) {
    emit('feedBackError')
    return
  }
  coverSheetRef.value?.reset()
  coverSheetVisible.value = false
  emit('published', result as Record<string, unknown>)
  resetAll()
}

function handleCoverSheetClose() {
  coverSheetVisible.value = false
}

defineExpose({
  canGoNext: articleEditor.canGoNext,
  goNext,
  resetAll,
  postLoading: articleEditor.postLoading
})
</script>

<template>
  <div class="app-article-edit app-feedback-article-edit">
    <main class="app-article-edit__main">
      <div class="app-article-edit__title">
        <t-textarea
          v-model="articleEditor.articleTitle.value"
          :placeholder="$t('community.enterArticleTitle')"
          :maxlength="50"
          :autosize="{ minRows: 1, maxRows: 3 }"
        />
      </div>
      <div class="app-article-edit__divider" />
      <div class="app-article-edit__editor article-ck-editor post-ck-editor">
        <Ckeditor
          v-model="articleEditor.editorContent.value"
          :editor="articleEditor.ClassicEditor"
          :config="articleEditor.editorConfig.value"
          @ready="articleEditor.handleEditorReady"
        />
      </div>
    </main>

    <footer class="app-article-edit__toolbar">
      <div class="app-article-edit__toolbar-left">
        <t-popup
          v-model:visible="headingPopupVisible"
          trigger="click"
          placement="top"
          @visible-change="handleHeadingPopupVisibleChange"
        >
          <template #content>
            <div class="app-article-edit__menu">
              <button
                v-for="item in headingOptions"
                :key="item.value"
                type="button"
                class="app-article-edit__menu-item text-body-3 color-text-950"
                :class="{ 'app-article-edit__menu-item--active': articleEditor.currentHeading.value === item.value }"
                @click="handleApplyHeading(item.value)"
              >
                {{ $t(item.label) }}
              </button>
            </div>
          </template>
          <button type="button" class="app-article-edit__tool-btn">
            <v-svg-icon icon="TextStyle" size="22px" :color="appStore.semanticColor.icon['950']" />
          </button>
        </t-popup>

        <button type="button" class="app-article-edit__tool-btn" @click="articleEditor.applyList('numberedList')">
          <v-svg-icon icon="FormatListNumbered" size="28px" :color="appStore.semanticColor.icon['950']" />
        </button>

        <button type="button" class="app-article-edit__tool-btn" @click="articleEditor.applyList('bulletedList')">
          <v-svg-icon icon="HamburgerMenu1" size="24px" :color="appStore.semanticColor.icon['950']" />
        </button>

        <button type="button" class="app-article-edit__tool-btn" @click="triggerImageUpload">
          <v-svg-icon icon="Landscape11" size="24px" :color="appStore.semanticColor.icon['950']" />
        </button>
      </div>

      <div class="app-article-edit__toolbar-right">
        <button
          type="button"
          class="app-article-edit__tool-btn"
          :disabled="!articleEditor.canUndo.value"
          @click="articleEditor.undoContent()"
        >
          <v-svg-icon
            icon="LineArrowSynchronize2"
            size="24px"
            :color="articleEditor.canUndo.value ? appStore.semanticColor.icon['950'] : appStore.semanticColor.icon['300']"
          />
        </button>
        <button
          type="button"
          class="app-article-edit__tool-btn app-article-edit__tool-btn--redo"
          :disabled="!articleEditor.canRedo.value"
          @click="articleEditor.redoContent()"
        >
          <v-svg-icon
            icon="LineArrowSynchronize2"
            size="24px"
            :color="articleEditor.canRedo.value ? appStore.semanticColor.icon['950'] : appStore.semanticColor.icon['300']"
          />
        </button>
      </div>
    </footer>

    <input
      ref="imageInputRef"
      type="file"
      accept="image/*"
      class="app-article-edit__hidden-input"
      @change="handleImageFileChange"
    >

    <AppArticleCoverSheet
      ref="coverSheetRef"
      v-model:visible="coverSheetVisible"
      :loading="articleEditor.postLoading.value"
      @publish="handlePublish"
      @close="handleCoverSheetClose"
    />
  </div>
</template>

<style scoped lang="less">
@import '@/styles/mixin.less';

.app-feedback-article-edit {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-height: 0;
  height: 100%;
  background: var(--v-bg-000);
  overflow: hidden;

  .app-article-edit__main {
    flex: 1;
    overflow-y: auto;
    .scrollbar();
  }

  .app-article-edit__title {
    padding: 16px 22px 0;

    :deep(.t-textarea) {
      textarea {
        border: none !important;
        box-shadow: none !important;
        padding: 0 !important;
        resize: none;
        font-size: 18px;
        font-weight: 600;
        line-height: 28px;
        background: transparent;

        &.t-is-focused {
          border: none !important;
          box-shadow: none !important;
        }
      }
    }
  }

  .app-article-edit__divider {
    margin: 0 16px;
    height: 1px;
    background: var(--v-border-200);
  }

  .app-article-edit__editor {
    padding: 8px 16px 16px;
    min-height: 400px;

    :deep(.ck-editor__editable) {
      min-height: 200px;
      border: none !important;
      box-shadow: none !important;
      padding: 0 !important;
    }

    :deep(.ck-toolbar) {
      display: none;
    }

    :deep(.ck-content) {
      ul,
      ol {
        li {
          list-style-position: outside !important;
          margin-left: 36px !important;
        }
      }
    }
  }

  .app-article-edit__toolbar {
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 12px 16px;
    border-top: 1px solid var(--v-border-200);
    background: var(--v-bg-000);
  }

  .app-article-edit__toolbar-left,
  .app-article-edit__toolbar-right {
    display: flex;
    align-items: center;
    gap: 16px;
  }

  .app-article-edit__toolbar-right {
    flex-shrink: 0;
  }

  .app-article-edit__tool-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0;
    border: none;
    background: transparent;
    cursor: pointer;

    &:disabled {
      cursor: not-allowed;
    }

    &--redo {
      transform: scaleX(-1);
    }
  }

  .app-article-edit__menu {
    display: flex;
    flex-direction: column;
    min-width: 120px;
    padding: 4px 0;
  }

  .app-article-edit__menu-item {
    padding: 8px 16px;
    border: none;
    background: transparent;
    text-align: left;
    cursor: pointer;

    &--active {
      background: var(--v-bg-100);
    }

    &:active {
      background: var(--v-bg-100);
    }
  }

  .app-article-edit__hidden-input {
    position: absolute;
    width: 0;
    height: 0;
    opacity: 0;
    overflow: hidden;
    pointer-events: none;
  }
}
</style>
