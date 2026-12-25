import { defineComponent, h, type PropType } from 'vue'
import WdCell from '@wot-ui/ui/components/wd-cell/wd-cell.vue'
import WdIcon from '@wot-ui/ui/components/wd-icon/wd-icon.vue'

/**
 * A Wot cell with a colored prefix icon.
 *
 * All other attributes (for example `title`, `label`, `is-link` and click listeners)
 * are forwarded to the underlying `wd-cell`. Slots other than `prefix` are also forwarded.
 */
export const AbpIconCell = defineComponent({
  name: 'AbpIconCell',
  inheritAttrs: false,
  props: {
    title: {
      type: String,
      default: '',
    },
    border: {
      type: Boolean,
      default: true,
    },
    isLink: {
      type: Boolean,
      default: false,
    },
    icon: {
      type: String,
      required: true,
    },
    iconColor: {
      type: String,
      default: 'var(--wot-primary-6)',
    },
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
