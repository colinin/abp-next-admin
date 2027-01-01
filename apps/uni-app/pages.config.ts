import { defineUniPages } from '@uni-helper/vite-plugin-uni-pages'
import { abpTabBar } from './app/src/tabbar/config'

export default defineUniPages({
  globalStyle: {
    navigationStyle: 'custom',
    navigationBarTitleText: 'ABP',
    navigationBarBackgroundColor: '#f4f1ea',
    navigationBarTextStyle: 'black',
    backgroundColor: '#f4f1ea',
  },
  easycom: {
    autoscan: true,
    custom: {
      '^wd-rich-text-node$': '@wot-ui/ui/components/wd-rich-text/render/wd-rich-text-node.vue',
      '^wd-(.*)': '@wot-ui/ui/components/wd-$1/wd-$1.vue',
    },
  },
  tabBar: abpTabBar,
})
