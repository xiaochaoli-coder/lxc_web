import type { PluginOption } from 'vite'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { SOCIAL_LIST } from '@valulu/config'
import AutoImport from 'unplugin-auto-import/vite'
import Components from 'unplugin-vue-components/vite'
import { defineConfig } from 'vitepress'

const socialLinks = SOCIAL_LIST.map(v => ({
  icon: (function () {
    switch (v.icon) {
      case 'ExternalTelegram2Fill':
        return 'telegram'
      case 'ExternalTwitterXFill':
        return 'x'
      case 'ExternalDiscordFill':
        return 'discord'
      default:
        return ''
    }
  })(),
  link: v.url
}))

const __dirname = path.dirname(fileURLToPath(import.meta.url))

// https://vitepress.dev/reference/site-config
export default defineConfig({
  srcDir: 'docs',
  title: 'ValueScan 开放 API 文档',
  titleTemplate: false,
  description: 'API web site',

  head: [
    ['link', { rel: 'icon', href: '/favicon.ico' }]
  ],

  // 支持亮/暗主题切换（默认跟随系统，可点击导航栏切换）
  appearance: true,

  // 多语言：en-US / zh-CN / zh-TW / vi-VN，/ 自动重定向到 /en-US/
  locales: {
    'en-US': {
      label: 'English',
      lang: 'en-US',
      link: '/en-US/',
      title: 'ValueScan Open API',
      description: 'Blockchain data and intelligent signals — API documentation',
      themeConfig: {
        outline: { label: 'On this page' },
        nav: [
          { text: 'Home', link: '/en-US/' },
          { text: 'API reference', link: '/en-US/接口详情/代币信息/代币列表' }
        ],
        sidebar: [
          { text: 'Overview', link: '/en-US/概述' },
          { text: 'Quick start', link: '/en-US/快速入门' },
          { text: 'Basics', link: '/en-US/基础信息' },
          {
            text: 'Authentication',
            collapsed: true,
            items: [
              { text: 'End-to-end signing', link: '/en-US/身份验证/调用全流程' }
            ]
          },
          { text: 'Error handling', link: '/en-US/错误处理' },
          { text: 'Rate limits', link: '/en-US/速率限制' },
          { text: 'API reference overview', link: '/en-US/接口文档总览' },
          {
            text: 'API reference',
            collapsed: true,
            items: [
              {
                text: 'Token info',
                collapsed: true,
                items: [
                  { text: 'Token list', link: '/en-US/接口详情/代币信息/代币列表' },
                  { text: 'Token details', link: '/en-US/接口详情/代币信息/代币基本信息' }
                ]
              },
              {
                text: 'K-line',
                collapsed: true,
                items: [
                  { text: 'K-line data', link: '/en-US/接口详情/K 线/K 线数据' },
                  { text: 'K-line WS push', link: '/en-US/接口详情/K 线/K 线WS推送' }
                ]
              },
              {
                text: 'Fund data',
                collapsed: true,
                items: [
                  { text: 'Real-time accumulation', link: '/en-US/接口详情/资金数据/实时资金积累' },
                  { text: 'Fund snapshot', link: '/en-US/接口详情/资金数据/资金快照' },
                  { text: 'Sector fund list', link: '/en-US/接口详情/资金数据/板块资金列表' },
                  { text: 'Sector token funds', link: '/en-US/接口详情/资金数据/板块代币资金' },
                  { text: 'Fund / market cap ratio', link: '/en-US/接口详情/资金数据/资金市值比' }
                ]
              },
              {
                text: 'On-chain',
                collapsed: true,
                items: [
                  { text: 'Token flow', link: '/en-US/接口详情/链上数据/代币流向' },
                  { text: 'Whale cost trend', link: '/en-US/接口详情/链上数据/主力成本变化趋势' },
                  { text: 'Large transfers', link: '/en-US/接口详情/链上数据/大额交易' },
                  { text: 'Holder addresses', link: '/en-US/接口详情/链上数据/持币地址' },
                  { text: 'Balance trend', link: '/en-US/接口详情/链上数据/余额趋势' },
                  { text: 'P&L trend', link: '/en-US/接口详情/链上数据/盈亏趋势' },
                  { text: 'Holding cost trend', link: '/en-US/接口详情/链上数据/持仓成本趋势' },
                  { text: 'Transaction activity trend', link: '/en-US/接口详情/链上数据/交易行为趋势' }
                ]
              },
              {
                text: 'AI signals',
                collapsed: true,
                items: [
                  { text: 'Support & resistance', link: '/en-US/接口详情/AI 追踪/压力支撑位' },
                  { text: 'Whale behavior indicator', link: '/en-US/接口详情/AI 追踪/主力行为指标' },
                  { text: 'Opportunity token list', link: '/en-US/接口详情/AI 追踪/机会代币列表' },
                  { text: 'Opportunity token messages', link: '/en-US/接口详情/AI 追踪/机会代币消息' },
                  { text: 'Risk token list', link: '/en-US/接口详情/AI 追踪/风险代币列表' },
                  { text: 'Risk token messages', link: '/en-US/接口详情/AI 追踪/风险代币消息' },
                  { text: 'Fund anomaly list', link: '/en-US/接口详情/AI 追踪/资金异动列表' },
                  { text: 'Fund anomaly messages', link: '/en-US/接口详情/AI 追踪/资金异动消息' },
                  { text: 'Market analysis subscription', link: '/en-US/接口详情/AI 追踪/大盘分析订阅' },
                  { text: 'New market analysis SSE subscription', link: '/en-US/接口详情/AI 追踪/新大盘分析SSE订阅' },
                  { text: 'Market analysis list', link: '/en-US/接口详情/AI 追踪/大盘解析列表' },
                  { text: 'New market analysis list', link: '/en-US/接口详情/AI 追踪/新大盘分析列表' },
                  { text: 'Token signal subscription', link: '/en-US/接口详情/AI 追踪/代币信号订阅' },
                  { text: 'Social sentiment', link: '/en-US/接口详情/AI 追踪/社媒情绪' }
                ]
              },
              {
                text: 'Account information',
                collapsed: true,
                items: [
                  { text: 'Open platform balance', link: '/en-US/接口详情/账户信息/开放平台余额' }
                ]
              },
              {
                text: 'Strategy copy-trading',
                collapsed: true,
                items: [
                  { text: 'Strategy list', link: '/en-US/接口详情/策略跟单/策略列表' },
                  { text: 'Strategy details', link: '/en-US/接口详情/策略跟单/策略详情' }
                ]
              }
            ]
          },
          {
            text: 'Enumerations',
            collapsed: true,
            items: [
              { text: 'TradeType', link: '/en-US/枚举定义/TradeType 字段说明' },
              { text: 'TimeParticleEnum', link: '/en-US/枚举定义/TimeParticleEnum 字段说明' },
              { text: 'BucketType', link: '/en-US/枚举定义/BucketType 字段说明' },
              { text: 'ChanceMessageType', link: '/en-US/枚举定义/ChanceMessageType 字段说明' },
              { text: 'FundsMovementType', link: '/en-US/枚举定义/FundsMovementType 字段说明' },
              { text: 'KlineType', link: '/en-US/枚举定义/KlineType 字段说明' },
              { text: 'PriceMarketType', link: '/en-US/枚举定义/PriceMarketType 字段说明' },
              { text: 'RiskMessageType', link: '/en-US/枚举定义/RiskMessageType 字段说明' }
            ]
          },
          { text: 'FAQ', link: '/en-US/常见问题' },
          { text: 'Changelog', link: '/en-US/更新日志' },
          { text: 'Support & contact', link: '/en-US/支持与联系' }
        ],
        socialLinks
      }
    },
    'zh-CN': {
      label: '简体中文',
      lang: 'zh-CN',
      link: '/zh-CN/',
      title: 'ValueScan 开放 API 文档',
      description: '一站式区块链数据与智能信号 API 文档',
      themeConfig: {
        outline: { label: '本页目录' },
        nav: [
          { text: '首页', link: '/zh-CN/' },
          { text: '接口详情', link: '/zh-CN/接口详情/代币信息/代币列表' }
        ],
        sidebar: [
          { text: '概述', link: '/zh-CN/概述' },
          { text: '快速入门', link: '/zh-CN/快速入门' },
          { text: '基础信息', link: '/zh-CN/基础信息' },
          {
            text: '身份验证',
            collapsed: true,
            items: [
              { text: '调用全流程', link: '/zh-CN/身份验证/调用全流程' }
            ]
          },
          { text: '错误处理', link: '/zh-CN/错误处理' },
          { text: '速率限制', link: '/zh-CN/速率限制' },
          { text: '接口文档总览', link: '/zh-CN/接口文档总览' },
          {
            text: '接口详情',
            collapsed: true,
            items: [
              {
                text: '代币信息',
                collapsed: true,
                items: [
                  { text: '代币列表', link: '/zh-CN/接口详情/代币信息/代币列表' },
                  { text: '代币基本信息', link: '/zh-CN/接口详情/代币信息/代币基本信息' }
                ]
              },
              {
                text: 'K 线',
                collapsed: true,
                items: [
                  { text: 'K 线数据', link: '/zh-CN/接口详情/K 线/K 线数据' },
                  { text: 'K 线 WS 推送', link: '/zh-CN/接口详情/K 线/K 线WS推送' }
                ]
              },
              {
                text: '资金数据',
                collapsed: true,
                items: [
                  { text: '实时资金积累', link: '/zh-CN/接口详情/资金数据/实时资金积累' },
                  { text: '资金快照', link: '/zh-CN/接口详情/资金数据/资金快照' },
                  { text: '板块资金列表', link: '/zh-CN/接口详情/资金数据/板块资金列表' },
                  { text: '板块代币资金', link: '/zh-CN/接口详情/资金数据/板块代币资金' },
                  { text: '资金市值比', link: '/zh-CN/接口详情/资金数据/资金市值比' }
                ]
              },
              {
                text: '链上数据',
                collapsed: true,
                items: [
                  { text: '代币流向', link: '/zh-CN/接口详情/链上数据/代币流向' },
                  { text: '主力成本变化趋势', link: '/zh-CN/接口详情/链上数据/主力成本变化趋势' },
                  { text: '大额交易', link: '/zh-CN/接口详情/链上数据/大额交易' },
                  { text: '持币地址', link: '/zh-CN/接口详情/链上数据/持币地址' },
                  { text: '余额趋势', link: '/zh-CN/接口详情/链上数据/余额趋势' },
                  { text: '盈亏趋势', link: '/zh-CN/接口详情/链上数据/盈亏趋势' },
                  { text: '持仓成本趋势', link: '/zh-CN/接口详情/链上数据/持仓成本趋势' },
                  { text: '交易行为趋势', link: '/zh-CN/接口详情/链上数据/交易行为趋势' }
                ]
              },
              {
                text: 'AI 追踪',
                collapsed: true,
                items: [
                  { text: '压力支撑位', link: '/zh-CN/接口详情/AI 追踪/压力支撑位' },
                  { text: '主力行为指标', link: '/zh-CN/接口详情/AI 追踪/主力行为指标' },
                  { text: '机会代币列表', link: '/zh-CN/接口详情/AI 追踪/机会代币列表' },
                  { text: '机会代币消息', link: '/zh-CN/接口详情/AI 追踪/机会代币消息' },
                  { text: '风险代币列表', link: '/zh-CN/接口详情/AI 追踪/风险代币列表' },
                  { text: '风险代币消息', link: '/zh-CN/接口详情/AI 追踪/风险代币消息' },
                  { text: '资金异动列表', link: '/zh-CN/接口详情/AI 追踪/资金异动列表' },
                  { text: '资金异动消息', link: '/zh-CN/接口详情/AI 追踪/资金异动消息' },
                  { text: '大盘分析订阅', link: '/zh-CN/接口详情/AI 追踪/大盘分析订阅' },
                  { text: '新大盘分析 SSE 订阅', link: '/zh-CN/接口详情/AI 追踪/新大盘分析SSE订阅' },
                  { text: '大盘解析列表', link: '/zh-CN/接口详情/AI 追踪/大盘解析列表' },
                  { text: '新大盘分析列表', link: '/zh-CN/接口详情/AI 追踪/新大盘分析列表' },
                  { text: '代币信号订阅', link: '/zh-CN/接口详情/AI 追踪/代币信号订阅' },
                  { text: '社媒情绪', link: '/zh-CN/接口详情/AI 追踪/社媒情绪' }
                ]
              },
              {
                text: '账户信息',
                collapsed: true,
                items: [
                  { text: '开放平台余额', link: '/zh-CN/接口详情/账户信息/开放平台余额' }
                ]
              },
              {
                text: '策略跟单',
                collapsed: true,
                items: [
                  { text: '策略列表', link: '/zh-CN/接口详情/策略跟单/策略列表' },
                  { text: '策略详情', link: '/zh-CN/接口详情/策略跟单/策略详情' }
                ]
              }
            ]
          },
          {
            text: '枚举定义',
            collapsed: true,
            items: [
              { text: 'TradeType 字段说明', link: '/zh-CN/枚举定义/TradeType 字段说明' },
              { text: 'TimeParticleEnum 字段说明', link: '/zh-CN/枚举定义/TimeParticleEnum 字段说明' },
              { text: 'BucketType 字段说明', link: '/zh-CN/枚举定义/BucketType 字段说明' },
              { text: 'ChanceMessageType 字段说明', link: '/zh-CN/枚举定义/ChanceMessageType 字段说明' },
              { text: 'FundsMovementType 字段说明', link: '/zh-CN/枚举定义/FundsMovementType 字段说明' },
              { text: 'KlineType 字段说明', link: '/zh-CN/枚举定义/KlineType 字段说明' },
              { text: 'PriceMarketType 字段说明', link: '/zh-CN/枚举定义/PriceMarketType 字段说明' },
              { text: 'RiskMessageType 字段说明', link: '/zh-CN/枚举定义/RiskMessageType 字段说明' }
            ]
          },
          { text: '常见问题', link: '/zh-CN/常见问题' },
          { text: '更新日志', link: '/zh-CN/更新日志' },
          { text: '支持与联系', link: '/zh-CN/支持与联系' }
        ],
        socialLinks
      }
    },
    'zh-TW': {
      label: '繁體中文',
      lang: 'zh-TW',
      link: '/zh-TW/',
      title: 'ValueScan 開放 API 文件',
      description: '一站式區塊鏈資料與智能訊號服務',
      themeConfig: {
        outline: { label: '本頁目錄' },
        nav: [
          { text: '首頁', link: '/zh-TW/' },
          { text: '介面詳情', link: '/zh-TW/接口详情/代币信息/代币列表' }
        ],
        sidebar: [
          { text: '概述', link: '/zh-TW/概述' },
          { text: '快速入門', link: '/zh-TW/快速入门' },
          { text: '基礎資訊', link: '/zh-TW/基础信息' },
          {
            text: '身份驗證',
            collapsed: true,
            items: [
              { text: '呼叫全流程', link: '/zh-TW/身份验证/调用全流程' }
            ]
          },
          { text: '錯誤處理', link: '/zh-TW/错误处理' },
          { text: '速率限制', link: '/zh-TW/速率限制' },
          { text: '介面文件總覽', link: '/zh-TW/接口文档总览' },
          {
            text: '介面詳情',
            collapsed: true,
            items: [
              {
                text: '代幣資訊',
                collapsed: true,
                items: [
                  { text: '代幣列表', link: '/zh-TW/接口详情/代币信息/代币列表' },
                  { text: '代幣基本資訊', link: '/zh-TW/接口详情/代币信息/代币基本信息' }
                ]
              },
              {
                text: 'K 線',
                collapsed: true,
                items: [
                  { text: 'K 線數據', link: '/zh-TW/接口详情/K 线/K 线数据' },
                  { text: 'K 線 WS 推送', link: '/zh-TW/接口详情/K 线/K 线WS推送' }
                ]
              },
              {
                text: '資金數據',
                collapsed: true,
                items: [
                  { text: '即時資金累積', link: '/zh-TW/接口详情/资金数据/实时资金积累' },
                  { text: '資金快照', link: '/zh-TW/接口详情/资金数据/资金快照' },
                  { text: '板塊資金列表', link: '/zh-TW/接口详情/资金数据/板块资金列表' },
                  { text: '板塊代幣資金', link: '/zh-TW/接口详情/资金数据/板块代币资金' },
                  { text: '資金市值比', link: '/zh-TW/接口详情/资金数据/资金市值比' }
                ]
              },
              {
                text: '鏈上數據',
                collapsed: true,
                items: [
                  { text: '代幣流向', link: '/zh-TW/接口详情/链上数据/代币流向' },
                  { text: '主力成本變化趨勢', link: '/zh-TW/接口详情/链上数据/主力成本变化趋势' },
                  { text: '大額交易', link: '/zh-TW/接口详情/链上数据/大额交易' },
                  { text: '持幣地址', link: '/zh-TW/接口详情/链上数据/持币地址' },
                  { text: '餘額趨勢', link: '/zh-TW/接口详情/链上数据/余额趋势' },
                  { text: '盈虧趨勢', link: '/zh-TW/接口详情/链上数据/盈亏趋势' },
                  { text: '持倉成本趨勢', link: '/zh-TW/接口详情/链上数据/持仓成本趋势' },
                  { text: '交易行為趨勢', link: '/zh-TW/接口详情/链上数据/交易行为趋势' }
                ]
              },
              {
                text: 'AI 追蹤',
                collapsed: true,
                items: [
                  { text: '壓力支撐位', link: '/zh-TW/接口详情/AI 追踪/压力支撑位' },
                  { text: '主力行為指標', link: '/zh-TW/接口详情/AI 追踪/主力行为指标' },
                  { text: '機會代幣列表', link: '/zh-TW/接口详情/AI 追踪/机会代币列表' },
                  { text: '機會代幣訊息', link: '/zh-TW/接口详情/AI 追踪/机会代币消息' },
                  { text: '風險代幣列表', link: '/zh-TW/接口详情/AI 追踪/风险代币列表' },
                  { text: '風險代幣訊息', link: '/zh-TW/接口详情/AI 追踪/风险代币消息' },
                  { text: '資金異動列表', link: '/zh-TW/接口详情/AI 追踪/资金异动列表' },
                  { text: '資金異動訊息', link: '/zh-TW/接口详情/AI 追踪/资金异动消息' },
                  { text: '大盤分析訂閱', link: '/zh-TW/接口详情/AI 追踪/大盘分析订阅' },
                  { text: '新大盤分析 SSE 訂閱', link: '/zh-TW/接口详情/AI 追踪/新大盘分析SSE订阅' },
                  { text: '大盤解析列表', link: '/zh-TW/接口详情/AI 追踪/大盘解析列表' },
                  { text: '新大盤分析列表', link: '/zh-TW/接口详情/AI 追踪/新大盘分析列表' },
                  { text: '代幣訊號訂閱', link: '/zh-TW/接口详情/AI 追踪/代币信号订阅' },
                  { text: '社媒情緒', link: '/zh-TW/接口详情/AI 追踪/社媒情绪' }
                ]
              },
              {
                text: '帳戶資訊',
                collapsed: true,
                items: [
                  { text: '開放平台餘額', link: '/zh-TW/接口详情/账户信息/开放平台余额' }
                ]
              },
              {
                text: '策略跟單',
                collapsed: true,
                items: [
                  { text: '策略列表', link: '/zh-TW/接口详情/策略跟单/策略列表' },
                  { text: '策略詳情', link: '/zh-TW/接口详情/策略跟单/策略详情' }
                ]
              }
            ]
          },
          {
            text: '列舉定義',
            collapsed: true,
            items: [
              { text: 'TradeType 欄位說明', link: '/zh-TW/枚举定义/TradeType 字段说明' },
              { text: 'TimeParticleEnum 欄位說明', link: '/zh-TW/枚举定义/TimeParticleEnum 字段说明' },
              { text: 'BucketType 欄位說明', link: '/zh-TW/枚举定义/BucketType 字段说明' },
              { text: 'ChanceMessageType 欄位說明', link: '/zh-TW/枚举定义/ChanceMessageType 字段说明' },
              { text: 'FundsMovementType 欄位說明', link: '/zh-TW/枚举定义/FundsMovementType 字段说明' },
              { text: 'KlineType 欄位說明', link: '/zh-TW/枚举定义/KlineType 字段说明' },
              { text: 'PriceMarketType 欄位說明', link: '/zh-TW/枚举定义/PriceMarketType 字段说明' },
              { text: 'RiskMessageType 欄位說明', link: '/zh-TW/枚举定义/RiskMessageType 字段说明' }
            ]
          },
          { text: '常見問題', link: '/zh-TW/常见问题' },
          { text: '更新日誌', link: '/zh-TW/更新日志' },
          { text: '支援與聯絡', link: '/zh-TW/支持与联系' }
        ],
        socialLinks
      }
    },
    'vi-VN': {
      label: 'Tiếng Việt',
      lang: 'vi-VN',
      link: '/vi-VN/',
      title: 'ValueScan Open API',
      description: 'Tài liệu API dữ liệu blockchain và tín hiệu thông minh',
      themeConfig: {
        outline: { label: 'Trên trang này' },
        nav: [
          { text: 'Trang chủ', link: '/vi-VN/' },
          { text: 'Chi tiết API', link: '/vi-VN/接口详情/代币信息/代币列表' }
        ],
        sidebar: [
          { text: 'Tổng quan', link: '/vi-VN/概述' },
          { text: 'Bắt đầu nhanh', link: '/vi-VN/快速入门' },
          { text: 'Thông tin cơ bản', link: '/vi-VN/基础信息' },
          {
            text: 'Xác thực',
            collapsed: true,
            items: [
              { text: 'Quy trình tích hợp', link: '/vi-VN/身份验证/调用全流程' }
            ]
          },
          { text: 'Xử lý lỗi', link: '/vi-VN/错误处理' },
          { text: 'Giới hạn tốc độ', link: '/vi-VN/速率限制' },
          { text: 'Tổng quan tài liệu API', link: '/vi-VN/接口文档总览' },
          {
            text: 'Chi tiết API',
            collapsed: true,
            items: [
              {
                text: 'Thông tin token',
                collapsed: true,
                items: [
                  { text: 'Danh sách token', link: '/vi-VN/接口详情/代币信息/代币列表' },
                  { text: 'Thông tin token chi tiết', link: '/vi-VN/接口详情/代币信息/代币基本信息' }
                ]
              },
              {
                text: 'K-line',
                collapsed: true,
                items: [
                  { text: 'Dữ liệu nến (K-line)', link: '/vi-VN/接口详情/K 线/K 线数据' },
                  { text: 'Push K-line WS', link: '/vi-VN/接口详情/K 线/K 线WS推送' }
                ]
              },
              {
                text: 'Dữ liệu vốn',
                collapsed: true,
                items: [
                  { text: 'Tích lũy vốn thời gian thực', link: '/vi-VN/接口详情/资金数据/实时资金积累' },
                  { text: 'Ảnh chụp vốn', link: '/vi-VN/接口详情/资金数据/资金快照' },
                  { text: 'Danh sách vốn theo sector', link: '/vi-VN/接口详情/资金数据/板块资金列表' },
                  { text: 'Vốn token trong sector', link: '/vi-VN/接口详情/资金数据/板块代币资金' },
                  { text: 'Tỷ lệ vốn / vốn hóa', link: '/vi-VN/接口详情/资金数据/资金市值比' }
                ]
              },
              {
                text: 'Dữ liệu on-chain',
                collapsed: true,
                items: [
                  { text: 'Dòng token', link: '/vi-VN/接口详情/链上数据/代币流向' },
                  { text: 'Xu hướng chi phí cá voi', link: '/vi-VN/接口详情/链上数据/主力成本变化趋势' },
                  { text: 'Giao dịch lớn', link: '/vi-VN/接口详情/链上数据/大额交易' },
                  { text: 'Địa chỉ nắm giữ', link: '/vi-VN/接口详情/链上数据/持币地址' },
                  { text: 'Xu hướng số dư', link: '/vi-VN/接口详情/链上数据/余额趋势' },
                  { text: 'Xu hướng lãi/lỗ', link: '/vi-VN/接口详情/链上数据/盈亏趋势' },
                  { text: 'Xu hướng giá vốn vị thế', link: '/vi-VN/接口详情/链上数据/持仓成本趋势' },
                  { text: 'Xu hướng hoạt động giao dịch', link: '/vi-VN/接口详情/链上数据/交易行为趋势' }
                ]
              },
              {
                text: 'Tín hiệu AI',
                collapsed: true,
                items: [
                  { text: 'Hỗ trợ & kháng cự', link: '/vi-VN/接口详情/AI 追踪/压力支撑位' },
                  { text: 'Chỉ số hành vi cá voi', link: '/vi-VN/接口详情/AI 追踪/主力行为指标' },
                  { text: 'Danh sách token cơ hội', link: '/vi-VN/接口详情/AI 追踪/机会代币列表' },
                  { text: 'Tin cơ hội token', link: '/vi-VN/接口详情/AI 追踪/机会代币消息' },
                  { text: 'Danh sách token rủi ro', link: '/vi-VN/接口详情/AI 追踪/风险代币列表' },
                  { text: 'Tin rủi ro token', link: '/vi-VN/接口详情/AI 追踪/风险代币消息' },
                  { text: 'Danh sách bất thường vốn', link: '/vi-VN/接口详情/AI 追踪/资金异动列表' },
                  { text: 'Tin bất thường vốn', link: '/vi-VN/接口详情/AI 追踪/资金异动消息' },
                  { text: 'Đăng ký phân tích thị trường', link: '/vi-VN/接口详情/AI 追踪/大盘分析订阅' },
                  { text: 'Đăng ký SSE phân tích thị trường mới', link: '/vi-VN/接口详情/AI 追踪/新大盘分析SSE订阅' },
                  { text: 'Danh sách phân tích thị trường', link: '/vi-VN/接口详情/AI 追踪/大盘解析列表' },
                  { text: 'Danh sách phân tích thị trường mới', link: '/vi-VN/接口详情/AI 追踪/新大盘分析列表' },
                  { text: 'Đăng ký tín hiệu token', link: '/vi-VN/接口详情/AI 追踪/代币信号订阅' },
                  { text: 'Sentiment mạng xã hội', link: '/vi-VN/接口详情/AI 追踪/社媒情绪' }
                ]
              },
              {
                text: 'Thông tin tài khoản',
                collapsed: true,
                items: [
                  { text: 'Số dư nền tảng mở', link: '/vi-VN/接口详情/账户信息/开放平台余额' }
                ]
              },
              {
                text: 'Sao chép chiến lược',
                collapsed: true,
                items: [
                  { text: 'Danh sách chiến lược', link: '/vi-VN/接口详情/策略跟单/策略列表' },
                  { text: 'Chi tiết chiến lược', link: '/vi-VN/接口详情/策略跟单/策略详情' }
                ]
              }
            ]
          },
          {
            text: 'Kiểu liệt kê',
            collapsed: true,
            items: [
              { text: 'TradeType', link: '/vi-VN/枚举定义/TradeType 字段说明' },
              { text: 'TimeParticleEnum', link: '/vi-VN/枚举定义/TimeParticleEnum 字段说明' },
              { text: 'BucketType', link: '/vi-VN/枚举定义/BucketType 字段说明' },
              { text: 'ChanceMessageType', link: '/vi-VN/枚举定义/ChanceMessageType 字段说明' },
              { text: 'FundsMovementType', link: '/vi-VN/枚举定义/FundsMovementType 字段说明' },
              { text: 'KlineType', link: '/vi-VN/枚举定义/KlineType 字段说明' },
              { text: 'PriceMarketType', link: '/vi-VN/枚举定义/PriceMarketType 字段说明' },
              { text: 'RiskMessageType', link: '/vi-VN/枚举定义/RiskMessageType 字段说明' }
            ]
          },
          { text: 'Câu hỏi thường gặp', link: '/vi-VN/常见问题' },
          { text: 'Nhật ký cập nhật', link: '/vi-VN/更新日志' },
          { text: 'Hỗ trợ & liên hệ', link: '/vi-VN/支持与联系' }
        ],
        socialLinks
      }
    }
  },

  themeConfig: {
    socialLinks,
    search: {
      provider: 'local',
      options: {
        locales: {
          'en-US': {
            translations: {
              button: {
                buttonText: 'Search',
                buttonAriaLabel: 'Search'
              },
              modal: {
                displayDetails: 'Display detailed list',
                resetButtonTitle: 'Reset search',
                backButtonTitle: 'Close search',
                noResultsText: 'No results found',
                footer: {
                  selectText: 'to select',
                  selectKeyAriaLabel: 'Enter',
                  navigateText: 'to navigate',
                  navigateUpKeyAriaLabel: 'Up arrow',
                  navigateDownKeyAriaLabel: 'Down arrow',
                  closeText: 'to close',
                  closeKeyAriaLabel: 'Escape'
                }
              }
            }
          },
          'zh-CN': {
            translations: {
              button: {
                buttonText: '搜索',
                buttonAriaLabel: '搜索'
              },
              modal: {
                displayDetails: '显示详细列表',
                resetButtonTitle: '重置搜索',
                backButtonTitle: '关闭搜索',
                noResultsText: '没有结果',
                footer: {
                  selectText: '选择',
                  selectKeyAriaLabel: '回车',
                  navigateText: '导航',
                  navigateUpKeyAriaLabel: '上箭头',
                  navigateDownKeyAriaLabel: '下箭头',
                  closeText: '关闭',
                  closeKeyAriaLabel: 'Esc'
                }
              }
            }
          },
          'zh-TW': {
            translations: {
              button: {
                buttonText: '搜尋',
                buttonAriaLabel: '搜尋'
              },
              modal: {
                displayDetails: '顯示詳細列表',
                resetButtonTitle: '重置搜尋',
                backButtonTitle: '關閉搜尋',
                noResultsText: '沒有結果',
                footer: {
                  selectText: '選擇',
                  selectKeyAriaLabel: '輸入',
                  navigateText: '導航',
                  navigateUpKeyAriaLabel: '上箭頭',
                  navigateDownKeyAriaLabel: '下箭頭',
                  closeText: '關閉',
                  closeKeyAriaLabel: 'Esc'
                }
              }
            }
          },
          'vi-VN': {
            translations: {
              button: {
                buttonText: 'Tìm kiếm',
                buttonAriaLabel: 'Tìm kiếm'
              },
              modal: {
                displayDetails: 'Hiển thị danh sách chi tiết',
                resetButtonTitle: 'Đặt lại tìm kiếm',
                backButtonTitle: 'Đóng tìm kiếm',
                noResultsText: 'Không tìm thấy kết quả',
                footer: {
                  selectText: 'để chọn',
                  selectKeyAriaLabel: 'Enter',
                  navigateText: 'để điều hướng',
                  navigateUpKeyAriaLabel: 'Mũi tên lên',
                  navigateDownKeyAriaLabel: 'Mũi tên xuống',
                  closeText: 'để đóng',
                  closeKeyAriaLabel: 'Esc'
                }
              }
            }
          }
        }
      }
    }
  },

  // 透传 Vite 配置，参考 PC 工程配置 auto-import
  vite: {
    // 显式指定 .env 文件所在目录，确保 VITE_* 环境变量在 Vue 组件中生效
    envDir: path.resolve(__dirname, '..'),
    plugins: [
      {
        name: 'redirect-root-to-en-us',
        configureServer(server) {
          server.middlewares.use((req, res, next) => {
            if (req.url === '/' || req.url === '/index.html') {
              res.writeHead(302, { Location: '/en-US/' })
              res.end()
              return
            }
            next()
          })
        }
      },
      AutoImport({
        imports: [
          'vue',
          'vitepress'
        ],
        dts: path.resolve(__dirname, 'types', 'autoImports.d.ts'),
        vueTemplate: true
      }) as unknown as PluginOption,
      Components({
        dirs: [path.resolve(__dirname, 'theme', 'components')],
        dts: path.resolve(__dirname, 'types', 'components.d.ts')
      }) as unknown as PluginOption
    ]
  }
})
