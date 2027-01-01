import { computed, defineComponent, h, type PropType } from 'vue'
import WdText from '@wot-ui/ui/components/wd-text/wd-text.vue'

/** 分组标题左侧装饰的样式类型。 */
export type AbpSectionDecoration = '' | 'circle' | 'line' | 'square'

/**
 * AbpSection
 * 分组标题栏，提供与 `uni-section` 相近的标题、装饰线和内容插槽接口。
 *
 * 插槽：
 * - `right`：标题右侧操作区域；
 * - `decoration`：`type` 为空时自定义标题装饰；
 * - 默认插槽：分组内容。
 */
export const AbpSection = defineComponent({
  name: 'AbpSection',
  inheritAttrs: false,
  props: {
    /** 分组标题文字。 */
    title: {
      type: String,
      required: true,
    },
    /** 标题装饰类型；留空时使用 `decoration` 插槽。 */
    type: {
      // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- Vue runtime prop declarations require a constructor.
      type: String as PropType<AbpSectionDecoration>,
      default: 'line',
    },
    /** 标题文字颜色，支持 Wot 主题变量。 */
    titleColor: {
      type: String,
      default: 'var(--wot-text-main)',
    },
    /** 标题文字字号。 */
    titleFontSize: {
      type: String,
      default: '15px',
    },
    /** 左侧装饰线或装饰点的颜色。 */
    decorationColor: {
      type: String,
      default: 'var(--wot-primary-6)',
    },
    /** 标题栏内边距。 */
    headerPadding: {
      type: String,
      default: '12px 0',
    },
    /** 内容区内边距；`true` 使用 10px，字符串按原值使用，其他值不设置内边距。 */
    padding: {
      type: [Boolean, String] as PropType<boolean | string>,
      default: false,
    },
  },
  setup(props, { attrs, slots }) {
    const contentPadding = computed(() => {
      if (typeof props.padding === 'string') {
        return props.padding
      }
      return props.padding ? '10px' : '0'
    })
    const decorationStyle = computed(() => {
      switch (props.type) {
        case 'circle':
          return 'width: 8px; height: 8px; border-radius: 50%;'
        case 'square':
          return 'width: 8px; height: 8px;'
        case 'line':
          return 'width: 3px; height: 14px; border-radius: 2px;'
        default:
          return ''
      }
    })

    return () =>
      h('view', { ...attrs, style: ['display: block;', attrs.style] }, [
        h(
          'view',
          {
            style: `display: flex; align-items: center; padding: ${props.headerPadding};`,
          },
          [
            props.type
              ? h('view', {
                  style: `flex-shrink: 0; margin-right: 8px; background-color: ${props.decorationColor}; ${decorationStyle.value}`,
                })
              : slots.decoration?.(),
            h('view', { style: 'flex: 1; min-width: 0;' }, [
              h(WdText, {
                text: props.title,
                color: props.titleColor,
                size: props.titleFontSize,
                bold: true,
                customStyle: 'line-height: 1.4;',
              }),
            ]),
            slots.right
              ? h('view', { style: 'flex-shrink: 0; margin-left: 8px;' }, slots.right())
              : null,
          ],
        ),
        h(
          'view',
          { style: `display: block; padding: ${contentPadding.value};` },
          slots.default?.(),
        ),
      ])
  },
})
