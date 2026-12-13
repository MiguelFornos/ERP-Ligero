
using System.ComponentModel.DataAnnotations;

namespace ERP.API.DTOs
{
    public class SaleCreateDto
    {
        [Range(1, int.MaxValue, ErrorMessage = "El cliente seleccionado no es válido.")]
        public int CustomerId { get; set; }

        [Required(ErrorMessage = "La venta debe contener productos.")]
        [MinLength(1, ErrorMessage = "La venta debe contener al menos un producto.")]
        public List<SaleItemDto> Items { get; set; } = new();
    }

    public class SaleItemDto
    {
        [Range(1, int.MaxValue, ErrorMessage = "El producto seleccionado no es válido.")]
        public int ProductId { get; set; }

        [Range(1, int.MaxValue, ErrorMessage = "La cantidad debe ser mayor que cero.")]
        public int Quantity { get; set; }
    }
}


