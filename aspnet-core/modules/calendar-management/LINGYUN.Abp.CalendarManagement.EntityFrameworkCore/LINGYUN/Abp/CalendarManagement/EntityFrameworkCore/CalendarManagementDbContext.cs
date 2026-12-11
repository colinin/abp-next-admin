using Microsoft.EntityFrameworkCore;
using Volo.Abp.Data;
using Volo.Abp.EntityFrameworkCore;

namespace LINGYUN.Abp.CalendarManagement.EntityFrameworkCore;

[ConnectionStringName(CalendarManagementDbProperties.ConnectionStringName)]
public class CalendarManagementDbContext : AbpDbContext<CalendarManagementDbContext>, ICalendarManagementDbContext
{
    public DbSet<WorkdayCalendar> WorkdayCalendars { get; set; }

    public DbSet<WorkdayCalendarSpecialDate> WorkdayCalendarSpecialDates { get; set; }

    public CalendarManagementDbContext(DbContextOptions<CalendarManagementDbContext> options)
        : base(options)
    {
    }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.ConfigureCalendarManagement();
    }
}
