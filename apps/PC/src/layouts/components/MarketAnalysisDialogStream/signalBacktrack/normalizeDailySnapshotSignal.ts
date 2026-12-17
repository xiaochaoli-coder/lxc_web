import type { TokenMarket24hConclusionEnum, TokenMarketDailySnapshotTokenVo } from '@valulu/api/ai'
import type { BacktrackSignalSegment, BacktrackTone } from './types'
import { $t } from '@/utils'

export type DailySnapshotSignal = TokenMarket24hConclusionEnum | '--'

/** daily-snapshot 信号枚举（TokenMarket24hConclusionEnum） */
const DAILY_SNAPSHOT_SIGNAL_FROM_API: Record<string, TokenMarket24hConclusionEnum> = {
  LONG: 'LONG',
  SHORT: 'SHORT',
  SIDEWAYS: 'SIDEWAYS',
  LONG_BIASED_SIDEWAYS: 'LONG_BIASED_SIDEWAYS',
  SHORT_BIASED_SIDEWAYS: 'SHORT_BIASED_SIDEWAYS'
}

export const SIGNAL_LABEL_KEY: Record<TokenMarket24hConclusionEnum, string> = {
  LONG: 'marketAnalysisDialog.streamSignalLong',
  SHORT: 'marketAnalysisDialog.streamSignalShort',
  SIDEWAYS: 'marketAnalysisDialog.streamSignalSideways',
  LONG_BIASED_SIDEWAYS: 'marketAnalysisDialog.streamSignalLongBiasedSideways',
  SHORT_BIASED_SIDEWAYS: 'marketAnalysisDialog.streamSignalShortBiasedSideways'
}

export const SIGNAL_TONE: Record<TokenMarket24hConclusionEnum, BacktrackTone> = {
  LONG: 'bull',
  SHORT: 'bear',
  SIDEWAYS: 'neutral',
  LONG_BIASED_SIDEWAYS: 'bull',
  SHORT_BIASED_SIDEWAYS: 'bear'
}

export function normalizeDailySnapshotSignalFromApi(
  signal: string | undefined
): DailySnapshotSignal {
  const key = String(signal ?? '').trim().toUpperCase()
  if (!key)
    return '--'
  return DAILY_SNAPSHOT_SIGNAL_FROM_API[key] ?? '--'
}

export function readFourPeriodSignalChain(
  item: TokenMarketDailySnapshotTokenVo & Record<string, unknown>
): string[] | undefined {
  const chain = item.fourPeriodSignalChain ?? item.four_period_signal_chain
  return Array.isArray(chain) ? chain.map(String) : undefined
}

export function mapFourPeriodSignalChain(
  raw: string[] | undefined
): BacktrackSignalSegment[] {
  if (!raw?.length)
    return [{ text: '--', tone: 'missing' }]

  return raw.map(item => {
    const signal = normalizeDailySnapshotSignalFromApi(item)
    if (signal === '--')
      return { text: '--', tone: 'missing' as const }
    return {
      text: $t(SIGNAL_LABEL_KEY[signal]),
      tone: SIGNAL_TONE[signal]
    }
  })
}
