<script lang="ts" setup>
import { api_pointTaskComplete } from '@valulu/api/point'
import { LocaleType } from '@valulu/enums'
import { snapdom } from '@zumer/snapdom'
import { withModifiers } from 'vue'
import SvgIcon from '@/components/SvgIcon'
import { useAppStore } from '@/stores/app.ts'
import { usePointTaskStore } from '@/stores/pointTask'
import { useUserStore } from '@/stores/user.ts'
import { $t, checkLogin, copyText, openUrl } from '@/utils'

interface Props {
  shareUrl?: string | (() => string)
  tags?: string | (() => string)
}

const props = withDefaults(defineProps<Props>(), {
  shareUrl: () => location.href,
  tags: 'ValueScan'
})

const id = useId()

/** 与下方「无 scoped」样式块中的根选择器一致；不可改为仅用 `share-dialog-${id}`，id 运行期才确定，Less 无法生成对应选择器 */
const shareDialogSkinClass = 'valulu-share-dialog'

const appStore = useAppStore()
const userStore = useUserStore()
const pointTaskStore = usePointTaskStore()

const visible = ref(false)

/** 同一次弹窗内成功调用 `complete` 后不再请求，避免连点多个渠道图标时重复打接口；失败不标记，可重试；关闭再开会重新允许 */
const pointShareTaskCompleteDoneThisOpen = ref(false)
watch(visible, opened => {
  if (opened) pointShareTaskCompleteDoneThisOpen.value = false
})

const DAILY_SHARE_TASK_KEY = 'DAILY_SHARE'

/** 点分享面板上任意渠道/区域即尝试完成「每日分享」积分任务 */
async function handlePointShareTaskOnButtonsClick() {
  if (!userStore.isLogin) return
  if (pointShareTaskCompleteDoneThisOpen.value) return
  try {
    await api_pointTaskComplete({ taskKey: DAILY_SHARE_TASK_KEY })
    pointShareTaskCompleteDoneThisOpen.value = true
    pointTaskStore.bumpTaskListReload()
  } catch {
    // 错误由 alova 统一处理
  }
}

function handleShare() {
  if (!checkLogin()) return
  visible.value = true
}

const dialogStyle = computed(() => ({
  position: 'relative'
}))

/** 分享链接若无 inviteCode 则追加当前用户邀请码（已有该参数则不覆盖） */
function withInviteCodeIfMissing(shareUrl: string) {
  const code = userStore.userInfo?.inviteCode
  if (!code) return shareUrl
  try {
    const url = new URL(shareUrl, location.origin)
    if (url.searchParams.has('inviteCode')) return shareUrl
    url.searchParams.set('inviteCode', code)
    if (shareUrl.startsWith('/') && !shareUrl.startsWith('//')) {
      return `${url.pathname}${url.search}${url.hash}`
    }
    return url.toString()
  } catch {
    return shareUrl
  }
}

function getShareInfo() {
  const rawUrl = typeof props.shareUrl === 'function' ? props.shareUrl() : props.shareUrl
  const shareUrl = withInviteCodeIfMissing(rawUrl)
  return {
    shareUrl,
    tags: typeof props.tags === 'function' ? props.tags() : props.tags
  }
}

function handleShareTelegram() {
  const { shareUrl } = getShareInfo()

  const searchParams = new URLSearchParams({
    url: shareUrl
  })
  openUrl(`https://t.me/share/url?${searchParams.toString()}`)
}

function handleShareX() {
  const { shareUrl } = getShareInfo()
  const searchParams = new URLSearchParams({
    url: shareUrl
  })
  openUrl(`https://twitter.com/intent/tweet?${searchParams.toString()}`)
}

function handleShareDiscord() {
  const { shareUrl } = getShareInfo()
  copyText(shareUrl)
  openUrl('discord://')
}

function handleShareLink() {
  const { shareUrl } = getShareInfo()
  copyText(shareUrl)
}

async function handleShareImage() {
  try {
    await snapdom.download(document.querySelector(`.share-dialog-${id}`)!, {
      embedFonts: true,
      exclude: [`.share-dialog-${id} .buttons`, `.share-dialog-${id} .t-dialog__close`],
      excludeMode: 'remove',
      filename: `ValueScan-${Date.now()}`
    })
  } catch (err) {
    console.error(err)
  }
}

