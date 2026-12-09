using System;
using System.Collections.Generic;
using System.Collections.ObjectModel;
using System.Linq;
using LINGYUN.Abp.ProjectManagement.Templates;
using Volo.Abp;
using Volo.Abp.Domain.Entities.Auditing;
using Volo.Abp.MultiTenancy;
using Volo.Abp.Timing;

namespace LINGYUN.Abp.ProjectManagement.Projects;

/// <summary>
/// 代码生成项目
/// </summary>
public class Project : AuditedAggregateRoot<Guid>, IMultiTenant
{
    public virtual Guid? TenantId { get; protected set; }

    /// <summary>
    /// 项目名称, 同时也是 dotnet new 使用的项目名称
    /// </summary>
    public virtual string Name { get; protected set; } = default!;

    /// <summary>
    /// 项目版本
    /// </summary>
    public virtual string Version { get; protected set; } = "1.0.0";

    /// <summary>
    /// 使用的模板标识
    /// </summary>
    public virtual Guid TemplateId { get; protected set; }

    /// <summary>
    /// 使用的模板名称(短名称)
    /// </summary>
    public virtual string TemplateName { get; protected set; } = default!;

    /// <summary>
    /// 使用的模板显示名称
    /// </summary>
    public virtual string TemplateDisplayName { get; protected set; } = default!;

    /// <summary>
    /// 构建状态
    /// </summary>
    public virtual BuildStatus Status { get; protected set; }

    /// <summary>
    /// 构建时间
    /// </summary>
    public virtual DateTime? BuildTime { get; protected set; }

    /// <summary>
    /// 构建错误
    /// </summary>
    public virtual string? BuildError { get; protected set; }

    /// <summary>
    /// 包图标地址
    /// </summary>
    public virtual string? PackageIconUrl { get; protected set; }

    /// <summary>
    /// 包项目地址
    /// </summary>
    public virtual string? PackageProjectUrl { get; protected set; }

    /// <summary>
    /// 包许可证
    /// </summary>
    public virtual string? PackageLicenseExpression { get; protected set; }

    /// <summary>
    /// 代码仓库类型
    /// </summary>
    public virtual RepositoryType? RepositoryType { get; protected set; }

    /// <summary>
    /// 代码仓库地址
    /// </summary>
    public virtual string? RepositoryUrl { get; protected set; }

    /// <summary>
    /// 项目参数
    /// </summary>
    public virtual ICollection<ProjectOption> Options { get; protected set; }

    protected Project()
    {
        Options = new Collection<ProjectOption>();
    }

    public Project(
        Guid id,
        string name,
        Guid templateId,
        string templateName,
        string templateDisplayName,
        string version = "1.0.0",
        string? packageIconUrl = null,
        string? packageProjectUrl = null,
        string? packageLicenseExpression = "MIT",
        RepositoryType? repositoryType = null,
        string? repositoryUrl = null,
        Guid? tenantId = null)
        : base(id)
    {
        Name = Check.NotNullOrWhiteSpace(name, nameof(name), ProjectConsts.MaxNameLength);
        Version = Check.NotNullOrWhiteSpace(version, nameof(version), ProjectConsts.MaxVersionLength);
        TemplateId = templateId;
        TemplateName = Check.NotNullOrWhiteSpace(templateName, nameof(templateName), TemplateConsts.MaxNameLength);
        TemplateDisplayName = Check.NotNullOrWhiteSpace(templateDisplayName, nameof(templateDisplayName), TemplateConsts.MaxDisplayNameLength);
        PackageIconUrl = Check.Length(packageIconUrl, nameof(packageIconUrl), ProjectConsts.MaxPackageIconUrlLength);
        PackageProjectUrl = Check.Length(packageProjectUrl, nameof(packageProjectUrl), ProjectConsts.MaxPackageProjectUrlLength);
        PackageLicenseExpression = Check.Length(packageLicenseExpression, nameof(packageLicenseExpression), ProjectConsts.MaxPackageLicenseExpressionLength);
        RepositoryType = repositoryType;
        RepositoryUrl = Check.Length(repositoryUrl, nameof(repositoryUrl), ProjectConsts.MaxRepositoryUrlLength);
        TenantId = tenantId;

        Status = BuildStatus.Created;
        Options = new Collection<ProjectOption>();
    }

