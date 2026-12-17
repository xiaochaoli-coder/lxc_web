import { api_getPostDetail } from '@valulu/api/community'
import { parseAppPostEditData } from '../utils/parseAppPostEditData'

export type { AppPostEditMode } from '../utils/parseAppPostEditData'

export function useAppPostEditRoute() {
  const route = useRoute()

  const loading = ref(false)
  const postDetail = ref<any>(null)

  const routeEditData = computed(() => parseAppPostEditData(route.query.data))
  const postCode = computed(() => routeEditData.value.postCode)
  const editMode = computed(() => routeEditData.value.mode)
  const isRouteEdit = computed(() => !!postCode.value)

  async function loadPostDetail() {
    if (!postCode.value) return null
    loading.value = true
    try {
      const res = await api_getPostDetail(postCode.value)
      postDetail.value = res?.data ?? res
      return postDetail.value
    } catch {
      return null
    } finally {
      loading.value = false
    }
  }

  return {
    loading,
    postDetail,
    postCode,
    editMode,
    isRouteEdit,
    loadPostDetail
  }
}
