# LINGYUN.Abp.ProjectManagement

基于 `dotnet new` 的项目模板代码生成器模块。

参考 `LINGYUN.Abp.Cli` 的 `create` 命令实现，支持：

- 维护项目模板（模板短名称、显示名称、图标、排序、启用状态）
- 支持上传自定义模板包（存储在应用 Templates 目录，数据库保存引用路径）
- 维护模板参数（参数键、命令行参数、是否必填、参数类型、默认值、可选值）
- 基于模板创建项目、修改项目参数
- 调用 `dotnet new <template>` 生成项目
- 按模板参数中的占位符替换文件内容以及文件/目录名称
- 以 SSE 实时输出构建命令结果，并记录构建状态与构建日志
- 调用 `labp generate-view` 生成 vben5 前端代码
- 将生成结果打包为 zip 下载

## 工作原理

1. `Token` 参数（`FullKey` 为空）：生成完成后，将文件内容以及文件/目录名称中的参数键替换为参数值。
   例如 `PackageName`、`CompanyName`。
2. `Command` 参数（`FullKey` 非空）：以 `--Key value` 的形式传递给 `dotnet new`。
   例如 `--DatabaseManagement MySQL`；当参数类型为 `Empty` 时，作为开关参数传递（值为 `true` 时追加）。
3. 内置将 `project-name` 占位符替换为 kebab 格式的项目名称，与 CLI 的 `create` 命令保持一致。

## 使用前提

宿主环境必须已经安装对应的 `dotnet new` 模板，例如：

```bash
dotnet new install LINGYUN.Abp.MicroService.Templates::10.7.0
```

模板的 `shortName` 即为模板的 `Name`（例如 `lam`、`laa`），
可以在 `aspnet-core/templates/micro/content/.template.config/template.json` 中查看。

## 配置

```csharp
Configure<AbpProjectManagementOptions>(options =>
{
    // 生成项目的根目录, 每个项目以项目 Id 为子目录
    options.WorkingDirectory = Path.Combine(Directory.GetCurrentDirectory(), "Projects");
    // 自定义模板包存储目录
    options.TemplatesDirectory = Path.Combine(Directory.GetCurrentDirectory(), "Templates");
    // 允许上传的模板包扩展名
    options.AllowedTemplatePackageExtensions = new[] { ".nupkg" };
    // dotnet 命令行
    options.DotnetCommand = "dotnet";
    // 前端代码生成 CLI 的默认工作目录
    options.CliWorkingDirectory = Path.Combine(Path.GetTempPath(), "projects");
    // 前端代码生成使用的 cli 命令行
    options.CliCommand = "labp";
    // 构建超时时间(秒)
    options.BuildTimeoutSeconds = 600;
    // 构建前是否删除已存在的输出目录
    options.DeleteExistingOutput = true;
    // 是否写入默认模板数据(lam、laa)
    options.SeedDefaultTemplates = true;
});
```

## 自定义模板

上传的模板包保存在 `TemplatesDirectory/<templateId>/` 目录下，数据库 `PackagePath` 字段保存相对路径。
构建时先执行 `dotnet new install <PackagePath> --force`，再执行 `dotnet new <TemplateName>`。

## 权限

| 权限                                        | 说明           |
| ------------------------------------------- | -------------- |
| `AbpProjectManagement.Templates`            | 模板管理       |
| `AbpProjectManagement.Templates.Create`     | 新增模板       |
| `AbpProjectManagement.Templates.Update`     | 修改模板       |
| `AbpProjectManagement.Templates.Delete`     | 删除模板       |
| `AbpProjectManagement.Projects`             | 项目管理       |
| `AbpProjectManagement.Projects.Create`      | 新增项目       |
| `AbpProjectManagement.Projects.Update`      | 修改项目       |
| `AbpProjectManagement.Projects.Delete`      | 删除项目       |
| `AbpProjectManagement.Projects.Build`       | 构建项目       |
| `AbpProjectManagement.Projects.Download`    | 下载项目产物   |
| `AbpProjectManagement.Projects.GenerateView`| 生成前端代码   |

拥有项目管理权限的用户可以读取模板列表，用于创建项目时选择模板。

## API

模板管理：

- `GET    /api/project-management/templates`
- `GET    /api/project-management/templates/{id}`
- `POST   /api/project-management/templates`
- `PUT    /api/project-management/templates/{id}`
- `DELETE /api/project-management/templates/{id}`
- `POST   /api/project-management/templates/{id}/package`（上传自定义模板包）

项目管理：

- `GET    /api/project-management/projects`
- `GET    /api/project-management/projects/{id}`
- `POST   /api/project-management/projects`
- `PUT    /api/project-management/projects/{id}`
- `DELETE /api/project-management/projects/{id}`
- `POST   /api/project-management/projects/{id}/build`（SSE 实时输出构建结果）
- `POST   /api/project-management/projects/{id}/generate-view`（调用 cli 生成前端代码）
- `GET    /api/project-management/projects/{id}/logs`
- `GET    /api/project-management/projects/{id}/items`
- `GET    /api/project-management/projects/{id}/download`

## 前端

前端实现在 `apps/vben5/packages/@abp/project`：

- 模板管理：`/project/templates`
- 项目管理：`/project/projects`

## 数据库

本模块已接入 `AdminService`，迁移位于：

`aspnet-core/migrations/LINGYUN.Abp.MicroService.AdminService.EntityFrameworkCore/Migrations`
