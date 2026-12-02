# Extension tool set based on abp cli

Provides quick creation of template projects, JavaScript library commands and more.

## Getting started

```shell
dotnet tool install --global LINGYUN.Abp.Cli
```

## Usage

```shell
Usage:

    labp <command> <target> [options]

Command List:

    > help: Show command line help. Write ` labp help <command> `
    > create: Generate a new solution based on the customed ABP startup templates.
    > generate-proxy: Generates client service proxies and DTOs to consume HTTP APIs.
    > generate-view: Generate the view code from the http api proxy.

To get a detailed help for a command:

    labp help <command>
```

## Features

* Support for generating TypeScript client proxy code
  - Axios HTTP client
  - Vben Admin integration
  - UniApp integration
* Support for generating Flutter client proxy code
  - Dio HTTP client
  - REST service integration
* Support for generating view code
  - Vben Admin view templates
  - Flutter GetX view templates
* Custom ABP startup templates
* Generate a vben5 CRUD module from the embedded npm package template

## Generate a vben5 CRUD module

```shell
labp generate-view -t vben5-crud -m shop -e Product -u https://localhost:44302 -o D:\work\vben5
```

The entity definition (types and fields) is read from the remote api definition (`-u|--url`), and the generated page
table/form are built from the entity properties. The table title uses `$t('<Module>.<Entity>')`, and the
column/form labels use `$t('<Module>.<Field>')` (PascalCase). The `-o|--output` must point to a vben5 root directory
(the directory that contains `pnpm-workspace.yaml`).

| Option                      | Description                                                    |
| --------------------------- | -------------------------------------------------------------- |
| `-t\|--type vben5-crud`     | Generate the vben5 frontend CRUD module                        |
| `-u\|--url <url>`           | Remote api definition url, e.g. `https://localhost:44302`      |
| `-m\|--module <name>`       | Module name (kebab), default: `app`                             |
| `-e\|--entity <name>`       | Entity name; optional when the module contains one controller  |
| `-f\|--force`               | Overwrite existing files                                       |

The generated module contains the `packages/@abp/<module>` npm package, the `apps/app-antd` page/router, a dedicated `<Module>.json` locale file per language and the workspace dependency. Run `pnpm install` once after generation.

## Feedback

Have a question and need feedback?

- [Github issues](https://github.com/colinin/abp-next-admin/issues)

[简体中文](./README.zh-Hans.md)