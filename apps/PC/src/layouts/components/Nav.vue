<script setup lang="ts">
import type { Icon } from '@valulu/svg-library'
import type { RouteRecordRaw } from 'vue-router'
import type { MenuItemData, MenuProps } from '@/components/Menu/types'
import { LocaleType } from '@valulu/enums'
import { computed, nextTick, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Menu, MenuItem, SubMenu } from '@/components/Menu'
import SvgIcon from '@/components/SvgIcon'
import { translateRouteTitle } from '@/plugins/i18n'
import { useAppStore } from '@/stores/app'
import { openUrl } from '@/utils'

interface Props {
  mode?: MenuProps['mode']
}

const props = defineProps<Props>()

const emit = defineEmits<{
  push: [string]
}>()

const appStore = useAppStore()
const router = useRouter()

function routeToMenu(routes: RouteRecordRaw[], parentPath = ''): MenuItemData[] {
  const menuItems: MenuItemData[] = []

  routes.forEach(route => {
    if (route.meta?.nav !== true) {
      return
    }

    const currentPath = route.path.startsWith('/') ? route.path : `${parentPath}/${route.path}`.replace(/\/+/g, '/')

    const menuItem: MenuItemData = {
      index: currentPath,
      label: (route.meta?.title as string) || (route.name as string) || currentPath,
      icon: route.meta?.icon as string | undefined,
      isImg: route.meta?.isImg as boolean | undefined,
      disabled: route.meta?.disabled as boolean | undefined,
      navHot: route.meta?.navHot === true,
      navAggregate: route.meta?.navAggregate === true
    }

    if (route.children && route.children.length > 0) {
      const children = routeToMenu(route.children, currentPath)
      if (children.length > 0) {
        menuItem.children = children
      }
    }

    menuItems.push(menuItem)
  })

  return menuItems
}

const LEARN_GITBOOK_BASE_URL = 'https://valuescan-1.gitbook.io/valuescan'
const LEARN_GITBOOK_HOME_URL = LEARN_GITBOOK_BASE_URL
const LEARN_GITBOOK_LONG_INFLOW_MONITOR_URL = `${LEARN_GITBOOK_BASE_URL}/wu-yi-dong-kan-zhang-jian-kong`
const LEARN_GITBOOK_LONG_OPPORTUNITY_MONITOR_URL = `${LEARN_GITBOOK_BASE_URL}/liu-ji-hui-kan-zhang-jian-kong`
const LEARN_GITBOOK_SHORT_RISK_MONITOR_URL = `${LEARN_GITBOOK_BASE_URL}/qi-feng-xian-kan-die-jian-kong`
const LEARN_GITBOOK_MAIN_BEHAVIOR_INDICATORS_URL = `${LEARN_GITBOOK_BASE_URL}/jiu-zhu-li-xing-wei-zhi-biao`
const LEARN_GITBOOK_MAIN_KEY_PRICE_LEVEL_URL = `${LEARN_GITBOOK_BASE_URL}/ba-zhu-li-ya-li-zhi-cheng-wei-jie-du`

function navLearnMenu(): MenuItemData {
  return {
    index: 'nav-learn',
    label: 'LearnNav',
    children: [
      {
        index: 'nav-learn-featured-main-behavior',
        label: 'NavLearnFeaturedMainBehaviorIndicators',
        externalUrl: LEARN_GITBOOK_MAIN_BEHAVIOR_INDICATORS_URL
      },
      {
        index: 'nav-learn-featured-main-key-price',
        label: 'NavLearnFeaturedMainKeyPriceLevel',
        externalUrl: LEARN_GITBOOK_MAIN_KEY_PRICE_LEVEL_URL
      },
      {
        index: 'nav-learn-longInflowAlert',
        label: 'NavLearnAILongInflow',
        externalUrl: LEARN_GITBOOK_LONG_INFLOW_MONITOR_URL
      },
      {
        index: 'nav-learn-long',
        label: 'NavLearnAILong',
        externalUrl: LEARN_GITBOOK_LONG_OPPORTUNITY_MONITOR_URL
      },
      {
        index: 'nav-learn-short',
        label: 'NavLearnAIShort',
        externalUrl: LEARN_GITBOOK_SHORT_RISK_MONITOR_URL
      },
      {
        index: 'nav-learn-manual',
        label: 'OperationManual',
        externalUrl: LEARN_GITBOOK_HOME_URL
      }
    ]
  }
}

