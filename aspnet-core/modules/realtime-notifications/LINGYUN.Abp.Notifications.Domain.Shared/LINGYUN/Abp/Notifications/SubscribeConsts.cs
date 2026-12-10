namespace LINGYUN.Abp.Notifications;

public class SubscribeConsts
{
    public static int MaxNotificationNameLength { get; set; } = NotificationConsts.MaxNameLength;

    public static int MaxUserNameLength { get; set; } = 128;

    public static int MaxProviderLength { get; set; } = 50;
}
