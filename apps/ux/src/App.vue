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
