using LINGYUN.Abp.OperationRateLimiting;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.Extensions.Options;
using System;
using System.Threading;
using System.Threading.Tasks;
using Volo.Abp.DependencyInjection;
using Volo.Abp.Threading;

namespace LINGYUN.Abp.OperationRateLimitingManagement;

/// <summary>
/// Saves static policies and pre-loads dynamic policies during application startup.
/// </summary>
public class OperationRateLimitingPolicyDynamicInitializer : ITransientDependency
{
    public ILogger<OperationRateLimitingPolicyDynamicInitializer> Logger { get; set; }

    protected IServiceProvider ServiceProvider { get; }

    public OperationRateLimitingPolicyDynamicInitializer(IServiceProvider serviceProvider)
    {
        Logger = NullLogger<OperationRateLimitingPolicyDynamicInitializer>.Instance;

        ServiceProvider = serviceProvider;
    }

    public virtual Task InitializeAsync(
        bool runInBackground,
        CancellationToken cancellationToken = default)
    {
        var options = ServiceProvider
            .GetRequiredService<IOptions<OperationRateLimitingManagementOptions>>()
            .Value;

        if (!options.SaveStaticOperationRateLimitingPoliciesToDatabase &&
            !options.IsDynamicOperationRateLimitingPolicyStoreEnabled)
        {
            return Task.CompletedTask;
        }

        if (runInBackground)
        {
            var applicationLifetime = ServiceProvider.GetService<IHostApplicationLifetime>();
            Task.Run(async () =>
            {
                if (cancellationToken == default && applicationLifetime?.ApplicationStopping != null)
                {
                    cancellationToken = applicationLifetime.ApplicationStopping;
                }

                await ExecuteInitializationAsync(options, cancellationToken);
            }, cancellationToken);

            return Task.CompletedTask;
        }

        return ExecuteInitializationAsync(options, cancellationToken);
    }

    protected virtual async Task ExecuteInitializationAsync(
        OperationRateLimitingManagementOptions options,
        CancellationToken cancellationToken)
    {
        try
        {
            var cancellationTokenProvider = ServiceProvider.GetRequiredService<ICancellationTokenProvider>();
            using (cancellationTokenProvider.Use(cancellationToken))
            {
                if (cancellationTokenProvider.Token.IsCancellationRequested)
                {
                    return;
                }

                await SaveStaticOperationRateLimitingPolicyToDatabaseAsync(options);

                if (cancellationTokenProvider.Token.IsCancellationRequested)
                {
                    return;
                }

                await PreCacheDynamicPoliciesAsync(options);
            }
        }
        catch
        {
            // No need to log here since inner calls log.
        }
    }

    protected virtual async Task SaveStaticOperationRateLimitingPolicyToDatabaseAsync(
        OperationRateLimitingManagementOptions options)
    {
        if (!options.SaveStaticOperationRateLimitingPoliciesToDatabase)
        {
            return;
        }

        var staticPolicySaver = ServiceProvider
            .GetRequiredService<IStaticOperationRateLimitingPolicySaver>();

        try
        {
            await staticPolicySaver.SaveAsync();
        }
        catch (Exception ex)
        {
            Logger.LogException(ex);
            throw; // It will be retried on the next application start.
        }
    }

    protected virtual async Task PreCacheDynamicPoliciesAsync(
        OperationRateLimitingManagementOptions options)
    {
        if (!options.IsDynamicOperationRateLimitingPolicyStoreEnabled)
        {
            return;
        }

        var dynamicPolicyStore = ServiceProvider
            .GetRequiredService<IDynamicOperationRateLimitingPolicyStore>();

        try
        {
            // Pre-cache policies, so the first request does not wait.
            await dynamicPolicyStore.GetPoliciesAsync();
        }
        catch (Exception ex)
        {
            Logger.LogException(ex);
            throw; // It will be cached on the next request.
        }
    }
}
