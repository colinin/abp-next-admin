using LINGYUN.Abp.ProjectManagement.Permissions;
using LINGYUN.Abp.ProjectManagement.Projects;
using LINGYUN.Abp.ProjectManagement.Templates;
using Microsoft.AspNetCore.Authorization;
using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Runtime.CompilerServices;
using System.Threading;
using System.Threading.Tasks;
using Volo.Abp.Application.Dtos;
using Volo.Abp.Content;

namespace LINGYUN.Abp.ProjectManagement.Projects;

[Authorize(AbpProjectManagementPermissions.Projects.Default)]
public class ProjectAppService : AbpProjectManagementAppServiceBase, IProjectAppService
{
    protected IProjectRepository ProjectRepository { get; }

    protected IProjectLogRepository ProjectLogRepository { get; }

    protected ITemplateRepository TemplateRepository { get; }

    protected ProjectManager ProjectManager { get; }

    public ProjectAppService(
        IProjectRepository projectRepository,
        IProjectLogRepository projectLogRepository,
        ITemplateRepository templateRepository,
        ProjectManager projectManager)
    {
        ProjectRepository = projectRepository;
        ProjectLogRepository = projectLogRepository;
        TemplateRepository = templateRepository;
        ProjectManager = projectManager;
    }

    public async virtual Task<ProjectDto> GetAsync(Guid id)
    {
        var project = await ProjectRepository.GetAsync(id, includeDetails: true);

        return ObjectToDto(project);
    }

    public async virtual Task<PagedResultDto<ProjectDto>> GetListAsync(GetProjectPagedListInput input)
    {
        var totalCount = await ProjectRepository.GetCountAsync(
            input.Filter,
            input.TemplateId,
            input.Status);

        var projects = await ProjectRepository.GetListAsync(
            input.Filter,
            input.TemplateId,
            input.Status,
            input.Sorting,
            input.MaxResultCount,
            input.SkipCount);

        return new PagedResultDto<ProjectDto>(
            totalCount,
            projects.Select(ObjectToDto).ToList());
    }

    [Authorize(AbpProjectManagementPermissions.Projects.Create)]
    public async virtual Task<ProjectDto> CreateAsync(CreateProjectDto input)
    {
        var template = await TemplateRepository.GetAsync(input.TemplateId, includeDetails: true);

        var project = new Project(
            GuidGenerator.Create(),
            input.Name,
            template.Id,
            template.Name,
            template.DisplayName,
            input.Version,
            input.PackageIconUrl,
            input.PackageProjectUrl,
            input.PackageLicenseExpression,
            input.RepositoryType,
            input.RepositoryUrl);

        project.SetOptions(ToOptionDictionary(input.Options));

        project = await ProjectManager.CreateAsync(project);

        return ObjectToDto(project);
    }

    [Authorize(AbpProjectManagementPermissions.Projects.Update)]
    public async virtual Task<ProjectDto> UpdateAsync(Guid id, UpdateProjectDto input)
    {
        var project = await ProjectRepository.GetAsync(id, includeDetails: true);

        if (input.TemplateId.HasValue && input.TemplateId.Value != project.TemplateId)
        {
            var template = await TemplateRepository.GetAsync(input.TemplateId.Value);

            project.SetTemplate(template.Id, template.Name, template.DisplayName);
        }

        project.SetVersion(input.Version);
        project.SetPackageInfo(input.PackageIconUrl, input.PackageProjectUrl, input.PackageLicenseExpression);
        project.SetRepository(input.RepositoryType, input.RepositoryUrl);
        project.SetOptions(ToOptionDictionary(input.Options));

        project = await ProjectManager.UpdateAsync(project);

        return ObjectToDto(project);
    }

    [Authorize(AbpProjectManagementPermissions.Projects.Delete)]
    public async virtual Task DeleteAsync(Guid id)
    {
        var project = await ProjectRepository.GetAsync(id);

        await ProjectManager.DeleteAsync(project);
    }

