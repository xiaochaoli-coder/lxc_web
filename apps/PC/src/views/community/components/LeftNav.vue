<script setup lang="ts">
import type { Icon } from '@valulu/svg-library'
import type { RouteRecord } from 'vue-router'
import { api_savePostDraft } from '@valulu/api/community'
import { MessagePlugin } from 'tdesign-vue-next'
import { translateRouteTitle } from '@/plugins/i18n'
import { router } from '@/plugins/router'
import { useAppStore } from '@/stores/app'
import { useCommunityStore } from '@/stores/community'
import { useUserStore } from '@/stores/user'
import ArticleEdit from './ArticleEdit/index.vue'
import DraftDialog from './ComfirmDialog.vue'
import PostDialog from './PostDialog.vue'

const appStore = useAppStore()
const userStore = useUserStore()
const communityStore = useCommunityStore()
const postDailog = useTemplateRef<InstanceType<typeof PostDialog>>('postDialog')
const draftDialog = useTemplateRef<InstanceType<typeof DraftDialog>>('draftDialog')
const navRoutes = computed(() => {
  return router.getRoutes().filter((item: RouteRecord) => item.path === '/community')[0]?.children.filter((item: any) => item.name !== 'CommunityPostDetail' && !item.meta?.hide) || []
})
const route = useRoute()
const curRouteName = computed(() => route.name as string)

function handlePost() {
  postDailog.value?.open()
}
const saveInfo = ref<any>(null)
function handleClose(info: any) {
  if (!info) return
  saveInfo.value = info
  draftDialog.value?.open()
}
async function saveDraftPost() {
  try {
    await api_savePostDraft(saveInfo.value)
    MessagePlugin.success($t('community.postSave'))
  } catch (error) {
  }
}
const articleEdit = useTemplateRef<InstanceType<typeof ArticleEdit>>('articleEdit')
function handleOpenArticleEdit() {
  articleEdit.value?.open()
}
function handleNavItemClick(item: any) {
  if (item.meta?.tab) {
    router.push({ name: item.name, params: { tab: item.meta?.tab as number } })
    return
  }
  router.push(item.path)
}
function getActive(item: any) {
  if (item.meta?.tab) {
    return curRouteName.value === item.name && (route.params.tab as string) === item.meta?.tab
  }
  return curRouteName.value === item.name
}
onMounted(() => {
  communityStore.updateNoticeCount()
})
</script>

<template>
  <div class="nav-wrapper flex flex-col justify-between p-20px">
    <div class="nav-list flex flex-col gap-24px">
      <template v-for="item in navRoutes" :key="item.path">
        <div
          class="nav-item flex items-center cursor-pointer px-6px"
          :class="{ active: getActive(item) }"
          @click="handleNavItemClick(item)"
        >
          <v-svg-icon :icon="item.meta?.icon as Icon" :fixed-color="false" :color="appStore.semanticColor.icon['950']" size="24" />
          <span class="nav-title text-body-3b color-text-950">{{ translateRouteTitle(item.meta?.title) }}</span>
          <span v-if="item.name === 'CommunityNotice' && communityStore.noticeCount.total > 0" class="notice-count text-caption-3 color-text-static-0">{{ communityStore.noticeCount.total }}</span>
        </div>
      </template>
    </div>
    <div v-if="userStore.isLogin" class="nav-operate">
      <t-button theme="primary" class="w-full" size="large" @click="handlePost">
        {{ $t('community.post') }}
      </t-button>
    </div>
    <PostDialog ref="postDialog" @close="handleClose" @open-article-edit="handleOpenArticleEdit" />
    <DraftDialog
      ref="draftDialog"
      icon="WarningTriangle"
      :icon-color="appStore.semanticColor.state.warning['500']"
      :tip="$t('community.draftTip')"
      :sub-tip="$t('community.draftSubTip')"
      @save="saveDraftPost"
    />
    <ArticleEdit ref="articleEdit" />
  </div>
</template>

<style scoped lang="less">
.nav-wrapper {
  width: 100%;
  height: 100%;
  border-right: 1px solid var(--v-border-200);
  transition:
    width 0.35s cubic-bezier(0.4, 0, 0.2, 1),
    border-color 0.25s ease;
  .nav-list {
    .nav-item {
      height: 36px;
      gap: 8px;
      border-radius: 8px;
      position: relative;
      transition:
        background-color 0.25s ease,
        gap 0.35s cubic-bezier(0.4, 0, 0.2, 1),
        padding 0.3s ease;
      &.active {
        background-color: var(--v-bg-50);
      }
      &:hover {
        background-color: var(--v-bg-50);
      }
      .nav-title {
        display: block;
        min-width: 0;
        max-width: 220px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        opacity: 1;
        transition:
          max-width 0.35s cubic-bezier(0.4, 0, 0.2, 1),
          opacity 0.28s ease;
      }
      .notice-count {
        position: absolute;
        top: -2px;
        left: 24px;
        display: inline-block;
        width: 16px;
        height: 16px;
        border-radius: 50%;
        background-color: var(--v-state-error-500);
        text-align: center;
        line-height: 16px;
      }
    }
  }
}
@media (max-width: 1200px) {
  .nav-wrapper {
    width: 100px;
    .nav-list .nav-item {
      justify-content: center;
      gap: 0;
      .nav-title {
        max-width: 0;
        opacity: 0;
        pointer-events: none;
      }
      .notice-count {
        top: -2px;
        left: 36px;
      }
    }
    .nav-operate {
      display: none;
    }
  }
}
</style>
