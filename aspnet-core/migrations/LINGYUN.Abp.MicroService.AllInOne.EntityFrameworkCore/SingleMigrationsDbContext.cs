using LINGYUN.Abp.AIManagement.Chats;
using LINGYUN.Abp.AIManagement.EntityFrameworkCore;
using LINGYUN.Abp.AIManagement.Tokens;
using LINGYUN.Abp.AIManagement.Tools;
using LINGYUN.Abp.AIManagement.Workspaces;
using LINGYUN.Abp.BlobManagement;
using LINGYUN.Abp.BlobManagement.EntityFrameworkCore;
using LINGYUN.Abp.CalendarManagement;
using LINGYUN.Abp.CalendarManagement.EntityFrameworkCore;
using LINGYUN.Abp.DataProtectionManagement;
using LINGYUN.Abp.DataProtectionManagement.EntityFrameworkCore;
using LINGYUN.Abp.Demo.Authors;
using LINGYUN.Abp.Demo.Books;
using LINGYUN.Abp.Demo.EntityFrameworkCore;
using LINGYUN.Abp.ElsaNext.ApprovalFlow.CarbonCopies;
using LINGYUN.Abp.ElsaNext.ApprovalFlow.Delegations;
using LINGYUN.Abp.ElsaNext.ApprovalFlow.EntityFrameworkCore;
using LINGYUN.Abp.ElsaNext.ApprovalFlow.Instances;
using LINGYUN.Abp.ElsaNext.ApprovalFlow.Nodes;
using LINGYUN.Abp.ElsaNext.ApprovalFlow.Records;
using LINGYUN.Abp.ElsaNext.ApprovalFlow.Templates;
using LINGYUN.Abp.ElsaNext.ApprovalFlow.FormDatas;
using LINGYUN.Abp.ElsaNext.ApprovalFlow.FormDefinitions;
using LINGYUN.Abp.ElsaNext.ApprovalFlow.OrganizationUnitManagers;
using LINGYUN.Abp.Gdpr;
using LINGYUN.Abp.Gdpr.EntityFrameworkCore;
using LINGYUN.Abp.Identity.EntityFrameworkCore;
using LINGYUN.Abp.LocalizationManagement;
using LINGYUN.Abp.LocalizationManagement.EntityFrameworkCore;
using LINGYUN.Abp.MessageService.Chat;
using LINGYUN.Abp.MessageService.EntityFrameworkCore;
using LINGYUN.Abp.MessageService.Groups;
using LINGYUN.Abp.Notifications;
using LINGYUN.Abp.Notifications.EntityFrameworkCore;
using LINGYUN.Abp.OperationRateLimitingManagement;
using LINGYUN.Abp.OperationRateLimitingManagement.EntityFrameworkCore;
using LINGYUN.Abp.Saas.Editions;
using LINGYUN.Abp.Saas.EntityFrameworkCore;
using LINGYUN.Abp.Saas.Tenants;
using LINGYUN.Abp.TaskManagement;
using LINGYUN.Abp.TaskManagement.EntityFrameworkCore;
using LINGYUN.Abp.TextTemplating;
using LINGYUN.Abp.TextTemplating.EntityFrameworkCore;
using LINGYUN.Abp.WebhooksManagement;
using LINGYUN.Abp.WebhooksManagement.EntityFrameworkCore;
using LINGYUN.Platform.Datas;
using LINGYUN.Platform.EntityFrameworkCore;
using LINGYUN.Platform.Layouts;
using LINGYUN.Platform.Menus;
using LINGYUN.Platform.Messages;
using LINGYUN.Platform.Packages;
using LINGYUN.Platform.Portal;
using Microsoft.EntityFrameworkCore;
using Volo.Abp.AuditLogging;
using Volo.Abp.AuditLogging.EntityFrameworkCore;
using Volo.Abp.Data;
using Volo.Abp.EntityFrameworkCore;
using Volo.Abp.FeatureManagement;
using Volo.Abp.FeatureManagement.EntityFrameworkCore;
using Volo.Abp.Identity;
using Volo.Abp.Identity.EntityFrameworkCore;
using Volo.Abp.OpenIddict.Applications;
using Volo.Abp.OpenIddict.Authorizations;
using Volo.Abp.OpenIddict.EntityFrameworkCore;
using Volo.Abp.OpenIddict.Scopes;
using Volo.Abp.OpenIddict.Tokens;
using Volo.Abp.PermissionManagement;
using Volo.Abp.PermissionManagement.EntityFrameworkCore;
using Volo.Abp.SettingManagement;
using Volo.Abp.SettingManagement.EntityFrameworkCore;
using LINGYUN.Abp.PrintDesigner.EntityFrameworkCore;
using LINGYUN.Abp.ProjectManagement.EntityFrameworkCore;
using LINGYUN.Abp.PrintDesigner.CustomElements;
using LINGYUN.Abp.PrintDesigner.Templates;