function resolveMenuExternalUrl(items: MenuItemData[], index: string): string | undefined {
  for (const item of items) {
    if (item.index === index && item.externalUrl) {
      return item.externalUrl
    }
    if (item.children?.length) {
      const url = resolveMenuExternalUrl(item.children, index)
      if (url) {
        return url
      }
    }
  }
}

const menuItems = computed(() => {
  const defaultRoute = router.options.routes.find(r => r.name === 'Default')
  const learnItem = navLearnMenu()
  if (!defaultRoute?.children?.length) {
    return [learnItem]
  }
  const baseItems = routeToMenu(defaultRoute.children)
  const appDownloadRoute = defaultRoute.children.find(child => child.name === 'appDownload')
  const appDownloadPath = appDownloadRoute
    ? appDownloadRoute.path.startsWith('/')
      ? appDownloadRoute.path
      : `/${appDownloadRoute.path}`.replace(/\/+/g, '/')
    : '/appDownload'
  const beforeAppDownload = baseItems.findIndex(item => item.index === appDownloadPath)
  if (beforeAppDownload === -1) {
    return [...baseItems, learnItem]
  }
  return [
    ...baseItems.slice(0, beforeAppDownload),
    learnItem,
    ...baseItems.slice(beforeAppDownload)
  ]
})

const route = useRoute()

const activeIndex = computed(() => route.path)
const menuDefaultActive = ref(activeIndex.value)

watch(activeIndex, val => {
  menuDefaultActive.value = val
}, { immediate: true })

async function handleSelect(index: string) {
  const externalUrl = resolveMenuExternalUrl(menuItems.value, index)
  if (externalUrl) {
    openUrl(externalUrl)
    menuDefaultActive.value = ''
    await nextTick()
    menuDefaultActive.value = activeIndex.value
    return
  }
  router.push(index)
  emit('push', index)
}

const menuIsImgMap: Record<string, Record<LocaleType, string>> = {
  vip: {
    [LocaleType.ZH_CN]: new URL('@/assets/images/layout/vip/zh-CN.png', import.meta.url).href,
    [LocaleType.ZH_TW]: new URL('@/assets/images/layout/vip/zh-TW.png', import.meta.url).href,
    [LocaleType.EN_US]: new URL('@/assets/images/layout/vip/en-US.png', import.meta.url).href,
    [LocaleType.VI_VN]: new URL('@/assets/images/layout/vip/vi-VN.png', import.meta.url).href
  }
}

const hotIconUrl = new URL('@/assets/images/layout/Hot.svg', import.meta.url).href

const learnVideoUrlByLocale: Record<LocaleType, string> = {
  [LocaleType.ZH_CN]: new URL('@/assets/video/layout/learn/zh-CN.webm', import.meta.url).href,
  [LocaleType.ZH_TW]: new URL('@/assets/video/layout/learn/zh-TW.webm', import.meta.url).href,
  [LocaleType.EN_US]: new URL('@/assets/video/layout/learn/en-US.webm', import.meta.url).href,
  [LocaleType.VI_VN]: new URL('@/assets/video/layout/learn/vi-VN.webm', import.meta.url).href
}

const learnVideoUrl = computed(() => {
  const locale = appStore.locale as LocaleType
  return learnVideoUrlByLocale[locale] ?? learnVideoUrlByLocale[LocaleType.EN_US]
})
</script>

