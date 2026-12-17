<script setup lang="ts">
import { ConfirmDialog } from '@/components/ConfirmDialog'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'
import MenuItem from './MenuItem.vue'

const appStore = useAppStore()
const userStore = useUserStore()
const router = useRouter()
const route = useRoute()

const routes = router
  .getRoutes()
  .find(v => v.name === 'User')!
  .children
  .filter(v => v.meta?.nav)

function handleChangeMenu(path: any) {
  if (path === 'logout') {
    handleLogout()
    return
  }

  if (path === '/user/vip') {
    router.push({ path: '/vip' })
    return
  }

  router.push({ path })
}

function handleLogout() {
  const dialog = ConfirmDialog({
    type: 'warning',
    title: $t('login.logout'),
    content: $t('login.logoutConfirm'),
    onConfirm: () => {
      userStore.logout()
      dialog.destroy()
    }
  })
}
</script>

<template>
  <div class="user-menu p-t-16px">
    <t-menu :model-value="route.path" width="100%" @change="handleChangeMenu">
      <MenuItem v-for="item in routes" :key="item.path" :route="item" />
      <t-divider class="m-t-32px!" />
      <t-menu-item value="logout" class="logout">
        <template #icon>
          <v-svg-icon icon="Logout3" size="20" :color="appStore.semanticColor.icon['950']" />
        </template>
        <span>{{ $t('login.logout') }}</span>
      </t-menu-item>
    </t-menu>
  </div>
</template>

<style scoped lang="less">
.user-menu {
  :deep(.t-default-menu) {
    background-color: unset;
    .t-menu {
      padding: 0;
      &__item {
        margin-top: 0;
        // padding: 0 6px;
        display: flex;
        align-items: center;
        height: 52px;
        font-size: 16px;
        font-weight: 600;
        line-height: 24px;
        letter-spacing: 0;
        color: var(--v-text-950);

        &.logout {
          color: var(--v-text-950) !important;
          background-color: unset !important;
        }

        &.t-is-active {
          color: var(--v-text-brand-1);
          background-color: var(--v-bg-brand-1-light);
        }

        &:hover:not(.t-is-active):not(.t-is-disabled) {
          background-color: unset;
        }

        > img {
          margin-right: 8px;
        }
        > .t-fake-arrow {
          min-width: 20px;
          color: var(--v-icon-500);
        }

        > div[style] {
          display: none !important;
        }
      }
      .t-submenu {
        margin-top: 0;
        background-color: unset;
        > .t-menu__item {
          &.t-is-active {
            color: var(--v-text-950);
            background-color: unset;
          }
        }
      }
    }
  }
}
</style>
