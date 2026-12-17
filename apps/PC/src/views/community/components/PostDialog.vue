<script setup lang="ts">
import { nextTick } from 'vue'
import { useAppStore } from '@/stores/app'
import PostInput from './PostInput/index.vue'

interface PresetTopic {
  topicKey: string
  topicName: string
}

const props = defineProps<{
  /** 新建帖子时预填话题（打开编辑/转发时不会写入） */
  presetTopic?: PresetTopic | null
}>()

const emit = defineEmits<{
  (e: 'close', postInfo: any): void // 关闭弹窗，postInfo为需要保存的草稿帖子信息
  (e: 'success'): void // 发文成功
  (e: 'openArticleEdit'): void // 打开文章编辑
}>()

const editPostInfo = ref<any>(null)
const forwardPostInfo = ref<any>(null)
const appStore = useAppStore()
const visible = ref<boolean>(false)
const postInput = useTemplateRef<InstanceType<typeof PostInput>>('postInput')

function open(editInfo?: any, forwardPost?: any) {
  editPostInfo.value = editInfo ?? null
  forwardPostInfo.value = forwardPost ?? null
  visible.value = true
  nextTick(() => {
    postInput.value?.reset()
    if (!editInfo && !forwardPost && props.presetTopic) {
      postInput.value?.applyPresetTopic(props.presetTopic)
    }
  })
}
defineExpose({
  open
})
function handleBeforeClose() {
  // 如果为编辑草稿，则不需要关闭提示保存草稿
  if (editPostInfo.value) return
  // 关闭弹窗，检查内容是否提示保存草稿
  const info = postInput.value?.check()
  emit('close', info)
}
function handleSuccess() {
  visible.value = false
  emit('success')
}

function handleOpenArticleEdit() {
  visible.value = false
  emit('openArticleEdit')
}
</script>

<template>
  <t-dialog
    v-model:visible="visible"
    :footer="false"
    width="820"
    placement="center"
    @close="handleBeforeClose"
  >
    <template #closeBtn>
      <v-svg-icon icon="Delete1" size="24" :color="appStore.semanticColor.icon['950']" />
    </template>
    <PostInput
      v-if="visible"
      ref="postInput"
      :visible="visible"
      :post-info="editPostInfo"
      :forward-post="forwardPostInfo"
      :article-edit-self="true"
      @success="handleSuccess"
      @open-article-edit="handleOpenArticleEdit"
    />
  </t-dialog>
</template>

<style scoped lang="less"></style>
