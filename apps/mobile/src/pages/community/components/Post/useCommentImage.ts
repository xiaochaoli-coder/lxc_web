import { useWotToast } from '@/hooks/useWotMessage'
import { $t } from '@/utils'
import { getPostUploadToken, uploadPostMedia } from '@/utils/oss'

interface UseCommentImageOptions {
  checkLogin: () => boolean
}

function isImageFile(file: UniApp.ChooseImageSuccessCallbackResultFile | UniApp.ChooseImageSuccessCallbackResultFile[]) {
  const target = Array.isArray(file) ? file[0] : file
  const type = target?.type || ''
  if (type) {
    return ['image/gif', 'image/png', 'image/jpeg', 'image/jpg'].includes(type)
  }
  const path = target?.path || ''
  return /\.(?:gif|png|jpe?g)$/i.test(path)
}

export function useCommentImage(options: UseCommentImageOptions) {
  const toast = useWotToast()
  const previewUrl = ref('')
  const uploading = ref(false)

  function resetImage() {
    previewUrl.value = ''
  }

  function chooseImage() {
    if (!options.checkLogin() || previewUrl.value || uploading.value) return

    uni.chooseImage({
      count: 1,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: async res => {
        const file = Array.isArray(res.tempFiles) ? res.tempFiles[0] : res.tempFiles
        const filePath = res.tempFilePaths?.[0] ?? file?.path
        if (!file || !filePath) return

        if (!isImageFile(file)) {
          toast.warning({
            msg: $t('community.uploadNotSupport'),
            duration: 1500,
            direction: 'vertical'
          })
          return
        }

        if (file.size / 1024 / 1024 > 3) {
          toast.warning({
            msg: $t('community.pictureMaxSizeWarn'),
            duration: 1500,
            direction: 'vertical'
          })
          return
        }

        uploading.value = true
        try {
          const token = await getPostUploadToken()
          if (!token) {
            toast.error({
              msg: $t('user.uploadFailedTryAgain'),
              duration: 1500,
              direction: 'vertical'
            })
            return
          }

          const url = await uploadPostMedia(token, filePath, file.name)
          if (!url) {
            toast.error({
              msg: $t('user.uploadFailedTryAgain'),
              duration: 1500,
              direction: 'vertical'
            })
            return
          }
          previewUrl.value = url
        } finally {
          uploading.value = false
        }
      }
    })
  }

  return {
    previewUrl,
    uploading,
    chooseImage,
    resetImage
  }
}
