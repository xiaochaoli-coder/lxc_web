import type { ClassicEditor, MentionFeedObjectItem, ViewElement } from 'ckeditor5'
import { api_queryCoin } from '@valulu/api/vs-token'
import { useDebounceFn } from '@vueuse/core'
import { useRequest } from 'alova/client'
import { _addMentionAttributes, Mention, Plugin } from 'ckeditor5'
import { useAppStore } from '@/stores/app'
import { useCommunityStore } from '@/stores/community'
import { BLOCKED_MEDIA_PLACEHOLDER, sanitizeMediaUrl } from '@/utils/communitySecurity'

/** 与 `CoinInfo.vue` 根节点 class 一致，用于判断指针是否移入卡片 */
export const COIN_INFO_POPOVER_CLASS = 'coin-info-wrapper'

/** 从提及代币移到卡片有一段空隙，延迟关闭以便指针能进入卡片 */
const HIDE_COIN_INFO_DELAY_MS = 200

let hideCoinInfoTimer: ReturnType<typeof setTimeout> | null = null

function clearHideCoinInfoTimer() {
  if (!hideCoinInfoTimer) return
  clearTimeout(hideCoinInfoTimer)
  hideCoinInfoTimer = null
}

interface CoinMentionFeedItem {
  vsTokenId: string
  icon: string
  name: string
  symbol: string
  price: string
  percentChange24h: string
  marketCap: string
  favor: boolean
  keyword: string
}

/** CKEditor Mention feed：在接口字段基础上约定 id / text / vsTokenId（供插入与 HTML 输出） */
export type CoinMentionFeedObjectItem = CoinMentionFeedItem & {
  id: string
  text: string
  vsTokenId: string
}

/**
 * 注册币种提及在 data/getData 中的 HTML：`<span class="coin-item" data-coin-id>简称</span>`，并支持从该结构 upcast。
 */
export function registerCoinMentionHtmlConversion(editor: ClassicEditor) {
  editor.conversion.for('upcast').elementToAttribute({
    view: {
      name: 'span',
      classes: ['coin-item'],
      attributes: {
        'data-coin-id': true
      }
    },
    model: {
      key: 'mention',
      value: (viewElement: ViewElement) => {
        const coinId = viewElement.getAttribute('data-coin-id')
        if (!coinId) {
          return false
        }
        const firstChild = viewElement.getChild(0)
        if (!firstChild || !firstChild.is('$text')) {
          return false
        }
        const symbolText = firstChild.data
        return _addMentionAttributes(
          { id: `$${coinId}`, _text: symbolText },
          { vsTokenId: coinId, text: symbolText }
        )
      }
    },
    converterPriority: 'high'
  })

  editor.conversion.for('downcast').attributeToElement({
    model: 'mention',
    view: (mention, conversionApi) => {
      if (!mention?.vsTokenId) {
        return null
      }
      const { writer } = conversionApi
      return writer.createAttributeElement(
        'span',
        {
          'class': 'coin-item',
          'data-coin-id': mention.vsTokenId
        },
        { id: mention.uid, priority: 20 }
      )
    },
    converterPriority: 'high'
  })
}

/**
 * 必须在编辑器 `init` 阶段注册 HTML upcast/downcast；Vue 集成在 `create` 时即加载 `initialData`，
 * 若仅在 `@ready` 中调用 {@link registerCoinMentionHtmlConversion}，首次载入的 `<span class="coin-item">` 会被剥离。
 */
export class CoinMentionConversionPlugin extends Plugin {
  static get pluginName() {
    return 'CoinMentionConversion'
  }

  static get requires() {
    return [Mention] as const
  }

  init() {
    registerCoinMentionHtmlConversion(this.editor as ClassicEditor)
  }
}

