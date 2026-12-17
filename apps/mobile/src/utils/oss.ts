import { api_getUploadToken } from '@valulu/api/oss'

const STATIC_URL = 'https://static.valuescan.io/'

export async function getPostUploadToken() {
  try {
    const res = await api_getUploadToken({ scene: 'COMMUNITY_POST_MEDIA' })
    if (res.host) {
      return res
    }
    return null
  } catch {
    return null
  }
}

export function uploadPostMedia(token: any, filePath: string, fileName?: string) {
  const name = fileName || filePath.split('/').pop() || 'image.jpg'
  const key = `${token.dir}/${Date.now()}-${Math.random().toString(36).slice(2)}-${name}`

  return new Promise<string | null>(resolve => {
    uni.uploadFile({
      url: token.host,
      filePath,
      name: 'file',
      formData: {
        'success_action_status': '200',
        'policy': token.policy,
        'x-oss-signature': token.signature,
        'x-oss-signature-version': 'OSS4-HMAC-SHA256',
        'x-oss-credential': token.x_oss_credential,
        'x-oss-date': token.x_oss_date,
        key,
        'x-oss-security-token': token.security_token
      },
      success: res => {
        if (res.statusCode === 200) {
          resolve(STATIC_URL + key)
          return
        }
        resolve(null)
      },
      fail: () => resolve(null)
    })
  })
}
