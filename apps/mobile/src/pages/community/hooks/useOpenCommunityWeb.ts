import { PostType } from '@valulu/enums'
import { useEnsureLoginSession } from '@/hooks/useEnsureLoginSession'
import { parseQueryString } from '@/pages/community/utils/buildCommunityWebUrl'

const COMMUNITY_WEB_APP_ROUTES: Record<string, string> = {
  '/appCommunity/postTextImgEdit': '/pages/community/PostTextImgEdit',
  '/appCommunity/postVideoEdit': '/pages/community/PostVideoEdit',
  '/appCommunity/postArticleEdit': '/pages/community/PostArticleEdit',
  '/appCommunity/postFeedback': '/pages/community/PostFeedback'
}

function parseWebPathQuery(path: string) {
  const [pathname, search = ''] = path.split('?')
  const normalized = pathname.startsWith('/') ? pathname : `/${pathname}`
  const query = parseQueryString(search)
  return { pathname: normalized, query }
}

function mapEditQuery(query: Record<string, string>) {
  const data = query.data
  if (!data) return {}

  if (data.startsWith('edit-') || data.startsWith('repost-')) {
    const dashIndex = data.indexOf('-')
    const modeRaw = data.slice(0, dashIndex)
    return {
      mode: modeRaw === 'repost' ? 'repost' : 'edit',
      postCode: data.slice(dashIndex + 1)
    }
  }

  return { data }
}

export function useOpenCommunityWeb() {
  const router = useRouter()
  const { ensureLoginSession } = useEnsureLoginSession()

  async function openCommunityWeb(path: string) {
    if (!(await ensureLoginSession())) return

    const { pathname, query } = parseWebPathQuery(path)
    const appPath = COMMUNITY_WEB_APP_ROUTES[pathname]
    if (!appPath) {
      console.error(`Unknown community web path: ${path}`)
      return
    }

    router.push({
      path: appPath,
      query: mapEditQuery(query)
    })
  }

  async function openPostDetail(postCode: string, options?: { scrollToComment?: boolean }) {
    if (!postCode) return
    if (!(await ensureLoginSession())) return

    router.push({
      path: '/pages/community/PostDetail',
      query: {
        postCode,
        type: 'post',
        scrollToComment: options?.scrollToComment ? 'true' : undefined
      }
    })
  }

  async function openFeedbackDetail(postCode: string) {
    if (!postCode) return
    if (!(await ensureLoginSession())) return

    router.push({
      path: '/pages/community/PostDetail',
      query: {
        postCode,
        type: 'feedback'
      }
    })
  }

  function resolvePostEditAppPath(postType: number) {
    if (postType === PostType.ARTICLE) return '/pages/community/PostArticleEdit'
    if (postType === PostType.VIDEO) return '/pages/community/PostVideoEdit'
    return '/pages/community/PostTextImgEdit'
  }

  async function openPostEdit(postCode: string, postType: number, type: 'edit' | 'repost') {
    if (!postCode) return
    if (!(await ensureLoginSession())) return

    router.push({
      path: resolvePostEditAppPath(postType),
      query: {
        mode: type,
        postCode
      }
    })
  }

  return {
    openCommunityWeb,
    openPostDetail,
    openFeedbackDetail,
    openPostEdit
  }
}
