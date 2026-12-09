using LINGYUN.Abp.Cli.ServiceProxying;
using LINGYUN.Abp.Cli.UI;
using Microsoft.Extensions.Logging;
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
using Volo.Abp.Cli.Http;
using Volo.Abp.Cli.ServiceProxying;
using Volo.Abp.Cli.Utils;
using Volo.Abp.DependencyInjection;
using Volo.Abp.Http.Modeling;
using Volo.Abp.Json;

namespace LINGYUN.Abp.Cli.UI.Vben5
{
    /// <summary>
    /// 基于远程接口定义生成 vben5 标准视图模块。
    /// <para>先从接口描述中读取实体定义, 再使用内嵌模板生成 npm 包与页面</para>
    /// </summary>
    public class Vben5ViewGenerator : ViewGeneratorBase<Vben5ViewGenerator>, ISingletonDependency
    {
        /// <summary>
        /// generate-view 命令中使用的生成器名称
        /// </summary>
        public const string Name = "vben5-view";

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
            public const string Force = "force";
        }

        private const string ContentDirectory = "Content/";

        private static readonly string[] ExcludedProperties =
        {
            "ExtraProperties",
            "ConcurrencyStamp",
            "TenantId",
            "IsDeleted",
            "DeleterId",
            "DeletionTime",
            "CreatorId",
            "LastModifierId",
            "LastModificationTime",
        };

        private static readonly string[] InputExcludedProperties =
        {
            "Id",
            "CreationTime",
        };

        private static readonly string[] QueryExcludedProperties =
        {
            "MaxResultCount",
            "SkipCount",
            "Sorting",
        };

        private static readonly Regex ModuleNameRegex = new("^[a-z][a-z0-9-]*$", RegexOptions.Compiled);
        private static readonly Regex EntityNameRegex = new("^[A-Z][a-zA-Z0-9]*$", RegexOptions.Compiled);

        private static readonly JsonSerializerOptions JsonOptions = new()
        {
            WriteIndented = true,
            Encoder = JavaScriptEncoder.UnsafeRelaxedJsonEscaping,
        };

        public Vben5ViewGenerator(
            CliHttpClientFactory cliHttpClientFactory,
            IJsonSerializer jsonSerializer)
            : base(cliHttpClientFactory, jsonSerializer)
        {
        }

        public async override Task GenerateAsync(GenerateViewArgs args)
        {
            if (args.Output.IsNullOrWhiteSpace())
            {
                throw new CliUsageException("The output folder is required for the vben5-view generator.");
            }

            var appModel = await GetApplicationApiDescriptionModelAsync(
                args,
                new ApplicationApiDescriptionModelRequestDto
                {
                    IncludeTypes = true,
                });

            var moduleDefinition = appModel.Modules.Values.FirstOrDefault();
            if (moduleDefinition == null)
            {
                throw new CliUsageException($"The module '{args.Module}' was not found.");
            }

            var moduleKebab = ToKebab(args.Module);
            var modulePascal = ToPascal(moduleKebab);
            var entityName = args.ExtraProperties.GetOrDefault(PropertyNames.Entity);
            var controller = SelectController(moduleDefinition, entityName, args.Module);

            var entityPascal = ToPascal(
                entityName.IsNullOrWhiteSpace()
                    ? controller.ControllerName.RemovePostFix("Controller")
                    : entityName);

            var entitiesKebab = ToKebab(Pluralize(entityPascal));

            var entityModel = BuildEntityModel(
                appModel,
                controller,
                modulePascal,
                entityPascal);

            Logger.LogInformation($"Generating vben5 view module from remote service: {moduleDefinition.RemoteServiceName}.");

            Generate(new Vben5ViewGenerateArgs(
                moduleKebab,
                args.Output,
                entityPascal,
                IsTrue(args.ExtraProperties.GetOrDefault(PropertyNames.Force)),
                entityModel));
        }

        protected override ServiceType? GetDefaultServiceType(GenerateViewArgs args)
        {
            return ServiceType.Application;
        }

