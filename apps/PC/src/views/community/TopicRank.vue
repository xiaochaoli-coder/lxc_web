<script setup lang="ts">
import { useAppStore } from '@/stores/app'
import TopicPreview from './components/TopicPreview.vue'

const appStore = useAppStore()
const router = useRouter()

function goBack() {
  router.back()
}
</script>

<template>
  <div class="community-topic-rank-wrapper h-100% flex flex-col min-h-0">
    <div class="go-back color-text-950 text-body-1b flex shrink-0 items-center gap-16px p-16px">
      <v-svg-icon
        icon="LineArrowLeftLarge1"
        size="24px"
        :color="appStore.semanticColor.icon['950']"
        class="cursor-pointer"
        @click="goBack"
      />
      {{ $t('community.topicRankPageTitle') }}
    </div>
    <div class="topic-rank-body min-h-0 flex-1 overflow-y-auto">
      <TopicPreview
        :limit="10"
        show-rank
        :bordered="false"
        class="topic-rank-preview"
      />
    </div>
  </div>
</template>

<style scoped lang="less">
@import '@/styles/mixin.less';

.community-topic-rank-wrapper {
  .go-back {
    border-bottom: 1px solid var(--v-border-200);
  }

  .topic-rank-body {
    .scrollbar();
  }

  :deep(.topic-preview-wrapper) {
    margin-bottom: 0;
  }
}
</style>
