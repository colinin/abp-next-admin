using LINGYUN.Abp.ProjectManagement.Permissions;
using LINGYUN.Abp.ProjectManagement.Templates;
using Microsoft.AspNetCore.Authorization;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Volo.Abp.Application.Dtos;
using Volo.Abp.Authorization;

namespace LINGYUN.Abp.ProjectManagement.Templates;

[Authorize]
public class TemplateAppService : AbpProjectManagementAppServiceBase, ITemplateAppService
{
    protected ITemplateRepository TemplateRepository { get; }

    protected TemplateManager TemplateManager { get; }

    public TemplateAppService(
        ITemplateRepository templateRepository,
        TemplateManager templateManager)
    {
        TemplateRepository = templateRepository;
        TemplateManager = templateManager;
    }

    public async virtual Task<TemplateDto> GetAsync(Guid id)
    {
        await CheckReadPolicyAsync();

        var template = await TemplateRepository.GetAsync(id, includeDetails: true);

        return ObjectToDto(template);
    }

    public async virtual Task<PagedResultDto<TemplateDto>> GetListAsync(GetTemplatePagedListInput input)
    {
        await CheckReadPolicyAsync();
        var totalCount = await TemplateRepository.GetCountAsync(
            input.Filter,
            input.Enabled);

        var templates = await TemplateRepository.GetListAsync(
            input.Filter,
            input.Enabled,
            input.Sorting,
            input.MaxResultCount,
            input.SkipCount);

        return new PagedResultDto<TemplateDto>(
            totalCount,
            templates.Select(ObjectToDto).ToList());
    }

    [Authorize(AbpProjectManagementPermissions.Templates.Create)]
    public async virtual Task<TemplateDto> CreateAsync(TemplateCreateDto input)
    {
        var template = new Template(
            GuidGenerator.Create(),
            input.Name,
            input.DisplayName,
            input.Description,
            input.Icon,
            input.Version,
            input.Enabled,
            input.Sort);

        ApplyOptions(template, input.Options);

        template = await TemplateManager.CreateAsync(template);

        return ObjectToDto(template);
    }

    [Authorize(AbpProjectManagementPermissions.Templates.Update)]
    public async virtual Task<TemplateDto> UpdateAsync(Guid id, TemplateUpdateDto input)
    {
        var template = await TemplateRepository.GetAsync(id, includeDetails: true);

        if (!template.Name.Equals(input.Name, StringComparison.OrdinalIgnoreCase))
        {
            await TemplateManager.CheckNameAsync(template.Id, input.Name);
            template.SetName(input.Name);
        }

        template.SetDisplayName(input.DisplayName);
        template.SetDescription(input.Description);
        template.SetIcon(input.Icon);
        template.SetVersion(input.Version);
        template.SetEnabled(input.Enabled);
        template.SetSort(input.Sort);

        ApplyOptions(template, input.Options);

        template = await TemplateManager.UpdateAsync(template);

        return ObjectToDto(template);
    }

    [Authorize(AbpProjectManagementPermissions.Templates.Delete)]
    public async virtual Task DeleteAsync(Guid id)
    {
        var template = await TemplateRepository.GetAsync(id);

        await TemplateManager.DeleteAsync(template);
    }

    /// <summary>
    /// 模板查询允许拥有项目权限的用户访问, 以便在创建项目时选择模板
    /// </summary>
    protected async virtual Task CheckReadPolicyAsync()
    {
        if (!await AuthorizationService.IsGrantedAnyAsync(
                AbpProjectManagementPermissions.Templates.Default,
                AbpProjectManagementPermissions.Projects.Default))
        {
            throw new AbpAuthorizationException();
        }
    }

    /// <summary>
    /// 同步模板参数
    /// </summary>
    protected virtual void ApplyOptions(
        Template template,
        TemplateOptionCreateOrUpdateDto[] options)
    {
        var inputKeys = new HashSet<string>(StringComparer.OrdinalIgnoreCase);

        foreach (var option in options ?? Array.Empty<TemplateOptionCreateOrUpdateDto>())
        {
            inputKeys.Add(option.Key);

            var existing = template.FindOption(option.Key);
            if (existing != null)
            {
                existing.Update(
                    option.Key,
                    option.FullKey,
                    option.Optional,
                    option.Type,
                    option.DefaultValue,
                    option.Choices,
                    option.Description,
                    option.Sort);
            }
            else
            {
                template.AddOption(
                    GuidGenerator.Create(),
                    option.Key,
                    option.FullKey,
                    option.Optional,
                    option.Type,
                    option.DefaultValue,
                    option.Choices,
                    option.Description,
                    option.Sort);
            }
        }

        foreach (var option in template.Options.ToList())
        {
            if (!inputKeys.Contains(option.Key))
            {
                template.RemoveOption(option.Id);
            }
        }
    }

    protected virtual TemplateDto ObjectToDto(Template template)
    {
        var dto = new TemplateDto
        {
            Id = template.Id,
            Name = template.Name,
            DisplayName = template.DisplayName,
            Description = template.Description,
            Icon = template.Icon,
            Version = template.Version,
            Enabled = template.Enabled,
            Sort = template.Sort,
            ConcurrencyStamp = template.ConcurrencyStamp,
            CreationTime = template.CreationTime,
            CreatorId = template.CreatorId,
            LastModificationTime = template.LastModificationTime,
            LastModifierId = template.LastModifierId,
            Options = template.Options
                .OrderBy(x => x.Sort)
                .ThenBy(x => x.Key, StringComparer.OrdinalIgnoreCase)
                .Select(ObjectToDto)
                .ToArray(),
        };

        return dto;
    }

    protected virtual TemplateOptionDto ObjectToDto(TemplateOption option)
    {
        return new TemplateOptionDto
        {
            Id = option.Id,
            Key = option.Key,
            FullKey = option.FullKey,
            Optional = option.Optional,
            Type = option.Type,
            DefaultValue = option.DefaultValue,
            Choices = option.Choices,
            Description = option.Description,
            Sort = option.Sort,
        };
    }
}
