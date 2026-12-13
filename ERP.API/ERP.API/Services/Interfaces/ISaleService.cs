using ERP.API.DTOs;

namespace ERP.API.Services.Interfaces
{
    public interface ISaleService
    {
        SaleDto Create(SaleCreateDto dto);
        SaleDto? GetById(int id);
        IEnumerable<SaleDto> GetAll();
        bool Cancel(int id);
    }
}


