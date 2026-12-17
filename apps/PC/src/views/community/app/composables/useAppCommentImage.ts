import type { UploadFile, UploadProps } from 'tdesign-vue-next'
import { getPostUploadToken, uploadPostMedia } from '@/utils/oss'
import { useAppToastHook } from '../hooks/useAppToast'

interface UseAppCommentImageOptions {
  checkLogin: () => boolean
}

export function useAppCommentImage(options: UseAppCommentImageOptions) {
  const toast = useAppToastHook()
  const uploadToken = ref<any>()
  const imgFiles = ref<Array<UploadFile>>([])
  const previewUrl = ref('')

  const imgBeforeUpload: UploadProps['beforeUpload'] = async (file: any) => {
    if (!options.checkLogin()) return false
    const isImage = ['image/gif', 'image/png', 'image/jpeg', 'image/jpg'].includes(file.raw!.type)
    if (!isImage) {
      toast.error($t('community.uploadNotSupport'))
      return false
    }
    if (file.raw!.size / 1024 / 1024 > 3) {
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

  const imgRequestMethod: UploadProps['requestMethod'] = file => {
    return uploadPostMedia(uploadToken.value, (file as UploadFile).raw!)
      .then(url => {
        if (!url) {
          toast.error($t('user.uploadFailedTryAgain'))
          return { status: 'fail' as const, error: $t('user.uploadFailedTryAgain'), response: {} }
        }
        previewUrl.value = url
        return { status: 'success' as const, error: '', response: { url } }
      })
      .catch(() => {
        toast.error($t('user.uploadFailedTryAgain'))
        return { status: 'fail' as const, error: $t('user.uploadFailedTryAgain'), response: {} }
      })
  }

  function resetImage() {
    imgFiles.value = []
    previewUrl.value = ''
  }

  return {
    imgFiles,
    previewUrl,
    imgBeforeUpload,
    imgRequestMethod,
    resetImage
  }
}
