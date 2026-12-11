using Microsoft.EntityFrameworkCore;
using Volo.Abp.Data;
using Volo.Abp.EntityFrameworkCore;

namespace LINGYUN.Abp.CalendarManagement.EntityFrameworkCore;

[ConnectionStringName(CalendarManagementDbProperties.ConnectionStringName)]
public interface ICalendarManagementDbContext : IEfCoreDbContext
{
    DbSet<WorkdayCalendar> WorkdayCalendars { get; }

    DbSet<WorkdayCalendarSpecialDate> WorkdayCalendarSpecialDates { get; }
}
