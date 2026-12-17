import type { StorageValueType } from '@valulu/enums'
import type { NotificationInstance } from 'tdesign-vue-next'
import alertTemplate from '@valulu/alert-template'
import { api_getWarnMessage } from '@valulu/api/account'
import { StorageKeyType } from '@valulu/enums'
import { useStorage } from '@vueuse/core'
import { NotifyPlugin } from 'tdesign-vue-next'
import SvgIcon from '@/components/SvgIcon'
import { useAppStore } from '@/stores/app.ts'
import { useUserStore } from '@/stores/user.ts'
import { $t } from '@/utils'
import AlertMessageContent from './AlertMessageContent.vue'

let timer: NodeJS.Timeout

export function useAlertMessage(onAnnouncementClick: (data: any) => void) {
  const appStore = useAppStore()
  const userStore = useUserStore()

  const StorageKey = StorageKeyType.READ_ALERT_MESSAGE_LIST
  type ReadList = StorageValueType[typeof StorageKey]

  const readList = useStorage<ReadList>(StorageKeyType.READ_ALERT_MESSAGE_LIST, [])

  const notificationList = reactive<Array<{ id: string, notification: NotificationInstance }>>([])

  function start() {
    stop()
    checkAlertMessage()
    timer = setInterval(checkAlertMessage, 20 * 1000)
  }

  function stop() {
    clearInterval(timer)
  }

  const visible = ref(document.visibilityState === 'visible')

  function handleVisibilityChange() {
    visible.value = document.visibilityState === 'visible'
  }

  document.addEventListener('visibilitychange', handleVisibilityChange)

  onUnmounted(() => {
    document.removeEventListener('visibilitychange', handleVisibilityChange)
  })

  watch(
    [() => userStore.isLogin, visible],
    value => {
      if (value.every(Boolean)) {
        start()
      } else {
        stop()
        if (!userStore.isLogin) closeAll()
      }
    },
    { immediate: true }
  )

  watch(
    () => appStore.locale,
    () => renderClearAllButton()
  )

  async function audio() {
    const { userInfo } = userStore
    if (!userInfo?.userAccountConfig?.warnVoiceSwitch) return
    try {
      const audio = new Audio(new URL('@/assets/audio/bell.mp3', import.meta.url).href)
      audio.volume = userInfo.userAccountConfig.warnVoiceSize / 100
      await audio.play()
    } catch (err) {
      console.error(err)
    }
  }

  function sleep() {
    return new Promise(resolve => setTimeout(resolve, 200))
  }

  function closeAll() {
    while (notificationList.length) {
      const notify = notificationList.shift()
      if (notify) {
        readList.value.push(notify.id)
        notify.notification.close()
      }
    }
  }

  function renderTitle() {
    return (
      <div class="flex flex-items-center gap-4px">
        <SvgIcon icon="Cyborg" size="20" color={appStore.semanticColor.icon['950']} />
        <div class="text-caption-1b color-text-950">{$t('layout.AITracking')}</div>
      </div>
    )
  }

  function renderCloseIcon() {
    return <SvgIcon class="cursor-pointer" icon="Delete1" size="20" color={appStore.semanticColor.icon['950']} />
  }

  function renderContent(item: any) {
    return (
      <div>
        <AlertMessageContent
          data={item}
          onSymbolClick={onSymbolClick}
          onAnnouncementClick={onAnnouncementClick}
        />
      </div>
    )
  }

  const router = useRouter()

  function onSymbolClick(data: any) {
    router.push({
      name: 'Token',
      query: {
        keyword: data.keyword
      }
    })
  }

  function renderClearAllButton() {
    const notificationListElement = document.querySelector('.t-notification-list__show')
    if (!notificationListElement) return

    let clearAllBtn = notificationListElement.querySelector('.alert-clear-all-button') as HTMLElement
    const shouldShow = notificationList.length >= 2

    if (shouldShow) {
      if (!clearAllBtn) {
        clearAllBtn = document.createElement('div')
        clearAllBtn.className = 'alert-clear-all-button'

        clearAllBtn.style.cssText = `
          display: inline-block;
          padding: 6px 10px;
          font-size: 14px;
          font-weight: 500;
          color: var(--v-text-brand-1);
          background: var(--v-bg-brand-1-light);
          position: absolute;
          top: 0;
          right: 0;
          transform: translateY(calc(-100% - 8px));
          z-index: 100;
          cursor: pointer;
          pointer-events: auto;
          user-select: none;
          box-shadow: var(--td-shadow-2),var(--td-shadow-inset-top),var(--td-shadow-inset-right),var(--td-shadow-inset-bottom),var(--td-shadow-inset-left);
        `

        notificationListElement.insertBefore(clearAllBtn, notificationListElement.firstChild)
      }

      clearAllBtn.innerHTML = `
        <div style="display: flex; align-items: center; justify-content: center; gap: 8px; pointer-events: none;">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M19.8174 14.8347V21.948H14.9941L13.7041 20.658L12.414 21.948H4.18259V14.8347H19.8174ZM6.18259 19.948H11.5859L13.7041 17.8289L15.8232 19.948H17.8174V16.8347H6.18259V19.948Z" fill="#3D6AF2"/>
            <path d="M14.4089 6.46036C14.4087 5.13036 13.3298 4.05215 11.9997 4.05215C10.6697 4.0523 9.59177 5.13036 9.59152 6.46036V12.5736H4.47824V14.8344H19.5222V12.5736H14.4089V6.46036ZM16.4089 10.5736H21.5222V16.8344H2.47824V10.5736H7.59152V6.46036C7.59177 4.02579 9.56513 2.0523 11.9997 2.05215C14.4344 2.05215 16.4087 4.02579 16.4089 6.46036V10.5736Z" fill="#3D6AF2"/>
          </svg>
          <span>${$t('common.closeAll')}</span>
        </div>
      `

      clearAllBtn.onclick = e => {
        closeAll()
      }

      clearAllBtn.style.display = 'block'
    } else {
      if (clearAllBtn) {
        clearAllBtn.style.display = 'none'
      }
    }
  }

  async function checkAlertMessage() {
    try {
      const res = await api_getWarnMessage()
      const notificationIdList = notificationList.map(v => v.id)
      const showList = res
        .filter(v => {
          const data = JSON.parse(v.content)
          if (v.type === 100) {
            return alertTemplate.riskMessageTemplateMap.has(data.predictType)
          } else {
            return alertTemplate.alertMessageTemplateMap.has(data.messageType)
          }
        })
        .filter(v => {
          const id = `${v.type}-${v.id}`
          return !notificationIdList.includes(id) && !readList.value.includes(id)
        })
        .reverse()

      if (showList.length) await audio()

      for (const item of showList) {
        const id = `${item.type}-${item.id}`

        const notification = await NotifyPlugin('info', {
          attach: '#app',
          icon: false,
          duration: 0,
          zIndex: 100,
          placement: 'bottom-right',
          title: renderTitle,
          closeBtn: renderCloseIcon,
          content: () => renderContent(item),
          onCloseBtnClick: () => {
            const index = notificationList.findIndex(v => v.notification === notification)
            notificationList.splice(index, 1)
            readList.value.push(id)
          }
        })

        if (notificationList.length > 2) {
          readList.value.push(id)
          notificationList.shift()?.notification.close()
        }

        notificationList.push({ id, notification })

        await sleep()
      }

      renderClearAllButton()
    } catch (err) {
      console.error(err)
    }
  }
}
