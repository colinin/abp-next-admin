import { defineComponent, h, type PropType } from 'vue'
import WdCell from '@wot-ui/ui/components/wd-cell/wd-cell.vue'
import WdIcon from '@wot-ui/ui/components/wd-icon/wd-icon.vue'

/**
 * AbpIconCell
 * 基于 `wd-cell` 的带前缀图标单元格。
 *
 * 除 `prefix` 外的 `wd-cell` 插槽会继续转发；未声明的属性、事件
 * （例如 `title`、`label`、`is-link` 和 `click`）也会透传给 `wd-cell`。
 */
export const AbpIconCell = defineComponent({
  name: 'AbpIconCell',
  inheritAttrs: false,
  props: {
    /** 单元格标题；未提供时可通过 `title` 插槽展示。 */
    title: {
      type: String,
      default: '',
    },
    /** 是否显示单元格边框。 */
    border: {
      type: Boolean,
      default: true,
    },
    /** 是否显示右侧箭头并启用链接样式。 */
    isLink: {
      type: Boolean,
      default: false,
    },
    /** 前缀图标名称，使用 Wot 图标库。 */
    icon: {
      type: String,
      required: true,
    },
    /** 前缀图标颜色，支持 Wot 主题变量或自定义颜色。 */
    iconColor: {
      type: String,
      default: 'var(--wot-primary-6)',
    },
    /** 前缀图标尺寸，数字按 px 处理，也可传字符串。 */
    iconSize: {
      type: [Number, String] as PropType<number | string>,
      default: 22,
    },
  },
  setup(props, { attrs, slots }) {
    return () =>
      h(
        WdCell,
        {
          ...attrs,
          border: props.border,
          title: props.title,
          isLink: props.isLink,
          center: true,
        },
        {
          ...slots,
          prefix: () =>
            h(WdIcon, {
              name: props.icon,
              color: props.iconColor,
              size: props.iconSize,
              customClass: 'wd-cell__prefix',
            }),
        },
      )
  },
})
