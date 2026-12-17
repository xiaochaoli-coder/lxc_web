import { describe, expect, it, vi } from 'vitest'

import { checkEmail, checkInviteCode, checkPassword } from './validators'

vi.mock('@/utils/index.ts', () => ({
  $t: (key: string) => key
}))

describe('checkEmail', () => {
  it('returns error when value is empty', () => {
    expect(checkEmail('')).toEqual({
      result: false,
      message: 'login.enterEmail',
      type: 'error'
    })
  })

  it('returns true for valid email', () => {
    expect(checkEmail('a@b.co')).toBe(true)
    expect(checkEmail('user+tag@example.com')).toBe(true)
  })

  it('returns error for invalid email format', () => {
    expect(checkEmail('no-at')).toEqual({
      result: false,
      message: 'login.emailError',
      type: 'error'
    })
    expect(checkEmail('@nodomain.com')).toEqual({
      result: false,
      message: 'login.emailError',
      type: 'error'
    })
  })
})

describe('checkPassword', () => {
  it('returns error when value is empty', () => {
    expect(checkPassword('')).toEqual({
      result: false,
      message: 'login.enterPassword',
      type: 'error'
    })
  })

  it('returns true for valid password (8-24 chars, letter + digit + special)', () => {
    expect(checkPassword('Abcdef1!')).toBe(true)
    expect(checkPassword('Pass123_xy')).toBe(true)
  })

  it('returns error for invalid password', () => {
    expect(checkPassword('short1!')).toEqual({
      result: false,
      message: 'login.passwordError',
      type: 'error'
    })
    expect(checkPassword('nodigit!')).toEqual({
      result: false,
      message: 'login.passwordError',
      type: 'error'
    })
    expect(checkPassword('NOSPECIAL123')).toEqual({
      result: false,
      message: 'login.passwordError',
      type: 'error'
    })
  })
})

describe('checkInviteCode', () => {
  it('returns error when value is empty or whitespace only', () => {
    expect(checkInviteCode('')).toEqual({
      result: false,
      message: 'login.enterInviteCode',
      type: 'error'
    })
    expect(checkInviteCode('   ')).toEqual({
      result: false,
      message: 'login.enterInviteCode',
      type: 'error'
    })
  })

  it('returns true when trim() is non-empty', () => {
    expect(checkInviteCode('ABC123')).toBe(true)
    expect(checkInviteCode('  code  ')).toBe(true)
  })
})
