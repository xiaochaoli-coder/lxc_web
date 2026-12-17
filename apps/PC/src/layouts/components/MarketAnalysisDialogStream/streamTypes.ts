import type { AiMarketDataPayload } from '@/types/aiMarketWs'

export interface TimeBucket {
  startMs: number
  label: string
  anchorMs: number
  btc?: AiMarketDataPayload
  eth?: AiMarketDataPayload
}
