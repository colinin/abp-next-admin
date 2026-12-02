using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.Extensions.Options;
using System;using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Linq;
using System.Text;
using System.Threading;
using System.Threading.Tasks;
using LINGYUN.Abp.ProjectManagement.Templates;
using Volo.Abp;
using Volo.Abp.DependencyInjection;
using Volo.Abp.Timing;

namespace LINGYUN.Abp.ProjectManagement.Projects;

/// <summary>
/// 基于 dotnet new 的项目构建器
/// <para>参考 LINGYUN.Abp.Cli 的 create 命令实现, 先通过 dotnet new 生成项目, 再对生成的文件进行文本替换</para>
/// </summary>
public class DotnetProjectBuilder : IProjectBuilder, ITransientDependency
{
    public ILogger<DotnetProjectBuilder> Logger { get; set; }

    protected AbpProjectManagementOptions Options { get; }

    protected IClock Clock { get; }

    public DotnetProjectBuilder(
        IOptions<AbpProjectManagementOptions> options,
        IClock clock)
    {
        Options = options.Value;
        Clock = clock;

        Logger = NullLogger<DotnetProjectBuilder>.Instance;
    }

    public async virtual Task<ProjectBuildResult> BuildAsync(
        ProjectBuildContext context,
        CancellationToken cancellationToken = default)
    {
        var logs = new List<ProjectBuildLogEntry>();

        try
        {
            PrepareOutputDirectory(context.OutputDirectory, logs);

            var arguments = BuildArguments(context, logs);

            var exitCode = await ExecuteAsync(
                Options.DotnetCommand,
                arguments,
                logs,
                cancellationToken);

            if (exitCode != 0)
            {
                var error = $"The 'dotnet new {context.Template.Name}' command exited with code {exitCode}.";
                logs.Add(new ProjectBuildLogEntry(error, LogLevel.Error, Clock.Now));

                return ProjectBuildResult.Failed(error, logs);
            }

            await ReplaceTokensAsync(context, logs, cancellationToken);

            logs.Add(new ProjectBuildLogEntry(
                $"The project '{context.Project.Name}' was generated to '{context.OutputDirectory}'.",
                LogLevel.Information,
                Clock.Now));

            return ProjectBuildResult.Successed(logs);
        }
        catch (Exception ex)
        {
            Logger.LogException(ex);

            var error = GetBaseExceptionMessage(ex);
            logs.Add(new ProjectBuildLogEntry(error, LogLevel.Error, Clock.Now));

            return ProjectBuildResult.Failed(error, logs);
        }
    }

    public virtual string GetOutputDirectory(Project project)
    {
        return Path.Combine(Options.WorkingDirectory, project.Id.ToString());
    }

    /// <summary>
    /// 构建 dotnet new 命令参数
    /// </summary>
    protected virtual List<string> BuildArguments(
        ProjectBuildContext context,
        ICollection<ProjectBuildLogEntry> logs)
    {
        var arguments = new List<string>
        {
            "new",
            context.Template.Name,
            "--name",
            context.Project.Name,
            "--output",
            context.OutputDirectory,
        };

        foreach (var option in context.Template.GetCommandOptions().OrderBy(x => x.Sort))
        {
            context.Options.TryGetValue(option.Key, out var value);

            if (option.Type == OptionsType.Empty)
            {
                if (IsTrue(value))
                {
                    arguments.Add(option.FullKey!);
                }
                continue;
            }

            if (value.IsNullOrWhiteSpace())
            {
                continue;
            }

            arguments.Add(option.FullKey!);
            arguments.Add(value!);
        }

        logs.Add(new ProjectBuildLogEntry(
            $"{Options.DotnetCommand} {string.Join(" ", arguments.Select(FormatArgument))}",
            LogLevel.Debug,
            Clock.Now));

        return arguments;
    }