        public virtual void Generate(Vben5ViewGenerateArgs args)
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

            var typeNames = new[]
            {
                $"CreateUpdate{entityPascal}Dto",
                $"Get{entityPascal}PagedListInput",
                $"{entityPascal}Dto",
            }.OrderBy(name => name, StringComparer.Ordinal).ToArray();

            var tableTypeNames = new[]
            {
                $"CreateUpdate{entityPascal}Dto",
                $"{entityPascal}Dto",
            }.OrderBy(name => name, StringComparer.Ordinal).ToArray();

            var createApiSignature = FormatFunctionSignature(
                $"  function createApi(input: CreateUpdate{entityPascal}Dto): Promise<{entityPascal}Dto> {{",
                $"  function createApi(\n    input: CreateUpdate{entityPascal}Dto,\n  ): Promise<{entityPascal}Dto> {{");
            var updateApiSignature = FormatFunctionSignature(
                $"  function updateApi(id: string, input: CreateUpdate{entityPascal}Dto): Promise<{entityPascal}Dto> {{",
                $"  function updateApi(\n    id: string,\n    input: CreateUpdate{entityPascal}Dto,\n  ): Promise<{entityPascal}Dto> {{");

            var entityModel = args.EntityModel ?? new Vben5ViewEntityModel();

            var replacements = new Dictionary<string, string>(StringComparer.Ordinal)
            {
                ["__Module__"] = modulePascal,
                ["__module__"] = moduleKebab,
                ["__Entity__"] = entityPascal,
                ["__entity__"] = entityCamel,
                ["__Entities__"] = entityPluralPascal,
                ["__entities__"] = entityPluralKebab,
                ["__TypeDefinitions__"] = (entityModel.TypeDefinitions ?? string.Empty).TrimEnd().Replace("\r\n", "\n"),
                ["__TableColumns__"] = (entityModel.TableColumns ?? string.Empty).TrimEnd().Replace("\r\n", "\n"),
                ["__FormSchema__"] = (entityModel.FormSchema ?? string.Empty).TrimEnd().Replace("\r\n", "\n"),
                ["__QuerySchema__"] = (entityModel.QuerySchema ?? string.Empty).TrimEnd().Replace("\r\n", "\n"),
                ["__TypeExportBlock__"] = FormatNamedExport(typeNames, null),
                ["__TypeIndexExportBlock__"] = FormatNamedExport(typeNames, $"./{entityPluralKebab}"),
                ["__ApiTypeImportBlock__"] = FormatNamedImport(typeNames, $"../types/{entityPluralKebab}"),
                ["__TableTypeImportBlock__"] = FormatNamedImport(tableTypeNames, $"../../types/{entityPluralKebab}"),
                ["__CreateApiSignature__"] = createApiSignature,
                ["__UpdateApiSignature__"] = updateApiSignature,
            };

            var root = Path.GetFullPath(args.OutputFolder);
            Directory.CreateDirectory(root);

            var resources = LoadTemplateResources();

            var plans = BuildContentPlans(resources, replacements, root);

