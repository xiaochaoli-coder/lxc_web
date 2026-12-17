<script lang="ts" setup>
import type { Size } from '@/components/Page/types.ts'
import type { Icon } from '@/components/SvgIcon/index.ts'
import Color from 'color'
import Page from '@/components/Page/index.ts'
import SvgIcon from '@/components/SvgIcon/index.ts'
import { useAppStore } from '@/stores/app.ts'
import VideoPlayer from './VideoPlayer.vue'

const appStore = useAppStore()

const list = computed<Array<{
  title: string
  info: string
  icon: Icon
}>>(() => [
  {
    title: $t('home.homeTitle1'),
    info: $t('home.homeTip1'),
    icon: 'IconTokenFill'
  },
  {
    title: $t('home.homeTitle2'),
    info: $t('home.homeTip2'),
    icon: 'AiSignalFill'
  },
  {
    title: $t('home.homeTitle3'),
    info: $t('home.homeTip3'),
    icon: 'KLineFill'
  }
])

const videoSrc = new URL('@/assets/video/home/light/zh-CN.mp4', import.meta.url).href

function getVideoPlayerWidth(size: Size) {
  switch (size) {
    case 'xl':
    case 'lg':
      return 716
    case 'md':
      return 520
    case 'sm':
    case 'xs':
      return 400
    default:
      return 716
  }
}

const router = useRouter()

function handleLogin() {
  router.push({
    name: 'Login'
  })
}

const VideoDialog = defineAsyncComponent(() => import('./VideoDialog.vue'))
const videoDialogRef = useTemplateRef<InstanceType<typeof VideoDialog>>('videoDialog')

function handleVideo() {
  videoDialogRef.value?.open()
}

const mainStyle = computed(() => ({
  background: `radial-gradient(40vw 120vh at 50% 50%, ${Color(appStore.semanticColor.bg['brand-1-light']).alpha(0.1)} 0%, ${Color(appStore.semanticColor.state['brand-1']['500']).alpha(0.1)} 80%)` // , ${appStore.semanticColor.bg['000']}`
}))
</script>

<template>
  <div :style="mainStyle" class="main pos-relative">
    <Page>
      <template #default="{ size }">
        <div class="home">
          <div class="left">
            <div class="valulu">
              <img alt="" src="@/assets/images/login/valuluHelp.png">
              <div>
                <div class="valulu_title color-text-brand-1">
                  {{ $t('home.letValuluHelpYou') }}
                </div>
                <div class="valulu_info color-text-950">
                  {{ $t('home.letValuluHelpYouTip') }}
                </div>
              </div>
              <div class="bubble">
                <div class="bubble_inner">
                  <div class="color-text-950">
                    <div>{{ $t('home.bubble1') }}</div>
                    <div style="text-indent: 1em">
                      {{ $t('home.bubble2') }}
                    </div>
                    <div style="text-indent: 2em">
                      {{ $t('home.bubble3') }}
                    </div>
                  </div>
                  <div class="triangle" />
                  <div class="triangle_inner" />
                </div>
              </div>
            </div>
            <div class="list">
              <div v-for="item in list" :key="item.icon" class="item">
                <SvgIcon :color="appStore.semanticColor.icon['brand-1']" :icon="item.icon" size="24" />
                <div>
                  <div class="item_title color-text-brand-1">
                    {{ item.title }}
                  </div>
                  <div class="item_info color-text-500">
                    {{ item.info }}
                  </div>
                </div>
              </div>
            </div>
            <div class="flex flex-items-center flex-justify-between buttons">
              <t-button
                :size="size === 'sm' ? 'medium' : 'large'"
                @click="handleLogin"
              >
                {{ $t('home.freeVipMember') }}
                <template #suffix>
                  <SvgIcon :color="appStore.semanticColor.icon['static-0']" icon="LineArrowRightLarge1" size="24" />
                </template>
              </t-button>
            </div>
          </div>
          <img
            v-if="['xs', 'sm'].includes(size)"
            class="pos-absolute w-160px right-0 bottom-0 cursor-pointer"
            src="@/assets/images/home/light/zh-CN-first-frame.jpg"
            alt=""
            @click="handleVideo"
          >
          <VideoPlayer v-else :src="videoSrc" :width="getVideoPlayerWidth(size)" />
        </div>
        <VideoDialog ref="videoDialog" />
      </template>
    </Page>
  </div>
</template>

