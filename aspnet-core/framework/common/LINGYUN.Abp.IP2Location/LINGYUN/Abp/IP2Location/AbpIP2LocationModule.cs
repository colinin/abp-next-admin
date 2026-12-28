using LINGYUN.Abp.IP.Location;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using Volo.Abp.Modularity;

namespace LINGYUN.Abp.IP2Location;

/// <summary>
/// IP2Location 离线库 IP 位置解析模块
/// </summary>
[DependsOn(typeof(AbpIPLocationModule))]
public class AbpIP2LocationModule : AbpModule
{
    public override void ConfigureServices(ServiceConfigurationContext context)
    {
        var configuration = context.Services.GetConfiguration();

        Configure<AbpIP2LocationOptions>(configuration.GetSection("IP2Location"));

        Configure<AbpIPLocationResolveOptions>(options =>
        {
            options.IPLocationResolvers.Add(new IP2LocationIPLocationResolveContributor());
        });

        context.Services.AddSingleton<IIP2LocationReader>(serviceProvider =>
        {
            var options = serviceProvider.GetRequiredService<IOptions<AbpIP2LocationOptions>>().Value;
            var logger = serviceProvider.GetService<ILogger<AbpIP2LocationModule>>();

            if (options.DatabaseFileExists())
            {
                logger?.LogInformation(
                    "The IP2Location BIN database was loaded from {DatabaseFile} (UseMemoryMappedFile={UseMemoryMappedFile}).",
                    options.DatabaseFile,
                    options.UseMemoryMappedFile);

                return new IP2LocationDatabaseReader(options.DatabaseFile, options.UseMemoryMappedFile);
            }

            logger?.LogWarning(
                "The IP2Location BIN database file was not found: {DatabaseFile}, " +
                "IP location resolution will fall through. " +
                "Download a LITE or commercial BIN database from IP2Location and set IP2Location:DatabaseFile.",
                options.DatabaseFile);

            return new EmptyIP2LocationReader();
        });
    }
}
