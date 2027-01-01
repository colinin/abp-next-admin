<script setup lang="ts">
import { useToast } from '@wot-ui/ui'
import { AbpSection } from '@abp/components'
import { useI18n } from '@abp/i18n'
import type { AbpUserFavoriteMenuDto } from '@abp/platform'
import { abpTabBar } from '@/tabbar/config'
import type { HomeMenuEntry } from './home-menu'
import { useHomeFavorites } from './useHomeFavorites'
import { useHomeMenus } from './useHomeMenus'

definePage({ type: 'home' })

const MENU_ICON_COLORS = [
  'var(--wot-blue-6)',
  'var(--wot-lightblue-6)',
  'var(--wot-grape-6)',
  'var(--wot-green-6)',
  'var(--wot-orange-6)',
  'var(--wot-red-6)',
  'var(--wot-pink-6)',
  'var(--wot-primary-6)',
] as const
const FALLBACK_ICONS = [
  'apps',
  'application',
  'menu',
  'list',
  'file',
  'folder',
  'message',
  'idcard',
] as const
const TAB_BAR_PAGES = new Set(abpTabBar.list.map(({ pagePath }) => `/${pagePath}`))

interface HomeMenuVisual {
  readonly icon?: string
  readonly color?: string
}

const { t } = useI18n()
const toast = useToast()
const { tabs, activeTab } = useHomeMenus()
const { favorites } = useHomeFavorites()

function resolveMenuIcon(menu: HomeMenuVisual, index: number): string {
  const icon = menu.icon?.trim()
  if (icon && !icon.includes(':')) {
    return icon
  }
  return FALLBACK_ICONS[index % FALLBACK_ICONS.length] ?? 'apps'
}

function resolveMenuColor(menu: HomeMenuVisual, index: number): string {
  return (
    menu.color?.trim() ||
    MENU_ICON_COLORS[index % MENU_ICON_COLORS.length] ||
    'var(--wot-primary-6)'
  )
}

function showOpenError(result: any): void {
  console.log(result)
  toast.error({ msg: t('home.openFailed') })
}

function openPath(pathValue?: string, redirect?: string): void {
  const rawPath = pathValue?.trim() || redirect?.trim()
  if (!rawPath) {
    toast.info({ msg: t('home.menuUnavailable') })
    return
  }
  if (/^https?:\/\//i.test(rawPath)) {
    showOpenError(null)
    return
  }
  const path = rawPath.startsWith('/') ? rawPath : `/${rawPath}`
  const pagePath = path.split('?')[0] ?? path
  if (TAB_BAR_PAGES.has(pagePath)) {
    uni.switchTab({ url: path, fail: showOpenError })
    return
  }
  uni.navigateTo({ url: path, fail: showOpenError })
}

function openMenu(menu: HomeMenuEntry): void {
  openPath(menu.path, menu.redirect)
}

function favoriteLabel(favorite: AbpUserFavoriteMenuDto): string {
  return favorite.aliasName?.trim() || favorite.displayName?.trim() || favorite.name
}
</script>

