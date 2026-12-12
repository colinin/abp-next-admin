using LINGYUN.Abp.OperationRateLimitingManagement;
using Microsoft.EntityFrameworkCore;
using System.Collections.Generic;
using Volo.Abp;
using Volo.Abp.EntityFrameworkCore.Modeling;
using Volo.Abp.EntityFrameworkCore.ValueComparers;
using Volo.Abp.EntityFrameworkCore.ValueConverters;

namespace LINGYUN.Abp.OperationRateLimitingManagement.EntityFrameworkCore;

public static class OperationRateLimitingManagementDbContextModelCreatingExtensions
{
    public static void ConfigureOperationRateLimitingManagement(this ModelBuilder builder)
    {
        Check.NotNull(builder, nameof(builder));

        builder.Entity<OperationRateLimitingPolicyRecord>(b =>
        {
            b.ToTable(
                OperationRateLimitingManagementDbProperties.DbTablePrefix + "Policies",
                OperationRateLimitingManagementDbProperties.DbSchema);

            b.Property(p => p.Name)
                .HasMaxLength(OperationRateLimitingPolicyConsts.MaxNameLength)
                .IsRequired();

            b.Property(p => p.DisplayName)
                .HasMaxLength(OperationRateLimitingPolicyConsts.MaxDisplayNameLength);

            b.Property(p => p.ErrorCode)
                .HasMaxLength(OperationRateLimitingPolicyConsts.MaxErrorCodeLength);

            b.HasMany(p => p.Rules)
                .WithOne()
                .HasForeignKey(r => r.PolicyId)
                .OnDelete(DeleteBehavior.Cascade);

            b.HasIndex(p => new { p.TenantId, p.Name })
                .HasDatabaseName("IX_OperationRateLimiting_Policy_Tenant_Name")
                // The entity is not IMultiTenant, but TenantId is nullable. Avoid provider
                // generated filters so host policies are also covered by the unique index.
                .HasFilter(null)
                .IsUnique();

            b.ConfigureByConvention();
        });

        builder.Entity<OperationRateLimitingRuleRecord>(b =>
        {
            b.ToTable(
                OperationRateLimitingManagementDbProperties.DbTablePrefix + "Rules",
                OperationRateLimitingManagementDbProperties.DbSchema);

            b.Property(r => r.Name)
                .HasMaxLength(OperationRateLimitingPolicyConsts.MaxRuleNameLength)
                .IsRequired();

            b.Property(r => r.Algorithm)
                .HasMaxLength(OperationRateLimitingPolicyConsts.MaxAlgorithmLength)
                .IsRequired();

            b.Property(r => r.PartitionResolverName)
                .HasMaxLength(OperationRateLimitingPolicyConsts.MaxPartitionResolverNameLength);

            b.Property(r => r.ErrorCode)
                .HasMaxLength(OperationRateLimitingPolicyConsts.MaxErrorCodeLength);

            b.Property(r => r.Properties)
                .HasConversion(new AbpJsonValueConverter<Dictionary<string, string>>())
                .Metadata.SetValueComparer(
                    new AbpJsonValueComparer<Dictionary<string, string>>());

            b.HasIndex(r => new { r.PolicyId, r.Name })
                .HasDatabaseName("IX_OperationRateLimiting_Rule_Policy_Name");

            b.ConfigureByConvention();
        });

        builder.TryConfigureObjectExtensions<OperationRateLimitingManagementDbContext>();
    }
}
