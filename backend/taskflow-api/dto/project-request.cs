
using System.ComponentModel.DataAnnotations;

namespace taskflow_api.Dto;

public class ProjectRequest
{
    [Required]
    [StringLength(100)]
    public string Name { get; set; } = string.Empty;

    [StringLength(1000)]
    public string Description { get; set; } = string.Empty;

    public DateOnly? TargetDate { get; set; }

    [StringLength(5000)]
    public string Notes { get; set; } = string.Empty;

    [RegularExpression("^(Planning|Active|On hold|Done)$")]
    public string Status { get; set; } = "Active";

    public bool IsPinned { get; set; }
}
