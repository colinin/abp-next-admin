/**
 * Wot UI 以 TypeScript 源码发布，其内部代码不满足本包的 noUncheckedIndexedAccess。
 * 仅对包编译提供钩子类型入口，Vite 运行时仍解析真实的 @wot-ui/ui。
 */
import type { Dialog } from '@wot-ui/ui/components/wd-dialog/types'
import type { Toast } from '@wot-ui/ui/components/wd-toast/types'

export function useDialog(selector?: string): Dialog
export function useToast(selector?: string): Toast
