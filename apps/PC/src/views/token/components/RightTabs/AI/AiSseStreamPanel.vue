<script setup lang="ts">
import type { VsTokenSseStatus } from '@/hooks/useVsTokenSseStream'
import dayjs from 'dayjs'
import aiSummaryAvatar from '@/assets/images/token/ai-summary-avatar.png'
import { NativeSvgIcon, SvgIcon } from '@/components/SvgIcon'
import { useAppStore } from '@/stores/app'
import { openUrl } from '@/utils'
import { renderStreamingMarkdownToHtml } from '@/utils/markdownBubble'
import { parseAiStreamContent } from './parseAiStreamSummary'

const props = defineProps<{
  content: string
  status: VsTokenSseStatus
  loading: boolean
  errorMessage: string | null
  canRetry: boolean
  updatedAt?: number | null
}>()

const emit = defineEmits<{
  retry: []
  refresh: []
}>()

const appStore = useAppStore()
const refreshSpinning = ref(false)

const updatedAtText = computed(() => {
  if (!props.updatedAt)
    return '----/--/-- --:--:--'
  return dayjs(props.updatedAt).format('YYYY/MM/DD HH:mm:ss')
})

function handleRefreshClick() {
  if (refreshSpinning.value || props.loading)
    return
  refreshSpinning.value = true
  emit('refresh')
  window.setTimeout(() => {
    refreshSpinning.value = false
  }, 500)
}

const parsed = computed(() => parseAiStreamContent(props.content))

/** 流式进行中或 summary 未闭合时，按 incomplete 预处理 */
const streamIncomplete = computed(() => {
  return props.loading
    || props.status === 'loading'
    || props.status === 'streaming'
    || (parsed.value.summary !== null && !parsed.value.summaryComplete)
})

const beforeHtml = computed(() =>
  renderStreamingMarkdownToHtml(parsed.value.before, {
    incomplete: streamIncomplete.value
  })
)
const summaryHtml = computed(() =>
  renderStreamingMarkdownToHtml(parsed.value.summary || '', {
    incomplete: streamIncomplete.value || !parsed.value.summaryComplete
  })
)
const afterHtml = computed(() =>
  renderStreamingMarkdownToHtml(parsed.value.after, {
    incomplete: streamIncomplete.value
  })
)

const showSummary = computed(() => parsed.value.summary !== null)
const showBefore = computed(() => Boolean(beforeHtml.value))
const showAfter = computed(() => Boolean(afterHtml.value))
const showEmpty = computed(() => props.status === 'empty')
const showPermissionDenied = computed(() => props.status === 'permission-denied')
const showError = computed(() => props.status === 'error' || props.status === 'network-error')
/** 失败/空态等终态：不走 loading 文案快扫，直接收起 */
const isTerminalWithoutContent = computed(() =>
  showError.value
  || showEmpty.value
  || showPermissionDenied.value
  || props.status === 'idle'
)

/** loading → loading1 → loading2，正常节奏共约 3s；结果提前返回时快速扫完剩余文案 */
const LOADING_TEXT_KEYS = ['token.loading', 'token.loadingEnd', 'token.loading1', 'token.loading1End', 'token.loading2'] as const
const LOADING_STEP_MS = 800
const LOADING_FAST_STEP_MS = 160

const loadingStepIndex = ref(0)
const showInitialLoading = ref(false)

let loadingStepTimer: ReturnType<typeof setInterval> | null = null
let loadingFastForwardTimer: ReturnType<typeof setTimeout> | null = null
let loadingSession = 0

const loadingTextKey = computed(() => LOADING_TEXT_KEYS[loadingStepIndex.value] || LOADING_TEXT_KEYS[0])
/** 首屏 loading 收起且内容成功展示后才显示免责声明 */
const showDisclaimer = computed(() =>
  !showInitialLoading.value
  && props.status === 'success'
  && Boolean(props.content.trim())
)

function clearLoadingTimers() {
  if (loadingStepTimer) {
    clearInterval(loadingStepTimer)
    loadingStepTimer = null
  }
  if (loadingFastForwardTimer) {
    clearTimeout(loadingFastForwardTimer)
    loadingFastForwardTimer = null
  }
}

