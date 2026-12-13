using ERP.API.DTOs;
using ERP.API.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ERP.API.Controllers
{
    [ApiController]
    [Route("api/customers")]
    public class CustomersController : ControllerBase
    {
        private readonly ICustomerService _service;

        public CustomersController(ICustomerService service)
        {
            _service = service;
        }

        [Authorize(Roles = "Admin,Seller,Viewer")]
        [HttpGet]
        public IActionResult GetAll()
        {
            return Ok(_service.GetAll());
        }


        [Authorize(Roles = "Admin,Viewer")]
        [HttpGet("{id}")]
        public IActionResult GetById(int id)
        {
            var customer = _service.GetById(id);
            if (customer == null) return NotFound();
            return Ok(customer);
        }

        [Authorize(Roles = "Admin,Seller")]
        [HttpPost]
        public IActionResult Create(CustomerCreateDto dto)
        {
            var customer = _service.Create(dto);
            return CreatedAtAction(nameof(GetById), new { id = customer.Id }, customer);
        }

        [Authorize(Roles = "Admin,Seller")]
        [HttpPut("{id}")]
        public IActionResult Update(int id, CustomerCreateDto dto)
        {
            var updated = _service.Update(id, dto);
            if (!updated) return NotFound();
            return NoContent();
        }

        [Authorize(Roles = "Admin")]
        [HttpDelete("{id}")]
        public IActionResult Disable(int id)
        {
            var disabled = _service.Disable(id);
            if (!disabled) return NotFound();
            return NoContent();
        }

        [Authorize(Roles = "Admin")]
        [HttpPut("{id}/reactivate")]
        public IActionResult Reactivate(int id)
        {
            var reactivated = _service.Reactivate(id);
            if (!reactivated) return NotFound();
            return NoContent();
        }
    }
}

