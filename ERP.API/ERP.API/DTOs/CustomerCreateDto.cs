
using System.ComponentModel.DataAnnotations;

namespace ERP.API.DTOs
{
    public class CustomerCreateDto
    {
        [Required(ErrorMessage = "El nombre del cliente es obligatorio.")]
        [StringLength(150, ErrorMessage = "El nombre no puede superar los 150 caracteres.")]
        [RegularExpression(@".*\S.*", ErrorMessage = "El nombre no puede contener solamente espacios.")]
        public string FullName { get; set; } = null!;

        [EmailAddress(ErrorMessage = "El correo electrónico no tiene un formato válido.")]
        [StringLength(150, ErrorMessage = "El correo no puede superar los 150 caracteres.")]
        public string? Email { get; set; }

        [StringLength(20, ErrorMessage = "El teléfono no puede superar los 20 caracteres.")]
        [RegularExpression(@"^$|^[0-9+\-\s()]{7,20}$", ErrorMessage = "El teléfono contiene caracteres no válidos o tiene una longitud incorrecta.")]
        public string? Phone { get; set; }
    }
}