export function useCoinMention() {
  const communityLayoutWrapperRef = inject<Ref<HTMLElement | null>>('communityLayoutWrapperRef')
  const communityStore = useCommunityStore()
  const queryText = ref<string>('')
  const { loading, data, send } = useRequest(() => api_queryCoin({
    page: 1,
    pageSize: 20,
    search: queryText.value
  }), {
    immediate: false,
    initialData: () => []
  })
  async function getFeedItems(text: string) {
    // Mention 的正则会匹配 `$` 后的任意字符（含空格）；一旦出现空白则不再请求并返回空列表，
    // CKEditor 会在 feed 为空时收起提及面板（见 MentionUI#_handleFeedResponse）。
    if (/\s/.test(text)) {
      return []
    }
    queryText.value = text
    await send()
    const list = data.value?.list ?? []
    return list.map(
      (coin: CoinMentionFeedItem): CoinMentionFeedObjectItem => ({
        ...coin,
        id: `$${coin.vsTokenId}`,
        text: `$${coin.symbol}`,
        vsTokenId: coin.vsTokenId
      })
    )
  }
  function formatFeedItems(item: MentionFeedObjectItem) {
    const appStore = useAppStore()
    const items = item as CoinMentionFeedObjectItem
    const coinWrapper = document.createElement('div')
    const coinLeft = document.createElement('div')
    const coinInfo = document.createElement('div')
    coinWrapper.classList.add(appStore.isRunInApp ? 'app-coin-mention-item' : 'coin-mention-item')
    coinLeft.classList.add('coin-mention-item-left')
    coinInfo.classList.add('coin-mention-item-info')
    // coin 图标：接口 icon 经媒体白名单，禁止 javascript: / 未授权域名
    const coinIcon = document.createElement('img')
    const safeIcon = sanitizeMediaUrl(items.icon, 'image')
    if (safeIcon !== BLOCKED_MEDIA_PLACEHOLDER) {
      coinIcon.src = safeIcon
      coinIcon.setAttribute('referrerpolicy', 'no-referrer')
      coinIcon.classList.add('coin-mention-item-icon')
      coinLeft.appendChild(coinIcon)
    }
    // coin 全称
    const coinName = document.createElement('span')
    coinName.classList.add('coin-mention-item-name')
    coinName.textContent = items.name
    // coin 简称
    const coinSymbol = document.createElement('span')
    coinSymbol.classList.add('coin-mention-item-symbol')
    coinSymbol.textContent = items.symbol
    // coin 市值
    const coinMarketCap = document.createElement('span')
    coinMarketCap.classList.add('coin-mention-item-market-cap')
    coinMarketCap.textContent = $b(items.marketCap).toFormatKMB({ decimalPlaces: 2 })
    coinInfo.appendChild(coinSymbol)
    coinInfo.appendChild(coinName)
    coinLeft.appendChild(coinInfo)
    coinWrapper.appendChild(coinLeft)
    coinWrapper.appendChild(coinMarketCap)
    return coinWrapper
  }
  function getHoverEventElement(target: EventTarget | null): HTMLElement | null {
    if (!target || !(target instanceof Node)) return null
    if (target instanceof HTMLElement) return target
    return target.parentElement
  }
  
  function calculateCoinInfoPosition(targetEl: HTMLElement) {
    const targetRect = targetEl.getBoundingClientRect()
    const communityLayoutWrapperRect = communityLayoutWrapperRef?.value?.getBoundingClientRect() || { left: 0, top: 0 }
    return {
      left: targetRect.left - communityLayoutWrapperRect.left,
      top: (targetRect.top + targetRect.height + 10) - communityLayoutWrapperRect.top
    }
  }
  function showCoinInfoCard(targetEl: HTMLElement, vsTokenId: string) {
    clearHideCoinInfoTimer()
    const position = calculateCoinInfoPosition(targetEl)
    communityStore.setCoinInfoCard(true, vsTokenId, position)
  }
  function scheduleHideCoinInfoCard() {
    clearHideCoinInfoTimer()
    hideCoinInfoTimer = setTimeout(() => {
      hideCoinInfoTimer = null
      communityStore.setCoinInfoCard(false)
    }, HIDE_COIN_INFO_DELAY_MS)
  }
  function cancelHideCoinInfoCard() {
    clearHideCoinInfoTimer()
  }
  function hideCoinInfoCardNow() {
    clearHideCoinInfoTimer()
    communityStore.setCoinInfoCard(false)
  }
  // 事件委托定位代币提及元素获取必须参数
  function handlePreviewCoinMouseOver(event: MouseEvent, root: HTMLElement | null | undefined) {
    if (!root) return
    const el = getHoverEventElement(event.target)
    if (!el || !root.contains(el)) return
    const anchor = el.closest('span[data-coin-id]') as HTMLElement | null
    if (!anchor || !root.contains(anchor)) return
    const vsTokenId = anchor.getAttribute('data-coin-id')
    if (!vsTokenId) return
    showCoinInfoCard(anchor, vsTokenId)
  }
  function handlePreviewCoinMouseOut(event: MouseEvent, root: HTMLElement | null | undefined) {
    if (!root) return
    const el = getHoverEventElement(event.target)
    if (!el) return
    const fromCoin = el.closest('span[data-coin-id]') as HTMLElement | null
    if (!fromCoin || !root.contains(fromCoin)) return
    const related = getHoverEventElement(event.relatedTarget)
    if (related && fromCoin.contains(related)) return
    if (related instanceof Element && related.closest(`.${COIN_INFO_POPOVER_CLASS}`)) return
    scheduleHideCoinInfoCard()
  }
  return {
    getCoinMentionFeedItems: useDebounceFn(getFeedItems, 300),
    formatFeedItems,
    insertCoinMention,
    handlePreviewCoinMouseOver: useDebounceFn(handlePreviewCoinMouseOver, 300),
    handlePreviewCoinMouseOut,
    cancelHideCoinInfoCard,
    hideCoinInfoCardNow,
    getHoverEventElement
  }
}

/** 按 `$` + 当前输入长度，替换光标前的触发文本为代币提及 */
export function insertCoinMention(
  editor: ClassicEditor,
  item: CoinMentionFeedObjectItem,
  queryText = ''
) {
  const focus = editor.model.document.selection.focus
  if (!focus) return

  const replaceLength = 1 + String(queryText).length
  let range
  try {
    range = editor.model.createRange(focus.getShiftedBy(-replaceLength), focus)
  } catch {
    range = undefined
  }

  editor.execute('mention', {
    marker: '$',
    mention: {
      id: item.id,
      text: item.text,
      vsTokenId: item.vsTokenId
    },
    text: item.text,
    range
  })
}
