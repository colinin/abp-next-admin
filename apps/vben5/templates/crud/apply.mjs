#!/usr/bin/env node

/**
 * Vben5 CRUD 模块模板生成脚本。
 *
 * 在 vben5 根目录执行:
 *   node templates/crud/apply.mjs --module demo --entity Book
 *
 * 或者复制模板后执行:
 *   node templates/crud/apply.mjs --module demo --entity Book --output .
 */
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const templateRoot = dirname(fileURLToPath(import.meta.url));
const contentRoot = join(templateRoot, 'content');
const localesRoot = join(templateRoot, 'locales');
const locales = ['zh-CN', 'en-US'];

function info(message) {
  console.log(message);
}

function fail(message) {
  console.error(`\n[error] ${message}\n`);
  process.exit(1);
}

function parseArgs(argv) {
  const args = {
    force: false,
    install: false,
  };

  for (let index = 0; index < argv.length; index++) {
    const arg = argv[index];
    const nextValue = () => {
      const value = argv[++index];
      if (value === undefined || value.startsWith('--')) {
        fail(`参数 ${arg} 缺少值`);
      }
      return value;
    };

    switch (arg) {
      case '--entity':
      case '-e': {
        args.entity = nextValue();
        break;
      }
      case '--entity-title': {
        args.entityTitle = nextValue();
        break;
      }
      case '--entity-title-en': {
        args.entityTitleEn = nextValue();
        break;
      }
      case '--force':
      case '-f': {
        args.force = true;
        break;
      }
      case '--help':
      case '-h': {
        args.help = true;
        break;
      }
      case '--install': {
        args.install = true;
        break;
      }
      case '--module':
      case '-m': {
        args.module = nextValue();
        break;
      }
      case '--module-title': {
        args.moduleTitle = nextValue();
        break;
      }
      case '--module-title-en': {
        args.moduleTitleEn = nextValue();
        break;
      }
      case '--output':
      case '-o': {
        args.output = nextValue();
        break;
      }
      default: {
        fail(`未知参数: ${arg}，使用 --help 查看帮助`);
      }
    }
  }

  return args;
}

function toPascal(value) {
  return value
    .split(/[^a-zA-Z0-9]+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join('');
}

function toCamel(value) {
  const pascal = toPascal(value);
  return pascal ? pascal.charAt(0).toLowerCase() + pascal.slice(1) : pascal;
}

function toKebab(value) {
  return value
    .replaceAll(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replaceAll(/[^a-zA-Z0-9]+/g, '-')
    .replaceAll(/^-+|-+$/g, '')
    .toLowerCase();
}

function pluralize(value) {
  if (/[^aeiou]y$/i.test(value)) {
    return `${value.slice(0, -1)}ies`;
  }
  if (/(s|x|z|ch|sh)$/i.test(value)) {
    return `${value}es`;
  }
  return `${value}s`;
}

function buildReplacements(args) {
  const moduleInput = args.module;
  if (!moduleInput) {
    fail('缺少 --module 参数，例如: --module demo');
  }

  const moduleKebab = toKebab(moduleInput);
  if (!/^[a-z][a-z0-9-]*$/.test(moduleKebab)) {
    fail(`模块名称不合法: ${moduleInput}，仅支持字母、数字和 -`);
  }

  const modulePascal = toPascal(moduleKebab);
  const entityInput = args.entity ?? modulePascal;
  const entityPascal = toPascal(entityInput);
  if (!/^[A-Z][a-zA-Z0-9]*$/.test(entityPascal)) {
    fail(`实体名称不合法: ${entityInput}`);
  }

  const entityCamel = toCamel(entityPascal);
  const entitiesPascal = pluralize(entityPascal);
  const entitiesKebab = toKebab(entitiesPascal);

  return {
    entityCamel,
    entityPascal,
    entityPluralPascal: entitiesPascal,
    entityTitle: args.entityTitle ?? entityPascal,
    entityTitleEn: args.entityTitleEn ?? entityPascal,
    entityKebab: entitiesKebab,
    moduleKebab,
    modulePascal,
    moduleTitle: args.moduleTitle ?? modulePascal,
    moduleTitleEn: args.moduleTitleEn ?? modulePascal,
    replacements: {
      __Entities__: entitiesPascal,
      __Entity__: entityPascal,
      __Module__: modulePascal,
      __ModuleTitle__: args.moduleTitle ?? modulePascal,
      __ModuleTitleEn__: args.moduleTitleEn ?? modulePascal,
      __EntityTitle__: args.entityTitle ?? entityPascal,
      __EntityTitleEn__: args.entityTitleEn ?? entityPascal,
      __EntitiesTitleEn__: args.entityTitleEn
        ? pluralize(args.entityTitleEn)
        : entitiesPascal,
      __entities__: entitiesKebab,
      __entity__: entityCamel,
      __module__: moduleKebab,
    },
  };
}

function createReplacer(replacements) {
  const tokens = Object.keys(replacements).sort(
    (left, right) => right.length - left.length,
  );

  return (text) => {
    let result = text;
    for (const token of tokens) {
      result = result.replaceAll(token, replacements[token]);
    }
    return result;
  };
}

function walkFiles(directory, files = []) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const fullPath = join(directory, entry.name);
    if (entry.isDirectory()) {
      walkFiles(fullPath, files);
    } else if (entry.isFile()) {
      files.push(fullPath);
    }
  }
  return files;
}

function listContentPlans(root, replace) {
  return walkFiles(contentRoot).map((source) => {
    const relativePath = relative(contentRoot, source).split(sep).join('/');
    const targetRelativePath = replace(relativePath);
    return {
      source,
      target: join(root, targetRelativePath),
      targetRelativePath,
    };
  });
}

