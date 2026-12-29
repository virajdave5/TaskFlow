
using Microsoft.EntityFrameworkCore;
using taskflow_api.Data;

namespace taskflow_api.Services;

public class CompletedTaskCleanupService : BackgroundService
{
    private readonly IServiceScopeFactory _scopeFactory;
    private readonly ILogger<CompletedTaskCleanupService> _logger;

    public CompletedTaskCleanupService(
        IServiceScopeFactory scopeFactory,
        ILogger<CompletedTaskCleanupService> logger)
    {
        _scopeFactory = scopeFactory;
        _logger = logger;
    }

    protected override async Task ExecuteAsync(
        CancellationToken stoppingToken)
    {
        while (!stoppingToken.IsCancellationRequested)
        {
            try
            {
                using var scope = _scopeFactory.CreateScope();

                var context = scope.ServiceProvider
                    .GetRequiredService<AppDbContext>();

                var cutoffDate = DateTime.UtcNow.AddDays(-30);

                var expiredTasks = await context.Tasks
                    .Where(t => t.IsCompleted &&
                                t.ProjectId == null &&
                                t.CompletedAt != null &&
                                t.CompletedAt <= cutoffDate)
                    .ToListAsync(stoppingToken);

                if (expiredTasks.Count > 0)
                {
                    context.Tasks.RemoveRange(expiredTasks);
                    await context.SaveChangesAsync(stoppingToken);

                    _logger.LogInformation(
                        "Deleted {Count} expired completed tasks.",
                        expiredTasks.Count);
                }
            }
            catch (Exception ex)
            {
                _logger.LogError(ex,
                    "Error while cleaning up completed tasks.");
            }

            await Task.Delay(TimeSpan.FromHours(24), stoppingToken);
        }
    }
}