<template>
  <div class="h-full">
    <Menu
      :mode="props.mode"
      :default-active="menuDefaultActive"
      background-color="transparent"
      text-color="var(--v-text-950)"
      active-text-color="var(--v-text-brand-1)"
      popup-border-color="var(--v-border-200)"
      popup-background-color="var(--v-bg-dialog-000)"
      @select="handleSelect"
    >
      <template v-for="item in menuItems" :key="item.index">
        <SubMenu
          v-if="item.children && item.children.length > 0"
          :class="[
            item.index === 'nav-learn' && 'sub-menu--learn',
            item.navAggregate && 'sub-menu--aggregate',
          ]"
          :index="item.index"
          :disabled="item.disabled"
          :hide-arrow="item.index === 'nav-learn'"
        >
          <template #title>
            <div class="flex flex-items-center gap-6px">
              <SvgIcon v-if="item.icon" :icon="item.icon as Icon" size="18" :color="appStore.semanticColor.icon['950']" />
              <template v-if="item.index === 'nav-learn'">
                <div class="relative mr--8px inline-block shrink-0">
                  <video
                    :key="appStore.locale"
                    class="block h-52px w-auto object-contain pointer-events-none"
                    :src="learnVideoUrl"
                    autoplay
                    loop
                    muted
                    playsinline
                    aria-hidden="true"
                    draggable="false"
                  />
                </div>
              </template>
              <template v-else>
                <span class="inline-flex flex-items-center">
                  {{ translateRouteTitle(item.label) }}
                  <img
                    v-if="item.navHot"
                    class="w-20px h-20px"
                    :src="hotIconUrl"
                    alt=""
                    draggable="false"
                  >
                </span>
              </template>
            </div>
          </template>
          <template v-if="item.navAggregate">
            <div class="aggregate-menu-groups">
              <div v-for="group in item.children" :key="group.index">
                <div class="aggregate-menu-group__title">
                  {{ translateRouteTitle(group.label) }}
                </div>
                <template v-for="child in group.children" :key="child.index">
                  <MenuItem :index="child.index" :disabled="child.disabled" background-color="transparent">
                    <div class="flex flex-items-center gap-8px">
                      <SvgIcon v-if="child.icon" :icon="child.icon as Icon" size="18" :color="appStore.semanticColor.icon['950']" />
                      {{ translateRouteTitle(child.label) }}
                    </div>
                  </MenuItem>
                </template>
              </div>
            </div>
          </template>
          <template v-else>
            <template v-for="child in item.children" :key="child.index">
              <MenuItem :index="child.index" :disabled="child.disabled" :background-color="activeIndex === child.index ? 'transparent' : 'transparent'">
                <div class="flex flex-items-center gap-6px">
                  <template v-if="child.isImg">
                    <img
                      class="image"
                      :src="menuIsImgMap[child.label][appStore.locale]"
                      alt=""
                      draggable="false"
                    >
                  </template>
                  <template v-else>
                    <SvgIcon v-if="child.icon" :icon="child.icon as Icon" size="18" :color="appStore.semanticColor.icon['950']" />
                    {{ translateRouteTitle(child.label) }}
                  </template>
                </div>
              </MenuItem>
            </template>
          </template>
        </SubMenu>
        <MenuItem v-else :index="item.index" :disabled="item.disabled">
          <div class="flex flex-items-center gap-6px">
            <template v-if="item.isImg">
              <img
                class="image"
                :src="menuIsImgMap[item.label][appStore.locale]"
                alt=""
                draggable="false"
              >
            </template>
            <template v-else>
              <SvgIcon v-if="item.icon" :icon="item.icon as Icon" size="18" :color="appStore.semanticColor.icon['950']" />
              {{ translateRouteTitle(item.label) }}
              <img
                v-if="item.navHot"
                class="w-20px h-20px ml--6px"
                :src="hotIconUrl"
                alt=""
                draggable="false"
              >
            </template>
          </div>
        </MenuItem>
      </template>
    </Menu>
  </div>
</template>

<style lang="less" scoped>
@import '@valulu/style/mixins.less';

.learn-nav-learn-popover {
  position: absolute;
  top: calc(100% - 2px);
  left: 50%;
  z-index: 1100;
  padding: 4px 8px;
  white-space: nowrap;
  color: var(--v-text-000);
  pointer-events: none;
  background: var(--v-bg-600);
  box-shadow: var(--td-shadow-3);
  border: 1px solid var(--v-border-200);
  transform: translateX(-50%);
  .text-caption-3();
}

.aggregate-menu-group {
  min-width: 188px;
}

.aggregate-menu-group__title {
  padding: 8px 6px 4px;
  color: var(--v-text-500);
  user-select: none;
  .text-caption-2();
}

:deep(.sub-menu--aggregate .sub-menu-popup.is-horizontal) {
  padding: 16px;
  background-color: var(--v-bg-dialog-000);
  border-radius: 4px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
}

:deep(.sub-menu--aggregate .sub-menu-popup.is-horizontal .menu-item) {
  font-weight: 600;
  .text-caption-1b();
}

.aggregate-menu-groups {
  display: flex;
  gap: 20px; // 路由浮窗间距：【资金数据】和【链上数据】
  align-items: flex-start;
}
</style>
