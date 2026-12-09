using System;
using System.ComponentModel.DataAnnotations;
using LINGYUN.Abp.ProjectManagement.Templates;
using Volo.Abp.Application.Dtos;
using Volo.Abp.Domain.Entities;
using Volo.Abp.Validation;

namespace LINGYUN.Abp.ProjectManagement.Templates;

public class TemplateOptionDto : EntityDto<Guid>
{
    public string Key { get; set; } = default!;

    public string? FullKey { get; set; }

    public bool Optional { get; set; }

    public OptionsType Type { get; set; }

    public string? DefaultValue { get; set; }

    public string? Choices { get; set; }

    public string? Description { get; set; }

    public int Sort { get; set; }
}

public class TemplateDto : AuditedEntityDto<Guid>, IHasConcurrencyStamp
{
    public string Name { get; set; } = default!;

    public string DisplayName { get; set; } = default!;

    public string? Description { get; set; }

    public string? Icon { get; set; }

    public string? PackagePath { get; set; }

    public string Version { get; set; } = default!;

    public bool Enabled { get; set; }

    public int Sort { get; set; }

    public string ConcurrencyStamp { get; set; } = default!;

    public TemplateOptionDto[] Options { get; set; } = Array.Empty<TemplateOptionDto>();
}

public class TemplateOptionCreateOrUpdateDto
{
    [Required]
    [DynamicStringLength(typeof(TemplateOptionConsts), nameof(TemplateOptionConsts.MaxKeyLength))]
    public string Key { get; set; } = default!;

    [DynamicStringLength(typeof(TemplateOptionConsts), nameof(TemplateOptionConsts.MaxFullKeyLength))]
    public string? FullKey { get; set; }

    public bool Optional { get; set; }

    public OptionsType Type { get; set; }

    [DynamicStringLength(typeof(TemplateOptionConsts), nameof(TemplateOptionConsts.MaxDefaultValueLength))]
    public string? DefaultValue { get; set; }

    [DynamicStringLength(typeof(TemplateOptionConsts), nameof(TemplateOptionConsts.MaxChoicesLength))]
    public string? Choices { get; set; }

    [DynamicStringLength(typeof(TemplateOptionConsts), nameof(TemplateOptionConsts.MaxDescriptionLength))]
    public string? Description { get; set; }

    public int Sort { get; set; }
}

public abstract class TemplateCreateOrUpdateDto
{
    [Required]
    [DynamicStringLength(typeof(TemplateConsts), nameof(TemplateConsts.MaxNameLength))]
    public string Name { get; set; } = default!;

    [Required]
    [DynamicStringLength(typeof(TemplateConsts), nameof(TemplateConsts.MaxDisplayNameLength))]
    public string DisplayName { get; set; } = default!;

    [DynamicStringLength(typeof(TemplateConsts), nameof(TemplateConsts.MaxDescriptionLength))]
    public string? Description { get; set; }

    [DynamicStringLength(typeof(TemplateConsts), nameof(TemplateConsts.MaxIconLength))]
    public string? Icon { get; set; }

    [Required]
    [DynamicStringLength(typeof(TemplateConsts), nameof(TemplateConsts.MaxVersionLength))]
    public string Version { get; set; } = "1.0.0";

    public bool Enabled { get; set; } = true;

    public int Sort { get; set; }

    public TemplateOptionCreateOrUpdateDto[] Options { get; set; } = Array.Empty<TemplateOptionCreateOrUpdateDto>();
}

public class TemplateCreateDto : TemplateCreateOrUpdateDto
{
}

public class TemplateUpdateDto : TemplateCreateOrUpdateDto
{
}