<style lang="less" scoped>
@import '@valulu/style/mixins';

.main {
  min-height: 600px;
  height: calc(100vh - 64px);

  .page {
    height: 100%;

    :deep(.container) {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
    }
  }

  .home {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 64px;
    position: relative;

    .bubble {
      padding: 4px;
      background: var(--v-bg-brand-1);
      border-radius: 26px;
      position: absolute;
      left: 88px;
      bottom: calc(100% - 32px);
      transform: translateY(100%);
      .text-body-1b();

      &_inner {
        border-radius: 22px;
        padding: 8px 32px;
        position: relative;

        .triangle {
          position: absolute;
          top: 100%;
          left: 32px;
          width: 32px;
          height: 32px;
          background: var(--v-bg-brand-1);
          clip-path: polygon(0% 0%, 100% 0%, 0% 100%);
        }

        .triangle_inner {
          position: absolute;
          top: calc(100% - 2px);
          left: 36px;
          width: 24px;
          height: 24px;
          clip-path: polygon(0% 0%, 100% 0%, 0% 100%);
        }
      }
    }
  }

  .valulu {
    margin-top: 120px;
    display: flex;
    align-items: center;
    gap: 32px;

    img {
      width: 202px;
    }

    &_title {
      .text-headline-4();
    }

    &_info {
      margin-top: 8px;
      .text-body-2();
    }
  }

  .list {
    margin-top: 32px;
  }

  .item {
    margin-top: 8px;
    padding: 8px 16px;
    background: var(--v-bg-000);
    display: flex;
    align-items: center;
    gap: 16px;

    &:first-child {
      margin-top: unset;
    }

    &_title {
      .text-body-3b();
    }

    &_info {
      margin-top: 8px;
      .text-body-3();
    }
  }

  .buttons {
    margin-top: 32px;
  }

  .xl {
    :deep(.container) {
      transform: scale(1.25);
    }
    .bubble {
      left: 88px;
      bottom: calc(100% + 16px);
    }
  }

  .lg {
    :deep(.container) {
      gap: 64px;
    }

    .home {
      .bubble {
        left: 88px;
        bottom: calc(100% + 16px);
        .text-body-1b();
      }
    }

    .valulu {
      margin-top: 120px;
      gap: 32px;

      img {
        width: 202px;
      }

      &_title {
        .text-headline-4();
      }

      &_info {
        margin-top: 8px;
        .text-body-2();
      }
    }

    .item {
      padding: 8px 16px;
      gap: 16px;

      &_title {
        .text-body-3b();
      }

      &_info {
        margin-top: 8px;
        .text-body-3();
      }
    }

    .buttons {
      margin-top: 32px;
    }
  }

  .md {
    :deep(.container) {
      gap: 32px;
    }

    .home {
      .bubble {
        left: 60px;
        bottom: calc(100% + 32px);
        .text-body-2b();
      }
    }

    .valulu {
      margin-top: 96px;
      gap: 24px;

      img {
        width: 160px;
      }

      &_title {
        .text-body-1b();
      }

      &_info {
        margin-top: 8px;
        .text-body-3();
      }
    }

    .item {
      padding: 8px;
      gap: 8px;

      &_title {
        .text-caption-1b();
      }

      &_info {
        margin-top: 4px;
        .text-caption-1();
      }
    }

    .buttons {
      margin-top: 16px;
    }
  }

  .sm {
    :deep(.container) {
      gap: 32px;
    }

    .home {
      .bubble {
        left: 60px;
        bottom: calc(100% + 32px);
        .text-body-3b();
      }
    }

    .valulu {
      margin-top: 80px;
      gap: 24px;

      img {
        width: 160px;
      }

      &_title {
        .text-body-1b();
      }

      &_info {
        margin-top: 8px;
        .text-body-3();
      }
    }

    .list {
      margin-top: 16px;
    }

    .item {
      padding: 8px;
      gap: 8px;

      &_title {
        .text-caption-1b();
      }

      &_info {
        margin-top: 4px;
        .text-caption-1();
      }
    }

    .buttons {
      margin-top: 16px;
    }
  }
}

[v-theme='dark'] .bubble_inner,
[v-theme='dark'] .triangle_inner {
  background: var(--v-bg-brand-1-light);
}

[v-theme='light'] .bubble_inner,
[v-theme='light'] .triangle_inner {
  background: var(--v-bg-000);
}
</style>
