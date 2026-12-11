using LINGYUN.Abp.Calendar;
using System;
using Volo.Abp.Validation;

namespace LINGYUN.Abp.CalendarManagement;

public class SpecialDateDto
{
    public DateOnly Date { get; set; }

    public SpecialDateType Type { get; set; }

    [DynamicStringLength(typeof(WorkdayCalendarSpecialDateConsts), nameof(WorkdayCalendarSpecialDateConsts.MaxDescriptionLength))]
    public string? Description { get; set; }
}
