export function checkEmail(value: string) {
  if (value === '') {
    return { result: false, message: $t('login.enterEmail'), type: 'error' as const }
  } else {
    const reg = /^[\w.%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i
    if (reg.test(value)) {
      return true
    } else {
      return { result: false, message: $t('login.emailError'), type: 'error' as const }
    }
  }
}

export function checkPassword(value: string) {
  if (value === '') {
    return { result: false, message: $t('login.enterPassword'), type: 'error' as const }
  } else {
    const reg = /^(?=.*[a-z])(?=.*\d)(?=.*[\W_]).{8,24}$/i
    if (reg.test(value)) {
      return true
    } else {
      return { result: false, message: $t('login.passwordError'), type: 'error' as const }
    }
  }
}

export function checkInviteCode(value: string) {
  if (value.trim() === '') {
    return { result: false, message: $t('login.enterInviteCode'), type: 'error' as const }
  } else {
    return true
  }
}