    /// <summary>
    /// 准备输出目录
    /// </summary>
    protected virtual void PrepareOutputDirectory(
        string outputDirectory,
        ICollection<ProjectBuildLogEntry> logs)
    {
        if (Directory.Exists(outputDirectory))
        {
            if (!Options.DeleteExistingOutput)
            {
                throw new BusinessException(AbpProjectManagementErrorCodes.Project.BuildFailed)
                    .WithData("Name", Path.GetFileName(outputDirectory))
                    .WithData("Message", $"The output directory '{outputDirectory}' already exists.");
            }

            logs.Add(new ProjectBuildLogEntry(
                $"Deleting the existing output directory '{outputDirectory}'.",
                LogLevel.Warning,
                Clock.Now));

            Directory.Delete(outputDirectory, true);
        }

        Directory.CreateDirectory(outputDirectory);
    }

    /// <summary>
    /// 执行外部命令
    /// </summary>
    protected virtual async Task<int> ExecuteAsync(
        string command,
        IReadOnlyList<string> arguments,
        ICollection<ProjectBuildLogEntry> logs,
        CancellationToken cancellationToken)
    {
        var startInfo = new ProcessStartInfo
        {
            FileName = command,
            UseShellExecute = false,
            RedirectStandardOutput = true,
            RedirectStandardError = true,
            CreateNoWindow = true,
        };

        foreach (var argument in arguments)
        {
            startInfo.ArgumentList.Add(argument);
        }

        using var process = new Process { StartInfo = startInfo };

        void OnOutput(string? message, LogLevel level)
        {
            if (message.IsNullOrWhiteSpace())
            {
                return;
            }

            lock (logs)
            {
                logs.Add(new ProjectBuildLogEntry(message, level, Clock.Now));
            }

            Logger.Log(level, message);
        }

        process.OutputDataReceived += (_, eventArgs) => OnOutput(eventArgs.Data, LogLevel.Information);
        process.ErrorDataReceived += (_, eventArgs) => OnOutput(eventArgs.Data, LogLevel.Error);

        try
        {
            if (!process.Start())
            {
                throw new BusinessException(AbpProjectManagementErrorCodes.Project.BuildFailed)
                    .WithData("Name", command)
                    .WithData("Message", $"Could not start the process '{command}'.");
            }
        }
        catch (Exception ex) when (ex is not BusinessException)
        {
            throw new BusinessException(AbpProjectManagementErrorCodes.Project.BuildFailed)
                .WithData("Name", command)
                .WithData("Message", ex.Message);
        }

        process.BeginOutputReadLine();
        process.BeginErrorReadLine();

        using var timeoutCts = new CancellationTokenSource(TimeSpan.FromSeconds(Options.BuildTimeoutSeconds));
        using var linkedCts = CancellationTokenSource.CreateLinkedTokenSource(cancellationToken, timeoutCts.Token);

        try
        {
            await process.WaitForExitAsync(linkedCts.Token);
        }
        catch (OperationCanceledException)
        {
            TryKillProcess(process);

            if (cancellationToken.IsCancellationRequested)
            {
                throw;
            }

            throw new BusinessException(AbpProjectManagementErrorCodes.Project.BuildFailed)
                .WithData("Name", command)
                .WithData("Message", $"The process '{command}' timed out after {Options.BuildTimeoutSeconds} seconds.");
        }

        // 确保异步输出流已经读取完成
        process.WaitForExit(5000);

        return process.ExitCode;
    }

