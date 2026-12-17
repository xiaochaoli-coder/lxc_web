import type { Ref } from 'vue'
import type { CommunityResourceType } from '@/utils/communitySecurity'
import { BLOCKED_MEDIA_PLACEHOLDER, sanitizeCommunityHtml, sanitizeMediaUrl } from '@/utils/communitySecurity'

interface PreviewFile {
  status: 'progress' | 'success' | 'error' | ''
  url: string
  id: number | string
}

function sanitizeDraftMediaUrl(url: string, resourceType: CommunityResourceType) {
  const safe = sanitizeMediaUrl(url, resourceType)
  return safe === BLOCKED_MEDIA_PLACEHOLDER ? '' : safe
}

function createPreviewFiles(mediaList: any[], resourceType: CommunityResourceType) {
  return mediaList
    .map(item => ({
      status: 'success' as const,
      url: sanitizeDraftMediaUrl(item.mediaUrl, resourceType),
      id: `media-${Math.random().toString(36).slice(2, 10)}`
    }))
    .filter(item => item.url)
}

function createUploadFiles(mediaList: any[], resourceType: CommunityResourceType) {
  return mediaList
    .map(item => ({
      status: 'success',
      url: sanitizeDraftMediaUrl(item.mediaUrl, resourceType)
    }))
    .filter(item => item.url)
}

function sanitizeDraftEditorHtml(raw: string) {
  return sanitizeCommunityHtml(raw, 'post-preview', { skipTagNormalize: true })
}

export function hydrateTextImgDraft(
  postInfo: any,
  editorContent: Ref<string>,
  previewFiles: Ref<PreviewFile[]>,
  imgFiles: Ref<any[]>
) {
  editorContent.value = sanitizeDraftEditorHtml(postInfo.contentText ?? postInfo.content ?? '')
  if (!postInfo.mediaList?.length) return
  previewFiles.value = createPreviewFiles(postInfo.mediaList, 'image')
  imgFiles.value = createUploadFiles(postInfo.mediaList, 'image')
}

export function hydrateVideoDraft(
  postInfo: any,
  editorContent: Ref<string>,
  previewFiles: Ref<PreviewFile[]>,
  videoFiles: Ref<any[]>
) {
  editorContent.value = sanitizeDraftEditorHtml(postInfo.contentText ?? postInfo.content ?? '')
  if (!postInfo.mediaList?.length) return
  previewFiles.value = createPreviewFiles(postInfo.mediaList, 'video')
  videoFiles.value = createUploadFiles(postInfo.mediaList, 'video')
}
