using LINGYUN.Abp.AIManagement.Chats.Dtos;
using System;
using System.Threading.Tasks;
using Volo.Abp.Application.Dtos;
using Volo.Abp.Application.Services;

namespace LINGYUN.Abp.AIManagement.Chats;
public interface IConversationAppService : 
    ICrudAppService<
        ConversationDto,
        Guid,
        ConversationGetListInput,
        ConversationCreateDto,
        ConversationUpdateDto>
{
    Task<ListResultDto<TextChatMessageDto>> GetChatMessagesAsync(Guid id);

    Task<ConversationTokenUsageDto> GetTokenUsageAsync(Guid id);
}
