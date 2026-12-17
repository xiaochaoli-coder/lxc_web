import type { DurationType, PermissionType } from '@valulu/enums'

export interface OpenApiProduct {
  /* 商品ID */
  id: number
  /* 商品名称 */
  name: string
  /* 额度数量 */
  creditCount: number
  /* 有效时长（单位：天） */
  duration: number
  /* 时长类型，1-月， 2-季， 3-年 */
  durationType: DurationType
  /* 商品价格 单位U */
  price: string
  /* 促销活动ID */
  promotionsId: number
  /* 优惠力度 */
  discountPrice: number
  /* 优惠类型，0-折扣， 1-直减 */
  discountType: number
  /* 优惠值，0-（1-值）， 1-直接展示 */
  discountValue: number
  /* 实付价 */
  payPrice: string
  /* 权限类型，1-普通会员， 2-Pro会员 */
  permissionType: PermissionType
}

export interface CreateOrderParams {
  /* 会员商品ID */
  vipProductId?: string
  /* 促销活动ID */
  promotionsId?: string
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
