using LINGYUN.Abp.Calendar;
using System;
using Volo.Abp;
using Volo.Abp.Domain.Entities;
using Volo.Abp.MultiTenancy;

namespace LINGYUN.Abp.CalendarManagement;

/// <summary>
/// 工作日历特殊日期
/// </summary>
public class WorkdayCalendarSpecialDate : Entity<Guid>, IMultiTenant
{
    /// <summary>
    /// 租户标识
    /// </summary>
    public Guid? TenantId { get; protected set; }
    /// <summary>
    /// 工作日历标识
    /// </summary>
    public Guid CalendarId { get; protected set; }
    /// <summary>
    /// 日期
    /// </summary>
    public DateOnly Date { get; protected set; }
    /// <summary>
    /// 特殊日期类型
    /// </summary>
    public SpecialDateType Type { get; protected set; }
    /// <summary>
    /// 描述
    /// </summary>
    public string? Description { get; protected set; }

    protected WorkdayCalendarSpecialDate()
    {
    }

    public WorkdayCalendarSpecialDate(
        Guid id,
        Guid calendarId,
        DateOnly date,
        SpecialDateType type,
        string? description = null,
        Guid? tenantId = null)
        : base(id)
    {
        TenantId = tenantId;
        CalendarId = calendarId;
        Date = date;
        Type = type;
        SetDescription(description);
    }

    public virtual void Update(
        DateOnly date,
        SpecialDateType type,
        string? description)
    {
        Date = date;
        Type = type;
        SetDescription(description);
    }

    public virtual void SetDescription(string? description)
    {
        Description = Check.Length(description, nameof(description), WorkdayCalendarSpecialDateConsts.MaxDescriptionLength);
    }
}
