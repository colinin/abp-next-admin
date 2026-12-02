using LINGYUN.Abp.ProjectManagement.Projects;
using LINGYUN.Abp.ProjectManagement.Templates;
using Microsoft.EntityFrameworkCore;
using Volo.Abp;
using Volo.Abp.EntityFrameworkCore.Modeling;

namespace LINGYUN.Abp.ProjectManagement.EntityFrameworkCore;

public static class AbpProjectManagementDbContextModelCreatingExtensions
{
    public static void ConfigureProjectManagement(this ModelBuilder builder)
    {
        Check.NotNull(builder, nameof(builder));

        builder.Entity<Template>(b =>
        {
            b.ToTable(AbpProjectManagementDbProperties.DbTablePrefix + "Templates", AbpProjectManagementDbProperties.DbSchema);

            b.ConfigureByConvention();

            b.Property(x => x.Name)
                .HasColumnName(nameof(Template.Name))
                .HasMaxLength(TemplateConsts.MaxNameLength)
                .IsRequired();
            b.Property(x => x.DisplayName)
                .HasColumnName(nameof(Template.DisplayName))
                .HasMaxLength(TemplateConsts.MaxDisplayNameLength)
                .IsRequired();
            b.Property(x => x.Description)
                .HasColumnName(nameof(Template.Description))
                .HasMaxLength(TemplateConsts.MaxDescriptionLength);
            b.Property(x => x.Icon)
                .HasColumnName(nameof(Template.Icon))
                .HasMaxLength(TemplateConsts.MaxIconLength);
            b.Property(x => x.PackagePath)
                .HasColumnName(nameof(Template.PackagePath))
                .HasMaxLength(TemplateConsts.MaxPackagePathLength);
            b.Property(x => x.Version)
                .HasColumnName(nameof(Template.Version))
                .HasMaxLength(TemplateConsts.MaxVersionLength)
                .IsRequired();

            b.HasIndex(x => new { x.TenantId, x.Name })
                .HasDatabaseName("IX_ProjectManagement_Templates_TenantId_Name")
                .IsUnique();

            b.HasMany(x => x.Options)
                .WithOne()
                .HasForeignKey(x => x.TemplateId)
                .OnDelete(DeleteBehavior.Cascade);

            b.Navigation(x => x.Options).AutoInclude();
        });

        builder.Entity<TemplateOption>(b =>
        {
            b.ToTable(AbpProjectManagementDbProperties.DbTablePrefix + "TemplateOptions", AbpProjectManagementDbProperties.DbSchema);

            b.ConfigureByConvention();

            b.Property(x => x.Key)
                .HasColumnName(nameof(TemplateOption.Key))
                .HasMaxLength(TemplateOptionConsts.MaxKeyLength)
                .IsRequired();
            b.Property(x => x.FullKey)
                .HasColumnName(nameof(TemplateOption.FullKey))
                .HasMaxLength(TemplateOptionConsts.MaxFullKeyLength);
            b.Property(x => x.DefaultValue)
                .HasColumnName(nameof(TemplateOption.DefaultValue))
                .HasMaxLength(TemplateOptionConsts.MaxDefaultValueLength);
            b.Property(x => x.Choices)
                .HasColumnName(nameof(TemplateOption.Choices))
                .HasMaxLength(TemplateOptionConsts.MaxChoicesLength);
            b.Property(x => x.Description)
                .HasColumnName(nameof(TemplateOption.Description))
                .HasMaxLength(TemplateOptionConsts.MaxDescriptionLength);

            b.HasIndex(x => x.TemplateId);
        });

        builder.Entity<Project>(b =>
        {
            b.ToTable(AbpProjectManagementDbProperties.DbTablePrefix + "Projects", AbpProjectManagementDbProperties.DbSchema);

            b.ConfigureByConvention();

            b.Property(x => x.Name)
                .HasColumnName(nameof(Project.Name))
                .HasMaxLength(ProjectConsts.MaxNameLength)
                .IsRequired();
            b.Property(x => x.Version)
                .HasColumnName(nameof(Project.Version))
                .HasMaxLength(ProjectConsts.MaxVersionLength)
                .IsRequired();
            b.Property(x => x.TemplateName)
                .HasColumnName(nameof(Project.TemplateName))
                .HasMaxLength(TemplateConsts.MaxNameLength)
                .IsRequired();
            b.Property(x => x.TemplateDisplayName)
                .HasColumnName(nameof(Project.TemplateDisplayName))
                .HasMaxLength(TemplateConsts.MaxDisplayNameLength)
                .IsRequired();
            b.Property(x => x.BuildError)
                .HasColumnName(nameof(Project.BuildError));
            b.Property(x => x.PackageIconUrl)
                .HasColumnName(nameof(Project.PackageIconUrl))
                .HasMaxLength(ProjectConsts.MaxPackageIconUrlLength);
            b.Property(x => x.PackageProjectUrl)
                .HasColumnName(nameof(Project.PackageProjectUrl))
                .HasMaxLength(ProjectConsts.MaxPackageProjectUrlLength);
            b.Property(x => x.PackageLicenseExpression)
                .HasColumnName(nameof(Project.PackageLicenseExpression))
                .HasMaxLength(ProjectConsts.MaxPackageLicenseExpressionLength);
            b.Property(x => x.RepositoryUrl)
                .HasColumnName(nameof(Project.RepositoryUrl))
                .HasMaxLength(ProjectConsts.MaxRepositoryUrlLength);

            b.HasIndex(x => new { x.TenantId, x.Name })
                .HasDatabaseName("IX_ProjectManagement_Projects_TenantId_Name")
                .IsUnique();
            b.HasIndex(x => x.TemplateId);

            b.HasMany(x => x.Options)
                .WithOne()
                .HasForeignKey(x => x.ProjectId)
                .OnDelete(DeleteBehavior.Cascade);

            b.Navigation(x => x.Options).AutoInclude();
        });

        builder.Entity<ProjectOption>(b =>
        {
            b.ToTable(AbpProjectManagementDbProperties.DbTablePrefix + "ProjectOptions", AbpProjectManagementDbProperties.DbSchema);

            b.ConfigureByConvention();

            b.Property(x => x.Key)
                .HasColumnName(nameof(ProjectOption.Key))
                .HasMaxLength(ProjectOptionConsts.MaxKeyLength)
                .IsRequired();
            b.Property(x => x.Value)
                .HasColumnName(nameof(ProjectOption.Value))
                .HasMaxLength(ProjectOptionConsts.MaxValueLength);

            b.HasIndex(x => x.ProjectId);
        });

        builder.Entity<ProductBuildLog>(b =>
        {
            b.ToTable(AbpProjectManagementDbProperties.DbTablePrefix + "ProductBuildLogs", AbpProjectManagementDbProperties.DbSchema);

            b.ConfigureByConvention();

            b.Property(x => x.Message)
                .HasColumnName(nameof(ProductBuildLog.Message))
                .IsRequired();

            b.HasIndex(x => x.ProjectId);

            b.HasOne<Project>()
                .WithMany()
                .HasForeignKey(x => x.ProjectId)
                .OnDelete(DeleteBehavior.Cascade);
        });
    }
}
