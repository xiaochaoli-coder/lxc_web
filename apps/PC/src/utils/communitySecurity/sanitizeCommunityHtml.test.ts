/** @vitest-environment happy-dom */
import { describe, expect, it } from 'vitest'
import {
  BLOCKED_MEDIA_PLACEHOLDER,
  isAllowedExternalResource,
  sanitizeCommunityHtml,
  sanitizeMediaUrl,
  stripHtmlToText,
  tryParseUrl
} from './index'

describe('sanitizeCommunityHtml', () => {
  it('strips script and event handlers in comment scene', () => {
    const dirty = '<p onclick="alert(1)">hi<script>alert(2)</script></p><img src=x onerror=alert(3)>'
    const clean = sanitizeCommunityHtml(dirty, 'comment')
    expect(clean).not.toMatch(/script/i)
    expect(clean).not.toMatch(/onerror/i)
    expect(clean).not.toMatch(/onclick/i)
    expect(clean).not.toMatch(/<img/i)
    expect(clean).toContain('hi')
  })

  it('keeps bold and italic in comment scene', () => {
    const html = '<p><strong>a</strong><em>b</em><i>c</i><b>d</b></p>'
    const clean = sanitizeCommunityHtml(html, 'comment')
    expect(clean).toContain('<strong>')
    expect(clean).toContain('<em>')
  })

  it('removes links and class from comment scene', () => {
    const html = '<p class="x"><a href="https://evil.com">x</a></p>'
    const clean = sanitizeCommunityHtml(html, 'comment')
    expect(clean).not.toMatch(/<a/i)
    expect(clean).not.toMatch(/class=/)
  })

  it('blocks javascript and data urls on anchors', () => {
    const dirty = '<p><a href="javascript:alert(1)">x</a><a href="data:text/html,hi">y</a></p>'
    const clean = sanitizeCommunityHtml(dirty, 'post-preview')
    expect(clean).not.toMatch(/javascript:/i)
    expect(clean).not.toMatch(/data:text/i)
  })

  it('hardens https external links', () => {
    const html = '<p><a href="https://example.com/path">go</a></p>'
    const clean = sanitizeCommunityHtml(html, 'post-preview')
    expect(clean).toContain('target="_blank"')
    expect(clean).toContain('noopener')
    expect(clean).toContain('noreferrer')
    expect(clean).toContain('nofollow')
    expect(clean).toContain('ugc')
    expect(clean).toContain('referrerpolicy="no-referrer"')
  })

  it('strips protocol-relative urls', () => {
    const html = '<p><a href="//evil.com">x</a></p>'
    const clean = sanitizeCommunityHtml(html, 'article-detail')
    expect(clean).not.toContain('evil.com')
  })

  it('preserves coin and topic mention spans in preview', () => {
    const html = '<p><span class="coin-item" data-coin-id="btc">$BTC</span><span class="topic-item" data-topic-key="defi">#defi</span></p>'
    const clean = sanitizeCommunityHtml(html, 'post-preview')
    expect(clean).toContain('data-coin-id="btc"')
    expect(clean).toContain('data-topic-key="defi"')
  })

  it('removes img and table from post-preview', () => {
    const html = '<p>hi</p><img src="https://static.valuescan.io/a.png"><table><tr><td>1</td></tr></table>'
    const clean = sanitizeCommunityHtml(html, 'post-preview')
    expect(clean).not.toMatch(/<img/i)
    expect(clean).not.toMatch(/<table/i)
  })

  it('allows whitelisted article images and blocks others', () => {
    const html = `
      <p>a</p>
      <img src="https://static.valuescan.io/a.png" />
      <img src="https://evil.com/x.png" />
      <img src="https://cdn.gitbook.com/x.png" />
    `
    const clean = sanitizeCommunityHtml(html, 'article-detail')
    expect(clean).toContain('https://static.valuescan.io/a.png')
    expect(clean).toContain('loading="lazy"')
    expect(clean).not.toContain('evil.com')
    expect(clean).not.toContain('cdn.gitbook.com')
    expect(clean).toContain(BLOCKED_MEDIA_PLACEHOLDER)
  })

  it('allows images.gitbook.com exact host for article images', () => {
    const html = '<img src="https://images.gitbook.com/photo.png" />'
    const clean = sanitizeCommunityHtml(html, 'article-detail')
    expect(clean).toContain('https://images.gitbook.com/photo.png')
  })

  it('allows whitelisted article videos and removes others', () => {
    const html = `
      <p>v</p>
      <video src="https://static.valuescan.io/a.mp4" controls></video>
      <video src="https://evil.com/a.mp4" controls></video>
      <video src="https://images.gitbook.com/a.mp4" controls></video>
    `
    const clean = sanitizeCommunityHtml(html, 'article-detail')
    expect(clean).toContain('https://static.valuescan.io/a.mp4')
    expect(clean).not.toContain('evil.com')
    expect(clean).not.toContain('images.gitbook.com')
  })

  it('preserves mediaEmbed oembed with whitelisted url for article-detail', () => {
    const html = '<figure class="media"><oembed url="https://static.valuescan.io/test/post/media/a.mp4"></oembed></figure>'
    const clean = sanitizeCommunityHtml(html, 'article-detail')
    expect(clean).toContain('<oembed')
    expect(clean).toContain('url="https://static.valuescan.io/test/post/media/a.mp4"')
    expect(clean).toContain('figure')
  })

  it('removes oembed with non-allowlisted url and empty figure', () => {
    const html = '<figure class="media"><oembed url="https://evil.com/a.mp4"></oembed></figure>'
    const clean = sanitizeCommunityHtml(html, 'article-detail')
    expect(clean).not.toContain('oembed')
    expect(clean).not.toContain('evil.com')
    expect(clean).not.toContain('figure')
  })

  it('strips oembed from post-preview', () => {
    const html = '<p>hi</p><figure class="media"><oembed url="https://static.valuescan.io/a.mp4"></oembed></figure>'
    const clean = sanitizeCommunityHtml(html, 'post-preview')
    expect(clean).not.toContain('oembed')
    expect(clean).not.toContain('figure')
    expect(clean).toContain('hi')
  })
})