    [Authorize(AbpProjectManagementPermissions.Projects.Build)]
    public async virtual IAsyncEnumerable<string> BuildAsync(
        Guid id,
        ProjectBuildInputDto? input = null,
        [EnumeratorCancellation] CancellationToken cancellationToken = default)
    {
        var project = await ProjectRepository.GetAsync(
            id,
            includeDetails: true,
            cancellationToken: cancellationToken);

        await foreach (var message in ProjectManager.BuildAsync(
            project,
            input?.Parameters,
            cancellationToken))
        {
            yield return message;
        }
    }

    [Authorize(AbpProjectManagementPermissions.Projects.GenerateView)]
    public async virtual IAsyncEnumerable<string> GenerateViewAsync(
        Guid id,
        ProjectViewGenerateDto input,
        [EnumeratorCancellation] CancellationToken cancellationToken = default)
    {
        var project = await ProjectRepository.GetAsync(
            id,
            cancellationToken: cancellationToken);

        await foreach (var message in ProjectManager.GenerateViewAsync(
            project,
            new ProjectViewGenerateArgs(
                input.Url,
                input.Module,
                input.Entity,
                input.OutputPath,
                input.Force),
            cancellationToken))
        {
            yield return message;
        }
    }

    public async virtual Task<ListResultDto<ProjectBuildLogDto>> GetBuildLogsAsync(Guid id)
    {
        var logs = await ProjectLogRepository.GetListAsync(id);

        return new ListResultDto<ProjectBuildLogDto>(
            logs.Select(x => new ProjectBuildLogDto
            {
                Id = x.Id,
                ProjectId = x.ProjectId,
                Message = x.Message,
                Level = (int)x.Level,
                CreationTime = x.CreationTime,
            }).ToList());
    }

    public async virtual Task<ListResultDto<ProjectItemDto>> GetItemsAsync(Guid id)
    {
        var project = await ProjectRepository.GetAsync(id);

        var items = await ProjectManager.GetItemsAsync(project);

        return new ListResultDto<ProjectItemDto>(
            items.Select(x => new ProjectItemDto
            {
                Path = x.Path,
                Name = x.Name,
                IsFolder = x.IsFolder,
            }).ToList());
    }

    [Authorize(AbpProjectManagementPermissions.Projects.Download)]
    public async virtual Task<IRemoteStreamContent> DownloadAsync(Guid id)
    {
        var project = await ProjectRepository.GetAsync(id);

        var bytes = await ProjectManager.DownloadAsync(project);

        return new RemoteStreamContent(
            new MemoryStream(bytes),
            $"{project.Name}.zip",
            "application/zip");
    }

    protected virtual Dictionary<string, string?> ToOptionDictionary(ProjectOptionDto[] options)
    {
        var dictionary = new Dictionary<string, string?>(StringComparer.OrdinalIgnoreCase);

        foreach (var option in options ?? Array.Empty<ProjectOptionDto>())
        {
            if (option.Key.IsNullOrWhiteSpace())
            {
                continue;
            }

            dictionary[option.Key] = option.Value;
        }

        return dictionary;
    }

    protected virtual ProjectDto ObjectToDto(Project project)
    {
        return new ProjectDto
        {
            Id = project.Id,
            Name = project.Name,
            Version = project.Version,
            TemplateId = project.TemplateId,
            TemplateName = project.TemplateName,
            TemplateDisplayName = project.TemplateDisplayName,
            Status = project.Status,
            CanBuild = ProjectManager.CanBuild(project),
            BuildTime = project.BuildTime,
            BuildError = project.BuildError,
            PackageIconUrl = project.PackageIconUrl,
            PackageProjectUrl = project.PackageProjectUrl,
            PackageLicenseExpression = project.PackageLicenseExpression,
            RepositoryType = project.RepositoryType,
            RepositoryUrl = project.RepositoryUrl,
            ConcurrencyStamp = project.ConcurrencyStamp,
            CreationTime = project.CreationTime,
            CreatorId = project.CreatorId,
            LastModificationTime = project.LastModificationTime,
            LastModifierId = project.LastModifierId,
            Options = project.Options
                .OrderBy(x => x.Key, StringComparer.OrdinalIgnoreCase)
                .Select(x => new ProjectOptionDto
                {
                    Key = x.Key,
                    Value = x.Value,
                })
                .ToArray(),
        };
    }
}
