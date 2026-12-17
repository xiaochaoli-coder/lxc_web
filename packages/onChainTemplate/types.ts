import type { LocaleType } from '@valulu/enums'

export interface Template {
  title: {
    [key in LocaleType]: string
  }
  content: {
    [key in LocaleType]: string
  }
}
