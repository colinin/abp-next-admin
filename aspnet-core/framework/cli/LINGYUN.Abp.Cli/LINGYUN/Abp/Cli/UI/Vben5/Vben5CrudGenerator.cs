using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Logging.Abstractions;
using LINGYUN.Abp.Cli.UI;
using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Reflection;
using System.Text;
using System.Text.Encodings.Web;
using System.Text.Json;
using System.Text.Json.Nodes;
using System.Text.RegularExpressions;
using System.Threading.Tasks;
using Volo.Abp;
using Volo.Abp.Cli;
using Volo.Abp.Cli.Utils;
using Volo.Abp.DependencyInjection;

namespace LINGYUN.Abp.Cli.UI.Vben5
{
    /// <summary>
    /// 基于内嵌模板生成 vben5 标准 CRUD 模块。
    /// <para>模板路径: LINGYUN/Abp/Cli/UI/Vben5/Templates/Content, 以 EmbeddedResource 方式打包进 CLI</para>
    /// </summary>
    public class Vben5CrudGenerator : IViewGenerator, ISingletonDependency
    {
        /// <summary>
        /// generate-view 命令中使用的生成器名称
        /// </summary>
        public const string Name = "vben5-crud";

        /// <summary>
        /// 内嵌资源前缀
        /// </summary>
        public const string ResourcePrefix = "LINGYUN.Abp.Cli.UI.Vben5.Templates.";

        /// <summary>
        /// 生成器扩展参数字典的键
        /// </summary>
        public static class PropertyNames
        {
            public const string Entity = "entity";
            public const string ModuleTitle = "module-title";
            public const string ModuleTitleEn = "module-title-en";
            public const string EntityTitle = "entity-title";
            public const string EntityTitleEn = "entity-title-en";
            public const string Force = "force";
        }

        private const string ContentDirectory = "Content/";

        private static readonly Regex ModuleNameRegex = new("^[a-z][a-z0-9-]*$", RegexOptions.Compiled);
        private static readonly Regex EntityNameRegex = new("^[A-Z][a-zA-Z0-9]*$", RegexOptions.Compiled);

        private static readonly JsonSerializerOptions JsonOptions = new()
        {
            WriteIndented = true,
            Encoder = JavaScriptEncoder.UnsafeRelaxedJsonEscaping,
        };

        public ILogger<Vben5CrudGenerator> Logger { get; set; }

        public Vben5CrudGenerator()
        {
            Logger = NullLogger<Vben5CrudGenerator>.Instance;
        }

        public virtual Task GenerateAsync(GenerateViewArgs args)
        {
            if (args.Output.IsNullOrWhiteSpace())
            {
                throw new CliUsageException("The output folder is required for the vben5-crud generator.");
            }

            var extraProperties = args.ExtraProperties;

            Generate(new Vben5CrudGenerateArgs(
                args.Module,
                args.Output,
                extraProperties.GetOrDefault(PropertyNames.Entity),
                extraProperties.GetOrDefault(PropertyNames.ModuleTitle),
                extraProperties.GetOrDefault(PropertyNames.ModuleTitleEn),
                extraProperties.GetOrDefault(PropertyNames.EntityTitle),
                extraProperties.GetOrDefault(PropertyNames.EntityTitleEn),
                IsTrue(extraProperties.GetOrDefault(PropertyNames.Force))));

            return Task.CompletedTask;
        }

