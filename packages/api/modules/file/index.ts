import { alova } from '../../provider'

export function api_uploadImage(formData: FormData) {
  return alova.Post<any>('/file/uploadImage', formData)
}

export function api_uni_uploadImage(params: { filePath: string, fileTypeEnum: string }) {
  return alova.Post<any>('/file/uploadImage', { ...params, name: 'file' }, {
    requestType: 'upload',
    name: 'file',
    filePath: params.filePath,
    formData: { fileTypeEnum: params.fileTypeEnum }
  })
}
