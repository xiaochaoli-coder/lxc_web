<script setup lang="ts">
import { initPointStayTaskRunnerOnce } from '@/hooks/usePointStayTaskRunner'
import { useAnalyticsPageTrackingStore } from '@/stores/analyticsPageTracking'
import { analytics } from '@/utils/analytics'
import UpdateUtils from '@/utils/upgrade'

const hasUpdate = ref(false)

provide('hasUpdate', hasUpdate)

initPointStayTaskRunnerOnce()

const flexGapSupportedWebViewVersion = '84.0.0'

function compareVersions(currentVersion: string, minimumVersion: string) {
  const currentVersionParts = currentVersion.split('.').map(Number)
  const minimumVersionParts = minimumVersion.split('.').map(Number)

  for (let index = 0; index < Math.max(currentVersionParts.length, minimumVersionParts.length); index++) {
    const difference = (currentVersionParts[index] ?? 0) - (minimumVersionParts[index] ?? 0)
    if (difference !== 0)
      return difference
  }

  return 0
}

function openWebViewSettings() {
  try {
    const activity = plus.android.runtimeMainActivity()
    const Intent = plus.android.importClass('android.content.Intent')
    const intent = new Intent('android.settings.WEBVIEW_SETTINGS')

    activity.startActivity(intent)
  } catch {}
}

function checkAndroidWebViewVersion() {
  // #ifdef APP-PLUS
  const systemInfo = uni.getSystemInfoSync() as UniApp.GetSystemInfoResult & { browserVersion?: string }
  const browserVersion = systemInfo.browserVersion

  if (systemInfo.platform !== 'android')
    return

  if (!browserVersion)
    return

  const comparisonResult = compareVersions(browserVersion, flexGapSupportedWebViewVersion)

  if (comparisonResult >= 0)
    return

  uni.showModal({
    title: $t('common.systemVersionTooLow'),
    content: $t('common.systemVersionTooLowTip'),
    cancelText: $t('common.cancel'),
    confirmText: $t('common.goUpgrade'),
    success: ({ confirm }) => {
      if (confirm)
        openWebViewSettings()
    }
  })
  // #endif
}

onLaunch(async () => {
  // #ifdef APP-PLUS
  plus.screen.lockOrientation('portrait-primary')
  checkAndroidWebViewVersion()

  try {
    const hasNewVersion = await UpdateUtils.checkUpgrade()
    hasUpdate.value = hasNewVersion
  } catch (error) {}
  // #endif
})

const analyticsPageTrackingStore = useAnalyticsPageTrackingStore()

onShow(() => {
  // console.log('App Show')
  analytics.track('app_show')
})

onHide(() => {
  // console.log('App Hide')
  analyticsPageTrackingStore.routerTracker.trackEnd()
  analytics.flush().then()
})
</script>

<style></style>
