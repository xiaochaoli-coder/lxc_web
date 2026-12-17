<script setup lang="tsx">
import type { MenuItem } from '@/components/Menu'
import type Upgrade from '@/components/Upgrade'
import { LocaleType } from '@valulu/enums'
import Menu from '@/components/Menu'
import { UniView } from '@/components/TsxHelper'
import { useWotToast } from '@/hooks/useWotMessage'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'
import { $t, getAppVersion } from '@/utils'
import UpdateUtils from '@/utils/upgrade'
import LocalePicker from './LocalePicker.vue'
import Logout from './Logout.vue'
import SwitchTheme from './SwitchTheme.vue'
import SwitchVoice from './SwitchVoice.vue'

const appStore = useAppStore()
const userStore = useUserStore()
const toast = useWotToast()

const upgradeCom = inject<Ref<InstanceType<typeof Upgrade>>>('upgradeCom')
const appVersion = ref('')
const isNewVersion = ref(false)

const versionText = computed(() => {
  // #ifdef APP-PLUS
  if (isNewVersion.value) {
    return $t('upgrade.canUpdate')
  }
  // #endif
  return appVersion.value ? `V${appVersion.value}` : ''
})

async function checkUpgrade() {
  // #ifdef H5
  toast.show({ iconName: 'success', msg: $t('my.latestVersion') })
  // #endif

  // #ifdef APP-PLUS
  try {
    const hasNewVersion = await UpdateUtils.checkUpgrade()
    if (hasNewVersion) {
      upgradeCom?.value?.open()
    } else {
      toast.show({ iconName: 'success', msg: $t('my.latestVersion') })
    }
  } catch (error) {
    toast.show({ iconName: 'error', msg: error as string })
  }
  // #endif
}

const menus = computed<MenuItem[]>(() => [
  {
    title: $t('vip.orderCenter'),
    icon: 'HandHeld',
    link: '/pages/vip/order'
  },
  {
    title: $t('route.ReferralFriends'),
    icon: 'Invitation',
    isShow: () => userStore.isLogin,
    link: '/pages/invite/index'
  },
  {
    title: $t('route.Benefits'),
    icon: 'Diamond2',
    isShow: () => userStore.isLogin,
    link: '/pages/benefits/index'
  },
  {
    title: $t('my.alertSettings'),
    icon: 'Setting',
    isShow: () => userStore.isLogin,
    link: '/pages/alertSettings/index'
  },
  {
    title: $t('route.TradeAPI'),
    icon: 'Api',
    isShow: () => userStore.isLogin,
    link: '/pages/tradeAPI/index'
  },
  {
    title: $t('my.voice'),
    icon: 'Sound',
    isShow: () => !!userStore.userInfo?.userAccountConfig,
    switch: SwitchVoice
  },
  {
    title: $t('my.theme'),
    icon: 'Theme',
    switch: SwitchTheme
  },
  {
    title: $t('my.update'),
    icon: 'UpdateTray',
    rightText: <UniView class={['text-caption-1', isNewVersion.value && 'color-text-brand-1']}>{versionText.value}</UniView>,
    onClick: checkUpgrade
  },
  {
    title: $t('my.about'),
    icon: 'InformationCircle',
    link: '/pages/about/index'
  },
  {
    title: $t('my.lang'),
    icon: 'Web',
    popup: LocalePicker,
    rightText: (function () {
      switch (appStore.locale) {
        case LocaleType.ZH_CN:
          return '简体中文'
        case LocaleType.ZH_TW:
          return '繁體中文'
        case LocaleType.EN_US:
          return 'English'
        case LocaleType.VI_VN:
          return 'Tiếng Việt'
        default:
          return appStore.locale
      }
    })()
  },
  {
    title: $t('my.logout'),
    icon: 'Logout3',
    hasLogin: true,
    popup: Logout
  }
])

onMounted(async () => {
  try {
    isNewVersion.value = await UpdateUtils.checkUpgrade()
    appVersion.value = await getAppVersion()
  } catch (error) {
    appVersion.value = ''
  }
})
</script>

<template>
  <Menu :data="menus" />
</template>

<style scoped lang="scss"></style>