function startLoadingProgression() {
  clearLoadingTimers()
  loadingSession += 1
  loadingStepIndex.value = 0
  showInitialLoading.value = true

  loadingStepTimer = setInterval(() => {
    if (loadingStepIndex.value >= LOADING_TEXT_KEYS.length - 1) {
      clearInterval(loadingStepTimer!)
      loadingStepTimer = null
      return
    }
    loadingStepIndex.value += 1
  }, LOADING_STEP_MS)
}

function finishLoadingProgression() {
  const session = loadingSession
  clearLoadingTimers()

  // 已到最后一步则直接收起，无需再空等
  if (loadingStepIndex.value >= LOADING_TEXT_KEYS.length - 1) {
    showInitialLoading.value = false
    return
  }

  const advanceRemaining = () => {
    if (session !== loadingSession)
      return

    if (loadingStepIndex.value < LOADING_TEXT_KEYS.length - 1) {
      loadingStepIndex.value += 1
      loadingFastForwardTimer = setTimeout(advanceRemaining, LOADING_FAST_STEP_MS)
      return
    }

    showInitialLoading.value = false
  }

  loadingFastForwardTimer = setTimeout(advanceRemaining, LOADING_FAST_STEP_MS)
}

function stopLoadingProgression() {
  clearLoadingTimers()
  showInitialLoading.value = false
}

const waitingForFirstMessage = computed(() => props.loading && !props.content)

watch(waitingForFirstMessage, waiting => {
  if (waiting) {
    startLoadingProgression()
    return
  }
  if (!showInitialLoading.value)
    return

  // 错误/空态等：立即收起，避免与错误 UI 叠显
  if (isTerminalWithoutContent.value) {
    stopLoadingProgression()
    return
  }

  finishLoadingProgression()
}, { immediate: true })

// 请求已结束进入终态时，兜底关掉仍在快扫的 loading
watch(isTerminalWithoutContent, terminal => {
  if (terminal && showInitialLoading.value)
    stopLoadingProgression()
})

onBeforeUnmount(() => {
  clearLoadingTimers()
})

const partnerUrl = 'https://valuescan.ai/'
const router = useRouter()

function openPartnerSite() {
  openUrl(partnerUrl)
}

function goUpgrade() {
  router.push('/vip')
}
</script>

