
using ERP.API.DTOs;
using ERP.API.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ERP.API.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/products")]
    public class ProductsController : ControllerBase
    {
        private readonly IProductService _service;

        public ProductsController(IProductService service)
        {
            _service = service;
        }

        // Admin, Seller y Viewer pueden consultar productos
        [Authorize(Roles = "Admin,Seller,Viewer")]
        [HttpGet]
        public IActionResult GetAll()
        {
            return Ok(_service.GetAll());
        }

        // Admin, Seller y Viewer pueden consultar un producto
        [Authorize(Roles = "Admin,Seller,Viewer")]
        [HttpGet("{id}")]
        public IActionResult GetById(int id)
        {
            var product = _service.GetById(id);

            if (product == null)
                return NotFound();

            return Ok(product);
        }

        // Solo Admin puede crear productos
        [Authorize(Roles = "Admin")]
        [HttpPost]
        public IActionResult Create([FromBody] ProductCreateDto dto)
        {
            try
            {
                var product = _service.Create(dto);

                return CreatedAtAction(
                    nameof(GetById),
                    new { id = product.Id },
                    product
                );
            }
            catch (InvalidOperationException ex)
            {
                return Conflict(new { message = ex.Message });
            }
        }

        // Solo Admin puede actualizar productos
        [Authorize(Roles = "Admin")]
        [HttpPut("{id}")]
        public IActionResult Update(int id, [FromBody] ProductCreateDto dto)
        {
            try
            {
                var updated = _service.Update(id, dto);

                if (!updated)
                    return NotFound();

                return NoContent();
            }
            catch (InvalidOperationException ex)
            {
                return Conflict(new { message = ex.Message });
            }
        }

        // Solo Admin puede desactivar productos
        [Authorize(Roles = "Admin")]
        [HttpDelete("{id}")]
        public IActionResult Disable(int id)
        {
            var disabled = _service.Disable(id);

            if (!disabled)
                return NotFound();

            return NoContent();
        }

        // Solo Admin puede reactivar productos
        [Authorize(Roles = "Admin")]
        [HttpPut("{id}/reactivate")]
        public IActionResult Reactivate(int id)
        {
            var reactivated = _service.Reactivate(id);

            if (!reactivated)
                return NotFound();

            return NoContent();
        }
    }
}


