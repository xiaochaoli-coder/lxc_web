import type { ValueClawMessage } from '@valulu/api/valueClaw'
import { CodeType } from '@/utils/alova'
import { VALUE_CLAW_MESSAGE_ID_PREFIX } from '../config'
import { navigateValueClawRoute } from './navigate'

export interface ValueClawBubbleErrorCta {
  label: string
  onClick: () => void
}

export interface ValueClawBubbleErrorDefinition {
  /** 气泡正文；可接收服务端 msg */
  content: string | ((stateMsg?: string) => string)
  /** 可选行内 CTA */
  cta?: ValueClawBubbleErrorCta
}

export interface ResolvedValueClawBubbleError {
  messageId: string
  content: string
  cta?: ValueClawBubbleErrorCta
}

/** 气泡 CTA 跳转前钩子（如浮窗模式先关闭对话框） */
let beforeBubbleErrorCtaNavigate: (() => void) | undefined

export function setBeforeBubbleErrorCtaNavigate(handler: (() => void) | undefined) {
  beforeBubbleErrorCtaNavigate = handler
}

function runBubbleErrorCtaNavigate(navigate: () => void) {
  beforeBubbleErrorCtaNavigate?.()
  navigate()
}

export const VALUE_CLAW_REST_BUBBLE_ERRORS: Partial<Record<CodeType, ValueClawBubbleErrorDefinition>> = {
  [CodeType.VALUE_CLAW_AI_SERVICE_NOT_ACTIVE]: {
    content: () => $t('error.valueClawAiServiceNotActive')
  },
  [CodeType.VALUE_CLAW_CHAT_QUOTA_EXHAUSTED]: {
    content: () => $t('valueClaw.blockedHasIdentityNoQuotaBody'),
    cta: {
      label: $t('valueClaw.blockedHasIdentityNoQuotaCta'),
      onClick() {
        runBubbleErrorCtaNavigate(() => {
          navigateValueClawRoute('ValueClawCredit')
        })
      }
    }
  },
  [CodeType.VALUE_CLAW_SERVICE_BUSY]: {
    content: () => $t('error.valueClawServiceBusy')
  },
  [CodeType.VALUE_CLAW_AI_SERVICE_ERROR]: {
    content: () => $t('error.valueClawAiServiceError')
  },
  [CodeType.VALUE_CLAW_AI_RESPONSE_TIMEOUT]: {
    content: () => $t('error.valueClawAiResponseTimeout')
  }
}

function resolveContent(
  definition: ValueClawBubbleErrorDefinition,
  stateMsg?: string
): string {
  if (typeof definition.content === 'function')
    return definition.content(stateMsg)
  return definition.content
}

export function resolveRestBubbleError(
  code: number,
  stateMsg?: string
): ResolvedValueClawBubbleError | null {
  const definition = VALUE_CLAW_REST_BUBBLE_ERRORS[code as CodeType]
  if (!definition)
    return null
  return {
    messageId: `${VALUE_CLAW_MESSAGE_ID_PREFIX.ERROR_REST}${code}`,
    content: resolveContent(definition, stateMsg),
    cta: definition.cta
  }
}

export function isBubbleErrorMessage(msg: ValueClawMessage): boolean {
  return msg.messageId.startsWith(VALUE_CLAW_MESSAGE_ID_PREFIX.ERROR_REST)
    || msg.messageId.startsWith(VALUE_CLAW_MESSAGE_ID_PREFIX.ERROR_WS)
}

export function getBubbleErrorCta(messageId: string): ValueClawBubbleErrorCta | null {
  const restPrefix = VALUE_CLAW_MESSAGE_ID_PREFIX.ERROR_REST
  if (!messageId.startsWith(restPrefix))
    return null
  const code = Number(messageId.slice(restPrefix.length))
  if (!Number.isFinite(code))
    return null
  return VALUE_CLAW_REST_BUBBLE_ERRORS[code as CodeType]?.cta ?? null
}
