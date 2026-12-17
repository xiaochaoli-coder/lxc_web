import type { UploadChangeContext, UploadFile, UploadProps } from 'tdesign-vue-next'
import { MediaType } from '@valulu/enums'
import { computed, ref } from 'vue'
import { getPostUploadToken, uploadPostMedia } from '@/utils/oss'
import { useAppToastHook } from '../hooks/useAppToast'

type UploadStatus = 'progress' | 'success' | 'error' | ''

export interface FeedbackMediaPreviewFile {
  status: UploadStatus
  url: string
  id: number
  localUrl?: string
  poster?: string
}

interface UseAppFeedbackMediaUploadOptions {
  checkLogin: () => boolean
  maxImageCount?: number
  maxImageSizeMb?: number
  maxVideoSizeMb?: number
}

function getCurrentUploadFile(file: unknown) {
  if (Array.isArray(file)) {
    return file[0] as UploadFile
  }
  return file as UploadFile
}

export function useAppFeedbackMediaUpload(options: UseAppFeedbackMediaUploadOptions) {
  const toast = useAppToastHook()
  const maxImageCount = options.maxImageCount ?? 4
  const maxImageSizeMb = options.maxImageSizeMb ?? 3
  const maxVideoSizeMb = options.maxVideoSizeMb ?? 100

  const uploadType = ref<MediaType>(MediaType.IMAGE)
  const uploadToken = ref<any>()
  const imgFiles = ref<Array<UploadFile>>([])
  const videoFiles = ref<Array<UploadFile>>([])
  const previewFiles = ref<Array<FeedbackMediaPreviewFile>>([])

  const isVideoMode = computed(() => uploadType.value === MediaType.VIDEO)
  const hasVideo = computed(() => isVideoMode.value && previewFiles.value.length > 0)
  const hasImages = computed(() => !isVideoMode.value && previewFiles.value.length > 0)
  const isUploading = computed(() => previewFiles.value.some(item => item.status !== 'success'))

  const imgUploadDisabled = computed(() => {
    return (isVideoMode.value && previewFiles.value.length > 0)
      || (!isVideoMode.value && previewFiles.value.length >= maxImageCount)
  })

  const videoUploadDisabled = computed(() => {
    return (!isVideoMode.value && previewFiles.value.length > 0)
      || (isVideoMode.value && previewFiles.value.length >= 1)
  })

  function revokeLocalUrl(item?: FeedbackMediaPreviewFile) {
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

  async function canUploadImage(file: File) {
    if (!options.checkLogin()) return false
    if (imgUploadDisabled.value) return false
    uploadType.value = MediaType.IMAGE
    const isImage = ['image/gif', 'image/png', 'image/jpeg', 'image/jpg'].includes(file.type)
    if (!isImage) {
      toast.error($t('community.uploadNotSupport'))
      return false
    }
    if (file.size / 1024 / 1024 > maxImageSizeMb) {
      toast.error($t('community.pictureMaxSizeWarn'))
      return false
    }
    uploadToken.value = await getPostUploadToken()
    if (!uploadToken.value) {
      toast.error($t('user.uploadFailedTryAgain'))
      return false
    }
    return true
  }

  async function uploadImageFile(file: File, imageId: number) {
    const previewUrl = URL.createObjectURL(file)
    previewFiles.value.push({
      status: 'progress',
      url: previewUrl,
      id: imageId
    })
    try {
      const imageUrl = await uploadPostMedia(uploadToken.value, file)
      if (!imageUrl) {
        toast.error($t('user.uploadFailedTryAgain'))
        removeMediaById(imageId)
        return false
      }
      const previewFile = previewFiles.value.find(item => item.id === imageId)
      if (previewFile) {
        previewFile.status = 'success'
        previewFile.url = imageUrl
      }
      return true
    } catch {
      toast.error($t('user.uploadFailedTryAgain'))
      removeMediaById(imageId)
      return false
    } finally {
      URL.revokeObjectURL(previewUrl)
    }
  }

  const imgBeforeUpload: UploadProps['beforeUpload'] = async (file: any) => {
    if (!file.raw) return false
    return canUploadImage(file.raw)
  }

  const imgRequestMethod: UploadProps['requestMethod'] = file => {
    const curFile = getCurrentUploadFile(file)
    const imageId = curFile.lastModified || Date.now() + Math.floor(Math.random() * 1000)
    return new Promise(resolve => {
      void uploadImageFile(curFile.raw!, imageId).then(isSuccess => {
        if (!isSuccess) {
          resolve({ status: 'fail', error: '', response: {} })
          return
        }
        const previewFile = previewFiles.value.find(item => item.id === imageId)
        resolve({
          status: 'success',
          error: '',
          response: { url: previewFile?.url || '' }
        })
      })
    })
  }

  function handleImageUploadChange(fileList: Array<UploadFile>, _context?: UploadChangeContext) {
    fileList.forEach(doneFile => {
      const previewFile = previewFiles.value.find(file => file.id === doneFile.lastModified)
      if (previewFile) {
        previewFile.status = doneFile.status as UploadStatus
        previewFile.url = doneFile.url || previewFile.url
      }
      if (doneFile.status === 'fail') {
        toast.error($t('user.uploadFailedTryAgain'))
        removeMediaById(doneFile.lastModified)
      }
    })
  }

  const videoBeforeUpload: UploadProps['beforeUpload'] = async (file: any) => {
    if (!options.checkLogin()) return false
    if (videoUploadDisabled.value) return false
    uploadType.value = MediaType.VIDEO
    const isVideo = file.raw!.type.startsWith('video/')
    if (!isVideo) {
      toast.error($t('community.uploadNotSupport'))
      return false
    }
    if (file.raw!.size / 1024 / 1024 > maxVideoSizeMb) {
      toast.error(`${$t('community.uploadedSizeLimit')}${maxVideoSizeMb}MB!`)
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
    const curFile = getCurrentUploadFile(file)
    const localUrl = URL.createObjectURL(curFile.raw!)
    previewFiles.value = [{
      status: curFile.status as UploadStatus,
      url: localUrl,
      localUrl,
      id: curFile.lastModified
    }]
    attachVideoPoster(curFile.lastModified, localUrl)
    return uploadPostMedia(uploadToken.value, curFile.raw!)
      .then(url => {
        if (!url) {
          toast.error($t('user.uploadFailedTryAgain'))
          removeMediaById(curFile.lastModified)
          return { status: 'fail' as const, error: $t('user.uploadFailedTryAgain'), response: {} }
        }
        const previewFile = previewFiles.value.find(item => item.id === curFile.lastModified)
        if (previewFile) {
          previewFile.status = 'success'
          previewFile.url = url
        }
        return { status: 'success' as const, error: '', response: { url } }
      })
      .catch(() => {
        toast.error($t('user.uploadFailedTryAgain'))
        removeMediaById(curFile.lastModified)
        return { status: 'fail' as const, error: $t('user.uploadFailedTryAgain'), response: {} }
      })
  }

  function handleVideoUploadChange(fileList: Array<UploadFile>, _context?: UploadChangeContext) {
    fileList.forEach(doneFile => {
      const previewFile = previewFiles.value.find(file => file.id === doneFile.lastModified)
      if (previewFile) {
        previewFile.status = doneFile.status as UploadStatus
        previewFile.url = doneFile.url || previewFile.url
      }
      if (doneFile.status !== 'success') {
        toast.error($t('user.uploadFailedTryAgain'))
        removeMediaById(doneFile.lastModified)
      }
    })
  }

  function removeMediaById(id: string | number | undefined) {
    const removed = previewFiles.value.find(file => file.id === id)
    revokeLocalUrl(removed)
    previewFiles.value = previewFiles.value.filter(file => file.id !== id)
    imgFiles.value = imgFiles.value.filter(img => img.lastModified !== id)
    videoFiles.value = videoFiles.value.filter(video => video.lastModified !== id)
    if (!previewFiles.value.length) {
      uploadType.value = MediaType.IMAGE
    }
  }

  function resetMediaUpload() {
    previewFiles.value.forEach(revokeLocalUrl)
    previewFiles.value = []
    imgFiles.value = []
    videoFiles.value = []
    uploadType.value = MediaType.IMAGE
  }

  function createMediaList() {
    return previewFiles.value.map(file => ({
      mediaType: uploadType.value,
      mediaUrl: file.url
    }))
  }

  return {
    uploadType,
    imgFiles,
    videoFiles,
    previewFiles,
    isVideoMode,
    hasVideo,
    hasImages,
    isUploading,
    imgUploadDisabled,
    videoUploadDisabled,
    imgBeforeUpload,
    imgRequestMethod,
    videoBeforeUpload,
    videoRequestMethod,
    handleImageUploadChange,
    handleVideoUploadChange,
    removeMediaById,
    resetMediaUpload,
    createMediaList
  }
}