const siteOrigin = location.origin
</script>

<template>
  <div class="share">
    <slot name="activator" :props="{ onClick: withModifiers(handleShare, ['stop']) }">
      <div class="flex flex-items-center cursor-pointer" @click.stop="handleShare">
        <SvgIcon :color="appStore.semanticColor.icon['500']" icon="ForwardEmail" size="16" />
        <div class="text-caption-2 color-text-500">
          {{ $t('common.share') }}
        </div>
      </div>
    </slot>
    <t-dialog
      v-model:visible="visible"
      :dialog-style="dialogStyle"
      :dialog-class-name="`${shareDialogSkinClass} share-dialog-${id}`"
      :footer="false"
      lazy
      destroy-on-close
      width="440px"
      attach="body"
    >
      <template #header>
        <div class="w-full flex flex-col flex-items-center">
          <div class="flex flex-items-center gap-4px">
            <SvgIcon icon="Valulu" width="32" />
            <SvgIcon :color="appStore.semanticColor.text['brand-1']" icon="ValueScan" width="156" />
          </div>
          <div class="mt-8px text-body-3 color-text-950">
            <i18n-t keypath="login.welcomeToUse">
              <template v-if="[LocaleType.ZH_CN, LocaleType.ZH_TW].includes(appStore.locale)" #split>
                ，
              </template>
              <template v-else #split>
                -
              </template>
            </i18n-t>
          </div>
        </div>
      </template>
      <template #closeBtn>
        <SvgIcon :color="appStore.semanticColor.icon['950']" icon="Delete1" size="18" />
      </template>
      <div class="box">
        <slot />
        <img class="valulu" src="@/assets/images/share/bottom.png" alt="">
        <div class="bottom">
          <div class="text-caption-1 color-text-400">
            {{ $t('common.source') }}: {{ siteOrigin }}
          </div>
          <div class="mt-8px h-20px flex flex-items-center flex-justify-between">
            <div class="text-caption-1 color-text-400">
              {{ $t('user.inviteCode') }}: {{ userStore.userInfo?.inviteCode || '' }}
            </div>
            <div class="buttons" @click="handlePointShareTaskOnButtonsClick">
              <SvgIcon
                icon="ExternalTelegram2Fill"
                size="20"
                :color="appStore.semanticColor.icon['brand-1']"
                @click="handleShareTelegram"
              />
              <SvgIcon
                icon="ExternalTwitterXFill"
                size="20"
                :color="appStore.semanticColor.icon['brand-1']"
                @click="handleShareX"
              />
              <SvgIcon
                icon="ExternalDiscordFill"
                size="20"
                :color="appStore.semanticColor.icon['brand-1']"
                @click="handleShareDiscord"
              />
              <SvgIcon
                icon="LinkChain"
                size="20"
                :color="appStore.semanticColor.icon['brand-1']"
                @click="handleShareLink"
              />
              <SvgIcon
                icon="Landscape11"
                size="20"
                :color="appStore.semanticColor.icon['brand-1']"
                @click="handleShareImage"
              />
            </div>
          </div>
        </div>
        <img class="valulu" src="@/assets/images/share/top.png" alt="">
      </div>
    </t-dialog>
  </div>
</template>

<style lang="less" scoped>
.box {
  padding-bottom: 80px;

  .valulu {
    position: absolute;
    right: 8px;
    bottom: 42px;
  }

  .bottom {
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    background: var(--v-bg-brand-1-light);
    padding: 16px;

    .buttons {
      display: flex;
      align-items: center;
      gap: 12px;
      background: var(--v-bg-brand-1-light);

      .svg-icon {
        cursor: pointer;
      }
    }
  }
}
</style>

<!-- attach="body" 时弹层不在 .share 内，scoped + :deep 无法命中；根类名须与脚本中 shareDialogSkinClass 一致 -->
<style lang="less">
.valulu-share-dialog {
  .t-dialog__close {
    position: absolute;
    top: 16px;
    right: 16px;
  }

  .t-dialog__body {
    padding: 16px 16px 16px;
  }
}
</style>
