using ERP.API.DTOs;

namespace ERP.API.Services.Interfaces
{
    public interface IProductService
    {
        IEnumerable<ProductDto> GetAll();
        ProductDto? GetById(int id);

        bool ExistsByName(string name, int? excludeId = null);

        ProductDto Create(ProductCreateDto dto);
        bool Update(int id, ProductCreateDto dto);
        bool Disable(int id);

        bool Reactivate(int id);
    }
}