<template>
  <div class="ai-sse-stream">
    <div class="ai-sse-stream__toolbar">
      <span class="text-caption-2 color-text-500">
        {{ $t('common.updateTime') }}丨{{ updatedAtText }}
      </span>
      <SvgIcon
        class="cursor-pointer"
        icon="LineArrowSynchronize2"
        size="16"
        :color="appStore.semanticColor.icon['400']"
        :spin="refreshSpinning"
        @click="handleRefreshClick"
      />
    </div>

    <div v-if="showInitialLoading" class="ai-sse-stream__loading">
      <div class="ai-sse-stream__loading-icon">
        <img
          class="ai-sse-stream__avatar"
          src="@/assets/images/token/data-loading-light.png"
          alt=""
          width="24"
          height="24"
        >
      </div>

      <div class="ai-sse-stream__bubble flex items-center gap-8px">
        <!-- eslint-disable-next-line vue/no-v-html -->
        <div
          class="ai-sse-stream__loading-text"
        >
          {{ $t(loadingTextKey) }}
        </div>
        <NativeSvgIcon icon="loading" size="16" :color="appStore.semanticColor.icon['950']" />
      </div>
    </div>

    <div v-else-if="showEmpty" class="ai-sse-stream__empty pt-75px text-caption-2 color-text-500">
      <img src="@/assets/images/common/empty.png" alt="" style="width: 75%; max-width: 275px;">
      {{ $t('token.aiStreamEmpty') }}
    </div>

    <div v-else-if="showPermissionDenied" class="ai-sse-stream__error pt-75px w-full flex flex-col items-center justify-center">
      <img
        src="@/assets/images/common/no-permission.png"
        alt=""
        style="width: 75%; max-width: 275px;"
        class="tip-image"
      >
      <div class="text-caption-1 color-text-500">
        {{ errorMessage || $t('common.pleaseUpgrade') }}
      </div>
      <t-button size="small" theme="primary" @click="goUpgrade">
        {{ $t('common.goUpgrade') }}
      </t-button>
    </div>

    <div
      v-else-if="showError"
      class="ai-sse-stream__error pt-75px"
    >
      <img
        src="@/assets/images/token/error.png"
        alt=""
        style="width: 75%; max-width: 275px;"
        class="tip-image"
      >
      <div class="text-caption-2 color-text-500">
        {{ $t('token.aiStreamFailed') }}
      </div>
      <t-button
        size="small"
        variant="outline"
        :disabled="!canRetry"
        @click="emit('retry')"
      >
        {{ canRetry ? $t('token.aiStreamRetry') : $t('token.aiStreamRetryWait') }}
      </t-button>
    </div>

    <template v-else>
      <!-- eslint-disable-next-line vue/no-v-html -->
      <div
        v-if="showBefore"
        class="ai-sse-stream__markdown markdown-doc-viewer-md markdown-body"
        v-html="beforeHtml"
      />

      <div v-if="showSummary" class="ai-sse-stream__summary">
        <img
          class="ai-sse-stream__avatar"
          :src="aiSummaryAvatar"
          alt=""
          width="32"
          height="32"
        >
        <div class="ai-sse-stream__bubble">
          <!-- eslint-disable-next-line vue/no-v-html -->
          <div
            v-if="summaryHtml"
            class="ai-sse-stream__summary-md markdown-doc-viewer-md markdown-body"
            v-html="summaryHtml"
          />
          <t-loading
            v-else-if="loading && !parsed.summaryComplete"
            size="small"
          />
        </div>
      </div>

      <!-- eslint-disable-next-line vue/no-v-html -->
      <div
        v-if="showAfter"
        class="ai-sse-stream__markdown markdown-doc-viewer-md markdown-body"
        v-html="afterHtml"
      />
    </template>

    <div v-if="showDisclaimer" class="ai-sse-stream__disclaimer text-caption-3 color-text-500">
      <p>{{ $t('token.aiStreamDisclaimerLine1') }}</p>
      <p>
        {{ $t('token.aiStreamDisclaimerPartnerPrefix') }}
        <a
          class="ai-sse-stream__partner-link"
          href="https://valuescan.ai/"
          target="_blank"
          rel="noopener noreferrer"
          @click.prevent="openPartnerSite"
        >valuescan.ai</a>{{ $t('token.aiStreamDisclaimerPartnerSuffix') }}
      </p>
    </div>
  </div>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.less';

.ai-sse-stream {
  padding: 16px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  min-height: 120px;
  .text-caption-1();
  color: var(--v-text-950);

  &__toolbar {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: flex-start;
    gap: 8px;
  }

  &__loading-icon {
    width: 32px;
    height: 32px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    background-color: var(--v-bg-brand-1);
    img {
      width: 20px;
      height: 20px;
    }
  }

  &__loading {
    display: flex;
    align-items: flex-start;
    gap: 8px;
    width: 100%;
  }

  &__empty {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 16px;
    text-align: center;
  }

  &__summary {
    display: flex;
    align-items: flex-start;
    gap: 8px;
    width: 100%;
  }

  &__avatar {
    flex: 0 0 20px;
    width: 32px;
    height: 32px;
    border-radius: 50%;
    object-fit: cover;
  }

  &__bubble {
    flex: 1;
    min-width: 0;
    padding: 8px;
    background: var(--v-bg-50);
    border-radius: 0 8px 8px 8px;
  }

  &__markdown {
    min-width: 0;
    width: 100%;
  }

  &__error {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
  }

  &__disclaimer {
    padding-bottom: 8px;
    width: 100%;
    text-align: left;

    p {
      margin: 0;
    }
  }

  &__partner-link {
    color: inherit;
    text-decoration: underline;
    text-underline-position: from-font;
    cursor: pointer;
  }
}
</style>

<style lang="less">
@import './markdown-content.less';
</style>
