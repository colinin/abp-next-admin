using System;
using System.Threading;
using System.Threading.Tasks;
using Volo.Abp.Domain.Entities;

namespace LINGYUN.Abp.ProjectManagement.Projects;

public static class IProjectRepositoryExtensions
{
    public static async Task<Project> GetByNameAsync(
        this IProjectRepository repository,
        string name,
        CancellationToken cancellationToken = default)
    {
        var project = await repository.FindByNameAsync(name, cancellationToken);

        return project ??
            throw new EntityNotFoundException(typeof(Project), name);
    }
}
