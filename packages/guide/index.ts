import long from './src/AILongShort/long'
import longInflowAlert from './src/AILongShort/longInflowAlert'
import short from './src/AILongShort/short'
import alerts from './src/alerts'
import alpha from './src/alpha'
import benefitApp from './src/benefit/app'
import benefitWeb from './src/benefit/web'
import categories from './src/fundFlow/categories'
import chartOperation from './src/fundFlow/chartOperation'
import FMCapRatio from './src/fundFlow/FMCapRatio'
import fundFlowHistory from './src/fundFlow/fundFlowHistory'
import volumeHistory from './src/fundFlow/volumeHistory'
import whaleFlow from './src/fundFlow/whaleFlow'
import mainCost from './src/onChain/mainCost'
import tokenFlow from './src/onChain/tokenFlow'
import topLists from './src/topLists'
import watchlist from './src/watchlist'

export {
  alerts as guideAlerts,
  alpha as guideAlpha,
  benefitApp as guideBenefitApp,
  benefitWeb as guideBenefitWeb,
  categories as guideCategories,
  chartOperation as guideChartOperation,
  FMCapRatio as guideFMCapRatio,
  fundFlowHistory as guideFundFlowHistory,
  long as guideLong,
  longInflowAlert as guideLongInflowAlert,
  mainCost as guideMainCost,
  short as guideShort,
  tokenFlow as guideTokenFlow,
  topLists as guideTopLists,
  volumeHistory as guideVolumeHistory,
  watchlist as guideWatchlist,
  whaleFlow as guideWhaleFlow
}

export default {}
