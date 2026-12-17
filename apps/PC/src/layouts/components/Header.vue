<script setup lang="tsx">
import type { DropdownOption } from 'tdesign-vue-next'
import { UserRole } from '@valulu/enums'
import DarkButton from '@/components/DarkButton'
import LocaleDropdown from '@/components/LocaleDropdown'
import Page from '@/components/Page'
import { NativeSvgIcon, SvgIcon } from '@/components/SvgIcon/index'
import { translateRouteTitle } from '@/plugins/i18n'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user.ts'
import { $t } from '@/utils'
import Nav from './Nav.vue'
import NotificationIcon from './NotificationIcon.vue'
import SearchIcon from './SearchIcon.vue'

const emit = defineEmits<{
  openDrawer: []
}>()

const appStore = useAppStore()
const userStore = useUserStore()

const router = useRouter()

function handleHome() {
  router.push({ name: 'Home' })
}

function handleWatchlist() {
  router.push({ name: 'Watchlist' })
}

function handleLogin() {
  router.push({ name: 'Login' })
}

function handleUser() {
  router.push({ name: 'User' })
}

const SettingManagerDialog = defineAsyncComponent(() => import('./SettingManagerDialog.vue'))
const settingManagerDialogRef = useTemplateRef<InstanceType<typeof SettingManagerDialog>>('settingManagerDialog')

function handleSetting() {
  settingManagerDialogRef.value?.open()
}

function handleOpenDrawer() {
  emit('openDrawer')
}

const userRoutes = computed(() => {
  const _locale = appStore.locale
  return router
    .getRoutes()
    .find(v => v.name === 'User')!
    .children
    .filter(v => v.meta?.nav)
    .map(v => ({
      content: translateRouteTitle(v.meta?.title),
      value: v.path,
      prefixIcon: () => <SvgIcon icon={v.meta!.icon!} color={appStore.semanticColor.icon['950']} />
    }))
})

function handleUserMenu(item: DropdownOption) {
  router.push({ path: item.value as string })
}

const overlayStyle = {
  padding: 0,
  wordBreak: 'break-word'
}
</script>

<template>
  <Page class="w-100%" max-width="unset" safe-area-height="0">
    <template #default="{ size }">
      <div class="header">
        <div class="flex flex-items-center gap-16px">
          <div class="flex flex-items-center cursor-pointer" @click="handleHome">
            <SvgIcon width="36" icon="Valulu" />
            <div class="w-full max-w-153px line-height-0 flex items-center">
              <div class="w-full max-w-6px" />
              <div class="w-full max-w-147px">
                <SvgIcon width="100%" icon="ValueScan" :color="appStore.semanticColor.text['950']" />
              </div>
            </div>
          </div>
        </div>

        <Nav v-if="['xl', 'lg', 'md'].includes(size)" class="flex-1" />

        <div>
          <div class="flex flex-items-center gap-20px">
            <div class="flex flex-items-center gap-12px">
              <SearchIcon :overlay-style="overlayStyle" />
              <template v-if="['xl', 'lg'].includes(size)">
                <DarkButton>
                  <template #default="{ isDark, toggleTheme }">
                    <t-button shape="circle" variant="text" @click="toggleTheme">
                      <SvgIcon size="24" :icon="isDark ? 'AngledMoon' : 'Brightness4'" :color="appStore.semanticColor.icon['950']" :fixed-color="false" />
                    </t-button>
                  </template>
                </DarkButton>
                <LocaleDropdown>
                  <t-button shape="circle" variant="text">
                    <SvgIcon size="24" icon="Web" :color="appStore.semanticColor.icon['950']" :fixed-color="false" />
                  </t-button>
                </LocaleDropdown>
              </template>
              <template v-if="userStore.isLogin">
                <!--                <t-button shape="circle" variant="text"> -->
                <!--                  <SvgIcon size="24" icon="InvestingAndBanking" :color="appStore.semanticColor.icon['950']" :fixed-color="false" /> -->
                <!--                </t-button> -->
                <NotificationIcon :overlay-style="overlayStyle" />
              </template>
              <!--              <appDownload /> -->
              <t-button
                v-if="userStore.userRole === UserRole.VIP"
                id="settingManager"
                shape="circle"
                variant="text"
                @click="handleSetting"
              >
                <img src="@/assets/images/common/setting-active.png" alt="">
              </t-button>
              <t-button v-if="!['xl', 'lg'].includes(size)" shape="circle" variant="text" @click="handleOpenDrawer">
                <SvgIcon size="24" icon="HamburgerMenu1" :color="appStore.semanticColor.icon['950']" :fixed-color="false" />
              </t-button>
            </div>
            <template v-if="userStore.isLogin">
              <t-button v-if="['xl', 'lg'].includes(size)" theme="default" variant="outline" @click="handleWatchlist">
                <NativeSvgIcon size="24" icon="StarSLine" />
                {{ $t('route.Watchlist') }}
              </t-button>
              <t-dropdown :options="userRoutes" :max-column-width="120" @click="handleUserMenu">
                <v-avatar class="cursor-pointer" shape="round" :image="userStore.userInfo?.icon" size="36" @click="handleUser" />
              </t-dropdown>
            </template>
            <t-button v-else @click="handleLogin">
              {{ $t('login.login') }}
            </t-button>
          </div>
        </div>
      </div>
      <SettingManagerDialog ref="settingManagerDialog" />
    </template>
  </Page>
</template>

<style scoped lang="less">
.header {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;

  :deep(.page) {
    .container {
      padding-top: 0;
      padding-bottom: 0;
    }
  }
}
</style>
