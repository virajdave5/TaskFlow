
using System.ComponentModel.DataAnnotations;

namespace taskflow_api.Models;

public class TaskItem
{
    public Guid Id { get; set; } = Guid.NewGuid();

    public Guid UserId { get; set; }

    public Guid? ProjectId { get; set; }

    public Guid? TaskListId { get; set; }

    [Required]
    [StringLength(200)]
    public string Title { get; set; } = string.Empty;

    [StringLength(2000)]
    public string Description { get; set; } = string.Empty;

    [Required]
    [RegularExpression("^(No Priority|Low|Medium|High)$")]
    public string Priority { get; set; } = "No Priority";

    public bool IsCompleted { get; set; } = false;

    public DateTime? ReminderAt { get; set; }

    public DateTime? Deadline { get; set; }

    public DateTime? CompletedAt { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    public User User { get; set; } = null!;

    public Project? Project { get; set; }

    public TaskList? TaskList { get; set; }
}
