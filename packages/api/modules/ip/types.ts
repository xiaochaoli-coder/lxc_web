export interface IpFeatureItem {
  featureCode: string
  forbidden: boolean
}

export interface IpFeaturesResult {
  clientIp: string
  countryCode: string | null
  countryResolved: boolean
  features: IpFeatureItem[]
}
