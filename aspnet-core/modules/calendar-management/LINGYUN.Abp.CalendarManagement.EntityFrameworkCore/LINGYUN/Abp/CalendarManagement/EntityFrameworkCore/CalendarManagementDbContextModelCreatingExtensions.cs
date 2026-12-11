using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using Volo.Abp;
using Volo.Abp.EntityFrameworkCore.Modeling;
using Volo.Abp.EntityFrameworkCore.ValueComparers;
using Volo.Abp.EntityFrameworkCore.ValueConverters;

namespace LINGYUN.Abp.CalendarManagement.EntityFrameworkCore;

public static class CalendarManagementDbContextModelCreatingExtensions
{
    public static void ConfigureCalendarManagement(this ModelBuilder builder)
    {
        Check.NotNull(builder, nameof(builder));

        builder.Entity<WorkdayCalendar>(b =>
        {
            b.ToTable(CalendarManagementDbProperties.DbTablePrefix + "WorkdayCalendars", CalendarManagementDbProperties.DbSchema);

            b.Property(p => p.Name)
                .HasMaxLength(WorkdayCalendarConsts.MaxNameLength)
                .IsRequired();

            b.Property(p => p.IsDefault).IsRequired();
            b.Property(p => p.EnableWorkTimeRestriction).IsRequired();
            b.Property(p => p.Workdays)
                .HasConversion(new AbpJsonValueConverter<List<DayOfWeek>>())
                .Metadata.SetValueComparer(new AbpJsonValueComparer<List<DayOfWeek>>());

            b.Property(p => p.WorkTimes)
                .HasMaxLength(WorkdayCalendarConsts.MaxWorkTimesLength);

            b.HasMany(p => p.SpecialDates)
                .WithOne()
                .HasForeignKey(p => p.CalendarId)
                .OnDelete(DeleteBehavior.Cascade);

            b.HasIndex(p => new { p.TenantId, p.Name })
                .HasDatabaseName("IX_CalendarManagement_Calendar_Tenant_Name")
                // 取消数据库提供者(如 SqlServer)对可空列自动添加的过滤条件,
                // 保证主机(租户为空)的工作日历名称也是唯一的
                .HasFilter(null)
                .IsUnique();

            b.ConfigureByConvention();
        });

        builder.Entity<WorkdayCalendarSpecialDate>(b =>
        {
            b.ToTable(CalendarManagementDbProperties.DbTablePrefix + "WorkdayCalendarSpecialDates", CalendarManagementDbProperties.DbSchema);

            b.Property(p => p.Date).IsRequired();
            b.Property(p => p.Type).IsRequired();
            b.Property(p => p.Description)
                .HasMaxLength(WorkdayCalendarSpecialDateConsts.MaxDescriptionLength);

            b.HasIndex(p => new { p.TenantId, p.CalendarId, p.Date })
                .HasDatabaseName("IX_CalendarManagement_SpecialDate_Tenant_Calendar_Date")
                .HasFilter(null)
                .IsUnique();

            b.ConfigureByConvention();
        });

        builder.TryConfigureObjectExtensions<CalendarManagementDbContext>();
    }
}
