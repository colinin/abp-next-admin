using System;
using System.Collections.Generic;
using System.Collections.ObjectModel;
using System.Linq;
using Volo.Abp;
using Volo.Abp.Domain.Entities.Auditing;
using Volo.Abp.MultiTenancy;

namespace LINGYUN.Abp.ProjectManagement.Templates;

/// <summary>
/// 项目模板
/// </summary>
public class Template : AuditedAggregateRoot<Guid>, IMultiTenant
{
    public virtual Guid? TenantId { get; protected set; }

    /// <summary>
    /// 模板名称, 同时也是 dotnet new 使用的模板短名称(例如: lam、laa)
    /// </summary>
    public virtual string Name { get; protected set; } = default!;

    /// <summary>
    /// 显示名称
    /// </summary>
    public virtual string DisplayName { get; protected set; } = default!;

    /// <summary>
    /// 描述
    /// </summary>
    public virtual string? Description { get; protected set; }

    /// <summary>
    /// 图标
    /// </summary>
    public virtual string? Icon { get; protected set; }

    /// <summary>
    /// 模板版本
    /// </summary>
    public virtual string Version { get; protected set; } = "1.0.0";

    /// <summary>
    /// 是否启用
    /// </summary>
    public virtual bool Enabled { get; protected set; }

    /// <summary>
    /// 排序
    /// </summary>
    public virtual int Sort { get; protected set; }

    /// <summary>
    /// 自定义模板包路径(相对于模板目录), 为空时使用 dotnet new 安装的模板
    /// </summary>
    public virtual string? PackagePath { get; protected set; }

    /// <summary>
    /// 模板参数
    /// </summary>
    public virtual ICollection<TemplateOption> Options { get; protected set; }

    protected Template()
    {
        Options = new Collection<TemplateOption>();
    }

    public Template(
        Guid id,
        string name,
        string displayName,
        string? description = null,
        string? icon = null,
        string version = "1.0.0",
        bool enabled = true,
        int sort = 0,
        Guid? tenantId = null)
        : base(id)
    {
        Name = Check.NotNullOrWhiteSpace(name, nameof(name), TemplateConsts.MaxNameLength);
        DisplayName = Check.NotNullOrWhiteSpace(displayName, nameof(displayName), TemplateConsts.MaxDisplayNameLength);
        Description = Check.Length(description, nameof(description), TemplateConsts.MaxDescriptionLength);
        Icon = Check.Length(icon, nameof(icon), TemplateConsts.MaxIconLength);
        Version = Check.NotNullOrWhiteSpace(version, nameof(version), TemplateConsts.MaxVersionLength);
        Enabled = enabled;
        Sort = sort;
        TenantId = tenantId;

        Options = new Collection<TemplateOption>();
    }

    public virtual void SetName(string name)
    {
        Name = Check.NotNullOrWhiteSpace(name, nameof(name), TemplateConsts.MaxNameLength);
    }

    public virtual void SetDisplayName(string displayName)
    {
        DisplayName = Check.NotNullOrWhiteSpace(displayName, nameof(displayName), TemplateConsts.MaxDisplayNameLength);
    }

    public virtual void SetDescription(string? description)
    {
        Description = Check.Length(description, nameof(description), TemplateConsts.MaxDescriptionLength);
    }

    public virtual void SetIcon(string? icon)
    {
        Icon = Check.Length(icon, nameof(icon), TemplateConsts.MaxIconLength);
    }

    public virtual void SetVersion(string version)
    {
        Version = Check.NotNullOrWhiteSpace(version, nameof(version), TemplateConsts.MaxVersionLength);
    }

    public virtual void SetEnabled(bool enabled)
    {
        Enabled = enabled;
    }

    public virtual void SetSort(int sort)
    {
        Sort = sort;
    }

    public virtual void SetPackagePath(string? packagePath)
    {
        PackagePath = Check.Length(packagePath, nameof(packagePath), TemplateConsts.MaxPackagePathLength);
    }

    public virtual TemplateOption AddOption(
        Guid id,
        string key,
        string? fullKey = null,
        bool optional = true,
        OptionsType type = OptionsType.Input,
        string? defaultValue = null,
        string? choices = null,
        string? description = null,
        int sort = 0)
    {
        var option = new TemplateOption(
            id,
            Id,
            key,
            fullKey,
            optional,
            type,
            defaultValue,
            choices,
            description,
            sort);

        Options.Add(option);

        return option;
    }

    public virtual void RemoveOption(Guid optionId)
    {
        var option = Options.FirstOrDefault(x => x.Id == optionId);
        if (option != null)
        {
            Options.Remove(option);
        }
    }

    public virtual void ClearOptions()
    {
        Options.Clear();
    }

    public virtual TemplateOption? FindOption(string key)
    {
        return Options.FirstOrDefault(x => x.Key.Equals(key, StringComparison.OrdinalIgnoreCase));
    }

    /// <summary>
    /// 获取必须参数
    /// </summary>
    public virtual IEnumerable<TemplateOption> GetMustOptions()
    {
        return Options.Where(x => !x.Optional);
    }

    /// <summary>
    /// 获取需要在代码生成后进行文本替换的参数
    /// </summary>
    public virtual IEnumerable<TemplateOption> GetTokenOptions()
    {
        return Options.Where(x => x.FullKey.IsNullOrWhiteSpace());
    }

    /// <summary>
    /// 获取需要通过命令行传递的参数
    /// </summary>
    public virtual IEnumerable<TemplateOption> GetCommandOptions()
    {
        return Options.Where(x => !x.FullKey.IsNullOrWhiteSpace());
    }
}
