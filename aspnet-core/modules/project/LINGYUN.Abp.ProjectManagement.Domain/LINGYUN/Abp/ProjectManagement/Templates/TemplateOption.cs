using JetBrains.Annotations;
using System;
using Volo.Abp;
using Volo.Abp.Domain.Entities;

namespace LINGYUN.Abp.ProjectManagement.Templates;

/// <summary>
/// 模板参数
/// </summary>
public class TemplateOption : Entity<Guid>
{
    /// <summary>
    /// 所属模板标识
    /// </summary>
    public virtual Guid TemplateId { get; protected set; }

    /// <summary>
    /// 参数键
    /// <para>当 <see cref="FullKey"/> 为空时, 参数键同时作为代码生成后需要替换的文本占位符</para>
    /// </summary>
    public virtual string Key { get; protected set; } = default!;

    /// <summary>
    /// 命令行参数, 例如 --DatabaseManagement
    /// <para>为空时表示该参数只用于生成后的文本替换</para>
    /// </summary>
    public virtual string? FullKey { get; protected set; }

    /// <summary>
    /// 是否可选参数
    /// </summary>
    public virtual bool Optional { get; protected set; }

    /// <summary>
    /// 参数类型
    /// </summary>
    public virtual OptionsType Type { get; protected set; }

    /// <summary>
    /// 默认值
    /// </summary>
    public virtual string? DefaultValue { get; protected set; }

    /// <summary>
    /// 可选值, 多个值以逗号分隔
    /// </summary>
    public virtual string? Choices { get; protected set; }

    /// <summary>
    /// 参数描述
    /// </summary>
    public virtual string? Description { get; protected set; }

    /// <summary>
    /// 排序
    /// </summary>
    public virtual int Sort { get; protected set; }

    protected TemplateOption()
    {
    }

    public TemplateOption(
        Guid id,
        Guid templateId,
        string key,
        string? fullKey = null,
        bool optional = true,
        OptionsType type = OptionsType.Input,
        string? defaultValue = null,
        string? choices = null,
        string? description = null,
        int sort = 0)
        : base(id)
    {
        TemplateId = templateId;
        Key = Check.NotNullOrWhiteSpace(key, nameof(key), TemplateOptionConsts.MaxKeyLength);
        FullKey = Check.Length(fullKey, nameof(fullKey), TemplateOptionConsts.MaxFullKeyLength);
        Optional = optional;
        Type = type;
        DefaultValue = Check.Length(defaultValue, nameof(defaultValue), TemplateOptionConsts.MaxDefaultValueLength);
        Choices = Check.Length(choices, nameof(choices), TemplateOptionConsts.MaxChoicesLength);
        Description = Check.Length(description, nameof(description), TemplateOptionConsts.MaxDescriptionLength);
        Sort = sort;
    }

    public virtual TemplateOption Update(
        [NotNull] string key,
        string? fullKey = null,
        bool optional = true,
        OptionsType type = OptionsType.Input,
        string? defaultValue = null,
        string? choices = null,
        string? description = null,
        int sort = 0)
    {
        Key = Check.NotNullOrWhiteSpace(key, nameof(key), TemplateOptionConsts.MaxKeyLength);
        FullKey = Check.Length(fullKey, nameof(fullKey), TemplateOptionConsts.MaxFullKeyLength);
        Optional = optional;
        Type = type;
        DefaultValue = Check.Length(defaultValue, nameof(defaultValue), TemplateOptionConsts.MaxDefaultValueLength);
        Choices = Check.Length(choices, nameof(choices), TemplateOptionConsts.MaxChoicesLength);
        Description = Check.Length(description, nameof(description), TemplateOptionConsts.MaxDescriptionLength);
        Sort = sort;

        return this;
    }
}
