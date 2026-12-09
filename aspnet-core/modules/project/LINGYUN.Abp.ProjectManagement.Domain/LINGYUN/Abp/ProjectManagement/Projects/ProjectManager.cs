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
using Volo.Abp.Uow;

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

    protected IProjectViewGenerator ProjectViewGenerator { get; }

    protected IUnitOfWorkManager UnitOfWorkManager { get; }

    protected AbpProjectManagementOptions Options { get; }

    public ProjectManager(
        IProjectRepository projectRepository,
        IProjectLogRepository projectLogRepository,
        ITemplateRepository templateRepository,
        IProjectBuilder projectBuilder,
        IProjectViewGenerator projectViewGenerator,
        IUnitOfWorkManager unitOfWorkManager,
        IOptions<AbpProjectManagementOptions> options)
    {
        ProjectRepository = projectRepository;
        ProjectLogRepository = projectLogRepository;
        TemplateRepository = templateRepository;
        ProjectBuilder = projectBuilder;
        ProjectViewGenerator = projectViewGenerator;
        UnitOfWorkManager = unitOfWorkManager;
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

    public virtual bool CanBuild(Project project)
    {
        if (project.Status == BuildStatus.Building)
        {
            return false;
        }

        if (project.Status != BuildStatus.Successed)
        {
            return true;
        }

        return !Directory.Exists(GetBackendOutputDirectory(project));
    }

    public virtual string GetBackendOutputDirectory(Project project)
    {
        return Path.Combine(ProjectBuilder.GetOutputDirectory(project), "aspnet-core");
    }

    public virtual string GetFrontendOutputDirectory(Project project)
    {
        return Path.Combine(ProjectBuilder.GetOutputDirectory(project), "vben5");
    }

    /// <summary>
    /// 构建项目, 实时返回命令执行输出
    /// </summary>
    public async virtual IAsyncEnumerable<string> BuildAsync(
        Project project,
        IDictionary<string, string?>? parameters = null,
        [EnumeratorCancellation] CancellationToken cancellationToken = default)
    {
        if (project.Status == BuildStatus.Building)
        {
            throw new BusinessException(AbpProjectManagementErrorCodes.Project.Building)
                .WithData("Name", project.Name);
        }

        if (project.Status == BuildStatus.Successed &&
            Directory.Exists(GetBackendOutputDirectory(project)))
        {
            throw new BusinessException(AbpProjectManagementErrorCodes.Project.AlreadyBuilt)
                .WithData("Name", project.Name);
        }

        var template = await TemplateRepository.GetAsync(
            project.TemplateId,
            includeDetails: true,
            cancellationToken: cancellationToken);

        var options = ResolveOptions(project, template, parameters);

        project.MarkBuilding();
        project = await ProjectRepository.UpdateAsync(project, cancellationToken: cancellationToken);

        var outputDirectory = GetBackendOutputDirectory(project);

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

                var line = $"【后端】{enumerator.Current}";
                logs.Add(line);
                yield return line;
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

            await PersistBuildResultAsync(project, logs, errorMessage);
        }
        if (!errorMessage.IsNullOrWhiteSpace())
        {
            throw new BusinessException(AbpProjectManagementErrorCodes.Project.BuildFailed)
                .WithData("Name", project.Name)
                .WithData("Message", errorMessage);
        }
    }

    /// <summary>
    /// 生成前端代码, 记录前端构建日志
    /// </summary>
    public async virtual IAsyncEnumerable<string> GenerateViewAsync(
        Project project,
        ProjectViewGenerateArgs args,
        [EnumeratorCancellation] CancellationToken cancellationToken = default)
    {
        var frontendDirectory = GetFrontendOutputDirectory(project);
        Directory.CreateDirectory(frontendDirectory);

        var outputPath = args.OutputPath.IsNullOrWhiteSpace()
            ? frontendDirectory
            : args.OutputPath!;
        Directory.CreateDirectory(outputPath);

        var generatorArgs = new ProjectViewGenerateArgs(
            args.Url,
            args.Module,
            args.Entity,
            outputPath,
            args.Force);

        var logs = new List<string>();
        string? errorMessage = null;

        var enumerator = ProjectViewGenerator
            .GenerateAsync(project, generatorArgs, cancellationToken)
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
                    throw;
                }

                if (!hasNext)
                {
                    break;
                }

                var line = $"【前端】{enumerator.Current}";
                logs.Add(line);
                yield return line;
            }
        }
        finally
        {
            await enumerator.DisposeAsync();
            await AppendBuildLogsAsync(project, logs, errorMessage);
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

        if (!Directory.Exists(outputDirectory))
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
        Template template,
        IDictionary<string, string?>? parameters = null)
    {
        var values = project.GetOptionDictionary();

        if (parameters != null)
        {
            foreach (var parameter in parameters)
            {
                values[parameter.Key] = parameter.Value;
            }
        }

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

    protected async virtual Task PersistBuildResultAsync(
        Project project,
        IReadOnlyList<string> logs,
        string? errorMessage)
    {
        try
        {
            using (var uow = UnitOfWorkManager.Begin(requiresNew: true, isTransactional: true))
            {
                await ProjectRepository.UpdateAsync(project, cancellationToken: CancellationToken.None);
                await uow.CompleteAsync();
            }
        }
        catch (Exception ex)
        {
            Logger.LogError(ex, $"Failed to persist the build status of project '{project.Name}'.");
        }

        try
        {
            using (var uow = UnitOfWorkManager.Begin(requiresNew: true, isTransactional: true))
            {
                await SaveBuildLogsAsync(project, logs, errorMessage, CancellationToken.None);
                await uow.CompleteAsync();
            }
        }
        catch (Exception ex)
        {
            Logger.LogError(ex, $"Failed to persist the build logs of project '{project.Name}'.");
        }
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
            foreach (var errorLine in PrefixLines("【后端】", errorMessage))
            {
                await ProjectLogRepository.InsertAsync(
                    new ProductBuildLog(project.Id, errorLine, Microsoft.Extensions.Logging.LogLevel.Error, Clock.Now),
                    cancellationToken: cancellationToken);
            }
        }
    }

    protected static IEnumerable<string> PrefixLines(string prefix, string message)
    {
        foreach (var line in message
            .Replace("\r\n", "\n")
            .Replace('\r', '\n')
            .Split('\n'))
        {
            if (!line.IsNullOrWhiteSpace())
            {
                yield return $"{prefix}{line}";
            }
        }
    }

    protected async virtual Task AppendBuildLogsAsync(
        Project project,
        IReadOnlyList<string> logs,
        string? errorMessage,
        CancellationToken cancellationToken = default)
    {
        if (logs.Count == 0 && errorMessage.IsNullOrWhiteSpace())
        {
            return;
        }

        try
        {
            using var uow = UnitOfWorkManager.Begin(requiresNew: true, isTransactional: true);

            foreach (var log in logs)
            {
                await ProjectLogRepository.InsertAsync(
                    new ProductBuildLog(project.Id, log, Microsoft.Extensions.Logging.LogLevel.Information, Clock.Now),
                    cancellationToken: cancellationToken);
            }

            if (!errorMessage.IsNullOrWhiteSpace())
            {
                foreach (var errorLine in PrefixLines("【前端】", errorMessage))
                {
                    await ProjectLogRepository.InsertAsync(
                        new ProductBuildLog(project.Id, errorLine, Microsoft.Extensions.Logging.LogLevel.Error, Clock.Now),
                        cancellationToken: cancellationToken);
                }
            }

            await uow.CompleteAsync();
        }
        catch (Exception ex)
        {
            Logger.LogError(ex, $"Failed to append the frontend build logs of project '{project.Name}'.");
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
