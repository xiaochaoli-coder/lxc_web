<script setup lang="tsx">
import type { FunctionalComponent } from 'vue'
import type { Icon } from '@/components/SvgIcon'
import { SOCIAL_LIST } from '@valulu/config'
import DarkButton from '@/components/DarkButton'
import LocaleDropdown from '@/components/LocaleDropdown'
import Page from '@/components/Page'
import SvgIcon, { NativeSvgIcon } from '@/components/SvgIcon/index'
import { useAppStore } from '@/stores/app'
import { $t, openOpenApiDocUrl, openUrl } from '@/utils'

const appStore = useAppStore()
const router = useRouter()

function handleQuickGuide() {
  openUrl('https://valuescan-1.gitbook.io/valuescan')
}

function handleDownload() {
  router.push({
    path: '/appDownload'
  })
  // const link = document.createElement('a')
  // link.href = import.meta.env.VITE_ANDROID_DOWNLOAD_URL
  // link.download = 'valuescan'
  // document.body.appendChild(link)
  // link.click()
  // document.body.removeChild(link)
}

const TextLink: FunctionalComponent<{ href?: string, target?: string }> = ({ href, target }, { slots }) => {
  return (
    <a href={href} target={target} class="text-link text-caption-1 color-text-600">
      {slots.default?.()}
    </a>
  )
}

const IconLink: FunctionalComponent<{ icon: Icon, href: string, color: string }> = ({ icon, href, color }) => {
  return (
    <a href={href} target="_blank" class="icon-link" style={`--color: ${color}`}>
      <NativeSvgIcon icon={icon} size={20} />
    </a>
  )
}
</script>

<template>
  <Page safe-area-height="0" safe-area-width="0">
    <template #default="{ size }">
      <div class="footer" :class="size">
        <div class="left">
          <div class="intro">
            <div>
              <div class="flex flex-items-center gap-8px">
                <SvgIcon width="40" icon="Valulu" />
                <SvgIcon width="196" icon="ValueScan" :color="appStore.semanticColor.text['950']" />
              </div>
              <div class="mt-8px text-body-3 color-text-600">
                Welcome to the New Value Frontier of Web3
              </div>
              <div class="mt-24px">
                <t-button theme="default" variant="base" @click="handleDownload">
                  {{ $t('common.downloadApp') }}
                </t-button>
              </div>
            </div>
          </div>

          <div class="operator">
            <LocaleDropdown class="mt-16px">
              <template #default="{ locale }">
                <t-button theme="default" variant="outline" class="custom-button" size="small">
                  <div class="w-120px flex items-center gap-4px">
                    <v-svg-icon icon="Web" size="18" :fixed-color="false" :color="appStore.semanticColor.icon['950']" />
                    <div class="flex-1 text-left text-caption-1">
                      {{ locale }}
                    </div>
                    <v-svg-icon icon="TaillessLineArrowRight1" size="18" :color="appStore.semanticColor.icon['500']" />
                  </div>
                </t-button>
              </template>
            </LocaleDropdown>
            <DarkButton class="mt-16px">
              <template #default="{ isDark }">
                <t-button theme="default" variant="outline" class="custom-button" size="small">
                  <div class="w-120px flex items-center gap-4px">
                    <v-svg-icon size="18" :icon="isDark ? 'AngledMoon' : 'Brightness4'" :color="appStore.semanticColor.icon['950']" :fixed-color="false" />
                    <div class="flex-1 text-left text-caption-1">
                      {{ isDark ? $t('layout.darkMode') : $t('layout.lightMode') }}
                    </div>
                    <v-svg-icon icon="TaillessLineArrowRight1" size="18" :color="appStore.semanticColor.icon['500']" />
                  </div>
                </t-button>
              </template>
            </DarkButton>
          </div>
        </div>

        <div class="right">
          <div class="menu">
            <div class="menu_item">
              <div class="text-body-3b color-text-950">
                {{ $t('layout.guide') }}
              </div>
              <TextLink href="/terms" target="_blank">
                {{ $t('layout.terms') }}
              </TextLink>
              <TextLink href="/notice">
                {{ $t('layout.systemNotice') }}
              </TextLink>
              <TextLink href="https://valuescan-1.gitbook.io/valuescan" target="_blank">
                {{ $t('layout.quickGuide') }}
              </TextLink>
              <TextLink @click="openOpenApiDocUrl()">
                {{ $t('route.APIDocs') }}
              </TextLink>
              <TextLink href="/agentHub/dev-portal/docs/skillOverview">
                {{ $t('route.SkillDocs') }}
              </TextLink>
              <TextLink href="/agentHub/dev-portal/docs/mcpService">
                {{ $t('route.MCPDocs') }}
              </TextLink>
            </div>

            <div class="menu_item">
              <div class="text-body-3b color-text-950">
                {{ $t('layout.support') }}
              </div>
              <v-suggestion-dialog>
                <TextLink>
                  {{ $t('layout.feedback') }}
                </TextLink>
              </v-suggestion-dialog>
              <!--              <TextLink @click="handleAI"> -->
              <!--                {{ $t('layout.AI') }} -->
              <!--              </TextLink> -->
            </div>

            <div class="menu_item">
              <div class="text-body-3b color-text-950">
                {{ $t('layout.contactUs') }}
              </div>
              <div class="flex items-center gap-12px">
                <IconLink
                  v-for="item in SOCIAL_LIST"
                  :key="item.title"
                  :icon="item.icon"
                  :href="item.url"
                  :color="item.color"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </template>
  </Page>
</template>

<style scoped lang="less">
.footer {
  display: flex;
  justify-content: space-between;
  min-height: max-content;
  padding: 64px 20px;
  flex-wrap: wrap;

  .left {
    width: 43%;
    display: flex;
    justify-content: space-between;
    gap: 50px;
    .intro {
      display: flex;
      flex-direction: column;
    }
  }

  .right {
    .menu {
      display: flex;
      flex-wrap: wrap;
      gap: 16px;

      &_item {
        width: 160px;
        display: flex;
        flex-direction: column;
        gap: 16px;
      }
    }
  }

  &.sm {
    flex-direction: column;
    gap: 32px;
    .left {
      width: unset;
      gap: unset;
    }
    .right {
      .menu {
        &_item {
          width: unset;
          flex: 1;
        }
      }
    }
  }

  .text-link {
    width: fit-content;
    text-decoration: none;
    transition: color 0.3s;
    cursor: pointer;

    &:hover {
      color: var(--v-text-brand-1);
    }
  }

  .icon-link {
    width: 24px;
    height: 24px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: var(--v-bg-600);
    color: var(--v-icon-000);
    transition: all 0.3s;

    &:hover {
      background: var(--color);
      color: var(--v-icon-static-0);
    }
  }
}

.custom-button {
  padding: 0 8px;
  &:hover {
    color: var(--v-text-500);
    border-color: var(--v-text-200);
  }
}
</style>
