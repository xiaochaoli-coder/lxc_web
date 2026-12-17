<script setup lang="ts">
import Bowser from 'bowser'
import Color from 'color'
import { gsap } from 'gsap'
import { SplitText } from 'gsap/SplitText'
import GoogleSignIn from '@/components/GoogleSignIn/index.vue'
import Page from '@/components/Page'
import SvgIcon from '@/components/SvgIcon/index'
import WalletSignIn from '@/components/WalletSignIn/index.vue'
import AppDownload from '@/layouts/components/appDownload.vue'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'
import { $t } from '@/utils'

gsap.registerPlugin(SplitText)

const appStore = useAppStore()
const userStore = useUserStore()

function animate() {
  document.fonts.ready.then(() => {
    gsap.set('.split', { opacity: 1 })
    gsap.set('.login-section', { yPercent: 10 })

    let split: gsap.core.Tween
    SplitText.create('.split', {
      type: 'words,lines',
      linesClass: 'line',
      autoSplit: true,
      mask: 'lines',
      onSplit: self => {
        split = gsap.from(self.lines, {
          duration: 1,
          yPercent: 100,
          opacity: 0,
          stagger: 0.3,
          ease: 'expo.out'
        })
        return split
      }
    })

    gsap.to('.login-section', {
      delay: 1.5,
      duration: 1,
      yPercent: 0,
      opacity: 1,
      ease: 'expo.out'
    })
  })
}

const email = ref('')

const router = useRouter()

function handleSignUp() {
  router.push({
    name: 'Login',
    query: {
      type: 'register',
      email: encodeURIComponent(email.value)
    }
  })
}

const mainStyle = computed(() => ({
  background: `radial-gradient(600px 600px at 50% 50%, ${appStore.semanticColor.bg['brand-1-light']} 0%, ${Color(appStore.semanticColor.state['brand-1']['500']).alpha(0.1)} 80%)` // , ${appStore.semanticColor.bg['000']}`
}))

const androidDownloadUrl = location.origin

const key = ref(Date.now())

watch(() => appStore.locale, () => {
  key.value = Date.now()
  animate()
})

const parser = Bowser.getParser(navigator.userAgent)

const showVideo = ['Chrome', 'Microsoft Edge', 'Firefox'].includes(parser.getBrowserName())

onMounted(() => {
  animate()
})
function handleLoginSuccess() {
  const urlObj = new URL(window.location.href)
  const redirect = urlObj.searchParams.get('redirect')
  const redirectPath = redirect || '/AIGEMs/longInflowAlert'
  router.push(redirectPath)
}
</script>

<template>
  <div class="main" :style="mainStyle">
    <Page max-width="2560">
      <template #default="{ size }">
        <div class="container mx-auto h-full flex items-center justify-between pos-relative">
          <div :key>
            <div class="split opacity-0">
              <div class="color-text-brand-1">
                {{ $t('home.AIPoweredPicks') }}
              </div>
              <div class="color-text-950">
                {{ $t('home.findFutureValue') }}
              </div>
              <!--            <div class="mt-16px text-body-1 color-text-950"> -->
              <!--              {{ $t('home.createAccount') }} -->
              <!--            </div> -->
            </div>

            <div class="login-section opacity-0">
              <div v-if="!userStore.isLogin" class="mt-32px flex items-center gap-16px">
                <t-input v-if="size !== 'sm'" v-model="email" size="large" :placeholder="$t('login.enterEmail')" @enter="handleSignUp" />
                <t-button
                  style="flex-shrink: 0;"
                  :size="size === 'sm' ? 'medium' : 'large'"
                  @click="handleSignUp"
                >
                  <span>{{ $t('login.signUp') }}</span>
                  <template #suffix>
                    <SvgIcon icon="LineArrowRightLarge1" size="24" :color="appStore.semanticColor.icon['static-0']" />
                  </template>
                </t-button>
              </div>

              <div class="mt-32px flex items-center gap-64px">
                <div v-show="!userStore.isLogin">
                  <div class="text-body-3 color-text-600">
                    {{ $t('home.loginWith') }}
                  </div>
                  <div class="mt-16px flex items-center gap-16px">
                    <GoogleSignIn mode="icon" @succeed="handleLoginSuccess" />
                    <WalletSignIn mode="icon" @succeed="handleLoginSuccess" />
                  </div>
                </div>
                <div>
                  <div class="text-body-3 color-text-600">
                    {{ $t('common.downloadApp') }}
                  </div>
                  <div class="qrcode-wrapper">
                    <AppDownload placement="right">
                      <template #trigger>
                        <SvgIcon icon="QrCode" size="28" fixed-color="true" :color="appStore.semanticColor.icon['950']" />
                      </template>
                    </AppDownload>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <video v-if="showVideo" class="video" :muted="true" :autoplay="true" :loop="true">
            <source src="@/assets/video/home/valulu-scan.webm" type="video/webm">
          </video>
          <img v-else class="video" src="@/assets/images/home/video.png" alt="">
        </div>
      </template>
    </Page>
  </div>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.less';

.main {
  height: calc(100vh - 64px - 64px);
  min-height: 480px;
  display: flex;
  align-items: center;
  justify-content: center;

  .container {
    width: calc(1440px - 40px);

    .split {
      width: 640px;
      .text-headline-1();
    }

    .login-section {
      width: 460px;
    }

    .video {
      width: 787px;
    }
  }

  .xl {
    .container {
      transform: scale(1.25);
    }
  }

  .lg {
    .container {
      width: calc(1440px - 40px);

      .split {
        width: 640px;
        .text-headline-1();
      }

      .login-section {
        width: 460px;
      }

      .video {
        width: 787px;
      }
    }
  }

  .md {
    .container {
      width: calc(1024px - 40px);

      .split {
        width: 440px;
        .text-headline-2();
      }

      .login-section {
        width: 400px;
      }

      .video {
        width: 600px;
        position: absolute;
        right: -60px;
      }
    }
  }

  .sm {
    .container {
      width: calc(600px - 40px);

      .split {
        width: 340px;
        .text-headline-4();
      }

      .login-section {
        width: 340px;
      }

      .video {
        width: 360px;
        position: absolute;
        right: -40px;
      }
    }
  }
}

.qrcode-wrapper {
  position: relative;
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-top: 16px;
  border: 1px solid var(--v-border-200);
  cursor: pointer;
  z-index: 400;

  .qrcode-popup {
    position: absolute;
    top: 50%;
    right: -32px;
    padding: 8px;
    transform: translate(100%, -50%);
    background: var(--v-bg-static-0);
    border: 1px solid var(--v-border-200);
    border-radius: 4px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
    z-index: 400;
  }
}
</style>
