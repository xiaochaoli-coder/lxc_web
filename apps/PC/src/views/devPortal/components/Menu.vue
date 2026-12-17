<script lang="ts" setup>
import type { MenuValue } from 'tdesign-vue-next'
import type { RouteRecordRaw } from 'vue-router'
import { openOpenApiDocUrl } from '@/utils'
import MenuItem from './MenuItem.vue'

interface Props {
  mini: boolean
  devType: 'openApi' | 'valueClaw'
}

const props = withDefaults(defineProps<Props>(), {
  mini: false
})

const EXTRA_API_DOCS = '_extra_api_docs'

const router = useRouter()
const routes = computed(() => {
  const devPortalRoutes = [...router.getRoutes().find(v => v.name === 'DevPortal')!.children!]
  return devPortalRoutes.map(route => {
    if (route.name !== 'Docs')
      return route
    return {
      ...route,
      children: [
        ...(route.children || [])
      ]
    }
  })
})

const showRoutes = computed(() => {
  if (props.devType === 'valueClaw') {
    return routes.value.filter(route => ['DevPortalHome', 'Docs'].includes(route.name as string))
  }
  return [...routes.value.filter(route => route.name !== 'Docs'), {
    path: EXTRA_API_DOCS,
    meta: { title: 'APIDocs', nav: false, icon: 'HandHeld' }
  }] as RouteRecordRaw[]
})

const route = useRoute()

function handleChangeMenu(path: MenuValue) {
  if (!path) return
  const pathStr = path as string
  if (pathStr === EXTRA_API_DOCS) {
    openOpenApiDocUrl('接口文档总览.html')
    return
  }
  router.push({ path: pathStr })
}
</script>

<template>
  <div class="menu">
    <t-menu :model-value="route.path" :collapsed="props.mini" width="100%" @change="handleChangeMenu">
      <MenuItem v-for="item in showRoutes" :key="item.path" :mini="props.mini" :route="item" />
    </t-menu>
  </div>
</template>

<style lang="less" scoped>
.menu {
  height: 100%;

  :deep(.t-default-menu) {
    height: 100%;
  }

  :deep(.t-default-menu__inner .t-menu) {
    padding: 0;
    list-style: none;
  }

  :deep(.t-menu li),
  :deep(.t-submenu__children) {
    list-style: none;
  }

  :deep(li.t-submenu::marker),
  :deep(li.t-menu__item::marker) {
    display: none;
    content: none;
  }

  :deep(.t-default-menu .t-menu__item.t-is-active:not(.t-is-opened)) {
    background-color: var(--v-bg-50);
  }

  :deep(.t-menu__item) {
    height: 52px;
  }

  :deep(.t-submenu .t-menu__item) {
    height: 44px;
  }

  // 子目录下的非叶子节点（如 Skill 概览），展开/收起/激活时与叶子节点统一较浅文字色
  :deep(li.nested-submenu > .t-menu__item),
  :deep(li.nested-submenu > .t-menu__item .t-menu__content) {
    color: var(--v-text-600);

    &.t-is-opened,
    &.t-is-active,
    &.t-is-opened.t-is-active,
    &:hover:not(.t-is-disabled) {
      color: var(--v-text-600);
    }
  }

  :deep(li.nested-submenu.t-is-active > .t-menu__item),
  :deep(li.nested-submenu.t-is-opened > .t-menu__item),
  :deep(li.nested-submenu.t-is-active > .t-menu__item .t-menu__content),
  :deep(li.nested-submenu.t-is-opened > .t-menu__item .t-menu__content) {
    color: var(--v-text-600);
  }
}
</style>
