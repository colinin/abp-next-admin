using System.Threading.Tasks;
using Volo.Abp;
using Volo.Abp.Domain.Services;

namespace LINGYUN.Abp.ProjectManagement.Templates;

/// <summary>
/// 模板领域服务
/// </summary>
public class TemplateManager : DomainService
{
    protected ITemplateRepository TemplateRepository { get; }

    public TemplateManager(ITemplateRepository templateRepository)
    {
        TemplateRepository = templateRepository;
    }

    public async virtual Task<Template> CreateAsync(Template template)
    {
        await CheckNameAsync(template.Name);

        return await TemplateRepository.InsertAsync(template);
    }

    public async virtual Task<Template> ChangeNameAsync(Template template, string newName)
    {
        if (!template.Name.Equals(newName, System.StringComparison.OrdinalIgnoreCase))
        {
            await CheckNameAsync(newName, template.Id);
        }

        template.SetName(newName);

        return await TemplateRepository.UpdateAsync(template);
    }

    public async virtual Task<Template> UpdateAsync(Template template)
    {
        return await TemplateRepository.UpdateAsync(template);
    }

    public async virtual Task DeleteAsync(Template template)
    {
        await TemplateRepository.DeleteAsync(template);
    }

    /// <summary>
    /// 检查模板名称是否已被使用
    /// </summary>
    public async virtual Task CheckNameAsync(System.Guid? excludedId, string name)
    {
        if (await TemplateRepository.CheckNameAsync(name, excludedId))
        {
            throw new BusinessException(AbpProjectManagementErrorCodes.Template.NameAlreadyExists)
                .WithData("Name", name);
        }
    }

    protected async virtual Task CheckNameAsync(string name, System.Guid? excludedId = null)
    {
        await CheckNameAsync(excludedId, name);
    }
}
