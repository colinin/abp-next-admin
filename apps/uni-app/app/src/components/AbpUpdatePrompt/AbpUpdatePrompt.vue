<script setup lang="ts">
import { computed } from 'vue'
import {
  DEFAULT_VIEWPORT_SCALE_MAX_SCALE,
  DEFAULT_VIEWPORT_SCALE_TABLET_MIN_SIDE,
  DEFAULT_VIEWPORT_SCALE_VERTICAL_GUTTER,
  useViewportScale,
} from '@abp/theme'

interface AbpUpdatePromptProps {
  rocketImage: string
  version: string
  title: string
  notes?: string
  downloading?: boolean
  progress?: number
  forceUpdate?: boolean
  upgradeText?: string
  cancelText?: string
  downloadingText?: string
}

const props = withDefaults(defineProps<AbpUpdatePromptProps>(), {
  notes: '',
  downloading: false,
  progress: 0,
  forceUpdate: false,
  upgradeText: '立即升级',
  cancelText: '下次再说',
  downloadingText: '正在下载更新，请稍候…',
})

const emit = defineEmits<{
  upgrade: []
  cancel: []
}>()

/** 更新提示弹窗的设计基准高度（px），用于横屏与平板缩放计算。 */
const UPDATE_PROMPT_REFERENCE_HEIGHT = 540

const { scale: promptScale } = useViewportScale({
  referenceHeight: UPDATE_PROMPT_REFERENCE_HEIGHT,
  verticalGutter: DEFAULT_VIEWPORT_SCALE_VERTICAL_GUTTER,
  tabletMinSide: DEFAULT_VIEWPORT_SCALE_TABLET_MIN_SIDE,
  maxScale: DEFAULT_VIEWPORT_SCALE_MAX_SCALE,
})

const versionText = computed(() => {
  const value = props.version.trim()
  return value ? `V${value.replace(/^v/i, '')}` : ''
})

const displayProgress = computed(() => {
  if (!Number.isFinite(props.progress)) {
    return 0
  }
  return Math.min(100, Math.max(0, Math.round(props.progress)))
})

function handleUpgrade(): void {
  if (props.downloading) {
    return
  }
  emit('upgrade')
}

function handleCancel(): void {
  if (props.forceUpdate || props.downloading) {
    return
  }
  emit('cancel')
}
</script>

<template>
  <view class="abp-update-prompt" :style="{ transform: `scale(${promptScale})` }">
    <view class="abp-update-prompt__card">
      <view class="abp-update-prompt__hero">
        <view class="abp-update-prompt__glow" aria-hidden="true"></view>
        <view
          class="abp-update-prompt__orbit abp-update-prompt__orbit--one"
          aria-hidden="true"
        ></view>
        <view
          class="abp-update-prompt__orbit abp-update-prompt__orbit--two"
          aria-hidden="true"
        ></view>
        <view class="abp-update-prompt__trail" aria-hidden="true"></view>
        <view class="abp-update-prompt__headline">
          <text v-if="versionText" class="abp-update-prompt__version">{{ versionText }}</text>
          <text class="abp-update-prompt__title">{{ title }}</text>
        </view>
        <view
          class="abp-update-prompt__star abp-update-prompt__star--one"
          aria-hidden="true"
        ></view>
        <view
          class="abp-update-prompt__star abp-update-prompt__star--two"
          aria-hidden="true"
        ></view>
        <view
          class="abp-update-prompt__star abp-update-prompt__star--three"
          aria-hidden="true"
        ></view>
        <view class="abp-update-prompt__seam" aria-hidden="true">
          <view class="abp-update-prompt__seam-piece abp-update-prompt__seam-piece--one"></view>
          <view class="abp-update-prompt__seam-piece abp-update-prompt__seam-piece--two"></view>
          <view class="abp-update-prompt__seam-piece abp-update-prompt__seam-piece--three"></view>
          <view class="abp-update-prompt__seam-piece abp-update-prompt__seam-piece--four"></view>
          <view class="abp-update-prompt__seam-piece abp-update-prompt__seam-piece--five"></view>
        </view>
      </view>
      <view class="abp-update-prompt__body">
        <rich-text v-if="notes" class="abp-update-prompt__notes" :nodes="notes"></rich-text>
        <view v-if="downloading" class="abp-update-prompt__progress">
          <view class="abp-update-prompt__progress-header">
            <text class="abp-update-prompt__progress-label">{{ downloadingText }}</text>
            <text class="abp-update-prompt__progress-value">{{ displayProgress }}%</text>
          </view>
          <wd-progress :percentage="displayProgress" status="warning" hide-text></wd-progress>
        </view>
        <view v-else class="abp-update-prompt__actions">
          <wd-button type="warning" size="large" round block @click="handleUpgrade">
            {{ upgradeText }}
          </wd-button>
          <view v-if="!forceUpdate" class="abp-update-prompt__later">
            <wd-button type="info" variant="text" size="small" block @click="handleCancel">
              {{ cancelText }}
            </wd-button>
          </view>
        </view>
      </view>
    </view>
    <image
      v-if="rocketImage"
      class="abp-update-prompt__rocket"
      :src="rocketImage"
      mode="aspectFit"
      aria-hidden="true"
    ></image>
  </view>