    /// <summary>
    /// 对生成的文件进行文本替换以及路径重命名
    /// </summary>
    protected virtual async Task ReplaceTokensAsync(
        ProjectBuildContext context,
        ICollection<ProjectBuildLogEntry> logs,
        CancellationToken cancellationToken = default)
    {
        var replacements = new Dictionary<string, string>(StringComparer.Ordinal);

        foreach (var option in context.Template.GetTokenOptions())
        {
            if (option.Key.IsNullOrWhiteSpace())
            {
                continue;
            }

            context.Options.TryGetValue(option.Key, out var value);
            if (value.IsNullOrWhiteSpace())
            {
                continue;
            }

            replacements[option.Key] = value!;
        }

        // 与 cli create 命令保持一致, 将 project-name 占位符替换为 kebab 格式的项目名称
        if (!replacements.ContainsKey("project-name"))
        {
            replacements["project-name"] = ToKebabCase(context.Project.Name);
        }

        if (replacements.Count == 0)
        {
            return;
        }

        var replacedFileCount = 0;

        foreach (var file in EnumerateFiles(context.OutputDirectory))
        {
            cancellationToken.ThrowIfCancellationRequested();

            if (IsIgnoredFile(file) || IsBinaryFile(file))
            {
                continue;
            }

            var (text, hasBom) = await ReadAllTextAsync(file, cancellationToken);
            var newText = ReplaceTokens(text, replacements);
            if (string.Equals(text, newText, StringComparison.Ordinal))
            {
                continue;
            }

            await WriteAllTextAsync(file, newText, hasBom, cancellationToken);
            replacedFileCount++;
        }

        RenamePaths(context.OutputDirectory, replacements, logs);

        logs.Add(new ProjectBuildLogEntry(
            $"Replaced tokens ({replacements.Keys.JoinAsString(", ")}) in {replacedFileCount} files.",
            LogLevel.Information,
            Clock.Now));
    }

    protected virtual string ReplaceTokens(string text, IReadOnlyDictionary<string, string> replacements)
    {
        var result = text;

        foreach (var replacement in replacements.OrderByDescending(x => x.Key.Length))
        {
            if (replacement.Key.IsNullOrWhiteSpace())
            {
                continue;
            }

            result = result.Replace(replacement.Key, replacement.Value, StringComparison.Ordinal);
        }

        return result;
    }

    /// <summary>
    /// 重命名包含占位符的文件与目录
    /// </summary>
    protected virtual void RenamePaths(
        string root,
        IReadOnlyDictionary<string, string> replacements,
        ICollection<ProjectBuildLogEntry> logs)
    {
        var files = Directory
            .EnumerateFiles(root, "*", SearchOption.AllDirectories)
            .Where(file => !IsExcludedPath(root, file))
            .OrderByDescending(file => file.Length)
            .ToList();

        foreach (var file in files)
        {
            var fileName = Path.GetFileName(file);
            var newFileName = ReplaceTokens(fileName, replacements);
            if (string.Equals(fileName, newFileName, StringComparison.Ordinal))
            {
                continue;
            }

            if (!IsValidFileName(newFileName))
            {
                Logger.LogWarning($"Skipped renaming '{file}' because the new file name '{newFileName}' is invalid.");
                continue;
            }

            var newPath = Path.Combine(Path.GetDirectoryName(file)!, newFileName);
            if (File.Exists(newPath))
            {
                Logger.LogWarning($"Skipped renaming '{file}' to '{newPath}' because the target already exists.");
                continue;
            }

            File.Move(file, newPath);
        }

        var directories = Directory
            .EnumerateDirectories(root, "*", SearchOption.AllDirectories)
            .Where(directory => !IsExcludedPath(root, directory))
            .OrderByDescending(directory => directory.Length)
            .ToList();

        foreach (var directory in directories)
        {
            if (!Directory.Exists(directory))
            {
                continue;
            }

            var directoryName = Path.GetFileName(directory);
            var newDirectoryName = ReplaceTokens(directoryName, replacements);
            if (string.Equals(directoryName, newDirectoryName, StringComparison.Ordinal))
            {
                continue;
            }

            if (!IsValidFileName(newDirectoryName))
            {
                Logger.LogWarning($"Skipped renaming '{directory}' because the new directory name '{newDirectoryName}' is invalid.");
                continue;
            }

            var newPath = Path.Combine(Path.GetDirectoryName(directory)!, newDirectoryName);
            if (Directory.Exists(newPath))
            {
                Logger.LogWarning($"Skipped renaming '{directory}' to '{newPath}' because the target already exists.");
                continue;
            }

            Directory.Move(directory, newPath);
        }
    }

