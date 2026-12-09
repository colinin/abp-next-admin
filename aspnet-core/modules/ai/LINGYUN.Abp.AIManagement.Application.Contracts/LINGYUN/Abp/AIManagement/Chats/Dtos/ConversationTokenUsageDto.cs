namespace LINGYUN.Abp.AIManagement.Chats.Dtos;

public class ConversationTokenUsageDto
{
    public long? InputTokenCount { get; set; }
    public long? OutputTokenCount { get; set; }
    public long? TotalTokenCount { get; set; }
    public long? CachedInputTokenCount { get; set; }
    public long? ReasoningTokenCount { get; set; }
}
