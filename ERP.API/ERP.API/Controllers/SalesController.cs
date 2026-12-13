
using ERP.API.DTOs;
using ERP.API.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ERP.API.Controllers
{
    [ApiController]
    [Route("api/sales")]
    public class SalesController : ControllerBase
    {
        private readonly ISaleService _service;

        public SalesController(ISaleService service)
        {
            _service = service;
        }

        // Obtener todas las ventas
        [Authorize(Roles = "Admin,Seller,Viewer")]
        [HttpGet]
        public IActionResult GetAll()
        {
            return Ok(_service.GetAll());
        }

        // Obtener venta por ID
        [Authorize(Roles = "Admin,Seller,Viewer")]
        [HttpGet("{id}")]
        public IActionResult GetById(int id)
        {
            var sale = _service.GetById(id);

            if (sale == null)
                return NotFound(new { message = "La venta no existe." });

            return Ok(sale);
        }

        // Registrar venta
        [Authorize(Roles = "Admin,Seller")]
        [HttpPost]
        public IActionResult Create(SaleCreateDto dto)
        {
            try
            {
                var sale = _service.Create(dto);

                return CreatedAtAction(
                    nameof(GetById),
                    new { id = sale.Id },
                    sale
                );
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        // Cancelar venta
        [Authorize(Roles = "Admin")]
        [HttpPost("{id}/cancel")]
        public IActionResult Cancel(int id)
        {
            var cancelled = _service.Cancel(id);

            if (!cancelled)
                return BadRequest(new
                {
                    message = "La venta no existe o ya está cancelada."
                });

            return NoContent();
        }
    }
}

