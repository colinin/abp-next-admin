using System;
using System.Linq;
using System.Threading.Tasks;
using LINGYUN.Abp.Calendar;
using Volo.Abp.DependencyInjection;

namespace LINGYUN.Abp.CalendarManagement;

/// <summary>
/// 基于数据库的工作日历存储
/// </summary>
[Dependency(ReplaceServices = true)]
[ExposeServices(typeof(IWorkdayCalendarStore), typeof(WorkdayCalendarStore))]
public class WorkdayCalendarStore : IWorkdayCalendarStore, ITransientDependency
{
    protected IWorkdayCalendarRepository CalendarRepository { get; }

    public WorkdayCalendarStore(IWorkdayCalendarRepository calendarRepository)
    {
        CalendarRepository = calendarRepository;
    }

    public async virtual Task<WorkdayCalendarInfo?> FindDefaultCalendarAsync()
    {
        var calendar = await CalendarRepository.FindDefaultAsync();
        if (calendar == null)
        {
            return null;
        }

        var workTimes = calendar.GetWorkTimes();

        return new WorkdayCalendarInfo
        {
            Name = calendar.Name,
            IsDefault = calendar.IsDefault,
            Workdays = calendar.Workdays.ToArray(),
            WorkTimes = workTimes.Count == 0 ? null : workTimes.ToArray(),
            EnableWorkTimeRestriction = calendar.EnableWorkTimeRestriction,
            SpecialDates = calendar.SpecialDates
                .Select(x => new SpecialDateInfo
                {
                    Date = x.Date,
                    Type = x.Type,
                    Description = x.Description
                })
                .ToArray()
        };
    }

    public async virtual Task<SpecialDateInfo?> FindSpecialDateAsync(DateOnly date)
    {
        var specialDate = await CalendarRepository.FindSpecialDateAsync(date);
        if (specialDate == null)
        {
            return null;
        }

        return new SpecialDateInfo
        {
            Date = specialDate.Date,
            Type = specialDate.Type,
            Description = specialDate.Description
        };
    }
}
