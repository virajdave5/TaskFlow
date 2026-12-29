
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using taskflow_api.Data;
using taskflow_api.Dto;
using taskflow_api.Models;

namespace taskflow_api.Controllers;

[ApiController]
[Route("api/projects")]
[Authorize]
public class ProjectsController : ControllerBase
{
    private readonly AppDbContext _context;

    public ProjectsController(AppDbContext context)
    {
        _context = context;
    }

    private Guid GetUserId()
    {
        return Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
    }

    [HttpGet]
    public async Task<IActionResult> GetProjects()
    {
        Guid userId = GetUserId();

        var projects = await _context.Projects
            .Where(p => p.UserId == userId)
            .OrderByDescending(p => p.CreatedAt)
            .ToListAsync();

        return Ok(projects);
    }

    [HttpPost]
    public async Task<IActionResult> CreateProject(ProjectRequest request)
    {
        Guid userId = GetUserId();

        var project = new Project
        {
            UserId = userId,
            Name = request.Name.Trim(),
            Description = request.Description.Trim(),
            TargetDate = request.TargetDate,
            Notes = request.Notes,
            Status = request.Status,
            IsPinned = request.IsPinned
        };

        _context.Projects.Add(project);
        await _context.SaveChangesAsync();

        return CreatedAtAction(
            nameof(GetProjects),
            new { id = project.Id },
            project
        );
    }

    [HttpPut("{id:guid}")]
    public async Task<IActionResult> UpdateProject(Guid id, ProjectRequest request)
    {
        Guid userId = GetUserId();

        var project = await _context.Projects
            .FirstOrDefaultAsync(p => p.Id == id && p.UserId == userId);

        if (project == null)
            return NotFound();

        project.Name = request.Name.Trim();
        project.Description = request.Description.Trim();
        project.TargetDate = request.TargetDate;
        project.Notes = request.Notes;
        project.Status = request.Status;
        project.IsPinned = request.IsPinned;
        project.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();

        return Ok(project);
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> DeleteProject(Guid id)
    {
        Guid userId = GetUserId();

        var project = await _context.Projects
            .FirstOrDefaultAsync(p => p.Id == id && p.UserId == userId);

        if (project == null)
            return NotFound();

        _context.Projects.Remove(project);
        await _context.SaveChangesAsync();

        return Ok(new { message = "Project deleted successfully." });
    }
}