function ensureVbenRoot(root) {
  if (!existsSync(root) || !statSync(root).isDirectory()) {
    fail(`输出目录不存在: ${root}`);
  }
  if (!existsSync(join(root, 'pnpm-workspace.yaml'))) {
    fail(`输出目录不是 vben5 根目录(缺少 pnpm-workspace.yaml): ${root}`);
  }
  if (!existsSync(join(root, 'apps', 'app-antd', 'package.json'))) {
    fail(`输出目录缺少 apps/app-antd/package.json: ${root}`);
  }
}

function addDependency(packageJsonPath, name, version) {
  const packageJson = JSON.parse(readFileSync(packageJsonPath, 'utf8'));
  packageJson.dependencies ??= {};
  if (packageJson.dependencies[name] === version) {
    return false;
  }
  packageJson.dependencies[name] = version;
  packageJson.dependencies = Object.fromEntries(
    Object.entries(packageJson.dependencies).sort(([left], [right]) =>
      left.localeCompare(right),
    ),
  );
  writeFileSync(
    packageJsonPath,
    `${JSON.stringify(packageJson, null, 2)}\n`,
    'utf8',
  );
  return true;
}

function mergeLocale(locale, moduleKebab, replace) {
  const sourcePath = join(localesRoot, `${locale}.json`);
  const targetPath = join(
    rootDirectory,
    'apps',
    'app-antd',
    'src',
    'locales',
    'langs',
    locale,
    'abp.json',
  );

  if (!existsSync(sourcePath)) {
    fail(`模板缺少语言资源: ${sourcePath}`);
  }
  if (!existsSync(targetPath)) {
    fail(`应用缺少语言资源: ${targetPath}`);
  }

  const snippet = JSON.parse(replace(readFileSync(sourcePath, 'utf8')));
  const namespace = snippet[moduleKebab] ?? Object.values(snippet)[0];
  const target = JSON.parse(readFileSync(targetPath, 'utf8'));
  target[moduleKebab] = namespace;
  writeFileSync(targetPath, `${JSON.stringify(target, null, 2)}\n`, 'utf8');
}

let rootDirectory = process.cwd();

function main() {
  const args = parseArgs(process.argv.slice(2));

  if (args.help) {
    printHelp();
    return;
  }

  rootDirectory = resolve(args.output ?? process.cwd());
  ensureVbenRoot(rootDirectory);

  const derived = buildReplacements(args);
  const replace = createReplacer(derived.replacements);

  info(`模板目录: ${templateRoot}`);
  info(`输出目录: ${rootDirectory}`);
  info(
    `模块: ${derived.modulePascal} (${derived.moduleKebab}), 实体: ${derived.entityPascal} (${derived.entityKebab})`,
  );

  const plans = listContentPlans(rootDirectory, replace);
  const conflicts = plans.filter((plan) => existsSync(plan.target));
  if (conflicts.length > 0 && !args.force) {
    fail(
      `以下文件已存在，使用 --force 覆盖:\n${conflicts
        .map((plan) => `  - ${plan.targetRelativePath}`)
        .join('\n')}`,
    );
  }

  for (const plan of plans) {
    mkdirSync(dirname(plan.target), { recursive: true });
    writeFileSync(plan.target, replace(readFileSync(plan.source, 'utf8')), 'utf8');
  }
  info(`已生成 ${plans.length} 个文件`);

  const packageJsonPath = join(
    rootDirectory,
    'apps',
    'app-antd',
    'package.json',
  );
  const dependencyName = `@abp/${derived.moduleKebab}`;
  if (addDependency(packageJsonPath, dependencyName, 'workspace:*')) {
    info(`已添加依赖: ${dependencyName}`);
  } else {
    info(`依赖已存在: ${dependencyName}`);
  }

  for (const locale of locales) {
    mergeLocale(locale, derived.moduleKebab, replace);
  }
  info(`已合并语言资源: ${locales.join(', ')}`);

  if (args.install) {
    info('执行 pnpm install ...');
    const result = spawnSync('pnpm', ['install', '--prefer-offline'], {
      cwd: rootDirectory,
      shell: process.platform === 'win32',
      stdio: 'inherit',
    });
    if (result.status !== 0) {
      fail('pnpm install 执行失败');
    }
  }

  info('');
  info('生成完成，后续步骤:');
  info('  1. pnpm install');
  info(`  2. pnpm --filter @abp/app-antd dev`);
  info(
    `  3. 后端实现 API: /api/${derived.moduleKebab}/${derived.entityKebab} 与权限: ${derived.modulePascal}.${derived.entityPluralPascal}`,
  );
}

function printHelp() {
  console.log(`
Vben5 CRUD 模块模板

用法:
  node templates/crud/apply.mjs --module <module> [options]

参数:
  -m, --module <name>          模块名称，例如 demo
  -e, --entity <name>          实体名称(单数)，例如 Book，默认取模块名称
      --module-title <title>   模块中文标题
      --module-title-en <txt>  模块英文标题
      --entity-title <title>   实体中文标题
      --entity-title-en <txt>  实体英文标题
  -o, --output <dir>           输出目录，默认当前目录，必须是 vben5 根目录
  -f, --force                  覆盖已存在的文件
      --install                生成后执行 pnpm install
  -h, --help                   显示帮助

示例:
  node templates/crud/apply.mjs --module demo --entity Book
  node templates/crud/apply.mjs --module demo --entity Book --module-title 演示 --entity-title 书籍 --install
`);
}

main();
