import { defineManifestConfig } from '@uni-helper/vite-plugin-uni-manifest'

export default defineManifestConfig({
  name: 'ABP',
  appid: '__UNI__4CA0FD2',
  description: 'ABP - ABP-style uni-app workspace',
  versionName: '0.1.0',
  versionCode: '100',
  transformPx: false,
  vueVersion: '3',
  'app-plus': {
    usingComponents: true,
    nvueStyleCompiler: 'uni-app',
    compilerVersion: 3,
    compatible: {
      ignoreVersion: true,
    },
    splashscreen: {
      alwaysShowBeforeRender: true,
      waiting: true,
      autoclose: true,
      delay: 0,
    },
    modules: {},
    distribute: {
      android: {
        minSdkVersion: 21,
        targetSdkVersion: 30,
        permissions: [],
      },
      ios: {},
      sdkConfigs: {},
    },
  },
  'mp-weixin': {
    appid: '',
    setting: {
      urlCheck: false,
      es6: true,
      postcss: true,
      minified: true,
    },
    optimization: {
      subPackages: true,
    },
    mergeVirtualHostAttributes: true,
    usingComponents: true,
  },
  h5: {
    title: 'ABP',
    router: {
      mode: 'hash',
      base: '/',
    },
  },
  uniStatistics: {
    enable: false,
  },
})
