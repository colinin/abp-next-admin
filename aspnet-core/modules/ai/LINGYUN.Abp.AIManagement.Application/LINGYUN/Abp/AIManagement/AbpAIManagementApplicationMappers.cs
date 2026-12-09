using LINGYUN.Abp.AIManagement.Chats;
using LINGYUN.Abp.AIManagement.Chats.Dtos;
using LINGYUN.Abp.AIManagement.Tokens;
using LINGYUN.Abp.AIManagement.Tools;
using LINGYUN.Abp.AIManagement.Tools.Dtos;
using LINGYUN.Abp.AIManagement.Workspaces;
using LINGYUN.Abp.AIManagement.Workspaces.Dtos;
using Riok.Mapperly.Abstractions;
using System;
using Volo.Abp.Data;
using Volo.Abp.Mapperly;
using Volo.Abp.ObjectExtending;

namespace LINGYUN.Abp.AIManagement;

[Mapper(RequiredMappingStrategy = RequiredMappingStrategy.Target)]
[MapExtraProperties(DefinitionChecks = MappingPropertyDefinitionChecks.None)]
public partial class WorkspaceDefinitionRecordToWorkspaceDefinitionRecordDtoMapper : MapperBase<WorkspaceDefinitionRecord, WorkspaceDefinitionRecordDto>
{
    [MapPropertyFromSource(nameof(WorkspaceDefinitionRecordDto.Tools), Use = nameof(ConvertTools))]
    [MapperIgnoreTarget(nameof(WorkspaceDefinitionRecordDto.IsStatic))]
    public override partial WorkspaceDefinitionRecordDto Map(WorkspaceDefinitionRecord source);

    [MapPropertyFromSource(nameof(WorkspaceDefinitionRecordDto.Tools), Use = nameof(ConvertTools))]
    [MapperIgnoreTarget(nameof(WorkspaceDefinitionRecordDto.IsStatic))]
    public override partial void Map(WorkspaceDefinitionRecord source, WorkspaceDefinitionRecordDto destination);

    [UserMapping(Default = false)]
    private static string[] ConvertTools(WorkspaceDefinitionRecord record)
    {
        return !record.Tools.IsNullOrWhiteSpace() ? record.Tools.Split(",") : [];
    }

    public override void AfterMap(WorkspaceDefinitionRecord source, WorkspaceDefinitionRecordDto destination)
    {
        destination.IsStatic = source.GetProperty(nameof(WorkspaceDefinitionRecordDto.IsStatic), true);
    }
}

[Mapper(RequiredMappingStrategy = RequiredMappingStrategy.Target)]
[MapExtraProperties(DefinitionChecks = MappingPropertyDefinitionChecks.None)]
public partial class TextChatMessageRecordToTextChatMessageDtoMapper : MapperBase<TextChatMessageRecord, TextChatMessageDto>
{
    [MapPropertyFromSource(nameof(TextChatMessageDto.Role), Use = nameof(ConvertChatRole))]
    public override partial TextChatMessageDto Map(TextChatMessageRecord source);

    [MapPropertyFromSource(nameof(TextChatMessageDto.Role), Use = nameof(ConvertChatRole))]
    public override partial void Map(TextChatMessageRecord source, TextChatMessageDto destination);

    [UserMapping(Default = false)]
    private static string ConvertChatRole(TextChatMessageRecord record)
    {
        return record.Role.Value;
    }
}

[Mapper(RequiredMappingStrategy = RequiredMappingStrategy.Target)]
[MapExtraProperties(DefinitionChecks = MappingPropertyDefinitionChecks.None)]
public partial class AIToolDefinitionRecordToAIToolDefinitionRecordDtoMapper : MapperBase<AIToolDefinitionRecord, AIToolDefinitionRecordDto>
{
    [MapperIgnoreTarget(nameof(AIToolDefinitionRecordDto.IsStatic))]
    public override partial AIToolDefinitionRecordDto Map(AIToolDefinitionRecord source);

    [MapperIgnoreTarget(nameof(AIToolDefinitionRecordDto.IsStatic))]
    public override partial void Map(AIToolDefinitionRecord source, AIToolDefinitionRecordDto destination);

    public override void AfterMap(AIToolDefinitionRecord source, AIToolDefinitionRecordDto destination)
    {
        destination.IsStatic = source.GetProperty(nameof(AIToolDefinitionRecordDto.IsStatic), true);
    }
}

[Mapper(RequiredMappingStrategy = RequiredMappingStrategy.Target)]
public partial class ConversationTokenUsageToConversationTokenUsageDtoMapper : MapperBase<ConversationTokenUsage, ConversationTokenUsageDto>
{
    public override partial ConversationTokenUsageDto Map(ConversationTokenUsage source);

    public override partial void Map(ConversationTokenUsage source, ConversationTokenUsageDto destination);
}
