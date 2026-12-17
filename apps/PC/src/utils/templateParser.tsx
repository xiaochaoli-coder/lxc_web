export default class TemplateParser {
  #templateStr: string
  #options: any
  #strategy = new Map<string, (...args: Array<any>) => any>()

  /** 为 true 时，策略返回的字符串按 HTML 解析（等同 v-html）；VNode 仍作为子节点渲染 */
  richOutput = false

  constructor(template: string, options?: any) {
    this.#templateStr = template
    this.#options = options
  }

  setStrategy(key: string, callback: (...args: Array<any>) => any) {
    this.#strategy.set(key, callback)
  }

  #renderStrategySpan(chunk: unknown) {
    if (typeof chunk === 'object' && chunk !== null) {
      return <span>{chunk as any}</span>
    }
    if (this.richOutput) {
      return <span innerHTML={String(chunk ?? '')} />
    }
    return <span>{String(chunk ?? '')}</span>
  }

  parser(rootAttrs?: Record<string, unknown>) {
    if (!this.#templateStr) return <div {...rootAttrs}></div>
    const templates = this.#templateStr.split(/({{[^}]+}})/g).filter(Boolean)
    return (
      <div {...rootAttrs}>
        {templates.map(value => {
          const matchArray = value.match(/{{(.*?)}}/)
          if (!matchArray) return <span>{value}</span>
          const [match, p1] = matchArray
          if (this.#strategy.has(p1)) {
            const chunk = this.#strategy.get(p1)!(this.#options)
            return this.#renderStrategySpan(chunk)
          }
          return <span>{match}</span>
        })}
      </div>
    )
  }
}
