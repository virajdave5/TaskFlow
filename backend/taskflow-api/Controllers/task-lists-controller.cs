
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using taskflow_api.Data;
using taskflow_api.Dto;
using taskflow_api.Models;

namespace taskflow_api.Controllers;

[ApiController]
[Route("api/task-lists")]
[Authorize]
public class TaskListsController : ControllerBase
{
    private readonly AppDbContext _context;

    public TaskListsController(AppDbContext context)
    {
        _context = context;
    }

    private Guid GetUserId()
    {
        return Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
    }

    [HttpGet]
    public async Task<IActionResult> GetLists()
    {
        Guid userId = GetUserId();

        var lists = await _context.TaskLists
            .Where(l => l.UserId == userId)
            .OrderByDescending(l => l.CreatedAt)
            .ToListAsync();

        return Ok(lists);
    }

    [HttpPost]
    public async Task<IActionResult> CreateList(TaskListRequest request)
    {
        Guid userId = GetUserId();

        var list = new TaskList
        {
            UserId = userId,
            Name = request.Name.Trim()
        };

        _context.TaskLists.Add(list);
        await _context.SaveChangesAsync();

        return Ok(list);
    }

    [HttpPut("{id:guid}")]
    public async Task<IActionResult> UpdateList(Guid id, TaskListRequest request)
    {
        Guid userId = GetUserId();

        var list = await _context.TaskLists
            .FirstOrDefaultAsync(l => l.Id == id && l.UserId == userId);

        if (list == null)
            return NotFound();

        list.Name = request.Name.Trim();
        list.IsCompleted = request.IsCompleted;
        list.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();

        return Ok(list);
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> DeleteList(Guid id)
    {
        Guid userId = GetUserId();

        var list = await _context.TaskLists
            .FirstOrDefaultAsync(l => l.Id == id && l.UserId == userId);

        if (list == null)
            return NotFound();

        _context.TaskLists.Remove(list);
        await _context.SaveChangesAsync();

        return Ok(new { message = "List deleted successfully." });
    }
}