        public virtual void Generate(Vben5CrudGenerateArgs args)
        {
            var moduleKebab = ToKebab(args.Module);
            if (!ModuleNameRegex.IsMatch(moduleKebab))
            {
                throw new CliUsageException($"Invalid module name '{args.Module}', only letters, digits and '-' are allowed.");
            }

            var modulePascal = ToPascal(moduleKebab);
            var entityPascal = ToPascal(args.Entity ?? modulePascal);
            if (!EntityNameRegex.IsMatch(entityPascal))
            {
                throw new CliUsageException($"Invalid entity name '{args.Entity}', the entity name must be pascal case.");
            }

            var entityCamel = ToCamel(entityPascal);
            var entityPluralPascal = Pluralize(entityPascal);
            var entityPluralKebab = ToKebab(entityPluralPascal);

            var replacements = new Dictionary<string, string>(StringComparer.Ordinal)
            {
                ["__Module__"] = modulePascal,
                ["__module__"] = moduleKebab,
                ["__Entity__"] = entityPascal,
                ["__entity__"] = entityCamel,
                ["__Entities__"] = entityPluralPascal,
                ["__entities__"] = entityPluralKebab,
                ["__ModuleTitle__"] = args.ModuleTitle ?? modulePascal,
                ["__ModuleTitleEn__"] = args.ModuleTitleEn ?? modulePascal,
                ["__EntityTitle__"] = args.EntityTitle ?? entityPascal,
                ["__EntityTitleEn__"] = args.EntityTitleEn ?? entityPascal,
                ["__EntitiesTitleEn__"] = args.EntityTitleEn.IsNullOrWhiteSpace()
                    ? entityPluralPascal
                    : Pluralize(args.EntityTitleEn),
            };

            var root = Path.GetFullPath(args.OutputFolder);
            EnsureVbenRoot(root);

            var resources = LoadTemplateResources();

            var plans = BuildContentPlans(resources, replacements, root);

            var conflicts = plans.Where(plan => File.Exists(plan.Value)).ToList();
            if (conflicts.Count > 0 && !args.Force)
            {
                var conflictList = conflicts
                    .Select(plan => "  - " + Path.GetRelativePath(root, plan.Value).Replace('\\', '/'))
                    .JoinAsString(Environment.NewLine);

                throw new CliUsageException(
                    "The following files already exist, use --force to overwrite:" +
                    Environment.NewLine + conflictList);
            }

            foreach (var plan in plans)
            {
                var directory = Path.GetDirectoryName(plan.Value);
                if (!directory.IsNullOrWhiteSpace())
                {
                    Directory.CreateDirectory(directory!);
                }

                var content = ReplaceTokens(resources[plan.Key], replacements);
                File.WriteAllText(plan.Value, content, new UTF8Encoding(false));
            }

            var dependencyName = AddDependency(root, moduleKebab);

            Logger.LogInformation($"Vben5 module '{moduleKebab}' generated to '{root}'.");
            Logger.LogInformation($"  files        : {plans.Count}");
            Logger.LogInformation($"  dependency   : {dependencyName}");
            Logger.LogInformation($"  localization : {moduleKebab}.json (zh-CN / en-US)");
            Logger.LogInformation("Next steps:");
            Logger.LogInformation("  pnpm install");
            Logger.LogInformation("  pnpm --filter @abp/app-antd dev");
            Logger.LogInformation($"  backend api  : /api/{moduleKebab}/{entityPluralKebab}");
            Logger.LogInformation($"  permissions  : {modulePascal}.{entityPluralPascal}");
        }

        protected virtual void EnsureVbenRoot(string root)
        {
            if (!Directory.Exists(root))
            {
                throw new CliUsageException($"The output folder '{root}' does not exist.");
            }

            if (!File.Exists(Path.Combine(root, "pnpm-workspace.yaml")))
            {
                throw new CliUsageException(
                    $"The output folder '{root}' is not a vben5 root directory (pnpm-workspace.yaml was not found).");
            }

            if (!File.Exists(Path.Combine(root, "apps", "app-antd", "package.json")))
            {
                throw new CliUsageException(
                    $"The output folder '{root}' does not contain apps/app-antd/package.json.");
            }
        }

        /// <summary>
        /// 读取内嵌模板, key 为相对于模板根目录的路径
        /// </summary>
        protected virtual Dictionary<string, string> LoadTemplateResources()
        {
            var assembly = typeof(Vben5CrudGenerator).GetTypeInfo().Assembly;

            var resources = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase);

            foreach (var resourceName in assembly.GetManifestResourceNames())
            {
                if (!resourceName.StartsWith(ResourcePrefix, StringComparison.Ordinal))
                {
                    continue;
                }

                var relativePath = resourceName
                    .Substring(ResourcePrefix.Length)
                    .Replace('\\', '/');

                using var stream = assembly.GetManifestResourceStream(resourceName);
                if (stream == null)
                {
                    continue;
                }

                using var reader = new StreamReader(stream, Encoding.UTF8);
                resources[relativePath] = reader.ReadToEnd();
            }

            if (resources.Count == 0)
            {
                throw new CliUsageException(
                    "The vben5 crud template is not embedded in this CLI build. " +
                    "Please rebuild LINGYUN.Abp.Cli.");
            }

            return resources;
        }

        /// <summary>
        /// 计算 Content 目录下的文件映射, key 为模板内相对路径, value 为目标绝对路径
        /// </summary>
        protected virtual Dictionary<string, string> BuildContentPlans(
            Dictionary<string, string> resources,
            Dictionary<string, string> replacements,
            string root)
        {
            var plans = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase);

