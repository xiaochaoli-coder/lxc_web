import { alova } from '../../provider'

export function api_getUploadToken(params: any) {
  return alova.Post<any>('/aliyun-oss/create-upload-token', params)
}
