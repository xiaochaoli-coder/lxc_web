export interface FormData {
  id?: string
  symbol: string
  keyword?: number
  address: string
  chains: string[]
  tag: string
  desc: string
  open: boolean
}

export interface Props {
  visible: boolean
  allChains?: string[]
  isSync?: boolean
  data?: FormData
}
