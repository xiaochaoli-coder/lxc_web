import type { LocaleType } from '@valulu/enums'

export enum TourStep {
  Q1 = 'q1',
  Q2 = 'q2',
  Q3 = 'q3',
  Q4 = 'q4',
  A1 = 'a1',
  A2 = 'a2',
  A3 = 'a3',
  A4 = 'a4',
  A5 = 'a5',
  A6 = 'a6'
}

export interface TourQuestion {
  question: string
  desc: string
  options: string[]
}

export interface TourAnswer {
  img: string
  justImg?: boolean
  tip: string
  answer: (locale: LocaleType) => string
}