            var localePaths = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase)
            {
                ["zh-CN"] = GetLocaleFilePath(root, "zh-CN", modulePascal),
                ["en-US"] = GetLocaleFilePath(root, "en-US", modulePascal),
            };

            var conflicts = plans
                .Where(plan => File.Exists(plan.Value))
                .Select(plan => "  - " + Path.GetRelativePath(root, plan.Value).Replace('\\', '/'))
                .Concat(localePaths
                    .Where(locale => File.Exists(locale.Value))
                    .Select(locale => "  - " + Path.GetRelativePath(root, locale.Value).Replace('\\', '/')))
                .ToList();

            if (conflicts.Count > 0 && !args.Force)
            {
                throw new CliUsageException(
                    "The following files already exist, use --force to overwrite:" +
                    Environment.NewLine + conflicts.JoinAsString(Environment.NewLine));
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

            WriteLocale(
                localePaths["zh-CN"],
                entityPascal,
                entityPluralPascal,
                entityModel,
                true);

            WriteLocale(
                localePaths["en-US"],
                entityPascal,
                entityPluralPascal,
                entityModel,
                false);

            Logger.LogInformation($"Vben5 view module '{moduleKebab}' generated to '{root}'.");
            Logger.LogInformation($"  entity       : {entityPascal}");
            Logger.LogInformation($"  files        : {plans.Count + localePaths.Count}");
            Logger.LogInformation("Copy the generated files into your vben5 project:");
            Logger.LogInformation($"  packages/@abp/{moduleKebab}");
            Logger.LogInformation($"    -> <vben5>/packages/@abp/{moduleKebab}");
            Logger.LogInformation($"  apps/app-antd/src/views/{moduleKebab}");
            Logger.LogInformation($"    -> <vben5>/apps/app-antd/src/views/{moduleKebab}");
            Logger.LogInformation($"  apps/app-antd/src/router/routes/modules/{moduleKebab}.ts");
            Logger.LogInformation($"    -> <vben5>/apps/app-antd/src/router/routes/modules/{moduleKebab}.ts");
            Logger.LogInformation($"  apps/app-antd/src/locales/langs/zh-CN/{modulePascal}.json");
            Logger.LogInformation($"  apps/app-antd/src/locales/langs/en-US/{modulePascal}.json");
            Logger.LogInformation($"    -> <vben5>/apps/app-antd/src/locales/langs/");
            Logger.LogInformation("Add the following dependency to <vben5>/apps/app-antd/package.json:");
            Logger.LogInformation($"  \"@abp/{moduleKebab}\": \"workspace:*\"");
            Logger.LogInformation("Then run: pnpm install");
            Logger.LogInformation($"  backend api  : /api/{moduleKebab}/{entityPluralKebab}");
            Logger.LogInformation($"  permissions  : {modulePascal}.{entityPluralPascal}");
        }

        protected virtual ControllerApiDescriptionModel SelectController(
            ModuleApiDescriptionModel moduleDefinition,
            string entityName,
            string moduleName)
        {
            var controllers = moduleDefinition.Controllers.Values.ToList();
            if (controllers.Count == 0)
            {
                throw new CliUsageException($"The module '{moduleName}' does not contain any controllers.");
            }

            if (entityName.IsNullOrWhiteSpace())
            {
                if (controllers.Count == 1)
                {
                    return controllers[0];
                }

                throw new CliUsageException(
                    $"The module '{moduleName}' contains multiple controllers: " +
                    controllers.Select(controller => controller.ControllerName).JoinAsString(", ") +
                    ". Use -e|--entity <entity> to select one.");
            }

            var name = ToPascal(entityName);
            var controller = controllers.FirstOrDefault(item =>
                item.ControllerName.Equals(name, StringComparison.OrdinalIgnoreCase) ||
                item.ControllerName.Equals(name + "Controller", StringComparison.OrdinalIgnoreCase));

            if (controller == null)
            {
                throw new CliUsageException(
                    $"The entity '{entityName}' was not found in module '{moduleName}'. " +
                    "Available controllers: " +
                    controllers.Select(item => item.ControllerName).JoinAsString(", "));
            }

            return controller;
        }

        protected virtual Vben5ViewEntityModel BuildEntityModel(
            ApplicationApiDescriptionModel appModel,
            ControllerApiDescriptionModel controller,
            string modulePascal,
            string entityPascal)
        {
            var listAction = controller.Actions.Values.FirstOrDefault(action =>
                action.ReturnValue != null &&
                (action.ReturnValue.TypeSimple.Contains("PagedResultDto") ||
                 action.ReturnValue.TypeSimple.Contains("ListResultDto")));

            if (listAction == null)
            {
                throw new CliUsageException(
                    $"No paged list action was found in controller '{controller.ControllerName}'.");
            }

            var outputType = FindType(appModel, ExtractTypeName(listAction.ReturnValue.TypeSimple));
            if (outputType == null)
            {
                throw new CliUsageException(
                    $"The list result type '{listAction.ReturnValue.TypeSimple}' was not found in the api description.");
            }

            var outputProperties = GetEntityProperties(appModel, outputType, isOutput: true);
            if (outputProperties.Count == 0)
            {
                throw new CliUsageException(
                    $"No properties were found for the type '{listAction.ReturnValue.TypeSimple}'.");
            }

            var inputProperties = GetInputProperties(appModel, controller);
            if (inputProperties.Count == 0)
            {
                inputProperties = outputProperties
                    .Where(property => !IsExcludedProperty(property.PascalName, isOutput: false))
                    .ToList();
            }

            var queryProperties = GetQueryProperties(appModel, listAction);
            if (queryProperties.Count == 0)
            {
                queryProperties.Add(new EntityProperty
                {
                    Name = "filter",
                    PascalName = "Filter",
                    TsType = "string",
                    Component = "Input",
                });
            }

            var entityModel = new Vben5ViewEntityModel
            {
                TypeDefinitions = BuildTypeDefinitions(entityPascal, outputProperties, inputProperties, queryProperties),
                TableColumns = BuildTableColumns(modulePascal, outputProperties),
                FormSchema = BuildFormSchema(modulePascal, inputProperties),
                QuerySchema = BuildFormSchema(modulePascal, queryProperties),
            };

            foreach (var property in outputProperties.Concat(inputProperties).Concat(queryProperties))
            {
                entityModel.FieldLabels[property.Name] = Humanize(property.PascalName);
            }

            return entityModel;
        }

        protected virtual List<EntityProperty> GetQueryProperties(
            ApplicationApiDescriptionModel appModel,
            ActionApiDescriptionModel listAction)
        {
            foreach (var parameter in listAction.Parameters)
            {
                var parameterType = FindType(appModel, parameter.Type) ??
                    FindType(appModel, parameter.TypeSimple);

                if (parameterType == null || parameterType.IsEnum)
                {
                    continue;
                }

                var properties = GetEntityProperties(appModel, parameterType, isOutput: false)
                    .Where(property => !QueryExcludedProperties.Contains(property.PascalName, StringComparer.OrdinalIgnoreCase))
                    .ToList();

                if (properties.Count > 0)
                {
                    return properties;
                }
            }

            return new List<EntityProperty>();
        }

        protected virtual List<EntityProperty> GetInputProperties(
            ApplicationApiDescriptionModel appModel,
            ControllerApiDescriptionModel controller)
        {
            var inputActions = controller.Actions.Values
                .Where(action =>
                    action.UniqueName.Contains("CreateAsync") ||
                    action.UniqueName.Contains("UpdateAsync"))
                .OrderBy(action => action.UniqueName.Contains("CreateAsync") ? 0 : 1)
                .ToList();

            var properties = new List<EntityProperty>();

            foreach (var action in inputActions)
            {
                foreach (var parameter in action.Parameters)
                {
                    var inputType = FindType(appModel, parameter.Type) ??
                        FindType(appModel, parameter.TypeSimple);

                    if (inputType == null || inputType.IsEnum)
                    {
                        continue;
                    }

                    foreach (var property in GetEntityProperties(appModel, inputType, isOutput: false))
                    {
                        if (properties.All(item => !item.Name.Equals(property.Name, StringComparison.OrdinalIgnoreCase)))
                        {
                            properties.Add(property);
                        }
                    }
                }
            }

            return properties;
        }

        protected virtual List<EntityProperty> GetEntityProperties(
            ApplicationApiDescriptionModel appModel,
            TypeApiDescriptionModel type,
            bool isOutput)
        {
            var properties = new List<EntityProperty>();
            if (type == null)
            {
                return properties;
            }

            if (!type.BaseType.IsNullOrWhiteSpace() &&
                appModel.Types.TryGetValue(type.BaseType, out var baseType))
            {
                properties.AddRange(GetEntityProperties(appModel, baseType, isOutput));
            }

            foreach (var property in type.Properties ?? Array.Empty<PropertyApiDescriptionModel>())
            {
                if (IsExcludedProperty(property.Name, isOutput))
                {
                    continue;
                }

                properties.Add(ToEntityProperty(appModel, property));
            }

            if (isOutput)
            {
                if (type.BaseType != null &&
                    type.BaseType.Contains("Audited", StringComparison.OrdinalIgnoreCase) &&
                    properties.All(property => !property.Name.Equals("creationTime", StringComparison.OrdinalIgnoreCase)))
                {
                    properties.Add(new EntityProperty
                    {
                        Name = "creationTime",
                        PascalName = "CreationTime",
                        TsType = "string",
                        Component = "DatePicker",
                        IsDate = true,
                    });
                }
            }

            // 子类属性覆盖基类属性
            var result = new List<EntityProperty>();
            foreach (var property in properties)
            {
                var index = result.FindIndex(item => item.Name.Equals(property.Name, StringComparison.OrdinalIgnoreCase));
                if (index >= 0)
                {
                    result[index] = property;
                }
                else
                {
                    result.Add(property);
                }
            }

            return result;
        }

        protected virtual bool IsExcludedProperty(string name, bool isOutput)
        {
            if (ExcludedProperties.Contains(name, StringComparer.OrdinalIgnoreCase))
            {
                return true;
            }

            return !isOutput && InputExcludedProperties.Contains(name, StringComparer.OrdinalIgnoreCase);
        }

        protected virtual EntityProperty ToEntityProperty(
            ApplicationApiDescriptionModel appModel,
            PropertyApiDescriptionModel property)
        {
            var typeName = property.Type.IsNullOrWhiteSpace() ? property.TypeSimple : property.Type;
            var isEnum = appModel.Types.TryGetValue(typeName, out var propertyType) && propertyType.IsEnum;

            var component = GetComponent(typeName, isEnum);

            return new EntityProperty
            {
                Name = property.JsonName.IsNullOrWhiteSpace() ? ToCamel(property.Name) : property.JsonName,
                PascalName = property.Name,
                TsType = isEnum ? "string" : ToTsType(typeName),
                Component = component,
                Required = property.IsRequired,
                IsDate = typeName.Contains("DateTime"),
            };
        }

        protected virtual string BuildTypeDefinitions(
            string entityPascal,
            List<EntityProperty> outputProperties,
            List<EntityProperty> inputProperties,
            List<EntityProperty> queryProperties)
        {
            var builder = new StringBuilder();

            builder.AppendLine($"interface {entityPascal}Dto extends EntityDto<string> {{");
            foreach (var property in outputProperties)
            {
                builder.AppendLine($"  {property.Name}{(property.Required ? string.Empty : "?")}: {property.TsType};");
            }
            builder.AppendLine("}");
            builder.AppendLine();

            builder.AppendLine($"interface CreateUpdate{entityPascal}Dto {{");
            foreach (var property in inputProperties)
            {
                builder.AppendLine($"  {property.Name}{(property.Required ? string.Empty : "?")}: {property.TsType};");
            }
            builder.AppendLine("}");
            builder.AppendLine();

            builder.AppendLine($"interface Get{entityPascal}PagedListInput extends PagedAndSortedResultRequestDto {{");
            foreach (var property in queryProperties)
            {
                builder.AppendLine($"  {property.Name}{(property.Required ? string.Empty : "?")}: {property.TsType};");
            }
            builder.AppendLine("}");

            return builder.ToString();
        }

        protected virtual string BuildTableColumns(
            string modulePascal,
            List<EntityProperty> outputProperties)
        {
            var builder = new StringBuilder();

            foreach (var property in outputProperties)
            {
                builder.AppendLine("  {");
                builder.AppendLine("    align: 'left',");
                if (property.IsDate)
                {
                    builder.AppendLine("    cellType: 'date',");
                    builder.AppendLine("    formatter: 'AutoFormatDate',");
                }
                builder.AppendLine($"    field: '{property.Name}',");
                builder.AppendLine("    minWidth: 150,");
                builder.AppendLine("    sortable: true,");
                builder.AppendLine($"    title: $t('{modulePascal}.{property.PascalName}'),");
                builder.AppendLine("  },");
            }

            return builder.ToString();
        }

        protected virtual string BuildFormSchema(
            string modulePascal,
            List<EntityProperty> inputProperties)
        {
            var builder = new StringBuilder();

            foreach (var property in inputProperties)
            {
                builder.AppendLine("  {");
                builder.AppendLine($"    component: '{property.Component}',");
                if (property.Component == "Switch")
                {
                    builder.AppendLine("    defaultValue: true,");
                }
                if (property.Component == "DatePicker")
                {
                    builder.AppendLine("    componentProps: { valueFormat: 'YYYY-MM-DD HH:mm:ss' },");
                }
                builder.AppendLine($"    fieldName: '{property.Name}',");
                if (property.PascalName.Equals("Filter", StringComparison.OrdinalIgnoreCase))
                {
                    builder.AppendLine("    label: $t('AbpUi.Search'),");
                }
                else
                {
                    builder.AppendLine($"    label: $t('{modulePascal}.{property.PascalName}'),");
                }
                if (property.Required)
                {
                    builder.AppendLine("    rules: 'required',");
                }
                builder.AppendLine("  },");
            }

            return builder.ToString();
        }

        protected virtual string GetComponent(string typeName, bool isEnum)
        {
            if (isEnum)
            {
                return "Select";
            }

            if (typeName.Contains("Boolean"))
            {
                return "Switch";
            }

            if (typeName.Contains("DateTime"))
            {
                return "DatePicker";
            }

            if (IsNumericType(typeName))
            {
                return "InputNumber";
            }

            return "Input";
        }

        protected static string ToTsType(string typeSimple)
        {
            if (typeSimple.IsNullOrWhiteSpace())
            {
                return "string";
            }

            if (typeSimple.StartsWith("[") && typeSimple.EndsWith("]"))
            {
                return ToTsType(typeSimple.Substring(1, typeSimple.Length - 2)) + "[]";
            }

            if (typeSimple.Contains("Boolean"))
            {
                return "boolean";
            }

            if (IsNumericType(typeSimple))
            {
                return "number";
            }

            return "string";
        }

        protected static bool IsNumericType(string typeSimple)
        {
            return typeSimple.Contains("Int") ||
                typeSimple.Contains("Long") ||
                typeSimple.Contains("Byte") ||
                typeSimple.Contains("Single") ||
                typeSimple.Contains("Double") ||
                typeSimple.Contains("Decimal") ||
                typeSimple.Contains("Float");
        }

        protected static string ExtractTypeName(string typeSimple)
        {
            if (typeSimple.IsNullOrWhiteSpace())
            {
                return typeSimple;
            }

            var start = typeSimple.IndexOf('<');
            if (start < 0)
            {
                return typeSimple.Trim();
            }

            var end = typeSimple.LastIndexOf('>');
            var inner = end > start
                ? typeSimple.Substring(start + 1, end - start - 1)
                : typeSimple.Substring(start + 1);

            return inner.Trim();
        }

        protected static TypeApiDescriptionModel FindType(
            ApplicationApiDescriptionModel appModel,
            string typeName)
        {
            if (typeName.IsNullOrWhiteSpace())
            {
                return null;
            }

            if (appModel.Types.TryGetValue(typeName, out var type))
            {
                return type;
            }

            var simpleName = typeName.Substring(typeName.LastIndexOf('.') + 1);
            var key = appModel.Types.Keys.FirstOrDefault(item =>
                item.Equals(typeName, StringComparison.OrdinalIgnoreCase) ||
                item.Equals(simpleName, StringComparison.OrdinalIgnoreCase) ||
                item.EndsWith("." + simpleName, StringComparison.OrdinalIgnoreCase));

            return key == null ? null : appModel.Types[key];
        }

        protected virtual string GetLocaleFilePath(string root, string locale, string modulePascal)
        {
            return Path.Combine(
                root,
                "apps",
                "app-antd",
                "src",
                "locales",
                "langs",
                locale,
                $"{modulePascal}.json");
        }

        protected virtual void WriteLocale(
            string path,
            string entityPascal,
            string entityPluralPascal,
            Vben5ViewEntityModel entityModel,
            bool isZh)
        {
            var directory = Path.GetDirectoryName(path);
            if (!directory.IsNullOrWhiteSpace())
            {
                Directory.CreateDirectory(directory!);
            }

            var rootNode = new JsonObject
            {
                [entityPascal] = Humanize(entityPluralPascal),
                ["Create"] = isZh ? "新建" : "New",
            };

            foreach (var label in entityModel.FieldLabels.OrderBy(item => item.Key, StringComparer.OrdinalIgnoreCase))
            {
                rootNode[ToPascal(label.Key)] = label.Value;
            }

            File.WriteAllText(path, ToJson(rootNode), new UTF8Encoding(false));
        }

        /// <summary>
        /// 读取内嵌模板, key 为相对于模板根目录的路径
        /// </summary>
        protected virtual Dictionary<string, string> LoadTemplateResources()
        {
            var assembly = typeof(Vben5ViewGenerator).GetTypeInfo().Assembly;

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
                    "The vben5 view template is not embedded in this CLI build. " +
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

        protected static string ToJson(JsonNode node)
        {
            return node.ToJsonString(JsonOptions).Replace("\r\n", "\n") + "\n";
        }

        protected static string FormatFunctionSignature(
            string inline,
            string multiline,
            int maxLength = 80)
        {
            return inline.Length <= maxLength ? inline : multiline;
        }

        protected static string FormatNamedImport(
            IReadOnlyList<string> names,
            string modulePath,
            int maxLength = 90)
        {
            var inline = $"import type {{ {string.Join(", ", names)} }} from '{modulePath}';";
            if (inline.Length <= maxLength)
            {
                return inline;
            }

            var builder = new StringBuilder();
            builder.Append("import type {\n");
            foreach (var name in names)
            {
                builder.Append("  ").Append(name).Append(",\n");
            }
            builder.Append($"}} from '{modulePath}';");

            return builder.ToString();
        }

        protected static string FormatNamedExport(
            IReadOnlyList<string> names,
            string modulePath,
            int maxLength = 90)
        {
            var from = modulePath.IsNullOrWhiteSpace() ? string.Empty : $" from '{modulePath}'";
            var inline = $"export type {{ {string.Join(", ", names)} }}{from};";
            if (inline.Length <= maxLength)
            {
                return inline;
            }

            var builder = new StringBuilder();
            builder.Append("export type {\n");
            foreach (var name in names)
            {
                builder.Append("  ").Append(name).Append(",\n");
            }
            builder.Append($"}}{from};");

            return builder.ToString();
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

        protected static string Humanize(string name)
        {
            if (name.IsNullOrWhiteSpace())
            {
                return name;
            }

            var text = Regex.Replace(name, "(?<=[a-z0-9])([A-Z])", " $1").Replace('_', ' ');
            return char.ToUpperInvariant(text[0]) + text.Substring(1);
        }

        protected static bool IsTrue(string value)
        {
            return !value.IsNullOrWhiteSpace() &&
                (value.Equals("true", StringComparison.OrdinalIgnoreCase) ||
                 value.Equals("1", StringComparison.OrdinalIgnoreCase) ||
                 value.Equals("yes", StringComparison.OrdinalIgnoreCase));
        }

        protected class EntityProperty
        {
            public string Name { get; set; }

            public string PascalName { get; set; }

            public string TsType { get; set; }

            public string Component { get; set; }

            public bool Required { get; set; }

            public bool IsDate { get; set; }
        }
    }
}
