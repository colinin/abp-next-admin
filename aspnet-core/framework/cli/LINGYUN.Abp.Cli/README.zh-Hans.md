# 基于ABP CLI的扩展工具集

提供快速创建模板项目、生成JavaScript库命令等更多功能。

## 开始使用

```shell
dotnet tool install --global LINGYUN.Abp.Cli
```

打包项目为LINGYUN.Abp.Cli.8.3.0.nupkg

```shell
dotnet pack -o ./nupkg
dotnet tool install -g LINGYUN.Abp.Cli --version 8.3.0 --add-source ./nupkg
```

## 使用方法

```shell
使用方法:

    labp <command> <target> [options]

命令列表:

    > help: 显示命令行帮助。使用 ` labp help <command> ` 获取详细帮助
    > create: 基于自定义的ABP启动模板生成新的解决方案
    > generate-proxy: 生成客户端服务代理和DTO以消费HTTP API
    > generate-view: 从HTTP API代理生成视图代码

获取命令的详细帮助:

    labp help <command>
```

## 功能特性

* 支持生成TypeScript客户端代理代码
  - Axios HTTP客户端
  - Vben Admin集成
  - UniApp集成
* 支持生成Flutter客户端代理代码
  - Dio HTTP客户端
  - REST服务集成
* 支持生成视图代码
  - Vben Admin视图模板
  - Flutter GetX视图模板
* 自定义ABP启动模板
* 基于内嵌的 npm 包模板生成 vben5 CRUD 模块

## 生成 vben5 CRUD 模块

```shell
labp generate-view -t vben5-crud -m shop -e Product -o D:\work\vben5 --module-title 商城 --entity-title 商品
```

`-o|--output` 必须指向 vben5 根目录（包含 `pnpm-workspace.yaml` 的目录）。

| 参数                        | 说明                                       |
| --------------------------- | ------------------------------------------ |
| `-t\|--type vben5-crud`     | 生成 vben5 前端 CRUD 模块                  |
| `-m\|--module <name>`       | 模块名称(kebab)，默认 `app`                |
| `-e\|--entity <name>`       | 实体名称(单数)，默认取模块名称             |
| `--module-title <title>`    | 模块中文标题                               |
| `--module-title-en <title>` | 模块英文标题                               |
| `--entity-title <title>`    | 实体中文标题                               |
| `--entity-title-en <title>` | 实体英文标题                               |
| `-f\|--force`               | 覆盖已存在的文件                           |

生成的模块包含 `packages/@abp/<module>` npm 包、`apps/app-antd` 页面/路由、按模块命名的 `<module>.json` 语言资源以及工作区依赖。生成后执行一次 `pnpm install`。

## 反馈

有问题需要反馈？

- [Github问题](https://github.com/colinin/abp-next-admin/issues)

[English](./README.md)
