using ERP.API.DTOs;

namespace ERP.API.Services.Interfaces
{
    public interface ICustomerService
    {
        IEnumerable<CustomerDto> GetAll();
        CustomerDto? GetById(int id);
        CustomerDto Create(CustomerCreateDto dto);
        bool Update(int id, CustomerCreateDto dto);
        bool Disable(int id);
        bool Reactivate(int id);
    }
}