<template>
  <view class="home-page">
    <wd-navbar :title="t('home.title')" fixed placeholder safe-area-inset-top />
    <view class="home-banner">
      <view class="home-banner__content">
        <text class="home-banner__eyebrow">{{ t('home.banner.eyebrow') }}</text>
        <text class="home-banner__title">{{ t('home.banner.title') }}</text>
        <text class="home-banner__description">{{ t('home.banner.description') }}</text>
      </view>
      <view class="home-banner__icon">
        <wd-icon name="dashboard" size="56px" color="#FFFFFF" />
      </view>
    </view>
    <view class="home-favorites">
      <AbpSection
        :title="t('home.favorites')"
        header-padding="16px 16px 8px"
        padding="0 0 8px"
        title-font-size="16px"
      >
        <wd-grid :column="4" clickable>
          <wd-grid-item
            v-for="(favorite, index) in favorites"
            :key="favorite.menuId"
            @click="openPath(favorite.path)"
          >
            <view class="home-entry">
              <view
                class="home-entry__icon"
                :style="{ backgroundColor: resolveMenuColor(favorite, index) }"
              >
                <wd-icon :name="resolveMenuIcon(favorite, index)" size="26px" color="#FFFFFF" />
              </view>
              <text class="home-entry__label">{{ favoriteLabel(favorite) }}</text>
            </view>
          </wd-grid-item>
        </wd-grid>
      </AbpSection>
    </view>
    <template v-if="tabs.length > 0">
      <wd-tabs v-model="activeTab" line-theme="text">
        <wd-tab v-for="tab in tabs" :key="tab.id" :name="tab.id" :title="tab.title">
          <view class="home-sections">
            <view v-for="section in tab.sections" :key="section.id" class="home-section">
              <AbpSection
                :title="section.title"
                header-padding="16px 16px 8px"
                padding="0 0 8px"
                title-font-size="16px"
              >
                <wd-grid :column="4" clickable>
                  <wd-grid-item
                    v-for="(item, index) in section.items"
                    :key="item.id"
                    @click="openMenu(item)"
                  >
                    <view class="home-entry">
                      <view
                        class="home-entry__icon"
                        :style="{ backgroundColor: resolveMenuColor(item, index) }"
                      >
                        <wd-icon :name="resolveMenuIcon(item, index)" size="26px" color="#FFFFFF" />
                      </view>
                      <text class="home-entry__label">{{ item.title }}</text>
                    </view>
                  </wd-grid-item>
                </wd-grid>
              </AbpSection>
            </view>
          </view>
        </wd-tab>
      </wd-tabs>
    </template>
    <view v-else class="home-empty">
      <wd-empty :tip="t('home.empty')" />
    </view>
    <wd-toast />
  </view>
</template>

<style lang="scss" scoped>
.home-page {
  min-height: calc(100vh - var(--window-top, 0px) - var(--window-bottom, 0px));
  padding-bottom: 32rpx;
  background: var(--wot-filled-bottom);
}

.home-banner {
  display: flex;
  align-items: center;
  margin: 24rpx 24rpx 0;
  padding: 32rpx;
  overflow: hidden;
  color: #ffffff;
  border-radius: 28rpx;
  background-color: var(--wot-primary-6);
  background-image: linear-gradient(135deg, rgba(15, 23, 42, 0.18), rgba(15, 23, 42, 0.48));

  &__content {
    flex: 1;
    min-width: 0;
  }

  &__eyebrow {
    display: block;
    font-size: 20rpx;
    letter-spacing: 2rpx;
    opacity: 0.78;
  }

  &__title {
    display: block;
    margin-top: 12rpx;
    font-size: 36rpx;
    font-weight: 600;
    line-height: 48rpx;
  }

  &__description {
    display: block;
    margin-top: 12rpx;
    font-size: 22rpx;
    line-height: 36rpx;
    opacity: 0.86;
  }

  &__icon {
    display: flex;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    width: 120rpx;
    height: 120rpx;
    margin-left: 24rpx;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.16);
  }
}

.home-favorites {
  margin: 24rpx 24rpx;
  overflow: hidden;
  background: var(--wot-filled-oppo);
  border-radius: 24rpx;
}

.home-sections {
  padding: 24rpx 24rpx 0;
}

.home-section {
  margin-bottom: 24rpx;
  overflow: hidden;
  background: var(--wot-filled-oppo);
  border-radius: 24rpx;

  &:last-child {
    margin-bottom: 0;
  }
}

.home-entry {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;

  &__icon {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 96rpx;
    height: 96rpx;
    border-radius: 50%;
  }

  &__label {
    width: 100%;
    margin-top: 12rpx;
    overflow: hidden;
    font-size: 24rpx;
    line-height: 34rpx;
    color: var(--wot-text-main);
    text-align: center;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}

.home-empty {
  padding-top: 160rpx;
}
</style>
