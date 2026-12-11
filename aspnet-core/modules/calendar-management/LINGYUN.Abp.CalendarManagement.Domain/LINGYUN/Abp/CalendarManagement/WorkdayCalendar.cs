using LINGYUN.Abp.Calendar;
using System;
using System.Collections.Generic;
using System.Collections.ObjectModel;
using System.Globalization;
using System.Linq;
using Volo.Abp;
using Volo.Abp.Domain.Entities.Auditing;
using Volo.Abp.MultiTenancy;

namespace LINGYUN.Abp.CalendarManagement;

/// <summary>
/// 工作日历
/// </summary>
public class WorkdayCalendar : FullAuditedAggregateRoot<Guid>, IMultiTenant
{
    /// <summary>
    /// 租户标识
    /// </summary>
    public Guid? TenantId { get; protected set; }
    /// <summary>
    /// 日历名称
    /// </summary>
    public string Name { get; private set; } = default!;
    /// <summary>
    /// 是否默认日历
    /// </summary>
    public bool IsDefault { get; private set; }
    /// <summary>
    /// 是否启用工作时间限制
    /// </summary>
    public bool EnableWorkTimeRestriction { get; private set; }
    /// <summary>
    /// 工作日
    /// </summary>
    public List<DayOfWeek> Workdays { get; private set; }
    /// <summary>
    /// 工作时间
    /// 格式: 08:00:00-12:00:00;13:00:00-17:00:00
    /// </summary>
    public string? WorkTimes { get; private set; }
    /// <summary>
    /// 特殊日期
    /// </summary>
    public virtual ICollection<WorkdayCalendarSpecialDate> SpecialDates { get; private set; }

    protected WorkdayCalendar()
    {
        Workdays = new List<DayOfWeek>();
        SpecialDates = new Collection<WorkdayCalendarSpecialDate>();
    }

    public WorkdayCalendar(
        Guid id,
        string name,
        bool isDefault,
        bool enableWorkTimeRestriction,
        IEnumerable<DayOfWeek> workdays,
        IEnumerable<WorkTimeRange>? workTimes = null)
        : base(id)
    {
        Workdays = new List<DayOfWeek>();
        SpecialDates = new Collection<WorkdayCalendarSpecialDate>();

        SetName(name);
        SetDefault(isDefault);
        SetWorkTimeRestriction(enableWorkTimeRestriction);
        SetWorkdays(workdays);
        SetWorkTimes(workTimes);
    }

    public virtual void SetName(string name)
    {
        Name = Check.NotNullOrWhiteSpace(name, nameof(name), WorkdayCalendarConsts.MaxNameLength);
    }

    public virtual void SetDefault(bool isDefault)
    {
        IsDefault = isDefault;
    }

    public virtual void SetWorkTimeRestriction(bool enableWorkTimeRestriction)
    {
        EnableWorkTimeRestriction = enableWorkTimeRestriction;
    }

    public virtual void SetWorkdays(IEnumerable<DayOfWeek> workdays)
    {
        Check.NotNull(workdays, nameof(workdays));

        Workdays = workdays
            .Distinct()
            .OrderBy(x => x)
            .ToList();
    }

    public virtual void SetWorkTimes(IEnumerable<WorkTimeRange>? workTimes)
    {
        if (workTimes == null)
        {
            WorkTimes = null;
            return;
        }

        var ranges = workTimes
            .Select(x => new WorkTimeRange(x.StartTime, x.EndTime))
            .ToList();

        foreach (var workTime in ranges)
        {
            if (workTime.StartTime >= workTime.EndTime)
            {
                throw new BusinessException(CalendarManagementErrorCodes.Calendar.InvalidWorkTimeRange)
                    .WithData("StartTime", workTime.StartTime)
                    .WithData("EndTime", workTime.EndTime);
            }
        }

        WorkTimes = ranges.Count == 0
            ? null
            : string.Join(
                ";",
                ranges.Select(x =>
                    $"{x.StartTime.ToString(@"hh\:mm\:ss", CultureInfo.InvariantCulture)}-{x.EndTime.ToString(@"hh\:mm\:ss", CultureInfo.InvariantCulture)}"));
    }

    public virtual List<WorkTimeRange> GetWorkTimes()
    {
        var workTimes = new List<WorkTimeRange>();
        if (WorkTimes.IsNullOrWhiteSpace())
        {
            return workTimes;
        }

        foreach (var workTime in WorkTimes.Split(';', StringSplitOptions.RemoveEmptyEntries))
        {
            var timeRange = workTime.Split('-', StringSplitOptions.RemoveEmptyEntries);
            if (timeRange.Length != 2)
            {
                continue;
            }

            if (TimeSpan.TryParse(timeRange[0], CultureInfo.InvariantCulture, out var startTime) &&
                TimeSpan.TryParse(timeRange[1], CultureInfo.InvariantCulture, out var endTime))
            {
                workTimes.Add(new WorkTimeRange(startTime, endTime));
            }
        }

        return workTimes;
    }

    public virtual WorkdayCalendarSpecialDate AddSpecialDate(
        Guid id,
        DateOnly date,
        SpecialDateType type,
        string? description = null)
    {
        if (SpecialDates.Any(x => x.Date == date))
        {
            throw new BusinessException(CalendarManagementErrorCodes.Calendar.SpecialDateAlreadyExists)
                .WithData("Date", date);
        }

        var specialDate = new WorkdayCalendarSpecialDate(id, Id, date, type, description, TenantId);
        SpecialDates.Add(specialDate);

        return specialDate;
    }

    public virtual void RemoveSpecialDate(Guid id)
    {
        var specialDate = SpecialDates.FirstOrDefault(x => x.Id == id);
        if (specialDate != null)
        {
            SpecialDates.Remove(specialDate);
        }
    }

    public virtual void ClearSpecialDates()
    {
        SpecialDates.Clear();
    }
}
