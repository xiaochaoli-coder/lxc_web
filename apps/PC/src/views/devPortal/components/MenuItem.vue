<script setup lang="ts">
import type { MenuValue } from 'tdesign-vue-next'
import type { RouteRecordRaw } from 'vue-router'
import { useRoute, useRouter } from 'vue-router'
import SvgIcon from '@/components/SvgIcon'
import { translateRouteTitle } from '@/plugins/i18n'
import { useAppStore } from '@/stores/app'

interface Props {
  route: RouteRecordRaw
  mini?: boolean
  depth?: number
}

const props = withDefaults(defineProps<Props>(), {
  mini: false,
  depth: 0
})

const showIcon = computed(() => props.depth === 0 && !!props.route.meta?.icon)

const appStore = useAppStore()
const currentRoute = useRoute()
const router = useRouter()

const subPopupVisible = ref(false)

function childFullPath(child: RouteRecordRaw) {
  return child.path.startsWith('/') ? child.path : `${props.route.path}/${child.path}`.replace(/\/+/g, '/')
}

const isActive = computed(() => {
  const current = currentRoute.path
  if (props.route.children?.length) {
    return props.route.children.some(child => {
      const fullPath = childFullPath(child)
      return current === fullPath || current.startsWith(`${fullPath}/`)
    })
  }
  return current === props.route.path
})

function handleMiniSubmenuChange(path: MenuValue) {
  if (!path) return
  router.push({ path: path as string })
  subPopupVisible.value = false
}

watch(() => currentRoute.path, () => {
  subPopupVisible.value = false
})
</script>

<template>
  <!-- mini + 有子路由：点击打开浮层，在浮层内的 t-menu 中选择（避免仅依赖 hover 的 collapsed 子菜单） -->
  <li
    v-if="route?.children?.length && props.mini"
    class="t-submenu"
    :class="{ 't-is-active': isActive }"
  >
    <t-popup
      v-model:visible="subPopupVisible"
      trigger="click"
      placement="right-top"
      destroy-on-close
      :overlay-inner-style="{ padding: '4px 0', minWidth: '168px' }"
    >
      <template #default>
        <t-tooltip :content="translateRouteTitle(route.meta?.title || '')" placement="right">
          <div
            class="t-menu__item t-menu__item-spacer t-menu__item-spacer--right h-52px min-h-52px flex items-center justify-center cursor-pointer"
            :class="{ 't-is-active': isActive, 't-is-opened': subPopupVisible }"
          >
            <template v-if="showIcon">
              <SvgIcon
                :icon="route.meta!.icon"
                size="20"
                :color="appStore.semanticColor.icon['950']"
                :fixed-color="isActive"
              />
            </template>
          </div>
        </t-tooltip>
      </template>
      <template #content>
        <t-menu :model-value="currentRoute.path" width="100%" @change="handleMiniSubmenuChange">
          <MenuItem
            v-for="item in route.children"
            :key="item.path"
            :route="item"
            :mini="false"
            :depth="depth + 1"
          />
        </t-menu>
      </template>
    </t-popup>
  </li>
  <t-submenu
    v-else-if="route?.children?.length"
    :value="route.path"
    :class="depth >= 1 && 'nested-submenu'"
  >
    <template v-if="showIcon" #icon>
      <SvgIcon :icon="route.meta!.icon" size="20" :color="appStore.semanticColor.icon['950']" :fixed-color="isActive" />
    </template>
    <template #title>
      <span :class="showIcon && 'ml-8px'">{{ translateRouteTitle(route.meta?.title || '') }}</span>
    </template>

    <MenuItem
      v-for="item in route.children"
      :key="item.path"
      :mini="props.mini"
      :route="item"
      :depth="depth + 1"
    />
  </t-submenu>
  <t-tooltip
    v-else-if="props.mini"
    :content="translateRouteTitle(route.meta?.title || '')"
    placement="right"
  >
    <t-menu-item :value="route.path">
      <template v-if="showIcon" #icon>
        <SvgIcon :icon="route.meta!.icon" size="20" :color="appStore.semanticColor.icon['950']" :fixed-color="isActive" />
      </template>
    </t-menu-item>
  </t-tooltip>
  <t-menu-item v-else :value="route.path">
    <template v-if="showIcon" #icon>
      <SvgIcon :icon="route.meta!.icon" size="20" :color="appStore.semanticColor.icon['950']" :fixed-color="isActive" />
    </template>
    <span :class="showIcon && 'ml-8px'">{{ translateRouteTitle(route.meta?.title || '') }}</span>
  </t-menu-item>
</template>

<style scoped lang="less">

</style>
