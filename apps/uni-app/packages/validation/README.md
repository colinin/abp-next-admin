# @abp/validation

## 模块作用

`@abp/validation` 提供 ABP 风格的验证规则、包内本地化文案和验证服务，并把字段规则适配为 Wot UI `wd-form` 使用的 schema。服务通过依赖注入使用，页面和组件只依赖 `ABP_VALIDATION`，不直接编写或维护校验文案。

## 能力

- `provideAbpValidation({ i18n })`：注册 `AbpValidationService` 与 `ABP_VALIDATION`；传入宿主 i18n 时，把包内中文和英文文案合并到已注册的 `zh-*`、`en-*` 语言；
- `useValidation()`：从容器解析验证服务；
- `AbpValidationService`：提供必填、邮箱、手机号、信用卡号、URL、正则、范围、长度、文件扩展名、字段匹配和自定义异步校验器；
- `createFormSchema({...})`：生成与 Wot UI `FormSchema` 兼容的 schema，包含 `validate(model)` 和 `isRequired(path)`，可直接传给 `wd-form`；
- `validateValue(value, rules)`：校验单个值并返回首条错误文案，适用于不在 `wd-form` 内的轻量场景；
- `ValidationEnum`：验证文案的 i18n key，可通过 `mapEnumValidMessage(key, args)` 获取本地化文案；
- 内置文案位于 `src/lib/locale/zh-Hans.json` 与 `src/lib/locale/en.json`。

## 使用说明

在宿主组合根中，先注册 i18n，再注册 validation 并传入同一个 i18n 实例：

```ts
import { createAbpApp, provideAbpCore, readEnvironment } from '@abp/core'
import { provideAbpI18n } from '@abp/i18n'
import { provideAbpValidation } from '@abp/validation'

createAbpApp(
  provideAbpCore({ environment: readEnvironment() }),
  provideAbpI18n({ i18n }),
  provideAbpValidation({ i18n }),
)
```

表单使用 `wd-form` 和 `wd-form-item`，规则由验证服务生成，校验通过后再提交：

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from '@abp/i18n'
import { useValidation } from '@abp/validation'
import type { FormInstance } from '@wot-ui/ui/components/wd-form/types'

const { t } = useI18n()
const validation = useValidation()
const formRef = ref<FormInstance>()
const schema = computed(() =>
  validation.createFormSchema({
    userName: validation.fieldRequired({ name: t('identity.users.form.userName') }),
    email: [
      ...validation.fieldRequired({ name: t('identity.users.form.email') }),
      ...validation.fieldDoNotValidEmailAddress({ name: t('identity.users.form.email') }),
    ],
  }),
)

async function submit(): Promise<void> {
  const result = await formRef.value?.validate()
  if (result?.valid) {
    // 调用业务保存逻辑
  }
}
</script>

<template>
  <wd-form ref="formRef" :model="form" :schema="schema" border validate-trigger="blur">
    <wd-form-item prop="userName" title="用户名">
      <wd-input v-model="form.userName" />
    </wd-form-item>
    <wd-form-item prop="email" title="邮箱">
      <wd-input v-model="form.email" />
    </wd-form-item>
  </wd-form>
  <wd-button @click="submit">保存</wd-button>
</template>
```

`wd-form` 负责校验触发、错误展示与必填星号；规则执行和错误文案由验证服务负责。规则字段名 `name` 应传入调用方已本地化的标签，例如 `t('identity.users.form.email')`。

自定义规则可使用 `defineValidator({ validator, message })`；`validator` 返回 `true` 表示通过，支持异步。需要校验提示中的枚举文案时使用：

```ts
import { useValidation, ValidationEnum } from '@abp/validation'

const validation = useValidation()
const message = validation.mapEnumValidMessage(ValidationEnum.FieldRequired, ['Email'])
```

## 测试方法

```powershell
pnpm test
pnpm exec vitest run packages/validation
pnpm check
```

## 构建方法

```powershell
pnpm build:packages
```

构建入口为 `src/public-api.ts`，输出为 `dist/public-api.js`、类型声明与语言包 JSON。
