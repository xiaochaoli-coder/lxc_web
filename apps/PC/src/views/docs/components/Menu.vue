<script lang="ts" setup>
import type { MenuValue } from 'tdesign-vue-next'
import type { RouteRecordRaw } from 'vue-router'
import { openOpenApiDocUrl } from '@/utils'
import MenuItem from '@/views/devPortal/components/MenuItem.vue'

interface Props {
  mini: boolean
}

const props = withDefaults(defineProps<Props>(), {
  mini: false
})

const router = useRouter()
const routes = [...router.getRoutes().find(v => v.name === 'Docs')!.children]
const EXTRA_API_DOCS = '_extra_api_docs'
const extraRoutes: Array<RouteRecordRaw> = [
  {
    path: EXTRA_API_DOCS,
    meta: { title: 'APIDocs', nav: false, icon: 'HandHeld' }
  } as RouteRecordRaw
]

const route = useRoute()

function handleChangeMenu(path: MenuValue) {
  if (!path || String(path).startsWith('_extra_')) return
  router.push({ path: path as string })
}

function handleExtra(data: RouteRecordRaw) {
  if (data.meta?.title === 'APIDocs') {
    openOpenApiDocUrl()
  }
}
</script>

<template>
  <div class="menu">
    <t-menu :model-value="route.path" width="100%" @change="handleChangeMenu">
      <MenuItem v-for="item in routes" :key="item.path" :mini="props.mini" :route="item" />
      <MenuItem
        v-for="item in extraRoutes" :key="item.meta?.title ?? item.path" :mini="props.mini" :route="item"
        @click="handleExtra(item)"
      />
    </t-menu>
  </div>
</template>

<style lang="less" scoped>
.menu {
  :deep(.t-default-menu__inner .t-menu) {
    padding: 0;
  }

  :deep(.t-default-menu .t-menu__item.t-is-active:not(.t-is-opened)) {
    background-color: var(--v-bg-50);
  }

  :deep(.t-menu__item) {
    height: 52px;
  }
}
</style>
