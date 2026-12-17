<script setup lang="ts">
import { PostType } from '@valulu/enums'
import dayjs from 'dayjs'
import { useAppStore } from '@/stores/app'
import { parsePostContentSegments } from '../utils/formatPostContent'
import AppPostMediaImg from './postDetail/AppPostMediaImg.vue'
import AppPostMediaVideo from './postDetail/AppPostMediaVideo.vue'

defineOptions({
  name: 'AppPostPreview'
})

const props = withDefaults(defineProps<{
  info: any
  isForward?: boolean
}>(), {
  isForward: false
})

const appStore = useAppStore()

const featured = computed(() => !!props.info?.featured)

const avatarSize = computed(() => (props.isForward ? '28px' : '40px'))

const mediaList = computed(() => {
  if (!props.info?.mediaList?.length) return []
  return props.info.mediaList.map((item: any) => item.mediaUrl)
})

const mediaIsImg = computed(() => {
  return [PostType.TEXT_IMG, PostType.ARTICLE].includes(props.info?.postType)
})

const isArticle = computed(() => props.info?.postType === PostType.ARTICLE)

const contentSegments = computed(() => {
  const raw = isArticle.value
    ? props.info?.contentHtml || props.info?.textContent || props.info?.contentText
    : props.info?.contentText || props.info?.textContent || props.info?.contentHtml
  return parsePostContentSegments(raw)
})

const publishLabel = computed(() => {
  const time = props.info?.publishTime || props.info?.createTime
  if (!time) return ''
  return dayjs(time).format('MM-DD HH:mm')
})

const forwardMediaHeight = computed(() => (props.isForward ? 140 : 240))
</script>

<template>
  <article
    class="app-post-detail-post"
    :class="{ 'app-post-detail-post--forward': props.isForward }"
  >
    <header class="app-post-detail-post__header">
      <v-avatar shape="circle" :size="avatarSize" :image="props.info.author?.icon" />
      <div class="app-post-detail-post__meta">
        <span class="text-body-3b color-text-950 app-post-detail-post__name">{{ props.info.author?.username }}</span>
        <span class="text-caption-2 color-text-500">{{ publishLabel }}</span>
      </div>
      <div v-if="featured" class="app-post-detail-post__featured">
        <v-svg-icon icon="Subtract" size="16px" :color="appStore.semanticColor.icon['brand-1']" />
      </div>
    </header>

    <h1
      v-if="isArticle && props.info.postTitle"
      class="app-post-detail-post__title text-body-3b color-text-950"
    >
      {{ props.info.postTitle }}
    </h1>

    <div v-if="contentSegments.length" class="app-post-detail-post__content text-body-3 color-text-700">
      <template v-for="(segment, index) in contentSegments" :key="index">
        <span v-if="segment.type === 'text'">{{ segment.content }}</span>
        <span v-else-if="segment.type === 'coin'" class="color-text-brand-1">{{ segment.content }}</span>
        <span v-else class="color-text-brand-1">{{ segment.content }}</span>
      </template>
    </div>

    <div v-if="mediaList.length" class="app-post-detail-post__media">
      <AppPostMediaImg
        v-if="mediaIsImg"
        :img-list="mediaList"
        :single-img-height="forwardMediaHeight"
      />
      <AppPostMediaVideo v-else :source="mediaList[0]" />
    </div>

    <div v-if="props.info.forwardPost" class="app-post-detail-post__forward">
      <AppPostPreview
        :info="props.info.forwardPost"
        is-forward
      />
    </div>
  </article>
</template>

<style scoped lang="less">
@import '@/styles/mixin.less';

.app-post-detail-post {
  padding: 16px;
  background: var(--v-bg-000);

  .app-post-detail-post__name {
    min-width: 0;
    .text-overflow-ellipsis(1);
  }

  &--forward {
    padding: 12px;
    margin-top: 0;
    margin-bottom: 0;
    border: 1px solid var(--v-border-200);
  }

  &__header {
    display: flex;
    align-items: flex-start;
    gap: 12px;
    margin-bottom: 12px;
  }

  &__meta {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  &__featured {
    flex-shrink: 0;
    padding-top: 4px;
  }

  &__title {
    margin: 0 0 6px;
  }

  &__content {
    white-space: pre-wrap;
    word-break: break-word;
  }

  &__media {
    margin-top: 12px;
    margin-bottom: 0;
  }

  &__forward {
    margin-top: 12px;
    margin-bottom: 0;
  }

  &--forward &__forward {
    margin-bottom: 0;
  }

  &--forward &__media,
  &--forward &__content {
    margin-bottom: 8px;
  }
}
</style>