            foreach (var resource in resources.Keys.Where(key =>
                key.StartsWith(ContentDirectory, StringComparison.OrdinalIgnoreCase)))
            {
                var relativePath = resource.Substring(ContentDirectory.Length);
                var targetRelativePath = ReplaceTokens(relativePath, replacements)
                    .Replace('\\', '/');

                plans[resource] = Path.Combine(
                    root,
                    targetRelativePath.Replace('/', Path.DirectorySeparatorChar));
            }

            return plans;
        }

        protected virtual string AddDependency(string root, string moduleKebab)
        {
            var packageJsonPath = Path.Combine(root, "apps", "app-antd", "package.json");

            var packageJson = JsonNode.Parse(File.ReadAllText(packageJsonPath)) as JsonObject
                ?? throw new CliUsageException($"Could not parse '{packageJsonPath}'.");

            var dependencyName = $"@abp/{moduleKebab}";

            var dependencies = packageJson["dependencies"] as JsonObject ?? new JsonObject();
            var sortedDependencies = new SortedDictionary<string, string>(StringComparer.Ordinal);
            foreach (var dependency in dependencies)
            {
                sortedDependencies[dependency.Key] = dependency.Value?.GetValue<string>();
            }

            sortedDependencies[dependencyName] = "workspace:*";

            var newDependencies = new JsonObject();
            foreach (var dependency in sortedDependencies)
            {
                newDependencies[dependency.Key] = dependency.Value;
            }

            packageJson["dependencies"] = newDependencies;

            File.WriteAllText(packageJsonPath, ToJson(packageJson), new UTF8Encoding(false));

            return dependencyName;
        }

        protected static string ToJson(JsonNode node)
        {
            return node.ToJsonString(JsonOptions) + Environment.NewLine;
        }

        protected static string ReplaceTokens(string text, Dictionary<string, string> replacements)
        {
            var result = text;

            foreach (var replacement in replacements.OrderByDescending(item => item.Key.Length))
            {
                result = result.Replace(replacement.Key, replacement.Value, StringComparison.Ordinal);
            }

            return result;
        }

        protected static bool IsTrue(string value)
        {
            return !value.IsNullOrWhiteSpace() &&
                (value.Equals("true", StringComparison.OrdinalIgnoreCase) ||
                 value.Equals("1", StringComparison.OrdinalIgnoreCase) ||
                 value.Equals("yes", StringComparison.OrdinalIgnoreCase));
        }

        protected static string ToPascal(string value)
        {
            return string.Concat(
                value
                    .Split(new[] { '-', '_', '.', ' ' }, StringSplitOptions.RemoveEmptyEntries)
                    .Select(word => char.ToUpperInvariant(word[0]) + word.Substring(1)));
        }

        protected static string ToCamel(string value)
        {
            var pascal = ToPascal(value);
            return pascal.IsNullOrEmpty()
                ? pascal
                : char.ToLowerInvariant(pascal[0]) + pascal.Substring(1);
        }

        protected static string ToKebab(string value)
        {
            var builder = new StringBuilder();
            for (var index = 0; index < value.Length; index++)
            {
                var current = value[index];
                if (char.IsUpper(current))
                {
                    if (index > 0 &&
                        (char.IsLower(value[index - 1]) ||
                         (index + 1 < value.Length && char.IsLower(value[index + 1]))))
                    {
                        builder.Append('-');
                    }
                    builder.Append(char.ToLowerInvariant(current));
                }
                else if (current == '.' || current == '_' || current == ' ')
                {
                    builder.Append('-');
                }
                else
                {
                    builder.Append(current);
                }
            }

            return builder.ToString().Trim('-').ToLowerInvariant();
        }

        protected static string Pluralize(string value)
        {
            if (value.Length > 1 &&
                "aeiou".IndexOf(value[value.Length - 2], StringComparison.OrdinalIgnoreCase) < 0 &&
                value.EndsWith("y", StringComparison.OrdinalIgnoreCase))
            {
                return value.Substring(0, value.Length - 1) + "ies";
            }

            if (value.EndsWith("s", StringComparison.OrdinalIgnoreCase) ||
                value.EndsWith("x", StringComparison.OrdinalIgnoreCase) ||
                value.EndsWith("z", StringComparison.OrdinalIgnoreCase) ||
                value.EndsWith("ch", StringComparison.OrdinalIgnoreCase) ||
                value.EndsWith("sh", StringComparison.OrdinalIgnoreCase))
            {
                return value + "es";
            }

            return value + "s";
        }
    }
}
