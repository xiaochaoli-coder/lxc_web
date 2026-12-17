import type { LocaleType } from '@valulu/enums'

type specialTag = 'tradeType' | 'source' | 'fundsMovementType' | 'potential' | 'score'

export interface Template {
  title: {
    [key in LocaleType]: string
  }
  content: {
    [key in LocaleType]: string
  }
  tags: Array<{
    label: {
      [key in LocaleType]: string
    }
    className: 'primary' | 'tertiary' | 'teal' | 'sky' | 'blue' | 'success' | 'warning' | 'error' | 'mark'
  } | specialTag>
}
