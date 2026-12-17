interface ImportMetaEnv {
  VITE_APP_VERSION: string
  readonly VITE_APP_TITLE: string
  readonly VITE_AI_CHAT_SESSION_ID_PREFIX?: string
  readonly VITE_CHAT_BASE_URL: string
  /** ValueClaw stream：`ws://`/`wss://` 完整基址，或开发用同源前缀如 `/stream`（见 `buildValueClawWebSocketUrl`） */
  readonly VITE_STREAM_WS_URL: string
  readonly VITE_BASE_URL: string
  readonly VITE_TD_APP_ID: string
  readonly VITE_ANDROID_DOWNLOAD_URL: string
  readonly VITE_IOS_DOWNLOAD_URL: string
  readonly VITE_COZE_ID: string
  readonly VITE_OPEN_API_DOC_URL: string
  readonly VITE_DEVICE_FINGERPRINT_VERSION: string
  readonly VITE_FAST_API_BITGET_REGISTER_URL: string
}
