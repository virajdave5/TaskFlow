using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using taskflow_api.Data;

namespace taskflow_api.Controllers;

[ApiController]
[Route("api/database")]
public class DatabaseController : ControllerBase
{
    private readonly AppDbContext _context;

    public DatabaseController(AppDbContext context)
    {
        _context = context;
    }

    [HttpGet("test")]
    public async Task<IActionResult> TestConnection()
    {
        try
        {
            await _context.Database.OpenConnectionAsync();
            await _context.Database.CloseConnectionAsync();

            return Ok(new { status = "Connected" });
        }
        catch (Exception ex)
        {
            Console.WriteLine(ex.ToString());

            return StatusCode(503, new
            {
                status = "Connection failed. Check terminal."
            });
        }
    }
}