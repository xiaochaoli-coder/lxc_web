const APP_EMBEDDED_ROUTE_PATHS = ['/appTvChart', '/appCommunity'] as const

export function isAppEmbeddedRoutePath(path: string) {
  return APP_EMBEDDED_ROUTE_PATHS.some(routePath => path.startsWith(routePath))
}

export function isCurrentAppEmbeddedRoute() {
  return isAppEmbeddedRoutePath(window.location.pathname)
}