describe('sanitizeMediaUrl', () => {
  it('rejects javascript and non-allowlisted hosts', () => {
    expect(sanitizeMediaUrl('javascript:alert(1)')).toBe(BLOCKED_MEDIA_PLACEHOLDER)
    expect(sanitizeMediaUrl('https://evil.com/a.png')).toBe(BLOCKED_MEDIA_PLACEHOLDER)
    expect(sanitizeMediaUrl('https://static.valuescan.io/a.png')).toBe('https://static.valuescan.io/a.png')
  })

  it('rejects gitbook images for video type', () => {
    const url = tryParseUrl('https://images.gitbook.com/a.png')!
    expect(isAllowedExternalResource(url, 'video')).toBe(false)
    expect(sanitizeMediaUrl('https://images.gitbook.com/a.png', 'video')).toBe(BLOCKED_MEDIA_PLACEHOLDER)
  })

  it('allows blob urls for image/video local preview', () => {
    const blobUrl = 'blob:https://valuescan.io/550e8400-e29b-41d4-a716-446655440000'
    expect(sanitizeMediaUrl(blobUrl, 'video')).toBe(blobUrl)
    expect(sanitizeMediaUrl(blobUrl, 'image')).toBe(blobUrl)
    expect(sanitizeMediaUrl(blobUrl, 'frame')).toBe(BLOCKED_MEDIA_PLACEHOLDER)
  })
})

describe('stripHtmlToText', () => {
  it('strips tags', () => {
    expect(stripHtmlToText('<p>hello <b>world</b></p>')).toBe('hello world')
  })
})
