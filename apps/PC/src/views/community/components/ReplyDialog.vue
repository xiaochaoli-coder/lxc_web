<script setup lang="ts">
import dayjs from 'dayjs'
import { useAppStore } from '@/stores/app'
import { sanitizeCommunityHtml } from '@/utils/communitySecurity'
import { useTempPost } from '../hook/useTempPost'
import Input from './Comment/Input.vue'

const emit = defineEmits<{
  (e: 'success'): void // 回复成功
}>()

const { emitUpdateTempPost } = useTempPost()
const visible = ref<boolean>(false)
const appStore = useAppStore()
const replyInfo = ref<any>(null)
const formatPostContent = ref<string>('')
const route = useRoute()
const afterSuccessUpdateTemp = computed(() => {
  return route.name === 'CommunityHome'
})
function open(post: any, postContent: string) {
  visible.value = true
  replyInfo.value = post
  // 防御纵深：即使调用方已净化，弹窗内再走 post-preview
  formatPostContent.value = sanitizeCommunityHtml(postContent ?? '', 'post-preview')
}
defineExpose({
  open
})
function handleSuccess() {
  visible.value = false
  emit('success')
}
/** 更新临时数据 */
function handleUpdateTemp(data: any) {
  const postInfo = {
    ...data,
    forwardPost: replyInfo.value
  }
  emitUpdateTempPost(postInfo)
}
</script>

<template>
  <t-dialog v-model:visible="visible" :footer="false" width="560" placement="center" attach="body">
    <template #closeBtn>
      <v-svg-icon icon="Delete1" size="24" :color="appStore.semanticColor.icon['950']" />
    </template>
    <div class="reply-dialog-container">
      <div class="reply-dialog-post flex items-start gap-12px pl-14px pb-12px min-h-96px">
        <div class="post-avatar">
          <v-avatar :image="replyInfo?.author?.icon" size="48" />
        </div>
        <div class="post-info flex flex-col gap-12px">
          <div class="post-info-title flex items-center gap-12px">
            <span class="username text-body-3b color-text-950">{{ replyInfo?.author?.username }}</span>
            <span class="text-body-3 color-text-500">{{ dayjs(replyInfo?.publishTime || replyInfo?.createTime).format('MM-DD') }}</span>
          </div>
          <div v-if="replyInfo?.postTitle" class="post-info-content-title text-body-3b color-text-950">
            {{ replyInfo?.postTitle }}
          </div>
          <div class="post-info-content text-body-3 color-text-950" v-html="formatPostContent" />
        </div>
        <div class="reply-dialog-post-line" />
      </div>
      <div class="reply-dialog-content p-16px">
        <Input :reply-author="replyInfo?.author?.username" :after-success-update-temp="afterSuccessUpdateTemp" @success="handleSuccess" @update-temp="handleUpdateTemp" />
      </div>
    </div>
  </t-dialog>
</template>

<style scoped lang="less">
@import '@/styles/mixin.less';

.reply-dialog-post {
  position: relative;
  .post-info-content {
    .text-overflow-ellipsis(5);
  }
  .username {
    max-width: 360px;
    .text-overflow-ellipsis(1);
  }
}
.reply-dialog-post-line {
  position: absolute;
  left: 38px;
  top: 55px;
  width: 2px;
  height: calc(100% - 48px);
  background-color: var(--v-border-200);
}
</style>
