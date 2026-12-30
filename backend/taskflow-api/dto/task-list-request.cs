
using System.ComponentModel.DataAnnotations;

namespace taskflow_api.Dto;

public class TaskListRequest
{
    [Required]
    [StringLength(100)]
    public string Name { get; set; } = string.Empty;

    public bool IsCompleted { get; set; }
}
