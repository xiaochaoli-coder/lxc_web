<script setup lang="ts">
import type { ToggleButtonOption } from '@/components/ToggleButton'
import { useWindowSize, watchDebounced } from '@vueuse/core'
import DarkButton from '@/components/DarkButton'
import LocaleDropdown from '@/components/LocaleDropdown'
import ScrollView from '@/components/ScrollView'
import SvgIcon, { NativeSvgIcon } from '@/components/SvgIcon'
import ToggleButton from '@/components/ToggleButton'
import { useAppStore } from '@/stores/app.ts'
import { $t } from '@/utils'
import Nav from './Nav.vue'

const visible = ref(false)

function open() {
  visible.value = true
}

function close() {
  visible.value = false
}

const { width } = useWindowSize()
watchDebounced(width, close, { debounce: 300 })

const router = useRouter()

function handleHome() {
  router.push({ name: 'Home' })
  close()
}

function handleWatchlist() {
  router.push({ name: 'Watchlist' })
  close()
}

const route = useRoute()

watch(route, close, { deep: true })

const options = computed<Array<ToggleButtonOption>>(() => [
  {
    icon: 'AngledMoon',
    value: Number(true)
  },
  {
    icon: 'Brightness4',
    value: Number(false)
  }
])

const appStore = useAppStore()

defineExpose({
  open,
  close
})
</script>

<template>
  <div class="drawer">
    <t-drawer
      v-model:visible="visible"
      destroy-on-close
      size="480px"
      :footer="false"
      :header="false"
    >
      <div class="header">
        <div class="flex flex-items-center cursor-pointer gap-6px" @click="handleHome">
          <SvgIcon width="24" icon="Valulu" />
          <SvgIcon width="147" icon="ValueScan" :color="appStore.semanticColor.text['950']" />
        </div>
        <SvgIcon width="20" icon="Delete1" :color="appStore.semanticColor.icon['950']" @click="close" />
      </div>
      <ScrollView>
        <div class="py-14px px-10px nav">
          <Nav mode="vertical" @push="close" />
        </div>
        <div class="py-24px px-20px">
          <div class="extra hoverable cursor-pointer" :class="route.name === 'Watchlist' && 'highlight'">
            <div class="flex flex-items-center gap-4px" @click="handleWatchlist">
              <NativeSvgIcon size="24" icon="StarSLine" />
              {{ $t('route.Watchlist') }}
            </div>
          </div>
          <div class="extra">
            <div class="flex flex-items-center gap-4px">
              <NativeSvgIcon size="24" icon="Web" />
              {{ $t('my.lang') }}
            </div>
            <LocaleDropdown />
          </div>
          <div class="extra">
            <div class="flex flex-items-center gap-4px">
              <NativeSvgIcon size="24" :icon="appStore.isDark ? 'AngledMoon' : 'Brightness4'" />
              {{ $t('my.theme') }}
            </div>
            <DarkButton>
              <ToggleButton
                :model-value="Number(appStore.isDark)"
                :options="options"
                size="small"
              />
            </DarkButton>
          </div>
        </div>
      </ScrollView>
    </t-drawer>
  </div>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.less';

.drawer {
  :deep(.t-drawer__body) {
    padding: 0;
  }

  .header {
    height: 64px;
    padding: 0 20px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-bottom: 2px solid var(--v-border-50);
  }

  .scroll-view {
    max-height: calc(100vh - 64px);
  }

  .nav {
    border-bottom: 2px solid var(--v-border-50);
  }

  .extra {
    margin-top: 24px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    color: var(--v-text-950);
    .text-body-3();
    transition: color 0.3s ease;
    position: relative;

    &:first-child {
      margin-top: 0;
    }

    &.highlight,
    &.hoverable:hover {
      color: var(--v-text-brand-1);
    }

    .dark-button {
      position: absolute;
      right: 0;
    }
  }
}
</style>