namespace LINGYUN.Abp.MicroService.AllInOne.EntityFrameworkCore;

//[ReplaceDbContext(typeof(IAuditLoggingDbContext))]
//[ReplaceDbContext(typeof(IIdentityDbContext))]
//[ReplaceDbContext(typeof(IOpenIddictDbContext))]
//[ReplaceDbContext(typeof(ISaasDbContext))]
//[ReplaceDbContext(typeof(IFeatureManagementDbContext))]
//[ReplaceDbContext(typeof(ISettingManagementDbContext))]
//[ReplaceDbContext(typeof(IPermissionManagementDbContext))]
//[ReplaceDbContext(typeof(ITextTemplatingDbContext))]
//[ReplaceDbContext(typeof(ITaskManagementDbContext))]
//[ReplaceDbContext(typeof(IWebhooksManagementDbContext))]
//[ReplaceDbContext(typeof(IPlatformDbContext))]
//[ReplaceDbContext(typeof(ILocalizationDbContext))]
//[ReplaceDbContext(typeof(INotificationsDbContext))]
//[ReplaceDbContext(typeof(INotificationsDefinitionDbContext))]
//[ReplaceDbContext(typeof(IMessageServiceDbContext))]
//[ReplaceDbContext(typeof(IAbpDataProtectionManagementDbContext))]
//[ReplaceDbContext(typeof(IGdprDbContext))]
//[ReplaceDbContext(typeof(IDemoDbContext))]
//[ReplaceDbContext(typeof(IAIManagementDbContext))]
//[ReplaceDbContext(typeof(IBlobManagementDbContext))]

