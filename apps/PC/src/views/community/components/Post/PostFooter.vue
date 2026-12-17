<script setup lang="ts">
import { api_toggleLikePost } from '@valulu/api/community'
import { MessagePlugin } from 'tdesign-vue-next'
import Share from '@/components/Share'
import { NativeSvgIcon } from '@/components/SvgIcon'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'
import { textEllipsis } from '@/utils'
import { showLoginDialog } from '@/utils/alova'

const props = defineProps<{
  data: {
    postCode?: string
    isLike?: boolean
    viewCount?: string
    likeCount?: string
    commentCount?: string
    repostsCount?: string
    contentText?: string
  } | null
  isTemp?: boolean // 是否是临时展示
}>()
const emit = defineEmits<{
  (e: 'like'): void
  (e: 'relay'): void
  (e: 'share'): void
  (e: 'comment'): void
}>()

const appStore = useAppStore()
const userStore = useUserStore()
const likeNumber = ref<number>(0)
const likeFlag = ref<boolean>(false)
const loading = ref<boolean>(false)
watch(() => props.data?.likeCount, () => {
  likeNumber.value = Number(props.data?.likeCount)
}, { immediate: true })
watch(() => props.data?.isLike, () => {
  likeFlag.value = props.data?.isLike ?? false
}, { immediate: true })

async function handleLike(flag: boolean) {
  if (!userStore.isLogin) {
    showLoginDialog()
    return
  }
  if (loading.value) return
  loading.value = true
  const params = {
    postCode: props.data?.postCode,
    isLike: flag
  }
  try {
    await api_toggleLikePost(params)
  } catch (error) {
    console.log('like error', error)
  } finally {
    loading.value = false
  }
  likeFlag.value = flag
  likeNumber.value = flag ? Number(likeNumber.value) + 1 : Number(likeNumber.value) - 1
  likeNumber.value = likeNumber.value < 0 ? 0 : likeNumber.value
}
function handleRelay() {
  if (!userStore.isLogin) {
    showLoginDialog()
    return
  }
  emit('relay')
}

const origin = location.origin

function onFooterWrapperClick(event: MouseEvent) {
  if (!props.isTemp) return
  event.stopPropagation()
  MessagePlugin.warning($t('community.tempPostTip'))
}
</script>

<template>
  <div
    class="post-footer-wrapper flex items-center justify-between"
    :class="props.isTemp && 'post-footer-wrapper--temp'"
    @click="onFooterWrapperClick"
  >
    <t-tooltip :content="$t('community.commentText')" placement="bottom" :show-arrow="false">
      <div class="post-view flex items-center gap-4px" @click.stop="emit('comment')">
        <span class="icon-wrapper">
          <NativeSvgIcon icon="ChatBubbleSquareSmiley2" size="20px" :fixed-color="false" :color="appStore.semanticColor.icon['500']" />
        </span>
        <span class="text-body-3 color-text-500">{{ $b(Number(props.data?.commentCount)).toFormatKMB({ decimalPlaces: 0 }) }}</span>
      </div>
    </t-tooltip>
    <t-tooltip :content="likeFlag ? $t('community.cancelLikeText') : $t('community.like')" placement="bottom" :show-arrow="false">
      <div class="post-like flex items-center gap-4px cursor-pointer" @click.stop="handleLike(!likeFlag)">
        <span class="icon-wrapper">
          <NativeSvgIcon v-if="likeFlag" icon="Like2" size="20px" :color="appStore.semanticColor.icon['brand-1']" />
          <NativeSvgIcon v-else icon="Like" size="20px" :color="appStore.semanticColor.icon['500']" />
        </span>
        <span class="text-body-3 color-text-500">{{ $b(likeNumber).toFormatKMB({ decimalPlaces: 0 }) }}</span>
      </div>
    </t-tooltip>
    <t-tooltip :content="$t('community.viewText')" placement="bottom" :show-arrow="false">
      <div class="post-view flex items-center gap-4px">
        <span class="icon-wrapper">
          <NativeSvgIcon icon="Visible" size="20px" :fixed-color="false" :color="appStore.semanticColor.icon['500']" />
        </span>
        <span class="text-body-3 color-text-500">{{ $b(Number(props.data?.viewCount)).toFormatKMB({ decimalPlaces: 0 }) }}</span>
      </div>
    </t-tooltip>
    <t-tooltip :content="$t('community.reposted')" placement="bottom" :show-arrow="false">
      <div class="post-relay flex items-center gap-4px cursor-pointer" @click.stop="handleRelay">
        <span class="icon-wrapper">
          <NativeSvgIcon icon="LinkShare3" type="stroke" size="20px" :fixed-color="false" :color="appStore.semanticColor.icon['500']" />
        </span>
        <span class="text-body-3 color-text-500">{{ $b(Number(props.data?.repostsCount)).toFormatKMB({ decimalPlaces: 0 }) }}</span>
      </div>
    </t-tooltip>
    <t-tooltip :content="$t('community.share')" placement="bottom" :show-arrow="false">
      <div class="post-share flex items-center gap-4px cursor-pointer" @click.stop="emit('share')">
        <Share
          :share-url="`${origin}/community/postDetail/${props.data?.postCode}?inviteCode=${userStore.userInfo?.inviteCode}`"
          :description="textEllipsis(props.data?.contentText ?? '', 8)"
        >
          <template #activator="{ props }">
            <span class="icon-wrapper">
              <NativeSvgIcon icon="ForwardEmail" size="20px" :fixed-color="false" :color="appStore.semanticColor.icon['500']" v-bind="props" />
            </span>
          </template>
          <slot name="share" />
        </Share>
      </div>
    </t-tooltip>
  </div>
</template>

<style scoped lang="less">
.post-footer-wrapper--temp {
  cursor: not-allowed;
  user-select: none;
  opacity: 0.72;

  > * {
    pointer-events: none;
  }
}
.post-footer-wrapper {
  .post-view,
  .post-like,
  .post-view,
  .post-relay,
  .post-share {
    &:hover {
      span {
        color: var(--v-text-brand-1) !important;
      }
      .icon-wrapper {
        background-color: var(--v-bg-brand-1-light) !important;
      }
    }
    .icon-wrapper {
      display: inline-block;
      width: 42px;
      height: 42px;
      text-align: center;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
    }
  }
}
</style>
