
using System.ComponentModel.DataAnnotations;

namespace taskflow_api.Dto;

public class ProjectRequest
{
    [Required]
    [StringLength(100)]
    public string Name { get; set; } = string.Empty;

    [StringLength(1000)]
    public string Description { get; set; } = string.Empty;
}
