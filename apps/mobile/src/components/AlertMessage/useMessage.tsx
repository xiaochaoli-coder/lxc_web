import alertTemplate from '@valulu/alert-template'
import SvgIcon from '@/components/SvgIcon'
import { UniView } from '@/components/TsxHelper'
import { useAppStore } from '@/stores/app'
import { $t } from '@/utils'

export function useMessage(type: 'risk' | 'alert') {
  const templateMap = type === 'risk' ? alertTemplate.riskMessageTemplateMap : alertTemplate.alertMessageTemplateMap
  const typeKey = type === 'risk' ? 'predictType' : 'messageType'

  const appStore = useAppStore()

  function getMessageType(type: number) {
    switch (type) {
      case 1:
        return {
          title: $t('route.Long'),
          icon: <SvgIcon icon="Long" color={appStore.semanticColor.state.success['500']} size="36" />
        }
      case 2:
        return {
          title: $t('route.Short'),
          icon: <SvgIcon icon="Short" color={appStore.semanticColor.state.error['500']} size="36" />
        }
      case 3:
        return {
          title: $t('route.LongInflowAlert'),
          icon: <SvgIcon icon="LongInflowAlert" color={appStore.semanticColor.state.warning['500']} size="36" />
        }
      default:
        return {
          title: '',
          icon: <UniView />
        }
    }
  }

  return {
    templateMap,
    typeKey,
    getMessageType
  }
}
