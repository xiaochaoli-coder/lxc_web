import type { ValueClawModePresetQuestion } from '@valulu/api/valueClaw'
import type { ValueClawPresetQuestionViewModel } from '../types'
import { parseI18nString } from '@/utils'

export function mapValueClawPresetQuestions(list: ValueClawModePresetQuestion[]): ValueClawPresetQuestionViewModel[] {
  return list
    .map(item => ({
      id: item.id,
      mode: item.mode,
      title: item.title ? parseI18nString(item.title) : '',
      questionText: item.questionText ? parseI18nString(item.questionText) : ''
    }))
    .filter(item => item.questionText.trim().length > 0)
}
