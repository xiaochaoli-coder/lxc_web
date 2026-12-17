import type { Alova, AlovaGenerics } from 'alova'

// 定义通用的 Alova 泛型类型
type CommonAlovaGenerics = AlovaGenerics<any, any, any, any, any, any, any, any>

class ApiProvider {
  private static instance: ApiProvider | null = null
  private alovaInstance: Alova<CommonAlovaGenerics> | null = null

  private constructor() {}

  static getInstance(): ApiProvider {
    if (!ApiProvider.instance) {
      ApiProvider.instance = new ApiProvider()
    }
    return ApiProvider.instance
  }

  initialize(alova: Alova<CommonAlovaGenerics>): void {
    if (this.alovaInstance) {
      console.warn('[API Provider] Alova instance already initialized')
    }
    this.alovaInstance = alova
  }

  getAlova(): Alova<CommonAlovaGenerics> {
    if (!this.alovaInstance) {
      throw new Error('[API Provider] Not initialized. Call initializeApi(alova) in your main.ts')
    }
    return this.alovaInstance
  }

  isInitialized(): boolean {
    return this.alovaInstance !== null
  }
}

export const apiProvider = ApiProvider.getInstance()

export function initializeApi(alova: Alova<CommonAlovaGenerics>) {
  apiProvider.initialize(alova)
}

export function getAlovaInstance(): Alova<CommonAlovaGenerics> {
  return apiProvider.getAlova()
}

export const alova = new Proxy({} as Alova<CommonAlovaGenerics>, {
  get(target, prop) {
    const instance = apiProvider.getAlova()
    const value = instance[prop as keyof Alova<CommonAlovaGenerics>]
    return typeof value === 'function' ? value.bind(instance) : value
  }
})
