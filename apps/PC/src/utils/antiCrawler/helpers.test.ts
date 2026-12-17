import { describe, expect, it } from 'vitest'
import { buildReportId, normalizeApiPath } from './helpers'

describe('antiCrawler helpers', () => {
  it('buildReportId is deterministic', () => {
    const first = buildReportId('fp', 'sess', 1783318500000)
    const second = buildReportId('fp', 'sess', 1783318500000)
    expect(first).toBe(second)
    expect(first).toHaveLength(64)
  })

  it('normalizeApiPath strips query and keeps pathname', () => {
    expect(normalizeApiPath('/api/vs-token/detail?foo=1')).toBe('/api/vs-token/detail')
    expect(normalizeApiPath('https://api.valuescan.io/api/vs-token/detail?foo=1')).toBe('/api/vs-token/detail')
  })
})