    public virtual void SetVersion(string version)
    {
        Version = Check.NotNullOrWhiteSpace(version, nameof(version), ProjectConsts.MaxVersionLength);
    }

    public virtual void SetTemplate(Guid templateId, string templateName, string templateDisplayName)
    {
        TemplateId = templateId;
        TemplateName = Check.NotNullOrWhiteSpace(templateName, nameof(templateName), TemplateConsts.MaxNameLength);
        TemplateDisplayName = Check.NotNullOrWhiteSpace(templateDisplayName, nameof(templateDisplayName), TemplateConsts.MaxDisplayNameLength);
    }

    public virtual void SetPackageInfo(
        string? packageIconUrl = null,
        string? packageProjectUrl = null,
        string? packageLicenseExpression = "MIT")
    {
        PackageIconUrl = Check.Length(packageIconUrl, nameof(packageIconUrl), ProjectConsts.MaxPackageIconUrlLength);
        PackageProjectUrl = Check.Length(packageProjectUrl, nameof(packageProjectUrl), ProjectConsts.MaxPackageProjectUrlLength);
        PackageLicenseExpression = Check.Length(packageLicenseExpression, nameof(packageLicenseExpression), ProjectConsts.MaxPackageLicenseExpressionLength);
    }

    public virtual void SetRepository(
        RepositoryType? repositoryType = null,
        string? repositoryUrl = null)
    {
        RepositoryType = repositoryType;
        RepositoryUrl = Check.Length(repositoryUrl, nameof(repositoryUrl), ProjectConsts.MaxRepositoryUrlLength);
    }

    public virtual void SetOptions(IEnumerable<KeyValuePair<string, string?>> options)
    {
        Options.Clear();

        foreach (var option in options)
        {
            AddOption(option.Key, option.Value);
        }
    }

    public virtual ProjectOption AddOption(string key, string? value = null)
    {
        var option = Options.FirstOrDefault(x => x.Key.Equals(key, StringComparison.OrdinalIgnoreCase));
        if (option != null)
        {
            option.Update(value);
            return option;
        }

        option = new ProjectOption(Id, key, value);
        Options.Add(option);

        return option;
    }

    public virtual void RemoveOption(string key)
    {
        var option = Options.FirstOrDefault(x => x.Key.Equals(key, StringComparison.OrdinalIgnoreCase));
        if (option != null)
        {
            Options.Remove(option);
        }
    }

    public virtual ProjectOption? FindOption(string key)
    {
        return Options.FirstOrDefault(x => x.Key.Equals(key, StringComparison.OrdinalIgnoreCase));
    }

    /// <summary>
    /// 获取参数字典
    /// </summary>
    public virtual Dictionary<string, string?> GetOptionDictionary()
    {
        return Options
            .GroupBy(x => x.Key, StringComparer.OrdinalIgnoreCase)
            .ToDictionary(x => x.Key, x => x.Last().Value, StringComparer.OrdinalIgnoreCase);
    }

    public virtual void MarkBuilding()
    {
        Status = BuildStatus.Building;
        BuildError = null;
    }

    public virtual void BuildSuccess(IClock clock)
    {
        BuildError = null;
        BuildTime = clock.Now;
        Status = BuildStatus.Successed;
    }

    public virtual void BuildFailed(IClock clock, string error)
    {
        BuildTime = clock.Now;
        Status = BuildStatus.Failed;
        BuildError = error;
    }

    public virtual void BuildFailed(IClock clock, Exception exception)
    {
        BuildFailed(clock, GetBaseExceptionMessage(exception));
    }

    protected static string GetBaseExceptionMessage(Exception? exception)
    {
        if (exception == null)
        {
            return string.Empty;
        }

        var messages = new List<string>();
        var current = exception;
        while (current != null)
        {
            if (!current.Message.IsNullOrWhiteSpace())
            {
                messages.Add(current.Message);
            }
            current = current.InnerException;
        }

        return messages.JoinAsString(Environment.NewLine);
    }
}
