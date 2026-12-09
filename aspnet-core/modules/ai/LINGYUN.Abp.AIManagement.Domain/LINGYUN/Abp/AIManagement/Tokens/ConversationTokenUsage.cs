using System;

namespace LINGYUN.Abp.AIManagement.Tokens;

public class ConversationTokenUsage
{
    public Guid? ConversationId { get; set; }
    public long? InputTokenCount { get; set; }
    public long? OutputTokenCount { get; set; }
    public long? TotalTokenCount { get; set; }
    public long? CachedInputTokenCount { get; set; }
    public long? ReasoningTokenCount { get; set; }
}