</template>

<style scoped>
.abp-update-prompt {
  --wot-progress-bar-height: 8px;
  position: relative;
  transform-origin: center center;
  box-sizing: border-box;
  width: 320px;
  max-width: calc(100vw - 56px);
  padding-top: 30px;
  color: var(--wot-text-main);
}

.abp-update-prompt__card {
  position: relative;
  overflow: hidden;
  border: 1px solid var(--wot-border-light);
  border-radius: 28px;
  background: var(--wot-filled-oppo);
  box-shadow: 0 22px 60px rgba(0, 0, 0, 0.24);
}

.abp-update-prompt__hero {
  position: relative;
  height: 150px;
  overflow: hidden;
  background: linear-gradient(
    136deg,
    var(--wot-warning-hover) 0%,
    var(--wot-warning-main) 50%,
    var(--wot-warning-clicked) 100%
  );
}

.abp-update-prompt__glow {
  position: absolute;
  top: -58px;
  right: -42px;
  width: 212px;
  height: 212px;
  border-radius: 50%;
  background: var(--wot-text-white);
  opacity: 0.12;
}

.abp-update-prompt__orbit {
  position: absolute;
  border: 1px solid var(--wot-text-white);
  border-radius: 50%;
}

.abp-update-prompt__orbit--one {
  top: -38px;
  right: -64px;
  width: 162px;
  height: 162px;
  opacity: 0.18;
}

.abp-update-prompt__orbit--two {
  top: -78px;
  right: -104px;
  width: 242px;
  height: 242px;
  opacity: 0.08;
}

.abp-update-prompt__trail {
  position: absolute;
  top: 122px;
  left: 20px;
  width: 146px;
  height: 0;
  border-top: 1px dashed var(--wot-text-white);
  opacity: 0.4;
  transform: rotate(-32deg);
  transform-origin: left center;
}

.abp-update-prompt__star {
  position: absolute;
  border-radius: 50%;
  background: var(--wot-text-white);
}

.abp-update-prompt__star--one {
  top: 50px;
  left: 58px;
  width: 4px;
  height: 4px;
  opacity: 0.9;
}

.abp-update-prompt__star--two {
  top: 30px;
  left: 102px;
  width: 3px;
  height: 3px;
  opacity: 0.55;
}

.abp-update-prompt__star--three {
  top: 80px;
  right: 38px;
  width: 4px;
  height: 4px;
  opacity: 0.65;
}

.abp-update-prompt__seam {
  position: absolute;
  z-index: 1;
  right: 0;
  bottom: 0;
  left: 0;
  height: 42px;
}

.abp-update-prompt__seam-piece {
  position: absolute;
  border-radius: 50%;
  background: var(--wot-filled-oppo);
}

.abp-update-prompt__seam-piece--one {
  left: -12%;
  bottom: -30px;
  width: 34%;
  height: 60px;
}

.abp-update-prompt__seam-piece--two {
  left: 12%;
  bottom: -16px;
  width: 22%;
  height: 46px;
}

.abp-update-prompt__seam-piece--three {
  left: 30%;
  bottom: -30px;
  width: 34%;
  height: 80px;
}

.abp-update-prompt__seam-piece--four {
  left: 58%;
  bottom: -22px;
  width: 28%;
  height: 70px;
}

.abp-update-prompt__seam-piece--five {
  left: 78%;
  bottom: -30px;
  width: 34%;
  height: 90px;
}

.abp-update-prompt__rocket {
  position: absolute;
  z-index: 2;
  top: 0;
  right: -8px;
  width: 148px;
  height: 148px;
}

.abp-update-prompt__body {
  padding: 20px 22px 22px;
  background: var(--wot-filled-oppo);
}

.abp-update-prompt__headline {
  position: relative;
  z-index: 3;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  box-sizing: border-box;
  width: 58%;
  padding: 21px 0 0 22px;
}

.abp-update-prompt__title {
  display: block;
  margin-top: 4px;
  color: var(--wot-text-white);
  font-size: 21px;
  font-weight: 700;
  line-height: 1.35;
}

.abp-update-prompt__version {
  display: block;
  color: var(--wot-text-white);
  font-size: 12px;
  font-weight: 500;
  line-height: 1.4;
  opacity: 0.92;
  word-break: break-word;
}

.abp-update-prompt__notes {
  display: block;
  max-height: 200px;
  margin-top: 0;
  overflow-y: auto;
  color: var(--wot-text-main);
  font-size: 14px;
  line-height: 1.7;
  word-break: break-word;
}

.abp-update-prompt__actions,
.abp-update-prompt__progress {
  margin-top: 20px;
}

.abp-update-prompt__later {
  --wot-button-info-color: var(--wot-text-secondary);
  margin-top: 6px;
}

.abp-update-prompt__progress-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 9px;
}

.abp-update-prompt__progress-label {
  flex: 1;
  color: var(--wot-text-secondary);
  font-size: 13px;
  line-height: 1.5;
}

.abp-update-prompt__progress-value {
  flex: 0 0 auto;
  margin-left: 12px;
  color: var(--wot-warning-main);
  font-size: 15px;
  font-weight: 700;
  line-height: 1.5;
}
</style>
