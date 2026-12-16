namespace LINGYUN.Abp.MicroService.AllInOne;

[DependsOn(
    // CAP事件总线模块
    typeof(AbpCAPEventBusModule),
    // Serilog扩展模块 应用程序信息
    typeof(AbpSerilogEnrichersApplicationModule),
    // Serilog扩展模块 全局唯一Id
    typeof(AbpSerilogEnrichersUniqueIdModule),
    // Serilog模块
    typeof(AbpAspNetCoreSerilogModule),
    // 身份认证模块 扩展UserToken验证
    typeof(AbpIdentityAspNetCoreModule),
    // 身份认证模块 通知集成
    typeof(AbpIdentityNotificationsModule),
    // 身份认证模块 组织机构集成
    typeof(AbpIdentityOrganizaztionUnitsModule),
    // 身份认证模块 微信身份标识
    typeof(AbpIdentityWeChatModule),
    // 身份认证模块 企业微信身份标识
    typeof(AbpIdentityWeChatWorkModule),
    // 身份认证模块 领域服务
    typeof(AbpIdentityDomainModule),
    // 身份认证模块 应用服务
    typeof(AbpIdentityApplicationModule),
    // 身份认证模块 控制器
    typeof(AbpIdentityHttpApiModule),
    // 身份认证模块 实体框架
    typeof(AbpIdentityEntityFrameworkCoreModule),
    // 身份认证模块 Mvc视图
    // 身份认证模块 Blazor MudBlazor 页面
    typeof(AbpIdentityBlazorMudBlazorServerModule),

    // 账户模块 应用服务
    typeof(AbpAccountApplicationModule),
    // 账户模块 控制器
    typeof(AbpAccountHttpApiModule),
    // 账户模块 OpenIddict集成
    typeof(AbpAccountWebOpenIddictModule),
    // 账户模块 OAuth集成
    typeof(AbpAccountWebOAuthModule),
    // 使用 LazyCaptcha 验证码组件
    typeof(AbpAccountWebLazyCaptchaModule),
    // 使用 腾讯云验证码组件, 需配置好腾讯云相关参数
    typeof(AbpAccountWebTencentCaptchaModule),
    // 使用 阿里云验证码组件, 需配置好阿里云相关参数
    typeof(AbpAccountWebAliyunCaptchaModule),

    // Gdpr 身份认证提供者模块
    typeof(AbpGdprDomainIdentityModule),
    // Gdpr 应用服务模块
    typeof(AbpGdprApplicationModule),
    // Gdpr 控制器模块
    typeof(AbpGdprHttpApiModule),
    // Gdpr 实体框架模块
    typeof(AbpGdprEntityFrameworkCoreModule),
    // Gdpr Mvc页面
    typeof(AbpGdprWebModule),

    // MVC Theme
    typeof(AbpAspNetCoreMvcUiLeptonXLiteThemeModule),
    // Wrapper JS
    typeof(AbpAspNetCoreMvcUiPackagesWrapperModule),
    // Blazor Server MudBlazor 基础主题
    typeof(AbpAspNetCoreComponentsServerMudBlazorBasicThemeModule),

    // 缓存模块 Redis集成
    typeof(AbpCachingStackExchangeRedisModule),
    // 缓存管理模块 Redis集成
    typeof(AbpCachingManagementStackExchangeRedisModule),
    // 缓存管理模块 应用服务
    typeof(AbpCachingManagementApplicationModule),
    // 缓存管理模块 控制器
    typeof(AbpCachingManagementHttpApiModule),

    // 多语言管理模块 领域服务
    typeof(AbpLocalizationManagementDomainModule),
    // 多语言管理模块 应用服务
    typeof(AbpLocalizationManagementApplicationModule),
    // 多语言管理模块 控制器
    typeof(AbpLocalizationManagementHttpApiModule),
    // 多语言管理模块 实体框架
    typeof(AbpLocalizationManagementEntityFrameworkCoreModule),


    // 消息模块 领域服务
    typeof(AbpMessageServiceDomainModule),
    // 消息模块 应用服务
    typeof(AbpMessageServiceApplicationModule),
    // 消息模块 控制器
    typeof(AbpMessageServiceHttpApiModule),
    // 消息模块 实体框架
    typeof(AbpMessageServiceEntityFrameworkCoreModule),
    // 通知模块 领域服务
    typeof(AbpNotificationsDomainModule),
    // 通知模块 应用服务
    typeof(AbpNotificationsApplicationModule),
    // 通知模块 控制器
    typeof(AbpNotificationsHttpApiModule),
    // 通知模块 事件处理器
    typeof(AbpNotificationsHandlersModule),
    // 通知模块 实体框架
    typeof(AbpNotificationsEntityFrameworkCoreModule),

    // 日历模块 应用服务
    typeof(AbpCalendarManagementApplicationModule),
    // 日历模块 控制器
    typeof(AbpCalendarManagementHttpApiModule),

    // 操作限流模块 应用服务
    typeof(AbpOperationRateLimitingManagementApplicationModule),
    // 操作限流模块 控制器
    typeof(AbpOperationRateLimitingManagementHttpApiModule),
    // 操作限流模块 Redis集成
    typeof(AbpOperationRateLimitingStackExchangeRedisModule),

    // OpenIddict扩展模块 应用服务
    typeof(AbpOpenIddictApplicationModule),
    // OpenIddict扩展模块 控制器
    typeof(AbpOpenIddictHttpApiModule),
    // OpenIddict扩展模块 实体框架
    typeof(AbpOpenIddictEntityFrameworkCoreModule),
    // OpenIddict扩展模块 短信认证
    typeof(AbpOpenIddictSmsModule),
    // OpenIddict扩展模块 平台认证
    typeof(AbpOpenIddictPortalModule),
    // OpenIddict扩展模块 微信认证
    typeof(AbpOpenIddictWeChatModule),
    // OpenIddict扩展模块 企业微信认证
    typeof(AbpOpenIddictWeChatWorkModule),
    // OpenIddict扩展模块 关联账户
    typeof(AbpOpenIddictLinkUserModule),
    // OpenIddict扩展模块 扫码登录
    typeof(AbpOpenIddictQrCodeModule),
    // OpenIddict扩展模块 模拟用户
    typeof(AbpOpenIddictImpersonationModule),

    // 对象存储模块 阿里云
    typeof(AbpBlobManagementAliyunModule),
    // 对象存储模块 文件系统
    typeof(AbpBlobManagementFileSystemModule),
    // 对象存储模块 Minio
    typeof(AbpBlobManagementMinioModule),
    // 对象存储模块 腾讯云
    typeof(AbpBlobManagementTencentModule),
    // 对象存储模块 MimeCheck扩展
    typeof(AbpBlobManagementMimeCheckModule),
    // 对象存储模块 应用服务
    typeof(AbpBlobManagementDomainModule),
    // 对象存储模块 控制器
    typeof(AbpBlobManagementApplicationModule),
    // 对象存储模块 控制器
    typeof(AbpBlobManagementHttpApiModule),
    // 对象存储模块 设置管理
    typeof(AbpBlobManagementSettingManagementModule),
    // 对象存储模块 通用存储代理
    typeof(AbpBlobStoringBlobManagementModule),
    // 图形处理模块
    typeof(AbpImagingImageSharpModule),

    // 平台模块 领域服务
    typeof(PlatformDomainModule),
    // 平台模块 应用服务
    typeof(PlatformApplicationModule),
    // 平台模块 控制器
    typeof(PlatformHttpApiModule),
    // 平台模块 实体框架
    typeof(PlatformEntityFrameworkCoreModule),
    // 平台模块 VueVbenAdmin设置
    // typeof(PlatformSettingsVueVbenAdminModule),
    // 平台模块 VueVbenAdmin主题
    // typeof(PlatformThemeVueVbenAdminModule),
    // 平台模块 Vben2路由
    // typeof(AbpUINavigationVueVbenAdminModule),
    // 平台模块 Vben5路由
    typeof(AbpUINavigationVueVbenAdmin5Module),

    // Saas模块 领域服务
    typeof(AbpSaasDomainModule),
    // Saas模块 应用服务
    typeof(AbpSaasApplicationModule),
    // Saas模块 控制器
    typeof(AbpSaasHttpApiModule),
    // Saas模块 实体框架
    typeof(AbpSaasEntityFrameworkCoreModule),
    // Saas模块 数据库连接检查
    typeof(AbpSaasDbCheckerModule),

    // 任务管理模块 领域服务
    typeof(TaskManagementDomainModule),
    // 任务管理模块 应用服务
    typeof(TaskManagementApplicationModule),
    // 任务管理模块 控制器
    typeof(TaskManagementHttpApiModule),
    // 任务管理模块 实体框架
    typeof(TaskManagementEntityFrameworkCoreModule),

    // 文本模板模块 领域服务
    typeof(AbpTextTemplatingDomainModule),
    // 文本模板模块 应用服务
    typeof(AbpTextTemplatingApplicationModule),
    // 文本模板模块 控制器
    typeof(AbpTextTemplatingHttpApiModule),
    // 文本模板模块 实体框架
    typeof(AbpTextTemplatingEntityFrameworkCoreModule),
    // 项目管理模块 实体框架
    typeof(AbpProjectManagementEntityFrameworkCoreModule),

    // Webhooks模块 领域服务
    typeof(AbpWebhooksModule),
    // Webhooks模块 事件总线
    typeof(AbpWebhooksEventBusModule),
    // Webhooks模块 身份认证事件
    typeof(AbpWebhooksIdentityModule),
    // Webhooks模块 Saas事件
    typeof(AbpWebhooksSaasModule),
    // Webhooks模块 应用服务
    typeof(WebhooksManagementDomainModule),
    // Webhooks模块 控制器
    typeof(WebhooksManagementApplicationModule),
    // Webhooks模块 控制器
    typeof(WebhooksManagementHttpApiModule),
    // Webhooks模块 实体框架
    typeof(WebhooksManagementEntityFrameworkCoreModule),

    // 功能管理模块 应用服务
    typeof(LINGYUN.Abp.FeatureManagement.AbpFeatureManagementApplicationModule),
    // 功能管理模块 控制器
    typeof(LINGYUN.Abp.FeatureManagement.HttpApi.AbpFeatureManagementHttpApiModule),
    // 功能管理模块 实体框架
    typeof(AbpFeatureManagementEntityFrameworkCoreModule),

    // 设置管理模块 领域服务
    typeof(AbpSettingManagementDomainModule),
    // 设置管理模块 应用服务
    typeof(AbpSettingManagementApplicationModule),
    // 设置管理模块 控制器
    typeof(AbpSettingManagementHttpApiModule),
    // 设置管理模块 实体框架
    typeof(AbpSettingManagementEntityFrameworkCoreModule),
    // 设置管理模块 Mvc视图
    // 设置管理模块 Blazor MudBlazor 页面
    typeof(AbpSettingManagementBlazorMudBlazorServerModule),

    // 权限管理模块 应用服务
    typeof(LINGYUN.Abp.PermissionManagement.AbpPermissionManagementApplicationModule),
    // 权限管理模块 控制器
    typeof(AbpPermissionManagementHttpApiModule),
    // 权限管理模块 身份认证集成
    typeof(AbpPermissionManagementDomainIdentityModule),
    // 权限管理模块 OpenIddict集成
    typeof(AbpPermissionManagementDomainOpenIddictModule),
    // typeof(AbpPermissionManagementDomainIdentityServerModule),
    // 权限管理模块 实体框架
    typeof(AbpPermissionManagementEntityFrameworkCoreModule),
    // 权限管理模块 组织机构集成
    typeof(AbpPermissionManagementDomainOrganizationUnitsModule), // 组织机构权限管理
    // 权限管理模块 Mvc视图
    typeof(AbpPermissionManagementWebModule),

    // 短信模块 阿里云集成
    typeof(AbpAliyunSmsModule),
    // 阿里云模块 设置管理
    typeof(AbpAliyunSettingManagementModule),

    // 认证模块 JWT认证
    typeof(AbpAspNetCoreAuthenticationJwtBearerModule),
    // 授权模块 组织机构集成
    typeof(AbpAuthorizationOrganizationUnitsModule),

    // 后台任务模块
    typeof(AbpBackgroundTasksModule),
    // 后台任务模块 行为处理
    typeof(AbpBackgroundTasksActivitiesModule),
    // 后台任务模块 分布式锁
    typeof(AbpBackgroundTasksDistributedLockingModule),
    // 后台任务模块 事件总线
    typeof(AbpBackgroundTasksEventBusModule),
    // 后台任务模块 默认作业
    typeof(AbpBackgroundTasksJobsModule),
    // 后台任务模块 通知
    typeof(AbpBackgroundTasksNotificationsModule),
    // 后台任务模块 Quartz集成
    typeof(AbpBackgroundTasksQuartzModule),
    // 后台任务模块 身份认证模块作业
    typeof(AbpIdentityJobsModule),
    // 后台任务模块 平台管理模块作业
    typeof(PlatformJobsModule),

    // 数据审计模块 应用服务
    typeof(AbpDataProtectionManagementApplicationModule),
    // 数据审计模块 控制器
    typeof(AbpDataProtectionManagementHttpApiModule),
    // 数据审计模块 实体框架
    typeof(AbpDataProtectionManagementEntityFrameworkCoreModule),

    // Demo模块 应用服务
    typeof(AbpDemoApplicationModule),
    // Demo模块 控制器
    typeof(AbpDemoHttpApiModule),
    // Demo模块 实体框架
    typeof(AbpDemoEntityFrameworkCoreModule),

    // Dapr模块 客户端
    typeof(AbpDaprClientModule),
    // 异常处理模块
    typeof(AbpExceptionHandlingModule),
    // 异常处理模块 邮件通知
    typeof(AbpEmailingExceptionHandlingModule),

    // 功能限制模块
    typeof(AbpFeaturesLimitValidationModule),
    // 客户端功能限制模块 Redis集成
    typeof(AbpFeaturesValidationRedisClientModule),
    // 功能管理模块 Mvc视图
    typeof(AbpFeatureManagementWebModule),
    // 多语言模块 语言映射
    typeof(AbpLocalizationCultureMapModule),

    // OpenApi模块 授权
    typeof(AbpOpenApiAuthorizationModule),

    // 消息模块 实时框架
    typeof(AbpIMSignalRModule),

    // 通知模块
    typeof(AbpNotificationsModule),
    // 通知模块 默认通知
    typeof(AbpNotificationsCommonModule),
    // 通知模块 实时框架
    typeof(AbpNotificationsSignalRModule),
    // 通知模块 邮件通知
    typeof(AbpNotificationsEmailingModule),
    // 通知模块 模板解析
    typeof(AbpNotificationsTemplatingModule),
    // 通知模块 微信小程序
    typeof(AbpNotificationsWeChatMiniProgramModule),
    // 通知模块 企业微信
    typeof(AbpNotificationsWeChatWorkModule),
    // 通知模块 工作日检查拦截器
    typeof(AbpNotificationsCalendarModule),
    // 多租户模块 版本
    typeof(AbpMultiTenancyEditionsModule),

    // 腾讯QQ模块
    typeof(AbpTencentQQModule),
    // 腾讯云模块 设置管理
    typeof(AbpTencentCloudSettingManagementModule),

    // 微信模块 微信小程序
    typeof(AbpWeChatMiniProgramModule),
    // 微信模块 微信公众号
    typeof(AbpWeChatOfficialModule),
    // 微信模块 微信公众号 应用服务
    typeof(AbpWeChatOfficialApplicationModule),
    // 微信模块 微信公众号 控制器
    typeof(AbpWeChatOfficialHttpApiModule),
    // 微信模块 企业微信
    typeof(AbpWeChatWorkModule),
    // 微信模块 企业微信通讯录
    typeof(AbpWeChatWorkContactModule),
    // 微信模块 企业微信客户联系
    typeof(AbpWeChatWorkExternalContactModule),
    // 微信模块 企业微信办公
    typeof(AbpWeChatWorkOAModule),
    // 微信模块 企业微信 应用服务
    typeof(AbpWeChatWorkApplicationModule),
    // 微信模块 企业微信 控制器
    typeof(AbpWeChatWorkHttpApiModule),
    // 微信模块 微信公众号 事件处理
    typeof(AbpWeChatOfficialHandlersModule),
    // 微信模块 企业微信 事件处理
    typeof(AbpWeChatWorkHandlersModule),
    // 微信模块 设置管理
    typeof(AbpWeChatSettingManagementModule),

    // AI管理模块 Http工具
    typeof(AbpAIToolsHttpModule),
    // AI管理模块 Mcp工具
    typeof(AbpAIToolsMcpModule),
    // AI管理模块 应用服务
    typeof(AbpAIManagementApplicationModule),
    // AI管理模块 控制器
    typeof(AbpAIManagementHttpApiModule),

    // 打印设计器模块
    typeof(AbpPrintDesignerApplicationModule),
    typeof(AbpPrintDesignerHttpApiModule),
    // 项目管理模块
    typeof(AbpProjectManagementApplicationModule),
    typeof(AbpProjectManagementHttpApiModule),

    // 数据迁移模块
    typeof(AbpDataDbMigratorModule),
    // IP解析模块 IP2Region集成
    typeof(AbpIP2RegionModule),
    // 分布式Id生成器模块
    typeof(AbpIdGeneratorModule),
    // 自定义导航模块
    typeof(AbpUINavigationModule),

    // Elsa 3 工作流服务器
    typeof(AbpElsaNextServerModule),
    typeof(AbpElsaNextStudioAIBlazorModule),
    typeof(AbpElsaNextStudioAlterationsBlazorModule),
    typeof(AbpElsaNextStudioBlazorModule),
    typeof(AbpElsaNextStudioDashboardBlazorModule),
    typeof(AbpElsaNextStudioDiagnosticsOpenTelemetryBlazorModule),
    typeof(AbpElsaNextStudioDiagnosticsStructuredLogsBlazorModule),
    typeof(AbpElsaNextStudioIdentityBlazorModule),
    typeof(AbpElsaNextStudioLabelsBlazorModule),
    typeof(AbpElsaNextStudioNotificationsBlazorModule),
    typeof(AbpElsaNextStudioSaasBlazorModule),
    typeof(AbpElsaNextStudioUserTasksBlazorModule),
    typeof(AbpElsaNextStudioWebhooksBlazorModule),
    // Elsa 3 UserTasks
    typeof(AbpElsaNextUserTasksModule),
    typeof(AbpElsaNextUserTasksEntityFrameworkCoreModule),
    // Elsa 3 审批流
    typeof(AbpElsaNextApprovalFlowActivitiesModule),
    typeof(AbpElsaNextApprovalFlowEntityFrameworkCoreModule),
    typeof(AbpElsaNextApprovalFlowHttpApiModule),
    // Elsa 3 人员部门（身份标识集成）
    typeof(AbpElsaNextApprovalFlowDomainIdentityModule),
    // Elsa 3 内置扩展
    typeof(AbpElsaNextBlobStoringModule),
    typeof(AbpElsaNextEmailModule),
    typeof(AbpElsaNextLabelsModule),
    typeof(AbpElsaNextNotificationsModule),
    typeof(AbpElsaNextWebhooksModule),

    // 数据导出模块 MiniSoftware集成
    typeof(AbpExporterMiniSoftwareModule),

    // 虚拟文件浏览器 Mvc视图
    typeof(AbpVirtualFileExplorerWebModule),
    typeof(AbpLoggingSerilogElasticsearchModule),
    typeof(AbpHttpClientWrapperModule),
    typeof(AbpAspNetCoreMvcWrapperModule),
    typeof(AbpAspNetCoreSessionModule),
    typeof(AbpAspNetCoreMvcIdempotentWrapperModule),
    typeof(AbpAspNetCoreHttpOverridesModule),
    typeof(AbpAspNetCoreSignalRJwtTokenModule),
    typeof(AbpAspNetCoreMultiTenancyModule),
    typeof(AbpAspNetCoreMvcUiMultiTenancyModule),
    typeof(AbpAspNetCoreAuthenticationModule),
    typeof(AbpHttpClientIdentityModelWebModule),
    typeof(AbpDynamicDefinitionsModule),
    typeof(AbpTelemetryOpenTelemetryModule),
    typeof(AbpSwashbuckleModule),
    typeof(AbpMailKitModule),
    typeof(AbpAutofacModule),

    // 单体应用系统状态接口
    typeof(AbpSystemInfoHttpApiModule),

    // MySql
     typeof(SingleMigrationsEntityFrameworkCoreMySqlModule),
    // SqlServer
    typeof(SingleMigrationsEntityFrameworkCoreSqlServerModule),
    // PostgreSql
    typeof(SingleMigrationsEntityFrameworkCorePostgreSqlModule),

    // 审计日志模块 应用服务
    typeof(AbpAuditingApplicationModule),
    // 审计日志模块 控制器
    typeof(AbpAuditingHttpApiModule),
    // 审计日志模块 IP地址定位
    typeof(AbpAuditLoggingIPLocationModule),
    // 审计日志模块 实体框架实现
    typeof(AbpAuditLoggingEntityFrameworkCoreModule),
    // 审计日志模块 Elasticsearch实现
    // typeof(AbpAuditLoggingElasticsearchModule),
    // 审计日志模块 OpenObserve实现
    // typeof(AbpAuditLoggingOpenObserveModule),
    // 系统日志模块 Elasticsearch
    typeof(AbpLoggingSerilogElasticsearchModule),
    // 系统日志模块 OpenObserve
    typeof(AbpLoggingSerilogOpenObserveModule)
    )]