[ConnectionStringName("Default")]
public class SingleMigrationsDbContext : 
    AbpDbContext<SingleMigrationsDbContext>,
    IAuditLoggingDbContext,
    IIdentityDbContext,
    IOpenIddictDbContext,
    ISaasDbContext,
    IFeatureManagementDbContext,
    ISettingManagementDbContext,
    IPermissionManagementDbContext,
    ITextTemplatingDbContext,
    ITaskManagementDbContext,
    IWebhooksManagementDbContext,
    IPlatformDbContext,
    ILocalizationDbContext,
    INotificationsDbContext,
    INotificationsDefinitionDbContext,
    IMessageServiceDbContext,
    IAbpDataProtectionManagementDbContext,
    IGdprDbContext,
    IDemoDbContext,
    IAIManagementDbContext,
    IBlobManagementDbContext,
    ICalendarManagementDbContext,
    IOperationRateLimitingManagementDbContext,
    IPrintDesignerDbContext,
    IElsaNextApprovalFlowDbContext
{
    public DbSet<ApprovalTemplate> ApprovalTemplates { get; set; }
    public DbSet<ApprovalInstance> ApprovalInstances { get; set; }
    public DbSet<ApprovalRecord> ApprovalRecords { get; set; }
    public DbSet<ApprovalCc> ApprovalCcs { get; set; }
    public DbSet<ApprovalNodeTask> ApprovalNodeTasks { get; set; }
    public DbSet<ApprovalDelegation> ApprovalDelegations { get; set; }
    public DbSet<FormDefinition> FormDefinitions { get; set; }
    public DbSet<FormData> FormDatas { get; set; }
    public DbSet<OrganizationUnitManagerAssignment> OrganizationUnitManagerAssignments { get; set; }

    public DbSet<AuditLog> AuditLogs { get; set; }

    public DbSet<AuditLogExcelFile> AuditLogExcelFiles { get; set; }

    public DbSet<IdentityUser> Users { get; set; }

    public DbSet<IdentityRole> Roles { get; set; }

    public DbSet<IdentityClaimType> ClaimTypes { get; set; }

    public DbSet<OrganizationUnit> OrganizationUnits { get; set; }

    public DbSet<IdentitySecurityLog> SecurityLogs { get; set; }

    public DbSet<IdentityLinkUser> LinkUsers { get; set; }

    public DbSet<IdentityUserDelegation> UserDelegations { get; set; }

    public DbSet<IdentitySession> Sessions { get; set; }

    public DbSet<OpenIddictApplication> Applications { get; set; }

    public DbSet<OpenIddictAuthorization> Authorizations { get; set; }

    public DbSet<OpenIddictScope> Scopes { get; set; }

    public DbSet<OpenIddictToken> Tokens { get; set; }

    public DbSet<Edition> Editions { get; set; }

    public DbSet<Tenant> Tenants { get; set; }

    public DbSet<TenantConnectionString> TenantConnectionStrings { get; set; }

    public DbSet<FeatureGroupDefinitionRecord> FeatureGroups { get; set; }

    public DbSet<FeatureDefinitionRecord> Features { get; set; }

    public DbSet<FeatureValue> FeatureValues { get; set; }

    public DbSet<Setting> Settings { get; set; }

    public DbSet<SettingDefinitionRecord> SettingDefinitionRecords { get; set; }

    public DbSet<PermissionGroupDefinitionRecord> PermissionGroups { get; set; }

    public DbSet<PermissionDefinitionRecord> Permissions { get; set; }

    public DbSet<PermissionGrant> PermissionGrants { get; set; }

    public DbSet<ResourcePermissionGrant> ResourcePermissionGrants { get; set; }

    public DbSet<TextTemplate> TextTemplates { get; set; }

    public DbSet<TextTemplateDefinition> TextTemplateDefinitions { get; set; }

    public DbSet<BackgroundJobInfo> BackgroundJobInfos { get; set; }

    public DbSet<BackgroundJobAction> BackgroundJobAction { get; set; }

    public DbSet<BackgroundJobLog> BackgroundJobLogs { get; set; }

    public DbSet<WebhookSendRecord> WebhookSendRecord { get; set; }

    public DbSet<WebhookGroupDefinitionRecord> WebhookGroupDefinitionRecords { get; set; }

    public DbSet<WebhookDefinitionRecord> WebhookDefinitionRecords { get; set; }

    public DbSet<Menu> Menus { get; set; }

    public DbSet<Layout> Layouts { get; set; }

    public DbSet<RoleMenu> RoleMenus { get; set; }

    public DbSet<UserMenu> UserMenus { get; set; }

    public DbSet<UserFavoriteMenu> UserFavoriteMenus { get; set; }

    public DbSet<LINGYUN.Platform.Datas.Data> Datas { get; set; }

    public DbSet<DataItem> DataItems { get; set; }

    public DbSet<Package> Packages { get; set; }

    public DbSet<PackageBlob> PackageBlobs { get; set; }

    public DbSet<Enterprise> Enterprises { get; set; }

    public DbSet<EmailMessage> EmailMessages { get; set; }

    public DbSet<SmsMessage> SmsMessages { get; set; }

    public DbSet<Resource> Resources { get; set; }

    public DbSet<Language> Languages { get; set; }

    public DbSet<Text> Texts { get; set; }

    public DbSet<Notification> Notifications { get; set; }

    public DbSet<UserNotification> UserNotifications { get; set; }

    public DbSet<UserSubscribe> UserSubscribes { get; set; }

    public DbSet<NotificationSendRecord> NotificationSendRecords { get; set; }

    public DbSet<NotificationDefinitionGroupRecord> NotificationDefinitionGroupRecords { get; set; }

    public DbSet<NotificationDefinitionRecord> NotificationDefinitionRecords { get; set; }

    public DbSet<UserMessage> UserMessages { get; set; }

    public DbSet<GroupMessage> GroupMessages { get; set; }

    public DbSet<UserChatFriend> UserChatFriends { get; set; }

    public DbSet<UserChatSetting> UserChatSettings { get; set; }

    public DbSet<GroupChatBlack> GroupChatBlacks { get; set; }

    public DbSet<ChatGroup> ChatGroups { get; set; }

    public DbSet<UserChatGroup> UserChatGroups { get; set; }

    public DbSet<UserChatCard> UserChatCards { get; set; }

    public DbSet<UserGroupCard> UserGroupCards { get; set; }

    public DbSet<EntityTypeInfo> EntityTypeInfos { get; set; }

    public DbSet<GdprRequest> Requests { get; set; }

    public DbSet<Book> Books { get; set; }

    public DbSet<Author> Authors { get; set; }

    public DbSet<WorkspaceDefinitionRecord> WorkspaceDefinitions { get; set; }

    public DbSet<AIToolDefinitionRecord> AIToolDefinitions { get; set; }

    public DbSet<TextChatMessageRecord> TextChatMessageRecords { get; set; }

    public DbSet<ConversationRecord> ConversationRecords { get; set; }

    public DbSet<TokenUsageRecord> TokenUsageRecords { get; set; }

    public DbSet<BlobContainer> BlobContainers { get; set; }

    public DbSet<Blob> Blobs { get; set; }

    public DbSet<WorkdayCalendar> WorkdayCalendars { get; set; }

    public DbSet<WorkdayCalendarSpecialDate> WorkdayCalendarSpecialDates { get; set; }

    public DbSet<OperationRateLimitingPolicyRecord> Policies { get; set; }

    public DbSet<OperationRateLimitingRuleRecord> Rules { get; set; }

    public DbSet<CustomElement> CustomElements { get; set; }

    public DbSet<Template> Templates { get; set; }

    public SingleMigrationsDbContext(DbContextOptions<SingleMigrationsDbContext> options)
        : base(options)
    {

    }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.ConfigureAuditLogging();
        modelBuilder.ConfigureIdentity();
        modelBuilder.ConfigureOpenIddict();
        modelBuilder.ConfigureSaas();
        modelBuilder.ConfigureFeatureManagement();
        modelBuilder.ConfigureSettingManagement();
        modelBuilder.ConfigurePermissionManagement();
        modelBuilder.ConfigureTextTemplating();
        modelBuilder.ConfigureTaskManagement();
        modelBuilder.ConfigureWebhooksManagement();
        modelBuilder.ConfigurePlatform();
        modelBuilder.ConfigureLocalization();
        modelBuilder.ConfigureNotifications();
        modelBuilder.ConfigureNotificationsDefinition();
        modelBuilder.ConfigureMessageService();
        modelBuilder.ConfigureDataProtectionManagement();
        modelBuilder.ConfigureGdpr();

        modelBuilder.ConfigureDemo();

        modelBuilder.ConfigureAIManagement();

        modelBuilder.ConfigureBlobManagement();

        modelBuilder.ConfigureCalendarManagement();

        modelBuilder.ConfigureOperationRateLimitingManagement();

        modelBuilder.ConfigureElsaNextApprovalFlow();

        modelBuilder.ConfigureIdentityUserInactive();

        modelBuilder.ConfigurePrintDesigner();
            modelBuilder.ConfigureProjectManagement();

        modelBuilder.Entity<ResourcePermissionGrant>(b =>
        {
            var maxResourceNameLength = modelBuilder.IsUsingMySQL() ? 128 : PermissionGrantConsts.MaxResourceNameLength;
            var maxResourceKeyLength = modelBuilder.IsUsingMySQL() ? 128 : PermissionGrantConsts.MaxResourceKeyLength;

            b.Property(x => x.ResourceName).HasMaxLength(maxResourceNameLength).IsRequired();
            b.Property(x => x.ResourceKey).HasMaxLength(maxResourceKeyLength).IsRequired();
        });
    }

}
