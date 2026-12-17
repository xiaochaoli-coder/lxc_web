<script setup lang="ts">
import type { StyleValue } from 'vue'
import Color from 'color'
import Page from '@/components/Page'
import { useDirectives } from '@/hooks/useDirectives.ts'
import { useAppStore } from '@/stores/app.ts'
import { $t } from '@/utils'
import Header from '../Header.vue'

const list = computed(() => [
  {
    title: $t('home.whaleCost'),
    intro: $t('home.whaleCostTip'),
    image: new URL('@/assets/images/home/whaleCost.png', import.meta.url).href
  },
  {
    title: $t('home.tokenFlow'),
    intro: $t('home.tokenFlowTip'),
    image: new URL('@/assets/images/home/tokenFlow.png', import.meta.url).href
  },
  {
    title: $t('home.smartMoneyFlow'),
    intro: $t('home.smartMoneyFlowTip'),
    image: new URL('@/assets/images/home/smartMoneyFlow.png', import.meta.url).href
  },
  {
    title: $t('home.AICoinSelector'),
    intro: $t('home.AICoinSelectorTip'),
    image: new URL('@/assets/images/home/AICoinSelector.png', import.meta.url).href
  }
])

const appStore = useAppStore()

function getMaskStyle(index: number) {
  const bgColor = appStore.semanticColor.bg['000']
  return {
    flexDirection: index & 1 ? 'row-reverse' : 'row',
    background: `linear-gradient(to ${index & 1 ? 'left' : 'right'}, ${bgColor}, ${bgColor} 60%, ${Color(bgColor).alpha(0)})`
  } as StyleValue
}

const { vSlideIn } = useDirectives()
</script>

<template>
  <div class="radar">
    <Page>
      <Header :title="$t('home.radar')" :intro="$t('home.radarTip')" />
      <div
        v-for="(item, index) in list"
        :key="index"
        v-slide-in="index & 1 ? 'right' : 'left'"
        class="item"
      >
        <div class="item_mask" :style="getMaskStyle(index)">
          <img :src="item.image" alt="">
          <div class="max-w-500px text-center content">
            <div class="color-text-brand-2 title">
              {{ item.title }}
            </div>
            <div class="color-text-600 intro">
              {{ item.intro }}
            </div>
          </div>
        </div>
      </div>
    </Page>
  </div>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.less';

.radar {
  padding: 44px 0;

  :deep(.page) {
    .container {
      display: flex;
      flex-direction: column;
      align-items: center;
    }
  }

  @borderWidth: 6px;

  .item {
    margin-top: 64px;
    width: 100%;
    height: 400px;
    border: @borderWidth solid var(--v-state-brand-1-500);
    background: var(--v-overlay-brand-1);
    position: relative;

    &_mask {
      position: absolute;
      left: -@borderWidth;
      top: -@borderWidth;
      right: -@borderWidth;
      bottom: -@borderWidth;
      display: flex;
      align-items: center;
      justify-content: space-between;

      .content {
        margin: 0 96px;

        .title {
          .text-headline-2();
        }
        .intro {
          .text-body-1();
        }
      }
    }
  }

  .lg {
    .item {
      .content {
        margin: 0 96px;

        .title {
          .text-headline-2();
        }
        .intro {
          margin-top: 32px;
          .text-body-1();
        }
      }
    }
  }

  .md {
    .item {
      .content {
        margin: 0 48px;

        .title {
          .text-headline-3();
        }
        .intro {
          margin-top: 24px;
          .text-body-2();
        }
      }
    }
  }

  .sm {
    .item {
      height: 280px;

      img {
        width: 360px;
      }

      .content {
        margin: 0 24px;

        .title {
          .text-body-1b();
        }
        .intro {
          margin-top: 8px;
          .text-caption-1();
        }
      }
    }
  }
}
</style>
