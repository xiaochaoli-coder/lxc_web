<script setup lang="ts">
import Page from '@/components/Page'
import SvgIcon from '@/components/SvgIcon'
import { FadeTransition } from '@/components/Transition'
import { useAppStore } from '@/stores/app.ts'
import { $t } from '@/utils'
import Menu from './components/Menu.vue'
import { consumeDevPortalEntryReferrer } from './devPortalReferrer'

const appStore = useAppStore()
const route = useRoute()
const router = useRouter()
const devType = ref<'openApi' | 'valueClaw'>('valueClaw')
const suggestionDialogRef = useTemplateRef<any>('suggestionDialogRef')
function resolveDevTypeFromReferrer(fromPath: string) {
  if (fromPath.includes('/value-claw-credit')) return 'valueClaw'
  if (fromPath.includes('/open-api')) return 'openApi'
  return null
}

function initDevTypeFromReferrer(fromPath: string) {
  if (route.path.includes('/agentHub/dev-portal/docs')) {
    devType.value = 'valueClaw'
    return
  }
  const resolved = resolveDevTypeFromReferrer(fromPath)
  if (resolved)
    devType.value = resolved
}

function applyDevTypeFromNavigation() {
  const fromPath = consumeDevPortalEntryReferrer()
  if (fromPath)
    initDevTypeFromReferrer(fromPath)
}

onMounted(() => {
  applyDevTypeFromNavigation()
})

onBeforeRouteUpdate(() => {
  applyDevTypeFromNavigation()
})

watch(() => devType.value, () => {
  if (route.path.includes('/agentHub/dev-portal/docs')) return
  router.push('/agentHub/dev-portal/home')
})

function handleClickBuy() {
  router.push('/open-api')
}
function handleClickContactSupport() {
  suggestionDialogRef.value.open()
}
</script>

<template>
  <Page safe-area-height="0" safe-area-width="0">
    <template #default="{ size }">
      <div class="nav-tab w-full flex items-center ml-20px gap-6px">
        <div
          class="nav-tab-item flex-1 min-w-0 text-center text-body-2b color-text-500"
          :class="{ active: devType === 'valueClaw' }" @click="devType = 'valueClaw'"
        >
          {{ $t('devPortal.valueClaw') }}
        </div>
        <div
          class="nav-tab-item flex-1 min-w-0 text-center text-body-2b color-text-500"
          :class="{ active: devType === 'openApi' }" @click="devType = 'openApi'"
        >
          {{ $t('devPortal.openApi') }}
        </div>
      </div>
      <div v-if="devType === 'openApi'" class="px-20px">
        <t-alert theme="warning" close-btn>
          <template #icon>
            <div class="w-20px h-20px mr-8px" />
          </template>
          <template #message>
            <div class="flex flex-items-center gap-8px">
              <SvgIcon
                class="line-height-0"
                icon="WarningTriangle"
                size="20"
                :color="appStore.semanticColor.state.warning['500']"
                :fixed-color="false"
              />
              <i18n-t keypath="devPortal.trialCreditsBanner" tag="span" class="text-caption-1b">
                <template #supportLink>
                  <t-link hover="color" theme="primary" target="_blank" @click.stop="handleClickContactSupport">
                    {{ $t('devPortal.contactSupport') }}
                  </t-link>
                </template>
              </i18n-t>
            </div>
          </template>
        </t-alert>
      </div>
      <div class="dev-portal">
        <div class="h-full flex flex-col items-center">
          <div class="nav flex-1 min-w-0">
            <Menu class="px-20px" :mini="['xs', 'sm'].includes(size)" :dev-type="devType" />
          </div>
        </div>
        <div class="flex-1 min-w-0">
          <div class="content-wrapper p-20px h-full max-w-full">
            <router-view v-slot="{ Component }">
              <FadeTransition>
                <component :is="Component" :dev-type="devType" @open-suggestion-dialog="handleClickContactSupport" />
              </FadeTransition>
            </router-view>
          </div>
        </div>
      </div>
      <v-suggestion-dialog ref="suggestionDialogRef" />
    </template>
  </Page>
</template>

<style scoped lang="less">
@import '@/styles/mixin.less';
.nav-tab {
  width: 400px;
  margin: 20px;
  .nav-tab-item {
    height: 50px;
    border: 1px solid var(--v-border-200);
    padding: 4px;
    display: flex;
    align-items: center;
    justify-content: center;
    white-space: nowrap;
    cursor: pointer;
    transition: all 0.3s ease;
    &:hover {
      border-color: var(--v-bg-brand-1);
      color: var(--v-text-brand-1);
    }
    &.active {
      background-color: var(--v-bg-brand-1);
      color: var(--v-neutral-0);
    }
  }
}
.dev-portal {
  margin: 0 auto;
  display: flex;
  height: calc(100vh - 64px);
  .nav {
    margin: 20px 0 20px 20px;
    width: 340px;
    border: 1px solid var(--v-border-200);
    padding: 20px 0;
    flex-shrink: 0;
    align-self: stretch;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    transition: width 0.3s ease;

    .select {
      flex-shrink: 0;
      margin: 0 20px;
    }

    .menu {
      flex: 1;
      min-height: 0;
      margin-top: 12px;
      overflow-x: hidden;
      overflow-y: auto;
      transition: margin-top 0.3s ease;
      .scrollbar();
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
  .dev-portal {
    .nav {
      width: 92px;

      .menu {
        margin-top: 0;
      }
    }
  }
}
</style>
