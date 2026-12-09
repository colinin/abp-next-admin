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
* 基于内嵌的 npm 包模板生成 vben5 视图模块

## 生成 vben5 视图模块

```shell
labp generate-view -t vben5-view -m shop -e Product -u https://localhost:44302 -o D:\work\generated
```

实体定义（类型与字段）从远程接口描述（`-u|--url`）读取，生成的表格列与表单配置根据实体属性自动生成。
表格标题使用 `$t('<Module>.<Entity>')`，列/表单字段使用 `$t('<Module>.<Field>')`（帕斯卡命名）。

`-o|--output` 只是生成文件的输出目录，不再要求是 vben5 根目录。
生成文件保持 vben5 的相对目录结构，需要手动复制到 vben5 项目并添加依赖。

| 参数                        | 说明                                          |
| --------------------------- | --------------------------------------------- |
| `-t\|--type vben5-view`     | 生成 vben5 前端视图模块                       |
| `-u\|--url <url>`           | 远程接口地址，例如 `https://localhost:44302`  |
| `-m\|--module <name>`       | 模块名称(kebab)，默认 `app`                   |
| `-e\|--entity <name>`       | 实体名称；模块只有一个控制器时可省略          |
| `-f\|--force`               | 覆盖已存在的文件                              |

生成的输出包含 `packages/@abp/<module>` npm 包、`apps/app-antd` 页面/路由和 `<Module>.json` 语言资源。
将这些文件复制到 vben5 项目对应目录，在 `apps/app-antd/package.json` 中添加
`"@abp/<module>": "workspace:*"`，然后执行 `pnpm install`。

## 反馈

有问题需要反馈？

- [Github问题](https://github.com/colinin/abp-next-admin/issues)

[English](./README.md)
