import type { DurationType, PermissionType } from '@valulu/enums'

export interface VipProduct {
  /* 会员商品ID */
  id: string
  /* 会员商品名称（后端名称，不用于显示） */
  name: string
  /* 会员商品类型,  1-月卡， 2-季卡， 3-年卡 */
  productType: number
  /* 天数 */
  duration: number
  /* 原价 */
  price: string
  /* 促销活动ID */
  promotionsId: string
  /* 优惠力度 */
  discountPrice: string
  /* 优惠类型，0-折扣百分比， 1-直降金额 */
  discountType: number
  /* 优惠值，discountType=0时为折扣百分比（乘100显示），discountType=1时为直降金额 */
  discountValue: string
  /* 实付价 */
  payPrice: string
  /* 时长类型，1-月， 2-季， 3-年 */
  durationType: DurationType
  /* 权限类型，1-普通会员， 2-Pro会员 */
  permissionType: PermissionType
  /* 额度数量 */
  creditCount: number
  /* 开放API额度数量 */
  openApiCreditGrantAmount: number | string
  /* ValueClaw额度数量 */
  valueClawCreditGrantAmount: number | string
}

export interface CreateOrderParams {
  /* 会员商品ID */
  vipProductId?: string | number
  /* 开放API商品ID */
  productId?: string | number
  quantity?: number
  /** DIY ValueClaw 每件额度；普通商品勿传 */
  creditCount?: number
  /* 促销活动ID */
  promotionsId?: string | number
  /* 链名称 */
  chain?: string
  /* 币种_链名 */
  fullCurrType?: string
  // 币种
  currency?: string
  /** 使用积分数，0 或不传表示不使用 */
  usePoints?: number
}
export interface CreateOrderRes {
  /* 订单Code */
  orderCode: string
  /* 订单状态， 100：支付中（PAYING）、300：交易完成、600：交易关闭 */
  status: number
  /* 会员商品ID */
  productId: string
  /* 会员商品类型， 1：月卡、2：季卡、3：年卡 */
  productType: number
  /* 订单创建时间 */
  createTime: Record<string, unknown>
  /* 订单支付时间 */
  paidTime: Record<string, unknown>
  /* 订单预计过期时间 */
  planExpireTime: Record<string, unknown>
  /* 原价金额 */
  originAmount: number
  /* 优惠总额 */
  discountAmount: number
  /* 需要支付金额 */
  payAmount: number
  /* 支付完成金额 */
  actualAmount: number
  /* 币种 */
  currency: string
  /* 下单来源 */
  source: string
  /* 链名称 */
  chain: string
  /* 收款钱包地址 */
  walletAddress: string
}

export interface PayChain {
  /* 链名称 */
  chain: string
  /* 币种_链名 */
  fullCurrType: string
  /* 链名称（英文） */
  showName: string
}

export interface PayOrderParams {
  /* 订单Code */
  orderCode?: string
  /* 链名称 */
  chain?: string
  /* 币种_链名 */
  fullCurrType?: string
}

export interface PayOrderRes {
  /* 币种 */
  currency: string
  /* 链名称 */
  chain: string
  /* 收款钱包地址 */
  walletAddress: string
  /* 需要支付金额 */
  payAmount: number
}

export interface GetOrderDetailRes {
  /* 订单Code */
  orderCode: string
  /* 订单状态， 100：支付中（PAYING）、300：交易完成、600：交易关闭 */
  status: number
  /* 会员商品ID */
  productId: string
  /* 会员商品类型， 1：月卡、2：季卡、3：年卡 */
  productType: number
  /* 订单创建时间 */
  createTime: Record<string, unknown>
  /* 订单支付时间 */
  paidTime: Record<string, unknown>
  /* 订单预计过期时间 */
  planExpireTime: Record<string, unknown>
  /* 原价金额 */
  originAmount: number
  /* 优惠总额 */
  discountAmount: number
  /* 需要支付金额 */
  payAmount: number
  /* 支付完成金额 */
  actualAmount: number
  /* 币种 */
  currency: string
  /* 下单来源 */
  source: string
  /* 链名称 */
  chain: string
  /* 链显示名称 */
  chainShowName: string
  /* 收款钱包地址 */
  walletAddress: string
}

/** VIP 付费页近期他人订阅条目（Swagger 命名以服务端为准） */
export interface VipRecentPurchaseItem {
  /** 时长类型：1 月 / 2 季 / 3 年 */
  durationType: number
  /** 权限类型：1 普通会员 / 2 Pro 会员 */
  permissionType: number
  /** 业务类型：1 VIP / 2 开放平台 API — 前端仅展示 bizType===1 */
  bizType: number
  /** 用户账号（已脱敏） */
  userAccount: string
}

/** ValueClaw 额度商品 */
export interface ValueClawCreditProduct {
  /** 商品 ID */
  id: number
  /** 商品名称 */
  name: string
  /** 额度数量（DIY 时为模板额度） */
  creditCount: number
  /** 有效时长 */
  duration: number
  /** 有效时长单位：0-天，1-月，2-季，3-年 */
  durationType: number
  /** 商品原价，单位 U（DIY 时为模板原价） */
  price: number | string
  /** 促销活动 ID（有则展示） */
  promotionsId?: number
  /** 优惠金额，单位 U */
  discountPrice: number
  /** 优惠类型：0-折扣，1-直减（有促销时有效） */
  discountType: number
  /** 优惠值：折扣时为 0~1 之间，直减时为金额（有促销时有效） */
  discountValue: number
  /** 实付价 = price - discountPrice，单位 U（DIY 时为模板实付） */
  payPrice: number
  /** 权限类型：1 普通会员 / 2 Pro 会员 */
  permissionType: number
  /** 0-普通商品 1-DIY 自定义商品 */
  diy?: number
  /** 自定义额度步长，默认 1000 */
  creditStep?: number
  /** 最小每件额度，等于模板 creditCount */
  minCreditCount?: number
  /** 整单总额度上限 */
  maxTotalCreditCount?: number
}

export interface ValueClawCreditCreateOrderParams {
  /** 商品 ID */
  productId: number | string | undefined
  quantity?: number
  /**
   * DIY 商品必填：每件商品额度。
   * 普通商品不得携带。
   */
  creditCount?: number
  /** 促销活动 ID */
  promotionsId?: number
  /** 链名称 */
  chain?: string
  /** 币种_链名 */
  fullCurrType?: string
  /** 币种，默认 USDT */
  currency?: string
  /** 使用积分数，0 或不传表示不使用 */
  usePoints?: number
}

export interface OrderListRes {
  // 业务类型，1：会员，2：开放API
  bizType: number
  /* 订单Code */
  orderCode: string
  /* 订单状态， 100：支付中（PAYING）、300：交易完成、600：交易关闭 */
  status: number
  /* 会员商品ID */
  productId: string
  /* 会员商品类型， 1：月卡、2：季卡、3：年卡 */
  productType: number
  /* 订单创建时间 */
  createTime: Record<string, unknown>
  /* 订单支付时间 */
  paidTime: Record<string, unknown>
  /* 订单预计过期时间 */
  planExpireTime: Record<string, unknown>
  /* 原价金额 */
  originAmount: number
  /* 优惠总额 */
  discountAmount: number
  /* 需要支付金额 */
  payAmount: number
  /* 支付完成金额 */
  actualAmount: number
  /* 币种 */
  currency: string
  /* 下单来源 */
  source: string
}
