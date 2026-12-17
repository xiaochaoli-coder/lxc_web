import { RxStomp } from '@stomp/rx-stomp'

const stompClient = new RxStomp()

const wsProtocol = window.location.protocol === 'https:' ? 'wss' : 'ws'
const wsUrl = import.meta.env.VITE_WS_BASE_URL || `${wsProtocol}://${window.location.host}/api/websocket`

stompClient.configure({
  brokerURL: wsUrl,
  heartbeatIncoming: 30000,
  heartbeatOutgoing: 30000
})

stompClient.activate()

export default stompClient
