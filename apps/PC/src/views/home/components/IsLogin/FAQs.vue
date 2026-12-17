<script setup lang="ts">
import { api_information } from '@valulu/api/home'
import { usePagination } from 'alova/client'
import Page from '@/components/Page'
import SvgIcon from '@/components/SvgIcon'
import { useAppStore } from '@/stores/app.ts'
import { $t, parseI18nString } from '@/utils'
import Header from '@/views/home/components/Header.vue'

const {
  loading,
  data,
  page,
  pageSize,
  pageCount,
  total,
  send,
  reload
} = usePagination((page, pageSize) => api_information({
  page,
  pageSize
}), {
  initialData: {
    total: 0,
    data: []
  },
  data: (response: any) => response.list
})

const visibleSet = reactive(new Set())

function handleVisible(data: any) {
  if (visibleSet.has(data.id)) {
    visibleSet.delete(data.id)
  } else {
    visibleSet.add(data.id)
  }
}

const appStore = useAppStore()
</script>

<template>
  <div class="FAQs">
    <Page>
      <Header :title="$t('home.FAQs')" />
      <div v-for="(item, index) in data" :key="item.id" class="mt-48px w-full flex gap-24px">
        <div class="sort text-body-1 color-text-950">
          {{ index + 1 }}
        </div>
        <div class="box">
          <div class="flex flex-items-center flex-justify-between cursor-pointer" @click="handleVisible(item)">
            <div class="title text-body-1 color-text-950">
              {{ parseI18nString(item.title) }}
            </div>
            <SvgIcon
              icon="TaillessLineArrowDown1"
              class="icon"
              :class="visibleSet.has(item.id) && 'visible'"
              size="28"
              :color="appStore.semanticColor.icon['950']"
            />
          </div>
          <div class="content" :class="visibleSet.has(item.id) && 'visible'">
            <div class="pt-16px">
              {{ parseI18nString(item.content) }}
            </div>
          </div>
        </div>
      </div>
    </Page>
  </div>
</template>

<style scoped lang="less">
@import '@/styles/mixin';

.FAQs {
  padding: 44px 0;
  background: var(--v-bg-50);

  :deep(.page) {
    .container {
      display: flex;
      flex-direction: column;
      align-items: center;
    }
  }

  .sort {
    width: 64px;
    height: 64px;
    border: 1px solid var(--v-border-400);
    background: var(--v-bg-000);
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .box {
    flex: 1;
    min-height: 64px;
    border: 1px solid var(--v-border-400);
    background: var(--v-bg-000);
    padding: 16px;

    .title {
      width: calc(100% - 28px - 24px);
      .text-overflow-ellipsis();
    }

    .icon {
      transition: transform 0.3s;

      &.visible {
        transform: rotate(180deg);
      }
    }

    .content {
      height: 0;
      transition: height 0.3s;
      overflow: hidden;

      &.visible {
        height: calc-size(auto, size);
      }

      :deep(strong) {
        color: var(--v-text-brand-1);
        font-weight: 600;
      }
    }
  }
}
</style>
