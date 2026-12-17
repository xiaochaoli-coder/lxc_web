import { defineStore } from 'pinia'
import { analytics, getDuration } from '@/utils/analytics'

export const useAnalyticsPageTrackingStore = defineStore('analyticsPageTracking', () => {
  interface Properties {
    urlPath: string
    title: string
  }

  class RouterTracker {
    time = 0
    perUrlPath = ''
    enableLog = false

    track(properties: Properties) {
      if (properties.urlPath === this.perUrlPath) return
      this.trackEnd()
      if (this.enableLog) {
        // eslint-disable-next-line no-console
        console.log('app_page_show', {
          url_path: properties.urlPath,
          title: properties.title
        })
      }
      analytics.track('app_page_show', {
        url_path: properties.urlPath,
        title: properties.title
      })
      this.time = Date.now()
      this.perUrlPath = properties.urlPath
    }

    trackEnd() {
      if (this.perUrlPath) {
        if (this.enableLog) {
          // eslint-disable-next-line no-console
          console.log('app_page_hide', {
            url_path: this.perUrlPath,
            duration: getDuration(this.time)
          })
        }
        analytics.track('app_page_hide', {
          url_path: this.perUrlPath,
          duration: getDuration(this.time)
        })
        this.time = 0
        this.perUrlPath = ''
      }
    }
  }

  const routerTracker = new RouterTracker()

  function trackChildrenPage(path: string = '') {
    return function ({ name, title }: { name: string, title: string }) {
      routerTracker.track({
        urlPath: `${path}/${name}`,
        title
      })
    }
  }

  return {
    routerTracker,
    trackChildrenPage
  }
})
