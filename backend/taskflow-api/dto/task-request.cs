
using System.ComponentModel.DataAnnotations;

namespace taskflow_api.Dto;

public class TaskRequest
{
    [Required]
    [StringLength(200)]
    public string Title { get; set; } = string.Empty;

    [StringLength(2000)]
    public string Description { get; set; } = string.Empty;

    [RegularExpression("^(No Priority|Low|Medium|High)$")]
    public string Priority { get; set; } = "No Priority";

    public Guid? ProjectId { get; set; }

    public Guid? TaskListId { get; set; }

    public DateTime? ReminderAt { get; set; }

    public DateTime? Deadline { get; set; }
}
