<script setup lang="ts">
import { api_toggleLikePost } from '@valulu/api/community'
import SvgIcon from '@/components/SvgIcon'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'
import { $b } from '@/utils'
import { showLoginDialog } from '@/utils/alova'

const props = defineProps<{
  data: {
    postCode?: string
    isLike?: boolean
    viewCount?: string | number
    likeCount?: string | number
    commentCount?: string | number
    repostsCount?: string | number
    contentText?: string
  } | null
}>()

const emit = defineEmits<{
  comment: []
  relay: []
  share: []
}>()

const appStore = useAppStore()
const userStore = useUserStore()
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
    showLoginDialog()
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
    showLoginDialog()
    return
  }
  emit('relay')
}
</script>

<template>
  <view class="post-footer">
    <view class="post-footer__item" @click.stop="emit('comment')">
      <SvgIcon icon="ChatBubbleSquareSmiley2" size="40" :color="appStore.semanticColor.icon['500']" />
      <text class="text-caption-1 color-text-500">
        {{ $b(Number(props.data?.commentCount)).toFormatKMB({ decimalPlaces: 0 }) }}
      </text>
    </view>
    <view class="post-footer__item" @click.stop="handleLike">
      <SvgIcon
        :icon="likeFlag ? 'Like2' : 'Like'"
        size="40"
        :color="likeFlag ? appStore.semanticColor.icon['brand-1'] : appStore.semanticColor.icon['500']"
      />
      <text class="text-caption-1 color-text-500">
        {{ $b(likeNumber).toFormatKMB({ decimalPlaces: 0 }) }}
      </text>
    </view>
    <view class="post-footer__item">
      <SvgIcon icon="Visible" size="40" :fixed-color="false" :color="appStore.semanticColor.icon['500']" />
      <text class="text-caption-1 color-text-500">
        {{ $b(Number(props.data?.viewCount)).toFormatKMB({ decimalPlaces: 0 }) }}
      </text>
    </view>
    <view class="post-footer__item" @click.stop="handleRelay">
      <SvgIcon icon="LinkShare3" size="36" :color="appStore.semanticColor.icon['500']" />
      <text class="text-caption-1 color-text-500">
        {{ $b(Number(props.data?.repostsCount)).toFormatKMB({ decimalPlaces: 0 }) }}
      </text>
    </view>
    <!-- <view class="post-footer__item" @click.stop="emit('share')">
      <SvgIcon icon="ForwardEmail" size="40" :color="appStore.semanticColor.icon['500']" />
    </view> -->
  </view>
</template>

<style scoped lang="less">
.post-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-top: 8rpx;

  &__item {
    display: flex;
    align-items: center;
    gap: 8rpx;
    min-width: 0;
  }
}
</style>
