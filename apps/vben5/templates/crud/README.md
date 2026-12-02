# Vben5 CRUD 模块模板

标准的 vben5 CRUD 模块模板。生成结果同时包含：

- `packages/@abp/<module>`：可发布的 npm 包（types/api/constants/components）
- `apps/app-antd`：页面、路由模块与多语言资源
- `apps/app-antd/package.json`：自动追加工作区依赖
- `apps/app-antd/src/locales/langs/<locale>/abp.json`：自动合并导航与页面文案

复制/生成到 vben5 根目录后即可运行（执行一次 `pnpm install`）。

## 目录结构

```text
templates/crud/
├── apply.mjs                 # 生成脚本（替换占位符 + 合并配置）
├── template.json             # 模板清单（占位符、参数、补丁说明）
├── locales/
│   ├── en-US.json            # 需要合并到 langs/en-US/abp.json 的命名空间
│   └── zh-CN.json            # 需要合并到 langs/zh-CN/abp.json 的命名空间
└── content/                  # 按 vben5 根目录结构组织
    ├── apps/app-antd/src/views/__module__/__entities__/index.vue
    ├── apps/app-antd/src/router/routes/modules/__module__.ts
    └── packages/@abp/__module__/
        ├── package.json
        ├── tsconfig.json
        └── src/
            ├── index.ts
            ├── api/use__Entities__Api.ts
            ├── components/__entities__/__Entity__Table.vue
            ├── constants/permissions.ts
            └── types/__entities__.ts
```

## 占位符

| 占位符              | 说明                         | 示例（Demo/Book） |
| ------------------- | ---------------------------- | ----------------- |
| `__Module__`        | 模块名称 Pascal              | `Demo`            |
| `__module__`        | 模块名称 kebab（包名/路由）  | `demo`            |
| `__Entity__`        | 实体名称 Pascal 单数         | `Book`            |
| `__entity__`        | 实体名称 camel 单数          | `book`            |
| `__Entities__`      | 实体名称 Pascal 复数         | `Books`           |
| `__entities__`      | 实体名称 kebab 复数（API 路径） | `books`        |
| `__ModuleTitle__`   | 模块中文标题                 | `演示模块`        |
| `__ModuleTitleEn__` | 模块英文标题                 | `Demo`            |
| `__EntityTitle__`   | 实体中文标题                 | `书籍`            |
| `__EntityTitleEn__` | 实体英文标题（单数）         | `Book`            |
| `__EntitiesTitleEn__` | 实体英文列表标题（复数）   | `Books`           |

复数规则：辅音 + y 变 `ies`，`s/x/z/ch/sh` 结尾加 `es`，其它加 `s`。

## 使用方式一：生成脚本

在 vben5 根目录执行：

```bash
# 生成 modules/demo 的 Book CRUD
node templates/crud/apply.mjs --module demo --entity Book

# 指定中英文标题并安装依赖
node templates/crud/apply.mjs \
  --module demo --entity Book \
  --module-title 演示模块 --module-title-en Demo \
  --entity-title 书籍 --entity-title-en Book \
  --install
```

参数：

```text
-m, --module <name>          模块名称（必填），例如 demo
-e, --entity <name>          实体名称（单数），默认取模块名称
    --module-title <title>   模块中文标题
    --module-title-en <txt>  模块英文标题
    --entity-title <title>   实体中文标题
    --entity-title-en <txt>  实体英文标题
-o, --output <dir>           输出目录，默认当前目录，必须是 vben5 根目录
-f, --force                  覆盖已存在的文件
    --install                生成后执行 pnpm install
```

## 使用方式二：手动复制

1. 复制 `content/apps`、`content/packages` 到 vben5 根目录；
2. 将路径与文件内容中的占位符替换为实际名称（参考上表）；
3. 将 `locales/zh-CN.json`、`locales/en-US.json` 的命名空间合并到对应 `abp.json`；
4. 在 `apps/app-antd/package.json` 的 `dependencies` 中加入 `"@abp/<module>": "workspace:*"`；
5. 执行 `pnpm install`。

## 与 CLI 的关系

CLI 的 `labp create <name> -t vben5` 使用同一份模板（嵌入在 `LINGYUN.Abp.Cli` 程序集中）：

```bash
labp create Demo -t vben5 -o <vben5-root> --entity Book --module-title 演示模块
```

## 生成后需要后端配合

模板假设后端存在如下 REST API 与权限（可按实际情况调整）：

- `GET/POST /api/<module>/<entities>`
- `GET/PUT/DELETE /api/<module>/<entities>/{id}`
- 权限：`<Module>.<Entities>`、`.Create`、`.Update`、`.Delete`

页面文案使用 `abp.<module>.*` 前端语言资源；字段名称等如需后端本地化，可替换为 `<Module>.DisplayName:*` 形式的 ABP 本地化资源键。

## 注意

- 模板目录本身不在 pnpm workspace 内，不会被安装/构建；
- `content/packages/@abp/__module__/package.json` 中的仓库目录、包名同样包含占位符；
- 生成的 npm 包默认版本为 `10.0.2`，可按需调整。
