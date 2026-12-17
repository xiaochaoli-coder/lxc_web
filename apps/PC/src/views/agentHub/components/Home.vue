<script setup lang="ts">
import { gsap } from 'gsap'
import { SplitText } from 'gsap/SplitText'
import Page from '@/components/Page'
import { useAppStore } from '@/stores/app'
import { $t } from '@/utils'

gsap.registerPlugin(SplitText)

const appStore = useAppStore()
const router = useRouter()
const key = ref(Date.now())

function animate() {
  document.fonts.ready.then(() => {
    gsap.set('.split', { opacity: 1 })
    SplitText.create('.split', {
      type: 'words,lines',
      linesClass: 'line',
      autoSplit: true,
      mask: 'lines',
      onSplit: self =>
        gsap.from(self.lines, {
          duration: 1,
          yPercent: 100,
          opacity: 0,
          stagger: 0.3,
          ease: 'expo.out'
        })
    })
  })
}

watch(() => appStore.locale, () => {
  key.value = Date.now()
  nextTick().then(() => animate())
})

onMounted(() => {
  animate()
})

function handleToDocs() {
  router.push({ name: 'Docs' })
}

function handleToDevPortal() {
  router.push('/agentHub/dev-portal')
}
</script>

<template>
  <Page>
    <template #default="{ size }">
      <div class="home">
        <div :key="key" class="info split opacity-0">
          <div class="color-text-950 title">
            {{ $t('agentHub.homeTitle') }}
          </div>
          <div class="mt-32px color-text-950 intro">
            {{ $t('agentHub.homeIntro') }}
          </div>
          <div class="mt-72px flex flex-items-center gap-24px">
            <t-button style="min-width: 200px; background: var(--v-bg-000);" theme="primary" variant="outline" size="large" @click="handleToDocs">
              {{ $t('agentHub.viewDocs') }}
            </t-button>
            <t-button style="min-width: 200px;" size="large" @click="handleToDevPortal">
              {{ $t('agentHub.homeStartBuilding') }}
            </t-button>
          </div>
        </div>
        <template v-if="['xl', 'lg', 'md'].includes(size)">
          <img v-if="appStore.isDark" src="@/assets/images/agentHub/home.dark.png" class="image" alt="">
          <img v-else src="@/assets/images/agentHub/home.light.png" class="image" alt="">
        </template>
      </div>
    </template>
  </Page>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.less';

.home {
  height: calc(100vh - 64px);
  display: flex;
  align-items: center;
  justify-content: space-between;

  .title {
    .text-headline-1();
  }

  .intro {
    .text-body-1();
  }

  .image {
    width: 600px;
  }
}

.xl {
  .home {
    transform: scale(1.25);
  }
}

.md {
  .home {
    .title {
      .text-headline-2();
    }

    .intro {
      .text-body-2();
    }

    .image {
      width: 400px;
    }
  }
}
</style>
