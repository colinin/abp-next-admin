using System;
using System.ComponentModel;
using System.ComponentModel.DataAnnotations;
using Volo.Abp.Validation;

namespace LINGYUN.Abp.CalendarManagement;

public class CreateUpdateWorkdayCalendarDto
{
    [Required]
    [DynamicStringLength(typeof(CalendarManagementConsts), nameof(CalendarManagementConsts.MaxNameLength))]
    [DisplayName("Name")]
    public string Name { get; set; } = default!;

    [DisplayName("IsDefault")]
    public bool IsDefault { get; set; }

    [DisplayName("EnableWorkTimeRestriction")]
    public bool EnableWorkTimeRestriction { get; set; }

    [DisplayName("Workdays")]
    public DayOfWeek[] Workdays { get; set; } = [];

    [DisplayName("WorkTimes")]
    public WorkTimeRangeDto[] WorkTimes { get; set; } = [];

    [DisplayName("SpecialDates")]
    public SpecialDateDto[] SpecialDates { get; set; } = [];
}
