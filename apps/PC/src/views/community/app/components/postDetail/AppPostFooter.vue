<script setup lang="ts">
import { api_toggleLikePost } from '@valulu/api/community'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'
import { showAppLoginDialog } from '../../hooks/useAppDialog'
import { useAppToastHook } from '../../hooks/useAppToast'

const props = defineProps<{
  data: {
    postCode?: string
    isLike?: boolean
    viewCount?: string | number
    likeCount?: string | number
    commentCount?: string | number
    repostsCount?: string | number
  } | null
}>()

const emit = defineEmits<{
  comment: []
  relay: []
}>()

const appStore = useAppStore()
const userStore = useUserStore()
const toast = useAppToastHook()
const likeNumber = ref(0)
const likeFlag = ref(false)
const liking = ref(false)

watch(() => props.data?.likeCount, value => {
  likeNumber.value = Number(value ?? 0)
}, { immediate: true })

watch(() => props.data?.isLike, value => {
  likeFlag.value = Boolean(value)
}, { immediate: true })

async function handleLike() {
  if (!userStore.isLogin) {
    showAppLoginDialog()
    return
  }
  if (liking.value || !props.data?.postCode) return
  liking.value = true
  const nextFlag = !likeFlag.value
  try {
    await api_toggleLikePost({
      postCode: props.data.postCode,
      isLike: nextFlag
    })
    likeFlag.value = nextFlag
    likeNumber.value = Math.max(0, likeNumber.value + (nextFlag ? 1 : -1))
  } finally {
    liking.value = false
  }
}

function handleRelay() {
  if (!userStore.isLogin) {
    showAppLoginDialog()
    return
  }
  // TODO: 转发
  toast.info('转发功能开发中')
  emit('relay')
}
</script>

<template>
  <div class="app-post-footer">
    <button type="button" class="app-post-footer__item" @click.stop="emit('comment')">
      <v-svg-icon icon="ChatBubbleSquareSmiley2" size="20px" :color="appStore.semanticColor.icon['500']" />
      <span class="text-caption-1 color-text-500">{{ $b(Number(props.data?.commentCount)).toFormatKMB({ decimalPlaces: 0 }) }}</span>
    </button>
    <button type="button" class="app-post-footer__item" @click.stop="handleLike">
      <v-svg-icon
        :icon="likeFlag ? 'Like2' : 'Like'"
        size="20px"
        :color="likeFlag ? appStore.semanticColor.icon['brand-1'] : appStore.semanticColor.icon['500']"
      />
      <span class="text-caption-1 color-text-500">{{ $b(likeNumber).toFormatKMB({ decimalPlaces: 0 }) }}</span>
    </button>
    <button type="button" class="app-post-footer__item">
      <v-svg-icon icon="Visible" size="20px" :fixed-color="false" :color="appStore.semanticColor.icon['500']" />
      <span class="text-caption-1 color-text-500">{{ $b(Number(props.data?.viewCount)).toFormatKMB({ decimalPlaces: 0 }) }}</span>
    </button>
    <button type="button" class="app-post-footer__item" @click.stop="handleRelay">
      <v-svg-icon icon="LinkShare3" size="20px" :color="appStore.semanticColor.icon['500']" />
      <span class="text-caption-1 color-text-500">{{ $b(Number(props.data?.repostsCount)).toFormatKMB({ decimalPlaces: 0 }) }}</span>
    </button>
    <!-- <button type="button" class="app-post-footer__item app-post-footer__item--share">
      <v-svg-icon icon="ForwardEmail" size="20px" :color="appStore.semanticColor.icon['500']" />
    </button> -->
  </div>
</template>

<style scoped lang="less">
.app-post-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 6px 0px 6px;

  &__item {
    display: flex;
    align-items: center;
    gap: 4px;
    padding: 0;
    border: none;
    background: transparent;
    cursor: pointer;
  }
}
</style>
