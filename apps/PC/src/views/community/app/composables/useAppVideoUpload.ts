import type { UploadChangeContext, UploadFile, UploadProps } from 'tdesign-vue-next'
import { MediaType } from '@valulu/enums'
import { getPostUploadToken, uploadPostMedia } from '@/utils/oss'
import { useAppToastHook } from '../hooks/useAppToast'

interface PreviewFile {
  status: 'progress' | 'success' | 'error' | ''
  url: string
  id: number
  /** 本地 blob 预览地址，上传成功后仍用于展示首帧 */
  localUrl?: string
  poster?: string
}

interface UseAppVideoUploadOptions {
  checkLogin: () => boolean
  maxSizeMb?: number
}

export function useAppVideoUpload(options: UseAppVideoUploadOptions) {
  const maxSizeMb = options.maxSizeMb ?? 100
  const toast = useAppToastHook()
  const uploadToken = ref<any>()
  const videoFiles = ref<Array<UploadFile>>([])
  const previewFiles = ref<Array<PreviewFile>>([])

  const hasVideo = computed(() => previewFiles.value.length > 0)
  const isUploading = computed(() => previewFiles.value.some(item => item.status !== 'success'))

  function revokeLocalUrl(item?: PreviewFile) {
    if (item?.localUrl?.startsWith('blob:')) {
      URL.revokeObjectURL(item.localUrl)
    }
  }

  function captureVideoPoster(src: string): Promise<string> {
    return new Promise((resolve, reject) => {
      const video = document.createElement('video')
      video.muted = true
      video.playsInline = true
      video.setAttribute('playsinline', '')
      video.setAttribute('webkit-playsinline', '')
      video.preload = 'auto'

      const cleanup = () => {
        video.removeAttribute('src')
        video.load()
      }

      video.addEventListener('seeked', () => {
        try {
          const canvas = document.createElement('canvas')
          const width = video.videoWidth || 320
          const height = video.videoHeight || 180
          canvas.width = width
          canvas.height = height
          const ctx = canvas.getContext('2d')
          if (!ctx || !video.videoWidth) {
            cleanup()
            reject(new Error('no video frame'))
            return
          }
          ctx.drawImage(video, 0, 0, width, height)
          resolve(canvas.toDataURL('image/jpeg', 0.85))
        } catch (error) {
          reject(error)
        } finally {
          cleanup()
        }
      }, { once: true })

      video.addEventListener('loadeddata', () => {
        video.currentTime = Math.min(0.1, video.duration || 0.1)
      }, { once: true })

      video.addEventListener('error', () => {
        cleanup()
        reject(new Error('video load error'))
      }, { once: true })

      video.src = src
      video.load()
    })
  }

  function attachVideoPoster(id: number, src: string) {
    captureVideoPoster(src).then(poster => {
      const previewFile = previewFiles.value.find(item => item.id === id)
      if (previewFile) previewFile.poster = poster
    }).catch(() => {})
  }

  const videoBeforeUpload: UploadProps['beforeUpload'] = async (file: any) => {
    if (!options.checkLogin()) return false
    const isVideo = file.raw!.type.startsWith('video/')
    if (!isVideo) {
      toast.error($t('community.uploadNotSupport'))
      return false
    }
    if (file.raw!.size / 1024 / 1024 > maxSizeMb) {
      toast.error(`${$t('community.uploadedSizeLimit')}${maxSizeMb}MB!`)
      return false
    }
    if (previewFiles.value.length >= 1) {
      return false
    }
    uploadToken.value = await getPostUploadToken()
    if (!uploadToken.value) {
      toast.error($t('user.uploadFailedTryAgain'))
      return false
    }
    return true
  }

  const videoRequestMethod: UploadProps['requestMethod'] = file => {
    const curFile = (file as UploadFile)[0] ?? file as UploadFile
    const localUrl = URL.createObjectURL(curFile.raw!)
    previewFiles.value.push({
      status: curFile.status as PreviewFile['status'],
      url: localUrl,
      localUrl,
      id: curFile.lastModified
    })
    attachVideoPoster(curFile.lastModified, localUrl)
    return uploadPostMedia(uploadToken.value, curFile.raw!)
      .then(url => {
        if (!url) {
          toast.error($t('user.uploadFailedTryAgain'))
          removeVideo(curFile.lastModified)
          return { status: 'fail' as const, error: $t('user.uploadFailedTryAgain'), response: {} }
        }
        const previewFile = previewFiles.value.find(item => item.id === curFile.lastModified)
        if (previewFile) {
          previewFile.status = 'success'
          previewFile.url = url
        }
        return {
          status: 'success' as const,
          error: '',
          response: { url }
        }
      })
      .catch(() => {
        toast.error($t('user.uploadFailedTryAgain'))
        removeVideo(curFile.lastModified)
        return { status: 'fail' as const, error: $t('user.uploadFailedTryAgain'), response: {} }
      })
  }

  function handleVideoUploadChange(fileList: Array<UploadFile>, _context?: UploadChangeContext) {
    fileList.forEach(doneFile => {
      const previewFile = previewFiles.value.find(file => file.id === doneFile.lastModified)
      if (previewFile) {
        previewFile.status = doneFile.status as PreviewFile['status']
        previewFile.url = doneFile.url || previewFile.url
      }
      if (doneFile.status !== 'success') {
        toast.error($t('user.uploadFailedTryAgain'))
        removeVideo(doneFile.lastModified)
      }
    })
  }

  function removeVideo(id: number | undefined) {
    const removed = previewFiles.value.find(file => file.id === id)
    revokeLocalUrl(removed)
    previewFiles.value = previewFiles.value.filter(file => file.id !== id)
    videoFiles.value = videoFiles.value.filter(video => video.lastModified !== id)
  }

  function resetVideoUpload() {
    previewFiles.value.forEach(revokeLocalUrl)
    previewFiles.value = []
    videoFiles.value = []
  }

  return {
    mediaType: MediaType.VIDEO,
    videoFiles,
    previewFiles,
    hasVideo,
    isUploading,
    videoBeforeUpload,
    videoRequestMethod,
    handleVideoUploadChange,
    removeVideo,
    resetVideoUpload
  }
}
