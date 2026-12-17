import { router } from '@/plugins/router'

const HOME_PATH = '/pages/home/index'
const BACK_DELAY_MS = 80
const BACK_LOCK_MS = 400

let backInFlight = false

export function navigateCommunityBack(options?: { beforeBack?: () => void }) {
  if (backInFlight) return
  backInFlight = true

  options?.beforeBack?.()

  setTimeout(() => {
    const pages = getCurrentPages()
    if (pages.length <= 1) {
      uni.reLaunch({ url: HOME_PATH })
      setTimeout(() => {
        backInFlight = false
      }, BACK_LOCK_MS)
      return
    }

    uni.navigateBack({
      delta: 1,
      fail: () => {
        router.back()
      },
      complete: () => {
        setTimeout(() => {
          backInFlight = false
        }, BACK_LOCK_MS)
      }
    })
  }, BACK_DELAY_MS)
}
