import { api_getUploadToken } from '@valulu/api/oss'
import { v4 as uuidv4 } from 'uuid'

export async function getPostUploadToken() {
  try {
    const res = await api_getUploadToken({ scene: 'COMMUNITY_POST_MEDIA' })
    if (res.host) {
      return res
    }
    return null
  } catch (error) {
    return null
  }
}
export async function uploadPostMedia(token: any, file: any) {
  const formData = new FormData()
  const staticUrl = 'https://static.valuescan.io/'
  const key = `${token.dir}/${uuidv4()}-${file.name}`
  formData.append('success_action_status', '200')
  formData.append('policy', token.policy)
  formData.append('x-oss-signature', token.signature)
  formData.append('x-oss-signature-version', 'OSS4-HMAC-SHA256')
  formData.append('x-oss-credential', token.x_oss_credential)
  formData.append('x-oss-date', token.x_oss_date)
  formData.append('key', key) // 文件名
  if (token.security_token) {
    formData.append('x-oss-security-token', token.security_token)
  }
  formData.append('file', file) // file 必须为最后一个表单域

  const res = await fetch(token.host, {
    method: 'POST',
    body: formData
  })
  if (res.ok) {
    return staticUrl + key
  }
  return null
}
