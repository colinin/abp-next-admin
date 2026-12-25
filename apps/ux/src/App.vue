<script setup lang="ts">
import { onLaunch } from '@dcloudio/uni-app'
import { LOGIN_PAGE, useAuth } from '@/hooks/useAuth'

const { rememberOAuthCallbackUrl, restoreSession } = useAuth()

onLaunch(() => {
  // OAuth 回调统一回到根路径，由登录页读取 code/state 并完成 token 交换。
  if (rememberOAuthCallbackUrl()) {
    uni.reLaunch({ url: LOGIN_PAGE })
    return
  }
  void restoreSession()
})
</script>

<style lang="scss">
page,
:root {
  // Wot UI 的主题色阶：按钮、Tag、Toast 通过 CSS 变量统一继承。
  --wot-primary-1: #e7f4f0;
  --wot-primary-2: #c7e5dc;
  --wot-primary-3: #99d0c1;
  --wot-primary-4: #63b5a1;
  --wot-primary-5: #389786;
  --wot-primary-6: #146c5b;
  --wot-primary-7: #0f5a4c;
  --wot-primary-8: #0d493e;
  --wot-primary-9: #0b3c33;
  --wot-primary-10: #092f29;
}

page {
  min-height: 100%;
  background-color: #f4f1ea;
  color: #172e28;
  font-family:
    'HarmonyOS Sans SC',
    'PingFang SC',
    'Microsoft YaHei',
    -apple-system,
    BlinkMacSystemFont,
    sans-serif;
  -webkit-font-smoothing: antialiased;
}
</style>
