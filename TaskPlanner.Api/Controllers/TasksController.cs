using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TaskPlanner.Api.Data;
using TaskPlanner.Api.Models;

namespace TaskPlanner.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class TasksController : ControllerBase
{
    private readonly TaskDbContext _context;

    public TasksController(TaskDbContext context)
    {
        _context = context;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<TaskItem>>> GetTasks([FromQuery] bool? completed = null)
    {
        var query = _context.Tasks.AsQueryable();

        if (completed.HasValue)
            query = query.Where(t => t.IsCompleted == completed.Value);

        var items = await query
            .OrderByDescending(t => t.CreatedDate)
            .ToListAsync();

        return Ok(items);
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<TaskItem>> GetTask(int id)
    {
        var item = await _context.Tasks.FindAsync(id);
        if (item == null) return NotFound();
        return Ok(item);
    }

    [HttpPost]
    public async Task<ActionResult<TaskItem>> CreateTask(TaskItem item)
    {
        if (string.IsNullOrWhiteSpace(item.Title))
            return BadRequest("Title is required.");

        item.Id = 0;
        item.CreatedDate = DateTime.UtcNow;
        item.IsCompleted = false;
        item.CompletedDate = null;

        _context.Tasks.Add(item);
        await _context.SaveChangesAsync();

        return CreatedAtAction(nameof(GetTask), new { id = item.Id }, item);
    }

    [HttpPut("{id:int}")]
    public async Task<IActionResult> UpdateTask(int id, TaskItem updated)
    {
        var item = await _context.Tasks.FindAsync(id);
        if (item == null) return NotFound();

        if (string.IsNullOrWhiteSpace(updated.Title))
            return BadRequest("Title is required.");

        item.Title = updated.Title.Trim();
        item.Description = updated.Description;

        if (!item.IsCompleted && updated.IsCompleted)
        {
            item.IsCompleted = true;
            item.CompletedDate = DateTime.UtcNow;
        }
        else if (item.IsCompleted && !updated.IsCompleted)
        {
            item.IsCompleted = false;
            item.CompletedDate = null;
        }

        await _context.SaveChangesAsync();
        return NoContent();
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> DeleteTask(int id)
    {
        var item = await _context.Tasks.FindAsync(id);
        if (item == null) return NotFound();

        _context.Tasks.Remove(item);
        await _context.SaveChangesAsync();

        return NoContent();
    }
}
