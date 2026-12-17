<script lang="ts" setup>
import { useWindowSize } from '@vueuse/core'
import Page from '@/components/Page/index.ts'
import { useDirectives } from '@/hooks/useDirectives.ts'
import { useAppStore } from '@/stores/app.ts'
import { $t } from '@/utils'
import Charts from '@/views/login/components/Charts.vue'
import Header from '../Header.vue'

const { width } = useWindowSize()

const size = computed(() => {
  if (width.value >= 1440) return 'lg'
  else return 'md'
})

const mockChatList = computed(() => [
  {
    img: new URL('@/assets/images/login/chat1.png', import.meta.url).href,
    title: $t('route.LongInflowAlert'),
    info: $t('login.chat1Info'),
    icon: 'Up1',
    change: '2903.13%',
    name: $t('common.maxGain'),
    top: size.value === 'lg' ? '24px' : '12px',
    right: size.value === 'lg' ? '10px' : '-16px'
  },
  {
    img: new URL('@/assets/images/login/chat2.png', import.meta.url).href,
    title: $t('route.Long'),
    info: $t('login.chat2Info'),
    icon: 'Up1',
    change: '449.61%',
    name: $t('common.maxGain'),
    top: size.value === 'lg' ? '12px' : '-4px',
    right: size.value === 'lg' ? '18px' : '0'
  },
  {
    img: new URL('@/assets/images/login/chat3.png', import.meta.url).href,
    title: $t('route.Short'),
    info: $t('login.chat3Info'),
    icon: 'Down1',
    change: '97.47%',
    name: $t('common.maxLoss'),
    top: size.value === 'lg' ? '44px' : '22px',
    right: size.value === 'lg' ? '8px' : '-8px'
  }
])

const appStore = useAppStore()

const { vSlideIn } = useDirectives()
</script>

<template>
  <div class="for-you">
    <Page>
      <Header :intro="$t('home.forYouTip')" :title="$t('home.forYou')" />
      <div v-slide-in class="main mt-48px">
        <div class="left">
          <div class="color-text-600 left_title whitespace-nowrap">
            {{ $t('home.forYouBoxTitle') }}
          </div>
          <div class="left_main">
            <div class="flex color-text-600 left_tip">
              <span class="color-text-brand-1 mr-16px">◆</span>
              {{ $t('home.forYouBoxTip1') }}
            </div>
            <div class="flex color-text-600 left_tip">
              <span class="color-text-brand-1 mr-16px">◆</span>
              {{ $t('home.forYouBoxTip2') }}
            </div>
            <div class="flex color-text-600 left_tip">
              <span class="color-text-brand-1 mr-16px">◆</span>
              {{ $t('home.forYouBoxTip3') }}
            </div>
            <div class="flex color-text-600 left_tip">
              <span class="color-text-brand-1 mr-16px">◆</span>
              {{ $t('home.forYouBoxTip4') }}
            </div>
          </div>
        </div>
        <div class="box">
          <div class="box_title color-text-950">
            {{ $t('home.forYouChartTitle') }}
          </div>
          <Charts class="mt-24px" />
        </div>
      </div>
    </Page>
  </div>
</template>

<style lang="less" scoped>
@import '@valulu/style/mixins';

.for-you {
  background: var(--v-bg-000);
  //min-height: 600px;
  //height: calc(100vh - 64px);
  //height: 100vh;

  .page {
    height: 100%;

    :deep(.container) {
      padding: 64px 20px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
    }
  }

  .main {
    background: var(--v-bg-50);
    padding: 64px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 64px;

    .left {
      &_title {
        .text-headline-4();
      }

      &_tip {
        margin-top: 24px;
        .text-body-2();
      }
    }

    .box {
      flex-shrink: 0;
      width: 780px;
      background: var(--v-bg-000);
      padding: 40px;
      align-items: center;
      justify-content: space-between;

      &_title {
        .text-body-1b();
      }

      .core_module_title {
        .text-headline-4();
      }

      .core_module_item {
        width: 192px;

        &_info {
          .text-body-3b();
        }

        &_title {
          .text-body-3();
        }
      }
    }
  }

  //.xl {
  //  :deep(.container) {
  //    transform: scale(1.25);
  //  }
  //}

  .lg {
    .left {
      &_title {
        .text-headline-4();
      }

      &_tip {
        margin-top: 24px;
        .text-body-2();
      }
    }

    .main {
      padding: 64px;
      gap: 64px;

      .box {
        width: 780px;
        padding: 40px;

        &_title {
          .text-body-1b();
        }

        .core_module_title {
          .text-headline-4();
        }
      }
    }
  }

  .md {
    .left {
      &_title {
        .text-body-1b();
      }

      &_tip {
        margin-top: 16px;
        .text-body-3();
      }
    }

    .main {
      padding: 32px;
      gap: 32px;

      .box {
        width: 680px;
        padding: 32px;

        &_title {
          .text-body-2b();
        }

        .core_module_title {
          .text-body-1b();
        }
      }
    }
  }

  .sm {
    .left {
      &_title {
        text-align: center;
        .text-body-2b();
      }

      &_main {
        display: flex;
        gap: 8px;
      }

      &_tip {
        flex: 1;
        margin-top: 16px;
        .text-caption-1();
      }
    }

    .main {
      padding: 16px;
      gap: 16px;
      flex-direction: column;

      .box {
        width: 100%;
        padding: 20px;

        &_title {
          .text-body-3b();
        }

        .core_module_title {
          .text-body-2b();
        }

        .charts {
          padding: 0 16px;
        }
      }
    }
  }
}
</style>
