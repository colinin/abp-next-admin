using LINGYUN.Abp.ProjectManagement.Templates;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using System;
using System.Collections.Generic;
using System.IO;
using System.IO.Compression;
using System.Linq;
using System.Runtime.CompilerServices;
using System.Threading;
using System.Threading.Tasks;
using Volo.Abp;
using Volo.Abp.Domain.Services;

namespace LINGYUN.Abp.ProjectManagement.Projects;

/// <summary>
/// 项目领域服务, 负责项目的创建、构建以及产物下载
/// </summary>
public class ProjectManager : DomainService
{
    protected IProjectRepository ProjectRepository { get; }

    protected IProjectLogRepository ProjectLogRepository { get; }

    protected ITemplateRepository TemplateRepository { get; }

    protected IProjectBuilder ProjectBuilder { get; }

    protected AbpProjectManagementOptions Options { get; }

    public ProjectManager(
        IProjectRepository projectRepository,
        IProjectLogRepository projectLogRepository,
        ITemplateRepository templateRepository,
        IProjectBuilder projectBuilder,
        IOptions<AbpProjectManagementOptions> options)
    {
        ProjectRepository = projectRepository;
        ProjectLogRepository = projectLogRepository;
        TemplateRepository = templateRepository;
        ProjectBuilder = projectBuilder;
        Options = options.Value;
    }

    public async virtual Task<Project> CreateAsync(
        Project project,
        CancellationToken cancellationToken = default)
    {
        if (await ProjectRepository.CheckNameAsync(project.Name, cancellationToken: cancellationToken))
        {
            throw new BusinessException(AbpProjectManagementErrorCodes.Project.NameAlreadyExists)
                .WithData("Name", project.Name);
        }

        return await ProjectRepository.InsertAsync(project, cancellationToken: cancellationToken);
    }

    public async virtual Task<Project> UpdateAsync(
        Project project,
        CancellationToken cancellationToken = default)
    {
        return await ProjectRepository.UpdateAsync(project, cancellationToken: cancellationToken);
    }

    public async virtual Task DeleteAsync(
        Project project,
        CancellationToken cancellationToken = default)
    {
        await ProjectLogRepository.DeleteByProjectIdAsync(project.Id, cancellationToken);

        var outputDirectory = ProjectBuilder.GetOutputDirectory(project);
        if (Directory.Exists(outputDirectory))
        {
            try
            {
                Directory.Delete(outputDirectory, true);
            }
            catch (Exception ex)
            {
                Logger.LogWarning(ex, $"Could not delete the output directory '{outputDirectory}'.");
            }
        }

        await ProjectRepository.DeleteAsync(project, cancellationToken: cancellationToken);
    }

    /// <summary>
    /// 构建项目, 实时返回命令执行输出
    /// </summary>
    public async virtual IAsyncEnumerable<string> BuildAsync(
        Project project,
        [EnumeratorCancellation] CancellationToken cancellationToken = default)
    {
        if (project.Status == BuildStatus.Building)
        {
            throw new BusinessException(AbpProjectManagementErrorCodes.Project.Building)
                .WithData("Name", project.Name);
        }

        var template = await TemplateRepository.GetAsync(
            project.TemplateId,
            includeDetails: true,
            cancellationToken: cancellationToken);

        var options = ResolveOptions(project, template);

        project.MarkBuilding();
        project = await ProjectRepository.UpdateAsync(project, cancellationToken: cancellationToken);

        var outputDirectory = ProjectBuilder.GetOutputDirectory(project);

        var logs = new List<string>();
        string? errorMessage = null;

        var enumerator = ProjectBuilder
            .BuildAsync(
                new ProjectBuildContext(project, template, outputDirectory, options),
                cancellationToken)
            .GetAsyncEnumerator(cancellationToken);

        try
        {
            while (true)
            {
                bool hasNext;
                try
                {
                    hasNext = await enumerator.MoveNextAsync();
                }
                catch (Exception ex)
                {
                    errorMessage = GetExceptionMessage(ex);
                    break;
                }

                if (!hasNext)
                {
                    break;
                }

                logs.Add(enumerator.Current);
                yield return enumerator.Current;
            }
        }
        finally
        {
            await enumerator.DisposeAsync();

            if (errorMessage.IsNullOrWhiteSpace())
            {
                project.BuildSuccess(Clock);
            }
            else
            {
                project.BuildFailed(Clock, errorMessage);
            }

            await ProjectRepository.UpdateAsync(project, cancellationToken: CancellationToken.None);
            await SaveBuildLogsAsync(project, logs, errorMessage, CancellationToken.None);
        }

        if (!errorMessage.IsNullOrWhiteSpace())
        {
            yield return errorMessage!;
        }
    }

