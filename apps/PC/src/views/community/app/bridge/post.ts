import { router } from '@/plugins/router'
import { PostEventType } from './enum'
import { navigateBackInAppCommunity } from './navigateBackInApp'
import { ensureUniWebviewSdk } from './uniWebview'

async function postCommunityMessage(message: Record<string, unknown>) {
  const hasUniBridge = await ensureUniWebviewSdk()
  if (hasUniBridge && uni?.postMessage) {
    uni.postMessage({ data: message })
    return true
  }

  if (window.parent !== window) {
    window.parent.postMessage(message, '*')
  }
  return false
}

export async function postCommunityReady() {
  await postCommunityMessage({ eventType: PostEventType.COMMUNITY_READY })
}

export async function postCommunityNavigateBack() {
  await navigateBackInAppCommunity()
}

export async function postCommunityNavigateLogin() {
  await postCommunityMessage({ eventType: PostEventType.COMMUNITY_NAVIGATE_LOGIN })
}

export async function postCommunityNavigateToken(vsTokenId: string) {
  await postCommunityMessage({
    eventType: PostEventType.COMMUNITY_NAVIGATE_TOKEN,
    vsTokenId
  })
}

export async function postCommunityNavigateTopic(topicKey: string) {
  await postCommunityMessage({
    eventType: PostEventType.COMMUNITY_NAVIGATE_TOPIC,
    topicKey
  })
}

export async function postCommunityNavigatePostDetail(payload: { postCode: string, type?: 'post' | 'feedback' }) {
  const hasUniBridge = await ensureUniWebviewSdk()
  const detailType = payload.type ?? 'post'
  if (hasUniBridge) {
    await router.push({
      name: 'AppCommunityPostDetail',
      params: { code: payload.postCode },
      query: { type: detailType }
    })
    return
  }

  await postCommunityMessage({
    eventType: PostEventType.COMMUNITY_NAVIGATE_POST_DETAIL,
    postCode: payload.postCode,
    type: detailType
  })
}

export async function postCommunityPostSuccess(payload: Record<string, unknown>) {
  await postCommunityMessage({
    eventType: PostEventType.COMMUNITY_POST_SUCCESS,
    ...payload
  })
}
