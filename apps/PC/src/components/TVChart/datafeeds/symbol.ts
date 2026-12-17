import type { LibrarySymbolInfo, Timezone } from '../../../../public/charting_library/charting_library'

export function getSymbolInfo(symbolInfo: Partial<LibrarySymbolInfo>): LibrarySymbolInfo {
  const defaultSymbol = {
    name: '',
    ticker: '',
    description: '',
    has_seconds: true,
    has_intraday: true,
    has_weekly_and_monthly: true,
    // intraday_multipliers: ['1', '3', '5', '15', '30', '60', '120', '240', '480', '720'],
    // daily_multipliers: ['1'],
    // weekly_multipliers: ['1'],
    timezone: 'UTC' as Timezone,
    type: 'stock',
    session: '24x7',
    minmov: 1,
    minmove2: 0,
    pricescale: 10 ** 18,
    visible_plots_set: 'ohlcv',
    // symbol.volume_precision = 18;
    exchange: '',
    has_no_volume: true
  } as unknown as LibrarySymbolInfo

  return {
    ...defaultSymbol,
    ...symbolInfo
  }
}