    /// <summary>
    /// 下载项目产物
    /// </summary>
    public async virtual Task<byte[]> DownloadAsync(
        Project project,
        CancellationToken cancellationToken = default)
    {
        var outputDirectory = ProjectBuilder.GetOutputDirectory(project);

        if (project.Status != BuildStatus.Successed || !Directory.Exists(outputDirectory))
        {
            throw new BusinessException(AbpProjectManagementErrorCodes.Project.NotBuilt)
                .WithData("Name", project.Name);
        }

        using var memoryStream = new MemoryStream();

        using (var archive = new ZipArchive(memoryStream, ZipArchiveMode.Create, leaveOpen: true))
        {
            foreach (var file in Directory.EnumerateFiles(outputDirectory, "*", SearchOption.AllDirectories))
            {
                var entryName = Path
                    .GetRelativePath(outputDirectory, file)
                    .Replace(Path.DirectorySeparatorChar, '/');

                var entry = archive.CreateEntry(entryName, CompressionLevel.Fastest);

                using var entryStream = entry.Open();
                using var fileStream = File.OpenRead(file);

                await fileStream.CopyToAsync(entryStream, cancellationToken);
            }
        }

        return memoryStream.ToArray();
    }

    /// <summary>
    /// 获取项目产物文件列表
    /// </summary>
    public virtual Task<List<ProjectItemInfo>> GetItemsAsync(
        Project project,
        CancellationToken cancellationToken = default)
    {
        var outputDirectory = ProjectBuilder.GetOutputDirectory(project);

        if (!Directory.Exists(outputDirectory))
        {
            return Task.FromResult(new List<ProjectItemInfo>());
        }

        var items = new List<ProjectItemInfo>();

        foreach (var directory in Directory.EnumerateDirectories(outputDirectory, "*", SearchOption.AllDirectories))
        {
            items.Add(new ProjectItemInfo(
                Path.GetRelativePath(outputDirectory, directory).Replace(Path.DirectorySeparatorChar, '/'),
                Path.GetFileName(directory),
                true));
        }

        foreach (var file in Directory.EnumerateFiles(outputDirectory, "*", SearchOption.AllDirectories))
        {
            items.Add(new ProjectItemInfo(
                Path.GetRelativePath(outputDirectory, file).Replace(Path.DirectorySeparatorChar, '/'),
                Path.GetFileName(file),
                false));
        }

        return Task.FromResult(items.OrderBy(x => x.Path).ToList());
    }

    /// <summary>
    /// 合并项目参数与模板默认值, 并检查必须参数
    /// </summary>
    protected virtual IReadOnlyDictionary<string, string?> ResolveOptions(
        Project project,
        Template template)
    {
        var values = project.GetOptionDictionary();

        var missingOptions = new List<string>();

        foreach (var option in template.Options)
        {
            values.TryGetValue(option.Key, out var value);

            if (value.IsNullOrWhiteSpace() && !option.DefaultValue.IsNullOrWhiteSpace())
            {
                value = option.DefaultValue;
                values[option.Key] = value;
            }

            if (!option.Optional && value.IsNullOrWhiteSpace())
            {
                missingOptions.Add(option.Key);
            }
        }

        if (missingOptions.Any())
        {
            throw new BusinessException(AbpProjectManagementErrorCodes.Project.MissingRequiredOptions)
                .WithData("Options", missingOptions.JoinAsString(", "));
        }

        return values;
    }

    protected async virtual Task SaveBuildLogsAsync(
        Project project,
        IReadOnlyList<string> logs,
        string? errorMessage,
        CancellationToken cancellationToken = default)
    {
        await ProjectLogRepository.DeleteByProjectIdAsync(project.Id, cancellationToken);

        foreach (var log in logs)
        {
            await ProjectLogRepository.InsertAsync(
                new ProductBuildLog(project.Id, log, Microsoft.Extensions.Logging.LogLevel.Information, Clock.Now),
                cancellationToken: cancellationToken);
        }

        if (!errorMessage.IsNullOrWhiteSpace())
        {
            await ProjectLogRepository.InsertAsync(
                new ProductBuildLog(project.Id, errorMessage!, Microsoft.Extensions.Logging.LogLevel.Error, Clock.Now),
                cancellationToken: cancellationToken);
        }
    }

    protected static string GetExceptionMessage(Exception exception)
    {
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
