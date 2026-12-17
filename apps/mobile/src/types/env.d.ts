interface ImportMetaEnv {
  readonly VITE_APP_VERSION: string
  readonly VITE_BASE_URL_H5: string
  readonly VITE_BASE_URL_APP: string
  readonly VITE_APP_TITLE: string
  readonly VITE_COZE_ID: string
  readonly VITE_WEB_URL: string
  readonly VITE_LEARN_GITBOOK_HOME_URL: string
  readonly VITE_FAST_API_BITGET_REGISTER_URL: string
  /** App / 非 H5 使用的 stream 网关（根 `.env`，可被 mode 覆盖） */
  readonly VITE_STREAM_WS_URL_APP: string
  /** H5 使用的 stream（按 mode 在 `.env.development` / `.env.*Production`） */
  readonly VITE_STREAM_WS_URL_H5: string
}