    protected virtual IEnumerable<string> EnumerateFiles(string root)
    {
        return Directory
            .EnumerateFiles(root, "*", SearchOption.AllDirectories)
            .Where(file => !IsExcludedPath(root, file));
    }

    protected virtual bool IsExcludedPath(string root, string path)
    {
        var relativePath = Path.GetRelativePath(root, path);

        var segments = relativePath.Split(
            new[] { Path.DirectorySeparatorChar, Path.AltDirectorySeparatorChar },
            StringSplitOptions.RemoveEmptyEntries);

        return segments.Any(segment =>
            Options.ExcludedDirectories.Contains(segment, StringComparer.OrdinalIgnoreCase));
    }

    /// <summary>
    /// 替换后的名称必须是合法且不包含路径分隔符的文件/目录名称
    /// </summary>
    protected static bool IsValidFileName(string fileName)
    {
        if (fileName.IsNullOrWhiteSpace())
        {
            return false;
        }

        if (fileName.IndexOfAny(new[] { '/', '\\' }) >= 0)
        {
            return false;
        }

        return fileName.IndexOfAny(Path.GetInvalidFileNameChars()) < 0;
    }

    protected virtual bool IsIgnoredFile(string path)
    {
        var extension = Path.GetExtension(path);

        return !extension.IsNullOrWhiteSpace() &&
            Options.IgnoredFileExtensions.Contains(extension, StringComparer.OrdinalIgnoreCase);
    }

    protected virtual bool IsBinaryFile(string path)
    {
        try
        {
            using var stream = File.OpenRead(path);
            var buffer = new byte[8000];
            var read = stream.Read(buffer, 0, buffer.Length);

            for (var i = 0; i < read; i++)
            {
                if (buffer[i] == 0)
                {
                    return true;
                }
            }

            return false;
        }
        catch (IOException)
        {
            return true;
        }
    }

    protected static async Task<(string Text, bool HasBom)> ReadAllTextAsync(
        string path,
        CancellationToken cancellationToken)
    {
        var bytes = await File.ReadAllBytesAsync(path, cancellationToken);

        var hasBom = bytes.Length >= 3 &&
            bytes[0] == 0xEF && bytes[1] == 0xBB && bytes[2] == 0xBF;

        var text = hasBom
            ? Encoding.UTF8.GetString(bytes, 3, bytes.Length - 3)
            : Encoding.UTF8.GetString(bytes);

        return (text, hasBom);
    }

    protected static async Task WriteAllTextAsync(
        string path,
        string text,
        bool hasBom,
        CancellationToken cancellationToken)
    {
        var encoding = new UTF8Encoding(hasBom);
        var content = encoding.GetBytes(text);

        await File.WriteAllBytesAsync(path, content, cancellationToken);
    }

    protected static bool IsTrue(string? value)
    {
        return !value.IsNullOrWhiteSpace() &&
            (value.Equals("true", StringComparison.OrdinalIgnoreCase) ||
             value.Equals("1", StringComparison.OrdinalIgnoreCase) ||
             value.Equals("yes", StringComparison.OrdinalIgnoreCase) ||
             value.Equals("on", StringComparison.OrdinalIgnoreCase));
    }

    protected static string FormatArgument(string argument)
    {
        return argument.Contains(' ') ? $"\"{argument}\"" : argument;
    }

    protected static string ToKebabCase(string value)
    {
        if (value.IsNullOrWhiteSpace())
        {
            return value;
        }

        var builder = new StringBuilder();
        for (var i = 0; i < value.Length; i++)
        {
            var current = value[i];
            if (char.IsUpper(current))
            {
                if (i > 0 && (char.IsLower(value[i - 1]) ||
                    (i + 1 < value.Length && char.IsLower(value[i + 1]))))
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

        return builder.ToString();
    }

    protected static string GetBaseExceptionMessage(Exception exception)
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

    protected static void TryKillProcess(Process process)
    {
        try
        {
            if (!process.HasExited)
            {
                process.Kill(entireProcessTree: true);
            }
        }
        catch
        {
            // ignored
        }
    }
}
