import { alova } from '../../provider'

export function api_getDenseAreaKLineHistory(data: object) {
  return alova.Post<any>('/dense/getDenseAreaKLineHistory', data, { shareRequest: false })
}
