using Microsoft.Extensions.Options;
using System;
using System.Threading.Tasks;
using Volo.Abp.Data;
using Volo.Abp.DependencyInjection;
using Volo.Abp.Guids;

namespace LINGYUN.Abp.ProjectManagement.Templates;

/// <summary>
/// 默认模板数据种子
/// </summary>
public class TemplateDataSeeder : IDataSeedContributor, ITransientDependency
{
    protected ITemplateRepository TemplateRepository { get; }

    protected IGuidGenerator GuidGenerator { get; }

    protected AbpProjectManagementOptions Options { get; }

    public TemplateDataSeeder(
        ITemplateRepository templateRepository,
        IGuidGenerator guidGenerator,
        IOptions<AbpProjectManagementOptions> options)
    {
        TemplateRepository = templateRepository;
        GuidGenerator = guidGenerator;
        Options = options.Value;
    }

    public async virtual Task SeedAsync(DataSeedContext context)
    {
        if (!Options.SeedDefaultTemplates)
        {
            return;
        }

        if (await TemplateRepository.FindByNameAsync("lam") == null)
        {
            await SeedMicroServiceTemplateAsync();
        }

        if (await TemplateRepository.FindByNameAsync("laa") == null)
        {
            await SeedAllInOneTemplateAsync();
        }
    }

    protected async virtual Task SeedMicroServiceTemplateAsync()
    {
        var template = new Template(
            GuidGenerator.Create(),
            "lam",
            "LINGYUN Abp MicroService",
            "基于 ABP 微服务架构的应用模板, 使用 dotnet new lam 创建",
            "mdi:application-braces-outline",
            "10.7.0",
            true,
            0,
            tenantId: null);

        AddDefaultOptions(template);

        await TemplateRepository.InsertAsync(template, autoSave: true);
    }

    protected async virtual Task SeedAllInOneTemplateAsync()
    {
        var template = new Template(
            GuidGenerator.Create(),
            "laa",
            "LINGYUN Abp AllInOne",
            "基于 ABP 单体架构的应用模板, 使用 dotnet new laa 创建",
            "mdi:application-outline",
            "10.7.0",
            true,
            1,
            tenantId: null);

        AddDefaultOptions(template);

        await TemplateRepository.InsertAsync(template, autoSave: true);
    }

    protected virtual void AddDefaultOptions(Template template)
    {
        template.AddOption(
            GuidGenerator.Create(),
            "PackageName",
            fullKey: null,
            optional: true,
            type: OptionsType.Input,
            defaultValue: "app",
            choices: null,
            description: "包名称, 生成项目后替换文件与目录中的 PackageName 占位符",
            sort: 0);

        template.AddOption(
            GuidGenerator.Create(),
            "CompanyName",
            fullKey: null,
            optional: true,
            type: OptionsType.Input,
            defaultValue: "Lingyun",
            choices: null,
            description: "公司名称, 生成项目后替换文件与目录中的 CompanyName 占位符",
            sort: 1);

        template.AddOption(
            GuidGenerator.Create(),
            "DatabaseManagement",
            fullKey: "--DatabaseManagement",
            optional: false,
            type: OptionsType.Options,
            defaultValue: "MySQL",
            choices: "SqlServer,MySQL,Sqlite,Oracle,OracleDevart,PostgreSql",
            description: "数据库类型, 传递给 dotnet new 的 --DatabaseManagement 参数",
            sort: 2);
    }
}
