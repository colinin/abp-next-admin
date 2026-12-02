import { defineConfig } from '@vben/eslint-config';

export default defineConfig([
  {
    // 模板文件包含占位符, 生成后才能解析, 不参与 eslint 校验
    ignores: ['templates/**'],
  },
]);
