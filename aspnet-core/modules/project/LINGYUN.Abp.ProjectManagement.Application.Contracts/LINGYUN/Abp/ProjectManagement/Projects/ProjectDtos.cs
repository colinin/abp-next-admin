using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using LINGYUN.Abp.ProjectManagement.Templates;
using Volo.Abp.Application.Dtos;
using Volo.Abp.Domain.Entities;
using Volo.Abp.Validation;

namespace LINGYUN.Abp.ProjectManagement.Projects;

public class ProjectOptionDto
{
    public string Key { get; set; } = default!;

    public string? Value { get; set; }
}

public class ProjectBuildLogDto : EntityDto<int>
{
    public Guid ProjectId { get; set; }

    public string Message { get; set; } = default!;

    public int Level { get; set; }

    public DateTime CreationTime { get; set; }
}

public class ProjectItemDto
{
    public string Path { get; set; } = default!;

    public string Name { get; set; } = default!;

    public bool IsFolder { get; set; }
}

public class ProjectBuildResultDto
{
    public bool Success { get; set; }

    public BuildStatus Status { get; set; }

    public DateTime? BuildTime { get; set; }

    public string? BuildError { get; set; }
}

public class ProjectBuildInputDto
{
    /// <summary>
    /// 构建时用户输入的模板参数, 键为参数键
    /// </summary>
    public Dictionary<string, string?> Parameters { get; set; } = new();
}

public class ProjectViewGenerateDto
{
    [Required]
    [DynamicStringLength(typeof(TemplateConsts), nameof(TemplateConsts.MaxPackagePathLength))]
    public string Url { get; set; } = default!;

    [Required]
    public string Module { get; set; } = default!;

    [Required]
    public string Entity { get; set; } = default!;

    [DynamicStringLength(typeof(TemplateConsts), nameof(TemplateConsts.MaxPackagePathLength))]
    public string? OutputPath { get; set; }

    public bool Force { get; set; }
}

public class ProjectViewGenerateResultDto
{
    public string[] Logs { get; set; } = Array.Empty<string>();
}

public class ProjectDto : AuditedEntityDto<Guid>, IHasConcurrencyStamp
{
    public string Name { get; set; } = default!;

    public string Version { get; set; } = default!;

    public Guid TemplateId { get; set; }

    public string TemplateName { get; set; } = default!;

    public string TemplateDisplayName { get; set; } = default!;

    public BuildStatus Status { get; set; }

    /// <summary>
    /// 是否允许构建
    /// </summary>
    public bool CanBuild { get; set; }

    public DateTime? BuildTime { get; set; }

    public string? BuildError { get; set; }

    public string? PackageIconUrl { get; set; }

    public string? PackageProjectUrl { get; set; }

    public string? PackageLicenseExpression { get; set; }

    public RepositoryType? RepositoryType { get; set; }

    public string? RepositoryUrl { get; set; }

    public string ConcurrencyStamp { get; set; } = default!;

    public ProjectOptionDto[] Options { get; set; } = Array.Empty<ProjectOptionDto>();
}

public abstract class ProjectCreateOrUpdateDto
{
    [Required]
    [DynamicStringLength(typeof(ProjectConsts), nameof(ProjectConsts.MaxVersionLength))]
    public string Version { get; set; } = "1.0.0";

    [DynamicStringLength(typeof(ProjectConsts), nameof(ProjectConsts.MaxPackageIconUrlLength))]
    public string? PackageIconUrl { get; set; }

    [DynamicStringLength(typeof(ProjectConsts), nameof(ProjectConsts.MaxPackageProjectUrlLength))]
    public string? PackageProjectUrl { get; set; }

    [DynamicStringLength(typeof(ProjectConsts), nameof(ProjectConsts.MaxPackageLicenseExpressionLength))]
    public string? PackageLicenseExpression { get; set; } = "MIT";

    public RepositoryType? RepositoryType { get; set; }

    [DynamicStringLength(typeof(ProjectConsts), nameof(ProjectConsts.MaxRepositoryUrlLength))]
    public string? RepositoryUrl { get; set; }

    public ProjectOptionDto[] Options { get; set; } = Array.Empty<ProjectOptionDto>();
}

public class CreateProjectDto : ProjectCreateOrUpdateDto
{
    [Required]
    [DynamicStringLength(typeof(ProjectConsts), nameof(ProjectConsts.MaxNameLength))]
    public string Name { get; set; } = default!;

    [Required]
    public Guid TemplateId { get; set; }
}

public class UpdateProjectDto : ProjectCreateOrUpdateDto
{
    public Guid? TemplateId { get; set; }
}
