// 将早于该日期的帖子时间归一，便于联调/展示
const MIN_POST_TIME_MS = new Date(2026, 3, 23, 0, 0, 0, 0).getTime()

export function bumpPostTimeIfBeforeApril23(post: any) {
  for (const key of ['publishTime', 'createTime'] as const) {
    const raw = post[key]
    if (raw == null) continue
    const ms = typeof raw === 'number' ? raw : new Date(raw as string | number | Date).getTime()
    if (Number.isFinite(ms) && ms < MIN_POST_TIME_MS) {
      post[key] = MIN_POST_TIME_MS
    }
  }
  if (post.forwardPost) {
    bumpPostTimeIfBeforeApril23(post.forwardPost)
  }
}
