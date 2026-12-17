import { sanitizeCommunityHtml } from '@/utils/communitySecurity'

/**
 * 帖子预览 / 列表摘要：归一标签并移除正文内媒体表格，经统一安全渲染器净化。
 */
export function formatPostContent(content: string) {
  if (!content || typeof content !== 'string') return content
  return sanitizeCommunityHtml(content, 'post-preview')
}
