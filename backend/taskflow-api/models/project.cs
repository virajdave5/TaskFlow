
using System.ComponentModel.DataAnnotations;

namespace taskflow_api.Models;

public class Project
{
    public Guid Id { get; set; } = Guid.NewGuid();

    public Guid UserId { get; set; }

    [Required]
    [StringLength(100)]
    public string Name { get; set; } = string.Empty;

    [StringLength(1000)]
    public string Description { get; set; } = string.Empty;

    public DateOnly? TargetDate { get; set; }

    [StringLength(5000)]
    public string Notes { get; set; } = string.Empty;

    [StringLength(20)]
    public string Status { get; set; } = "Active";

    public bool IsPinned { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    public User User { get; set; } = null!;
}
