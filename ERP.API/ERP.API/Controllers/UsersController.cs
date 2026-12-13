using ERP.API.DTOs.Users;
using ERP.API.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ERP.API.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/users")]
    public class UsersController : ControllerBase
    {
        private readonly IUserService _service;

        public UsersController(IUserService service)
        {
            _service = service;
        }

        // Admin + Viewer
        [Authorize(Roles = "Admin,Viewer")]
        [HttpGet]
        public IActionResult GetAll()
        {
            return Ok(_service.GetAll());
        }

        [Authorize(Roles = "Admin,Viewer")]
        [HttpGet("{id}")]
        public IActionResult GetById(int id)
        {
            var user = _service.GetById(id);
            if (user == null) return NotFound();
            return Ok(user);
        }

        // SOLO Admin
        [Authorize(Roles = "Admin")]
        [HttpPost]
        public IActionResult Create(CreateUserDto dto)
        {
            _service.Create(dto);
            return Ok();
        }

        [Authorize(Roles = "Admin")]
        [HttpPut("{id}")]
        public IActionResult Update(int id, UpdateUserDto dto)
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
    }
}

