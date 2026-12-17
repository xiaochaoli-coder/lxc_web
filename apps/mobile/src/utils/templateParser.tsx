import { UniRichText, UniText, UniView } from '@/components/TsxHelper'

export interface TemplateParserConfig {
  /** 自定义匹配正则表达式，用于分割模板字符串，默认为 /({{[^}]+}})/g */
  splitPattern?: RegExp
  /** 自定义提取正则表达式，用于提取占位符内容，默认为 /{{(.*?)}}/ */
  extractPattern?: RegExp
  /** 自定义提取函数，用于从匹配结果中提取策略键名 */
  extractKey?: (match: RegExpMatchArray) => string | null
  /** 根节点透传属性（class、style 等），与 PC 端 parser(rootAttrs) 对齐 */
  rootAttrs?: Record<string, unknown>
}

type StrategyCallback<T = any> = (options: T) => any

const DEFAULT_SPLIT_PATTERN = /({{[^}]+}})/g
const DEFAULT_EXTRACT_PATTERN = /{{(.*?)}}/
const DEFAULT_EXTRACT_KEY = (match: RegExpMatchArray) => match[1] ?? null

export default class TemplateParser<T = any> {
  #templateStr: string
  #options: T
  #strategy = new Map<string, StrategyCallback<T>>()

  /** 为 true 时，策略返回的字符串按富文本解析（rich-text / nodes）；VNode 仍作为子节点渲染 */
  richOutput = false

  constructor(template: string, options?: T) {
    this.#templateStr = template
    this.#options = options as T
  }

  setStrategy(key: string, callback: StrategyCallback<T>) {
    this.#strategy.set(key, callback)
    return this
  }

  #renderStrategySpan(chunk: unknown, index: number) {
    if (typeof chunk === 'object' && chunk !== null) {
      return <UniText key={index}>{chunk as any}</UniText>
    }
    if (this.richOutput) {
      return (
        <UniView key={index} style="display: inline">
          <UniRichText nodes={String(chunk ?? '')} />
        </UniView>
      )
    }
    return <UniText key={index}>{String(chunk ?? '')}</UniText>
  }

  parser(config?: TemplateParserConfig) {
    const rootAttrs = config?.rootAttrs
    if (!this.#templateStr) return <UniView {...rootAttrs}></UniView>

    const splitPattern = config?.splitPattern ?? DEFAULT_SPLIT_PATTERN
    const extractPattern = config?.extractPattern ?? DEFAULT_EXTRACT_PATTERN
    const extractKey = config?.extractKey ?? DEFAULT_EXTRACT_KEY

    const templates = this.#templateStr.split(splitPattern).filter(Boolean)

    return (
      <UniView {...rootAttrs}>
        {templates.map((value, index) => {
          const matchArray = value.match(extractPattern)
          if (!matchArray) return <UniText key={index}>{value}</UniText>

          const strategyKey = extractKey(matchArray)

          if (strategyKey && this.#strategy.has(strategyKey)) {
            const chunk = this.#strategy.get(strategyKey)!(this.#options)
            return this.#renderStrategySpan(chunk, index)
          }

          return <UniText key={index}>{value}</UniText>
        })}
      </UniView>
    )
  }
}
