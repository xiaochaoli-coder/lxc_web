import type { ValueClawModePresetQuestion } from '@valulu/api/valueClaw'
import { parseI18nString } from '@/utils'

export interface ValueClawPresetQuestionViewModel {
  id: number
  mode: ValueClawModePresetQuestion['mode']
  title: string
  questionText: string
  sort: number
}

/** 将接口原始项转为当前语言可展示/可发送的视图模型 */
export function mapValueClawPresetQuestionItem(
  item: ValueClawModePresetQuestion
): ValueClawPresetQuestionViewModel {
  return {
    ...item,
    title: parseI18nString(item.title),
    questionText: parseI18nString(item.questionText)
  }
}

export function mapValueClawPresetQuestions(
  list: ValueClawModePresetQuestion[] | undefined
): ValueClawPresetQuestionViewModel[] {
  return (list ?? []).map(mapValueClawPresetQuestionItem)
}
