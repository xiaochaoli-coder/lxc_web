<script setup lang="ts">
import { Ckeditor } from '@ckeditor/ckeditor5-vue'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'
import { postCommunityNavigateBack, postCommunityPostSuccess } from './bridge/post'
import AppArticleCoverSheet from './components/AppArticleCoverSheet.vue'
import AppMentionPickerList from './components/AppMentionPickerList.vue'
import { useAppArticleEditor } from './composables/useAppArticleEditor'
import { useAppPostEditRoute } from './composables/useAppPostEditRoute'
import { useAppVisualViewportLayout } from './composables/useAppVisualViewportLayout'
import { showAppLoginDialog } from './hooks/useAppDialog'
import 'ckeditor5/ckeditor5.css'
import '@/styles/ckeditor/index.less'

const appStore = useAppStore()
const userStore = useUserStore()
const router = useRouter()

const coverSheetRef = useTemplateRef<InstanceType<typeof AppArticleCoverSheet>>('coverSheetRef')
const imageInputRef = useTemplateRef<HTMLInputElement>('imageInputRef')
const coverSheetVisible = ref(false)

const articleEditor = useAppArticleEditor()

const { isRouteEdit, editMode, loadPostDetail } = useAppPostEditRoute()

async function initFromRoute() {
  const detail = await loadPostDetail()
  if (!detail) return
  articleEditor.loadFromPostDetail(detail, editMode.value)
  const coverUrl = detail.mediaList?.[0]?.mediaUrl
  if (coverUrl) {
    coverSheetRef.value?.setCover(coverUrl)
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

const headingOptions = [
  { value: 'heading1', label: 'community.articleHeading1' },
  { value: 'heading2', label: 'community.articleHeading2' },
  { value: 'heading3', label: 'community.articleHeading3' },
  { value: 'paragraph', label: 'community.articleParagraph' }
] as const

const headingPopupVisible = ref(false)

function handleApplyHeading(value: typeof headingOptions[number]['value']) {
  articleEditor.applyHeading(value)
  headingPopupVisible.value = false
}

function handleHeadingPopupVisibleChange(visible: boolean) {
  if (visible) {
    articleEditor.syncCurrentHeading()
  }
}

function checkLogin() {
  if (!userStore.isLogin) {
    showAppLoginDialog()
    return false
  }
  return true
}

async function leavePage() {
  coverSheetRef.value?.reset()
  coverSheetVisible.value = false
  articleEditor.resetEditor()
  if (appStore.isRunInApp) {
    await postCommunityNavigateBack()
  }
}

async function handleBack() {
  if (articleEditor.canGoNext.value) {
    await articleEditor.saveDraftSilently()
  }
  await leavePage()
}

function handleNext() {
  if (!articleEditor.canGoNext.value) return
  void articleEditor.saveDraftSilently().then(saved => {
    if (!saved) return
    coverSheetVisible.value = true
  })
}

async function handlePublish(coverUrl?: string) {
  const result = await articleEditor.publishPostDraft(coverUrl)
  if (!result) return
  coverSheetRef.value?.reset()
  coverSheetVisible.value = false
  if (appStore.isRunInApp) {
    await postCommunityPostSuccess({ postCode: result.postCode as string })
  }
}

function handleCoverSheetClose() {
  coverSheetVisible.value = false
}

function handleCoverUploaded(coverUrl: string) {
  void articleEditor.saveDraftSilently(coverUrl)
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

onBeforeRouteLeave(async (_to, _from, next) => {
  if (articleEditor.canGoNext.value) {
    await articleEditor.saveDraftSilently()
  }
  next()
})
</script>

<template>
  <div
    class="app-article-edit"
    :style="rootStyle"
  >
    <header class="app-article-edit__header">
      <button type="button" class="app-article-edit__close" @click="handleBack">
        <v-svg-icon icon="LineArrowLeftLarge1" size="24px" :color="appStore.semanticColor.icon['950']" />
      </button>

      <span v-if="articleEditor.saveStatusText.value" class="app-article-edit__status text-caption-1 color-text-500">
        {{ articleEditor.saveStatusText.value }}
      </span>
      <span v-else class="app-article-edit__status" />

      <t-button
        theme="primary"
        size="small"
        class="app-article-edit__next"
        :disabled="!articleEditor.canGoNext.value"
        @click="handleNext"
      >
        {{ $t('welcome.nextStep') }}
      </t-button>
    </header>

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
      <div
        v-show="articleEditor.mentionVisible.value"
        class="app-article-edit__toolbar-select"
      >
        <AppMentionPickerList
          :visible="articleEditor.mentionVisible.value"
          :loading="articleEditor.mentionLoading.value"
          :mention-type="articleEditor.mentionType.value"
          :items="articleEditor.mentionItems.value"
          :render-item-html="articleEditor.renderMentionItemHtml"
          @select="articleEditor.selectMentionItem"
        />
      </div>
      <div class="app-article-edit__toolbar-actions">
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

          <button type="button" class="app-article-edit__tool-btn" @click="articleEditor.insertMentionAtCursor('topic')">
            <v-svg-icon icon="Topic" size="24px" :color="appStore.semanticColor.icon['950']" />
          </button>

          <button type="button" class="app-article-edit__tool-btn" @click="articleEditor.insertMentionAtCursor('coin')">
            <v-svg-icon icon="BitcoinCircle1" size="24px" :color="appStore.semanticColor.icon['950']" />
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
      @cover-uploaded="handleCoverUploaded"
    />
  </div>
</template>

<style scoped lang="less">
@import '@/styles/mixin.less';
@import '@valulu/style/mixins';

.app-article-edit {
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  height: 100vh;
  background: var(--v-bg-000);
  overflow: hidden;

  &__header {
    flex-shrink: 0;
    display: grid;
    grid-template-columns: 40px 1fr auto;
    align-items: center;
    gap: 8px;
    padding: 8px 16px;
    border-bottom: 1px solid var(--v-border-200);
  }

  &__close {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0;
    border: none;
    background: transparent;
    cursor: pointer;
  }

  &__status {
    text-align: center;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &__next {
    min-width: 72px;
  }

  &__main {
    flex: 1;
    overflow-y: auto;
    .scrollbar();
  }

  &__title {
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

  &__divider {
    margin: 0px 16px 0;
    height: 1px;
    background: var(--v-border-200);
  }

  &__editor {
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

  &__toolbar {
    flex-shrink: 0;
    display: flex;
    flex-direction: column;
    background: var(--v-bg-000);
  }

  &__toolbar-select {
    flex-shrink: 0;
    border-top: 1px solid var(--v-border-200);
    height: 175px;
    overflow: hidden;
    background: var(--v-bg-000);
  }

  &__toolbar-actions {
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 12px 16px;
    border-top: 1px solid var(--v-border-200);
    background: var(--v-bg-000);
  }

  &__toolbar-left,
  &__toolbar-right {
    display: flex;
    align-items: center;
    gap: 16px;
  }

  &__toolbar-center {
    justify-content: center;
  }

  &__toolbar-right {
    flex-shrink: 0;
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
    }

    &--redo {
      transform: scaleX(-1);
    }
  }

  &__menu {
    display: flex;
    flex-direction: column;
    min-width: 120px;
    padding: 4px 0;
  }

  &__menu-item {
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

  &__hidden-input {
    position: absolute;
    width: 0;
    height: 0;
    opacity: 0;
    overflow: hidden;
    pointer-events: none;
  }
}
</style>
