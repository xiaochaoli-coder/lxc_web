const DEFAULT_LEARN_GITBOOK_HOME_URL = 'https://valuescan-1.gitbook.io/valuescan'

export const LEARN_GITBOOK_HOME_URL = (
  import.meta.env.VITE_LEARN_GITBOOK_HOME_URL || DEFAULT_LEARN_GITBOOK_HOME_URL
).replace(/\/$/, '')

export const LEARN_GITBOOK_PATHS = {
  FUND_MOVE: 'wu-yi-dong-kan-zhang-jian-kong',
  OPPORTUNITY: 'liu-ji-hui-kan-zhang-jian-kong',
  RISK: 'qi-feng-xian-kan-die-jian-kong',
  DETAIL: 'ba-zhu-li-ya-li-zhi-cheng-wei-jie-du',
  TELEGRAM_BOT: 'telegram-bot-she-zhi'
} as const

export function getLearnGitbookUrl(path?: string) {
  if (!path)
    return LEARN_GITBOOK_HOME_URL
  const segment = path.startsWith('/') ? path.slice(1) : path
  return `${LEARN_GITBOOK_HOME_URL}/${segment}`
}
