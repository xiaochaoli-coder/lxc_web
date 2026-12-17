export function validationEmail(value: any, rule: any): boolean | Promise<any> {
  const reg = /^[\w.%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i
  return reg.test(value)
}

export function validationPassword(value: any, rule: any): boolean | Promise<any> {
  const reg = /^(?=.*[a-z])(?=.*\d)(?=.*[\W_]).{8,24}$/i
  return reg.test(value)
}
