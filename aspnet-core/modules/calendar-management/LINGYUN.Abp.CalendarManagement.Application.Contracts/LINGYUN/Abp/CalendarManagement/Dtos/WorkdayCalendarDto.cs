using System;
using Volo.Abp.Application.Dtos;

namespace LINGYUN.Abp.CalendarManagement;

public class WorkdayCalendarDto : EntityDto<Guid>
{
    public string Name { get; set; } = default!;

    public bool IsDefault { get; set; }

    public bool EnableWorkTimeRestriction { get; set; }

    public DayOfWeek[] Workdays { get; set; } = [];

    public WorkTimeRangeDto[] WorkTimes { get; set; } = [];

    public SpecialDateDto[] SpecialDates { get; set; } = [];

    public DateTime CreationTime { get; set; }

    public DateTime? LastModificationTime { get; set; }
}
