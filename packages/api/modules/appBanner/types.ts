/** 跳转类型：1=APP 内部跳转 2=跳转外部浏览器 */
export enum AppBannerJumpType {
  APP_INTERNAL = 1,
  EXTERNAL_BROWSER = 2
}

/** imageUrl 序列化后的多语言图片项 */
export interface AppBannerImageLocaleItem {
  url: string
  locale: string
}

/** GET `/app/banner/list` 单项 */
export interface AppBannerVo {
  /** 多语言图片 JSON 字符串，结构为 `[{ url, locale }]` */
  imageUrl: string
  name: string
  jumpUrl: string | null
  jumpType: AppBannerJumpType
  sort: number
  enabled: number
}
