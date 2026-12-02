using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.Extensions.Options;
using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Text;
using System.Threading;
using System.Threading.Tasks;
using Volo.Abp;
using Volo.Abp.DependencyInjection;

namespace LINGYUN.Abp.ProjectManagement.Projects;

/// <summary>
/// 通过 cli 的 generate-view 命令生成前端代码
/// </summary>
public class CliProjectViewGenerator : IProjectViewGenerator, ITransientDependency
{
    public ILogger<CliProjectViewGenerator> Logger { get; set; }

    protected AbpProjectManagementOptions Options { get; }

    public CliProjectViewGenerator(IOptions<AbpProjectManagementOptions> options)
    {
        Options = options.Value;

        Logger = NullLogger<CliProjectViewGenerator>.Instance;
    }

    public async virtual Task<List<string>> GenerateAsync(
        Project project,
        ProjectViewGenerateArgs args,
        CancellationToken cancellationToken = default)
    {
        var arguments = new List<string>
        {
            "generate-view",
            "-t",
            "vben5-crud",
            "-u",
            args.Url,
            "-m",
            args.Module,
            "-e",
            args.Entity,
            "-o",
            args.OutputPath,
        };

        if (args.Force)
        {
            arguments.Add("--force");
        }

        Logger.LogInformation(
            $"Generating frontend code for project '{project.Name}': {Options.CliCommand} {string.Join(" ", arguments)}");

        var logs = new List<string>();
        var startInfo = new ProcessStartInfo
        {
            FileName = Options.CliCommand,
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

        void Append(string? message)
        {
            if (message.IsNullOrWhiteSpace())
            {
                return;
            }

            lock (logs)
            {
                logs.Add(message!);
            }

            Logger.LogInformation(message);
        }

        process.OutputDataReceived += (_, eventArgs) => Append(eventArgs.Data);
        process.ErrorDataReceived += (_, eventArgs) => Append(eventArgs.Data);

        try
        {
            if (!process.Start())
            {
                throw new BusinessException(AbpProjectManagementErrorCodes.Project.BuildFailed)
                    .WithData("Name", project.Name)
                    .WithData("Message", $"Could not start the process '{Options.CliCommand}'.");
            }
        }
        catch (Exception ex) when (ex is not BusinessException)
        {
            throw new BusinessException(AbpProjectManagementErrorCodes.Project.BuildFailed)
                .WithData("Name", project.Name)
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
                .WithData("Name", project.Name)
                .WithData("Message", $"The process '{Options.CliCommand}' timed out after {Options.BuildTimeoutSeconds} seconds.");
        }

        process.WaitForExit(5000);

        if (process.ExitCode != 0)
        {
            var message = logs.Count > 0
                ? logs[logs.Count - 1]
                : $"The process '{Options.CliCommand}' exited with code {process.ExitCode}.";

            throw new BusinessException(AbpProjectManagementErrorCodes.Project.BuildFailed)
                .WithData("Name", project.Name)
                .WithData("Message", message);
        }

        return logs;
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