public partial class AllInOneModule : AbpModule
{
    public override void PreConfigureServices(ServiceConfigurationContext context)
    {
        var configuration = context.Services.GetConfiguration();
        var hostingEnvironment = context.Services.GetHostingEnvironment();

        PreConfigureWrapper();
        PreConfigureFeature();
        PreConfigureIdentity();
        PreConfigureBlazorUI();
        PreConfigureApp(configuration);
        PreConfigureCAP(configuration);
        PreConfigureQuartz(configuration);
        PreConfigureSignalR(configuration);
        PreConfigureAuthServer(configuration);
        PreConfigureCertificate(configuration, hostingEnvironment);
        // Studio and the Elsa API share this host. Studio is protected by the host login cookie, but Elsa uses its own permission claim format; disable Elsa endpoint permission evaluation for the in-process Studio backend.
        Elsa.EndpointSecurityOptions.DisableSecurity();
    }

    public override void ConfigureServices(ServiceConfigurationContext context)
    {
        var hostingEnvironment = context.Services.GetHostingEnvironment();
        var configuration = context.Services.GetConfiguration();

        ConfigureWeChat();
        ConfigureWrapper();
        ConfigureExporter();
        ConfigureAuditing();
        ConfigureIdempotent();
        ConfigureMvcUiTheme();
        ConfigureBlazorUI(context.Services);
        ConfigureLocalization();
        ConfigureBackgroundTasks();
        ConfigureExceptionHandling();
        ConfigureVirtualFileSystem();

        ConfigureEntityDataProtected();
        ConfigureUrls(configuration);
        ConfigureAuditing(configuration);
        ConfigureIdentity(configuration);
        ConfigureDbContext(configuration);
        ConfigureAuthServer(configuration);
        ConfigureEndpoints(context.Services);
        ConfigureMultiTenancy(configuration);
        ConfigureJsonSerializer(configuration);
        ConfigureTextTemplating(configuration);
        ConfigureAIManagement(configuration);
        ConfigureFeatureManagement(configuration);
        ConfigureSettingManagement(configuration);
        ConfigureWebhooksManagement(configuration);
        ConfigurePermissionManagement(configuration);
        ConfigureNotificationManagement(configuration);
        ConfigureOperationRateLimitingManagement(configuration);
        ConfigureCors(context.Services, configuration);
        ConfigureSwagger(context.Services, configuration);
        ConfigureCaching(context.Services, configuration);
        ConfigureDistributedLock(context.Services, configuration);
        ConfigureKestrelServer(configuration, hostingEnvironment);
        ConfigureSecurity(context.Services, configuration, hostingEnvironment.IsDevelopment());

        ConfigureSingleModule(context.Services, hostingEnvironment.IsDevelopment());
    }

    public async override Task OnPostApplicationInitializationAsync(ApplicationInitializationContext context)
    {
        await context.ServiceProvider
            .GetRequiredService<IDataSeeder>()
            .SeedAsync();
    }
}
