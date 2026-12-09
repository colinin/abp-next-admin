using LINGYUN.Abp.AI.Models;
using LINGYUN.Abp.AIManagement.Chats.Dtos;
using LINGYUN.Abp.AIManagement.Localization;
using LINGYUN.Abp.AIManagement.Permissions;
using LINGYUN.Abp.AIManagement.Tokens;
using Microsoft.AspNetCore.Authorization;
using Microsoft.Extensions.Options;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Volo.Abp.Application.Dtos;
using Volo.Abp.Application.Services;
using Volo.Abp.Domain.Repositories;
using Volo.Abp.Specifications;

namespace LINGYUN.Abp.AIManagement.Chats;

[Authorize(AIManagementPermissionNames.Conversation.Default)]
public class ConversationAppService :
    CrudAppService<
        ConversationRecord,
        ConversationDto,
        Guid,
        ConversationGetListInput,
        ConversationCreateDto,
        ConversationUpdateDto>,
    IConversationAppService
{
    private readonly ITextChatMessageRecordRepository _textChatMessageRepository;
    private readonly ITokenUsageRecordRepository _tokenUsageRecordRepository;
    private readonly ConversationCleanupOptions _cleanupOptions;
    public ConversationAppService(
        ITextChatMessageRecordRepository textChatMessageRepository,
        ITokenUsageRecordRepository tokenUsageRecordRepository,
        IRepository<ConversationRecord, Guid> repository,
        IOptions<ConversationCleanupOptions> cleanupOptions) 
        : base(repository)
    {
        _textChatMessageRepository = textChatMessageRepository;
        _tokenUsageRecordRepository = tokenUsageRecordRepository;
        _cleanupOptions = cleanupOptions.Value;

        LocalizationResource = typeof(AIManagementResource);
        ObjectMapperContext = typeof(AbpAIManagementApplicationModule);

        CreatePolicyName = AIManagementPermissionNames.Conversation.Create;
        UpdatePolicyName = AIManagementPermissionNames.Conversation.Update;
        DeletePolicyName = AIManagementPermissionNames.Conversation.Delete;
        GetListPolicyName = AIManagementPermissionNames.Conversation.Default;
        GetPolicyName = AIManagementPermissionNames.Conversation.Default;
    }

    public async virtual Task<ListResultDto<TextChatMessageDto>> GetChatMessagesAsync(Guid id)
    {
        var specification = new ExpressionSpecification<TextChatMessageRecord>(
            x => x.ConversationId == id);

        var totalCount = await _textChatMessageRepository.GetCountAsync(specification);
        var textChatMessages = await _textChatMessageRepository.GetListAsync(specification,
            maxResultCount: totalCount);

        return new ListResultDto<TextChatMessageDto>(
            ObjectMapper.Map<List<TextChatMessageRecord>, List<TextChatMessageDto>>(textChatMessages));
    }

    public async virtual Task<ConversationTokenUsageDto> GetTokenUsageAsync(Guid id)
    {
        var tokenUsage = await _tokenUsageRecordRepository.GetConversationTokenUsageAsync(id);

        return ObjectMapper.Map<ConversationTokenUsage, ConversationTokenUsageDto>(tokenUsage);
    }

    protected async override Task<IQueryable<ConversationRecord>> CreateFilteredQueryAsync(ConversationGetListInput input)
    {
        var queryable = await base.CreateFilteredQueryAsync(input);

        return queryable
            .Where(x => x.CreatorId == CurrentUser.Id)
            .WhereIf(!input.Filter.IsNullOrWhiteSpace(), x => x.Name.Contains(input.Filter!));
    }

    protected override ConversationRecord MapToEntity(ConversationCreateDto createInput)
    {
        var createdAt = Clock.Now;
        var expiredTime = createdAt.Add(_cleanupOptions.ExpiredTime);
        var conversationName = createInput.Name ?? L["NewConversation"];
        return new ConversationRecord(
            GuidGenerator.Create(),
            conversationName,
            createInput.Workspace,
            createdAt,
            expiredTime,
            CurrentTenant.Id);
    }

    protected override void MapToEntity(ConversationUpdateDto updateInput, ConversationRecord entity)
    {
        if (!string.Equals(entity.Name, updateInput.Name, StringComparison.InvariantCultureIgnoreCase))
        {
            entity.SetName(updateInput.Name);
        }

        entity.ChangeTime(Clock.Now);
    }

    protected override ConversationDto MapToGetOutputDto(ConversationRecord entity)
    {
        return new ConversationDto
        {
            Id = entity.Id,
            CreatedAt = entity.CreatedAt,
            ExpiredAt = entity.ExpiredAt,
            CreationTime = entity.CreationTime,
            CreatorId = entity.CreatorId,
            LastModificationTime = entity.LastModificationTime,
            LastModifierId = entity.LastModifierId,
            Name = entity.Name,
            UpdateAt = entity.UpdateAt,
            Workspace = entity.Workspace,
        };
    }

    protected override ConversationDto MapToGetListOutputDto(ConversationRecord entity)
    {
        return MapToGetOutputDto(entity);
    }
}
