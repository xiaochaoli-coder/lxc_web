export type AppPostEditMode = 'edit' | 'repost'

export function parseAppPostEditData(raw: unknown): { mode: AppPostEditMode, postCode: string } {
  const value = String(Array.isArray(raw) ? raw[0] : raw || '').trim()
  if (!value) {
    return { mode: 'edit', postCode: '' }
  }

  const dashIndex = value.indexOf('-')
  if (dashIndex <= 0) {
    return { mode: 'edit', postCode: value }
  }

  const modeRaw = value.slice(0, dashIndex)
  if (modeRaw !== 'edit' && modeRaw !== 'repost') {
    return { mode: 'edit', postCode: '' }
  }

  const postCode = value.slice(dashIndex + 1)
  return {
    mode: modeRaw === 'repost' ? 'repost' : 'edit',
    postCode
  }
}

export function buildAppPostEditData(mode: AppPostEditMode, postCode: string) {
  return `${mode}-${postCode}`
}
