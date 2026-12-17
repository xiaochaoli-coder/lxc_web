<script setup lang="ts">
import Page from '@/components/Page'
import { FadeTransition } from '@/components/Transition'
import { $t } from '@/utils'
import Menu from './components/Menu.vue'
</script>

<template>
  <Page safe-area-height="0" safe-area-width="0">
    <template #default="{ size }">
      <div class="docs-portal">
        <div class="nav">
          <FadeTransition>
            <div v-if="!['xs', 'sm'].includes(size)" class="select">
              <div class="text-headline-4 color-text-950">
                {{ $t('route.Docs') }}
              </div>
              <t-divider />
            </div>
          </FadeTransition>
          <Menu class="px-20px" :mini="['xs', 'sm'].includes(size)" />
        </div>
        <div class="flex-1 min-w-0">
          <div class="content-wrapper p-20px h-full max-w-full">
            <router-view v-slot="{ Component }">
              <FadeTransition>
                <component :is="Component" />
              </FadeTransition>
            </router-view>
          </div>
        </div>
      </div>
    </template>
  </Page>
</template>

<style scoped lang="less">
@import '@/styles/mixin.less';

.docs-portal {
  margin: 0 auto;
  display: flex;
  height: calc(100vh - 64px);

  .nav {
    margin: 20px 0 20px 20px;
    width: 340px;
    border: 1px solid var(--v-border-200);
    padding: 20px 0;
    flex-shrink: 0;
    transition: width 0.3s ease;
    position: relative;

    .select {
      position: absolute;
      left: 0;
      right: 0;
      margin: 0 20px;
    }

    .menu {
      margin-top: calc(40px + 32px + 1px);
      transition: margin-top 0.3s ease;
    }
  }

  .content-wrapper {
    overflow: auto;
    max-height: 100%;
    .scrollbar();
  }
}

.sm,
.xs {
  .docs-portal {
    .nav {
      width: 92px;

      .menu {
        margin-top: 0;
      }
    }
  }
}
</style>
