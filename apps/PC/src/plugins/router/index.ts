import type { App } from 'vue'
import { createRouter, createWebHistory, RouterView } from 'vue-router'
import { setupRouteGuard } from './routeGuard'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'Default',
      component: () => import('@/layouts/default.vue'),
      meta: { title: 'Home', nav: true },
      children: [
        {
          path: '/',
          name: 'Home',
          component: () => import('@/views/home/index.vue'),
          meta: { title: 'Home', nav: false }
        },
        {
          path: '/AIGEMs',
          name: 'AI-GEMs',
          component: () => import('@/views/AIGEMs/index.vue'),
          redirect: '/AIGEMs/longInflowAlert',
          meta: { title: 'AILongShort', nav: true },
          children: [
            {
              path: '/AIGEMs/longInflowAlert',
              name: 'LongInflowAlert',
              component: () => import('@/views/AIGEMs/LongInflowAlert.vue'),
              meta: { title: 'LongInflowAlert', nav: false }
            },
            {
              path: '/AIGEMs/long',
              name: 'Long',
              component: () => import('@/views/AIGEMs/Long.vue'),
              meta: { title: 'Long', nav: false }
            },
            {
              path: '/AIGEMs/short',
              name: 'Short',
              component: () => import('@/views/AIGEMs/Short.vue'),
              meta: { title: 'Short', nav: false }
            },
            {
              path: '/AIGEMs/GEMsFilters',
              name: 'GEMsFilters',
              component: () => import('@/views/AIGEMs/GEMsFilters.vue'),
              meta: { title: 'GEMsFilters', nav: false }
            }
          ]
        },
        {
          path: '/watchlist',
          name: 'Watchlist',
          component: () => import('@/views/watchlist/index.vue'),
          meta: { title: 'Watchlist', nav: false }
        },
        {
          path: '/AITrackingHistory',
          name: 'AITrackingHistory',
          component: () => import('@/views/AITrackingHistory/index.vue'),
          redirect: '/AITrackingHistory/LongInflowAlert',
          meta: { title: 'AITrackingHistory', nav: false },
          children: [
            {
              path: '/AITrackingHistory/LongInflowAlert',
              name: 'AITrackingHistory-LongInflowAlert',
              component: () => import('@/views/AITrackingHistory/LongInflowAlert.vue'),
              meta: { title: 'LongInflowAlert', nav: false }
            },
            {
              path: '/AITrackingHistory/long',
              name: 'AITrackingHistory-Long',
              component: () => import('@/views/AITrackingHistory/Long.vue'),
              meta: { title: 'Long', nav: false }
            },
            {
              path: '/AITrackingHistory/short',
              name: 'AITrackingHistory-Short',
              component: () => import('@/views/AITrackingHistory/Short.vue'),
              meta: { title: 'Short', nav: false }
            }
          ]
        },
        // {
        //   path: '/alpha',
        //   name: 'Alpha',
        //   component: () => import('@/views/alpha/index.vue'),
        //   meta: { title: 'Alpha', nav: true }
        // },
        {
          path: '/strategy',
          name: 'StrategyList',
          component: () => import('@/views/strategy/list/index.vue'),
          meta: { title: 'StrategyList', nav: true }
        },
        {
          path: '/strategy/:strategyId',
          name: 'StrategyDetail',
          component: () => import('@/views/strategy/detail/index.vue'),
          props: true,
          meta: { title: 'StrategyDetail', nav: false, hide: true }
        },
        {
          path: '/alerts',
          name: 'Alerts',
          component: () => import('@/views/alerts/index.vue'),
          redirect: '/alerts/AITracking',
          meta: { title: 'Alerts', nav: true },
          children: [
            {
              path: '/alerts/AITracking',
              name: 'Alerts-AITracking',
              component: () => import('@/views/alerts/AITracking.vue'),
              meta: { title: 'AITracking', nav: false }
            },
            {
              path: '/alerts/onChain',
              name: 'Alerts-OnChain',
              component: () => import('@/views/alerts/OnChain.vue'),
              meta: { title: 'OnChain', nav: false }
            },
            {
              path: '/alerts/mine',
              name: 'Alerts-Mine',
              component: () => import('@/views/alerts/Mine.vue'),
              meta: { title: 'Mine', nav: false }
            }
          ]
        },
        {
          path: '/data',
          name: 'Data',
          component: RouterView,
          redirect: '/data/fundFlow/whaleFlow',
          meta: { title: 'Data', nav: true, navAggregate: true },
          children: [
            // {
            //   path: '',
            //   name: 'DataMore',
            //   component: RouterView,
            //   meta: { title: 'NavMore', nav: false },
            //   children: [
            //     {
            //       path: 'topLists',
            //       name: 'TopLists',
            //       component: () => import('@/views/data/topLists/index.vue'),
            //       redirect: '/data/topLists/topGainers',
            //       meta: { title: 'TopLists', nav: false },
            //       children: [
            //         {
            //           path: 'topGainers',
            //           name: 'TopGainers',
            //           component: () => import('@/views/data/topLists/TopGainers.vue'),
            //           meta: { title: 'TopGainers', nav: false }
            //         },
            //         {
            //           path: 'topLosers',
            //           name: 'TopLosers',
            //           component: () => import('@/views/data/topLists/TopLosers.vue'),
            //           meta: { title: 'TopLosers', nav: false }
            //         }
            //       ]
            //     }
            //   ]
            // },
            {
              path: 'fundFlow',
              name: 'FundFlow',
              component: RouterView,
              redirect: '/data/fundFlow/whaleFlow',
              meta: { title: 'NavFundData', nav: true },
              children: [
                {
                  path: 'whaleFlow',
                  name: 'WhaleFlow',
                  component: () => import('@/views/data/fundFlow/whaleFlow/index.vue'),
                  redirect: '/data/fundFlow/whaleFlow/spot',
                  meta: { title: 'WhaleFlow', nav: true, icon: 'Baseline1' },
                  children: [
                    {
                      path: 'spot',
                      name: 'Spot',
                      component: () => import('@/views/data/fundFlow/whaleFlow/Spot.vue'),
                      meta: { title: 'Spot', nav: false }
                    },
                    {
                      path: 'futures',
                      name: 'Futures',
                      component: () => import('@/views/data/fundFlow/whaleFlow/Futures.vue'),
                      meta: { title: 'Futures', nav: false }
                    }
                  ]
                },
                {
                  path: 'fundFlowHistory',
                  name: 'FundFlowHistory',
                  component: () => import('@/views/data/fundFlow/fundFlowHistory/index.vue'),
                  meta: { title: 'FundFlowHistory', nav: true, icon: 'ContentStatistic' }
                },
                {
                  path: 'volumeHistory',
                  name: 'VolumeHistory',
                  component: () => import('@/views/data/fundFlow/volumeHistory/index.vue'),
                  meta: { title: 'VolumeHistory', nav: true, icon: 'HistoricalTradingVolume' }
                },
                {
                  path: 'categories',
                  name: 'Categories',
                  component: () => import('@/views/data/fundFlow/categories/index.vue'),
                  meta: { title: 'Categories', nav: true, icon: 'SectorData' }
                },
                {
                  path: 'categories/detail',
                  name: 'CategoriesDetail',
                  component: () => import('@/views/data/fundFlow/categories/CategoriesDetail.vue'),
                  meta: { title: 'CategoriesDetail', nav: false }
                },
                {
                  path: 'FMCapRatio',
                  name: 'FMCapRatio',
                  component: () => import('@/views/data/fundFlow/FMCapRatio/index.vue'),
                  meta: { title: 'FMCapRatio', nav: true, icon: 'Scanner3' }
                }
              ]
            },
            {
              path: 'onChain',
              name: 'OnChain',
              component: RouterView,
              redirect: '/data/onChain/mainCost',
              meta: { title: 'NavOnChainData', nav: true },
              children: [
                {
                  path: 'mainCost',
                  name: 'MainCost',
                  component: () => import('@/views/data/onChain/MainCost.vue'),
                  meta: { title: 'MainCost', nav: true, icon: 'Baseline2' }
                },
                {
                  path: 'tokenFlow',
                  name: 'TokenFlow',
                  component: () => import('@/views/data/onChain/TokenFlow.vue'),
                  meta: { title: 'TokenFlow', nav: true, icon: 'TokenFlow' }
                }
              ]
            }
          ]
        },
        {
          path: '/community',
          name: 'Community',
          component: () => import('@/views/community/index.vue'),
          redirect: '/community/home/index',
          meta: { title: 'Community', nav: true },
          children: [
            {
              path: '/community/home/:tab',
              name: 'CommunityHome',
              component: () => import('@/views/community/Home.vue'),
              meta: { title: 'Home', nav: false, icon: 'ChatBubbleSquareSmiley1', keepAlive: true, tab: 'index' }
            },
            {
              path: '/community/home/:tab',
              name: 'CommunityHome',
              component: () => import('@/views/community/Home.vue'),
              meta: { title: 'Featured', nav: false, icon: 'Star1', keepAlive: true, tab: 'featured' }
            },
            {
              path: '/community/home/:tab',
              name: 'CommunityHome',
              component: () => import('@/views/community/Home.vue'),
              meta: { title: 'Follow', nav: false, icon: 'Star1', keepAlive: true, tab: 'follow', hide: true }
            },
            {
              path: '/community/feedback',
              name: 'CommunityFeedback',
              component: () => import('@/views/community/FeedBack.vue'),
              meta: { title: 'Feedback', nav: false, icon: 'Gift', keepAlive: true }
            },
            {
              path: '/community/feedbackDetail/:id',
              name: 'CommunityFeedbackDetail',
              component: () => import('@/views/community/FeedBackDetail.vue'),
              meta: { title: 'FeedbackDetail', nav: false, hide: true }
            },
            {
              path: '/community/notice',
              name: 'CommunityNotice',
              component: () => import('@/views/community/Notice.vue'),
              meta: { title: 'Notice', nav: false, icon: 'BellNotification' }
            },
            {
              path: '/community/personal',
              name: 'CommunityPersonal',
              component: () => import('@/views/community/Personal.vue'),
              meta: { title: 'Personal', nav: false, icon: 'UserWorkLaptop', keepAlive: true }
            },
            {
              path: '/community/personal/:id',
              name: 'CommunityPersonalDetail',
              component: () => import('@/views/community/Personal.vue'),
              meta: { title: 'PersonalDetail', nav: false, hide: true }
            },
            {
              path: '/community/postDetail/:id',
              name: 'CommunityPostDetail',
              component: () => import('@/views/community/PostDetail.vue'),
              meta: { title: 'PostDetail', nav: false }
            },
            {
              path: '/community/follow/:id',
              name: 'CommunityFollow',
              component: () => import('@/views/community/Follow.vue'),
              meta: { title: 'Follow', nav: false, icon: 'Star1', keepAlive: true, hide: true }
            },
            {
              path: '/community/creatorRank',
              name: 'CommunityCreatorRank',
              component: () => import('@/views/community/CreatorRank.vue'),
              meta: { title: 'CreatorRank', nav: false, hide: true }
            },
            {
              path: '/community/topicRank',
              name: 'CommunityTopicRank',
              component: () => import('@/views/community/TopicRank.vue'),
              meta: { title: 'TopicRank', nav: false, hide: true }
            },
            {
              path: '/community/topic/:topicKey',
              name: 'CommunityTopic',
              component: () => import('@/views/community/TopicPost.vue'),
              meta: { title: 'Topic', nav: false, hide: true }
            }
          ]
        },
        {
          path: '/alerts/onChain/detail',
          name: 'Alerts-OnChain-detail',
          component: () => import('@/views/alerts/OnChainDetail.vue'),
          meta: { title: 'OnChainDetail', nav: false }
        },
        {
          path: '/agentHub',
          name: 'AgentHub',
          component: () => import('@/layouts/Null.vue'),
          // component: () => import('@/views/agentHub/index.vue'),
          redirect: '/agentHub/agentHub',
          meta: { title: 'ValueClaw', nav: true, navHot: true },
          children: [
            {
              path: '/agentHub/valueClaw',
              name: 'valueClaw',
              component: () => import('@/layouts/Null.vue'),
              meta: { title: 'ValueClaw', nav: true }
            },
            {
              path: '/agentHub/agentHub',
              name: 'AgentHubHome',
              component: () => import('@/views/agentHub/index.vue'),
              meta: { title: 'AgentHub', nav: true }
            },
            // {
            //   path: '/agentHub/activate',
            //   name: 'AgentHubActivate',
            //   component: () => import('@/views/agentHub/activate/index.vue'),
            //   meta: { title: 'AgentHubActivate', nav: true }
            // },
            {
              path: '/agentHub/dev-portal',
              name: 'DevPortal',
              redirect: '/agentHub/dev-portal/home',
              component: () => import('@/views/devPortal/index.vue'),
              meta: { title: 'DevPortal', nav: true },
              children: [
                {
                  path: '/agentHub/dev-portal/home',
                  name: 'DevPortalHome',
                  component: () => import('@/views/devPortal/home/index.vue'),
                  meta: { title: 'DevPortalHome', nav: false, icon: 'Home3' }
                },
                {
                  path: '/agentHub/dev-portal/log',
                  name: 'DevPortalLog',
                  component: () => import('@/views/devPortal/log/index.vue'),
                  meta: { title: 'DevPortalLog', nav: false, icon: 'ContentStatistic' }
                },
                {
                  path: '/agentHub/dev-portal/project',
                  name: 'DevPortalProject',
                  component: () => import('@/views/devPortal/project/index.vue'),
                  meta: { title: 'DevPortalProject', nav: false, icon: 'DashboardSquare' }
                },
                {
                  path: '/agentHub/dev-portal/docs',
                  name: 'Docs',
                  redirect: '/agentHub/dev-portal/docs/agentHubIntro',
                  component: RouterView,
                  meta: { title: 'Docs', nav: false, icon: 'HandHeld' },
                  children: [
                    {
                      path: '/agentHub/dev-portal/docs/agentHubIntro',
                      component: () => import('@/views/devPortal/AgentHubIntro/index.vue'),
                      meta: { title: 'AgentHubIntro', nav: false, icon: 'AiChipRobot' }
                    },
                    {
                      path: '/agentHub/dev-portal/docs/valueClawIntro',
                      component: () => import('@/views/devPortal/ValueClawIntro/index.vue'),
                      meta: { title: 'ValueClawIntro', nav: false, icon: 'Claw' }
                    },
                    {
                      path: '/agentHub/dev-portal/docs/skillOverview',
                      redirect: '/agentHub/dev-portal/docs/skillOverview/data',
                      component: RouterView,
                      meta: { title: 'SkillOverview', nav: false, icon: 'PerspectiveWarpTransformDistort' },
                      children: [
                        {
                          path: '/agentHub/dev-portal/docs/skillOverview/data',
                          component: () => import('@/views/devPortal/SkillOverview/index.vue'),
                          meta: { title: 'Data Skill', nav: false }
                        },
                        {
                          path: '/agentHub/dev-portal/docs/skillOverview/monitor',
                          component: () => import('@/views/devPortal/monitorSkillOverview/index.vue'),
                          meta: { title: 'Monitor Skill', nav: false }
                        }
                      ]
                    },
                    {
                      path: '/agentHub/dev-portal/docs/mcpService',
                      component: () => import('@/views/devPortal/McpService/index.vue'),
                      meta: { title: 'MCPService', nav: false, icon: 'LinkChain' }
                    }
                  ]
                }
              ]
            }
          ]
        },
        {
          path: '/vip',
          name: 'VIP',
          component: () => import('@/views/vip/index.vue'),
          meta: { title: 'vip', nav: true, isImg: true }
        },
        // {
        //   path: '/open-api',
        //   name: 'OpenAPI',
        //   component: () => import('@/views/openApi/index.vue'),
        //   meta: { title: 'API', nav: false }
        // },
        {
          path: '/value-claw-credit',
          name: 'ValueClawCredit',
          component: () => import('@/views/valueClawCredit/index.vue'),
          meta: { title: 'ValueClawCredit', nav: false }
        },
        {
          path: '/user',
          name: 'User',
          redirect: '/user/profile',
          component: () => import('@/views/user/index.vue'),
          meta: { title: 'User', nav: false },
          children: [
            {
              path: '/user/profile',
              component: () => import('@/views/user/profile/index.vue'),
              meta: { title: 'MyProfile', nav: true, icon: 'UserIdentifierCard' }
            },
            {
              path: '/user/order',
              component: () => import('@/views/user/order/index.vue'),
              meta: { title: 'Orders', nav: true, icon: 'HandHeld' }
            },
            {
              path: '/user/benefits',
              component: () => import('@/views/user/benefits/index.vue'),
              meta: { title: 'Benefits', nav: true, icon: 'Diamond2' }
            },
            {
              path: '/user/points',
              redirect: '/user/points/center',
              component: RouterView,
              meta: { title: 'TaskCenter', nav: true, icon: 'CoinsStack' },
              children: [
                {
                  path: '/user/points/center',
                  component: () => import('@/views/user/points/center/index.vue'),
                  meta: { title: 'TaskCenter', nav: true }
                },
                {
                  path: '/user/points/shop',
                  component: () => import('@/views/user/points/shop/index.vue'),
                  meta: { title: 'PointsShop', nav: true }
                }
              ]
            },
            // {
            //   path: '/user/vip',
            //   component: () => {},
            //   meta: { title: 'VIP', nav: true, icon: 'Crown' }
            // },
            {
              path: '/user/invite',
              component: () => import('@/views/user/invite/index.vue'),
              meta: { title: 'ReferralFriends', nav: true, icon: 'GiveGift' }
            },
            {
              path: '/user/withdraw',
              component: () => import('@/views/user/withdraw/index.vue'),
              meta: { title: '', nav: false }
            },
            {
              path: '/user/message',
              redirect: '/user/message/alert',
              component: RouterView,
              meta: { title: 'alertSettings', nav: true, icon: 'Cog' },
              children: [
                {
                  path: '/user/message/alert',
                  component: () => import('@/views/user/alert/index.vue'),
                  meta: { title: 'alertSettings', nav: true }
                },
                {
                  path: '/user/message/aiAlert',
                  component: () => import('@/views/user/aiAlert/index.vue'),
                  meta: { title: 'aiAlert', nav: true }
                },
                {
                  path: '/user/message/tgSettings',
                  component: () => import('@/views/user/tgSettings/index.vue'),
                  meta: { title: 'tgSettings', nav: true }
                },
                {
                  path: '/user/message/bellSettings',
                  component: () => import('@/views/user/bellSettings/index.vue'),
                  meta: { title: 'bellSettings', nav: true }
                }
              ]
            },
            {
              path: '/user/tradeApi',
              redirect: '/user/tradeApi/overview',
              component: RouterView,
              meta: { title: 'TradeAPI', nav: true, icon: 'Api' },
              children: [
                {
                  path: '/user/tradeApi/overview',
                  component: () => import('@/views/user/tradeApi/overview/index.vue'),
                  meta: { title: 'assetOverview', nav: false }
                },
                {
                  path: '/user/tradeApi/api',
                  component: () => import('@/views/user/tradeApi/api/index.vue'),
                  meta: { title: 'APIManagement', nav: false }
                },
                {
                  path: '/user/tradeApi/history',
                  component: () => import('@/views/user/tradeApi/history/index.vue'),
                  meta: { title: 'TradeHistory', nav: false }
                },
                {
                  path: '/user/tradeApi/securitySetting',
                  component: () => import('@/views/user/tradeApi/securitySetting/index.vue'),
                  meta: { title: 'securitySetting', nav: false }
                }
              ]
            },
            {
              path: '/user/myTags',
              component: () => import('@/views/user/myTags/index.vue'),
              meta: { title: 'mayTags', nav: true, icon: 'Tags' }
            }
          ]
        },
        // {
        //   path: '/comp',
        //   name: 'Comp',
        //   component: () => import('@/views/comp/index.vue'),
        //   meta: { title: 'Comp', nav: false }
        // },
        {
          path: '/token',
          name: 'Token',
          component: () => import('@/views/token/index.vue'),
          meta: { title: 'Token', nav: false }
        },
        {
          path: '/notice',
          name: 'Notice',
          component: () => import('@/views/notice/index.vue')
        },
        {
          path: '/appDownload',
          name: 'appDownload',
          component: () => import('@/views/downloadApp/index.vue'),
          meta: { title: 'APP', nav: true }
        },
        {
          path: '/docs',
          redirect: '/agentHub/dev-portal/docs/agentHubIntro'
        },
        {
          path: '/docs/:pathMatch(.*)*',
          redirect: to => {
            const pathMatch = to.params.pathMatch
            const suffix = Array.isArray(pathMatch) ? pathMatch.join('/') : pathMatch
            return `/agentHub/dev-portal/docs/${suffix}`
          }
        },
        {
          path: '/:pathMatch(.*)*',
          name: 'NotFound',
          component: () => import('@/views/notFound/index.vue'),
          meta: { title: '404', nav: false }
        }
      ]
    },
    {
      path: '/login',
      name: 'Login',
      component: () => import('@/views/login/index.vue')
    },
    {
      path: '/terms',
      name: 'Terms',
      component: () => import('@/views/login/terms/terms.vue')
    },
    {
      path: '/privacy',
      name: 'Privacy',
      component: () => import('@/views/login/terms/privacy.vue')
    },
    {
      path: '/invitePrivacy',
      name: 'InvitePrivacy',
      component: () => import('@/views/login/terms/InvitePrivacy.vue')
    },
    {
      path: '/vipAgreement',
      name: 'VipAgreement',
      component: () => import('@/views/login/terms/vipAgreement.vue')
    },
    {
      path: '/valueClawAgreement',
      name: 'ValueClawAgreement',
      component: () => import('@/views/login/terms/valueClawAgreement.vue')
    },
    {
      path: '/appTvChart',
      name: 'AppTvChart',
      component: () => import('@/views/appTvChart/index.vue')
    },
    {
      path: '/appCommunity',
      name: 'AppCommunity',
      component: () => import('@/views/community/app/index.vue'),
      children: [
        {
          path: '/appCommunity/postTextImgEdit',
          name: 'AppCommunityPostTextImgEdit',
          component: () => import('@/views/community/app/postTextImgEdit.vue')
        },
        {
          path: '/appCommunity/postVideoEdit',
          name: 'AppCommunityPostVideoEdit',
          component: () => import('@/views/community/app/postVideoEdit.vue')
        },
        {
          path: '/appCommunity/postArticleEdit',
          name: 'AppCommunityPostArticleEdit',
          component: () => import('@/views/community/app/postArticleEdit.vue')
        },
        {
          path: '/appCommunity/postFeedback',
          name: 'AppCommunityPostFeedback',
          component: () => import('@/views/community/app/postFeedback.vue')
        },
        {
          path: '/appCommunity/postDetail/:code',
          name: 'AppCommunityPostDetail',
          component: () => import('@/views/community/app/postDetail.vue')
        }
      ]
    },
    {
      path: '/valueClaw',
      name: 'ValueClaw',
      component: () => import('@/views/valueClaw/index.vue')
    }
  ]
})

setupRouteGuard(router)

export default function (app: App) {
  app.use(router)
}

export { router }
