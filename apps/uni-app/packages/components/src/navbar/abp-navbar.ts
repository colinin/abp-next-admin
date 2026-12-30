import { ABP_ROUTER, container } from '@abp/core'
import WdNavbar from '@wot-ui/ui/components/wd-navbar/wd-navbar.vue'
import { defineComponent, h } from 'vue'

/** 点击左侧返回按钮，交由主应用的路由服务处理返回。 */
function handleClickLeft(): void {
  void container
    .resolve(ABP_ROUTER)
    .navigateBack()
    .catch(() => undefined)
}

/**
 * AbpNavbar
 * 基于 `wd-navbar` 封装的应用页面导航栏。
 *
 * 行为：
 * - 默认根据页面栈自动显示返回箭头；
 * - 点击返回时统一调用 `ABP_ROUTER.navigateBack()`；
 * - `back=false` 可关闭返回行为；
 * - 其他属性和 `wd-navbar` 的全部插槽继续透传。
 *
 * @example
 * ```vue
 * <AbpNavbar title="设置" safe-area-inset-top>
 *   <template #right>
 *     <wd-button size="small" text="保存" />
 *   </template>
 * </AbpNavbar>
 * ```
 */
export const AbpNavbar = defineComponent({
  name: 'AbpNavbar',
  inheritAttrs: false,
  props: {
    /** 导航栏标题；也可以通过 `title` 插槽自定义。 */
    title: {
      type: String,
      default: '',
    },
    /** 是否显示左侧箭头 */
    leftArrow: {
      type: Boolean,
      default: false,
    },
    /** 左侧返回箭头后的文案。 */
    leftText: {
      type: String,
      default: '',
    },
    /** 右侧文案；存在 `right` 插槽时优先展示插槽内容。 */
    rightText: {
      type: String,
      default: '',
    },
    /** 是否启用返回行为；页面没有上级页面时仍会隐藏返回箭头。 */
    back: {
      type: Boolean,
      default: true,
    },
    /** 是否显示导航栏底部边框。 */
    bordered: {
      type: Boolean,
      default: false,
    },
    /** 是否固定在页面顶部。 */
    fixed: {
      type: Boolean,
      default: false,
    },
    /** 固定到顶部时是否生成等高占位元素。 */
    placeholder: {
      type: Boolean,
      default: false,
    },
    /** 导航栏层级，透传给 `wd-navbar`。 */
    zIndex: {
      type: Number,
      default: 10,
    },
    /** 是否开启顶部安全区适配。 */
    safeAreaInsetTop: {
      type: Boolean,
      default: false,
    },
    /** 是否禁用左侧返回区域。 */
    leftDisabled: {
      type: Boolean,
      default: false,
    },
    /** 是否禁用右侧操作区域。 */
    rightDisabled: {
      type: Boolean,
      default: false,
    },
    /** 透传给 `wd-navbar` 的自定义根节点类名。 */
    customClass: {
      type: String,
      default: '',
    },
    /** 透传给 `wd-navbar` 的自定义根节点样式。 */
    customStyle: {
      type: String,
      default: '',
    },
  },
  setup(props, { attrs, slots }) {
    return () =>
      h(
        WdNavbar,
        {
          ...attrs,
          title: props.title,
          leftText: props.leftText,
          rightText: props.rightText,
          leftArrow: props.leftArrow,
          bordered: props.bordered,
          fixed: props.fixed,
          placeholder: props.placeholder,
          zIndex: props.zIndex,
          safeAreaInsetTop: props.safeAreaInsetTop,
          leftDisabled: props.leftDisabled,
          rightDisabled: props.rightDisabled,
          customClass: props.customClass,
          customStyle: props.customStyle,
          onClickLeft: handleClickLeft,
        },
        slots,
      )
  },
})
