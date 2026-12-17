import type { ClassicEditor } from 'ckeditor5'
import type { UploadChangeContext, UploadFile, UploadProps } from 'tdesign-vue-next'
import { ref } from 'vue'
import { getPostUploadToken, uploadPostMedia } from '@/utils/oss'

type UploadStatus = 'progress' | 'success' | 'error' | ''

interface PreviewFile {
  status: UploadStatus
  url: string
  id: number
}

interface UseImageUploadOptions {
  checkLogin: () => boolean
  isUploadDisabled: () => boolean
  onUploadTypeImage?: () => void
  onUploadNotSupport: () => void
  onImageSizeLimit: () => void
  onUploadFailed: () => void
  maxSizeMb?: number
}

function getCurrentUploadFile(file: any) {
  if (Array.isArray(file)) {
    return file[0] as UploadFile
  }
  return file as UploadFile
}

export function useImageUpload(options: UseImageUploadOptions) {
  const maxSizeMb = options.maxSizeMb ?? 3
  const uploadToken = ref<any>()
  const imgFiles = ref<Array<UploadFile>>([])
  const previewFiles = ref<Array<PreviewFile>>([])

  async function canUploadImage(file: File) {
    if (!options.checkLogin()) return false
    if (options.isUploadDisabled()) return false
    options.onUploadTypeImage?.()
    const isImage = ['image/gif', 'image/png', 'image/jpeg', 'image/jpg'].includes(file.type)
    if (!isImage) {
      options.onUploadNotSupport()
      return false
    }
    if (file.size / 1024 / 1024 > maxSizeMb) {
      options.onImageSizeLimit()
      return false
    }
    uploadToken.value = await getPostUploadToken()
    if (!uploadToken.value) {
      options.onUploadFailed()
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
        options.onUploadFailed()
        removeImageById(imageId)
        return false
      }
      const previewFile = previewFiles.value.find(item => item.id === imageId)
      if (previewFile) {
        previewFile.status = 'success'
        previewFile.url = imageUrl
      }
      const imgFile = imgFiles.value.find(item => item.lastModified === imageId)
      if (imgFile) {
        imgFile.status = 'success'
        imgFile.url = imageUrl
      }
      return true
    } catch (error) {
      options.onUploadFailed()
      removeImageById(imageId)
      return false
    } finally {
      URL.revokeObjectURL(previewUrl)
    }
  }

  async function handlePasteImageUpload(files: Array<File>) {
    for (const file of files) {
      if (!options.isUploadDisabled() && await canUploadImage(file)) {
        const imageId = Date.now() + Math.floor(Math.random() * 1000)
        await uploadImageFile(file, imageId)
      }
    }
  }

  function bindEditorClipboardImageUpload(editorInstance: ClassicEditor) {
    const viewDocument = editorInstance.editing.view.document
    viewDocument.on('clipboardInput', (eventInfo: any, data: any) => {
      const files = Array.from(data.dataTransfer?.files || []) as Array<File>
      const imageFiles = files.filter(file => file.type.startsWith('image/'))
      if (!imageFiles.length) return
      eventInfo.stop()
      handlePasteImageUpload(imageFiles).then()
    })
  }

  const imgBeforeUpload: UploadProps['beforeUpload'] = async (file: any) => {
    if (!file.raw) return false
    return canUploadImage(file.raw)
  }

  const imgRequestMethod: UploadProps['requestMethod'] = file => {
    const curFile = getCurrentUploadFile(file)
    const imageId = curFile.lastModified || Date.now() + Math.floor(Math.random() * 1000)
    // eslint-disable-next-line no-async-promise-executor
    return new Promise(async resolve => {
      const isSuccess = await uploadImageFile(curFile.raw!, imageId)
      if (!isSuccess) {
        resolve({
          status: 'fail',
          error: '',
          response: {}
        })
        return
      }
      const previewFile = previewFiles.value.find(item => item.id === imageId)
      resolve({
        status: 'success',
        error: '',
        response: {
          url: previewFile?.url || ''
        }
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
        options.onUploadFailed()
        removeImageById(doneFile.lastModified)
      }
    })
  }

  function removeImageById(id: number | undefined) {
    previewFiles.value = previewFiles.value.filter(file => file.id !== id)
    imgFiles.value = imgFiles.value.filter(img => img.lastModified !== id)
  }

  function resetImageUpload() {
    previewFiles.value = []
    imgFiles.value = []
  }

  return {
    imgFiles,
    previewFiles,
    imgBeforeUpload,
    imgRequestMethod,
    handleImageUploadChange,
    handlePasteImageUpload,
    bindEditorClipboardImageUpload,
    removeImageById,
    resetImageUpload
  }
}
