<script lang="tsx" setup>
import Color from 'color'
import Page from '@/components/Page'
import { useDirectives } from '@/hooks/useDirectives.ts'
import { floatingToolServiceKey } from '@/layouts/components/StickyTool/floatingToolService'
import { useAppStore } from '@/stores/app.ts'
import { $t, checkLogin, openOpenApiDocUrl } from '@/utils'
import Header from './Header.vue'

const router = useRouter()
const getFloatingToolService = inject(floatingToolServiceKey, () => null)

const agentRef = useTemplateRef<HTMLDivElement>('agent')
const highlightRect = ref<{ top: number, left: number, width: number, height: number } | null>(null)
const highlightVisible = ref(false)
let hideTimer: ReturnType<typeof setTimeout> | null = null

function clearHideTimer() {
  if (hideTimer) {
    clearTimeout(hideTimer)
    hideTimer = null
  }
}

function handleItemEnter(event: MouseEvent) {
  clearHideTimer()
  const item = event.currentTarget as HTMLElement
  const container = agentRef.value
  if (!container)
    return
  const itemRect = item.getBoundingClientRect()
  const containerRect = container.getBoundingClientRect()
  const wasVisible = highlightVisible.value
  highlightRect.value = {
    top: itemRect.top - containerRect.top,
    left: itemRect.left - containerRect.left,
    width: itemRect.width,
    height: itemRect.height
  }
  if (!wasVisible) {
    highlightVisible.value = false
    nextTick(() => {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          highlightVisible.value = true
        })
      })
    })
  } else {
    highlightVisible.value = true
  }
}

function handleItemLeave() {
  clearHideTimer()
  hideTimer = setTimeout(() => {
    highlightVisible.value = false
    hideTimer = null
  }, 100)
}

onBeforeUnmount(() => {
  clearHideTimer()
})

function handleToDevPortalProject() {
  router.push('/agentHub/dev-portal/project')
}

function handleToDevPortalSkillOverview() {
  router.push('/agentHub/dev-portal/docs/skillOverview')
}

function handleToDevPortalMCP() {
  router.push('/agentHub/dev-portal/docs/mcpService')
}

function handleOpenValueClawChat() {
  if (!checkLogin())
    return
  getFloatingToolService()?.openValueClaw()
}

function handleToActivate() {
  router.push('/agentHub/activate')
}

const list = computed(() => [
  {
    title: $t('agentHub.dataApiTitle'),
    description: $t('agentHub.dataApiDesc'),
    footer: () => (
      <div class="flex flex-items-center gap-32px">
        <t-link theme="primary" hover="color" onClick={() => openOpenApiDocUrl()}>{$t('route.APIDocs')}</t-link>
        <t-link theme="primary" hover="color" onClick={handleToDevPortalProject}>{$t('devPortal.createKey')}</t-link>
      </div>
    )
  },
  {
    title: $t('agentHub.aiSkillTitle'),
    description: $t('agentHub.aiSkillDesc'),
    footer: () => (
      <t-link theme="primary" hover="color" onClick={handleToDevPortalSkillOverview}>{$t('agentHub.installSkill')}</t-link>
    )
  },
  {
    title: $t('agentHub.mcpTitle'),
    description: $t('agentHub.mcpDesc'),
    footer: () => (
      <div class="flex flex-items-center gap-32px">
        <t-link theme="primary" hover="color" onClick={handleToDevPortalMCP}>{$t('agentHub.viewDocs')}</t-link>
        <t-link theme="primary" hover="color" onClick={handleToDevPortalMCP}>{$t('agentHub.deployMcp')}</t-link>
      </div>
    )
  },
  {
    title: $t('agentHub.valueClawTitle'),
    description: $t('agentHub.valueClawDesc'),
    footer: () => (
      <div class="flex flex-items-center gap-32px">
        <t-link theme="primary" hover="color" onClick={handleOpenValueClawChat}>{$t('agentHub.tryNow')}</t-link>
      </div>
    )
  }
])

const appStore = useAppStore()

const hoverBackground = computed(() => Color(appStore.semanticColor.state['brand-1']['500']).alpha(0.08).string())

const { vSlideIn } = useDirectives()
</script>

<template>
  <Page safe-area-height="64">
    <Header v-slide-in :title="$t('agentHub.agentHeaderTitle')" :intro="$t('agentHub.agentHeaderIntro')" />
    <div ref="agent" v-slide-in class="mt-64px agent">
      <!--      <div -->
      <!--        v-if="highlightRect" -->
      <!--        class="highlight" -->
      <!--        :style="{ -->
      <!--          top: `${highlightRect.top}px`, -->
      <!--          left: `${highlightRect.left}px`, -->
      <!--          width: `${highlightRect.width}px`, -->
      <!--          height: `${highlightRect.height}px`, -->
      <!--          opacity: highlightVisible ? 1 : 0, -->
      <!--          background: hoverBackground, -->
      <!--        }" -->
      <!--      > -->
      <!--        <span class="highlight-corner highlight-corner&#45;&#45;tl" /> -->
      <!--        <span class="highlight-corner highlight-corner&#45;&#45;tr" /> -->
      <!--        <span class="highlight-corner highlight-corner&#45;&#45;bl" /> -->
      <!--        <span class="highlight-corner highlight-corner&#45;&#45;br" /> -->
      <!--      </div> -->
      <div
        v-for="(item, index) in list"
        :key="index"
        class="item"
        @mouseenter="handleItemEnter"
        @mouseleave="handleItemLeave"
      >
        <div class="flex-1">
          <div class="text-body-1b">
            {{ item.title }}
          </div>
          <div class="my-16px line" />
          <div class="text-body-3">
            {{ item.description }}
          </div>
        </div>
        <div class="mt-16px">
          <component :is="item.footer" />
        </div>
      </div>
    </div>
  </Page>
</template>

<style lang="less" scoped>
.agent {
  position: relative;
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px;

  .highlight {
    position: absolute;
    border: 2px solid var(--v-border-brand-1);
    pointer-events: none;
    transition:
      top 0.3s ease,
      left 0.3s ease,
      width 0.3s ease,
      height 0.3s ease,
      opacity 0.3s ease;
    box-shadow: 0 0 12px var(--v-overlay-brand-1);

    .highlight-corner {
      position: absolute;
      width: 8px;
      height: 8px;
      background-color: var(--v-border-brand-1);

      &--tl {
        top: 0;
        left: 0;
      }
      &--tr {
        top: 0;
        right: 0;
      }
      &--bl {
        bottom: 0;
        left: 0;
      }
      &--br {
        bottom: 0;
        right: 0;
      }
    }
  }

  .item {
    border: 1px solid var(--v-border-200);
    padding: 20px;
    display: flex;
    flex-direction: column;

    .line {
      width: 40px;
      height: 4px;
      background-color: var(--v-bg-brand-1);
    }
  }
}

.sm {
  .agent {
    grid-template-columns: repeat(1, 1fr);
  }
}
</style>
