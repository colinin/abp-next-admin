using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.Extensions.Options;
using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Linq;
using System.Runtime.CompilerServices;
using System.Threading;
using System.Threading.Channels;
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

    public async virtual IAsyncEnumerable<string> GenerateAsync(
        Project project,
        ProjectViewGenerateArgs args,
        [EnumeratorCancellation] CancellationToken cancellationToken = default)
    {
        var workingDirectory = Options.CliWorkingDirectory;
        Directory.CreateDirectory(workingDirectory);

        var outputPath = args.OutputPath.IsNullOrWhiteSpace()
            ? workingDirectory
            : args.OutputPath!;
        Directory.CreateDirectory(outputPath);

        var arguments = new List<string>
        {
            "generate-view",
            "-t",
            "vben5-view",
            "-u",
            args.Url,
            "-m",
            args.Module,
            "-e",
            args.Entity,
            "-o",
            outputPath,
        };

        if (args.Force)
        {
            arguments.Add("--force");
        }

        Logger.LogInformation(
            $"Generating frontend code for project '{project.Name}': {Options.CliCommand} {string.Join(" ", arguments)}");

        var logs = new List<string>();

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

        var startInfo = new ProcessStartInfo
        {
            FileName = Options.CliCommand,
            WorkingDirectory = workingDirectory,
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

        var output = Channel.CreateUnbounded<string>(new UnboundedChannelOptions
        {
            SingleReader = true,
            SingleWriter = false,
        });

        process.OutputDataReceived += (_, eventArgs) =>
        {
            if (eventArgs.Data.IsNullOrWhiteSpace())
            {
                return;
            }

            Append(eventArgs.Data);
            output.Writer.TryWrite(eventArgs.Data!);
        };
        process.ErrorDataReceived += (_, eventArgs) =>
        {
            if (eventArgs.Data.IsNullOrWhiteSpace())
            {
                return;
            }

            Append(eventArgs.Data);
            output.Writer.TryWrite(eventArgs.Data!);
        };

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

        var exitTask = process.WaitForExitAsync(linkedCts.Token);

        _ = exitTask.ContinueWith(
            _ =>
            {
                try
                {
                    process.WaitForExit(5000);
                }
                catch
                {
                    // ignored
                }

                output.Writer.TryComplete();
            },
            CancellationToken.None,
            TaskContinuationOptions.ExecuteSynchronously,
            TaskScheduler.Default);

        try
        {
            await foreach (var line in output.Reader.ReadAllAsync(cancellationToken))
            {
                yield return line;
            }
        }
        finally
        {
            if (cancellationToken.IsCancellationRequested)
            {
                TryKillProcess(process);
            }
        }

        try
        {
            await exitTask;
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

        if (process.ExitCode != 0)
        {
            string message;
            lock (logs)
            {
                message = logs.Count > 0
                    ? logs[^1]
                    : $"The process '{Options.CliCommand}' exited with code {process.ExitCode}.";
            }

            throw new BusinessException(AbpProjectManagementErrorCodes.Project.BuildFailed)
                .WithData("Name", project.Name)
                .WithData("Message", message);
        }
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
