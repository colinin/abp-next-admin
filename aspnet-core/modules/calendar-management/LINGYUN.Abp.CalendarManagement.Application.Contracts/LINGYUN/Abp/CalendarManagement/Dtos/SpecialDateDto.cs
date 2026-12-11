using System;
using LINGYUN.Abp.Calendar;

namespace LINGYUN.Abp.CalendarManagement;

public class SpecialDateDto
{
    public DateOnly Date { get; set; }

    public SpecialDateType Type { get; set; }

    public string? Description { get; set; }
}
