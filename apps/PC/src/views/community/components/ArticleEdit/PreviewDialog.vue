<script setup lang="ts">
import { PostType } from '@valulu/enums'
import { useUserStore } from '@/stores/user'
import Post from '../Post/index.vue'

const props = defineProps<{
  postInfo: any
}>()
const userStore = useUserStore()
const formatedPostInfo = computed(() => {
  return {
    postTitle: props.postInfo.title,
    postType: PostType.ARTICLE,
    contentHtml: props.postInfo.content,
    author: {
      username: userStore.userInfo?.username,
      icon: userStore.userInfo?.icon
    }
  }
})
const visible = ref<boolean>(false)

function open() {
  visible.value = true
}

defineExpose({
  open
})
</script>

<template>
  <div class="preview-dialog-wrapper">
    <t-dialog
      v-model:visible="visible"
      :header="$t('community.preview')"
      :footer="false"
      width="800px"
    >
      <div class="preview-dialog-content">
        <Post :info="formatedPostInfo" :show-footer="false" :is-forward="false" :is-detail="true" :is-temp="true" />
      </div>
    </t-dialog>
  </div>
</template>

<style scoped lang="less">
@import '@/styles/mixin.less';
.preview-dialog-content {
  max-height: 68vh;
  overflow: auto;
  .scrollbar();
}
</style>
