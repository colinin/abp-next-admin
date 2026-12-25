<script setup lang="ts">
defineProps<{
  eyebrow: string
  title: string
  lead: string
}>()
</script>

<template>
  <view class="relative min-h-screen overflow-hidden bg-paper pb-28 pt-3">
    <view class="relative z-1 mx-auto w-full max-w-[920px] box-border px-4">
      <view class="px-1 pt-1">
        <view class="mb-5 flex items-center justify-between gap-3">
          <view class="flex min-w-0 items-center gap-3">
            <view
              class="h-[44px] w-[44px] flex shrink-0 items-center justify-center rounded-2xl bg-brand-dark text-[13px] font-extrabold tracking-wide text-gold shadow-lg"
            >
              ABP
            </view>
            <view class="flex min-w-0 flex-col">
              <text class="text-[15px] font-extrabold leading-tight tracking-wider text-ink">
                ABP / UNI-APP
              </text>
              <text class="mt-1 font-mono text-[11px] leading-tight text-muted">
                uni-app workspace
              </text>
            </view>
          </view>
          <view
            class="flex shrink-0 items-center gap-2 font-mono text-[11px] tracking-wide text-muted"
          >
            <view class="h-1.5 w-1.5 rounded-full bg-[#2f9e7c]" />
            <text>{{ eyebrow }}</text>
          </view>
        </view>
        <text class="block text-[34px] font-black leading-tight tracking-tight text-ink">
          {{ title }}
        </text>
        <text class="mt-2 block max-w-[600px] text-[14px] leading-relaxed text-muted">
          {{ lead }}
        </text>
      </view>

      <view class="mt-6">
        <slot />
      </view>
    </view>
  </view>
</template>
