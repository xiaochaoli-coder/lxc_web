import { IpFeatureCode } from '@valulu/enums'
import { useAppStoreHook } from '@/stores/app'

export function isApiTradeIpForbidden(featureCode = IpFeatureCode.API_TRADE) {
  return useAppStoreHook().isIpFeatureForbidden(featureCode)
}

export function apiTradeIpGuardMiddleware(_context: unknown, next: () => void) {
  if (isApiTradeIpForbidden())
    return

  next()
}
