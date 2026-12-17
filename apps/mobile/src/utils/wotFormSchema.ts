import type { FormSchema, FormSchemaIssue } from '@wot-ui/ui/components/wd-form/types'

export interface LegacyFormRule {
  required?: boolean
  message?: string
  validator?: (value: unknown, rule?: LegacyFormRule) => boolean | Promise<unknown>
}

export type LegacyFormRules = Record<string, LegacyFormRule[]>

function isEmptyValue(value: unknown) {
  if (value == null || value === '') return true
  if (Array.isArray(value) && !value.length) return true
  return false
}

export function legacyRulesToSchema(
  rules: LegacyFormRules,
  options?: { isRequired?: FormSchema['isRequired'] }
): FormSchema {
  return {
    async validate(model) {
      const issues: FormSchemaIssue[] = []

      for (const [prop, propRules] of Object.entries(rules)) {
        const value = model[prop]

        for (const rule of propRules) {
          if (rule.required && isEmptyValue(value)) {
            if (rule.message) {
              issues.push({ path: [prop], message: rule.message })
            }
            break
          }

          if (!rule.validator) continue

          try {
            const result = await rule.validator(value, rule)
            if (result === false) {
              if (rule.message) {
                issues.push({ path: [prop], message: rule.message })
              }
              break
            }
          } catch (error) {
            const message = error instanceof Error ? error.message : String(error)
            issues.push({ path: [prop], message: message || rule.message || '' })
            break
          }
        }
      }

      return issues
    },
    isRequired: options?.isRequired ?? ((path: string) => {
      return rules[path]?.some(rule => rule.required) ?? false
    })
  }
}
