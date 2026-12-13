using Microsoft.AspNetCore.Mvc;

namespace ERP.API.Controllers
{
    [ApiController]

    [Route("api/health")]
    public class HealthController : ControllerBase
    {
        [HttpGet]
        
        public IActionResult Get()
        {
            return Ok("ERP API funcionando correctamente");
        }
    }
}
