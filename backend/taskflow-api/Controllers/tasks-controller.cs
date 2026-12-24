
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using taskflow_api.Data;
using taskflow_api.Dto;
using taskflow_api.Models;

namespace taskflow_api.Controllers;

[ApiController]
[Route("api/tasks")]
[Authorize]
public class TasksController : ControllerBase
{
    private readonly AppDbContext _context;

    public TasksController(AppDbContext context)
    {
        _context = context;
    }

    private Guid GetUserId()
    {
        return Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
    }

    [HttpGet]
    public async Task<IActionResult> GetTasks(
        [FromQuery] string? view = null)
    {
        Guid userId = GetUserId();

        var query = _context.Tasks
            .Where(t => t.UserId == userId);

        if (view == "today")
        {
            var today = DateTime.UtcNow.Date;
            var tomorrow = today.AddDays(1);

            query = query.Where(t =>
                t.Deadline >= today && t.Deadline < tomorrow);
        }
        else if (view == "deadline")
        {
            query = query.Where(t =>
                t.Deadline != null && !t.IsCompleted);
        }

        var tasks = await query
            .OrderBy(t => t.IsCompleted)
            .ThenBy(t => t.Deadline)
            .ToListAsync();

        return Ok(tasks);
    }

    [HttpPost]
    public async Task<IActionResult> CreateTask(TaskRequest request)
    {
        Guid userId = GetUserId();

        if (request.ProjectId.HasValue)
        {
            bool projectExists = await _context.Projects.AnyAsync(p =>
                p.Id == request.ProjectId.Value && p.UserId == userId);

            if (!projectExists)
                return BadRequest(new { message = "Invalid project." });
        }

        if (request.TaskListId.HasValue)
        {
            bool listExists = await _context.TaskLists.AnyAsync(l =>
                l.Id == request.TaskListId.Value && l.UserId == userId);

            if (!listExists)
                return BadRequest(new { message = "Invalid task list." });
        }

        if (request.ProjectId.HasValue && request.TaskListId.HasValue)
        {
            return BadRequest(new
            {
                message = "A task can belong to a project or a list, not both."
            });
        }

        var task = new TaskItem
        {
            UserId = userId,
            Title = request.Title.Trim(),
            Description = request.Description.Trim(),
            Priority = request.Priority,
            ProjectId = request.ProjectId,
            TaskListId = request.TaskListId,
            ReminderAt = request.ReminderAt,
            Deadline = request.Deadline
        };

        _context.Tasks.Add(task);
        await _context.SaveChangesAsync();

        return Ok(task);
    }

    [HttpPut("{id:guid}")]
    public async Task<IActionResult> UpdateTask(Guid id, TaskRequest request)
    {
        Guid userId = GetUserId();

        var task = await _context.Tasks
            .FirstOrDefaultAsync(t => t.Id == id && t.UserId == userId);

        if (task == null)
            return NotFound();

        if (request.ProjectId.HasValue && request.TaskListId.HasValue)
        {
            return BadRequest(new
            {
                message = "A task can belong to a project or a list, not both."
            });
        }

        if (request.ProjectId.HasValue &&
            !await _context.Projects.AnyAsync(p =>
                p.Id == request.ProjectId.Value && p.UserId == userId))
        {
            return BadRequest(new { message = "Invalid project." });
        }

        if (request.TaskListId.HasValue &&
            !await _context.TaskLists.AnyAsync(l =>
                l.Id == request.TaskListId.Value && l.UserId == userId))
        {
            return BadRequest(new { message = "Invalid task list." });
        }

        task.Title = request.Title.Trim();
        task.Description = request.Description.Trim();
        task.Priority = request.Priority;
        task.ProjectId = request.ProjectId;
        task.TaskListId = request.TaskListId;
        task.ReminderAt = request.ReminderAt;
        task.Deadline = request.Deadline;
        task.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();

        return Ok(task);
    }

    [HttpPatch("{id:guid}/complete")]
    public async Task<IActionResult> CompleteTask(Guid id)
    {
        Guid userId = GetUserId();

        var task = await _context.Tasks
            .FirstOrDefaultAsync(t => t.Id == id && t.UserId == userId);

        if (task == null)
            return NotFound();

        task.IsCompleted = !task.IsCompleted;
        task.CompletedAt = task.IsCompleted ? DateTime.UtcNow : null;
        task.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();

        return Ok(task);
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> DeleteTask(Guid id)
    {
        Guid userId = GetUserId();

        var task = await _context.Tasks
            .FirstOrDefaultAsync(t => t.Id == id && t.UserId == userId);

        if (task == null)
            return NotFound();

        _context.Tasks.Remove(task);
        await _context.SaveChangesAsync();

        return Ok(new { message = "Task deleted successfully." });
    }
}